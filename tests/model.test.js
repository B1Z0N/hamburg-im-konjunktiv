import test from 'node:test'
import {cableXY,cableLength,heights} from '../src/cable-layout.js'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {world,local,deck,level,roadHeight,roadRamp,gardenBeds,vents,floorAt,toggleSet,cableAt,presets} from '../src/model.js'
const grid=gunzipSync(readFileSync('public/data/walk.bin.gz'))
const on=new Set([4]), off=new Set()
test('700 m end to end and reversible coordinate transform',()=>{
  const [x,z]=world(0,0),[a,b]=world(0,700)
  assert.equal(Math.round(Math.hypot(a-x,b-z)),700)
  for(const u of [-30,0,30]) for(let v=0;v<=700;v+=10) {
    const [p,q]=local(...world(u,v))
    assert.ok(Math.abs(p-u)+Math.abs(q-v)<1e-8)
  }
})
test('continuous walking path from the park to Grasbrook, both directions',()=>{
  for (const u of [-4,4]) {
    let last=5
    for(let v=-22;v<722;v+=.25) {
      const h=floorAt(...world(u,v),on,grid)
      assert.ok(h!==null && Math.abs(h-last)<.3,`step at ${u},${v} height ${h}`)
      if(v>.01&&v<699.99)assert.ok(Math.abs(h-level(v))<.01)
      last=h
    }
  }
})
test('promenades, shop walls, water and existing crossing',()=>{
  assert.equal(floorAt(...world(-27,414),on,grid),deck)
  assert.equal(floorAt(...world(18,70),on,grid),null)
  assert.equal(floorAt(...world(4,480),off,grid),null)
  assert.equal(floorAt(-215,-760,off,grid),5.32)
})
test('combinations are independent, selection retained',()=>{
  const set=toggleSet(toggleSet(on,5),31)
  assert.deepEqual([...set],[4,5,31])
  assert.deepEqual([...toggleSet(set,4)],[5,31])
  assert.deepEqual([...on],[4])
})
test('river crossing leaves at least 80 m for shipping including cabin',()=>{
  // Check all water cells below both carriage centres and the entire
  // span between supports, including the piers within the river.
  for(const d of [-6,0,6]){
    let waterMetres=0
    for(let t=0;t<=cableLength;t+=.25){
      const [x,z]=cableXY(t,d)
      const river=grid[Math.floor(z+4000)*10000+Math.floor(x+8000)]===1
      if(river)waterMetres+=.25
      if(river||t>=heights[1][0]&&t<=heights[2][0])assert.ok(cableAt(t)-7>=80,`clearance at ${t} m`)
    }
    assert.ok(waterMetres>380)
  }
})
test('shore viewpoints are on accessible land',()=>{
  for(const [id,p] of Object.entries(presets)){
    const [x,y,z]=p[1][1]
    assert.ok(floorAt(x,z,new Set([+id]),grid)!=null,id)
  }
})
test('roadway rises over 80 m while the upper paths avoid glazed openings',()=>{
  assert.equal(roadRamp,80)
  for(const z of [0,20,40,60,80,400])assert.equal(roadHeight(z),roadHeight(700-z))
  assert.ok(Math.abs((roadHeight(80)-roadHeight(0))/80-.1)<.001)
  assert.equal(vents.length,5)
  for(const v of vents){
    assert.ok(gardenBeds.includes(v))
    for(const s of [-1,1]){
      assert.equal(floorAt(...world(2.6*s,v),on,grid),null)
      assert.equal(floorAt(...world(4*s,v),on,grid),deck)
      assert.equal(floorAt(...world(0,v+13.8*s),on,grid),deck)
    }
  }
})

test('pedestrians round every planter and glass opening without entering the guided lane',async()=>{
  const {onWalk,walkingLoops}=await import('../src/walk-cycle.js')
  const {deckBlocked}=await import('../src/model.js')
  for(const loop of walkingLoops){
    for(let d=-1;d<loop.length+1;d+=.05){
      const {x,z,turn}=onWalk(loop,d)
      const next=onWalk(loop,d+.001)
      assert.ok(Math.abs((next.x-x)*1000-Math.sin(turn))<.001)
      assert.ok(Math.abs((next.z-z)*1000-Math.cos(turn))<.001)
      for(const offset of [-.25,0,.25])assert.equal(deckBlocked(x+offset,z),false)
      if(z>97&&z<606)assert.ok(Math.abs(x-4)>.55)
    }
  }
})

test('walking animation plants each foot during stance and preserves bone length',async()=>{
  const {legPose}=await import('../src/walk-cycle.js')
  for(const stride of [.689,.711,.739]){
    for(let i=0;i<1000;i++){
      const phase=i/1000
      const {hip,kneeY,kneeZ,ankle,foot,tilt}=legPose(phase,stride)
      assert.ok(Math.abs(Math.hypot(hip-kneeY,kneeZ)-.252)<1e-6)
      assert.ok(Math.abs(Math.hypot(kneeY-ankle,kneeZ-foot)-.246)<1e-6)
      assert.ok(ankle>=.048)
      if(phase<.59){
        assert.ok(Math.abs(foot+phase*stride-.295*stride)<1e-7)
        assert.equal(tilt,0)
      }
    }
  }
})

test('the bridge lanes take parallel right turns and slow down on the two banks',async()=>{
  const {laneU,bend,streetFloor,roadCentre,cruise,apronDepth,corridor}=await import('../src/landing-layout.js')
  for(const end of [-1,1])for(const s of [-1,1]){
    const lanes=[0,1].map(i=>bend(end,s*laneU(i),i))
    const [a,b]=lanes
    assert.ok(Math.abs(a.start-b.start)<.00001)
    assert.ok(a.start>apronDepth)
    for(let i=0;i<101;i++){
      const [[x,z],[u,v]]=lanes.map(l=>l.point(l.start+(l.link-l.start)*i/100))
      assert.ok(Math.abs(Math.hypot(x-u,z-v)-3.93)<.00001)
    }
    for(const [i,l] of lanes.entries()){
      assert.ok(Math.abs(l.distance(l.span)-l.length)<.000001)
      let min=100
      for(let j=0;j<l.span;j+=.25){
        const m=l.distance(j)
        const speed=(l.distance(j+.25)-m)*4*cruise(i)
        assert.ok(speed>0&&speed<=cruise(i)+.0001)
        min=Math.min(min,speed)
        if(m<apronDepth)continue
        const [u,v]=l.point(m)
        const at=end===1?v-700:-v
        assert.ok(Math.abs(u)<27.2||Math.abs(at-roadCentre(end,u))<=corridor,'car off carriageway')
        assert.ok(Number.isFinite(streetFloor(u,v,false)))
        if(end===1)assert.equal(streetFloor(u,v,true),undefined)
        const [x,z]=world(u,v)
        assert.equal(grid[Math.floor(z+4000)*10000+Math.floor(x+8000)],0,'car outside free land')
      }
      assert.ok(Math.abs(min*min/l.radius-2.25)<.001)
    }
  }
})
