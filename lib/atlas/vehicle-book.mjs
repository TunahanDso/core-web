export function vehicleBook(L,base){
 const pdf='/core/YTU-CORE-Arac-Gelistirme-Karnesi.pdf'
 const parts=[
 [3,'İlk toplantı|The first meeting','Görevi tarif edin, başarı ölçütünü yazın ve ekipte kimin hangi kararı vereceğini belirleyin.|Define the mission, its acceptance criteria and who owns each decision.'],
 [7,'Çizim ve fizik|Design and physics','Gövde eksenlerini sabitleyin. Kütle merkezini, ataleti, yüzdürmeyi ve itici momentlerini hesaplayın.|Set the body axes and calculate mass properties, buoyancy and thrust moments.'],
 [13,'Güç, algılama ve kontrol|Power, sensing and control','Enerji bütçesini çıkarın. Sensörün ne ölçtüğünü ve ölçümün denetleyiciye ne zaman ulaştığını sınayın.|Budget energy and test what each sensor measures and when its data reaches the controller.'],
 [19,'Hydronom’da iki tasarım|Two designs in Hydronom','Araç paketinin kopyasını oluşturun. İki sürümü aynı koşullarda deneyin ve etkin parametreleri kayıttan doğrulayın.|Copy a vehicle package. Compare two variants under matching conditions and check the loaded parameters.'],
 [26,'Tezgâhtan sahaya|From bench to field','Ölçülen prototipi modelle karşılaştırın. Durdurma, geri alma ve yeniden deneme koşullarını kaydedin.|Compare the physical prototype with the model and record stop, recovery and retest criteria.'],
 [33,'Dokuz kayıt formu|Nine record sheets','Görev tanımından takım devrine kadar her revizyonun kararlarını ve kanıtlarını saklayın.|Keep the decisions and evidence behind each revision, from mission definition to handover.']]
 return `<article class="vehbook"><style>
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
 #atlas .vehbook .vb-row{display:grid;grid-template-columns:58px 1fr 1.6fr;gap:20px;border-top:1px solid var(--rule);padding:22px 0;font-size:21px}
 #atlas .vehbook .vb-row p{font-size:17px;margin:0}
 #atlas .vehbook .vb-row b{color:var(--accent);font-variant-numeric:tabular-nums}
 #atlas .vehbook .vb-note{font-size:15px;margin:10px 0}
 @media(max-width:760px){#atlas .vehbook .vb-grid{grid-template-columns:1fr;gap:32px}#atlas .vehbook .vb-grid img{max-width:320px;margin:auto}#atlas .vehbook .vb-row{grid-template-columns:36px 1fr;gap:10px}#atlas .vehbook .vb-row p{grid-column:2}}
 </style>
 <div class="vb-grid"><div><small>YTÜ CORE　 /　 ${L('MÜHENDİSLİK REHBERİ|ENGINEERING GUIDE')}</small>
 <h1>${L('Araç Geliştirme Karnesi|Vehicle development workbook')}</h1>
 <p>${L('Bir teknenin iki motorunu birbirinden biraz uzaklaştırdık. Artık daha hızlı dönecek mi? Bu soruyu ilk çizimden saha ölçümüne kadar takip ediyoruz.|We moved a boat’s two thrusters farther apart. Will it turn faster? Follow that question from the first sketch to field measurements.')}</p>
 <a class="vb-btn" href="${pdf}" download>${L('Karneyi indir|Download workbook')}</a><a href="${pdf}" class="vb-text">${L('PDF’yi aç|Open PDF')}</a>
 <p class="vb-note">${L('Türkçe PDF · 41 sayfa · 9 doldurulabilir form|PDF in Turkish · 41 pages · 9 fillable forms')}</p></div>
 <a href="${pdf}"><img alt="${L('Araç Geliştirme Karnesi kapağı|Workbook cover')}" width="953" height="1348" src="/core/vehicle-book.webp"></a></div>
 <div class="vb-story"><small>01　 /　 ${L('TASARIM DENEYİ|DESIGN EXPERIMENT')}</small>
 <h2>${L('15 santimetre neyi değiştirir?|What changes in 15 centimetres?')}</h2>
 <p>${L('Örnek teknede tek motor 20 N kuvvet üretiyor. Motoru merkez hattından 30 cm yerine 45 cm uzağa koyduğumuzda hesaplanan sapma momenti 6’dan 9 N·m’ye çıkıyor. Peki 90 derecelik dönüş kaç saniye kısalır?|In our example one thruster produces 20 N. Moving it from 30 to 45 cm off the centreline increases the calculated yaw moment from 6 to 9 N·m. How much faster will the boat turn through 90 degrees?')}</p>
 <p>${L('Bunun için yeni kütle dağılımını hesaba katıyor, Hydronom’da aynı manevrayı iki araç profiliyle deniyor ve sonuçları bağımsız ölçümle karşılaştırıyoruz. Karnedeki sayılar eğitim örneğidir. Takım kendi sonuçlarını deney formlarına işler.|The workbook shows how to account for mass distribution, repeat a manoeuvre with two Hydronom profiles and compare results against independent measurements. The numbers are teaching examples. Teams record their own results in the forms.')}</p>
 <a class="vb-text" href="${pdf}#page=10">${L('Moment hesabına git · s. 10|See the moment calculation · p. 10')}</a></div>
 <div class="vb-story"><small>02　 /　 ${L('BÖLÜMLER|CHAPTERS')}</small><h2>${L('Çalıştığınız aşamadan başlayın|Start at your current stage')}</h2></div>
 ${parts.map(([n,t,p])=>`<a class="vb-row" href="${pdf}#page=${n}"><b>${String(n).padStart(2,'0')}</b><strong>${L(t)}</strong><p>${L(p)}</p></a>`).join('')}
 <div class="vb-story"><small>03　 /　 ${L('ATÖLYEDE KULLANIM|IN THE WORKSHOP')}</small><h2>${L('Bir sonraki ekibe ne kalacak?|What will the next team inherit?')}</h2>
 <p>${L('Karneyi her araç için ayrı kaydedin. İlk toplantıda F01 ile görevi, F02 ile kabul ölçütlerini yazın. Sahaya çıkmadan önce F08’i test sorumlusuyla gözden geçirin. Sonraki ekip, F09’daki kayıtlarla aynı deneyi yeniden kurabilsin.|Save a copy for each vehicle. Start with F01 for the mission and F02 for acceptance criteria. Review F08 with the test lead before field work. Use F09 to help the next team reproduce the experiment.')}</p>
 <p class="vb-note">${L('Formları masaüstü PDF okuyucusunda doldurun ve farklı kaydedin. Bu rehber saha izni veya güvenlik onayı sağlamaz.|Fill in the forms in a desktop PDF reader and save a copy. This guide does not grant safety clearance or permission for field tests.')}</p>
 <a class="vb-text" href="${base}/teknolojiler/hydronom">${L('Hydronom’u incele|Explore Hydronom')}</a></div></article>`
}
