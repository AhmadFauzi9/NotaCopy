import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
const root=path.resolve('docs/oauth-public-draft'),files=new Map([['/','index.html'],['/index.html','index.html'],['/privacy.html','privacy.html'],['/styles.css','styles.css']])
http.createServer((req,res)=>{
 const file=files.get(new URL(req.url,'http://127.0.0.1').pathname)
 if(!file){res.writeHead(404);res.end('Tidak ditemukan');return}
 res.writeHead(200,{'Content-Type':file.endsWith('.css')?'text/css; charset=utf-8':'text/html; charset=utf-8','Cache-Control':'no-store'})
 res.end(fs.readFileSync(path.join(root,file)))
}).listen(5190,'127.0.0.1',()=>console.log('Draf lokal: http://127.0.0.1:5190/ — belum diterbitkan'))
