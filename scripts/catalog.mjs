import {writeFileSync,mkdirSync} from 'node:fs'
import {collectionGroups,collectionIds,collectionCodeOf,studies} from '../src/catalog.js'
import {studyCopy} from '../src/content.js'
import {setLanguage,t} from '../src/i18n.js'

setLanguage('en')
const lines=['# Project sources','']
for(const group of collectionGroups){
  lines.push('## '+t(group.title),'', '| Project | Sources |','| --- | --- |')
  for(const id of group.ids){
    const links=studies[id].links.map(([name,url])=>`[${name.replaceAll('|','–')}](${url.replaceAll('(','%28').replaceAll(')','%29')})`).join(' · ')
    lines.push(`| ${collectionCodeOf(id)} · ${studyCopy(id).name} | ${links} |`)
  }
  lines.push('')
}
mkdirSync('docs',{recursive:true})
writeFileSync('docs/Projekte.md',lines.join('\n').trimEnd()+'\n')
console.log(`${collectionIds.length} project sources`)
