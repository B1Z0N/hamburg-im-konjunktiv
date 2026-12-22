import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir,readFile} from 'node:fs/promises'
import {gunzipSync} from 'node:zlib'
import {readPostcard} from '../src/postcard.js'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'

const quick=process.argv.includes('--quick')
const local=process.argv.includes('--offline')
const safari=process.argv.includes('--webkit')
const url=local?pathToFileURL(resolve(process.env.ATLAS_DIR||'.','Hamburg.html')).href:process.env.ATLAS_URL||'http://127.0.0.1:5184/'
const browser=safari?await webkit.launch():await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']})
const errors=[]
const dir=process.env.SCREENSHOTS||'test-results'
await mkdir(dir,{recursive:true})
try{
  const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1,reducedMotion:quick?'reduce':'no-preference'})
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text()); if(m.type()==='warning')console.warn(m.text().slice(-300))})
  page.on('pageerror',err=>{errors.push(err.stack);console.error(err)})
  page.on('requestfailed',req=>errors.push(req.url()+' '+req.failure()?.errorText))
  if(local)await page.context().setOffline(true)
  const start=Date.now()
  await page.goto(url)
  await page.waitForSelector('#loading.done',{state:'attached',timeout:45000}).catch(async e=>{throw new Error((await page.locator('#loading p').textContent())+' '+e.message)})
  console.log('Load',Date.now()-start)
  const dev=await page.evaluate(()=>!!window.atlas)
  const key=k=>page.keyboard.press(k)
  const click=id=>page.locator(id).first().click({timeout:5000})
  const wait=ms=>page.waitForTimeout(ms)
  async function snap(tag,ms=200){
    await wait(ms)
    await page.screenshot({path:dir+'/'+tag+'.jpg',type:'jpeg',quality:90,timeout:20000})
    console.log(tag,Date.now()-start)
  }
  async function viewpoint(i){await key(String(i));await wait(quick?90:1720)}
  async function tour(){
    assert.ok(await page.locator('#tour').isVisible())
    const before=Number(await page.locator('#distance').inputValue())
    await key('t');await wait(520);await key('t')
    assert.ok(Number(await page.locator('#distance').inputValue())>before)
    await click('#distance')
    await page.locator('#scene').focus()
  }
  async function noOverlap(){
    const a=await page.locator('#context').boundingBox()
    const b=await page.locator('#dock').boundingBox()
    assert.ok(a.x+a.width<b.x+.5||a.y+a.height<=b.y+.5,JSON.stringify({a,b}))
  }
  async function camera(){
    return page.evaluate(()=>[...window.atlas.camera.position.toArray(),...window.atlas.camera.quaternion.toArray()])
  }
  async function compare(){
    const a=dev?await camera():[]
    await click('#now');await wait(quick?170:650)
    assert.equal(await page.locator('#now').getAttribute('aria-pressed'),'true')
    if(dev)assert.deepEqual(await camera(),a)
    await click('#future');await wait(quick?140:650)
    if(dev)assert.deepEqual(await camera(),a)
  }
  await snap('river',760)
  await click('#future');await viewpoint(1);await snap('main')
  if(errors.length)throw Error(errors.join('\n'))
  if(dev){
    console.log('fps',await page.evaluate(async()=>{
      const a=performance.now()
      for(let i=0;i<30;i++)await new Promise(r=>requestAnimationFrame(r))
      return Math.round(30000/(performance.now()-a))
    }))
  }
  await compare()
  await key('Space')
  await snap('today')
  await key('Space')
  for(const [i,name] of [[2,'shore'],[3,'walk'],[4,'lookout']]){
    await viewpoint(i)
    await snap(name); await compare()
    if(i===2){
      await key('v');await wait(quick?100:650)
      await page.mouse.move(720,450)
      await page.mouse.down()
      await page.mouse.move(440,450,{steps:10})
      await page.mouse.up()
      const ratio=Number(await page.locator('#ratio').inputValue())
      assert.ok(Math.abs(ratio-30.5)<2,'Split drag at '+ratio)
      await snap('compare')
      await key('v')
    }
    if(i===3)await tour()
    if(dev){
      const a=await camera()
      await page.keyboard.down('w');await wait(330);await page.keyboard.up('w')
      assert.notDeepEqual(await camera(),a)
    }
  }
  await viewpoint(1); await key('l');await snap('evening');await key('l');await snap('night')
  await key('l');await key('p');await snap('catalog')
  assert.equal(await page.locator('#models .tile').count(),35)
  await click('[data-all]')
  await page.selectOption('#basis','later')
  assert.equal(await page.locator('#models .row').count(),4)
  await click('[data-info="3"]')
  assert.match(await page.locator('.method-note').textContent(),/Spätere Variante/)
  await click('[data-return]')
  assert.equal(await page.locator('#basis').inputValue(),'later')
  await page.selectOption('#basis','routes')
  assert.equal(await page.locator('#models .row').count(),15)
  await click('[data-clear]')
  await page.locator('#query').fill('01')
  assert.equal(await page.locator('#models .row').count(),2)
  await page.locator('#query').fill('science')
  assert.equal(await page.locator('#models .row').count(),1)
  await page.locator('#query').fill('teherani')
  assert.equal(await page.locator('#models .row').count(),1)
  await click('[data-info="4"]');await click('[data-return]')
  assert.equal(await page.locator('#query').inputValue(),'teherani')
  await page.locator('#query').clear()
  const ids=await page.locator('#models [data-select]').evaluateAll(list=>list.map(x=>+x.dataset.select))
  await click('[data-all]')
  assert.equal(await page.locator('#models [aria-checked="true"]').count(),31)
  for(const [a,b] of [[1,21],[21,1],[22,23],[23,22],[22,23],[37,16],[16,37],[39,2],[2,39]]){
    assert.equal(await page.locator('[data-toggle="'+a+'"]').getAttribute('aria-checked'),'true')
    assert.equal(await page.locator('[data-toggle="'+b+'"]').getAttribute('aria-checked'),'false')
    await click('[data-toggle="'+b+'"]')
  }
  await click('[data-close]')
  await snap('all');await compare()
  for(const id of ids.filter(v=>v!==4)){
    await key('p');await click('#models [data-discover="'+id+'"]')
    await snap(id+'-main',quick?180:1810)
    await noOverlap()
    if(id===32){
      const initial=dev?await camera():[]
      await click('[data-gate="1"]')
      assert.equal(await page.locator('[data-gate="1"]').getAttribute('aria-pressed'),'true')
      await snap('gates-closed',quick?320:3950)
      if(dev)assert.deepEqual(await camera(),initial)
      await click('[data-gate="0"]')
    }
    if(id===11){
      const initial=dev?await camera():[]
      for(const variant of [1,2,0]){
        await click('[data-variant="'+variant+'"]')
        if(dev)assert.deepEqual(await camera(),initial)
        await snap('mcp-'+variant)
      }
      await click('#now');await snap('elphi');await click('#future')
    }
    await compare()
    for(let i=2;i<=4;i++){
      await viewpoint(i);await snap(id+'-'+i)
      if(i===3&&[8,13,18,19,24,25,26,27,29,30,31,32,37,39].includes(id)){
        if(dev&&id===30)assert.ok((await camera())[1]>16)
        await tour()
      }
      if(i===3&&(id===28||id===25))await compare()
    }
  }
  await key('m');await snap('map')
  await click('[data-step="in"]')
  await click('[data-step="here"]')
  await click('[data-step="reset"]')
  for(const id of [26,18,32]){
    await click('[data-region="'+id+'"]')
    await snap('map-'+id,100)
    assert.ok(await page.locator('[data-pin="'+id+'"]').isVisible())
  }
  const freeClick=async()=>{
    await page.locator('.map-lg').click({position:{x:40,y:20}})
    await wait(quick?140:1700)
    assert.ok(!(await page.locator('#panel').isVisible()))
    assert.equal(await page.locator('#views [aria-pressed=true]').count(),0)
    assert.equal(await page.locator('#future').textContent(),'Entwurf')
  }
  await freeClick()
  assert.equal(await page.locator('#title').textContent(),'Elbsperrwerk')
  await key('m')
  await click('[data-region="0"]')
  await freeClick()
  assert.notEqual(await page.locator('#title').textContent(),'Elbsperrwerk')
  await key('m')
  await click('[data-region="0"]')
  await snap('map-city',100)
  await click('[data-pin="4"]');await wait(quick?120:1720)
  assert.equal(await page.locator('#title').textContent(),'Living Bridge')
  await key('p');await click('[data-all]');await key('Escape')
  await viewpoint(2)
  await key('v');await wait(quick?100:650)
  const memorised=dev?await camera():[]
  await key('b');await click('[data-store]');await snap('bookmarks')
  await key('Escape');await key('v');await wait(quick?100:650);await viewpoint(4)
  await key('b');await click('[data-recall]');await wait(180)
  assert.equal(await page.locator('#divider').getAttribute('data-state'),'split')
  assert.equal(await page.locator('[data-index="1"]').getAttribute('aria-pressed'),'true')
  if(dev)(await camera()).forEach((n,i)=>assert.ok(Math.abs(n-memorised[i])<.00002))
  await key('b')
  const file=page.waitForEvent('download',{timeout:8500})
  await click('[data-image]');await (await file).saveAs(dir+'/export.png')
  await key('b');await click('[data-remove]');assert.equal(await page.locator('[data-recall]').count(),0)
  await key('Escape');await key('v')
  const png=await readFile(dir+'/export.png')
  const exported=await readPostcard(new Blob([png]))
  assert.ok(exported?.split&&exported.selection.length===31)
  await key('i');await snap('info');await key('Escape');await click('#menu');await click('#about');await snap('credits')
  const osm=page.waitForEvent('download',{timeout:8500})
  await click('[data-osm]');await (await osm).saveAs(dir+'/hamburg-osm.json.gz')
  assert.match(JSON.parse(gunzipSync(await readFile(dir+'/hamburg-osm.json.gz'))).license,/odbl/)
  await key('Escape')
  const fragment=async hash=>{
    await page.evaluate(h=>location.hash=h,hash)
    await wait(260)
  }
  await fragment('#01a-2-nacht')
  assert.equal(await page.locator('#title').textContent(),'Kehrwiederspitze')
  await fragment('#04-3-heute')
  assert.equal(await page.locator('#now').getAttribute('aria-pressed'),'true')
  assert.ok(await page.locator('#tour').isVisible())
  await fragment('#31-3-vergleich-abend')
  assert.equal(await page.locator('#divider').getAttribute('data-state'),'split')
  assert.ok(await page.locator('#tour').isVisible())
  await key('b')
  await page.locator('[data-postcard]').setInputFiles({name:'invalid.png',mimeType:'image/png',buffer:Buffer.from('bad')})
  await page.waitForSelector('[data-status]:has-text("Kein lesbarer Blickpunkt")')
  await page.locator('[data-postcard]').setInputFiles(dir+'/export.png')
  await page.waitForSelector('#panel',{state:'hidden'})
  assert.equal(await page.locator('#title').textContent(),'Living Bridge')
  assert.equal(await page.locator('#divider').getAttribute('data-state'),'split')
  assert.equal(await page.locator('#future').textContent(),'Entwurf')
  if(dev)(await camera()).forEach((n,i)=>assert.ok(Math.abs(n-memorised[i])<.00002))
  await key('v')
  await click('#menu');await click('#home');await wait(1750)
  await page.setViewportSize({width:390,height:844});await snap('phone')
  await click('#catalog');await snap('phone-sheet');await key('Escape')
  await click('#map-btn');await snap('phone-map');await click('[data-step="in"]');await click('[data-step="out"]');await key('Escape')
  await key('m');await click('[data-region="32"]');await click('[data-pin="32"]')
  await viewpoint(3)
  const gateBar=await page.locator('#variants').boundingBox(),tripBar=await page.locator('#tour').boundingBox()
  assert.ok(gateBar.y+gateBar.height<=tripBar.y,JSON.stringify({gateBar,tripBar}))
  await snap('phone-gate')
  await click('[data-gate="1"]')
  await key('b');await click('[data-store]');await key('Escape')
  await click('[data-gate="0"]')
  await key('b');await click('[data-recall]');await wait(180)
  assert.equal(await page.locator('[data-gate="1"]').getAttribute('aria-pressed'),'true')
  await click('#menu');await click('#home')
  await page.setViewportSize({width:844,height:390});await snap('landscape',quick?300:1750)
  await page.setViewportSize({width:1024,height:768});await snap('tablet')
  await page.setViewportSize({width:1280,height:720});await snap('laptop')
  assert.deepEqual(errors,[])
  console.log('Passed')
} finally {await browser.close()}
