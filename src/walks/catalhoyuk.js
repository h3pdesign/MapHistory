// A house in Çatalhöyük, entered through the roof as it was in 6500 BCE. The room comes from src/everyday/models/catalhoyuk.js; roof, neighbours and land are added here.
import {aboutHome,blaze,block,clay,furnish,kit,luck,pole,plain,ridge,slab} from './homes.js'
import {flame} from './wonders.js'
import {roman} from './romans.js'

const {sin,cos,PI,max,abs}=Math
export const about=aboutHome('catalhoyuk',[-8,8,-6.5,6.5],6,{exposure:1.25})
const W=3.2,D=2.1,H=2.6,TOP=2.97,hatch=[-3.05,-1.8,-.3,1.65]
const mud=clay('#a98a66'),white=clay('#e8dfcc'),sun=[.52,.72,.46]

/** A ladder of two poles with rungs. */
export function ladder(k,a,b,wide=.4,ink=[.6,.48,.36]){
  const dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz)||1,s=[-dz/l*wide/2,dx/l*wide/2],n=Math.round(Math.hypot(dx,b[1]-a[1],dz)/.3)
  for(const q of [-1,1])pole(k,[a[0]+s[0]*q,a[1],a[2]+s[1]*q],[b[0]+s[0]*q,b[1],b[2]+s[1]*q],.035,ink)
  for(let i=1;i<n;i++){const p=a.map((v,c)=>v+(b[c]-v)*i/n);pole(k,[p[0]-s[0]*1.15,p[1],p[2]-s[1]*1.15],[p[0]+s[0]*1.15,p[1],p[2]+s[1]*1.15],.02,ink,6)}
}
export function build(model){
  const k=kit({grid:.35}),next=luck(5)
  k.zone('in',{ambient:[.11,.1,.085],sky:[1.1,1.25,1.5],sun:{to:sun,power:[3.6,3.1,2.3]},sees:['out'],near:['out'],cube:.07,bounce:1})
  k.zone('out',{ambient:[.14,.14,.14],sky:[.5,.57,.7],sun:{to:sun,power:[1.55,1.32,1]},sees:['in'],near:['in'],open:true,cube:.14,bounce:.5})
  const line=hex=>['plaster',clay(hex)]
  furnish(k,model,{
    // The roof of the model is only a strip, and the ladder gets new poles.
    drop:(x,y,z,finish,colour)=>y>2.6&&z<-.7&&!(finish==='cloth'&&y<2.62)||colour==='#7a5535'&&y<3.4&&x<-1.95&&x>-2.95&&z>0&&z<.7,
    outer:(x,y,z)=>abs(x)>W+.2||abs(z)>D+.2||y<-.05,
    look:(colour,finish)=>colour==='#a08260'?['plaster',mud]:colour==='#e4dbc8'?['plaster',white]:undefined
  })
  // The walls that the museum leaves low
  k.use('plaster',white,()=>{k.box(W,W+.2,0,H+.1,-D,D);block(k,'x',[-W,W],[D,D+.2],0,H+.1);k.box(1.47,1.63,1.5,H,-D,D);k.box(1.47,1.63,1.5,1.5,-D,D)})
  k.use('plaster',clay('#9c3426'),()=>{k.box(W-.012,W,0,.5,-D,D);k.box(-W,1.47,.0,.42,D-.012,D)})
  // Roof: beams, reed, earth, with one opening for people and smoke
  for(let i=0;i<8;i++){const x=-2.9+i*.83,cut=x<-1.75&&x>-3.1;for(const [a,b] of cut?[[-D-.1,-.42]]:[[-D-.1,D+.1]])pole(k,[x,H+.06,a],[x,H+.06,b],.07,[.34,.27,.21],10)}
  for(const z of [-.38,1.74])pole(k,[-3.3,H+.07,z],[-1.3,H+.07,z],.07,[.34,.27,.21],10)
  k.use('carpet',clay('#b09a62'),()=>{slab(k,[-W-.05,W+.05,-D-.05,D+.05],H+.13,H+.19,hatch);for(let z=-D;z<D;z+=.09)for(const [a,b] of z>hatch[2]-.05&&z<hatch[3]+.05?[[hatch[1]+.03,W]]:[[-W,W]])k.pipe([[a,H+.13,z],[b,H+.13,z]],.03,5,{caps:false})})
  k.zone('out');k.use('plaster',mud,()=>{slab(k,[-W-.45,W+.45,-D-.45,D+.45],H+.19,TOP,hatch,{cut:.3});for(const [a,b,c,d] of [[hatch[1],hatch[1]+.16,hatch[2]-.16,hatch[3]+.16],[hatch[0],hatch[1],hatch[2]-.16,hatch[2]],[hatch[0],hatch[1],hatch[3],hatch[3]+.16]])k.soft(a,b,TOP-.02,TOP+.13,c,d,.05)})
  ladder(k,[-1.98,0,.35],[-2.8,3.75,.35],.42)
  k.link([[-1.55,0,.35],[-1.72,.1,.35],[-2.35,2.5,.35],[-2.62,3.2,.35],[-3.35,TOP,.35]])
  k.link([[.85,0,-.35],[1.2,-.95,-.3],[1.75,-.95,-.28],[2.3,0,.02]])
  k.zone('in');ladder(k,[-1.98,0,.35],[-2.58,2.75,.35],.42)
  blaze(k,-1.05,.42,1.2,1,[1,.5,.2]);blaze(k,-1.8,.25,1.15,.5,[1,.42,.14],{reach:3});k.lamp(-2.4,2.72,.7,[3.4,3.7,4],{size:.9,reach:8});k.lamp(-.2,2.3,-.2,[.5,.46,.4],{size:1,reach:6});k.lamp(2.4,2.2,.2,[1,.92,.8],{size:1,reach:4})

  // The roofs of the neighbours lie at other heights. Between the houses there is no street.
  k.zone('out')
  const people=[[5.1,.9,2.95,200],[-6.2,-1.3,2.72,20],[2.3,8.2,3.2,120],[-12,5,1.9,40],[11,-6,2.3,250]]
  for(let i=-4;i<=4;i++)for(let j=-5;j<=5;j++){
    if(!i&&!j||Math.hypot(i*7.3,j*5)>27)continue
    const x=i*7.3+(j%2)*.5,z=j*5,far=Math.hypot(x,z),low=TOP-max(0,far-9)*.16,top=abs(i)+abs(j)<2?low+[-.25,.3,-.02][(i+j*2+6)%3]:low+(next()-.5)*.9,w=3.62+next()*.06,d=2.47,tone=mud.map(v=>v*(.88+next()*.24)),hole=[x-2.6,x-1.5,z-.3,z+1.1]
    k.use('plaster',tone,()=>{slab(k,[x-w,x+w,z-d,z+d],top-.4,top,hole,{cut:.9});block(k,'x',[x-w,x+w],[z-d,z-d+.3],-6,top-.4,[],{cut:2.5});block(k,'x',[x-w,x+w],[z+d-.3,z+d],-6,top-.4,[],{cut:2.5});for(const s of [-1,1])k.box(x+s*w,x+s*(w-.3),-6,top-.4,z-d,z+d,{cut:2.5})})
    k.use('dark',[.02,.017,.014],()=>k.quad([hole[0],top-.9,hole[3]],[hole[1],top-.9,hole[3]],[hole[1],top-.9,hole[2]],[hole[0],top-.9,hole[2]]))
    if(far<20)ladder(k,[x-1.65,top-1,z+.35],[x-2.35,top+.85,z+.35],.4)
    if(far<16&&next()<.7){const a=x+.6+next()*1.5,b=z-1+next()*1.6;k.use('carpet',clay(['#b9a468','#a8925a','#c2ad74'][next()*3|0]),()=>k.box(a-.8,a+.8,top,top+.02,b-.5,b+.5));if(next()<.6)k.use('leather',clay(['#8a4a2c','#c89d4c','#6b2a22'][next()*3|0]),()=>{for(let q=0;q<26;q++)k.ball(a-.7+next()*1.4,top+.04,b-.4+next()*.8,.045,6,.03)})}
    if(far<16&&next()<.5)k.use('terra',clay('#7a5a45'),()=>k.lathe(x+2.7,z+1.5,[[.1,top],[.2,top+.14],[.21,top+.28],[.14,top+.38],[.16,top+.41]],16))
    // Shelter of poles and reed for work in the shade
    if(far<24&&next()<.35){const a=x+1.2,b=z-.6;for(const p of [-1.2,1.2])for(const q of [-.9,.9])pole(k,[a+p,top,b+q],[a+p,top+1.95,b+q],.045,[.6,.48,.36],6);k.use('carpet',clay('#b8a066'),()=>k.box(a-1.4,a+1.4,top+1.95,top+2.03,b-1.1,b+1.1,{cut:.7}))}
  }
  for(const [x,z,y,turn] of people)k.at({x,y:y-.02,z,turn},()=>roman(k,{dress:'tunic',ink:['#b9a071','#8a6a48','#a88a5e'][next()*3|0],edge:'#6b5236',hair:'#21170f',skin:'#a9734f',beard:next()<.4,seed:next()*9,fine:.7,tall:.95}))
  // On our own roof: a mat with wheat, baskets, smoke
  k.use('carpet',clay('#b9a468'),()=>k.box(.4,2.6,TOP,TOP+.02,-1.5,-.1));k.use('carpet',clay('#d8b25c',1.2),()=>k.sheet(18,10,(u,v)=>{const a=u*2*PI,r=v;return [1.5+.95*(1-r)*cos(a),TOP+.02+.05*sin(r*PI/2)+.006*sin(a*13+r*40),-.8-.55*(1-r)*sin(a)]}))
  for(const [x,z] of [[2.9,.9],[2.5,1.3]])k.use('carpet',clay('#a37c48'),()=>k.lathe(x,z,[[.13,TOP],[.19,TOP+.24],[.17,TOP+.24],[.12,TOP+.03],[0,TOP+.03]],18))
  // The plain with fields and the far mountains
  plain(k,-6,(u,v)=>sin(u*90+v*31)*sin(v*60)>.2?'#8f9a55':sin(u*41+v*80)>.3?'#b7a266':'#a3975e',{from:18})
  ridge(k,900,a=>45+38*sin(a*3+1)+22*sin(a*11)+120*Math.exp(-(((a-5.2)/.16)**2))+80*Math.exp(-(((a-5.45)/.12)**2)),-8)
  const done=k.done();done.sky={sun,zenith:'#2f6cb4',horizon:'#c3d6e2',glow:'#ffe7bd',cloud:.3};done.start={at:[.2,TOP,1.3],to:[-2.4,2.6,-.6]};return done
}
