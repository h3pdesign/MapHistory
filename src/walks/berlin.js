// Room and kitchen in the back building of a Berlin tenement around 1890. Furniture, people and the wall with the windows come from src/everyday/models/berlin.js;
// the other walls, the ceiling, the stairs and the courtyard are added here.
import {facing,sign} from './fittings.js'
import {aboutHome,blaze,block,clay,furnish,kit,luck,pole} from './homes.js'

const {sin,cos,PI,abs}=Math
export const about=aboutHome('berlin',[-3.9,5,-2.2,5],4,{exposure:1.12})
const X=3.8,Z=2,K=1.55,H=3,sun=[-.55,.72,-.42]
const paper=clay('#a9a67c'),stripe=clay('#8f8d63'),lime=clay('#c7cfc9'),walnut=[.3,.2,.14],low=clay('#5f6b57'),pale=clay('#cfc8b4')
const door=[2.5,3.4]

export function build(model){
  const k=kit({grid:.32}),next=luck(6)
  k.zone('in',{ambient:[.12,.11,.095],sky:[.9,1,1.15],sees:['court','stairs'],near:['stairs'],cube:.07,bounce:.9})
  k.zone('stairs',{ambient:[.1,.095,.085],sees:['in','court'],near:['in'],cube:.08,bounce:.85})
  k.zone('court',{ambient:[.13,.135,.14],sky:[.5,.55,.62],sees:['in'],open:true,cube:.25,bounce:.5});k.zone('out',{ambient:[.13,.135,.14],sky:[.5,.55,.62],sees:['in'],near:['in'],open:true,cube:.14});k.zone('in')
  furnish(k,model,{
    // The ends of the cut walls show bricks that nobody sees in a whole house. A stove pipe runs on into the wall.
    drop:(x,y,z,finish,colour)=>['#a5563c','#954b35','#b06146'].includes(colour)||colour==='#a9b0b3'&&x>1.6&&x<2.4&&z>1.1&&y<.4,
    outer:(x,y,z)=>z<-Z-.16||x<-X-.05||x>X+.05||y<-.03||z>Z+.02,
    look:(colour,finish)=>colour==='#a9a67c'?['paint',paper]:colour==='#8f8d63'?['paint',stripe]:colour==='#c7cfc9'?['plaster',lime]:colour==='#c8d6da'?['silver',clay('#c8d6da')]:undefined
  })
  // The wall to the stairs, papered in the room; the wall to the neighbour; the ceiling with a plaster rose
  k.use('paint',paper,()=>k.box(-X,K,0,H,Z,Z+.1));k.use('plaster',lime,()=>{block(k,'x',[K,X],[Z,Z+.1],0,H,[[...door,0,2.05]]);k.box(X,X+.15,.5,H,-Z,Z);block(k,'z',[-.1,Z],[K-.07,K+.07],.3,H,[[.25,1.15,.3,2.1]])})
  k.use('paint',stripe,()=>{for(let i=0;i<23;i++){const x=-X+.11+i*.22;k.box(x-.025,x+.025,.2,2.9,Z-.004,Z)}for(let i=0;i<18;i++){const z=-Z+.12+i*.22;k.box(-X,-X+.004,.2,2.9,z-.025,z+.025);if(z<-.1)k.box(K-.078,K-.07,.2,2.9,z-.025,z+.025)}})
  k.use('paint',paper,()=>{k.box(K-.075,K-.07,0,H,-Z,-.1);block(k,'z',[-.1,Z],[K-.075,K-.07],.3,H,[[.25,1.15,.3,2.1]])})
  k.use('pine',walnut,()=>{k.box(-X,K-.07,.02,.2,Z-.025,Z);k.box(-X,-X+.025,.02,.2,-Z,Z);for(const [a,b] of [[-Z,.2],[1.2,Z]])k.box(K-.095,K-.07,.02,.2,a,b)})
  k.use('plaster',clay('#7c3b30'),()=>{k.box(-X,K-.07,2.81,2.89,Z-.012,Z);k.box(-X,-X+.012,2.81,2.89,-Z,Z);k.box(K-.082,K-.07,2.81,2.89,-Z,Z)})
  k.use('plaster',clay('#e4e0d2'),()=>{k.box(-X,X,H,H+.1,-Z,Z);k.lathe(-.35,.3,[[.34,H],[.33,H-.02],[.26,H-.035],[.24,H-.02],[.12,H-.03],[.1,H-.05],[0,H-.05]].reverse(),28)})
  // Frames of the doors, one leaf open into the kitchen, the other one into the room
  const frame=(axis,a,b,at,deep)=>k.use('pine',walnut,()=>{for(const [p,q,l,h] of [[a-.09,a+.008,0,2.14],[b-.008,b+.09,0,2.14],[a,b,2.042,2.14]])axis==='x'?k.box(p,q,l,h,at-deep,at+deep):k.box(at-deep,at+deep,l,h,p,q)})
  frame('z',.25,1.15,K,.09);frame('x',...door,Z+.05,.075)
  const leaf=(x,z,turn,wide=.88)=>k.at({x,z,turn},()=>{k.use('pine',walnut,()=>k.box(0,wide,.03,2.03,-.02,.02));k.use('pine',walnut.map(v=>v*1.25),()=>{for(const s of [-1,1])for(const [a,b] of [[.14,.62],[.74,1.36],[1.48,1.92]])for(const [c,d] of [[.1,wide/2-.05],[wide/2+.05,wide-.1]])k.box(c,d,a,b,s*.02,s*.03)});k.use('brass',()=>{for(const s of [-1,1])k.pipe([[wide-.07,1.04,s*.02],[wide-.07,1.04,s*.07],[wide-.17,1.04,s*.07]],.011,6)})})
  leaf(3.41,Z-.01,84,.84);leaf(K+.11,.22,87,.82)
  // The wardrobe of the list, where the museum had its open side
  k.use('pine',walnut,()=>{k.box(.62,1.44,.02,1.95,1.52,1.98);k.box(.58,1.47,1.95,2.03,1.48,1.99)});k.use('pine',walnut.map(v=>v*1.35),()=>{for(const a of [.66,1.05])k.box(a,a+.36,.16,1.86,1.505,1.52)});k.use('brass',()=>{for(const x of [1,1.07])k.ball(x,1.02,1.5,.014,8)})
  // Light: day from the court, the petroleum lamp, the range
  for(const x of [-2.325,.025])k.lamp(x,1.75,-1.82,[1.9,2.1,2.35],{size:.9,reach:7});k.lamp(2.775,1.7,-1.82,[1.6,1.75,1.95],{size:.8,reach:6});blaze(k,-.35,2.06,.3,3,[1,.72,.4],{size:.16,reach:6});blaze(k,2.65,.42,-1.1,.5,[1,.42,.14],{reach:2.5})
  k.use('silver',[.55,.57,.58],()=>k.lathe(2.05,-1.45,[[.2,.02],[.3,.32],[.31,.33],[.28,.32],[.18,.05],[0,.05]],26))
  // The kitchen: towels and a clock, and the wash on a line
  k.use('linen',()=>{for(const x of [1.72,2.05])k.sheet(8,10,(u,v)=>[x+u*.26,1.15+v*.55,Z-.03-.012*sin(u*12)])});k.use('pine',walnut,()=>k.box(1.66,2.38,1.7,1.74,Z-.05,Z))

  // On the wall beside the range: a shelf with enamelled jars and ladles, and the embroidered cloth that hung in nearly every kitchen
  const enamel=clay('#d3dbe0'),blue='#2f4f86'
  k.at({x:X,z:.62,turn:-90},()=>{
    k.use('pine',[.9,.74,.5],()=>{k.box(-.62,.62,1.62,1.645,0,.2);k.box(-.62,.62,1.4,1.46,0,.018);for(const s of [-1,1])k.plate([[0,1.62],[.18,1.62],[.03,1.42],[0,1.42]].map(([a,b])=>[a,b]),s*.5-.012,s*.5+.012,'x')})
    for(const [i,t] of ['Mehl','Zucker','Salz','Grieß','Kaffee'].entries()){const x=-.46+i*.225,h=.2-i*.022,r=.075-i*.005;k.use('lino',enamel,()=>k.lathe(x,.1,[[r,1.645],[r,1.645+h],[r*1.04,1.65+h],[r*.95,1.66+h],[r*.4,1.675+h],[.016,1.68+h],[.018,1.7+h],[0,1.705+h]],22));k.at({x,y:1.645+h*.5,z:.1+r+.002},()=>sign(k,t,r*1.3,.045,{border:false,ground:'#d3dbe0',ink:blue,font:'italic 600 1px Georgia,serif'}))}
    for(const [i,x] of [-.4,-.13,.14,.41].entries()){k.use('silver',()=>k.pipe([[x,1.445,.016],[x,1.43,.04],[x,1.44,.05]],.004,5));k.use(i%2?'silver':'lino',i%2?[.7,.72,.74]:enamel,()=>{k.pipe([[x,1.45,.03],[x,1.16,.03]],.006,6);i%2?k.at({x,y:1.1,z:.03},()=>facing(k,0,0,0,'Z',()=>k.lathe(0,0,[[.06,0],[.06,.006],[0,.008]],18))):k.ball(x,1.12,.04,.045,12,.03)})}
  })
  k.at({x:X,y:1.72,z:-.72,turn:-90},()=>{k.use('pine',[.6,.46,.32],()=>k.pipe([[-.5,.31,.02],[.5,.31,.02]],.011,7));k.use('linen',()=>k.box(-.46,.46,-.28,.31,0,.01));k.at({z:.01,y:.02},()=>sign(k,'Eigner Herd\nist Goldes wert',.84,.46,{ink:'#a3282c',ground:'#ece6d8',font:'italic 600 1px Georgia,serif'}))})

  // Stairs of the back building: landing, flights up and down, rail, painted walls
  k.zone('stairs');const A=1.9,B=4.9,Y0=Z+.1,Y1=4.75
  k.use('pine',[.55,.42,.3],()=>{for(let i=0;i<7;i++)k.box(A,B,-.05,0,Y0+i*.18,Y0+i*.18+.175);for(let i=0;i<9;i++){k.box(3.45+i*.0,B-.05,-.05-(i+1)*.18,-(i+1)*.18,Y0+1.26+i*.17,Y0+1.47+i*.17);k.box(A,3.35,(i+1)*.18-.04,(i+1)*.18,Y0+1.26+i*.17,Y0+1.47+i*.17)}})
  k.use('pine',[.42,.33,.25],()=>{for(let i=0;i<9;i++)k.box(A,3.35,i*.18,(i+1)*.18-.04,Y0+1.27+i*.17,Y0+1.29+i*.17)})
  k.use('pine',walnut,()=>{k.pipe([[3.4,.92,Y0+1.25],[3.4,2.6,Y1-.05]],.032,8);k.pipe([[3.42,.92,Y0+1.24],[B,.92,Y0+1.24]],.032,8);for(let x=3.52;x<B;x+=.13)k.cyl(x,Y0+1.24,.014,0,.92,6);for(let i=0;i<9;i++)k.cyl(3.4,Y0+1.36+i*.17,.014,(i+1)*.18-.04,1.06+i*.184,6);k.box(3.35,3.45,-.1,1.12,Y0+1.19,Y0+1.29)})
  const side=(a,b,f)=>{k.use('plaster',low,()=>f(a,1.3));k.use('plaster',pale,()=>f(1.3,b));k.use('dark',[.1,.05,.04],()=>f(1.29,1.32,.004))}
  side(-1.9,3.3,(l,h,o=0)=>{k.box(A-.1,A+o,l,h,Y0,Y1);k.box(B-o,B+.1,l,h,Y0,Y1);block(k,'x',[A,B],[Y1-o,Y1+.1],l,h,[[3.9,4.6,1.5,2.7]]);block(k,'x',[A,B],[Y0-.02,Y0+.001+o],Math.max(0,l),h,[[door[0]-.09,door[1]+.09,0,2.14]])})
  k.use('plaster',pale,()=>k.box(A,B,3.3,3.4,Y0,Y1));k.ghost(()=>k.use('glow',[.62,.7,.8],()=>k.quad([4.6,1.5,Y1+.06],[3.9,1.5,Y1+.06],[3.9,2.7,Y1+.06],[4.6,2.7,Y1+.06])));k.use('pine',pale,()=>{k.box(4.23,4.27,1.5,2.7,Y1,Y1+.05);k.box(3.9,4.6,2.2,2.24,Y1,Y1+.05)})
  k.lamp(4.25,2,Y1-.3,[2.8,3,3.3],{size:.8,reach:6});k.use('brass',()=>k.pipe([[A,2.05,Y0+.6],[A+.14,2.05,Y0+.6],[A+.14,2.14,Y0+.6]],.01,6));k.ghost(()=>k.use('glow',[3.4,2.5,1.2],()=>k.ball(A+.14,2.18,Y0+.6,.022,8,.04)));blaze(k,A+.2,2.2,Y0+.6,1.3,[1,.75,.42])
  // Notices on the painted wall
  k.at({x:2.16,y:1.62,z:Y0+.006},()=>{k.use('pine',walnut,()=>k.box(-.17,.17,-.25,.25,0,.01));k.at({z:.01},()=>sign(k,'Haus-Ordnung.\n\nDas Spielen auf Hof\nund Treppe ist verboten.\nDie Haustür wird um\n10 Uhr geschlossen.\nTeppiche klopft man nur\nFreitags und Sonnabends.\n\nDer Wirth.',.29,.44,{font:'600 1px Georgia,serif',ground:'#e6dcc0',border:false}))})
  k.at({x:4.15,y:1.66,z:Y0+.006},()=>{k.use('lino',clay('#e8e6de'),()=>k.soft(-.21,.21,-.12,.12,0,.012,.008));k.at({z:.012},()=>sign(k,'Betteln und\nHausieren verboten',.38,.2,{ground:'#e8e6de',ink:'#1f3d73',font:'700 1px Georgia,serif'}))})
  // Sign and bell of the neighbours
  k.use('pine',walnut,()=>k.box(A,A+.02,0,2.05,Y0+.25,Y0+1.1));k.use('brass',()=>{k.box(A+.02,A+.026,1.42,1.5,Y0+.55,Y0+.8);k.ball(A+.04,1.05,Y0+.33,.02,8)})

  // The narrow court three floors below, with the back of the next house
  k.zone('court');const brick=[.85,.8,.72],glass=[.045,.055,.065]
  const face=(axis,at,from,to,s)=>{
    const put=(a,b,l,h,p,q)=>{const [c,d]=[at+s*p,at+s*q].sort((x,y)=>x-y);axis==='x'?k.box(a,b,l,h,c,d,{cut:1.6}):k.box(c,d,l,h,a,b,{cut:1.6})},holes=[]
    for(let f=-3;f<2;f++)for(let u=from+1.1;u<to-.9;u+=2.25)holes.push([u,u+1,f*3.35+.85,f*3.35+2.5])
    k.use('brick',brick,()=>{const us=[...new Set([from,to,...holes.flatMap(h=>h.slice(0,2))])].sort((a,b)=>a-b);for(let i=1;i<us.length;i++){const m=(us[i]+us[i-1])/2;let y=-9.6;for(const h of holes.filter(h=>h[0]<m&&h[1]>m)){put(us[i-1],us[i],y,h[2],0,.3);y=h[3]}put(us[i-1],us[i],y,7.2,0,.3)}})
    for(const [a,b,l,h] of holes){const lit=next()<.16;k.use(lit?'glow':'lino',lit?[1.1,.72,.34]:glass,()=>put(a,b,l,h,.14,.16));k.use('pine',[.8,.76,.68],()=>{put(a,a+.06,l,h,.08,.14);put(b-.06,b,l,h,.08,.14);put((a+b)/2-.03,(a+b)/2+.03,l,h,.08,.14);put(a,b,l+(h-l)*.66,l+(h-l)*.66+.06,.08,.14)});k.use('ashlar',[.7,.68,.62],()=>put(a-.08,b+.08,l-.1,l,-.08,.1));if(next()<.45)k.use('linen',[.85,.82,.74],()=>{put(a+.07,a+.3,l+.06,h,.13,.138);put(b-.3,b-.07,l+.06,h,.13,.138)})}
  }
  face('x',-8.2,-7,9,-1);face('z',-7,-8.2,-2.3,-1);face('z',9,-8.2,-2.3,1)
  k.use('pebbles',[.5,.5,.5],()=>k.box(-7.3,9.3,-9.8,-9.6,-8.5,-2.3,{cut:1.2}));k.use('terra',clay('#7c4a38'),()=>{k.box(-7.4,9.4,7.2,7.4,-8.7,-8);k.box(-7.6,-6.9,7.2,7.4,-8.7,-2.3);k.box(8.9,9.6,7.2,7.4,-8.7,-2.3)})
  for(const y of [.55,3.9])for(const z of [-3.2])k.use('linen',()=>{k.pipe([[-7,y+1,z],[9,y+1.02,z]],.006,4);for(let x=-5.8+y*.3;x<7.5;x+=1.1+next())if(x<-3.6||x>.9)k.use('linen',clay(['#e6e1d3','#9db0bb','#e6e1d3','#c48f84'][next()*4|0]),()=>k.sheet(6,6,(u,v)=>[x+u*.75,y+.15+v*.85,z+.05*sin(u*8)*(1-v)],{both:true}))})
  // Carpets were beaten in the court, and one pump served all.
  pole(k,[2,-9.6,-6],[2,-7.6,-6],.05,[.5,.4,.3]);pole(k,[4.2,-9.6,-6],[4.2,-7.6,-6],.05,[.5,.4,.3]);pole(k,[1.9,-7.6,-6],[4.3,-7.6,-6],.05,[.5,.4,.3]);k.use('carpet',clay('#7c3b30'),()=>k.box(2.4,3.8,-9,-7.53,-6.07,-5.93));k.use('dark',()=>k.cyl(-3,-5,.11,-9.6,-8.3,10))
  const done=k.done();done.sky={sun,zenith:'#6f8aa4',horizon:'#c6ced2',glow:'#ffe8c8',cloud:.85};done.start={at:[2.7,0,2.95],to:[2.9,1.3,1]};return done
}
