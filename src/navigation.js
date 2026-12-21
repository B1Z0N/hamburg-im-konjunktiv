import * as T from 'three'
import {plazaWorld} from './spiel-layout.js'
import {vec} from './geometry.js'
import {clamp,eye,floorAt,presets,terrain,tracks} from './model.js'

import {areas,regionAt} from './regions.js'

const tau=2*Math.PI
const shortest=a=>Math.atan2(Math.sin(a),Math.cos(a))
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches

export function navigation(camera,canvas,grid,state,notify,update){
  let mode='orbit',anchor=vec(0,0,0),yaw=0,pitch=0,radius=1,tween=null
  let keys=new Set(), pointers=new Map(), pinch=null, joy=[0,0], suspended=false
  const p=camera.position
  camera.rotation.order='YXZ'
  const floor=(x,z,y=p.y)=>floorAt(x,z,state.active,grid,y)
  function apply(){camera.rotation.set(pitch,-yaw,0,'YXZ')}
  function forward(){return vec(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch))}
  function setMode(next){
    if(mode===next)return
    mode=next
    update()
  }
  function stop(){
    tween=null
    if(mode==='orbit')radius=p.distanceTo(anchor)
  }
  function leaveTrack(){
    if(!state.track)return
    state.track=null
    if(state.view===2)state.view=-1
    update()
  }
  function changeTrack(position){
    if(!state.track)return
    stop()
    const {id}=state.track,track=tracks[id]
    const next=clamp(position,0,track.length)
    if(track.bearing)yaw+=shortest(track.bearing(next)-track.bearing(state.track.distance))
    state.track.distance=next
    p.fromArray(track.point(state.track.distance))
    const h=floor(p.x,p.z)
    setMode(h!==null&&Math.abs(h+eye-p.y)<.2?'walk':'fly')
    if(state.track.distance===track.length)state.track.playing=false
  }
  function visit(x,z){
    state.track=null;state.view=-1
    const south=z>areas[regionAt(x,z)].box[3]-200?-187:187
    const y=terrain(x,z)
    reposition([x,264+y,z+south],[x,y,z],'orbit',false)
  }
  // Fit both light fields between the edge and the controls on narrow screens.
  // Leave the framing alone after a visitor has turned or moved the camera.
  let overhead=null
  function inscriptionView(){
    const [,pos,to]=presets[13][3]
    const scale=Math.tan(camera.fov*Math.PI/360)*camera.aspect
    const width=scale<.62?114:100
    const h=Math.max(pos[1]-to[1],width/scale)
    const u=scale<.62?51:36
    const [x,z]=plazaWorld(u,3.1+Math.hypot(pos[0]-to[0],pos[2]-to[2])*h/(pos[1]-to[1]))
    const [tx,tz]=plazaWorld(u,3.1)
    overhead={position:[x,to[1]+h,z],goal:[tx,to[1],tz]}
    return overhead
  }
  window.addEventListener('resize',()=>{
    if(!overhead||tween||mode!=='fly'||state.id!==13||state.view!==3||p.distanceTo(vec(...overhead.position))>.01)return
    const oldYaw=yaw,oldPitch=pitch
    const {position,goal}=inscriptionView()
    reposition(position,goal,'fly',true)
    yaw=oldYaw;pitch=oldPitch;apply()
  })
  function jump(id,n,instant=false){
    overhead=null
    state.track=(n===2&&tracks[id])?{id,distance:tracks[id].start,playing:false}:null
    if(id===13&&n===3){
      const {position,goal}=inscriptionView()
      return reposition(position,goal,'fly',instant)
    }
    const [,pos,to]=presets[id][n]
    reposition(pos,to,n===0?'orbit':'walk',instant)
  }
  function reposition(pos,to,targetMode,instant){
    keys.clear();suspended=false
    const end=vec(...pos),goal=vec(...to)
    if(targetMode==='walk'){
      const h=floor(end.x,end.z,end.y)
      if(h===null || pos[1]>7 && Math.abs(h+eye-end.y)>1) {
        targetMode='fly'
        if(end.y>0&&end.y<=7)end.y=Math.max(end.y,terrain(end.x,end.z)+eye)
      }
      else end.y=h+eye
    }
    const delta=goal.clone().sub(end)
    const targetYaw=Math.atan2(delta.x,-delta.z)
    const targetPitch=Math.atan2(delta.y,Math.hypot(delta.x,delta.z))
    anchor.copy(goal);radius=delta.length()
    if(regionAt(p.x,p.z)!==regionAt(end.x,end.z))instant=true
    const duration=instant||reduced?0:clamp(450+p.distanceTo(end)*.65,530,1550)
    tween={start:performance.now(),duration,from:p.clone(),end,yaw,dy:shortest(targetYaw-yaw),pitch,dp:targetPitch-pitch,
      arc:instant?0:clamp(p.distanceTo(end)*.22,0,190)}
    setMode(targetMode)
    if(!duration) tick(0,performance.now())
  }
  function changeWorld(){
    if(state.track){
      state.track.playing=false
      if(state.track.id!==state.id)leaveTrack()
    }
    if(mode==='walk' && !tween) {
      const h=floor(p.x,p.z)
      if(h===null || Math.abs(h+eye-p.y)>.65){
        setMode('fly');suspended=true
        notify('Flugmodus · Blickpunkt bleibt erhalten')
      }
    }else if(suspended && mode==='fly'){
      const h=floor(p.x,p.z)
      if(h!==null && Math.abs(h+eye-p.y)<.2){setMode('walk');suspended=false}
    }
    if(tween){
      const h=floor(tween.end.x,tween.end.z,tween.end.y)
      if(mode==='walk' && (h===null || Math.abs(h+eye-tween.end.y)>.65))setMode('fly')
    }
  }
  function toggleMode(){
    leaveTrack();stop();suspended=false
    if(mode==='walk'||mode==='orbit'){setMode('fly');notify('Fliegen · Q sinken · E steigen');return}
    const h=floor(p.x,p.z)
    if(h===null){
      notify('Hier ist kein begehbarer Boden. Wähle einen Uferblick.')
      return
    }
    p.y=h+eye
    pitch=clamp(pitch,-.25,.25);setMode('walk')
    notify('Gehen · Mit WASD oder den Pfeiltasten bewegen')
  }
  function orbit(){
    pitch=clamp(pitch,-1.47,-.025)
    const region=regionAt(anchor.x,anchor.z)
    radius=clamp(radius,55,region===26?7200:region?3100:1750)
    p.copy(anchor).addScaledVector(forward(),-radius)
  }
  function look(dx,dy){
    stop()
    if(mode==='orbit'){
      yaw+=dx*.005; pitch+=dy*.004
      orbit()
    }else{
      yaw-=dx*.004; pitch=clamp(pitch+dy*.004,-1.49,1.49)
    }
    apply()
  }
  function move(dx,dz,dy=0){
    leaveTrack()
    if(state.view!==-1){state.view=-1;update()}
    if(mode==='orbit')setMode('fly')
    suspended=false
    const sx=Math.sin(yaw),cz=Math.cos(yaw)
    const d=mode==='walk'?vec(sx,0,-cz):forward()
    d.multiplyScalar(dz).add(vec(cz*dx,dy,sx*dx))
    if(mode==='walk'){
      const n=Math.max(1,Math.ceil(d.length()/.2))
      for(let j=0;j<n;j++){
        for(const k of ['x','z']){
          const candidate=p.clone();candidate[k]+=d[k]/n
          const h=floor(candidate.x,candidate.z)
          if(h!==null && Math.abs(h+eye-p.y)<.68){p.copy(candidate);p.y=h+eye}
        }
      }
    }else{
      const area=regionAt(p.x,p.z)
      const [x0,z0,x1,z1]=areas[area].box
      p.add(d)
      p.x=clamp(p.x,x0+30,x1-30);p.z=clamp(p.z,z0+30,z1-30)
      p.y=clamp(p.y,terrain(p.x,p.z)+eye,area===26?6500:area?2900:1490)
    }
  }
  function zoom(amount){
    stop()
    if(mode==='orbit'){radius*=Math.exp(-amount*.18);orbit()}
    else move(0,amount*(mode==='walk'?1.8:Math.max(4,p.y*.16)))
  }
  canvas.addEventListener('wheel',e=>{
    e.preventDefault()
    zoom(-clamp(e.deltaY*(e.deltaMode?12:1)/115,-2,2))
  },{passive:false})
  canvas.addEventListener('contextmenu',e=>e.preventDefault())
  canvas.addEventListener('pointerdown',e=>{
    canvas.focus({preventScroll:true})
    canvas.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId,[e.clientX,e.clientY]);pinch=null
  })
  canvas.addEventListener('pointermove',e=>{
    const last=pointers.get(e.pointerId)
    if(!last)return
    pointers.set(e.pointerId,[e.clientX,e.clientY])
    if(pointers.size===2){
      const [a,b]=pointers.values()
      const d=Math.hypot(a[0]-b[0],a[1]-b[1])
      if(pinch!=null)zoom((d-pinch)*.025)
      pinch=d
    }else{
      const dx=e.clientX-last[0],dy=e.clientY-last[1]
      if(e.buttons===2 && mode!=='walk'){
        stop()
        const speed=Math.max(.15,p.y*.0018)
        move(-dx*speed,dy*speed)
      }else if(dx||dy)look(dx,dy)
    }
  })
  for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,e=>pointers.delete(e.pointerId))
  function clear(){keys.clear();pointers.clear();joy=[0,0]}
  window.addEventListener('blur',clear)
  const controls=['KeyW','KeyS','KeyA','KeyD','KeyE','KeyQ','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight']
  window.addEventListener('keydown',e=>{
    if(e.metaKey||e.altKey||e.ctrlKey||state.modal||e.target.matches('input')||!controls.includes(e.code))return
    e.preventDefault();keys.add(e.code)
  })
  window.addEventListener('keyup',e=>keys.delete(e.code))
  function tick(dt,now){
    if(state.modal){clear();return}
    const held=(...codes)=>Number(codes.some(k=>keys.has(k)))
    const dz=held('KeyW','ArrowUp')-held('KeyS','ArrowDown')+joy[1]
    const dx=held('KeyD','ArrowRight')-held('KeyA','ArrowLeft')+joy[0]
    const dy=held('KeyE')-held('KeyQ')
    if(dx||dz||dy){
      stop()
      if(dy)setMode('fly')
      const speed=(mode==='walk'?2.9:clamp(p.y*.63+9,13,170))*(held('ShiftLeft','ShiftRight')?2.9:1)
      const dist=dt*speed/Math.max(1,Math.hypot(dx,dz,dy))
      move(dx*dist,dz*dist,dy*dist)
    }
    if(!tween && state.track?.playing){
      const {id,distance}=state.track
      const route=tracks[id]
      changeTrack(route.advance?route.advance(distance,dt):distance+route.speed*dt)
    }
    if(tween) {
      const t=tween.duration?clamp((now-tween.start)/tween.duration,0,1):1
      const f=t*t*(3-2*t)
      p.lerpVectors(tween.from,tween.end,f)
      p.y+=tween.arc*4*f*(1-f)
      yaw=tween.yaw+tween.dy*f;pitch=tween.pitch+tween.dp*f
      if(t>=1)tween=null
    }
    yaw=shortest(yaw);apply()
  }
  function pose(){return {eye:p.toArray(),target:anchor.toArray(),yaw,pitch,mode}}
  function restore(v){
    overhead=null
    clear();stop();suspended=false
    mode=v.mode;pitch=v.pitch;yaw=v.yaw
    p.fromArray(v.eye);anchor.fromArray(v.target)
    radius=p.distanceTo(anchor)
    apply()
  }
  return {jump,visit,zoom,tick,pose,restore,toggleMode,changeWorld,changeTrack,clear,get transitioning(){return !!tween},get mode(){return mode},get bearing(){return (yaw%tau+tau)%tau},get moving(){return !!tween||keys.size>0||pointers.size>0||!!joy[0]||!!joy[1]},joystick(x,y){joy=[x,y]}}
}
