import {surveyed} from './survey.js'
import {face,facesOf,mason,side} from './facade.js'
import {clearOf,round,valois} from './valois.js'
import {area,ASHLAR,DARK,GLASS,grow,LEAVES,PAVING,PLAIN,RUBBLE,SLATE,TILES,within,WOOD} from './kit.js'

// Drawn by hand after photographs, on places and heights measured by laser. 0 is the upper yard west of the keep, 162 m above the sea.
const STONE='#dccaa4',GREY='#c9bda3',OLD='#c4b79c',TRIM='#e6d8b8',LAUZE='#9f9788',TILE='#7a6455',OAK='#7d6a55',PAVE='#c9bda4'
const BARE=[[[-84,-6],[-60,-34],[-46,-64],[-10,-56],[6,-46],[32,-43],[40,-20],[52,6],[48,30],[-6,36],[-48,24],[-50,30],[-84,24]]]
const story=(name,text)=>({item:{name,text}}),at=([x,z],y)=>[x,y,z],mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],pos=r=>area(r)<0?[...r].reverse():r

function more(k,ground,p,data){{const lake=q=>q[0]!==1||Math.abs(area(q[1][0]))>900;if(data.around)data.around.areas=data.around.areas.filter(lake);k.using({ink:STONE,kind:ASHLAR},()=>{
  const m=mason(k,{stone:STONE,trim:TRIM,roof:LAUZE,metal:'#5f5c55'}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:LAUZE,lead:LAUZE}),t=tools(k,m,o)
  keep(k,m,o,t);yard(k,m,o,t);bastion(k,m,o,t);residence(k,m,o,t);walls(k,m,o,t);barbican(k,m,o,t);chapel(k,m,o,t);cliff(k,p,ground,data);houses(k,ground,data)
})}}

function tools(k,m,o){
  const {loose,block}=m,spot=(f,u,out,y)=>{const [x,z]=f.at(u,out);return [x,y,z]}
  /** A piece of wall with merlons. pts as in OUTER; low: ink and kind of its older foot up to 3 m under the walk. */
  function rampart(pts,{thick=2,low,merlon=2.1,gap=.75,slits=0,holes=1.7,crown=true,ink=STONE,deep=1.5,inner=true}={}){
    const fs=pts.slice(1).map((b,i)=>face(b.slice(0,2),pts[i].slice(0,2))),n=pts.map((_,i)=>{const a=(fs[i-1]||fs[i]).n,b=(fs[i]||fs[i-1]).n,q=Math.max(.4,1+a[0]*b[0]+a[1]*b[1]);return [(a[0]+b[0])/q,(a[1]+b[1])/q]}),P=(i,off,y)=>[pts[i][0]+n[i][0]*off,y,pts[i][1]+n[i][1]*off]
    const top=i=>crown?Math.max(pts[i][2],pts[i][3]+1.8):pts[i][2],breast=i=>crown?top(i)-.95:pts[i][2],walk=i=>crown?pts[i][3]:pts[i][2]
    fs.forEach((f,i)=>{
      const j=i+1,L=f.long,foot=q=>pts[q][4]-deep,mid=q=>Math.max(foot(q)+1,walk(q)-3)
      k.using({ink:low?low[0]:ink,kind:low?low[1]:RUBBLE},()=>k.quad(P(j,.35,foot(j)),P(i,.35,foot(i)),P(i,0,mid(i)),P(j,0,mid(j))))
      k.using({ink,kind:ASHLAR},()=>k.quad(P(j,0,mid(j)),P(i,0,mid(i)),P(i,0,breast(i)),P(j,0,breast(j))))
      if(inner)k.using({ink,kind:RUBBLE},()=>k.quad(P(i,-thick,Math.min(pts[i][5],pts[i][4])-deep),P(j,-thick,Math.min(pts[j][5],pts[j][4])-deep),P(j,-thick,walk(j)),P(i,-thick,walk(i))))
      k.using({ink:'#b9ae96',kind:PAVING},()=>k.quad(P(j,crown?-.5:0,walk(j)),P(i,crown?-.5:0,walk(i)),P(i,-thick,walk(i)),P(j,-thick,walk(j))))
      if(!crown)return
      k.quad(P(i,-.5,walk(i)),P(j,-.5,walk(j)),P(j,-.5,breast(j)),P(i,-.5,breast(i)));loose('#b3a78d',PLAIN,()=>k.quad(P(j,0,breast(j)),P(i,0,breast(i)),P(i,-.5,breast(i)),P(j,-.5,breast(j))))
      const y=(g,u)=>g(j)+(g(i)-g(j))*u/L,c=Math.max(1,Math.round((L+gap)/(merlon+gap))),e=(L+gap)/c,q=(u,v,s)=>{const [x,z]=f.at(u,s);return [x,v,z]}
      for(let s=0;s<c;s++){
        const a=s*e,b=a+e-gap,lo=Math.min(y(breast,a),y(breast,b))-.03,hi=y(top,(a+b)/2)
        k.quad(q(a,lo,0),q(b,lo,0),q(b,hi,0),q(a,hi,0));k.quad(q(b,lo,-.5),q(a,lo,-.5),q(a,hi,-.5),q(b,hi,-.5));k.quad(q(a,lo,-.5),q(a,lo,0),q(a,hi,0),q(a,hi,-.5));k.quad(q(b,lo,0),q(b,lo,-.5),q(b,hi,-.5),q(b,hi,0))
        loose('#a89d84',PLAIN,()=>k.quad(q(a,hi,0),q(b,hi,0),q(b,hi,-.5),q(a,hi,-.5)))
        if(s%2===0)dark(f,(a+b)/2,hi-1.75,.11,1.45)
      }
      if(holes)for(let u=holes/2;u<L-.2;u+=holes)dark(f,u,y(breast,u)-1.05,.2,.2)
      if(slits)for(let u=slits*.6;u<L-1;u+=slits)dark(f,u,y(walk,u)-3.9,.12,1.4)
    })
  }
  const dark=(f,u,y,w,h,ink='#2f2923')=>loose(ink,DARK,()=>{const a=f.at(u-w/2,.025),b=f.at(u+w/2,.025);k.quad(at(a,y),at(b,y),at(b,y+h),at(a,y+h))})
  const slit=(f,u,y,h=1.1)=>dark(f,u,y,.16,h)
  /** Merlons along the top of a face; sharp: with a point as on the southern bastion. */
  function battle(f,y,{a=0,b=f.long,breast=.7,high=.9,wide=1.3,gap=.75,t=.5,sharp=false}={}){
    const n=Math.max(1,Math.round((b-a+gap)/(wide+gap))),e=(b-a+gap)/n;k.box(f.frame((a+b)/2,-t/2),b-a,t,y-.05,y+breast,{under:false})
    for(let i=0;i<n;i++){const u=a+i*e+(e-gap)/2;k.box(f.frame(u,-t/2),e-gap,t,y+breast-.02,y+breast+high,{under:false});if(sharp){const [x,z]=f.at(u,-t/2);loose(GREY,PLAIN,()=>k.cone(x,z,.42,.02,y+breast+high,y+breast+high+.45,4))}}
  }
  /** A building over a ring that runs against the clock. walls: for each edge {open(face), on(face), battle}. */
  function mass(ring,y0,y1,list=[],{ink=STONE,kind=ASHLAR,top=[PAVE,PAVING]}={}){
    const fs=facesOf(ring);k.using({ink,kind},()=>{k.solid(ring,y0,y1,{openings:fs.flatMap((f,i)=>list[i]?.open?.(f)||[]),under:false,top});fs.forEach((f,i)=>{const w=list[i];if(w?.battle)battle(f,y1,w.battle===true?{}:w.battle)})});fs.forEach((f,i)=>list[i]?.on?.(f));return fs
  }
  /** Merlons that stand out on corbels, along one face. */
  function hoard(f,y,{out=.55,a=0,b=f.long}={}){loose(STONE,PLAIN,()=>{const n=Math.round((b-a)/.95);for(let i=0;i<=n;i++){const u=a+(b-a)*i/n;for(let j=0;j<3;j++)block(f,u-.17,u+.17,y-1.2+j*.4,y-.79+j*.4,out*(j+1)/3)}});k.box(f.frame((a+b)/2,out-.35),b-a,.7,y-.02,y+.3);battle(f.part(0,f.long,out),y+.25,{a,b});dark(f.part(0,f.long),(a+b)/2,y-.75,b-a,.7,'#8b7f69')}
  function crown(ring,y,{out=.6}={}){const R=pos(grow(ring,out));k.using({ink:STONE},()=>{k.corbels(pos(ring),y-1.7,{out,high:1.7,wide:.38,every:.95});k.solid(R,y-.05,y+.28,{top:[PAVE,PAVING]});k.parapet(R,y+.26,{thick:.45,breast:.8,high:.95,merlon:1.35,gap:.8,loops:false})});loose('#4a4236',DARK,()=>k.band(pos(ring),0,k.lengthOf(pos(ring)),-.02,.02,y-1.3,y-.05))}
  const cross=(f,u,y,w=1.2,h=1.9,own={})=>o.cross(f,u,y,w,h,{n:w>.9?2:1,cross:w>.9?[.55]:[],rim:.15,post:.14,panes:h>1.5?3:0,deep:.4,...own})
  /** Two lights under small trefoil arches with a slender shaft between them. */
  const twin=(f,u,y,h=1.9)=>{loose(TRIM,PLAIN,()=>{for(const s of [-.42,.42])m.arch(f,u+s,y+h-.36,y+h-.36,.4,.1,.06,6);block(f,u-1,u+1,y-.18,y,.14)});loose(GREY,PLAIN,()=>k.column(...f.at(u,-.08),.08,y,y+h-.3,{n:6}));return [-.42,.42].map(s=>[f.at(u+s),y,'round',.68,h,.42,'pane'])}
  /** A round turret on a stem: r, foot of the stem, foot of the shaft, eaves, tip. */
  function turret(x,z,r,[y0,y1,y2,y3],{ink=STONE,eyes=true,roof=LAUZE,holes=[]}={}){
    k.using({ink,kind:PLAIN},()=>{for(let i=0;i<5;i++){const q=a=>.15+(r-.1)*Math.sin(a*Math.PI/2);k.cone(x,z,q(i/5),q((i+1)/5),y0+(y1-y0)*i/5,y0+(y1-y0)*(i+1)/5,14)}})
    k.using({ink},()=>k.solid(round(x,z,r,18),y1-.05,y2));loose(TRIM,PLAIN,()=>k.cone(x,z,r+.1,r+.1,y1-.1,y1+.12,18))
    if(eyes)for(let b=20;b<360;b+=60){const f=side(x,z,r*.985,b,1);dark(f,.5,y2-.75,.42,.55)}for(const [b,y] of holes)dark(side(x,z,r*.985,b,1),.5,y,.18,1)
    k.using({ink:roof,kind:SLATE,loose:'roof'},()=>k.cone(x,z,r+.28,0,y2,y3,18));loose('#8c8577',PLAIN,()=>k.cone(x,z,.16,.05,y3-.3,y3+.4,6))
  }
  const roof=(c,r,s,y,top,own={})=>o.hip(c,r,s,y,top,{ink:LAUZE,kind:SLATE,ridge:'#8f8778',over:.3,gables:[0,0],...own})
  const sheet=(ink,kind,...q)=>k.using({ink,kind},()=>o.up(...q))
  const stack=(x,z,a,b,y0,y1)=>{k.using({ink:GREY},()=>k.box({x,z,ux:0,uz:-1,turn:0},a,b,y0,y1));loose(TRIM,PLAIN,()=>k.box({x,z,ux:0,uz:-1,turn:0},a+.2,b+.2,y1-.4,y1-.15))}
  return {spot,rampart,dark,slit,battle,mass,hoard,crown,cross,twin,turret,roof,sheet,stack}
}

function keep(k,m,o,{spot,dark,slit,mass,cross,turret,roof,hoard,battle}){
  const {loose,block}=m
  k.using(story(['Keep','Bergfried'],['The oldest part of the castle: a massive square tower of the 12th century with few openings. In its early days a ladder led to a door on the first floor.','Der älteste Teil der Burg: ein mächtiger viereckiger Turm des 12. Jahrhunderts mit wenigen Öffnungen. Anfangs führte eine Leiter zu einer Tür im ersten Stock.']),()=>{
    const R=[[-14.7,-15],[-13.6,-5.8],[-2,-8.4],[-3.8,-18]],b={battle:{wide:1.8,gap:1.05,breast:.6,high:1.2}}
    mass(R,-7,23.6,[{...b,open:f=>cross(f,4.4,16.6,1.3,1.8),on:f=>{slit(f,4.8,5);dark(f,2.4,13.6,.3,.35);dark(f,1.6,11.4,.3,.35)}},b,b,{...b,open:f=>[],on:f=>{for(const [u,y] of [[4,11],[6.4,5],[8.8,3.4]])slit(f,u,y,1.3);dark(f,4.4,.2,.45,.8);dark(f,7.6,-.6,.45,.8);k.using({ink:TRIM},()=>{block(f,6.4,8.4,15.4,18,1.1);loose(STONE,PLAIN,()=>{for(const u of [6.6,7.4,8.2])for(let j=0;j<3;j++)block(f,u-.17,u+.17,14.2+j*.4,14.62+j*.4,.36*(j+1))})});dark(f.part(0,f.long,1.1),7.4,16.6,.3,.45)}}],{ink:GREY})
    // The square stair tower with its broad foot
    const T=[[-15.4,-8],[-15,-5],[-12,-5.4],[-12.4,-8.3]],fs=mass(T,-7,28.6,[{on:f=>{slit(f,1.5,21.4,.7);slit(f,1.5,14,.8);dark(f,1.5,27.4,.9,.9)}},{on:f=>{for(const y of [8,18,23])slit(f,1.4,y,.8);dark(f,1.5,27.4,.9,.9)}},{on:f=>dark(f,1.5,27.4,.9,.9)},{on:f=>dark(f,1.5,27.4,.9,.9)}],{ink:GREY});roof(T,[-13.7,-6.7],[-13.7,-6.7],28.6,32.4,{over:.35})
    k.using({ink:GREY},()=>{const w=face([-15.35,-8],[-14.45,-3.2]);k.solid(pos([w.at(0),w.at(4.9),w.at(4.9,-1.2),w.at(0,-1.2)]),-7,7.6);k.quad(spot(w,3,0,7.6),spot(w,4.9,0,7.6),spot(w,3,0,10.4),spot(w,3,0,10.4));k.quad(spot(w,4.9,0,7.6),spot(w,4.9,-1.2,7.6),spot(w,3,-1.2,10.4),spot(w,3,0,10.4))});void fs
  })
  k.using(story(['North front','Nordseite'],['A wall with merlons joins the keep to the residence. A turret hangs at its corner.','Eine Mauer mit Zinnen verbindet den Bergfried mit dem Wohnbau. An ihrer Ecke hängt ein Erkerturm.']),()=>{
    const R=[[-3.9,-18],[-1.8,-6.6],[9.4,-9.6],[9.8,-12],[6.2,-13.4],[1.9,-19]];mass(R,-10,16.4,[{},{open:f=>[...cross(f,3,8.4),...cross(f,6.4,8.4),...cross(f,3,3.6),...cross(f,6.4,3.6)]},{},{battle:true},{battle:true,open:f=>[...cross(f,3.4,5.8,1.5,2.1),...cross(f,5.8,11.6,.9,1.4),...cross(f,6,5.6,.9,1.5)],on:f=>slit(f,1,5)},{battle:true,open:f=>[...cross(f,3.4,8.6,.9,1.6),[f.at(2.6),1.4,'round',.8,1.7,.5,'dark']]}])
    turret(1.4,-19.4,1.55,[4.4,7.6,19,23.2],{holes:[[20,14],[300,15],[40,10]]})
    loose(OAK,WOOD,()=>k.box({x:-1.4,z:-19.6,ux:.94,uz:.34,turn:0},2.6,1.6,1.4,3.2))
  })
}

function yard(k,m,o,{mass,cross,hoard,slit,dark,crown,turret,battle,spot}){
  const {loose}=m
  k.using(story(['West curtain','Westmauer'],['The wall between the keep and the southern tower. Its breastwork stands out on corbels, so that stones could be dropped through the gaps. Behind it lies the State Room, where in the 14th century the four barons of Périgord met.','Die Mauer zwischen Bergfried und Südturm. Ihre Brustwehr ragt auf Kragsteinen vor, durch die Lücken konnte man Steine werfen. Dahinter liegt der Staatssaal, in dem sich im 14. Jahrhundert die vier Barone des Périgord trafen.']),()=>{
    const R=[[-14.2,-5.6],[-12.3,5.6],[2.6,7.6],[2.4,2],[.6,-7],[-3,-8]],f=mass(R,-10,14.4,[{open:f=>[...cross(f,6,4.6,1.4,2.8)],on:f=>{slit(f,9.2,4.6);dark(f,9,9.6,.4,.5);dark(f,3,1.6,.35,.4)}},{},{battle:true},{open:f=>[...cross(f,3,8.6),...cross(f,6,8.6),...cross(f,3,3),...cross(f,6,3)],battle:true},{},{}])[0]
    k.using({ink:STONE},()=>hoard(f,14.5,{a:2.2,b:f.long-.2}))
  })
  k.using(story(['South tower','Südturm'],['A slender square tower with a crown on corbels stands above the entrance to the castle.','Ein schlanker viereckiger Turm mit einem Zinnenkranz auf Kragsteinen steht über dem Eingang der Burg.']),()=>{
    const R=[[-12.9,5.2],[-11.8,11.8],[-6,10.8],[-7,4.4]];mass(R,-10,22.3,[{open:f=>[[f.at(4.4),0,'point',1.4,3.2,.6,'door'],[f.at(2.7),10.4,'round',.6,1.8,.4,'pane']],on:f=>{slit(f,3.4,7.4);slit(f,3.4,4.4,1.2);slit(f,3.6,15.4,.9)}},{open:f=>twin(f,3,17),on:f=>{}},{},{on:f=>slit(f,3,17)}],{ink:GREY});crown(R,22.6)
    k.using({ink:GREY},()=>k.solid(round(-7.4,9.8,.9,10),22.6,25.2));k.using({ink:LAUZE,kind:SLATE,loose:'roof'},()=>k.cone(-7.4,9.8,1.15,0,25.2,27.4,12))
    function twin(f,u,y){loose(TRIM,PLAIN,()=>{for(const s of [-.4,.4])m.arch(f,u+s,y+1.5,y+1.5,.38,.1,.06,6)});return [-.4,.4].map(s=>[f.at(u+s),y,'round',.62,1.8,.4,'pane'])}
    turret(-12.4,11.9,1,[9.4,11,13,13.05],{eyes:false,roof:GREY})
  });void spot;void battle
}

function bastion(k,m,o,{mass,cross,twin,slit,dark,turret,battle,spot,stack}){
  const {loose,block}=m
  k.using(story(['South bastion','Südbastion'],['The southern end of the castle stands on a spur of rock high above the river. Turrets hang at its corners.','Das südliche Ende der Burg steht auf einem Felssporn hoch über dem Fluss. An seinen Ecken hängen Erkertürme.']),()=>{
    const R=[[-17.9,11.8],[-14,25.8],[-11.6,26.2],[-6.9,19.8],[-7.4,11.2]],pal={battle:{wide:.9,gap:.5,breast:.7,high:.6,sharp:true}}
    const fs=mass(R,-16,15.6,[{battle:{wide:1.3,gap:.7,breast:.6,high:.8},open:f=>[...twin(f,5.4,1.6),...twin(f,7.5,1.6),...twin(f,11.4,1.6),...twin(f,4.4,6.6),...twin(f,7.7,6.6),...twin(f,12.4,6.6),...twin(f,6.1,11.2),[f.at(12.6),-1,'round',.7,1.7,.4,'pane'],[f.at(3.6),-7,'point',2.9,4.8,1.6,'wall'],[f.at(8.8),-7,'point',2.9,4.8,1.6,'wall']],on:f=>{loose(TRIM,PLAIN,()=>block(f,0,f.long,6,6.18,.1));slit(f,11.2,-.4)}},{...pal},{...pal,open:f=>[...cross(f,3.4,12,.9,1.3),...cross(f,2.8,6.4,1.4,1.8)],on:f=>{const g=f;loose(TRIM,PLAIN,()=>block(f,0,f.long,6.2,6.36,.1));dark(g,.9,-.6,.16,1.1)
      for(const [a,b,y0,y1] of [[4.6,7.4,3.4,7.6],[1.8,4.2,-.4,2.8]]){k.using({ink:GREY},()=>block(f,a,b,y0,y1,1));loose(STONE,PLAIN,()=>{for(const u of [a+.2,(a+b)/2,b-.2])for(let j=0;j<3;j++)block(f,u-.17,u+.17,y0-1.2+j*.4,y0-.78+j*.4,.33*(j+1))});dark(f.part(0,f.long,1),(a+b)/2,y0+1.6,.35,.5)}}},{...pal,open:f=>[...cross(f,4,11,1,1.6),...cross(f,4,6.4,1.1,1.6),...cross(f,4,2,.7,1.4)]},{}])
    turret(-17.3,12.6,1.45,[4.8,8,17.6,21],{holes:[[260,14],[300,11]]})
    for(const [x,z] of [[-13.4,25.6],[-7.6,20]]){turret(x,z,1.15,[8,9.8,15.9,16],{eyes:false,roof:GREY});for(let i=0;i<7;i++){const [a,b]=round(x,z,.95,7)[i];loose(GREY,PLAIN,()=>k.cone(a,b,.3,.03,16.3,17.4,4));k.using({ink:STONE},()=>k.solid(round(x,z,1.15,18),15.9,16.4))}}
    stack(-14.6,13.6,2,1.3,15,19);void fs
    // The lower part beside it, set back
    mass([[-7.2,10.8],[-7,18],[-3.2,15.6],[-3.4,7.6]],-16,12.6,[{},{open:f=>[...cross(f,2.2,9.2,1,1.6),...cross(f,2.2,5,1.1,1.5),...cross(f,2.2,1.4,.8,1.4)],battle:{wide:.8,gap:.5,breast:.5,high:.6,sharp:true}},{},{}]);k.using({ink:GREY},()=>k.solid(round(-7,14.4,.8,10),9,16.6))
  });void spot;void battle
}

function residence(k,m,o,{mass,cross,slit,dark,turret,roof,sheet,stack,spot}){
  const {loose,block}=m
  k.using(story(['Residence','Wohnbau'],['The southern and eastern wings were altered in the 16th century, and a turret on a stem was added at the corner. In the 17th century a straight staircase and painted rooms followed.','Süd- und Ostflügel wurden im 16. Jahrhundert umgebaut, an der Ecke kam ein Erkerturm hinzu. Im 17. Jahrhundert folgten eine gerade Treppe und bemalte Räume.']),()=>{
    // Gabled house towards the river
    const G=[[-3.6,7.4],[-3.4,15],[.9,13.8],[2.2,6.6]];mass(G,-18,12.6,[{},{open:f=>[...cross(f,1.15,5.2,1.4,2.7),...cross(f,3.35,5.2,1.4,2.7)],on:f=>{loose(TRIM,PLAIN,()=>m.arch(f,2.2,-.4,1.8,1.15,.22,.08,10));slit(f,2.2,.4,1.5);k.using({ink:STONE},()=>m.gable(f,12.55,17.2,{thick:.5}));dark(f,1.6,12.7,.22,1.5);dark(f,2.9,12.7,.22,1.5)}},{},{}],{top:undefined});roof(G,mix(G[3],G[0],.5),mix(G[1],G[2],.5),12.6,17,{gables:[1,1],over:.1})
    // South wing
    const S=[[1,6.4],[.9,13.7],[16.4,10.4],[15.6,4]];mass(S,-18,13.2,[{},{open:f=>[4.6,11.2].flatMap((u,i)=>[...cross(f,u,9.4,1.5,2.4),...cross(f,u,5,1.5,2.3),...cross(f,u+(i?.2:.7),1.4-(i?0:.2),1,i?1.7:1.2,{n:1,cross:[]})])},{},{}]);const s=[S[1],S[2],S[3],S[0]].map((q,i)=>i===2?[15.4,4.6]:q);roof([S[1],S[2],[15.8,4.6],[1,6]],[2.4,8.9],[12.6,7.2],13.2,19.4,{ink:TILE,kind:TILES});void s
    // East wing with its bent outer wall
    const E=[[7.2,-10.2],[9.2,6.6],[16.2,9.6],[17.4,3.4],[17.1,-2.4],[15.2,-9.4],[12.6,-13.6]],win=ys=>f=>{const n=Math.max(1,Math.floor(f.long/2.6)),q=[];for(let i=0;i<n;i++)for(const [y,h] of ys)if(!(y<8&&i%2))q.push(...cross(f,f.long*(i+.5)/n,y,1.3,h));return q},ew=win([[9.4,2],[4,2]])
    mass(E,-14,12.4,[{},{},{open:f=>cross(f,3,9.4,1.3,2)},{open:ew},{open:f=>[...ew(f),...cross(f,6.2,-1.2,.7,1.2)]},{open:ew},{}]);const r0=[10.2,-9.4],r1=[13,5.4],up=q=>at(q,12.3),A=q=>[q[0]+(q[0]-11)*.04,q[1]];k.using({ink:TILE,kind:TILES},()=>{const e=E.slice(2).map(A),h=[1,.8,.42,.08,0].map(t=>mix(r0,r1,t));for(let i=0;i<4;i++)o.up(up(e[i]),up(e[i+1]),at(h[i+1],18),at(h[i],18));o.up(up(E[0]),up(E[1]),at(r1,18),at(r0,18));o.up(up(e[4]),up(E[0]),at(r0,18));o.up(up(E[1]),up(e[0]),at(r1,18))});loose('#7f594e',PLAIN,()=>k.beam(at(r0,18.05),at(r1,18.05),.3,.2))
    turret(12.6,-13.2,1.4,[3.6,6.4,16.4,20.4],{holes:[[20,11],[80,13]]})
    // The corner turret: smooth shaft with rings and small windows under a cap of stone
    const [x,z]=[16.3,9.9];turret(x,z,1.35,[1.2,3.6,17.2,17.3],{eyes:false,ink:TRIM});loose(TRIM,PLAIN,()=>{for(const y of [8,12.4,16.8])k.cone(x,z,1.5,1.5,y,y+.22,18);for(const b of [150,90])for(const y of [4.8,9.4,13.8]){const f=side(x,z,1.33,b,1);dark(f,.5,y,.55,1.3);m.arch(f,.5,y,y+1.1,.32,.12,.08,6)}});k.using({ink:LAUZE,kind:SLATE,loose:'roof'},()=>{for(let i=0;i<4;i++)k.cone(x,z,1.5*Math.cos(i*.393),i===3?0:1.5*Math.cos((i+1)*.393),17.2+1.7*Math.sin(i*.393),17.2+1.7*Math.sin((i+1)*.393),18)});loose('#8c8577',PLAIN,()=>k.cone(x,z,.18,.04,18.8,19.8,6))
    // Rooms around the inner court
    mass([[1.4,-3],[2.6,6.8],[9.2,6.6],[7.8,-4]],-6,10.6,[{},{},{},{open:f=>[...cross(f,2,6.4),...cross(f,4.6,6.4),[f.at(3.3),.2,'round',1.4,2.4,.6,'door']]}]);sheet(TILE,TILES,at([1.2,-3.2],10.5),at([2.4,6.8],10.5),at([9.2,6.8],13.4),at([8,-4.2],13.4));k.using({ink:PAVE,kind:PAVING},()=>k.lid(pos([[-.5,-8],[1.2,-2.6],[8,-3.6],[7,-10]]),.1))
    stack(3.4,8.8,1.9,1.3,14,20.8);stack(1.9,3.4,2.4,1.1,10,17.2);stack(13.6,5.2,1.3,1.6,15,20.2)
    // Steps of stone that lean against the rock below the southern fronts
    const f=face([-4.6,16.4],[13.4,11.8]);k.using({ink:STONE},()=>{for(let i=0;i<16;i++)k.solid(pos([f.at(0,.2+i*.34),f.at(f.long-i*.1,.2+i*.34),f.at(f.long-i*.1,-3),f.at(0,-3)]),-17,-1.2-i*.72)})
  });void spot;void block
}

function walls(k,m,o,{rampart,mass,cross,roof,battle,dark}){
  const {loose}=m
  k.using(story(['North curtain and yard','Nordmauer und Hof'],['A wall with merlons runs along the ditch from the castle to the far corner of the yard. A long building with a tiled roof leans against it.','Eine Mauer mit Zinnen läuft am Graben entlang von der Burg bis zur fernen Ecke des Hofs. An ihr lehnt ein langer Bau mit Ziegeldach.']),()=>{
    rampart([[-37.4,-58.4,6.4,4.6,-11,-3],[-25.4,-49.4,6.2,4.4,-11,-3],[-13.6,-39.8,6,4.2,-11,-4],[-4.6,-28.4,5.8,4,-12,-4],[-1,-20,5.8,4,-8,-4]],{thick:1.2,merlon:1.5,gap:.8,holes:0,ink:STONE,low:[OLD,RUBBLE]})
    rampart([[3.6,-26,1.6,-.4,-10,-3],[8.2,-19.6,1.4,-.6,-10,-3],[10.4,-13,1.4,-.6,-10,-3]],{thick:.8,merlon:1.3,gap:.7,holes:0});rampart([[-2.4,-25.6,1.6,-.4,-10,-3],[3.6,-26,1.6,-.4,-10,-3]],{thick:.8,merlon:1.3,gap:.7,holes:0})
    const B=[[-40.4,-46.4],[-20.4,-31.8],[-14.6,-39.4],[-35.6,-54.6]];mass(B,-7,3.6,[{open:f=>[4,9,14,19].flatMap((u,i)=>i===2?[[f.at(u),-2.6,'round',2.2,3,.5,'door']]:cross(f,u,-.6,1.2,1.7))},{open:f=>[[f.at(4.6),-3.8,'round',2.4,3.4,.5,'door'],...cross(f,2,-2.4,.9,1.4),...cross(f,7.6,-2.4,.9,1.4)]},{},{}],{ink:STONE});roof(B,mix(B[3],B[0],.5),mix(B[1],B[2],.5),3.78,10.1,{ink:TILE,kind:TILES,gables:[0,1],over:.3});k.using({ink:STONE},()=>{const g=face(B[1],B[2]);k.tri(at(g.at(0),3.5),at(g.at(g.long),3.5),at(g.at(g.long/2),9.9),[[0,0],[9,0],[4,6]])})
    k.using({ink:STONE},()=>k.solid(round(-37.6,-57.4,2.2,14),-12,8.4,{top:[PAVE,PAVING]}))
  })
  // `loose`: without the rock below them they would hang in the air in the small picture on the map.
  k.using({loose:true,...story(['Outer walls','Äußere Mauern'],['Two walls and a ditch guard the yard on the side of the plateau, where the rock gives no protection.','Zwei Mauern und ein Graben schützen den Hof zur Hochfläche hin, wo der Fels keinen Schutz bietet.'])},()=>{
    const low=[OLD,RUBBLE],plain={thick:.9,crown:false,ink:GREY,low}
    rampart([[-79,-1.6,-5,-6,-13,-6],[-69.6,-14.6,-5,-6,-13,-6],[-62.6,-27.4,-5,-6,-13,-6],[-60,-29.4,-5,-6,-13,-6]],{thick:1,merlon:1.4,gap:.8,holes:0,ink:GREY,low});rampart([[-57.6,-30.4,-6.6,-7.4,-13,-8],[-46.6,-59.6,-6.6,-7.4,-13,-8],[-38.4,-59.4,-6.6,-7.4,-13,-8]],plain)
    rampart([[-68,-5.4,0,-.6,-9,-1],[-61.6,-22.6,0,-.6,-9,-1],[-50,-37,0,-.8,-9,-1.6],[-38.2,-57,.2,-.8,-9,-2]],plain)
    rampart([[-80,-61,-12.4,-13,-22,-13],[-71.4,-69.2,-12.4,-13,-21,-13],[-57.6,-69.8,-12.4,-13,-20,-13],[-45.6,-64.4,-12.4,-13,-18,-13]],plain);rampart([[-45,-64.8,-4.4,-5,-18,-5],[-27.4,-70,-4.4,-5,-17,-5],[-15.6,-59.4,-4.4,-5,-14,-5],[-15.6,-55.6,-4.4,-5,-13,-5],[-20,-52.4,-4.6,-5.2,-13,-5.4]],plain)
    // Parapet above the rock
    rampart([[-16.4,11.6,1,0,-9,-.2],[-30,12.6,.9,0,-9,-.2],[-50.4,15.6,.9,0,-9,-.2]].reverse(),plain)
    rampart([[-48.6,-25.4,-.2,-.9,-6,-1.2],[-37,-20.6,-.2,-.9,-6,-1.2],[-15.6,-12.6,-.2,-.9,-6,-1.2]].reverse(),{...plain,thick:.6});rampart([[-50.6,15.6,.6,0,-9,-.2],[-48.6,-25.4,.4,0,-9,-.2]],{...plain,thick:.7});k.using({ink:GREY,kind:RUBBLE},()=>k.solid(pos([[-63,-22.4],[-65.4,-15.4],[-56,-12.6],[-54,-19.6]]),-8,3))
    // Below the castle: the long wall on the edge of the cliff
    rampart([[-9.4,33.4,-13.6,-14.6,-24,-14.6],[-2,31.4,-13.6,-14.6,-24,-14.6],[17,27.8,-12.4,-13.4,-24,-13.6]],{...plain,ink:STONE});rampart([[17,25.6,-11,-12,-22,-12],[31,27.6,-11,-12,-22,-12],[43.8,29.6,-11,-12,-22,-12],[48.6,23.6,-10.4,-11.4,-20,-12]],{...plain,ink:STONE})
  });void loose;void battle;void dark
}

/** The limestone face below the castle in layers, on the heights of the survey, and the crags that carry the southern bastion. */
function cliff(k,p,ground,data){
  const n2=(a,b)=>Math.sin(a*1.7+Math.sin(b*2.3))*.5+Math.sin(a*.63-b*.9+1.3)*.5
  // The colour runs smoothly from corner to corner: ochre, grey where water runs down, darker under the ledges.
  const warm=[200,178,142],grey=[172,162,144],tint=([x,y,z],dark)=>{const g=Math.max(0,Math.min(1,.45+n2(x*.09,y*.05)*.6+Math.sin(x*.9+y*.12)*.14)),l=1-dark*.13+Math.sin(y*.7+x*.03)*.03+Math.sin(x*1.9+y*2.7+z)*.02;return '#'+warm.map((v,i)=>Math.round(Math.min(255,(v+(grey[i]-v)*g)*l)/3)*3).map(v=>v.toString(16).padStart(2,'0')).join('')}
  const four=(a,b,c,d,dark=0)=>{const q=[a,b,c,d].map(p=>[p[0],p[1],tint(p,dark)]);k.using({ink:'#bba780',kind:PLAIN,loose:true},()=>{k.tri(a,b,c,[q[0],q[1],q[2]]);k.tri(a,c,d,[q[0],q[2],q[3]])})}
  k.using(story(['The cliff','Der Fels'],['A cliff of limestone falls steeply from the castle to the village and the river Dordogne.','Eine Wand aus Kalkstein fällt von der Burg steil zum Dorf und zum Fluss Dordogne ab.']),()=>{
    // Beds of rock run level through all columns: a high face, then a narrow ledge.
    const cols=[],beds=[];for(let y=0,i=0;y>-76;i++){const h=1.6+3.2*Math.abs(Math.sin(i*2.4))**2;beds.push([y,i%3===1?1.1:i%3?.35:.75],[y-h,i%3===1?.95:i%3?.1:.55]);y-=h+.35}
    for(let x=-104;x<=112;x+=1.9){let best=null,run=null;const end=()=>{const d=run&&ground(x,run[0])-ground(x,run[1]);if(run&&(!best||d>best[2]))best=[...run,d];run=null};for(let z=14;z<76;z+=1){if(ground(x,z)-ground(x,z+1.6)>1.7)run=[run?run[0]:z,z+1.6];else if(run&&z-run[1]>2.5)end()}end();cols.push(best&&best[2]>9?[x,ground(x,best[0]),ground(x,best[1]),best[0],best[1]]:null)}
    const foot=(c,y)=>{const [x,,,z0,z1]=c;let z=z0;while(z<z1&&ground(x,z)>y)z+=.25;return z},Z=cols.map(c=>c&&beds.map(([y])=>foot(c,Math.max(c[2],Math.min(c[1],y)))))
    const point=(c,i)=>{const col=cols[c],[x,hi,lo]=col,[y,o]=beds[i];let z=0,w=0;for(const [d,g] of [[0,2],[-1,1],[1,1]])if(Z[c+d]&&Math.abs(Z[c+d][i]-Z[c][i])<5){z+=Z[c+d][i]*g;w+=g}const inside=y<hi-.4&&y>lo+.4,yy=Math.max(lo-.4,Math.min(hi+.1,y+Math.sin(x*.21+i)*.3+n2(x*.05,i*1.3)*1.1));return [x+Math.sin(i*1.9+x*2)*.4,yy,z/w+(inside?.6+o*1.35*(.55+.6*n2(x*.13,i*.7))+n2(x*.17,y*.07)*1.7+Math.sin(x*1.7+i*.6)*.28:-.7)]}
    for(let c=0;c<cols.length-1;c++){const a=cols[c],b=cols[c+1];if(!a||!b||Math.abs(a[3]-b[3])>8&&Math.abs(a[4]-b[4])>8)continue;for(let i=0;i<beds.length-1;i++){const q=[point(c,i),point(c,i+1),point(c+1,i+1),point(c+1,i)];if(q[0][1]-q[1][1]<.02&&q[3][1]-q[2][1]<.02||Math.abs(q[0][2]-q[3][2])>4||a[0]>40&&a[0]<58&&beds[i][0]>-20)continue;four(...q,i%2?.5:0)}}
    for(const [x,z,rx,rz,y0,y1,seed] of [[-13,27.4,5,4.4,-36,-7.4,1],[-9.4,24.8,4.8,3.4,-34,-8.8,4],[-5.4,21.6,3.2,3.2,-30,-10,7],[-15.8,24.4,2.6,3,-30,-5.8,9],[15.6,20.4,2.4,4.4,-26,-6.4,12],[16.4,25.6,1.9,2.8,-30,-9,15]]){
      const M=17,L=18,q=(i,j)=>{const t=i/L,b=Math.floor(i/2),y=i===L?y1+Math.sin(j*2.1+seed)*.5+Math.sin(j*.8+seed)*.5:y0+(y1-y0)*((b+(i%2?.86:0))/(L/2)),a=(j%M)/M*Math.PI*2,w=(1.25-.33*t)*(i===L?.8:1)*(1+Math.sin(b*2.7+seed)*.07+(i%2?-.03:.03)+Math.sin(a*3+seed+b*.5)*.17+Math.sin(a*5+seed*2+b*1.7)*.1+Math.sin(a*8+seed*3)*.09);return [x-Math.sin(a)*rx*w+Math.sin(b*1.9+seed)*.5,y+(i&&i<L?Math.sin(a*2+seed+b*2.2)*.45:0),z-Math.cos(a)*rz*w+Math.cos(b*2.6+seed)*.4]}
      for(let i=0;i<L;i++)for(let j=0;j<M;j++)four(q(i,j),q(i,j+1),q(i+1,j+1),q(i+1,j),.75);k.using({ink:'#7f8458',kind:LEAVES,loose:true},()=>{for(let j=0;j<M;j++)k.tri(q(L,j),q(L,j+1),[x,y1+.6,z],[[0,0],[1,0],[1,1]])})}
  })
  // Bushes on the edge and trees on the slope below, after photographs
  let r=7;const roll=()=>(r=(r*16807)%2147483647)/2147483647,near=(x,z)=>data.some(b=>!b.skip&&b.foot.some(f=>within(f,x,z)||f.some(q=>Math.hypot(q[0]-x,q[1]-z)<4.5))),leaf=['#4d6635','#5c7340','#435b2f','#677c46']
  for(const [x0,x1,z0,z1,n,h,kind] of [[-46,-20,24,33,16,3,'bush'],[20,60,31,36,22,3,'bush'],[52,108,20,40,26,5,'round'],[-88,108,52,70,60,5.5,'round'],[-88,108,46,60,40,2.6,'bush']])for(let i=0;i<n;i++){const x=x0+roll()*(x1-x0),z=z0+roll()*(z1-z0),y=ground(x,z);if(near(x,z)||Math.abs(ground(x,z+1.5)-y)>2.6)continue;p.tree(x,z,{kind,h:h*(.7+roll()*.6),ink:leaf[Math.floor(roll()*4)]})}
}

function barbican(k,m,o,{rampart,mass,cross,roof,dark,slit,spot}){
  const {loose,block}=m,low=[OLD,RUBBLE],plain={thick:1,crown:false,ink:GREY,low}
  k.using(story(['Barbican','Barbakane'],['An outwork that guards the main entrance. What stands today dates from the 14th century.','Ein Vorwerk, das den Haupteingang schützt. Der heutige Bau stammt aus dem 14. Jahrhundert.']),()=>{
    const R=[[23.8,-25],[24.6,-16],[34.4,-17],[33.4,-26.2]];mass(R,-14,3.2,[{open:f=>[[f.at(4.8),-9,'round',2.8,4,.8,'dark'],...cross(f,4.8,-2.6,1.3,2.2)],on:f=>{dark(f,2.8,2,1,.8);dark(f,6.4,2,1,.8);loose(OAK,WOOD,()=>{const g=f.part(0,f.long,-.3);for(let i=0;i<6;i++)block(g,3.5+i*.52,3.62+i*.52,-9,-5.4,.1);for(const y of [-8,-7,-6])block(g,3.4,6.2,y,y+.12,.12)})}},{on:f=>{for(const u of [2.4,5,7.6])dark(f,u,2,.9,.8)},open:f=>[[f.at(3),-3.8,'rect',.9,1.9,.5,'door']]},{open:f=>[[f.at(4.8),-12,'point',2.4,4.8,1.2,'dark']],on:f=>{slit(f,3.4,-4.6,1.6);slit(f,6,-4.6,1.6);dark(f,2.8,2,1,.8);dark(f,6.4,2,1,.8);loose(TRIM,PLAIN,()=>block(f,3.2,6.4,-6.7,-6.5,.08))}},{on:f=>{for(const u of [2.4,5,7.6])dark(f,u,2,.9,.8)}}])
    roof(R,[29,-22],[29.2,-20],3.2,8.7,{over:.75})
    // Slanting walls with a palisade
    const line=(pts,own)=>rampart(pts,{...plain,...own}),pal=pts=>loose('#8d7f6b',WOOD,()=>{for(let i=0;i<pts.length-1;i++){const f=face(pts[i].slice(0,2),pts[i+1].slice(0,2)),n=Math.round(f.long/.36);for(let j=0;j<n;j++){if(j%11>8)continue;const u=(j+.5)*f.long/n,[x,z]=f.at(u,.4),y=pts[i][2]+(pts[i+1][2]-pts[i][2])*u/f.long;k.cone(x,z,.17,.04,y-.2,y+1.4+Math.sin(j*3.7)*.2,4,{under:false})}}})
    const N=[[4.2,-42.4,-4.4,-5,-13,-5.4],[29,-40.6,-3.4,-4,-14,-5],[33.2,-27,-3.4,-4,-14,-5]],E=[[34.8,-17,-4,-4.6,-14,-5.4],[39.4,2.6,-4.2,-4.8,-14,-5.4],[43.4,2.8,-4.6,-5.2,-14,-5.8],[50,8,-5,-5.6,-14,-6],[47.4,22.8,-5.4,-6,-14,-6.4],[43.4,22.6,-5.4,-6,-14,-6.4]];line(N);line(E);pal(N);pal(E)
    line([[43.2,22.4,-6,-6.6,-12,-6.4],[42.4,8.8,-5.6,-6.2,-12,-6],[29,9,-5,-5.6,-12,-5.6],[24.6,-15,-5,-5.6,-12,-5.6]],{thick:.7});line([[23.6,-24.6,-3.6,-4.2,-11,-4.6],[22.6,-30.6,-3.6,-4.2,-11,-4.6],[3.6,-34.4,-4,-4.6,-10,-5]],{thick:.7})
    const H=[[4.6,-41.4],[5,-35.4],[25.4,-30.8],[27.4,-38.8]];mass(H,-10,-3.6,[],{ink:GREY});roof([H[1],H[2],H[3],H[0]],mix(H[0],H[1],.4),mix(H[2],H[3],.6),-3.6,-1.9,{ink:TILE,kind:TILES,over:.2,gables:[1,1]})
    // Lawn walls around the guard's yard
    line([[39.6,-40,-10,-10.6,-14,-10.8],[42,-26.6,-10,-10.6,-14,-10.8],[34.6,-20.4,-10,-10.6,-14,-10.8]],{thick:.5})
  });void spot
}

function chapel(k,m,o,{mass,cross,roof,slit,dark,stack}){
  const {loose}=m
  k.using(story(['Castle church','Burgkirche'],['A plain church with a steep roof of stone slabs stands beside the castle on the edge of the rock.','Eine schlichte Kirche mit steilem Steindach steht neben der Burg am Rand des Felsens.']),()=>{
    const R=[[-79.6,7],[-80,18],[-50.8,19.8],[-50.2,9.4]],lancet=(f,u,y,h=3.4)=>{loose(TRIM,PLAIN,()=>m.arch(f,u,y,y+h-.7,.55,.14,.06,6));return [[f.at(u),y,'point',.8,h,.5,'pane']]}
    mass(R,-16,4.2,[{open:f=>lancet(f,5.4,-1.4,4)},{open:f=>[5,12,19,26].flatMap(u=>lancet(f,u,-1.6)),on:f=>{for(const u of [1,8.6,15.6,22.6,28.4])m.buttress(f,u,1.3,-14,1.8,{out:1,low:1.4,cap:1.2})}},{open:f=>[...lancet(f,5.2,-.6),[f.at(5.2),5,'slit',.3,1,.4]]},{open:f=>[...lancet(f,8,-.6),[f.at(16),-3.6,'round',1.6,2.8,.5,'door']]}],{top:undefined})
    roof([R[1],R[2],R[3],R[0]],mix(R[0],R[1],.5),mix(R[2],R[3],.5),4.2,11.6,{gables:[1,1],over:.15});for(const [a,b] of [[R[2],R[3]],[R[0],R[1]]]){const f=face(a,b);k.using({ink:STONE},()=>{const T=[at(f.at(0),4.1),at(f.at(f.long),4.1),at(f.at(f.long/2),12)];k.tri(...T,[[0,0],[10,0],[5,8]]);k.tri(T[1],T[0],T[2],[[0,0],[10,0],[5,8]])});loose(GREY,PLAIN,()=>{k.beam(at(f.at(0),4.2),at(f.at(f.long/2),12.1),.6,.3);k.beam(at(f.at(f.long/2),12.1),at(f.at(f.long),4.2),.6,.3)});slit(f,f.long/2,6.6,1.6)}
    loose(GREY,PLAIN,()=>{const [x,z]=mix(R[2],R[3],.5);k.box({x,z,ux:0,uz:-1,turn:0},.25,.25,12,13.8);k.box({x,z,ux:0,uz:-1,turn:0},1,.2,12.9,13.15)})
    const S=[[-58,4],[-57.6,10],[-51.4,9.8],[-52,3.4]];mass(S,-9,2.6,[{open:f=>cross(f,3,-3,.8,1.4)},{},{open:f=>cross(f,3,-1,.8,1.4)},{open:f=>cross(f,3,-1,.8,1.4)}]);roof(S,mix(S[3],S[0],.5),mix(S[1],S[2],.5),2.6,6,{gables:[0,1]});mass([[-77.4,3.4],[-77.4,8],[-70,8.2],[-70,3.6]],-10,4,[{},{},{},{open:f=>cross(f,3.6,-2,.9,1.6)}],{ink:GREY,top:[LAUZE,SLATE]});mass([[-70,5.4],[-70,8.4],[-57.8,9],[-57.8,6]],-10,1.6,[],{ink:GREY,top:[LAUZE,SLATE]})
  });void dark;void stack
}

/** Small windows with shutters on the houses of the survey: rows on every wall that stands free. */
function houses(k,ground,data){
  const inside=(b,x,z)=>b.foot.some(r=>within(r,x,z)),near=data.filter(b=>!b.skip).map(b=>{const r=b.foot[0];return [b,Math.min(...r.map(p=>p[0])),Math.min(...r.map(p=>p[1])),Math.max(...r.map(p=>p[0])),Math.max(...r.map(p=>p[1]))]}),shut=['#8d9aa0','#9a8468','#7f8f80','#a9a294','#8a6a5a'],roll=(x,z)=>Math.abs(Math.sin(x*12.9+z*78.2)*43758.5)%1
  for(const [b] of near){const paint=shut[Math.floor(roll(b.foot[0][0][0],b.foot[0][0][1])*5)];for(const [kind,rings] of b.faces){
    if(kind!==1&&kind!==3)continue;const r=rings[0],lo=Math.min(...r.map(p=>p[1])),hi=Math.max(...r.map(p=>p[1]));let far=0,A,B;for(const p of r)for(const q of r){const d=Math.hypot(p[0]-q[0],p[2]-q[2]);if(d>far){far=d;A=[p[0],p[2]];B=[q[0],q[2]]}}
    if(far<2.4||hi-lo<3||Math.hypot((A[0]+B[0])/2,(A[1]+B[1])/2)>210)continue;let f=face(A,B);const m=f.at(far/2,.3);if(inside(b,...m))f=face(B,A);const n=Math.max(1,Math.floor(far/3.6)),c=f.at(far/2,1),soil=Math.max(lo,ground(...c));
    for(let i=0;i<n;i++)for(let s=0,y=soil+.9;y<hi-1.7;y+=3,s++){
      const u=far*(i+.5)/n,[x,z]=f.at(u,.6);if(near.some(([o,x0,z0,x1,z1])=>o!==b&&x>x0&&x<x1&&z>z0&&z<z1&&o.top>y+1&&inside(o,x,z)))continue
      const w=.42,h=1.35,t=roll(x+s,z),door=!s&&t<.35,q=(a,e,d)=>at(f.at(u+a,d),y+e);k.using({loose:true,ink:door?'#6f5844':'#4b5054',kind:door?WOOD:GLASS},()=>k.quad(q(-w,door?-.9:0,.03),q(w,door?-.9:0,.03),q(w,h,.03),q(-w,h,.03)));if(!door&&t>.45)k.using({loose:true,ink:paint,kind:WOOD},()=>{k.quad(q(-w*2.1,0,.05),q(-w,0,.05),q(-w,h,.05),q(-w*2.1,h,.05));k.quad(q(w,0,.05),q(w*2.1,0,.05),q(w*2.1,h,.05),q(w,h,.05))})
    }}}
}

export const castle=surveyed({
  id:'beynac',name:['Château de Beynac','Burg Beynac'],place:['France','Frankreich'],spot:[1.14549,44.84017],zero:162,survey:250,office:'fr',woods:[260,.1],park:210,reach:250,themes:[['4',['High and Late Middle Ages','Hoch- und Spätmittelalter']]],
  clear:clearOf(BARE),level:[[[[-47.6,-23],[-49.6,14.6],[-17.6,10.8],[-12,10.8],[-12,-4],[-14.4,-12]],0],[[[-.5,-8],[1.2,-2.6],[8,-3.6],[7,-10]],0]],
  look:{loose:true,wall:['#dfcfab',6],trim:'#e8dabb',eaves:0,finial:0,windows:null,chimneys:false,parts:[],paintRoof:(x,y,z)=>{const t=Math.sin(x*.31+z*.17)+Math.sin(z*.23-x*.11);return t>.9?['#a89c89',SLATE]:[t>.1?'#7c6656':t>-.8?'#6e5c50':'#8b6f5c',TILES]}},
  soil:{uGrass:'#6b8148',uDry:'#8a8c55',uSoil:'#93836a',uRock:'#c0ad8c',uTree:'#3f5733',uPath:'#c9bb9f'},
  table:[-14,0,84,168],home:[[-4,-13,6],152,7,180],mini:{view:[[-8,-4,0],160,22,190],foot:-34},
  sights:[[['Keep and yard','Bergfried und Hof'],[-10,11,2],285,5,58],[['River side','Flussseite'],[0,2,14],160,4,62],[['Above the Dordogne','Über der Dordogne'],[-10,-40,20],172,3,300],[['Barbican','Barbakane'],[24,-3,-20],62,10,60],[['North side','Nordseite'],[-6,4,-20],20,14,85],[['Castle church','Burgkirche'],[-62,0,12],190,8,80],[['From above','Von oben'],[-8,0,0],200,55,220]],
  more,
  about:['The ground, the outlines and the heights of walls, towers and roofs come from the laser survey of the French mapping agency. Fronts, windows, merlons and turrets are drawn by hand after photographs, the west side and the river side most closely. The walls around the inner court, the church and the buildings of the barbican are partly estimated. The cliff follows the laser heights, its layers of rock and the crags below the bastion are drawn after photographs. Houses of the village have measured shapes but simple windows. The inside is not shown.','Gelände, Umrisse und Höhen von Mauern, Türmen und Dächern stammen aus der Laservermessung des französischen Kartenamts. Fronten, Fenster, Zinnen und Erkertürme sind von Hand nach Fotografien gezeichnet, am genauesten die Westseite und die Flussseite. Die Wände um den Innenhof, die Kirche und die Bauten der Barbakane sind teilweise geschätzt. Der Fels folgt den Laserhöhen, seine Gesteinsschichten und die Klippen unter der Bastion sind nach Fotografien gezeichnet. Die Häuser des Dorfs haben gemessene Formen, aber einfache Fenster. Das Innere ist nicht zu sehen.'],
  stages:[[2026,['Today','Heute'],['The square keep, the curtain walls and the residence on the cliff, with the church, the barbican and the village by the Dordogne.','Der viereckige Bergfried, die Mauern und der Wohnbau auf dem Felsen, dazu Kirche, Barbakane und das Dorf an der Dordogne.']]],
  story:[['The rock above the Dordogne was probably fortified early in the Middle Ages. The lords of Beynac are known from the end of the 11th century. In the 12th century they built the square keep to control the river. Every boat that carried wine, wood or nuts needed their leave to pass. Richard the Lionheart gave the castle to his companion Mercadier. Later Simon de Montfort, leader of the crusade against the Albigensians, had walls and tower damaged.','Der Fels über der Dordogne war wohl schon im frühen Mittelalter befestigt. Die Herren von Beynac sind seit dem Ende des 11. Jahrhunderts bekannt. Im 12. Jahrhundert bauten sie den viereckigen Bergfried, um den Fluss zu beherrschen. Jedes Boot mit Wein, Holz oder Nüssen brauchte ihre Erlaubnis zur Durchfahrt. Richard Löwenherz gab die Burg seinem Gefährten Mercadier. Später ließ Simon de Montfort, der Anführer des Kreuzzugs gegen die Albigenser, Mauern und Turm beschädigen.'],
    ['In the Hundred Years’ War the Dordogne was the border between the lands of the crowns of France and England. By the Treaty of Brétigny Beynac came under English rule, but in 1368 it sided with Charles V of France. It was the seat of one of the four baronies of Périgord. In the 16th and 17th centuries the lords turned the south and east wings into a comfortable house. The castle has been a protected monument since 1944.','Im Hundertjährigen Krieg war die Dordogne die Grenze zwischen den Gebieten der Kronen Frankreichs und Englands. Durch den Vertrag von Brétigny kam Beynac unter englische Herrschaft, stellte sich aber 1368 auf die Seite Karls V. von Frankreich. Hier saß eine der vier Baronien des Périgord. Im 16. und 17. Jahrhundert machten die Herren Süd- und Ostflügel zu einem bequemen Wohnbau. Seit 1944 steht die Burg unter Denkmalschutz.']],
  sources:[['Château de Beynac: history','https://chateau-beynac.com/histoire?lang=en'],['Ministère de la Culture, base Mérimée PA00082380 (French)','https://pop.culture.gouv.fr/notice/merimee/PA00082380']]
})
