import {pave,surveyed} from './survey.js'
import {carpenter,F,front,spot} from './timber.js'
import {abbey} from './abbey.js'
import {mason} from './facade.js'
import {area,ASHLAR,DARK,GLASS,PAVING,PLAIN,RUBBLE,SLATE,TILES,WOOD} from './kit.js'

// Drawn by hand: outline and roofs after the survey of Lower Saxony, the east side after a photograph of about 1890 that was laid flat on its walls.
// The palace has axes of its own: u along its east front from the south corner to the north, v out of that front, heights in metres over 260.
const STONE='#c3b79f',RUB='#b0a58f',LIGHT='#d8ccb0',ROOF='#525862',BRONZE='#56725f',FOOT=21.5,END=71.35,BACK=-17.26,EAVE=36.4,TOP=47.85,MID=-8.63
const L=(u,v)=>[-28.2-.3565*u+.9343*v,46.89-.9343*u-.3565*v],own=(x,z)=>[-(x+28.2)*.3565-(z-46.89)*.9343,(x+28.2)*.9343-(z-46.89)*.3565],P=(u,v,y)=>{const [x,z]=L(u,v);return [x,y,z]}
const turned=ring=>area(ring)>0?[...ring].reverse():ring,box=(a,b,c,d)=>turned([L(a,c),L(b,c),L(b,d),L(a,d)]),mirror=v=>BACK-v
/** A front looking e, w, n or s from a to b on its axis, at c on the other. of: its own metres for a place. */
const W=(d,a,b,c)=>{const f=d==='e'?F(L(a,c),L(b,c)):d==='w'?F(L(b,c),L(a,c)):d==='n'?F(L(c,b),L(c,a)):F(L(c,a),L(c,b));f.of=q=>d==='e'||d==='s'?q-a:b-q;return f}
/** St Ulrich's Chapel: middle and half its width. Points of its eight sides. */
const CU=-26.65,CV=1.75,HALF=6.5,EDGE=HALF*.41421,O8=(i,r=HALF)=>{const a=(i*45+22.5)*Math.PI/180,q=r/Math.cos(Math.PI/8);return [CU+Math.sin(a)*q,CV+Math.cos(a)*q]}
const ARCS=[[[11.2,21.6],[8,22.2],[5.3,23.6],[3,25.8],[1,28.5],[-.5,31.5],[-1.1,35],[-.6,38.5],[.6,42],[2.75,45.8]],[[43.8,21.6],[47.4,22.2],[50.4,23.8],[53,26.3],[54.9,29.4],[56.1,32.5],[56.5,35.5],[56,39],[54.8,42.5],[53.1,45.6]]]
/** The paved terrace and the way below the north side, after the aerial picture. */
const PAVED=[[[-45,-20],[-35.2,-22.5],[-35.2,-10],[-22.2,31],[-12.5,46.2],[-2.3,52],[29.5,50.8],[29.5,57],[13.6,60.5],[-4.5,59.3],[-12,68],[-17,69],[-22,55],[-27.8,46],[-44.4,1],[-45.5,-5.5]],[[-35.2,-16.2],[-10.8,-25.3],[17,-19.7],[64.8,-28.8],[68.2,-25.9],[17,-16.2],[-5.7,-20.8],[-35.2,-9.4]]]
const COURT=[[14.2,12],[41.3,12],[41.3,21],...ARCS[1],...[...ARCS[0]].reverse(),[14.2,21]].map(q=>L(...q))

function more(k,ground,p,data){
  const near=(u,v)=>u>-36&&u<77&&v>-23&&v<47
  for(const ring of PAVED)pave(data,ring)
  data.around.trees=data.around.trees.filter(([x,z])=>!near(...own(x,z)))
  const m=mason(k,{stone:STONE,trim:LIGHT,roof:ROOF,tile:SLATE}),{loose,block,arch}=m
  const g=mason(k,{stone:STONE,trim:'#a1967f'}),A=abbey(k,ground,{stone:STONE,trim:LIGHT,slate:ROOF,tile:ROOF,tiled:SLATE}),{u,item,wall,slab,light,ledge}=A
  const curve=(c,s,r,a,b,n=8)=>Array.from({length:n+1},(_,i)=>{const t=(a+(b-a)*i/n)*Math.PI/180;return [c+Math.cos(t)*r,s+Math.sin(t)*r]})
  const stone=(ink,draw,kind=ASHLAR)=>u({ink,kind},draw)
  /** The stone field of a big arch over its small ones [from, to, top], and the depth of their edges. */
  function field(f,o,c,s,r,base,small,ink=STONE,back=-.8){
    const low=small.flatMap(([a,b,t])=>curve((a+b)/2,Math.max(base,t-(b-a)/2),(b-a)/2,180,0).concat(base<t-(b-a)/2-.01?[[b,base]]:[]).toSpliced(0,0,...base<t-(b-a)/2-.01?[[a,base]]:[]))
    const ring=[...low,...curve(c,s,r,0,180,18)].filter(([x,y],i,l)=>{const q=l.at(i-1);return Math.hypot(x-q[0],y-q[1])>.02})
    stone(ink,()=>{front(k,f,ring,[],o);for(let i=1;i<low.length;i++){const [a,b]=[low[i-1],low[i]];k.quad(spot(f,a[0],o,a[1]),spot(f,b[0],o,b[1]),spot(f,b[0],back,b[1]),spot(f,a[0],back,a[1]))}})
    const g=f.part(0,f.long,o);loose(LIGHT,PLAIN,()=>{for(const [a,b,t] of small)arch(g,(a+b)/2,t-(b-a)/2,t-(b-a)/2,(b-a)/2,.15,.05,9)})
  }
  const shaft=(f,c,o,r,y0,y1)=>loose(LIGHT,PLAIN,()=>{const [x,z]=f.at(c,o);k.column(x,z,r,y0,y1,{n:10})})
  /** Three round-headed lights under one arch, as in the hall: a to b, on the sill y. */
  function triple(f,a,b,y=30.1){
    const c=(a+b)/2,r=(b-a)/2,s=32.62,w=(b-a-.72)/3,x=[a,a+w+.36,b-w].map((q,i)=>[q+(i?0:.03),q+w-(i>1?.03:0),i===1?33.87:33.55])
    field(f,-.36,c,s,r,32.95,x);loose(LIGHT,PLAIN,()=>{arch(f,c,s,s,r,.32,.05,18);for(const q of [a,b])block(f,q-.3,q+.3,s-.18,s,.1,-.5)})
    for(const q of [x[0][1]+.18,x[1][1]+.18])shaft(f,q,-.55,.16,y,33)
    loose('#4b4a45',PLAIN,()=>{for(const [d,e,t] of x){block(f,(d+e)/2-.03,(d+e)/2+.03,y,t-.1,-.7,-.8);for(const h of [31.1,32.1])block(f,d,e,h-.03,h+.03,-.7,-.8)}})
    return [[f.at(c),y,'round',b-a,s+r-y,.82,'pane']]
  }
  /** The middle arch: three lights below, three under the round. */
  function great(f,c,y=30){
    const r=3.1,s=35.25,x=[[c-r+.03,c-1.5,34.7],[c-.88,c+.88,34.7],[c+1.5,c+r-.03,34.7]],t=[[c-2.2,c-1.22,37.45],[c-.8,c+.8,38],[c+1.22,c+2.2,37.45]]
    const o=-.36,low=x.flatMap(([a,b,h])=>curve((a+b)/2,h-(b-a)/2,(b-a)/2,180,0)),ring=[...low,[c+r,s+.02],[c-r,s+.02]]
    stone(STONE,()=>{front(k,f,ring,[],o);for(let i=1;i<low.length;i++)k.quad(spot(f,...[low[i-1][0],o,low[i-1][1]]),spot(f,low[i][0],o,low[i][1]),spot(f,low[i][0],-.8,low[i][1]),spot(f,low[i-1][0],-.8,low[i-1][1]))})
    stone(STONE,()=>front(k,f,curve(c,s,r,0,180,20),t.map(([a,b,h])=>[f.at((a+b)/2),s+.12,'round',b-a,h-s-.12,.4,'open']),o))
    loose(LIGHT,PLAIN,()=>{const g=f.part(0,f.long,o);for(const [a,b,h] of [...x,...t])arch(g,(a+b)/2,h-(b-a)/2,h-(b-a)/2,(b-a)/2,.15,.05,9);arch(f,c,s,s,r,.3,.05,20);block(f,c-r-.5,c+r+.6,s-.12,s+.08,.12,-.5)})
    for(const q of [-1.19,1.19]){shaft(f,c+q,-.55,.2,y,33.95);shaft(f,c+q*.85,-.45,.11,s+.1,37.05)}
    loose('#4b4a45',PLAIN,()=>{for(const [a,b] of x){block(f,(a+b)/2-.03,(a+b)/2+.03,y,34.4,-.7,-.8);for(const h of [31.2,32.4,33.6])block(f,a,b,h-.03,h+.03,-.7,-.8)}})
    return [[f.at(c),y,'round',r*2,s+r-y,.82,'pane']]
  }
  /** A pier that leans on a wall: profile [[out, height]…] from the foot up to the wall. */
  function lean(f,a,b,list,ink='#b5a78d'){
    const foot=Math.min(ground(...f.at((a+b)/2,list[0][0])),23)-1.2,pr=[[list[0][0],foot],...list,[-.2,list.at(-1)[1]],[-.2,foot]],q=(c,[o,y])=>spot(f,c,o,y)
    stone(ink,()=>{for(let i=1;i<pr.length-2;i++)k.quad(q(a,pr[i-1]),q(b,pr[i-1]),q(b,pr[i]),q(a,pr[i]));k.polygon(pr.map(c=>q(b,c)));k.polygon(pr.map(c=>q(a,c)).reverse())})
    loose(LIGHT,PLAIN,()=>block(f,a-.08,b+.08,list[0][1]-.05,list[0][1]+.18,list[0][0]+.1,list[0][0]-.25))
  }
  /** A small dormer with a pointed roof; o(y): how far the big roof lies out at a height. */
  function hatch(f,c,y,o,{w=.58,h=1.05,tip=1.3}={}){
    const a=o(y)+.12,b=o(y+h),q=(s,d,e)=>spot(f,c+s*(w+.17),d,e),top=spot(f,c,(a+b)/2+.1,y+h+tip)
    loose('#454a52',SLATE,()=>{block(f,c-w,c+w,y-.3,y+h,a,b-.2)});loose('#2c2a28',DARK,()=>block(f,c-w+.14,c+w-.14,y+.12,y+h-.14,a+.02,a-.1))
    u({ink:ROOF,kind:SLATE,loose:'roof'},()=>{const e=y+h-.05,r=[q(-1,a+.2,e),q(1,a+.2,e),q(1,b-.25,e),q(-1,b-.25,e)];r.forEach((s,i)=>k.polygon([s,r[(i+1)%4],top]));k.polygon([...r].reverse())})
    loose('#3f444b',PLAIN,()=>{k.cone(top[0],top[2],.05,.03,top[1]-.2,top[1]+.75,5);k.cone(top[0],top[2],.03,.1,top[1]+.5,top[1]+.62,6);k.cone(top[0],top[2],.1,.02,top[1]+.62,top[1]+.76,6)})
  }
  /** A stone flower on a gable. */
  const flower=(c,v,y)=>loose('#a89c86',PLAIN,()=>{const [x,z]=L(c,v);k.cone(x,z,.4,.3,y-.5,y+.35,8);k.cone(x,z,.17,.17,y+.35,y+.75,8);k.cone(x,z,.2,.52,y+.75,y+1.1,8);k.cone(x,z,.52,.36,y+1.1,y+1.5,8);k.cone(x,z,.3,.08,y+1.5,y+1.95,8)})
  const cross=(f,c,y)=>loose('#3c3a37',PLAIN,()=>{block(f,c-.3,c+.3,y-.05,y+.05,.06);block(f,c-.05,c+.05,y-.3,y+.3,.06)})
  /** A row of small round arches under an eave. */
  const frieze=(f,y,a=0,b=f.long,every=.52)=>m.frieze(f,a,b,y,{every,drop:.34,out:.12,top:.16,ink:LIGHT})
  /** A round body through points [forward, to the right, up, radius]. */
  function bodies(c,v,y,face,size,ink,parts){
    const [x,z]=L(c,v),q=L(c+(face[0]||0),v+(face[1]||0)),e=[q[0]-x,q[1]-z],at=([a,b,h])=>[x+(e[0]*a-e[1]*b)*size,y+h*size,z+(e[1]*a+e[0]*b)*size]
    loose(ink,PLAIN,()=>{for(const list of parts){
      const w=list.map(at),rows=w.map((s,i)=>{
        const f=w[Math.max(0,i-1)],g=w[Math.min(w.length-1,i+1)],d=g.map((s,j)=>s-f[j]),l=Math.hypot(...d)||1,t=d.map(s=>s/l),h=Math.hypot(t[0],t[2]),s1=h>.12?[-t[2]/h,0,t[0]/h]:[-e[1],0,e[0]],s2=[s1[1]*t[2]-s1[2]*t[1],s1[2]*t[0]-s1[0]*t[2],s1[0]*t[1]-s1[1]*t[0]],r=list[i][3]*size,r2=(list[i][4]??list[i][3])*size
        return Array.from({length:10},(_,j)=>{const a=j*Math.PI/5;return s.map((o,n)=>o+s1[n]*Math.cos(a)*r+s2[n]*Math.sin(a)*r2)})})
      k.sweep(rows)
    }})
  }

  item(['Hall building','Saalbau'],['The hall of the Salian emperors, about 47 metres long, lies on the upper floor behind the seven arches. Its core goes back to Henry III.','Der Saal der salischen Kaiser, etwa 47 Meter lang, liegt im Obergeschoss hinter den sieben Bögen. Sein Kern geht auf Heinrich III. zurück.'],hall)
  item(['North wing','Nordflügel'],['Living and office rooms of a later time under the same roof, built of rubble stone in three storeys.','Räume einer späteren Zeit unter demselben Dach, aus Bruchstein in drei Geschossen.'],north)
  item(['Porch with outside stairs','Vorbau mit Freitreppen'],['Two flights of steps lead to the upper floor of the porch and from there into the hall. Built in the restoration of the 1870s.','Zwei Treppenläufe führen in das Obergeschoss des Vorbaus und von dort in den Saal. Er entstand bei der Wiederherstellung der 1870er Jahre.'],porch)
  item(['Connecting passage','Verbindungsgang'],['The arcaded passage from the hall to the chapel was built in 1889.','Der Bogengang vom Saal zur Kapelle wurde 1889 gebaut.'],passage)
  item(['St Ulrich’s Chapel','Ulrichskapelle'],['A double chapel of the 12th century: a Greek cross below, an octagon above. The heart of Henry III rests here under his tomb slab.','Eine Doppelkapelle des 12. Jahrhunderts: unten ein griechisches Kreuz, oben ein Achteck. Unter der Grabplatte Heinrichs III. ruht hier sein Herz.'],chapel)
  item(['Terrace with lions','Terrasse mit Löwen'],['Two bronze lions after the lion of Brunswick guard the terrace.','Zwei Bronzelöwen nach dem Vorbild des Braunschweiger Löwen bewachen die Terrasse.'],terrace)
  item(['Emperor Frederick I Barbarossa','Kaiser Friedrich I. Barbarossa'],['Bronze rider on the south side, a figure of the German Empire of 1871 that saw itself as heir of the Middle Ages.','Bronzereiter auf der Südseite, Sinnbild des Kaiserreichs von 1871, das sich als Erbe des Mittelalters sah.'],()=>rider(20.6,true))
  item(['Emperor William I','Kaiser Wilhelm I.'],['Bronze rider on the north side, the first emperor of the German Empire of 1871.','Bronzereiter auf der Nordseite, der erste Kaiser des Deutschen Reiches von 1871.'],()=>rider(35.1,false))

  function hall(){
    const out=(y,s=1)=>.45-(y-36.3)/1.272
    for(const s of [0,1]){
      const v=s?BACK:0,d=s?'w':'e',X=W(d,0,53,v),q=(a,b,c)=>X.of(s?b:a),ring=(a,b,top)=>[[X.of(a),FOOT],[X.of(b),FOOT],[X.of(b),top],[X.of(a),top]].sort(()=>0),seg=(a,b)=>s?[b,a]:[a,b]
      const plain=(a,b,ops)=>{const [l,r]=seg(a,b).map(X.of);stone(STONE,()=>front(k,X,[[l,FOOT],[r,FOOT],[r,EAVE],[l,EAVE]],ops))}
      const c=X.of(27.95),mid=[X.of(s?32.6:23.3),X.of(s?23.3:32.6)]
      const low=(at,y,w,h)=>light(X,X.of(at),y,w,h,{kind:'rect',rim:.22,deep:.55,sill:false})
      if(s){
        // The back: plain windows, a round field between two piers. After a description of 1901.
        const flat=at=>light(X,X.of(at),31.2,1.5,2.3,{kind:'segment',rim:.18,deep:.28,back:'stone',sill:false})
        plain(0,23.3,[...[3.5,10,17].flatMap(a=>low(a,26,1.4,1.3)),...[3.5,8,12.6,17.4].flatMap(flat)]);plain(32.6,53,[...[36.5,42.3,48.5].flatMap(a=>low(a,26,1.4,1.3)),...[36.5,42.3,48.5].flatMap(flat)])
        stone(STONE,()=>front(k,X,[[mid[0],FOOT],[mid[1],FOOT],[mid[1],40],[c,45],[mid[0],40]],[[X.at(c),33,'round',5.2,4.2,.35,'stone'],...light(X,c,40.4,.9,1.7,{kind:'round',rim:.14})],.06))
        loose(LIGHT,PLAIN,()=>arch(X,c,33,34.6,2.6,.28,.1,16))
        lean(X,X.of(24.7),X.of(23.1),[[4.9,26.98],[.3,31]]);lean(X,X.of(33.5),X.of(32.2),[[4.9,26.98],[.3,31]])
      }else{
        plain(0,23.3,[...triple(X,5.98,10.85),...triple(X,11.58,16.52),...triple(X,17.23,22.15),...low(14.4,25.7,1.35,1.15),...low(19.5,25.7,1.35,1.15),...light(X,3.45,34.85,.5,.7,{kind:'round',rim:.1})])
        plain(32.6,53,[...triple(X,33.6,38.7),...triple(X,39.72,44.85),...triple(X,46,51.05),...low(37.05,25.6,1.25,1.15),...low(42.45,25.6,1.25,1.15),...low(48,25.6,1.25,1.15)])
        const door=light(X,c-.05,24.15,2.1,4.05,{kind:'round',rim:.2,deep:.7,back:'door',sill:false})
        stone(STONE,()=>front(k,X,[[mid[0],FOOT],[mid[1],FOOT],[mid[1],40],[c,45],[mid[0],40]],[...great(X,c),...door,...[[26.6,.82,1.8],[27.95,.95,2.2],[29.25,.82,1.8]].flatMap(([a,w,h])=>light(X,a,39.8,w,h,{kind:'round',rim:.12})),...[25.02,30.85].flatMap(a=>light(X,a,40.25,.62,.62,{kind:'ring',rim:.1}))]))
        loose(LIGHT,PLAIN,()=>{block(X,c-1.3,c+1.2,26.75,27.02,.06,-.45);block(X,c-1.6,c+1.5,22,23.7,1.5);block(X,c-1.4,c+1.3,23.7,24.1,.9);for(let i=0;i<3;i++)block(X,c-1.9,c+1.8,22,23.35-i*.2,1.9+i*.35)})
        loose(LIGHT,PLAIN,()=>{for(const [a,b] of [[5,22.4],[24.3,31.3],[33.2,53]])block(X,a,b,29.74,30.02,.16,-.1,.1)})
        lean(X,22.5,24.2,[[3.54,27.35],[.25,33]]);lean(X,31.35,33.15,[[3.54,27.35],[.25,33]])
        loose('#4a4742',PLAIN,()=>{for(const a of [22.42,33.3,52.95])block(X,a-.06,a+.06,23,36.1,.16,.04)})
      }
      // Side walls of the cross gable, then its roof.
      const w=(y,o)=>s?mirror(o):o
      for(const [a,d] of [[23.3,'s'],[32.6,'n']]){const g=W(d,...s?[BACK,BACK+3]:[-3,0],a),t=s?BACK:0,r=[[g.of(t),36],[g.of(t),40],[g.of(s?BACK+2.75:-2.75),40],[g.of(s?BACK+.05:-.05),36]];stone(STONE,()=>front(k,g,area(r)<0?[...r].reverse():r))}
      for(const t of [-1,1]){const e=27.95+t*4.95,y=39.67,f=w(0,.4),b=w(0,-2.55),r=w(0,-6.75);slab([P(e,f,y),P(e,b,y),P(27.95,r,45.1),P(27.95,f,45.1)],{ink:ROOF})}
      A.ridge(P(27.95,w(0,.35),45.1),P(27.95,w(0,-6.6),45.1),'#454a52')
      loose(LIGHT,PLAIN,()=>{for(const t of [-1,1])k.beam(P(27.95+t*4.8,w(0,.22),39.75),P(27.95,w(0,.22),45.02),.2,.24)})
      // The long roof, over the north wing too, with its small dormers and the eave.
      const e=w(0,.45),r=MID;for(const [a,b] of [[0,23.1],[32.8,52.6],[53.6,70.1]])slab([P(a,e,36.3),P(b,e,36.3),P(b,r,TOP),P(a,r,TOP)],{ink:ROOF})
      const over=w(0,-2.46);slab([P(23.1,over,40),P(32.8,over,40),P(32.8,r,TOP),P(23.1,r,TOP)],{ink:ROOF})
      for(const a of [2.1,8.2,13.4,19.6,35.95,42.5,48.15,54.6,60.3,67.1])hatch(X,X.of(a),37.6,out)
      const all=W(d,0,END,v);loose('#8d816c',PLAIN,()=>{for(const [a,b] of [[0,23.2],[32.7,END]])block(all,...seg(a,b).map(all.of),35.95,36.32,.32)})
    }
    A.ridge(P(0,MID,TOP),P(52.6,MID,TOP),'#454a52');A.ridge(P(53.6,MID,TOP),P(70.1,MID,TOP),'#454a52')
    // Gables at both ends and the fire wall between hall and north wing.
    const S=W('s',BACK,0,-1.39),N=W('n',BACK,0,END),M=W('n',BACK,0,53.6)
    wall(S,FOOT,EAVE+.4,[]);wall(N,FOOT,EAVE+.4,[31,26.6].flatMap(y=>[-5.5,-11.5].flatMap(v=>light(N,N.of(v),y,.8,1.9,{kind:'round',rim:.14}))),{ink:RUB,kind:RUBBLE})
    for(const [f,t] of [[S,1.39],[N,1.25]])g.gable(f,EAVE+.4,48.7,{thick:t,copeWide:.35,openings:[[f.long/2-1.2,40.2,'round',.8,1.8],[f.long/2+1.2,40.2,'round',.8,1.8],[f.long/2,43.4,'round',.7,1.5]]})
    g.gable(M,EAVE+.2,48.5,{thick:1,copeWide:.3})
    for(const [a,b] of [[-1.39,0],[70.1,END],[52.6,53.6]])for(const v of [.05,BACK-.05]){const s=v>0?1:-1;stone(STONE,()=>k.solid(box(a,b,v-s*.9,v+s*.28),35.7,38));loose(LIGHT,PLAIN,()=>k.solid(box(a-.08,b+.08,v-s*1,v+s*.36),38,38.2))}
    for(const a of [-1.39,-.02])for(const v of [-.02,BACK+.02]){const f=v>-5?W('e',-1.39,0,v):W('w',-1.39,0,v);if(a<-1)wall(f,FOOT,35.8)}
    flower(-.7,MID,48.95);flower(70.75,MID,48.95)
    for(const [a,v,w,y] of [[4.3,-9.4,.4,48.7],[53.1,-9,.5,50.6],[58,-10.2,.55,49.2],[66.3,-9.9,.65,49.3],[64.8,-7.1,.45,48.9]]){u({ink:'#6f675c',kind:ASHLAR,loose:'roof'},()=>k.solid(box(a-w,a+w,v-w*.8,v+w*.8),45.5,y));loose('#57514a',PLAIN,()=>k.solid(box(a-w-.1,a+w+.1,v-w*.8-.1,v+w*.8+.1),y-.35,y-.15))}
    lean(N,N.of(-2.6),N.of(-4.6),[[4.1,26.98],[.3,31.8]],RUB);lean(W('e',0,END,0),53.1,54.85,[[2.7,28.7],[.25,33]]);
    tower()
  }
  // Eight-sided stair tower at the south gable.
  function tower(){
    const c=[-2.15,-13.35],ring=Array.from({length:8},(_,i)=>{const a=(i*45+22.5)*Math.PI/180;return L(c[0]+Math.sin(a)*2.45,c[1]+Math.cos(a)*2.45)}),r=turned(ring),[x,z]=L(...c)
    stone(STONE,()=>k.solid(r,FOOT,43.3));loose(LIGHT,PLAIN,()=>{for(const [y,h] of [[30,.22],[36.3,.22],[43,.35]])k.solid(turned(ring.map(([a,b])=>[x+(a-x)*1.07,z+(b-z)*1.07])),y,y+h)})
    r.forEach((q,i)=>{const f=F(...[r[(i+1)%8],q]),g=F(q,r[(i+1)%8]),o=(f.n[0]*(f.at(1)[0]-x)+f.n[1]*(f.at(1)[1]-z))>0?f:g,[a]=[own(...o.at(o.long/2,1))];if(a[0]>-1.6)return;for(const y of [26+i%3*1.4,31.5+i%3*1.4,38.6])loose('#2f2d2a',DARK,()=>block(o,o.long/2-.2,o.long/2+.2,y,y+1.3,.03));if(true)loose(LIGHT,PLAIN,()=>{for(const y of [26+i%3*1.4,31.5+i%3*1.4,38.6])block(o,o.long/2-.36,o.long/2+.36,y-.16,y,.09)})})
    const n=Math.atan2(r[0][0]-x,-(r[0][1]-z))*57.2958;A.needle(x,z,[[2.75,43.3],[0,48.2]],{turn:n,ink:'#9d927d',kind:ASHLAR});loose(LIGHT,PLAIN,()=>{k.cone(x,z,.12,.35,48,48.5,8);k.cone(x,z,.35,.08,48.5,48.95,8)})
  }

  function north(){
    const X=W('e',53,END,0),B=W('w',53,END,BACK),pair=(f,c,y,w,h)=>[-1,1].flatMap(s=>light(f,c+s*(w/2+.2),y,w,h,{kind:'round',rim:.17,deep:.4}))
    const e=X.of,arched=[56,59,63,67].map((c,i)=>[[55.88,58.97,63.03,67.05][i],c])
    wall(X,FOOT,EAVE,[...arched.flatMap(([c])=>pair(X,e(c),33.5,.7,1.72)),...arched.slice(1).flatMap(([c])=>pair(X,e(c),29,.76,2.32)),...light(X,e(55.85),29,1,2.3,{kind:'round',rim:.18}),...light(X,e(55.85),24.15,1.5,2.9,{kind:'round',rim:.18,back:'door',sill:false,deep:.55}),...[58.9,62.95,67.05].flatMap(c=>light(X,e(c),25,1.02,1.95,{kind:'round',rim:.18}))],{ink:RUB,kind:RUBBLE})
    loose(LIGHT,PLAIN,()=>{block(X,e(55),e(56.7),22,24.1,.7);for(let i=0;i<3;i++)block(X,e(54.95),e(56.8),22,23.8-i*.27,1+i*.32)})
    wall(B,FOOT,EAVE,[...[56,60.5,65,69].flatMap(c=>[...light(B,B.of(c),33.2,1,1.5,{kind:'rect',rim:.16}),...light(B,B.of(c),29.4,1,1.7,{kind:'rect',rim:.16})]),...light(B,B.of(58),24.6,1.4,2.7,{kind:'round',rim:.2,back:'door',sill:false,deep:.6}),...[63,67.5].flatMap(c=>light(B,B.of(c),26,1,1.4,{kind:'rect',rim:.16}))],{ink:RUB,kind:RUBBLE})
    for(const y of [32.5,27.9])cross(X,e(70.2),y)
    m.quoins?.(X)
    loose('#c4b89e',PLAIN,()=>{for(const [f,o] of [[X,1],[B,0]])for(let y=23,i=0;y<35.6;y+=.45,i++){const w=i%2?.75:.45;o?block(f,f.long-w,f.long+.03,y,y+.42,.04):block(f,-.03,w,y,y+.42,.04)}})
  }

  function porch(){
    const a=-1.45,b=4.9,E=W('e',a,b,5),N=W('n',0,5,b),S=W('s',0,5,a),y=32.75
    const small=(f,c)=>{const r=1.06,s=31.25,x=[[c-r+.03,c-.42,31.55],[c-.24,c+.24,31.55],[c+.42,c+r-.03,31.55]].map(([p,q,t])=>[p,q,t]);field(f,-.2,c,s,r,31.2,x,STONE,-.5);loose(LIGHT,PLAIN,()=>arch(f,c,s,s,r,.16,.05,12));for(const q of [-.33,.33])shaft(f,c+q,-.32,.075,30.12,31.24);return [[f.at(c),30.1,'round',r*2,s+r-30.1,.52,'pane']]}
    const gate=f=>[[f.at(f.of(1.8)),21.6,'round',3.7,6.5,1.1,'dark']]
    wall(E,FOOT,y,[...gate(E),...small(E,E.of(.52)),...small(E,E.of(2.92))])
    loose(LIGHT,PLAIN,()=>{arch(E,E.of(1.8),26.25,26.25,1.85,.42,.05,16);for(const q of [-.05,3.65])block(E,E.of(q)-(q<0?.95:.1),E.of(q)+(q<0?.1:.95),26.1,26.3,.09)})
    // Doors from the stairs, one to each side.
    for(const [f,v] of [[N,2.2],[S,2.2]])wall(f,FOOT,y,[...light(f,f.of(v),29.55,1.3,2.5,{kind:'round',rim:.16,back:'door',sill:false,deep:.4}),...light(f,f.of(4.2),30.4,.3,.75,{kind:'round',rim:.1})])
    for(const f of [E,N,S]){ledge(f,29.8,0,f.long,{h:.2,out:.12});ledge(f,28.7,0,f.long,{h:.2,out:.1});loose('#8d816c',PLAIN,()=>block(f,-.1,f.long+.1,32.4,32.75,.24))}
    const o=.4,t=36,q=[P(a-o,5+o,32.65),P(b+o,5+o,32.65),P(b+o,.1,32.65),P(a-o,.1,32.65)],c=[P(1.72,2.4,t),P(1.72,-.4,t)]
    slab([q[0],q[1],c[0]],{ink:ROOF});slab([q[1],q[2],c[1],c[0]],{ink:ROOF});slab([q[3],q[0],c[0],c[1]],{ink:ROOF});loose('#454a52',PLAIN,()=>{k.beam(q[0],c[0],.22,.2);k.beam(q[1],c[0],.22,.2)})
    // The two flights: towards the north along the hall, towards the south along the passage.
    const flight=(list,sign)=>{for(let i=1;i<list.length;i++){const [u0,y0]=list[i-1],[u1,y1]=list[i],n=Math.max(1,Math.round(Math.abs(y0-y1)/.17));stone('#c3b69c',()=>{for(let j=0;j<n;j++){const p0=u0+(u1-u0)*j/n,p1=u0+(u1-u0)*(j+1)/n,h=y0+(y1-y0)*(j+(y0===y1?0:1))/n+(y0===y1?0:.17);k.solid(box(Math.min(p0,p1),Math.max(p0,p1)+.005,.6,3.9),FOOT,h)}})
      for(const v of [.35,4.1]){const lo=[[u0,y0],[u1,y1]],r=v+.22,l=v-.22,Q=(s,[c,h],d,e)=>P(c,s?r:l,e?FOOT:h+d);stone(STONE,()=>{const [g,h]=lo;for(const s of [0,1]){const z=[Q(s,g,0,1),Q(s,h,0,1),Q(s,h,1.02),Q(s,g,1.02)];k.quad(...((s===1)===(sign<0)?z.reverse():z))}const e=[Q(0,h,0,1),Q(1,h,0,1),Q(1,h,1.02),Q(0,h,1.02)];k.quad(...sign>0?e:e.reverse())});loose(LIGHT,PLAIN,()=>k.beam(P(u0,v,y0+1.08),P(u1,v,y1+1.08),.6,.16))}}}
    flight([[b,29.45],[14.4,23]],1);flight([[a,29.45],[-6.1,26.35],[-7.3,26.35],[-12.6,23]],-1)
  }

  function passage(){
    const E=W('e',-20.2,-1.45,0),e=E.of,arches=[-16.65,-13,-9.25,-5.45],B=W('w',-20.2,-1.39,-3.66),y=32.75,ops=arches.flatMap(c=>[-1.1,0,1.1].map(d=>[E.at(e(c+d)),30,'round',.84,1.86,.42,'open']))
    stone('#c9bda4',()=>front(k,E,[[0,FOOT],[E.long,FOOT],[E.long,y],[0,y]],ops))
    u({ink:'#a99d86',kind:PLAIN},()=>{k.solid(box(-20.2,-1.45,-3.4,-.4),29.3,29.85)});loose('#5d5a52',PLAIN,()=>k.quad(P(-20.1,-3.3,29.8),P(-1.5,-3.3,29.8),P(-1.5,-3.3,y),P(-20.1,-3.3,y)))
    for(const c of arches){loose(LIGHT,PLAIN,()=>{for(const d of [-1.1,0,1.1])arch(E,e(c+d),31.44,31.44,.42,.12,.04,8);for(const d of [-1.7,1.7])block(E,e(c+d)-.17,e(c+d)+.17,31.2,31.36,.06)});for(const d of [-.55,.55])shaft(E,e(c+d),-.1,.075,30,31.42)}
    ledge(E,29.68,1,E.long,{h:.24,out:.16});ledge(E,28.6,1,E.long,{h:.22,out:.1});loose('#8d816c',PLAIN,()=>block(E,1,E.long,32.5,32.8,.24))
    wall(B,FOOT,y,[-16,-12.4,-8.8,-5.2].flatMap(c=>light(B,B.of(c),30.2,1,1.5,{kind:'round',rim:.14})))
    slab([P(-20.4,.35,32.7),P(-1.5,.35,32.7),P(-1.5,-1.85,34.55),P(-20.4,-1.85,34.55)],{ink:ROOF});slab([P(-20.4,-4,32.7),P(-1.5,-4,32.7),P(-1.5,-1.85,34.55),P(-20.4,-1.85,34.55)],{ink:ROOF});A.ridge(P(-20.4,-1.85,34.55),P(-1.5,-1.85,34.55),'#454a52')
    // The way on behind the porch, along the gable to the stair tower.
    const G=W('s',-11.3,-3.66,-3.05);wall(G,FOOT,32.4,[-5.2,-7.4,-9.6].flatMap(v=>light(G,G.of(v),30.2,.9,1.5,{kind:'round',rim:.14})));slab([P(-3.4,-11.4,32.3),P(-3.4,-3.6,32.3),P(-1.3,-3.6,34),P(-1.3,-11.4,34)],{ink:ROOF})
  }

  function chapel(){
    const c=Array.from({length:8},(_,i)=>O8(i)),[x,z]=L(CU,CV),side=i=>F(L(...c[(i+7)%8]),L(...c[i])),eave=35.25
    // Sides from i=0: east, north-east, north, … west, … south-east. The slanting ones stand below on a wide arch before a recess.
    for(let i=0;i<8;i++){
      const f=side(i),n=f.long,ops=[],slant=i%2
      if(slant&&i!==3)ops.push([f.at(n/2),21.6,'round',4.4,6.8,1.9,'stone'])
      if(i===3)ops.push([f.at(n/2),21.6,'round',4.4,6.8,.5,'stone'])
      if(i!==0&&i!==2)ops.push(...light(f,n/2-(i===1?.15:0),32.65,.62,1.2,{kind:'round',rim:.14}))
      if(i===4||i===6)ops.push(...light(f,n/2,26,.8,1.4,{kind:'round',rim:.16}))
      wall(f,20.8,eave,ops)
      loose(LIGHT,PLAIN,()=>{block(f,-.2,n+.2,30,30.28,.24,-.1,.12);if(slant)arch(f,n/2,26.2,26.2,2.2,.3,.05,16);for(const e of [.2,n-.2])block(f,e-.22,e+.22,21,29.1,.09,-.05);for(const e of [.18,n-.18])block(f,e-.18,e+.18,30.28,34.9,.07,-.05)})
      frieze(f,29.25,.42,n-.42);frieze(f,34.75,.36,n-.36);loose('#8d816c',PLAIN,()=>block(f,-.12,n+.12,35.05,35.3,.32))
    }
    // The apse in the east, two storeys high, and the two small ones in the recesses.
    const apse=(o,r,y0,y1,top,at,back)=>{const [cu,cv,turn]=at,pt=(a,q,y)=>{const t=(a+turn)*Math.PI/180;return P(cu+Math.sin(t)*q,cv+Math.cos(t)*q,y)},n=12,span=back||100
      stone(STONE,()=>{for(let i=0;i<n;i++){const [s,e]=[-span+i*2*span/n,-span+(i+1)*2*span/n],l=span*2/n*Math.PI/180*r;k.quad(pt(s,r,y0),pt(e,r,y0),pt(e,r,y1),pt(s,r,y1),[[i*l,y0],[i*l+l,y0],[i*l+l,y1],[i*l,y1]])}})
      u({ink:ROOF,kind:SLATE,loose:'roof'},()=>{for(let i=0;i<n;i++){const [s,e]=[-span+i*2*span/n,-span+(i+1)*2*span/n];k.polygon([pt(s,r+.25,y1),pt(e,r+.25,y1),P(cu,cv-o,top)])}})
      return {pt,flat:(a,w)=>{const t=(a+turn)*Math.PI/180,q=d=>[cu+Math.sin(t)*r+Math.cos(t)*d,cv+Math.cos(t)*r-Math.sin(t)*d];return F(L(...q(-w/2)),L(...q(w/2)))},
        ring:(y,h,d)=>loose(LIGHT,PLAIN,()=>{for(let i=0;i<n;i++){const [s,e]=[-span+i*2*span/n,-span+(i+1)*2*span/n];k.quad(pt(s,r+d,y),pt(e,r+d,y),pt(e,r+d,y+h),pt(s,r+d,y+h));k.quad(pt(s,r+d,y+h),pt(e,r+d,y+h),pt(e,r-.1,y+h),pt(s,r-.1,y+h));k.quad(pt(s,r-.1,y),pt(e,r-.1,y),pt(e,r+d,y),pt(s,r+d,y))}})}}
    const main=apse(.7,2.5,21,33.3,34.5,[CU-.1,CV+HALF-.75,0]);main.ring(30,.28,.2);main.ring(33.05,.25,.22)
    for(const a of [-62,-15,34])for(const [y,h] of [[31.1,1.32],[26,1.4]]){const f=main.flat(a,.9);loose('#30363c',GLASS,()=>k.polygon([[.08,y],[.82,y],...curve(.45,y+h-.37,.37,0,180,8)].map(([q,v])=>spot(f,q,.05,v))));loose(LIGHT,PLAIN,()=>{arch(f,.45,y,y+h-.37,.37,.14,.1,8);block(f,-.05,.95,y-.15,y,.14)})}
    for(const a of [-80,-38,10,58])loose(LIGHT,PLAIN,()=>{const f=main.flat(a,.3);block(f,0,.3,21.5,29.1,.08,-.06)})
    loose(LIGHT,PLAIN,()=>{for(const y of [29,32.75])for(let a=-84;a<84;a+=11){const f=main.flat(a,.44);arch(f,.22,y,y,.15,.07,.09,5)}})
    for(const [i,w] of [[1,1],[7,-1]]){const f=side(i),q=own(...f.at(f.long/2,-1.75)),s=apse(.4,1.5,21,26,27.1,[q[0],q[1],w*45],90);const g=s.flat(0,.7);loose('#2f2d2a',DARK,()=>k.polygon([[.17,24],[.53,24],...curve(.35,24.9,.18,0,180,6)].map(([a,y])=>spot(g,a,.05,y))));loose(LIGHT,PLAIN,()=>arch(g,.35,24,24.9,.18,.12,.09,6))}
    // The door in the south-west recess.
    const D=side(5),gd=D.part(0,D.long,-1.85);loose('#6b4a30',WOOD,()=>block(gd,D.long/2-.7,D.long/2+.7,22,24.9,.1));loose(LIGHT,PLAIN,()=>arch(gd,D.long/2,22,24.9,.75,.25,.14,10))
    // The tent roof with eight pointed dormers.
    const ring=(r,y)=>c.map((_,i)=>P(...O8(i,r),y)),low=ring(HALF+.4,35.2),mid=ring(HALF-.7,35.95)
    u({ink:ROOF,kind:SLATE,loose:'roof'},()=>{for(let i=0;i<8;i++){const j=(i+1)%8;k.quad(low[i],low[j],mid[j],mid[i]);k.polygon([mid[i],mid[j],[x,42,z]])}});loose('#454a52',PLAIN,()=>{for(let i=0;i<8;i++){k.beam(low[i],mid[i],.18,.12);k.beam(mid[i],[x,42,z],.18,.12)}})
    loose('#454a52',PLAIN,()=>{k.cone(x,z,.55,.13,41.5,43,8);k.cone(x,z,.13,.07,43,44.5,8);k.cone(x,z,.08,.25,44.5,44.72,8);k.cone(x,z,.25,.05,44.72,44.95,8)})
    for(let i=0;i<8;i++){const f=side(i);if(i!==3)hatch(f,f.long/2,37.3,y=>-.7-(y-35.95)*5.8/6.05,{w:.5,h:.85,tip:1})}
    // The stair tower in the corner between passage and chapel, with a roof of its own.
    A.house([L(-24.2,-4.7),L(-19,-4.7),L(-19,-.25),L(-24.2,-.25)].reverse(),{e:34.8,r:38.4,y0:FOOT,ends:['hip','hip'],hip:.55,roof:{ink:ROOF},over:.35})
  }

  function terrace(){
    const T=W('e',13.4,42.2,11.9),e=T.of,rail=(f,a,b,y)=>{loose(LIGHT,PLAIN,()=>{block(f,a,b,y+.8,y+1.02,.08,-.42);block(f,a,b,y,y+.16,.05,-.4);const n=Math.max(1,Math.round((b-a)/.75));for(let i=0;i<=n;i++){const q=a+(b-a)*i/n;block(f,Math.max(a,q-.16),Math.min(b,q+.16),y+.16,y+.8,-.04,-.3)}})}
    stone('#b3a68c',()=>k.solid(box(13.4,42.2,10.9,11.9),18.5,23.02))
    for(const [a,b] of [[14.2,18.3],[23.4,26.1],[29.8,32.4],[37.4,41.3]])rail(T,e(a),e(b),23)
    // The round balcony in the middle, on short columns.
    const arcAt=(r,a)=>{const t=a*Math.PI/180;return [27.95+Math.sin(t)*r,11.6+Math.cos(t)*r]},half=r=>turned(Array.from({length:13},(_,i)=>L(...arcAt(r,-90+i*15))));stone('#c3b69c',()=>k.solid(half(1.95),22.6,23.02));loose(LIGHT,PLAIN,()=>{k.solid(half(2.05),22.45,22.62)
      for(let i=0;i<12;i++){const [a,b]=[arcAt(1.85,-90+i*15),arcAt(1.85,-75+i*15)];k.beam(P(...a,23.92),P(...b,23.92),.4,.2);k.beam(P(...a,23.1),P(...b,23.1),.32,.16);const q=arcAt(1.85,-82.5+i*15),[x,z]=L(...q);k.cone(x,z,.11,.11,23.1,23.9,6)}
      for(const a of [-62,-21,21,62]){const [x,z]=L(...arcAt(1.55,a));k.column(x,z,.14,20.6,22.5,{n:8})}})
    // Two flights of steps between sloping walls.
    for(const [a,b] of [[19.2,22.6],[33.3,36.5]]){stone('#c6baa1',()=>{for(let i=0;i<15;i++)k.solid(box(a,b,11.6+i*.43,11.6+(i+1)*.43+.01),19.5,22.86-i*.155)})
      for(const s of [a-.45,b+.45]){const q=(c,[v,y])=>P(c,v,y),pr=[[11.2,19.3],[18.3,19.3],[18.3,21.35],[12.4,23.95],[11.2,23.95]];stone(STONE,()=>{const l=pr.map(g=>q(s-.42,g)),r=pr.map(g=>q(s+.42,g));k.polygon(r);k.polygon([...l].reverse());for(let i=1;i<4;i++)k.quad(l[i],r[i],r[i+1],l[i+1])});loose(LIGHT,PLAIN,()=>{k.beam(P(s,18.4,21.4),P(s,12.35,24.03),1,.18);k.beam(P(s,12.4,24.03),P(s,11.1,24.03),1,.18);k.solid(box(s-.55,s+.55,17.9,18.7),19.4,21.5)})}}
    for(const [c,s] of [[13.8,1],[41.75,-1]]){
      stone('#b3a68c',()=>k.solid(box(c-.42,c+.42,10.9,21),18.5,23.8));loose(LIGHT,PLAIN,()=>k.solid(box(c-.52,c+.52,10.8,21),23.8,24.02))
      const q=c-s*1.2;stone('#c3b69c',()=>k.solid(box(q-1.65,q+1.65,20.7,22.6),18.5,23.7));loose(LIGHT,PLAIN,()=>{k.solid(box(q-1.8,q+1.8,20.55,22.75),23.5,23.72)})
      loose('#4b6353',PLAIN,()=>{k.solid(box(q-1.55,q+1.55,20.8,22.5),23.72,23.95);k.solid(box(q-1.4,q+1.4,20.95,22.35),23.95,24.6);k.solid(box(q-1.5,q+1.5,20.85,22.45),24.6,24.78)});lion(q,21.65,s)
    }
    for(const arcs of ARCS)for(let i=1;i<arcs.length;i++){const [a,b]=[arcs[i-1],arcs[i]],d=[b[0]-a[0],b[1]-a[1]],l=Math.hypot(...d),n=[-d[1]/l*.28,d[0]/l*.28],t=j=>{const r=arcs[j],o=Math.max(ground(...L(...r)),ground(...L(r[0]+(r[0]-27.8)*.09,r[1]-(r[1]<34?1.6:0))));return Math.min(o,22.4)+.25-(j===arcs.length-1?.2:0)},ta=t(i-1),tb=t(i),y=c=>[c[0],c[1],18],R=[[a[0]+n[0],a[1]+n[1]],[b[0]+n[0],b[1]+n[1]],[b[0]-n[0],b[1]-n[1]],[a[0]-n[0],a[1]-n[1]]],up=[ta,tb,tb,ta].map((h,j)=>P(...R[j],h)),dn=R.map(q=>P(...q,17.5)),flip=area(R.map(q=>L(...q)))>0;void y
      stone('#b9ac92',()=>{for(let j=0;j<4;j++){const g=(j+1)%4,q=[dn[j],dn[g],up[g],up[j]];k.quad(...flip?q.reverse():q)}k.quad(...flip?up:[...up].reverse())})
      loose(LIGHT,PLAIN,()=>k.beam(P(...a,ta+.04),P(...b,tb+.04),.68,.12))}
  }
  /** After the lion of Brunswick: upright forelegs, a heavy mane, the tail stretched back. s: looks to the north or to the south. */
  function lion(c,v,s){
    bodies(c,v,24.78,[s,0],1.05,BRONZE,[
      [[-.85,0,.98,.16,.2],[-.7,0,1.02,.25,.27],[-.3,0,1.0,.24,.25],[.15,0,1.06,.28,.31],[.5,0,1.15,.29,.36],[.68,0,1.24,.2,.26]],
      [[.42,0,1.22,.27,.34],[.62,0,1.46,.31,.32],[.8,0,1.62,.27,.28],[.93,0,1.68,.19,.2]],[[.88,0,1.69,.17,.18],[1.05,0,1.68,.15,.15],[1.2,0,1.66,.1,.1],[1.27,0,1.66,.05,.06]],[[1.0,0,1.55,.1,.06],[1.17,0,1.51,.07,.04]],
      ...[-.16,.16].flatMap(b=>[[[.52,b,1.1,.15],[.56,b*1.05,.7,.1],[.57,b*1.05,.32,.075],[.57,b*1.05,.07,.085],[.6,b*1.05,.02,.09]],[[.52,b*1.05,.05,.08],[.72,b*1.05,.045,.07]],[[-.66,b,.98,.2],[-.58,b*1.1,.68,.15],[-.78,b*1.1,.42,.085],[-.74,b*1.1,.1,.07],[-.72,b*1.1,.03,.08]],[[-.78,b*1.1,.05,.075],[-.55,b*1.1,.045,.07]],[[.76,b*1.05,1.8,.06],[.75,b*1.2,1.88,.025]]]),
      [[-.82,0,1.05,.07],[-1.05,0,.98,.05],[-1.25,0,.74,.045],[-1.42,0,.5,.05],[-1.55,0,.4,.09],[-1.66,0,.37,.02]],
      ...Array.from({length:40},(_,i)=>{const a=(i%10+Math.floor(i/10)%2*.5)*.628,l=Math.floor(i/10),b=.42+l*.11,h=1.23+l*.13,r=.29-(l===3?.02:0);return [[b+.03,Math.cos(a)*r,h+.05+Math.sin(a)*r,.05],[b-.05,Math.cos(a)*(r+.03),h-.03+Math.sin(a)*(r+.03),.045],[b-.1,Math.cos(a)*(r+.02),h-.11+Math.sin(a)*(r+.02),.012]]})])
  }
  function rider(c,old){
    const v=36.35,y=ground(...L(c,v));stone('#c9bfab',()=>{k.solid(box(c-2.45,c+2.45,v-3.25,v+3.25),y-1,20.05);k.solid(box(c-1.9,c+1.9,v-2.7,v+2.7),20.05,20.35)});stone('#b9ad97',()=>k.solid(box(c-1.05,c+1.05,v-1.85,v+1.85),20.35,23.1));loose('#cfc5b0',PLAIN,()=>{k.solid(box(c-1.25,c+1.25,v-2.05,v+2.05),20.35,20.7);k.solid(box(c-1.12,c+1.12,v-1.92,v+1.92),20.7,20.85);k.solid(box(c-1.12,c+1.12,v-1.92,v+1.92),22.95,23.1);k.solid(box(c-1.25,c+1.25,v-2.05,v+2.05),23.1,23.35)})
    loose('#4b6353',PLAIN,()=>k.solid(box(c-.8,c+.8,v-1.7,v+1.7),23.35,23.5))
    const lift=old?.35:.12
    bodies(c,v-.05,23.5,[0,1],1.18,BRONZE,[
      [[-.95,0,1.3,.2,.24],[-.75,0,1.36,.33,.36],[-.3,0,1.28,.33,.38],[.2,0,1.28,.32,.38],[.6,0,1.36,.28,.38],[.82,0,1.42,.18,.26]],
      [[.6,0,1.45,.2,.34],[.85,0,1.78,.14,.26],[1.02,0,2.06,.11,.18],[1.1,0,2.18,.09,.12]],[[1.03,0,2.2,.11,.15],[1.22,0,2.05,.1,.13],[1.42,0,1.86,.07,.08],[1.5,0,1.78,.06,.06]],
      ...[-.08,.08].map(b=>[[1.06,b,2.28,.04],[1.05,b*1.1,2.42,.01]]),
      [[1.0,0,2.3,.05],[.82,0,2.1,.06],[.62,0,1.82,.07],[.5,0,1.62,.05]],
      [[-.92,0,1.5,.08],[-1.15,0,1.4,.1],[-1.28,0,1.0,.12],[-1.3,0,.6,.05]],
      [[.6,-.17,1.2,.14],[.64,-.17,.75,.08],[.62,-.17,.42,.055],[.62,-.17,.1,.05],[.65,-.17,.02,.085]],[[.62,.17,1.2,.14],[.95,.17,.92+lift*.3,.08],[.92,.17,.55+lift*.5,.055],[.8,.17,.36+lift*.5,.075]],
      [[-.72,-.18,1.25,.2],[-.66,-.18,.82,.11],[-.86,-.18,.52,.065],[-.78,-.18,.1,.05],[-.75,-.18,.02,.085]],[[-.74,.18,1.25,.2],[-.6,.18,.82,.11],[-.72,.18,.5,.065],[-.55,.18,.1,.05],[-.52,.18,.02,.085]],
      // The rider: body, head, legs, arms and cloak.
      [[-.12,0,1.62,.2,.22],[-.1,0,1.9,.17,.21],[-.08,0,2.2,.19,.25],[-.08,0,2.4,.12,.2],[-.07,0,2.48,.07,.07]],[[-.06,0,2.48,.08],[-.05,0,2.6,.115],[-.05,0,2.72,.11],[-.06,0,2.8,.05]],
      ...[-1,1].map(s=>[[-.05,s*.18,1.66,.13],[.28,s*.38,1.5,.12],[.2,s*.42,1.05,.08],[.22,s*.42,.86,.06],[.4,s*.43,.84,.05]]),
      [[-.08,.25,2.32,.09],[.02,.36,2.05,.07],[.3,.22,1.92,.05]],[[-.08,-.25,2.32,.09],[-.02,-.42,2.05,.07],[.22,-.36,1.85,.05]],
      [[-.16,0,2.4,.08,.22],[-.34,0,2.05,.09,.32],[-.55,0,1.72,.09,.42],[-.85,0,1.5,.06,.44]].map(([a,b,h,r,w])=>[a,b,h,w,r]),
      ...old?[[[-.05,0,2.76,.13],[-.05,0,2.86,.15]],[[.04,0,2.55,.07],[.06,0,2.38,.04]]]:[[[-.05,0,2.7,.135],[-.05,0,2.8,.11],[-.05,0,2.86,.04],[-.05,0,3.0,.012]]]
    ])
  }
  // The gilded eagle on the middle gable.
  loose('#8d816c',PLAIN,()=>{const [x,z]=L(27.95,-.05);k.cone(x,z,.16,.1,45.1,45.75,8);k.cone(x,z,.2,.2,45.75,45.85,8)})
  bodies(27.95,-.05,45.85,[0,1],1,'#c9a13c',[[[0,0,0,.05],[0,0,.12,.13],[0,0,.36,.15],[.02,0,.55,.08],[.04,0,.63,.085],[.14,0,.62,.02]],...[-1,1].map(q=>[[0,q*.1,.42,.05,.1],[-.03,q*.34,.6,.04,.17],[-.05,q*.62,.52,.03,.2],[-.05,q*.72,.3,.01,.08]])])
  // Visitors on the terrace, the stairs and the lawn.
  for(const [a,v,t,coat] of [[9,8,200,'#4a5a74'],[9.8,8.3,60,'#8a4a44'],[28,8.5,110,'#57614a'],[20.8,24,250,'#8b7a5c'],[21.6,24.4,240,'#3f4f66'],[47,9,300,'#6b5a75'],[33,43,240,'#94724a'],[-14,8,160,'#4e6a5a']]){const [x,z]=L(a,v);p.person(x,z,t,{coat})}
}

const names=[[105.5,-26,{name:['Porch of the cathedral','Domvorhalle'],text:['All that is left of the collegiate church of St Simon and St Jude, built under Henry III and pulled down from 1819 to 1822.','Alles, was von der Stiftskirche St. Simon und Judas blieb. Sie entstand unter Heinrich III. und wurde 1819 bis 1822 abgebrochen.'],wall:[STONE,ASHLAR],roof:[ROOF,SLATE],windows:null,chimneys:false}]]
const at=(u,v,y)=>P(u,v,y)
export const castle=surveyed({
  id:'kaiserpfalz',name:['Imperial Palace of Goslar','Kaiserpfalz Goslar'],place:['Germany','Deutschland'],spot:[10.4262,51.9030],zero:260,survey:200,reach:250,park:150,office:'ni',more,
  clear:(x,z)=>{const [u,v]=own(x,z);return u>-36&&u<77&&v>-23&&v<47},
  level:[[COURT,(x,z)=>21-(own(x,z)[1]-12)*.055],[[[-2,.5],[70,.5],[70,10.9],[-2,10.9]].map(q=>L(...q)),22.95]],
  sun:[150,40],
  look:{loose:true,wall:['#ddd5c4',PLAIN],roof:null,parts:names,openings:(k,ground,data)=>{for(const b of data){if(!b.foot[0])continue;const q=b.foot[0].map(o=>own(...o)),n=q.length,u=q.reduce((s,o)=>s+o[0]/n,0),v=q.reduce((s,o)=>s+o[1]/n,0);if(u>-36&&u<77&&v>-23&&v<12)b.skip=true}return []}},
  home:[at(17,8,29),80,9,110],mini:{view:[at(18,0,30),82,22,124],foot:14},table:[...L(22,12),62,20],
  about:["Outline, roofs, terrace walls and ground come from the open 3D survey, the surface model and the aerial picture of Lower Saxony. The east side with its arches, the porch, the passage and the chapel is drawn by hand after a photograph of about 1890 that was laid flat on the walls, so window heights may be off by up to a metre. The survey and the photograph differ by about that much. The west side stands behind trees: its windows follow a written description of 1901 and are partly estimated, and so is the west side of the chapel. Lions and riders are free, simplified figures. Trees on the bank beside the north wing are left out so that the front can be seen. The rooms are not shown.", "Umriss, Dächer, Terrassenmauern und Gelände stammen aus der offenen 3D-Vermessung, dem Oberflächenmodell und dem Luftbild von Niedersachsen. Die Ostseite mit ihren Bögen, der Vorbau, der Gang und die Kapelle sind von Hand nach einer Fotografie um 1890 gezeichnet, die auf die Wände entzerrt wurde. Fensterhöhen können daher bis zu einen Meter abweichen, denn um so viel unterscheiden sich Vermessung und Fotografie. Die Westseite steht hinter Bäumen: Ihre Fenster folgen einer Beschreibung von 1901 und sind teils geschätzt, ebenso die Westseite der Kapelle. Löwen und Reiter sind freie, vereinfachte Figuren. Bäume am Hang neben dem Nordflügel sind weggelassen, damit die Front zu sehen ist. Die Räume sind nicht gezeigt."],
  stages:[[2025,['Today','Heute'],['The palace as it was rebuilt from 1873 to 1879 over the walls of the 11th to 13th centuries, with the passage of 1889 and the riders.','Die Pfalz, wie sie 1873 bis 1879 über den Mauern des 11. bis 13. Jahrhunderts wiederhergestellt wurde, mit dem Gang von 1889 und den Reitern.']]],
  sights:[[['East front','Ostseite'],at(25,0,31),69,4,84],[['Middle arch','Mittelbogen'],at(28,0,34),69,3,30],[['St Ulrich’s Chapel','Ulrichskapelle'],at(CU,CV,30),78,8,34],[['Porch and stairs','Vorbau und Treppen'],at(1,3,28),50,6,30],[['Barbarossa and William I','Barbarossa und Wilhelm I.'],at(27.8,36,24),60,5,32],[['Lion of the terrace','Löwe der Terrasse'],at(12.6,21.6,25.5),20,4,9],[['North wing','Nordflügel'],at(62,0,31),50,6,34],[['West side','Westseite'],at(27,-14,33),245,42,62],[['From above','Von oben'],at(22,8,25),85,40,130]],
  story:[["Emperor Henry III began the palace around 1040 below the Rammelsberg, whose ore made Goslar rich. His son Henry IV was born in the town in 1050. For more than 200 years kings and emperors held assemblies and court here.", "Kaiser Heinrich III. begann die Pfalz um 1040 unterhalb des Rammelsbergs, dessen Erz Goslar reich machte. Sein Sohn Heinrich IV. kam 1050 in der Stadt zur Welt. Mehr als 200 Jahre lang hielten Könige und Kaiser hier Versammlungen und Hoftage ab."], ["The imperial hall fills the upper floor and is about 47 metres long and 15 metres wide. Part of the building collapsed in 1132 under Lothar III. The middle section with its great arch was added later in the 12th century.", "Der Kaisersaal nimmt das Obergeschoss ein und ist etwa 47 Meter lang und 15 Meter breit. 1132 stürzte unter Lothar III. ein Teil des Baus ein. Der Mittelteil mit dem großen Bogen kam später im 12. Jahrhundert hinzu."], ["Henry III died in 1056. His body lies in Speyer, but his heart was to stay in Goslar. Since 1884 it has rested in St Ulrich’s Chapel, under a tomb slab of about 1250.", "Heinrich III. starb 1056. Sein Leib liegt in Speyer, sein Herz aber sollte in Goslar bleiben. Seit 1884 ruht es in der Ulrichskapelle unter einer Grabplatte aus der Zeit um 1250."], ["After a fire in 1289 the palace passed to the town, which later used it as a store. The chapel became a prison. The collegiate church opposite was pulled down from 1819; only its porch is left.", "Nach einem Brand 1289 kam die Pfalz an die Stadt, die sie später als Lagerhaus nutzte. Die Kapelle wurde Gefängnis. Die Stiftskirche gegenüber wurde ab 1819 abgebrochen, nur ihre Vorhalle steht noch."], ["The state bought the building in 1866 and had it restored from 1873 to 1879. Stairs, porch and much of the masonry date from then, and the passage to the chapel from 1889. Hermann Wislicenus painted the hall with scenes of German history for the new empire of 1871. The two riders came in 1900 and 1901. Since 1992 the palace has been World Heritage together with the old town and the Rammelsberg mine.", "Der Staat kaufte den Bau 1866 und ließ ihn von 1873 bis 1879 wiederherstellen. Treppen, Vorbau und viel Mauerwerk stammen aus dieser Zeit, der Gang zur Kapelle von 1889. Hermann Wislicenus malte den Saal für das neue Kaiserreich von 1871 mit Szenen der deutschen Geschichte aus. Die beiden Reiter kamen 1900 und 1901 hinzu. Seit 1992 gehört die Pfalz mit der Altstadt und dem Bergwerk Rammelsberg zum Welterbe."]],
  sources:[["Von Behr, architect’s report on the palace, 1901 (Paderborn University Library, German)", "https://digital.ub.uni-paderborn.de/download/pdf/8197651.pdf"], ["Library of Congress: Kaiserhaus, Goslar, photochrom of about 1890", "https://www.loc.gov/item/2017660062/"], ["Kotyrba: Kaiserpfalz Goslar (German)", "https://www.kotyrba.net/kaiserpfalz-goslar/"], ["Harz tourism: Imperial Palace in Goslar", "https://en.harzinfo.de/poi/imperial-palace-in-goslar"], ["Lower Saxony tourism: Imperial Palace Goslar", "https://www.niedersachsen-tourism.com/experiences/culture-in-lower-saxony/worth-seeing/imperial-palace-goslar"], ["museum-digital: plaque with the palace before the riders (German)", "https://st.museum-digital.de/pdf/object/108461.pdf?lang=de"]]
})
