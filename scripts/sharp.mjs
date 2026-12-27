// Which models have a sharp picture in public/ships/large. data/sharp-pictures.json keeps the small picture that each was drawn
// with, so a model that has changed since goes without until scripts/sharp-pictures.mjs draws it again.
import {createHash} from 'node:crypto'
import {existsSync,readFileSync} from 'node:fs'
import {sharpName} from '../src/sharpName.js'
export {sharpName}
const root=new URL('../',import.meta.url),at=src=>new URL('public/'+src.slice(2),root)
export const pictureHash=src=>createHash('sha1').update(readFileSync(at(src))).digest('hex').slice(0,8)
export function made(){
  const list=new URL('data/sharp-pictures.json',root)
  return existsSync(list)?JSON.parse(readFileSync(list,'utf8')):{}
}
/** The small pictures with a sharp one that shows the same model. vite.config.js puts the list into the page as __SHARP__. */
export const sharpPictures=()=>Object.entries(made()).filter(([src,hash])=>existsSync(at(src))&&existsSync(at('./ships/large/'+sharpName(src)))&&pictureHash(src)===hash).map(([src])=>src)
