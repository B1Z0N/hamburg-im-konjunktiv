import * as T from 'three'
import {Kit,random,tree} from './geometry.js'
import {regionalTerrain,installRegion,shipChannel,lockX,estateLocal} from './regions.js'

// Only show the parts of Nigehörn in the basin when the port is off.
function islandSurface(material,cut,side=false){
  material.onBeforeCompile=shader=>{
    shader.uniforms.cut=cut
    shader.vertexShader='varying vec3 site;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      site=position;`)
    const [a,b,c,d]=shipChannel
    shader.fragmentShader='varying vec3 site; uniform bool cut;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      if(cut && site.x>${a}. && site.x<${c}. && site.z>${b}. && site.z<${d}.)discard;
      #include <color_fragment>
      float shade=sin(site.x*.048+sin(site.z*.026)*2.1)*.063+sin(site.z*.017+site.x*.004)*.063;
      vec3 grass=mix(vec3(.185,.24,.082),vec3(.294,.338,.145),.5+.5*cos(site.x*.0025+site.z*.012));
      vec3 soil=site.x < -102200.?mix(vec3(.758,.625,.405),grass,.24+.19*sin(site.z*.004+site.x*.021)):grass;
      diffuseColor.rgb=soil*(.96+shade)*${side?'.76': '1.'};`)
  }
  material.customProgramCacheKey=()=>side?'dune-edge':'dune-land'
}

export async function district(area,scene,facades,{binary,geometry,texture},lean){
  const {id,box:[a,b,c,d],centre}=area
  const prefix='region-'+id+'-'
  const [pt,wall,data,bits,wood,photo]=await Promise.all([
    binary(prefix+'ground'),binary(prefix+'banks'),binary(prefix+'city',Int16Array),
    binary(prefix+'walk',Uint8Array),binary(prefix+'woods'),id===26?null:texture('region-'+id+'.webp')
  ])
  installRegion(area,bits)
  const group=new T.Group()
  group.name='Bestand · Gebiet '+id
  group.visible=false
  scene.add(group)
  const cut={value:false}
  const ground=new Float32Array(pt.length*1.5)
  const uv=new Float32Array(pt.length)
  for(let i=0;i<pt.length;i+=2){
    const x=pt[i],z=pt[i+1]
    ground.set([x,regionalTerrain(id,x,z),z],i*1.5)
    uv[i]=(x-a)/(c-a)
    uv[i+1]=(d-z)/(d-b)
  }
  const geo=geometry(ground)
  geo.setAttribute('uv',new T.BufferAttribute(uv,2))
  const mat=new T.MeshLambertMaterial({side:T.DoubleSide})
  const clay=new T.MeshLambertMaterial({side:T.DoubleSide,color:0x9b947b})
  if(id===26){
    islandSurface(mat,cut)
    islandSurface(clay,cut,true)
  }else{
    photo.colorSpace=T.SRGBColorSpace
    photo.anisotropy=lean?2:6
    mat.map=photo
    if(id===32){
      // Hamburg DOP stops at the state boundary. Continue with meadow colour.
      mat.onBeforeCompile=shader=>{
        shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
          #include <map_fragment>
          vec2 uv=vMapUv;
          float d=sin(uv.x*56.+uv.y*8.)*.057+sin(uv.y*129.+uv.x*15.)*.036;
          vec3 grass=vec3(.225,.285,.128)*(.91+d);
          float blank=smoothstep(.72,.955,min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b)));
          diffuseColor.rgb=mix(diffuseColor.rgb,grass,blank);`)
      }
    }
  }
  const land=new T.Mesh(geo,mat)
  land.receiveShadow=true
  group.add(land)
  for(let i=0;i<wall.length;i+=3)if(wall[i+1]>0)wall[i+1]=regionalTerrain(id,wall[i],wall[i+2])
  const shores=new T.Mesh(geometry(wall),clay)
  shores.receiveShadow=true
  group.add(shores)

  const pos=new Float32Array(data.length*.75),style=new Float32Array(data.length/4)
  for(let i=0;i<data.length;i+=4){
    const ix=i*.75
    pos[ix]=data[i]*.1+centre[0]
    pos[ix+1]=data[i+1]*.1
    pos[ix+2]=data[i+2]*.1+centre[1]
    style[i/4]=data[i+3]
  }
  const buildings=geometry(pos)
  buildings.setAttribute('seed',new T.BufferAttribute(style,1))
  const mesh=new T.Mesh(buildings,facades)
  mesh.castShadow=mesh.receiveShadow=true
  group.add(mesh)

  const forest=new Kit(group),removed=new Kit(group),rng=random(1990)
  for(let i=0;i<wood.length;i+=lean?15:6){
    const x=wood[i],z=wood[i+1],h=wood[i+2]
    const [u,v]=id===18?estateLocal(x,z):[0,0]
    const replace=id===18&&Math.abs(u)<770&&v<2&&v>-487||id===32&&Math.abs(x-lockX)<26&&z>-3453&&z<-1180
    tree(replace?removed:forest,x,regionalTerrain(id,x,z),z,h,rng,false)
  }
  forest.finish()
  const clear=removed.finish()
  return {id,show(here,active){
    group.visible=id===here
    cut.value=active.has(26)
    clear.visible=!active.has(id)
  }}
}
