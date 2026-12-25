// Pictures of the ship models for the wall of the ships register, in public/ships/models. Run after scripts/ships.mjs:
//   npm install --no-save playwright && npx playwright install chromium
//   node scripts/ship-pictures.mjs          draws what is missing, --all draws every picture again
import {createRequire} from 'node:module'
import {mkdir,readdir,readFile,rm,writeFile} from 'node:fs/promises'
import {createServer} from 'vite'
let load=createRequire(import.meta.url)
try{load.resolve('playwright')}catch{load=createRequire('/')}
const {chromium}=load('playwright')
const folder=new URL('../public/ships/models/',import.meta.url),models=JSON.parse(await readFile(new URL('../models.json',folder),'utf8'))
await mkdir(folder,{recursive:true})
const there=new Set((await readdir(folder)).map(f=>f.replace(/\.webp$/,'')))
for(const old of there)if(!models[old])await rm(new URL(old+'.webp',folder))
const left=Object.entries(models).filter(([key])=>process.argv.includes('--all')||!there.has(key)),total=left.length
const server=await createServer({server:{port:5398},logLevel:'error',optimizeDeps:{include:['three']}});await server.listen()
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
async function worker(){
  const page=await browser.newPage()
  page.on('pageerror',e=>console.error(e.message))
  await page.route('**/blank.html',r=>r.fulfill({contentType:'text/html',body:'<body style="margin:0"><div id="host" style="width:864px;height:576px"></div></body>'}))
  await page.goto(server.resolvedUrls.local[0]+'blank.html')
  for(let next;next=left.pop();){
    const [key,model]=next
    const data=await page.evaluate(async model=>{
      const {shipStage}=await import('/src/shipStage.js'),stage=shipStage(document.querySelector('#host'),model,{still:true})
      const {length,height}=stage.measures,flat=height<length*.42
      stage.view(flat?34:28,flat?15:12,flat?.93:.97)
      // Drawn twice as large and made smaller, so that ropes stay fine.
      const small=Object.assign(document.createElement('canvas'),{width:432,height:288}),c=small.getContext('2d')
      c.imageSmoothingQuality='high';c.drawImage(stage.canvas,0,0,432,288);stage.dispose()
      return small.toDataURL('image/webp',.76)
    },model)
    await writeFile(new URL(key+'.webp',folder),Buffer.from(data.split(',')[1],'base64'))
  }
}
await Promise.all([worker(),worker(),worker()])
await browser.close();await server.close()
console.log(total,'pictures')
