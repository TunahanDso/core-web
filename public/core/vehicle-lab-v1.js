(()=>{
 const root=document.getElementById('workbook')
 if(!root||root.dataset.bound)return
 root.dataset.bound='1'
 const $=s=>root.querySelector(s), all=s=>Array.from(root.querySelectorAll(s))
 const tr=root.closest('#atlas').lang==='tr'
 const num=n=>n.toFixed(2).replace('.',tr?',':'.')
 const b=$('#vb-b'), f=$('#vb-f')
 function draw(){
  const cm=Number(b.value), force=Number(f.value), y=137+cm*1.8
  $('#vb-dim').textContent=$('#vb-bv').textContent=cm+' cm'
  $('#vb-fv').textContent=force+' N'
  $('#vb-star').setAttribute('transform','translate(0 '+y+')')
  $('#vb-port').setAttribute('transform','translate(0 '+(274-y)+')')
  $('#vb-dim').setAttribute('y',y+27)
  $('#vb-arm').setAttribute('d','M21 137V'+y)
  $('#vb-arrow').setAttribute('d',force?'M101 0h'+(6*force)+'l-7 -6v12l7 -6':'')
  $('#vb-torque').textContent=num(cm*force/100)+' N·m'
  $('#vb-formula').textContent='τ = '+num(cm/100)+' m × '+force+' N'
 }
 b.oninput=f.oninput=draw
 all('[data-arm]').forEach(a=>a.onclick=()=>{b.value=a.dataset.arm;draw()})
 $('[data-reset]').onclick=()=>{b.value=30;f.value=20;draw()}
 draw()
 const runs=all('.vb-run'),options=all('[data-run]')
 options.forEach((a,i)=>a.onclick=()=>{
  const opened=runs.some(r=>!r.hidden&&r.querySelector('details').open)
  options.forEach((el,j)=>{el.setAttribute('aria-pressed',String(i===j));runs[j].hidden=i!==j;runs[j].querySelector('details').open=i===j&&opened})
 })
 const project=$('#vb-project'),notes=all('textarea'),checks=all('.vb-tick input'),status=$('#vb-status')
 const key='core-vehicle-workbook-v1'
 function warn(){status.textContent=tr?'Tarayıcı kaydı kullanılamıyor. Ayrılmadan önce notları indirin.':'Storage unavailable. Export your notes before leaving.'}
 function count(){
  const n=checks.filter(c=>c.checked).length
  $('#vb-count').textContent=n+' / 9'
  $('#vb-progress').value=n
  checks.forEach(c=>c.closest('details').classList.toggle('vb-done',c.checked))
 }
 function save(){
  count()
  try{
   localStorage.setItem(key,JSON.stringify({project:project.value,notes:notes.map(n=>n.value),checks:checks.map(c=>c.checked)}))
   status.textContent=tr?'Bu tarayıcıya kaydedildi.':'Saved in this browser.'
  }catch{warn()}
 }
 try{
  const s=JSON.parse(localStorage.getItem(key)||'{}')
  project.value=s.project||''
  notes.forEach((a,i)=>{a.value=s.notes?.[i]||'';checks[i].checked=s.checks?.[i]===true})
 }catch{warn()}
 count()
 ;[project,...notes,...checks].forEach(e=>e.addEventListener('input',save))
 $('#vb-export').onclick=()=>{
  const lines=['YTÜ CORE • '+$('h1').textContent,project.value,$('#vb-count').textContent+(tr?' incelendi':' reviewed'),tr?'Saha onayı değildir.':'Not a field authorisation.']
  all('.vb-step').forEach((d,i)=>lines.push('',(checks[i].checked?'[x] ':'[ ] ')+d.querySelector('summary').innerText.replace(/\n/g,' '),notes[i].value))
  const a=document.createElement('a')
  a.download='YTU-CORE-'+(project.value.replace(/[^a-zA-Z0-9_-]+/g,'-').slice(0,50)||'notes')+'.txt'
  a.href=URL.createObjectURL(new Blob(['\uFEFF'+lines.join('\r\n')],{type:'text/plain;charset=utf-8'}))
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }
 $('#vb-clear').onclick=()=>{
  if(!confirm(tr?'Bu tarayıcıdaki proje adı, dokuz not ve işaretler silinsin mi?':'Remove the project name, nine notes and ticks from this browser?'))return
  project.value='';notes.forEach(e=>e.value='');checks.forEach(e=>e.checked=false);count()
  try{localStorage.removeItem(key);status.textContent=tr?'Notlar temizlendi.':'Notes cleared.'}catch{warn()}
 }
})()
