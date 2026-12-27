// Takes the pictures of the README again. Run `npm run build` first, then
//   npm install --no-save playwright && npx playwright install chromium
//   node scripts/screenshots.mjs [name ...]
// Without names it takes all of them. Pictures go to docs/images, which the website and the apps do not include.
import {writeFile,mkdir} from 'node:fs/promises'
import {createRequire} from 'node:module'
import {preview} from 'vite'

const {chromium}=createRequire(import.meta.url)('playwright')
const desk={width:1440,height:900},phone={width:390,height:844}
const plan=name=>async page=>{
  await page.click('#placesTab')
  const button=page.locator(`#cityPlans .planRegion button:text-is("${name}")`)
  // The plans of many cities are folded up by region.
  await button.evaluate(b=>{for(let part=b.closest('details');part;part=part.parentElement.closest('details'))part.open=true})
  await button.click()
}
const phase=name=>page=>page.click(`.phaseList button:has-text("${name}")`)
// A chapter of a painting, once its brush strokes are done.
const chapter=number=>async page=>{
  await page.locator('[aria-label="Chapters"] button').nth(number-1).click()
  await page.waitForTimeout(12000)
}
// The ship cut open, with the drawing at the top of the window.
const section=async page=>{
  await page.click('button:text-is("Lengthwise section")')
  await page.locator('.resPaper').evaluate(el=>el.scrollIntoView({block:'center'}))
}
// Marks a span on the strip below the timeline, as fractions of its width.
const years=(from,to)=>async page=>{
  const all=page.locator('#eraReset')
  if(await all.isEnabled())await all.click()
  const strip=await page.locator('#eraOverview').boundingBox(),y=strip.y+strip.height/2
  await page.mouse.move(strip.x+strip.width*from,y)
  await page.mouse.down()
  await page.mouse.move(strip.x+strip.width*to,y,{steps:12})
  await page.mouse.up()
  await page.mouse.move(700,5)
}
const shots={
  history:['#history?area=A',desk,years(.72,.75)],
  start:['',desk],
  roman:['#history?area=R',desk],
  rome:['#history?area=R',desk,plan('Rome')],
  'second-world-war':['#history?area=2',desk],
  expeditions:['#forster',desk,page=>page.click('#comparison>button')],
  austerlitz:['#austerlitz-3d',desk,phase('The centre is broken')],
  moon:['#moon?mission=apollo17',desk],
  artist:['#art?paint=vermeer-girl-with-a-pearl-earring',desk,chapter(9)],
  ship:['#ships?special=victory-1795',desk,section],
  orders:['#history?area=ú&orders=cards',desk,async page=>{
    await page.mouse.move(700,700)
    await page.mouse.wheel(0,260)
  }],
  castles:['#castles',desk],
  dresden:['#dresden-city-3d',desk,async page=>{
    await page.waitForSelector('.cityScene canvas',{timeout:90000})
    await page.click('button:text-is("Old town from the Elbe")')
    await page.waitForTimeout(8000)
  }],
  aarhus:['#maps',desk],
  research:['#research',desk],
  'phone-start':['',phone],
  'phone-history':['#history?area=R',phone],
  'phone-battle':['#austerlitz-3d',phone,phase('The centre is broken')]
}

const wanted=process.argv.slice(2)
const unknown=wanted.filter(name=>!shots[name])
if(unknown.length)throw Error(`Unknown picture: ${unknown.join(', ')}. Choose from ${Object.keys(shots).join(', ')}.`)
const folder=new URL('../docs/images/',import.meta.url)
await mkdir(folder,{recursive:true})
const server=await preview({base:'./',preview:{port:4199}})
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
try{
  for(const name of wanted.length?wanted:Object.keys(shots)){
    const [hash,viewport,act]=shots[name]
    const page=await browser.newPage({viewport,deviceScaleFactor:2,locale:'en-GB'})
    page.on('pageerror',e=>console.error(name,e.message))
    const settle=async()=>{
      await page.waitForLoadState('networkidle',{timeout:120000})
      await page.waitForTimeout(4000)
    }
    await page.goto(server.resolvedUrls.local[0]+hash,{timeout:120000})
    await settle()
    if(act){
      await act(page)
      await settle()
    }
    const png=await page.screenshot({timeout:120000})
    // The browser itself scales the picture down and writes WebP.
    const data=await page.evaluate(async([source,width])=>{
      const picture=await createImageBitmap(await (await fetch('data:image/png;base64,'+source)).blob())
      const canvas=document.createElement('canvas')
      canvas.width=width
      canvas.height=Math.round(picture.height*width/picture.width)
      const pen=canvas.getContext('2d')
      pen.imageSmoothingQuality='high'
      pen.drawImage(picture,0,0,canvas.width,canvas.height)
      return canvas.toDataURL('image/webp',.84).split(',')[1]
    },[png.toString('base64'),viewport===phone?585:1800])
    const bytes=Buffer.from(data,'base64')
    await writeFile(new URL(name+'.webp',folder),bytes)
    console.log(name,Math.round(bytes.length/1000)+' KB')
    await page.close()
  }
}finally{
  await browser.close()
  await server.close()
}
