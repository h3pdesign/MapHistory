import {pave,surveyed} from './survey.js'
import {face,facesOf,mason} from './facade.js'
import {parts} from './palace.js'
import {clearOf,round,turned,valois} from './valois.js'
import {ASHLAR,CLOTH,EARTH,frame,GLASS,grow,IRON,PAVING,PLAIN,SLATE,WATER} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser; 0 is 34 m above the sea, the level of the Cour Napoléon.
// Three frames, each with u along the palace towards the east and v towards the Seine: A for the Cour Napoléon with the pyramid in the
// middle, B for the Cour Carrée around its fountain, R for the wing on the rue de Rivoli, which runs at an angle to both.
const A=turned(-98.6,-34.7,110.3),B=turned(100,37,108.9),R=turned(-38.8,-160.3,115.9),Q=turned(-98.6,-34.7,110.1)
const STONE='#e3d7bc',TRIM='#eae0ca',OLD='#d6c9ab',OLDTRIM='#dfd3b8',PALE='#e9e0cd',SLATES='#59616b',LEAD='#8b949c',ZINC='#a4abaf',CREST='#3f4644',WHITE='#c9c4b6',WOODEN='#7f6f58',GRANITE='#c3beb3'
const G0=0,G1=1.1
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[54,-118],[-40,-168],[-376,-325],[-520,-60],[-490,-10],[-250,64],[-46,140],[-22,112],[-14,85],[-6,94],[150,148],[208,-20],[185,-28],[40,-66]],[[-45,-215],[-10,-215],[-10,-180],[-45,-180]]]
const story=(name,text)=>({item:{name,text}}),SIDES=[-1,1],range=(n,a,e)=>Array.from({length:n},(_,i)=>a+i*e),TAU=6.2832
const sides=ring=>facesOf([...ring].reverse())
const spread=(a,b,n)=>range(n,a+(b-a)/n/2,(b-a)/n)

function more(k,ground,p,data){
  pave(data,A.ring([[-100,-62],[126,-62],[126,63],[-100,63]]));pave(data,B.ring([[-61,-61],[61,-61],[61,61],[-61,61]]));pave(data,B.ring([[92,-90],[112,-90],[112,90],[92,90]]))
  build(k,[...wings,pyramid,courts,streets],ground)
}
const wings=[horloge,carree,colonnade,seine,north,napoleon,corners,connectors,rivoli,quay,backs]
function build(k,list,ground){
  k.using({ink:STONE,kind:ASHLAR},()=>{
    const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:CREST}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:SLATES,lead:LEAD}),q=parts(k,m,{stone:TRIM,pale:PALE,dark:'#d9ceb6'}),t=tools(k,m,o,q)
    for(const part of list)part(k,m,o,t,q,ground)
  })
}
function west(k,m,o,t){
  const rows=[[1.6,5.2,1.9,'round'],[12.2,3.9,1.7]]
  const wing=(V,u0,v0,u1,v1,y,top,n)=>{t.wall(V.box(u0,v0,u1,v1),-3,y,[V.F(u0,v1,u1,v1),V.F(u1,v0,u0,v0)].flatMap(f=>t.plain(f,n,rows)));t.roof(V,u0,v0,u1,v1,y+.1,top,{flat:4.4,ends:0})}
  wing(Q,-350,126.4,-248,141.4,20.4,26.4,17);wing(Q,-248,109,-187,142,23.4,29,10);wing(Q,-187,126.4,-121,141.4,20.4,26.4,11);wing(R,-334,-1,-212,27,24.4,28,20)
  for(const [V,u0,v0,u1,v1] of [[Q,-376,119,-350,149],[R,-361,-2,-334,29]]){
    const box=V.box(u0,v0,u1,v1);t.wall(box,-3,28,sides(box).flatMap(f=>t.plain(f,4,[...rows,[20.6,3,1.6]])));t.roof(V,u0,v0,u1,v1,28.1,43,{flat:4.6});for(const u of [u0+2,u1-2])for(const v of [v0+5,v1-5])t.chim(V,u,v,28,38,1.6,2.6)
  }
}
/** The palace alone, without courts and streets, for the city in src/parisLater3d.js. The pyramid opened in 1989. */
// It adds the long wings to the west, up to the pavilions of Flora and Marsan, plainly on their measured outline.
export const palace=k=>{build(k,[...wings,west]);k.using({span:[1989,1e4]},()=>build(k,[pyramid]))}

function tools(k,m,o,q){
  const {loose,block}=m,{spot,lines,up}=o
  const wall=(ring,y0,y1,open=[],{ink=STONE,kind=ASHLAR,top=[ZINC,CLOTH]}={})=>k.using({ink,kind},()=>k.solid(ring,y0,y1,{openings:open,top,under:false}))
  const strip=(f,a,b,y0,y1,out)=>k.quad(spot(f,a,out,y0),spot(f,b,out,y0),spot(f,b,out,y1),spot(f,a,out,y1))
  /** A window: its opening; frame, sash bars and hood are drawn before it. k: rect, round or segment. */
  function win(f,u,y,w,h,{k:kind='rect',hood,rim=.22,deep=.45,cols=2,rows=3,back='pane',ink=TRIM,sash=WHITE,sill=false,con=false}={}){
    loose(sash,PLAIN,()=>{const d=.06-deep,top=y+h-(kind==='round'?w*.16:kind==='segment'?w*.12:0);for(let i=1;i<cols;i++){const c=u-w/2+w*i/cols;strip(f,c-.05,c+.05,y,top,d)}for(let i=1;i<rows;i++){const c=y+h*i/rows;strip(f,u-w/2,u+w/2,c-.04,c+.04,d)}for(const s of SIDES)strip(f,u+s*(w/2-.05)-.05,u+s*(w/2-.05)+.05,y,kind==='rect'?y+h:y+h-w*.4,d)})
    loose(ink,PLAIN,()=>{
      if(rim&&rim<.2){for(const s of SIDES)strip(f,u+s*(w/2+rim/2)-rim/2,u+s*(w/2+rim/2)+rim/2,y,y+h+rim,.04);strip(f,u-w/2,u+w/2,y+h-(kind==='rect'?0:w*.02),y+h+rim,.04)}else if(rim){for(const s of SIDES)block(f,u+s*(w/2+rim/2)-rim/2,u+s*(w/2+rim/2)+rim/2,y,kind==='round'?y+h-w/2:y+h,.08);if(kind==='round')m.arch(f,u,y+h-w/2,y+h-w/2,w/2,rim,.08,6);else block(f,u-w/2-rim,u+w/2+rim,y+h,y+h+rim,.08)}
      if(sill)block(f,u-w/2-.3,u+w/2+.3,y-.22,y,.2)
      if(hood){
        const e=w/2+.55,b=y+h+rim+.4,p=(a,c,d=.42)=>spot(f,u+a,d,c);block(f,u-e,u+e,b,b+.2,.42)
        if(con)for(const s of SIDES)block(f,u+s*(e-.2)-.14,u+s*(e-.2)+.14,b-.55,b,.3,-.05,.1)
        if(hood==='tri'){const r=e*.42;k.polygon([p(-e,b+.2,.12),p(e,b+.2,.12),p(0,b+.2+r,.12)]);for(const s of SIDES)k.beam(p(s*e,b+.28,.2),p(0,b+.28+r,.2),.44,.17)}
        if(hood==='arc'){const r=e*.36,c=i=>[-e+2*e*i/6,b+.25+r*Math.sin(i/6*Math.PI)];k.polygon([p(-e,b+.2,.12),p(e,b+.2,.12),...range(5,5,-1).map(i=>p(...c(i),.12))]);for(let i=0;i<6;i++)k.beam(p(...c(i),.2),p(...c(i+1),.2),.44,.17)}
      }
    })
    return [[f.at(u),y,kind,w,h,deep,back]]
  }
  /** A dark opening one can look into; ring: a round one. */
  const hole=(f,u,y,w,h,kind='round',deep=2.4,back='dark')=>{loose(TRIM,PLAIN,()=>{if(kind==='ring')m.arch(f,u,y+h/2,y+h/2,w/2,.24,.12,12,0,360);else if(kind==='round')m.arch(f,u,y,y+h-w/2,w/2,.34,.12,10);else for(const s of SIDES)block(f,u+s*(w/2+.12)-.12,u+s*(w/2+.12)+.12,y,y+h,.1)});return [[f.at(u),y,kind,w,h,deep,back]]}
  /** A flat pilaster with base and capital. */
  const pil=(f,u,y0,y1,w=.8,out=.22,ink=TRIM)=>loose(ink,PLAIN,()=>{const c=w*1.05;block(f,u-w*.62,u+w*.62,y0,y0+w*.45,out+.1);block(f,u-w/2,u+w/2,y0+w*.45,y1-c,out);block(f,u-w*.76,u+w*.76,y1-c,y1,out+.26,-.1,out)})
  /** A column before a face, on a pedestal that starts at y; beam: the entablature that breaks forward above it. */
  const col=(f,u,out,r,y0,y1)=>{const [x,z]=f.at(u,out),c=y1-r*2.1,e={under:false,over:false},g=frame(x,z,f.turn);loose(TRIM,PLAIN,()=>{k.box(g,r*2.8,r*2.8,y0,y0+r*.5);k.cone(x,z,r*1.3,r*1.02,y0+r*.5,y0+r*1.05,9,e);k.cone(x,z,r,r*.86,y0+r*1.05,c,9,e);k.cone(x,z,r*.9,r*1.4,c,y1-r*.35,9,e);k.solid([[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+(g.ux*a-g.uz*b)*r*1.42,z+(g.uz*a+g.ux*b)*r*1.42]),y1-r*.35,y1)})}
  /** Mouldings of a full entablature with its top at y. */
  const beam=(f,y,h=1.4,out=.55,own)=>lines(f,f.long<3?[[y-h,h*.8,out*.2],[y-h*.22,h*.22,out]]:[[y-h,h*.22,out*.22],[y-h*.78,h*.4,out*.12],[y-h*.38,h*.16,out*.55],[y-h*.2,h*.2,out]],{from:-out*.5,to:f.long+out*.5,...own})
  /** Small blocks below a cornice. */
  const teeth=(f,y,{every=1.7,out=.5,h=.28,from=0,to=f.long}={})=>loose(TRIM,PLAIN,()=>{const n=Math.round((to-from)/every);for(let i=0;i<n;i++){const u=from+(i+.5)*(to-from)/n;strip(f,u-.16,u+.16,y-h,y,out);k.quad(spot(f,u-.16,.02,y-h),spot(f,u+.16,.02,y-h),spot(f,u+.16,out,y-h),spot(f,u-.16,out,y-h));for(const s of SIDES){const a=spot(f,u+s*.16,.02,y-h),b=spot(f,u+s*.16,out,y-h),c=spot(f,u+s*.16,out,y),d=spot(f,u+s*.16,.02,y);s>0?k.quad(b,a,d,c):k.quad(a,b,c,d)}}})
  /** A balustrade; the balusters are square, so that long ones stay light. */
  const rail=(f,a,b,y,{h=1.05,every=5,step=.82,out=-.25,ink=TRIM}={})=>loose(ink,PLAIN,()=>{
    const n=Math.max(1,Math.round((b-a)/every)),e=(b-a)/n;block(f,a,b,y,y+h*.18,out+.2,out-.2);block(f,a,b,y+h*.82,y+h,out+.22,out-.22);for(let i=0;i<=n;i++){const u=Math.min(b-.6,Math.max(a,a+i*e-.3));block(f,u,u+.6,y,y+h+.06,out+.28,out-.28)}
    for(let i=0;i<n;i++){const c=Math.max(1,Math.round((e-.6)/step));for(let j=0;j<c;j++){const [x,z]=f.at(a+i*e+.3+(j+.5)*(e-.6)/c,out);k.cone(x,z,.13,.07,y+h*.16,y+h*.84,3,{under:false,over:false})}}
  })
  const statue=(f,u,out,y,h,ink=PALE,arm=false)=>{const [x,z]=f.at(u,out);m.figure(x,y,z,h,{ink,turn:f.turn+90,arm,n:6})}
  /** A plain figure for niches and roofs. */
  const doll=(x,y,z,h,ink=PALE)=>loose(ink,PLAIN,()=>{const e={under:false,over:false};k.cone(x,z,h*.15,h*.11,y,y+h*.5,6,e);k.cone(x,z,h*.11,h*.17,y+h*.5,y+h*.72,6,e);k.cone(x,z,h*.17,h*.05,y+h*.72,y+h*.84,6,e);k.cone(x,z,h*.075,h*.05,y+h*.84,y+h,5,{under:false})})
  /** Two figures that stand against each other, and a base. */
  const pair=(f,u,out,y,h)=>{loose(TRIM,PLAIN,()=>block(f,u-.95,u+.95,y-.5,y,out+.5));for(const s of SIDES)statue(f,u+s*.42,out,y,h)}
  /** Carved figures that fill a field: heap(f, middle, foot, half its width, height at a part of the width). */
  const heap=(f,c,y,half,top,{n=9,out=.3,ink=PALE}={})=>loose(ink,PLAIN,()=>{for(let i=0;i<n;i++){const v=-1+2*(i+.5)/n,h=Math.min(top(v),2.6),[x,z]=f.at(c+v*half,out*(i%2?1:.7)),e={under:false,over:false};if(h<.3)continue;const r=Math.min(h*.24,half/n*1.25);k.cone(x,z,r*.95,r*.75,y,y+h*.45,6,e);k.cone(x,z,r*.75,r,y+h*.45,y+h*.68,6,e);k.cone(x,z,r,r*.3,y+h*.68,y+h*.82,6,e);k.cone(x,z,r*.42,r*.3,y+h*.8,y+h,5,{under:false});if(i%2)k.beam(spot(f,c+v*half,out+.1,y+h*.68),spot(f,c+(v+1.6/n)*half,out+.12,y+h*.35),r*.5,r*.45)}})
  /** A carved shield with wings. */
  const shield=(f,u,y,r)=>loose(PALE,PLAIN,()=>{const [x,z]=f.at(u,.12);k.cone(x,z,r*.3,r*.55,y-r*.8,y+r*.2,7);k.cone(x,z,r*.55,r*.2,y+r*.2,y+r*.8,7);for(const s of SIDES){k.beam(spot(f,u+s*r*.4,.12,y+r*.3),spot(f,u+s*r*1.35,.12,y+r*.05),r*.4,.24);k.beam(spot(f,u+s*r*1.3,.12,y+r*.1),spot(f,u+s*r*.95,.12,y-r*.65),r*.26,.2)}})
  /** A pediment from a to b with its top h above y, and a roof behind it down to `back`. */
  function pediment(f,a,b,y,h,{out=.7,back=4,carve=true,ink=TRIM,roof=ZINC}={}){
    const c=(a+b)/2,P=(u,v,d)=>spot(f,u,d,v)
    loose(ink,PLAIN,()=>{k.polygon([P(a,y,.1),P(b,y,.1),P(c,y+h,.1)]);block(f,a-out*.6,b+out*.6,y-.05,y+.28,out);for(const [u] of [[a],[b]])k.beam(P(u+(u<c?-1:1)*out*.6,y+.3,out*.35),P(c,y+h+.18,out*.35),out*1.3,.42)})
    k.using({ink:roof,kind:SLATE,loose:'roof'},()=>{up(P(a-out*.5,y+.5,out*.9),P(c,y+h+.4,out*.9),P(c,y+h+.4,-back),P(a-out*.5,y+.5,-back));up(P(b+out*.5,y+.5,out*.9),P(c,y+h+.4,out*.9),P(c,y+h+.4,-back),P(b+out*.5,y+.5,-back));k.polygon([P(b,y+.4,-back),P(a,y+.4,-back),P(c,y+h+.3,-back)])})
    if(carve)heap(f,c,y+.28,(b-a)*.4,e=>h*.93*(1-Math.abs(e)*.95)*.92,{n:Math.max(5,Math.round((b-a)/1.7)),out:.32})
  }
  /** A pediment in the shape of an arc. */
  function arched(f,a,b,y,h,{out=.6,ink=TRIM}={}){
    const c=(a+b)/2,n=8,e=i=>[a-.2+(b-a+.4)*i/n,y+.25+h*Math.sin(i/n*Math.PI)**.8],P=([u,v],d)=>spot(f,u,d,v)
    loose(ink,PLAIN,()=>{block(f,a-.3,b+.3,y-.02,y+.25,out);k.polygon([P(e(0),.1),P(e(n),.1),...range(n-1,n-1,-1).map(i=>P(e(i),.1))]);for(let i=0;i<n;i++){k.beam(P(e(i),out*.4),P(e(i+1),out*.4),out*1.2,.34);k.quad(P(e(i),.1),P(e(i+1),.1),P(e(i+1),-2),P(e(i),-2))}})
    heap(f,c,y+.25,(b-a)*.36,v=>h*(1-v*v*.8)*.85,{n:5,out:.3})
  }
  /** A niche with a figure. */
  const niche=(f,u,y,h=2.6,w=1.05)=>{doll(...((p)=>[p[0],y+.15,p[1]])(f.at(u,.12)),h*.78);loose('#9c9078',PLAIN,()=>k.polygon([[-.5,0],[.5,0],[.5,h-w*.5],[.3,h-w*.12],[0,h],[-.3,h-w*.12],[-.5,h-w*.5]].map(([a,b])=>spot(f,u+a*w,.03,y+b))));loose(TRIM,PLAIN,()=>block(f,u-w*.7,u+w*.7,y-.2,y,.3));return []}
  /** A roof over the box u0..u1, v0..v1 of a frame. flat: what stays level on top, in metres to each side of its middle. */
  function roof(V,u0,v0,u1,v1,y,top,{ink=SLATES,flat=0,over=.3,cap=ZINC,ends=null}={}){
    const long=u1-u0>v1-v0,w=Math.min(u1-u0,v1-v0)/2,h=ends??w,c=(a,b,e)=>V.box(a-e,b-e,u1+u0-a+e,v1+v0-b+e)
    if(flat)m.hood(c(u0,v0,over),[[0,y],[w+over-flat,top]],{ink,kind:SLATE,seams:0,cap:false}),k.using({ink:cap,kind:CLOTH,loose:'roof'},()=>k.lid(c(u0+w-flat,v0+w-flat,0),top))
    else{const C=long?[[u0,v0],[u1,v0],[u1,v1],[u0,v1]]:[[u1,v0],[u1,v1],[u0,v1],[u0,v0]],r=long?[u0+h,(v0+v1)/2]:[(u0+u1)/2,v0+h],s=long?[u1-h,(v0+v1)/2]:[(u0+u1)/2,v1-h];o.hip(C.map(p=>V.P(...p)),V.P(...r),V.P(...s),y,top,{over,ink,ridge:LEAD})}
  }
  /** A tall chimney with a curved hat, carved or plain. */
  function chim(V,u,v,y0,y1,l=1.4,w=2.6,rich=false){
    const b=e=>V.box(u-l/2-e,v-w/2-e,u+l/2+e,v+w/2+e)
    k.using({ink:STONE,kind:ASHLAR},()=>{k.solid(b(0),y0,y1-.9);if(rich)k.solid(b(.3),y0,y0+(y1-y0)*.32)})
    loose(TRIM,PLAIN,()=>{k.solid(b(.22),y1-1.9,y1-1.7);k.solid(b(.3),y1-1.05,y1-.8);const n=5,g=l<w,[a,c]=g?[u,w/2+.2]:[v,l/2+.2],e=i=>[-c+2*c*i/n,y1-.8+.75*Math.sin(i/n*Math.PI)],P=(i,s)=>{const [d,h]=e(i),x=g?V.P(u+s*(l/2+.2),v+d):V.P(u+d,v+s*(w/2+.2));return [x[0],h,x[1]]};for(let i=0;i<n;i++)up(P(i,-1),P(i,1),P(i+1,1),P(i+1,-1));for(const s of SIDES){const r=range(n+1,0,1).map(i=>P(i,s));k.polygon(r);k.polygon([...r].reverse())}
      if(rich)for(const f of sides(b(0)))if(f.long>0)shield(f,f.long/2,y0+(y1-y0)*.6,Math.min(.8,f.long*.42))})
  }
  /** The iron crest around the level top of a dome: V, half its length and width, foot, height. */
  function crest(V,u,v,a,b,y,h){
    loose(CREST,IRON,()=>{
      const ring=V.box(u-a,v-b,u+a,v+b)
      for(const f of sides(ring)){block(f,0,f.long,y-.1,y+.22,.3,-.3);block(f,.3,f.long-.3,y+.2,y+h*.62,.02,-.16);block(f,0,f.long,y+h*.62,y+h*.78,.2,-.3);const n=Math.max(3,Math.round(f.long/.7));for(let i=0;i<n;i++)strip(f,f.long*(i+.5)/n-.1,f.long*(i+.5)/n+.1,y+.25,y+h*.62,.07)
        const c=f.long/2,[x,z]=f.at(c,.05);k.cone(x,z,.25,.5,y+h*.1,y+h*.55,7);k.cone(x,z,.5,.2,y+h*.55,y+h*.9,7);k.cone(x,z,.3,.4,y+h*.9,y+h*1.08,7);k.cone(x,z,.4,.06,y+h*1.08,y+h*1.3,7);for(const s of SIDES)k.beam(spot(f,c+s*.4,.2,y+h*.75),spot(f,c+s*f.long*.36,.2,y+h*.36),.3,.24)}
      for(const [x,z] of ring){k.cone(x,z,.4,.26,y-.2,y+h*.5,7);k.cone(x,z,.26,.46,y+h*.5,y+h*.85,7);k.cone(x,z,.46,.1,y+h*.85,y+h*1.25,7)}
    })
  }
  /** Rows of plain windows on a front of less importance: rows [[sill, height, wide, kind]]. */
  const plain=(f,n,rows,{from=0,to=f.long,hood=false,bars=true}={})=>spread(from,to,n).flatMap(u=>rows.flatMap(([y,h,w,kind='rect'])=>win(f,u,y,w,h,{k:kind,rim:hood?.18:0,cols:bars?2:1,rows:bars&&h>1.6?3:1,deep:.3})))
  const lamp=(x,y,z)=>loose('#3c4543',IRON,()=>{k.cone(x,z,.3,.22,y,y+1,6);k.cone(x,z,.09,.07,y+1,y+3.8,6,{under:false});k.cone(x,z,.16,.3,y+3.8,y+4.5,6);k.cone(x,z,.34,.05,y+4.5,y+4.9,6)})
  return {wall,win,hole,pil,col,beam,teeth,rail,statue,pair,heap,shield,pediment,arched,niche,roof,chim,crest,plain,lamp,strip}
}

/** The front of a great pavilion, z times 12 m to each side of its middle. court: the older one of the Cour Carrée, with flat columns and a clock. */
function grand(k,m,o,t,f,z=1,g=0,{court=false,dark=2.6}={}){
  const {loose,block}=m,c=f.long/2,O=court?.42:1.05,low=[],mid=[],attic=[],high=[],at=u=>c+u*z,Y=y=>g+y
  // Ground floor: the great arch, a door and a round window at each side.
  low.push(...t.hole(f,c,Y(.1),4.2*z,8.3,'round',dark));for(const s of SIDES)low.push(...t.hole(f,at(s*6.4),Y(.1),(court?2.7:2)*z,court?4.9:4,'rect',court?dark:.7,court?'dark':'door'),...t.hole(f,at(s*6.4),Y(6.1),1.7*z,1.7*z,'ring',.6))
  // First floor and attic.
  mid.push(...t.win(f,c,Y(12.4),3.3*z,5.5,{k:'round',cols:4,rows:4,rim:.4}));for(const s of SIDES){mid.push(...t.win(f,at(s*6.4),Y(12.5),2*z,4.3,{rim:.25,cols:2,rows:4,hood:court?'flat':undefined}));attic.push(...t.win(f,at(s*6.4),Y(20.8),1.45*z,2,{k:court?'rect':'segment',rim:.2}));high.push(...t.win(f,at(s*(court?6.6:6.9)),Y(27.2),1.95*z,4.3,{k:'round',cols:3,rows:4,rim:.3}))}
  high.push(...t.win(f,c,Y(27.2),2.1*z,4.6,{k:'round',cols:3,rows:4,rim:.3}))
  const posts=[-9.25,-3.65,3.65,9.25]
  for(const u of posts){const a=at(u)
    loose(TRIM,PLAIN,()=>{block(f,a-1.45*z,a+1.45*z,Y(-.3),Y(1.7),O+.65);block(f,a-1.45*z,a+1.45*z,Y(11.05),Y(12.1),O+.55);for(const [y,h,d] of [[9.45,.35,.5],[9.8,.75,.42],[10.55,.5,.85],[18.2,.3,.45],[18.5,.65,.38],[19.15,.5,.8]])block(f,a-(1.3+(d>.7?.25:0))*z,a+(1.3+(d>.7?.25:0))*z,Y(y),Y(y+h),O+d)})
    for(const s of SIDES){t.col(f,a+s*.72*z,O,.52*z,Y(1.7),Y(9.45));t.col(f,a+s*.7*z,O,.46*z,Y(12.1),Y(18.2))}
    // Seated groups above the inner pairs, scrolls above the outer ones.
    if(!court){if(Math.abs(u)<5){loose(TRIM,PLAIN,()=>block(f,a-1.1,a+1.1,Y(19.65),Y(20.5),O+.5));for(const s of SIDES)t.statue(f,a+s*.5,O*.7,Y(20.5),2.3)}else loose(PALE,PLAIN,()=>{for(const s of [-.8,0,.8]){k.beam(o.spot(f,a+s,O+.35,Y(20)),o.spot(f,a+s,.25,Y(22.4)),.6,.5)}})}
    // Caryatids.
    const b=at(u<-5?-10.1:u<0?-3.5:u<5?3.5:10.1);loose(TRIM,PLAIN,()=>{block(f,b-1.1*z,b+1.1*z,Y(26.2),Y(27),.95);block(f,b-1.05*z,b+1.05*z,Y(32.2),Y(33),.9)});for(const s of SIDES)t.statue(f,b+s*.48*z,.5,Y(27),5.2)
  }
  t.beam(f,Y(11.05),1.6,.5);t.beam(f,Y(19.65),1.45,.5);t.beam(f,Y(25.4),1.1,.9);t.teeth(f,Y(25.1),{out:.75});t.beam(f,Y(33.9),1,.7);t.teeth(f,Y(33.6),{out:.6})
  for(const u of [-6.9,0,6.9])t.rail(f,at(u)-2.2*z,at(u)+2.2*z,Y(25.4),{h:.95,step:.42,every:9,out:.1})
  t.pediment(f,at(-11.6),at(11.6),Y(33.9),3.5*z,{out:.9,back:6})
  if(court){for(const s of SIDES)for(const e of SIDES)t.heap(f,at(s*6.4)+e*1.6,Y(20.7),.7,()=>2.3,{n:2,out:.15})
    // The clock.
    const y=Y(22.3);loose(PALE,PLAIN,()=>{m.arch(f,c,y,y,1.05,.3,.25,18,0,360)});loose('#eceae2',PLAIN,()=>k.polygon(range(20,0,1).map(i=>o.spot(f,c+Math.cos(i/20*TAU)*1.05,.1,y+Math.sin(i/20*TAU)*1.05))));loose('#2f3234',PLAIN,()=>{for(let i=0;i<12;i++){const a=i/12*TAU;k.beam(o.spot(f,c+Math.cos(a)*.76,.13,y+Math.sin(a)*.76),o.spot(f,c+Math.cos(a)*.98,.13,y+Math.sin(a)*.98),.09,.04)}k.beam(o.spot(f,c,.15,y),o.spot(f,c+.55,.15,y+.3),.09,.04);k.beam(o.spot(f,c,.15,y),o.spot(f,c-.1,.15,y+.85),.07,.04)});for(const s of SIDES)t.heap(f,c+s*2,Y(21),.95,()=>2.4,{n:3,out:.2})}
  else t.heap(f,c,Y(20),2.1,e=>3.6*(1-Math.abs(e)*.45),{n:5,out:.35})
  return {low,mid,attic,high}
}
/** The square dome of a great pavilion over a box, with ribs of lead, crest and chimneys. */
function dome(k,m,o,t,V,u0,v0,u1,v1,y){
  const {loose}=m,list=[[0,y],[.55,y+2.6],[1.3,y+4.9],[2.4,y+7],[3.7,y+8.7],[5.1,y+10],[6.1,y+10.7]],ring=V.box(u0,v0,u1,v1),last=6.1
  m.hood(ring,list,{ink:SLATES,kind:SLATE,seams:0,cap:false});k.using({ink:LEAD,kind:CLOTH,loose:'roof'},()=>k.lid(V.box(u0+last,v0+last,u1-last,v1-last),y+10.7))
  loose(LEAD,PLAIN,()=>{for(let j=0;j<4;j++)for(let i=0;i<list.length-1;i++){const p=e=>{const [d,h]=list[e],[x,z]=grow(ring,-d)[j];return [x,h+.05,z]};k.beam(p(i),p(i+1),.7,.24)}for(const f of sides(ring))m.block(f,-.1,f.long+.1,y-.1,y+.3,.15,-.4)})
  for(const f of sides(ring))for(const u of [f.long*.24,f.long*.76]){const q=(a,b,d)=>o.spot(f,u+a,d,y+3.5+b);loose(LEAD,PLAIN,()=>{const [x,z]=f.at(u,-1);k.cone(x,z,.55,.5,y+3,y+4.3,8)});loose('#2f3438',GLASS,()=>k.polygon(range(8,0,1).map(i=>q(Math.cos(i/8*TAU)*.36,.2+Math.sin(i/8*TAU)*.36,-.38))))}
  t.crest(V,(u0+u1)/2,(v0+v1)/2,(u1-u0)/2-last+.2,(v1-v0)/2-last+.2,y+10.7,2.1)
}
const flag=(k,m,x,z,y,h)=>{m.loose('#8f9294',IRON,()=>k.cone(x,z,.07,.04,y,y+h,5));for(const [i,ink] of ['#2f4a86','#efeee8','#b8323a'].entries())m.loose(ink,CLOTH,()=>{const a=[x-.95*i,y+h-.2,z+.25*i],b=[x-.95*(i+1),y+h-.35,z+.25*(i+1)],d=p=>[p[0],p[1]-1.7,p[2]];k.quad(a,b,d(b),d(a));k.quad(b,a,d(a),d(b))})}

function horloge(k,m,o,t){
  k.using(story(['Pavillon de l’Horloge','Pavillon de l’Horloge'],['The Clock Pavilion, also called Sully: Jacques Lemercier added it in 1639, together with a wing that mirrors Lescot’s. Stone women carry its gables under the square dome.','Der Uhrenpavillon, auch Sully genannt: Jacques Lemercier fügte ihn 1639 an, zusammen mit einem Flügel als Spiegelbild von Lescots Bau. Unter der viereckigen Kuppel tragen steinerne Frauen die Giebel.']),()=>{
    const V=B,E=V.F(-59.7,10.3,-59.7,-9.7),W=V.F(-85.8,-9.7,-85.8,10.3),a=grand(k,m,o,t,E,.84,G1*.8,{court:true}),b=grand(k,m,o,t,W,.84,G0,{dark:2.6}),ring=V.box(-85.8,-9.7,-59.7,10.3)
    t.wall(ring,-1,33.7,[...a.low,...a.mid,...a.attic,...a.high,...b.low,...b.mid,...b.attic,...b.high].concat([-79,-72.7,-66.5].flatMap(u=>[...t.win(V.F(-85.8,10.3,-59.7,10.3),u+85.8,27.4,1.7,4,{k:'round',cols:2,rows:4}),...t.win(V.F(-59.7,-9.7,-85.8,-9.7),-59.7-u,27.4,1.7,4,{k:'round',cols:2,rows:4})])))
    for(const f of [V.F(-85.8,10.3,-59.7,10.3),V.F(-59.7,-9.7,-85.8,-9.7)])t.beam(f,33.9,1,.7)
    dome(k,m,o,t,V,-85.2,-9.4,-60.3,10,34.2);for(const v of [-8.6,9.2])t.chim(V,-72.7,v,34,46.6,3,1.5,true);flag(k,m,...V.P(-72.7,.3),45,8.5)
  })
}

/** One of the four fronts around the Cour Carrée, from its middle: f runs along the whole court; attic: the older west side. */
function court(k,m,o,t,f,{attic=false,middle=true}={}){
  const {loose,block}=m,c=f.long/2,g=G1,O=1.5,open=[],Y=y=>g+y,TOP=attic?23.6:26.4
  const third=(q,u,w)=>attic?t.win(q,u,Y(20.6),w*.8,1.9,{rim:.19}):t.win(q,u,Y(20.6),w,3.1,{rim:.22,hood:'flat',cols:2,rows:3})
  for(const s of SIDES){
    const S=u=>c+s*u
    // Two groups of three arches with pilasters between them.
    for(const [a,b] of [[17.2,30.4],[39.6,52.6]])spread(a,b,3).forEach((u,i)=>{
      open.push(...t.win(f,S(u),Y(1.7),2.15,5.7,{k:'round',cols:4,rows:5,rim:.45,sill:true}),...t.win(f,S(u),Y(11.7),1.85,4.2,{hood:i===1?'arc':'tri',rows:4,sill:true}),...third(f,S(u),1.75))
      const e=(b-a)/3;for(const d of i?[-e/2]:[]){t.pil(f,S(u+d),Y(1),Y(9),.7,.28);t.pil(f,S(u+d),Y(11),Y(18.6),.62,.24);attic?t.heap(f,S(u+d),Y(20.2),.55,()=>2.3,{n:2,out:.2}):t.pil(f,S(u+d),Y(20.2),Y(25),.55,.22)}
    })
    // Three parts that stand forward, each with a door, a round window, four columns and figures in niches.
    for(const [a,b] of [[9.8,17.2],[30.4,39.6],[52.6,60.6]]){
      const w=b-a,p=s>0?f.part(S(a),S(b),O):f.part(S(b),S(a),O),q=w/2,inner=[],n=w*.25,far=w*.42,near=w*.165
      inner.push(...t.win(p,q,Y(.9),1.7,3.5,{back:'door',cols:1,rows:1,hood:'tri',rim:.2}),...t.hole(p,q,Y(6.3),1.5,1.5,'ring',.5),...t.win(p,q,Y(11.7),1.8,4.3,{hood:'flat',rows:4}),...third(p,q,1.7))
      for(const e of SIDES){inner.push(...t.niche(p,q+e*(near+far)/2,Y(2.7)),...t.niche(p,q+e*(near+far)/2,Y(12.4)));if(!attic)inner.push(...t.niche(p,q+e*(near+far)/2,Y(21)));else t.heap(p,q+e*(near+far)/2+e*.1,Y(20.2),.7,()=>2.4,{n:2,out:.2});for(const d of [near,far]){t.pil(p,q+e*d,Y(1),Y(9),.55,.36);t.pil(p,q+e*d,Y(11),Y(18.6),.5,.32);if(!attic)t.pil(p,q+e*d,Y(20.2),Y(25),.45,.28)}}
      t.wall([p.at(0),p.at(w),p.at(w,-O-.6),p.at(0,-O-.6)],-1,Y(TOP),inner,{ink:OLD})
      for(const h of [face(f.at(s>0?S(a):S(b)),p.at(0)),p,face(p.at(w),f.at(s>0?S(b):S(a)))]){const e={from:h===p?-.4:0,to:h===p?w+.4:h.long};o.lines(h,[[Y(-.5),1.4,.16]],e);t.beam(h,Y(10.4),1.4,.5,e);t.beam(h,Y(19.6),1.1,.45,e);t.beam(h,Y(TOP),1,.7,e)}
      if(attic)t.arched(p,.3,w-.3,Y(TOP),2.2)
      else t.rail(p,0,w,Y(TOP),{h:1.15,every:w/2})
      void n
    }
    const wide={from:s>0?c+9.8:0,to:s>0?f.long:c-9.8};o.lines(f,[[Y(-.5),1.4,.16]],wide);t.beam(f,Y(10.4),1.4,.5,wide);t.beam(f,Y(19.6),1.1,.45,wide);t.beam(f,Y(TOP),1,.7,wide)
    if(!attic)for(const [a,b] of [[17.2,30.4],[39.6,52.6]])t.rail(f,Math.min(S(a),S(b)),Math.max(S(a),S(b)),Y(TOP),{h:1.15,every:4.4})
    else for(const [a,b] of [[17.4,30.2],[39.8,52.4]])loose(PALE,PLAIN,()=>{for(const u of spread(a,b,13)){const [x,z]=f.at(S(u),.2);k.cone(x,z,.42,.12,Y(TOP),Y(TOP+(Math.round(u*9)%2?.95:.65)),5,{under:false})}})
  }
  if(middle){
    // The pavilion over the passage: three storeys of columns and a gable.
    const p=f.part(c-9.8,c+9.8,2.2),q=9.8,inner=[...t.hole(p,q,Y(.1),3.6,7.8,'round',4)];for(const s of SIDES)inner.push(...t.hole(p,q+s*5.6,Y(.1),2.5,5,'rect',4),...t.hole(p,q+s*5.6,Y(6.2),1.5,1.5,'ring',.5),...t.win(p,q+s*5.6,Y(11.7),1.9,4.3,{hood:'tri',rows:4}),...t.win(p,q+s*5.6,Y(20.6),1.8,3.2,{hood:'flat'}))
    inner.push(...t.win(p,q,Y(11.6),2.6,5.5,{k:'round',cols:4,rows:4,rim:.35}),...t.win(p,q,Y(20.4),2.5,4.4,{k:'round',cols:4,rows:4,rim:.3}))
    for(const s of SIDES)for(const u of [2.45,3.4,7.9,8.9]){t.col(p,q+s*u,.5,.4,Y(1),Y(9));t.col(p,q+s*u,.42,.36,Y(11),Y(18.5));t.col(p,q+s*u,.38,.32,Y(20.2),Y(25.4));loose(OLDTRIM,PLAIN,()=>{block(p,q+s*u-.6,q+s*u+.6,Y(-.3),Y(1),1.05);block(p,q+s*u-.55,q+s*u+.55,Y(10.4),Y(11),.95);block(p,q+s*u-.5,q+s*u+.5,Y(19.6),Y(20.2),.9)})}
    t.wall([p.at(0),p.at(19.6),p.at(19.6,-5),p.at(0,-5)],-1,Y(26.4),inner,{ink:OLD})
    for(const h of [p,face(f.at(c-9.8),p.at(0)),face(p.at(19.6),f.at(c+9.8))]){t.beam(h,Y(10.4),1.4,.95);t.beam(h,Y(19.6),1.1,.9);t.beam(h,Y(26.4),1,1)}
    t.pediment(p,0,19.6,Y(26.4),4.2,{out:.9,back:10})
  }
  return open
}
function carree(k,m,o,t){
  const V=B
  k.using(story(['Lescot wing','Lescot-Flügel'],['Francis I had this wing begun in 1546. Pierre Lescot built it, Jean Goujon carved its figures. It is the oldest part of the palace that one sees from outside.','Franz I. ließ diesen Flügel 1546 beginnen. Pierre Lescot baute ihn, Jean Goujon schuf die Figuren. Er ist der älteste Teil des Palastes, den man von außen sieht.']),()=>{
    const f=V.F(-62.4,61,-62.4,-60.4),open=court(k,m,o,t,f,{attic:true,middle:false}),w=[]
    // The side to the Cour Napoléon, from 1639 and later.
    for(const s of SIDES){
      const e=v=>s>0?[v]:[-v],F=(u,a,b)=>s>0?V.F(u,a,u,b):V.F(u,-b,u,-a),n=F(-84.4,10.3,17.4),l=F(-81.2,17.4,51),r=F(-83.4,51,61);void e
      const bay=(q,us,arch=true)=>us.flatMap(u=>[...arch?t.win(q,u,1.6,2.5,6,{k:'round',cols:4,rows:5,rim:.45}):[],...t.win(q,u,12.2,1.9,4.2,{hood:'tri',rows:4}),...t.win(q,u,20.6,1.4,2,{k:'segment'})]),dressed=(q,us)=>{o.lines(q,[[-.4,1.7,.2]],{});t.beam(q,11.2,1.5,.6);t.beam(q,18.9,.5,.25);t.beam(q,25,1,.85);for(const u of us)t.pil(q,u,1.3,9.7,.8,.35)}
      const ln=n.long,open1=bay(n,[ln/2]),us=spread(0,l.long,6),open2=bay(l,us),open3=bay(r,[r.long/2-2.2,r.long/2+2.2])
      t.wall(s>0?V.box(-84.4,10,-79,17.4):V.box(-84.4,-17.4,-79,-9.6),-1,25,open1);dressed(n,[.7,ln-.7]);w.push(...open2);dressed(l,range(5,l.long/6,l.long/6));t.wall(s>0?V.box(-83.4,51,-79,61):V.box(-83.4,-61,-79,-51),-1,25,open3);dressed(r,[.7,r.long/2,r.long-.7])
      for(const [q,a,b] of [[n,0,ln],[l,0,l.long],[r,0,r.long]]){t.rail(q,a,b,25,{every:5.6,out:-.1});}
      for(const u of range(5,l.long/6,l.long/6)){t.statue(l,u,.75,12,2.7);m.loose(TRIM,PLAIN,()=>m.block(l,u-.55,u+.55,11.1,12,1.25));t.heap(l,u,26.1,.45,()=>1.3,{n:2,out:-.1})}
    }
    t.wall(V.box(-81.2,-61,-62.4,61),-1,G1+23.6,[...open,...w],{ink:OLD})
    for(const [a,b] of [[-60.5,-9.6],[10.2,60.5]]){t.roof(V,-80,a,-62.8,b,24.9,30.2,{flat:3.4,ink:SLATES});m.loose('#53636a',GLASS,()=>k.lid(V.box(-74.2,a+9,-68.6,b-9),30.35));m.loose(CREST,IRON,()=>{for(const f of sides(V.box(-74.8,a+5.6,-68,b-5.6)))m.block(f,0,f.long,30.1,30.75,.1,-.1)});for(const v of [a+12,b-9])t.chim(V,-70.6,v,28,33,1.2,2.2)}
  })
  k.using(story(['Cour Carrée','Cour Carrée'],['Louis XIV had Louis Le Vau close the square around the court, from 1664 to 1668. The other three sides repeat Lescot’s order of arches and columns.','Ludwig XIV. ließ den Hof von 1664 bis 1668 durch Louis Le Vau zum Viereck schließen. Die drei anderen Seiten wiederholen Lescots Ordnung aus Bögen und Säulen.']),()=>{
    // Cores of the north, east and south wings; their outer fronts are drawn elsewhere.
    t.wall(V.box(-62.4,-76.8,61.2,-62.2),-1,G1+26.4,[...court(k,m,o,t,V.F(-61.4,-62.2,60.6,-62.2)),...NORTH(t)],{ink:OLD})
    t.wall(V.box(61.2,-62.4,76,62.6),-1,G1+26.4,court(k,m,o,t,V.F(61.2,-61,61.2,61)),{ink:OLD})
    t.wall(V.box(-62.4,62.2,61.6,86.4),-1,G1+26.4,[...court(k,m,o,t,V.F(60.8,62.2,-61.2,62.2)),...SEINE(t)],{ink:OLD})
    // Low roofs of zinc with skylights behind the balustrades.
    for(const [u0,v0,u1,v1,h] of [[-61,-74,-12,-63.5,30.4],[11,-74,60,-63.5,30.4],[63,-60,73,-12,30.4],[63,12,73,60,30.4],[-61,65,-12,84,30.9],[12,65,60,84,30.9]]){t.roof(V,u0,v0,u1,v1,28,h,{ink:ZINC,over:0});const long=u1-u0>v1-v0,a=(u0+u1)/2,b=(v0+v1)/2;m.loose('#5d6e74',GLASS,()=>{const n=5;for(let i=0;i<n;i++){const s=(i-2)*(long?u1-u0:v1-v0)*.13,w=1.6,d=long?(v1-v0)/2:(u1-u0)/2,q=(p,r)=>{const e=long?[a+s+p,b-d*r]:[a+d*r,b+s+p],[x,z]=V.P(...e);return [x,28+(h-28)*(1-Math.abs(r))+.09,z]};o.up(q(-w,.25),q(w,.25),q(w,.75),q(-w,.75));o.up(q(-w,-.25),q(w,-.25),q(w,-.75),q(-w,-.75))}})}
  })
}

const NBAY=[[-83.5,-64.4,4],[-64.4,-28.4,7],[28.4,60.8,6]]
/** Openings of the wing towards the rue de Rivoli, north of the Cour Carrée; wall line v -76.8. */
function NORTH(t){const f=B.F(61.2,-76.8,-62.4,-76.8);return NBAY.slice(1).flatMap(([a,b,n])=>spread(61.2-b,61.2-a,n).flatMap(u=>giant(t,f,u)))}
/** One window axis of the outer fronts: ground floor, great storey, and a small window or a carved round above. */
function giant(t,f,u,{medal=false,i=0}={}){
  if(medal)medallion(t,f,u,G1+21.6)
  return [...t.win(f,u,G1+1.6,1.85,4.7,{k:'segment',rim:.26,rows:4,sill:true}),...t.win(f,u,G1+12.2,1.9,4.2,{hood:i%2?'arc':'tri',rows:4}),...medal?[]:t.win(f,u,G1+20.2,1.6,2.4,{k:'segment',rim:.19})]
}
function medallion(t,f,u,y){t.shield(f,u,y,.95);t.ring?.(f,u,y)}
/** What runs along a front with giant pilasters. */
function order(m,o,t,f,us,{rail=true,from=0,to=f.long,bare=false}={}){
  o.lines(f,[[G1-.6,1.6,.25],[G1+9.6,.5,.3],[G1+10.1,.25,.5]],{from,to});if(bare){o.lines(f,[[G1+18.6,.35,.2]],{from,to});m.loose(OLDTRIM,PLAIN,()=>{for(const u of us)for(let y=G1+.9;y<G1+23;y+=1.2)if(y<G1+9||y>G1+11)m.block(f,u-.75,u+.75,y,y+.92,.16)})}else for(const u of us)t.pil(f,u,G1+11,G1+23.4,.95,.28)
  t.beam(f,G1+26.4,2.6,1.1,{from,to});t.teeth(f,G1+25.85,{out:.9,every:1.55,from,to});if(rail)t.rail(f,from,to,G1+26.4,{h:1.5,every:5.1})
}
function SEINE(t){const f=B.F(-62.4,86.4,61.6,86.4),c=62.4;return [...spread(c-62,c-11.8,10),...spread(c+11.8,c+61.4,10)].flatMap((u,i)=>giant(t,f,u,{i}))}
function seine(k,m,o,t){
  const V=B
  k.using(story(['South front','Südfront'],['The front to the Seine with its tall pilasters, opposite the Pont des Arts.','Die Front zur Seine mit ihren hohen Pilastern, gegenüber dem Pont des Arts.']),()=>{
    const f=V.F(-62.4,86.4,61.6,86.4),c=62.4
    for(const [a,b] of [[.4,c-11.8],[c+11.8,f.long]])order(m,o,t,f,range(11,a,(b-a)/10).map(u=>Math.max(.6,Math.min(f.long-.6,u))),{from:a,to:b})
    // Middle with its gable.
    const p=V.F(-11.8,89.2,11.8,89.2),q=11.8,open=[...t.hole(p,q,G1+.1,3.6,6.8,'round',3),...t.win(p,q,G1+11.9,3.6,5,{cols:4,rows:4,rim:.35})];for(const s of SIDES)open.push(...giant(t,p,q+s*6.6,{medal:true}))
    t.wall(V.box(-11.8,84,11.8,89.2),-1,G1+26.4,open);order(m,o,t,p,[.8,2,q-3.6,q-2.5,q+2.5,q+3.6,p.long-2,p.long-.8],{rail:false});m.loose(TRIM,PLAIN,()=>m.arch(p,q,G1+19,G1+20,1.9,.4,.3,12));t.heap(p,q,G1+19,1.7,e=>2.6*(1-e*e*.6),{n:5});t.pediment(p,0,p.long,G1+26.4,4.5,{out:1.1,back:20});m.loose('#46423a',IRON,()=>{m.block(p,1.5,p.long-1.5,G1+11.8,G1+11.9,.95,.85);m.block(p,1.5,p.long-1.5,G1+10.9,G1+11,.95,.85);for(let u=1.5;u<p.long-1.5;u+=.4)t.strip(p,u,u+.08,G1+10.9,G1+11.9,.92)})
    t.roof(V,-10,62,10,86,28.6,31.6,{ink:ZINC,flat:4})
    // The two ends.
    for(const [u0,u1] of [[-84,-62.4],[61.6,83.6]]){
      const e=V.F(u0,89.5,u1,89.5),us=spread(0,e.long,4),open=us.flatMap((u,i)=>giant(t,e,u,{medal:true,i})),side=u0<0?V.F(u0,62,u0,89.5):V.F(u1,89.5,u1,62.4),so=u0<0?spread(4,side.long,5).flatMap((u,i)=>giant(t,side,u,{i})):ENDS(t,side)
      t.wall(V.box(u0,u0<0?61:62.4,u1,89.5),-6.5,G1+26.4,[...open,...so]);order(m,o,t,e,[.6,...us.slice(1).map(u=>u-e.long/8),e.long-.6]);if(u0<0)order(m,o,t,side,[.6,side.long-.6])
      t.roof(V,u0+3,65,u1-3,86,28.2,30.6,{ink:ZINC})
    }
  })
}
/** Windows of an end pavilion of the colonnade: a tall arched one in the middle. */
function ENDS(t,f){
  const c=f.long/2,out=[...t.win(f,c,G1+12.2,3.3,8.8,{k:'round',cols:4,rows:6,rim:.4})]
  for(const s of SIDES){out.push(...t.win(f,c+s*8,G1+12.2,1.75,4.2,{hood:'tri',rows:4}));medallion(t,f,c+s*8,G1+21.4)}
  return [...out,...spread(c-11.4,c+11.4,3).flatMap(u=>t.win(f,u,G1+1.6,1.8,4.7,{k:'segment',rim:.26,rows:4,sill:true}))]
}
function colonnade(k,m,o,t){
  const V=B,{loose,block}=m
  k.using(story(['Colonnade','Kolonnade'],['Paired columns stand before an open walk. A group with Le Vau, Le Brun and Claude Perrault designed the east front, after a competition in which Bernini too had taken part.','Gekuppelte Säulen stehen vor einem offenen Gang. Eine Gruppe mit Le Vau, Le Brun und Claude Perrault entwarf die Ostfront nach einem Wettbewerb, an dem auch Bernini teilgenommen hatte.']),()=>{
    const U=81.6,f=V.F(U,62.4,U,-62.4),c=62.4,base=[],back=[],BASE=G1+10
    // Seven bays to each side: 6.63 m from pair to pair.
    for(const s of SIDES){
      const S=u=>c+s*u
      for(let i=0;i<7;i++){const u=17.6+i*6.63;base.push(...t.win(f,S(u),G1+1.6,1.85,4.7,{k:'segment',rim:.26,rows:4,sill:true}))}
      for(let i=0;i<7;i++){const a=17.6+i*6.63,b=20.9+i*6.63,g=f.part(0,f.long,-4.4);back.push(...t.win(g,S(a),G1+11.6,1.7,4.2,{hood:'tri',rows:4}));medallion(t,g,S(a),G1+20.6)
        for(const d of i<6?[-.86,.86]:[-.2])t.col(f,S(b+d),-.75,.58,BASE+1.1,G1+23.2);loose(TRIM,PLAIN,()=>block(f,S(b)-1.75,S(b)+1.75,BASE,BASE+1.1,.05,-1.55))
        t.pil(g,S(b),G1+11,G1+23.2,1,.3)}
      const [a,b]=s>0?[c+14.4,f.long]:[0,c-14.4];o.lines(f,[[G1+9.4,.5,.3],[G1+9.85,.25,.5],[G1-1,2,.3]],{from:a,to:b});loose('#4a4a45',IRON,()=>{t.strip(f,a,b,BASE+.95,BASE+1.05,-.6)})
      // The beam over the columns, ceiling and balustrade.
      k.using({ink:TRIM,kind:PLAIN},()=>k.solid([f.at(a,-.1),f.at(b,-.1),f.at(b,-6),f.at(a,-6)],G1+23.2,G1+26.4,{top:[ZINC,CLOTH]}));t.beam(f,G1+26.4,3.2,1.2,{from:a,to:b});t.teeth(f,G1+25.8,{out:1,every:1.55,from:a,to:b});t.rail(f,a,b,G1+26.4,{h:1.5,every:6.63,step:.5})
    }
    t.wall(V.box(75.8,-62.6,U,62.6),-6.5,BASE,base,{top:['#c9c0ac',PAVING]});t.wall(V.box(74,-62.6,U-4.4,62.6),BASE,G1+23.3,back)
    // Middle: eight columns, the great arch and the gable.
    const p=V.F(84,14.4,84,-14.4),q=14.4,open=[...t.hole(p,q,G1+.1,5.2,12.6,'round',2.2,'wall')];for(const s of SIDES)open.push(...t.hole(p,q+s*9,G1+.1,2.3,5,'rect',.8),...t.win(p,q+s*9,G1+11.9,2,4.3,{hood:'tri',rows:4}))
    t.wall(V.box(75,-14.4,84,14.4),-6.5,G1+26.4,open);const door=p.part(0,p.long,-2.1);loose('#6d5137',PLAIN,()=>{t.strip(door,q-1.7,q+1.7,G1+.1,G1+6.6,.02)});loose(TRIM,PLAIN,()=>{block(door,q-2.6,q+2.6,G1+6.6,G1+7.3,.3);m.arch(p,q,G1+.1,G1+10.1,2.6,.6,.3,14)})
    for(const s of SIDES){for(const u of [4.7,6.2,12.1,13.6]){t.col(p,q+s*u,.95,.58,BASE+1.1,G1+23.2);loose(TRIM,PLAIN,()=>block(p,q+s*u-.85,q+s*u+.85,G1-7,BASE+1.1,1.75))}medallion(t,p,q+s*9,G1+20.9)}
    loose(TRIM,PLAIN,()=>{block(p,q-3.4,q+3.4,G1+18.6,G1+21.4,.16);block(p,-.2,p.long+.2,G1+23.2,G1+26.3,1.6)});t.heap(p,q,G1+13.4,3.2,e=>3.8*(1-e*e*.5),{n:8,out:.4});for(const s of SIDES)t.heap(p,q+s*9,G1+7,1.2,()=>1.6,{n:3,out:.15})
    const g=p.part(0,p.long,1.6);t.beam(g,G1+26.4,3.1,1);t.teeth(g,G1+25.8,{out:.85,every:1.55});t.pediment(g,0,g.long,G1+26.4,5.9,{out:1.2,back:9})
    t.wall(V.box(59,-10,76,10),20,G1+28.6);t.roof(V,60,-9.6,76,9.6,29.7,31.5,{ink:ZINC,flat:5})
    // The two ends towards Seine and rue de Rivoli.
    for(const s of SIDES){const e=s>0?V.F(83.6,89.5,83.6,62.4):V.F(83.6,-62.4,83.6,-88);if(s<0)t.wall(V.box(61.2,-88,83.6,-62.2),-6.5,G1+26.4,[...ENDS(t,e),...spread(0,22.4,4).flatMap((u,i)=>giant(t,V.F(83.6,-88,61.2,-88),u,{medal:true,i})),...[4,8.6].flatMap(u=>giant(t,V.F(61.2,-88,61.2,-76.8),u))])
      order(m,o,t,e,[.7,1.9,8.6,10,17.1,18.5,e.long-1.9,e.long-.7].map(u=>u*e.long/27.1).map(u=>Math.min(e.long-.7,u)))
      if(s<0){order(m,o,t,V.F(83.6,-88,61.2,-88),[.6,5.6,11.2,16.8,21.8]);order(m,o,t,V.F(61.2,-88,61.2,-76.8),[.6]);t.roof(V,64,-85,80.6,-65,28.2,30.6,{ink:'#d5d6d2'})}}
    // The dry moat, laid open again: its far wall, the bridge and the balustrade.
    const wall=(ring,y)=>t.wall(ring,-7,y,[],{ink:'#cfc4aa',top:[GRANITE,PAVING]})
    for(const s of SIDES){const [a,b]=s>0?[9.5,96.5]:[-94.5,-9.5];wall(V.box(91.2,a,92.4,b),G1+.2);t.rail(V.F(92,b,92,a),0,b-a,G1+.2,{h:.95,every:6,step:.6,out:0});wall(s>0?V.box(50,95.6,92.4,96.8):V.box(50,-95,92.4,-93.8),G1+.2);loose(GRANITE,PAVING,()=>k.lid(V.box(92.3,a,95.5,b),G1+.12));const h=s>0?V.F(50,96.2,92,96.2):V.F(92,-94.4,50,-94.4);t.rail(h,0,h.long,G1+.2,{h:.95,every:6,step:.6,out:0})}
    wall(V.ring([[83,-8.5],[88,-8],[91.2,-9.8],[93,-9.8],[93,9.8],[91.2,9.8],[88,8],[83,8.5]]),G1+.1);for(const s of SIDES){const h=s>0?V.F(84.5,8,92,8.9):V.F(92,-8.9,84.5,-8);t.rail(h,0,h.long,G1+.1,{h:.95,every:4,step:.6,out:0})}
  })
}

/** The outer front of the north wing: two parts that stand forward and a pavilion with a passage. */
function north(k,m,o,t){
  const V=B
  k.using(story(['North wing','Nordflügel'],['The north side of the Cour Carrée faces the rue de Rivoli.','Die Nordseite der Cour Carrée liegt an der Rue de Rivoli.']),()=>{
    const f=V.F(61.2,-76.8,-62.4,-76.8),X=u=>61.2-u
    for(const [a,b,n] of NBAY.slice(1))order(m,o,t,f,[],{from:X(b),to:X(a),bare:true})
    for(const [a,b,v,n] of [[-28.4,-12.6,-79.9,3],[10.6,28.4,-79.9,3],[-84,-62.4,-79.4,4]]){const e=V.F(b,v,a,v),us=spread(0,e.long,n);t.wall(V.box(a,v,b,a<-60?-61:-70),-1,G1+26.4,[...us.flatMap((u,i)=>giant(t,e,u,{i})),...a<-60?spread(4,15,2).flatMap(u=>giant(t,V.F(-84,-79.4,-84,-61),u)):[]]);order(m,o,t,e,[.8,e.long-.8],{bare:true})}
    order(m,o,t,V.F(-84,-79.4,-84,-61),[.8],{bare:true});t.roof(V,-81,-77,-65,-63,28.2,30.6,{ink:ZINC})
    const p=V.F(10.6,-84,-12.6,-84),q=p.long/2,open=[...t.hole(p,q,G1+.1,3.8,7.4,'round',3),...t.win(p,q,G1+11.9,2.8,5.6,{k:'round',cols:4,rows:4,rim:.35})];for(const s of SIDES)open.push(...giant(t,p,q+s*6.6,{medal:true}))
    t.wall(V.box(-12.6,-84,10.6,-70),-1,G1+26.4,open);order(m,o,t,p,[.8,2.4,q-3.3,q+3.3,p.long-2.4,p.long-.8],{rail:false,bare:true});t.pediment(p,0,p.long,G1+26.4,4.6,{out:1.1,back:14});t.roof(V,-10.5,-80,8.6,-61,28.6,31,{ink:ZINC,flat:4})
  })
}

/** The place of a front of the Cour Napoléon: s -1 for the north wing, which looks south, 1 for the south wing. */
const front=(s,u0,u1,v)=>s<0?A.F(u0,-v,u1,-v):A.F(u1,v,u0,v),box=(s,u0,v0,u1,v1)=>s<0?A.box(u0,-v1,u1,-v0):A.box(u0,v0,u1,v1)
const NAMES=[['Pavillon Richelieu','Pavillon Richelieu'],['Pavillon Denon','Pavillon Denon']]
/** The wings with arcades and the two great pavilions of Napoleon III. */
function napoleon(k,m,o,t){
  const {loose,block}=m
  for(const s of SIDES){
    k.using(story(NAMES[s<0?0:1],s<0?['The middle of the north wing, built under Napoleon III. Until the Grand Louvre project the Ministry of Finance sat in this wing.','Die Mitte des Nordflügels, erbaut unter Napoleon III. Bis zum Projekt Grand Louvre saß in diesem Flügel das Finanzministerium.']:['The middle of the south wing, built under Napoleon III. Its name recalls Denon, under whom the Louvre was called Musée Napoléon.','Die Mitte des Südflügels, erbaut unter Napoleon III. Sein Name erinnert an Denon, unter dem der Louvre Musée Napoléon hieß.']),()=>{
      const V=A,D=s<0?62.8:63.6,f=front(s,-12,12,D),g=grand(k,m,o,t,f,1,0),v=s<0?[-84,-D]:[D,85.2],sides=[V.F(-12,v[0],-12,v[1]),V.F(12,v[1],12,v[0])]
      const more=sides.flatMap((h,i)=>{const w=h.long,far=(i===0)===(s<0)?1:-1,at=u=>far>0?w-u:u;return [4.5,10,15.5].flatMap(u=>t.win(h,at(u),27.3,1.8,4.1,{k:'round',cols:2,rows:4}))})
      t.wall(V.box(-12,v[0],12,v[1]),-1,33.7,[...g.low,...g.mid,...g.attic,...g.high,...more]);for(const h of sides){t.beam(h,33.9,1,.7);t.teeth(h,33.6,{out:.6});t.beam(h,25.4,1.1,.8)}
      const h=V.F(12,v[0],-12,v[0]);if(s<0)t.beam(h,33.9,1,.7);else t.beam(V.F(-12,v[1],12,v[1]),33.9,1,.7)
      dome(k,m,o,t,V,-11.6,v[0]+.4,11.6,v[1]-.4,34.2);for(const e of SIDES)t.chim(V,e*10.4,(v[0]+v[1])/2,34,47.4,1.6,3.2,true)
    })
    for(const e of SIDES)k.using(story(s<0?['Richelieu wing','Richelieu-Flügel']:['Denon wing','Denon-Flügel'],['An open arcade runs along the court. On its terrace a statue stands before each pier. Napoleon III had both wings built from 1852 to 1857.','Am Hof entlang läuft ein offener Bogengang. Auf seiner Terrasse steht vor jedem Pfeiler eine Statue. Napoleon III. ließ beide Flügel von 1852 bis 1857 bauen.']),()=>{
      const u0=e<0?-69.6:12,u1=e<0?-12:67,D=s<0?64:65,n=9,f=front(s,u0,u1,D),b=f.long/n,back=f.part(0,f.long,-4.4),arches=[],open=[]
      for(let i=0;i<n;i++){const u=(i+.5)*b;arches.push([f.at(u),.9,'round',4,8,3.6,'wall']);loose(TRIM,PLAIN,()=>{m.arch(f,u,.9,6.9,2,.45,.14,12);block(f,u-.35,u+.35,8.7,9.7,.35);for(const w of SIDES)block(f,u+w*2.3-.3,u+w*2.3+.3,6.5,6.95,.24)});t.rail(f,u-2,u+2,.75,{h:1,step:.45,every:9,out:-.4})
        // Windows at the back of the arcade.
        const h=f.part(0,f.long,-3.55);loose('#363e45',GLASS,()=>k.polygon([[-1,2],[1,2],[1,5.6],[.7,6.3],[0,6.6],[-.7,6.3],[-1,5.6]].map(([a,y])=>o.spot(h,u+a,.02,y))));loose(WHITE,PLAIN,()=>{t.strip(h,u-.05,u+.05,2,6.5,.05);for(const y of [3.4,4.8])t.strip(h,u-1,u+1,y-.05,y+.05,.05)})
        open.push(...t.win(back,u,12.3,1.95,3.9,{hood:'tri',rows:4,rim:.28,con:true}),...t.win(back,u,20.7,1.45,2.1,{k:'segment',rim:.19}))}
      for(let i=0;i<=n;i++){const u=Math.max(.75,Math.min(f.long-.75,i*b));loose(TRIM,PLAIN,()=>{block(f,u-.8,u+.8,-.3,1.7,1.05);block(f,u-.65,u+.65,9.4,10.6,.95);block(f,u-.75,u+.75,10.6,12,1.05)});t.col(f,u,.42,.5,1.7,9.4);t.statue(f,u,.4,12,2.9,PALE,i%3===1);t.heap(back,u,26.2,.55,()=>1.35,{n:3,out:-.1})}
      t.beam(f,11.05,1.6,.65);t.wall(box(s,u0,D,u1,D+4.5),-1,11,arches,{top:['#c7bda6',PAVING]})
      t.wall(box(s,u0,D+4.4,u1,s<0?82:85.6),-1,25,[...open,...s>0?plainBack(t,A.F(u0,85.6,u1,85.6),n):[]]);t.beam(back,19,.5,.25);t.beam(back,25,1,.85);t.teeth(back,24.75,{out:.7});t.rail(back,0,back.long,25,{h:1.05,every:b,step:.5,out:-.1});if(s>0)t.beam(A.F(u0,85.6,u1,85.6),25,.9,.6)
      // Zinc roof with a skylight, tall chimneys behind the balustrade of the north wing.
      const r=s<0?[-81.6,-69.5]:[70.5,85];t.roof(A,u0,r[0],u1,r[1],25.2,28.6,{ink:ZINC,flat:3.2});loose('#56666c',GLASS,()=>k.lid(A.box(u0+8,(r[0]+r[1])/2-2.2,u1-8,(r[0]+r[1])/2+2.2),28.75))
      if(s<0)for(const u of e<0?[-61.5,-55.5,-50,-44,-32.5,-21]:[16.5,51,56.5])t.chim(A,u,-72.4,25,30.4,1.7,3.6)
    })
  }
}
const plainBack=(t,f,n)=>t.plain(f,n,[[1.8,4.4,1.7,'round'],[12.3,3.8,1.6],[20.6,2,1.2]])

/** One front of a corner pavilion: columns beside a great window, a carved gable with two stone women over the cornice. */
function facade(k,m,o,t,f,{wide=1}={}){
  const {loose,block}=m,c=f.long/2,open=[...t.hole(f,c,.1,4,8.1,'round',2.6),...t.win(f,c,12.3,3.6,5.7,{k:'round',cols:4,rows:4,rim:.4})],near=3.7,side=(near+.6+f.long/2)/2
  for(const s of SIDES){
    if(wide)open.push(...t.hole(f,c+s*side,.1,1.5,3.6,'rect',.7,'door'),...t.hole(f,c+s*side,5.9,1.5,1.5,'ring',.6),...t.win(f,c+s*side,12.5,1.45,4.1,{hood:'tri',rows:4}),...t.win(f,c+s*side,20.8,1.3,2,{k:'segment'}))
    const a=c+s*near;loose(TRIM,PLAIN,()=>{block(f,a-1.35,a+1.35,-.3,1.7,1.65);block(f,a-1.35,a+1.35,11.05,12.1,1.55);for(const [y,h,d] of [[9.45,.35,1.5],[9.8,.75,1.42],[10.55,.5,1.8],[18.2,.3,1.45],[18.5,.65,1.38],[19.15,.5,1.75]])block(f,a-1.25-(d>1.7?.2:0),a+1.25+(d>1.7?.2:0),y,y+h,d)
      // Courses of stone at the corners.
      const e=c+s*(f.long/2-.5);for(let y=.4;y<24;y+=1.05)if(y<9.2||y>11.9)block(f,e-.5,e+.5,y,y+.82,.14)})
    for(const d of SIDES){t.col(f,a+d*.66,.95,.48,1.7,9.45);t.col(f,a+d*.64,.95,.43,12.1,18.2)}
    t.statue(f,a,.9,19.7,2.6);t.statue(f,c+s*(f.long/2-1.1),-.6,26.3,2.4);loose(TRIM,PLAIN,()=>block(f,c+s*(f.long/2-1.1)-.8,c+s*(f.long/2-1.1)+.8,25.3,26.3,.1,-1.3))
  }
  t.heap(f,c,19.8,2,e=>3.4*(1-e*e*.4),{n:5,out:.4});t.beam(f,11.05,1.6,.5);t.beam(f,19.65,1.45,.5);t.beam(f,25.4,1.1,.9);t.teeth(f,25.1,{out:.75})
  // The house over the cornice with its arched window.
  const p=f.part(c-4.6,c+4.6,-.2),q=4.6,up=t.win(p,q,27.1,2.5,4,{k:'round',cols:4,rows:4,rim:.35});t.wall([p.at(0),p.at(9.2),p.at(9.2,-4.6),p.at(0,-4.6)],25,32.6,up);t.rail(p,1.3,7.9,25.5,{h:.95,step:.42,every:9,out:.5})
  for(const s of SIDES){t.statue(p,q+s*2.9,.45,27,4.6);loose(TRIM,PLAIN,()=>{block(p,q+s*2.9-.75,q+s*2.9+.75,25.4,27,.95);block(p,q+s*2.9-.8,q+s*2.9+.8,31.6,32.6,.95);k.beam(o.spot(p,q+s*5,0,28.4),o.spot(p,q+s*6.4,0,25.9),1,.8)})}
  t.beam(p,32.7,.7,.5);t.arched(p,1,8.2,32.6,2.1,{out:.8});t.heap(p,q,33.2,2.8,e=>2.9*(1-e*e*.8),{n:7,out:.75})
  return open
}
function corners(k,m,o,t){
  const T=[['Pavillon Turgot',-1,-88.4,-69.6,62.9,82.4],['Pavillon Colbert',-1,67,85,62.6,79.6],['Pavillon Mollien',1,-89.4,-69.6,64,84],['Pavillon Daru',1,67,85,64.6,82]]
  for(const [name,s,u0,u1,v0,v1] of T)k.using(story([name,name],['A corner pavilion of the time of Napoleon III, with a steep slate roof behind carved gables.','Ein Eckpavillon aus der Zeit Napoleons III., mit steilem Schieferdach hinter gemeißelten Giebeln.']),()=>{
    const f=front(s,u0,u1,v0),open=facade(k,m,o,t,f),a=s<0?-v1:v0,b=s<0?-v0:v1,west=u0<0?A.F(u0,a,u0,b):null;if(west)open.push(...facade(k,m,o,t,west))
    t.wall(box(s,u0,v0,u1,v1),-1,25.3,open);if(!west)for(const h of [A.F(u0,a,u0,b),A.F(u1,b,u1,a)])t.beam(h,25.4,1.1,.8)
    // The steep roof with its crest.
    const e=1.6;m.hood(A.box(u0+e,a+e,u1-e,b-e),[[0,25.3],[1,29],[4.1,39]],{ink:SLATES,kind:SLATE,seams:0,cap:false});const r=[u0+e+4.1,a+e+4.1,u1-e-4.1,b-e-4.1];k.using({ink:LEAD,kind:CLOTH,loose:'roof'},()=>k.lid(A.box(...r),39))
    m.loose(LEAD,PLAIN,()=>{const lo=A.box(u0+e+1,a+e+1,u1-e-1,b-e-1),hi=A.box(...r);for(let i=0;i<4;i++)k.beam([lo[i][0],29,lo[i][1]],[hi[i][0],39,hi[i][1]],.5,.22)})
    m.loose(CREST,IRON,()=>{for(const h of sides(A.box(...r))){m.block(h,-.3,h.long+.3,38.7,39.1,.45,-.3);m.block(h,-.1,h.long+.1,39.1,39.8,.12,-.2);m.block(h,-.3,h.long+.3,39.8,40.1,.35,-.3);const n=Math.round(h.long/1.1);for(let i=0;i<=n;i++){const [x,z]=h.at(h.long*i/n,.05);k.cone(x,z,.16,.05,40.1,40.6,5)}}})
    for(const h of sides(A.box(u0+e+2,a+e+2,u1-e-2,b-e-2)))for(const d of [.22,.78])m.loose('#8b949c',PLAIN,()=>{const [x,z]=h.at(h.long*d,-.1);k.cone(x,z,.42,.36,31.6,32.6,7)})
  })
}

/** The wings between Colbert, Daru and the Pavillon de l’Horloge, each with a many-sided pavilion in its middle. */
function connectors(k,m,o,t){
  const {loose,block}=m
  for(const s of SIDES)k.using(story(s<0?['Pavilion of the north-east corner','Pavillon der Nordostecke']:['Pavilion of the south-east corner','Pavillon der Südostecke'],['Lower fronts with a rounded pavilion lead over to the older palace.','Ruhigere Fronten mit einem abgeschrägten Pavillon leiten zum älteren Palast über.']),()=>{
    const D=s<0?63:65.4,V=A,C=107,bay=(f,us)=>us.flatMap(u=>[...t.win(f,u,1.5,2.5,6.2,{k:'round',cols:4,rows:5,rim:.45}),...t.win(f,u,12.3,1.8,3.9,{hood:'tri',rows:4}),...t.win(f,u,20.7,1.4,2,{k:'segment'})])
    const f=front(s,85,128,D),X=u=>s<0?u-85:128-u,us=[88.3,93.4,98.3,115.6,120.4].map(X),open=bay(f,us)
    t.wall(box(s,85,D,128,s<0?80:86),-1,25,open);t.wall(box(s,127,D+.4,134,s<0?78:84),-1,24.8);const dress=(g,ps)=>{o.lines(g,[[-.4,1.6,.2]],{from:0,to:g.long});t.beam(g,11.05,1.5,.6,{from:0,to:g.long});t.beam(g,19,.5,.25,{from:0,to:g.long});t.beam(g,25,1,.85,{from:0,to:g.long});for(const u of ps)t.pil(g,u,1.3,9.6,.8,.35)};dress(f,[85.9,90.9,95.9,100.8,113,118,122.8].map(X))
    for(const u of [90.9,95.9,118,122.8].map(X)){loose(TRIM,PLAIN,()=>block(f,u-.55,u+.55,11,12,1.2));t.statue(f,u,.7,12,2.8);t.heap(f,u,26.1,.5,()=>1.3,{n:3,out:-.1})}
    for(const [a,b] of [[85,100.6],[113.4,127.5]])t.rail(f,Math.min(X(a),X(b)),Math.max(X(a),X(b)),25,{every:5.2,out:-.1})
    // Five sides of an octagon.
    const r=[[-6.4,0],[-6.4,1.6],[-3.4,5],[3.4,5],[6.4,1.6],[6.4,0],[6.4,-3],[-6.4,-3]].map(([a,b])=>A.P(C+a,s*(D-b))),ring=s<0?r:[...r].reverse(),fs=facesOf(ring).filter(g=>{const w=g.at(g.long/2,1),i=A.P(C,s*(D+3));return Math.hypot(w[0]-i[0],w[1]-i[1])>6.4&&g.long<7}),op=[];
    for(const g of fs)if(g.long>3)op.push(...bay(g,[g.long/2]));t.wall(ring,-1,25.6,op);for(const g of fs){dress(g,g.long>3?[.45,g.long-.45]:[]);t.rail(g,0,g.long,25.6,{every:9,out:-.1})}
    const [x,z]=A.P(C,s*(D-.4));k.using({ink:SLATES,kind:SLATE,loose:'roof'},()=>{const eave=ring.slice(0).map(([a,b])=>[a,26,b]);for(let i=0;i<eave.length;i++)o.up(eave[i],eave[(i+1)%eave.length],[x,29.4,z])})
    const v=s<0?[-79.6,-63.6]:[66,85.6];t.roof(V,85.4,v[0],128,v[1],25.2,29.2,{ink:SLATES,flat:2.6})
  })
}

/** The wing on the rue de Rivoli with its own pavilion, and the glass roofs over the three inner courts. */
function rivoli(k,m,o,t){
  const V=R,{loose}=m
  k.using(story(['Rivoli wing','Rivoli-Flügel'],['Towards the city the wing shows a long even front with stone dormers. The three courts behind it have been roofed with glass.','Zur Stadt zeigt der Flügel eine lange gleichmäßige Front mit steinernen Gauben. Die drei Höfe dahinter sind mit Glas überdacht.']),()=>{
    const range_=(u0,u1,n,{y=24.6,top=28.2,v1=21,house=true}={})=>{
      const f=V.F(u1,0,u0,0),us=spread(0,f.long,n),open=us.flatMap((u,i)=>[...t.win(f,u,1.6,2.1,5.2,{k:'round',cols:3,rows:4,rim:.35}),...t.win(f,u,7.9,1.6,1.7,{rim:.18}),...t.win(f,u,12.2,1.75,3.8,{hood:i%2?'arc':'tri',rows:4,rim:.19}),...t.win(f,u,20,1.4,2.2,{rim:.18})])
      t.wall(V.box(u0,0,u1,v1),-1,y,open);o.lines(f,[[-.4,1.4,.25]],{});t.beam(f,11,1.2,.6);t.beam(f,19,.5,.3);t.beam(f,y,1.1,.9);for(let i=0;i<=n;i++){const u=Math.max(.6,Math.min(f.long-.6,i*f.long/n));t.pil(f,u,1.2,9.8,.8,.25);loose(TRIM,PLAIN,()=>m.block(f,u-.32,u+.32,11.2,18.6,.2))}
      t.roof(V,u0,0,u1,v1,y+.1,top,{flat:5.2,ends:0})
      if(house)for(const u of us){const g=f.part(u-1.2,u+1.2,-.2),p=t.win(g,1.2,y+.9,1.1,1.7,{k:'round',rim:.2,cols:2,rows:2});t.wall([g.at(0),g.at(2.4),g.at(2.4,-3.4),g.at(0,-3.4)],y-.2,y+3,p);loose(TRIM,PLAIN,()=>{const n=5,e=i=>[-.05+2.5*i/n,y+3+.75*Math.sin(i/n*Math.PI)],P=(i,d)=>o.spot(g,e(i)[0],d,e(i)[1]);k.polygon([...range(n+1,n,-1)].map(i=>P(i,.12)));for(let i=0;i<n;i++)k.quad(P(i+1,.3),P(i,.3),P(i,-3),P(i+1,-3)),k.quad(P(i,.3),P(i+1,.3),P(i+1,-3),P(i,-3))})}
      return f
    }
    range_(-91,-24.4,12);range_(-.8,97.6,17);range_(-212,-130,11,{y:24.4,top:28,v1:24,house:true})
    // The gateway of the Rohan side, west of the wing.
    const g=V.F(-114,0,-130,0),h=V.F(-130,24,-114,24);t.wall(V.box(-130,0,-114,24),-1,24.4,[g,h].flatMap(f=>[...[3.4,8,12.6].flatMap(u=>t.hole(f,u,.1,3.4,7.2,'round',6)),...[3.4,8,12.6].flatMap(u=>[...t.win(f,u,12.2,1.8,4,{hood:'tri',rows:4}),...t.win(f,u,20,1.4,2.2)])]));for(const f of [g,h]){t.beam(f,11,1.2,.6);t.beam(f,24.5,1.1,.9)}t.roof(V,-129.6,.4,-114.4,23.6,24.5,30,{flat:3.4});range_(-114,-91,4,{v1:22})
    // The pavilion in the middle of the wing.
    const f=V.F(-.8,-2,-24.4,-2),c=11.8,open=[...t.hole(f,c,.1,4.2,8,'round',3),...t.win(f,c,12.3,3,5.4,{k:'round',cols:4,rows:4,rim:.35}),...t.win(f,c,27,2,4,{k:'round',cols:3,rows:3})];for(const s of SIDES)open.push(...t.win(f,c+s*6.6,1.6,2,5.2,{k:'round',cols:3,rows:4}),...t.win(f,c+s*6.6,12.3,1.9,4.2,{hood:'tri',rows:4}),...t.win(f,c+s*6.6,20.6,1.4,2),...t.win(f,c+s*6.6,27,1.8,3.8,{k:'round'}))
    t.wall(V.box(-24.4,-2,-.8,21.6),-1,33,open);t.beam(f,11,1.4,.6);t.beam(f,19.6,1.2,.5);t.beam(f,25.2,1,.8);for(const u of [.9,2.2,c-3.6,c-2.5,c+2.5,c+3.6,f.long-2.2,f.long-.9]){t.pil(f,u,1.2,9.5,.8,.3);t.pil(f,u,11.4,18.4,.75,.28);t.pil(f,u,26,32,.7,.25)}
    for(const h of sides(V.box(-24.4,-2,-.8,21.6)))t.beam(h,33.1,1,.8);t.pediment(f,c-5,c+5,33.1,3,{out:.8,back:5});t.roof(V,-24.4,-2,-.8,21.6,33.2,45.6,{flat:2.2});t.crest(V,-12.6,9.8,2.2,2.2,45.6,1)
    for(const u of [-23.4,-1.8])for(const v of [3,17])t.chim(V,u,v,33,38.6,1.5,2.4)
  })
  // Cross wings and the end towards the Cour Carrée.
  t.wall(A.box(-88,-126,-68.6,-82),-1,25,[...t.plain(A.F(-88,-126,-88,-83),7,[[1.6,5.6,2,'round'],[12.3,3.9,1.7],[20.6,2,1.3]],{hood:true})]);t.beam(A.F(-88,-126,-88,-83),25,1,.8);t.beam(A.F(-88,-126,-88,-83),11,1.3,.6);t.roof(A,-88,-127,-68.6,-81,25.1,28.3,{ink:ZINC,flat:5});t.rail(A.F(-88,-126,-88,-83),0,43,25,{every:6.1,out:-.1})
  t.wall(A.box(-11.8,-136,11.8,-83),-1,30.4);t.roof(A,-11.8,-136,11.8,-83.6,30.4,33.3,{ink:ZINC,flat:6,ends:0});loose('#56666c',GLASS,()=>k.lid(A.box(-3,-128,3,-92),33.42))
  t.wall(A.box(68,-126,82,-78),-1,26);t.roof(A,68,-126,82,-78,26,28.4,{ink:ZINC,flat:4})
  const E=A.F(116,-64,116,-127);t.wall(A.box(101,-127,116,-62.8),-1,25,t.plain(E,11,[[1.6,5.2,1.9,'round'],[12.3,3.9,1.7],[20.6,2,1.3]],{hood:true}));t.beam(E,25,1,.8);t.beam(E,11,1.3,.6);t.roof(A,101,-127,116,-64,25.1,28.6,{ink:ZINC,flat:4})
  k.using(story(['Glass courts','Glashöfe'],['The Cour Marly, the Cour Puget and the Cour Khorsabad lie under glass today.','Die Cour Marly, die Cour Puget und die Cour Khorsabad liegen heute unter Glas.']),()=>{
    for(const [c,y,top] of [[[[-132.1,-137.4],[-116.7,-176],[-66.5,-151.1],[-79.8,-116.7]],26.4,32.8],[[[-58,-108.2],[-44.8,-141],[4,-116.5],[-6.9,-88.2]],26.6,32.2],[[[6.5,-83.3],[16.8,-110.4],[34.7,-102.6],[24.8,-76.2]],26.6,30.2]]){
      const mid=(a,b,e=.5)=>a.map((v,i)=>v+(b[i]-v)*e),long=Math.hypot(c[2][0]-c[1][0],c[2][1]-c[1][1]),w=Math.hypot(c[1][0]-c[0][0],c[1][1]-c[0][1]),e=Math.min(.42,w*.46/long),a=mid(c[0],c[1]),b=mid(c[3],c[2]),r=[mid(a,b,e),mid(a,b,1-e)],H=([x,z],h)=>[x,h,z],[p,q]=r.map(v=>H(v,top)),d=c.map(v=>H(v,y))
      loose('#6d8a86',GLASS,()=>{o.up(d[0],d[1],p);o.up(d[1],d[2],q,p);o.up(d[2],d[3],q);o.up(d[3],d[0],p,q)})
      loose('#dfe5e3',PLAIN,()=>{const l=(s,t2)=>t2.map((v,i)=>v+(s[i]-v)),bar=(s,u)=>k.beam([s[0],s[1]+.06,s[2]],[u[0],u[1]+.06,u[2]],.16,.1),g=(s,u,x,y2,n)=>{for(let i=0;i<=n;i++)bar(mid(s,u,i/n),mid(x,y2,i/n))};void l;for(const [s,u] of [[d[0],p],[d[1],p],[d[2],q],[d[3],q],[p,q]])bar(s,u);g(d[1],d[2],p,q,16);g(d[0],d[3],p,q,16);for(const [s,u,v] of [[d[0],d[1],p],[d[3],d[2],q]])for(let i=1;i<6;i++){const z=mid(s,u,i/6),f=1-Math.abs(i/3-1);bar(z,mid(mid(s,u),v,f).map((n,j)=>j===1?y+(top-y)*f:n+(z[j]-mid(s,u)[j])*(1-f)))}for(const f of [.25,.5,.75]){bar(mid(d[1],p,f),mid(d[2],q,f));bar(mid(d[0],p,f),mid(d[3],q,f));bar(mid(d[0],p,f),mid(d[1],p,f));bar(mid(d[3],q,f),mid(d[2],q,f))}})
    }
  })
}

/** The gallery along the Seine with its row of gables, and the higher pavilion at its east end. */
function quay(k,m,o,t){
  const V=Q,{loose,block}=m
  k.using(story(['Grande Galerie','Grande Galerie'],['Henry IV had the long gallery on the Seine built from 1595 to 1610. It was 460 m long and joined the Louvre to the Tuileries. The model shows its eastern part.','Heinrich IV. ließ die lange Galerie an der Seine von 1595 bis 1610 bauen. Sie war 460 m lang und verband den Louvre mit den Tuilerien. Das Modell zeigt ihren östlichen Teil.']),()=>{
    const f=V.F(-106,140.6,78,140.6),n=26,b=f.long/n,open=[]
    for(let i=0;i<n;i++){const u=(i+.5)*b;open.push(...t.win(f,u,1.4,1.3,1.6,{rim:.19,rows:2}),...t.win(f,u,5.6,1.3,2,{rim:.19,rows:2}),...t.win(f,u,10.8,2.1,5.2,{cols:3,rows:5,rim:.3}))
      // Gables in turn pointed and round, chimneys between them.
      i%2?t.arched(f,u-2.7,u+2.7,18.4,1.5,{out:.5}):t.pediment(f,u-2.9,u+2.9,18.4,2,{out:.5,back:2.4,carve:true,roof:SLATES});for(const s of SIDES)t.pil(f,u+s*2.35,10,17,.6,.26)
      if(i){loose(TRIM,PLAIN,()=>block(f,i*b-.55,i*b+.55,18.4,20.2,.1,-1));loose(OLDTRIM,PLAIN,()=>block(f,i*b-.8,i*b+.8,20.2,20.5,.3,-1.2))}}
    for(let y=.5;y<9;y+=.85)o.lines(f,[[y,.1,.05]],{});t.beam(f,4.9,.7,.35);t.beam(f,9.8,1.2,.5);t.beam(f,18.4,1.2,.7);t.teeth(f,18.2,{out:.55,every:1.45})
    const inner=V.F(78,126.8,-106,126.8);t.wall(V.box(-106,126.8,78,140.6),-1,18.4,[...open,...t.plain(inner,24,[[1.6,3.4,1.6,'round'],[10.8,5,1.7]],{})]);t.beam(inner,18.4,.9,.6)
    t.roof(V,-106,126.8,78,140.6,18.5,26.2,{ends:1,over:.5})
    // Pavilion in the west, where the model ends.
    const p=V.F(-121,142,-106,142),w=[...t.hole(p,7.5,.1,3.8,6.8,'round',3),...t.win(p,7.5,11.6,2.6,5.4,{k:'round',cols:4,rows:4,rim:.35}),...[3,12].flatMap(u=>[...t.win(p,u,11.6,1.5,4),...t.win(p,u,20,1.3,2)])];t.wall(V.box(-121,125.6,-106,142),-1,25.4,w);for(const h of sides(V.box(-121,125.6,-106,142))){t.beam(h,10,1.2,.6);t.beam(h,18.4,1,.5);t.beam(h,25.4,1.1,.9)}for(const u of [.7,5,10,14.3])t.pil(p,u,10.4,17.4,.8,.25);t.roof(V,-121,125.6,-106,142,25.5,31.6,{flat:2.6})
  })
  k.using(story(['Salon Carré','Salon Carré'],['The pavilion between the Grande Galerie and the Galerie d’Apollon.','Der Pavillon zwischen der Grande Galerie und der Galerie d’Apollon.']),()=>{
    const f=V.F(78,141,104,141),us=spread(1.6,24.4,5),open=us.flatMap(u=>[...t.win(f,u,1.6,2,5.6,{k:'round',cols:3,rows:5,rim:.35}),...t.win(f,u,12,1.8,4.2,{hood:'flat',rows:4}),...t.win(f,u,20.6,1.7,3,{rim:.25})])
    t.wall(V.box(78,119,104,141),-1,25.8,open);for(const h of sides(V.box(78,119,104,141))){t.beam(h,10.6,1.3,.5);t.beam(h,18.8,1,.5);t.beam(h,25.8,1.2,.9)}for(const u of [.6,25.4])for(let y=.6;y<25;y+=.8)loose(TRIM,PLAIN,()=>block(f,u-.6,u+.6,y,y+.6,.12));for(const u of [us[1],us[3]])t.pediment(f,u-2.4,u+2.4,25.8,1.8,{out:.5,back:3,carve:false,roof:SLATES})
    m.hood(V.box(77.8,118.8,104.2,141.2),[[0,25.9],[2,29.2],[2.4,29.4],[7.2,31.4]],{ink:SLATES,kind:SLATE,seams:0});loose('#56666c',GLASS,()=>k.lid(V.box(85.5,126.5,96.5,133.5),31.55));for(const u of [79.2,102.8])t.chim(V,u,130,25,35,1.5,3)
  })
  k.using(story(['Galerie d’Apollon','Apollo-Galerie'],['The gallery was rebuilt after a fire in 1661. Its narrow front looks to the Seine.','Die Galerie wurde nach einem Brand von 1661 neu gebaut. Ihre schmale Front blickt zur Seine.']),()=>{
    const f=V.F(104,140,119,140),c=7.5,s=V.F(119,140,119,82),open=[...t.hole(f,c,.1,3.4,7.4,'round',3),...t.win(f,c,11.4,2.4,5.4,{k:'round',cols:4,rows:4,rim:.35}),...t.plain(s,10,[[1.4,4.8,1.9,'round'],[11.4,4.6,1.9]],{hood:true})]
    t.wall(V.box(104,80,119,140),-1,19.4,open);for(const h of [f,s]){t.beam(h,10,1.3,.55);t.beam(h,19.4,1.2,.8);t.teeth(h,19.2,{out:.6})}for(const u of [.8,2.4,4.6,10.4,12.6,14.2])t.pil(f,u,10.4,18,.75,.26);for(let i=0;i<=10;i++)t.pil(s,Math.max(.5,Math.min(s.long-.5,i*5.8)),10.4,18,.7,.24);t.arched(f,c-3.6,c+3.6,19.4,2.6,{out:.7})
    m.hood(V.box(103.7,79.7,119.3,140.3),[[0,19.5],[1.4,23],[3.4,25.8],[7,28]],{ink:SLATES,kind:SLATE,seams:0});for(const v of [92,103,114,126])t.chim(V,117.4,v,19.4,27.4,1.1,2.2)
  })
}

/** What stands around the two open courts behind the Denon wing. */
function backs(k,m,o,t){
  const {loose}=m,rows=[[1.6,4.6,1.8,'round'],[12.3,3.8,1.6],[20.2,2.2,1.3]]
  k.using(story(['Behind the Denon wing','Hinter dem Denon-Flügel'],['Three blocks join the wing on the court to the gallery on the Seine. Between them lie the Cour Lefuel and the Cour Visconti.','Drei Querbauten verbinden den Flügel am Hof mit der Galerie an der Seine. Dazwischen liegen die Cour Lefuel und die Cour Visconti.']),()=>{
    const w=A.F(-88.6,84,-88.6,127),wo=t.plain(w,7,rows,{hood:true});t.wall(A.box(-88.6,83,-68.4,127.4),-4,25,[...wo,...t.plain(A.F(-68.4,126,-68.4,87),6,rows)]);t.beam(w,25,1,.8);t.beam(w,11,1.3,.6);t.rail(w,0,w.long,25,{every:6.1,out:-.1});t.roof(A,-88.6,83,-68.4,127.4,25.1,28,{ink:ZINC,flat:5});for(const v of [95,107,118])t.chim(A,-83,v,25,30.6,2.6,1.3)
    t.wall(A.box(-13.2,84.5,13,127.4),-4,29.4,[...t.plain(A.F(13,126,13,87),6,rows),...t.plain(A.F(-13.2,87,-13.2,126),6,rows)]);t.roof(A,-13.2,84.8,13,127.4,29.5,32.9,{ink:ZINC,flat:7.5});loose('#5a6a70',GLASS,()=>{k.lid(A.box(-6.5,91,-.6,121),33.05);k.lid(A.box(.6,91,6.5,121),33.05)});for(const h of [A.F(13,127,13,85.6),A.F(-13.2,85.6,-13.2,127)])t.beam(h,29.4,1,.7)
    t.wall(A.box(67,81,104.5,127),-4,23.6,t.plain(A.F(67,87,67,126),6,rows.slice(0,2)));t.roof(A,67.4,88,75,126,23.6,25.2,{ink:ZINC});loose('#5a6a70',GLASS,()=>{const a=A.box(76,90,97,118),b=A.box(84,99,89,109);void b;k.lid(a,24)});t.roof(A,76,90,97,118,23.9,26.4,{ink:'#8a9ea2'});t.roof(A,98,86,104.5,118,23.6,27.6,{})
    // The horseshoe ramp of the Cour Lefuel.
    k.using({ink:STONE,kind:ASHLAR,loose:true},()=>{for(let i=0;i<8;i++){const a=(-100+i*25)*Math.PI/180,b=(-100+(i+1)*25)*Math.PI/180,q=(r,c)=>A.P(-27+Math.cos(c)*r,104+Math.sin(c)*r);k.solid([q(6,a),q(10,a),q(10,b),q(6,b)],-4,-2.4+i*.45)}})
    void o
  })
}

/** A pyramid of glass: middle u, v, half its side, height, rows of panes; askew: turned by half a right angle. */
function glassy(k,m,o,u,v,a,h,n,y,askew){
  const c=askew?[[-a,0],[0,-a],[a,0],[0,a]]:[[-a,-a],[a,-a],[a,a],[-a,a]],base=c.map(([p,q])=>A.P(u+p,v+q)),[x,z]=A.P(u,v),top=[x,y+h,z],H=([p,q])=>[p,y,q],mix=(p,q,e)=>p.map((s,i)=>s+(q[i]-s)*e),big=n>10
  k.using({ink:big?'#64767d':'#5d6e76',kind:GLASS,loose:big?'roof':true},()=>{for(let i=0;i<4;i++)o.up(H(base[i]),H(base[(i+1)%4]),top)})
  m.loose('#6e777c',IRON,()=>{for(let i=0;i<4;i++){const p=H(base[i]),q=H(base[(i+1)%4]);k.beam(p,top,big?.22:.12,big?.2:.12);k.beam(p,q,big?.3:.16,big?.4:.2);for(let j=1;j<n;j++){const s=mix(p,q,j/n);k.beam(s,mix(p,top,j/n),big?.1:.07,big?.09:.06);k.beam(s,mix(q,top,1-j/n),big?.1:.07,big?.09:.06)}}})
}
function pyramid(k,m,o,t){
  const {loose}=m
  k.using(story(['The Pyramid','Die Pyramide'],['The entrance of the museum, by I. M. Pei, inaugurated on 29 March 1989: 21 m high, 35 m wide, of 675 lozenges and 118 triangles of glass.','Der Eingang des Museums von I. M. Pei, am 29. März 1989 eingeweiht: 21 m hoch, 35 m breit, aus 675 Rauten und 118 Dreiecken aus Glas.']),()=>{
    glassy(k,m,o,0,0,17.5,21,18,.15,false)
    // The door in the west side.
    const f=A.F(-17.6,-3.4,-17.6,3.4),[a,b]=[f.at(0,.5),f.at(6.8,.5)];k.using({ink:'#7d868a',kind:PLAIN,loose:true},()=>{k.solid([a,b,f.at(6.8,-3),f.at(0,-3)],0,3.6)});loose('#39434a',GLASS,()=>t.strip(f,.3,6.5,.1,3.2,.54));loose('#c9ccca',PLAIN,()=>{for(const u of [1.4,2.7,4.1,5.4])t.strip(f,u-.05,u+.05,.1,3.2,.57)})
  })
  k.using(story(['Small pyramids','Kleine Pyramiden'],['They bring daylight into the passages to the three wings.','Sie bringen Tageslicht in die Zugänge zu den drei Flügeln.']),()=>{for(const [u,v] of [[0,-45.6],[45.6,0],[0,45.4]]){glassy(k,m,o,u,v,5.6,4.9,5,.35,true);k.using({ink:'#8f8f8b',kind:PLAIN,loose:true},()=>k.solid(A.ring([[u-5.9,v],[u,v-5.9],[u+5.9,v],[u,v+5.9]]),-.2,.36))}})
  k.using(story(['Basins','Becken'],['Triangles of dark granite and still water repeat the shapes of the Pyramid.','Dreiecke aus dunklem Granit und stilles Wasser wiederholen die Formen der Pyramide.']),()=>{
    const pool=list=>{const r=A.ring(list);k.using({ink:'#83868a',kind:PLAIN,loose:true},()=>k.solid(r,-.3,.5));k.using({ink:'#66767c',kind:WATER,loose:true},()=>k.lid(grow(r,-.9),.53))}
    pool([[-17,-19.4],[0,-36.4],[17,-19.4]]);pool([[-17,19.4],[0,36.4],[17,19.4]]);pool([[19.4,-17],[36.4,0],[19.4,17]])
    for(const s of SIDES){pool([[3,s*38.4],[37.6,s*38.4],[37.6,s*3.6]]);pool([[-37,s*38.4],[-3,s*38.4],[-20,s*21.2]])
      const [x,z]=A.P(27.5,s*27.5);loose('#dfe9ea',PLAIN,()=>{for(let i=0;i<7;i++){const a=i/7*TAU;k.cone(x+Math.cos(a)*1.4*(i?1:0),z+Math.sin(a)*1.4*(i?1:0),.13,.04,.5,i?2.4:4,5)}})}
  })
  k.using(story(['Louis XIV','Ludwig XIV.'],['Pei had the statue of Louis XIV on his horse set up here. It marks the line of sight through the Tuileries garden to the Grande Arche.','Pei ließ das Reiterbild Ludwigs XIV. hier aufstellen. Es markiert die Sichtachse durch den Tuileriengarten zur Grande Arche.']),()=>{
    const [x,z]=A.P(-63.6,14.6),q=(a,y,b=0)=>{const r=290/57.2958;return [x+Math.sin(r)*a-Math.cos(r)*-b,y,z-Math.cos(r)*a+Math.sin(r)*b]};k.using({ink:'#dcd5c5',kind:PLAIN},()=>{k.solid(A.box(-65.8,13.4,-61.4,15.8),0,3.1);k.solid(A.box(-66.2,13,-61,16.2),0,.7)})
    loose('#5e6660',PLAIN,()=>{k.beam(q(-1,5),q(1,5.3),.9,1);k.beam(q(.9,5.4),q(1.7,6.8),.55,.6);k.beam(q(1.6,6.8),q(2.4,6.2),.4,.45);for(const [a,b,d] of [[-1,-1.4,.3],[-.8,-.6,-.3],[.9,1,.3],[.9,1.9,-.3]])k.beam(q(a,4.8,d),q(b,b>1.5?4.1:3.1,d),.26,.26);k.beam(q(-1.3,5.2),q(-1.8,3.8),.24,.24);const [c,,d]=q(0,0);k.cone(c,d,.42,.36,5.6,6.9,7);k.cone(c,d,.24,.2,6.9,7.4,7);k.beam(q(.1,6.6,.3),q(1.1,6.9,.5),.2,.2);k.beam(q(-.4,6.6),q(-1.3,6),.5,.3)})
  })
}
function courts(k,m,o,t){
  const {loose}=m
  // Granite of the Cour Napoléon with its lines, laid over the levelled ground.
  loose('#bdb8ad',PAVING,()=>k.lid(A.ring([[-101,-68],[130,-68],[130,68],[-101,68]]),.05));loose('#a9a59b',PLAIN,()=>{const line=(a,b)=>{const [p,q]=[A.P(...a),A.P(...b)],l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=[-(q[1]-p[1])/l*.12,(q[0]-p[0])/l*.12];o.up([p[0]-n[0],.075,p[1]-n[1]],[q[0]-n[0],.075,q[1]-n[1]],[q[0]+n[0],.075,q[1]+n[1]],[p[0]+n[0],.075,p[1]+n[1]])};for(let i=-3;i<=11;i++)for(const s of SIDES){const u=-120+i*17.6,a=Math.max(-99,u),b=Math.min(119,u+122),y=q=>s*(-61+(q-u));if(b>a)line([a,y(a)],[b,y(b)])}})
  for(const s of SIDES)for(let u=-64;u<66;u+=13)if(Math.abs(u)>14){const [x,z]=A.P(u,s*58.6);t.lamp(x,.05,z)}
  k.using(story(['Fountain court','Brunnenhof'],['Four fields of paving and a round basin fill the Cour Carrée.','Vier gepflasterte Felder und ein rundes Becken füllen die Cour Carrée.']),()=>{
    loose('#cfcbc2',PAVING,()=>k.lid(B.box(-61.5,-61,61,62),G1+.04));loose('#b3a692',PAVING,()=>{for(const s of SIDES)for(const e of SIDES){const c=[[8,14],[14,8],[48,8],[54.5,14],[54.5,47],[48,53.5],[14,53.5],[8,47]].map(([u,v])=>[u*s-.8,v*e]);k.lid(B.ring(c),G1+.07)}})
    const [x,z]=B.P(-.6,-.3),r=round(x,z,9.2,40);k.using({ink:'#c6beac',kind:PLAIN,loose:true},()=>{k.band(r,0,k.lengthOf(r),-.8,0,G1-.2,G1+.7);k.cone(x,z,.9,.5,G1,G1+.9,12);k.cone(x,z,.5,1.2,G1+.9,G1+1.3,12)});k.using({ink:'#6f8280',kind:WATER,loose:true},()=>k.lid(round(x,z,8.5,40),G1+.42))
  })
  void EARTH
}

/** Streets, the wall of the quay, lawns and the bridge to the south. */
const QUAI=[[-268,102],[-240,112],[-190,126],[-140,136],[-90,149],[-40,165],[10,175],[60,184],[110,199],[160,208],[210,220],[246,228]]
function streets(k,m,o,t,q,ground){
  const {loose}=m,ribbon=(pts,w,ink,lift)=>loose(ink,CLOTH,()=>{
    const fine=pts.flatMap((a,i)=>{const b=pts[i+1];if(!b)return [a];const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/7);return range(n,0,1/n).map(e=>[a[0]+(b[0]-a[0])*e,a[1]+(b[1]-a[1])*e])}),rows=fine.map((p,i)=>{const a=fine[Math.max(0,i-1)],b=fine[Math.min(fine.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/l,(b[0]-a[0])/l];return range(5,-1,.5).map(s=>{const x=p[0]+n[0]*s*w/2,z=p[1]+n[1]*s*w/2;return [x,ground(x,z)+lift,z]})})
    for(let i=0;i<rows.length-1;i++)for(let j=0;j<4;j++)o.up(rows[i][j],rows[i+1][j],rows[i+1][j+1],rows[i][j+1])
  }),RIV=[[-240,-280],[-123.3,-222.9],[-68.4,-196.7],[-13.5,-169],[142.6,-92],[195.4,-66.1],[246,-40]],QUAY=[[-248,78],[-231.4,83.2],[-46.3,146.5],[-35.1,149.2],[1.3,153.7],[56.8,161.8],[100.5,170.8],[171.8,184.9],[193.9,190.3],[246,204]]
  ribbon(RIV,24,GRANITE,.3);ribbon(RIV,15,'#7d7d7b',.42);ribbon(QUAY,15,'#7d7d7b',.12)
  for(const l of [[[193.9,190.3],[213.5,133.2],[246.5,35.1],[267,-29.1]],[[165.4,-158.4],[142.6,-92]],[[8.8,-223.7],[-13.5,-169]],[[-49.5,-245.8],[-68.4,-196.7]]])ribbon(l,9,'#838280',.14)
  // The road around the Place du Carrousel.
  const c=A.P(-137,-2),ring=range(41,0,TAU/40).map(a=>[c[0]+Math.cos(a)*36,c[1]+Math.sin(a)*36]);ribbon(ring,13,'#908f8c',.12);ribbon([A.P(-130,-38),A.P(-116,-80),A.P(-112,-128)],14,'#908f8c',.12);ribbon([A.P(-137,34),A.P(-137,126)],14,'#908f8c',.12)
  ribbon(range(41,0,TAU/40).map(a=>[c[0]+Math.cos(a)*21,c[1]+Math.sin(a)*21]),16,'#7f9a58',.1);{const g=A.box(-149,-12.5,-126.5,10),h=Math.max(...g.map(p=>ground(...p)),ground(...c));k.using({ink:GRANITE,kind:PLAIN,loose:true},()=>k.solid(g,h-3,h+.4));loose('#56666c',GLASS,()=>k.lid(A.box(-146.5,-10,-129,7.5),h+.45))}
  // Lawns north and south of the Cour Carrée and beside the colonnade.
  const lawn=ring=>loose('#7f9a58',EARTH,()=>{const [a,b,c,d]=ring,L=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]),n=Math.ceil(L(a,b)/4),w=Math.ceil(L(b,c)/4),at=(i,j)=>{const e=i/n,g=j/w,x=(a[0]*(1-e)+b[0]*e)*(1-g)+(d[0]*(1-e)+c[0]*e)*g,z=(a[1]*(1-e)+b[1]*e)*(1-g)+(d[1]*(1-e)+c[1]*e)*g;return [x,ground(x,z)+.4,z]};for(let i=0;i<n;i++)for(let j=0;j<w;j++)o.up(at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1))})
  for(const r of [[-60,-104,-17,-86],[17,-101,46,-86],[-55,94,-16,113],[14,94,46,111]])lawn(B.box(...r))
  k.using(story(['Quay','Kai'],['Street, trees and a lower bank lie between the palace and the Seine.','Straße, Bäume und ein tieferes Ufer liegen zwischen dem Palast und der Seine.']),()=>{
    k.using({ink:'#cbc0a6',kind:ASHLAR,loose:true},()=>{for(let i=0;i<QUAI.length-1;i++){const f=face(QUAI[i],QUAI[i+1]),a=ground(...f.at(0,-6)),b=ground(...f.at(f.long,-6)),h=Math.max(Math.min(Math.max(a,b),1.2),-.4);k.solid([f.at(0,.5),f.at(f.long,.5),f.at(f.long,-.5),f.at(0,-.5)],-8,h+.95)}})
  })
  k.using(story(['Pont des Arts','Pont des Arts'],['The footbridge leads straight to the middle of the south front.','Der Fußgängersteg führt genau auf die Mitte der Südfront zu.']),()=>{
    const a=[53,176],b=[26.5,256],f=face(a,b),n=9;loose('#a08a6b',PLAIN,()=>k.solid([f.at(0,5),f.at(f.long,5),f.at(f.long,-5),f.at(0,-5)],.8,1.25));loose('#3f4645',IRON,()=>{for(const s of [-5,5]){const p=(u,y)=>o.spot(f,u,s,y);k.beam(p(0,2.3),p(f.long,2.3),.12,.12);k.beam(p(0,.75),p(f.long,.75),.3,.5);for(let i=0;i<=n*3;i++)k.beam(p(f.long*i/n/3,1),p(f.long*i/n/3,2.3),.1,.1);for(let i=0;i<4;i++){const w=f.long/4,c=e=>p(w*(i+e),-4+4.5*Math.sin(e*Math.PI));for(let j=0;j<8;j++)k.beam(c(j/8),c((j+1)/8),.3,.35)}}})
    k.using({ink:'#cbc0a6',kind:ASHLAR,loose:true},()=>{for(const i of [1,2,3]){const u=f.long*i/4;k.solid([f.at(u-1.8,7),f.at(u+1.8,7),f.at(u+1.8,-7),f.at(u-1.8,-7)],-12,-3.6)}})
  })
}

export const castle=surveyed({
  id:'louvre',name:['Louvre Palace','Louvre'],place:['Paris, France','Paris, Frankreich'],spot:[2.3372,48.8607],zero:34,survey:250,office:'fr',park:165,reach:260,woods:[0,0],fade:[250,430],themes:[['5',['Baroque','Barock']]],
  clear:clearOf([A.ring([[-150,-66],[128,-66],[128,66],[-150,66]]),A.ring([[-90,-130],[118,-130],[118,142],[-120,142],[-120,60],[-90,60]]),R.box(-214,-3,100,30),B.box(-125,50,-60,96),A.ring([[-172,-40],[-100,-40],[-100,40],[-172,40]]),B.box(-88,-90,100,92)]),
  soil:{uGrass:'#8f8d84',uDry:'#98958b',uSoil:'#87837a',uRock:'#8a857b',uTree:'#4c5e38',uPath:'#b5b0a4'},
  level:[[round(...A.P(-137,-2),45,24),-.5],[A.box(-68,87,-13,126),-2.6],[A.ring([[-96,-70],[132,-70],[132,70],[-96,70]]),0],[B.box(-63,-64,63,64),G1],[B.box(80,9,90.4,95),-5.4],[B.box(80,-93,90.4,-9),-5.4],[B.box(51,90,90.4,95),-5.4],[B.box(51,-93,90.4,-89),-5.4],[B.box(90.4,-93,116,95),(x,z,y)=>Math.min(y,G1-.05)]],
  look:{loose:true,wall:['#e0d6c2',6],trim:'#e6dfcf',windows:{wide:1.4,high:2.3,every:10,story:4.6},parts:[]},
  more,
  about:['The outlines, eaves, ridges and domes follow the laser survey and the aerial picture of the French mapping agency, to about half a metre. The trees and the houses around come from the same survey. The fronts of the Cour Napoléon, the Pavillon de l’Horloge, the Cour Carrée, the colonnade and the front to the Seine are drawn by hand after photographs. Windows that are alike in the photographs are repeated by rule, and the south, east and north sides of the Cour Carrée share one drawing. Sizes of the Pyramid are those given by the museum. Estimated are the front on the rue de Rivoli, the sides on inner courts, chimneys and much of the ornament; statues and reliefs are only hinted at. The model ends in the west shortly before the Carrousel arch: the rest of the Grande Galerie, the Pavillon de Flore and the Pavillon de Marsan are missing. The inside is not shown.','Umrisse, Traufen, Firste und Kuppeln folgen der Laservermessung und dem Luftbild des französischen Kartenamts, auf etwa einen halben Meter genau. Bäume und Häuser ringsum stammen aus derselben Vermessung. Die Fronten der Cour Napoléon, der Pavillon de l’Horloge, die Cour Carrée, die Kolonnade und die Front zur Seine sind von Hand nach Fotografien gezeichnet. Fenster, die auf den Fotografien gleich sind, werden nach Regeln wiederholt, und Süd-, Ost- und Nordseite der Cour Carrée teilen sich eine Zeichnung. Die Maße der Pyramide sind die des Museums. Geschätzt sind die Front an der Rue de Rivoli, die Seiten an den inneren Höfen, Kamine und viel vom Schmuck; Statuen und Reliefs sind nur angedeutet. Das Modell endet im Westen kurz vor dem Triumphbogen des Carrousel: Der Rest der Grande Galerie, der Pavillon de Flore und der Pavillon de Marsan fehlen. Das Innere ist nicht dargestellt.'],
  stages:[[2026,['Today','Heute'],['The palace as a museum, with the Pyramid as its entrance since 1989.','Der Palast als Museum, seit 1989 mit der Pyramide als Eingang.']]],
  home:[[-60,6,-20],262,24,330],cover:[[-50,8,-15],262,22,275],mini:{view:[[0,8,0],215,38,520],foot:-2},table:[5,0,212,215],
  sights:[
    [['The Pyramid','Die Pyramide'],[-85,8,-30],291,7,95],
    [['Pavillon de l’Horloge','Pavillon de l’Horloge'],[36,22,13],109,7,75],
    [['Lescot wing','Lescot-Flügel'],[28,12,38],105,9,62],
    [['Colonnade','Kolonnade'],[180,14,63],109,7,120],
    [['South front','Südfront'],[70,12,122],199,11,165],
    [['Pavillon Richelieu','Pavillon Richelieu'],[-76,20,-95],190,5,70],
    [['Pavillon Denon and Pavillon Mollien','Pavillon Denon und Pavillon Mollien'],[-150,18,14],345,9,95],
    [['Rivoli wing','Rivoli-Flügel'],[-60,14,-168],4,26,150],
    [['Cour Carrée','Cour Carrée'],[100,8,37],285,34,150],
    [['From above','Von oben'],[-10,0,-10],205,58,520]],
  story:[
    ['In 1190 Philip II had a fortress built here in front of the new wall of Paris, with ten towers and a round keep in the middle. Around 1380 a new wall took the Louvre into the city, and Charles V made it a residence.','1190 ließ Philipp II. hier vor der neuen Mauer von Paris eine Festung bauen, mit zehn Türmen und einem runden Wohnturm in der Mitte. Um 1380 schloss eine neue Mauer den Louvre in die Stadt ein, und Karl V. machte ihn zur Residenz.'],
    ['In 1546 Francis I ordered a new wing from Pierre Lescot. Under Louis XIII Jacques Lemercier added the Pavillon de l’Horloge in 1639, and Louis XIV had the Cour Carrée closed on all four sides.','1546 bestellte Franz I. bei Pierre Lescot einen neuen Flügel. Unter Ludwig XIII. fügte Jacques Lemercier 1639 den Pavillon de l’Horloge an, und Ludwig XIV. ließ die Cour Carrée auf allen vier Seiten schließen.'],
    ['Napoleon III joined the Louvre to the Tuileries: between 1852 and 1857 the Richelieu and Denon wings rose. The Tuileries burned down in 1871.','Napoleon III. verband den Louvre mit den Tuilerien: Zwischen 1852 und 1857 entstanden die Flügel Richelieu und Denon. 1871 brannten die Tuilerien ab.'],
    ['In 1981 François Mitterrand started the Grand Louvre project. I. M. Pei put the entrance under a pyramid of glass, which opened in 1989.','1981 stieß François Mitterrand das Projekt Grand Louvre an. I. M. Pei legte den Eingang unter eine Pyramide aus Glas, die 1989 eingeweiht wurde.']],
  sources:[['Musée du Louvre: A pyramid for a symbol','https://www.louvre.fr/en/explore/the-palace/a-pyramid-for-a-symbol'],['Musée du Louvre: Du palais au musée','https://api-www.louvre.fr/sites/default/files/2022-07/1_Du%20Palais%20au%20mus%C3%A9e-OK.pdf']]
})
