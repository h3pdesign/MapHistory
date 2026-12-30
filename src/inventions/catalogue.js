import {engines} from '../engines/list.js'
import {exhibits} from '../exhibits.js'

const stem=file=>file.replace(/\.(webp|svg)$/,'')
export const technicalId=file=>'machine-'+stem(file)
const shared={'newcomen-engine':'newcomen','watt-engine':'watt-rotary','rocket-engine':'rocket','turbine-engine':'parsons','diesel-engine':'diesel-1897'}
export const engineId=id=>'machine-'+(shared[id]||id)
const byEvent=new Map(engines.map(e=>[e.event,engineId(e.id)]))
export function drawingId(year,name,file){
  const key=year+' '+name
  if(exhibits[key])return exhibits[key].own
  if(key==='1807 Pyréolophore')return 'machine-pyreolophore'
  return byEvent.get(year+name)||'study-'+stem(file)
}
export function study(id){
  return {id,picture:'./inventions/models/'+id+'.webp',build:async()=>(await import('./index.js')).buildInvention(id)}
}
