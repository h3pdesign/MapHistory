// Makes the short films of the opening scene on the start page, public/start/scenes/NAME.mp4, with NAME.webp, their first picture.
// The camera moves slowly through a place of src/walks/index.js and back, so that the film runs without end: 1600 x 900, 13 seconds.
//   npm install --no-save playwright && npx playwright install chromium
//   node scripts/start-films.mjs NAME ...
// Needs ffmpeg with libx264. Without a graphics card one film takes about ten minutes.
import {execFile} from 'node:child_process'
import {mkdir,mkdtemp,rm,writeFile} from 'node:fs/promises'
import {createRequire} from 'node:module'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {promisify} from 'node:util'
import {createServer} from 'vite'

const {chromium}=createRequire(import.meta.url)('playwright'),run=promisify(execFile)
// The stop of the tour where the camera stands, how far it moves in metres to the right, up and ahead, and how far it is turned first.
const moves={pharos:[1,7,1,10,.36],babylon:[2,2,1.2,3,.2],hagiasophia:[2,1,.8,4,.1],neuschwanstein:[2,.8,.4,2.4,.14],olympia:[4,.5,.8,2,.18]}
const FRAMES=160,RATE=24
const server=await createServer({server:{port:4197,hmr:false,watch:null},logLevel:'error'})
await server.listen()
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
const film=async id=>{
  const [stop,right,up,ahead,yaw]=moves[id],folder=await mkdtemp(join(tmpdir(),'film-'))
  const page=await browser.newPage({viewport:{width:1600,height:900},locale:'en-GB',reducedMotion:'reduce'})
  await page.goto(server.resolvedUrls.local[0]+'#walks?place='+id,{timeout:240000})
  await page.waitForFunction(()=>document.querySelector('#walks')?.walking,null,{timeout:400000})
  await page.evaluate(at=>document.querySelector('#walks').walking.walk.jump(at),stop-1)
  await page.waitForTimeout(4000)
  // From here on only this script draws.
  await page.evaluate(yaw=>{
    const {camera}=document.querySelector('#walks').walking
    window.requestAnimationFrame=()=>0
    camera.updateMatrixWorld()
    const e=camera.matrixWorld.elements,ahead=[-e[8],-e[9],-e[10]],length=Math.hypot(ahead[0],ahead[2])
    window.shot={from:camera.position.toArray(),ahead,right:[-ahead[2]/length,0,ahead[0]/length]}
    camera.rotateOnWorldAxis(new camera.position.constructor(0,1,0),yaw)
  },yaw)
  for(let i=0;i<FRAMES;i++){
    const url=await page.evaluate(([part,right,up,ahead])=>{
      const {camera,outer,renderer,scene}=document.querySelector('#walks').walking,{shot}=window
      camera.position.set(...shot.from.map((v,k)=>v+part*(right*shot.right[k]+up*(k===1)+ahead*shot.ahead[k])))
      camera.updateMatrixWorld()
      if(outer?.outside(camera.position))outer.draw(camera);else renderer.render(scene,camera)
      return renderer.domElement.toDataURL('image/jpeg',.95)
    },[(1-Math.cos(Math.PI*i/(FRAMES-1)))/2,right,up,ahead])
    await writeFile(join(folder,String(i).padStart(3,'0')+'.jpg'),Buffer.from(url.split(',')[1],'base64'))
  }
  await page.close()
  const to='public/start/scenes/'+id,frames=['-y','-loglevel','error','-framerate',RATE,'-i',join(folder,'%03d.jpg')].map(String)
  await run('ffmpeg',[...frames,'-filter_complex',`[0]split[a][b];[b]reverse,trim=start_frame=1:end_frame=${FRAMES-1},setpts=PTS-STARTPTS[c];[a][c]concat,format=yuv420p`,
    '-c:v','libx264','-preset','veryslow','-crf','27','-maxrate','1500k','-bufsize','3000k','-movflags','+faststart','-an',to+'.mp4'])
  await run('ffmpeg',['-y','-loglevel','error','-i',join(folder,'000.jpg'),'-quality','80',to+'.webp'])
  await rm(folder,{recursive:true})
  console.log(to)
}
await mkdir('public/start/scenes',{recursive:true})
// Two at a time.
const wanted=process.argv.slice(2).length?process.argv.slice(2):Object.keys(moves)
await Promise.all([0,1].map(async()=>{for(let id;id=wanted.shift();)await film(id)}))
await browser.close()
await server.close()
