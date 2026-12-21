// Package only the TV viewer's offline layers, using the web atlas source data.
import {mkdir,readFile,writeFile,copyFile} from 'node:fs/promises'
import {regions} from '../src/regions.js'
import {category,sitePeriod} from '../src/symbols.js'
import {readDEM} from '../src/geo.js'
import {start,phases,units,records,clashes,barrages} from '../src/waterlooData.js'

const out=process.argv[2]
if(!out)throw Error('Missing TV resources directory')
await mkdir(out,{recursive:true})
const copy=file=>copyFile('public/'+file,out+'/'+file)
const save=(name,data)=>writeFile(out+'/'+name+'.json',JSON.stringify(data))
const de=JSON.parse(await readFile('src/de.json'))
const pair=s=>[s,de[s]||s]
const sites=JSON.parse(await readFile('public/sites.json'))
const collection=[]
for(const {id,name,maps} of regions){
  const file=await readFile('public/'+id+'.tif')
  const {nx,ny,width,depth,values,min,max,bounds:[w,s,e,n]}=await readDEM(file.buffer.slice(file.byteOffset,file.byteOffset+file.length))
  const layers=maps.map(m=>({file:m.id+(m.partial||m.webp?'.webp':'.jpg'),title:pair(m.name),year:pair(m.year)}))
  layers.push({file:id+'-modern.webp',title:pair('Modern map'),year:['','']})
  for(const layer of layers)await copy(layer.file)
  await writeFile(out+'/'+id+'.gray',Uint8Array.from(values,x=>Number.isFinite(x)?Math.round(255*(x-min)/(max-min)):0))
  collection.push({id,title:pair(name),aspect:width/depth,nx,ny,layers})
  await save(id,sites.filter(r=>r.lon>=w&&r.lon<=e&&r.lat>=s&&r.lat<=n).map(r=>({
    x:(r.lon-w)/(e-w),y:(n-r.lat)/(n-s),name:r.name||r.items[0]?.[1]||r.ref||r.key,
    source:r.source+' · '+(r.ref||r.key),period:pair(sitePeriod(r)),kind:pair(r.items.length?category(r.items[0]):'Other sites')
  })))
}
await save('regions',collection)
await copy('waterloo.jpg')
await copy('grenadiers.mp3')
await save('waterloo',{
  start,phases:phases.map(([time,name,note])=>({time:pair(time),name:pair(name),note:pair(note)})),
  troops:units.map(([army,type,name,path,square])=>{
    const [code,leader,strength,loss,scope]=records[name]
    return {army,type,name:pair(name),path,square:!!square,code,leader:pair(leader),strength,
      scope:scope&&pair(scope),loss:Array.isArray(loss)?loss.reduce((a,b)=>a+b):loss}
  }),
  battles:clashes.map(c=>c.slice(0,4)),
  fire:barrages.map(([from,to,unit,[x,y]])=>[from,to,units.indexOf(unit),x,y])
})
