import {facesOf} from './facade.js'
import {GLASS,PLAIN,PLASTER,rect,SLATE} from './kit.js'

/** What plastered palaces share: windows with a painted frame, roofs with a ridge, chimneys. kit: the kit of kit.js; m: its mason of facade.js; cap: that of caps.js; then the colours. */
export function fronts(k,m,cap,{rim:edge='#f1ede2',flue:shaft='#ece0c4',roof='#9d5945'}={}){
  const {block,loose}=m,on=(q,y)=>[q[0],q[1],y],P=(f,u,y,o=0)=>{const [x,z]=f.at(u,o);return [x,y,z]}
  /** A ring in the order that solid() and facesOf() want. */
  const ccw=r=>r.reduce((s,q,i)=>{const n=r[(i+1)%r.length];return s+q[0]*n[1]-n[0]*q[1]},0)>0?[...r].reverse():r
  const square=(x,z,w,d=w,turn=0)=>ccw(rect({x,z,turn,ux:Math.sin(turn/57.3),uz:-Math.cos(turn/57.3)},w,d))
  /** A thin sheet before a face, o metres out. */
  const plate=(f,u0,u1,y0,y1,o)=>k.quad(P(f,u0,y0,o),P(f,u1,y0,o),P(f,u1,y1,o),P(f,u0,y1,o))
  /** Places of windows along l metres, about every so many. */
  const spread=(l,step,pad=step/2)=>{const n=Math.max(1,Math.round((l-2*pad)/step));return Array.from({length:n+1},(_,i)=>pad+(l-2*pad)*i/n)}
  /** An opening for solid() by its middle at u, y, with a painted frame and glazing bars [across, up]. blind: panes before a wall that has no opening. */
  function glass(f,u,y,w,h,{rim=edge,bars=[2,3],kind='rect',deep=.26,back='pane',e=.13,blind=false}={}){
    const a=u-w/2,b=u+w/2,c=y-h/2,d=y+h/2,o=blind?.07:.05-deep
    if(blind)loose('#363e45',GLASS,()=>plate(f,a,b,c,d,.04))
    if(rim)loose(rim,PLAIN,()=>{
      const t=blind?.08:.04;plate(f,a-e,a,c-e,d+e,t);plate(f,b,b+e,c-e,d+e,t);plate(f,a,b,d,d+e,t);plate(f,a-e*1.6,b+e*1.6,c-e*1.5,c,t+.05)
      if(bars){for(let i=1;i<bars[0];i++)plate(f,a+w*i/bars[0]-.05,a+w*i/bars[0]+.05,c,d-(kind==='rect'?0:w*.3),o);for(let i=1;i<bars[1];i++)plate(f,a,b,c+h*i/bars[1]-.04,c+h*i/bars[1]+.04,o+.01)}
    })
    return [f.at(u),c,kind,w,h,deep,back]
  }
  /** A roof over a ring with a ridge from a to b, both [x, z, y]. mid: points of the ridge between them. */
  function hip(ring,y,a,b,{over=.55,ink=roof,mid=[]}={}){
    const line=[a,...mid,b],end=q=>line.reduce((best,e,i)=>Math.hypot(q[0]-e[0],q[1]-e[1])<Math.hypot(q[0]-line[best][0],q[1]-line[best][1])?i:best,0)
    cap(ring.map((q,i)=>{const r=ring[(i+1)%ring.length],s=end(q),t=end(r),way=[];for(let j=t;j!==s;j+=Math.sign(s-t))way.push(line[j]);return [on(q,y),on(r,y),...way,line[s]]}),y-.1,{ink,over,skirt:{ink,kind:SLATE}})
  }
  /** A plain chimney. */
  const flue=(x,z,y0,y1,w=1.1,turn=0,ink=shaft)=>{k.using({ink,kind:PLASTER},()=>k.solid(square(x,z,w,w*1.7,turn),y0,y1));loose('#6a6761',PLAIN,()=>k.solid(square(x,z,w*1.25,w*1.95,turn),y1,y1+.2))}
  /** A cornice around a ring under the eaves. */
  const cornice=(ring,y,{ink=edge,skip=[],h=.33,out=.3}={})=>loose(ink,PLAIN,()=>facesOf(ring).forEach((f,i)=>!skip.includes(i)&&f.long>2&&block(f,-.1,f.long+.1,y-h-.02,y-.02,out,-.1,.08)))
  return {P,on,ccw,square,plate,spread,glass,hip,flue,cornice}
}
