-- Staging-only companion to outbox.sql. Review all dependent staff tools before applying.
-- Restrictive policies intersect the existing staff policies. Keep service-role access server-only.
begin;
create or replace function public.website_lead_access(owner_id uuid)
returns boolean language sql stable security definer set search_path='' as $$
 select exists (
   select 1 from public.profiles p join public.roles r on r.id=p.role_id
   where p.id=auth.uid() and (r.name='admin' or (r.name='sales' and owner_id=p.id))
 )
$$;
revoke execute on function public.website_lead_access(uuid) from public,anon;
grant execute on function public.website_lead_access(uuid) to authenticated;
-- The initial "staff profiles" policy permits role changes by general staff.
-- Keep provisioning and assignment in a trusted administrative service.
revoke insert,update,delete,truncate on public.profiles,public.roles from public,anon,authenticated;
revoke insert,delete,truncate,update on public.leads from public,anon,authenticated;
revoke update(sales_rep) on public.leads from public,anon,authenticated;
grant update(status,internal_notes) on public.leads to authenticated;
create policy website_lead_owner on public.leads as restrictive for all to authenticated
 using(public.website_lead_access(sales_rep)) with check(public.website_lead_access(sales_rep));
create policy website_activity_owner on public.lead_activities as restrictive for all to authenticated
 using(exists(select 1 from public.leads l where l.id=lead_id))
 with check(actor=auth.uid() and exists(select 1 from public.leads l where l.id=lead_id));
revoke update,delete,truncate on public.lead_activities from public,anon,authenticated;
commit;
