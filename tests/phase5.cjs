const {test}=require('node:test');
const assert=require('node:assert/strict');
const {submitLead}=require('./load-lead.cjs');
const {sendToCRM,qualify,retryPlan}=require('../src/lib/delivery.ts');
const row={external_id:crypto.randomUUID(),customer_type:'Commercial',contact_consent:true};
const receipt={ok:true,duplicate:false,crm_table:'leads',crm_lead_id:10};
const send=fn=>sendToCRM(row,'https://mock.invalid','synthetic',fn);
test('check acknowledgement, receiver identity, redirects and ambiguous duplicate',async()=>{
 for(const [changes,result] of [[{},'review'],[{external_id:row.external_id},'confirmed'],[{ok:false},'review'],[{duplicate:true},'review'],[{duplicate:true,external_id:row.external_id},'confirmed'],[{external_id:'wrong'},'review'],[{crm_table:'residential_leads'},'review'],[{crm_lead_id:0},'review']]){
  assert.equal(await send(async(_,init)=>{
   assert.equal(init.redirect,'error');
   assert.equal(init.headers['idempotency-key'],row.external_id);
   assert.equal(init.headers.authorization,'Bearer synthetic');
   return Response.json({...receipt,...changes});
  }),result)
 }
 assert.equal(await send(async()=>new Response(null,{status:409})),'review');
 assert.equal(await send(async()=>new Response('non-json')),'review');
 for(const status of [400,401,403,408,429,503])assert.equal(await send(async()=>new Response(null,{status})),[408,429,503].includes(status)?'retry':'failed');
 assert.equal(await sendToCRM({...row,contact_consent:false},'https://mock.invalid','synthetic',()=>assert.fail()),'failed')
});
test('timeout, bounded exponential retries and exhaustion',async()=>{
 const hold=setTimeout(()=>{},10000);
 try{assert.equal(await send((_,init)=>new Promise((resolve,reject)=>init.signal.addEventListener('abort',()=>reject(init.signal.reason)))),'retry')}finally{clearTimeout(hold)}
 for(let i=1;i<=4;i++)assert.equal(Date.parse(retryPlan('retry',i,0).next_delivery_at),60000*2**(i-1));
 assert.equal(retryPlan('retry',5).crm_sync_error,'retry_exhausted');
 assert.equal(retryPlan('retry',5).next_delivery_at,null);
 assert.equal(retryPlan('confirmed',5).crm_sync_status,'synced');
});
test('structured outbox consent, score and concurrent idempotency',async()=>{
 process.env.EXDELLS_OUTBOX='enabled';
 const data={request_id:crypto.randomUUID(),name:'Synthetic',city:'Fixture',phone:'9000000000',customer_type:'Residential',channel:'WhatsApp',contact_consent:'on',intent:'Site survey',planner:'Test roof',units:600,area:500,report:crypto.randomUUID()};
 let saved;
 const client={from:()=>({
  insert:r=>({select:()=>({single:async()=>saved?{error:{code:'23505'}}:{data:saved={...r,id:1}}})}),
  select:()=>({eq:()=>({maybeSingle:async()=>({data:saved})})})
 })};
 const post=extra=>submitLead(new Request('http://localhost/',{method:'POST',body:JSON.stringify({...data,...extra})}),()=>client,()=>assert.fail());
 assert.equal((await post()).status,400);
 assert.equal((await post({channel:'Email'})).status,400);
 data.whatsapp_consent='on';
 const responses=await Promise.all(Array.from({length:10},()=>post()));
 for(const r of responses)assert.deepEqual(await r.json(),{ok:true});
 assert.equal(saved.website_profile.report,data.report);
 assert.equal(saved.website_score,'HOT');
 assert.equal(saved.crm_sync_status,'pending');
 assert.equal((await post({units:599})).status,409);
 assert.equal(qualify('Discuss options',true),'WARM');
 assert.equal(qualify('General information',true),'COLD');
 assert.equal(qualify('Custom',false,['Custom']),'HOT');
});
