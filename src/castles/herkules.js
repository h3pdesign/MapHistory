import {pave,surveyed} from './survey.js'
import {face,mason} from './facade.js'
import {parts} from './palace.js'
import {area,ASHLAR,GLASS,grow,PAVING,PLAIN,ROCK,WATER,within} from './kit.js'

// Drawn by hand after photographs, on the measured plan and heights. P(u, v): metres along the axis that runs from the Octagon down
// to the palace, u from the middle of the courtyard, v to the south. Heights are above the water of the Neptune basin, 417 m above the sea.
const TUFF='#a49e92',DARK='#908a7e',CUT='#aca595',PALE='#bdb6a6',COPPER='#93c9b2',DEEP='#74ad97',WHITE='#e9e6dc',FOAM='#dfe8e8'
const C=.99692,S=.07846,P=(u,v)=>[(u-165)*C-v*S,(u-165)*S+v*C],TURN=94.5
const box=(u0,v0,u1,v1)=>[P(u0,v1),P(u1,v1),P(u1,v0),P(u0,v0)],ccw=r=>area(r)>0?[...r].reverse():r
const disc=(u,v,a,b=a,from=0,to=360,n=28)=>Array.from({length:to-from>=360?n:n+1},(_,i)=>{const t=(from+(to-from)*i/n)/57.2958;return P(u+a*Math.cos(t),v+b*Math.sin(t))})
const story=(name,text,from)=>({item:{name,text},...from?{span:[from,1e4]}:{}})
/** Four times the same quarter around the middle of the monument. */
const four=list=>{const all=[[1,1,0],[-1,1,1],[-1,-1,0],[1,-1,1]].flatMap(([a,b,back])=>{const q=list.map(([u,v])=>[u*a,v*b]);return back?q.reverse():q});return ccw(all.map(([u,v])=>P(u-.4,v+.4)))}
const FLOOR=110,ONE=122.3,TWO=128.6,BEAM=137.6,TOP=141,RAIL=142.4
const LOW=four([[36,15],[15,36]]),MID=four([[26.6,9.6],[30.7,14.4],[14.4,30.7],[9.6,26.6]]),HIGH=four([[23.6,8.7],[29.3,13.8],[13.8,29.3],[8.7,23.6]]),COURT=four([[12.4,5.1],[5.1,12.4]])
/** The basin at the foot: two round bays with the pavilion between them, scalloped to the east. */
const lobe=(u,v,r,from,to,n)=>Array.from({length:n+1},(_,i)=>{const t=(from+(to-from)*i/n)/57.2958;return P(u+r*Math.cos(t),v+r*Math.sin(t))})
const BAY=18.5,POOL=[P(312.5,8),P(312.5,-8),...lobe(331,-BAY,18,-215,30,22),...lobe(342.5,0,8.2,-48,48,8),...lobe(331,BAY,18,-30,215,22)]
/** The stretches of the cascade: from, to, height of the paths at both ends; the ponds between them and their water. */
const STRETCHES=[[114,160,66,47.2],[172,215.5,46,31.7],[227.5,270,30.6,18],[281.5,317,16.9,8.4]],PONDS=[[166,46.3],[221.5,30.9],[275.8,17.1]]
const HEAD=disc(102,0,10.4,14.6),TERRACE=box(47,-17.3,75,17.5),SHELF=box(77,-11.5,91,11.5)
const down=(u,[a,b,y0,y1])=>y0+(y1-y0)*(u-a)/(b-a),AXIS=(x,z)=>[(x+0)*C+z*S+165,-x*S+z*C]

function more(k,ground,p,data){
  pave(data,[P(345,-36),P(362,-30),P(374,-19),P(378,0),P(374,19),P(362,30),P(345,36)],(x,z)=>within(POOL,x,z));pave(data,box(36,-14,50,14));pave(data,box(50,-17,75,17));pave(data,box(76,-12,90,12))
  for(const s of [-1,1])pave(data,lobe(331,s*BAY,24.5,s*-150,s*-330+(s<0?0:0),20),(x,z)=>within(POOL,x,z)||AXIS(x,z)[0]<306)
  // The measured waters are drawn here as basins of their own.
  if(data.around)data.around.areas=data.around.areas.filter(([kind,[r]])=>kind!==1||!inPlan(...r[0]))
  const t=tools(k);octagon(k,t);k.using({span:[1713,1e4]},()=>pyramid(k,t));k.using({span:[1717,1e4]},()=>statue(k,t))
  k.using({span:[1714,1e4]},()=>{grottoes(k,t);cascade(k,t);neptune(k,t)})
  // Double rows of spruces on both sides, planted again and again since the 18th century.
  const row=(list,step=3.3)=>{let left=0;for(let i=1;i<list.length;i++){const [a,b]=[list[i-1],list[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]);for(;left<l;left+=step){const [x,z]=P(a[0]+(b[0]-a[0])*left/l,a[1]+(b[1]-a[1])*left/l);if(k.roll()<.94)p.tree(x,z,{kind:'fir',h:9+k.roll()*4,ink:['#2f4a2c','#385434','#2b4328'][Math.floor(k.roll()*3)]})}left-=l}}
  for(const list of [[[113,-21],[298,-21],[302,-30],[312,-42],[330,-47],[345,-44],[358,-36]],[[128,-38],[290,-39],[310,-53],[330,-59],[350,-53],[362,-47]],[[113,21],[296,24],[305,37],[318,45],[330,49],[345,47],[358,39]],[[118,36],[290,40],[302,52],[315,59],[330,61],[348,56],[360,48]]])row(list)
}
function tools(k){
  const m=mason(k,{stone:CUT,trim:PALE,roof:COPPER,metal:DEEP}),{roll}=k
  /** Upright rough stones along a path, each [x, z, foot, top]: the look of the tuff that nobody dressed. */
  const crags=(path,y0,y1,{every=.8,wide=.5,inks=['#a19b8f','#aea89c','#918b7f','#b7b1a5'],out=.1,uneven=.55,closed=true}={})=>{
    const n=path.length
    for(let i=0;i<(closed?n:n-1);i++){
      const a=path[i],b=path[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1]),many=Math.max(1,Math.round(l/every)),d=[(b[0]-a[0])/l,(b[1]-a[1])/l]
      for(let j=0;j<many;j++){const t=(j+.5+(roll()-.5)*.6)/many*l,o=out+(roll()-.5)*.35,r=wide*(.65+roll()*.7),x=a[0]+d[0]*t-d[1]*o,z=a[1]+d[1]*t+d[0]*o,h=(y1-y0)*(1-uneven*roll());k.using({ink:inks[Math.floor(roll()*4)],kind:ROCK,loose:true},()=>k.cone(x,z,r,r*(.25+roll()*.35),y0,y0+h,4+Math.floor(roll()*2),{under:false,lift:0}))}
    }
  }
  /** A curtain of rough stones before a wall, row above row. */
  const curtain=(path,y0,y1,o={})=>{const rows=Math.max(1,Math.round((y1-y0)/2.2));for(let i=0;i<rows;i++)crags(path,y0+(y1-y0)*i/rows-.4,y0+(y1-y0)*(i+1)/rows+.6,{every:1.1,wide:.62,uneven:.4,...o,closed:false})}
  /** Water that falls over an edge, and a level sheet of it. */
  const fall=(u,v0,v1,y0,y1,lean=.12)=>{
    const q=(v,y,o)=>{const [x,z]=P(u+o,v);return [x,y,z]};k.using({ink:'#a7bab9',kind:PLAIN,loose:true},()=>k.quad(q(v1,y0,lean),q(v0,y0,lean),q(v0,y1,0),q(v1,y1,0)))
    k.using({ink:FOAM,kind:PLAIN,loose:true},()=>{const n=Math.max(3,Math.round((v1-v0)/.34));for(let i=0;i<n;i++){const a=v0+(v1-v0)*(i+roll()*.4)/n,w=(v1-v0)/n*(.25+roll()*.4),h=y0+(y1-y0)*(.75+roll()*.25);k.quad(q(a+w*1.3,y0,lean+.04),q(a-w*.3,y0,lean+.04),q(a,h,.04+lean*(1-(h-y0)/(y1-y0))),q(a+w,h,.04+lean*(1-(h-y0)/(y1-y0))))}})
  }
  const pool=(ring,y,ink='#4f6a62')=>k.using({ink,kind:WATER,loose:true},()=>k.lid(ring,y))
  const wall=(ring,y0,y1,ink=TUFF,kind=ROCK,o)=>k.using({ink,kind},()=>k.solid(ring,y0,y1,o))
  /** A jet of water. */
  const jet=(u,v,y,h,r=.2)=>k.using({ink:FOAM,kind:PLAIN,loose:true},()=>{const [x,z]=P(u,v);k.cone(x,z,r*.6,r,y,y+h*.8,6,{under:false});k.cone(x,z,r,r*.3,y+h*.8,y+h,6,{under:false});for(let i=0;i<14;i++){const a=roll()*6.28,e=.02+roll()*.05,t=.72+roll()*.25,q=(d,c)=>[x+Math.sin(a)*d*h,y+c*h,z-Math.cos(a)*d*h];k.beam(q(.004,t),q(e*.6,t-.06),r*.7,r*.4);k.beam(q(e*.6,t-.06),q(e,t-.3-roll()*.3),r*.6,r*.3)}})
  return {...m,...parts(k,m,{stone:PALE,pale:PALE}),crags,curtain,fall,pool,wall,jet}
}

function octagon(k,{block,loose,arch,ledge,balustrade,wall,crags,rows}){
  k.using(story(['The Octagon','Das Oktogon'],['A castle for a giant, designed by the Italian Giovanni Francesco Guerniero for Landgrave Karl of Hesse-Kassel. The two lower storeys look like grown rock, the upper one with its arcades like the hall of a palace. The soft local tuff weathers quickly, so there has hardly been a time without repairs.','Ein Riesenschloss, entworfen vom Italiener Giovanni Francesco Guerniero für Landgraf Karl von Hessen-Kassel. Die beiden unteren Geschosse sehen aus wie gewachsener Fels, das obere mit seinen Arkaden wie der Saal eines Palasts. Der weiche Tuff aus der Nähe verwittert schnell, deshalb wird hier fast immer repariert.']),()=>{
    // The lowest storey: one large gate in each face, small arches beside it, ramps that climb towards the middle.
    const low=[],F=LOW.map((q,i)=>face(q,LOW[(i+1)%8]))
    for(const f of F){const m=f.long/2,straight=Math.abs(f.n[0])>.98||Math.abs(f.n[1])>.98;if(straight)low.push([f.at(m),FLOOR+.1,'round',4.2,8.4,3,'dark']);for(const d of straight?[-11.5,-8,8,11.5]:[-10.5,-5.2,0,5.2,10.5])low.push([f.at(m+d),FLOOR+.3,'round',straight?1.7:1.9,straight?3.6:4.4,1.4,'dark'])}
    wall(LOW,FLOOR-3,ONE,TUFF,ROCK,{holes:[COURT],openings:low,out:.5,top:['#8b867c',PAVING]});crags(LOW,ONE-.4,ONE+1.1,{every:1.15,out:.55})
    for(const f of F){const m=f.long/2,straight=Math.abs(f.n[0])>.98||Math.abs(f.n[1])>.98
      loose(DARK,ROCK,()=>{if(straight)arch(f,m,FLOOR,FLOOR+6.4,2.1,.8,.75,10);else for(const d of [-10.5,-5.2,0,5.2,10.5])arch(f,m+d,FLOOR,FLOOR+3.75,.95,.45,.6,7)})
      if(straight)for(const s of [-1,1])for(let i=0;i<12;i++){const a=m+s*(3.2+i*.95),y=ONE-1.4-i*.78;k.using({ink:DARK,kind:ROCK},()=>block(f,Math.min(a,a+s*.95),Math.max(a,a+s*.95),FLOOR-2,y,2.1,-.2))}}
    // The second storey, also of rough stone, with niches.
    const mid=[],G=MID.map((q,i)=>face(q,MID[(i+1)%MID.length]))
    for(const f of G){const c=f.long/2;for(const d of f.long>20?[-7.6,-2.6,2.6,7.6]:f.long>15?[-5.7,5.7]:[0])mid.push([f.at(c+d),ONE+.9,'round',f.long>20?2.3:2,f.long>15?3.9:3.2,1,'dark']);if(f.long>15&&f.long<20)mid.push([f.at(c),ONE+.3,'round',4.6,4.9,2,'dark'])}
    wall(MID,ONE-.5,TWO,TUFF,ROCK,{holes:[COURT],openings:mid,top:['#8b867c',PAVING]});crags(MID,TWO-.5,TWO+.9,{every:1.05,out:.3});crags(MID,ONE-.2,ONE+1.5,{every:1.3,out:.5})
    // The upper storey: three bays at the corners, open arcades between them.
    const high=[],H=HIGH.map((q,i)=>face(q,HIGH[(i+1)%HIGH.length])),bay=(f,u)=>{high.push([f.at(u),TWO+.5,'round',2.1,5,1.1,'dark']);loose(PALE,PLAIN,()=>{arch(f,u,TWO+.4,TWO+7.2,1.55,.3,.16,10);block(f,u-1.55,u+1.55,TWO+5.75,TWO+6.05,.14);const n=14,q=(i,r,o)=>{const a=i/n*6.2832,[x,z]=f.at(u+Math.cos(a)*r,o);return [x,TWO+7.3+Math.sin(a)*r,z]};for(let i=0;i<n;i++)k.quad(q(i,1.05,.12),q(i+1,1.05,.12),q(i+1,.78,.12),q(i,.78,.12))});loose('#2f302e',PLAIN,()=>k.polygon(Array.from({length:14},(_,i)=>{const a=i/14*6.2832,[x,z]=f.at(u+Math.cos(a)*.78,.03);return [x,TWO+7.3+Math.sin(a)*.78,z]})))}
    /** A flat pillar with grooves between its blocks. */
    const grooved=(f,u,w=.95)=>loose(CUT,PLAIN,()=>{block(f,u-w*.62,u+w*.62,TWO-.1,TWO+.7,.42);for(let i=0;i<9;i++)block(f,u-w/2,u+w/2,TWO+.7+i*.86,TWO+1.48+i*.86,.32);block(f,u-w*.44,u+w*.44,TWO+.7,BEAM-.3,.22);block(f,u-w*.6,u+w*.6,BEAM-.75,BEAM-.4,.42);block(f,u-w*.7,u+w*.7,BEAM-.4,BEAM,.52)})
    for(const f of H){const c=f.long/2
      if(f.long>20){for(const s of [-1,1]){bay(f,c+s*6.75);for(const u of [2.95,4.25,9.3,10.45])grooved(f,c+s*u)}high.push([f.at(c),TWO+.5,'round',4,8.1,3,'dark']);loose(PALE,PLAIN,()=>arch(f,c,TWO+.4,TWO+6.6,2,.4,.2,12))}
      else if(f.long>15){for(const d of [-5.4,0,5.4]){high.push([f.at(c+d),TWO+.5,'round',3.2,7.4,4,'dark']);loose(PALE,PLAIN,()=>{arch(f,c+d,TWO+.4,TWO+6.3,1.6,.35,.18,10);for(const s of [-1,1])block(f,c+d+s*1.95-.4,c+d+s*1.95+.4,TWO+6,TWO+6.35,.28)})}for(const u of [-2.7,2.7])loose(CUT,PLAIN,()=>block(f,c+u-.62,c+u+.62,TWO,TWO+6,.12))}
      else{bay(f,c);grooved(f,.65,.8);grooved(f,f.long-.65,.8)}
    }
    k.using({ink:CUT,kind:ASHLAR},()=>k.solid(HIGH,TWO-.6,TOP,{holes:[COURT],openings:high,top:['#87817a',PAVING]}))
    loose(PALE,PLAIN,()=>{const l=k.lengthOf(HIGH);for(const [y0,y1,o] of [[BEAM,BEAM+.45,.35],[BEAM+.45,BEAM+.6,.5],[TOP-1.1,TOP-.75,.35],[TOP-.75,TOP-.35,.95],[TOP-.35,TOP-.05,1.25]])k.band(HIGH,0,l,-.1,o,y0,y1)})
    loose(COPPER,PLAIN,()=>k.band(HIGH,0,k.lengthOf(HIGH),.2,1.32,TOP-.06,TOP+.04))
    for(const f of H)balustrade(f,.1,f.long-.1,TOP,{h:RAIL-TOP,every:3.6,step:.62,ink:CUT,pier:.9,out:-.3})
    // The court: rough arches below, windows and round lights above.
    const I=COURT.map((q,i)=>face(COURT[(i+1)%8],q));loose(PALE,PLAIN,()=>k.band(ccw(COURT),0,k.lengthOf(COURT),-.5,.35,TOP-.06,TOP+.35))
    for(const f of I){const c=f.long/2,dark=(u,y,w,h,kind)=>loose('#24231f',PLAIN,()=>{const r=w/2,q=(a,b)=>{const [x,z]=f.at(u+a,.05);return [x,y+b,z]};k.polygon(kind==='ring'?Array.from({length:14},(_,i)=>q(Math.cos(i*.4488)*r,h/2+Math.sin(i*.4488)*h/2)):[q(-r,0),q(r,0),...Array.from({length:9},(_,i)=>q(Math.cos(i*.3927)*r,h-r+Math.sin(i*.3927)*r))])})
      dark(c,FLOOR,3.6,7,'round');loose(DARK,ROCK,()=>arch(f,c,FLOOR,FLOOR+5.2,1.8,.7,.5,9))
      if(f.long>8.5){dark(c,FLOOR+11,2,2.6,'round');for(const d of [-3.1,0,3.1]){dark(c+d,TWO+.9,d?1.5:2.4,d?5:6.8,'round');loose(CUT,PLAIN,()=>arch(f,c+d,TWO+.9,TWO+.9+(d?4.25:5.6),d?.75:1.2,.25,.12,8))}}
    }
    for(const y of [FLOOR+9.2,ONE+3.4])crags(ccw(COURT),y,y+1.6,{every:1.3,out:-.15,wide:.45})
    // The glass pavilion of today over the stairs.
    k.using({span:[1960,1e4],ink:'#9fb0b2',kind:GLASS,loose:true},()=>k.solid(box(-21,-20.6,-15.6,-14.6),TOP,TOP+3));k.using({span:[1960,1e4],ink:'#c9cdcc',kind:PLAIN,loose:true},()=>k.solid(box(-21.4,-21,-15.2,-14.2),TOP+3,TOP+3.25))
  })
}


function pyramid(k,{block,loose,arch}){
  const U=18,V=.7,y=TOP-.3,EDGE=149.5,CAP=169.2,half=h=>5.1-(h-EDGE)*3/(CAP-EDGE),square=h=>box(U-h,V-h,U+h,V+h)
  k.using(story(['The pyramid','Die Pyramide'],['The slender pyramid was put on the finished roof from 1713, a change of plan that gave the hill its landmark. A stair leads up inside to the feet of the statue.','Die schlanke Pyramide wurde ab 1713 auf das fertige Dach gesetzt, eine Planänderung, die dem Berg sein Wahrzeichen gab. Innen führt eine Treppe bis zu den Füßen der Statue.']),()=>{
    const open=[],F=square(5.9).map((q,i,r)=>face(q,r[(i+1)%4]))
    for(const f of F)open.push([f.at(5.9),y+.5,'round',2.6,6,.5,'pane'])
    k.using({ink:CUT,kind:ASHLAR},()=>{k.solid(square(5.9),y,EDGE-1,{openings:open});k.sweep([[5.4,EDGE-1.1],[half(EDGE),EDGE],[half(CAP),CAP]].map(([h,t])=>square(h).map(([x,z])=>[x,t,z])))})
    for(const f of F){const m=5.9;loose(PALE,PLAIN,()=>{
      arch(f,m,y+.4,y+5.2,1.35,.4,.22,10);for(const u of [.7,1.9,2*m-1.9,2*m-.7]){block(f,u-.42,u+.42,y,EDGE-2.4,.28);block(f,u-.55,u+.55,EDGE-2.8,EDGE-2.3,.42)}
      block(f,-.55,3,EDGE-2.3,EDGE-1.5,.5);block(f,2*m-3,2*m+.55,EDGE-2.3,EDGE-1.5,.5);arch(f,m,EDGE-2.2,EDGE-2.9,2.9,.75,.62,12,18,162)})
      // Windows on the slope: round at the top, eight-sided below. q: a place on the leaning face.
      const q=(a,t,o)=>{const [x,z]=f.at(m+a,half(t)-m+o);return [x,t,z]}
      for(const [t,w,h,n] of [[152.7,1.25,1.65,8],[156.9,1.1,1.4,8],[160.8,.95,1.15,8],[164.4,.72,.72,14]]){
        const o=(i,e)=>{const a=(i+.5)/n*6.2832;return [Math.cos(a)*w*e,t+Math.sin(a)*h*e]}
        loose('#414b52',GLASS,()=>k.polygon(Array.from({length:n},(_,i)=>q(...o(i,1),.05))))
        loose(PALE,PLAIN,()=>{for(let i=0;i<n;i++){k.quad(q(...o(i,1.3),.16),q(...o(i+1,1.3),.16),q(...o(i+1,1),.16),q(...o(i,1),.16));k.quad(q(...o(i+1,1.3),.16),q(...o(i,1.3),.16),q(...o(i,1.3),-.1),q(...o(i+1,1.3),-.1))}})
        loose(WHITE,PLAIN,()=>{k.beam(q(0,t-h,.1),q(0,t+h,.1),.09);k.beam(q(-w,t+h*.25,.1),q(w,t+h*.25,.1),.09)})
      }
    }
    k.using({ink:COPPER,kind:PLAIN},()=>{for(const [a,b,h,g] of [[CAP-.1,CAP+.35,2.5,2.5],[CAP+.35,CAP+.8,2.4,1.95],[CAP+.8,CAP+2.9,1.9,1.8],[CAP+2.9,CAP+3.3,2.2,2.2]])k.sweep([[h,a],[g,b]].map(([e,t])=>square(e).map(([x,z])=>[x,t,z])))})
  })
}

/** The Farnese Hercules at rest, 8.5 m of beaten copper, looking east over the city. */
function statue(k){
  const [U,V,Y,H]=[18,.7,172.4,8.6],q=(s,h,f)=>{const [x,z]=P(U+f*H,V+s*H);return [x,Y+h*H,z]}
  /** A limb through rings [to his right, up, forward, half its width, half its depth], rounded between them. */
  const limb=(list,n=10,soft=3)=>{
    const rows=[],E=[0,1,2,3,4];for(let i=0;i<list.length-1;i++)for(let j=0;j<soft;j++){const t=j/soft,[a,b,c,d]=[list[Math.max(0,i-1)],list[i],list[i+1],list[Math.min(list.length-1,i+2)]];rows.push(E.map(e=>b[e]+.5*t*(c[e]-a[e]+t*(2*a[e]-5*b[e]+4*c[e]-d[e]+t*(3*(b[e]-c[e])+d[e]-a[e])))))}rows.push(list.at(-1))
    const ring=rows.map(([s,h,f,a,b])=>Array.from({length:n},(_,i)=>{const t=i/n*6.2832;return q(s+Math.cos(t)*a,h,f+Math.sin(t)*b)})),flat=(i,j)=>{const A=ring[Math.max(0,j-1)][i],B=ring[Math.min(ring.length-1,j+1)][i],L=ring[j][(i+n-1)%n],R=ring[j][(i+1)%n],p=B.map((v,e)=>v-A[e]),o=R.map((v,e)=>v-L[e]),m=[p[1]*o[2]-p[2]*o[1],p[2]*o[0]-p[0]*o[2],p[0]*o[1]-p[1]*o[0]],l=Math.hypot(...m)||1;return m.map(v=>v/l)}
    const c=ring[0].reduce((m,p)=>m.map((v,e)=>v+p[e]/n),[0,0,0]),way=Math.sign(flat(0,0).reduce((t,v,e)=>t+v*(ring[0][0][e]-c[e]),0))||1,N=(i,j)=>flat(i%n,j).map(v=>v*way)
    for(let j=0;j<ring.length-1;j++)for(let i=0;i<n;i++){const g=(i+1)%n,four=[[g,j],[i,j],[i,j+1],[g,j+1]];if(way<0)four.reverse();k.quad(...four.map(([a,b])=>ring[b][a]),undefined,four.map(([a,b])=>N(a,b)))}
    for(const [r,up] of [[ring[0],false],[ring.at(-1),true]])k.polygon(up===way>0?[...r].reverse():r)
  }
  k.using({...story(['Hercules','Herkules'],['Eight and a half metres of beaten copper by the goldsmith Johann Jacob Anthoni of Augsburg, set up in 1717. The hero rests on his club after his labours. The model is the ancient Farnese Hercules, which Landgrave Karl saw in Rome.','Achteinhalb Meter getriebenes Kupfer vom Augsburger Goldschmied Johann Jacob Anthoni, aufgestellt 1717. Der Held ruht nach seinen Taten auf der Keule aus. Vorbild ist der antike Herkules Farnese, den Landgraf Karl in Rom gesehen hatte.']),ink:COPPER,kind:PLAIN},()=>{
    limb([[.09,0,.035,.034,.064],[.085,.03,.01,.028,.04],[.08,.075,-.012,.026,.029],[.085,.17,-.025,.044,.05],[.08,.25,0,.036,.041],[.078,.3,.004,.046,.052],[.07,.4,0,.066,.074],[.05,.49,-.005,.07,.085]])
    limb([[-.13,0,.135,.034,.064],[-.125,.03,.11,.028,.04],[-.12,.075,.085,.026,.029],[-.115,.17,.068,.044,.05],[-.1,.26,.075,.036,.041],[-.095,.31,.07,.046,.052],[-.075,.4,.035,.066,.074],[-.045,.49,0,.07,.085]])
    limb([[0,.425,0,.075,.07],[.005,.46,-.005,.115,.09],[.01,.51,0,.112,.085],[.005,.57,.005,.1,.078],[0,.63,.01,.108,.086],[-.008,.7,.02,.15,.112],[-.012,.75,.016,.158,.11],[-.018,.795,.002,.125,.08],[-.025,.825,0,.055,.05],[-.03,.86,.012,.045,.048]],14)
    // Bowed head with full beard and curls.
    limb([[-.045,.815,.085,.016,.016],[-.045,.845,.075,.042,.04],[-.047,.88,.052,.055,.062],[-.05,.92,.036,.056,.066],[-.05,.965,.03,.053,.06],[-.05,.995,.024,.036,.042],[-.05,1.005,.022,.01,.01]],12)
    for(let i=0;i<16;i++){const a=i*2.4,h=.93+(i%5)*.017,w=.05*(1-(h-.93)*4);limb([[-.05+Math.cos(a)*w,h-.012,.026+Math.sin(a)*w*1.1,.008,.008],[-.05+Math.cos(a)*w*1.1,h,.026+Math.sin(a)*w*1.2,.015,.015],[-.05+Math.cos(a)*w,h+.013,.026+Math.sin(a)*w*1.1,.007,.007]],5,1)}
    limb([[.03,.485,-.135,.016,.02],[.06,.5,-.13,.026,.024],[.13,.54,-.105,.032,.034],[.19,.6,-.065,.036,.04],[.19,.67,-.04,.045,.052],[.165,.745,-.01,.054,.062],[.12,.8,0,.05,.055],[.09,.822,0,.025,.03]])
    limb([[-.195,.37,.12,.016,.016],[-.2,.41,.105,.024,.026],[-.205,.45,.085,.024,.028],[-.225,.53,.045,.036,.038],[-.225,.61,.015,.038,.042],[-.21,.68,.008,.046,.052],[-.18,.75,.004,.054,.062],[-.135,.8,0,.05,.055],[-.1,.822,0,.025,.03]])
    // The rock, the club and the lion's skin over it.
    limb([[-.23,0,.04,.095,.1],[-.23,.07,.04,.08,.085],[-.235,.15,.03,.06,.06]],7)
  })
  k.using({ink:DEEP,kind:PLAIN},()=>{limb([[-.235,.12,.03,.034,.04],[-.23,.3,.02,.045,.05],[-.225,.5,-.01,.05,.05],[-.21,.68,-.02,.04,.045],[-.2,.74,-.02,.02,.02]],8);limb([[-.29,.14,.05,.02,.03],[-.285,.3,.05,.034,.045],[-.27,.46,.04,.045,.05],[-.25,.62,.02,.04,.045]],7)})
}

function grottoes(k,{block,loose,arch,wall,crags,curtain,fall,pool,jet,people}){
  const UP=104.9,MIDDLE=92.4
  k.using(story(['Trick fountain grotto','Vexierwassergrotte'],['Here Pan plays his pipes, and hidden jets in the floor sprayed the guests of the landgrave. The three arches carry the forecourt of the Octagon. In front lies the Artichoke Basin.','Hier spielt Pan auf der Flöte, und versteckte Düsen im Boden bespritzten die Gäste des Landgrafen. Die drei Bögen tragen den Vorplatz des Oktogons. Davor liegt das Artischockenbecken.']),()=>{
    const f=face(P(50.6,9.9),P(50.6,-9.7)),m=f.long/2,open=[[f.at(m),MIDDLE+.9,'round',4.8,8.6,5,'dark'],...[-6.2,6.2].map(d=>[f.at(m+d),MIDDLE+.9,'round',3.2,7.2,5,'dark'])]
    wall(box(39.5,-9.7,50.6,9.9),MIDDLE-3,UP,TUFF,ROCK,{openings:open,top:['#8d877c',PAVING]});loose(DARK,ROCK,()=>{arch(f,m,MIDDLE+.4,MIDDLE+7.1,2.4,.9,.5,12);for(const d of [-6.2,6.2])arch(f,m+d,MIDDLE+.4,MIDDLE+6.5,1.6,.6,.4,10)})
    for(let i=0;i<5;i++)k.using({ink:CUT,kind:PAVING},()=>k.solid(box(50.5,-9+i*.1,53.4-i*.5,9.2-i*.1),MIDDLE-.5,MIDDLE+.2*(i+1)))
    loose(CUT,PLAIN,()=>{block(f,0,f.long,UP-.05,UP+1,.1,-.5);block(f,-.2,f.long+.2,UP+1,UP+1.2,.2,-.6)})
    for(const s of [-1,1]){
      // A quarter of a round bay on each side with a small basin, then a platform.
      const inner=lobe(55.5,s*10.5,7,s*178,s*82,9),outer=lobe(55.5,s*10.5,11,s*178,s*82,9);wall([...inner,...outer.reverse()],MIDDLE-3,UP-.8);const line=s<0?inner:[...inner].reverse();curtain(s<0?[...line].reverse():[...line].reverse(),MIDDLE,UP-.6,{out:0,every:1.5});crags(line,UP-1.2,UP+.4,{closed:false,every:1.2,out:0})
      k.using({ink:CUT,kind:PAVING},()=>k.solid(disc(53,s*12.3,3.6,3.4),MIDDLE-1,MIDDLE+.55,{holes:[disc(53,s*12.3,3.1,2.9)]}));pool(disc(53,s*12.3,3.1,2.9),MIDDLE+.35)
      const ring=s<0?box(59.5,-29.5,71.6,-17.4):box(59.5,17.6,71.6,30);wall(ring,MIDDLE-6,102.4,TUFF,ROCK,{top:['#8d877c',PAVING]});crags(ccw(ring),102.2,103.5,{every:1.05,out:-.2});for(const g of ccw(ring).map((a,i,r)=>face(a,r[(i+1)%4])))curtain([g.at(0),g.at(g.long)],MIDDLE-1,102.6,{every:2,out:0})
      // Steps from the terrace down along its outer side.
      const [a,b]=[P(74.5,s*17),P(80,s*27)];k.using({ink:CUT,kind:ASHLAR},()=>k.stairs([...a,MIDDLE],[...b,88],3.4,{solidTo:84,tread:.45}))
      k.using({ink:CUT,kind:PAVING},()=>k.solid(disc(75.6,s*11,2.9),MIDDLE-9,MIDDLE+.4,{holes:[disc(75.6,s*11,2.4)]}));pool(disc(75.6,s*11,2.4),MIDDLE+.2)
    }
    k.using({ink:CUT,kind:PAVING},()=>k.solid(disc(65.2,0,4.6,8.6),MIDDLE-1,MIDDLE+.45,{holes:[disc(65.2,0,4.1,8.1)]}));pool(disc(65.2,0,4.1,8.1),MIDDLE+.25)
    // The artichoke of stone with its jets.
    loose(CUT,PLAIN,()=>{const [x,z]=P(65.2,0);k.cone(x,z,.5,.4,MIDDLE,MIDDLE+.9,9);for(let j=0;j<4;j++)for(let i=0;i<9;i++){const a=(i+j*.5)*.698,r=.95-j*.2,y=MIDDLE+.8+j*.42;k.beam([x+Math.sin(a)*r*.45,y,z-Math.cos(a)*r*.45],[x+Math.sin(a)*r,y+.55,z-Math.cos(a)*r],.42,.12)}});jet(65.2,0,MIDDLE+2.4,2.6,.08)
  })
  k.using(story(['Giant\'s Head Basin','Riesenkopfbecken'],['The giant Enceladus wanted to storm Olympus and now lies buried under the rocks thrown at him. In his rage he spits a jet of water up to 12 metres high towards Hercules. In the niches a faun and a centaur blow their horns, which water power makes sound.','Der Riese Enkelados wollte den Olymp stürmen und liegt nun begraben unter den Felsen, die ihn trafen. Vor Wut speit er einen Wasserstrahl bis zu 12 Meter hoch gegen Herkules. In den Nischen blasen ein Faun und ein Zentaur ihre Hörner, die mit Wasserkraft klingen.']),()=>{
    // The wall between the shelf above and the basin, and that between the terrace and the shelf.
    const f=face(P(91.6,12),P(91.6,-12)),niches=[-8,8].map(d=>[f.at(12+d),68.4,'round',3,4.8,1.6,'dark'])
    wall(box(85.2,-13,91.6,13),62,83,TUFF,ROCK,{openings:niches,top:['#8d877c',PAVING]});for(const y of [73.5,75.7,77.9,80.1])crags([P(91.6,12),P(91.6,-12)],y,y+3,{closed:false,every:1.3,out:.1});crags([P(91.6,12),P(91.6,-12)],82.4,84.3,{closed:false})
    for(const [i,s] of [[0,-1],[1,1]]){const [x,z]=f.at(12+s*8,-.8);people([x,69.4,z],3.3,TURN,{ink:'#d8d5cb',arm:true,group:i>0});loose(CUT,PLAIN,()=>k.solid(box(90.2,-s*8-1.2,91.9,-s*8+1.2),67,69.4))}
    for(const s of [-1,1]){const ring=(e,g)=>Array.from({length:9},(_,i)=>{const t=(s*(128-i*8.5))/57.2958;return P(102+(10.4+e)*Math.cos(t),(14.6+e)*Math.sin(t))}),inner=ring(0),outer=ring(3.4),n=8;for(let i=0;i<n;i++){const top=82-i*1.75,line=[inner[i],inner[i+1]];wall([inner[i],inner[i+1],outer[i+1],outer[i]],62,top);for(let y=65.5;y<top;y+=2.4)crags(line,y,Math.min(top,y+2.6)+1,{closed:false,every:1.1,uneven:.35,out:s*.1})}}
    // The heap of rocks over the giant, his head at its foot.
    k.using({ink:TUFF,kind:ROCK},()=>{for(let i=0;i<260;i++){const t=k.roll(),u=88+t*11.5,v=(k.roll()-.5)*(8.5+t*5),y=84.3-(t**.8)*16+(k.roll()-.3)*1.8-Math.abs(v)*.35,[x,z]=P(u,v),r=.7+k.roll()*.7;k.cone(x,z,r*1.25,r*.35,Math.max(64.5,y-3.8),y,5,{under:false})}k.sweep([[88,6,81.5],[92,5.4,76.5],[96,5.4,69.5],[100,4.4,64.5]].map(([u,w,y])=>[P(u,-w),P(u,w)].flatMap(([x,z],i)=>i?[[x,y,z],[x,63,z]]:[[x,63,z],[x,y,z]])))})
    const h=(u,v,y)=>{const [x,z]=P(u,v);return [x,y,z]},ball=(u,v,y,a,b,c,ink,n=10)=>k.using({ink,kind:PLAIN,loose:'roof'},()=>k.sweep([-.98,-.7,-.25,.25,.7,.98].map(t=>Array.from({length:n},(_,i)=>{const w=Math.sqrt(1-t*t),e=i/n*6.2832;return h(u+Math.cos(e)*w*a,v+Math.sin(e)*w*b,y+t*c)}))))
    ball(102.2,0,67.2,1.9,1.5,1.5,'#a79c88',12);ball(103.9,0,67.5,.45,.35,.5,'#a79c88',7);for(const s of [-1,1]){ball(103.3,s*.75,68.1,.4,.3,.25,'#8d8372',7);ball(101,s*1.5,66.9,1.2,.7,1.1,'#8d8372',7);k.using({ink:'#a79c88',kind:PLAIN,loose:true},()=>{k.beam(h(100.4,s*2.2,66.3),h(102.6,s*4.2,66.7),.9,.8);k.beam(h(102.6,s*4.2,66.7),h(104.2,s*3.7,66.4),.75,.6)})}
    jet(103.6,0,68.4,12,.14);fall(94,-1.6,1.6,70,77.4,2.5);fall(99,-2.4,2.4,65.9,70,1.5)
    k.using({ink:CUT,kind:PAVING},()=>k.solid(disc(102,0,13,17.2),62,66.5,{holes:[HEAD]}));pool(HEAD,65.9);loose(CUT,PLAIN,()=>k.band(HEAD,0,k.lengthOf(HEAD),0,.9,66.4,67))
    for(const s of [-1,1]){curtain([P(76.4,s*(s<0?-0:0)+(s<0?-3:14)),P(76.4,s<0?-14:3)],83,MIDDLE+.4,{every:1.5,out:0});wall(s<0?box(73.6,-14,76.4,-2):box(73.6,2,76.4,14),80,MIDDLE+.3)}
    k.using({ink:TUFF,kind:ROCK},()=>{for(let i=0;i<70;i++){const t=k.roll(),[x,z]=P(74+t*11,(k.roll()-.5)*(11-t*5)),y=MIDDLE+.5-t*8+k.roll()*1.4;k.cone(x,z,1.2,.4,82,y,5,{under:false})}});fall(77,-1.3,1.3,84.5,91.6,3.5);fall(88.4,-1.5,1.5,77,84.2,3)
  })
}

function cascade(k,{loose,wall,crags,fall,pool}){
  k.using(story(['Great Cascade','Große Kaskaden'],['Basin below basin, the water runs down the slope between two flights of 535 and 539 steps. Only a third of the plan was built: Guerniero wanted to lead the cascade on to the palace at the foot of the mountain. No pump helps, the water comes by its own fall from ponds behind the hill. The water has run here since 1714, and the staff still opens the gates by hand.','Becken unter Becken läuft das Wasser den Hang hinab, begleitet von zwei Treppen mit 535 und 539 Stufen. Nur ein Drittel des Plans wurde gebaut: Guerniero wollte die Kaskade bis zum Schloss am Fuß des Berges führen. Keine Pumpe hilft, das Wasser kommt mit eigenem Gefälle aus Teichen hinter dem Berg. Seit 1714 läuft hier das Wasser, und die Schieber werden bis heute von Hand geöffnet.']),()=>{
    for(const way of STRETCHES){
      const [a,b]=way,n=Math.round((b-a)/3.7),l=(b-a)/n,bed=i=>i>=n?(PONDS.find(q=>q[0]>b)?.[1]??5):down(a+(i+.45)*l,way)+.35
      for(let i=0;i<n;i++){
        const u=a+i*l,e=u+l,y=bed(i),low=Math.min(y,down(e,way))-2.6
        k.using({ink:DARK,kind:ASHLAR},()=>{k.solid(box(u,-3.1,e,3.1),low,y);k.solid(box(e-.42,-3.1,e,3.1),y-.2,y+.28);for(const s of [-1,1])k.solid(s<0?box(u,-5.9,e,-3.9):box(u,3.9,e,5.9),low,y-.35)})
        k.using({ink:CUT,kind:ASHLAR},()=>{for(const s of [-1,1]){const at_=(p,q)=>s<0?box(u,-q,e,-p):box(u,p,e,q);k.solid(at_(3.05,3.95),low,y+.95);k.solid(at_(5.85,6.65),low,y+.55);k.solid(at_(6.6,9.35),low,down(e,way)+.02)}})
        loose(PALE,PLAIN,()=>{for(const s of [-1,1])k.solid(s<0?box(u,-4.05,u+1.1,-2.98):box(u,2.98,u+1.1,4.05),y+.9,y+1.35)})
        pool(box(u,-3.05,e-.4,3.05),y+.2);fall(e,-2.9,2.9,bed(i+1)+.15,y+.3);for(const s of [-1,1]){pool(s<0?box(u,-5.85,e,-3.95):box(u,3.95,e,5.85),y-.2);const g=i+1<n?bed(i+1)-.35:bed(n);fall(e,s<0?-5.7:4.1,s<0?-4.1:5.7,g,y-.18)}
      }
      k.using({ink:CUT,kind:ASHLAR},()=>{for(const s of [-1,1])k.stairs([...P(a,s*7.95),way[2]+.12],[...P(b,s*7.95),way[3]+.12],2.4,{tread:.48})})
      for(const s of [-1,1]){const line=[[a,9.5],[(a+b)/2-2.6,9.5],[(a+b)/2-1.6,11.4],[(a+b)/2+1.6,11.4],[(a+b)/2+2.6,9.5],[b,9.5]];for(let i=1;i<line.length;i++){const [p,q]=[line[i-1],line[i]],m=Math.max(1,Math.round((q[0]-p[0])/4));for(let j=0;j<m;j++){const g=t=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t],[c,d]=[g(j/m),g((j+1)/m)],y=down((c[0]+d[0])/2,way);crags([P(c[0],s*c[1]),P(d[0],s*d[1])],y-1.4,y+.75,{closed:false,every:.95,wide:.45,uneven:.25,out:0})}}}
    }
    for(const [u,y] of PONDS){
      const hole=disc(u,0,5.9,9.8),rim=disc(u,0,7,12.6);k.using({ink:CUT,kind:PAVING},()=>k.solid(rim,y-3.5,y+.75,{holes:[hole]}));pool(hole,y);loose(PALE,PLAIN,()=>k.band(hole,0,k.lengthOf(hole),0,.55,y+.7,y+1))
      for(const s of [-1,1])crags(Array.from({length:9},(_,i)=>{const t=(s*(30+i*15))/57.2958;return P(u+7*Math.cos(t),12.6*Math.sin(t))}),y-1,y+1.9,{closed:false,every:1,uneven:.3,out:.1})
    }
  })
}

function neptune(k,{block,loose,arch,wall,crags,curtain,fall,pool,people}){
  k.using(story(['Neptune Basin and Grotto','Neptunbassin und Neptungrotte'],['The cascade ends in front of the sea god: whoever stands in the grotto sees the water fall before the arches like a curtain. The basin then sends the water on to the Steinhöfer Waterfall, the Devil\'s Bridge, the Aqueduct and at last the Great Fountain before the palace.','Die Kaskade endet vor dem Meeresgott: Wer in der Grotte steht, sieht das Wasser wie einen Vorhang vor den Bögen fallen. Aus dem Bassin läuft es weiter zum Steinhöfer Wasserfall, zur Teufelsbrücke, zum Aquädukt und zuletzt in die Große Fontäne vor dem Schloss.']),()=>{
    const rise=u=>Math.max(2.4,Math.min(8.8,8.8-(u-314)*.17))
    for(const s of [-1,1])for(let i=0;i<21;i++){
      const g=(j,r)=>{const t=s*(-208+j*8.4)/57.2958*-1;return [331+r*Math.cos(t),s*-BAY*-1+r*Math.sin(t)]},[a,b,c,d]=[g(i,18),g(i+1,18),g(i+1,21.5),g(i,21.5)],y=rise((a[0]+b[0])/2),ring=[a,b,c,d].map(q=>P(...q))
      wall(ring,-3,y);curtain(s<0?[P(...a),P(...b)]:[P(...b),P(...a)],0,y+.3,{every:1.35,out:-.05})
    }
    const east=[...lobe(331,-BAY,18,-25,30,5),...lobe(342.5,0,8.2,-48,48,8),...lobe(331,BAY,18,-30,25,5)];loose(CUT,ASHLAR,()=>{k.band(Object.assign([...east],{left:true}),0,k.lengthOf(east,false),-1.4,1.4,-2,2.1,{closed:false})})
    pool(POOL,.4)
    const ring=ccw([[309,-9.2],[318,-9.2],[324.4,-4.3],[324.4,4.3],[318,9.2],[309,9.2]].map(q=>P(...q))),open=[],F=ring.map((q,i)=>face(q,ring[(i+1)%6])),front=F.filter(f=>(f.at(f.long/2)[0]>P(313,0)[0]))
    for(const f of front){const m=f.long/2,list=f.long<8.2?[m]:f.long<8.8?[m]:[m+(f.n[1]>0?1.6:-1.6)];for(const u of list){open.push([f.at(u),.9,'round',2.9,4.7,4.5,'dark']);loose(DARK,ROCK,()=>arch(f,u,.8,4.15,1.45,.75,.35,10))}}
    wall(ring,-2.5,6.9,TUFF,ROCK,{openings:open});loose(CUT,PLAIN,()=>{k.solid(grow(ring,.35),6.9,7.35);k.solid(grow(ring,.1),7.3,7.9);k.solid(grow(ring,1.6),-2,.75)})
    const [x,z]=P(323.6,0);people([x,1.3,z],2.7,TURN,{ink:'#8f8778',arm:true});loose('#7d7566',PLAIN,()=>k.solid(box(322.9,-.8,324.3,.8),.7,1.35))
    pool(box(312,-4,324,4),8.02);fall(324.9,-4,4,.9,7.95,.35)
    for(const s of [-1,1])k.using({ink:TUFF,kind:ROCK},()=>{for(let i=0;i<34;i++){const a=k.roll()*6.28,r=k.roll()*2.7,[px,pz]=P(312.6+Math.cos(a)*r,s*(12.6+Math.sin(a)*r*1.15));k.cone(px,pz,1.05,.35,-1,13.4-r*2.1+k.roll()*1.2,5,{under:false})}})
  })
}
const inPlan=(x,z)=>{const [u,v]=AXIS(x,z);return Math.hypot(u,v)<47||u>-5&&u<113&&Math.abs(v)<32||u>=112&&u<300&&Math.abs(v)<44||Math.hypot((u-331)/38,v/65)<1||u>330&&u<385&&Math.abs(v)<24}
export const castle=surveyed({
  id:'herkules',city:['#kassel-3d?year=1930&at=9.3965,51.3160',['In old Kassel, in 3D','Im alten Kassel, in 3D']],region:'bergpark',name:['Hercules, Kassel','Herkules, Kassel'],place:['Bergpark Wilhelmshöhe, Germany','Bergpark Wilhelmshöhe, Deutschland'],spot:[9.395564,51.315984],zero:417,survey:235,office:'he',usual:2025,
  clear:inPlan,level:[[grow(ccw(HEAD),2.2),62.5],[box(88.6,-13.5,97,13.5),62.5],[grow(ccw(POOL),2.2),-1.6],...PONDS.map(([u,y])=>[disc(u,0,6.6,11.6),y-1.6]),[TERRACE,92.3],[box(40.5,-9,48,9),92.3],[SHELF,82.9],[box(83,-6,96,6),64],...STRETCHES.map(way=>[box(way[0]-1,-6.3,way[1]+1,6.3),(x,z)=>down(AXIS(x,z)[0],way)-2])],
  look:{wall:['#cfc6b2'],trim:'#b3a891',eaves:.2,windows:{kind:'rect',wide:1,high:1.4,every:3,story:3},without:box(-45,-50,112,50)},
  more,
  about:['Drawn by hand after photographs on the plan and the heights of the official survey, down to every pond of the cascade. The rough stones are set by chance, not one by one. The water runs as it does on days with water games. The inside of the Octagon, the backs of the niches and small figures are estimated. The scaffolding of the repairs is left out.','Nach Fotografien von Hand gezeichnet, auf dem Grundriss und den Höhen der amtlichen Vermessung, bis zu jedem Becken der Kaskade. Die rohen Steine sind nach Zufall gesetzt, nicht einzeln. Das Wasser läuft wie an Tagen mit Wasserspielen. Das Innere des Oktogons, die Tiefe der Nischen und kleine Figuren sind geschätzt. Die Gerüste der Reparaturen sind weggelassen.'],
  stages:[
    [1714,['Octagon and cascade','Oktogon und Kaskaden'],['Landgrave Karl has the Octagon and the upper third of a gigantic cascade built on the ridge west of his capital. The pyramid is being added on top.','Landgraf Karl lässt auf dem Kamm westlich seiner Residenz das Oktogon und das obere Drittel einer riesigen Kaskade bauen. Oben wird gerade die Pyramide aufgesetzt.']],
    [1717,['Hercules','Herkules'],['The copper statue crowns the pyramid. It is seen from far beyond the city.','Die Kupferstatue krönt die Pyramide. Man sieht sie weit über die Stadt hinaus.']],
    [2025,['Today','Heute'],['A World Heritage Site since 2013. From May to October the water still runs down on certain days, as it did three hundred years ago.','Seit 2013 Welterbe. Von Mai bis Oktober läuft das Wasser an bestimmten Tagen noch immer hinab wie vor dreihundert Jahren.']]],
  home:[[-60,76,-6],78,13,330],mini:{view:[[-90,90,0],70,16,340],foot:20},table:[-60,-5,235,80],cover:[[-95,98,0],80,8,255],reach:170,
  sights:[
    [['The Octagon','Das Oktogon'],[-166,130,-13],295,9,125],
    [['Hercules','Herkules'],[-146.5,177,-11],80,4,25],
    [['The pyramid','Die Pyramide'],[-147,158,-11],60,8,62],
    [['Trick fountain grotto','Vexierwassergrotte'],[-110,97,-8],96,14,46],
    [['Giant\'s Head Basin','Riesenkopfbecken'],[-66,71,-5],92,14,44],
    [['Great Cascade','Große Kaskaden'],[50,30,4],72,20,120],
    [['Neptune Basin and Grotto','Neptunbassin und Neptungrotte'],[158,5,12],84,14,64],
    [['View from the Hercules','Blick vom Herkules'],[40,60,4],274.5,14,330]],
  story:[
    ['Landgrave Karl travelled to Italy in 1699 and came home with a plan: a cascade like those in the villas near Rome, but longer than all of them. The Roman architect Giovanni Francesco Guerniero built from 1701 on a slope without any spring. Channels and ponds behind the hill collect the rain.','Landgraf Karl reiste 1699 nach Italien und kam mit einem Plan heim: eine Kaskade wie in den Villen bei Rom, aber länger als alle. Der römische Architekt Giovanni Francesco Guerniero baute ab 1701 an einem Hang ohne eine einzige Quelle. Gräben und Teiche hinter dem Berg sammeln den Regen.'],
    ['The statue is a monument of craft as well: thin sheets of copper, beaten in wooden moulds and riveted over an iron frame. The method was used again for the great copper statues of the 19th century, up to the Statue of Liberty.','Auch handwerklich ist die Statue ein Denkmal: dünne Kupferbleche, über Holzformen getrieben und auf ein Eisengerüst genietet. So entstanden später auch die großen Kupferstatuen des 19. Jahrhunderts bis hin zur Freiheitsstatue.']],
  sources:[['UNESCO World Heritage List, nomination of Bergpark Wilhelmshöhe','https://whc.unesco.org/document/152607'],['Heritage Kassel, Hercules','https://www.heritage-kassel.de/en/locations/herkules']]
})
