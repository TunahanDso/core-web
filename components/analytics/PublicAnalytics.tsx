"use client";
import {useEffect,useRef} from "react";
import {usePathname} from "next/navigation";
import {ANALYTICS_STORAGE_KEY,SESSION_WINDOW_MS,campaignTag,publicAnalyticsPath,sourceFromReferrer,trafficSource,probableBot} from "@/lib/platform/web-analytics";

type Attribution = {source:string;medium:string;campaign:string;last:number};
function enabled() {
  return process.env.NODE_ENV === "production" && !navigator.webdriver &&
    !probableBot(navigator.userAgent) && navigator.doNotTrack !== "1" &&
    !(navigator as Navigator & {globalPrivacyControl?:boolean}).globalPrivacyControl;
}
function context() {
  const params = new URLSearchParams(location.search);
  let old:Attribution|null = null;
  try {old=JSON.parse(sessionStorage.getItem(ANALYTICS_STORAGE_KEY)||"null")}catch{}
  const now=Date.now();
  const valid=old && now-old.last>=0 && now-old.last<SESSION_WINDOW_MS;
  const tagged=params.has("utm_source") || params.has("utm_campaign");
  const next:Attribution = valid && !tagged ? {...old!,last:now} : {
    source:params.has("utm_source")?trafficSource(params.get("utm_source")):sourceFromReferrer(document.referrer,location.origin),
    medium:campaignTag(params.get("utm_medium")),campaign:campaignTag(params.get("utm_campaign")),last:now,
  };
  let sessionStart=!valid;
  try{sessionStorage.setItem(ANALYTICS_STORAGE_KEY,JSON.stringify(next))}catch{sessionStart=false}
  return {next,sessionStart};
}
function emit(body:Record<string,unknown>){
  const data=JSON.stringify(body);
  if(navigator.sendBeacon && navigator.sendBeacon("/api/web-analytics",new Blob([data],{type:"application/json"})))return;
  void fetch("/api/web-analytics",{method:"POST",headers:{"content-type":"application/json"},body:data,keepalive:true,credentials:"omit"}).catch(()=>{});
}
export default function PublicAnalytics(){
  const pathname=usePathname();
  const last=useRef("");
  useEffect(()=>{
    if(!enabled() || location.hostname!=="ytucore.com")return;
    const path=publicAnalyticsPath(pathname);
    if(!path || last.current===path)return;
    last.current=path;
    const {next,sessionStart}=context();
    emit({kind:"page",path,sessionStart,source:next.source,medium:next.medium,campaign:next.campaign});
  },[pathname]);
  useEffect(()=>{
    if(!enabled() || location.hostname!=="ytucore.com")return;
    // Public Cloudflare site token; this is a browser beacon, not an API credential.
    const script=document.createElement("script");
    script.type="module";
    script.src="https://static.cloudflareinsights.com/beacon.min.js";
    script.setAttribute("data-cf-beacon",JSON.stringify({token:"519dfde2e9ac4349a5dd75dc8ac5ae6b"}));
    document.head.appendChild(script);
    function click(event:MouseEvent){
      if(!event.isTrusted || !(event.target instanceof Element))return;
      const link=event.target.closest<HTMLAnchorElement>("a[download]");
      const path=publicAnalyticsPath(location.pathname);
      if(!link || !path)return;
      const url=new URL(link.href,location.origin);
      if(url.origin!==location.origin || !url.pathname.endsWith(".pdf"))return;
      const {next}=context();
      emit({kind:"download",path,asset:url.pathname,source:next.source,medium:next.medium,campaign:next.campaign});
    }
    document.addEventListener("click",click,true);
    return()=>{document.removeEventListener("click",click,true);script.remove()};
  },[]);
  return null;
}
