import {inValley} from './valley.js'
import town from './towns/marksburg.js'
import {face,facesOf,mason,side} from './facade.js'
import {roofer,turned} from './roofs.js'
import {arc,DARK,frame,grow,LEAVES,PAVING,PLAIN,PLASTER,RUBBLE,SLATE,WOOD,rect} from './kit.js'

// The measured walls and roofs, with towers, windows, friezes, turrets and outworks drawn by hand after photographs from all sides.
const CREAM='#e5dac2',GREY='#d8cebb',RED='#c0473a',ROOF='#5a5a5b',SLATY='#535354',STONE='#c0b49c',BROWN='#8f8472',WINDOW='#5b4640'
const story=(name,text)=>({item:{name,text}})
const NW=[-49,5.7],KEEP=turned([[-30.6,6.1],[-27.8,11.6],[-33.4,14.1],[-36.2,8.7]]),CHURN=[-32.27,10.15]
const CHAPEL=turned([[-28.7,23.1],[-27.1,26.4],[-26.4,27.8],[-26.2,28.4],[-26.8,29.2],[-28.7,30.3],[-29.7,30.7],[-31.1,30.8],[-32.9,29.8],[-34.8,27.4],[-35,27.1],[-34.1,26.3],[-30,22.7],[-29.2,22]])
// The inner bailey: the edge of its terrace against the clock.
const TERRACE=turned([[-36,-19.6],[-27,-19.6],[-20.5,-16],[-16,-9.5],[-13.6,0],[-12.8,9],[-13.6,18],[-16,26],[-20,33],[-25.5,37],[-33,37],[-38.5,33.3],[-43.5,27],[-48.5,19.2],[-54.3,11.2],[-50,8],[-47,-8],[-45.6,-15]]),FLOOR=46.6
function draw(k,ground){
  const m=mason(k,{stone:CREAM,trim:RED,roof:ROOF,metal:'#3e4247'}),{rows,block,arch,loose}=m,R=roofer(k,m,{ink:ROOF,edge:'#5d4038'}),{timber,dormer}=R
  const w=(n,a,b,more)=>({n,w:a,h:b,gap:.1,kind:'rect',over:false,sill:false,deep:0,frame:[WINDOW,.09],bars:[2,3,WINDOW],...more}),hole=(a,b,more)=>w(1,a,b,{bars:null,...more})
  // The walls of the survey bulge by some centimetres: windows stand a little before my faces.
  const dress=(f,list)=>m.dress(f.part(0,f.long,.08),list)
  const row=(f,u0,u1,y,every=.8,ink=RED,out=.14)=>loose(ink,PLAIN,()=>{f=f.part(0,f.long,.06);const n=Math.max(1,Math.round((u1-u0)/every)),e=(u1-u0)/n;for(let i=0;i<n;i++)arch(f,u0+(i+.5)*e,y-.55,y-e*.42,e*.42-.05,.16,out,6)})
  const pipe=(f,u,y0,y1)=>loose('#5d5a55',PLAIN,()=>block(f,u-.06,u+.06,y0,y1,.16,.04))

  /* ---- The keep ---- */
  k.using(story(['Keep','Bergfried'],['The keep stands free in the court. On its square body sits a round upper part, as on a butter churn, which was shot down in 1945 and built up again.','Der Bergfried steht frei im Hof. Auf dem viereckigen Turm sitzt ein runder Aufsatz, daher der Name Butterfassturm; er wurde 1945 zerschossen und wieder aufgebaut.']),()=>{
    const fs=facesOf(KEEP),big={n:1,w:.95,h:1.75,kind:'round',over:false,sill:false,back:'dark',deep:.6},top=grow(KEEP,.16)
    k.solid(KEEP,40,75,{openings:fs.flatMap((f,i)=>i%2?[[f.at(3),67.6,'slit',.25,.7,.5]]:[[f.at(2.6),62,'slit',.25,.8,.5],[f.at(3.2),70.4,'slit',.25,.7,.5]])})
    k.solid(top,75,80.45,{openings:facesOf(top).flatMap(f=>rows(f,[[76.9,[f.long*.3,f.long*.7],big]]))})
    for(const f of facesOf(top)){row(f,.05,f.long-.05,75.45,.72,RED,.12);loose(RED,PLAIN,()=>{for(const u of [f.long*.3,f.long*.7])arch(f,u,76.9,78.17,.48,.17,.05,8)})}
    R.crest(top,80.4,{breast:.35,high:.75,merlon:1.05,gap:.62,ink:RED});loose(RED,PLAIN,()=>k.band(top,0,k.lengthOf(top),-.44,.03,80.7,80.78))
    const [x,z]=CHURN,r=2.35,small=hole(.48,1.05,{frame:[RED,.15],deep:.4}),views=[15,75,130,190,237,290]
    k.solid(arc(x,z,r,0,360,32),80,85.2,{openings:views.flatMap(b=>rows(side(x,z,r,b),[[82.8,[1],small]]))});k.solid(arc(x,z,r+.16,0,360,32),85.1,88.05)
    for(let i=0;i<20;i++)row(side(x,z,r+.12,i*18,.78),0,.78,85.7,.78,RED,.08)
    const ring=arc(x,z,r+.16,0,360,32);loose(RED,PLAIN,()=>k.band(ring,0,k.lengthOf(ring),-.05,.1,86.7,86.86));R.crest(ring,88,{breast:.35,high:.85,merlon:1.05,gap:.75,ink:RED})
    loose('#5d5a55',PLAIN,()=>k.cone(x,z,.06,.04,88,94.6,7));loose('#e8e4da',PLAIN,()=>k.solid(rect(frame(x+.75,z,90),1.4,.03),93,94.4));loose('#c9a54a',PLAIN,()=>k.solid(rect(frame(x+.75,z,90),1.4,.035),93,93.45))
    // The high door with its gallery on the side of the hall.
    const f=fs[0],p=(u,o,y)=>{const [a,b]=f.at(u,o);return [a,y,b]};loose('#4a4039',WOOD,()=>{block(f,.6,4.6,54.6,54.8,1.2);for(let u=.7;u<4.6;u+=.36)block(f,u,u+.2,54.8,55.8,1.2,1.12);k.beam(p(.6,1.16,55.8),p(4.6,1.16,55.8),.12);for(const u of [.9,2.6,4.3]){k.beam(p(u,0,53.4),p(u,1.1,54.6),.16);k.beam(p(u,1.1,54.6),p(u,1.1,57.2),.14)}});loose('#3c332d',DARK,()=>block(f,2.2,3.1,54.8,56.7,.05))
  })

  /* ---- The Rhine wing with the stair tower ---- */
  k.using(story(['Rhine wing','Rheinbau'],['The long house over the Rhine, rebuilt after a fire of 1705. The frieze of small arches shows how high the old wall stood.','Das lange Haus über dem Rhein, nach einem Brand von 1705 neu gebaut. Der Bogenfries zeigt, wie hoch die alte Mauer war.']),()=>{
    const f=face([-47.1,9.1],[-37,24.7]),g=face([-37,24.7],[-35,27.1])
    dress(f,[[61.05,[7.9,11.3,14.6,17.9],w(1,.72,.95)],[56.4,[5.7],w(1,.95,1.55)],[56.5,[9],w(2,.62,1.6)],[60,[1.4],hole(.45,.6)],[58,[15.7],hole(.42,.65)],[54.3,[9.1],hole(.35,.5)],[53.5,[13.3],hole(.55,.85)],[53.9,[17.9],hole(.5,.7)],[49.4,[1.6],w(1,.85,1.7)],[50.6,[11.6],hole(.5,.5)]]);dress(g,[[57.6,[.9],w(1,.55,1.5)],[61.3,[2],hole(.4,.55)]])
    // The frieze follows a wall that rose to the stair tower.
    const y=u=>59.4+Math.max(0,4.6-u)**1.6*.23;for(let u=.6;u<18.3;u+=.66)row(f,u,u+.62,y(u),.62,'#e9dfca',.13);row(g,.1,3,59.4,.7,'#e9dfca',.13);pipe(f,18.4,47,62.4)
    for(const u of [3.6,6.1,8.7,12.1])dormer(f,u,63.7,[62.8,66.3,4],{w:u>12?1.15:.8,h:.75,ink:'#e6dfce'});m.chimney(-46.2,1.8,240,65,68.4,{l:.9,w:.7,flues:0,hat:false,ink:GREY,box:1});m.chimney(-37.4,16.4,240,65.6,68.1,{l:.7,w:.55,flues:0,hat:false,ink:GREY,box:1})
    const [x,z]=NW,r=2.3,ring=arc(x,z,r,0,360,30)
    k.solid(arc(x,z,r+.12,22,382,8),40,57.4);k.solid(arc(x,z,r+.16,0,360,30),57.4,66.3,{openings:[]});for(const [b,y,own] of [[222,63.2,w(1,.8,1.15)],[262,63.2,w(1,.8,1.15)],[310,63.2,w(1,.8,1.15)],[240,59.3,w(1,.9,1.15)],[300,59.6,w(1,.8,1.1)],[236,55.6,hole(.5,.9)],[285,53,w(1,.7,1)]])dress(side(x,z,(y>57?r+.17:r+.03),b),[[y,[1],own]])
    for(let i=0;i<13;i++)row(side(x,z,r+.1,170+i*17,.74),0,.74,57.75,.74,i%2?'#e9dfca':'#b5655a',.16)
    R.cap(x,z,r+.16,66.3,73.2,{n:24,turn:0,lip:.5,knob:0,foot:.09});R.vane(x,73.1,z,1.9)
    // The balcony at the foot of the round stair.
    const b=face([-47.6,8.4],[-46.2,10.6]);k.using({ink:CREAM},()=>{const [a,c]=b.at(1.5,.1);k.cone(a,c,.2,1.15,50.6,52.6,14);k.cone(a,c,1.15,1.15,52.6,53,14)});loose('#2f2d2b',DARK,()=>block(b,1,1.9,53,54.9,.06));loose('#3a3a3a',PLAIN,()=>{const [a,c]=b.at(1.5,.1),q=arc(a,c,1.1,150,330,9);for(const [i,j] of q.slice(1).map((v,n)=>[q[n],v]))k.beam([i[0],53.95,i[1]],[j[0],53.95,j[1]],.05);for(const [i,j] of q)k.beam([i,53,j],[i,53.95,j],.035)})
  })

  /* ---- The old palace on the north side ---- */
  k.using(story(['Old palace','Palas'],['The oldest house of the castle, in its core from the 13th century, of rough stone with painted shutters. Kitchen and cellar lie in it today.','Das älteste Haus der Burg, im Kern aus dem 13. Jahrhundert, aus Bruchstein mit bemalten Läden.']),()=>{
    const f=face([-29.1,-6.9],[-42.8,-4.3])
    dress(f,[[56.7,[.9,4.2,8.5,12.2],w(2,.55,1.9)],[52.2,[1.9,5.1,8.2],w(2,.55,2)],[49,[11.4],hole(.7,.8)]]);for(const u of [.9,4.2,8.5,12.2])R.shutters(f,u,56.65,1.35,2);for(const u of [1.9,5.1,8.2])R.shutters(f,u,52.15,1.35,2.1)
    for(const u of [2.4,5.4,8.5,11.6])dormer(f,u,61.1,[59.3,64.3,4.6],{w:.7,h:.55});m.chimney(-33.6,-.6,78,63.5,66.3,{l:.9,w:.6,flues:0,hat:false,ink:BROWN,box:1})
    // The small tower and its timber house at the north-east corner.
    const a=face([-20.8,-8.8],[-24,-11.8]),b=face([-20.4,-6.2],[-20.8,-8.8]);dress(a,[[54,[1.3,3.2],w(1,.7,1)],[50.4,[2.2],w(1,.6,1)]]);dress(b,[[54.1,[1.4],hole(.5,.7)]]);row(a,.05,a.long-.05,53,.6,GREY,.12);row(b,.05,b.long,53,.6,GREY,.12)
    const e=face([-19.2,3.7],[-20.3,-5.4]);dress(e,[[57.8,[2,4.4,6.8],hole(.45,.7)]]);row(e,.1,e.long-.1,56.6,.72,GREY,.12)
  })

  /* ---- The Gothic hall ---- */
  k.using(story(['Gothic hall','Gotischer Saalbau'],['The hall of about 1435 with the great kitchen below. Three turrets hang on corbels under its roof, a wooden privy beside the middle one.','Der Saalbau von etwa 1435 mit der großen Küche darunter. Drei Türmchen hängen auf Konsolen unter dem Dach, neben dem mittleren ein hölzerner Abort.']),()=>{
    const s=face([-26.2,28.4],[-21.5,31.6]),a=face([-21.5,31.6],[-19.2,24.2]),b=face([-19.2,24.2],[-18.6,22.2]),f=face([-18.6,22.2],[-16.2,3.8]),n=face([-16.2,3.8],[-21.1,3.9])
    dress(s,[[57.4,[2.2],w(2,.75,1.8)],[51.6,[3.4],hole(.4,.8)]]);dress(b,[[57.4,[1.05],w(2,.7,1.75)]]);dress(f,[[57.4,[9],w(2,.72,1.75)],[52.7,[7],w(1,.95,2.5)],[52,[15],w(1,.95,2.7)],[57.2,[6,15.8],w(1,.65,1.6)]]);dress(n,[[56.8,[2.4],w(1,.8,1.4)],[51.5,[2.6],w(1,.8,1.6)]])
    k.using({ink:'#4a4745',kind:WOOD},()=>{block(f,1.3,2.8,56.4,60.3,1.05);loose('#4a4745',WOOD,()=>{for(const u of [1.45,2.65])block(f,u-.1,u+.1,55.6,56.4,.9,-.1,.1)})});pipe(f,3,46.6,60.5);pipe(f,6.6,46.6,60.5);pipe(a,3.6,46.6,60)
    const own={n:6,stone:CREAM,kind:PLASTER}
    R.bartizan(-21.9,30.1,1.75,[58.5,64,66.4],{...own,turn:0,list:[[90,62.3],[150,62.3],[210,62.3]]});{const [x,z]=f.at(4.2,.25);R.bartizan(x,z,1.35,[58.3,63.8,66.1],{...own,turn:f.turn+60,list:[[f.turn+90,62.2],[f.turn+30,62.2]]})};R.bartizan(-16.7,4.9,1.6,[58,63.2,65.6],{...own,turn:f.turn+60,list:[[f.turn+90,61.4],[f.turn+30,61.4]]})
    for(const [u,y,d] of [[.6,63,.75],[8,62.8,.75],[1.1,65.8,.5],[8.6,65.4,.5],[4.6,67,.55]])dormer(f,u,y,[61,70.3,4.6],{w:d,h:d*1.15,deep:1});{const [x,z]=f.at(11.3,-1.6);m.chimney(x,z,f.turn,63,67.2,{l:1,w:.75,flues:0,hat:false,ink:GREY,box:1})}
  })

  /* ---- The chapel tower ---- */
  k.using(story(['Chapel tower','Kapellenturm'],['The tower of 1372 with the chapel of Saint Mark, who gave the castle its name. Its head stands out on a frieze of round arches.','Der Turm von 1372 mit der Kapelle des heiligen Markus, nach dem die Burg heißt. Sein Kopf kragt über einem Rundbogenfries vor.']),()=>{
    const head=grow(CHAPEL,.62),fs=facesOf(CHAPEL),front=(b,y,own,r=0)=>{const a=b/57.2958,d=[Math.sin(a),-Math.cos(a)],f=(r?facesOf(head):fs).filter(q=>q.long>.6).sort((p,q)=>d[0]*q.n[0]+d[1]*q.n[1]-d[0]*p.n[0]-d[1]*p.n[1])[0];dress(f,[[y,[f.long/2],own]])}
    k.solid(CHAPEL,39,69.6);k.solid(head,69.55,72.1)
    // The body widens a little at its foot.
    k.using({ink:CREAM},()=>k.solid(CHAPEL,39,48,{out:.35}))
    for(const f of facesOf(grow(CHAPEL,.02)))if(f.long>.9)row(f,.02,f.long-.02,70.1,f.long>2.4?.92:f.long/Math.max(1,Math.round(f.long/.9)),'#ddd0b5',.6)
    for(const f of fs.filter(q=>q.long>.9&&q.n[1]>-.4))loose('#3f3c38',PLAIN,()=>{const n=Math.max(1,Math.round(f.long/.92)),e=f.long/n;for(let i=0;i<=n;i++)block(f,i*e-.1,i*e+.1,68.95,69.5,.55,-.05,.12)})
    for(const [b,y,own] of [[215,66.6,hole(.45,.75)],[215,62.4,w(2,.45,1.15,{kind:'round',gap:.12})],[215,59,w(1,.7,.9)],[215,55.2,hole(.16,1.3)],[250,66.7,hole(.5,.85)],[238,63.6,w(1,.8,.9)],[250,60.8,hole(.16,.7)],[250,55.4,hole(.16,.8)],[185,62.6,w(1,.5,.9)],[150,64.4,hole(.4,.7)]])front(b,y,own)
    for(const f of facesOf(head).filter(q=>q.long>1.2&&q.n[1]>-.5))for(const u of f.long>3?[f.long*.25,f.long*.75]:[f.long/2]){loose('#d99a3c',PLAIN,()=>block(f,u-.24,u+.24,71.1,71.95,.05));loose('#8c3a2e',PLAIN,()=>{const p=(a,y)=>{const [x,z]=f.at(u+a,.09);return [x,y,z]};for(const y of [71.15,71.55])for(const e of [-1,1])k.beam(p(e*.22,y),p(0,y+.22),.12,.03)})}
    const tip=[-29.5,26.7];R.cornice(head,72.15,.2,.2);R.peak(grow(head,.4),tip,[[0,72],[.15,72.75],[.985,76.9]]);R.tip(tip[0]-.6,76.8,tip[1]+.6,1);R.tip(tip[0]+.6,76.8,tip[1]-.6,1);for(const [x,z] of [[-33.1,28.3],[-27.6,28.4]])R.cap(x,z,1.15,72.3,74.5,{n:6,turn:0,lip:.15,knob:.8,foot:.1})
  })

  /* ---- The gatehouse wing towards the Rhine ---- */
  k.using(story(['Rhine battery','Rheinbastion'],['The long wing over the lower wall, a battery with guns behind round-arched openings. Its front to the court is timber-framed.','Der lange Flügel über der unteren Mauer, eine Batterie mit Geschützen hinter Rundbogenöffnungen. Die Front zum Hof ist aus Fachwerk.']),()=>{
    const f=face([-69.1,-8.8],[-62.2,1.4]),g=face([-62.2,1.4],[-56,11.3]),q=face([-64.8,-17.4],[-67.9,-12.8]),v=face([-67.9,-12.8],[-69.2,-9.8]),end=face([-56,11.3],[-51.6,8.6]),n=face([-58.8,-13.8],[-64.8,-17.4]),gun=(a,b)=>hole(a,b,{kind:'round',frame:null}),d=12.31
    dress(f,[[47.9,[2.9,6.3,9.7],gun(.85,1.05)],[48.4,[11.75],hole(.4,.6)],[40.6,[3.9],w(1,.7,1.5)]]);dress(g,[[48,[13.7-d],gun(.9,1.35)],[47.9,[17-d],gun(1.05,1.5)],[47.9,[19.9-d],gun(1,1.45)],[43.2,[14.5-d],w(1,.75,.85)],[43.3,[18.3-d],w(1,.75,.85)]])
    dress(q,[[48.4,[2.4],w(1,.8,1.9)],[44.2,[2.3],w(2,.9,1.6)]]);dress(v,[[46.4,[1],w(1,.95,1.6)]]);dress(n,[[47.6,[2,4.8],w(1,.8,1.4)]]);k.using({ink:GREY},()=>{const [x,z]=v.at(1,-.1);k.cone(x,z,.4,1.75,42.6,44.6,16);k.cone(x,z,1.75,1.75,44.6,45.7,16)})
    for(const [u,b,y] of [[5.2,1.2,52.2],[8.7,.8,52.2]])dormer(f,u,y,[50.8,56,3.5],{w:b,h:.6});for(const u of [.2,6.5])dormer(g,u,52.2,[50.5,56,3.9],{w:.8,h:.6});{const [x,z]=g.at(3.4,-.6);m.dormer(x,z,g.turn+90,51.3,{w:1.15,h:1.5,deep:2.6,ink:'#4a3a34',kind:WOOD})}
    // The slate turret at the corner, the needle on the ridge.
    {const t=v.frame(2.4,-1.1),r=rect(t,2.1,2);k.using({ink:SLATY,kind:SLATE},()=>k.solid(r,50.6,53.1));R.cornice(turned(r),53.15,.16,.16);R.peak(grow(turned(r),.35),[t.x,t.z],[[0,53.1],[.2,53.6],[.985,55.9]]);R.tip(t.x,55.8,t.z,.8);for(const h of facesOf(turned(r)))dress(h,[[51.7,[h.long/2],w(2,.36,.7,{bars:null})]])}
    k.using({ink:ROOF,kind:SLATE},()=>{k.cone(-64.6,-8.6,.55,.45,55.4,56.6,8);k.cone(-64.6,-8.6,.75,.08,56.6,60.6,8)});R.vane(-64.6,60.5,-8.6,1.5)
    // The gable end with its painted row under the eaves; the court side.
    for(let i=0;i<7;i++)loose(i%2?'#e9dfca':RED,PLAIN,()=>block(end,.4+i*.6,.9+i*.6,52.4,53.3,.06));const c=face([-50.9,5.8],[-56,-2.6]),e=face([-56,-2.6],[-61.2,-9.8]);k.using({ink:SLATY,kind:SLATE},()=>{block(c,.6,c.long,45.4,47.7,.12);block(e,0,e.long-.4,45.4,47.7,.12)});loose('#2c2826',DARK,()=>{block(c,.6,c.long,47.7,51.4,.05);block(e,0,e.long-.4,47.7,51.4,.05)});timber(c,.7,c.long,[47.8,51.4],{every:2.4,out:.18,brace:false});timber(e,0,e.long-.5,[47.8,51.4],{every:2.2,out:.18,brace:false})
    const h=face([-61.5,-10.1],[-58.8,-13.8]);k.using({ink:'#eae6da',kind:PLASTER},()=>block(h,0,h.long,43.4,51.5,.05));timber(h,.1,h.long-.1,[43.6,45.6,47.7,49.6,51.4],{every:1.1,out:.12});dress(h.part(0,h.long,.06),[[46,[2.2],w(2,.45,1.2)]])
  })
  /* ---- The small battery over the gate, open towards the court ---- */
  k.using(story(['Small battery','Kleine Batterie'],['Guns under an open roof covered the way up to the castle.','Geschütze unter einem offenen Dach deckten den Burgweg.']),()=>{
    const r=turned([[-46,-14.8],[-44.7,-8.5],[-51.4,-6.2],[-53.2,-13.8]]),n=face([-46,-14.8],[-53.2,-13.8]);k.using({ink:STONE,kind:RUBBLE},()=>{k.solid(r,37,47.3);block(n,0,n.long,47.2,51.2,.02,-.6);k.solid(grow(r,.05),47.2,47.35)});dress(n.part(0,n.long,.02),[[48.4,[1.6,3.8,6],hole(.55,1.1)]])
    for(const f of facesOf(r))if(f.n[1]>-.9)timber(f,.15,f.long-.15,[47.4,51.1],{every:2.4,out:.02,wide:.26,brace:false});R.hip(r,[-48.7,-10.6],[-48.9,-11.7],51.3,54.9,{over:.5})
  })

  /* ---- The inner bailey and the outer walls ---- */
  k.using({ink:STONE,kind:RUBBLE,...story(['Inner bailey','Zwinger'],['A wall around the oval terrace of about 1300, with a garden of medieval plants today.','Die Mauer um die ovale Terrasse von etwa 1300, heute mit einem Garten mittelalterlicher Pflanzen.'])},()=>{k.solid(TERRACE,33,FLOOR,{out:.35});k.band(TERRACE,0,k.lengthOf(TERRACE),-.55,0,FLOOR-.1,FLOOR+1.05)})
  loose('#7d8757',PLAIN,()=>k.lid(grow(TERRACE,-.6),FLOOR+.04));loose('#b7aa92',PAVING,()=>k.lid(turned([[-43,-3],[-29,-6.5],[-20.5,-6],[-19,3.7],[-26,4.2],[-29,21.5],[-34.5,26.5],[-47,8],[-46.8,2]]),FLOOR+.08))
  for(const [x,z,s] of [[-46.5,20.5,.7],[-41,27,.6],[-24,34.6,.8],[-16.5,20,.7],[-15.7,8,.6],[-17.5,-6,.8],[-37.5,30.8,.6],[-15.6,14,.5]])loose('#5c7340',LEAVES,()=>{k.cone(x,z,s*.6,s,FLOOR,FLOOR+s*.8,8);k.cone(x,z,s,s*.3,FLOOR+s*.8,FLOOR+s*1.6,8)})
  const round=(x,z,r,y0,y1,{merlon=true}={})=>k.using({ink:STONE,kind:RUBBLE},()=>{const ring=arc(x,z,r,0,360,24);k.solid(ring,y0,y1,{out:.25});if(merlon){const big=arc(x,z,r+.3,0,360,24);k.corbels(ring,y1-.7,{out:.32,high:.65,wide:.24,every:.8});k.solid(big,y1-.05,y1+.15);k.parapet(big,y1+.1,{thick:.45,breast:.6,high:.95,merlon:1.05,gap:.75,loops:false})}else k.parapet(ring,y1-.05,{thick:.5,breast:.9,high:0,merlon:9,gap:.01,loops:false})})
  k.using(story(['Outer walls','Zwingermauern'],['The outer walls with their round towers were built in the late 14th century and later made fit for guns.','Die äußeren Mauern mit ihren Rundtürmen entstanden im späten 14. Jahrhundert und wurden später für Geschütze ausgebaut.']),()=>{
    const o={ink:STONE,thick:.85}
    R.rampart([[-73.5,-23,37.6],[-75.5,-15,38.4],[-74.4,-5,38.4],[-70.4,3,38.7],[-66.2,10,39],[-62,16.2,39.2]],ground,o);R.rampart([[-59.6,17.6,39.4],[-55.5,21,39.2],[-49.6,28,39],[-44,35.3,39],[-37,42.6,39],[-32.6,41.4,39.4]],ground,o);R.rampart([[-38.2,33.4,43],[-33.4,37.6,42.4]],ground,o);R.rampart([[-28,40.4,42],[-20,37.2,41.8],[-13.8,33.6,41.4]],ground,o)
    R.rampart([[-7,31,39],[.5,30.4,34],[8,30.4,31.4]],ground,{...o,merlon:[1.1,.7,.8]});round(-60.8,17,2.5,29,41);round(-30.6,41,2.7,33,42.6,{merlon:false});round(-10.4,32,2.5,33,41.2,{merlon:false});round(-73.6,-22.4,2.6,29,36.8,{merlon:false})
    for(const u of [0,1,2,3])row(side(-10.4,32,2.5,110+u*32,1.4),0,1.4,40.6,.7,STONE,.14)
  })
  k.using(story(['Way up to the castle','Burgweg'],['The way climbs through four gates, one behind the other, to the inner court.','Der Weg steigt durch vier Tore hintereinander zum inneren Hof.']),()=>{
    const o={ink:STONE,thick:.85}
    R.rampart([[-16,-43.6,34.6],[-28,-40.6,33],[-41.8,-37.4,32.4],[-52,-32.6,33],[-57,-30.4,33.8]],ground,o);R.rampart([[-15.2,-36.6,38.6],[-28,-33,38],[-38.6,-30.6,37.6]],ground,o);R.rampart([[-37.4,-27.6,41],[-36.4,-19.8,46.6]],ground,o);R.rampart([[-47.4,-29.4,37.2],[-58,-24.8,38.2],[-69,-19.6,39.2]],ground,o);R.rampart([[-45.6,-15,46.4],[-53,-14.4,46],[-58.8,-14.2,45.6]],ground,o);R.rampart([[-44,-16.2,44.4],[-36.4,-19.8,46.2]],ground,o)
    // The Fox Gate: a tower of white plaster with battlements beside the arch.
    k.using({ink:'#cbbfa8',kind:PLASTER},()=>{const r=arc(-39.4,-29.2,2.1,30,390,6);k.solid(r,28,38.4,{out:.2});const big=grow(r,.42);k.corbels(r,37.7,{out:.44,high:.7,wide:.26,every:.8});k.solid(big,38.3,38.6);k.parapet(big,38.5,{thick:.42,breast:.7,high:1.1,merlon:1.1,gap:.7,loops:false})
      const f=face([-41,-29.4],[-47.2,-29.6]);k.plate(f.frame(f.long/2,-.5),[[-3.1,28],[3.1,28],[3.1,38],[-3.1,38]],[[[-1.4,31.6],[1.4,31.6],[1.4,34],[.98,35],[0,35.4],[-.98,35],[-1.4,34]]],1);k.parapet([f.at(0),f.at(f.long)],37.9,{closed:false,thick:1,breast:.5,high:.9,merlon:1.1,gap:.7,loops:false})})
    loose('#8a8578',PLAIN,()=>k.cone(-39.4,-29.2,.06,.04,38.6,43.5,6))
  })
  // The drawbridge gate at the foot of the way, before the houses of the outer bailey.
  k.using(story(['Drawbridge gate','Zugbrückentor'],['The first of four gates, with a round arch of red sandstone. The houses beside it were built later and hold the inn.','Das erste von vier Toren, mit einem Rundbogen aus rotem Sandstein. Die Häuser daneben sind jünger, darin liegt die Gaststätte.']),()=>{
    const f=face([6.2,-36.05],[13.35,-41.2]).part(1.2,8.8),a=face([7.4,-26.4],[5.8,-37.4]),e=3.6;k.solid(turned([[6.2,-36.05],[13.35,-41.2],[12.8,-44],[6.4,-40]]),22,38.1)
    dress(f,[[35.2,[3.5],w(1,.9,1.1,{frame:[RED,.12]})],[36.6,[1.5,3.4,5.4],hole(.22,1)],[34.1,[2.2,5.1],hole(.4,.3)]]);row(f,.2,6.9,33.9,.72,GREY,.16)
    loose('#2a2522',DARK,()=>{const p=(u,y)=>{const [x,z]=f.at(u,.03);return [x,y,z]};k.polygon([p(e-1.4,27),p(e+1.4,27),...Array.from({length:9},(_,i)=>{const t=i/8*Math.PI;return p(e+Math.cos(t)*1.4,29.6+Math.sin(t)*1.4)})])});loose('#b5715a',PLAIN,()=>{arch(f,e,26.6,29.6,1.4,.5,.12,12);block(f,e-1.95,e+1.95,31.25,31.55,.14);block(f,e-.45,e+.45,31.9,33.1,.1);R.cornice(turned([[6.2,-36.05],[13.35,-41.2],[12.8,-44],[6.4,-40]]),38.2,.2,.3)})
    dress(face([13.2,-41.3],[12.4,-48]),[[34.6,[2,4.6],w(1,.7,1)]])
    const s=face([-13.9,-24.2],[-14.9,-36.2]),n=face([6.2,-39.2],[-1.8,-39.3]),o=face([-1.4,-25.2],[7.4,-26.2]);k.using({ink:SLATY,kind:SLATE},()=>{block(a,.05,a.long-.05,35.4,39.4,.1);block(s,.05,s.long-.05,36.4,39.7,.1);block(o,0,o.long,36.2,39.4,.1);block(face([7.9,-23.4],[7.4,-26.4]),0,3,35.4,39.5,.1);block(face([.4,-22.8],[7.8,-23.4]),0,7.4,35.4,39.5,.1)});loose('#7d2f28',PLAIN,()=>{block(a,0,a.long,35.2,35.45,.18);block(s,0,s.long,36.2,36.45,.18);block(a,0,a.long,39.3,39.6,.25)})
    const red=w(1,.95,1.35,{frame:['#a13d34',.11],bars:[3,4,'#a13d34']});dress(a.part(0,a.long,.11),[[37.2,[1.6,4.2,7.2,9.8],red]]);dress(a,[[32.4,[1.8,4,6.6,9.2],w(1,.7,.8)],[29,[3,7.4],w(1,.7,.8)]]);dress(s.part(0,s.long,.11),[[37.5,[1.8,4.4,7.2,10],red]]);dress(o.part(0,o.long,.11),[[37.2,[2,4.4,6.8],red]]);dress(n,[[37.2,[1.6,4,6.4],red]])
    const b=face([-12.7,-36.8],[-15.8,-48.2]),c=face([-2.4,-50.3],[-15.8,-48.2]),d=face([8,-50.4],[-2.4,-50.3]);dress(c,[[31,[2,5,8,11],w(1,.7,1)]]);dress(d,[[32,[2,5,8],w(1,.7,1)]]);loose(STONE,RUBBLE,()=>{for(const q of [b,c,d])block(q,0,q.long,q===d?36.8:34.8,q===d?37.8:35.8,.02,-.4)})
  })
  /* ---- Powder corner and sharp corner ---- */
  k.using({ink:BROWN,kind:RUBBLE,...story(['Powder corner','Pulvereck'],['A bastion of the 17th century, when the castle was a fortress of the landgraves of Hesse.','Eine Bastion des 17. Jahrhunderts, als die Burg Festung der Landgrafen von Hessen war.'])},()=>{
    const r=turned([[7.6,31],[22.6,30.6],[25.4,42],[28,50],[20,48.2],[8.4,44]]);k.solid(r,10,29.7,{out:.7});k.band(r,0,k.lengthOf(r),-.9,0,29.6,30.7)
    R.rampart([[13.4,-41.2,29.6],[15.8,-28,27.8],[18.2,-10,24.6],[20.6,8,22.4],[23,30,21]],ground,{ink:BROWN,thick:.9});R.rampart([[7.6,36.6,30.6],[-3,40.2,30],[-10,43.4,30],[-17,48.4,30.4],[-17.4,55,30.6],[-24,63.6,30.4],[-28.8,71.6,30.6]],ground,{ink:BROWN});R.rampart([[-28.8,71.6,30.6],[-31.6,60,31.4],[-33.4,51,32.6]],ground,{ink:BROWN})
    const f=face([14.1,41.4],[20.9,41.6]),g=face([14.2,34],[14.1,41.4]);dress(f,[[30.1,[3.4],w(1,.9,1.7,{frame:[RED,.12]})]]);dress(g,[[30.6,[2,5.2],w(1,.8,1)]])
  })
}
// Every measured house without the windows by rule.
const bare=[[-18,-28],[-24.5,-9.5],[-21,-2],[-24,-3],[-44,1],[-35,-4],[-8,-44],[17.6,38],[10,-42],[4,-25],[-2.5,-20],[-5,-31],[2,-44],[11,-50],[-9,-22],[-63,-13],[-60,-3],[-65,-11],[-66,-21],[-61,-28],[-22.5,29.5],[-22.5,27.5],[-21,14],[25,60]].map(([x,z])=>[x,z,{windows:null}])
const skip=[[-32,10],[-28.7,11.3],[-49,5.7],[-30,27.5],[-21.9,29.4],[-49,-11]].map(([x,z])=>[x,z,{skip:true}])
export const castle=inValley(town,{river:-86.6},{
  id:'marksburg',name:['Marksburg','Marksburg'],place:['Germany','Deutschland'],spot:[7.6495,50.272],zero:150,survey:110,office:'rp',park:70,themes:[['g',['History of Germany','Geschichte Deutschlands']]],
  look:{wall:[CREAM,PLASTER],trim:'#6b5a4c',roof:[ROOF,SLATE],chimneys:false,finial:0,parts:[...bare,...skip,
    [-35,-4,{wall:[BROWN,RUBBLE]}],[-44,1,{paint:(x,y,z)=>z<2&&x<-43?[BROWN,RUBBLE]:null}],[-24.5,-9.5,{}],[-21,0,{wall:[GREY,PLASTER]}],
    [-66,-21,{wall:[STONE,RUBBLE],eaves:0}],[-61,-28,{wall:[STONE,RUBBLE],eaves:0}],[-18,-28,{wall:[STONE,RUBBLE],eaves:0}],[-8,-44,{wall:[STONE,RUBBLE],eaves:0}],[2,-44,{wall:[STONE,RUBBLE],eaves:0}],[-5,-31,{wall:[STONE,RUBBLE]}],[4,-25,{wall:[STONE,RUBBLE]}],[-2.5,-20,{wall:[STONE,RUBBLE],eaves:0}],[-9,-22,{wall:[STONE,RUBBLE],eaves:0}],[25,60,{wall:['#b9ab95',PLASTER]}]]},
  clear:(x,z)=>x>-77&&x<24&&z>-52&&z<45&&!(x>-13&&x<16&&z>-12&&z<28&&x+z*.2>-6),mini:{view:[[-34,56,8],225,16,175],foot:20},
  soil:{uGrass:'#5a693b',uDry:'#747649',uSoil:'#84765f',uRock:'#8d8375',uTree:'#465a30',uPath:'#b9ae99',uWater:'#4f6558'},
  more:(k,ground)=>k.using({ink:CREAM,kind:PLASTER},()=>draw(k,ground)),
  about:['Outlines, roofs, heights and ground come from the official 3D survey of today. Towers, turrets, windows, friezes and colours are drawn by hand after photographs from all sides, to about half a metre; the outer walls follow the measured surface and the plan of Ferdinand Luthmer of 1914. The sides towards the inner court and parts of the way up are estimated, and the rooms are not shown.','Umrisse, Dächer, Höhen und Gelände stammen aus der amtlichen 3D-Vermessung von heute. Türme, Türmchen, Fenster, Friese und Farben sind von Hand nach Fotografien von allen Seiten gezeichnet, auf etwa einen halben Meter genau; die äußeren Mauern folgen der gemessenen Oberfläche und dem Grundriss von Ferdinand Luthmer von 1914. Die Seiten zum inneren Hof und Teile des Aufgangs sind geschätzt, die Räume fehlen.'],
  stages:[[2025,['Today','Heute'],['The only castle on a hill of the Middle Rhine that was never destroyed, seat of the German Castles Association.','Die einzige nie zerstörte Höhenburg am Mittelrhein, Sitz der Deutschen Burgenvereinigung.']]],
  home:[[-34,54,8],230,12,190],
  sights:[[['From the Rhine','Vom Rhein'],[-38,54,6],240,4,165],[['Gothic hall','Gotischer Saalbau'],[-26,56,18],135,5,105],[['Old palace','Palas'],[-42,56,-2],325,10,95],[['The way up','Burgweg'],[-22,42,-22],35,24,120],[['Keep','Bergfried'],[-32,74,10],215,6,60],[['From above','Von oben'],[-30,46,4],200,55,170]],
  story:[['The lords of Eppstein built the castle above Braubach around 1200. From 1283 the counts of Katzenelnbogen made it large and Gothic; after them came the landgraves of Hesse, who used it as a fortress and a prison.','Die Herren von Eppstein bauten die Burg über Braubach um 1200. Ab 1283 machten die Grafen von Katzenelnbogen sie groß und gotisch; nach ihnen kamen die Landgrafen von Hessen, denen sie als Festung und Gefängnis diente.'],
    ['In 1900 the German Castles Association bought the neglected castle, and Bodo Ebhardt restored it after drawings of 1607 and 1608 by Wilhelm Dilich. American guns hit it from across the Rhine in March 1945; the damage was repaired after the war.','1900 kaufte die Deutsche Burgenvereinigung die verwahrloste Burg, und Bodo Ebhardt stellte sie nach Zeichnungen Wilhelm Dilichs von 1607 und 1608 wieder her. Im März 1945 trafen sie amerikanische Geschütze über den Rhein; nach dem Krieg wurden die Schäden behoben.']],
  sources:[['Deutsche Burgenvereinigung: building history of the Marksburg','https://www.deutsche-burgen.org/modelle/marksburg/marksburg_bau_en.htm'],['Burgenwelt: Marksburg','https://www.burgenwelt.org/deutschland/marksburg/object.php'],['Ferdinand Luthmer: Die Bau- und Kunstdenkmäler des Regierungsbezirks Wiesbaden V, 1914, fig. 55','https://commons.wikimedia.org/wiki/File:Luthmer_V_-_55_-_Braubach_Marksburg_Grundriss.jpg']]
})
