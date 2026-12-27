// Draws the painters at work for the start page: each studio with the picture half done and finished.
//   npx vite --port 5199   then   node scripts/ateliers/covers.mjs http://localhost:5199 [ID ...]        needs Playwright
// Writes public/start/atelier-ID-1.webp and -2.webp, 1000 x 500 pixels.
import {writeFile} from 'node:fs/promises'
import {createRequire} from 'node:module'
import {ateliers} from '../../src/ateliers/index.js'
const {chromium}=createRequire(import.meta.url)('playwright')

// The middle and width of the view where the usual one would cut off a head.
const views={
  ...Object.fromEntries(['anguissola-the-chess-game','artemisia-self-portrait-as-the-allegory-of-painting','bruegel-the-tower-of-babel','raphael-sistine-madonna','ingres-napoleon-i-on-his-imperial-throne','vigee-marie-antoinette-with-a-rose','zurbaran-agnus-dei','david-napoleon-crossing-the-alps','holbein-hermann-von-wedigh','holbein-edward-vi-as-a-child','cranach-martin-luther','arcimboldo-rudolf-ii-as-vertumnus','liotard-the-chocolate-girl'].map(id=>[id,room=>[room[0],0,room[2]]])),
  'courbet-a-burial-at-ornans':()=>[660,380,315]
}
const [address,...ids]=process.argv.slice(2),todo=ids.length?ids:Object.keys(ateliers)
const browser=await chromium.launch()
await Promise.all([1,2,3,4].map(async()=>{
  for(let id;id=todo.shift();){
    const page=await browser.newPage({viewport:{width:1400,height:900}})
    await page.goto(address+'/site.webmanifest')
    const view=await page.evaluate(async id=>(await (await import('/src/ateliers/index.js')).ateliers[id]()).scene.room,id)
    const pictures=await page.evaluate(async([id,view])=>{
      const {ateliers}=await import('/src/ateliers/index.js'),{createPainting}=await import('/src/painting.js'),{createStudio}=await import('/src/studio.js')
      const data=await ateliers[id](),steps=[Math.floor(data.steps.length*.45),data.steps.length-1],width=1000,height=500
      if(!data.scene.quad){
        // Vermeer's studio is drawn by the section itself.
        const {createAtelier}=await import('/src/atelier.js'),atelier=createAtelier(data,()=>{})
        document.body.append(atelier);await atelier.start();atelier.stop=()=>{}
        const stage=atelier.querySelector('.easel canvas');stage.style.cssText=`position:fixed;left:0;top:0;width:${width}px;height:${height}px`
        return steps.map(step=>{data.steps[step].view=[data.scene.size[0]/2,data.scene.size[1]*.42,data.scene.size[0]];atelier.show(step,1);return stage.toDataURL('image/webp',.6)})
      }
      const load=async src=>{const i=new Image();i.src=src;await i.decode();return i}
      const [work,room,front,parts]=await Promise.all(['/art/works/'+data.work+'.webp',...['room.webp','front.webp','parts.png'].map(name=>'/'+data.folder+name)].map(load))
      const images={work,room,front,parts},painting=createPainting(data,images,900),scene={...data.scene,room:view}
      return steps.map(step=>{
        painting.to(step,1)
        const canvas=Object.assign(document.createElement('canvas'),{width,height}),studio=createStudio(scene,images,painting)
        studio.draw(canvas.getContext('2d'),width,height,1,'room',1,null,0,true);studio.end()
        return canvas.toDataURL('image/webp',.6)
      })
    },[id,views[id]&&view?views[id](view):view])
    for(const [i,picture] of pictures.entries())await writeFile(new URL(`../../public/start/atelier-${id}-${i+1}.webp`,import.meta.url),Buffer.from(picture.split(',')[1],'base64'))
    await page.close()
  }
}))
await browser.close()
