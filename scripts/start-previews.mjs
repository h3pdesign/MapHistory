// Takes the large pictures of the start page again: one of each theme for public/start/themes, named after its file in
// src/maps, one of each journey in src/startJourneys.js for public/start/journeys, and the cities of src/startCities.js. They
// measure 1600 x 720 pixels. The one named fleets is the sea on which the ships of src/fleetsPreview.js sail. Themes, and
// journeys without a portrait, also get a small one for their card, NAME-s.avif. The places of src/walks/index.js go to public/walks/NAME-large.avif.
//   npm install --no-save playwright && npx playwright install chromium
//   node scripts/start-previews.mjs [name ...]
// Without names it takes those that are missing. Python with Pillow writes the AVIF files.
import {execFile} from 'node:child_process'
import {mkdir,mkdtemp,rm,stat} from 'node:fs/promises'
import {createRequire} from 'node:module'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {promisify} from 'node:util'
import {geoCentroid,geoOrthographic} from 'd3-geo'
import {createServer} from 'vite'
import {startCities} from '../src/startCities.js'
import {walks} from '../src/walks/index.js'
import {faceless} from '../src/startJourneys.js'
import {VIEW} from '../src/fleetsPreview.js'

const {chromium}=createRequire(import.meta.url)('playwright')
const run=promisify(execFile),size={width:1000,height:450}
// Nothing but the map, over the whole window.
const bare=`#atlas .atlasMap{position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;z-index:99}
  #atlas .atlasMap>:not(canvas,.historyMarkers,#city3d){display:none!important}
  #atlas .solid .historyMarkers,#city3d>:not(.cityScene),.cityScene>:not([data-engine]){display:none!important}`
const server=await createServer({server:{port:4198,hmr:false,watch:null},logLevel:'error'})
await server.listen()
const home=server.resolvedUrls.local[0]
const launch=()=>chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
const open=async (browser,hash)=>{
  const page=await browser.newPage({viewport:size,deviceScaleFactor:1.6,locale:'en-GB',reducedMotion:'reduce'})
  // Only here the camera of the globe is reached from outside, and journeys have bolder lines.
  const changes=[['async function restoreChart(was){',`window.shotCamera=to=>{if(to){cancelFlight();changeProjection(!to.flat);if('plain' in to){old.checked=!to.plain;sheet()}({lon,lat,zoom}=to);draw()}return {lon,lat,zoom,fit:middle?.fit}}
  async function restoreChart(was){`],['const less=slim(scale*Math.PI/180,wide),width=wide*less','const less=1,width=wide*1.7'],['if(layer&&(!ground.places','if(!window.shotNameless&&layer&&(!ground.places']]
  await page.route(/\/src\/atlas\.js/,async route=>{
    const answer=await route.fetch()
    let body=await answer.text()
    for(const [from,to] of changes){
      if(!body.includes(from))throw Error('src/atlas.js has changed: no '+from)
      body=body.replace(from,()=>to)
    }
    await route.fulfill({response:answer,body})
  })
  await page.route(/\/src\/history\.js/,async route=>{
    const answer=await route.fetch(),body=await answer.text(),from='days.on()?[]:'
    if(!body.includes(from))throw Error('src/history.js has changed: no '+from)
    await route.fulfill({response:answer,body:body.replace(from,'days.on()||window.shotAlone?[]:')})
  })
  await page.goto(home+hash,{timeout:120000})
  await page.waitForFunction(()=>window.shotCamera&&document.querySelector('#atlas[open]:not([aria-busy])'),null,{timeout:120000})
  await page.addStyleTag({content:bare})
  return page
}
// A place to walk through, seen from one stop of its tour, without words and buttons.
const enter=async (browser,hash,stop)=>{
  const page=await browser.newPage({viewport:size,deviceScaleFactor:1.6,locale:'en-GB',reducedMotion:'reduce'})
  await page.goto(home+hash,{timeout:120000})
  await page.waitForFunction(()=>document.querySelector('#walks')?.walking,null,{timeout:240000})
  await page.addStyleTag({content:'.walkPage>:not(.walkView),#walks>header,#walks button,.walkStick{display:none!important}'})
  await page.evaluate(i=>document.querySelector('#walks').walking.walk.jump(i),stop-1)
  await page.waitForTimeout(3000)
  return page
}
// Until the camera rests and everything is drawn.
const settle=async page=>{
  for(let last,same=0;same<2;){
    const now=JSON.stringify(await page.evaluate(()=>window.shotCamera()))
    same=now===last?same+1:0;last=now
    await page.waitForTimeout(500)
  }
}
// The camera that shows the whole journey above the words at the lower edge.
function frame(line,fit){
  const points=line.flat()
  let at=geoCentroid({type:'MultiPoint',coordinates:points}),box
  for(let i=0;i<12;i++){
    const project=geoOrthographic().scale(1).translate([0,0]).rotate([-at[0],-at[1]]).clipAngle(null)
    const seen=points.map(project)
    box=[Math.min(...seen.map(p=>p[0])),Math.min(...seen.map(p=>p[1])),Math.max(...seen.map(p=>p[0])),Math.max(...seen.map(p=>p[1]))]
    const middle=project.invert([(box[0]+box[2])/2,(box[1]+box[3])/2])
    if(middle.some(Number.isNaN))break
    at=middle
  }
  const far=Math.max(...points.map(p=>{const [a,b,c,d]=[...p,...at].map(v=>v*Math.PI/180);return Math.acos(Math.min(1,Math.sin(b)*Math.sin(d)+Math.cos(b)*Math.cos(d)*Math.cos(a-c)))}))
  // Around the world only the flat map shows all of it.
  if(far>1.3)return {lon:0,lat:4,zoom:1.42,flat:true,plain:false}
  const scale=Math.min(size.width*.62/(box[2]-box[0]),size.height*.62/(box[3]-box[1]),fit*45)
  const down=size.height*.05/scale
  const zoom=Math.max(1.15,scale/fit)
  // The old map of the world is blurred from near.
  return {lon:at[0],lat:Math.max(-88,at[1]-down*180/Math.PI),zoom,plain:zoom>5}
}
const starter=await launch(),first=await starter.newPage()
await first.goto(home,{timeout:120000})
const lists=await first.evaluate(async()=>{
  const {areaGroups}=await import('/src/maps.js'),{journeyGroups}=await import('/src/startJourneys.js')
  return {themes:areaGroups.slice(1).flatMap(g=>g.areas.map((a,i)=>[g.maps[i],'#history?area='+a.id])),journeys:journeyGroups.flatMap(g=>g.rows).map(([id])=>[id,'#forster?route='+id])}
})
await starter.close()
for(const chart of ['spruner500','janvier1762','europe1812','sduk1844','rand1912'])lists.themes.push([chart,'#history?area=U&chart='+chart,true])
// Themes without a map of their own that would show the routes of every war.
const crowded=['steam','diesel','rockets']
// The view of each city, a button of its page.
const sights={'city-paris':'Île de la Cité','city-rome':'Forum','city-athens':'Acropolis','city-dresden':'Old town from the Elbe','city-berlin':'Palace and cathedral','city-lisbon':'Praça do Comércio from the river','city-kassel':'Friedrichsplatz','city-munich':'Marienplatz','city-flensburg':'Harbour from the east shore','city-frankfurt':'Cathedral','city-vienna':'The two great museums','city-prague':'Charles Bridge and the castle','city-weimar':'Palace, tower and library','city-jena':'Old town from the hills'}
// Rome stands in the year with most of the columns on its Forum.
const years={'city-rome':320}
lists.cities=startCities.map(([hash,id])=>[id,years[id]?`${hash}?year=${years[id]}`:hash,sights[id]])
// The stop of each tour that shows most of the place.
const stops={uboat:3,titanic:1,neuschwanstein:2,rome:1,olympia:4,colossus:2,halicarnassus:2,babylon:2,hagiasophia:2,chartres:1,petersdom:1,catalhoyuk:4,egypt:3,haithabu:3,edo:4,berlin:3,flat1960:3,ether:7}
lists.walks=walks.map(({id})=>[id,'#walks?place='+id,stops[id]||1])
lists.fleets=[['fleets','#history?area=7&years=1759-1759']]
const wanted=process.argv.slice(2),jobs=[]
for(const [folder,rows] of Object.entries(lists)){
  const city=folder==='cities',fleets=folder==='fleets',walk=folder==='walks'
  if(!city&&!fleets&&!walk)await mkdir(new URL(`../public/start/${folder}/`,import.meta.url),{recursive:true})
  for(const [id,hash,sheet] of rows){
    const file=new URL(fleets?'../public/start/fleets.avif':walk?`../public/walks/${id}-large.avif`:city?`../public/start/${id}-large.avif`:`../public/start/${folder}/${id}.avif`,import.meta.url).pathname
    if(wanted.length?wanted.includes(id):!await stat(file).catch(()=>null))jobs.push({folder,id,hash,file,sheet})
  }
}
// The card shows the middle of the picture.
const shrink=`import sys
from PIL import Image
p=Image.open(sys.argv[1]).convert('RGB')
p.save(sys.argv[2],quality=50,speed=4)
if sys.argv[3]=='small':p.crop((420,75,1180,645)).resize((160,120),Image.LANCZOS).save(sys.argv[2][:-5]+'-s.avif',quality=55,speed=4)`
const temporary=await mkdtemp(join(tmpdir(),'previews-'))
async function take(page,{folder,id,file,sheet}){
  if(folder!=='walks')await settle(page)
  if(folder==='cities'){
    await page.waitForSelector('#city3d.ready',{timeout:120000})
    await page.waitForTimeout(8000)
    await page.locator('.dockBar').getByRole('button',{name:'Places'}).click()
    await page.locator('.dockList').getByRole('button',{name:sheet,exact:true}).click()
    await page.waitForTimeout(12000)
  }else if(folder==='fleets'){
    await page.evaluate(({lon,lat,scale})=>{
      const routes=document.querySelector('#allRoutes')
      if(routes.checked)routes.click()
      // Without names, which would lie below those of the fleets.
      window.shotAlone=window.shotNameless=true
      window.shotCamera({lon,lat,zoom:scale/window.shotCamera().fit})
    },VIEW)
  }else if(folder==='themes'){
    await page.evaluate(([sheet,crowded])=>{
      const major=document.querySelector('#majorEvents'),search=document.querySelector('#historySearch')
      if(!major.checked)major.click()
      const routes=document.querySelector('#allRoutes')
      if(routes.checked===crowded)routes.click()
      // Old maps stand without events.
      if(sheet){search.value='zzzz';search.dispatchEvent(new Event('input',{bubbles:true}))}
    },[!!sheet,crowded.includes(id)])
    // The castles stand without events, so that their models can be seen.
    await page.evaluate(alone=>{window.shotAlone=alone},id==='castles')
    await settle(page)
    // A whole globe comes nearer, but for the Moon beside it.
    await page.evaluate(([larger,least])=>{const {lon,lat,zoom}=window.shotCamera();window.shotCamera({lon,lat,zoom:Math.max(zoom*larger,least)})},[sheet?1.75:id==='castles'?1.5:1.1,id==='moon'?0:1.5])
  }else if(folder==='journeys'){
    const line=await page.evaluate(async id=>{
      const {findExpedition,loadExpedition,localRoute}=await import('/src/catalogue.js')
      // Cook's voyages have a file of their own.
      const own=(await (await fetch('/forster.geojson')).json()).features.filter(f=>f.properties.journey_id===id)
      const row=!own.length&&await findExpedition(id),{line,points}=row?localRoute(row,await loadExpedition(row)):{line:own},all=[]
      const walk=c=>typeof c[0]==='number'?all.push(c.slice(0,2)):c.forEach(walk)
      for(const f of [line,points].flat(3))if(f?.geometry)walk(f.geometry.coordinates)
      return [all]
    },id)
    const {fit}=await page.evaluate(()=>window.shotCamera())
    await page.evaluate(view=>window.shotCamera(view),frame(line,fit))
  }
  if(folder!=='walks')await settle(page)
  const png=join(temporary,folder+id+'.png')
  await page.screenshot({path:png,timeout:120000})
  await run('python3',['-c',shrink,png,file,folder==='themes'||folder==='journeys'&&faceless.includes(id)?'small':''])
  await rm(png)
  console.log(folder,id,(await stat(file)).size)
}
// Four browsers at a time, because all windows of one share a single process for drawing. A window goes from map to map, but old maps and flat ones leave it changed.
const queue=[...jobs]
await Promise.all([1,2,3,4].map(async()=>{
  const browser=await launch()
  let page,kind
  for(let job;job=queue.shift();){
    try{
      if(page&&kind===job.folder&&!job.sheet){
        await page.evaluate(hash=>{location.hash=hash},job.hash)
        await page.waitForTimeout(1500)
      }else{
        await page?.close()
        page=await (job.folder==='walks'?enter(browser,job.hash,job.sheet):open(browser,job.hash));kind=job.folder
      }
      await take(page,job)
    }catch(e){
      console.error(job.id,e.message)
      await page?.close();page=null
    }
  }
  await browser.close()
}))
await rm(temporary,{recursive:true})
await server.close()
