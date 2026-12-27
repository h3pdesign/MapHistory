// Classes of warships that fought in none of the 3D battles: Britain and the Commonwealth. Fields as in ../steelClasses.js and ../capitalClasses.js, see ../sovietClasses.js for an example.
// Length, beam, guns and their order are published ones, see data/navies/british-classes.txt; houses, bridges, masts, funnels and heights are set by hand after descriptions, so they are estimates.
// Only the stand and the build of the register load this file.
import {classOf,enrol} from '../steelShip.js'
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

const british={duncan03,formidable01,edward05,nelson08,courageous17,furious17,courageous30,furious39,erebus16,abercrombie15,roberts41,warspite37,elizabeth41,vanguard46,argus18,hermes24,eagle24,formidable40,indomitable41,implacable44,colossus44,unicorn43,attacker42,avenger42,activity42,nairana43,audacity41,arkroyal14,benmychree15,campania15}
// Length, breadth and height of the turret, barrels, how far they reach, their radius, how far it trains
enrol(british,{b18:[13.4,11,3.6,1,15,.66,140],b43:[3.4,3.6,1.9,3,3.8,.12,130],s55:[2.6,2.8,2.1,1,5.4,.16,120],s47:[2.2,2.6,2,1,4.2,.13,130],pom:[3,3.2,1.9,4,1.9,.075,120],bof:[3.2,3.4,2,4,2.2,.065,130],bo2:[1.8,2,1.5,2,2,.055,130]},
  ['courageous30','furious39','roberts41','warspite37','elizabeth41','vanguard46','hermes24','eagle24','formidable40','indomitable41','implacable44','colossus44','unicorn43','attacker42','avenger42','activity42','nairana43','audacity41'])
