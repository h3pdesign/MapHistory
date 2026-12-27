// JavaScriptCore has no atob, which src/castles/town.js, src/castles/heidelbergTown.js and src/roads.js read their packed numbers with.
globalThis.atob??=text=>{
  let bits=0,held=0,out=''
  for(const c of text){
    const n='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'.indexOf(c)
    if(n<0)continue
    held=held<<6&0xffff|n;bits+=6
    if(bits>=8){bits-=8;out+=String.fromCharCode(held>>bits&255)}
  }
  return out
}
