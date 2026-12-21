import { chromium } from 'playwright'
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']})
try{
const page=await browser.newPage({viewport:{width:1360,height:850},deviceScaleFactor:1})
page.on('console',m=>{if(!['debug','info'].includes(m.type()))console.log(m.type(),m.text().slice(-1250))})
page.on('pageerror',err=>console.error(err.message,err.stack))
page.on('requestfailed',req=>console.log('FAIL',req.url(),req.failure()))
const start=Date.now()
await page.goto('http://127.0.0.1:5184/')
await page.waitForSelector('#loading.done',{state:'attached',timeout:16000})
console.log('Load',Date.now()-start,await page.locator('#loading p').textContent())
console.log(await page.evaluate(()=>{let a=window.atlas; if(!a)return 'no app'; const gl=a.renderer.getContext(),ex=gl.getExtension('WEBGL_debug_renderer_info');return [a.renderer.info.render,ex&&gl.getParameter(ex.UNMASKED_RENDERER_WEBGL)]}))
async function snap(tag,ms=1500){
  await page.waitForTimeout(ms)
  await page.screenshot({path:'/tmp/hh-'+tag+'.jpg',type:'jpeg',quality:90,timeout:20000})
  console.log(tag,Date.now()-start)
}
await snap('main',850)
let scene=''
for(const cmd of process.argv.slice(2)){
  if(cmd==='mobile')await page.setViewportSize({width:390,height:844})
  else if(cmd.startsWith('study')){
    await page.keyboard.press('p')
    await page.locator('#models [data-discover="'+Number(cmd.slice(5))+'"]').click()
    await page.waitForTimeout(330)
  }
  else if(cmd.startsWith('ride'))await page.evaluate(m=>window.atlas.nav.changeTrack(m),Number(cmd.slice(4)))
  else if(!cmd.startsWith('#')&&cmd.includes(':'))await page.evaluate(s=>{const [x,y,z,a,b,c]=s.split(':').map(Number);window.atlas.nav.jump(4,0,true);const cam=window.atlas.camera;cam.position.set(x,y,z);cam.lookAt(a,b,c);window.atlas.nav.tick=()=>{}},cmd)
  else if(cmd.startsWith('#')||cmd.startsWith('['))await page.locator(cmd).first().click()
  else await page.keyboard.press(cmd)
  await snap(cmd.length>1&&cmd.startsWith("study")?cmd:scene+cmd)
  if(cmd.startsWith("study"))scene=cmd.slice(5)+"-"
}
}finally{await browser.close()}
