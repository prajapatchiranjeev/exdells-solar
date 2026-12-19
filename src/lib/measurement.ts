// Development sink only. Never forward URLs, form values or event targets.
type EventName='page_view'|'service_engaged'|'calculator_start'|'estimate_continue'|'planner_interaction'|'studio_open'|'advisor_interaction'|'pdf_generated'|'consultation_start'|'enquiry_received'|'whatsapp_click'|'phone_click';
const channels=['Savings','Roof planner','3D viewer','Solar advisor','Service','website consultation'];
const areas=['services','locations','blog','projects','calculator','contact','pricing','about','faqs','compare-systems'];
export function measure(name:EventName,source?:string){
 if(typeof window==='undefined'||!['127.0.0.1','localhost'].includes(location.hostname))return;
 try{
  if(sessionStorage.getItem('exdells.measure.local')!=='consented')return;
  const section=location.pathname.split('/')[1];
  if(section==='admin'||section==='api')return;
  const page=!section?'home':areas.includes(section)?section:'other';
  window.dispatchEvent(new CustomEvent('exdells:local',{detail:{name,page,source:source&&channels.includes(source)?source:'other'}}));
 }catch{/* Restricted storage must never interrupt a consultation. */}
}
export function observePage(){
 if(!['127.0.0.1','localhost'].includes(location.hostname))return;
 try{if(sessionStorage.getItem('exdells.measure.local')!=='consented')return}catch{return}
 measure('page_view');
 const fired=new Set<EventName>();
 function once(name:EventName){
  if(!fired.has(name)){fired.add(name);measure(name)}
 }
 function interact(e:Event){
  if(!(e.target instanceof Element))return;
  const el=e.target;
  if(el.closest('form.journey'))once('consultation_start');
  if(el.closest('.meter-fields,.assessment .controls'))once('calculator_start');
  if(el.closest('.advisor'))once('advisor_interaction');
  if(e.type!=='click')return;
  const href=el.closest('a')?.getAttribute('href')||'';
  if(href.startsWith('tel:'))measure('phone_click');
  if(href.startsWith('https://wa.me/'))measure('whatsapp_click');
  if(location.pathname.startsWith('/services/')&&el.closest('main a'))once('service_engaged');
  if(el.closest('.meter-desk,.assessment')&&href.startsWith('/contact?'))once('estimate_continue');
 }
 document.addEventListener('click',interact,true);
 document.addEventListener('input',interact,true);
 return ()=>{document.removeEventListener('click',interact,true);document.removeEventListener('input',interact,true)};
}
