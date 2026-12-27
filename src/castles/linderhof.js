import {PAVED,SIDE,surveyed} from './survey.js'
import {face,facesOf,mason} from './facade.js'
import {arc,ASHLAR,frame,LEAVES,PLAIN,PLASTER,TILES,WATER,within} from './kit.js'

// Drawn by hand after photographs, on the measured plan: the palace, its terraces, the cascade and the temple of Venus.
const WHITE='#ebe5d8',LIGHT='#f3eee2',BLACK='#41454a',GOLD='#d9ae45',GREY='#aaa598',HEDGE='#48652f'
const story=(name,text)=>({item:{name,text}})
const BASIN=[[-7.5,43.4],[-7.4,68.8],[-5.1,70.9],[-4.7,72.7],[-3.2,72.6],[-3.3,75.3],[-2.2,77.2],[-.5,78.5],[1.7,78.9],[4,78.4],[5.6,77.1],[6.5,75.1],[6.3,72.5],[7.9,72.5],[8.3,70.8],[10.6,68.8],[10.3,43.4]]
// Gravel that the aerial picture shows but the survey misses in the shade: rings of [x, z].
const GRAVEL=[[[-19.5,10],[-17.5,-14],[-9,-20.5],[-9.5,-27],[-5,-32],[7,-32],[11.5,-27],[11,-20.5],[18,-11],[19,-9],[18.5,1],[21,4],[22,20],[17,28],[-17.5,28],[-20,20]],[[-12.6,28],[14.8,28],[14.8,42],[12,42.5],[12,69],[9.5,71],[8,74],[7,78],[10,80],[15,76],[18.5,70],[19,36],[21,36],[21,71],[19,80],[8,88.5],[6,92],[-2.5,92],[-5,88],[-15,82],[-19.5,71],[-19.5,36],[-12.6,36]]]
function more(k,ground,p,data){
  const paved=data.around?.paved
  if(paved)for(const r of GRAVEL){const xs=r.map(q=>q[0]),zs=r.map(q=>q[1]);for(let z=Math.min(...zs);z<Math.max(...zs);z+=SIDE/PAVED)for(let x=Math.min(...xs);x<Math.max(...xs);x+=SIDE/PAVED)if(within(r,x,z)&&!within(BASIN,x,z)&&!((x-.6)**2+(z+27)**2<30))paved[Math.floor((z/SIDE+.5)*PAVED)*PAVED+Math.floor((x/SIDE+.5)*PAVED)]=1}
  k.using({ink:WHITE,kind:PLASTER},()=>{palace(k);k.using({loose:true},()=>garden(k,ground))})
}
function palace(k){
  const m=mason(k,{stone:WHITE,trim:LIGHT,roof:BLACK,metal:'#54585a'}),{rows,block,ledge,arch,loose,figure,vase,balustrade,pilaster,pillar,hood,oval}=m,wall=(r,y0,y1,openings=[],o)=>k.solid(r,y0,y1,{openings,...o})
  const R=[[-9.8,12.7],[-3.5,12.7],[-3.5,13.4],[5,13.4],[5,12.7],[11.2,12.7],[11.2,5.4],[11.6,5.4],[11.6,1],[13.2,-1.55],[13.8,-1.55],[13.8,-5.05],[13.2,-5.05],[11.5,-7.6],[11.5,-11.85],[6.1,-11.85],[6.1,-15.9],[-5,-15.9],[-5,-11.85],[-10.35,-11.85],[-10.35,-7.6],[-12,-5.05],[-12.6,-5.05],[-12.6,-1.55],[-12,-1.55],[-10.35,1],[-10.35,5.4],[-9.8,5.4]],F=facesOf(R)
  const window={n:1,w:1.2,h:2.5,kind:'rect',over:false,frame:[LIGHT,.16],bars:[2,4],sill:false},low={n:1,w:.72,h:.95,kind:'rect',over:false,frame:[LIGHT,.08],bars:[2,2],sill:false},hollow={n:1,w:.86,h:1.8,kind:'round',over:'bare',back:'stone',deep:.45,sill:false}
  const base=[],upper=[]
  /** Ornament in relief: a shell with leaves to both sides. */
  const relief=(f,u,y,w,h=.55)=>loose(LIGHT,PLAIN,()=>{const p=(a,b,o)=>{const [x,z]=f.at(u+a*w,o);return [x,y+b*h,z]};block(f,u-w*.12,u+w*.12,y,y+h*.8,.12);for(const s of [-1,1]){k.beam(p(s*.08,.3,.08),p(s*.3,.75,.1),.14,.13);k.beam(p(s*.3,.75,.1),p(s*.5,.35,.07),.12,.11);k.beam(p(s*.1,.55,.1),p(s*.28,.2,.08),.1,.1)}k.cone(...f.at(u,.08),w*.1,w*.04,y+h*.75,y+h*1.05,7)})
  /** One storey of a front: windows, niches with figures and pilasters, each with its place from the left. */
  const front=(f,{wins=[],niches=[],pils=[],cellar=wins,tall=[],panel=true})=>{
    upper.push(...rows(f,[[2.65,wins,window],[2.7,niches,hollow],[1.95,tall,{...window,w:1.05,h:3.2,bars:[2,5]}]]));base.push(...rows(f,[[.1,cellar,low]]))
    for(const u of pils){loose(LIGHT,PLAIN,()=>block(f,u-.36,u+.36,1.85,2.6,.16));pilaster(f,u,2.6,5.85)}
    for(const u of wins){relief(f,u,5.28,1.5);if(panel){loose(LIGHT,PLAIN,()=>block(f,u-.75,u+.75,2.5,2.62,.14));balustrade(f,u-.7,u+.7,1.9,{h:.6,every:9,step:.24,out:.02})}}
    for(const u of niches){relief(f,u,5,.9,.75);figure(...toXYZ(f,u,-.16,2.72),1.45,{turn:f.turn+90});loose(LIGHT,PLAIN,()=>{ledge(f,u-.45,u+.45,4.72,.1,.06);block(f,u-.42,u+.42,2,2.45,.05)})}
    for(const u of tall)relief(f,u,5.35,1.2,.45)
  }
  const toXYZ=(f,u,o,y)=>{const [x,z]=f.at(u,o);return [x,y,z]}
  /** The gilded railing of a balcony around the points, in the open metalwork of the rococo. */
  const gilded=(line,y,h=.85)=>{for(let i=0;i<line.length-1;i++){const f=face(line[i],line[i+1]),n=Math.max(1,Math.round(f.long/.42)),p=(u,v)=>{const [x,z]=f.at(u,0);return [x,v,z]};loose('#2d2b28',PLAIN,()=>{k.beam(p(0,y+h),p(f.long,y+h),.09,.05);k.beam(p(0,y+.06),p(f.long,y+.06),.07,.05)});loose(GOLD,PLAIN,()=>{for(let j=0;j<n;j++){const c=(j+.5)*f.long/n,w=f.long/n;arch(f,c,y+h*.62,y+h*.62,w*.2,.05,.03,8,0,360);arch(f,c,y+h*.28,y+h*.28,w*.14,.05,.03,7,0,360);k.beam(p(c-w*.48,y+.1),p(c-w*.12,y+h*.48),.05,.04);k.beam(p(c+w*.48,y+.1),p(c+w*.12,y+h*.48),.05,.04)}})}}

  k.using(story(['Palace','Schloss'],['Only 30 by 27 metres. It began as a hunting lodge of timber that was cased in stone in 1874. The largest room is the bedroom of the king.','Nur 30 mal 27 Meter groß. Es begann als hölzernes Jagdhaus und wurde 1874 mit Stein ummantelt. Der größte Raum ist das Schlafzimmer des Königs.']),()=>{
    front(F[0],{wins:[3.2],niches:[1.25,5.05],pils:[.36,2.1,4.2,5.9]});front(F[4],{wins:[3],niches:[1.15,4.95],pils:[.36,2.05,4.1,5.84]})
    for(const [a,b,s] of [[F[5],F[7],1],[F[27],F[25],-1]]){const u=(f,...l)=>l.map(v=>s>0?v:f.long-v);front(a,{wins:u(a,1.75,5.2),pils:u(a,.36,3.45,6.9),cellar:u(a,1.75,5.2)});front(b,{wins:u(b,3.35),niches:u(b,1.25),pils:u(b,.36,2.15,4.1),cellar:u(b,3.3)})}
    for(const [a,b,s] of [[F[13],F[14],1],[F[19],F[18],-1]]){const u=(f,...l)=>l.map(v=>s>0?v:f.long-v);front(a,{wins:u(a,1.05),niches:u(a,3.1),pils:u(a,.3,2.1,3.95),cellar:u(a,1.05)});front(b,{wins:u(b,2.6),pils:u(b,.36,4.9)})}
    front(F[15],{wins:[2],pils:[.36,3.7]});front(F[17],{wins:[2.05],pils:[.36,3.7]});front(F[16],{wins:[2.2,5.55,8.9],pils:[.4,3.9,7.2,10.7]})
    // The bays at both sides: a figure between columns, tall windows with balconies beside it.
    for(const [d1,mid,d2] of [[F[8],F[10],F[12]],[F[20],F[22],F[24]]]){
      for(const f of [d1,d2]){front(f,{tall:[f.long/2],pils:[.3,f.long-.3],cellar:[f.long/2]});loose(WHITE,PLAIN,()=>{block(f,.35,f.long-.35,1.72,1.95,.95);for(const u of [.75,f.long-.75]){block(f,u-.14,u+.14,1.1,1.72,.7,-.1,.15);block(f,u-.18,u+.18,.95,1.15,.25)}});gilded([f.at(.4,0),f.at(.4,.7),f.at(.9,.92),f.at(f.long-.9,.92),f.at(f.long-.4,.7),f.at(f.long-.4,0)],1.95)}
      upper.push(...rows(mid,[[2.55,[1.75],{...hollow,w:1.5,h:3,deep:.6}]]));base.push(...rows(mid,[[.1,[1.75],low]]));figure(...toXYZ(mid,1.75,-.1,2.6),2.1,{turn:mid.turn+90})
      loose(LIGHT,PLAIN,()=>{for(const u of [.32,3.18])block(mid,u-.4,u+.4,1.85,2.6,.72);for(let i=0;i<7;i++){const a=(i+.5)/7*Math.PI,p=(q,o)=>{const [x,z]=mid.at(1.75+Math.cos(a)*q,o);return [x,4.8+Math.sin(a)*q,z]};k.beam(p(.12,-.4),p(.66,-.12),.1)}});for(const u of [.32,3.18])pillar(mid,u,.4,.25,2.6,5.95);relief(mid,1.75,5.55,1.3,.6)
      loose(LIGHT,PLAIN,()=>{for(const s of [-1,1]){const p=(u,y)=>{const [x,z]=mid.at(1.75+s*u,.55);return [x,y,z]};k.beam(p(1.85,6.95),p(1.45,7.35),.75,.28);k.beam(p(1.45,7.35),p(.95,7.75),.75,.28);k.beam(p(.95,7.75),p(.72,7.7),.75,.24);block(mid,1.75+s*1.3-.55,1.75+s*1.3+.55,6.6,7.1,.7)}});relief(mid,1.75,6.75,1.7,1);figure(...toXYZ(mid,1.75,.3,7.3),1.5,{turn:mid.turn+90});for(const u of [-.1,3.6])vase(...toXYZ(mid,u,.35,7.1),.95)
    }
    /* The front to the garden: gates between giants, the balcony, columns, the attic and the pediment. */
    const f=F[2],c=4.25
    base.push(...rows(f,[[-2.15,[c-2.2,c,c+2.2],{n:1,w:1.4,h:3.05,kind:'round',back:'dark',deep:1,over:'bare',sill:false}]]));upper.push(...rows(f,[[2.3,[c-2.13,c+2.13],{n:1,w:1.35,h:3.4,kind:'round',over:'bare',sill:false,bars:[2,6]}],[2.6,[c],{...hollow,w:1.4,h:3.1,deep:.7}]]))
    for(const u of [c-2.2,c,c+2.2]){loose(GOLD,PLAIN,()=>{const p=(a,y)=>{const [x,z]=f.at(u+a,-.35);return [x,y,z]};for(let i=-3;i<=3;i++)k.beam(p(i*.2,-2.15),p(i*.2,.2+Math.sqrt(Math.max(0,.49-(i*.2)**2))),i%3?.025:.05);for(let j=0;j<6;j++)for(const s of [-.35,.35]){arch(f.part(0,f.long,-.37),u+s,-1.75+j*.42,-1.75+j*.42,.12,.045,.03,6,0,360)}});relief(f,u,1.02,.6,.6)}
    for(const u of [c-3.35,c-1.1,c+1.1,c+3.35]){loose(LIGHT,PLAIN,()=>{const [x,z]=f.at(u,.32);block(f,u-.34,u+.34,-2.4,-.85,.12);k.cone(x,z,.12,.24,-.9,-.55,8);k.cone(x,z,.24,.16,-.55,.1,8);k.cone(x,z,.17,.33,.1,.75,9);k.cone(x,z,.33,.2,.75,1.02,9);k.cone(x,z,.16,.13,1,1.32,8);const p=(a,y,o)=>{const [x,z]=f.at(u+a,o);return [x,y,z]};for(const s of [-1,1]){k.beam(p(s*.28,.85,.35),p(s*.42,1.25,.4),.13);k.beam(p(s*.42,1.25,.4),p(s*.1,1.5,.35),.12)}block(f,u-.4,u+.4,1.42,1.75,.85)})}
    loose(WHITE,PLAIN,()=>{block(f,c-4.1,c+4.1,1.68,1.98,1.05);block(f,c-2.9,c+2.9,1.68,1.98,1.35)});for(const u of [c-3.35,c-1.1,c+1.1,c+3.35])loose(LIGHT,PLAIN,()=>block(f,u-.26,u+.26,1.98,2.95,1.1,.62));for(const [a,b] of [[-3.1,-1.36],[-.84,.84],[1.36,3.1]])gilded([f.at(c+a,.95),f.at(c+(a+b)/2,1.1),f.at(c+b,.95)],2,.9)
    loose(LIGHT,PLAIN,()=>{for(const u of [c-3.95,c-3.2,c+3.2,c+3.95])block(f,u-.36,u+.36,1.98,2.85,.62);for(const u of [c-1.07,c+1.07])block(f,u-.36,u+.36,1.98,2.85,.62)});for(const u of [c-3.95,c-3.2,c-1.07,c+1.07,c+3.2,c+3.95])pillar(f,u,.32,.24,2.85,6.05)
    figure(...toXYZ(f,c,-.2,2.75),2.35,{arm:true});loose(LIGHT,PLAIN,()=>{for(let i=0;i<7;i++){const a=(i+.5)/7*Math.PI,p=(q,o)=>{const [x,z]=f.at(c+Math.cos(a)*q,o);return [x,5+Math.sin(a)*q,z]};k.beam(p(.12,-.5),p(.62,-.14),.1)}});for(const u of [c-2.13,c,c+2.13])relief(f,u,5.72,1.3,.5)
    const inAll=(o,y0,y1)=>o.filter(q=>q[1]>y0&&q[1]+q[4]<y1);k.using({kind:ASHLAR},()=>wall(R,-4.5,1.55,inAll(base,-4,1.5),{under:false}));wall(R,1.5,6.4,inAll(upper,1.5,6.35))
    // Mouldings all around: foot, string course, entablature, cornice.
    F.forEach((q,i)=>loose(LIGHT,PLAIN,()=>{const e=(y,h,o,l=o*.6)=>block(q,-(turns(i)?o:0),q.long+(turns(i+1)?o:0),y,y+h,o,-.1,l);block(q,0,q.long,-3.2,i<6||i>26?-1.95:-.35,.1);e(1.5,.16,.1);e(1.66,.2,.22);e(5.9,.12,.1);e(6.3,.16,.18);e(6.46,.14,.36);e(6.6,.13,.46)}))
    // Above the columns the entablature steps forward.
    loose(LIGHT,PLAIN,()=>{for(const [a,b] of [[c-4.35,c-2.8],[c-1.42,c-.72],[c+.72,c+1.42],[c+2.8,c+4.35]]){block(f,a,b,6.02,6.45,.62);block(f,a-.1,b+.1,6.45,6.6,.78);block(f,a-.18,b+.18,6.6,6.75,.9)}})
    for(const i of [0,4,5,7,14,13,18,19,25,27])balustrade(F[i],.1,F[i].long-.1,6.73,{h:.72,every:2.2,out:.08})
    /* The attic of the front, its ovals and figures, the pediment with Atlas. */
    const A=[[-3.4,.5],[-3.4,13.2],[4.9,13.2],[4.9,.5]],g=face(A[1],A[2]),mid=4.15
    wall(A,6.4,8.55);for(const u of [mid-2.13,mid,mid+2.13]){oval(g,u,7.5,.52,.32);relief(g,u,7.98,.7,.35)}
    for(const q of [g,face(A[2],A[3]),face(A[0],A[1])])loose(LIGHT,PLAIN,()=>{block(q,-.1,q.long+.1,6.7,6.95,.12);block(q,-.12,q.long+.12,8.35,8.5,.16);block(q,-.4,q.long+.4,8.5,8.7,.42)});for(const q of [face(A[2],A[3]),face(A[0],A[1])])balustrade(q,.1,q.long-1,8.68,{h:.6,every:2.4,out:.05})
    for(const s of [-1,1]){for(const u of [3.85,3.2]){loose(LIGHT,PLAIN,()=>block(g,mid+s*u-.3,mid+s*u+.3,6.7,7.1,.7));figure(...toXYZ(g,mid+s*u,.42,7.1),1.15)}{const e=toXYZ(g,mid+s*1.07,.45,6.75);figure(...e,1.75,{arm:true});loose(LIGHT,PLAIN,()=>{for(const w of [-1,1])k.beam([e[0]+w*.12,8,e[2]-.15],[e[0]+w*.62,8.55,e[2]-.3],.3,.07)})}
      balustrade(g,mid+(s>0?2.75:-4.1),mid+(s>0?4.1:-2.75),8.68,{h:.62,every:1.4,step:.24});for(const u of [3.9,3.15])figure(...toXYZ(g,mid+s*u,0,9.32),1.55)}
    const P=[[2.65,8.6],[2.6,9.1],[2.3,9.45],[2.25,10.05],[2.05,10.2],[1.6,10.15],[1.35,10.45],[1.15,10.85],[.7,11.1],[.45,11.2]],outline=[...P.map(([u,y])=>[u,y]),...P.map(([u,y])=>[-u,y]).reverse()]
    k.plate(g.frame(mid,-.35),outline,[],.7);loose(LIGHT,PLAIN,()=>{const p=([u,y])=>toXYZ(g,mid+u,-.35,y);for(let i=1;i<outline.length-2;i++)if(i!==9)k.beam(p(outline[i]),p(outline[i+1]),1,.16);k.beam(p([-.45,11.2]),p([.45,11.2]),1,.18);block(g,mid-.4,mid+.4,11.2,11.75,.12,-.75)});for(const s of [-1,1])vase(...toXYZ(g,mid+s*2.1,-.3,10.3),1,{})
    // The arms of Bavaria held by angels, putti at their feet.
    loose(LIGHT,PLAIN,()=>{const [x,z]=g.at(mid,.1);k.cone(x,z,.18,.42,9.35,9.7,10);k.cone(x,z,.42,.42,9.7,10.1,10);k.cone(x,z,.42,.2,10.1,10.4,10);k.cone(x,z,.3,.34,10.45,10.65,8);k.cone(x,z,.34,.08,10.65,10.95,8);const p=(u,y,o=.16)=>toXYZ(g,mid+u,o,y);for(const s of [-1,1]){k.beam(p(s*.5,9.8),p(s*.95,10.3),.34,.28);k.beam(p(s*.95,10.3),p(s*1.02,10.55),.2,.2);k.beam(p(s*.55,9.75),p(s*1.45,9.3),.34,.26);k.beam(p(s*.9,10.1),p(s*1.15,11.15),.36,.1);k.beam(p(s*1.4,9.3),p(s*2,9.05),.3,.26)}});for(const u of [-1.9,-1.2,-.45,.45,1.2,1.9])figure(...toXYZ(g,mid+u,.25,8.7),.72)
    {const [x,,z]=toXYZ(g,mid,-.3,0);figure(x,11.75,z,1.75,{arm:true});loose(LIGHT,PLAIN,()=>{const r=.55,y=14;for(let i=0;i<8;i++){const a=-Math.PI/2+i/8*Math.PI,b=a+Math.PI/8;k.cone(x,z,Math.max(.01,r*Math.cos(a)),Math.max(.01,r*Math.cos(b)),y+r*Math.sin(a),y+r*Math.sin(b),14)}k.beam([x-.2,13.2,z],[x-.3,13.7,z],.12);k.beam([x+.2,13.2,z],[x+.3,13.7,z],.12)})}
    /* The upper storey behind, its bays and roofs of black sheet metal. */
    const T=[[11.6,1],[13.2,-1.55],[13.2,-5.05],[11.5,-7.6],[-10.35,-7.6],[-12,-5.05],[-12,-1.55],[-10.35,1]],Q=facesOf(T),B=[[6.05,-7],[6.05,-15.85],[-4.95,-15.85],[-4.95,-7]];wall(T,6.4,8.75);wall(B,6.4,8.3)
    Q.forEach((q,i)=>loose(LIGHT,PLAIN,()=>{const o=.36;block(q,-.1,q.long+.1,6.7,6.95,.1);block(q,-.1,q.long+.1,8.4,8.56,.16);block(q,-o*.5,q.long+o*.5,8.56,8.78,o)}));for(const i of [0,2,4,6])oval(Q[i],Q[i].long/2,7.65,.4,.3);for(const i of [0,1,2,4,5,6]){const q=Q[i];balustrade(q,.05,q.long-.05,8.76,{h:.62,every:1.8,out:.1});loose(LIGHT,PLAIN,()=>{const u=q.long/2,p=(a,y)=>toXYZ(q,u+a,.12,y),h=i%4===1?1.25:.95;for(const s of [-1,1]){k.beam(p(s*.95,8.9),p(s*.7,9.2),.34,.26);k.beam(p(s*.7,9.2),p(s*.42,8.95+h),.34,.26)}k.beam(p(-.42,8.95+h),p(.42,8.95+h),.34,.2);block(q,u-.42,u+.42,8.8,8.95+h,.18,-.05)});relief(q,q.long/2,9.05,.8,.7);vase(...toXYZ(q,q.long/2,.12,i%4===1?10.25:9.95),i%4===1?.95:.7)}
    for(const q of facesOf(B).slice(0,3))loose(LIGHT,PLAIN,()=>{block(q,-.1,q.long+.1,7.95,8.1,.14);block(q,-.3,q.long+.3,8.1,8.32,.36)})
    const curve=y=>[[0,y],[.1,y+.75],[.4,y+1.55],[.95,y+2.15],[1.7,y+2.55],[2.3,y+2.65],[2.25,y+2.82],[3.6,y+3.2]];hood(T,curve(8.75));hood(B.concat([]),curve(8.75).map(([d,q],i)=>[d,i?q:8.3]))
    hood([[-2.7,-1],[-2.7,12.6],[4.2,12.6],[4.2,-1]],[[0,8.68],[.15,9],[3.3,9.95]],{seams:1.2});for(const [a,b] of [[-9.1,-3.9],[5.4,10.5]])hood([[a,1.6],[a,11.8],[b,11.8],[b,1.6]],[[0,6.7],[.05,7],[2.2,7.75]],{seams:1.2});for(const [a,b] of [[-9.6,-5.4],[6.5,10.8]])hood([[a,-11.1],[a,-7.7],[b,-7.7],[b,-11.1]],[[0,6.7],[.05,6.95],[1.4,7.3]],{seams:1.2})
    // The chimneys with their open heads.
    for(const [x,z,l,y0] of [[-3.7,-.9,1.7,9],[5.2,-.9,1.7,9],[-3.7,-6.4,1.7,9],[5.2,-6.4,1.7,9],[5.55,-9.2,.85,7],[5.55,-11.2,.85,7],[-4.5,-11,.95,7]]){const g=frame(x,z,180);k.box(g,l,.85,y0,13);loose(LIGHT,PLAIN,()=>{k.box(g,l+.16,1,11.85,11.98);k.box(g,l+.18,1.05,13,13.12);k.box(g,l+.42,1.25,13.12,13.32)});const n=l>1?3:1;loose('#55524c',PLAIN,()=>{for(const s of [-1,1])for(let i=0;i<n;i++){const o=(i-(n-1)/2)*.48,q=face([x+s*.44,z+o+s*.14],[x+s*.44,z+o-s*.14]);block(q,0,.28,12.25,12.7,.01)}});loose('#54585a',PLAIN,()=>{for(let i=0;i<n;i++)k.cone(x,z+(i-(n-1)/2)*.5,.03,.1,13.32,13.6,6)})}
    // Steps before the gates.
    k.using({ink:GREY,kind:ASHLAR},()=>{for(let i=0;i<3;i++)k.solid([[-3.2-i*.3,13.3],[-3.2-i*.3,14.9+i*.35],[4.7+i*.3,14.9+i*.35],[4.7+i*.3,13.3]],-3.5,-2.2-i*.17)})
  })
}
// The steps beside the middle of the front are too short for mouldings that turn the corner.
const turns=i=>i<1||i>4
function garden(k,ground){
  const m=mason(k,{stone:'#d9d4c8',trim:'#d5cfc2',roof:BLACK}),{loose,block,figure,vase,balustrade}=m,wall=(f,u0,u1,y0,y1,t=.5)=>k.solid([f.at(u0,0),f.at(u1,0),f.at(u1,-t),f.at(u0,-t)],y0,y1),stone=draw=>k.using({ink:'#bdb7aa',kind:ASHLAR},draw)
  const statue=(x,z,h=2,ink='#e2ddd0',o={})=>{const y=ground(x,z);stone(()=>{k.box(frame(x,z),1,1,y-.5,y+1.1);k.box(frame(x,z),1.2,1.2,y+1.1,y+1.25)});figure(x,y+1.25,z,h,{ink,...o})}
  const hedge=(a,b,h,w=1.2)=>{const f=face(a,b),n=Math.ceil(f.long/7);loose(HEDGE,LEAVES,()=>{for(let i=0;i<n;i++){const g=f.part(i*f.long/n,(i+1)*f.long/n),y=ground(...g.at(g.long/2));k.solid([g.at(0,w/2),g.at(g.long,w/2),g.at(g.long,-w/2),g.at(0,-w/2)],y-1,y+h)}})}
  const ball=(x,z,y=ground(x,z),s=1)=>{loose('#b06b4a',PLAIN,()=>k.cone(x,z,.25*s,.38*s,y,y+.55*s,9));loose('#6a553d',PLAIN,()=>k.beam([x,y+.5*s,z],[x,y+1.25*s,z],.07));loose('#54783a',LEAVES,()=>{k.cone(x,z,.25*s,.55*s,y+1.15*s,y+1.5*s,8);k.cone(x,z,.55*s,.2*s,y+1.5*s,y+1.95*s,8)})}
  const steps=(f,w0,w1,y0,y1,run,n)=>stone(()=>{for(let i=0;i<n;i++){const t=i/n,o=run*(1-t),w=w0+(w1-w0)*t,u=f.long/2;k.solid([f.at(u-w,o),f.at(u+w,o),f.at(u+w,-.4),f.at(u-w,-.4)],y0-1,y0+(y1-y0)*(i+1)/n)}})

  // The terrace before the palace and the curved stair to the basin.
  k.using(story(['Water parterre','Wasserparterre'],['Flora and her putti of gilded lead lie in the basin. The jet between them rises about 22 metres without a pump.','Flora und ihre Putten aus vergoldetem Bleiguss liegen im Becken. Die Fontäne zwischen ihnen steigt ohne Pumpe rund 22 Meter hoch.']),()=>{
    const W=face([-13.4,28.2],[15.4,28.2]);stone(()=>{wall(W,0,9.4,-6.5,-2.85);wall(W,19.4,28.8,-6.5,-2.85);for(const [x,s] of [[-13.4,-1],[15.4,1]]){const f=s<0?face([x,22],[x,28.2]):face([x,28.2],[x,22]);wall(f,0,f.long,-6,-2.85)}});balustrade(W,0,9.4,-2.85,{h:.95,every:3});balustrade(W,19.4,28.8,-2.85,{h:.95,every:3})
    const g=face([-4,30],[6,30]);steps(g,7.4,4.6,-5,-2.95,5.6,13);stone(()=>{for(const s of [-1,1])k.solid([g.at(5+s*4.6,1.9),g.at(5+s*5.1,1.9),g.at(5+s*5.1,-2),g.at(5+s*4.6,-2)],-6,-2.7)});for(const s of [-1,1]){vase(1+s*4.85,-2.7,28.4,.85,{ink:'#b46f52',fill:'#8a5a7a'});vase(1+s*4.85,-2.7,31.5,.85,{ink:'#b46f52',fill:'#8a5a7a'});statue(1+s*7.2,31,1.9)}
    // The small grotto wall between the lower steps.
    stone(()=>k.solid([...arc(1,37.6,3.1,-62,62,12)],-6,-3.85));for(const x of [-12.5,-7.7,-4,2,6.2,11,14.2])ball(x,26.6)
    // The rim of the basin and Flora with her putti.
    stone(()=>k.band(BASIN,0,k.lengthOf(BASIN),0,.75,-6,-4.75))
    loose('#77706a',PLAIN,()=>{k.cone(1.2,61.6,2.5,1.5,-6.4,-5.1,11);k.cone(1.2,61.6,1.5,.6,-5.1,-4.3,9)});figure(1.2,-4.6,61.6,2.5,{ink:GOLD,arm:true,turn:180});for(const [x,z,h] of [[-.4,61.2,1.3],[.2,62.8,1.2],[2.7,61.3,1.4],[2.4,62.7,1.1],[1,60.2,1.2]])figure(x,-5.3,z,h,{ink:GOLD,arm:h>1.25,turn:x*40})
    loose('#e8eef0',WATER,()=>{k.cone(1.5,61.2,.12,.3,-3,14,8);k.cone(1.5,61.2,.3,.6,14,16.5,8);k.cone(1.5,61.2,.6,.08,16.5,17.4,8)})
    {const a=arc(1,71.8,12.2,118,242,18);stone(()=>{for(let i=0;i<a.length-1;i++){const f=face(a[i+1],a[i]);wall(f,0,f.long+.02,-6,-4.05,.55)}})}
    for(const s of [-1,1])for(let i=0;i<6;i++)vase(1.5+s*10.8,-5,46+i*4.6,1,{ink:'#4c4c4a',fill:'#4f7a38'});for(const x of [-15,18])statue(x,73.5,2)
  })
  // The parterres at the sides with their gilded fountains and hedges.
  for(const [x,z] of [[-29,-3.2],[51.4,-3.8]]){const y=ground(x,z);stone(()=>{const r=arc(x,z,3,0,360,28);k.band(r,0,k.lengthOf(r),-.3,.45,y-.8,y+.45)});loose('#6d7f78',WATER,()=>k.lid(arc(x,z,2.9,0,360,24),y+.25));loose(GOLD,PLAIN,()=>k.cone(x,z,.8,.35,y,y+1,9));figure(x,y+1,z,1.5,{ink:GOLD,arm:true,turn:90});for(const a of [40,160,280])figure(x+Math.sin(a/57.3)*.7,y+.4,z-Math.cos(a/57.3)*.7,.85,{ink:GOLD,turn:a})}
  hedge([-20.6,-10.8],[-44,-10.8],4);hedge([-44,4.6],[-20.6,4.6],4);hedge([64,-10.8],[20.5,-10.8],4);hedge([20.5,4.6],[64,4.6],4);hedge([-20.6,39],[-20.6,72],3);hedge([22,72],[22,24],3);statue(33.5,-3.8,2.3);statue(-17.6,-27,1.9);statue(18.5,-27,1.9);for(const [x,z] of [[-21,-9],[-21,3],[19,-9],[19,3]])statue(x,z,1.9)

  /* The cascade north of the palace. */
  k.using(story(['Cascade','Kaskade'],['Water runs down thirty steps of marble towards the bedroom of the king. It comes from the pond before the music pavilion.','Über dreißig Marmorstufen fließt das Wasser auf das Schlafzimmer des Königs zu. Es kommt aus dem Teich vor dem Musikpavillon.']),()=>{
    const n=30,a=[1,-43],b=[-.4,-123.5],f=face(b,a),e=f.long/n;let below=1.6
    for(let i=n-1;i>=0;i--){const g=f.part(i*e,(i+1)*e),[x,z]=g.at(e/2),w=1.5+.85*(i/n),y=Math.max(below+.35,ground(x,z),ground(x-w,z)-.25,ground(x+w,z)-.25),q=(u,o)=>g.at(u,o);stone(()=>{k.solid([q(0,w),q(e,w),q(e,-w),q(0,-w)],y-3,y-.12);for(const s of [-1,1])k.solid([q(0,s*w+.3),q(e,s*w+.3),q(e,s*w-.3),q(0,s*w-.3)],y-3,y+.7)});loose('#a9bdc2',WATER,()=>{k.lid([q(0,w-.28),q(e,w-.28),q(e,.28-w),q(0,.28-w)].reverse(),y-.08);const p=(o,h)=>{const [x,z]=q(e+.02,o);return [x,h,z]};k.quad(p(.28-w,below-.1),p(w-.28,below-.1),p(w-.28,y-.08),p(.28-w,y-.08));k.quad(p(w-.28,below-.1),p(.28-w,below-.1),p(.28-w,y-.08),p(w-.28,y-.08))});below=y}
    // Neptune with his horses at the foot of it.
    stone(()=>{const r=[[-3.7,-41.2],[-3.7,-34.5],[-2,-33.4],[1,-32.4],[3.4,-33.6],[4.7,-34.7],[4.5,-41.2]];k.band(r,0,k.lengthOf(r),-.1,.5,-2.5,-.45);k.solid([[-3.9,-42.2],[-3.9,-41.2],[4.7,-41.2],[4.7,-42.2]],-2,2.6)});balustrade(face([-3.9,-41.2],[4.7,-41.2]),0,8.6,2.6,{h:.8});loose('#8f8a7e',PLAIN,()=>k.cone(.6,-38.6,2,.8,-1.5,.3,9));figure(.6,.2,-38.6,2.2,{arm:true});for(const s of [-1,1])loose('#d9d4c8',PLAIN,()=>{k.beam([.6+s*1.1,-.2,-38],[.6+s*1.5,.9,-36.9],.55,.45);k.beam([.6+s*1.5,.9,-36.9],[.6+s*1.55,1.1,-36.3],.32,.3)})
    hedge([-10.6,-117],[-10.6,-48],4.4,2);hedge([9.4,-48],[9.4,-117],4.4,2);for(const s of [-1,1])statue(.4+s*8.4,-47,1.9)
    stone(()=>{for(const x of [-9.2,7.8]){const y=ground(x,-119);k.box(frame(x,-119),4.2,4.6,y-3,y+1.2)}})
  })

  /* The terraces in the south, up to the round temple. */
  k.using(story(['Terraces and temple of Venus','Terrassen und Venustempel'],['Three terraces like those of an Italian villa climb the hill. The round temple on top was modelled on one in the park of the Little Trianon.','Drei Terrassen wie an einer italienischen Villa steigen den Hang hinauf. Der Rundtempel oben folgt dem Vorbild im Park des Kleinen Trianon.']),()=>{
    const wing=(x0,x1,z,y0,y1,gap)=>{const f=face([x1,z],[x0,z]),g=gap?[(x1-gap[1]),(x1-gap[0])]:null,parts=g?[[0,g[0]],[g[1],f.long]]:[[0,f.long]];for(const [a,b] of parts){stone(()=>wall(f,a,b,y0,y1,.8));balustrade(f,a,b,y1,{h:.95,every:3.6,out:-.35});for(let u=a;u<b+.1;u+=(b-a)/Math.max(1,Math.round((b-a)/7.2)))vase(...((q)=>[q[0],y1+.98,q[1]])(f.at(Math.min(b-.2,Math.max(a+.2,u)),-.35)),.8,{ink:'#4c4c4a'})}}
    wing(-8,12,91.5,-5,-2.1,[-1.5,6.5]);wing(-26,32,108.6,-3,1.75,[-.8,5.6]);wing(-26,33,122.6,-1,1.9,[-2,8]);wing(-14,19,139.5,3,14.45);wing(-14,19,149.6,12,14.6,[1,5]);wing(-9,14,163,14,19.9)
    // The stair with two arms and the grotto with the bust of Marie Antoinette.
    {const f=face([19,133.4],[-14,133.4]);stone(()=>{for(const s of [-1,1])for(let i=0;i<22;i++){const u=f.long/2+s*(2.8+i*.6);k.solid([[f.at(u)[0],134],[f.at(u+s*.62)[0],134],[f.at(u+s*.62)[0],136.4],[f.at(u)[0],136.4]],2,4+i*.24);k.solid([[f.at(u)[0],136.5],[f.at(u+s*.62)[0],136.5],[f.at(u+s*.62)[0],139],[f.at(u)[0],139]],2,14.3-i*.24)}});loose('#3a3a36',PLAIN,()=>block(face([4,139.4],[1,139.4]),0,3,4,8.5,.1))}
    // Bronze lions and the fountain of the Naiads.
    {const y=ground(2.6,109.6);loose('#5d4a3c',PLAIN,()=>{k.cone(2.6,111,.5,.3,y,y+1.2,10);k.cone(2.6,111,.4,1.7,y+1.2,y+1.6,18);k.cone(2.6,111,1.7,1.75,y+1.6,y+1.7,18);k.cone(2.6,111,.3,.5,y+1.7,y+2.3,9)});stone(()=>{const r=arc(2.6,111,2.9,0,360,24);k.band(r,0,k.lengthOf(r),0,.4,y-1,y+.5)})}
    const [x,z]=[2.6,177.5],y=ground(x,z)+.4;stone(()=>{for(let i=0;i<3;i++)k.cone(x,z,5.3-i*.35,5.3-i*.35,y-3,y+i*.18,36)});for(let i=0;i<10;i++){const a=i/10*6.2832,c=[x+Math.sin(a)*4,z-Math.cos(a)*4];loose('#dedad0',PLAIN,()=>{k.cone(...c,.42,.36,y+.36,y+.6,12);k.column(...c,.32,y+.6,y+5.2,{n:12});k.cone(...c,.32,.52,y+5.1,y+5.75,10)})}
    k.using({ink:'#dedad0',kind:PLAIN},()=>{k.solid(arc(x,z,4.5,0,360,40),y+5.75,y+6.9,{holes:[arc(x,z,3.5,0,360,40)]});k.cone(x,z,4.55,4.9,y+6.9,y+7.15,40)});k.using({ink:'#7d8a86',kind:PLAIN},()=>{const q=[[4.8,7.15],[4.5,7.9],[3.8,8.8],[2.6,9.6],[1.2,10.05],[.3,10.2]];for(let i=0;i<5;i++)k.cone(x,z,q[i][0],q[i+1][0],y+q[i][1],y+q[i+1][1],36)});m.finial(x,y+10.1,z,1);stone(()=>k.cone(x,z,.7,.6,y+.3,y+1.5,12));figure(x,y+1.5,z,2.2,{turn:0})
    for(const s of [-1,1])for(let i=0;i<4;i++)ball(2+s*(5+i*4.2),124.5,ground(2+s*(5+i*4.2),124.5),1.3)
  })
}
export const castle=surveyed({
  id:'linderhof',name:['Linderhof Palace','Schloss Linderhof'],place:['Germany','Deutschland'],spot:[10.96076,47.57162],zero:951,survey:90,park:40,
  look:{wall:['#e9e4d6',PLASTER],trim:'#f4efe2',windows:{wide:.9,high:1.4,every:3,story:4},parts:[
    [0,0,{skip:true}],
    [66,24,{windows:{story:9},roof:['#7d4a3a',TILES],name:['Chapel of Saint Anne','Kapelle St. Anna'],text:['The oldest building in the park, from 1684.','Das älteste Gebäude im Park, von 1684.']}]
  ]},
  more,level:[[BASIN,-5.6],[[[-13.2,28.4],[15.2,28.4],[15.2,36],[21,36],[21,73],[15,80],[8,83.5],[-6,83.5],[-13,80],[-20,73],[-20,36],[-13.2,36]],-5]],clear:(x,z)=>Math.abs(x-1)<13&&z>-150&&z<-28||Math.abs(x-1)<19&&z>-28&&z<40||Math.abs(x-1)<12&&z<92&&z>0||Math.abs(x-2.6)<9&&z>90,
  about:['Plan, heights and ground come from the official 3D survey of today. Palace, terraces, cascade and temple are drawn by hand after photographs and the aerial picture, with windows, columns and figures in their real places, to about half a metre. The north front is estimated, figures and ornament are simplified, and the plants in the beds are made up. The inside is not shown.','Grundriss, Höhen und Gelände stammen aus der amtlichen 3D-Vermessung von heute. Schloss, Terrassen, Kaskade und Tempel sind von Hand nach Fotografien und dem Luftbild gezeichnet, Fenster, Säulen und Figuren stehen auf etwa einen halben Meter genau an ihrem Platz. Die Nordseite ist geschätzt, Figuren und Schmuck sind vereinfacht, die Pflanzen in den Beeten erfunden. Das Innere fehlt.'],
  stages:[[2025,['Today','Heute'],['The palace in its park below the mountains. The fountain in front of it needs no pump: the water falls from the slope.','Das Schloss in seinem Park unter den Bergen. Die Fontäne davor braucht keine Pumpe, das Wasser kommt vom Hang.']]],
  home:[[1,1,16],168,17,62],
  sights:[[['Garden front','Gartenseite'],[0,4,14],180,9,70],[['East side','Ostseite'],[4,3,-2],88,9,33],[['Water parterre','Wasserparterre'],[1,-2,45],160,24,85],[['Cascade','Kaskade'],[0,4,-50],190,20,75],[['Temple of Venus','Venustempel'],[2.6,14,150],345,20,95],[['From above','Von oben'],[0,0,10],180,52,260]],
  story:[['In 1869 Ludwig II had the forester’s cottage of his father turned into a small house for himself. Georg Dollmann added a wing in 1870, then a second one and a bedroom. In 1874 the cottage was moved 200 metres away and the timber palace got its walls of stone.','1869 ließ Ludwig II. das Försterhäuschen seines Vaters für sich umbauen. Georg Dollmann fügte 1870 einen Flügel an, dann einen zweiten und ein Schlafzimmer. 1874 wurde das Häuschen 200 Meter weit versetzt und das hölzerne Schloss mit Stein ummantelt.'],
    ['It is the only one of his palaces that the king lived to use for years. Carl von Effner laid out the park in 1874, with terraces and a cascade like those of Italy and France. A larger bedroom, begun in 1885, was still a building site when he died.','Es ist das einzige seiner Schlösser, das der König jahrelang bewohnte. Carl von Effner entwarf 1874 den Park, mit Terrassen und einer Kaskade wie in Italien und Frankreich. Ein größeres Schlafzimmer, 1885 begonnen, war bei seinem Tod noch Baustelle.']],
  sources:[['Bavarian Palace Administration: how Linderhof grew','https://www.schlosslinderhof.de/deutsch/schloss/entsteh.htm'],['Historical Lexicon of Bavaria','https://www.historisches-lexikon-bayerns.de/Lexikon/Schloss_Linderhof']]
})
