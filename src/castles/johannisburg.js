import {side} from './facade.js'
import {surveyed} from './survey.js'
import {carpenter,F,front,spot} from './timber.js'
import {arc,ASHLAR,frame,GLASS,IRON,LEAVES,PAVING,PLAIN,PLASTER,RUBBLE,SLATE,WOOD} from './kit.js'

// The palace is a square, turned to the river: p runs along the front to the town, q away from the garden, both in metres from the middle.
// Its measures come from the official survey, the fronts, gables and towers are drawn by hand after photographs.
const RED='#ad8a7a',TRIM='#a37c6d',PALE='#b89a88',DARK='#8f6c5e',LEAD='#565a60',OCHRE='#cbab7c',RIB='#a9b0b3',[X,Z,A,B]=[.5,-.3,.8295,-.5585]
const at=(p,q)=>[X+p*A-q*B,Z+p*B+q*A],G=(a,b)=>F(at(...a),at(...b))
// Bearing of the front to the town, and of the corners of a tower from the west on.
const TURN=146.05,TURNS=[191.05,101.05,11.05,281.05],spin=([x,z],r,b)=>[x+r*Math.sin(b*Math.PI/180),z-r*Math.cos(b*Math.PI/180)]
const EAVES=16.4,RIDGE=26.2,FOOT=-6.4,TOWERS=[[36.5,37.9],[-36.6,37.7],[-36.6,-37.8],[36.4,-37.9]],TURRETS=[[24.4,25.4],[-24.1,24.8],[-24.4,-23.9],[24.7,-23.7]]
/** Land before a wall no higher than the foot of the wall. */
const low=y=>(x,z,natural)=>Math.min(y,natural)
const strip=(a,b,foot,from=-1.2,to=5)=>{const f=G(a,b);return [[f.at(-1,from),f.at(f.long+1,from),f.at(f.long+1,to),f.at(-1,to)],low(foot)]}
const field=(...ring)=>ring.map(p=>at(...p))

function more(k){
  const m=carpenter(k,{stone:PALE,trim:TRIM,roof:LEAD,dark:'#33302e',bar:'#4a4b48'}),{block,loose,pane,arch,ledge,quoins,balustrade,cupola,finial,figure,pillar}=m
  const wall=(ink,kind,f,ring,list,o)=>k.using({ink,kind},()=>front(k,f,ring,list,o)),p3=(p,q,y)=>{const [x,z]=at(p,q);return [x,y,z]}
  /** A window with a cross of stone. top: gable, bow or ears. */
  const win=(f,u,y,w=1.7,h=2.7,top)=>{
    const a=w/2+.24,b=y+h+.22,s=(d,e,g,i,o)=>block(f,u+d,u+e,g,i,o)
    loose(TRIM,PLAIN,()=>{
      s(-a-.12,a+.12,y-.38,y-.2,.16);if(h>2.2)s(-w/2,w/2,y+h*.62,y+h*.62+.13,-.06)
      if(top==='gable'){s(-a-.1,a+.1,b,b+.2,.14);k.polygon([spot(f,u-a-.2,.2,b+.2),spot(f,u+a+.2,.2,b+.2),spot(f,u,.2,b+.78)]);for(const e of [-1,1])k.beam(spot(f,u+e*(a+.25),.16,b+.24),spot(f,u,.16,b+.84),.3,.13)}
      if(top==='bow'){s(-a-.1,a+.1,b,b+.18,.14);const g=Array.from({length:7},(_,i)=>{const t=i/6*2-1;return [u+t*(a+.18),b+.18+.56*(1-t*t)]});k.polygon(g.map(([c,d])=>spot(f,c,.13,d)));g.slice(1).forEach(([c,d],i)=>k.beam(spot(f,g[i][0],.14,g[i][1]),spot(f,c,.14,d),.28,.12))}
      if(top==='ears'){s(-a+.1,a-.1,b,b+.2,.12);s(-.3,.3,b+.2,b+.42,.14);for(const e of [-1,1]){s(e*(a+.13)-.13,e*(a+.13)+.13,y+h*.45,b,.1);s(e*(a+.2)-.12,e*(a+.2)+.12,y+h*.3,y+h*.5,.13)}}
    })
    return pane(f,u,y,(w-.16)/2,h,{frame:.22,n:2,gap:.16,bars:[2,h>2.2?4:3],deep:.3})
  }
  const row=(f,y,us,w,h,top)=>us.flatMap(u=>win(f,u,y,w,h,top))
  /** Small windows of the cellar. */
  const vent=(f,u,y)=>pane(f,u,y,.95,.55,{frame:.14,bars:[4,1]})
  const cornices=(f,a,b,list,ink=TRIM)=>loose(ink,PLAIN,()=>{for(const [y,big] of list){ledge(f,a,b,y,.3,big?.4:.24);block(f,a,b,y-.45,y-.36,.07);if(big)block(f,a,b,y-.2,y,.2)}})
  const cone=([x,z],r,s,y,t,n=10)=>k.cone(x,z,r,s,y,t,n)
  const spike=(f,u,o,y,h)=>{const c=f.at(u,o);k.box(f.frame(u,o),.42,.42,y,y+.5);cone(c,.12,.2,y+.5,y+.7,8);cone(c,.2,.02,y+.7,y+h,6)}
  /** The gable of two storeys with its scrolls, niches and obelisks, and the roof behind it. */
  function gable(f,u,back=6.7){
    const y=16.7,w=(a,b,c,d,o,i)=>block(f,u+a,u+b,c,d,o,i),scroll=(side,a0,b0,a1,b1)=>{const n=9;let q=null;for(let i=0;i<=n;i++){const t=i/n,c=side*(a0+(a1-a0)*t-Math.sin(t*3.14)*.35),d=b0+(b1-b0)*(t*t*.55+t*.45)+Math.sin(t*6.28)*.18,e=spot(f,u+c,.02,d);if(q)k.beam(q,e,.36,.34);q=e}for(const [t,r] of [[0,.42],[.28,.3],[.5,.36],[.76,.28],[1,.34]]){const c=u+side*(a0+(a1-a0)*t),d=b0+(b1-b0)*t+(t?0:.3);arch(f,c,d,d,r*.55,r*.5,.2,8,0,360)}}
    const face=[[-6.2,16.3],[6.2,16.3],[6.2,16.9],[5.1,17.4],[4.2,18.2],[3.7,19.6],[3.6,20.6],[3,21.2],[2.3,22.4],[1.95,24.1],[1.3,24.5],[1.15,26],[.7,26.6],[-.7,26.6],[-1.15,26],[-1.3,24.5],[-1.95,24.1],[-2.3,22.4],[-3,21.2],[-3.6,20.6],[-3.7,19.6],[-4.2,18.2],[-5.1,17.4],[-6.2,16.9]].map(([a,b])=>[u+a,b])
    const list=[...pane(f,u,17.4,.72,2,{frame:.2,n:2,gap:.14,bars:[2,3],deep:.3}),...pane(f,u,21.6,.72,1.75,{frame:.2,n:2,gap:.14,bars:[2,3],deep:.3})]
    wall(RED,ASHLAR,f,face,list,.12);k.using({ink:TRIM,kind:ASHLAR},()=>k.plate(f.frame(u,-.35),face.map(([a,b])=>[a-u,b]),[],.18))
    loose(TRIM,PLAIN,()=>{
      w(-4.1,4.1,16.45,16.85,.6);w(-4.3,4.3,16.85,17,.75);for(const a of [-3.7,-1.9,1.9,3.7])w(a-.22,a+.22,15.5,16.45,.5,-.05);for(const a of [-2.8,-.95,0,.95,2.8])w(a-.13,a+.13,16.05,16.45,.4,-.05)
      for(const a of [-3.4,-1.6,1.6,3.4]){w(a-.2,a+.2,17,20.2,.3);w(a-.28,a+.28,19.9,20.3,.4);w(a-.27,a+.27,17,17.5,.38)}w(-3.8,3.8,20.3,20.6,.4);w(-4.15,4.15,20.6,20.85,.7)
      for(const a of [-1.7,1.7]){w(a-.2,a+.2,20.85,23.6,.3);w(a-.27,a+.27,23.4,23.8,.38)}w(-2.1,2.1,23.8,24.05,.4);w(-2.4,2.4,24.05,24.28,.65)
      arch(f,u,25.15,25.15,.42,.2,.26,10,0,360);w(-1.45,1.45,25.9,26.15,.5);arch(f,u,26.15,26.15,.5,.25,.3,8)
      for(const s of [-1,1]){scroll(s,5.9,17.1,4,20);scroll(s,3.4,21.1,2.1,23.5);scroll(s,1.55,24.5,.95,25.8);for(const b of [17.6,19.4,21.8,25.1])w(s*(b<20?.98:b<24?.98:.6)-.09,s*(b<20?.98:b<24?.98:.6)+.09,b,b+.7,.22)}
      spike(f,u-6.3,.05,16.9,3.9);spike(f,u+6.3,.05,16.9,3.9);spike(f,u-3.8,.1,20.85,3.2);spike(f,u+3.8,.1,20.85,3.2);spike(f,u-2.05,.1,24.28,2.7);spike(f,u+2.05,.1,24.28,2.7);spike(f,u-1.2,.1,26.15,2.4);spike(f,u+1.2,.1,26.15,2.4);spike(f,u,.1,26.9,3.4)
    })
    loose(DARK,PLAIN,()=>{for(const a of [-2.5,2.5]){block(f,u+a-.42,u+a+.42,17.5,19.2,.16);arch(f,u+a,19.2,19.2,.08,.34,.16,8)}});loose(PALE,PLAIN,()=>{for(const a of [-2.5,2.5])for(let i=0;i<5;i++){const t=.4+i*.58;k.beam(spot(f,u+a,.2,19.2),spot(f,u+a+Math.cos(t)*.4,.2,19.2+Math.sin(t)*.4),.09,.06)}})
    k.using({ink:LEAD,kind:SLATE},()=>{const top=[spot(f,u,-.3,RIDGE),spot(f,u,-back,RIDGE)];k.polygon([spot(f,u-6.7,-.3,EAVES),top[0],top[1]]);k.polygon([spot(f,u+6.7,-.3,EAVES),top[1],top[0]])})
  }
  /** A dormer on the slope of the wings. */
  function dormer(f,u,o,w,h){
    const y=EAVES-o*1.46,b=(y+h-EAVES)/-1.46-.3,t=y+h
    loose(LEAD,PLAIN,()=>block(f,u-w/2,u+w/2,y-.2,t,o,b));loose('#2f353b',GLASS,()=>block(f,u-w/2+.16,u+w/2-.16,y+.16,t-.14,o+.03,o-.1));loose(RIB,PLAIN,()=>{block(f,u-.03,u+.03,y+.16,t-.14,o+.05,o);for(const s of [-1,1])block(f,u+s*(w/2-.1)-.06,u+s*(w/2-.1)+.06,y,t,o+.05,o)})
    loose(LEAD,SLATE,()=>{const a=w/2+.22,q=t+w*.42,P=(c,d,e)=>spot(f,u+c,d,e),r=P(0,o-.4,q),s=P(0,b-w*.35,q);k.polygon([P(-a,o+.25,t),P(a,o+.25,t),r]);k.quad(P(a,o+.25,t),P(a,b,t),s,r);k.quad(P(-a,b,t),P(-a,o+.25,t),r,s)})
  }
  const pipes=(f,us,y0=0)=>loose('#59635e',IRON,()=>{for(const u of us){block(f,u-.09,u+.09,y0,15.9,.22,.04);block(f,u-.2,u+.2,15.6,16.2,.34,.02)}})
  /** A gate between two pairs of columns, with a balcony. */
  function portal(f,u,y){
    loose(TRIM,PLAIN,()=>{arch(f,u,y,y+3,1.62,.45,.3,12);for(const s of [-1,1]){for(const a of [2.45,3.3]){block(f,u+s*a-.42,u+s*a+.42,y,y+1,1.15);pillar(f,u+s*a,.72,.28,y+1,y+4.9,{ink:TRIM});for(const b of [1.9,2.8,3.7])cone(f.at(u+s*a,.72),.36,.36,y+b,y+b+.35,10)}block(f,u+s*2.88-.95,u+s*2.88+.95,y+4.9,y+5.2,1.25)}block(f,u-3.9,u+3.9,y+5.2,y+5.55,1.2);block(f,u-4.1,u+4.1,y+5.55,y+5.8,1.5)})
    loose('#3e4144',IRON,()=>{block(f,u-4,u+4,y+6.75,y+6.83,1.42,1.36);for(let a=-4;a<=4;a+=.27)block(f,u+a-.02,u+a+.02,y+5.8,y+6.8,1.41,1.37);for(const s of [-4,4])for(let o=.1;o<1.4;o+=.3)block(f,u+s-.02,u+s+.02,y+5.8,y+6.8,o+.03,o)})
    return [[f.at(u),y,'round',3.24,4.62,6.9,'open']]
  }
  const over=[[5.55],[10.9],[EAVES-.35,1]],line=(a,b,s)=>Array.from({length:Math.round((b-a)/s)+1},(_,i)=>a+i*s)
  const roof=(a,b,c,d)=>k.using({ink:LEAD,kind:SLATE},()=>k.quad(p3(...a),p3(...b),p3(...c),p3(...d)))

  item(['Palace','Schloss'],['Four wings of red sandstone around a square court, built from 1605 to 1614 by Georg Ridinger. On each front stands a gable, at each corner a tower.','Vier Flügel aus rotem Sandstein um einen quadratischen Hof, von 1605 bis 1614 nach Plänen von Georg Ridinger gebaut. Jede Front hat einen Giebel, jede Ecke einen Turm.'],()=>{
    // The four fronts outside. Along each of them u runs from tower to tower, c is its middle.
    const outside=[[[-30.6,40],[30.4,40],'gate'],[[39.15,31.7],[39.15,-31.7],'gate'],[[30.4,-38.6],[-30.6,-38.6],'keep'],[[-39.2,-31.7],[-39.2,31.7],'river']]
    for(const [a,b,kind] of outside){
      const f=G(a,b),L=f.long,c=kind==='gate'&&a[1]>39?30.6:kind==='gate'?31.2:kind==='keep'?L/2:31.4,us=line(-6,6,1).map(i=>c+i*4.72).filter(u=>u>1.3&&u<L-1.3),list=[...row(f,12,us,1.75,2.75,'gable')],base=kind==='river'?-4.4:0
      if(kind==='gate'){list.push(...row(f,6.7,us.filter(u=>u!==c),1.75,2.85,'bow'),...row(f,1.5,us.filter(u=>Math.abs(u-c)>5),1.75,2.6,'gable'),...portal(f,c,.05),...pane(f,c,6.05,.8,3.4,{frame:.24,n:2,gap:.14,bars:[2,4]}))}
      else if(kind==='keep'){const g=34.6;list.push(...row(f,6.7,us,1.75,2.85,'bow'),...row(f,1.5,us.filter(u=>Math.abs(u-g)>3),1.75,2.6,'gable'),[f.at(g),.3,'round',2.7,4.2,6.85,'open']);loose(TRIM,PLAIN,()=>arch(f,g,.3,3.1,1.36,.45,.2,12))}
      else list.push(...row(f,6.7,us,1.75,2.85,'bow'),...row(f,1.5,us,1.75,2.6,'gable'),...us.flatMap(u=>vent(f,u,-1.6)))
      wall(RED,ASHLAR,f,[[0,FOOT],[L,FOOT],[L,EAVES],[0,EAVES]],list);cornices(f,0,L,[...over,...kind==='river'?[[.35]]:[]]);pipes(f,[2.4,c-7.1,c+7.1,L-2.4],base)
      if(kind!=='keep')gable(f,c)
      const near=u=>kind!=='keep'&&Math.abs(u-c)<7.4;for(const u of us)if(!near(u))dormer(f,u,-.75,1.35,1.5);for(const u of us.slice(1).map((v,i)=>(v+us[i])/2))if(!near(u)||Math.abs(u-c)>5.6)dormer(f,u,-3.3,.95,1)
    }
    // The court.
    const court=[[[25.8,26.5],[-25.8,26.5]],[[-25.8,26.5],[-25.8,-24.9]],[[25.8,-24.9],[25.8,26.5]]]
    court.forEach(([a,b],i)=>{
      const f=G(a,b),L=f.long,c=i===0?25.8:i===1?26.8:25.6,gate=i!==1,us=[-3.5,-2.5,-1.5,-.5,.5,1.5,2.5,3.5].map(n=>c+n*5.1),list=[...row(f,12,us,1.75,2.75,'gable'),...row(f,6.7,us,1.75,2.85,'bow')],o=(u,y,w,h,kind='rect')=>{loose(TRIM,PLAIN,()=>{if(kind==='rect'){block(f,u-w/2-.25,u-w/2,y,y+h+.22,.1);block(f,u+w/2,u+w/2+.25,y,y+h+.22,.1);block(f,u-w/2-.25,u+w/2+.25,y+h,y+h+.25,.1);block(f,u-w/2-.4,u+w/2+.4,y+h+.4,y+h+.6,.25)}else arch(f,u,y,y+h-w/2,w/2,.35,.12,10)});return [[f.at(u),y,kind,w,h,.4,'door']]}
      list.push(...o(us[1]-1.2,.55,1.15,2.4),...win(f,us[0],1.4,1.7,2.4),...win(f,us[7],1.4,1.7,2.4),...o(us[6]+1.4,.55,1.1,2.4),...vent(f,us[1]+1.6,.8),...vent(f,us[6]-1.2,.8))
      if(gate){list.push([f.at(c),.55,'round',3.24,4.2,6.7,'open'],...win(f,us[2]-.6,1.4,1.7,2.4),...win(f,us[5]+.6,1.4,1.7,2.4));loose(TRIM,PLAIN,()=>{arch(f,c,.55,3.13,1.62,.45,.25,12);for(const s of [-1,1]){block(f,c+s*2.75-.5,c+s*2.75+.5,.4,5.2,.5);for(const y of [1.2,2.4,3.6])block(f,c+s*2.75-.6,c+s*2.75+.6,y,y+.5,.6)}block(f,c-3.4,c+3.4,5.2,5.55,.6);block(f,c-3.6,c+3.6,5.55,5.75,.75)})}
      else list.push(...o(us[3]-1.2,.55,2.5,3,'round'),...o(us[4]-1.3,.55,1.15,2.4),...win(f,us[4]+2.6,1.4,2,2.8),...o(us[5]+1.8,.55,1.1,2.4))
      wall(RED,ASHLAR,f,[[0,-1],[L,-1],[L,EAVES],[0,EAVES]],list);cornices(f,0,L,[...over]);pipes(f,[us[0]+2.6,us[6]+2.5],.5);gable(f,c)
      for(const u of us)if(Math.abs(u-c)>7.4)dormer(f,u,-.75,1.35,1.5);for(const n of [-3,-2,-1.45,1.45,2,3])dormer(f,c+n*5.1,-3.3,.95,1)
    })
    // The wing with the chapel and the old keep.
    {
      const f=G([-25.8,-24.9],[25.8,-24.9]),u=p=>p+25.8,L=f.long,up=[-19,-14.1,-9.2,-4.2,16.4].map(u),list=[...row(f,12,up,1.75,2.75,'gable'),...win(f,u(-19),6.7,1.75,2.85,'bow'),...win(f,u(-4.2),6.7,1.75,2.85,'bow'),...win(f,u(16.4),6.7,1.75,2.85,'bow')]
      for(const p of [-14.1,-9.2]){list.push(...pane(f,u(p),2.5,.95,7.2,{frame:.26,n:2,gap:.18,bars:[3,9],deep:.35}));loose(TRIM,PLAIN,()=>{const c=u(p);block(f,c-1.05,c+1.05,5.4,5.65,.02);block(f,c-1.05,c+1.05,7.6,7.8,.02);block(f,c-1.35,c+1.35,9.95,10.15,.16);const g=Array.from({length:9},(_,i)=>{const t=i/4-1;return [c+t*1.4,10.15+.55*(1-t*t)]});g.slice(1).forEach(([a,b],i)=>k.beam(spot(f,g[i][0],.14,g[i][1]),spot(f,a,.14,b),.28,.14))})}
      list.push([f.at(u(-4.2)),.55,'round',2.7,4,6.85,'open'],[f.at(u(-19)),.75,'round',1.6,3.1,.5,'door'],[f.at(u(16.4)),1,'round',2,2.6,.4,'pane'],...vent(f,u(-11.6),.8))
      wall(RED,ASHLAR,f,[[0,-1],[L,-1],[L,EAVES],[0,EAVES]],list);cornices(f,0,L,over);pipes(f,[u(-11.7)],.5);for(const p of [-19,-14.1,-9.2,-4.2,16.4])dormer(f,u(p),-.75,1.35,1.5);for(const p of [-16.5,-11.6,-6.7,18.5])dormer(f,u(p),-3.3,.95,1)
      loose(TRIM,PLAIN,()=>{
        const a=u(-4.2);for(const s of [-1,1]){block(f,a+s*1.95-.45,a+s*1.95+.45,.4,4.9,.5);for(let y=.9;y<4.6;y+=.9)block(f,a+s*1.95-.55,a+s*1.95+.55,y,y+.45,.62)}arch(f,a,.55,3.2,1.36,.4,.3,12);block(f,a-2.6,a+2.6,4.9,5.4,.65)
        const c=u(-19);arch(f,c,.75,3.05,.82,.3,.2,10);for(const s of [-1,1])for(const d of [1.35,2]){block(f,c+s*d-.28,c+s*d+.28,.45,1.5,.75);pillar(f,c+s*d,.45,.18,1.5,3.9,{ink:TRIM})}block(f,c-2.4,c+2.4,3.9,4.3,.85);block(f,c-1.5,c+1.5,4.3,5.9,.3);const g=Array.from({length:11},(_,i)=>{const t=i/5-1;return [c+t*2.4,4.35+1.5*Math.sqrt(Math.max(0,1-t*t))]});g.slice(1).forEach(([p,q],i)=>k.beam(spot(f,g[i][0],.3,g[i][1]),spot(f,p,.3,q),.75,.22));block(f,c-.35,c+.35,5.9,6.3,.5)
      });loose(PALE,PLAIN,()=>block(f,u(-19)-.95,u(-19)+.95,4.4,5.5,.4));for(const [d,y,h] of [[0,6.3,1.3],[-1.7,5.2,1],[1.7,5.2,1]])figure(...spot(f,u(-19)+d,.4,y),h,{ink:PALE,turn:f.turn,n:6})
    }
    // Roofs of the wings: outside and inside of each.
    const o=.4,e=EAVES-.45;roof([-40.5,40+o,e],[40.5,40+o,e],[32.45,33.3,RIDGE],[-32.55,33.3,RIDGE]);roof([25.8-o,26.5-o,e],[-25.8+o,26.5-o,e],[-32.55,33.3,RIDGE],[32.45,33.3,RIDGE]);roof([39.15+o,40.5,e],[39.15+o,-39,e],[32.45,-31.6,RIDGE],[32.45,33.3,RIDGE]);roof([25.8-o,-24.9+o,e],[25.8-o,26.5-o,e],[32.45,33.3,RIDGE],[32.45,-31.6,RIDGE])
    roof([40.5,-38.6-o,e],[-40.5,-38.6-o,e],[-32.55,-31.6,RIDGE],[32.45,-31.6,RIDGE]);roof([-25.8+o,-24.9+o,e],[25.8-o,-24.9+o,e],[32.45,-31.6,RIDGE],[-32.55,-31.6,RIDGE]);roof([-39.2-o,-39,e],[-39.2-o,40.5,e],[-32.55,33.3,RIDGE],[-32.55,-31.6,RIDGE]);roof([-25.8+o,26.5-o,e],[-25.8+o,-24.9+o,e],[-32.55,-31.6,RIDGE],[-32.55,33.3,RIDGE])
    loose('#8b9296',PLAIN,()=>{const c=[[-32.55,33.3],[32.45,33.3],[32.45,-31.6],[-32.55,-31.6]];c.forEach((a,i)=>k.beam(p3(...a,RIDGE+.05),p3(...c[(i+1)%4],RIDGE+.05),.3,.16))});for(const [p,q] of [[-31.7,12],[-31.7,-14],[31.6,17],[31.6,-16],[-15,32.5],[17,32.5]]){loose('#cfc8bc',PLAIN,()=>k.box(G([p,q],[p+1,q]).frame(0),.95,.75,24.5,27.4));loose('#8f8a80',PLAIN,()=>k.box(G([p,q],[p+1,q]).frame(0),1.15,.95,27.3,27.5))}
    // The little bell on the ridge by the keep.
    {const c=at(-4.6,-31.6);loose(LEAD,PLAIN,()=>{cone(c,.8,.7,25.8,26.6,8);for(const [x,z] of arc(...c,.55,0,360,6))k.cone(x,z,.09,.09,26.6,28.6,5)});cupola(...c,[[.95,28.5],[.85,29.1],[.95,29.6],[.55,30.4],[.12,30.9],[.05,31.6]],{ink:'#3f4347'});loose('#6d6a50',IRON,()=>cone(c,.32,.14,27.1,27.7,9));finial(c[0],31.5,c[1],2.4)}
  })
  for(const c of TOWERS)tower(...c)
  for(const c of TURRETS)turret(...c)
  keep()
  outside()

  function item(name,text,draw){k.using({item:{name,text}},draw)}
  function tower(p,q){
    const h=6.2,R=[[p-h,q+h],[p+h,q+h],[p+h,q-h],[p-h,q-h]],[sx,sz]=[Math.sign(p),Math.sign(q)],c=at(p,q),y27=27.2
    item(['Corner tower','Eckturm'],['One of four equal towers with a gallery, an eight-sided storey and a lantern.','Einer von vier gleichen Türmen mit Umgang, achteckigem Geschoss und Laterne.'],()=>{
      R.forEach((a,j)=>{
        const f=G(a,R[(j+1)%4]),L=f.long,free=j===(sz>0?0:2)||j===(sx>0?1:3),us=[3.55,8.85],inner=j===(sz>0?2:0)?(sx>0?[8.85]:[3.55]):(sz>0?[3.55]:[8.85]),list=[]
        const lowSide=sx<0&&free&&j===3
        if(free)list.push(...row(f,1.5,us,1.7,2.6,'gable'),...row(f,6.7,us,1.7,2.85,'bow'),...row(f,12,us,1.7,2.75,'gable'),...lowSide?us.flatMap(u=>vent(f,u,-1.6)):[])
        for(const y of [17.45,21,24.3])list.push(...row(f,y,free||y>21?us:inner,1.6,1.75,'ears'))
        wall(RED,ASHLAR,f,[[0,FOOT],[L,FOOT],[L,y27],[0,y27]],list);cornices(f,0,L,free?[[5.55],[10.9],[16.05],[19.9],[23.35]]:[[19.9],[23.35]])
        quoins(f,0,free?.2:16.5,26.2,{ink:DARK,w:.95,h:.5,out:.07});quoins(f,L,free?.2:16.5,26.2,{ink:DARK,w:.95,h:.5,out:.07})
        // Heads and consoles below the gallery.
        loose(TRIM,PLAIN,()=>{for(let n=0;n<9;n++){const u=.3+n*(L-.6)/8;block(f,u-.24,u+.24,26.2,27.1,.85,-.05,.2);if(n<8)block(f,u+.6,u+.95,26.55,27.1,.6,-.05,.15)}ledge(f,0,L,27.05,.3,.95)});loose('#8d8176',PAVING,()=>k.quad(spot(f,-.9,.9,27.36),spot(f,L+.9,.9,27.36),spot(f,L,-1.2,27.36),spot(f,0,-1.2,27.36)))
        balustrade(f,-.7,L+.7,27.35,{h:1.05,every:2.25,step:.36,out:.7,ink:TRIM})
        const g=G(R[j].map((v,n)=>v+(n?-Math.sign(R[j][1]-q):-Math.sign(R[j][0]-p))*.75),R[(j+1)%4].map((v,n)=>v+(n?-Math.sign(R[(j+1)%4][1]-q):-Math.sign(R[(j+1)%4][0]-p))*.75)),l=g.long
        wall(RED,ASHLAR,g,[[0,27],[l,27],[l,31.6],[0,31.6]],win(g,l/2,28.6,1.6,1.75,'ears'));quoins(g,0,27.4,31.4,{ink:DARK,w:.9,h:.5});quoins(g,l,27.4,31.4,{ink:DARK,w:.9,h:.5});cornices(g,0,l,[[31.5,1]])
        // Stone slopes over the corners, each with a vase.
        const C=g.at(0),b=TURNS[j],[V,W]=[-22.5,22.5].map(e=>spin(c,5.95,b+e)),M=spin(c,5.6,b),N=spin(c,6.5,b),y=31.75
        loose('#8f7f70',ASHLAR,()=>{k.polygon([[W[0],y,W[1]],[C[0],y,C[1]],[M[0],33.9,M[1]]]);k.polygon([[C[0],y,C[1]],[V[0],y,V[1]],[M[0],33.9,M[1]]])})
        loose(TRIM,PLAIN,()=>{k.box(frame(...N,f.turn),.7,.7,32,33.1);cone(N,.2,.42,33.1,33.7,8);cone(N,.42,.1,33.7,34.4,8)})
      })
      const t=TURN+22.5,oct=arc(...c,5.95,t,t+360,8);k.using({ink:RED,kind:ASHLAR},()=>k.solid(oct,31.5,35.2));k.using({ink:'#8d8176',kind:PAVING},()=>k.solid(arc(...c,7,TURN+45,TURN+405,4),31.3,31.75))
      oct.forEach((a,j)=>{const b=oct[(j+1)%8],f=F(b,a),L=f.long;quoins(f,0,31.8,34.6,{ink:DARK,w:.6,h:.45});quoins(f,L,31.8,34.6,{ink:DARK,w:.6,h:.45});loose(TRIM,PLAIN,()=>{ledge(f,0,L,34.75,.2,.3);ledge(f,0,L,34.95,.28,.62);for(let u=.2;u<L;u+=.42)block(f,u,u+.2,34.5,34.75,.22)});if(j%2)win(f,L/2,32.3,1.5,1.75,'ears').forEach(([[x,z],y,,w,h])=>loose('#363e45',GLASS,()=>{const u=(x-f.at(0)[0])*f.d[0]+(z-f.at(0)[1])*f.d[1];block(f,u-w/2,u+w/2,y,y+h,.02,-.1)}))})
      cupola(...c,[[6.75,35.2],[6.2,35.7],[5.95,36.9],[5.5,38.2],[4.7,39.4],[3.7,40.3],[3.35,40.7]],{turn:t,ink:LEAD,ribs:RIB})
      for(let b=0;b<8;b++){const f=side(...c,5.4,TURN+b*45,1);loose(LEAD,PLAIN,()=>block(f,.1,.9,36.6,37.6,.35,-1));loose('#2f353b',PLAIN,()=>block(f,.25,.75,36.75,37.4,.38));loose(RIB,PLAIN,()=>k.polygon([spot(f,-.05,.42,37.55),spot(f,1.05,.42,37.55),spot(f,.5,.42,38.1)]))}
      loose(LEAD,SLATE,()=>k.solid(arc(...c,3.2,t,t+360,8),40.6,41.5));loose(LEAD,PLAIN,()=>{k.solid(arc(...c,3.4,t,t+360,8),41.4,41.6);const P=arc(...c,2.75,t,t+360,8);for(const [x,z] of P)k.cone(x,z,.2,.17,41.6,43.7,8);P.forEach((a,j)=>{const f=F(P[(j+1)%8],a);arch(f,f.long/2,43.1,43.1,.72,.35,.08,8);block(f,0,f.long,43.8,44.2,.12,-.14)});k.cone(...c,.35,.35,41.6,44,8)})
      cupola(...c,[[3.75,44],[3.6,44.25],[2.75,44.7],[2.75,45.6],[2.4,46.7],[1.6,47.5],[.55,47.95],[.3,49],[.14,51.3]],{turn:t,ink:LEAD,ribs:RIB});loose('#5f7f70',IRON,()=>{cone(c,.15,.48,51.1,51.5,10);cone(c,.48,.48,51.5,51.75,10);cone(c,.48,.08,51.75,52.15,10);cone(c,.07,.04,52.1,57,6)});loose('#3d4245',IRON,()=>{for(let n=0;n<6;n++){const a=n/6*6.2832;k.beam([c[0],54.2,c[1]],[c[0]+Math.sin(a)*.45*A,54.2+Math.cos(a)*.45,c[1]-Math.sin(a)*.45*B],.06)}const f=frame(...c,70);k.plate(f,[[.05,56],[1,56.05],[.8,56.3],[1,56.6],[.05,56.6]],[],.05)})
    })
  }
  function turret(p,q){
    const c=at(p,q),t=TURN+22.5,O=arc(...c,3.5,t,t+360,8)
    item(['Stair tower','Treppenturm'],['A spiral staircase in each corner of the court leads to the rooms.','In jeder Ecke des Hofes führt eine Wendeltreppe zu den Räumen.'],()=>{
      O.forEach((a,j)=>{const f=F(O[(j+1)%8],a),L=f.long,[x,z]=f.at(L/2,1.2),P=(x-X)*A+(z-Z)*B,Q=-(x-X)*B+(z-Z)*A,open=Math.abs(P)<25.6&&Q>-24.7&&Q<26.3
        const list=open?[...win(f,L/2,12.1,1.35,2.6,'gable'),...win(f,L/2,6.8,1.35,2.7,'bow'),...j%2?win(f,L/2,1.6,1.3,2.4):[[f.at(L/2),.55,'round',1.25,2.7,.5,'door']]]:[];if(open||Math.abs(P)<26.5)list.push(...win(f,L/2,17.6,1.35,2,'ears'))
        wall(RED,ASHLAR,f,[[0,open?-1:12],[L,open?-1:12],[L,21.3],[0,21.3]],list);cornices(f,0,L,open?[[5.55],[10.9],[16.1],[20.9,1]]:[[20.9,1]]);quoins(f,0,open?.6:17,20.6,{ink:DARK,w:.5,h:.48});quoins(f,L,open?.6:17,20.6,{ink:DARK,w:.5,h:.48})
        if(open&&!(j%2))loose(TRIM,PLAIN,()=>{for(const s of [-1,1])block(f,L/2+s*.95-.2,L/2+s*.95+.2,.4,3.6,.35);arch(f,L/2,.55,2.65,.64,.2,.2,8);block(f,L/2-1.25,L/2+1.25,3.6,4,.45);k.polygon([spot(f,L/2-1.2,.4,4),spot(f,L/2+1.2,.4,4),spot(f,L/2,.2,4.9)])})
      })
      cupola(...c,[[4.05,21.25],[3.6,21.7],[3.55,22.7],[3.1,23.9],[2.1,24.9],[1.1,25.6],[.5,26.5],[.22,27.8],[.08,29.2]],{turn:t,ink:LEAD,ribs:RIB});finial(c[0],29,c[1],2.6);for(let b=0;b<8;b+=2){const f=side(...c,2.95,TURN+b*45,.8);loose(LEAD,PLAIN,()=>block(f,.05,.75,22.6,23.4,.35,-.8));loose(RIB,PLAIN,()=>block(f,.2,.6,22.75,23.2,.38))}
    })
  }
  function keep(){
    item(['Keep','Bergfried'],['The tower of the old castle of the 14th century. The castle burned in the war of 1552; the architect built the tower into the new palace.','Der Turm der alten Burg des 14. Jahrhunderts. Sie brannte im Krieg von 1552, und der Baumeister fügte den Turm in das neue Schloss ein.'],()=>{
      const R=[[-1,-18.6],[11.9,-18.6],[11.9,-31.6],[-1,-31.6]],top=32.5
      R.forEach((a,j)=>{
        const f=G(a,R[(j+1)%4]),L=f.long,c=j?L/2:7.3,list=[];if(j!==2)for(const [y,h,t] of [[7,2.7,'gable'],[12.2,2.7,'gable'],[17.4,2,'ears'],[21.6,2,'ears'],[25.9,2,'ears']])if(j===0||y>21)list.push(...win(f,c,y,1.75,h,t))
        if(!j){list.push([f.at(c-.1),.55,'round',1.6,3.8,.6,'door']);loose(TRIM,PLAIN,()=>arch(f,c-.1,.55,3.55,.82,.3,.12,10));loose(PALE,PLAIN,()=>{block(f,2.4,3.1,2.8,5,.1);block(f,3.6,4.3,1.6,4.2,.12);block(f,2.2,3.7,2.2,2.6,.14);block(f,4.8,5.3,1.4,2.6,.1)})}
        wall(OCHRE,PLASTER,f,[[0,j?14:-1],[L,j?14:-1],[L,top],[0,top]],list);for(const u of [0,L])quoins(f,u,j?16.5:.6,24.2,{ink:TRIM,w:1,h:.55,out:.06});loose(TRIM,PLAIN,()=>ledge(f,0,L,top-.25,.25,.15))
      })
      const S=[[2.6,-25],[8.3,-25]],[a,b,c,d]=[[-1.5,-18.1],[12.4,-18.1],[12.4,-32.1],[-1.5,-32.1]];const P=(v,y)=>p3(...v,y);k.using({ink:LEAD,kind:SLATE},()=>{k.quad(P(a,32.3),P(b,32.3),P(S[1],46.4),P(S[0],46.4));k.quad(P(c,32.3),P(d,32.3),P(S[0],46.4),P(S[1],46.4));k.polygon([P(b,32.3),P(c,32.3),P(S[1],46.4)]);k.polygon([P(d,32.3),P(a,32.3),P(S[0],46.4)])});loose(RIB,PLAIN,()=>{for(const [v,s] of [[a,0],[b,1],[c,1],[d,0]])k.beam(P(v,32.4),P(S[s],46.5),.18,.12);k.beam(P(S[0],46.5),P(S[1],46.5),.3,.18)});for(const s of S)finial(at(...s)[0],46.4,at(...s)[1],4.4)
      const f=G([-1,-18.6],[11.9,-18.6]),g=G([11.9,-31.6],[-1,-31.6]);for(const h of [f,g])for(const [u,o,w] of [[4,-1.7,1.1],[6.4,-1,1.5],[9,-1.7,1.1],[5,-3,1],[8,-3,1],[6.5,-4.4,.9]]){const y=32.3-(o-.5)*2.05,e=w*.85;loose(LEAD,PLAIN,()=>block(h,u-w/2,u+w/2,y-.6,y+e,o+.3,o-e/2));loose('#2f353b',PLAIN,()=>block(h,u-w/2+.15,u+w/2-.15,y,y+e-.12,o+.34,o+.2));loose(LEAD,SLATE,()=>{const q=(c,d,z)=>spot(h,u+c,d,z);k.polygon([q(-w*.65,o+.5,y+e),q(w*.65,o+.5,y+e),q(0,o+.1,y+e+.55)]);k.quad(q(w*.65,o+.5,y+e),q(w*.65,o-w*.5,y+e),q(0,o-w*.8,y+e+.55),q(0,o+.1,y+e+.55));k.quad(q(-w*.65,o-w*.5,y+e),q(-w*.65,o+.5,y+e),q(0,o+.1,y+e+.55),q(0,o-w*.8,y+e+.55))})}
      // Four round turrets on slender strips.
      for(const [u,v] of [[-.9,-18.7],[11.8,-18.7],[11.8,-31.5],[-.9,-31.5]]){const e=at(u,v);k.using({ink:OCHRE,kind:PLASTER},()=>k.cone(...e,1.42,1.42,30.2,35,16));loose(TRIM,PLAIN,()=>{k.cone(...e,.55,.55,24.2,28.6,10);k.cone(...e,.15,.62,23.2,24.3,10);k.cone(...e,.6,1.55,28.6,30.1,14);k.cone(...e,1.55,1.55,30.1,30.35,16);k.cone(...e,1.6,1.6,34.8,35.05,16)});cupola(...e,[[1.85,35],[1.45,35.7],[.05,40]],{turn:TURN+22.5,ink:LEAD,ribs:RIB});finial(e[0],39.9,e[1],2.4);for(const w of [0,90,180,270]){const h=side(...e,1.4,TURN+w,.6);loose(TRIM,PLAIN,()=>block(h,.08,.52,32.2,33,.05));loose('#2f353b',PLAIN,()=>block(h,.17,.43,32.3,32.9,.08))}}
    })
  }
  function outside(){
    const paving=(ink,ring,y)=>k.using({ink,kind:PAVING},()=>k.quad(...ring.map(([p,q,h=y])=>p3(p,q,h))))
    paving('#a89886',[[-25.6,26.3],[25.6,26.3],[25.6,-24.7],[-25.6,-24.7]],.55);paving('#8c867b',[[39.2,31],[53,31],[53,-31,.1],[39.2,-31,.35]],.1);paving('#8c867b',[[-28,-38.7],[30,-38.7],[30,-57,-.9],[-28,-57,.25]],.3)
    // Bridge over the ditch to the gate.
    item(['Bridge over the ditch','Brücke über den Graben'],['The way from the town into the court.','Der Weg von der Stadt in den Hof.'],()=>{
      const w=G([-3,40],[-3,60.5]),e=G([3,60.5],[3,40]),L=w.long,hole=f=>[4.4,10.2,16].map(u=>[f.at(u),-6,'round',4.2,4.9,5.9,'open']);for(const f of [w,e]){wall(RED,RUBBLE,f,[[0,-6.5],[L,-6.5],[L,.05],[0,.05]],hole(f));k.using({ink:RED,kind:ASHLAR},()=>block(f,0,L,0,1,0,-.4));loose(TRIM,PLAIN,()=>{block(f,0,L,1,1.18,.08,-.48);for(const u of [4.4,10.2,16])arch(f,u,-3.4,-3.2,2.12,.4,.08,10)})}paving('#8c867b',[[-3,60.6],[3,60.6],[3,39.9],[-3,39.9]],.06)
    })
    // Walls of the ditch and of the terraces.
    const stay=(path,{ink=RED,lean=.8,rim=.95,deep=1}={})=>{for(let i=1;i<path.length;i++){const [a,b]=[path[i-1],path[i]],f=G(a,b),L=f.long,q=(u,o,y)=>spot(f,u,o,y);k.using({ink,kind:RUBBLE},()=>{k.quad(q(0,lean,a[3]),q(L,lean,b[3]),q(L,0,b[2]),q(0,0,a[2]));for(const [u,c] of [[0,a],[L,b]]){const r=[q(u,lean,c[3]),q(u,0,c[2]),q(u,-deep,c[2]),q(u,-deep,c[3])];k.polygon(u?r.reverse():r)}});k.using({ink,kind:ASHLAR},()=>k.solid([f.at(0,0),f.at(L,0),f.at(L,-.6),f.at(0,-.6)],Math.min(a[2],b[2])-.6,Math.max(a[2],b[2])+rim));loose(TRIM,PLAIN,()=>{block(f,0,L,a[2]-.15,a[2]+.1,.18);block(f,-.05,L+.05,Math.max(a[2],b[2])+rim,Math.max(a[2],b[2])+rim+.18,.12,-.72)})}}
    item(['Terrace over the Main','Terrasse über dem Main'],['A wall about 13 metres high carries the garden before the river front.','Eine etwa 13 Meter hohe Mauer trägt den Garten vor der Flussseite.'],()=>{
      stay([[-62.7,-66.5,-4.4,-17.8],[-61.1,-16.2,-4.4,-17.8],[-60.2,-.6,-4.4,-17.8],[-59.8,32.8,-4.4,-17.8],[-58.6,63.4,-4.4,-17.8]],{lean:1.4,rim:.85});stay([[-58.6,63.4,-4.4,-17.4],[-46.3,63.7,-.6,-8]],{lean:.8});for(const q of [-52,-34,-8,14,46]){const f=G([-62.2+(q+66)*.03,q-1],[-62.2+(q+66)*.03,q+1]);k.using({ink:RED,kind:ASHLAR},()=>block(f,0,2,-17.8,-6.5,1.6,-.6,2.6))}
    })
    stay([[42.2,60.5,-.4,-6],[-46,60.5,-.4,-6]],{lean:.3});stay([[42.3,44.6,-.4,-6],[42.3,60.5,-.4,-6]].reverse(),{lean:.2});stay([[36,-59.5,-1,-6.6],[4,-59,-.1,-6.2],[-29,-58,.2,-6]],{lean:.8});stay([[-29.4,-58,.2,-4.8],[-29.4,-44.2,.2,-4.8]],{lean:.3})
    stay([[53.2,30.8,.4,-2.4],[53.2,-28.4,.4,-2.4]],{lean:.2,rim:1});stay([[59.6,-28.6,.4,-2.2],[60.8,-57,.4,-5]],{lean:.2,rim:1})
    // Lawns in the ditch keep their hedges and roses.
    loose('#4a6a37',LEAVES,()=>{for(const [a,b] of [[[-26,57.5],[-6,57.5]],[[6,57.5],[38,57.5]]]){const f=G(a,b);block(f,0,f.long,-5.6,-4.6,.6)}});loose('#6d4a38',WOOD,()=>{for(const q of [-20,-6,8,22]){const f=G([-57,q],[-57,q+2]);block(f,0,1.8,-3.9,-3.8,.25,-.2);block(f,0,1.8,-3.6,-3.2,-.2,-.26);for(const u of [.2,1.6])block(f,u-.05,u+.05,-4.4,-3.85,.2,-.15)}})
  }
}

export const castle=surveyed({
  id:'johannisburg',name:['Johannisburg Palace','Schloss Johannisburg'],place:['Germany','Deutschland'],spot:[9.14167,49.97603],zero:131,survey:110,
  clear:(x,z)=>{const [p,q]=[(x-X)*A+(z-Z)*B,(z-Z)*A-(x-X)*B];return Math.abs(p)<9&&q>38&&q<66||Math.abs(p)<44&&Math.abs(q)<45},
  level:[strip([-62.7,-66.5],[-61.1,-16.2],-17.8,-2,5),strip([-61.1,-16.2],[-59.8,32.8],-17.8,-2,5),strip([-59.8,32.8],[-58.6,63.4],-17.8,-2,5),[field([-40,-25.5],[26.5,-25.5],[26.5,27],[-26.5,27],[-26.5,-25.5]),.3]],
  look:{wall:[RED,ASHLAR],trim:TRIM,windows:{wide:1.1,high:1.5,every:3.6,story:3.2},dormers:false,parts:[[0,-45,{skip:true}],[-60,0,{skip:true}],[30,78,{skip:true}]]},more,
  about:['The ground, the ground plan and most roofs come from the official 3D survey of today. Walls, gables, towers and the court are drawn by hand after photographs; small heights and carvings are estimated. The survey does not show the inside.','Gelände, Grundriss und die meisten Dächer stammen aus der amtlichen 3D-Vermessung von heute. Mauern, Giebel, Türme und der Hof sind von Hand nach Fotografien gezeichnet, kleine Höhen und Bildwerke sind geschätzt. Das Innere zeigt die Vermessung nicht.'],
  stages:[[2025,['Today','Heute'],['The second residence of the archbishops of Mainz above the Main, rebuilt after the war.','Die zweite Residenz der Mainzer Erzbischöfe über dem Main, nach dem Krieg wieder aufgebaut.']]],
  home:[[0,12,4],205,18,210],
  sights:[[['From the Main','Vom Main'],[-10,12,10],225,6,210],[['Court','Hof'],[0,8,0],150,48,130],[['Corner tower','Eckturm'],[46,20,40],140,10,95],[['From above','Von oben'],[0,0,0],160,60,210]],
  story:[['Archbishop Johann Schweikard of Kronberg had the palace built from 1605 where his castle had burned in the war of 1552. Georg Ridinger of Strasbourg planned a square so regular that it looks the same from every side; only the old keep breaks the order. It was consecrated on 17 February 1614.','Erzbischof Johann Schweikard von Kronberg ließ das Schloss ab 1605 dort bauen, wo seine Burg im Krieg von 1552 verbrannt war. Der Straßburger Georg Ridinger plante ein so regelmäßiges Viereck, dass es von jeder Seite gleich aussieht. Nur der alte Bergfried stört die Ordnung. Am 17. Februar 1614 wurde es geweiht.'],
    ['The last elector had the rooms made classical by Emanuel Herigoyen. The palace burned out in 1945 and was rebuilt from 1954 to 1964. It holds paintings of the Cranach workshop and a large collection of cork models of Rome’s ruins.','Der letzte Kurfürst ließ die Räume von Emanuel Herigoyen klassizistisch umgestalten. 1945 brannte das Schloss aus, von 1954 bis 1964 wurde es wieder aufgebaut. Es zeigt Bilder aus der Werkstatt Cranachs und eine große Sammlung von Korkmodellen römischer Ruinen.']],
  sources:[['Bavarian Palace Administration: building history','https://www.schloesser-aschaffenburg.de/deutsch/johannisburg/baugeschichte.htm']]
})
