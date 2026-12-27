// The picture of the routes for the wall of the museum of the slave trade, public/slavetrade/flows.webp: the map of src/slaveTradeMuseum/flows.js without names.
//   npm install --no-save playwright && npx playwright install chromium
//   node scripts/slave-trade-map.mjs            again after a change of flows.js
import {createRequire} from 'node:module'
import {writeFile} from 'node:fs/promises'
import {createServer} from 'vite'
let load=createRequire(import.meta.url)
try{load.resolve('playwright')}catch{load=createRequire('/')}
const {chromium}=load('playwright')
const server=await createServer({server:{port:5397},logLevel:'error'});await server.listen()
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
const page=await browser.newPage({viewport:{width:1200,height:1050}})
await page.goto(server.resolvedUrls.local[0]+'#slavetrade?piece=flows')
await page.waitForSelector('.stFlows svg',{timeout:60000})
await page.addStyleTag({content:'.stPiece{display:block!important}.stTold,.stNames,.stTip{display:none!important}.stBoard{position:fixed!important;inset:0 0 auto;width:1200px;height:900px;z-index:99}'})
await page.waitForTimeout(9000)
const shot=(await page.locator('.stBoard').screenshot({type:'png'})).toString('base64')
const url=await page.evaluate(async shot=>{
  const image=new Image;image.src='data:image/png;base64,'+shot;await image.decode()
  const canvas=Object.assign(document.createElement('canvas'),{width:1200,height:900});canvas.getContext('2d').drawImage(image,0,0)
  return canvas.toDataURL('image/webp',.8)
},shot)
await writeFile(new URL('../public/slavetrade/flows.webp',import.meta.url),Buffer.from(url.split(',')[1],'base64'))
await browser.close();await server.close()
