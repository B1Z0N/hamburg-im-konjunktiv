import {t,locale,localize} from './i18n.js'
import {pictureGuide} from './illustrations.js'
import './style.css'
import './atlas.css'
import * as T from 'three'
import {pontoons} from './piers.js'
import {afterDark} from './facade-surfaces.js'
import {panoramaFor} from './panoramas.js'
import {restore} from './views.js'
import {locationView,atlasPanels} from './links.js'
import {regionAt} from './regions.js'
import {presets} from './model.js'
import {materials,pier} from './materials.js'
import {city} from './city.js'
import {atmosphere} from './atmosphere.js'
import {projects} from './projects.js'
import {grasbrookQuay} from './grasbrook-quay.js'
import {reeperbahn} from './spiel.js'
import {harbour} from './harbour.js'
import {navigation} from './navigation.js'
import {exportImage} from './postcard.js'
import {setupUI,$} from './ui.js'

async function start(){
  const state={id:4,variant:0,shut:false,lettering:null,active:new Set([4]),selection:new Set([4]),view:0,time:0,modal:false,split:false,ratio:0}
  const lean=matchMedia('(pointer:coarse)').matches || navigator.hardwareConcurrency<5
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(51,1,.25,16500)
  const canvas=$('scene')
  const renderer=new T.WebGLRenderer({canvas,antialias:!lean,powerPreference:lean?'low-power':'high-performance'})
  let contextLost=false
  let frameWidth=0,frameHeight=0
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault()
    contextLost=true
    const loading=$('loading')
    if(!loading)return
    if($('panel')?.open)$('panel').close()
    loading.hidden=false
    loading.classList.remove('done')
    showLoadError('Die 3D-Grafik wurde vom Browser unterbrochen. Versuche es erneut oder öffne den Bildband.')
  })
  function size(){
    const width=canvas.clientWidth,height=canvas.clientHeight
    if(!width||!height||contextLost)return
    if(width===frameWidth&&height===frameHeight)return
    frameWidth=width;frameHeight=height
    camera.aspect=width/height
    camera.fov=Math.min(87,Math.max(51,2*Math.atan(Math.tan(Math.PI/6)/camera.aspect)*180/Math.PI))
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(devicePixelRatio,lean?1.65:1.75,Math.sqrt((lean?1600000:3000000)/(width*height))))
    renderer.setSize(width,height,false)
  }
  size();window.addEventListener('resize',size)
  new ResizeObserver(size).observe(canvas)
  const setProgress=v=>{const progress=$('loading')?.querySelector('progress');if(progress)progress.value=v}
  const sky=atmosphere(scene,renderer,lean)
  setProgress(6)
  const core=new T.Group()
  scene.add(core)
  const initialPanorama=panoramaFor(location.hash)
  const initialLink=locationView(location.hash)
  const initialId=initialPanorama?.id??initialLink?.id??4
  const initialPos=initialPanorama?.eye??presets[initialId]?.[initialLink?.view??1]?.[2]??[-120,0,-510]
  let streamTimer=0
  const streamEl=$('stream-status')
  const streamFill=streamEl?.querySelector('.stream-bar i')
  const streamText=streamEl?.querySelector('.stream-text')
  function onBgProgress(done,total){
    if(!streamEl)return
    if(done>=total){
      if(streamFill)streamFill.style.width='100%'
      streamEl.classList.add('done')
      setTimeout(()=>{streamEl.hidden=true},400)
      return
    }
    streamEl.hidden=false
    streamEl.classList.remove('done')
    const pct=Math.round(done/Math.max(1,total)*100)
    if(streamFill)streamFill.style.width=pct+'%'
    if(streamText)streamText.textContent=t('Stadtmodell')+' · '+pct+' %'
  }
  const [data]=await Promise.all([city(core,n=>setProgress(6+n*80),lean,scene,renderer,{
    initialId,initialPos,onBgProgress,
    onStream:()=>{
      refreshBaseline=true
      if(!streamTimer)streamTimer=setTimeout(()=>{streamTimer=0;renderer.shadowMap.needsUpdate=true},450)
    }
  }),materials()])
  if(contextLost)return
  pier(core)
  pontoons(core,data.map.docks,data.walk)
  reeperbahn(core)
  const quay=grasbrookQuay(core)
  const models=projects(scene,data.map,(id,m)=>{
    m.day?.(state.time)
    m.variant?.(state.variant)
    if(id===13)m.write(state.lettering)
    if(id===32)m.tick(false)
    if(id===26)m.tick()
  })
  const boats=harbour(core)
  setProgress(92)
  let ui
  const nav=navigation(camera,canvas,data.walk,state,msg=>ui?.notify(msg),()=>ui?.update())
  let baselineShadow=null,refreshBaseline=true
  function focus(a,b,radius=430){
    refreshBaseline=true
    if(Number.isFinite(a)&&Number.isFinite(b)){sky.focus(a,b,radius);return}
    const [x,z,r]=({39:[336,-1660,210],37:[-3730,-1428,210],36:[-1863,-1137,339],32:[-18400,-2450,1285],26:[-104650,-45995,2280],18:[9941,4284,830],3:[1352,-700,284],21:[700,-445,465],2:[326,-1660,199],7:[-426,-2193,113],10:[-5615,-2088,150],17:[-5298,-2137,324],8:[-628,-2577,160],9:[-492,-1592,204],12:[-1440,-955,371],16:[-3600,-1463,320],19:[-5890,-1050,581],27:[-4779,1247,693],1:[899,-248,568],4:[-120,-510,510],5:[-771,-717,260],6:[-2100,-1380,238],11:[-1785,-935,265],13:[-3073,-1841,245],14:[-915,-1842,165],15:[-396,-1829,227],20:[-623,-1805,137],22:[-610,-25,690],23:[80,20,650],24:[-1918,-2500,953],25:[-2040,-954,407],28:[-1120,-2480,345],29:[-184,-1960,337],30:[-946,-2150,592],31:[-2520,-1252,845]})[state.id]
    sky.focus(x,z,r)
  }
  let here=0
  function show(set){
    here=regionAt(camera.position.x,camera.position.z)
    core.visible=!here
    for(const id of set)models.ensure(id)
    for(const [id,m] of models.loaded())m.group.visible=set.has(id)&&(here?here===id:![18,26,32].includes(id))
    quay.visible=!set.has(23)
    models.peek(4)?.section(set)
    sky.section(set,camera)
    data.update(set,state.time,here)
  }
  function sync(){
    refreshBaseline=true
    for(const id of state.active)models.ensure(id)
    for(const [id,m] of models.loaded()){
      m.day?.(state.time)
      m.variant?.(state.variant)
    }
    models.peek(13)?.write(state.lettering)
    afterDark.value=[0,.17,1][state.time]
    sky.day(state.time)
    show(state.active)
  }
  // Two full projections with the very same pose and time. Each half gets
  // its own depth map, so removing a project also removes its cast shadow.
  const baseline=new Set()
  function render(){
    if(here!==regionAt(camera.position.x,camera.position.z))show(state.active)
    const nextNear=nav.mode==='walk'?.35:Math.max(.45,Math.min(3.5,(camera.position.y-6)*.035))
    if(Math.abs(camera.near-nextNear)>.05){camera.near=nextNear;camera.updateProjectionMatrix()}
    if(!state.split){renderer.render(scene,camera);return}
    const designShadow=sky.shadow.map
    const dirty=renderer.shadowMap.needsUpdate
    const w=frameWidth,h=frameHeight,x=Math.round((1-state.ratio)*w)
    renderer.setScissorTest(true)
    renderer.setScissor(x,0,w-x,h)
    show(baseline)
    sky.shadow.map=baselineShadow
    renderer.shadowMap.needsUpdate=refreshBaseline
    renderer.render(scene,camera)
    baselineShadow=sky.shadow.map
    refreshBaseline=false
    sky.shadow.map=designShadow
    renderer.shadowMap.needsUpdate=dirty
    show(state.active)
    renderer.setScissor(0,0,x,h)
    renderer.render(scene,camera)
    renderer.setScissorTest(false)
  }
  let spotToken=0,spotShowTimer=0,spotHideTimer=0
  async function ensureReady(id,x,z){
    const p=presets[id]?.[0]?.[2]||presets[id]?.[0]?.[1]
    const tx=Number.isFinite(x)?x:(p?p[0]:-120)
    const tz=Number.isFinite(z)?z:(p?p[2]:-510)
    const pending=data.ensureAt?.(tx,tz,id)
    if(!pending)return
    const token=++spotToken
    clearTimeout(spotShowTimer);clearTimeout(spotHideTimer)
    const overlay=$('spot-loading')
    let shownAt=0
    if(overlay){
      const label=overlay.querySelector('p')
      if(label)label.textContent=t('Ansicht wird geladen …')
      spotShowTimer=setTimeout(()=>{
        if(token!==spotToken)return
        shownAt=performance.now()
        overlay.hidden=false
        requestAnimationFrame(()=>{if(token===spotToken)overlay.classList.add('show')})
      },180)
    }
    try{await pending}finally{
      clearTimeout(spotShowTimer)
      if(token===spotToken&&overlay){
        if(!shownAt){
          overlay.classList.remove('show')
          overlay.hidden=true
        }else{
          const wait=Math.max(0,220-(performance.now()-shownAt))
          spotHideTimer=setTimeout(()=>{
            if(token!==spotToken)return
            overlay.classList.remove('show')
            spotHideTimer=setTimeout(()=>{if(token===spotToken)overlay.hidden=true},200)
          },wait)
        }
      }
    }
  }
  function snapshot(){render();exportImage(canvas,state,nav)}
  const viewer={map:data.map,nav,camera,sync,focus,snapshot,ensureReady}
  ui=setupUI(state,viewer)
  async function openView(){
    ui.close()
    const panorama=panoramaFor(location.hash)
    if(panorama){
      await ensureReady(panorama.id,panorama.eye[0],panorama.eye[2])
      if(restore(panorama,state,viewer)){ui.identify(location.hash);ui.update();return}
    }
    const link=locationView(location.hash)
    const {id,view,design,split,time,ratio=split?.5:design?0:1}=link||locationView('#04-2')
    await ensureReady(id)
    Object.assign(state,{id,view,split,time,ratio,variant:0,shut:false,lettering:null,active:new Set([id]),selection:new Set([id])})
    // Compose the viewpoint in the proposed world first. Turning off its floor
    // must keep the original eye height, even above water or inside a tunnel.
    nav.jump(id,view,true)
    if(!design){state.active.clear();nav.changeWorld()}
    sync();focus();ui.update()
    const panel=atlasPanels.get(location.hash)
    if(panel==='credits')ui.credits()
    else if(panel)ui.catalog(false,panel)
    else if(!link&&location.hash)ui.notify('Unbekannter Blickpunkt · Die Living Bridge ist geöffnet.')
  }
  window.addEventListener('hashchange',openView)
  await openView()
  let prev=0,last=0,clock=0,shadowTime=0
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches
  function loop(now){
    if(contextLost)return
    requestAnimationFrame(loop)
    if(document.hidden)return
    if(!nav.moving && now-prev<1000/(state.modal?5:30)-1)return
    const dt=Math.min(.09,(now-prev)/1000)
    prev=now
    nav.tick(dt,now)
    if(!still&&!state.modal)clock+=dt
    if(state.active.has(32)&&models.get(32).tick(state.shut,still?null:dt)){
      if(here===32&&(now-shadowTime>110||still)){
        renderer.shadowMap.needsUpdate=true
        shadowTime=now
      }
    }
    sky.tick(clock);boats(clock)
    if(!here&&state.active.has(4))models.get(4).tick(clock,state.active.has(23))
    for(const id of [25,28])if(state.active.has(id))models.get(id).tick(camera)
    sky.section(state.active,camera)
    if(state.active.has(13))models.get(13).tick(clock,camera)
    if(state.active.has(26))models.get(26).tick(state.track?.id===26?state.track.distance:undefined)
    for(const id of [29,30])if(state.active.has(id))models.get(id).tick(state.track?.id===id&&!nav.transitioning?state.track.distance:undefined)
    if(state.active.has(31))models.get(31).tick(clock,state.track?.id===31&&!nav.transitioning?state.track.distance:undefined)
    if(now-last>65){ui.mapUpdate();last=now}
    render()
  }
  // Compile shaders for the opening view behind #loading so first frame is instant.
  renderer.compile(scene,camera)
  if(import.meta.env.DEV)window.atlas={state,nav,camera,renderer,scene,models,data}
  renderer.render(scene,camera)
  setProgress(100)
  requestAnimationFrame(()=>{
    $('loading').classList.add('done')
    setTimeout(()=>{if(!contextLost)$('loading').hidden=true},600)
    requestAnimationFrame(loop)
  })
}
function showLoadError(message){
  document.documentElement.lang=locale()
  const load=$('loading')
  if(!load||load.querySelector('[data-retry]'))return
  load.querySelector('p').textContent=t(message)
  load.querySelector('progress')?.remove()
  const b=document.createElement('button');b.className='primary';b.textContent=t('Erneut versuchen');b.onclick=()=>location.reload()
  b.dataset.retry=''
  const guide=document.createElement('button')
  guide.className='textlink'
  guide.textContent=t('Als Bildband öffnen')
  guide.onclick=pictureGuide
  load.append(b,guide)
}
document.documentElement.lang=locale()
localize(document.getElementById('loading'))
start().catch(e=>{
  console.error(e)
  showLoadError('Das 3D-Modell konnte nicht geladen werden. Du kannst einen neuen Versuch starten oder die Bilder vergleichen.')
})
