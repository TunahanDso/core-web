import {env,type D1Database,type R2Bucket} from 'cloudflare:workers'
import seed from './catalog.json'
export type Entry=Record<string,string|number>
export const {DB,MEDIA}=env as unknown as {DB:D1Database,MEDIA:R2Bucket}
export const initial=seed as unknown as Entry[]
export const setup=[
 'CREATE TABLE IF NOT EXISTS atlas_versions (seq INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT NOT NULL, phase TEXT NOT NULL, payload TEXT NOT NULL, actor TEXT NOT NULL, created TEXT DEFAULT CURRENT_TIMESTAMP)',
 'CREATE INDEX IF NOT EXISTS atlas_history ON atlas_versions(slug,phase,seq)',
 'CREATE TABLE IF NOT EXISTS atlas_mail (id INTEGER PRIMARY KEY, data TEXT NOT NULL, created TEXT DEFAULT CURRENT_TIMESTAMP)',
 'CREATE TABLE IF NOT EXISTS atlas_limit (k TEXT PRIMARY KEY,n INTEGER,expires INTEGER)'
]
export async function ensure(){await DB.prepare(setup[0]).run();await DB.batch(setup.slice(1).map(sql=>DB.prepare(sql)))}
export async function published(){
 const map=new Map(initial.map(e=>[e.id,e]))
 if(!DB)return initial
 try{
 const rows=await DB.prepare("SELECT slug,phase,payload FROM atlas_versions WHERE seq IN (SELECT MAX(seq) FROM atlas_versions WHERE phase IN ('published','archived') GROUP BY slug)").all<{slug:string,phase:string,payload:string}>()
 for(const r of rows.results??[])if(r.phase==='archived')map.delete(r.slug);else map.set(r.slug,JSON.parse(r.payload))
 }catch(error){if(!String(error).includes('no such table: atlas_versions'))throw error}
 return Array.from(map.values())
}