import {begin,course} from './vectorMap.js'

// Some maps show their neighbours only up to a line of longitude or latitude where their data end. There
// the colours fade out instead of stopping at a straight cut. Each edge: side, the line in degrees, the
// width of the fading in degrees, and optionally where along the line it begins and ends.
export const edges={
  gallia:[['e',17,5],['n',57.9,2,4,18]],
  hundred:[['e',20,6]],
  byzantium:[['n',50.16,4],['e',50.16,4],['s',25.8,3]],
  ottoman:[['n',53.16,4],['e',56.16,5],['w',-2.16,3],['s',11.84,4]],
  medieval:[['e',60,9],['s',34.6,1.5,20,62]],
  renaissance:[['e',60,9],['s',33.8,2,20,62]],
  napoleon:[['e',60,9]],
  france:[['e',60,9]],
  sevenyears:[['e',60,9,30,75]],
  louis:[['e',42,9],['s',34,2,20,44]],
  thirty:[['e',42,8],['s',34,2,20,44]],
  northern:[['e',60,9],['s',34,3]],
  prussia:[['e',40,8],['n',64,4],['s',42,2]],
  revolution:[['n',50,4,-100,-55],['w',-93,3]],
  migrations:[['s',24,3]],
  mongols:[['n',66,4,10,150],['w',14.5,3]],
  pirates:[['n',31,3,-118,-94]],
  russia:[['s',34,4,10,150],['w',13,4]]
}
const STEPS=32,strips=new Map()
// Strips from the edge inwards, each a little narrower. Together they take away the more the closer to the edge.
function stripsOf(folder){
  if(!strips.has(folder))strips.set(folder,edges[folder].map(([side,line,wide,from,to])=>{
    const upright=side==='e'||side==='w',inward=side==='e'||side==='n'?-1:1
    from??=upright?0:-30;to??=upright?80:75
    const along=Array.from({length:41},(_,i)=>from+(to-from)*i/40)
    return Array.from({length:STEPS},(_,i)=>{
      const inner=line+inward*wide*(1-i/STEPS),outer=line-inward
      return course([...along.map(a=>[inner,a]),...[...along].reverse().map(a=>[outer,a])].map(([a,b])=>upright?[a,b]:[b,a]))
    })
  }))
  return strips.get(folder)
}
const smooth=t=>t*t*(3-2*t)
let layer
// Gives the context to draw the lands on and a function that puts them on the map with soft edges.
// Without such an edge in view this is the map itself.
export function softEdge(screen,view,folder){
  const plain={ctx:screen,finish(){}}
  if(!edges[folder])return plain
  const {seen}=begin(screen,view),near=stripsOf(folder).filter(strip=>seen(strip[0]))
  if(!near.length)return plain
  layer??=document.createElement('canvas').getContext('2d')
  const {canvas}=layer,{width,height}=screen.canvas
  if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
  layer.setTransform(1,0,0,1,0,0)
  layer.globalAlpha=1
  layer.clearRect(0,0,width,height)
  layer.setTransform(screen.getTransform())
  return {ctx:layer,finish(){
    const {ring}=begin(layer,view)
    layer.save()
    layer.globalCompositeOperation='destination-out'
    layer.fillStyle='#000'
    for(const strip of near)strip.forEach((shape,i)=>{
      // The narrowest strip clears all that is left at the edge itself.
      layer.globalAlpha=1-smooth((STEPS-1-i)/STEPS)/smooth((STEPS-i)/STEPS)
      layer.beginPath();ring(shape);layer.fill()
    })
    layer.restore()
    screen.save()
    screen.setTransform(1,0,0,1,0,0)
    screen.globalAlpha=1
    screen.drawImage(canvas,0,0)
    screen.restore()
  }}
}
