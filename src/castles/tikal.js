import {at,CLOTH,DARK,EARTH,frame,PLAIN,PLASTER,rect,RUBBLE,THATCH,within,WOOD} from './kit.js'
import {props} from './props.js'
import {between,chance} from './ruin.js'
import {LOOKS,maya,outside,soft} from './maya.js'

// Tikal, in metres around the middle of the Great Plaza, 89.6236 W, 17.2220 N, 292 m above the sea. The buildings stand turned by about 9.5 degrees.
// The satellite sees the tops of the trees. The ground lies 21 metres lower, and at the buildings at the heights given here: [x, z, height].
const KNOWN=[[-2,-2,0],[-40,-30,0],[36,30,0],[15,-60,0],[15,-110,-.5],[15,-150,-3],[-100,-70,-.6],[-110,-140,-1],[-60,-10,0],[60,-6,-.4],[100,-20,-3],[150,-30,-4.5],[150,20,-4],[110,-80,-5],[60,50,0],[60,95,-1],[-20,60,-.5],[20,112,-3],[120,130,-4],[165,80,-4],
  [60,150,-10],[30,174,-14],[100,182,-15],[170,190,-16],[-86,138,-9],[-86,100,-3],[-15,214,-7],[-15,255,-4],[-15,290,-4],[-113,229,-3],[-190,250,-1],[-240,246,-1.5],[-292,218,-.6],[-390,220,-.5],[-460,220,-1],[-465,145,-1],[-330,110,-1],[-410,10,-1.5],[-350,10,-1.5],[-262,1,-1.2],[-200,-10,-1.5],[-668,-189,4],[-616,-180,1.5],[-660,-120,3],[-700,-250,3]]
const known=between(KNOWN)
const BOX=[-880,-610,700,560],bare=(x,z,natural)=>{
  let d=1e9;for(const [a,b] of KNOWN)d=Math.min(d,Math.hypot(a-x,b-z))
  const own=natural-21,w=soft(150,55,d);return w?own+(known(x,z)-own)*w:own
}
/** Metres beyond the forest that is drawn. */
const beyond=(x,z)=>Math.max(BOX[0]-x,x-BOX[2],BOX[1]-z,z-BOX[3])
export function land(x,z,natural,year=800){
  const y=bare(x,z,natural)
  // Farther off, the forest of today is part of the land.
  return year<=1000?y:y+(natural-1-y)*soft(-6,40,beyond(x,z))
}

const T=189.5,WEST=277.3,EAST=99.5,NORTH=9.5
const PLAZA=[[-34,-42],[-45,24],[-42,27],[28,37],[41,-28]],WESTPLAZA=[[-133,-140],[-161,-10],[-86,5],[-46,2],[-36,-44],[-56,-131]],EASTPLAZA=[[185,26],[202,-67],[123,-81],[60,-34],[84,14]]
const LOST=[[-486,122],[-300,136],[-272,150],[-272,275],[-420,290],[-492,262]],SEVEN=[[-274,191],[-277,300],[-198,301],[-180,204]]
const MAUDSLAY=[[-604,-220],[-547,-291],[-476,-389],[-383,-505],[-285,-561]],MALER=[[184,-560],[181,-400],[184,-358],[170,-308],[162,-265],[153,-205],[126,-92]],TOZZER=[[-596,-170],[-576,-160],[-543,-130],[-528,-90],[-517,-42],[-470,-23],[-380,-26],[-250,-40],[-158,-38]],MENDEZ=[[560,384],[520,315],[445,248],[330,152],[250,76],[186,14]]
const line=(l,x,z)=>{let d=1e9;for(let i=1;i<l.length;i++){const [ax,az]=l[i-1],ex=l[i][0]-ax,ez=l[i][1]-az,t=Math.max(0,Math.min(1,((x-ax)*ex+(z-az)*ez)/(ex*ex+ez*ez)));d=Math.min(d,Math.hypot(ax+ex*t-x,az+ez*t-z))}return d}
const hull=(f,l,w)=>rect(f,l,w)
const F={
  one:frame(57.6,-5.9,WEST),two:frame(-58.8,-23,EAST),three:frame(-261.5,1,98),four:frame(-668,-189,100),five:frame(-15,255,NORTH),lost:frame(-387.5,221.5,275),teo:frame(-465,143,184),
  north:frame(15,-78,T),bat:frame(-426,4,103)
}
// Where the forest is kept away: today, and by Maudslay in 1882, who had only the middle cleared.
const CLEAR=[[...PLAZA],[[-85,-52],[-90,4],[84,20],[88,-30]],[[-40,-130],[-46,-36],[62,-22],[70,-125]],[[-48,24],[-44,118],[168,146],[172,34],[28,34]],[[-160,-90],[-160,-10],[-60,4],[-44,-120],[-100,-130]],[[88,-60],[84,24],[186,28],[190,-60]],[[-40,206],[-50,292],[18,296],[30,212]],[[-245,-24],[-282,-26],[-288,22],[-246,26]],LOST,SEVEN,[[-625,-232],[-705,-240],[-716,-148],[-610,-128]],[[372,-405],[372,-332],[425,-290],[460,-290],[524,-330],[524,-370],[466,-410]],[[-404,-28],[-442,-30],[-448,36],[-404,36]]]
const clearing=(x,z)=>Math.min(...CLEAR.map(r=>outside(r,x,z)))
const maudslay=(x,z)=>Math.min(outside([[-88,-52],[-92,4],[-44,30],[40,42],[90,20],[92,-34],[40,-44],[-34,-52]],x,z),outside(hull(F.three,30,30),x,z),outside(hull(F.four,60,70),x,z),outside(hull(F.five,34,48),x,z))

export function build(k,ground){
  const G=(x,z)=>ground(x,z,800),W=(x,z)=>ground(x,z,2025),m=maya(k,G),{roll}=k,own=props(k,G),{person,tree}=own,{pyramid,stair,shrine,comb,mask,ruler,palace,court,stela,hut,palm,mound,way,floor,canopy,loose,paint,spot}=m
  const during=(span,draw)=>k.using({span},draw),story=(name,text,draw)=>k.using({item:{name,text}},draw)
  const EARLY=[0,650],CITY=[700,1000],LOST_=[1200,1930],NOW=[1950,1e4],RUIN=[1200,1e4],OLD=[0,1000],{red,cream,today,lost}=LOOKS

  /* ---- The great temples ---- */
  function one(look,era){
    const f=F.one,r=era!=='city',worn=r?.35:0
    pyramid(f,{base:[-19,15.5,17.2],top:[-11,6.2,8],y0:0,y1:30.5,n:9,c:4,look,worn})
    stair(f,21.2,0,5.4,30.5,9.4,{look,rise:.4,worn:r?.12:0})
    const y=shrine(f,-10.2,2.4,12.3,30.5,{look,upper:3.1,wall:3.3,rooms:3,worn:r?.12:0})
    comb(f,-9.6,-5.2,y,r?[[10.8,3.6],[8.6,3.2],[5.4,1.6]]:[[11.2,3.7],[9.2,3],[6.2,2.6]],look,{worn:r?.3:0})
  }
  function two(look,era){
    const f=F.two,r=era!=='city',worn=r?.4:0
    pyramid(f,{base:[-18.5,14.5,18.6],top:[-12,6.5,11],y0:0,y1:22,n:3,c:4.4,look,worn,lift:i=>[1.12,1,.88][i]})
    stair(f,21,0,6.4,22,10.6,{look,rise:.4,worn:r?.12:0});box_(f,6.9,0,2.2,5.2,21.4,22.8,look)
    const y=shrine(f,-9.6,2,13,22,{look,upper:3.2,wall:3.3,rooms:3,worn:r?.12:0})
    comb(f,-9,-4.4,y,r?[[12,5],[8.4,3.6]]:[[12.2,5],[9.8,4.4],[6.4,3.4]],look,{worn:r?.4:0})
    if(!r)for(const b of [-7.6,7.6])mask(f,14,b,1.2,4.2,4.6,look)
  }
  const box_=(f,a,b,l,w,y0,y1,look)=>paint(look.trim,look.kind,()=>m.box(f,a,b,l,w,y0,y1,{top:[look.floor,look.kind],out:.5}))
  function three(look,era){
    const f=F.three,r=era!=='city',y0=-1.2,worn=r?.8:0
    pyramid(f,{base:[-15,11,16.4],top:[-9.6,4.6,7.4],y0,y1:38,n:9,c:4,look,worn});stair(f,17,y0,4,38,8.6,{look,rise:.42,worn:r?.3:0})
    const y=shrine(f,-9,1.6,11.4,38,{look,upper:3.2,wall:3.6,rooms:2,doors:r?1:3,door:1.6,worn:r?.3:0});comb(f,-8.4,-4.4,y,r?[[9.4,3.4],[6.4,2.4]]:[[10,3.8],[8,3],[5.4,2]],look,{worn:r?.5:0})
  }
  function four(look,era){
    const f=F.four,r=era!=='city',worn=r?1:0
    box_(f,-3,0,72,92,-3,6.5,look)
    pyramid(f,{base:[-32,22,34],top:[-17,8.6,15],y0:6,y1:47,n:7,c:6,look,worn});stair(f,39,3,8.2,47,15,{look,rise:.44,worn:r?.35:0})
    const y=shrine(f,-15,4,20,47,{look,upper:3.8,wall:4,rooms:3,doors:1,door:2.8,panels:5,c:1.4,worn:r?.3:0});comb(f,-14,-7.4,y,r?[[17.4,4.6],[13.4,3.6]]:[[18,5],[14.6,3.9],[9.6,3]],look,{holes:true,worn:r?.6:0})
  }
  function five(look,era){
    const f=F.five,r=era!=='city',y0=-4.4,worn=r?.35:0
    pyramid(f,{base:[-18,13.5,25.5],top:[-9.6,4,9.6],y0,y1:28,n:7,c:9,corner:'round',look,worn})
    stair(f,25,y0,3.4,28,17.6,{look,rise:.42,ramps:2.2,worn:r?.12:0})
    const y=shrine(f,-8.6,1.8,15,28,{look,upper:3.8,wall:3.6,rooms:1,panels:5,worn:r?.15:0});comb(f,-7.8,-3,y,r?[[13.6,5.4],[11,4]]:[[14,5.4],[11.6,4.2],[8,3]],look,{art:r?'bands':'ruler',holes:true,worn:r?.4:0})
  }
  function pyramidOfLostWorld(look,era){
    const f=F.lost,r=era!=='city'&&era!=='early',worn=r?.9:0
    pyramid(f,{base:[-30,30,32],top:[-10,10,10.5],y0:-.6,y1:30.5,n:10,c:4,look,worn,apron:.2,share:.7})
    for(const [turn,w,h] of [[0,17,30.5],[180,15,27.4],[90,13,24.3],[270,13,24.3]]){const g=frame(f.x,f.z,f.turn+turn),o=turn%180?2:0,run=u=>30+o-20*u;stair(g,35+o,-.6,run((h+.6)/31.1)+.5,h,w,{look,rise:.38,ramps:1.8,worn:r?.3:0});if(!r)for(const i of [6,8]){const e=i/10;for(const s of [-1,1])mask(g,run(e)-.2,s*(w/2+4.2-i*.12),-.6+31.1*e,3.4,2.9,look)}}
  }
  function teotihuacan(look,era){
    const f=F.teo,r=era==='ruin',n=5
    // Walls in the manner of Teotihuacan: a framed upright panel over a short slope.
    for(let i=0;i<n;i++){const t=i/(n-1),l=30-t*15,w=30-t*13,y=-1+i*3.6;paint(look.body,look.kind,()=>m.box(f,-1-t*1.5,0,l,w,y-(i?.2:2),y+1.5,{out:.9}));paint(look.trim,look.kind,()=>m.box(f,-1-t*1.5,0,l+.7,w+.7,y+1.45,y+3.6,{top:[look.floor,look.kind]}));loose(look.deep,PLAIN,()=>{for(const s of [-1,1])m.box(f,-1-t*1.5+(l+.7)/2,s*(w/4+2.6),.08,w/2-6.4,y+1.95,y+3.1)})}
    stair(f,21.5,-1,5.6,17,8,{look,rise:.36,ramps:1.4,worn:r?.2:0});const y=shrine(f,-9,3.6,14,17,{look,doors:3,door:1.7,rooms:2,worn:r?.25:0,panels:3});comb(f,-7,-4,y,r?[[9,2.6]]:[[12,3],[8.4,2.2]],look,{worn:r?.4:0,art:r?'':'bands'})
  }

  /* ---- North Acropolis ---- */
  function acropolis(era){
    const f=F.north,r=era==='ruin'||era==='lost',look=r?today:cream,body=r?today:red,N=(x,z,turn=T)=>frame(x,z,turn),w=r?.3:0
    paint(look.body,look.kind,()=>{m.box(f,-16,0,64,73,-3,10,{out:1.6,top:[look.floor,look.kind]});m.box(f,28,0,36,76,-2,3.6,{out:.4,top:[look.floor,look.kind]})})
    // Four broad steps, seventy metres long, lead from the plaza to the terrace.
    paint(look.stair,look.kind,()=>{for(let i=0;i<4;i++)m.box(f,46+1.6*(3-i)-1,0,2+1.6*0+1.7,73,-1,.9*(i+1),{top:[look.stair,look.kind]})})
    const temple=(x,z,turn,o)=>{
      const g=N(x,z,turn),{d,b,y0,h,n=3,top=.62,deep=6.4,long,doors=1,crest,mask:M,front=d*.42,walls=true}=o
      pyramid(g,{base:[-d/2,d/2,b/2],top:[-d/2*.9,d/2*top-1.2,b/2*top],y0,y1:y0+h,n,c:2,look:o.look||body,worn:w,apron:.24})
      stair(g,d/2+h*.62,y0,d/2*top-1.6,y0+h,Math.min(7,b*.42),{look,rise:.36,worn:r?.15:0})
      if(M)for(const s of [-1,1])for(let i=0;i<(M>2?2:1);i++)mask(g,d/2-.2-i*(d/2*(1-top))/n*1.6,s*(Math.min(7,b*.42)/2+b*.14),y0+.5+i*h/n*1.05,b*.21,Math.min(3.4,h/n*.95),r?today:cream)
      if(!walls)return
      const a1=d/2*top-3.4,y=shrine(g,Math.max(-d/2*.85,a1-deep),a1,long||b*top-1.2,y0+h,{look:body,doors,door:1.7,rooms:2,wall:2.9,upper:2.5,worn:r?.3:0});if(crest)comb(g,Math.max(-d/2*.8,a1-deep+.3),Math.max(-d/2*.8,a1-deep)+3,y,crest,body,{art:r?'bands':'ruler',worn:w})
    }
    story(['Temple 33','Tempel 33'],['The middle temple of the front stood on the graves of three kings. An older one, with great masks beside its stairs, was built over in the 7th century with a pyramid 33 metres high. That was taken down in 1965 to reach the older temple, which is seen today.','Der mittlere Tempel der Vorderreihe stand über den Gräbern dreier Könige. Ein älterer mit großen Masken neben der Treppe wurde im 7. Jahrhundert mit einer 33 Meter hohen Pyramide überbaut. Diese trug man 1965 ab, um an den älteren Tempel zu kommen, der heute zu sehen ist.'],()=>{
      if(era==='city'||era==='lost')temple(15,-63,T,{d:24,b:26,y0:3.6,h:15.5,n:5,top:.5,deep:7,long:11,crest:[[9.6,4],[7,3.2]]})
      else temple(15,-65,T,{d:18,b:25,y0:3.6,h:7,n:2,top:.72,deep:7.4,long:14,doors:1,mask:4,look:r?today:cream,crest:r?null:[[9,2.8]]})
    })
    story(['Temple 34','Tempel 34'],['Built over the tomb of King Yax Nuun Ayiin, who died in 404. He came to the throne with the help of warriors from Teotihuacan, a thousand kilometres away.','Erbaut über dem Grab von König Yax Nuun Ayiin, der 404 starb. Er kam mit Hilfe von Kriegern aus dem tausend Kilometer entfernten Teotihuacan auf den Thron.'],()=>temple(-9,-69,T,{d:16,b:18,y0:3.6,h:r?11.5:12.5,n:4,top:.56,deep:6,long:9,crest:r?[[7,1.6]]:[[8,3.4],[5.4,2.4]]}))
    story(['Temple 32','Tempel 32'],['The eastern temple of the front row, also raised over royal tombs.','Der östliche Tempel der Vorderreihe, ebenfalls über Königsgräbern errichtet.'],()=>temple(44,-61,T,{d:13,b:19.5,y0:3.6,h:r?9.5:11.5,n:4,top:.55,deep:5.4,long:9,crest:r?null:[[8,3],[5.4,2]],walls:!r}))
    temple(24.5,-111,T,{d:25,b:22,y0:10,h:8,n:3,top:.72,deep:8.4,long:15,doors:3,crest:r?[[9,1.4]]:[[11,3],[8,2.4]],mask:2})
    temple(21,-85.5,T,{d:10,b:19,y0:10,h:2.6,n:1,top:.9,deep:6,long:15,doors:3});temple(-1,-90,T,{d:8,b:10,y0:10,h:4,n:2,top:.8,deep:4.6,long:7,walls:!r})
    temple(3,-107,EAST,{d:14,b:18,y0:10,h:4.4,n:2,top:.72,deep:5.6,long:11,walls:!r,crest:r?null:[[7,2.2]]});if(!r)temple(40,-101,WEST,{d:11,b:15,y0:10,h:4.4,n:2,top:.72,deep:5,long:10,crest:[[7,2.2]]})
    temple(-30,-75,T,{d:11,b:14,y0:3.6,h:4,n:2,top:.7,deep:5,long:8,walls:!r})
    if(r)for(const [x,z,l,q,y] of [[10,-52,7,5,8.5],[20,-51,7,5,8.5]])shelter(x,z,l,q,3.6,y)
  }
  // Roofs of palm leaves that keep the rain off the masks today.
  const shelter=(x,z,l,w,y0,y1)=>during(NOW,()=>{const f=frame(x,z,T-90),p=spot(f);loose('#7b6243',WOOD,()=>{for(const a of [-1,1])for(const b of [-1,1])k.beam(p(a*l*.42,b*w*.42,y0),p(a*l*.42,b*w*.42,y1),.18)});loose('#8d7d5e',THATCH,()=>k.roof(f,l,w,y1,w*.5,{over:.5,hip:1.6}))})

  /* ---- Central Acropolis: palaces around six courts, falling in terraces to the reservoir ---- */
  function court_(era){
    const r=era!=='city',look=r?today:cream,deck=[[-41,108],[147,142],[163,45],[152,42],[149,59],[29,39],[-26,29]],worn=r?.3:0
    paint(look.body,look.kind,()=>{k.solid(deck,-14,3.2,{out:r?2.6:1.6,top:[look.floor,look.kind]});k.solid([[52,60],[47,94],[136,110],[142,75]],3,5.6,{out:.6,top:[look.floor,look.kind]})})
    const P=(x,z,turn,deep,long,y,o={})=>palace(frame(x,z,turn),deep,long,y,{look:o.red?red:look,worn,steps:false,sink:.4,...o})
    P(32,47,NORTH,7,46,3.2,{doors:9,backs:true});P(-14,41,NORTH,6,24,3.2,{doors:5,levels:r?1:2});P(16,77,T,9,12,3.2,{doors:3,levels:2,red:!r});P(-18,84,EAST,7,30,3.2,{doors:7});P(48,66,WEST,7,20,5.6,{doors:5})
    story(['Maler’s Palace','Malers Palast'],['A palace of two storeys above the court of Teoberto Maler, who lived in it while he explored Tikal in 1895 and 1904.','Ein zweistöckiger Palast über dem Hof Teoberto Malers, der darin wohnte, als er Tikal 1895 und 1904 erforschte.'],()=>P(126,60,T,9,27,3.2,{doors:3,levels:2,backs:true}))
    P(100,94,WEST,9,30,5.6,{doors:7,red:!r});P(112,118,T,8,18,3.2,{doors:5});P(142,92,WEST,9,36,3.2,{doors:9,levels:r?1:2});P(159,48,WEST,8,11,3.2,{doors:3});P(76,76,T,7,24,5.6,{doors:5});P(30,104,T,8,30,3.2,{doors:7,backs:true})
    P(104,76,NORTH,6,22,5.6,{doors:5,red:!r});P(56,98,T,6,20,3.2,{doors:5});P(84,58,NORTH,7,34,3.2,{doors:7});P(120,82,EAST,5,18,5.6,{doors:3,red:!r});P(4,64,EAST,6,22,3.2,{doors:5});P(0,92,WEST,6,18,3.2,{doors:3,red:!r});P(130,124,T,7,26,3.2,{doors:7});P(14,54,NORTH,5,16,3.2,{doors:3});P(152,68,WEST,6,14,3.2,{doors:3});P(-32,58,EAST,6,24,3.2,{doors:5,red:!r});P(-4,104,T,7,34,3.2,{doors:7});P(60,78,EAST,6,18,5.6,{doors:3})
    story(['Palace of five storeys','Palast mit fünf Stockwerken'],['Storey stands behind storey on the slope to the reservoir. Together they rise about 15 metres and look like one tall house from the water.','Stockwerk steht hinter Stockwerk am Hang zum Wasserbecken. Zusammen sind sie rund 15 Meter hoch und wirken vom Wasser aus wie ein einziges hohes Haus.'],()=>{for(let i=0;i<(r?4:5);i++)palace(frame(...at(frame(74,118,T),23-i*4.4,0),T),6,26-i*2,-8.6+i*4.1,{doors:7,look,steps:false,sink:3,wall:2.5,upper:1.8,plinth:.3,worn})})
  }

  /* ---- Reliefs, stones, courts and lesser buildings ---- */
  function stones(look){for(let i=0;i<21;i++){const f=F.north,b=-33+i*3.3;if(Math.abs(b)<1)continue;stela(...at(f,i%2?41.5:38,b),T+chance(i,1)*4,1.8+Math.abs(chance(i,3))*1.3,{y:3.6,look,altar:false,lean:look===today?chance(i,7)*.12:0})}for(let i=0;i<14;i++)stela(...at(F.north,55.5+(i%3===0?3:0),-31+i*4.6),T,2+Math.abs(chance(i,5))*1.1,{look,lean:look===today?chance(i,9)*.1:0})}
  const balls=look=>{const g=frame(47.4,23.4,NORTH);court(frame(...at(g,0,5.4),g.turn-90),7,14.5,3.2,-.4,{look});court(frame(...at(g,0,-5.4),g.turn+90),7,14.5,3.2,-.4,{look})}
  function platforms(era){
    const r=era!=='city',look=r?today:cream,worn=r?.5:0,o={look,worn}
    if(era!=='early'){
      palace(frame(-98,-143,T),12,34,-1,{...o,doors:9,levels:r?1:2});palace(F.bat,11,46,-1.5,{...o,doors:9,levels:r?1:2})
      const s=frame(-113,229,NORTH);for(let i=0;i<5;i++)paint(i%2?look.body:look.trim,look.kind,()=>m.box(s,0,0,62-i*8,56-i*7,-6+i*4,-2+i*4,{out:1,top:[look.floor,look.kind]}))
      if(!r){palace(s,8,20,14,{look:red,levels:2,steps:false});for(const [a,b,t] of [[-10,0,180],[0,-10,270],[0,10,90]])palace(frame(...at(s,a*1.1,b*1.1),NORTH+t),5,14,14,{look,steps:false,sink:.4})}
    }
    // The long platform east of the great pyramid: seen from there, the sun rose behind its temples on certain days.
    const e=frame(-292,218,275);paint(look.body,look.kind,()=>m.box(e,0,0,16,82,-3,4,{out:1.2,top:[look.floor,look.kind]}));for(const [b,h] of [[-27,3],[0,5],[27,3]]){const g=frame(...at(e,-1,b),275);pyramid(g,{base:[-7,6,8],top:[-6,3.4,6],y0:4,y1:4+h,n:2,c:1.4,look:r?today:red,worn,apron:.2});stair(g,10,4,3,4+h,4.6,{look,rise:.34});if(!r||b===0)shrine(g,-5.4,1.6,9,4+h,{look:r?today:red,rooms:1,wall:2.8,upper:2.2,doors:1,door:1.7,worn:r?.3:0})}
    stair(frame(...at(e,8,0),275),6,-1,.4,4,12,{look})
  }
  const seven=(look,era)=>{const r=era!=='city';[[-193,297],[-191,284],[-190,272],[-188,254],[-185,236],[-184,223],[-182,211]].forEach(([x,z],i)=>{const g=frame(x,z,WEST),big=i===3,h=big?5.4:3.4,b=big?18:9.6;pyramid(g,{base:[-6,5,b/2],top:[-5.4,3,b/2-1.2],y0:-1.4,y1:-1.4+h,n:2,c:1.2,look,worn:r?.3:0,apron:.18});stair(g,big?9.6:7.4,-1.4,2.8,-1.4+h,big?6:3.6,{look:r?today:cream,rise:.32});const y=shrine(g,-5,1.6,b-3,-1.4+h,{look,rooms:1,doors:big?3:1,door:1.5,wall:2.6,upper:2.3,worn:r?.25:0,panels:big?3:1});if(big||!r)comb(g,-4.6,-2.4,y,[[b-5,1.7]],look,{art:'bands'})})}
  // Twin pyramids, set up when twenty years of the calendar were full.
  const twins=(x,z,look,r)=>{
    const h=9.5,Y=Math.max(G(x-55,z),G(x+55,z),G(x,z-30),G(x,z+40))+.3,f=frame(x,z,NORTH);loose(look.floor,look.kind,()=>k.solid(rect(f,96,150),Y-7,Y,{under:false}))
    for(const s of [-1,1]){const g=frame(...at(f,0,s*55),NORTH);pyramid(g,{base:[-10,10,10],top:[-5.4,5.4,5.4],y0:Y,y1:Y+h,n:5,c:0,corner:'plain',look,worn:r?.3:0,apron:.16});for(let i=0;i<4;i++)stair(frame(g.x,g.z,NORTH+i*90),13.4,Y,5.2,Y+h,5,{look:r?today:cream,rise:.36,worn:r?.15:0})}
    for(let i=0;i<9;i++)stela(...at(f,(i-4)*2.6,40),WEST,2.1,{y:Y,look});palace(frame(...at(f,-42,0),NORTH),5,28,Y,{doors:9,look,worn:r?.3:0,levels:1})
    const e=frame(...at(f,40,0),NORTH);paint(look.body,look.kind,()=>{for(const b of [-9,9])m.box(e,0,b,8,1.2,Y-.3,Y+3.4);m.box(e,4,0,1.2,19,Y-.3,Y+3.4);for(const b of [-6,6])m.box(e,-4,b,1.2,7,Y-.3,Y+3.4)});stela(...at(e,0,0),T,3,{y:Y,look})
  }

  /* ---- The same in each time ---- */
  const TIGER=[['Temple I, of the Great Jaguar','Tempel I, der des Großen Jaguars'],['King Jasaw Chan K’awiil lies under this temple. In 695 he defeated Calakmul, the great rival. The pyramid was raised over his tomb about 740: nine terraces for the nine layers of the underworld, and at the top, 47 metres above the plaza, a comb with his seated image.','König Jasaw Chan K’awiil liegt unter diesem Tempel. 695 besiegte er Calakmul, den großen Rivalen. Um 740 wurde die Pyramide über seinem Grab errichtet: neun Absätze für die neun Schichten der Unterwelt und ganz oben, 47 Meter über dem Platz, ein Dachkamm mit seinem sitzenden Bild.']]
  const MASKS=[['Temple II, of the Masks','Tempel II, der der Masken'],['Opposite Temple I, with three broad terraces. A carved beam over its door may show Lady Lahan Unen Mo’, the wife of King Jasaw. It is 38 metres high today and once had about 42.','Gegenüber von Tempel I, mit drei breiten Absätzen. Ein geschnitzter Balken über der Tür zeigt vielleicht Frau Lahan Unen Mo’, die Gemahlin von König Jasaw. Er ist heute 38 Meter hoch und hatte einst etwa 42.']]
  const PRIEST=[['Temple III','Tempel III'],['The last of the great temples, finished about 810, some 55 metres high. A stela at its foot names the year. Sixty years later the kings of Tikal fell silent.','Der letzte der großen Tempel, um 810 vollendet und rund 55 Meter hoch. Eine Stele an seinem Fuß nennt das Jahr. Sechzig Jahre später verstummten die Könige von Tikal.']]
  const SNAKE=[['Temple IV, of the Two-headed Serpent','Tempel IV, der der doppelköpfigen Schlange'],['Built about 741 by King Yik’in Chan K’awiil. With 64.6 metres it is one of the highest buildings of the Maya. From its terrace one looks over the forest to the combs of the other temples.','Um 741 von König Yik’in Chan K’awiil erbaut. Mit 64,6 Metern ist er eines der höchsten Bauwerke der Maya. Von seiner Terrasse sieht man über den Wald zu den Dachkämmen der anderen Tempel.']]
  const FIFTH=[['Temple V','Tempel V'],['With rounded corners and broad stairs, built about 600 and so older than the other great temples. Behind walls metres thick lies a room less than a metre wide.','Mit runden Ecken und breiter Treppe, um 600 erbaut und damit älter als die anderen großen Tempel. Hinter meterdicken Mauern liegt ein Raum, der keinen Meter breit ist.']]
  const WORLD=[['Pyramid of the Lost World','Pyramide der Verlorenen Welt'],['Here people watched the sun over the temples to the east from about 600 BCE on. It was built over five times. The last pyramid has ten terraces, stairs on four sides and is 31 metres high.','Hier beobachtete man ab etwa 600 v. Chr. die Sonne über den Tempeln im Osten. Die Pyramide wurde fünfmal überbaut. Die letzte hat zehn Absätze, Treppen auf vier Seiten und ist 31 Meter hoch.']]
  during(CITY,()=>{
    story(...TIGER,()=>one(red,'city'));story(...MASKS,()=>two(red,'city'));story(...PRIEST,()=>three(cream,'city'));story(...SNAKE,()=>four(red,'city'));acropolis('city');court_('city');balls(cream);platforms('city');seven(red,'city');stones(red)
    story(['Twin pyramids','Zwillingspyramiden'],['Two flat pyramids face each other across a square. Such a group was set up whenever twenty years of the calendar were full; this one in 771.','Zwei flache Pyramiden stehen sich an einem Platz gegenüber. Eine solche Gruppe entstand immer, wenn zwanzig Jahre des Kalenders voll waren; diese im Jahr 771.'],()=>twins(447,-355,red))
  })
  during([590,1000],()=>story(...FIFTH,()=>five(cream,'city')))
  during(OLD,()=>{story(...WORLD,()=>pyramidOfLostWorld(red,'city'));story(['Temple in the style of Teotihuacan','Tempel im Stil von Teotihuacan'],['Framed panels stand upon sloping walls here, as in the great city of Mexico whose warriors came to Tikal in 378.','Hier stehen gerahmte Tafeln auf schrägen Mauern wie in der großen Stadt in Mexiko, deren Krieger 378 nach Tikal kamen.'],()=>teotihuacan(cream,'city'))})
  during(EARLY,()=>{acropolis('early');platforms('early');for(let i=0;i<9;i++)stela(...at(F.north,40,-26+i*6.5),T,1.7+Math.abs(chance(i,5))*.9,{y:3.6,look:red,altar:i%2===0})
    for(const [x,z,t,l] of [[58,20,WEST,26],[-52,-14,EAST,30],[10,48,NORTH,44],[-30,60,EAST,26],[56,72,WEST,30],[20,92,NORTH,50]])palace(frame(x,z,t),8,l,G(x,z)+.2,{look:cream,doors:5})})
  during(RUIN,()=>{story(...TIGER,()=>one(today,'ruin'));story(...MASKS,()=>two(today,'ruin'));story(...PRIEST,()=>three(lost,'ruin'));story(...SNAKE,()=>four(lost,'ruin'));story(...FIFTH,()=>five(today,'ruin'))})
  during(NOW,()=>{acropolis('ruin');court_('ruin');balls(today);platforms('ruin');seven(today,'ruin');stones(today);twins(447,-355,today,true);story(...WORLD,()=>pyramidOfLostWorld(today,'ruin'));teotihuacan(today,'ruin')})

  // The tomb under Temple I, seen where the temple is cut open.
  during([700,1e4],()=>{
    const f=F.one,g=frame(...at(f,1,6),f.turn),y=-7.4
    k.using({ink:'#cbbfa6',kind:PLASTER},()=>k.vault(frame(g.x,g.z,f.turn+90),4.4,2.45,y,y+1.9,y+4,{floor:['#b5a888',PLASTER]}))
    k.using({part:'room'},()=>{const p=(a,b,l,w,y0,y1,ink,kind=PLAIN)=>k.using({ink,kind},()=>m.box(g,a,b,l,w,y0,y1));p(-.35,0,1.45,3.9,y+.02,y+.5,'#d8ccb2',PLASTER);p(-.35,.1,.5,1.75,y+.5,y+.72,'#d9cfb8');p(-.35,.1,.42,.5,y+.7,y+.8,'#3f8f6c');p(-.35,-.95,.3,.3,y+.5,y+.76,'#d9cfb8');for(let i=0;i<10;i++){const [x,z]=at(g,i%2?-.9:.95,-1.7+i*.37);k.using({ink:['#c4673c','#d9b06a','#8f3f2a'][i%3],kind:PLAIN},()=>k.cone(x,z,.09,.15,y+(i%2?.5:0),y+(i%2?.5:0)+.24,8))}})
  })

  /* ---- The city at its height ---- */
  const inside=(x,z,d)=>clearing(x,z)<d||outside(PLAZA,x,z)<d||outside(EASTPLAZA,x,z)<d||outside([[-141,195],[-141,262],[-86,262],[-84,195]],x,z)<d||outside([[-130,-155],[-130,-130],[-70,-130],[-70,-155]],x,z)<d||[MAUDSLAY,MALER,TOZZER,MENDEZ].some(l=>line(l,x,z)<d+14)||Math.hypot((x-101)/1.9,z-181)<30+d||Math.hypot((x+86)/1.6,z-138)<26+d||Math.abs(x)<1&&0
  const plaster=[['#d9ceb4',[[-86,5],[-49,-46],[-34,-44],[60,-34],[124,-82],[202,-67],[186,28],[165,42],[29,40],[-27,30],[-60,70],[-92,70]],.14],['#e3d9c2',PLAZA,.32],['#ddd2b9',WESTPLAZA,.24],['#ddd2b9',EASTPLAZA,.24],['#dbd0b6',LOST,.1],['#dbd0b6',SEVEN,.1],['#dbd0b6',[[-40,206],[-42,240],[16,250],[24,214]],.12],['#dbd0b6',[[-640,-226],[-600,-222],[-604,-140],[-640,-134]],.12]]
  const pave=(list,ink,step=12)=>{for(const [c,ring,y] of list)tiles(ring,ink||c,y,step,PLASTER,G,ring===PLAZA?'floor':true)}
  // A floor that follows the ground: squares cut at its rim.
  function tiles(ring,ink,up,step,kind=PLASTER,H=G,own=true){
    const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]),cut=(r,at_,side,e)=>r.flatMap((p,i)=>{const q=r[(i+1)%r.length],a=(p[e]-at_)*side,b=(q[e]-at_)*side,t=a/(a-b);return [...a>=0?[p]:[],...a*b<0?[p.map((v,j)=>j===e?at_:v+(q[j]-v)*t)]:[]]})
    k.using({ink,kind,loose:own},()=>{for(let x=Math.min(...xs);x<Math.max(...xs);x+=step)for(let z=Math.min(...zs);z<Math.max(...zs);z+=step){let r=cut(cut(cut(cut(ring,x,1,0),x+step,-1,0),z,1,1),z+step,-1,1);if(r.length>2)k.lid(r,(a,b)=>H(a,b)+up)}})
  }
  during(OLD,()=>{
    pave(plaster.slice(0,6))
    k.water([[7,172],[12,165],[56,158],[122,163],[178,177],[196,191],[188,200],[140,206],[98,204],[28,187]],-13.4)
    story(['Palace Reservoir','Palastbecken'],['Tikal has no river. Rain ran from the plastered squares into basins closed by dams. The palace dam held back about 75 million litres and carried a road on its crest.','Tikal hat keinen Fluss. Der Regen lief von den verputzten Plätzen in Becken, die Dämme abschlossen. Der Palastdamm staute rund 75 Millionen Liter und trug auf seiner Krone einen Weg.'],()=>loose('#cfc4a8',PLASTER,()=>k.solid(rect(frame(204,190,12),62,16),-24,-11.4,{out:12,under:false})))
    k.water([[-120,163],[-123,148],[-113,135],[-82,117],[-64,112],[-50,115],[-46,122],[-54,138],[-76,154],[-101,164]],-7.4)
  })
  during(CITY,()=>{
    pave(plaster.slice(6));for(const [l,w,name,text] of [[TOZZER,34,['Tozzer Causeway','Tozzer-Damm'],['A raised road of white plaster between low walls, wide enough for processions. It joins Temple IV with the West Plaza.','Eine erhöhte Straße aus weißem Putz zwischen niedrigen Mauern, breit genug für Festzüge. Sie verbindet Tempel IV mit dem Westplatz.']],[MAUDSLAY,30,['Maudslay Causeway','Maudslay-Damm'],['It leads from Temple IV to the northern group of temples, and it held back rain water as a dam as well.','Er führt von Tempel IV zur nördlichen Tempelgruppe und staute zugleich als Damm Regenwasser.']],[MALER,28,['Maler Causeway','Maler-Damm'],['The road from the East Plaza to the twin pyramids and the northern group.','Die Straße vom Ostplatz zu den Zwillingspyramiden und zur nördlichen Gruppe.']],[MENDEZ,34,['Méndez Causeway','Méndez-Damm'],['It runs more than a kilometre to the Temple of the Inscriptions in the south-east.','Er führt mehr als einen Kilometer weit zum Tempel der Inschriften im Südosten.']]])story(name,text,()=>way(l,w,{lift:.7,every:16}))
    story(['Market','Markt'],['Long, low buildings with many doors stand around a square on the East Plaza. Archaeologists take it for a market.','Auf dem Ostplatz stehen lange, niedrige Gebäude mit vielen Türen um einen Hof. Archäologen halten ihn für einen Markt.'],()=>{
      const f=frame(148,-28,NORTH);for(const [a,b,t,l] of [[27,0,0,56],[-27,0,180,56],[0,-31,270,44],[0,31,90,44],[13,0,180,40],[-13,0,0,40],[0,0,0,40]])palace(frame(...at(f,a,b),NORTH+t),4.6,l,G(...at(f,a,b))+.1,{doors:Math.round(l/3),look:cream,panels:false,steps:false,plinth:.4,wall:2.3,upper:.9,open:.8,backs:Math.abs(a)<20})
      for(let i=0;i<34;i++){const [x,z]=at(f,-20+(i%3)*20+chance(i,1)*3,-24+chance(i,2)*0+(i*7)%48),y=G(x,z)+.15;loose(['#c9a24a','#7c3f2a','#5d7a3c','#e6dcc6'][i%4],CLOTH,()=>m.box(frame(x,z,NORTH),0,0,1.5,2,y,y+.12,{under:false}));if(i%2)folk(x+1.6,z+.6,WEST+i*70,i)}
    })
    // People: a procession on the plaza, spectators on the steps.
    const f=frame(-2,-2,EAST);for(let i=0;i<22;i++)folk(...at(f,-26+i*2.2,i%2?1:-1),EAST,i,i%5===0)
    for(let i=0;i<34;i++){const a=chance(i,11)*32,b=chance(i,12)*24;folk(...at(frame(-2,2,EAST),a,b+(Math.abs(b)<4?8:0)),chance(i,13)*180,i)}for(let i=0;i<14;i++){const [x,z]=at(F.north,42.5,-30+i*4.6);folk(x,z,T,i,false,3.7)}
    folk(...at(F.one,3.4,0),WEST,5,true,30.6);folk(...at(F.two,3.4,-2.2),EAST,5,true,22.6);for(const b of [-3,3])folk(...at(F.one,24,b),WEST,b+5,true)
    loose('#6f6a63',PLAIN,()=>{for(const g of [F.one,F.two])for(let i=0;i<5;i++){const [x,z]=at(g,23.5,0),y=.3;k.cone(x,z,.35,.5,y,y+.7,9)}})
  })
  function folk(x,z,turn,i,noble=false,y){
    const g=frame(x,z,turn),Y=y??G(x,z)+.16;person(x,z,turn,{y:Y,coat:['#efe6d2','#d8c39a','#a8452f','#e8dcc0','#4f7d6b','#efe6d2'][Math.abs(Math.round(i))%6],cloak:noble?'#c08a35':undefined,skin:'#8f5b3a',spear:false,size:.92})
    if(noble)loose('#2f8262',CLOTH,()=>{for(let j=-3;j<=3;j++){const a=j*.32,p=(s,h)=>{const [u,v]=at(g,-.12-h*.18,Math.sin(a)*s);return [u,Y+1.6+Math.cos(a)*s,v]};k.beam(p(.05,0),p(.75,1),.11,.03)}})
  }
  // Houses in groups around small yards, gardens and trees between them.
  during(OLD,()=>{
    let n=0;for(let i=0;i<620&&n<92;i++){
      const a=Math.abs(chance(i,21))*6.283,q=165+Math.sqrt(Math.abs(chance(i,22)))*600,x=-70+Math.cos(a)*q*1.15,z=-20+Math.sin(a)*q*.86;if(inside(x,z,24)||Math.abs(z)>620)continue
      n++;const t=NORTH+chance(i,23)*9,f=frame(x,z,t);k.using({span:n<52?OLD:CITY},()=>{
        tiles(rect(f,19,20),'#cdbf9c',.12,12);[[10,0,180],[-10,0,0],[0,-10.5,90],[0,10.5,270]].forEach(([u,v,s],j)=>{if(j>1&&Math.abs(chance(i+j,24))<.35)return;const [hx,hz]=at(f,u,v);hut(hx,hz,t+s+90,8+chance(i,j)*1.6,4.6)})
        for(let j=0;j<2;j++){const e=chance(i,j+31)*180/57.3,r=19+j*3;palm(x+Math.cos(e)*r,z+Math.sin(e)*r,8+chance(i,j)*2)}
      })
    }
    // Small fields and orchards.
    for(let i=0;i<150;i++){const a=chance(i,41)*3.1416,q=210+Math.abs(chance(i,42))*590,x=-70+Math.cos(a)*q*1.1,z=-20+Math.sin(a)*q*.85;if(inside(x,z,26))continue;tiles(rect(frame(x,z,NORTH+chance(i,43)*30),30+chance(i,44)*8,20),['#7f8c42','#98934f','#6d7f3c','#a08d5c'][i%4],.1,16,EARTH)}
    for(let i=0,c=0;i<12000&&c<(k.trees?4200:1300);i++){const a=chance(i,51)*3.1416,q=150+Math.abs(chance(i,52))*760,x=-70+Math.cos(a)*q*1.1,z=-20+Math.sin(a)*q*.86;if(inside(x,z,12))continue;c++;m.jungle(x,z,G(x,z)-.3,8+Math.abs(chance(i,53))*12,['#4e6b30','#5b7737','#456129','#6a8440'][i%4])}
  })

  /* ---- Lost in the forest: only what Maudslay had cleared can be seen ---- */
  const GREEN=['#4a672f','#567335','#3f5a2a','#66833f','#527038'],edge=(free,count,seed,near=26)=>{for(let i=0,c=0;i<count*40&&c<count;i++){const x=BOX[0]+Math.abs(chance(i,seed))*(BOX[2]-BOX[0]),z=BOX[1]+Math.abs(chance(i,seed+1))*(BOX[3]-BOX[1]),d=free(x,z);if(d<1.5||d>near&&i%9)continue;c++;m.jungle(x,z,W(x,z)-.3,(d<near?15:21)+Math.abs(chance(i,seed+2))*10,GREEN[i%5])}}
  const top=(x,z)=>W(x,z)+(k.trees?15:20)*soft(60,-20,beyond(x,z))
  // The website draws every tree of the forest; elsewhere the sheet of leaves stands for most of them.
  const crowns=(free,step=15)=>{if(k.trees)for(let x=BOX[0]+8;x<BOX[2];x+=step)for(let z=BOX[1]+8;z<BOX[3];z+=step){const a=x+chance(x,z,1)*step*.45,b=z+chance(x,z,2)*step*.45,c=Math.abs(chance(x,z,4));if(free(a,b)>1&&beyond(a,b)<0)m.jungle(a,b,W(a,b)-.3,19+c*9+(c>.93?6:0),GREEN[Math.floor(Math.abs(chance(x,z,5))*4.99)])}}
  during(RUIN,()=>{const both=(x,z)=>Math.min(clearing(x,z),maudslay(x,z));canopy(BOX,12,both,top);crowns(both)})
  during(LOST_,()=>{
    canopy(BOX,12,(x,z)=>Math.min(maudslay(x,z),12-clearing(x,z)),top);edge((x,z)=>Math.min(maudslay(x,z),9-clearing(x,z)),k.trees?700:350,61,99)
    story(['Mounds of the North Acropolis','Hügel der Nordakropolis'],['Trees and earth hide more than a hundred buildings. In 1881 Alfred Maudslay counted the great temples, had the plaza cleared of trees and took the first good photographs.','Bäume und Erde verbergen mehr als hundert Gebäude. 1881 zählte Alfred Maudslay die großen Tempel, ließ den Platz von Bäumen befreien und machte die ersten guten Fotografien.'],()=>{for(const [x,z,a,b,y,h] of [[15,-61,16,15,2,27],[-9,-68,10,10,3,18],[44,-61,8,11,3,15],[15,-90,30,38,-2,13],[24,-110,13,12,9,13]])mound(frame(x,z,T),a,b,y,h,{seed:x})})
    mound(frame(40,59,NORTH),24,28,-2,10,{seed:3});mound(frame(-14,46,NORTH),12,16,-1,7,{seed:5});for(const [x,z,a,b,h] of [[41,22,7,9,3],[53,25,7,9,3.2],[0,-36,7,36,4]])mound(frame(x,z,NORTH),a,b,-1,h,{seed:h,tip:.4})
    mound(frame(...at(F.one,14,0),WEST),13,11,-1,16,{seed:7,tip:.12});mound(frame(...at(F.two,14,0),EAST),12,13,-1,11,{seed:8,tip:.12})
    // Trees on the ruins, stumps and felled trunks around them.
    for(const [f,a,b,y,h] of [[F.one,-7,4,38,5],[F.one,1,-5,30.4,7],[F.one,-14,-9,14,9],[F.one,9,12,9,9],[F.two,-8,-5,29,6],[F.two,3,8,21.6,8],[F.two,-14,12,8,9],[F.two,10,-14,7.4,9],[F.three,-2,6,37,8],[F.three,-6,-3,44.4,5],[F.four,-10,8,46,8],[F.four,4,-12,46,9],[F.four,-9,0,54.6,6],[F.five,-3,7,27.6,8],[F.five,-6,-5,35.4,5]]){const [x,z]=at(f,a,b);tree(x,z,{y,h,ink:GREEN[Math.round(h)%5]})}
    for(const [x,z,y,h] of [[15,-61,28,10],[8,-66,24,9],[-10,-68,20,10],[44,-60,17,10],[24,-108,21,11],[-4,-96,12,12],[34,-90,12,12],[40,56,8,11],[-12,46,6,10],[30,64,8,12]])tree(x,z,{y,h,kind:'round',ink:GREEN[Math.round(h)%5]})
    for(let i=0;i<46;i++){const x=chance(i,71)*36,z=chance(i,72)*30;if(outside(PLAZA,x,z)>-2)continue;const y=W(x,z);loose('#8a7355',WOOD,()=>k.cone(x,z,.38,.28,y-.2,y+.5+Math.abs(chance(i,73))*.5,7));if(i%3===0){const a=chance(i,74)*3.14,l=5+Math.abs(chance(i,75))*6;loose('#74624a',WOOD,()=>k.beam([x+1,y+.3,z],[x+1+Math.cos(a)*l,y+.35,z+Math.sin(a)*l],.42))}if(i%2)tree(x+2,z+1,{y:y-.1,h:1.4,kind:'bush',ink:GREEN[i%5]})}
    story(['Camp of 1882','Lager von 1882'],['A tent, mules and a camera on three legs. The scene is invented; Maudslay did have the temples photographed after his men had felled the trees.','Ein Zelt, Maultiere und eine Kamera auf drei Beinen. Die Szene ist erfunden; Maudslay ließ die Tempel aber wirklich fotografieren, nachdem seine Leute die Bäume gefällt hatten.'],()=>{
      own.tent(12,12,{ridge:true,ink:'#d9cfb6',r:1.8,h:2.8,turn:30});own.horse(20,16,120,{ink:'#6b5a48'});own.horse(22.4,14,140,{ink:'#4d3f33'});for(const [x,z,t,c] of [[4,2,80,'#d8d2c0'],[6,5,70,'#8b7b62'],[-3,10,200,'#d8d2c0'],[14,16,300,'#a3947a'],[24,-6,100,'#d8d2c0']])person(x,z,t,{coat:c})
      loose('#4d3a27',WOOD,()=>{const y=W(5.6,2);for(const e of [0,2.1,4.2])k.beam([5.6,y+1.35,2],[5.6+Math.cos(e)*.6,y,2+Math.sin(e)*.6],.05);m.box(frame(5.6,2,80),0,0,.5,.34,y+1.3,y+1.68)})
    })
  })

  /* ---- Today ---- */
  during(NOW,()=>{
    edge(clearing,k.trees?500:900,81,16)
    for(let i=0;i<30;i++){const x=chance(i,91)*34,z=chance(i,92)*26,t=chance(i,93)*180;person(x,z,t,{coat:['#4d7fa8','#c94f3f','#e4e0d6','#5c8a57','#d9a53f','#3b3f49'][i%6]})}
    for(let i=0;i<8;i++){const [x,z]=at(F.lost,chance(i,94)*8,chance(i,95)*8);person(x,z,EAST,{y:30.6,coat:['#4d7fa8','#c94f3f','#e4e0d6'][i%3]})}for(let i=0;i<5;i++){const [x,z]=at(F.four,7,-5+i*2.4);person(x,z,EAST,{y:47,coat:['#c94f3f','#e4e0d6','#4d7fa8'][i%3]})}
    for(const [x,z,h] of [[-30,30,17],[34,-22,15],[-36,-56,16],[-22,-108,18],[70,-96,20],[60,60,17],[-4,70,18],[118,84,19],[84,60,18],[-34,96,20],[130,112,19],[-430,250,18],[-350,250,19],[-470,190,16],[-320,170,18],[-240,230,20],[-232,270,18]])tree(x,z,{h,kind:'round',y:G(x,z)+(outside([[-41,108],[147,142],[163,45],[29,39],[-26,29]],x,z)<0?3:outside([[-15,-126],[-29,-43],[52,-30],[44,-116]],x,z)<0?9.8:0),ink:GREEN[h%5]})
    // The wooden stairs by which visitors climb Temple IV.
    const f=F.four,p=spot(f);loose('#8a6f4c',WOOD,()=>{for(let i=0;i<9;i++){const a=i%2?1:-1,y0=5+i*4.6,y1=y0+4.6,q=22-i*2;k.beam(p(q,28-a*5,y0),p(q-2,28+a*5,y1),1.5,.16);k.beam(p(q+.7,28-a*5,y0+1),p(q-1.3,28+a*5,y1+1),.08);k.beam(p(q-1,28+a*5.6,y0-8),p(q-1,28+a*5.6,y1),.22)}})
  })
}

export const castle={
  id:'tikal',name:['Tikal','Tikal'],place:['Petén, Guatemala','Petén, Guatemala'],spot:[-89.6236,17.2220],zero:292,dem:'tikal',usual:800,seed:695,reach:170,wide:14,grid:{step:2.6,till:1000},fields:.25,field:[-20,20,460,460],shade:[-20,10,250],farthest:1700,
  soil:{uGrass:'#5f7a3a',uDry:'#7f8648',uSoil:'#a08a62',uRock:'#a79f86',uTree:'#3f5a2a',uPath:'#d8cdb0'},sun:[238,44],air:['#6ea4d8','#e2e9e6'],haze:.00016,lands:[650,1000,1930],
  stages:[
    [500,['Old kings','Alte Könige'],['Rulers have been buried in the North Acropolis for centuries. Great masks look down from their temples, and the Pyramid of the Lost World is the tallest building of the city.','Seit Jahrhunderten werden die Herrscher in der Nordakropolis begraben. Große Masken blicken von ihren Tempeln, und die Pyramide der Verlorenen Welt ist das höchste Bauwerk der Stadt.']],
    [800,['At its height','Auf dem Höhepunkt'],['Tens of thousands of people live here. Five temples rise above the houses, joined by white causeways. Many were painted red; the colours of each one are assumed.','Zehntausende Menschen leben hier. Fünf Tempel überragen die Häuser, weiße Dammstraßen verbinden sie. Viele waren rot bemalt; die Farben der einzelnen sind angenommen.']],
    [1882,['Lost in the forest','Im Wald verloren'],['Nobody has lived here for almost a thousand years. Alfred Maudslay has had the trees on the plaza felled, to draw and photograph the temples.','Seit fast tausend Jahren wohnt hier niemand mehr. Alfred Maudslay hat die Bäume auf dem Platz fällen lassen, um die Tempel zu zeichnen und zu fotografieren.']],
    [2025,['Today','Heute'],['Excavated from 1956 on and a national park. The middle of the city is open, and the temples stand out of the forest.','Seit 1956 ausgegraben und ein Nationalpark. Die Mitte der Stadt liegt frei, und die Tempel ragen aus dem Wald.']]
  ],
  home:[[-6,12,-8],222,26,215],cover:[[0,14,-14],206,19,150,800],mini:{view:[[22,12,2],222,30,330],foot:-20},table:[-2,-10,95,222],
  sights:[
    [['Temple I','Tempel I'],[50,22,-6],290,8,88,800],[['Great Plaza','Großer Platz'],[0,8,-30],186,22,120,800],[['Comb of Temple I','Dachkamm von Tempel I'],[60,38,-6],286,10,36,800],[['Palaces of the kings','Paläste der Könige'],[60,4,86],196,28,170,800],[['Lost World','Verlorene Welt'],[-385,12,215],296,22,150,800],[['Temple IV and its causeway','Tempel IV und sein Damm'],[-640,26,-180],74,16,210,800],
    [['Masks of the North Acropolis','Masken der Nordakropolis'],[15,7,-58],190,10,38,500],[['Maudslay’s clearing','Maudslays Lichtung'],[10,14,-4],236,16,125,1882],[['Over the forest from Temple IV','Vom Tempel IV über den Wald'],[-330,34,-90],282,8,360,2025],[['Great Plaza today','Großer Platz heute'],[20,14,-10],240,17,120,2025],[['Twin pyramids','Zwillingspyramiden'],[447,-22,-355],196,24,165,800]
  ],
  cuts:[[['Tomb of the king','Grab des Königs'],[.127,.992],-4.4,[[57,-2,-10],188,5,30]],[['Rooms of Temple I','Räume von Tempel I'],[.127,.992],1.4,[[59,30,-6],188,7,56]]],
  story:[
    ['Tikal lies on a low ridge in the rain forest of northern Guatemala. People built here from about 600 BCE. Rain ran from the plastered squares into great basins, for there is no river.','Tikal liegt auf einem flachen Höhenrücken im Regenwald Nordguatemalas. Ab etwa 600 v. Chr. wurde hier gebaut. Weil es keinen Fluss gibt, floss der Regen von den verputzten Plätzen in große Becken.'],
    ['In 378 strangers from Teotihuacan in Mexico brought a new line of kings to the throne. Later Tikal lost a long struggle against Calakmul, until King Jasaw Chan K’awiil won in 695. He and his son built most of the great temples.','378 brachten Fremde aus Teotihuacan in Mexiko eine neue Königsfamilie auf den Thron. Später unterlag Tikal in einem langen Kampf Calakmul, bis König Jasaw Chan K’awiil 695 siegte. Er und sein Sohn erbauten die meisten der großen Tempel.'],
    ['The last stela with a date was set up in 869. War, drought and spoilt water are named among the reasons why people left. The forest covered the city for almost a thousand years, until an expedition from the town of Flores reached it in 1848.','Die letzte datierte Stele wurde 869 aufgestellt. Krieg, Dürre und verdorbenes Wasser gelten als Gründe dafür, dass die Menschen gingen. Fast tausend Jahre lang bedeckte der Wald die Stadt, bis 1848 eine Expedition aus Flores sie erreichte.']
  ],
  themes:[['Y',['The Maya','Die Maya']]],
  about:['Outlines and places of the temples, courts, causeways and basins follow OpenStreetMap; heights of the great temples are published. The number of terraces of Temples I, II and V and the size of the tomb come from the excavators. Heights of the smaller buildings, reliefs, masks and the inside of the temples are simplified and estimated after photographs. Which building had which colour is known only in part, so the paint is assumed. Houses, fields, people and the camp of 1882 are invented. The ground comes from satellite heights with 21 metres of forest taken off, so it may be wrong by several metres. The Temple of the Inscriptions, more than a kilometre away, is not drawn.','Umrisse und Lage der Tempel, Höfe, Dammstraßen und Becken folgen OpenStreetMap; die Höhen der großen Tempel sind veröffentlicht. Die Zahl der Absätze von Tempel I, II und V und die Größe des Grabes stammen von den Ausgräbern. Höhen der kleineren Gebäude, Reliefs, Masken und das Innere der Tempel sind vereinfacht und nach Fotografien geschätzt. Welches Gebäude welche Farbe hatte, weiß man nur teilweise; die Bemalung ist daher angenommen. Häuser, Felder, Menschen und das Lager von 1882 sind erfunden. Der Boden stammt aus Satellitenhöhen, von denen 21 Meter Wald abgezogen sind, er kann also um mehrere Meter falsch sein. Der Tempel der Inschriften, mehr als einen Kilometer entfernt, ist nicht gezeichnet.'],
  sources:[['Penn Museum: Tikal (Expedition)','https://www.penn.museum/sites/expedition/tikal-2/'],['Penn Museum: The splendid tomb of Temple I at Tikal','https://www.penn.museum/sites/expedition/the-splendid-tomb-of-temple-i-at-tikal-guatemala/'],['The Met: Tikal, sacred architecture','https://www.metmuseum.org/essays/tikal-sacred-architecture'],['O. Gómez: Temple V, Tikal (1999)','https://www.mesoweb.com/Simposio/pdf/12/Gomez.1999.pdf'],['J. P. Laporte: Mundo Perdido, Tikal (1997)','https://www.mesoweb.com/Simposio/pdf/10/Laporte.1997a.pdf'],['Scarborough and others: Water and land use at Tikal (2012)','https://pmc.ncbi.nlm.nih.gov/articles/PMC3411963'],['OpenStreetMap','https://www.openstreetmap.org/copyright'],['Copernicus GLO-30','https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM']],
  land,build
}
