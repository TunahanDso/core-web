export const sections={
 projeler:'Projeler|Projects',teknolojiler:'Teknolojiler|Technology',dergiler:'Dergiler|Magazine',takimlar:'Takımlar|Teams',arastirma:'Araştırma|Research',yarismalar:'Yarışmalar|Competitions',envanter:'Envanter|Equipment', 'is-birligi':'İş birliği|Partnerships', hakkimizda:'Hakkımızda|About',iletisim:'İletişim|Contact',birimler:'Ortak birimler|Shared units',kurucular:'Kurucular|Founders',arsiv:'Görsel arşiv|Image archive',haberler:'Haberler|News',etkinlikler:'Etkinlikler|Events',duyurular:'Duyurular|Announcements',ortaklar:'Ortaklar|Partners',uyeler:'Üyeler|Members'}
const words=v=>String(v||'').split(' ').filter(Boolean)
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")
export function render(rows,lang,kind='',slug=''){
 const tr=lang==='tr',L=s=>s.split('|')[tr?0:1]||s.split('|')[0], base='/'+lang
 const list=k=>rows.filter(e=>e.kind===k), get=id=>rows.find(e=>e.id===id)
 const name=e=>esc(!tr&&e.titleEn||e.title),desc=e=>esc(e[lang])
 const url=e=>base+'/'+esc(e.kind)+'/'+esc(e.id)
 const label=k=>L(sections[k]||'YTÜ CORE')
 const a=(link,t,c='')=>`<a class="${c}" href="${link}">${t}</a>`
 const nav=k=>a(base+'/'+k,label(k),kind===k?'active':'')
 const go=(k,t)=>a(base+'/'+k,L(t)+' ↗','btn')
 const current=slug?list(kind).find(r=>r.id===slug):null
 if((slug&&!current)||(kind&&!Object.hasOwn(sections,kind)))return null
 const img=(e,wide=false)=>{
 const key=String(e.img||'')
 if(!key)return ''
 const art=rows.find(r=>r.kind==='arsiv'&&r.img===key)
 const uploaded=/^\/api\/atlas\/file\/[a-f0-9-]+\.(webp|png|jpg)$/.test(key)
 if(!uploaded&&!/^[a-z0-9-]+$/.test(key))return ''
 return `<img src="${uploaded?key:'/core/'+key+'.webp'}" ${!uploaded&&art?.width>610?'srcset="/core/'+key+'-s.webp 610w, /core/'+key+'.webp '+Number(art.width)+'w" sizes="'+(wide?'100vw':'(max-width:700px) 100vw, 33vw')+'"':''} width="${Number(art?.width)||1200}" height="${Number(art?.height)||700}" alt="${name(e)} · ${L('temsili|illustration')}" decoding="async" ${wide?'fetchpriority="high"':'loading="lazy"'}>`}
 const books=list('dergiler').sort((a,b)=>b.number-a.number),latest=books[0]
 const projects=list('projeler'),tech=list('teknolojiler'),gear=list('envanter')
 const ref=(v='')=>{const [n,p]=String(v).split(':').map(Number),b=books.find(r=>+r.number===n);return b?a(url(b)+'?p='+p+'#reader',L('Sayı |Issue ')+n+' / '+name(b)+' · '+L('s. |p. ')+p+' ↗','line'):''}
 const status={support:'Destek aranıyor|Support requested',need:'İhtiyaç|Needed',owned:'Mülkiyet doğrulandı|Ownership confirmed',target:'Hedef|Target',research:'Araştırılıyor|Researching',loan:'Ödünç|Loan',lab:'Laboratuvar erişimi|Lab access'}
 const term=s=>Object.hasOwn(status,s)?L(status[s]):esc(s)
 const eyebrow=e=>[e.number?'№ '+String(Number(e.number)).padStart(2,'0')+' / TR':'',e.team?esc(get(e.team)?.title):'',term(e.status),esc(e.category),esc(e.year),esc(e.date)].filter(Boolean).join(' · ')
 const grid=arr=>`<div class="cards">${arr.map(e=>`<article data-key="${esc(e.id)}">${a(url(e),img(e)+'<small>'+eyebrow(e)+'</small><h3>'+name(e)+' ↗</h3><p>'+desc(e)+'</p>')}</article>`).join('')}</div>`
 const links=arr=>'<div class="links">'+arr.filter(Boolean).map(e=>a(url(e),name(e)+' ↗')).join('')+'</div>'
 const group=(k,arr)=>arr.length?'<h3>'+label(k)+'</h3>'+links(arr):''
 const title=k=>'<h2>'+nav(k)+'</h2>'
 const block=(k,arr=list(k))=>'<section>'+title(k)+grid(arr)+'</section>'
 const shared=()=>list('birimler').map(u=>`<details><summary>${name(u)}</summary><p>${desc(u)}</p>${links(words(u.tech).map(get))}</details>`).join('')
 const founders=()=>`<section>${kind==='kurucular'?'':title('kurucular')}<div class="duo"><figure>${img({img:46,title:'YTÜ CORE'})}<figcaption>${L('Temsili atölye sahnesi|Workshop illustration')}</figcaption></figure><div>${list('kurucular').map(e=>'<h3>'+name(e)+'</h3><p>'+desc(e)+'</p>').join('')}</div></div></section>`
 const showcase=b=>b?`<section class="paper duo"><a class="book" href="${url(b)}">${img(b,true)}</a><div><small>YTÜ CORE DERGİ　 /　${eyebrow(b)}</small><h2>${name(b)}</h2><p>${desc(b)} · ${Number(b.pages)} ${L('sayfa|pages')}</p>${a(url(b)+'#reader',L('Çevrim içi oku|Read online')+' ↗','btn')} <a class="line" download href="${esc(b.pdf)}">PDF ↓</a></div></section>`:''
 const timeline=arr=>arr.map(e=>a(url(e),'<small>'+ (esc(e.date||e.year)||'—')+'　/　'+term(e.status)+'</small><b>'+name(e)+'</b><span>'+words(e.projects).map(id=>esc(get(id)?.title)).join(' · ')+' ↗</span>','event')).join('')
 const intro=get('giris')?desc(get('giris')):L("Denizden karaya, gökyüzünden uzaya uzanan ortak bir mühendislik kültürü. Otonom sistemlerin geleceğini Yıldız'da birlikte tasarlıyoruz.|One engineering culture across sea, land, sky and space. Together at Yıldız we design the future of autonomous systems.")
 const slogan=L('İnsan için teknoloji.|Technology for humanity.')
 const about=L('Yıldız Teknik Üniversitesi öğrencileri olarak farklı disiplinleri aynı deneyin etrafında buluşturuyoruz. Bir takımın geliştirdiği ölçüm yöntemini, kodu ve test kaydını sonraki ekibin yeniden kullanabilmesini istiyoruz.|As students at Yıldız Technical University we bring disciplines together around experiments. We want the next team to reuse our measurement methods, code and test records.')
 const form=()=>`<form id="cooperate"><label>${L('Ad soyad|Name')}<input required name="name" maxlength="180"></label><label>${L('Kurum|Organisation')}<input name="company" maxlength="180"></label><label>E-mail<input required name="email" type="email" maxlength="180"></label><label>${L('Konu|Subject')}<select name="type">${L('İletişim,Donanım bağışı,Ödünç cihaz,Laboratuvar,Sensör,Elektronik üretim,PCB üretimi,Mekanik imalat,Yapay zekâ altyapısı,GPU,Yazılım lisansı,Akademik ortaklık,Araştırma ortaklığı,Mentorluk,Saha,Yarışma,Üyelik|Contact,Donation,Loan,Lab,Sensor,Electronics manufacturing,PCB fabrication,Machining,AI infrastructure,GPU,Software licence,Academic collaboration,Research partnership,Mentoring,Field,Competition,Membership').split(',').map(x=>'<option>'+x+'</option>').join('')}</select></label>${[projects,gear].map((arr,j)=>'<label>'+label(j?'envanter':'projeler')+'<select name="'+(j?'product':'project')+'"><option value="">—</option>'+arr.map(e=>'<option value="'+esc(e.id)+'">'+name(e)+'</option>').join('')+'</select></label>').join('')}<input hidden name="website"><label>${L('Mesaj|Message')}<textarea required name="message" minlength="10" maxlength="3000"></textarea></label><p>${L('İletişim bilgilerinizi başvuruyu yanıtlamak için yönetim paneline kaydederiz.|Your details are stored for administrators to respond to this request.')}</p><button class="btn">${L('Gönder|Submit')} ↗</button><output aria-live="polite"></output></form>`
 const org=()=>'<section>'+title('takimlar')+links(list('takimlar'))+title('birimler')+shared()+'</section>'
 const arch=()=>`<section class="blue"><small>HYDRONOM　 /　.NET + RUST</small><h2>${L('Ölçümden harekete|From sensing to motion')}</h2><p>${L('Sensörler → Durum kestirimi → Görev → Karar → Sınırlar → Aktüatörler|Sensors → State estimate → Task → Decision → Limits → Actuators')}</p>${tech.map(e=>`<details><summary>${name(e)}</summary><p>${desc(e)}</p><strong>${esc(tr?e.io:e.ioEn)}</strong>${links([e,...projects.filter(p=>words(p.tech).includes(e.id))])}${ref(e.ref)}</details>`).join('')}</section>`
 const match=(e,p)=>e.projects==='*'||words(e.projects).includes(p.id)
 const filters=(arr,keys)=>`<div class="filter"><input type="search" aria-label="${L('Ara|Search')}" placeholder="${L('Ara|Search')}…">${keys.filter(([k])=>['team','projects'].includes(k)||arr.some(e=>e[k])).map(([k,l])=>`<select aria-label="${L(l)}"><option value="">${L(l)}</option>${[...new Set(arr.flatMap(e=>k==='team'?projects.filter(p=>match(e,p)).map(p=>p.team):k==='projects'?projects.filter(p=>match(e,p)).map(p=>p.id):[e[k]]).filter(Boolean))].map(v=>'<option value="'+esc(arr.filter(e=>k==='team'?projects.some(p=>p.team===v&&match(e,p)):k==='projects'?match(e,{id:v}):e[k]===v).map(e=>e.id).join(' '))+'">'+(get(v)?name(get(v)):term(v))+'</option>').join('')}</select>`).join('')}<output aria-live="polite"></output></div>`
 let body=''
 if(!kind){
 body=`<div class="splash">${img({img:31,title:'MAVERA'},true)}<div><small>01　 /　 YILDIZ TECHNICAL UNIVERSITY</small><h1>${tr?'İnsan için<br>teknoloji.':'Technology<br>for humanity.'}</h1><p>${intro}</p>${go('projeler','Projelerimizi keşfet|Explore projects')}${a(base+'/teknolojiler/hydronom',L("Hydronom'u incele|Explore Hydronom"),'line')}${a(base+'/dergiler',L('Dergilerimizi oku|Read the magazine'),'line')}</div><aside>MAVERA　 /　${L('TEMSİLİ|CONCEPT')}</aside></div>
 <section class="paper"><small>YTÜ CORE　 /　${label('hakkimizda')}</small><h2>${L('Bir deney, yedi takım.|One experiment, seven teams.')}</h2><p>${about}</p>${links(projects)}</section>
 ${block('projeler',projects.slice(0,4))}${arch()}${org()}${showcase(latest)}${block('arastirma',list('arastirma').slice(0,3))}
 <section>${title('yarismalar')}${timeline(list('yarismalar').filter(e=>e.year))}${title('envanter')}${links(gear.slice(0,5))}${go('is-birligi','Teknoloji ortağımız ol|Partner with us')}</section>${founders()}<section class="paper">${title('haberler')}${links([...list('haberler'),...list('etkinlikler'),...list('duyurular'),latest])}<h2>${L('Atölyeye katıl.|Join the workshop.')}</h2>${go('join','Öğrenci katılımı|For students')}</section>`
 }else if(current){
 const e=current,ps=projects.filter(p=>match(e,p)||p.team===e.id||words(p.tech).includes(e.id)||p.id===e.id)
 const selected=k=>list(k).filter(r=>r!==e&&ps.some(p=>match(r,p)))
 const isBook=kind==='dergiler'
 body=`<section><small>${nav(kind)}　/　${eyebrow(e)}</small><h1>${name(e)}</h1><p>${desc(e)}</p>${!isBook&&e.img?'<figure>'+img(e,true)+'<figcaption>'+L('Temsili görsel|Illustration')+'</figcaption></figure>':''}
 ${e.body?'<p>'+esc(tr?e.body:e.english)+'</p>':''}
 ${e.io?'<h3>'+L('Veri akışı|Data flow')+'</h3><p>'+esc(tr?e.io:e.ioEn)+'</p>':''}
 ${e.brand?'<h3>'+esc(e.brand)+'</h3>':''}
 ${kind==='projeler'?'<small>'+L('Araştırma hedefi · Kavramsal tasarım|Research objective · Concept design')+'</small>'+links([get(e.team)])+go('is-birligi?project='+e.id,'Projeye destek ol|Support project'):''}
 ${kind==='envanter'&&e.ownership!=='need'?'<p>'+term(e.ownership)+'</p>':kind==='envanter'?'<p>'+term(e.ownership)+' · '+L('Fiyat teklifi gerekiyor|Quotation required')+'</p>'+go('is-birligi?product='+e.id,'Bu ürün için destek sun|Offer support'):''}
 ${kind==='yarismalar'?'<p>'+L('Katılım kesinleşmedi|Participation unconfirmed')+'</p>'+(e.deadline?'<p>'+L('Son başvuru |Registration closes ')+esc(e.deadline)+'</p>':''):''}
 ${String(e.url).startsWith('https://')?a(esc(e.url),L('Kaynağı aç|Open source reference')+' ↗','line'):''}${ref(e.ref)}</section>`
 if(isBook){
 const toc=String(tr?e.toc||'':e.tocEn||'').split(',').filter(Boolean)
 body+=showcase(e)+`<section><h3>YTÜ CORE　/　${L('İçindekiler|Contents')}</h3><div class="links">${toc.map(t=>a('?p='+parseInt(t)+'#reader',esc(t))).join('')}<button id="share">${L('Paylaş|Share')}</button></div><div id="reader" data-source="${esc(e.pdf)}"><a href="${esc(e.pdf)}">PDF ↗</a></div>${links(books.filter(r=>Math.abs(e.number-r.number)===1))}</section>`+block('arsiv',list('arsiv').filter(r=>r.ref?.startsWith(e.number+':')&&r.img!==e.img).slice(0,3))
 }
 if(e.id==='fizik'||e.id==='ikiz')body+=`<section class="blue"><h3>${L('Örnek model · Kıyıya göre hız 2 m/s|Example model · Ground speed 2 m/s')}</h3><label>${L('Akıntı|Current')} (m/s)<input id="flow" type="range" min="-2" max="2" step=".1" value="0"></label><output id="speed">2 m/s</output><progress max="4" value="2"></progress></section>`
 body+='<section>'+group('teknolojiler',words(e.tech).map(get))+group('projeler',ps.filter(p=>p!==e))+group('yarismalar',selected('yarismalar'))+group('envanter',selected('envanter'))+group('arastirma',selected('arastirma'))+group('dergiler',books.filter(b=>b!==e&&ps.length))+(kind==='takimlar'?shared():'')+'</section>'
 if(e.id==='hydronom')body+=arch()
 }else{
 const arr=list(kind)
 body='<section><small>YTÜ CORE　 /　'+label(kind)+'</small><h1>'+label(kind)+'</h1></section>'
 if(kind==='dergiler')body+=showcase(latest)+'<section><p>'+L('Mühendislik kararlarımızın Türkçe yayın arşivi. |Our engineering journal in Turkish.')+'</p><button id="order">↑ ↓ '+L('Sayı sırası|Issue order')+'</button>'+filters(books,[])+grid(books)+'</section>'
 else if(kind==='kurucular'||kind==='hakkimizda')body+='<section><p>'+about+'</p></section>'+founders()+org()
 else if(kind==='iletisim')body+='<section class="duo"><div><h2>'+L('Ekibe ulaşın|Contact the team')+'</h2><p>'+L('Proje soruları, üyelik ve araştırma önerileri için bize yazın.|Send us your project questions, membership enquiries and research ideas.')+'</p>'+go('join','Katılım bilgileri|How to join')+'</div>'+form()+'</section>'
 else if(kind==='is-birligi')body+='<section class="duo"><div>'+img({img:35,title:'YTÜ CORE'})+'<p>'+L('Ödünç bir Ouster OS1 ile ARAZİ’nin çıkardığı üç boyutlu eğim haritasını sahadaki ölçümlerle karşılaştırabiliriz. Cihaz, laboratuvar, üretim ve mentorluk tekliflerinizi bekliyoruz.|With an Ouster OS1 on loan we can compare ARAZİ’s 3D slope map against field measurements. We welcome equipment, lab, manufacturing and mentoring proposals.')+'</p>'+links(gear)+'</div>'+form()+'</section>'
 else if(kind==='yarismalar')body+='<section><p>'+L('Hedef yılları başvuru veya kabul anlamına gelmez.|Target years do not confirm registration or acceptance.')+'</p>'+timeline(arr.sort((a,b)=>String(a.date||a.year||9999).localeCompare(String(b.date||b.year||9999))))+'</section>'
 else if(kind==='envanter')body+='<section><p>'+L('Destek talepleri ve doğrulanmış ekipmanlar ayrı izlenir.|Requests and confirmed equipment are tracked separately.')+'</p>'+filters(arr,[['team','Takım|Team'],['projects','Proje|Project'],['category','Kategori|Category'],['brand','Üretici|Maker'],['status','Durum|Status'],['ownership','Mülkiyet|Ownership'],['priority','Öncelik|Priority']])+grid(arr)+'</section>'
 else if(kind==='teknolojiler')body+=arch()
 else if(kind==='takimlar')body+='<section>'+grid(arr)+title('birimler')+shared()+'</section>'
 else body+='<section>'+filters(arr,[])+grid(arr)+(arr.length?'':L('Henüz kayıt yok.|No entries yet.'))+'</section>'
 if(kind==='haberler')body+=links([...books,...list('duyurular'),...list('etkinlikler')])
 }
 const route=kind?'/'+kind+(slug?'/'+slug:''):''
 return {title:current?name(current):kind?label(kind):slogan,description:current?desc(current):intro,image:current?.img||'31',html:`<div id="atlas" lang="${lang}"><div class="mast">${a(base,'<i></i>YTÜ CORE','logo')}<nav>${Object.keys(sections).slice(0,5).map(nav).join('')}</nav><div class="actions">${a('/portal','Portal ↗') }${a((tr?'/en':'/tr')+route,tr?'EN':'TR')}<button id="tone" aria-label="${L('Tema|Theme')}">◐</button><details><summary>${L('Menü|Menu')} ☰</summary><div>${Object.keys(sections).filter((k,i)=>i<13||list(k).length).map(nav).join('')}${a('/admin','Admin')}</div></details></div></div><main>${body}</main><footer><h2>${slogan}</h2><div class="links">${Object.keys(sections).slice(0,13).map(nav).join('')}${a(base+'/projects',L('Proje kayıtları|Project records'))}${a(base+'/join',L('Katıl|Join'))}${a('/portal','Portal') }${a('/admin','Admin')}</div><small>YTÜ CORE　 /　 YILDIZ TECHNICAL UNIVERSITY　 /　 ${L('Görseller temsilidir.|Images are illustrative.')}</small></footer></div>`}
}