import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {render} from '../lib/atlas/render.mjs'
const rows=JSON.parse(readFileSync('lib/atlas/catalog.json','utf8'))
for(const lang of ['tr','en']){
 for(const [kind,id] of [['',''],...Object.keys({projeler:1,takimlar:1,teknolojiler:1,dergiler:1,yarismalar:1,envanter:1,katil:1,hakkimizda:1}).map(k=>[k,'']),...rows.filter(e=>e.kind!=='arsiv').map(e=>[e.kind,e.id])]){
  const p=render(rows,lang,kind,id);assert.ok(p,kind+'/'+id)
  assert.ok(!p.html.includes('href="/'+lang+'/arsiv'),kind+'/'+id+' public archive')
  assert.ok(!p.html.includes('href="/'+lang+'/projects'),kind+'/'+id+' legacy link')
 }
 const home=render(rows,lang).html;assert.ok(home.includes('/'+lang+'/takimlar/marine'));assert.ok(home.includes('founder-grid'))
 const hydro=render(rows,lang,'teknolojiler','hydrocard').html;assert.ok(hydro.includes('hardware-diagram'))
 const mag=render(rows,lang,'dergiler').html;assert.ok(mag.includes('editor-preview'))
 assert.ok(render(rows,lang,'dergiler','sayi-05').html.includes('reader-start'))
}
console.log('Editorial render checks passed')

import {tasks} from '../lib/atlas/hydronom-tasks.mjs'
import {existsSync} from 'node:fs'
const seen=new Set()
for(const [,id,tr,en,deps,line] of tasks){
 assert.ok(!seen.has(id)&&tr&&en&&line>0)
 assert.ok(deps.every(d=>seen.has(d)),id)
 seen.add(id)
}
assert.equal(seen.size,160)
assert.equal(tasks.flatMap(t=>t[4]).length,339)
for(const lang of ['tr','en']){
 const slug='hydronom-yol-haritasi'
 const path='/'+lang+'/teknolojiler/'+slug
 const page=render(rows,lang,'teknolojiler',slug)
 for(const args of [[],['teknolojiler'],['teknolojiler','hydronom']])
  assert.ok(render(rows,lang,...args).html.includes(path))
 assert.equal((page.html.match(/<details id="hyd-/g)||[]).length,160)
 for(const [,anchor] of page.html.matchAll(/href="#([^"]+)"/g))
  assert.ok(page.html.includes('id="'+anchor+'"'),anchor)
 assert.ok(!page.html.includes('undefined'))
}
if(existsSync('/usr/bin/google-chrome')){
 const {chromium}=await import('@playwright/test')
 const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome'})
 try{
  for(const lang of ['tr','en'])for(const width of [360,1366]){
   const page=await browser.newPage({viewport:{width,height:800}})
   page.setDefaultTimeout(8000)
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   await page.setContent('<!doctype html><style>body{margin:0}'+readFileSync('lib/atlas/atlas.css','utf8')+'</style>'+render(rows,lang,'teknolojiler','hydronom-yol-haritasi').html)
   await page.addScriptTag({content:readFileSync('public/core/ui.js','utf8')})
   const search=page.locator('#hr-search input')
   await search.fill('hyd-b02')
   assert.equal(await page.locator('.hr-group details:visible').count(),1)
   await page.locator('#hyd-B02 summary').click()
   await page.locator('#hyd-B02 a[href="#hyd-B01"]').click()
   await page.locator('#hyd-B01[open]').waitFor()
   assert.equal(await search.inputValue(),'')
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   assert.deepEqual(errors,[])
   console.log('Roadmap browser checks passed',lang,width)
   await page.close()
  }
 }finally{await browser.close()}
}
