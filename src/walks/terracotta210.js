// The front of Pit 1 beside the tomb of the First Emperor of China around 210 BCE, shortly before the roof is closed: five of its eleven corridors, the three
// rows in front, the ramp on the east side. The figures are painted, as the traces of colour show. They look along x, to the east.
import {block,boards,clay,hex,kit,luck,plain,pole,ridge} from './homes.js'
import {distant,soldier,steed} from './army.js'

const {sin,cos,PI,abs,round,max}=Math
const TOP=4.6,WALL=3.2,PITCH=5,HALF=1.6,SIDE=11.6,EAST=5.2,WEST=-20,sun=[.4,.86,.26]
export const about={id:'terracotta210',eye:1.56,pace:1.7,exposure:1.05,walk:{cell:.12,box:[-6.4,19,-11.8,11.8],low:-.5,high:8,figure:{tall:1.68,step:.46,body:.19}}}

const robes=['#3f8f62','#a5392b','#3a669c','#7d5190','#4a8f7a','#b5543a'],others=['#a5392b','#3f8f62','#7d5190','#3a669c','#d8cdb4'],earth=clay('#a98a5e'),timber=[.6,.5,.4],bronze=[.9,.62,.3]
/** A light war chariot of wood behind four horses; the pole reaches to x 2.2. */
function chariot(k){
  const red=[.42,.1,.07],black=[.06,.05,.05]
  for(const s of [-1,1])k.at({z:s*.98,y:.68},()=>{k.use('pine',black,()=>k.pipe(Array.from({length:33},(_,i)=>{const a=i/32*2*PI;return [.66*cos(a),.66*sin(a),0]}),.032,6,{caps:false}));k.use('pine',red,()=>{for(let i=0;i<30;i++){const a=i/30*2*PI;k.pipe([[.07*cos(a),.07*sin(a),0],[.64*cos(a),.64*sin(a),0]],.011,4,{caps:false})}});k.use('brass',bronze,()=>k.pipe([[0,0,-.13],[0,0,.13]],.075,10))})
  k.use('pine',black,()=>{k.pipe([[0,.68,-1.15],[0,.68,1.15]],.04,8);k.pipe([[-.5,.76,0],[.6,.76,0],[1.5,.98,0],[2.3,1.28,0]],.038,8);k.pipe([[2.28,1.3,-.62],[2.28,1.34,0],[2.28,1.3,.62]],.03,8)})
  k.use('pine',red,()=>{k.box(-.5,.55,.76,.82,-.7,.7);for(const s of [-1,1]){k.box(-.5,.55,1.12,1.16,s*.7-.02,s*.7+.02);for(let x=-.48;x<.55;x+=.2)k.box(x,x+.03,.82,1.12,s*.7-.015,s*.7+.015)}k.box(.52,.56,.82,1.3,-.7,.7)})
}
export function build(){
  const k=kit({grid:.5}),next=luck(21),pick=l=>l[next()*l.length|0]
  k.zone('pit',{ambient:[.1,.09,.075],sky:[.62,.7,.84],sun:{to:sun,power:[2.05,1.8,1.42]},sees:['top','deep','far'],near:['top','deep'],open:true,cube:.14,bounce:.7})
  k.zone('deep',{ambient:[.1,.09,.075],sky:[.62,.7,.84],sun:{to:sun,power:[2.05,1.8,1.42]},sees:['top','pit','far'],near:['top','pit'],open:true,cube:.14,bounce:.7})
  k.zone('top',{ambient:[.2,.19,.18],sky:[.6,.68,.8],sun:{to:sun,power:[1.9,1.65,1.3]},sees:['pit','deep','far'],near:['pit','deep'],open:true,cube:.25,bounce:.4})
  k.zone('far',{ambient:[.2,.19,.18],sky:[.6,.68,.8],sun:{to:sun,power:[1.9,1.65,1.3]},sees:['pit','deep','top'],open:true,cube:4})

  // Rammed earth in layers; floor of grey bricks
  k.zone('pit')
  const rammed=(x0,x1,z0,z1,y1,o)=>{const h=.4,n=round(y1/h);for(let i=0;i<n;i++){const t=.86+next()*.26;k.use('earth',earth.map(v=>v*t),()=>k.box(x0,x1,i*y1/n,(i+1)*y1/n,z0,z1,{skip:'yY',cut:.9,...o}))}}
  k.zone('deep')
  for(let i=0;i<4;i++){const z=-10+i*PITCH+HALF;rammed(WEST,0,z,z+PITCH-2*HALF,WALL);k.use('earth',earth,()=>k.box(WEST,0,WALL-.02,WALL,z,z+PITCH-2*HALF,{skip:'yxXzZ',cut:.9}))}
  for(const s of [-1,1])rammed(WEST,0,...s<0?[-SIDE-.5,-SIDE]:[SIDE,SIDE+.5],TOP);rammed(WEST-.5,WEST,-SIDE,SIDE,TOP)
  k.use('mudbrick',[.33,.4,.58],()=>k.box(WEST,0,-.1,0,-SIDE,SIDE,{skip:'y',cut:.8}))
  k.zone('pit');for(const s of [-1,1])rammed(0,EAST,...s<0?[-SIDE-.5,-SIDE]:[SIDE,SIDE+.5],TOP)
  rammed(EAST,EAST+.5,1.7,SIDE,TOP);rammed(EAST,EAST+.5,-SIDE,-1.7,TOP)
  k.use('mudbrick',[.33,.4,.58],()=>k.box(0,EAST,-.1,0,-SIDE,SIDE,{skip:'y',cut:.8}))
  // The ramp on which figures and timber come down
  const RUN=14.4;k.use('earth',earth.map(v=>v*.95),()=>{k.quad([EAST,0,1.7],[RUN,TOP,1.7],[RUN,TOP,-1.7],[EAST,0,-1.7],{cut:.6});for(const s of [-1,1]){const a=[EAST+.5,0,s*1.7],b=[RUN,TOP,s*1.7],c=[EAST+.5,TOP,s*1.7];for(let i=0;i<10;i++){const x=EAST+.5+(RUN-EAST-.5)*i/10,y=EAST+.5+(RUN-EAST-.5)*(i+1)/10,h=q=>(q-EAST)/(RUN-EAST)*TOP-.05;s>0?k.quad([y,h(y),1.7],[x,h(x),1.7],[x,TOP,1.7],[y,TOP,1.7]):k.quad([x,h(x),-1.7],[y,h(y),-1.7],[y,TOP,-1.7],[x,TOP,-1.7])}}})
  for(let x=EAST+.6;x<RUN;x+=.55){const y=(x-EAST)/(RUN-EAST)*TOP;pole(k,[x,y-.01,-1.1],[x,y-.01,1.1],.045,timber.map(v=>v*(.7+next()*.4)),6)}

  k.zone('deep')
  // Posts along the walls, lintels, and the roof: logs side by side, mats, earth. Towards the front the logs are still being laid.
  for(let c=-10;c<=10;c+=PITCH)for(const s of [-1,1]){const z=c+s*(HALF-.1);for(let x=-.3;x>WEST;x-=1.75)k.use('pine',timber.map(v=>v*(.75+next()*.3)),()=>k.box(x-.1,x+.1,0,WALL-.16,z-.09,z+.09,{cut:.8}));k.use('pine',timber,()=>k.box(WEST,0,WALL-.16,WALL,z-.1,z+.1,{cut:.9}))}
  for(let x=-7.1;x>WEST;x-=.31)pole(k,[x,WALL+.14,-SIDE],[x,WALL+.14,SIDE],.145,timber.map(v=>v*(.7+next()*.45)),7)
  for(const x of [-.5,-1.9,-3.1,-4.1,-4.9,-5.5,-6,-6.4,-6.75])pole(k,[x,WALL+.14,x<-3?-SIDE:-SIDE+next()*3],[x,WALL+.14,x<-3?SIDE:6.5+next()*3],.14,timber.map(v=>v*(.8+next()*.4)),7)
  k.use('carpet',[.34,.25,.12],()=>{for(let z=-SIDE;z<SIDE;z+=2.32)for(let x=-8.3;x>WEST;x-=3.1){const d=next()*.3;k.box(max(WEST,x-3.15),x+d,WALL+.28,WALL+.31+next()*.02,z,z+2.28,{cut:1.2})}})
  k.use('earth',earth.map(v=>v*.88),()=>{k.sheet(34,26,(u,v)=>[-11+(WEST+11)*(1-u)+.4*sin(v*17)*(u>.96?1:0),WALL+.3+.85*Math.min(1,(1-u)*5)+.1*sin(u*23+v*11),SIDE-2*SIDE*v])})

  // Three rows look out to the east. A gap is left in the middle, where the work still goes on.
  const trousers=['#3a669c','#a5392b','#3f8f62','#7d5190'],look=more=>({robe:pick(robes),under:pick(others),trousers:pick(trousers),seed:next()*9,tall:.99+next()*.07,painted:1,...more})
  const spear=(x,z)=>{pole(k,[x+.215,.02,z+.277],[x+.215,2.5,z+.277],.014,[.3,.06,.04],6);k.use('brass',bronze,()=>{k.cyl(x+.215,z+.277,.017,2.43,2.6,6);k.plate([[-.03,2.58],[.03,2.58],[.018,2.78],[0,2.88],[-.018,2.78]].map(([a,b])=>[a+x+.215,b]),z+.272,z+.282,'z')})}
  const bow=(x,z)=>k.at({x:x+.2,y:1.03,z:z+.12,tip:48},()=>{k.use('pine',[.42,.3,.2],()=>k.soft(-.33,.36,-.022,.022,-.02,.02,.008));k.use('leather',[.1,.07,.05],()=>k.pipe([[.2,0,-.5],[.3,0,-.27],[.35,0,0],[.3,0,.27],[.2,0,.5]],.013,6));k.use('rope',()=>k.pipe([[.2,.012,-.5],[.1,.024,0],[.2,.012,.5]],.0025,4));k.use('brass',bronze,()=>{k.box(-.2,-.1,-.05,.04,-.016,.016);k.box(-.17,-.155,-.11,-.05,-.006,.006)})})
  k.zone('pit');const spot=[];for(let r=0;r<3;r++)for(let z=-11;z<11.1;z+=.82)if(abs(z)>1)spot.push([2.95-r*.82,z+(next()-.5)*.05,r])
  for(const [x,z,r] of spot){const near=abs(z),crossbow=r===0||next()<.5,level=r===0&&near>1.3&&near<3?3:r<2&&near<4.2?2:near<6?1:0,o=look({kind:r>0&&next()<.5?'plates':'robe',arms:crossbow?'bow':'spear',level});k.at({x,z},()=>near>8.6?distant(k,o):soldier(k,o));crossbow?near<7&&bow(x,z):spear(x,z)}
  // Files in the corridors
  k.zone('deep')
  for(let c=-10;c<=10;c+=PITCH)for(const z of c?[-1.05,-.35,.35,1.05]:[-1.12,1.12])for(let i=0;i<(c?6:5);i++){
    const x=-.55-i*1.05,bare=c===0&&z>0&&i>1;if(c===0&&z<0&&i===1)continue
    const o=look({arms:c===0&&i>1?'hang':'spear',level:c===0?(i<4?2:1):abs(c)===5&&i<2?1:0,...bare?{painted:0}:{}});k.at({x,z:c+z},()=>abs(c)===10||c&&i>3?distant(k,o):soldier(k,o));if(o.arms==='spear')spear(x,c+z)}
  // A general, and the chariot with its four horses under the roof
  k.at({x:-1.6,z:-1.05,turn:-8},()=>{soldier(k,{kind:'general',robe:'#7d5190',under:'#3f8f62',arms:'sword',level:3,seed:4.4,tall:1.06,painted:1});k.use('brass',bronze,()=>{k.plate([[-.014,.06],[.014,.06],[.019,.95],[-.019,.95]].map(([a,b])=>[a+.235,b]),-.004,.004,'z');k.box(.2,.27,.95,.965,-.014,.014)});k.use('leather',[.06,.04,.03],()=>k.pipe([[.235,.965,0],[.235,1.16,0]],.013,8))})
  for(const [z,c] of [[-1.08,'#5e3324'],[-.37,'#74422c'],[.37,'#6a3a28'],[1.08,'#55301f']])k.at({x:-8.3+(abs(z)<.5?.12:0),z},()=>{
    steed(k,{coat:c,painted:1,seed:z*3+5,level:2})
    // Bridle with bit and cheek pieces, girth and trace
    k.use('brass',bronze,()=>{for(const s of [-1,1]){k.pipe([[.875,1.345,s*.05],[.8,1.44,s*.075],[.69,1.56,s*.082],[.62,1.7,s*.055]],.006,5);k.pipe([[.86,1.31,s*.056],[.89,1.39,s*.056]],.008,5)}k.pipe([[.8,1.44,-.075],[.85,1.5,0],[.8,1.44,.075]],.006,5)})
    k.use('leather',[.3,.07,.05],()=>{k.pipe(Array.from({length:17},(_,i)=>{const a=i/16*2*PI;return [.12,1.02+.262*sin(a),.262*cos(a)]}),.014,5,{caps:false});for(const s of [-1,1])k.pipe([[.12,1.05,s*.26],[-.5,1.0,s*.27],[-1.6,.9,s*.2]],.01,5)})
  })
  k.at({x:-10.9},()=>chariot(k))
  for(const [x,z,a] of [[-10.9,0,0],[-11.1,-.45,1],[-11.1,.45,1]])k.at({x,z,y:.77},()=>soldier(k,look({kind:a?'plates':'driver',arms:a?'hang':'rein',level:1,base:false,hair:a?'knot':'cap'})))
  for(let r=0;r<4;r++)for(const z of [-1.05,-.35,.35,1.05])k.at({x:-13.4-r*1.1,z},()=>distant(k,look()))

  // Painters with their pots, lamps of bronze on the walls
  const person=(x,z,turn,ink,y=0,fine=.9)=>k.at({x,z,y,turn},()=>soldier(k,{kind:'robe',robe:ink,under:'#cdbf9f',trousers:'#8f8467',painted:1,base:false,tall:.95,seed:next()*9,level:fine>.6?2:1}))
  person(-3.95,.3,-80,'#8a7c5c');person(-4.95,.3,-95,'#6f7a72')
  for(const [x,z,c] of [[-2.7,.62,'#3f8f62'],[-2.95,.72,'#a5392b'],[-3.2,.7,'#7d5190'],[-3.42,.62,'#e6dcc6']]){k.use('terra',clay('#7d6a55'),()=>k.lathe(x,z,[[.05,0],[.085,.05],[.08,.09],[.07,.09]],12));k.use('lino',hex(c),()=>k.lathe(x,z,[[.072,.075],[0,.075]],12))}
  for(const [x,z,s] of [[-5.6,-1.5,1],[-5.6,1.5,-1],[-12,1.5,-1],[-16,-1.5,1]]){k.use('brass',bronze,()=>{k.box(x-.02,x+.02,1.75,1.79,z,z+s*.18);k.lathe(x,z+s*.18,[[.02,1.78],[.07,1.8],[.075,1.84],[.05,1.83],[0,1.82]],12)});k.ghost(()=>k.use('glow',[4,2.3,.8],()=>k.lathe(x,z+s*.18,[[.008,1.83],[.016,1.86],[0,1.93]],7)));k.lamp(x,1.95,z+s*.24,[2.5,1.55,.75],{size:.1,reach:6})}

  // Above: the trodden ground, piles of logs and mats, workers, and the emperor's mound beyond
  k.zone('top')
  k.use('plaster',clay('#b39868'),()=>{const o={cut:1.4,skip:'yxXzZ'};k.box(EAST,34,TOP-.1,TOP,1.7,26,o);k.box(EAST,34,TOP-.1,TOP,-26,-1.7,o);k.box(RUN,34,TOP-.1,TOP,-1.7,1.7,o);k.box(WEST-14,EAST,TOP-.1,TOP,SIDE,26,o);k.box(WEST-14,EAST,TOP-.1,TOP,-26,-SIDE,o);k.box(WEST-14,WEST,TOP-.1,TOP,-SIDE,SIDE,o)})
  // Heaps of the earth that came out of the pit and will cover the roof
  for(const [x,z,w,d,h] of [[19,8,3.4,2.2,1.9],[22,-7,4,2.6,2.3],[15,14.5,4.2,2.4,2.1],[2,16.5,5,2.1,2],[-9,17.5,6,2.4,2.3],[-1,-16.5,5.4,2.4,2.2],[-13,-17,5,2.2,2],[13,-14,4.4,2.6,2.3]]){const a=next()*6;k.use('plaster',clay('#a5814f',.8+next()*.25),()=>k.sheet(20,8,(u,v)=>{const t=u*2*PI,q=1-v;return [x+w*q*cos(t)*(1+.1*sin(t*3+a)),TOP-.05+h*(1-q*q)*(.9+.12*sin(t*2+a+v*3)),z-d*q*sin(t)*(1+.12*sin(t*2+a))]}))}
  for(let j=0;j<4;j++)for(let i=0;i<7-j;i++)k.at({x:9,y:TOP+.15+j*.26,z:7.2+i*.31+j*.155},()=>pole(k,[-2.3,0,0],[2.3,0,0],.145,timber.map(v=>v*(.75+next()*.4)),8))
  for(let i=0;i<7;i++)k.use('carpet',[.36,.27,.13],()=>k.at({x:8.4+(i%4)*.34,y:TOP+.16+(i>3?.28:0),z:-5.4+(i>3?.02:0)+(i>3?0:0)},()=>k.pipe([[i>3?.17:0,0,-.9],[i>3?.17:0,0,.9]],.15,10)))
  const up=(x,z,turn,ink)=>person(x,z,turn,ink,TOP,.5);up(7.4,5.4,200,'#8a7c5c');up(10.9,5.2,160,'#7b6a58');up(-12,13.2,30,'#6f7a72');up(-10.7,13.4,190,'#8f8467');up(12.5,-5.6,120,'#77705c')
  // A figure waits to be taken down, wrapped in ropes on a sledge
  k.at({x:16.2,y:TOP,z:-.9},()=>{for(const s of [-1,1])k.use('pine',timber,()=>k.box(-.8,.8,0,.1,s*.3-.05,s*.3+.05));boards(k,[-.7,.7,-.4,.4],.1,.14,.2,'z',next,timber);k.at({y:.14,turn:180},()=>soldier(k,{kind:'robe',level:2,seed:2.7}));k.use('rope',()=>{for(const y of [.75,1.25])k.pipe(Array.from({length:13},(_,i)=>{const a=i/12*2*PI;return [.25*cos(a),.14+y,.33*sin(a)]}),.014,5,{caps:false})})})
  k.zone('far')
  plain(k,TOP-.16,(u,v)=>['#a89262','#9c8d60','#8f8a5c','#a39a6c'][(u*48+v*31|0)%4],{from:24})
  const mound=a=>{const d=abs(a-PI);return d<.115?78*Math.min(1,(.115-d)/.085):0}
  ridge(k,1500,a=>24+mound(a)+(sin(a)>0?(150*Math.pow(sin(a),.7)*(.75+.25*sin(a*9)+.12*sin(a*23))):0),TOP-26,[.5,.52,.5],[.42,.47,.52])
  const done=k.done();done.sky={sun,zenith:'#5b8fc2',horizon:'#dcdccb',glow:'#ffe6b8',cloud:.35};done.start={at:[5.45,TOP,5.4],to:[-4,.9,1.6]};return done
}
