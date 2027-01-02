// Draws the maps of the borders in the museum of a country's history, one for each hall with `map` in src/countries/ID/halls.js, from the map of History.
//   npm install --no-save playwright && npx playwright install chromium
//   node scripts/country-maps.mjs germany [year ...]
// Without years it takes those that are missing. `frame` in src/countries/ID/index.js is the part of the map: [longitude, latitude, zoom]. A hall may have an area and frame of its own. Python with Pillow writes the files.
import {execFile} from 'node:child_process'
import {mkdir,mkdtemp,rm,stat} from 'node:fs/promises'
import {createRequire} from 'node:module'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {promisify} from 'node:util'
import {createServer} from 'vite'

const {chromium}=createRequire(import.meta.url)('playwright')
const run=promisify(execFile),[id,...named]=process.argv.slice(2),folder=new URL(`../public/countries/${id}/maps/`,import.meta.url)
await mkdir(folder,{recursive:true})
const server=await createServer({server:{port:4197,hmr:false,watch:null},logLevel:'error'})
await server.listen()
const home=server.resolvedUrls.local[0],{default:country}=await server.ssrLoadModule(`/src/countries/${id}/index.js`)
const years=[]
for(const {map,area=country.area,frame=country.frame} of country.halls)if(map!==undefined&&(named.length?named.includes(String(map)):!await stat(new URL(map+'.webp',folder)).catch(()=>null)))years.push([map,area,frame])
const bare=`#atlas .atlasMap{position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;z-index:99}
  #atlas .atlasMap>:not(canvas){display:none!important}`
const browser=await chromium.launch(),temporary=await mkdtemp(join(tmpdir(),'country-'))
const page=await browser.newPage({viewport:{width:800,height:600},deviceScaleFactor:1.5,locale:'de-DE',reducedMotion:'reduce'})
page.on('pageerror',e=>console.error(e.message))
// Only here the camera of the globe is reached from outside.
await page.route(/\/src\/atlas\.js/,async route=>{
  const answer=await route.fetch(),body=await answer.text(),from='async function restoreChart(was){'
  if(!body.includes(from))throw Error('src/atlas.js has changed: no '+from)
  await route.fulfill({response:answer,body:body.replace(from,()=>`window.shotCamera=to=>{if(to){cancelFlight();({lon,lat,zoom}=to);draw()}return {lon,lat,zoom}}
  `+from)})
})
// The names of single events would stand between those of the towns.
await page.route(/\/src\/history\.js/,async route=>{
  const answer=await route.fetch(),body=await answer.text(),from='days.on()?[]:'
  if(!body.includes(from))throw Error('src/history.js has changed: no '+from)
  await route.fulfill({response:answer,body:body.replace(from,'true?[]:')})
})
for(const [year,area,frame] of years){
  await page.goto('about:blank')
  await page.goto(`${home}#history?area=${area}&years=${year}-${year}`,{timeout:120000})
  await page.waitForFunction(()=>window.shotCamera&&document.querySelector('#atlas[open]:not([aria-busy])'),null,{timeout:120000})
  await page.addStyleTag({content:bare})
  await page.waitForTimeout(2500)
  await page.evaluate(([lon,lat,zoom])=>{
    const routes=document.querySelector('#allRoutes')
    if(routes?.checked)routes.click()
    window.shotCamera({lon,lat,zoom})
  },frame)
  // The finer borders of that year come late; then the map is drawn once more.
  await page.waitForTimeout(5000)
  // A regional map that arrives late has moved the camera to its own view.
  await page.evaluate(([lon,lat,zoom])=>window.shotCamera({lon,lat,zoom}),frame)
  await page.waitForTimeout(2500)
  const png=join(temporary,year+'.png'),file=new URL(year+'.webp',folder).pathname
  await page.screenshot({path:png,timeout:120000})
  await run('python3',['-c',"import sys;from PIL import Image;Image.open(sys.argv[1]).convert('RGB').save(sys.argv[2],quality=68,method=6)",png,file])
  console.log(year,(await stat(file)).size)
}
await browser.close();await server.close();await rm(temporary,{recursive:true})
