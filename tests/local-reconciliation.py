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

    with db('site_fixture') as c:
        c.autocommit=True
        c.execute('create table leads(id uuid primary key default gen_random_uuid(), status text, sales_rep uuid, internal_notes text)')
        c.execute(Path('supabase/migrations/202611280001_crm_sync_tracking.sql').read_text())
        c.execute(Path('docs/phase-5/outbox.sql').read_text())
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
        def review(attempt):
            return c.execute("select review_website_delivery(%s,'fixture',%s,'requeue',%s)",(uid,uuid.uuid4(),attempt)).fetchone()[0]
        assert not review(4) and review(5)
        assert finish(claim(None)[0],'confirmed')
        assert c.execute("select crm_sync_status from leads where id=%s",(uid,)).fetchone()[0]=='synced'
        assert claim(None) is None
        print('PASS unique index, permission checks, 5 attempts, lease fencing, exhaustion, manual requeue and confirmation')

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
