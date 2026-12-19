-- Website-to-existing-CRM delivery tracking. Existing leads are preserved.
alter table public.leads
  add column if not exists external_id text,
  add column if not exists crm_sync_status text not null default 'not_configured'
    check (crm_sync_status in ('not_configured','pending','synced','failed')),
  add column if not exists crm_synced_at timestamptz,
  add column if not exists crm_sync_error text;

create unique index if not exists leads_external_id_uidx
  on public.leads(external_id) where external_id is not null;
