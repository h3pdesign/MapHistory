// The pictures of the museum building, public/start/building-<view>.webp: wide and tall for the page of museums, front and upright (for phones) for the start page,
// and each wing by itself, by its id.
//   npm install --no-save playwright && npx playwright install chromium
//   node scripts/museum-building.mjs           draws all ten, or only those named. About half an hour without a graphics card.
// The building is scripts/museumBuilding/model.js, its rooms are furnished in scripts/museumBuilding/rooms.js: a new museum needs a line there.
// Two can run at a time, the second with PORT=5398. To try something: PASSES=6 WIDTH=1100 OUT=/tmp node scripts/museum-building.mjs wide
import {createRequire} from 'node:module'
import {existsSync} from 'node:fs'
import {mkdtemp,writeFile} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createServer} from 'vite'
let load=createRequire(import.meta.url)
try{load.resolve('playwright')}catch{load=createRequire('/')}
const {chromium}=load('playwright'),root=new URL('..',import.meta.url).pathname
const {wings}=await import('../src/museumWings.js'),views={wide:2200,tall:1200,front:2200,upright:1200,...Object.fromEntries(wings.map(w=>[w.id,1600]))},{PASSES=96,WIDTH,PORT=5397,OUT=join(root,'public/start'),ONLY}=process.env
const named=process.argv.slice(2),server=await createServer({root,server:{port:+PORT},cacheDir:join(tmpdir(),'museum-building-'+PORT),logLevel:'error',optimizeDeps:{include:['three',...['controls/OrbitControls','environments/RoomEnvironment','geometries/RoundedBoxGeometry'].map(name=>`three/addons/${name}.js`)]}});await server.listen()
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
const base=server.resolvedUrls.local[0]
async function open(){
  const page=await browser.newPage()
  page.on('pageerror',e=>console.error(e.message));page.on('console',m=>m.type()==='error'&&console.error(m.text()))
  await page.route('**/blank.html',r=>r.fulfill({contentType:'text/html',body:'<body style="margin:0"><div id="host" style="width:1800px;height:1200px"></div></body>'}))
  await page.goto(base+'blank.html')
  return page
}
// Pieces that only exist as models: of the museum of Napoleon, and a friar and a nun.
const habits={friar:{habit:'#6e4c31',hood:'#6e4c31',girdle:'#e6dcc4',beard:true,hair:'#5a3d26',seed:3},nun:{habit:'#e6dfd0',over:'#2f2b29',veil:'#2f2b29',wimple:'#f3efe7',hair:'#8a6a50',seed:2}}
const models={'napoleon/eagle':[66,6,1],'napoleon/hat':[70,8,1],'napoleon/star':[8,3,1],'orders/friar':[62,5,1],'orders/nun':[112,5,1]}
async function draw(name){
  const page=await open(),[kind,id]=name.split('/')
  const url=await page.evaluate(async({kind,id,habit,view})=>{
    const {planeStage}=await import('/src/planeStage.js'),host=document.querySelector('#host')
    const model=habit?(await import('/scripts/museumCovers/habits.js')).buildHabit(habit):await (await import('/src/napoleonMuseum/models.js')).buildObject(id)
    const stage=planeStage(host,model,{still:true})
    await new Promise(done=>setTimeout(done,300));stage.view(...view);await new Promise(done=>setTimeout(done,900))
    const url=stage.canvas.toDataURL();stage.dispose();return url
  },{kind,id,habit:habits[id],view:models[name]})
  await page.close()
  return url
}
const drawn=!named.length||named.some(n=>n!=='front'&&n!=='upright')?Object.fromEntries(await Promise.all(Object.keys(models).map(async name=>['#'+name,await draw(name)]))):{}
const {rooms,picturesOf}=await import('./museumBuilding/rooms.js'),files={'@world':'/science/mercators-world-map.webp','@atlas':'/regional/paris/cassini.avif'}
for(const name of Object.values(rooms).flatMap(picturesOf))files[name]='/'+name+['.webp','.avif'].find(end=>existsSync(join(root,'public',name+end)))
for(const view of named.length?named:Object.keys(views)){
  const page=await open(),start=Date.now()
  const url=await page.evaluate(async({view,width,passes,files,only,wings})=>(await import('/scripts/museumBuilding/model.js')).paint(wings.includes(view)?'wide':view,{wing:wings.includes(view)?view:undefined,width,passes,only,find:name=>files[name]||'/'+name+'.webp'}),{view,width:+(WIDTH||views[view]),passes:+PASSES,wings:wings.map(w=>w.id),files:{...files,...drawn},only:ONLY?.split(',')})
  await page.close()
  const png=join(await mkdtemp(join(tmpdir(),'museum-')),view+'.png'),out=join(OUT,`building-${view}.webp`)
  await writeFile(png,Buffer.from(url.split(',')[1],'base64'))
  execFileSync('python3',['-c','import sys;from PIL import Image;Image.open(sys.argv[1]).save(sys.argv[2],quality=int(sys.argv[3]),alpha_quality=70,method=6)',png,out,view==='wide'?'78':'80'])
  console.log(view,Math.round((Date.now()-start)/1000)+' s',out)
}
await browser.close();await server.close()
