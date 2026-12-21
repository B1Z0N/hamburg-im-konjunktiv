import {inPolygon} from './campus-layout.js'

export const canalAngle=.4556
const c=Math.cos(canalAngle),s=Math.sin(canalAngle)
export const canalWorld=(u,v,y=7.25)=>[262+u*c+v*s,y,-1738+v*c-u*s]
// The site plan by Schmitz uses the hotel and the historic Sonninhof as
// the two end walls. The centre has paired L-shapes, the outer courts one
// cross-wing each. Keep the two open east-west play streets unobstructed.
export const canalWings=[[36,68],[115,149],[192,213]]
export const housing=[
  [50,41.5,12,25,5],[40.5,61,31,14,7],
  [19.25,92,27.5,14,7],[50,110,12,50,5],[40.5,142,31,14,7],
  [19.25,171.5,27.5,14,7],[50,188.5,12,48,5],
  ...canalWings.map(([a,b])=>[11.75,(a+b)/2,11.5,b-a,5])
]
export const square=[[-454,-2205],[-407,-2228],[-394,-2179],[-443,-2166]]
export const office=[[-5653,-2076],[-5593,-2128],[-5578,-2128],[-5573,-2084],[-5613,-2054],[-5644,-2046]]
export const inner=[[-5630,-2075],[-5592,-2108],[-5589,-2090],[-5616,-2068]]
export const westBuildings=[
  [-5415,-2160,24,83,17],[-5367,-2179,56,26,12],[-5260,-2168,88,23,20],
  [-5191,-2164,27,84,11],[-5389,-2085,72,23,8],[-5261,-2083,24,53,16],
  [-5205,-2078,57,20,6],[-5342,-2137,41,20,3]
]
export function localFloor(x,z,active){
  if(active.has(2)&&x>242&&x<445&&z<-1545&&z>-1785){
    const u=(x-262)*c-(z+1738)*s,v=(x-262)*s+(z+1738)*c
    if(housing.some(([a,b,w,d])=>Math.abs(u-a)<w/2+.18&&Math.abs(v-b)<d/2+.18))return null
    if(v>=29&&v<213.8&&u>-.15&&u<63){
      if(u<.61||u>=4.03&&u<6&&canalWings.some(([a,b])=>v>=a&&v<=b))return null
      return 5.57
    }
  }
  if(active.has(7)&&x>-456&&x<-390&&z<-2165&&z>-2230&&inPolygon(x,z,square)){
    if(Math.hypot(x+425,z+2195)<3.64)return null
    return 14.92
  }
  if(active.has(10)&&x>-5660&&x<-5566&&z<-2039&&z>-2132&&inPolygon(x,z,office)){
    if(inPolygon(x,z,inner))return 28.36
    return null
  }
  if(active.has(10)&&x>-5670&&x<-5580&&z>-2145&&z<-2070){
    const u=(x+5623)*.75569-(z+2102)*.65493,v=(x+5623)*.65493+(z+2102)*.75569
    if(Math.abs(u)<39&&v> -15.72&&v<=.2)return 28.285
  }
  if(active.has(17)&&x>-5442&&x<-5154&&z>-2227&&z<-2047){
    const u=(x+5298)*.99156-(z+2137)*.12963-5298
    const v=(z+2137)*.99156+(x+5298)*.12963-2137
    if(westBuildings.some(([a,b,w,d])=>Math.abs(u-a)<w/2+.35&&Math.abs(v-b)<d/2+.35))return null
    if(u>-5438&&u<-5164&&v>-2212&&v<-2050)return 28.08
  }
}
export const fairAngle=-21*Math.PI/180
const cf=Math.cos(fairAngle),sf=Math.sin(fairAngle)
export function fairWorld(x,z){return [700+x*cf+z*sf,-445+z*cf-x*sf]}
export const halls=[...[-180,-104,-28,48,124,200].map(x=>[x,91]),...[-76,0,76].map(x=>[x,-93])]
export function fairFloor(x,z){
  const u=(x-700)*cf-(z+445)*sf,v=(z+445)*cf+(x-700)*sf
  if(u<-229||u>248||v<-159||v>157)return
  if(halls.some(([a,b])=>Math.abs(u-a)<35.2&&Math.abs(v-b)<48.4))return null
  if(v>=26&&v<=147||u>=-120&&u<=118&&v>=-152&&v<=-31||u>=-18&&u<=34&&v>=-45&&v<=43)return 5.61
}
