'use client';

import Link from 'next/link';
import {useEffect,useRef,useState} from 'react';
import {usePathname} from 'next/navigation';
import {ArrowUpRight, ChevronDown, Menu} from 'lucide-react';
import {services,locations} from '@/lib/content';

const explore = [['About','/about'],['Projects','/projects'],['Pricing','/pricing'],['Calculator','/calculator'],['Compare systems','/compare-systems'],['Insights','/blog'],['Careers','/careers'],['Contact','/contact']];
export default function SiteHeader(){
  const pathname=usePathname();
  const header=useRef<HTMLElement>(null);
  const [section,setSection]=useState('');
  const [scrolled,setScrolled]=useState(false);
  function close(){header.current?.querySelectorAll('details[open]').forEach(el=>el.removeAttribute('open'));}
  useEffect(()=>{
    close();
    const query=new URLSearchParams(window.location.search);
    try {for(const key of ['utm_source','utm_campaign']){const value=query.get(key);if(value)sessionStorage.setItem('exdells.'+key,value.slice(0,200));}} catch {}
  },[pathname]);
  useEffect(()=>{
    const targets=pathname==='/'?Array.from(document.querySelectorAll<HTMLElement>('#solutions,#calculator,#installations')):[];
    const observer=new IntersectionObserver(entries=>{
      for(const e of entries) setSection(previous=>e.isIntersecting?e.target.id:previous===e.target.id?'':previous);
    },{rootMargin:'-80px 0px -'+Math.round(innerHeight*.45)+'px'});
    targets.forEach(t=>observer.observe(t));
    // Update the masthead only when crossing its visual threshold.
    let previous:boolean|undefined;
    const scroll=()=>{
      const next=window.scrollY>30;
      if(next===previous)return;
      previous=next;
      setScrolled(next);
    };
    const outside=(e:PointerEvent)=>{if(!header.current?.contains(e.target as Node))close();};
    function escape(e:KeyboardEvent){
      const open=header.current?.querySelector<HTMLDetailsElement>('details[open]');
      if(e.key==='Escape' && open){open.open=false;open.querySelector('summary')?.focus();}
    }
    scroll();
    window.addEventListener('scroll',scroll,{passive:true});
    document.addEventListener('pointerdown',outside);
    document.addEventListener('keydown',escape);
    return ()=>{observer.disconnect();window.removeEventListener('scroll',scroll);document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape);};
  },[pathname]);
  function panel(){
    return <div className="nav-sheet" onClick={e=>{if((e.target as Element).closest('a')) close();}}>
      <div><strong>Solar solutions</strong>{services.map(s=><Link prefetch={false} key={s.slug} aria-current={pathname==='/services/'+s.slug?'page':undefined} href={'/services/'+s.slug}>{s.title}</Link>)}</div>
      <div><strong>Explore</strong>{explore.map(([text,url])=><Link prefetch={false} href={url} key={url} aria-current={pathname===url?"page":undefined}>{text}</Link>)}{locations.map(l=><Link prefetch={false} key={l.slug} href={'/locations/'+l.slug}>Solar in {l.name}</Link>)}</div>
    </div>;
  }
  return <header ref={header} className={'mast '+(pathname==='/'&&!scrolled?'mast-clear':'')} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))close();}}>
    <div className="mast-inner"><Link prefetch={false} href="/" className="logo" aria-label="EXDELLS home">EXDELLS<small>SOLAR · ENGINEERING · ENERGY</small></Link>
    <nav className="mast-desktop" aria-label="Main"><details><summary className={pathname.startsWith("/services/")||pathname==="/"&&section==="solutions"?"current":""}>Solutions <ChevronDown size={13}/></summary>{panel()}</details> {([['/projects','Installations','installations'],['/calculator','Savings calculator','calculator'],['/about','About','']]).map(([href,label,id])=><Link prefetch={false} key={href} href={href} aria-current={pathname===href?'page':undefined} className={pathname==='/'&&id&&section===id?'current':''}>{label}</Link>)}</nav>
    <Link prefetch={false} aria-current={pathname==="/contact"?"page":undefined} className="mast-cta" href="/contact">Consultation <ArrowUpRight size={15}/></Link>
    <details className="mast-mobile"><summary aria-label="Navigation menu"><Menu size={22}/></summary>{panel()}</details></div>
  </header>;
}
