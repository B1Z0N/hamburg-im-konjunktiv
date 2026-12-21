// The perspectives show the ramps and an open forecourt. The paving,
// crossings and planting on each bank are illustrative. Stop before the
// nearest block of the optional university scheme on Kleiner Grasbrook.
export const apronDepth=15.4
export const half=32.4,base=5.24
export function forecourtFloor(u,v){
  const at=v<0?-v:v-700
  if(at<=0||at>apronDepth||Math.abs(u)>half)return
  const x=Math.abs(u)
  if((x>6.36&&x<10.14||x>27.76&&x<31.54)&&at>.66&&at<5.61)return null
  return base
}
export function approachHeight(m){
  return 5.08+.189*Math.min(1,Math.max(0,m/2))
}

// These are short, schematic street connections beyond the architectural
// model. At the north bank the surveyed Versmannstraße crosses the bridge
// axis diagonally. On the south, the street follows the quay approximately.
export const roadLimits=end=>end<0?[-69,110]:[-82,144]
export const roadCentre=(end,u)=>end<0?64-.626*u:56+.49*u
export const corridor=11.8
export const approachEnd=(end,u)=>roadCentre(end,u)-corridor
export const roadV=(end,d)=>end<0?-d:700+d
export const planted=(u,d,end)=>Math.abs(Math.abs(u)-8.5)<2.06&&d>apronDepth+1.6&&d<approachEnd(end,Math.sign(u)*8.5)-3.4
export function streetFloor(u,v,campus){
  if(v>32&&v<700)return
  const end=v<=32?-1:1,d=end<0?-v:v-700
  if(end===1&&campus)return
  const [a,b]=roadLimits(end)
  if(u<a||u>b)return
  const offset=d-roadCentre(end,u)
  if(Math.abs(offset)<=corridor+3.45)return base
  if(d<apronDepth||Math.abs(u)>half||d>approachEnd(end,u))return
  if(planted(u,d,end))return null
  return base
}

// Concentric, tangent circular turns. Offsetting the two lanes along the
// street normal keeps their centres 3.93 m apart even at the skew junction.
export const laneU=lane=>15.25+3.93*lane
export const cruise=lane=>lane?9:12
export function bend(end,u,lane){
  const sign=Math.sign(u),slope=end<0?-.626:.49
  const norm=Math.hypot(1,slope),offset=3.85+3.93*lane*norm
  const depth=x=>roadCentre(end,x)-offset
  const radius=12.83-3.93*lane,angle=Math.acos(slope*sign/norm)
  const start=depth(u)-radius*Math.tan(angle/2)
  const link=start+angle*radius
  const exit=u+sign*radius*(1-Math.cos(angle))
  const last=roadLimits(end)[+(sign>0)]
  const length=link+Math.abs(last-exit)*norm
  const point=m=>{
    if(m<start)return [u,roadV(end,m)]
    if(m>link){
      const x=exit+sign*(m-link)/norm
      return [x,roadV(end,depth(x))]
    }
    const a=(m-start)/radius
    return [u+sign*radius*(1-Math.cos(a)),roadV(end,start+radius*Math.sin(a))]
  }
  // Express travel time in equivalent metres at cruise speed. Slow down
  // before the bend and accelerate back at a constant longitudinal rate.
  const speed=cruise(lane),ratio=Math.sqrt(2.25*radius)/speed
  const run=Math.min(start,length-link,speed*speed*(1-ratio*ratio)/5.2)
  const brake=2*run/(1+ratio),approach=start-run
  const arc=(link-start)/ratio
  const span=length+2*(brake-run)+arc-(link-start)
  const slow=t=>t*(1-(1-ratio)*.5*t/brake)
  function distance(t){
    if(t<approach)return t
    const elapsed=t-approach
    if(elapsed<brake)return approach+slow(elapsed)
    if(elapsed<brake+arc)return start+(elapsed-brake)*ratio
    if(elapsed<2*brake+arc)return link+run-slow(2*brake+arc-elapsed)
    return length+(t-span)
  }
  return {length,radius,start,link,point,span,distance}
}
