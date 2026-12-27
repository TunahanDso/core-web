(()=>{
function boot(){
const root=document.querySelector('#atlas')
if(!root||root.dataset.ready)return
root.dataset.ready='yes'
const tr=root.lang==='tr', $=s=>root.querySelector(s),params=new URLSearchParams(location.search)
const menu=$('.mast details')
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;menu.querySelector('summary').focus()}})
document.addEventListener('click',e=>{if(!menu.contains(e.target))menu.open=false})
const system=matchMedia('(prefers-color-scheme: dark)')
let pref='system';try{pref=localStorage.getItem('core-tone')||'system'}catch{};
if(!['system','light','dark'].includes(pref))pref='system'
function apply(){
 root.dataset.theme=pref==='system'?(system.matches?'dark':'light'):pref
 $('#tone').title=pref
 $('#tone').textContent={light:'☀',dark:'☾',system:'◐'}[pref]
}
apply();system.onchange=apply
$('#tone').onclick=()=>{pref={system:system.matches?'light':'dark',light:system.matches?'system':'dark',dark:system.matches?'light':'system'}[pref];try{localStorage.setItem('core-tone',pref)}catch{};apply()}
const search=$('#hr-search')
if(search){
 const input=search.querySelector('input'), output=search.querySelector('output')
 const fold=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ı','i')
 const groups=[...root.querySelectorAll('.hr-group')].map(group=>[group,
  [...group.querySelectorAll('details')].map(el=>[el,fold(el.querySelector('summary').textContent)])])
 function filterTasks(){
  let count=0
  const query=fold(input.value.trim())
  for(const [group,items] of groups){
   let found=0
   for(const [el,title] of items){
    el.hidden=!title.includes(query)
    if(!el.hidden)found++
   }
   group.hidden=!found
   count+=found
  }
  output.textContent=count+(tr?' görev':' tasks')
 }
 function openTask(){
  if(!/^#(hyd-[A-Z0-9-]+|tasks-(R[1-7]|HIL))$/.test(location.hash))return
  const target=document.getElementById(location.hash.slice(1))
  if(!target)return
  input.value=''
  filterTasks()
  if(target.tagName==='DETAILS')target.open=true
  target.scrollIntoView({block:'start'})
 }
 search.hidden=false
 input.addEventListener('input',filterTasks)
 window.addEventListener('hashchange',openTask)
 root.addEventListener('click',event=>{
  if(event.target.closest('a')?.getAttribute('href')===location.hash)openTask()
 })
 filterTasks()
 openTask()
}
const filter=$('.filter')
if(filter){
 const cards=filter.nextElementSibling
 filter.oninput=()=>{
 let n=0
 for(const el of cards.children){
 el.hidden=!el.textContent.toLocaleLowerCase(root.lang).includes(filter.querySelector('input').value.toLocaleLowerCase(root.lang))||[...filter.querySelectorAll('select')].some(s=>s.value&&!s.value.split(' ').includes(el.dataset.key))
 if(!el.hidden)n++
 }
 filter.querySelector('output').textContent=n+(tr?' sonuç':' results')
 }
 if($('#order'))$('#order').onclick=()=>cards.append(...[...cards.children].reverse())
}
if($('#flow'))$('#flow').oninput=e=>{
 const v=2-Number(e.target.value)
 $('#speed').textContent=(tr?'Suya göre hız ':'Water-relative speed ')+v.toFixed(1)+' m/s'
 $('progress').value=v
}
const f=$('#cooperate')
if(f){
 for(const k of ['project','product'])if(params.get(k))f.elements[k].value=params.get(k)
 if(params.has('product'))f.elements.type.selectedIndex=1
 f.onsubmit=async e=>{
 e.preventDefault(); f.querySelector('button').disabled=true
 try{
 const res=await fetch('/api/atlas/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(f)))})
 if(res.status!==201)throw Error()
 f.reset();$('output').textContent=tr?'Başvuru kaydedildi.':'Request saved.'
 }catch{$('output').textContent=tr?'Kaydedilemedi. Bilgileri kontrol edip daha sonra tekrar deneyin.':'Unable to save. Check your details and try again later.'}
 finally{f.querySelector('button').disabled=false}
 }
}
if($('#share'))$('#share').onclick=async e=>{try{await navigator.clipboard.writeText(location.href);e.target.textContent=tr?'Kopyalandı':'Copied'}catch{prompt('URL',location.href)}}
if($('#reader')){
 const reader=$('#reader'), status=reader.querySelector('[role=status]');
 let pending=false;
 async function openReader(){
  if(pending||reader.dataset.state==='ready')return;
  pending=true;reader.dataset.state='loading';
  if(status)status.textContent=tr?'PDF yükleniyor…':'Loading PDF…';
  try{const m=await import('/core/read.mjs?v=editorial-73');await m.start(reader,tr);reader.dataset.state='ready'}
  catch(error){console.error('PDF reader',error);reader.dataset.state='error';if(status)status.textContent=tr?'Okuyucu yüklenemedi. Tekrar deneyin veya PDF’yi tarayıcıda açın.':'Reader could not load. Retry or open the PDF in your browser.';reader.querySelectorAll('.tools,.thumbs,.pages').forEach(e=>e.remove())}
  finally{pending=false}
 }
 reader.querySelector('#reader-start')?.addEventListener('click',openReader);
 if(location.hash==='#reader')openReader();
 window.addEventListener('hashchange',()=>{if(location.hash==='#reader')openReader()});
 if('IntersectionObserver' in window){const obs=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){obs.disconnect();openReader()}});obs.observe(reader)}else openReader();
}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot()
})()