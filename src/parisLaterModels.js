import {box,column,cornice,dome,drum,extrude,frame,pediment,put,back,side,skirt,ARCADE,COLUMNS,FRENCH,LATTICE,PLAIN,STATUES,WINDOWS} from './cityModel.js'
import {domeOn} from './europeanModels.js'
import {parisian} from './parisModels.js'
import {inCity} from './castles/inCity.js'
import {tower} from './castles/eiffeltower.js'
import {palace} from './castles/louvre.js'
import {basilica,forecourt} from './castles/sacrecoeur.js'
import {montmartre} from './castles/montmartre.js'
import {cathedral} from './castles/notredameChurch.js'

// The great buildings of Paris since 1789, for src/parisLater3d.js: simple bodies on the outline of the plan. Heights come from the
// survey of today or from the owners of the buildings, the parts between are estimated. The Eiffel Tower, the Louvre, Notre-Dame and Sacré-Cœur are those of the castles.
const STONE='limestone',GLASS=[.47,.56,.6],STEEL=[.62,.65,.66],DARK=[.3,.27,.25],WHITE=[.86,.86,.84]
const spot=(f,a,b)=>{const [x,,z]=put(f,a,b,0);return [x,z]},grow=(f,s)=>[-f.l/2-s,f.l/2+s,-f.w/2-s,f.w/2+s]
// A round roof of glass or zinc along a, between two gables.
function vault(m,f,a0,a1,b0,b1,y,rise,ink,ends=GLASS){
  const n=10,c=(b0+b1)/2,r=(b1-b0)/2,q=i=>[c-Math.cos(i/n*Math.PI)*r,y+Math.sin(i/n*Math.PI)*rise]
  for(let i=0;i<n;i++){const [b,u]=q(i),[d,v]=q(i+1);m.quad(put(f,a0,b,u),put(f,a0,d,v),put(f,a1,d,v),put(f,a1,b,u),ink,SLATS,Math.round((a1-a0)/6),1);for(const a of [a0,a1])m.quad(put(f,a,b,y),put(f,a,d,y),put(f,a,d,v),put(f,a,b,u),ends)}
}
const SLATS=LATTICE
const big=parts=>parts.reduce((a,b)=>{const f=frame(a.ring),g=frame(b.ring);return g.l*g.w>f.l*f.w?b:a})
const tall=(m,part,y,h,ink,roof,kind=WINDOWS,bay=3.4,storey=3.5)=>extrude(m,part,y-skirt,y+h,ink,roof,kind,bay,storey,y)
export const laterParis={
  ...parisian,
  // Drawn as in the gallery of castles. The Louvre comes without its small ornaments; the pyramid is whole.
  eiffel:inCity(k=>tower(k,{light:true})),louvre:inCity(palace,s=>s.loose!==true||s.span[0]===1989),notredame:inCity(k=>cathedral(k,{fine:false})),sacrecoeur:inCity(k=>{basilica(k,{small:true});forecourt(k);montmartre(k)}),
  // Outlines with a roof of their own; more.at: a turret over the front stands there.
  palais:(m,parts,h,y,o)=>{parisian.palace(m,parts,o.ridge||h,y,{...o,ridge:o.ridge});if(o.centre){const {x,z}={x:o.centre[0],z:o.centre[1]};drum(m,x,z,3.2,3,y+18,y+h-13,STONE,8,ARCADE,8,1);drum(m,x,z,3.4,1.6,y+h-13,y+h-8,'slate',8);drum(m,x,z,1.5,1.5,y+h-8,y+h-5,STONE,8);drum(m,x,z,1.7,0,y+h-5,y+h,'slate',8)}},
  triumph:(m,parts,h,y)=>{
    const f=frame(parts[0].ring),a=f.l/2,b=f.w/2,q=y+29.2
    // Four piers, a great arch along the avenue and a smaller one across.
    for(const s of [-1,1])for(const t of [-1,1])box(m,f,s>0?7.3:-a,s>0?a:-7.3,t>0?4.2:-b,t>0?b:-4.2,y-skirt,y+18.7,STONE)
    for(const s of [-1,1])box(m,f,s>0?7.3:-a,s>0?a:-7.3,-b,b,y+18.7,q,STONE);box(m,f,-a,a,-b,b,q,y+36,STONE)
    const bow=(g,half,from,low,depth)=>{for(let i=0;i<12;i++){const u=t=>-Math.cos(t/12*Math.PI)*half,v=t=>low+Math.sin(t/12*Math.PI)*half,p=(t,d,e)=>put(g,u(t),d,e);for(const s of [1,-1]){const d=s*depth,w=[p(i,d,v(i)),p(i+1,d,v(i+1)),p(i+1,d,from),p(i,d,from)];m.quad(...(s>0?w:w.reverse()),STONE)}m.quad(p(i,depth,v(i)),p(i,-depth,v(i)),p(i+1,-depth,v(i+1)),p(i+1,depth,v(i+1)),STONE)}}
    bow(f,7.3,q,y+21.9,b)
    cornice(m,f,-a,a,-b,b,y+36,1.1,1.3,STONE);box(m,f,-a,a,-b,b,y+37.3,y+48.6,STONE,'lead');cornice(m,f,-a,a,-b,b,y+48.4,.7,1.2,STONE)
    for(const g of [f,back(f)]){for(const s of [-1,1]){const c=s*(a+7.3)/2;box(m,g,c-3,c+3,b,b+1.8,y+3,y+7,STONE);m.quad(put(g,c-3.4,b+1.4,y+7),put(g,c+3.4,b+1.4,y+7),put(g,c+2.6,b+.7,y+18),put(g,c-2.6,b+.7,y+18),STONE,STATUES,2,1)}box(m,g,-a,a,b,b+.2,y+33.4,y+35.6,'relief',null,STATUES,1.6,2.2)}
  },
  // Stage house, the low dome over the hall, and the front with its loggia and two gilded groups.
  opera:(m,parts,h,y,o)=>{
    parisian.palace(m,parts,30,y,{...o,ridge:30});const f0=frame(big(parts).ring),f=f0.uz<0?back(f0):f0,p=f.l>f.w?f:side(f),g=p.uz<0?back(p):p
    box(m,g,-46,-16,-19,19,y+18,y+40,STONE,null,FRENCH,5,7,y);pediment(m,g,-46,-16,-19.6,19.6,y+40,11,'copper',STONE);drum(m,...spot(g,4,0),17,17,y+22,y+33,STONE,28,ARCADE,16,1);dome(m,...spot(g,4,0),17.4,y+33,11,'copper',28);drum(m,...spot(g,4,0),2.6,1.4,y+43.6,y+48,'gilt',10)
    const e=g.l/2;box(m,g,e-16,e-1,-34,34,y-skirt,y+27,STONE,'lead',ARCADE,8.4,9,y);for(let i=0;i<8;i++)for(const s of [-.8,.8])column(m,...spot(g,e-.2,(i-3.5)*8.4+s),.55,y+10,y+20,STONE,8);cornice(m,g,e-17,e,-34,34,y+20.4,.9,1.2,STONE);for(const s of [-1,1]){drum(m,...spot(g,e-6,s*29),2.6,.5,y+27,y+33,'gilt',7)}
  },
  // Long halls under round roofs of glass, a dome where they cross.
  nave:(m,parts,h,y)=>{
    const part=big(parts),f=frame(part.ring);extrude(m,part,y-skirt,y+17,STONE,'lead',COLUMNS,5,16,y);const w=Math.min(26,f.w*.3)
    vault(m,f,-f.l*.46,f.l*.46,-w,w,y+16,20,GLASS);const g=side(f);vault(m,g,-f.w*.34,f.w*.4,-w,w,y+16,20,GLASS);const [x,z]=spot(f,0,0);drum(m,x,z,w*1.05,w*.98,y+26,y+32,STEEL,28,LATTICE,20,1);dome(m,x,z,w*.98,y+32,h-34,GLASS,28);drum(m,x,z,1.4,.2,y+h-3,y+h+6,STEEL,6)
  },
  station:(m,parts,h,y,o)=>{
    for(const part of parts){
      const f=frame(part.ring);extrude(m,part,y-skirt,y+12,STONE,'lead',ARCADE,6,11,y)
      const n=Math.max(1,Math.round(f.w/38)),d=f.w/n;for(let i=0;i<n;i++)vault(m,f,-f.l*.44,f.l*.47,-f.w/2+d*i+2,-f.w/2+d*(i+1)-2,y+12,Math.min(h-13,d*.42),STEEL)
      if(part===parts[0])box(m,f,f.l/2-9,f.l/2-.4,-f.w*.46,f.w*.46,y-skirt,y+h*.8,STONE,'slate',ARCADE,7,9,y)
    }
    // The clock tower of the Gare de Lyon.
    if(o.centre){const [x,z]=o.centre,f={x,z,ux:.8,uz:.6};box(m,f,-4,4,-4,4,y-skirt,y+46,STONE,null,FRENCH,4,9,y);cornice(m,f,-4,4,-4,4,y+45,.8,1.4,STONE);drum(m,x,z,4.4,1.6,y+47,y+58,'lead',8);drum(m,x,z,1.4,0,y+58,y+64,'lead',8);for(const s of [f,side(f),back(f),side(back(f))])m.quad(put(s,-3,4.1,y+36),put(s,3,4.1,y+36),put(s,3,4.1,y+42),put(s,-3,4.1,y+42),WHITE)}
  },
  // The two curved wings of 1937, with their pavilions beside the open terrace.
  terrace:(m,parts,h,y)=>{for(const part of parts){tall(m,part,y,h,'limestone','lead',COLUMNS,5.4,h*1.02)}},
  // The palace of 1878: a round hall between two slender towers, and wings bent towards the river.
  trocadero:(m,parts,h,y)=>{
    // Along the palace, with the river on the positive side.
    const f={...frame(parts[0].ring),ux:.7009,uz:-.7133},[x,z]=spot(f,0,0)
    drum(m,x,z,29,29,y-skirt,y+22,STONE,30,ARCADE,20,2);drum(m,x,z,25,25,y+22,y+31,STONE,30,ARCADE,20,1);drum(m,x,z,26,7,y+31,y+44,'slate',30);drum(m,x,z,6,0,y+44,y+50,'slate',12)
    for(const s of [-1,1]){const t={...f,x:spot(f,s*33,6)[0],z:spot(f,s*33,6)[1]};box(m,t,-5,5,-5,5,y-skirt,y+58,'brickwork',null,WINDOWS,5,9,y);cornice(m,t,-5,5,-5,5,y+57,.9,1.6,STONE);box(m,t,-4.4,4.4,-4.4,4.4,y+58.6,y+67,STONE,null,ARCADE,4.4,8);dome(m,t.x,t.z,4.6,y+67,6,'gilt',12);drum(m,t.x,t.z,.6,0,y+73,y+h,'gilt',6)
      let last;for(let i=0;i<=11;i++){const a=i/11*1.25,u=s*(28+Math.sin(a)*150),v=(1-Math.cos(a))*150,q=spot(f,u,v);if(last){const ux=q[0]-last[0],uz=q[1]-last[1],l=Math.hypot(ux,uz),w={x:(q[0]+last[0])/2,z:(q[1]+last[1])/2,ux:ux/l,uz:uz/l};box(m,w,-l/2-.6,l/2+.6,-7,7,y-skirt,y+13,STONE,'slate',ARCADE,4,12,y)}last=q}
    }
  },
  // Pipes outside, floors without pillars: a cage of white steel with the stair in its glass tube towards the square.
  pompidou:(m,parts,h,y)=>{
    const f0=frame(big(parts).ring),f=f0.l>=f0.w?f0:side(f0),g=f.ux*.33+f.uz*.94>0?back(f):f,[a,b]=[g.l/2,g.w/2]
    box(m,g,-a+2,a-2,-b+4,b-4,y-skirt,y+h-1,GLASS,STEEL,WINDOWS,6.4,7,y);const bar=(u,v,q0,q1,r,ink)=>drum(m,...spot(g,u,v),r,r,y+q0,y+q1,ink,6)
    for(const s of [-1,1]){for(let i=0;i<=13;i++)bar(-a+2+i*(2*a-4)/13,s*(b-1.4),0,h,.42,WHITE);for(let k=1;k<=6;k++)box(m,g,-a+1,a-1,s*(b-1.4)-.3,s*(b-1.4)+.3,y+k*7-.35,y+k*7+.35,WHITE)}
    const inks=[[.16,.36,.62],[.2,.5,.34],[.78,.6,.16],[.7,.2,.16]];for(let i=0;i<26;i++)bar(-a+5+i*(2*a-10)/25,b+.4,2,h+(i%4?0:3),i%3?.6:1,inks[i%7<3?0:i%4])
    // The escalator climbs along the front in five steps.
    for(let k=0;k<5;k++){const u0=-a+8+k*(2*a-20)/5,u1=u0+(2*a-20)/5,q0=y+3+k*7,q1=q0+7;m.quad(put(g,u0,-b-1.6,q0),put(g,u1,-b-1.6,q1),put(g,u1,-b-1.6,q1+3),put(g,u0,-b-1.6,q0+3),[.75,.3,.26]);m.quad(put(g,u0,-b-1.6,q0+3),put(g,u1,-b-1.6,q1+3),put(g,u1,-b+1,q1+3),put(g,u0,-b+1,q0+3),GLASS)}
  },
  glass:(m,parts,h,y)=>{for(const part of parts)tall(m,part,y,h,h>100?DARK:GLASS,h>100?DARK:STEEL,WINDOWS,2.6,3.6)},
  // Four towers like open books around a sunken garden.
  library:(m,parts,h,y)=>{
    const f0=frame(parts[0].ring),f=f0.l>=f0.w?f0:side(f0),[a,b]=[f.l/2,f.w/2];box(m,f,-a,a,-b,b,y-skirt,y+7,[.6,.5,.38],[.62,.52,.4])
    m.quad(put(f,-a*.55,b*.45,y+7.2),put(f,a*.55,b*.45,y+7.2),put(f,a*.55,-b*.45,y+7.2),put(f,-a*.55,-b*.45,y+7.2),'green')
    for(const s of [-1,1])for(const t of [-1,1]){const u=[s*(a-3),s*(a-47)],v=[t*(b-3),t*(b-47)];box(m,f,Math.min(...u),Math.max(...u),Math.min(v[0],v[0]-t*15),Math.max(v[0],v[0]-t*15),y+7,y+h,GLASS,STEEL,WINDOWS,3.6,3.9);box(m,f,Math.min(u[0],u[0]-s*15),Math.max(u[0],u[0]-s*15),Math.min(...v),Math.max(...v),y+7,y+h,GLASS,STEEL,WINDOWS,3.6,3.9)}
  },
  // The market halls of iron and glass: two groups of pavilions with raised lanterns.
  halles:(m,parts,h,y)=>{
    const f0=frame(parts[0].ring),f=f0.l>=f0.w?f0:side(f0),n=Math.max(4,Math.round(f.l/50)),d=f.l/n
    for(let i=0;i<n;i++)for(const s of [-1,1]){const c=-f.l/2+d*(i+.5),e=s*f.w/4,r=(k,q)=>[c-d*k,c+d*k,e-f.w/2*k,e+f.w/2*k];box(m,f,...r(.44),y-4,y+7,'brickwork',null,WINDOWS,4,7,y);const [x,z]=spot(f,c,e);const up=(k0,k1,q0,q1)=>{const A=r(k0),B=r(k1),p=(R,i)=>[[R[0],R[2]],[R[1],R[2]],[R[1],R[3]],[R[0],R[3]]][i%4];for(let i=0;i<4;i++)m.quad(put(f,...p(A,i+1),q0),put(f,...p(A,i),q0),put(f,...p(B,i),q1),put(f,...p(B,i+1),q1),STEEL)};up(.46,.24,y+7,y+12);box(m,f,...r(.23),y+11,y+14.4,GLASS,null,WINDOWS,3,3);up(.26,.02,y+14.4,y+h);void x;void z}
  }
}
