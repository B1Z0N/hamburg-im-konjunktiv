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

const worldBox=[-122000,-72000,24000,32000]
const worldView=[-49000,-20000,144000]
const regionWindows=[
  {id:26,label:'Neuwerk',count:1,box:areas[26].box},
  {id:32,label:'Tinsdal',count:1,box:areas[32].box},
  {id:0,label:'Hamburg',count:32,box:areas[0].box},
  {id:18,label:'Allermöhe',count:1,box:areas[18].box}
]
const inAnyBox=(x,z)=>regionWindows.some(({box:[a,b,c,d]})=>x>=a&&x<=c&&z>=b&&z<=d)
export function installChart(panel,state,viewer,select,free){
  const el=panel.querySelector('.map-lg')
  const svg=el.querySelector('svg')
  const positionArea=()=>{
    const {x,z}=viewer.camera.position
    return regionAt(x,z)||(x<-3550?1:0)
  }
  let region=positionArea()
  let [x,z,width]=areas[region].view,drag=null
  const overviewMode=()=>width>22000
  const picker=panel.querySelector('.map-areas')
  picker.innerHTML='<button data-region="all">'+t('Alle Regionen','All regions')+'</button>'+
    Object.entries(areas).map(([id,a])=>'<button data-region="'+id+'">' +t(a.name)+'</button>').join('')
  picker.onclick=e=>{
    const button=e.target.closest('button[data-region]')
    if(!button)return
    if(button.dataset.region==='all'){showAll();return}
    region=+button.dataset.region
    reset()
  }
  function showAll(){
    ;[x,z,width]=worldView
    draw()
  }
  function reset(){
    ;[x,z,width]=areas[region].view
    draw()
  }
  function maxWidth(){
    return worldView[2]
  }
  const ratio=.8
  const overview=svgEl('g',{class:'map-overview'})
  overview.append(svgEl('path',{
    class:'elbe-link',
    d:'M10000 4400Q4500 1800 -3000 -1000Q-10500 -2400 -18000 -2700Q-56000 -11000 -102000 -42000'
  }))
  const regionNodes=regionWindows.map(win=>{
    const [a,b,c,d]=win.box
    const g=svgEl('g',{class:'region-node','data-jump-region':win.id,role:'button',tabindex:'0','aria-label':t(win.label)})
    const rect=svgEl('rect',{x:a,y:b,width:c-a,height:d-b,class:'region-frame'})
    const pill=svgEl('g',{class:'region-pill',transform:`translate(${(a+c)/2} ${(b+d)/2})`})
    const labelText=win.id===0?`${t('Hamburg')} (${win.count})`:t(win.label)
    const pillW=Math.max(70,labelText.length*7.2+22)
    pill.append(
      svgEl('rect',{x:-pillW/2,y:-14,width:pillW,height:28,rx:14}),
      Object.assign(svgEl('text',{x:0,y:4.2,'text-anchor':'middle','font-size':11.5,'font-weight':750}),{textContent:labelText})
    )
    const sub=svgEl('text',{x:(a+c)/2,y:b,class:'region-distance','text-anchor':'middle','font-size':10,'font-weight':650})
    sub.textContent=win.id===26?'~110 km NW':win.id===32?'~18 km W':win.id===18?t('~10 km SO','~10 km SE'):''
    g.append(rect,pill,sub)
    g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();region=win.id;reset()}}
    overview.append(g)
    return {...win,g,rect,pill,sub}
  })
  const markers=[]
  const group=svgEl('g',{class:'pins'})
  svg.removeAttribute('aria-hidden')
  svg.setAttribute('aria-label',t('Karte der Projekte'))
  svg.insertBefore(overview,svg.querySelector('.position'))
  svg.insertBefore(group,svg.querySelector('.position'))
  for(const [key,[a,b]] of Object.entries(pins)){
    const id=Number(key),title=studyCopy(id).name
    const g=svgEl('g',{'data-pin':id,role:'button',tabindex:'0','aria-label':title})
    const code=collectionCodeOf(id)
    const tx=svgEl('text',{x:0,y:3.64,'font-size':code.length>2?8.3:10.2,'font-weight':800,'text-anchor':'middle'})
    const tip=svgEl('title',{})
    tip.textContent=title
    tx.textContent=code
    g.append(tip,svgEl('circle',{r:11.2,'stroke-width':1.4}),tx)
    group.append(g)
    const stem=svgEl('line',{stroke:'#785248','stroke-width':1,'pointer-events':'none'})
    group.prepend(stem)
    markers.push({g,a,b,stem})
    g.onkeydown=e=>{
      if(e.key==='Enter'||e.key===' '){e.preventDefault();select(id)}
    }
  }
  function activeAreaId(){
    if(overviewMode())return 'all'
    const r=regionAt(x,z)
    return String(r||(x<-3550?1:0))
  }
  function draw(){
    const height=width*ratio
    const [x0,z0,x1,z1]=worldBox
    x=clamp(x,x0+width/2,x1-width/2)
    z=clamp(z,z0+height/2,z1-height/2)
    const active=activeAreaId()
    for(const button of picker.children)button.setAttribute('aria-pressed',button.dataset.region===active)
    svg.setAttribute('viewBox',`${x-width/2} ${z-height/2} ${width} ${height}`)
    const s=width/Math.max(240,el.clientWidth)
    const isOverview=overviewMode()
    overview.style.display=isOverview||width>12000?'':'none'
    const elbe=overview.querySelector('.elbe-link')
    elbe.style.display=isOverview?'':'none'
    elbe.setAttribute('stroke-width',Math.max(18,s*2.2))
    elbe.setAttribute('stroke-dasharray',`${s*8} ${s*6}`)
    for(const node of regionNodes){
      const [a,b,c,d]=node.box
      node.rect.setAttribute('stroke-width',s*1.6)
      node.rect.setAttribute('stroke-dasharray',`${s*5} ${s*4}`)
      node.pill.style.display=isOverview?'':'none'
      node.sub.style.display=isOverview&&node.sub.textContent?'':'none'
      // Keep pills clear of the mapped windows and the live camera arrow.
      const offsetY=node.id===0?-28*s:node.id===18?28*s:node.id===32?26*s:34*s
      node.pill.setAttribute('transform',`translate(${(a+c)/2} ${clamp((b+d)/2+offsetY,z-height/2+20*s,z+height/2-20*s)}) scale(${s})`)
      node.sub.setAttribute('transform',`translate(${(a+c)/2} ${clamp((b+d)/2+offsetY+(node.id===0?-22*s:26*s),z-height/2+14*s,z+height/2-8*s)}) scale(${s})`)
      node.sub.setAttribute('x',0);node.sub.setAttribute('y',0)
      node.g.setAttribute('tabindex',isOverview?'0':'-1')
    }
    group.style.display=isOverview?'none':''
    const visible=[]
    if(!isOverview){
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
    }
    const bar=el.querySelector('.map-scale')
    const m=width>90000?25000:width>45000?10000:width>20000?5000:width>9500?2000:width>3500?500:width>1700?250:width>850?100:50
    bar.style.width=100*m/width+'%'
    bar.textContent=m>=1000?(m/1000)+' km':m+' m'
    el.querySelector('.position').style.setProperty('--pos-size',Math.max(.55,width/5100))
    for(const b of panel.querySelectorAll('[data-step]')){
      if(b.dataset.step==='in')b.disabled=width<=530
      if(b.dataset.step==='out')b.disabled=width>=maxWidth()
    }
  }
  function zoom(change,u=0,v=0){
    const w=clamp(width*change,530,maxWidth())
    x+=(width-w)*u;z+=(width-w)*v
    width=w;draw()
  }
  panel.querySelector('.map-actions').onclick=e=>{
    const action=e.target.closest('button')?.dataset.step
    if(action==='in'||action==='out')zoom(action==='in'?.62:1/.62)
    if(action==='reset')showAll()
    if(action==='here'){region=positionArea();({x,z}=viewer.camera.position);width=Math.max(1580,areas[region].view[2]*.35);draw()}
  }
  function local(e){
    const b=el.getBoundingClientRect()
    return [(e.clientX-b.x)/b.width-.5,((e.clientY-b.y)/b.height-.5)*ratio]
  }
  el.onwheel=e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY*.0025,-.6,.6)),...local(e))}
  el.onpointerdown=e=>{
    if(drag||e.button!==0)return
    el.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x,z,point:local(e),pin:e.target.closest('[data-pin]')?.dataset.pin,jumpRegion:e.target.closest('[data-jump-region]')?.dataset.jumpRegion,moved:false}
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
      else if(drag.jumpRegion!=null&&overviewMode()){region=+drag.jumpRegion;reset()}
      else{
        const cx=x+u*width,cz=z+v*width
        if(inAnyBox(cx,cz))free(cx,cz)
      }
    }
    drag=null
  }
  el.onlostpointercapture=el.onpointercancel=()=>{drag=null}
  draw()
}
