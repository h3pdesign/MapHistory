// Packs the castles and sites of "Near me" for the Apple Watch: node scripts/near.mjs FOLDER
// The folder gets a file for each square of 5 degrees, named by its column and row, so that the Watch reads only what lies around it.
// Xcode runs this with each build. Battles and other events come from public/history/events.sqlite, see Watch/NearMe.swift.
import {mkdir,readFile,rm,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {castlePlaces,sitePlaces} from '../src/nearData.js'

const square=5,read=async name=>JSON.parse(await readFile(new URL('../public/'+name+'.json',import.meta.url),'utf8'))
export async function squares(){
  const places=[...castlePlaces(await read('castles/map')),...sitePlaces(await read('megaliths/map'),await read('megaliths/sites'))],cells={}
  for(const {kind,at,name,note,text} of places)(cells[at.map(v=>Math.floor(v/square)).join('_')]??=[]).push({kind,at:at.map(v=>+v.toFixed(4)),name,note,text})
  return cells
}
if(import.meta.main??process.argv[1]?.endsWith('near.mjs')){
  const folder=process.argv[2]
  if(!folder)throw Error('Name the folder: node scripts/near.mjs FOLDER')
  await rm(folder,{recursive:true,force:true})
  await mkdir(folder,{recursive:true})
  const cells=await squares()
  await Promise.all(Object.entries(cells).map(([name,rows])=>writeFile(join(folder,name+'.json'),JSON.stringify(rows))))
  console.log(Object.keys(cells).length,'squares with',Object.values(cells).flat().length,'places')
}
