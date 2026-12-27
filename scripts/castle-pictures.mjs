// Pictures of the castles in 3D: node scripts/castle-pictures.mjs [krak ...] [--small]
// Writes public/start/castle-<id>.webp (a view for the start page and the lists) and public/castles/<id>.webp (the small
// castle on the map, on a clear ground; --small makes only this one). Needs the development packages and Playwright with Chromium.
import {writeFile} from 'node:fs/promises'
import {createRequire} from 'node:module'
import {fileURLToPath} from 'node:url'
import {createServer} from 'vite'
import {castles3d} from '../src/castles/index.js'

let load=createRequire(import.meta.url)
try{load.resolve('playwright')}catch{load=createRequire('/')}
const {chromium}=load('playwright'),small=process.argv.includes('--small'),root=fileURLToPath(new URL('..',import.meta.url)),wanted=process.argv.slice(2).filter(a=>a!=='--small')
const page_='<!doctype html><meta charset="utf-8"><style>body{margin:0}#stage{position:relative;width:100vw;height:100vh}canvas{width:100%;height:100%}</style><div id="stage"></div>'
const server=await createServer({root,logLevel:'error',server:{port:0},plugins:[{name:'blank',configureServer:s=>{s.middlewares.use('/blank-castle',(_,res)=>{res.setHeader('content-type','text/html');res.end(page_)})}}]})
await server.listen()
const base=server.resolvedUrls.local[0],browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
for(const {id} of castles3d.filter(c=>!wanted.length||wanted.includes(c.id))){
  for(const [file,width,height,bare] of [[`public/start/castle-${id}.webp`,960,600,false],[`public/castles/${id}.webp`,960,720,true]].slice(small?1:0)){
    const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1})
    page.on('pageerror',e=>console.error(e.message))
    await page.goto(base+'blank-castle')
    const url=await page.evaluate(async([id,bare])=>{
      const [{castleStage},{castles3d}]=await Promise.all([import('/src/castles/view.js'),import('/src/castles/index.js')]),castle=await castles3d.find(c=>c.id===id).load()
      Object.defineProperty(window,'devicePixelRatio',{value:2})
      const stage=castleStage(document.querySelector('#stage'),castle,await (await fetch(`/castles/${id}.dem`)).arrayBuffer())
      stage.show(false);stage.look(bare?castle.mini.view:castle.cover||castle.home,true)
      bare?stage.bare(castle.mini.foot):stage.paint()
      // Drawn at double size and made smaller, for smooth edges. The small castle is cut to its outline and gets a dark rim.
      const out=Object.assign(document.createElement('canvas'),{width:innerWidth,height:innerHeight}),c=out.getContext('2d'),all=stage.canvas;c.imageSmoothingQuality='high'
      if(!bare){c.drawImage(all,0,0,innerWidth,innerHeight);return out.toDataURL('image/webp',.8)}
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
    await writeFile(new URL('../'+file,import.meta.url),Buffer.from(url.split(',')[1],'base64'));console.log(file)
    await page.close()
  }
}
await browser.close();await server.close()
