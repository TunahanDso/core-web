// Temporary maintenance entry. To restore, revert the wrangler.jsonc change.
import site from "vinext/server/app-router-entry";
export * from "vinext/server/app-router-entry";

const page = `<!doctype html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Teknik çalışma · YTÜ CORE</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#0c0d0f;color:#faf9f0;font-family:Arial,Helvetica,sans-serif;min-height:100vh;min-height:100svh;display:grid;place-items:center;text-align:center;padding:32px 16px}main{max-width:700px}
.brand{font-size:20px;font-weight:800;letter-spacing:-.7px;display:flex;align-items:center;gap:10px;justify-content:center}.brand b{background:#ff6b00;color:#0c0d0f;font-size:21px;width:26px;line-height:26px}
svg{display:block;margin:44px auto 28px;width:180px;max-width:65vw}
h1{font-size:clamp(32px,5.2vw,56px);letter-spacing:-.045em;line-height:1.07;margin:0 auto 20px;text-wrap:balance}
p{color:#b9babb;line-height:1.6;margin:0;font-size:17px;text-wrap:balance}
.robot{animation:float 3s ease-in-out infinite}.eyes{transform-origin:100px 74px;animation:blink 4s infinite}.spark{animation:pulse 1.8s ease-in-out infinite}
@keyframes float{50%{transform:translateY(-7px) rotate(2deg);transform-origin:center}}@keyframes blink{0%,42%,48%,100%{transform:scaleY(1)}45%{transform:scaleY(.08)}}@keyframes pulse{50%{opacity:.25}}
@media(prefers-reduced-motion:reduce){*{animation:none!important}}
</style></head><body><main>
<div class="brand"><b aria-hidden="true">C</b>YTÜ CORE</div>
<svg viewBox="0 0 200 160" aria-hidden="true">
<ellipse cx="100" cy="146" rx="46" ry="4" fill="#292a2d"/>
<g class="robot" fill="#ff720e">
<path d="M100 47V27" stroke="#ff720e" stroke-width="5"/><circle class="spark" cx="100" cy="23" r="7"/>
<rect x="37" y="43" width="126" height="76" rx="29"/><rect x="48" y="54" width="104" height="53" rx="21" fill="#18191d"/>
<g fill="#fff9eb" class="eyes"><rect x="72" y="65" width="10" height="18" rx="5"/><rect x="118" y="65" width="10" height="18" rx="5"/></g>
<path d="M92 90Q100 98 108 90" stroke="#fff9eb" stroke-width="3" stroke-linecap="round" fill="none"/>
<rect x="60" y="120" width="23" height="10" rx="5"/><rect x="117" y="120" width="23" height="10" rx="5"/></g>
<path class="spark" fill="#ff720e" d="M167 12l3 11 10 3-10 3-3 11-3-11-10-3 10-3zM23 88l2 8 8 2-8 2-2 8-2-8-8-2 8-2z"/></svg>
<h1>Teknik çalışma nedeniyle geçici olarak kapalıyız.</h1>
<p>Çalışmamız tamamlandığında yeniden buradayız.<br> Anlayışınız için teşekkür ederiz.</p>
</main></body></html>`;

export default {
  ...site,
  async fetch(request) {
    return new Response(request.method === "HEAD" ? null : page, {
      status: 503,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store, max-age=0",
        "Retry-After": "3600",
        "X-Content-Type-Options": "nosniff",
        "X-Core-Maintenance": "active",
      },
    });
  },
};
