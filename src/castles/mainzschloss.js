import {inValley} from './valley.js'
import town from './towns/mainzschloss.js'
import {pave} from './survey.js'
import {carpenter,F,front,spot} from './timber.js'
import {arc,GLASS,IRON,LEAVES,PAVING,PLAIN,PLASTER,SLATE} from './kit.js'

// The Electoral Palace in Mainz in its own axes: p runs east towards the Rhine, q south along the river, in metres from the corner where both wings meet.
// Plan and heights come from the official survey, the fronts are drawn by hand after photographs.
const RED='#c88a7e',TRIM='#b8776b',DEEP='#a96c61',PLINTH='#d3aa9c',ROOF='#6d7074',CAP='#4d5054',PANE='#eae6e0',MARBLE='#7f8684',PALE='#c9c5bc',METAL='#33363a',GOLD='#c79a43'
const X=19.3,Z=-25.8,S=.572,A=Math.sqrt(1-S*S),at=(p,q)=>[X+p*A+q*S,Z-p*S+q*A],back=(x,z)=>[(x-X)*A-(z-Z)*S,(x-X)*S+(z-Z)*A]
const G=(a,b)=>F(at(...a),at(...b)),line=(a,b,n)=>Array.from({length:n},(_,i)=>a+(b-a)*i/(n-1)),item=(name,text)=>({item:{name,text}})
// Storeys: sill, the heights of the lower and the upper lights, and the foot of the pediment above them.
const ROWS=[[1.4,2,3.92,.86,5.5],[8.1,1.85,10.3,.75,11.62],[14.25,1.83,16.36,.69,17.5]],FLOOR=[.3,6.95,13.15],EAVES=20

function draw(k,ground,p){
  const m=carpenter(k,{stone:RED,trim:TRIM,roof:ROOF,bar:PANE}),{block,loose,lights,arch,pillar}=m
  const up=(ink,kind,...w)=>k.using({ink,kind},()=>k.polygon((w[1][2]-w[0][2])*(w[2][0]-w[0][0])-(w[1][0]-w[0][0])*(w[2][2]-w[0][2])>0?w:w.reverse())),P=(a,b,y)=>{const [x,z]=at(a,b);return [x,y,z]}
  const slope=(...w)=>up(ROOF,SLATE,...w.map(v=>P(...v))),bar=(f,a,b,u,v,w,d=w,o=.06)=>k.beam(spot(f,a,o,b),spot(f,u,o,v),w,d)
  const flat=(f,u0,u1,y0,y1,o)=>k.quad(spot(f,u0,o,y0),spot(f,u1,o,y0),spot(f,u1,o,y1),spot(f,u0,o,y1))
  const ball=(x,y,z,r,n=8)=>{for(const [a,b,c,d] of [[.45,1,-.9,-.35],[1,1,-.35,.35],[1,.45,.35,.9]])k.cone(x,z,r*a,r*b,y+r*c,y+r*d,n)}
  /** A broken pediment with a bust or a vase between its halves: a bow below, swan necks on the main floor, a gable on top. */
  const pediment=(f,u,y,r,row)=>{
    loose(TRIM,PLAIN,()=>{
      block(f,u-r+.12,u+r-.12,y-.28,y-.12,.12);block(f,u-r,u+r,y-.12,y+.08,.36)
      for(const s of [-1,1]){
        const path=row===0?[[1,.08],[.8,.38],[.55,.58],[.32,.68]]:row===1?[[1,.08],[.8,.2],[.6,.5],[.42,.66],[.26,.6]]:[[1,.08],[.3,.72]]
        for(let i=1;i<path.length;i++){const [a,b]=[path[i-1],path[i]];k.beam(spot(f,u+s*a[0]*r,.13,y+a[1]),spot(f,u+s*b[0]*r,.13,y+b[1]),.34,.17)}
        block(f,u+s*(r-.22)-.09,u+s*(r-.22)+.09,y-.95,y-.12,.14,-.1,.05)
      }
      block(f,u-.26,u+.26,y+.08,y+.34,.24)
    })
    loose(RED,PLAIN,()=>{const [x,z]=f.at(u,.16);if(row){k.cone(x,z,.12,.27,y+.34,y+.6,6);ball(x,y+.78,z,.17,7)}else{k.cone(x,z,.1,.25,y+.34,y+.6,7);k.cone(x,z,.25,.12,y+.6,y+.84,7)}})
  }
  /** A window with a stone cross: its frame, the sill on two consoles, the carved panel below, the pediment. */
  const win=(f,u,row,{n=2,door=false,plain=false}={})=>{
    const [y,h,y2,h2,top]=ROWS[row],w=n===1?.86:.76,gap=.18,a=(n*w+(n-1)*gap)/2,lo=door?FLOOR[row]+.12:y,low=y+h-lo
    loose(TRIM,PLAIN,()=>{
      for(const s of [-1,1]){block(f,u+s*(a+.13)-.13,u+s*(a+.13)+.13,lo,y2+h2+.22,.1);block(f,u+s*(a+.36)-.07,u+s*(a+.36)+.07,y2-.2,y2+h2+.3,.05)}
      block(f,u-a-.26,u+a+.26,y2+h2,y2+h2+.26,.1);block(f,u-a,u+a,y+h,y2,.03,-.2);if(n>1)block(f,u-gap/2,u+gap/2,lo,y2+h2,.03,-.2)
      if(!door){block(f,u-a-.5,u+a+.5,y-.2,y,.26);for(const s of [-1,1])block(f,u+s*(a+.16)-.16,u+s*(a+.16)+.16,y-1,y-.2,.24,-.1,.08)}
    })
    if(!door)loose(row?DEEP:PLINTH,PLAIN,()=>{block(f,u-a,u+a,y-.86,y-.26,.06);if(row)for(let i=-1;i<2;i++)block(f,u+i*.46-.15,u+i*.46+.15,y-.74+(i&1)*.06,y-.42+(i&1)*.06,.12)})
    if(!plain)pediment(f,u,top,a+.7,row)
    // Wrought grilles before the ground floor.
    if(!row&&!door)loose(METAL,IRON,()=>{for(const [b,t] of [[y,y+h],[y2,y2+h2]]){for(let i=0;i<=6;i++){const q=u-a+2*a*i/6;flat(f,q-.022,q+.022,b,t,.12)}for(const q of line(b+.12,t-.12,b===y?4:2))flat(f,u-a,u+a,q-.02,q+.02,.125)}})
    const o={n,w,gap,kind:'rect',deep:.28,over:false,sill:false};return [...lights(f,u,lo,{...o,h:low,bars:[2,door?4:3,row?PANE:'#b9b5ae']}),...lights(f,u,y2,{...o,h:h2,bars:[2,2,row?PANE:'#b9b5ae']})]
  }
  /** Three pilasters above each other on a pedestal with bosses. */
  const pil=(f,u,{w=.76,foot=.3}={})=>{
    loose(TRIM,PLAIN,()=>{
      block(f,u-w*.66,u+w*.66,foot,1.55,.3);block(f,u-w*.74,u+w*.74,1.55,1.75,.36);block(f,u-w*.74,u+w*.74,foot-.02,foot+.25,.36)
      for(const [a,b] of [[1.75,5.75],[7.1,11.95],[13.3,18.2]]){
        const c=a+(b-a)*.32,t=b-.42;block(f,u-w*.56,u+w*.56,a,a+.22,.27);block(f,u-w*.5,u+w*.5,a+.2,c,.2);block(f,u-w*.52,u+w*.52,c,c+.12,.25);block(f,u-w*.44,u+w*.44,c+.1,t,.13)
        for(let i=-1;i<2;i++)block(f,u+i*w*.27-.045,u+i*w*.27+.045,c+.2,t-.05,.18,.1);block(f,u-w*.52,u+w*.52,t,t+.16,.24);block(f,u-w*.62,u+w*.62,t+.16,b,.32)
        // The lower third is carved.
        for(const [x,y,r] of [[0,.3,.2],[-.16,.6,.11],[.16,.6,.11],[0,.85,.14]])block(f,u+(x-r*.6)*w,u+(x+r*.6)*w,a+.25+(c-a-.3)*(y-r*.6),a+.25+(c-a-.3)*(y+r*.6),.27)
      }
      // The cornices bend forward over it.
      for(const [y0,y1,o] of [[5.75,6.5,.3],[6.5,6.7,.42],[6.7,6.95,.58],[11.95,12.7,.3],[12.7,12.92,.42],[12.92,13.15,.58],[18.2,19,.26]])block(f,u-w*.6,u+w*.6,y0,y1,o)
      for(const y of [6,12.2]){const [x,z]=f.at(u,.36);ball(x,y+.16,z,.19,7)}
      for(const [a,b] of [[.62,.98],[1.02,1.38]])for(const s of [-1,1])block(f,u+s*w*.3-.13,u+s*w*.3+.13,a,b,.36)
    })
  }
  const balcony=(f,u,y,{r=1.85,gold=false}={})=>{
    loose(TRIM,PLAIN,()=>{block(f,u-r,u+r,y-.1,y+.1,1.2);block(f,u-r+.1,u+r-.1,y-.28,y-.1,1.05);for(const e of [-1,0,1]){block(f,u+e*r*.62-.16,u+e*r*.62+.16,y-.72,y-.28,.95,0,.4);const [x,z]=f.at(u+e*r*.62,.72);ball(x,y-.5,z,.2,7)}})
    loose(METAL,IRON,()=>{const c=[[u-r+.06,0],[u-r+.06,1.12],[u+r-.06,1.12],[u+r-.06,0]];for(let i=0;i<3;i++){const [a,b]=[c[i],c[i+1]],q=(t,h)=>spot(f,a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,y+h),n=i===1?Math.round(r*7):4;for(const h of [.18,.92,1.08])k.beam(q(0,h),q(1,h),.05);for(let j=0;j<=n;j++)k.beam(q(j/n,.1),q(j/n,1.08),.035);for(let j=0;j<n;j++)k.beam(q(j/n,j%2?.24:.86),q((j+1)/n,j%2?.86:.24),.035)}})
    if(gold)loose(GOLD,PLAIN,()=>{for(let i=0;i<9;i++){const c=u-r+.45+i*(2*r-.9)/8;block(f,c-.14,c+.14,y+.38,y+.72,1.2,1.12)}})
  }
  /** A portal of grey marble with two columns, a broken bow and an oval above the door. */
  const portal=(f,u,y)=>{
    loose(MARBLE,PLAIN,()=>{front(k,f,[[u-1.95,y-.1],[u+1.95,y-.1],[u+1.95,5.9],[u-1.95,5.9]],[[f.at(u),y+.55,'round',1.6,3,.1,'open']],.09);arch(f,u,y+.6,y+2.75,.8,.24,.24,12);block(f,u-.14,u+.14,y+3.5,y+3.95,.34);for(const s of [-1,1]){block(f,u+s*1.42-.36,u+s*1.42+.36,y+.45,y+1.5,.75);block(f,u+s*1.42-.36,u+s*1.42+.36,y+4,y+4.3,.75);block(f,u+s*1.42-.5,u+s*1.42+.5,y+4.3,y+4.5,.88);const w=[[1.7,4.55],[1.2,4.72],[.85,5.12],[.42,5.22]];for(let i=1;i<4;i++)k.beam(spot(f,u+s*w[i-1][0],.42,y+w[i-1][1]),spot(f,u+s*w[i][0],.42,y+w[i][1]),.62,.18)}block(f,u-1.1,u+1.1,y+4,y+4.2,.2);const r=(a,o)=>spot(f,u+Math.cos(a)*.46,o,y+4.68+Math.sin(a)*.32);for(let i=0;i<14;i++)k.beam(r(i*.4488,.12),r((i+1)*.4488,.12),.13,.16)})
    loose(PALE,PLAIN,()=>{for(const s of [-1,1]){const [x,z]=f.at(u+s*1.42,.45);k.cone(x,z,.27,.24,y+1.5,y+1.7,12);k.cone(x,z,.2,.18,y+1.7,y+3.6,12);k.cone(x,z,.19,.31,y+3.6,y+4,10)}for(let i=0;i<4;i++)block(f,u-1.3-i*.28,u+1.3+i*.28,y-.4,y+.6-i*.18,.9+i*.32,0)})
    loose('#22262a',GLASS,()=>k.polygon(Array.from({length:12},(_,i)=>spot(f,u+Math.cos(i*.5236)*.4,.1,y+4.68+Math.sin(i*.5236)*.27))))
    loose(METAL,IRON,()=>{for(let i=-3;i<=3;i++){bar(f,u+i*.23,y+.65,u+(i<0?i+2:i)*.23*(i<0?1:1),y+2.75,.03,.03,-.1);bar(f,u+i*.23,y+2.75,u+i*.12,y+3.4,.03,.03,-.1)}for(let i=0;i<6;i++)bar(f,u-.78,y+.8+i*.35,u+.78,y+1.05+i*.35,.03,.03,-.1)})
    return [[f.at(u),y+.55,'round',1.6,3,.45,'dark']]
  }
  /** The great gate: leaves of blue-grey iron with gilded studs, a grille above, the elector's arms. */
  const gate=(f,u,y,frame=true)=>{
    const r=1.55,c=5.15-r,o=-.42
    loose(TRIM,PLAIN,()=>{arch(f,u,y,c,r,.34,.16,18);for(const s of [-1,1])block(f,u+s*(r+.17)-.26,u+s*(r+.17)+.26,c-.16,c+.06,.24)})
    loose('#66717a',IRON,()=>{block(f,u-r,u+r,y,c+.12,o,o-.1);for(const s of [-1,1])for(let i=0;i<5;i++)block(f,u+s*i*.3-.03,u+s*i*.3+.03,y,c+.4-i*.07,o+.04,o)})
    loose(GOLD,PLAIN,()=>{for(let j=0;j<8;j++)for(let i=0;i<6;i++){const a=u-1.28+i*.5+(j%2)*.12;block(f,a-.05,a+.05,y+.25+j*.42,y+.35+j*.42,o+.08,o)}})
    loose(METAL,IRON,()=>{for(let i=1;i<12;i++){const a=i*Math.PI/12;bar(f,u+Math.cos(a)*.35,c+.6+Math.sin(a)*.4,u+Math.cos(a)*1.5,c+Math.sin(a)*1.5,.05,.05,o)}for(const q of [.7,1.1])for(let i=0;i<10;i++){const a=i*Math.PI/10,b=(i+1)*Math.PI/10;bar(f,u+Math.cos(a)*q,c+.25+Math.sin(a)*q*.95,u+Math.cos(b)*q,c+.25+Math.sin(b)*q*.95,.06,.05,o)}})
    loose('#a8483c',PLAIN,()=>k.polygon(Array.from({length:12},(_,i)=>spot(f,u+Math.cos(i*.5236)*.24,o+.08,c+.75+Math.sin(i*.5236)*.33))))
    loose(GOLD,PLAIN,()=>{const q=(a,h,d)=>spot(f,u+a,d,5.95+h);k.polygon([[-.42,-.5],[0,-.68],[.42,-.5],[.5,.1],[.3,.42],[-.3,.42],[-.5,.1]].map(([a,h])=>q(a,h,.3)));for(const s of [-1,1])k.beam(q(s*.5,-.4,.26),q(s*.8,.6,.26),.12,.1);block(f,u-.22,u+.22,6.38,6.62,.32)});loose('#4f6da0',PLAIN,()=>{block(f,u-.26,u+.02,5.95,6.3,.34);block(f,u,u+.26,5.55,5.93,.34)})
    return [[f.at(u),y,'round',2*r,5.15-y,.52,'dark']]
  }
  const teeth=(f,a,b,y,o,step=.5)=>{const n=Math.round((b-a)/step),e=(b-a)/n;for(let i=0;i<n;i++)block(f,a+(i+.25)*e,a+(i+.75)*e,y,y+.2,o,0)}
  /** The cornices along a front; i and j: 0 where it ends at another wall. */
  const belts=(f,i=1,j=1,foot=-.6,from=0)=>{
    const b=(y0,y1,o,ink=TRIM)=>loose(ink,PLAIN,()=>block(f,-o*i,f.long+o*j,y0,y1,o))
    if(!from){b(.05,.3,.22);b(foot,.05,.14,PLINTH);b(5.95,6.05,.08);b(6.45,6.68,.2);b(6.68,6.95,.4)}
    for(const [y0,y1,o] of [[12.1,12.22,.08],[12.65,12.88,.2],[12.88,13.15,.4],[18.1,18.25,.1],[19.05,19.3,.24],[19.52,19.75,.5],[19.75,20.02,.7]])b(y0,y1,o)
    loose(CAP,PLAIN,()=>block(f,-.8*i,f.long+.8*j,19.9,20.06,.84));loose(TRIM,PLAIN,()=>teeth(f,0,f.long,19.31,.42));loose(DEEP,PLAIN,()=>{for(const y of [6.1,12.27])if(y>7||!from)for(let u=.9;u<f.long-.5;u+=2.1)block(f,u-.18,u+.18,y,y+.32,.07)})
  }
  const wall=(f,y0,y1,list,ink=RED)=>k.using({ink,kind:PLASTER},()=>front(k,f,[[0,y0],[f.long,y0],[f.long,y1],[0,y1]],list))
  const pipe=(f,u,y0=-.4)=>loose('#4a5652',IRON,()=>{const [x,z]=f.at(u,.3);k.cone(x,z,.07,.07,y0,19.6,6)})
  /**
   * A whole front. own: what stands on the axes of the ground floor instead of a window. bal: axes with balconies on both floors.
   */
  const range=(f,us,{pils=[],bal=[],own={},i=1,j=1,foot=-.6,base=-3,pipes=[],n=2,gold}={})=>{
    const has=(l,u)=>l.some(v=>Math.abs(v-u)<.1),list=[]
    us.forEach((u,q)=>{const b=has(bal,u);list.push(...(own[q]?own[q](f,u):win(f,u,0,{n})),...win(f,u,1,{n,door:b}),...win(f,u,2,{n,door:b}));if(b)for(const y of [6.95,13.15])if(y<8||!gold)balcony(f,u,y,{gold,r:gold?3:1.85})})
    wall(f,base,EAVES,list);belts(f,i,j,foot);for(const u of pils)pil(f,u);for(const u of pipes)pipe(f,u,foot)
  }
  /** Small gabled dormers on a slope that rises from the eaves by s metres for each metre: [[place, height]]. */
  const dormers=(f,list,s=1.18)=>{for(const [u,y] of list){const o=.75-(y-EAVES)/s,h=.95,r=.42,q=(a,d,v)=>spot(f,u+a,o-d,y+v);loose('#8a5d50',PLAIN,()=>k.polygon([q(-r,0,0),q(r,0,0),q(r,0,h),q(0,0,h+.4),q(-r,0,h)]));loose('#d9d5cd',PLAIN,()=>k.quad(q(-r+.1,-.02,.12),q(r-.1,-.02,.12),q(r-.1,-.02,h-.08),q(-r+.1,-.02,h-.08)));loose('#39424a',GLASS,()=>{for(const e of [-1,1])k.quad(q(e*.17-.13,-.04,.18),q(e*.17+.13,-.04,.18),q(e*.17+.13,-.04,h-.14),q(e*.17-.13,-.04,h-.14))})
    loose(CAP,SLATE,()=>{for(const e of [-1,1]){const w=[q(e*(r+.16),-.2,h-.14),q(0,-.2,h+.5),q(0,(h+.5)/s,h+.5),q(e*(r+.16),(h-.14)/s,h-.14)];k.polygon(e<0?w.slice().reverse():w);k.polygon(e<0?w:w.slice().reverse());const c=[q(e*r,0,0),q(e*r,0,h),q(e*r,h/s,h)];k.polygon(e>0?c:c.reverse())}})}}
  const knob=(x,z,y,h=2)=>loose('#565b5f',PLAIN,()=>{k.cone(x,z,.2,.06,y-.3,y+h*.45,7);k.cone(x,z,.06,.05,y+h*.45,y+h-.3,6);ball(x,y+h,z,.32,9)})

  const T=29.65,E=19.98
  k.using(item(['Rhine wing','Rheinflügel'],['The older wing. Its first eight axes were begun in 1627, the rest and the roof followed until 1678. Each floor has its own pediments: bows, swan necks and gables.','Der ältere Flügel. Seine ersten acht Achsen wurden 1627 begonnen, der Rest und das Dach folgten bis 1678. Jedes Geschoss hat eigene Giebel über den Fenstern: Bögen, Schwanenhälse und Dreiecke.']),()=>{
    const f=G([-2.3,75.3],[-2.3,-.4]),m0=75.3,us=[70.8,65.35,...line(60,48.8,4),43.45,...line(38,25.7,4),20.45,15.1,10.9,6.6,2.4]
    range(f,us.map(q=>m0-q),{pils:[68.6,62.1,46.7,40.2,23.5,17.4].map(q=>m0-q),bal:[65.35,43.45,20.45].map(q=>m0-q),own:{14:(g,u)=>gate(g,u,.45)},i:0,j:0,foot:-2.4,pipes:[m0-54.4,m0-31.9,m0-13]})
    const g=G([-17.3,-.3],[-17.3,75.3]),vs=[2.5,6.9,11.3,15.7,20.5,...line(25.3,38.5,4),43.35,...line(48.2,60.8,4),65.65,70.9]
    range(g,vs.map(q=>q+.3),{pils:[17.9,23.05,40.7,46,62.95,68.4].map(q=>q+.3),bal:[20.5,43.35,65.65].map(q=>q+.3),own:{1:(h,u)=>gate(h,u,.65),4:(h,u)=>portal(h,u,.62),9:(h,u)=>portal(h,u,.62),14:(h,u)=>portal(h,u,.62)},i:0,j:0,foot:.2,pipes:[13.8,32.2,54.8]})
    const e=G([-17.3,75.3],[-2.3,75.3]),low=[3.9,10.8].map(u=>win(e,u,0)).flat(),mid=[1,2].flatMap(r=>[...win(e,4.1,r),...win(e,7.5,r,{n:1}),...win(e,10.9,r)]);wall(e,-3,EAVES,[...low,...mid]);belts(e,0,0,-2.4);pipe(e,2.4,-2);pipe(e,12.6,-2)
    // The dark stone of the high plinth on the river side.
    loose(PLINTH,PLASTER,()=>{for(const h of [f.part(0,42),e])block(h,0,h.long,-3.4,-.05,.1,-.1,.42)})
    slope([-18,.4,E],[-18,76,E],[-9.8,67.7,T],[-9.8,-9.8,T]);slope([-1.6,.4,E],[-1.6,76,E],[-9.8,67.7,T],[-9.8,-9.8,T]);slope([-18,76,E],[-1.6,76,E],[-9.8,67.7,T])
    dormers(f,[...line(66,2.8,19).map(q=>[m0-q,21.3]),...line(62.5,6.3,9).map(q=>[m0-q,24.6])]);dormers(g,[...line(3,66,19).map(q=>[q+.3,21.3]),...line(6.5,62.5,9).map(q=>[q+.3,24.6])]);dormers(e,[[4.6,21.3],[10.4,21.3],[7.5,24.4]])
    loose(CAP,PLAIN,()=>k.beam(P(-9.8,-9.6,T+.02),P(-9.8,67.6,T+.02),.3,.2));knob(...at(-9.8,67.7),T);k.using({ink:'#5b5f63',kind:SLATE},()=>k.solid([[-9.2,61],[-7.4,61],[-7.4,59.6],[-9.2,59.6]].map(v=>at(...v)),26.5,30.9))
  })
  k.using(item(['Corner turrets','Eckerker'],['Two storeys high, set at an angle on the corners of the Rhine wing. Twisted columns frame them, and a single column in the corner below carries them.','Zwei Geschosse hoch und schräg auf die Ecken des Rheinflügels gesetzt. Gewundene Säulen rahmen sie, unten trägt sie eine einzelne Säule in der Ecke.']),()=>{
    const r=.7071,h=1.5
    for(const s of [1,-1]){
      // A place in the axes of the turret: a to the right as seen from outside, b outwards from the corner of the house.
      const c=s>0?[-2.3,75.3]:[-17.3,75.3],o=[s*r,r],d=[r,-s*r],q=(a,b)=>[c[0]+d[0]*a+o[0]*b,c[1]+d[1]*a+o[1]*b],out=.95,f=G(q(-h,out),q(h,out)),sides=[G(q(-h,-1.6),q(-h,out)),G(q(h,out),q(h,-1.6))]
      wall(f,6.3,EAVES,[...win(f,h,1),...win(f,h,2)]);for(const g of sides)wall(g,6.3,EAVES,[1,2].flatMap(v=>win(g,g===sides[0]?1.45:1.1,v,{n:1,plain:true})))
      for(const g of [f,...sides]){const w=(y0,y1,e,ink=TRIM)=>loose(ink,PLAIN,()=>block(g,g===f?-e:0,g.long+(g===f?e:0),y0,y1,e));w(5.9,6.3,.1);w(6.3,6.6,.35);w(6.6,6.95,.55);w(12.3,12.55,.15);w(12.55,12.85,.35);w(12.85,13.15,.55);w(18.7,19,.15);w(19,19.4,.35);w(19.4,19.75,.55);w(19.75,19.95,.75);w(19.95,20.1,.95,CAP)}
      up(DEEP,PLAIN,...[q(-h-.4,out+.4),q(h+.4,out+.4),q(h+.4,-1.6),q(-h-.4,-1.6)].map(v=>P(...v,5.9)).reverse());k.using({ink:DEEP,kind:PLAIN},()=>k.solid([q(-h,out),q(h,out),q(h,-1.6),q(-h,-1.6)].map(v=>at(...v)),5.85,6.35))
      // Round columns with a twisted band, one above the other.
      loose(TRIM,PLAIN,()=>{for(const a of [-h,h])for(const [y0,y1] of [[6.95,12.3],[13.15,18.7]]){const [x,z]=at(...q(a,out+.05));k.cone(x,z,.44,.4,y0,y0+.25,10);k.cone(x,z,.35,.35,y0+.25,y0+1.75,12);k.cone(x,z,.4,.4,y0+1.75,y0+1.9,12);k.cone(x,z,.31,.28,y0+1.9,y1-.55,12);k.cone(x,z,.29,.48,y1-.55,y1-.12,10);k.cone(x,z,.5,.5,y1-.12,y1,8)
        for(let j=0;j<3;j++)for(let i=0;i<9;i++){const t=v=>[x+Math.cos(v*.36+j*2.094)*.27,y0+1.95+(y1-y0-2.6)*v/9,z+Math.sin(v*.36+j*2.094)*.27];k.beam(t(i),t(i+1),.1,.1)}
        for(let i=0;i<9;i++){const v=i*2.4;ball(x+Math.cos(v)*.33,y0+.5+(i%3)*.45,z+Math.sin(v)*.33,.09,5)}}
        // Stepped consoles below, and the single column in the corner.
        for(const a of [-1.05,1.05])for(let i=0;i<5;i++){const e=.62-i*.12;k.solid([q(a-e,out-.05-i*.17),q(a+e,out-.05-i*.17),q(a+e,-.9),q(a-e,-.9)].map(v=>at(...v)),5.5-i*.4,5.92-i*.4)}
        const [x,z]=at(...q(0,.12));k.box({x,z,ux:f.d[0],uz:f.d[1],turn:f.turn},1.25,1.25,.05,1.45);k.box({x,z,ux:f.d[0],uz:f.d[1],turn:f.turn},1.4,1.4,1.45,1.7);k.cone(x,z,.5,.44,1.7,1.95,12);k.cone(x,z,.38,.38,1.95,3.1,12);k.cone(x,z,.44,.44,3.1,3.25,12);k.cone(x,z,.35,.31,3.25,5.3,12);k.cone(x,z,.33,.58,5.3,5.9,10)
        for(let j=0;j<3;j++)for(let i=0;i<7;i++){const t=v=>[x+Math.cos(v*.4+j*2.094)*.31,3.3+v*.285,z+Math.sin(v*.4+j*2.094)*.31];k.beam(t(i),t(i+1),.11,.11)}})
      loose(PLINTH,PLASTER,()=>k.solid([q(-.7,.95),q(.7,.95),q(.7,-.6),q(-.7,-.6)].map(v=>at(...v)),-3,.06))
      const R=[q(-2.3,out+.8),q(2.3,out+.8),q(2.3,-3.6),q(-2.3,-3.6)].map(v=>at(...v));m.hood(R,[[0,20],[.06,20.25],[.3,20.45],[.42,21.2],[.75,21.95],[1.35,22.5],[2.1,22.8]],{ink:ROOF,seams:0,kind:SLATE});knob(...at(...q(0,-1.4)),22.7,2.2)
    }
  })
  k.using(item(['North wing','Nordflügel'],['Begun in 1687 and finished in 1752 under Johann Friedrich Karl von Ostein. It repeats the forms of the Rhine wing, although they had long been out of fashion.','1687 begonnen und 1752 unter Johann Friedrich Karl von Ostein vollendet. Er wiederholt die Formen des Rheinflügels, obwohl sie längst aus der Mode waren.']),()=>{
    const f=G([-84.2,-.3],[-17.3,-.3]),o=84.2,us=[-79.6,-75.2,-70.8,-66.4,-61.6,...line(-56.8,-43.4,4),-38.6,...line(-33.8,-20.6,4)],por=(g,u)=>portal(g,u,.72)
    range(f,us.map(p=>p+o),{pils:[-82.1,-64.15,-59.05,-41.15,-36].map(p=>p+o),bal:[-61.6,-38.6].map(p=>p+o),own:{4:por,9:por},j:0,foot:.3,pipes:[o-73,o-50.1,o-27.2]})
    const n=G([.4,-18.75],[-84.2,-18.75]),w=[-4.6,-8.9,-13.2,...line(-21,-64,11),-71.4,-75.4,-79.4];range(n,w.map(p=>.4-p),{pils:[-.5,-1.75,-16.3,-17.6,-67.4,-68.7,-82.2,-83.5].map(p=>.4-p),foot:.1,pipes:[.4+11,.4+27.5,.4+49,.4+77.4]})
    loose(GOLD,IRON,()=>{for(const p of [-8.9,-75.4])for(let i=0;i<9;i++)block(n,.4-p-1+i*.23,.4-p-.9+i*.23,7.1,8.1,.24,.18)})
    dormers(n,[...line(-4,-80,22).map(p=>[.4-p,21.3]),...line(-13,-71,9).map(p=>[.4-p,24.6])],1.0);dormers(f,[...line(-79,-21.5,17).map(p=>[p+o,21.3]),...line(-71.5,-22.5,8).map(p=>[p+o,24.6])],.95)
    slope([-84.9,-19.5,E],[1.1,-19.5,E],[-10,-9.8,T],[-74.9,-9.8,T]);slope([-84.9,-19.5,E],[-84.9,.4,E],[-74.9,-9.8,T]);slope([1.1,-19.5,E],[1.1,.4,E],[-10,-9.8,T]);slope([-84.9,.4,E],[-18,.4,E],[-9.8,-9.8,T],[-74.9,-9.8,T]);slope([-1.6,.4,E],[1.1,.4,E],[-10,-9.8,T])
    loose(CAP,PLAIN,()=>k.beam(P(-10,-9.8,T+.02),P(-74.9,-9.8,T+.02),.3,.2));for(const p of [-10,-74.9])knob(...at(p,-9.8),T)
    // The short wall where the end of this wing stands before the Rhine wing.
    const c=G([-2.3,-.35],[.4,-.35]);wall(c,-1,EAVES,[]);belts(c,0,1,.1);pil(c,2.15)
  })
  k.using(item(['End fronts with gables','Stirnseiten mit Giebeln'],['Pairs of pilasters stand close at the corners. Above the middle rises a carved gable with the arms of the elector who finished the palace.','An den Ecken stehen die Pilaster paarweise. Über der Mitte erhebt sich ein geschnitzter Giebel mit dem Wappen des Kurfürsten, der das Schloss vollendete.']),()=>{
    for(const f of [G([.4,-.35],[.4,-18.75]),G([-84.2,-18.75],[-84.2,-.3])]){
      const L=f.long,c=L/2;range(f,[c-4.9,c,c+4.9],{pils:[.55,1.8,c-2.55,c+2.55,L-1.8,L-.55],bal:[c],gold:true,foot:.1,pipes:[c-3.4,c+3.4]});dormers(f,[[c-5.4,21.2],[c+5.4,21.2]],.95)
      loose(TRIM,PLAIN,()=>{block(f,c-3.4,c+3.4,20,20.35,.75,-.5);block(f,c-3.2,c+3.2,20.35,21.05,.35,-.5);block(f,c-3.45,c+3.45,21.05,21.3,.55,-.5)
        const ring=[[-2.3,0],[2.3,0],[1.9,.75],[1.35,.95],[1.15,1.9],[.8,2.45],[0,2.75],[-.8,2.45],[-1.15,1.9],[-1.35,.95],[-1.9,.75]].map(([a,b])=>[a,21.3+b]),n=ring.length;k.polygon(ring.map(([a,y])=>spot(f,c+a,.2,y)));k.polygon(ring.map(([a,y])=>spot(f,c+a,-.35,y)).reverse());for(let i=0;i<n;i++){const [a,b]=[ring[i],ring[(i+1)%n]];k.quad(spot(f,c+a[0],.2,a[1]),spot(f,c+a[0],-.35,a[1]),spot(f,c+b[0],-.35,b[1]),spot(f,c+b[0],.2,b[1]))}
        for(const s of [-1,1]){const w=[[1.6,2.05],[1.05,2.6],[.4,3]];for(let i=1;i<3;i++)k.beam(spot(f,c+s*w[i-1][0],.1,21.3+w[i-1][1]),spot(f,c+s*w[i][0],.1,21.3+w[i][1]),.6,.2);k.beam(spot(f,c+s*2.3,.05,21.5),spot(f,c+s*1.3,.05,22.6),.5,.4);const [x,z]=f.at(c+s*1.5,.12);ball(x,22.95,z,.24);const [a,b]=f.at(c+s*2.75,0);k.cone(a,b,.45,.3,21.3,21.75,8);k.cone(a,b,.2,.42,21.75,22.4,8);k.cone(a,b,.42,.3,22.4,22.75,8);ball(a,23,b,.27)}})
      loose(GOLD,PLAIN,()=>k.polygon(Array.from({length:14},(_,i)=>spot(f,c+Math.cos(i*.4488)*.72,.24,22.65+Math.sin(i*.4488)*.9))));loose('#d9d4c9',PLAIN,()=>k.polygon(Array.from({length:14},(_,i)=>spot(f,c+Math.cos(i*.4488)*.52,.27,22.65+Math.sin(i*.4488)*.68))));loose('#48669c',PLAIN,()=>{block(f,c-.36,c,22.65,23.15,.3,.2);block(f,c,c+.36,22.15,22.65,.3,.2)})
    }
  })
  // The court: basin, lawn along the Rhine wing, lamps, railings towards the street.
  k.using(item(['Court','Hof'],['The palace was to have three or four wings, but only two were built, so the court lies open to the south and west.','Drei oder vier Flügel waren wohl geplant, gebaut wurden nur zwei. So liegt der Hof nach Süden und Westen offen.']),()=>{
    const lid=(ink,kind,w,h)=>{const r=w.map(v=>at(...v)),y=Math.max(...r.map(q=>ground(...q)));k.using({ink,kind,loose:true},()=>k.lid(r,y+h))},box=(a,b,c,d)=>[[a,c],[b,c],[b,d],[a,d]]
    k.using({ink:'#a9a49a',kind:PLASTER,loose:true},()=>k.solid(box(-49,-37,17,29).map(v=>at(...v)),.2,1));lid('#6f8f95',GLASS,box(-48.6,-37.4,17.4,28.6),.42);loose('#e6eef0',PLAIN,()=>{for(const [a,b] of [[-43,23],[-46,20],[-40,20],[-46,26],[-40,26]]){const [x,z]=at(a,b);k.cone(x,z,.14,.03,1,a===-43?4:2.2,6)}})
    for(const [a,b] of [[-22.5,14],[-22.5,31],[-22.5,48],[-22.5,65],[-30,5],[-47,5],[-64,5]]){const [x,z]=at(a,b),y=ground(x,z);loose(METAL,IRON,()=>{k.cone(x,z,.16,.07,y,y+.8,7);k.cone(x,z,.06,.05,y+.8,y+3.1,6);k.cone(x,z,.14,.24,y+3.1,y+3.6,6);k.cone(x,z,.3,.03,y+3.6,y+3.9,6)})}
    const w=[[-18.5,79],[-66,79]],f=G(w[1],w[0]);loose(METAL,IRON,()=>{for(let u=0;u<=f.long;u+=.28){const [x,z]=f.at(u);const y=ground(x,z);k.beam([x,y+.1,z],[x,y+2.3,z],.035)}for(const h of [.3,2])for(let u=0;u<f.long-3;u+=4){const [a,b]=[f.at(u),f.at(Math.min(f.long,u+4))];k.beam([a[0],ground(...a)+h,a[1]],[b[0],ground(...b)+h,b[1]],.06)}});loose(TRIM,PLAIN,()=>{for(const u of [.2,16,32,38.5,47.3]){const [x,z]=f.at(u),y=ground(x,z);k.box(f.frame(u),.7,.7,y-.2,y+2.7);k.cone(x,z,.5,.1,y+2.7,y+3.1,4)}})
  })
  for(const [a,b,t,c] of [[-24,40,100,'#4f6a86'],[-25,41.5,280,'#8a5a4a'],[-33,12,30,'#6a5f86'],[-55,20,80,'#4f6a5a'],[-36,31,190,'#a05a4a'],[8,20,90,'#5a5f7a'],[-70,-24,0,'#77524a']])p.person(...at(a,b),t,{coat:c})
}
// The court as it was before the building works that the picture of the survey shows.
const PATHS=[[[-21.5,1],[-17.5,1],[-17.5,75],[-21.5,75]],[[-65,1],[-17,1],[-17,7],[-65,7]],[[-65,1],[-54,1],[-54,76],[-65,76]],[[-35,1],[-27,1],[-27,78],[-35,78]],[[-52,14],[-34,14],[-34,32],[-52,32]],[[-65,34],[-20,34],[-20,39],[-65,39]]]
export const castle=inValley(town,{river:-3.4},{
  id:'mainzschloss',name:['Electoral Palace, Mainz','Kurfürstliches Schloss, Mainz'],place:['Mainz, Germany','Mainz, Deutschland'],spot:[8.27016,50.0068],zero:85,survey:230,office:'rp',themes:[['g',['History of Germany','Geschichte Deutschlands']]],
  look:{wall:['#e2d9cb',PLASTER],trim:'#a79c8c',roof:['#64676c',SLATE],finial:0,loose:true,without:[[-86,-21],[2.5,-21],[2.5,1],[0,78],[-19,78],[-19,2],[-86,2]].map(v=>at(...v))},
  clear:(x,z)=>{const [a,b]=back(x,z);return a>-88&&a<24&&b>-24&&b<3||a>-22&&a<24&&b>-24&&b<82||a>-66&&a<0&&b>0&&b<79&&Math.hypot(a+58,b-14)>7&&Math.hypot(a+53,b-46)>8},
  mini:{view:[[0,8,0],70,28,250],foot:0},table:[-4,14,82,130],
  more(k,ground,p,data){
    data.around.areas=data.around.areas.filter(([,[r]])=>{const [a,b]=back(...r[0]);return !(a>-67&&a<-16&&b>0&&b<80)})
    const paved=data.around.paved;for(let j=0;j<1000;j++)for(let i=0;i<1000;i++){const [a,b]=back((i+.5)/2-250,(j+.5)/2-250);if(a>-66&&a<-17&&b>-.5&&b<78)paved[j*1000+i]=0}
    for(const r of PATHS)pave(data,r.map(v=>at(...v)))
    k.using({ink:RED,kind:PLASTER},()=>draw(k,ground,p))
  },
  about:['Outlines and heights of walls and roofs come from the official survey of today. Fronts, portals, turrets, gables and dormers are drawn by hand after photographs from the bank of the Rhine, the street and the court, to about half a metre. Carvings are simplified. The number of windows on the north side towards the ministry is estimated, and so are the basin and the paths of the court, where building works were under way when the survey was flown. The rooms are not shown.','Umrisse und Höhen von Mauern und Dächern stammen aus der amtlichen Vermessung von heute. Fronten, Portale, Erker, Giebel und Gauben sind von Hand nach Fotografien vom Rheinufer, von der Straße und aus dem Hof gezeichnet, auf etwa einen halben Meter genau. Die Schnitzereien sind vereinfacht. Die Zahl der Fenster auf der Nordseite ist geschätzt, ebenso Becken und Wege im Hof, wo zur Zeit der Befliegung gebaut wurde. Die Räume sind nicht gezeigt.'],
  stages:[[2025,['Today','Heute'],['The palace after its rebuilding from 1948 on, without the roofs and halls that burnt in 1942.','Das Schloss nach dem Wiederaufbau ab 1948, ohne die 1942 verbrannten Dächer und Säle.']]],
  home:[[2,8,20],112,13,150],
  sights:[[['From the Rhine','Vom Rhein'],[-4,9,36],68,5,120,null,[112,36]],[['Corner turret','Eckerker'],[-3,11,74],125,3,34,null,[140,36]],[['Court','Hof'],[-27,8,8],215,12,58],[['Portal and balconies','Portal und Balkone'],[-17,8,44],262,4,26],[['End front with gable','Stirnseite mit Giebel'],[0,12,-9],78,4,44,null,[112,36]],[['From above','Von oben'],[-30,0,20],160,48,230]].map(([n,c,...r])=>{const [x,z]=at(c[0],c[2]);return [n,[x,c[1],z],...r]}),
  story:[
    ['The archbishop of Mainz was the first of the electors who chose the emperor. Georg Friedrich von Greiffenclau laid the foundation stone in 1627, in the middle of the Thirty Years’ War. In 1631 Swedish troops took the city, and work stopped.','Der Mainzer Erzbischof war der erste der Kurfürsten, die den Kaiser wählten. Georg Friedrich von Greiffenclau legte 1627 mitten im Dreißigjährigen Krieg den Grundstein. 1631 nahmen schwedische Truppen die Stadt ein, und der Bau ruhte.'],
    ['Johann Philipp von Schönborn had the Rhine wing lengthened by eight axes, and in 1678 it was finished under Damian Hartard von der Leyen. The north wing was begun in 1687 and completed only in 1752, 125 years after the first stone. The name of the architect is not known.','Johann Philipp von Schönborn ließ den Rheinflügel um acht Achsen verlängern, 1678 wurde er unter Damian Hartard von der Leyen fertig. Der Nordflügel wurde 1687 begonnen und erst 1752 vollendet, 125 Jahre nach dem Grundstein. Der Name des Architekten ist nicht bekannt.'],
    ['After the electors the palace served as a barracks, a military hospital and a customs store. From 1842 it held the city library, the picture gallery and the collections that became the Roman-Germanic Central Museum.','Nach den Kurfürsten diente das Schloss als Kaserne, Lazarett und Zollager. Ab 1842 beherbergte es die Stadtbibliothek, die Gemäldegalerie und die Sammlungen, aus denen das Römisch-Germanische Zentralmuseum wurde.'],
    ['Bombs burnt it out in 1942. Only the fronts with their carvings stood, and rebuilding began in 1948. The people of Mainz call it the Red Palace.','1942 brannte es nach Bombentreffern aus. Nur die Fronten mit ihrem Schmuck blieben stehen, 1948 begann der Wiederaufbau. Die Mainzer nennen es das Rote Schloss.']],
  sources:[['Regionalgeschichte.net: Die kurfürstlichen Residenzen in Mainz','https://www.regionalgeschichte.net/rheinhessen/mainz/einzelaspekte/die-erzbischoeflichen-kurfuerstlichen-residenzen-in-mainz.html'],['KuLaDig: Kurfürstliches Schloss Mainz','https://www.kuladig.de/Objektansicht/Drucken/O-118788-20150320-11'],['City of Mainz: Electoral Palace','https://mainz.de/en/angebote-entdecken/soziales-und-gesellschaft/buerger-aktiv/kurfuerstliches-schloss']]
})
