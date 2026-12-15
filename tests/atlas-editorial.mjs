import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {render} from '../lib/atlas/render.mjs'
const rows=JSON.parse(readFileSync('lib/atlas/catalog.json','utf8'))
for(const lang of ['tr','en']){
 for(const [kind,id] of [['',''],...Object.keys({projeler:1,takimlar:1,teknolojiler:1,dergiler:1,yarismalar:1,envanter:1,katil:1,hakkimizda:1}).map(k=>[k,'']),...rows.filter(e=>e.kind!=='arsiv').map(e=>[e.kind,e.id])]){
  const p=render(rows,lang,kind,id);assert.ok(p,kind+'/'+id);assert.ok(!p.html.includes('class="relationships"'));assert.ok(!/temsili görsel|temsili mühendislik görseli|· temsili|TEMSİLİ|↗/i.test(p.html),kind+'/'+id+' repeated labels or text arrow')
  assert.ok(!p.html.includes('href="/'+lang+'/arsiv'),kind+'/'+id+' public archive')
  assert.ok(!p.html.includes('href="/'+lang+'/projects'),kind+'/'+id+' legacy link')
 }
 const home=render(rows,lang).html;assert.ok(home.includes('/'+lang+'/takimlar/marine'));assert.ok(home.includes('founder-grid'));assert.ok(!home.includes('team-feature'))
 const about=render(rows,lang,'hakkimizda').html;assert.ok(!about.includes('team-feature'));assert.ok(!about.includes('founder-grid'))
 const hyd=render(rows,lang,'teknolojiler','hydronom').html;assert.ok(hyd.includes('architecture-flow'));assert.ok(!hyd.includes('/'+lang+'/yarismalar/njord'));assert.ok(!hyd.includes('/'+lang+'/envanter/jetson'))
 const hydro=render(rows,lang,'teknolojiler','hydrocard').html;assert.ok(hydro.includes('hardware-diagram'))
 const mag=render(rows,lang,'dergiler').html;assert.ok(mag.includes('editor-preview'))
 assert.ok(render(rows,lang,'dergiler','sayi-05').html.includes('reader-start'))
}
console.log('Editorial render checks passed')

for(const lang of ['tr','en']){const detail=render(rows,lang,'projeler','mavera').html;assert.ok(detail.includes('detail-lead with-feature'));assert.ok(detail.includes('media-feature'));assert.ok(!/class="atlas-media media-feature"[^>]*srcset=/.test(detail));const mag=render(rows,lang,'dergiler').html;assert.ok(mag.includes('magazine-grid'));assert.ok(mag.includes('media-cover'))}
