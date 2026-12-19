import AdminPanel from '@/components/admin-panel';

export const metadata = { title: 'Staff workspace', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default function Admin() {
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  return <main className="section"><div className="wrap" style={{paddingTop:80}}>
    <h1 className="display">Staff workspace</h1>
    {configured ? <AdminPanel /> : <p>Staff sign-in is unavailable in this environment.</p>}
  </div></main>;
}
