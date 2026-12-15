import type {Entry} from './db'
export function render(rows:Entry[],lang:string,kind?:string,slug?:string):{title:string,description:string,image:string,html:string}|null
export const sections:Record<string,string>