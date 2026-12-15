import {published,type Entry} from './db'
import {listPublicProjects} from '@/lib/cms/public-projects'
export async function publicCatalog(includeRecords=false):Promise<Entry[]>{
 const rows=await published()
 if(!includeRecords)return rows
 // Preserve older CMS project records without reintroducing the old public shell.
 const [tr,en]=await Promise.all([listPublicProjects('tr'),listPublicProjects('en')])
 return [...rows,...tr.map(p=>({id:p.slug,kind:'kayitlar',title:p.name,titleEn:en.find(x=>x.slug===p.slug)?.name||p.name,tr:p.description,en:en.find(x=>x.slug===p.slug)?.description||p.description,category:p.category,body:p.owner,english:p.owner,recordStatus:p.status}))]
}
