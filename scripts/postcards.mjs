import {chromium,webkit} from 'playwright'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFile,mkdir} from 'node:fs/promises'
import {strict as assert} from 'node:assert'
import {readPostcard} from '../src/postcard.js'
import {panoramaFor} from '../src/panoramas.js'

const safari=process.argv.includes('--webkit')
const create=process.argv.includes('--create')
const engine=safari?await webkit.launch():await chromium.launch({channel:'chrome',headless:true,
  args:['--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']})
const dir='test-results/'+(safari?'webkit/':'')+'postcards'
await mkdir(dir,{recursive:true})
const folder=create?'docs':dir
const root=pathToFileURL(resolve(process.env.ATLAS_DIR||'.','Hamburg.html')).href
try{
  const page=await engine.newPage({viewport:{width:1600,height:1000},reducedMotion:'reduce'})
  const issues=[]
  page.on('pageerror',e=>issues.push(e.message))
  page.on('requestfailed',r=>issues.push(r.url().slice(0,120)))
  page.on('console',m=>{if(m.type()==='error')issues.push(m.text().slice(-800))})
  const click=selector=>page.locator(selector).click({timeout:5000})
  const wait=async()=>{
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
    await page.waitForTimeout(300)
  }
  async function frame(name){
    await wait()
    await page.screenshot({path:dir+'/'+name+'.jpg',type:'jpeg',quality:90})
  }
  async function save(name){
    await wait()
    await page.keyboard.press('b')
    const download=page.waitForEvent('download',{timeout:10000})
    await click('[data-image]')
    const path=folder+'/'+name+'.png'
    await (await download).saveAs(path)
    const result=await readPostcard(new Blob([await readFile(path)]))
    assert.ok(result)
    console.log(path,result.id,result.time,result.lettering||result.selection)
    return result
  }
  await page.context().setOffline(true)
  await page.goto(root+'#blick-giebel')
  await page.waitForSelector('#loading.done',{state:'attached',timeout:45000})
  const bridge=await save('Glas-am-Kai')
  assert.deepEqual(bridge.eye,panoramaFor('#blick-giebel').eye)
  await page.evaluate(()=>location.hash='blick-ponton')
  await page.waitForSelector('#title:has-text("Gondeln im Abendlicht")')
  const pontoon=await save('Gondeln-im-Abendlicht')
  assert.deepEqual(pontoon.eye,panoramaFor('#blick-ponton').eye)
  assert.equal(pontoon.mode,'walk')
  await page.evaluate(()=>location.hash='13-3-nacht')
  await page.waitForSelector('[data-letter]')
  await frame('route')
  await click('[data-letter]')
  await frame('editor')
  await page.locator('input[name=west]').fill('')
  await page.locator('input[name=east]').fill('')
  assert.ok(await page.locator('[data-overhead]').isDisabled())
  await page.locator('input[name=east]').fill('Grüße')
  await click('[data-here]')
  assert.equal(await page.locator('[data-letter]').getAttribute('aria-pressed'),'true')
  await click('[data-letter]')
  assert.equal(await page.locator('input[name=east]').inputValue(),'GRÜSSE')
  await click('[data-example]')
  await click('[data-overhead]')
  await frame('moin')
  const view=await save('Moin-Hamburg')
  assert.deepEqual(view.lettering,['MOIN','HAMBURG'])
  assert.equal(view.view,3)
  assert.equal(view.time,2)
  await page.setViewportSize({width:390,height:844})
  await frame('phone')
  await click('[data-wave]')
  await page.keyboard.press('b')
  await page.setInputFiles('[data-postcard]',folder+'/Moin-Hamburg.png')
  await page.waitForSelector('[data-letter][aria-pressed=true]')
  await click('[data-letter]')
  assert.equal(await page.locator('input[name=east]').inputValue(),'HAMBURG')
  await click('[data-overhead]')
  await frame('phone-recalled')
  await click('#now')
  await frame('phone-now')
  await click('#future')
  assert.equal(await page.locator('[data-letter]').getAttribute('aria-pressed'),'true')
  await page.keyboard.press('2')
  await frame('west')
  assert.deepEqual(issues,[])
  console.log('Offline light messages, phone and PNG import passed')
}finally{await engine.close()}
