'use client';

import {useRef,useState} from 'react';
import {ArrowDown,ArrowUpRight,Box,X} from 'lucide-react';

export function SolarHero(){

 const picture=useRef<HTMLPictureElement>(null);
 return <section className="film" aria-labelledby="cover-title"
  onPointerMove={e=>{
   if(e.pointerType!=='mouse'||!matchMedia('(prefers-reduced-motion: no-preference) and (min-width: 960px)').matches)return;
   picture.current?.style.setProperty('--mx',((e.clientX/innerWidth-.5)*18)+'px');
   picture.current?.style.setProperty('--my',((e.clientY/innerHeight-.5)*12)+'px');
  }} onPointerLeave={()=>{picture.current?.style.removeProperty('--mx');picture.current?.style.removeProperty('--my')}}>
  <picture ref={picture}>
   <source media="(max-width: 700px), (orientation: portrait)" srcSet="/energy/mobile-480.webp 480w, /energy/mobile-768.webp 768w, /energy/mobile-full.webp 941w" sizes="100vw"/>
   <img className="film-image" fetchPriority="high" loading="eager" width="1774" height="887" alt="Concept residence with solar arrays on the terrace in the Rajasthan hills at sunset" src="/energy/villa-full.webp" srcSet="/energy/villa-1200.webp 1200w, /energy/villa-full.webp 1774w" sizes="(min-aspect-ratio:2/1) 100vw, 195vh"/>
  </picture>
  <div className="shell film-text">
   <div className="folio"><i/> Solar engineering <span>/</span> Rajasthan, India</div>
   <h1 id="cover-title">Engineering<br/>the future<br/><em>of energy.</em></h1>
   <p>Intelligent solar solutions for homes, businesses and communities.</p>
   <div className="film-actions"><a href="#calculator" className="gold-action">Calculate solar savings <ArrowUpRight size={17}/></a><a href="#solutions">Explore solutions <ArrowDown size={15}/></a></div>
  </div>
  <div className="shell film-base"><a href="#technology"><span aria-hidden="true"><ArrowDown size={17}/></span> Scroll to discover</a><small>Architectural concept</small></div>
 </section>
}

export function ModuleShowcase(){
 const trigger=useRef<HTMLButtonElement>(null);
 const dialog=useRef<HTMLDialogElement>(null);
 const [active,show]=useState(false);
 return <section className="module-section" id="technology">
  <picture>
   <source media="(max-width: 700px)" srcSet="/energy/cell-768.webp"/>
   <img width="1774" height="887" alt="Concept detail of solar cells under glass beside a brushed aluminium frame" src="/energy/cell-full.webp" srcSet="/energy/cell-1200.webp 1200w, /energy/cell-full.webp 1774w" sizes="100vw" loading="lazy" decoding="async"/>
  </picture>
  <div className="shell">
   <div className="folio"><i/> 01 <span>/</span> Photovoltaics</div>
   <h2>Inside a<br/><em>solar panel.</em></h2>
   <p>A glass face protects the cells that turn sunlight into electricity. Separate the layers to see how they work together.</p>
   <button ref={trigger} onClick={()=>{show(true);dialog.current?.showModal()}} aria-haspopup="dialog" className="inspect"><Box size={19}/> Inspect panel in 3D</button>
   <small>Illustrative module · No product specifications</small>
  </div>
  <dialog ref={dialog} className="panel-dialog" onClose={()=>{show(false);trigger.current?.focus({preventScroll:true})}} aria-label="Solar panel construction">
   <button className="exit-panel" aria-label="Close panel explorer" onClick={()=>dialog.current?.close()}><X/></button>
   {active&&<iframe title="Interactive photovoltaic module" src="/solar-studio/module.html"/>}
  </dialog>
 </section>
}
