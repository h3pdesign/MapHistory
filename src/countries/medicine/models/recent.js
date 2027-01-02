import {brass,home,iron,linen,PI} from '../../../everyday/models/parts.js'

// Morton's inhaler, Lister's spray, the penicillin of Fleming and Heatley, the iron lung, a scanner and three pacemakers.
const steel=['#b9bfc4','metal'],chrome=['#dfe4e6','chrome'],clear=['#cfe2e4','lens'],rubber=['#2a2a2b','rubber']
const {cos,sin}=Math

/** The inhaler of 16 October 1846: 18 by 13 by 22 cm with its tubes, here six times its size. */
export const inhaler=()=>({...home([20,13,1.05],h=>h.at([0,0,0],[],()=>{
  const {ball,bar,turned,tube,ring,pad,at,box,pot}=h
  pad([.0,.008,0],[.34,.016,.17],['#3c2417','wood'],[],.005)
  at([-.045,.016,0],[],()=>{
    for(const a of [0,PI/2,PI,PI*1.5])bar([.03*cos(a),0,.03*sin(a)],[.034*cos(a),.018,.034*sin(a)],.004,['#3c2417','wood'],.004,8)
    ring([0,.017,0],.034,.0035,['#3c2417','wood'],[PI/2,0,0],36)
    // Globe of glass with a sponge in the ether
    ball([0,.074,0],.062,clear,{n:44});ball([0,.074,0],.0605,clear,{n:36});ball([.004,.055,0],[.042,.031,.04],['#c79a52','fur'],{n:20});for(let i=0;i<44;i++){const a=i*2.4,e=.2+(i%9)*.14;ball([.004+.041*cos(a)*cos(e),.055+.03*sin(e),.039*sin(a)*cos(e)],.0035+.0015*(i%3),['#8d6430','fur'],{n:6})}
    // The opening on top and the one behind, with its stopper of brass
    at([0,.13,0],[0,0,PI/2],()=>{turned([[0,.019],[.012,.0165],[.016,.0195],[.018,.0185],[.012,.015],[0,.017]],clear,{n:30})});pot([0,.14,0],[[0,.0145],[.012,.0155],[.014,.019],[.019,.019],[.021,.01],[.03,.007],[.034,.009],[.036,.0001]],brass,28)
    // Valves in a tube of brass, then the mouthpiece
    at([.056,.085,0],[0,0,.1],()=>{turned([[0,.02],[.01,.0165],[.016,.017]],clear,{n:30});turned([[.008,.0001],[.008,.018],[.012,.019],[.016,.0165],[.066,.0165],[.07,.019],[.074,.018],[.074,.0001]],brass,{n:32});for(const x of [.03,.052])ring([x,0,0],.0168,.0013,brass,[0,PI/2,0],28)
      at([.041,.016,0],[],()=>{pot([0,0,0],[[0,.0095],[.014,.0095],[.016,.012],[.019,.012],[.021,.0001]],brass,24);ball([0,.024,0],[.006,.004,.006],brass,{n:12})});box([.041,0,.0165],[.02,.014,.004],['#6b3f25','leather'])
      turned([[.074,.014],[.1,.013],[.125,.015],[.142,.02],[.146,.0195],[.126,.0125],[.1,.0108],[.074,.012]],clear,{n:30})})
  })
  // A bottle of ether with its cork
  at([-.132,.016,.05],[],()=>{pot([0,0,0],[[0,.024],[.003,.0265],[.055,.0265],[.066,.02],[.072,.0105],[.086,.0105],[.089,.0135],[.092,.0135],[.092,.008]],clear,30);pot([0,.003,0],[[0,.0245],[.034,.0245],[.034,.0001]],['#dfe3c8','lens'],26);pot([0,.084,0],[[0,.0085],[.018,.0105],[.018,.0001]],['#a67a4a','cloth'],16);box([0,.032,.0262],[.034,.026,.0012],['#eee3c4','paint']);for(const [y,w] of [[.039,.02],[.033,.026],[.027,.018]])box([0,y,.027],[w,.0022,.0006],['#3a2a1c','paint'])})
},6)),felt:'#4b2f2b'})

/** A steam spray of about 1875, four times its size. */
export const spray=()=>({...home([24,13,1.03],h=>h.at([0,0,0],[],()=>{
  const {ball,bar,turned,tube,ring,pad,at,box,pot,roll}=h
  pad([.03,.009,0],[.38,.018,.2],['#4a2a18','wood'],[],.006)
  at([-.07,.018,0],[],()=>{
    for(const a of [.5,2.6,4.7]){bar([.062*cos(a),0,.062*sin(a)],[.05*cos(a),.09,.05*sin(a)],.004,brass,.004,8);ball([.063*cos(a),.004,.063*sin(a)],.007,brass,{n:10})}ring([0,.088,0],.053,.004,brass,[PI/2,0,0],36)
    // Spirit lamp under the boiler
    pot([0,0,0],[[0,.03],[.008,.036],[.024,.034],[.034,.014],[.046,.012],[.048,.0001]],brass,28);ball([0,.06,0],[.0075,.017,.0075],['#7fb2ff','shade'],{n:10});ball([0,.055,0],[.004,.009,.004],['#ffd28a','shade'],{n:8})
    pot([0,.088,0],[[0,.0001],[0,.05],[.006,.058],[.07,.058],[.094,.046],[.108,.022],[.112,.014],[.128,.014],[.13,.018],[.136,.018],[.138,.0001]],brass,40);for(const y of [.01,.066])ring([0,.088+y,0],.0585,.0016,brass,[PI/2,0,0],40)
    // Safety valve with its weight, and a handle of wood
    bar([0,.225,0],[0,.24,0],.005,brass);bar([-.008,.24,0],[.05,.244,0],.0028,brass);ball([.05,.243,0],.0095,brass,{n:16})
    bar([-.052,.13,0],[-.085,.135,0],.0045,brass);turned([[-.07,.0001],[-.07,.009],[-.045,.0125],[-.01,.0095],[0,.007]],['#2a1a12','wood'],{centre:[-.085,.135,0],n:22})
    // Steam tube with a tap; it sucks the acid up from the jar
    tube([[.03,.19,0],[.07,.215,0],[.12,.215,0],[.19,.215,0]],.0045,brass,{n:12});at([.08,.2155,0],[],()=>{pot([0,-.008,0],[[0,.008],[.016,.008],[.018,.0001]],brass,18);box([0,.015,0],[.003,.014,.018],brass)});turned([[0,.006],[.01,.006],[.022,.0022],[.022,.0001]],brass,{centre:[.188,.215,0],n:18})
  })
  at([.1,.018,0],[],()=>{pot([0,0,0],[[0,.034],[.003,.037],[.072,.037],[.084,.03],[.09,.026],[.1,.026],[.102,.029],[.105,.029]],clear,34);pot([0,.003,0],[[0,.0345],[.05,.0345],[.05,.0001]],['#c98a5a','lens'],30);pot([0,.1,0],[[0,.0255],[.01,.0275],[.012,.0001]],['#8d6a42','cloth'],24);tube([[.004,.012,0],[.004,.12,0],[.006,.19,0],[.016,.208,0],[.03,.2125,0]],.0026,['#9a4a36','rubber'],{n:9});box([0,.03,.0372],[.036,.022,.001],linen)})
  // The fine mist
  for(let i=0;i<120;i++){const q=Math.sqrt(roll()),a=roll()*2*PI,r=q*.045*Math.sqrt(roll());ball([.145+q*.1,.233-q*.012+r*cos(a),r*sin(a)],.0007+.0007*roll(),['#e7eef0','pane'],{n:5})}
},4)),felt:'#3a4a4f'})

/** A dish like Fleming's and a vessel of Heatley's, four times their size. The dish is drawn larger beside it. */
export const mould=()=>({...home([10,30,1.03],h=>h.at([0,0,0],[],()=>{
  const {ball,bar,turned,pad,at,box,pot,ring,roll,tube}=h
  // Heatley's vessel: glazed inside, rough outside, with a spout at one side
  const clayey=['#e8e2d2','paint']
  at([-.09,0,-.045],[0,.22,0],()=>{pad([0,.032,0],[.27,.058,.21],clayey,[],.012);pad([0,.0625,0],[.235,.004,.175],['#dcd5c3','paint'],[],.002);at([.13,.043,.05],[0,0,.32],()=>{turned([[0,.021],[.03,.0165],[.036,.0185],[.04,.018],[.036,.013],[.012,.013]],clayey,{n:26});ball([.03,0,0],[.008,.0135,.0135],linen,{n:14})});for(const [y,w] of [[.04,.07],[.03,.05]])box([-.03,y,.1055],[w,.004,.001],['#5a6672','paint'])})
  at([-.1,.066,-.05],[0,-.1,0],()=>{pad([0,.03,0],[.27,.058,.21],clayey,[],.012);at([.13,.041,.05],[0,0,.32],()=>{turned([[0,.021],[.03,.0165],[.036,.0185],[.04,.018],[.036,.013],[.012,.013]],clayey,{n:26});ball([.03,0,0],[.008,.0135,.0135],linen,{n:14})})})
  // The dish, twice as large as it was: the mould, a clear space around it, the colonies farther off
  at([.17,0,.06],[],()=>{pot([0,0,0],[[0,.0001],[0,.088],[.002,.09],[.022,.09],[.022,.0885],[.004,.0885]],clear,48);pot([0,.003,0],[[0,.0875],[.008,.0875],[.008,.0001]],['#c9a765','enamel'],44)
    const y=.0112,m=[-.036,-.036];ball([m[0],y,m[1]],[.032,.0055,.03],['#eef0ea','fur'],{n:26});ball([m[0],y+.0015,m[1]],[.0235,.0062,.022],['#6f8f76','fur'],{n:22});ball([m[0]+.002,y+.004,m[1]],[.011,.0052,.01],['#466b5a','fur'],{n:16});for(let i=0;i<26;i++){const a=i*2.4,r=.012+.018*roll();ball([m[0]+r*cos(a),y+.004,m[1]+r*.93*sin(a)],.0022,['#dfe6da','fur'],{n:6})}
    for(let i=0;i<230;i++){const a=roll()*2*PI,r=.083*Math.sqrt(roll()),x=r*cos(a),z=r*sin(a),d=Math.hypot(x-m[0],z-m[1]);if(d<.048)continue;const near=d<.066,s=near?.0011+roll()*.0007:.002+roll()*.0018;ball([x,y,z],[s,s*.5,s],near?['#d8c48e','enamel']:['#f0d98a','enamel'],{n:8})}})
  // The brown powder that was won from two thousand litres
  at([-.02,0,.12],[],()=>{pot([0,0,0],[[0,.014],[.002,.0155],[.05,.0155],[.057,.009],[.068,.009],[.07,.0105]],clear,24);pot([0,.002,0],[[0,.0138],[.012,.0138],[.016,.006],[.016,.0001]],['#c89a3c','fur'],20);pot([0,.064,0],[[0,.0085],[.016,.0095],[.016,.0001]],['#96623f','rubber'],16);box([0,.03,.0153],[.02,.018,.001],linen)})
},4)),felt:'#39443f'})

/** A tank respirator of about 1950. */
export const lung=()=>home([32,15,1.03],h=>{
  const {box,bar,ball,turned,ring,pad,at,tube,pot}=h,green=['#b9c4b2','enamel'],trim=['#8d9a8a','enamel']
  // Frame on wheels
  for(const z of [-.34,.34]){bar([-1.05,.34,z],[1.0,.34,z],.028,trim);for(const x of [-.95,.9]){bar([x,.12,z],[x,.5,z],.024,trim);at([x,.085,z],[PI/2,0,0],()=>{turned([[-.018,.0001],[-.018,.08],[.018,.08],[.018,.0001]],rubber,{turn:[0,PI/2,0],n:22})});ring([x,.085,z],.066,.02,rubber,[],24);ball([x,.085,z+.02*Math.sign(z)],.03,steel,{n:12})}}
  for(const x of [-.95,.9])bar([x,.34,-.34],[x,.34,.34],.024,trim)
  for(const x of [-.95,.9])for(const z of [-.34,.34]){bar([x,.48,z],[x,.82,z*.95],.024,trim);bar([x,.48,z],[x,.63,0],.02,trim)}
  // The tank: the pump draws air out, the chest widens, the patient breathes in
  const y=1;turned([[-1.0,.0001],[-1.0,.2],[-.985,.33],[-.95,.375],[.86,.375],[.86,.0001]],green,{centre:[0,y,0],n:56});for(const x of [-.9,-.3,.3,.8])ring([x,y,0],.376,.012,trim,[0,PI/2,0],56)
  turned([[.86,.0001],[.86,.405],[.9,.405],[.915,.39],[.92,.0001]],trim,{centre:[0,y,0],n:56});for(let i=0;i<6;i++){const a=i*PI/3+.3;at([.9,y+.37*sin(a),.37*cos(a)],[],()=>{box([.02,0,0],[.07,.05,.05],chrome);ball([.06,0,0],.018,chrome,{n:10})})}
  ring([.925,y,0],.13,.02,rubber,[0,PI/2,0],36);turned([[.92,.16],[.935,.125],[.936,.075]],['#c9b58a','rubber'],{centre:[0,y,0],n:36})
  // Ports for the hands of the nurses, and windows
  const port=(x,a,r,see)=>at([x,y+.372*sin(a),.372*cos(a)],[-a,0,0],()=>at([0,0,0],[0,-PI/2,0],()=>{turned([[0,r],[.03,r],[.034,r*.92],[.034,r*.8],[.006,r*.78]],chrome,{n:30});turned([[.008,r*.8],[.01,.0001]],see?['#27343a','glass']:['#4b4f50','rubber'],{n:26});if(!see)for(let i=0;i<4;i++)ball([.036,r*.95*cos(i*PI/2),r*.95*sin(i*PI/2)],.012,chrome,{n:8})}))
  for(const x of [-.55,.02,.55])port(x,.05,.088,false);for(const x of [-.27,.3])port(x,.72,.085,true);for(const x of [-.6,0,.6])port(x,PI-.7,.085,true)
  at([-.2,y+.375,0],[],()=>{pot([0,0,0],[[0,.03],[.05,.03],[.055,.06],[.1,.06],[.1,.0001]],chrome,28);turned([[0,.048],[.004,.0001]],['#f4f1e6','enamel'],{centre:[0,.075,.058],turn:[0,-PI/2,0],n:24});bar([0,.075,.064],[.022,.1,.064],.0025,['#a22','enamel'])})
  // Bellows and motor below
  at([-.35,.46,0],[],()=>{for(let i=0;i<5;i++)ring([-.02,-.1+i*.03,0],.17,.016,['#3a3029','leather'],[PI/2,0,0],32);pot([-.02,-.11,0],[[0,.17],[.13,.17]],['#4a3d33','leather'],30);box([.5,-.06,0],[.36,.18,.26],trim);turned([[-.1,.075],[.1,.075]],iron,{centre:[.5,.07,0],n:24});bar([.15,-.06,0],[.34,-.06,0],.014,steel)})
  // The patient: only the head lies outside, with a mirror above to see the room
  box([1.2,y-.16,0],[.52,.035,.4],trim);for(const z of [-.17,.17])bar([.95,y-.17,z],[1.44,y-.17,z],.012,chrome);pad([1.17,y-.1,0],[.4,.09,.36],linen,[],.035)
  const skin=['#d2a181','skin'];tube([[.9,y-.01,0],[1,y-.012,0]],.055,skin,{n:18})
  at([1.1,y+.01,0],[0,0,PI/2],()=>{ball([0,0,0],[.088,.118,.074],skin,{n:28});ball([-.022,-.022,0],[.088,.108,.083],['#4a3020','fur'],{n:26});tube([[.088,.022,0],[.104,-.004,0],[.108,-.016,0]],[.008,.011,.013],skin,{n:10});for(const s of [-1,1]){ball([.08,.022,.03*s],[.006,.006,.012],['#8a5a44','skin'],{n:10});ball([.083,.021,.03*s],[.004,.0025,.01],['#3a2619','skin'],{n:8});ball([.0,-.01,.074*s],[.02,.03,.01],skin,{n:12})}ball([.088,-.046,0],[.006,.006,.024],['#b06a5a','skin'],{n:10})})
  for(const z of [-.19,.19])bar([.93,y+.3,z],[1.13,y+.42,z],.009,chrome);at([1.16,y+.42,0],[0,0,-.5],()=>{pad([0,0,0],[.2,.012,.42],chrome,[],.004);box([0,-.008,0],[.185,.003,.4],['#aebfc6','chrome'])})
})

/** A scanner with its table, about 1990 to today. */
export const scanner=()=>home([38,15,1.02],h=>{
  const {box,ball,turned,ring,pad,at,tube,loft}=h,cream=['#e9ebea','enamel'],blue=['#5a8296','enamel'],mid=1.02
  // A ring of superconducting coils in a shell: outline of the front with the round tunnel
  const n=56,outer=a=>{const c=cos(a),s=sin(a),e=2/5;return [1.02*Math.sign(c)*Math.abs(c)**e,.98*Math.sign(s)*Math.abs(s)**e]},shell=(x,k,r)=>Array.from({length:n},(_,i)=>{const [z,y]=outer(i/n*2*PI);return r?[x,mid+r*sin(i/n*2*PI),r*cos(i/n*2*PI)]:[x,mid+y*k,z*k]})
  const skin=(a,b,look)=>{for(let i=0;i<n;i++){const j=(i+1)%n,t=.02,m=[a[i],a[j],b[j],b[i]],u=[0,1,2].map(c=>m[1][c]-m[0][c]),v=[0,1,2].map(c=>m[3][c]-m[0][c]),w=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...w)||1;loft([m,m.map(p=>p.map((c,k)=>c-w[k]/l*t))],look)}}
  const rows=[shell(-.84,1),shell(.72,1),shell(.84,.93),shell(.86,0,.46),shell(.7,0,.345),shell(-.7,0,.345),shell(-.86,0,.46),shell(-.84,1)]
  rows.slice(1).forEach((r,i)=>skin(rows[i],r,i===3?['#c9dbe2','enamel']:i===2||i===5?['#f2f3f2','enamel']:i===4?['#dfe6e8','enamel']:cream))
  ring([.855,mid,0],.475,.014,blue,[0,PI/2,0],56);box([0,.035,0],[1.66,.07,1.6],['#9aa5a8','enamel'])
  for(const s of [-1,1]){box([.868,mid+.18,.74*s],[.012,.2,.16],['#22323a','glass']);for(let i=0;i<3;i++)ball([.872,mid+.0-i*.055,.74*s],[.006,.016,.016],i?['#8aa4ae','enamel']:['#5cae7a','enamel'],{n:12})}
  // Table, and a patient under a cover with the coil for the head ready
  pad([1.95,.35,0],[1.3,.7,.42],['#d5dadb','enamel'],[],.06);pad([1.95,.05,0],[1.45,.1,.56],['#9aa5a8','enamel'],[],.03);pad([1.62,.76,0],[2.35,.07,.5],cream,[],.03);pad([1.62,.81,0],[2.3,.05,.44],['#4f6c78','leather'],[],.02)
  tube([[1.2,.93,0],[1.5,.95,0],[1.85,.92,0],[2.2,.91,0],[2.55,.93,0],[2.68,.9,0]],[[.1,.17],[.13,.21],[.11,.2],[.09,.17],[.1,.13],[.02,.05]],['#dfe8ea','cloth'],{n:28,steps:6,relief:(u,w)=>.006*sin(w*6+u*14)})
  const flesh=['#c99476','skin'];tube([[1.1,.9,0],[1.2,.9,0]],.052,flesh,{n:16});pad([.98,.855,0],[.3,.05,.3],linen,[],.02)
  at([1,.945,0],[0,0,PI/2],()=>{ball([0,0,0],[.088,.115,.074],flesh,{n:26});ball([-.02,.02,0],[.086,.108,.08],['#2f211a','fur'],{n:26});tube([[.086,-.02,0],[.104,.0,0],[.107,.012,0]],[.008,.011,.012],flesh,{n:10});for(const s of [-1,1])ball([.082,-.02,.03*s],[.004,.0022,.011],['#3a2619','skin'],{n:8});ball([.087,.045,0],[.006,.006,.022],['#a9614f','skin'],{n:10})})
  for(const s of [-1,1])ball([.985,.945,.088*s],[.05,.05,.03],['#3c4a50','rubber'],{n:16})
  tube([[.985,.99,-.09],[.985,1.06,-.05],[.985,1.075,0],[.985,1.06,.05],[.985,.99,.09]],.008,['#3c4a50','rubber'],{n:8})
})

/** Three pacemakers, ten times their size: the first of 1958 in resin, one with two leads, and a capsule that sits in the heart. */
export const pacemaker=()=>({...home([8,34,1.04],h=>h.at([0,0,0],[],()=>{
  const {ball,bar,turned,tube,ring,pad,at,box,pot}=h,titanium=['#b4b8ba','metal'],resin=['#d9b36c','lens']
  // 1958: two cells, two transistors and a coil cast in epoxy
  at([-.062,.0095,0],[],()=>{
    for(const s of [-1,1])turned([[-.0035,.0001],[-.0035,.0115],[.0035,.0115],[.0035,.0001]],['#9a9c98','metal'],{centre:[-.003,0,.0125*s],turn:[0,0,PI/2],n:28})
    for(const [x,z] of [[.0165,-.008],[.0165,.007]])pot([x,-.004,z],[[0,.0036],[.006,.0036],[.0066,.0001]],['#33353a','metal'],16)
    ring([-.0195,0,0],.0042,.0018,['#b8683a','metal'],[PI/2,0,0],20);for(const [a,b,c] of [[[.014,-.002,-.018],[.006,-.002,-.022],'#7a5a34'],[[.012,-.002,.018],[.004,-.002,.0225],'#3d6a8a'],[[-.016,-.002,.011],[-.019,-.002,.004],'#7a5a34']])bar(a,b,.0013,[c,'enamel'],.0013,9)
    for(const p of [[[.0165,-.003,-.008],[.008,.003,-.011],[-.002,.004,-.0125]],[[.0165,-.003,.007],[.009,.003,.01],[-.002,.004,.0125]],[[-.0195,0,-.004],[-.012,.004,-.01]]])tube(p,.0004,brass,{n:6})
    pot([0,-.008,0],[[0,.0001],[0,.026],[.0015,.0275],[.0145,.0275],[.016,.026],[.016,.0001]],resin,48)
    for(const s of [-1,1])tube([[.02,.001,.006*s],[.034,.001,.01*s],[.044,-.005,.024*s],[.03,-.006,.041*s],[.004,-.006,.044*s]],.0011,['#d8d2c2','rubber'],{n:8})
  })
  // A later one of titanium, with leads for two chambers
  at([.022,.0055,-.004],[],()=>{const out=Array.from({length:44},(_,i)=>{const a=i/44*2*PI,c=cos(a),s=sin(a);return [.0215*Math.sign(c)*Math.abs(c)**.72,.022*Math.sign(s)*Math.abs(s)**.72]}),rim=(y,k)=>out.map(([x,z])=>[x*k,y,z*k]);h.loft([rim(-.0035,.9),rim(-.0022,.98),rim(0,1),rim(.0022,.98),rim(.0035,.9)],titanium,{smooth:true})
    pad([0,0,-.024],[.036,.0066,.0125],['#c7d5d8','lens'],[],.002);for(const x of [-.009,.006])for(let i=0;i<2;i++)pad([x+.004,0,-.021-i*.006],[.006,.0045,.003],['#d8dcdd','metal'],[],.0008);for(const [y,w] of [[-.004,.02],[.002,.015],[.007,.018]])box([0,.0036,y],[w,.0002,.0016],['#6d7376','paint'])
    const lead=(p,c)=>{tube(p,.00115,c,{n:9});const e=p.at(-1),q=p.at(-2),d=[0,1,2].map(i=>e[i]-q[i]),l=Math.hypot(...d),u=d.map(v=>v/l);bar(e,e.map((v,i)=>v+u[i]*.006),.0013,['#cfd2d2','metal'],.0013,9)}
    lead([[-.018,0,-.022],[-.03,-.002,-.03],[-.018,-.003,-.046],[.016,-.003,-.048],[.036,-.003,-.03],[.033,-.003,.006],[.022,-.003,.034],[-.004,-.003,.043]],['#4f6d86','rubber']);lead([[-.018,0,-.027],[-.026,-.002,-.036],[-.014,-.003,-.0405],[.014,-.003,-.042],[.029,-.003,-.028],[.0285,-.003,.004],[.02,-.003,.028],[.004,-.003,.034]],['#a9b3b6','rubber'])})
  // The capsule, 26 mm long
  at([.084,.0045,.0],[0,.5,0],()=>{turned([[-.013,.0001],[-.0125,.0022],[-.011,.0034],[.009,.0034],[.0112,.0028],[.013,.0012],[.013,.0001]],titanium,{n:28});for(const x of [-.006,.006])ring([x,0,0],.0034,.00025,['#7d8284','metal'],[0,PI/2,0],24);for(let i=0;i<4;i++){const a=i*PI/2+.78;tube([[.0115,.0026*sin(a),.0026*cos(a)],[.0158,.0044*sin(a),.0044*cos(a)],[.0135,.0068*sin(a),.0068*cos(a)],[.0095,.0064*sin(a),.0064*cos(a)]],.00035,brass,{n:6})}ball([-.0135,0,0],[.0014,.0018,.0018],titanium,{n:10})})
},10)),felt:'#2f3f4b'})
