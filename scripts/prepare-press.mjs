import {readFileSync, writeFileSync,copyFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const issue=Buffer.concat(['a','b'].map(x=>readFileSync('press/05.'+x)))
if(createHash('sha256').update(issue).digest('hex')!=='a833504750a7a7aa690b5959569a27e3d50fe64165a6b48a24c54dcd680a595c')throw Error('Invalid issue 05')
writeFileSync('public/core/5.pdf',issue)
for(const name of ['pdf.min.mjs','pdf.worker.min.mjs'])copyFileSync('node_modules/pdfjs-dist/build/'+name,'public/core/'+name)
copyFileSync('node_modules/pdfjs-dist/LICENSE','public/core/pdfjs-license.txt')