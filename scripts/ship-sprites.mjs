// Small pictures of the ships that sail on the maps, seen from all sides, in public/ships/sprites. src/shipSprites.js
// lists them and draws them. Each picture holds nine headings side by side, from the bow away from the viewer over the
// bow to the right to the bow towards the viewer. The other side is the same picture mirrored. Run after scripts/ships.mjs:
//   node scripts/ship-sprites.mjs          draws what is missing, --all draws every picture again
import {createRequire} from 'node:module'
import {mkdir,readdir,readFile,rm,writeFile} from 'node:fs/promises'
import {createServer} from 'vite'
import {CELL,FOOT,HEADINGS,RISE,sprites} from '../src/shipSprites.js'
let load=createRequire(import.meta.url)
try{load.resolve('playwright')}catch{load=createRequire('/')}
const {chromium}=load('playwright')
const folder=new URL('../public/ships/sprites/',import.meta.url),models=JSON.parse(await readFile(new URL('../models.json',folder),'utf8'))
await mkdir(folder,{recursive:true})
const there=new Set((await readdir(folder)).map(f=>f.replace(/\.webp$/,'')))
for(const old of there)if(!sprites[old])await rm(new URL(old+'.webp',folder))
const left=Object.entries(sprites).filter(([key])=>process.argv.includes('--all')||!there.has(key)),total=left.length
const server=await createServer({server:{port:5399},logLevel:'error',optimizeDeps:{include:['three']}});await server.listen()
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
const page=await browser.newPage()
page.on('pageerror',e=>console.error(e.message))
await page.route('**/blank.html',r=>r.fulfill({contentType:'text/html',body:'<body></body>'}))
await page.goto(server.resolvedUrls.local[0]+'blank.html')
for(const [key,model] of left){
  if(!models[model])throw Error('No model '+model+' for '+key)
  const data=await page.evaluate(async([spec,[W,H],headings,rise,down])=>{
    const {modelOfSpec}=await import('/src/shipStage.js'),{seaLight}=await import('/src/seaLight.js'),T=await import('/node_modules/three/build/three.module.js')
    // Drawn three times as large and made smaller, so that ropes stay fine.
    const fine=3,renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})
    renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;renderer.setClearColor(0,0);renderer.setSize(W*fine,H*fine)
    const scene=new T.Scene(),light=seaLight({wind:252,swell:250,sky:[[0,36,142,.18,.28,0]]}),u=light.uniforms
    light.at(0);u.uHaze.value=0;u.uTime.value=2
    const ship=modelOfSpec(spec,{scene,light,title:'',year:1760}),{length:L,box}=ship
    // The sea hides what lies below the water, without a colour of its own.
    const sea=new T.Mesh(new T.PlaneGeometry(L*9,L*9).rotateX(-Math.PI/2),new T.MeshBasicMaterial({colorWrite:false}))
    sea.renderOrder=-9;scene.add(sea)
    const shades=new T.Scene(),shadow=new T.WebGLRenderTarget(2048,2048);shadow.depthTexture=new T.DepthTexture(2048,2048)
    for(const m of ship.casters())shades.add(spec.model==='battle'&&ship.shadow?m:new T.Mesh(m.geometry,new T.MeshBasicMaterial({side:T.DoubleSide})))
    u.uShadow.value=shadow.depthTexture;u.uShadowOn.value=1
    const mid=(box.min.x+box.max.x)/2,wide=Math.max(L,box.max.x-box.min.x)*1.06/2,tall=wide*H/W
    const camera=new T.OrthographicCamera(-wide,wide,tall*2*down,-tall*2*(1-down),L*.1,L*9),sun=new T.OrthographicCamera(-1,1,1,-1,1,1),both=new T.Matrix4()
    const sheet=Object.assign(document.createElement('canvas'),{width:W*headings,height:H}),c=sheet.getContext('2d')
    c.imageSmoothingQuality='high'
    const foot=new T.Vector3(mid,0,0),centre=new T.Vector3(mid,box.max.y*.42,0),e=rise*Math.PI/180
    for(let i=0;i<headings;i++){
      const a=-Math.PI/2+i*Math.PI/(headings-1),dir=new T.Vector3(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e))
      // The light always falls from the upper left of the map.
      const s=a-.75,h=.72
      u.uSun.value.set(Math.sin(s)*Math.cos(h),Math.sin(h),Math.cos(s)*Math.cos(h))
      const r=Math.hypot(L*.62,box.max.y*.6)*1.05
      Object.assign(sun,{left:-r,right:r,top:r,bottom:-r,near:1,far:r*4})
      sun.position.copy(centre).addScaledVector(u.uSun.value,r*2);sun.lookAt(centre);sun.updateProjectionMatrix();sun.updateMatrixWorld()
      both.multiplyMatrices(sun.projectionMatrix,sun.matrixWorldInverse);ship.shadow?.(both)
      u.uShadowFrom.value.multiplyMatrices(new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),both)
      renderer.setRenderTarget(shadow);renderer.clear();renderer.render(shades,sun);renderer.setRenderTarget(null)
      camera.position.copy(foot).addScaledVector(dir,L*4);camera.lookAt(foot);camera.updateMatrixWorld()
      u.uEye.value.copy(camera.position)
      both.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);ship.update(both)
      renderer.render(scene,camera)
      c.drawImage(renderer.domElement,i*W,0,W,H)
    }
    renderer.dispose();renderer.forceContextLoss()
    return sheet.toDataURL('image/webp',.8)
  },[models[model],CELL,HEADINGS,RISE,FOOT])
  const bytes=Buffer.from(data.split(',')[1],'base64')
  await writeFile(new URL(key+'.webp',folder),bytes)
  console.log(key,Math.round(bytes.length/1024),'KB')
}
await browser.close();await server.close()
console.log(total,'pictures')
