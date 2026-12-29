import {published} from "@/lib/atlas/db";
import {recordPublicAnalytics} from "@/lib/platform/web-analytics-db";
import {campaignTag,probableBot,publicAnalyticsPath,trafficSource} from "@/lib/platform/web-analytics";

export async function POST(request:Request){
  const reply=(status=204)=>new Response(null,{status,headers:{"Cache-Control":"no-store"}});
  const origin=new URL(request.url).origin;
  const ua=request.headers.get("user-agent")||"";
  if(request.headers.get("origin")!==origin || origin!=="https://ytucore.com" ||
    request.headers.get("sec-fetch-site")!=="same-origin" ||
    !request.headers.get("content-type")?.startsWith("application/json") ||
    probableBot(ua) || request.headers.get("dnt")==="1" || request.headers.get("sec-gpc")==="1")return reply(403);
  if(Number(request.headers.get("content-length")||0)>2048)return reply(413);
  let data:Record<string,unknown>;
  try{const body=await request.text();if(body.length>2048)return reply(413);data=JSON.parse(body);if(!data || typeof data!=="object")return reply(400)}catch{return reply(400)}
  const path=publicAnalyticsPath(data.path);
  if(!path || (data.kind!=="page" && data.kind!=="download"))return reply(400);
  const kind=data.kind;
  let asset="";
  try{
    if(kind==="download"){
      const match=(await published()).find(e=>e.kind==="dergiler" && e.pdf===data.asset);
      if(!match)return reply(400);
      asset=String(match.id);
    }
    const cc=request.headers.get("cf-ipcountry")||"";
    const device=/ipad|tablet/i.test(ua)?"tablet":/mobile|android|iphone/i.test(ua)?"mobile":"desktop";
    await recordPublicAnalytics({kind,path,asset,source:trafficSource(data.source),medium:campaignTag(data.medium),campaign:campaignTag(data.campaign),country:/^[A-Z]{2}$/.test(cc)?cc:"XX",device,sessionStart:kind==="page" && data.sessionStart===true});
    return reply();
  }catch(error){console.warn("core.web_analytics unavailable",String(error));return reply(503)}
}
