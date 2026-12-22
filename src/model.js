import {cableTrack,cableFloor} from './cable-layout.js'
import {plazaFloor,plazaWorld,plateOffset} from './spiel-layout.js'
import {forecourtFloor,streetFloor} from './landing-layout.js'
import {regionAt,regionalTerrain,regionalFloor,channelTrack,gateTrack,harbourTrack} from './regions.js'
import {arcadeTrack,sonnFloor} from './sonnin-layout.js'
import {marketFloor,marketTrack} from './fischmarkt-layout.js'
import {entryFloor} from './entrance-layout.js'
import {localFloor,fairFloor,fairWorld,canalWorld} from './quarter-layout.js'
import {artTrack,contestFloor} from './contests-layout.js'
import {pauliFloor,strandFloor,promenade} from './coast-layout.js'
import {crossingTrip} from './koehlbrand-layout.js'
import {trainTrack,transrapidFloor,tram,baumwall,motorway,tunnelFloor,roadTrip} from './routes.js'
import {garageWorld,parkingFloor} from './garage-layout.js'
import {inPolygon} from './campus-layout.js'
import {inOldTown,editorialCourts} from './oldtown-layout.js'
import {campusFloor,campusWorld} from './campus-layout.js'
// Coordinates in metres relative to UTM32 (567000, 5932000), +z south.
export const clamp = (x, min, max) => Math.max(min, Math.min(max, x))
export const sin = .4, cos = Math.sqrt(1 - sin * sin)
export const bridgeAngle = Math.asin(sin)
export function world(u, v) {
  return [-260 + u * cos + v * sin, -831 - u * sin + v * cos]
}
export function local(x, z) {
  return [(x+260)*cos - (z+831)*sin, (x+260)*sin + (z+831)*cos]
}
export function utm32ToLatLon(x, z) {
  const E = 567000 + x, N = 5932000 - z
  const a = 6378137, f = 1 / 298.257223563, k0 = 0.9996
  const e2 = 2 * f - f * f, ep2 = e2 / (1 - e2)
  const e1 = (1 - Math.sqrt(1 - e2)) / (1 + Math.sqrt(1 - e2))
  const M = N / k0
  const mu = M / (a * (1 - e2 / 4 - 3 * e2 * e2 / 64 - 5 * e2 * e2 * e2 / 256))
  const phi1 = mu + (3 * e1 / 2 - 27 * e1 ** 3 / 32) * Math.sin(2 * mu)
    + (21 * e1 ** 2 / 16 - 55 * e1 ** 4 / 32) * Math.sin(4 * mu)
    + (151 * e1 ** 3 / 96) * Math.sin(6 * mu)
    + (1097 * e1 ** 4 / 512) * Math.sin(8 * mu)
  const s = Math.sin(phi1), c = Math.cos(phi1), t = Math.tan(phi1)
  const N1 = a / Math.sqrt(1 - e2 * s * s), T1 = t * t, C1 = ep2 * c * c
  const R1 = a * (1 - e2) / Math.pow(1 - e2 * s * s, 1.5), D = (E - 500000) / (N1 * k0)
  const lat = phi1 - (N1 * t / R1) * (D ** 2 / 2 - (5 + 3 * T1 + 10 * C1 - 4 * C1 ** 2 - 9 * ep2) * D ** 4 / 24
    + (61 + 90 * T1 + 298 * C1 + 45 * T1 ** 2 - 252 * ep2 - 3 * C1 ** 2) * D ** 6 / 720)
  const lon = 9 * Math.PI / 180 + (D - (1 + 2 * T1 + C1) * D ** 3 / 6
    + (5 - 2 * C1 + 28 * T1 - 3 * C1 ** 2 + 8 * ep2 + 24 * T1 ** 2) * D ** 5 / 120) / c
  return [+(lat * 180 / Math.PI).toFixed(6), +(lon * 180 / Math.PI).toFixed(6)]
}
export function googleMapsUrl(x, z) {
  const [lat, lon] = utm32ToLatLon(x, z)
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lon}`
}
export const ground = 5, eye = 1.68, deck = 19.5
export const ramp = 54
export const roadRamp = 80
export const roadHeight = v => 5.08 + 8.005 * clamp(Math.min(v,700-v)/roadRamp,0,1)
export const gardenBeds=Array.from({length:16},(_,i)=>71.5+i*37.33)
export const vents=gardenBeds.filter((_,i)=>i%3===2)
export const level = v => ground + (deck - ground)*clamp(Math.min(v,700-v)/ramp,0,1)
export const bays = Array.from({length: 16}, (_,i) => 70 + i*37.3333333333)
export function deckBlocked(u, v) {
  const x = Math.abs(u)
  if (x > 29.45) return true
  if (v<54 || v>646) return x>10.9
  if (x>11.6 && x<24.4 && bays.some(center => Math.abs(center-v)<15.6)) return true
  if((x<2.93 || x>5.42&&x<9.55)&&gardenBeds.some(m=>Math.abs(m-v)<12.89))return true
  if(x>9.44&&x<11.68&&gardenBeds.some((m,i)=>i%2===0&&Math.abs(m+8-v)<1.9))return true
  return false
}
// The shared masks are identical in the render and navigation layers.
const shared={2:[2,39],33:[22,23],35:[1,21],38:[16,37]}
export function replaced(mask,active){
  return shared[mask]?.some(id=>active.has(id))??active.has(mask)
}
export function canWalk(code, active) {
  if(code>=92&&code<=161)return true
  if(code>=61 && code<=63)return replaced(code-60,active)
  if(code===34)return !active.has(19)
  return code===0 || code===2 || (code===3 && !active.has(4)) || (code>3 && code!==255 && replaced(code,active))
}
let heightsGrid
export function installTerrain(data){
  if(data.length!==401*241)throw new Error('Das Höhenraster ist unvollständig.')
  heightsGrid=data
  presets[13][2][1]=tracks[13].point(tracks[13].start)
  presets[30][2][1]=tracks[30].point(0)
  presets[30][2][2]=tramPoint(94,-1.62,1.88)
}
export function terrain(x,z){
  const region=regionAt(x,z)
  if(region)return regionalTerrain(region,x,z)
  if(!heightsGrid || z>=-950)return ground
  const u=clamp((x+8000)/25,0,399.9999),v=clamp((z+4000)/25,0,239.9999)
  const i=Math.floor(u),j=Math.floor(v),offset=j*401+i,a=u-i,b=v-j
  const h=heightsGrid
  return ((h[offset]*(1-a)+h[offset+1]*a)*(1-b)+(h[offset+401]*(1-a)+h[offset+402]*a)*b)/10
}
export function floorAt(x,z,active,grid,height=5) {
  if(height<0){
    if(active.has(25)&&x<-2000)return tunnelFloor(x,z)
    return active.has(28)?parkingFloor(x,z,height):null
  }
  const region=regionAt(x,z)
  if(region)return regionalFloor(region,x,z,active)
  if (x<-7990 || z<-3990 || x>1990 || z>1990) return null
  if(active.has(36)&&Math.hypot(x+1863,z+1137)<8.88)return null
  if(active.has(3)){
    const h=entryFloor(x,z)
    if(h!==undefined)return h
  }
  if(active.has(39)&&x>240&&x<438&&z<-1544&&z>-1785){
    const h=sonnFloor(x,z)
    if(h!==undefined)return h
  }
  const quarter=localFloor(x,z,active)
  if(quarter!==undefined)return quarter
  if(active.has(21)){
    const h=fairFloor(x,z)
    if(h!==undefined)return h
  }
  const contest=contestFloor(x,z,height,active)
  if(contest!==undefined)return contest
  if(active.has(37)){
    const h=marketFloor(x,z,height)
    if(h!==undefined)return h
  }
  if(active.has(16)){
    const h=pauliFloor(x,z)
    if(h!==undefined)return h
  }
  if(active.has(19)){
    const h=strandFloor(x,z)
    if(h!==undefined)return h
  }
  if(active.has(30)&&x<-374&&x>-1488&&z<-1980&&z>-2510){
    for(const {x:cx,z:cz,c,s} of stopFrames){
      const dx=x-cx,dz=z-cz
      if(Math.abs(dx*s+dz*c)>21)continue
      const d=Math.abs(dx*c-dz*s)
      if(d<6.45)return terrain(x,z)+(d>=3.05?.516:.176)
    }
  }
  if(active.has(29)){
    const h=transrapidFloor(x,z)
    if(h!==undefined)return h
  }
  if (active.has(1)) {
    const dx=x-705,dz=z+444
    if(Math.max(Math.abs(dx*.934+dz*.357),Math.abs(dz*.934-dx*.357))<62)return null
    if(Math.hypot((x-1149)/21,(z+41)/27)<1)return null
    for(const [a,b] of [[1004,-293],[957,-171]]){
      if(Math.abs((x-a)*.925+(z-b)*.38)<39 && Math.abs((z-b)*.925-(x-a)*.38)<16)return null
    }
  }
  if (active.has(4)) {
    const [u,v]=local(x,z)
    if (v>=0 && v<=700 && Math.abs(u)<=30) return deckBlocked(u,v) ? null : level(v)
    const landing=forecourtFloor(u,v)
    if(landing!==undefined)return landing
    const street=streetFloor(u,v,active.has(23))
    if(street!==undefined)return street
    if (z<-600 && z>-658 && x<-225 && x>-445) return null
  }
  if(active.has(5)){
    const u=(x+771)*Math.cos(.36)-(z+717)*Math.sin(.36)
    const v=(z+717)*Math.cos(.36)+(x+771)*Math.sin(.36)
    if(u > -13.6 && u < 8.6 && Math.abs(v) < 14.1)return 18.8
    if(Math.abs(u)<36.3 && Math.abs(v)<17.3)return null
    if(Math.abs(u)<48.5 && Math.abs(v)<25.5)return 5.3
  }
  if(active.has(11)){
    const u=(x+1785)*.99595-(z+935)*.08988,v=(z+935)*.99595+(x+1785)*.08988
    if(u>=-55 && u<=53 && v>=-36 && v<=17+u*.598)return null
  }
  if(active.has(6)&&x>-2168&&x<-2050&&z<-1276&&z>-1452){
    for(const [j,h] of editorialCourts.entries())if(inPolygon(x,z,h))return j?6:8
  }
  if(Math.abs(x+3073)<153&&Math.abs(z+1841.5)<40){
    const floor=plazaFloor(x,z,terrain,active.has(13))
    if(floor!==undefined)return floor
  }
  if(active.has(20)&&Math.abs(x+623+(z+1805)*-.069)<24 && Math.abs(z+1805)<39)return terrain(x,z)+.157
  if(inOldTown(x,z,active))return null
  if(active.has(23)){
    const height=campusFloor(x,z)
    if(height!==undefined)return height
  }
  if(active.has(22)){
    const u=(x+615)*.95824-(z+5)*.28595,v=(z+5)*.95824+(x+615)*.28595
    if(Math.hypot(u/58,v/99)<1)return 5.24
    if(Math.hypot(u/115,v/142)<1)return null
    if(Math.hypot(u/150,v/172)<1)return 5.11
    if(Math.abs(x+112)<96 && Math.abs(z+120)<55)return null
    if(Math.abs(x+997)<64 && Math.abs(z+163)<44)return null
  }
  if(active.has(31)){
    const height=cableFloor(x,z)
    if(height!==undefined)return height
  }
  const code=grid?.[Math.floor(z+4000)*10000+Math.floor(x+8000)] ?? 0
  if(code>=92&&code<=161)return (code-70)/10
  if (!canWalk(code,active)) return null
  return terrain(x,z)+(code===2 || code===3 || code===34 ? .32 : 0)
}
export {stations,cableLength,heights,cableAt,alongCable} from './cable-layout.js'
// The tram follows the street surface. The two ramps span the channel.
export const tramStops=[[43,'Hauptbahnhof'],[226,'Mönckebergstraße'],[552,'Rathausmarkt'],[1064,'Jungfernstieg']]
const stopFrames=tramStops.map(([m])=>{
  const {x,z,angle}=tram.frame(m)
  return {x,z,c:Math.cos(angle),s:Math.sin(angle)}
})
export function tramPoint(m,d=0,h=0){
  const [x,,z]=tram.at(m,d)
  const lift=.48*clamp(Math.min((m-811)/40,(953-m)/40),0,1)
  return [x,terrain(x,z)+lift+.176+h,z]
}
export const tracks={
  39:arcadeTrack,37:marketTrack,18:channelTrack,26:harbourTrack,32:gateTrack,
  8:artTrack,
  13:{title:'Lichtweg',length:245,start:109,speed:2.55,point(m){
    const u=m-130,v=3.1,[x,z]=plazaWorld(u,v)
    return [x,terrain(x,z)+plateOffset(u,v)+eye,z]
  }},
  19:promenade,
  27:crossingTrip,
  4:{title:'Spaziergang',length:700,start:218,speed:3.7,point(m){
    const v=700-m, [x,z]=world(4,v)
    return [x,level(v)+eye,z]
  }},
  24:roadTrip(motorway,-6.8,16,155,'Rundfahrt'),
  25:roadTrip(baumwall,-6.8,15,168,'Tunnelfahrt'),
  29:trainTrack,
  30:{title:'Mitfahrt',length:Math.floor(tram.length)-64,start:0,speed:9.5,point:m=>tramPoint(m+48,-1.62,1.94),bearing:m=>tram.heading(m+48)},
  31:cableTrack
}
export const alternatives=Object.fromEntries(Object.values(shared).flatMap(([a,b])=>[[a,b],[b,a]]))
const primary=new Set([1,22,37,39])
export function include(selected,id){
  const next=new Set(selected)
  next.delete(alternatives[id])
  return next.add(id)
}
export function together(ids,preferred){
  const wanted=new Set(preferred)
  return new Set(ids.filter(id=>!alternatives[id]||wanted.has(id)||(!wanted.has(alternatives[id])&&primary.has(id))))
}
export function toggleSet(selected,id) {
  const next = new Set(selected)
  if (next.has(id)) next.delete(id)
  else return include(next,id)
  return next
}
export const presets={
  36:[
    ['Überblick',[-2215,151,-971],[-1863,117,-1137]],
    ['Vorsetzen',[-2200,6.68,-1236],[-1863,101,-1137]],
    ['Turmfuß',[-1835,6.68,-1155],[-1863,36,-1137]],
    ['Panorama',[-1910,205,-1139],[-1650,89,-1050]],
  ],
  32:[
    ['Überblick',[-17639,405,-3676],[-18400,22,-2641]],
    ['Elbufer',[-18326,6.68,-3427],[-18402,26,-3140]],
    ['Laufsteg',gateTrack.point(gateTrack.start),[-18391,43,-3260]],
    ['Fahrrinne',[-18627,18,-2932],[-18400,37,-2960]],
  ],
  26:[
    ['Überblick',[-102562,2472,-49251],[-104542,31,-45860]],
    ['Am Kai',[-104980,8.68,-46454],[-104884,31,-46158]],
    ['Einfahrt',harbourTrack.point(harbourTrack.start),[-104668,-70,-46653]],
    ['Neuwerk',[-98923,914,-41102],[-103602,0,-45314]],
  ],
  18:[
    ['Überblick',[10412,483,4913],[9909,12,4261]],
    ['An der Bahn',[9918,6.68,4513],[9929,10,4414]],
    ['Fleetweg',channelTrack.point(channelTrack.start),channelTrack.point(channelTrack.start+85)],
    ['Siedlungsband',[8882,430,4099],[9748,8,4254]],
  ],
  3:[
    ['Überblick',[1600,164,-505],[1346,17,-681]],
    ['Magistrale',[1328,6.68,-592],[1371,22,-735]],
    ['Innenhof',[1299.6,6.68,-759],[1328,10.25,-747]],
    ['Stadteingang',[1239,51,-334],[1367,13,-695]],
  ],
  21:[
    ['Überblick',[1071,251,-628],[707,23,-448]],
    ['Kai',[539,6.68,-472],[698,16,-395]],
    ['Foyer',[...fairWorld(6,23)],[...fairWorld(6,-33)]],
    ['Hallen',[660,448,-244],[695,16,-444]],
  ],
  39:[
    ['Überblick',canalWorld(-160,-35,137),canalWorld(26,102,18)],
    ['Kanal',canalWorld(-29.5,145,6.68),canalWorld(10,109,14.4)],
    ['Arkadengang',arcadeTrack.point(arcadeTrack.start),arcadeTrack.point(arcadeTrack.start+40)],
    ['Innenhof',canalWorld(19,104),canalWorld(32,54,24)],
  ],
  2:[
    ['Überblick',[160,119,-1589],[331,13,-1665]],
    ['Kanal',canalWorld(-29.5,145,6.68),canalWorld(10,109,14.4)],
    ['Garten',canalWorld(19.2,112),canalWorld(41,137,12.4)],
    ['Sonninstraße',[422,52,-1705],[328,16,-1660]],
  ],
  7:[
    ['Überblick',[-350,97,-2266],[-424,20,-2193]],
    ['Steintorwall',[-415,6.68,-2224],[-426,18,-2185]],
    ['Brunnen',[-438,16.6,-2184],[-418,18,-2201]],
    ['Platzfigur',[-463,118,-2180],[-425,17,-2195]],
  ],
  10:[
    ['Überblick',[-5682,112,-2186],[-5611,37,-2090]],
    ['Am Born',[-5665,6.68,-2125],[-5616,38,-2090]],
    ['Lichthof',[-5624,30.04,-2075],[-5591,36,-2089]],
    ['Dachgarten',[-5653,68,-2062],[-5586,47,-2097]],
  ],
  17:[
    ['Überblick',[-5110,197,-1860],[-5300,52,-2134]],
    ['Bahnhof',[-5149,6.68,-2103],[-5286,47,-2140]],
    ['Boulevard',[-5309,29.76,-2104],[-5268,47,-2157]],
    ['Westblick',[-5544,116,-2060],[-5312,57,-2131]],
  ],
  8:[
    ['Überblick',[-715,76,-2649],[-628,40,-2577]],
    ['Vorplatz',[-657,6.68,-2544],[-628,28,-2577]],
    ['Treppe',artTrack.point(5),[-639,36.64,-2602]],
    ['Alsterblick',[-633,72,-2592],[-1079,7,-2516]],
  ],
  9:[
    ['Überblick',[-391,99,-1466],[-494,37,-1592]],
    ['Oberbaumbrücke',[-459,6.68,-1554],[-475,37,-1591]],
    ['Halle',[-516,9.31,-1586],[-469,28,-1592]],
    ['Ericusspitze',[-489,70,-1473],[-494,41,-1590]],
  ],
  12:[
    ['Überblick',[-1347,288,-648],[-1445,15,-953]],
    ['Kaiserkai',[-1341,6.68,-970],[-1431,20,-945]],
    ['Garten',[-1494,6.68,-929],[-1519,17,-967]],
    ['Draufsicht',[-1444,468,-880],[-1444,12,-950]],
  ],
  37:[
    ['Überblick',[-3900,112,-1210],[-3730,32,-1428]],
    ['Am Kai',[-3816,6.68,-1360],[-3713,31,-1429]],
    ['Terrasse',marketTrack.point(marketTrack.start),[-3660,17,-1436]],
    ['Vom Strom',[-3590,27,-1205],[-3730,31,-1428]],
  ],
  16:[
    ['Überblick',[-3501,120,-1180],[-3600,35,-1463]],
    ['Hafenstraße',[-3552,6.68,-1411],[-3522,33,-1491]],
    ['Terrasse',[-3687,17.93,-1425],[-3472,29,-1483]],
    ['Fischmarkt',[-3884,74,-1250],[-3590,35,-1465]],
  ],
  19:[
    ['Überblick',[-5437,230,-803],[-5850,13,-1080]],
    ['Elbstrand',[-5824,6.68,-1123],[-6014,7,-1058]],
    ['Seebrücke',promenade.point(promenade.start),[-5952,9,-1005]],
    ['Leuchtturm',[-5613,30,-934],[-5700,12,-1018]],
  ],
  27:[
    ['Überblick',[-4381,212,836],[-4779,62,1247]],
    ['Köhlbranddeich',[-4525,6.68,1113],[-4760,60,1250]],
    ['Fahrbahn',crossingTrip.point(crossingTrip.start),crossingTrip.point(crossingTrip.start+130)],
    ['Strommitte',[-4838,18,1517],[-4780,68,1247]],
  ],
  1:[
    ['Überblick',[367,276,360],[899,142,-267]],
    ['Elbufer',[274,6.68,-125],[881,133,-268]],
    ['Panorama',[670,182,-460],[-735,22,-653]],
    ['Baakenhafen',[48,72,-668],[828,139,-392]],
  ],
  4:[
    ['Überblick', [300,126,-202], [-75,24,-468]],
    ['Elbufer', [-288,6.68,-544.9], [-91,22,-393]],
    ['Promenade', [...world(4,482)], [...world(4,365)]],
    ['Aussicht', [...world(-27,414)], [-1380,27,-885]],
  ],
  5:[
    ['Überblick', [-626,101,-502], [-771,36,-717]],
    ['Am Kai', [-771,6.68,-847], [-771,36,-717]],
    ['Terrasse', [-779,20.48,-719], [-378,24,-391]],
    ['Flussblick', [-585,10,-484], [-771,36,-717]],
  ],
  6:[
    ['Überblick',[-1994,134,-1173],[-2100,15,-1383]],
    ['Vorsetzen',[-2140,6.68,-1244],[-2101,17,-1286]],
    ['Innenhof',[-2126,7.68,-1319],[-2095,14,-1353]],
    ['Dachblick',[-2173,189,-1386],[-2100,18,-1385]],
  ],
  11:[
    ['Überblick',[-1915,122,-743],[-1785,40,-935]],
    ['Am Kai',[-1683,6.68,-890],[-1785,40,-935]],
    ['Vom Strom',[-1806,12,-684],[-1785,42,-935]],
    ['Dachblick',[-1669,146,-1007],[-1785,36,-935]],
  ],
  13:[
    ['Überblick',[-2898,121,-1746],[-3073,17,-1841]],
    ['Sitzstufen',[...plazaWorld(-123,1)],[...plazaWorld(-18,1)]],
    ['Lichtfeld',[...plazaWorld(-21,3.1)],[...plazaWorld(30,3.1)]],
    ['Draufsicht',[...plazaWorld(36,26)],[...plazaWorld(36,3.1)]],
  ],
  14:[
    ['Überblick',[-1003,97,-1765],[-914,20,-1835]],
    ['Domstraße',[-965,6.68,-1800],[-909,21,-1844]],
    ['Passage',[-941,6.68,-1820],[-880,15,-1818]],
    ['Speersort',[-858,61,-1931],[-914,20,-1830]],
  ],
  15:[
    ['Überblick',[-219,124,-1756],[-391,25,-1824]],
    ['Klosterwall',[-379,6.68,-1735],[-365,24,-1840]],
    ['Durchgang',[-354,6.68,-1877],[-390,17,-1876]],
    ['Höfe',[-485,159,-1840],[-390,27,-1826]],
  ],
  20:[
    ['Überblick',[-586,105,-1875],[-623,13,-1802]],
    ['Chilehaus',[-624,6.68,-1830],[-625,21,-1750]],
    ['Platzmitte',[-628,6.68,-1794],[-622,14,-1833]],
    ['Sitzbogen',[-636,6.68,-1785],[-619,13,-1808]],
  ],
  22:[
    ['Überblick',[-355,330,-410],[-615,18,-5]],
    ['Vorplatz',[-626,6.68,-252],[-615,24,-5]],
    ['Spielfeld',[-644,6.92,36],[-565,17,-37]],
    ['Hallen',[-575,358,526],[-569,13,-70]],
  ],
  23:[
    ['Überblick',[652,533,-389],[155,24,7]],
    ['Elbufer',[-288,6.68,-544.9],[-8,21,-181]],
    ['Campusplatz',[...campusWorld(-10,22)],[...campusWorld(15,-110)]],
    ['Hochhäuser',[831,152,282],[480,51,200]],
  ],
  24:[
    ['Überblick',[-1239,103,-2671],[-1454,17,-2816]],
    ['Esplanade',[-1381,6.68,-2786],[-1431,16,-2813]],
    ['Fahrbahn',tracks[24].point(155),tracks[24].point(235)],
    ['Holstenwall',[-2349,121,-2450],[-2155,25,-2467]],
  ],
  25:[
    ['Schnitt',[-1972,328,-600],[-2040,-15,-947]],
    ['Baumwall',[-2011,6.68,-1226],[-2040,-1,-1044]],
    ['Durchfahrt',tracks[25].point(168),tracks[25].point(256)],
    ['Seitenweg',[-2049.6,-26.12,-932],[-2045,-25.87,-900]],
  ],
  28:[
    ['Schnitt',[-858,314,-2138],[-1120,-3,-2480]],
    ['Jungfernstieg',[-1250,6.68,-2357],[-1115,4,-2499]],
    ['Parkdeck 1',[...garageWorld(-9,113)],[...garageWorld(-9,6)]],
    ['Parkdeck 2',[...garageWorld(9,67)],[...garageWorld(9,-86)]],
  ],
  29:[
    ['Überblick',[-175,137,-1849],[-268,18,-2070]],
    ['Bahnsteig',[-261,11.24,-1989],[-267,11.94,-2008]],
    ['Zugfahrt',tracks[29].point(0),[-265,10.6,-1970]],
    ['Högerdamm',[306,109,-1513],[131,16,-1428]],
  ],
  30:[
    ['Überblick',[-1112,79,-2250],[-1248,10,-2271]],
    ['Haltestelle',[-573,6.68,-2072],[-591,15.2,-2075]],
    ['Mitfahrt',tracks[30].point(0),tramPoint(94,-1.62,1.88)],
    ['Jungfernstieg',[-1247,6.68,-2279],[-1264,8,-2289]],
  ],
  31:[
    ['Überblick', [-2844,139,-735], [-2577,77,-1114]],
    ['Elbufer', [-2370,6.68,-1143], [-2650,63,-907]],
    ['Gondel', tracks[31].point(tracks[31].start), [-1800,8,-929]],
    ['Millerntor', [-2660,6.68,-1957], [-2679,28,-1988]],
  ],
}
for(const [j,h,y] of [[1,6.68,16],[2,6.68,12],[3,152,19]]){
  presets[13][j][1].splice(1,0,h)
  presets[13][j][2].splice(1,0,y)
}
for(const [p,h] of [[presets[21][2][1],5.61+eye],[presets[21][2][2],13]])p.splice(1,0,h)
for(const [n,h] of [[2,-6.5],[3,-11]])for(const p of presets[28][n].slice(1))p.splice(1,0,h+eye)
for(const [p,h] of [[presets[23][2][1],5.19+eye],[presets[23][2][2],13]])p.splice(1,0,h)
for (const [,p,t] of presets[4]) {
  if (p.length===2)p.splice(1,0,deck+eye)
  if (t.length===2)t.splice(1,0,deck+eye)
}
