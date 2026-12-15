# YTÜ CORE Security Model

## Public configuration is not a credential

The repository may contain deployment identifiers such as Cloudflare D1 database IDs, R2 bucket names, Access audience identifiers, public hostnames and non-sensitive feature configuration. These values identify resources; they do not grant access by themselves.

Credentials, signing material, API keys, bearer tokens, private keys and other authentication secrets must never be committed to the repository. Production secrets must be provisioned through Cloudflare secret bindings or the relevant deployment secret store.

## Portal sessions

Portal authentication uses a host-only `__Host-core_portal_session` cookie with `Secure`, `HttpOnly`, `SameSite=Lax` and `Path=/`. Legacy `core_portal_session` cookies are accepted only for migration and promoted to the host-only cookie.

Session tokens are stored server-side only as SHA-256 hashes.

## Vault uploads

Vault upload sessions are authorized by the authenticated portal session and are bound to the creating member ID. Upload session IDs are unguessable UUIDs. No secondary bearer capability is exposed to the browser or placed in upload URLs.

## Live terminal

The live terminal is an interactive shell by design. The security boundary is the disposable Cloudflare container, not a command-name allowlist.

The terminal runs:
- as an unprivileged container user;
- with container internet access disabled;
- in an ephemeral snapshot workspace;
- with a minimal environment rather than inherited Worker/container environment variables;
- with one active WebSocket per terminal session;
- with a 10-minute user-idle timeout;
- with a 30-minute absolute session lifetime;
- with connection-level audit metadata (session, duration, byte counts and close reason).

The browser never receives the runner terminal capability. Browser WebSockets connect to an authenticated same-origin portal gateway; the portal forwards the capability to CORE Runner in a server-side request header. Query-string bearer tokens are prohibited.

The terminal process listens on the container port required by the Cloudflare Containers runtime. That port is not a public application endpoint: public access is mediated by CORE Runner's terminal-session authorization and the container binding.

## Runner addressing

Production CORE Runner is addressed through `runner.ytucore.com`. Personal `workers.dev` hostnames must not be used as production service contracts.

## Response security

Production responses enforce HTTPS and emit centralized HSTS, CSP, frame, MIME-sniffing, referrer and permissions policies.

## Internal desktop signing

CORE Desktop uses an internal two-tier PKI for team-device distribution:

- `YTU CORE Internal Root CA` is the internal trust anchor. Its public certificate may be distributed to managed team devices.
- `YTU CORE Desktop Internal Signing` is the leaf Authenticode signer and has only the code-signing EKU.
- Root and signer private keys must never be published in the repository, portal, Vault, release assets or downloadable device packages.
- GitHub Actions receives only the current signer PFX through encrypted repository secrets.
- The member Devices panel distributes public certificates and a fingerprint-verifying per-user trust installer only.
- Signed internal releases publish to the isolated `desktop-internal` channel. The historical unsigned channel is not a production source.

The internal CA does not create Microsoft/public-CA reputation. It establishes a controlled trust relationship only on devices where the CORE Root CA has been deliberately installed.

## Reporting

Do not publish active credentials, private keys, live bearer tokens or exploitable security details in public issues. Revoke exposed credentials before documenting the incident.

## Publication surfaces

Protect /admin/* with Cloudflare Access. The publication desk calls /admin/atlas/data. Both this path and /api/atlas check Access identity on the server and require an email. Mutations require same-origin requests and X-Atlas. Do not grant CMS access through an ordinary member session.

Uploads use random object names, content type and signature checks and a 32 MB decimal limit. These checks do not scan malware. Review source, licensing and embedded content before publishing. Keep the bucket private. Only active objects or verified admins may use the file handler. Static press assets remain public even if their catalog entry is archived.

The public contact handler accepts same-origin JSON, checks lengths, rejects honeypot input and limits each network address to four accepted requests per ten-minute window. The D1 inbox contains personal data. Restrict administration to trusted editors, assign retention ownership and remove expired messages according to the approved retention policy. Never store private material in catalog fields.
