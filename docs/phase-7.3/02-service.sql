begin;
insert into public.services(
  title, slug, short_description, description, benefits, features,
  image_url, seo_title, meta_description, published
) values (
  'Housing Society & Community Solar',
  'housing-society-solar',
  'Shared rooftop solar planning for apartments, RWAs and common facilities.',
  'Housing-society solar brings shared rooftops, common-area electricity, multiple meters and resident coordination into one project scope. EXDELLS reviews the association decision process, sanctioned connections, common loads such as lifts and water pumps, roof access, structure, shading and waterproofing. The assessment clarifies which meter or facility could be served and what the local utility permits. A proposal records assumptions, allocation method, approvals, safety, installation phasing and handover. Final capacity and savings require a site and bill review.',
  '["Map common-area loads, meters and recent electricity bills", "Review shared rooftop access, structure, shade and waterproofing", "Confirm meter ownership, sanctioned load and DISCOM process", "Check whether generation can serve common facilities or other meters under current rules", "Plan RWA approvals, resident communication, safe phasing and handover"]'::jsonb,
  '["Apartment rooftop assessment", "Common-area load and meter review", "RWA project planning and installation coordination"]'::jsonb,
  '/images/exdells-housing-society-solar.webp',
  'Housing Society Solar EPC in Rajasthan | EXDELLS',
  'Plan rooftop solar for Rajasthan apartments and housing societies. Review common-area loads, shared meters, roof conditions and current DISCOM requirements with EXDELLS.',
  true
)
on conflict(slug) do nothing;
do $$
begin
 if (select count(*) from public.services where published and slug in
 ('residential-solar','commercial-solar','housing-society-solar'))<>3 then
 raise exception 'Review existing service publication before correction';
 end if;
end $$;
update public.services set published=false where slug='industrial-solar' and published;
commit;
