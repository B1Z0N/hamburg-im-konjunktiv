import * as T from 'three'
import {regionAt} from './regions.js'
import { Water } from 'three/addons/objects/Water.js'
import {vec,random} from './geometry.js'

function noiseTexture(){
  const n=512, pixels=new Uint8Array(n*n*4), r=random(1276)
  const waves=Array.from({length:64},(_,i)=>{
    const f=3+Math.pow(i/63,1.9)*118
    return [Math.round(f*(r()-.5)*1.1),Math.round(f*(.47+r()*.56)),r()*6.28,1/Math.pow(f,.19)]
  })
  const sin=new Float32Array(n).map((_,i)=>Math.sin(i*Math.PI*2/n))
  for(let y=0;y<n;y++) for(let x=0;x<n;x++){
    let u=0,v=0
    for(const [a,b,t,h] of waves){
      const value=sin[(a*x+b*y+(t*80|0))&511]*h
      u+=value*(a/b); v+=value
    }
    const i=4*(x+y*n)
    pixels[i]=128+u*7
    pixels[i+1]=128+v*5
    pixels[i+2]=251
    pixels[i+3]=255
  }
  const t=new T.DataTexture(pixels,n,n)
  t.wrapS=t.wrapT=T.RepeatWrapping
  t.magFilter=T.LinearFilter
  t.minFilter=T.LinearMipMapLinearFilter
  t.generateMipmaps=true;t.needsUpdate=true
  return t
}

const skyFS=`
uniform vec3 sun, zenith, horizon, cloudColor;
varying vec3 ray;
float hash(vec2 p){
  vec3 p3=fract(p.xyx*vec3(.1031,.1030,.0973));
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p){
  vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.)),f.x),f.y);
}
float fbm(vec2 p){
  float n=0., a=.5;
  for(int j=0;j<6;j++){n+=a*noise(p);p=mat2(1.57,-1.31,1.31,1.57)*p+13.2;a*=.52;}
  return n;
}
void main() {
  vec3 dir=normalize(ray);
  float h=max(dir.y,0.);
  vec3 color=mix(horizon,zenith,1.-exp(-3.9*h));
  float s=max(0.,dot(dir,sun));
  color+=vec3(.45,.32,.16)*pow(s,7.);
  vec2 uv=dir.xz/(h+.028)*1.7;
  float c=fbm(uv*vec2(.65,1.25));
  float clouds=smoothstep(.48,.78,c)*smoothstep(.005,.145,h);
  color=mix(color,cloudColor*(.97+.16*fbm(uv*3.)),clouds*.86);
  color+=vec3(1.,.83,.56)*(.3*pow(s,40.)+.9*pow(s,900.)+3.*smoothstep(.99991,.99999,s));
  gl_FragColor=vec4(color,1.);
  #include <colorspace_fragment>
}`
export function atmosphere(scene,renderer,lean) {
  const skyUniforms={
    sun:{value:vec(0,1,0)},zenith:{value:new T.Color()},horizon:{value:new T.Color()},cloudColor:{value:new T.Color()}
  }
  const sky=new T.Mesh(new T.SphereGeometry(6800,36,18),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms:skyUniforms,
    vertexShader:`varying vec3 ray;
    void main(){ray=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*ray,1.);gl_Position.z=gl_Position.w;}`,
    fragmentShader:skyFS
  }))
  sky.frustumCulled=false;sky.renderOrder=10
  const light=new T.DirectionalLight()
  const hemi=new T.HemisphereLight()
  light.castShadow=true
  light.shadow.mapSize.setScalar(lean?1536:3072)
  light.shadow.normalBias=.16
  light.shadow.bias=-.00012
  light.shadow.radius=2
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  renderer.shadowMap.autoUpdate=false
  const water=new Water(new T.PlaneGeometry(48000,48000),{
    textureWidth:lean?480:1024,textureHeight:lean?300:640,
    waterNormals:noiseTexture(),distortionScale:4.25,
    sunDirection:vec(0,1,0),waterColor:0x28616a,sunColor:0xffe6c6,fog:true
  })
  water.rotation.x=-Math.PI/2
  water.receiveShadow=true
  const mat=water.material
  mat.uniforms.size.value=4.8
  const cut=mat.uniforms.uSection={value:false}
  const tunnel=mat.uniforms.uTunnel={value:false}
  mat.fragmentShader='uniform bool uSection;uniform bool uTunnel;\n'+mat.fragmentShader.replace('vec4 noise = getNoise',`
    if(uTunnel&&abs(worldPosition.x+2040.)<10.99&&worldPosition.z>-1212.2&&worldPosition.z<-660.55)discard;
    if(uSection){
      vec2 p=worldPosition.xz+vec2(1120.,2480.);
      vec2 rel=mat2(.91354546,-.40673664,.40673664,.91354546)*p;
      if(abs(rel.x)<98.8&&abs(rel.y)<143.8)discard;
    }
    vec4 noise = getNoise`)
  // The same eye position in the baseline is below the waterline.
  const submerged=new T.Mesh(new T.SphereGeometry(4,20,12),new T.ShaderMaterial({
    side:T.BackSide,depthTest:false,depthWrite:false,transparent:true,
    vertexShader:`varying vec3 dir;
      void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 dir;
      void main(){
        vec3 n=normalize(dir);
        float a=smoothstep(-1.,1.,n.y);
        float flicker=sin(n.z*123.+sin(n.x*87.))*sin(n.x*110.);
        vec3 col=mix(vec3(.006,.026,.029),vec3(.11,.285,.28),a*a);
        gl_FragColor=vec4(col+vec3(flicker*.022*a*a),1.);
        #include <colorspace_fragment>
      }`
  }))
  submerged.renderOrder=999
  scene.add(submerged)
  function section(active,camera){
    cut.value=active.has(28)
    tunnel.value=active.has(25)
    const p=camera.position
    const id=regionAt(p.x,p.z)
    water.position.set(Math.round(p.x/5000)*5000,0,Math.round(p.z/5000)*5000)
    fog.density=baseDensity/(id===26?3.2+Math.min(3,p.y/985):id?1.39:1)
    const inside=(cut.value&&Math.abs(p.x+1120)<201&&Math.abs(p.z+2480)<205)||(tunnel.value&&Math.abs(p.x+2040)<12&&p.z>=-1441&&p.z<-280)
    submerged.visible=!inside&&p.y<-.18
    if(submerged.visible)submerged.position.copy(camera.position)
  }
  mat.fragmentShader=mat.fragmentShader
    .replace('vec3( 1.5, 1.0, 1.5 )','vec3( 0.72, 1.0, 0.74 )')
    .replace('float rf0 = 0.02;', 'float rf0 = 0.109;')
    .replace('0.001 + 1.0 / distance','0.030 + 0.31 / max(1.0,distance)')
    .replace('sunColor * diffuseLight * 0.3 + scatter','waterColor * (0.32 + diffuseLight * 0.62) + scatter * 0.63')
    .replace(' * getShadowMask()', ' * (0.32 + 0.68*getShadowMask())')
    .replace('vec3 outgoingLight = albedo;', `vec3 outgoingLight = albedo + (surfaceNormal.z*.32+surfaceNormal.x*.23)*vec3(.27,.44,.49);`)
    .replace('100.0, 2.0, 0.5','450.0, 2.7, 0.7')
  scene.add(sky,light,light.target,hemi,water)
  const fog=scene.fog=new T.FogExp2(0xffefd7,.00064)
  let baseDensity=.00049,lightDistance=1200
  const times=[
    [0x4186bd,0xebe9dc,0xfffcf4,0xffe3bd,0xc5ddfa,0xcbbdaa,2.91,1.61,[.81,.68,.34],0x1f5866,.00049],
    [0x556f99,0xffc892,0xffdebe,0xffb873,0xf7d7c6,0xc9a891,2.5,1.36,[-.98,.25,-.11],0x395b69,.00077],
    [0x112341,0x667499,0x7183ab,0xbad1ff,0xaec4ff,0x7882a0,.67,.67,[.15,.59,-.84],0x102441,.00077]
  ]
  function day(index) {
    const [z,h,c,l,a,b,intensity,ambient,sun,w,density]=times[index]
    skyUniforms.zenith.value.setHex(z)
    skyUniforms.horizon.value.setHex(h)
    skyUniforms.cloudColor.value.setHex(c)
    skyUniforms.sun.value.fromArray(sun).normalize()
    fog.color.setHex(h);fog.density=baseDensity=density
    light.color.setHex(l);light.intensity=intensity
    hemi.color.setHex(a);hemi.groundColor.setHex(b);hemi.intensity=ambient
    mat.uniforms.sunDirection.value.copy(skyUniforms.sun.value)
    mat.uniforms.sunColor.value.copy(light.color).multiplyScalar(index===2?.22:1)
    mat.uniforms.waterColor.value.setHex(w)
    light.position.copy(light.target.position).addScaledVector(skyUniforms.sun.value,lightDistance)
    renderer.shadowMap.needsUpdate=true
  }
  function focus(x,z,r=545){
    const c=light.shadow.camera
    lightDistance=Math.max(1200,r*1.6)
    Object.assign(c,{left:-r,right:r,bottom:-r,top:r,near:1,far:2*lightDistance+200})
    c.updateProjectionMatrix()
    light.target.position.set(x,0,z)
    light.position.copy(light.target.position).addScaledVector(skyUniforms.sun.value,lightDistance)
    renderer.shadowMap.needsUpdate=true
  }
  day(0);focus(-120,-510)
  return {day,focus,water,section,shadow:light.shadow,tick(t){mat.uniforms.time.value=t*.32}}
}
