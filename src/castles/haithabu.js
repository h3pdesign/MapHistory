import {frame,at,LEAVES,PLAIN,PLASTER,rect,SOIL,within,WOOD} from './kit.js'
import {props} from './props.js'
import {chance,near,town} from './viking.js'
import {drawHedeby} from './haithabuTown.js'
import {life} from './haithabuLife.js'

// Haithabu (Hedeby) at the Haddebyer Noor, in metres around 9.5672 E, 54.4912 N. Level 0 is today's water. The crest of the rampart follows the
// path on it, checked against heights from space; the seven houses, the pier, the ways and the shore follow open map data.
const OPEN=890,WALLED=985,NOW=2020,BUILT=935
/* A ring with its corners cut twice. */
const round=ring=>{for(let n=0;n<2;n++)ring=ring.flatMap((p,i)=>{const q=ring[(i+1)%ring.length];return [[p[0]*.78+q[0]*.22,p[1]*.78+q[1]*.22],[p[0]*.22+q[0]*.78,p[1]*.22+q[1]*.78]]});return ring}
/* Heights every 40 metres in decimetres, two digits to the base of 36, from the north-west corner at -760, -1040. Woods, hedges and the rampart are taken off. */
const GROUND=`1b160t0k0i0j0q1011110x0q0j0a080706060b0e0c0k101516100z0y0r0g0c0e0d
19160z0r0l0p0y161c1c100m0f09060605090k0q0r131l1m1f0x0i0b0906090d0c
161618100n0n0w131b1b0z0m0j0f0a06060d0y1f1m1x27201h0v0b030306090705
1p1j1h1a100s0x1217150r0l0j0j0d06050i1d1y2628261x1b0q0c040607070401
2y2g1y1m1b17130u0q0n0f0c0c0d0a050a0y1u2g2r2o2b1z1e0v0h060304030200
3u39291s1j1j1e0x0j0e0a07070706070h1f2f383p3n342c1k0x0f060101000000
3w36241q1r1t1p160r0h0906050506070i1o334c514s3r2l1k0r09020000000000
3q2o1w1w201w1l130t0m0b080606070b0r233t5n6e5g3z2l1b0e03000000000000
332e2a2e2b1t110q0p0j0d0c09080b0r1h2j405p6e5h3w2c100801000000000000
2i2h2k2j2a1k0p0l0m0i0i0l0f0e0s1f212p3k4f4r48361w0p0501000000000000
2k2n2n2f1x140n0n0t0r0q0u0s121q212b2o313c3b2x291a0e0100000000000000
2z2y2s2f1z1c0w111h1j150z1f282m2j2j2k2l2j2a1p0y0f030000000000000000
2x2v2q2k2e1t1a1o2a2d1q1i2c2y312x2q2h281x1i0r0601000000000000000000
2h28252b281s1c1v2p302p2n343g3i3d2y2d1w1a0q080100000000000000000000
281y1j1h1f1b1c21313r3y3w3y4346423c22170k07010000000000000000000000
2m291k1a1f1l1y2r3p4n544x4q4r4q4b3a1x0w0801000000000000000000000000
3q33251o1z2h323v4p5f5m5e544z4i3q2s1r0s0500000000000000000000000000
4d3r322f2h3a48505h5m5m5f504k3x362c1i0n0300000000000000000000000000
4j453w3n3v4i585n5o5m5f534m423g2q1x170i0200000000000000000000000000
4u4q4t4y555h5p5r5o5g534o483p322b1i0u0c0200000000000000000000000000
5e5e5i5k5n5s5r5o5e564u4d3w3g2s1y180r0f0500000000000000000000000000
5u5r5q5u5u5t5l5a4v4p4h413m392m1s170u0j0a02000000000000000000000000
5z5t5t5v5s5k594z4k4e473u3f342k1u1a0w0m0e07020000000000000000000000
5z5v5t5p5k594z4q4e48413q3b2x2i1w1c0z0s0l0d090300000000000000000000
5x5t5p5i5c514r4j4c453x3m362q2e1x1h17100s0k0e0601000000000000000000
5w5m5g5c554u4m4g4a413r3g342q2d1y1k1b130w0n0h0801000000000000000000
5x5k5b57504r4m4g493z3p3h392z2o291t1h170y0o0h0801000000000000000000
5u5k5b564z4t4o4i4b433v3p3m3f352t2e1x1g100o0g0801000000000000000000
5m5h5b56514v4q4l4f49413w3v3n3d322q2a1o160t0j0902000000000000000000
5f5d5955514w4s4o4k4f47413x3r3h352u2j221o1b0w0f04000000000000000000
5d5b57534z4w4s4q4n4j4d47413v3j372w2r2m2c1x1e0q09010000000000000000
5e5c5552504x4r4q4l4h4g4c443u3j382z2t2p2i281q130l070100000000000000
5f5d5755524y4s4p4j4j4h4c413t3j3a322w2q2j2a1w1g0z0f0300000000000000
5n5k5e5a55514v4p4m4n4g423w3t3k39322z2u2l2a201r1e0o0601000000000000
5u5s5p5j5a534y4x4t4s4e43403x3r3k3e38322q2b211w1q160d01000000000000
5x5v5t5p5g5958534x4r4g4d464243413t3i3a302p2h2e2a1r0n03000000000000
5v5u5u5q5k5f5b554z4r4n4h494a4e4a403p3f332v2r2o2g1y1007010000000000
5s5s5t5o5j5i5h5b534z4w4o4l4o4p4m493v3f312r2l2g2a20160c060300000000
5q5p5q5p5m5k5l5h5959564z4z50504z4h3u382u2i2b28231u110i0g0802000000
5p5p5q5p5n5n5k5i5h5e5d575553504w4e3j2x2j241v1t1l180n0h0h0c04020201
5p5r5q5n5o5r5n5j5g5e5d5g5g544q4h41362g1z1p1d150x0s0l0g0d0b06040404
5r5q5p5p5p5o5l5i5c58575i5g534j4a3w372a1k1f150y11120x0o0d0806040404
5r5p5q5s5n5l5i5g5b514x575d5b514u4e3o2j1j1915141b1c170x0i0705060605
5q5r5s5p5k5k5k5j5b5151565d5j5g564n3w30241j1d1i1o1p1l1c0w0h0b0c0c05
5o5o5r5o5k5j5h5f58565c5k5n5q5n564i3q39302c1x212728251x1l160u0n0f04`.split('\n')
const NOOR=round([[633,544],[712,482],[755,410],[700,235],[740,162],[761,82],[758,38],[838,-102],[893,-145],[898,-220],[983,-478],[975,-663],[993,-707],[997,-847],[956,-1028],[879,-1085],[674,-1023],[599,-958],[536,-930],[468,-862],[370,-850],[312,-775],[279,-676],[207,-611],[94,-541],[32,-476],[-1,-420],[-14,-357],[-13,-288],[19,-212],[121,-115],[161,11],[152,73],[164,79],[175,159],[197,196],[231,208],[257,245],[287,370],[337,377],[381,403],[435,455],[422,495],[442,510],[481,512],[498,495],[552,525],[608,524]])
/* The crest in four parts, from north to south: the gaps are the north gate, the brook and the south gate. The first two points of the first and the last of the last part stood only in the Middle Ages. */
const NORTH=[[-30,-392],[-58,-381],[-80,-370],[-95,-355],[-125,-350],[-171,-332],[-201,-323],[-237,-307],[-254,-293],[-274,-287]],WEST=[[-279,-284],[-324,-245],[-337,-236],[-361,-174],[-416,-56],[-426,-7],[-419,38],[-411,59]],
  SOUTH=[[-407.5,67],[-403,75],[-366,138],[-332,175],[-274,203],[-229,217],[-130,245],[-60,248],[-41,249]],EAST=[[-35,250],[-20,256],[4,263],[44,265],[97,251],[135,234],[169,222],[199,215]]
const DANEVIRKE=[[-429,48],[-522,72],[-583,78],[-726,67],[-892,68],[-1029,62],[-1378,36],[-1700,30]],HILLFORT=[[-6,-668],[-17,-707],[-16,-734],[-11,-751],[16,-787],[41,-806],[52,-807],[69,-791],[78,-767],[78,-741],[72,-700],[53,-663],[40,-653],[14,-652],[-3,-663]]
const soft=(v,a,b)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
const SHORE=[...NOOR,NOOR[0]],cells=GROUND.map(r=>r.match(/../g).map(v=>parseInt(v,36)/10)),wet=(x,z)=>x>-20&&z<560&&within(NOOR,x,z),shore=(x,z)=>near(SHORE,x,z)
/** The ground without the rampart. */
const given=(x,z)=>{
  const u=(x+760)/40,v=(z+1040)/40,i=Math.max(0,Math.min(31,Math.floor(u))),j=Math.max(0,Math.min(43,Math.floor(v))),s=Math.max(0,Math.min(1,u-i)),t=Math.max(0,Math.min(1,v-j)),[a,b]=[cells[j],cells[j+1]]
  return (a[i]*(1-s)+a[i+1]*s)*(1-t)+(b[i]*(1-s)+b[i+1]*s)*t
}
const inland=(x,z,natural=given(x,z))=>{const y=given(x,z),e=Math.max(-760-x,x-520,-1040-z,z-720)+130,w=soft(e,0,130),h=y+(natural-y)*w;return h}
const G=(x,z,natural)=>{
  if(x>-60&&z<620){const d=shore(x,z);if(wet(x,z))return .25-Math.min(3,.35+d*.075);const h=inland(x,z,natural);return d<70?Math.max(.25+Math.min(d,30)*.035,Math.min(h,.4+d*.11)):Math.max(.6,h)}
  const h=inland(x,z,natural);return h<.5?-1.5:h
}
/* A line in steps: places [x, z, outward x, outward z, way along it]. Outside lies on the right hand of whoever walks along it; from, to: outward at the ends, along the passage of a gate. */
const walk=(line,step=9,from,to)=>{
  const s=[0];for(let i=1;i<line.length;i++)s.push(s[i-1]+Math.hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]))
  const L=s.at(-1),p=d=>{const e=Math.max(0,Math.min(L,d));let i=1;while(i<line.length-1&&s[i]<e)i++;const t=(e-s[i-1])/(s[i]-s[i-1]),[a,b]=[line[i-1],line[i]];return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]},n=Math.ceil(L/step)
  return {long:L,rows:Array.from({length:n+1},(_,i)=>{const d=L*i/n,a=p(d-7),b=p(d+7),m=p(d),l=Math.hypot(b[0]-a[0],b[1]-a[1]),ox=-(b[1]-a[1])/l,oz=(b[0]-a[0])/l;return [i&&i<n?(a[0]+b[0]+m[0]*2)/4:m[0],i&&i<n?(a[1]+b[1]+m[1]*2)/4:m[1],...(!i&&from||i===n&&to||[ox,oz]),d]})}
}
const N=[-.669,-.743],S=[.07,.998],PARTS=[walk(NORTH,9,null,N),walk(WEST,9,N),walk(SOUTH,9,null,S),walk(EAST,9,S)],LATER=[walk(NORTH.slice(2),9,null,N),PARTS[1],PARTS[2],walk(EAST.slice(0,-1),9,S)]
/* Cross-sections from the inside outwards: [distance, height]. In 985 a bank with a walk behind its palisade and a ditch, today a broad mound. */
const THEN=[[-15,-.2],[-11.5,.9],[-6.5,3.2],[-3.6,4.8],[0,5],[.9,5],[4.5,3.1],[8,.9],[10.5,-.9],[13,-2.1],[15.5,-1.9],[19,0],[23,-.2]],TODAY=[[-23,-.3],[-17,1.2],[-10,4.4],[-4.5,6.9],[-1.4,7.7],[1.4,7.7],[5,6.6],[10,3.9],[15,1.2],[18.5,-.4],[21.5,-.5],[26,.1],[29,-.3]]
const rise=(profile,o)=>{for(let i=1;i<profile.length;i++)if(o<=profile[i][0]){const [a,b]=[profile[i-1],profile[i]];return o<a[0]?0:a[1]+(b[1]-a[1])*(o-a[0])/(b[0]-a[0])}return 0}
/** The land: the ground, a little lower where bank and ditch are drawn. */
export function land(x,z,natural,year=WALLED){
  let y=G(x,z,natural);if(year<=BUILT||x<-470||x>240||z<-430||z>310||wet(x,z))return y
  let low=0;for(const {rows,long} of PARTS){let best=1e9,row;for(const r of rows){const d=Math.hypot(r[0]-x,r[1]-z);if(d<best){best=d;row=r}}low=Math.max(low,(1-soft(best,12,20))*soft(Math.min(row[4],long-row[4]),9,20))}
  return y-low*2.9
}

export function build(k,ground){
  const g=(x,z)=>ground(x,z,OPEN),t=town(k,g),{loose,lane,house,fence,jetty,ship,mound}=t,own=props(k,g),{person,tree}=own,L=life(k,g,own,t)
  const A=[-1e4,BUILT],B=[BUILT+1,1069],C=[1070,1e4],during=(span,draw)=>k.using({span},draw),story=(name,text,draw)=>k.using({item:{name,text}},draw)

  /* ---- The rampart ---- */
  const strip=({rows,long},profile,ink,{cheek=2.4,high=()=>1}={})=>{
    const line=rows,ends=[0,cheek],at_=(r,[o,h],e)=>{const x=r[0]+r[2]*o,z=r[1]+r[3]*o;return [x,g(x,z)+(h>0?h*e*high(r[4]):h*Math.min(e,soft(Math.min(r[4],long-r[4]),4,16)+.1)),z]},e=r=>soft(Math.min(r[4],long-r[4]),-.4,cheek)*.98+.02
    // Two more rows close to the ends make the steep cheeks of the gaps.
    const between=(a,b,d)=>{const f=(d-a[4])/(b[4]-a[4]);return a.map((v,i)=>v+(b[i]-v)*f)},all=[line[0],between(line[0],line[1],ends[1]*.5),between(line[0],line[1],ends[1]),...line.slice(1,-1),between(line.at(-2),line.at(-1),long-ends[1]),between(line.at(-2),line.at(-1),long-ends[1]*.5),line.at(-1)]
    for(let j=1;j<profile.length;j++)loose(ink(j),SOIL,()=>{for(let i=1;i<all.length;i++){const [a,b]=[all[i-1],all[i]];k.quad(at_(a,profile[j-1],e(a)),at_(a,profile[j],e(a)),at_(b,profile[j],e(b)),at_(b,profile[j-1],e(b)))}})
  }
  const top=(r,o,profile)=>{const x=r[0]+r[2]*o,z=r[1]+r[3]*o;return [x,g(x,z)+rise(profile,o),z]}
  /* A palisade of split oak along a line of places. */
  const palisade=(rows,profile,o=1.1,h=2.3)=>loose('#7d6a50',WOOD,()=>{for(let i=1;i<rows.length;i++){
    const [a,b]=[top(rows[i-1],o,profile),top(rows[i],o,profile)],l=Math.hypot(b[0]-a[0],b[2]-a[2]),up=(p,y)=>[p[0],p[1]+y,p[2]],uv=[[-.3,0],[-.3,l],[h,l],[h,0]],q=[up(a,-.4),up(b,-.4),up(b,h),up(a,h)]
    k.quad(q[1],q[0],q[3],q[2],[uv[1],uv[0],uv[3],uv[2]]);const inner=[top(rows[i-1],o-.14,profile),top(rows[i],o-.14,profile)];k.quad(up(inner[0],-.4),up(inner[1],-.4),up(inner[1],h),up(inner[0],h),uv);k.quad(up(inner[0],h),up(inner[1],h),up(b,h),up(a,h))
    k.beam(up(inner[0],1.3),up(inner[1],1.3),.16,.14);for(let j=0;j<Math.round(l/1.5);j++){const f=j/Math.round(l/1.5);k.cone(a[0]+(b[0]-a[0])*f,a[2]+(b[2]-a[2])*f,.17,.05,a[1]+(b[1]-a[1])*f-.3,a[1]+(b[1]-a[1])*f+h+.35,5,{under:false})}
  }})
  /* A gate of posts and planks through the bank, with a platform above. turn: the way out. */
  const gate=(x,z,turn,w=4.6,deep=19)=>{
    const f=frame(x,z,turn),y=g(x,z),c=(a,b,h)=>{const [p,q]=at(f,a,b);return [p,y+h,q]},H=5,D=deep/2
    loose('#7b684e',WOOD,()=>{for(const s of [-1,1]){const b=s*w/2,l=[[-D,1.4],[-6,3.6],[-4.2,H],[4.2,H],[D-1,1.6]];for(let i=1;i<l.length;i++){const [u,h]=l[i-1],[v,e]=l[i],q=[c(u,b,-.5),c(v,b,-.5),c(v,b,e+.3),c(u,b,h+.3)],uv=[[-.5,u],[-.5,v],[e,v],[h,u]];s<0?k.quad(...q,uv):k.quad(q[1],q[0],q[3],q[2],[uv[1],uv[0],uv[3],uv[2]])
      const w0=[c(u,s*(w/2+.3),0),c(v,s*(w/2+.3),0),c(v,s*(w/2+.3),e+.3),c(u,s*(w/2+.3),h+.3)];s>0?k.quad(...w0):k.quad(w0[1],w0[0],w0[3],w0[2])
      }
      for(let u=-D+.5;u<=D-1;u+=2)k.beam(c(u,s*(w/2-.15),-.4),c(u,s*(w/2-.15),Math.abs(u)<4.4?H+.1:2.2),.3)}
      k.using({kind:PLAIN},()=>{for(let u=-4;u<=4;u+=2)k.beam(c(u,-w/2,H+.05),c(u,w/2,H+.05),.28,.3)})
      const q=rect(frame(...at(f,0,0),turn),8.6,w+2.4);k.solid(q,y+H+.18,y+H+.36)
      const wall=(p,q_,h=1.45)=>{const l=Math.hypot(q_[0]-p[0],q_[1]-p[1]),a=c(...p,H+.3),b=c(...q_,H+.3),a1=c(...p,H+.3+h),b1=c(...q_,H+.3+h),uv=[[0,0],[0,l],[h,l],[h,0]];k.quad(a,b,b1,a1,uv);k.quad(b,a,a1,b1,[uv[1],uv[0],uv[3],uv[2]])},b=w/2+1.1
      wall([4.2,b],[4.2,-b]);wall([-4.2,-b],[-4.2,b],.9);wall([-4.2,b],[4.2,b],.4);wall([4.2,-b],[-4.2,-b],.4)
      // The leaves of the gate stand open.
      for(const s of [-1,1]){const q0=[c(1.2,s*(w/2-.3),.05),c(3.4,s*(w/2-.36),.05),c(3.4,s*(w/2-.36),3.5),c(1.2,s*(w/2-.3),3.5)],uv=[[0,0],[0,2.2],[3.4,2.2],[3.4,0]];k.quad(...q0,uv);k.quad(q0[1],q0[0],q0[3],q0[2],[uv[1],uv[0],uv[3],uv[2]])}})
    loose('#86735a',WOOD,()=>{const p=(a,b)=>c(a,b,.14);k.quad(p(-D-3,w/2-.3),p(D+9,w/2-.3),p(D+9,-w/2+.3),p(-D-3,-w/2+.3),[[0,0],[0,deep],[w,deep],[w,0]]);for(const s of [-1,1])k.beam(c(D+1,s*(w/2-.3),0),c(D+9,s*(w/2-.3),0),.3,.4)})
  }
  const green=['#7f8f4e','#76884a','#6e8145','#889152'],turf=j=>j===4||j===5?'#a08d68':j<4?green[j%2]:j>8&&j<11?'#7a7350':green[2],lawn=j=>j===5?'#a39a72':green[j%3===0?1:j%2?0:2]
  during(B,()=>{
    story(['Semicircular rampart','Halbkreiswall'],['About 1.3 kilometres long, it enclosed 24 hectares. Built from around the middle of the 10th century and raised in many phases, it ended some seven to nine metres high. Its line is measured. Height, palisade and ditch are estimated for 985.','Rund 1,3 Kilometer lang umschloss er 24 Hektar. Begonnen wurde er um die Mitte des 10. Jahrhunderts und in vielen Phasen erhöht, am Ende auf etwa sieben bis neun Meter. Sein Verlauf ist gemessen. Höhe, Palisade und Graben sind für 985 geschätzt.'],()=>{for(const p of PARTS){strip(p,THEN,turf,{cheek:.5});palisade(p.rows,THEN)}})
    story(['North and south gate','Nord- und Südtor'],['The road from Jutland came in by the north gate and left by the south gate. The timber gates are an invention after other ringworks of the time.','Die Straße aus Jütland führte durch das Nordtor herein und durch das Südtor hinaus. Die hölzernen Tore sind erfunden, nach dem Vorbild anderer Ringwälle der Zeit.'],()=>{gate(-276.5,-285.5,318);gate(-38,249.5,176)})
    story(['Passage of the brook','Bachdurchlass'],['Here the brook entered the town through the rampart. The wooden grating is invented.','Hier trat der Bach durch den Wall in die Stadt. Das hölzerne Gitter ist erfunden.'],()=>loose('#6d5b45',WOOD,()=>{const f=frame(-409.5,62,58),y=g(-409,62);for(let u=-4;u<=4;u+=.7){const [x,z]=at(f,0,u);k.cone(x,z,.16,.08,y-1,y+3.4,5,{under:false})}for(const h of [1.2,2.7])k.beam((([x,z])=>[x,y+h,z])(at(f,0,-4.6)),(([x,z])=>[x,y+h,z])(at(f,0,4.6)),.2)}))
    story(['Connection Wall','Verbindungswall'],['This arm of the Danevirke, built around 968, tied the town to the Main Rampart 3.5 kilometres to the west and shut the land between the Schlei and the marshes.','Dieser Arm des Danewerks, um 968 gebaut, verband die Stadt mit dem Hauptwall 3,5 Kilometer weiter westlich und sperrte das Land zwischen Schlei und Sümpfen.'],()=>{const w=walk(DANEVIRKE,26),p=[[-7,-.2],[-4.5,2.6],[-1.5,5],[1,5],[4,3],[7.5,-.2]];strip(w,p.map(([o,h])=>[-o,h]).reverse(),j=>green[j%4]);palisade(w.rows.slice(0,24),p.map(([o,h])=>[-o,h]).reverse(),-1.1,1.9)})
    story(['Stairs to the wall walk','Treppen zum Wehrgang'],['Steps of split logs lead up the inner slope to the walk behind the palisade, so that men could reach any stretch quickly. Their places are invented.','Stufen aus Spalthölzern führen die innere Böschung hinauf zum Wehrgang hinter der Palisade, damit Männer jeden Abschnitt schnell erreichen. Ihre Plätze sind erfunden.'],()=>loose('#8a7455',WOOD,()=>{for(const [n,e] of [[0,.55],[1,.12],[1,.42],[1,.8],[2,.2],[2,.62],[3,.3],[3,.75]]){const R=PARTS[n].rows,row=R[Math.floor(e*R.length)],p=(o,b)=>{const x=row[0]+row[2]*o-row[3]*b,z=row[1]+row[3]*o+row[2]*b;return [x,g(x,z)+rise(THEN,o)+.12,z]};for(let j=0;j<20;j++){const o=-13.4+j*.52;k.beam(p(o,-1),p(o,1),.36,.22)}for(const b of [-1.05,1.05])k.beam(p(-13.6,b),p(-3.4,b),.12,.3)}}))
    for(const [x,z,ink] of [[-272,-296,'#7d2f2a'],[-33,255,'#c69a3f']]){own.banner(x,z,g(x,z)+5.3,{h:4.6,wide:1.9,high:1.1,ink,turn:70})}
    for(let i=0;i<15;i++){const r=PARTS[[1,1,2,2,3,0,1,3,0,1,2,3,1,0,2][i]].rows,q=top(r[2+Math.floor(chance(i)*(r.length-4))],-.8,THEN);person(q[0],q[2],chance(i+.5)*360,{y:q[1],coat:['#7d2f2a','#39506b','#6d6a3e'][i%3],spear:true,shield:i%2?'#a5463a':'#c9b48a'})}
  })
  during(C,()=>story(['Semicircular rampart','Halbkreiswall'],['The bank still stands up to ten metres high, and a path runs along its crest. The north is open grass, trees cover the west and the south. The heights here come from space and are good to about two metres.','Der Wall steht noch bis zu zehn Meter hoch, auf seiner Krone läuft ein Weg. Der Norden ist offenes Gras, im Westen und Süden stehen Bäume. Die Höhen stammen hier aus dem All und sind auf etwa zwei Meter genau.'],()=>{
    LATER.forEach((p,n)=>strip(p,TODAY,lawn,{cheek:9,high:d=>[.82,.92,1.08,1.05][n]+.06*Math.sin(d*.05)}))
    LATER.forEach((p,n)=>p.rows.forEach((r,i)=>{const m=n?3:i%4?0:1;for(let j=0;j<m;j++){const o=(chance(i+n*50+j*.31)-.5)*36+4*(j-1);if(Math.abs(o)<2.4)continue;const q=top(r,o,TODAY);tree(q[0]+chance(i+j*.7)*5,q[2]+chance(i*2+j)*5,{y:q[1]-.6,h:10+chance(i+j*.2+n)*8,ink:['#56693a','#667a42','#4c6234','#6d7c40'][(i+j)%4],kind:'crown'})}}))
  }))

  /* ---- The Viking Age ---- */
  drawHedeby(k,g,own,{open:A,walled:B,all:[-1e4,1069],ring:[...NORTH,...WEST,...SOUTH,...EAST,[222,150],[240,20],[190,-110],[90,-200],[40,-260],[18,-330]],sea:(x,z,d)=>wet(x,z)||x>-80&&shore(x,z)<d})
  during([-1e4,1069],()=>{lane([[-298,-310],[-340,-375],[-430,-520],[-560,-760],[-700,-1040]],4,'#86724f',SOIL,{every:9});lane([[-37,264],[-30,310],[-60,420],[-110,640],[-150,900]],4,'#86724f',SOIL,{every:9})})

  /* ---- The hillfort ---- */
  story(['Hillfort','Hochburg'],['A low bank crowns the hill north of the town, with more than fifty small burial mounds inside. Its age is unknown, but some of the graves are of the Viking Age.','Ein niedriger Wall krönt den Hügel nördlich der Stadt, darin liegen mehr als fünfzig kleine Grabhügel. Sein Alter ist unbekannt, einige der Gräber stammen aus der Wikingerzeit.'],()=>{
    strip(walk([...HILLFORT,HILLFORT[0]],14),[[-6,-.2],[-1.5,1.7],[1.5,1.7],[7,-.2]],j=>green[j%4],{cheek:4});for(let i=0,m=0;i<140&&m<46;i++){const x=-12+chance(i+.3)*86,z=-800+chance(i+.7)*145;if(within(HILLFORT,x,z)&&near([...HILLFORT,HILLFORT[0]],x,z)>9){mound(x,z,2.2+chance(i)*1.4,.7+chance(i+.5)*.5);m++}}
  })
  for(const [span,n] of [[[-1e4,1069],26],[C,120]])during(span,()=>{for(let i=0;i<n;i++){const a=chance(i+.12)*6.283,r=Math.sqrt(chance(i+.44)),x=30+Math.cos(a)*r*105,z=-725+Math.sin(a)*r*125;if(!wet(x,z)&&shore(x,z)>8&&(n<99||Math.hypot(x-136,z+652)>50))tree(x,z,{h:13+chance(i+.6)*8,ink:['#56693a','#4c6234','#5f7340'][i%3],kind:'crown'})}})

  /* ---- Today ---- */
  during(C,()=>{
    const clay='#c3914f',grey='#8f8168',thatch={moss:true,eaves:1.9}
    story(['Seven rebuilt houses','Sieben nachgebaute Häuser'],['Built between 2005 and 2008 on the spot where such houses were dug up, with tools and timber as in the Viking Age. They follow the ground plans found in the settlement of the 9th century. Outlines are measured, heights estimated from photographs.','Zwischen 2005 und 2008 dort gebaut, wo solche Häuser ausgegraben wurden, mit Werkzeug und Holz wie in der Wikingerzeit. Sie folgen Grundrissen des 9. Jahrhunderts aus der Siedlung. Die Umrisse sind gemessen, die Höhen nach Fotos geschätzt.'],()=>{
      house(-18.4,-24.6,75,13.3,4.7,9001,{...thatch,props:true,ink:clay,rise:3,doors:[[3,1.5]]});house(-19.5,-14.3,90,16.1,6.7,9002,{...thatch,ink:clay,wall:'clay',rise:4.1,eaves:2.1,props:true,doors:[[1,0],[2,-3]]});house(-19.5,-6.7,90,13.8,6,9003,{...thatch,roof:'hip',ink:clay,rise:3.8,doors:[[3,2]]})
      house(-16.5,.5,90,5.7,4.1,9004,{...thatch,roof:'hip',wall:'stave',rise:2.7,doors:[[1,0]]});house(-20.9,15.2,68,12,6.7,9005,{...thatch,roof:'hip',wall:'board',rise:4.2,doors:[[2,2]]});house(-4,-1.7,90,4.7,3.2,9006,{...thatch,roof:'hip',wall:'stave',rise:2.3,doors:[[0,0]]})
      house(1.6,-9.7,80,17.2,6.8,9007,{...thatch,wall:'board',rise:4.2,eaves:2.1,props:true,doors:[[2,-4],[3,4]]})
    })
    const tent=(x,z,turn,l,w)=>{const f=frame(x,z,turn),y=g(x,z),c=(a,b,h)=>{const [p,q]=at(f,a,b);return [p,y+h,q]};loose('#e4dcc8',PLASTER,()=>{for(const s of [-1,1]){t.both(c(-l/2,s*w/2,.1),c(l/2,s*w/2,.1),c(l/2,0,2.5),c(-l/2,0,2.5))}});loose('#7a6750',WOOD,()=>{k.beam(c(-l/2-.3,0,2.52),c(l/2+.3,0,2.52),.12);for(const e of [-1,1])for(const s of [-1,1])k.beam(c(e*l/2,s*w/2,0),c(e*l/2,-s*.25,2.9),.1)})}
    tent(-2,8,90,5,3.2);tent(1.8,-28.3,90,8,3.4);tent(14.4,.3,80,6,3.2);person(-5,5,200,{coat:'#7d2f2a'});person(-3.6,5.6,260,{coat:'#8a7a66',cloak:'#39506b'})
    // Service buildings behind the village.
    for(const [x,z,turn,l,w,h] of [[-60,29.5,102,22,7.3,3.2],[-34,41.3,102,11.8,8.6,3.4],[-75,46.7,102,6,5,2.8]]){const f=frame(x,z,turn),y=g(x,z);loose(grey,WOOD,()=>k.box(f,l,w,y-.6,y+h));loose('#77864a',LEAVES,()=>k.box(f,l+.7,w+.7,y+h,y+h+.28))}
    const ways=[[[-39,249],[-45,223],[-170,-41],[-269,-277],[-277,-287]],[[-130,43],[-108,42],[-90,38],[-72,26],[-43,19],[-33,10],[-10.6,6.3]],[[-33,-18.8],[20,-18.6],[33,-22.5],[89,-51],[105,-57],[120,-53.6],[132,-44]],[[-634,-264],[-562,-255],[-469,-236],[-426,-233],[-345,-267],[-279,-291]],[[-282,-306],[-274,-315],[-167,-369],[-119,-405],[-53,-423],[-41,-429]],[[-8,6],[8,-2],[13,-18]]]
    ways.forEach((w,i)=>lane(w,[2.4,2.6,2.2,2.6,2,2][i],'#ab9d7d',PLASTER,{every:8}));lane([[-12,5],[-10,-5],[-9.6,-18],[-9,-24]],1.6,'#8d7a5d',WOOD);lane([[-10.5,2],[4,-3],[12,-12]],1.4,'#8d7a5d',WOOD)
    // Around the village stands a fence of split posts, no two of the same height.
    loose('#8d7c62',WOOD,()=>[[[-40,-30],[-41,22],[-28,28],[-10,24]],[[-40,-30],[-20,-34],[8,-34]]].forEach((line,n)=>walk(line,.62).rows.forEach(([x,z],i)=>{const h=1.25+chance(i+n*300)*.7,y=g(x,z);if(!(i%27))return;k.cone(x,z,.15,.1,y-.3,y+h,4,{under:false})})))
    fence([[-10,-20.5],[-7.5,-13],[-8,-2]],{h:1});fence([[8,3],[18,5],[20,-8]],{h:1})
    story(['Pier and Viking boat','Landesteg und Wikingerboot'],['A pier as in the old harbour, with the replica of a small boat of the Viking Age.','Ein Steg wie im alten Hafen, daran der Nachbau eines kleinen Bootes der Wikingerzeit.'],()=>{jetty([130,-44.3],[173,-46],9,{ink:'#9a8d78'});ship(158,-39.2,88,{l:6.6,w:1.6,deep:.3,side:.45,stem:1.1,mast:4.2,sail:['#d8cbb0','#d8cbb0'],set:false})})
    for(const [x,z,r,i] of [[-24,4,120,0],[-8,-16,20,1],[70,-40,100,2],[74,-41,280,3],[150,-44,60,4],[-170,-30,150,5],[-60,30,90,1]])person(x,z,r,{coat:['#3a5a7a','#a33d35','#4a4a48','#c9b24a','#5a7a52','#7a5a7a'][i]})
    // Among the houses: tables, a loom, racks, wood, an oven, beds of herbs, shields on a wall, birches.
    const own_=(x,z,turn=0)=>frame(x,z,turn),table=(x,z,turn)=>{const f=own_(x,z,turn),c=L.place(f);loose('#9a8260',WOOD,()=>{k.beam(c(-1.1,0,.72),c(1.1,0,.72),.7,.07);for(const a of [-.8,.8])k.beam(c(a,0,0),c(a,0,.7),.12,.5);for(const b of [-.8,.8]){k.beam(c(-1.1,b,.42),c(1.1,b,.42),.28,.07);for(const a of [-.8,.8])k.beam(c(a,b,0),c(a,b,.4),.1)}})}
    table(-3.5,2.6,80);table(4.4,-3,20);L.loom(own_(-9,-11.6,90),0);L.rack(own_(-6.5,-28.4,80),2.8,'cloth',2);L.rack(own_(11,-4.5,20),2.6,'fish');L.logs(own_(-29.4,-1,0),2.6,5);L.logs(own_(-31,-25,75),2.4,4);L.block(own_(-29.2,2.6,40));L.oven(own_(6,1.4,200),.7);L.bed(own_(-33,9,0),4,1.5,1);L.bed(own_(-35.4,9,0),4,1.5,2);L.bed(own_(-34,-14,0),3.4,1.4,0);L.hay(own_(-34,20,0),1.2,2.4);L.fire(own_(-5.2,8.6,0));L.quern(own_(-8,.4,0));L.hens(own_(-31,4,0),2);L.goods(-1.2,-26,90,6,g(-1.2,-26)+.1);L.goods(1.5,-31,20,4,g(1.5,-31)+.1)
    for(const [x,z,r,i] of [[-3.6,1.6,170,0],[-2.6,3.7,350,1],[-8,-12.4,180,2],[5,3,250,3]])person(x,z,r,{coat:['#8a5a45','#6d6a3e','#5b7386','#c9b790'][i]})
    for(const [x,z,h] of [[-37,-6,8],[-38,14,9],[-24,27,8],[11,-29,7],[-44,-20,10],[16,12,6],[-31,-37,9]])tree(x,z,{h,kind:'round',ink:'#7d9150'})
    story(['Viking Museum Haithabu','Wikinger Museum Haithabu'],['The museum opened in 1985 on the meadow by the Noor. Its halls of boards under roofs of zinc recall upturned boats. The longship from the harbour, the bell and the finds from the town are shown here. Outline from map data, heights and roofs drawn after photographs.','Das Museum wurde 1985 auf der Wiese am Noor eröffnet. Seine Hallen aus Brettern unter Zinkdächern erinnern an kieloben liegende Boote. Hier sind das Langschiff aus dem Hafen, die Glocke und die Funde aus der Stadt zu sehen. Umriss aus Kartendaten, Höhen und Dächer nach Fotos gezeichnet.'],()=>{
      const y=g(135,-655)+.2;for(const [x,z] of [[118.5,-647.7],[133.4,-640.2],[139,-658.5],[140.8,-674],[153.3,-665.6],[152,-630]])L.pavilion(x,z,153,y)
      loose('#6f838b',PLAIN,()=>{for(const [x,z,turn,l,w] of [[126,-645,63,9,3],[136.5,-649.5,63,9,3],[140,-666.5,153,8,3],[146.6,-662.5,63,8,3],[143,-636,63,10,3],[151.5,-648,153,18,4]])k.box(own_(x,z,turn),l,w,y-.6,y+3.1)});loose('#a3a9a9',PLAIN,()=>{for(const [x,z,turn,l,w] of [[126,-645,63,9,3.4],[136.5,-649.5,63,9,3.4],[140,-666.5,153,8,3.4],[146.6,-662.5,63,8,3.4],[143,-636,63,10,3.4],[151.5,-648,153,18,4.4]])k.box(own_(x,z,turn),l,w,y+3.1,y+3.3)});L.box(own_(112,-663,63),0,0,6,3,-.4,2.6)
    })
    for(const w of [[[66,-628],[54,-601],[30,-574],[-6,-523],[-19,-488],[-26,-473],[-33,-450],[-41,-429]],[[-41,-429],[-40,-417],[-47,-395],[-54,-386],[-66,-378],[-80,-370]],[[136,-736],[119,-692],[86,-646],[66,-628]],[[136,-736],[140,-734],[138,-718],[127,-690]]])lane(w,2.2,'#ab9d7d',SOIL,{every:9})
    loose('#84705a',WOOD,()=>{for(const [x,z,r] of [[-156,-2,60],[-112,50,90],[-186,-70,60],[8,264,180],[-98,-386,20],[-297,-270,300],[-42,-427,0]]){const c=L.place(own_(x,z,r));k.beam(c(0,-.9,.45),c(0,.9,.45),.45,.08);k.beam(c(-.24,-.9,.78),c(-.24,.9,.78),.06,.3);for(const b of [-.7,.7])k.beam(c(0,b,-.2),c(0,b,.42),.35,.12)}
      for(const [x,z,r] of [[-117,51,90],[-80,-375,20],[-184,-327,20],[-261,-296,320],[-279,-305,320]]){const c=L.place(own_(x,z,r));for(const b of [-.6,.6])k.beam(c(0,b,-.2),c(0,b,1.5),.1);k.beam(c(.05,-.7,1.25),c(.05,.7,1.25),.06,.8)}
      for(const [x,z,r] of [[-90,38,25],[-80,-370,120],[-257,-291,30]]){const c=L.place(own_(x,z,r));for(const b of [-1.5,1.5])k.beam(c(0,b,-.3),c(0,b,1.4),.18);for(let j=0;j<4;j++)k.beam(c(0,-1.5,.3+j*.27),c(0,1.5,.3+j*.27),.05,.11);k.beam(c(.03,-1.5,.3),c(.03,1.5,1.1),.05,.1)}})
    story(['Cattle at the Noor','Rinder am Noor'],['Shaggy Highland cattle and sheep keep the meadows by the shore open. Where they stand is invented.','Zottige Hochlandrinder und Schafe halten die Wiesen am Ufer offen. Wo sie stehen, ist erfunden.'],()=>{for(let i=0;i<9;i++)t.beast(70+chance(i+.4)*60,-10+chance(i+.9)*70,chance(i)*360,1.15,['#8a4f28','#a0632f','#5f3a22'][i%3],true)})
    // Hedges between the meadows and reeds on the shore.
    const hedges=[[[-84,129],[49,100]],[[-63,172],[105,133]],[[-92,131],[-41,236]],[[-164,-41],[7.5,-81]],[[-182,-89],[22,-138]],[[-208,-144],[-79,-173]],[[-293,2],[-216,208]],[[-270,-272],[-172,-40],[-95,126]],[[-124,229],[-238,-38]],[[-279,-47],[-333,-165]],[[-50,-28],[-48,20]]]
    hedges.forEach((h,n)=>walk(h,4.6).rows.forEach((r,i)=>{const e=chance(i+n*31);if(e<.1)return;const x=r[0]+(e-.5)*2,z=r[1]+(chance(e*9)-.5)*2;tree(x,z,{h:e>.94?9+e*4:3+e*2.4,kind:e>.94?'crown':'bush',ink:['#5d6d3a','#6b7a42','#55683c'][i%3]})}))
    let n=0;for(let i=0;i<NOOR.length;i++){const [a,b]=[NOOR[i],NOOR[(i+1)%NOOR.length]];if(a[0]>240||a[1]<-420||a[1]>250)continue;const l=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let u=0;u<l;u+=3){const x=a[0]+(b[0]-a[0])*u/l,z=a[1]+(b[1]-a[1])*u/l;if(Math.abs(z+45)<9)continue
      for(let j=0;j<2;j++){n++;const p=x+(chance(n)-.5)*8,q=z+(chance(n+.5)-.5)*8,r=.5+chance(n+.2)*.8;loose(['#a89b62','#8f8f52','#b5a570','#7f8a4c'][n%4],LEAVES,()=>{for(let e=0;e<4;e++){const w=chance(n+e*.17)*6.283,dx=Math.cos(w),dz=Math.sin(w),h=1.5+chance(n+e*.3)*1.2,a_=[p+dx*r*.6-dz*.16,-.6,q+dz*r*.6+dx*.16],b_=[p+dx*r*.6+dz*.16,-.6,q+dz*r*.6-dx*.16],c_=[p+dx*r*1.1,h,q+dz*r*1.1],uv=[[0,0],[.3,0],[.15,h]];k.tri(a_,b_,c_,uv);k.tri(b_,a_,c_,uv)}})}}}
    for(let i=0;i<60;i++){const x=20+chance(i+.33)*135,z=20+chance(i+.71)*170;if(!wet(x,z)&&shore(x,z)>6&&shore(x,z)<45)tree(x,z,{h:4+chance(i)*6,kind:i%3?'bush':'crown',ink:['#5d6d3a','#74804a','#55683c'][i%3]})}
    for(let i=0;i<240;i++){const a=chance(i+.21)*6.283,r=460+chance(i+.83)*650,x=-60+Math.cos(a)*r,z=Math.sin(a)*r-60;if(!wet(x,z)&&g(x,z)>.8&&(x<-100||shore(x,z)>12))tree(x,z,{h:9+chance(i+.4)*8,ink:['#56693a','#667a42','#4c6234'][i%3],kind:'crown'})}
    for(let i=0;i<14;i++)t.beast(-130+chance(i+.2)*70,-120+chance(i+.8)*60,chance(i)*360,.7,'#d6cfbf')
  })
}

export const castle={
  id:'haithabu',name:['Haithabu (Hedeby)','Haithabu'],place:['Germany','Deutschland'],spot:[9.5672,54.4912],zero:0,dem:'haithabu',usual:WALLED,seed:61,reach:330,wide:9,lands:[BUILT],shade:[-80,-40,440],
  soil:{uGrass:'#74904a',uDry:'#8d9656',uSoil:'#88805c',uRock:'#7f7d58',uTree:'#4a6130',uPath:'#a3967c',uWater:'#46605c'},sun:[214,34],air:['#86acd2','#dde5e6'],haze:.00013,sea:{y:0,ink:'#4a6a6e'},fade:[1100,1900],fields:.6,farthest:1300,
  stages:[[OPEN,['The open trading town, about 890','Die offene Handelsstadt, um 890'],['Before the rampart. Houses crowd along the brook and the shore, the first jetties reach into the Noor and the older settlement in the south is nearly deserted. Lanes and shore follow digs and measurements. The single houses are invented.','Vor dem Bau des Walls. Häuser drängen sich an Bach und Ufer, die ersten Landebrücken reichen ins Noor, und die ältere Siedlung im Süden ist fast verlassen. Wege und Ufer folgen Grabungen und Messungen. Die einzelnen Häuser sind erfunden.']],
    [WALLED,['The town behind its rampart, about 985','Die Stadt hinter ihrem Wall, um 985'],['Hedeby at its height under Harald Bluetooth, with 1,500 to 2,000 people. The rampart joins the town to the Danevirke, and the quay is a market. The line of the rampart is measured, its height then is estimated. Gates, palisade, jetties and houses are reconstructed.','Haithabu in seiner Blüte unter Harald Blauzahn, mit 1.500 bis 2.000 Menschen. Der Wall bindet die Stadt an das Danewerk, und der Kai ist ein Markt. Der Verlauf des Walls ist gemessen, seine damalige Höhe geschätzt. Tore, Palisade, Landebrücken und Häuser sind rekonstruiert.']],
    [NOW,['Haithabu today','Haithabu heute'],['Meadows inside the rampart, seven rebuilt houses, a pier and hedges. World Heritage since 2018, together with the Danevirke.','Wiesen im Wall, sieben nachgebaute Häuser, ein Steg und Hecken. Seit 2018 mit dem Danewerk Welterbe.']]],
  home:[[-40,2,-20],118,24,560],cover:[[-10,2,-30],112,20,430],mini:{view:[[384,5.5,-40],160,10,27],foot:0,loose:true},table:[-20,-40,225,118],
  sights:[
    [['Town and rampart','Stadt und Wall'],[-100,0,-40],160,42,900],[['Harbour and market','Hafen und Markt'],[160,3,-20],78,13,170],[['Longship at the quay','Langschiff am Kai'],[184,2,38],120,12,48],[['Along the brook','Am Bach'],[0,5,10],84,10,62],
    [['North gate','Nordtor'],[-277,18,-286],338,9,40],[['Connection Wall','Verbindungswall'],[-450,17,58],300,20,200],[['Pit houses','Grubenhäuser'],[-190,10,-190],150,17,95],
    [['Inside a house','In einem Haus'],[24,2,-30],180,34,25],[['Smithy','Schmiede'],[6.5,2,-172],70,20,19],[['Bead maker','Perlenmacher'],[-21.5,2,-160],60,20,17],[['Comb maker','Kammmacher'],[93.5,2,-84],10,20,17],
    [['House being built','Hausbau'],[22.4,2.5,79],130,20,32],[['Offering to the gods','Opfer für die Götter'],[-41.5,4.6,30],320,16,20],[['Church and bell','Kirche und Glocke'],[-206,8,-178],195,18,42],[['Boatyard','Bootsbau'],[168.7,2,184.3],190,17,34],[['Goods on the quay','Waren am Kai'],[176,2,25],190,16,34],
    [['First jetties, 890','Erste Landebrücken, 890'],[120,2,-60],70,14,200,OPEN],[['Southern settlement, 890','Südsiedlung, 890'],[92,9,320],160,20,95,OPEN],
    [['Rebuilt houses, today','Nachgebaute Häuser, heute'],[-12,5,-6],128,16,58,NOW],[['Viking Museum, today','Wikinger Museum, heute'],[136,5,-652],215,22,130,NOW],[['Rampart, today','Wall, heute'],[-110,4,-60],150,34,820,NOW],[['Pier, today','Landesteg, heute'],[152,2,-44],52,9,60,NOW]
  ],
  cuts:[],
  story:[
    ['Around 800 Hedeby grew from a hamlet into the greatest trading town of the North. It lay where the land bridge between the North Sea and the Baltic is narrowest: goods came up the Schlei by ship and went on by cart for some 18 kilometres to the Treene. In 808 the Danish king Godfred settled the merchants of Reric here. Furs, slaves, walrus ivory, wine, glass and millstones changed hands, coins were struck, and combs, beads and brooches were made in the workshops.','Um 800 wuchs Haithabu von einem Weiler zum größten Handelsplatz des Nordens. Es lag, wo die Landbrücke zwischen Nord- und Ostsee am schmalsten ist: Waren kamen zu Schiff die Schlei herauf und gingen auf Karren etwa 18 Kilometer weiter zur Treene. 808 siedelte der dänische König Göttrik die Kaufleute von Reric hier an. Felle, Sklaven, Walrosszahn, Wein, Glas und Mühlsteine wechselten den Besitzer, Münzen wurden geschlagen, und in den Werkstätten entstanden Kämme, Perlen und Fibeln.'],
    ['In the 10th century a rampart rose around the town and was joined to the Danevirke. Harald Hardrada of Norway burned Hedeby around 1050, and in 1066 a Slavic army destroyed it. The people moved across the Schlei to Schleswig. The place was forgotten until Sophus Müller recognised it inside the rampart in 1897. Digs began in 1900, and in 1979 the wreck of a longship was lifted from the harbour. The museum shows it today.','Im 10. Jahrhundert entstand der Wall um die Stadt und wurde mit dem Danewerk verbunden. Harald der Harte von Norwegen brannte Haithabu um 1050 nieder, 1066 zerstörte es ein slawisches Heer. Die Bewohner zogen über die Schlei nach Schleswig. Der Ort war vergessen, bis Sophus Müller ihn 1897 im Halbkreiswall erkannte. Ab 1900 wurde gegraben, 1979 hob man das Wrack eines Langschiffs aus dem Hafen. Das Museum zeigt es heute.']
  ],
  themes:[['V',['Viking Age','Wikingerzeit']]],
  sources:[['Haithabu and Danevirke: semicircular rampart','https://haithabu-danewerk.de/en/semicircular-rampart/'],['KuLaDig: Connection Wall of the Danevirke','https://www.kuladig.de/Objektansicht/KLD-271243'],['Medieval Histories: the bell of Haithabu','https://www.medieval.eu/?p=23005'],['Schools History: Al-Tartushi visits Hedeby','https://schoolshistory.org.uk/topics/primary-history/source-material-the-vikings/source-material-al-tarsushi-visits-hedeby/'],['UNESCO World Heritage: Hedeby and the Danevirke','https://whc.unesco.org/en/list/1553/'],['EXARC: Haithabu','https://exarc.net/venues/wikinger-museum-haithabu-de'],['Copernicus DEM GLO-30','https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM'],['OpenStreetMap','https://www.openstreetmap.org/copyright']],
  about:['The line of the rampart, the shore, the pier, the ways and the outlines of the seven rebuilt houses follow OpenStreetMap, the rampart checked against heights from space and photographs. Those heights are good to about two metres. The heights of the houses are estimated from photographs. For the Viking Age the lanes, the brook, the cemeteries and the settled area follow published plans, good to about twenty metres. The water stands at today’s level. Number and shape of the jetties, the palisade in the harbour, the gates, the height of the rampart in 985 and the church, the workshops, the goods and nearly all houses, fences, boats and people are reconstructed or invented. Only some five percent of the town has been excavated.','Der Verlauf des Walls, das Ufer, der Steg, die Wege und die Umrisse der sieben nachgebauten Häuser folgen OpenStreetMap, der Wall ist mit Höhen aus dem All und Fotos geprüft. Diese Höhen sind auf etwa zwei Meter genau. Die Höhen der Häuser sind nach Fotos geschätzt. Für die Wikingerzeit folgen Wege, Bach, Gräberfelder und besiedelte Fläche veröffentlichten Plänen, auf etwa zwanzig Meter genau. Das Wasser steht auf heutiger Höhe. Zahl und Form der Landebrücken, die Palisade im Hafen, die Tore, die Höhe des Walls um 985 die Kirche, die Werkstätten, die Waren und fast alle Häuser, Zäune, Boote und Menschen sind rekonstruiert oder erfunden. Nur etwa fünf Prozent der Stadt sind ausgegraben.'],
  land,build
}
