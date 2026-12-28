// Pictures of the castles in 3D: node scripts/castle-pictures.mjs [krak ...] [--small] [--views] [--tables] [--parts]
// Writes public/start/castle-<id>.webp (a view for the start page and the lists), public/castles/<id>.webp (the small
// castle on the map, on a clear ground; --small makes only this one, --views only the first) and public/castles/tables/<id>.webp (the castle on its table in
// the museum, see scripts/castleTable/table.js; --tables makes only this one). --parts draws only the parts of a castle that the
// first hall of the museum explains, public/castles/parts/<part>.webp. Needs the development packages and Playwright with Chromium.
import {mkdir,writeFile} from 'node:fs/promises'
import {createRequire} from 'node:module'
import {fileURLToPath} from 'node:url'
import {createServer} from 'vite'
import {castles3d} from '../src/castles/index.js'
import {parts} from '../src/castles/halls.js'

let load=createRequire(import.meta.url)
try{load.resolve('playwright')}catch{load=createRequire('/')}
const {chromium}=load('playwright'),[small,views,tables,onlyParts]=['--small','--views','--tables','--parts'].map(flag=>process.argv.includes(flag)),root=fileURLToPath(new URL('..',import.meta.url)),wanted=process.argv.slice(2).filter(a=>!a.startsWith('--'))
const page_='<!doctype html><meta charset="utf-8"><style>body{margin:0}#stage{position:relative;width:100vw;height:100vh}canvas{width:100%;height:100%}</style><div id="stage"></div>'
const server=await createServer({root,logLevel:'error',server:{port:0},plugins:[{name:'blank',configureServer:s=>{s.middlewares.use('/blank-castle',(_,res)=>{res.setHeader('content-type','text/html');res.end(page_)})}}]})
await server.listen()
const base=server.resolvedUrls.local[0],browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
const chosen=castles3d.filter(c=>!wanted.length||wanted.includes(c.id)),save=(file,url)=>writeFile(new URL('../'+file,import.meta.url),Buffer.from(url.split(',')[1],'base64')).then(()=>console.log(file))
await mkdir(new URL('../public/castles/tables/',import.meta.url),{recursive:true});await mkdir(new URL('../public/castles/parts/',import.meta.url),{recursive:true})
/** A castle that is a whole region has its land and its palaces in it only after join, see src/castles/regionView.js. */
const whole="window.whole=async(stage,castle,buffer)=>{if(!castle.region||castle.survey)return;const {loadRegion,settle}=await import('/src/castles/regionView.js');stage.join(await loadRegion(castle,buffer),settle)}"
/** Runs draw, a function in the page, for each job on four pages at once. */
async function each(jobs,draw){
  const todo=[...jobs]
  await Promise.all([1,2,3,4].map(async()=>{
    const page=await browser.newPage({viewport:{width:640,height:440},deviceScaleFactor:1})
    page.on('pageerror',e=>console.error(e.message));await page.addInitScript(whole)
    await page.goto(base+'blank-castle')
    for(let job;job=todo.shift();)await save(job.file,await page.evaluate(draw,job))
    await page.close()
  }))
}
if(!small&&!views&&!onlyParts)await each(chosen.map(({id})=>({id,file:`public/castles/tables/${id}.webp`})),async({id})=>{
  const [{castleStage},{castles3d},{setTable}]=await Promise.all([import('/src/castles/view.js'),import('/src/castles/index.js'),import('/scripts/castleTable/table.js')]),castle=await castles3d.find(c=>c.id===id).load()
  const buffer=await (await fetch(`/castles/${id}.dem`)).arrayBuffer(),stage=castleStage(document.querySelector('#stage'),castle,buffer,{small:!castle.region}),S=1300
  await window.whole(stage,castle,buffer)
  stage.show(false)
  const all=Object.assign(document.createElement('canvas'),{width:S,height:S}),c=all.getContext('2d',{willReadFrequently:true}),draw=setTable(stage,S,S);let x0,x1,y0,y1
  // A castle high on a rock needs more room above.
  for(const away of [1,1.35,1.8]){
    draw(away);c.clearRect(0,0,S,S);c.drawImage(stage.canvas,0,0);const {data}=c.getImageData(0,0,S,S);[x0,x1,y0,y1]=[S,0,S,0]
    for(let i=3,p=0;i<data.length;i+=4,p++)if(data[i]>60){const x=p%S,y=p/S|0;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
    if(y0)break
  }
  stage.dispose()
  // All pictures have one size, so that the halls keep their place while they load. The table stands at the foot.
  const w=x1-x0+1,h=y1-y0+1,k=Math.min(640/w,600/h),out=Object.assign(document.createElement('canvas'),{width:640,height:600}),d=out.getContext('2d')
  d.imageSmoothingQuality='high';d.drawImage(all,x0,y0,w,h,(640-w*k)/2,600-h*k,w*k,h*k)
  return out.toDataURL('image/webp',.8)
})
if(onlyParts)await each(parts.filter(p=>!wanted.length||wanted.includes(p.id)).map(({id,castle,sight})=>({id:castle.id,part:{id,sight},file:`public/castles/parts/${id}.webp`})),async({id,part})=>{
  const [{castleStage},{castles3d},{placeOf},{drawPart}]=await Promise.all([import('/src/castles/view.js'),import('/src/castles/index.js'),import('/src/castles/halls.js'),import('/scripts/castleTable/part.js')]),castle=await castles3d.find(c=>c.id===id).load(),{cut,...view}=placeOf(castle,part)
  const stage=castleStage(document.querySelector('#stage'),castle,await (await fetch(`/castles/${id}.dem`)).arrayBuffer())
  stage.show(false);if(view[5])stage.setYear(view[5]);if(cut)stage.setCut([cut[1],cut[2]])
  const out=drawPart(stage,part.id,cut&&[cut[1],cut[2]]);stage.dispose()
  return out.toDataURL('image/webp',.82)
})
if(!tables&&!onlyParts)for(const {id} of chosen){
  for(const [file,width,height,bare] of [[`public/start/castle-${id}.webp`,960,600,false],[`public/castles/${id}.webp`,960,720,true]].slice(small?1:0,views?1:2)){
    const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1})
    page.on('pageerror',e=>console.error(e.message));await page.addInitScript(whole)
    await page.goto(base+'blank-castle')
    const url=await page.evaluate(async([id,bare])=>{
      const [{castleStage},{castles3d}]=await Promise.all([import('/src/castles/view.js'),import('/src/castles/index.js')]),castle=await castles3d.find(c=>c.id===id).load(),far=bare?null:await (await import('/src/castles/beyond.js')).beyond(castle)
      Object.defineProperty(window,'devicePixelRatio',{value:2})
      const buffer=await (await fetch(`/castles/${id}.dem`)).arrayBuffer(),stage=castleStage(document.querySelector('#stage'),castle,buffer,{beyond:far})
      if(!bare)await window.whole(stage,castle,buffer)
      stage.show(false);if(bare&&castle.mini.year)stage.setYear(castle.mini.year);stage.look(bare?castle.mini.view:castle.cover||castle.home,true)
      bare?stage.bare(castle.mini.foot,castle.mini.loose):stage.paint()
      // Drawn at double size and made smaller, for smooth edges. The small castle is cut to its outline and gets a dark rim.
      const out=Object.assign(document.createElement('canvas'),{width:innerWidth,height:innerHeight}),c=out.getContext('2d'),all=stage.canvas;c.imageSmoothingQuality='high'
      // Under 120 KB, also where thousands of trees are in the picture.
      if(!bare){c.drawImage(all,0,0,innerWidth,innerHeight);let url,q=.8;do{url=out.toDataURL('image/webp',q);q-=.06}while(url.length>156e3&&q>.4);return url}
      const whole=Object.assign(document.createElement('canvas'),{width:all.width,height:all.height}),w=whole.getContext('2d');w.drawImage(all,0,0)
      const picture=w.getImageData(0,0,all.width,all.height),data=picture.data,box=[1e9,1e9,0,0],piece=new Int32Array(all.width*all.height),sizes=[0]
      // Sheds and houses that stand apart are left out: only pieces near the size of the largest one stay.
      for(let i=0;i<piece.length;i++)if(!piece[i]&&data[i*4+3]>60){
        const stack=[i];piece[i]=sizes.length;let n=0
        while(stack.length){const j=stack.pop(),x=j%all.width;n++;for(const q of [x&&j-1,x<all.width-1&&j+1,j-all.width,j+all.width])if(q>0&&q<piece.length&&!piece[q]&&data[q*4+3]>60){piece[q]=sizes.length;stack.push(q)}}
        sizes.push(n)
      }
      const least=Math.max(...sizes)*.4
      for(let i=0;i<piece.length;i++)if(sizes[piece[i]]<least)data[i*4+3]=0
      w.putImageData(picture,0,0)
      for(let y=0;y<all.height;y++)for(let x=0;x<all.width;x++)if(data[(y*all.width+x)*4+3]>60){box[0]=Math.min(box[0],x);box[1]=Math.min(box[1],y);box[2]=Math.max(box[2],x);box[3]=Math.max(box[3],y)}
      const wide=box[2]-box[0],high=box[3]-box[1];out.width=200;out.height=Math.round(196*high/wide)+4
      c.imageSmoothingQuality='high';c.shadowColor='#3a2a18';c.shadowBlur=3
      c.drawImage(whole,box[0],box[1],wide,high,2,2,196,196*high/wide)
      return out.toDataURL('image/webp',.88)
    },[id,bare])
    await save(file,url)
    await page.close()
  }
}
await browser.close();await server.close()
