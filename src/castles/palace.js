import {GLASS,IRON,PLAIN,frame} from './kit.js'

// Parts of palaces of the 17th to 19th century, on top of the mason in facade.js: figures in groups, pilasters and columns with
// leafy capitals, carved masks, round windows, railings, hoods, doors with round tops, and beams with frieze and cornice.
export function parts(k,m,{stone='#cdbf9f',pale='#c9b797',dark='#544d42',white='#f0eee6'}={}){
  const {block,loose,rows,figure,arch}=m,spot=(f,u,o,y)=>{const [x,z]=f.at(u,o);return [x,y,z]}
  /** A figure, dark or of marble; a group has a second, lower one and a shield. */
  const people=([x,y,z],h,turn,{ink=dark,group=false,arm=false}={})=>{
    const a=turn/57.2958,r=[Math.cos(a),Math.sin(a)];figure(x+(group?r[0]*h*.14:0),y,z+(group?r[1]*h*.14:0),h,{ink,turn,arm,n:6})
    if(group){figure(x-r[0]*h*.24,y,z-r[1]*h*.24,h*.74,{ink,turn:turn-30,arm:!arm,n:6});loose(ink,PLAIN,()=>k.beam([x-r[0]*h*.45,y+h*.12,z-r[1]*h*.45],[x+r[0]*h*.4,y+h*.1,z+r[1]*h*.4],h*.3,h*.24))}
  }
  /** Warriors, a horse and trophies on the attic. */
  const battle=([x,y,z],h,turn)=>{
    const a=turn/57.2958,r=[Math.cos(a),Math.sin(a)],n=[Math.sin(a),-Math.cos(a)],q=(u,v,o=0)=>[x+r[0]*u*h+n[0]*o*h,y+v*h,z+r[1]*u*h+n[1]*o*h]
    loose(dark,PLAIN,()=>{k.beam(q(-1,.12),q(1,.1),h*.7,h*.24);k.beam(q(-.35,.45),q(.4,.62),h*.32,h*.34);k.beam(q(.35,.62),q(.55,1.02),h*.18,h*.2);k.beam(q(.5,1),q(.74,.9),h*.13,h*.14);k.beam(q(.35,.5),q(.6,.3),h*.09);k.beam(q(-.3,.45),q(-.4,.1),h*.12);k.beam(q(.2,.45),q(.25,.1),h*.1);k.beam(q(-.85,.2,.2),q(-.55,.95,.2),h*.05);const [a0,b0,c0]=q(-.7,.25,.35);k.cone(a0,c0,h*.24,h*.2,b0,b0+h*.4,8)})
    for(const [u,o,s,b] of [[-.62,0,.95,true],[.02,.05,.7,false],[.85,.1,.6,true],[0,-.1,1.28,true]])figure(...q(u,s>1?.42:.16,o),h*s*.8,{ink:dark,turn:turn+u*40,arm:b,n:6})
  }
  /** A fluted pilaster with a Corinthian capital. */
  function pilaster(f,u,y0,y1,{w=1.2,out=.2,ink=stone,cap=w*1.45,flutes=5}={}){
    loose(ink,PLAIN,()=>{
      const c=y1-cap,e=w/(flutes+(flutes-1)*.45)
      block(f,u-w*.62,u+w*.62,y0,y0+w*.22,out+.14);block(f,u-w*.56,u+w*.56,y0+w*.22,y0+w*.4,out+.08);block(f,u-w*.48,u+w*.48,y0+w*.4,c,out*.55)
      for(let i=0;i<flutes;i++){const a=u-w/2+i*e*1.45;block(f,a,a+e,y0+w*.4,c,out)}
      block(f,u-w*.48,u+w*.48,c,y1-cap*.14,out);block(f,u-w*.52,u+w*.52,c,c+cap*.07,out+.06)
      for(const [n,low,high,o] of [[3,.08,.42,.16],[2,.36,.68,.24]])for(let i=0;i<n;i++){const a=u-w/2+(i+.5)*w/n;block(f,a-w*.15,a+w*.15,c+cap*low,c+cap*high,out+o,-.1,out)}
      for(const s of [-1,1])block(f,u+s*w*.44-w*.17,u+s*w*.44+w*.17,c+cap*.62,c+cap*.86,out+.28,-.1,out+.12)
      block(f,u-w*.68,u+w*.68,y1-cap*.14,y1,out+.24)
    })
  }
  /** A cartouche or mask with leaves to both sides, r its reach. */
  const mask=(f,u,y,r,ink=pale)=>loose(ink,PLAIN,()=>{const q=(a,b,o=.14)=>spot(f,u+a*r,o,y+b*r),[x,b,z]=q(0,-.1,.2);k.cone(x,z,r*.2,r*.34,b-r*.35,b,7);k.cone(x,z,r*.34,r*.16,b,b+r*.45,7);for(const s of [-1,1]){k.beam(q(s*.2,.2),q(s*.75,.28),r*.34,.2);k.beam(q(s*.75,.28),q(s*1,-.25),r*.26,.18);k.beam(q(s*.95,-.2),q(s*1.02,-.8),r*.18,.14)}})
  /** A round window with a carved ring, wings above and a drop below. b: half its height if it is oval. */
  function eye(f,u,y,a=.85,b=a){
    const p=(t,q,o)=>spot(f,u+Math.cos(t)*a*q,o,y+Math.sin(t)*b*q),n=16,at=i=>i/n*6.2832
    loose('#4b5358',GLASS,()=>k.polygon(Array.from({length:n},(_,i)=>p(at(i),1,.03))))
    // A flat strip between two radii and angles.
    const strip=(s,t,q0,q1,o0,o1=o0)=>k.quad(p(s,q1,o1),p(t,q1,o1),p(t,q0,o0),p(s,q0,o0))
    loose(white,PLAIN,()=>{for(let i=0;i<8;i++){strip(at(i*2)-.04,at(i*2)+.04,.3,1,.05);strip(at(i*2),at(i*2+2),.56,.64,.055);strip(at(i*2),at(i*2+2),.24,.32,.055)}})
    loose(stone,PLAIN,()=>{
      for(let i=0;i<n;i++){strip(at(i),at(i+1),1,1.04,.03,.2);strip(at(i),at(i+1),1.04,1.2,.2);strip(at(i),at(i+1),1.2,1.45,.2,.02)}
      const q=(c,d,o=.16)=>spot(f,u+c,o,y+d),[x,h,z]=q(0,b*1.55,.22);k.cone(x,z,.16,.2,h-.12,h+.12,7);k.cone(x,z,.2,.08,h+.12,h+.34,7)
      for(const s of [-1,1]){k.beam(q(s*.15,b*1.5),q(s*.75,b*1.62),.22,.12);k.beam(q(s*.7,b*1.62),q(s*1.12,b*1.86),.14,.1)}
      block(f,u-.3,u+.3,y-b*1.75,y-b*1.35,.22,-.1,.12);block(f,u-.15,u+.15,y-b*2.05,y-b*1.75,.16,-.1,.04)
    })
  }
  /** An iron railing before a window. */
  const iron=(f,u,w,y,h=.95,out=.42)=>loose('#3c3b38',IRON,()=>{const q=(a,b,o)=>spot(f,u+a,o,y+b),e=w/2;for(const b of [.08,h*.8,h])k.beam(q(-e,b,out),q(e,b,out),.05,.05);for(const s of [-e,e])k.beam(q(s,h,0),q(s,h,out),.05,.05);const n=Math.round(w/.2);for(let i=0;i<=n;i++){const c=-e+w*i/n;k.quad(q(c-.03,.08,out),q(c+.03,.08,out),q(c+.03,h,out),q(c-.03,h,out))}})
  /** A curved hood on two brackets with a filled field below it. */
  const hood=(f,u,y,w,rise,{ink=stone,out=.42,n=6}={})=>loose(ink,PLAIN,()=>{
    const q=(a,b,o)=>spot(f,u+a,o,b),c=i=>[-w/2+w*i/n,y+.3+rise*Math.sin(i/n*Math.PI)]
    block(f,u-w/2,u+w/2,y,y+.22,out);k.polygon([q(-w/2,y+.2,.12),q(w/2,y+.2,.12),...Array.from({length:n+1},(_,i)=>q(c(n-i)[0],c(n-i)[1],.12))])
    for(let i=0;i<n;i++)k.beam(q(...c(i),out*.5),q(...c(i+1),out*.5),out,.2)
    for(const s of [-1,1])block(f,u+s*w*.42-.13,u+s*w*.42+.13,y-.65,y,out*.8,-.1,.1)
  })
  /** A tall opening with a round top, its moulded frame and white bars. */
  const door=(f,u,w,h,{y=.04,ink=stone,bars=[4,8,white],foot=0}={})=>{const o=rows(f,[[y,[u],{n:1,w,h,kind:'round',over:false,sill:false,ink,back:'glass',deep:.4,bars}]]);loose(ink,PLAIN,()=>{arch(f,u,foot,y+h-w/2,w/2+.02,.3,.12,8);arch(f,u,foot,y+h-w/2,w/2+.3,.12,.2,8)});return o}
  /** Architrave, frieze and cornice, scale 1 for the high fronts. a, b: 1 where the corner at that end stands out. */
  const beam=(f,a,b,y,z=1,{ink=stone,blocks=true}={})=>loose(ink,PLAIN,()=>{
    const e=(v,h,o,l=o)=>block(f,-o*z*a,f.long+o*z*b,y+v*z,y+(v+h)*z,o*z,-.1,l*z)
    e(0,.35,.16);e(.35,.4,.22);e(.75,.14,.34,.24);e(.89,.95,.14);e(1.84,.18,.3,.16);e(2.02,.3,.34);e(2.55,.2,1.02);e(2.75,.25,1.3,1.05)
    if(blocks){const n=Math.max(1,Math.round(f.long/(.86*z)));for(let i=0;i<n;i++){const u=(i+.5)*f.long/n;block(f,u-.17*z,u+.17*z,y+2.28*z,y+2.56*z,.92*z,-.05,.5*z)}}
  })
  /** A round column with a leafy capital. */
  const column=(x,z,r,y0,y1,{ink=stone,turn=0}={})=>loose(ink,PLAIN,()=>{const c=y1-r*2.3;k.box(frame(x,z,turn),r*2.9,r*2.9,y0,y0+r*.5);k.cone(x,z,r*1.35,r*1.1,y0+r*.5,y0+r*1.1,10,{under:false});k.cone(x,z,r,r*.86,y0+r*1.1,c,10,{under:false});k.cone(x,z,r*.9,r*1.25,c,c+r*1.1,8,{under:false});k.cone(x,z,r*1.05,r*1.5,c+r*.95,c+r*1.95,8);k.box(frame(x,z,turn),r*2.9,r*2.9,y1-r*.35,y1)})
  return {spot,people,battle,pilaster,mask,eye,iron,hood,door,beam,column}
}
