import {begin,course,read,shape,strength} from './vectorMap.js'
import {empireMap} from './empireMap.js'

// French history: the borders, towns and campaigns of empireMap.js, and below them the roads of the
// time: Roman roads, then the post roads as listed in seven years from 1632 to 1833.
// scripts/gallia.py builds the data.
const ink={roman:'#7d6a5c',post:'#8c2f1c'}
const look={
  fine:true,own:true,
  tints:{1:'#6d8fc4',2:'#a9bedd',3:'#cf8478',4:'#d8b04e',5:'#74675c',6:'#b06a5c'},
  names:{1:'#1f3f78',2:'#42608f',3:'#8a2f28',4:'#7a5510',5:'#4d443a',6:'#7a2a20'},
  keys:{1:['Frankish and French rulers','Fränkische und französische Herrscher'],2:['Vassals and part kingdoms','Vasallen und Teilreiche'],3:['English rule','Englische Herrschaft'],4:['Burgundy','Burgund'],5:['Under German rule','Unter deutscher Herrschaft'],6:['Rome','Rom']}
}
export function galliaMap(draw){
  let roads,loading
  function under(ctx,view){
    if(view.noRoads)return
    const last=view.years?.[1]??1789,listed=roads.years.findLastIndex(y=>y<=last)
    const roman=last>=-50&&last<=476,post=listed>=0&&last<1860
    if(!roman&&!post)return
    const {size,seen,line}=begin(ctx,view)
    if(size<14)return
    const near=Math.max(0,Math.log2(size/14)),shown=roman?roads.roman.filter(r=>r.kind<2||size>40):roads.post[listed]
    ctx.save()
    ctx.lineJoin=ctx.lineCap='round'
    ctx.beginPath()
    for(const r of shown)if(seen(r))line(r,true)
    ctx.globalAlpha=strength(view.alpha)*Math.min(.75,.35+near*.1);ctx.strokeStyle=roman?ink.roman:ink.post;ctx.lineWidth=Math.min(2.4,.6+near*.35);ctx.stroke()
    ctx.restore()
  }
  const map=empireMap(draw,'gallia',1789,{...look,under})
  const load=()=>loading??=Promise.all([map.load(),read('gallia/roads').then(({years,relays,post,roman})=>{
    const lines=post.map(([a,b])=>course([relays[a],relays[b]]))
    roads={years,roman:roman.map(r=>shape(r,1000,1)),post:years.map((_,i)=>lines.filter((_,j)=>post[j][2]>>i&1))}
  })]).catch(error=>{loading=null;throw error})
  return {...map,load}
}
