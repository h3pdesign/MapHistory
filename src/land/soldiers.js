import {landKit,dice} from './kit.js'
import {blade,firearm,foot,hand,head,point,shell} from './bodyParts.js'

// Soldiers as painted figures on a base, in groups of one to six. The dress of each unit stands in src/land/unitForms.js.
// A figure looks towards +x, its right hand is at +z. It is 1.75 m tall.
const skin=['#c99473','skin'],steel=['#aeb4b8','metal'],bronze=['#b98a43','metal'],brass=['#d0a545','metal'],gun=['#3c4145','metal'],walnut=['#5a3822','wood'],ash=['#9a7447','wood'],black=['#1b1b1d','leather'],hide=['#6d4526','leather'],white=['#e9e5da','cloth']
const cloth=c=>Array.isArray(c)?c:[c,'cloth']

/** Poses: places of the hands [right, left] and elbows, and the legs. */
const poses={
  stand:{legs:[[[0,.92,.074],[.03,.5,.11],[0,.08,.12]],[[0,.92,-.074],[.05,.5,-.1],[.03,.08,-.12]]]},
  step:{legs:[[[0,.91,.074],[.02,.5,.1],[-.2,.1,.11]],[[0,.91,-.074],[.2,.53,-.1],[.24,.08,-.11]]]},
  charge:{lean:.16,legs:[[[.12,.86,.09],[.03,.46,.13],[-.34,.12,.14]],[[.13,.86,-.09],[.32,.55,-.12],[.38,.08,-.13]]]},
  kneel:{low:.4,legs:[[[0,.5,.075],[.08,.1,.13],[-.36,.07,.14]],[[0,.52,-.085],[.38,.5,-.12],[.36,.08,-.13]]]},
  ride:{legs:[[[0,.92,.14],[.27,.68,.3],[.12,.28,.33]],[[0,.92,-.14],[.27,.68,-.3],[.12,.28,-.33]]]}
}

function headgear(k,kind,o){
  const {ball,box,tube,loft,oval,turned,bar,at}=k,c=o.hat||'#1b1b1d',trim=o.trim||'#e9e5da'
  // Seen from the middle of the head, which measures 0.1 by 0.125 by 0.085.
  const cap=(r,look,to=Math.PI*.5,y=0)=>ball([0,y,0],r,look,{to,n:40}),tuft=(u,w)=>.0035*Math.sin(u*60+w*3)+.002*Math.sin(w*7+u*23),plume=(places,radii,colour)=>tube(places,radii,[colour,'fur'],{n:14,steps:9,relief:tuft})
  const furry=(places,radii,colour)=>tube(places,radii,[colour,'fur'],{n:56,steps:12,relief:(u,w)=>.0035*Math.sin(w*17+u*31)+.0025*Math.sin(w*29-u*47)})
  const brim=(a,b,look,y=.03,tilt=0,thick=.008)=>at([0,y,0],[0,0,tilt],()=>loft([oval(0,-thick,0,a,b,44),oval(0,thick,0,a,b,44)],look))
  const crest=(look,h=.09,back=-.17)=>tube([[.11,.12,0],[.04,.18,0],[-.07,.17,0],[-.15,.07,0],[back,-.08,0]],[[.016,.02],[.018,h*.55],[.018,h*.6],[.018,h*.5],[.012,.02]],look,{n:18,steps:14,relief:(u,w)=>(.004*Math.sin(u*150)+.002*Math.sin(u*61))*Math.abs(Math.sin(w))})
  /** A plate with an eagle or a crown in relief. */
  const eagle=(place,size,look,tilt=0)=>at(place,[0,0,tilt],()=>{const w=size[2]/2,h=size[1]/2,x=size[0]/2+.001;k.pad([0,0,0],size,look,[],.004);ball([x,-.05*h,0],[.005,.36*h,.22*w],look,{n:14});ball([x+.002,.42*h,.05*w],[.004,.14*h,.13*w],look,{n:10});for(const s of [-1,1]){for(let i=0;i<4;i++)tube([[x,.12*h,.12*w*s],[x+.001,(.42-i*.12)*h,(.5+i*.06)*w*s],[x,(-.05-i*.13)*h,(.74-i*.12)*w*s]],[.003,.0035,.0012],look,{n:5});bar([x,-.35*h,.1*w*s],[x,-.62*h,.26*w*s],.003,look,.002,5)}for(const y of [-1,1])for(const z of [-1,1])ball([x-.001,.84*h*y,.84*w*z],.003,look,{n:6})})
  const cheeks=look=>at([.004,-.027,0],[],()=>shell(k,look,-.125,.05,(y,a)=>{const mid=1.0+.12*Math.sin((y+.03)*45),wide=.46-Math.max(0,-.06-y)*4;return Math.min(1,Math.max(0,.5+(wide-Math.abs(a-mid))*7))*Math.min(1,Math.max(0,.5+(y+.112)*120))},.012))
  const kinds={
    corinthian(){cap([.113,.128,.1],bronze,Math.PI*.5,.03);shell(k,bronze,-.128,.075,(y,a,z)=>{const nose=z<.0075+Math.max(0,.02-y)*.05&&y>-.028&&y<.05,eye=((z-.031)/.021)**2+((y-.014)/.0135)**2<1,slit=z<.0095+Math.max(0,-.05-y)*.12&&y<-.02,low=y<-.112+.05*Math.min(1,Math.max(0,a-1.1));return a<1.9||y>-.07?(nose||!eye&&!slit&&!low?1:0):0},.02);tube([[-.1,-.05,-.06],[-.135,-.075,0],[-.1,-.05,.06]],[[.012,.03],[.012,.034],[.012,.03]],bronze,{n:12});if(o.plume)crest([o.plume,'fur'])},
    pilos(){turned([[-.0,.118],[.05,.112],[.12,.075],[.19,.012],[.2,0]],bronze,{turn:[0,0,Math.PI/2]});brim(.13,.12,bronze,.005)},
    phrygian(){cap([.12,.15,.106],bronze,Math.PI*.5,.018);ball([-.005,.13,0],[.075,.08,.045],bronze);ball([.035,.18,0],[.05,.035,.035],bronze);cheeks(bronze);if(o.plume)crest([o.plume,'fur'],.06)},
    boeotian(){cap([.12,.14,.106],bronze);brim(.19,.165,bronze,.0,-.08);if(o.plume)plume([[-.02,.14,0],[-.06,.2,0],[-.15,.12,0]],[.012,.03,.012],o.plume)},
    petasos(){cap([.115,.13,.102],cloth(c));brim(.22,.2,cloth(c),.02,-.05)},
    bare(){if(o.band)shell(k,cloth(o.band),.048,.09,(y,a)=>y>.054+a*-.006&&y<.074-a*.006?1:0,.017)},
    wolf(){cap([.12,.145,.106],bronze);tube([[.13,.06,0],[.06,.17,0],[-.08,.15,0],[-.16,0,0],[-.18,-.25,0]],[[.035,.02],[.09,.03],[.12,.03],[.14,.03],[.16,.02]],['#7c6a55','fur']);for(const s of [-1,1])tube([[.0,.17,.05*s],[-.01,.23,.065*s]],[.025,.005],['#6a5947','fur'])},
    montefortino(){cap([.12,.145,.106],bronze);brim(.145,.112,bronze,.0);bar([0,.14,0],[0,.18,0],.014,bronze);cheeks(bronze);if(o.plume)for(const z of [-.035,0,.035])plume([[0,.15,z],[-.01,.32,z*1.4],[-.05,.48,z*2]],[.008,.016,.004],o.plume);else plume([[0,.17,0],[-.05,.2,0],[-.13,.1,0]],[.01,.03,.01],'#2b1c14')},
    galea(){const m=o.helmet||steel;cap([.122,.15,.108],m);brim(.135,.112,m,.012);loft([oval(-.09,-.005,0,.07,.1),oval(-.13,-.06,0,.09,.115)],m);box([.12,.03,0],[.03,.012,.17],bronze);cheeks(m);if(o.plume)crest([o.plume,'fur'])
      if(o.across)tube([[0,-.02,-.15],[0,.14,-.13],[0,.21,0],[0,.14,.13],[0,-.02,.15]],[[.02,.02],[.045,.02],[.05,.02],[.045,.02],[.02,.02]],[o.across,'fur'],{across:[0,1,0]})},
    bearhead(){kinds.galea();tube([[.17,.09,0],[.08,.18,0],[-.07,.17,0],[-.15,0,0],[-.18,-.3,0]],[[.045,.035],[.095,.04],[.125,.04],[.16,.04],[.2,.03]],['#5b4128','fur']);for(const s of [-1,1])ball([0,.215,.075*s],.028,['#4d3621','fur'])},
    mask(){const m=steel;turned([[-.13,.118],[-.06,.121],[0,.122],[.045,.119],[.08,.111],[.11,.098],[.14,.078],[.165,.055],[.185,.03],[.2,.0]],m,{turn:[0,0,Math.PI/2]});k.ring([0,.03,0],.122,.006,brass,[Math.PI/2,0,0],40);tube([[.114,.09,0],[.128,.01,0],[.138,-.035,0],[.126,-.045,0]],[[.008,.007],[.01,.01],[.012,.016],[.006,.012]],m,{n:12,across:[1,0,0]});for(const s of [-1,1]){tube([[.119,.012,.025*s],[.108,.016,.052*s],[.092,.01,.077*s]],[[.004,.004],[.006,.009],[.004,.004]],['#0b0b0c','rubber'],{n:10});k.ring([.107,.014,.052*s],.022,.003,brass,[0,Math.PI/2-.52*s,0],22);for(let i=0;i<5;i++)ball([.108-i*.0,-.06-i*.013,(.05-i*.004)*s],.0035,black,{n:6})}if(o.plume)plume([[0,.19,0],[-.03,.3,0],[-.12,.24,0]],[.01,.03,.01],o.plume);tube([[0,-.115,0],[0,-.16,0],[0,-.215,0]],[[.119,.119],[.14,.135],[.185,.155]],['#a9aeb2','mail'],{n:44,steps:8})},
    tricorne(){cap([.115,.13,.1],cloth(c),Math.PI*.5,.03);for(let i=0;i<3;i++){const a=i*Math.PI*2/3;at([0,.05,0],[0,a+Math.PI,0],()=>{loft([[[.075,0,-.17],[.085,0,-.17],[.085,0,.17],[.075,0,.17]],[[.105,.1,-.12],[.115,.1,-.12],[.115,.1,.12],[.105,.1,.12]]],cloth(c));bar([.11,.1,-.12],[.11,.1,.12],.007,cloth(trim),.007,6)})}if(o.pompon)ball([.03,.16,-.12],.022,cloth(o.pompon));queue()},
    mitre(){const m=o.plate||brass;loft([[[.1,.02,-.09],[.112,.02,0],[.1,.02,.09],[.09,.02,0]],[[.085,.16,-.075],[.098,.16,0],[.085,.16,.075],[.078,.16,0]],[[.055,.29,-.018],[.065,.31,0],[.055,.29,.018],[.05,.3,0]]],m);for(const s of [-1,1])tube([[.1,.02,.09*s],[.086,.16,.076*s],[.058,.3,.016*s]],[.005,.005,.004],m,{n:7});ball([.108,.1,0],[.006,.03,.02],m,{n:14});for(const s of [-1,1])tube([[.108,.105,.012*s],[.103,.135,.038*s],[.098,.11,.05*s]],[.005,.007,.002],m,{n:7});k.ring([.099,.185,0],.017,.004,m,[0,Math.PI/2-.1,.2],18);tube([[.112,.045,-.08],[.12,.05,0],[.112,.045,.08]],[.006,.006,.006],m,{n:7});loft([oval(-.01,.02,0,.105,.1),oval(-.02,.14,0,.085,.08),oval(.03,.28,0,.02,.02)],cloth(o.bag||'#a02a26'),{smooth:true});turned([[0,.112],[.05,.108]],cloth(o.band||c),{centre:[-.005,.015,0],turn:[0,0,Math.PI/2]});ball([.05,.32,0],.026,cloth(o.pompon||'#e9e5da'));queue()},
    kolback(){furry([[0,.01,0],[0,.13,0],[0,.205,0],[0,.215,0]],[[.107,.117],[.117,.127],[.117,.127],[.1,.11]],c);if(o.bag)tube([[0,.21,0],[-.05,.24,.05],[-.06,.16,.15],[-.05,.05,.15]],[.05,.055,.04,.01],cloth(o.bag));if(o.plume)plume([[.03,.2,-.1],[.03,.33,-.11],[.02,.42,-.11]],[.012,.022,.012],o.plume);queue()},
    bonnet(){loft([oval(0,.03,0,.112,.1),oval(0,.06,0,.15,.14),oval(0,.1,0,.14,.13),oval(0,.115,0,.05,.05)],cloth('#22304f'),{smooth:true});turned([[0,.115],[.03,.114]],cloth('#a02a26'),{centre:[0,.02,0],turn:[0,0,Math.PI/2]});ball([0,.12,0],.024,cloth('#a02a26'))},
    sheepskin(){furry([[0,.0,0],[0,.16,0],[0,.27,0],[0,.29,0]],[[.107,.116],[.114,.122],[.094,.104],[.06,.06]],c);if(o.bag)tube([[0,.28,0],[-.05,.3,.06],[-.06,.18,.14]],[.05,.05,.01],cloth(o.bag))},
    bearskin(){furry([[0,.018,0],[.01,.13,0],[.004,.26,0],[-.012,.35,0],[-.02,.38,0]],[[.108,.118],[.138,.148],[.137,.147],[.105,.112],[.05,.05]],'#1b1612');at([.004,.02,0],[],()=>{eagle([.148,.095,0],[.014,.12,.12],brass,-.14)});if(o.plume)plume([[.0,.12,-.14],[.02,.3,-.17],[.02,.44,-.16]],[.014,.028,.014],o.plume);if(o.cord)tube([[.13,.24,-.09],[.16,.17,0],[.12,.13,.11]],[.009,.009,.009],cloth(o.cord),{n:6})},
    shako(){const h=o.tall||.19;turned([[.0,.108],[.03,.11],[h,o.bell?.142:.116],[h+.008,o.bell?.142:.116],[h+.008,0]],cloth(c),{centre:[0,.02,0],turn:[0,0,Math.PI/2]});at([.0,.03,0],[0,0,-.22],()=>loft([oval(.075,-.004,0,.095,.09),oval(.075,.004,0,.095,.09)],black));eagle([.122,.095,0],[.01,.085,.066],o.plate||brass,o.bell?-.16:-.04);if(o.cord)for(const s of [-1,1])tube([[.115,.15,.04*s],[.13,.08,0]],[.007,.007],cloth(o.cord),{n:6});if(o.plume)plume([[.09,h,0],[.1,h+.1,0],[.09,h+.17,0]],[.012,.022,.01],o.plume);else if(o.pompon)ball([.11,h+.04,0],.025,cloth(o.pompon));for(const s of [-1,1])bar([.02,.03,.1*s],[.066,-.15,.018*s],.007,o.scales?brass:black,.007,6)},
    dragoon(){cap([.122,.15,.108],o.helmet||steel);at([0,.045,0],[0,0,-.3],()=>loft([oval(.075,-.004,0,.09,.085),oval(.075,.004,0,.09,.085)],black));turned([[0,.123],[.035,.12]],['#241c17','fur'],{centre:[0,.035,0],turn:[0,0,Math.PI/2]});tube([[.13,.12,0],[.07,.2,0],[-.06,.2,0],[-.13,.1,0]],[[.012,.012],[.014,.04],[.014,.04],[.01,.012]],brass);tube([[.1,.21,0],[-.04,.25,0],[-.16,.12,0],[-.2,-.12,0],[-.19,-.3,0]],[[.014,.014],[.022,.03],[.03,.03],[.035,.03],[.02,.02]],['#17130f','fur']);if(o.plume)plume([[0,.08,-.115],[.0,.25,-.14],[0,.4,-.14]],[.011,.024,.012],o.plume);for(const s of [-1,1])bar([.02,.02,.1*s],[.066,-.15,.018*s],.009,brass,.009,6)},
    greys(){furry([[0,.0,0],[.02,.15,0],[.008,.27,0],[0,.31,0]],[[.108,.118],[.132,.15],[.108,.115],[.05,.05]],'#1b1612');tube([[.14,.2,-.09],[.17,.14,0],[.12,.08,.11]],[.009,.009,.009],cloth('#d9a92c'),{n:6});plume([[0,.1,-.13],[-.02,.3,-.15],[-.06,.42,-.1]],[.012,.028,.012],'#e9e5da')},
    czapka(){turned([[.0,.11],[.09,.1]],black,{centre:[0,.02,0],turn:[0,0,Math.PI/2]});at([0,.12,0],[0,Math.PI/4,0],()=>loft([oval(0,0,0,.095,.095),oval(0,.1,0,.16,.16,28,9),oval(0,.11,0,.16,.16,28,9)],cloth(o.hat2||'#8f2440')));eagle([.112,.075,0],[.012,.085,.1],brass);if(o.plume)plume([[.03,.22,-.12],[.03,.38,-.13],[.02,.47,-.13]],[.012,.03,.014],o.plume)},
    landwehr(){loft([oval(0,.03,0,.112,.102),oval(0,.08,0,.125,.115),oval(0,.12,0,.135,.125),oval(0,.13,0,.05,.05)],cloth(c),{smooth:true});turned([[0,.115],[.035,.114]],cloth(o.band||'#a02a26'),{centre:[0,.02,0],turn:[0,0,Math.PI/2]});at([0,.03,0],[0,0,-.25],()=>loft([oval(.07,-.004,0,.085,.08),oval(.07,.004,0,.085,.08)],black));box([.128,.085,0],[.008,.05,.016],brass);box([.128,.09,0],[.008,.016,.045],brass)},
    pickelhaube(){cap([.124,.13,.11],o.cover?cloth(o.cover):black);brim(.14,.108,o.cover?cloth(o.cover):black,.005,-.08);const m=o.cover?cloth(o.cover):brass;turned([[.115,.03],[.13,.018],[.2,.004]],m,{turn:[0,0,Math.PI/2]});if(!o.cover)box([.122,.05,0],[.01,.06,.08],brass);for(const s of [-1,1])bar([.02,.0,.105*s],[.066,-.15,.018*s],.006,black,.006,6)},
    stahlhelm(){const m=[c,'paint'];cap([.128,.135,.112],m,Math.PI*.5,.015);loft([oval(-.0,.02,0,.13,.113),oval(-.0,-.0,0,.15,.125),oval(-.02,-.05,0,.15,.135)].map((r,i)=>i===2?r.map(([x,y,z])=>[x,x>.03?y+.045:y,z]):r),m,{smooth:true});for(const s of [-1,1])bar([.02,-.02,.1*s],[.066,-.15,.018*s],.006,hide,.006,6)},
    para(){cap([.134,.145,.118],[c,'paint'],Math.PI*.51,.016);for(const s of [-1,1])bar([.02*s,-.0,.11*s],[.066,-.15,.018*s],.007,hide,.007,6)},
    kepi(){loft([oval(0,.02,0,.112,.102),oval(.005,.09,0,.105,.097),oval(.02,.125,0,.09,.083)],cloth(c));at([0,.025,0],[0,0,-.2],()=>loft([oval(.075,-.003,0,.085,.075),oval(.075,.003,0,.085,.075)],black));if(o.band)turned([[0,.113],[.03,.112]],cloth(o.band),{centre:[0,.02,0],turn:[0,0,Math.PI/2]})},
    adrian(){const m=[c,'paint'];cap([.122,.135,.11],m,Math.PI*.5,.015);brim(.165,.13,m,.015,-.05,.005);tube([[.1,.1,0],[.03,.158,0],[-.06,.15,0],[-.12,.07,0]],[[.012,.01],[.014,.02],[.014,.02],[.01,.01]],m);for(const s of [-1,1])bar([.02,.0,.1*s],[.066,-.15,.018*s],.006,hide,.006,6);if(o.feathers)plume([[0,.08,.13],[-.05,.1,.2],[-.12,-.02,.2]],[.02,.06,.02],'#14181a')},
    brodie(){cap([.13,.11,.12],[c,'paint'],Math.PI*.5,.035);brim(.185,.165,[c,'paint'],.035,-.04,.005);for(const s of [-1,1])bar([.02,.03,.1*s],[.066,-.15,.018*s],.006,hide,.006,6)},
    alpini(){loft([oval(0,.03,0,.115,.105),oval(0,.1,0,.105,.095),oval(0,.17,0,.09,.08)],cloth(c),{smooth:true});brim(.18,.14,cloth(c),.03,-.1);plume([[.0,.08,-.115],[-.03,.26,-.14],[-.12,.4,-.15]],[.01,.018,.003],'#1c1712')},
    fez(){loft([oval(0,.03,0,.108,.1),oval(0,.15,0,.085,.08)],cloth(c));tube([[0,.155,0],[-.08,.14,.0],[-.1,.04,0]],[.007,.009,.016],cloth(o.tassel||'#1b1b1d'),{n:6})},
    kabalak(){cap([.125,.15,.115],cloth(c),Math.PI*.5,.012);for(const y of [.012,.045,.08])turned([[0,.125-y*.25],[.03,.12-y*.25]],cloth(c),{centre:[0,y,0],turn:[0,0,Math.PI/2]});loft([oval(-.09,-.01,0,.05,.1),oval(-.12,-.12,0,.04,.1)],cloth(c));at([0,.018,0],[0,0,-.12],()=>loft([oval(.07,-.003,0,.085,.08),oval(.07,.003,0,.085,.08)],cloth(c)))},
    fieldcap(){loft([oval(0,.0,0,.113,.104),oval(0,.1,0,.108,.1),oval(-.01,.125,0,.09,.085)],cloth(c));at([0,.02,0],[0,0,-.18],()=>loft([oval(.075,-.003,0,.09,.075),oval(.075,.003,0,.09,.075)],cloth(c)));if(o.badge)ball([.112,.075,0],.013,o.badge==='star'?['#c8a63c','metal']:brass)},
    peaked(){loft([oval(0,.02,0,.112,.103),oval(0,.06,0,.114,.105),oval(.01,.1,0,.14,.13),oval(.0,.12,0,.12,.115)],cloth(c),{smooth:true});at([0,.03,0],[0,0,-.3],()=>loft([oval(.07,-.003,0,.085,.075),oval(.07,.003,0,.085,.075)],black));ball([.118,.055,0],.012,brass)},
    m1(){cap([.13,.14,.115],[c,'paint'],Math.PI*.54,.012);brim(.145,.118,[c,'paint'],.0,-.03,.004);for(const s of [-1,1])bar([.02,.0,.1*s],[.066,-.15,.018*s],.006,cloth('#6d6a4a'),.006,6)},
    ssh(){cap([.13,.142,.114],[c,'paint'],Math.PI*.5,.02);tube([[0,.022,0],[.002,.012,0],[.005,-.008,0]],[[.115,.132],[.119,.137],[.126,.144]],[c,'paint'],{n:44});for(const s of [-1,1])bar([.02,.0,.1*s],[.066,-.15,.018*s],.006,hide,.006,6)},
    type90(){cap([.128,.15,.112],[c,'paint'],Math.PI*.5,.01);loft([oval(0,.012,0,.129,.113),oval(0,-.005,0,.146,.127)],[c,'paint']);ball([.126,.055,0],.014,['#c8a63c','metal']);for(const s of [-1,1])bar([.02,.0,.1*s],[.066,-.15,.018*s],.006,cloth('#8a7b52'),.006,6);if(o.flap)loft([oval(-.09,.0,0,.03,.11),oval(-.12,-.14,0,.02,.1)],cloth(o.flap))},
    slouch(){loft([oval(0,.03,0,.114,.104),oval(0,.1,0,.108,.098),oval(0,.15,0,.085,.07)],cloth(c),{smooth:true});brim(.2,.17,cloth(c),.03,-.03);turned([[0,.117],[.03,.115]],cloth(o.band||'#6b6243'),{centre:[0,.035,0],turn:[0,0,Math.PI/2]})}
  }
  const queue=()=>{if(o.queue!==false)tube([[-.08,.0,0],[-.13,-.08,0],[-.12,-.28,0]],[.05,.03,.016],[o.wig||'#d9d4c8','fur'],{n:12,steps:8,relief:(u,w)=>.003*Math.sin(u*50+w*2)}),ball([-.128,-.1,0],[.03,.012,.03],black,{n:10})}
  // Hats and helmets sit above the brows. These cover the face or lie close to the head.
  ;['corinthian','bare','mask'].includes(kind)?kinds[kind]():at([-.004,.027,0],[0,0,.03],kinds[kind])
}

function weapon(k,kind,hand,other){
  const {bar,box,tube,ball,turned,frame,pad,ring}=k,u=other.map((v,i)=>v-hand[i]),far=Math.hypot(...u),along=d=>hand.map((v,i)=>v+u[i]/far*d)
  // The hands hold the weapon at two places. It is drawn lying along x, with the first hand at the origin and its upper side to the sky or the front.
  const held=draw=>frame(hand,u,[.6,1,0],draw),shaft=(back,front,r,look=ash)=>bar([-back,0,0],[front,0,0],r,look,r*.85,10)
  const gunLike=o=>held(()=>firearm(k,o)),grip=(from,to,r,look)=>turned([[from,0],[from,r*.8],[(from+to)/2,r],[to,r*.85],[to,0]],look,{n:12}),wound=(from,to,r,n=7)=>{for(let i=0;i<n;i++)ring([from+(to-from)*(i+.5)/n,0,0],r,.0016,brass,[0,Math.PI/2,0],12)}
  const guard=()=>tube([[-.05,-.002,0],[-.01,-.052,0],[.05,-.055,0],[.085,-.012,0]],[.0045,.005,.006,.006],brass,{n:7})
  const kinds={
    spear(){shaft(1,1.3,.013);point(k,1.3,.26,.026);turned([[-1.14,.001],[-1.06,.012],[-.98,.015],[-.98,0]],bronze,{n:12});for(const x of [-.05,.0,.05,.1])ring([x,0,0],.0145,.003,hide,[0,Math.PI/2,0],12)},
    sarissa(){shaft(1.3,3.9,.017);point(k,3.9,.3,.026);turned([[-1.6,.001],[-1.42,.013],[-1.28,.019],[-1.28,0]],bronze,{n:12});turned([[1.25,.0],[1.25,.02],[1.42,.02],[1.42,0]],bronze,{n:14})},
    lance(){shaft(.95,1.65,.015);point(k,1.65,.22,.022);bar([-1.03,0,0],[-.95,0,0],.004,steel,.015,8);for(const s of [-1,1])bar([1.28,.013*s,0],[1.62,.012*s,0],.0035,steel,.0035,6);tube([[-.03,-.012,0],[-.06,-.1,.02],[.0,-.13,.02],[.05,-.012,0]],[.004,.004,.004,.004],white,{n:6})},
    pike(){shaft(.9,2.1,.015,['#2b2724','wood']);point(k,2.1,.2,.02);for(const s of [-1,1])bar([1.75,.013*s,0],[2.05,.012*s,0],.0035,steel,.0035,6)},
    javelin(){shaft(.55,.75,.009);point(k,.75,.17,.016);for(const x of [-.03,.0,.03])ring([x,0,0],.0105,.0025,hide,[0,Math.PI/2,0],10)},
    pilum(){shaft(.6,.56,.014);turned([[.5,.014],[.56,.024],[.64,.024],[.68,.008]],ash,{n:4});for(const x of [.58,.62])ball([x,.022,0],.005,steel,{n:7});bar([.62,0,0],[1.2,0,0],.0058,gun,.005,8);blade(k,[[1.18,.005],[1.21,.013],[1.28,.0005]],.007);bar([-.68,0,0],[-.6,0,0],.003,steel,.013,8)},
    sword(){grip(-.045,.05,.0145,['#d9ceb2','leather']);wound(-.04,.045,.0142,4);ball([-.066,0,0],.024,['#6b4a2b','wood'],{n:14});ball([.066,0,0],[.018,.03,.022],['#6b4a2b','wood'],{n:14});blade(k,[[.08,.025],[.32,.022],[.46,.026],[.56,.018],[.66,.0008]],.0045)},
    sabre(){grip(-.05,.075,.0135,black);wound(-.045,.07,.0135);guard();box([.08,.0,0],[.012,.07,.02],brass);blade(k,[[.08,.0165,0],[.3,.016,.012],[.55,.0155,.004],[.75,.015,-.03],[.88,.008,-.068],[.94,.0008,-.09]],.0035)},
    straight(){grip(-.055,.085,.014,black);wound(-.05,.08,.014);for(const z of [-.03,0,.03])tube([[-.055,-.004,0],[0,-.045,z],[.07,-.04,z*1.3],[.092,-.01,z*.6]],[.004,.0045,.0045,.004],brass,{n:7});ball([.09,0,0],[.01,.046,.038],brass,{n:16});blade(k,[[.09,.0165],[.95,.014],[1.06,.0008]],.0045)},
    musket:()=>gunLike({long:1.52,butt:.42,barrel:steel,flint:true,bands:3,bayonet:.45,kind:'socket',sling:true,stockTo:.88}),
    rifle:()=>gunLike({long:1.27,bayonet:.42,bands:2,magazine:.03,sling:true}),short:()=>gunLike({long:1.1,butt:.34,bands:1,magazine:.035,sling:true,stockTo:.82}),baker:()=>gunLike({long:1.16,butt:.38,flint:true,bands:0,bayonet:.55,kind:'brass',barrel:gun,stockTo:.96}),
    nobayonet:()=>gunLike({long:1.13,bands:2,magazine:.05,sling:true,stockTo:.95}),long99:()=>gunLike({long:1.28,bands:2,bayonet:.4,magazine:.02,sling:true}),needle:()=>gunLike({long:1.3,bands:2,bayonet:.5,kind:'needle',sling:true}),
    smg(){held(()=>{k.pad([-.24,-.03,0],[.2,.1,.036],walnut,[0,0,.12],.012);tube([[-.16,-.012,0],[-.04,-.012,0],[.12,-.005,0],[.2,.0,0]],[[.018,.03],[.017,.022],[.02,.022],[.012,.012]],walnut,{n:12});bar([-.02,.016,0],[.24,.016,0],.019,gun,.019,16);bar([.24,.016,0],[.5,.016,0],.0195,gun,.0195,16);for(let i=0;i<6;i++)for(const s of [-1,1])box([.27+i*.038,.02,.0175*s],[.024,.012,.006],['#0f1011','rubber']);turned([[.09,0],[.09,.074],[.135,.074],[.135,0]],gun,{centre:[0,-.068,0],n:36});turned([[.088,.03],[.14,.03],[.14,0]],steel,{centre:[0,-.068,0]});box([.03,.034,.012],[.02,.008,.012],steel);box([.47,.045,0],[.008,.025,.003],gun);tube([[-.01,-.02,0],[.01,-.046,0],[.05,-.044,0],[.06,-.02,0]],[.003,.003,.003,.003],gun,{n:6})})},
    mp(){held(()=>{bar([-.04,.02,0],[.19,.02,0],.0185,gun,.0185,16);bar([.19,.02,0],[.45,.02,0],.0095,gun,.0085,12);bar([.44,.02,0],[.46,.02,0],.0125,gun,.0125,12);k.pad([.13,-.12,0],[.034,.22,.02],gun,[],.004);k.pad([.13,-.02,0],[.05,.055,.034],gun,[],.006);tube([[-.02,.0,0],[-.045,-.05,0],[-.055,-.095,0]],[[.014,.019],[.015,.019],[.014,.018]],['#3a2017','rubber'],{n:12});for(const s of [-1,1])bar([-.04,.01,.014*s],[-.28,-.02,.014*s],.0045,gun,.0045,7);tube([[-.28,.02,0],[-.295,-.04,0],[-.29,-.09,0]],[[.018,.004],[.02,.004],[.018,.004]],gun,{n:8});k.pad([.06,-.005,0],[.2,.022,.03],['#3a2017','rubber'],[],.008);box([.43,.045,0],[.006,.03,.003],gun);box([.02,.043,0],[.02,.012,.014],gun)})},
    thompson(){held(()=>{tube([[-.36,-.07,0],[-.2,-.045,0],[-.07,-.02,0]],[[.02,.055],[.019,.038],[.016,.02]],walnut,{n:14});k.pad([.06,.012,0],[.26,.05,.034],gun,[],.006);bar([.19,.018,0],[.46,.018,0],.0125,gun,.01,14);for(let i=0;i<9;i++)ring([.205+i*.017,.018,0],.0135,.002,gun,[0,Math.PI/2,0],16);bar([.45,.018,0],[.49,.018,0],.0145,gun,.0145,14);k.pad([.13,-.095,0],[.042,.17,.02],gun,[0,0,-.05],.004);tube([[-.02,-.01,0],[-.045,-.055,0],[-.055,-.1,0]],[[.014,.02],[.015,.019],[.014,.018]],walnut,{n:12});k.pad([.27,-.014,0],[.14,.034,.036],walnut,[],.01);box([.05,.042,0],[.02,.012,.012],steel);box([-.05,.046,0],[.025,.02,.016],gun);box([.47,.04,0],[.006,.022,.003],gun)})},
    lmg(){held(()=>{tube([[-.36,-.06,0],[-.22,-.04,0],[-.08,-.01,0]],[[.021,.06],[.02,.04],[.017,.024]],walnut,{n:14});k.pad([.08,.005,0],[.34,.052,.036],gun,[],.006);bar([.25,.02,0],[.82,.02,0],.0145,gun,.011,16);for(let i=0;i<8;i++)ring([.27+i*.022,.02,0],.0165,.0022,gun,[0,Math.PI/2,0],16);turned([[.8,.011],[.88,.021],[.88,0]],gun,{centre:[0,.02,0]});bar([.25,-.012,0],[.7,-.012,0],.009,gun,.009,10);tube([[.1,.03,0],[.115,.12,0],[.16,.21,0]],[[.0115,.034],[.0115,.034],[.0115,.032]],gun,{n:4});for(const s of [-1,1]){bar([.68,-.0,0],[.74,-.24,.12*s],.006,gun,.006,8);ball([.74,-.245,.12*s],[.022,.006,.014],gun,{n:8})}tube([[-.03,-.02,0],[-.05,-.06,0],[-.06,-.1,0]],[[.013,.018],[.014,.017],[.013,.016]],walnut,{n:12});tube([[.2,.05,0],[.24,.095,0],[.3,.09,0]],[.007,.008,.007],walnut,{n:8})})},
    stickgrenade(){held(()=>{bar([-.1,0,0],[.2,0,0],.0125,ash,.0115,14);turned([[.2,0],[.2,.02],[.21,.0345],[.31,.0345],[.316,.03],[.316,0]],gun,{n:24});turned([[-.115,0],[-.115,.014],[-.095,.014],[-.095,0]],gun,{n:14});box([.26,.036,0],[.07,.004,.012],steel)})},
    kukri(){held(()=>{grip(-.06,.055,.015,walnut);ring([0,0,0],.015,.002,brass,[0,Math.PI/2,0],12);box([.06,0,0],[.012,.034,.02],brass);blade(k,[[.06,.014,0],[.16,.015,.004],[.22,.021,-.01],[.3,.027,-.03],[.37,.018,-.05],[.42,.0008,-.066]],.005)})},
    staff(){held(()=>{tube([[-.35,0,0],[-.1,.008,0],[.15,-.005,0],[.45,.002,0]],[.013,.015,.013,.015],['#6b4a2b','wood'],{n:9,relief:(u,w)=>.0025*Math.sin(u*31)*Math.sin(u*31)});ball([-.36,0,0],.024,['#6b4a2b','wood'])})},
    eagle(){held(()=>{shaft(1.15,1.05,.016);bar([-1.27,0,0],[-1.15,0,0],.002,bronze,.016,10);for(const x of [.35,.55,.75]){turned([[x-.008,.018],[x-.008,.07],[x+.008,.07],[x+.008,.018]],['#e0b64a','metal'],{n:30});turned([[x-.012,0],[x-.012,.03],[x+.012,.03],[x+.012,0]],bronze,{n:20})}})
      const e=along(1.05),g=['#e0b64a','metal'],feathers=(u,w)=>.004*Math.sin(u*40+w*2)
      k.pad([e[0],e[1]+.02,e[2]],[.15,.04,.1],g,[],.008);tube([[e[0]-.05,e[1]+.05,e[2]],[e[0]-.005,e[1]+.12,e[2]],[e[0]+.02,e[1]+.2,e[2]],[e[0]+.03,e[1]+.25,e[2]]],[[.03,.03],[.045,.05],[.035,.036],[.02,.022]],g,{n:16,steps:6,relief:feathers});ball([e[0]+.045,e[1]+.27,e[2]],[.032,.026,.022],g);tube([[e[0]+.07,e[1]+.272,e[2]],[e[0]+.095,e[1]+.266,e[2]],[e[0]+.098,e[1]+.248,e[2]]],[.011,.007,.001],g,{n:8})
      for(const s of [-1,1]){for(let i=0;i<6;i++)tube([[e[0]-.005-i*.008,e[1]+.19-i*.008,e[2]+.03*s],[e[0]-.03-i*.006,e[1]+.33-i*.022,e[2]+(.1+i*.018)*s],[e[0]-.04-i*.006,e[1]+.49-i*.045,e[2]+(.07+i*.034)*s]],[[.01,.02],[.007,.02],[.003,.006]],g,{n:7});bar([e[0],e[1]+.06,e[2]+.025*s],[e[0]+.02,e[1]+.03,e[2]+.03*s],.01,g,.014,8)}},
    bow(){const h=hand;tube([[h[0]-.13,h[1]+.68,h[2]],[h[0]-.16,h[1]+.62,h[2]],[h[0]+.02,h[1]+.36,h[2]],[h[0]+.05,h[1],h[2]],[h[0]+.02,h[1]-.36,h[2]],[h[0]-.16,h[1]-.62,h[2]],[h[0]-.13,h[1]-.68,h[2]]],[[.005,.004],[.008,.006],[.016,.009],[.014,.014],[.016,.009],[.008,.006],[.005,.004]],walnut,{n:12,steps:7});for(let i=-4;i<5;i++)ring([h[0]+.05,h[1]+i*.012,h[2]],.0145,.003,hide,[Math.PI/2,0,0],14)
      for(const s of [-1,1])bar([h[0]-.16,h[1]+.62*s,h[2]],other,.0018,white,.0018,6);frame(other,h.map((v,i)=>v+(i===0?.1:0)-other[i]),[0,1,0],()=>{const l=Math.hypot(...h.map((v,i)=>v+(i===0?.1:0)-other[i]));bar([0,0,0],[l,0,0],.0042,ash,.0042,8);blade(k,[[l,.004],[l+.02,.011],[l+.065,.0005]],.005);for(let i=0;i<3;i++){const a=i*2.094;k.loft([-.0008,.0008].map(d=>[[.02,.004],[.04,.017],[.1,.014],[.125,.004]].map(([x,q])=>[x,q*Math.cos(a)-d*Math.sin(a),q*Math.sin(a)+d*Math.cos(a)])),white)}})},
    sling(){const e=[hand[0]-.5,hand[1]+.33,hand[2]+.05];for(const d of [-.012,.012])tube([[hand[0],hand[1]+d,hand[2]],[hand[0]-.22,hand[1]+.2+d,hand[2]+.06],[e[0],e[1]+d,e[2]]],[.0035,.0035,.0035],hide,{n:7,steps:7});tube([[e[0]+.05,e[1],e[2]],[e[0]-.01,e[1]-.024,e[2]],[e[0]-.07,e[1]+.005,e[2]]],[[.012,.006],[.028,.006],[.012,.006]],hide,{n:10});ball([e[0]-.01,e[1]+.004,e[2]],[.03,.02,.02],['#77777a','iron'])}
  }
  ;['spear','sarissa','lance','pike','javelin','pilum','sword','sabre','straight'].includes(kind)?held(kinds[kind]):kinds[kind]()
}

function shield(k,kind,o,centre,turn){
  const {at,ball,loft,box,oval,ring}=k,face=[o.shieldColour||'#8f2a23','paint'],mark=[o.mark||'#d9b04a',o.markFinish||'paint']
  at(centre,turn,()=>{
    if(kind==='round'){const r=o.shieldSize||.45;ball([-.05,0,0],[r,.15,r],o.shieldLook||face,{turn:[0,0,-Math.PI/2],to:Math.PI*.5,n:52});ring([-.05,0,0],r,.022,bronze,[0,Math.PI/2,0],56);ring([-.025,0,0],r*.93,.005,bronze,[0,Math.PI/2,0],56);for(let i=0;i<32;i++){const a=i/32*Math.PI*2;ball([-.028,r*.965*Math.cos(a),r*.965*Math.sin(a)],.006,bronze,{n:6})}
      if(o.emblem==='lambda')for(const s of [-1,1])box([.1,.02,.095*s],[.02,.44,.06],mark,[-.42*s,0,0])
      if(o.emblem==='star'){const dome=d=>-.05+.15*Math.sqrt(1-(d/r)**2),star=['#8d5f22','metal'];for(let i=0;i<16;i++){const end=r*(i%2?.46:.72);at([0,0,0],[i*Math.PI/8,0,0],()=>loft([.05,.3,.55,.8,1].map(t=>{const d=end*t,w=Math.max(.0008,.036*(1-t)),x=dome(d);return [[x-.004,d,-w],[x+.001,d,-w],[x+.006,d,0],[x+.001,d,w],[x-.004,d,w]]}),star))}ball([dome(0),0,0],[.014,.042,.042],star,{n:28})}
      if(o.emblem==='owl'){ball([.095,.0,0],[.02,.16,.1],mark);ball([.1,.17,0],[.02,.085,.095],mark);for(const s of [-1,1]){k.ring([.116,.18,.04*s],.027,.006,black,[0,Math.PI/2,0],24);ball([.118,.18,.04*s],.012,black);k.tube([[.108,.1,.07*s],[.108,-.03,.105*s],[.1,-.17,.05*s]],[[.007,.012],[.01,.022],[.004,.004]],black,{n:8});k.bar([.1,-.15,.03*s],[.09,-.23,.04*s],.009,mark,.012,8);for(let i=0;i<3;i++)k.bar([.115,.05-i*.05,.012*s],[.112,.035-i*.05,.045*s],.004,black,.003,6)}k.bar([.122,.165,0],[.128,.135,0],.012,black,.002,8)}
      if(o.emblem==='boss')ball([.09,0,0],[.04,.08,.08],bronze)}
    if(kind==='pelta')loft([-.012,.012].map(x=>Array.from({length:72},(_,i)=>{const a=i/72*Math.PI*2,y=Math.sin(a)*.3,z=Math.cos(a)*.34,b=y>.02?y*(.35+Math.abs(z)*1.9):y;return [x,b,z]})),face)
    if(kind==='scutum'||kind==='ovalscutum'){
      const H=kind==='scutum'?.52:.62,W=kind==='scutum'?.4:.38,bend=z=>.13-z*z*.85,pts=(d,s)=>{const out=[],edge=kind==='scutum'?q=>[Math.sign(Math.cos(q))*Math.min(1,Math.abs(Math.cos(q))*1.42),Math.sign(Math.sin(q))*Math.min(1,Math.abs(Math.sin(q))*1.42)]:q=>[Math.cos(q),Math.sin(q)];for(let i=0;i<40;i++){const [a,b]=edge(i/40*Math.PI*2);out.push([bend(a*W*s)+d,b*H*s,a*W*s])}return out}
      const grid=(d,look,s=1)=>{const n=26;for(let i=0;i<n;i++){const z0=-W*s+i*2*W*s/n,z1=z0+2*W*s/n,h=z=>kind==='scutum'?H*s:H*s*Math.sqrt(Math.max(0,1-(z/(W*s))**2));loft([[[bend(z0)+d-.012,-h(z0),z0],[bend(z0)+d,-h(z0),z0],[bend(z1)+d,-h(z1),z1],[bend(z1)+d-.012,-h(z1),z1]],[[bend(z0)+d-.012,h(z0),z0],[bend(z0)+d,h(z0),z0],[bend(z1)+d,h(z1),z1],[bend(z1)+d-.012,h(z1),z1]]],look)}}
      grid(0,face)
      if(kind==='scutum'){for(const y of [-H,H])for(let i=0;i<12;i++){const z=-W+i*W/6;k.bar([bend(z)-.006,y,z],[bend(z+W/6)-.006,y,z+W/6],.012,brass,.012,6)}for(const z of [-W,W])k.bar([bend(z)-.006,-H,z],[bend(z)-.006,H,z],.012,brass,.012,6)
        for(const s of [-1,1])for(const u of [-1,1]){k.tube([[bend(0)+.008,.12*s,0],[bend(.1)+.012,.3*s,.1*u],[bend(.24)+.008,.44*s,.24*u]],[.012,.03,.006],mark,{n:6});k.bar([bend(.0)+.01,.0,.0],[bend(.3)+.01,.16*s,.3*u],.012,mark,.004,6)}}
      ball([.13,0,0],[.06,.09,.09],o.boss||brass,{n:28});if(kind==='scutum')for(const y of [-1,1])for(const z of [-1,1]){k.box([.128,.0,.088*z],[.012,.24,.05],o.boss||brass,[0,-.2*z,0]);ball([.137,.1*y,.095*z],.008,steel,{n:7})}if(kind==='ovalscutum')box([.135,0,0],[.03,.9,.035],['#7a5a36','wood'])
    }
    if(kind==='oval'){loft([oval(0,-.012,0,.55,.32,36),oval(0,.012,0,.55,.32,36)].map(r=>r.map(([x,y,z])=>[y,x,z])),face);ball([.02,0,0],[.06,.09,.09],o.boss||brass);for(const s of [-1,1])k.tube([[.018,.12*s,0],[.018,.36*s,.09],[.018,.42*s,0]],[.012,.02,.008],mark,{n:6})}
  })
}

/** One figure. o: dress and arms, see src/land/unitForms.js. */
function figure(k,o,pose=o.pose||'stand',seed=1){
  const {at,ball,box,pad,tube,bar,loft,oval,turned}=k,P=poses[pose],roll=dice(seed*7919),low=P.low||0,lean=P.lean||0,phase=seed*1.7
  const breeches=cloth(o.legs||'#e9e5da'),boots=o.boots||black,mid=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),bell=(v,c,w)=>Math.exp(-(((v-c)/w)**2)),front=w=>Math.max(0,-Math.sin(w))
  // Creases across a leg or an arm, strongest where it bends.
  const crease=(bend,much=.005,many=30)=>(u,w)=>much*Math.sin(u*many+2.4*Math.cos(w+phase)+phase)*(.3+bell(u,bend,.13)+.6*bell(u,1,.14))
  P.legs.forEach((leg,side)=>{
    const bare=o.legs==='bare',mail=boots[1]==='mail'||boots[1]==='scale',look=bare?skin:breeches,[h,n,f]=leg,out=side?-1:1,shin=q=>mid(n,f,q),kneeling=pose==='kneel'&&side===0
    if(bare&&!o.greaves&&!o.gaiters){tube([h,mid(h,n,.55),n,shin(.3),shin(.62),f],[[.094,.1],[.077,.084],[.056,.058],[.053,.061],[.043,.046],[.033,.036]],skin,{n:20,steps:5,relief:(u,w)=>.007*bell(u,.43,.05)*front(w)**2+.008*bell(u,.6,.09)*Math.max(0,Math.sin(w))})}
    else if(!o.gaiters&&!o.high&&!o.greaves&&!o.puttees)tube([h,n,shin(.5),f],[[.098,.104],[.071,.076],[.065,.07],[.054,.06]],look,{n:22,steps:11,relief:crease(.36,.006,38)})
    else{
      tube([h,mid(h,n,.55),n],bare?[[.094,.1],[.077,.084],[.057,.06]]:[[.098,.104],[.084,.09],o.high?[.058,.062]:[.066,.072]],look,{n:20,steps:8,relief:bare?undefined:crease(.95,.0045,24)});ball(n,[.06,.062,.06],o.high?boots:look,{n:18})
      if(o.greaves)tube([shin(-.09),shin(.0),shin(.32),shin(.65),shin(.94)],[[.058,.062],[.062,.066],[.06,.068],[.05,.054],[.041,.045]],o.greaves,{n:24,steps:6,relief:(u,w)=>.007*front(w)**10+.004*bell(u,.18,.05)*front(w)}),tube([shin(.93),shin(.96)],[.045,.045],o.greaves)
      else if(o.puttees)tube([shin(.02),shin(.35),f],[[.06,.066],[.057,.066],[.04,.045]],cloth(o.puttees),{n:24,steps:22,relief:(u,w)=>.0055*(((u*8.5+w/Math.PI/2*out)%1+1)%1)}),tube([shin(.0),shin(.06)],[[.066,.071],[.066,.071]],cloth(o.puttees))
      else if(o.gaiters){tube([shin(-.04),shin(.3),shin(.7),f],[[.066,.071],[.062,.069],[.047,.051],[.045,.049]],cloth(o.gaiters),{n:20,steps:8,relief:crease(.75,.0022,40)});tube([shin(.04),shin(.08)],[[.069,.074],[.069,.074]],black)
        for(let i=0;i<9;i++){const q=shin(.13+i*.095);ball([q[0]+.004,q[1],q[2]+out*(.064-i*.0022-(i>3?(i-3)*.0012:0))],.0062,brass,{n:7})}tube([[f[0]+.03,f[1]+.015,f[2]],[f[0]+.075,f[1]-.025,f[2]],[f[0]+.1,f[1]-.045,f[2]]],[[.036,.02],[.038,.016],[.03,.006]],cloth(o.gaiters),{n:12})}
      else{tube([mid(n,h,.13),n,shin(.35),shin(.75),f],[[.079,.088],[.072,.078],[.063,.071],[.051,.055],[.05,.054]],boots,{n:22,steps:8,relief:crease(.8,mail?0:.0045,44)});tube([mid(n,h,.13),mid(n,h,.06)],[[.083,.092],[.08,.088]],boots,{n:20})}
    }
    const back=side===0&&(pose==='charge'||pose==='step'),turn=kneeling?-1.05:back?-.2:0,place=kneeling?[f[0]-.02,.17,f[2]]:[f[0],pose==='ride'?f[1]:Math.max(back?.135:.116,f[1]),f[2]]
    if(kneeling&&!bare)tube([shin(.8),place],[[.05,.05],[.045,.045]],o.high?boots:o.gaiters?cloth(o.gaiters):o.puttees?cloth(o.puttees):look)
    at(place,[0,0,0],()=>foot(k,o.sandals?'sandal':o.high?'plain':o.boots&&!mail?'boot':mail?'plain':'shoe',boots,skin,turn,out,!o.greaves))
    if(pose==='ride'&&!o.noSaddle&&o.high!==false&&!o.horseArmour){k.ring([f[0]+.06,f[1]-.03,f[2]],.075,.007,steel,[0,Math.PI/2,0],24);box([f[0]+.06,f[1]-.104,f[2]],[.05,.008,.1],steel);tube([[f[0]+.06,f[1]+.045,f[2]],[n[0]-.02,n[1]-.02,n[2]+.055*out],[.06,.9,.2*out]],[[.012,.003],[.013,.003],[.013,.003]],hide,{n:6,across:[1,0,0]})}
    if(o.stripe)tube([[h[0],h[1],h[2]+out*.099],[n[0],n[1],n[2]+out*.074]],[[.004,.013],[.004,.013]],cloth(o.stripe),{n:6})
  })
  at([0,-low,0],[0,0,-lean],()=>{
    const coat=o.armour||cloth(o.coat),skirt=o.skirt??.72,soft=coat[1]==='cloth'&&!o.armour
    const ring=(h,a,b,x=0)=>oval(x,h,0,a,b,44,2.3)
    // The body from hip to neck: height, half depth, half width.
    const shape=[[.9,.115,.165],[1.02,.108,.15],[1.12,.112,.155],[1.28,.128,.18],[1.38,.118,.185],[1.46,.075,.12],[1.5,.055,.06]],size=h=>{const i=Math.min(shape.length-1,Math.max(1,shape.findIndex(q=>q[0]>=h))),[a,b]=[shape[i-1],shape[i]],t=Math.max(0,Math.min(1,(h-a[0])/(b[0]-a[0]))),e=t*t*(3-2*t);return [a[1]+(b[1]-a[1])*e,a[2]+(b[2]-a[2])*e]}
    /** The place on the chest at a height and to a side, d in front of it. */
    const chest=(h,z=0,d=0)=>{const [a,b]=size(h);return [a*Math.max(.05,1-Math.abs(z/b)**2.3)**(1/2.3)+d,h,z]}
    const drape=(rows,look,relief,n=48)=>loft(rows.map(([h,a,b])=>Array.from({length:n},(_,i)=>{const q=i/n*Math.PI*2,c=Math.cos(q),s=Math.sin(q),d=relief?relief(h,q):0;return [(a+d)*Math.sign(c)*Math.abs(c)**.87,h,(b+d)*Math.sign(s)*Math.abs(s)**.87]})),look,{smooth:true})
    const levels=(from,to,n)=>Array.from({length:n},(_,i)=>from+(to-from)*i/(n-1)),side=q=>Math.min(Math.abs(q),Math.PI*2-q)
    const muscles=(h,q)=>{const a=side(q);return Math.cos(q)>0?.013*bell(h,1.315,.05)*bell(a,.5,.36)-.004*bell(h,1.262,.012)*bell(a,.5,.4)+[1.21,1.145,1.08].reduce((v,y)=>v+.0065*bell(h,y,.024)*bell(a,.2,.15),0)-.004*bell(a,0,.05)*bell(h,1.2,.15):.008*bell(h,1.32,.09)*bell(a,2.6,.35)}
    const creases=(h,q)=>.003*Math.sin(h*75+2.5*Math.cos(q*2+phase))*(bell(h,1.05,.07)+.35)+.0035*Math.sin(h*42-side(q)*4)*bell(h,1.34,.09)*bell(side(q),1.2,.5)
    drape(levels(.9,1.5,40).map(h=>[h,...size(h)]),coat,o.muscle?muscles:soft?creases:o.armour&&!o.mail&&coat[1]==='cloth'?undefined:o.mail?(h,q)=>.003+.002*Math.sin(h*40+q*2):undefined)
    if(skirt<.9){
      const flare=o.flare??.04,look=o.skirtColour?cloth(o.skirtColour):o.armour&&!o.mail?cloth(o.coat):coat,folds=o.tartan?22:o.pleats?18:9
      // The knee of the leg in front lifts the cloth.
      const stride=o.turnback||skirt>=.8?0:pose==='step'?.1:pose==='charge'?.125:0
      if(pose==='ride')tube([[-.05,.95,0],[-.13,.86,0]],[[.17,.1],[.2,.06]],look,{n:20})
      else drape(levels(skirt,.96,12).map(h=>{const t=(.96-h)/(.96-skirt);return [h,.125+t*(.025+flare),.17+t*(.02+flare)]}),o.tartan?['#24354a','tartan']:look,(h,q)=>{const t=(.96-h)/(.96-skirt);return t*(stride*bell(q,Math.PI*2-.42,.55)+(o.tartan?.007*Math.sin(q*folds)*(Math.cos(q)>.6?.15:1):.0075*Math.sin(q*folds+phase+Math.sin(q*2))+.004*Math.sin(q*folds*1.7)))},o.tartan?120:72)
      if(o.tartan&&pose!=='ride'){tube([[.175,.86,0],[.195,.79,0],[.2,.71,0]],[[.05,.012],[.062,.02],[.03,.012]],['#5a4636','fur'],{n:16,steps:6,relief:(u,w)=>.003*Math.sin(w*11+u*9)});pad([.178,.87,0],[.02,.03,.1],steel,[0,0,.1],.006);for(const z of [-.028,0,.028])tube([[.208,.8,z],[.215,.75,z],[.216,.7,z]],[.004,.006,.009],white,{n:7})}
    }
    if(o.pteruges){for(let j=0;j<2;j++)for(let i=0;i<20;i++){const a=(i+j/2)/20*Math.PI*2,y=j?.86:.88;box([(.148+(1-j)*.012)*Math.cos(a),y,(.19+(1-j)*.012)*Math.sin(a)],[.01,.17,.047],o.pteruges,[0,-a,0])}
      // The shoulder pieces of the linen corselet, tied down on the chest
      if(o.armour?.[1]==='cloth'){for(const s of [-1,1]){tube([[-.12,1.36,.075*s],[-.02,1.5,.09*s],[.075,1.45,.08*s],[.137,1.33,.065*s]],[[.036,.009],[.042,.009],[.038,.009],[.032,.008]],o.armour,{n:10,steps:6});tube([chest(1.35,.055*s,.012),chest(1.29,.03*s,.012),chest(1.24,.012*s,.01)],[.003,.003,.003],['#7d2a22','cloth'],{n:6});ball(chest(1.345,.06*s,.013),.009,bronze,{n:9})}for(const h of [.985,1.12])drape([[h-.01,size(h)[0]+.004,size(h)[1]+.004],[h+.01,size(h)[0]+.004,size(h)[1]+.004]],['#8a2c26','cloth'])}
      else for(const h of [.965])drape([[h-.012,.132,.176],[h+.008,.13,.172]],['#a5823f','metal'])}
    if(o.bands){for(let i=0;i<7;i++){const h=1.005+i*.05,[a,b]=size(h);drape([[h,a+.018,b+.014],[h+.03,a+.017,b+.013],[h+.056,a+.009,b+.006],[h+.057,a,b]],steel);for(const s of [-1,1]){box([a+.02,h+.026,.022*s],[.006,.014,.018],brass,[0,-.1*s,0]);ball([a*.88+.019,h+.026,.085*s],.0045,brass,{n:6})}bar([a+.024,h+.026,-.02],[a+.024,h+.026,.02],.0022,hide,.0022,6)}
      for(const s of [-1,1])tube([[.08,1.475,.06*s],[.137,1.405,.07*s],[.146,1.34,.07*s]],[[.04,.005],[.045,.006],[.045,.005]],steel,{n:10})}
    if(o.shoulders)for(const s of [-1,1]){for(let i=0;i<5;i++)tube([[.1-.004*i,1.445-i*.03,(.075+i*.034)*s],[.0,1.497-i*.027,(.1+i*.036)*s],[-.1+.004*i,1.445-i*.03,(.075+i*.034)*s]],[[.012,.026],[.013,.028],[.012,.026]],o.shoulders,{n:10,steps:7});for(const x of [-.055,.055])for(let i=0;i<4;i++)ball([x,1.493-i*.029,(.1+i*.036)*s],.0055,brass,{n:7})}
    if(o.mail&&!o.horseArmour){for(const s of [-1,1])tube([[-.1,1.42,.09*s],[.0,1.502,.1*s],[.1,1.42,.085*s],[.142,1.33,.07*s]],[[.05,.009],[.055,.009],[.048,.009],[.035,.008]],coat,{n:12,steps:6});tube([[.152,1.345,-.05],[.158,1.35,0],[.152,1.345,.05]],[.006,.007,.006],brass,{n:8});for(const s of [-1,1])ball([.153,1.345,.055*s],.011,brass,{n:10})}
    if(o.pectoral){pad([.139,1.3,0],[.012,.2,.2],bronze,[],.005);for(const s of [-1,1])for(const u of [-1,1])ball([.146,1.3+.085*u,.085*s],.007,bronze,{n:8});k.ring([.146,1.3,0],.055,.005,bronze,[0,Math.PI/2,0],28);for(const s of [-1,1])tube([[.13,1.38,.08*s],[.06,1.485,.09*s],[-.08,1.44,.085*s]],[[.014,.004],[.015,.004],[.014,.004]],hide,{n:7})}
    if(o.cuirass){drape(levels(1.0,1.42,24).map(h=>{const t=(h-1)/.42;return [h,.126+.032*Math.sin(t*2.2),.166+.026*Math.sin(t*2)-.05*Math.max(0,t-.8)]}),steel,(h,q)=>Math.cos(q)>0?.008*bell(side(q),0,.16)*bell(h,1.2,.2):0);drape([[.975,.137,.177],[1.008,.133,.172]],cloth('#a02a26'));for(const h of [1.012,1.4])for(let i=-6;i<=6;i++){const a=i/6*1.35,t=(h-1)/.42,A=.126+.032*Math.sin(t*2.2)+.002,B=.166+.026*Math.sin(t*2)-.05*Math.max(0,t-.8)+.002;ball([A*Math.cos(a)**.87+(i?0:.006),h,B*Math.sign(a)*Math.abs(Math.sin(a))**.87],.0065,brass,{n:7})}
      for(const s of [-1,1]){tube([[.135,1.385,.1*s],[.06,1.478,.105*s],[-.1,1.43,.1*s]],[[.018,.005],[.02,.005],[.018,.005]],brass,{n:8,steps:6,relief:u=>.0025*Math.sin(u*90)});ball([.146,1.375,.1*s],[.008,.014,.014],brass,{n:10})}}
    // The coat: seam, lapels, buttons, lace, pockets
    const buttonLook=o.buttons==='white'?steel:brass,sewn=!o.armour&&!o.cuirass&&(o.modern||o.buttons||o.collar||o.braid)
    if(sewn&&!o.lapels){tube(levels(1.44,.97,8).map(h=>chest(h,.012,.0015)),Array(8).fill([.009,.0025]),coat,{n:6,steps:3});if(!o.buttons&&!o.braid)for(let i=0;i<5;i++)ball(chest(1.4-i*.082,.006,.004),.0065,['#5a4a34','rubber'],{n:7})}
    if(o.lapels)for(const s of [-1,1]){const plate=[[1.425,.045,.026],[1.36,.062,.043],[1.25,.064,.044],[1.13,.052,.034],[1.03,.04,.024]];tube(plate.map(([h,z])=>chest(h,z*s,.003)),plate.map(q=>[q[2],.006]),cloth(o.lapels),{n:10,steps:5});for(let i=0;i<6;i++)ball(chest(1.385-i*.062,(.083-Math.abs(i-1.5)*.003-i*.004)*s,.0105),.0075,buttonLook,{n:9})}
    else if(o.buttons)for(let i=0;i<(o.modern?6:8);i++)ball(chest(1.42-i*(o.modern?.075:.056),.004,.0055),.0085,buttonLook,{n:9})
    if(o.braid)for(let i=0;i<11;i++){const h=1.41-i*.036,z=.092-i*.003;tube([-1,-.5,0,.5,1].map(s=>chest(h-.006*(1-Math.abs(s)),z*s,.004)),[.004,.0045,.0045,.0045,.004],cloth(o.braid),{n:6,steps:3});for(const s of [-1,0,1])ball(chest(h,z*s,.008),.0072,brass,{n:7})}
    if(o.waistcoat){tube(levels(1.09,.95,4).map(h=>chest(h,0,.002)),[[.03,.005],[.05,.006],[.062,.006],[.05,.005]],cloth(o.waistcoat),{n:12});for(let i=0;i<3;i++)ball(chest(1.07-i*.045,0,.009),.0065,buttonLook,{n:7})}
    if(o.turnback&&pose!=='ride')for(const s of [-1,1]){const out=o.flare??.04;const hem=skirt+.008;tube([[.131,.925,.115*s],[.14+out*.5,(.925+hem)/2,.092*s],[.151+out,hem,.068*s]],[[.006,.014],[.007,.034],[.007,.05]],cloth(o.turnback),{n:14,steps:6,across:[1,0,0]});ball([.158+out*.9,hem+.03,.07*s],.009,buttonLook,{n:8});for(let i=0;i<3;i++)ball([.06-i*.028,.9-i*.004,(.183+out*.3)*s],.007,buttonLook,{n:7})}
    if(o.modern&&!o.parachute){
      if(!o.pack&&!o.roll||o.belt==='#8c8358')for(const s of [-1,1]){const [x,y,z]=chest(1.29,.085*s,.004);pad([x,y,z],[.014,.085,.082],coat,[0,-.42*s,0],.005);pad([x+.006,y+.03,z],[.012,.03,.088],coat,[0,-.42*s,0],.004);ball([x+.014,y+.022,z],.006,brass,{n:7})}
      if(skirt<.82&&pose!=='ride')for(const s of [-1,1]){const f=(o.flare??.03)*.7;pad([.095+f*.6,(skirt+.96)/2-.02,(.142+f)*s],[.012,.1,.09],coat,[0,-.95*s,0],.004);pad([.101+f*.6,(skirt+.96)/2+.022,(.147+f)*s],[.012,.032,.096],coat,[0,-.95*s,0],.004)}
      for(const s of [-1,1])tube([[.01,1.487,.075*s],[.004,1.468,.13*s],[0,1.44,.178*s]],[[.02,.005],[.02,.005],[.021,.005]],coat,{n:7,across:[1,0,0]}),ball([.004,1.489,.09*s],.006,brass,{n:7})
    }
    const strap=(s,look,w=.024)=>{for(const f of [1,-1])tube(f>0?[[-.02,1.487,.1*s],[.09,1.425,.08*s],[.142,1.3,.02*s],[.137,1.12,-.07*s],[.06,.985,-.172*s]]:[[-.02,1.487,.1*s],[-.1,1.41,.075*s],[-.137,1.25,-.01*s],[-.125,1.1,-.09*s],[-.05,.985,-.172*s]],Array(5).fill([w,.0055]),look,{n:8,steps:6,across:[0,.4,1]})}
    if(o.belts){[].concat(o.belts).forEach((c,i)=>strap(i?-1:1,cloth(c)));if(!o.modern){pad([.1495,1.245,0],[.008,.052,.038],brass,[0,0,0],.004);ball([.154,1.245,0],[.003,.016,.011],steel,{n:10})}}
    if(o.belt){const look=o.belt==='brown'?hide:o.belt==='black'?black:cloth(o.belt);drape([[.984,.126,.17],[.99,.129,.173],[1.026,.128,.171],[1.032,.124,.167]],look);pad([.131,1.007,0],[.01,.046,.056],brass,[],.004);k.ring([.137,1.007,0],.013,.0025,steel,[0,Math.PI/2,0],18);for(const z of [.05,.07])ball([.129,1.007,z],.003,black,{n:5})}
    if(o.sash){drape(levels(.965,1.065,9).map(h=>[h,.128+.004*Math.sin((h-.96)*30),.172]),cloth(o.sash),(h,q)=>.0025*Math.sin(h*230+q));if(pose!=='ride')tube([[.09,.98,-.14],[.1,.85,-.165],[.1,.7,-.17]],[[.022,.01],[.02,.01],[.026,.012]],cloth(o.sash),{n:10})}
    if(o.pouches){const look=o.pouches==='web'?cloth('#8c8358'):hide;for(const s of [-1,1])for(let i=0;i<3;i++){const a=.42+i*.36,x=.138*Math.cos(a)**.87+.012,z=(.18*Math.sin(a)**.87+.01)*s;at([x,.992,z],[0,-s*a,0],()=>{pad([0,0,0],[.036,.076,.055],look,[],.007);pad([.004,.024,0],[.036,.032,.059],look,[],.005);ball([.023,.008,0],.0048,brass,{n:7})})}}
    if(o.cartridge){at([-.085,.88,.2],[0,.35,0],()=>{pad([0,0,0],[.15,.11,.06],black,[],.008);pad([0,.008,.02],[.158,.118,.032],black,[],.006);ball([0,.0,.038],[.024,.024,.003],brass,{n:18});ball([0,-.05,.036],.006,brass,{n:7})})}
    if(o.pack){const look=o.pack==='fur'?['#7c6044','fur']:cloth(o.pack),belt=o.packStrap?cloth(o.packStrap):hide
      pad([-.21,1.26,0],[.13,.3,.3],look,[],.022);pad([-.272,1.31,0],[.022,.21,.306],look,[],.01);for(const z of [-.09,.09]){box([-.285,1.24,z],[.004,.24,.02],belt);box([-.289,1.19,z],[.004,.026,.028],brass)}
      if(o.roll){turned([[-.21,0],[-.21,.052],[-.2,.062],[.2,.062],[.21,.052],[.21,0]],cloth(o.roll),{centre:[-.21,1.465,0],turn:[0,Math.PI/2,0],n:24});for(const s of [-1,1])for(const q of [.018,.034])k.ring([-.21,1.465,.211*s],q,.0035,cloth(o.roll),[],18);for(const z of [-.12,0,.12])k.ring([-.21,1.465,z],.0635,.005,belt,[],24)}
      if(o.modern){pad([-.295,1.2,0],[.03,.1,.13],['#5d5b4c','iron'],[],.012);box([-.312,1.2,0],[.003,.108,.014],belt)}
      for(const s of [-1,1]){tube([[-.15,1.42,.1*s],[-.02,1.5,.112*s],[.095,1.42,.105*s],[.128,1.3,.11*s],[.1,1.16,.135*s],[-.05,1.1,.17*s]],Array(6).fill([.015,.004]),belt,{n:7,steps:5,across:[0,.2,1]});pad([.134,1.3,.108*s],[.006,.03,.034],brass,[0,-.3*s,0],.003)}}
    if(o.parachute){const web=cloth('#8c8358');pad([-.19,1.22,0],[.13,.38,.3],web,[],.03);pad([.165,1.02,0],[.1,.16,.28],web,[],.025);box([.217,1.02,0],[.004,.05,.12],['#b5523a','cloth']);k.ring([.216,1.03,.11],.022,.004,steel,[0,Math.PI/2,0],18);for(const s of [-1,1]){tube([[-.13,1.42,.08*s],[-.01,1.5,.1*s],[.105,1.4,.1*s],[.14,1.2,.095*s],[.14,1.06,.09*s]],Array(5).fill([.02,.005]),web,{n:7,steps:5});k.ring([.146,1.27,.098*s],.017,.004,steel,[0,Math.PI/2,0],16)}tube([[.14,1.27,-.095],[.156,1.27,0],[.14,1.27,.095]],[[.005,.018],[.005,.018],[.005,.018]],web,{n:7})}
    if(o.roll&&!o.pack){tube([[.02,1.5,-.1],[.15,1.3,0],[.1,1.02,.17],[-.1,1.02,.16],[-.15,1.3,.02],[-.05,1.5,-.1]],[.045,.05,.05,.05,.05,.045],cloth(o.roll),{n:16,steps:9,relief:(u,w)=>.0035*Math.sin(w*3+u*50)});for(const y of [0,.03])k.ring([.035,1.02+y,.205],.05,.005,hide,[Math.PI/2,0,.0],18)}
    if(o.bread){pad([-.05,.88,-.205],[.18,.17,.055],cloth(o.bread),[],.016);pad([-.05,.915,-.222],[.185,.1,.03],cloth(o.bread),[],.008);for(const x of [-.1,0])ball([x,.875,-.239],.006,brass,{n:7})}
    if(o.bottle){ball([-.06,.9,.205],[.062,.078,.036],cloth(o.bottle),{n:22});bar([-.06,.97,.205],[-.06,1.0,.205],.012,black,.013,12);k.ring([-.06,.9,.205],.071,.0045,hide,[],28);box([-.06,.96,.243],[.02,.05,.004],hide)}
    if(o.mask)at([-.16,.95,.03],[0,Math.PI/2-.25,.18],()=>{turned([[-.15,0],[-.15,.045],[-.145,.05],[.105,.05],[.105,.054],[.15,.054],[.155,.048],[.155,0]],['#59604f','paint'],{n:28});for(let i=0;i<8;i++)k.ring([-.125+i*.028,0,0],.05,.0025,['#59604f','paint'],[0,Math.PI/2,0],24);box([.11,.0,.053],[.05,.014,.006],steel)})
    if(o.scabbard){const z=o.scabbard==='right'?.2:-.2,l=o.scabbardLong||.6,a=[.02,.98,z],b=[-l*.45,.98-l*.86,z*1.15],look=o.scabbardLook||black;k.frame(a,b.map((v,i)=>v-a[i]),[1,0,0],()=>{const d=Math.hypot(...b.map((v,i)=>v-a[i])),wide=o.scabbard==='right'?.031:.02;loft([[0,wide],[d*.9,wide*.72],[d,wide*.25]].map(([x,w])=>oval(0,0,0,w,.011,18).map(([p,,q])=>[x,p,q])),look);for(const x of o.scabbard==='right'?[.02,.12,d*.86]:[.015,d*.35,d*.88])loft([x,x+.03].map(x=>oval(0,0,0,wide*(1.1-.28*x/d),.0135,18).map(([p,,q])=>[x,p,q])),brass)})
      if(!o.drawn)k.frame(a,a.map((v,i)=>v-b[i]),[1,0,0],()=>{if(o.scabbard==='right'){ball([.02,0,0],[.018,.032,.022],['#6b4a2b','wood']);bar([.03,0,0],[.12,0,0],.013,['#d9ceb2','leather'],.013,12);ball([.138,0,0],.024,['#6b4a2b','wood'])}else{box([.006,0,0],[.012,.075,.022],brass);bar([.01,0,0],[.11,0,0],.0125,black,.0125,12);ball([.12,0,0],[.016,.018,.016],brass,{n:12});tube([[.115,.0,0],[.09,.042,0],[.015,.038,0]],[.004,.0045,.004],brass,{n:6})}})
      tube([[.05,1.01,z*.8],[.02,.95,z*1.05]],[[.012,.004],[.012,.004]],hide,{n:6})}
    if(o.cloak){tube([[-.03,1.5,0],[-.14,1.38,0],[-.2,1.05,0],[-.25,.66,0]],[[.12,.05],[.215,.04],[.25,.04],[.31,.035]],cloth(o.cloak),{n:80,steps:12,relief:(u,w)=>.016*u*Math.sin(w*13+phase+Math.sin(w*3))+.006*u*Math.sin(w*27)});tube([[-.06,1.49,-.12],[.09,1.46,-.09],[.115,1.42,.02],[.06,1.48,.12],[-.06,1.5,.12]],[.02,.026,.024,.026,.02],cloth(o.cloak),{n:12,steps:7,relief:(u,w)=>.005*Math.sin(w*4+u*10)});ball([.085,1.47,.105],[.012,.02,.02],bronze,{n:14})}
    if(o.pelisse){tube([[.0,1.48,-.16],[-.05,1.3,-.29],[-.07,1.02,-.3]],[[.05,.1],[.06,.11],[.05,.1]],cloth(o.pelisse),{n:22,steps:8,relief:(u,w)=>.004*Math.sin(u*20+w*3)});tube([[.08,1.46,-.12],[.05,1.3,-.33],[.03,1.0,-.33]],[.025,.025,.025],[o.furTrim||'#e9e5da','fur'],{n:12,steps:8,relief:(u,w)=>.003*Math.sin(u*60+w*4)});for(let i=0;i<7;i++)tube([[.045,1.38-i*.052,-.3-.03*bell(i,3,3)],[.0,1.37-i*.052,-.375],[-.07,1.38-i*.052,-.4]],[.0045,.005,.0045],cloth(o.braid||'#e9e5da'),{n:6})}
    if(o.collar){drape([[1.458,.076,.082],[1.475,.074,.079],[1.527,.066,.068],[1.533,.062,.064]],cloth(o.collar));tube([chest(1.462,0,.0),[.0765,1.49,0],[.0685,1.527,0]],[.0022,.0022,.0022],['#23201c','cloth'],{n:5});if(o.modern)for(const s of [-1,1])pad([.062,1.497,.036*s],[.004,.024,.026],o.patch?cloth(o.patch):coat,[0,-.55*s,.13],.002)}
    if(o.stock){turned([[0,.063],[.022,.0625],[.046,.06],[.046,0]],cloth(o.stock),{centre:[-.004,1.49,0],turn:[0,0,Math.PI/2],n:30});tube([[.06,1.5,0],[.082,1.46,0],[.1,1.42,0]],[[.02,.008],[.03,.01],[.02,.006]],white,{n:10,relief:(u,w)=>.003*Math.sin(w*5)})}
    if(o.epaulettes)for(const s of [-1,1]){tube([[.0,1.492,.085*s],[.0,1.478,.14*s],[.0,1.462,.185*s]],[[.028,.006],[.03,.007],[.03,.008]],cloth(o.epaulettes),{n:10,across:[1,0,0]});ball([0,1.462,.195*s],[.066,.016,.05],cloth(o.epaulettes),{n:20});for(let i=0;i<17;i++){const a=-.15+i/16*(Math.PI+.3),x=.062*Math.cos(a),z=(.195+.046*Math.sin(a))*s;bar([x,1.46,z],[x*1.06,1.405,z+.008*s],.0055,cloth(o.epaulettes),.0062,6)}}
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
    const [from,to]=holds.w,line=to.map((v,i)=>v-from[i]),reach=Math.hypot(...line)
    for(const [side,a] of [[1,holds.r],[-1,holds.l]]){
      const top=[0,1.435,.09*side],s=[0,1.395,.17*side],bare=o.sleeves==='bare',look=bare?skin:cloth(o.sleeves||o.coat),[e,h]=a
      if(bare||o.half)tube([top,s,mid(s,e,.55),e,mid(e,h,.3),mid(e,h,.93)],[[.036,.045],[.057,.06],[.051,.054],[.041,.043],[.043,.044],[.027,.023]],skin,{n:18,steps:5,relief:(u,w)=>.004*bell(u,.42,.1)*Math.cos(w)})
      if(o.pteruges)k.frame(s,e.map((v,i)=>v-s[i]),[1,0,0],()=>{for(let i=0;i<11;i++){const a=i/11*Math.PI*2,q=o.half?.082:.069;box([.05,q*Math.cos(a),q*Math.sin(a)],[.13,.006,.034],o.pteruges,[a,0,0])}})
      if(o.half)tube([top,s,mid(s,e,.78)],[[.042,.05],[.064,.067],[.068,.071]],look,{n:22,steps:10,relief:crease(.7,.004,18)})
      if(!bare&&!o.half)tube([top,s,mid(s,e,.5),e,mid(e,h,.5),mid(e,h,.9)],[[.04,.048],[.062,.065],[.06,.064],[.052,.055],[.047,.049],[.04,.041]],look,{n:22,steps:8,relief:(u,w)=>crease(.6,.0055,42)(u,w)*Math.min(1,u*5)})
      if(o.cuffs){tube([mid(e,h,.6),mid(e,h,.9)],[[.056,.058],[.054,.055]],cloth(o.cuffs),{n:20});if(o.buttons)for(let i=0;i<3;i++){const q=mid(e,h,.75),d=(i-1)*.024;ball([q[0]+d,q[1]+d*.3,q[2]+.055*side],.007,buttonLook,{n:7})}}else if(!bare&&!o.half&&!o.mail)tube([mid(e,h,.87),mid(e,h,.91)],[.044,.044],look,{n:18})
      const along=h.reduce((v,q,i)=>v+(q-from[i])*line[i],0)/reach,off=Math.hypot(...h.map((q,i)=>q-from[i]-line[i]/reach*along)),weaponHere=o.arms&&off<.075&&along>-.1,holding=o.arms==='bow'||o.arms==='sling'&&side>0?[0,1,0]:weaponHere?line:side<0&&o.shield?[0,1,0]:side<0&&pose==='ride'?[0,.2,1]:null
      hand(k,weaponHere&&off<.075&&o.arms!=='bow'?from.map((v,i)=>v+line[i]/reach*along):h,e,side,o.gloves?cloth(o.gloves):skin,holding,['spear','lance','pike','sarissa','pilum','sword','sabre','straight','kukri','staff','eagle'].includes(o.arms)?.014:o.arms==='javelin'?.01:.019)
    }
    if(o.arms)weapon(k,o.arms,...holds.w)
    if(o.spare)for(let i=0;i<o.spare;i++)bar([holds.l[1][0]-.03,holds.l[1][1]-.5,holds.l[1][2]+.05+i*.02],[holds.l[1][0]+.05+i*.03,holds.l[1][1]+.75,holds.l[1][2]+.03+i*.03],.008,ash,.008,6)
    if(o.shield)shield(k,o.shield,o,[holds.l[1][0]+.03,holds.l[1][1]+(o.shieldUp??.02),holds.l[1][2]],[0,o.shieldTurn??.35,0])
    if(o.slung)bar([-.17,.85,.12],[-.13,1.75,-.12],.02,walnut,.012,8)
    if(o.quiver){bar([-.17,1.05,.1],[-.17,1.5,-.08],.05,hide,.055,24);for(const t of [.05,.5,.95])k.ring([-.17,1.05+.45*t,.1-.18*t],.054,.005,bronze,[Math.PI/2-.38,0,0],24);tube([[-.12,1.45,-.06],[.0,1.5,-.08],[.12,1.36,.0],[.12,1.12,.1],[-.05,1.0,.17]],Array(5).fill([.012,.004]),hide,{n:7,steps:5});for(let i=0;i<5;i++)bar([-.17+roll()*.05-.02,1.45,-.07+roll()*.05-.02],[-.17+roll()*.05-.02,1.62,-.13+roll()*.05-.02],.005,white,.012,5)}
    if(o.grenades)for(const s of [-1,1])for(let i=0;i<2;i++){bar([.12,.88,(.05+i*.05)*s],[.12,1.02,(.05+i*.05)*s],.009,ash,.009,6);bar([.12,1.02,(.05+i*.05)*s],[.12,1.1,(.05+i*.05)*s],.026,gun,.026,8)}
    // Head
    at([.012,1.615,0],[0,(roll()-.5)*.3,lean*.8],()=>{
      head(k,o,seed+(o.coat||'').length+(o.head||'').length,skin)
      headgear(k,o.head,o)
    })
  })
}

function horse(k,o,seed=1){
  const {tube,ball,loft,oval,bar,box,at,pad,turned,ring}=k,coat=[o.horse||'#5d3a22','fur'],dark=[o.mane||'#1d1511','fur'],pace=o.pace||'walk',roll=dice(seed*331),bell=(v,c,w)=>Math.exp(-(((v-c)/w)**2)),rein=[hide[0],'leather']
  // Body, neck and head; w runs around: to the right, down, left and up
  tube([[-.9,1.17,0],[-.74,1.22,0],[-.4,1.17,0],[.1,1.12,0],[.48,1.17,0],[.74,1.24,0]],[[.09,.12],[.245,.285],[.27,.3],[.28,.31],[.235,.3],[.12,.18]],coat,{n:36,steps:8,relief:(u,w)=>{const s=Math.abs(Math.cos(w)),up=-Math.sin(w);return .022*bell(u,.2,.09)*s*bell(up,.25,.6)+.02*bell(u,.84,.07)*s*bell(up,.0,.6)-.013*bell(u,.68,.05)*s-.012*bell(u,.36,.06)*s*bell(up,-.4,.5)+.0025*Math.sin(u*120)*bell(u,.55,.12)*s}})
  tube([[.5,1.24,0],[.74,1.47,0],[.93,1.77,0],[1.02,1.94,0]],[[.15,.25],[.11,.185],[.078,.125],[.066,.092]],coat,{n:28,steps:7,relief:(u,w)=>.009*Math.cos(w)**2*Math.sin(u*3.1)*bell(Math.sin(w),.3,.45)})
  tube([[.955,1.955,0],[1.06,1.945,0],[1.16,1.845,0],[1.28,1.69,0],[1.345,1.6,0],[1.372,1.555,0]],[[.055,.07],[.076,.1],[.066,.098],[.045,.066],[.047,.055],[.03,.03]],coat,{n:26,steps:7,relief:(u,w)=>.012*bell(u,.32,.09)*Math.max(0,Math.cos(w)**2)+.005*bell(u,.6,.12)*Math.cos(w)**2})
  for(const s of [-1,1]){
    tube([[.99,2.0,.045*s],[.995,2.06,.058*s],[1.01,2.13,.05*s]],[[.02,.026],[.018,.024],[.002,.003]],coat,{n:12});tube([[1.004,2.015,.052*s],[1.012,2.06,.064*s],[1.014,2.11,.054*s]],[[.008,.012],[.008,.012],[.001,.002]],black,{n:8})
    ball([1.105,1.922,.066*s],[.018,.0165,.013],['#120d0a','metal'],{n:14});tube([[1.085,1.93,.069*s],[1.106,1.945,.074*s],[1.128,1.93,.066*s]],[.005,.0065,.004],coat,{n:7});ball([1.352,1.598,.032*s],[.011,.017,.008],black,{n:10})
  }
  tube([[1.345,1.556,-.027],[1.357,1.549,0],[1.345,1.556,.027]],[.0035,.004,.0035],black,{n:6})
  // Mane and tail in strands
  for(let i=0;i<22;i++){const t=i/21,x=1.0-.46*t,y=2.02-.52*t-.03*Math.sin(t*3),l=.13+roll()*.07;tube([[x,y,0],[x-.035,y-.01,.05],[x-.05-roll()*.03,y-l*.7,.085+.05*t],[x-.04-roll()*.06,y-l*1.25,.09+.06*t]],[[.018,.02],[.02,.026],[.016,.022],[.002,.004]],dark,{n:8})}
  for(let i=0;i<4;i++)tube([[1.0,2.03,(i-1.5)*.018],[1.07,2.02,(i-1.5)*.024],[1.13,1.94,(i-1.5)*.022]],[.014,.015,.002],dark,{n:7})
  const wind=pace==='gallop'?1:pace==='trot'?.4:0;for(let i=0;i<11;i++){const z=(i-5)*.012,q=roll()*.08;tube([[-.92,1.27,z*.5],[-1.04-.1*wind,1.24+.03*wind,z*1.2],[-1.12-.22*wind-q,.92+.2*wind,z*1.8],[-1.07-.38*wind-q,.5+.34*wind+q*2,z*2.6]],[[.026,.026],[.034,.03],[.028,.026],[.003,.004]],dark,{n:9,steps:5})}
  const legs=pace==='gallop'?[[[.55,1.0],[.95,.86],[1.28,.62],[1.42,.5]],[[.5,1.0],[.72,.7],[.98,.48],[1.1,.36]],[[-.7,1.05],[-.95,.72],[-1.32,.52],[-1.5,.4]],[[-.62,1.05],[-.8,.68],[-1.1,.4],[-1.25,.28]]]:pace==='trot'?[[[.55,1.0],[.8,.76],[.72,.42],[.62,.3]],[[.52,1.0],[.54,.62],[.5,.24],[.53,.07]],[[-.7,1.05],[-.66,.68],[-.9,.36],[-.98,.22]],[[-.66,1.05],[-.8,.66],[-.72,.28],[-.66,.07]]]:[[[.55,1.0],[.62,.64],[.66,.26],[.72,.07]],[[.52,1.0],[.5,.62],[.44,.25],[.42,.07]],[[-.7,1.05],[-.82,.66],[-.74,.28],[-.66,.07]],[[-.66,1.05],[-.86,.64],[-.92,.28],[-.94,.07]]]
  legs.forEach((leg,i)=>{
    const z=i%2?-.15:.15,hind=i>1,[a,b,c,d]=leg.map(([x,y])=>[x,y,z]),m=(p,q,t)=>p.map((v,j)=>v+(q[j]-v)*t),sock=o.socks?['#e9e5da','fur']:coat
    tube([a,m(a,b,.5),b],hind?[[.1,.17],[.085,.13],[.05,.062]]:[[.085,.13],[.066,.088],[.05,.056]],coat,{n:20,steps:6});ball(b,hind?[.05,.058,.045]:[.05,.052,.049],coat,{n:16})
    tube([b,m(b,c,.25),m(b,c,.8),c],[[.045,.053],[.034,.041],[.03,.036],[.04,.045]],coat,{n:16,steps:5});ball(c,[.04,.041,.039],sock,{n:14});tube([c,m(c,d,.55),d],[[.037,.041],[.03,.034],[.042,.046]],sock,{n:16})
    // Fetlock hair and hoof
    const u=d.map((v,j)=>v-c[j]),l=Math.hypot(...u);k.frame(d,u.map((v,j)=>v/l*.35+(pace==='gallop'?v/l*.5:0)+(j===1?-.8:0)),[1,0,0],()=>{turned([[-.02,0],[-.02,.044],[0,.047],[.062,.062],[.07,.062],[.07,0]],black,{n:22});turned([[.068,.063],[.078,.063],[.078,.0]],['#8b8b88','iron'],{n:22});tube([[-.05,-.03,0],[-.01,-.055,0],[.03,-.055,0]],[.014,.013,.002],dark,{n:7})})
  })
  if(o.cloth){
    const hem=(x,y)=>y-(x<-.3?.06*Math.min(1,(-.3-x)/.1):0),rows=[[1.5,.34,.16,-.05],[1.42,.39,.25,-.06],[1.3,.43,.305,-.075],[1.15,.45,.318,-.09],[1.02,.46,.322,-.1]]
    loft(rows.map(([y,a,b,x],j)=>oval(x,y,0,a,b,60).map(([x,y,z],i)=>[x*(1+.006*j*Math.sin(i)),hem(x,y),z+.0035*j*Math.sin(i*1.3)*Math.sign(z)])),cloth(o.cloth),{smooth:true})
    if(o.clothTrim)for(const [f,w] of [[1.0,.016],[.93,.006]]){const p=oval(-.1,1.02+(1-f)*.7,0,.468*(.5+f/2),.328*(.7+f*.3),60).map(([x,y,z])=>[x,hem(x,y),z]);p.forEach((q,i)=>bar(q,p[(i+1)%60],w,cloth(o.clothTrim),w,7))}
  }
  if(!o.noSaddle){tube([[-.33,1.57,0],[-.26,1.515,0],[-.05,1.465,0],[.13,1.505,0],[.21,1.585,0]],[[.13,.03],[.165,.045],[.15,.04],[.12,.045],[.06,.035]],hide,{n:20,steps:6});for(const s of [-1,1]){tube([[-.03,1.47,.13*s],[.03,1.32,.285*s],[.05,1.12,.325*s]],[[.13,.012],[.15,.012],[.12,.01]],hide,{n:14,across:[1,0,0]});if(o.high!==false&&!o.horseArmour)turned([[-.17,0],[-.17,.05],[-.16,.058],[.16,.058],[.17,.05],[.17,0]],cloth(o.cloth||o.coat),{centre:[-.45,1.5,0],turn:[0,Math.PI/2,0],n:22})}}
  // Girth
  tube(Array.from({length:9},(_,i)=>{const a=i/8*4.4+Math.PI/2+.94;return [.17,1.13+.325*Math.sin(a),.302*Math.cos(a)]}),Array(9).fill([.024,.005]),rein,{n:7,steps:3,across:[1,0,0]})
  if(o.horseArmour){loft([oval(-.05,1.52,0,.75,.18,60),oval(-.05,1.42,0,.83,.28,60),oval(-.05,1.3,0,.87,.34,60),oval(-.05,1.1,0,.88,.365,60),oval(-.05,.85,0,.87,.375,60)],o.horseArmour,{smooth:true});tube([[.5,1.26,0],[.78,1.53,0],[.98,1.85,0]],[[.2,.28],[.14,.21],[.1,.14]],o.horseArmour,{n:28,steps:6});tube([[1.0,1.99,0],[1.1,1.93,0],[1.2,1.8,0],[1.3,1.68,0]],[[.075,.085],[.09,.115],[.075,.1],[.058,.066]],o.horseArmour,{n:20,steps:5});for(const s of [-1,1])k.ring([1.125,1.925,.092*s],.024,.007,bronze,[0,.25*s,0],20)
    {const p=oval(-.05,.85,0,.875,.38,60);p.forEach((q,i)=>bar(q,p[(i+1)%60],.013,hide,.013,6))}}
  // Bridle and reins, breast strap
  const strap=(places,r=.0085)=>tube(places,places.map(()=>[r,.003]),rein,{n:6,steps:5})
  for(const s of [-1,1]){tube([[1.325,1.61,.05*s],[1.05,1.5,.14*s],[.75,1.52,.15*s],[.36,1.66,.05*s]],[.006,.006,.006,.006],rein,{n:6,steps:6});tube([[1.322,1.62,.052*s],[1.2,1.76,.085*s],[1.05,1.9,.1*s],[1.0,2.0,.055*s]],Array(4).fill([.008,.004]),rein,{n:6,steps:5});ring([1.325,1.612,.053*s],.017,.0035,brass,[0,.1,0],18);ball([1.045,1.985,.075*s],.013,brass,{n:10})}
  tube([[1.215,1.69,0],[1.225,1.73,.077],[1.255,1.8,.04],[1.262,1.812,0],[1.255,1.8,-.04],[1.225,1.73,-.077],[1.215,1.69,0]],Array(7).fill(.006),rein,{n:6,steps:4});tube([[1.03,1.97,-.085],[1.085,2.005,0],[1.03,1.97,.085]],[.0075,.0075,.0075],rein,{n:6})
  if(!o.horseArmour)tube([[.5,1.38,-.25],[.68,1.24,-.19],[.795,1.17,0],[.68,1.24,.19],[.5,1.38,.25]],Array(5).fill([.016,.005]),rein,{n:7,steps:6,across:[0,1,0]}),ball([.8,1.17,0],[.008,.024,.024],brass,{n:14})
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
