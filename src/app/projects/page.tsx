import {meta,PageGraph} from '@/lib/seo';

import type {ComponentProps} from 'react';

import { db } from '@/lib/supabase';
import InstallationBook from '@/components/installation-book';
import ProjectGallery from '@/components/project-gallery';

export const metadata=meta('/projects','Solar Projects and EPC Capabilities','Explore EXDELLS solar EPC project details and capabilities across residential, commercial and housing-society sites in Rajasthan.');

export const revalidate = 300;

export default async function Projects() {
  const client = db();
  let rows: ComponentProps<typeof ProjectGallery>['projects'] = [];
  if (client) {
    const { data } = await client.from('projects').select('*,project_images(image_url,alt_text,sort_order)').eq('published', true).order('created_at', { ascending: false });
    rows = data || [];
  }
  return <main className="edition archive project-edition"><PageGraph path="/projects" name="Solar Projects and EPC Capabilities"/><section className="chapter shell">
    <span className="kicker">Installation archive · Rajasthan</span><h1>From the <em>rooftops.</em></h1>
    <p>Explore photographs from the EXDELLS installation archive.</p><InstallationBook/>
    <h2>Project <em>records.</em></h2>
    {rows.length ? <ProjectGallery projects={rows}/> : <p>Explore the installation photographs above. Published case studies include the confirmed site, system and delivery scope.</p>}
  </section></main>;
}
