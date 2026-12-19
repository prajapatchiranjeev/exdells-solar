'use client';
import {measure} from '@/lib/measurement';
import Link from 'next/link';
import {useEffect,useRef,useState,lazy,Suspense} from 'react';
import {assess,defaults,format,guidance,handoff,normalise,type Inputs} from '@/lib/assessment';
import {propertyTypes} from '@/lib/solar-plan';
import {businessContact} from '@/lib/business';
const Advisor=lazy(()=>import('./solar-advisor'));
const seasons=[.86,.92,1.1,1.18,1.2,1.08,.83,.84,.97,1.1,1,.92];
const months='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
const tabs=['Savings','Roof planner','Solar advisor'];
export default function Desk(){
 const [d,set]=useState(defaults),[tab,select]=useState(0),[month,setMonth]=useState(0);
 const [busy,status]=useState(''),[open,show]=useState(false),[draft,edit]=useState<string|null>(null);
 const [report,remember]=useState<{inputs:Inputs;ref:string}>();
 const dialog=useRef<HTMLDialogElement>(null);
 useEffect(()=>{
  const q=new URLSearchParams(location.search);
  const area=q.get('area')||defaults.area;
  // eslint-disable-next-line react-hooks/set-state-in-effect -- Read browser-only assessment parameters once after static hydration.
  set({...defaults,city:(q.get('city')||'').slice(0,120),property:normalise(q.get('customer')||''),state:q.get('state')||'Rajasthan',area,width:String(Math.max(20,Math.ceil(+area/25))),bill:q.get('monthly_bill')||defaults.bill,tariff:q.get('tariff')||defaults.tariff});
  if(location.hash==='#advisor')select(2);
  if(location.hash==='#roof')select(1);
 },[]);
 const r=assess(d);
 const reference=report?.inputs===d?'&report='+report.ref:'';
 function change(key:keyof Inputs,value:string){
  if(tab===1)measure('planner_interaction');
  const next={...d,[key]:value};
  if(key==='area' && tab===0 && +value>+d.width*+d.length && +d.length>0){
   next.width=String(Math.min(10000,Math.ceil(+value/+d.length)));
  }
  set(next);edit(null);status('');
 }
 function field(key:keyof Inputs,label:string,max:number,min=0,slider=0){
  return <label>{label}<input type="number" min={min} max={max} step="any" value={d[key]} onChange={e=>change(key,e.target.value)}/>{slider>0&&<input aria-label={label+' slider'} type="range" min={min} max={slider} step={slider>1000?100:1} value={Math.min(slider,+d[key])} onChange={e=>change(key,e.target.value)}/>}</label>
 }
 function options(key:keyof Inputs,label:string,values:readonly string[]){
  return <label>{label}<select aria-label={label} value={d[key]} onChange={e=>change(key,e.target.value)}>{values.map(v=><option key={v}>{v}</option>)}</select></label>
 }
 const source=tabs[tab];
 const columns=r?Math.min(r.placed||1,Math.max(1,Math.round(Math.sqrt(r.placed*(+d.length||1)/(+d.width||1))))):1;
 const rows=Math.max(1,Math.ceil((r?.placed||0)/columns));
 const note=r?`Hello EXDELLS, please assess my ${d.property.toLowerCase()} site in ${d.city||d.state}. Monthly use ~${format(r.consumption)} kWh, usable roof ${format(r.usable)} sq ft, preliminary size ${format(r.capacity)} kW. ${r.large?'Please arrange an engineering review.':''}`:'';
 return <main className="assessment"><div className="shell">
 <span className="kicker">EXDELLS / Solar assessment</span><h1>What can your <em>roof do?</em></h1>
 <div className="choices">{tabs.map((t,i)=><button key={t} aria-pressed={tab===i} onClick={()=>select(i)}>{t}</button>)}</div>
 <div className="workbench"><div className="controls">
 {options('property','Property type',propertyTypes)}
 <label>City or district (optional)<input maxLength={60} placeholder="Enter location" value={d.city} onChange={e=>change('city',e.target.value)}/></label>
 {options('state','State',['Rajasthan','Other state'])}
 {options('mode','Calculate from',['Bill','Consumption'])}
 {d.mode==='Bill'?field('bill','Monthly bill (₹)',1e8,0,30000):field('units','Monthly use (kWh)',1e8,0,5000)}
 {field('tariff','Tariff (₹ per kWh)',100,1,20)}
 {field('area','Available area (sq ft)',1e7,0,3000)}
 <label>Panel reference<select value={d.ratio} onChange={e=>change('ratio',e.target.value)}><option value="5/9">5 kW · 9 panels</option><option value="3/6">3 kW · 6 panels</option></select></label>
 {tab===1&&<>{field('length','Length (ft)',10000)}{field('width','Width (ft)',10000)}{field('clearance','Edge spacing (ft)',10,0,10)}{options('shade','Shading',['Little shade','Partial shade','Heavy shade','Unsure'])}</>}
 <p className="span">{guidance(d.property)} {tab!==1&&<>Planning envelope expands with area. {d.length} × {d.width} ft. <button onClick={()=>select(1)}>Edit dimensions ↗</button></>}</p>
 <button className="reset" onClick={()=>{set(defaults);edit(null);status('')}}>Reset inputs</button></div>
 <div className="readout">
 {!r?<p role="alert">Check each input. Use non-negative numbers, a tariff of ₹1–100 and a monthly bill up to ₹10,00,00,000. Check roof dimensions and spacing in the planner.</p>:tab===2?<Suspense fallback={<p>Loading advisor…</p>}><Advisor r={r} link={handoff(d,r,source)+reference}/></Suspense>:<>
 {tab===0?<><span className="kicker">Potential monthly savings</span><strong className="amount" key={r.savings}>₹{format(r.savings)}</strong>
 <p>{format(r.consumption)} kWh monthly use · ₹{format(r.cost)} equivalent bill</p>
 <dl>{[['Suggested size',format(r.capacity)+' kW'],['Roof needed',format(r.required)+' sq ft'],['Monthly output',format(r.generation)+' kWh'],['Annual output',format(r.generation*12)+' kWh'],['Annual savings','₹'+format(r.annual)],['Approx. panels',r.panels]].map(([key,v])=><div key={key}><dt>{key}</dt><dd>{v}</dd></div>)}</dl>
 <div className="season" aria-label="Illustrative seasonal generation">{months.map((m,i)=><button key={m} aria-label={m+' '+format(r.generation*seasons[i])+' kWh'} aria-pressed={month===i} onClick={()=>setMonth(i)}><i style={{height:(r.generation?seasons[i]*60:0)+'px'}}/>{m[0]}</button>)}</div>
 <p aria-live="polite">{months[month]} · {format(r.generation*seasons[month])} kWh in an illustrative seasonal profile. Actual weather varies.</p>
 <p>Potential grid electricity displaced · up to {format(r.generation*12)} kWh/year if fully consumed on site.</p></>:<>
 <span className="kicker">Rooftop study · schematic</span><h2>{r.placed} panels · {format(r.installed)} kW</h2>
 <svg viewBox="0 0 360 210" role="img" aria-label={r.placed+' approximate panel spaces on roof'}><defs><pattern id="roof" width="14" height="14" patternUnits="userSpaceOnUse"><path d="M14 0H0V14" stroke="#595e55" fill="none"/></pattern></defs>
 <rect x="5" y="5" width="350" height="200" fill="url(#roof)" stroke="#f5d78e" strokeDasharray="5 4"/>
 {Array.from({length:r.placed},(_,i)=>{const w=Math.min(76,320/columns),h=Math.min(88,165/rows);return <g key={i} transform={`translate(${180-columns*w/2+i%columns*w},${105-rows*h/2+Math.floor(i/columns)*h})`}><rect width={w*.92} height={h*.92} fill="#1f4b65" stroke="#e9e7da"/><path d={`M0 ${h*.46}h${w*.92} M${w*.46} 0v${h*.92}`} stroke="#a6b9be"/></g>})}</svg>
 <p>{format(r.usable)} sq ft usable · {format(r.coverage)}% of planning allowance used. {r.panels} panels needed for the {format(r.capacity)} kW target.</p>
 <p>Diagram is schematic. The count uses area and equipment ratios, not measured module dimensions. Spacing reduces the perimeter on every side. Shade is recorded for survey only. An engineer must verify structure, access, shade and module fit.</p></>}
 <p>Sizing limit · {r.limit}. {r.large&&'Demand exceeds 20 kW. An engineer must assess your full requirements.'}</p>
 <a className="gold-action" href={handoff(d,r,source)+reference}>{r.large?'Request engineering review':'Request a site assessment'} ↗</a>
 </>}
 </div></div>
 {r&&<><div className="tools"><button onClick={()=>{measure('studio_open');show(true);dialog.current?.showModal()}}>View estimate in 3D ↗</button>
 <button disabled={busy==='Preparing PDF…'} onClick={async()=>{status('Preparing PDF…');try{const ref=crypto.randomUUID();await (await import('./report')).download(d,r,ref);remember({inputs:d,ref});measure('pdf_generated');status('Download ready')}catch{status('PDF unavailable. Retry the download.')}}}>Download assessment PDF ↓</button><span role="status">{busy}</span></div>
 <dialog className="studio" ref={dialog} onClose={()=>show(false)} aria-label="Personalised solar scene"><a style={{float:'left',padding:12,color:'#f5d78e'}} href={handoff(d,r,'3D viewer')+reference}>Discuss this site ↗</a><button className="exit-studio" onClick={()=>dialog.current?.close()}>Close 3D ×</button>{open&&<iframe title="Interactive solar house" src={'/solar-studio/index.html?'+new URLSearchParams({kw:String(r.installed),count:String(r.placed),coverage:String(r.coverage)})}/>}</dialog>
 <details><summary>Review WhatsApp enquiry</summary><textarea aria-label="Editable WhatsApp message" value={draft??note} onChange={e=>edit(e.target.value)} maxLength={800}/><p>Select a number, then review and send in WhatsApp.</p>{businessContact.support.map(s=><a target="_blank" rel="noreferrer" key={s.href} href={'https://wa.me/'+s.href.slice(5)+'?text='+encodeURIComponent(draft??note)}>{s.display} ↗</a>)}</details></>}
 <details><summary>How these estimates work</summary><p>We divide the bill by the tariff or use your monthly kWh. Capacity is the smallest of monthly kWh ÷ 120, usable sq ft ÷ 100 and 20 kW. Annual estimates use 12 months. Savings assume full offset at your tariff, capped at the bill. The seasonal example redistributes annual generation across months. Whole panels use ratios from the <a href="/pricing">2025 reference</a>. Layout rounds down to fit, while target counts round up. Confirm module dimensions and electrical design with an engineer.</p><Link prefetch={false} href="/#energy">Explore the accessible energy diagram ↗</Link></details>
 </div></main>
}
