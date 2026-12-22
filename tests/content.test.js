import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync as read,readdirSync as dir} from 'node:fs'
import {gunzipSync as unpack} from 'node:zlib'
import {chapters,studies} from '../src/catalog.js'
import {search} from '../src/search.js'
import {tracks,eye,presets,terrain,installTerrain,floorAt,canWalk,include,toggleSet,together,alternatives} from '../src/model.js'
import {seats} from '../src/oldtown-layout.js'
import {garageLocal,garageWorld,baysPerFloor,levels} from '../src/garage-layout.js'
const json=name=>JSON.parse(read('public/data/'+name+'.json'))
const data=name=>unpack(read('public/data/'+name+'.bin.gz'))
installTerrain(json('heights'))
const ids=Object.keys(studies).map(Number)
const grid=data('walk')
test('indexed chapters, working poses and declared sources match',()=>{
  assert.equal(chapters.length,32)
  assert.deepEqual(Object.keys(presets),Object.keys(studies))
  for(const [i,c] of chapters.entries()){
    assert.equal(c.id,i+1)
    if(i>0)assert.ok(chapters[i-1].page<c.page)
  }
  for(const id of ids){
    const s=studies[id]
    assert.ok(s.model&&s.author&&s.year&&s.guide&&s.links.length,id)
    for(const [label,url] of s.links){
      assert.ok(label)
      assert.equal(new URL(url).protocol,'https:')
    }
    assert.equal(presets[id].length,4,id)
    for(const [name,position,target] of presets[id]){
      assert.ok(name)
      for(const v of [position,target]){
        assert.equal(v.length,3,id)
        assert.ok(v.every(Number.isFinite),id)
      }
      const [x,y,z]=position
      if(y===5+eye)assert.notEqual(floorAt(x,z,new Set([id]),grid),null,`${id} ${name}${x},${z}${y}`)
    }
  }
})
test('chapter search recognises German spelling, ranges, numerals and alternative titles',()=>{
  const results=q=>search(q).map(c=>c.id)
  assert.equal(results('').length,32)
  assert.deepEqual(results('4'),[4])
  assert.deepEqual(results('Bridge 04'),[4])
  assert.deepEqual(results('Teherani'),[4])
  assert.ok(results('MOENCKEBERGSTRASSE').includes(7))
  assert.ok(results('2002').includes(13))
  assert.ok(results('chicago').includes(1))
  assert.ok(results('Perrault').includes(11))
})
test('a change at one site preserves all unrelated proposals',()=>{
  for(const [a,b] of Object.entries(alternatives)){
    const all=together(ids,[+a])
    assert.equal(alternatives[b],+a)
    assert.ok(all.has(+a)&&!all.has(b))
    const switched=include(all,b)
    assert.equal(switched.size,all.size)
    assert.ok(switched.has(b)&&!switched.has(+a))
    assert.ok(all.has(+a))
    assert.deepEqual(toggleSet(switched,b),toggleSet(all,+a))
  }
})
test('replacement masks control walking, including IDs reserved for water and bridges',()=>{
  for(const id of [1,2,3,4,5,11,15,20]){
    const code=id<4?60+id:id
    assert.equal(canWalk(code,new Set()),false)
    assert.equal(canWalk(code,new Set([id])),true)
  }
  for(const id of [22,23])assert.ok(canWalk(33,new Set([id])))
  for(const v of [1,255])assert.equal(canWalk(v,new Set(ids)),false)
  assert.equal(canWalk(3,new Set([4])),false)
})
test('guided routes start at viewpoint 3 and remain continuous for the whole trip',()=>{
  for(const [id,t] of Object.entries(tracks)){
    assert.ok(t.start>=0&&t.start<t.length&&t.speed>0)
    assert.deepEqual(presets[id][2][1],t.point(t.start))
    for(let d=0;d<=t.length;d++){
      const [x,y,z]=t.point(d)
      assert.ok([x,y,z].every(Number.isFinite))
      if(id!=='25')assert.ok(y>terrain(x,z),`${id} at ${d} m`)
      if(t.bearing)assert.ok(Number.isFinite(t.bearing(d)))
      if(d>0){
        const [u,h,v]=t.point(d-1)
        assert.ok(Math.hypot(u-x,h-y,v-z)<1.17,`${id} at ${d} m`)
      }
    }
  }
})
test('two underground projects can coexist without changing walking heights',()=>{
  const combined=new Set([25,28])
  for(const id of [25,28]){
    const [x,h,z]=presets[id][3][1]
    const underground=floorAt(x,z,combined,grid,h)
    assert.ok(underground<0)
    assert.equal(underground,floorAt(x,z,new Set([id]),grid,h))
    assert.equal(floorAt(x,z,new Set(),grid,h),null)
  }
  const [u,v]=garageLocal(...garageWorld(32,87))
  assert.ok(Math.abs(u-32)+Math.abs(v-87)<1e-8)
  assert.equal(baysPerFloor*levels.length,4000)
  assert.equal(seats.length,39)
})
test('the 60 source tiles only contain complete triangles with valid attribution masks',()=>{
  let triangles=0
  const files=dir('public/data').filter(file=>file.startsWith('city_'))
  assert.equal(files.length,60)
  const idsInTiles=new Set()
  for(const file of files){
    const block=unpack(read('public/data/'+file))
    assert.equal(block.length%24,0)
    for(let i=0;i<block.length;i+=24){
      const mask=block[i+7]
      if(mask)idsInTiles.add(mask)
      assert.equal(mask,block[i+15]);assert.equal(mask,block[i+23])
      triangles++
    }
  }
  assert.equal(triangles,1250564)
  assert.equal(grid.length,60000000)
  const removed=json('map').removed
  assert.deepEqual(new Set(removed.map(d=>d[1])),idsInTiles)
  assert.equal(removed.filter(d=>d[1]===4).length,14)
  for(const id of idsInTiles)assert.ok(studies[id]||id===33||id===35||id===38)
})
test('photographic replacements stay inside both the texture bundle and cadastral tiles',()=>{
  const details=json('details')
  const chunks=new Map()
  const cursors=new Map()
  const sizes=new Map()
  for(const {chunk,count,offset,webp,bounds,entry:[start,n,x,z]} of details){
    if(!chunks.has(chunk)){chunks.set(chunk,data(chunk));cursors.set(chunk,0)}
    const bundle=chunks.get(chunk)
    assert.equal(cursors.get(chunk),offset)
    assert.equal(bundle.subarray(offset,offset+4).toString('ascii'),'RIFF')
    assert.equal(bundle.subarray(offset+8,offset+12).toString('ascii'),'WEBP')
    assert.equal(count%3,0)
    assert.equal(bounds.length,10)
    const pad=(offset+webp)&1
    cursors.set(chunk,offset+webp+pad+10*count)
    const name=`city_${x}_${z}`
    if(!sizes.has(name))sizes.set(name,data(name).length)
    assert.ok(start>=0&&n>0&&(start+n)*8<=sizes.get(name))
  }
  for(const [chunk,bundle] of chunks)assert.equal(cursors.get(chunk),bundle.length)
})
test('chapter one contains two independent locations and one shared book entry',async()=>{
  const {searchStudies}=await import('../src/search.js')
  assert.deepEqual(search('01').map(c=>c.id),[1])
  assert.deepEqual(searchStudies('01'),[36,1])
  assert.deepEqual(searchStudies('01a'),[36])
  assert.deepEqual(searchStudies('Poitiers'),[36])
  assert.deepEqual(searchStudies('01b'),[1])
  assert.deepEqual(searchStudies('','later'),[39,2,3,16])
  assert.deepEqual(new Set(searchStudies('','routes')),new Set(Object.keys(tracks).map(Number)))
  const all=together(ids,[1])
  assert.ok(all.has(36)&&all.has(1)&&!all.has(21))
  const fair=include(all,21)
  assert.ok(fair.has(36)&&!fair.has(1)&&fair.has(21))
  assert.equal(json('map').removed.filter(d=>d[1]===36).length,1)
})
test('the distant city encloses the 60 square kilometre window without covering its streets',()=>{
  const {strips,ground,objects}=json('horizon')
  let area=0
  for(const [index,[a,b,c,d]] of strips.entries()){
    area+=(c-a)*(d-b)
    assert.ok(a>=2000||c<=-8000||b>=2000||d<=-4000)
    const points=data('horizon-'+index)
    assert.equal(points.length%18,0)
    assert.ok(ground[index]>0&&ground[index]*6<=points.length)
    for(let i=0;i<points.length;i+=6){
      const x=points.readInt16LE(i)/2,z=points.readInt16LE(i+4)/2
      assert.ok(x>=a&&x<=c&&z>=b&&z<=d)
    }
  }
  assert.equal(area,192000000)
  const blocks=data('horizon-city')
  assert.equal(blocks.length,objects*14)
  for(let i=0;i<blocks.length;i+=14){
    assert.ok(blocks.readInt16LE(i+4)>0&&blocks.readInt16LE(i+6)>0&&blocks.readInt16LE(i+8)>0)
  }
})
test('Fischmarkt, the later Tchibo plan and today have distinct ground and building masks',async()=>{
  const {marketTrack,marketWorld,terrace}=await import('../src/fischmarkt-layout.js')
  const earlier=new Set([37]),later=new Set([16])
  for(const on of [earlier,later])assert.ok(canWalk(38,on))
  assert.ok(!canWalk(38,new Set())&&!canWalk(37,later)&&!canWalk(16,earlier))
  assert.deepEqual([...include(earlier,16)],[16])
  assert.deepEqual(search('16a').map(c=>c.id),[16])
  assert.deepEqual(search('16b').map(c=>c.id),[16])
  assert.ok(together(ids,[]).has(37))
  for(let m=0;m<=marketTrack.length;m+=.2){
    const [x,y,z]=marketTrack.point(m)
    assert.equal(floorAt(x,z,earlier,grid,y)+eye,y)
  }
  for(const u of [-18,18]){
    const [x,z]=marketWorld(u,29)
    assert.equal(floorAt(x,z,earlier,grid,terrace+eye),terrace)
    assert.ok(floorAt(x,z,earlier,grid,6.68)<6)
  }
  assert.ok(json('map').removed.filter(r=>r[1]===38).length>0)
})

test('canal studies differ at the hotel and share three other replacement footprints',async()=>{
  const {arcadeTrack,sonnFloor,planArea,highParts,edges}=await import('../src/sonnin-layout.js')
  const {searchStudies}=await import('../src/search.js')
  assert.deepEqual(searchStudies('02'),[39,2])
  assert.deepEqual(searchStudies('02a'),[39])
  assert.ok(together(ids,[]).has(39))
  assert.equal(planArea,62356)
  assert.ok(planArea<=63000)
  assert.ok(highParts.every(([, , , ,n])=>n<=16))
  assert.ok(edges.every(([, , , ,n])=>n<=9))
  const removed=json('map').removed
  assert.equal(removed.filter(r=>r[1]===2).length,3)
  assert.deepEqual(removed.filter(r=>r[1]===39).map(r=>r[0]),['DEHHALKA3Bm00095'])
  assert.ok(canWalk(39,new Set([39]))&&!canWalk(39,new Set([2])))
  const {canalWorld}=await import('../src/quarter-layout.js')
  for(const z of [76.5,156.75])for(let u=1;u<62;u++){
    const [x,,v]=canalWorld(u,z)
    assert.equal(floorAt(x,v,new Set([2]),grid),5.57)
  }
  assert.deepEqual(presets[39][1],presets[2][1])
  for(const id of [2,39])assert.ok(canWalk(62,new Set([id])))
  for(let m=0;m<=arcadeTrack.length;m+=.2){
    const [x,y,z]=arcadeTrack.point(m)
    const floor=sonnFloor(x,z)
    assert.equal(floor,5.57,'canal walk at '+m+' m')
    assert.ok(Math.abs(floor+eye-y)<.01)
    assert.equal(floorAt(x,z,new Set([39]),grid),floor)
  }
})

test('the terrain mask follows every removed building, including shared and boundary pixels',async()=>{
  const {footprintTile}=await import('../src/ground-cover.js')
  const records=json('map').removed,regions=new Map(),covered=new Set()
  let cells=0
  for(let i=-3;i<=1;i++)for(let j=-1;j<=1;j++){
    const area=footprintTile(grid,records,i,j)
    if(area)regions.set(i+','+j,area)
  }
  for(const [gid,id,x,z,X,Z] of records){
    assert.ok(id>0&&id<64)
    const code=id<4?60+id:id
    for(let b=Math.floor(z);b<=Z;b++)for(let a=Math.floor(x);a<=X;a++){
      if(grid[(b+4000)*10000+a+8000]!==code)continue
      const tile=regions.get((Math.floor(a/2000)+1)+','+(-Math.floor(b/2000)-1))
      const p=2*(a-tile.x0+(b-tile.z0)*tile.width)
      assert.equal(tile.data[p],id)
      assert.equal(tile.data[p+1],255)
      covered.add(gid)
      cells++
    }
  }
  assert.ok(cells>180000)
  assert.equal(covered.size,records.length)
  const data=footprintTile(grid,records,0,0)
  assert.equal(data.data[0],0)
})

test('Spielbudenplatz has two fields, a clear crossing and an uninterrupted walk',async()=>{
  const {cols,rows,plazaLocal,plazaWorld,lightCell,rise,west,east,westEnd,eastStart,halfWidth}=await import('../src/spiel-layout.js')
  assert.equal(cols*rows,800)
  assert.equal(rise(west),4)
  assert.equal(rise(east),0)
  const lights=new Set()
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    const [u,v]=lightCell(i,j)
    assert.ok((u>west&&u<westEnd||u>eastStart&&u<east)&&Math.abs(v)<halfWidth)
    lights.add([u,v].join())
  }
  assert.equal(lights.size,800)
  const t=tracks[13],on=new Set([13])
  const [a,y,b]=t.point(0)
  assert.ok(Math.abs(plazaLocal(a,b)[0]+130)<.00001)
  let prev=y
  for(let j=0;j<=t.length*5;j++){
    const [x,h,z]=t.point(j/5)
    assert.ok(Math.abs(floorAt(x,z,on,grid,h)+eye-h)<.0001,'height at '+j/5)
    assert.ok(Math.abs(prev-h)<.4,'step at '+j/5)
    prev=h
  }
  for(const u of [-42,84]){
    assert.equal(floorAt(...plazaWorld(u,0),new Set(),grid),null)
    assert.ok(floorAt(...plazaWorld(u,0),on,grid)>16)
  }
})
