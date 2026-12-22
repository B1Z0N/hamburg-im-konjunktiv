import {chromium,webkit} from 'playwright'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'

const safari=process.argv.includes('--webkit')
const browser=await (safari?webkit.launch():chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']}))
const english=process.argv.includes('--english')
const dir='test-results/responsive-'+(safari?'webkit':'chrome')+(english?'-en':'')
await mkdir(dir,{recursive:true})
const dimensions=[[320,568],[375,667],[430,932],[600,960],[768,1024],[810,1080],[834,1194],[1024,768],[1194,834],[1366,1024],[1280,720],[1440,900],[1920,1080],[844,390],[568,320]]
try{
  const page=await browser.newPage({viewport:{width:834,height:1194},hasTouch:true,isMobile:true,deviceScaleFactor:2,reducedMotion:'reduce'})
  const errors=[]
  const external=[]
  page.on('pageerror',err=>errors.push(err.message))
  page.on('request',req=>{if(/^https?:/.test(req.url()))external.push(new URL(req.url()).origin)})
  await page.context().setOffline(true)
  const url=pathToFileURL(resolve('Hamburg.html')).href
  await page.goto(url+'#32-3')
  await page.waitForSelector('#loading.done',{state:'attached',timeout:60000})
  await page.waitForSelector('#loading',{state:'hidden',timeout:3000})
  const settle=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  const tap=selector=>page.locator(selector).tap({timeout:5000})
  if(english){await tap('#language');await tap('[data-language="en"]')}
  async function check(selectors){
    const issues=await page.evaluate(selectors=>{
      const out=[]
      for(const selector of selectors){
        const el=document.querySelector(selector)
        const r=el.getBoundingClientRect()
        const eps=1
        if(selector==='#divider .handle'){
          const center=r.x+r.width/2
          if(Math.min(Math.abs(center),Math.abs(center-innerWidth))>eps)out.push('Slider endpoint is not centered on the edge')
          const x=center<innerWidth/2?r.right-8:r.left+8
          const hit=document.elementFromPoint(x,r.y+r.height/2)
          if(!el.contains(hit))out.push('Visible half of slider is blocked')
          continue
        }
        if(r.width<1||r.height<1||r.x< -eps||r.y< -eps||r.right>innerWidth+eps||r.bottom>innerHeight+eps){out.push(selector+' outside viewport '+JSON.stringify(r.toJSON()));continue}
        const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
        if(!el.contains(hit))out.push(selector+' blocked by '+hit?.parentElement?.id+' '+hit?.outerHTML.slice(0,100)+' at '+JSON.stringify(r.toJSON()))
      }
      for(const [a,b] of [['#context','#dock'],['.brand','.header-actions'],['.brand','#variants'],['.header-actions','#variants'],['.brand','#tour'],['.header-actions','#tour'],['#variants','#tour'],['#context','#variants'],['#context','#tour']]){
        const x=document.querySelector(a).getBoundingClientRect(),y=document.querySelector(b).getBoundingClientRect()
        if(x.width&&x.height&&y.width&&y.height&&Math.min(x.right,y.right)>Math.max(x.left,y.left)+1&&Math.min(x.bottom,y.bottom)>Math.max(x.top,y.top)+1)out.push(a+' overlaps '+b)
      }
      return out
    },selectors)
    assert.deepEqual(issues,[],issues.join('\n'))
  }
  for(const [width,height] of dimensions){
    await page.setViewportSize({width,height});await settle()
    console.log(width+'×'+height)
    await page.screenshot({path:dir+'/checking.jpg',quality:90,type:'jpeg'})
    await check(['#map-btn','#menu','#language','#time-menu','#catalog','#now','#future','#explore','#info','#prev-project','#next-project','#play','#distance','[data-gate="0"]','[data-gate="1"]','#credits'])
    await tap('#menu')
    await check(['#favorites','#help'])
    await tap('#time-menu')
    await check(['[data-time="0"]','[data-time="1"]','[data-time="2"]'])
    await tap('[data-time="1"]')
    await tap('#time-menu')
    await tap('[data-time="0"]')
    await tap('#explore')
    await check(['#views [data-index="0"]'])
    await page.locator('#ratio').evaluate(el=>{el.value='50';el.dispatchEvent(new Event('input',{bubbles:true}))})
    assert.equal(await page.locator('#divider').getAttribute('data-state'),'split')
    await tap('#future');assert.equal(await page.locator('#ratio').inputValue(),'100')
    await check(['#divider .handle'])
    await tap('#now');assert.equal(await page.locator('#ratio').inputValue(),'0')
    await check(['#divider .handle'])
    await tap('#future')
    await tap('#catalog')
    await check(['[data-close]','[data-all]','#query','#basis'])
    if([768,834,1024].includes(width)){
      await page.screenshot({path:dir+'/'+width+'x'+height+'-projects.jpg',quality:90,type:'jpeg'})
      await page.locator('[data-info="32"]').scrollIntoViewIfNeeded()
      await tap('[data-info="32"]')
      await check(['[data-close]'])
      await tap('[data-return]')
    }
    await tap('[data-close]')
    await tap('#map-btn')
    await check(['[data-close]','[data-region="all"]'])
    await tap('[data-close]')
    if([320,600,768,834,1024,1194,844,568].includes(width))await page.screenshot({path:dir+'/'+width+'x'+height+'.jpg',type:'jpeg',quality:90})
  }
  assert.deepEqual(errors,[])
  assert.deepEqual(external,[])
  console.log('All '+dimensions.length+' viewport sizes passed, with no external requests.')
}finally{await browser.close()}
