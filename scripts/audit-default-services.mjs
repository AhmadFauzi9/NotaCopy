import{chromium}from'playwright'
const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
const p=await b.newPage();await p.goto('http://localhost:5173/layanan');await p.locator('.service-list-row').first().waitFor();console.log(await p.locator('.service-list-row').allTextContents());await b.close()
