import {face,mason} from './facade.js'
import {arc,GLASS,IRON,PAVING,PLAIN,RUBBLE,ASHLAR,SLATE,WOOD,within} from './kit.js'
import {chance,ruins,tors} from './ruin.js'
import {surveyed} from './survey.js'
import {edge} from './wards.js'

// Oybin in metres around 14.7414 E, 50.8440 N; level 0 is 470 m above the sea, the court before the church lies at 14, its floor at 19.
// Heights of walls, rock and ground follow the Saxon surface model, outlines the open map; windows were read off photographs.
const SAND='#b9a98d',WARM='#b8a486',DARK_='#968b79',TRIM='#c6b69a',ROCK='#aea38f',ROOF='#565b60'
// The church has axes of its own: u to the east along its north side, v to the south.
const D=[.93,.3665],Q=(u,v)=>[7.5+u*D[0]-v*D[1],-3.5+u*D[1]+v*D[0]]
const NAVE=[Q(0,0),Q(0,14.9),Q(18.6,14.9),Q(18.6,12.7),Q(29.9,12.7),Q(33.1,9.5),Q(33.1,5.3),Q(29.9,2.1),Q(18.6,2.1),Q(18.6,0)]
const HALL=[Q(1.4,1.35),Q(1.4,13.5),Q(17.9,13.5),Q(17.9,1.35)],CHOIR=[Q(19.3,3.4),Q(19.3,11.4),Q(29.4,11.4),Q(31.8,9),Q(31.8,5.8),Q(29.4,3.4)]
const WALK=[Q(-2.2,-5.5),Q(-2,.2),Q(18.8,.2),Q(18.8,2.4),Q(23,2.4),Q(19,-5.9)],CHAPEL=[Q(18.6,2.6),Q(29.4,2.4),Q(30.3,-.2),Q(28.6,-2.4),Q(22.6,-2.8),Q(18.8,-2.2)]
const HOUSE=[[-70.2,-22.4],[-62.6,-13.8],[-49.6,-25.8],[-57.4,-34.6]],GATE=[[-28.6,13.4],[-30.6,19.2],[-25,21.4],[-23,15.6]],LOWER=[[-40.1,25.7],[-44.8,34.7],[-39.1,38.2],[-33.7,28.8]]
const BAHR=[[-5.2,-14.4],[-8.4,-5.2],[-2,-2.8],[1.2,-11.6]]
const PLACE=[[-74,0],[-64,14],[-46,24],[-41,40],[-5,55],[4,50],[3,30],[42,24],[42,6],[30,-4],[0,-14],[-24,-22],[-50,-34],[-58,-37],[-73,-24],[-66,-10]]
const WEST=[[-57.5,-5],[-49,1],[-38,8],[-30,13],[-24,6],[-28,-2],[-31,-15],[-47,-27],[-50,-25.6],[-62,-14]]
const story=(name,text)=>({item:{name,text}})

function land(x,z,natural){
  if(within(NAVE,x,z))return 18.6
  if(within(WALK,x,z)||within(BAHR,x,z))return Math.min(natural,12.8)
  if(within(HOUSE,x,z))return Math.min(natural,14)
  return natural
}

function more(k,ground,p,data){
  // Trees before the north side hide it: only low ones there.
  if(data.around)data.around.trees=data.around.trees.map(([x,z,h])=>[x,z,edge(PLACE,x,z)<38?Math.min(h,z<0?6:9):h])
  const m=mason(k,{stone:SAND,trim:TRIM,roof:ROOF}),{block,loose}=m,{wall,line}=ruins(k,ground),tor=tors(k),{roll}=k
  const paint=(ink,kind,draw)=>k.using({ink,kind},draw),spot=(f,u,o,y)=>{const [x,z]=f.at(u,o);return [x,y,z]}
  /** Bent bars of stone in the head of a pointed window; full: with its shafts, else only what is left of them at the edge. */
  const tracery=(f,u,y,w,h,full=true,o=-.55)=>loose(TRIM,PLAIN,()=>{
    const s=y+h-w*.86,r=w/4,b=(...q)=>{for(let i=1;i<q.length;i++)k.beam(spot(f,u+q[i-1][0],o,q[i-1][1]),spot(f,u+q[i][0],o,q[i][1]),.15,.24)}
    if(full){b([0,y],[0,s+r*.9]);for(const c of [-r,r])b([c-r,s-.2],[c-r*.7,s+r*.75],[c,s+r*1.35],[c+r*.7,s+r*.75],[c+r,s-.2])
      const e=s+w*.47;b(...Array.from({length:9},(_,i)=>[Math.sin(i*.7854)*w*.17,e+Math.cos(i*.7854)*w*.17]))}
    else for(const c of [-1,1]){b([c*w*.48,s-w*.35],[c*w*.3,s-w*.12],[c*w*.42,s+w*.12],[c*w*.2,s+w*.3],[c*w*.24,s+w*.5])}
  })
  /** A window through a wall, with a moulding around it; draws and gives [x, z, sill, wide, high, kind]. */
  const light=(f,u,y,w,h,{kind='pointed',trace,back,rim=true}={})=>{
    if(rim)loose(TRIM,PLAIN,()=>{if(kind==='pointed'){const s=y+h-w*.86,at=t=>[-w/2-.12+(w+.24)*Math.cos(t),s+(w+.24)*Math.sin(t)],n=5;for(const c of [-1,1]){let a=[c*(w/2+.12),y];for(let i=0;i<=n;i++){const [q,v]=at(i/n*1.0472),b=[c*q,v];k.beam(spot(f,u+a[0],.04,a[1]),spot(f,u+b[0],.04,b[1]),.2,.2);a=b}}block(f,u-w/2-.25,u+w/2+.25,y-.28,y,.2)}else{block(f,u-w/2-.2,u+w/2+.2,y+h,y+h+.3,.05);block(f,u-w/2-.16,u+w/2+.16,y-.2,y,.1)}})
    if(trace)tracery(f,u,y,w,h,trace==='full')
    return [...f.at(u),y,w,h,kind,...back?[back]:[]]
  }
  /** Supports in steps, with a sloping stone on each. */
  const rib=(f,u,y0,y1,{w=1.05,out=1.1,mid=y0+(y1-y0)*.55}={})=>k.using({ink:WARM,kind:ASHLAR},()=>{m.buttress(f,u,w,y0,mid,{out,low:out+.2,cap:.7});m.buttress(f,u,w*.92,mid,y1,{out:out*.65,low:out*.65,cap:.8})})

  /* ---- The church ---- */
  k.using(story(['Monastery church','Klosterkirche'],['Church of the Celestine monks, built from 1366 to 1384 on a ledge cut out of the rock. Masons of the workshop of Prague Cathedral took part. Its roof has been gone since the fire of 1577.','Kirche der Cölestiner, von 1366 bis 1384 auf einer aus dem Fels gehauenen Stufe gebaut. Handwerker der Prager Dombauhütte waren beteiligt. Seit dem Brand von 1577 fehlt das Dach.']),()=>{
    const N=face(Q(18.6,0),Q(0,0)),S=face(Q(0,14.9),Q(18.6,14.9)),W=face(Q(0,0),Q(0,14.9)),NC=face(Q(29.9,2.1),Q(18.6,2.1)),SC=face(Q(18.6,12.7),Q(29.9,12.7)),A=[face(Q(29.9,12.7),Q(33.1,9.5)),face(Q(33.1,9.5),Q(33.1,5.3)),face(Q(33.1,5.3),Q(29.9,2.1))],X=face(Q(17.9,1.35),Q(17.9,13.5))
    const windows=[
      ...[3.6,9.2,14.7].map(u=>light(N,u,28.6,2.5,9.6,{trace:u<4?'full':'rest'})),...[7.2,12.9].map(u=>light(S,u,31.9,2.7,6.9,{trace:'rest'})),light(S,2.9,32.4,1.4,5.2),
      light(W,7.5,33.4,2.6,5.7),light(W,7,18.9,1.6,3.1),light(W,3.4,28.6,.6,1.3,{kind:'rect'}),
      light(NC,3.6,27.2,2.1,11,{trace:'rest'}),light(NC,8.2,27.2,2.1,11,{trace:'rest'}),light(SC,3.4,31.6,2.1,6.6,{trace:'rest'}),light(SC,8.2,31.6,2.1,6.6,{trace:'rest'}),
      light(A[0],A[0].long/2,24.4,1.6,13.8,{trace:'rest'}),light(A[1],2.1,24.4,1.6,13.8,{trace:'full'}),light(A[2],A[2].long/2,24.4,1.6,13.8,{trace:'rest'}),
      [...X.at(6.1),18.7,6.4,20.2,'pointed']]
    paint(SAND,ASHLAR,()=>wall(NAVE,[[...Q(0,0),39.6],[...Q(0,5),41.1],[...Q(9,0),41],[...Q(18,7),41.2],[...Q(33,7),41.3],[...Q(9,15),41],[...Q(0,15),41.8]],{rag:.16,step:1.5,inner:[HALL,CHOIR],windows,foot:(x,z)=>Math.min(ground(x,z)-2.4,16.5)}))
    // The frame of the arch before the choir, on the side of the nave.
    loose(TRIM,PLAIN,()=>{const w=6.4,s=38.9-w*.86;for(const o of [.12,.42])for(const c of [-1,1]){let a=[c*(w/2+o),18.7];for(let i=0;i<=9;i++){const t=i/9*1.0472,r=w+o*2,b=[c*(-w/2-o+r*Math.cos(t)),s+r*Math.sin(t)];k.beam(spot(X,6.1+a[0],.05,a[1]),spot(X,6.1+b[0],.05,b[1]),.2,.26);a=b}}})
    // Mouldings: below the west window, along the choir, and the cornice.
    loose(DARK_,PLAIN,()=>{block(W,0,W.long,32.4,32.85,.28);for(const f of [...A,SC,NC])block(f,0,f.long,23.6,23.95,.22);for(const f of [...A,SC])block(f,-.1,f.long+.1,40.6,41.1,.38);block(S,3,S.long,40.4,40.9,.3)})
    for(const u of [6.4,12,17.9])rib(N,u,24,39.6);for(const u of [4.9,10.1,15.6])rib(S,u,28,39.8);for(const u of [.6,5.8,10.7])rib(SC,u,27,39.6);for(const u of [5.8,10.8])rib(NC,u,20,39.6)
    for(const [f,g] of [[A[0],A[1]],[A[1],A[2]]]){const q=f.at(f.long),n=[(f.n[0]+g.n[0])/1.85,(f.n[1]+g.n[1])/1.85],d=[-n[1],n[0]];const c=face([q[0]-d[0]*-.6,q[1]-d[1]*-.6],[q[0]+d[0]*-.6,q[1]+d[1]*-.6]),b=c.n[0]*n[0]+c.n[1]*n[1]>0?c:face(c.at(c.long),c.at(0));rib(b,b.long/2,15,39.6,{out:1.5})}
    // Marks of vaults inside, and the floor with its benches.
    const inN=face(Q(1.4,1.35),Q(17.9,1.35)),inS=face(Q(17.9,13.5),Q(1.4,13.5));loose(TRIM,PLAIN,()=>{for(const f of [inN,inS])for(const u of [5.4,11])block(f,u-.25,u+.25,26,38.5,.3)})
    k.using({ink:'#bda98c',kind:PAVING},()=>{for(const r of [HALL,CHOIR])k.lid(r,18.9)});k.using({ink:'#b3a084',kind:PAVING},()=>k.solid([Q(17,3),Q(17,12),Q(19.8,12),Q(19.8,3)],18.4,19.2))
    loose('#8c4a35',WOOD,()=>{for(let i=0;i<8;i++)for(const [a,b] of [[2.2,6.4],[8.4,12.6]]){const f=face(Q(4.4+i*1.35,a),Q(4.4+i*1.35,b));block(f,0,f.long,19.3,19.4,.2,-.2);block(f,0,f.long,19.55,19.85,-.2,-.26);for(const u of [.3,f.long-.3])block(f,u,u+.1,18.9,19.3,.15,-.15)}})
  })
  k.using(story(['Stair turret','Treppenturm'],['A stair turret at the south-west corner of the church. The small white hut on top covers the way out to the view over castle, village and mountains.','Treppenturm an der Südwestecke der Kirche. Das kleine weiße Häuschen oben deckt den Ausgang zur Aussicht über Burg, Ort und Berge.']),()=>{
    const [x,z]=[2.1,11.4],ring=arc(x,z,2.75,0,360,8);paint(SAND,ASHLAR,()=>wall(ring,45,{rag:.1,step:3,foot:14,windows:[262,300].flatMap(a=>[24,29,34,39,42.4].map((y,i)=>{const q=(a+(i%2?25:-20))/57.3;return [x+Math.sin(q)*2.6,z-Math.cos(q)*2.6,y,.36,1.2,'rect','dark']}))}))
    loose(DARK_,PLAIN,()=>{k.cone(x,z,2.95,2.95,32.4,32.8,8);k.cone(x,z,2.95,3,44.4,44.8,8)});k.using({ink:'#8d8f8e',kind:IRON,loose:true},()=>{for(let i=0;i<8;i++){const a=i*.7854,b=a+.7854,q=t=>[x+Math.sin(t)*2.5,z-Math.cos(t)*2.5];const [c,d]=[q(a),q(b)];k.beam([c[0],45,c[1]],[c[0],46.1,c[1]],.06);for(const y of [45.55,46.1])k.beam([c[0],y,c[1]],[d[0],y,d[1]],.05)}})
    loose('#d9dbd8',PLAIN,()=>k.solid([[x-.9,z-1.4],[x-1.1,z+1],[x+.9,z+1.2],[x+1.1,z-1.2]],45,47));loose('#454d52',GLASS,()=>{for(const f of [face([x-.92,z-1.45],[x-1.12,z+1.05]),face([x-1.1,z+1.03],[x+.9,z+1.23])])block(f,.3,f.long-.3,45.7,46.7,.03)})
  })

  /* ---- Before the north side ---- */
  k.using(story(['Cloister and wall walk','Kreuzgang und Wehrgang'],['Along the north side the monks had no room for a cloister with four wings. A vaulted passage lies here instead, with a walk above it. Rows of narrow supports hold it above the ravine.','An der Nordseite fehlte den Mönchen der Platz für einen Kreuzgang mit vier Flügeln. Stattdessen liegt hier ein gewölbter Gang, darüber ein Umgang. Schmale Pfeiler in dichter Reihe stützen ihn über der Schlucht.']),()=>{
    const F=face(Q(19,-5.9),Q(-2.2,-5.5)),E=face(Q(23,-1.5),Q(19,-5.9)),l=F.long,bay=l/7,open=[]
    for(let i=0;i<7;i++){const u=(i+.5)*bay;if(i<5){open.push(light(F,u,13.2,1.5,3.1,{kind:'round',rim:false}));open.push(light(F,u,18.8,1.1,3,{}))}else if(i===5){open.push(light(F,u-.1,17,1.9,2.2,{kind:'segment',rim:false}));open.push(light(F,u-.1,22.1,2,4.3,{trace:'full'}))}else open.push(light(F,u,18.4,.8,1.5,{kind:'rect',back:'dark'}))}
    paint(WARM,ASHLAR,()=>wall([Q(-2.2,-5.5),Q(-2.2,-4.2),Q(18.4,-4.6),Q(22,-.7),Q(23,-1.5),Q(19,-5.9)],[[...F.at(0),24.6],[...F.at(bay*4.9),24.8],[...F.at(bay*5.2),27],[...F.at(bay*5.9),26.9],[...F.at(bay*6.3),23.6],[...F.at(l),23.2]],{rag:.25,windows:open,foot:(x,z)=>Math.min(ground(x,z),11)-2.5}))
    for(let i=0;i<=7;i++)rib(F,Math.min(l-.4,Math.max(.4,i*bay)),i<2?11:7,i===5||i===6?26.4:23.4,{w:.85,out:1.25,mid:19})
    loose(DARK_,PLAIN,()=>block(F,0,bay*5,17.4,17.75,.24));void E
    // Walls across with arches one above the other, and the vault that is left between them.
    paint(SAND,RUBBLE,()=>{for(const u of [-1.4,2.8,6.6,12,18]){const [a,b]=[Q(u,-4.6),Q(u,.4)],c=Q(u,-2.2);line(a,b,.8,[[...a,21.8],[...b,24.6]],{rag:.35,windows:[[...c,13,2,3.2,'pointed'],[...c,18,1.8,2.9,'pointed']]})}k.solid([Q(2.8,-4.4),Q(2.8,.1),Q(18.3,.1),Q(18.3,-4.7)],16.5,17.9)})
  })
  k.using(story(['Chapel at the choir','Kapelle am Chor'],['A chapel with narrow pointed windows leans against the choir. Some of the windows are walled up.','Eine Kapelle mit schmalen Spitzbogenfenstern lehnt sich an den Chor. Einige Fenster sind zugemauert.']),()=>{
    const fs=CHAPEL.map((q,i)=>face(CHAPEL[(i+1)%CHAPEL.length],q)),g=[1,2,3,4].map(i=>face(CHAPEL[i],CHAPEL[i+1])),inner=[Q(20.2,1.9),Q(28.4,1.7),Q(29,-.1),Q(28,-1.5),Q(22.8,-1.8),Q(20.2,-1.2)],w=[];void fs
    for(const f of g){const n=f.long>5?3:1;for(let i=0;i<n;i++){const u=f.long*(i+.5)/n;if(f.long<1.9)continue;w.push(light(f,u,22.1,1,3.9,{trace:i%2?'full':'rest',back:i===1?'stone':undefined}));if(i!==1)w.push(light(f,u,14.6,1.2,2.9,{kind:'round',rim:false,back:'dark'}))}}
    paint(DARK_,ASHLAR,()=>wall(CHAPEL,28,{rag:.35,inner:[inner],windows:w,foot:11}))
    loose(TRIM,PLAIN,()=>{for(const f of g){block(f,0,f.long,20.9,21.2,.2);block(f,0,f.long,27,27.3,.25)}});for(const f of g)rib(f,.35,12,27,{w:.7,out:.8,mid:20.9})
  })
  k.using(story(['Bahrhaus','Bahrhaus'],['A roofless house between the church and the court, high above the ravine to the north. Its name means house of the bier.','Ein Haus ohne Dach zwischen Kirche und Hof, hoch über der Schlucht im Norden.']),()=>{
    const [w,s,e,n]=BAHR.map((q,i)=>face(q,BAHR[(i+1)%4])),inner=[[-4.6,-12.9],[-7.1,-5.9],[-2.7,-4.2],[-.2,-10.9]]
    paint(WARM,RUBBLE,()=>wall(BAHR,[[...BAHR[0],22.2],[...BAHR[3],21.6],[...BAHR[1],19],[...BAHR[2],18]],{rag:.5,inner:[inner],foot:(x,z)=>ground(x,z)-3,windows:[light(n,2.1,17.6,1.1,1.9,{kind:'rect'}),light(n,4.6,17.6,1.1,1.9,{kind:'rect'}),light(w,6,13.4,1.2,2.4,{back:'door'}),light(s,3.4,14,1.1,2.2),light(e,4,17,.8,1.4,{kind:'rect'})]}))
    for(const u of [.5,n.long-.5])rib(n,u,4,21,{out:1.1})
    // The wall that goes on to the west.
    paint(WARM,RUBBLE,()=>{line([-5.2,-14.4],[-16.4,-16.9],1.2,[[-5.2,-14.4,19.4],[-10,-15.4,16.2],[-13,-16,14.6],[-16.4,-16.9,15.6]],{rag:.5,windows:[[-9.6,-15.4,13.4,.8,1.2,'rect']]});line([-16.4,-16.9],[-22.7,-19.8],1.1,[[-16.4,-16.9,13.2],[-22.7,-19.8,10.4]]);line([-22.7,-19.8],[-25.7,-17.8],1,10.6);line([-16.2,-16.6],[-18.6,-10],1,[[-16.2,-16.6,14.6],[-18.6,-10,15]],{windows:[[-17.6,-12.6,12.6,1.2,1.7,'round']]});line([-18.6,-10],[-8.4,-7],.9,14.8,{rag:.3})
      wall([[-22.7,-7.5],[-14.5,-4.2],[-13.9,-8],[-21.3,-11]],14.9,{rag:.3,inner:[[[-21.7,-7.9],[-15.2,-5.3],[-14.8,-7.6],[-20.8,-9.9]]]})})
  })

  /* ---- The castle in the west ---- */
  k.using(story(['Kaiserhaus','Kaiserhaus'],['Emperor Charles IV had this palace built from 1364. Its north wall with three rows of windows stands on the edge of the rock, high above the Hausgrund.','Kaiser Karl IV. ließ diesen Palast ab 1364 bauen. Seine Nordwand mit drei Fensterreihen steht am Rand des Felsens, hoch über dem Hausgrund.']),()=>{
    const a=[-56.9,-34.8],b=[-33,-20.4],f=face(b,a),g=face([-32.4,-21.4],[-56.3,-35.8]),l=f.long;void g
    const tops=[[0,15.5],[2.5,18],[5,19.6],[8,18.8],[11.5,19.3],[14,21.1],[17,20.2],[19,21.3],[21,19.4],[24,20.6],[26,21.4],[l,20.4]].map(([u,y])=>[...f.at(u),y])
    paint(WARM,RUBBLE,()=>{
      wall([f.at(0,.7),f.at(l,.7),f.at(l,-.7),f.at(0,-.7)],tops,{rag:.8,step:1,foot:(x,z)=>Math.min(ground(x,z),9)-4,windows:[...[4.4,7.6,14.6,17.4,20.4,25.6].map((u,i)=>light(f,u,17.2,i%3===1?1.1:.85,1.5,{kind:'rect'})),...[3.2,6.4,9.2,12.2,15.4,18.6,22,25].map((u,i)=>light(f,u,13.6,i===4?1.5:1,i===4?2.2:1.6,{kind:i%3===1?'segment':'rect'})),...[5,11,20].map(u=>light(f,u,8.6,.5,1.3,{kind:'rect',back:'dark'}))]})
      // Remains of the rooms in front of it.
      line([-51.5,-17.4],[-54.2,-13.2],1,15.6,{rag:.5});line([-47.6,-17.6],[-51.5,-18.9],1,15.8,{rag:.5});line([-36,-16.1],[-46.4,-21.8],.9,[[-36,-16.1,14.6],[-46.4,-21.8,15.4]],{rag:.5});line([-38,-23.6],[-40.2,-19.2],.9,15.2,{rag:.6})
      line([-33,-20.4],[-30.5,-15.6],1.1,[[-33,-20.4,15],[-30.5,-15.6,14.6]],{rag:.5})
    })
    k.using({ink:'#7a614a',kind:WOOD,loose:true},()=>{for(let i=0;i<8;i++){const q=[-45.6+i*1.05,-22.6+i*.6];k.beam([q[0]-.6,14.9,q[1]+1],[q[0]+.6,14.9,q[1]-1],.9,.1)}})
  })
  k.using(story(['Castle museum','Burgmuseum'],['The western house stands on the highest point of the castle towards the valley. A modern roof protects it, and the museum of the castle is inside.','Das westliche Haus steht am höchsten Punkt der Burg zum Tal hin. Ein neues Dach schützt es, darin liegt das Burgmuseum.']),()=>{
    const [w,e,n,o]=HOUSE.map((q,i)=>face(q,HOUSE[(i+1)%4])),c=HOUSE.reduce((s,q)=>[s[0]+q[0]/4,s[1]+q[1]/4],[0,0]),inner=HOUSE.map(q=>[q[0]+(c[0]-q[0])*.17,q[1]+(c[1]-q[1])*.17])
    paint(WARM,RUBBLE,()=>wall(HOUSE,[[...HOUSE[0],18.8],[...HOUSE[1],21.4],[-64,-15.4,20.3],[-60,-16.2,18.2],[-56,-20,18.8],[...HOUSE[2],17.2],[...HOUSE[3],18.6],[-64,-28.5,18.9]],{rag:.35,inner:[inner],foot:(x,z)=>Math.min(ground(x,z),13)-4,windows:[light(e,8.4,14.1,1.3,2.3,{kind:'round',back:'door'}),light(e,14,15.4,.7,1,{kind:'rect',back:'dark'}),...[4.2,8].map(u=>light(w,u,15.2,.9,1.5,{kind:'rect',back:'pane'})),...[4,9.4,13.8].map(u=>light(o,u,15,.75,1.4,{kind:'rect',back:'pane'}))]}));void n
    const V=(q,y)=>[q[0],y,q[1]],r0=[(inner[0][0]+inner[1][0])/2,(inner[0][1]+inner[1][1])/2],r1=[(inner[2][0]+inner[3][0])/2,(inner[2][1]+inner[3][1])/2],[A,B,C,E]=inner.map((q,i)=>V(q,i<2?16.8:16.2)),R0=V(r0,18.3),R1=V(r1,17.7)
    k.using({ink:'#8b8a84',kind:SLATE},()=>{k.quad(B,C,R1,R0);k.quad(E,A,R0,R1);k.lid(inner,16,[],true)});paint(WARM,RUBBLE,()=>{for(const [p0,p1,q] of [[A,B,R0],[C,E,R1]])k.quad([p0[0],16,p0[2]],[p1[0],16,p1[2]],p1,p0),k.tri(p0,p1,q,[[0,0],[9,0],[4.5,2]]);for(const [p0,p1] of [[B,C],[E,A]])k.quad([p0[0],16,p0[2]],[p1[0],16,p1[2]],p1,p0)})
  })
  k.using(story(['Round tower and south wall','Rundturm und Südmauer'],['A round tower guards the corner above the way up. The wall beside it still has two windows and seats beside them.','Ein Rundturm schützt die Ecke über dem Aufgang. Die Mauer daneben hat noch zwei Fenster.']),()=>{
    const [x,z]=[-62.9,-9],s=face([-59.2,-5.6],[-49.8,.6])
    paint(SAND,RUBBLE,()=>{
      wall(arc(x,z,3.7,0,360,18),[[-66,-10,16.2],[-63,-6,16.6],[-60,-8,17],[-63,-12.6,17.4]],{rag:.4,step:1,inner:[arc(x,z,2.6,0,360,12)],foot:2,windows:[[x-3.1,z+2,13.6,.4,1.1,'rect','dark'],[x+.4,z+3.6,11.2,.4,1.1,'rect','dark']]})
      wall([s.at(0,.6),s.at(s.long,.6),s.at(s.long,-.7),s.at(0,-.7)],[[...s.at(0),20.6],[...s.at(3),20.4],[...s.at(4.6),18.6],[...s.at(6.2),18.8],[...s.at(8),21.3],[...s.at(s.long),20.8]],{rag:.5,step:.9,foot:(x,z)=>ground(x,z)-3,windows:[light(s,3.4,15.6,.95,1.7,{kind:'rect'}),light(s,7.9,15.6,.95,1.7,{kind:'rect'})]})
      line([-49.8,.6],[-37.5,9.3],1.2,[[-49.8,.6,16.2],[-44,4.6,15],[-37.5,9.3,15]],{rag:.35});line([-37.5,9.3],[-28.4,14.4],1.2,15.4,{rag:.35});line([-59.2,-5.6],[-56.2,-9.6],1.1,[[-59.2,-5.6,20],[-56.2,-9.6,16]],{rag:.6});line([-50.4,.2],[-48.2,-3.6],1,[[-50.4,.2,19.6],[-48.2,-3.6,15.4]],{rag:.5})
    })
  })
  k.using(story(['Gates and walls','Tore und Mauern'],['The way up runs below the south wall, through the lower gate and the gate tower, before it reaches the court.','Der Weg führt unter der Südmauer durch das untere Tor und den Torturm in den Hof.']),()=>{
    const [w,s,e,n]=GATE.map((q,i)=>face(q,GATE[(i+1)%4])),inner=GATE.map(q=>[q[0]+(-26.8-q[0])*.34,q[1]+(17.4-q[1])*.34]),[a,b,c,d]=LOWER.map((q,i)=>face(q,LOWER[(i+1)%4]));void d
    paint(SAND,RUBBLE,()=>{
      wall(GATE,[[...GATE[0],20.6],[...GATE[1],19.4],[...GATE[2],21.2],[...GATE[3],20]],{rag:.5,inner:[inner],foot:(x,z)=>ground(x,z)-3,windows:[light(s,2.9,9.4,1.6,3,{kind:'round',back:'dark'}),light(s,2.9,15.4,.8,1.4,{kind:'rect'}),light(e,3,15.4,.8,1.4,{kind:'rect'}),light(w,3,15.4,.7,1.2,{kind:'rect'}),light(n,3,14.6,1,1.9,{kind:'rect'})]})
      wall(LOWER,[[...LOWER[0],6.4],[...LOWER[1],5.6],[...LOWER[2],2.4],[...LOWER[3],6.6]],{rag:.5,inner:[[[-39.7,27.3],[-43,33.8],[-39.6,36],[-35.6,29.3]]],foot:(x,z)=>ground(x,z)-3,windows:[[...a.at(6.2),-2.6,2.5,3.6,'round'],[...c.at(4.4),-1.2,2.5,3.4,'round'],light(b,3.2,.4,.9,1.4,{kind:'rect'})]})
      const run=(path,thick,up,o)=>{for(let i=1;i<path.length;i++)line(path[i-1],path[i],thick,(x,z)=>ground(x,z)+up,{rag:.12,...o})}
      const level=(path,thick)=>{for(let i=1;i<path.length;i++){const [a,b]=[path[i-1],path[i]];line([a[0],a[1]],[b[0],b[1]],thick,[a,b],{rag:.15,foot:(x,z)=>ground(x,z)-4})}}
      level([[-65.8,-11.4,7.4],[-72.9,.4,3.4],[-67.5,7,2.6],[-60.8,13.2,1.8],[-51.6,19.1,3.4],[-47.2,22.4,3.4],[-42.3,29.4,3.2]],1.1)
      level([[-57.4,26.5,-6],[-44.8,34.7,-1.6]],.9);level([[-39.1,38.2,-2.4],[-22,46,-1.6],[-5.2,53.6,-1.4],[10,59.5,-1]],1);level([[42.6,10.4,27.4],[46,12.4,33]],.8);void run
      // The wall of the stair before the church.
      wall([[-5.8,2],[-1.6,3.3],[-.1,-1.2],[6,.7],[5.6,1.9],[.7,.4],[-.8,4.7],[-6.2,3.2]],[[-5.8,2,16.4],[-1,3,18],[6,1,19]],{rag:.3})
    })
    k.using({ink:'#a8967a',kind:PAVING},()=>k.stairs([-9,3,14.1],[-.8,6.4,18.6],2.4,{solidTo:12}))
    k.using({ink:'#8d8f8e',kind:IRON,loose:true},()=>{const q=[[24.1,-20.6],[27,-15.9],[34.8,-6.8]],r=[[-5.2,53.2],[-4.4,48]],w=[[-36,-16.1],[-30.7,-13.7]];for(const path of [q,r,w])for(let i=1;i<path.length;i++){const f=face(path[i-1],path[i]),n=Math.ceil(f.long/1.6);for(let j=0;j<=n;j++){const u=f.long*j/n,[x,z]=f.at(u),y=ground(x,z);k.beam([x,y-.2,z],[x,y+1.1,z],.06);if(j<n){const [a,b]=f.at(f.long*(j+1)/n),h=ground(a,b);for(const v of [.6,1.1])k.beam([x,y+v,z],[a,h+v,b],.05)}}}})
  })
  k.using(story(['Entrance with ticket office','Eingang mit Kasse'],['A new house with a folded slate roof and a band of glass, built into the rock at the entrance.','Ein neues Haus mit gefaltetem Schieferdach und einem Band aus Glas, am Eingang in den Fels gebaut.']),()=>{
    const r=[[-17.7,33.3],[-9.2,44],[-3.2,41.5],[-5.8,35.1],[-7,33.5],[-11.4,30.2]],top=[6.4,6.6,7.8,8.2,8.2,7.2],n=r.length
    paint(SAND,RUBBLE,()=>k.solid(r.map(q=>[-10+(q[0]+10)*.92,37+(q[1]-37)*.92]).reverse(),-3,5))
    k.using({ink:'#4f565c',kind:SLATE},()=>{const c=[-9.4,8.6,37];r.forEach((q,i)=>{const s=r[(i+1)%n],A=[q[0],top[i],q[1]],B=[s[0],top[(i+1)%n],s[1]],lo=y=>[y[0],3.4,y[2]];k.tri(A,B,c,[[0,0],[5,0],[2,4]]);k.quad(lo(A),lo(B),B,A)});k.lid(r,3.4,[],true)})
    loose('#6d8896',GLASS,()=>{const f=face([-13.4,38.7],[-5,34.6]),q=[[-13.7,6.55,38],[-12.6,6.58,39.4],[-8.6,8.68,37.5],[-9.7,8.68,36.4]];k.quad(...q);k.quad(q[3],q[2],[-5.4,8.35,36],[-6.4,8.3,34.5]);void f})
  })

  /* ---- Rock, graves, trees ---- */
  k.using({ink:ROCK,kind:PLAIN},()=>{
    // [x, z, long, wide, turn, foot, top]
    for(const [x,z,a,b,t,y0,y1] of [[-26,-13,5,4,20,10,17.5],[-29,1,4.5,3,60,10,18.6],[-24.5,5,3.6,2.2,30,10,17.4],[9,20,6,2.6,68,14,31.4],[20,24,8,3,68,18,33],[31,25,6,3.4,60,18,36.6],[42,18,5,4,20,18,37],[4,34,4.4,3,10,8,33.4],[7,44,5,3.4,20,-2,18.4],[46,2,4.5,3,30,14,24.6],[41,10,3,2.6,0,16,28.6],[-73,7,5.4,4,30,-18,1.6],[-68,13,5,3.4,-40,-20,.4],[-44,-31,7,3,-60,-30,6],[-38,-27,5,3,-60,-32,3.6],[-52,-37,6,3.4,-60,-34,4.4],[-30,-22,5,3,-50,-30,4],[-12,-19,7,3,-75,-28,4],[2,-15,6,3,-70,-22,6.6],[14,-12,7,3,-70,-16,9],[24,-9,5,3,-65,-6,10.6],[-61,-36,4,3,-40,-20,9.4],[-72,-25,4,3,30,-16,5.4],[-66,18,4.6,3,20,-20,-4.6]])tor(x,z,a,b,t,y0,y1)
  })
  loose('#8b867b',PLAIN,()=>{for(let i=0;i<46;i++){const x=37+roll()*20,z=-33+roll()*24;if(z<-36+(x-24)*.2)continue;const y=ground(x,z),f=face([x-.32,z],[x+.32,z+.06]);block(f,0,.64,y-.2,y+.55+roll()*.6,.1)}})
  for(let i=0;i<40;i++)p.tree(36+roll()*21,-33+roll()*23,{kind:'bush',h:.7+roll()*.7,ink:['#5d7a3e','#8a4a5a','#6d8a45'][i%3]})
  for(const [x,z,h] of [[-41,-6,14],[-35,-2,13],[-28,-9,12],[-25,-12,10],[-20,9,8],[-46,-9,7],[-10,14,6],[-28,38,8],[34,-22,13],[30,-14,12],[52,-6,11]])p.tree(x,z,{kind:'round',h,ink:['#5f7a3c','#6f8842','#4f6a34'][Math.floor(roll()*3)]})
  for(let i=0;i<60;i++){const a=roll()*6.28,x=-14+Math.cos(a)*(34+roll()*34),z=6+Math.sin(a)*(26+roll()*20);if(!within(PLACE,x,z))p.tree(x,z,{kind:'bush',h:1.4+roll()*2,ink:'#5b7539'})}
  // Benches in the court, where plays are given.
  loose('#5a3d2c',WOOD,()=>{for(let i=0;i<9;i++){const c=[-50+i*1.7,-7.6+i*1.1],f=face([c[0]-1.1,c[1]+1.7],[c[0]+1.1,c[1]-1.7]);block(f,0,f.long,14.35,14.45,.2,-.2);block(f,0,f.long,14.6,14.95,-.2,-.28);for(const u of [.3,f.long-.4])block(f,u,u+.1,13.6,14.4,.15,-.15)}})
  for(const [x,z] of [[-30,9],[-14,-1],[-11,1],[-44,-12],[-32,24],[-20,24],[12,4],[46,-20],[3,12.6]]){const on=within(HALL,x,z)?18.9:Math.hypot(x-3,z-12.6)<1?45:undefined;p.person(x,z,roll()*360,{...on?{y:on}:{},coat:['#8a5a4a','#4f6a86','#c0b49a','#5b6b50'][Math.floor(roll()*4)]})}
}

export const castle=surveyed({
  id:'oybin',office:'sn',survey:250,name:['Oybin Castle and Monastery','Burg und Kloster Oybin'],place:['Oybin near Zittau, Saxony','Oybin bei Zittau, Sachsen'],spot:[14.7414,50.8440],zero:470,seed:31,reach:120,farthest:1100,
  field:[-10,0,260,260],shade:[-10,4,110],soil:{uGrass:'#5d7440',uDry:'#77804f',uSoil:'#a08a6c',uRock:'#a59d8e',uTree:'#3f5a31'},sun:[205,42],air:['#7ea9d3','#dde6ea'],
  look:{wall:['#ddd2bb',6],trim:'#efe9dc',eaves:.4,chimneys:true,windows:{kind:'rect',wide:1,high:1.5,every:2.9,story:3},loose:true,parts:[[-12,-7,{skip:true}],[15,8,{skip:true}],[25,12,{skip:true}],[-60,-22,{skip:true}],[-10,36,{skip:true}],[-5,-9,{skip:true}],[-60,-12,{skip:true}]],without:PLACE},
  clear:(x,z)=>within(PLACE,x,z)||edge(PLACE,x,z)<3,fields:0,land,more,woods:[2600,.7],
  stages:[[2025,['The ruins today','Die Ruine heute'],['Castle and monastery burned down after a stroke of lightning in 1577. In 1681 a fall of rock destroyed the buildings before the church. The ruins have been under repair since 1992.','Burg und Kloster brannten 1577 nach einem Blitzschlag aus. 1681 zerstörte ein Felssturz die Gebäude vor der Kirche. Seit 1992 wird die Ruine gesichert.']]],
  home:[[-12,18,2],222,26,150],mini:{view:[[-12,18,2],222,30,200],foot:-22},
  sights:[
    [['From the south-west','Von Südwesten'],[-14,16,4],222,24,135],[['Church from the court','Kirche vom Hof'],[4,27,6],286,10,46],[['Inside the church','In der Kirche'],[20,28,8],292,24,30],[['North side above the ravine','Nordseite über der Schlucht'],[10,20,-4],20,8,70],
    [['Kaiserhaus','Kaiserhaus'],[-46,14,-24],12,14,62],[['Castle from the west','Burg von Westen'],[-60,8,-10],250,6,70],[['From above','Von oben'],[-14,14,4],200,62,150]],
  story:[
    ['The rock near Zittau was already fortified in the Bronze Age. In the early 14th century a castle here guarded two trade roads over the mountains to Bohemia. Heinrich of Leipa enlarged it between 1311 and 1316.','Der Felsen bei Zittau war schon in der Bronzezeit befestigt. Im frühen 14. Jahrhundert sicherte hier eine Burg zwei Handelsstraßen über das Gebirge nach Böhmen. Heinrich von Leipa baute sie zwischen 1311 und 1316 aus.'],
    ['Emperor Charles IV had the Kaiserhaus built from 1364. In 1369 he gave the mountain to the Celestine monks as a monastery. Their church was built from 1366 to 1384. In 1429 Hussite troops attacked in vain; part of the treasure of Prague Cathedral had been brought here for safety.','Kaiser Karl IV. ließ ab 1364 das Kaiserhaus errichten. 1369 stiftete er auf dem Berg ein Kloster der Cölestiner. Deren Kirche entstand von 1366 bis 1384. 1429 griffen Hussiten vergeblich an; ein Teil des Prager Domschatzes war hierher in Sicherheit gebracht worden.'],
    ['The monastery was dissolved during the Reformation. After the fire of 1577 trees grew over the walls. Painters found them again: Johann Alexander Thiele in the early 18th century, Caspar David Friedrich in 1810 and Carl Gustav Carus in 1820.','Das Kloster wurde in der Reformation aufgehoben. Nach dem Brand von 1577 wuchsen Bäume über die Mauern. Maler entdeckten sie wieder: Johann Alexander Thiele im frühen 18. Jahrhundert, Caspar David Friedrich 1810 und Carl Gustav Carus 1820.']
  ],
  about:['The ground, the heights of the walls and the village follow the official survey of Saxony, the outlines of the ruins the open map. Windows, supports and tracery were placed after photographs; their sizes are estimated, as are the broken tops of the walls. Rocks are simplified, and trees that hide the ruins in summer are left out.','Gelände, Mauerhöhen und Ort folgen der amtlichen Vermessung Sachsens, die Umrisse der Ruinen der freien Karte. Fenster, Pfeiler und Maßwerk sind nach Fotografien gesetzt, ihre Größe ist geschätzt, ebenso die gebrochenen Mauerkronen. Felsen sind vereinfacht, und Bäume, die im Sommer die Ruine verdecken, fehlen.'],
  sources:[['Burg und Kloster Oybin: history','https://burgundkloster-oybin.com/geschichte/']]
})
