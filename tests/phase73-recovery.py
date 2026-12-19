"""Disposable loopback PostgreSQL only. No existing service, DSN or CRM imports."""
import os, sys, secrets, tempfile, subprocess, socket, uuid, runpy
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
for key in list(os.environ):
    if key.startswith('PG') or key in ('DATABASE_URL','SUPABASE_SERVICE_ROLE_KEY'):
        del os.environ[key]
import psycopg
from psycopg.rows import dict_row
from contextlib import contextmanager

def exercise(options):
    def db(name):
        return psycopg.connect(dbname=name, **options)
    with db('postgres') as c:
        c.autocommit=True
        for name in ('sales_fixture','site_fixture'):
            c.execute('create database '+name)
        for role in ('anon','authenticated','service_role'):
            c.execute('create role '+role)

    # Only the hash-pinned receiver functions and fixture models are loaded.
    ns=runpy.run_path('tests/phase7-receiver.py')
    with db('sales_fixture') as c:
        for table in ('leads','residential_leads'):
            columns=[r[1] for r in ns['con'].execute('pragma table_info('+table+')')]
            fields=', '.join(k+(' int' if k in ('contact_consent','consent_to_contact') else ' text') for k in columns[1:])
            c.execute(f'create table {table}(id serial primary key,{fields}, unique(external_id))')

    @contextmanager
    def connect():
        with db('sales_fixture') as c:
            c.row_factory=dict_row
            class Adapter:
                def execute(self,sql,params):
                    return c.execute(sql.replace('?', '%s'),params)
            yield Adapter()
    receive=ns['receive_website_lead']
    receive.__globals__['connect']=connect
    def post(row):
        try:
            return receive(row,'Bearer synthetic')
        except ns['HTTPException'] as err:
            assert err.status_code==409
            return None
    with ThreadPoolExecutor(8) as pool:
        for kind in ('Residential','Commercial','Housing Society'):
            row=ns['row'].model_copy(update=dict(customer_type=kind,external_id=str(uuid.uuid4())))
            replies=list(pool.map(post,[row]*8))
            assert sum(not r['duplicate'] for r in replies)==1
            assert len({r['crm_lead_id'] for r in replies})==1
            assert all(r['external_id']==row.external_id for r in replies)
        first=ns['row'].model_copy(update=dict(city='Another',external_id=str(uuid.uuid4())))
        for other in [dict(customer_type='Residential'),dict(external_id=str(uuid.uuid4()))]:
            one=first.model_copy(update=dict(external_id=str(uuid.uuid4()),customer_type='Residential'))
            two=one.model_copy(update=other if 'external_id' in other else dict(customer_type='Commercial'))
            results=list(pool.map(post,[one,two]))
            assert results.count(None)==1
            first=first.model_copy(update=dict(city='Another city'))
    print('PASS three groups of eight concurrent deliveries and two conflict races')
    # Import only the isolated receiver snapshot, with no dotenv files or host DSNs.
    receiver=Path('work/phase73/receiver').resolve()
    assert not list(receiver.glob('.env*'))
    assert (receiver/'crm_api.py').read_bytes()==Path(sys.argv[1]).read_bytes()
    clean={k:v for k,v in os.environ.items() if k.upper() in
           ('PATH','SYSTEMROOT','TEMP','TMP','USERPROFILE','APPDATA','LOCALAPPDATA')}
    clean.update(DATABASE_URL=psycopg.conninfo.make_conninfo(dbname='sales_fixture',**options),
                 EXDELLS_CRM_API_TOKEN='synthetic',PYTHON_DOTENV_DISABLED='1')
    subprocess.run([sys.executable,'-c',"""
from fastapi.testclient import TestClient
from crm_api import app
from uuid import uuid4
url='/api/integrations/website-leads'
with TestClient(app) as client:
    for kind in ['Residential','Commercial','Housing Society']:
        key=str(uuid4())
        payload=dict(name='Synthetic test',city='Isolated fixture',customer_type=kind,
                     external_id=key,phone='9000000002',contact_consent=True)
        headers={'Authorization':'Bearer synthetic','Idempotency-Key':key}
        assert client.post(url,json=payload).status_code==401
        first=client.post(url,json=payload,headers=headers).json()
        replay=client.post(url,json=payload,headers=headers).json()
        assert first['external_id']==replay['external_id']==key
        assert not first['duplicate'] and replay['duplicate']
        assert first['crm_lead_id']==replay['crm_lead_id']
print('PASS isolated FastAPI authentication, three stored IDs and three duplicate receipts')
"""],env=clean,cwd=receiver,check=True)

    with db('site_fixture') as c:
        c.autocommit=True
        folder=Path('docs/phase-7.3')
        for n in ['fixture','01-queue-access','02-service','02-service']:
            c.execute((folder/(n+'.sql')).read_text('utf8'))
        assert c.execute('select count(*) from services where published').fetchone()[0]==3
        admin,rep,other,editor,unknown=[uuid.uuid4() for i in range(5)]
        for person,role in zip([admin,rep,other,editor],['admin','sales','sales','editor']):
            c.execute("insert into profiles select %s,id from roles where name=%s",(person,role))
        sql="insert into leads(external_id,contact_consent,crm_sync_status,next_delivery_at) values(%s,%s,'pending',now()) returning id"
        uid=c.execute(sql,('fixture',True)).fetchone()[0]
        c.execute(sql,('refused',False))
        try:c.execute(sql,('fixture',True))
        except psycopg.errors.UniqueViolation:pass
        else:raise AssertionError()
        for role in ('anon','authenticated'):
            assert not c.execute("select has_function_privilege(%s,'claim_website_delivery()','execute')",(role,)).fetchone()[0]
        def claim(_):
            with db('site_fixture') as d:
                d.execute('set role service_role')
                return d.execute('select delivery_lease from claim_website_delivery()').fetchone()
        def finish(ticket,outcome):
            return c.execute('select finish_website_delivery(%s,%s)',(ticket,outcome)).fetchone()[0]
        for n in range(1,6):
            with ThreadPoolExecutor(4) as pool:
                leases=[r[0] for r in pool.map(claim,range(4)) if r]
            assert len(leases)==1
            assert finish(leases[0],'retry') and not finish(leases[0],'confirmed')
            status,reason,minutes=c.execute('select crm_sync_status,crm_sync_error,round(extract(epoch from next_delivery_at-now())/60) from leads where id=%s',(uid,)).fetchone()
            if n<5:
                assert status=='pending' and minutes==2**(n-1)
                c.execute('update leads set next_delivery_at=now() where id=%s',(uid,))
            else:assert status=='failed' and reason=='retry_exhausted'
        def review(attempt,actor=admin):
            return c.execute("select review_website_delivery(%s,'fixture',%s,'requeue',%s)",(uid,actor,attempt)).fetchone()[0]
        assert not review(5,rep) and not review(4) and review(5)
        assert finish(claim(None)[0],'confirmed')
        assert c.execute("select crm_sync_status from leads where id=%s",(uid,)).fetchone()[0]=='synced'
        assert claim(None) is None
        print('PASS unique index, permission checks, 5 attempts, lease fencing, exhaustion, manual requeue and confirmation')

        c.execute("insert into leads(external_id,sales_rep,crm_sync_status) values('assigned',%s,'pending'),('different',%s,'failed')",(rep,other))
        c.execute("insert into leads(external_id,crm_sync_status) values('unassigned','pending')")
        def denied(statement):
            try:c.execute(statement)
            except psycopg.errors.InsufficientPrivilege:return
            raise AssertionError(statement)
        c.execute("set role anon")
        denied("select id from leads")
        denied("select is_staff()")
        c.execute("reset role")
        for person,total,pending in [(unknown,0,0),(editor,0,0),(rep,1,1),(other,1,1),(admin,5,4)]:
            c.execute("select set_config('request.jwt.claim.sub',%s,false)",(str(person),))
            c.execute("set role authenticated")
            assert len(c.execute("select id,name,phone,email,city,status,source,created_at,external_id,crm_sync_status from leads order by created_at,id").fetchall())==total
            assert len(c.execute("select id from leads where crm_sync_status in ('pending','failed','not_configured')").fetchall())==pending
            assert c.execute("update leads set status='Qualified'").rowcount==total
            assert bool(c.execute("select action from website_delivery_events").fetchall())==(person==admin)
            for sql in ["update profiles set role_id=null","update leads set sales_rep=null","update leads set crm_sync_status='synced'","select website_profile from leads","select claim_website_delivery()","insert into lead_activities default values"]:
                denied(sql)
            assert not c.execute("select has_table_privilege('leads','truncate')").fetchone()[0]
            c.execute("reset role")
        print("PASS anon, nonstaff, editor, two sales owners, admin queue, audit and protected writes")
        expected=c.execute("select count(*) from website_delivery_events").fetchone()
    with db('postgres') as con:
        con.autocommit=True
        con.execute('create database restore_fixture')
    env=dict(os.environ,PGHOST=options['host'],PGUSER='fixture',PGPASSWORD=options['password'],PGPORT=str(options['port']))
    import hashlib
    for kind in ['schema','data']:
        file=root/(kind+'.dump')
        subprocess.run([binaries/'pg_dump.exe','-Fc','--'+kind+'-only','-f',file,'site_fixture'],env=env,check=True)
        print(kind,hashlib.sha256(file.read_bytes()).hexdigest())
    for section,kind in [('pre-data','schema'),('data','data'),('post-data','schema')]:
        subprocess.run([binaries/'pg_restore.exe','--exit-on-error','--section='+section,'-d','restore_fixture',root/(kind+'.dump')],env=env,check=True)
    with db('restore_fixture') as c:
        assert c.execute("select count(*) from leads").fetchone()==(5,)
        assert c.execute("select count(*) from website_delivery_events").fetchone()==expected
        assert c.execute("select indisvalid from pg_index where indexrelid='leads_external_id_uidx'::regclass").fetchone()[0]
        c.execute("select set_config('request.jwt.claim.sub',%s,false)",(str(rep),))
        c.execute('set role authenticated')
        assert len(c.execute("select id from leads").fetchall())==1
    print("PASS separate schema and data restore, unique index, events, ownership")

if __name__=='__main__':
    binaries=Path(sys.argv.pop(2))
    with tempfile.TemporaryDirectory() as scratch:
        root=Path(scratch)
        data=root/'cluster'
        secret=root/'pw'
        secret.write_text(secrets.token_hex(32))
        with socket.socket() as sock:
            sock.bind(('127.0.0.1',0))
            port=sock.getsockname()[1]
        def run(name,*args):
            subprocess.run([binaries/(name+'.exe'),'-D',data,*args],check=True,cwd=root)
        run('initdb','-A','scram-sha-256','-U','fixture','--pwfile',secret,'--no-locale','-E','UTF8')
        run('pg_ctl','-l',root/'log','-w','-o',f'-h 127.0.0.1 -p {port}','start')
        try:
            exercise(dict(host='127.0.0.1',port=port,user='fixture',password=secret.read_text(),connect_timeout=5))
        finally:
            run('pg_ctl','-w','stop')
