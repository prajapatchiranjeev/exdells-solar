-- Disposable synthetic database only. No production records.
create schema auth;
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
create table public.roles(id uuid primary key default gen_random_uuid(), name text unique);
create table public.profiles(id uuid primary key,role_id uuid references roles);
create table public.leads(id uuid primary key default gen_random_uuid(),name text,phone text,email text,city text,source text,created_at timestamptz default now(),status text,sales_rep uuid references profiles,internal_notes text,external_id text,crm_sync_status text default 'not_configured',crm_synced_at timestamptz,crm_sync_error text);
create unique index leads_external_id_uidx on public.leads(external_id) where external_id is not null;
create table public.lead_activities(lead_id uuid references leads,actor uuid references profiles);
create table public.projects(id uuid,published boolean);
create table public.blogs(id uuid,status text);
alter table public.projects enable row level security;
alter table public.blogs enable row level security;
create table public.services(id uuid primary key default gen_random_uuid(),slug text unique,title text,short_description text,description text,benefits jsonb,features jsonb,image_url text,seo_title text,meta_description text,published boolean);
insert into services(slug,published) values('industrial-solar',true),('commercial-solar',true),('residential-solar',true);
insert into roles(name) values('admin'),('editor'),('sales');
create function public.is_staff() returns boolean language sql stable security definer set search_path=public as $$
select exists(select 1 from profiles p join roles r on p.role_id=r.id where p.id=auth.uid() and r.name in ('admin','editor','sales')) $$;
create policy staff_select on leads for select using(is_staff());
create policy staff_update on leads for update using(is_staff()) with check(is_staff());
create policy staff_profile on profiles for all using(is_staff()) with check(is_staff());
create policy staff_activity on lead_activities for all using(is_staff()) with check(is_staff());
grant truncate,trigger,references on leads,roles,profiles,lead_activities to authenticated,anon;
grant select,insert,update on leads to service_role;
alter role service_role bypassrls;
