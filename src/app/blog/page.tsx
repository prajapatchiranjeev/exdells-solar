import Image from 'next/image';
import Link from 'next/link';
import {db} from '@/lib/supabase';
import {articles} from '@/lib/content';
import {meta,PageGraph} from '@/lib/seo';

export const metadata=meta('/blog','Solar Knowledge Hub for Rajasthan','Read rooftop solar guides on electricity use, site surveys, system types and EPC proposals. Plan a home, business or housing society assessment.');
export const revalidate=300;

export default async function Blog(){
 const client=db();
 const {data}=client?await client.from('blogs').select('slug,title,category,excerpt,meta_description').eq('status','published').order('published_at',{ascending:false}):{data:null};
 const posts=data?.length?data:articles;
 return <main className="journal">
  <PageGraph path="/blog" name="Solar Knowledge Hub for Rajasthan"/>
  <header className="shell journal-cover">
   <div><span className="kicker">EXDELLS / Solar knowledge hub</span>
    <h1>Solar guides<br/><em>for Rajasthan.</em></h1>
    <p>Start with the space you have and the electricity you use. These Rajasthan solar guides take you from a first estimate to a better brief for your installer.</p>
    <Link className="gold-action" href="/calculator">Estimate your system ↗</Link>
   </div>
   <figure><Image src="/images/exdells-installation-1.jpg" alt="Raised solar array above a tiled rooftop with space underneath" width={1080} height={810} sizes="(max-width:760px) 90vw, 44vw" priority/>
    <figcaption>01 / EXDELLS installation archive</figcaption></figure>
  </header>
  <section className="paper"><div className="shell reading"><span className="kicker">The reading list</span><h2>Field guides.</h2>
   {posts.map((p,i)=><Link className="guide-line" href={'/blog/'+p.slug} key={p.slug}>
    <span>{String(i+1).padStart(2,'0')} / {p.category||'Solar guide'}</span><div><h3>{p.title}</h3><p>{p.excerpt||('meta_description' in p?p.meta_description:'')}</p></div><b aria-hidden="true">↗</b>
   </Link>)}
  </div></section>
  <section className="shell reading"><h2>Plan for your property.</h2>
   <nav aria-label="Property guides">{[['Residential sizing','residential-solar'],['Commercial demand','commercial-solar'],['Society meters','housing-society-solar'],['Government guidance','pm-surya-ghar']].map(([label,slug])=><Link key={slug} href={'/services/'+slug}>{label} ↗</Link>)}
    <Link href="/faqs#solar-answers">Solar questions ↗</Link></nav>
  </section>
 </main>
}
