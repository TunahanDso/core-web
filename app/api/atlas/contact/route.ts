import {DB,ensure} from '@/lib/atlas/db'
export async function POST(req:Request){
 const fail=(status:number)=>Response.json({ok:false},{status})
 if(req.headers.get('origin')!==new URL(req.url).origin||req.headers.get('content-type')!=='application/json')return fail(403)
 if(Number(req.headers.get('content-length')||99999)>12000)return fail(413)
 const d=await req.json().catch(()=>null) as Record<string,string>|null
 if(!d||d.website||!['name','email','message','type','project','product','company'].every(k=>typeof d[k]==='string'&&d[k].length<=(k==='message'?3000:180))||!d.name.trim()||!d.type.trim()||d.message.trim().length<10||!/^\S+@[^\s@]+\.\w+$/.test(d.email))return fail(400)
 await ensure()
 const now=Math.floor(Date.now()/600000)
 const key=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(now+'|'+req.headers.get('cf-connecting-ip'))))).join('.')
 const count=await DB.prepare('INSERT INTO atlas_limit(k,n,expires) VALUES(?,1,?) ON CONFLICT(k) DO UPDATE SET n=n+1 RETURNING n').bind(key,now+1).first<number>('n')
 if(!count||count>4)return fail(429)
 await DB.batch([DB.prepare('DELETE FROM atlas_limit WHERE expires<=?').bind(now),DB.prepare('INSERT INTO atlas_mail(data) VALUES(?)').bind(JSON.stringify({name:d.name,email:d.email,company:d.company,message:d.message,type:d.type,project:d.project,product:d.product}))])
 return Response.json({ok:true}, {status:201})
}