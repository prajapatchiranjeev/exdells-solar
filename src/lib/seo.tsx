import type {Metadata} from 'next';
import {businessContact as contact} from './business';

export const origin='https://www.exdells.com';
export const privatePreview=process.env.EXDELLS_NOINDEX==='1'||['preview','development'].includes(process.env.VERCEL_ENV||'')||
  Boolean(process.env.NEXT_PUBLIC_SITE_URL && process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/,'')!==origin);

export function meta(path:string,name:string,description:string,article=false):Metadata {
  const title=/\bEXDELLS\b/i.test(name)?name:name+' | EXDELLS';
  const url=origin+path;
  const images=[{url:origin+'/images/exdells-solar-banner-daylight.webp',alt:'EXDELLS rooftop solar in Rajasthan'}];
  return {
    title:{absolute:title},description,alternates:{canonical:url},
    openGraph:{type:article?'article':'website',url,title,description,images,siteName:'EXDELLS',locale:'en_IN'},
    twitter:{card:'summary_large_image',title,description,images}
  };
}

const org={'@id':origin+'/#organisation'};
const site={'@id':origin+'/#website'};
export function JsonLd({nodes}:{nodes:object[]}){
 return <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({'@context':'https://schema.org','@graph':nodes}).replace(/</g,'\\u003c')}}/>;
}
export function Identity(){
 return <JsonLd nodes={[
  {...org,'@type':'Organization',name:'EXDELLS',legalName:contact.address.name,url:origin,
   telephone:contact.office.href.slice(4),email:contact.emails[0].display,
   address:{'@type':'PostalAddress',streetAddress:contact.address.lines[0],addressLocality:'Jaipur',postalCode:'302012',addressRegion:'Rajasthan',addressCountry:'IN'},
   areaServed:'Rajasthan, India',contactPoint:contact.support.map(s=>({'@type':'ContactPoint',telephone:s.href.slice(4),contactType:'customer support'}))},
  {...site,'@type':'WebSite',url:origin+'/',name:'EXDELLS',publisher:org,inLanguage:'en-IN'}
 ]}/>;
}

type PageInfo={path:string;name:string;description?:string;published?:string;updated?:string};
export function PageGraph({path,name,description,published,updated}:PageInfo){
 const url=origin+path;
 const parts=path.split('/').filter(Boolean);
 const trail=[['Home','/']];
 if(parts.length>1 && ['projects','blog'].includes(parts[0]))trail.push([parts[0]==='projects'?'Projects':'Solar knowledge hub','/'+parts[0]]);
 if(parts.length>1 && parts[0]==='services')trail.push(['Solar solutions','/#solutions']);
 if(parts.length)trail.push([name,path]);
 const page={'@id':url+'#page'};
 const nodes:object[]=[{...page,'@type':'WebPage',url,name,description,isPartOf:site,inLanguage:'en-IN',
  breadcrumb:parts.length?{'@id':url+'#trail'}:undefined}];
 if(parts.length)nodes.push({'@type':'BreadcrumbList','@id':url+'#trail',
   itemListElement:trail.map(([label,href],i)=>({'@type':'ListItem',position:i+1,name:label,item:origin+href}))});
 if(path.startsWith('/services/'))nodes.push({'@type':'Service','@id':url+'#service',name,description,url,provider:org,areaServed:'Rajasthan, India',mainEntityOfPage:page});
 if(path.startsWith('/blog/'))nodes.push({'@type':'BlogPosting','@id':url+'#article',headline:name,description,url,publisher:org,
  datePublished:published,dateModified:updated,mainEntityOfPage:page});
 return <JsonLd nodes={nodes}/>;
}
