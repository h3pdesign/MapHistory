// Pictures of the cities in 3D on their tables, for the museum of cities (#cities): node scripts/city-pictures.mjs [rome ...] [--year=1700]
// Writes public/cities/<id>-<year>.avif for each period of a city, 1200 x 800 pixels on a clear ground, and public/cities/<id>.webp, 660 pixels wide,
// of the period in which the city opens. The piece of the city is `table` in its file, see scripts/cityTable.js. Needs the development
// packages, Playwright with Chromium, and Python with Pillow.
import {execFileSync} from 'node:child_process'
import {mkdir,mkdtemp,rm,writeFile} from 'node:fs/promises'
import {createRequire} from 'node:module'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createServer} from 'vite'
import {startCities} from '../src/startCities.js'
import {cityOf} from '../src/links.js'

let load=createRequire(import.meta.url)
try{load.resolve('playwright')}catch{load=createRequire('/')}
const {chromium}=load('playwright'),wanted=process.argv.slice(2).filter(a=>!a.startsWith('--')),only=process.argv.find(a=>a.startsWith('--year='))?.slice(7)
const root=fileURLToPath(new URL('..',import.meta.url)),folder=join(root,'public/cities'),rough=await mkdtemp(join(tmpdir(),'cities-'))
const blank='<!doctype html><meta charset="utf-8"><style>body{margin:0}#stage,#city3d,.cityScene{position:absolute;inset:0}.cityYear,.cityFoot,.cityNames,.cityWait,.stageDock,.dockZoom{display:none!important}canvas{position:absolute;inset:0}</style><div id="stage"></div>'
const server=await createServer({root,logLevel:'error',server:{port:0,hmr:false},plugins:[{name:'blank',configureServer:s=>{s.middlewares.use('/blank-city',(_,res)=>{res.setHeader('content-type','text/html');res.end(blank)})}}]})
await server.listen()
const base=server.resolvedUrls.local[0],browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
await mkdir(folder,{recursive:true})
// Drawn larger and made smaller, for smooth edges. All pictures of a piece are cut alike, so that they lie on each other. The table stands at the foot.
const shrink=`import sys
from PIL import Image
out,face,*raws=sys.argv[1:]
all=[Image.open(r) for r in raws]
boxes=[p.getbbox() for p in all]
box=[f(b[i] for b in boxes) for i,f in enumerate((min,min,max,max))]
w,h=box[2]-box[0],box[3]-box[1]
k=min(1200/w,800/h)
size=(round(w*k),round(h*k))
for p,raw in zip(all,raws):
  year=raw.rsplit('/',1)[1][:-4]
  o=Image.new('RGBA',(1200,800))
  o.paste(p.crop(box).resize(size,Image.LANCZOS),((1200-size[0])//2,800-size[1]))
  o.save(f'{out}-{year}.avif',quality=48,speed=3)
  if year==face:o.resize((660,440),Image.LANCZOS).save(out+'.webp',quality=78,method=6)`
// The ages of a city may have tables of their own.
const todo=[],tables=[],scout=await browser.newPage();await scout.goto(base+'blank-city')
for(const [link] of startCities){
  const id=cityOf(link)
  if(wanted.length&&!wanted.includes(id))continue
  const ages=await scout.evaluate(async id=>{
    const city=await (await import('/src/cityView.js')).cityFile(id),{periodsOf}=await import('/src/cities/years.js')
    return periodsOf(city)
  },id)
  for(const [i,{years,face}] of ages.entries()){
    const table={id,name:id+i,face,years:years.filter(y=>!only||y===Number(only)),raws:[]}
    if(!table.years.length)continue
    await mkdir(join(rough,table.name));tables.push(table);todo.push(...table.years.map(year=>({table,year})))
  }
}
await scout.close()
await Promise.all([1,2,3].map(async()=>{
  for(let job;job=todo.shift();){
    const {table,year}=job,{id}=table,page=await browser.newPage({viewport:{width:900,height:600},deviceScaleFactor:1}),began=Date.now()
    page.on('pageerror',e=>console.error(id,year,e.message))
    await page.goto(base+'blank-city')
    const url=await page.evaluate(async([id,year])=>{
      const {cityTable}=await import('/scripts/cityTable.js'),table=await cityTable(document.querySelector('#stage'),id,year,2800,2000)
      table.draw(.68)
      return table.canvas.toDataURL('image/png')
    },[id,year])
    await page.close()
    const raw=join(rough,table.name,year+'.png')
    await writeFile(raw,Buffer.from(url.split(',')[1],'base64'));table.raws.push(raw)
    console.log(id,year,Math.round((Date.now()-began)/1000)+' s')
    if(table.raws.length===table.years.length)execFileSync('python3',['-c',shrink,join(folder,id),String(table.face),...table.raws])
  }
}))
await browser.close();await server.close();await rm(rough,{recursive:true})
