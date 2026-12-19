import type { Metadata } from 'next';
import './globals.css';
import './edition.css';
import './reading.css';
import './signature.css';
import { Header, Footer } from '@/components/chrome';
import Breadcrumbs from '@/components/breadcrumbs';
import {Identity,origin,privatePreview} from '@/lib/seo';

export const metadata:Metadata={
 metadataBase:new URL(origin),
 title:'EXDELLS | Solar EPC in Rajasthan',
 robots:privatePreview?{index:false,follow:false}:undefined,
 verification:process.env.GOOGLE_SITE_VERIFICATION?{google:process.env.GOOGLE_SITE_VERIFICATION}:undefined,
 referrer:'strict-origin'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en-IN"><head><link rel="preload" as="font" type="font/woff2" href="/fonts/spacegrotesk.woff2" crossOrigin="anonymous"/><link rel="preload" as="font" type="font/woff2" href="/fonts/instrumentserif.woff2" crossOrigin="anonymous"/></head><body><Identity/><Header /><Breadcrumbs />{children}<Footer /></body></html>;
}
