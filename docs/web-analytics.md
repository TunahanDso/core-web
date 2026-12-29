# Vitrin analitiği

Cloudflare Web Analytics public site beacon is installed only under the locale layout. The beacon token is public. The D1 dashboard is independent of Cloudflare's paid bot score, and uses browser events plus a conservative user-agent exclusion list. It cannot prove human identity, report globally unique people or recover historic pageviews. DNT/GPC and browser automation signals skip collection. Tab-local attribution ages out after 30 minutes; no long-lived visitor ID, IP address, fingerprint, personal form data or arbitrary query string is recorded in the analytics table.

- /admin/analytics is protected by the existing verified Cloudflare Access policy.
- Event columns are hourly aggregates in UTC. The schema is additive and initializes on first use, like the existing Atlas subsystem.
- A PDF download click is counted only when the asset matches a published magazine. PDF reader range requests and raw transfers are not counted.
- Contact submission counts come from existing atlas_mail records; all form subjects are included and grouped, not assumed to be sponsors. Existing contact details stay in the Atlas admin.
- Generate a LinkedIn UTM URL from the admin page. No existing LinkedIn content is modified automatically.
- Cloudflare dashboard remains the reference for edge traffic and bot volume; the D1 dashboard estimates browser engagement.

Deployment: CI typecheck, unit tests and Worker dry run, then publish via the existing pipeline. Verify public page beacon in the browser, /api/web-analytics 204 response for a genuine navigation, PDF click entry and protected admin access. Data collection begins after production deployment. Review D1 usage and set retention policy as traffic grows.
