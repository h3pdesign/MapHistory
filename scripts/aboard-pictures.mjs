// Pictures of the walk aboard the Bismarck for the start page and the register, in public/start/aboard. Start "npm run dev" first, then
// node scripts/aboard-pictures.mjs http://localhost:5173 [NAME ...]. Needs Playwright with Chromium and Python with Pillow.
import {createRequire} from 'node:module'
import {execFileSync} from 'node:child_process'
import {mkdirSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {stops} from '../src/aboard/tour.js'

const {chromium}=createRequire(import.meta.url)('playwright'),[site,...named]=process.argv.slice(2),folder=new URL('../public/start/aboard/',import.meta.url).pathname
const of=id=>{const {at,look}=stops.find(s=>s.id===id);return [[at[0],at[1]+1.66,at[2]],look]}
const views={cover:['morning',1400,700,[90,9.1,5.2],[66,12.6,-2.2]],catapult:['day',480,320,...of('catapult')],bridge:['evening',960,640,...of('bridge')],foretop:['day',480,320,...of('foretop')],bow:['storm',480,320,...of('bow')]}
mkdirSync(folder,{recursive:true})
for(const [name,[hour,width,height,from,to]] of Object.entries(views).filter(([name])=>!named.length||named.includes(name))){
  const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),page=await browser.newPage({viewport:{width:900,height:500},deviceScaleFactor:1}),file=`${tmpdir()}/aboard-${name}.png`
  await page.goto(`${site}/#aboard?time=${hour}`)
  await page.waitForFunction("document.querySelector('#aboard')?.stage?.()?.info?.().men>0",null,{timeout:90000})
  // The canvas alone, twice as large as the picture, so that its edges are smooth.
  const data=await page.evaluate(async([from,to,width,height])=>{
    const view=document.querySelector('#aboard .abView'),stage=document.querySelector('#aboard').stage(),canvas=view.querySelector('canvas')
    Object.assign(canvas.style,{width:width*2+'px',height:height*2+'px'});stage.look(from,to,2)
    const copy=Object.assign(document.createElement('canvas'),{width,height}),pen=copy.getContext('2d');pen.imageSmoothingQuality='high';pen.drawImage(canvas,0,0,width,height)
    return copy.toDataURL('image/png')
  },[from,to,width,height])
  writeFileSync(file,Buffer.from(data.split(',')[1],'base64'))
  execFileSync('python3',['-c','import sys;from PIL import Image;Image.open(sys.argv[1]).convert("RGB").save(sys.argv[2],quality=80,method=6)',file,folder+name+'.webp']);rmSync(file)
  await browser.close();console.log(name)
}
