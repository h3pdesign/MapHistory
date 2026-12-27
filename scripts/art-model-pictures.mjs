// Pictures of the works that the Art section shows as models: node scripts/art-model-pictures.mjs [ID ...]
// Writes public/art/cut/large/ID.webp and public/art/cut/ID.webp on a clear ground, for the halls, the lists and the time in which a
// model loads. Then run scripts/art_hang.py. Needs the development packages and Playwright with Chromium.
import {writeFile} from 'node:fs/promises'
import {createRequire} from 'node:module'
import {fileURLToPath} from 'node:url'
import {createServer} from 'vite'

let load=createRequire(import.meta.url)
try{load.resolve('playwright')}catch{load=createRequire('/')}
const {chromium}=load('playwright'),wanted=process.argv.slice(2)
const blank='<!doctype html><meta charset="utf-8"><style>body{margin:0}#stage{position:relative;width:100vw;height:100vh}canvas{width:100%;height:100%}</style><div id="stage"></div>'
const server=await createServer({root:fileURLToPath(new URL('..',import.meta.url)),logLevel:'error',server:{port:0},plugins:[{name:'blank',configureServer:s=>{s.middlewares.use('/blank-model',(_,res)=>{res.setHeader('content-type','text/html');res.end(blank)})}}]})
await server.listen()
const base=server.resolvedUrls.local[0],browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
const page=await browser.newPage({viewport:{width:1250,height:1150},deviceScaleFactor:2})
page.on('pageerror',e=>console.error(e.message))
await page.goto(base+'blank-model')
const all=await page.evaluate(async()=>Object.keys((await import('/src/artModels.js')).artModels))
for(const id of wanted.length?wanted:all){
  await page.goto(base+'blank-model')
  const pictures=await page.evaluate(async id=>{
    const [{artModels},{artStage}]=await Promise.all([import('/src/artModels.js'),import('/src/artStage.js')]),model=await artModels[id]()
    // Textures may arrive after the first drawing.
    let quiet=setTimeout(()=>{});const loaded=new Promise(done=>{const later=()=>{clearTimeout(quiet);quiet=setTimeout(done,1500)};later();const own=model.ready;model.ready=draw=>own?.(()=>{draw();later()})})
    const stage=artStage(document.querySelector('#stage'),model,{still:true});await loaded;stage.paint()
    const all=stage.canvas,flat=Object.assign(document.createElement('canvas'),{width:all.width,height:all.height}),c=flat.getContext('2d',{willReadFrequently:true});c.drawImage(all,0,0)
    const {data}=c.getImageData(0,0,all.width,all.height),box=[1e9,1e9,0,0]
    for(let y=0;y<all.height;y++)for(let x=0;x<all.width;x++)if(data[(y*all.width+x)*4+3]>40){box[0]=Math.min(box[0],x);box[1]=Math.min(box[1],y);box[2]=Math.max(box[2],x);box[3]=Math.max(box[3],y)}
    const wide=box[2]-box[0]+1,high=box[3]-box[1]+1
    return [[1200,1100,.78],[640,520,.8]].map(([w,h,quality])=>{
      const k=Math.min(w/wide,h/high,1),out=Object.assign(document.createElement('canvas'),{width:Math.round(wide*k),height:Math.round(high*k)}),o=out.getContext('2d')
      o.imageSmoothingQuality='high';o.drawImage(flat,box[0],box[1],wide,high,0,0,out.width,out.height)
      return out.toDataURL('image/webp',quality)
    })
  },id)
  for(const [i,folder] of ['cut/large','cut'].entries()){const file=`public/art/${folder}/${id}.webp`;await writeFile(new URL('../'+file,import.meta.url),Buffer.from(pictures[i].split(',')[1],'base64'));console.log(file)}
}
await browser.close();await server.close()
