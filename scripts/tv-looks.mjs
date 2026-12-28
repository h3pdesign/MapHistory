// The six colour looks of the website for the Apple TV app, read from src/looks.css. The app is always light.
import {readFile} from 'node:fs/promises'
import {looks} from '../src/looks.js'

export async function packLooks(save){
  const css=await readFile(new URL('../src/looks.css',import.meta.url),'utf8'),names=['text','muted','accent','accent-deep','tint','surface','line','edge','night','hero']
  await save('looks',looks.map(([id,name])=>{
    const rule=css.split('}').find(part=>part.includes(`[data-look=${id}]{`)),colours={}
    for(const key of names){const found=rule?.match(new RegExp(`--${key}:(?:light-dark\\()?(#[0-9a-f]+)`));if(found)colours[key]=found[1]}
    // Every look but the green one takes the dark ground of its hero, see looks.css.
    colours.night??=colours.hero
    const missing=names.filter(key=>!colours[key]);if(missing.length)throw Error(`Look ${id} without ${missing}`)
    return {id,name,colours}
  }))
}
