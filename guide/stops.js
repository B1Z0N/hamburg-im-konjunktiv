import {collectionIds,collectionGroupOf,collectionCodeOf,studies,titleOf,numberOf,chapterFor,methodOf} from '../src/catalog.js'
import {presetHash} from '../src/links.js'
import {tracks,presets} from '../src/model.js'

// Keep the camera and illumination identical within each image pair.
const viewpoints={39:1,2:1,3:1,9:1,13:1,19:1,29:1,30:1,31:2}
const evening=[5,8,11,15,16,19,21,24,27,31]
const night=[13,36]
export const stops=collectionIds.map(id=>{
  const project=studies[id]
  const chapter=chapterFor(id)
  const k=viewpoints[id]??0
  const time=evening.includes(id)?'-abend':night.includes(id)?'-nacht':''
  return {id,no:numberOf(id),chapter:chapter.id,topic:chapter.title,years:chapter.years,page:chapter.page,
    section:collectionGroupOf(id).title,code:collectionCodeOf(id),variants:project.variants,name:titleOf(id),basis:methodOf(id).title,year:project.year,
    author:project.variants?.[0]??project.author,place:project.place,description:project.text,notes:project.model,
    guide:project.guide,links:project.links,view:k,hash:presetHash(id,k)+time,
    compare:presetHash(id,k)+'-vergleich'+time,route:tracks[id]?.title,
    views:presets[id].map(([label],i)=>({label,hash:presetHash(id,i)+time}))}
})

import {panoramas,panoramaInfo} from '../src/panoramas.js'

export const cityScenes=panoramas.map((p,i)=>{
  const {id,selection}=p.view
  const stop=stops.find(s=>s.id===id)
  const related=selection.slice().sort((a,b)=>a===id?-1:b===id?1:0).map(n=>numberOf(n))
  return {id:0,no:p.hash.slice(1),hash:p.hash,compare:p.hash+'-vergleich',focusName:titleOf(id),
    name:p.name,place:p.place,description:p.text,author:panoramaInfo(p),guide:p.tip,
    section:'Stadtbild '+(i+1)+' / '+panoramas.length,related,
    basis:stop.basis,views:stop.views}
})
