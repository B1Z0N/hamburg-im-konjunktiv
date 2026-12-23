import * as T from 'three'
import {addHorizon} from './horizon.js'
import {district} from './outskirts.js'
import {stages} from './spiel.js'
import {squareToday} from './oldtown.js'
import {groundCover} from './ground-cover.js'
import {pavingTexture} from './materials.js'
import {cableClearing} from './cable-layout.js'
import {streetFloor} from './landing-layout.js'
import {installTerrain,terrain,replaced,local,presets} from './model.js'
import {Kit,random,tree} from './geometry.js'
import {regionAt} from './regions.js'
import {studyIds as studyOrder} from './catalog.js'

function dataURL(name){
  return window.localData?.[name] || import.meta.env.BASE_URL+'data/'+name
}
async function get(name){
  const res=await fetch(dataURL(name))
  if(!res.ok)throw new Error(name+' ('+res.status+')')
  return res
}
async function binary(name,Type=Float32Array){
  const res=await get(name+'.bin.gz')
  let buffer=await res.arrayBuffer()
  if(new Uint8Array(buffer)[0]===31 && new Uint8Array(buffer)[1]===139)
    buffer=await new Response(new Blob([buffer]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  return new Type(buffer)
}
function geometry(pos){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(pos,3))
  g.computeVertexNormals()
  g.computeBoundingSphere()
  return g
}
function facadeMaterial(night) {
  const mat=new T.MeshLambertMaterial({side:T.DoubleSide})
  mat.onBeforeCompile=shader=>{
    shader.uniforms.uNight=night
    shader.vertexShader='attribute float seed; varying float style; varying vec3 posW; varying vec3 nW;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    style=seed;posW=position;nW=normal;`)
    shader.fragmentShader='varying float style; varying vec3 posW; varying vec3 nW;uniform float uNight;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    vec3 n=normalize(nW);
    float styleHash=fract(style*.618034);
    vec3 brick=mix(vec3(.26,.113,.067),vec3(.59,.33,.2),fract(style*.761));
    vec3 plaster=mix(vec3(.39,.38,.35),vec3(.89,.855,.767),fract(style*.345));
    vec3 wall=styleHash<.36?brick:plaster;
    bool elphi=style>253.5;
    bool glass=styleHash>.83;
    if(elphi){glass=posW.y>37.;wall=vec3(.32,.11,.08);}
    if(abs(n.y)>.48){
      wall=abs(n.y)>.975?mix(vec3(.24,.23,.22),vec3(.56,.54,.51),styleHash):mix(vec3(.205,.245,.238),brick,step(.51,styleHash));
      if(elphi)wall=vec3(.78,.85,.85);
    }else{
      float w=glass?1.55:2.08+fract(style*.417)*1.13;
      vec2 uv=vec2(dot(posW.xz,normalize(vec2(-n.z,n.x)))/w,(posW.y-5.)/3.38);
      vec2 tile=fract(uv);
      vec2 edge=min(tile,1.-tile);
      vec2 aa=clamp(fwidth(uv),.002,.25);
      vec2 trim=glass?vec2(.024,.07):vec2(.178,.208);
      vec2 line=smoothstep(trim-aa*.5,trim+aa*.5,edge);
      float pane=line.x*line.y;
      float rnd=fract(sin(dot(floor(uv),vec2(12.9898,78.233)))*4375.5);
      vec3 win=mix(vec3(.054,.096,.115),vec3(.255,.321,.355),rnd*.78);
      if(glass){
        wall=vec3(.46,.51,.51);
        win=mix(vec3(.076,.149,.185),vec3(.42,.56,.63),clamp(posW.y*.009+rnd*.19,0.,1.));
      }
      float fade=1.-smoothstep(.18,.83,max(fwidth(uv.x),fwidth(uv.y)));
      pane=mix(glass?.8:.32,pane,fade);
      wall=mix(wall,win,pane);
      if(rnd>.71) totalEmissiveRadiance+=vec3(.95,.55,.205)*pane*uNight*fade;
    }
    diffuseColor.rgb=wall*mix(.58,1.,smoothstep(4.,14.,posW.y));`)
  }
  return mat
}

export async function city(scene,progress,lean,world=scene,renderer=null,opts={}){
  const {initialId=4,initialPos=null,onStream=null,onBgProgress=null}=opts
  const areas=await (await get('regions.json')).json()
  const horizon=await (await get('horizon.json')).json()
  const outside=[]
  installTerrain(await (await get('heights.json')).json())
  const map=await (await get('map.json')).json()
  const night={value:0}
  const facades=facadeMaterial(night)
  const hiddenBy=new Map()
  let lastActive=new Set([initialId]),lastHere=0
  function existing(id){
    if(!id)return scene
    if(!hiddenBy.has(id)){
      const g=new T.Group()
      g.name='Bestand · '+id
      g.visible=!replaced(id,lastActive)
      hiddenBy.set(id,g)
      scene.add(g)
    }
    return hiddenBy.get(id)
  }
  squareToday(existing(14))
  stages(existing(13))
  const details=await (await get('details.json')).json()
  map.detailCount=new Set(details.map(d=>d.id)).size
  const swap=new Map(map.removed.map(([uid,id])=>[uid,id]))
  const depotGround=[],surfaces=[]
  const textureLoader=new T.TextureLoader()
  map.coreBuildings=map.buildings
  map.horizon=horizon.objects
  for(const area of areas){
    map.shore+=area.shore
    map.buildings+=area.buildings
  }
  async function decodeTexture(blob,maxDim,maxPixels){
    if(typeof createImageBitmap==='function'){
      try{
        const bmp=await createImageBitmap(blob,{imageOrientation:'flipY'})
        const scale=Math.min(1,maxDim/Math.max(bmp.width,bmp.height),maxPixels?Math.sqrt(maxPixels/(bmp.width*bmp.height)):1)
        let finalBmp=bmp
        if(scale<1){
          const w=Math.max(1,Math.round(bmp.width*scale)),h=Math.max(1,Math.round(bmp.height*scale))
          try{
            const resized=await createImageBitmap(bmp,{resizeWidth:w,resizeHeight:h,resizeQuality:'medium'})
            if(resized.width===w&&resized.height===h){bmp.close();finalBmp=resized}
            else{resized.close();finalBmp=null}
          }catch{finalBmp=null}
          if(!finalBmp){
            const canvas=document.createElement('canvas')
            canvas.width=w;canvas.height=h
            canvas.getContext('2d').drawImage(bmp,0,0,w,h)
            bmp.close()
            const tex=new T.CanvasTexture(canvas)
            tex.flipY=false
            return tex
          }
        }
        const tex=new T.Texture(finalBmp)
        tex.flipY=false
        tex.needsUpdate=true
        return tex
      }catch{}
    }
    const src=URL.createObjectURL(blob)
    const image=new Image()
    image.src=src
    await image.decode()
    URL.revokeObjectURL(src)
    const scale=Math.min(1,maxDim/Math.max(image.width,image.height),maxPixels?Math.sqrt(maxPixels/(image.width*image.height)):1)
    const canvas=document.createElement('canvas')
    canvas.width=Math.max(1,Math.round(image.width*scale))
    canvas.height=Math.max(1,Math.round(image.height*scale))
    canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height)
    return new T.CanvasTexture(canvas)
  }
  async function texture(name){
    let t
    if(lean&&typeof createImageBitmap==='function'){
      try{
        const blob=await (await get(name)).blob()
        t=await decodeTexture(blob,1024,0)
      }catch{}
    }
    if(!t){
      t=await textureLoader.loadAsync(dataURL(name))
      if(lean&&Math.max(t.image.width,t.image.height)>1024){
        const resized=document.createElement('canvas')
        const scale=1024/Math.max(t.image.width,t.image.height)
        resized.width=Math.round(t.image.width*scale)
        resized.height=Math.round(t.image.height*scale)
        resized.getContext('2d').drawImage(t.image,0,0,resized.width,resized.height)
        t.image=resized
        t.needsUpdate=true
      }
    }
    t.colorSpace=T.SRGBColorSpace
    if(!lean)renderer?.initTexture(t)
    return t
  }
  // Persistent task registry: every tile/region/horizon is registered once and never dropped.
  const tasks=new Map()
  const queue=[]
  let cover=null,bgTotal=0,bgDone=0
  function register(key,priority,fn){
    let resolve
    const finished=new Promise(r=>{resolve=r})
    const task={key,priority,fn,started:false,done:false,finished,resolve}
    tasks.set(key,task)
    return task
  }
  async function execute(task){
    if(task.started)return task.finished
    task.started=true
    try{await task.fn()}catch(e){console.warn('Tile load warning:',task.key,e)}
    task.done=true
    task.resolve()
    return task.finished
  }
  // Helper: which tile keys cover a world coordinate (x, z) and optional project id
  function keysForSpot(x,z,id=0,tight=true){
    const keys=[]
    const reg=[18,26,32].includes(id)?id:regionAt(x,z)
    if(reg){
      if(tasks.has('region:'+reg))keys.push('region:'+reg)
      return keys
    }
    const gi=Math.floor(x/2000)+1,gj=Math.floor(-z/2000)
    for(const di of tight?[0]:[0,-1,1])for(const dj of tight?[0]:[0,-1,1]){
      if(di!==0&&dj!==0)continue
      const k=`dop:${gi+di}:${gj+dj}`
      if(!tasks.has(k))continue
      if(di===0&&dj===0)keys.push(k)
      else{
        const cx=(gi+di-.5)*2000,cz=-(gj+dj+.5)*2000
        if(Math.hypot(x-cx,z-cz)<1600)keys.push(k)
      }
    }
    const ci=Math.floor(x/1000),cj=Math.floor(z/1000)
    for(let di=-1;di<=1;di++)for(let dj=-1;dj<=1;dj++){
      const ck=`city:${ci+di}:${cj+dj}`
      if(tasks.has(ck))keys.push(ck)
      if(!tight||(di===0&&dj===0)){
        const dk=`details:${ci+di}:${cj+dj}`
        if(tasks.has(dk))keys.push(dk)
      }
    }
    return keys
  }
  // Compute project visit order starting from initialId so Next-button targets load first
  const startIdx=Math.max(0,studyOrder.indexOf(initialId))
  const orderedIds=[...studyOrder.slice(startIdx),...studyOrder.slice(0,startIdx)]
  const projectCenters=orderedIds.map(id=>{
    const p=presets[id]?.[0]?.[2]||presets[id]?.[0]?.[1]||[-120,0,-510]
    return [id,p[0],p[2]]
  })
  function spotPriority(cx,cz,base=100){
    for(let idx=0;idx<projectCenters.length;idx++){
      const [id,px,pz]=projectCenters[idx]
      if([18,26,32].includes(id))continue
      if(Math.hypot(cx-px,cz-pz)<1300)return idx
    }
    return base+Math.hypot(cx+120,cz+510)/1000
  }
  // Register all 15 ground orthophoto tiles
  for(let i=-3;i<=1;i++) for(let j=-1;j<=1;j++){
    const cx=(i-.5)*2000,cz=-(j+.5)*2000
    register(`dop:${i}:${j}`,spotPriority(cx,cz,50),async()=>{
      const [uvs,tex]=await Promise.all([binary('ground-'+i+'-'+j),texture('dop-'+i+'-'+j+'.webp')])
      const pos=new Float32Array(uvs.length*1.5)
      for(let k=0;k<uvs.length;k+=2){
        const x=uvs[k],z=uvs[k+1]
        pos.set([x,terrain(x,z),z],k*1.5)
        uvs[k]=(x-i*2000+2000)/2000
        uvs[k+1]=(-j*2000-z)/2000
      }
      const g=geometry(pos)
      g.setAttribute('uv',new T.BufferAttribute(uvs,2))
      tex.anisotropy=lean?4:8
      if(i===0&&j>=0) {
        const adjusted=pos.slice()
        for(let v=0;v<pos.length;v+=3){
          if(pos[v]>=-300&&pos[v]<=-225&&pos[v+2]>=-2150&&pos[v+2]<=-1800)
            adjusted[v+1]=Math.min(7.05,pos[v+1])
        }
        g.morphAttributes.position=[new T.BufferAttribute(adjusted,3)]
      }
      const ground=new T.Mesh(g,new T.MeshLambertMaterial({map:tex,side:T.DoubleSide,color:0xfff8ea}))
      const surf={i,j,material:ground.material}
      surfaces.push(surf)
      if(cover)cover.attach(surf)
      if(g.morphAttributes.position){
        depotGround.push(ground)
        ground.morphTargetInfluences[0]=Number(lastActive.has(29))
      }
      ground.receiveShadow=true
      scene.add(ground)
      onStream?.()
    })
  }
  // Register all 60 cadastral building tiles
  for(let i=-8;i<=1;i++) for(let j=-4;j<=1;j++){
    const cx=(i+.5)*1000,cz=(j+.5)*1000
    register(`city:${i}:${j}`,spotPriority(cx,cz,60),async()=>{
      const data=await binary('city_'+i+'_'+j,Int16Array)
      for(const {entry:[start,n,u,v]} of details)if(u===i&&v===j)data.fill(0,start*4,(start+n)*4)
      const perGroup=new Map()
      for(let k=3;k<data.length;k+=4)if(data[k]){
        const id=data[k]>>8
        perGroup.set(id,(perGroup.get(id)||0)+1)
      }
      perGroup.forEach((count,group)=>{
        if(!count)return
        const pos=new Float32Array(count*3),style=new Float32Array(count)
        for(let k=0,t=0;k<data.length;k+=4){
          if(!data[k+3]||(data[k+3]>>8)!==group)continue
          pos[t*3]=data[k]*.1-(i<-4?5000:1000);pos[t*3+1]=data[k+1]*.1;pos[t*3+2]=data[k+2]*.1-1000
          style[t++]=data[k+3]%256
        }
        const g=geometry(pos)
        g.setAttribute('seed',new T.BufferAttribute(style,1))
        const mesh=new T.Mesh(g,facades)
        mesh.castShadow=mesh.receiveShadow=true
        existing(group).add(mesh)
      })
      onStream?.()
    })
  }
  // Register the 8 split textured landmark chunks
  const detailGroups=new Map()
  for(const d of details){
    if(!detailGroups.has(d.chunk))detailGroups.set(d.chunk,[])
    detailGroups.get(d.chunk).push(d)
  }
  for(const [chunk,list] of detailGroups){
    const [,,u,v]=list[0].entry
    const cx=(u+.5)*1000,cz=(v+.5)*1000
    register(`details:${u}:${v}`,spotPriority(cx,cz,40)+.2,async()=>{
      const bytes=await binary(chunk,Uint8Array)
      for(const {id,webp,count,offset,bounds} of list){
        const pad=(offset+webp)&1
        const qgeo=new Uint16Array(bytes.buffer.slice(offset+webp+pad,offset+webp+pad+count*10))
        const [minX,minY,minZ,sx,sy,sz,minU,minV,su,sv]=bounds
        const pos=new Float32Array(count*3),uv=new Float32Array(count*2)
        for(let i=0;i<count;i++){
          const q=i*5
          pos[i*3]=minX+qgeo[q]*sx
          pos[i*3+1]=minY+qgeo[q+1]*sy
          pos[i*3+2]=minZ+qgeo[q+2]*sz
          uv[i*2]=minU+qgeo[q+3]*su
          uv[i*2+1]=minV+qgeo[q+4]*sv
        }
        const g=geometry(pos)
        g.setAttribute('uv',new T.BufferAttribute(uv,2))
        const blob=new Blob([bytes.subarray(offset,offset+webp)],{type:'image/webp'})
        const tex=await decodeTexture(blob,lean?768:2048,lean?260000:2600000)
        tex.colorSpace=T.SRGBColorSpace
        tex.anisotropy=lean?2:8
        if(!lean)renderer?.initTexture(tex)
        const mesh=new T.Mesh(g,new T.MeshLambertMaterial({map:tex,side:T.DoubleSide,emissiveMap:tex,emissive:0x9a9a9a}))
        mesh.castShadow=mesh.receiveShadow=true
        mesh.name=id
        existing(swap.get(id)).add(mesh)
      }
      onStream?.()
    })
  }
  // Register horizon strips + horizon city (low priority, after core city)
  addHorizon(scene,horizon,{binary,geometry,texture},lean).forEach((fn,idx)=>{
    register(`horizon:${idx}`,200+idx,async()=>{await fn();onStream?.()})
  })
  // Register the 3 outlying regions (lowest priority unless visited/opened directly)
  for(const area of areas){
    register(`region:${area.id}`,300+area.id,async()=>{
      const r=await district(area,world,facades,{binary,geometry,texture},lean)
      outside.push(r)
      r.show(lastHere,lastActive)
      onStream?.()
    })
  }
  // Stage 1 (blocking #loading): walk, quays, trees + exact tiles for opening destination
  let walk
  const stage1=[
    async()=>{
      walk=await binary('walk',Uint8Array)
      if(walk.length!==60000000)throw new Error('Unvollständige Wegekarte')
    },
    async()=>{
      const q=await binary('quays')
      for(let i=0;i<q.length;i+=3)if(q[i+1]===5)q[i+1]=terrain(q[i],q[i+2])
      const walls=geometry(q)
      const mat=new T.MeshLambertMaterial({color:0x877970,side:T.DoubleSide})
      mat.onBeforeCompile=s=>{
        s.vertexShader='varying vec3 loc;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nloc=position;')
        s.fragmentShader='varying vec3 loc;\n'+s.fragmentShader.replace('#include <color_fragment>',`
          float p=loc.x+loc.z;
          diffuseColor.rgb*=.72+.12*sin(p*6.)+.1*cos(p*17.);
          diffuseColor.rgb*=mix(.32,1.,smoothstep(1.1,2.1,loc.y));
          if(loc.y>4.65)diffuseColor.rgb=vec3(.54,.51,.46);`)
      }
      const mesh=new T.Mesh(walls,mat)
      mesh.castShadow=mesh.receiveShadow=true
      scene.add(mesh)
      const roads=[new Kit(scene),new Kit(existing(4)),new Kit(existing(19))]
      for(const [w,pts,change] of map.bridges){
        const kit=roads[change]
        for(let j=1;j<pts.length;j++){
          const [x,z]=pts[j-1],[u,v]=pts[j]
          const d=Math.hypot(u-x,v-z)
          const a=Math.atan2(u-x,v-z)
          const start=terrain(x,z),end=terrain(u,v),height=(start+end)/2
          const orient=[Math.atan2(start-end,d),a,0]
          const span=Math.hypot(d,start-end)
          kit.box((x+u)/2,height-.29,(z+v)/2,w,1.22,span+.24,0x928e87,orient)
          if(d>22)for(const side of [-1,1]){
            kit.box((x+u)/2+side*(w-.2)*.5*Math.cos(a),height+.66,(z+v)/2-side*(w-.2)*.5*Math.sin(a),.16,.68,span,0xb6b8b2,orient)
          }
          if(d>50) for(let m=1;m<d/48;m++){
            const f=m/Math.ceil(d/48)
            const y=start+(end-start)*f
            kit.pole(x+(u-x)*f,y*.5-.5,z+(v-z)*f,Math.min(w*.44,2.5),y+.5,0xa39e92)
          }
        }
      }
      roads.forEach(k=>k.finish())
    },
    async()=>{
      const trees=await binary('trees')
      const r=random(236)
      const batches=new Map()
      for(let i=0;i<trees.length;i+=4){
        const x=trees[i],z=trees[i+1],h=trees[i+2]
        let swap=trees[i+3]
        if(!swap&&cableClearing(x,z))swap=31
        if(!swap&&x> -440&&x<270&&z> -970&&z< -40){
          const [u,v]=local(x,z)
          if(streetFloor(u,v,false)!==undefined||Math.abs(u)<33&&v>=-16&&v<=716)swap=4
        }
        const key=swap?'removed'+swap:Math.floor(x/1000)+','+Math.floor(z/1000)
        if(swap===14)continue
        if(!batches.has(key))batches.set(key,new Kit(existing(swap)))
        if(lean && i%8 && !swap)continue
        tree(batches.get(key),x,terrain(x,z),z,h,r,!lean && Math.hypot(x+110,z+510)<420)
      }
      for(const k of batches.values())k.finish()
    }
  ]
  const startPos=initialPos||presets[initialId]?.[0]?.[2]||[-120,0,-510]
  const stage1Keys=new Set(keysForSpot(startPos[0],startPos[2],initialId))
  for(const k of stage1Keys)stage1.push(()=>execute(tasks.get(k)))
  let done=0
  const totalStage1=stage1.length
  await Promise.all(Array.from({length:lean?5:6},async()=>{
    while(stage1.length){await stage1.shift()();progress(++done/totalStage1)}
  }))
  cover=groundCover(surfaces,walk,map.removed,pavingTexture)
  // Stage 2: populate priority-ordered background queue with remaining tasks.
  // On mobile (lean), keep outlying regions (18, 26, 32) strictly on-demand to stay well under iOS Safari's RAM limit.
  const remaining=[...tasks.values()].filter(t=>!t.done&&(!lean||!t.key.startsWith('region:'))).sort((a,b)=>a.priority-b.priority)
  queue.push(...remaining)
  bgTotal=remaining.length
  bgDone=0
  if(bgTotal>0)onBgProgress?.(0,bgTotal)
  let activeWorkers=0
  function pump(){
    const maxWorkers=lean?1:2
    while(activeWorkers<maxWorkers&&queue.length){
      const next=queue.shift()
      if(!next||next.started)continue
      activeWorkers++
      execute(next).finally(()=>{
        activeWorkers--
        bgDone++
        onBgProgress?.(bgDone,bgTotal)
        if(queue.length)setTimeout(pump,16)
      })
    }
  }
  if(bgTotal>0)setTimeout(pump,80)
  // Re-prioritize tiles for any destination without dropping or cancelling any other tasks.
  function ensureAt(x,z,id=0){
    const needed=keysForSpot(x,z,id).map(k=>tasks.get(k)).filter(t=>t&&!t.done)
    if(!needed.length)return null
    // Move unstarted needed tasks to the front of queue (preserving all other tasks)
    for(let i=needed.length-1;i>=0;i--){
      const t=needed[i]
      if(t.started)continue
      const idx=queue.indexOf(t)
      if(idx>=0)queue.splice(idx,1)
      queue.unshift(t)
    }
    // Run needed tasks immediately in parallel (without cancelling background workers)
    const runNeeded=needed.map(t=>t.started?t.finished:(
      execute(t).finally(()=>{
        const idx=queue.indexOf(t)
        if(idx>=0)queue.splice(idx,1)
        bgDone=Math.min(bgTotal,bgDone+1)
        onBgProgress?.(bgDone,bgTotal)
      })
    ))
    return Promise.all(runNeeded)
  }
  return {walk,map,ensureAt,update(active,time,here=0){
    lastActive=new Set(active);lastHere=here
    cover(active)
    for(const area of outside)area.show(here,active)
    for(const panel of depotGround)panel.morphTargetInfluences[0]=Number(active.has(29))
    for(const [id,g] of hiddenBy)g.visible=!replaced(id,active)
    night.value=[0,.18,1][time]
  }}
}
