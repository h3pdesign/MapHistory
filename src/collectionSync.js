import {app} from './app.js'
import {mergeShelves} from './collectionData.js'
import {publicRoute} from './visits.js'

export const key='orbiseum.collections'
const preference='orbiseum.cloud'
export let status='off'
function update(value){
  status=value
  dispatchEvent(new Event('collection-status'))
}
export function sync(enabled){
  if(!app)return
  localStorage.setItem(preference,enabled?'on':'off')
  update(enabled?'waiting':'off')
  app.postMessage({collections:enabled?'read':'stop'})
}
export function stored(){
  try{return mergeShelves(JSON.parse(localStorage.getItem(key)||'[]'))}catch{return []}
}
function valid(row){
  return row.deleted||typeof row.link==='string'&&publicRoute(row.link)&&typeof row.folder==='string'&&
    row.id===row.folder+'\n'+row.link&&typeof row.note==='string'&&Array.isArray(row.paths)&&
    row.paths.every(path=>Array.isArray(path)&&path.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)))
}
export function save(rows,remote){
  const data=JSON.stringify(mergeShelves(stored(),rows).filter(valid))
  localStorage.setItem(key,data)
  dispatchEvent(new Event('collection-change'))
  if(status==='ready'&&data!==remote)app.postMessage({collections:data})
}
if(app){
  window.receiveCollections=(rows,state)=>{
    if(status==='off')return
    if(state!=='ready'){
      sync(false)
      update(state)
      return
    }
    try{
      update('ready')
      save(JSON.parse(rows),rows)
    }catch{sync(false);update('full')}
  }
  try{if(localStorage.getItem(preference)==='on')sync(true)}catch{}
}
