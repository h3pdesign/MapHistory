// Pictures of the airship models of src/airships.js in public/zeppelins/ships: NAME.webp for the gallery.
//   npm install --no-save playwright && npx playwright install chromium
//   node scripts/airship-pictures.mjs       draws all, or only those named
import {createRequire} from 'node:module'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createServer} from 'vite'
let load=createRequire(import.meta.url)
try{load.resolve('playwright')}catch{load=createRequire('/')}
const {chromium}=load('playwright')
const folder=new URL('../public/zeppelins/ships/',import.meta.url),named=process.argv.slice(2),{ships}=JSON.parse(await readFile(new URL('../public/zeppelins/zeppelins.json',import.meta.url)))
const left=ships.map(s=>s.id).filter(id=>!named.length||named.includes(id)),total=left.length
await mkdir(folder,{recursive:true})
const server=await createServer({server:{port:5397},logLevel:'error',optimizeDeps:{include:['three']}});await server.listen()
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
async function worker(){
  const page=await browser.newPage()
  page.on('pageerror',e=>console.error(e.message))
  await page.route('**/blank.html',r=>r.fulfill({contentType:'text/html',body:'<body style="margin:0"><div id="host"></div></body>'}))
  await page.goto(server.resolvedUrls.local[0]+'blank.html')
  for(let id;id=left.pop();){
    const picture=await page.evaluate(async id=>{
      const {planeStage}=await import('/src/planeStage.js'),{buildAirship}=await import('/src/airships.js'),host=document.querySelector('#host'),[w,h]=[528,297]
      // Drawn twice as large and made smaller, so that lines stay fine.
      host.style.cssText=`width:${w*2}px;height:${h*2}px`
      const stage=planeStage(host,buildAirship(id),{still:true})
      stage.view(32,8,1.02)
      const small=Object.assign(document.createElement('canvas'),{width:w,height:h}),c=small.getContext('2d')
      c.imageSmoothingQuality='high';c.drawImage(stage.canvas,0,0,w,h);stage.dispose()
      return small.toDataURL('image/webp',.82)
    },id)
    await writeFile(new URL(id+'.webp',folder),Buffer.from(picture.split(',')[1],'base64'))
  }
}
await Promise.all([worker(),worker(),worker()])
await browser.close();await server.close()
console.log(total,'airships')
