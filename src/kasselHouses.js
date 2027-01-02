import {box,gable,put,back,side,PLAIN} from './cityModel.js'
import {saxonHouse} from './saxonHouses.js'
import {chimney} from './parisHouses.js'
import {roofDetail,shopFront} from './streetLife.js'

// The dwelling houses of Kassel between 1770 and 1943, for src/cityView.js. Most follow src/saxonHouses.js. In the Old Town, the
// Unterneustadt and the villages stood houses of timber: storeys that jut out one above the other, dark beams around light panels, and a steep
// gable to the street. Their streets are known, single houses are not.
const hex=v=>[1,3,5].map(i=>parseInt(v.slice(i,i+2),16)/255),list=text=>text.split(' ').map(hex)
const panels=list('#e3d9bf #d8c8a2 #e8e0cc #cfc3a6 #d9c7a8 #c9bfa9 #dccfae #d3b993'),slated=list('#8b8f90 #7d8284'),beams=list('#4a3527 #55402f #3f2f26 #6a3b2c'),tiles=list('#8f4f3a #7f4836 #9b5a43 #88523f #74443a')
const pick=(l,v)=>l[Math.floor(v*97)%l.length],glass=hex('#39424a'),white=hex('#ded8c8')
/** Is a house one of timber? */
export const timbered=({first=1740,h,sure=1})=>first<1600&&h<15.5&&sure!==3

export function kasselHouse(m,house,ground,style,near=2,edges,mark){
  if(!timbered(house)||mark)return saxonHouse(m,house,ground,style,near,edges,mark)
  const {x,z,ux,uz,h,tint}=house,luck=tint*13%1,whole={x,z,ux,uz,l:house.l,w:house.w},front={...whole},{l,w}=whole
  const at=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]].map(([a,b])=>{const [px,,pz]=put(whole,a*l,b*w,0);return ground(px,pz)}),y=(Math.max(...at)+Math.min(...at))/2,low=Math.min(...at)-1
  const n=Math.max(1,Math.round(h/2.9)),storey=h/n,wall=pick(luck>(house.clad??.9)?slated:panels,tint),beam=pick(beams,luck*7%1),roof=pick(house.roofs||tiles,luck*3%1),plain=luck>(house.bare??.72)
  const jut=n>1?.28:0,out=k=>k&&jut*k-.3
  if(edges){
    const b=w/2+out(n-1),turned=l<9.5&&w<16,rise=turned?Math.min(l*.72,7):Math.min(w*.52,7)
    roofDetail(edges,turned?side(front):front,turned?2*b:l,turned?l:2*b,y,{top:y+h,rise,ink:roof,wall,luck,gutter:!turned,hatch:!turned})
    if(n>2&&luck>.5)shopFront(edges,front,l,w+.5,y,storey,Math.max(2.4,l/Math.max(1,Math.round(l/3))),tint*29%1)
    return
  }
  // Stone below, storeys of timber above, each a little wider towards the street and the yard.
  for(let k=0;k<n;k++){
    const y0=k?y+k*storey:low,y1=y+(k+1)*storey,b=w/2+out(k),ink=k||n<2?wall:pick(panels,luck*5%1)
    if(!near){if(k===n-1)box(m,front,-l/2,l/2,-b,b,low,y1,wall,null,PLAIN);continue}
    box(m,front,-l/2,l/2,-b,b,y0,y1,ink,null,PLAIN)
    if(near<1)continue
    const count=Math.max(2,Math.round(l/1.5)),d=l/count
    for(const g of [front,back(front)]){
      const pane=(a0,a1,q0,q1,c,o)=>m.quad(put(g,a0,b+o,q0),put(g,a1,b+o,q0),put(g,a1,b+o,q1),put(g,a0,b+o,q1),c)
      const v=y+k*storey
      if(k&&!plain){
        pane(-l/2,l/2,v,v+.24,beam,.05);pane(-l/2,l/2,v+storey*.36,v+storey*.36+.13,beam,.04);pane(-l/2,l/2,y1-.18,y1,beam,.05)
        for(let i=0;i<=count;i++){const a=Math.max(-l/2+.09,Math.min(l/2-.09,-l/2+i*d));pane(a-.09,a+.09,v,y1,beam,.045)}
        // Braces in the outer fields.
        for(const s of [-1,1]){const a=s*(l/2-.1),e=s*(l/2-d+.1),p=[put(g,a,b+.05,v+.2),put(g,a-s*.22,b+.05,v+.2),put(g,e,b+.05,y1-.2),put(g,e+s*.22,b+.05,y1-.2)];s>0?m.quad(p[1],p[0],p[3],p[2],beam):m.quad(p[0],p[1],p[2],p[3],beam)}
      }
      for(let i=0;i<count;i++){
        if(count>3&&k&&!plain&&(i===0||i===count-1))continue
        const a=-l/2+(i+.5)*d,door=!k&&i===Math.floor(luck*count),q0=v+(door?0:storey*.4),q1=v+storey*.84,r=Math.min(.5,d*.36)
        if(door){pane(a-.6,a+.6,v,v+2.1,beam,.04);continue}
        pane(a-r-.08,a+r+.08,q0-.08,q1+.08,white,.06);pane(a-r,a+r,q0,q1,glass,.075)
      }
    }
  }
  // Narrow houses turn their gable to the street, wide ones their eaves with a dormer.
  const b=w/2+out(n-1),top=y+h
  if(near>0){const t=l<9.5&&w<16?Math.min(l*.72,7):Math.min(w*.52,7);chimney(m,front,(luck-.5)*l*.24,w*.12,.9,top+t*.35,top+t+.9,near)}
  if(l<9.5&&w<16){const g=side(front);gable(m,g,-b-.25,b+.25,-l/2-.2,l/2+.2,top,Math.min(l*.72,7),roof,wall);
    if(near>=1&&!plain){const t=Math.min(l*.72,7);for(const c of [front,back(front)])for(const [q,half] of [[.05,.46],[.36,.3],[.66,.15]]){const v=top+t*q;m.quad(put(c,-l*half,b+.3,v),put(c,l*half,b+.3,v),put(c,l*half,b+.3,v+.16),put(c,-l*half,b+.3,v+.16),beam);if(half>.2)for(const a of half>.4?[-l*.17,l*.17]:[0])m.quad(put(c,a-.36,b+.31,v+.5),put(c,a+.36,b+.31,v+.5),put(c,a+.36,b+.31,v+1.45),put(c,a-.36,b+.31,v+1.45),glass)}}
  }else{
    const t=Math.min(w*.52,7);gable(m,front,-l/2-.15,l/2+.15,-b-.3,b+.3,top,t,roof,wall)
    if(near>=1){const dl=Math.min(3.4,l*.4);for(const c of [front,back(front)]){const g=side({...c});box(m,c,-dl/2,dl/2,b-2.6,b+.05,top-.2,top+2.2,wall,null,PLAIN);gable(m,g,b-3.6<0?0:b-3.6,b+.25,-dl/2-.15,dl/2+.15,top+2.2,dl*.55,roof,wall);m.quad(put(c,-.45,b+.1,top+.7),put(c,.45,b+.1,top+.7),put(c,.45,b+.1,top+1.8),put(c,-.45,b+.1,top+1.8),glass)}}
  }
}
