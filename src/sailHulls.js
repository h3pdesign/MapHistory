// Hulls of warships under sail by navy and time. What tells them apart follows sources named in docs/ships.md:
// English ships had a round tuck, sides that lean in far and low channels; Dutch ships a square tuck, upright sides, high channels
// and little draught; French ships stood between them and were larger. Danes and Swedes built in the Dutch manner, with a deeper hull.
// From 1811 British ships had a round bow. Sizes in metres; the numbers of a form that are not in the sources are read off old pictures.
//
// Heights over the water: beak where the head starts below the forecastle, royal a last step of the stern, counter the foot of the windows,
// channel the planks that spread the shrouds. The rest of a form:
// at places along the hull, bow .5 and stern -.5, where royal, poop and quarterdeck end and the forecastle begins
// sheer rise aft and forward · home how far the sides lean in · pinch how much more they do at the stern · stern how much narrower it is
// tuck heights between which the hull narrows aft · square a flat stern below the windows · bulge curve of the stern · rake its overhang
// entry where the bow begins to round · bow its fullness above the water · head length for the ship's, height for the waist's, lift of its curve, and where the bend of its lower edge lies
// crest height of the taffrail · arch its form · lanterns their places, size last · quarter length, width and form of the side galleries
// arms colour of the shield carved on the stern · balcony rows of windows with an open walk · wreath gilded rings round the upper ports · lion colour of a lion as figurehead
// wreath 2 rings only the ports of the highest guns · carved a set of statues from src/shipCarving.js
export const plain={at:[0,-.335,-.03,.225],sheer:[1.25,.75],home:.17,pinch:0,stern:.24,tuck:[1.6,-3.6],bulge:1.1,rake:.15,entry:.24,bow:2.6,head:[.075,.98,.4],crest:.7,arch:'round',lanterns:[-2.6,0,2.6,1],quarter:[.105,.95,''],balcony:[]}
const red=[.42,.05,.03],gold=[.6,.42,.1],orange=[.55,.2,.03],blue=[.03,.07,.3]
const forms={
  // High stern, much sheer and a long, low head
  dutch1640:{at:[-.43,-.3,-.1,.27],sheer:[4,1.7],home:.17,pinch:.16,stern:.3,tuck:[.9,-2.4],square:1,bulge:.3,rake:.24,entry:.2,bow:2.7,head:[.15,.62,-.1],crest:1.5,arch:'horns',lanterns:[0,1.5],quarter:[.13,.8,'turret'],lion:red,arms:orange},
  danish1640:{at:[-.42,-.27,-.02,.2],sheer:[3.1,1.3],home:.25,pinch:.12,stern:.26,tuck:[2.4,-3],bulge:.4,rake:.22,entry:.2,bow:2.5,head:[.165,.7,.05],crest:1.1,arch:'round',lanterns:[-1.7,0,1.7,1.25],quarter:[.15,1.15,'turrets'],lion:gold,arms:red},
  dutch1670:{at:[0,-.37,-.07,.26],sheer:[3.1,1.6],home:.1,pinch:.17,stern:.28,tuck:[.7,-2.2],square:1,bulge:.25,rake:.2,entry:.17,bow:3,head:[.115,.8,.35],crest:2.5,arch:'horns',lanterns:[-2,0,2,1.3],quarter:[.085,.8,'scroll'],lion:red,arms:orange},
  // The Sovereign of the Seas after the engraving by John Payne, 1637
  english1637:{at:[-.42,-.31,-.06,.21],sheer:[2.5,1.7],home:.27,pinch:.05,stern:.22,tuck:[2.7,-3],bulge:.4,rake:.2,entry:.21,bow:2.5,head:[.2,.8,.12,[.3,.6]],crest:1.5,arch:'round',lanterns:[0,2.5],quarter:[.2,1.45,'royal'],wreath:2,lion:gold,arms:red,carved:'sovereign'},
  english1670:{at:[-.43,-.32,.01,.19],sheer:[2.2,1.5],home:.29,pinch:.02,stern:.2,tuck:[3.1,-3],bulge:.45,rake:.18,entry:.22,bow:2.4,head:[.1,1.08,.95],crest:1,arch:'flat',lanterns:[-2.9,0,2.9,1.45],quarter:[.12,1.3,'dome'],wreath:1,lion:gold,arms:red},
  french1690:{at:[0,-.36,-.02,.22],sheer:[1.3,.7],home:.21,pinch:0,stern:.2,tuck:[.8,-2.8],square:1,bulge:.35,rake:.12,entry:.25,bow:2.2,head:[.115,.95,.6],crest:1.2,arch:'round',lanterns:[-2.6,0,2.6,1.9],quarter:[.11,1.2,'open'],balcony:[1,2],arms:blue},
  danish1670:{at:[0,-.34,-.08,.24],sheer:[2.7,1.4],home:.16,pinch:.1,stern:.25,tuck:[.8,-2.6],square:1,bulge:.35,rake:.18,entry:.2,bow:2.6,head:[.115,.88,.5],crest:1.8,arch:'round',lanterns:[-2.2,0,2.2,1.35],quarter:[.105,1,'dome'],lion:gold,arms:red},
  swedish1670:{at:[-.42,-.3,-.04,.24],sheer:[3,1.5],home:.2,pinch:.12,stern:.24,tuck:[.8,-2.8],square:1,bulge:.35,rake:.2,entry:.21,bow:2.5,head:[.125,.85,.4],crest:1.9,arch:'horns',lanterns:[-2.4,0,2.4,1.4],quarter:[.115,1.1,'turret'],lion:gold,arms:blue},
  danish1710:{at:[0,-.35,-.03,.22],sheer:[1.9,1.1],home:.17,pinch:.05,stern:.23,tuck:[1.4,-3],bulge:.5,rake:.15,entry:.22,bow:2.5,head:[.095,1,.8],crest:1.2,arch:'round',lanterns:[-2.3,0,2.3,1.2],quarter:[.105,1.1,'dome'],lion:gold,arms:red},
  swedish1710:{at:[0,-.32,0,.2],sheer:[2.2,1.2],home:.19,pinch:.05,stern:.24,tuck:[.8,-2.8],square:1,bulge:.45,rake:.16,entry:.23,bow:2.4,head:[.1,.95,.7],crest:1.4,arch:'flat',lanterns:[-2.3,0,2.3,1.2],quarter:[.11,1.1,'open'],balcony:[1],lion:gold,arms:blue},
  // The ships of the line
  british1750:{at:[0,-.3,.01,.2],sheer:[2,1.3],home:.22,bulge:.6,rake:.18,entry:.23,bow:2.5,head:[.085,1.12,1],crest:1,arch:'flat',lanterns:[-2.6,0,2.6,1.25],quarter:[.105,1.1,'']},
  french1750:{at:[0,-.34,-.02,.24],sheer:[1.3,.8],home:.17,stern:.26,bulge:.8,entry:.26,bow:2.2,head:[.09,1,.7],crest:1.3,lanterns:[-2.2,0,2.2,1.2],quarter:[.085,1,'open'],balcony:[2]},
  british1800:{},
  french1800:{at:[0,-.37,.02,.21],sheer:[.8,.45],home:.13,stern:.3,tuck:[1.9,-3.4],bulge:1.5,rake:.13,entry:.27,bow:2.15,head:[.07,.95,.3],crest:1.5,arch:'shoe',lanterns:[0,1.1],quarter:[.075,.8,'scroll']},
  spanish1800:{at:[0,-.31,-.03,.22],sheer:[1.3,.8],home:.19,stern:.22,bulge:1,entry:.21,bow:2.8,head:[.08,1.02,.6],crest:1.2,arch:'flat',lanterns:[-2.6,0,2.6,1.1],quarter:[.1,1.1,'open'],balcony:[2]},
  dutch1800:{at:[0,-.35,-.06,.25],sheer:[2,1.3],home:.11,stern:.2,tuck:[1.2,-3],bulge:.7,entry:.17,bow:3,head:[.085,1.05,.8],crest:1.6,arch:'round',lanterns:[-2,0,2,1],quarter:[.095,.95,'dome'],lion:red},
  danish1800:{at:[0,-.36,-.03,.23],sheer:[1.1,.65],home:.15,stern:.34,tuck:[2.2,-3.4],bulge:1.2,entry:.24,bow:2.4,head:[.075,1,.5],crest:1,lanterns:[0,1.1],quarter:[.085,.8,'scroll']},
  british1827:{at:[0,-.36,.03,.19],sheer:[.6,.35],home:.09,stern:.3,bulge:3,rake:.12,entry:.25,bow:2.1,head:[.055,.95,.2],crest:.5,arch:'flat',lanterns:[0,.9],quarter:[.09,1,'']}
}
// Length, beam and heights of the three-decker, two-decker and small ship of each form, which modelOf scales by the number of guns
const old={old:true,masts:[45,51,40]},two={old:true,masts:[38,43,32]},small={old:true,masts:[25,28,21]},mid={lateen:true}
const sizes={
  dutch1640:{two:{...two,masts:[35,39,28],L:43,B:10.6,ports:[1.6,3.5],upperPort:5.6,waist:4.4,upper:6.4,poop:8.9,royal:10.6,beak:4.1,counter:3.4,channel:4.3},small:{...small,masts:[22,25,18],L:31,B:7.6,ports:[1.5],upperPort:3.5,waist:2.6,upper:4.3,poop:6.3,royal:7.4,beak:2.3,counter:2.5,channel:2.4}},
  danish1640:{two:{...two,masts:[37,42,31],L:42,B:10.9,ports:[1.8,3.8],upperPort:5.9,waist:5,upper:7,poop:9.3,royal:10.9,beak:4.6,counter:1.8,channel:2.9},small:{...small,masts:[24,27,20],L:29.5,B:7.5,ports:[1.6],upperPort:3.6,waist:2.8,upper:4.5,poop:6.3,beak:2.5,counter:1.3,channel:1.3}},
  dutch1670:{three:{...old,masts:[42,47,35],L:48.5,B:12.8,ports:[1.8,3.8,5.8],upperPort:7.7,waist:6.7,upper:8.7,poop:11.2,beak:6.1,counter:3.7,channel:6.5},two:{...two,masts:[36,41,30],L:44.5,B:11.8,ports:[1.6,3.6],upperPort:5.7,waist:4.6,upper:6.5,poop:8.9,beak:4.3,counter:3.4,channel:4.5},small:{...small,masts:[24,27,20],L:31.5,B:7.9,ports:[1.5],upperPort:3.4,waist:2.6,upper:4.1,poop:5.8,beak:2.3,counter:2.4,channel:2.4}},
  english1637:{three:{...old,masts:[52,57,43],L:52.6,B:14.7,ports:[1.8,3.9,6.1],upperPort:8.1,waist:7.4,upper:9.3,poop:11.1,royal:12.2,beak:6.1,counter:3.7,channel:5.1}},
  english1670:{three:{...old,masts:[45,50,38],L:51,B:13.9,ports:[1.8,3.9,6.1],upperPort:8.2,waist:7.3,upper:9.3,poop:11.5,royal:12.8,beak:6.4,counter:2.7,channel:3.1},two:{...two,masts:[39,43,32],L:45.5,B:12,ports:[1.7,3.8],upperPort:5.9,waist:5,upper:7,poop:9.2,beak:4.5,counter:2.3,channel:2.9}},
  french1690:{three:{...old,masts:[48,55,42],L:56,B:14.7,ports:[2,4.2,6.4],upperPort:8.5,waist:7.7,upper:9.6,poop:11.5,beak:6.8,counter:3.4,channel:5.3},two:{...two,masts:[41,47,35],L:48,B:12.8,ports:[2,4.2],upperPort:6.3,waist:5.5,upper:7.4,poop:9.2,beak:5,counter:3.3,channel:5}},
  danish1670:{three:{...old,L:50.5,B:13.2,ports:[1.8,3.9,6],upperPort:8,waist:7,upper:9,poop:11.6,beak:6.3,counter:3.4,channel:5.1},two:{...two,L:44.5,B:11.6,ports:[1.7,3.7],upperPort:5.8,waist:4.8,upper:6.8,poop:9.1,beak:4.4,counter:3.1,channel:4.6},small:{...small,L:30.5,B:7.8,ports:[1.6],upperPort:3.5,waist:2.7,upper:4.3,poop:6,beak:2.4,counter:2.3,channel:2.5}},
  swedish1670:{three:{...old,masts:[46,53,41],L:51.5,B:12.9,ports:[1.9,4,6.1],upperPort:8.1,waist:7.2,upper:9.2,poop:11.9,royal:13.2,beak:6.4,counter:3.5,channel:5.2},two:{...two,masts:[39,45,33],L:44.5,B:11.5,ports:[1.7,3.7],upperPort:5.8,waist:4.8,upper:6.9,poop:9.3,royal:10.4,beak:4.4,counter:3.1,channel:4.6},small:{...small,masts:[25,28,21],L:30.5,B:7.8,ports:[1.6],upperPort:3.5,waist:2.7,upper:4.4,poop:6.2,beak:2.4,counter:2.3,channel:2.5}},
  danish1710:{three:{...old,L:52,B:14,ports:[1.9,4,6.1],upperPort:8.1,waist:7.4,upper:9.2,poop:11.2,beak:6.4,counter:1.8,channel:5.2},two:{...two,L:46.5,B:12.4,ports:[1.8,3.9],upperPort:6,waist:5.2,upper:7,poop:8.8,beak:4.6,counter:1.6,channel:4.8},small:{...small,L:32,B:8.4,ports:[1.7],upperPort:3.7,waist:2.9,upper:4.5,beak:0,counter:1.2,channel:2.7}},
  swedish1710:{three:{...old,L:53,B:13.8,ports:[1.9,4,6.1],upperPort:8.1,waist:7.3,upper:9.2,poop:11.4,beak:6.4,counter:3.4,channel:5.2},two:{...two,L:46.5,B:12.1,ports:[1.8,3.9],upperPort:6,waist:5.1,upper:7,poop:9,beak:4.6,counter:3.1,channel:4.8},small:{...small,L:32,B:8.2,ports:[1.7],upperPort:3.7,waist:2.8,upper:4.5,poop:5.9,counter:1.2,channel:2.6}},
  british1750:{three:{...mid,L:54.5,B:15.4,upper:10,poop:12.4,beak:6.9,channel:5.5},two:{...mid,L:50.5,B:14.1,poop:10.2,beak:5.1,channel:5.2}},
  french1750:{three:{...mid,L:57,B:15.8,poop:11.8,beak:7,channel:5.7},two:{...mid,L:53.5,B:14.2,poop:9.6,beak:5.1,channel:5.4}},
  british1800:{four:{beak:9,channel:9.4},three:{beak:7,channel:7.6},two:{beak:5.2,channel:5.6}},
  french1800:{four:{L:62,B:16.4,beak:9,channel:9.4},three:{L:60.5,B:16.2,waist:8.2,poop:11.6,beak:7,channel:8.2},two:{L:57.5,B:14.9,waist:6.2,poop:9.4,beak:5.2,channel:6.1}},
  spanish1800:{four:{L:60.5,B:16.4,beak:9,channel:9.4},three:{L:56.5,B:15.9,upper:10.1,poop:12.4,beak:7,channel:7.7},two:{L:52.5,B:14.5,upper:8.2,poop:10.4,beak:5.2,channel:5.7}},
  dutch1800:{two:{L:52,B:14.4,ports:[1.9,4.2],upperPort:6.5,waist:5.4,upper:7.5,poop:9.6,beak:4.9,channel:5.2}},
  danish1800:{two:{L:52.5,B:14,poop:9.3,beak:5.2,channel:5.7}},
  british1827:{three:{L:60,B:16.6,waist:9.3,upper:9.9,poop:11.7,channel:8.4},two:{L:57,B:15.4,waist:7.4,upper:8,poop:9.7,channel:6.4}}
}
const flags={danish:'danish',sweden:'swedish',dutch:'dutch',redEnsign1660:'english',blueEnsign1660:'english',bourbon:'french',french:'french',italy:'french',ottoman:'french',spanish:'spanish'}
/**
 * The form of hull for a year and the flag that a ship shows, by its name in src/seaView.js. Undefined outside 1600 to 1850.
 * Navies without a form of their own have the nearest: Russia the British one, Turkey and Napoleon's Italy the French one, whose builders they had.
 */
export function hullOf(year,flag){
  if(year<1600||year>1850||!flag)return
  const navy=flags[flag]
  if(year<1700)return navy==='french'?'french1690':navy==='english'?'english1670':navy==='danish'?year<1650?'danish1640':'danish1670':navy==='swedish'&&year>1660?'swedish1670':year<1660&&navy!=='dutch'||year<1650?'dutch1640':'dutch1670'
  if(year<1720)return navy==='danish'||navy==='swedish'?navy+1710:undefined
  if(year<1785)return navy==='french'?'french1750':'british1750'
  if(year<1815)return (navy||'british')+1800
  return navy==='french'?'french1800':flag==='russian'?'british1800':'british1827'
}
/** Adds a class for every form and size to classes, and its kinds to modelOf. */
export function addHulls(classes,modelOf){
  const kinds=Object.entries(modelOf)
  for(const [form,all] of Object.entries(sizes))for(const [size,own] of Object.entries(all)){
    const name=form+size,base=classes[size]||{}
    classes[name]={...base,...own,form:{...plain,...forms[form],early:/1637$|1640$/.test(form)}}
    // Three decks were rare in the navies without a three-decker here; their largest ships had two.
    for(const [kind,[of,scale]] of kinds)if(of===size||own.old&&size==='small'&&(of==='frigate'||of==='brig')||of==='four'&&size==='three'&&!all.four)modelOf[form+' '+kind]=[name,scale*(of==='four'&&size==='three'?1.05:1)]
    if(size==='two'&&!all.three)for(const [kind,[of,scale]] of kinds)if(of==='three'||of==='four')modelOf[form+' '+kind]=[name,1.06*scale]
  }
}

// Class templates sampled from each namesake's src/shipyard/<ship>/plan.js.
// At fractions of the recorded deck length, take the rise of gunDeck (Beagle:
// upperDeck) above its minimum in cm. Then read section(x) at .5, .8, 1, 1.3
// and 1.9 times the water height in ship.js, in percent of the greatest sampled
// half-breadth. Close the stem at the last station. Keeping the reduced lines
// here avoids loading six complete shipyards in the fleet renderer.
const stations=[0,.05,.1,.2,.3,.4,.5,.6,.7,.8,.85,.9,.95,.975,1]
function curve(row){
  // Monotone cubic interpolation through the stations, without overshooting the beam.
  const slopes=row.slice(1).map((w,i)=>(w-row[i])/(stations[i+1]-stations[i]))
  const tangent=row.map((_,i)=>{
    const a=slopes[i-1]??slopes[0],b=slopes[i]??slopes.at(-1)
    return a*b>0?2*a*b/(a+b):0
  })
  return x=>{
    if(x<=0)return row[0]
    if(x>=1)return row.at(-1)
    let i=0
    while(stations[i+1]<x)i++
    const h=stations[i+1]-stations[i],t=(x-stations[i])/h,u=1-t
    return (1+2*t)*u*u*row[i]+(1+2*u)*t*t*row[i+1]+t*u*h*(u*tangent[i]-t*tangent[i+1])
  }
}
function lines(length,...rows){
  const [rise,lower,bilge,water,gun,upper]=rows.map(curve)
  return {length,rise,lower,bilge,water,gun,upper}
}
const vasa=lines(47.7,
  [276,242,203,117,70,28,9,0,3,22,36,52,70,74,74],
  [17,24,40,73,85,92,92,92,90,75,54,26,4,4,0],
  [36,44,59,80,90,97,98,98,98,89,80,60,6,4,0],
  [46,53,66,82,92,98,100,100,99,93,86,69,21,4,0],
  [53,60,69,83,91,95,97,97,97,94,88,74,42,12,0],
  [56,60,67,76,80,81,80,80,80,82,80,70,50,31,0])
const jylland=lines(64.1,
  [48,36,27,12,5,1,0,1,13,37,54,75,98,110,122],
  [4,4,24,59,78,88,91,87,72,52,37,16,3,3,0],
  [3,12,43,78,91,97,99,96,86,69,54,33,5,3,0],
  [3,33,58,87,96,99,99,98,91,78,65,47,17,3,0],
  [57,73,83,94,98,100,100,99,95,87,82,69,47,30,0],
  [66,73,78,85,89,90,91,90,88,83,79,71,53,40,0])
const dannebroge=lines(49.6,
  [113,97,84,47,28,14,1,0,6,26,37,48,65,74,80],
  [3,3,11,49,72,81,84,83,77,62,44,23,6,3,0],
  [3,15,55,82,93,97,98,97,96,87,76,54,20,6,0],
  [2,52,76,92,98,100,100,100,99,93,85,69,40,18,0],
  [48,70,79,91,97,99,99,99,99,94,88,76,48,25,0],
  [56,58,62,73,78,80,81,81,81,80,75,69,54,47,0])
const victory=lines(56.7,
  [81,64,48,28,12,4,0,1,6,19,23,30,35,37,39],
  [2,12,26,64,82,88,90,90,86,78,66,43,14,3,0],
  [19,52,66,87,93,96,97,97,96,92,87,76,53,33,0],
  [37,63,74,90,95,98,100,100,98,95,91,80,58,38,0],
  [60,72,79,90,96,98,100,100,100,96,93,84,64,42,0],
  [61,66,70,74,76,77,77,76,76,75,75,71,56,39,0])
const constitution=lines(53.3,
  [108,87,73,52,27,9,0,0,1,12,21,31,41,47,55],
  [3,7,18,45,68,80,88,90,87,76,63,41,11,3,0],
  [4,26,50,77,87,94,97,98,96,90,83,66,36,11,0],
  [3,55,72,84,91,97,99,100,98,93,85,74,49,27,0],
  [18,71,79,87,92,95,96,96,95,90,84,74,53,36,0],
  [63,72,75,79,83,85,86,87,87,84,82,77,67,53,0])
const beagle=lines(27.4,
  [51,47,40,25,17,10,5,3,2,1,0,0,0,0,0],
  [4,4,13,39,61,74,81,81,74,57,45,25,4,3,0],
  [4,18,44,79,90,96,98,98,94,83,74,53,21,4,0],
  [4,54,74,88,95,98,100,100,97,90,83,66,36,16,0],
  [66,72,80,88,94,96,97,97,95,91,86,73,50,32,0],
  [64,69,77,85,90,93,94,94,93,89,84,73,52,37,0])

export function hullLines(c,f,high){
  const p=c.old?(f.early?vasa:dannebroge):c.funnel?jylland:
    c.ports.length>1?victory:c.upperPort?constitution:beagle
  // The two-decker carries one fewer full tier above its lower battery.
  const home=f.home/plain.home*(p===victory&&c.ports.length===2?.8:1)
  const gap=c.ports[0],mix=(a,b,t)=>a+(b-a)*t
  const clamp=t=>Math.max(0,Math.min(1,t))
  function sheer(s){
    // Retain period sheer at both ends of early ships with raised castles.
    const rise=p.rise(s+.5),end=s>0?1:0
    return c.old?rise/p.rise(end)*f.sheer[end]*c.L/57:rise*.01*c.L/p.length*f.sheer[end]/plain.sheer[end]
  }
  function half(s,y){
    // Warp the forward stations for the navy's specified entry and fullness.
    const bow=clamp(s*2),x=s+.5-bow*bow*(1-bow)*(f.entry-plain.entry+.08*(f.bow-plain.bow))
    const aft=clamp((-s-.25)*4)**2
    let w
    if(y< -1.3)w=mix(p.bilge(x),p.lower(x),clamp((-y-1.3)/2.3))
    else if(y<0)w=mix(p.water(x),p.bilge(x),-y/1.3)
    else if(y<gap)w=mix(p.water(x),p.gun(x),y/gap)
    else{
      const gun=p.gun(x),t=clamp((y-gap)/(high-gap)),lean=t*t*(3-2*t)
      const change=p.upper(x)-gun
      w=gun+change*lean*(change<0?home:1)
      w*=1-f.pinch*aft*lean
    }
    // A flat tuck carries more of the transom down to the waterline.
    const tuck=clamp((y-f.tuck[1])/(f.tuck[0]-f.tuck[1]))
    w+=aft*(plain.stern-f.stern)*100*tuck
    if(f.square)w=mix(w,100*(1-f.stern),aft*tuck*(1-clamp(y/high)))
    return c.B*.005*Math.max(0,Math.min(100,w))
  }
  return {sheer,half}
}
