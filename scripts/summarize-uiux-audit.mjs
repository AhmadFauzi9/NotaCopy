import fs from 'node:fs'
import {chromium} from 'playwright'
const out='docs/testing/uiux-current-2026-12-31'
const interaction=JSON.parse(fs.readFileSync(`${out}/interactions.json`,'utf8'))
const browser=await chromium.launch({channel:'msedge',headless:true}),page=await browser.newPage()
const colors=[...new Set(interaction.styles.flatMap(s=>['normal','hover','pressed','focus'].flatMap(k=>s[k]?[s[k].color,...s[k].layers.map(l=>l.background)]:[])))]
const converted=await page.evaluate(values=>{const canvas=document.createElement('canvas');canvas.width=canvas.height=1;const ctx=canvas.getContext('2d',{willReadFrequently:true});return Object.fromEntries(values.map(value=>{ctx.clearRect(0,0,1,1);ctx.fillStyle=value;ctx.fillRect(0,0,1,1);const c=[...ctx.getImageData(0,0,1,1).data];return [value,[c[0]/255,c[1]/255,c[2]/255,c[3]/255]]}))},colors)
await browser.close()
const parse=value=>{
 if(converted[value])return converted[value]
 if(/^rgba?\(/.test(value)){const n=value.match(/[\d.]+/g).map(Number);return [...n.slice(0,3).map(v=>v/255),n[3]??1]}
 if(/^color\(srgb /.test(value)){const n=value.slice(11,-1).split(/[ /]+/).filter(Boolean).map(Number);return [n[0],n[1],n[2],n[3]??1]}
 return null
}
const compose=(a,b)=>[a[0]*a[3]+b[0]*(1-a[3]),a[1]*a[3]+b[1]*(1-a[3]),a[2]*a[3]+b[2]*(1-a[3]),1]
const lum=rgb=>rgb.slice(0,3).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4).reduce((n,c,i)=>n+c*[.2126,.7152,.0722][i],0)
const samples=interaction.styles.map(sample=>{
 const states={}
 for(const key of ['normal','hover','pressed','focus']){
  const state=sample[key];if(!state)continue
  let bg=[1,1,1,1],parent=bg,eligible=true
  for(const layer of [...state.layers].reverse()){
   if(layer.image!=='none'||Number(layer.opacity)!==1)eligible=false
   const c=parse(layer.background);if(!c){eligible=false;break}parent=bg;bg=compose(c,bg)
  }
  const fg=parse(state.color)
  const ratio=eligible&&fg?(()=>{const f=lum(compose(fg,bg)),b=lum(bg);return (Math.max(f,b)+.05)/(Math.min(f,b)+.05)})():null
  states[key]={textRatio:ratio===null?null:Math.round(ratio*100)/100,effectiveBackground:bg.slice(0,3).map(v=>Math.round(v*255)),parentBackground:parent.slice(0,3).map(v=>Math.round(v*255)),backgroundSameAsParent:eligible?bg.slice(0,3).every((v,i)=>Math.abs(v-parent[i])<1/255):null,disabled:state.disabled,focusVisible:state.focusVisible,outline:state.outline,boxShadow:state.boxShadow,filter:state.filter,limits:eligible?'Only solid-color alpha compositing with browser color conversion; icon geometry, filter and border/focus contrast not certified':'Gradient, opacity or unsupported color prevents complete calculation'}
 }
 return {route:sample.route,selector:sample.selector,width:sample.width,dark:sample.dark,label:sample.normal.text,height:sample.normal.height,states}
})
const inventory=JSON.parse(fs.readFileSync(`${out}/source-inventory.json`,'utf8'))
const summary={at:new Date().toISOString(),sourceFiles:inventory.files.length,tsxFiles:inventory.files.filter(f=>f.file.endsWith('.tsx')).length,cssFiles:inventory.files.filter(f=>f.file.endsWith('.css')).length,interactionCases:interaction.results.length,interactionFailures:interaction.errors.length,sampledControls:samples.length,samples,limits:'Audit observations; no global accessibility certification. Samples do not cover every possible data/loading/native state.'}
fs.writeFileSync(`${out}/computed-summary.json`,JSON.stringify(summary,null,2))
if(process.argv.includes('--write-doc')){
 const report=JSON.parse(fs.readFileSync(`${out}/browser-results.json`,'utf8'))
 const escape=value=>String(value??'').replaceAll('|','/').replaceAll('\n',' ').replaceAll('`','')
 const rows=[]
 for(const name of [...new Set(report.cases.map(c=>c.name))]){
  const cases=report.cases.filter(c=>c.name===name),mobile=cases.find(c=>c.width===399&&c.theme==='dark'),desktop=cases.find(c=>c.width===1440&&c.theme==='light')
  const shot=c=>c?.screenshot?`[Screenshot](testing/uiux-current-2026-12-31/${c.screenshot})`:'Tidak tersedia'
  rows.push(`| ${escape(name)} | \`${escape(cases[0].requestedRoute)}\` | ${cases.length}/8 | ${cases.some(c=>c.scrollWidth>c.width+1)?'ADA':'Tidak'} | ${shot(mobile)} | ${shot(desktop)} |`)
 }
 const stateRows=samples.map(s=>{
  const n=s.states.normal,h=s.states.hover,p=s.states.pressed,f=s.states.focus
  const changes=(a,b)=>!a||!b?'—':a.effectiveBackground.join(',')===b.effectiveBackground.join(',')&&a.filter===b.filter?'Sama pada sampel':'Berubah'
  return `| ${escape(s.route)} / ${escape(s.selector)} | ${s.width}/${s.dark?'gelap':'terang'} | ${Math.round(s.height*100)/100} | ${n.textRatio??'Tidak lengkap'} | ${changes(n,h)} | ${changes(h,p)} | ${f?escape(f.outline+'; '+f.boxShadow):'Disabled/tidak diambil'} |`
 })
 const sourceRows=inventory.files.filter(f=>Object.keys(f.controls).length).map(f=>`| [${escape(f.file)}](../${f.file}) | ${escape(Object.entries(f.controls).map(([k,v])=>k+':'+v).join(', '))} | ${escape(f.states.join(', '))||'Tidak eksplisit pada file ini'} |`)
 const appendix=`\n\n## 27. Lampiran halaman, keadaan dan sumber\n\nLampiran dihasilkan dari JSON audit, bukan daftar PASS perangkat. Total ${report.cases.length} kombinasi, ${report.errors.length} exception/error tercatat, ${report.cases.filter(c=>c.scrollWidth>c.width+1).length} root overflow. Screenshot pasangan ponsel399gelap dan desktop1440terang; screenshot dapat memperlihatkan ring fokus dari sampling keyboard dan notice tema, bukan perubahan desain.\n\n### 27.1 Seluruh alamat yang diperiksa\n\n| Halaman | Alamat awal | Kombinasi | Root overflow | Ponsel399gelap | Desktop1440terang |\n|---|---|---:|---|---|---|\n${rows.join('\n')}\n\n### 27.2 Semua skenario interaksi yang dijalankan\n\n| ID | Cakupan | Hasil |\n|---|---|---|\n${[...new Set(interaction.results.map(r=>r.id))].map(id=>`| ${id} | 399/1440 × terang/gelap | ${interaction.results.filter(r=>r.id===id&&r.status==='PASS_BROWSER').length}/4 PASS_BROWSER |`).join('\n')}\n\nScreenshot dialog: [Detail](testing/uiux-current-2026-12-31/interaction-detail-399-dark.png), [menu Pesanan](testing/uiux-current-2026-12-31/interaction-orders-menu-399-dark.png), [pembayaran invalid](testing/uiux-current-2026-12-31/interaction-payment-invalid-399-dark.png), [tiga tagihan Budi](testing/uiux-current-2026-12-31/interaction-budi-bills-399-dark.png), [pilihan mobile](testing/uiux-current-2026-12-31/interaction-choice-399-dark.png), [rentang Laporan](testing/uiux-current-2026-12-31/interaction-report-range-399-dark.png).\n\n### 27.3 Sampel computed style per keadaan\n\nHover/pressed pada tabel ini membandingkan komposit warna background dan filter; bukan pemeriksaan setiap piksel ikon/border. Fokus menampilkan outline/shadow elemen; search dapat mempunyai halo pada parent. “Tidak lengkap” berarti gradient/opacity/komposit tidak dihitung penuh. Bukan FAIL otomatis dan bukan PASS kontras. Angka tinggi adalah CSS px, bukan dp perangkat.\n\n| Route / selector | Lebar/tema | Tinggi | Rasio normal | Hover vs normal | Pressed vs hover | Fokus outline / shadow |\n|---|---|---:|---:|---|---|---|\n${stateRows.join('\n')}\n\n### 27.4 Inventaris pemakaian kontrol pada source\n\nHitungan adalah kemunculan JSX, termasuk kondisi, komponen reusable dan export tidak aktif. Bukan jumlah tombol unik yang tampil sekaligus, dan bukan bukti semua branch sudah dieksekusi. CSS bersama/state hasil computed tetap harus dibaca bersama source komponen. Inventaris lengkap281file dan hash ada di source-inventory.json.\n\n| Source | Pemakaian kontrol JSX | Penanda keadaan eksplisit di file |\n|---|---|---|\n${sourceRows.join('\n')}\n`
 const document='docs/UI_UX.md',base=fs.readFileSync(document,'utf8').split('\n\n## 27. Lampiran halaman, keadaan dan sumber')[0]
 fs.writeFileSync(document,base.trimEnd()+appendix)
}
console.log(JSON.stringify({sourceFiles:summary.sourceFiles,tsxFiles:summary.tsxFiles,cssFiles:summary.cssFiles,interactionCases:summary.interactionCases,sampledControls:samples.length,lowTextContrast:samples.filter(s=>s.states.normal.textRatio!==null&&s.states.normal.textRatio<4.5).map(s=>({route:s.route,selector:s.selector,dark:s.dark,width:s.width,ratio:s.states.normal.textRatio})),sameSurface:samples.filter(s=>s.states.normal.backgroundSameAsParent).map(s=>({selector:s.selector,dark:s.dark,width:s.width}))}))
