// Stands in for src/vectorMap.js in the Apple TV app, see scripts/tv-maps.mjs. The app itself follows the shapes.
import {begin as outline} from '../vectorMap.js'
export * from '../vectorMap.js'
export function begin(ctx,view){
  const tools=outline(ctx,view)
  if(!ctx?.follow)return tools
  return {...tools,line:(item,solid)=>ctx.follow(item,view,solid?1:0),ring:item=>ctx.follow(item,view,2)}
}
