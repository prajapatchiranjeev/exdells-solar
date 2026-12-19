-- Staging candidate. Apply after the existing CRM tracking migration.
begin;
alter table public.leads
 add column if not exists website_profile jsonb,
 add column if not exists contact_consent boolean,
 add column if not exists consent_at timestamptz,
 add column if not exists website_score text check (website_score in ('HOT','WARM','COLD')),
 add column if not exists delivery_attempts integer not null default 0,
 add column if not exists next_delivery_at timestamptz,
 add column if not exists delivery_lease uuid,
 add column if not exists website_updated_at timestamptz default now();
create index if not exists website_due on public.leads(next_delivery_at) where crm_sync_status='pending';
create table if not exists public.website_delivery_events(
 event_id bigint generated always as identity primary key,
 lead_id uuid references public.leads(id) on delete set null,
 event_at timestamptz not null default now(),
 action text not null, attempt integer not null, actor uuid
);
alter table public.website_delivery_events enable row level security;
revoke all on public.website_delivery_events from anon,authenticated;
-- Prevent general staff UPDATE privileges from modifying the outbox or identity.
revoke update on public.leads from authenticated,anon;

create or replace function public.claim_website_delivery()
returns setof public.leads language plpgsql security definer set search_path='' as $$
declare item public.leads;
begin
 select * into item from public.leads where crm_sync_status='pending' and next_delivery_at<=now()
  and contact_consent is true and external_id is not null
  order by next_delivery_at limit 1 for update skip locked;
 if not found then return; end if;
 if item.delivery_attempts>=5 then
  update public.leads set crm_sync_status='failed',crm_sync_error='lease_expired',delivery_lease=null,next_delivery_at=null,website_updated_at=now() where id=item.id;
  insert into public.website_delivery_events(lead_id,action,attempt) values(item.id,'lease_expired',item.delivery_attempts);
  return;
 end if;
 update public.leads set delivery_attempts=delivery_attempts+1,delivery_lease=gen_random_uuid(),
  next_delivery_at=now()+interval '2 minutes',website_updated_at=now() where id=item.id returning * into item;
 insert into public.website_delivery_events(lead_id,action,attempt) values(item.id,'claimed',item.delivery_attempts);
 return next item;
end $$;
create or replace function public.finish_website_delivery(ticket uuid, outcome text)
returns boolean language plpgsql security definer set search_path='' as $$
declare item public.leads;
begin
 if outcome is null or outcome not in ('confirmed','retry','failed','review') then raise exception 'Invalid outcome'; end if;
 select * into item from public.leads where delivery_lease=ticket and next_delivery_at>now() and crm_sync_status='pending' for update;
 if not found then return false; end if;
 update public.leads set
  crm_sync_status=case when outcome='confirmed' then 'synced' when outcome='retry' and delivery_attempts<5 then 'pending' else 'failed' end,
  crm_sync_error=case when outcome='confirmed' then null when outcome='retry' and delivery_attempts>=5 then 'retry_exhausted' else outcome end,
  crm_synced_at=case when outcome='confirmed' then now() else null end,
  next_delivery_at=case when outcome='retry' and delivery_attempts<5 then now()+interval '1 minute' * power(2,delivery_attempts-1) else null end,
  delivery_lease=null,website_updated_at=now() where id=item.id;
 insert into public.website_delivery_events(lead_id,action,attempt) values(item.id,outcome,item.delivery_attempts);
 return true;
end $$;
revoke execute on function public.claim_website_delivery(),public.finish_website_delivery(uuid,text) from public,anon,authenticated;
grant execute on function public.claim_website_delivery(),public.finish_website_delivery(uuid,text) to service_role;
-- Service-only review, after checking both stores. Never infer historical consent.
create or replace function public.review_website_delivery(
 target uuid, expected_external text, reviewer uuid, decision text, expected_attempt integer)
returns boolean language plpgsql security definer set search_path='' as $$
declare item public.leads;
begin
 if not exists(select 1 from public.profiles p join public.roles r on r.id=p.role_id
  where p.id=reviewer and r.name='admin') or decision is null or decision not in ('matched','requeue') then return false; end if;
 select * into item from public.leads where id=target and external_id=expected_external
  and delivery_attempts=expected_attempt and crm_sync_status in ('pending','failed')
  and (delivery_lease is null or next_delivery_at<=now()) for update;
 if not found then return false; end if;
 if decision='requeue' and (item.contact_consent is not true or item.next_delivery_at is not null) then return false; end if;
 update public.leads set crm_sync_status=case when decision='matched' then 'synced' else 'pending' end,
 crm_synced_at=case when decision='matched' then now() end, crm_sync_error=null,
 delivery_attempts=case when decision='matched' then item.delivery_attempts else 0 end,
 delivery_lease=null,next_delivery_at=case when decision='requeue' then now() end,website_updated_at=now()
 where id=target;
 insert into public.website_delivery_events(lead_id,action,attempt,actor)
 values(target,decision,item.delivery_attempts,reviewer);
 return true;
end $$;
revoke execute on function public.review_website_delivery(uuid,text,uuid,text,integer) from public,anon,authenticated;
grant execute on function public.review_website_delivery(uuid,text,uuid,text,integer) to service_role;
-- Reviewed website delta only. Assumes the audited base policies and tracking columns.
-- Apply inside the same transaction as queue.sql before its COMMIT (see combined candidate).
alter table public.leads enable row level security;
alter table public.profiles enable row level security;
alter table public.roles enable row level security;
alter table public.lead_activities enable row level security;
revoke all on public.leads,public.roles,public.profiles,public.lead_activities from public,anon,authenticated;
revoke update(status,sales_rep,internal_notes) on public.leads from authenticated,anon;
revoke execute on function public.is_staff() from public,anon;
grant execute on function public.is_staff() to authenticated;
create function public.website_lead_access(owner_id uuid) returns boolean
language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.profiles p join public.roles r on r.id=p.role_id
 where p.id=auth.uid() and (r.name='admin' or (r.name='sales' and owner_id=p.id)))
$$;
revoke execute on function public.website_lead_access(uuid) from public,anon;
grant execute on function public.website_lead_access(uuid) to authenticated;
create policy website_lead_owner on public.leads as restrictive for all to authenticated
 using(public.website_lead_access(sales_rep)) with check(public.website_lead_access(sales_rep));
create policy website_activity_owner on public.lead_activities as restrictive for all to authenticated
 using(exists(select 1 from public.leads l where l.id=lead_id))
 with check(actor=auth.uid() and exists(select 1 from public.leads l where l.id=lead_id));
grant select(id,name,phone,email,city,status,source,created_at,external_id,crm_sync_status)
 on public.leads to authenticated;
grant update(status,internal_notes) on public.leads to authenticated;
-- Admin panel only requests IDs and published blog status for counts.
grant select(id) on public.projects to authenticated;
grant select(id,status) on public.blogs to authenticated;
revoke all on public.website_delivery_events from public,anon,authenticated;
grant select on public.website_delivery_events to authenticated;
create policy website_event_admin on public.website_delivery_events for select to authenticated
 using(public.website_lead_access(null));
create unique index website_active_ticket on public.leads(delivery_lease) where delivery_lease is not null;
create index website_owner_created on public.leads(sales_rep,created_at,id);
create index website_delivery_history on public.website_delivery_events(lead_id,event_at);


commit;

