// The pictures of the tables in the halls of #battlefields: public/battles/tables/ID.webp, cut out, and src/battleMuseum/stills.json with their sizes.
//   npm install --no-save playwright && npx playwright install chromium
//   node scripts/battle_stills.mjs             draws all, or only those named, such as salamis
// Each comes a second time for the start page, 1200 pixels wide, in public/battles/tables/large. --large draws only these.
import {createRequire} from 'node:module'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createServer} from 'vite'
import {battles} from '../src/battles/index.js'
let load=createRequire(import.meta.url)
try{load.resolve('playwright')}catch{load=createRequire('/')}
const {chromium}=load('playwright')

const onlyLarge=process.argv.includes('--large'),named=process.argv.slice(2).filter(a=>a!=='--large'),todo=battles.map(b=>b.id).filter(id=>!named.length||named.includes(id)),folder=new URL('../public/battles/tables/',import.meta.url),index=new URL('../src/battleMuseum/stills.json',import.meta.url)
await mkdir(new URL('large/',folder),{recursive:true})
const sizes=await readFile(index,'utf8').then(JSON.parse).catch(()=>({}))
const server=await createServer({server:{port:5398},logLevel:'error',optimizeDeps:{include:['three']}});await server.listen()
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
async function worker(){
  const page=await browser.newPage()
  page.on('pageerror',e=>console.error(e.message))
  await page.route('**/blank.html',r=>r.fulfill({contentType:'text/html',body:'<body style="margin:0"><div id="host" style="width:1300px;height:900px"></div></body>'}))
  await page.goto(server.resolvedUrls.local[0]+'blank.html')
  for(let id;id=todo.shift();){
    const {url,w,h,large}=await page.evaluate(async id=>{
      const [{diorama},{artStage}]=await Promise.all([import('/src/battleMuseum/diorama.js'),import('/src/artStage.js')]),W=1300,H=900,model=await diorama(id)
      // Seen from the front, so that they stand level on the plinths.
      model.look=[0,33,1]
      const stage=artStage(document.querySelector('#host'),model,{still:true})
      stage.paint()
      const all=Object.assign(document.createElement('canvas'),{width:W,height:H}),c=all.getContext('2d',{willReadFrequently:true})
      c.drawImage(stage.canvas,0,0,W,H);stage.dispose()
      const {data}=c.getImageData(0,0,W,H);let x0=W,x1=0,y0=H,y1=0
      for(let i=3,p=0;i<data.length;i+=4,p++)if(data[i]>60){const x=p%W,y=p/W|0;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
      const w=x1-x0+1,h=y1-y0+1
      const cut=(wide,quality)=>{
        const k=Math.min(1,wide/w),cut=Object.assign(document.createElement('canvas'),{width:Math.round(w*k),height:Math.round(h*k)}),d=cut.getContext('2d')
        d.imageSmoothingQuality='high';d.drawImage(all,x0,y0,w,h,0,0,cut.width,cut.height)
        return {url:cut.toDataURL('image/webp',quality),w:cut.width,h:cut.height}
      }
      return {...cut(640,.8),large:cut(1200,.72).url}
    },id)
    const save=(name,url)=>writeFile(new URL(name+'.webp',folder),Buffer.from(url.split(',')[1],'base64'))
    await save('large/'+id,large)
    if(onlyLarge)continue
    sizes[id]=[w,h]
    await save(id,url)
  }
}
await Promise.all([worker(),worker(),worker()])
await writeFile(index,JSON.stringify(Object.fromEntries(battles.filter(b=>sizes[b.id]).map(b=>[b.id,sizes[b.id]])))+'\n')
await browser.close();await server.close()
