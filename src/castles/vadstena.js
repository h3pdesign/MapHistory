import {BRICK,grow,IRON,LEAVES,PAVING,PLAIN,PLASTER,RUBBLE,TILES,WOOD,within} from './kit.js'
import {face,mason,side} from './facade.js'
import {nordic} from './nordic.js'
import {props} from './props.js'
import {renaissance} from './renaissance.js'
import {drawTown,townOf} from './town.js'
import around from './towns/vadstena.js'

// Vadstena. Outlines from OpenStreetMap, turned into the axes of the castle: s along the main building to the north-east, q from the lake front to the
// south-east, both in metres from the middle of the four round towers. Heights fitted to photographs from the north-west and the south with these corners.
// Level 0 is the water of the moat, which is open to Lake Vättern.
const SEA=0,YARD=1.8,EAVES=28,RIDGE=36.7,TOP=37,CREST=8.6
const P=(s,q)=>[s*.867+q*.498,-s*.498+q*.867],SQ=(x,z)=>[x*.867-z*.498,x*.498+z*.867]
const fort=[[59,-54],[65,-59],[70,-59],[77,-56],[79,-49],[76,-41],[69,-38],[68,40],[74,45],[76,51],[71,60],[65,62],[60,61],[55,58],[53,52],[-55,52],[-59,58],[-66,60],[-74,56],[-77,48],[-76,44],[-71,40],[-71,-35],[-75,-39],[-78,-46],[-74,-55],[-70,-57],[-64,-57],[-55,-50],[57,-50]]
const moat=[[-107,-55],[-106,-5],[-101,-5],[-100,26],[-104,27],[-102,58],[-95,73],[-88,80],[-72,86],[35,85],[61,87],[86,81],[93,74],[99,63],[108,-89],[100,-95],[2,-89],[-77,-81],[-82,-87],[-88,-185],[-81,-185],[-87,-230],[-118,-175]]
const court=[[-38,15],[-35,19],[33,19],[37,15],[37,-27],[-38,-27]],BAYS=[14,19.3,24.6,30,36.5,41,45,49.2],TOWERS=[[-67.6,-47.6,10.6,285],[68.4,-50.3,10.9,15],[-65.7,48,11,195],[64.9,49.9,11,105]]
const town=townOf(around)
export function land(x,z,natural){
  const [s,q]=SQ(x,z)
  if(within(fort,s,q))return within(court,s,q)||Math.abs(s)<6&&q<0?YARD-.05:-.6
  if(within(moat,s,q))return SEA-2.2
  const d=Math.hypot(x,z);if(d<230)return town.dry(x,z)||d<130?1.35:SEA-2
  return town.dry(x,z)||natural>SEA+2.5?Math.max(natural,SEA+1.1):SEA-2
}
const GREY='#a3988b',FIELD='#94867b',LIGHT='#c2b9a8',FRAME='#cfc7b6',COPPER='#7f9a8f',BROWN='#6b625c',SHEET='#6f7f78',RED='#7d3429',GRASS='#7a8a4a',SEDUM='#83684c',WHITE='#ece8dd',LEAD='#4a4f50'

export function build(k,ground){
  const m=mason(k,{stone:LIGHT,trim:FRAME,roof:SHEET,metal:'#3a4340'}),{rows,ledge,block,arch,loose,saddle,pilaster,figure}=m,n=nordic(k,m,{brick:GREY,pale:LIGHT,copper:COPPER,tile:'#a65e45',gold:'#c9a44a'}),{person,banner,boat,tree}=props(k,ground)
  const {scrolled}=renaissance(k,m,n,{stone:LIGHT,brick:GREY,roof:COPPER,turn:0}),story=(name,text,draw)=>k.using({item:{name,text}},draw),low=draw=>k.using({ink:FIELD,kind:RUBBLE},draw),high=draw=>k.using({ink:GREY,kind:BRICK},draw)
  const F=(a,b)=>face(P(...a),P(...b)),V=(s,q,y)=>{const [x,z]=P(s,q);return [x,y,z]},ring=l=>l.map(p=>P(...p))
  const up=(ink,kind,...q)=>k.using({ink,kind},()=>{const [a,b,c]=q,y=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);k.polygon(y>0?q:[...q].reverse())})
  /* ---- Windows ---- */
  const none={n:1,kind:'rect',over:false,sill:false,rim:0},tall={...none,w:1.75,h:3.7,frame:[FRAME,.28],bars:[2,3,LEAD],deep:.4},cross={...none,w:1.35,h:2.2,frame:[FRAME,.22],bars:[2,2,FRAME],deep:.4},hole={...none,w:.8,h:.75,back:'dark',deep:.8},cellar={...none,w:1.1,h:.9,kind:'round',back:'dark',deep:.8,frame:undefined},door=(o={})=>({...none,w:1.7,h:3,kind:'round',back:'door',deep:.6,...o})
  /* Flat triangle over a window of the state rooms. */
  const cap=(f,u,y,w=2.7)=>loose(LIGHT,PLAIN,()=>{block(f,u-w/2,u+w/2,y,y+.16,.24);k.beam(n.at(f,u-w/2,y+.18,.12),n.at(f,u,y+.75,.12),.2);k.beam(n.at(f,u+w/2,y+.18,.12),n.at(f,u,y+.75,.12),.2)})
  const pipe=(f,u,y0,y1)=>loose('#33383a',IRON,()=>{const [x,z]=f.at(u,.16);k.cone(x,z,.1,.1,y0,y1,6);k.cone(x,z,.11,.24,y1-.4,y1,6)})
  /* Field stones of many colours in the lower walls: clear are openings [u, y, half width, height]. */
  const stones=(f,c,u0,u1,y0,y1,clear=[],out=.03)=>{for(let i=0;i<c;i++){const u=u0+k.roll()*(u1-u0),y=y0+(y1-y0)*k.roll()**1.25,a=.2+k.roll()*.3,b=a*(.6+k.roll()*.35),t=k.roll()*6;if(clear.some(([v,w,h,g])=>Math.abs(u-v)<h+a+.1&&y+b>w-.1&&y-b<w+g+.1))continue
    loose(['#7d5f52','#8d8a85','#6b6a68','#a08c7c','#93705f','#b0a597','#5f5b58'][Math.floor(k.roll()*7)],PLAIN,()=>n.sheet(f,Array.from({length:7},(_,j)=>{const e=t+j*.8976+k.roll()*.35,h=.8+k.roll()*.25;return [u+Math.cos(e)*a*h,y+Math.sin(e)*b*h]}),out+.02*k.roll()))}}
  const north=F([53,-50.8],[-53,-50.8]),south=F([-53,-27],[53,-27]),west=F([-53,-50.8],[-53,-27]),east=F([53,-27],[53,-50.8]),W=9.6

  /* ---- Main building ---- */
  story(['Main building','Hauptgebäude'],['From 1555 the fortress was turned into a palace. The main building rises straight from the moat with two storeys of tall windows for the state rooms, the upper one added later.','Ab 1555 wurde die Festung zum Schloss umgebaut. Das Hauptgebäude steigt direkt aus dem Wassergraben auf, mit zwei Geschossen hoher Fenster für die Prunkräume, das obere später hinzugefügt.'],()=>{
    for(const t of [-1,1]){
      const a=t<0?[-53,-50.8]:[W,-50.8],b=t<0?[-W,-27]:[53,-27],r=ring([[a[0],b[1]],[b[0],b[1]],[b[0],a[1]],[a[0],a[1]]]),fn=F([b[0],-50.8],[a[0],-50.8]),fs=F([a[0],-27],[b[0],-27]),g=t<0?west:east
      const n1=BAYS.map(s=>b[0]-t*s),s1=BAYS.filter(s=>s<22||s>38).map(s=>t*s-a[0]),gu=t<0?[16.4,20.6]:[3.2,7.4]
      low(()=>k.solid(r,-2,9.8,{under:false,openings:[...rows(fn,[[6.2,n1,cross],[2.4,n1.filter((_,i)=>i%2===0),cellar]]),...rows(fs,[[5.4,s1,cross],[YARD+.05,[t*22-a[0]],door()]]),...rows(g,[[6.2,[gu[0]],cross]])]}))
      high(()=>k.solid(r,9.8,EAVES,{under:false,openings:[...rows(fn,[[12.8,n1,tall],[20.3,n1,tall]]),...rows(fs,[[12.8,s1,tall],[20.3,s1,tall]]),...rows(g,[[12.8,gu,tall],[20.3,gu,tall]])]}))
      for(const [f,l] of [[fn,n1],[fs,s1],[g,gu]])for(const u of l)cap(f,u,24.4);for(const f of [fn,fs,g])loose(LIGHT,PLAIN,()=>{ledge(f,0,f.long,EAVES-.45,.45,.3)})
      for(const s of [33.3,11])pipe(fn,b[0]-t*s,.5,EAVES);for(const s of [22,38.6,51.6])pipe(fs,t*s-a[0],YARD,EAVES)
      const at=(l,y,w,h)=>l.map(u=>[u,y,w,h]);stones(fn,760,.6,fn.long-.6,.2,10.4,[...at(n1,6.2,.9,2.4),...at(n1,2.4,.6,.9)]);stones(fs,220,.6,fs.long-.6,YARD+.2,9.8,[...at(s1,5.4,.9,2.4),[t*22-a[0],YARD,1,3.2]])
      // Corner stones.
      loose(LIGHT,PLAIN,()=>{for(let y=1,i=0;y<27;y+=1.1,i++){const w=i%2?1.1:.7,o=1.8-w;const q=t<0?fn.long:0,d=t<0?-1:1;block(fn,Math.min(q,q+d*w),Math.max(q,q+d*w),y,y+.6,.05);const p=t<0?0:g.long,e=t<0?1:-1;block(g,Math.min(p,p+e*o),Math.max(p,p+e*o),y,y+.6,.05)}})
    }
  })
  story(['Roofs','Dächer'],['Sheet metal and copper cover the steep roofs.','Blech und Kupfer decken die steilen Dächer.'],()=>{
    for(const t of [-1,1])for(const [q,o] of [[-50.8,-1],[-27,1]]){
      const e=q+o*.5,y=EAVES-.1,s0=t*W*.9,s1=t*52.6;up(SHEET,PLAIN,V(s0,e,y),V(s1,e,y),V(s1,-38.9,RIDGE),V(s0,-38.9,RIDGE))
      loose('#5d6b65',PLAIN,()=>{for(let i=0;i<=34;i++){const s=s0+(s1-s0)*i/34;k.beam(V(s,e,y+.03),V(s,-38.9,RIDGE+.03),.06,.09)}k.beam(V(s0,e,y),V(s1,e,y),.22,.2);if(o>0)k.beam(V(s0,-38.9,RIDGE),V(s1,-38.9,RIDGE),.34,.2)})
      if(o>0)for(const s of [t*20,t*45]){const f=F([s-1.1,-29.6],[s+1.1,-29.6]);k.using({ink:GREY,kind:PLASTER},()=>k.solid([f.at(0),f.at(2.2),f.at(2.2,-3),f.at(0,-3)],28,31.4,{under:false}));loose('#26292a',PLAIN,()=>n.sheet(f,[[.6,29.7],[1.6,29.7],[1.6,31],[.6,31]],.03));k.using({ink:SHEET,kind:PLAIN},()=>k.roof(n.inwards(f,1.1,-1.8),4,2.2,31.4,1.2,{over:.2,gable:{ink:GREY,kind:PLASTER}}))}
    }
  })
  story(['Gables','Giebel'],['The two end gables are divided by pilasters and niches with statues, with scrolls and figures along the edges.','Die beiden Giebel an den Enden sind durch Pilaster und Nischen mit Statuen gegliedert, mit Voluten und Figuren an den Kanten.'],()=>{
    for(const [f,d] of [[west,240],[east,60]]){
      const c=f.long/2,a=c,q=t=>EAVES+t*11.6;loose(LIGHT,PLAIN,()=>block(f,-.25,f.long+.25,EAVES-.1,EAVES+.3,.4,-.7))
      scrolled(f,c,[[a,q(.02)],[a,q(.05)],[a*.93,q(.08)],[a*.84,q(.17)],[a*.73,q(.25)],[a*.66,q(.33)],[a*.65,q(.4)],[a*.62,q(.42)],[a*.5,q(.46)],[a*.4,q(.54)],[a*.34,q(.62)],[a*.33,q(.7)],[a*.31,q(.72)],[a*.22,q(.77)],[a*.2,q(.86)],[a*.13,q(.95)]],{thick:.8,ink:LIGHT,curls:[[a*.9,q(.09),.62],[a*.55,q(.46),.55],[a*.27,q(.75),.42]],spikes:[],belts:[[q(.03),a],[q(.41),a*.66],[q(.71),a*.34]],cap:.24,tip:.7,over:.12})
      loose(LIGHT,PLAIN,()=>{for(const u of [-.7,-.42,-.14,.14,.42,.7])block(f,c+a*u-.2,c+a*u+.2,q(.04),q(Math.abs(u)>.6?.24:.4),.16);for(const u of [-.42,-.14,.14,.42])block(f,c+a*u*.7-.17,c+a*u*.7+.17,q(.43),q(Math.abs(u)>.3?.55:.7),.15);arch(f,c,q(.86),q(.86),a*.13,.2,.16,9);for(let i=-3;i<=3;i++)block(f,c+i*1.5-.35,c+i*1.5+.35,q(.27),q(.3),.08)})
      for(const [u,y,h] of [[-.28,.06,3],[.28,.06,3],[0,.45,2.8]]){loose('#4c4740',PLAIN,()=>n.sheet(f,[[c+a*u-.55,q(y)],[c+a*u+.55,q(y)],[c+a*u+.55,q(y)+h-.55],...Array.from({length:7},(_,i)=>[c+a*u+Math.cos(i/6*Math.PI)*.55,q(y)+h-.55+Math.sin(i/6*Math.PI)*.55]),[c+a*u-.55,q(y)+h-.55]],.03));const [x,z]=f.at(c+a*u,.12);figure(x,q(y)+.1,z,h*.72,{ink:LIGHT,turn:d})}
      for(const [u,y] of [[-.97,.08],[.97,.08],[-.63,.43],[.63,.43],[0,1]]){const [x,z]=f.at(c+a*u,-.4);loose(LIGHT,PLAIN,()=>k.cone(x,z,.4,.3,q(y)-.15,q(y)+.35,8));figure(x,q(y)+.3,z,1.8,{ink:'#8d8375',turn:d})}
    }
  })
  /* Bell roof over a rectangle: half sizes along s and q for each height. */
  const bell=(s,q,list,ink,seams)=>{for(let i=0;i<list.length-1;i++){const [a,b,y]=list[i],[c,d,w]=list[i+1];for(const [sa,qa,sb,qb] of [[-1,1,1,1],[1,1,1,-1],[1,-1,-1,-1],[-1,-1,-1,1]]){
    const A=V(s+sa*a,q+qa*b,y),B=V(s+sb*a,q+qb*b,y),C=V(s+sb*c,q+qb*d,w),D=V(s+sa*c,q+qa*d,w);k.using({ink,kind:PLAIN},()=>k.quad(A,B,C,D));loose('#4f4945',PLAIN,()=>{for(let j=0;j<=seams;j++){const t=j/seams,m=(p,r)=>p.map((v,h)=>v+(r[h]-v)*t+(h===1?.03:0));k.beam(m(A,B),m(D,C),.05,.08)}if(!i)k.beam(A,B,.2,.2)})}}}
  const ball=(r,y)=>[[r*.35,y-r],[r*.85,y-r*.5],[r,y],[r*.85,y+r*.5],[r*.3,y+r]],TURN=30
  story(['Central tower','Mittelturm'],['The broad tower above the gate holds the castle chapel behind the pointed windows and the round one.','Der breite Turm über dem Tor birgt hinter den Spitzbogenfenstern und dem Rundfenster die Schlosskapelle.'],()=>{
    const w=W+.05,o=.22,r=ring([[-w,-27+o],[w,-27+o],[w,-50.8-o],[-w,-50.8-o]]),fn=F([w,-50.8-o],[-w,-50.8-o]),fs=F([-w,-27+o],[w,-27+o]),c=w,three=[c-6.6,c,c+6.6]
    const point={...none,w:2.5,h:6.1,kind:'pointed',frame:undefined,bars:[3,7,LIGHT],deep:.7},gate={...none,w:3,h:4.6,kind:'round',back:'dark',deep:5}
    low(()=>k.solid(r,-2,9.8,{under:false,openings:[...rows(fn,[[1.75,[c],gate],[6.6,[c-7.4,c+7.4],hole],[9-.5,[c-5.9,c+5.9],hole]]),...rows(fs,[[YARD,[c],{...gate,h:4.2}],[5.6,[c-6.6,c+6.6],cross]])]}))
    high(()=>k.solid(r,9.8,TOP,{under:false,openings:[...rows(fn,[[12.6,three,{...tall,w:2,h:3.6}],[20.4,[c-3.6,c+3.6],point],[28.6,[c],{...none,w:3,h:3,kind:'round',over:false,back:'pane',deep:.6}]]),...rows(fs,[[12.6,three,{...tall,w:2,h:3.6}],[20.4,[c-3.6,c+3.6],point],[28.6,[c],{...none,w:3,h:3,kind:'round',back:'pane',deep:.6}]])]}))
    stones(fn,230,.5,2*c-.5,.2,9.8,[[c,0,6,12],[c-7.4,6.6,.5,.8],[c+7.4,6.6,.5,.8]])
    for(const f of [fn,fs]){
      loose(LIGHT,PLAIN,()=>{ledge(f,0,f.long,TOP-.5,.5,.35);for(const s of [-3.6,3.6]){const u=c+s,h=20.4+6.1-2.17;block(f,u-1.6,u+1.6,20,20.4,.3);for(const e of [-1,1]){block(f,u+e*1.42-.17,u+e*1.42+.17,20.4,h,.12);for(let i=0;i<6;i++){const p=t=>[u+e*(1.42-1.42*Math.sin(t)*1.0),h+2.5*Math.sin(t*1)],a=p(i/6*1.5708),b=p((i+1)/6*1.5708);k.beam(n.at(f,a[0],a[1],.06),n.at(f,b[0],b[1],.06),.3,.3)}}}
        // Wheel with tracery.
        for(let i=0;i<20;i++){const a=i*.31416,b=a+.31416,p=(t,q)=>n.at(f,c+Math.cos(t)*q,30.1+Math.sin(t)*q,.08);k.beam(p(a,1.62),p(b,1.62),.34,.3);if(i%2===0)k.beam(p(a,.45),p(a,1.5),.12);k.beam(p(a,.5),p(b,.5),.12);k.beam(p(a,1.05),p(b,1.05),.1)}})
      // Panes of the round window fill the square opening behind the wheel.
      k.using({ink:GREY,kind:BRICK,loose:true},()=>{for(const [x,y] of [[-1,-1],[1,-1]])n.sheet(f,[[c+x*1.52,30.1+y*1.52],[c+x*1.52,30.1],...Array.from({length:5},(_,i)=>{const t=i/4*1.5708;return [c+x*1.5*Math.cos(t),30.1+y*1.5*Math.sin(t)]})],.02)})
    }
    bell(0,-38.9,[[w+.6,12.9,TOP],[w+.2,12.5,TOP+.5],[w-.5,11.6,TOP+1.6],[w-2.2,9.2,TOP+3.1],[w-4,6.8,TOP+3.9],[4.7,5,TOP+5.1],[4,4,TOP+7]],BROWN,14)
    const [x,z]=P(0,-38.9);n.turned(x,z,[[4.4,TOP+6.8],[4,TOP+7.6],[3.95,TOP+14.4],[4.5,TOP+14.9],[4.6,TOP+15.4]],{n:8,ink:BROWN,turn:TURN+22.5})
    loose('#4a4440',PLAIN,()=>{for(let i=0;i<8;i++){const f=side(x,z,3.95*Math.cos(.3927),i*45+60,2.4);block(f,.95,1.45,TOP+9.4,TOP+11.2,.05);for(const u of [-.35,.75,1.65])block(f,u-.04,u+.04,TOP+7.8,TOP+14.4,.05)}})
    n.turned(x,z,[[4.65,TOP+15.4],[4.4,TOP+15.9],[3.9,TOP+17],[2.9,TOP+18],[1.9,TOP+18.5]],{n:16,ink:COPPER,turn:TURN});loose(COPPER,PLAIN,()=>{k.cone(x,z,1.95,1.95,TOP+18.4,TOP+18.9,12);for(let i=0;i<8;i++){const [a,b]=side(x,z,1.55,i*45,.4).at(.2,-.12);k.cone(a,b,.17,.17,TOP+18.9,TOP+21,7)}k.cone(x,z,1.8,2.05,TOP+21,TOP+21.4,16,{under:true})})
    n.turned(x,z,[[2.1,TOP+21.4],[1.7,TOP+22],[1,TOP+22.5],[.8,TOP+23.4],[.42,TOP+25],[.15,TOP+27.4]],{n:12,ink:COPPER});n.turned(x,z,ball(.4,TOP+27.8),{n:10,ink:COPPER});n.vane(x,z,TOP+28.1,3.8)
  })
  story(['Gate','Tor'],['Two round bastions with pointed caps flank the gate of columns and the relief with the arms above it.','Zwei runde Vorlagen mit spitzen Kappen flankieren das Säulentor mit dem Wappenrelief darüber.'],()=>{
    const f=F([W+.05,-51.02],[-W-.05,-51.02]),c=f.long/2
    for(const s of [-1,1]){const [x,z]=f.at(c+s*4.1,.1);k.using({ink:LIGHT,kind:BRICK},()=>k.cone(x,z,1.75,1.55,-2,9.2,18));n.turned(x,z,[[1.6,9.2],[1.45,10],[.95,11],[.4,11.7],[.2,11.9]],{n:18,ink:LIGHT,kind:PLAIN});n.turned(x,z,ball(.28,12.1),{n:10,ink:LIGHT,kind:PLAIN})}
    loose(LIGHT,PLAIN,()=>{arch(f,c,1.75,4.85,1.5,.4,.14,13);for(const s of [-1,1]){block(f,c+s*2.12-.38,c+s*2.12+.38,1.6,3,.85);k.column(...f.at(c+s*2.12,.5),.25,3,6.5,{n:12});block(f,c+s*2.12-.34,c+s*2.12+.34,6.5,7.4,.8)}block(f,c-2.6,c+2.6,7.4,7.7,.95);block(f,c-1.74,c+1.74,6.5,7.4,.3);block(f,c-1.8,c+1.8,7.7,9.8,.14);block(f,c-2,c+2,9.8,10,.3)
      for(const s of [-1,1]){n.sheet(f,Array.from({length:10},(_,i)=>[c+s*1.45+Math.cos(i*.6283)*.3,6.1+Math.sin(i*.6283)*.3]),.2)}})
    // Two lions with a shield.
    loose('#ada392',PLAIN,()=>{n.sheet(f,[[c-.4,9.2],[c-.35,8.5],[c,8.1],[c+.35,8.5],[c+.4,9.2]],.28);for(const s of [-1,1]){const p=(u,y)=>n.at(f,c+s*u,y,.2);k.beam(p(.65,8.9),p(1.25,8.5),.34,.2);k.beam(p(.6,9.05),p(.75,9.35),.34,.2);k.beam(p(1.2,8.5),p(1.35,8),.18);k.beam(p(1.05,8.5),p(.95,8),.18);k.beam(p(.7,8.8),p(.45,8.95),.14);k.beam(p(1.3,8.6),p(1.5,9.2),.1)}})
    // Causeway of cobbles and slabs with posts of granite.
    const d=F([0,-51],[0,-90.5]);low(()=>k.solid([d.at(0,3.9),d.at(d.long,3.9),d.at(d.long,-3.9),d.at(0,-3.9)],-2.4,1.62,{under:false}));k.using({ink:'#98938a',kind:PAVING,loose:true},()=>k.quad(n.at(d,0,1.66,3.3),n.at(d,d.long,1.66,3.3),n.at(d,d.long,1.66,-3.3),n.at(d,0,1.66,-3.3)))
    loose('#c4bfb4',PLAIN,()=>{for(const o of [-1.15,0,1.15])for(let u=0;u<d.long;u+=1.6)k.quad(n.at(d,u,1.7,o+.3),n.at(d,u+1.52,1.7,o+.3),n.at(d,u+1.52,1.7,o-.3),n.at(d,u,1.7,o-.3))});loose('#a8a196',PLAIN,()=>{for(let u=.8;u<d.long;u+=3.4)for(const o of [-3.6,3.6]){const [x,z]=d.at(u,o);k.cone(x,z,.24,.21,1.6,2.75,8);k.cone(x,z,.3,.26,2.75,2.95,8)}})
    loose('#33383a',IRON,()=>{for(let u=.8;u+3.4<d.long;u+=3.4)for(const o of [-3.6,3.6])for(const y of [2.1,2.6])k.beam(n.at(d,u,y,o),n.at(d,u+3.4,y,o),.045)})
  })
  story(['Stair towers','Treppentürme'],['Two square towers with bell-shaped roofs stand in the corners of the court and hold the stairs.','Zwei quadratische Türme mit glockenförmigen Dächern stehen in den Ecken des Hofs und bergen die Treppen.'],()=>{
    for(const t of [-1,1]){
      const s=t*31.15,h=5.35,q0=-22.3,q1=-31,r=ring([[s-h,q0],[s+h,q0],[s+h,q1],[s-h,q1]]),fs=F([s-h,q0],[s+h,q0]),fw=F([s-h,q1],[s-h,q0]),fe=F([s+h,q0],[s+h,q1]),w={...cross,w:1.4,h:2.1,bars:[2,2,LEAD]}
      low(()=>k.solid(r,-1,8.4,{under:false,openings:[...rows(fs,[[YARD+.05,[h],door({w:1.9,h:3.4})]])]}));high(()=>k.solid(r,8.4,28.4,{under:false,openings:[...rows(fs,[[24.6,[h-1.7,h+1.7],w],[17.6,[h+1.6],{...w,h:1.7}],[11,[h-1.6],{...w,h:1.7}]]),...rows(fw,[[24.6,[5],{...w,w:1}],[16.4,[5],{...w,w:1,h:1.5}]]),...rows(fe,[[24.6,[4.6],{...w,w:1}],[16.4,[4.6],{...w,w:1,h:1.5}]])]}))
      loose(LIGHT,PLAIN,()=>{for(const f of [fs,fw,fe])ledge(f,0,f.long,27.95,.45,.3);const c=h;for(const e of [-1,1])pilaster(fs,c+e*1.35,YARD,5.2,{w:.4,ink:LIGHT});block(fs,c-1.9,c+1.9,5.2,5.6,.4);k.beam(n.at(fs,c-1.8,5.7,.2),n.at(fs,c,6.6,.2),.22);k.beam(n.at(fs,c+1.8,5.7,.2),n.at(fs,c,6.6,.2),.22)})
      const c=(q0+q1)/2;bell(s,c,[[h+.5,4.85,28.4],[h+.2,4.6,28.8],[h-.4,4.1,30.2],[h-1.7,3.3,32.2],[h-2.7,2.6,33],[2.3,2.3,34.6]],BROWN,8);const [x,z]=P(s,c),ink=t<0?BROWN:'#66756c'
      n.turned(x,z,[[2.5,34.4],[2.2,34.9],[2.15,38.8],[2.6,39.2],[2.65,39.5]],{n:8,ink:BROWN,turn:TURN+22.5});for(let i=0;i<8;i++){const f=side(x,z,2.15*Math.cos(.3927),i*45+60,1.6);loose('#2c2a28',PLAIN,()=>n.sheet(f,[[.5,35.5],[1.1,35.5],[1.1,37.6],[.8,38],[.5,37.6]],.05))}
      n.turned(x,z,[[2.7,39.5],[2.35,40.2],[1.7,41.4],[.8,42.2],[.6,43],[.9,43.6],[.95,44.2],[.6,45],[.25,45.6],[.1,47.2]],{n:12,ink,turn:TURN});n.vane(x,z,47,3.4)
    }
  })

  /* ---- Round towers ---- */
  const gun={...none,w:1.5,h:2.4,back:'dark',deep:.9,frame:[FRAME,.4]},port={...none,w:1.2,h:1,back:'dark',deep:.9,frame:[FRAME,.35]},slit={...none,w:.7,h:.6,back:'dark',deep:.6}
  story(['Round towers','Rundtürme'],['Gustav Vasa began the castle in 1545 as a fortress. The four round towers at the corners were built for guns.','Gustav Wasa begann das Schloss 1545 als Festung. Die vier runden Türme an den Ecken waren für Geschütze gebaut.'],()=>{
    for(const [s,q,r,b] of TOWERS){
      const [x,z]=P(s,q);low(()=>n.round(x,z,r,-2,14.2,[-108,-72,-36,0,36,72,108].map((a,i)=>[(b+a+360)%360,i%2?[[7.6,gun],[.7,{...port,h:.8,kind:'round'}]]:[[4,port],[10.8,port]]]),{n:42}))
      for(let i=0;i<560;i++){const a=k.roll()*360,d=((a-b+540)%360)-180,j=Math.round(d/36),near=Math.abs(d-j*36)*r/57.3;if(Math.abs(d)>125)continue;if(near<1.9&&Math.abs(j)<4){stones(side(x,z,r,a,1),1,.5,.5,.2,13.6,(Math.abs(j)%2===0?[[7.6,2.4],[.7,.8]]:[[4,1],[10.8,1]]).map(([y,h])=>[.5,y-.4,2,h+.8]),.05)}else stones(side(x,z,r,a,1),1,.5,.5,.2,13.6,[],.05)}
      loose(COPPER,PLAIN,()=>{k.cone(x,z,r+.3,r+.3,14.15,14.35,44);k.cone(x,z,r+.3,8.4,14.35,15.2,44)})
      k.using({ink:LIGHT,kind:BRICK},()=>n.round(x,z,8.4,14.4,17.7,[0,45,90,135,180,225,270,315].map(a=>[(a+b)%360,[[15.7,slit]]]),{n:40}));loose('#3b3532',PLAIN,()=>k.cone(x,z,8.45,8.9,17.4,17.9,40,{under:true}))
      n.turned(x,z,[[9.1,17.8],[9.05,18.5],[8.85,20],[8.2,22],[7,23.9],[5.2,25.6],[2.9,26.8],[1,27.3],[.75,27.8],[.7,28.4],[.35,28.8]],{n:36,ink:COPPER,seams:28});loose('#4f5a55',IRON,()=>k.cone(x,z,.16,.06,28.7,34,6));n.turned(x,z,ball(.3,33.2),{n:8,ink:'#4f5a55'});n.vane(x,z,33.6,2)
    }
    // Low links between the gables and the towers.
    for(const t of [-1,1]){const a=t*53,b=t*59.5,f=t<0?F([b,-38.6],[a,-38.6]):F([a,-38.6],[b,-38.6]);high(()=>k.solid(t<0?ring([[b,-38.6],[a,-38.6],[a,-50],[b,-50]]):ring([[a,-38.6],[b,-38.6],[b,-50],[a,-50]]),-2,14,{under:false,openings:rows(f,[[10.4,[f.long/2],port]])}))
      up(COPPER,PLAIN,V(a,-38,18.6),V(b,-38,14.1),V(b,-50.4,14.1),V(a,-50.4,18.6));high(()=>{const q=[V(a,-38.6,14),V(b,-38.6,14),V(a,-38.6,18.4)],r=[V(a,-50,14),V(b,-50,14),V(a,-50,18.4)];for(const l of [q,r]){k.polygon(l);k.polygon([...l].reverse())}})}
  })

  /* ---- Ramparts ---- */
  const plateau=[[-61,-36],[-61,41],[59,41],[59,-36],[53,-36],[53,-27],[37,-27],[37,15],[33,19],[-35,19],[-38,15],[-38,-27],[-53,-27],[-53,-36]],G0=-22.6,G1=-16.8
  story(['Ramparts','Wälle'],['Ramparts of earth, about 30 metres broad, closed the court on three sides behind a low wall. They were removed long ago and have been raised again in modern times.','Erdwälle von etwa 30 Metern Breite schlossen den Hof auf drei Seiten hinter einer niedrigen Mauer. Sie waren lange abgetragen und wurden in neuerer Zeit wieder aufgeschüttet.'],()=>{
    low(()=>k.solid(ring(plateau),-1,CREST-.1,{under:false}));k.using({ink:GRASS,kind:LEAVES,loose:true},()=>k.lid(ring(plateau),CREST-.05))
    const O=[[-69.6,-37],[-69.6,G0],[-69.6,G1],[-69.6,49.6],[67.2,49.6],[67.2,-38]],C=[[-60.9,-37],[-60.9,G0],[-60.9,G1],[-60.9,41],[59,41],[59,-38]]
    const slope=(o,p,c,d,m)=>{const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],h=t=>3.1+(CREST-3.1)*Math.sin(t*1.25)/Math.sin(1.25);for(let i=0;i<m;i++)for(let j=0;j<3;j++){const g=(u,v)=>V(...mix(mix(o,p,u),mix(c,d,u),v),h(v));up(SEDUM,LEAVES,g(i/m,j/3),g((i+1)/m,j/3),g((i+1)/m,(j+1)/3),g(i/m,(j+1)/3))}}
    slope(O[0],O[1],C[0],C[1],3);slope(O[2],O[3],C[2],C[3],12);slope(O[3],O[4],C[3],C[4],24);slope(O[4],O[5],C[4],C[5],16)
    // The low wall with its coping of tiles.
    const wall=(a,b)=>{const f=F(a,b);low(()=>k.solid([f.at(0),f.at(f.long),f.at(f.long,-1.4),f.at(0,-1.4)],-2,3,{under:false,openings:rows(f,[[1.9,Array.from({length:Math.floor(f.long/7)},(_,i)=>4+i*7),{...slit,w:.6,h:.6}]])}));k.using({ink:'#b56a50',kind:TILES},()=>k.roof(f.frame(f.long/2,-.7),f.long,1.4,3,.75,{over:.25}))}
    wall([-71,-37],[-71,G0]);wall([-71,G1],[-71,40]);wall([-56,51],[54,51]);wall([68.6,41],[68.6,-39])
    // Retaining wall of the court with a coping.
    loose(LIGHT,PLAIN,()=>{const r=[[-38,-27],[-38,15],[-35,19],[33,19],[37,15],[37,-27]];for(let i=0;i<5;i++)k.beam(V(...r[i],CREST+.05),V(...r[i+1],CREST+.05),.6,.3)})
    // Gun embrasures of boards on the crest.
    loose('#a59c8c',PLAIN,()=>{for(const [a,b] of [[[-61,-4],[-61,-1]],[[-61,18],[-61,21]],[[-8,41],[-5,41]],[[22,41],[25,41]],[[59,10],[59,7]],[[59,-14],[59,-17]]]){const f=F(a,b);for(const u of [0,f.long])k.polygon([n.at(f,u,CREST-1.3,1.6),n.at(f,u,CREST+.5,-1.6),n.at(f,u,CREST-.4,-1.6)]),k.polygon([n.at(f,u,CREST-.4,-1.6),n.at(f,u,CREST+.5,-1.6),n.at(f,u,CREST-1.3,1.6)]);block(f,0,f.long,CREST-.05,CREST+.45,-1.3,-1.6)}})
    // Passage to the bridge in the south-west.
    const f=F([-66,G0],[-66,G1]);k.using({ink:'#cfc8b8',kind:PLASTER},()=>{k.solid([f.at(0),f.at(f.long),f.at(f.long,-5),f.at(0,-5)],-1,CREST+.1,{under:false,openings:rows(f,[[YARD-.1,[f.long/2],{...none,w:3.8,h:3.4,kind:'round',back:'dark',deep:3.6}]])});for(const q of [G0-.15,G1+.15]){const w=[[-71.3,-1],[-61,-1],[-61,CREST+.3],[-65.4,CREST+.2],[-71.3,3.7]];for(const l of [w,[...w].reverse()])for(const d of [-.2,.2])k.polygon(l.map(([s,y])=>V(s,q+d,y)));k.beam(V(-71.3,q,3.7),V(-65.4,q,CREST+.2),.55,.25)}});loose('#3a3532',PLAIN,()=>n.sheet(f,Array.from({length:12},(_,i)=>[f.long/2+Math.cos(i*.5236)*.4,6.6+Math.sin(i*.5236)*.4]),.04))
    k.using({ink:'#98938a',kind:PAVING,loose:true},()=>k.quad(V(-71,G0,YARD-.1),V(-71,G1,YARD-.1),V(-66,G1,YARD-.1),V(-66,G0,YARD-.1)))
    const g=F([-38,-17],[-38,-22.4]);loose('#24211e',PLAIN,()=>n.sheet(F([-38,G1],[-38,G0]),[[1.1,YARD],[4.7,YARD],[4.7,4],...Array.from({length:7},(_,i)=>[2.9+Math.cos(i/6*Math.PI)*1.8,4+Math.sin(i/6*Math.PI)*1.8]),[1.1,4]],.05))
  })
  story(['White houses','Weiße Häuser'],['Two tall whitewashed houses with steep gables stand at the outer corners of the court.','Zwei hohe geweißte Häuser mit steilen Giebeln stehen an den äußeren Ecken des Hofs.'],()=>{
    const w={...none,w:1,h:1.2,frame:['#8a4a3c',.08],bars:[2,2,'#8a4a3c'],deep:.25}
    for(const t of [-1,1]){const s=t<0?-42:41,a=[s-4.4,25],b=[s+4.4,25],f=n.house(P(...a),P(...b),10.5,YARD-1,15.4,21.4,{ink:WHITE,roof:LEAD,kind:PLASTER,front:[[9.6,[2.4,6.4],w],[12.8,[2.4,6.4],w]],back:[[9.6,[2.4,6.4],w],[12.8,[2.4,6.4],w],[4,[2.4,6.4],w]]});for(const u of [.9,7.9])n.stack(...f.at(u,-5.2),f.turn,19,23.6,{l:.9,w:.8,ink:WHITE})}
  })
  story(['Drawbridge','Zugbrücke'],['A timber bridge with a red drawbridge leads over the moat to the passage in the south-west rampart.','Eine Holzbrücke mit roter Zugbrücke führt über den Wassergraben zum Durchgang im südwestlichen Wall.'],()=>{
    const f=F([-71,-19.7],[-107.5,-19.7]),d=YARD;loose('#7d6f60',WOOD,()=>k.solid([f.at(0,1.9),f.at(f.long,1.9),f.at(f.long,-1.9),f.at(0,-1.9)],d-.4,d));loose('#4a3b32',WOOD,()=>{for(let u=3;u<f.long;u+=3.6)for(const o of [-1.6,0,1.6])k.beam(n.at(f,u,-2.4,o),n.at(f,u,d-.3,o),.28)})
    loose(RED,WOOD,()=>{for(const o of [-1.95,1.95]){for(let u=0;u<=f.long;u+=2.8){k.beam(n.at(f,u,d-.2,o),n.at(f,u,d+1.15,o),.16);if(u+2.8<=f.long)for(const h of [.55,1.1])k.beam(n.at(f,u,d+h,o),n.at(f,u+2.8,d+h,o),.12)}k.beam(n.at(f,9,d-.2,o),n.at(f,9,d+6.4,o),.4);k.beam(n.at(f,4.6,d-.1,o),n.at(f,9,d+4.6,o),.3);k.beam(n.at(f,1.5,d+7.2,o),n.at(f,17.5,d+6.2,o),.32)}for(const u of [1.7,9,17.3])k.beam(n.at(f,u,d+(u<5?7.1:u<12?6.4:6.2),-2.1),n.at(f,u,d+(u<5?7.1:u<12?6.4:6.2),2.1),.3);k.beam(n.at(f,9,d+4.2,-1.95),n.at(f,9,d+6.3,1.95),.2);k.beam(n.at(f,9,d+4.2,1.95),n.at(f,9,d+6.3,-1.95),.2)});loose('#33383a',IRON,()=>{for(const o of [-1.9,1.9])k.beam(n.at(f,17.3,d+6.2,o),n.at(f,17.3,d,o),.05)})
  })

  /* ---- Court, banks, town ---- */
  k.using({ink:'#a39c90',kind:PAVING,loose:true},()=>k.lid(ring(court),YARD+.02))
  const bank=(a,b)=>{const f=F(a,b);low(()=>k.solid([f.at(0),f.at(f.long),f.at(f.long,-1),f.at(0,-1)],-2.4,1.45,{under:false}))};for(let i=0;i<moat.length;i++)if(![18,19,20,21,22].includes(i))bank(moat[(i+1)%moat.length],moat[i])
  const coats=['#7d2f2a','#39506b','#5a6a4a','#8a7a66','#40404a'];for(let i=0;i<26;i++){const p=i<15?[-32+k.roll()*64,-18+k.roll()*32]:i<20?[-2+k.roll()*4,-86+k.roll()*32]:[-20+k.roll()*60,-100-k.roll()*14];person(...P(...p),k.roll()*360,{coat:coats[i%5],y:i<15?YARD+.02:i<20?1.7:undefined})}
  for(const s of [-12,0,12]){const [x,z]=P(s,-101);banner(x,z,ground(x,z),{h:13,wide:3,high:1.8,ink:'#2f5f9e',mark:'cross',markInk:'#e6c44a',turn:60})}
  for(const [s,q,t] of [[84,-60,120],[90,-20,120],[91,2,125],[89,24,120],[-30,71,30],[20,72,30]])boat(...P(s,q),SEA,t,{long:7});boat(...P(-95,-120),SEA,-30,{long:8,sail:'#f1ede2'})
  for(let i=0;i<34;i++){const s=-60+i*4.4+k.roll()*3,q=-104-k.roll()*44;if(Math.abs(s)>16)tree(...P(s,q),{h:13+k.roll()*7})}for(const [s,q] of [[118,-40],[121,-10],[119,22],[112,60],[96,96],[60,100],[10,99],[-46,99],[-90,98],[-118,66],[-118,-40],[-116,20]])tree(...P(s,q),{h:11+k.roll()*5})
  story(['Vadstena','Vadstena'],['The town grew around the convent founded after the visions of Saint Birgitta in the 14th century.','Die Stadt wuchs um das Kloster, das nach den Visionen der heiligen Birgitta im 14. Jahrhundert gegründet wurde.'],()=>
    drawTown(k,town,{y:(x,z)=>ground(x,z),sea:SEA,clear:(x,z)=>{const [s,q]=SQ(x,z);return within(grow(moat,3),s,q)||ground(x,z)<SEA+.4},tree}))
}

export const castle={
  id:'vadstena',name:['Vadstena Castle','Schloss Vadstena'],place:['Sweden','Schweden'],spot:[14.88377,58.44595],zero:88.5,dem:'vadstena',usual:2025,seed:59,reach:220,sea:{y:SEA,ink:'#4a6066'},
  soil:{uGrass:'#6f8b42',uDry:'#8a9150',uSoil:'#857b60',uRock:'#7b8a4c',uTree:'#465d2d'},sun:[250,36],air:['#86acd2','#dbe4e6'],haze:.00014,fade:[600,1050],fields:0,farthest:600,
  stages:[[2025,['Today','Heute'],['The Vasa castle in its moat beside Lake Vättern, with the ramparts raised again.','Das Wasaschloss in seinem Graben am Vättern, mit den wieder aufgeschütteten Wällen.']]],
  home:[[-3,12,-6],282,20,205],cover:[[-3,14,-6],282,16,170],mini:{view:[[0,10,0],282,28,230],foot:-1},
  sights:[
    [['Lake front','Seefront'],[-18,16,-36],338,6,105],[['Gate','Tor'],[-25.5,8,-44.2],330,4,34],[['Court','Hof'],[-14,16,-24],150,14,72],[['South-west gable and drawbridge','Südwestgiebel und Zugbrücke'],[-62,10,6],222,7,78],
    [['Round tower','Rundturm'],[34,12,-78],20,8,62],[['Castle and town','Schloss und Stadt'],[0,0,0],300,24,400]
  ],
  cuts:[],
  story:[
    ['Gustav Vasa began this castle by Lake Vättern in 1545 as a royal fortress: a square court behind a strong wall, ramparts and a moat, with a round gun tower at each corner. From 1555 it was turned into a palace with a long stone building towards the lake, which later received another storey.','Gustav Wasa begann dieses Schloss am Vättern 1545 als königliche Festung: ein viereckiger Hof hinter einer starken Mauer, Wällen und Wassergraben, mit einem runden Geschützturm an jeder Ecke. Ab 1555 wurde es zu einem Schloss mit einem langen Steinbau zum See umgebaut, der später ein weiteres Geschoss erhielt.'],
    ['Vadstena is one of the clearest examples of how the Vasa kings joined fortress and Renaissance palace. Today the castle houses a museum and provincial archives.','Vadstena zeigt besonders klar, wie die Wasakönige Festung und Renaissanceschloss verbanden. Heute beherbergt das Schloss ein Museum und das Landesarchiv.']
  ],
  themes:[],
  sources:[['lex.dk: Vadstena','https://lex.dk/Vadstena'],['OpenStreetMap','https://www.openstreetmap.org/copyright']],
  about:['Walls, towers, court and moat follow the outlines in OpenStreetMap. Heights were worked out from photographs from the north-west and the south, and windows, gables and roofs drawn after photographs. Expected error of the heights: one to two metres. The ramparts and the two white houses are placed after air photographs, and the north-east gable is drawn like the south-west one. The passage through the rampart is closed. The houses of the town stand on their real outlines, their heights are mostly estimated, and their windows and colours are only a likeness.','Mauern, Türme, Hof und Wassergraben folgen den Umrissen in OpenStreetMap. Die Höhen sind aus Fotografien von Nordwesten und Süden errechnet, Fenster, Giebel und Dächer nach Fotografien gezeichnet. Erwarteter Fehler der Höhen: ein bis zwei Meter. Die Wälle und die beiden weißen Häuser sind nach Luftbildern gesetzt, der Nordostgiebel ist wie der südwestliche gezeichnet. Der Durchgang im Wall ist geschlossen. Die Häuser der Stadt stehen auf ihren wirklichen Umrissen, ihre Höhen sind meist geschätzt, ihre Fenster und Farben nur sinngemäß.'],
  land,build
}
