const a=.174,c=Math.cos(a),s=Math.sin(a)
export const pauliAngle=a
export function pauliWorld(u,v){return [-3600+c*u+s*v,-1463+c*v-s*u]}
export const slabs=[
  // Along the quay, towards the water, width, depth, roof elevation
  [-139,-5,24,31,57],[-52,-14,23,29,53],[-29,-16,13,25,48],
  [27,-21,28,24,52],[18,10,31,19,37],[128,2,25,40,86]
]
export function pauliFloor(x,z) {
  const u=(x+3600)*c-(z+1463)*s,v=(x+3600)*s+(z+1463)*c
  if(u<-168||u>149||v<-36||v>25)return
  if(slabs.some(([x,z,w,d])=>Math.abs(u-x)<w/2+.24&&Math.abs(v-z)<d/2+.24))return null
  return 16.25
}
export const westEnd=-6220,eastEnd=-5550
export const coast=x=>-1140.6-(x+6130)*.008-Math.max(0,x+5855)*.165+2
export const breadth=x=> (61+6*Math.sin(x*.021)+2.4*Math.cos(x*.054))*
  Math.sqrt(Math.min(1,Math.max(0,1-(Math.max(0,64-Math.min(x-westEnd,eastEnd-x))/64)**2)))
export function sand(x,z){
  const u=Math.min(1.05,Math.max(0,(z-coast(x))/Math.max(.01,breadth(x))))
  return 5.57-5.73*u+Math.sin(u*Math.PI)*(.37+.17*Math.sin(x*.38))
}
export const piers=[-6091,-5749]
export const jetty=-979
export const beacons=[-6190,-5655]
export function strandFloor(x,z){
  if(x<westEnd||x>eastEnd||z<-1210||z>-967)return
  const d=z-coast(x)
  if(d<-7)return
  if(Math.abs(z-jetty)<5.4&&x>=beacons[0]-5&&x<=beacons[1]+5) {
    if(beacons.some(u=>Math.hypot(u-x,z-jetty)<3.54))return null
    return 5.57
  }
  if(piers.some(u=>Math.abs(u-x)<2.78)&&z<jetty)return 5.57
  if(d<5)return 5.57
  if(d<breadth(x)-.3)return Math.max(.25,sand(x,z))
  if(d>0)return null
}
export const promenade={
  title:'Seebrücke',length:488,start:93,speed:3.1,
  point:m=>[-6170+m,7.25,jetty-3.72]
}
