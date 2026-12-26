// Pictures of the firing models on the start page, in public/start/firing: one for each row of src/startFiring.js, and the cover.
//   npm install --no-save playwright && npx playwright install chromium
//   node scripts/firing-pictures.mjs            draws what is missing, or only those named (cover is the large one)
import {createRequire} from 'node:module'
import {existsSync} from 'node:fs'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createServer} from 'vite'
import {landModels} from '../src/land/register.js'
import {startFiring} from '../src/startFiring.js'
let load=createRequire(import.meta.url)
try{load.resolve('playwright')}catch{load=createRequire('/')}
const {chromium}=load('playwright')
// Angle, height and nearness of the view, and the seconds after the order to fire. All of them are chosen by eye.
const views={
  cover:[24,7,1.12,1.15],'victory-1795':[24,7,1.05,1.05],mikasa:[16,10,1.12,2.42],iowa:[18,12,1.15,2.8],monitor:[14,16,1.12,2.42],
  'ru-katyusha':[36,12,.95,1.5],tiger1:[42,12,.86,.12],'us-napoleon':[42,12,.8,.12],'de-bertha':[36,12,.84,.12],'gb-32':[36,12,.82,.12],'de-flak36':[36,12,.95,.12]
}
const file=id=>new URL(`../public/start/firing/${id}.webp`,import.meta.url),named=process.argv.slice(2)
const {ships,classes}=JSON.parse(await readFile(new URL('../public/ships/details.json',import.meta.url),'utf8')),years=new Map(landModels.map(s=>[s.id,s.y]))
const jobs=['cover',...startFiring.map(([id])=>id)].filter(id=>named.length?named.includes(id):!existsSync(file(id))).map(name=>{
  const id=name==='cover'?startFiring[0][0]:name,ship=ships[id]
  return {name,id,year:years.get(id)??startFiring.find(s=>s[0]===id)[2],model:ship&&(ship.model||classes[ship.as].model),view:views[name],size:name==='cover'?[1200,600]:[528,352]}
})
await mkdir(new URL('./',file('x')),{recursive:true})
const server=await createServer({server:{port:5399},logLevel:'error',optimizeDeps:{include:['three']}});await server.listen()
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
async function draw({name,...job}){
  const scale=2,page=await browser.newPage()
  page.on('pageerror',e=>console.error(name,e.message))
  await page.route('**/blank.html',r=>r.fulfill({contentType:'text/html',body:`<body style="margin:0"><div id="host" style="width:${job.size[0]*scale}px;height:${job.size[1]*scale}px"></div></body>`}))
  await page.goto(server.resolvedUrls.local[0]+'blank.html')
  const data=await page.evaluate(async({id,year,model,size:[w,h],view:[angle,height,near,after]})=>{
    // The clock is moved by hand, so that the picture shows the same moment on every computer.
    const waiting=[];let now=1000
    window.requestAnimationFrame=f=>waiting.push(f);performance.now=()=>now
    const step=ms=>{now+=ms;for(const f of waiting.splice(0))f(now)},host=document.querySelector('#host')
    const [{shipStage},{planeStage},{buildLand}]=await Promise.all(['shipStage','planeStage','land/build'].map(m=>import(`/src/${m}.js`)))
    const stage=model?shipStage(host,model,{title:'',year}):planeStage(host,buildLand(id),{title:'',year})
    await new Promise(r=>setTimeout(r,300))
    stage.view(angle,height,near,false);step(16);step(16);stage.fire()
    for(let left=after*1000;left>0;left-=40)step(Math.min(40,left))
    step(.001)
    const small=Object.assign(document.createElement('canvas'),{width:w,height:h}),c=small.getContext('2d')
    c.imageSmoothingQuality='high';c.drawImage(stage.canvas,0,0,w,h);stage.dispose()
    return small.toDataURL('image/webp',.84)
  },job)
  await writeFile(file(name),Buffer.from(data.split(',')[1],'base64'));await page.close();console.log(name)
}
const worker=async()=>{for(let job;job=jobs.pop();)await draw(job)}
await Promise.all([worker(),worker(),worker()])
await browser.close();await server.close()
