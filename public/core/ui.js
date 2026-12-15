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
let pref=localStorage.getItem('core-tone')||'system'
function apply(){
 root.dataset.theme=pref==='system'?(system.matches?'dark':'light'):pref
 $('#tone').title=pref
 $('#tone').textContent={light:'☀',dark:'☾',system:'◐'}[pref]
}
apply();system.onchange=apply
$('#tone').onclick=()=>{pref={system:system.matches?'light':'dark',light:system.matches?'system':'dark',dark:system.matches?'light':'system'}[pref];localStorage.setItem('core-tone',pref);apply()}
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
 const obs=new IntersectionObserver(entries=>{if(entries[0].isIntersecting){obs.disconnect();import('/core/read.mjs').then(m=>m.start($('#reader'),tr)).catch(()=>$('#reader').prepend(tr?'Okuyucu açılamadı. ':'Could not open reader. '))}})
 obs.observe($('#reader'))
}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot()
})()