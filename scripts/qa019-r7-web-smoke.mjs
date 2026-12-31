import fs from 'node:fs'
import path from 'node:path'
import http from 'node:http'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
const root=path.resolve('src-tauri/target/qa019-final-r7/frontend'),out='src-tauri/target/qa019-final-r7/web-smoke';fs.mkdirSync(out,{recursive:true})
const server=http.createServer((req,res)=>{let file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!file.startsWith(root+path.sep)&&file!==root){res.writeHead(403);res.end();return}if(!fs.existsSync(file)||!fs.statSync(file).isFile())file=path.join(root,'index.html');const types={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml'};res.setHeader('Content-Type',types[path.extname(file)]??'application/octet-stream');fs.createReadStream(file).pipe(res)})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const base=`http://127.0.0.1:${server.address().port}`,browser=await chromium.launch({channel:'msedge',headless:true}),context=await browser.newContext(),page=await context.newPage(),errors=[],results=[]
page.on('pageerror',e=>errors.push(e.message))
try{
 for(const width of [320,399,768,1440])for(const theme of ['Terang','Gelap'])for(const [name,route]of [['home','/'],['piutang','/transaksi?tab=piutang'],['orders','/pesanan'],['services','/layanan'],['backup','/backup']]){
  await page.setViewportSize({width,height:900});await page.goto(base+route);await page.locator('main').first().waitFor();const toggle=page.getByRole('switch',{name:'Tema gelap',exact:true});await toggle.waitFor();await page.waitForFunction(()=>!document.querySelector('[aria-label="Tema gelap"]')?.disabled)
  if((await toggle.getAttribute('aria-checked')==='true')!==(theme==='Gelap')){await toggle.click();await page.waitForFunction(()=>!document.querySelector('[aria-label="Tema gelap"]')?.disabled)}
  const r=await page.evaluate(()=>({width:innerWidth,documentWidth:document.documentElement.scrollWidth,mainText:document.querySelector('main')?.innerText.length,brokenImages:[...document.querySelectorAll('img')].filter(e=>e.complete&&e.naturalWidth===0).map(e=>e.getAttribute('src'))}));assert.ok(r.documentWidth<=r.width+1,`Overflow ${name}/${width}/${theme}`);assert.ok(r.mainText>0);assert.equal(r.brokenImages.length,0);results.push({name,route,theme,...r,status:'PASS_BROWSER'});await page.screenshot({path:`${out}/${name}-${width}-${theme==='Gelap'?'dark':'light'}.png`,fullPage:true,timeout:15000})
 }
 assert.equal(errors.length,0);fs.writeFileSync(`${out}/results.json`,JSON.stringify({at:new Date().toISOString(),scope:'Frozen r7 frontend, isolated browser demo; not native device evidence',results,errors},null,2));console.log(JSON.stringify({status:'PASS_BROWSER',screens:results.length,widths:[320,399,768,1440],themes:['Terang','Gelap'],overflow:0,brokenImages:0,pageErrors:errors.length}))
}catch(error){fs.writeFileSync(`${out}/results.json`,JSON.stringify({at:new Date().toISOString(),results,errors,status:'FAIL',error:String(error)},null,2));throw error}finally{await browser.close();await new Promise(resolve=>server.close(resolve))}
