"use client";
import {useState} from "react";
import {campaignTag,publicAnalyticsPath} from "@/lib/platform/web-analytics";
export default function CampaignLink(){
  const [path,setPath]=useState("/tr/dergiler/sayi-05");
  const [campaign,setCampaign]=useState("dergi-sayi-05");
  const [copied,setCopied]=useState(false);
  const safe=publicAnalyticsPath(path);
  const tag=campaignTag(campaign);
  const url=safe && tag?"https://ytucore.com"+safe+"?"+new URLSearchParams({utm_source:"linkedin",utm_medium:"organic_social",utm_campaign:tag}):"";
  return <div style={{display:"grid",gap:12}}>
    <label>Sayfa yolu <input value={path} onChange={e=>{setPath(e.target.value);setCopied(false)}} placeholder="/tr/dergiler/sayi-05"/></label>
    <label>Kampanya kodu <input value={campaign} onChange={e=>{setCampaign(e.target.value);setCopied(false)}} placeholder="dergi-sayi-05"/></label>
    <input aria-label="UTM bağlantısı" value={url} readOnly style={{width:"100%"}}/>
    <button type="button" className="adminModernPrimary" disabled={!url} onClick={async()=>{try{await navigator.clipboard.writeText(url);setCopied(true)}catch{setCopied(false)}}}>{copied?"Kopyalandı":"LinkedIn bağlantısını kopyala"}</button>
    <small>Bu araç paylaşım yayınlamaz; bağlantıyı yeni LinkedIn gönderinize ekleyin.</small>
  </div>;
}