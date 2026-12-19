import {qualify,sendToCRM,retryPlan} from './delivery';
import { randomUUID, createHash } from 'node:crypto';
import { z } from 'zod';
import type { db } from './supabase';

const schema = z.object({
  request_id: z.string().uuid().optional(),
  name: z.string().trim().min(2).max(120),
  phone: z.string().regex(/^[6-9]\d{9}$/),
  email: z.string().max(254).email().optional().or(z.literal('')),
  city: z.string().trim().min(1).max(120),
  state: z.string().max(80).optional(),
  customer_type: z.enum(['Residential', 'Commercial', 'Housing Society']),
  monthly_bill: z.coerce.number().min(0).max(100000000).optional(),
  capacity: z.string().max(80).optional(),
  message: z.string().max(3000).optional(),
  source: z.string().max(100).optional(),
  utm_source: z.string().max(200).optional(),
  utm_campaign: z.string().max(200).optional(),
  website: z.string().optional(),
  intent:z.enum(['Discuss options','General information','Quotation','Site survey','Installation within 30 days']).default('Discuss options'),
  channel:z.enum(['Phone','WhatsApp','Email']).default('Phone'),
  whatsapp_consent:z.literal('on').optional(),
  report:z.string().uuid().optional(),
  planner:z.string().max(350).optional(),
  units:z.union([z.literal(''),z.coerce.number().min(0).max(1e8)]).optional(),
  area:z.union([z.literal(''),z.coerce.number().min(0).max(1e7)]).optional(),
  preference:z.string().max(80).optional(),
  contact_consent: z.literal('on'),
});

export async function submitLead(req: Request, connect: typeof db, deliver: typeof fetch = fetch) {
  try {
    const parsed = schema.safeParse(await req.json().catch(()=>null));
    if (!parsed.success) {
      return Response.json({ error: 'Please check the form fields and consent checkbox.' }, { status: 400 });
    }
    if (parsed.data.website) return Response.json({ ok: true });

    const client = connect();
    if (!client) {
      return Response.json({ error: 'Lead storage is not configured yet. Please call or email the team.' }, { status: 503 });
    }

    const d = parsed.data;
    const externalId = d.request_id || randomUUID();
    if((d.channel==='WhatsApp'&&!d.whatsapp_consent)||(d.channel==='Email'&&!d.email)){
      return Response.json({error:'Add email or WhatsApp permission for your chosen channel, or choose Phone in step 3.'},{status:400});
    }
    const queue=process.env.EXDELLS_OUTBOX==='enabled';
    const fingerprint=createHash('sha256').update(JSON.stringify(d)).digest('hex');
    const profile={report:d.report,fingerprint,intent:d.intent,channel:d.channel,whatsapp_consent:!!d.whatsapp_consent,units:d.units,area:d.area,planner:d.planner,preference:d.preference};
    const score=qualify(d.intent,Boolean(d.planner||d.report));
    const row={
      name: d.name,
      phone: d.phone,
      email: d.email || null,
      city: d.city,
      state: d.state || 'Rajasthan',
      customer_type: d.customer_type,
      monthly_bill: d.monthly_bill,
      interested_capacity: d.capacity,
      message:[
        d.message, d.planner,
        typeof d.units==='number' && 'Monthly kWh: '+d.units,
        typeof d.area==='number' && 'Roof sq ft: '+d.area,
        d.preference && 'Preference: '+d.preference,
        'Contact consent: granted',
        d.report&&'Assessment reference: '+d.report,d.capacity&&'Capacity: '+d.capacity,d.monthly_bill!=null&&'Bill INR: '+d.monthly_bill,'Request: '+d.intent,'Preferred contact: '+d.channel,'WhatsApp consent: '+(d.whatsapp_consent?'yes':'no'),'Website qualification: '+score].filter(Boolean).join('\n'),
      source: d.source || 'Website consultation',
      utm_source: d.utm_source,
      utm_campaign: d.utm_campaign,
      status: 'New',
      crm_sync_status: 'pending',
      external_id: externalId,
    };
    const record=queue?{...row,website_profile:profile,contact_consent:true,consent_at:new Date().toISOString(),website_score:score,next_delivery_at:new Date().toISOString()}:row;
    const {data:inserted,error}=await client.from('leads').insert(record).select('id').single();

    if (error?.code === '23505' && d.request_id) {
      const existing = queue ? await client.from('leads').select('id,website_profile').eq('external_id',externalId).maybeSingle() : await client.from('leads').select('id,name,phone,email,city,state,customer_type,message,source,utm_source,utm_campaign').eq('external_id', externalId).maybeSingle();
      if (!existing.error && existing.data) {
        const prior=existing.data as Record<string,unknown> & {website_profile?:{fingerprint?:string}};
        if(queue?prior.website_profile?.fingerprint!==fingerprint:(['name','phone','email','city','state','customer_type','message','source','utm_source','utm_campaign'] as const).some(k=>(prior[k]??null)!==(row[k]??null)))return Response.json({error:'Submission reference already used. Check the details before retrying.'},{status:409});
        return Response.json({ ok: true });
      }
    }
    if (error || !inserted) throw error || new Error('Lead insert failed');

    // Once stored, the receipt belongs to the website even if tracking fails.
    const url=process.env.CRM_SYNC_URL,token=process.env.CRM_SYNC_TOKEN;
    if(!queue&&process.env.EXDELLS_INLINE_DELIVERY==='approved'&&url&&token){
      const result=await sendToCRM({...row,contact_consent:true},url,token,deliver);
      const {crm_sync_status,crm_synced_at,crm_sync_error}=retryPlan(result,1);
      try{
        const tracked=await client.from('leads').update({crm_sync_status,crm_synced_at,crm_sync_error}).eq('id',inserted.id);
        if(tracked.error)console.warn('crm_tracking_unconfirmed');
      }catch{console.warn('crm_tracking_unconfirmed')}
    }
    return Response.json({ok:true});
  }catch{
    return Response.json({error:'Receipt could not be confirmed. Please retry using the same details.'},{status:500});
  }
}
