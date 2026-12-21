import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync as file} from 'node:fs'
import {gunzipSync as unpack} from 'node:zlib'
import {installRegion,regionAt,estateWorld,estateLocal,regionalFloor,dryLand,catwalk,polder} from '../src/regions.js'
import {inPolygon} from '../src/campus-layout.js'
import {nearestStudy} from '../src/cartography.js'
import {studies,chapters,chapterFor,methodOf,numberOf,studyIds,collectionIds,collectionGroups,collectionCodeOf} from '../src/catalog.js'
import {eye,installTerrain,floorAt,presets,tracks,together} from '../src/model.js'

const data=name=>unpack(file('public/data/'+name+'.bin.gz'))
const json=name=>JSON.parse(file('public/data/'+name+'.json'))
const ids=Object.keys(studies).map(Number)
const grid=data('walk')
test('free map visits switch locations, preserve choices and honour site alternatives',()=>{
  const selection=new Set([4,21,16,23])
  for(const [x,z,id] of [[-21000,-5350,32],[7700,6140,18],[-98500,-36000,26],[-99,-550,4],
    [756,-372,21],[-3730,-1410,16],[-609,-4,23]]){
    assert.equal(nearestStudy(x,z,selection),id)
  }
  assert.deepEqual([...selection],[4,21,16,23])
})
installTerrain(json('heights'))
const areas=json('regions')
for(const a of areas)installRegion(a,data('region-'+a.id+'-walk'))

test('independent visitor collections cover every distinct study once',()=>{
  assert.equal(collectionGroups.length,5)
  assert.deepEqual(new Set(collectionIds),new Set(studyIds))
  assert.equal(collectionIds.length,studyIds.length)
  assert.equal(new Set(collectionIds.map(collectionCodeOf)).size,studyIds.length)
  assert.notDeepEqual(collectionIds,studyIds)
  assert.equal(collectionIds[0],4)
})
test('32 chapters, 140 viewpoints and four pairs of alternatives',()=>{
  assert.deepEqual(new Set(ids.map(id=>chapterFor(id).id)),new Set(chapters.map(c=>c.id)))
  assert.deepEqual(new Set(ids),new Set(studyIds))
  assert.equal(new Set(ids.map(numberOf)).size,ids.length)
  for(const id of ids)assert.ok(methodOf(id).title&&methodOf(id).note)
  assert.equal(Object.values(presets).flat().length,140)
  assert.equal(Object.keys(tracks).length,15)
  assert.equal(together(ids,[]).size,31)
})
test('metadata, triangles and region navigation grids agree',()=>{
  assert.equal(areas.reduce((n,a)=>n+a.buildings,json('map').buildings),39247)
  for(const a of areas){
    const prefix='region-'+a.id+'-'
    assert.equal(data(prefix+'city').length,a.triangles*3*8)
    for(const [name,n] of [['ground',6],['banks',9],['woods',3]]){
      const buf=data(prefix+name)
      assert.ok(buf.length>0&&buf.length%(n*4)===0,name)
      assert.ok(new Float32Array(buf.buffer,buf.byteOffset,buf.byteLength/4).every(Number.isFinite))
    }
    assert.throws(()=>installRegion(a,new Uint8Array(0)))
  }
})
test('all second viewpoints are walkable with actual height grids and coastlines',()=>{
  for(const id of ids){
    const [x,y,z]=presets[id][1][1]
    const before=floorAt(x,z,new Set([id]),grid,y)
    assert.ok(before!=null&&Number.isFinite(before),id)
    const [u,,v]=presets[id][0][1]
    assert.equal(regionAt(u,v),regionAt(x,z))
    for(const [,p] of presets[id])assert.equal(regionAt(p[0],p[2]),regionAt(x,z))
  }
})
test('Allermöhe banks, footbridges and channels use the same local coordinates',()=>{
  for(const [x,z] of [[-170,-41],[698,-139],[143,-309],[0,-321]]){
    const [u,v]=estateLocal(...estateWorld(x,z))
    assert.ok(Math.hypot(x-u,z-v)<1e-8)
  }
  const estate=new Set([18])
  const h=(u,v)=>regionalFloor(18,...estateWorld(u,v),estate)
  assert.equal(h(0,-206),null)
  assert.equal(h(0,-321),5.56)
  assert.equal(h(42,-84),null)
  for(let m=0;m<=tracks[18].length;m++){
    const [x,y,z]=tracks[18].point(m)
    assert.ok(Math.abs(regionalFloor(18,x,z,estate)+eye-y)<.001)
  }
})
test('the pilot vessel clears both breakwaters, the basin and the present islands',()=>{
  const sea=new Set([26])
  for(let d=0;d<=tracks[26].length;d++){
    const [x,,z]=tracks[26].point(d)
    for(const u of [x-7,x,x+7]){
      assert.ok(!inPolygon(u,z,polder),'collision at '+d)
      assert.equal(regionalFloor(26,u,z,sea),null,'land at '+d)
    }
  }
  assert.ok(dryLand(26,-100446,-42911))
})
test('Tinsdal maintenance path crosses two channels and returns to land',()=>{
  const area=new Set([32])
  for(let d=0;d<=tracks[32].length;d++){
    const [x,y,z]=tracks[32].point(d)
    assert.equal(regionalFloor(32,x,z,area)+eye,y)
  }
  assert.ok(catwalk(-2952)>72)
  for(const z of [-2980,-1915])assert.equal(regionalFloor(32,-18381,z,new Set()),null)
  assert.ok(dryLand(32,-18381,-2430))
})
