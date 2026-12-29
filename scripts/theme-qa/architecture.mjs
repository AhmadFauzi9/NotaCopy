import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import path from 'node:path'
const req=createRequire(import.meta.url),postcss=req(req.resolve('postcss',{paths:[path.dirname(req.resolve('vite/package.json'))]}))
import {readFile,readdir} from 'node:fs/promises'
const files=(await readdir('src/styles/theme')).filter(f=>f.endsWith('.css'))
for(const file of files){if(file==='tokens.css')continue;const css=await readFile('src/styles/theme/'+file,'utf8');postcss.parse(css).walkDecls(d=>assert.equal(/#[0-9a-f]{3,8}\b|(?:rgba?|hsla?|oklch)\(/i.test(d.value),false,file+' '+d.prop+' must use semantic tokens'))}
const entry=await readFile('src/styles/theme.css','utf8');for(const role of ['tokens','base','surfaces','controls','overlays','utilities','feedback','status','paper','toggle'])assert.ok(entry.includes('theme/'+role+'.css'))
const tw=await readFile('src/styles/theme/tailwind.css','utf8');assert.ok(tw.includes('@theme inline'));assert.ok(tw.includes('--color-primary:var(--nc-action)'));assert.ok(tw.includes('@custom-variant dark'))
console.log('PASS theme architecture: '+files.length+' modules, central palette, shared Tailwind contract')
