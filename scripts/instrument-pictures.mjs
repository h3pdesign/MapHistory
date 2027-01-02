// Pictures of the instruments of src/instruments in public/instruments, for the halls of the museum of music, without background.
//   npm install --no-save playwright && npx playwright install chromium
//   node scripts/instrument-pictures.mjs      draws what is missing, or only those named
import {createRequire} from 'node:module'
import {existsSync} from 'node:fs'
import {mkdir,writeFile} from 'node:fs/promises'
import {createServer} from 'vite'
import {modelled} from '../src/instruments/models/index.js'
let load=createRequire(import.meta.url)
try{load.resolve('playwright')}catch{load=createRequire('/')}
const {chromium}=load('playwright')
const file=id=>new URL(`../public/instruments/${id}.webp`,import.meta.url),named=process.argv.slice(2),left=named.length?named:modelled.filter(id=>!existsSync(file(id))),total=left.length
await mkdir(new URL('./',file('x')),{recursive:true})
const server=await createServer({server:{port:5397},logLevel:'error',optimizeDeps:{include:['three']}});await server.listen()
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
async function worker(){
  const page=await browser.newPage()
  page.on('pageerror',e=>console.error(e.message))
  await page.route('**/blank.html',r=>r.fulfill({contentType:'text/html',body:'<body style="margin:0"><div id="host" style="width:1800px;height:1350px"></div></body>'}))
  await page.goto(server.resolvedUrls.local[0]+'blank.html')
  for(let id;id=left.pop();){
    const data=await page.evaluate(async id=>{
      const {planeStage}=await import('/src/planeStage.js'),{buildInstrument}=await import('/src/instruments/models/index.js'),model=await buildInstrument(id),stage=planeStage(document.querySelector('#host'),model,{still:true})
      stage.view(...model.look)
      // Cut to what is drawn, then made smaller, so that lines stay fine.
      const {width,height}=stage.canvas,all=Object.assign(document.createElement('canvas'),{width,height}),c=all.getContext('2d')
      c.drawImage(stage.canvas,0,0);stage.dispose()
      const {data}=c.getImageData(0,0,width,height);let [l,t,r,b]=[width,height,0,0]
      for(let y=0;y<height;y++)for(let x=0;x<width;x++)if(data[(y*width+x)*4+3]>40){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)}
      const s0=Math.min(1,780/(r-l+1),700/(b-t+1)),w=Math.round(s0*(r-l+1)),h=Math.round(s0*(b-t+1)),small=Object.assign(document.createElement('canvas'),{width:w,height:h}),s=small.getContext('2d')
      s.imageSmoothingQuality='high';s.drawImage(all,l,t,r-l+1,b-t+1,0,0,w,h)
      return small.toDataURL('image/webp',.84)
    },id)
    await writeFile(file(id),Buffer.from(data.split(',')[1],'base64'))
  }
}
await Promise.all([worker(),worker(),worker()])
await browser.close();await server.close()
console.log(total,'instruments')
