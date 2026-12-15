import {test} from 'node:test'
import {DatabaseSync} from 'node:sqlite'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import path from 'node:path'

test('Access boundary, upload validation, revisions and partnership submissions with local bindings',async()=>{
 const sql=new DatabaseSync(':memory:')
 const DB={batch:async list=>list.map(x=>x.run()),prepare:q=>{
 const stmt=sql.prepare(q)
 let args=[]
 return {bind(...values){args=values;return this},run:()=>stmt.run(...args),first:key=>stmt.get(...args)?.[key],all:()=>({results:stmt.all(...args)})}
 }}
 const files=new Map()
 globalThis.atlasTest={DB,MEDIA:{put:(key,data)=>files.set(key,data)},user:{authenticated:false}}
 try{
 const result=await build({stdin:{contents:"export * as edit from './app/api/atlas/route.ts'; export * as contact from './app/api/atlas/contact/route.ts'; export {published} from './lib/atlas/db.ts'",resolveDir:process.cwd()},bundle:true,write:false,format:'esm',platform:'node',plugins:[{name:'bindings',setup(b){
 b.onResolve({filter:/^(cloudflare:workers|@\/lib\/cms\/auth)$/},a=>({path:a.path,namespace:'test'}))
 b.onResolve({filter:/^@\/lib\/atlas/},a=>({path:path.resolve(a.path.slice(2)+(a.path.endsWith('/db')?'.ts':''))}))
 b.onLoad({filter:/.*/,namespace:'test'},()=>({contents:'export const env=globalThis.atlasTest;export const getAdminIdentity=()=>env.user'}))
 }}]})
 const {edit,contact,published}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].contents).toString('base64'))
 const send=(handler,data,type='application/json',origin='https://localhost')=>{
 const body=typeof data==='string'?data:JSON.stringify(data)
 return handler.POST(new Request('https://localhost/',{method:'POST',headers:{origin,'X-Atlas':'edit','content-length':String(Buffer.byteLength(body)),'content-type':type},body}))
 }
 assert.equal((await edit.GET()).status,403)
 assert.equal((await send(edit,{})).status,403)
 globalThis.atlasTest.user={authenticated:true,email:'editor@example.org'}
 assert.equal((await send(edit,{},'application/json','https://other.example')).status,403)
 assert.equal((await send(edit,'invalid','application/pdf')).status,415)
 const pdf=(await (await send(edit,'%PDF-1.7','application/pdf')).json()).url
 assert.equal(files.size,1)
 const entry={kind:'dergiler',id:'test',number:99,pages:'1',tr:'Özet',en:'Brief',title:'Test',img:'cover1',pdf}
 for(const phase of ['draft','published','archived']){
 assert.equal((await send(edit,{entry,phase})).status,200)
 assert.equal((await published()).some(r=>r.id==='test'),phase==='published')
 }
 const form={name:'Visitor',email:'person@example.org',message:'Test application',company:'',type:'Lab',product:'os1',project:'arazi',website:''}
 assert.equal((await send(contact,{...form,website:'spam'})).status,400)
 for(let i=0;i<5;i++)assert.equal((await send(contact,form)).status,i===4?429:201)
 assert.equal((await (await edit.GET()).json()).mail.length,4)
 }finally{sql.close();delete globalThis.atlasTest}
})