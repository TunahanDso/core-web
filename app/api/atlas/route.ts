import {sections} from '@/lib/atlas/render.mjs'
import {getAdminIdentity} from '@/lib/cms/auth'
import {DB,MEDIA,ensure,initial} from '@/lib/atlas/db'
const reply=(data:unknown,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}})
export async function GET(){
 const user=await getAdminIdentity()
 if(!user.authenticated||!user.email)return reply({},403)
 await ensure()
 const versions=(await DB.prepare('SELECT * FROM atlas_versions ORDER BY seq DESC').all()).results
 const mail=(await DB.prepare('SELECT * FROM atlas_mail ORDER BY id DESC LIMIT 200').all()).results
 return reply({initial,versions:versions??[],mail:mail??[]})
}
export async function POST(req:Request){
 const user=await getAdminIdentity()
 if(!user.authenticated||!user.email||req.headers.get('Origin')!==new URL(req.url).origin||req.headers.get('X-Atlas')!=='edit')return reply({},403)
 await ensure()
 const type=req.headers.get('content-type')||''
 if(type!=='application/json'){
 const ext=({'application/pdf':'pdf','image/webp':'webp','image/jpeg':'jpg','image/png':'png'} as Record<string,string>)[type]
 const length=Number(req.headers.get('content-length'))
 if(!ext||!length||length>32000000)return reply({},413)
 const bytes=new Uint8Array(await req.arrayBuffer())
 const prefix={pdf:[37,80,68,70,45],jpg:[255,216,255],webp:[82,73,70,70],png:[137,80,78,71,13,10,26,10]}[ext]
 if(!prefix?.every((v,i)=>bytes[i]===v)||bytes.length!==length||(ext==='webp'&&String.fromCharCode(...bytes.slice(8,12))!=='WEBP'))return reply({},415)
 const key=crypto.randomUUID()+'.'+ext
 await MEDIA.put('atlas/'+key,bytes,{httpMetadata:{contentType:type}})
 return reply({url:'/api/atlas/file/'+key})
 }
 if(Number(req.headers.get('content-length')||0)>160000)return reply({},413)
 const {entry:e,phase}=(await req.json().catch(()=>null)??{}) as {entry:Record<string,string|number>,phase:string}
 if(!e||!['draft','review','ready','published','archived'].includes(phase)||!e.title||!e.tr||!e.en||![e.kind,e.id].every(v=>typeof v==='string'&&/^[a-z0-9-]{1,80}$/.test(v))||Object.values(e).some(v=>!['string','number'].includes(typeof v))||JSON.stringify(e).length>40000)return reply({},400)
 if(!Object.hasOwn(sections,e.kind)||Object.entries(e).some(([key,v])=>typeof v!=='string'&&!['number','width','height','bytes','index','year'].includes(key)))return reply({},400)
 const original=initial.find(row=>row.id===e.id)
 const previous=await DB.prepare("SELECT json_extract(payload,'$.kind') AS kind FROM atlas_versions WHERE slug=? ORDER BY seq DESC LIMIT 1").bind(e.id).first<string>('kind')
 if((original&&original.kind!==e.kind)||(previous&&previous!==e.kind))return reply({},409)
 if(e.kind==='envanter'&&!['need','owned','loan','lab'].includes(String(e.ownership)))return reply({},422)
 if(e.img&&!/^(?:[a-z0-9-]+|\/api\/atlas\/file\/[a-f0-9-]{36}\.(?:png|jpg|webp))$/.test(String(e.img)))return reply({},422)
 if(e.kind!=='dergiler'&&e.pdf)return reply({},422)
 if(e.kind==='dergiler'&&(!/^[1-9]\d{0,4}$/.test(String(e.number))||!/^[1-9]\d{0,4}$/.test(String(e.pages))||!e.img||!/^\/(core\/\d+|api\/atlas\/file\/[a-f0-9-]+)\.pdf$/.test(String(e.pdf))))return reply({},422)
 await DB.prepare('INSERT INTO atlas_versions(slug,phase,payload,actor) VALUES(?,?,?,?)').bind(e.id,phase,JSON.stringify(e),user.email).run()
 return reply({ok:true})
}