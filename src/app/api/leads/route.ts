import { db } from '@/lib/supabase';
import { submitLead } from '@/lib/submit-lead';
import { createHmac,randomBytes } from 'node:crypto';

const windows=new Map<string,{until:number;count:number}>();
const salt=randomBytes(32);
export async function POST(request:Request){
 if(request.headers.get('sec-fetch-site')==='cross-site')return Response.json({error:'Cross-site submission refused.'},{status:403});
 if(request.headers.get('content-type')?.split(';')[0].trim().toLowerCase()!=='application/json')return Response.json({error:'JSON required.'},{status:415});
 if(Number(request.headers.get('content-length'))>32768)return Response.json({error:'Request too large.'},{status:413});
 const reader=request.body?.getReader();
 if(!reader)return Response.json({error:'Invalid request.'},{status:400});
 const decoder=new TextDecoder();
 let bytes=0,text='';
 while(true){
  const {done,value}=await reader.read();
  if(done)break;
  bytes+=value.byteLength;
  if(bytes>32768){
   await reader.cancel();
   return Response.json({error:'Request too large.'},{status:413});
  }
  text+=decoder.decode(value,{stream:true});
 }
 text+=decoder.decode();
 let phone='';
 try{phone=String(JSON.parse(text)?.phone||'').trim()}catch{return Response.json({error:'Invalid request.'},{status:400})}
 const key=createHmac('sha256',salt).update(phone).digest('hex');
 const now=Date.now();
 if(windows.size>=5000)for(const [k,v] of windows)if(v.until<=now)windows.delete(k);
 const current=windows.get(key);
 const bucket=current&&current.until>now?current:{until:now+60000,count:0};
 if(++bucket.count>10||(!current&&windows.size>=5000))return Response.json({error:'Please wait a minute before retrying.'},{status:429,headers:{'Retry-After':'60'}});
 windows.set(key,bucket);
 return submitLead(new Request(request.url,{method:'POST',body:text}),db);
}
