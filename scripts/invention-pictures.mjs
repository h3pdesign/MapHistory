// Pictures of the models of src/inventions in public/inventions/models, for the halls of the museum of inventions.
//   npm install --no-save playwright && npx playwright install chromium
//   node scripts/invention-pictures.mjs      draws what is missing, or only those named
import {createRequire} from 'node:module'
import {existsSync,readFileSync} from 'node:fs'
import {mkdir,writeFile} from 'node:fs/promises'
import {createServer} from 'vite'
import {looks} from '../src/inventions/index.js'
import {drawingId,engineId,technicalId} from '../src/inventions/catalogue.js'
import {engines} from '../src/engines/list.js'
const read=name=>JSON.parse(readFileSync(new URL('../public/'+name+'.json',import.meta.url)))
const catalogue=new Set([...Object.keys(looks),...read('inventions/browse').inventions.map(row=>drawingId(...row)),
  ...engines.map(e=>engineId(e.id)),...read('specials/specials').flatMap(g=>g[6].map(a=>technicalId(a[2])))].filter(Boolean))
let load=createRequire(import.meta.url)
try{load.resolve('playwright')}catch{load=createRequire('/')}
const {chromium}=load('playwright')
const file=id=>new URL(`../public/inventions/models/${id}.webp`,import.meta.url),named=process.argv.slice(2),left=(named.length?named:[...catalogue]).filter(id=>named.length||!existsSync(file(id))),total=left.length
await mkdir(new URL('./',file('x')),{recursive:true})
const server=await createServer({server:{port:5397},logLevel:'error',optimizeDeps:{include:['three']}});await server.listen()
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
async function worker(){
  const page=await browser.newPage()
  page.on('pageerror',e=>console.error(e.message))
  await page.route('**/blank.html',r=>r.fulfill({contentType:'text/html',body:'<body style="margin:0"><div id="host" style="width:1584px;height:1056px"></div></body>'}))
  await page.goto(server.resolvedUrls.local[0]+'blank.html')
  for(let id;id=left.pop();){
    const data=await page.evaluate(async id=>{
      const {planeStage}=await import('/src/planeStage.js'),{buildInvention}=await import('/src/inventions/index.js'),model=await buildInvention(id),stage=planeStage(document.querySelector('#host'),model,{still:true})
      stage.view(...model.look)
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
console.log(total,'inventions')
