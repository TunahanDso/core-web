import {legacy} from '@/lib/atlas/legacy'
export const dynamic='force-dynamic'
export default function Page({params}:{params:Promise<{locale:string}>}){return legacy(params,'hakkimizda')}
