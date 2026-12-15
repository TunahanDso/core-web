import {MEDIA,published} from '@/lib/atlas/db'
import {getAdminIdentity} from '@/lib/cms/auth'
export async function GET(req:Request,{params}:{params:Promise<{key:string}>}){
 const {key}=await params
 if(!/^[0-9a-f-]{36}\.(pdf|png|webp|jpg)$/.test(key))return new Response(null,{status:404})
 const path='/api/atlas/file/'+key
 if(!(await published()).some(e=>e.img===path||e.pdf===path)&&!(await getAdminIdentity()).authenticated)return new Response(null,{status:404})
 type Ranged=NonNullable<Awaited<ReturnType<typeof MEDIA.get>>> & {range?:{offset?:number,length?:number}}
 const bucket=MEDIA as unknown as {get(key:string,options:{range:Headers}):Promise<Ranged|null>}
 const f=await bucket.get('atlas/'+key,{range:req.headers})
 if(!f)return new Response(null,{status:404})
 const h=new Headers({'Cache-Control':'private,no-store','Content-Security-Policy':"default-src 'none'; sandbox",'X-Content-Type-Options':'nosniff','Accept-Ranges':'bytes','Content-Type':f.httpMetadata?.contentType||'application/octet-stream'})
 const r=f.range
 if(r&&'offset' in r&&typeof r.offset==='number'&&typeof r.length==='number')h.set('Content-Range','bytes '+r.offset+'-'+(r.offset+r.length-1)+'/'+f.size)
 return new Response(f.body,{headers:h,status:h.has('Content-Range')?206:200})
}