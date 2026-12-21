import {chromium} from 'playwright'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {mkdir} from 'node:fs/promises'
import {stops,cityScenes} from '../guide/stops.js'
import {strict as assert} from 'node:assert'

const root=pathToFileURL(resolve('Hamburg.html')).href
const target='.cache/guide'
const filter=process.argv.slice(2).map(Number)
await mkdir(target,{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']})
try{
  const page=await browser.newPage({viewport:{width:1200,height:750},reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',err=>errors.push(err.message))
  page.on('requestfailed',r=>errors.push(r.url().slice(0,128)))
  await page.context().setOffline(true)
  await page.goto(root)
  await page.waitForSelector('#loading.done',{state:'attached',timeout:45000})
  const wait=async()=>{
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r)))))
    await page.waitForTimeout(140)
  }
  await wait()
  await page.addStyleTag({content:'#viewer > :not(canvas) { visibility:hidden!important; }'})
  for(const item of [...stops,...cityScenes]){
    if(filter.length&&!filter.includes(item.id))continue
    await page.evaluate(h=>location.hash=h,item.hash)
    await page.waitForFunction(title=>document.querySelector('#title').textContent===title,item.name)
    await wait()
    const shots=[]
    for(const mode of ['entwurf','heute']){
      if(mode==='heute'){
        await page.keyboard.press('Space')
        await wait()
      }
      const button=mode==='heute'?'#now':'#future'
      assert.equal(await page.locator(button).getAttribute('aria-pressed'),'true')
      const shot=await page.screenshot({path:target+'/'+item.no+'-'+mode+'.jpg',quality:86,type:'jpeg'})
      assert.ok(shot.length>10500,'Small frame '+item.no)
      shots.push(shot)
    }
    assert.ok(!shots[0].equals(shots[1]),'Identical frames '+item.no)
    console.log(item.no,item.name,shots.map(s=>Math.round(s.length/1024)).join('/'),'kB')
  }
  assert.deepEqual(errors,[])
} finally{await browser.close()}
