// Classes of warships that fought in none of the 3D battles: Britain and the Commonwealth. Fields as in ../steelClasses.js and ../capitalClasses.js, see ../sovietClasses.js for an example.
// Length, beam, guns and their order are published ones, see data/navies/british-classes.txt; houses, bridges, masts, funnels and heights are set by hand after descriptions, so they are estimates.
// Only the stand and the build of the register load this file.
import {classOf,enrol} from '../steelShip.js'
import {boats,craft,submarines} from './britishBoats.js'
import {carrier,withTower} from '../steelTowers.js'
const at=(base,more)=>({...base,...more})
const sides=(list,z,h,type)=>list.flatMap(f=>[[f,z,h,90,type],[f,-z,h,-90,type]])
const ends=(list,z,h,type)=>list.flatMap(f=>[[f,z,h,f<.5?0:180,type],[f,-z,h,f<.5?0:180,type]])
const line=(type,fore,aft)=>[...fore.map(([f,h])=>[f,0,h,0,type]),...aft.map(([f,h])=>[f,0,h,180,type])]
const home={grey:[.15,.17,.18],hull:[.125,.145,.155],deck:[.27,.2,.125],flight:[.17,.19,.2]},light={grey:[.22,.245,.255],hull:[.2,.225,.235],deck:[.27,.2,.125],flight:[.17,.19,.2]}

/** Parts of a superstructure for a ship of length L, all in metres from the place `at`, forward positive. */
function works(L,at){
  const p={forms:[],drums:[],finders:[],struts:[],lamps:[],balls:[]},f=x=>at-x/L
  /** A house with a round front, as on British bridges. */
  const front=(y,h,l,w,how,x=0)=>{p.forms.push([y,h,[[f(x-l/2),w/2-.5],[f(x-l/2+.5),w/2],[f(x+l*.12),w/2],[f(x+l*.33),w*.43],[f(x+l*.45),w*.27],[f(x+l/2),w*.1]],how]);return y+h}
  const box=(y,h,l,w,how,x=0)=>{p.forms.push([y,h,[[f(x-l/2),w/2],[f(x+l/2),w/2]],how]);return y+h}
  const drum=(x,z,y,h,r,how)=>p.drums.push([f(x),z,y,y+h,r,r,how])
  /** A director under a round roof with its range-finder: arm is half its length. */
  const director=(x,y,arm,r=1.4)=>{drum(x,0,y,1.1,r*.8);p.finders.push([f(x),y+1.1,1.8,arm,0,r])}
  /** A pair of directors for the guns against aircraft, z off the centre line. */
  const pair=(x,z,y,arm=1.5)=>{p.drums.push([f(x),z,y,y+1.6,.9,.9]);p.finders.push([f(x),y+1.6,1.6,arm,z,1.25])}
  return {p,f,front,box,drum,director,pair}
}
/** The bridge of a British ship since 1930: storeys with round fronts, wings, the glazed wheelhouse, the open compass platform and the directors above and behind it. */
function bridge(L,{at,foot,l,w,n=3,h=2.6,wing=1.6,arm=2.2,hacs=1,block=0}){
  const k=works(L,at);let y=foot
  for(let i=0;i<n;i++){
    const a=l-i*(block?.3:1.1),b=w-i*(block?.35:.8),x=-i*.4
    if(i===n-2){k.front(y,h*.42,a,b,undefined,x);k.front(y+h*.42,h*.34,a+.12,b+.12,'glass',x);k.front(y+h*.76,h*.24,a,b,undefined,x)}else k.front(y,h,a,b,undefined,x)
    y+=h
    k.front(y-.08,1.05,a+wing*(i%2?1.2:.7),b+wing*(i%2?2.4:1.2),'open',x-.3)
    if(i<n-1)for(const q of [.28,-.24])k.drum(x+a*q,b/2+wing*.55,y,1.35,.36) // light guns and look-outs on the wings
    if(i===n-2)k.p.lamps.push([k.f(x-a*.42),b/2+wing*.6,y+.9],[k.f(x-a*.42),-b/2-wing*.6,y+.9])
  }
  // Compass platform, chart table, the tower of the director and its supports
  k.front(y,1.35,l*.34,w*.42,undefined,l*.02);k.drum(l*.18,0,y,1.3,.35);k.box(y,3,2.6,2.8,undefined,-l*.26);k.director(-l*.26,y+3,arm,1.6)
  if(hacs)k.pair(-l*.42,w*.36,y-.2)
  k.p.struts.push([[k.f(l*.3),w*.44,foot],[k.f(l*.2),w/2+wing,foot+h*(n>2?2:1)],.14])
  return k.p
}
const join=(c,...more)=>more.reduce((c,p)=>({...c,...Object.fromEntries(Object.entries(p).map(([key,list])=>[key,[...c[key]||[],...list]]))}),c)
const modern=(c,b)=>withTower(c,bridge(c.L,b))
/** The after control position between funnel and after turrets. */
function control(L,{at,foot,l=8,w=6,h=2.6,n=2,arm=2.2}){const k=works(L,at);let y=foot;for(let i=0;i<n;i++){y=k.box(y,h,l-i*1.6,w-i);k.box(y-.05,1.05,l-i*1.6+1,w-i+1.2,'open')}k.director(0,y,arm);return k.p}
/** A twin hangar on both sides of the funnel or one block behind it, with rounded roofs' edges and doors facing aft. */
function hangar(L,{at,foot,l,w,h=6.4}){const k=works(L,at);k.box(foot,h,l,w);k.box(foot+h-.02,.4,l+.6,w+.6,'slab');for(const s of [1,-1])k.p.forms.push([foot+h,1,[[k.f(-l*.4),s>0?w*.4:w*.36],[k.f(l*.4),s>0?w*.4:w*.36]],'open']);return k.p}
/** The island of a carrier: its middle, foot and top, with funnel casing behind the bridge. */
function island(L,{at,foot,n=3,l,w,h=2.5,casing=0,arm=1.8,tall=0}){
  const k=works(L,at);let y=foot
  if(casing)k.box(foot,h*Math.max(1,n-1),casing,w*.84,undefined,-l/2-casing/2+.5)
  for(let i=0;i<n;i++){
    const a=l-i*.9,b=w-i*.35
    if(i===n-1){k.front(y,h*.44,a,b);k.front(y+h*.44,h*.34,a+.1,b+.1,'glass');k.front(y+h*.78,h*.22,a,b)}else k.front(y,h,a,b)
    y+=h;k.front(y-.06,1.05,a+1,b+1.1+(i%2)*.8,'open')
    k.drum(a*.2,b/2+.4,y,1.3,.32)
  }
  k.box(y,1.4,l*.35,w*.5);k.drum(l*.22,0,y,1.3,.34);if(tall)k.box(y+1.4,tall,2,2.2,undefined,-.6);k.director(-.6,y+1.4+tall,arm,1.3)
  k.p.lamps.push([k.f(-l*.36),w/2+.6,y-h+.9],[k.f(-l*.36),-w/2-.6,y-h+.9])
  return k.p
}

// Battleships before the Dreadnought
const canopus=classOf('canopus'),triumph=classOf('triumph')
const duncan03=at(canopus,{L:131.7,B:23,masts:[[.315,43,'p',24],[.69,42,'p',24]],battery:[[.33,.67,4,3.8,'c6'],[.38,.62,2,8,'s6'],[.36,.64,3,10.6,'q3']]})
const formidable01=at(canopus,{L:131.6,B:22.9,battery:[[.33,.67,4,3.8,'c6'],[.38,.62,2,8,'s6'],[.35,.65,4,10.6,'q3']],masts:[[.315,43,'h',23],[.69,42,'h',23]]})
const edward05=at(canopus,{L:138.3,B:23.8,deck:[[0,8]],guns:[[.205,0,9.1,0,'b12'],[.795,0,9.1,180,'b12'],...ends([.315,.685],8.2,8.9,'n1')],battery:[[.385,.615,5,4,'c6'],[.37,.63,7,8,'q3']],
  funnels:[[.425,4.8,3.8,24.5],[.535,4.8,3.8,24.5]],masts:[[.32,46,'p',25],[.69,45,'p',25]],houses:[[.29,.71,9.6,8,2.7],[.29,.37,8.6,10.7,2.6],[.64,.71,8,10.7,2.6]],bridge:[.305,13.3,2],boats:[.4,.63,12],cranes:[[.48,1],[.48,-1]]})
const nelson08=at(edward05,{L:135.2,B:24.2,deck:[[0,7.8]],guns:[[.195,0,8.9,0,'b12'],[.805,0,8.9,180,'b12'],...ends([.335,.665],8.4,8.7,'n2'),...sides([.5],8.8,8.7,'n1')],battery:[[.3,.7,8,11.4,'q3']],
  funnels:[[.425,3.6,3.4,25],[.545,5.6,3.8,25]],masts:[[.33,47,'p',27],[.645,47,'t',27]],houses:[[.28,.72,8.6,7.8,2.8],[.31,.69,7.4,10.6,2.6]],boats:[.42,.62,14],bridge:[.315,13.4,2]})

// The large light cruisers of 1917, later carriers, and the monitors
const courageous17={L:239.7,B:24.7,paint:light,rise:[2,.4],deck:[[0,9.8],[.77,7.2]],guns:[[.2,0,10.8,0,'b15'],[.8,0,8.4,180,'b15'],[.34,0,14.6,0,'b43'],...sides([.415,.505],8,13,'b43'),[.63,0,13.2,180,'b43']],
  single:[],funnels:[[.45,11,6.8,30]],masts:[[.372,50,'t',34],[.6,46,'t',0]],houses:[[.29,.7,15,9.8,3],[.3,.4,11,12.8,3],[.31,.38,9,15.8,3],[.57,.69,9,12.8,3],[.6,.66,6.4,15.8,3]],bridge:[.33,18.8,3],boats:[.49,.58,13],cranes:[[.55,1],[.55,-1]],tubes:[.7]}
const furious17=at(courageous17,{B:26.8,guns:[[.8,0,8.4,180,'b18']],single:[[.665,16,180,'s55'],[.71,13,180,'s55']],battery:[[.36,.62,4,10,'s55']],houses:[[.02,.03,3,9.8,2],[.12,.31,14,9.8,4.6],[.32,.7,14,9.8,3],[.33,.4,10,12.8,3],[.34,.39,8.6,15.8,2.6],[.57,.69,9,12.8,3]],bridge:[.352,18.4,2],
  forms:[[14.4,.35,[[.312,10],[.2,9.6],[.1,6.6],[.035,2.8]],'slab']],struts:[.06,.09].map(f=>[[f,2.4,10],[f,4.4,14.4],.2])})
const big={L:239.7,B:27.6,paint:light,open:0,rise:[1.6,.2],clipper:2,flight:{wing:['swordfish'],from:.165,to:.985,high:18.3,wide:30.5,us:1,hangar:[.17,.93],lifts:[.3,.82]},deck:[[0,10.8]]}
const courageous30=carrier(join(at(big,{island:13.2,guns:[...sides([.2,.33,.46,.62,.74],14,12.6,'s47'),[.1,0,12.2,0,'s47'],[.965,0,11.4,180,'s47']],funnels:[[.515,9.4,5.2,34]],masts:[[.462,48,'t',35]],houses:[]}),
  island(239.7,{at:.468,foot:18.3,n:4,l:13,w:5.8,h:2.6,casing:13})))
const furious39=carrier(join(at(big,{L:239.7,B:27.5,island:13.4,flight:{...big.flight,from:.17,to:.975,wide:28,lifts:[.3,.8]},guns:[...sides([.2,.31,.5,.7],13,12.6,'s55'),[.52,14.4,18.4,0,'b4t'],[.11,0,12.2,0,'b4t'],[.96,0,11.4,180,'b4t']],funnels:[],masts:[[.478,40,'p',30]],houses:[]}),
  island(239.7,{at:.468,foot:18.3,n:2,l:9,w:4.4,h:2.5,arm:1.5})))
const monitor=c=>({rise:[.5,0],...c})
const erebus16=monitor({L:123.4,B:26.9,paint:light,deck:[[0,5.4]],guns:[[.365,0,11.2,0,'b15'],...sides([.52,.66],8.4,6.4,'q4'),...sides([.8],6,5.8,'q3')],single:[],funnels:[[.585,3.6,3.2,23]],masts:[[.465,41,'t',27],[.8,24,'p',0]],
  houses:[[.42,.78,12,5.4,2.6],[.43,.55,9,8,2.6],[.68,.76,7,8,2.4]],bridge:[.455,10.6,2],boats:[.6,.76,8.8],cranes:[[.62,1]]})
const abercrombie15=monitor({L:102,B:27.5,paint:light,deck:[[0,3.4]],guns:[[.36,0,6.8,0,'u142'],...sides([.58],6,6.2,'q3')],single:[[.84,4.4,180,'s6']],funnels:[[.62,2.2,2.2,20]],masts:[[.49,38,'t',25]],
  houses:[[.45,.76,11,3.4,2.6],[.46,.56,8,6,2.6]],bridge:[.475,8.6,2],boats:[.62,.75,6.4],cranes:[[.68,1]]})
const roberts41=modern(monitor({L:113.8,B:27.4,paint:light,clipper:1.4,rise:[1,.2],deck:[[0,5]],guns:[[.345,0,10.4,0,'b15'],...sides([.565,.66],8,9.2,'b4t'),...sides([.49],8.6,8.2,'pom'),[.77,0,8.4,180,'pom'],...sides([.2,.84,.9],5.4,5.8,'m20')],
  funnels:[[.6,4.6,3.8,21]],masts:[[.525,37,'t',26]],houses:[[.42,.8,16,5,2.8],[.52,.72,10,7.8,2.6]],boats:[.61,.72,8.2],cranes:[[.74,1]]}),{at:.455,foot:7.8,l:9.6,w:9,n:5,h:2.6,arm:4.2,hacs:1,block:1})

// Battleships of the Second World War
const elizabeth=classOf('elizabeth')
const queen=at(elizabeth,{L:196.8,B:31.7,paint:light,ram:0,clipper:1,rise:[1.2,0],nets:0,funnels:[[.462,8.6,6,27.5]],houses:[[.31,.7,17,8.8,3],[.62,.68,8,11.8,3]],bridge:undefined,cranes:[[.545,1],[.545,-1]]})
const warspite37=join(modern(at(queen,{guns:[...elizabeth.guns.filter(g=>g[4]==='b15'),...sides([.5,.54],10.4,11.8,'b4t'),...sides([.43,.465],8.4,14.8,'pom')],battery:[[.32,.42,4,5.8,'c6']],masts:[[.405,46,'t',0],[.65,45,'t',0]],boats:[.58,.62,12.4],catapult:[.575,9.4],aircraft:[['seafox',.575,0,11,90]]}),
  {at:.357,foot:11.8,l:14,w:13,n:5,h:2.7,arm:4,block:1}),hangar(196.8,{at:.515,foot:11.8,l:11,w:14,h:6}),control(196.8,{at:.65,foot:14.8,arm:3.4}))
const elizabeth41=join(modern(at(queen,{guns:[...elizabeth.guns.filter(g=>g[4]==='b15'),...sides([.355,.395,.435],11.6,9.6,'b45'),...sides([.605,.645],11.6,9.6,'b45'),...sides([.43,.465],7.4,14.8,'pom')],battery:[],masts:[[.405,46,'t',0],[.65,45,'t',0]],boats:[.57,.59,12],catapult:[.565,9.4],aircraft:[['seafox',.565,0,11,90]]}),
  {at:.352,foot:11.8,l:14,w:12.6,n:5,h:2.7,arm:4,block:1}),hangar(196.8,{at:.51,foot:11.8,l:10.6,w:14,h:6}),control(196.8,{at:.65,foot:14.8,arm:3.4}))
const vanguard46=join(modern({L:248.2,B:32.9,paint:light,clipper:6,rise:[3.2,.6],deck:[[0,9.4]],guns:[...line('b15',[[.21,10.4],[.278,13.6]],[[.755,13.4],[.825,10.4]]),...sides([.375,.418],11.6,12.6,'b52'),...sides([.585,.63],11.6,12.6,'b52'),...sides([.34,.46,.67],10.4,15.6,'bof'),[.31,0,16.8,0,'bof'],[.865,0,10.2,180,'bof'],...sides([.52],9.6,15.6,'bof')],
  funnels:[[.445,8.4,6,30],[.555,8.4,6,30]],masts:[[.405,50,'t',0],[.605,48,'t',0]],houses:[[.32,.7,19,9.4,3.2],[.34,.68,13,12.6,3]],boats:[.48,.53,13.6],cranes:[[.52,1],[.52,-1]],caps:[[.445,4.3,3.1,29,31.4,.9],[.555,4.3,3.1,29,31.4,.9]]},
  {at:.362,foot:15.6,l:14.6,w:13.4,n:5,h:2.7,arm:5,block:1}),control(248.2,{at:.655,foot:15.6,l:12,w:9,n:2,arm:4.6}))

// Carriers
const argus18=carrier({L:172.5,B:20.7,paint:light,rise:[1,.2],deck:[[0,9]],island:0,flight:{wing:['swordfish'],from:.03,to:.965,high:15.6,wide:25.9,us:1,hangar:[.1,.93],lifts:[.22,.68]},guns:[...sides([.2,.8],11.4,10.4,'q4'),[.965,0,9.6,180,'q4']],funnels:[],masts:[],houses:[]})
const hermes24=carrier(join({L:182.3,B:21.4,paint:light,rise:[1.4,.2],clipper:1.5,deck:[[0,9]],island:10.6,flight:{wing:['swordfish'],from:.012,to:.985,high:14,wide:27,us:1,hangar:[.12,.9],lifts:[.86]},guns:sides([.2,.36,.72],10.4,8.4,'s55'),funnels:[[.47,6.8,4.4,31]],masts:[[.41,49,'t',33]],houses:[]},
  island(182.3,{at:.407,foot:14,n:4,l:11.4,w:5,h:2.6,casing:14,arm:2})))
const eagle24=carrier(join({L:203.5,B:32,paint:light,rise:[1.2,.2],deck:[[0,9]],island:11.6,flight:{wing:['swordfish'],from:.012,to:.985,high:14.6,wide:29.3,us:1,hangar:[.13,.9],lifts:[.3,.84]},guns:[...sides([.33,.45,.57,.68],14,9.4,'s6'),[.95,0,9.8,180,'s6']],funnels:[[.445,6.4,5,32],[.57,6.4,5,32]],masts:[[.4,50,'t',34],[.625,46,'t',30]],houses:[]},
  island(203.5,{at:.393,foot:14.6,n:4,l:12,w:5.2,h:2.6,casing:40,arm:2})))
const armoured={paint:light,clipper:4.4,rise:[1.4,.4],deck:[[0,8.6]],island:12.6}
const fleet=(c,k)=>carrier(join({...armoured,...c,houses:[]},island(c.L,k)))
const heavies=(list,h)=>sides(list,14.4,h,'b45'),poms=(z,h)=>[[.385,z,h,0,'pom'],[.4,z,h+2.4,0,'pom'],[.565,z,h,180,'pom'],...sides([.33,.7],14.6,h-1.8,'pom')]
const formidable40=fleet({L:229.6,B:29.2,flight:{wing:['swordfish','martlet'],from:.01,to:.995,high:13,wide:29,us:1,hangar:[.1,.94],lifts:[.14,.86]},guns:[...heavies([.165,.2,.8,.835],11.6),...poms(12.6,13)],funnels:[[.5,9,4.6,28]],masts:[[.462,43,'t',29]]},{at:.44,foot:13,n:4,l:14,w:6,casing:22})
const indomitable41=fleet({L:229.8,B:29.2,flight:{wing:['martlet','swordfish'],from:.01,to:.995,high:14.8,wide:29,us:1,hangar:[.1,.94],lifts:[.14,.86]},guns:[...heavies([.165,.2,.8,.835],13.2),...poms(12.6,14.8)],funnels:[[.5,9,4.6,29.6]],masts:[[.462,45,'t',31]]},{at:.44,foot:14.8,n:4,l:14,w:6,casing:24})
const implacable44=fleet({L:233.6,B:29.2,deck:[[0,9.4]],flight:{wing:['hellcat','avenger'],from:.008,to:.992,high:16,wide:31,us:1,hangar:[.1,.94],lifts:[.17,.82]},guns:[...heavies([.165,.2,.8,.835],14.4),...poms(13,16)],funnels:[[.5,9,4.8,31]],masts:[[.462,47,'t',32]]},{at:.44,foot:16,n:4,l:15,w:6.4,casing:26})
const colossus44=fleet({L:211.8,B:24.4,clipper:4,deck:[[0,8]],island:12.8,flight:{wing:['hellcat','swordfish'],from:.01,to:.99,high:12.4,wide:25,us:1,hangar:[.14,.9],lifts:[.29,.72]},guns:[[.355,12.6,12.4,0,'pom'],[.57,12.6,12.4,180,'pom'],...sides([.09,.93],7,9.4,'pom'),...sides([.25,.4,.55,.7],12,10.6,'bo2')],funnels:[[.49,8,4,26]],masts:[[.45,42,'t',30],[.53,34,'p',0]]},{at:.425,foot:12.4,n:3,l:12,w:5.6,casing:18})
const unicorn43=fleet({L:195.1,B:27.4,clipper:3.4,deck:[[0,9]],island:11.6,flight:{wing:['swordfish','martlet'],from:.02,to:.985,high:17,wide:27.4,us:1,hangar:[.12,.94],lifts:[.2,.84]},guns:[...sides([.16,.86],13,13.6,'b4t'),[.38,12.4,17,0,'pom'],[.565,12.4,17,180,'pom'],...sides([.7],13,14.6,'pom')],funnels:[[.5,7,4.2,31]],masts:[[.462,45,'t',32]]},{at:.44,foot:17,n:3,l:12,w:5.4,casing:14})
/** An escort carrier on the hull of a merchant ship. */
const escort=(c,k)=>carrier(k?join({paint:light,clipper:2.6,rise:[2,.6],houses:[],funnels:[],...c},island(c.L,k)):{paint:light,clipper:2.6,rise:[2,.6],houses:[],funnels:[],...c})
const attacker42=escort({L:151,B:21.2,open:1,deck:[[0,8.6]],island:11,flight:{wing:['martlet','swordfish'],from:.045,to:.985,high:14.8,wide:24.4,us:1,hangar:[.2,.93],lifts:[.26,.82]},guns:[...sides([.945],6,9.6,'q4'),...sides([.1,.62],11,12.6,'bo2')],masts:[[.262,33,'t',22]]},{at:.235,foot:14.8,n:2,l:6.6,w:3.4,h:2.4,arm:1.2})
const avenger42=escort({L:150,B:21.2,open:1,deck:[[0,8.6],[.2,7],[.62,8.6]],island:10.8,flight:{wing:['martlet','swordfish'],from:.075,to:.94,high:14,wide:23.7,us:1,hangar:[.5,.92],lifts:[.79]},guns:[[.03,0,9.6,0,'q4'],...sides([.965],4,9.4,'q4')],masts:[[.345,31,'p',21]]},{at:.32,foot:14,n:1,l:5.4,w:3,h:2.4,arm:1.1})
const activity42=escort({L:156.1,B:20.2,deck:[[0,8.8]],island:10.4,flight:{wing:['martlet','swordfish'],from:.03,to:.985,high:14.2,wide:20.6,us:1,hangar:[.6,.93],lifts:[.86]},guns:[[.985,0,9.2,180,'b4t']],masts:[[.262,31,'p',21]]},{at:.235,foot:14.2,n:2,l:6,w:3.2,h:2.4,arm:1.1})
const nairana43=escort({L:160.9,B:20.8,deck:[[0,9]],island:10.8,flight:{wing:['swordfish','martlet'],from:.035,to:.985,high:14.6,wide:21.4,us:1,hangar:[.5,.93],lifts:[.85]},guns:[[.985,0,9.4,180,'b4t'],...sides([.1,.9],10,12.4,'pom')],masts:[[.262,33,'t',23]]},{at:.235,foot:14.6,n:2,l:7,w:3.4,h:2.4,arm:1.2})
const audacity41=escort({L:142.4,B:17.1,clipper:3,deck:[[0,8.4],[.16,6.2],[.86,8]],island:0,flight:{wing:['martlet'],from:.06,to:.955,high:11.4,wide:18.3,us:1,hangar:[.2,.84],lifts:[]},guns:[[.975,0,8.6,180,'q4']],masts:[[.3,19,'p',0]]})

// Seaplane carriers of the First World War
const engadine=classOf('engadine')
const arkroyal14={L:111.6,B:15.5,paint:light,rise:[1.6,.4],deck:[[0,7.6]],guns:[...sides([.6],5.4,8,'q3'),...ends([.09,.94],2.6,8.4,'q3')],single:[],funnels:[[.735,3.2,3,21]],masts:[[.665,34,'t',22]],houses:[[.62,.86,10,7.6,2.7],[.635,.82,8,10.3,2.6]],bridge:[.65,12.9,2],boats:[.76,.85,12.6],
  forms:[[7.7,1,[[.5,4.6],[.2,4.6]],'open']],struts:[[[.56,5.6,7.6],[.56,5.6,18],.3],[[.56,5.6,8.4],[.45,5.6,20],.26,.14],[[.56,5.6,18],[.45,5.6,20],.06]]}
const benmychree15=at(engadine,{L:114.3,B:14,paint:light,deck:[[0,6.8],[.16,5]],funnels:[[.36,4.6,3.4,20],[.5,4.6,3.4,20]],masts:[[.2,34,'p',0],[.64,32,'p',0]],houses:[[.24,.62,10,5,2.7],[.26,.38,8.4,7.7,2.5],[.67,.94,12,5,7.6]],bridge:[.275,10.2,2],guns:[[.12,0,7.4,0,'q4'],...sides([.63],4.6,5.6,'q3')],boats:[.4,.58,8.4]})
const campania15={L:189.6,B:19.8,paint:light,rise:[1.6,.6],deck:[[0,9.6]],ram:1,guns:[...sides([.32,.7],8,9.9,'q4'),...sides([.9],5,10,'q4')],single:[],funnels:[[.4,3.6,3.2,30,-4],[.4,3.6,3.2,30,4],[.56,6,5.6,30]],masts:[[.355,40,'p',0],[.72,42,'p',0]],houses:[[.33,.72,15,9.6,2.7],[.34,.68,13,12.3,2.6],[.76,.92,13,9.6,5.6]],bridge:[.35,15,2],
  forms:[[14.6,.35,[[.325,8.8],[.2,8.6],[.09,6.4],[.02,3]],'slab'],[9.6,5,[[.325,7.6],[.24,7.4]]]],struts:[.06,.1,.14,.18,.22].map(f=>[[f,Math.min(6,1.6+f*26),9.8],[f,Math.min(8,3+f*26),14.6],.18]),boats:[.44,.66,15.4],cranes:[[.74,1],[.74,-1]]}

// Cruisers of the First World War
const goodhope=classOf('goodhope')
const cressy01=at(goodhope,{L:143.9,B:21.2,deck:[[0,9.4]],guns:[[.185,0,10.4,0,'n1'],[.815,0,10.2,180,'n1']],funnels:[.345,.43,.515,.6].map(f=>[f,4.2,3.6,27]),masts:[[.275,46,'p',26],[.7,45,'p',24]],battery:[[.26,.74,2,3.6,'c6'],[.33,.67,2,3.6,'c6'],[.26,.74,2,6.6,'c6'],[.4,.62,6,9.7,'q3']],houses:[[.24,.3,8,9.4,2.6],[.32,.66,8,9.4,2.4],[.69,.74,8,9.4,2.6]],boats:[.36,.62,12.4],bridge:[.262,12.2,2]})
const old=(c,k)=>({ram:1,guns:[],single:[],rise:[.9,.3],tubes:[],...c,...k})
const pelorus97=old({L:95.6,B:11.1,deck:[[0,6.4],[.16,4],[.84,6]],funnels:[[.39,3.8,2.8,18],[.52,3.8,2.8,18]],masts:[[.24,33,'p',18],[.7,31,'p',16]],houses:[[.17,.25,5.4,6.4,2.4],[.36,.56,5,4,2.2],[.75,.8,4.4,4,2.4]],bridge:[.215,9.4,1],battery:[[.12,.88,2,6.7,'q4'],[.34,.63,2,4.4,'q4'],[.42,.56,2,4.4,'q3']],boats:[.34,.6,8]})
const astraea94=old({L:103.5,B:15.1,deck:[[0,7],[.2,4.8],[.8,6.8]],single:[[.14,7.4,0,'s6'],[.86,7.2,180,'s6']],funnels:[[.4,4.2,3.2,21],[.53,4.2,3.2,21]],masts:[[.26,37,'p',20],[.71,36,'p',19]],houses:[[.2,.27,6.4,7,2.4],[.37,.58,5.6,4.8,2.4],[.74,.79,5,4.8,2.6]],bridge:[.235,10.2,2],battery:[[.26,.74,4,5.2,'q4'],[.34,.66,4,3,'q3']],boats:[.36,.64,9.4]})
const highflyer99=at(astraea94,{L:113.4,B:16.5,single:[[.13,7.4,0,'s6'],[.87,7.2,180,'s6']],funnels:[.365,.46,.555].map(f=>[f,3.8,3.2,22]),battery:[[.22,.78,5,5.2,'s6'],[.34,.64,4,7.8,'q3']]})
const arrogant=at(astraea94,{L:104.2,B:17.5,ram:2,deck:[[0,7.4]],funnels:[[.4,4.4,3.4,21],[.54,4.4,3.4,21]]})
// The Vindictive on the night of Zeebrugge: a false deck with gangways to port, flame throwers' huts, howitzers before and behind
const vindictive18=at(arrogant,{single:[[.13,7.8,0,'how'],[.77,8,180,'how'],[.88,7.8,180,'s6']],guns:[[.24,0,14.8,0,'pom'],...sides([.31],6.2,7.9,'s6')],battery:[[.36,.68,3,5,'s6']],masts:[[.255,34,'p',18]],houses:[[.2,.28,7,7.4,2.6],[.36,.6,7,7.4,2.4],[.68,.74,8,7.4,3.4]],boats:undefined,
  forms:[[9.9,.4,[[.7,8.6],[.28,8.6]],'slab'],[10.3,1.1,[[.7,8.6],[.28,8.6]],'open']],struts:[...Array.from({length:9},(_,i)=>[[.31+i*.046,8.4,10.4],[.31+i*.046,13.4,14],.32,.28]),...Array.from({length:9},(_,i)=>[[.31+i*.046,6.4,14.8],[.31+i*.046,13.2,14.2],.06]),...Array.from({length:7},(_,i)=>[[.32+i*.055,8.3,7.2],[.32+i*.055,8.3,10],.2])]})
const scout=old({small:1,ram:0,L:123.8,B:12.6,deck:[[0,6.8],[.26,4.2],[.88,4.2]],funnels:[.33,.41,.49,.57].map(f=>[f,2.8,2.5,16.4]),masts:[[.25,35,'p',18],[.7,31,'p',0]],houses:[[.15,.27,6,6.8,2.4],[.3,.6,5,4.2,2.2],[.7,.76,4.4,4.2,2.4]],bridge:[.225,9.4,2],boats:[.34,.58,6.8],
  guns:[...ends([.115],2,7.4,'q4'),...ends([.9],2,4.7,'q4'),...sides([.3,.45,.62],5.2,4.7,'q4')]})
const boadicea09=at(scout,{L:123.4,B:12.5,guns:[...ends([.115],2,7.4,'q4'),...ends([.9],2,4.7,'q4'),...sides([.45],5.2,4.7,'q4')]})
const pathfinder05=at(scout,{L:115.5,B:11.8,deck:[[0,6.4],[.24,4],[.86,4]],masts:[[.255,31,'p',17]],funnels:[.35,.43,.5,.58].map(f=>[f,2.6,2.4,15.4]),guns:[...ends([.11],2,7,'q3'),...ends([.9],2,4.5,'q3'),...sides([.3,.46,.64],4.8,4.5,'q3')]})

// Light cruisers from 1917 on, as they looked in the Second World War
const small={paint:light,ram:0,rise:[1.6,.2],clipper:1.4,nets:0,guns:[],single:[],battery:[]}
const open=(list)=>list.map(([f,h,d])=>[f,h,d,'s6'])
const cclass=at(small,{L:137.2,B:13.1,deck:[[0,7.4],[.34,4.8]],single:open([[.115,8,0],[.345,8.8,180],[.635,7.6,0],[.79,7.8,180],[.88,5.4,180]]),guns:[...sides([.55],5.2,7.6,'q3'),...sides([.44],4.6,8,'m20')],funnels:[[.415,3.8,2.9,18],[.5,4.4,2.9,18]],masts:[[.295,36,'t',19],[.68,29,'p',0]],houses:[[.2,.3,6.6,7.4,2.6],[.385,.56,6,4.8,2.6],[.6,.68,5,4.8,2.6],[.74,.81,4.6,4.8,2.6]],bridge:[.25,10,2],boats:[.4,.53,8.4],tubes:[.58,.7]})
const ceres=at(cclass,{L:137.2,B:13.3,single:open([[.115,8,0],[.19,10.6,0],[.62,7.6,180],[.79,7.8,180],[.88,5.4,180]])})
const carlisle40=modern(at(cclass,{L:137.6,B:13.3,clipper:2.6,rise:[2.2,.2],single:[],guns:[[.115,0,8,0,'b4t'],[.61,0,7.8,180,'b4t'],[.79,0,7.8,180,'b4t'],[.875,0,5.4,180,'b4t'],[.18,0,10.4,0,'pom'],...sides([.44,.52],4.8,8,'m20')],masts:[[.31,34,'t',0],[.68,28,'p',0]],bridge:undefined,tubes:[]}),{at:.252,foot:10,l:8.4,w:6.8,n:2,h:2.4,arm:1.6,hacs:0,wing:1.2})
const danae18=at(cclass,{L:143.6,B:13.9,clipper:2.6,rise:[2,.2],single:open([[.105,8,0],[.18,10.6,0],[.35,8.8,180],[.62,7.6,180],[.8,7.8,180],[.885,5.4,180]]),funnels:[[.425,3.8,3,18.6],[.5,4.4,3,18.6]],masts:[[.305,37,'t',20],[.69,30,'p',0]],bridge:[.255,10,2],tubes:[.56,.7]})
const emerald26=at(small,{L:173.7,B:16.6,clipper:2.8,rise:[2,.2],deck:[[0,8.6],[.36,6],[.78,6]],single:open([[.1,9.2,0],[.165,11.8,0],[.81,8.8,180],[.885,6.6,180]]),guns:[...sides([.37,.62],6.6,8.8,'s6'),...sides([.56],6,8.8,'q4'),...sides([.45],6,9.4,'pom')],funnels:[[.325,3.8,3.2,22],[.405,4.6,3.4,22],[.61,3.8,3.2,22]],masts:[[.275,42,'t',22],[.7,35,'p',0]],houses:[[.18,.27,7.4,8.6,2.8],[.35,.45,6.8,6,2.8],[.57,.66,6.4,6,2.8],[.72,.82,6,6,2.8]],bridge:[.235,11.6,2],boats:[.4,.52,9.6],tubes:[.475,.52],catapult:[.68,8.6],aircraft:[['seafox',.68,0,10.2,60]],cranes:[[.655,1]]})
const enterprise26=modern(at(emerald26,{single:open([[.81,8.8,180],[.885,6.6,180]]),guns:[[.12,0,9.4,0,'b62'],...emerald26.guns],bridge:undefined}),{at:.232,foot:11.4,l:9.4,w:8,n:3,h:2.5,arm:1.9,hacs:0})
const hawkins19=at(small,{L:184.4,B:19.8,clipper:1.8,rise:[1.8,.2],deck:[[0,9.4],[.72,6.8]],single:[[.1,10,0,'n7'],[.165,12.8,0,'n7'],[.73,12.4,180,'n7'],[.8,9.8,180,'n7'],[.88,7.4,180,'n7']],guns:[...sides([.6],8.4,10,'n7'),...sides([.4,.52],8,12.4,'q4'),...sides([.46],7.6,12.4,'pom')],funnels:[[.41,5.4,3.8,25],[.505,6.2,3.8,25]],masts:[[.31,45,'t',26],[.66,40,'p',0]],houses:[[.2,.3,8.4,9.4,2.8],[.35,.58,8,9.4,2.8],[.64,.71,7,9.4,2.8]],bridge:[.265,12.4,3],boats:[.42,.56,13],tubes:[.68]})

// Cruisers between the wars and of the war
const turrets=(type,h,at=[.165,.232,.76,.83],aft=h)=>line(type,[[at[0],h],[at[1],h+2.8]],[[at[2],aft+2.6],[at[3],aft]])
const cruiser={paint:light,clipper:4,rise:[2,.3],nets:0}
const cruise=(c,b,post)=>{const k=modern({...cruiser,...c},b);return post?join(k,control(c.L,post)):k}
const plane=(f,y)=>({catapult:[f,y],aircraft:[['seafox',f,0,y+1.5,90]]})
const kent=cruise({L:192.6,B:20.8,deck:[[0,10.2],[.8,7.6]],guns:[...turrets('e8',11,[.165,.232,.755,.835],8.4).map(g=>g[0]>.75&&g[0]<.8?[g[0],0,12.4,180,'e8']:g),...sides([.425,.505],8.4,11.8,'b4t'),...sides([.375,.55],7.4,14.6,'pom')],funnels:[[.4,4.4,4,27],[.468,5.6,4,27],[.538,4.4,4,27]],masts:[[.35,45,'t',0],[.655,43,'t',0]],houses:[[.27,.7,10,10.2,2.8]],boats:[.44,.54,13.6],cranes:[[.575,1]],...plane(.572,10.6)},
  {at:.306,foot:13,l:10.6,w:9.4,n:4,h:2.5,arm:2.4},{at:.7,foot:13,l:6.4,w:6,n:1})
const county36=join(kent,hangar(192.6,{at:.618,foot:10.2,l:11.6,w:13.6,h:6.6}))
const county29=cruise({L:192.7,B:20.1,deck:[[0,10.2]],guns:[...turrets('e8',11,[.165,.232,.765,.83]),...sides([.42,.49],8.2,11.8,'b4t'),...sides([.375,.55],7.4,14.6,'pom')],funnels:[[.4,4.4,4,27],[.468,5.6,4,27],[.538,4.4,4,27]],masts:[[.345,45,'p',0],[.645,43,'p',0]],houses:[[.27,.71,10,10.2,2.8]],boats:[.42,.53,13.6],cranes:[[.575,1]],tubes:[.62],...plane(.585,13.2)},
  {at:.304,foot:13,l:10.4,w:9.2,n:4,h:2.5,arm:2.4},{at:.685,foot:13,l:7.6,w:6.6,n:2})
const london41=join(cruise({L:192.8,B:20.1,deck:[[0,10.2]],guns:[...turrets('e8',11,[.165,.232,.765,.83]),...sides([.565,.61],8,11.8,'b4t'),...sides([.42,.51],8,13.6,'pom')],funnels:[[.415,6.6,4.4,26],[.545,5.6,4.2,26]],masts:[[.375,45,'t',0],[.625,43,'t',0]],houses:[[.27,.71,10,10.2,2.8]],boats:[.5,.53,13.6],cranes:[[.51,1],[.51,-1]],...plane(.48,10.6)},
  {at:.318,foot:13,l:12.4,w:11.6,n:4,h:2.6,arm:2.6,block:1},{at:.67,foot:13,l:7.6,w:6.6,n:2}),hangar(192.8,{at:.4,foot:10.2,l:12,w:15.6,h:6.6}))
const york30=cruise({L:175.3,B:17.4,deck:[[0,9.4],[.62,6.8]],guns:[[.17,0,10.2,0,'e8'],[.24,0,13,0,'e8'],[.79,0,8.2,180,'e8'],...sides([.4,.45],7.4,10.2,'q4'),...sides([.55],6.6,9.6,'pom')],funnels:[[.405,6,3.8,23,0,-1.4],[.5,4.2,3.4,23,0,-1.2]],masts:[[.37,42,'t',0],[.63,38,'t',0]],houses:[[.28,.6,8.4,9.4,2.8],[.64,.75,7,6.8,2.8]],boats:[.42,.5,12.4],cranes:[[.575,1]],tubes:[.53],...plane(.58,9.8)},
  {at:.312,foot:12.2,l:10,w:9.2,n:5,h:2.5,arm:2.4,block:1},{at:.68,foot:9.6,l:7,w:5.8,n:2})
const leander33=cruise({L:169,B:17,deck:[[0,8.8],[.64,6.2]],guns:[...line('l6',[[.158,9.6],[.224,12.4]],[[.745,9.6],[.815,7.2]]),...sides([.4,.5],7.4,9.6,'b4t'),...sides([.36],6.4,12.6,'pom')],funnels:[[.435,9.4,4.4,23]],masts:[[.355,42,'t',0],[.605,40,'t',0]],houses:[[.27,.62,8.4,8.8,2.8],[.64,.76,7,6.2,2.8]],boats:[.47,.53,11.8],cranes:[[.595,1]],tubes:[.58],...plane(.55,9)},
  {at:.3,foot:11.6,l:10,w:9.2,n:4,h:2.5,arm:2.2},{at:.665,foot:9,l:7,w:6,n:2})
const perth36=cruise({L:171.4,B:17.3,deck:[[0,8.8],[.64,6.2]],guns:[...line('l6',[[.158,9.6],[.224,12.4]],[[.745,9.6],[.815,7.2]]),...sides([.45,.5],7.6,9.6,'b4t')],funnels:[[.395,4.8,3.8,23],[.56,4.8,3.8,23]],masts:[[.352,42,'t',0],[.62,40,'t',0]],houses:[[.27,.62,8.4,8.8,2.8],[.64,.76,7,6.2,2.8]],boats:[.42,.44,11.8],cranes:[[.52,1]],tubes:[.585],...plane(.475,11.8)},
  {at:.3,foot:11.6,l:10,w:9.2,n:4,h:2.5,arm:2.2},{at:.665,foot:9,l:7,w:6,n:2})
const arethusa35=cruise({L:154.2,B:15.5,deck:[[0,8.2],[.62,5.8]],guns:[[.16,0,9,0,'l6'],[.228,0,11.8,0,'l6'],[.81,0,6.8,180,'l6'],...sides([.5,.565],6.4,9.2,'b4t'),...sides([.44],6.4,10.4,'pom')],funnels:[[.375,4.6,3.6,21.4],[.535,4.2,3.4,21.4]],masts:[[.35,39,'t',0],[.6,36,'t',0]],houses:[[.27,.59,7.8,8.2,2.6],[.63,.76,6.4,5.8,2.8]],boats:[.4,.42,11],cranes:[[.49,1]],tubes:[.6],...plane(.455,9)},
  {at:.302,foot:10.8,l:9.4,w:8.4,n:4,h:2.4,arm:2},{at:.69,foot:8.6,l:6.6,w:5.6,n:2})
const blocks=(L,at,foot,w)=>hangar(L,{at,foot,l:10.4,w,h:6.4})
const southampton37=join(cruise({L:180.3,B:18.8,deck:[[0,9.4],[.66,6.8]],guns:[...line('b6t',[[.17,10.2],[.24,13]],[[.752,10.6],[.822,7.9]]),...sides([.575,.62],7.6,10.6,'b4t'),...sides([.455],7.2,15.8,'pom')],funnels:[[.4,5.4,4.2,24,0,-1.3],[.53,4.8,4,24,0,-1.2]],masts:[[.37,43,'t',0],[.6,41,'t',0]],houses:[[.29,.65,9.4,9.4,2.8],[.67,.77,7.4,6.8,2.8]],boats:[.5,.52,12.4],cranes:[[.5,1],[.5,-1]],tubes:[.55],...plane(.462,9.8)},
  {at:.312,foot:12.2,l:11,w:10.4,n:4,h:2.6,arm:2.4,block:1},{at:.68,foot:9.6,l:7.6,w:6.6,n:2}),blocks(180.3,.392,9.4,15.4))
const edinburgh39=join(cruise({L:187,B:19.3,clipper:4.8,deck:[[0,9.6],[.68,7]],guns:[...line('b6t',[[.17,10.4],[.238,13.2]],[[.756,12.8],[.826,10.2]]),...sides([.545,.585,.625],7.8,10.8,'b4t'),...sides([.665],5.6,12.8,'pom')],funnels:[[.465,5.4,4.2,25],[.585,4.8,4,25]],masts:[[.39,44,'t',0],[.645,42,'t',0]],houses:[[.29,.67,9.6,9.6,2.8],[.69,.79,7.4,7,3]],boats:[.51,.54,12.6],cranes:[[.5,1],[.5,-1]],tubes:[.56],...plane(.425,10)},
  {at:.314,foot:12.4,l:11.4,w:10.8,n:4,h:2.6,arm:2.4,block:1},{at:.7,foot:12.4,l:7.4,w:6.4,n:2}),blocks(187,.375,9.6,15.6))
const fijiBase={L:169.3,B:18.9,deck:[[0,8.8],[.66,6.4]],funnels:[[.405,5,3.8,23],[.535,4.6,3.6,23]],masts:[[.37,41,'t',0],[.605,39,'t',0]],houses:[[.29,.65,9,8.8,2.8],[.67,.77,7.2,6.4,2.8]],boats:[.49,.52,11.8],cranes:[[.5,1],[.5,-1]],tubes:[.56]}
const fijiTower={at:.312,foot:11.6,l:10.6,w:10,n:4,h:2.5,arm:2.3,block:1}
const fiji40=join(cruise({...fijiBase,guns:[...line('b6t',[[.168,9.6],[.24,12.4]],[[.752,10],[.824,7.4]]),...sides([.58,.625],7.4,10,'b4t'),...sides([.455],7,14.6,'pom')],...plane(.463,9.2)},fijiTower,{at:.685,foot:9.2,l:7.4,w:6.4,n:2}),blocks(169.3,.392,8.8,15))
const uganda43=cruise({...fijiBase,guns:[[.168,0,9.6,0,'b6t'],[.24,0,12.4,0,'b6t'],[.824,0,7.4,180,'b6t'],...sides([.575,.62],7.4,10,'b4t'),[.75,0,10,180,'b4t'],...sides([.455,.5],7,11.8,'pom'),...sides([.36,.68],7,9.6,'bo2')]},fijiTower,{at:.69,foot:9.2,l:7.4,w:6.4,n:2})
const didoBase={L:156.1,B:15.4,deck:[[0,8.4],[.64,6]],funnels:[[.42,4.4,3.6,22,0,-1.6],[.54,4,3.4,22,0,-1.5]],masts:[[.385,40,'t',0],[.61,37,'t',0]],houses:[[.3,.63,7.8,8.4,2.6],[.66,.77,6.4,6,2.8]],boats:[.48,.52,11],cranes:[],tubes:[.57]}
const dido40=cruise({...didoBase,guns:[...line('b52',[[.13,9],[.19,11.6],[.25,14.2]],[[.76,9.2],[.83,6.8]]),...sides([.48],6.8,11.2,'pom'),...sides([.4,.6],6.2,9.4,'m20')]},{at:.322,foot:11,l:9.4,w:8.6,n:4,h:2.6,arm:2.2,block:1},{at:.685,foot:8.8,l:6.6,w:5.8,n:2})
const scylla42=cruise({...didoBase,guns:[[.135,0,9,0,'b45'],[.2,0,11.6,0,'b45'],[.76,0,9.2,180,'b45'],[.83,0,6.8,180,'b45'],[.25,0,13.4,0,'pom'],...sides([.48],6.8,11.2,'pom'),...sides([.4,.6],6.2,9.4,'m20')]},{at:.322,foot:11,l:9.4,w:8.6,n:4,h:2.6,arm:2.2,block:1},{at:.685,foot:8.8,l:6.6,w:5.8,n:2})
const bellona43=cruise({...didoBase,funnels:[[.42,4.4,3.6,20.4],[.54,4,3.4,20.4]],guns:[[.135,0,9,0,'b52'],[.2,0,11.6,0,'b52'],[.76,0,9.2,180,'b52'],[.83,0,6.8,180,'b52'],[.25,0,12.8,0,'pom'],...sides([.48],6.8,11.2,'pom'),...sides([.4,.44,.6],6.2,9.4,'m20')]},{at:.318,foot:11,l:9,w:8.6,n:3,h:2.6,arm:2.2,block:1},{at:.685,foot:8.8,l:6.6,w:5.8,n:2})
const abdiel41=cruise({L:127.4,B:12.2,clipper:4,rise:[2,.3],deck:[[0,7]],guns:[[.14,0,7.6,0,'b4t'],[.2,0,10,0,'b4t'],[.84,0,7.6,180,'b4t'],[.7,0,9.8,180,'pom'],...sides([.4,.55],4.8,9.4,'m20')],funnels:[[.375,3.6,3.2,18],[.475,5.4,3.2,18],[.585,3.6,3.2,18]],masts:[[.33,32,'t',0],[.655,26,'p',0]],houses:[[.17,.3,6.6,7,2.4],[.34,.62,5.6,7,2.4],[.67,.76,5,7,2.6]],boats:[.44,.54,9.8]},{at:.262,foot:9.4,l:8.4,w:7.2,n:2,h:2.4,arm:1.6,hacs:0,wing:1.2})
const adventure27=cruise({L:164.6,B:17.9,clipper:3,rise:[1.8,.3],deck:[[0,8.8]],guns:[[.15,0,9.4,0,'s47'],[.64,0,12.4,180,'s47'],[.72,0,12,180,'s47'],[.85,0,9.4,180,'s47'],...sides([.42],6.6,12,'pom')],funnels:[[.365,4.4,3.6,22],[.47,5.4,3.6,22],[.55,2.8,2.8,22]],masts:[[.315,40,'t',0],[.6,36,'p',0]],houses:[[.2,.3,8,8.8,2.8],[.33,.6,7.6,8.8,2.8],[.62,.78,7,8.8,2.8]],boats:[.4,.53,12]},{at:.262,foot:11.6,l:9.4,w:8.4,n:3,h:2.5,arm:1.9,hacs:0})
const cruisers={cressy01,pelorus97,astraea94,highflyer99,arrogant,vindictive18,scout11:scout,boadicea09,pathfinder05,caledon17:cclass,ceres17:ceres,carlisle40,danae18,emerald26,enterprise26,hawkins19,kent28:kent,berwick38:county36,devonshire29:county29,london41,york30,leander33,perth36,arethusa35,southampton37,edinburgh39,fiji40,uganda43,dido40,scylla42,bellona43,abdiel41,adventure27}

const javelin39=at(classOf('piorun40'),{L:108.7,B:10.9}),laforey41=at(javelin39,{L:110.5,B:11.2})
// Liners of the Second World War with old 6 inch guns on their decks
const rawalpindi39=at(classOf('otranto'),{L:166.9,B:21.7,paint:{grey:[.16,.17,.175],hull:[.05,.053,.056],deck:[.27,.2,.125]},funnels:[[.45,5,4.4,28],[.57,5,4.4,28]],battery:[],single:[...[[.1,12,0],[.2,9.4,0],[.8,9.4,180],[.9,11.6,180]].map(p=>[...p,'s6'])]})
const jervisbay39=at(rawalpindi39,{L:161.7,B:20.8,funnels:[[.48,5.4,4.8,29]],houses:[[.29,.7,16,8.8,2.7],[.3,.68,14,11.5,2.7],[.31,.42,11,14.2,2.6]],bridge:[.33,16.8,1],boats:[.4,.64,14.6]})
const boatClasses={...Object.fromEntries(Object.entries(boats).map(([name,[c]])=>[name,c])),...submarines,...craft,rawalpindi39,jervisbay39,javelin39,laforey41}
const british={...cruisers,...boatClasses,duncan03,formidable01,edward05,nelson08,courageous17,furious17,courageous30,furious39,erebus16,abercrombie15,roberts41,warspite37,elizabeth41,vanguard46,argus18,hermes24,eagle24,formidable40,indomitable41,implacable44,colossus44,unicorn43,attacker42,avenger42,activity42,nairana43,audacity41,arkroyal14,benmychree15,campania15}
// Length, breadth and height of the turret, barrels, how far they reach, their radius, how far it trains
enrol(british,{b18:[13.4,11,3.6,1,15,.66,140],b43:[3.4,3.6,1.9,3,3.8,.12,130],s55:[2.6,2.8,2.1,1,5.4,.16,120],s47:[2.2,2.6,2,1,4.2,.13,130],pom:[3,3.2,1.9,4,1.9,.075,120],bof:[3.2,3.4,2,4,2.2,.065,130],bo2:[1.8,2,1.5,2,2,.055,130],how:[3.4,3.6,2.4,1,3,.4,120]},
  ['courageous30','furious39','roberts41','warspite37','elizabeth41','vanguard46','hermes24','eagle24','formidable40','indomitable41','implacable44','colossus44','unicorn43','attacker42','avenger42','activity42','nairana43','audacity41','caledon17','ceres17','carlisle40','danae18','emerald26','enterprise26','hawkins19','kent28','berwick38','devonshire29','london41','york30','leander33','perth36','arethusa35','southampton37','edinburgh39','fiji40','uganda43','dido40','scylla42','bellona43','abdiel41','adventure27'])
