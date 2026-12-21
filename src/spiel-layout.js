// The competition plan has two plates either side of Taubenstraße.
// Use its proportions along the measured street axis and round to metres.
// The western climb reaches 4 m. The terrace depths are illustrative.
export const plazaOrigin=[-3073,-1841.5],plazaAngle=.1775
const c=Math.cos(plazaAngle),s=Math.sin(plazaAngle)
export const west=-132.6,east=117.6,halfWidth=10.4,westEnd=-2,eastStart=6
export const lightPitch=1.55,westCols=28,eastCols=72,cols=westCols+eastCols,rows=8
export const firstLamp=westEnd-lightPitch*westCols,lampEdge=-3.1
export const plazaWorld=(u,v)=>[plazaOrigin[0]+u*c+v*s,plazaOrigin[1]-u*s+v*c]
export const plazaLocal=(x,z)=>[(x-plazaOrigin[0])*c-(z-plazaOrigin[1])*s,(x-plazaOrigin[0])*s+(z-plazaOrigin[1])*c]
export const rise=u=>4*Math.max(0,Math.min(1,(firstLamp-u)/(firstLamp+112)))
export const plateOffset=u=>u>westEnd+.00001&&u<eastStart-.00001?.106:.155+rise(u)
export const terraces=Array.from({length:10},(_,i)=>[-109+6.6*i,-104.05+6.6*i])
export function plazaFloor(x,z,terrain,proposed){
  const [u,v]=plazaLocal(x,z)
  if(Math.abs(v)>10.8||Math.abs(u)>148)return
  if(!proposed){
    if(Math.abs(v)<8.6&&(Math.abs(u+42)<7.5||Math.abs(u-84)<7.5))return null
    return terrain(x,z)+.155
  }
  if(Math.abs(v)>halfWidth||u<west||u>east)return
  if(v< -5.2&&terraces.some(([a,b])=>u>a&&u<b))return null
  return terrain(x,z)+plateOffset(u,v)
}

export function lightCell(i,j){
  const u=(i<westCols?firstLamp+i*lightPitch:eastStart+(i-westCols)*lightPitch)+.5*lightPitch
  return [u,lampEdge+(j+.5)*lightPitch]
}
