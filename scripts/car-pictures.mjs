// Pictures of the cars of src/cars in public/cars, for the register and the overview of all models.
//   npm install --no-save playwright && npx playwright install chromium
//   node scripts/car-pictures.mjs         draws what is missing, or only those named
import {createRequire} from 'node:module'
import {existsSync} from 'node:fs'
import {mkdir,writeFile} from 'node:fs/promises'
import {createServer} from 'vite'
import {models} from '../src/cars/build.js'
let load=createRequire(import.meta.url)
try{load.resolve('playwright')}catch{load=createRequire('/')}
const {chromium}=load('playwright')
const file=id=>new URL(`../public/cars/${id}.webp`,import.meta.url),named=process.argv.slice(2),left=(named.length?named:Object.keys(models)).filter(id=>named.length||!existsSync(file(id))),total=left.length
await mkdir(new URL('./',file('x')),{recursive:true})
const server=await createServer({server:{port:5399},logLevel:'error',optimizeDeps:{include:['three']}});await server.listen()
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
async function worker(){
  const page=await browser.newPage()
  page.on('pageerror',e=>console.error(e.message))
  await page.route('**/blank.html',r=>r.fulfill({contentType:'text/html',body:'<body style="margin:0"><div id="host" style="width:1584px;height:1056px"></div></body>'}))
  await page.goto(server.resolvedUrls.local[0]+'blank.html')
  for(let id;id=left.pop();){
    const data=await page.evaluate(async id=>{
      const {planeStage}=await import('/src/planeStage.js'),{carOf}=await import('/src/cars/build.js'),{build}=await carOf('car-'+id),stage=planeStage(document.querySelector('#host'),build(),{still:true})
      stage.view(36,13,.98)
      // Drawn three times as large and made smaller, so that lines stay fine.
      const small=Object.assign(document.createElement('canvas'),{width:528,height:352}),c=small.getContext('2d')
      c.imageSmoothingQuality='high';c.drawImage(stage.canvas,0,0,528,352);stage.dispose()
      return small.toDataURL('image/webp',.82)
    },id)
    await writeFile(file(id),Buffer.from(data.split(',')[1],'base64'))
  }
}
await Promise.all([worker(),worker(),worker()])
await browser.close();await server.close()
console.log(total,'cars')
