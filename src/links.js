import {numberOf,studyIds} from './catalog.js'

// Preserve existing links independently of the visitor-facing catalogue.
const lookup=new Map(studyIds.map(id=>[numberOf(id),id]))
export const atlasPanels=new Map([['#projekte','discover'],['#stadtbilder','scenes'],['#methode','credits']])
// Historical links to the original 1976 model still resolve.
lookup.set('16',16)
lookup.set('02',2)
export function locationView(hash){
  const match=/^#((?:01|02|16)[ab]|\d{2})-([1-4])(?:-(heute|vergleich)([1-9]\d?)?)?(?:-(abend|nacht))?$/.exec(hash)
  if(!match||!lookup.has(match[1]))return null
  if(match[4]&&(match[3]!=='vergleich'||+match[4]<2||+match[4]>98))return null
  return {id:lookup.get(match[1]),view:Number(match[2])-1,design:match[3]!=='heute',
    split:match[3]==='vergleich',time:match[5]==='nacht'?2:match[5]==='abend'?1:0,
    ...(match[4]?{ratio:+match[4]/100}:{})}
}
export const presetHash=(id,view=0)=>'#'+numberOf(id)+'-'+(view+1)

