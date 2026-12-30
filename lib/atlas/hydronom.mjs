import {arrow} from './arrow.mjs'
import {tasks} from './hydronom-tasks.mjs'

const source='https://github.com/TunahanDso/Hydronom/blob/395a46647a67a4860d8fe8653c657791ab3c11f9/docs/architecture/roadmap-v2/'
const phases=[
 ['R1','Yetki sınırları|Authority','Bir hedefi kim üretebilir, değiştirebilir veya reddedebilir? İptalden sonra eski hedefin yeniden uygulanmadığını sınayacağız.|Who can issue, change or reject a goal? We will test that a cancelled goal cannot return.'],
 ['R2','İlk kapalı çevrim görev|First closed-loop mission','Mavera için bir yüzey parkuru kuracağız. Simülatörün gerçek konumunu yalnız hakem ve sanal sensörler görecek. Araç gözlemlerden kestirdiği konumla ilerleyecek.|On a surface course for Mavera, only the evaluator and virtual sensors see the true position. The vessel must navigate using its estimate.'],
 ['R3','Beş araç, beş fizik modeli|Five vehicles, five physical models','Akıntı, kaldırma kuvveti, lastik kayması, uçuş geçişi ve rüzgâr için ayrı deneyler kuracağız. Her modelin hangi koşullarda geçerli olduğunu kaydedeceğiz.|We will test currents, buoyancy, tyre slip, flight transitions and wind separately, recording where each model is valid.'],
 ['R4','Tasarım ve operasyon|Design and operations','Hydronom Studio’da CAD modelini ve sensörleri yerleştirip aynı görevin iki koşusunu karşılaştıracağız. Masaüstü ve telefon aynı olay numarasını gösterecek.|In Hydronom Studio we will position the CAD model and sensors, then compare two runs. Desktop and phone must show the same event ID.'],
 ['R5','Öğrenen modeller|Learning models','Her modeli daha önce görmediği seferlerde klasik bir yöntemle karşılaştıracağız. Kazancı, gecikmeyi ve hangi koşullarda geri çekileceğini birlikte ölçeceğiz.|We will compare each model to a classical baseline on unseen journeys, measuring gains, latency and when the model must withdraw.'],
 ['R6','Ortak görev|Shared mission','Bir göl araştırmasında araçlar kıyıyı, yüzeyi, su altını ve havayı gözlemleyecek. Ağ bölündüğünde bir işin iki araca birden atanmadığını denetleyeceğiz.|During a lake survey, vehicles will observe the shore, surface, underwater region and air. A network split must not create two owners of an exclusive task.'],
 ['R7','Bağımsız kurulum|Independent installation','Ekibin dışından bir mühendis temiz bir bilgisayarda görev kuracak, hatayı kayıttan bulacak ve SDK ile çekirdeğe dokunmadan sanal sensör ekleyecek.|An independent engineer will set up a mission on a clean computer, trace a fault in the log and add a virtual sensor through the SDK without changing the core.'],
 ['HIL','Donanım ve saha kabulü|Hardware and field acceptance','Gerçek donanımın test döngüsüne girdiği HIL deneyinde bağımsız ölçüm gerekir. Saha kararı her araç, sürüm ve ortam için ayrıca verilecek.|Hardware-in-the-loop tests require independent measurements. Field operation needs a separate decision for each vehicle, version and environment.']
]
const fleet=[
 ['mavera','MAVERA','USV','Akıntıda slalom|Slalom in a current','Şamandıra kapılarını doğru yönde geçti mi? Gövdenin kapıya en yakın mesafesini ve dönüşte harcadığı enerjiyi ölçeceğiz.|Did it pass each buoy gate in the right direction? We will measure hull clearance and energy spent turning.','M'],
 ['derun','DERUN','UUV','GPS olmadan dalış|Diving without GPS','Derinlik ölçümü sürerken yatay konum belirsizleşebilir. Hangi tarama görevlerinin hâlâ yapılabileceğini sınayacağız.|Depth may remain observable while horizontal position becomes uncertain. We will test which survey tasks remain feasible.','D'],
 ['arazi','ARAZİ','UGV','Kaygan bir yamaç|A slippery slope','Tekerlek dönerken gövde sabit kalabilir. Hedefe varışı teker sayacından bağımsız ölçüp dönüş için gereken alanı karşılaştıracağız.|Wheels can spin while the body stays still. We will measure arrival independently of wheel counts and check turning space.','G'],
 ['demirag','DEMİRAĞ','VTOL','Askıdan ileri uçuşa|Hover to forward flight','Dikey kalkıştan ileri uçuşa ve tekrar askıya geçerken irtifa sapmasını, uçuş sınırlarını ve enerji tüketimini izleyeceğiz.|Across take-off, forward flight and the return to hover we will track altitude error, flight limits and energy consumption.','V'],
 ['yelkin','YELKİN','SAIL','Rüzgâra karşı rota|An upwind route','Rüzgâr döndüğünde tramola kararını, hedef yönündeki net hızı ve uzun seyirde kalan enerjiyi motorsuz bir modelle sınayacağız.|A motorless model will test tacking decisions, speed made good and remaining energy as the wind shifts.','Y']
]
const cognition=[
 'Karar hangi ölçüme dayanıyor?|Which observation informed the decision?',
 'Veri ve model sürümleriyle deneyi tekrarlama|Repeat a run with versioned datasets and models',
 'Klasik kestirim, anormallik ve güven kalibrasyonu|Classical estimation, anomaly detection and calibration',
 'JEPA ile örtülen bir nesnenin izini değerlendirme|Evaluate occluded tracks with JEPA',
 'PINN ile fizik parametrelerini kestirme|Estimate physical parameters with PINNs',
 'Neural ODE, LNN ve CfC ile tahmin hatasını modelleme|Model residual errors with Neural ODE, LNN and CfC',
 'Kısıtlı pekiştirmeli öğrenme ile görev sıralama|Sequence tasks with constrained reinforcement learning',
 'Küçük dil modeliyle doğrulanabilir görev taslağı|Validate a mission draft from a small language model',
 'İzole çıkarım, süre bütçesi ve geri dönüş|Isolate inference, bound latency and roll back',
 'Simülasyon, donanım ve saha kanıtlarını ayırma|Separate simulation, hardware and field evidence'
]
const cases=[
 'Sıralı hedeflere ulaşma|Reach targets in sequence','Bozuk gözlemi reddetme|Reject corrupted observations','Bayat veriyi ayırt etme|Identify stale data','Yerel veto ve sınırları uygulama|Enforce local vetoes and limits','İptal edilen hedefi geçersiz kılma|Invalidate a cancelled goal','İtki doyumunu ölçme|Measure thrust saturation','Kesinti sonrası yetkiyi yeniden denetleme|Recheck authority after restart','Girdilerden kararı yeniden üretme|Reproduce decisions from inputs'
]

export function hydronomRoadmap({L,base,tr,esc,projects,img}){
 const book=source+'HYDRONOM_MASTER_V2.md'
 const taskLink=id=>`<a href="#hyd-${id}">HYD-${id}</a>`
 const checklist=items=>items.map((v,i)=>`<li><b>${String(i+1).padStart(2,'0')}</b>${L(v)}</li>`).join('')
 return `<div class="hrm">
 <section class="hr-intro">
 <div><small><a href="${base}/teknolojiler">${L('TEKNOLOJİLER|TECHNOLOGIES')}</a>　/　HYDRONOM　/　${L('YOL HARİTASI|ROADMAP')}　 02.0</small>
 <h1>${L('Beş araç.<br>Ortak bir<br>görev dili.|Five vehicles.<br>One mission<br>language.')}</h1>
 <p>${L('Bir tekne iki şamandıra arasından geçerken bir kara robotu dar bir yamaçta dönüyor. İkisine de aynı soruyu soruyoruz. Önündeki yolu nasıl seçtin?|A boat passes between two buoys. A rover turns on a narrow slope. We ask both the same question. How did you choose your path?')}</p>
 <a class="btn" href="#program">${L('Aşamaları keşfet|Explore the stages')} ↓</a>
 <a class="line" href="#tasks">${L('160 görevi incele|Browse 160 tasks')}</a></div>
 <figure><svg viewBox="0 0 440 440" role="img" aria-label="${L('Mavera’nın üç kapılı örnek parkurunda rota, konum kestirimi ve artan belirsizlik|Mavera’s three-gate course showing the route, position estimate and rising uncertainty')}">
 <defs><pattern id="hrGrid" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M22 0H0V22" fill="none" stroke="#70b2c2" opacity=".24"/></pattern></defs>
 <rect width="440" height="440" fill="url(#hrGrid)"/>
 <g fill="none" stroke="#5493a5" opacity=".56">${Array.from({length:7},(_,i)=>`<path transform="translate(${i*9} ${i*9})" d="M-80 160Q50 143 39 59T156 -90 M260 460Q213 374 324 337T470 203"/>`).join('')}</g>
 <path d="M66 375 140 276 302 218 356 74" stroke="#fff" stroke-dasharray="5 6" stroke-width="2" fill="none"/>
 <path d="M66 375 Q110 285 140 276 C213 249 317 277 321 174" stroke="#ff8a46" stroke-width="4" fill="none"/>
 <g fill="#61e7db">${[[111,258],[169,294],[285,189],[319,247],[326,61],[386,87]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="6"/>`).join('')}</g>
 <g fill="#fff" font-family="monospace" font-size="14"><text x="75" y="250">01</text><text x="245" y="184">02</text><text x="305" y="42">03</text><text x="22" y="42">MAVERA / SIL</text></g>
 <g stroke="#ff985a" fill="#ff8038" fill-opacity=".08"><circle cx="321" cy="174" r="49"/><circle cx="321" cy="174" r="29"/></g>
 <path d="M321 154 332 189 321 183 310 189Z" fill="#ff985a"/></svg>
 <figcaption>${L('ÖRNEK PARKUR　/　PLAN VE KESTİRİM|CONCEPT COURSE　/　PLAN AND ESTIMATE')}</figcaption>
 <div class="hr-legend"><span>${L('Planlanan rota|Planned route')}</span><span>${L('Kestirilen iz|Estimated track')}</span><span>${L('Belirsizlik|Uncertainty')}</span></div></figure></section>
 <section class="hr-story"><small>01　/　${L('KARARIN İZİ|TRACING A DECISION')}</small>
 <h2>${L('Mavera üçüncü kapıda neden bekledi?|Why did Mavera wait at the third gate?')}</h2>
 <p>${L('Örnek simülasyonda ikinci kapıdan sonra uydu konumu gecikiyor. Pusula yönü göstermeye devam ediyor ama teknenin nerede olduğuna dair belirsizlik büyüyor. Geçiş için yeterli güven kalmadığında Mavera’nın görevi askıya almasını bekliyoruz.|In this example, satellite fixes arrive late after the second gate. The compass still reports heading, but position uncertainty grows. We expect Mavera to pause the mission when the estimate can no longer support a safe passage.')}</p>
 <div class="hr-triptych">${[
 ['Hydronom','Kararı üretir|Decides','Ölçümleri birleştirir, çevreyi yorumlar ve görev için geçerli hareket hedefini seçer.|Fuses measurements, interprets the environment and selects a feasible motion goal.'],
 ['HydroLink','Hedefi taşır|Communicates','Araç, zaman, hedef sürümü ve yanıtı eşleştirir. Süresi dolmuş bir istek yeni hedef olamaz.|Correlates vehicle, time, goal revision and response. An expired request cannot become a new goal.'],
 ['HydRust','Yerelde denetler|Supervises locally','Sensörü okur, hedefi izler ve sürücüleri yönetir. Bağlantı kesildiğinde aracın kendi emniyet kuralları geçerlidir.|Reads sensors, tracks goals and manages drivers. Local safety rules continue to apply when the link fails.']
 ].map(([k,t,d],i)=>`<article><small>0${i+1} / ${L(t)}</small><h3>${k}</h3><p>${L(d)}</p></article>`).join('')}</div>
 <p>${L('Bu tasarımı sınarken simülatörün bildiği gerçek konumu karar yazılımından saklayacağız. Bağımsız bir değerlendirme aracı, seçilen rotayı gerçek hareketle karşılaştıracak.|To test this design, we will hide the simulator’s true position from decision software. An independent evaluator will compare the chosen route with actual simulated motion.')}</p>
 <details><summary>${L('Sekiz uçtan uca kabul deneyi|Eight end-to-end acceptance tests')}</summary><ol class="hr-list">${checklist(cases)}</ol></details></section>
<section id="program"><small>02　/　${L('GELİŞTİRME PROGRAMI|DEVELOPMENT PROGRAMME')}</small>
 <h2>${L('Yedi yazılım aşaması.<br>Ayrı bir saha sınavı.|Seven software stages.<br>A separate field test.')}</h2>
 <p>${L('155 yazılım görevinin ardından gerçek araç için ayrı kanıt gerekiyor. Beş donanım ve saha adımını her araçta yeniden değerlendireceğiz. Kartın elektronik tasarımı bu yazılım planının dışında.|The 155 software tasks lead to a separate physical assessment. We will repeat the five hardware and field steps for each vehicle. Circuit board design is outside this software plan.')}</p>
 ${phases.map(([id,t,d])=>`<article class="hr-stage"><b>${id}</b><div><h3>${L(t)}</h3><p>${L(d)}</p></div><a href="#tasks-${id}">${tasks.filter(v=>v[0]===id).length} ${L('görev|tasks')} ↓</a></article>`).join('')}</section>
 <section class="blue"><small>03　/　${L('ARAÇ PROGRAMLARI|VEHICLE PROGRAMMES')}</small><h2>${L('Aynı soruyu beş ortamda sınamak|One question across five environments')}</h2>
 <div class="hr-fleet">${fleet.map(([id,name,kind,t,copy,code])=>{
 const vehicle=projects.find(p=>p.id===id)
 return `<article>${vehicle?.img?img(vehicle):''}<small>${name}　/　${kind}</small><h3>${L(t)}</h3><p>${L(copy)}</p><div>${vehicle?`<a href="${base}/projeler/${id}">${L('Projeyi aç|View project')} ${arrow}</a>`:''} ${taskLink(code+'01')}</div></article>`}).join('')}</div>
 <small>${L('Araç görselleri kavramsal tasarımları gösterir.|Vehicle illustrations show concept designs.')}</small></section>
 <section><small>04　/　STUDIO + OPS</small><h2>${L('Bir manevradan ölçüme geri dönmek|Trace a manoeuvre back to a measurement')}</h2>
 <div class="hr-triptych">${[
 ['Studio','Araç geometrisini, kütle merkezini ve sensörlerin görüş alanlarını .NET ve Avalonia ile geliştirilen masaüstü ortamında düzenleyeceğiz.|In the .NET and Avalonia desktop workspace we will edit vehicle geometry, centre of mass and sensor coverage.'],
 ['Rust + wgpu','Ayrı 3B motor, kayıtlı hareketi sahneye taşıyacak. Bir video karesinden o andaki konum kestirimine ve karar kaydına dönülebilecek.|A separate 3D engine will render recorded movement. A video frame will lead back to its position estimate and decision record.'],
 ['Studio Ops + Web Ops','Operatörler aynı olayı masaüstünde ve telefonda inceleyebilecek. Web Ops, Studio kapalıyken de yetkili kullanıcıya tarayıcıdan erişim sunacak.|Operators will inspect the same event on desktop and phone. Authorised users will be able to open Web Ops independently of Studio.']
 ].map(([k,d])=>`<article><h3>${k}</h3><p>${L(d)}</p></article>`).join('')}</div></section>
 <section><small>05　/　AI LAB　·　C01—C10</small><h2>${L('Model nerede yanılıyor?|Where does the model fail?')}</h2>
 <p>${L('Bir yansımayı şamandıra sanan modeli nasıl fark ederiz? Eğitim ve test kayıtlarını sefere göre ayırır, hatayı daha önce görmediği sularda ölçeriz. Model önce kararları etkilemeden öneri üretir. Bir öneri motor komutu veremez.|How do we detect a model mistaking a reflection for a buoy? We split data by voyage and test on unseen water. A model first runs in shadow mode without affecting decisions. Its suggestions cannot directly drive motors.')}</p>
 <ol class="hr-list hr-ai">${checklist(cognition)}</ol></section>
 <section id="tasks"><small>06　/　${L('MÜHENDİSLİK DİZİNİ|ENGINEERING INDEX')}</small><h2>${L('160 görev, 339 bağımlılık|160 tasks, 339 dependencies')}</h2>
 <p>${L('27 Aralık 2026 tarihli V2 planında 60 eski görev korundu ve 100 görev eklendi. İlk 11 tamamlanma kaydı önceki çalışmalara ait. Bu dizin planın yayımlandığı günü gösterir. Güncel geliştirmeleri kaynak depodan izleyebilirsiniz.|The 27 December 2026 edition retains 60 tasks and adds 100. Eleven completion records predate this plan. This index is a publication snapshot. Follow the source repository for ongoing development.')}</p>
 <div id="hr-search" hidden><label>${L('Kod veya başlık ara|Find a task by ID or title')}<input type="search" placeholder="HYD-B01, Studio, JEPA…" maxlength="96"></label><output aria-live="polite"></output></div>
 ${phases.map(([id,t])=>`<div class="hr-group" id="tasks-${id}"><h3>${id}　/　${L(t)}</h3>
 ${tasks.filter(v=>v[0]===id).map(([,key,local,en,deps,line,recorded])=>`<details id="hyd-${key}"><summary><b>HYD-${key}</b> ${esc(tr?local:en)}</summary>
 <small>${recorded?L('Önceki tamamlanma kaydı|Prior completion record'):id==='HIL'?L('Dış doğrulama|External validation'):L('V2 planı|V2 plan')}</small>
 <div>${L('Ön koşullar|Prerequisites')}　${deps.map(taskLink).join(' ')||'—'}</div>
 <a class="line" href="${book+'?plain=1'}#L${line}">${L('Uygulama ve kabul ölçütleri|Implementation and acceptance criteria (TR)')} ${arrow}</a></details>`).join('')}</div>`).join('')}
 <div class="hr-links"><a class="btn" href="${book}">${L('Tam mühendislik planı|Full engineering plan (TR)')} ${arrow}</a>
 <a href="${source}HYDRONOM_TASKS_V2.json">JSON ${arrow}</a><a href="https://github.com/TunahanDso/Hydronom">GitHub ${arrow}</a><a href="#program">${L('Aşamalara dön|Back to stages')} ↑</a></div></section></div>`
}
