import {chromium} from 'playwright'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {cityScenes} from '../guide/stops.js'
const dir='test-results/entry'
await mkdir(dir,{recursive:true})
const url=file=>pathToFileURL(resolve(file)).href
const chrome=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
  const page=await chrome.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.context().setOffline(true)
  page.setDefaultTimeout(7500)
  const snap=async name=>{
    await page.waitForTimeout(300)
    await page.screenshot({path:dir+'/'+name+'.jpg',quality:90,type:'jpeg'})
  }
  const tap=selector=>page.locator(selector).tap()
  await page.goto(url('Stadtführer.html')+'#04')
  await page.waitForURL(/Hamburg.html#04-1$/,{timeout:20000})
  await page.waitForSelector('#loading.done',{state:'attached',timeout:45000})
  await page.waitForTimeout(650)
  await snap('touch')
  await tap('#time-menu')
  await tap('[data-time="1"]')
  assert.ok(await page.locator('[data-time="1"]').isDisabled())
  await tap('#explore')
  await tap('[data-index="1"]')
  await tap('#now')
  await snap('river')
  await tap('#future')
  await page.evaluate(()=>location.hash='projekte')
  await page.waitForSelector('[data-discover="4"]')
  await page.selectOption('#basis','topic:HafenCity und Elbufer')
  assert.equal(await page.locator('.tile').count(),await page.locator('[data-discover]').count())
  await snap('discover')
  await tap('[data-close]')
  await page.evaluate(()=>location.hash='stadtbilder')
  await page.waitForSelector('[data-scene]')
  assert.equal(await page.locator('.tile').count(),8)
  for(const s of cityScenes){
    await tap('[data-scene="'+s.hash+'"]')
    await tap('#info')
    assert.equal(await page.locator('#heading').textContent(),s.name)
    await page.evaluate(()=>Promise.all(Array.from(document.querySelectorAll('.pair img'),i=>i.decode())))
    await tap('[data-close]')
    await tap('#catalog')
    await page.selectOption('#basis','scenes')
  }
  await tap('[data-close]')
  await page.setViewportSize({width:320,height:640})
  await snap('small')
  await tap('#catalog')
  await snap('small-browser')
  assert.ok(await page.locator('#panel').evaluate(p=>p.scrollWidth<=p.clientWidth))
  assert.deepEqual(errors,[])
  console.log('Legacy bookmark, touch controls, panel links and eight illustrated Stadtbilder passed')
}finally{await chrome.close()}
const basic=await chromium.launch({channel:'chrome',headless:true,args:['--disable-webgl']})
try{
  const page=await basic.newPage({viewport:{width:390,height:844}})
  await page.context().setOffline(true)
  await page.goto(url('Hamburg.html'))
  await page.getByText('Als Bildband öffnen').click({timeout:15000})
  assert.equal(await page.locator('#flat option').count(),43)
  for(let i=0;i<43;i++){
    await page.selectOption('#flat select',String(i))
    await page.evaluate(()=>Promise.all(Array.from(document.querySelectorAll('.pair img'),i=>i.decode())))
  }
  await page.locator('#flat [data-language]').click()
  assert.equal(await page.locator('html').getAttribute('lang'),'en')
  assert.equal(await page.locator('#flat select').getAttribute('aria-label'),'Choose project')
  await page.selectOption('#flat select','0')
  await page.locator('#flat [data-language]').click()
  assert.equal(await page.locator('html').getAttribute('lang'),'de')
  assert.equal(await page.locator('#flat select').inputValue(),'0')
  await page.screenshot({path:dir+'/fallback.jpg',type:'jpeg'})
  console.log('All 43 picture pairs decoded offline with WebGL disabled')
}finally{await basic.close()}
