import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
const root=path.resolve('src-tauri/target/qa019-stage-a-r8/frontend')
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2'}
http.createServer((req,res)=>{
 const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
 let file=path.resolve(root,'.'+pathname)
 if(!file.startsWith(root+path.sep)&&file!==root){res.writeHead(403);res.end();return}
 if(!fs.existsSync(file)||!fs.statSync(file).isFile())file=path.join(root,'index.html')
 res.writeHead(200,{'Content-Type':types[path.extname(file)]??'application/octet-stream','Cache-Control':'no-store'})
 fs.createReadStream(file).pipe(res)
}).listen(5188,'127.0.0.1',()=>console.log('QA frontend beku: http://127.0.0.1:5188'))
