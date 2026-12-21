// Footprints are an interpretation of the text in Schanzenleben 12/1988.
// Orient the platforms along the Hamburg side of the Fischmarkt.
export const angle=.23
const c=Math.cos(angle),s=Math.sin(angle)
export function marketWorld(u,v){return [-3730+c*u+s*v,-1428+c*v-s*u]}
export function marketLocal(x,z){return [(x+3730)*c-(z+1428)*s,(x+3730)*s+(z+1428)*c]}
export const towers=[[-48,-5,32,21,16],[47,-6,26,22,22]]
export const terrace=11.6
export const gangways=[-18,18]
export const marketTrack={
  title:'Marktterrasse',length:142,start:23,speed:2.85,point(m){
    const [x,z]=marketWorld(-71+m,14)
    return [x,terrace+1.68,z]
  }
}
export function marketFloor(x,z,height){
  if(x<-3820||x>-3633||z<-1480||z>-1350)return
  const [u,v]=marketLocal(x,z)
  if(u>=-75&&u<=75&&v>=-21&&v<=18){
    if(towers.some(([a,b,w,d])=>Math.abs(u-a)<w/2+.24&&Math.abs(v-b)<d/2+.24))return null
    if(Math.abs(u)<29.9&&v<6.4)return null
    if(height>=terrace-.35)return terrace
    if(v<11.2)return null
  }
  if(Math.abs(v-45)<2.78&&u>=-59&&u<-30)return 5+(u+59)/29*(terrace-5)
  if(height<terrace-.35)return
  if(v>=18&&v<=43&&gangways.some(g=>Math.abs(g-u)<2.62))return terrace
  if(Math.abs(u)<=30&&v>=39.2&&v<=50.8)return terrace
}
