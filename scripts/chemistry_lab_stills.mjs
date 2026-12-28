// The pictures of the experiments in #chemistry: public/chemistry/labs/ID.webp, 720 x 405, without words, so that they fit both languages.
//   npm install --no-save playwright && npx playwright install chromium
//   node scripts/chemistry_lab_stills.mjs            draws all, or only those named, such as flames
import {createRequire} from 'node:module'
import {mkdir,writeFile} from 'node:fs/promises'
import {createServer} from 'vite'
import {experiments} from '../src/chemistry/labList.js'
let load=createRequire(import.meta.url)
try{load.resolve('playwright')}catch{load=createRequire('/')}
const {chromium}=load('playwright')
// What is done before the picture is taken: buttons and choices by their English words, and the seconds to wait.
const before={molecules:[['Show an example'],['Show an example'],['Show an example'],['Show an example'],['Show an example'],['Show an example'],3],flames:[['Strontium'],2],alkali:[['Potassium'],['Drop it in'],2.4],mercury:[2,['Strike it'],.55],floating:[6],heart:[['Star'],['4 times slower'],3],electrolysis:[7],cell:[6],distil:[9],crystals:[['Cool slowly'],10],balance:[['Press quickly'],1],collisions:[['Add a catalyst'],9],iodine:[['Pour together'],30],waves:[10,['Break the waves'],24],garden:[30],tree:[20]}
const named=process.argv.slice(2),todo=experiments.map(e=>e.id).filter(id=>!named.length||named.includes(id)),folder=new URL('../public/chemistry/labs/',import.meta.url)
await mkdir(folder,{recursive:true})
const server=await createServer({server:{port:5397},logLevel:'error'});await server.listen()
const browser=await chromium.launch()
await Promise.all(todo.map(async id=>{
  const page=await browser.newPage({locale:'en',deviceScaleFactor:2})
  page.on('pageerror',e=>console.error(id,e.message))
  await page.route('**/blank.html',r=>r.fulfill({contentType:'text/html',body:'<style>.labScreen{position:relative;width:900px;height:506px}canvas{position:absolute;inset:0;width:100%;height:100%}</style><body style="margin:0"><div id="host"></div></body>'}))
  await page.goto(server.resolvedUrls.local[0]+'blank.html')
  await page.evaluate(async id=>{
    CanvasRenderingContext2D.prototype.fillText=()=>{}
    const {labById}=await import('/src/chemistry/labList.js'),{makeBench}=await import('/src/labs/bench.js')
    ;(await labById(id).load())(makeBench(document.querySelector('#host'),id))
  },id)
  for(const what of before[id]){
    if(typeof what==='number')await page.waitForTimeout(what*1000)
    else await page.getByRole('button',{name:what[0],exact:true}).first().click()
  }
  const url=await page.evaluate(()=>{
    const from=document.querySelector('.labScreen canvas'),to=Object.assign(document.createElement('canvas'),{width:720,height:405}),c=to.getContext('2d'),g=c.createRadialGradient(360,162,0,360,162,470)
    g.addColorStop(0,'#1b2d33');g.addColorStop(.62,'#0e191d');g.addColorStop(1,'#0a1215');c.fillStyle=g;c.fillRect(0,0,720,405);c.imageSmoothingQuality='high';c.drawImage(from,0,0,720,405)
    return to.toDataURL('image/webp',.74)
  })
  await writeFile(new URL(id+'.webp',folder),Buffer.from(url.split(',')[1],'base64'))
}))
await browser.close();await server.close()
