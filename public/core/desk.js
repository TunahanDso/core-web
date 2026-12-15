async function desk(){
const box=document.querySelector('#desk'),api='/admin/atlas/data'
const res=await fetch(api,{cache:'no-store'})
if(!res.ok)throw Error()
const {initial,versions,mail}=await res.json()
box.replaceChildren()
function el(tag,t='',parent=box){const v=document.createElement(tag);v.textContent=t;parent.append(v);return v}
function choose(options){const s=el('select');for(const t of options)el('option',t,s);return s}
el('p',initial.length+' başlangıç kaydı · '+versions.length+' düzenleme · '+mail.length+' son başvuru')
const live=new Map(initial.map(e=>[e.id,e]))
for(const v of [...versions].reverse()){
 if(v.phase==='archived')live.delete(v.slug)
 if(v.phase==='published')live.set(v.slug,JSON.parse(v.payload))
}
el('p',['dergiler','projeler','takimlar','envanter'].map(k=>k+' · '+[...live.values()].filter(e=>e.kind===k).length).join('   /   ')+'   /   Taslak sürümler · '+versions.filter(v=>v.phase==='draft').length)
const entries=[...versions.map(v=>JSON.parse(v.payload)),...initial]
const pick=choose(['Yeni kayıt',...entries.map((e,i)=>e.kind+' / '+e.title+' · '+(versions[i]?versions[i].phase+' '+versions[i].created:'ilk sürüm'))])
pick.ariaLabel='Kayıt ve sürüm'
const options={kind:["projeler","takimlar","birimler","kurucular","teknolojiler","envanter","yarismalar","arastirma","dergiler","arsiv","haberler","etkinlikler","duyurular","ortaklar","uyeler"],ownership:['','need','owned','loan','lab']}
const fields={};for(const k of ['kind','id','title','titleEn','tr','en','body','english','io','ioEn','projects','tech','team','status','ownership','brand','category','priority','date','year','deadline','url','ref','number','pages','toc','tocEn','img','pdf']){
 const label=el('label',({kind:'Bölüm',id:'Kalıcı kod',title:'Başlık',titleEn:'İngilizce başlık',tr:'Özet',en:'İngilizce özet',body:'Metin',english:'İngilizce metin',io:'Veri akışı',ioEn:'İngilizce veri akışı',projects:'Projeler',tech:'Teknolojiler',team:'Takım',status:'Durum',ownership:'Mülkiyet',brand:'Üretici veya kurum',category:'Kategori',priority:'Öncelik',date:'Tarih',year:'Yıl',deadline:'Son başvuru',url:'Kaynak bağlantısı',ref:'Kaynak sayı ve sayfa (1:21)',number:'Sayı',pages:'Sayfa sayısı',toc:'İçindekiler',tocEn:'İngilizce içindekiler',img:'Görsel',pdf:'PDF'})[k]||k);if(options[k]){fields[k]=el('select','',label);for(const value of options[k])el('option',value,fields[k]);continue}
 fields[k]=el(['body','english','tr','en'].includes(k)?'textarea':'input','',label)
}
el('p','Tüm alanlar yayınlanabilir. Özel kayıt girmeyin. İlişkilerde boşlukla ayrılmış proje veya teknoloji kodlarını kullanın. Aynı id ile yayınlamak yeni aktif sürüm oluşturur. Eski sürümü seçip yayınlayarak geri yükleyin.')
el('p','Yayın akışı · draft (taslak), review (inceleme), ready (hazır), published (yayınla), archived (yayından kaldır). Mülkiyet · need (ihtiyaç), owned (doğrulanmış), loan (ödünç), lab (laboratuvar).')
const phase=choose(['draft','review','ready','published','archived'])
phase.ariaLabel='Yayın durumu'
const notice=el('output')
const read=()=>{
 const o={...entries[pick.selectedIndex-1]}
 for(const [k,v] of Object.entries(fields)){if(v.value)o[k]=v.value;else delete o[k]}
 return o
}
pick.onchange=()=>{const o=entries[pick.selectedIndex-1]||{};for(const [k,v] of Object.entries(fields))v.value=o[k]??'';phase.selectedIndex=0;notice.textContent=''}
const post=async(data,type)=>{const r=await fetch(api,{method:'POST',headers:{'Content-Type':type,'X-Atlas':'edit'},body:data});if(!r.ok)throw Error();return r.json()}
for(const k of ['pdf','img']){
 const f=el('input','',el('label',k+' yükle'));f.type='file';f.accept=k==='pdf'?'application/pdf':'image/png,image/jpeg,image/webp'
 f.onchange=async()=>{try{const file=f.files[0];notice.textContent='Yükleniyor';fields[k].value=(await post(file,file.type)).url;notice.textContent='Yüklendi. Kaydı kaydedin.'}catch{notice.textContent='Dosya yüklenemedi.'}}
}
el('button','Ön izle').onclick=()=>{const o=read();notice.textContent=[o.title,o.tr,o.en,o.body,o.english].join(' · ')}
el('button','Sürümü kaydet').onclick=async()=>{try{const entry=read();if(!entry.title||!entry.id||!entry.kind||!entry.tr||!entry.en)throw Error()
 await post(JSON.stringify({entry,phase:phase.value}),'application/json');await desk()
}catch{notice.textContent='Kayıt başarısız. Tür, benzersiz kod, başlık ve iki dilde özeti kontrol edin.'}}
el('h2','Başvurular')
for(const r of mail)el('p',r.created+' · '+Object.values(JSON.parse(r.data)).join(' · '))
}
function init(){desk().catch(()=>document.querySelector('#desk').textContent='Yönetim verileri alınamadı.')}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init()