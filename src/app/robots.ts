import type {MetadataRoute} from 'next';
import {origin,privatePreview} from '@/lib/seo';
export default function robots():MetadataRoute.Robots{
 if(privatePreview)return {rules:{userAgent:'*',disallow:'/'}};
 return {rules:{userAgent:'*',allow:'/',disallow:['/admin','/api/']},sitemap:origin+'/sitemap.xml'};
}
