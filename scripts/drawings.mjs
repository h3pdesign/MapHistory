// Turn the drawings of inventions into WebP for the Apple TV app, which cannot show SVG. Run after scripts/history.py:
//   npm install --no-save playwright && npx playwright install chromium
//   node scripts/drawings.mjs
import {createRequire} from 'node:module'
import {readdir,readFile,rm,writeFile} from 'node:fs/promises'
const {chromium}=createRequire(import.meta.url)('playwright')
const folder=new URL('../public/inventions/',import.meta.url),files=await readdir(folder)
const names=files.filter(f=>f.endsWith('.svg')).map(f=>f.slice(0,-4))
// Pictures of patents, us<number>.webp, have no drawing of their own.
for(const f of files)if(f.endsWith('.webp')&&!/^us\d+\.webp$/.test(f)&&!names.includes(f.slice(0,-5)))await rm(new URL(f,folder))
const browser=await chromium.launch(),page=await browser.newPage()
for(const name of names){
  const data=await page.evaluate(async svg=>{
    const image=new Image(),canvas=Object.assign(document.createElement('canvas'),{width:640,height:400}),ctx=canvas.getContext('2d')
    image.src='data:image/svg+xml,'+encodeURIComponent(svg.replace('<svg ','<svg width="640" height="400" '))
    await image.decode()
    ctx.fillStyle='#fff'
    ctx.fillRect(0,0,640,400)
    ctx.drawImage(image,0,0)
    return canvas.toDataURL('image/webp',.75)
  },await readFile(new URL(name+'.svg',folder),'utf8'))
  await writeFile(new URL(name+'.webp',folder),Buffer.from(data.split(',')[1],'base64'))
}
await browser.close()
console.log(names.length,'drawings')
