import {brass,dark,home,iron,linen,pale,PI,wood} from '../../../everyday/models/parts.js'

// Roman instruments, the plague doctor, a pharmacy, the theatre of Padua, amputation instruments and Laennec's stethoscope.
const bronze=['#a9803f','metal'],steel=['#b9bfc4','metal'],ebony=['#211a17','enamel']
const {cos,sin}=Math

/** Instruments like those found in Pompeii and Rimini, eight times their size. */
export const tools=()=>({...home([14,40,1.06],h=>h.at([0,0,0],[],()=>{
  const {box,bar,ball,turned,tube,loft,pad,at,ring,pot}=h
  pad([0,.008,0],[.52,.016,.3],wood,[],.006);pad([0,.0185,0],[.48,.006,.26],['#6e2f22','leather'],[],.002)
  const y=.027,lay=(x,turn,draw,z=0)=>at([x,y,z],[0,PI/2+turn,0],draw)
  // Scalpels: a blade of iron in a handle of bronze that ends in a leaf for parting tissue
  for(const [x,s] of [[-.205,1],[-.17,.85]])lay(x,0,()=>at([0,0,0],[],()=>{
    box([0,0,0],[.045,.007,.008],bronze);for(const q of [-.02,-.014,.014,.02])box([q,0,0],[.002,.0095,.0105],bronze)
    loft([[-.022,.002],[-.03,.0022],[-.05,.0075],[-.062,.0068],[-.078,.0008]].map(([p,w],i)=>[[p,-.0012,-w],[p,-.0012,w],[p,.0016-(i===4?.0016:0),w*.5],[p,.0016-(i===4?.0016:0),-w*.5]]),bronze)
    loft([[.022,-.003,.003],[.04,-.006,.0055],[.06,-.0075,.0075],[.074,-.0005,.008]].map(([p,a,b])=>[[p,-.0011,a],[p,.0011,a],[p,.0004,b],[p,-.0004,b]]),['#6f7478','iron'])
  },s),-.03)
  // Forceps with a ring to slide
  lay(-.13,0,()=>{for(const s of [-1,1])tube([[-.07,0,0],[-.03,0,.006*s],[.03,0,.007*s],[.064,0,.003*s],[.072,0,.0008*s]],[[.0035,.002],[.0035,.002],[.004,.0018],[.003,.0016],[.0028,.0012]],bronze,{n:8});ball([-.074,0,0],.0052,bronze,{n:12});at([.008,0,0],[],()=>ring([0,0,0],.0082,.0012,bronze,[0,PI/2,0],18))})
  // Uvula forceps: two crossed arms with toothed cups
  lay(-.082,0,()=>{for(const s of [-1,1]){tube([[-.085,0,.022*s],[-.045,0,.012*s],[0,.001*s,0],[.035,0,-.007*s],[.058,0,-.009*s]],[.0026,.0026,.0032,.003,.0045],bronze,{n:9});ball([.064,0,-.0075*s],[.012,.005,.006],bronze,{n:12});for(let i=0;i<4;i++)box([.057+i*.0045,0,-.0025*s],[.0018,.005,.003],bronze);ball([-.087,0,.0225*s],.0042,bronze,{n:10})}ball([0,0,0],.0045,bronze,{n:12})})
  // Probes: an olive at one end, a spatula or a spoon at the other
  const probe=(x,spoon,l=.085)=>lay(x,0,()=>{bar([-l,0,0],[l*.55,0,0],.0015,bronze,.0019,9);ball([-l,0,0],[.008,.0032,.0032],bronze,{n:12});for(const q of [.5,.53,.56])ring([l*q,0,0],.0018,.0009,bronze,[0,PI/2,0],12)
    if(spoon)ball([l*.78,.0005,0],[.016,.0025,.0055],bronze,{n:14}),ball([l*.78,.0022,0],[.0135,.002,.0042],['#6d5027','metal'],{n:14});else loft([[.56,.0022],[.68,.006],[.95,.0052],[1,.002]].map(([p,w])=>[[l*p,-.0008,-w],[l*p,-.0008,w],[l*p,.0008,w],[l*p,.0008,-w]]),bronze)})
  probe(-.046,false);probe(-.027,true);probe(-.01,false,.07)
  // Hooks, one sharp and one blunt
  for(const [x,r] of [[.012,.0009],[.03,.0022]])lay(x,0,()=>{bar([-.07,0,0],[-.01,0,0],.0026,bronze,.002,8);for(let i=0;i<5;i++)ring([-.06+i*.011,0,0],.0026,.0011,bronze,[0,PI/2,0],12);tube([[-.01,0,0],[.05,0,0],[.064,0,.002],[.069,0,.009],[.062,0,.014]],[.002,.0017,.0017,.0015,r],bronze,{n:8})})
  // A lever for broken bones, and a cautery of iron
  lay(.052,0,()=>{bar([-.05,0,0],[.05,0,0],.0036,['#77787a','iron'],.0036,8);for(const s of [-1,1])loft([[.048,.0036,0],[.066,.0062,.001],[.084,.0064,.006]].map(([p,w,up])=>[[p*s,up-.0014,-w],[p*s,up-.0014,w],[p*s,up+.0014,w],[p*s,up+.0014,-w]]),['#77787a','iron'])})
  lay(.078,0,()=>{bar([-.088,0,0],[.05,0,0],.0028,['#55524f','iron'],.0034,8);box([.061,0,0],[.022,.006,.018],['#4c4744','iron']);ball([-.09,0,0],.0046,['#55524f','iron'],{n:10})})
  // The case for probes, its lid off
  at([.115,y+.007,.01],[0,PI/2,0],()=>{turned([[-.075,.0001],[-.075,.0092],[.05,.0092],[.05,.0078],[-.02,.0076],[-.02,.0001]],bronze,{n:24});for(const q of [-.072,-.03,.046])ring([q,0,0],.0093,.0008,bronze,[0,PI/2,0],24);for(const [a,b] of [[.003,.002],[-.003,-.002],[0,.0035]])bar([-.01,a,b],[.075,a,b*1.2],.0014,bronze,.0014,7)})
  at([.14,y+.007,.055],[0,PI/2+.5,0],()=>turned([[0,.0001],[0,.0098],[.032,.0098],[.032,.0085],[.004,.0085],[.004,0]],bronze,{n:24}))
  // Two cupping glasses of bronze
  for(const [x,z,s] of [[.195,-.055,1],[.2,.05,.72]])at([x,y-.004,z],[],()=>{pot([0,0,0],[[0,.024],[.004,.0275],[.01,.026],[.035,.038],[.058,.036],[.076,.02],[.082,.006],[.084,.0001]],bronze,32);ring([0,.088,0],.0055,.0013,bronze,[0,0,0],18)},s)
},8)),felt:'#3d4a44'})

/** The dress described by Charles de Lorme and drawn by Fürst. */
export const beak=()=>({...home([33,10,1.06],({person,at,ball,tube,ring,turned,bar,pad,loft})=>{
  person([0,0,0],0,{coat:['#2b2522','leather'],skirt:.16,legs:'#241f1d',barefoot:false,gloves:'#3a2c20',hold:'rest',skin:'#2d2521',hair:'#241d1a',extra:()=>{
    // The hood covers head and shoulders, the beak carries herbs, the eyes are of glass
    at([.012,1.62,0],[],()=>{const c=['#4b3728','leather'],seam=['#211813','leather']
      ball([-.008,.02,0],[.118,.138,.106],c,{n:30});tube([[-.01,-.07,0],[-.015,-.16,0],[-.02,-.23,0]],[[.085,.08],[.118,.15],[.2,.245]],c,{n:30,steps:6,relief:(u,w)=>.004*sin(w*9)})
      tube([[.06,.005,0],[.13,0,0],[.21,-.022,0],[.28,-.062,0],[.325,-.108,0]],[[.05,.056],[.044,.046],[.032,.032],[.019,.018],[.004,.004]],['#5b4331','leather'],{n:22,steps:6})
      for(const s of [-1,1]){at([.088,.045,.046*s],[0,-.55*s,0],()=>{ring([0,0,0],.026,.0055,brass,[0,PI/2,0],24);turned([[.0,.025],[.006,.018],[.009,.0001]],['#5d7477','glass'],{n:22})});ball([.2,-.006,.026*s],[.008,.004,.003],['#120d0a','shade'],{n:8})
        for(let i=0;i<9;i++){const q=i/8,x=.1+q*.17,r=.05-q*.03;ball([x,-.002-q*q*.05,(r-.002)*s],.0026,brass,{n:6})}}
      bar([-.09,.03,-.075],[-.09,.03,.075],.006,seam);ring([0,.03,0],.111,.005,seam,[PI/2,0,0],36)
      // The hat of a doctor, with a wide brim
      turned([[0,.205],[.006,.208],[.012,.2],[.014,.112],[.1,.1],[.112,.092],[.116,.0001]],['#1d1a1a','cloth'],{centre:[-.018,.086,0],turn:[0,0,PI/2+.06],n:44});ring([-.02,.108,0],.112,.006,['#4a4038','cloth'],[PI/2,.06,0],36)
    })
    // Buttons, a belt with bags of herbs
    for(let i=0;i<9;i++)ball([.155+(i>4?(i-4)*.01:0),1.34-i*.11,0],[.005,.011,.011],brass,{n:10})
  }})
  // The stick, to point and to touch no one
  bar([.37,0,.24],[.29,1.42,.235],.0115,pale,.014,12);ball([.29,1.43,.235],.021,brass,{n:16})
})})

/** A pharmacy of about 1600: a wall of jars, drawers, a counter with scales and mortar. */
export const pharmacy=()=>home([24,17,1.02],h=>{
  const {box,bar,ball,pot,wall,planks,person,ring,pad,at,turned,tube,roll,hanging,sack,basket}=h
  planks(-2,2,-1.35,1.35,0,.22,[wood,['#6d4b30','wood'],['#845c3b','wood']])
  wall([-2,-1.35],[2,-1.35],2.75,.12,['#d9cdb1','paint']);wall([-2,1.35],[-2,-1.35],2.75,.12,['#d3c6a8','paint'],[[.75,1.75,1.05,2.2]])
  for(const z of [-.4,0,.4])box([-2,1.62,z],[.03,1.15,.025],dark);for(const y of [1.35,1.65,1.95])box([-2,y,0],[.03,.02,1],dark);box([-2,1.62,0],[.008,1.1,.96],['#cfe0dc','lens']);box([-1.97,1.03,0],[.24,.05,1.12],dark)
  // Shelves over a chest of drawers
  box([0,.45,-1.08],[3.5,.9,.4],wood);box([0,.92,-1.06],[3.58,.05,.48],dark)
  for(let i=0;i<9;i++)for(let j=0;j<3;j++){const x=-1.53+i*.3825,y=.2+j*.27;box([x,y,-.872],[.345,.235,.02],['#8a5f3d','wood']);ball([x,y-.02,-.85],.016,brass,{n:10});box([x,y+.065,-.859],[.17,.05,.004],linen)}
  for(const x of [-1.76,-.59,.59,1.76])box([x,1.72,-1.17],[.05,1.6,.26],dark);for(const y of [1.38,1.82,2.22])box([0,y,-1.17],[3.5,.035,.27],dark);box([0,2.56,-1.15],[3.7,.1,.34],dark);for(let i=0;i<24;i++)box([-1.78+i*.155,2.48,-1],[.07,.06,.03],brass)
  // Albarelli, waisted so that a hand can take one from the row, with blue leaves and a band for the name
  const blue=['#2f5597','enamel'],gold=['#cf9a35','enamel'],white=['#ece6d6','enamel'],green=['#4b8060','enamel']
  const albarello=(x,y,z,s,c)=>at([x,y,z],[0,roll()*.3-.15,0],()=>{pot([0,0,0],[[0,.045],[.012,.058],[.03,.062],[.06,.052],[.12,.0475],[.18,.052],[.21,.062],[.222,.058],[.236,.044],[.25,.044],[.258,.05],[.262,.048]],white,26);for(const q of [.032,.208])pot([0,q-.005,0],[[0,.0615],[.005,.0632],[.01,.0615]],c,26);for(const q of [.07,.17])for(let i=0;i<10;i++){const a=i*PI/5;ball([.0515*cos(a),q,.0515*sin(a)],[.006,.011,.006],i%2?c:gold,{n:6})}box([0,.12,.0475],[.06,.032,.006],['#f6f0dc','enamel']);for(let i=0;i<5;i++)box([-.02+i*.01,.12,.0512],[.005,.014,.001],['#3a2a1c','paint']);pot([0,.25,0],[[0,.05],[.01,.052],[.016,.045],[.024,.02],[.024,0]],['#d9c9a4','cloth'],18)},s)
  for(const [k,y] of [[0,1.4],[1,1.84]])for(let g=0;g<3;g++)for(let i=0;i<6;i++)albarello(-1.17+g*1.175-.43+i*.172,y,-1.15,1.25-(k*.1),[blue,green,blue,gold][(i+g+k)%4])
  for(let i=0;i<13;i++){const x=-1.6+i*.265;i%3?pot([x,2.24,-1.14],[[0,.05],[.02,.07],[.1,.07],[.13,.03],[.18,.022],[.19,.03],[.19,.0001]],[['#7fa08f','lens'],['#8a5a2f','lens']][i%2],18):box([x,2.31,-1.14],[.17,.14,.14],['#a8814f','wood'])}
  // What hangs from the ceiling beam: herbs and the crocodile without which no pharmacy of that time did
  bar([-1.95,2.66,-.35],[1.9,2.66,-.35],.045,dark);for(const [x,c] of [[-1.55,'#6e7f3f'],[-1.3,'#8a7a3a'],[1.25,'#77603f'],[1.5,'#5f7a44']])hanging([x,2.6,-.35],[c,'cloth'],9)
  at([-.1,2.27,-.35],[0,0,-.05],()=>{const c=['#5b6340','leather'];tube([[-.8,.1,.02],[-.5,.05,-.01],[-.2,0,0],[.2,0,0],[.42,.02,0],[.6,.02,0],[.82,.0,0]],[[.006,.01],[.03,.03],[.085,.1],[.08,.095],[.05,.06],[.05,.055],[.02,.025]],c,{n:18,steps:6,relief:(u,w)=>.006*Math.max(0,sin(u*90))*Math.max(0,sin(w))});for(const [x,s] of [[-.18,-1],[-.18,1],[.24,-1],[.24,1]])tube([[x,-.03,.07*s],[x-.05,-.08,.14*s],[x+.02,-.11,.18*s]],[.025,.018,.02],c,{n:8});for(const s of [-1,1])ball([.5,.055,.03*s],.014,['#2c2a1a','enamel'],{n:8});for(const x of [-.3,.3])bar([x,.07,0],[x,.39,0],.004,iron)})
  // The counter
  box([.15,.45,.3],[2.5,.86,.5],wood);box([.15,.9,.3],[2.66,.05,.62],dark);for(let i=0;i<5;i++)box([-.85+i*.5,.45,.556],[.42,.66,.02],['#8a5f3d','wood'])
  const top=.925;pot([-.85,top,.3],[[0,.09],[.03,.1],[.05,.07],[.09,.075],[.19,.13],[.25,.14],[.255,.125],[.2,.105],[.11,.05],[.1,0]],brass,28);bar([-.87,top+.13,.3],[-.72,top+.44,.24],.016,brass,.022,12);ball([-.72,top+.45,.24],.03,brass,{n:12})
  at([.2,top,.3],[],()=>{box([0,.015,0],[.3,.03,.16],wood);bar([0,.03,0],[0,.42,0],.01,brass);bar([-.19,.415,0],[.19,.415,0],.0065,brass);ball([0,.43,0],.016,brass,{n:12});for(const s of [-1,1]){for(const a of [0,2.1,4.2])bar([.185*s,.41,0],[.185*s+.055*cos(a),.16,.055*sin(a)],.0015,brass,.0015,5);pot([.185*s,.15,0],[[0,.02],[.006,.05],[.016,.065],[.018,.062],[.006,.0001]],brass,24)}ball([.185,.168,0],[.03,.014,.03],['#b8572f','fur'],{n:10});box([-.185,.172,0],[.02,.028,.02],brass)})
  for(let i=0;i<4;i++)pad([.78+(i%2)*.012,top+.02+i*.04,.3],[.3-i*.02,.038,.21],[['#6b2c22','leather'],['#a68a5c','leather'],['#3c4b3a','leather'],['#7f5a34','leather']][i],[0,i*.14-.2,0],.006)
  albarello(1.12,top,.34,1.25,blue);sack([1.68,0,.35],.85);basket([-1.55,0,.55],.19,.24,undefined,['#6e7f3f','cloth'])
  const e={hair:'#6b6257',barefoot:false,legs:'#3a342f'}
  person([-.45,0,-.25],-PI/2,{...e,coat:['#3b2f3d','cloth'],skirt:.3,hold:'give',collar:'#efe9db',capOf:['#241f25','cloth']})
  person([.75,0,1],PI*.62,{...e,hair:'#4a3020',coat:['#7a3a2c','cloth'],skirt:.14,bonnet:linen,hold:'give'})
})

/** The anatomical theatre of Padua, 1595, cut open at the front: an oval funnel of six galleries. */
export const theatre=()=>home([0,38,1.03],h=>{
  const {box,bar,ball,loft,person,pad,tube,at}=h,walnut=['#8a5c38','wood'],rail=['#6b4427','wood'],floor=['#a77a4e','wood']
  // Opening 2.97 m across at the bottom and 7.56 m at the top; each gallery stands 0.9 m above the last
  const gap=.62,from=PI/2+gap,all=2*PI-2*gap,P=(a,rx,rz,y)=>[rx*cos(a),y,rz*sin(a)],tier=i=>{const r=1.485+i*(3.78-1.485)/5;return [r*1.16,r*.9,.95+i*.92]}
  box([0,-.05,0],[3.2,.1,2.5],floor);box([0,.02,0],[1.1,.06,2.05],dark,[0,PI/2,0])
  // The table, lifted into the light from the room below
  for(const [x,z] of [[-.85,-.28],[.85,-.28],[-.85,.28],[.85,.28]])bar([x,0,z],[x,.86,z],.04,walnut);box([0,.88,0],[2,.06,.7],walnut);pad([0,.94,0],[1.9,.05,.64],linen,[],.02)
  tube([[-.8,1,0],[-.55,1.03,0],[-.2,1.07,0],[.2,1.05,0],[.6,1.03,0],[.85,1.02,0]],[[.05,.09],[.1,.2],[.13,.23],[.11,.2],[.08,.15],[.06,.11]],linen,{n:20,steps:6,relief:(u,w)=>.008*sin(w*7+u*12)})
  for(let i=0;i<6;i++){
    const [rx,rz,y]=tier(i),n=30+i*9,[ox,oz]=i<5?tier(i+1):[rx+.55,rz+.55],flat=(r0x,r0z,r1x,r1z,y0,y1,c,k=n)=>{for(let j=0;j<k;j++){const a=from+all*j/k,b=from+all*(j+1)/k+.001;loft([[P(a,r0x,r0z,y0),P(a,r1x,r1z,y0),P(b,r1x,r1z,y0),P(b,r0x,r0z,y0)],[P(a,r0x,r0z,y1),P(a,r1x,r1z,y1),P(b,r1x,r1z,y1),P(b,r0x,r0z,y1)]],c)}}
    flat(rx-.02,rz-.02,ox+.06,oz+.06,y-.05,y,floor);flat(rx-.07,rz-.07,rx+.05,rz+.05,y+.84,y+.9,rail);flat(rx-.04,rz-.04,rx+.02,rz+.02,y-.12,y+.06,rail)
    flat(rx-.005,rz-.005,rx+.015,rz+.015,i?y-.92:0,y-.12,walnut)
    // Flat balusters cut with a saw
    const many=Math.round(all*(rx+rz)/2/.19);for(let j=0;j<=many;j++){const a=from+all*j/many,p=P(a,rx-.01,rz-.01,y),turn=-Math.atan2(rz*cos(a),-rx*sin(a));at(p,[0,turn,0],()=>{for(const [q,w,t] of [[.14,.1,.16],[.3,.055,.16],[.45,.11,.14],[.6,.055,.16],[.76,.1,.16]])box([0,q,0],[w,t,.025],walnut)})}
    // Listeners stood; there were no seats
    const roll=h.roll,k=i%2?2:1+i/2;for(let j=0;j<k;j++){const a=from+all*(j+.5+(roll()-.5)*.5)/k,turn=Math.atan2(rz*sin(a),-rx*cos(a));person(P(a,rx+.26,rz+.26,y),turn,{hold:'rest',barefoot:false,legs:'#2c2a2a',hair:['#3a2619','#6b4a2c','#1f1815'][j%3],coat:[['#2f2b30','cloth'],['#5a2f2a','cloth'],['#3a4438','cloth'],['#46392f','cloth']][(i*3+j)%4],skirt:.3,collar:'#efe9db',...(i+j)%3?{}:{capOf:['#1f1c20','cloth']}})}
  }
  // Posts carry the galleries from outside
  for(let j=0;j<13;j++){const a=from+all*j/12,[rx,rz,y]=tier(5),p=P(a,rx+.3,rz+.3,0);box([p[0],y/2-.03,p[2]],[.14,y-.06,.14],rail,[0,-a,0]);for(const i of [1,3]){const [qx,qz,h1]=tier(i),q=P(a,qx+.3,qz+.3,h1-.12);bar([p[0],h1-.12,p[2]],q,.045,rail,.045,6)}}
  person([0,0,-.72],-PI/2,{hold:'give',barefoot:false,legs:'#231f20',coat:['#7a1f22','cloth'],skirt:.1,collar:'#efe9db',hair:'#8d8478',capOf:['#3a1416','cloth']});person([-1.2,0,.1],0,{hold:'work',barefoot:false,legs:'#3a342f',coat:['#4d4436','cloth'],skirt:.5,hair:'#3a2619'})
  for(const [x,z] of [[-.95,-.42],[.95,-.42]]){bar([x,0,z],[x,1.3,z],.02,iron);bar([x,1.3,z],[x,1.5,z],.022,['#f0e6c8','enamel']);ball([x,1.55,z],[.016,.035,.016],['#ffc046','shade'],{n:8})}
})

/** A surgeon's case of about 1840, five times its size. */
export const saws=()=>({...home([10,42,1.04],h=>h.at([0,0,0],[],()=>{
  const {box,bar,ball,turned,tube,loft,pad,at,ring}=h,mahogany=['#5d2c1a','wood'],velvet=['#3b1430','cloth']
  // Case and lid, both lined
  box([0,.006,0],[.46,.012,.2],mahogany);for(const s of [-1,1]){box([0,.03,.096*s],[.46,.05,.008],mahogany);box([.226*s,.03,0],[.008,.05,.2],mahogany)}box([0,.026,0],[.442,.028,.182],velvet)
  at([0,.056,-.1],[-.24,0,0],()=>{box([0,.1,-.006],[.46,.2,.01],mahogany);for(const s of [-1,1]){box([.226*s,.1,.008],[.008,.2,.026],mahogany);box([0,.1+.096*s,.008],[.46,.008,.026],mahogany)}box([0,.1,.001],[.442,.184,.008],velvet);box([0,.1,.006],[.07,.03,.002],brass)})
  for(const x of [-.19,.19])box([x,.052,.101],[.03,.018,.004],brass);for(const x of [-.22,.22])for(const z of [-.094,.094])box([x,.055,z],[.026,.003,.016],brass)
  const y=.047,lay=(x,z,draw,turn=0)=>at([x,y,z],[0,turn,0],draw),grip=(l,c=ebony)=>{turned([[-l,.0001],[-l,.008],[-l*.9,.0105],[-l*.5,.0085],[-l*.15,.0098],[0,.0075],[0,.0001]],c,{n:10});for(let i=0;i<7;i++)box([-l*(.25+i*.09),0,0],[.0012,.018,.018],['#3b322d','enamel'],[PI/4,0,0])}
  // The saw with its stiff back
  lay(-.045,-.055,()=>{at([-.045,0,.012],[],()=>{tube([[.01,0,-.028],[-.03,0,-.036],[-.058,0,-.008],[-.05,0,.026],[-.02,0,.03],[.002,0,.012]],[[.008,.007],[.0075,.007],[.008,.008],[.009,.008],[.0075,.007],[.007,.007]],ebony,{n:12,steps:6})});loft([[-.045,-.02,.02],[.19,-.02,.012],[.2,-.014,.006]].map(([x,a,b])=>[[x,-.0008,a],[x,.0008,a],[x,.0008,b],[x,-.0008,b]]),steel);box([.075,0,-.02],[.24,.006,.006],steel);for(let i=0;i<60;i++){const x=-.04+i*.0039;loft([[[x,-.0007,.02-(x+.045)*.034],[x+.0038,-.0007,.02-(x+.045)*.034],[x+.0019,-.0007,.0245-(x+.045)*.034]],[[x,.0007,.02-(x+.045)*.034],[x+.0038,.0007,.02-(x+.045)*.034],[x+.0019,.0007,.0245-(x+.045)*.034]]],steel)}})
  // Knives, long enough to go round a limb
  for(const [z,l,w] of [[-.008,.17,.0085],[.018,.14,.0075],[.04,.1,.006]])lay(-.1,z,()=>{grip(.11);loft([[0,-.004,.004],[l*.1,-w*.8,w*.7],[l*.7,-w*.8,w],[l*.92,-w*.7,w*.35],[l,-w*.55,-w*.45]].map(([x,a,b])=>[[x,-.0011,a],[x,.0011,a],[x,.0002,b],[x,-.0002,b]]),steel);turned([[-.004,.0082],[.003,.0075]],steel,{n:18})})
  // Hooks and needles for the vessels
  for(const [z,x] of [[.058,-.02],[.07,.04]])lay(x,z,()=>{at([-.03,0,0],[],()=>grip(.06),.7);tube([[-.03,0,0],[.035,0,0],[.05,0,.002],[.053,0,.009],[.046,0,.012]],[.0018,.0015,.0014,.0011,.0005],steel,{n:8})})
  // Petit's tourniquet: a screw that draws a band tight
  lay(.158,.035,()=>{for(const q of [-.006,.016])box([0,q,0],[.056,.004,.034],brass);bar([0,-.004,0],[0,.034,0],.004,brass);pad([0,.038,0],[.034,.005,.011],brass,[],.002);for(const s of [-1,1])bar([.02*s,-.006,0],[.02*s,.016,0],.0025,brass);tube([[-.028,-.003,0],[-.045,-.005,.03],[-.01,-.006,.046],[.03,-.006,.04],[.046,-.004,.018],[.028,-.003,0]],[[.0016,.012],[.0016,.012],[.0016,.012],[.0016,.012],[.0016,.012],[.0016,.012]],['#c9b68d','cloth'],{n:10,across:[0,1,0]})})
  // Bone forceps
  lay(.147,-.01,()=>{for(const s of [-1,1]){tube([[.07,0,.016*s],[.02,0,.009*s],[-.012,0,0],[-.03,0,-.004*s]],[.0042,.0042,.005,.0055],steel,{n:10});loft([[-.03,-.007*s,0],[-.046,-.006*s,.001*s],[-.056,-.0015*s,0]].map(([x,a,b])=>[[x,-.003,a],[x,.003,a],[x,.0015,b],[x,-.0015,b]]),steel)}ball([-.012,0,0],[.006,.007,.006],steel,{n:12})})
},5)),felt:'#4a443a'})

/** Laennec's stethoscope whole and taken apart, six times its size. */
export const listening=()=>({...home([24,17,1.03],h=>h.at([0,0,0],[],()=>{
  const {box,turned,at,pad,ring,ball}=h,box_=['#c08a4e','wood'],cut=['#8d5c30','wood'],hole=['#1b110a','shade']
  pad([0,.009,0],[.4,.018,.2],['#3c2417','wood'],[],.006)
  // Whole: 30.8 cm long, in two cradles
  const part=(a,b,screw)=>{turned([[a,.006],[a,.0185],[a+.002,.0195],[b-.002,.0195],[b,.0185],[b,.006]],box_,{n:40});ring([b-.0005,0,0],.006,.0006,cut,[0,PI/2,0],20);if(screw){turned([[b,.0115],[b+.018,.0115],[b+.018,.006]],cut,{n:30});for(let i=0;i<7;i++)ring([b+.002+i*.0024,0,0],.0118,.0007,cut,[0,PI/2,0],28)}}
  for(const x of [-.1,.1])at([x,.018,-.05],[],()=>{box([0,.016,0],[.014,.032,.05],['#3c2417','wood']);at([0,.046,0],[],()=>ring([0,0,0],.0205,.0035,['#3c2417','wood'],[0,PI/2,0],28))})
  at([0,.064,-.05],[],()=>{part(-.154,0);part(0,.118);part(.118,.154);for(const x of [0,.118])ring([x,0,0],.0192,.0007,['#4a2c15','wood'],[0,PI/2,0],36);ball([-.1545,0,0],[.0008,.0058,.0058],hole,{n:14});ball([.1545,0,0],[.0008,.0058,.0058],hole,{n:14})})
  // Apart: two halves and the plug with its brass tube; without the plug the end is a funnel for the lungs
  at([-.1,.0375,.045],[0,.06,0],()=>{part(-.077,.06,true);ball([.0785,0,0],[.0008,.0056,.0056],hole,{n:14})})
  at([.055,.0375,.035],[0,-.12,0],()=>{turned([[-.06,.006],[-.06,.0185],[-.058,.0195],[.056,.0195],[.058,.0185],[.04,.01],[.022,.006]],box_,{n:40});ball([.0215,0,0],[.001,.0062,.0062],hole,{n:14})})
  at([.15,.018,.045],[0,0,PI/2],()=>{turned([[0,.0001],[0,.0175],[.004,.0175],[.02,.0105],[.036,.0062],[.036,.0001]],box_,{n:36});turned([[.03,.004],[.052,.004],[.052,.0001]],brass,{n:20})})
},6)),felt:'#33434a'})
