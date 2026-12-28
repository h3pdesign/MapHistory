// The events of History of the World, kept in memory once they are loaded.
import {fetch} from './files.js'
import {normalize} from './historyPanel.js'

const cache=new Map()
// The files keep their names when the data change. Without the check for a newer version, a browser could
// combine a new page with old events and show a new region empty.
export function read(id){
  if(!cache.has(id))cache.set(id,fetch('./history/'+id+'.json',{cache:'no-cache'}).then(response=>{
    if(!response.ok)throw Error(id)
    return response.json()
  }).catch(error=>{cache.delete(id);throw error}))
  return cache.get(id)
}
let archive
export function records(){
  archive??=read('manifest').then(async({pages,notes})=>{
    const rows=(await Promise.all(pages.map((_,i)=>read('index-'+i)))).flat()
    for(const [i,row] of rows.entries()){
      row.note=[Math.floor(i/notes),i%notes]
      row.text=normalize(row.slice(7).join(' '))+' '+Math.abs(row[0])
      // Naval battles carry the mark n beside their regions and get a sign of their own.
      if(row[2].includes('n'))row[3]='w'
      // So do ancient shipwrecks and their finds, with the mark z.
      if(row[2].includes('z'))row[3]='s'
      // And archaeological sites, with the mark ű.
      if(row[2].includes('ű'))row[3]='e'
      // And what only a saga tells, with the mark Þ. The letter þ alone stands for the theme of the sagas.
      if(row[2].includes('Þ'))row[3]='t'
    }
    return rows
  }).catch(error=>{archive=null;throw error})
  return archive
}
