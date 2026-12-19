"""Run the reviewed receiver functions against ephemeral synthetic tables. Never import the live CRM."""
from pathlib import Path
from datetime import datetime,timezone
from typing import Literal
from fastapi import Header,HTTPException
from pydantic import BaseModel,Field
import os,ast,sys,sqlite3,hmac,uuid,hashlib,json
source=Path(sys.argv[1]).read_bytes()
assert hashlib.sha256(source).hexdigest()=='782173d3bbeac5479a5c2c8d2eba86098dfdbfe129978ac3fec2ed8064c02842'
tree=ast.parse(source)
allowed={'WebsiteLead','authorize','receive_website_lead','utc_now'}
tree.body=[n for n in tree.body if isinstance(n,(ast.FunctionDef,ast.ClassDef)) and n.name in allowed]
for n in tree.body:n.decorator_list=[]
os.environ['EXDELLS_CRM_API_TOKEN']='synthetic'
con=sqlite3.connect(':memory:')
con.row_factory=sqlite3.Row
# SQLite has no PostgreSQL transaction locks. Verify receiver decisions only.
con.create_function('hashtext',1,lambda value:0)
con.create_function('pg_advisory_xact_lock',2,lambda namespace,key:None)
def conflict(row):
 try: receive_website_lead(row,'Bearer synthetic')
 except HTTPException as exc: assert exc.status_code==409
 else: raise AssertionError('ambiguous receipt')
def connect():return con
def ensure_integration_schema():pass
def calculate_residential_priority(*a):return (0,'Fixture')
exec(compile(tree,'reviewed-receiver','exec'),globals())
for table in ['leads','residential_leads']:
 con.execute('create table '+table+'(id integer primary key,external_id text unique, business_name,owner_name,phone,category,address,locality,district,source,source_id,collected_at,status,lead_stage,notes,contact_person,lead_segment,email,contact_consent,consent_note,customer_name,monthly_bill,required_kw,property_type,roof_status,source_campaign,consent_to_contact,stage,priority_score,priority,created_at,updated_at)')
for kind in ['Residential','Commercial','Housing Society']:
 row=WebsiteLead(external_id=str(uuid.uuid4()),name='Synthetic fixture',phone='9000000000',city='Test',customer_type=kind,contact_consent=True,message='Assessment reference: QA',utm_campaign='fixture')
 for consent,auth,code in [(True,None,401),(False,'Bearer synthetic',400)]:
  try:receive_website_lead(row.model_copy(update={'contact_consent':consent}),auth)
  except HTTPException as exc:assert exc.status_code==code
  else:raise AssertionError()
 result=receive_website_lead(row,'Bearer synthetic')
 assert result['ok'] and not result['duplicate']
 again=receive_website_lead(row,'Bearer synthetic')
 assert again['duplicate'] and result['crm_lead_id']==again['crm_lead_id']
 assert result['external_id']==again['external_id']==row.external_id
 conflict(row.model_copy(update={'phone':'9000000001'}))
 conflict(row.model_copy(update={'customer_type':'Commercial' if kind!='Commercial' else 'Housing Society'}))
 if kind=='Residential':
  conflict(row.model_copy(update={'external_id':str(uuid.uuid4())}))
  con.execute('update residential_leads set consent_to_contact=0 where external_id=?',(row.external_id,))
  con.commit()
  conflict(row)
# Simulate a competing writer between the first lookup and insert.
con.execute('''CREATE TRIGGER competing BEFORE INSERT ON leads WHEN NEW.locality='Race'
BEGIN INSERT INTO leads(external_id,phone,locality,contact_consent,category)
VALUES(NEW.external_id,NEW.phone,NEW.locality,1,NEW.category); END''')
race=row.model_copy(update={'external_id':str(uuid.uuid4()),'city':'Race'})
won=receive_website_lead(race,'Bearer synthetic')
assert won['duplicate'] and won['external_id']==race.external_id
con.execute('drop trigger competing')
counts=[con.execute('select count(*) from '+t+' where notes=?',('Assessment reference: QA',)).fetchone()[0] for t in ['residential_leads','leads']]
assert counts==[1,2]
print(json.dumps(dict(synthetic=True,categories=3,rows=counts,consentAndAuth=True,duplicateEcho='external_id' in again)))
