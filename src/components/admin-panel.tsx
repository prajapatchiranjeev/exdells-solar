'use client';
import { useState, type FormEvent } from 'react';
import { createClient } from '@supabase/supabase-js';
import { staffCounts } from '@/lib/staff-access';

const columns = ['name','phone','email','city','status','source','crm_sync_status','created_at','external_id'] as const;
type Lead = Record<typeof columns[number],string | null>;

export default function AdminPanel() {
  const [client] = useState(() => createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,{auth:{persistSession:false,detectSessionInUrl:false}}));
  const [counts,setCounts] = useState<number[] | null>(null);
  const [leads,setLeads] = useState<Lead[]>([]);
  const [message,setMessage] = useState('');
  const [busy,setBusy] = useState(false);

  async function login(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    try {
      const result = await staffCounts(async () => {
        const {data,error} = await client.auth.signInWithPassword({email:String(form.get('email')),password:String(form.get('password'))});
        return !error && Boolean(data.user);
      }, async () => {
        const {data,error} = await client.rpc('is_staff');
        return !error && data === true;
      }, async () => {
        const results = await Promise.all(['leads','projects','blogs'].map(table => {
          const query = client.from(table).select('id',{count:'exact',head:true});
          return table === 'blogs' ? query.eq('status','published') : query;
        }));
        if(results.some(r => r.error)) throw new Error();
        return results.map(r => r.count ?? 0);
      });
      setCounts(result);
      setMessage('');
    } catch { await client.auth.signOut(); setMessage('Unable to open the staff workspace. Check your account and access.'); }
    finally { setBusy(false); }
  }
  const [queue,setQueue] = useState(false);
  const [offset,setOffset] = useState(0);
  const [more,setMore] = useState(false);
  async function load(unresolved=false, start=0) {
    setBusy(true);
    setLeads([]);
    setMore(false);
    setOffset(0);
    setMessage('Loading…');
    try {
      const query=client.from('leads').select('name,phone,email,city,status,source,crm_sync_status,created_at,external_id');
      if(unresolved) query.in('crm_sync_status',['pending','failed','not_configured']);
      const {data,error}=await query.order('created_at',{ascending:unresolved}).order('id').range(start,start+99);
      if(error || !data) throw new Error();
      setQueue(unresolved);
      setOffset(start);
      setMore(data.length===100);
      setLeads(data);
      setMessage(data.length ? `${unresolved?'Unresolved deliveries':'All accessible leads'} · ${start+1}–${start+data.length}` : 'No more matching leads.');
    } catch {setMessage('Could not load leads. Check access and retry.');}
    finally {setBusy(false);}
  }
  function csv() {
    const escape = (value:string) => '"' + (/^(?:[\t\r\n]|\s*[=+@\-])/.test(value) ? "'" : '') + value.replaceAll('"','""') + '"';
    const content = [columns.join(','),...leads.map(row=>columns.map(k=>escape(row[k]||'')).join(','))].join('\n');
    const url = URL.createObjectURL(new Blob([content],{type:'text/csv'}));
    const a=document.createElement('a'); a.href=url; a.download='exdells-leads.csv'; a.click(); URL.revokeObjectURL(url);
  }
  return <>{counts ? <section className="card"><h2>Lead management</h2>
    <p>Total leads {counts[0]} · Projects {counts[1]} · Published articles {counts[2]}</p>
    <button className="btn" disabled={busy} onClick={()=>load()}>Load leads</button>
    <button disabled={busy} onClick={()=>load(true)}>Unresolved deliveries · oldest first</button>
    {offset>0&&<button disabled={busy} onClick={()=>load(queue,offset-100)}>Previous</button>}
    {more&&<button disabled={busy} onClick={()=>load(queue,offset+100)}>Next</button>}
    <button className="btn secondary" onClick={csv} disabled={!leads.length}>Export visible CSV</button>
    <button disabled={busy} onClick={async()=>{setCounts(null);setLeads([]);setMore(false);setOffset(0);setMessage('');await client.auth.signOut();}}>Sign out</button>
    <div style={{overflowX:'auto'}}><table><thead><tr>{columns.map(k=><th key={k}>{k}</th>)}</tr></thead><tbody>{leads.map((row,i)=><tr key={i}>{columns.map(k=><td key={k}>{row[k]}</td>)}</tr>)}</tbody></table></div>
  </section> : <form className="form card" onSubmit={login}><label>Email<input required type="email" name="email" autoComplete="username"/></label><label>Password<input required type="password" name="password" autoComplete="current-password"/></label><button disabled={busy} className="btn">Sign in</button></form>}
  <p role="status">{message}</p></>;
}
