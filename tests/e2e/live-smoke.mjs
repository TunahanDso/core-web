import assert from "node:assert/strict";
import {setTimeout as delay} from "node:timers/promises";
import {readFileSync} from "node:fs";

const base=(process.env.E2E_BASE_URL||"https://ytucore.com").replace(/\/$/,"");
const expected=process.env.E2E_EXPECTED_SHA||process.env.GITHUB_SHA||"";
const catalog=JSON.parse(readFileSync(new URL("../../lib/atlas/catalog.json",import.meta.url),"utf8"));
const get=(path,options={})=>fetch(base+path,{redirect:"follow",signal:AbortSignal.timeout(20000),...options});
async function healthy(path, options={}){
 const res=await get(path,options);
 assert.equal(res.status,200,path+" must be healthy");
 return res;
}
// Cloudflare Git builds are asynchronous; do not mistake the preceding healthy release for this one.
let lastError;
for(let attempt=0;attempt<30;attempt++){
 try{
  const res=await healthy("/core/release.json?verify="+encodeURIComponent(expected)+"-"+Date.now(),{cache:"no-store",headers:{"Cache-Control":"no-cache"}});
  const release=await res.json();
  assert.equal(release.edition,"editorial-atlas");
  assert.match(release.commit,/^[a-f0-9]{40}$/i);
  if(expected)assert.equal(release.commit,expected,"Production is serving a different commit");
  lastError=undefined;
  console.log("Verified production commit:",release.commit);
  break;
 }catch(error){lastError=error;if(attempt<29)await delay(15000)}
}
if(lastError)throw lastError;

const page=await healthy("/tr");
assert.equal(new URL(page.url).protocol,"https:");
assert.match(page.headers.get("strict-transport-security")||"",/max-age=/i,"HSTS missing");
assert.match(page.headers.get("content-security-policy")||"",/default-src/i,"CSP missing");
assert.equal((page.headers.get("x-content-type-options")||"").toLowerCase(),"nosniff");
assert.ok(page.headers.get("referrer-policy"));
assert.match(await page.text(),/id="atlas"/,"New homepage missing");
await healthy("/en");
const oldHydro=await healthy("/tr/kayitlar/hydronom");
assert.equal(new URL(oldHydro.url).pathname,"/tr/teknolojiler/hydronom");
const hydroHtml=await oldHydro.text();
assert.ok(hydroHtml.includes("architecture-flow"));
assert.ok(!hydroHtml.includes('/tr/yarismalar/njord'));
assert.ok(!hydroHtml.includes('/tr/envanter/jetson'));
const aboutHtml=await (await healthy("/tr/hakkimizda")).text();
assert.ok(!aboutHtml.includes('class="team-feature"'));
const sections=["projeler","dergiler","envanter","kurucular"];
for(const kind of sections){
 const html=await (await healthy("/tr/"+kind)).text();
 for(const e of catalog.filter(row=>row.kind===kind)){
  if(kind==="kurucular"){
   assert.ok(html.includes(e.title),e.title+" absent");
   assert.ok(html.includes(e.tr),e.tr+" absent");
  }else{
   const route="/tr/"+kind+"/"+e.id;
   assert.ok(html.includes(route),route+" absent from index");
   const detail=await (await healthy(route)).text();
   assert.ok(detail.includes(e.title),route+" title absent");
   if(kind==="dergiler"){
    assert.match(detail,/id="reader"/,route+" reader absent");
    // Range request; cancel a full response after the header if ranges are unsupported.
    const pdf=await get(e.pdf,{headers:{Range:"bytes=0-4"}});
    assert.ok([200,206].includes(pdf.status),e.pdf+" unavailable");
    assert.match(pdf.headers.get("content-type")||"",/application\/pdf/i);
    const reader=pdf.body.getReader();
    const head=[];
    try{while(head.length<5){const {done,value}=await reader.read();if(done)break;head.push(...value.subarray(0,5-head.length))}}
    finally{await reader.cancel()}
    assert.equal(Buffer.from(head).toString(),"%PDF-",e.pdf+" invalid header");
   }
  }
 }
}
for(const asset of ["read.mjs","pdf.min.mjs","pdf.worker.min.mjs"]){
 const res=await healthy("/core/"+asset);
 assert.match(res.headers.get("content-type")||"",/javascript|ecmascript/i);
 await res.body?.cancel();
}
const admin=await get("/admin/atlas/data",{redirect:"manual"});
assert.ok([301,302,303,307,308,401,403].includes(admin.status),"Unauthenticated admin API unexpectedly accessible");
await admin.body?.cancel();
const telemetry=await healthy("/api/portal/telemetry");
assert.equal((await telemetry.json()).commands,false,"Telemetry gateway must remain non-command authority");
await healthy("/manifest.webmanifest");
console.log("YTÜ CORE live E2E passed: release identity, both locales, 8 vehicles, 5 PDFs, inventory, founders, admin access and existing portal health",base);
