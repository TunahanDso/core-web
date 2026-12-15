import {published} from '@/lib/atlas/db'
import {sections} from '@/lib/atlas/render.mjs'
export const dynamic='force-dynamic'
export default async function sitemap(){
 const paths=['',...Object.keys(sections),'join',...(await published()).map(e=>e.kind+'/'+e.id)]
 return ['tr','en'].flatMap(l=>paths.map(p=>({url:'https://ytucore.com/'+l+(p?'/'+p:'')})))
}