# Commercial hosting decision · blocked

Hostinger manages the domain. The owner confirms Vercel Hobby hosts the application. Domain ownership gives no proof of a hosting subscription. No authenticated hPanel entitlement or free Node slot was available to verify.

| Option | Cost and suitability | Operational checks |
|---|---|---|
| Existing Hostinger Web or Cloud | Potentially ₹0 incremental if already included. [Node.js guide](https://www.hostinger.com/support/how-to-deploy-a-nodejs-website-in-hostinger/) lists Next.js and Node 24. Static hosting alone cannot handle lead POSTs. | Check app slots, commercial terms, CPU/RAM, private environment storage, TLS, access logs, rollback and [request limits](https://www.hostinger.com/support/hostinger-node-js-limits-for-web-and-cloud-plans/) including 120 s ceiling. |
| Vercel | [Hobby restricts commercial use](https://vercel.com/docs/limits/fair-use-guidelines). This is business lead generation. Pro requires separate budget approval and usage controls. | Native Next.js runtime. Review function limits, protection, domain aliases and previous ready deployments. Automatic main promotion is unsafe for QA. |
| Existing managed company server | Potentially ₹0 incremental with existing capacity and approved commercial use. | Operations must own patching, TLS, reverse proxy, private access, process supervision, monitoring and version switching. Measure concurrency and latency to Japan. |
| Render | [Free service](https://render.com/docs/free) sleeps after 15 idle minutes and shares 750 monthly hours. Cold starts and possible suspension make it unsuitable for reliable receipts. Paid always-on service needs a quote. | Avoid sharing production allowance. Require private ingress, TLS and separate secrets. Existing CRM services are excluded. |

First check [Plan Details](https://www.hostinger.com/support/1583276-how-to-find-the-details-of-your-hosting-plan-in-hostinger/) and available Web App slots. On an eligible isolated host later, validate Node 24, npm ci, the repository production build and start command, SSR, image optimisation, POST body limits, private logs, cold starts and rollback under load. Keep www and DNS unchanged during evaluation. No plan change or payment authorised.
