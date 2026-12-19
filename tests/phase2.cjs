const {test} = require('node:test');
const assert = require('node:assert/strict');
const {submitLead} = require('./load-lead.cjs');
const {staffCounts} = require('../src/lib/staff-access.ts');

test('staff counts require a verified login and database role', async () => {
  for (const [login,staff] of [[false,true],[true,false],[true,true]]) {
    let reads=0, roles=0;
    const result=staffCounts(async()=>login,async()=>{roles++;return staff},async()=>++reads);
    if(login && staff) assert.equal(await result,1);
    else await assert.rejects(result);
    assert.equal(roles,Number(login));
    assert.equal(reads,Number(login && staff));
  }
});

function fixture() {
  const rows=new Map();
  const client={from:()=>({
    insert:row=>({select:()=>({single:async()=>{
      if(rows.has(row.external_id)) return {error:{code:'23505'}};
      rows.set(row.external_id,{...row,id:row.external_id});
      return {data:{id:row.external_id}};
    }})}),
    select:()=>({eq:(_,id)=>({maybeSingle:async()=>({data:rows.get(id)})})}),
    update:fields=>({eq:async(_,id)=>{Object.assign(rows.get(id),fields);return {error:null}}})
  })};
  return {rows,client};
}
test('synthetic submissions retain identity across retries and CRM outages',async()=>{
  process.env.EXDELLS_INLINE_DELIVERY='approved';
  process.env.CRM_SYNC_URL='https://mock.invalid';
  process.env.CRM_SYNC_TOKEN='local-fixture';
  for(const available of [true,false]) {
    const {rows,client}=fixture();let calls=0;
    const data={request_id:crypto.randomUUID(),name:'QA fixture',phone:'9000000000',city:'Fixture',customer_type:'Housing Society',contact_consent:'on',utm_campaign:'fixture'};
    function send(body){
      return submitLead(new Request('http://localhost/api/leads',{method:'POST',body:JSON.stringify(body)}),()=>client,async(_,init)=>{
        calls++;
        assert.equal(JSON.parse(init.body).external_id,data.request_id);
        if(!available) throw Error('synthetic outage');
        return Response.json({ok:true,duplicate:false,crm_table:'leads',crm_lead_id:12,external_id:data.request_id});
      });
    }
    assert.equal((await send({...data,contact_consent:''})).status,400);
    assert.equal((await send({...data,website:'filled'})).status,200);
    assert.equal(rows.size,0);
    await Promise.all([send(data),send(data)]).then(results=>results.forEach(r=>assert.equal(r.status,200)));
    assert.equal(rows.size,1);assert.equal(calls,1);
    assert.equal(rows.get(data.request_id).crm_sync_status,available?'synced':'pending');
    assert.equal(rows.get(data.request_id).utm_campaign,'fixture');
  }
});
const {estimate}=require('../src/lib/solar-plan.ts');
test('calculator respects roof, demand and the 20 kW planning cap',()=>{
  assert.equal(estimate(0,500,7).savings,0);
  assert.equal(estimate(5000,0,7).capacity,0);
  assert.equal(estimate(5000,500,7).savings,4200);
  assert.equal(estimate(50000,5000,7).capacity,20);
  assert.equal(estimate(50000,5000,7).annual,201600);
  assert.equal(estimate(1200,10000,10).capacity,1);
});
test('storage unavailable returns a recoverable response without CRM delivery',async()=>{
  const body={name:'Synthetic',phone:'9000000000',customer_type:'Commercial',city:'Fixture',contact_consent:'on'};
  const response=await submitLead(new Request('http://localhost/api/leads',{method:'POST',body:JSON.stringify(body)}),()=>null,async()=>assert.fail('unexpected CRM call'));
  assert.equal(response.status,503);
});
