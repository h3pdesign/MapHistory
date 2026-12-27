import {surveyed} from './survey.js'
import {isles} from './isles.js'
import {face} from './facade.js'
import {ruins} from './ruin.js'
import {arc,ASHLAR,frame,LEAVES,PAVING,PLAIN,RUBBLE,SLATE,WATER,WOOD} from './kit.js'

// Caerlaverock Castle south of Dumfries, drawn over the open laser scan of the Scottish Government; windows after photographs, rooms after
// the ground plan of MacGibbon and Ross (1887). Level 0 lies 10 m above the sea, at the water of the moat; the court is at 1.
const STONE='#b08a78',RED='#ad8070',GREY='#ab9384',TRIM='#bb9484',DEEP='#9c7466',D='dark'
const story=(name,text)=>({item:{name,text}})
/** Places before the gate: t to the right as one comes over the bridge, n outwards. */
const G=(t,n)=>[-6.6-t*.98-n*.2,-18.1+t*.2-n*.98]
const UV=[[0,0],[1,0],[0,1]]
const POND=[[-9,-36],[2,-39],[14,-37],[27,-29],[37,-15],[41,-2],[42,10],[35,18],[23,23.5],[10,29],[-2,34],[-14,38],[-26,39],[-35,34],[-38,22],[-38,5],[-36,-12],[-31,-23],[-23,-29],[-14,-32]]

function more(k,ground,p){
  const {m}=isles(k,ground,{stone:STONE,trim:TRIM,roof:'#6b6e70'}),{loose,block,arch}=m,{wall,line}=ruins(k,ground),u=k.using
  const path=(list,thick,o={})=>list.slice(1).forEach((b,i)=>{const a=list[i];line([a[0],a[1]],[b[0]+(b[0]-a[0])*.02,b[1]+(b[1]-a[1])*.02],thick,[a,b],{rag:.3,step:1.1,foot:-1.4,...o})})
  const pt=(f,a,y,o)=>{const [x,z]=f.at(a,o);return [x,y,z]}
  /** An opening of a wall on face f, dark behind or open to the sky. */
  const hole=(f,c,y,w,h,back=D,kind='rect',deep=1)=>[...f.at(c),y,w,h,kind,...(back?[back,deep]:[])]
  /** Stacks of three stones that carry a projecting wall head, along a path that runs with the outside on its left. */
  function machicoulis(r,y,closed,{out=.62,every=.92,skip=[]}={}){
    const L=k.lengthOf(r,closed),n=Math.round(L/every),o={closed}
    for(let i=0;i<n;i++){const c=(i+.5)*L/n;if(skip.some(([a,b])=>c>a&&c<b))continue;loose(TRIM,ASHLAR,()=>{for(let j=0;j<3;j++)k.band(r,c-.2,c+.2,-.05,out*(j+1)/3,y-1.05+j*.35,y-.68+j*.35,o)});const h=.32+.13*Math.sin(i*5.3)+.1*Math.sin(i*2.1);u({ink:i%3?GREY:DEEP,kind:ASHLAR},()=>k.band(r,c-L/n/2-.01,c+L/n/2+.01,-.5,out+.08,y,y+h,o))}
  }
  /** A window of the lodging with its moulded frame and a carved gable over it, pointed or curved. */
  function carved(f,c,y,w,h,curved){
    const o=[.05,.13],a=c-w/2,b=c+w/2,top=y+h
    loose(TRIM,PLAIN,()=>{for(const s of [a-.2,b])block(f,s,s+.2,y-.1,top+.05,.13);block(f,a-.32,b+.32,y-.26,y-.08,.2);block(f,a-.2,b+.2,top,top+.2,.13);block(f,a-.38,b+.38,top+.3,top+.44,.26)
      const rise=curved?.48:w*.56,n=curved?6:2,q=Array.from({length:n+1},(_,i)=>{const s=i/n;return [a-.34+(w+.68)*s,top+.46+rise*(curved?Math.sin(s*Math.PI)**.8:1-Math.abs(s*2-1))]})
      for(let i=0;i<n;i++){k.beam(pt(f,...q[i],o[1]),pt(f,...q[i+1],o[1]),.2,.13);k.tri(pt(f,c,top+.42,.07),pt(f,...q[i],.07),pt(f,...q[i+1],.07),UV);k.tri(pt(f,c,top+.42,.07),pt(f,...q[i+1],.07),pt(f,...q[i],.07),UV)}
      block(f,c-.17,c+.17,top+.5,top+.5+rise*.62,.17);for(const s of [-1,1])block(f,c+s*w*.27-.09,c+s*w*.27+.09,top+.48,top+.5+rise*.26,.14)})
    if(!curved)return
    loose(TRIM,PLAIN,()=>{for(const s of [a-.3,b+.3])k.beam(pt(f,s,y-.1,.2),pt(f,s,top+.3,.2),.13)})
  }
  const stack=(x,z,l,w,turn,y0,y1,cap=true)=>{k.box(frame(x,z,turn),l,w,y0,y1);if(cap)loose(TRIM,PLAIN,()=>k.box(frame(x,z,turn),l+.24,w+.24,y1-.42,y1-.2))}
  u({ink:STONE,kind:ASHLAR},()=>{
    u({...story(['Gatehouse','Torhaus'],['The gate stands at the tip of the triangle, between two round towers. The Maxwells began it in the 1270s; it was their keep as well, with the lord’s rooms above the passage. The corbels at the top and the watch room over the gate were added in the 15th century.','Das Tor steht an der Spitze des Dreiecks zwischen zwei Rundtürmen. Die Maxwells begannen es in den 1270er-Jahren; es war zugleich ihr Wohnturm, mit den Räumen des Herrn über der Durchfahrt. Die Kragsteine oben und die Wachstube über dem Tor kamen im 15. Jahrhundert dazu.']),ink:RED},()=>{
      const W=[-12,-17],E=[-1.2,-19.2],R=3.75,drum=([x,z],list,ink)=>u({ink},()=>{const r=arc(x,z,R,0,360,22).slice(0,22),q=arc(x,z,R*.52,0,360,12).slice(0,12);k.solid(r,-1.4,15.4,{out:.16,top:[GREY,PAVING],holes:[q],openings:list.map(([a,y,w,h,kind='rect'])=>[a,y,kind,w,h,.6,D])});k.lid(q,14)})
      drum(W,[[252,5.2,.8,1.2],[252,9.2,.8,1.3],[300,5.6,.5,.35],[300,10.4,.3,1.6],[345,5,.25,1.8],[345,11.2,.3,1.6],[318,2.6,.25,1.5]],'#ad8a7c')
      drum(E,[[30,4.4,.28,1.8],[30,10.6,.36,1.6],[350,11,.3,1.6],[330,5.2,.25,1.7],[72,6.4,.6,.35],[72,9.6,.7,1],[88,3.2,.5,.7],[14,7.4,.5,.3]],RED)
      // The way in between them: a low pointed gate, over it the tall niche of the drawbridge, buttresses at its sides.
      const Q=(a,b,c,d)=>[G(a,b),G(c,b),G(c,d),G(a,d)],f=face(G(-2.7,2.9),G(2.7,2.9)),c=f.long/2
      wall(Q(-2.9,-1,2.9,2.9),15.3,{rag:0,step:3,foot:-1.4,windows:[[...G(0,2.9),1.6,1.95,3,'pointed'],hole(f,c,5.2,1.95,3.4,'door','round',.7),hole(f,c-.1,10.6,.35,1.5),hole(f,c+.9,12.4,.55,.8),hole(f,c-1.5,12.2,.3,1.1)]})
      u({ink:DEEP},()=>{block(f,c-2.35,c-1.2,-1.3,11.4,.55);block(f,c+1.2,c+2.35,-1.3,8.6,.55)});loose(TRIM,ASHLAR,()=>{arch(f,c,5.2,7.6,1,.26,.14,10);block(f,c-.6,c+.6,9.1,10.3,.16);block(f,c-.42,c+.42,9.25,10.1,.26);block(f,c-1.2,c+1.2,4.75,5.1,.3)})
      const H=[...arc(...W,R,196,412,20),...arc(...E,R,-34,152,18)];machicoulis(H,15.8,false);machicoulis([[-13.3,-13.2],[-13.4,-6]].reverse(),15.8,false)
      loose('#5a4a38',WOOD,()=>{for(let i=-2;i<=2;i++)k.beam([G(i*.38,1.2)[0],3.6,G(i*.38,1.2)[1]],[G(i*.38,1.2)[0],4.4,G(i*.38,1.2)[1]],.1)})
      // The watch room above the gate and the chimneys on the towers.
      const C=face(G(-3.2,2.3),G(3.2,2.3));wall(Q(-3.2,-2.9,3.2,2.3),[[...G(3,2),20.4],[...G(0,2),20.7],[...G(-3,2),20.2],[...G(0,-3),19.8],[...G(3,-2),21]],{rag:.55,step:.7,foot:15,inner:[Q(-1.7,-1.6,1.7,1)],windows:[[...C.at(4.2),16.2,.8,1.6,'rect'],[...C.at(2),17.2,.6,1,'rect'],[...G(3.2,-.4),17,.7,1.2,'rect'],[...G(-3.2,-.4),17,.7,1.2,'rect'],[...G(.2,-2.9),16,1,2,'rect']]});k.lid(Q(-1.8,-1.7,1.8,1.1),15.9)
      for(const t of [-3.1,3.1]){const [x,z]=G(t,2.2);k.cone(x,z,.3,.85,17.9,18.7,12);k.cone(x,z,.85,.85,18.7,20.3+(t>0?.5:0),12);loose(TRIM,PLAIN,()=>k.cone(x,z,.95,.95,18.6,18.85,12))}
      const turn=11;stack(-13.6,-17.4,1,1.7,turn,14.6,21.4);stack(1.3,-20.6,1.1,1.8,turn,14.6,21.6)
      wall([[.9,-17.8],[1.9,-17.6],[1.9,-13.8],[.9,-13.8]],[[1.4,-17.6,16.4],[1.4,-16.4,18.6],[1.4,-15.4,21],[1.4,-14.6,20.6],[1.4,-13.8,17.4]],{rag:.2,step:.5,foot:14.6})
      wall([[-13.4,-14.4],[-12.4,-14.6],[-11.6,-12],[-12.6,-12]],[[-13,-14.4,18.6],[-12.4,-13,19.6],[-12,-12,18]],{rag:.4,step:.6,foot:14.4})
      // The rooms behind: passage below, open rooms above it.
      const w=face([-13.3,-13.6],[-13.4,-5.6]);u({ink:GREY},()=>wall([[-13.3,-14],[-11,-14],[-11,-5.6],[-13.4,-5.6]],[[-12,-13,17],[-12,-8,17.4],[-12,-6,16.4]],{rag:.25,step:.9,foot:-1.4,windows:[hole(w,3,9.6,.7,1.3),hole(w,3.1,5.4,.35,1),hole(w,6.8,12.6,.5,.9),[-11,-11.6,6.2,1.1,2,'rect',D,.8],[-11,-11.6,11,1.1,2,'rect',D,.8]]}))
      wall([[-11.2,-13.6],[-9.2,-13.4],[-8.5,-9.6],[-8.6,-5.8],[-11.2,-5.6]],[[-10,-13,19.8],[-9.6,-9,19.4],[-10,-6,16.6]],{rag:.4,step:.7,foot:-1.4,windows:[[-8.8,-11.4,6.4,1.1,1.8,'round',D,.8],[-8.8,-11.4,11.4,1,1.8,'rect',D,.8],[-10,-5.7,8.4,.6,1.2,'rect',D,.6]]})
      const s=face([-8.8,-7.9],[4.8,-10.8]);wall([[-8.8,-10.4],[4,-13.1],[5.6,-11.2],[4.8,-10.8],[-8.8,-7.9]],[[-7,-9,15.4],[-3,-10,17],[1,-11,16.6],[4,-12,16]],{rag:.3,step:.8,foot:-1.4,windows:[[...s.at(4),.9,2,3,'round'],hole(s,6.6,6.4,1,1.8),hole(s,6.6,10.6,1,1.8),hole(s,9.2,7.4,.8,1.4),hole(s,9.4,11.6,.7,1.3),[-6.4,-10.9,6,1.3,2,'round',D,.8],[.6,-12.4,6,1.3,2,'round',D,.8],[.6,-12.4,11,1.2,1.9,'rect',D,.8]]})
      loose(TRIM,ASHLAR,()=>{arch(s,4,.9,2.9,1,.3,.14,10);block(s,0,s.long,4.9,5.1,.12)})
      wall([[-4.7,-15.4],[-3.5,-15.6],[-2.4,-11.8],[-3.6,-11.4]],[[-4,-15,19.4],[-3.4,-13.4,21.2],[-3,-12,17.2]],{rag:.3,step:.6,foot:4.6,windows:[[-4,-13.6,5,1,2,'rect']]})
      k.solid([[-9.2,-15],[1.6,-17],[2.6,-12.6],[-8.8,-10.2]],4.2,4.9,{under:true,top:[GREY,PAVING]});for(const t of [-1.5,1.5]){const a=G(t,-.9),b=G(t,-8);line(a,b,.8,4.3,{rag:0,step:3,foot:-1.4,windows:[[...G(t*.75,-5),1.2,1,2,'rect',D,.5]]})}
      const q=face([7,-12.6],[2.7,-17.4]);u({ink:RED},()=>wall([[1.2,-16.4],[2.7,-17.4],[7,-12.6],[5.4,-11.2]],[[2,-16,16.4],[5,-13,15.6]],{rag:.25,step:.8,foot:-1.4,windows:[hole(q,2.4,5.2,.7,1.2),hole(q,2.4,9.2,.8,1.4),hole(q,4.6,12,.6,1),hole(q,4.4,7,.5,.9)]}));machicoulis([[2.75,-17.4],[7,-12.7]],15.9,false)
      // The stair tower in the court, square outside with rounded corners.
      const t=[[-9.2,-8.2],[-5.9,-8.4],[-5.5,-7.8],[-5.5,-5],[-6.2,-4.1],[-8.7,-3.9],[-9.3,-4.6]],e=face([-5.5,-5],[-5.5,-7.8]),so=face([-8.7,-3.9],[-6.2,-4.1]);u({ink:RED,kind:RUBBLE},()=>wall(t,[[-9,-8,16.4],[-6,-7,17],[-7,-4,16.8]],{rag:.25,step:.7,foot:-1.4,windows:[hole(e,1.4,1,.9,2.1),hole(e,1.4,5.2,.5,.9),hole(e,1.4,9,.5,.9),hole(e,1.4,13,.5,.9),hole(so,1.2,7,.45,.9),hole(so,1.2,11.4,.45,.9)]}));loose(TRIM,PLAIN,()=>{for(const y of [5,12.4,15.6])k.band([...t].reverse(),0,k.lengthOf(t,true),-.05,.12,y,y+.2,{closed:true})})
    })
    u({...story(['Nithsdale Lodging','Nithsdale-Haus'],['Robert Maxwell, first Earl of Nithsdale, had this house built in 1634, one of the finest Renaissance fronts in Scotland. Coats of arms and scenes from old fables fill the gables over its windows. Six years later the Covenanters besieged the castle for 13 weeks and wrecked it; nobody lived here again.','Robert Maxwell, der erste Graf von Nithsdale, ließ dieses Haus 1634 bauen; seine Front gehört zu den schönsten der Renaissance in Schottland. Wappen und Szenen aus alten Sagen füllen die Giebel über den Fenstern. Sechs Jahre später belagerten die Covenanter die Burg 13 Wochen lang und verwüsteten sie; danach wohnte niemand mehr hier.']),ink:DEEP},()=>{
      const A=[-1,-8.2],B=[7.3,1.9],d=[.635,.772],n=[.772,-.635],P=(s,o)=>[A[0]+d[0]*s+n[0]*o,A[1]+d[1]*s+n[1]*o],f=face(A,B),L=f.long,cols=[4.1,7.35,10.6],win=[]
      for(const c of cols)win.push([...f.at(c),2.05,1.2,1.5,'rect'],[...f.at(c),5.5,1.2,2,'rect'],[...f.at(c),9.2,1.15,1.7,'rect']);for(const y of [2.1,4.9,7.3,9.4,11.1])win.push(hole(f,1.3,y,.62,y<3?1.1:.85));win.push(hole(f,2.65,.9,.95,2.15),hole(f,8.95,.9,.95,2.15,'stone'))
      wall([A,B,P(L,1.15),P(0,1.15)],12.6,{rag:.03,step:3,foot:-1,windows:win})
      for(const c of cols){carved(f,c,2.05,1.2,1.5,false);carved(f,c,5.5,1.2,2,true);carved(f,c,9.2,1.15,1.7,true)};for(const y of [2.1,4.9,7.3,9.4])carved(f,1.3,y,.62,y<3?1.1:.85,false);for(const c of [2.65,8.95])carved(f,c,.95,.95,2.1,false)
      loose(TRIM,PLAIN,()=>{block(f,0,L,12.45,12.65,.2);block(f,-.1,L+.1,12.65,12.95,.42);block(f,0,L,.6,1.35,.16)})
      // Curtain behind it with the windows of the 1630s, cross wall and gable with their chimneys.
      const o=face([14.4,-4],[6.2,-13.2]),out=[];for(const c of [2,5.2,9])out.push([...o.at(c),5.2,.9,1.5,'rect'],[...o.at(c),9,.9,1.5,'rect']);out.push(hole(o,3.4,2,.6,.8),hole(o,7.4,2.2,.5,.7),hole(o,11,7,.6,1))
      u({ink:GREY},()=>wall([[14.4,-4],[6.2,-13.2],[4.8,-11.6],[12.6,-2.6]],[[14,-4,13.2],[10,-8.6,12.8],[6,-12.6,13.2]],{rag:.2,step:.9,foot:-1.4,windows:out}))
      const g=face(B,[13.6,-2.9]);u({ink:RED},()=>{wall([P(L-1.2,.9),B,[14.2,-3.4],[13.4,-4.4]],[[...P(L,.2),13],[...P(L,2.2),14.6],[...P(L,3.4),18],[...P(L,5.2),18.4],[...P(L,6.8),14.4],[...P(L,8.6),13]],{rag:.18,step:.45,foot:-1,windows:[[...g.at(1.9),9.2,.9,1.6,'rect'],hole(g,5.8,5.4,1,1.6),hole(g,2.2,5.6,.9,1.6),hole(g,3,1,1,2.1)]});stack(...P(L-.6,4.3),1.2,2.3,129.4,12.5,20.8)
        const x=6.1;wall([P(x,1),P(x+1.1,1),P(x+1.1,7.4),P(x,7.4)],[[...P(x,1),12.4],[...P(x,2.4),13.6],[...P(x,4),17.4],[...P(x,5.4),17],[...P(x,7.2),12.8]],{rag:.25,step:.5,foot:0,windows:[[...P(x,3.4),.95,1,2.1,'rect'],[...P(x+1.1,4.8),5.3,1.4,1.5,'rect',D,.5],[...P(x,4.8),9,1.4,1.5,'rect',D,.5]]});stack(...P(x+.55,4.6),1.1,2,129.4,12.4,19.6);for(const s of [-.5,.5])k.box(frame(...P(x+.55,4.6+s),129.4),.7,.7,19.6,20.3)})
      loose(TRIM,PLAIN,()=>{for(const y of [4.9,8.6])k.band([P(L-1.2,1.15),P(0,1.15)],0,L-1.2,-.02,.2,y,y+.18,{closed:false})})
    })
    const wc=face([-13.5,-6],[-18,20.6]);u({...story(['Curtain walls','Ringmauern'],['Caerlaverock is the only castle in Britain with three sides. In July 1300 Edward I of England came with 87 knights and some 3,000 men against about 60 defenders. After two days they gave up; a poem of the time describes the siege and the arms of every knight.','Caerlaverock ist die einzige dreieckige Burg Britanniens. Im Juli 1300 kam Eduard I. von England mit 87 Rittern und etwa 3000 Mann gegen rund 60 Verteidiger. Nach zwei Tagen gaben sie auf; ein Gedicht der Zeit beschreibt die Belagerung und das Wappen jedes Ritters.']),ink:GREY},()=>{
      wall([[-13.5,-6],[-18,20.8],[-15.8,21.4],[-11.3,-5.6]],[[-13,-5,7.6],[-15,6,7.9],[-17,19,8.3]],{rag:.16,step:1,foot:-1.4,windows:[hole(wc,7,4.6,.55,1.5),hole(wc,3.4,1.2,.45,.6),hole(wc,18.6,1.4,.4,.5),[-13.2,6,4.4,1,1.7,'rect',D,.7],[-14.2,10.6,1.2,1.2,1.6,'round',D,.7]]})
      const ec=face([24.6,8.6],[14.2,-4]),open=[];for(const c of [3.4,8.2,12.2])open.push([...ec.at(c),c<5?5.2:6,.95,1.7,'rect']);open.push(hole(ec,5.8,2.2,.8,1.1),hole(ec,10.4,1.8,.6,.8))
      wall([[14.2,-4],[24.6,8.6],[22.8,10],[12.6,-2.4]],[[14,-3,8.8],[17,0,9.2],[19,3,8.6],[21,5,9.8],[24,8,9]],{rag:.55,step:.7,foot:-1.4,windows:open})
      // Broken southern side, mostly a low wall over the water.
      path([[-15,21.6,2.6],[-9,19.9,1.7],[-2,18,1.8],[5,16.1,2.1]],1.8,{rag:.25});path([[12.8,13.7,1.9],[19,12,1.8],[23,10.9,2.4]],1.8,{rag:.25})
      u({ink:RED},()=>wall([[4.9,17],[12.6,14.8],[13.2,12.9],[4.6,15.3]],[[5,16,3],[6,15.6,7.6],[8.4,15,8.6],[10.4,14.4,8.2],[11.6,14,6.2],[12.8,13.6,2.4]],{rag:.3,step:.45,foot:-1.4}));wall([[21.4,8.4],[23.2,10],[24.4,11],[21.8,11.8],[20.8,10.6]],[[22,9,8.6],[23.6,10.6,6.4],[21.6,11.4,3.4]],{rag:.7,step:.5,foot:-1.4,windows:[[21.2,11,1.1,.9,1.9,'rect',D,.6]]})
      wall(arc(26.6,10.2,2.9,0,360,18).slice(0,18),[[26,8,1.6],[29,10,.9],[26,13,1.3],[24,11,2]],{rag:.45,step:.7,foot:-1.4,inner:[arc(26.6,10.2,1.35,0,360,10).slice(0,10)]});k.lid(arc(26.6,10.2,1.5,0,360,10).slice(0,10),.35)
    })
    u({...story(['Murdoch’s Tower','Murdochs Turm'],['Murdoch, Duke of Albany and former regent of Scotland, is said to have been held here in 1425 before King James I had him beheaded at Stirling. The crown of corbels is of the 15th century.','Murdoch, Herzog von Albany und früherer Regent Schottlands, soll hier 1425 gefangen gewesen sein, bevor König Jakob I. ihn in Stirling enthaupten ließ. Der Kranz aus Kragsteinen stammt aus dem 15. Jahrhundert.']),ink:GREY},()=>{
      const c=[-19,24.5],r=arc(...c,3.35,0,360,18).slice(0,18);k.solid(r,-1.4,12.3,{out:.2,top:[GREY,PAVING],holes:[arc(...c,1.75,0,360,14).slice(0,14)],openings:[[206,10,'rect',.6,.8,.7,D],[257,10,'rect',.6,.8,.7,D],[283,6.2,'rect',.5,.6,.7,D],[219,4.6,'rect',.6,.7,.7,D],[219,2,'rect',.14,1.7,.5,D],[154,8,'rect',.5,.7,.7,D],[103,4.4,'rect',.8,1.6,.7,D],[103,9.6,'rect',.6,.9,.7,D],[51,8.8,'rect',.8,1.7,.7,D],[334,4,'rect',.5,.6,.7,D]]});k.lid(arc(...c,1.9,0,360,14).slice(0,14),1.1);machicoulis(r,12.7,true)
    })
    u({...story(['West range','Westflügel'],['Guest rooms of about 1500 along the western wall, each with its own fireplace. The four tall chimneys are most of what is left.','Gästezimmer aus der Zeit um 1500 an der Westmauer, jedes mit eigenem Kamin. Die vier hohen Schornsteine sind das meiste, was blieb.']),ink:RED,kind:RUBBLE},()=>{
      const f=face([-8,14.6],[-5.7,-4]),at=z=>14.6-z,win=[];for(const z of [-1.9,2.4,7.4,11.8])win.push([...f.at(at(z)),5,1,1.7,'rect']);for(const z of [.2,6,12.4])win.push(hole(f,at(z),1,1,2.1));for(const z of [-2.6,3,8.4])win.push(hole(f,at(z),2,.8,1))
      wall([[-8,14.6],[-5.7,-4],[-7.1,-4.2],[-9.4,13.4]],[[-6,-3,7.8],[-7,5,8],[-8.6,13,7.8]],{rag:.25,step:.8,foot:-.6,windows:win});for(const [x,z] of [[-6.55,-.8],[-7.1,4],[-7.9,10]])stack(x,z,1.25,1.7,-7,5.8,11.3)
      wall([[-14.8,12],[-14.6,13.4],[-8,14.6],[-8.4,13.2]],[[-14,13,8.6],[-11.4,13.4,8.4],[-9,14,8]],{rag:.3,step:.7,foot:-.6,windows:[[-11.6,14,1,1,2,'rect',D,.7]]});stack(-11.8,13.4,1.7,1.2,-10,6,11.4);path([[-12.2,.4,6.4],[-7.4,1.7,6]],.9,{foot:-.4,windows:[[-9,1.6,1,.9,2,'rect',D,.5]]});path([[-12.9,4.7,2.8],[-10,5.4,1.8]],.8,{foot:-.4})
    })
    u({...story(['Great hall','Große Halle'],['The hall of the 1630s filled the southern side. Its front to the court still has a doorway like a Roman arch between flat columns. The outer wall was thrown down after the siege of 1640.','Die Halle der 1630er-Jahre nahm die Südseite ein. Ihre Hofseite hat noch ein Portal wie ein römischer Bogen zwischen flachen Säulen. Die Außenmauer wurde nach der Belagerung von 1640 niedergerissen.']),ink:DEEP},()=>{
      const a=[10.4,2.4],b=[-6.6,8.6],f=face(a,b),L=f.long,q=(s,o)=>f.at(s,-o),dc=10.4;wall([a,b,q(L,1),q(0,1)],[[...q(0,.5),5.4],[...q(3,.5),5.3],[...q(3.9,.5),4.5],[...q(7.8,.5),5],[...q(8.8,.5),5.1],[...q(10.4,.5),5.1],[...q(12.2,.5),5.1],[...q(13.1,.5),1.8],[...q(14.2,.5),1.9],[...q(14.8,.5),3.4],[...q(16,.5),3.3],[...q(16.6,.5),1.7]],{rag:.12,step:.4,foot:-.4,windows:[hole(f,2,2.1,1.1,2,'stone','rect',.35),[...f.at(6),1.9,1.3,2.2,'rect'],[...f.at(dc),.95,1.5,2.6,'round']]})
      loose(TRIM,ASHLAR,()=>{for(const s of [-1.55,1.55]){block(f,dc+s-.2,dc+s+.2,.8,4.1,.2);block(f,dc+s-.28,dc+s+.28,.8,1.25,.28);block(f,dc+s-.28,dc+s+.28,3.8,4.1,.28)}arch(f,dc,.95,2.8,.78,.24,.14,10);block(f,dc-.16,dc+.16,3.5,4.2,.24);block(f,dc-1.9,dc+1.9,4.2,4.5,.22);block(f,dc-2,dc+2,4.72,4.94,.4);for(const c of [2,6]){block(f,c-.85,c-.62,1.8,4.3,.12);block(f,c+.65,c+.88,1.8,4.3,.12);block(f,c-.95,c+.98,4.3,4.5,.2)}})
      // Rooms at the foot of the great stair, with a floor above.
      const sr=face([10.2,3.4],[17.4,2.4]);u({ink:RED},()=>{wall([[9.6,3.8],[10.4,1.8],[12.8,-1.2],[17.4,1.6],[18.4,2.6]],5.6,{rag:.3,step:.8,foot:-.4,windows:[hole(sr,1.8,1,1.2,2.4,D,'round'),hole(sr,5,1,1,2.1)]})})
    })
    // Bridge: stone abutment at the gate, timber deck and rails.
    u({...story(['Bridge and moat','Brücke und Graben'],['Timbers found in the moat were felled in 1277, so the first bridge dates from then; it was renewed in the 1330s and again in the 1370s. Now a narrow deck runs over the water.','Hölzer aus dem Graben wurden 1277 geschlagen, aus diesem Jahr stammt also die erste Brücke; in den 1330er- und noch einmal in den 1370er-Jahren wurde sie erneuert. Heute führt ein schmaler Steg über das Wasser.']),ink:GREY,kind:RUBBLE},()=>{
      const a=G(0,2.8),b=[-13.6,-36.5],l=Math.hypot(b[0]-a[0],b[1]-a[1]),e=[(b[0]-a[0])/l,(b[1]-a[1])/l],n=[-e[1],e[0]],P=(s,o)=>[a[0]+e[0]*s+n[0]*o,a[1]+e[1]*s+n[1]*o],sq=(s0,s1,w)=>[P(s0,-w),P(s1,-w),P(s1,w),P(s0,w)]
      wall(sq(-.4,2.6,1.7),1.5,{rag:.08,step:1.2,foot:-1.4});wall(sq(l-3.4,l-.4,1.8),1.7,{rag:.08,step:1.2,foot:-1.4})
      u({ink:'#8d7f6b',kind:WOOD},()=>{k.solid(sq(-.5,l,1.25),1.5,1.78);for(const s of [4.8,8,11])for(const o of [-1,1])k.beam([P(s,o)[0],-1.4,P(s,o)[1]],[P(s,o)[0],1.5,P(s,o)[1]],.24)})
      loose('#7a6a56',WOOD,()=>{const n=8;for(const o of [-1.25,1.25])for(let i=0;i<=n;i++){const p0=P(l*i/n,o);k.beam([p0[0],1.4,p0[1]],[p0[0],2.9,p0[1]],.13);if(i<n){const p1=P(l*(i+1)/n,o);for(const h of [2.1,2.5,2.9])k.beam([p0[0],h,p0[1]],[p1[0],h,p1[1]],.1)}}})
    })
  })
  // Water of the moat, reeds on its edge.
  u({ink:'#4c4f42',kind:WATER},()=>k.lid(POND.map(([x,z])=>[x*.975,z*.975]),.24))
  for(let i=0;i<POND.length;i++){const a=POND[i],b=POND[(i+1)%POND.length],n=Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])*2.6);for(let j=0;j<n;j++){const t=j/n,h=.955+.05*((i*7+j*13)%11)/10,x=(a[0]+(b[0]-a[0])*t)*h,z=(a[1]+(b[1]-a[1])*t)*h;if(Math.hypot(x+13,z+34)>4)loose(j%3?'#7d9450':'#9aa362',LEAVES,()=>k.cone(x,z,.42,.12,-.2,1+((i+j*5)%7)*.13,4,{under:false}))}}
  // The mangonel on the field, a full-size engine of the kind used in 1300.
  u(story(['Siege engine','Belagerungsmaschine'],['A full-size replica of a catapult recalls the siege of 1300.','Ein Nachbau eines Katapults in voller Größe erinnert an die Belagerung von 1300.']),()=>loose('#6d5f4e',WOOD,()=>{
    const x=-34,z=-58,y=ground(x,z)-.32,q=(a,b,h)=>[x+a*.9+b*.44,y+h,z-a*.44+b*.9];for(const s of [-1.1,1.1]){k.beam(q(s,-2.4,.7),q(s,2.4,.7),.42);k.beam(q(s,.2,.8),q(s,.2,3.3),.5);k.beam(q(s,1.9,.9),q(s,.4,2.9),.24);for(const b of [-1.8,1.8]){const c=q(s*1.28,b,.45);for(let i=0;i<6;i++){const a=i*1.0472;k.beam([c[0]+Math.cos(a)*.3*.44,c[1]+Math.sin(a)*.3,c[2]+Math.cos(a)*.3*.9],[c[0]-Math.cos(a)*.3*.44,c[1]-Math.sin(a)*.3,c[2]-Math.cos(a)*.3*.9],.24)}}}for(const [b,h,w] of [[-2.3,.7,.4],[2.3,.7,.4],[.2,3.1,.36],[-.6,.75,.3]])k.beam(q(-1.3,b,h),q(1.3,b,h),w);k.beam(q(0,-.4,.8),q(0,.1,4),.26)
  }))
  for(const [x,z] of [[-2,2],[-1,3],[3,10],[4,11],[-16,-42],[-17,-46],[-31,-55],[8,8],[-20,-50],[30,-48],[-44,10],[-11,8]])p.figure?.(x,z)
}

export const castle=surveyed({
  id:'caerlaverock',name:['Caerlaverock Castle','Caerlaverock Castle'],place:['Near Dumfries, Scotland','Bei Dumfries, Schottland'],spot:[-3.52397,54.97567],zero:10,survey:260,reach:220,office:'sco',seed:12,woods:[1100,.3],
  // For scripts/castle_lidar.py, which reads this line as JSON.
  scan:{"levels":[[0.95,[[-9,-9],[5,-11],[23,9.5],[4,15],[-14.5,20.5],[-12,-7]]]],"own":[[-17,-22],[-6,-25],[4,-24],[16,-6],[28,6],[31,11],[27,14],[14,15],[-14,23],[-17,29],[-24,28],[-24,20],[-17,-6]],"ledges":[],"paving":[[[-8,-8],[4,-11],[22,9.5],[4,15],[-14.5,20.5],[-12,-6]],[[-14.6,-37],[-12.6,-36.4],[-14,-46],[-22,-70],[-24,-70],[-16,-46]]],"lawns":[],"keep":[]},
  soil:{uGrass:'#7a9c48',uDry:'#96a05a',uSoil:'#7d6a52',uRock:'#93867a',uTree:'#42612f',uPath:'#c3b8a8'},air:['#82aad2','#dfe7ea'],sun:[215,36],
  look:{wall:['#c2b7a9',PLAIN],roof:['#6c6b6d',SLATE],trim:'#e9e5dc',eaves:.3,windows:{wide:.95,high:1.3,every:3,story:2.6}},more,
  themes:[['b',['Britain and Scotland','Britannien und Schottland']]],
  stages:[[2025,['Today','Heute'],['The ruin left by the siege of 1640, cared for by Historic Environment Scotland.','Die Ruine, die die Belagerung von 1640 hinterließ, betreut von Historic Environment Scotland.']]],
  home:[[0,6,-1],322,14,84],cover:[[-2,7,-2],318,16,80],mini:{view:[[2,2,0],318,34,120],foot:-3},table:[1,0,48,322],
  sights:[
    [['Gatehouse','Torhaus'],[-6.8,9,-18],348,3,46],
    [['Nithsdale Lodging','Nithsdale-Haus'],[2.9,6.6,-3.3],206,5,17],
    [['Murdoch’s Tower','Murdochs Turm'],[-14,7,12],236,5,56],
    [['From the south-east','Von Südosten'],[6,7,0],126,6,47],
    [['Western range and hall','Westflügel und Halle'],[-6.6,4.6,5],80,10,12],
    [['Portal of the hall','Portal der Halle'],[2,3.4,5.6],340,4,13],
    [['Siege engine','Belagerungsmaschine'],[-32.6,5.2,-56.6],306,6,13],
    [['From above','Von oben'],[2,0,-2],205,52,104]
  ],
  story:[
    ['The Maxwells moved here in the 1270s from an older castle 200 m to the south, whose ground was too wet. They stayed for almost 400 years, close to the border and the Solway Firth, and changed sides between the kings of England and Scotland more than once.','Die Maxwells zogen in den 1270er-Jahren hierher, aus einer älteren Burg 200 m weiter südlich, deren Boden zu nass war. Sie blieben fast 400 Jahre, nah an der Grenze und am Solway Firth, und wechselten mehr als einmal zwischen den Königen von England und Schottland.'],
    ['Scots took and broke down the castle themselves in the 1310s and 1350s, so that the English could not use it. Much of what stands was therefore rebuilt from about 1370 on. The last siege, in 1640, was fought by Scots against Scots, over religion and the king.','In den 1310er- und 1350er-Jahren zerstörten Schotten die Burg selbst, damit die Engländer sie nicht nutzen konnten. Vieles von dem, was steht, wurde deshalb ab etwa 1370 neu gebaut. Bei der letzten Belagerung 1640 kämpften Schotten gegen Schotten, um den Glauben und den König.']
  ],
  about:['Outlines and heights of walls, towers and ground come from an open laser scan with four heights to the square metre. The gatehouse, the front of the Nithsdale Lodging, Murdoch’s Tower and the hall front follow photographs, read to about half a metre; the rooms follow a printed ground plan of 1887. The lodging carried scaffolding when it was scanned, so its chimneys and gables are taken from photographs alone. The carvings over the windows are simplified.','Umrisse und Höhen von Mauern, Türmen und Gelände stammen aus einem offenen Laserscan mit vier Höhen je Quadratmeter. Torhaus, Front des Nithsdale-Hauses, Murdochs Turm und Hallenfront folgen Fotografien, auf etwa einen halben Meter abgelesen; die Räume folgen einem gedruckten Grundriss von 1887. Das Nithsdale-Haus trug beim Scan ein Gerüst, darum sind seine Schornsteine und Giebel nur nach Fotografien gezeichnet. Die Bildwerke über den Fenstern sind vereinfacht.'],
  sources:[['Historic Environment Scotland, Caerlaverock Castle','https://www.historicenvironment.scot/visit-a-place/places/caerlaverock-castle/'],['Historic Environment Scotland, listed monument','https://portal.historicenvironment.scot/designation/SM90046']]
})
