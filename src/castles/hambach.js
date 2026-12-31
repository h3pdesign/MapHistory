import {builder,strip} from './upper.js'
import {chance,ruins} from './ruin.js'
import {pave,surveyed} from './survey.js'
import {apartFrom,grow,outline,PAVING,PLAIN,RUBBLE,within} from './kit.js'

// Drawn by hand after photographs. Outlines and heights of house, tower, High Mantle, restaurant and ring walls were read in the elevation models of
// Rhineland-Palatinate. Places are [x, z] in metres to the east and south of the middle, level 0 is one metre over the inner court.
const WARM=['#c6ae8b','#bba07c','#d0bb99','#b3997a','#c9b492'],REDS=['#ab8b7b','#a28070','#b59684'],GREY=['#aa9a80','#b5a58a','#9f8f77','#bcad93','#a5957c'],PALE=['#d3c4a0','#cbbb95','#dacca9'],TRIM='#cdb692',MORTAR='#a8967a',RUIN='#ad9372',FLAG='#b7a68b',ROOF='#8fa2b2',BAR='#34383d',GLASSY='#46607e'
const M=[[-9.5,14.6],[14.1,8.7],[17.3,17.1],[24,15.3],[24.6,17.5],[33.8,12.6],[27.3,-7.9],[-14.4,2.9]],TOWER=[[15.6,-4],[21.2,-5.5],[20,-10],[14.3,-8.6]]
const MANTLE=[[-21.2,13.9],[-16.2,27],[-9,26.9],[-3,27],[5,25.2],[11.2,22.4],[10.4,20.4],[4.4,22.7],[-2,24],[-9,24.6],[-14.2,23.4],[-17.6,13]]
const TERRACE=[[33.9,13.2],[41.4,11.7],[35.2,-7.6],[27.3,-8.2]],LOGGIA=[[15.2,25.4],[21.5,24.2],[26.4,21.9],[26.2,16.7],[24.4,17.4],[17.2,17],[14.6,18.6]]
/** The red wall below the High Mantle, from the north-west to the plaza. */
const LOW=[[-32.4,3.6],[-32.4,7],[-29.8,9],[-28.3,13],[-28.3,17.6],[-25,23.6],[-20,27.8],[-16,31],[-12.5,32.7],[-9,33],[0,31.4],[9,28.6]]
/** Restaurant: a flat building with a bend, its eastern arm higher than the other. */
const WEST=[[-39.4,33.6],[-12.3,50],[1.7,42.9],[-.6,36.6],[-9.6,40.2],[-36.9,28.4]],EAST=[[1.7,42.9],[25,32],[23.4,27.8],[-.6,36.6]]
/** Ring walls against the clock: the middle one, only in the north and west, and the outer one. */
const MIDDLE=[[4,-29],[0,-27.5],[-8,-26],[-18,-23.6],[-27,-22.4],[-33,-19],[-39,-13],[-43,-7],[-44,0],[-43.5,7],[-41.5,12.5],[-38.5,16.5]]
const OUTER=[[-41,-66.4],[-50,-63.4],[-60,-59.4],[-69,-53],[-76,-45],[-82,-37],[-86,-28],[-86,-14],[-84.6,-4],[-82.6,4],[-80.6,10],[-77,18],[-72,25.6],[-64,31.6],[-55.4,37.4],[-45.6,42.4],[-33.6,47.9],[-20,51],[-10,51.4],[0,50],[8,48],[14,45.4],[22,41],[30,35.8],[37.6,29.6],[43.6,24.6],[49,19.6],[52.6,13.4],[61.6,8.4],[69.6,.4],[76,-6.6],[81.6,-14],[84.6,-26],[84.8,-42],[83.4,-54],[80.6,-62]],NORTH=[[74,-70],[52,-72],[40,-76],[32,-76.6]],NORTHWEST=[[3,-72.4],[-8,-71.8],[-20,-70],[-30,-68.4],[-36,-67.4]]
const HOUSE=[[5,-64.8],[20,-66.8],[33.2,-69],[31.6,-76.8],[20.5,-76.8],[3.2,-72.6]],STAIR=[[44,-4.6],[66,-10]],PIT=[[55,-2],[62,7],[70,0],[64,-9.4]],GATE=[[-21,-5.4],[-19.4,1],[-12.4,-.8],[-13,-7]]
const COURT=[[-14.4,3],[-17.7,13],[-14.4,23.4],[-9,24.8],[-2,24.2],[4.4,22.9],[10.4,20.6],[12.2,21.4],[14.6,18.8],[17.4,17.2],[14.2,8.6],[-9.4,14.5]]
const PLAZA=[[25.2,32],[25.6,22.4],[26.4,22],[26.2,16.7],[34,13.9],[41.8,12],[46,12.6],[51,13.6],[48,19],[43,23.6],[37,28.4]]
const WAYS=[[[46,12.6],[41.8,12],[35.8,-8],[31,-14],[20,-15.6],[6,-15],[-8,-18],[-22,-17],[-33,-11],[-38.6,-2],[-38.6,8],[-35,18],[-28,27],[-21,33.6],[-10,38],[0,34.6],[11,30.4],[11,28.6],[0,31.8],[-9,33.4],[-16,31.4],[-25.4,23.8],[-28.7,17.6],[-30.4,9],[-33,7],[-33,3],[-28,-6],[-20,-12],[-8,-15.4],[6,-12.4],[20,-12.4],[31,-10.6],[38,-9],[44.4,4]]]
const TREES=[[49,16,9],[-27,-2,9],[-42,-8,13],[-37,-16,15],[-31,-22,15],[-37,-28,15],[-55,1,20],[-49,-2,18],[-59,6,16],[-52,19,13],[-66,-7,16],[-64,-13,18],[-54,-17,17],[-48,-21,17],[-57,-27,8],[-40,-50,15],[-28,-45,16],[-17,-46,8],[-10,-49,16],[-9,-36,11],[2,-42,19],[8,-41,20],[4,-34,18],[11,-36,17],[23,-44,8],[30,-54,9],[37,-54,9],[34,-46,16],[40,-41,16],[46,-36,14],[50,-44,9],[33,-30,18],[35,-24,18],[43,-28,11],[43,-10,3.5],[52,0,4],[-8.4,-12.6,4.5],[-18,-9.4,3]]
const mix=(a,b,t)=>a+(b-a)*t,all=ring=>[...ring,ring[0]]
const grain=(a,b,s)=>{const i=Math.floor(a),j=Math.floor(b),e=v=>v*v*(3-2*v),t=e(a-i),v=e(b-j);return mix(mix(chance(i,j,s),chance(i+1,j,s),t),mix(chance(i,j+1,s),chance(i+1,j+1,s),t),v)}

function more(k,ground,p,data){
  const B=builder(k,ground,{stone:TRIM,trim:TRIM,roof:ROOF,white:MORTAR,edge:'#74879a',bar:BAR}),{m,R,u,item,P,sides,wall,loose,block,F,spot,front,pane}=B,W=ruins(k,ground)
  if(data.around)data.around.trees=data.around.trees.filter(([x,z])=>Math.hypot(x,z)>150)
  for(const w of WAYS)pave(data,w)
  /** Hewn blocks that stand out from the wall by out metres and leave the openings free: [[place, y, kind, width, height]] and free [[u0, u1, y0, y1]]. red: how much of the wall is red stone. */
  function boss(f,y0,y1,{ops=[],free=[],inks=WARM,high=.44,wide=.95,out=.1,from=0,to=f.long,top,red=0}={}){
    const o=f.at(0),pal=red?[...inks,...REDS]:inks,gaps=[...ops.flatMap(([[x,z],y,kind,w,h])=>{const c=(x-o[0])*f.d[0]+(z-o[1])*f.d[1],e=kind==='pointed'?.27:.16;if(kind!=='pointed')return [[c-w/2-e,c+w/2+e,y-.14,y+h+e]];const s=y+h-w*.86;return [[c-w/2-e,c+w/2+e,y-.14,s],...[0,.25,.5,.75].map(t=>{const q=w/2*(1-t**1.7)+e*(1-t*.3);return [c-q,c+q,s+w*.98*t,s+w*.98*(t+.25)]})]}),...free],n=Math.round((y1-y0)/high),h=(y1-y0)/n,list=pal.map(()=>[])
    for(let i=0;i<n;i++){
      const a=y0+i*h,b=a+h,cut=gaps.filter(g=>g[2]<b-.05&&g[3]>a+.05).sort((s,t)=>s[0]-t[0]);let s=from
      for(const [e,next] of [...cut.map(g=>[g[0],g[1]]),[to,to]]){
        for(let q=s,j=0;q<e-.12;j++){let r=q+wide*(1+.45*chance(i+o[0],j+o[1],3));if(e-r<.35)r=e;const c=(q+r)/2;if(!top||b<top(c)){const v=chance(q,a+o[0],1),dark=red&&grain(c/4.2+o[0],a/2.6,5)+.35*v>1-red;list[dark?inks.length+Math.floor((v+1)*1.499):Math.floor((v+1)/2*(inks.length-.01))].push([q+.015,r-.015,a+.015,b-.015,out*(1+.5*chance(q,a,7))])}q=r}
        s=Math.max(s,next)
      }
    }
    pal.forEach((ink,i)=>loose(ink,PLAIN,()=>{for(const [a,b,c,d,o] of list[i]){const e=.06,q=[[a,c],[b,c],[b,d],[a,d]].map(([u,y])=>spot(f,u,.004,y)),r=[[a+e,c+e],[b-e,c+e],[b-e,d-e],[a+e,d-e]].map(([u,y])=>spot(f,u,o,y));k.quad(...r);for(let j=0;j<4;j++){const t=(j+1)%4;k.quad(q[j],q[t],r[t],r[j])}}}))
  }
  const body=(f,y1,ops=[],o={})=>wall(f,y1,ops,{ink:MORTAR,kind:PLAIN,...o}),flags=(ring,y,ink=FLAG,kind=PAVING)=>u({ink,kind},()=>k.lid(ring,y))
  /** A pointed window with its arch stones, a bluish pane and dark bars. */
  const point=(f,c,y,w=1.5,h=2.8,{rim=.24,bars=[2,4],back='pane',deep=.55,ink=TRIM}={})=>{
    const a=outline('pointed',w,h).slice(1),s=(w/2+rim)/(w/2),l=[[a[0][0],0],...a.slice(1)],t=l.map(([x,v],i)=>[x*s,i===0||i===l.length-1&&v<.1?v:Math.max(v,h-w*.86)+(v>h-w*.86?(v-h+w*.86)*(s-1):0)])
    loose(ink,PLAIN,()=>{const q=[...l,[-w/2,0]],r=[...t,[-w/2-rim,0]];for(let i=1;i<q.length;i++){const e=(v,o)=>spot(f,c+v[0],o,y+v[1]);k.quad(e(q[i-1],.05),e(r[i-1],.05),e(r[i],.05),e(q[i],.05));k.quad(e(r[i-1],.05),e(r[i-1],0),e(r[i],0),e(r[i],.05))}block(f,c-w/2-rim,c+w/2+rim,y-.16,y,.1)})
    if(back==='pane')u({ink:GLASSY,kind:PLAIN,loose:true},()=>k.polygon(outline('pointed',w,h).map(([a,b])=>spot(f,c+a,.03-deep,y+b))))
    return m.lights(f,c,y,{n:1,w,h,kind:'pointed',deep,back,over:false,sill:false,bars:bars&&[...bars,BAR]})
  }
  /** Three round holes of a clover. */
  const clover=(f,c,y,r=.26)=>loose('#3d3a37',PLAIN,()=>{for(const [a,b] of [[-r*.9,0],[r*.9,0],[0,r*1.5]])k.polygon(Array.from({length:8},(_,i)=>spot(f,c+a+Math.cos(i*.7854)*r,.13,y+b+Math.sin(i*.7854)*r)))})
  const slit=(f,c,y,h=1.1,w=.24)=>[[f.at(c),y,'rect',w,h,.5,'dark']]
  /** A wall of old stone with a broken top along [[x, z, top]], from its foot. */
  const old=(line,thick=.8,{foot,rag=.22,windows=[],ink=RUIN}={})=>u({ink,kind:RUBBLE},()=>{for(let i=1;i<line.length;i++){const [a,b]=[line[i-1],line[i]];W.line(a,b,thick,[a,b],{rag,step:1,windows:windows.filter(w=>w[7]===i).map(w=>w.slice(0,6)),...foot!==undefined&&{foot}})}})
  /** A breast wall with a coping along a line, over the height y of the land beside it. */
  const breast=(line,h=1,thick=.55,y=ground,foot=1.2,ink=RUIN,step=3)=>{for(let i=1;i<line.length;i++){const f=F(line[i-1],line[i]),n=Math.max(1,Math.round(f.long/step));for(let j=0;j<n;j++){const a=f.long*j/n,b=f.long*(j+1)/n,A=f.at(a,-1),C=f.at(b,-1),q=(t,o,e)=>{const [x,z]=f.at(t?b:a,o);return [x,(t?y(...C):y(...A))+e,z]};for(const [e0,e1,o0,o1,c,kind] of [[-foot,h,0,-thick,ink,RUBBLE],[h,h+.13,.06,-thick-.06,'#b9a585',PLAIN]])u({ink:c,kind},()=>{k.quad(q(0,o0,e0),q(1,o0,e0),q(1,o0,e1),q(0,o0,e1));k.quad(q(1,o1,e0),q(0,o1,e0),q(0,o1,e1),q(1,o1,e1));k.quad(q(0,o0,e1),q(1,o0,e1),q(1,o1,e1),q(0,o1,e1));if(!j)k.quad(q(0,o1,e0),q(0,o0,e0),q(0,o0,e1),q(0,o1,e1));if(j===n-1)k.quad(q(1,o0,e0),q(1,o1,e0),q(1,o1,e1),q(1,o0,e1))})}}}
  /** Steps from a to b, wide metres broad, between two heights. */
  const stairs=(a,b,wide,y0,y1,foot=1)=>{const f=F(a,b),n=Math.max(2,Math.round(Math.abs(y1-y0)/.19));u({ink:'#a99073',kind:PLAIN,loose:true},()=>{for(let i=0;i<n;i++)block(f,f.long*i/n,f.long*(i+1)/n+.02,Math.min(y0,y1)-foot,mix(y0,y1,(i+1)/n),wide/2,-wide/2)})}
  /** Breastwork: a moulding, merlons, every other one with a cross, and pierced panels between them. */
  const crown=(f,u0=0,u1=f.long,y=14.2)=>{
    const n=Math.max(2,Math.round((u1-u0-1.35)/2.03)),e=(u1-u0-1.35)/n
    loose(TRIM,PLAIN,()=>{block(f,u0-.12,u1+.12,y,y+.2,.14,-.02);block(f,u0-.2,u1+.2,y+.2,y+.42,.24,-.5)});loose('#c6b08c',PLAIN,()=>block(f,u0,u1,y+.42,y+.85,.06,-.5))
    for(let i=0;i<=n;i++){const a=u0+i*e;loose('#c1aa85',PLAIN,()=>block(f,a,a+1.35,y+.85,y+2.15,.08,-.5));loose(TRIM,PLAIN,()=>block(f,a-.07,a+1.42,y+2.15,y+2.32,.16,-.58));if(i%2)loose('#5b4c3a',PLAIN,()=>{block(f,a+.6,a+.75,y+1.02,y+1.98,.1,.07);block(f,a+.3,a+1.05,y+1.45,y+1.6,.1,.07)})}
    loose('#cbb590',PLAIN,()=>{for(let i=0;i<n;i++){const a=u0+i*e+1.35,b=a+e-1.35;k.beam(spot(f,a,-.2,y+.88),spot(f,b,-.2,y+1.5),.12,.14);k.beam(spot(f,a,-.2,y+1.5),spot(f,b,-.2,y+.88),.12,.14);block(f,a,b,y+1.5,y+1.62,-.1,-.3)}})
  }
  /** A window with a gable of stone and a balcony on brackets. */
  const oriel=(f,c,y)=>{
    const o=.42,g=F(f.at(c-1.65,o),f.at(c+1.65,o)),h=3.75,top=5.5,ops=point(g,1.65,y,2.2,3.05,{deep:.36,rim:.18,bars:[3,3]})
    u({ink:TRIM,kind:PLAIN},()=>{front(k,g,[[0,y-.3],[3.3,y-.3],[3.3,y+h],[1.65,y+top],[0,y+h]],ops);const s=(a,b,c,d)=>k.quad(spot(g,a,0,b),spot(g,a,-o,b),spot(g,c,-o,d),spot(g,c,0,d));s(3.3,y-.3,3.3,y+h);s(3.3,y+h,1.65,y+top);s(1.65,y+top,0,y+h);s(0,y+h,0,y-.3)})
    loose('#d6c29e',PLAIN,()=>{for(const [a,b] of [[0,1.65],[3.3,1.65]])k.beam(spot(g,a,.04,y+h),spot(g,b,.04,y+top+.06),.22,.2);for(const s of [.12,3.18])block(g,s-.14,s+.14,y-.3,y+h,.08,-.05);block(f,c-1.75,c+1.75,y-.3,y-.02,1,0);block(f,c-1.45,c+1.45,y-.62,y-.3,.8,0,.62);block(f,c-1.15,c+1.15,y-1,y-.62,.55,0,.35);block(f,c-.85,c+.85,y-1.4,y-1,.32,0,.1);block(f,c-1.6,c+1.6,y,y+.22,.98,.86)})
    return [c-1.12,c+1.12,y-.1,y+3.1]
  }
  const [S1,W2,S2,W3,S3,E,N,W1]=sides(M);flags(PLAZA,-6.06,'#b3a793');flags(COURT,-1,'#a99c86')

  item(['Castle house','Schlossbau'],['The bishops of Speyer built the house in the late Middle Ages. It stood as a ruin from 1688, until August von Voit raised its walls again in the forms of Venetian Gothic from 1844 on, for Crown Prince Maximilian of Bavaria. It was never finished; its inner rooms date from 1980 to 1982 and from 2006 to 2008.','Die Bischöfe von Speyer bauten das Haus im späten Mittelalter. Seit 1688 war es Ruine, bis August von Voit ab 1844 seine Mauern für den bayerischen Kronprinzen Maximilian in den Formen venezianischer Gotik wieder aufführte. Vollendet wurde der Bau nie, das Innere stammt von 1980 bis 1982 und von 2006 bis 2008.'],()=>{
    const three=(f,us,ys,o)=>ys.flatMap(([y,h])=>us.flatMap(c=>point(f,c,y,1.45,h,o))),UP=[9.7,2.75],MID=[4.3,2.85]
    // East front: five windows in a row, two of them with gables and balconies.
    const eo=[...three(E,[3.9,7.4,10.6,13.9,17.8],[UP]),...three(E,[7.4,10.6,13.9],[MID]),...three(E,[3.9,7.4,10.6,13.9],[[-1.3,2.5]])],gap=[oriel(E,3.9,4.2),oriel(E,17.8,4.2)]
    body(E,14.3,eo,{y0:-7});boss(E,-3.6,14.2,{ops:eo,free:gap,red:.72});boss(E,-5.2,-3.6,{out:.24,high:.5});loose(TRIM,PLAIN,()=>block(E,-.1,E.long+.1,-3.66,-3.5,.3))
    const so=[...three(S3,[5],[UP,MID,[-1.3,2.6]]),...slit(S3,3.9,-3.1),...slit(S3,6.6,-3.1)];body(S3,14.3,so,{y0:-9});boss(S3,-3.6,14.2,{ops:so,red:.55});boss(S3,-5.2,-3.6,{out:.24,high:.5});boss(S3,-8,-5.2,{out:.32,high:.4,inks:GREY});loose(TRIM,PLAIN,()=>block(S3,-.1,S3.long+.1,-3.66,-3.5,.3))
    // The part set back over the loggia, with plain windows.
    const cross=(y,h)=>pane(S2,3.2,y,1.35,h,{ink:TRIM,bars:false,frame:.2}),ro=[...cross(9.4,2.1),...cross(4.4,2.1),[S2.at(3.2),-1,'rect',1.3,2.4,.6,'dark']];body(S2,14.6,ro,{y0:-3});boss(S2,-1,14.4,{ops:ro,inks:PALE,out:.03,high:.4,wide:.8});body(W3,14.6,[],{y0:-9});boss(W3,-1,14.2,{red:.4})
    loose(TRIM,PLAIN,()=>{for(const [y,h] of [[9.4,2.1],[4.4,2.1]]){block(S2,3.12,3.28,y,y+h,-.05,-.25);block(S2,2.5,3.9,y+h*.6,y+h*.6+.14,-.05,-.25)}block(S2,-.1,S2.long,14.4,14.62,.2,-.5)})
    // The two fronts to the court.
    const court=[3.1,6.4,9.9,13.3,16.7,19.8,22.6],co=[...court.flatMap(c=>point(S1,c,9.7,1.45,c===13.3?3.3:2.75)),...three(S1,court,[MID]),...three(S1,[3.1,6.4,9.9,16.7,19.8],[[0,2.2]]),...point(S1,13.3,-1,1.7,3.2,{back:'door',bars:null})],wo=three(W2,[1.9,4.6,7.2],[UP,MID,[0,2.2]])
    body(S1,14.3,co,{y0:-3});boss(S1,-1,14.2,{ops:co,inks:WARM,out:.04,high:.4,wide:.75});body(W2,14.3,wo,{y0:-3});boss(W2,-1,14.2,{ops:wo,out:.04,high:.4,wide:.75})
    // Long north front and blank west front.
    const no=[...three(N,[3.2,13.6,18.8,25.4,28.6,31.7,37.6],[UP,MID]),...three(N,[18.8,25.4,31.7,37.6],[[-1.2,2.1]])];body(N,14.3,no,{y0:-6});boss(N,-3.4,14.2,{ops:no,inks:GREY,out:.05,high:.42,wide:.8,red:.12});clover(N,22.2,9.6);clover(N,34.4,11.4);clover(N,34.2,6.6)
    body(W1,14.3,[],{y0:-6});boss(W1,-2.6,14.2,{inks:GREY,out:.05,high:.42,wide:.8,red:.12})
    // A piece of wall with an open twin window over the north front.
    u({ink:GREY[1],kind:PLAIN},()=>W.line(N.at(26.6,-.3),N.at(30.6,-.3),.6,17,{rag:0,step:9,foot:14.2,windows:[27.95,29.25].map(c=>[...N.at(c),14.8,.85,1.9,'pointed'])}));loose(TRIM,PLAIN,()=>block(N,26.5,30.7,16.95,17.12,.1,-.7))
    crown(E);crown(S3);crown(S1,0,S1.long);crown(W2);crown(W1);crown(N,0,5.9);crown(N,12.6,26.6);crown(N,30.6,N.long)
    // Low roofs of grey-blue sheet metal behind the breastwork.
    const r=B.grow(M,-.6).map(q=>P(q,14.75)),A=r[0],b=r[1],c=[17.7,14.75,16.2],e=[33,14.75,12.1],g=r[6],h=r[7],w=[-7.4,16.5,7.6],o=[21,16.5,.4],n=[20,16.5,-2.4],s=[24.4,16.5,11.4];flags(B.grow(M,-.5),14.7,'#8d8d86',PLAIN)
    const slopes=[[A,b,o,w],[h,A,w],[g,h,w,o],[e,g,o,s],[b,c,s,o],[c,e,s]];u({ink:ROOF,kind:PLAIN},()=>{for(const q of slopes)R.up(q)})
    loose('#7f92a3',PLAIN,()=>{const seam=(p,q,t,s,every=.62)=>{const L=Math.hypot(q[0]-p[0],q[2]-p[2]),d=[(q[0]-p[0])/L,(q[2]-p[2])/L],on=v=>(v[0]-p[0])*d[0]+(v[2]-p[2])*d[1],a=on(s),b=on(t),c=Math.round(L/every),v=[s[0]-p[0]-d[0]*a,s[1]-p[1],s[2]-p[2]-d[1]*a];for(let i=1;i<c;i++){const x=L*i/c,h=Math.min(1,a>.01?x/a:1,b<L-.01?(L-x)/(L-b):1);if(h>.04)k.beam([p[0]+d[0]*x,p[1]+.03,p[2]+d[1]*x],[p[0]+d[0]*x+v[0]*h,p[1]+v[1]*h+.03,p[2]+d[1]*x+v[2]*h],.05,.06)}};seam(A,b,o,w);seam(h,A,w,w);seam(g,h,w,o);seam(e,g,o,s);seam(b,c,s,o);seam(c,e,s,s);for(const [p,q] of [[w,o],[o,s],[A,w],[h,w],[b,o],[c,s],[e,s]])k.beam(p.map((v,i)=>i===1?v+.04:v),q.map((v,i)=>i===1?v+.04:v),.2,.1)})
    loose('#b9c9d6',PLAIN,()=>{const at=(a,t)=>{const x=e.map((v,i)=>mix(v,g[i],a)),y=s.map((v,i)=>mix(v,o[i],(a-.2)/.6));return x.map((v,i)=>mix(v,y[i],t)+(i===1?.09:0))};R.up([at(.36,.03),at(.56,.03),at(.56,.97),at(.36,.97)])});loose('#76838d',PLAIN,()=>{for(const [x,z,q] of [[2,6.4,16.2],[18.6,8.4,15.7],[20.6,9.6,15.9],[8,2.4,16]])k.box({x,z,ux:.97,uz:-.25,turn:104},1.1,.9,q-.6,q+.55)})
    // Platform and stairwell at the foot of the north front.
    u({ink:GREY[2],kind:RUBBLE},()=>k.solid([[5.4,-2.9],[14.2,-5.2],[13.7,-8.6],[4.8,-6.6]],-6,-.6,{top:[FLAG,PAVING]}));loose('#4c4f52',PLAIN,()=>{const q=[[4.9,-3],[4.9,-6.5],[13.6,-8.5]];for(let i=1;i<3;i++)for(const y of [-.1,.4])k.beam([q[i-1][0],y,q[i-1][1]],[q[i][0],y,q[i][1]],.06);for(let i=0;i<8;i++)k.cone(mix(4.9,13.6,i/7),mix(-6.5,-8.5,i/7),.035,.035,-.6,.42,5)})
  })

  item(['Stair tower','Treppenturm'],['The square tower on the north side holds the stairs. From its roof the black, red and gold flag flies, which was carried up here in 1832.','Der viereckige Turm an der Nordseite birgt die Treppe. Auf seinem Dach weht die schwarz-rot-goldene Fahne, die 1832 hier heraufgetragen wurde.'],()=>{
    const [s,e,n,w]=sides(TOWER),small=(f,c)=>point(f,c,18.5,.75,1.45,{bars:null,rim:.16,back:'dark'}),ops=[[s,[]],[e,small(e,2.3)],[n,[...small(n,2.9),...[10.8,5.4,-.1].flatMap(y=>point(n,2.9,y,1.15,2.2))]],[w,small(w,2.4)]]
    for(const [f,o] of ops){body(f,21.4,o,{y0:f===s?13:-6});boss(f,f===s?14:-3.6,21.2,{ops:o,inks:GREY,out:.05,high:.4,wide:.75,red:.1});loose('#a8987f',PLAIN,()=>block(f,-.06,f.long+.06,21.3,21.5,.08,-.5));const g=F(f.at(f.long,-.45),f.at(0,-.45));u({ink:GREY[2],kind:PLAIN},()=>front(k,g,[[0,20.4],[g.long,20.4],[g.long,21.4],[0,21.4]]))}
    clover(n,2.9,14.9,.22);flags(TOWER,20.5,'#8d8a80');loose('#55585b',PLAIN,()=>{const r=B.grow(TOWER,-.2);all(r).forEach((q,i,l)=>{if(i)for(const y of [21.9,22.3])k.beam(P(l[i-1],y),P(q,y),.05);k.cone(q[0],q[1],.03,.03,21.4,22.3,5)})});B.flags(17.8,-7.2,20.5,8.4,['#26262a','#b3282d','#e0ab2c'],250,3.4,2.1)
  })

  item(['High Mantle','Hoher Mantel'],['The shield wall of the 13th century protected the castle on the side of the mountain. It is up to 3 metres thick and carries a latrine oriel. On its inner side corbels show where a floor lay.','Die Schildmauer des 13. Jahrhunderts schützte die Burg zur Bergseite. Sie ist bis zu 3 Meter dick und trägt einen Aborterker. An ihrer Innenseite zeigen Kragsteine, wo ein Boden lag.'],()=>{
    const line=[[-16.2,13.2],[-12,14.7],[-9,13.5],[-5,14],[-1,14.8],[3,14],[7,12.9],[10,10.8],[11.2,8.4]],top=(x,z)=>{if(x<-16.2||x<-14&&z<24)return 12.7+.06*(z-13);const i=Math.max(1,line.findIndex(q=>q[0]>=x)),[a,b]=[line[i-1],line[i]];return x>11.1?8.4:mix(a[1],b[1],(x-a[0])/(b[0]-a[0]))}
    u({ink:'#b3a287',kind:RUBBLE},()=>{for(let i=0;i<5;i++)W.wall([MANTLE[i],MANTLE[i+1],MANTLE[10-i],MANTLE[11-i]],top,{rag:.4,step:1.1,foot:-4.6,windows:i?[]:[[-17.4,23.6,10.2,1.15,1.9,'round']]})})
    const f=F(MANTLE[0],MANTLE[1]),g=F(MANTLE[1],MANTLE[2]),c=(-17.4+21.2)*f.d[0]+(23.6-13.9)*f.d[1];boss(f,-2.4,13.4,{inks:GREY,out:.09,red:.12,free:[[c-.95,c+.95,8.1,12.4]],top:q=>12.2+q*.08});boss(g,-2.4,13.2,{inks:GREY,out:.08,red:.1,top:()=>13})
    loose('#a5937a',PLAIN,()=>{for(const [a,b] of [[c-.8,c-.45],[c+.45,c+.8]]){block(f,a,b,8,8.5,.9,0,.4);block(f,a,b,8.5,9,.95,0)}block(f,c-.85,c+.85,9,10.1,.95,.0);block(f,c-.95,c+.95,10.1,10.25,1.02,0)});loose('#2b2622',PLAIN,()=>block(f,c-.35,c+.35,9.2,9.8,.97,.9))
    // Buttresses on the south side.
    for(const [q,a,h] of [[1,5,9],[2,4.6,8],[4,1.6,5]]){const f=F(MANTLE[q],MANTLE[q+1]);u({ink:GREY[0],kind:RUBBLE},()=>block(f,a-.7,a+.7,-4,h,.35,-.4,2.7));loose(GREY[3],PLAIN,()=>block(f,a-.78,a+.78,h,h+.2,.45,-.3,.45))}
    // Corbels on the side of the court.
    loose('#8d6a58',PLAIN,()=>{for(const i of [6,7]){const f=F(MANTLE[i],MANTLE[i+1]);for(let q=.5;q<f.long;q+=.82)block(f,q,q+.34,7.9,8.35,.42,-.1,.2)}});loose('#a98c74',PLAIN,()=>{for(const i of [6,7]){const f=F(MANTLE[i],MANTLE[i+1]);block(f,.2,f.long,8.35,8.5,.3,-.1)}})
  })

  item(['Loggia and way into the court','Loggia und Weg in den Hof'],['Ruined walls and pillars of the unfinished rebuilding stand before the south front, over an arch to the plaza.','Vor der Südseite stehen Mauern und Pfeiler des unvollendeten Ausbaus als Ruine über einem Bogen zum Schlossplatz.'],()=>{
    const f=F(LOGGIA[0],LOGGIA[1]),g=F(LOGGIA[1],LOGGIA[2]),e=F(LOGGIA[2],LOGGIA[3]);body(f,-1,[],{y0:-8,ink:RUIN,kind:RUBBLE});body(g,-1,[],{y0:-8,ink:RUIN,kind:RUBBLE});body(e,-1,[[e.at(2.4),-6.1,'round',2.9,3.6,1.6,'dark']],{y0:-8,ink:RUIN,kind:RUBBLE});loose(TRIM,PLAIN,()=>m.arch(e,2.4,-6.1,-3.95,1.45,.36,.1,12));flags(LOGGIA,-.98)
    for(const q of [.35,4.6]){loose('#cdb48e',PLAIN,()=>{block(e,q-.4,q+.4,-6,-1,.35,0);block(e,q-.35,q+.35,-1,3.4,.25,-.45);for(const s of [-.2,.2])block(e,q+s-.09,q+s+.09,-.6,3,.34,.2);block(e,q-.5,q+.5,3.4,3.75,.4,-.6);block(e,q-.42,q+.42,-1,-.6,.34,-.52)})}
    loose('#4c4f52',PLAIN,()=>{for(const y of [-.45,.05])k.beam(spot(e,.7,-.1,y),spot(e,4.2,-.1,y),.05);for(let i=0;i<12;i++){const [x,z]=e.at(.8+i*.3,-.1);k.cone(x,z,.02,.02,-1,.05,4)}})
    old([[15.4,25,.6],[18,24.6,1.6],[21.4,23.8,.4],[25.8,21.6,1.2]],.7,{foot:-3});old([[21.6,16.4,2.8],[21.3,20.4,1.9],[21.5,23.6,.7]],.6,{foot:-2,windows:[[21.4,18.6,-.95,1.1,2,'round',0,1]]});old([[15.1,18.8,1.7],[15.4,21.4,.6],[15.5,24.8,.8]],.6,{foot:-3})
    stairs([11.4,28.6],[12.9,21.6],2.6,-3.1,-1.05,3)
  })

  item(['East terrace','Ostterrasse'],['A terrace on high walls lies before the east front. A broken round tower with slits for guns guards its corner.','Vor der Ostseite liegt eine Terrasse auf hohen Mauern. Ein Rundturm mit Schießscharten, dessen Spitze fehlt, sichert ihre Ecke.'],()=>{
    const y=()=>-3.95;flags(TERRACE,-3.95);breast([[33.9,13.6],[41.8,11.9],[35.6,-7]],.95,.6,y,4.6,'#a59378',4);for(const f of [F([33.9,13.6],[41.8,11.9]),F([41.8,11.9],[35.6,-7])])boss(f,-7,-3.1,{inks:GREY,out:.04,high:.34,wide:.7,red:.2})
    const r=B.arc(32.9,-7,2.7,0,360,22).reverse(),i=B.arc(32.9,-7,1.9,0,360,22).reverse();u({ink:'#a8987f',kind:RUBBLE},()=>W.wall(r,[[31,-9,0],[33,-9.7,-.4],[35.6,-7,-1.7],[33,-4.4,-1.4],[30.4,-6,-.3]],{inner:[i],rag:.3,step:.7,foot:-9}));u({ink:'#6f6450',kind:RUBBLE},()=>k.lid(i,-3.6))
    for(const a of [70,120,20]){const f=B.side(32.9,-7,2.72,a,1.3);loose('#a0705e',PLAIN,()=>block(f,-.1,1.4,-3.75,-2.95,.06));loose('#2b2622',PLAIN,()=>block(f,.2,1.1,-3.45,-3.25,.09))}
    // Stairs from the plaza behind a wall with a relief and a plate.
    const w=F([31.2,15.9],[39.4,14]);stairs([31.4,15],[37.2,13.7],1.5,-6,-4,2);body(w,-5,[],{y0:-8,ink:RUIN,kind:RUBBLE,top:[[w.long,-3.2],[5.6,-3.2],[0,-5]]});const v=F(w.at(w.long,-.45),w.at(0,-.45));body(v,-5,[],{y0:-8,ink:RUIN,kind:RUBBLE,top:[[v.long,-5],[v.long-5.6,-3.2],[0,-3.2]]});loose('#b9a585',PLAIN,()=>{k.beam(spot(w,0,-.22,-4.95),spot(w,5.6,-.22,-3.15),.6,.14);block(w,5.6,w.long,-3.22,-3.08,.06,-.5)});loose('#9b6655',PLAIN,()=>block(w,6.6,7.4,-4.9,-3.6,.12,-.02));loose('#a5aebb',PLAIN,()=>block(w,4.9,5.8,-5.3,-4,.05,-.02))
    // Ruined walls, stairs down the slope, and flags.
    const fall=q=>mix(-6.4,-14.6,q);stairs(STAIR[0],STAIR[1],4.4,-6.4,-14.6,2.5);old([[43.6,-7.8,-4.2],[46.4,-8.6,-3.9],[49.6,-9.4,-6]],.7,{foot:-12});old([[43,-1.8,-4.4],[46.2,-2.4,-4],[50.4,-3.5,-6.2]],.7,{foot:-12});loose('#55585b',PLAIN,()=>{for(const s of [-2.35]){const f=F(...STAIR);k.beam(spot(f,6,s,fall(6/f.long)+1.05),spot(f,f.long,s,fall(1)+1.05),.05);for(let q=6;q<f.long;q+=2){const [x,z]=f.at(q,s);k.cone(x,z,.03,.03,fall(q/f.long)-.4,fall(q/f.long)+1.05,5)}}})
    old([[54.4,-2.4,-10.4],[58,2.4,-9.7],[62,7.4,-9.2],[66,4.2,-9.8],[70.6,.2,-11.4]],.7,{foot:-16,rag:.12,ink:'#a3927a'});old([[70.6,.2,-11.4],[67.4,-4.8,-12.4],[64.6,-9,-12.6]],.6,{foot:-17,rag:.25,ink:'#a3927a'});flags(PIT,-12.35,'#a99b80')
    ;[['#2f58a8'],['#26262a','#b3282d','#e0ab2c'],['#f0efe9','#2f58a8','#b3282d'],['#26262a','#b3282d','#e0ab2c'],['#2f58a8']].forEach((c,i)=>{const x=mix(44,57,i/4),z=mix(-18,-25,i/4);B.flags(x,z,ground(x,z)-.2,9,c,140,1.3,2.8)})
  })

  item(['Restaurant','Restaurant'],['Max Dudler built the long, bent house along the old wall from 2009 to 2011. Its thin courses of yellow sandstone take up the stone of the castle.','Max Dudler baute das lange, geknickte Haus von 2009 bis 2011 entlang der alten Mauer. Seine flachen Schichten aus gelbem Sandstein nehmen den Stein der Burg auf.'],()=>{
    const [a,b,,c,d,e]=sides(WEST),[f,g,h]=sides(EAST),hole=(q,list)=>list.map(([t,y,w,l,door])=>[q.at(t*q.long),y,'rect',w,l,.45,door?'door':'dark']),L=b.long+f.long
    const ao=hole(a,[[.06,-7,.9,.9],[.21,-7.3,.9,.9],[.12,-4.8,.9,1.5],[.205,-4.8,.9,1.5],[.4,-5,.8,1.9],[.455,-5,.8,1.9],[.53,-5,.8,1.6],[.43,-8.9,1.1,2.2,1],[.535,-7.6,.7,.7],[.59,-7.4,.8,.8],[.65,-8.9,1,2,1],[.675,-5.1,.8,1.6],[.76,-4.7,.8,1.1],[.815,-4.4,.9,.6],[.76,-6.6,.8,.7],[.815,-7,.9,1.1],[.76,-8.8,.8,.8],[.93,-6.4,.8,2.4]]),line=[[.055,-5.2,.8,.5],[.055,-7.4,.8,1.6],[.14,-7.9,1.9,2.8,1],[.215,-7.3,.8,2.4],[.265,-5.7,.8,1],[.265,-7.2,.8,.8],[.31,-5.2,.8,.8],[.31,-6.9,.8,1],[.36,-5,.8,1],[.36,-6.7,.8,1],[.42,-4.6,.8,1.1],[.42,-6.3,.8,.8],[.5,-6.6,2,3,1],[.625,-5.5,.8,3.4],[.715,-2.9,.8,.8],[.715,-5,.8,1.6],[.77,-4.4,.8,1.6],[.815,-2.2,.8,1.4],[.815,-4.1,.8,.8],[.87,-1.9,.8,.9],[.87,-3.9,.8,1.3],[.945,-5.3,1.9,4]]
    const s=b.long/L,bo=hole(b,line.filter(q=>q[0]<s).map(([t,...q])=>[t/s,...q])),fo=hole(f,line.filter(q=>q[0]>=s).map(([t,...q])=>[(t-s)/(1-s),...q]))
    for(const [q,o,y0,y1] of [[a,ao,-14,-2],[b,bo,-10,-2],[f,fo,-9,1.1],[g,[],-8,1.1],[h,[],-7,1.1],[c,[],-7,-2],[d,hole(d,[[.3,-4.6,2.6,1.1],[.7,-4.9,2.6,1.1]]),-10,-2],[e,[],-14,-2]]){body(q,y1,o,{y0,ink:'#bcab84'});boss(q,Math.max(y0,-12.5),y1,{ops:o,inks:PALE,out:.025,high:.27,wide:1.5});loose('#ddd0ae',PLAIN,()=>block(q,-.02,q.long+.02,y1,y1+.1,.05,-.45))}
    body(F(EAST[3],EAST[0]),1.1,[],{y0:-3,ink:'#cbbb95'});loose('#cbbb95',PLAIN,()=>{for(const q of [a,b,d]){const v=F(q.at(q.long,-.42),q.at(0,-.42));front(k,v,[[0,-2.8],[v.long,-2.8],[v.long,-2],[0,-2]])}})
    flags(WEST,-2.75,'#a79c86');flags(B.grow(EAST,-.02),1.04,'#8f8674');loose('#c4b48f',PLAIN,()=>{const w=F(WEST[4],WEST[5]);block(w,1,12.5,-2.7,-1.3,-.5,-2.6);block(w,14,28,-2.7,-1.5,-.5,-1.9);const v=F(WEST[3],WEST[4]);block(v,1,8.6,-2.7,-1.2,-.6,-2.8)});loose('#8b8272',PLAIN,()=>{const w=F(EAST[2],EAST[3]);for(const t of [3,14,20])block(w,t,t+1.6,1.1,1.45,-1.4,-2.4)})
    // Tables under sunshades on the lower terrace, and the walls of the ramp.
    for(const [x,z] of [[-3.6,48.4],[1.4,46.4],[6.2,44.2]]){const y=ground(x,z);loose('#efeadb',PLAIN,()=>{k.cone(x,z,.05,.05,y,y+2.9,6);k.cone(x,z,1.7,.08,y+2.35,y+3,8)});loose('#6a4f3a',PLAIN,()=>{for(const [a,b] of [[1.1,.4],[-1,.6],[.2,-1.2]]){k.box({x:x+a,z:z+b,ux:1,uz:0,turn:90},.9,.9,y+.7,y+.76);k.cone(x+a,z+b,.05,.05,y,y+.7,5)}})}
    breast([[9,42.6],[17,38.7],[27,33.6],[37.4,28.6]],.85,.45,(x,z)=>Math.max(-7,ground(x,z)),1.6,'#c9b993')
  })

  item(['Ring walls','Ringmauern'],['Three oval ring walls lie around the castle, which is therefore also called Kästenburg, after the chestnuts on the slope. The walls were repaired from 1998 to 2000.','Drei ovale Ringmauern umgeben die Burg, die nach den Kastanien am Hang auch Kästenburg heißt. Die Mauern wurden von 1998 bis 2000 instand gesetzt.'],()=>{
    for(let i=1;i<LOW.length;i++){const f=F(LOW[i-1],LOW[i]);body(f,-2.3,[],{y0:-9.5,ink:'#a68468',kind:RUBBLE});boss(f,-7,-2.4,{inks:[...REDS,...WARM.slice(1,3),...GREY.slice(0,2)],out:.04,high:.36,wide:.75})}
    breast(LOW,.75,.55,()=>-2.35,.4,'#a68468');breast(MIDDLE,1,.6,(x,z)=>Math.min(-6.2,Math.max(-7.2,ground(x,z))),5,'#a8967b',4)
    const inside=(x,z)=>ground(x*.985,z*.985);breast(OUTER,1.1,.65,inside,5,'#a8967b',4);breast(NORTH,1.1,.65,inside,5,'#a8967b',4);breast(NORTHWEST,1.1,.65,inside,5,'#a8967b',4)
    for(const [x,z] of [[80.4,-63],[75,-69.4]]){const y=ground(x,z);u({ink:'#a8967b',kind:RUBBLE},()=>k.box({x,z,ux:1,uz:0,turn:90},1.3,1.3,y-3,y+3));loose(TRIM,PLAIN,()=>k.box({x,z,ux:1,uz:0,turn:90},1.6,1.6,y+3,y+3.3))}
    // The way in below the court, from the north-west.
    const y=-3;u({ink:'#a39b8c',kind:PLAIN},()=>{const g=sides(GATE);for(const i of [1,2,3])k.solid([g[i].at(0),g[i].at(g[i].long),g[i].at(g[i].long,-.4),g[i].at(0,-.4)].reverse(),-8,-2)});flags(GATE,y,'#4b4844',PLAIN)
  })

  item(['Latrine tower','Abortturm'],['Three sides of a tower on the outer ring wall still stand, with a pair of pointed windows above the door.','Von einem Turm an der äußeren Ringmauer stehen noch drei Seiten, mit einem Paar spitzbogiger Fenster über der Tür.'],()=>{
    const y=-22;old([[-43.6,-65.4,y+7.2],[-41,-65.1,y+8.1],[-38.4,-64.8,y+8.9]],.8,{foot:y-3,rag:.12,ink:'#b9a88a',windows:[[-42.6,-65.3,y+3.9,.5,1.7,'pointed',0,1],[-41.85,-65.2,y+3.9,.5,1.7,'pointed',0,1],[-39.4,-64.9,y+.05,1,2.3,'rect',0,2]]});old([[-38.6,-64.6,y+8.7],[-38,-68,y+5.6],[-37.6,-70.4,y+4.8]],.8,{foot:y-6,rag:.2,ink:'#b1a083'});old([[-43.4,-65.6,y+7],[-43,-70.6,y+3.4]],.8,{foot:y-6,rag:.25,ink:'#b1a083'});old([[-46.6,-65.2,y+1.6],[-44,-65,y+1.2]],.7,{foot:y-2,rag:.3})
  })

  item(['House on the outer wall','Haus an der Außenmauer'],['The low stone house with its slabs of stone on the roof stands where stables and barns of the outer ward once leaned against the wall.','Das niedrige Steinhaus mit seinem Dach aus Steinplatten steht dort, wo einst Ställe und Scheunen der Vorburg an der Mauer lehnten.'],()=>{
    const fs=sides(HOUSE),top=-18.1,o=B.grow(HOUSE,.35).map(q=>P(q,top-.05)),a=[8.4,-16.2,-69],b=[20.4,-16,-71.4],c=[28.6,-16.1,-72.8];for(const f of fs){const s=f.n[1]>.5||f.n[0]>.5,n=Math.round(f.long/2.6),w=s?Array.from({length:n},(_,i)=>(i+.5)*f.long/n).flatMap((q,i)=>[...B.pane(f,q,-19.7,.75,.85,{ink:TRIM,bars:[2,2]}),...i%3===1&&f.long>9?[[f.at(q),-21.9,'round',1.2,2,.4,'door']]:[]]):[];body(f,top,w,{y0:-29,ink:'#b3a078'});boss(f,s?-22:-25,top,{ops:w,inks:PALE.concat(WARM[0]),out:.04,high:.33,wide:.8})}
    u({ink:'#918b80',kind:PAVING},()=>{for(const q of [[o[0],o[1],b,a],[o[1],o[2],c,b],[o[2],o[3],c],[o[3],o[4],b,c],[o[4],o[5],a,b],[o[5],o[0],a]])R.up(q)});u({ink:'#8b8272',kind:PLAIN},()=>k.lid(B.grow(HOUSE,.35),top-.08,[],true))
  })
  // Single trees within the walls, and the wood around them.
  const inks=['#4d6635','#5c7340','#435b2f','#677c46'];for(const [x,z,h] of TREES)p.tree(x,z,{kind:h<5?'bush':'round',h,ink:inks[Math.floor(k.roll()*4)]})
  const RING=[...OUTER,...NORTH,...HOUSE.slice(3),...NORTHWEST],taken=[];for(let i=0;i<3000;i++){const a=k.roll()*6.2832,t=50+k.roll()**.8*105,x=Math.cos(a)*t,z=Math.sin(a)*t;if(within(RING,x,z))continue;const d=apartFrom(RING,x,z,true),bush=d<7;if(d<2.6||Math.abs(x-88)<9&&Math.abs(z+68)<6||taken.some(([c,e])=>Math.hypot(x-c,z-e)<(bush?2.6:6.2)))continue;taken.push([x,z]);p.tree(x,z,{kind:bush?'bush':'round',h:bush?1.6+k.roll()*2:Math.min(9+k.roll()*8,4+d*.7),ink:inks[Math.floor(k.roll()*4)]})}
  for(const [x,z,t,coat,y] of [[37,20,200,'#5a5f7a'],[36.2,20.8,160,'#8a5a4a'],[31,26,40,'#6d5a4a'],[42,2,350,'#7a5f86'],[42.8,2.6,340,'#a08a5a'],[1,17,90,'#4a5f4a'],[36.4,4,250,'#4f6a86',-3.95],[37.2,3.4,240,'#8a5a4a',-3.95],[52,-6.5,280,'#6a7a4a',-9.4]])p.person(x,z,t,{coat,...y!==undefined&&{y}})
}

const low=(ring,out,y)=>strip([...ring],.2,out,y)
export const castle=surveyed({
  id:'hambach',office:'rp',name:['Hambach Castle','Hambacher Schloss'],place:['above Neustadt an der Weinstraße, Palatinate','über Neustadt an der Weinstraße, Pfalz'],spot:[8.11800,49.32500],zero:380,survey:250,reach:250,park:110,sun:[128,40],
  stages:[[2024,['Today','Heute'],['The castle with the house rebuilt from 1844 on and the restaurant of 2011.','Das Schloss mit dem ab 1844 wieder aufgeführten Bau und dem Restaurant von 2011.']]],
  home:[[4,2,8],122,24,150],mini:{view:[[4,-2,6],128,16,200],foot:-40},
  sights:[
    [['East front','Ostseite'],[31,5,2],78,8,46],
    [['Window with gable and balcony','Fenster mit Giebel und Balkon'],[33,6,9],96,-4,17],
    [['South-east corner from the plaza','Südostecke vom Schlossplatz'],[30,3,13],132,-6,30],
    [['High Mantle and restaurant','Hoher Mantel und Restaurant'],[-6,2,30],204,24,80],
    [['Inner court','Innerer Hof'],[4,5,12],246,30,42],
    [['North side and stair tower','Nordseite und Treppenturm'],[6,6,-3],350,20,58],
    [['Latrine tower','Abortturm'],[-41,-18,-65.6],140,6,14],
    [['The three ring walls','Die drei Ringmauern'],[0,-6,-4],315,38,190]],
  story:[
    ['A castle has stood on the hill above Hambach since about 1000. It belonged to the bishops of Speyer from about 1100 and was their second home. They built it anew in the 13th and 14th centuries.','Seit etwa 1000 steht eine Burg auf dem Berg über Hambach. Seit etwa 1100 gehörte sie den Bischöfen von Speyer, die hier gern wohnten und sie im 13. und 14. Jahrhundert neu ausbauten.'],
    ['Peasants plundered it in 1525. Margrave Albrecht Alcibiades had it burnt down in 1552, and French troops destroyed it in 1688.','1525 plünderten Bauern die Burg. 1552 ließ Markgraf Albrecht Alcibiades sie niederbrennen, 1688 zerstörten französische Truppen sie.'],
    ['On 27 May 1832 about 25,000 people walked up to the ruin under black, red and gold flags. They demanded freedom, a united Germany and a Europe of free peoples. The Hambach Festival is counted among the beginnings of German democracy.','Am 27. Mai 1832 zogen etwa 25.000 Menschen unter schwarz-rot-goldenen Fahnen zur Ruine. Sie forderten Freiheit, ein geeintes Deutschland und ein Europa freier Völker. Das Hambacher Fest gilt als einer der Anfänge der deutschen Demokratie.'],
    ['In 1842 people of the Palatinate gave the ruin to Crown Prince Maximilian of Bavaria. His architect August von Voit began to rebuild it, but the work stopped after a few years. Today the castle shows an exhibition about the festival.','1842 schenkten Pfälzer Bürger die Ruine dem bayerischen Kronprinzen Maximilian. Sein Architekt August von Voit begann mit dem Wiederaufbau, der nach wenigen Jahren liegen blieb. Heute zeigt das Schloss eine Ausstellung über das Fest.']],
  about:['House, tower, walls and restaurant are drawn by hand after photographs from the ground and from the air; their outlines and heights come from the elevation models of the state survey. The stones are drawn one by one, but not each at its real size. The lowest windows of the court and north fronts are partly estimated, for walls hide them in the photographs, and so is the place of the latrine tower to within a few metres.','Schloss, Turm, Mauern und Restaurant sind nach Fotografien vom Boden und aus der Luft von Hand gezeichnet, Umrisse und Höhen stammen aus den Höhenmodellen der Landesvermessung. Die Steine sind einzeln gezeichnet, aber nicht jeder in seiner wirklichen Größe. Die untersten Fenster zum Hof und nach Norden sind teils geschätzt, weil Mauern sie auf den Fotografien verdecken, ebenso auf einige Meter der Platz des Abortturms.'],
  sources:[['alleburgen.de: Hambacher Schloss','https://www.alleburgen.de/bd.php?id=25588'],['Stiftung Hambacher Schloss','https://hambacher-schloss.de/']],
  fields:0,soil:{uGrass:'#5c7440',uDry:'#7d8450',uSoil:'#8f7a60',uRock:'#9c8468',uTree:'#435f36'},
  level:[[grow(PLAZA,.1),-6.25],[[[31,11],[41.5,11.7],[35.4,-7.4],[25,-6]],-6.4],[[[20,24.4],[27,22.4],[26.8,16.4],[20,17]],-6.3],[COURT,-1.2],[grow(LOGGIA,-.3),-1.6],[grow(WEST,-.4),-9.8],[grow(EAST,-.4),-6.5],[PIT,-12.6],[grow(GATE,.1),-3.2],low([[33.9,13.6],[41.8,11.9],[35.6,-7]],2.4,-6.3),low(LOW.slice(0,8),3,-6.7),low(WEST.slice(0,2),3,-9.3),low(MIDDLE.slice(3),3,-9.4),[[[43.4,-2.2],[66,-7.6],[67,-12.6],[43.2,-7.2]],(x,z,y)=>Math.min(y,-6.5-(x-44)*.37)]],
  clear:(x,z)=>within([...OUTER,...NORTH,...HOUSE.slice(3),...NORTHWEST],x,z),
  look:{loose:true,wall:['#e6e0d4',6],roof:['#8d5a46',4],openings:(k,ground,data)=>{for(const b of data){const [x,z]=b.foot[0]?.[0]||[b.points[0][0],b.points[0][2]];if(Math.hypot(x,z)<110)b.skip=true}return []}},more
})
