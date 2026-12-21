import {studyCopy} from './content.js'
import {tracks} from './model.js'
import {chapters,studies,chapterFor,studyIds,methodOf,numberOf,collectionGroupOf,collectionCodeOf} from './catalog.js'

const normal=s=>s.toLocaleLowerCase('de').replaceAll('ß','ss')
  .replaceAll('ä','ae').replaceAll('ö','oe').replaceAll('ü','ue')
  .normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim()

function matchYear(c,q) {
  if(!/^\d{4}$/.test(q))return false
  const years=c.years.split('–')
  return years.length===2 && q>=years[0]&&q<=years[1]
}

export function searchStudies(input,type=''){
  const words=normal(input).split(/\s+/)
  return studyIds.filter(id=>{
    const project=studies[id],c=chapterFor(id)
    if(type==='routes'?!tracks[id]:type&&project.basis!==type)return false
    const haystack=normal([c.title,c.years,collectionGroupOf(id).title,project.title,project.author,project.year,project.place,...Object.values(studyCopy(id)),methodOf(id).title,...(project.variants??[])].join(' '))
    return words.every(q=>{
      if(/^\d{1,2}$/.test(q))return Number(q)===c.id
      if(/^\d{1,2}[a-z]$/.test(q))return numberOf(id)===q.padStart(3,'0')
      if(/^[hiwov]\d{1,2}$/.test(q))return normal(collectionCodeOf(id))===q
      return haystack.includes(q)||matchYear(c,q)
    })
  })
}
export function search(input){
  const found=new Set(searchStudies(input).map(id=>chapterFor(id).id))
  return chapters.filter(c=>found.has(c.id))
}
