-- Read-only. Review database identity outside the script. Run in an authorised isolated environment.
begin read only;
select current_database(),current_user;
select table_name,column_name,data_type,is_nullable
from information_schema.columns where table_schema='public' and table_name in
 ('leads','lead_activities','profiles','roles','website_delivery_events')
order by 1,ordinal_position;
select tablename,indexname,indexdef from pg_indexes where schemaname='public'
 and tablename in ('leads','residential_leads','website_delivery_events');
select c.relname,c.relrowsecurity from pg_class c join pg_namespace n on c.relnamespace=n.oid
 where n.nspname='public' and c.relname in ('roles','profiles','leads','lead_activities','website_delivery_events');
select tablename,policyname,permissive,roles,cmd,qual,with_check from pg_policies
 where schemaname='public' and tablename in ('roles','profiles','leads','lead_activities','website_delivery_events');
select grantee,table_name,column_name,privilege_type from information_schema.column_privileges
 where table_schema='public' and table_name in ('roles','profiles','leads','lead_activities','website_delivery_events')
 and grantee in ('anon','authenticated','PUBLIC') order by 2,3;
select p.proname,p.prosecdef,p.proconfig,has_function_privilege('anon',p.oid,'execute') anon_execute,
 has_function_privilege('authenticated',p.oid,'execute') staff_execute,
 has_function_privilege('service_role',p.oid,'execute') service_execute
 from pg_proc p join pg_namespace n on p.pronamespace=n.oid where n.nspname='public'
 and p.proname in ('claim_website_delivery','finish_website_delivery','review_website_delivery','website_lead_access','is_staff');
rollback;

-- Only after confirming external_id exists. Count duplicate groups without displaying IDs.
begin read only;
select count(*) as duplicate_groups from (select external_id from public.leads
 where external_id is not null group by external_id having count(*)>1) q;
select count(*) as blank_ids from public.leads where external_id is not null and btrim(external_id)='';
rollback;

-- Website only, after both candidates have been applied to staging.
begin read only;
select crm_sync_status,count(*) from public.leads group by 1;
select count(*) as invalid_pending from public.leads where next_delivery_at is not null
 and (contact_consent is not true or external_id is null or crm_sync_status<>'pending');
select count(*) as expired_leases from public.leads where delivery_lease is not null and next_delivery_at<now();
select count(*) as orphaned_owners from public.leads l left join public.profiles p on l.sales_rep=p.id
 where l.sales_rep is not null and p.id is null;
select action,count(*) from public.website_delivery_events group by action;
rollback;

-- Only in the separate CRM staging database once its schema is confirmed.
begin read only;
select count(*) as duplicate_groups from (select external_id from public.residential_leads
 where external_id is not null group by external_id having count(*)>1) q;
select count(*) as duplicate_groups from (select external_id from public.leads
 where external_id is not null group by external_id having count(*)>1) q;
rollback;
