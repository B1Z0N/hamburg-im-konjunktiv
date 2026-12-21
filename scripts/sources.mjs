import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {mkdir,writeFile} from 'node:fs/promises'
import {studyIds,studies,book,numberOf} from '../src/catalog.js'
import {geodata} from '../src/credits.js'

const run=promisify(execFile)
const reports=new Map()
function track(n,url){
  const u=new URL(url)
  if(u.protocol!=='https:')throw Error('Unerwartetes Protokoll')
  u.hash=''
  if(!reports.has(u.href))reports.set(u.href,{url:u.href,chapters:[]})
  const entry=reports.get(u.href)
  if(!entry.chapters.includes(n))entry.chapters.push(n)
}
for(const id of studyIds)for(const [,url] of studies[id].links)track(numberOf(id),url)
for(const [,url] of geodata)track('LGV',url)
track('DNB',book)
track('Verlag','https://www.dugverlag.de/produkt.php?full=yes&isbn=3-96060-705-9')
const queue=[...reports.values()]
async function audit(){
  while(queue.length){
    const row=queue.shift()
    // Only the published reference list is checked. No credentials or page contents.
    const options=['--silent','--show-error','--location','--head','--max-time','17','--max-redirs','5','--output','/dev/null','--write-out','%{http_code} %{content_type}','--',row.url]
    try{row.head=(await run('curl',options)).stdout.trim()}
    catch(err){row.head='Fehler '+err.code}
    if(!row.head.startsWith('2'))console.log(row.chapters.join(', '),row.head,row.url)
  }
}
await Promise.all([audit(),audit(),audit()])
await mkdir('.cache',{recursive:true})
const rows=[...reports.values()]
await writeFile('.cache/links.json',JSON.stringify(rows,null,2))
console.log(rows.filter(r=>r.head.startsWith('2')).length+' / '+rows.length+' HEAD-Anfragen erfolgreich')
