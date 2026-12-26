// Pictures for the overview of all models (src/models.js) of what no other gallery shows: the aircraft of the sea battles from
// src/aircraft.js, the rockets and spacecraft of src/moon/craft.js and the cities in 3D. They go to public/models/NAME.webp.
//   npm install --no-save playwright && npx playwright install chromium
//   node scripts/model-pictures.mjs         draws what is missing, or only those named
import {createRequire} from 'node:module'
import {mkdir,readdir,writeFile} from 'node:fs/promises'
import {createServer} from 'vite'
import {cities,craft,navalPlanes,rockets} from '../src/modelsData.js'
let load=createRequire(import.meta.url)
try{load.resolve('playwright')}catch{load=createRequire('/')}
const {chromium}=load('playwright')
const folder=new URL('../public/models/',import.meta.url),named=process.argv.slice(2)
await mkdir(folder,{recursive:true})
const there=new Set((await readdir(folder)).map(f=>f.replace(/\.webp$/,'')))
const wanted=(kind,list)=>list.map(([id])=>[kind,id]).filter(([,id])=>named.length?named.includes(kind+'-'+id):!there.has(kind+'-'+id))
const left=[...wanted('plane',navalPlanes),...wanted('rocket',rockets),...wanted('craft',craft)],views=wanted('city',cities)
const server=await createServer({server:{port:5398},logLevel:'error',optimizeDeps:{include:['three']}});await server.listen()
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
const save=(name,data)=>writeFile(new URL(name+'.webp',folder),Buffer.from(data.split(',')[1],'base64'))
const page=await browser.newPage()
page.on('pageerror',e=>console.error(e.message))
await page.route('**/blank.html',r=>r.fulfill({contentType:'text/html',body:'<body style="margin:0"><div id="host" style="width:1296px;height:864px"></div></body>'}))
await page.goto(server.resolvedUrls.local[0]+'blank.html')
for(const [kind,id] of left)await save(kind+'-'+id,await page.evaluate(async ([kind,id])=>{
  const host=document.querySelector('#host'),small=Object.assign(document.createElement('canvas'),{width:432,height:288}),c=small.getContext('2d')
  c.imageSmoothingQuality='high'
  // Drawn three times as large and made smaller, so that lines stay fine.
  if(kind==='plane'){
    const T=await import('/node_modules/three/build/three.module.js'),{planeStage}=await import('/src/planeStage.js'),{buildPlane}=await import('/src/aircraft.js')
    const {mesh:shape}=buildPlane(id,2),paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.6,side:T.DoubleSide}),body=new T.Mesh(shape,paint),group=new T.Group()
    shape.setAttribute('color',shape.getAttribute('aColour'))
    body.castShadow=body.receiveShadow=true
    group.add(body)
    const box=new T.Box3().setFromObject(group),middle=box.getCenter(new T.Vector3())
    shape.translate(-middle.x,-middle.y,-middle.z)
    box.setFromObject(group)
    const size=box.getSize(new T.Vector3()),stage=planeStage(host,{group,props:[],length:size.x,span:size.z,belly:box.min.y*.55,box,dispose(){shape.dispose();paint.dispose()}},{still:true})
    stage.view(36,17,.95)
    c.drawImage(stage.canvas,0,0,432,288)
    stage.dispose()
  }else{
    const {sprites}=await import('/src/moon/sprites.js'),picture=sprites(864),rover=id.startsWith('rover-')
    let sheet
    while(!(sheet=picture(rover?'rover':kind,rover?id.slice(6):id)))await new Promise(done=>setTimeout(done,50))
    // The room for the flame of a rocket stays out.
    if(kind==='rocket')c.drawImage(sheet,77,0,710,710,72,0,288,288)
    else c.drawImage(sheet,72,0,288,288)
  }
  return small.toDataURL('image/webp',.8)
},[kind,id]))
for(const [,id] of views){
  // Steps from the view of the whole city towards its middle.
  const near=6
  const city=await browser.newPage({viewport:{width:1296,height:864}})
  await city.goto(server.resolvedUrls.local[0]+'#'+id+'-3d')
  await city.waitForFunction(()=>{const wait=document.querySelector('.cityWait');return wait&&(wait.hidden||!wait.textContent)},null,{timeout:240000})
  await city.addStyleTag({content:'.cityScene{position:fixed!important;inset:0!important}body *{visibility:hidden!important}.cityScene>canvas:first-child{visibility:visible!important}'})
  await city.waitForTimeout(9000)
  await city.locator('.cityScene canvas').first().focus()
  for(let i=0;i<near;i++){await city.keyboard.press('+');await city.waitForTimeout(400)}
  await city.waitForTimeout(9000)
  const shot='data:image/png;base64,'+(await city.screenshot()).toString('base64')
  await save('city-'+id,await city.evaluate(async src=>{
    const image=new Image()
    image.src=src
    await image.decode()
    const small=Object.assign(document.createElement('canvas'),{width:432,height:288}),c=small.getContext('2d')
    c.imageSmoothingQuality='high'
    c.drawImage(image,0,0,432,288)
    return small.toDataURL('image/webp',.8)
  },shot))
  await city.close()
}
await browser.close();await server.close()
console.log(left.length+views.length,'pictures')
