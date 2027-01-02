import {PI,clay,dark,home,iron,linen,pale,stone,turnTo,wicker,wood} from '../everyday/models/parts.js'

// A writing room of a monastery, about 1150, with the five steps of a book side by side from left to right: skin, lines, writing, painting, binding.
// In truth they took months and were seldom done in one room. views: where the visitor looks for each step, [angle, height, zoom] and the middle of the view.
const X={skin:-4.3,lines:-2.15,write:0,paint:2.15,bind:4.3}
export default ()=>home([16,15,1],h=>{
  const {box,bar,ball,at,wall,person,pad,tube,turned,ring,loft}=h,W=11.6,D=4.2,H=3.3,x0=-W/2,z0=-D/2
  const lime=['#d9d0bd','paint'],ashlar=['#b5a88e','paint'],skin=['#e9dcbd','cloth'],ink=['#241a12','paint'],red=['#9c2b1c','paint'],blue=['#2b4a8a','paint'],gold=['#d9ac3c','metal'],leather=['#6b3f24','leather'],glass=['#dfeef0','shade']
  box([0,-.14,0],[W+.5,.28,D+.5],['#8c8371','paint'])
  for(let i=0;i<20;i++)for(let j=0;j<7;j++)box([x0+(i+.5)*W/20,.005+.004*h.roll(),z0+(j+.5)*D/7],[W/20*.97,.02,D/7*.97],['#a59a84','#9a8f78','#b0a58e'][Math.floor(h.roll()*3)].length?[['#a59a84','#9a8f78','#b0a58e'][Math.floor(h.roll()*3)],'paint']:stone)
  // The back wall with a window over each place: writing needs daylight, and no flame was allowed near the books.
  const places=Object.values(X),holes=places.map(x=>[x-x0-.42,x-x0+.42,1.35,2.45])
  wall([x0,z0],[W/2,z0],H,.4,lime,holes);wall([x0,z0],[x0,D/2],H,.4,lime);wall([W/2,z0],[W/2,D/2],.5,.4,lime);wall([x0,D/2],[W/2,D/2],.12,.3,ashlar)
  for(const x of places){
    for(let i=0;i<9;i++){const a=PI*(i+.5)/9;at([x-.5*Math.cos(a),2.45+.5*Math.sin(a),z0+.2],[0,0,PI/2-a],()=>box([0,0,0],[.19,.17,.06],ashlar))}
    // The round head of the window is a pane set on the wall.
    loft([.205,.215].map(z=>Array.from({length:13},(_,i)=>{const a=PI*i/12;return [x-.41*Math.cos(a),2.44+.41*Math.sin(a),z0+z]})),glass)
    box([x,1.9,z0],[.84,1.1,.02],glass);for(const s of [-1,1])box([x+s*.5,1.9,z0+.21],[.16,1.1,.06],ashlar);box([x,1.3,z0+.22],[1.25,.09,.14],ashlar)
    for(let i=-2;i<3;i++)bar([x+i*.16,1.35,z0+.03],[x+i*.16,2.45,z0+.03],.008,iron,.008,5);for(let i=1;i<5;i++)bar([x-.42,1.35+i*.22,z0+.03],[x+.42,1.35+i*.22,z0+.03],.006,iron,.006,5)
  }
  // Beams
  for(let i=0;i<9;i++)box([x0+.2+i*(W-.4)/8,H+.06,z0+.75],[.16,.2,1.7],dark)
  // Monks in the black habit of the Benedictines, with a shaven crown or a hood. The parchmenter is a layman.
  const habit=['#2b2725','cloth'],shoes=['#3a2a1e','leather']
  const monk=(x,z,turn,o={},hood)=>{const low=o.pose==='sit'?.44:0;person([x,0,z],turn,{barefoot:false,boots:shoes,coat:habit,skirt:.08,flare:.08,belt:'brown',hair:'#4a3626',hold:'work',...hood?{veil:habit}:{},...o,extra:()=>{if(!hood)ball([-.012,1.735,0],[.078,.035,.074],['#d3a682','skin'],{n:14});o.held?.(low)}})}
  const book=([x,y,z],[l,t,w],c,turn=0)=>at([x,y,z],[0,turn,0],()=>{box([0,t/2,0],[l*.95,t*.8,w*.95],skin);box([0,t*.94,0],[l,t*.12,w],c);box([0,t*.06,0],[l,t*.12,w],c);box([-l/2,t/2,0],[.012,t,w],c);for(const s of [-1,1])box([l*.5,t/2,s*w*.3],[.02,t*.7,.018],gold)})
  /** A desk with a sloping top, seen from the seat at +z. */
  const desk=(x,z,y=.78,l=.95)=>{for(const s of [-1,1]){box([x+s*(l/2-.04),y/2,z],[.07,y,.5],wood);box([x+s*(l/2-.04),.04,z],[.1,.08,.62],wood)}box([x,.28,z],[l-.1,.05,.1],wood);at([x,y+.13,z],[.5,0,0],()=>{box([0,0,0],[l,.04,.66],pale);box([0,.03,.32],[l,.05,.03],wood)})}
  const onDesk=(x,z,y,draw)=>at([x,y+.155,z],[.5,0,0],draw)
  /** An open sheet with columns of writing. */
  const page=(l,w,rows,done,at0=0)=>{for(const s of [-1,1]){box([s*l/4+at0,.004,0],[l/2*.985,.008,w],skin);if(rows)for(let c=0;c<1;c++)for(let i=0;i<12;i++){if(s>0&&i>=done)break;box([s*l/4+at0+(h.roll()-.5)*.006,.009,-w*.38+i*w*.065],[l*.36-(i%5===4?.05:0),.003,.009],i===0&&s<0?red:ink)}}}
  // 1. The skin on its frame, scraped thin with a round knife
  const sx=X.skin,sz=-.45
  at([sx,0,sz],[-.16,0,0],()=>{
    for(const s of [-1,1])box([s*.72,1,0],[.08,2,.08],wood);for(const y of [.22,1.86])box([0,y,0],[1.62,.09,.08],wood)
    const edge=Array.from({length:30},(_,i)=>{const a=i/30*2*PI,c=Math.cos(a),s=Math.sin(a),r=1+.045*Math.sin(a*10);return [Math.sign(c)*Math.abs(c)**.55*.52*r,1.04+Math.sign(s)*Math.abs(s)**.55*.64*r]})
    loft([-.006,.006].map(z=>edge.map(([x,y])=>[x,y,z])),['#e3d2ab','cloth'])
    edge.forEach(([x,y],i)=>{if(i%2)return;const k=Math.min(.7/Math.max(.01,Math.abs(x)),.8/Math.max(.01,Math.abs(y-1.04)));ball([x*.97,1.04+(y-1.04)*.97,0],[.02,.02,.016],pale,{n:8});bar([x,y,0],[x*k,1.04+(y-1.04)*k,0],.005,linen,.005,5)})
    for(const s of [-1,1])for(const y of [.6,1.1,1.55])bar([s*.72,y,.03],[s*.72,y,.13],.02,pale,.014,8)
  })
  person([sx+.05,0,sz+.62],turnTo.back,{barefoot:false,boots:shoes,coat:['#7d6a4a','cloth'],legs:'#5b4a3a',hose:true,skirt:.5,belt:'brown',hair:'#6d4a2c',beard:'short',hold:'work',apronCloth:['#b9a27c','leather'],extra:()=>{ring([.4,1.1,0],.085,.012,iron,[0,PI/2,0],16);bar([.28,1.07,.1],[.4,1.1,0],.016,pale,.014,8)}})
  h.pot([sx-.95,0,.75],[[0,.3],[.5,.36],[.52,.36],[.5,.33],[.3,.32]],wood,26);turned([[0,.32],[.01,.001]],['#cfcab8','shade'],{centre:[sx-.95,.42,.75],turn:[0,0,PI/2],n:26});for(const y of [.1,.4])ring([sx-.95,y,.75],.335+y*.09,.012,iron,[PI/2,0,0],26)
  for(let i=0;i<4;i++)pad([sx+.85,.06+i*.035,1.1],[.72,.03,.5],skin,[0,.1*i,0],.01)
  // 2. Pricked and ruled
  const lx=X.lines;box([lx,.76,-.5],[1.25,.06,.72],pale);for(const s of [-1,1])for(const j of [-1,1])bar([lx+s*.5,0,-.5+j*.28],[lx+s*.5,.73,-.5+j*.24],.035,wood,.03,8)
  at([lx,.795,-.48],[],()=>{box([0,.003,0],[.72,.006,.5],skin);for(const s of [-1,1]){for(let i=0;i<13;i++)box([s*.18,.0075,-.18+i*.028],[.28,.002,.003],['#8d7a5f','paint']);for(const q of [-1,1])box([s*.18+q*.14,.0075,0],[.003,.002,.44],['#8d7a5f','paint'])}})
  box([lx+.03,.812,-.37],[.62,.014,.04],wood);monk(lx,.18,PI/2,{held:()=>bar([.34,1.06,.08],[.4,.9,.06],.006,iron,.003,6)})
  for(let i=0;i<5;i++)box([lx+.5,.795+i*.008,-.68],[.2,.007,.28],skin);h.stool([lx-.85,0,.75],.42)
  // 3. Written with a quill in the right hand and a knife in the left
  const wx=X.write;desk(wx,-.55);onDesk(wx,-.55,.78,()=>page(.66,.46,true,7))
  box([wx,.42,.25],[.95,.06,.36],wood);for(const s of [-1,1])box([wx+s*.4,.2,.25],[.07,.4,.32],wood)
  monk(wx,.24,PI/2,{pose:'sit',held:()=>{tube([[.34,1.02,.09],[.3,1.16,.15],[.22,1.34,.2]],[[.003,.003],[.008,.004],[.016,.003]],['#f1ede2','cloth'],{n:8,steps:5});bar([.32,1.05,-.1],[.42,1.0,-.06],.008,iron,.003,6)}})
  tube([[wx+.42,.98,-.72],[wx+.44,.9,-.72],[wx+.45,.82,-.72]],[.035,.022,.006],dark,{n:12});bar([wx+.52,0,-.95],[wx+.52,1.35,-.95],.025,wood,.022,8);for(const s of [0,1,2])bar([wx+.52,.04,-.95],[wx+.52+.22*Math.cos(s*2.1),.02,-.95+.22*Math.sin(s*2.1)],.02,wood,.02,7)
  at([wx+.52,1.42,-.93],[.95,0,0],()=>{box([0,-.02,0],[.5,.03,.36],wood);page(.44,.32,true,12)})
  // 4. Gold first, then the colours, from shells
  const px=X.paint;desk(px,-.55);onDesk(px,-.55,.78,()=>{page(.66,.46,false,0);box([-.165,.01,-.02],[.24,.004,.32],blue);box([-.165,.012,-.02],[.2,.004,.28],gold);tube([[-.23,.016,.08],[-.2,.016,-.1],[-.12,.016,-.11],[-.1,.016,.0],[-.14,.016,.08],[-.2,.016,.04]],.016,red,{n:6});for(let i=0;i<8;i++)box([.17,.009,-.17+i*.045],[.24,.003,.01],ink)})
  box([px,.42,.25],[.95,.06,.36],wood);for(const s of [-1,1])box([px+s*.4,.2,.25],[.07,.4,.32],wood)
  monk(px,.24,PI/2,{pose:'sit',held:()=>bar([.3,1.07,.1],[.44,.99,.03],.006,pale,.002,6)},true)
  box([px+.85,.62,-.5],[.5,.05,.5],wood);for(const s of [-1,1])for(const j of [-1,1])bar([px+.85+s*.2,0,-.5+j*.2],[px+.85+s*.2,.6,-.5+j*.2],.022,wood,.02,7)
  ;[red,blue,['#3f7a45','paint'],gold,['#e7e2d3','paint'],['#c98f2e','paint']].forEach((c,i)=>{const p=[px+.7+(i%3)*.15,.665,-.62+Math.floor(i/3)*.2];ball(p,[.06,.018,.05],['#e9dfcd','leather'],{n:12});ball([p[0],p[1]+.008,p[2]],[.045,.013,.036],c,{n:12})})
  // 5. Sewn on cords, then boards and leather
  const bx=X.bind;box([bx,.76,-.5],[1.4,.07,.75],wood);for(const s of [-1,1])for(const j of [-1,1])bar([bx+s*.58,0,-.5+j*.3],[bx+s*.58,.73,-.5+j*.27],.04,wood,.035,8)
  at([bx-.25,.8,-.5],[],()=>{for(const s of [-1,1])turned([[0,.025],[.5,.02]],pale,{centre:[s*.3,0,-.05],turn:[0,0,PI/2],n:10});bar([-.34,.48,-.05],[.34,.48,-.05],.02,pale,.02,8);box([0,.015,0],[.72,.03,.42],pale);for(const x of [-.16,-.05,.06,.17])bar([x,.03,-.05],[x,.47,-.05],.005,linen,.005,5);for(let i=0;i<7;i++)box([0,.045+i*.022,.07],[.46,.018,.25],skin,[0,.01*(i%3-1),0])})
  book([bx+.42,.8,-.55],[.28,.09,.36],leather,.2);book([bx+.44,.89,-.53],[.24,.07,.32],red,-.15);bar([bx+.2,.83,-.22],[bx+.42,.83,-.26],.012,pale,.012,7);ball([bx+.43,.83,-.26],[.03,.03,.045],iron,{n:10})
  monk(bx-.22,.22,PI/2,{hair:'#9a9488',beard:'short',held:()=>bar([.32,1.05,.1],[.42,1.0,.02],.004,iron,.002,5)})
  // The book press by the left wall: books lay flat behind doors.
  at([x0+.42,0,-.75],[0,PI/2,0],()=>{box([0,1,-.17],[1.3,2,.04],wood);for(const s of [-1,1])box([s*.64,1,0],[.05,2,.38],wood);for(const y of [.1,.58,1.06,1.54,2])box([0,y,0],[1.3,.045,.38],wood);for(const s of [-1,1])at([s*.66,1.05,.19],[0,s*1.15,0],()=>{box([-s*.31,0,0],[.62,1.84,.035],pale);for(const y of [-.6,.6])box([-s*.28,y,.022],[.5,.05,.01],iron)})
    const c=[leather,red,['#39553f','leather'],['#caa978','leather'],['#3c2c22','leather']];for(const y of [.125,.605,1.085,1.565])for(let i=0;i<3;i++){let up=y;for(let n=0;n<(y<.2?2:3);n++){const t=.06+.04*h.roll();book([-.42+i*.42,up,.0],[.3,t,.27],c[Math.floor(h.roll()*5)],(h.roll()-.5)*.14);up+=t}}})
  h.chest([5.25,0,1.15],[.8,.45,.45],wood,-PI/2);h.basket([3.15,0,1.2],.2,.22,wicker,skin);h.pot([5.2,.48,1.1],[[0,.06],[.08,.1],[.2,.08],[.28,.05],[.3,.06]],clay)
})
export const steps=Object.keys(X)
export const middle=X
