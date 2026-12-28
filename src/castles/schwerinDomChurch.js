import {brickwork} from './brickgothic.js'
import {PLAIN,SLATE,TILES} from './kit.js'

// Schwerin Cathedral with its cloister, drawn along its own axis: u to the choir, w to the south, metres from the crossing; y 0 is the
// ground 45.9 m above the sea. Outlines and heights come from the survey of Mecklenburg-Vorpommern, windows, niches and friezes by scale from photographs.
const turn=2.2,A=Math.cos(turn/57.29578),B=Math.sin(turn/57.29578)
export const D=(u,w)=>[u*A-(w+7.2)*B,u*B+(w+7.2)*A]
const OLD=[-1e4,1888],NEW=[1889,1e4],BEIGE='#cbb793',LEAD='#8b8f90'
// The outer wall of the chapels round the choir, from the south to the north, without its buttresses.
const HALF=[[31.6,13.6],[34.7,17.1],[40.2,16.3],[42.6,12.7],[46.5,12.5],[49.6,9],[49.3,5],[52.3,2.7]],CHAPELS=[...HALF,...HALF.map(([u,w])=>[u,-w]).reverse()]
const APSE=[90,54,18,-18,-54,-90].map(a=>[35+7.35*Math.cos(a/57.29578),7.35*Math.sin(a/57.29578)])

export function cathedral(k,{fine=true}={}){
  const b=brickwork(k,{D,turn,fine}),{c,P,side,sides,wall,gabled,window,niche,portal,ledge,frieze,buttress,flyer,roof,ridge,prism,spire,coping,clock,block,loose,paint,fill,strip}=b
  const item=(name,text,draw)=>k.using({item:{name,text}},draw)
  /** A face along the church at the distance w, s 1 south, -1 north; on(u): its place on that face. */
  const along=(u0,u1,w,s)=>{const f=s>0?side([u0,w],[u1,w]):side([u1,-w],[u0,-w]);f.on=u=>s>0?u-u0:u1-u;return f}
  /** A buttress at a corner that points along [du, dw]. */
  const pier=(u,w,[du,dw],wide,stages,o)=>{const l=Math.hypot(du,dw),x=du/l,y=dw/l,f=side([u-y*wide/2*1,w+x*wide/2],[u+y*wide/2,w-x*wide/2]),g=f.n[0]*(D(du,dw)[0]-D(0,0)[0])+f.n[1]*(D(du,dw)[1]-D(0,0)[1])>0?f:side([u+y*wide/2,w-x*wide/2],[u-y*wide/2,w+x*wide/2]);buttress(g,wide/2,wide,stages,o)}
  const three=(f,u,y,w,h,o)=>window(f,u,y,w,h,{n:3,...o}),plinth=f=>ledge(f,1.6,{h:.22,out:.14})

  item(['Nave','Langhaus'],['The nave was the last part to be finished; its vault was closed in the early 15th century. Half arches of brick reach over the south aisle and hold the high wall.','Das Langhaus wurde zuletzt fertig, sein Gewölbe schloss sich im frühen 15. Jahrhundert. Halbe Bögen aus Backstein greifen über das südliche Seitenschiff und stützen die Hochwand.'],()=>{
    for(const s of [1,-1]){
      const hi=along(-37.4,-7.5,7.2,s),low=along(-43.2,-13.8,13.8,s),top=s>0?17:21,from=s>0?22:25.6,bays=[-38.4,-29.8,-23,-16.3]
      wall(hi,16,30.4,[-35.2,-29.8,-23,-16.3,-10.6].map(u=>three(hi,hi.on(u),s>0?23.2:26,s>0?2.5:2.2,s>0?5:3,{steps:fine?1:0})));frieze(hi,29.5)
      wall(low,-3,top,bays.map((u,i)=>s>0&&i===2?window(low,low.on(u),7,2.5,7.2,{n:3}):three(low,low.on(u),s>0?4.6:6.5,i?2.8:3.2,s>0?10:11)).concat(s>0?[portal(low,low.on(-23),.1,2,5,{steps:3})]:[]));frieze(low,top-.95);plinth(low)
      roof([[-43.6,s*14.2,top-.1],[-13.8,s*14.2,top-.1],[-13.8,s*7.2,from],[-43.6,s*7.2,from]])
      for(const u of [-33.2,-26.4,-19.6]){
        buttress(low,low.on(u),1.4,s>0?[[-3,7,2.1],[7,17.4,1.9]]:[[-3,8,2],[8,19.4,1.3]])
        if(s>0){flyer([u,7.2],[u,16],[28.6,22.6],[26.2,17.6],[6.7,8.6],15,{w:1.3});ledge(low,17.1,{a:low.on(u)-.7,b:low.on(u)+.7,h:.25,out:1.95})}
      }
      roof([[-37.4,s*7.7,30.2],[-3,s*7.7,30.2],[0,0,43],[-37.4,0,43]])
    }
    ridge([-37.4,0,43],[0,0,43])
  })

  /* The choir with its walk and five chapels */
  item(['Choir and chapels','Chor und Kapellen'],['The Gothic rebuilding began about 1270, and the choir was finished in 1326. An aisle runs all round it and opens into five chapels, as in the great cathedrals of France.','Um 1270 begann der gotische Neubau, 1326 war der Chor vollendet. Ein Umgang läuft um ihn herum und öffnet sich in fünf Kapellen, wie bei den großen Kathedralen Frankreichs.'],()=>{
    for(const s of [1,-1]){
      const hi=along(7.5,35,7.2,s),low=along(13.8,31.6,13.6,s),mid=[10.4,16.1,21.7,27.3,32.6]
      wall(hi,16,28,mid.map(u=>three(hi,hi.on(u),22,2.5,4.8,{steps:fine?1:0})));frieze(hi,27.1)
      wall(low,-3,17,(s>0?[29.2]:[17,22.4,28.8]).map(u=>window(low,low.on(u),4,2.1,10.2,{n:2})));frieze(low,16.05);plinth(low)
      for(const u of s>0?[31.2]:[26.3,31.2])buttress(low,low.on(u),1,[[-3,8,1.6],[8,15,1.1]])
      const split=26,own=u=>({ink:u<split?c.tile:LEAD,kind:u<split?TILES:SLATE});for(const [a,e] of [[13.8,split],[split,31.6]])roof([[a,s*14.1,16.9],[e,s*14.1,16.9],[e,s*7.2,21.4],[a,s*7.2,21.4]],own(a))
      roof([[3,s*7.7,27.8],[35,s*7.7,27.8],[35,0,38.2],[0,0,38.2]]);roof([[7.5,s*13.8,17.2],[13.8,s*13.8,17],[13.8,s*7.2,21.4],[7.5,s*7.2,21.6]])
      for(const u of [13.3,18.9,24.5,30])loose(c.deep,()=>block(hi,hi.on(u)-.3,hi.on(u)+.3,21,27,.22))
    }
    ridge([0,0,38.2],[35,0,38.2])
    for(let i=1;i<APSE.length;i++){const [p,q]=[APSE[i-1],APSE[i]],f=side(p,q),out=([u,w])=>[35+(u-35)*1.07,w*1.07,27.8];wall(f,16,28,[window(f,f.long/2,22,2,4.8,{n:2,steps:fine?1:0})]);frieze(f,27.1);roof([out(p),out(q),[35,0,38.2]])}
    // The roof of the walk, from the wall of the apse to the chapels.
    const inner=([u,w])=>{if(u<35)return [u,Math.sign(w)*7.2,21.4];const a=Math.atan2(w,u-35);return [35+7.2*Math.cos(a),7.2*Math.sin(a),21.4]},out=([u,w])=>{const l=Math.hypot(u-35,w);return [35+(u-35)*(1+.4/l),w*(1+.4/l),16.9]}
    for(let i=1;i<CHAPELS.length;i++){
      const [p,q]=[CHAPELS[i-1],CHAPELS[i]],f=side(p,q),m=f.long/2,ip=inner(p),iq=inner(q);wall(f,-3,17,f.long>3.6?[window(f,m,4,2,10.2,{n:2})]:[]);frieze(f,16.05);plinth(f)
      roof([out(p),out(q),iq],{ink:LEAD,kind:SLATE});if(Math.hypot(ip[0]-iq[0],ip[1]-iq[1])>.05)roof([out(p),iq,ip],{ink:LEAD,kind:SLATE})
      if(i<CHAPELS.length-1&&f.long>3.6||i>1&&i<CHAPELS.length){const back=[35+(p[0]-35)*.72,p[1]*.72];if(i>1)pier(...p,[p[0]-back[0],p[1]-back[1]],.95,[[-3,8,1.7],[8,15,1.2]])}
    }
  })

  item(['Annex of the choir','Anbau am Chor'],['A low building of two floors leans against the south aisle of the choir. An engraving of the 19th century already shows it.','Ein niedriger Anbau mit zwei Geschossen lehnt am südlichen Chorseitenschiff. Schon ein Stich des 19. Jahrhunderts zeigt ihn.'],()=>{
    const [S,E]=sides([[13.9,18.9],[26.3,18.9],[26.3,13.6],[13.9,13.6]]);wall(S,-3,11.2,[3.2,8.8].flatMap(u=>[window(S,u,2.6,1.5,3,{n:2,steps:1}),window(S,u,6.8,1.5,3.3,{n:2,steps:1})]));frieze(S,10.3)
    wall(E,0,0,[],{ring:[[0,-3],[5.3,-3],[5.3,14.4],[0,11.2]]});roof([[13.9,19.4,11],[26.6,19.4,11],[26.6,13.6,14.4],[13.9,13.6,14.4]])
  })

  /* The transept */
  const arm=s=>{
    const E=s>0?19.4:20.1,end=along(-7.5,7.5,E,s),mid=7.5,ops=[]
    ops.push(window(end,mid,11.5,5,15.6,{n:4,steps:fine?3:0}),portal(end,mid,.1,2.6,7,{steps:5}))
    for(const [v,y,w,h] of [[0,31.6,1.5,8.2],[-2.15,31.6,1.45,5.6],[2.15,31.6,1.45,5.6],[-4.2,31.6,1.3,3],[4.2,31.6,1.3,3]])ops.push(niche(end,mid+v,y,w,h,{n:2}))
    wall(end,0,0,ops,{ring:gabled(end,-3,30.6,42.9)});frieze(end,29.6);coping(end,30.6,43.1);plinth(end);ledge(end,10.2)
    for(const e of [-1,1]){
      const f=e>0===s>0?side([e*7.5,s*E],[e*7.5,s*7.2]):side([e*7.5,s*7.2],[e*7.5,s*E]),on=w=>e>0===s>0?E-w:w-7.2;wall(f,16,30.6,[11.3,16.2].map(w=>three(f,on(w),23.2,2.3,5,{steps:fine?1:0})));frieze(f,29.6)
      // The aisle beside the arm, under a roof that leans on it.
      const g=e>0?side([7.5,s*E],[13.9,s*E]):side([-13.9,s*E],[-7.5,s*E]),G=s>0?g:e>0?side([13.9,-E],[7.5,-E]):side([-7.5,-E],[-13.9,-E]),high=e>0===s>0?0:6.4,w=e>0===s>0?side([e*13.9,s*E],[e*13.9,s*13.7]):side([e*13.9,s*13.7],[e*13.9,s*E])
      wall(G,0,0,[window(G,3.2,4.6,2.3,9.6,{n:3})],{ring:[[0,-3],[6.4,-3],[6.4,high?21.8:17.2],[0,high?17.2:21.8]]});frieze(G,15.6);plinth(G);wall(w,-3,17.2,[window(w,w.long/2,5,2,9,{n:2})]);frieze(w,16.2)
      roof([[e*14.3,s*E,17],[e*14.3,s*7.2,17],[e*7.5,s*7.2,21.8],[e*7.5,s*E,21.8]]);loose(c.brick,()=>k.beam(b.at([e*14.1,s*E,17.4]),b.at([e*7.5,s*E,22.1]),.7,.4))
      pier(e*13.8,s*(E-.1),[e,s],1.2,[[-3,8,1.8],[8,15.5,1.3]])
      // The slender stair turret in the corner of the gable.
      const x=e*6.35,z=s*(E+.75);prism(x,z,[[1.2,-3],[1.2,30.4],[1.35,30.5],[1.35,30.9],[1.2,31],[1.2,36],[1.35,36.1],[1.35,36.4]]).forEach(F=>{const h=F(1.21);if(fine)loose(c.white,()=>k.quad(P(h,.2,31.3,.02),P(h,h.long-.2,31.3,.02),P(h,h.long-.2,35.7,.02),P(h,.2,35.7,.02)))});spire(x,z,1.2,36.4,43.6)
    }
    roof([[-7.9,s*(E-.1),30.2],[-7.9,0,30.2],[0,0,42.9],[0,s*(E-.1),42.9]]);roof([[7.9,s*(E-.1),30.2],[7.9,0,30.2],[0,0,42.9],[0,s*(E-.1),42.9]]);ridge([0,s*E,42.9],[0,0,42.9])
  }
  item(['South transept','Südliches Querhaus'],['Two slim turrets flank the gable with its white niches. Seen from the market side, this is the front of the cathedral.','Zwei schlanke Türmchen rahmen den Giebel mit seinen weißen Blenden. Zum Markt hin ist dies die Schauseite des Doms.'],()=>arm(1))
  item(['North transept','Nördliches Querhaus'],['The north arm looks into the cloister. In the arms of the transept the vault was closed about 1370.','Der Nordarm blickt in den Kreuzgang. In den Querhausarmen wurde das Gewölbe um 1370 geschlossen.'],()=>arm(-1))

  /* The west tower of 1889 to 1892 */
  k.using({span:NEW},()=>item(['West tower','Westturm'],['Georg Daniel designed the tower, built from 1889 to 1892 in place of a low medieval one. It is 117.5 metres high, and 220 steps lead up to its gallery.','Georg Daniel entwarf den Turm, der von 1889 bis 1892 anstelle eines niedrigen mittelalterlichen entstand. Er ist 117,5 Meter hoch, 220 Stufen führen hinauf zum Umgang.'],()=>{
    const X=-44,H=7.5,ring=(a,b=a)=>[[X-b,a],[X+b,a],[X+b,-a],[X-b,-a]],[S,E,N,W]=sides(ring(H)),stages=[[-3,2,2.3],[2,17,2],[17,33,1.45],[33,44.4,.85]]
    for(const f of [S,E,N,W]){
      const m=H,lower=f===W?[portal(f,m,.1,3.4,11,{steps:7,step:.3,wide:.55}),niche(f,m,14.4,1.2,4.6,{ink:c.glass,deep:.4}),...[-1.9,1.9].map(v=>niche(f,m+v,14.4,1,3.2)),...[-2.6,0,2.6].map(v=>window(f,m+v,20.6,1,9.2,{n:1,steps:1}))]
        :f===E?[]:[window(f,m-(f===S?1:-1)*3,20,1.5,10,{n:1}),window(f,m+(f===S?1:-1)*2.2,24,1.3,6,{n:1})]
      wall(f,-3,47.4,[...lower,...[-2.35,2.35].map(v=>window(f,m+v,35.2,2.3,10.2,{n:2,rose:true,steps:fine?2:0}))]);plinth(f);frieze(f,31.6,{h:1.1,lattice:true,every:1.1,a:2,b:f.long-2})
      // Sound openings high in the bell storey, darker than glass.
      for(const v of [-2.35,2.35])loose('#23201d',()=>k.quad(P(f,m+v-1.1,40.4,-.4),P(f,m+v+1.1,40.4,-.4),P(f,m+v+1.1,43.2,-.4),P(f,m+v-1.1,43.2,-.4)))
      // The gallery: small arches on brackets, under a slope of copper.
      ledge(f,46.9,{h:.5,out:.5});if(fine)loose(c.deep,()=>{for(let i=0;i<14;i++)block(f,1.6+i*.93,2+i*.93,46.2,46.9,.42,-.05,.05)})
      const ops=Array.from({length:7},(_,i)=>[f.at(m+(i-3)*1.55),48,'round',.95,1.9,.5,'dark']);wall(f,47.4,50.4,ops,{o:.3});ledge(f,50.3,{h:.18,out:.45})
      const g=[S,E,N,W].indexOf(f),up=sides(ring(6.35))[g];k.using({ink:c.copper,kind:PLAIN,loose:'roof'},()=>k.quad(P(f,-.4,50.45,.5),P(f,f.long+.4,50.45,.5),P(up,up.long,52,.02),P(up,0,52,.02)))
      // The upper storey with three tall lancets, a frieze and the clock in the gable.
      const n=6.35;wall(up,0,0,[window(up,n,53,1.35,9.2,{n:2}),...[-3.3,3.3].map(v=>window(up,n+v,53,1.25,8.4,{n:2,panel:BEIGE}))],{ring:gabled(up,50,64.6,76.8)});ledge(up,52.2,{h:.4});frieze(up,63,{h:1,lattice:true,every:1});coping(up,64.4,76.9,{w:.5});clock(up,n,68.4,1.75);if(fine)loose(c.brick,()=>strip(up,b.disc(2.05,20).concat([[0,0]]).map(([a,q])=>[n+a,66.35+q]),.22,.08))
      // Buttresses at both ends of each side; at the nave they begin above its roof.
      for(const u of [1.35,f.long-1.35]){const inside=f===E||(f===S?u>5:f===N&&u<5)?stages.slice(2).map((q,i)=>i?q:[17,33,1.45]):stages;buttress(f,u,1.9,f===E?[[33,44.4,.85]]:inside);if(fine)loose(BEIGE,()=>{for(const y of [35.4])k.polygon(b.ogive(.8,7.6).map(([a,q])=>P(f,u+a,y+q,.87)))})}
    }
    for(const [e,z] of [[-1,1],[1,1],[1,-1],[-1,-1]]){
      const u=X+e*6.7,w=z*6.7;prism(u,w,[[1.35,43],[1.35,46.6],[1.05,46.8],[1.05,51],[1.2,51.1],[1.2,51.4]]).forEach(F=>{const h=F(1.06);if(fine)loose('#2b2521',()=>k.polygon(b.ogive(.4,2.8).map(([a,q])=>P(h,h.long/2+a,47.7+q,.01))))});spire(u,w,1.05,51.4,59.8)
      // The spire: from the points of the gables and the corners between them to the tip.
      const C=[X+e*6.5,z*6.5,64.5],tip=[X,0,113.4];for(const G of [[X+e*6.5,0,76.9],[X,z*6.5,76.9]])roof([C,G,tip],{ink:c.copper,kind:PLAIN})
      loose(c.glaze,()=>k.beam(b.at([X+e*6.3,z*6.3,64.4]),b.at([X+e*7.6,z*7.6,64.3]),.3))
    }
    if(fine)loose('#a5cbbb',()=>{for(const G of [[X-6.5,0],[X+6.5,0],[X,6.5],[X,-6.5]])k.beam(b.at([...G,76.95]),b.at([X,0,113.4]),.16);for(const [e,z] of [[-1,1],[1,1],[1,-1],[-1,-1]])k.beam(b.at([X+e*6.5,z*6.5,64.55]),b.at([X,0,113.4]),.16)})
    spire(X,0,.35,112.6,114.4,{ball:.55,mast:3.1})
    // Piers with a small turret and an arch beside the tower.
    for(const s of [1,-1]){const u=-43.75,o=s>0?1:-1;flyer([u,o*7.5],[u,o*15.6],[30.6,29.2],[28.4,24],[5.6,8],-3,{w:1.5,cap:c.copper});prism(u,o*14.6,[[.8,28.8],[.8,31.8],[.95,31.9],[.95,32.1]],{n:4});spire(u,o*14.6,.8,32.1,35.4,{n:4,ball:.14,mast:.7})}
    for(const s of [1,-1]){const f=s>0?side([-43.2,7.4],[-43.2,13.8]):side([-43.2,-13.8],[-43.2,-7.4]),r=s>0?[[0,-3],[6.4,-3],[6.4,17],[0,22]]:[[0,-3],[6.4,-3],[6.4,25.6],[0,21]];wall(f,0,0,[window(f,3.2,5,1.6,8,{n:2})],{ring:r});plinth(f)}
  }))
  k.using({span:OLD},()=>item(['Old tower','Alter Turm'],['A low tower with four gables stood before the Gothic nave. In 1889 it gave way to the tower of today. Drawn after an engraving of the 19th century; its size is estimated.','Vor dem gotischen Langhaus stand ein niedriger Turm mit vier Giebeln. 1889 wich er dem heutigen Turm. Gezeichnet nach einem Stich des 19. Jahrhunderts, seine Größe ist geschätzt.'],()=>{
    const X=-44,H=6.8,fs=sides([[X-H,H],[X+H,H],[X+H,-H],[X-H,-H]]);fs.forEach((f,i)=>{wall(f,0,0,[...i===1?[]:[window(f,H-2.4,20,1.8,4.2,{n:2,steps:1}),window(f,H+2.4,20,1.8,4.2,{n:2,steps:1})],...i===3?[portal(f,H,.1,2.6,6,{steps:3})]:[],...[-1.6,1.6].map(v=>niche(f,H+v,30.4,.7,1.6))],{ring:gabled(f,-3,25.6,35)});frieze(f,25);coping(f,25.6,35.1);clock(f,H,28.6,1.5)})
    for(const [e,z] of [[-1,1],[1,1],[1,-1],[-1,-1]])for(const G of [[X+e*H,0,35],[X,z*H,35]])roof([[X+e*H,z*H,25.6],G,[X,0,46]]);spire(X,0,.2,45.6,46.4,{ball:.3,mast:2.4})
    for(const s of [1,-1]){const f=s>0?side([-43.2,6.6],[-43.2,13.8]):side([-43.2,-13.8],[-43.2,-6.6]),t=s>0?[17,22]:[21,25.6];wall(f,0,0,[],{ring:s>0?[[0,-3],[7.2,-3],[7.2,t[0]],[0,t[1]]]:[[0,-3],[7.2,-3],[7.2,t[1]],[0,t[0]]]})}
  }))

  /* The cloister */
  item(['Cloister','Kreuzgang'],['Three wings close a quiet court north of the church. The east wing with its tall windows and close buttresses reaches up to the choir.','Drei Flügel umschließen nördlich der Kirche einen stillen Hof. Der Ostflügel mit hohen Fenstern und dicht gesetzten Strebepfeilern reicht bis an den Chor.'],()=>{
    /** A wing under a gabled roof: its ring from the south-west against the clock, eaves, ridge between two places. */
    const wing=(ring,eave,top,[a,z],ops=()=>[])=>{const fs=sides(ring);fs.forEach((f,i)=>{const end=i%2===(Math.abs(ring[0][0]-ring[1][0])>Math.abs(ring[1][1]-ring[2][1])?1:0);wall(f,0,0,ops(f,i,end),{ring:end?gabled(f,-3,eave,top):[[0,-3],[f.long,-3],[f.long,eave],[0,eave]]});if(end)coping(f,eave,top+.1);else frieze(f,eave-.85);plinth(f)})
      const [sw,se,ne,nw]=ring;if(Math.abs(a[0]-z[0])<1){roof([[sw[0]-.4,sw[1],eave-.2],[nw[0]-.4,nw[1],eave-.2],[z[0],nw[1],top],[a[0],sw[1],top]]);roof([[se[0]+.4,se[1],eave-.2],[ne[0]+.4,ne[1],eave-.2],[z[0],ne[1],top],[a[0],se[1],top]])}
      else{roof([[sw[0],sw[1]+.4,eave-.2],[se[0],se[1]+.4,eave-.2],[...z,top],[...a,top]]);roof([[nw[0],nw[1]-.4,eave-.2],[ne[0],ne[1]-.4,eave-.2],[...z,top],[...a,top]])}
      ridge([...a,top],[...z,top])}
    const row=(f,y,w,h,step,o={})=>{const n=Math.max(1,Math.round((f.long-2)/step));return Array.from({length:n},(_,i)=>window(f,f.long*(i+.5)/n,y,w,h,{n:2,steps:1,...o}))}
    wing([[-33.1,-13.8],[-25,-13.8],[-25,-46.6],[-33.1,-46.6]],13.2,18.4,[[-29.2,-13.8],[-29.2,-46.6]],(f,i,end)=>end?[niche(f,f.long/2,13,1.1,3)]:[...row(f,8.6,1.2,2.6,4.7),...i===3?row(f,2.6,1.4,3.4,4.7):[]])
    wing([[-25,-40.6],[16,-37.8],[16,-43.8],[-25,-46.6]],14.4,18.4,[[-25,-43.6],[19.5,-40.8]],(f,i,end)=>end?[]:[...row(f,8.8,1.3,2.8,5.1),...row(f,2,2.2,4,5.1,{n:3})])
    wing([[13.2,-13.6],[26.2,-13.6],[26.2,-44],[13.2,-44]],15.4,21.5,[[19.6,-7.2],[19.6,-44]],(f,i,end)=>end?[...[-2.6,0,2.6].map(v=>niche(f,f.long/2+v,14.4,1.2,v?3.2:5)),window(f,f.long/2-2.8,4,2,7),window(f,f.long/2+2.8,4,2,7)]:row(f,4,2,8.4,4.6,{steps:2}))
    const e=side([26.2,-13.6],[26.2,-44]);for(let i=0;i<=6;i++)buttress(e,1+i*4.73,1,[[-3,7,1.2],[7,13,.8]]);const n=side([16,-43.8],[-25,-46.6]);for(let i=0;i<=8;i++)buttress(n,.8+i*4.9,.9,[[-3,8,1.1]]);const w=side([-33.1,-46.6],[-33.1,-13.8]);for(let i=0;i<=6;i++)buttress(w,1+i*4.7,.9,[[-3,7,1]])
    // The walk along the west wing, under a roof that leans on it.
    const p=side([-22.7,-17.4],[-22.7,-40.2]);wall(p,-3,4.6,Array.from({length:5},(_,i)=>window(p,2.4+i*4.5,1,2.4,3.1,{n:3,steps:1})));roof([[-22.3,-17.4,4.5],[-22.3,-40.2,4.5],[-25,-40.2,6.6],[-25,-17.4,6.6]])
    wall(side([-25,-17.4],[-22.7,-17.4]),0,0,[],{ring:[[0,-3],[2.3,-3],[2.3,4.6],[0,6.6]]})
  })
}
