// Pictures of the models of src/countries/medicine/models for the halls of the museum of medicine, without background.
//   npm install --no-save playwright && npx playwright install chromium
//   node scripts/medicine-pictures.mjs FOLDER [NAME …]      then python3 scripts/country_museum.py medicine FOLDER [NAME …]
// It writes FOLDER/cut/NAME.png; the second script makes the files of the museum from it. Each model stands below [model] in data/country-museum-medicine.txt.
import {createRequire} from 'node:module'
import {mkdir,writeFile} from 'node:fs/promises'
import {createServer} from 'vite'
import {modelled} from '../src/countries/medicine/models/index.js'
let load=createRequire(import.meta.url)
try{load.resolve('playwright')}catch{load=createRequire('/')}
const {chromium}=load('playwright')
const [folder,...named]=process.argv.slice(2),left=named.length?named:[...modelled],total=left.length
if(!folder)throw Error('Name a folder')
await mkdir(folder+'/cut',{recursive:true})
const server=await createServer({server:{port:5397},logLevel:'error',optimizeDeps:{include:['three']}});await server.listen()
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
async function worker(){
  const page=await browser.newPage()
  page.on('pageerror',e=>console.error(e.message))
  await page.route('**/blank.html',r=>r.fulfill({contentType:'text/html',body:'<body style="margin:0"><div id="host" style="width:1800px;height:1350px"></div></body>'}))
  await page.goto(server.resolvedUrls.local[0]+'blank.html')
  for(let id;id=left.pop();){
    const data=await page.evaluate(async id=>{
      const {planeStage}=await import('/src/planeStage.js'),{buildModel}=await import('/src/countries/medicine/models/index.js'),model=await buildModel(id),stage=planeStage(document.querySelector('#host'),model,{still:true})
      stage.view(...model.look)
      const data=stage.canvas.toDataURL();stage.dispose();return data
    },id)
    await writeFile(`${folder}/cut/${id}.png`,Buffer.from(data.split(',')[1],'base64'))
  }
}
await Promise.all([worker(),worker(),worker()])
await browser.close();await server.close()
console.log(total,'models')
