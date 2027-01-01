import {language} from './i18n.js'
import {shipSize} from './shipSize.js'
import {drawSprite,drawWake,warship} from './shipSprites.js'
import {free,tappable,write} from './vectorMap.js'

// Ships of the campaigns that play by day, drawn as small pictures of the 3D models. A squadron is a route with a crew:
//   crew   {count,ships:[[name,guns or picture,id in the register]]}, count for the ships of the line where the sources name only some
//   ship   her place on the screen, way her course there, sailing whether she is under way, sunk once she is lost
const halo='#fbf5e4',serif='Georgia,"Times New Roman",serif'
/** How many ships of a squadron show at so many pixels per degree. Close up it is all of them. */
export const shown=(size,all)=>size>170?all:Math.min(all,Math.max(1,Math.round(size**.62*.62)))
/** Places in a squadron as shares of the width of a ship, ahead and to the side: the flagship leads, the others follow in a block. */
export function formation(n){
  const rows=[[0,0]],wide=n<5?2:n<11?3:n<18?4:5
  for(let i=1;i<n;i++){
    const row=Math.floor((i-1)/wide)+1,inRow=Math.min(wide,n-1-(row-1)*wide),k=(i-1)%wide
    rows.push([-row*.92-(k%2?.2:0),(k-(inRow-1)/2)*.62])
  }
  return rows
}
const total=({count,ships})=>Math.max(count,ships.length)

/** Where a squadron lay longest, as the time in the middle of that stay. One that never waits stands at the end of its course. */
export function restOf({keys}){
  let best=keys.at(-1)[0],long=0
  keys.slice(1).forEach(([minutes,way],i)=>{
    const [from,before]=keys[i]
    if(way-before<.3&&minutes-from>long){long=minutes-from;best=(minutes+from)/2}
  })
  return best
}

/** Draws the squadrons of a map with their names. navy tells the pictures of a side, redraw is called when a picture has loaded. */
export function drawSquadrons(ctx,view,fleet,boxes,{size,navy,redraw}){
  const {w,h}=view,scale=view.projection.scale(),german=Number(language==='de'),full=(w<600?96:122)*shipSize(scale),signs=[]
  const inside=([x,y])=>x>-full*2&&x<w+full*2&&y>-full*2&&y<h+full*2
  // Every squadron first gets room for its flagship, the largest one first. Where two lie at the same place, the smaller one
  // moves aside and a line leads to its place. Then all grow in turn as long as they do not cover each other.
  const spread=group=>[Math.min(...group.map(s=>s.x-s.wide*.36)),Math.min(...group.map(s=>s.y-s.wide*.5)),Math.max(...group.map(s=>s.x+s.wide*.36)),Math.max(...group.map(s=>s.y+s.wide*.16))]
  const place=({r,x,y,list},n)=>{
    const [dx,dy]=r.way,long=Math.hypot(dx,dy)||1,ux=dx/long,uy=dy/long
    return formation(n).map(([ahead,side],i)=>{
      const {key,size:large}=warship(list[i][1],navy(r))
      return {x:x+(ux*ahead-uy*side)*full*.62,y:y+(uy*ahead+ux*side)*full*.42,wide:full*large,key,name:list[i][0]}
    })
  }
  for(const r of fleet.filter(r=>inside(r.ship)).sort((a,b)=>total(b.crew)-total(a.crew))){
    const [x,y]=r.ship,{ships,count}=r.crew,sign={r,x,y,all:[],list:ships.length?ships:Array.from({length:Math.min(count,8)},()=>['',74])}
    signs.push(sign)
    if(r.sunk)continue
    for(const [right,down] of [[0,0],[0,.62],[0,-.62],[.7,.2],[-.7,.2],[.7,-.5],[-.7,-.5],[0,1.2],[0,-1.2],[1.3,.4],[-1.3,.4]]){
      const at={...sign,x:x+right*full,y:y+down*full},all=place(at,1),area=spread(all)
      if(!free(signs.flatMap(o=>o.area?[o.area]:[]),area))continue
      Object.assign(sign,{x:at.x,y:at.y,all,area,aside:right||down})
      break
    }
  }
  for(let open=signs.filter(s=>s.area),n=2;open.length;n++)open=open.filter(sign=>{
    if(n>shown(size,sign.list.length))return false
    const all=place(sign,n),area=spread(all)
    if(!free(signs.flatMap(o=>o!==sign&&o.area?[o.area]:[]),area))return false
    Object.assign(sign,{all,area})
    return true
  })
  for(const {r,x,y,aside} of signs)if(aside){
    ctx.beginPath();ctx.moveTo(...r.ship);ctx.lineTo(x,y)
    ctx.strokeStyle=halo;ctx.lineWidth=3.4;ctx.stroke()
    ctx.strokeStyle=r.colour;ctx.lineWidth=1.4;ctx.stroke()
    dot(ctx,...r.ship,r.colour,3.2)
  }
  const queue=signs.flatMap(({r,all})=>all.map(s=>({...s,r}))).sort((a,b)=>a.y-b.y)
  if(queue.length){
    ctx.save()
    for(const s of queue)if(s.r.sailing)drawWake(ctx,s.x,s.y,s.wide,s.r.way)
    ctx.restore()
    for(const s of queue)drawSprite(ctx,s.key,s.x,s.y,s.wide,s.r.way,redraw)
  }
  ctx.textBaseline='middle';ctx.textAlign='left'
  for(const {area} of signs)if(area)boxes.push(area)
  for(const {r,x,y,area,all} of signs){
    if(r.sunk)cross(ctx,x,y,r.colour)
    else if(!area)dot(ctx,x,y,r.colour,5)
    const [a,b,c,d]=area||[x-6,y-6,x+6,y+6],name=r.names[german],n=total(r.crew)
    const second=r.sunk?german?'verloren':'lost':n>1?n+(german?' Schiffe':' ships'):''
    ctx.font=`700 12.5px ${serif}`
    const wide=ctx.measureText(name).width
    ctx.font=`italic 11px ${serif}`
    const more=second?ctx.measureText(second).width+6:0,whole=wide+more,mid=(a+c)/2
    const spot=[[mid-whole/2,d+9],[mid-whole/2,b-9],[c+5,y-4],[a-5-whole,y-4],[c+5,d],[a-5-whole,d],[mid-whole/2,d+23],[mid-whole/2,b-23]].map(([left,line])=>[left-2,line-7,left+whole+2,line+7])
      .find(box=>box[0]>2&&box[2]<w-2&&box[1]>2&&box[3]<h-2&&free(boxes,box))
    if(spot){
      boxes.push(spot)
      const line=(spot[1]+spot[3])/2
      ctx.font=`700 12.5px ${serif}`;write(ctx,name,spot[0]+2,line,r.colour,halo,3.4)
      if(second){ctx.font=`italic 11px ${serif}`;write(ctx,second,spot[0]+8+wide,line,'#33211a',halo,3)}
    }
    r.about.crew=r.crew
    tappable(view,r.about,{box:area||[x-12,y-12,x+12,y+12]})
    if(spot)tappable(view,r.about,{box:spot})
    // Close up each ship has her own name.
    if(size>170&&all.length>1){
      ctx.font=`italic 10px ${serif}`
      for(const s of all)if(s.name){
        const half=ctx.measureText(s.name).width/2,box=[s.x-half-1,s.y+s.wide*.1,s.x+half+1,s.y+s.wide*.1+11]
        if(box[0]<2||box[2]>w-2||box[3]>h-2||!free(boxes.names||[],box))continue
        ;(boxes.names??=[]).push(box)
        write(ctx,s.name,s.x-half,s.y+s.wide*.1+5.5,'#33211a',halo,2.6)
      }
    }
  }
}
function cross(ctx,x,y,colour){
  ctx.beginPath()
  ctx.moveTo(x-5,y-5);ctx.lineTo(x+5,y+5);ctx.moveTo(x+5,y-5);ctx.lineTo(x-5,y+5)
  ctx.strokeStyle=halo;ctx.lineWidth=6;ctx.stroke()
  ctx.strokeStyle=colour;ctx.lineWidth=3;ctx.stroke()
}
function dot(ctx,x,y,colour,wide){
  ctx.beginPath()
  ctx.arc(x,y,wide,0,7)
  ctx.fillStyle=colour;ctx.fill()
  ctx.strokeStyle=halo;ctx.lineWidth=2;ctx.stroke()
}
