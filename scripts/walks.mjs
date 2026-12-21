import {chromium,webkit} from 'playwright'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {strict as assert} from 'node:assert'
import {mkdir} from 'node:fs/promises'
import {local} from '../src/model.js'

const safari=process.argv.includes('--webkit')
const engine=safari?await webkit.launch():await chromium.launch({channel:'chrome',headless:true,
  args:['--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']})
const dir='test-results/'+(safari?'webkit/':'')+'walks'
const base=resolve(process.env.ATLAS_DIR||'.')
await mkdir(dir,{recursive:true})
try{
  const page=await engine.newPage({viewport:{width:1200,height:750},reducedMotion:'reduce'})
  const issues=[]
  page.on('pageerror',e=>issues.push(e.message))
  page.on('requestfailed',r=>issues.push(r.url().slice(0,120)))
  page.on('console',m=>{if(m.type()==='error')issues.push(m.text().slice(-800))})
  await page.context().setOffline(true)
  await page.goto(pathToFileURL(resolve(base,'Hamburg.html')).href+'#blick-aufgang')
  await page.waitForSelector('#loading.done',{state:'attached',timeout:45000})
  const settle=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  async function pose(name){
    await settle()
    await page.screenshot({path:dir+'/'+name+'.jpg',type:'jpeg',quality:90})
    const data=await page.evaluate(()=>{
      const click=s=>document.querySelector(s).click()
      click('#favorites')
      click('[data-store]')
      const [v]=JSON.parse(localStorage.getItem('hamburg.views.1'))
      click('[data-remove="0"]')
      click('[data-close]')
      return v
    })
    await page.locator('#scene').focus()
    console.log(name,data.mode,...data.eye.map(x=>+x.toFixed(2)))
    return data
  }
  async function walk(m){
    // Use the ordinary wheel input in small increments. Navigation performs
    // the same 20 cm building and water checks as during a key press.
    await page.evaluate(m=>{
      const canvas=document.getElementById('scene')
      for(let d=m;d>.0001;d-=1.8)canvas.dispatchEvent(new WheelEvent('wheel',
        {deltaY:-115*Math.min(1,d/1.8),bubbles:true,cancelable:true}))
    },m)
  }
  async function useKeys(){
    await page.keyboard.down('w')
    await page.waitForTimeout(740)
    await page.keyboard.up('w')
  }
  async function jump(hash){
    await page.evaluate(h=>new Promise(r=>{
      addEventListener('hashchange',()=>r(),{once:true})
      location.hash=h
    }),hash)
    await settle()
  }
  const start=await pose('grasbrook')
  assert.equal(start.mode,'walk')
  await useKeys()
  const stepped=await pose('first-steps')
  const [offset,v]=local(stepped.eye[0],stepped.eye[2])
  assert.ok(v<717.95&&v>=712&&Math.abs(offset-4)<.001)
  for(const [goal,label,expected] of [[688,'stairs',9.9],[350,'centre',21.18],[-10,'versmann',6.92]]){
    const previous=goal===688?v:goal===350?688:350
    await walk(previous-goal)
    const record=await pose(label)
    const [u,t]=local(record.eye[0],record.eye[2])
    assert.equal(record.mode,'walk')
    assert.ok(Math.abs(t-goal)<.01&&Math.abs(u-4)<.01)
    assert.ok(Math.abs(record.eye[1]-expected)<.025)
    if(goal===350){
      await page.keyboard.press('Space')
      const today=await pose('river')
      assert.equal(today.mode,'fly')
      assert.deepEqual(today.eye,record.eye)
      await page.keyboard.press('Space')
      assert.equal((await pose('restored')).mode,'walk')
    }
  }
  await jump('blick-kai')
  const west=await pose('west')
  await useKeys()
  const stride=await pose('pier-steps')
  const length=Math.hypot(west.eye[0]-stride.eye[0],west.eye[2]-stride.eye[2])
  assert.ok(length>.05&&length<6)
  await walk(238-length)
  const east=await pose('east')
  assert.equal(east.mode,'walk')
  assert.ok(Math.abs(east.eye[1]-3.88)<.01)
  assert.ok(Math.abs(Math.hypot(west.eye[0]-east.eye[0],west.eye[2]-east.eye[2])-238)<.01)
  await page.keyboard.press('Space')
  const same=await pose('east-today')
  assert.deepEqual(east.eye,same.eye)
  assert.equal(same.mode,'walk')
  await jump('31-3')
  for(const [label,key] of [['station-north','Home'],['station-south','End']]){
    await page.locator('#distance').focus()
    await page.keyboard.press(key)
    const view=await pose(label)
    assert.ok(label==='station-north'?view.track<.01:view.track>1371)
    assert.ok(view.selection.includes(31))
  }
  await page.keyboard.press('b')
  await page.setInputFiles('[data-postcard]',resolve(base,'docs/Gondeln-im-Abendlicht.png'))
  await page.waitForSelector('#panel',{state:'hidden'})
  await page.waitForTimeout(580)
  const reloaded=await pose('sunset')
  assert.deepEqual(reloaded.eye,[-2256,3.88,-1088])
  assert.equal(reloaded.mode,'walk')
  assert.equal(reloaded.time,1)
  assert.deepEqual(issues,[])
  console.log('Offline passage across the bridge, pier walk, both terminals and PNG import passed')
}finally{await engine.close()}
