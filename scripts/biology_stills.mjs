// The pictures of the animals in the halls of #biology: public/biology/animals/ID.webp, cut out, and src/biology/stills.json with their sizes.
//   npm install --no-save playwright && npx playwright install chromium
//   node scripts/biology_stills.mjs            draws all, or only those named, such as dodo
import {createRequire} from 'node:module'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createServer} from 'vite'
import {animals} from '../src/biology/animals.js'
let load=createRequire(import.meta.url)
try{load.resolve('playwright')}catch{load=createRequire('/')}
const {chromium}=load('playwright')

const named=process.argv.slice(2),todo=animals.map(a=>a.id).filter(id=>!named.length||named.includes(id)),folder=new URL('../public/biology/animals/',import.meta.url),index=new URL('../src/biology/stills.json',import.meta.url)
await mkdir(folder,{recursive:true})
const sizes=await readFile(index,'utf8').then(JSON.parse).catch(()=>({}))
const server=await createServer({server:{port:5397},logLevel:'error',optimizeDeps:{include:['three']}});await server.listen()
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
async function worker(){
  const page=await browser.newPage()
  page.on('pageerror',e=>console.error(e.message))
  await page.route('**/blank.html',r=>r.fulfill({contentType:'text/html',body:'<body style="margin:0"><div id="host" style="width:1100px;height:900px"></div></body>'}))
  await page.goto(server.resolvedUrls.local[0]+'blank.html')
  for(let id;id=todo.shift();){
    const {url,w,h}=await page.evaluate(async id=>{
      const {animalStage}=await import('/src/biology/animalStage.js'),W=1100,H=900,stage=animalStage(document.querySelector('#host'),{id,still:true,ground:false})
      // The stage takes the size of its host a moment later. Before that the picture would be blurred.
      await new Promise(done=>setTimeout(done,250))
      stage.paint(.7,stage.info.sea||stage.info.air?.6:0)
      const all=Object.assign(document.createElement('canvas'),{width:W,height:H}),c=all.getContext('2d',{willReadFrequently:true})
      c.drawImage(stage.canvas,0,0,W,H);stage.dispose()
      const {data}=c.getImageData(0,0,W,H);let x0=W,x1=0,y0=H,y1=0
      for(let i=3,p=0;i<data.length;i+=4,p++)if(data[i]>150){const x=p%W,y=p/W|0;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
      const w=x1-x0+1,h=y1-y0+1,k=Math.min(1,Math.sqrt(150000/w/h),620/w,560/h),cut=Object.assign(document.createElement('canvas'),{width:Math.round(w*k),height:Math.round(h*k)}),d=cut.getContext('2d')
      d.imageSmoothingQuality='high';d.drawImage(all,x0,y0,w,h,0,0,cut.width,cut.height)
      return {url:cut.toDataURL('image/webp',.8),w:cut.width,h:cut.height}
    },id)
    sizes[id]=[w,h]
    await writeFile(new URL(id+'.webp',folder),Buffer.from(url.split(',')[1],'base64'))
  }
}
await Promise.all([worker(),worker(),worker()])
await writeFile(index,JSON.stringify(Object.fromEntries(animals.filter(a=>sizes[a.id]).map(a=>[a.id,sizes[a.id]])))+'\n')
await browser.close();await server.close()
