import {chromium,webkit} from 'playwright'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {strict as assert} from 'node:assert'
import {writeFile,mkdir} from 'node:fs/promises'
import {presets,alternatives} from '../src/model.js'
import {studyIds,numberOf} from '../src/catalog.js'
import {panoramas} from '../src/panoramas.js'
import {presetHash} from '../src/links.js'

const safari=process.argv.includes('--webkit')
const browser=safari?await webkit.launch():await chromium.launch({channel:'chrome',headless:true,
  args:['--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']})
const issues=[],report=[]
try{
  const page=await browser.newPage({viewport:{width:950,height:600},reducedMotion:'reduce'})
  page.on('pageerror',err=>issues.push(err.message))
  page.on('requestfailed',r=>issues.push(r.url().slice(0,120)))
  page.on('console',m=>{if(m.type()==='error')issues.push(m.text().slice(-420))})
  await page.context().setOffline(true)
  await page.goto(pathToFileURL(resolve(process.env.ATLAS_DIR||'.','Hamburg.html')).href)
  await page.waitForSelector('#loading.done',{state:'attached',timeout:45000})
  let pairs=0
  for(const id of studyIds){
    for(const k of presets[id].keys()){
      const hash=presetHash(id,k)
      const records=await page.evaluate(async({hash,alt})=>{
        const el=s=>document.querySelector(s)
        const click=s=>el(s).click()
        const change=new Promise(resolve=>window.addEventListener('hashchange',resolve,{once:true}))
        location.hash=hash
        await change
        const frame=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))
        // Use the same bookmark feature as an offline visitor. The test
        // does not access the development-only Three.js inspection object.
        async function take(){
          await frame()
          click('#favorites')
          click('[data-store]')
          const [view]=JSON.parse(localStorage.getItem('hamburg.views.1'))
          click('[data-remove="0"]')
          click('[data-close]')
          return view
        }
        const states=[await take()]
        for(const action of ['now','future','split']){
          click('#'+action)
          states.push(await take())
        }
        if(alt&&hash.endsWith('-2')){
          click('[data-site="'+alt+'"]')
          states.push(await take())
        }
        return states
      },{hash,alt:alternatives[id]})
      const [design,today,again,split,other]=records
      assert.equal(design.id,id,hash)
      assert.equal(design.view,k,hash)
      assert.equal(design.design,true,hash)
      assert.equal(today.design,false,hash)
      assert.equal(again.design,true,hash)
      assert.equal(split.split,true,hash)
      assert.equal(split.design,true,hash)
      for(const field of ['eye','target','yaw','pitch','time']){
        for(const v of records.slice(1))assert.deepEqual(v[field],design[field],hash+' '+field)
      }
      if(other){
        assert.equal(other.id,alternatives[id],hash)
        assert.deepEqual(other.selection,[other.id],hash)
        pairs++
      }
      report.push({hash,eye:design.eye,mode:design.mode,track:design.track})
    }
    console.log(numberOf(id),report.length)
  }
  assert.equal(pairs,Object.keys(alternatives).length)
  for(const [index,p] of panoramas.entries()){
    const item=p.view
    const records=await page.evaluate(async({index,hash,alt})=>{
      const click=s=>document.querySelector(s).click()
      const change=new Promise(resolve=>window.addEventListener('hashchange',resolve,{once:true}))
      location.hash=hash+'-vergleich41'
      await change
      async function take(){
        await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))
        click('#favorites')
        click('[data-store]')
        const [view]=JSON.parse(localStorage.getItem('hamburg.views.1'))
        click('[data-remove="0"]')
        click('[data-close]')
        return view
      }
      const result=[await take()]
      click('#now');result.push(await take())
      click('#future');result.push(await take())
      click('#now')
      if(alt){click('[data-site="'+alt+'"]');result.push(await take())}
      click('#catalog')
      click('[data-scene="'+hash+'"]')
      result.push(await take())
      return result
    },{index,hash:p.hash,alt:alternatives[item.id]})
    for(const v of records){
      for(const field of ['eye','target','yaw','pitch','time']){
        const actual=[v[field]].flat(),expected=[item[field]].flat()
        assert.ok(actual.every((n,i)=>Math.abs(n-expected[i])<.00001),p.key+' · '+field)
      }
    }
    const [split,today,again,alt]=records
    assert.ok(split.split&&split.ratio===.41,p.key)
    assert.ok(!today.design&&!today.split,p.key)
    assert.deepEqual(again.selection,item.selection,p.key)
    assert.ok(again.design,p.key)
    if(alternatives[item.id]){
      assert.equal(alt.id,alternatives[item.id],p.key)
      assert.deepEqual(new Set(alt.selection),new Set(item.selection.map(n=>n===item.id?alt.id:n)),p.key)
    }
    const saved=records.at(-1)
    assert.ok(saved.design&&!saved.split,p.key)
    assert.equal(saved.id,item.id,p.key)
    assert.equal(saved.mode,item.mode,p.key)
    assert.deepEqual(saved.selection,item.selection,p.key)
    report.push({hash:p.hash,eye:saved.eye,mode:saved.mode,selection:saved.selection})
  }
  assert.deepEqual(issues,[])
  await mkdir('test-results',{recursive:true})
  await writeFile('test-results/cameras'+(safari?'-webkit':'')+'.json',JSON.stringify(report,null,2))
  console.log('Offline camera comparison passed · '+report.length+' positions · '+pairs+' single-site switches · '+panoramas.length+' curated views')
} finally {await browser.close()}
