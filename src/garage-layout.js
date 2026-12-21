// Section through a possible two-level garage beneath the western Binnenalster.
// Rectangular study envelope 198 × 288 m. This is not a surveyed footprint.
export const garageAngle=-24*Math.PI/180
const c=Math.cos(garageAngle),s=Math.sin(garageAngle)
export const garageWorld=(u,v)=>[-1120+u*c+v*s,-2480+v*c-u*s]
export const garageLocal=(x,z)=>[(x+1120)*c-(z+2480)*s,(z+2480)*c+(x+1120)*s]
export const levels=[-6.5,-11]
export const baysPerFloor=10*100*2
export function carAt(floor,aisle,side,index){
  // Identical sampling for geometry and pedestrian movement.
  const key=floor*4229+aisle*619+side*229+index*11
  return ((Math.imul(key,1597334677)>>>0)/4294967296)<.285
}
export function parkingFloor(x,z,h){
  const [u,v]=garageLocal(x,z)
  if(Math.abs(u)>97.8||Math.abs(v)>142.7)return null
  const level=h<-7.4?1:0
  const i=Math.round((u+81)/18)
  const du=u+81-i*18
  if(i>=0&&i<10&&Math.abs(du)>3.47&&Math.abs(du)<8.7&&Math.abs(v)>=6&&Math.abs(v)<=136){
    const j=Math.floor((Math.abs(v)-6)/2.6)+(v<0?50:0)
    if(carAt(level,i,Math.sign(du),j))return null
  }
  if(Math.abs(du)>8.35 && Math.abs(v)<138 && Math.abs((Math.abs(v)-6)/13-Math.round((Math.abs(v)-6)/13))<.055)return null
  return levels[level]
}
