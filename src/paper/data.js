import {fetch} from '../files.js'
import {reportOf} from './edition.js'

// Loads the files of public/paper, each once.
const files=new Map()
const load=async name=>{
  const response=await fetch(`./paper/${name}.json`,{cache:'no-cache'})
  if(!response.ok)throw Error(name+'.json: '+response.status)
  return response.json()
}
export function once(name){
  if(!files.has(name))files.set(name,load(name).catch(error=>{files.delete(name);throw error}))
  return files.get(name)
}
export const reports=async day=>((await once(day.getMonth()+1))[day.getDate()]||[]).map(row=>reportOf(row,day))
