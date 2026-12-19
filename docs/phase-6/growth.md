# Growth operations · disabled by default

## Business Profile and Local Growth AI

Read-only source review covered pages/3_Exdells_Local_Growth_AI.py and ai/gbp_api.py in the separate CRM. The page uses existing staff authentication, Google connection UI, Ollama drafts, profile analysis, location metrics and search keywords. The client has official Google Business Information, Account Management, Performance and My Business API methods. The page's analytics label is not evidence of GA4 or Search Console property access. No live OAuth connection, API entitlement, token, account status, review, photo approval or profile value was inspected. No database read or CRM write was needed.

Preserve the review checkbox and explicit publish action. Preserve post policy checks, pending or policy-review queue, named human approval, submission status and duplicate checks. Never copy a review, customer identity, electricity account or contact details into a growth report. Keep the new website audit JSON separate from approval and publishing queues.

For a later authorised listing review compare the website footer against each verified profile. The site uses EXDELLS, legal name Exdells India Private Limited, registered office 2nd Floor, Garima Tower, Niwaru Road, Jaipur, Rajasthan 302012, office +91 141 458 6965 and support +91 92160 28263 and +91 92160 45021. Verify actual signage, business category, customer-facing premises and service boundary with the owner before proposing changes. No Alwar branch is inferred. Check listing photos for current rights, identifiable people and location permission before reuse. Avoid address-level claims about archive images.

Proposed listing URL for review only is [the website with campaign attribution](https://www.exdells.com/?utm_source=google_business_profile&utm_medium=organic&utm_campaign=profile). The existing lead contract stores source and campaign, not medium. Use stable campaign names without personal values. Test attribution at the final consented lead with synthetic fixtures.

**Post draft for human approval**

Planning rooftop solar in Rajasthan? Bring a recent bill and a rough idea of the clear terrace area. Try the EXDELLS calculator to see how space and electricity use affect preliminary capacity. A site visit checks shade, access and the meter before a proposal. [Estimate your system](https://www.exdells.com/calculator?utm_source=google_business_profile&utm_medium=organic&utm_campaign=roof_planning).

**Service draft for human approval**

Housing society solar planning starts with common-area electricity use. EXDELLS reviews the shared meter, pump and lift schedules, usable terrace area and access with the committee. Availability and design depend on a site review.

**Review response draft for human approval**

Thank you for sharing your experience. If you have a project question, please contact the team through our website so we can discuss your details privately.

## Search Console

No authorised property or direct connected Search Console tool was available. A missing HTML verification tag does not establish ownership status. DNS or other verification may already exist. Public page checks supply no clicks, CTR, rankings or index coverage.

1. An authorised owner should open [Search Console](https://search.google.com/search-console/), check the property picker for exdells.com and https://www.exdells.com/ and request read access from an existing owner first. Avoid creating a duplicate.
2. If absent and separately approved, choose Add property → Domain, enter exdells.com without protocol, copy the supplied verification TXT record into the DNS provider's root host and retain all existing records. After propagation choose Verify. Retain the verification record.
3. Alternative for a URL-prefix property only, choose the exact HTTPS www prefix and HTML tag method. Put only the public content attribute in GOOGLE_SITE_VERIFICATION at build time. Keep it unset on previews. After a separately authorised production build confirm the tag in the public homepage source, then choose Verify. Never use a private API key here. See [verification methods](https://support.google.com/webmasters/answer/9008080).
4. For a read-only review use [Performance → Search results](https://support.google.com/webmasters/answer/7576553), web type, India, most recent complete 28 days versus preceding 28 days. Record clicks, impressions, CTR and average position by page, query and device. Separate brand terms and inspect the query-to-page overlap against research.md. Report CTR as clicks divided by impressions. Never sum average positions.
5. Check Page indexing exclusions, Google-selected canonicals using URL inspection, sitemaps and last read status, Core Web Vitals mobile and desktop groups where present. Keep low-volume or suppressed data labelled unavailable. Use local mobile checks if no mobile report exists. Do not request indexing, submit a sitemap or change permissions here.

## Conversion measurement contract

No GA4, GTM or other analytics transport was added. The public HTML scan found no standard Google tag markers on the 25 URLs. This does not exclude server-side or conditional tagging. Before approval inventory any CDN tag injection, property ownership, existing consent tooling and data retention. Choose one integration owner and one source of page views. Prevent automatic page URLs, referrers, site-search capture and automatic form measurement from collecting prefilled query strings. Require separate analytics consent, a withdrawal path and a privacy review. Contact and WhatsApp permissions do not grant analytics consent.

The development sink accepts only localhost or 127.0.0.1 with sessionStorage key exdells.measure.local set to consented before navigation. Removing it stops events. tests/phase6-browser.py uses a disposable context. Listen for exdells:local only in local QA. The object has name, allowlisted page category and allowlisted source or other. No current URL, query, DOM text, identity, report ID, user-entered value, city, staff data or raw campaign is included. The production path exits without a network destination.

| Event | Counting rule |
| --- | --- |
| page_view | Eligible route mount or path change |
| service_engaged | First service main-content link click per page |
| calculator_start | First interaction in sizing controls |
| estimate_continue | Estimate-to-enquiry action as a completion proxy for continuously updating calculations |
| planner_interaction | Input changes in the roof planner |
| studio_open | Launch from the homepage or assessment |
| advisor_interaction | First action inside the advisor |
| pdf_generated | Successful PDF creation and download initiation. Browser file save cannot be confirmed |
| consultation_start | First consultation interaction |
| enquiry_received | Successful website form response with allowlisted journey source. Excludes any assertion of CRM delivery |
| whatsapp_click, phone_click | Link activation only, with no number, conversation or call result |

Keep consented lead attribution in its existing storage path. Only aggregate approved campaign labels after validation. Do not join page events to CRM identities.

## Journey changes and proposed tests

Service estimate links now preselect property type, location guides carry the city into the planner and consultation, and the contact form focuses missing email or WhatsApp permission before submission. The form explains the next review step and preserves retry identity. Mobile starts with the form before secondary copy. Planner assumptions, project photos and editable WhatsApp previews remain visible.

| Hypothesis | Primary measure | Guardrail |
| --- | --- | --- |
| A service-specific estimate link improves completion over a generic estimate link | Estimate continuations per engaged service page | Incorrect property edits and mobile exits |
| A short site checklist beside the form reduces abandonment | Website receipts per consultation start | Validation failures and consent withdrawal |
| Showing methodology before the PDF action improves confidence | PDF generation per calculator start | Enquiry completion and interaction latency |

No experiment or scheduler runs. Define samples, observation period and stop rules with the owner after a reliable consented baseline is available.
