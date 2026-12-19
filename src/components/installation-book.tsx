'use client';
import Image from 'next/image';
import {useRef,useState} from 'react';
import {ArrowLeft,ArrowRight,Maximize2,X} from 'lucide-react';
import {installationPhotos} from '@/lib/installations';

export default function InstallationBook(){
 const strip=useRef<HTMLDivElement>(null);
 function browse(step:number){
  const node=strip.current;
  if(!node)return;
  const stops=Array.from(node.children,el=>el.getBoundingClientRect().left-node.getBoundingClientRect().left);
  const next=step>0?stops.find(x=>x>8):stops.reverse().find(x=>x< -8);
  const end=node.scrollWidth-node.clientWidth;
  node.scrollTo({left:step>0&&node.scrollLeft>=end-2?0:step<0&&node.scrollLeft<2?end:node.scrollLeft+(next??0),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 }
 const dialog=useRef<HTMLDialogElement>(null);
 const [active,setActive]=useState(0);
 const move=(step:number)=>setActive(i=>(i+step+installationPhotos.length)%installationPhotos.length);
 const photo=installationPhotos[active];
 return <><div ref={strip} className="photo-strip" aria-label="Installation photographs">{installationPhotos.map((p,i)=><button key={p.url} onClick={()=>{setActive(i);dialog.current?.showModal();}} aria-haspopup="dialog" aria-label={'Enlarge '+p.title}>
 <Image src={p.image} alt={p.alt} width={540} height={540} sizes="(max-width:700px) 76vw, 36vw"/><span><b>0{i+1}　{p.title}</b><Maximize2 size={15}/></span></button>)}</div>
 <div className="strip-tools"><span>EXDELLS archive　 /　 {installationPhotos.length} photographs</span><button aria-label="Previous installation" onClick={()=>browse(-1)}><ArrowLeft size={19}/></button><button aria-label="Next installation" onClick={()=>browse(1)}><ArrowRight size={19}/></button></div>
 <dialog ref={dialog} className="photo-dialog" aria-label="Installation photograph" onKeyDown={e=>{if(e.key==='ArrowRight')move(1);if(e.key==='ArrowLeft')move(-1);}} onClick={e=>{if(e.target===dialog.current)dialog.current.close();}}>
 <button className="dialog-close" aria-label="Close photograph" onClick={()=>dialog.current?.close()}><X/></button>
 <figure><Image width={1080} height={[1440,810,810,1350,1350][active]} sizes="(max-width:768px) 94vw, 80vh" src={photo.image} alt={photo.alt} loading="lazy"/><figcaption aria-live="polite">{photo.alt} · {active+1} / {installationPhotos.length}</figcaption></figure>
 <div className="dialog-actions"><button aria-label="Previous photograph" onClick={()=>move(-1)}><ArrowLeft/></button><a href={photo.url} target="_blank" rel="noreferrer">Original EXDELLS post ↗</a><button aria-label="Next photograph" onClick={()=>move(1)}><ArrowRight/></button></div>
 </dialog></>;
}
