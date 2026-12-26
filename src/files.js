// Takes the place of the browser's fetch for the website's own files. The build stores data files packed with gzip
// under their usual names (see vite.config.js); while developing, in tests and on Apple TV they are plain.
/* global __PACKED__,__MEDIA__ */
export const packable=/\.(json|geojson|dem|sqlite|gpkg)$/
// The relief pictures and the music take the most space. The website loads them from a second site, as far as they are
// there already (see vite.config.js). In the apps, while developing and in tests every file lies beside the page.
export const movable=/^(earth|music)\/.+\.(webp|mp3)$/
export const locate=(url,media=typeof __MEDIA__==='undefined'?null:__MEDIA__)=>{
  const file=media&&typeof url==='string'?url.replace(/^\.\//,''):''
  return movable.test(file)&&!media.here.includes(file)?media.site+file:url
}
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
const load=typeof __PACKED__==='undefined'
  ?(...request)=>globalThis.fetch(...request)
  :async(url,options)=>{
    const response=await globalThis.fetch(locate(url),options)
    return response.ok&&packable.test(url)?unpacked(response):response
  }
let pending=0,last=-1e9
export async function fetch(...request){
  pending++
  try{return await load(...request)}finally{pending--;last=performance.now()}
}
// Whether files are on their way or have just arrived, so that more of a map may follow at once.
export const onTheWay=()=>pending>0||performance.now()-last<300
