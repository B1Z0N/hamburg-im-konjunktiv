import {t} from './i18n.js'
import {studyCopy} from './content.js'
import {attribution} from './credits.js'
import {capture,describe,valid} from './views.js'
import {methodOf,collectionCodeOf,studies,titleOf} from './catalog.js'

// The PNG contains three uncompressed, standard UTF-8 iTXt chunks. No server,
// filesystem path, external image reference or browser storage key is used.
const key='HamburgView1'
const pngHeader=[137,80,78,71,13,10,26,10]
const encoder=new TextEncoder()
const decoder=new TextDecoder('utf-8',{fatal:true})
const table=Uint32Array.from({length:256},(_,c)=>{
  for(let i=0;i<8;i++)c=c&1?0xedb88320^(c>>>1):c>>>1
  return c
})
function crc32(bytes){
  let sum=0xffffffff
  for(const b of bytes)sum=table[(sum^b)&255]^(sum>>>8)
  return (sum^0xffffffff)>>>0
}
function textChunk(label,content){
  const payload=encoder.encode('iTXt'+label+'\0\0\0\0\0'+content)
  const data=new Uint8Array(payload.length+8),view=new DataView(data.buffer)
  view.setUint32(0,payload.length-4)
  data.set(payload,4)
  view.setUint32(data.length-4,crc32(payload))
  return data
}

export function asPostcard(png,v){
  if(!valid(v))return png
  const p=studies[v.id]
  const title='Hamburg im Konjunktiv · '+collectionCodeOf(v.id)+' · '+titleOf(v.id)+' · '+describe(v)
  const notes=['Unabhängige digitale Modellstudie','Historischer Entwurf / Vorlage: '+(p.variants?.[v.variant]??p.author),p.year,methodOf(v.id).title].join(' · ')
  const included=v.design?'Eingeblendet · '+v.selection.map(collectionCodeOf).join(', '):'Hamburg heute'
  const details=[notes,p.model,included,...p.links.map(a=>a.join(' · ')),attribution].join('\n')
  // An HTML canvas encoder ends the PNG with its 12-byte IEND chunk.
  return new Blob([png.slice(0,-12),textChunk('Title',title),textChunk('Description',details),
    textChunk(key,JSON.stringify(v)),png.slice(-12)],{type:'image/png'})
}

export async function readPostcard(file){
  // Read only a small bounded metadata field, never render the supplied image.
  if(!file||file.size<45||file.size>32*1024*1024)return null
  try{
    const buffer=await file.arrayBuffer()
    const bytes=new Uint8Array(buffer),view=new DataView(buffer)
    if(!pngHeader.every((n,i)=>n===bytes[i]))return null
    if(view.getUint32(8)!==13||view.getUint32(12)!==0x49484452)return null
    let result=null,hasImage=false
    for(let i=8,count=0;i+12<=bytes.length&&count++<4096;){
      const size=view.getUint32(i),type=view.getUint32(i+4),end=i+8+size
      if(end+4>bytes.length)return null
      if(type===0x49444154&&size)hasImage=true
      if(type===0x49454e44)return hasImage&&!size&&end+4===bytes.length?result:null
      if(type===0x69545874&&size<4096&&size>key.length+5){
        const body=bytes.subarray(i+8,end)
        if(decoder.decode(body.subarray(0,key.length+5))===key+'\0\0\0\0\0'){
          if(result||view.getUint32(end)!==crc32(bytes.subarray(i+4,end)))return null
          const record=JSON.parse(decoder.decode(body.subarray(key.length+5)))
          if(!valid(record))return null
          result=record
        }
      }
      i=end+4
    }
  }catch{ /* Unrecognised or damaged image. */ }
  return null
}

export function exportImage(scene,state,nav){
  const view=capture(state,nav)
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
  const w=canvas.width=scene.width,h=canvas.height=scene.height
  const font=Math.max(11,Math.floor(w/93)),pad=font*1.35
  ctx.drawImage(scene,0,0)
  const fade=ctx.createLinearGradient(0,h-font*9,0,h)
  fade.addColorStop(0,'#05132400');fade.addColorStop(1,'#051324e6')
  ctx.fillStyle=fade;ctx.fillRect(0,h-font*9,w,font*9)
  if(state.split){
    const x=(1-state.ratio)*w
    ctx.fillStyle='#fffbec'
    ctx.fillRect(x-1,0,2,h-font*7)
    ctx.font=`bold ${font}px sans-serif`
    for(const [label,px] of [['Entwurf',pad],['Heute',w-pad-font*4.68]]){
      ctx.fillStyle='#0d2234b0'
      ctx.fillRect(px-.48*font,pad*.53,font*5.26,font*1.87)
      ctx.fillStyle='white';ctx.fillText(t(label),px,pad*1.6)
    }
  }
  const name=studyCopy(state.id).name
  ctx.fillStyle='#fffef9'
  ctx.font=`${font*2.15}px Georgia,serif`
  ctx.fillText(name+'  ·  ' +t(state.split?'Vergleich':state.active.size?'Entwurf':'Heute'),pad,h-pad*2.42,w-pad*2)
  ctx.font=`${font*.92}px sans-serif`
  ctx.fillText(t('Modellstudie','Model study')+'   ·   © '+t('OpenStreetMap-Mitwirkende','OpenStreetMap contributors')+'   ·   Freie und Hansestadt Hamburg, LGV (DL-DE BY 2.0, '+t('bearbeitet','modified')+')',pad,h-pad,w-pad*2)
  const nameOnDisk='Hamburg-'+collectionCodeOf(state.id)+'-'+(state.split?'Vergleich':state.active.size?'Entwurf':'Heute')+'.png'
  canvas.toBlob(file=>{
    if(!file)return
    const a=document.createElement('a')
    a.href=URL.createObjectURL(asPostcard(file,view))
    a.download=nameOnDisk
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  },'image/png')
}
