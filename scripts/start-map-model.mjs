// Heights and picture of the old map on the start page's card of the museum of old maps, see src/startMapModel.js:
// public/start/map-model.dem and .webp, and src/startMapGrid.js with the size of the grid.
//   npm install --no-save playwright && npx playwright install chromium
//   node scripts/start-map-model.mjs
import {createRequire} from 'node:module'
import {readFile,writeFile} from 'node:fs/promises'
import {createServer} from 'vite'
import {readDEM} from '../src/geo.js'
let load=createRequire(import.meta.url)
try{load.resolve('playwright')}catch{load=createRequire('/')}
const {chromium}=load('playwright'),file=name=>new URL('../'+name,import.meta.url)
const tif=await readFile(file('public/regional/canyon/terrain.tif')),d=await readDEM(tif.buffer.slice(tif.byteOffset,tif.byteOffset+tif.byteLength))
const nx=300,ny=Math.round(nx*d.depth/d.width),out=Buffer.alloc(nx*ny*2)
// Mean of the measured heights that fall into each cell.
for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){
  let sum=0,count=0
  const to=(k,n,all)=>Math.max(k*all/n+1,Math.ceil((k+1)*all/n))
  for(let j=Math.floor(y*d.ny/ny);j<Math.min(d.ny,to(y,ny,d.ny));j++)for(let i=Math.floor(x*d.nx/nx);i<Math.min(d.nx,to(x,nx,d.nx));i++){const z=d.values[j*d.nx+i];if(Number.isFinite(z)){sum+=z;count++}}
  out.writeInt16LE(Math.round(sum/count*10),(y*nx+x)*2)
}
await writeFile(file('public/start/map-model.dem'),out)
await writeFile(file('src/startMapGrid.js'),`// Written by scripts/start-map-model.mjs: the grid of public/start/map-model.dem, width and depth in metres.\nexport const grid=${JSON.stringify({nx,ny,width:Math.round(d.width),depth:Math.round(d.depth)})}\n`)
const server=await createServer({server:{port:5397},logLevel:'error',optimizeDeps:{include:['three']}});await server.listen()
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
try{
  const page=await browser.newPage()
  page.on('pageerror',e=>console.error(e.message))
  await page.route('**/blank.html',r=>r.fulfill({contentType:'text/html',body:'<body style="margin:0"><div id="host" style="width:3200px;height:2000px"></div></body>'}))
  await page.goto(server.resolvedUrls.local[0]+'blank.html')
  const data=await page.evaluate(async()=>{
    const {mapStage}=await import('/src/startMapModel.js'),stage=await mapStage(document.querySelector('#host'),{still:true})
    const small=Object.assign(document.createElement('canvas'),{width:1600,height:1000}),c=small.getContext('2d')
    c.imageSmoothingQuality='high';c.drawImage(stage.canvas,0,0,1600,1000);stage.dispose()
    return small.toDataURL('image/webp',.82)
  })
  await writeFile(file('public/start/map-model.webp'),Buffer.from(data.split(',')[1],'base64'))
}finally{await browser.close();await server.close()}
