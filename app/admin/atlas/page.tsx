import {requireAdminIdentity} from '@/lib/cms/auth'
import '@/lib/atlas/atlas.css'
export const dynamic='force-dynamic'
export default async function Page(){
 await requireAdminIdentity()
 return <div id="atlas"><section><a href="/admin">← Yönetim</a><h1>Yayın merkezi</h1><div id="desk">Yükleniyor…</div></section><script async src="/core/desk.js"/></div>
}