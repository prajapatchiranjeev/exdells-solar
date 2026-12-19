
import type { NextConfig } from 'next';

// Stop an unexpected hosted preview before Next can read data or inline client keys.
const releasePreview = process.env.VERCEL_GIT_COMMIT_REF === 'release/phase-7.4';
const hostedPreview = process.env.VERCEL_ENV === 'preview' ||
  (process.env.VERCEL === '1' && process.env.VERCEL_ENV !== 'production');
if (releasePreview || (hostedPreview && Object.keys(process.env).some(key =>
  /^(?:NEXT_PUBLIC_)?(?:SUPABASE_|CRM_|EXDELLS_(?:OUTBOX|INLINE_DELIVERY|WORKER)|WHATSAPP_|TWILIO_|DATABASE_URL)/.test(key) &&
  process.env[key] && process.env[key] !== 'disabled'
))) {
  throw new Error('Release preview blocked. Review deployment isolation before building.');
}

const nextConfig: NextConfig = {
  experimental: {
    cpus: 1,
  },
  async redirects(){
    return [
      {source:'/services',destination:'/#solutions',permanent:true},
      {source:'/locations',destination:'/#service-areas',permanent:true}
    ];
  },
  async headers(){
    const preview=process.env.EXDELLS_NOINDEX==='1'||['preview','development'].includes(process.env.VERCEL_ENV||'')||
     Boolean(process.env.NEXT_PUBLIC_SITE_URL && process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/,'')!=='https://www.exdells.com');
    const protections=[
      {key:'X-Content-Type-Options',value:'nosniff'},
      {key:'X-Frame-Options',value:'SAMEORIGIN'},
      {key:'Permissions-Policy',value:'camera=(), microphone=(), geolocation=()'},
      {key:'Referrer-Policy',value:'strict-origin-when-cross-origin'},
      // Next hydration and standalone 3D documents still need a separate nonce rollout.
      {key:'Content-Security-Policy',value:"base-uri 'self'; object-src 'none'; frame-ancestors 'self'; frame-src 'self'; form-action 'self'"},
    ];
    const indexing=(preview?['/:path*']:['/admin/:path*','/api/:path*','/solar-studio/:path*','/assessment/:path*']).map(source=>({source,headers:[{key:'X-Robots-Tag',value:'noindex, nofollow'}]}));
    return [{source:'/:path*',headers:protections},...indexing];
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },
};

export default nextConfig;
