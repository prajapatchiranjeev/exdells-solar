'use client';
import {measure} from '@/lib/measurement';

import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowUpRight } from 'lucide-react';

type FormStatus = { kind: 'success' | 'error'; message: string } | null;

export default function LeadForm() {
  const [step,go]=useState(0);
  const [details,fill]=useState({city:'',units:'',area:'',context:'',via:''});
  const formRef=useRef<HTMLFormElement>(null);
  const titles=['Property & location','Energy & roof','System preferences','Contact & consent','Request received'];
  function next(){
    const fields=formRef.current?.querySelectorAll<HTMLInputElement>('fieldset:not([hidden]) input');
    for(const field of fields||[])if(!field.reportValidity())return;
    go(i=>Math.min(3,i+1));
  }
  useEffect(()=>{if(step)formRef.current?.querySelector<HTMLElement>('h2')?.focus()},[step]);
  const attempt = useRef({ payload: '', id: '' });
  const [status, setStatus] = useState<FormStatus>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [prefill,setPrefill] = useState({bill:'',capacity:''});
  const [category, setCategory] = useState('Residential');
  const [state, setState] = useState('Rajasthan');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const read=(key:string)=>(params.get(key)||'').slice(0,350);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Hydrate prefill once without rendering query values into cached HTML.
    fill({city:read('city').slice(0,120),units:read('units'),area:read('area'),context:[read('context'),read('topic')&&'Advisor topic: '+read('topic').slice(0,32)].filter(Boolean).join(' ').slice(0,350),via:read('via')});
    const customer = params.get('customer');
    const categories: Record<string, string> = {
      home: 'Residential',
      residential: 'Residential',
      commercial: 'Commercial',
      'housing-society': 'Housing Society',
      'housing society': 'Housing Society',
      'housing_society': 'Housing Society',
      'housing-society-solar': 'Housing Society',
    };

    if (customer && categories[customer]) setCategory(categories[customer]);
    const bill=params.get('monthly_bill') || '';
    setPrefill({bill:/^\d+(\.\d+)?$/.test(bill) && Number(bill)<=1e8 ? bill : '',capacity:(params.get('capacity')||'').slice(0,80)});
    const requestedState = params.get('state');
    if (requestedState) setState(requestedState.slice(0, 80));
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;
    if(step<3){next();return;}
    if(step!==3)return;

    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const params = new URLSearchParams(window.location.search);
    data.utm_source = params.get('utm_source') || '';
    data.utm_campaign = params.get('utm_campaign') || '';
    try {
      for (const k of ['utm_source','utm_campaign']) data[k] ||= sessionStorage.getItem('exdells.'+k) || '';
    } catch {}
    for(const k of ['utm_source','utm_campaign']) data[k]=data[k].slice(0,200);
    if(data.channel==='WhatsApp'&&!data.whatsapp_consent){
      setStatus({kind:'error',message:'To request WhatsApp updates, tick the WhatsApp permission box or go back and choose another contact method.'});
      form.querySelector<HTMLInputElement>('[name=whatsapp_consent]')?.focus();
      return;
    }
    if(data.channel==='Email'&&!data.email){
      setStatus({kind:'error',message:'Add your email address or go back and choose another contact method.'});
      form.querySelector<HTMLInputElement>('[name=email]')?.focus();
      return;
    }
    if(data.monthly_bill==='')delete data.monthly_bill;
    data.source = ['Savings','Roof planner','Solar advisor','3D viewer','Service'].includes(details.via)?details.via:'website consultation';
    data.planner=details.context;
    const ref=params.get('report');
    if(ref&&/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(ref))data.report=ref;

    const payload = JSON.stringify(data);
    if (payload !== attempt.current.payload) attempt.current = { payload, id: crypto.randomUUID() };
    data.request_id = attempt.current.id;
    setStatus(null);
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(data),
      });
      const result = await response.json();

      if (!response.ok) {
        setStatus({ kind: 'error', message: result.error || 'We could not send your request. Please try again.' });
        return;
      }

      attempt.current = { payload: '', id: '' };
      form.reset();go(4);
      measure('enquiry_received',data.source);
      setStatus({ kind: 'success', message: 'Your request has been received by the website. The team will review your site details and preferred contact method. Please keep a recent electricity bill handy.' });
    } catch {
      setStatus({ kind: 'error', message: 'We could not confirm receipt. Retry here with the same details to avoid a duplicate.' });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form ref={formRef} className="form card journey" onSubmit={submit}>
      <span className="kicker">Step {step+1} of 5</span>
      <progress max="5" value={step+1} aria-label="Enquiry progress"/>
      <h2 tabIndex={-1}>{titles[step]}</h2>
      <fieldset hidden={step!==0}><label>Project type<select name="customer_type" value={category} onChange={event => setCategory(event.target.value)}><option>Residential</option><option>Commercial</option><option>Housing Society</option></select></label><label>City <span aria-hidden="true">*</span><input name="city" key={details.city} defaultValue={details.city} autoComplete="address-level2" required maxLength={120} /></label><label>State<input name="state" autoComplete="address-level1" value={state} onChange={event => setState(event.target.value)} maxLength={80} /></label></fieldset>
      <fieldset hidden={step!==1}><label>Monthly electricity bill <span className="muted">(₹, optional)</span><input name="monthly_bill" defaultValue={prefill.bill} key={prefill.bill} type="number" min="0" max="100000000" step="any" inputMode="numeric" /></label>
      <label>Monthly consumption (kWh, optional)<input type="number" min="0" max="100000000" step="any" name="units" key={'u'+details.units} defaultValue={details.units}/></label>
      <label>Usable roof (sq ft, optional)<input type="number" min="0" max="10000000" step="any" name="area" key={'a'+details.area} defaultValue={details.area}/></label></fieldset>
      <fieldset hidden={step!==2}><label>Approximate system size <span className="muted">(optional)</span><input name="capacity" defaultValue={prefill.capacity} key={prefill.capacity} placeholder="For example, 5 kW" maxLength={80} /></label>
      <label>Priority (optional)<select name="preference"><option value="">Discuss with engineer</option><option>Reduce electricity bill</option><option>Backup power</option><option>Engineering assessment</option><option>Common-area supply</option></select></label>
      <label>What would you like next?<select name="intent"><option>Discuss options</option><option>General information</option><option>Quotation</option><option>Site survey</option><option>Installation within 30 days</option></select></label>
      <label>Preferred contact<select name="channel"><option>Phone</option><option>Email</option><option>WhatsApp</option></select></label>
      {details.context&&<p>{details.context}</p>}<label>Tell us about your site <span className="muted">(optional)</span><textarea name="message" rows={4} maxLength={2300} placeholder="Location, roof or facility type, and what you would like to achieve" /></label></fieldset>
      <fieldset disabled={step!==3} hidden={step!==3}><label>Name <span aria-hidden="true">*</span><input name="name" autoComplete="name" required minLength={2} maxLength={120} /></label><label>Mobile number <span aria-hidden="true">*</span><input name="phone" type="tel" inputMode="numeric" autoComplete="tel-national" required pattern="[6-9][0-9]{9}" title="Enter a 10-digit Indian mobile number" /></label><label>Email address <span className="muted">(optional)</span><input name="email" type="email" autoComplete="email" maxLength={254} /></label><label className="form-consent"><input name="contact_consent" type="checkbox" required /> I agree that EXDELLS may contact me about this enquiry.</label></fieldset>
      {step===3&&<label className="form-consent"><input type="checkbox" name="whatsapp_consent"/> I agree to receive WhatsApp updates about this enquiry. I can opt out at any time.</label>}
      {step>0&&step<4&&<button type="button" disabled={isSubmitting} onClick={()=>{setStatus(null);go(step-1)}}>← Back</button>}
      {step<3&&<button className="btn" type="button" onClick={next}>Continue →</button>}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="form-honeypot" />
      <button hidden={step!==3} className="btn" type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Sending your request…' : 'Request a consultation'} <ArrowUpRight size={15} aria-hidden="true" />
      </button>
      <p className="form-privacy">We’ll use these details to respond to your project enquiry. <Link href="/privacy">Privacy notice</Link></p>
      {status && <p role="status" aria-live="polite" className={`form-status form-status-${status.kind}`}>{status.message}</p>}
    </form>
  );
}
