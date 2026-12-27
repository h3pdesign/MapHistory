import {num} from '../labs/bench.js'
import {ticks} from './notebook.js'

// A graph for the open lab: points with a curve, or lines over time. It takes its colours from the page.
const ink=['var(--wsA)','var(--wsB)','var(--wsC)','var(--wsD)']
const node=(tag,attributes,...parts)=>{const el=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [name,value] of Object.entries(attributes))el.setAttribute(name,value);el.append(...parts);return el}
export function graph(host,{points,lines,t,xName='',yName='',curve}){
  const width=host.clientWidth||420,height=Math.min(260,Math.max(180,width*.5)),left=52,right=14,top=lines&&lines.length>1?28:12,low=38
  const xs=points?points.map(([x])=>x):t,ys=points?points.map(([,y])=>y):lines.flatMap(({values})=>values)
  const range=(all,from)=>{let a=Math.min(...all),b=Math.max(...all);if(from&&a>0&&a<b*.7||a===b&&a>0)a=0;if(from&&b<0)b=0;if(a===b){a-=1;b+=1}const room=(b-a)*.06;return [a===0?0:a-room,b+room]}
  const [x0,x1]=t?[t[0],Math.max(t.at(-1),t[0]+.5)]:range(xs,true),[y0,y1]=range(ys,true)
  const X=x=>left+(x-x0)/(x1-x0)*(width-left-right),Y=y=>height-low-(y-y0)/(y1-y0)*(height-low-top)
  const svg=node('svg',{viewBox:`0 0 ${width} ${height}`,style:`width:100%;height:${height}px`,role:'img','aria-label':(yName||lines?.map(({name})=>name).join(', '))+' / '+xName}),across=ticks(x0,x1,width>420?7:4),up=ticks(y0,y1,4)
  for(const v of across.all)svg.append(node('line',{x1:X(v),x2:X(v),y1:top,y2:height-low,class:'grid'}),node('text',{x:X(v),y:height-low+15,'text-anchor':'middle'},num(v,across.digits)))
  for(const v of up.all)svg.append(node('line',{x1:left,x2:width-right,y1:Y(v),y2:Y(v),class:v===0?'zero':'grid'}),node('text',{x:left-7,y:Y(v)+4,'text-anchor':'end'},num(v,up.digits)))
  svg.append(node('text',{x:width-right,y:height-5,'text-anchor':'end',class:'axis'},xName))
  if(yName)svg.append(node('text',{x:left+6,y:top+10,class:'axis'},yName))
  const way=pairs=>pairs.map(([x,y],i)=>(i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)).join('')
  if(curve){
    const at=[]
    for(let i=0;i<=120;i++){const x=x0+(x1-x0)*i/120,y=curve(x);if(Number.isFinite(y)&&y>=y0-(y1-y0)*.02&&y<=y1+(y1-y0)*.02)at.push([X(x),Y(y)])}
    if(at.length>1)svg.append(node('path',{d:way(at),class:'fit'}))
  }
  let along=left+6
  lines?.forEach(({name,values},k)=>{
    // More points than pixels would only cost time.
    const skip=Math.max(1,Math.floor(values.length/width*1.5))
    svg.append(node('path',{d:way(values.map((y,i)=>[X(t[i]),Y(y)]).filter((_,i)=>i%skip===0||i===values.length-1)),class:'line',style:'stroke:'+ink[k%4]}))
    if(lines.length>1){svg.append(node('circle',{cx:along,cy:12,r:4,style:'fill:'+ink[k%4]}),node('text',{x:along+9,y:16,class:'axis'},name));along+=26+name.length*6.6}
  })
  if(lines?.length===1)svg.append(node('text',{x:left+6,y:top+10,class:'axis'},lines[0].name))
  points?.forEach(([x,y])=>svg.append(node('circle',{cx:X(x),cy:Y(y),r:4.5,class:'point'})))
  host.replaceChildren(svg)
}
