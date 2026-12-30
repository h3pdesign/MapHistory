import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {looks,special} from './looks.js'

const css=await readFile(new URL('./looks.css',import.meta.url),'utf8')
const light=hex=>{
  const long=hex.length===4?hex.replace(/[0-9a-f]/g,'$&$&'):hex
  const [r,g,b]=long.slice(1).match(/../g).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
  return .2126*r+.7152*g+.0722*b
}
const contrast=(a,b)=>{const [low,high]=[light(a),light(b)].sort((x,y)=>x-y);return (high+.05)/(low+.05)}

test('every look has all colours, and its texts are readable in light and dark',()=>{
  for(const [id] of looks){
    const block=css.match(new RegExp(`\\[data-look=${id}\\]\\{([^}]*)\\}`))[1]
    for(const side of [0,1]){
      const colour=name=>{
        const found=block.match(new RegExp(`--${name}:light-dark\\((#[0-9a-f]+),(#[0-9a-f]+)\\)`))
        assert(found,`${id} lacks --${name}`)
        return found[side+1]
      }
      for(const name of ['track','off','line','edge'])colour(name)
      for(const ground of ['surface','page','soft','tint'])for(const text of ['text','muted','accent']){
        const value=contrast(colour(text),colour(ground))
        assert(value>=4.5,`${id} ${side?'dark':'light'}: --${text} on --${ground} is ${value.toFixed(2)}`)
      }
      for(const ground of ['fill','accent-deep']){
        const value=contrast('#ffffff',colour(ground))
        assert(value>=4.5,`${id} ${side?'dark':'light'}: white on --${ground} is ${value.toFixed(2)}`)
      }
    }
  }
})
test('the page sets the saved look before it is painted',async()=>{
  const page=await readFile(new URL('../index.html',import.meta.url),'utf8')
  const key=(await readFile(new URL('./looks.js',import.meta.url),'utf8')).match(/key='([^']+)'/)[1]
  assert(page.includes(`localStorage.getItem('${key}')`))
  assert(page.includes(`dataset.look='${looks[0][0]}'`),'index.html names another default than looks.js')
})

test('Apple TV receives every named palette and a readable header',async()=>{
  const {packLooks}=await import('../scripts/tv-looks.mjs')
  await packLooks((key,rows)=>{
    assert.equal(key,'looks')
    assert.deepEqual(rows.map(({id,name})=>[id,name]),looks)
    assert.equal(new Set(rows.map(row=>row.id)).size,rows.length)
    for(const {id,colours} of rows){
      assert.ok(contrast('#ffffff',colours.hero)>=4.5,id)
      assert.ok(contrast('#ffffff',colours.night)>=4.5,id)
    }
  })
})

test('every special look has its picture, its border and a text',async()=>{
  for(const [id,words] of Object.entries(special)){
    assert(looks.some(([name])=>name===id),id)
    assert.equal(words.length,2,id)
    assert(css.includes(`/start/look-${id}.webp`),id)
    for(const end of ['','-s'])await readFile(new URL(`../public/start/look-${id}${end}.webp`,import.meta.url))
  }
})
