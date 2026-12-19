# EXDELLS · Owner ke liye next steps

**Sabse pehle abhi Vercel ke pichhle 1 ghante ke logs check karein.** [Hobby runtime logs](https://vercel.com/docs/logs/runtime) sirf 1 ghanta available rehte hain. Abhi koi setting save, redeploy, restore, database change, message ya test enquiry nahi karni hai.

### 1 · Enquiry ka status dekhein — abhi

1. [Vercel Logs](https://vercel.com/chiranjeev-prajapats-projects-ab2f32da/exdells-solar/logs) kholein. Agar direct link na khule to [project](https://vercel.com/chiranjeev-prajapats-projects-ab2f32da/exdells-solar) → Logs.
2. Environment → Production, time → Last 1 hour, Request Path → /api/leads, Request Method → POST select karein. Status Code filter se 2xx, 400, 503, 500 aur baaki responses ka count alag note karein. Koi entry na dikhe to “0 visible” likhein. Iska matlab yeh nahi hai ki kisi ne kabhi form nahi bhara.
3. Deployments → Production → Current → Source mein commit ka short ID dekhein. www.exdells.com usi deployment par assigned hai ya nahi, check karein.
4. **Sirf yeh share karein** — time range aur timezone, status-wise counts, current short commit ID aur domain match haan/nahin. Raw logs, request body, screenshots with personal details, phone, email, password, API key ya database URL share na karein.

Check free hai. Codex in counts aur source ko compare karke bata sakega ki current deployment mein storage error ke kya evidence hain. 503 purane code mein missing configuration se aa sakta hai. 500 ka alag review chahiye. 2xx bhi apne aap mein saved lead ka proof nahi hai. Agar errors dikhein to owner incident record rakhein aur phone/WhatsApp par aayi existing enquiries ka private internal review karein. Koi automatic reply nahi.

### 2 · Jo verify ho chuka hai, usko dobara karne ki zaroorat nahi

Supabase exdells-solar healthy hai aur local project reference match hai. Leads, profiles aur Auth users sab zero hain. 19 public tables aur request ID ka unique index maujood hain. Migration history khaali hone par purani SQL files dobara mat chalayein. Abhi staff queue padhne ki permission bhi nahi hai. Vercel main, Hobby, domain, automatic assignment aur sirf NEXT_PUBLIC_SITE_URL dikhne ki baat record ho gayi hai. Purane build mein abhi service key add mat karein.

### 3 · Business hosting ka decision

[Vercel team](https://vercel.com/dashboard) → Settings → Billing mein abhi upgrade mat karein. Hobby par business lead generation allowed nahi hai. Owner pehle confirm kare ki company ka existing private Node server aur VPN/SSH access available hai ya nahi. Agar nahi, eligible commercial hosting ka alag budget decision chahiye. Existing capacity check free hai. Pro ya paid Render service ka kharcha alag hoga. Codex [hosting options aur variable scopes](CONFIGURATION.md) ke hisaab se safe setup prepare karega. Abhi purchase nahi.

### 4 · Backup aur isolated testing

[Supabase](https://supabase.com/dashboard/projects) → exdells-solar → Database → Backups mein koi backup visible nahi tha. Ab encrypted company storage ka owner, recovery reviewer aur backup ki permission decide karein. Yahan file upload na karein. Dono Free projects kaam mein hain. Existing private host par blank website aur CRM test databases chahiye. [Render test](https://dashboard.render.com/web/srv-dcbpgl68bjmc739uj0o0) bhi live CRM ki branch se auto-deploy hota hai. Us par test ya push mat karein.

Existing approved storage aur host ho to extra purchase ki zaroorat nahi. Codex alag approval ke baad backup validation, permission checks, synthetic lead test aur pending recovery rehearsal karega. Production data QA mein nahi jayega.

### 5 · Website launch se pehle

[Approval sheet](approvals.md) → A1–A4 mein engineer, installation photo rights, generated concepts, prices, contact details, privacy aur terms verify karein. Primary aur backup enquiry handler, review interval aur escalation time record karein. [Device checklist](verification.md) se Android aur iPhone review karvayein. Current database mein Industrial published hai aur Housing Society missing hai. Codex authorised stage par content, limited staff access aur har pending enquiry ki recovery verify karega. Internal review existing resources se free hai. Paid professional review alag approval maangta hai.

### 6 · Optional services alag rahengi

[Approval sheet](approvals.md) → C–F mein authorised CRM manager roster aur permissions verify kare. [Meta Business Settings](https://business.facebook.com/settings/) → Accounts → WhatsApp accounts mein eligibility aur consent check karein. [GA4](https://analytics.google.com/) → Admin → Data streams aur [Search Console](https://search.google.com/search-console) → Settings → Ownership verification mein access review karein. Checks free hain. Messaging ka charge ho sakta hai. Abhi koi onboarding, tracking, messaging ya indexing nahi. Codex sab gates alag verify karega. [Release status](README.md).
