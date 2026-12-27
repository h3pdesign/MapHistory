// How the small figures of a unit stand: places [forward, to the right] in heights of a man, from the middle of the unit.
const dice=seed=>()=>(seed=(seed*16807)%2147483647)/2147483647
const grid=(n,files,file,rank)=>Array.from({length:n},(_,i)=>{const r=Math.floor(i/files),k=i%files,rows=Math.ceil(n/files),last=r===rows-1?n-files*r:files;return [((rows-1)/2-r)*rank,(k-(last-1)/2)*file]})
const loose=(n,wide,deep,seed)=>{const r=dice(seed);return Array.from({length:n},(_,i)=>[(r()-.5)*deep,((i+.5)/n-.5)*wide+(r()-.5)*.8])}
const made=new Map()
/** Whether a place on the plan lies on a bridge [x, y, x, y], where troops march in a narrow file. */
export function onBridge(bridge,[x,y]){
  if(!bridge)return false
  const [a,b,c,d]=bridge,dx=c-a,dy=d-b,long=Math.hypot(dx,dy),k=((x-a)*dx+(y-b)*dy)/long,off=Math.abs((x-a)*dy-(y-b)*dx)/long
  return k>-22&&k<long+12&&off<7
}
/** shape: line, column, file, square, open, block, horse, trot, tanks, boats, crew */
export function ranks(shape,n){
  const key=shape+n
  if(made.has(key))return made.get(key)
  let list
  if(shape==='line')list=grid(n,Math.ceil(n/3),.52,.8)
  else if(shape==='column')list=grid(n,6,.62,.95)
  else if(shape==='file')list=grid(n,3,.6,.92)
  else if(shape==='block')list=grid(n,Math.ceil(Math.sqrt(n*1.6)),.62,.62)
  else if(shape==='horse')list=grid(n,Math.ceil(n/2),1.05,2)
  else if(shape==='trot')list=grid(n,3,1.15,2.1)
  else if(shape==='open')list=loose(n,.62*n,4.6,77)
  else if(shape==='tanks')list=Array.from({length:n},(_,i)=>[-Math.abs(i-(n-1)/2)*2.4,(i-(n-1)/2)*3.6])
  else if(shape==='boats')list=Array.from({length:n},(_,i)=>[(i%2)*-3,(i-(n-1)/2)*4.2])
  else if(shape==='crew')list=[[-1.5,-1.3],[-1.7,1.2],[-2.6,-.8],[-2.5,.7],[-.3,1.7],[-3.6,.1]].slice(0,n)
  else{
    // A hollow square, all faces outward: the third number is the way a man looks, in quarter turns.
    const side=Math.ceil(n/4),half=side*.58/2+.2
    list=Array.from({length:n},(_,i)=>{const f=i%4,k=(Math.floor(i/4)-(side-1)/2)*.58;return f===0?[half,k,0]:f===1?[-k,half,1]:f===2?[-half,-k,2]:[k,-half,3]})
  }
  made.set(key,list)
  return list
}
