import {t} from './i18n.js'
import {studyCopy} from './content.js'
import {areas,regionAt} from './regions.js'
import {alternatives,clamp} from './model.js'
import {collectionCodeOf} from './catalog.js'

const pins={
  37:[-3730,-1410],
  36:[-1863,-1137],
  32:[-18400,-3000],
  26:[-104810,-45508],
  18:[9928,4271],
  3:[1344,-680],
  21:[672,-570],
  39:[339,-1649],2:[318,-1722],7:[-401,-2249],10:[-5701,-2077],17:[-5280,-2131],
  8:[-621,-2577],9:[-446,-1534],12:[-1337,-1024],
  16:[-3610,-1451],19:[-5880,-1103],
  27:[-4779,1247],
  1:[759,-374],4:[-110,-496],5:[-774,-824],6:[-2160,-1423],
  11:[-1725,-916],13:[-3160,-1791],14:[-961,-1812],15:[-274,-1723],
  20:[-620,-1825],22:[-610,-11],23:[290,50],24:[-1709,-2754],
  25:[-2112,-780],28:[-1140,-2480],29:[496,-1252],30:[-451,-2210],31:[-2619,-1159]
}
// A free click changes which project's viewpoints are offered, never the
// combination on the ground. Keep the chosen member of a competing pair.
export function nearestStudy(x,z,selection){
  const region=regionAt(x,z)
  let distance=Infinity,id
  for(const [key,[a,b]] of Object.entries(pins)){
    const n=Number(key)
    if(regionAt(a,b)!==region)continue
    const d=(x-a)**2+(z-b)**2
    if(d<distance){distance=d;id=n}
  }
  return selection.has(alternatives[id])?alternatives[id]:id
}
const ns='http://www.w3.org/2000/svg'
function svgEl(tag,attrs){
  const node=document.createElementNS(ns,tag)
  for(const [k,v] of Object.entries(attrs))node.setAttribute(k,String(v))
  return node
}

export function installChart(panel,state,viewer,select,free){
  const el=panel.querySelector('.map-lg')
  const svg=el.querySelector('svg')
  const positionArea=()=>{
    const {x,z}=viewer.camera.position
    return regionAt(x,z)||(x<-3550?1:0)
  }
  let region=positionArea()
  let [x,z,width]=areas[region].view,drag=null
  const picker=panel.querySelector('.map-areas')
  picker.innerHTML=Object.entries(areas).map(([id,a])=>'<button data-region="'+id+'">' +t(a.name)+'</button>').join('')
  picker.onclick=e=>{
    const button=e.target.closest('button[data-region]')
    if(!button)return
    region=+button.dataset.region
    reset()
  }
  function reset(){
    ;[x,z,width]=areas[region].view
    draw()
  }
  function maxWidth(){
    const [a,b,c,d]=areas[region].box
    return Math.min(c-a,(d-b)/.8)
  }
  const ratio=.8
  const markers=[]
  const group=svgEl('g',{class:'pins'})
  svg.removeAttribute('aria-hidden')
  svg.setAttribute('aria-label',t('Karte der Projekte'))
  svg.insertBefore(group,svg.querySelector('.position'))
  for(const [key,[a,b]] of Object.entries(pins)){
    const id=Number(key),title=studyCopy(id).name
    const g=svgEl('g',{'data-pin':id,role:'button',tabindex:'0','aria-label':title})
    const code=collectionCodeOf(id)
    const t=svgEl('text',{x:0,y:3.64,'font-size':code.length>2?8.3:10.2,'font-weight':800,'text-anchor':'middle'})
    const tip=svgEl('title',{})
    tip.textContent=title
    t.textContent=code
    g.append(tip,svgEl('circle',{r:11.2,'stroke-width':1.4}),t)
    group.append(g)
    const stem=svgEl('line',{stroke:'#785248','stroke-width':1,'pointer-events':'none'})
    group.prepend(stem)
    markers.push({g,a,b,stem})
    g.onkeydown=e=>{
      if(e.key==='Enter'||e.key===' '){e.preventDefault();select(id)}
    }
  }
  function draw(){
    const height=width*ratio
    const [x0,z0,x1,z1]=areas[region].box
    x=clamp(x,x0+width/2,x1-width/2)
    z=clamp(z,z0+height/2,z1-height/2)
    for(const button of picker.children)button.setAttribute('aria-pressed',+button.dataset.region===region)
    svg.setAttribute('viewBox',`${x-width/2} ${z-height/2} ${width} ${height}`)
    const s=width/Math.max(240,el.clientWidth)
    const visible=[]
    for(const marker of markers){
      const {g,a,b,stem}=marker
      const fits=Math.abs(x-a)<width/2&&Math.abs(z-b)<height/2
      g.style.display=fits?'':'none'
      stem.style.display='none'
      g.setAttribute('tabindex',fits?'0':'-1')
      if(fits)visible.push({...marker,u:a,v:b})
    }
    // Spread only the numbered circles in screen space. A leader line
    // preserves their actual sites when projects share a street.
    for(let i=0;i<32;i++)for(const [n,p] of visible.entries()){
      for(let j=0;j<n;j++){
        const q=visible[j],dx=p.u-q.u,dz=p.v-q.v,len=Math.hypot(dx,dz)||.01
        const shift=Math.max(0,27*s-len)*.51/len
        p.u+=dx*shift;p.v+=dz*shift;q.u-=dx*shift;q.v-=dz*shift
      }
      p.u=clamp(p.u,x-width/2+13*s,x+width/2-13*s)
      p.v=clamp(p.v,z-height/2+13*s,z+height/2-13*s)
    }
    for(const {g,stem,a,b,u,v} of visible){
      g.setAttribute('transform',`translate(${u} ${v}) scale(${s})`)
      if(Math.hypot(u-a,v-b)>12*s){
        stem.style.display=''
        for(const [k,val] of Object.entries({x1:a,y1:b,x2:u,y2:v,'stroke-width':s}))stem.setAttribute(k,val)
      }
    }
    const bar=el.querySelector('.map-scale')
    const m=width>9500?2000:width>3500?500:width>1700?250:width>850?100:50
    bar.style.width=100*m/width+'%'
    bar.textContent=m+' m'
    el.querySelector('.position').style.setProperty('--pos-size',Math.min(1.05,width/5100))
    for(const b of panel.querySelectorAll('[data-step]')){
      if(b.dataset.step==='in')b.disabled=width===530
      if(b.dataset.step==='out')b.disabled=width===maxWidth()
    }
  }
  function zoom(change,u=0,v=0){
    const w=clamp(width*change,530,maxWidth())
    x+=(width-w)*u;z+=(width-w)*v
    width=w;draw()
  }
  panel.querySelector('.map-actions').onclick=e=>{
    const action=e.target.closest('button')?.dataset.step
    if(action==='in'||action==='out')zoom(action==='in'?.65:1/.65)
    if(action==='reset')reset()
    if(action==='here'){region=positionArea();({x,z}=viewer.camera.position);width=1580;draw()}
  }
  function local(e){
    const b=el.getBoundingClientRect()
    return [(e.clientX-b.x)/b.width-.5,((e.clientY-b.y)/b.height-.5)*ratio]
  }
  el.onwheel=e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY*.002,-.5,.5)),...local(e))}
  el.onpointerdown=e=>{
    if(drag||e.button!==0)return
    el.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x,z,point:local(e),pin:e.target.closest('[data-pin]')?.dataset.pin,moved:false}
  }
  el.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return
    const [u,v]=local(e),a=u-drag.point[0],b=v-drag.point[1]
    if(Math.hypot(a,b)*el.clientWidth>4)drag.moved=true
    if(drag.moved){x=drag.x-width*a;z=drag.z-width*b;draw()}
  }
  el.onpointerup=e=>{
    if(drag?.id!==e.pointerId)return
    if(!drag.moved){
      const [u,v]=drag.point
      if(drag.pin)select(Number(drag.pin))
      else free(x+u*width,z+v*width)
    }
    drag=null
  }
  el.onlostpointercapture=el.onpointercancel=()=>{drag=null}
  draw()
}
