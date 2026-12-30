import {redirect,notFound} from 'next/navigation'
import {isLocale} from '@/lib/i18n'
import {published} from '@/lib/atlas/db'
export async function legacy(params:Promise<{locale:string,slug?:string}>,section:string){
 const {locale,slug}=await params
 if(!isLocale(locale))notFound()
 const prefix='/'+locale+'/'
 if(!slug)redirect(prefix+section)
 const rows=await published()
 if(section==='takimlar'&&rows.some(e=>e.kind==='birimler'&&e.id===slug))redirect(prefix+'birimler/'+slug)
 if(section==='projeler'){
  const key=({"hydronom":"hydronom","hydrocard":"hydrocard","hydrochip":"hydrochip","hydronom-ai":"hydronom-ai","core-runtime":"runtime","hydro-sdk":"hydronom-sdk","ground-station":"hydronom-ops","ops-screens":"hydronom-ops","gateway":"hydrolink","telemetry-protocol":"hydrolink"} as Record<string,string>)[slug]
  if(key)redirect(prefix+'teknolojiler/'+key)
  if(['arazi-robotu','rover'].includes(slug))redirect(prefix+'projeler/arazi')
  if(!rows.some(e=>e.kind==='projeler'&&e.id===slug))redirect(prefix+'kayitlar/'+encodeURIComponent(slug))
 }
 redirect(prefix+section+'/'+encodeURIComponent(slug))
}
