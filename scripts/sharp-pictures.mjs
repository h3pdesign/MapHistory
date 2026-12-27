// Sharp pictures of the models that stand on plinths in the museum of ships and vehicles, 960 pixels wide, in public/ships/large.
// The museum loads them only when the slider makes the models larger. Run after the scripts that draw the small pictures:
//   npm install --no-save playwright && npx playwright install chromium && python3 -m pip install pillow
//   node scripts/sharp-pictures.mjs         draws what is missing or has a new small picture, --all draws every picture again
import {createRequire} from 'node:module'
import {spawnSync} from 'node:child_process'
import {mkdir,mkdtemp,readdir,readFile,rm,writeFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createServer} from 'vite'
import {landModels} from '../src/land/register.js'
import {made,pictureHash,sharpName} from './sharp.mjs'
let load=createRequire(import.meta.url)
try{load.resolve('playwright')}catch{load=createRequire('/')}
const {chromium}=load('playwright')
const folder=new URL('../public/ships/large/',import.meta.url),long=new Set(landModels.filter(s=>/tank|cannon|torpedo|mine|bomb|rocket|shell/.test(s.k)).map(s=>s.id))
await mkdir(folder,{recursive:true})
const server=await createServer({server:{port:5396},logLevel:'error',optimizeDeps:{include:['three']}});await server.listen()
const site=server.resolvedUrls.local[0],browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})

// The museum itself tells what stands on its plinths: in the lobby and in the halls of each wing.
const visit=await browser.newPage(),wanted=new Set
for(const part of ['','ships','planes','airships','cars','trains','arms','ordnance','units','wonder']){
  await visit.goto('about:blank')
  await visit.goto(site+'#ships?view=museum'+(part&&'&part='+part))
  await visit.waitForSelector('.shipHalls .hallFloor .exhibit')
  for(const src of await visit.evaluate(()=>[...document.querySelectorAll('.shipHalls .hallFloor .exhibit img')].map(i=>i.getAttribute('src'))))wanted.add(src)
}
await visit.close()
const before=process.argv.includes('--all')?{}:made(),now={},left=[],raw=await mkdtemp(join(tmpdir(),'sharp-'))
for(const src of [...wanted].sort()){
  const hash=pictureHash(src)
  if(before[src]===hash)now[src]=hash
  else left.push([src,hash])
}
const total=left.length
async function worker(){
  const page=await browser.newPage()
  page.on('pageerror',e=>console.error(e.message))
  await page.route('**/blank.html',r=>r.fulfill({contentType:'text/html',body:'<body style="margin:0"><div id="host"></div></body>'}))
  await page.goto(site+'blank.html')
  const models=JSON.parse(await readFile(new URL('../models.json',folder),'utf8'))
  for(let next;next=left.pop();){
    const [src,hash]=next,[,kind,id]=/^\.\/(.+)\/([^/]+)\.webp$/.exec(src)
    try{
      const picture=await page.evaluate(async({kind,id,model,long})=>{
        const host=document.querySelector('#host'),w=960,h=kind==='zeppelins/ships'?540:640
        // Drawn twice as large and made smaller, so that lines stay fine.
        host.style.cssText=`width:${w*2}px;height:${h*2}px`
        let stage
        if(kind==='ships/models'){
          const {shipStage}=await import('/src/shipStage.js')
          stage=shipStage(host,model,{still:true})
          const {length,height}=stage.measures,flat=height<length*.42
          stage.view(flat?34:28,flat?15:12,flat?.93:.97)
        }else{
          const {planeStage}=await import('/src/planeStage.js')
          // How each kind is built, and the view of its small picture: angle, height and nearness.
          const [build,...view]=await {
            'zeppelins/ships':async()=>[(await import('/src/airships.js')).buildAirship(id),32,8,1.02],
            cars:async()=>[(await (await import('/src/cars/build.js')).carOf('car-'+id)).build(),36,13,.98],
            trains:async()=>[(await import('/src/trains/build.js')).buildTrain('rail-'+id),38,11,.98],
            'army/models':async()=>[(await import('/src/land/build.js')).buildLand(id),long?36:52,long?13:9,.98],
            'aviation/planes':async()=>[(await import('/src/earlyPlaneModel.js')).buildEarlyPlane(id),36,17,.95],
            'bombing/planes':async()=>[(await import('/src/planeModel.js')).buildPlane(id),36,17,id==='me262'?.85:.95],
            models:async()=>[(await import('/src/airModel.js')).buildAir('air-'+id.replace('plane-','')),36,17,.95]
          }[kind]()
          stage=planeStage(host,build,{still:true})
          stage.view(...view)
        }
        const small=Object.assign(document.createElement('canvas'),{width:w,height:h}),c=small.getContext('2d')
        c.imageSmoothingQuality='high';c.drawImage(stage.canvas,0,0,w,h);stage.dispose()
        return small.toDataURL('image/png')
      },{kind,id,model:models[id],long:long.has(id)})
      await writeFile(join(raw,sharpName(src).replace('.avif','.png')),Buffer.from(picture.split(',')[1],'base64'))
      now[src]=hash
      if(left.length%50===0)console.log(left.length,'left')
    }catch(error){console.error(src,error.message.split('\n')[0])}
  }
}
await Promise.all([worker(),worker(),worker()])
await browser.close();await server.close()
const packed=spawnSync('python3',['-c',`
import sys
from pathlib import Path
from PIL import Image
raw,out=map(Path,sys.argv[1:])
for path in raw.glob('*.png'):
    with Image.open(path) as picture:picture.save(out/(path.stem+'.avif'),quality=50,speed=4)
`,raw,folder.pathname],{stdio:'inherit'})
if(packed.status)throw Error('The pictures could not be packed')
await rm(raw,{recursive:true})
const keep=new Set(Object.keys(now).map(sharpName))
for(const file of await readdir(folder))if(/\.avif$/.test(file)&&!keep.has(file))await rm(new URL(file,folder))
await writeFile(new URL('../data/sharp-pictures.json',import.meta.url),JSON.stringify(Object.fromEntries(Object.entries(now).sort(([a],[b])=>a<b?-1:1)),null,1)+'\n')
console.log(total,'pictures drawn,',keep.size,'in all')
