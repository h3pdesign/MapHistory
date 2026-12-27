import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Which part of a model is being drawn: the builders of the models name it, and what they draw meanwhile carries a mark {kind, n, cm, barrels}. n tells two parts of
// one kind apart. The marks travel as runs [first point, mark] in geometry.userData.marks and cost nothing until somebody asks for a part, see src/partPick.js.
// The names and what each part is for stand in src/partWords.js.

// These hold other parts: a gun on a house is a gun, but the ladder on a funnel belongs to the funnel.
const holds=new Set(['hull','deck','flightdeck','house','bridge','tower','mast','bowsprit','stern','gunport','casemate','barrel','carriage','fuselage','gondola'])
let current=null,count=0
export const nowDrawn=()=>current
/** From here on this part is drawn, until the next one is named. */
export const start=(kind,more)=>{current=kind?{kind,n:++count,...more}:null}
/** draw() draws this part, unless it is already within another one. */
export function part(kind,draw,more){
  const old=current
  if(old&&!holds.has(old.kind))return draw()
  current={kind,n:++count,...more}
  try{return draw()}finally{current=old}
}
/** A funnel: mouth is where its smoke comes out, [x, y, z, half length], for src/plume.js. */
export const startFunnel=(...mouth)=>start('funnel',{mouth})
export const named=(kind,fn,more)=>(...a)=>part(kind,()=>fn(...a),more?.(...a))
/** Names the tools of a table: {funnel:'funnel',boat:'boat davits'}, each part with the tools that draw it. */
export function namedAll(names,tools){
  for(const [kind,list] of Object.entries(names))for(const k of list.split(' '))if(tools[k])tools[k]=named(kind,tools[k])
  return tools
}
/** Notes where in a list of points the parts begin. */
export function markRuns(){
  const list=[];let last
  return {list,note(at){if(current!==last)list.push([at,last=current])}}
}
/** Marks a geometry with the part that is being drawn. */
export const stamped=g=>{if(current&&!g.userData.marks)g.userData.marks=[[0,current]];return g}
/** Joins geometries as three.js does and keeps their marks. */
export function merged(list,groups){
  const g=mergeGeometries(list,groups),marks=joinedMarks(list)
  if(g)g.userData=marks.length?{marks}:{}
  return g
}
export function joinedMarks(list){
  const marks=[];let first=0,last
  for(const {userData:{marks:own},attributes:{position}} of list){
    for(const [at,mark] of own||[[0,null]])if(mark!==last)marks.push([first+at,last=mark])
    first+=position.count
  }
  return marks
}
