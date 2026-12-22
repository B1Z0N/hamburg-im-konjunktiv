import * as T from 'three'
import {addHorizon} from './horizon.js'
import {district} from './outskirts.js'
import {stages} from './spiel.js'
import {squareToday} from './oldtown.js'
import {groundCover} from './ground-cover.js'
import {pavingTexture} from './materials.js'
import {cableClearing} from './cable-layout.js'
import {streetFloor} from './landing-layout.js'
import {installTerrain,terrain,replaced,local} from './model.js'
import {Kit,random,tree} from './geometry.js'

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

export async function city(scene,progress,lean,world=scene,renderer=null){
  const areas=await (await get('regions.json')).json()
  const horizon=await (await get('horizon.json')).json()
  const outside=[]
  installTerrain(await (await get('heights.json')).json())
  const map=await (await get('map.json')).json()
  const night={value:0}
  const facades=facadeMaterial(night)
  const hiddenBy=new Map()
  function existing(id){
    if(!id)return scene
    if(!hiddenBy.has(id)){
      const g=new T.Group()
      g.name='Bestand · '+id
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
  const pending=[]
  const textureLoader=new T.TextureLoader()
  let done=0
  map.coreBuildings=map.buildings
  map.horizon=horizon.objects
  async function texture(name){
    const t=await textureLoader.loadAsync(dataURL(name))
    if(lean&&Math.max(t.image.width,t.image.height)>1024){
      const resized=document.createElement('canvas')
      const scale=1024/Math.max(t.image.width,t.image.height)
      resized.width=Math.round(t.image.width*scale)
      resized.height=Math.round(t.image.height*scale)
      resized.getContext('2d').drawImage(t.image,0,0,resized.width,resized.height)
      t.image=resized
      t.needsUpdate=true
    }
    t.colorSpace=T.SRGBColorSpace
    renderer?.initTexture(t)
    return t
  }
  for(const task of addHorizon(scene,horizon,{binary,geometry,texture},lean))pending.push(task)
  for(const area of areas){
    map.shore+=area.shore
    map.buildings+=area.buildings
    pending.push(async()=>{
      outside.push(await district(area,world,facades,{binary,geometry,texture},lean))
    })
  }
  for(let i=-3;i<=1;i++) for(let j=-1;j<=1;j++){
    pending.push(async()=>{
      const [uvs,map]=await Promise.all([binary('ground-'+i+'-'+j),texture('dop-'+i+'-'+j+'.webp')])
      const pos=new Float32Array(uvs.length*1.5)
      for(let k=0;k<uvs.length;k+=2){
        const x=uvs[k],z=uvs[k+1]
        pos.set([x,terrain(x,z),z],k*1.5)
        uvs[k]=(x-i*2000+2000)/2000
        uvs[k+1]=(-j*2000-z)/2000
      }
      const g=geometry(pos)
      g.setAttribute('uv',new T.BufferAttribute(uvs,2))
      map.colorSpace=T.SRGBColorSpace
      map.anisotropy=lean?2:8
      if(i===0&&j>=0) {
        const adjusted=pos.slice()
        for(let v=0;v<pos.length;v+=3){
          if(pos[v]>=-300&&pos[v]<=-225&&pos[v+2]>=-2150&&pos[v+2]<=-1800)
            adjusted[v+1]=Math.min(7.05,pos[v+1])
        }
        g.morphAttributes.position=[new T.BufferAttribute(adjusted,3)]
      }
      const ground=new T.Mesh(g,new T.MeshLambertMaterial({map,side:T.DoubleSide,color:0xfff8ea}))
      surfaces.push({i,j,material:ground.material})
      if(g.morphAttributes.position)depotGround.push(ground)
      ground.receiveShadow=true
      scene.add(ground)
    })
  }
  for(let i=-8;i<=1;i++) for(let j=-4;j<=1;j++){
    pending.push(async()=>{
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
    })
  }
  const detailGroups=new Map()
  for(const d of details){
    if(!detailGroups.has(d.chunk))detailGroups.set(d.chunk,[])
    detailGroups.get(d.chunk).push(d)
  }
  for(const [chunk,list] of detailGroups){
    pending.unshift(async()=>{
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
        const src=URL.createObjectURL(new Blob([bytes.subarray(offset,offset+webp)],{type:'image/webp'}))
        const image=new Image()
        image.src=src
        await image.decode()
        URL.revokeObjectURL(src)
        const canvas=document.createElement('canvas')
        const scale=Math.min(1,(lean?1024:2048)/Math.max(image.width,image.height),Math.sqrt((lean?300000:2600000)/(image.width*image.height)))
        canvas.width=Math.round(image.width*scale)
        canvas.height=Math.round(image.height*scale)
        canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height)
        const texture=new T.CanvasTexture(canvas)
        texture.colorSpace=T.SRGBColorSpace
        texture.anisotropy=lean?2:8
        renderer?.initTexture(texture)
        const mesh=new T.Mesh(g,new T.MeshLambertMaterial({map:texture,side:T.DoubleSide,emissiveMap:texture,emissive:0x9a9a9a}))
        mesh.castShadow=mesh.receiveShadow=true
        mesh.name=id
        existing(swap.get(id)).add(mesh)
      }
    })
  }
  let walk
  pending.push(async()=>{
    walk=await binary('walk',Uint8Array)
    if(walk.length!==60000000)throw new Error('Unvollständige Wegekarte')
  })
  pending.push(async()=>{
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
  })
  pending.push(async()=>{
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
  })
  const total=pending.length
  await Promise.all(Array.from({length:lean?3:6},async()=>{while(pending.length){await pending.shift()();progress(++done/total)}}))
  const cover=groundCover(surfaces,walk,map.removed,pavingTexture)
  return {walk,map,update(active,time,here=0){
    cover(active)
    for(const area of outside)area.show(here,active)
    for(const panel of depotGround)panel.morphTargetInfluences[0]=Number(active.has(29))
    for(const [id,g] of hiddenBy)g.visible=!replaced(id,active)
    night.value=[0,.18,1][time]
  }}
}
