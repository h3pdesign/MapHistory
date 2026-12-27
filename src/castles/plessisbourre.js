import {surveyed} from './survey.js'
import {drum,face,mason,side} from './facade.js'
import {clearOf,turned,valois} from './valois.js'
import {ASHLAR,BRICK,CLOTH,frame,GLASS,IRON,PLAIN,RUBBLE,SLATE,WOOD} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. u runs along the entrance side to the east, v from the bridge to the south.
// 0 is the court, 30.3 m above the sea.
const D=turned(0,0,88.2),{P,F,box,ring,bear}=D
const STONE='#e6ddc4',TRIM='#eee6d0',SLATES='#666a6e',LEAD='#7b838a',BRICKS='#c39a84',SAND='#d8c6a2',GRASS='#7f8f55',ROUGH='#a69c88'
// Houses of the map within this ring are left out, see scripts/castle_france.py.
const BARE=[[[-42,-41],[42,-41],[42,48],[-42,48]],[[-30,-114],[38,-114],[38,-70],[-30,-70]]]
const story=(name,text)=>({item:{name,text}})
/** Faces by the side they look to; c gives the place along the face for u or v. */
const north=(v,a,b)=>Object.assign(F(b,v,a,v),{c:u=>b-u}),south=(v,a,b)=>Object.assign(F(a,v,b,v),{c:u=>u-a}),east=(u,a,b)=>Object.assign(F(u,b,u,a),{c:v=>b-v}),west=(u,a,b)=>Object.assign(F(u,a,u,b),{c:v=>v-a})
const WATER=-1.4,DEEP=-3.4,LAWN=-.12
/** The east range stands askew: u of its court wall, ridge and outer wall at v. */
const IN=v=>18.5-.14*v,TOP=v=>22.05-.14*v,OUT=v=>25.6-.14*v
/** A face whose place is given by v, to the east or to the west. */
const askew=(line,a,b,out)=>{const f=out?F(line(b),b,line(a),a):F(line(a),a,line(b),b);return Object.assign(f,{c:v=>(out?b-v:v-a)/(b-a)*f.long})}
// The towers: middle, radius, eaves, tip.
const NW=[-28.2,-28.1,4.7,11.8,21.3],NE=[29.3,-27.2,4.7,11.9,21.6],SW=[-29.4,30.8,4.6,16.4,24.2],SE=[20.7,34.5,5.4]
const POND=[[-71,-64],[-66,-69],[-45,-67.5],[-25,-68.5],[-12,-71.5],[-11,-73.2],[31,-73.2],[31.6,-104],[32,-121],[44.6,-121],[45,-104],[52,-70],[61,-69.5],[82,-60],[73.5,14],[65,87.3],[-54,86.3],[-63.4,82.6],[-71.5,75.5]]

function more(k){k.using({ink:STONE,kind:ASHLAR},()=>{
  const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:'#4b525a'}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:SLATES,lead:LEAD}),t=tools(k,m,o),all=[k,m,o,t]
  lodge(...all);gate(...all);chapel(...all);ranges(...all);gallery(...all);towers(...all);island(...all);yard(...all)
})}

function tools(k,m,o){
  const {loose,block}=m,{up}=o,p=(u,v,y)=>{const [x,z]=P(u,v);return [x,y,z]}
  /** A window with a frame and, if wanted, the ledge that turns down on both sides. */
  const win=(f,u,y,w,h,{n=w>1?2:1,bar=h>1.7?[.62]:[],hood=false,...own}={})=>o.cross(f,u,y,w,h,{n,cross:bar,panes:0,rim:.14,post:.12,deep:.3,hood:hood?'flat':undefined,...own})
  const hole=(f,u,y,w=.5,h=.7)=>[f.at(u),y,'rect',w,h,.3,'dark']
  const doorway=(f,u,y,w,h)=>{loose(TRIM,PLAIN,()=>m.arch(f,u,y,y+h-w/2,w/2+.03,.16,.07,8));return [f.at(u),y,'segment',w,h,.3,'door']}
  /** Slits for the beams of a drawbridge, or of the wall-walk. */
  const slit=(f,u,y0,y1,w=.22)=>loose('#4a4740',PLAIN,()=>block(f,u-w/2,u+w/2,y0,y1,.025))
  /** A chimney of brick with a hat of small holes. */
  const stack=(u,v,l,w,y0,y1)=>{const [x,z]=P(u,v),g=frame(x,z,D.turn);k.using({ink:BRICKS,kind:BRICK},()=>k.box(g,l,w,y0,y1));loose('#bf7a5a',PLAIN,()=>{k.box(g,l+.16,w+.16,y1-.95,y1-.82);k.box(g,l+.14,w+.14,y1-.14,y1+.04)});loose('#4a3029',PLAIN,()=>{for(const s of [-1,1])for(const [f,L] of [[face(P(u-s*l/2,v+s*w/2),P(u+s*l/2,v+s*w/2)),l],[face(P(u+s*l/2,v+s*w/2),P(u+s*l/2,v-s*w/2)),w]])for(let i=0,n=Math.max(1,Math.round(L/.6));i<n;i++)block(f,(i+.5)*L/n-.07,(i+.5)*L/n+.07,y1-.6,y1-.35,.015)})}
  /** A roof with a flatter foot: each side a list of [u, v, y] lines from the eaves to the ridge. */
  const slope=(...rows)=>k.using({ink:SLATES,kind:SLATE},()=>{for(let i=0;i<rows.length-1;i++){const [a,b]=rows[i],[c,d]=rows[i+1],q=[p(...a),p(...b)];c===d||Math.hypot(c[0]-d[0],c[1]-d[1])<.01?up(...q,p(...c)):up(...q,p(...d),p(...c))}})
  const crest=(a,b)=>loose(LEAD,PLAIN,()=>k.beam(p(...a),p(...b),.26,.18))
  const eave=(f,y,a=0,b=f.long)=>loose(TRIM,PLAIN,()=>block(f,a,b,y-.24,y,.16))
  /** A dormer of stone that grows out of the wall, with its steep gable set with leaves. */
  const dorm=(f,u,y,top,tip,{w=1.75,wide=.8,win:[a,h],deep=3,rich=false})=>{
    const d=f.part(u-w/2,u+w/2,.1),q=d.at,c=w/2;k.solid([q(0),q(w),q(w,-deep),q(0,-deep)],y,top,{openings:win(d,c,a,wide,h,{rim:.12,deep:.09,hood:false})})
    o.lines(d,[[y+.05,.14,.1],[top-.08,.16,.13]]);m.gable(d,top,tip,{thick:.34,copeWide:.18})
    o.hip([q(0,-.2),q(0,-deep-1),q(w,-deep-1),q(w,-.2)],q(c,-.2),q(c,-deep-1),top+.05,tip-.25,{over:.04,gables:[1,1],ridge:SLATES})
    loose(TRIM,PLAIN,()=>{const [x,,z]=o.spot(d,c,-.15,0);for(let i=1;i<5;i++)for(const s of [-1,1]){const r=i/5,g=o.spot(d,c+s*c*(1-r)*1.04,-.15,top+(tip-top)*r+.12);k.cone(g[0],g[2],.09,.05,g[1],g[1]+.2,5)}k.cone(x,z,.08,.06,tip,tip+.75,6);k.beam([x-.26,tip+.62,z],[x+.26,tip+.62,z],.1);k.beam([x,tip+.62,z-.26],[x,tip+.62,z+.26],.1);if(rich)for(const s of [.12,w-.12])o.pinnacle(...o.spot(d,s,.06,top-.6),1.9,.12)})
  }
  /** Small triangular vents of slate on a roof. */
  const vent=(u,v,y,b)=>{const [x,z]=P(u,v),f=side(x,z,0,bear(b),.6);k.using({ink:SLATES,kind:PLAIN},()=>{up(o.spot(f,0,0,y),o.spot(f,.3,0,y+.45),o.spot(f,.3,-1.1,y+.45));up(o.spot(f,.6,0,y),o.spot(f,.3,0,y+.45),o.spot(f,.3,-1.1,y+.45))});loose('#33363a',PLAIN,()=>k.polygon([o.spot(f,.06,-.03,y),o.spot(f,.54,-.03,y),o.spot(f,.3,-.03,y+.38)]))}
  /** Brackets of three stones under a crown that stands out from a face. */
  const brackets=(f,y0,y1,out,{every=.78,a=0,b=f.long}={})=>loose(TRIM,PLAIN,()=>{const n=Math.max(1,Math.round((b-a)/every)),e=(b-a)/n;for(let i=0;i<n;i++)for(let j=0;j<3;j++)block(f,a+(i+.5)*e-.16,a+(i+.5)*e+.16,y0+(y1-y0)*j/3,y0+(y1-y0)*(j+1)/3,out*(j+1)/3,-.1,out*(j+.55)/3)})
  const point=(u,v,r,y0,y1,{n=24,lip=.25}={})=>{const [x,z]=P(u,v),h=y1-y0;o.bell(x,z,[[r+lip,y0],[r*.84,y0+h*.16],[.05,y1]],{ink:SLATES,n});loose(LEAD,PLAIN,()=>k.cone(x,z,.14,.05,y1-.4,y1+.3,7))}
  const vane=(u,v,y,h=1.6)=>{const [x,z]=P(u,v);loose('#33383c',IRON,()=>{k.cone(x,z,.05,.03,y,y+h,5);k.beam([x-.32,y+h*.62,z],[x+.32,y+h*.62,z],.045);k.beam([x,y+h*.62,z-.32],[x,y+h*.62,z+.32],.045);k.cone(x,z,.02,.14,y+h*.25,y+h*.33,6);k.cone(x,z,.14,.02,y+h*.33,y+h*.41,6)})}
  return {p,win,hole,doorway,slit,stack,slope,crest,eave,dorm,vent,brackets,point,vane}
}

/** The great lodge on the south side, three storeys high. */
function lodge(k,m,o,t){
  const {loose,block}=m,S=south(34.6,-28.4,17.2),C=north(22.1,-28.4,17.2),W=west(-28.4,18,34.6),E=east(17.2,22.1,34.6),open=[]
  k.using(story(['Great lodge','Großes Logis'],['The rooms of the lord of the castle lie on the south side, over the widest water. Towards the court it has tall dormers with leafy gables and a stair in a tower with many sides, an early sign of the Renaissance beside the drawbridge and gun walks of a fortress.','Die Räume des Schlossherrn liegen an der Südseite über dem breitesten Wasser. Zum Hof hat das Logis hohe Gauben mit Blattwerk an den Giebeln und eine Treppe in einem vieleckigen Turm, ein früher Hauch der Renaissance neben Zugbrücke und Wehrgang einer Festung.']),()=>{
    // South front: three storeys, small openings of the wall-walk under the eaves.
    const at=[-23.8,-17,-10.9,-3.3,3.6,8.3,13.5],one=i=>i===0||i===4||i===5
    at.forEach((u,i)=>{const c=S.c(u+(i===0?-.4:0));open.push(...t.win(S,c,i<4?.35:.8,1.5,i<4?3.4:2.9),...t.win(S,S.c(u),5.9,one(i)?.85:1.5,3,{n:one(i)?1:2,hood:i===6||i===1}),...t.win(S,S.c(u)-(i===6?.8:0),10.2,one(i)||i===6?.8:1.45,2.5,{n:one(i)||i===6?1:2}))})
    for(let i=0;i<9;i++)open.push(t.hole(S,S.c(-24.2+i*4.3),14.05,.55,.65));for(const u of [-26.4,-21.9,-19.4,-15.4,-12.6,-9.2,-7,-5.1,-1.7,2.3,6.6,9.7,11.4])t.slit(S,S.c(u),9.9,12.95,.16);o.lines(S,[[13,.13,.07]])
    // Court front.
    for(const [u,wide,y0,h0] of [[15,0,.2,4.2],[7.9,0,1.3,3],[4,0,0,0],[-1.2,1,.9,3.5],[-9.4,1,.9,3.4],[-12.1,0,1.2,3]]){const c=C.c(u),w=wide?1.6:.95;if(h0)u===15?open.push(...t.win(C,c,2.95,1.7,1.4,{bar:[]}),[C.at(c),.15,'rect',1.6,2.6,.3,'door']):u===7.9?open.push(...t.win(C,c+.05,y0,.85,h0,{hood:true}),...t.win(C,c+2.05,y0,.85,h0,{hood:true})):open.push(...t.win(C,c,y0,w,h0,{hood:true}));open.push(...t.win(C,c,6.2,w,3.3,{hood:true}),...t.win(C,c,11.2,w,2.7))
      t.dorm(C,c,14.5,wide?19:18.7,wide?21.8:21,{w:wide?2.5:1.8,wide:wide?1.4:.75,win:[15.9,2.1],rich:u===-1.2})}
    t.dorm(C,C.c(-20.9),14.5,18.6,20.9,{wide:.75,win:[15.8,2]})
    open.push(...[[25,3.2],[25.3,8.2],[21,11.6]].map(([v,y])=>t.hole(W,W.c(v),y,.5,.9)));for(const [v,y] of [[24.6,10.2],[27.4,13.4]])open.push(...t.win(E,E.c(v),y,.7,1.3))
    k.solid(ring([[-28.4,18.4],[-20,18.4],[-20,22.1],[17.2,22.1],[17.2,34.6],[-28.4,34.6]]),-3,14.8,{openings:open})
    for(const f of [S,C])t.eave(f,14.85);t.eave(W,14.85,.4)
    m.gable(east(17.2,22,34.7),14.8,23,{thick:.5,mid:34.7-27.2,copeWide:.3})
    const a=-28.8,b=17
    t.slope([[a,35,14.75],[b,35,14.75]],[[-24.6,30.2,17.9],[b,30.2,17.9]],[[-20.6,27.2,22.7],[b,27.2,22.7]]);t.slope([[a,21.7,14.75],[b,21.7,14.75]],[[-24.6,24.1,17.1],[b,24.1,17.1]],[[-20.6,27.2,22.7],[b,27.2,22.7]]);t.slope([[a,21.7,14.75],[a,35,14.75]],[[-24.6,24.1,17.3],[-24.6,30.2,17.6]],[[-20.6,27.2,22.7],[-20.6,27.2,22.7]]);t.crest([-20.6,27.2,22.72],[b,27.2,22.72]);t.vane(-20.6,27.2,22.8,1.8)
    // The piece of roof between the lodge and the west range.
    t.slope([[-28.8,18.2,14.6],[-28.8,23,14.6]],[[-21.5,18.2,17],[-21.5,24,17]]);k.polygon([t.p(-21.5,18.3,14.6),t.p(-28.7,18.3,14.6),t.p(-21.5,18.3,17)])
    for(const q of [[-6.4,27.5,1.5,1,20,25.3],[-5.6,28.9,.9,1.5,18.5,25],[1.8,26.1,.9,1.5,20,25.3],[2.1,28.8,1.4,1.1,18.5,25.3],[10.5,26.6,.8,1.3,20,25],[10.2,28.9,1.5,1.1,18.5,25.3],[16.1,27.4,1.2,1.2,21,25.2],[-23.8,23.3,2.5,1.5,13,26]])t.stack(...q)
    // Stair with many sides, and the smaller one in the east corner.
    const [x,z]=P(-15.7,21.4),r=3.75,n=8,eight=drum(x,z,r,Array.from({length:8},(_,i)=>[D.turn-90+i*45+720,2*r*Math.tan(Math.PI/8)*.98]).map(([b,w])=>[b%360,w]),16),st=[]
    for(const [b,list] of [[0,[[4.7,.8,1.3],[7.6,.6,1],[11.2,.6,1.1],[14.3,.6,1.2],[17,.5,.8]]],[45,[[3,.6,1],[6.5,.55,1],[10,.55,1],[13.5,.55,1]]],[315,[[7,.55,1],[12,.55,1]]]]){const f=side(x,z,r,bear(b),1.6);for(const [y,w,h] of list)st.push(...t.win(f,b?.8:.65,y,w,h,{rim:.1}))}
    const dr=side(x,z,r,bear(0),2.6);st.push([dr.at(1.9),.1,'segment',1.05,2.2,.3,'door']);loose(TRIM,PLAIN,()=>{for(const s of [1.15,2.65])block(dr,s-.12,s+.12,0,3.4,.16);m.arch(dr,1.9,1.4,1.75,.62,.18,.14,8);k.beam(o.spot(dr,1.2,.1,2.6),o.spot(dr,1.9,.1,3.9),.2,.16);k.beam(o.spot(dr,2.6,.1,2.6),o.spot(dr,1.9,.1,3.9),.2,.16);block(dr,1.5,2.3,3.9,4.7,.1);block(dr,1.75,2.05,4.7,5.1,.12)})
    k.solid(eight,-1,18.4,{openings:st});loose(TRIM,PLAIN,()=>{k.cone(x,z,r*1.03,r*1.06,6.9,7.1,8,{});k.cone(x,z,r*1.05,r*1.1,18.2,18.45,16)});t.point(-15.7,21.4,3.95,18.4,24.6,{n:8,lip:.55});t.vane(-15.7,21.4,24.8,2)
    const [x1,z1]=P(18.6,21.2),so=[];for(const y of [9.6,12.4,14.2])for(const b of [325,55]){const f=side(x1,z1,2,bear(b),1);so.push(...t.win(f,.5,y,.42,.8,{rim:.08}))}k.solid(drum(x1,z1,2.05,[[bear(325),1],[bear(55),1]],14),-1,15.4,{openings:so});loose(TRIM,PLAIN,()=>k.cone(x1,z1,2.1,2.25,15.15,15.4,14));t.point(18.6,21.2,2.1,15.4,19.8,{n:14,lip:.35});t.vane(18.6,21.2,20,1.4)
  })
}

/** The gatehouse with its slits for the beams of two drawbridges. */
function gate(k,m,o,t){
  const {loose,block}=m,[u0,u1,v0,v1]=[1.5,12.1,-31,-15.3],f=north(v0,u0,u1),c=f.c(6.1)
  k.using(story(['Gatehouse','Torhaus'],['Two drawbridges hung side by side, a wide one for riders and carts and a narrow one for people on foot. Their beams dropped into the long slits. Above them the crown stands out on brackets, so that defenders could guard the foot of the wall.','Zwei Zugbrücken hingen nebeneinander, eine breite für Reiter und Wagen und eine schmale für Fußgänger. Ihre Balken lagen hochgezogen in den langen Schlitzen. Darüber kragt der Wehrgang auf Konsolen vor, damit man den Fuß der Mauer verteidigen konnte.']),()=>{
    const S=south(v1,4.3,10.6),d=S.c(6),up=[...t.win(f,f.c(6.05),6.6,1,2.6,{hood:true})],back=[...t.win(S,S.c(7.3),6.4,1.6,2.4,{hood:true}),...t.win(S,S.c(7.3),9.5,1.5,1.6,{bar:[.55]})]
    loose(STONE,PLAIN,()=>{m.arch(f,c,.1,2.5,1.38,.28,.05,12);m.arch(S,d,.05,3.1,1.38,.3,.05,12)})
    // The passage is open from the bridge to the court.
    const wall=(g,at,w,h,list,depth)=>{const L=g.long,q=[[-1,0]],hole=[[at-L/2-w/2,-.4],[at-L/2-w/2,h-w/2]];for(let i=1;i<8;i++){const a=Math.PI*(1-i/8);hole.push([at-L/2+Math.cos(a)*w/2,h-w/2+Math.sin(a)*w/2])}hole.push([at-L/2+w/2,h-w/2],[at-L/2+w/2,-.4]);k.plate(g.frame(L/2,-depth/2),[[-L/2,-.4],...hole,[L/2,-.4],[L/2,5],[-L/2,5]],[],depth)}
    wall(f,c,2.7,3.85,[],2);wall(S,d,2.7,4.5,[],2);k.solid(box(u0,v0,u1,v0+2),-3,-.38);k.solid(box(4.3,-26,4.75,-16),-3,5);k.solid(box(7.45,-29.1,u1,-17),-3,5);k.solid(box(u0,-29.1,4.75,-22),-3,5);k.solid(box(4.3,-30,8,-15.4),-3,-.01);k.using({ink:'#7d7568',kind:PLAIN},()=>k.solid(box(4,-29.2,8,-17.2),4.7,5))
    k.solid(ring([[u0,v0],[u1,v0],[u1,-26],[10.6,-26],[10.6,v1],[4.3,v1],[4.3,-26],[u0,-26]]),5,11.4,{openings:[...up,...back]})
    loose('#3b3a37',PLAIN,()=>block(f,f.c(9.3)-.5,f.c(9.3)+.5,.35,2,.03));loose(TRIM,PLAIN,()=>block(f,f.c(9.3)-.65,f.c(9.3)+.65,2,2.2,.07));loose('#53453a',WOOD,()=>{block(S,S.c(8.9)-.42,S.c(8.9)+.42,.1,2.7,.03);block(S,S.c(10.2)-.35,S.c(10.2)+.35,.1,2.2,.03)})
    for(const u of [9.3,7.55,4.5])t.slit(f,f.c(u),3.9,9.6,.34)
    // Beams and chains.
    loose('#5b4a3c',WOOD,()=>{for(const u of [9.3,7.55,4.5]){const [x,z]=P(u,v0+.3),[x1,z1]=P(u,v0-2.6);k.beam([x,4.05,z],[x1,4.25,z1],.24)}const a=t.p(4.4,v0-2.5,4.35),b=t.p(7.65,v0-2.5,4.35);k.beam(a,b,.18)});loose('#4b4743',IRON,()=>{for(const u of [9.3,7.55,4.5])k.beam(t.p(u,v0-2.4,4.2),t.p(u,v0-2.4,.6),.05)})
    // Crown: brackets, round corners and the walk behind windows.
    const e=.6,crown=[[u0-e+.9,v0-e],[u1+e-.9,v0-e],[u1+e,v0-e+.9],[u1+e,-25.4],[u0-e,-25.4],[u0-e,v0-e+.9]],F1=north(v0-e,u0-e,u1+e),holes=[t.hole(F1,F1.c(6.6),12.2,.6,.6)];k.solid(ring(crown),10.7,13,{openings:holes});t.brackets(f,9.3,10.75,e,{every:.82});for(const g of [west(u0,v0,-25.4),east(u1,v0,-25.4)])t.brackets(g,9.3,10.75,e)
    loose(TRIM,PLAIN,()=>{block(F1,.6,F1.long-.6,10.68,10.86,.05)})
    for(const u of [u0+.1,u1-.1]){const [x,z]=P(u,v0+.1),b=bear(u<6?315:45),w=side(x,z,1.35,bear(0),.8);k.cone(x,z,.6,1.35,8.6,10.7,16);k.solid(drum(x,z,1.35,[[bear(0),.8]],16),10.65,13.2,{openings:[t.hole(w,.4,12.3,.45,.55)]});t.point(u,v0+.1,1.4,13.2,17.4,{n:16})}
    // Steep roof over the front, its ridge running to the court.
    const y=12.95,T=[6.7,-27.3,18.4],U=[6.7,-19.4,18.4];t.slope([[u0-.9,v0-.9,y],[u1+.9,v0-.9,y]],[[3.4,-29.4,14.6],[10,-29.4,14.6]],[T,T]);for(const [a,b,c1] of [[u0-.9,3.4,4],[u1+.9,10,10.9]])t.slope([[a,v0-.9,y],[a,-25,y]],[[b,-29.4,14.6],[b,-25,14.6]],[T,[6.7,-25,18.4]]);t.slope([[3.9,-25,11.3],[3.9,-14.9,11.3]],[[6.7,-25,18.4],U]);t.slope([[11,-25,11.3],[11,-14.9,11.3]],[[6.7,-25,18.4],U]);t.slope([[3.9,-14.9,11.3],[11,-14.9,11.3]],[U,U]);t.crest(T,U);t.vane(6.7,-19.4,18.4,1.6);t.vane(6.7,-27.3,18.4,.8)
    t.eave(S,11.35)
  })
}

/** The chapel and the rooms beside it, between the gate and the north-east tower. */
function chapel(k,m,o,t){
  const {loose,block}=m,N=north(-27.2,12,27.7),S=south(-15.3,10.5,22),E=east(27.7,-26,-15.3)
  k.using(story(['Chapel','Kapelle'],['The chapel fills the end of the entrance side. Its great windows look to the court and across the water, and a slim spire marks it on the roof.','Die Kapelle nimmt das Ende der Eingangsseite ein. Ihre großen Fenster gehen zum Hof und über das Wasser, ein schlanker Dachreiter zeigt sie an.']),()=>{
    const out=[],inn=[],gab=[],big=(f,u,y,w,h)=>{loose(TRIM,PLAIN,()=>{for(const s of [-1,1])block(f,u+s*(w/2+.1)-.1,u+s*(w/2+.1)+.1,y,y+h-w*.86,.08);const sp=y+h-w*.86;for(const s of [-1,1])for(let i=0;i<5;i++){const p=j=>{const a=j/5*Math.PI/3;return o.spot(f,u+s*(Math.cos(a)*w-w/2)*1.05,.06,sp+Math.sin(a)*w*1.02)};k.beam(p(i),p(i+1),.2,.16)}
      for(const s of [-1,1])block(f,u+s*w/6-.05,u+s*w/6+.05,y,sp+.15,-.12,-.34);for(let i=-1;i<2;i++)m.arch(f,u+i*w/3,sp,sp,w/6-.05,.09,-.12,7);for(const [a,b] of [[-.24,.45],[.24,.45],[0,.74]])m.arch(f,u+a*w,sp+b*w-.03,sp+b*w-.03,w*.12,.08,-.12,8,0,360);block(f,u-w/2-.25,u+w/2+.25,y-.25,y,.16)});return [f.at(u),y,'pointed',w,h,.4,'pane']}
    for(const u of [23.7,18.6,14.1])out.push(...t.win(N,N.c(u),6.4,.75,1.15));for(const u of [23.6,18.8]){out.push(t.hole(N,N.c(u),.9,.85,2.4));loose('#4b4743',IRON,()=>{for(let i=-2;i<3;i++)block(N,N.c(u)+i*.2-.015,N.c(u)+i*.2+.015,.8,3.5,.14,.1);for(const y of [1.2,2,2.9])block(N,N.c(u)-.5,N.c(u)+.5,y,y+.04,.14,.02)});loose(TRIM,PLAIN,()=>m.arch(N,N.c(u),.9,2.88,.45,.14,.05,8))}
    for(const u of [21.4,16])t.slit(N,N.c(u),4.6,6.2,.1)
    inn.push(big(S,S.c(18.5),2.7,2.3,5.7),...t.win(S,S.c(12.8),5.7,.95,2,{hood:true}),...t.win(S,S.c(12.8),1,.95,2.9,{hood:true,bar:[.5]}),t.hole(S,S.c(10.9),7.2,.42,.7),t.hole(S,S.c(11.4),4.8,.42,.8),[S.at(S.c(15.9)),.1,'segment',1.05,2.25,.4,'door'])
    // Pointed frame with leaves over the chapel door.
    loose(TRIM,PLAIN,()=>{const c=S.c(15.9);for(const s of [-1,1]){block(S,c+s*.72-.09,c+s*.72+.09,0,2.5,.14);o.pinnacle(...o.spot(S,c+s*.72,.1,2.5),1.9,.12);k.beam(o.spot(S,c+s*.62,.08,2.3),o.spot(S,c+s*.18,.08,3.1),.16,.14);k.beam(o.spot(S,c+s*.18,.08,3.1),o.spot(S,c,.08,3.9),.14,.14)}block(S,c-.22,c+.22,3.75,3.92,.16);block(S,c-.08,c+.08,3.6,4.35,.14)})
    m.buttress(S,S.c(20.6),.8,0,8.2,{out:.8,low:.95,cap:1})
    gab.push(big(E,E.c(-20.5),2.9,2.3,6.3),t.hole(E,E.c(-16.6),7.4,.4,1.1),t.hole(E,E.c(-16.6),4.7,.4,.9))
    k.solid(box(12,-27.2,27.7,-26.2),-3,8.75,{openings:out});k.solid(box(10.5,-26.4,27.7,-15.3),-3,9.3,{openings:[...inn,...gab]});t.eave(N,8.75);t.eave(S,9.35)
    m.gable(east(27.7,-27.4,-15),8.7,18.6,{thick:.6,mid:-15+20.4,copeWide:.3});loose('#3b3a37',PLAIN,()=>block(E,E.c(-20.2)-.2,E.c(-20.2)+.2,12,13.2,.03))
    t.slope([[11,-27.6,8.6],[27.4,-27.6,8.6]],[[11,-24.1,11],[27.4,-24.1,11]],[[6.7,-20.4,18.3],[27.4,-20.4,18.3]]);t.slope([[10.4,-14.95,9.15],[27.4,-14.95,9.15]],[[6.7,-20.4,18.3],[27.4,-20.4,18.3]]);t.crest([6.7,-20.4,18.32],[27.4,-20.4,18.32])
    t.stack(13.8,-19.7,1.1,.8,16.5,20.6)
    // Slim spire of slate with a leaded foot.
    const [x,z]=P(16.3,-20.4);o.bell(x,z,[[1.05,16.2],[1.05,19]],{ink:'#8b9298',n:8});o.bell(x,z,[[1.3,18.9],[.95,19.9],[.08,25.9]],{ink:SLATES,n:8});loose('#33363a',PLAIN,()=>{for(let i=0;i<8;i++){const f=side(x,z,1.02,i*45+22.5,.4);block(f,.08,.32,18.3,18.6,.02)}});loose(LEAD,PLAIN,()=>k.cone(x,z,.16,.05,25.4,26.4,7));t.vane(16.3,-20.4,26.3,1.5)
    // Turret between the chapel and the tower.
    const [x1,z1]=P(24.9,-25.4),f=side(x1,z1,1.1,bear(0),.8);k.solid(drum(x1,z1,1.1,[[bear(0),.8]],12),8,13.6,{openings:[...t.win(f,.4,11.9,.4,.9,{rim:.06})]});t.point(24.9,-25.4,1.15,13.6,17.2,{n:8});t.vane(24.9,-25.4,17.3,1.1)
    const [x2,z2]=P(26.4,-15.9);k.solid(drum(x2,z2,1.05,[],8),6,11);t.point(26.4,-15.9,1.05,11,14,{n:8})
  })
}

/** The two-storey ranges to the west and beside the gate. */
function ranges(k,m,o,t){
  const {loose}=m,N=north(-27.2,-24,1.7),W=west(-28.4,-24,19),C=east(-16.2,-15.3,18.4),S=south(-15.3,-16.2,4.3)
  k.using(story(['West range','Westflügel'],['Two storeys of rooms with a wall-walk under the roof towards the water. The openings to the moat are few and small, those to the court are larger.','Zwei Geschosse mit Räumen und zum Wasser hin ein Wehrgang unter dem Dach. Zum Graben sind die Öffnungen klein und selten, zum Hof größer.']),()=>{
    const out=[],inn=[]
    for(const u of [-1.9,-7.1,-12,-17.3,-22.2])out.push(t.hole(N,N.c(u),8.1,.6,.65));for(const [u,w] of [[-3.8,.8],[-7.7,1.4],[-11.1,1.4],[-14.5,.8],[-18.1,1.35],[-22.4,.8]])out.push(...t.win(N,N.c(u),4.7,w,1.95,{hood:w<1,bar:[.5]}));for(const u of [-3.7,-12.1,-14.9])out.push(t.hole(N,N.c(u),.9,.45,1.05));out.push(t.hole(N,N.c(-18.7),.9,.55,.85),[N.at(N.c(-22.6)),.2,'rect',.8,2.4,.3,'door']);t.slit(N,N.c(-1.9),3.8,6.6,.3);for(const u of [-4.5,-9.6,-14.8,-20])t.slit(N,N.c(u),7.9,8.6,.09)
    for(const v of [-19,-13.4,-8,-2.4,3.2,8.8,14.4])out.push(t.hole(W,W.c(v),8.2,.55,.6));for(const [v,w] of [[-18.6,.85],[-10.6,.85],[-6.2,.85],[-.6,.9],[8.2,1.3],[15.4,1.3]])out.push(...t.win(W,W.c(v),w>1?4.1:4.6,w,w>1?2.9:2,{hood:w>1,bar:w>1?[.62]:[.5]}));for(const v of [-17,-11.6,-5,1.6,6.4,12])out.push(t.hole(W,W.c(v),1.1,.45,1.1))
    for(const [v,w] of [[-12,1.2],[-7.4,.9],[-3.4,1.35],[5.4,1.75]])inn.push(...t.win(C,C.c(v),4.75,w,2.1,{bar:[]}));for(const v of [-9.8,-7,1.6])inn.push(t.hole(C,C.c(v),2.6,.6,1));for(const v of [-12.6,-3.5,5.8])inn.push(t.doorway(C,C.c(v),.1,1.15,2.5));for(const v of [11.3,15.6])inn.push(...t.win(C,C.c(v),3.4,1.7,3.3,{hood:true}))
    inn.push(...t.win(S,S.c(2.6),5.1,.95,2,{hood:true}),...t.win(S,S.c(-6.6),5,1,2.1,{hood:true}),t.hole(S,S.c(2.6),2.8,.6,.9),t.hole(S,S.c(-12.4),5.4,.45,.75),t.doorway(S,S.c(-12.6),.1,.8,2.1))
    // The wall to the water is higher than the one to the court.
    k.solid(ring([[-28.4,-27.2],[1.7,-27.2],[1.7,-26.2],[-27.4,-26.2],[-27.4,19],[-28.4,19]]),-3,9.4,{openings:out});k.solid(ring([[-27.6,-26.4],[4.3,-26.4],[4.3,-15.3],[-16.2,-15.3],[-16.2,18.6],[-27.6,18.6]]),-3,7.45,{openings:inn})
    t.eave(N,9.45);t.eave(W,9.45);t.eave(C,7.5);t.eave(S,7.5);loose(TRIM,PLAIN,()=>m.block(C,C.c(18.3),C.c(9),6.95,7.35,.12))
    o.lines(C,[[1.05,.12,.06]]);o.lines(S,[[.7,.1,.06]]);m.buttress(C,C.c(8.9),.9,0,5.6,{out:.5,low:.6,cap:1.2})
    const A=[-28.8,-27.6,9.3],R=[-21.9,-20.8,15.95],X=[4.6,-20.8,15.95],Z=[-21.9,24.5,15.95]
    t.slope([A,[1.6,-27.6,9.3]],[[-24.6,-23.4,12.5],[4,-23.4,12.5]],[R,X]);t.slope([A,[-28.8,19,9.3]],[[-24.6,-23.4,12.5],[-24.6,19,12.5]],[R,[-21.9,19,15.95]]);t.slope([[-21.9,-14.95,7.3],[4.6,-14.95,7.3]],[R,X]);t.slope([[-15.85,-20.8,7.35],[-15.85,19,7.35]],[R,[-21.9,19,15.95]]);t.crest(R,X);t.crest(R,[-21.9,20,15.95])
    for(const q of [[-20.1,-10.4,.8,1.7,10,19.3],[-23.4,-10.4,1.6,.9,13,18.2],[-21,5.8,1.6,1,13.5,19.3],[-20.7,-17.3,1.6,1,13.5,18.6]])t.stack(...q);for(const v of [-9.4,-1.2,1.5,5.6,8.4])t.vent(-18.4,v,11.2,90)
    // Stair in the corner of the court.
    const [x,z]=P(-15.4,-15.2),r=2,op=[];for(const [b,ys] of [[180,[3,5.8,9.4]],[90,[4.4,7.6]]]){const f=side(x,z,r,bear(b),1);for(const y of ys)op.push(...t.win(f,.5,y,.4,.75,{rim:.08}))}k.solid(drum(x,z,r,[90,135,180,0,45,225,270,315].map(b=>[bear(b),1.63]),16),-1,11.3,{openings:op});loose('#53453a',WOOD,()=>m.block(side(x,z,r,bear(135),1.2),.2,1,.05,2.2,.03));t.point(-15.4,-15.2,2.1,11.3,15.4,{n:8,lip:.4});t.vane(-15.4,-15.2,15.5,1)
  })
}

/** The low range to the east with its open arcade. */
function gallery(k,m,o,t){
  const {loose,block}=m,a=-15.3,b=20.4,O=askew(OUT,a,b,true),C=askew(IN,a,19.4,false),H=7.75
  k.using(story(['Arcade','Bogengang'],['An open gallery of low arches with a hall above it. It is the lowest side of the castle, so that light falls into the court and the lodge.','Ein offener Bogengang mit einem Saal darüber. Es ist die niedrigste Seite des Schlosses, so fällt Licht in den Hof und auf das Logis.']),()=>{
    // Court wall as a plate with nine arches.
    const L=C.long,n=9,e=L/n,holes=[],w=2.55;for(let i=0;i<n;i++){const c=-L/2+(i+.5)*e+(i%3-1)*-.12,y0=i?.75:-.2,q=[[c+w/2,y0],[c+w/2,2.4]];for(let j=1;j<8;j++){const s=Math.PI*j/8;q.push([c+Math.cos(s)*w/2,2.4+Math.sin(s)*.75])}q.push([c-w/2,2.4],[c-w/2,y0]);holes.push(q)
      loose(TRIM,PLAIN,()=>{const p=j=>{const s=Math.PI*j/8;return o.spot(C,L/2+c+Math.cos(s)*(w/2+.1),.02,2.4+Math.sin(s)*.85)};for(let j=0;j<8;j++)k.beam(p(j),p(j+1),.12,.2);for(const s of [-1,1])block(C,L/2+c+s*(w/2+.1)-.1,L/2+c+s*(w/2+.1)+.1,y0,2.4,.05);if(i)block(C,L/2+c-w/2,L/2+c+w/2,y0-.12,y0,.08)})}
    k.plate(C.frame(L/2,-.4),[[-L/2,-.5],[L/2,-.5],[L/2,4.2],[-L/2,4.2]],holes,.8)
    const up=[2.5,4.5,6.4].flatMap(i=>t.win(C,i*e,5,1.45,2.1,{hood:true,bar:[.5]})),K=(v0,v1,d0,d1)=>ring([[IN(v0)+d0,v0],[OUT(v0)-d1,v0],[OUT(v1)-d1,v1],[IN(v1)+d0,v1]])
    k.solid(K(a,19.4,0,.6),4.2,H,{openings:up});k.using({ink:'#cfc3a6',kind:ASHLAR},()=>k.solid(K(a,19.4,3.6,.6),-.5,4.2));loose('#6b5744',WOOD,()=>{for(let v=a+.8;v<19;v+=1.1)k.beam(t.p(IN(v)+.7,v,4.08),t.p(IN(v)+3.7,v,4.08),.2,.2)});loose('#b9a988',CLOTH,()=>k.lid(K(a,19.4,.7,2),.03))
    for(const i of [3,6]){m.buttress(C,i*e,.75,0,5.7,{out:.55,low:.75,cap:.9});loose(TRIM,PLAIN,()=>block(C,i*e-.42,i*e+.42,3.4,3.6,.8))}
    // Outer wall with three dormers that grow out of it.
    const out=[[O.at(O.c(3.2)),.1,'segment',.95,2.5,.3,'door'],t.hole(O,O.c(-14.4),6,.4,.9),t.hole(O,O.c(17.6),2.2,.6,.9)];for(const v of [-9.6,3.6,15.4]){out.push(...t.win(O,O.c(v),5.2,.95,2.3,{hood:true,bar:[.7]}));t.dorm(O,O.c(v),H-.1,10.9,13.1,{w:1.9,wide:.85,win:[8.9,1.7]});loose('#4c4d4b',IRON,()=>{for(const s of [-1.35,1.35])block(O,O.c(v)+s-.06,O.c(v)+s+.06,.1,H-.2,.17,.05)})}
    k.solid(ring([[OUT(a)-1,a],[OUT(a),a],[OUT(b),b],[OUT(b)-1,b]]),-3,H,{openings:out});t.eave(O,H);t.eave(C,H)
    const g=askew(OUT,b,30,true);k.solid(ring([[OUT(b)-.8,b],[OUT(b),b],[OUT(30),30],[OUT(30)-.8,30]]),-3,8.5,{openings:[t.hole(g,g.c(22.5),6.7,.55,.8),t.hole(g,g.c(26),6.7,.55,.8),t.hole(g,g.c(24),1.9,.6,.8)]});loose(TRIM,PLAIN,()=>block(g,0,g.long,8.5,8.75,.14,-.95));t.slope([[OUT(b)-.7,b,8.3],[OUT(30)-.7,30,8.3]],[[17.3,b,9.4],[17.3,30,9.4]])
    const q=.35,y=H-.1,r0=[TOP(-12),-12,13.1],r1=[TOP(17.5),17.5,13.1];t.slope([[IN(a)-q,a,y],[IN(20)-q,20,y]],[r0,r1]);t.slope([[OUT(a)+q,a,y],[OUT(b)+q,b,y]],[r0,r1]);t.slope([[IN(a)-q,a,y],[OUT(a)+q,a,y]],[r0,r0]);t.slope([[IN(20)-q,20,y],[OUT(b)+q,b,y]],[r1,r1]);t.crest(r0,r1)
  })
}

function towers(k,m,o,t){
  const {loose,block}=m
  /** A plain round tower: windows [bearing, y, w, h] on flat pieces of the wall. */
  const tower=([u,v,r,top,tip],list,{foot=.45}={})=>{const [x,z]=P(u,v),flats=[...new Set(list.map(q=>q[0]))].map(b=>[bear(b),1.9]),open=list.flatMap(([b,y,w,h,own={}])=>{const f=side(x,z,r,bear(b),1.9);return own.hole?[t.hole(f,.95,y,w,h)]:t.win(f,.95,y,w,h,{bar:h>1.9?[.55]:[],hood:h>1.9,...own})});k.solid(drum(x,z,r,flats,40),-3,top,{openings:open});k.using({ink:'#cfc6ae',kind:RUBBLE},()=>k.cone(x,z,r+foot,r+.02,-3,2.4,40));loose(TRIM,PLAIN,()=>k.cone(x,z,r+.05,r+.22,top-.25,top,40));if(tip){t.point(u,v,r+.12,top,tip,{n:40});}return [x,z]}
  const slot={hole:1}
  k.using(story(['North towers','Nordtürme'],['Two round towers with steep roofs guard the entrance side. Their walls stand on the bank of the island, close over the water.','Zwei runde Türme mit steilen Dächern schützen die Eingangsseite. Ihre Mauern stehen auf der Berme der Insel, dicht über dem Wasser.']),()=>{
    tower(NW,[[58,4.9,.95,2.2],[58,8.5,.95,2],[25,2.6,.5,.8,slot],[318,8.4,.1,.9,slot],[240,4.9,.9,2.1],[240,8.5,.9,1.9],[285,2.4,.5,.8,slot]]);t.stack(-27.5,-31.3,1.2,1,12.6,18.2)
    tower(NE,[[313,5.4,1,2.4],[313,8.6,1,2.1],[352,8.8,.1,.9,slot],[150,5.2,.9,2.3],[150,8.7,.85,1.4],[95,3,.35,1.2,slot],[60,8.6,.1,.9,slot]])
  })
  k.using(story(['South-west tower','Südwestturm'],['It holds rooms beside the lodge and is as high as the lodge.','Er enthält Räume neben dem Logis und ist so hoch wie dieses.']),()=>{tower(SW,[[185,6,.95,3],[185,10.4,.9,2.6],[185,14.2,.6,1.1],[262,6,.95,3],[262,10.4,.9,2.6],[232,2,.45,1.2,slot],[285,2.4,.8,2.4]],{foot:.7});t.stack(-31.5,32.7,1.7,1.2,16.6,25.4);t.vane(SW[0],SW[1],SW[4],2)})
  k.using(story(['Great tower','Großer Turm'],['The south-east tower is the keep of the castle. Two crowns stand one above the other: a walk on brackets over the shaft, and a smaller drum with a second walk above it.','Der Südostturm ist der Bergfried des Schlosses. Zwei Kronen stehen übereinander: ein Wehrgang auf Konsolen über dem Schaft, darüber eine schmalere Trommel mit einem zweiten Umgang.']),()=>{
    const [u,v,r]=SE,[x,z]=tower([u,v,r,18.9],[[108,6.7,1,2.7],[108,10.9,1,2.6],[108,15,1,2.5],[60,8,.1,1,slot],[150,8,.12,2.6,slot],[205,8.4,.1,1,slot],[20,12,.5,1,slot]],{foot:.95})
    // Tall barred opening at the foot, with brick around it.
    const g=side(x,z,r+.4,bear(152),1.4);k.using({ink:BRICKS,kind:BRICK,loose:true},()=>block(g,.1,1.3,.9,3.9,.14));loose('#3b3a37',PLAIN,()=>block(g,.35,1.05,1.2,3.6,.17));loose('#8a8478',IRON,()=>{for(const a of [.5,.7,.9])block(g,a-.02,a+.02,1.2,3.6,.22);for(let y=1.5;y<3.6;y+=.45)block(g,.35,1.05,y,y+.04,.22)})
    const R=r+.75,N=46,ring_=(y0,y1,a,b,n=48)=>k.cone(x,z,a,b,y0,y1,n),holes=[],flats=[30,75,120,165,210,255,300,345].map(b=>[bear(b),1.1])
    loose(TRIM,PLAIN,()=>{for(let i=0;i<N;i++){const s=side(x,z,r,i*360/N,.3);for(let j=0;j<3;j++)block(s,0,.3,18+j*.46,18+(j+1)*.46,.25*(j+1),-.12,.25*j+.12)}for(let i=0;i<N;i++){const s=side(x,z,R-.03,(i+.5)*360/N,.44);block(s,0,.44,19.35,19.75,.1)}})
    for(const [b] of flats){const s=side(x,z,R,b,1.1);holes.push(t.hole(s,.55,21,.55,.7))}k.solid(drum(x,z,R,flats,48),19.35,22.1,{openings:holes});loose(TRIM,PLAIN,()=>{ring_(18.6,19.4,r+.02,r+.3);ring_(21.95,22.15,R+.03,R+.2)})
    o.bell(x,z,[[R+.3,22.1],[4.4,23.1]],{ink:SLATES,n:48});const q=4.25,small=[20,65,110,200,245,290].map(b=>[bear(b),1]);k.solid(drum(x,z,q,small,40),22.6,25.1,{openings:small.map(([b])=>t.hole(side(x,z,q,b,1),.5,23.7,.55,1))});loose(TRIM,PLAIN,()=>ring_(24.9,25.15,q+.03,q+.28,40));t.point(u,v,q+.15,25.1,31,{n:40,lip:.4});t.vane(u,v,31,2.2)
    t.stack(u+1.1,v+4.4,1.5,1.3,21.8,31.6);const [x1,z1]=P(u+.6,v-4.6);k.solid(drum(x1,z1,1.15,[],12),22,26.4);loose(TRIM,PLAIN,()=>k.cone(x1,z1,1.18,1.3,26.2,26.4,12));t.point(u+.6,v-4.6,1.2,26.4,29,{n:12});t.vane(u+.6,v-4.6,29,1)
  })
}

/** Banks of the island, the water, the bridge and the wall of the outer yard. */
function island(k,m,o,t){
  const {loose,block}=m,rough=(r,top,ink=GRASS)=>k.using({ink:ROUGH,kind:RUBBLE},()=>k.solid(r,DEEP-.2,top,{top:[ink,CLOTH]}))
  k.water(ring(POND.map(([u,v],i)=>[u+(u<-12?-.6:u>33?.6:0),v+(v<-70?0:v<0?-.6:.6)])),WATER)
  k.using(story(['Moat','Wassergraben'],['The water covers about two hectares and is more than two metres deep. A narrow bank of grass runs around the castle between wall and water.','Das Wasser bedeckt etwa zwei Hektar und ist mehr als zwei Meter tief. Zwischen Mauer und Wasser läuft ein schmaler Grasstreifen um das Schloss.']),()=>{
    rough(ring([[-32.4,-30.4],[1.4,-30.4],[1.4,-29],[12.2,-29],[12.2,-30.4],[33.6,-30.4],[32.4,-18],[26.4,30],[25,37.2],[-32.4,37.2]]),LAWN)
    ;[[NW,8.2],[NE,8.2],[SW,8.5],[SE,9]].forEach(([[u,v],r],i)=>{const [x,z]=P(u,v);rough(drum(x,z,r,[],36),LAWN+.012*(i+1))})
  })
  loose(SAND,CLOTH,()=>k.lid(ring([[-16.2,-15.3],[IN(-15.3),-15.3],[IN(22),22.1],[-16.2,22.1]]),.02));loose('#c9b58f',CLOTH,()=>k.lid(box(4.7,-31,7.5,-15.2),.03))
  k.using(story(['Bridge','Brücke'],['A long bridge of stone on low arches leads from the outer yard to the gate. The last piece before the gate was a drawbridge.','Eine lange Steinbrücke auf flachen Bögen führt vom Vorhof zum Tor. Das letzte Stück vor dem Tor war eine Zugbrücke.']),()=>{
    const f=face(P(6.1,-32.7),P(6.4,-73.4)),L=f.long,n=8,e=L/n,w=4.1,y0=.2,y1=.5,edge=[[-L/2,DEEP]]
    for(let i=0;i<n;i++){const c=-L/2+(i+.5)*e,r=e*(.29+.006*i),s=WATER-.05,h=.95+.03*i;edge.push([c-r,DEEP]);for(let j=0;j<=10;j++){const q=Math.PI*(1-j/10);edge.push([c+Math.cos(q)*r,s+Math.sin(q)*h])}edge.push([c+r,DEEP])}edge.push([L/2,DEEP],[L/2,y1],[-L/2,y0])
    k.using({ink:'#a89f8c',kind:RUBBLE},()=>k.plate(f.frame(L/2),edge,[],w))
    const p=(s,u,y)=>{const [x,z]=f.at(u,s*(w/2-.2));return [x,y,z]}
    k.using({ink:'#aca28e',kind:RUBBLE,loose:true},()=>{for(const s of [-1,1])k.beam(p(s,0,y0+.3),p(s,L,y1+.3),.4,.7)});loose('#c4b99f',PLAIN,()=>{for(const s of [-1,1]){k.beam(p(s,0,y0+.7),p(s,L,y1+.7),.5,.13);const h=s>0?f.part(0,L,w/2):face(f.at(L,-w/2),f.at(0,-w/2));for(let i=0;i<n;i++){const c=(i+.5)*e,r=e*(.29+.006*i),g=j=>{const q=Math.PI*(1-j/10),a=(s>0?c:L-c)+Math.cos(q)*(r+.12);return o.spot(h,a,.01,WATER-.05+Math.sin(q)*(1.05+.03*i))};for(let j=0;j<10;j++)k.beam(g(j),g(j+1),.08,.2)}}})
    loose(SAND,CLOTH,()=>{const q=[[0,-1,y0],[L,-1,y1],[L,1,y1],[0,1,y0]].map(([u,s,y])=>{const [x,z]=f.at(u,s*(w/2-.4));return [x,y+.04,z]});o.up(...q)})
    k.using({ink:'#a0977f',kind:RUBBLE,loose:true},()=>{for(let i=1;i<n;i++)for(const s of [-1,1]){const [x,z]=f.at(i*e,s*w/2);k.cone(x,z,.6,.5,DEEP,-.75,4);k.cone(x,z,.5,.05,-.75,-.2,4)}})
    // Planks and rail of the last piece.
    loose('#6a5646',WOOD,()=>{for(let i=0;i<9;i++)k.box(frame(...P(6.1,-32.65+i*.2),D.turn),.18,3,.06,.18);for(const u of [4.7,7.5]){for(const v of [-32.7,-31.1])k.beam(t.p(u,v,.1),t.p(u,v,1.15),.09);k.beam(t.p(u,-32.7,1.1),t.p(u,-31.1,1.1),.08)}})
  })
  // Wall of the outer yard towards the water.
  k.using({ink:ROUGH,kind:RUBBLE},()=>{k.solid(box(-11.5,-74,4.2,-73.2),DEEP,.7);k.solid(box(8.6,-74,31.4,-73.2),DEEP,.7);k.solid(box(30.8,-108,31.5,-73.5),DEEP,.4)});loose('#c4b99f',PLAIN,()=>{k.solid(box(-11.6,-74.1,4.2,-73.1),.7,.84);k.solid(box(8.6,-74.1,31.5,-73.1),.7,.84)})
}

/** The farm buildings around the outer yard, in plain shapes. */
function yard(k,m,o,t){
  const wall='#cdb995',list=[[-20.4,-105.3,30.4,-93.6,4.7,10.7,1],[-20.4,-104,-10.8,-72.2,4.9,10.3,0],[20.6,-104,30.6,-72.2,4.9,10.6,0],[24.4,-108.4,32.4,-100.6,8.2,14,2]]
  k.using(story(['Outer yard','Vorhof'],['Farm buildings with slate roofs close the yard in front of the bridge on three sides.','Wirtschaftsgebäude mit Schieferdächern schließen den Hof vor der Brücke auf drei Seiten.']),()=>{for(const [u0,v0,u1,v1,y,top,way] of list){
    const open=[],faces=[north(v0,u0,u1),south(v1,u0,u1),east(u1,v0,v1),west(u0,v0,v1)]
    if(way===2)for(const f of faces)open.push(...t.win(f,f.long/2,5.2,.9,1.4,{bar:[]}));else{const f=faces[way?1:u0<0?2:3],g=faces[way?0:u0<0?3:2];const n=Math.round(f.long/4.4);for(let i=0;i<n;i++){const u=(i+.5)*f.long/n;if(way&&(u<10||u>f.long-10.5))continue;open.push(...i%3===1?[t.doorway(f,u,.55,1.3,2.6)]:t.win(f,u,1.6,1.1,1.8,{bar:[]}));if(i%2){const [x,z]=f.at(u,-1.1);m.dormer(x,z,f.turn!==undefined?bear([0,180,90,270][faces.indexOf(f)]):0,y+1,{w:1.3,h:1.3,deep:2.4,ink:'#d8c9a6',kind:PLAIN})}}for(let i=0;i<Math.round(g.long/7);i++)open.push(...t.win(g,(i+.5)*g.long/Math.round(g.long/7),1.9,.8,1.2,{bar:[]}))}
    k.using({ink:wall,kind:RUBBLE},()=>k.solid(box(u0,v0,u1,v1),-3.3,y,{openings:open}));const q=.35,a=[u0-q,v0-q,y-.1],b=[u1+q,v0-q,y-.1],c=[u1+q,v1+q,y-.1],d=[u0-q,v1+q,y-.1],um=(u0+u1)/2,vm=(v0+v1)/2,h=(way===1?v1-v0:u1-u0)*.32,R=way===1?[u0+h,vm,top]:way?[um,vm,top]:[um,v0+h,top],S=way===1?[u1-h,vm,top]:way?[um,vm,top]:[um,v1-h,top]
    if(way===1){t.slope([a,b],[R,S]);t.slope([d,c],[R,S]);t.slope([a,d],[R,R]);t.slope([b,c],[S,S])}else{t.slope([a,d],[R,S]);t.slope([b,c],[R,S]);t.slope([a,b],[R,R]);t.slope([d,c],[S,S])}if(way<2)t.crest(R,S)
  }})
}

const MOAT=ring(POND)
export const castle=surveyed({
  id:'plessisbourre',name:['Château du Plessis-Bourré','Schloss Le Plessis-Bourré'],place:['Écuillé, France','Écuillé, Frankreich'],spot:[-.54433,47.60093],zero:30.3,survey:170,office:'fr',park:130,reach:170,themes:[['4',['Gothic','Gotik']],['5',['Renaissance','Renaissance']]],
  clear:clearOf([...BARE,MOAT]),
  level:[[MOAT,DEEP]],
  look:{loose:true,wall:['#d8ccb2',6],trim:'#e4d9c0',windows:{wide:.95,high:1.5,every:4,story:3.2},parts:[]},
  more,
  about:['The ground, trees and houses around come from the laser survey of the French mapping agency, and so do the outline of the castle and the heights of its roofs and towers. Fronts, dormers, chimneys, gatehouse and bridge are drawn by hand after photographs, to about half a metre. The shape of the moat follows an aerial photograph, its level the survey. The farm buildings of the outer yard are plain shapes on measured outlines. Estimated are the number and size of the arches of the bridge, the small openings of the west range and the backs of the towers towards the trees. Carvings are simplified and the painted rooms inside are not shown.','Gelände, Bäume und Häuser ringsum stammen aus der Laservermessung des französischen Kartenamts, ebenso der Umriss des Schlosses und die Höhen der Dächer und Türme. Fronten, Gauben, Kamine, Torhaus und Brücke sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Die Form des Grabens folgt einem Luftbild, sein Wasserstand der Vermessung. Die Wirtschaftsgebäude am Vorhof sind einfache Körper auf gemessenen Umrissen. Geschätzt sind Zahl und Größe der Brückenbögen, die kleinen Öffnungen des Westflügels und die Rückseiten der Türme. Bildhauerarbeiten sind vereinfacht, die Räume im Inneren fehlen.'],
  stages:[[2026,['Today','Heute'],['The castle on its island, with the bridge to the outer yard.','Das Schloss auf seiner Insel mit der Brücke zum Vorhof.']]],
  mini:{view:[[0,6,0],140,28,140],foot:-3},home:[[0,7,2],146,14,122],cover:[[0,8,2],143,14,108],
  sights:[[['Entrance and bridge','Eingang und Brücke'],[5,6,-30],347,9,66],[['Great tower','Großer Turm'],[16,13,28],140,8,72],[['Court','Hof'],[-2,8,16],5,20,48],[['Chapel and arcade','Kapelle und Bogengang'],[14,6,-14],215,18,40],[['South front','Südfront'],[-4,8,34],182,6,80],[['From above','Von oben'],[0,2,0],330,50,140]],
  story:[['Jean Bourré, treasurer and close adviser of King Louis XI, bought the estate in 1462 and built the castle between 1468 and 1473. His wife Marguerite de Feschal watched over the works.','Jean Bourré, Schatzmeister und enger Berater König Ludwigs XI., kaufte das Gut 1462 und baute das Schloss zwischen 1468 und 1473. Seine Frau Marguerite de Feschal überwachte die Arbeiten.'],
    ['It was built in one go and has hardly changed outside. The wide moat, the drawbridges and the walk for guns belong to a fortress, the light court with its arcade and the large windows to a house for living in. Charles VIII and his sister Anne of France were guests in 1487.','Es entstand in einem Zug und hat sich außen kaum verändert. Der breite Graben, die Zugbrücken und der Wehrgang für Geschütze gehören zu einer Festung, der helle Hof mit Bogengang und die großen Fenster zu einem Wohnschloss. 1487 waren Karl VIII. und seine Schwester Anne de France zu Gast.'],
    ['The family sold it in the middle of the 18th century. Around 1850 it was about to become a quarry for stone, until a notary from Angers bought it. Henri Vaïsse acquired it in 1911. It is still in private hands and has been open to visitors since the 1950s.','Mitte des 18. Jahrhunderts verkaufte die Familie das Schloss. Um 1850 sollte es als Steinbruch dienen, bis ein Notar aus Angers es kaufte. 1911 erwarb es Henri Vaïsse. Es ist bis heute in Privatbesitz und seit den 1950er Jahren für Besucher offen.']],
  sources:[['Castles.nl: Plessis-Bourré Castle','https://www.castles.nl/plessis-bourre-castle'],['Great Castles: Château du Plessis-Bourré','https://www.great-castles.com/bourre.html'],['Herodote.net: Le Plessis-Bourré','https://www.herodote.net/Le_Plessis_Bourre-monument-80.php']]
})
