// Draws the ground plans that hang in the museum of archaeological sites, public/sites/<id>.webp, 640 x 480, each in the year that its plan usually shows.
//   node scripts/site-plans.mjs             draws all, or only those named, such as giza. Needs Playwright, as scripts/museum-covers.mjs does.
import {createRequire} from 'node:module'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {cities,stands} from '../src/plans.js'
import {around,extent,metric,sheet} from '../src/siteMuseum/drawing.js'
import {sites} from '../src/siteMuseum/sites.js'
let load=createRequire(import.meta.url)
try{load.resolve('playwright')}catch{load=createRequire('/')}
const {chromium}=load('playwright')

const named=process.argv.slice(2),root=new URL('../public/',import.meta.url)
await mkdir(new URL('sites/',root),{recursive:true})
const browser=await chromium.launch(),page=await browser.newPage()
let sum=0
for(const {id,at,near=at} of sites.filter(s=>!named.length||named.includes(s.id))){
  const {view,usual,straight}=cities.find(c=>c.id===id),parts=metric({...JSON.parse(await readFile(new URL(`plans/${id}.json`,root),'utf8')),view,straight})
  const svg=sheet(parts,{box:near?around(near,view):extent(parts.filter(p=>stands(p.row,usual)),view[2]),year:usual})
  const url=await page.evaluate(async svg=>{
    const image=Object.assign(new Image(),{src:'data:image/svg+xml,'+encodeURIComponent(svg.replace('<svg ','<svg width="640" height="480" '))})
    await image.decode()
    const canvas=Object.assign(document.createElement('canvas'),{width:640,height:480})
    canvas.getContext('2d').drawImage(image,0,0,640,480)
    return canvas.toDataURL('image/webp',.82)
  },svg)
  const file=Buffer.from(url.split(',')[1],'base64')
  sum+=file.length
  await writeFile(new URL(`sites/${id}.webp`,root),file)
}
console.log(Math.round(sum/1024)+' KB')
await browser.close()
