'use client';

import {useEffect,useRef,useState} from 'react';
import {ArrowUpRight} from 'lucide-react';

type Offering={slug:string;title:string;short:string};
const visual:Record<string,[string,string,string]> = {
 'residential-solar':['terrace','Residential','Residential'],
 'commercial-solar':['factory','Commercial','Commercial'],
 'housing-society-solar':['society','Housing societies','Housing Society']
};
export default function Solutions({items}:{items:Offering[]}){
 const [index,setIndex]=useState(0);
 const spread=useRef<HTMLDivElement>(null);
 const [near,setNear]=useState(false);
 useEffect(()=>{
  if(!spread.current)return;
  const observer=new IntersectionObserver(([entry])=>{
   if(entry.isIntersecting){setNear(true);observer.disconnect();}
  },{rootMargin:'520px 0px'});
  observer.observe(spread.current);
  return ()=>observer.disconnect();
 },[]);
 const item=items[index] || items[0];
 if(!item) return <a href="/compare-systems">Compare system options →</a>;
 const [photo,,category]=visual[item.slug];
 const plate=<picture key={photo}><source media="(max-width:700px)" srcSet={'/energy/'+photo+'-768.webp'}/><img src={'/energy/'+photo+'-1200.webp'} alt={category+' rooftop solar concept'} decoding="async" width="1200" height="750" loading={index===0?"lazy":"eager"}/></picture>;
 return <div ref={spread} onFocus={()=>setNear(true)} className="offer-spread"><div className="offer-picker"><span className="kicker">02 / Solar solutions</span><h2>Designed for<br/> <em>your site.</em></h2>
 <div role="group" aria-label="Choose your property">{items.map((s,i)=><button key={s.slug} aria-pressed={item.slug===s.slug} onClick={()=>{setNear(true);setIndex(i)}}><span>0{i+1}</span>{visual[s.slug][1]}<ArrowUpRight size={20}/></button>)}</div></div>
 <div className="offer-plate" data-site={photo}>{near&&plate}<noscript>{plate}</noscript><div aria-live="polite"><span className="kicker">0{index+1} / Architectural concept</span><h3>{item.title}</h3><p>{item.short}</p><a href={'/services/'+item.slug}>Explore solution ↗</a><a href={'/contact?customer='+encodeURIComponent(category.toLowerCase())}>Consultation ↗</a></div></div>
 </div>;
}
