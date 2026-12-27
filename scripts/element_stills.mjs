// The pictures of the elements in #chemistry: public/chemistry/elements/SIGN.webp, cut out, src/chemistry/stills.json with their sizes, and
// public/chemistry/case.webp, all of them small on one sheet of 14 across for the wall of show cases.
//   npm install --no-save playwright && npx playwright install chromium
//   node scripts/element_stills.mjs            draws all, or only those named, such as Au (the sheet is always made anew)
import {createRequire} from 'node:module'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createServer} from 'vite'
import {elements} from '../src/chemistry/elements.js'
let load=createRequire(import.meta.url)
try{load.resolve('playwright')}catch{load=createRequire('/')}
const {chromium}=load('playwright')

const named=process.argv.slice(2),signs=elements.map(e=>e.sign),todo=signs.filter(s=>!named.length||named.includes(s)),folder=new URL('../public/chemistry/elements/',import.meta.url),index=new URL('../src/chemistry/stills.json',import.meta.url)
await mkdir(folder,{recursive:true})
const sizes=await readFile(index,'utf8').then(JSON.parse).catch(()=>({}))
const server=await createServer({server:{port:5398},logLevel:'error',optimizeDeps:{include:['three']}});await server.listen()
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
async function open(){
  const page=await browser.newPage()
  page.on('pageerror',e=>console.error(e.message))
  await page.route('**/blank.html',r=>r.fulfill({contentType:'text/html',body:'<body style="margin:0"><div id="host" style="width:900px;height:900px"></div></body>'}))
  await page.goto(server.resolvedUrls.local[0]+'blank.html')
  return page
}
async function worker(){
  const page=await open()
  for(let sign;sign=todo.shift();){
    const {url,w,h}=await page.evaluate(async sign=>{
      const {elementStage}=await import('/src/chemistry/elementStage.js'),W=900,H=900,stage=elementStage(document.querySelector('#host'),{sign,still:true})
      // The stage takes the size of its host a moment later.
      await new Promise(done=>setTimeout(done,150))
      stage.paint(.2)
      const all=Object.assign(document.createElement('canvas'),{width:W,height:H}),c=all.getContext('2d',{willReadFrequently:true})
      c.drawImage(stage.canvas,0,0,W,H);stage.dispose()
      const {data}=c.getImageData(0,0,W,H);let x0=W,x1=0,y0=H,y1=0
      for(let i=3,p=0;i<data.length;i+=4,p++)if(data[i]>24){const x=p%W,y=p/W|0;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
      const w=x1-x0+1,h=y1-y0+1,k=Math.min(1,Math.sqrt(110000/w/h),460/w,460/h),cut=Object.assign(document.createElement('canvas'),{width:Math.round(w*k),height:Math.round(h*k)}),d=cut.getContext('2d')
      d.imageSmoothingQuality='high';d.drawImage(all,x0,y0,w,h,0,0,cut.width,cut.height)
      return {url:cut.toDataURL('image/webp',.82),w:cut.width,h:cut.height}
    },sign)
    sizes[sign]=[w,h]
    await writeFile(new URL(sign+'.webp',folder),Buffer.from(url.split(',')[1],'base64'))
  }
}
await Promise.all([worker(),worker(),worker()])
await writeFile(index,JSON.stringify(Object.fromEntries(signs.filter(s=>sizes[s]).map(s=>[s,sizes[s]])))+'\n')
const page=await open(),sheet=await page.evaluate(async signs=>{
  const S=128,N=14,canvas=Object.assign(document.createElement('canvas'),{width:S*N,height:S*Math.ceil(signs.length/N)}),c=canvas.getContext('2d');c.imageSmoothingQuality='high'
  for(const [i,sign] of signs.entries()){
    const img=new Image;img.src='/chemistry/elements/'+sign+'.webp?'+Date.now();await img.decode()
    const k=Math.min((S-14)/img.width,(S-14)/img.height),w=img.width*k,h=img.height*k
    c.drawImage(img,i%N*S+(S-w)/2,(i/N|0)*S+S-7-h,w,h)
  }
  return canvas.toDataURL('image/webp',.8)
},signs)
await writeFile(new URL('../public/chemistry/case.webp',import.meta.url),Buffer.from(sheet.split(',')[1],'base64'))
await browser.close();await server.close()
