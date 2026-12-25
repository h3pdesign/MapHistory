import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {joinArcs} from './arcs.js'

const read=async file=>JSON.parse(await readFile(new URL('../public/'+file+'.json',import.meta.url)))
const map=await read('africastates/map'),detail=await read('africastates/detail')
const inside=(points,x,y)=>{
  let within=false
  for(let i=0,j=points.length-1;i<points.length;j=i++){
    const [a,b]=points[i],[c,d]=points[j]
    if(b>y!==d>y&&x<(c-a)*(y-b)/(d-b)+a)within=!within
  }
  return within
}
const outline=(steps,unit)=>{
  const points=[]
  let x=0,y=0
  for(let i=0;i<steps.length;i+=2)points.push([(x+=steps[i])/unit,(y+=steps[i+1])/unit])
  return points
}
const made=new Map()
// The states that hold a place in a year, by their English names.
function holders(data,unit,lon,lat,year){
  return data.shapes.filter(([,,rings,first,last])=>first<=year&&year<=last&&rings.reduce((within,ring)=>{
    const key=unit+':'+ring
    if(!made.has(key))made.set(key,outline(joinArcs(data.arcs,ring),unit))
    return within!==inside(made.get(key),lon,lat)
  },false)).map(([state])=>map.states[state][0])
}
test('the borders of Africa put towns into the right state',()=>{
  for(const [place,lon,lat,...years] of [
    ['Tétouan',-5.37,35.57,[1905,'Morocco'],[1925,'Spanish Morocco'],[1957,'Morocco']],
    ['Ceuta',-5.35,35.888,[1905,'Ceuta'],[2020,'Ceuta']],
    ['Laayoune',-13.18,27.13,[1950,'Spanish Sahara']],
    ['Monrovia',-10.75,6.35,[1911,'Liberia'],[2020,'Liberia']],
    ['Addis Ababa',38.75,9.02,[1911,'Ethiopia'],[2020,'Ethiopia']],
    ['Juba',31.6,4.85,[1950,'Anglo-Egyptian Sudan'],[1990,'Sudan'],[2020,'South Sudan']],
    ['Windhoek',17.08,-22.57,[1900,'German South West Africa'],[2020,'Namibia']],
    ['Asmara',38.93,15.33,[1910,'Eritrea'],[1970,'Ethiopia'],[2020,'Eritrea']]
  ])for(const [year,name] of years)for(const [data,unit] of [[map,1000],[detail,10000]]){
    // Ceuta is too small for the overview.
    if(place==='Ceuta'&&unit===1000)continue
    assert.deepEqual(holders(data,unit,lon,lat,year),[name],place+' '+year)
  }
})
test('no place in Africa has two states, and all land has one today',()=>{
  for(const year of [1800,1850,1890,1911,1925,1950,1975,2020])for(let lon=-16.3;lon<50;lon+=2.9)for(let lat=-33.7;lat<36;lat+=2.9){
    assert.ok(holders(map,1000,lon,lat,year).length<2,[year,lon,lat].join(' '))
  }
  for(const [lon,lat] of [[2,28],[20,24],[14,14],[25,-28],[47,-19],[-8,20]])assert.equal(holders(map,1000,lon,lat,2020).length,1)
})
