import {chromium,webkit} from 'playwright'
import {createServer} from 'node:http'
import {createReadStream} from 'node:fs'
import {stat} from 'node:fs/promises'
import {resolve,extname,sep} from 'node:path'
import assert from 'node:assert/strict'

// A local static server simulates a project hosted in a subdirectory.
// This smoke test has no public listening interface and uses no outside services.
const root=resolve('dist')
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2','.txt':'text/plain','.md':'text/plain'}
const server=createServer(async(req,res)=>{
  const path=new URL(req.url,'http://127.0.0.1').pathname
  if(!path.startsWith('/atlas/')){res.writeHead(404);res.end();return}
  const file=resolve(root,decodeURIComponent(path.slice(7))||'index.html')
  if(!file.startsWith(root+sep)){res.writeHead(403);res.end();return}
  try{
    const info=await stat(file)
    if(!info.isFile())throw Error('Not a file')
    res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Content-Length':info.size})
    createReadStream(file).pipe(res)
  }catch{res.writeHead(404);res.end()}
})
await new Promise(r=>server.listen(0,'127.0.0.1',r))
const origin='http://127.0.0.1:'+server.address().port
try{
  for(const [name,engine] of [['Chrome',chromium],['WebKit',webkit]]){
    const browser=await engine.launch(name==='Chrome'?{channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']}:undefined)
    try{
      const page=await browser.newPage({viewport:{width:834,height:1194},reducedMotion:'reduce',hasTouch:true})
      const problems=[]
      const external=[]
      page.on('pageerror',err=>problems.push(err.message))
      page.on('console',message=>{if(message.type()==='error')problems.push(message.text())})
      await page.route('**/*',route=>{
        const u=route.request().url()
        if(/^https?:/.test(u)&&!u.startsWith(origin+'/')){external.push(u);return route.abort()}
        return route.continue()
      })
      await page.goto(origin+'/atlas/')
      await page.waitForSelector('#loading.done',{state:'attached',timeout:60000})
      assert.deepEqual(await page.evaluate(()=>Object.keys(localStorage)),[])
      await page.locator('#future').tap()
      await page.locator('#catalog').tap()
      await page.locator('[data-discover="4"] img').evaluate(img=>img.decode())
      await page.locator('[data-close]').tap()
      await page.locator('#menu').tap()
      await page.locator('#favorites').tap()
      await page.locator('[data-store]').tap()
      assert.ok(await page.evaluate(()=>localStorage.getItem('hamburg.views.1')))
      await page.locator('[data-remove="0"]').tap()
      await page.locator('[data-close]').tap()
      assert.deepEqual(external,[])
      assert.deepEqual(problems,[])
      console.log(name+' hosted build: rendered and operated from a subdirectory with restrictive content policy, zero external requests and opt-in browser storage.')
    }finally{await browser.close()}
  }
}finally{await new Promise(r=>server.close(r))}
