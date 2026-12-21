// Scenario 3, figures 77, 80–82 (gmp, 2009). Local x follows the south quay.
// Origin at the proposed square. Distances are an interpretation of the small plan.
const angle=.597
const c=Math.cos(angle),s=Math.sin(angle)
export const campusAngle=angle
export const campusWorld=(u,v)=>[64+u*c-v*s,37+u*s+v*c]
export const campusLocal=(x,z)=>[(x-64)*c+(z-37)*s,-(x-64)*s+(z-37)*c]
export const apron=[[-610,27],[-442,-32],[-263,-119],[-125,-186],[-49,-215],[-3,-218],[84,-229],[242,-253],[475,-274],[511,-274],[511,54],[362,54],[300,32],[-554,32]]
// Parcels and their open courtyards are shared by the scene and the walk mask.
export const buildings=[]
function wing(u,v,w,d,floors,kind=0){
  buildings.push({u,v,w,d,floors,kind})
}
function block(u,v,open,floors,kind){
  wing(u,v-21,60,18,floors,kind)
  for(const sign of [-1,1])wing(u+sign*21,v+9,18,42,floors,kind)
  if(!open)wing(u,v+21,24,18,floors,kind)
}
// The southern strip opens toward the Moldauhafen.
for(let j=-4;j<=4;j++)if(j)block(80*j,0,true,5,j%2===0?1:0)
wing(380,0,16,60,6)
wing(405,0,16,60,6)
wing(470,0,61,60,3,2)
wing(470,0,20,60,26,2)
for(let j=0;j<=7;j++){
  const u=-205+84*j
  if(j===2||j===5)wing(u,-93,19,60,6,1)
  else block(u,-93,false,6,j%3===0?1:0)
}
block(464,-93,false,6,0)
for(const u of [16,93,170]){
  for(const d of [-22,22])wing(u+d,-177,16,60,5,0)
  wing(u,-155,28,16,5,0)
}
wing(-44,-177,16,56,5)
for(const u of [-100,-141])wing(u,-145,17,17,4,0)
wing(469,-178,54,60,3,2)
wing(469,-178,20,60,26,2)
wing(309,-155,176,15,3,1)
wing(406,-185,17,75,3,1)
wing(-264,-69,17,49,5)
wing(-317,-53,90,17,5)
wing(-460,19,137,19,5,1)
wing(-424,-2,65,21,5,1)
export function inPolygon(x,z,points){
  let inside=false
  for(let i=0,j=points.length-1;i<points.length;j=i++){
    const [a,b]=points[i], [u,v]=points[j]
    if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)inside=!inside
  }
  return inside
}
export function campusFloor(x,z){
  const [u,v]=campusLocal(x,z)
  if(u < -610 || v < -274 || u>511 || v>54 || !inPolygon(u,v,apron))return undefined
  for(const b of buildings)
    if(Math.abs(b.u-u)<b.w/2+.24 && Math.abs(b.v-v)<b.d/2+.24)return null
  return 5.19
}
