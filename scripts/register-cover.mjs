// The cover of the register on the start page, public/start/register.webp: six models of it before one background.
//   npm install --no-save playwright && npx playwright install chromium
//   node scripts/register-cover.mjs
import {createRequire} from 'node:module'
import {readFile,writeFile} from 'node:fs/promises'
import {createServer} from 'vite'
let load=createRequire(import.meta.url)
try{load.resolve('playwright')}catch{load=createRequire('/')}
const {chromium}=load('playwright')
// Id, kind, year, angle, height and nearness of the view, then centre and width in the cover. The last ones stand in front.
const models=[['lz127','airship',1928,38,8,1,215,88,290],['b17','plane',1942,38,14,1,815,88,210],['constitution','ship',1812,28,9,1,510,155,400],
  ['hoplite-sparta','land',-418,30,10,1,160,320,270],['old-guard','land',1804,38,10,1,850,315,290],['tiger1','land',1942,38,13,1,505,370,390]]
const {ships,classes}=JSON.parse(await readFile(new URL('../public/ships/details.json',import.meta.url),'utf8'))
const server=await createServer({server:{port:5398},logLevel:'error',optimizeDeps:{include:['three']}});await server.listen()
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
async function draw([id,kind,year,...view]){
  const page=await browser.newPage(),ship=kind==='ship'&&ships[id],spec=ship&&(ship.model||classes[ship.as].model)
  page.on('pageerror',e=>console.error(id,e.message))
  await page.route('**/blank.html',r=>r.fulfill({contentType:'text/html',body:'<body style="margin:0"><div id="host" style="width:1500px;height:1000px"></div></body>'}))
  await page.goto(server.resolvedUrls.local[0]+'blank.html')
  return page.evaluate(async({id,kind,year,spec,view:[angle,height,near]})=>{
    const host=document.querySelector('#host')
    const {shipStage}=await import('/src/shipStage.js'),{planeStage}=await import('/src/planeStage.js')
    const build={land:async()=>(await import('/src/land/build.js')).buildLand(id),airship:async()=>(await import('/src/airships.js')).buildAirship(id),plane:async()=>(await import('/src/planeModel.js')).buildPlane(id)}[kind]
    const stage=spec?shipStage(host,spec,{still:true,year}):planeStage(host,await build(),{still:true,year})
    await new Promise(done=>setTimeout(done,300))
    stage.view(angle,height,near,false)
    await new Promise(done=>setTimeout(done,900))
    // Only the model itself counts, not the empty edge around it.
    const all=Object.assign(document.createElement('canvas'),{width:1500,height:1000}),c=all.getContext('2d',{willReadFrequently:true})
    c.drawImage(stage.canvas,0,0,1500,1000);stage.dispose()
    const {data}=c.getImageData(0,0,1500,1000);let x0=1500,x1=0,y0=1000,y1=0
    for(let i=3,p=0;i<data.length;i+=4,p++)if(data[i]>3){const x=p%1500,y=p/1500|0;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
    const cut=Object.assign(document.createElement('canvas'),{width:x1-x0+1,height:y1-y0+1});cut.getContext('2d').drawImage(all,-x0,-y0)
    return cut.toDataURL()
  },{id,kind,year,spec,view})
}
const pictures=await Promise.all(models.map(draw)),page=await browser.newPage()
const cover=await page.evaluate(async({pictures,places})=>{
  const canvas=Object.assign(document.createElement('canvas'),{width:1000,height:500}),c=canvas.getContext('2d'),sky=c.createLinearGradient(0,0,0,500)
  sky.addColorStop(0,'#e4e8dd');sky.addColorStop(1,'#b3bfa9');c.fillStyle=sky;c.fillRect(0,0,1000,500);c.imageSmoothingQuality='high'
  for(const [i,src] of pictures.entries()){
    const image=new Image();image.src=src;await image.decode()
    const [x,y,width]=places[i],height=width*image.height/image.width
    c.drawImage(image,x-width/2,y-height/2,width,height)
  }
  return canvas.toDataURL('image/webp',.84)
},{pictures,places:models.map(m=>m.slice(-3))})
await writeFile(new URL('../public/start/register.webp',import.meta.url),Buffer.from(cover.split(',')[1],'base64'))
await browser.close();await server.close()
