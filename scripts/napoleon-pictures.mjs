// Pictures of the 3D objects of the Napoleon museum in public/napoleon/museum/objects, for its halls.
//   npm install --no-save playwright && npx playwright install chromium
//   node scripts/napoleon-pictures.mjs      draws all, or only those named, such as hat
import {createRequire} from 'node:module'
import {mkdir,writeFile} from 'node:fs/promises'
import {createServer} from 'vite'
import {objects} from '../src/napoleonMuseum/objects.js'
let load=createRequire(import.meta.url)
try{load.resolve('playwright')}catch{load=createRequire('/')}
const {chromium}=load('playwright')
const out=new URL('../public/napoleon/museum/objects/',import.meta.url),named=process.argv.slice(2)
await mkdir(out,{recursive:true})
const server=await createServer({server:{port:5397},logLevel:'error',optimizeDeps:{include:['three']}});await server.listen()
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),page=await browser.newPage()
page.on('pageerror',e=>console.error(e.message))
await page.route('**/blank.html',r=>r.fulfill({contentType:'text/html',body:'<body style="margin:0"><div id="host" style="width:1500px;height:1500px"></div></body>'}))
await page.goto(server.resolvedUrls.local[0]+'blank.html')
for(const {id} of objects)if(!named.length||named.includes(id)){
  const [data,...size]=await page.evaluate(async id=>{
    const {planeStage}=await import('/src/planeStage.js'),{buildObject}=await import('/src/napoleonMuseum/models.js'),model=await buildObject(id)
    if(model.state.at){model.state.at.splice(0,3,Math.PI/4,-Math.PI/2,Math.PI/2);model.pose(0)}
    const stage=planeStage(document.querySelector('#host'),model,{still:true})
    stage.view(...model.look)
    // Cut out along its edges and made smaller, so that lines stay fine.
    const W=stage.canvas.width,H=stage.canvas.height,flat=Object.assign(document.createElement('canvas'),{width:W,height:H}),f=flat.getContext('2d',{willReadFrequently:true});f.drawImage(stage.canvas,0,0);stage.dispose()
    const whole=f.getImageData(0,0,W,H),{data}=whole;let l=W,r=0,t=H,b=0
    for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2)if(data[(y*W+x)*4+3]>115){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)}
    // Without the soft shadow around the stand, which the crop would cut
    for(let i=3;i<data.length;i+=4)if(data[i]<115)data[i]=0
    f.putImageData(whole,0,0)
    const w=r-l+2,h=b-t+2,s=Math.min(1,620/Math.max(w,h)),small=Object.assign(document.createElement('canvas'),{width:Math.round(w*s),height:Math.round(h*s)}),c=small.getContext('2d')
    c.imageSmoothingQuality='high';c.drawImage(flat,l,t,w,h,0,0,small.width,small.height)
    return [small.toDataURL('image/webp',.84),small.width,small.height]
  },id)
  await writeFile(new URL(id+'.webp',out),Buffer.from(data.split(',')[1],'base64'));console.log(id,size.join(' x '))
}
await browser.close();await server.close()
