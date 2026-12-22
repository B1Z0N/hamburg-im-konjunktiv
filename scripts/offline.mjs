import {readFileSync as read,readdirSync as directory,writeFileSync as write,mkdirSync} from 'node:fs'

const assets=directory('dist/assets')
const bundle=ext=>{
  const matches=assets.filter(f=>f.endsWith(ext))
  if(matches.length!==1)throw new Error('Das Offline-Modell braucht genau ein Bündel pro Dateityp. Gefunden für '+ext+' · '+matches.length)
  return read('dist/assets/'+matches[0],'utf8')
}
const uri=(file,mime)=>'data:'+mime+';base64,'+read('dist/'+file).toString('base64')
const css=bundle('.css').replace(/url\(\.\/(.+?\.woff2)\)/g,(_,name)=>'url('+uri('assets/'+name,'font/woff2')+')')
const licenses=['three','lucide','@fontsource-variable/manrope','@fontsource-variable/source-serif-4']
  .map(name=>name+'\n'+read('node_modules/'+name+'/LICENSE','utf8')).join('\n\n')
write('dist/LICENSES.txt',licenses)
write('dist/LICENSE.md',read('LICENSE.md','utf8'))
write('dist/THIRD_PARTY_NOTICES.md',read('THIRD_PARTY_NOTICES.md','utf8').replaceAll('(public/data/','(data/'))
mkdirSync('dist/docs',{recursive:true})
for(const name of ['Projekte.md','Geodaten.md']){
  const markdown=read('docs/'+name,'utf8')
    .replaceAll('../Hamburg.html','../index.html')
    .replaceAll('../README.md','../THIRD_PARTY_NOTICES.md')
    .replaceAll('../public/data/','../data/')
  write('dist/docs/'+name,markdown)
}
const files={}
for(const f of directory('dist/data')){
  const type=f.endsWith('.webp')?'image/webp':f.endsWith('.jpg')?'image/jpeg':f.endsWith('.json')?'application/json':'application/octet-stream'
  files[f]=uri('data/'+f,type)
}
function contentPolicy(offline){
  return `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'${offline?" 'unsafe-inline'":''}; connect-src 'self' data:; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; font-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'none'">`
}
const site=read('dist/index.html','utf8')
write('dist/index.html',site.replace('<head>','<head>'+contentPolicy(false)))
const html=site
  .replace('<head>','<head>'+contentPolicy(true))
  .replaceAll('./mark.svg',uri('mark.svg','image/svg+xml'))
  .replace(/<script type="module".+?<\/script>/,'')
  .replace(/<link rel="stylesheet".+?>/,()=>'<style>'+css+'</style>')
  .replace('</body>',()=>`<script type="text/plain" id="licenses">${licenses}</script>
    <script>window.localData=${JSON.stringify(files)}</script>
    <script type="module">${bundle('.js').replace(/<\/script/gi,'<\\/script')}</script></body>`)
write('Hamburg.html',html)
console.log('Hamburg.html · '+(Buffer.byteLength(html)/1e6).toFixed(1)+' MB · offline')

// Old local bookmarks now land in the atlas without loading a second UI.
const {stops,cityScenes}=await import('../guide/stops.js')
const redirects=Object.fromEntries([...stops,...cityScenes].map(s=>[s.no,s.hash]))
Object.assign(redirects,{verzeichnis:'#projekte',methode:'#methode',stadtbilder:'#stadtbilder'})
write('Stadtführer.html',`<!doctype html><html lang="de"><meta charset="utf-8">
<title>Hamburg im Konjunktiv</title><a href="Hamburg.html">Hamburg öffnen</a>
<script>const routes=new Map(Object.entries(${JSON.stringify(redirects)}))
location.replace('Hamburg.html'+(routes.get(location.hash.slice(1))||''))</script></html>`)
