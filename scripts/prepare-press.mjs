import {readFileSync, writeFileSync,copyFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
const issue=Buffer.concat(['a','b'].map(x=>readFileSync('press/05.'+x)))
if(createHash('sha256').update(issue).digest('hex')!=='a7912041908298a77bf456480c30c333fe65a3f12671b1a7976a740da0bf483a')throw Error('Invalid issue 05')
writeFileSync('public/core/5.pdf',issue)
for(const name of ['pdf.min.mjs','pdf.worker.min.mjs'])copyFileSync('node_modules/pdfjs-dist/build/'+name,'public/core/'+name)
copyFileSync('node_modules/pdfjs-dist/LICENSE','public/core/pdfjs-license.txt')
// Public build identity: only the source commit, never deployment secrets.
let commit=process.env.WORKERS_CI_COMMIT_SHA||process.env.GITHUB_SHA||''
if(!/^[a-f0-9]{40}$/i.test(commit)){
 try{commit=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim()}catch{commit=''}
}
if(process.env.WORKERS_CI&&!/^[a-f0-9]{40}$/i.test(commit))throw Error('Missing Workers Builds commit identity')
writeFileSync('public/core/release.json',JSON.stringify({commit:commit||'local',edition:'editorial-atlas'})+'\n')
