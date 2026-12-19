import {ScanLine, DraftingCompass, PanelsTopLeft, ClipboardCheck} from 'lucide-react';
import Link from 'next/link';
import {meta,PageGraph} from '@/lib/seo';
import {SolarHero,ModuleShowcase} from '@/components/solar-cinema';
import {businessContact} from '@/lib/business';
import './cinema.css';
import {services} from '@/lib/content';
import {db} from '@/lib/supabase';
import Calculator from '@/components/calculator';
import Solutions from '@/components/solutions-edition';
import EnergyStory from '@/components/energy-story';
import InstallationBook from '@/components/installation-book';
export const metadata=meta('/','Solar EPC in Rajasthan for Homes, Businesses & Societies | EXDELLS','Plan rooftop solar in Rajasthan with EXDELLS. Explore residential, commercial and housing-society EPC, system comparisons, a solar estimator and site assessment.');


export const revalidate = 300;

async function loadHomeContent() {
  const client = db();
  if (!client) return { offerings: services, projects: [] as {id:string;slug:string;name:string}[] };
  const [serviceResult, projectResult] = await Promise.all([
    client.from('services').select('slug,title,short_description,description,image_url').eq('published', true).order('title'),
    client.from('projects').select('id,slug,name,location,project_type,capacity_kw,description,project_images(image_url,alt_text,sort_order)').eq('published', true).order('created_at', { ascending: false }).limit(3),
  ]);
  const offerings = serviceResult.data ? serviceResult.data.map(s => ({ slug: s.slug, title: s.title, short: s.short_description || s.description, description: s.description, image: s.image_url || '' })) : services;
  return { offerings, projects: projectResult.data || [] };
}

export default async function Home(){
  const {offerings,projects}=await loadHomeContent();
  const types=['residential-solar','commercial-solar','housing-society-solar'];
  const items=types.flatMap(slug=>offerings.filter(s=>s.slug===slug));
  return <main id="main" className="edition cinema"><PageGraph path="/" name="Solar EPC in Rajasthan for Homes, Businesses &amp; Societies"/>
    <SolarHero/>
    <ModuleShowcase/>
    <section id="solutions" className="paper chapter"><div className="shell"><Solutions items={items}/></div></section>
    <EnergyStory/>
    <section id="calculator" className="chapter paper"><div className="shell"><span className="kicker">04 / Solar savings calculator</span><h2>Your roof, <em>in numbers.</em></h2><Calculator/></div></section>
    <section id="installations" className="chapter archive"><div className="shell"><div className="chapter-head"><div><span className="kicker">05 / Actual EXDELLS installations</span><h2>From the <em>rooftops.</em></h2></div><Link prefetch={false} href="/projects">Project library ↗</Link></div><InstallationBook/>
    {projects.length>0 && <div className="case-links">{projects.map(p=><a href={'/projects/'+p.slug} key={p.id}>{p.name} ↗</a>)}</div>}</div></section>
    <section className="paper chapter"><div className="shell field-notes"><div><span className="kicker">06 / Installation process</span><h2>From survey<br/> to <em>switch-on.</em></h2><Link prefetch={false} href="/about">Our approach ↗</Link></div>
    <div className="process-lines">{[['Site survey','We review your bill, roof, shade and safe access.'],['System design','Your proposal specifies equipment, scope and assumptions.'],['Installation','Our team coordinates the rooftop installation.'],['Testing and handover','We carry out commissioning checks and explain how to operate the system.']].map(([t,c],i)=>{const Icon=[ScanLine,DraftingCompass,PanelsTopLeft,ClipboardCheck][i];return <div key={t}><span><Icon aria-hidden="true" size={22} strokeWidth={1.4}/>0{i+1}</span><div><h3>{t}</h3><p>{c}</p></div></div>})}
    <aside><strong>Planning for PM Surya Ghar?</strong><p>Confirm residential eligibility, metering and current requirements before budgeting for support.</p><Link prefetch={false} href="/services/pm-surya-ghar">Read the scheme guide ↗</Link></aside></div></div></section>
    <section className="horizon" aria-labelledby="closing">
      <picture><source media="(max-width:700px)" srcSet="/energy/horizon-1200.webp"/><img src="/energy/horizon-full.webp" alt="Concept landscape of photovoltaic arrays stretching towards sunlit hills" loading="lazy" width="1920" height="820"/></picture>
      <div className="shell"><div className="folio"><i/> 07 <span>/</span> Consultation</div>
        <h2 id="closing">Tomorrow<br/><em>begins today.</em></h2>
        <Link prefetch={false} className="gold-action" href="/contact">Request a consultation ↗</Link>
        <div className="direct">{businessContact.support.map(x=><a key={x.href} href={x.href}>{x.display}</a>)}<a href="https://www.exdells.com/">www.exdells.com</a></div>
        <small>Landscape concept</small>
      </div>
    </section>
  </main>;
}
