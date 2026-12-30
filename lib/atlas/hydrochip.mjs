import {arrow} from './arrow.mjs'
const repo='https://github.com/TunahanDso/hydrochip'
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
function stack(L){
 const planes=['Hedef|Goal','Bağlantılar|Routing','Mantık|Logic']
 return `<svg viewBox="0 0 540 434" role="img" aria-label="${L('Hedef, bağlantı ve mantık katmanlarının kavramsal görünümü|Conceptual view of goal, routing and logic layers')}">
 ${[2,1,0].map(i=>`<g transform="translate(216 ${115+94*i})">
 <path d="M-196 0v12L0 111l196-99V0" fill="#142d37" stroke="#598192"/>
 <path d="M-196 0L0 -99 196 0 0 99Z" stroke="#91c7cb" fill="#0c2029" fill-opacity=".92"/>
 <g transform="matrix(1 .505 -1 .505 0 -99)">
 ${repeat(13,k=>`<path d="M${k*16} 0v196M0 ${k*16}h196" stroke="#305360" fill="none"/>`)}
 ${i===2?repeat(6,k=>`<rect x="${16+k%3*58}" y="${25+Math.floor(k/3)*83}" width="46" height="62" rx="5" fill="${k===5?'none':'#2e787c'}" stroke="#79ece2"/>`):i===1?
 repeat(5,k=>`<path d="M16 ${35+16*k}h${40+k*16}v52h${120-k*16}" fill="none" stroke="${k%2?'#ff8741':'#72ecde'}" stroke-width="4"/>`):
 repeat(16,k=>`<rect x="${39+k%4*32}" y="${39+Math.floor(k/4)*32}" width="22" height="22" fill="${(0xe896>>k)&1?'#ff8642':'#214650'}"/>`)}
 </g><path d="M143 -5l34 -29h32" fill="none" stroke="#accad2"/><text x="215" y="-30" font-size="16" fill="#d3e6e9">${L(planes[i])}</text></g>`).join('')}
 </svg>`
}
function bench(L){
 return `<div class="hc-bench"><small>${L('GİRİŞLERİ SEÇ|SELECT INPUTS')}</small><div class="hc-pins">${['A','B','Cin'].map((s,k)=>`<label><input id="hc${k}" type="checkbox" ${k<2?'checked':''}><span>${s}</span></label>`).join('')}</div>
 <div aria-live="polite">${repeat(8,i=>{
 const a=i&1,b=i>>1&1,c=i>>2,p=a^b,s=p^c,t=(a&b)|(p&c)
 return `<div class="hc-out hc-v${i}"><strong>${a} + ${b} + ${c} = ${s+2*t}</strong>
 <div>Σ　${L('Toplam|Sum')} <b>${s}</b></div><div>Cout　${L('Elde|Carry')} <b>${t}</b></div>
 <small>NAND₀ · XOR₁ · NAND₂ · XOR₃ · NAND₄</small><code>${[1-(a&b),p,1-(p&c),s,t].join('　')}</code></div>`
 })}</div></div>`
}
export function hydrochipPage({L,tr,base,esc,targets}){
 const steps=[
 'P0 · Mantık keşfi|P0 · Logic discovery','P1 · Yerleşim|P1 · Placement','P2 · Devre doğrulama|P2 · RTL verification','P3 · Deneyim|P3 · Reuse','P4 · FPGA','P5 · TEKNOFEST','P6 · Özerklik|P6 · Autonomy','P7 · Silikon|P7 · Silicon','P8 · Hydronom']
 const goals=[
 'İki girişli 16 işlevi doğruladık. XOR ağını yeniden kullandık.|Verified all 16 two-input functions and reused the XOR network.',
 'İki görev 3 × 2 ızgaraya sığdı. Ortak hatların kapasitesini sınayacağız.|Two tasks fit the grid. Next, test shared routing capacity.',
 'Simülasyonda ayar değiştirme ve geri dönüş geçti. Sırada fiziksel bağlantı sınırlarını devrede uygulamak var.|Switching and rollback passed simulation. Next, enforce routing limits in RTL.',
 'Yeni görevlerde önceki deneyimin değerini eşit arama bütçesiyle ölç. 2242 raporuna başarısız denemeleri de ekle.|Compare reuse under equal search budgets. Include failed trials in the 2242 report.',
 'Kartta süreyi, kaynak kullanımını ve enerjiyi ölç. AMD demosunu bu verilerle hazırla.|Measure time, resources and energy on a board for the AMD demo.',
 'P2 ile paralel ilerle. Şartname yayımlanınca zorunlu işlemciyi ve çıkarım testlerini ayrı bir sistemde doğrula.|Run alongside P2. Verify the mandated processor and inference tests separately once rules arrive.',
 'Bilgisayardan ayar almadan yeni bir görevi çöz ve hatalı seçimden geri dön.|Solve a fresh task without host configuration and recover from a bad choice.',
 'Üretim kararı öncesinde alan, güç ve zamanlama sonuçlarını bağımsız incelemeye aç.|Seek independent review of area, power and timing before fabrication.',
 'Kayıtlı sensör verisinde dene. İlk prototipte araç kontrolüne erişim verme.|Replay recorded sensor data with no control authority.']
 const link=(url,title)=>`<a href="${url}">${L(title)} ${arrow}</a>`
 return `<div class="hc">
 <section class="hc-hero hc-two"><div><small>YTÜ CORE　 /　 ${L('İŞLEMCİ ARAŞTIRMALARI|PROCESSOR RESEARCH')}</small>
 <h1>Hydrochip</h1><h3>${L('Bir işlemci kendi hesaplama yöntemini keşfedebilir mi?|Can a processor discover how to compute?')}</h3>
 <p>${L('Devreye ulaşmak istediğimiz sonucu tarif ediyoruz. Model, elindeki mantık hücrelerini birbirine bağlamanın yollarını arıyor ve bulduğu çözümü her girişte sınayabiliyor.|We specify the desired result. Our model searches for connections between logic cells and tests the circuit on every input.')}</p>
 <div class="hc-links">${link('#hc-lab','Devreyi dene|Try the circuit')}${link('#hc-plan','Yol haritası|Roadmap')}${link('#hc-targets','Yarışmalar|Competitions')}</div></div>
 <div>${stack(L)}<small>01　/　${L('KAVRAMSAL KATMANLAR · YAZILIM MODELİ|CONCEPTUAL LAYERS · SOFTWARE MODEL')}</small></div></section>
 <section id="hc-lab" class="hc-two"><div><small>02　/　P1 + RTL</small><h2>${L('Tek doku, iki görev|One fabric, two tasks')}</h2>
 <p>${L('İki sayının birer bitini toplayalım. Bir önceki basamaktan elde gelirse Cin girişini aç. İki çıkıştan biri bu basamağın değerini, diğeri sonraki basamağa taşınan biti verir.|Add one bit from each number. Switch on Cin for a carry from the previous column. The outputs give this column’s bit and the carry to the next.')}</p>
 <p>${L('Tam toplayıcı altı hücrenin beşini kullanıyor. Önceki basamaktan elde almayan yarım toplayıcıya geçmek için üçü yetiyor. Aşağıdaki sayılar aramada incelenen durumları gösteriyor.|The full adder uses five of six cells. A half adder ignores carry-in and uses three. Counts below are search states explored.')}</p>
 ${[5,3].map((n,i)=>`<div class="hc-meter"><b>${i?L('Yarım|Half'):L('Tam|Full')}　${n}/6</b>${repeat(6,k=>`<span class="${k<n?'used':''}"></span>`)}<code>${i?'334':tr?'37.316':'37,316'}</code></div>`).join('')}
 </div><div>${bench(L)}<small>${L('Tam toplayıcı · 8 giriş durumu · Tarayıcıda mantık gösterimi|Full adder · 8 input states · Browser logic demonstration')}</small></div></section>
 <section class="hc-two"><div><small>03　/　${L('DENEY KAYDI|EXPERIMENT LOG')}</small><h2>${L('Neyi doğruladık?|What passed?')}</h2>
 <p>${L('Aramayı şu an bilgisayar yapıyor. Önceki deneyde bulunan XOR işlemini NAND kapılarına açıp sonucu denetliyoruz. Devre simülasyonunda iki ayar arasında geçişi, eski ayara dönüşü ve geçersiz bağlantının reddini sınadık.|A host computer runs the search. We expand the learned XOR into NAND gates to check the result. RTL simulation tested switching, rollback and rejection of invalid connections.')}</p></div><div>
 <h3>A + B + Cin = Σ + 2 × Cout</h3><p>${L('Bu eşitlik sekiz durumda da sağlandı. Bağlantı mesafesi sınırı henüz yalnızca yazılımda. Hız ve enerji kazancı ile çip üzerinde bağımsız öğrenme açık araştırma soruları.|All eight cases satisfy this equation. Distance constraints currently apply in software only. Speed, energy savings and autonomous on-chip learning remain open questions.')}</p>
 <div class="hc-links">${link(base+'/arastirma/hydrochip-p0','P0 deneyi|P0 experiment')}${link(repo+'/blob/main/experiments/P1.md','P1 raporu|P1 report')}${link(repo+'/actions','Test sonuçları|Test runs')}</div></div></section>
 <section id="hc-plan"><small>04　/　${L('ARAŞTIRMA PROGRAMI|RESEARCH PROGRAM')}</small><h2>${L('Yol haritası|Roadmap')}</h2>
 <div class="hc-grid">${steps.map((s,i)=>`<div><small>${i===0?L('DOĞRULANDI|VERIFIED'):i<=2?L('SÜRÜYOR|IN PROGRESS'):L('HEDEF|PLANNED')}</small><h3>${L(s)}</h3><p>${L(goals[i])}</p></div>`).join('')}</div></section>
 <section id="hc-targets"><small>05　/　2027</small><h2>${L('Yarışma hedefleri|Competition targets')}</h2><p>${L('Önceliğimiz TEKNOFEST. Liste 30 Aralık 2026 tarihli araştırma planımızı gösteriyor. Uygunluk ve katılım henüz kesinleşmedi.|TEKNOFEST comes first. This is our research plan as of 30 December 2026. Eligibility and entry remain unconfirmed.')}</p>
 ${targets.map((e,i)=>`<div class="hc-row"><div><small>0${i+1}　/　${['P2 + P5','P3','P2 → P4','P4','P3'][i]}</small><h3>${esc(!tr&&e.titleEn||e.title)}</h3></div><div><b>${esc(tr?e.tr:e.en)}</b><p>${esc(tr?e.body:e.english)}</p><div class="hc-links">${link(base+'/yarismalar/'+esc(e.id),'Hedef kaydı|Target details')}${e.url.startsWith('https://')?link(esc(e.url),'Resmî kaynak|Official source'):''}</div></div></div>`).join('')}</section>
 <section><div class="hc-links">${link(repo,'GitHub')}${link(base+'/teknolojiler/hydronom','Hydronom')}${link(base+'/teknolojiler/hydrocard','HydroCard')}${link(base+'/katil','Ekibe katıl|Join us')}</div></section></div>`
}

