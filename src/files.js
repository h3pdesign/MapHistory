// Takes the place of the browser's fetch for the website's own files. The build stores data files packed with gzip
// under their usual names (see vite.config.js); while developing, in tests and on Apple TV they are plain.
/* global __PACKED__ */
export const packable=/\.(json|geojson|dem|sqlite|gpkg)$/
const open=bytes=>new Response(new Response(bytes).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()

// Unpacks in a worker. On the page itself each step would wait behind the drawing, and the globe would open later.
const waiting=new Map()
let worker,count=0
function start(){
  const code=`const open=${open};onmessage=async({data:[id,bytes]})=>{
    const plain=await open(bytes).catch(()=>null)
    postMessage([id,plain],plain?[plain]:[])
  }`
  const made=new Worker(URL.createObjectURL(new Blob([code],{type:'text/javascript'})))
  made.onmessage=({data:[id,plain]})=>{waiting.get(id)?.(plain);waiting.delete(id)}
  // Without a worker the page unpacks the files itself.
  made.onerror=()=>{worker=null;for(const done of waiting.values())done(null);waiting.clear()}
  return made
}
async function aside(bytes){
  try{worker??=start()}catch{worker=null}
  if(!worker)return null
  return new Promise(done=>{waiting.set(++count,done);worker.postMessage([count,bytes])})
}
export async function unpacked(response){
  const bytes=await response.arrayBuffer(),[a,b]=new Uint8Array(bytes,0,Math.min(2,bytes.byteLength))
  // A file from the cache of an older version is still plain.
  return new Response(a===0x1f&&b===0x8b?await aside(bytes)??await open(bytes):bytes)
}
export const fetch=typeof __PACKED__==='undefined'
  ?(...request)=>globalThis.fetch(...request)
  :async(url,options)=>{
    const response=await globalThis.fetch(url,options)
    return response.ok&&packable.test(url)?unpacked(response):response
  }
