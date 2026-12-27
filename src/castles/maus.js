import {surveyed} from './survey.js'
import {face,facesOf,mason} from './facade.js'
import {roofer,turned} from './roofs.js'
import {battler,front} from './battlements.js'
import {arc,DARK,frame,grow,LEAVES,PLAIN,rect,RUBBLE,WATER,within} from './kit.js'

// The survey knows plain blocks here: all is drawn by hand on the measured heights, after photographs and the plan of 1914.
const STONE='#9c9384',DARKER='#837a6a',CAP='#bcb09a',LEAD='#8b939c',ROSE='#bb9f90',RED='#70453f',WHITE='#e9e5dc'
const story=(name,text)=>({item:{name,text}})
const HALL=turned([[-15.7,12.4],[8.2,17.9],[11.2,7.6],[-14,2.1]]),TOWER=turned([[-20,-3.1],[-17.8,-17],[-10.7,-15.5],[-12.8,-2]]),LINK=turned([[-14,2.3],[-13.4,-2.1],[-10,-1.6],[-10.8,2.9]]),RANGE=turned([[-12.8,-2],[-10.7,-15.4],[-5.2,-14.5],[-6.4,-2.6]])
const GATE=turned([[-25.6,-17.5],[-23.8,-21.7],[-18.1,-19.2],[-19.4,-14.8]]),KEEP=[13.6,-3.5]
function draw(k,ground){
  const m=mason(k,{stone:STONE,trim:ROSE,roof:LEAD,metal:'#3e4247'}),{block,arch,loose}=m,R=roofer(k,m,{ink:LEAD,edge:'#5b6167'}),B=battler(k,m,R,{stone:STONE,trim:CAP,shade:'#4d443a',lead:LEAD,ground}),{row,hall,flag,door,yard}=B
  const w=(a,b,more)=>({n:1,w:a,h:b,gap:.16,kind:'rect',over:false,sill:false,deep:0,frame:[ROSE,.16],bars:[2,3,WHITE],...more}),slit=(a=.4,b=1)=>w(a,b,{bars:null,frame:[STONE,.08]}),hole=(a=.62,b=1)=>w(a,b,{bars:null,frame:[CAP,.12]})
  const dress=(f,list,out=.06)=>m.dress(f.part(0,f.long,out),list),own={cope:CAP}
  /** A window of a cross of stone with red shutters: open beside it, or closed in front of the lower half. */
  const shuttered=(f,u,y,{a=1.05,h=2.3,open=false}={})=>{dress(f,[[y,[u],w(a,h)]]);loose(RED,PLAIN,()=>{if(open)for(const o of [-1,1])block(f,u+o*(a/2+.42)-.24,u+o*(a/2+.42)+.24,y,y+h*.52,.14,.02);else block(f,u-a/2,u+a/2,y,y+h*.54,.16,.05)})}
  const gable=(f,u0,u1,y,shape,thick,ink=STONE)=>k.using({ink,kind:RUBBLE},()=>k.plate(f.frame((u0+u1)/2,-thick/2),[[u0,y],[u1,y],...shape].map(([u,v])=>[u-(u0+u1)/2,v]),[],thick))
  const roof=(pts,every=0)=>{loose(LEAD,PLAIN,()=>R.up(pts));if(every)loose('#6f777f',PLAIN,()=>{const [a,b,c,d]=pts,n=Math.round(Math.hypot(b[0]-a[0],b[2]-a[2])/every),mix=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t+(i===1?.04:0));for(let i=1;i<n;i++)k.beam(mix(a,b,i/n),mix(d,c,i/n),.07,.08)})}

  /* ---- The hall towards the Rhine ---- */
  k.using(story(['Hall','Palas'],['The great house looks down to the Rhine. A row of small arches carries its uppermost floor, and a turret stands on each corner.','Das große Wohnhaus blickt zum Rhein hinab. Ein Bogenfries trägt das oberste Geschoss, und an jeder Ecke steht ein Türmchen.']),()=>{
    hall(HALL,30,50.4,52.5,{out:.2,every:.72,breast:.3,high:1,merlon:1.7,gap:1.35,lid:null,...own});hall(LINK,34,50.4,52.5,{out:.2,every:.72,breast:.3,high:1,merlon:1.2,gap:.6,...own})
    roof([[-15,52.45,11.9],[7.8,52.45,17.1],[10.4,53.3,8],[-13.3,53.3,2.9]],1.5)
    const s=face([-15.7,12.4],[8.2,17.9]),o=face([-14,2.1],[-15.7,12.4]),n=face([11.2,7.6],[-14,2.1]),L=s.long
    // The slates that close the gaps of the battlements, the gable in the middle and its twin on the side of the court.
    loose('#6b737c',PLAIN,()=>{for(const u of [4.6,8.1,15.2,18.6]){const p=(q,v,e)=>{const [x,z]=s.at(q,e);return [x,v,z]};R.up([p(u-.75,52.75,.26),p(u+.75,52.75,.26),p(u+.75,53.5,-.7),p(u-.75,53.5,-.7)])}})
    gable(s.part(0,L,.23),9.6,14,51.4,[[14,53.6],[12.6,56],[12.2,56.1],[12.2,57],[11.6,57],[11.6,56.1],[11.2,56],[9.6,53.6]],.6);gable(n,17.6,22.4,48,[[22.4,56.2],[20.7,58.7],[19.3,58.7],[17.6,56.2]],.7);k.using({ink:'#b89c7d'},()=>block(n,19.4,20.6,50,58.95,.35,-.9));gable(n,4.2,10.4,50,[[10.4,55.2],[4.2,55.2]],.5,'#a98f74')
    for(const [u,open] of [[4.8,1],[8.5,1],[14.9,1],[18.5,1]])shuttered(s,u,45.5,{open});for(const [u,open] of [[4.8,1],[8.5],[14.9],[18.5]])shuttered(s,u,40.7,{open})
    dress(s,[[50.8,[4.8,8.5,15.2],hole(.7,1.05)],[50.9,[10.8,13.3,18.8],hole(.45,.9)],[51,[6.6,17],slit(.16,.9)]],.26);dress(s,[[46.9,[13.5],w(.5,.75,{bars:null})],[37.3,[3.6,7.9,18.3],w(.75,1.35)],[37.9,[20.9],hole(.6,.7)]])
    door(s,11.5,36.6,1.15,2.55,{ink:'#8a332d',edge:CAP});loose('#dcd2c0',PLAIN,()=>{block(s,10.6,12.4,39.75,40.05,.18);block(s,10.2,12.8,36.2,36.6,.8)})
    dress(o,[[45.6,[3.4],w(.8,2.2)],[41.6,[3],w(.8,2)]]);loose(RED,PLAIN,()=>{block(o,3,3.8,45.6,46.8,.14,.05);block(o,2.6,3.4,41.6,42.7,.14,.05)})
    dress(n,[[46.6,[3,6.4,9.8,13.2],w(1,2,{kind:'segment'})]]);door(n,15.6,44,.7,2.4,{ink:RED})
    // West turret and the taller one that joins the wall of the keep.
    const T=turned([[-15.95,12.55],[-12.75,13.3],[-12.1,10],[-15.4,9.3]]),E=turned([[4.2,17.3],[8.45,18.3],[9.35,14.9],[5.1,14]]);hall(T,50.2,56,56.2,{arches:false,breast:.5,high:1,merlon:1.1,gap:.9,thick:.4,...own});hall(E,50.2,57.2,57.5,{arches:false,breast:.6,high:.95,merlon:1.3,gap:.8,thick:.4,...own})
    for(const b of [193,257,103])dress(front(T,b),[[54.7,[1.6],hole(.6,.85)],[52.9,[1.6],hole(.6,.85)]]);dress(front(T,193),[[50.7,[.8],hole(.5,.75)]]);dress(front(E,193),[[55.2,[1.2,3.2],hole(.7,1)],[53.2,[3.1],hole(.6,.95)]]);dress(front(E,103),[[55.2,[1.6],hole(.7,1)],[51.4,[1.6],hole(.6,.9)]])
    const e=face([8.2,17.9],[11.2,7.6]);dress(e,[[46,[2],hole(.6,1.1)],[42,[2],hole(.5,1)]]);k.solid(rect(e.frame(2.6,.4),1.5,.9),46.6,48.6);m.chimney(-6.4,6.4,11,53,55.6,{l:1,w:.7,flues:0,hat:false,ink:'#a98f74',box:1})
    flag(9.4,8.6,60.6,3,'#c9c4b8')
  })
  k.using(story(['Porch','Vorbau'],['The entrance of today, with a roof that leans on the hall. It was added when the castle was rebuilt around 1900.','Der heutige Eingang mit einem Dach, das sich an den Palas lehnt. Er kam beim Wiederaufbau um 1900 hinzu.']),()=>{
    const P=turned([[-18.5,10.3],[-15.8,12.3],[-14.9,8.2],[-17.8,7.6]]),Q=turned([[-17.8,7.6],[-14.9,8.2],[-13.9,1.9],[-17.2,1.4]]),H=turned([[-20.4,2],[-17.2,2.2],[-16.6,-2.6],[-19.8,-3]]);k.using({ink:'#a19482'},()=>k.solid(P,32,40.6));loose(ROSE,PLAIN,()=>{k.solid(grow(P,.12),40.6,40.9);for(const f of facesOf(P))R.crest?.(P,40.9,{breast:.45,high:.45,merlon:9,gap:.01,thick:.2})});loose(LEAD,PLAIN,()=>k.lid(grow(P,-.2),40.95))
    door(face([-18.5,10.3],[-15.8,12.3]),1.7,36.9,1.05,3,{ink:'#7c3a31',edge:ROSE,round:true});loose('#b58270',PLAIN,()=>{for(let i=0;i<3;i++)block(face([-18.5,10.3],[-15.8,12.3]),.4,3,36,36.9-i*.28,.35+i*.35)})
    k.solid(Q,32,41);const a=[-17.8,7.6],b=[-17.2,1.4],o=face(b,a);gable(o,0,o.long,40.8,[[o.long,41.4],[.2,44.2],[0,44.2]],.35,'#a19482');loose('#56616a',PLAIN,()=>R.up([[-17.6,41.3,7.5],[-15,41.3,8],[-14,44,1.9],[-17.1,44,1.4]]));gable(face([-13.9,1.9],[-17.2,1.4]),0,3.3,40.8,[[3.3,44],[0,44]],.3);door(o,2,40.9,.5,2.1,{ink:RED,edge:ROSE,round:true})
    k.solid(H,32,40);R.crest(H,39.98,{breast:.5,high:.5,merlon:9,gap:.01,thick:.3,ink:CAP});loose('#b9c4cc',PLAIN,()=>k.solid(rect(frame(-18.6,-.4,8),1.6,1.3),40,40.5))
  })

  /* ---- Tower house ---- */
  k.using(story(['Tower house','Wohnturm'],['The tall square house on the corner towards the valley held the rooms of the archbishop.','Das hohe viereckige Haus an der Ecke zum Tal enthielt die Räume des Erzbischofs.']),()=>{
    hall(TOWER,28,54.2,56.6,{out:.18,every:.62,breast:.5,high:1.1,merlon:1.05,gap:.75,lid:null,...own});roof([[-19.4,57,-3.3],[-13.4,56.4,-2.3],[-11.4,56.4,-14.9],[-17.4,57,-16.2]],1.2)
    for(const [x,z] of [[-19.3,-4],[-17,-16]]){const r=arc(x,z,1.75,22.5,382.5,8);hall(r,53.6,59.3,59.5,{arches:false,breast:.5,high:1,merlon:.75,gap:.6,thick:.35,...own});for(const b of [225,270,180,315])dress(front(r,b),[[57.6,[.67],slit(.35,.85)]])}
    for(const [x,z,t] of [[-12.4,-16.2,9],[-10.6,-15,9]])hall(rect(frame(x,z,t),1.5,1.3),52,59.4,59.5,{arches:false,breast:.3,high:.75,merlon:.8,gap:.4,thick:.25,...own})
    const s=face([-20,-3.1],[-12.8,-2]),o=face([-17.8,-17],[-20,-3.1]),n=face([-10.7,-15.5],[-17.8,-17]),e=face([-12.8,-2],[-10.7,-15.5])
    shuttered(s,4.2,50.5);shuttered(s,3.6,46.7);dress(s,[[42.4,[5.4],hole()]]);for(const [y,h] of [[50.4,2.1],[46.8,2.1],[42.4,2.1]])for(const u of [2.6,6.4,10.4])shuttered(o,u,y,{h,a:.95,open:u>10});dress(o,[[38.6,[3,6.4,10.4],hole(.6,1.1)],[55,[4.6,9],slit()]])
    for(const y of [50.4,46.8,42.6])for(const u of [2.2,5])shuttered(n,u,y,{h:2,a:.9});dress(e,[[53.6,[3,6.4,9.8],hole(.7,1)]])
    loose('#777f86',PLAIN,()=>k.solid(rect(frame(-18,-7,9),1.4,.9),56.8,57.8))
  })

  /* ---- The broken north range and the walls to the keep ---- */
  k.using(story(['North range','Nordflügel'],['Only the outer wall with its walk stands to full height. The arches of windows of two floors look into the court.','Nur die Außenmauer mit ihrem Wehrgang steht noch in voller Höhe. Die Fensterbögen zweier Geschosse blicken in den Hof.']),()=>{
    k.solid(RANGE,40,51.6);roof([[-6.4,52,-2.6],[-5.2,52,-14.4],[-10.8,54.2,-15.2],[-12.7,54.2,-2.1]],1.4);k.solid(turned([[-10.2,-1.8],[-6.4,-1.2],[-7,3.6],[-10.8,2.8]]),40,49.6);loose(LEAD,PLAIN,()=>k.lid(turned([[-10.2,-1.8],[-6.4,-1.2],[-7,3.6],[-10.8,2.8]]),49.65))
    const c=face([-6.4,-2.6],[-5.2,-14.5]);dress(c,[[48.4,[2,5.4,8.8],w(.9,1.6,{kind:'segment'})],[44.6,[5.4],w(.9,1.6,{kind:'segment'})]]);door(c,2.4,44,.7,2.4,{ink:'#5a3a2c'})
    // Outer wall in three steps, with the parapet on its outer edge.
    const line=x=>-15.7+(x+10.7)*.115,part=(x0,x1,walk,top)=>{const r=turned([[x0,line(x0)],[x1,line(x1)],[x1-.2,line(x1)+2.2],[x0-.2,line(x0)+2.2]]);k.solid(r,34,walk);R.crest(turned([[x0,line(x0)],[x1,line(x1)],[x1,line(x1)+.6],[x0,line(x0)+.6]]),walk-.02,{breast:top-walk-.7,high:top-walk,merlon:2.3,gap:1.1,thick:.3,ink:CAP});loose('#7d8287',PLAIN,()=>k.lid(turned([[x0,line(x0)+.7],[x1,line(x1)+.7],[x1-.2,line(x1)+2.1],[x0-.2,line(x0)+2.1]]),walk+.04))}
    part(-10.7,1.4,54.6,57);part(1.4,8.8,56.8,59.2);part(8.8,14,58.4,60.4);for(const [x,y] of [[1.4,54.6],[8.8,56.8]])for(let i=0;i<6;i++)k.solid(rect(frame(x-.2-i*.42,line(x)+1.5,83),1.3,.44),y-1,y+2.1-i*.35)
    const i=face([-5.4,line(-5.4)+2.2],[13.8,line(13.8)+2.2]).part(0,19.3),oval=w(1.2,2.1,{kind:'segment',bars:null,frame:['#b9a68b',.2]});dress(i,[[51,[8.6,12.6],oval],[46.6,[4.6,8.4,12.4],oval],[51.4,[4.4],hole(.7,1.1)]]);loose(DARKER,PLAIN,()=>{for(let q=0;q<13;q++)block(i,1+q*1.35,1.3+q*1.35,50.2,50.5,.02,-.02)})
    const o=face([14,line(14)],[-10.7,line(-10.7)]);dress(o,[[51,[4,9,14.4,20],w(.9,1.7)],[46.4,[4,9,14.4,20],w(.9,1.7)]])
    const N=turned([[13.6,-13],[17.4,-12.4],[16.6,-8.4],[12.8,-9]]);hall(N,38,60.4,61.8,{every:.7,out:.18,breast:.5,high:1.2,merlon:1.3,gap:.7,...own});dress(front(N,100),[[57.4,[2],slit()],[52,[2],slit()]]);k.solid(turned([[14.6,-8.8],[16.7,-8.4],[16.5,-5.6],[14.6,-5.6]]),40,60.4)
  })
  k.using(story(['Shield wall','Schildmauer'],['The wall between the hall and the keep is thick and high, because the hill rises behind it. A stair on it leads to the door of the keep.','Die Mauer zwischen Palas und Bergfried ist dick und hoch, weil dahinter der Berg ansteigt. Über sie führt eine Treppe zur Tür des Bergfrieds.']),()=>{
    const A=turned([[7.4,14.6],[9.3,15.1],[11.2,8.4],[9.2,7.9]]),C=turned([[9,9.2],[11.3,9.6],[13.4,1.4],[10.4,.6]]);hall(A,34,54.6,56.9,{arches:f=>f.n[0]>.5,out:.2,every:.75,breast:.6,high:1,merlon:1.6,gap:.7,...own});hall(C,36,57.2,59.2,{arches:f=>f.n[0]>.5,out:.22,every:.8,breast:.6,high:1,merlon:1.7,gap:.7,...own})
    dress(front(A,105),[[55.1,[2,4.6],hole(.75,1.3)]]);k.solid(turned([[10.3,2.6],[12.4,3],[12.9,.2],[10.8,0]]),50,60.6);loose('#6b6a66',PLAIN,()=>{const a=[11.6,60.7,1.6],b=[12.4,63.4,.55];for(const o of [-.4,.4])k.beam([a[0]+o,a[1],a[2]],[b[0]+o,b[1],b[2]],.1);for(let i=0;i<8;i++){const t=(i+.5)/8,p=a.map((v,j)=>v+(b[j]-v)*t);k.beam([p[0]-.4,p[1],p[2]],[p[0]+.4,p[1],p[2]],.09)}})
  })

  /* ---- The round keep ---- */
  k.using(story(['Keep','Bergfried'],['The round keep stands towards the hill and is the highest part of the castle. Its door lies high above the court.','Der runde Bergfried steht zur Bergseite und überragt die ganze Burg. Seine Tür liegt hoch über dem Hof.']),()=>{
    const ring=arc(...KEEP,4.05,0,360,28);k.solid(ring,38,74.9);loose(WHITE,PLAIN,()=>{for(const [y,h,r] of [[58,.16,4.12],[65.4,.16,4.12],[74.8,.45,4.28]])k.solid(arc(...KEEP,r,0,360,28),y,y+h)})
    R.crest(arc(...KEEP,3.45,0,360,24),75.2,{breast:3,high:3,merlon:9,gap:.01,thick:.5,ink:CAP});loose('#8e8f8c',PLAIN,()=>k.lid(arc(...KEEP,3.1,0,360,20),76.8));flag(...KEEP,76.8,8.4,'#d9d6cd')
    for(const b of [20,65,110,155,200,245,290,335])dress(front(ring,b),[[73.2,[.45],w(.7,.95,{bars:[2,2,WHITE],frame:[RED,.09]})]]);for(const [b,y] of [[200,67],[200,56],[110,69],[250,62],[290,68],[20,64]])dress(front(ring,b),[[y,[.45],slit(.35,1.2)]]);door(front(ring,203),.45,63.2,.42,1.7,{ink:'#2f2a26',edge:STONE})
    loose('#8e8f8c',PLAIN,()=>{for(const b of [60,240]){const a=b/57.3;k.beam([KEEP[0]+Math.sin(a)*3.4,76.6,KEEP[1]-Math.cos(a)*3.4],[KEEP[0]+Math.sin(a)*4.3,76.4,KEEP[1]-Math.cos(a)*4.3],.16)}});const g=front(ring,285);for(const [y0,y1,d] of [[60.4,62.4,.9],[59.9,60.4,.5]])k.solid(rect(g.frame(g.long/2,.2),1.6,d*1.4),y0,y1)
  })

  /* ---- Gatehouse, terrace and lower court ---- */
  k.using(story(['Gatehouse','Torhaus'],['The road from the valley ends at this gate below the tower house. Its wings carry the eagle.','Der Weg aus dem Tal endet an diesem Tor unter dem Wohnturm. Auf seinen Flügeln prangt der Adler.']),()=>{
    k.solid(GATE,26,40.2);R.crest(GATE,40.18,{breast:.7,high:.7,merlon:9,gap:.01,thick:.45,ink:CAP});loose(LEAD,PLAIN,()=>k.lid(grow(GATE,-.3),40.5));for(const [x,z] of [[-23.4,-21],[-25.1,-17.7],[-19,-18.9]])k.solid(rect(frame(x,z,-24),1.3,1.1),40,42);k.solid(turned([[-18.7,-17.2],[-18.1,-19.2],[-13.6,-19],[-13.2,-16]]),30,40.2)
    const s=face([-25.6,-17.5],[-19.4,-14.8]),n=face([-18.1,-19.2],[-23.8,-21.7]),y=ground(...n.at(3.6,1.2));dress(s,[[38,[2.4,4.1],w(.6,.9,{bars:[2,2,WHITE],frame:[STONE,.08]})]]);door(s,3,34.6,1.45,2.9,{ink:'#2b2724',edge:CAP});dress(n,[[38,[3],hole(.5,1.1)],[y+.2,[.7],slit(.3,.9)]])
    const u=3.6,p=(a,b,e=.09)=>{const [x,z]=n.at(u+a,e);return [x,y+b,z]};door(n,u,y,1.35,3.5,{ink:'#d8cbb2',edge:'#8f8d86'});loose('#24262b',PLAIN,()=>{
      const bird=q=>k.polygon(q.map(v=>p(...v,.11)));bird([[-.2,.75],[.2,.75],[.32,1.4],[.22,2.4],[.12,2.9],[-.12,2.9],[-.22,2.4],[-.32,1.4]]);bird([[-.12,2.6],[.12,2.6],[.12,3.1],[-.1,3.1],[-.42,2.9],[-.12,2.85]]);bird([[-.1,.2],[.1,.2],[.32,.35],[.14,.8],[-.14,.8],[-.32,.35]])
      for(const o of [-1,1]){const own=q=>bird(o>0?q:q.map(([x,y])=>[-x,y]).reverse());own([[.2,2.1],[.85,2.3],[1.05,2.6],[.8,2.75],[.2,2.5]]);for(let i=0;i<4;i++)own([[.3+i*.19,1.15+i*.06-(i===3)*-.2],[.44+i*.19,1.15+i*.06-(i===3)*-.2],[.46+i*.19,2.3],[.28+i*.19,2.3]]);own([[.24,.95],[.62,.7],[.7,.5],[.8,.72],[.62,.88],[.26,1.1]])}
    });loose('#a8322e',PLAIN,()=>k.polygon([p(-.24,2.1,.15),p(-.24,1.85,.15),p(.24,1.85,.15),p(.24,2.1,.15)]));loose('#f1eee6',PLAIN,()=>k.polygon([p(-.24,1.85,.15),p(-.12,1.5,.15),p(.12,1.5,.15),p(.24,1.85,.15)]))
    R.rampart([[-13.4,-19.2,40.6],[-6,-20.2,42.6],[2,-19.6,43.4],[10,-18.6,44]],ground,{ink:DARKER,thick:.8,sunk:4});flag(-25,-17.8,42,2.6,'#c7502c')
  })
  k.using(story(['Terrace','Terrasse'],['A long curved wall holds the terrace above the vineyards. Buttresses prop it below the tower house.','Eine lange geschwungene Mauer hält die Terrasse über den Weinbergen. Unterhalb des Wohnturms stützen Pfeiler sie ab.']),()=>{
    const P=[[-25.8,-17],[-27.4,-10,],[-27.2,-4],[-26,2],[-24.4,7],[-21.6,11.6],[-17.4,15.4],[-13,18.6],[-8.5,21.4],[-3,23.4],[2,24.6],[7,24.8]];const W=P.map(([x,z],i)=>[x,z,i<1?36.2:i<4?36.9:37]);R.rampart(W,ground,{ink:STONE,thick:.8,sunk:3.4});loose(CAP,PLAIN,()=>{for(let i=1;i<W.length;i++){const f=face(P[i-1],P[i]);block(f,-.1,f.long+.1,36.9,37.08,.08,-.88)}})
    for(let i=2;i<6;i++){const f=face(P[i-1],P[i]);for(const u of i<5?[1.2,3.8]:[1.4]){const y=ground(...f.at(u,1.4))-.6,a=1.7;k.using({ink:DARKER,kind:RUBBLE},()=>{const g=(q,e,v)=>{const [x,z]=f.at(u+q,e);return [x,v,z]};R.up([g(-.4,a,y),g(.4,a,y),g(.4,.05,36.2),g(-.4,.05,36.2)]);for(const o of [-.4,.4])k.polygon(o<0?[g(o,.0,y),g(o,a,y),g(o,.05,36.2)]:[g(o,a,y),g(o,0,y),g(o,.05,36.2)])})}}
    loose('#b3a994',PLAIN,()=>{const O=P.map(([x,z],i)=>{const [a,b]=[P[Math.max(0,i-1)],P[Math.min(P.length-1,i+1)]],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [x+(b[1]-a[1])/l*.7,z-(b[0]-a[0])/l*.7]}),I=[[-20,-14.6],[-21.6,-9],[-21.4,-4],[-20.8,1.6],[-19,5.6],[-18.8,10],[-16,12.6],[-11.4,13.5],[-6,14.8],[0,16.2],[4,17.1],[7,18]],q=([x,z])=>[x,Math.max(ground(x,z),z>8?36.2:0)+.14,z];for(let i=1;i<P.length;i++)for(const [s,t] of [[0,.5],[.5,1]]){const e=(j,v)=>q([O[j][0]+(I[j][0]-O[j][0])*v,O[j][1]+(I[j][1]-O[j][1])*v]);R.up([e(i-1,s),e(i,s),e(i,t),e(i-1,t)])}})
    loose('#a8452f',PLAIN,()=>{for(let i=0;i<8;i++){const x=-9+i*2.1,z=19.4+i*.42;k.solid(rect(frame(x,z,13),.7,1.9),36.7,36.85);for(const o of [-.6,.6])k.solid(rect(frame(x+o*.97,z+o*.22,13),.28,1.9),36.4,36.5)}})
  })
  k.using(story(['Lower court','Unterer Hof'],['Walls close the way between the terrace and the side of the hill. The sheds and benches served the shows with birds of prey.','Mauern schließen den Weg zwischen Terrasse und Berghang ab. Schuppen und Bänke dienten den Vorführungen mit Greifvögeln.']),()=>{
    yard(turned([[7.6,17.9],[9.3,15.6],[13.2,16.5],[15.9,21.1],[12.6,23.4],[9.9,23.9],[6.6,23.2]]),30,40);const p=[[6.6,23.4,40.9],[9.9,24,41],[12.8,23.4,41.1],[16.2,21.1,41.3],[20,18.6,42],[23,16.2,42.2]];R.rampart(p,ground,{ink:STONE,thick:.7,sunk:3,merlon:[1.2,.6,.5]});R.rampart([[13.2,16.4,41.6],[16.6,13.8,43],[19.2,11.6,46]],ground,{ink:DARKER,thick:.6,sunk:2});R.rampart([[6.5,23.2,40.9],[7.2,18.2,40.9]],ground,{ink:STONE,thick:.6,sunk:3})
    const shed=(ring,y,h,ink)=>{loose('#6b4033',PLAIN,()=>k.solid(ring,y-1,y+h));const [a,b,c,d]=grow(ring,.35);loose(ink,PLAIN,()=>R.up([[a[0],y+h,a[1]],[b[0],y+h,b[1]],[c[0],y+h+1.2,c[1]],[d[0],y+h+1.2,d[1]]]))};shed([[23.4,15.4],[26.6,12.8],[24.6,10],[21.4,12.6]],ground(24,13),2.7,'#74706a');shed([[27.4,12.6],[30,9.6],[27.6,7.4],[25,10.2]],ground(27.6,10),2.8,'#6b675f')
    loose('#7a4a37',PLAIN,()=>{const Q=[[18,24.6],[22,23],[27,21.6],[32,21.4],[37,22.6],[41,25]];for(let i=1;i<Q.length;i++){const [a,b]=[Q[i-1],Q[i]],h=q=>ground(...q);for(const e of [.55,1])k.beam([a[0],h(a)+e,a[1]],[b[0],h(b)+e,b[1]],.09);k.beam([b[0],h(b)-.2,b[1]],[b[0],h(b)+1.1,b[1]],.12)}});loose('#a8452f',PLAIN,()=>{for(let i=0;i<5;i++){const x=24+i*3,z=18.6-Math.sin(i/4*3.1)*.8,y=ground(x,z);k.solid(rect(frame(x,z,90),2.4,.35),y+.3,y+.42)}})
  })
  const tree=(x,z,r,h,y=ground(x,z),ink='#617a3f')=>{loose('#6a5a49',PLAIN,()=>k.cone(x,z,.28,.2,y-.3,y+h*.5,7));loose(ink,LEAVES,()=>{k.cone(x,z,r*.55,r,y+h*.3,y+h*.5,11);k.cone(x,z,r,r*.8,y+h*.5,y+h*.78,11);k.cone(x,z,r*.8,r*.15,y+h*.78,y+h,11)})}
  tree(-1.4,-1.6,3.9,11.4,44);tree(4.6,21.6,2.9,8.6,36.2)
}
const skip=[[-3,10],[-9,-8],[-8,1],[-12,0],[-16,-9],[25,10],[13.6,-3.5],[-22,-18],[11,20],[-16.3,5],[-15.5,-18]].map(([x,z])=>[x,z,{skip:true}])
// The rivers below, 1.4 km around, from OpenStreetMap; the measured land ends at 250 m.
const RIVER=[[-1400,325],[-1194,332],[-1065,315],[-763,327],[-643,345],[-633,331],[-563,364],[-558,357],[-537,362],[-531,336],[-474,325],[-112,482],[-33,527],[98,629],[242,776],[334,888],[395,978],[598,1400],[848,1400],[773,1215],[758,1152],[732,1094],[706,1067],[695,997],[678,965],[625,908],[611,862],[570,799],[539,783],[531,755],[429,618],[373,563],[359,524],[306,466],[102,313],[-17,252],[-164,194],[-161,185],[-191,174],[-194,183],[-488,100],[-494,111],[-511,108],[-517,94],[-582,80],[-630,95],[-637,84],[-629,71],[-691,68],[-747,52],[-965,34],[-1026,34],[-1060,47],[-1279,51],[-1305,42],[-1400,38]]
export const castle=surveyed({
  id:'maus',name:['Maus Castle','Burg Maus'],place:['Germany','Deutschland'],spot:[7.69594,50.17186],zero:150,survey:80,office:'rp',park:70,themes:[['g',['History of Germany','Geschichte Deutschlands']]],
  look:{wall:[STONE,RUBBLE],trim:ROSE,roof:[LEAD,PLAIN],chimneys:false,finial:0,parts:skip},
  clear:(x,z)=>within(RIVER,x,z)||x>-31&&x<43&&z>-15&&z<29||x>-36&&x<18&&z>-28&&z<4,woods:[380,.1],mini:{view:[[-4,50,0],205,12,135],foot:16},
  soil:{uGrass:'#5a693b',uDry:'#747649',uSoil:'#84765f',uRock:'#8b8073',uTree:'#465a30',uPath:'#a99e88',uWater:'#4f6558'},
  more:(k,ground)=>k.using({ink:STONE,kind:RUBBLE},()=>{draw(k,ground);k.using({ink:'#4f655f',kind:WATER,loose:true},()=>k.lid(RIVER,-83.7))}),
  about:['Heights of walls, roofs and ground come from the official survey of today and from its aerial picture. Hall, tower house, keep, battlements, windows and walls are drawn by hand after photographs from the Rhine, the hill and the air, and after a plan of 1914, to about half a metre. The sides towards the court and the valley in the north are partly estimated, and the rooms are not shown.','Die Höhen von Mauern, Dächern und Gelände stammen aus der amtlichen Vermessung von heute und ihrem Luftbild. Palas, Wohnturm, Bergfried, Zinnen, Fenster und Mauern sind von Hand nach Fotografien vom Rhein, vom Berg und aus der Luft sowie nach einem Grundriss von 1914 gezeichnet, auf etwa einen halben Meter genau. Die Seiten zum Hof und zum Tal im Norden sind teilweise geschätzt, die Räume fehlen.'],
  stages:[[2025,['Today','Heute'],['Rebuilt around 1900 by the architect Wilhelm Gärtner on the medieval walls.','Um 1900 vom Architekten Wilhelm Gärtner auf den mittelalterlichen Mauern wieder aufgebaut.']]],
  home:[[-3,51,1],205,12,125],
  sights:[[['From the Rhine','Vom Rhein'],[-4,50,4],215,3,140],[['Hall','Palas'],[-3,46,14],190,7,58],[['Tower house and gate','Wohnturm und Tor'],[-19,46,-8],240,10,70],[['Keep','Bergfried'],[13,64,-3],120,8,75],[['Gate with the eagle','Adlertor'],[-21,37.5,-20.4],25,5,26],[['Court from above','Hof von oben'],[0,48,-2],190,50,85]],
  story:[['In 1353 Archbishop Boemund of Trier bought the village of Wellmich and had this castle built to guard it, close to the castles of the counts of Katzenelnbogen. His successor Cuno of Falkenstein finished it. It was called Peterseck and later Deuernburg; the name Mouse is a joke of the people beside the castle Katz, the Cat, further up the Rhine.','1353 kaufte Erzbischof Boemund von Trier das Dorf Wellmich und ließ zu seinem Schutz diese Burg nahe den Burgen der Grafen von Katzenelnbogen errichten. Sein Nachfolger Kuno von Falkenstein vollendete sie. Sie hieß Peterseck und später Deuernburg; der Name Maus ist ein Scherz des Volkes neben der Burg Katz weiter rheinaufwärts.'],
    ['The castle fell into decay and was sold for demolition in 1806. The archivist Friedrich Habel saved the ruin in 1844. Around 1900 the Cologne architect Wilhelm Gärtner bought it and rebuilt it with care for the old walls. It is private and can be seen from outside.','Die Burg verfiel und wurde 1806 auf Abbruch versteigert. Der Archivar Friedrich Habel rettete die Ruine 1844. Um 1900 erwarb sie der Kölner Architekt Wilhelm Gärtner und baute sie mit Rücksicht auf die alten Mauern wieder auf. Sie ist in Privatbesitz und kann von außen betrachtet werden.']],
  sources:[['Burgenwelt: Burg Maus','https://www.burgenwelt.org/deutschland/maus/burgenwelt-maus-deutschland.pdf']]
})
