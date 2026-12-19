import type {MetadataRoute} from 'next';
import {services,articles,locations} from '@/lib/content';
import {origin,privatePreview} from '@/lib/seo';
import {db} from '@/lib/supabase';

export const revalidate=3600;
export default async function sitemap():Promise<MetadataRoute.Sitemap>{
 if(privatePreview)return [];
 const base=origin;
 const staticPaths=['/','/about','/contact','/careers','/projects','/blog','/faqs','/calculator','/pricing','/compare-systems','/privacy','/terms',...locations.map(l=>`/locations/${l.slug}`)];
 const client=db();let serviceSlugs=services.map(s=>s.slug),blogSlugs=articles.map(a=>a.slug),projectSlugs:string[]=[];
 if(client){const [serviceRows,blogRows,projectRows]=await Promise.all([
  client.from('services').select('slug').eq('published',true),
  client.from('blogs').select('slug').eq('status','published'),
  client.from('projects').select('slug').eq('published',true)
 ]);if(serviceRows.data?.length)serviceSlugs=serviceRows.data.map(x=>x.slug);if(blogRows.data?.length)blogSlugs=blogRows.data.map(x=>x.slug);projectSlugs=projectRows.data?.map(x=>x.slug)||[]}
 const paths=[...staticPaths,...serviceSlugs.map(s=>`/services/${s}`),...blogSlugs.map(s=>`/blog/${s}`),...projectSlugs.map(s=>`/projects/${s}`)];
 return [...new Set(paths)].filter(p=>/^\/(?:[a-z0-9-]+(?:\/[a-z0-9-]+)?)?$/.test(p)&&p!=='/services/industrial-solar').map(path=>({url:base+path}));
}
