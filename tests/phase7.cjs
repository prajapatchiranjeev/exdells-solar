const {test}=require('node:test');
const assert=require('node:assert/strict');
const {submitLead}=require('./load-lead.cjs');
function fixture(){
 let saved, sent=0;
 const client={from:()=>({
  insert:r=>({select:()=>({single:async()=>saved?{error:{code:'23505'}}:{data:saved={...r,id:1}}})}),
  select:()=>({eq:()=>({maybeSingle:async()=>({data:saved})})}),
  update:fields=>({eq:async()=>{Object.assign(saved,fields);return {error:null}}})
 })};
 const data={name:'QA synthetic',city:'Fixture',phone:'9000000000',customer_type:'Residential',request_id:crypto.randomUUID(),report:crypto.randomUUID(),utm_source:'synthetic',contact_consent:'on'};
 const post=(extra={},receipt={})=>submitLead(new Request('http://localhost/',{method:'POST',body:JSON.stringify({...data,...extra})}),()=>client,async(_,init)=>{
  sent++;
  const payload=JSON.parse(init.body);
  assert.equal(payload.external_id,data.request_id);
  assert.ok(payload.message.includes(data.report));
  return Response.json({ok:true,crm_lead_id:2,duplicate:false,crm_table:'residential_leads',...receipt})
 });
 return {post,data,read:()=>({saved,sent})}
}
process.env.CRM_SYNC_URL='https://mock.invalid';
process.env.CRM_SYNC_TOKEN='fixture';
delete process.env.EXDELLS_OUTBOX;
test('server requires explicit inline approval and rejects differing retries',async()=>{
 delete process.env.EXDELLS_INLINE_DELIVERY;
 const f=fixture();
 assert.equal((await f.post()).status,200);
 assert.equal(f.read().sent,0);
 assert.equal(f.read().saved.crm_sync_status,'pending');
 for(const change of [{email:'fixture@example.invalid'},{state:'Other state'},{utm_source:'second'}]) assert.equal((await f.post(change)).status,409);
});
test('one receipt for concurrent requests and no false confirmation for uncertain duplicates',async()=>{
 process.env.EXDELLS_INLINE_DELIVERY='approved';
 for(const duplicate of [false,true]){
  const f=fixture();
  const all=await Promise.all(Array.from({length:8},()=>f.post({},{duplicate,external_id:duplicate?undefined:f.data.request_id})));
  for(const r of all)assert.deepEqual(await r.json(),{ok:true});
  assert.equal(f.read().sent,1);
  assert.equal(f.read().saved.crm_sync_status,duplicate?'failed':'synced');
  if(duplicate)assert.equal(f.read().saved.crm_sync_error,'receipt_requires_review')
 }
});

test('API retains planning fields and fences changed requests with inline delivery off',async()=>{
 delete process.env.EXDELLS_INLINE_DELIVERY;
 const f=fixture();
 const plan={units:310,area:450,planner:'6 modules',preference:'Backup power'};
 assert.equal((await f.post(plan)).status,200);
 for(const field of ['Monthly kWh: 310','Roof sq ft: 450','6 modules','Backup power','Contact consent: granted'])
  assert.ok(f.read().saved.message.includes(field));
 assert.equal((await f.post({...plan,area:550})).status,409);
 assert.equal(f.read().sent,0);
});
