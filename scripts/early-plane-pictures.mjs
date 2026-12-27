// Pictures of the aircraft models of src/earlyPlaneForms.js, those of src/warPlaneForms.js and the airliners of src/planes in public/aviation/planes, one for each.
//   npm install --no-save playwright && npx playwright install chromium
//   node scripts/early-plane-pictures.mjs         draws all, or only those named
//   node scripts/early-plane-pictures.mjs cover   draws public/start/aviation.webp, many of them at one scale
import {createRequire} from 'node:module'
import {mkdir,writeFile} from 'node:fs/promises'
import {createServer} from 'vite'
import {earlyPlaneForms} from '../src/earlyPlaneForms.js'
import {warPlaneForms} from '../src/warPlaneForms.js'
import {liners} from '../src/planes/index.js'
let load=createRequire(import.meta.url)
try{load.resolve('playwright')}catch{load=createRequire('/')}
const {chromium}=load('playwright')
const folder=new URL('../public/aviation/planes/',import.meta.url),named=process.argv.slice(2),cover=named[0]==='cover',left=Object.keys({...earlyPlaneForms,...warPlaneForms,...liners}).filter(id=>!named.length||named.includes(id)),total=cover?1:left.length
await mkdir(folder,{recursive:true})
const server=await createServer({server:{port:5399},logLevel:'error',optimizeDeps:{include:['three']}});await server.listen()
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
async function worker(){
  const page=await browser.newPage()
  page.on('pageerror',e=>console.error(e.message))
  await page.route('**/blank.html',r=>r.fulfill({contentType:'text/html',body:'<body style="margin:0"><div id="host" style="width:1584px;height:1056px"></div></body>'}))
  await page.goto(server.resolvedUrls.local[0]+'blank.html')
  for(let id;id=left.pop();){
    const picture=await page.evaluate(async id=>{
      const {planeStage}=await import('/src/planeStage.js'),{buildEarlyPlane}=await import('/src/earlyPlaneModel.js')
      const stage=planeStage(document.querySelector('#host'),buildEarlyPlane(id),{still:true})
      stage.view(36,17,.95)
      // Drawn three times as large and made smaller, so that wires and struts stay fine.
      const small=Object.assign(document.createElement('canvas'),{width:528,height:352}),c=small.getContext('2d')
      c.imageSmoothingQuality='high';c.drawImage(stage.canvas,0,0,528,352);stage.dispose()
      return small.toDataURL('image/webp',.8)
    },id)
    await writeFile(new URL(id+'.webp',folder),Buffer.from(picture.split(',')[1],'base64'))
  }
}
// Places on the cover: aircraft, metres to the right, up and towards the viewer.
const formation=[['b314',21,9,-24],['dox',-21,1,-6],['hp42',29,-9,4],['ju52',-29,-14,12],['dc3',2,-13,10],['f7',4,17,-30],['empire',-34,18,-40],['f13',-9,-5,26],['bleriot',15,-13.5,30],['wright',8,-2.5,30],['spirit',-2,6.5,28],['lilienthal',35,8,30]]
async function group(){
  const page=await browser.newPage()
  page.on('pageerror',e=>console.error(e.message))
  await page.route('**/blank.html',r=>r.fulfill({contentType:'text/html',body:'<body></body>'}))
  await page.goto(server.resolvedUrls.local[0]+'blank.html')
  const picture=await page.evaluate(async formation=>{
    const T=await import('/@id/three'),{RoomEnvironment}=await import('/@id/three/addons/environments/RoomEnvironment.js'),{buildEarlyPlane}=await import('/src/earlyPlaneModel.js')
    const w=2000,h=1000,renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});renderer.setSize(w,h,false)
    renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12
    const scene=new T.Scene(),maker=new T.PMREMGenerator(renderer);scene.environment=maker.fromScene(new RoomEnvironment(),.03).texture;scene.environmentIntensity=.62
    const sun=new T.DirectionalLight('#fff2dc',2.6);sun.position.set(30,60,40);scene.add(sun,new T.HemisphereLight('#dbe9f4','#6b5d49',.55))
    for(const [id,x,y,z] of formation){const {group}=buildEarlyPlane(id);group.position.set(x,y,z);group.rotation.set(.1,-.62,.06,'YXZ');group.traverse(o=>{if(o.geometry?.type==='CylinderGeometry'&&o.material.color.getHexString()==='c9a24a')o.visible=false});scene.add(group)}
    const camera=new T.PerspectiveCamera(8.3,w/h,10,900);camera.position.set(0,30,330);camera.lookAt(0,1,0);renderer.render(scene,camera)
    const small=Object.assign(document.createElement('canvas'),{width:1000,height:500}),c=small.getContext('2d'),sky=c.createLinearGradient(0,0,0,500)
    sky.addColorStop(0,'#8fb6c6');sky.addColorStop(.62,'#d3e2e2');sky.addColorStop(1,'#efe6d2');c.fillStyle=sky;c.fillRect(0,0,1000,500)
    c.imageSmoothingQuality='high';c.drawImage(renderer.domElement,0,0,1000,500)
    return small.toDataURL('image/webp',.82)
  },formation)
  await writeFile(new URL('../public/start/aviation.webp',import.meta.url),Buffer.from(picture.split(',')[1],'base64'))
}
await Promise.all(cover?[group()]:[worker(),worker(),worker()])
await browser.close();await server.close()
console.log(total,cover?'cover':'aircraft')
