// Pictures of the models in the header of the start page (src/startModelList.js) in public/start/models.
//   npm install --no-save playwright && npx playwright install chromium
//   node scripts/start-model-pictures.mjs      draws what is missing, or only those named, such as car-ssk
import {createRequire} from 'node:module'
import {existsSync} from 'node:fs'
import {mkdir,writeFile} from 'node:fs/promises'
import {createServer} from 'vite'
import {startModels} from '../src/startModelList.js'
let load=createRequire(import.meta.url)
try{load.resolve('playwright')}catch{load=createRequire('/')}
const {chromium}=load('playwright')
const file=id=>new URL(`../public/start/models/${id}.webp`,import.meta.url),named=process.argv.slice(2),left=startModels.map(([id])=>id).filter(id=>named.length?named.includes(id):!existsSync(file(id))),total=left.length
await mkdir(new URL('./',file('x')),{recursive:true})
const server=await createServer({server:{port:5398},logLevel:'error',optimizeDeps:{include:['three']}});await server.listen()
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
async function worker(){
  const page=await browser.newPage()
  page.on('pageerror',e=>console.error(e.message))
  await page.route('**/blank.html',r=>r.fulfill({contentType:'text/html',body:'<body style="margin:0"><div id="host" style="width:1680px;height:1064px"></div></body>'}))
  await page.goto(server.resolvedUrls.local[0]+'blank.html')
  for(let id;id=left.pop();){
    const data=await page.evaluate(async id=>{
      const {startStage}=await import('/src/startModels.js'),stage=startStage(document.querySelector('#host'),{still:true})
      await stage.show(id)
      const small=Object.assign(document.createElement('canvas'),{width:840,height:532}),c=small.getContext('2d')
      c.imageSmoothingQuality='high';c.drawImage(stage.canvas,0,0,840,532);stage.dispose()
      return small.toDataURL('image/webp',.82)
    },id)
    await writeFile(file(id),Buffer.from(data.split(',')[1],'base64'))
  }
}
await Promise.all([worker(),worker(),worker()])
await browser.close();await server.close()
console.log(total,'pictures')
