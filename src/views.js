import {t} from './i18n.js'
import {validWords} from './lettering.js'
import {studies,studyIds} from './catalog.js'
import {clamp,tracks,alternatives} from './model.js'

const storageKey='hamburg.views.1'
const today=['Tag','Abendsonne','Blaue Stunde']
const short=x=>Math.round(x*1e5)/1e5

// Only numeric scene data is persisted. Rebuild the study labels from the
// local catalogue so an entry cannot change the contents of the side panel.
export function capture(state,nav){
  const {mode,eye,target,yaw,pitch}=nav.pose()
  const lettering=state.lettering&&state.selection.has(13)?{lettering:[...state.lettering]}:{}
  return {id:state.id,...lettering,selection:[...state.selection],design:!!state.active.size,
    variant:state.variant,shut:!!state.shut,time:state.time,split:state.split,ratio:state.split?clamp(short(state.ratio),.00001,.99999):short(state.ratio),view:state.view,
    track:state.track?short(state.track.distance):null,mode,eye:eye.map(short),target:target.map(short),
    yaw:short(yaw),pitch:short(pitch)}
}

const idOK=id=>Number.isInteger(id)&&Object.hasOwn(studies,id)
function coords(v){
  return Array.isArray(v)&&v.length===3&&v.every(n=>Number.isFinite(n)&&Math.abs(n)<200000)
}
// The first release used a longer straight-line distance for study 31.
// Identify poses on that specific former line by their recorded position.
// Other saved fly views use absolute world coordinates and stay unchanged.
const firstLine=Math.hypot(440,1435)
function earlierRide(v){
  if(v.id!==31||v.track===null||v.track>firstLine-70+.0001)return false
  const m=35+v.track
  const x=-2740+(440*m+1435*6)/firstLine
  const z=-1970+(1435*m-440*6)/firstLine
  return Math.hypot(v.eye[0]-x,v.eye[2]-z)<.001
}
export function valid(v){
  return !!v && idOK(v.id)&&Array.isArray(v.selection)&&v.selection.length>0&&v.selection.length<=studyIds.length&&
    new Set(v.selection).size===v.selection.length&&v.selection.every(id=>idOK(id)&&!v.selection.includes(alternatives[id]))&&
    typeof v.design==='boolean'&&typeof v.split==='boolean'&&(!v.split||v.design)&&
    [0,1,2].includes(v.time)&&[0,1,2].includes(v.variant)&&[-1,0,1,2,3].includes(v.view)&&
    ['fly','walk','orbit'].includes(v.mode)&&coords(v.eye)&&coords(v.target)&&
    Number.isFinite(v.pitch)&&Math.abs(v.pitch)<1.6&&Number.isFinite(v.yaw)&&Math.abs(v.yaw)<100&&
    (v.shut===undefined||typeof v.shut==='boolean')&&
    (v.lettering===undefined||v.selection.includes(13)&&validWords(v.lettering))&&
    Number.isFinite(v.ratio)&&v.ratio>=0&&v.ratio<=1&&(!v.split||v.ratio>0&&v.ratio<1)&&
    (v.track===null||(Number.isFinite(v.track)&&v.track>=0&&(v.track<=tracks[v.id]?.length+.0001||earlierRide(v))))
}

export function restore(v,state,viewer){
  if(!valid(v))return false
  if(earlierRide(v)){
    const track=clamp(v.track/(firstLine-70)*tracks[31].length,0,tracks[31].length)
    v={...v,track,eye:tracks[31].point(track)}
  }
  Object.assign(state,{id:v.id,lettering:v.lettering??null,variant:v.variant,shut:v.shut===true,view:v.view,time:v.time,
    split:v.split,ratio:v.ratio,selection:new Set(v.selection),active:new Set(v.design?v.selection:[]),
    track:v.track===null?null:{id:v.id,distance:clamp(v.track,0,tracks[v.id].length),playing:false}})
  viewer.nav.restore(v)
  viewer.sync()
  if(v.view!==-1)viewer.focus()
  else if(v.mode==='orbit'){
    const [x,,z]=v.target
    const radius=clamp(Math.hypot(x-v.eye[0],z-v.eye[2])*.72,240,1900)
    viewer.focus(x,z,radius)
  }else viewer.focus(v.eye[0],v.eye[2])
  return true
}

export function describe(v){
  return [t(v.split?'Vergleich':v.design?'Entwurf':'Heute'),t(today[v.time]),v.track!==null?Math.round(v.track)+' m':null].filter(Boolean).join(' · ')
}

export function entries(){
  let list=[]
  try{
    const parsed=JSON.parse(localStorage.getItem(storageKey)||'[]')
    if(Array.isArray(parsed))list=parsed.filter(valid)
  }catch{ /* Local file storage may be disabled. Keep a session-only list. */ }
  function save(){
    try{
      localStorage.setItem(storageKey,JSON.stringify(list))
      return true
    }catch{return false}
  }
  return {get list(){return list},remove(i){list.splice(i,1);save()},remember(v){
    list=list.filter(item=>JSON.stringify(item)!==JSON.stringify(v))
    list.unshift(v)
    return save()
  }}
}
