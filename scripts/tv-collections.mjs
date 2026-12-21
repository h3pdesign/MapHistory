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
await copy('earth-height.png')
await copy('roberts1784.webp')
for(const {id,name,maps,gain} of regions){
  const file=await readFile('public/'+id+'.tif')
  const {nx,ny,width,depth,values,min,max,bounds:[w,s,e,n]}=await readDEM(file.buffer.slice(file.byteOffset,file.byteOffset+file.length))
  const layers=maps.map(m=>({file:m.id+(m.partial||m.webp?'.webp':'.jpg'),title:pair(m.name),year:pair(m.year)}))
  layers.push({file:id+'-modern.webp',title:pair('Modern map'),year:['','']})
  for(const layer of layers)await copy(layer.file)
  await writeFile(out+'/'+id+'.gray',Uint8Array.from(values,x=>Number.isFinite(x)?Math.round(255*(x-min)/(max-min)):0))
  collection.push({id,title:pair(name),aspect:width/depth,nx,ny,rise:gain*(max-min)/depth,layers})
  await save(id,sites.filter(r=>r.lon>=w&&r.lon<=e&&r.lat>=s&&r.lat<=n).map(r=>({
    x:(r.lon-w)/(e-w),y:(n-r.lat)/(n-s),name:r.name||r.items[0]?.[1]||r.ref||r.key,
    source:r.source+' · '+(r.ref||r.key),period:pair(sitePeriod(r)),kind:pair(r.items.length?category(r.items[0]):'Other sites')
  })))
}
await save('regions',collection)
// Sample the same five-landmark registration as the web battle. The
// printed margins outside the survey fade to the reference plane.
const tif=await readFile('public/waterloo.tif')
const field=await readDEM(tif.buffer.slice(tif.byteOffset,tif.byteOffset+tif.length))
const {nx,ny,values,min,max,bounds:[w,s,e,n]}=field
const cols=320,rows=188
const heights=new Uint8Array(cols*rows)
for(let i=0;i<heights.length;i++){
  const x=i%cols/(cols-1)*1200,y=Math.floor(i/cols)/(rows-1)*702
  const lon=.000103592739*x+.000000601309162*y+4.35482766
  const lat=-.000000912686819*x-.0000642089824*y+50.6941549
  const u=(lon-w)/(e-w)*(nx-1),v=(n-lat)/(n-s)*(ny-1)
  const weight=Math.max(0,Math.min(1,u/6,v/6,(nx-1-u)/6,(ny-1-v)/6))
  const z=values[Math.round(v)*nx+Math.round(u)]
  heights[i]=weight&&Number.isFinite(z)?Math.round(128+weight*(255*(z-min)/(max-min)-128)):128
}
await writeFile(out+'/waterloo.gray',heights)
await save('battleGrid',{nx:cols,ny:rows,rise:4*(max-min)/(.0000642089824*702*111132)})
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
