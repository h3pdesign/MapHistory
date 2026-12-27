import {pave,surveyed} from './survey.js'
import {drum,face,mason} from './facade.js'
import {arc,ASHLAR,frame,GLASS,LEAVES,PLAIN,PLASTER,SLATE,WATER} from './kit.js'

// Drawn by hand after photographs, on the measured plan. P(u, v): metres to the east along the garden front and to the south,
// from the middle of the oval hall. Palace, colonnade and terraces mirror each other east and west.
const WALL='#dfb35c',STONE='#c9bfaa',DARK='#77705f',COPPER='#74ae98',SLATES='#55575c',WHITE='#efece2',GREEN='#5a7d6d',VINE='#47553a',HEDGE='#48652f'
const C=.99786,S=.0654,P=(u,v)=>[-11.1+u*C+v*S,8.4-u*S+v*C]
const FLOOR=10.8,BEAM=16.75,TOP=18.2,RAIL=19.12
const LEVELS=[10.3,7.3,4.2,.95,-2.1,-5.35,-8.35],STEP=25.35,EDGE=[[2.4,26.4],[9.3,27.2],[19.2,29.2],[29,32.5],[38.8,36.2],[46.6,40.3],[49.5,41.3],[78.6,41.5]]
const oval=(t,a=7.8,b=6.3)=>[a*Math.sin(t/57.2958),b*Math.cos(t/57.2958)]
const story=(name,text)=>({item:{name,text}})
const mirror=list=>list.map(([u,v])=>[-u,v]).reverse()
/** A smooth line through points, with n steps between each two. */
const smooth=(p,n=5)=>p.flatMap((b,i)=>{if(i===p.length-1)return [b];const a=p[i-1]||b,c=p[i+1],d=p[i+2]||c;return Array.from({length:n},(_,j)=>{const t=j/n;return [0,1].map(e=>.5*(2*b[e]+(c[e]-a[e])*t+(2*a[e]-5*b[e]+4*c[e]-d[e])*t*t+(3*b[e]-a[e]-3*c[e]+d[e])*t*t*t))})})
const INNER=smooth([[33.6,-22.7],[33.3,-27],[32.2,-31.5],[30.3,-36.2],[27.4,-41],[23.4,-45.2],[18.6,-48.3],[12.6,-50.5],[5.6,-51.5]]),OUTER=smooth([[38.7,-22.7],[38.3,-28.4],[37,-34.35],[33.9,-40.9],[29,-47.1],[22.7,-52],[15.2,-55.2],[10.5,-56.2],[6,-56.6]])

// The court with its colonnade, and the strip before the garden front.
const COURT=[...OUTER,...mirror(OUTER),[-33,-13],[33,-13]].map(q=>P(...q)),TERRACE=[[-90,-11],[90,-11],[90,16],[-90,16]].map(q=>P(...q))
function more(k,ground,p,data){
  pave(data,COURT)
  for(let i=0;i<6;i++)pave(data,[...mirror(EDGE),...EDGE].map(([u,v])=>[u,v+i*STEP]).concat([[78.6,i<5?EDGE[7][1]+(i+1)*STEP-5:176],[2,i<5?EDGE[0][1]+(i+1)*STEP-5:176],[-2,i<5?EDGE[0][1]+(i+1)*STEP-5:176],[-78.6,i<5?EDGE[7][1]+(i+1)*STEP-5:176]]).map(q=>P(...q)))
  k.using({ink:WALL,kind:PLASTER},()=>{palace(k);k.using({loose:true},()=>garden(k,ground))})
}

function palace(k){
  const m=mason(k,{stone:STONE,trim:STONE,roof:COPPER,metal:DARK}),{rows,block,loose,figure,balustrade,hood}=m,open=[],spot=(f,u,o,y)=>{const [x,z]=f.at(u,o);return [x,y,z]},bars=[4,8,WHITE]
  const front=(a,b)=>face(P(...a),P(...b)),both=(a,b,draw)=>{const f=front(a,b),g=front([-b[0],b[1]],[-a[0],a[1]]);draw(f,u=>u);draw(g,u=>g.long-u)}
  /** A part of a post that grows wider upwards. */
  const post=(f,u,y0,y1,w0,w1,o0,o1)=>{const p=(a,y,o)=>spot(f,u+a,o,y),a=[p(-w0,y0,o0),p(w0,y0,o0),p(w1,y1,o1),p(-w1,y1,o1)],b=[p(-w0,y0,-.05),p(w0,y0,-.05),p(w1,y1,-.05),p(-w1,y1,-.05)];k.quad(...a);k.quad(b[0],a[0],a[3],b[3]);k.quad(a[1],b[1],b[2],a[2])}
  /** An urn with a wide belly, two handles and flowers on top, h high. */
  const urn=([x,y,z],h=1.15,ink=DARK)=>loose(ink,PLAIN,()=>{const c=(a,b,p,q)=>k.cone(x,z,a*h,b*h,y+p*h,y+q*h,10,{under:false});k.box(frame(x,z),h*.42,h*.42,y,y+h*.1);c(.16,.07,.1,.24);c(.09,.27,.24,.42);c(.27,.33,.42,.56);c(.33,.24,.56,.68);c(.29,.29,.68,.74);c(.22,.26,.74,.84);c(.26,.08,.84,1);for(const s of [-1,1])k.beam([x+s*h*.3,y+h*.5,z],[x+s*h*.4,y+h*.72,z],h*.07)})
  /** One of the followers of Bacchus who carry the beams: a post, fruit, and a body with raised arms. */
  function herm(f,u,i){
    const p=(a,b,o)=>spot(f,u+a,o,FLOOR+b*(BEAM-FLOOR)),s=i%2?1:-1,ball=(a,b,o,r,h)=>{const [x,y,z]=p(a,b,o);k.cone(x,z,r*.5,r*.92,y-h*.5,y-h*.2,8,{under:false});k.cone(x,z,r*.92,r*.92,y-h*.2,y+h*.2,8,{under:false});k.cone(x,z,r*.92,r*.45,y+h*.2,y+h*.5,8,{under:false})}
    loose(STONE,PLAIN,()=>{
      block(f,u-.42,u+.42,FLOOR-.02,FLOOR+.4,.42);block(f,u-.35,u+.35,FLOOR+.4,FLOOR+.52,.36);post(f,u,FLOOR+.5,FLOOR+3.75,.2,.34,.24,.36)
      ball(s*.05,.4,.34,.13,.4);ball(-s*.08,.47,.38,.2,.45);ball(s*.13,.53,.4,.22,.45);ball(-s*.16,.58,.4,.24,.45);ball(s*.12,.63,.42,.27,.5);ball(-s*.14,.66,.4,.24,.45)
      const [x,y,z]=p(s*.04,.67,.4);k.cone(x,z,.36,.27,y,y+.4,9);k.cone(x,z,.27,.39,y+.4,y+.85,9);k.cone(x,z,.39,.3,y+.85,y+1.05,9);k.cone(x,z,.3,.12,y+1.05,y+1.16,9)
      ball(s*.1,.925,.48,.19,.44);ball(s*.12,.955,.44,.23,.24);k.beam(p(-s*.3,.85,.42),p(-s*.52,.955,.42),.23);k.beam(p(-s*.52,.955,.42),p(-s*.08,.985,.36),.2);k.beam(p(s*.32,.85,.42),p(s*.54,.8,.5),.22);k.beam(p(s*.54,.8,.5),p(s*.42,.97,.4),.19);k.beam(p(-s*.36,.83,.36),p(-s*.4,.66,.3),.3,.12)
    })
  }
  /** A tall window with a round top, its stone frame and the low balusters below it. */
  const window=(f,u,{w=1.86,h=4.2,y=11.65,door=false}={})=>{open.push(...rows(f,[[y,[u],{n:1,w,h,kind:'round',over:true,ink:STONE,back:'glass',sill:!door,deep:.35,bars:door?[4,9,WHITE]:bars}]]));loose(STONE,PLAIN,()=>{block(f,u-w/2-.3,u-w/2-.02,FLOOR,y+h-w/2,.1);block(f,u+w/2+.02,u+w/2+.3,FLOOR,y+h-w/2,.1);for(const s of [-1,1])block(f,u+s*(w/2+.16)-.22,u+s*(w/2+.16)+.22,y+h-w/2-.05,y+h-w/2+.13,.16)});if(!door)balustrade(f,u-w/2,u+w/2,FLOOR+.05,{h:.78,every:9,step:.26,out:.02,pier:.12})}
  /** Carved leaves and a shell around the top of a window that ends at y. */
  const brow=(f,u,y)=>loose('#8b7f68',PLAIN,()=>{const p=(a,b,o=.16)=>spot(f,u+a,o,y+b);for(const q of [-1,1]){k.beam(p(q*1.1,-1.4),p(q*1.02,-.5),.2,.2);k.beam(p(q*1.02,-.5),p(q*.6,.1),.24,.24);k.beam(p(q*.6,.1),p(0,.35),.24,.26)}const [x,b,z]=p(0,.2,.2);k.cone(x,z,.26,.12,b-.1,b+.35,7)})
  /** A Corinthian capital and the pilaster below it. */
  const leaves=(x,z,r,y,h=.75)=>{k.cone(x,z,r*.92,r*1.25,y,y+h*.45,9);k.cone(x,z,r*1,r*1.55,y+h*.38,y+h*.85,8)}
  const pilaster=(f,u,w=.74)=>loose(STONE,PLAIN,()=>{block(f,u-w*.62,u+w*.62,FLOOR-.3,FLOOR+.25,.24);block(f,u-w*.55,u+w*.55,FLOOR+.25,FLOOR+.4,.2);block(f,u-w/2,u+w/2,FLOOR+.4,BEAM-.8,.14);block(f,u-w*.5,u+w*.5,BEAM-.8,BEAM-.45,.2,-.1,.15);block(f,u-w*.62,u+w*.62,BEAM-.45,BEAM-.12,.3,-.1,.2);block(f,u-w*.72,u+w*.72,BEAM-.12,BEAM,.32)})
  const column=(x,z,r,y0,y1,turn=0)=>loose(STONE,PLAIN,()=>{k.box(frame(x,z,turn),r*3,r*3,y0,y0+.18);k.cone(x,z,r*1.4,r*1.15,y0+.18,y0+.42,12);k.cone(x,z,r,r*.86,y0+.42,y1-.8,12,{under:false});leaves(x,z,r*.86,y1-.8,.7);k.box(frame(x,z,turn),r*2.9,r*2.9,y1-.14,y1)})
  /** Beam, frieze and cornice along a face; a, b: how far they reach around the corners at its ends, 1 for a right angle. */
  const cornice=(f,a,b)=>loose(STONE,PLAIN,()=>{const e=(y,h,o,l=o)=>block(f,-o*a,f.long+o*b,y,y+h,o,-.1,l);e(BEAM,.2,.1);e(BEAM+.2,.8,.05);e(BEAM+.2,.18,.15);e(BEAM+.38,.1,.24);e(BEAM+.95,.14,.2);e(BEAM+1.09,.16,.62,.5);e(BEAM+1.25,.2,.82,.66)})
  const metal=(f,a,b)=>loose(COPPER,PLAIN,()=>block(f,-.84*a,f.long+.84*b,TOP-.02,TOP+.05,.84))

  const flats=[-73,-61,-46,-27,-9.6,9.6,27,46,61,73],bow=[[-7.4,2.1],...flats.slice(1,-1).map(t=>oval(t)),[7.4,2.1]]
  const cabin=(s)=>drum(0,0,4.35,[[180,2.3],[135,2.3],[90,2.3],[45,2.3],[0,2.3]],30).map(([x,z])=>[41.6+x,-5.3+z]).filter(([u,v])=>{const t=Math.atan2(u-41.6,v+5.3)*57.2958;return t>-37||t<-155}).sort((a,b)=>{const t=([u,v])=>(Math.atan2(u-41.6,v+5.3)*57.2958+360+37.1)%360;return t(a)-t(b)}).map(([u,v])=>[u*s,v])
  const right=[[37.5,2.1],[37.5,-.5],...cabin(1),[40.3,-12.3],[40.3,-22.7],[32.4,-22.7],[32.4,-13.65],[7.4,-13.65],[7.4,-15.7]],R=[...bow,...right,...mirror(right)],ring=R.map(q=>P(...q)),F=ring.map((a,i)=>face(a,ring[(i+1)%ring.length]))
  const near=(u,v)=>{const q=P(u,v);let best,far=1e9;for(const f of F){const t=(q[0]-f.at(0)[0])*f.d[0]+(q[1]-f.at(0)[1])*f.d[1];if(t<0||t>f.long)continue;const d=Math.abs((q[0]-f.at(0)[0])*f.n[0]+(q[1]-f.at(0)[1])*f.n[1]);if(d<far){far=d;best=[f,t]}}return best}
  const turnsOut=i=>{const a=F[(i+F.length-1)%F.length],b=F[i%F.length];const c=a.d[0]*b.d[1]-a.d[1]*b.d[0],e=a.d[0]*b.d[0]+a.d[1]*b.d[1];return Math.max(0,Math.tan(Math.atan2(-c,e)/2))}

  k.using(story(['Garden front','Gartenfront'],['Frederick wanted a house that he could leave straight into the garden, so it has no cellar and only three steps. Between the windows 36 followers of Bacchus carry the beams, carved by Friedrich Christian Glume.','Friedrich wollte aus den Zimmern gleich in den Garten treten, daher fehlt ein Keller, und nur drei Stufen führen hinauf. Zwischen den Fenstern tragen 36 Gestalten aus dem Gefolge des Bacchus das Gebälk, gemeißelt von Friedrich Christian Glume.']),()=>{
    // The wings to both sides: six windows each, with a pair of figures between them.
    both([7.4,2.1],[37.5,2.1],(f,w)=>{
      for(let i=0;i<6;i++){const u=2.8+i*4.5;window(f,w(u));herm(f,w(u-1.5),i);herm(f,w(u+1.5),i+1)}
      const piers=[.6,5.05,9.55,14.05,18.55,23.05,27.6];balustrade(f,w===undefined?0:Math.min(w(0),w(30)),Math.max(w(0),w(30)),TOP+.05,{h:.87,every:4.5,step:.32,pier:2.1,out:.1,ink:'#a39a85'});for(const u of piers)urn(spot(f,w(u),.1,RAIL))
    })
    // The oval hall in the middle.
    for(const [a,b] of [[4,'door'],[2,0],[6,0]]){const f=F[a];window(f,f.long/2,b?{w:2.3,h:5,y:FLOOR+.05,door:true}:{w:1.8,h:4.5,y:11.35})}
    const at=t=>{const q=oval(t),n=[Math.sin(t/57.2958)/7.8,Math.cos(t/57.2958)/6.3],l=Math.hypot(...n),d=[n[1]/l,-n[0]/l];return front([q[0]-d[0],q[1]-d[1]],[q[0]+d[0],q[1]+d[1]])}
    ;[-68,-59,-49,-24.5,-13.5,13.5,24.5,49,59,68].forEach((t,i)=>herm(at(t),1,i))
    // Its attic, dome and windows with their little gods.
    const line=(a,b,y,n=56)=>Array.from({length:n},(_,i)=>{const [x,z]=P(...oval(i*360/n,a,b));return [x,y,z]}),shell=(a,b,ink,kind=PLAIN)=>k.using({ink,kind},()=>a.forEach((p,i)=>{const j=(i+1)%a.length;k.quad(p,a[j],b[j],b[i])}))
    shell(line(7.75,6.25,TOP),line(7.75,6.25,RAIL+.15),'#968d78');shell(line(7.9,6.4,RAIL+.1),line(7.9,6.4,RAIL+.3),DARK);shell(line(7.9,6.4,RAIL+.3),line(7.1,5.7,RAIL+.34),DARK)
    const dome=[[1,0],[.965,.62],[.9,1.3],[.8,2],[.67,2.7],[.53,3.2],[.4,3.6],[.28,3.85]].map(([q,y])=>line(7.2*q,5.8*q,RAIL+.3+y));dome.slice(1).forEach((r,i)=>shell(dome[i],r,COPPER));loose('#5f9a85',PLAIN,()=>{for(let i=0;i<56;i+=2)for(let j=0;j<dome.length-1;j++){const e=q=>[q[0],q[1]+.03,q[2]];k.beam(e(dome[j][i]),e(dome[j+1][i]),.05,.06)}})
    {const y=RAIL+4;shell(line(2.1,1.7,y),line(2.1,1.7,y+.25),DARK);shell(line(2.1,1.7,y+.25),line(1.95,1.55,y+.25),DARK);shell(line(2.15,1.75,y+.85),line(2.15,1.75,y+1.1),DARK);k.using({ink:DARK,kind:PLAIN},()=>k.lid(line(2.15,1.75,0).map(q=>[q[0],q[2]]),y+1.1,[line(1.8,1.4,0).map(q=>[q[0],q[2]])]));loose(DARK,PLAIN,()=>{for(const [x,,z] of line(2,1.6,y,22))k.cone(x,z,.09,.13,y+.2,y+.88,6)});k.using({ink:'#8fb3b4',kind:GLASS},()=>k.lid(line(1.8,1.4,0).map(q=>[q[0],q[2]]),y+.3))}
    const crest=(t)=>{const f=at(t).part(0,2,-.45),y=RAIL+.55,q=[[-.95,0],[.95,0],[.8,.22],[.68,.5],[.66,1],[.86,1.35],[.72,1.55],[.35,1.72],[.18,1.95],[-.18,1.95],[-.35,1.72],[-.72,1.55],[-.86,1.35],[-.66,1],[-.68,.5],[-.8,.22]].map(([a,b])=>[a,y+b]),r=Array.from({length:14},(_,i)=>[Math.cos(i/14*6.2832)*.36,y+.95+Math.sin(i/14*6.2832)*.5])
      k.using({ink:'#6d6555',kind:PLAIN},()=>k.plate(f.frame(1,0),q,[r],.34));loose('#363e45',GLASS,()=>{const o=.0;k.polygon(r.map(([a,b])=>spot(f,1+a,o,b)))});loose(WHITE,PLAIN,()=>{const p=(a,b)=>spot(f,1+a,.03,y+.95+b);k.beam(p(-.36,0),p(.36,0),.04);k.beam(p(0,-.5),p(0,.5),.04);k.beam(p(-.25,-.35),p(.25,.35),.035);k.beam(p(-.25,.35),p(.25,-.35),.035)})
      loose(COPPER,PLAIN,()=>block(f,.35,1.65,y,y+1.55,-.17,-1.6));loose('#6d6555',PLAIN,()=>{for(const s of [-1,1])k.beam(spot(f,1+s*.85,.12,y+.1),spot(f,1+s*.62,.14,y+.75),.22,.18)});figure(...spot(f,1,0,y+1.9),1.05,{ink:'#5d574a',turn:f.turn+90,arm:t>=0})}
    for(const t of [-88,-37,0,37,88])crest(t);for(const t of [-62,-18,18,62]){const [x,z]=P(...oval(t,7.35,5.85));urn([x,RAIL+.3,z],1.6,'#a69c86')}
    // The name of the house, in letters of bronze over the middle door.
    loose('#4a4132',PLAIN,()=>{
      const L={S:[[.9,.85,.5,1],[.5,1,.1,.8],[.1,.8,.9,.25],[.9,.25,.5,0],[.5,0,.1,.15]],A:[[0,0,.5,1],[.5,1,1,0],[.2,.35,.8,.35]],N:[[0,0,0,1],[0,1,1,0],[1,0,1,1]],O:[[.5,0,0,.5],[0,.5,.5,1],[.5,1,1,.5],[1,.5,.5,0]],U:[[0,1,0,.25],[0,.25,.5,0],[.5,0,1,.25],[1,.25,1,1]],C:[[1,.85,.5,1],[.5,1,0,.5],[0,.5,.5,0],[.5,0,1,.15]],I:[[.4,0,.4,1]],',':[[.2,.12,.05,-.2]],'.':[[.1,0,.3,0]]}
      ;[...'SANS, SOUCI.'].forEach((c,i)=>{const t=-13.6+i*2.5;for(const [a,b,d,e] of L[c]||[]){const p=(q,y)=>{const [x,z]=P(...oval(t+q*1.5,8.02,6.52));return [x,BEAM+.47+y*.38,z]};k.beam(p(a,b),p(d,e),.06,.05)}})
    })
  })

  k.using(story(['Court of honour','Ehrenhof'],['Coupled Corinthian columns frame the court, 88 in all. They open to the north on the Ruinenberg, whose reservoir was to feed the fountains.','Gekuppelte korinthische Säulen rahmen den Hof, 88 im Ganzen. Er öffnet sich nach Norden zum Ruinenberg, dessen Becken die Fontänen speisen sollte.']),()=>{
    both([32.4,-13.65],[7.4,-13.65],(f,w)=>{for(let i=0;i<5;i++){window(f,w(2.75+i*4.9));brow(f,w(2.75+i*4.9),16)}for(const c of [.45,5.2,10.1,15,19.9])for(const s of c>1?[-.5,.5]:[0])pilaster(f,w(c+s));pilaster(f,w(24.6));for(const c of [.45,5.2,10.1,15,19.9])urn(spot(f,w(c),0,RAIL+.1));balustrade(f,0,f.long,TOP+.05,{h:.95,every:4.95,step:.32,pier:1.9,out:0,ink:'#a39a85'})})
    both([32.4,-22.7],[32.4,-13.65],(f,w)=>{for(const u of [2.4,6.6]){window(f,w(u));brow(f,w(u),16)}for(const u of [.45,4,5,8.6])pilaster(f,w(u));balustrade(f,0,f.long,TOP+.05,{h:.95,every:4.5,step:.32,pier:1.4,out:0,ink:'#a39a85'})})
    // The middle steps forward with three doors between columns, figures stand above it.
    const f=front([7.4,-15.7],[-7.4,-15.7]),c=f.long/2;for(const u of [-4.3,0,4.3])window(f,c+u,{w:1.95,h:4.9,y:FLOOR+.05,door:true})
    for(const u of [-6.7,-5.8,-2.6,-1.75,1.75,2.6,5.8,6.7]){const [x,z]=f.at(c+u,.55);column(x,z,.36,FLOOR-.1,BEAM,f.turn)}
    loose(STONE,PLAIN,()=>{block(f,-.1,f.long+.1,BEAM,BEAM+.95,1);block(f,-.4,f.long+.4,BEAM+.95,BEAM+1.25,1.4);block(f,-.6,f.long+.6,BEAM+1.25,TOP,1.65);for(let i=0;i<3;i++)block(f,-.5-i*.35,f.long+.5+i*.35,FLOOR-1,FLOOR-.1-i*.16,1.3+i*.38)});loose('#968d78',PLAIN,()=>{block(f,-.1,f.long+.1,TOP,RAIL+.35,.95);block(f,-.25,f.long+.25,RAIL+.35,RAIL+.55,1.1);for(const u of [-5.2,-1.75,1.75,5.2])block(f,c+u-1.5,c+u+1.5,TOP+.25,RAIL+.15,1)});for(const u of [-6.3,-2.3,2.3,6.3])for(const [e,h] of [[-.35,1.75],[.35,1.35]])figure(...spot(f,c+u+e,.6,RAIL+.55),h,{ink:DARK,turn:f.turn+90,arm:e<0});for(const u of [-4.3,0,4.3])brow(f,c+u,FLOOR+5.1)
    // Steps before the doors and the windows, and the gate between the ends of the colonnade.
    loose('#8a8373',ASHLAR,()=>{for(let i=0;i<3;i++){const o=.5+i*.36,y=FLOOR-.03-i*.1;k.solid([[-32.4,-13.6],[32.4,-13.6],[32.4,-13.65-o],[7.4+o+1.2,-13.65-o],[7.4+o+1.2,-16.8-o],[-7.4-o-1.2,-16.8-o],[-7.4-o-1.2,-13.65-o],[-32.4,-13.65-o]].map(q=>P(...q)),9.4,y)}})
    const g=front([6,-54],[-6,-54]),bar=(u,y0,y1,w=.05)=>k.beam(spot(g,u,0,y0),spot(g,u,0,y1),w);loose('#54705c',PLAIN,()=>{for(let i=0;i<=48;i++)bar(i*g.long/48,10.6,12.9,i%12?.045:.2);for(const y of [10.75,11.2,12.45,12.85])k.beam(spot(g,0,0,y),spot(g,g.long,0,y),.07)});loose('#c99d3c',PLAIN,()=>{for(let i=0;i<=48;i++){const [x,,z]=spot(g,i*g.long/48,0,0),big=i%12===0;k.cone(x,z,.02,big?.2:.07,12.9,big?13.4:13.1,6);k.cone(x,z,big?.2:.07,0,big?13.4:13.1,big?14.1:13.45,6)}for(let i=0;i<24;i++)m.arch(g,(i+.5)*g.long/24,12.65,12.65,.12,.045,.05,8,0,360)})
  })

  /* The round cabinets at both ends of the garden front. */
  for(const s of [-1,1]){
    const [cx,cz]=P(41.6*s,-5.3),wall=t=>{const [x,z]=P(s*(41.6+4.35*Math.sin(t/57.2958)),-5.3+4.35*Math.cos(t/57.2958));let best;for(const f of F){const [a,b]=f.at(f.long/2),d=Math.hypot(a-x,b-z);if(!best||d<best[1])best=[f,d]}return best[0]}
    for(const t of [0,90,180]){const f=wall(t),u=f.long/2;window(f,u,{w:1.6});brow(f,u,16)}
    // Between the windows bands of plaster and a hanging piece of instruments, books and flowers.
    for(const t of [45,135]){const f=wall(t),u=f.long/2,p=(a,y,o=.12)=>spot(f,u+a,o,y);loose('#8b7f68',PLAIN,()=>{for(const [a,y,w,h] of [[0,16.2,.3,.45],[-.12,15.7,.34,.5],[.14,15.25,.36,.5],[-.1,14.75,.3,.5],[.12,14.3,.34,.5],[-.08,13.8,.26,.45],[.05,13.4,.16,.4]]){const [x,e,z]=p(a,y);k.cone(x,z,w*.5,w,e-h/2,e,7);k.cone(x,z,w,w*.4,e,e+h/2,7)}k.beam(p(-.45,15.9),p(.4,14.5),.09);k.beam(p(.45,15.5),p(-.4,14.1),.09)})
      for(const [q,h] of [[-.3,1.35],[.3,1.05]]){const [x,z]=f.at(u+q,-.2);figure(x,RAIL+.05,z,h,{ink:'#4f493d',turn:f.turn+90,arm:q<0})}}
    for(const t of [22.5,67.5,112.5,157.5]){const n=[Math.sin(t/57.2958),Math.cos(t/57.2958)],d=[n[1],-n[0]],q=[41.6+n[0]*4.33,-5.3+n[1]*4.33],a=[q[0]-d[0]*.5,q[1]-d[1]*.5],b=[q[0]+d[0]*.5,q[1]+d[1]*.5],f=s>0?front(a,b):front([-b[0],b[1]],[-a[0],a[1]]);loose(WALL,PLAIN,()=>{for(let y=FLOOR+.3;y<BEAM-.5;y+=.62)block(f,.05,.95,y,y+.54,.09,-.3)})}
    // A marble in the corner beside the garden front, putti above it.
    {const [x,z]=P(39.6*s,.55);loose('#d9d4c6',PLAIN,()=>{k.cone(x,z,.42,.36,FLOOR,FLOOR+1.15,14);k.cone(x,z,.5,.5,FLOOR+1.15,FLOOR+1.28,14)});figure(x,FLOOR+1.28,z,1.95,{ink:'#ece8de',turn:s>0?160:195,arm:true});for(const [a,h] of [[36.4,1.35],[37,1.1]]){const [c,d]=P(a*s,1.7);figure(c,RAIL+.1,d,h,{ink:'#4f493d',arm:h>1.2})}}
    k.using({ink:COPPER,kind:PLAIN},()=>{k.cone(cx,cz,4.3,2.6,TOP+.1,TOP+.45,32);k.cone(cx,cz,2.6,.3,TOP+.45,TOP+.65,32)})
  }
  k.using({ink:WALL,kind:PLASTER},()=>k.solid(ring,9.4,TOP-.1,{openings:open,under:false,top:[COPPER,PLAIN]}))
  F.forEach((f,i)=>{const a=turnsOut(i),b=turnsOut(i+1);cornice(f,a,b);metal(f,a,b);loose(STONE,PLAIN,()=>block(f,0,f.long,9.4,FLOOR,.06));const [x,z]=f.at(f.long/2),bowed=i<9,round=[-1,1].some(s=>{const q=P(41.6*s,-5.3);return Math.hypot(x-q[0],z-q[1])<4.7});if(round)loose('#a39a85',PLAIN,()=>block(f,0,f.long,TOP+.05,RAIL,.1,-.25));else if(!bowed&&f.long<11&&f.long>1.9)balustrade(f,0,f.long,TOP+.05,{h:.87,every:3.4,step:.32,pier:1.2,ink:'#a39a85'})})
  // Three steps along the whole garden front.
  loose('#8a8373',ASHLAR,()=>{for(let i=0;i<3;i++){const o=.55+i*.36,y=FLOOR-.02-i*.17,R=4.35+o,a=Math.asin((37.5+o-41.6)/R),end=[[37.5+o,2.1+o],...Array.from({length:15},(_,j)=>{const t=a+(1.6-a)*j/14;return [41.6+R*Math.sin(t),-5.3+R*Math.cos(t)]}),[41.6,-5.3],[37.5,-3]],line=[...mirror(end),...flats.slice(1,-1).map(t=>oval(t,7.8+o,6.3+o)),...end];k.solid(line.map(q=>P(...q)),9,y)}})

  /* Roofs: slate behind the balustrades, copper in the middle. */
  const at=(u,v,y)=>{const [x,z]=P(u,v);return [x,y,z]}
  for(const s of [-1,1]){const q=(...l)=>k.quad(...(s>0?l:l.reverse())),e=u=>u*s
    k.using({ink:SLATES,kind:SLATE},()=>{q(at(e(5),1.6,TOP+.1),at(e(37.2),1.6,TOP+.1),at(e(31.5),-6,22.2),at(e(5),-6,22.2));q(at(e(32.5),-13.2,TOP+.25),at(e(5),-13.2,TOP+.25),at(e(5),-6,22.2),at(e(31.5),-6,22.2));q(at(e(37.2),1.6,TOP+.1),at(e(38.4),-13.2,TOP+.25),at(e(32),-13.2,TOP+.25),at(e(31.5),-6,22.2));q(at(e(40),-22.4,TOP+.1),at(e(36.4),-22.4,19.6),at(e(36.4),-8,19.9),at(e(40),-12,TOP+.1));q(at(e(36.4),-22.4,19.6),at(e(32.7),-22.4,TOP+.1),at(e(32.7),-11,TOP+.1),at(e(36.4),-8,19.9))})
    k.using({ink:COPPER,kind:PLAIN},()=>q(at(e(7),-15.4,TOP+.85),at(0,-15.4,TOP+.95),at(0,-3,21.8),at(e(1.5),-3,21.7)))
    k.using({ink:COPPER,kind:PLAIN},()=>q(at(e(7),-15.4,TOP+.85),at(e(1.5),-3,21.7),at(e(5),-6,22.05),at(e(7),-13.4,TOP+.3)))
    loose(SLATES,PLAIN,()=>k.beam(at(e(5),-6,22.28),at(e(31.5),-6,22.28),.3,.18));loose('#8b826d',PLAIN,()=>{for(const [u,v,y] of [[13,-5,22.1],[20.5,-6,22.2],[27,-5,22.1]]){const [x,z]=P(u*s,v);k.box(frame(x,z,90-3.75),1,.65,y-1,y+.55);k.box(frame(x,z,90-3.75),1.2,.85,y+.5,y+.62)}})}

  /* The colonnade around the court. */
  for(const s of [-1,1]){
    const side=l=>s>0?l:l.map(([u,v])=>[-u,v]),ins=side(INNER).map(q=>P(...q)),out=side(OUTER).map(q=>P(...q)),floor=[...ins,...out.slice().reverse()],walk=(line,t)=>{let l=line.slice(1).map((q,i)=>Math.hypot(q[0]-line[i][0],q[1]-line[i][1])),d=t*l.reduce((a,b)=>a+b);let i=0;while(i<l.length-1&&d>l[i])d-=l[i++];const e=d/l[i];return [line[i][0]+(line[i+1][0]-line[i][0])*e,line[i][1]+(line[i+1][1]-line[i][1])*e]}
    k.using({ink:'#b5ac98',kind:ASHLAR},()=>k.solid(floor,9.3,10.72));k.using({ink:STONE,kind:PLASTER},()=>k.solid(floor,BEAM,TOP-.1));k.using({ink:COPPER,kind:PLAIN},()=>k.lid(floor,TOP+.12))
    for(const [line,o] of [[ins,1],[out,-1]]){
      const other=o>0?out:ins,edge=(s>0)===(o>0)?line.slice().reverse():line
      for(let i=0;i<11;i++)for(const d of [-.0105,.0105]){const t=(i+.42)/10.84+d,a=walk(line,t),b=walk(other,t),l=Math.hypot(b[0]-a[0],b[1]-a[1]),x=a[0]+(b[0]-a[0])/l*.68,z=a[1]+(b[1]-a[1])/l*.68;column(x,z,.34,10.72,BEAM,Math.atan2(b[0]-a[0],a[1]-b[1])*57.2958)}
      const E=edge;for(let i=0;i<E.length-1;i++){const f=face(E[i],E[i+1]);cornice(f,.12,.12);metal(f,.12,.12)}
      for(let i=0;i<11;i++){const t=(i+.42)/10.84,a=walk(line,t),b=walk(line,Math.min(1,(i+1.42)/10.84)),f=(s>0)===(o>0)?face(b,a):face(a,b);if(i<10)balustrade(f,0,f.long,TOP+.05,{h:.87,every:9,step:.34,pier:1.2,out:-.15,ink:'#a39a85'});if(i%2===0||o>0)urn([a[0]+(walk(other,t)[0]-a[0])*.05,RAIL,a[1]+(walk(other,t)[1]-a[1])*.05],1.05)}
    }
    const f=s>0?front([6,-56.6],[5.6,-51.5]):front([-5.6,-51.5],[-6,-56.6]);cornice(f,1,1);balustrade(f,0,f.long,TOP+.05,{h:.87,every:9,step:.34,pier:1.2,out:-.15,ink:'#a39a85'});for(const [e,h] of [[1.2,1.8],[2.5,2.1],[3.6,1.6]])figure(...spot(f,e,-.7,RAIL),h,{ink:DARK,turn:f.turn+90,arm:h>2})
  }

  /* The side wings of 1840: kitchen in the east, rooms for the ladies of the court in the west. */
  k.using(story(['Side wings','Seitenflügel'],['Ludwig Persius built them for Frederick William IV in 1840 and 1842 and followed the old palace. The kitchen lies in the east, in the west lived the ladies of the court.','Ludwig Persius baute sie 1840 bis 1842 für Friedrich Wilhelm IV. und passte sie dem alten Schloss an. Im Osten liegt die Küche, im Westen wohnten die Hofdamen.']),()=>{
    for(const s of [-1,1]){
      const W=[[40.3,-12.4],[76.1,-12.4],[76.1,-22.8],[40.3,-22.8]],r=(s>0?W:mirror(W)).map(q=>P(...q)),E=r.map((a,i)=>face(a,r[(i+1)%4])),holes=[]
      E.forEach(f=>{const n=f.long>20?11:3,e=(f.long-.7)/n,inside=Math.hypot(f.at(f.long/2)[0]-P(40.3*s,-17.6)[0],f.at(f.long/2)[1]-P(40.3*s,-17.6)[1])<1
        cornice(f,+!inside,+!inside);metal(f,+!inside,+!inside);if(inside)return
        for(let i=0;i<n;i++){const u=.35+(i+.5)*e,o=open.length;window(f,u,{w:1.45,h:4.05});holes.push(...open.splice(o))}
        for(let i=0;i<=n;i++)pilaster(f,.35+i*e,.62);balustrade(f,0,f.long,TOP+.05,{h:.87,every:e*2,step:.34,pier:1.1,ink:'#a39a85'});for(let i=0;i<=n;i+=2)urn(spot(f,Math.max(.4,Math.min(f.long-.4,.35+i*e)),-.05,RAIL),1.05);loose(STONE,PLAIN,()=>block(f,0,f.long,9.4,FLOOR,.08))})
      k.solid(r,9.4,TOP-.1,{openings:holes,under:false});hood(r,[[.3,TOP+.1],[5,19.45]],{ink:COPPER,seams:1.6})
    }
  })
}

function garden(k,ground){
  const m=mason(k,{stone:'#d9d5c9',trim:'#c9c1ae',roof:COPPER}),{loose,block,figure,vase,balustrade}=m,stone=(draw,ink='#8f8776')=>k.using({ink,kind:ASHLAR},draw)
  const tree=([x,z],y,h=1.9)=>loose('#33502a',LEAVES,()=>k.cone(x,z,h*.27,0,y,y+h,9))
  k.using(story(['Vineyard terraces','Weinbergterrassen'],['Six curved terraces, begun in 1744 before the palace itself. Vines and figs from Portugal, Italy and France grew in 168 glazed niches, and 132 steps lead up the middle.','Sechs geschwungene Terrassen, 1744 noch vor dem Schloss begonnen. In 168 verglasten Nischen reiften Wein und Feigen aus Portugal, Italien und Frankreich, 132 Stufen führen in der Mitte hinauf.']),()=>{
    for(let t=0;t<6;t++){
      const up=LEVELS[t],low=LEVELS[t+1],y=low+.12
      for(const s of [-1,1]){
        const E=EDGE.map(([u,v])=>P(u*s,v+t*STEP)),B=EDGE.map(([u,v])=>P(u*s,v+t*STEP-(t>4?11.5:t>3?8.8:6.4))),line=s>0?E:E.slice().reverse(),open=[]
        line.slice(1).forEach((b,i)=>{
          const f=face(line[i],b),n=Math.round(f.long/5.7);loose('#b9b09b',PLAIN,()=>block(f,0,f.long,up+.02,up+.2,.14,-.4))
          for(let j=0;j<n;j++){const u=(j+.5)*f.long/n;open.push([f.at(u),y,'rect',2.6,2.55,.9,'dark'])
            loose(GREEN,PLAIN,()=>{block(f,u-1.4,u-1.3,y,y+2.6,.05);block(f,u+1.3,u+1.4,y,y+2.6,.05);block(f,u-1.4,u+1.4,y+2.52,y+2.64,.06);for(const q of [-1,1]){const a=f.at(u+q*(t%2===j%2?1.3:.12),.06),b=t%2===j%2?f.at(u+q*1.75,1.15):f.at(u+q*1.28,.06),g=q>0?face(a,b):face(b,a),l=g.long;for(const [h,w] of [[0,.09],[1.2,.05],[2.3,.09]])k.beam([a[0],y+h+.06,a[1]],[b[0],y+h+.06,b[1]],.05,w);for(let e=0;e<=6;e++){const c=g.at(l*e/6);k.beam([c[0],y,c[1]],[c[0],y+2.4,c[1]],e%6?.03:.08)}}})}
          if(i%2===0||f.long>12)for(let u=f.long/4;u<f.long;u+=f.long/(f.long>12?3:2))tree(f.at(u,-2.6),up)
        })
        k.using({ink:VINE,kind:LEAVES},()=>k.solid([...line,...(s>0?B.slice().reverse():B)],low-1,up+.07,{openings:open,top:['#5d6b43',LEAVES],under:false}))
        for(const [u,v] of [[22,46],[58,52]]){const [x,z]=P(u*s,v+t*STEP);stone(()=>k.cone(x,z,1.05,1.05,low-.3,low+.16,18),'#c9c1ae');loose('#6a553d',PLAIN,()=>k.beam([x,low,z],[x,low+1.5,z],.1));loose('#54783a',LEAVES,()=>{k.cone(x,z,.35,.85,low+1.4,low+1.95,9);k.cone(x,z,.85,.3,low+1.95,low+2.7,9)})}
      }
      // The flight in the middle, wider towards its foot.
      stone(()=>{const n=22,v0=21.6+t*STEP,run=11/n;for(let i=0;i<n;i++){const e=q=>2.2+2.3*Math.max(0,(q/n-.45)/.55)**2,a=e(i),b=e(i+1),v=v0+i*run,h=up-(up-low)*(i+1)/n+.06;k.solid([[-b,v+run],[b,v+run],[a,v],[-a,v]].map(q=>P(...q)),h-1.3,h);for(const s of [-1,1])k.beam((([x,z])=>[x,h+.32,z])(P(s*(a+.12),v)),(([x,z])=>[x,h+.32-(up-low)/n,z])(P(s*(b+.12),v+run)),.3,.75)}})
    }
  })
  /* The trellis pavilions and arbours beside the palace. */
  for(const s of [-1,1]){
    const [x,z]=P(83.4*s,-7.2),y=10.35,bar=(a,b,w=.07)=>k.beam(a,b,w),r=(a,q=1)=>[x+Math.sin(a/57.2958)*3.1*q,z-Math.cos(a/57.2958)*4.6*q]
    loose(GREEN,PLAIN,()=>{for(let i=0;i<16;i++){const a=i*22.5,[p,q]=r(a),[u,v]=r(a+22.5);for(const w of [.28,.72]){const c=[p+(u-p)*w,q+(v-q)*w];bar([c[0],y,c[1]],[c[0],y+3.6,c[1]],.06)}bar([p,y,q],[p,y+3.9,q],.16);if(i%4)for(let h=.5;h<3.6;h+=.5)bar([p,y+h,q],[u,y+h,v],.05);bar([p,y+3.7,q],[u,y+3.7,v],.28);const line=[[1,3.9],[.93,4.9],[.72,5.8],[.42,6.4],[.12,6.7]].map(([e,h])=>{const [c,d]=r(a,e);return [c,y+h,d]}),next=[[1,3.9],[.93,4.9],[.72,5.8],[.42,6.4]].map(([e,h])=>{const [c,d]=r(a+22.5,e);return [c,y+h,d]});line.slice(1).forEach((q,j)=>bar(line[j],q,.09));next.slice(1).forEach((q,j)=>bar(line[j+1],q,.05))}})
    const f=face(P(83.4*s-1,-2.5),P(83.4*s+1,-2.5));loose('#d9a93a',PLAIN,()=>{const p=(a,b)=>{const [c,d]=f.at(1+a,.25);return [c,y+4.6+b,d]};for(let i=0;i<16;i++){const a=i/16*6.2832,l=i%2?1.05:.8;bar(p(Math.cos(a)*.3,Math.sin(a)*.3),p(Math.cos(a)*l,Math.sin(a)*l),.07)}const [c,,d]=p(0,0);k.cone(c,d,.05,.38,y+4.25,y+4.6,12);k.cone(c,d,.38,.05,y+4.6,y+4.95,12);m.finial(x,y+6.6,z,1.1)})
    stone(()=>k.box(frame(x,z),.9,.9,y,y+1.1),'#c9c1ae');figure(x,y+1.1,z,1.5,{ink:s>0?'#4f5a4c':'#e2ddd0',arm:s>0})
    // The arbour: a long vault of laths with leaves.
    loose(GREEN,PLAIN,()=>{for(let u=50.5;u<76;u+=1.6){const q=(v,h)=>{const [a,b]=P(u*s,v);return [a,y+h,b]},l=[[-7.3,0],[-7.3,2.7],[-6.6,3.5],[-5.2,3.95],[-3.8,3.5],[-3.1,2.7],[-3.1,0]];l.slice(1).forEach((c,i)=>bar(q(...l[i]),q(...c),.1))}for(const [v,h] of [[-7.3,1.2],[-7.3,2.7],[-6.6,3.5],[-5.2,3.95],[-3.8,3.5],[-3.1,2.7],[-3.1,1.2]]){const a=P(50.5*s,v),b=P(75.8*s,v);bar([a[0],y+h,a[1]],[b[0],y+h,b[1]],.08)}})
    loose(VINE,LEAVES,()=>{const l=[[-7.3,.3],[-7.3,2.7],[-6.6,3.5],[-5.2,3.95],[-3.8,3.5],[-3.1,2.75]];l.slice(1).forEach((c,i)=>{const a=P(50.5*s,l[i][0]),b=P(75.8*s,l[i][0]),d=P(75.8*s,c[0]),e=P(50.5*s,c[0]),q=[[a[0],y+l[i][1],a[1]],[b[0],y+l[i][1],b[1]],[d[0],y+c[1],d[1]],[e[0],y+c[1],e[1]]];k.quad(...q);k.quad(...[...q].reverse())})})
    for(let i=0;i<7;i++){const [c,d]=P((51+i*4)*s,-1.8);k.using({loose:true},()=>vase(c,y,d,.9,{ink:'#b06b4a',fill:'#54783a'}))}
  }
  /* The great fountain and its twelve marbles. */
  k.using(story(['Great fountain','Große Fontäne'],['The twelve marbles around it show gods and the four elements. Frederick never saw it play: his pumps failed, and only a steam engine of 1842 brought the water.','Die zwölf Marmorfiguren ringsum zeigen Götter und die vier Elemente. Friedrich sah sie nie springen, seine Pumpen versagten. Erst eine Dampfmaschine brachte 1842 das Wasser.']),()=>{
    const [x,z]=P(0,213.7),y=-8.4,r=arc(x,z,20.4,0,360,48);stone(()=>k.band(r,0,k.lengthOf(r),-.9,.1,y-1,y+.42),'#d5cfc0');loose('#4b5f62',WATER,()=>k.lid(arc(x,z,19.5,0,360,48),y+.16));loose('#8f8776',PLAIN,()=>k.cone(x,z,2.2,.5,y,y+.7,12))
    loose('#e8eef0',WATER,()=>{k.cone(x,z,.1,.22,y+.6,y+22,8);k.cone(x,z,.22,.5,y+22,y+29,8);k.cone(x,z,.5,.05,y+29,y+32,8)})
    for(let i=0;i<12;i++){const a=(i+.5)*30/57.2958,d=30.5,p=[x+Math.sin(a)*d,z-Math.cos(a)*d],g=ground(...p);stone(()=>{k.cone(...p,1.35,1.25,g-.4,g+.35,14);k.cone(...p,.75,.65,g+.35,g+1.5,14);k.cone(...p,.85,.85,g+1.5,g+1.66,14)},'#d9d4c6');figure(p[0],g+1.66,p[1],2.3,{ink:'#ece8de',turn:i*30+195,arm:i%3===0});if(i%2===0)figure(p[0]+.5,g+1.66,p[1]+.3,1.2,{ink:'#ece8de',turn:i*30+195});const b=arc(x,z,34,i*30+7,i*30+23,4);loose('#d5cfc0',PLAIN,()=>k.band(b,0,k.lengthOf(b),-.5,0,g-.3,g+.5,{closed:false}))}
    for(const s of [-1,1]){const [a,b]=P(62*s,189),g=ground(a,b);stone(()=>{k.box(frame(a,b),1.9,1.9,g-.4,g+.5);k.box(frame(a,b),1.2,1.2,g+.5,g+2)},'#d9d4c6');k.using({ink:'#c7a79a',kind:PLAIN},()=>k.column(a,b,.36,g+2,g+6.4,{n:14}));figure(a,g+6.4,b,1.3,{ink:'#ece8de',turn:180})}
  })
  // The Picture Gallery in the east: tall windows with marbles between them, a small dome over the middle.
  {const y=ground(170,44)+1,list=[[[128.3,41.3],[142.8,40.3],3],[[143.8,41.2],[148.8,40.9],1],[[149.7,40],[163.5,39.1],3],[[176.6,38.4],[190.8,37.6],3],[[191.8,38.4],[196.8,38.1],1],[[197.7,37.2],[211.8,36.4],3],[[164.5,40.2],[168.2,41],1],[[168.2,41],[172,40.8],1],[[172,40.8],[175.7,39.6],1]]
    for(const [a,b,n] of list){const f=face(a,b),e=f.long/n;m.dress(f,[[y,Array.from({length:n},(_,i)=>(i+.5)*e),{n:1,w:Math.min(2.1,f.long-.8),h:4.9,kind:'round',over:true,ink:STONE}]]);loose(STONE,PLAIN,()=>{block(f,0,f.long,y+6,y+6.35,.3);block(f,0,f.long,y-1.6,y-.5,.12)});if(n>1)for(let i=0;i<=n;i++){const u=Math.max(.6,Math.min(f.long-.6,i*e)),[x,z]=f.at(u,.55);stone(()=>k.box(frame(x,z,f.turn),.8,.8,y-1.6,y),'#d9d4c6');figure(x,y,z,2.1,{ink:'#ece8de',turn:f.turn+90,arm:i%2>0})}}
    const [x,z]=[169.6,33],q=[[4.6,13.6],[4.2,15],[3.2,16.2],[1.8,17],[.8,17.3]];k.using({ink:COPPER,kind:PLAIN},()=>q.slice(1).forEach(([r,h],i)=>k.cone(x,z,q[i][0],r,q[i][1],h,28)));loose(STONE,PLAIN,()=>k.cone(x,z,.9,.8,17.2,18.5,12));loose('#d9a93a',PLAIN,()=>{k.cone(x,z,.9,.2,18.5,19.1,12);k.cone(x,z,.15,.4,19.1,19.6,8);k.cone(x,z,.4,.05,19.6,20.3,8)})}
  // The tomb of the king, where he wished to lie beside his dogs.
  {const [x,z]=P(74.5,8.6);k.using(story(['Grave of Frederick II','Grab Friedrichs II.'],['He wanted to lie here beside his dogs. That wish came true only on 17 August 1991, 205 years after his death.','Hier wollte er neben seinen Hunden liegen. Erst am 17. August 1991 ging der Wunsch in Erfüllung, 205 Jahre nach seinem Tod.']),()=>stone(()=>{for(let i=0;i<4;i++)k.box(frame(...P(74.5+i*1.6,8.6),90),1.9,.9,10.2,10.48)},'#b5ae9f'))}
}
const wide=(i)=>[...mirror(EDGE),...EDGE].map(([u,v])=>[u,v+i*STEP-(i>4?9.5:i>3?6.8:4.3)])
export const castle=surveyed({
  id:'sanssouci',name:['Sanssouci','Schloss Sanssouci'],place:['Germany','Deutschland'],spot:[13.0386,52.4042],zero:40,survey:170,park:60,office:'bb',
  look:{wall:['#dfb35c',PLASTER],trim:'#c9bfaa',chimneys:false,parts:[
    [0,0,{skip:true}],[45,-13,{skip:true}],[-70,-5,{skip:true}],[52,-1,{skip:true}],[-75,7,{skip:true}],
    [170,30,{windows:null,name:['Picture Gallery','Bildergalerie'],text:['Built from 1755 to 1764 by Johann Gottfried Büring for the paintings of the king. It is among the oldest museum buildings that still stand.','1755 bis 1764 von Johann Gottfried Büring für die Gemälde des Königs erbaut. Sie gehört zu den ältesten erhaltenen Museumsbauten.']}]
  ]},
  more,level:[[COURT,10.5],[TERRACE,10.32],...LEVELS.slice(1).map((y,i)=>[[...wide(i),...(i<5?wide(i+1).reverse():[[78.6,170],[-78.6,170]])].map(q=>P(...q)),y])],
  clear:(x,z)=>{const u=(x+11.1)*C-(z-8.4)*S,v=(x+11.1)*S+(z-8.4)*C;return Math.abs(u)<80&&v>-60&&v<232||Math.abs(u)<90&&v>-25&&v<10},
  about:['Plan, heights, terraces and ground come from the official 3D survey of today. Palace, colonnade, terraces and fountain are drawn by hand after photographs and the aerial picture, to about half a metre. The windows of the side wings are estimated. Figures and ornament are simplified. The Picture Gallery is simplified. The inside is not shown.','Grundriss, Höhen, Terrassen und Gelände stammen aus der amtlichen 3D-Vermessung von heute. Schloss, Kolonnade, Terrassen und Fontäne sind von Hand nach Fotografien und dem Luftbild gezeichnet, auf etwa einen halben Meter genau. Die Fenster der Seitenflügel sind geschätzt. Figuren und Schmuck sind vereinfacht. Die Bildergalerie ist vereinfacht. Das Innere fehlt.'],
  stages:[[2025,['Today','Heute'],['The palace above its six terraces, with the side wings of 1840 to 1842.','Das Schloss über seinen sechs Terrassen, mit den Seitenflügeln von 1840 bis 1842.']]],
  home:[[-6,2,60],168,17,190],
  sights:[[['Garden front','Gartenfront'],[-9,14,14],172,8,46],[['Oval hall','Ovaler Saal'],[-10.5,16,12],180,10,28],[['Court of honour','Ehrenhof'],[-13,13,-18],4,16,75],[['Colonnade','Kolonnade'],[16,14,-30],290,8,34],[['Terraces','Terrassen'],[-4,2,90],155,20,150],[['Great fountain','Große Fontäne'],[2,-2,205],185,14,90],[['From above','Von oben'],[-8,0,60],180,50,330]],
  story:[['Frederick II sketched the house himself, and Georg Wenzeslaus von Knobelsdorff built it from 1745 to 1747. The king wanted one storey, close to the garden, for the summer. He lived in the east half, his guests in the west.','Friedrich II. skizzierte das Haus selbst, Georg Wenzeslaus von Knobelsdorff baute es von 1745 bis 1747. Der König wollte für den Sommer ein einziges Geschoss, nah am Garten. Er wohnte in der Osthälfte, seine Gäste in der Westhälfte.'],
    ['Voltaire stayed in Potsdam from 1750 to 1753 and dined here. Frederick died in his armchair in the palace on 17 August 1786. Park and palaces have been on the World Heritage list since 1990.','Voltaire lebte 1750 bis 1753 in Potsdam und speiste hier. Friedrich starb am 17. August 1786 im Sessel in diesem Schloss. Seit 1990 stehen Park und Schlösser auf der Liste des Welterbes.']],
  sources:[['Prussian Palaces and Gardens Foundation','https://www.spsg.de/schloesser-gaerten/objekt/schloss-sanssouci/']]
})
