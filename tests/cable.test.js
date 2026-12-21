import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync as file} from 'node:fs'
import {gunzipSync as unpack} from 'node:zlib'
import {carPath,carCount,cycleTime,lineTime,turnTime,timeAt,cableTrack,cableXY,cableAt,heights,cableLength,cableFloor} from '../src/cable-layout.js'
import {floorAt,installTerrain,presets} from '../src/model.js'

const grid=unpack(file('public/data/walk.bin.gz'))
const cell=(x,z)=>grid[Math.floor(z+4000)*10000+Math.floor(x+8000)]
const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]))
installTerrain(JSON.parse(file('public/data/heights.json')))

test('both stations and all eight feet stand on clear land',()=>{
  for(const [t,h] of heights)assert.ok(Math.abs(cableAt(t)-h)<1e-6)
  for(const [m,u,v] of [[heights[1][0],10.4,5.9],[heights[2][0],15.7,5.9]]){
    for(const a of [-1,1])for(const b of [-1,1]){
      const [x,z]=cableXY(m+a*v,b*u)
      assert.equal(cableFloor(x,z),null)
      for(let i=-2.5;i<=2.5;i+=.5)for(let j=-2.5;j<=2.5;j+=.5)
        assert.equal(cell(x+i,z+j),0)
    }
  }
  for(const sign of [-1,1]){
    for(let a=-4;a<=20;a+=.5)for(let d=-14;d<=14;d+=.5){
      const [x,z]=cableXY(sign>0?a:cableLength-a,d)
      assert.equal(cell(x,z),0,`building or water below station at ${x},${z}`)
    }
    for(let v=4;v<=29;v+=.25){
      const [x,z]=cableXY(sign>0?v:cableLength-v,sign*6)
      assert.ok(floorAt(x,z,new Set([31]),grid)>5)
    }
  }
  for(const n of [1,3]){
    const [x,,z]=presets[31][n][1]
    assert.ok(floorAt(x,z,new Set([31]),grid)!==null)
    assert.ok(floorAt(x,z,new Set(),grid)!==null)
  }
})
test('all 24 gondolas follow one closed loop with opposite directions and slow turns',()=>{
  assert.equal(carCount,24)
  for(let n=0;n<carCount;n++){
    assert.ok(distance(carPath(0,n).p,carPath(cycleTime,n).p)<1e-8)
  }
  for(const t of [0,lineTime,lineTime+turnTime,lineTime*2+turnTime,cycleTime]){
    const a=carPath(t-.01),b=carPath(t+.01)
    assert.ok(distance(a.p,b.p)<.024)
    assert.ok(Math.cos(a.angle-b.angle)>.9999)
  }
  for(let t=0;t<=cycleTime;t+=.2){
    const a=carPath(t),b=carPath(t+.02)
    assert.ok(distance(a.p,b.p)<.11)
    assert.ok(distance(a.p,b.p)>.019)
    assert.ok(distance(a.p,carPath(t,1).p)>6.35)
  }
})
test('the gondola camera stays inside the same car along the full 3D arc',()=>{
  const {length,point,advance}=cableTrack
  assert.ok(length>cableLength&&length<1400)
  assert.ok(lineTime>260&&lineTime<285)
  assert.equal(advance(length-.01,1),length)
  for(let m=0;m<length;m+=.33){
    const [x,y,z]=carPath(timeAt(m)).p
    assert.ok(distance(point(m),[x,y-4.83,z])<.00001)
    assert.ok(distance(point(m),point(m+.01))<.01001)
  }
})

test('both waterfront systems reach dry land in both city states',()=>{
  const deck=(i)=>grid[i]>=92&&grid[i]<=161
  const toLand=(x,z,selection)=>{
    const start=(z+4000)*10000+x+8000
    const queue=[start],seen=new Set(queue)
    assert.ok(deck(start))
    const y=i=>floorAt(i%10000-8000+.5,Math.floor(i/10000)-4000+.5,selection,grid)
    let exit
    for(let i=0;i<queue.length;i++){
      const n=queue[i],from=y(n)
      if(from===null)continue
      for(const j of [n-1,n+1,n-10000,n+10000]){
        if(seen.has(j))continue
        const height=y(j)
        if(height===null||Math.abs(height-from)>=.68)continue
        if(grid[j]===0){exit=j;continue}
        if(!deck(j)&&grid[j]!==2)continue
        seen.add(j)
        queue.push(j)
      }
    }
    assert.ok(exit, `no land route from ${x} ${z}`)
    return seen.size
  }
  for(const set of [new Set(),new Set([31])]){
    assert.ok(toLand(-2370,-1143,set)>7000)
    assert.ok(toLand(-2540,-1281,set)>10000)
  }
})

test('views saved in cabins on the first alignment board the revised route',async()=>{
  const {restore,valid}=await import('../src/views.js')
  const length=Math.hypot(440,1435)
  for(const f of [0,.5,1]){
    const track=(length-70)*f
    const pos=[-2740+(440*(track+35)+1435*6)/length,15,-1970+(1435*(track+35)-440*6)/length]
    const v={id:31,selection:[31],design:true,variant:0,shut:false,time:2,split:false,ratio:.55,
      view:2,track,mode:'fly',eye:pos,target:[0,0,0],yaw:1,pitch:-.017}
    let result
    const state={},viewer={nav:{restore(view){result=view}},focus(){},sync(){}}
    assert.ok(valid(v))
    assert.ok(restore(v,state,viewer))
    assert.ok(distance(result.eye,cableTrack.point(cableTrack.length*f))<1e-8)
    assert.equal(result.yaw,1)
    assert.equal(result.time,2)
    assert.ok(!state.track.playing)
    assert.equal(v.eye,pos)
    assert.ok(!valid({...v,track:length+1000}))
  }
})
