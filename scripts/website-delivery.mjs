// Node 24. No dotenv, daemon, or public HTTP handler.
import {createClient} from '@supabase/supabase-js';
import {sendToCRM} from '../src/lib/delivery.ts';
const env=process.env;
async function run(){
 const [mode,decision,target,expected_external,attempt]=process.argv.slice(2);
 if(!['--once','--review','--summary'].includes(mode)||env.EXDELLS_OUTBOX!=='enabled'||env.EXDELLS_WORKER!=='approved'){
  console.log('Disabled. No data accessed.');return;
 }
 const db=createClient(env.NEXT_PUBLIC_SUPABASE_URL,env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
 async function rpc(name,args){
  const {data,error}=await db.rpc(name,args);
  if(error||data===false)throw Error();
  return data;
 }
 if(mode==='--summary'){
  for(const state of ['pending','failed','synced']){
   const {count,error}=await db.from('leads').select('id',{head:true,count:'exact'}).eq('crm_sync_status',state);
   if(error)throw Error();
   console.log(state,count);
  }
  return;
 }
 if(mode==='--review'){
  if(!env.EXDELLS_REVIEWER_UUID||env.EXDELLS_REVIEW_EVIDENCE!=='checked'||!/^\d+$/.test(attempt))throw Error();
  await rpc('review_website_delivery',{target,expected_external,reviewer:env.EXDELLS_REVIEWER_UUID,decision,expected_attempt:Number(attempt)});
  console.log('review recorded');return;
 }
 if(!env.CRM_SYNC_URL||!env.CRM_SYNC_TOKEN)throw Error();
 const [row]=await rpc('claim_website_delivery');
 if(!row){console.log('idle');return}
 const outcome=await sendToCRM(row,env.CRM_SYNC_URL,env.CRM_SYNC_TOKEN);
 await rpc('finish_website_delivery',{ticket:row.delivery_lease,outcome});
 console.log(outcome);
}
run().catch(()=>{console.error('Delivery operation unconfirmed. Check the restricted queue.');process.exitCode=1});
