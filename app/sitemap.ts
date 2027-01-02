import {published} from '@/lib/atlas/db'
import {sections} from '@/lib/atlas/render.mjs'
export const dynamic='force-dynamic'
export default async function sitemap(){
 const paths=['','arastirma/confluence','arastirma/blue-horizon','arastirma/arac-gelistirme-karnesi',...Object.keys(sections).filter(k=>k!=='arsiv'&&k!=='kayitlar'),...(await published()).filter(e=>e.kind!=='arsiv').map(e=>e.kind+'/'+e.id)]
 return ['tr','en'].flatMap(l=>paths.map(p=>({url:'https://ytucore.com/'+l+(p?'/'+p:'')})))
}
