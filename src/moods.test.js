import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile,readdir} from 'node:fs/promises'
import {registerHooks} from 'node:module'
import {looks} from './looks.js'

registerHooks({load:(url,context,next)=>url.endsWith('.css')?{format:'module',source:'',shortCircuit:true}:next(url,context)})
const {moodAt,moodOf}=await import('./moods.js')
const read=file=>readFile(new URL(file,import.meta.url),'utf8')
const css=await read('./moods.css'),paint=await read('./looks.css'),faces=await read('./paper/fonts.css')
const blocks=Object.fromEntries([...css.matchAll(/\[data-mood=(\w+)\]\{([^}]*)\}/g)].map(m=>[m[1],m[2]]))
const light=hex=>{
  const long=hex.length===4?hex.replace(/[0-9a-f]/g,'$&$&'):hex
  const [r,g,b]=long.slice(1).match(/../g).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
  return .2126*r+.7152*g+.0722*b
}
const contrast=(a,b)=>{const [low,high]=[light(a),light(b)].sort((x,y)=>x-y);return (high+.05)/(low+.05)}
const pair=(block,name)=>block.match(new RegExp(`--${name}:light-dark\\((#[0-9a-f]+),(#[0-9a-f]+)\\)`)).slice(1)

test('the colour of every mood is readable on the panels of every look',()=>{
  for(const [id,block] of Object.entries(blocks))for(const [look] of looks){
    const own=paint.match(new RegExp(`\\[data-look=${look}\\]\\{([^}]*)\\}`))[1]
    for(const ground of ['surface','page','soft'])for(const side of [0,1]){
      const value=contrast(pair(block,'mood')[side],pair(own,ground)[side])
      assert(value>=4.5,`${id} on --${ground} of ${look}, ${side?'dark':'light'}: ${value.toFixed(2)}`)
    }
  }
})
test('every mood has its ornament and a typeface that is there',()=>{
  for(const [id,block] of Object.entries(blocks)){
    assert.match(block,/--frieze:url\(/,id)
    const [,face]=block.match(/--lettering:'([^']+)'/),[,weight]=block.match(/--letterWeight:(\d+)/)
    assert(faces.includes(`font-family:'${face}';font-style:normal;font-weight:${weight};`),`${face} ${weight}`)
  }
})
test('years and places lead to their mood',()=>{
  const at=[[-1500,31,27,'egypt'],[-480,23.5,38,'greece'],[-44,12.5,41.9,'rome'],[793,-1.8,55.7,'norse'],[1415,2.1,50.5,'medieval'],[1440,11.25,43.8,'renaissance'],[1337,2,48,'medieval'],
    [1661,2.1,48.8,'baroque'],[1805,16.8,49.1,'empire'],[1889,2.3,48.9,'belle'],[1916,5.4,49.2,'modern'],[1969,-80.6,28.6,'space'],[1200,116,40,'eastasia'],[1450,-72,-13,'americas'],[800,44.4,33.3,'islam'],[1700,135,-25,'']]
  for(const [year,lon,lat,mood] of at)assert.equal(moodAt(year,lon,lat),mood,`${year} ${lon} ${lat}`)
})
test('every theme finds a mood of the style sheet, or none',async()=>{
  for(const file of await readdir(new URL('./maps/',import.meta.url))){
    const text=await read('./maps/'+file),id=text.match(/area:\{id:'([^']+)'/)?.[1]
    if(!id)continue
    const view=text.match(/view:\[(-?[\d.]+),(-?[\d.]+)/)?.slice(1).map(Number)
    for(const years of [[-3000,2026],[-1300,-1200],[100,200],[1100,1200],[1500,1550],[1700,1750],[1900,1910],[1970,1980]]){
      const mood=moodOf(id,years,view)
      assert(mood===''||blocks[mood],`${file}: ${mood}`)
    }
  }
})
