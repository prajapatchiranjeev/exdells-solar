export type Receipt='confirmed'|'review'|'retry'|'failed';
export type RecordData=Record<string,unknown>;
export function qualify(intent:string,assessed:boolean,hot=['Quotation','Site survey','Installation within 30 days']){
 if(hot.includes(intent))return 'HOT';
 return assessed&&intent!=='General information'?'WARM':'COLD';
}
export function retryPlan(result:Receipt,attempt:number,now=Date.now()){
 const exhausted=attempt>=5;
 return {
  crm_sync_status:result==='confirmed'?'synced':result==='retry'&&!exhausted?'pending':'failed',
  crm_synced_at:result==='confirmed'?new Date(now).toISOString():null,
  crm_sync_error:result==='confirmed'?null:result==='review'?'receipt_requires_review':result==='failed'?'receiver_rejected':exhausted?'retry_exhausted':'unconfirmed',
  next_delivery_at:result==='retry'&&!exhausted?new Date(now+60000*2**(attempt-1)).toISOString():null,
 };
}
export async function sendToCRM(row:RecordData,url:string,token:string,send:typeof fetch=fetch):Promise<Receipt>{
 if(!url.startsWith('https://')&&!/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//.test(url))return 'failed';
 const id=String(row.external_id);
 const residential=row.customer_type==='Residential';
 const payload={
  external_id:id,name:row.name,phone:row.phone,email:row.email||'',city:row.city,state:row.state,
  customer_type:row.customer_type,monthly_bill:row.monthly_bill??null,capacity:row.interested_capacity||'',
  message:row.message||'',source:row.source,utm_source:row.utm_source||'',utm_campaign:row.utm_campaign||'',
  contact_consent:row.contact_consent===true,
 };
 if(!payload.contact_consent||!token||!row.external_id)return 'failed';
 try{
  const response=await send(url,{method:'POST',redirect:'error',headers:{'content-type':'application/json',authorization:'Bearer '+token,'idempotency-key':id},body:JSON.stringify(payload),signal:AbortSignal.timeout(8000)});
  if(response.status===409)return 'review';
  if(!response.ok)return response.status>=500||[408,429].includes(response.status)?'retry':'failed';
  const receipt=await response.json().catch(()=>null);
  if(!receipt?.ok||receipt.ok!==true||receipt.crm_table!==(residential?'residential_leads':'leads')||!Number.isSafeInteger(receipt.crm_lead_id)||receipt.crm_lead_id<1)return 'review';
  // The receiver must prove which stored request it acknowledged, including first delivery.
  if(receipt.external_id!==id)return 'review';
  return typeof receipt.duplicate==='boolean'?'confirmed':'review';
 }catch{return 'retry'}
}
