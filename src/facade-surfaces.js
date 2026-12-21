import * as T from 'three'

// Coordinates are metres on the wall, so an 8 cm course retains its scale
// on a narrow pier, an extruded block and a long instanced street frontage.
export const brickPattern=`
  vec3 firedClay(vec3 col,vec2 p) {
    vec2 grid=p*vec2(4.,12.);
    vec2 aa=clamp(fwidth(grid),.0005,1.1);
    float fade=1.-smoothstep(.2,.94,max(aa.x,aa.y));
    if(fade<.001)return col;
    grid.x+=.5*mod(floor(grid.y),2.);
    vec2 cell=floor(grid);
    vec3 hash=fract(vec3(cell.xyx)*vec3(.1031,.1030,.0973));
    hash+=dot(hash,hash.yzx+33.33);
    vec2 rnd=fract((hash.xx+hash.yz)*hash.zy);
    vec2 local=fract(grid);
    vec2 d=min(local,1.-local);
    vec2 mortar=1.-smoothstep(vec2(.019,.053)-aa*.5,vec2(.019,.053)+aa*.5,d);
    float ridge=1.-smoothstep(.074-aa.y*.5,.1+aa.y*.5,local.y);
    vec3 clay=col*(.805+.31*rnd.x)*vec3(.98+.065*rnd.y,.98+.085*rnd.x,.99+.10*rnd.y);
    vec3 seam=mix(col,vec3(.38,.327,.274),.62);
    vec3 sampleCol=mix(clay,seam,max(mortar.x,mortar.y))*(1.-.28*ridge);
    return mix(col,sampleCol,fade);
  }
`
export function bond(mat){
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 vCourse; varying float vVertical;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec3 localPos=position;
      vec3 localNormal=normal;
      #ifdef USE_INSTANCING
        localPos=(instanceMatrix*vec4(position,1.)).xyz;
        localNormal=mat3(instanceMatrix)*normal;
      #endif
      vec2 side=vec2(-localNormal.z,localNormal.x);
      vVertical=length(side)/max(.001,length(localNormal));
      vCourse=vec2(dot(localPos.xz,side)/max(.001,length(side)),localPos.y);
    `)
    shader.fragmentShader='varying vec2 vCourse; varying float vVertical;\n'+brickPattern+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      if(vVertical>.7)diffuseColor.rgb=firedClay(diffuseColor.rgb,vCourse);
    `)
  }
  return mat
}

export const brickSurface=bond(new T.MeshLambertMaterial())
export const panes=new T.MeshLambertMaterial()
export const afterDark={value:0}

// Window muntins, recessed lintel, fabric blinds and occupied rooms from
// the same instance ID in each lighting state. Fades before subpixel scale.
panes.onBeforeCompile=shader=>{
  shader.uniforms.roomLight=afterDark
  shader.vertexShader='varying vec2 vPane; varying vec2 vUnit;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    vPane=uv;
    float n=float(gl_InstanceID);
    vUnit=fract(vec2(n*.3684855,n*.6119273)+vec2(.023,.129));
  `)
  shader.fragmentShader='varying vec2 vPane; varying vec2 vUnit; uniform float roomLight;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 edge=min(vPane,1.-vPane);
    vec2 aa=clamp(fwidth(vPane),.0007,.52);
    float show=1.-smoothstep(.07,.55,max(aa.x,aa.y));
    float bars=1.-smoothstep(.009-aa.x*.5,.009+aa.x*.5,abs(vPane.x-.52));
    float transom=1.-smoothstep(.013-aa.y*.5,.013+aa.y*.5,abs(vPane.y-.72));
    vec2 surround=1.-smoothstep(vec2(.031)-aa*.5,vec2(.031)+aa*.5,edge);
    float frame=max(max(surround.x,surround.y),max(bars,transom))*show;
    float shadow=mix(1.,.51+.49*smoothstep(0.,.16,1.-vPane.y),show);
    float blindTop=min(1.,.49+vUnit.x*1.35);
    float shade=smoothstep(blindTop-.003-aa.y*.5,blindTop+.003+aa.y*.5,vPane.y)*show;
    vec3 tone=diffuseColor.rgb*(.81+.38*vPane.y);
    vec3 cloth=mix(vec3(.29,.284,.248),vec3(.53,.44,.345),vUnit.y);
    diffuseColor.rgb=mix(mix(tone,cloth,shade)*shadow,vec3(.037,.045,.04),frame);
    if(vUnit.y>.704)totalEmissiveRadiance+=vec3(.97,.56,.235)*roomLight*(1.-frame)*(.79-.55*shade)*(.48+vUnit.x*.72);
  `)
}
