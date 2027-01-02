import {drum,upright} from '../../inventions/tools.js'
import {ebony,gold,hole,keyboard,walnut} from './parts.js'

const tin=['#c3c8ca','metal'],oak=['#6a4024','wood'],dark=['#4a2b18','wood']
/** One front pipe standing on its foot: x, height of its mouth, r, length of the body. */
function pipe(k,x,y,z,r,h){
  upright(k,[[y-r*3.6,0],[y-r*3.6,r*.24],[y,r],[y,0]],tin,[x,0,z],16);upright(k,[[y,r*.94],[y+r*1.3,r],[y+h,r],[y+h,r*.9],[y+r,r*.8]],tin,[x,0,z],18)
  k.box([x,y+r*.55,z+r*.86],[r*1.25,r*.62,r*.34],hole);k.loft([[[x-r*.7,y+r*.9,z+r*1.02],[x+r*.7,y+r*.9,z+r*1.02],[x,y+r*2.7,z+r*1.02]],[[x-r*.7,y+r*.9,z+r*.8],[x+r*.7,y+r*.9,z+r*.8],[x,y+r*2.7,z+r*.8]]],gold)
}
// The order of the 49 pipes in front: three towers with the largest, four flat fields between them
const places=(()=>{
  const list=[],fields=[[-.86,7,.24,1.5,.1],[-.53,9,.3,1.14,0],[0,9,.36,1.72,.14],[.53,9,.3,1.14,0],[.86,7,.24,1.5,.1]]
  for(const [cx,n,w,top,out] of fields)for(let i=0;i<n;i++){const u=n===1?0:i/(n-1)*2-1,edge=Math.abs(u);list.push({x:cx+u*w/2*.86,z:out*(1-u*u),size:out?(top-.97)*(1-.2*edge):.25*(.7+.3*(cx<0?(1+u)/2:(1-u)/2)),tower:!!out,r:w*.86/n*.46})}
  for(let i=0;i<4;i++)for(const s of [-1,1])list.push({x:s*(.395+i*.034),z:-.01,y:1.34,size:.2-.02*i,r:.0145})
  return list.sort((a,b)=>b.size*b.r-a.size*a.r).slice(0,49)
})()
export const organ={felt:'#4a4f57',look:[14,8,1],glow:.1,
  light:(note,m)=>{const p=places[m.notes.indexOf(note)];return p?[[p.x,(p.y||.94)+p.r,p.z+.1]]:[]},
  draw(k,m){
    k.pad([0,.03,.06],[2.16,.06,.66],['#a79c88','shade'],[],.02)
    // The lower case with the place of the player
    k.box([0,.42,-.1],[1.5,.74,.3],oak);for(const x of [-.68,-.42,.42,.68])k.box([x,.42,.055],[.16,.56,.012],dark)
    k.box([0,.8,-.06],[2.06,.1,.42],oak);for(const y of [.755,.85])k.box([0,y,-.05],[2.1,.016,.47],gold)
    for(const [cx,w,top,out] of [[-.86,.27,1.5,.1],[0,.4,1.72,.14],[.86,.27,1.5,.1]]){
      const round=(y,Y,s,look)=>k.loft([y,Y].map(h=>[...Array.from({length:13},(_,i)=>{const u=i/6-1;return [cx+u*w/2*s,h,(out*(1-u*u)+.05)*s]}),[cx+w/2*s,h,-.24],[cx-w/2*s,h,-.24]]),look)
      round(.78,.88,1,oak);round(.88,.895,1.05,gold);round(top,top+.05,1.02,oak);round(top+.05,top+.066,1.12,gold);round(top+.066,top+.1,1.0,oak)
      for(const s of [-1,1])k.box([cx+s*w/2,(.85+top)/2,-.03],[.022,top-.85,.16],oak)
      k.ball([cx,top+.14,-.02],[.03,.05,.03],gold);upright(k,[[top+.18,0],[top+.18,.02],[top+.28,.003],[top+.3,0]],gold,[cx,0,-.02],12)
    }
    for(const s of [-1,1]){
      k.box([s*.53,1.245,-.06],[.36,.04,.22],oak);k.box([s*.53,1.27,-.05],[.38,.012,.25],gold);k.box([s*.53,1.1,-.17],[.36,.56,.03],dark)
      // Carved leaves above the fields and wings at the sides
      for(let i=0;i<5;i++)k.ring([s*(.37+i*.075),1.2-.012*Math.abs(i-2),.045],.026,.008,gold,[0,0,i],16);k.tube([[s*1,.9,0],[s*1.09,1.05,0],[s*1.04,1.2,0],[s*1.1,1.34,0],[s*1.0,1.46,0]],[[.014,.03],[.03,.02],[.018,.02],[.024,.018],[.008,.012]],gold,{n:10})
    }
    k.box([0,1.25,-.24],[1.98,.9,.04],dark)
    m.notes.forEach((n,i)=>{const p=places[i],y=p.y||.94;pipe(k,p.x,y,p.z,p.r,p.size*.96);m.spot(n,[p.x,y-.05,p.z+p.r],[p.x,y+p.size,p.z+p.r],p.r*1.35)})
    for(const s of [-1,1])for(let i=0;i<7;i++)pipe(k,s*(.38+i*.05),1.32+.03*0,-.06,.012,.16+.02*((i*3)%5))
    // Four manuals, the stops beside them, the pedal and the bench
    for(let j=0;j<4;j++){
      const y=.56+j*.036,z=.28-j*.048;k.box([0,y-.016,z-.05],[.5,.018,.13],dark)
      if(j===1)keyboard(k,m,{from:36,to:84,x:-.2175,y,z,w:.015,long:.075,white:ebony,black:['#e6dcc4','enamel'],thick:.01})
      else{const plain={key:(_,o,draw)=>k.at(o.pivot,[],draw)};keyboard(k,plain,{from:36,to:84,x:-.2175,y,z,w:.015,long:.075,white:ebony,black:['#e6dcc4','enamel'],thick:.01})}
    }
    for(const s of [-1,1]){k.box([s*.3,.64,.13],[.1,.26,.16],oak);for(let r=0;r<6;r++)for(let q=0;q<2;q++)k.turned(drum(0,.022,.008),q%2?gold:walnut,{centre:[s*(.28+q*.04),.55+r*.036,.212],turn:[0,-Math.PI/2,0],n:12})}
    for(let i=0;i<16;i++)k.box([-.225+i*.03,.085,.2],[.014,.02,.24],i%7%2?ebony:['#b08a58','wood']);k.box([0,.3,.48],[.5,.03,.14],oak);for(const s of [-1,1])k.box([s*.24,.18,.48],[.03,.24,.13],oak)
  }}
