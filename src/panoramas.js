import {studyIds} from './catalog.js'
import {base} from './landing-layout.js'
import {together,world,eye as eyeHeight} from './model.js'

// All camera poses are expressed in the same metre grid as the city. A saved
// panorama behaves like a visitor's own view, including when its floor vanishes.
const [x,z]=world(4,718),[tx,tz]=world(4,330)
const scenes=[
  {
    key:'grasbrook',name:'Stadion oder Campus?',place:'Kleiner Grasbrook',id:22,
    selection:[...together(studyIds,[])],eye:[160,345,528],target:[-557,58,-809],
    text:'Ganz links öffnet sich die Schüssel des Olympiastadions. Rechts überquert die Living Bridge die Norderelbe. Wie viel Platz bliebe am Wasser, wenn hier stattdessen Studierende einziehen würden?',
    tip:'Wechsle in der 3D-Ansicht oben zwischen Olympia und Universität. Die anderen 30 Studien bleiben ausgewählt.'
  },
  {
    key:'seilbahn',name:'Über den Dächern der Werft',place:'Steinwerder',id:31,time:1,
    selection:[31,36,11,6,12,5,4,1],eye:[-2925,82,-492],target:[-1660,41,-850],
    text:'Die Gondeln ziehen im Abendlicht von St. Pauli über den Fluss. Rechts vom Mast ragt der schlanke Turm an der Kehrwiederspitze auf. Weiter östlich verschwindet Chicago Square schon fast im Dunst.',
    tip:'Drücke in 3D die 3 und dann T, um in einer Gondel mitzufahren. Mit L änderst du das Licht.'
  },
  {
    key:'giebel',name:'Glas über dem Kai',place:'Südende der Living Bridge',id:4,
    selection:[4],eye:[110,24,-155],target:[-82,24,-278],mode:'fly',
    text:'Von der Seite erkennst du die beiden Häuserzeilen. Unter ihren schrägen Glasfronten fahren Autos hinauf. Dazwischen führt die breite Freitreppe zur Promenade.',
    tip:'Ziehe in der 3D-Ansicht nach links, um den Fluss entlangzusehen. Mit 3 wechselst du auf die Promenade.'
  },
  {
    key:'baakenhafen',name:'Türme oder Messehallen?',place:'Baakenhafen',id:1,
    selection:[1,23,4,36,5,29,3],eye:[1495,455,332],target:[245,156,-340],
    text:'Die Spitze von Chicago Square steht am östlichen Ende der HafenCity. Dahinter quert die Wohnbrücke den Strom. Am gegenüberliegenden Ufer liegt der Campus der Universität.',
    tip:'Wechsle in 3D oben von Chicago Square zur Messe. Beobachte, wie sich die Höhe der Bebauung und der Blick flussabwärts verändern.'
  },
  {
    key:'kehrwieder',name:'Zwei neue Silhouetten',place:'Kehrwiederspitze und Kaispeicher A',id:36,time:2,
    selection:[36,11,6,12,5],eye:[-2300,96,-622],target:[-1704,38,-1118],
    text:'Links leuchtet der Turm an der Kehrwiederspitze. Rechts erhebt sich MediaCityPort anstelle der Elbphilharmonie. Zwischen den Bauten öffnet sich der Blick in die Speicherstadt.',
    tip:'Vergleiche mit der Leertaste beide Ufer. Öffne in 3D mit P die Projekte und blende die beiden Studien 01a und 11 einzeln aus.'
  },
  {
    key:'aufgang',name:'Der erste Schritt',place:'Kleiner Grasbrook · auf Augenhöhe',id:4,
    selection:[4],eye:[x,base+eyeHeight,z],target:[tx,31,tz],mode:'walk',
    text:'Vom südlichen Brückenkopf blickst du die Stufen hinauf. Die Wohnungen ragen über den Platz. Rechts führt die Fahrbahn unter der Häuserzeile weiter.',
    tip:'Halte in 3D W gedrückt. Der Weg führt über die Treppe zwischen den Bäumen hindurch. Mit V kannst du dabei die heutige Stadt einblenden.'
  },
  {
    key:'ponton',name:'Gondeln im Abendlicht',place:'Überseebrücke · Blick nach Westen',id:31,time:1,
    selection:[31],eye:[-2256,3.88,-1088],target:[-2600,55,-1027],mode:'walk',
    text:'Die Gondeln ziehen an der tief stehenden Sonne vorbei. Links steigt die südliche Stütze über den Dächern der Werft auf. Der Ponton unter deinen Füßen gehört zur Überseebrücke.',
    tip:'Drücke die Leertaste für die freie Sicht über den Fluss. Mit 4 stehst du vor der Station am Millerntor. Mit 3 wechselst du in eine Gondel.'
  },
  {
    key:'kai',name:'Zu Fuß zur Speicherstadt',place:'Überseebrücke · Blick nach Osten',id:11,time:1,
    selection:[11,36,6,5,4],eye:[-2443,3.88,-1179.72],target:[-2243,19,-1073.92],mode:'walk',
    text:'Am Ende der Pontons liegt die Speicherstadt in der Abendsonne. Der Turm an der Kehrwiederspitze und der erste Preis für den MediaCityPort verändern die Silhouette.',
    tip:'Gehe mit W knapp 240 Meter auf die Stadt zu. Über die Verbindung links kommst du zurück auf die Promenade. Mit der Leertaste holst du die Elbphilharmonie zurück.'
  }
]

export const panoramas=scenes.map(({key,name,place,id,selection,eye,target,time=0,mode='orbit',text,tip})=>{
  const [dx,dy,dz]=target.map((n,i)=>n-eye[i])
  return {key,hash:'#blick-'+key,name,place,text,tip,view:{
    id,selection,design:true,variant:0,shut:false,time,split:false,ratio:.5,view:-1,track:null,mode,eye,target,
    yaw:Math.atan2(dx,-dz),pitch:Math.atan2(dy,Math.hypot(dx,dz))
  }}
})

export function panoramaFor(hash){
  const match=/^#blick-([a-z]+)(?:-(heute|vergleich)([1-9]\d?)?)?$/.exec(hash)
  if(!match||match[3]&&(match[2]!=='vergleich'||+match[3]<2||+match[3]>98))return null
  const p=panoramas.find(item=>item.key===match[1])
  if(!p)return null
  return {...p.view,design:match[2]!=='heute',split:match[2]==='vergleich',ratio:match[3]?+match[3]/100:.5}
}

export function panoramaInfo(p){
  const {selection,time,mode}=p.view
  const part=selection.length>1?selection.length+' Studien':mode==='walk'?'Zu Fuß':'Freier Flug'
  return part+' · '+['Tag','Abendsonne','Blaue Stunde'][time]
}
