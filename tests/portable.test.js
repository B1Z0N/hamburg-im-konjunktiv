import {studyCopy,sceneCopy} from '../src/content.js'
import {setLanguage} from '../src/i18n.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync as read} from 'node:fs'
import {gunzipSync,crc32} from 'node:zlib'
import {asPostcard,readPostcard} from '../src/postcard.js'
import {valid} from '../src/views.js'
import {locationView,presetHash,atlasPanels} from '../src/links.js'
import {studyIds} from '../src/catalog.js'
import {presets} from '../src/model.js'

const view={
  id:4,selection:[36,4,19,11,26,32],design:true,variant:1,shut:true,time:2,split:true,ratio:.55,
  view:2,track:100.68,mode:'walk',eye:[-232,21.18,-742],target:[0,0,0],yaw:1,pitch:-.017
}
const png=new Blob([Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64')],{type:'image/png'})
test('an original exported PNG transports the view, references and attribution',async()=>{
  const card=asPostcard(png,view)
  const data=Buffer.from(await card.arrayBuffer())
  assert.equal(card.type,'image/png')
  assert.deepEqual(await readPostcard(card),view)
  assert.ok(data.includes('OpenStreetMap-Mitwirkende'))
  assert.ok(data.includes('Vermessung (LGV)'))
  assert.ok(data.includes('Living Bridge'))
  for(let i=8;i<data.length;){
    const len=data.readUInt32BE(i)
    assert.equal(crc32(data.subarray(i+4,i+8+len)),data.readUInt32BE(i+8+len))
    i+=12+len
  }
  data[data.indexOf('21.18')]=48
  assert.equal(await readPostcard(new Blob([data])),null)
  assert.equal(await readPostcard(card.slice(0,-12)),null)
  assert.equal(await readPostcard(png),null)
  assert.equal(await readPostcard(new Blob(['Not a picture'])),null)
})
test('malformed scene data and conflicting proposals cannot be restored',()=>{
  for(const patch of [{id:34},{eye:[0,0,Infinity]},{selection:[4,4]},{selection:[1,21]},{selection:[4,22,23]},{selection:[16,37]},{selection:[2,39]},
     {track:7000},{design:false},{shut:'true'},{time:3},{variant:-1},{pitch:90},{ratio:2},{ratio:0},{ratio:1},{view:4}]){
    assert.ok(!valid({...view,...patch}))
  }
})
test('complete comparison endpoints can be saved and restored',()=>{
  assert.ok(valid({...view,split:false,design:true,ratio:0}))
  assert.ok(valid({...view,split:false,design:false,ratio:1}))
})
test('each public entry opens its own study and camera, including both sites in chapter one',()=>{
  const hashes=new Set()
  for(const id of studyIds)for(const view of presets[id].keys()){
    const s=presetHash(id,view)
    hashes.add(s)
    assert.deepEqual(locationView(s),{id,view,design:true,time:0,split:false})
    assert.deepEqual(locationView(s+'-vergleich-abend'),{id,view,design:true,time:1,split:true})
    assert.deepEqual(locationView(s+'-vergleich34-abend'),{id,view,design:true,time:1,split:true,ratio:.34})
    assert.deepEqual(locationView(s+'-heute-nacht'),{id,view,design:false,time:2,split:false})
  }
  assert.equal(hashes.size,140)
  assert.equal(locationView('#02-1').id,2)
  assert.equal(locationView('#02a-2').id,39)
  for(const h of ['','#01-1','#02-6','#36-1','#01a-1-2','#01c-2','#04-1-heute-vergleich','#04-1-vergleich99','#04-1-heute50','#abc'])assert.equal(locationView(h),null)
})
test('OSM layers are available separately in local coordinates',()=>{
  const layers=JSON.parse(gunzipSync(read('public/data/hamburg-osm.json.gz')))
  assert.match(layers.license,/odbl\/1-0/)
  assert.match(layers.coordinates,/25832/)
  assert.match(layers.attribution,/OpenStreetMap/)
  assert.ok(layers.city.trees.length>1000&&layers.city.water.length>500)
  assert.ok(layers.regions.coast.length>200)
  assert.equal(Object.keys(layers.piers).length,32)
})

import {panoramas,panoramaFor} from '../src/panoramas.js'
import {floorAt,eye} from '../src/model.js'

test('all studies and city views have bilingual descriptions and valid links',()=>{
  for(const language of ['de','en']){
    setLanguage(language)
    for(const id of studyIds){
      const copy=studyCopy(id)
      assert.ok(copy.name&&copy.place&&copy.text,id)
      for(const k of presets[id].keys())assert.ok(locationView(presetHash(id,k)))
    }
    for(const {hash,key} of panoramas){
      assert.ok(panoramaFor(hash))
      assert.ok(sceneCopy(key).text)
    }
  }
  setLanguage('de')
})

test('the three bundled pictures still restore the scenes described in the guide',async()=>{
  const open=name=>readPostcard(new Blob([read('docs/'+name+'.png')]))
  for(const [name,hash] of [['Glas-am-Kai','#blick-giebel'],['Gondeln-im-Abendlicht','#blick-ponton']]){
    const saved=await open(name),expected=panoramaFor(hash)
    assert.ok(valid(saved),name)
    for(const field of ['id','selection','time','eye','target','mode','design','split']){
      assert.deepEqual(saved[field],expected[field],name+' '+field)
    }
    // Exported camera angles are rounded to five decimal places.
    for(const angle of ['pitch','yaw'])assert.ok(Math.abs(saved[angle]-expected[angle])<.00001)
  }
  const lights=await open('Moin-Hamburg')
  assert.ok(valid(lights))
  assert.deepEqual([lights.id,lights.view,lights.time],[13,3,2])
  assert.deepEqual(lights.lettering,['MOIN','HAMBURG'])
})

test('curated views link to compatible selections with an orbit or a walkable start',()=>{
  const keys=new Set()
  const grid=gunzipSync(read('public/data/walk.bin.gz'))
  for(const p of panoramas){
    const v=p.view
    assert.ok(valid(v)&&v.selection.includes(v.id),p.key)
    assert.ok(!keys.has(p.hash))
    keys.add(p.hash)
    assert.deepEqual(panoramaFor(p.hash),v)
    assert.deepEqual(panoramaFor(p.hash+'-heute'),{...v,design:false})
    assert.deepEqual(panoramaFor(p.hash+'-vergleich86'),{...v,split:true,ratio:.86})
    if(v.mode==='orbit'){
      const d=Math.hypot(...v.target.map((c,i)=>c-v.eye[i]))
      assert.ok(d>=55&&d<=1750&&v.pitch<=-.025&&v.pitch>=-1.47,p.key)
    }
    if(v.mode==='walk'){
      const [x,y,z]=v.eye
      const projects=new Set(v.selection)
      assert.equal(floorAt(x,z,projects,grid)+eye,y)
      const today=floorAt(x,z,new Set(),grid)
      assert.ok(today!==null&&Math.abs(today+eye-y)<=.25)
      let h=y-eye
      const length={aufgang:700,kai:238,ponton:2.5}[p.key]
      assert.ok(length>0)
      for(let d=0;d<length;d+=.2){
        const next=floorAt(x+d*Math.sin(v.yaw),z-d*Math.cos(v.yaw),projects,grid,h+eye)
        assert.ok(next!==null&&Math.abs(next-h)<.68,p.key+' after '+d+' m')
        h=next
      }
    }
  }
  assert.equal(keys.size,8)
  assert.equal(panoramaFor('#blick-grasbrook').selection.length,31)
  for(const key of ['#blick-unknown','#blick-aufgang-00','#blick-aufgang-vergleich1','#blick-aufgang-heute50','#blick-seilbahn-vergleich99'])assert.equal(panoramaFor(key),null)
})

test('light messages respect the two display widths and can travel inside a PNG',async()=>{
  const {lightWords,validWords,lightDisplay}=await import('../src/lettering.js')
  const words=lightWords('Moin',' Grüße ♥!')
  assert.deepEqual(words,['MOIN','GRÜSSE ♥!'])
  assert.deepEqual(lightWords('Hamburg','012345678901234'),['HAMB','012345678901'])
  assert.equal(validWords(['','']),false)
  assert.equal(validWords(['MOIN','<html>']),false)
  assert.equal(validWords(['A','B','C']),false)
  const pixels=lightDisplay(words)
  assert.equal(pixels.length,800)
  assert.ok(pixels.some(v=>v>0))
  assert.ok(pixels.slice(0,28).every(v=>v===0))
  assert.ok(!valid({...view,lettering:words}))
  const msg={...view,selection:[13],id:13,view:3,track:null,lettering:words}
  assert.deepEqual(await readPostcard(asPostcard(png,msg)),msg)
})
