'use client';
import {measure} from '@/lib/measurement';

import {useEffect,useRef,useState} from 'react';
const stages=[
 ['Sunlight','Daylight reaches the roof.','Shading, orientation and the usable roof area shape how much light the array can capture.'],
 ['Panels','Light becomes direct current.','Photovoltaic cells convert sunlight into DC electricity. Connected modules feed the inverter.'],
 ['Inverter','The current changes form.','The inverter converts DC into alternating current compatible with the building’s electrical supply.'],
 ['Building','The site uses the power.','Daytime appliances and equipment can draw from the solar supply. The grid supplies the balance.'],
 ['Savings','Grid purchases can fall.','Each unit used on site can offset a purchased unit. Actual savings depend on the tariff, meter and consumption pattern.']
];
const pins=[[46,4],[63,12],[24,35],[71,61],[46,74]];
export default function EnergyStory(){
 const studio=useRef<HTMLDialogElement>(null);
 const [opened,setOpened]=useState(false);
 const [step,setStep]=useState(0);
 const [night,setNight]=useState(false);
 const section=useRef<HTMLElement>(null);
 const manual=useRef(false);
 useEffect(()=>{
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let frame=0;
  function update(){
   frame=0;
   if(reduced.matches)return;
   const rect=section.current?.getBoundingClientRect();
   if(!rect)return;
   if(rect.bottom<0 || rect.top>innerHeight){manual.current=false;return;}
   if(!manual.current)setStep(Math.max(0,Math.min(4,Math.floor((innerHeight*.8-rect.top)/(innerHeight*.6+rect.height*.25)*5))));
  }
  function schedule(){if(!frame&&!reduced.matches)frame=requestAnimationFrame(update)}
  const node=section.current;
  if(!node)return;
  const observer=new IntersectionObserver(([entry])=>{
   if(entry.isIntersecting){
    const image=node.querySelector('img');
    if(image)void image.decode().catch(()=>{});
    schedule();
    addEventListener('scroll',schedule,{passive:true});
   }else{
    manual.current=false;
    removeEventListener('scroll',schedule);
   }
  },{rootMargin:'400px 0px'});
  observer.observe(node);
  return ()=>{observer.disconnect();cancelAnimationFrame(frame);removeEventListener('scroll',schedule)};

 },[]);
 function choose(i:number){manual.current=true;setStep(i);}
 return <section ref={section} id="energy" className="energy-chapter"><div className="shell energy-layout">
 <div className="energy-intro"><span className="kicker">03 / Energy, explained</span><h2>Follow the<br/> <em>current.</em></h2>
 <p>Trace the flow through this illustrated home, from roof to inverter to the rooms below.</p>
 <button aria-haspopup="dialog" className="gold-action launch" onClick={()=>{measure('studio_open');setOpened(true);studio.current?.showModal()}}>Explore solar in 3D ↗</button>
 <dialog className="studio" aria-label="Solar house studio" ref={studio} onClose={()=>setOpened(false)}>
 <button className="exit-studio" onClick={()=>studio.current?.close()}>Close 3D ×</button>
 {opened && <iframe title="Interactive solar house" src="/solar-studio/index.html"/>}
 </dialog>
 <div className="day-switch"  role="group" aria-label="Time of day">{['Day','Night'].map((s,i)=><button key={s} aria-pressed={night===Boolean(i)} onClick={()=>{setNight(Boolean(i));manual.current=true;}}>{s}</button>)}</div>
 <details className="energy-transcript"><summary>Explore the technology</summary><ol>{stages.map(s=><li key={s[0]}><b>{s[0]}.</b> {s[2]}</li>)}</ol><p>A typical module combines a protective glass face, encapsulated cells and a back layer. Roof anchors, rails and clamps support the array while keeping access clear. Mounting and waterproofing depend on the roof.</p></details></div>
 <div className={'energy-board '+(night?'is-night':'')}><div className="drawing" data-step={step}><picture><source media="(max-width:780px)" srcSet="/energy/cutaway-768.webp"/><img src="/energy/cutaway-1200.webp" decoding="async" alt="Concept cutaway with rooftop modules, an inverter and a distribution board above the living room" loading="lazy" width="1200" height="676"/></picture>
 <svg viewBox="0 0 1672 941" aria-hidden="true">
 <path className="energy-line" d={night?'M1560 805 H1460 V465 H522 V374':'M1050 114 L824 105 L463 93 V204 H331 V404 H400 V355 M419 383 V410 H522 V345 L543 345 V465 H1190 V567'} />
 </svg>{pins.map(([x,y],i)=><button className="diagram-pin" key={i} style={{left:x+'%',top:y+'%'}} aria-label={'Explore '+stages[i][0]} aria-pressed={step===i} onClick={()=>choose(i)}><span>0{i+1}</span></button>)}</div>
 <div className="stage-nav" role="group" aria-label="Energy stages">{stages.map((s,i)=><button key={s[0]} aria-pressed={step===i} onClick={()=>choose(i)}>{s[0]}</button>)}</div>
 <div className="stage-copy" aria-live="polite"><span className="kicker">{night?'Night · grid connected':'Day · grid connected'} / 0{step+1}</span><h3>{night?['Sunlight has faded.','Generation pauses.','No solar input.','Grid power serves the site.','Solar offset pauses.'][step]:stages[step][1]}</h3><p>{night?'This illustrated on-grid system has no battery. After sunset the building draws from the grid.':stages[step][2]}</p></div>
 </div></div></section>;
}
