import {getPublicAnalytics} from "@/lib/platform/web-analytics-db";
import {requireAdminIdentity} from "@/lib/cms/auth";
import CampaignLink from "@/components/admin/CampaignLink";
export const dynamic="force-dynamic";
type Row={label:string;count:number;sessions:number};
function Breakdown({title,rows,sessions=false}:{title:string;rows:Row[];sessions?:boolean}){
  const max=Math.max(1,...rows.map(x=>x.count));
  return <section style={{border:"1px solid #9aa4b244",borderRadius:12,padding:20,minWidth:0}}><h2>{title}</h2>
    {!rows.length?<p>Henüz veri yok.</p>:rows.map(row=><div key={row.label} style={{margin:"12px 0"}}>
      <div style={{display:"flex",justifyContent:"space-between",gap:12,overflowWrap:"anywhere"}}><span>{row.label}</span><b>{Number(row.count).toLocaleString("tr-TR")}{sessions?" / "+Number(row.sessions).toLocaleString("tr-TR"):""}</b></div>
      <div style={{height:6,background:"#9aa4b233",borderRadius:4}}><div style={{height:6,width:100*row.count/max+"%",background:"#348ad0",borderRadius:4}}/></div>
    </div>)}
  </section>;
}
export default async function Page({searchParams}:{searchParams?:Promise<{days?:string}>}){
  await requireAdminIdentity();
  const query=await searchParams;
  const days=query?.days==="7"?7:query?.days==="90"?90:30;
  let data:Awaited<ReturnType<typeof getPublicAnalytics>>|null=null;
  try{data=await getPublicAnalytics(days)}catch{}
  const applications=data?.applications;
  return <main className="admin adminLight adminControlCenter">
    <div className="adminTopline"><a href="/admin">← Yönetim</a><a href="https://dash.cloudflare.com/17f8946d060778e011c633e17f449327/web-analytics/sites" target="_blank" rel="noreferrer">Cloudflare Web Analytics ↗</a></div>
    <h1>Vitrin analitiği</h1><p>Tarayıcı ölçümleri, kampanyalar, dergi indirme tıklamaları ve kayıtlı iş birliği başvuruları.</p>
    <nav aria-label="Tarih aralığı">{[7,30,90].map(n=><a key={n} href={"/admin/analytics?days="+n} aria-current={n===days?"page":undefined} style={{marginRight:16,fontWeight:n===days?700:400}}>Son {n} gün</a>)}</nav>
    {!data?<p role="alert">Analitik veritabanı şu anda kullanılamıyor. Sıfır trafik olarak yorumlanmamalıdır.</p>:<>
      <section className="adminModernStats">
        <article><span>SAYFA AÇILIŞI</span><b>{data.totals?.views??0}</b><small>Bilinen botlar hariç tarayıcı olayları</small></article>
        <article><span>OTURUM BAŞLANGICI</span><b>{data.totals?.sessions??0}</b><small>30 dk, sekme bazlı tahmin; tekil kişi değil</small></article>
        <article><span>DERGİ İNDİRME TIKLAMASI</span><b>{data.totals?.downloads??0}</b><small>Tamamlanmış dosya transferi değil</small></article>
        <article><span>İLETİŞİM / İŞ BİRLİĞİ</span><b>{applications?.available?applications.rows.reduce((sum,row)=>sum+Number(row.count),0):"—"}</b><small>Kaydedilmiş form başvuruları</small></article>
      </section>
      <p>Yalnız ölçüm devreye alındıktan sonraki olaylar; tarayıcı engelleyicileri ve gelişmiş botlar doğruluğu etkiler. Saatler UTC, kişisel kimlik veya IP tutulmaz.</p>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,290px),1fr))",gap:16}}>
        <Breakdown title="Günlük sayfa açılışı / oturum" rows={data.daysRows} sessions/>
        <Breakdown title="Popüler sayfalar" rows={data.pages}/>
        <Breakdown title="Trafik kaynakları" rows={data.sources}/>
        <Breakdown title="UTM kampanyaları" rows={data.campaigns}/>
        <Breakdown title="Dergi bazında indirme tıklamaları" rows={data.downloads}/>
        <Breakdown title="Ülkeler" rows={data.countries}/>
        <Breakdown title="Cihazlar" rows={data.devices}/>
        <Breakdown title="Başvuru konuları" rows={applications?.rows??[]}/>
      </div>
    </>}
    <section className="adminModuleSection"><h2>LinkedIn kampanya bağlantısı</h2><CampaignLink/></section>
    <section className="adminModuleSection"><h2>Başvurular</h2><p>İletişim bilgileri yalnızca mevcut yetkili yayın merkezinde görüntülenir.</p><a href="/admin/atlas">Başvuru kayıtlarını aç →</a></section>
  </main>;
}
