import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync,mkdirSync} from 'node:fs'
import {DatabaseSync} from 'node:sqlite'
import rows from '../../lib/atlas/catalog.json' with {type:'json'}
import {render,sections} from '../../lib/atlas/render.mjs'
test('catalog coverage, language routes and escaping',()=>{
 assert.equal(new Set(rows.map(r=>r.id)).size,rows.length)
 for(const [k,n] of Object.entries({envanter:12,kurucular:3,takimlar:7,projeler:8,dergiler:5}))assert.ok(rows.filter(r=>r.kind===k).length>=n)
 for(const lang of ['tr','en']){
 for(const {kind,id} of [...rows,...Object.keys(sections).map(kind=>({kind})),{}]){
 const page=render(rows,lang,kind,id)
 assert.ok(page?.html && !page.html.includes('undefined'),kind+'/'+id)
 }
 assert.equal(render(rows,lang,'projeler','missing'),null)
 assert.ok(!render(rows.map(r=>r.id==='arazi'?{...r,title:'<script>alert(1)</script>'}:r),lang,'projeler','arazi').html.includes('<script>alert'))
 }
})
test('publication history preserves last public revision through review and supports archive',()=>{
 const db=new DatabaseSync(':memory:')
 const src=readFileSync('lib/atlas/db.ts','utf8')
 for(const [,sql] of src.matchAll(/'(CREATE [^']+)'/g))db.exec(sql)
 const latest=db.prepare(src.match(/"(SELECT slug,phase,payload[^"]+)"/)[1])
 for(const phase of ['published','draft','review','archived']){
 db.prepare('INSERT INTO atlas_versions(slug,phase,payload,actor) VALUES(?,?,?,?)').run('test',phase,'{}','editor')
 assert.equal(latest.get().phase,phase==='archived'?phase:'published')
 }
 db.close()
})
test('responsive editorial navigation, search and reader',{skip:!existsSync('/usr/bin/google-chrome'),timeout:75000},async()=>{
 const {chromium}=await import('@playwright/test')
 const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome'})
 try{
 mkdirSync('test-results/atlas',{recursive:true})
 for(const width of [390,820,1440]){
 const page=await browser.newPage({viewport:{width,height:900}})
 page.setDefaultTimeout(10000)
 await page.route('**/*',route=>{
 const u=new URL(route.request().url()),path=u.pathname
 if(u.hostname!=='localhost')return route.abort()
 if(/^\/core\/[\w.-]+$/.test(path)){
 const f=path.startsWith('/core/pdf.')?'node_modules/pdfjs-dist/legacy/build/'+path.split('/').pop():'public'+path
 return existsSync(f)?route.fulfill({path:f}):route.abort()
 }
 const [,lang,k,id]=path.split('/')
 const data=render(rows,lang,k,id)
 return route.fulfill({contentType:'text/html; charset=utf-8',body:'<!doctype html><html lang="'+lang+'"><meta name="viewport" content="width=device-width,initial-scale=1"><style>'+readFileSync('app/globals.css','utf8')+readFileSync('lib/atlas/atlas.css','utf8')+'</style>'+data.html+'<script src="/core/ui.js"></script></html>'})
 })
 await page.goto('http://localhost/tr')
 await page.locator('.mast a[href="/en"]').click()
 assert.equal(await page.locator('#atlas').getAttribute('lang'),'en')
 await page.locator('.mast a[href="/tr"]').click()
 await page.locator('.mast summary').click()
 await page.locator('.mast details a[href="/tr/projeler"]').click()
 await page.locator('a[href="/tr/projeler/arazi"]').first().click()
 assert.equal(await page.locator('.relationships').count(),0)
 assert.ok(await page.locator('.feature-media img').count())
 assert.equal(await page.locator('.feature-media img').getAttribute('srcset'),null)
 await page.locator('.mast summary').click()
 await page.locator('.mast details a[href="/tr/envanter"]').click()
 await page.locator('a[href="/tr/envanter/os1"]').first().click()
 assert.ok(await page.locator('a[href*="sayi-01?p=21"]').count())
 await page.locator('a[href*="product=os1"]').first().click()
 assert.equal(await page.locator('[name=product]').inputValue(),'os1')
 for(const path of ['tr','en/projeler','tr/hakkimizda','tr/teknolojiler/hydronom','tr/projeler/arazi','tr/takimlar','tr/envanter','tr/dergiler','tr/dergiler/sayi-01']){
 await page.goto('http://localhost/'+path)
 if(path==='tr/envanter'){
 await page.locator('.filter input').fill('Ouster')
 assert.equal(await page.locator('.filter + * > :visible').count(),1)
 }
 if(path.endsWith('01')){
 assert.ok(await page.locator('a[download]').count())
 await page.locator('#reader').scrollIntoViewIfNeeded()
 await page.locator('#reader .pages canvas').first().waitFor()
 }
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),width+' '+path)
 assert.equal(await page.locator('main .relationships').count(),0)
 assert.ok(await page.locator('main').evaluate(el=>!(/temsili görsel|temsili mühendislik görseli|↗/i.test(el.textContent))))
 for(const img of await page.locator('main img.media-feature, main img.media-cover').all()){
  await img.scrollIntoViewIfNeeded()
  await img.evaluate(el=>el.decode())
  assert.ok(await img.evaluate(el=>el.naturalWidth>0&&el.naturalHeight>0))
 }
 await page.screenshot({path:'test-results/atlas/'+width+'-'+path.replaceAll('/','-')+'.png'})
 }
 await page.close()
 }
 }finally{await browser.close()}
})