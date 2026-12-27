import {arc,ASHLAR,GLASS,IRON,LEAVES,PAVING,PLAIN,PLASTER,RUBBLE,TILES,grow,within,WOOD} from './kit.js'
import {face,mason} from './facade.js'
import {nordic} from './nordic.js'
import {props} from './props.js'

// Fredensborg. Outlines from OpenStreetMap in metres around 12.3957 E, 55.9831 N. Heights by the scale of straight views of the court front and
// the garden front, roofs after two photographs from the air. Level 0 is the garden before the north front, the court lies 2.2 m lower.
const COURT=-2.2,EAVES=11.72,HALL=18.3
// The axis of the palace: u metres to the east and v metres to the south of the middle of the garden front.
const L=(u,v)=>[-2.75+u*.99747+v*.0711,40-u*.0711+v*.99747],back=(x,z)=>[(x+2.75)*.99747-(z-40)*.0711,(x+2.75)*.0711+(z-40)*.99747]
const WEST=[[-14.2,85.7],[-14.7,78.2],[-23.2,78.8],[-45.7,106.2],[-42.5,145.8],[-12.3,171.7],[-1.8,170.7],[-2.9,160.2],[-9.3,160.6],[-32.2,140.6],[-34.8,109]]
const EAST=[[50.4,98.6],[24.3,75.4],[15.8,76],[16.2,83.3],[40.2,103.7],[42.1,134.7],[22,158.6],[15.5,158.7],[16.5,169.3],[27,168.8],[53,138.1]]
const octagon=[[-113.6,81],[-105,71],[-91.8,70],[-81.8,78],[-80.5,92],[-89,102.6],[-102.3,103.6],[-112.9,94.6]],plate=[[-107.5,83],[-102,77],[-93.5,76],[-87.5,81.7],[-86.7,90],[-92,96.5],[-100.5,97],[-107,91.5]]
const mere=[[-92,-118],[-83,-126],[-79,-133],[-59,-130],[-57.5,-102],[-60,-92],[-67,-88.5],[-73,-89],[-80,-93]]
const soft=(v,a,b)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
export function land(x,z,natural){
  const a=-97.2+(x+97.2)*.955,b=86.6+(z-86.6)*.955,c=-97.2+(x+97.2)*1.13,d=86.6+(z-86.6)*1.13
  if(within(octagon,a,b)&&!within(plate,c,d)||within(mere,x,z))return -2.8
  const [u,v]=back(x,z);if(u>-15&&u<17&&v>30&&v<50)return COURT-.1
  const near=COURT*(u>-30&&u<31?soft(v,29,37):soft(v,30,58));return near+(Math.max(-9,Math.min(5,natural))-near)*soft(Math.hypot(x,z-60),190,380)
}
const WHITE='#eae7e0',STONE='#aaa08d',SASH='#f3f1ea',COPPER='#7fb5a0',SLATES='#3d4147',GREY='#b3aa99',RED='#9c5848',IRONY='#2e3436'

export function build(k,ground){
  const m=mason(k,{stone:STONE,trim:STONE,roof:COPPER,metal:IRONY}),{rows,ledge,block,arch,loose,balustrade,hood,oval,figure,quoins,vase}=m,n=nordic(k,m,{tile:SLATES,copper:COPPER}),p=props(k,ground)
  const story=(name,text,draw)=>k.using({item:{name,text}},draw),even=(a,b,c)=>Array.from({length:c},(_,i)=>c===1?(a+b)/2:a+(b-a)*i/(c-1)),P=(q,y)=>[q[0],y,q[1]]
  /* A window with white bars in a flat frame of sandstone with ears; `gable`: a small pediment over it. */
  const win=(f,y,list,{w=1.42,h=2.67,a=4,b=6,e=.26,gable=false,cross=.62,ear=.07}={})=>{
    loose(STONE,PLAIN,()=>{for(const u of list){
      const l=u-w/2-e,r=u+w/2+e,t=y+h+e;block(f,l,u-w/2,y-.1,t,.09);block(f,u+w/2,r,y-.1,t,.09);block(f,l-ear,r+ear,y+h,t,.11);block(f,l-ear,r+ear,y-.26,y-.08,.15)
      if(gable){const q=(v,s,o)=>n.at(f,v,s,o);block(f,l-.12,r+.12,t+.04,t+.16,.24);n.sheet(f,[[l,t+.16],[r,t+.16],[u,t+.62]],.1);for(const s of [l-.14,r+.14])k.beam(q(s,t+.2,.12),q(u,t+.7,.12),.24,.13)}
    }});loose(SASH,PLAIN,()=>{for(const u of list){block(f,u-.06,u+.06,y,y+h,-.06,-.2);if(cross)block(f,u-w/2,u+w/2,y+h*cross-.055,y+h*cross+.055,-.06,-.2)}})
    return rows(f,[[y,list,{n:1,w,h,kind:'rect',over:false,sill:false,rim:0,frame:[SASH,.1],bars:[a,b,SASH],deep:.2}]])
  }
  const cellar=(f,y,list,w=1.1)=>{loose(STONE,PLAIN,()=>{for(const u of list)for(const q of [-.25,0,.25])block(f,u+q*w-.03,u+q*w+.03,y,y+.55,.02,-.1)});return list.map(u=>[f.at(u),y,'rect',w,.55,.3,'dark'])}
  const pipe=(f,u,y0,y1)=>loose('#4f6f62',PLAIN,()=>{const [x,z]=f.at(u,.12);k.cone(x,z,.07,.07,y0,y1,6);k.cone(x,z,.08,.2,y1-.3,y1,6)})
  const lamp=(f,u,y)=>loose('#3d6a58',IRON,()=>{const [x,z]=f.at(u,.55);k.beam(n.at(f,u,y,.02),n.at(f,u,y,.6),.06);k.cone(x,z,.1,.2,y-.1,y+.5,6);k.cone(x,z,.27,.06,y+.5,y+.75,6);k.beam(n.at(f,u,y-1,.02),n.at(f,u,y,.4),.05)})
  const steps=(f,u,y0,y1,w,run,splay=0)=>loose('#8f8578',ASHLAR,()=>{const c=Math.round((y1-y0)/.165);for(let i=0;i<c;i++){const o=run*(1-i/c),s=splay*(1-i/c);block(f,u-w/2-s,u+w/2+s,y0,y0+(i+1)*(y1-y0)/c,o+.9,-.1)}})

  /* ---- The palace ---- */
  const ring=[[-29.3,0],[-29.3,11.8],[-16.6,11.8],[-16.6,26.1],[-29.3,26.1],[-29.3,37.25],[29.5,37.25],[29.5,26],[16.4,26],[16.4,11.8],[29.3,11.8],[29.3,0]].map(q=>L(...q))
  const [wn,nwS,wM,swN,ws,S,es,seN,eM,neS,en,N]=ring.map((q,i)=>face(q,ring[(i+1)%12]))
  const low=2.46,up=7.5,ax=i=>29.3+i*3.44,five=[1.93,4.42,6.88,9.34,11.86],nine=[-4,-3,-2,-1,0,1,2,3,4],cn=[...five,...nine.map(ax),...five.map(u=>N.long-u)],side=[2.35,5.9,9.4]
  story(['Garden front and pavilions','Gartenseite und Pavillons'],['Johan Cornelius Krieger built the palace for Frederik IV from 1720 to 1722. The pavilions at the four corners were designed by Nicolai Eigtved in the 1750s. From the middle door seven avenues spread into the park.','Johan Cornelius Krieger baute das Schloss von 1720 bis 1722 für Friedrich IV. Die Pavillons an den vier Ecken entwarf Nicolai Eigtved in den 1750er Jahren. Von der mittleren Tür strahlen sieben Alleen in den Park aus.'],()=>{
    const o=[],put=(...l)=>o.push(...l.flat())
    put(win(N,low,cn.filter(u=>Math.abs(u-29.3)>1),{gable:true}),win(N,up,cn),cellar(N,.35,cn.filter(u=>Math.abs(u-29.3)>2)))
    put(win(S,low,cn.map((u,i)=>i===9?0:u).filter(Boolean),{gable:true}),win(S,up,cn))
    for(const f of [wn,ws,en,es]){const link=f===wn||f===ws,l=f.long>11.5?side:side.map(u=>u*.95);put(win(f,up,l));if(!link)put(win(f,low,f===en?[l[0],l[2]]:l),cellar(f,.35,f===en?[l[0],l[2]]:l))}put(win(wn,low,[2.35]),win(ws,low,[9.2]))
    for(const f of [nwS,swN,seN,neS])put(win(f,up,even(1.9,f.long-1.9,4)),win(f,low,even(1.9,f.long-1.9,4)));for(const f of [wM,eM])put(win(f,up,even(1.8,f.long-1.8,4)),win(f,low,even(1.8,f.long-1.8,4)))
    put(win(en,1.7,[side[1]],{h:3.4,b:7,cross:.74}),[[N.at(29.3),1.5,'rect',1.65,3.7,.35,'door'],[S.at(29.4),1.5,'rect',1.85,3.75,.35,'door']])
    k.using({ink:WHITE,kind:PLASTER},()=>k.solid(ring,COURT-1,EAVES-.45,{openings:o,under:false}))
    k.using({ink:GREY,kind:ASHLAR},()=>k.band(ring,0,1e3,-.1,.1,COURT-1,1.35));loose(STONE,PLAIN,()=>k.band(ring,0,1e3,-.1,.16,1.3,1.42))
    loose(STONE,PLAIN,()=>{k.band(ring,0,1e3,-.1,.12,EAVES-.72,EAVES-.45);k.band(ring,0,1e3,-.1,.3,EAVES-.45,EAVES-.2)});loose('#5f7f72',PLAIN,()=>k.band(ring,0,1e3,-.1,.46,EAVES-.2,EAVES))
    for(const f of [N,S]){for(const u of [12.95,45.65])loose(STONE,PLAIN,()=>{for(let y=1.45,i=0;y<EAVES-.8;y+=.42,i++)u<20?block(f,u,u+(i%2?.3:.5),y,y+.39,.05):block(f,u-(i%2?.3:.5),u,y,y+.39,.05)});for(const u of f===N?[12.7,23.7,33.9,45.9]:[12.7,45.9])pipe(f,u,f===N?0:0,EAVES-.4)}
    // Garden door with its carved head, lamps and broad steps.
    loose(STONE,PLAIN,()=>{const u=29.3;for(const s of [-1,1]){block(N,u+s*1.12-.3,u+s*1.12+.3,1.45,5.5,.18);block(N,u+s*1.12-.16,u+s*1.12+.16,1.6,5.1,.26);block(N,u+s*1.12-.36,u+s*1.12+.36,5.1,5.45,.34)}block(N,u-.85,u+.85,5.18,5.5,.18);block(N,u-1.5,u+1.5,5.5,5.68,.38);for(const s of [-1,1]){k.beam(n.at(N,u+s*1.6,5.75,.16),n.at(N,u+s*.55,6.25,.16),.34,.18);k.beam(n.at(N,u+s*.55,6.25,.16),n.at(N,u+s*.3,6.6,.16),.3,.18)}n.sheet(N,[[u-1.4,5.68],[u+1.4,5.68],[u+.55,6.2],[u,6.5],[u-.55,6.2]],.12);arch(N,u,6.35,6.35,.26,.12,.3,10,0,360)});loose('#c9b98f',PLAIN,()=>{const [x,z]=N.at(29.3,.25);k.cone(x,z,.16,.3,6.55,6.8,8);k.cone(x,z,.3,.05,6.8,7.05,8)})
    loose(SASH,PLAIN,()=>{block(N,29.27,29.33,1.5,4.2,-.24,-.34);block(N,28.5,30.1,4.15,4.3,-.2,-.34);for(const u of [28.7,29.42])for(const [a,b] of [[1.75,2.4],[2.6,3.95]])block(N,u,u+.5,a,b,-.27,-.34)});loose('#3a4249',GLASS,()=>{for(const u of [28.55,29.36])n.sheet(N,[[u,4.35],[u+.7,4.35],[u+.7,5.1],[u,5.1]],-.3)})
    for(const s of [-2,2])lamp(N,29.3+s,3.9);steps(N,29.3,0,1.5,3.6,3.2,1.6);steps(en,side[1],0,1.65,3.2,2.6,2)
    // Portal on the court side, of red and grey stone.
    loose('#a58e80',PLAIN,()=>{for(const s of [-1,1])block(S,29.4+s*1.2-.25,29.4+s*1.2+.25,1.5,5.3,.16)});loose(STONE,PLAIN,()=>{block(S,27.9,30.9,5.28,6,.18);block(S,27.7,31.1,6,6.22,.45)});loose('#c9c8c0',WOOD,()=>{for(const s of [-1,1]){block(S,29.4+s*.46-.42,29.4+s*.46+.42,1.55,5.2,-.24,-.34);for(const [a,b] of [[1.8,2.9],[3.1,3.9],[4.1,5]])block(S,29.4+s*.46-.28,29.4+s*.46+.28,a,b,-.2,-.34)}});for(const s of [-2.1,2])lamp(S,29.4+s,4.3)
  })
  /* ---- Roofs, balustrade and clock ---- */
  const h=7.72,sN=10.9,sS=26.35,hall=[[-h,sN],[-h,sS],[h,sS],[h,sN]].map(q=>L(...q)),copper=draw=>k.using({ink:COPPER,kind:PLAIN,loose:true},draw)
  const seams=(A,B,C,D,e=.85)=>{const c=Math.round(Math.hypot(B[0]-A[0],B[2]-A[2])/e),q=(u,v,t)=>u.map((w,i)=>w+(v[i]-w)*t+(i===1?.03:0));for(let i=1;i<c;i++)k.beam(q(A,B,i/c),q(D,C,i/c),.05,.07)}
  const sheetRoof=(A,B,C,D)=>copper(()=>{k.quad(A,B,C,D);seams(A,B,C,D)})
  story(['Copper roofs and clock','Kupferdächer und Uhr'],['A balustrade and a clock under a curved gable crown the front to the court. Behind them the copper roof climbs gently to the hall in the middle.','Eine Balustrade und eine Uhr unter einem gebogenen Giebel krönen die Hofseite. Dahinter steigt das Kupferdach sanft zum Saal in der Mitte an.'],()=>{
    const E_=EAVES-.02,o=.45,T=13.5,[a,b,c,d]=[[-16.6-.1,-o],[-16.6-.1,37.3],[16.5,37.3],[16.5,-o]].map(q=>P(L(...q),E_)),[A,B,C,D]=hall.map(q=>P(q,T))
    sheetRoof(a,b,B,A);sheetRoof(b,c,C,B);sheetRoof(c,d,D,C);sheetRoof(d,a,A,D)
    for(const [u0,u1,v0,v1] of [[-29.3,-16.5,0,11.8],[-29.3,-16.5,26.1,37.25],[16.4,29.5,26,37.25],[16.4,29.3,0,11.8]]){
      const cu=(u0+u1)/2,cv=(v0+v1)/2,r=[[u0-o,v0-o],[u0-o,v1+o],[u1+o,v1+o],[u1+o,v0-o]].map(q=>P(L(...q),E_)),t=[[cu-.8,cv-.4],[cu-.8,cv+.4],[cu+.8,cv+.4],[cu+.8,cv-.4]].map(q=>P(L(...q),15.5));for(let i=0;i<4;i++){const j=(i+1)%4;sheetRoof(r[i],r[j],t[j],t[i]);copper(()=>k.beam(r[i],t[i],.14,.14))}
      const g=N.frame(0),[x,z]=L(cu,cv);k.using({ink:'#eeece6',kind:PLASTER},()=>k.box({...g,x,z},1.35,1.05,15,17.2));loose('#b9ad97',PLAIN,()=>{k.box({...g,x,z},1.55,1.25,14.9,15.7);k.box({...g,x,z},1.6,1.3,17.2,17.42)})
    }
    // Balustrade: solid piers between open bays, and the attic with the clock in the middle.
    const y=EAVES,F=S.part(12.95,45.65,-.05),M=F.long/2;loose(STONE,PLAIN,()=>{block(F,0,F.long,y,y+.3,.1,-.35);block(F,0,F.long,y+1.05,y+1.28,.14,-.4);for(const [u0,u1] of [[0,1.05],[3.7,4.45],[7.1,7.9],[10.6,11.9]])for(const s of [0,1])s?block(F,F.long-u1,F.long-u0,y+.3,y+1.05,.06,-.3):block(F,u0,u1,y+.3,y+1.05,.06,-.3)
      for(const [u0,u1] of [[1.05,3.7],[4.45,7.1],[7.9,10.6]])for(const s of [0,1])for(let i=0;i<9;i++){const q=u0+(i+.5)*(u1-u0)/9,[x,z]=F.at(s?F.long-q:q,-.12);k.cone(x,z,.05,.1,y+.3,y+.55,5,{under:false});k.cone(x,z,.1,.05,y+.55,y+1.05,5,{under:false})}})
    loose(STONE,PLAIN,()=>{
      block(F,M-4.75,M+4.75,y,y+2.05,.12,-.5);block(F,M-4.9,M+4.9,y+2.05,y+2.25,.28,-.6);for(const s of [-1,1]){block(F,M+s*3.35-1.05,M+s*3.35+1.05,y+.45,y+1.75,.17);for(const [r,q] of [[.42,-.45],[.3,.45]])arch(F,M+s*(3.35+q*s),y+1.1,y+1.1,r*.8,.09,.24,10,0,360);k.beam(n.at(F,M+s*3.35-.9,y+.6,.2),n.at(F,M+s*3.35+.9,y+1.6,.2),.09)}
      block(F,M-2.1,M+2.1,y,y+3.15,.32,-.6);block(F,M-2.35,M+2.35,y+3.15,y+3.4,.6,-.7);for(const s of [-1,1]){block(F,M+s*1.75-.33,M+s*1.75+.33,y+.2,y+3.15,.45);block(F,M+s*1.75-.2,M+s*1.75+.2,y+1.6,y+2.5,.58);block(F,M+s*1.75-.13,M+s*1.75+.13,y+.9,y+1.6,.55)}
      const q=n.bow(M,y+3.4,4.5,1.15,14),l=[];n.sheet(F,[[M-2.25,y+3.4],[M+2.25,y+3.4],...q],.32);for(let i=0;i<14;i++)k.beam(n.at(F,...q[i],.05),n.at(F,...q[i+1],.05),1.15,.24);for(let i=1;i<8;i++){const t=(i/8)*Math.PI;k.beam(n.at(F,M,y+3.5,.36),n.at(F,M+Math.cos(t)*1.1,y+3.5+Math.sin(t)*.72,.36),.1)}
      arch(F,M,y+1.55,y+1.55,.86,.2,.5,24,0,360)
    });loose('#3d6187',PLAIN,()=>n.sheet(F,Array.from({length:24},(_,i)=>[M+Math.cos(i/24*6.2832)*.86,y+1.55+Math.sin(i/24*6.2832)*.86]),.36));loose('#e2c25d',PLAIN,()=>{for(let i=0;i<12;i++){const t=i/12*6.2832;k.beam(n.at(F,M+Math.cos(t)*.58,y+1.55+Math.sin(t)*.58,.4),n.at(F,M+Math.cos(t)*.78,y+1.55+Math.sin(t)*.78,.4),.08)}k.beam(n.at(F,M,y+1.55,.42),n.at(F,M+.62,y+1.83,.42),.06);k.beam(n.at(F,M,y+1.55,.42),n.at(F,M-.35,y+1.4,.42),.07)})
    {const [x,z]=F.at(M,0);vase(x,y+4.5,z,.95)}
  })
  /* ---- The hall with its dome ---- */
  const HF=hall.map((q,i)=>face(q,hall[(i+1)%4]))
  story(['Domed hall','Kuppelsaal'],['The hall in the middle rises through the whole house to the dome. The four stone towers at its corners are chimneys; Eigtved gave them their tops, which recall minarets.','Der Saal in der Mitte reicht durch das ganze Haus bis in die Kuppel. Die vier steinernen Türme an seinen Ecken sind Schornsteine; Eigtved gab ihnen die Aufsätze, die an Minarette erinnern.'],()=>{
    const o=HF.flatMap(f=>win(f,14.75,[1.02,4.37,7.72,11.07,14.42],{w:1.22,h:2.25,a:4,b:5}));k.using({ink:WHITE,kind:PLASTER},()=>k.solid(hall,EAVES,HALL-.4,{openings:o,under:false}));loose(STONE,PLAIN,()=>{k.band(hall,0,1e3,-.1,.12,EAVES,13.95);k.band(hall,0,1e3,-.1,.12,HALL-.75,HALL-.4);k.band(hall,0,1e3,-.1,.32,HALL-.4,HALL-.05)})
    hood(hall,[[-.5,HALL-.05],[-.08,HALL+.5],[.12,HALL+1.7],[.5,HALL+3.3],[1.2,HALL+4.4],[2.4,HALL+5.45],[4,HALL+6.15],[5.95,HALL+6.5]],{ink:COPPER,seams:.8})
    copper(()=>{const c=[[-.5,HALL],[-.08,HALL+.55],[.12,HALL+1.75],[.5,HALL+3.35],[1.2,HALL+4.45],[2.4,HALL+5.5],[4,HALL+6.2],[5.95,HALL+6.55]].map(([d,y])=>[d?grow(hall,-d):hall,y]);for(let j=0;j<4;j++)for(let i=0;i<7;i++)k.beam(P(c[i][0][j],c[i][1]),P(c[i+1][0][j],c[i+1][1]),.16,.12)})
    // Dormers in the dome: two with flat arches and a round one above them on each side.
    const dark='#48695e',mid=HALL+.0;for(const f of HF){
      for(const u of [4.35,11.09]){const y=mid+1.85;loose(dark,PLAIN,()=>{block(f,u-.85,u+.85,y-.18,y,.62,-1);for(const s of [-1,1]){block(f,u+s*.72-.16,u+s*.72+.16,y,y+1.05,.5,-1);arch(f,u+s*1,y+.18,y+.18,.12,.1,.45,8,0,360);k.beam(n.at(f,u+s*.95,y+.3,.35),n.at(f,u+s*.85,y+.95,.35),.12)}const q=n.bow(u,y+1.08,2.5,.42,8);for(let i=0;i<8;i++)k.beam(n.at(f,...q[i],.1),n.at(f,...q[i+1],.1),1.1,.15);n.sheet(f,[[u-.9,y+1.05],[u+.9,y+1.05],...n.bow(u,y+1.05,1.8,.42,8)],.45)});loose('#363e45',GLASS,()=>n.sheet(f,[[u-.55,y],[u+.55,y],...n.bow(u,y+.8,1.1,.25,6)],.5));loose(SASH,PLAIN,()=>{for(const x of [-.55,-.18,.18,.55])block(f,u+x-.03,u+x+.03,y,y+(Math.abs(x)>.3?.82:1),.55,.45);for(const v of [0,.36,.72])block(f,u-.55,u+.55,y+v,y+v+.06,.55,.45);arch(f,u,y+.35,y+.35,.68,.06,.56,6,40,140)})}
      const u=h,y=mid+5.05,o_=-1.7;loose(dark,PLAIN,()=>{arch(f,u,y,y,.5,.2,o_+.12,14,0,360);block(f,u-.75,u-.5,y-.55,y+.1,o_,o_-1.5);block(f,u+.5,u+.75,y-.55,y+.1,o_,o_-1.5);block(f,u-.95,u+.95,y-.75,y-.5,o_+.08,o_-.8);for(let i=0;i<8;i++){const a=i/8*Math.PI,b=(i+1)/8*Math.PI;k.quad(n.at(f,u+Math.cos(a)*.72,y+Math.sin(a)*.72,o_+.15),n.at(f,u+Math.cos(a)*.72,y+Math.sin(a)*.72,o_-2.2),n.at(f,u+Math.cos(b)*.72,y+Math.sin(b)*.72,o_-2.2),n.at(f,u+Math.cos(b)*.72,y+Math.sin(b)*.72,o_+.15))}});loose('#363e45',GLASS,()=>n.sheet(f,Array.from({length:14},(_,i)=>[u+Math.cos(i/14*6.2832)*.5,y+Math.sin(i/14*6.2832)*.5]),o_+.02));loose(SASH,PLAIN,()=>{arch(f,u,y,y,.42,.09,o_+.1,14,0,360);block(f,u-.03,u+.03,y-.45,y+.45,o_+.08,o_);block(f,u-.45,u+.45,y-.03,y+.03,o_+.08,o_)})
    }
    // Square lantern with two arched windows on each side.
    const q=(r,y0,y1,ink,kind=PLAIN,over)=>{const s=[[-r,18.62-r],[-r,18.62+r],[r,18.62+r],[r,18.62-r]].map(v=>L(...v));loose(ink,kind,()=>k.solid(s,y0,y1));return s},green='#5b8374',y=HALL+6.4
    q(1.95,y,y+.35,green);const w=q(1.7,y+.3,y+2.75,green);for(let i=0;i<4;i++){const f=face(w[i],w[(i+1)%4]);for(const u of [.93,2.47]){loose('#4a545b',GLASS,()=>n.sheet(f,[[u-.5,y+.6],[u+.5,y+.6],...n.bow(u,y+2.05,1,.32,8)],.02));loose(SASH,PLAIN,()=>{for(const x of [-.5,-.2,.2,.5])block(f,u+x-.035,u+x+.035,y+.6,y+(Math.abs(x)>.3?2.08:2.33),.05);block(f,u-.035,u+.035,y+.6,y+2.36,.06);for(const v of [.6,1.05,1.5,1.95])block(f,u-.5,u+.5,y+v,y+v+.05,.05);const b=n.bow(u,y+2.05,1.02,.33,8);for(let j=0;j<8;j++)k.beam(n.at(f,...b[j],.03),n.at(f,...b[j+1],.03),.06,.08)})}loose(green,PLAIN,()=>{for(const u of [.12,1.7,3.28])block(f,u-.14,u+.14,y+.35,y+2.6,.08)})}
    q(1.95,y+2.7,y+2.9,green);q(2.15,y+2.9,y+3.08,green);const lid=[[-2.2,18.62-2.2],[-2.2,18.62+2.2],[2.2,18.62+2.2],[2.2,18.62-2.2]].map(v=>L(...v));hood(lid,[[0,y+3.05],[.45,y+3.3],[.7,y+3.75],[1.15,y+4.25],[1.75,y+4.5]],{ink:COPPER,seams:.8});q(.42,y+4.4,y+5.2,green);q(.58,y+5.2,y+5.33,green)
    const [x,z]=L(0,18.62);n.turned(x,z,[[.35,y+5.33],[.14,y+5.6],[.09,y+6.2],[.24,y+6.35],[.24,y+6.5],[.05,y+6.65],[.03,y+8]],{n:10,ink:'#4d5a4e'});loose('#9b8a4e',IRON,()=>{for(let i=0;i<12;i++){const t=i/12*6.2832,c=Math.cos(t)*.55,s=Math.sin(t)*.55;k.beam([x,y+7.1,z],[x+c*.997,y+7.1+s,z-c*.071],.07)}k.cone(x,z,.03,.1,y+7.95,y+8.05,6)})
    // The chimneys: the outer corner is cut, the shaft of yellow sandstone, the top of copper.
    for(const [su,sv,v0] of [[-1,-1,sN],[-1,1,sS],[1,1,sS],[1,-1,sN]]){
      const poly=(r)=>{const l=[[-.45,1.8+r],[.6+r*.4,1.8+r],[1.8+r,.6+r*.4],[1.8+r,-.45],[-.45,-.45]].map(([a,b])=>L(su*(h+a),v0+sv*b));return su*sv>0?l:l.reverse()},cc=L(su*(h+.72),v0+sv*.72)
      k.using({ink:'#c4b9a3',kind:ASHLAR},()=>k.solid(poly(.05),EAVES,HALL+.05,{under:false}));loose(STONE,PLAIN,()=>{k.solid(poly(.18),EAVES,14.05);k.solid(poly(.2),HALL,HALL+.2)});k.using({ink:'#b3a48a',kind:ASHLAR},()=>k.solid(poly(-.06),HALL+.2,HALL+5.9,{under:false}));loose(STONE,PLAIN,()=>k.solid(poly(.12),HALL+5.75,HALL+6.02))
      const [cx,cz]=cc,y=HALL+6;n.turned(cx,cz,[[1.3,y],[1.32,y+.15],[1.08,y+.35],[.98,y+.9],[.7,y+1.3],[.52,y+1.4],[.52,y+1.52],[.78,y+1.65],[.84,y+2],[.72,y+2.4],[.42,y+2.62],[.2,y+3.2],[.08,y+3.9],[.05,y+4.2]],{n:8,turn:22.5,ink:'#5f8f7e'});loose('#33423d',PLAIN,()=>{for(let i=0;i<8;i++){const t=(i*45-4)/57.2958;k.cone(cx+Math.sin(t)*.74,cz-Math.cos(t)*.74,.13,.13,y+1.75,y+2.2,6)}});loose('#6f9a8a',PLAIN,()=>{for(let i=0;i<8;i++){const t=(i*45-4)/57.2958;k.cone(cx+Math.sin(t)*.9,cz-Math.cos(t)*.9,.22,.06,y+.35,y+1,6)}})
      loose(IRONY,IRON,()=>{k.cone(cx,cz,.03,.02,y+4.1,y+5.3,5);const e=[[cx,y+4.95,cz],[cx+.55,y+4.95,cz+.1],[cx+.42,y+5.1,cz+.08],[cx+.55,y+5.25,cz+.1],[cx,y+5.25,cz]];k.polygon(e);k.polygon([...e].reverse())})
    }
  })
  /* ---- Lower links on both sides ---- */
  story(['Links to west and east','Verbindungsbauten'],['After Eigtved died, Lauritz de Thurah joined the two western pavilions by a low wing. Passages in the east lead to the Chancellery House and the church.','Nach Eigtveds Tod verband Lauritz de Thurah die beiden westlichen Pavillons durch einen niedrigen Flügel. Im Osten führen Gänge zum Kanzleihaus und zur Kirche.'],()=>{
    const r=[[-35,5.9],[-35,31.1],[-28.2,31.1],[-28.2,5.9]].map(q=>L(...q)),f=r.map((q,i)=>face(q,r[(i+1)%4]));k.using({ink:WHITE,kind:PLASTER},()=>k.solid(r,COURT-1,6.2,{openings:[...win(f[0],1.7,even(2.2,23,7),{h:3.2}),...win(f[1],2.2,[3],{h:2.6}),...win(f[3],2.2,[2.2],{h:2.6}),[f[3].at(4.6),1.5,'rect',1.3,3,.3,'door']],top:['#6c6d6b',PLAIN]}));loose(STONE,PLAIN,()=>{k.band(r,0,1e3,-.1,.25,6.05,6.5);k.band(r,0,1e3,-.1,.1,COURT-1,1.3)});steps(f[3],4.6,0,1.5,1.6,2,.3)
    const hall_=(q,y,rise)=>{const r=q.map(v=>L(...v));k.using({ink:WHITE,kind:PLASTER},()=>k.solid(r,COURT-1,y,{under:false}));hood(r,[[-.15,y],[.25,y+rise*.6],[.7,y+rise*.9],[1.1,y+rise]],{ink:'#6b9484',seams:1})};hall_([[16.3,16.2],[16.3,18.8],[29.2,18.8],[29.2,16.2]],4.9,1.1);hall_([[26.8,18],[26.8,26.2],[29.3,26.2],[29.3,18]],4.6,1)
    const e=[[31,49.8],[28.7,52],[27.9,54.3],[28.1,57.4],[29.7,60.1],[31.2,61.2],[33.6,61],[32.8,49.7]];k.using({ink:WHITE,kind:PLASTER},()=>k.solid(e,COURT-1,6.6,{under:false}));hood(e,[[-.3,6.6],[.6,8.2],[1.6,9]],{ink:COPPER,seams:1.5})
  })
  /* ---- Terrace and stairs to the court ---- */
  story(['Terrace','Terrasse'],['The garden lies a floor higher than the court. Two marble lions guard the stairs.','Der Garten liegt höher als der Hof. Zwei Löwen aus Marmor bewachen die Treppe.'],()=>{
    const t=[[-14.75,37.3],[-14.75,44.7],[-15.4,45.5],[16.6,45.5],[15.95,44.6],[15.95,37.3]].map(q=>L(...q)),f=face(t[2],t[3]),c=15.4;k.using({ink:'#c3b592',kind:ASHLAR},()=>k.solid(t,COURT-1,0,{openings:[[f.at(c-10.4),COURT,'rect',1.95,1.75,.3,'door'],[f.at(c+10.4),COURT,'rect',1.95,1.75,.3,'door']],top:['#a59f94',PAVING]}))
    loose(STONE,PLAIN,()=>{block(f,0,c-4.2,-.25,0,.18);block(f,c+4.2,f.long,-.25,0,.18);for(const s of [-1,1]){const u=c+s*10.4;block(f,u-1.25,u-.98,COURT,-.25,.1);block(f,u+.98,u+1.25,COURT,-.25,.1);block(f,u-1.25,u+1.25,-.45,-.25,.12)}});for(const [a,b] of [[0,c-4.2],[c+4.2,f.long]])balustrade(f,a,b,0,{h:1.05,every:3.6,step:.36,out:-.1,ink:'#b3a78c',pier:.7})
    steps(S,29.4,0,1.5,3.4,2.6,.6);loose('#a39a8b',ASHLAR,()=>{for(let i=0;i<13;i++)block(f,c-2.6,c+2.6,COURT,COURT+(i+1)*.169,3.6*(1-i/13)+.05,-1.5);for(let i=0;i<3;i++)block(f,c-4.4,c+4.4,COURT-.2,COURT+.15*(i+1),4.6-i*.35,2.6)})
    for(const s of [-1,1]){const g=f.frame(c+s*3.5,1.1);loose('#a5a097',PLAIN,()=>{k.box(g,1.7,3,COURT,.95);k.box(g,1.95,3.25,.95,1.15);k.box(g,1.9,3.2,COURT,COURT+.4)});const q=(a,b,y)=>n.at(f,c+s*3.5+a,1.15+y,1.1+b);loose('#e8e4d9',PLAIN,()=>{k.beam(q(0,-1.05,.32),q(0,.7,.34),.62,.6);k.beam(q(0,.5,.45),q(0,.85,.95),.5,.45);k.beam(q(-.05*s,.8,1),q(-.1*s,1.2,.92),.42,.42);for(const a of [-.24,.24])k.beam(q(a,.5,.12),q(a,1.4,.12),.2);k.beam(q(.25,-1,.2),q(.32,-.2,.14),.3,.24)});loose(IRONY,IRON,()=>{const [x,z]=f.at(c+s*3.5,3.1);k.cone(x,z,.08,.05,COURT,1,6);k.cone(x,z,.13,.24,1,1.55,6);k.cone(x,z,.32,.05,1.55,1.85,6)})}
  })
  wings(k,{m,n,p,story,win,P,cellar,pipe});church(k,{m,n,story,win,P,L,even});grounds(k,ground,{m,n,p,story,L,N,S,cn})
}

/* Two wings of five parts around the court, each with a square house at the entrance. */
function wings(k,{m,n,p,story,win,P,pipe}){
  const {loose,block,arch}=m,y0=COURT,EV=5.5,TOP=9.7,opt={w:1.45,h:2.2,a:4,b:5,e:.3,ear:0},low=y0+1,up=y0+4.65,tiles=draw=>k.using({ink:SLATES,kind:TILES},draw)
  const spread=(l,c)=>Array.from({length:c},(_,i)=>l*(i+.5)/c)
  const wing=(ring,ridge,plan,house)=>{
    const F=ring.map((q,i)=>face(q,ring[(i+1)%ring.length])),o=[],eave=grow(ring,.5)
    F.forEach((f,i)=>{const [c,door,small]=plan[i],l=Array.isArray(c)?c:spread(f.long,c),s=small?{...opt,w:1.05,h:1.6,a:4,b:4,e:.18}:opt,d=door===undefined?-1:door;o.push(...win(f,up+(small?.4:0),l,s),...win(f,low+(small?.4:0),l.filter((_,j)=>j!==d),s))
      if(d>=0){const u=l[d];o.push([f.at(u),y0+.1,'rect',1.5,2.75,.3,'door']);loose('#b98f6f',PLAIN,()=>{for(const q of [-1,1])block(f,u+q*1.02-.24,u+q*1.02+.24,y0,y0+2.95,.14);block(f,u-1.35,u+1.35,y0+2.95,y0+3.4,.16);block(f,u-1.5,u+1.5,y0+3.4,y0+3.58,.36)});loose('#a9aaa4',WOOD,()=>{for(const q of [-.37,.37]){block(f,u+q-.34,u+q+.34,y0+.12,y0+2.8,-.2,-.3);block(f,u+q-.22,u+q+.22,y0+.4,y0+1.2,-.16,-.3);block(f,u+q-.22,u+q+.22,y0+1.45,y0+2.5,-.16,-.3)}})}})
    k.using({ink:WHITE,kind:PLASTER},()=>k.solid(ring,y0-1.5,EV-.35,{openings:o,under:false}));loose(STONE,PLAIN,()=>{k.band(ring,0,1e3,-.1,.1,EV-.62,EV-.35);k.band(ring,0,1e3,-.1,.34,EV-.35,EV-.12)});loose('#b9a08c',PLAIN,()=>k.band(ring,0,1e3,-.1,.08,y0-1.5,y0+.32))
    loose('#cfc8ba',PLAIN,()=>{for(const f of F)for(let u=.2;u<f.long-.1;u+=.62)block(f,u,u+.26,EV-.5,EV-.35,.26)})
    tiles(()=>ridge.forEach(([a,b],i)=>{const A=P(eave[i],EV-.12),B=P(eave[(i+1)%ring.length],EV-.12),C=[b[0],b[2]??TOP,b[1]],D=[a[0],a[2]??TOP,a[1]];Math.hypot(a[0]-b[0],a[1]-b[1])<.1?k.polygon([A,B,C]):k.quad(A,B,C,D)}))
    loose('#2f3338',PLAIN,()=>{ridge.forEach(([a,b],i)=>{if(Math.hypot(a[0]-b[0],a[1]-b[1])>.1)k.beam([a[0],TOP+.05,a[1]],[b[0],TOP+.05,b[1]],.26,.16);k.beam(P(eave[i],EV-.05),[a[0],TOP+.03,a[1]],.2,.14)})})
    // The house at the entrance: a pediment to the street and one to the drive.
    for(const [i,apex] of house){const f=F[i],c=f.long/2,q=(u,y,s)=>n.at(f,u,y,s),e=.42;loose(WHITE,PLASTER,()=>n.sheet(f,[[0,EV-.15],[f.long,EV-.15],[c,apex-.15]],.05));tiles(()=>{k.quad(q(-e,EV-.1,.55),q(c,apex,.55),q(c,apex,-4.6),q(-e,EV-.1,-.4));k.quad(q(c,apex,.55),q(f.long+e,EV-.1,.55),q(f.long+e,EV-.1,-.4),q(c,apex,-4.6))});loose(STONE,PLAIN,()=>{for(const s of [-e,f.long+e]){k.beam(q(s,EV-.12,.3),q(c,apex-.06,.3),.5,.16);for(let j=1;j<14;j++){const t=j/14,u=s+(c-s)*t,y=EV-.12+(apex-.06-EV+.12)*t;block(f,u-.12,u+.12,y-.3,y-.12,.4,.05)}}});for(const u of [.0,f.long])loose(STONE,PLAIN,()=>block(f,u?u-.55:0,u?u:.55,y0,EV-.62,.06));pipe(f,.8,y0,EV-.3)}
    // Round dormers of sheet metal and white chimneys.
    return F
  }
  const dormer=(f,u)=>{const run=5.3,s=(TOP-EV)/run,y=EV+1.05,o=-(y-EV)/s+.05;loose('#6e7071',PLAIN,()=>{arch(f,u,y+.65,y+.65,.52,.16,o+.1,12,0,360);for(let i=0;i<10;i++){const a=i/10*Math.PI,b=(i+1)/10*Math.PI,q=(t,z)=>n.at(f,u+Math.cos(t)*.68,y+.65+Math.sin(t)*.68,z);k.quad(q(a,o+.1),q(a,o-2.4),q(b,o-2.4),q(b,o+.1))}block(f,u-.68,u+.68,y-.05,y+.12,o+.2,o-1);for(const v of [-.68,.6])block(f,u+v,u+v+.08,y,y+.66,o+.05,o-1.4)});loose('#363e45',GLASS,()=>n.sheet(f,Array.from({length:14},(_,i)=>[u+Math.cos(i/14*6.2832)*.5,y+.65+Math.sin(i/14*6.2832)*.5]),o));loose(SASH,PLAIN,()=>{arch(f,u,y+.65,y+.65,.4,.11,o+.07,12,0,360);block(f,u-.035,u+.035,y+.2,y+1.1,o+.06,o);block(f,u-.45,u+.45,y+.62,y+.68,o+.06,o)})}
  const stack=([x,z],turn)=>{k.using({ink:'#eeece6',kind:PLASTER},()=>k.box({x,z,ux:Math.sin(turn),uz:-Math.cos(turn),turn:turn*57.2958},1.3,.85,TOP-.9,TOP+1.75));loose('#a59a88',PLAIN,()=>k.box({x,z,ux:Math.sin(turn),uz:-Math.cos(turn),turn:turn*57.2958},1.5,1.05,TOP+1.75,TOP+1.93))}
  story(['Court wings','Hofflügel'],['Low wings make the court an octagon. Caspar Frederik Harsdorff raised them from one to two floors between 1772 and 1784 for the queen dowager Juliane Marie and opened the court to the south between two small houses.','Niedrige Flügel machen den Hof zu einem Achteck. Caspar Frederik Harsdorff erhöhte sie zwischen 1772 und 1784 für die Königinwitwe Juliane Marie von einem auf zwei Geschosse und öffnete den Hof nach Süden zwischen zwei kleinen Häusern.'],()=>{
    const three=[2.3,5.25,8.2],R0=[-25.2,87.8],A=[-40.2,107.6],B=[-37.35,143.2],C=[-7.2,165.6],w=wing(WEST,[[R0,R0],[R0,R0],[R0,A],[A,B],[B,C],[C,C],[C,C],[C,C],[C,B],[B,A],[A,R0]],[[2],[[2.2,6]],[9,undefined,1],[10,undefined,1],[9,undefined,1],[three],[three,1],[1],[8,1],[9,4],[8,6]],[[5,7.9],[6,8.5]])
    const r0=[25.6,84.8],a=[45.3,101.2],b=[47.5,136.4],c=[21.3,163.9],e=wing(EAST,[[a,r0],[r0,r0],[r0,r0],[r0,a],[a,b],[b,c],[c,c],[c,c],[c,c],[c,b],[b,a]],[[9,undefined,1],[[2.2,6]],[2],[8,1],[9,4],[8,6],[1],[three,1],[three],[9,undefined,1],[10,undefined,1]],[[7,8.5],[8,7.9]])
    for(const f of [w[8],w[9],w[10],e[3],e[4],e[5]])for(const t of [.2,.5,.8])dormer(f,f.long*t);for(const f of [w[2],w[3],w[4],e[0],e[9],e[10]])for(const t of [.3,.72])dormer(f,f.long*t)
    for(const [i,j,l] of [[R0,A,[.05,.5]],[A,B,[.03,.35,.68,.97]],[B,C,[.4,.98]],[r0,a,[.05,.5]],[a,b,[.03,.35,.68,.97]],[b,c,[.4,.98]]])for(const t of l)stack([i[0]+(j[0]-i[0])*t,i[1]+(j[1]-i[1])*t],Math.atan2(j[0]-i[0],-(j[1]-i[1])))
    for(const f of [w[8],w[9],w[10],e[3],e[4],e[5]])for(const u of [.4,f.long/3,f.long*2/3])pipe(f,u,y0,EV-.3)
  })
}

function church(k,{m,n,story,win,P,L,even}){
  const {loose,block,arch,rows}=m,EV=8.5,B=-3.2,tiles=draw=>k.using({ink:'#45484c',kind:TILES},draw)
  const box=(u0,u1,v0,v1)=>[[u0,v0],[u0,v1],[u1,v1],[u1,v0]].map(q=>L(...q)),faces=r=>r.map((q,i)=>face(q,r[(i+1)%4])),opt={w:1.2,h:2.1,a:4,b:5,e:.2,ear:0}
  const hipped=(u0,u1,v0,v1,y,top,c)=>{const o=.45,e=box(u0-o,u1+o,v0-o,v1+o).map(q=>P(q,y)),vm=(v0+v1)/2,[a,b]=[P(L(u0+c,vm),top),P(L(u1-c,vm),top)];tiles(()=>{k.polygon([e[0],e[1],a]);k.quad(e[1],e[2],b,a);k.polygon([e[2],e[3],b]);k.quad(e[3],e[0],a,b)});loose('#34373a',PLAIN,()=>{k.beam(a,b,.28,.18);for(const [q,r] of [[0,a],[1,a],[2,b],[3,b]])k.beam(e[q],r,.22,.14)})}
  const stack=(u,v,y,t)=>{const [x,z]=L(u,v),g=face(L(0,0),L(1,0)).frame(0);k.using({ink:'#eeece6',kind:PLASTER},()=>k.box({...g,x,z},1.5,1,y,t));loose('#a59a88',PLAIN,()=>k.box({...g,x,z},1.7,1.2,t,t+.2))}
  const dormer=(f,u)=>{const s=6.3/7.2,y=EV+1.2,o=-(y-EV)/s+.5;k.using({ink:'#dfe0da',kind:PLAIN,loose:true},()=>{block(f,u-.75,u+.75,y,y+1.15,o,o-1.7);const q=n.bow(u,y+1.12,1.75,.35,6);for(let i=0;i<6;i++)k.quad(n.at(f,...q[i],o+.15),n.at(f,...q[i],o-2.4),n.at(f,...q[i+1],o-2.4),n.at(f,...q[i+1],o+.15));n.sheet(f,[[u-.8,y+1.1],[u+.8,y+1.1],...n.bow(u,y+1.12,1.6,.35,6)],o+.02)});loose('#363e45',GLASS,()=>n.sheet(f,[[u-.5,y+.15],[u+.5,y+.15],...n.bow(u,y+1.05,1,.22,6)],o+.03));loose(SASH,PLAIN,()=>{for(const q of [-.5,-.17,.17,.5])block(f,u+q-.03,u+q+.03,y+.15,y+1.15,o+.07);for(const v of [.15,.5,.85])block(f,u-.5,u+.5,y+v,y+v+.05,o+.07)})}
  const house=(u0,u1,c,own)=>{const r=box(u0,u1,12.1,26.5),f=faces(r),o=[];for(const [i,q] of own)o.push(...win(f[i],5.1,even(1.7,f[i].long-1.7,q),opt),...win(f[i],1,even(1.7,f[i].long-1.7,q).filter((_,j)=>i!==1||j!==Math.floor(q/2)),opt));o.push([f[1].at(f[1].long/2),-1,'rect',1.4,3,.3,'door']);k.using({ink:WHITE,kind:PLASTER},()=>k.solid(r,B,EV-.3,{openings:o,under:false}));loose(STONE,PLAIN,()=>k.band(r,0,1e3,-.1,.3,EV-.35,EV-.05));loose('#b9a08c',PLAIN,()=>k.band(r,0,1e3,-.1,.08,B,.2));hipped(u0,u1,12.1,26.5,EV-.05,14.8,c);for(const i of [1,3])for(const t of [.2,.4,.6,.8])dormer(f[i],f[i].long*t);for(const u of [u0+c+.8,u1-c-.8])stack(u,19.3,13.6,16.3)}
  story(['Chancellery House and Marshal’s House','Kanzleihaus und Marschallhaus'],['The house beside the palace was built in 1731 for the officials of the king and was the last work of Krieger here. Behind the church stands the house of the court marshal.','Das Haus neben dem Schloss entstand 1731 für die Beamten des Königs und war Kriegers letztes Werk hier. Hinter der Kirche steht das Haus des Hofmarschalls.'],()=>{house(33.6,58.6,8.2,[[0,2],[1,9],[3,9]]);house(80.8,107,8.2,[[1,9],[2,3],[3,9]])})
  story(['Palace church','Schlosskirche'],['Krieger built the church from 1724 to 1726. Its altar and pulpit were carved by Friedrich Ehbisch. A tower of wood under brown copper carries the bells.','Krieger baute die Kirche von 1724 bis 1726. Altar und Kanzel schnitzte Friedrich Ehbisch. Ein hölzerner Turm unter braunem Kupfer trägt die Glocken.'],()=>{
    const r=box(58.5,80.9,12,26.6),f=faces(r),tall={n:1,w:1.7,h:5.2,kind:'round',over:false,sill:false,rim:0,frame:[SASH,.12],bars:[4,9,SASH],deep:.35};k.using({ink:WHITE,kind:PLASTER},()=>k.solid(r,B,EV-.3,{openings:rows(f[3],[[1.3,[3.7,11.2,18.7],tall]]),under:false}));loose(STONE,PLAIN,()=>k.band(r,0,1e3,-.1,.32,EV-.35,EV))
    hipped(58.3,81.1,11.8,26.8,EV,15.6,7.3)
    // The front with pilasters under a pediment.
    const q=box(61.6,77.8,26.4,29.5),F=faces(q)[1],c=F.long/2;k.using({ink:WHITE,kind:PLASTER},()=>k.solid(q,B,EV-.3,{openings:[...rows(F,[[.6,[c-5.4,c+5.4],{...tall,h:5}],[4.7,[c],{...tall,h:1.9,w:1.6,bars:[4,4,SASH]}]]),[F.at(c),-1,'rect',1.9,3.9,.4,'door']],under:false}));for(const u of [.6,c-3,c+3,F.long-.6])m.pilaster(F,u,-1,EV-.6,{w:.95,out:.24,ink:'#d8d3c6'});loose('#d8d3c6',PLAIN,()=>{block(F,-.2,F.long+.2,EV-.62,EV-.3,.3);block(F,-.4,F.long+.4,EV-.3,EV,.55);for(const s of [-1,1])block(F,c+s*1.3-.25,c+s*1.3+.25,-1,3.1,.2);block(F,c-1.7,c+1.7,3.1,3.45,.3);for(const s of [-.4,F.long+.4])k.beam(n.at(F,s,EV+.1,.25),n.at(F,c,EV+3.5,.25),.65,.26)});loose(WHITE,PLASTER,()=>n.sheet(F,[[0,EV],[F.long,EV],[c,EV+3.3]],.1));m.oval(F,c,EV+1.25,.55,.7,{ink:'#d8d3c6'})
    tiles(()=>{const p=(u,y,o)=>n.at(F,u,y,o);k.quad(p(-.45,EV,.5),p(c,EV+3.5,.5),p(c,EV+3.5,-7),p(-.45,EV,-3));k.quad(p(c,EV+3.5,.5),p(F.long+.45,EV,.5),p(F.long+.45,EV,-3),p(c,EV+3.5,-7))})
    // Tower: a square with cut corners, open arches for the bells and an onion of copper.
    const [x,z]=L(69.7,19.3),BR='#7a5347',ring=(a,b)=>[[-a,-b],[-a,b],[-b,a],[b,a],[a,b],[a,-b],[b,-a],[-b,-a]].map(([u,v])=>L(69.7+u,19.3+v)),solid=(a,b,y,t,ink=BR)=>loose(ink,PLAIN,()=>k.solid(ring(a,b),y,t));solid(2.35,1.75,12.5,17.1);solid(2.6,1.95,17.1,17.4);loose('#8a6153',PLAIN,()=>{for(const g of ring(2.35,1.75).map((q,i,l)=>face(q,l[(i+1)%8])))if(g.long>2)for(let i=0;i<=6;i++)block(g,i*g.long/6-.04,i*g.long/6+.04,13,17.1,.06)})
    ring(2.2,1.6).map((q,i,l)=>face(q,l[(i+1)%8])).forEach(g=>{loose(BR,PLAIN,()=>{if(g.long<2)k.solid([g.at(0),g.at(g.long),g.at(g.long,-.45),g.at(0,-.45)],17.4,21.7);else{block(g,0,.5,17.4,21.7,0,-.45);block(g,g.long-.5,g.long,17.4,21.7,0,-.45);block(g,.5,g.long-.5,17.4,18.3,0,-.3);block(g,.5,g.long-.5,20.9,21.7,0,-.45);arch(g,g.long/2,18.3,20.1,1.05,.16,.1,10);for(const s of [-1,1])n.sheet(g,s<0?[[.5,20],[.72,20.55],[1.15,20.95],[.5,20.95]]:[[g.long-.5,20],[g.long-.5,20.95],[g.long-1.15,20.95],[g.long-.72,20.55]],-.05)}})});loose('#4a4034',PLAIN,()=>{k.cone(x,z,.75,.6,18.7,19,12);k.cone(x,z,.6,.35,19,19.9,12);k.cone(x,z,.35,.05,19.9,20.1,12);k.beam([x-1.6,20.2,z],[x+1.6,20.2,z],.2)});solid(2.5,1.8,21.7,21.95);solid(2.95,2.1,21.95,22.15,'#5f4037')
    n.turned(x,z,[[2.95,22.15],[2.3,22.6],[1.75,23.1],[1.7,23.4],[2.15,23.9],[2.25,24.5],[1.9,25.1],[1.1,25.55],[.35,25.85],[.18,26.6],[.1,27]],{n:12,ink:'#6d4a42',seams:12,turn:4});n.vane(x,z,26.9,3)
  })
  /* ---- Stables around the riding ground ---- */
  story(['Stables','Marstall'],['Together with church and houses the long stable encloses the old riding ground.','Zusammen mit Kirche und Häusern umschließt der lange Marstall die alte Reitbahn.'],()=>{
    const y=-2.3,W={ink:'#e6e3db',kind:PLASTER,roof:'#45484c'},sash={n:1,w:1.2,h:1.6,kind:'rect',over:false,sill:false,rim:0,frame:[SASH,.09],bars:[4,4,SASH],deep:.18},line=l=>[[y+1.2,even(2.5,l-2.5,Math.round(l/4.6)),sash]]
    const long=(a,b,deep,t=5.4,e=3.9,more={})=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]);n.house(a,b,deep,y-2,y+e,y+e+t,{...W,front:line(l),back:line(l),...more})}
    long([113.8,173.4],[105.6,58.8].map((v,i)=>i?v+.5:v),10.4,5.2,3.9);long([60.9,190.5],[124.2,186],13.6,5.6,3.9);long([121.9,145.4],[147.5,143.7],8.3,4.2,3.3)
  })
}

function grounds(k,ground,{m,n,p,story,L,N,S,cn}){
  const {loose,block,figure,vase,arch}=m,{person,tree}=p,{roll}=k,gravel='#b3a17e',O=[-5.7,41.7]
  /* ---- Court ---- */
  const inner=[[-14.2,85.7],[-34.8,109],[-32.2,140.6],[-9.3,160.6],[-2.6,163],[15.8,161],[22,158.6],[42.1,134.7],[40.2,103.7],[16.2,83.3]];loose('#a89f92',PAVING,()=>k.lid(inner,COURT+.05))
  loose('#93887c',PAVING,()=>{k.lid([L(-13,45.5),L(13,45.5),L(15,49),L(-15,49)],COURT+.07);const c=[[-2.9,159],[-1.8,171],[-14,173],[-12,205],[-3,310],[24,308],[32,204],[31,171],[16.5,170],[15.5,158]];k.lid(c,COURT+.09)})
  loose('#5c7540',LEAVES,()=>k.lid(arc(3.7,122.4,26.4,0,360,48),COURT+.14));loose('#9a9184',PLAIN,()=>k.band(arc(3.7,122.4,26.5,0,360,48),0,1e3,-.1,.15,COURT-.1,COURT+.2))
  story(['Statue in the court','Statue im Hof'],['The marble figure in the middle of the court stands in a square of granite posts and chains.','Die Marmorfigur in der Mitte des Hofes steht in einem Viereck aus Granitpfosten und Ketten.'],()=>{
    const [cx,cz]=[3.7,122.4],q=(a,b)=>[cx+a*.9975+b*.071,cz-a*.071+b*.9975],Y=COURT+.16;loose('#8d8980',PAVING,()=>k.lid([q(-5.5,-5.5),q(-5.5,5.5),q(5.5,5.5),q(5.5,-5.5)],Y+.04))
    const g={...S.frame(0),x:cx,z:cz};loose('#8b6458',PLAIN,()=>{k.box(g,2.6,2.6,Y,Y+.35);k.box(g,2.2,2.2,Y+.35,Y+1);k.box(g,1.75,1.75,Y+1,Y+2.9)});loose('#6e6a63',PLAIN,()=>{k.box(g,2.1,2.1,Y+2.9,Y+3.15);k.box(g,1.95,1.95,Y+1,Y+1.15)});loose('#e9e5da',PLAIN,()=>{for(let i=0;i<9;i++){const t=roll()*6.3,r=roll()*.6;k.cone(cx+Math.cos(t)*r,cz+Math.sin(t)*r,.38,.18,Y+3.1,Y+3.5+roll()*.3,6)}});figure(cx,Y+3.4,cz,2.9,{ink:'#ece8de',turn:184,n:12})
    const posts=[];for(let i=0;i<4;i++)for(let j=0;j<3;j++){const [a,b]=[[-5,-5],[-5,5],[5,5],[5,-5]][i],[c,d]=[[-5,5],[5,5],[5,-5],[-5,-5]][i];posts.push(q(a+(c-a)*j/3,b+(d-b)*j/3))}loose('#a8a59b',PLAIN,()=>{for(const [x,z] of posts){k.cone(x,z,.33,.27,Y,Y+1.25,8);k.cone(x,z,.27,.05,Y+1.25,Y+1.42,8)}});loose('#4b443d',IRON,()=>posts.forEach((a,i)=>{const b=posts[(i+1)%12];for(let j=0;j<6;j++){const s=t=>[a[0]+(b[0]-a[0])*t,Y+1.25-Math.sin(t*Math.PI)*.45,a[1]+(b[1]-a[1])*t];k.beam(s(j/6),s((j+1)/6),.06)}}))
  })
  const box=(x,z,y)=>{loose('#a3352c',WOOD,()=>{k.box({...S.frame(0),x,z},1.05,1.05,y,y+2.3);const s=S.frame(0),r=.62,c=[[-r,-r],[-r,r],[r,r],[r,-r]].map(([a,b])=>[x+a,y+2.35,z+b]);for(let i=0;i<4;i++)k.polygon([c[i],c[(i+1)%4],[x,y+3.1,z]])});loose('#eeeae0',PLAIN,()=>{k.box({...S.frame(0),x,z},1.12,1.12,y+2.05,y+2.13);k.cone(x,z,.09,.03,y+3.05,y+3.35,6)})}
  for(const u of [-6.6,8.2]){const q=L(u,49.5);box(...q,COURT+.08)}for(const u of [-24.6,20.5]){const q=L(u,-2);box(...q,0)}
  // Bearskins of the guard.
  const guard=(x,z,t,y)=>{person(x,z,t,{coat:'#27304a',y});loose('#17171a',PLAIN,()=>k.cone(x,z,.17,.13,y+1.62,y+1.98,8))};{const [a,b]=L(-6.6,51),[c,d]=L(-22.8,-2.6);guard(a,b,180,COURT+.1);guard(c,d,0,.05)}
  /* ---- Garden: the half circle, seven ways and lawns ---- */
  const path=(pts,w,y=.05,ink=gravel)=>loose(ink,PAVING,()=>{for(let i=0;i<pts.length-1;i++){const f=face(pts[i],pts[i+1]),c=Math.max(1,Math.round(f.long/6));for(let j=0;j<c;j++){const a=f.long*j/c,b=f.long*(j+1)/c,g=(u,o)=>{const [x,z]=f.at(u,o);return [x,Math.max(0,ground(x,z))+y,z]};k.quad(g(a,w/2),g(b,w/2),g(b,-w/2),g(a,-w/2))}}})
  const circle=(r,a,b,c)=>arc(...O,r,a,b,c);loose(gravel,PAVING,()=>k.lid([...arc(-3.2,40.7,40,-88,82,24),L(33,9),L(32,-1),L(-32,-1)],.05));path(circle(116,-65,86,40),6,.07);path([L(29,-3),L(120,-3)],5,.06);path([L(-32,-3),L(-120,-3)],4,.06)
  path([L(33,31.6),L(106,31.6)],7.5,.07,'#a89f92');const rays=[[[-40,24],[-109,-14]],[[-23,12],[-62,-57]],[[-5,2],[-11,-76]],[[14,8],[46,-66]],[[33,19],[90,-22]]];for(const r of rays)path(r,3.2,.08)
  loose('#5a7038',LEAVES,()=>{// Low scrolls of box and the edges of the lawns.
    for(const s of [-1,1]){for(const [cx,cz] of [[-11+s*17.5,-62],[-9+s*37,-55]]){let q=null;for(let i=0;i<=26;i++){const t=i/26*11*s+1.5,r=7-i*.21,a=[cx+Math.cos(t)*r,.22,cz+Math.sin(t)*r*.92];if(q)k.beam(q,a,.55,.5);q=a}}}
    for(const [cx,cz] of [[-61,-11.5],[49.5,-19]])for(let i=0;i<20;i++){const a=i/20*6.2832,b=(i+1)/20*6.2832;k.beam([cx+Math.cos(a)*6.8,.25,cz+Math.sin(a)*6.8],[cx+Math.cos(b)*6.8,.25,cz+Math.sin(b)*6.8],.5,.55)}
  });loose('#a5553f',LEAVES,()=>{for(const [cx,cz] of [[-19.3,-2.4],[8.7,-4.2]])for(let i=0;i<30;i++){const a=roll()*6.3,r=Math.sqrt(roll());k.cone(cx+Math.cos(a)*r*2.7,cz+Math.sin(a)*r*4,.35,.1,.05,.45,5)}})
  loose('#3f5530',LEAVES,()=>{for(const u of [3.7,22.1,36,54.6]){const [x,z]=N.at(u,2.6);k.cone(x,z,1.25,1.1,.05,1.2,12);k.cone(x,z,1.1,.65,1.2,2.5,12);k.cone(x,z,.65,.1,2.5,3.2,12)}})
  const sculpt=(x,z,h=2,own={})=>{loose('#a59a86',PLAIN,()=>{k.box({...N.frame(0),x,z},.95,.95,-.1,.3);k.box({...N.frame(0),x,z},.75,.75,.3,1.35);k.box({...N.frame(0),x,z},.95,.95,1.35,1.5)});own.pot?vase(x,1.5,z,1.3,{ink:'#cfc8b8'}):figure(x,1.5,z,h,{ink:'#d5cfc0',turn:roll()*360,arm:roll()<.4})}
  for(const [u,o,q] of [[-.5,8.5],[2.6,9,1],[56.5,9,1],[59,8.5],[19.5,13],[39,13]])sculpt(...N.at(u,o),2,{pot:q});for(const [x,z] of [[-61.5,-50.5],[-10.5,-67.8],[43.8,-58],[87,-21.2],[-61,-11.5],[49.5,-19],[-97.5,-7],[-27,-111],[1,-113]])sculpt(x,z,2.2)
  /* ---- Parterre beside the palace, the eight-sided pond ---- */
  const wall=(pts,h,ink='#e3dfd4',y=-1)=>loose(ink,PLASTER,()=>{for(let i=0;i<pts.length-1;i++){const f=face(pts[i],pts[i+1]),g=Math.max(ground(...pts[i]),ground(...pts[i+1]));block(f,0,f.long,y-2,g+h,.2,-.2);block(f,0,f.long,g+h,g+h+.12,.3,-.3)}})
  wall([[-70.8,56.5],[-69,85],[-66.8,108],[-45.5,106.3]],1.6);wall([[-103,111.5],[-66.8,108]],2)
  loose(gravel,PAVING,()=>k.lid([[-70,56],[-42,54],[-40.5,97],[-66.5,99]],ground(-55,75)+.35));loose('#6f8a44',LEAVES,()=>{const y=ground(-55,75)+.42;for(const [a,b] of [[57.5,67.5],[73.5,92.5]])k.lid([[-64.5+(a-57)*.06,a+.8],[-43.5+(a-57)*.06,a-.8],[-42.5+(b-57)*.06,b-1],[-63.5+(b-57)*.06,b+.8]],y)})
  loose('#4c6334',LEAVES,()=>{const y=ground(-55,75)+.6;for(const [cx,cz] of [[-60,63],[-47.5,62],[-60.5,75],[-44.5,73.5],[-59.5,90.5],[-43.8,89.5]]){let q=null;for(let i=0;i<=14;i++){const t=i*.62,r=2.6-i*.14,a=[cx+Math.cos(t)*r,y,cz+Math.sin(t)*r];if(q)k.beam(q,a,.4,.45);q=a}}});loose('#b0443c',LEAVES,()=>{const y=ground(-55,75)+.45;for(const [cx,cz] of [[-61,77.5],[-45,76.3],[-60.3,88],[-44.4,87]])for(let i=0;i<14;i++)k.cone(cx+roll()*3-1.5,cz+roll()*2-1,.3,.1,y,y+.4,5)})
  k.water(octagon.map(([x,z])=>[x+(x+97)*.03,z+(z-87)*.03]),-1.5);k.using({ink:'#a39b8d',kind:ASHLAR,loose:true},()=>{k.band(octagon,0,1e3,-.1,.7,-2.8,ground(-97,87)+.3);k.band(plate,0,1e3,-.6,0,-2.8,ground(-97,87)+.1)});loose('#6f8a44',LEAVES,()=>k.lid(plate,ground(-97,87)+.12));loose('#4c6334',LEAVES,()=>{for(let i=0;i<8;i++){const t=i/8*6.2832,y=ground(-97,87)+.35;k.beam([-97.2+Math.cos(t)*2,y,86.6+Math.sin(t)*2],[-97.2+Math.cos(t)*8.6,y,86.6+Math.sin(t)*8.6],.5,.6)}});sculpt(-97.2,86.6,2)
  k.water(mere.map(([x,z])=>[x+(x+73)*.05,z+(z+111)*.05]),-.9)
  // Glass house against the wing.
  {const a=[-65.5,107.6],b=[-46.6,106],f=face(a,b),y=ground(-56,104),q=(u,h,o)=>n.at(f,u,y+h,o);loose('#6f9690',GLASS,()=>{k.quad(q(0,2.2,0),q(f.long,2.2,0),q(f.long,4,-3.2),q(0,4,-3.2));k.quad(q(f.long,2.2,-6.4),q(0,2.2,-6.4),q(0,4,-3.2),q(f.long,4,-3.2));n.sheet(f,[[0,y],[f.long,y],[f.long,y+2.2],[0,y+2.2]],0);k.quad(q(f.long,0,-6.4),q(0,0,-6.4),q(0,2.2,-6.4),q(f.long,2.2,-6.4))});loose('#e8ebe6',PLAIN,()=>{for(let i=0;i<=15;i++){const u=f.long*i/15;k.beam(q(u,0,0),q(u,2.2,0),.07);k.beam(q(u,2.2,0),q(u,4,-3.2),.07);k.beam(q(u,2.2,-6.4),q(u,4,-3.2),.07)}k.beam(q(0,4.03,-3.2),q(f.long,4.03,-3.2),.12)})}
  /* ---- Houses along the street, all with red tiles ---- */
  const homes=[[[-20.9,198],[-9.7,197.2],11.4],[[-39.1,199.3],[-27.7,198.4],11.4],[[28.2,194.1],[39.6,193.2],11.4],[[46.3,192.7],[57.7,191.8],11.4],[[31.6,226.9],[60.1,224.5],11.8],[[-36.1,232.1],[-7.3,230.4],11.7],[[33.4,258.8],[44.8,258],11.4],[[-16,263.4],[-4.6,262.6],11.4],[[34.8,284],[44.8,283.3],12.2],[[-22.5,288.8],[-3.5,287.4],10],[[-42.8,292.2],[-32,291.2],27],[[-103.7,242.7],[-93.3,241.9],18.6]]
  const sash={n:1,w:1.1,h:1.5,kind:'rect',over:false,sill:false,rim:0,frame:[SASH,.09],bars:[3,4,SASH],deep:.16}
  story(['Houses at the street','Häuser an der Schlossstraße'],['White houses with red roofs for the servants of the court line the street to the palace.','Weiße Häuser mit roten Dächern für die Bediensteten des Hofes säumen die Straße zum Schloss.'],()=>{
    for(const [a,b,deep] of homes){const y=ground((a[0]+b[0])/2,a[1]-deep/2),l=Math.hypot(b[0]-a[0],b[1]-a[1]),c=Math.max(3,Math.round(l/3.2)),w=Array.from({length:c},(_,i)=>l*(i+.5)/c);n.house(a,b,deep,y-2,y+3.3,y+3.3+Math.min(deep,l)*.46,{ink:'#ebe8df',kind:PLASTER,roof:RED,hip:Math.min(deep,l)*.42,front:[[y+1,w,sash]],back:[[y+1,w,sash]]});const [x,z]=[(a[0]+b[0])/2-deep*.035,(a[1]+b[1])/2-deep/2];k.using({ink:'#eeece6',kind:PLASTER},()=>k.box({...S.frame(0),x,z},1.1,.9,y+5.5,y+3.3+Math.min(deep,l)*.46+1.6))}
    const y=ground(-105,157);n.house([-96.4,203.2],[-103.4,111.3],10.3,y-2,y+3.6,y+9,{ink:'#ebe8df',kind:PLASTER,roof:RED,front:[[y+1.1,Array.from({length:22},(_,i)=>2+i*4.1),sash]],back:[[y+1.1,Array.from({length:22},(_,i)=>2+i*4.1),sash]]})
  })
  for(let i=0;i<11;i++)for(const [u,s] of [[-14,-1],[-8.5,-1],[22.5,1],[28,1]]){const [x,z]=L(u+7*(i>30),141+i*10+(Math.abs(u)>20||u<-10?5:0));if(z>176&&z<300)tree(x,z,{h:5.5,kind:'round',ink:'#50693a'})}
  /* ---- Avenues and woods of the park ---- */
  const greens=['#475f2f','#506a35','#415828','#5c7539'],leafy=()=>greens[Math.floor(roll()*4)],off=(x,z)=>rays.some(([a,b],i)=>{const f=face(a,b),e=[x-b[0],z-b[1]],t=e[0]*f.d[0]+e[1]*f.d[1],s=Math.abs(e[0]*f.n[0]+e[1]*f.n[1]);return t>-5&&s<(i===2?21:8)})
  rays.forEach(([a,b],i)=>{const f=face(a,b),far=f.long;for(let t=8;t<230;t+=7)for(const o of i===2?[-19,-12,12,19]:[-7,7]){const [x,z]=f.at(far+t,o);if(!within(mere,x,z))tree(x,z,{h:i===2?11:13,kind:'crown',ink:i===2?'#5a7538':'#4d6a30'})}path([b,f.at(far+230)],i===2?5:4,.06)})
  for(let i=0;i<20;i++){const a=i/20*6.2832;tree(-112.6+Math.cos(a)*25,-62.6+Math.sin(a)*25,{h:13,kind:'crown',ink:'#475f2f'})}
  k.using({ink:'#4c6334',kind:LEAVES,loose:true},()=>{const h=[[58,75],[60,100],[68,118],[70,165]];for(let i=0;i<3;i++){const [a,b]=[h[i],h[i+1]],y=(ground(...a)+ground(...b))/2;k.beam([a[0],y+3.4,a[1]],[b[0],y+3.4,b[1]],3.6,3.4)}})
  for(let i=0;i<1900;i++){const a=roll()*6.2832,d=126+roll()**.75*330,x=O[0]+Math.cos(a)*d,z=O[1]+Math.sin(a)*d;const street=z>150&&x>-115&&x<165&&z<330,yard=z>38&&x>-125&&x<165&&z<=150;if(street||yard||z>150&&roll()<.75||off(x,z)||within(mere.map(([q,r])=>[q+(q+73)*.2,r+(r+111)*.2]),x,z)||Math.hypot(x+112.6,z+62.6)<31)continue;tree(x,z,{h:12+roll()*8,kind:'crown',ink:leafy()})}
  for(const [x,z,h] of [[-58,38,9],[-66,43,10],[-50,42,8],[-78,40,11],[-90,46,12],[74,95,9],[76,120,10],[-58,125,11],[-64,142,12],[-54,160,9],[-75,130,10],[62,205,8],[-50,212,9],[70,240,11],[-60,255,12],[150,120,13],[165,95,14],[160,70,14]])tree(x,z,{h,ink:leafy()})
  const coats=['#7d2f2a','#39506b','#5a6a4a','#8a7a66','#40404a','#a88a3e'];for(const [x,z,t] of [[2,150,10],[4,152,190],[9,146,60],[-15,112,120],[26,130,250],[8,178,0],[6,180,20],[-2,200,40],[14,215,180]])person(x,z,t,{coat:coats[Math.floor(roll()*6)],y:Math.max(ground(x,z),COURT+.08)});for(const [x,z,t] of [[-3,20,0],[-1.5,21,30],[-30,8,90],[20,5,240],[-9,-40,10],[60,-30,200]])person(x,z,t,{coat:coats[Math.floor(roll()*6)],y:.06})
}

export const castle={
  id:'fredensborg',name:['Fredensborg Palace','Schloss Fredensborg'],place:['Denmark','Dänemark'],spot:[12.3957,55.9831],zero:39.5,dem:'fredensborg',usual:2025,seed:29,reach:260,
  soil:{uGrass:'#6b8a40',uDry:'#7f8f4a',uSoil:'#837a62',uRock:'#7f7a62',uTree:'#435a2c'},sun:[200,42],air:['#86acd2','#dbe4e6'],haze:.00014,
  stages:[[2025,['Today','Heute'],['The palace with court, church and the inner garden.','Das Schloss mit Hof, Kirche und dem inneren Garten.']]],
  home:[[3,2,88],172,24,190],cover:[[1,8,66],186,11,100],mini:{view:[[0,2,82],155,30,170],foot:-3},
  sights:[
    [['Front to the court','Hofseite'],[.5,8,70],184,5,82],[['Garden front','Gartenseite'],[-2.7,9,44],4,5,84],[['Dome and chimneys','Kuppel und Schornsteine'],[-1,20,58],150,16,44],[['Clock and terrace','Uhr und Terrasse'],[1,7,78],188,5,38],
    [['Court from above','Hof von oben'],[3,-1,118],20,42,110],[['Church and Chancellery House','Kirche und Kanzleihaus'],[62,7,62],165,18,86],[['Avenues of the park','Alleen des Parks'],[-6,0,-30],176,24,190],[['Pond and flower garden','Teich und Blumengarten'],[-74,0,82],235,28,80]
  ],
  cuts:[],
  story:[
    ['Frederik IV began this country house shortly before the Great Northern War ended in 1720; its name, castle of peace, probably recalls that. His model was the small palace of Marly near Versailles, which he had seen in 1693. Johan Cornelius Krieger laid out house and garden in one great circle.','Friedrich IV. begann dieses Lustschloss kurz vor dem Ende des Großen Nordischen Krieges 1720; der Name Friedensburg erinnert wohl daran. Vorbild war das kleine Schloss Marly bei Versailles, das er 1693 gesehen hatte. Johan Cornelius Krieger legte Haus und Garten in einem großen Kreis an.'],
    ['In the 1750s the four pavilions almost doubled the house. From 1772 to 1784 Harsdorff raised the wings of the court and gave the entrance its look of today. Juliane Marie lived here until she died in 1796. The royal family still uses the palace.','In den 1750er Jahren verdoppelten die vier Pavillons das Haus beinahe. Von 1772 bis 1784 erhöhte Harsdorff die Hofflügel und gab der Eingangsseite ihr heutiges Aussehen. Juliane Marie wohnte hier bis zu ihrem Tod 1796. Die königliche Familie nutzt das Schloss noch heute.']
  ],
  themes:[],
  sources:[['lex.dk: Fredensborg Slot','https://lex.dk/Fredensborg_Slot'],['OpenStreetMap','https://www.openstreetmap.org/copyright']],
  about:['Outlines and garden paths follow OpenStreetMap; heights were read by scale from straight views of the court front and the garden front, roofs from photographs from the air. Expected error of the heights: about one metre. The west link, the outer sides of the wings, the stables and the houses at the street are known only from afar, so their windows are evenly spaced. Inside there are no rooms.','Umrisse und Gartenwege folgen OpenStreetMap; die Höhen sind im Maßstab aus geraden Ansichten der Hof- und der Gartenseite abgelesen, die Dächer nach Luftbildern gezeichnet. Erwarteter Fehler der Höhen: rund ein Meter. Der westliche Verbindungsbau, die Außenseiten der Hofflügel, der Marstall und die Häuser an der Straße sind nur aus der Ferne bekannt, ihre Fenster stehen darum in gleichen Abständen. Innen gibt es keine Räume.'],
  land,build
}
