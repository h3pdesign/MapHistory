import {row,mirror,japanese} from './tanks.js'
import {chiha} from './newTanks.js'
import {walls,metal} from './sdkfz.js'
import {facets} from './britishTanks.js'

// Japanese tanks and self-propelled guns of the Second World War. Drawn as in tanks.js; the fittings stand at the end of each form.
const up=[0,0,Math.PI/2],paint=japanese,joint='rivet'

/** Two bogies with a long spring between them, each on a crank: the suspension that most Japanese tanks share. pairs: the wheels of each bogie, y: height of the spring. */
function cranks(k,pairs,z,y,r){
  for(const s of mirror){k.bar([pairs[0][1],y,s*z],[pairs.at(-1)[0],y,s*z],.06,k.P,.06,16);for(const [i,[a,b]] of pairs.entries()){const m=(a+b)/2,e=i?-1:1;k.bar([a,r+.05,s*z],[b,r+.05,s*z],.035,k.P);k.bar([m,r+.05,s*z],[m+e*.05,y,s*z],.05,k.P,.045,10);k.bar([m,r+.05,s*(z-.08)],[m,r+.05,s*(z+.06)],.06,k.P,.055,12)}}
}
/** The star at the bow, on a plate that leans back by the angle lean. */
const badge=(k,p,lean,r=.07)=>k.at(p,[0,0,lean],()=>k.star([.006,0,0],r,'#c9a24a',[0,Math.PI/2,0]))
/** A gun in a mantlet with a round boss, and a short barrel. */
const small=(k,x,y,z,long,r)=>{k.turned([[-.06,.17],[.08,.16],[.12,.08],[.12,0]],k.P,{centre:[x,y,z]});k.gun([x+.06,y,z],long,r,{collar:.25,look:k.iron})}
/** Low tankette with a driver in front and a turret for one man. long: length of the hull. */
function tankette(k,{long,wide,front,rear,road,r,deck,roof,turret}){
  const {body,box,P}=k,a=long/2,z=wide/2-.1
  k.running({z,wide:.19,ends:[[a-.28,.6,.22],[-a+.28,...rear]],road,r,rollers:row(-a*.35,a*.4,2),rollerY:.78,rollerR:.07,link:.075,style:'bolts',arms:false})
  body([[-a,.85],[-a+.12,.36],[a-.32,.34],[a,.6],[a-.15,.8],[front,.88],[front-.14,roof],[-a*.52,roof],[-a*.6,deck],[-a+.03,deck-.06]],[[.34,z-.2],[.84,z-.18],[.86,z-.02],[roof,z-.12]])
  for(const s of mirror){box([0,.86,s*z],[long*.94,.02,.2],P);k.studs([[-a*.5,roof-.05,s*(z-.105)],[front-.18,roof-.05,s*(z-.105)]],[0,-s*Math.PI/2,0],{gap:.1,r:.012})}
  turret();k.lamp(a-.12,.92,0,.07)
}
/** Hull and wheels of the last large tanks: seven or eight wheels with long springs behind them. */
function great(k,{a,road,r,z,wide,deck,roof,front}){
  const {body,box,P}=k
  k.running({z,wide,ends:[[a-.5,.86,.36],[-a+.5,.78,.32]],road,r,rollers:row(-a*.55,a*.6,3),rollerY:1.12,rollerR:.11,link:.14,style:'spoke',arms:false})
  body([[-a,1.25],[-a+.28,.5],[a-.5,.46],[a,.95],[a-.3,1.2],[front,1.3],[front-.35,roof],[-a*.3,roof],[-a*.36,deck],[-a+.06,deck-.12]],[[.48,z-wide*.6],[1.2,z-wide*.58],[1.22,z+wide*.42],[roof,z+wide*.12]]);k.fender(-a+.02,a-.02,1.2,z,wide+.06)
  for(const s of mirror){for(let i=0;i<road.length-1;i+=2){const m=(road[i]+road[i+1])/2;k.bar([road[i],r+.06,s*(z-wide*.45)],[road[i+1],r+.06,s*(z-wide*.45)],.05,P);k.bar([m,r+.08,s*(z-wide*.5)],[m,.85,s*(z-wide*.5)],.06,P)}k.bar([-a*.55,.86,s*(z-wide*.5)],[a*.5,.86,s*(z-wide*.5)],.07,P,.07,14);k.lamp(a-.32,1.36,s*(z-.2),.09)}
  k.mount([front-.12,1.56,.55],.13);k.mg([front-.04,1.56,.55],.36);k.flap([front-.1,1.62,-.5],[.4,.16],'x',.55);k.hatch(front-.62,roof,.5,.23,.05);k.hatch(front-.62,roof,-.5,.23,.05)
}

export const japaneseTanks={
  type92:{joint,paint,draw:metal(k=>{
    const {body,box,P}=k
    k.running({z:.71,wide:.2,ends:[[1.62,.68,.24],[-1.62,.56,.24]],road:row(-1.15,1.1,6),r:.16,y:.22,rollers:[-.75,0,.8],rollerY:.86,rollerR:.07,link:.08,style:'bolts',arms:false})
    for(const s of mirror)for(const x of [-.93,-.03,.87]){for(let i=0;i<3;i++)box([x,.36+i*.022,s*.58],[.5-i*.13,.016,.07],k.steel);k.bar([x,.38,s*.58],[x,.56,s*.55],.03,P)}
    body([[-1.95,.95],[-1.8,.38],[1.55,.36],[1.95,.62],[1.62,.86],[.98,.95],[.85,1.4],[-.62,1.4],[-.75,1.16],[-1.92,1.08]],[[.36,.5],[.9,.52],[.92,.74],[1.4,.62]]);k.fender(-1.9,1.9,.93,.71,.21)
    k.turned([[0,.48],[.4,.45],[.44,.4],[.47,0]],P,{centre:[-.05,1.4,.05],turn:up,n:30});k.ballGun([.4,1.62,.05],'x',{r:.09,long:.4,jacket:.02});k.hatch(-.1,1.86,.05,.24,.05);k.at([-.02,1.4,.05],[],()=>k.studs(Array.from({length:25},(_,i)=>{const a=i/24*Math.PI*2;return [Math.cos(a)*.475,.05,Math.sin(a)*.475]}),up,{gap:.12,r:.012}))
    // The heavy machine gun beside the driver
    box([.98,1.18,.3],[.16,.36,.5],P);k.ballGun([1.06,1.18,.3],'x',{r:.12,long:.7,jacket:.026});k.flap([.95,1.24,-.28],[.34,.14],'x',.2);for(const s of mirror){k.door([.1,1.16,s*.7],[.42,.36],s,.25);k.lamp(1.72,.96,s*.4,.08);k.studs([[-.6,1.35,s*.635],[.8,1.35,s*.635]],[0,-s*Math.PI/2,0],{gap:.11})}
    k.grille(-1.7,-.9,1.13,-.42,.42,6);k.exhaust(-1.3,1.05,.76,.8,.055);badge(k,[1.785,.74,0],.94);k.equip({tow:[[1.85,.52,.3],[-1.88,.56,.3]],tools:[[-1.3,.99,-.72,1.4]],scopes:[[.12,1.84,-.2]],bins:[[.35,1.02,-.78,.5,.14,.16]],jack:[[-1.7,1.14,.2]]})
  })},
  type94te:{joint,paint,draw:metal(k=>{
    const {box,P}=k
    tankette(k,{long:3.08,wide:1.62,front:1.0,rear:[.56,.2],road:[-.82,-.36,.36,.8],r:.18,deck:1.2,roof:1.2,turret(){
      facets(k,[[1.2,[[.36,.14],[.14,.34],[-.24,.34],[-.42,.14]]],[1.56,[[.3,.11],[.1,.28],[-.22,.28],[-.36,.11]]]].map(([y,p])=>[y,p.map(([x,z])=>[x-.5,z])]));k.ballGun([-.17,1.4,0],'x',{r:.07,long:.36,jacket:.02});k.hatch(-.54,1.56,0,.2,.05)
    }});cranks(k,[[-.82,-.36],[.36,.8]],.56,.52,.18)
    // The driver looks out of a box, the engine sits beside
    box([.82,1.16,-.26],[.32,.3,.46],P);k.flap([.985,1.2,-.26],[.32,.14]);k.louvre([.62,1.212,.3],[.46,.5],'top',6);k.hatch(.74,1.31,-.26,.17,.03);k.door([-1.5,.98,0],[.62,.44],'back');for(const s of mirror)k.flap([.1,1.06,s*.68],[.2,.1],s,.25);k.exhaust(.0,.98,.74,.9,.05)
    badge(k,[1.465,.7,0],.64,.055);k.equip({tow:[[1.45,.5,.26],[-1.5,.54,.26]],tools:[[-.55,.92,-.72,1.4]],rolls:[[-1.2,1.26,0,.8,.07]],bins:[[-1.0,.95,.72,.4,.14,.16]]});k.bar([-1.5,.5,0],[-1.68,.5,0],.03,k.iron)
  })},
  type97te:{joint,paint,draw:metal(k=>{
    const {box,P}=k
    tankette(k,{long:3.7,wide:1.85,front:1.15,rear:[.3,.24],road:[-.82,-.36,.36,.82],r:.2,deck:1.14,roof:1.26,turret(){
      k.cast(k.round(-.02,.44,.46,.42,10,2.3).map(([x,z])=>[x,z]),[[1.26,.97],[1.4,1],[1.64,.92],[1.7,.75]]);small(k,.42,1.48,0,.62,.028);k.cupola(-.12,1.68,0,.2,.09)
    }});cranks(k,[[-.82,-.36],[.36,.82]],.66,.55,.2)
    box([1.08,1.1,-.28],[.2,.3,.46],P);k.flap([1.19,1.14,-.28],[.32,.14]);k.hatch(.72,1.27,-.42,.17,.04);k.grille(-1.7,-1.05,1.13,-.42,.42,6);for(const s of mirror){k.flap([.1,1.1,s*.79],[.2,.1],s,.25);k.lamp(1.62,.96,s*.5,.07)}k.exhaust(-1.25,1.0,.82,.7,.06);k.louvre([-1.83,.95,0],[.6,.3],'back',5)
    badge(k,[1.775,.7,0],.64,.06);k.equip({tow:[[1.76,.5,.3],[-1.8,.54,.3]],tools:[[-.4,.92,-.84,1.4]],scopes:[[.2,1.66,-.2]],cans:[[-1.9,.9,.55]],bins:[[.35,.95,.84,.5,.14,.16]],masts:[[-.7,1.24,.55,1.2]]})
  })},
  chihe:{paint,draw:metal(k=>{
    const {body,box,P}=k
    k.running({z:1.0,wide:.33,ends:[[2.42,.82,.32],[-2.4,.66,.28]],road:row(-1.65,1.6,6),r:.27,y:.34,rollers:[-1.2,0,1.25],rollerY:1.02,rollerR:.09,link:.12,style:'spoke'})
    body([[-2.82,1.15],[-2.55,.42],[2.15,.4],[2.85,.8],[2.45,1.05],[1.5,1.14],[1.42,1.62],[-.95,1.62],[-1.2,1.42],[-2.78,1.3]],[[.4,.78],[1.07,.8],[1.09,1.12],[1.62,1.0]]);k.fender(-2.78,2.78,1.1,1.02,.36)
    facets(k,[[1.62,[[.78,.42],[.4,.8],[-.55,.84],[-1.2,.56]]],[2.2,[[.68,.34],[.32,.66],[-.52,.7],[-1.1,.46]]]]);k.shield([.76,1.92,0],[.22,.4,.52]);k.gun([.84,1.92,0],1.72,.036,{collar:.16});k.cupola(-.3,2.2,.3,.27,.18);k.hatch(-.05,2.2,-.34,.23)
    k.ballGun([1.48,1.38,.45],'x',{r:.12,long:.36,jacket:.02});box([1.48,1.42,-.38],[.08,.3,.5],P);k.flap([1.525,1.45,-.38],[.38,.14]);k.hatch(1.1,1.62,-.4,.22,.04);k.grille(-2.5,-1.3,1.42,-.6,.6,8);for(const s of mirror){k.lamp(2.5,1.14,s*.62,.08);k.exhaust(-1.8,1.28,s*1.02,1.0,.09);k.flap([-.2,1.95,s*.78],[.18,.1],s,.24);k.door([-1.12,1.92,s*.3],[.3,.3],'back')}
    badge(k,[2.65,.925,0],1.01);k.equip({tow:[[2.6,.66,.5],[-2.65,.7,.5]],tools:[[-1.0,1.14,-1.02,1.5]],cable:[[[1.2,1.16,1.1],[0,1.14,1.12],[-1.1,1.16,1.1]]],scopes:[[.4,2.2,.3]],masts:[[-.95,2.18,-.1]],eyes:[[.45,2.12,.55],[.45,2.12,-.55],[-.95,2.12,-.45]],spare:[[2.05,1.1,0,3,.28,-.1]],jack:[[-2.4,1.4,.6]]})
  })},
  keto:{joint,paint,draw:metal(k=>{
    const {body,box,P}=k
    k.running({z:.93,wide:.25,ends:[[1.72,.74,.28],[-1.72,.6,.25]],road:row(-1.2,1.15,6),r:.21,y:.27,rollers:[-.75,0,.8],rollerY:.93,rollerR:.08,link:.09,style:'bolts',arms:false});for(const s of mirror)for(const x of [-.96,-.02,.91]){k.bar([x-.23,.3,s*.78],[x+.23,.3,s*.78],.035,P);k.bar([x,.3,s*.78],[x,.6,s*.74],.045,P)}
    body([[-2.03,1.0],[-1.85,.4],[1.55,.38],[2.05,.68],[1.75,.9],[1.15,1.0],[.85,1.36],[-.7,1.36],[-.85,1.22],[-2.0,1.12]],[[.38,.7],[.96,.72],[.98,1.02],[1.36,.84]]);k.fender(-2.0,2.0,.99,.93,.27)
    // The conical turret of two men
    k.turned([[0,.62],[.36,.52],[.42,.44],[.44,0]],P,{centre:[-.05,1.36,0],turn:up,n:36});k.shield([.5,1.56,0],[.16,.28,.42]);k.gun([.56,1.56,-.03],1.15,.029,{collar:.2,look:k.iron});k.mg([.58,1.56,.12],.3);k.hatch(-.12,1.79,-.16,.2,.05);k.hatch(-.12,1.79,.22,.17,.05);for(const s of mirror)k.flap([-.05,1.6,s*.57],[.18,.09],s,.27)
    k.flap([1.05,1.2,0],[.42,.15],'x',.7);k.hatch(.72,1.37,0,.2,.04);k.grille(-1.8,-1.0,1.2,-.5,.5,7);for(const s of mirror)k.lamp(1.8,1.02,s*.5,.08);k.exhaust(-1.35,1.08,.95,.8,.07);k.louvre([-2.02,.9,0],[.7,.3],'back',5);badge(k,[1.9,.79,0],.94)
    k.equip({tow:[[1.92,.54,.42],[-1.95,.58,.42]],tools:[[-.8,1.02,-.93,1.5]],scopes:[[.18,1.77,-.2],[.18,1.77,.2]],masts:[[-.6,1.36,.55,1.3]],cable:[[[1.4,1.02,.95],[.4,1.02,.98],[-.8,1.02,.95]]],jack:[[-1.7,1.2,.55]],eyes:[[.3,1.76,.36],[.3,1.76,-.36]]})
  })},
  honi3:{joint:'none',paint,draw:metal(k=>{
    const {box,P}=k;chiha(k)
    // A closed house of flat plates round the gun
    facets(k,[[1.5,[[1.05,.62],[.72,1.02],[-.8,1.04],[-1.15,.74]]],[2.34,[[.78,.5],[.55,.78],[-.75,.82],[-1.0,.6]]]]);k.shield([.96,1.9,0],[.24,.5,.56]);k.gun([1.04,1.9,0],2.0,.05,{brake:true,collar:.4});k.bar([1.0,1.71,0],[1.85,1.73,0],.05,P,.05,12)
    for(const s of mirror){k.studs([[-.75,1.57,s*1.03],[.68,1.57,s*1.01]],[0,-s*Math.PI/2,0]);k.studs([[-.7,2.27,s*.845],[.5,2.27,s*.81]],[0,-s*Math.PI/2,0]);k.flap([-.1,2.0,s*.92],[.2,.1],s,.27);k.flap([.86,2.05,s*.62],[.22,.1],'x',.3)}k.door([-1.08,1.92,0],[.72,.6],'back',.18);k.hatch(-.35,2.34,.38,.24,.05);k.hatch(-.35,2.34,-.38,.24,.05)
    box([1.38,1.34,-.38],[.08,.26,.46],P);k.flap([1.43,1.36,-.38],[.34,.13]);k.mount([1.36,1.32,.42],.11);k.equip({sight:[[.3,2.42,.3]],scopes:[[.25,2.34,-.3]],eyes:[[.45,2.3,.6],[.45,2.3,-.6]],masts:[[-.85,2.34,-.4]],rolls:[[-1.35,1.62,0,1.1,.1]]})
  })},
  horo:{joint:'none',paint,draw:metal(k=>{
    const {box,bar,P}=k;chiha(k)
    // The short howitzer of 1905 behind a shield bent round it
    walls(k,[[1.0,.72],[.6,1.05],[-.35,1.05]],[[.72,.66],[.42,.95],[-.12,.95]],1.48,2.34,{back:false,floor:1.52,thick:.03});k.shield([.95,1.86,0],[.2,.62,.66]);k.at([.95,1.9,0],[0,0,.12],()=>{k.slides(.25,()=>{k.gun([0,0,0],1.25,.1,{collar:.5,look:k.iron});k.turned([[-.85,.15],[-.1,.15],[0,.13]],k.steel,{n:20});box([-.82,0,0],[.26,.34,.34],k.steel)});box([-.1,-.2,0],[1.7,.16,.34],P)})
    for(const s of mirror){box([.35,1.68,s*.3],[.9,.4,.05],P);k.studs([[-.3,1.56,s*1.055],[.58,1.56,s*1.055]],[0,-s*Math.PI/2,0]);k.flap([.86,2.08,s*.5],[.2,.1],'x',.3);bar([-.35,1.5,s*1.0],[-1.9,1.5,s*.95],.02,P);bar([-.35,1.75,s*1.0],[-1.9,1.75,s*.95],.014,P);for(const x of [-1.1,-1.9])bar([x,1.45,s*.97],[x,1.75,s*.97],.016,P)}
    for(let i=0;i<4;i++)bar([-.75+i*.2,1.52,.72],[-.75+i*.2,1.95,.72],.075,k.iron,.02,12);box([1.38,1.34,-.38],[.08,.26,.46],P);k.flap([1.43,1.36,-.38],[.34,.13]);k.mount([1.36,1.32,.42],.11);k.equip({sight:[[.55,2.2,.42]],boxes:[[-1.4,1.62,-.4,.6,.26,.4]],rolls:[[-1.85,1.62,0,1.0,.1]]})
  })},
  kami:{paint:'#5c6446',draw:metal(k=>{
    const {body,box,bar,P}=k
    k.running({z:1.12,wide:.29,ends:[[1.9,.8,.3],[-1.95,.36,.3]],road:[-1.2,-.62,.45,1.05],r:.28,y:.34,rollers:[-.6,.65],rollerY:1.0,rollerR:.09,link:.1,style:'spoke',arms:false})
    // A tight steel box wider than the tracks, and the floats before and behind it
    body([[-2.35,1.15],[-2.15,.42],[1.75,.4],[2.35,.82],[2.3,1.1],[1.55,1.62],[-2.1,1.62],[-2.35,1.4]],[[.4,.9],[1.05,.92],[1.07,1.34],[1.62,1.22]])
    k.loft([[2.36,.78,1.56,1.34],[2.9,.62,1.5,1.36],[3.35,.66,1.38,1.28],[3.7,.98,1.26,.95]].map(([x,a,b,w])=>[[x,a,-w*.86],[x,a+(b-a)*.35,-w],[x,b,-w*.96],[x,b,w*.96],[x,a+(b-a)*.35,w],[x,a,w*.86]]),P);k.loft([[-2.36,.82,1.52,1.3],[-3.1,.72,1.42,1.28],[-3.7,1.0,1.32,1.05]].map(([x,a,b,w])=>[[x,a,-w*.88],[x,a+(b-a)*.35,-w],[x,b,-w*.96],[x,b,w*.96],[x,a+(b-a)*.35,w],[x,a,w*.88]]),P)
    k.seam([2.92,1.5,0],[3.7,1.27,0]);for(const z of [-.62,.62]){k.seam([2.4,1.56,z],[3.6,1.3,z]);k.seam([-2.4,1.52,z],[-3.6,1.34,z])}for(const x of [2.44,-2.44])for(const s of mirror){box([x,1.3,s*1.36],[.2,.16,.05],k.steel);bar([x,1.6,s*.5],[x,1.6,s*.8],.03,k.steel)}
    k.turned([[0,.62],[.42,.55],[.5,.46],[.52,0]],P,{centre:[.0,1.62,0],turn:up,n:36});k.shield([.55,1.86,0],[.16,.3,.44]);k.gun([.62,1.86,-.03],1.1,.029,{collar:.2,look:k.iron});k.mg([.64,1.86,.13],.3)
    // Raised hatch, trunk for the air and hood over the exhaust keep the waves out
    k.turned([[0,.3],[.22,.3],[.24,.27],[.26,0]],P,{centre:[-.12,2.1,0],turn:up,n:28});k.hatch(-.12,2.34,0,.24,.05);k.turned([[0,.34],[.7,.34],[.78,.4],[.86,.36],[.9,0]],P,{centre:[-1.25,1.62,.3],turn:up,n:28});for(const e of [.2,.45])k.ring([-1.25,1.62+e,.3],.345,.012,k.steel,[Math.PI/2,0,0],26)
    k.ballGun([1.84,1.42,.5],'x',{r:.11,long:.34,jacket:.02,tilt:0});box([1.72,1.55,-.42],[.4,.28,.5],P);k.flap([1.93,1.58,-.42],[.34,.12]);k.hatch(1.15,1.63,.45,.22,.05);k.grille(-2.05,-1.55,1.63,-.95,-.25,5);k.exhaust(-1.5,1.52,1.3,1.1,.08)
    // Two screws under the rear float and the rudders behind them
    for(const s of mirror){bar([-2.2,.62,s*.5],[-2.75,.56,s*.5],.03,k.steel);k.at([-2.78,.56,s*.5],[],()=>{for(let i=0;i<3;i++)k.at([0,0,0],[i/3*Math.PI*2,0,0],()=>box([0,.12,0],[.02,.2,.09],['#a5823f','metal'],[0,.6,0]));k.ball([0,0,0],.045,['#a5823f','metal'],{n:10})});box([-3.0,.62,s*.5],[.26,.36,.02],P);k.lamp(2.1,1.42,s*.95,.07);for(const x of [-1.2,.6])bar([x,1.62,s*1.16],[x,1.9,s*1.16],.012,k.iron)}for(const s of mirror)bar([-1.2,1.9,s*1.16],[.6,1.9,s*1.16],.012,k.iron)
    k.equip({tow:[[3.62,1.12,.4],[-3.66,1.16,.4]],masts:[[-.75,1.62,-.8,1.5]],cable:[[[1.3,1.65,-1.05],[.3,1.65,-1.12],[-1.2,1.65,-1.08]]],eyes:[[2.9,1.54,.9],[2.9,1.54,-.9],[-2.9,1.48,.9],[-2.9,1.48,-.9]],scopes:[[.3,2.13,-.2]]})
  })},
  chito:{paint,draw:metal(k=>{
    const {box,P}=k
    great(k,{a:3.12,road:row(-2.15,1.95,7),r:.3,z:1.18,wide:.45,deck:1.58,roof:1.86,front:2.2})
    facets(k,[[1.86,[[1.3,.42],[.75,.98],[-.75,1.0],[-1.65,.6]]],[2.55,[[1.05,.34],[.6,.74],[-.7,.78],[-1.5,.48]]]]);k.shield([1.26,2.2,0],[.3,.5,.62]);k.gun([1.36,2.2,0],3.4,.056,{collar:.1});k.cupola(-.35,2.54,.4,.31,.24);k.hatch(-.2,2.55,-.4,.25,.05)
    for(const s of mirror){k.flap([-.05,2.25,s*.88],[.2,.1],s,.33);k.exhaust(-2.3,1.42,s*1.2,.9,.1)}k.door([-1.6,2.2,0],[.5,.42],'back',.18);k.grille(-2.75,-1.35,1.59,-.75,.75,9)
    badge(k,[2.97,1.075,0],.876,.08);k.equip({tow:[[2.98,.8,.62],[-3.0,.8,.62]],tools:[[-.8,1.28,-1.36,1.5]],cable:[[[1.9,1.32,1.38],[.4,1.28,1.41],[-1.4,1.3,1.4]]],scopes:[[.45,2.55,.36],[.45,2.55,-.36]],masts:[[-1.25,2.55,.25]],eyes:[[.7,2.48,.6],[.7,2.48,-.6],[-1.3,2.48,.5]],spare:[[2.55,1.27,0,4,.36,-.35]],jack:[[-2.6,1.6,.95]]})
  })},
  chiri:{paint,draw:metal(k=>{
    const {box,P}=k
    great(k,{a:3.62,road:row(-2.7,2.4,8),r:.32,z:1.24,wide:.56,deck:1.66,roof:1.96,front:2.6})
    // The long turret for a loader driven by a motor
    facets(k,[[1.96,[[1.55,.46],[.95,1.08],[-1.0,1.12],[-2.0,.72]]],[2.76,[[1.25,.36],[.75,.82],[-.92,.88],[-1.82,.58]]]]);k.shield([1.5,2.34,0],[.34,.56,.7]);k.gun([1.62,2.34,0],3.3,.056,{collar:.1});k.cupola(-.45,2.75,.45,.33,.25);k.hatch(-.2,2.76,-.42,.26,.05)
    // A second gun in the bow, where others have a machine gun
    box([2.52,1.6,.55],[.32,.44,.6],P);k.shield([2.68,1.6,.55],[.18,.28,.36]);k.gun([2.74,1.6,.55],1.1,.028,{collar:.2})
    for(const s of mirror){k.flap([-.1,2.4,s*.99],[.22,.1],s,.31);k.exhaust(-2.75,1.45,s*1.28,1.0,.1)}k.door([-1.93,2.32,0],[.6,.5],'back',.2);k.grille(-3.2,-1.6,1.67,-.8,.8,10)
    badge(k,[3.47,1.075,0],.876,.08);k.equip({tow:[[3.48,.8,.66],[-3.5,.8,.66]],tools:[[-1.0,1.28,-1.46,1.5]],cable:[[[2.2,1.32,1.48],[.5,1.28,1.52],[-1.6,1.3,1.5]]],scopes:[[.55,2.76,.36],[.55,2.76,-.36]],masts:[[-1.5,2.76,.25]],eyes:[[.85,2.68,.66],[.85,2.68,-.66],[-1.6,2.68,.55]],spare:[[3.05,1.27,0,4,.42,-.35]]})
  })}
}
