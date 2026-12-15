import {getDocument,GlobalWorkerOptions,Util} from './pdf.min.mjs?v=compat74'
GlobalWorkerOptions.workerSrc='/core/pdf.worker.min.mjs?v=compat74'
export async function start(root,tr){
 const src=root.dataset.source, doc=await getDocument({url:src,isEvalSupported:false,enableXfa:false,useWasm:false}).promise
 const T=(a,b)=>tr?a:b, key='read:'+src, max=doc.numPages
 let saved=1;try{saved=localStorage.getItem(key)||1}catch{}
 let num=Number(new URLSearchParams(location.search).get('p')||saved||1), zoom=1, fit=false, spread=false, ticket=0, term=''
 function make(tag,parent,cls=''){const el=document.createElement(tag);el.className=cls;parent.append(el);return el}
 const bar=make('div',root,'tools'), thumbs=make('div',root,'thumbs'), pages=make('div',root,'pages')
 function button(t,fn,parent=bar){const b=make('button',parent);b.textContent=t;b.onclick=fn;return b}
 const count=()=>spread&&root.clientWidth>720?2:1
 button('←',()=>show(num-count())).ariaLabel=T('Önceki','Previous')
 const input=make('input',bar);input.type='number';input.min=1;input.max=max;input.ariaLabel=T('Sayfa','Page');input.onchange=()=>show(+input.value)
 bar.append(' / '+max+' ')
 button('→',()=>show(num+count())).ariaLabel=T('Sonraki','Next')
 button('−',()=>{zoom=Math.max(.5,zoom-.25);show(num)})
 button('+',()=>{zoom=Math.min(3,zoom+.25);show(num)})
 button(T('Sığdır','Fit'),()=>{fit=true;zoom=1;show(num)})
 button(T('Genişlik','Width'),()=>{fit=false;zoom=1;show(num)})
 button('1 / 2',()=>{spread=!spread;show(num)})
 button('⛶',()=>document.fullscreenElement?document.exitFullscreen():root.requestFullscreen()).ariaLabel=T('Tam ekran','Fullscreen')
 thumbs.hidden=true
 button('▦',async()=>{thumbs.hidden=!thumbs.hidden
 if(thumbs.children.length)return
 for(let i=1;i<=max;i++){
 const p=await doc.getPage(i),v=p.getViewport({scale:90/p.getViewport({scale:1}).width}),b=button(i,()=>show(i),thumbs),c=make('canvas',b)
 c.width=v.width;c.height=v.height;await p.render({canvasContext:c.getContext('2d'),viewport:v}).promise
 }}).ariaLabel=T('Küçük sayfalar','Thumbnails')
 const search=make('input',bar),note=make('span',bar)
 search.type='search';search.placeholder=T('Metin ara','Find text');search.ariaLabel=search.placeholder
 const lower=s=>s.toLocaleLowerCase('tr')
 const find=async()=>{const q=lower(search.value.trim());const start=q===term?1:0;term=q;if(!q)return show(num)
 note.textContent='…'
 for(let k=start;k<max+start;k++){
 const i=(num+k-1)%max+1,txt=await (await doc.getPage(i)).getTextContent()
 if(lower(txt.items.map(x=>x.str).join(' ')).includes(q)){note.textContent='';return show(i)}
 }note.textContent=T('Bulunamadı','No matches')}
 button(T('Bul','Find'),find);search.onkeydown=e=>{if(e.key==='Enter')find()}
 async function show(n){
 num=Math.min(max,Math.max(1,Math.round(n)||1));input.value=num;try{localStorage.setItem(key,num)}catch{}
 const id=++ticket,frag=document.createDocumentFragment()
 for(let i=num;i<=Math.min(max,num+count()-1);i++){
 const p=await doc.getPage(i),base=p.getViewport({scale:1}),scale=zoom*Math.min((Math.max(240,root.clientWidth-36))/count()/base.width,fit?innerHeight*.69/base.height:1e5)
 const view=p.getViewport({scale}),sheet=make('div',frag,'sheet'),c=make('canvas',sheet),ratio=Math.min(2,window.devicePixelRatio||1,2200/view.width,3000/view.height,Math.sqrt(5000000/(view.width*view.height)))
 c.width=view.width*ratio;c.height=view.height*ratio;c.style.width=view.width+'px';c.style.height=view.height+'px'
 await p.render({canvasContext:c.getContext('2d'),viewport:view,transform:[ratio,0,0,ratio,0,0]}).promise
 if(ticket!==id)return
 for(const t of (await p.getTextContent()).items){
 if(!t.str)continue
 const m=Util.transform(view.transform,t.transform),s=make('span',sheet),h=Math.hypot(m[2],m[3])
 s.textContent=t.str;Object.assign(s.style,{left:m[4]+'px',top:m[5]-h*.84+'px',fontSize:h+'px',fontFamily:'Arial'})
 const ctx=c.getContext('2d');ctx.font=h+'px Arial';s.style.transform='scaleX('+t.width*scale/(ctx.measureText(t.str).width||1)+')'
 if(term&&lower(t.str).includes(term))s.className='found'
 }
 for(const a of await p.getAnnotations()){
 if(a.subtype!=='Link')continue
 const [x,y,r,b]=view.convertToViewportRectangle(a.rect),link=make('a',sheet)
 if(/^https?:\/\//i.test(a.url||'')){link.href=a.url;link.target='_blank';link.rel='noopener noreferrer'}
 else if(a.dest){link.href='#reader';link.onclick=async e=>{e.preventDefault();let d=typeof a.dest==='string'?await doc.getDestination(a.dest):a.dest;if(d)show(1+await doc.getPageIndex(d[0]))}}
 link.ariaLabel=a.url||T('Sayfaya git','Go to page');Object.assign(link.style,{left:Math.min(x,r)+'px',top:Math.min(y,b)+'px',width:Math.abs(r-x)+'px',height:Math.abs(b-y)+'px'})
 }
 }
 if(ticket===id){pages.replaceChildren(frag);root.scrollTop=0}
 }
 let timer;window.addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(()=>show(num),200)})
 await show(num)
}