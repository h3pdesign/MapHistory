// The front of Pit 1 beside the tomb of the First Emperor of China around 210 BCE, shortly before the roof is closed: five of its eleven corridors, the three
// rows in front, the ramp on the east side. The figures are painted, as the traces of colour show. They look along x, to the east.
import {block,boards,clay,hex,kit,luck,plain,pole,ridge} from './homes.js'
import {head} from './romans.js'

const {sin,cos,PI,abs,exp,round,max}=Math
const TOP=4.6,WALL=3.2,PITCH=5,HALF=1.6,SIDE=11.6,EAST=5.2,WEST=-20,sun=[.4,.86,.26]
export const about={id:'terracotta',eye:1.56,pace:1.7,exposure:1.05,walk:{cell:.12,box:[-6.4,19,-11.8,11.8],low:-.5,high:8,figure:{tall:1.68,step:.46,body:.19}}}

const robes=['#3f8f62','#a5392b','#3a669c','#7d5190','#4a8f7a','#b5543a'],others=['#a5392b','#3f8f62','#7d5190','#3a669c','#d8cdb4'],earth=clay('#a98a5e'),timber=[.6,.5,.4],bronze=[.9,.62,.3]
const radius=[[.46,.27],[.8,.222],[1,.19],[1.28,.205],[1.385,.17],[1.43,.085],[1.48,.06]]
const at=(list,v)=>{let i=1;while(i<list.length-1&&list[i][0]<v)i++;const [a,p]=list[i-1],[b,q]=list[i],t=max(0,Math.min(1,(v-a)/(b-a)));return p+(q-p)*t}

/** One warrior, feet at y 0, on his base. fine 0 to 1. arms: spear, bow or none. bare: still in the grey of the kiln. */
function warrior(k,{robe,under,armour=true,arms='spear',fine=.3,seed=1,rank=0,bare=false,tall=1}){
  const raw='#a3907a',n=round(10+20*fine),c=v=>hex(bare?raw:v),R=c(robe),U=c(under),skin=bare?raw:'#d3a184',near=fine>.6
  k.at({size:tall},()=>{
    k.use('terra',c('#a3907a'),()=>k.box(-.19,.25,0,.05,-.23,.23))
    k.at({y:.05},()=>{
      // Shoes with turned-up tips, trousers, the robe to the knee with a border
      for(const s of [-1,1]){k.use('leather',bare?c(raw):[.06,.05,.05],()=>near?k.soft(-.09,.19,0,.075,s*.1-.05,s*.1+.05,.03):k.box(-.08,.18,0,.07,s*.1-.045,s*.1+.045));k.use('terra',U,()=>k.pipe([[0,.6,s*.1],[.01,.34,s*.1],[0,.07,s*.1]],t=>.085-.025*t,round(6+6*fine)))}
      const body=(y,a,grow=1)=>{const r=at(radius,y)*grow+.013*max(0,1.05-y)*1.6*sin(a*8+seed+2*sin(y*3));return [.72*r*cos(a),y,-r*sin(a)]}
      k.use('terra',R,()=>k.sheet(n,round(6+12*fine),(u,v)=>body(.46+1.02*v,u*2*PI),{tint:(u,v)=>v<.05||v>.93?U:R}))
      if(armour){
        // A coat of plates: seven rows that lie over one another, tied with red cords
        const A=bare?c(raw):[.075,.055,.045],low=rank?.68:.76,rows=7,P=(y,a,d=0)=>{const q=(y-low)/(1.37-low)*rows%1;return body(y,a,1.1+d+.05*(1-q))}
        k.use('leather',A,()=>k.sheet(n,rows*(near?4:2),(u,v)=>P(low+(1.37-low)*Math.min(.9999,v),u*2*PI),{tint:(u,v)=>A.map(x=>x*(.72+.55*((v*rows)%1)))}))
        if(near)for(let r=0;r<rows;r++){const y=low+(1.37-low)*(r+.62)/rows;for(let i=0;i<16;i++){const a=i/16*2*PI,p=P(y,a,.03);k.use('terra',bare?c(raw):hex(i%2?'#b3382a':'#d8cdb4'),()=>k.box(p[0]-.008,p[0]+.008,y-.014,y+.014,p[2]-.008,p[2]+.008))}}
        for(const s of [-1,1])k.use('leather',A,()=>k.sheet(round(5+6*fine),5,(u,v)=>{const a=(u-.5)*PI*1.1,r=.088+.012*v;return [r*sin(a)*.95,1.39-.02*v-v*.25,s*(.2+.05*v+r*cos(a)*.75)*(1)]},{both:true}))
      }
      // A scarf, and ribbons for an officer
      k.use('terra',U,()=>k.lathe(0,0,[[.1,1.4],[.098,1.47],[.07,1.51]],round(8+8*fine)))
      if(rank)for(const s of [-1,1])k.use('cloth',hex('#c04a5c'),()=>k.ball(.165,1.3,s*.07,.03,8))
      // Arms: the right hand holds the shaft
      const limb=(list,f)=>{k.use('terra',R,()=>k.pipe([[0,1.375,list[0][2]*.45],[0,1.36,list[0][2]*.85],...list.slice(1,3)],t=>t<.2?.05+.14*t:.082-.022*t,f));k.use('skin',hex(skin),()=>k.pipe([list[2],list[3]],t=>.036-.006*t,f))},f=round(6+5*fine),spear=arms==='spear'
      limb(spear?[[0,1.33,.21],[-.02,1.08,.27],[.16,1.03,.26],[.235,1.05,.25]]:arms==='bow'?[[0,1.33,.21],[-.01,1.08,.27],[.16,.98,.18],[.2,.98,.12]]:[[0,1.33,.21],[-.01,1.07,.25],[.04,.85,.25],[.06,.76,.245]],f)
      limb(arms==='bow'?[[0,1.33,-.21],[.01,1.07,-.27],[.18,1.08,-.16],[.22,1.1,-.1]]:rank?[[0,1.33,-.21],[.03,1.09,-.25],[.2,1,-.09],[.24,.99,-.02]]:[[0,1.33,-.21],[-.01,1.07,-.25],[.04,.85,-.25],[.06,.76,-.245]],f)
      if(rank)limb([[0,1.33,.21],[.03,1.09,.25],[.19,1.02,.09],[.24,1.01,.02]],f)
      if(spear){pole(k,[.25,-.04,.25],[.25,2.62,.25],.014,bare?timber:[.5,.16,.12],6);k.use('brass',bronze,()=>{k.cyl(.25,.25,.017,2.55,2.72,6);k.plate([[-.03,2.7],[.03,2.7],[.018,2.9],[0,3],[-.018,2.9]].map(([a,b])=>[a+.25,b]),.245,.255,'z')})}
      if(arms==='bow')k.at({x:.235,y:1,z:.03,tip:52},()=>{k.use('pine',[.42,.3,.2],()=>k.box(-.35,.36,-.02,.025,-.02,.02));k.use('leather',[.1,.07,.05],()=>k.pipe([[.2,0,-.5],[.32,0,-.25],[.36,0,0],[.32,0,.25],[.2,0,.5]],.014,5));k.use('brass',bronze,()=>k.box(-.2,-.1,-.07,.05,-.016,.016))})
      // Head, hair drawn up into a knot on the right, moustache; each face a little different
      const wide=1+.07*sin(seed*7.3),long=1+.06*sin(seed*3.1),hair=bare?c('#8f7d69'):[.03,.026,.026]
      k.at({y:1.64,size:[wide,long,wide]},()=>{
        head(k,0,{skin,hair:skin,bald:true,fine:.3+1.15*fine,eyes:bare||fine<.5?null:'#15100e'})
        k.use('terra',hair,()=>{
          const edge=a=>.5+.42*exp(-((a/1.05)**4))-1.1*exp(-(((abs(a)-PI)/2)**2))
          k.sheet(round(10+22*fine),round(4+7*fine),(u,v)=>{const a=(u-.5)*2*PI,e=edge(a)+(PI/2-edge(a))*v,q=1.075+.012*sin(a*22)*fine;return [-.006+.1*q*cos(e)*cos(a),.126*q*sin(e),-.084*q*cos(e)*sin(a)]})
          if(rank){k.box(-.07,.03,.115,.155,-.055,.055);for(const s of [-1,1])k.ball(-.045,.16,s*.04,.032,8,.04)}
          else k.at({x:-.02,y:.15,z:.032},()=>k.lathe(0,0,[[.034,-.05],[.026,-.015],[.041,.005],[.043,.02],[.031,.041],[0,.05]],round(6+8*fine)))
          if(fine>.4)for(const s of [-1,1]){k.pipe([[.098,-.046,s*.006],[.096,-.05,s*.022],[.088,-.052-.01*sin(seed),s*.038]],t=>.0055*(1-.8*t),5);k.pipe([[.094,.052,s*.014],[.093,.057,s*.03],[.083,.05,s*.046]],t=>.0042*(1-.5*t),5)}
        })
        if(near&&!rank)k.use('cloth',hex('#b3382a'),()=>k.at({x:-.02,y:.15,z:.032},()=>k.lathe(0,0,[[.026,-.022],[.032,-.014],[.027,-.006]],12)))
      })
    })
  })
}
function horse(k,ink='#6a3a28',seed=1){
  const C=hex(ink),dark=[.035,.03,.03]
  k.use('terra',C,()=>{
    k.pipe([[-.82,1.1,0],[-.7,1.17,0],[-.45,1.19,0],[-.1,1.12,0],[.25,1.13,0],[.5,1.2,0],[.64,1.24,0]],t=>.05+.245*Math.pow(sin(PI*(.1+.82*t)),.55)-.03*exp(-(((t-.5)/.16)**2)),16)
    k.pipe([[.42,1.22,0],[.62,1.42,0],[.74,1.64,0],[.8,1.82,0]],t=>.2-.095*t,12);k.pipe([[.74,1.84,0],[.86,1.8,0],[1.02,1.64,0],[1.14,1.5,0],[1.17,1.46,0]],t=>.05+.06*sin(PI*Math.min(1,.25+t*.7))-.012*t,12);k.ball(1.15,1.475,0,.056,12)
    for(const s of [-1,1]){k.pipe([[.46,1.05,s*.14],[.5,.62,s*.13],[.48,.56,s*.13],[.48,.14,s*.13]],t=>.105-.068*Math.min(1,t*1.6),9);k.pipe([[-.56,1.1,s*.13],[-.5,.8,s*.15],[-.68,.56,s*.14],[-.63,.14,s*.14]],t=>.14-.1*Math.min(1,t*1.5),9);k.pipe([[.77,1.9,s*.05],[.78,1.98,s*.06]],t=>.03-.024*t,6)}
  })
  k.use('terra',dark,()=>{
    for(const s of [-1,1]){k.lathe(.49,s*.13,[[.065,0],[.045,.14]],9);k.lathe(-.62,s*.14,[[.065,0],[.045,.14]],9);k.ball(.93,1.79,s*.088,.016,8);k.ball(1.185,1.49,s*.028,.011,6)}
    k.pipe([[.8,1.95,0],[.9,1.87,0],[.95,1.78,0]],t=>.04-.02*t,7)
    k.sheet(10,3,(u,v)=>{const a=.9+u*.95;return [.36+.42*u-.05*v-.02,1.43+.47*u+.07*v*sin(PI*u)**.4,(v-.5)*.02]},{both:true});k.pipe([[-.84,1.18,0],[-.94,1.05,0],[-.93,.72,0]],t=>.045-.02*t,7)
  })
  k.use('brass',bronze,()=>{for(const s of [-1,1])k.pipe([[1.09,1.56,s*.06],[.9,1.7,s*.1],[.8,1.86,s*.09]],.008,5)})
  k.use('leather',[.3,.07,.05],()=>k.pipe(Array.from({length:13},(_,i)=>{const a=i/12*2*PI;return [.36,1.14+.285*sin(a),.285*cos(a)]}),.018,5,{caps:false}))
}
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
  const rammed=(x0,x1,z0,z1,y1,o)=>{const h=.4,n=round(y1/h);for(let i=0;i<n;i++){const t=.86+next()*.26;k.use('plaster',earth.map(v=>v*t),()=>k.box(x0,x1,i*y1/n,(i+1)*y1/n,z0,z1,{skip:'yY',cut:.9,...o}))}}
  k.zone('deep')
  for(let i=0;i<4;i++){const z=-10+i*PITCH+HALF;rammed(WEST,0,z,z+PITCH-2*HALF,WALL);k.use('plaster',earth,()=>k.box(WEST,0,WALL-.02,WALL,z,z+PITCH-2*HALF,{skip:'yxXzZ',cut:.9}))}
  for(const s of [-1,1])rammed(WEST,0,...s<0?[-SIDE-.5,-SIDE]:[SIDE,SIDE+.5],TOP);rammed(WEST-.5,WEST,-SIDE,SIDE,TOP)
  k.use('brick',[.4,.74,.92],()=>k.box(WEST,0,-.1,0,-SIDE,SIDE,{skip:'y',cut:.8}))
  k.zone('pit');for(const s of [-1,1])rammed(0,EAST,...s<0?[-SIDE-.5,-SIDE]:[SIDE,SIDE+.5],TOP)
  rammed(EAST,EAST+.5,1.7,SIDE,TOP);rammed(EAST,EAST+.5,-SIDE,-1.7,TOP)
  k.use('brick',[.4,.74,.92],()=>k.box(0,EAST,-.1,0,-SIDE,SIDE,{skip:'y',cut:.8}))
  // The ramp on which figures and timber come down
  const RUN=14.4;k.use('plaster',earth.map(v=>v*.95),()=>{k.quad([EAST,0,1.7],[RUN,TOP,1.7],[RUN,TOP,-1.7],[EAST,0,-1.7],{cut:.6});for(const s of [-1,1]){const a=[EAST+.5,0,s*1.7],b=[RUN,TOP,s*1.7],c=[EAST+.5,TOP,s*1.7];for(let i=0;i<10;i++){const x=EAST+.5+(RUN-EAST-.5)*i/10,y=EAST+.5+(RUN-EAST-.5)*(i+1)/10,h=q=>(q-EAST)/(RUN-EAST)*TOP-.05;s>0?k.quad([y,h(y),1.7],[x,h(x),1.7],[x,TOP,1.7],[y,TOP,1.7]):k.quad([x,h(x),-1.7],[y,h(y),-1.7],[y,TOP,-1.7],[x,TOP,-1.7])}}})
  for(let x=EAST+.6;x<RUN;x+=.55){const y=(x-EAST)/(RUN-EAST)*TOP;pole(k,[x,y-.01,-1.1],[x,y-.01,1.1],.045,timber.map(v=>v*(.7+next()*.4)),6)}

  k.zone('deep')
  // Posts along the walls, lintels, and the roof: logs side by side, mats, earth. Towards the front the logs are still being laid.
  for(let c=-10;c<=10;c+=PITCH)for(const s of [-1,1]){const z=c+s*(HALF-.1);for(let x=-.3;x>WEST;x-=1.75)k.use('pine',timber.map(v=>v*(.75+next()*.3)),()=>k.box(x-.1,x+.1,0,WALL-.16,z-.09,z+.09,{cut:.8}));k.use('pine',timber,()=>k.box(WEST,0,WALL-.16,WALL,z-.1,z+.1,{cut:.9}))}
  for(let x=-7.1;x>WEST;x-=.31)pole(k,[x,WALL+.14,-SIDE],[x,WALL+.14,SIDE],.145,timber.map(v=>v*(.7+next()*.45)),7)
  for(const x of [-.5,-1.9,-3.1,-4.1,-4.9,-5.5,-6,-6.4,-6.75])pole(k,[x,WALL+.14,x<-3?-SIDE:-SIDE+next()*3],[x,WALL+.14,x<-3?SIDE:6.5+next()*3],.14,timber.map(v=>v*(.8+next()*.4)),7)
  k.use('carpet',[.34,.25,.12],()=>{for(let z=-SIDE;z<SIDE;z+=2.32)for(let x=-8.3;x>WEST;x-=3.1){const d=next()*.3;k.box(max(WEST,x-3.15),x+d,WALL+.28,WALL+.31+next()*.02,z,z+2.28,{cut:1.2})}})
  k.use('plaster',earth.map(v=>v*.88),()=>{k.sheet(34,26,(u,v)=>[-11+(WEST+11)*(1-u)+.4*sin(v*17)*(u>.96?1:0),WALL+.3+.85*Math.min(1,(1-u)*5)+.1*sin(u*23+v*11),SIDE-2*SIDE*v])})

  // Three rows look out to the east. A gap is left in the middle, where the work still goes on.
  k.zone('pit');const spot=[];for(let r=0;r<3;r++)for(let z=-11;z<11.1;z+=.82)if(abs(z)>1)spot.push([2.95-r*.82,z+(next()-.5)*.05,r])
  for(const [x,z,r] of spot){const near=r===0&&abs(z)<3.7;k.at({x,z,turn:(next()-.5)*5},()=>warrior(k,{robe:pick(robes),under:pick(others),armour:r>0&&next()<.5,arms:r===0||next()<.5?'bow':'spear',fine:near?1:r===0?.4:abs(z)<5?.25:.1,seed:next()*9,tall:.99+next()*.07}))}
  // Files in the corridors
  k.zone('deep')
  for(let c=-10;c<=10;c+=PITCH)for(const z of c?[-1.05,-.35,.35,1.05]:[-1.12,1.12])for(let i=0;i<(c?6:5);i++){
    const x=-.55-i*1.05,own=c===0&&i<4,bare=c===0&&z>0&&i>1;if(c===0&&z<0&&i===1)continue
    k.at({x,z:c+z,turn:(next()-.5)*6},()=>warrior(k,{robe:pick(robes),under:pick(others),arms:c===0&&i>1?'none':'spear',fine:own?1:abs(c)<=5&&i<2?.2:.05,seed:next()*9,bare,tall:.99+next()*.07}))}
  // An officer, and the chariot with its four horses under the roof
  k.at({x:-1.6,z:-1.05,turn:-8},()=>warrior(k,{robe:'#7d5190',under:'#3f8f62',arms:'none',rank:1,fine:1,seed:4.4,tall:1.06}))
  for(const [z,c] of [[-1.08,'#5e3324'],[-.37,'#74422c'],[.37,'#6a3a28'],[1.08,'#55301f']])k.at({x:-8.3+(abs(z)<.5?.12:0),z},()=>horse(k,c));k.at({x:-10.9},()=>chariot(k))
  for(const [x,z,a] of [[-10.9,0,0],[-11.1,-.45,1],[-11.1,.45,1]])k.at({x,z,y:.77},()=>warrior(k,{robe:pick(robes),under:pick(others),arms:a?'spear':'none',fine:.2,seed:z*5+2}))
  for(let r=0;r<4;r++)for(const z of [-1.05,-.35,.35,1.05])k.at({x:-13.4-r*1.1,z},()=>warrior(k,{robe:pick(robes),under:pick(others),fine:.05,seed:next()*9}))

  // Painters with their pots, lamps of bronze on the walls
  const person=(x,z,turn,ink,y=0,more={})=>k.at({x,z,y,turn},()=>warrior(k,{robe:ink,under:'#cdbf9f',armour:false,arms:'none',fine:.7,seed:next()*9,tall:.94,...more}))
  person(-3.05,.28,-100,'#8a7c5c');person(-4.7,.1,-80,'#6f7a72')
  for(const [x,z,c] of [[-2.7,.62,'#3f8f62'],[-2.95,.72,'#a5392b'],[-3.2,.7,'#7d5190'],[-3.42,.62,'#e6dcc6']]){k.use('terra',clay('#7d6a55'),()=>k.lathe(x,z,[[.05,0],[.085,.05],[.08,.09],[.07,.09]],12));k.use('lino',hex(c),()=>k.lathe(x,z,[[.072,.075],[0,.075]],12))}
  for(const [x,z,s] of [[-5.6,-1.5,1],[-5.6,1.5,-1],[-12,1.5,-1],[-16,-1.5,1]]){k.use('brass',bronze,()=>{k.box(x-.02,x+.02,1.75,1.79,z,z+s*.18);k.lathe(x,z+s*.18,[[.02,1.78],[.07,1.8],[.075,1.84],[.05,1.83],[0,1.82]],12)});k.ghost(()=>k.use('glow',[4,2.3,.8],()=>k.lathe(x,z+s*.18,[[.008,1.83],[.016,1.86],[0,1.93]],7)));k.lamp(x,1.95,z+s*.24,[2.5,1.55,.75],{size:.1,reach:6})}

  // Above: the trodden ground, piles of logs and mats, workers, and the emperor's mound beyond
  k.zone('top')
  k.use('plaster',clay('#b39868'),()=>{const o={cut:1.4,skip:'yxXzZ'};k.box(EAST,34,TOP-.1,TOP,1.7,26,o);k.box(EAST,34,TOP-.1,TOP,-26,-1.7,o);k.box(RUN,34,TOP-.1,TOP,-1.7,1.7,o);k.box(WEST-14,EAST,TOP-.1,TOP,SIDE,26,o);k.box(WEST-14,EAST,TOP-.1,TOP,-26,-SIDE,o);k.box(WEST-14,WEST,TOP-.1,TOP,-SIDE,SIDE,o)})
  // Heaps of the earth that came out of the pit and will cover the roof
  for(const [x,z,w,d,h] of [[19,8,3.4,2.2,1.9],[22,-7,4,2.6,2.3],[15,14.5,4.2,2.4,2.1],[2,16.5,5,2.1,2],[-9,17.5,6,2.4,2.3],[-1,-16.5,5.4,2.4,2.2],[-13,-17,5,2.2,2],[13,-14,4.4,2.6,2.3]]){const a=next()*6;k.use('plaster',clay('#a5814f',.8+next()*.25),()=>k.sheet(20,8,(u,v)=>{const t=u*2*PI,q=1-v;return [x+w*q*cos(t)*(1+.1*sin(t*3+a)),TOP-.05+h*(1-q*q)*(.9+.12*sin(t*2+a+v*3)),z-d*q*sin(t)*(1+.12*sin(t*2+a))]}))}
  for(let j=0;j<4;j++)for(let i=0;i<7-j;i++)k.at({x:9,y:TOP+.15+j*.26,z:7.2+i*.31+j*.155},()=>pole(k,[-2.3,0,0],[2.3,0,0],.145,timber.map(v=>v*(.75+next()*.4)),8))
  for(let i=0;i<7;i++)k.use('carpet',[.36,.27,.13],()=>k.at({x:8.4+(i%4)*.34,y:TOP+.16+(i>3?.28:0),z:-5.4+(i>3?.02:0)+(i>3?0:0)},()=>k.pipe([[i>3?.17:0,0,-.9],[i>3?.17:0,0,.9]],.15,10)))
  const up=(x,z,turn,ink)=>person(x,z,turn,ink,TOP,{fine:.45});up(7.4,5.4,200,'#8a7c5c');up(10.9,5.2,160,'#7b6a58');up(-12,13.2,30,'#6f7a72');up(-10.7,13.4,190,'#8f8467');up(12.5,-5.6,120,'#77705c')
  // A figure waits to be taken down, wrapped in ropes on a sledge
  k.at({x:16.2,y:TOP,z:-.9},()=>{for(const s of [-1,1])k.use('pine',timber,()=>k.box(-.8,.8,0,.1,s*.3-.05,s*.3+.05));boards(k,[-.7,.7,-.4,.4],.1,.14,.2,'z',next,timber);k.at({y:.14,turn:180},()=>warrior(k,{robe:'#a3907a',under:'#a3907a',bare:true,arms:'none',fine:1,seed:2.7}));k.use('rope',()=>{for(const y of [.75,1.25])k.pipe(Array.from({length:13},(_,i)=>{const a=i/12*2*PI;return [.25*cos(a),.14+y,.33*sin(a)]}),.014,5,{caps:false})})})
  k.zone('far')
  plain(k,TOP-.16,(u,v)=>['#a89262','#9c8d60','#8f8a5c','#a39a6c'][(u*48+v*31|0)%4],{from:24})
  const mound=a=>{const d=abs(a-PI);return d<.115?78*Math.min(1,(.115-d)/.085):0}
  ridge(k,1500,a=>24+mound(a)+(sin(a)>0?(150*Math.pow(sin(a),.7)*(.75+.25*sin(a*9)+.12*sin(a*23))):0),TOP-26,[.5,.52,.5],[.42,.47,.52])
  const done=k.done();done.sky={sun,zenith:'#5b8fc2',horizon:'#dcdccb',glow:'#ffe6b8',cloud:.35};done.start={at:[5.45,TOP,5.4],to:[-4,.9,1.6]};return done
}
