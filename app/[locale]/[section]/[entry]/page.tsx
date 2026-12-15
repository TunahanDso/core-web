import {notFound,redirect} from 'next/navigation'
import {cache} from 'react'
import {isLocale} from '@/lib/i18n'
import {publicCatalog} from '@/lib/atlas/public-catalog'
import {render} from '@/lib/atlas/render.mjs'
import '@/lib/atlas/atlas.css'
export const dynamic='force-dynamic'
type Props={params:Promise<{locale:string,section?:string,entry?:string}>}
const catalog=cache(publicCatalog)
async function view({params}:Props){
 const {locale,section='',entry=''}=await params
 if(!isLocale(locale))notFound()
 if(section==='arsiv')redirect('/'+locale+'/dergiler')
 if(section==='projeler'&&['arazi-robotu','rover'].includes(entry))redirect('/'+locale+'/projeler/arazi')
 const rows=await catalog(section==='kayitlar')
 if(section==='kayitlar'&&entry){const canonical=rows.find(e=>e.kind==='teknolojiler'&&e.id===entry)||rows.find(e=>e.kind==='projeler'&&e.id===entry);if(canonical)redirect('/'+locale+'/'+canonical.kind+'/'+canonical.id)}
 const page=render(rows,locale,section,entry)
 if(!page)notFound()
 return {...page,path:[section,entry].filter(Boolean).join('/'),locale}
}
export async function generateMetadata(props:Props){
 const {path,title,description,image,locale}=await view(props)
 const link=(l:string)=>'https://ytucore.com/'+l+(path?'/'+path:'')
 return {title:title+' · YTÜ CORE',description,alternates:{canonical:link(locale),languages:{tr:link('tr'),en:link('en')}},openGraph:{title,description,url:link(locale),images:['https://ytucore.com'+(image.startsWith('/api/')?image:'/core/'+image+'.webp')]}}
}
export default async function Page(props:Props){
 const {html}=await view(props)
 return <><div dangerouslySetInnerHTML={{__html:html}}/><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({'@context':'https://schema.org','@type':'Organization',name:'YTÜ CORE',url:'https://ytucore.com'})}}/><script src="/core/ui.js?v=compat74" async/></>
}