import {landKit,dice} from './kit.js'

// Soldiers as painted figures on a base, in groups of one to six. The dress of each unit stands in src/land/unitForms.js.
// A figure looks towards +x, its right hand is at +z. It is 1.75 m tall.
const skin=['#c99473','skin'],steel=['#aeb4b8','metal'],bronze=['#b98a43','metal'],brass=['#d0a545','metal'],gun=['#3c4145','metal'],walnut=['#5a3822','wood'],ash=['#9a7447','wood'],black=['#1b1b1d','leather'],hide=['#6d4526','leather'],white=['#e9e5da','cloth']
const cloth=c=>[c,'cloth']

/** Poses: places of the hands [right, left] and elbows, and the legs. */
const poses={
  stand:{legs:[[[0,.92,.09],[.03,.5,.11],[0,.08,.12]],[[0,.92,-.09],[.05,.5,-.1],[.03,.08,-.12]]]},
  step:{legs:[[[0,.91,.09],[.02,.5,.1],[-.2,.1,.11]],[[0,.91,-.09],[.2,.53,-.1],[.24,.08,-.11]]]},
  charge:{lean:.16,legs:[[[0,.86,.1],[.0,.46,.13],[-.34,.12,.14]],[[0,.86,-.1],[.32,.55,-.12],[.38,.08,-.13]]]},
  kneel:{low:.4,legs:[[[0,.52,.1],[.08,.1,.13],[-.36,.07,.14]],[[0,.52,-.1],[.38,.5,-.12],[.36,.08,-.13]]]},
  ride:{legs:[[[0,.92,.14],[.27,.68,.3],[.12,.28,.33]],[[0,.92,-.14],[.27,.68,-.3],[.12,.28,-.33]]]}
}

function headgear(k,kind,o){
  const {ball,box,tube,loft,oval,turned,bar,at}=k,c=o.hat||'#1b1b1d',trim=o.trim||'#e9e5da'
  // Seen from the middle of the head, which measures 0.1 by 0.125 by 0.085.
  const cap=(r,look,to=Math.PI*.5,y=0)=>ball([0,y,0],r,look,{to,n:24}),plume=(places,radii,colour)=>tube(places,radii,[colour,'fur'],{n:9})
  const brim=(a,b,look,y=.03,tilt=0,thick=.008)=>at([0,y,0],[0,0,tilt],()=>loft([oval(0,-thick,0,a,b),oval(0,thick,0,a,b)],look))
  const crest=(look,h=.09,back=-.17)=>tube([[.11,.12,0],[.04,.18,0],[-.07,.17,0],[-.15,.07,0],[back,-.08,0]],[[.016,.02],[.018,h*.55],[.018,h*.6],[.018,h*.5],[.012,.02]],look,{n:10})
  const kinds={
    corinthian(){cap([.122,.15,.108],bronze,Math.PI*.62);box([.108,-.045,0],[.012,.12,.02],bronze);for(const s of [-1,1]){loft([[[.118,-.02,.024*s],[.02,-.02,.112*s],[.0,-.02,.108*s],[.1,-.02,.018*s]],[[.112,-.13,.034*s],[.02,-.13,.098*s],[.005,-.13,.092*s],[.1,-.13,.028*s]]],bronze)}if(o.plume)crest([o.plume,'fur'])},
    pilos(){turned([[-.0,.118],[.05,.112],[.12,.075],[.19,.012],[.2,0]],bronze,{turn:[0,0,Math.PI/2]});brim(.13,.12,bronze,.005)},
    phrygian(){cap([.12,.15,.106],bronze,Math.PI*.56);ball([-.005,.13,0],[.075,.08,.045],bronze);ball([.035,.18,0],[.05,.035,.035],bronze);for(const s of [-1,1])box([.035,-.07,.095*s],[.08,.11,.01],bronze,[.12*s,0,0]);if(o.plume)crest([o.plume,'fur'],.06)},
    boeotian(){cap([.12,.14,.106],bronze);brim(.19,.165,bronze,.0,-.08);if(o.plume)plume([[-.02,.14,0],[-.06,.2,0],[-.15,.12,0]],[.012,.03,.012],o.plume)},
    petasos(){cap([.115,.13,.102],cloth(c));brim(.22,.2,cloth(c),.02,-.05)},
    bare(){cap([.112,.142,.098],[o.hair||'#4b3020','fur'],Math.PI*.5);ball([-.03,.0,0],[.088,.11,.093],[o.hair||'#4b3020','fur']);if(o.band)turned([[-.008,.112],[.012,.112]],cloth(o.band),{centre:[0,.055,0],turn:[0,0,Math.PI/2]})},
    wolf(){cap([.12,.145,.106],bronze);tube([[.13,.06,0],[.06,.17,0],[-.08,.15,0],[-.16,0,0],[-.18,-.25,0]],[[.035,.02],[.09,.03],[.12,.03],[.14,.03],[.16,.02]],['#7c6a55','fur']);for(const s of [-1,1])tube([[.0,.17,.05*s],[-.01,.23,.065*s]],[.025,.005],['#6a5947','fur'])},
    montefortino(){cap([.12,.145,.106],bronze);brim(.145,.112,bronze,.0);bar([0,.14,0],[0,.18,0],.014,bronze);for(const s of [-1,1])box([.035,-.07,.095*s],[.07,.1,.008],bronze);if(o.plume)for(const z of [-.035,0,.035])plume([[0,.15,z],[-.01,.32,z*1.4],[-.05,.48,z*2]],[.008,.016,.004],o.plume);else plume([[0,.17,0],[-.05,.2,0],[-.13,.1,0]],[.01,.03,.01],'#2b1c14')},
    galea(){const m=o.helmet||steel;cap([.122,.15,.108],m);brim(.135,.112,m,.012);loft([oval(-.09,-.005,0,.07,.1),oval(-.13,-.06,0,.09,.115)],m);box([.12,.03,0],[.03,.012,.17],bronze);for(const s of [-1,1])box([.035,-.07,.096*s],[.075,.11,.008],m);if(o.plume)crest([o.plume,'fur'])
      if(o.across)tube([[0,-.02,-.15],[0,.14,-.13],[0,.21,0],[0,.14,.13],[0,-.02,.15]],[[.02,.02],[.045,.02],[.05,.02],[.045,.02],[.02,.02]],[o.across,'fur'],{across:[0,1,0]})},
    bearhead(){kinds.galea();tube([[.17,.09,0],[.08,.18,0],[-.07,.17,0],[-.15,0,0],[-.18,-.3,0]],[[.045,.035],[.095,.04],[.125,.04],[.16,.04],[.2,.03]],['#5b4128','fur']);for(const s of [-1,1])ball([0,.215,.075*s],.028,['#4d3621','fur'])},
    mask(){const m=steel;turned([[-.13,.118],[0,.122],[.08,.11],[.16,.06],[.2,.0]],m,{turn:[0,0,Math.PI/2]});box([.11,-.03,0],[.018,.15,.12],m);if(o.plume)plume([[0,.19,0],[-.03,.3,0],[-.12,.24,0]],[.01,.03,.01],o.plume);loft([oval(0,-.13,0,.12,.12),oval(0,-.2,0,.17,.2)],['#83898d','metal'])},
    tricorne(){cap([.115,.13,.1],cloth(c),Math.PI*.5,.03);for(let i=0;i<3;i++){const a=i*Math.PI*2/3;at([0,.05,0],[0,a+Math.PI,0],()=>{loft([[[.075,0,-.17],[.085,0,-.17],[.085,0,.17],[.075,0,.17]],[[.105,.1,-.12],[.115,.1,-.12],[.115,.1,.12],[.105,.1,.12]]],cloth(c));bar([.11,.1,-.12],[.11,.1,.12],.007,cloth(trim),.007,6)})}if(o.pompon)ball([.03,.16,-.12],.022,cloth(o.pompon));queue()},
    mitre(){const m=o.plate||brass;loft([[[.1,.02,-.09],[.112,.02,0],[.1,.02,.09],[.09,.02,0]],[[.085,.16,-.075],[.098,.16,0],[.085,.16,.075],[.078,.16,0]],[[.055,.29,-.018],[.065,.31,0],[.055,.29,.018],[.05,.3,0]]],m);loft([oval(-.01,.02,0,.105,.1),oval(-.02,.14,0,.085,.08),oval(.03,.28,0,.02,.02)],cloth(o.bag||'#a02a26'),{smooth:true});turned([[0,.112],[.05,.108]],cloth(o.band||c),{centre:[-.005,.015,0],turn:[0,0,Math.PI/2]});ball([.05,.32,0],.026,cloth(o.pompon||'#e9e5da'));queue()},
    kolback(){loft([oval(0,.03,0,.115,.105),oval(0,.13,0,.125,.115),oval(0,.21,0,.125,.115)],[c,'fur']);if(o.bag)tube([[0,.21,0],[-.05,.24,.05],[-.06,.16,.15],[-.05,.05,.15]],[.05,.055,.04,.01],cloth(o.bag));if(o.plume)plume([[.03,.2,-.1],[.03,.33,-.11],[.02,.42,-.11]],[.012,.022,.012],o.plume);queue()},
    bonnet(){loft([oval(0,.03,0,.112,.1),oval(0,.06,0,.15,.14),oval(0,.1,0,.14,.13),oval(0,.115,0,.05,.05)],cloth('#22304f'),{smooth:true});turned([[0,.115],[.03,.114]],cloth('#a02a26'),{centre:[0,.02,0],turn:[0,0,Math.PI/2]});ball([0,.12,0],.024,cloth('#a02a26'))},
    sheepskin(){loft([oval(0,.02,0,.115,.105),oval(0,.18,0,.12,.112),oval(0,.28,0,.1,.09)],[c,'fur'],{smooth:true});if(o.bag)tube([[0,.28,0],[-.05,.3,.06],[-.06,.18,.14]],[.05,.05,.01],cloth(o.bag))},
    bearskin(){loft([oval(0,.01,0,.12,.11),oval(.01,.15,0,.15,.14),oval(0,.28,0,.145,.135),oval(-.02,.37,0,.09,.09)],['#17130f','fur'],{smooth:true});loft([[[.13,.05,-.06],[.14,.05,0],[.13,.05,.06],[.12,.05,0]],[[.155,.16,-.05],[.163,.18,0],[.155,.16,.05],[.145,.16,0]]],brass);if(o.plume)plume([[.0,.12,-.14],[.02,.3,-.17],[.02,.44,-.16]],[.014,.028,.014],o.plume);if(o.cord)tube([[.13,.24,-.09],[.16,.17,0],[.12,.13,.11]],[.009,.009,.009],cloth(o.cord),{n:6})},
    shako(){const h=o.tall||.19;turned([[.0,.108],[.03,.11],[h,o.bell?.142:.116],[h+.008,o.bell?.142:.116],[h+.008,0]],cloth(c),{centre:[0,.02,0],turn:[0,0,Math.PI/2]});at([.0,.03,0],[0,0,-.22],()=>loft([oval(.075,-.004,0,.095,.09),oval(.075,.004,0,.095,.09)],black));box([.125,.1,0],[.01,.07,.06],o.plate||brass);if(o.cord)for(const s of [-1,1])tube([[.115,.15,.04*s],[.13,.08,0]],[.007,.007],cloth(o.cord),{n:6});if(o.plume)plume([[.09,h,0],[.1,h+.1,0],[.09,h+.17,0]],[.012,.022,.01],o.plume);else if(o.pompon)ball([.11,h+.04,0],.025,cloth(o.pompon));for(const s of [-1,1])bar([.02,.03,.1*s],[.07,-.11,.04*s],.007,o.scales?brass:black,.007,6)},
    dragoon(){cap([.122,.15,.108],o.helmet||steel);at([0,.045,0],[0,0,-.3],()=>loft([oval(.075,-.004,0,.09,.085),oval(.075,.004,0,.09,.085)],black));turned([[0,.123],[.035,.12]],['#241c17','fur'],{centre:[0,.035,0],turn:[0,0,Math.PI/2]});tube([[.13,.12,0],[.07,.2,0],[-.06,.2,0],[-.13,.1,0]],[[.012,.012],[.014,.04],[.014,.04],[.01,.012]],brass);tube([[.1,.21,0],[-.04,.25,0],[-.16,.12,0],[-.2,-.12,0],[-.19,-.3,0]],[[.014,.014],[.022,.03],[.03,.03],[.035,.03],[.02,.02]],['#17130f','fur']);if(o.plume)plume([[0,.08,-.115],[.0,.25,-.14],[0,.4,-.14]],[.011,.024,.012],o.plume);for(const s of [-1,1])bar([.02,.02,.1*s],[.07,-.11,.04*s],.009,brass,.009,6)},
    greys(){loft([oval(0,.01,0,.12,.11),oval(.02,.17,0,.15,.13),oval(.0,.3,0,.1,.1)],['#17130f','fur'],{smooth:true});tube([[.14,.2,-.09],[.17,.14,0],[.12,.08,.11]],[.009,.009,.009],cloth('#d9a92c'),{n:6});plume([[0,.1,-.13],[-.02,.3,-.15],[-.06,.42,-.1]],[.012,.028,.012],'#e9e5da')},
    czapka(){turned([[.0,.11],[.09,.1]],black,{centre:[0,.02,0],turn:[0,0,Math.PI/2]});at([0,.12,0],[0,Math.PI/4,0],()=>loft([oval(0,0,0,.095,.095),oval(0,.1,0,.16,.16,28,9),oval(0,.11,0,.16,.16,28,9)],cloth(o.hat2||'#8f2440')));box([.115,.09,0],[.012,.08,.1],brass);if(o.plume)plume([[.03,.22,-.12],[.03,.38,-.13],[.02,.47,-.13]],[.012,.03,.014],o.plume)},
    landwehr(){loft([oval(0,.03,0,.112,.102),oval(0,.08,0,.125,.115),oval(0,.12,0,.135,.125),oval(0,.13,0,.05,.05)],cloth(c),{smooth:true});turned([[0,.115],[.035,.114]],cloth(o.band||'#a02a26'),{centre:[0,.02,0],turn:[0,0,Math.PI/2]});at([0,.03,0],[0,0,-.25],()=>loft([oval(.07,-.004,0,.085,.08),oval(.07,.004,0,.085,.08)],black));box([.128,.085,0],[.008,.05,.016],brass);box([.128,.09,0],[.008,.016,.045],brass)},
    pickelhaube(){cap([.124,.13,.11],o.cover?cloth(o.cover):black);brim(.14,.108,o.cover?cloth(o.cover):black,.005,-.08);const m=o.cover?cloth(o.cover):brass;turned([[.115,.03],[.13,.018],[.2,.004]],m,{turn:[0,0,Math.PI/2]});if(!o.cover)box([.122,.05,0],[.01,.06,.08],brass);for(const s of [-1,1])bar([.02,.0,.105*s],[.07,-.11,.04*s],.006,black,.006,6)},
    stahlhelm(){const m=[c,'paint'];cap([.128,.135,.112],m,Math.PI*.5,.015);loft([oval(-.0,.02,0,.13,.113),oval(-.0,-.0,0,.15,.125),oval(-.02,-.05,0,.15,.135)].map((r,i)=>i===2?r.map(([x,y,z])=>[x,x>.03?y+.045:y,z]):r),m,{smooth:true});for(const s of [-1,1])bar([.02,-.02,.1*s],[.07,-.11,.035*s],.006,hide,.006,6)},
    para(){cap([.134,.145,.118],[c,'paint'],Math.PI*.56,.005);for(const s of [-1,1])bar([.02*s,-.0,.11*s],[.065,-.11,.035*s],.007,hide,.007,6)},
    kepi(){loft([oval(0,.02,0,.112,.102),oval(.005,.09,0,.105,.097),oval(.02,.125,0,.09,.083)],cloth(c));at([0,.025,0],[0,0,-.2],()=>loft([oval(.075,-.003,0,.085,.075),oval(.075,.003,0,.085,.075)],black));if(o.band)turned([[0,.113],[.03,.112]],cloth(o.band),{centre:[0,.02,0],turn:[0,0,Math.PI/2]})},
    adrian(){const m=[c,'paint'];cap([.122,.135,.11],m,Math.PI*.5,.015);brim(.165,.13,m,.015,-.05,.005);tube([[.1,.1,0],[.03,.158,0],[-.06,.15,0],[-.12,.07,0]],[[.012,.01],[.014,.02],[.014,.02],[.01,.01]],m);for(const s of [-1,1])bar([.02,.0,.1*s],[.07,-.11,.035*s],.006,hide,.006,6);if(o.feathers)plume([[0,.08,.13],[-.05,.1,.2],[-.12,-.02,.2]],[.02,.06,.02],'#14181a')},
    brodie(){cap([.13,.11,.12],[c,'paint'],Math.PI*.5,.035);brim(.185,.165,[c,'paint'],.035,-.04,.005);for(const s of [-1,1])bar([.02,.03,.1*s],[.07,-.11,.035*s],.006,hide,.006,6)},
    alpini(){loft([oval(0,.03,0,.115,.105),oval(0,.1,0,.105,.095),oval(0,.17,0,.09,.08)],cloth(c),{smooth:true});brim(.18,.14,cloth(c),.03,-.1);plume([[.0,.08,-.115],[-.03,.26,-.14],[-.12,.4,-.15]],[.01,.018,.003],'#1c1712')},
    fez(){loft([oval(0,.03,0,.108,.1),oval(0,.15,0,.085,.08)],cloth(c));tube([[0,.155,0],[-.08,.14,.0],[-.1,.04,0]],[.007,.009,.016],cloth(o.tassel||'#1b1b1d'),{n:6})},
    kabalak(){cap([.125,.15,.115],cloth(c),Math.PI*.55);for(const y of [.0,.04,.08])turned([[0,.125-y*.25],[.03,.12-y*.25]],cloth(c),{centre:[0,y,0],turn:[0,0,Math.PI/2]});loft([oval(-.09,-.01,0,.05,.1),oval(-.12,-.12,0,.04,.1)],cloth(c));at([0,.0,0],[0,0,-.2],()=>loft([oval(.07,-.003,0,.085,.08),oval(.07,.003,0,.085,.08)],cloth(c)))},
    fieldcap(){loft([oval(0,.0,0,.113,.104),oval(0,.1,0,.108,.1),oval(-.01,.125,0,.09,.085)],cloth(c));at([0,.02,0],[0,0,-.18],()=>loft([oval(.075,-.003,0,.09,.075),oval(.075,.003,0,.09,.075)],cloth(c)));if(o.badge)ball([.112,.075,0],.013,o.badge==='star'?['#c8a63c','metal']:brass)},
    peaked(){loft([oval(0,.02,0,.112,.103),oval(0,.06,0,.114,.105),oval(.01,.1,0,.14,.13),oval(.0,.12,0,.12,.115)],cloth(c),{smooth:true});at([0,.03,0],[0,0,-.3],()=>loft([oval(.07,-.003,0,.085,.075),oval(.07,.003,0,.085,.075)],black));ball([.118,.055,0],.012,brass)},
    m1(){cap([.13,.14,.115],[c,'paint'],Math.PI*.54,.012);brim(.145,.118,[c,'paint'],.0,-.03,.004);for(const s of [-1,1])bar([.02,.0,.1*s],[.07,-.11,.035*s],.006,cloth('#6d6a4a'),.006,6)},
    ssh(){cap([.13,.142,.114],[c,'paint'],Math.PI*.52,.015);loft([oval(0,.015,0,.132,.115),oval(.005,-.02,0,.143,.125)],[c,'paint']);for(const s of [-1,1])bar([.02,.0,.1*s],[.07,-.11,.035*s],.006,hide,.006,6)},
    type90(){cap([.128,.15,.112],[c,'paint'],Math.PI*.5,.01);loft([oval(0,.012,0,.129,.113),oval(0,-.005,0,.146,.127)],[c,'paint']);ball([.126,.055,0],.014,['#c8a63c','metal']);for(const s of [-1,1])bar([.02,.0,.1*s],[.07,-.11,.035*s],.006,cloth('#8a7b52'),.006,6);if(o.flap)loft([oval(-.09,.0,0,.03,.11),oval(-.12,-.14,0,.02,.1)],cloth(o.flap))},
    slouch(){loft([oval(0,.03,0,.114,.104),oval(0,.1,0,.108,.098),oval(0,.15,0,.085,.07)],cloth(c),{smooth:true});brim(.2,.17,cloth(c),.03,-.03);turned([[0,.117],[.03,.115]],cloth(o.band||'#6b6243'),{centre:[0,.035,0],turn:[0,0,Math.PI/2]})}
  }
  const queue=()=>{if(o.queue!==false)tube([[-.08,.0,0],[-.13,-.08,0],[-.12,-.28,0]],[.05,.03,.016],[o.wig||'#d9d4c8','fur'],{n:8})}
  kinds[kind]()
}

function weapon(k,kind,hand,other){
  const {bar,box,tube,at,ball,turned,loft}=k,p=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),dir=other.map((v,i)=>v-hand[i]),far=Math.hypot(...dir),u=dir.map(v=>v/far),along=d=>hand.map((v,i)=>v+u[i]*d)
  // The hands hold the weapon at two places; it lies on the line through them.
  const shaft=(back,front,r,look)=>bar(along(-back),along(front),r,look,r*.85,8),tip=(d,l,r,look)=>bar(along(d),along(d+l),r,look,.001,6)
  const long=(length,{butt=.3,bayonet=.45,look=walnut,barrel=gun,magazine,scope}={})=>{
    const end=length-butt
    bar(along(-butt),along(-.06),.032,look,.022,8);bar(along(-.06),along(end-.12),.02,look,.017,8);bar(along(.02),along(end),.0125,barrel,.0105,8);bar(along(-butt),along(-butt+.015),.034,brass,.034,8);if(bayonet)bar(along(end-.02),along(end+bayonet),.009,steel,.002,6)
    ball(along(.0),[.03,.03,.022],barrel)
    if(magazine)box(along(.06).map((v,i)=>i===1?v-.05:v),[.05,.09,.025],barrel)
  }
  const kinds={
    spear:()=>{shaft(1,1.3,.013,ash);tip(1.3,.22,.024,steel);bar(along(-1.12),along(-1),.004,bronze,.015,6)},
    sarissa:()=>{shaft(1.3,3.9,.017,ash);tip(3.9,.3,.024,steel);bar(along(-1.55),along(-1.3),.004,bronze,.018,6)},
    lance:()=>{shaft(.95,1.65,.015,ash);tip(1.65,.2,.022,steel)},
    pike:()=>{shaft(.9,2.1,.015,['#2b2724','wood']);tip(2.1,.2,.02,steel)},
    javelin:()=>{shaft(.55,.75,.009,ash);tip(.75,.16,.014,steel)},
    pilum:()=>{shaft(.6,.62,.014,ash);box(along(.62),[.045,.045,.045],ash);bar(along(.62),along(1.2),.006,gun,.006,6);tip(1.2,.07,.014,steel)},
    sword:()=>{bar(along(-.04),along(.09),.013,hide,.013,8);ball(along(-.06),.02,brass);tube([along(.1),along(.35),along(.66)],[[.024,.005],[.026,.005],[.003,.003]],steel,{n:8})},
    sabre:()=>{bar(along(-.05),along(.08),.013,black,.013,8);const b=along(.9);b[0]-=.12;tube([along(.08),along(.5),b],[[.017,.005],[.018,.005],[.004,.003]],steel,{n:8});tube([along(-.05),hand.map((v,i)=>v+(i===0?.07:0)),along(.09)],[.006,.007,.006],brass,{n:6})},
    straight:()=>{bar(along(-.05),along(.1),.013,black,.013,8);bar(along(.1),along(1.05),.016,steel,.004,6);ball(along(.09),[.045,.05,.04],brass,{n:12})},
    musket:()=>long(1.52,{butt:.42,barrel:steel}),rifle:()=>long(1.27,{butt:.36}),short:()=>long(1.1,{butt:.34,bayonet:0}),baker:()=>long(1.16,{butt:.38,bayonet:.55}),nobayonet:()=>long(1.27,{butt:.36,bayonet:0}),long99:()=>long(1.28,{butt:.36,bayonet:.4}),
    smg:()=>{bar(along(-.32),along(.05),.03,walnut,.022,8);bar(along(.0),along(.5),.02,gun,.018,10);at(along(.12),[],()=>turned([[-.02,.075],[.02,.075]],gun,{turn:[Math.PI/2,0,Math.PI/2],centre:[0,-.07,0]}))},
    mp:()=>{bar(along(-.3),along(.45),.017,gun,.014,8);box(along(.13).map((v,i)=>i===1?v-.12:v),[.035,.24,.02],gun);bar(along(-.02),along(-.05).map((v,i)=>i===1?v-.1:v),.014,black,.014,6)},
    thompson:()=>{bar(along(-.36),along(-.02),.034,walnut,.024,8);bar(along(.0),along(.48),.018,gun,.014,8);box(along(.13).map((v,i)=>i===1?v-.1:v),[.045,.17,.022],gun);box(along(.27).map((v,i)=>i===1?v-.02:v),[.13,.035,.035],walnut)},
    lmg:()=>{bar(along(-.36),along(.0),.036,walnut,.026,8);bar(along(.0),along(.85),.021,gun,.015,10);box(along(.12).map((v,i)=>i===1?v+.09:v),[.05,.16,.024],gun);const f=along(.7);for(const s of [-1,1])bar(f,[f[0]+.03,f[1]-.22,f[2]+.1*s],.007,gun,.007,6)},
    stickgrenade:()=>{bar(along(-.1),along(.2),.012,ash,.012,8);bar(along(.2),along(.32),.034,gun,.034,10)},
    kukri:()=>{bar(along(-.06),along(.06),.016,walnut,.013,8);const b=along(.38);b[0]+=.1;tube([along(.06),along(.2),b],[[.018,.005],[.026,.006],[.004,.003]],steel,{n:8})},
    staff:()=>{shaft(.35,.45,.014,['#6b4a2b','wood']);ball(along(-.36),.024,['#6b4a2b','wood'])},
    eagle:()=>{shaft(1.15,1.05,.016,ash);tip(-1.15,-.12,.016,bronze);const e=along(1.05),g=['#e0b64a','metal'];box([e[0],e[1]+.02,e[2]],[.13,.04,.09],g);ball([e[0]+.01,e[1]+.14,e[2]],[.05,.085,.045],g);ball([e[0]+.05,e[1]+.25,e[2]],[.035,.03,.025],g);for(const s of [-1,1])tube([[e[0],e[1]+.18,e[2]+.03*s],[e[0]-.03,e[1]+.33,e[2]+.12*s],[e[0]-.04,e[1]+.46,e[2]+.09*s]],[[.05,.014],[.06,.014],[.01,.006]],g)},
    bow:()=>{const h=hand;tube([[h[0]-.16,h[1]+.62,h[2]],[h[0]+.02,h[1]+.36,h[2]],[h[0]+.05,h[1],h[2]],[h[0]+.02,h[1]-.36,h[2]],[h[0]-.16,h[1]-.62,h[2]]],[.007,.014,.017,.014,.007],walnut,{n:8});for(const s of [-1,1])bar([h[0]-.16,h[1]+.62*s,h[2]],other,.0025,white,.0025,5);bar(other,[h[0]+.1,h[1],h[2]],.005,ash,.005,6);bar([h[0]+.1,h[1],h[2]],[h[0]+.17,h[1],h[2]],.011,steel,.001,6)},
    sling:()=>{tube([hand,p(hand,[hand[0]-.35,hand[1]+.3,hand[2]+.1],.6),[hand[0]-.5,hand[1]+.33,hand[2]+.05]],[.006,.006,.006],hide,{n:6});ball([hand[0]-.52,hand[1]+.33,hand[2]+.05],[.05,.02,.03],hide);ball([hand[0]-.52,hand[1]+.35,hand[2]+.05],.02,gun)}
  }
  kinds[kind]()
}

function shield(k,kind,o,centre,turn){
  const {at,ball,loft,box,oval,ring}=k,face=[o.shieldColour||'#8f2a23','paint'],mark=[o.mark||'#d9b04a',o.markFinish||'paint']
  at(centre,turn,()=>{
    if(kind==='round'){const r=o.shieldSize||.45;ball([-.05,0,0],[r,.15,r],o.shieldLook||face,{turn:[0,0,-Math.PI/2],to:Math.PI*.5,n:36});ring([-.05,0,0],r,.022,bronze,[0,Math.PI/2,0],40)
      if(o.emblem==='lambda')for(const s of [-1,1])box([.1,.02,.095*s],[.02,.44,.06],mark,[-.42*s,0,0])
      if(o.emblem==='star')for(let i=0;i<8;i++)at([.1,0,0],[i*Math.PI/4,0,0],()=>loft([[[-.015,0,-.03],[.012,0,-.03],[.012,0,.03],[-.015,0,.03]],[[-.05,r*.62,-.002],[-.03,r*.62,-.002],[-.03,r*.62,.002],[-.05,r*.62,.002]]],['#e0b64a','metal']))
      if(o.emblem==='owl'){ball([.095,.0,0],[.02,.16,.1],mark);ball([.1,.17,0],[.02,.085,.095],mark);for(const s of [-1,1])ball([.12,.18,.04*s],.022,black)}
      if(o.emblem==='boss')ball([.09,0,0],[.04,.08,.08],bronze)}
    if(kind==='pelta')loft([-.012,.012].map(x=>Array.from({length:24},(_,i)=>{const a=i/24*Math.PI*2,y=Math.sin(a)*.3,z=Math.cos(a)*.34,b=y>.02?y*(.35+Math.abs(z)*1.9):y;return [x,b,z]})),face)
    if(kind==='scutum'||kind==='ovalscutum'){
      const H=kind==='scutum'?.52:.62,W=kind==='scutum'?.4:.38,bend=z=>.13-z*z*.85,pts=(d,s)=>{const out=[],edge=kind==='scutum'?q=>[Math.sign(Math.cos(q))*Math.min(1,Math.abs(Math.cos(q))*1.42),Math.sign(Math.sin(q))*Math.min(1,Math.abs(Math.sin(q))*1.42)]:q=>[Math.cos(q),Math.sin(q)];for(let i=0;i<40;i++){const [a,b]=edge(i/40*Math.PI*2);out.push([bend(a*W*s)+d,b*H*s,a*W*s])}return out}
      const grid=(d,look,s=1)=>{const n=12;for(let i=0;i<n;i++){const z0=-W*s+i*2*W*s/n,z1=z0+2*W*s/n,h=z=>kind==='scutum'?H*s:H*s*Math.sqrt(Math.max(0,1-(z/(W*s))**2));loft([[[bend(z0)+d-.012,-h(z0),z0],[bend(z0)+d,-h(z0),z0],[bend(z1)+d,-h(z1),z1],[bend(z1)+d-.012,-h(z1),z1]],[[bend(z0)+d-.012,h(z0),z0],[bend(z0)+d,h(z0),z0],[bend(z1)+d,h(z1),z1],[bend(z1)+d-.012,h(z1),z1]]],look)}}
      grid(0,face)
      if(kind==='scutum'){for(const y of [-H,H])for(let i=0;i<12;i++){const z=-W+i*W/6;k.bar([bend(z)-.006,y,z],[bend(z+W/6)-.006,y,z+W/6],.012,brass,.012,6)}for(const z of [-W,W])k.bar([bend(z)-.006,-H,z],[bend(z)-.006,H,z],.012,brass,.012,6)
        for(const s of [-1,1])for(const u of [-1,1]){k.tube([[bend(0)+.008,.12*s,0],[bend(.1)+.012,.3*s,.1*u],[bend(.24)+.008,.44*s,.24*u]],[.012,.03,.006],mark,{n:6});k.bar([bend(.0)+.01,.0,.0],[bend(.3)+.01,.16*s,.3*u],.012,mark,.004,6)}}
      ball([.13,0,0],[.06,.09,.09],o.boss||brass);if(kind==='ovalscutum')box([.135,0,0],[.03,.9,.035],['#7a5a36','wood'])
    }
    if(kind==='oval'){loft([oval(0,-.012,0,.55,.32,36),oval(0,.012,0,.55,.32,36)].map(r=>r.map(([x,y,z])=>[y,x,z])),face);ball([.02,0,0],[.06,.09,.09],o.boss||brass);for(const s of [-1,1])k.tube([[.018,.12*s,0],[.018,.36*s,.09],[.018,.42*s,0]],[.012,.02,.008],mark,{n:6})}
  })
}

/** One figure. o: dress and arms, see src/land/unitForms.js. */
function figure(k,o,pose=o.pose||'stand',seed=1){
  const {at,ball,box,tube,bar,loft,oval,turned}=k,P=poses[pose],roll=dice(seed*7919),low=P.low||0,lean=P.lean||0
  const breeches=cloth(o.legs||'#e9e5da'),boots=o.boots||black
  P.legs.forEach((leg,side)=>{
    const sole=Math.max(0,leg[2][1]-.1),bare=o.legs==='bare',look=bare?skin:breeches,[h,n,f]=leg
    tube([h,n],[[.095,.1],[.06,.068]],look,{steps:6});tube([n,n.map((v,i)=>v+(f[i]-v)*.35),f],[[.06,.066],[.058,.066],[.036,.04]],o.gaiters?cloth(o.gaiters):o.high?boots:o.greaves?[...o.greaves]:look,{steps:4})
    ball(n,[.061,.063,.061],o.high?boots:look,{n:12})
    if(o.high)tube([n.map((v,i)=>i===1?v+.07:v),n],[[.075,.085],[.068,.075]],boots)
    if(o.puttees)for(let i=0;i<5;i++){const q=n.map((v,j)=>v+(f[j]-v)*(.12+i*.19));ball(q,[.064-i*.0055,.022,.066-i*.0055],cloth(o.puttees),{n:12})}
    const kneeling=pose==='kneel'&&side===0
    kneeling?ball([f[0]-.02,.06,f[2]],[.05,.07,.045],boots):loft([oval(f[0]+.045,sole,f[2],.135,.05,20),oval(f[0]+.045,sole+.035,f[2],.13,.05,20),oval(f[0]-.005,sole+.105,f[2],.055,.045,20)],o.sandals?hide:boots,{smooth:true})
    if(o.stripe)bar(h.map((v,i)=>i===2?v+(side?-.09:.09):v),n.map((v,i)=>i===2?v+(side?-.058:.058):v),.012,cloth(o.stripe),.012,6)
  })
  at([0,-low,0],[0,0,-lean],()=>{
    const y=v=>v,coat=o.armour||cloth(o.coat),skirt=o.skirt??.72
    const ring=(h,a,b,x=0)=>oval(x,h,0,a,b,24,2.3)
    loft([ring(.9,.115,.165),ring(1.02,.108,.15),ring(1.12,.112,.155),ring(1.28,.128,.18),ring(1.38,.118,.185),ring(1.46,.075,.12),ring(1.5,.055,.06)],coat,{smooth:true})
    if(skirt<.9){const flare=o.flare??.04,look=o.skirtColour?cloth(o.skirtColour):o.armour&&!o.mail?cloth(o.coat):coat;pose==='ride'?tube([[-.05,.95,0],[-.13,.86,0]],[[.17,.1],[.2,.06]],look):loft([ring(.96,.125,.17),ring((skirt+.96)/2,.14+flare*.5,.18+flare*.5),ring(skirt,.15+flare,.19+flare)],look,{smooth:true})
      if(o.pleats&&pose!=='ride')for(let i=0;i<16;i++){const a=i/16*Math.PI*2;bar([.13*Math.cos(a),.95,.18*Math.sin(a)],[(.155+flare)*Math.cos(a),skirt,(.195+flare)*Math.sin(a)],.01,cloth(o.pleats),.014,5)}
      if(o.tartan&&pose!=='ride'){for(let i=0;i<12;i++){const a=i/12*Math.PI*2;bar([.13*Math.cos(a),.95,.18*Math.sin(a)],[(.158+flare)*Math.cos(a),skirt,(.198+flare)*Math.sin(a)],.006,cloth('#2f6b46'),.007,5)}ball([.16,.78,0],[.03,.08,.055],['#2a221b','fur'])}}
    if(o.pteruges)for(let i=0;i<14;i++){const a=i/14*Math.PI*2;box([.15*Math.cos(a),.87,.19*Math.sin(a)],[.012,.16,.05],o.pteruges,[0,-a,0])}
    if(o.bands)for(let i=0;i<6;i++)loft([ring(1.02+i*.055,.121+i*.002,.162+i*.005),ring(1.06+i*.055,.125+i*.002,.166+i*.005)],steel)
    if(o.shoulders)for(const s of [-1,1])for(let i=0;i<3;i++)tube([[.09-.0*i,1.47-i*.035,(.09+i*.05)*s],[0,1.5-i*.035,(.1+i*.055)*s],[-.09,1.47-i*.035,(.09+i*.05)*s]],[[.012,.03],[.012,.036],[.012,.03]],o.shoulders)
    if(o.muscle){for(const s of [-1,1])ball([.105,1.3,.065*s],[.03,.055,.06],coat);ball([.118,1.12,0],[.012,.07,.05],coat)}
    if(o.pectoral)box([.133,1.3,0],[.012,.2,.2],bronze)
    if(o.cuirass){loft([ring(1.0,.125,.165),ring(1.13,.135,.17),ring(1.3,.155,.19),ring(1.4,.13,.165)],steel,{smooth:true});loft([ring(.98,.132,.172),ring(1.01,.13,.17)],cloth('#a02a26'));for(const s of [-1,1])bar([.1,1.4,.1*s],[-.09,1.42,.1*s],.018,brass,.018,6)}
    if(o.lapels)box([.134,1.27,0],[.014,.25,.17],cloth(o.lapels),[0,0,.06])
    if(o.buttons)for(const s of o.lapels?[-1,1]:[0])for(let i=0;i<6;i++)ball([.128+.012*Math.sin(i),1.06+i*.06,.06*s],.009,o.buttons==='white'?steel:brass,{n:8})
    if(o.braid)for(let i=0;i<8;i++)tube([[.1,1.06+i*.045,-.08],[.138,1.05+i*.045,0],[.1,1.06+i*.045,.08]],[.006,.007,.006],cloth(o.braid),{n:5})
    if(o.waistcoat)box([.128,1.03,0],[.02,.2,.13],cloth(o.waistcoat))
    if(o.turnback)for(const s of [-1,1])box([.135+(o.flare??.04)*.6,.8,.075*s],[.02,.18,.09],cloth(o.turnback),[0,.2*s,.12])
    const strap=(s,look,w=.024)=>{tube([[-.02,1.475,.1*s],[.1,1.4,.075*s],[.142,1.27,0],[.13,1.08,-.1*s],[.05,.98,-.175*s]],[[w,.006],[w,.006],[w,.007],[w,.007],[w,.006]],look,{n:8,across:[0,.4,1]});tube([[-.02,1.475,.1*s],[-.11,1.38,.06*s],[-.13,1.2,-.05*s],[-.06,.98,-.17*s]],[[w,.006],[w,.007],[w,.007],[w,.006]],look,{n:8,across:[0,.4,1]})}
    if(o.belts)[].concat(o.belts).forEach((c,i)=>strap(i?-1:1,cloth(c)))
    if(o.belt)loft([ring(.985,.122,.166),ring(1.03,.121,.164)],o.belt==='brown'?hide:o.belt==='black'?black:cloth(o.belt)),box([.125,1.007,0],[.012,.045,.05],brass)
    if(o.sash)loft([ring(.98,.125,.17),ring(1.05,.124,.168)],cloth(o.sash))
    if(o.pouches)for(const s of [-1,1])for(let i=0;i<2;i++)box([.125-i*.035,.99,(.075+i*.075)*s],[.04,.075,.065],o.pouches==='web'?cloth('#8c8358'):hide,[0,-s*(.35+i*.5),0])
    if(o.cartridge)box([-.09,.88,.19],[.13,.11,.06],black,[0,.3,0])
    if(o.pack){box([-.21,1.27,0],[.13,.3,.3],o.pack==='fur'?['#7c6044','fur']:cloth(o.pack));if(o.roll)bar([-.21,1.46,-.19],[-.21,1.46,.19],.06,cloth(o.roll),.06,12);for(const s of [-1,1])tube([[-.14,1.4,.1*s],[0,1.49,.11*s],[.118,1.36,.1*s],[.08,1.18,.14*s]],[.013,.013,.013,.012],o.packStrap?cloth(o.packStrap):hide,{n:6})}
    if(o.parachute){box([-.19,1.22,0],[.13,.38,.3],cloth('#8c8358'));box([.16,1.02,0],[.1,.16,.26],cloth('#8c8358'))}
    if(o.roll&&!o.pack)tube([[.02,1.5,-.1],[.15,1.3,0],[.1,1.02,.17],[-.1,1.02,.16],[-.15,1.3,.02],[-.05,1.5,-.1]],[.045,.05,.05,.05,.05,.045],cloth(o.roll),{n:10})
    if(o.bread)box([-.05,.88,-.2],[.17,.17,.05],cloth(o.bread));if(o.bottle)ball([-.06,.9,.2],[.06,.075,.035],cloth(o.bottle));if(o.mask)bar([-.17,.98,-.1],[-.1,.93,.17],.05,gun,.05,12)
    if(o.scabbard){const z=o.scabbard==='right'?.2:-.2,l=o.scabbardLong||.6;bar([.02,.98,z],[-l*.45,.98-l*.86,z*1.15],.02,o.scabbardLook||black,.013,8);if(!o.drawn)bar([.02,.98,z],[.08,1.1,z],.014,brass,.014,8)}
    if(o.cloak)tube([[-.03,1.5,0],[-.15,1.36,0],[-.2,1.05,0],[-.24,.68,0]],[[.12,.05],[.21,.035],[.25,.035],[.3,.03]],cloth(o.cloak),{n:18})
    if(o.pelisse)tube([[.0,1.48,-.16],[-.05,1.3,-.29],[-.07,1.02,-.3]],[[.05,.1],[.06,.11],[.05,.1]],cloth(o.pelisse)),tube([[.08,1.46,-.12],[.05,1.3,-.33],[.03,1.0,-.33]],[.025,.025,.025],[o.furTrim||'#e9e5da','fur'])
    if(o.collar)loft([ring(1.465,.075,.08),ring(1.53,.066,.068)],cloth(o.collar))
    if(o.stock)turned([[0,.062],[.045,.06]],cloth(o.stock),{centre:[0,1.49,0],turn:[0,0,Math.PI/2]})
    if(o.epaulettes)for(const s of [-1,1]){ball([0,1.46,.19*s],[.065,.025,.055],cloth(o.epaulettes));tube([[0,1.455,.21*s],[0,1.41,.235*s]],[[.06,.025],[.055,.02]],[o.epaulettes,'fur'])}
    if(o.wings)for(const s of [-1,1])ball([0,1.455,.18*s],[.075,.022,.045],cloth(o.wings))
    // Arms: the hands go where the weapon needs them.
    const arm=o.hold||'shoulder',holds={
      shoulder:{r:[[-.03,1.2,.27],[.02,.95,.24]],l:[[-.02,1.17,-.27],[.17,.98,-.17]],w:[[.17,.98,-.17],[.05,1.45,-.155]]},
      port:{r:[[-.06,1.17,.27],[.19,1.05,.12]],l:[[.1,1.18,-.27],[.24,1.33,-.13]],w:[[.19,1.05,.12],[.24,1.33,-.13]]},
      aim:{r:[[.03,1.27,.31],[.2,1.43,.13]],l:[[.24,1.27,-.13],[.5,1.44,.05]],w:[[.2,1.43,.13],[.5,1.455,.1]]},
      thrust:{r:[[-.14,1.18,.29],[.05,1.08,.2]],l:[[.1,1.17,-.25],[.36,1.17,-.02]],w:[[.05,1.08,.2],[.36,1.17,.03]]},
      upright:{r:[[.05,1.2,.28],[.24,1.27,.24]],l:[[-.02,1.17,-.26],[.12,1.02,-.24]],w:[[.24,1.27,.24],[.235,1.6,.24]]},
      overhead:{r:[[-.07,1.6,.35],[.05,1.83,.26]],l:[[.02,1.17,-.26],[.2,1.14,-.2]],w:[[.05,1.83,.26],[.4,1.74,.24]]},
      throw:{r:[[-.2,1.48,.36],[-.17,1.74,.32]],l:[[.1,1.25,-.28],[.28,1.18,-.24]],w:[[-.17,1.74,.32],[.2,1.86,.28]]},
      low:{r:[[-.15,1.18,.27],[.05,1.0,.27]],l:[[.03,1.17,-.26],[.2,1.12,-.2]],w:[[.05,1.0,.27],[.4,1.04,.25]]},
      pike:{r:[[-.17,1.2,.26],[-.02,1.04,.17]],l:[[.08,1.14,-.25],[.36,1.1,-.06]],w:[[-.02,1.04,.17],[.36,1.09,.1]]},
      couch:{r:[[-.15,1.22,.3],[.09,1.14,.28]],l:[[.03,1.18,-.25],[.24,1.09,-.1]],w:[[.09,1.14,.28],[.6,1.13,.25]]},
      raise:{r:[[.03,1.55,.34],[.0,1.84,.28]],l:[[.03,1.18,-.25],[.24,1.09,-.1]],w:[[.0,1.84,.28],[.13,2.12,.27]]},
      carry:{r:[[-.06,1.17,.28],[.18,1.11,.25]],l:[[.03,1.18,-.25],[.24,1.09,-.1]],w:[[.18,1.11,.25],[.2,1.4,.24]]},
      draw:{r:[[-.24,1.42,.24],[.03,1.43,.09]],l:[[.32,1.41,-.17],[.58,1.42,-.05]],w:[[.58,1.42,-.05],[.03,1.43,.02]]}
    }[arm]
    for(const [side,a] of [[1,holds.r],[-1,holds.l]]){
      const s=[0,1.41,.185*side],look=o.sleeves==='bare'?skin:cloth(o.sleeves||(o.armour?o.coat:o.coat)),[e,h]=a,m=e.map((v,i)=>v+(h[i]-v)*.62)
      tube([s,e],[.062,.05],look,{steps:6});tube([e,h],[.05,.034],o.sleeves==='bare'||o.half?skin:look,{steps:5});if(o.half)tube([s,e.map((v,i)=>s[i]+(v-s[i])*.7)],[.068,.062],look)
      ball(e,[.0505,.052,.0505],o.half?skin:look,{n:12})
      if(o.cuffs)tube([m,e.map((v,i)=>v+(h[i]-v)*.93)],[.05,.052],cloth(o.cuffs))
      ball(h,[.042,.042,.036],o.gloves?cloth(o.gloves):skin,{n:12})
    }
    if(o.arms)weapon(k,o.arms,...holds.w)
    if(o.spare)for(let i=0;i<o.spare;i++)bar([holds.l[1][0]-.03,holds.l[1][1]-.5,holds.l[1][2]+.05+i*.02],[holds.l[1][0]+.05+i*.03,holds.l[1][1]+.75,holds.l[1][2]+.03+i*.03],.008,ash,.008,6)
    if(o.shield)shield(k,o.shield,o,[holds.l[1][0]+.03,holds.l[1][1]+(o.shieldUp??.02),holds.l[1][2]],[0,o.shieldTurn??.35,0])
    if(o.slung)bar([-.17,.85,.12],[-.13,1.75,-.12],.02,walnut,.012,8)
    if(o.quiver){bar([-.17,1.05,.1],[-.17,1.5,-.08],.05,hide,.055,12);for(let i=0;i<5;i++)bar([-.17+roll()*.05-.02,1.45,-.07+roll()*.05-.02],[-.17+roll()*.05-.02,1.62,-.13+roll()*.05-.02],.005,white,.012,5)}
    if(o.grenades)for(const s of [-1,1])for(let i=0;i<2;i++){bar([.12,.88,(.05+i*.05)*s],[.12,1.02,(.05+i*.05)*s],.009,ash,.009,6);bar([.12,1.02,(.05+i*.05)*s],[.12,1.1,(.05+i*.05)*s],.026,gun,.026,8)}
    // Head
    at([.012,1.615,0],[0,0,lean*.8],()=>{
      tube([[-.012,-.15,0],[0,-.05,0]],[.052,.05],skin);ball([0,0,0],[.098,.122,.083],skin,{n:24});ball([.052,-.062,0],[.045,.05,.05],skin);tube([[.093,.028,0],[.115,-.018,0]],[.01,.018],skin,{n:8})
      for(const s of [-1,1]){ball([.088,.018,.033*s],[.012,.008,.013],['#2a1d16','skin'],{n:8});ball([-.0,-.005,.084*s],[.02,.03,.01],skin,{n:8})}
      const hair=[o.hair||'#4b3020','fur'];if(!['bare'].includes(o.head))ball([-.02,.005,0],[.09,.105,.087],hair)
      if(o.beard)ball([.05,-.085,0],[.05,.055,.056],hair);if(o.moustache)for(const s of [-1,1])tube([[.104,-.035,0],[.096,-.044,.04*s]],[.011,.004],hair,{n:6})
      headgear(k,o.head,o)
    })
  })
}

function horse(k,o,seed=1){
  const {tube,ball,loft,oval,bar,box,at}=k,coat=[o.horse||'#5d3a22','fur'],dark=[o.mane||'#1d1511','fur'],pace=o.pace||'walk'
  tube([[-.88,1.2,0],[-.72,1.22,0],[-.38,1.17,0],[.1,1.13,0],[.5,1.17,0],[.72,1.24,0]],[[.1,.13],[.25,.29],[.275,.31],[.28,.31],[.24,.31],[.13,.19]],coat,{n:18})
  tube([[.52,1.26,0],[.78,1.52,0],[.97,1.82,0],[1.04,1.95,0]],[[.17,.24],[.12,.18],[.085,.125],[.07,.09]],coat,{n:16})
  tube([[.98,1.97,0],[1.13,1.88,0],[1.29,1.68,0],[1.36,1.58,0]],[[.075,.1],[.085,.115],[.056,.075],[.046,.05]],coat,{n:14})
  for(const s of [-1,1]){tube([[1.0,2.02,.045*s],[1.02,2.13,.055*s]],[.026,.004],coat,{n:8});ball([1.13,1.92,.075*s],.016,black,{n:8});ball([1.36,1.58,.03*s],.012,black,{n:6})}
  tube([[1.05,2.03,0],[.86,1.86,0],[.66,1.62,0],[.5,1.44,0]],[[.018,.05],[.03,.08],[.03,.09],[.02,.03]],dark,{n:8});tube([[-.92,1.28,0],[-1.08,1.18,0],[-1.12,.85,0],[-1.06,.5,0]],[.04,.07,.08,.02],dark,{n:10})
  const legs=pace==='gallop'?[[[.55,1.0],[.95,.86],[1.28,.62],[1.42,.5]],[[.5,1.0],[.72,.7],[.98,.48],[1.1,.36]],[[-.7,1.05],[-.95,.72],[-1.32,.52],[-1.5,.4]],[[-.62,1.05],[-.8,.68],[-1.1,.4],[-1.25,.28]]]:pace==='trot'?[[[.55,1.0],[.8,.76],[.72,.42],[.62,.3]],[[.52,1.0],[.54,.62],[.5,.24],[.53,.07]],[[-.7,1.05],[-.66,.68],[-.9,.36],[-.98,.22]],[[-.66,1.05],[-.8,.66],[-.72,.28],[-.66,.07]]]:[[[.55,1.0],[.62,.64],[.66,.26],[.72,.07]],[[.52,1.0],[.5,.62],[.44,.25],[.42,.07]],[[-.7,1.05],[-.82,.66],[-.74,.28],[-.66,.07]],[[-.66,1.05],[-.86,.64],[-.92,.28],[-.94,.07]]]
  legs.forEach((leg,i)=>{const z=i%2?-.15:.15;tube(leg.map(([x,y])=>[x,y,z]),i>1?[[.1,.15],[.06,.075],[.036,.044],[.044,.05]]:[[.085,.12],[.055,.065],[.034,.04],[.042,.048]],coat,{n:12});const [x,y]=leg[3];bar([x,y,z],[x+(pace==='gallop'?i>1?-.05:.06:.03),y-.07,z],.046,black,.06,12);if(o.socks)ball([x,y+.05,z],[.05,.07,.045],['#e9e5da','fur'],{n:10})})
  if(o.cloth){loft([oval(-.05,1.5,0,.34,.16),oval(-.07,1.33,0,.42,.3),oval(-.1,1.02,0,.46,.315)].map(r=>r.map(([x,y,z])=>[x,y-(x<-.3?.06:0),z])),cloth(o.cloth),{smooth:true});if(o.clothTrim)k.at([0,0,0],[],()=>{const r=oval(-.1,1.03,0,.468,.322,40);r.forEach((p,i)=>bar([p[0],p[1]-(p[0]<-.3?.06:0),p[2]],[r[(i+1)%40][0],r[(i+1)%40][1]-(r[(i+1)%40][0]<-.3?.06:0),r[(i+1)%40][2]],.02,cloth(o.clothTrim),.02,5))})}
  if(!o.noSaddle)tube([[-.28,1.52,0],[-.05,1.47,0],[.18,1.53,0]],[[.15,.05],[.16,.04],[.12,.05]],hide)
  if(o.horseArmour){loft([oval(-.05,1.52,0,.75,.18),oval(-.05,1.3,0,.86,.33),oval(-.05,.85,0,.85,.36)],o.horseArmour,{smooth:true});tube([[.5,1.26,0],[.78,1.53,0],[.98,1.85,0]],[[.2,.27],[.14,.2],[.1,.14]],o.horseArmour);tube([[1.03,1.98,0],[1.15,1.9,0],[1.29,1.71,0]],[[.09,.1],[.095,.125],[.065,.085]],o.horseArmour)
    for(let r=0;r<4;r++)for(let i=0;i<26;i++){const a=i/26*Math.PI*2+r*.12,q=.9+r*.12;ball([-.05+(.865-r*.005)*Math.cos(a),q,(.365-r*.008)*Math.sin(a)],[.05,.045,.03],bronze,{n:6})}}
  const rein=[hide[0],'leather'];for(const s of [-1,1]){tube([[1.33,1.62,.05*s],[.8,1.5,.17*s],[.36,1.66,.05*s]],[.008,.008,.008],rein,{n:5});bar([1.3,1.7,.056*s],[1.08,2.0,.075*s],.009,rein,.009,5)}
  tube([[1.24,1.77,-.075],[1.28,1.8,0],[1.24,1.77,.075]],[.009,.009,.009],rein,{n:5});tube([[.58,1.5,-.19],[.72,1.22,-.14],[.77,1.16,0],[.72,1.22,.14],[.58,1.5,.19]],[.013,.013,.013,.013,.013],rein,{n:6})
}

/** Builds a unit of src/land/unitForms.js. */
export function buildUnit(form){
  const k=landKit(),scale=5
  form.figures.forEach(([x,z,change={},turn=0],i)=>{
    const o={...form.dress,...change}
    k.at([x,o.up||0,z],[0,turn,0],()=>{
      if(form.mounted&&!o.onFoot){horse(k,o,i+1);k.at([0,.62+(o.pace==='gallop'?.03:0),0],[],()=>figure(k,o,'ride',i+1))}
      else figure(k,o,o.pose,i+1)
    })
  })
  return k.made(scale)
}
