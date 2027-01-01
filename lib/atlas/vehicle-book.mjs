// Values from the P14A snapshot linked below. Each pair is narrow / wide.
const metrics=[[[53.230973, 53.299454], [0.325883, 0.319476], [0.106692, 0.110061], [7.998954, 7.999612], [0.369546, 0.370006], [16.384658, 16.38261]], [[44.21196, 60.895611], [0.366338, 0.247628], [1.212705, 1.127735], [5.963243, 10.141717], [0.26557, 0.249503], [6.57099, 5.021733]], [[0.5345, 0.533584], [null, null], [0.000635, 0.000644], [0.377039, 0.388899], [0.37161, 0.371649], [15.907564, 15.907562]]]
export function vehicleBook(L,base){
 const tr=base==='/tr', pdf='/core/YTU-CORE-Arac-Gelistirme-Karnesi.pdf'
 const evidence='https://github.com/TunahanDso/Hydronom/blob/d660c19cff1a64a6322c8d4a5b9978937c33a5d1/docs/vehicle-engineering/evidence/p14a_ab_comparison_metrics.csv'
 const num=(v,n)=>v===null?'—':v.toFixed(n).replace('.',tr?',':'.')
 const columns=[
 ['Tepe dönüş hızı|Peak yaw rate','°/s',2],['En küçük dönüş yarıçapı|Minimum turn radius','m',3],['Ortalama rota hatası|Mean cross-track error','m',4],['Tepe sapma momenti|Peak yaw torque','N·m',3],['Enerji|Energy','Wh',4],['Kat edilen mesafe|Distance travelled','m',2]]
 const trials=[
 ['90° dönüş|90° turn','İki tekne de yaklaşık 8 N·m denetleyici sınırına ulaştı. Bu dönüşte tepe hızları yalnızca 0,07 °/s ayrıldı. Daha büyük moment kapasitesi, bu koşulda aynı oranda hız kazandırmadı.|Both boats reached the controller limit of about 8 N·m. Peak rates differed by just 0.07 °/s. The higher torque capacity did not deliver a proportional gain in this turn.'],
 ['Tek itici kaybı|Thruster loss','Sancak iticisi devre dışı kaldığında geniş yerleşim daha sert savruldu. B, A’ya göre 1,55 m daha az yol aldı. Burada yüksek dönüş hızı istenmeyen bir sonuç.|With the starboard thruster off, the wider layout spun harder. B covered 1.55 m less than A. A higher yaw rate is undesirable here.'],
 ['Düz seyir|Straight run','20 m hedefli deneyde iki araç da yaklaşık 15,91 m yol aldı. Bu kayıttan ikisinin de 20 m tamamladığı sonucunu çıkaramayız. Düz seyirde dönüş yarıçapı raporlanmadı.|Both travelled about 15.91 m in the 20 m scenario. This record does not establish that either completed 20 m. Turning radius was not reported.']]
 const cards=[
 ['Görevi tarif et|Define the mission','Kapalı havuzda üç noktadan veri toplayan bir tekne düşünün. Başlangıç alanına dönüşü ve veri teslimini ayrı ayrı tanımlayın.|Imagine a boat sampling three points in a closed pool. Define return to base and delivery of the data separately.','Alan krokisi, görev yükü, ekip rolleri, geri alma yolu.|Site sketch, payload, roles and retrieval route.','Operatör başarının ne olduğunu tarif edebiliyor mu?|Can the operator describe success?'],
 ['Başarıyı ölç|Define success','Her şartı ölçülebilir bir cümleye çevirin. Örneğin üç noktadan üçünün de zaman damgalı kaydı olmalı.|Make each requirement measurable. For example, all three waypoints must have timestamped observations.','Birim, eşik, bağımsız referans ve kabul yöntemi.|Unit, limit, independent reference and acceptance method.','Ölçüm hassasiyeti kararı destekliyor mu?|Is the measurement precise enough to decide?'],
 ['Gövdeyi ve yerleşimi çiz|Lay out the hull','CAD üzerinde ortak bir orijin seçin. Parçaları tartın, bataryayı taşıyın ve yeni merkezi hesaplayın. Görsel model ölçeğini bilinen bir kenarla sınayın.|Set a common CAD origin. Weigh the parts, move the battery and recompute the centre of mass. Check mesh scale against a known edge.','CAD revizyonu, parça listesi, kütle ve atalet hesabı.|CAD revision, parts, mass and inertia calculations.','Motorların sağ ve sol konumları doğru mu?|Are port and starboard positions correct?'],
 ['Güç bütçesini çıkar|Budget power','Gidiş, ölçüm ve dönüş için güç ile süreyi çarpın. 240 Wh başlangıçtan 48 Wh rezerv çıkınca 192 Wh kalır. 96 W sabit yükte teorik süre 2 saattir.|Multiply power by duration for each leg. With 48 Wh reserved from 240 Wh, the remaining 192 Wh supports a theoretical two hours at 96 W.','Tek hat şeması, gerilim aralıkları, koruma ve rezerv.|Power diagram, voltage ranges, protection and reserve.','Tepe yükü ve geri dönüş ayrı incelendi mi?|Have peak load and return energy been reviewed separately?'],
 ['Ölçüm zincirini doğrula|Check the sensors','IMU eksenlerini ve GNSS zamanını referansla eşleyin. 2 m/s hızda 150 ms gecikme tek başına 30 cm farka yol açabilir.|Align IMU axes and GNSS timing to a reference. At 2 m/s, 150 ms of latency alone can produce a 30 cm offset.','Seri numarası, saat, ham veri, kalibrasyon ve hata.|Serial number, clock, raw data, calibration and residual error.','Paket geliyor ama ölçüm donmuşsa bunu yakalıyor muyuz?|Can we detect frozen readings while packets keep arriving?'],
 ['Hydronom’da dene|Run in Hydronom','Kütle, eksen, itici sınırları ve sensörler belirlenince Studio’da bir profil kopyası oluşturun. Runtime’ın etkin değerlerini kayıttan okuyun. İki denemede yalnızca seçilen tasarım girdisini değiştirin.|Once mass, axes, thrust limits and sensors are defined, copy a profile in Studio. Check the effective Runtime values in logs. Change one design input between runs.','Profil kimliği, sürüm, ortam, rastgelelik tohumu ve ham kayıt.|Profile ID, revision, environment, seed and raw log.','A ve B gerçekten aynı koşullarda mı çalıştı?|Did A and B run under matching conditions?'],
 ['Arızayı yeniden üret|Reproduce the fault','Simülasyonda bir iticiyi kaybedin. Olay, tespit, koruma ve toparlanma zamanlarını ayrı kaydedin. Düzeltmeyi hem aynı hem yeni koşullarda sınayın.|Simulate a thruster failure. Record onset, detection, protection and recovery separately. Retest the fix under old and new conditions.','Olay kaydı, kök neden ve tekrarlanabilir test.|Incident record, root cause and reproducible test.','Düzeltme önceki hatayı yakalayan testi geçti mi?|Does the fix pass the test that caught the fault?'],
 ['Saha kararını ver|Review field readiness','Önce üretilen aracı ölçün ve modeli güncelleyin. Tezgâh kontrollerini tamamlayın. Test lideriyle alan iznini, durdurma ve geri alma planını gözden geçirin.|Measure the built vehicle and update the model. Complete bench checks. Review site permission, stop and retrieval plans with the test lead.','Yetkili incelemesi, kanıt ve yazılı saha kararı.|Authorised review, evidence and a written decision.','Kritik bir sınır belirsizse deneyi bekletin.|Hold the test if any critical limit is unknown.'],
 ['Sonuçları devret|Hand over the evidence','Saha ile simülasyonun saatlerini hizalayın. Hata ve belirsizliği birlikte verin. Başka bir ekip üyesinden deney kaydını yeniden kurmasını isteyin.|Align field and simulation clocks. Report error and uncertainty together. Ask another team member to reproduce the run.','Sürüm, veri, analiz, açık sorunlar ve tekrar talimatı.|Revision, data, analysis, open issues and reproduction steps.','Sonuç hangi koşullar altında geçerli?|Under which conditions is the result valid?']]
 const refs=[3,4,7,13,16,19,24,28,31]
 return `<article id="workbook" class="vehbook"><style>
 
 #atlas .vehbook{max-width:1330px;margin:auto;padding:clamp(28px,5vw,72px) 5vw}
 #atlas .vehbook .vb-grid{display:grid;grid-template-columns:1.5fr 1fr;gap:6vw;align-items:center}
 #atlas .vehbook .vb-grid img{width:100%;height:auto;display:block;box-shadow:0 18px 48px #0003}
 #atlas .vehbook small{font:600 13px/1.6 monospace;color:var(--accent);letter-spacing:.06em}
 #atlas .vehbook h1{font-size:clamp(40px,5.7vw,82px);line-height:1.04;letter-spacing:-.05em;margin:24px 0}
 #atlas .vehbook h2{font-size:clamp(28px,3.6vw,52px);line-height:1.12;letter-spacing:-.035em;margin:16px 0}
 #atlas .vehbook p{font-size:clamp(17px,1.4vw,21px);line-height:1.55;color:var(--dim);max-width:64ch}
 #atlas .vehbook .vb-btn{background:var(--accent);color:var(--bg);font-weight:700;display:inline-block;padding:15px 23px;margin:16px 20px 16px 0;border-radius:6px}
 #atlas .vehbook .vb-text{font-weight:600;text-decoration:underline;text-underline-offset:5px}
 #atlas .vehbook .vb-story{border-top:1px solid var(--rule);margin:60px auto 42px;padding:40px 0 0}
 #atlas .vehbook .vb-note{font-size:15px;margin:10px 0}
 #atlas .vehbook .vb-grid{grid-template-columns:1.5fr minmax(0,1fr)}
#atlas .vehbook .vb-grid img{max-width:345px;margin:auto;transform:rotate(3deg);box-shadow:9px 10px 0 #55738333,16px 18px 0 #55738322}
#atlas .vehbook :is(.vb-jump,.vb-options,.vb-progress,.vb-tick){display:flex;flex-wrap:wrap;align-items:center;gap:12px 24px;margin:20px 0}
#atlas .vehbook .vb-jump{justify-content:space-between;margin:54px 0 0;font-weight:650}
#atlas .vehbook .vb-jump a:hover,#atlas .vehbook .vb-text:hover{color:var(--accent)}
#atlas .vehbook .vb-story{margin-top:36px;scroll-margin-top:18px}
#atlas .vehbook .vb-lab{display:grid;grid-template-columns:1.18fr 1fr;margin:30px 0 18px;border:1px solid var(--rule);border-radius:15px;overflow:hidden}
#atlas .vehbook .vb-drawing{display:flex;flex-direction:column;justify-content:space-between;color:#caf0f4;background-color:#102431;background-image:linear-gradient(#39586955 1px,transparent 1px),linear-gradient(90deg,#39586955 1px,transparent 1px);background-size:23px 23px;padding:20px;font:13px/1.5 monospace}
#atlas .vehbook .vb-drawing small{color:#ff9d5a}
#atlas .vehbook .vb-drawing svg{width:100%;height:auto;max-height:360px;margin:auto}
#atlas .vehbook .vb-controls,#atlas .vehbook .vb-chart{padding:clamp(18px,3vw,42px);background:color-mix(in srgb,var(--fg) 5%,var(--bg))}
#atlas .vehbook .vb-chart{border-radius:14px}
#atlas .vehbook label{display:block;font-weight:600}.vb-controls label{display:flex!important;justify-content:space-between}
#atlas .vehbook output{display:inline;float:right;color:var(--accent)}
#atlas .vehbook input[type=range]{padding:0;width:100%;height:28px;background:transparent;margin:7px 0 13px;accent-color:var(--accent)}
#atlas .vehbook .vb-options{gap:10px 14px}
#atlas .vehbook button{font-size:16px;min-height:44px;font-weight:600;padding:10px 15px;border-radius:7px}
#atlas .vehbook button:hover{border-color:var(--accent)}
#atlas .vehbook button[aria-pressed=true],#atlas .vehbook #vb-export{color:var(--bg);background:var(--accent);border-color:var(--accent)}
#atlas #vb-torque{display:block;letter-spacing:-.05em;font-size:clamp(38px,4vw,60px);line-height:1.1}
#atlas #vb-formula{margin-top:10px;color:var(--dim)}
#atlas .vehbook .vb-bar{display:grid;align-items:center;gap:12px;grid-template-columns:95px 1fr 103px;margin:18px 0;font-variant-numeric:tabular-nums}
#atlas .vehbook .vb-bar>div{background:color-mix(in srgb,var(--fg) 12%,transparent)}
#atlas .vehbook .vb-bar>div>div{background:var(--accent);height:16px}
#atlas .vehbook .vb-bar:first-of-type>div>div{background:var(--dim)}
#atlas .vehbook .vb-chart p{font-size:17px;margin:25px 0 0}
#atlas .vehbook summary{padding:18px 0;font-size:clamp(17px,1.6vw,22px)}
#atlas .vehbook table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}
#atlas .vehbook :is(td,th){text-align:right;border-bottom:1px solid var(--rule);padding:10px 5px}
#atlas .vehbook th:first-child{text-align:left;width:55%}
#atlas #vb-project,#atlas .vehbook textarea{border-radius:6px;width:100%;margin-top:8px;padding:13px;resize:vertical}
#atlas .vehbook progress{flex:1;accent-color:var(--accent);min-width:45px}
#atlas .vehbook .vb-step{border-top:1px solid var(--rule)}
#atlas .vehbook .vb-step span{margin:0 20px 0 6px;color:var(--accent);font:16px monospace}
#atlas .vb-step.vb-done span:after{content:' ✓'}
#atlas .vehbook .vb-inside{max-width:850px;padding:0 0 16px clamp(0px,4vw,60px)}
#atlas .vehbook .vb-inside p{font-size:17px;margin-bottom:12px}
#atlas .vehbook .vb-tick{cursor:pointer;gap:10px}
#atlas .vehbook .vb-tick input{width:22px;height:22px;accent-color:var(--accent)}
@media(max-width:760px){
 #atlas .vehbook .vb-lab,#atlas .vehbook .vb-grid{grid-template-columns:100%}
 #atlas .vehbook .vb-grid img{max-width:210px}
 #atlas .vehbook .vb-jump{display:grid;gap:13px;margin-top:38px}
 #atlas .vehbook .vb-bar{grid-template-columns:71px 1fr 78px;font-size:14px;gap:6px}
 #atlas .vehbook .vb-inside{padding-left:0}
 #atlas .vehbook button,#atlas .vehbook table{font-size:14px}
 #atlas .vehbook .vb-options{gap:8px}
 #atlas .vehbook .vb-options a{margin-right:10px}
 #atlas .vehbook .vb-drawing{padding:12px}
 #atlas .vehbook .vb-step span{margin:0 10px 0 1px}
}

 </style>
 <div class="vb-grid"><div><small>YTÜ CORE　 /　 ${L('MÜHENDİSLİK REHBERİ|ENGINEERING GUIDE')}</small>
 <h1>${L('Araç Geliştirme Karnesi|Vehicle development workbook')}</h1>
 <p>${L('İki motoru birbirinden uzaklaştırırsak tekne daha hızlı döner mi? Motorları çizim üzerinde kaydırın, Hydronom deneylerini karşılaştırın ve kendi aracınızın test planını oluşturun.|Will moving the motors apart make the boat turn faster? Adjust the drawing, compare Hydronom runs and build a test plan for your own vehicle.')}</p>
 <a class="vb-btn" href="#deney">${L('Tasarımı dene|Try the design')}</a><a class="vb-text" href="${pdf}" download>${L('Karneyi indir|Download PDF')}</a>
 <p class="vb-note">${L('Türkçe PDF · 41 sayfa · 9 doldurulabilir form|Turkish PDF · 41 pages · 9 fillable forms')}</p></div>
 <a href="${pdf}"><img alt="${L('Araç Geliştirme Karnesi kapağı|Workbook cover')}" width="953" height="1348" src="/core/vehicle-book.webp"></a></div>
 <div class="vb-jump">${[['deney','01   Moment hesabı|01   Torque'],['sil','02   Hydronom verileri|02   Hydronom data'],['atolye','03   Proje defterim|03   My workbook']].map(([id,t])=>`<a href="#${id}">${L(t)}</a>`).join('')}</div>
 <div class="vb-story" id="deney"><small>01　 /　 ${L('HESAP · PDF SAYFA 10|CALCULATION · PDF PAGE 10')}</small>
 <h2>${L('15 santimetre neyi değiştirir?|What changes in 15 centimetres?')}</h2>
 <p>${L('İskele motoru kapalı. Sancak motorunun ileri itkisini ve iki motorun merkez hattına uzaklığını değiştirin. Motorun merkez hattına uzaklığı arttıkça aynı kuvvetin tekneyi döndürme etkisi büyür.|With the port motor off, apply forward thrust to starboard. Moving the motor farther from the centreline increases the turning effect of the same force.')}</p>
 <div class="vb-lab"><div class="vb-drawing"><small>${L('ÜSTTEN GÖRÜNÜŞ|TOP VIEW')}　 /　 ${L('ŞEMATİK|SCHEMATIC')}</small>
 <svg viewBox="0 0 440 274" role="img" aria-label="${L('İki iticili tekne ve merkez hattı|Twin thruster boat and centreline')}">
 <g stroke="#9dd8db" stroke-width="1.7" fill="#193c4d"><path d="M75 27 H278 Q350 27 407 137 Q350 247 278 247 H75Z"/><rect x="160" y="87" width="115" height="100" rx="15" fill="#102633"/><path d="M170 97H265L242 123H191Z M170 177H265L242 151H191Z"/><path d="M93 39H276Q340 39 390 137Q340 235 276 235H93Z" fill="none" opacity=".55"/></g>
 <path d="M14 137H427" stroke="#c3dee2" stroke-dasharray="6 5"/><circle cx="213" cy="137" r="5" fill="#ff893b"/>
 <g id="vb-port" transform="translate(0 83)"><rect x="38" y="-11" width="60" height="22" rx="5" fill="#8ea6b2"/><path d="M33 -16V16" stroke="#9db5c0" stroke-width="5"/></g>
 <g id="vb-star" transform="translate(0 191)"><rect x="38" y="-11" width="60" height="22" rx="5" fill="#ff893b"/><path d="M33 -16V16" stroke="#ff893b" stroke-width="5"/><path id="vb-arrow" d="M101 0H221l-10 -7v14l10 -7" fill="#ff893b" stroke="#ff893b" stroke-width="3"/></g>
 <path id="vb-arm" d="M21 137V191" stroke="#fff" stroke-width="2"/><text id="vb-dim" x="121" y="168" fill="white" font-size="16">30 cm</text></svg>
 <div class="vb-legend">${L('Gri · İskele kapalı　 /　 Turuncu · Sancak|Grey · Port off　 /　 Orange · Starboard')}</div></div>
 <div class="vb-controls"><label for="vb-b">${L('Motor kolu|Lever arm')} <output id="vb-bv">30 cm</output></label><input type="range" min="10" max="50" value="30" id="vb-b">
 <label for="vb-f">${L('Tek motor itkisi|Single motor thrust')} <output id="vb-fv">20 N</output></label><input type="range" min="0" max="30" value="20" id="vb-f">
 <div class="vb-options"><button data-arm="30">30 cm</button><button data-arm="45">45 cm</button><button data-reset>${L('Sıfırla|Reset')}</button></div>
 <small>${L('SAPMA MOMENTİ|YAW TORQUE')}</small><strong id="vb-torque" aria-live="polite">${num(6,2)} N·m</strong>
 <div id="vb-formula">τ = ${num(.3,2)} m × 20 N</div></div></div>
 <p class="vb-note">${L('Bu çizim PDF’deki tek motor hesabını gösterir. Sürgüler aşağıdaki kayıtlı deney verilerini değiştirmez. Dönüş hızını bulmak için atalet ve su direncini de hesaba katmak gerekir.|This drawing models the single motor example in the PDF. Sliders leave the recorded data below unchanged. Turn rate also depends on inertia and water resistance.')}</p></div>
<div class="vb-story" id="sil"><small>02　 /　 HYDRONOM　 •　 P14A　 /　 ${L('KAYITLI SİMÜLASYON|RECORDED SIMULATION')}</small>
<h2>${L('Aynı tekne, iki motor yerleşimi|One boat, two motor layouts')}</h2>
<p>${L('Studio’da 12,35 kg’lık iki sanal tekne oluşturduk. Her iticiyi merkez hattından A’da 20 cm, B’de 34 cm uzağa yerleştirdik. Her iki iticinin birlikte üretebildiği azami sapma momenti 9,60’tan 16,32 N·m’ye çıktı. Aynı değişiklik teknenin dönmeye karşı eylemsizliğini de artırdı.|We built two virtual 12.35 kg boats in Studio. Each thruster sits 20 cm off centre in A and 34 cm in B. Maximum combined yaw torque rose from 9.60 to 16.32 N·m. The same change also increased yaw inertia.')}</p>
<p>${L('Kontrol yazılımını sanal tekneyle kapalı çevrimde çalıştırdık. Bu yönteme SIL diyoruz. Aşağıdaki değerler, fiziksel motor çıkışları kapalıyken kaydedildi.|We ran the control software in a closed loop with a simulated boat. This is software-in-the-loop (SIL). Physical motor outputs were disabled.')}</p>
<div class="vb-options" role="group" aria-label="${L('Deney seç|Choose run')}">${trials.map(([t],i)=>`<button data-run="${i}" aria-pressed="${!i}">${L(t)}</button>`).join('')}</div>
${trials.map(([t,note],i)=>`<div class="vb-run" ${i?'hidden':''}><div class="vb-chart"><small>${L(t)}　 /　 ${L(columns[0][0])}</small>
${metrics[i][0].map((n,j)=>`<div class="vb-bar"><span>${j?'B · 34':'A · 20'} cm</span><div><div style="width:${n/65*100}%"></div></div><b>${num(n,2)} °/s</b></div>`).join('')}
<p>${L(note)}</p></div>
<details><summary>${L('Altı ölçümü karşılaştır|Compare six measurements')}</summary>
<table><thead><tr><th>${L('Ölçüm|Metric')}</th><th>A</th><th>B</th></tr></thead><tbody>${columns.map(([title,unit,precision],k)=>`<tr><th scope="row">${L(title)} (${unit})</th>${metrics[i][k].map(v=>`<td>${num(v,precision)}</td>`).join('')}</tr>`).join('')}</tbody></table></details></div>`).join('')}
<p class="vb-note">${L('Her koşulda bir çift sonuç var. Bu karşılaştırma saha performansını veya bir tasarımın genel üstünlüğünü kanıtlamaz.|One pair of results per scenario. This comparison cannot establish field performance or an overall winner.')}</p>
<div class="vb-options"><a class="vb-text" href="${evidence}">${L('Kaynak veriler · CSV|Source data · CSV')}</a><a class="vb-text" href="https://github.com/TunahanDso/Hydronom/pull/58">${L('Geliştirme kaydı · PR 58|Development · PR 58')}</a><a class="vb-text" href="${base}/teknolojiler/hydronom">Hydronom</a></div></div>
<div class="vb-story" id="atolye"><small>03　 /　 ${L('TAKIM ATÖLYESİ|TEAM WORKSHOP')}</small><h2>${L('Kendi aracınızın izini tutun|Track your own vehicle')}</h2>
<p>${L('Bir aşama açın, görev örneğini inceleyin ve kendi kararınızı yazın. Notlar ve işaretler yalnızca bu tarayıcıda tutulur. Dışa aktardığınız metni proje klasörünüze ekleyebilirsiniz.|Open a stage, read its example and capture your decision. Notes and ticks stay in this browser. Export a text copy for your project folder.')}</p>
<label for="vb-project">${L('Araç ve revizyon|Vehicle and revision')}</label><input id="vb-project" maxlength="100" placeholder="${L('Örnek · Havuz teknesi A / R01|Example · Pool boat A / R01')}">
<div class="vb-progress"><strong id="vb-count" aria-live="polite">0 / 9</strong><progress id="vb-progress" max="9" value="0"></progress><span>${L('incelendi|reviewed')}</span></div>
${cards.map(([title,desc,proof,q],i)=>`<details class="vb-step" ${i?'':'open'}><summary><span>F0${i+1}</span>${L(title)}</summary><div class="vb-inside"><p>${L(desc)}</p><p><b>${L('Kayda ekleyin|Record')} · </b>${L(proof)}</p><p>${L(q)}</p>
<div class="vb-options"><a class="vb-text" href="${pdf}#page=${refs[i]}" target="_blank" rel="noopener">${L('Rehber · s. |Guide · p. ')}${refs[i]}</a><a class="vb-text" href="${pdf}#page=${33+i}" target="_blank" rel="noopener">${L('Form · s. |Form · p. ')}${33+i}</a></div>
<label for="vb-note${i}">${L('Karar, sorumlu ve kanıt|Decision, owner and evidence')}</label><textarea id="vb-note${i}" rows="3" maxlength="1500"></textarea><label class="vb-tick"><input type="checkbox"> ${L('Bu aşamayı inceledim|I reviewed this stage')}</label></div></details>`).join('')}
<p id="vb-status" role="status" class="vb-note"></p>
<p class="vb-note">${L('İlerleme sayacı saha onayı vermez. Tarayıcıda tek bir çalışma saklanır. Yeni araca geçmeden önce notları indirin. Paylaşılan cihazda hassas bilgi yazmayın.|Progress does not grant field approval. This browser holds one workbook. Export your notes before changing vehicles. Avoid sensitive data on shared devices.')}</p>
<div class="vb-options"><button id="vb-export">${L('Notları indir · TXT|Export notes · TXT')}</button><a class="vb-text" href="${pdf}">${L('PDF’yi aç|Open PDF')}</a><button id="vb-clear">${L('Notları temizle|Clear notes')}</button></div></div>
<noscript>${L('Hesaplama, deney seçimi ve notlar için JavaScript’i açın. PDF bağlantıları kullanılabilir.|Enable JavaScript for the calculator, run selector and notes. PDF links remain available.')}</noscript></article><script src="/core/vehicle-lab-v1.js" defer></script>`
}
