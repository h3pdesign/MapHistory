// Pictures of the aircraft models of src/planeForms.js in public/bombing/planes: NAME.webp for the wall and NAME-top.webp for the map.
//   npm install --no-save playwright && npx playwright install chromium
//   node scripts/plane-pictures.mjs         draws all, or only those named
import {createRequire} from 'node:module'
import {mkdir,writeFile} from 'node:fs/promises'
import {createServer} from 'vite'
import {planeForms} from '../src/planeForms.js'
let load=createRequire(import.meta.url)
try{load.resolve('playwright')}catch{load=createRequire('/')}
const {chromium}=load('playwright')
const folder=new URL('../public/bombing/planes/',import.meta.url),named=process.argv.slice(2),left=Object.keys(planeForms).filter(id=>!named.length||named.includes(id)),total=left.length
await mkdir(folder,{recursive:true})
const server=await createServer({server:{port:5398},logLevel:'error',optimizeDeps:{include:['three']}});await server.listen()
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
async function worker(){
  const page=await browser.newPage()
  page.on('pageerror',e=>console.error(e.message))
  await page.route('**/blank.html',r=>r.fulfill({contentType:'text/html',body:'<body style="margin:0"><div id="host"></div></body>'}))
  await page.goto(server.resolvedUrls.local[0]+'blank.html')
  for(let id;id=left.pop();){
    const both=await page.evaluate(async id=>{
      const {planeStage}=await import('/src/planeStage.js'),{buildPlane}=await import('/src/planeModel.js'),host=document.querySelector('#host')
      return ['wall','top'].map(kind=>{
        const [w,h]=kind==='wall'?[528,352]:[128,128]
        // Drawn three times as large and made smaller, so that lines stay fine.
        host.style.cssText=`width:${w*3}px;height:${h*3}px`
        const stage=planeStage(host,buildPlane(id),{still:true})
        kind==='wall'?stage.view(36,17,id==='me262'?.85:.95):stage.above()
        const small=Object.assign(document.createElement('canvas'),{width:w,height:h}),c=small.getContext('2d')
        c.imageSmoothingQuality='high';c.drawImage(stage.canvas,0,0,w,h);stage.dispose()
        return small.toDataURL('image/webp',kind==='wall'?.8:.86)
      })
    },id)
    for(const [i,end] of ['','-top'].entries())await writeFile(new URL(id+end+'.webp',folder),Buffer.from(both[i].split(',')[1],'base64'))
  }
}
await Promise.all([worker(),worker(),worker()])
await browser.close();await server.close()
console.log(total,'aircraft')
