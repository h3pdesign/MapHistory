import {looks} from './gunKit.js'

// What only one of the steel guns of guns.js has, for fineGuns.js. Drawn after photographs of guns in museums. Places in metres, sizes of barrel, breech and cylinders in calibres.
// rows: the barrel, [share of its length, radius]. low and highs: the cylinders below and above it. shield: rows [height, x, half width, half width of the opening]. struts: [x, y, X, Y, z, radius].
const {dark,steel,rope,wood,black,canvas}=looks,mirror=[-1,1]

/** Steps and grips for two men who rode in front of the shield. */
const riders=({k,P,R,half,side})=>{for(const s of mirror){const z=s*(half+side)/2,w=.17;for(const e of mirror)k.tube([[.12,R+.12,z+e*w],[.34,R+.1,z+e*w],[.42,R-.22,z+e*w*.8],[.36,R-.28,z+e*w*.8]],[.014,.014,.014,.014],P,{n:6});k.box([.26,R+.1,z],[.24,.012,w*2],P);k.box([.36,R-.28,z],[.1,.014,w*1.7],P);k.tube([[.2,R+.12,z+s*w],[.22,R+.42,z+s*(w+.02)],[.06,R+.42,z+s*(w+.02)]],[.01,.01,.01],dark,{n:6})}}
/** Shoes that press against the wheels, on rods from the trail. */
const brakes=({k,P,R,half,side})=>{for(const s of mirror){const a=2.75;k.at([Math.cos(a)*(R+.028),R+Math.sin(a)*(R+.028),s*half],[0,0,a],()=>k.box([0,0,0],[.05,.2,.085],dark));k.bar([Math.cos(a)*(R+.05),R+Math.sin(a)*(R+.05),s*half],[-R*.72,R*.92,s*(side+.02)],.014,P,.014,8)};k.bar([-R*.72,R*.92,-side-.05],[-R*.72,R*.92,side+.05],.016,dark,.016,8)}
/** Drag ropes hung up in loops. */
const coil=({k},[x,y,z],h=.34)=>{for(let i=0;i<4;i++)k.tube([[x,y,z-.05+i*.012],[x+.03+i*.008,y-h*.5,z-.09+i*.01],[x+.03,y-h,z+i*.012],[x+.03+i*.008,y-h*.5,z+.09-i*.01],[x,y,z+.05-i*.012]],Array(5).fill(.013),rope,{n:6,steps:3});k.bar([x-.03,y,z],[x+.05,y+.01,z],.012,dark,.012,8)}
/** A clamp that holds the barrel on the road, folded down on the trail. */
const german={wheel:{n:12},extra:c=>{riders(c);brakes(c)}}
const schneider=(x,w,o)=>[[.5,x,w,0],[.62,x+.02,w,0],[.74,x-.02,w,o],[.9,x-.12,w,o],[1.08,x-.21,w,o],[1.42,x-.34,w*.98,o],[1.435,x-.345,w*.98,0],[1.6,x-.4,w*.95,0]]

export const gunFit={
  // First World War
  'fr-75':{breech:'nord',u:.95,wheel:{n:14},low:{kind:'box',r:.95,w:1.05,front:.76,y:.92},rows:[[0,1.02],[.3,1],[.62,.86],[.98,.76],[.985,.86],[1,.86]],seats:[-1,1],
    shield:[[.42,.3,.62,.16],[.86,.3,.62,.16],[1.2,.26,.62,.13],[1.22,.25,.62,0],[1.42,.18,.62,0]],windows:[[-.36,1.12,.12,.1]],
    // Rollers under the muzzle run onto the cradle when the barrel comes back
    slide:({k,P,m,cal})=>{k.box([m-cal*.9,-cal*1.05,0],[cal*1.5,cal*.7,cal*1.9],P);for(const s of mirror)for(const x of [-.5,-1.3])k.bar([m+cal*x,-cal*1.35,s*cal*.7],[m+cal*x,-cal*1.35,s*cal*1.25],cal*.3,dark,cal*.3,14)},
    // Shoes under the wheels, on long arms, held the gun still
    extra:({k,P,R,half,side})=>{for(const s of mirror){k.box([-.22,.02,s*half],[.34,.03,.12],P);k.box([-.4,.07,s*half],[.03,.12,.12],P);for(const e of mirror)k.bar([-.3,.05,s*half+e*.05],[-.75,R*.62,s*(side+.06)],.014,P,.014,8);k.bar([-.18,.05,s*(half-.07)],[.1,R*.6,s*(side+.12)],.013,P,.013,8)};k.bar([-.75,R*.62,-side-.1],[-.75,R*.62,side+.1],.02,P,.02,10);k.bar([.28,.62,-.2],[.28,.62,.2],.013,dark)}},
  'gb-18':{breech:'screw',wheel:{n:14,w:.076},low:{kind:'none'},rows:[[0,1.15],[.3,1.12],[.305,.95],[.965,.72],[.97,.84],[1,.84]],highs:[{r:1.0,front:.76,back:.16,y:1.02,bands:[.12]}],arc:[-2.3,-1.5],seats:[-1,1],
    shield:[[.34,.24,.6,0],[.66,.27,.62,0],[.84,.27,.62,.15],[1.2,.22,.62,.15],[1.42,.17,.62,.15],[1.44,.16,.62,0],[1.56,.1,.62,0]],windows:[[-.36,1.24,.12,.1]],
    // The spring case is wound with rope that repairs could use
    cradle:({k,P,b,L,cal})=>{const y=cal*2.02,n=22,x=b+L*.36;for(let i=0;i<n;i++)k.ring([x+i*L*.014,y,0],cal*1.03,cal*.09,rope,[0,Math.PI/2,0],22);k.box([b+L*.76+cal*.6,y,0],[cal*1.1,cal*2.5,cal*2.2],P);k.box([b+L*.33,cal*.4,0],[cal*2.6,cal*1.6,cal*3.0],P)},
    extra:c=>{coil(c,[.32,.8,.32]);coil(c,[.32,.8,-.32]);brakes(c)}},
  'de-fk96':{...german,shield:[[.42,.2,.56,.1],[.78,.25,.62,.1],[1.2,.2,.62,.12],[1.36,.17,.62,.09],[1.38,.16,.62,0],[1.45,.13,.62,0]],windows:[[-.34,1.24,.14,.12]],rows:[[0,1.12],[.3,1.1],[.31,1.02],[.48,1],[.49,.86],[.9,.78],[.905,.88],[1,.88]],low:{front:.86,r:.72},seats:[-1,1]},
  'ru-76':{breech:'screw',wheel:{n:14,shoe:true},low:{kind:'tube',r:.98,front:.72,y:.95},rows:[[0,1.1],[.42,1.08],[.43,.84],[.965,.7],[.97,.8],[1,.8]],seats:[-1,1],
    shield:[[.36,.2,.6,0],[.56,.22,.6,0],[.58,.22,.6,.27],[1.24,.18,.6,.27],[1.26,.18,.64,0],[1.44,.16,.64,0],[1.52,.1,.64,0]],windows:[],
    cradle:({k,b,L,cal})=>{const x=b+L*.72+cal*.13,y=-cal*1.93;for(let i=0;i<5;i++){const a=i/5*Math.PI*2+.3;k.bar([x,y,0],[x,y+Math.cos(a)*cal*.7,Math.sin(a)*cal*.7],cal*.12,dark,cal*.1,8)}}},
  'fr-155':{breech:'screw',wheel:{kind:'spoke',n:10,w:.15,twin:true,rim:'solid'},rows:[[0,1.12],[.3,1.1],[.305,1.0],[.55,.94],[.555,.88],[.97,.72],[.975,.8],[1,.8]],low:{front:.52,r:.95,w:1.3},trail:{h:.34,t:.09,spread:.34,spade:.32},side:.34,ammo:{cased:false,bags:true,n:4},sizes:1,
    cheek:[[.42,.7],[.3,1.15],[.13,1.52],[.05,1.62],[-.08,1.62],[-.16,1.5],[-.3,1.15],[-.5,.85],[-.5,.62],[.42,.62]],
    extra:({k,P,R})=>{k.pad([.42,R+.05,0],[.55,.42,.72],P,[],.08);k.bar([.7,R+.1,0],[.86,R+.05,0],.05,dark);for(const s of mirror)k.tube([[.68,R+.2,s*.16],[.78,R+.12,s*.16],[.78,R-.06,s*.16],[.68,R-.1,s*.16]],[.018,.018,.018,.018],dark,{n:7})}},
  'cz-lefh14':{...german,rows:[[0,1.02],[.45,1],[.455,.88],[.95,.8],[.955,.88],[1,.88]],low:{front:.9,r:.8},shield:[[.45,.26,.6,.15],[.9,.3,.6,.15],[1.26,.24,.6,.16],[1.5,.18,.58,.13],[1.52,.17,.57,0],[1.58,.15,.53,0]],ammo:{cased:false}},
  'de-lefh16':{...german,rows:[[0,1.02],[.42,1],[.44,.96],[.45,.86],[.97,.76],[.98,.8],[1,.8]],low:{front:.66,r:.82},shield:[[.55,.2,.4,.2],[1.02,.3,.6,.2],[1.1,.29,.62,.17],[1.42,.18,.56,.17],[1.52,.13,.56,.13],[1.55,.11,.55,0],[1.66,.05,.5,0]],windows:[[.3,1.44,.12,.16]],ammo:{cased:false}},
  'de-sfh13':{...german,wheel:{n:12,w:.085},rows:[[0,.95],[.5,.93],[.505,.82],[.97,.74],[.98,.8],[1,.8]],low:{front:.86,r:.7},shield:[[.55,.24,.58,.22],[1.1,.32,.62,.22],[1.5,.2,.6,.2],[1.52,.19,.59,0],[1.62,.14,.54,0]],windows:[[-.38,1.36,.14,.12]],trail:{h:.26},ammo:{cased:false}},
  'de-k17':{...german,rows:[[0,1.2],[.3,1.16],[.305,1.02],[.5,.94],[.505,.82],[.975,.62],[.98,.74],[1,.74]],low:{front:.56,r:.95},shield:[[.7,.3,.58,.18],[1.3,.38,.62,.18],[1.5,.34,.64,.17],[1.68,.24,.62,.13],[1.7,.22,.61,0],[1.84,.12,.54,0]],windows:[[-.36,1.6,.14,.12]],trail:{h:.32},
    extra:c=>{brakes(c);const {k,P,T}=c;for(const s of mirror){k.box([-T*.72,.62,s*.2],[.26,.2,.1],P);k.tube([[-T*.7,.44,s*.3],[-T*.8,.3,s*.36],[-T*.92,.24,s*.34]],[.02,.02,.02],P,{n:6})}}},
  'de-morser10':{...german,wheel:{n:12,w:.13},rows:[[0,.98],[.5,.96],[.505,.86],[.95,.82],[.96,.88],[1,.88]],low:{front:.72,r:.62},highs:[{r:.42,front:.7,z:0}],trail:{h:.36,t:.07},ammo:{cased:false,n:3},
    // Plates around the wheels kept them from sinking in
    extra:c=>{brakes(c);const {k,P,R,half}=c;for(const s of mirror)k.wheels([0,R,s*half],R,()=>{for(let i=0;i<12;i++){const a=(i+.5)/12*Math.PI*2-Math.PI/2;k.at([Math.cos(a)*(R+.022),R+Math.sin(a)*(R+.022),s*half],[0,0,a],()=>{k.box([0,0,0],[.045,R*.46,.34],P);for(const e of mirror){k.box([-.045,0,e*.1],[.06,.12,.02],dark)}k.box([-.02,R*.26,0],[.03,.06,.2],dark)})}})}},
  'gb-60':{breech:'screw',wheel:{n:12,w:.13},rows:[[0,1.15],[.24,1.12],[.245,1.02],[.45,.94],[.455,.84],[.965,.62],[.97,.76],[1,.76]],low:{kind:'none'},highs:[{r:.5,z:-.62,front:.52},{r:.5,z:.62,front:.52}],trail:{h:.32},ammo:{cased:false,bags:true},extra:brakes},
  'gb-45how':{wheel:{n:14,w:.076},rows:[[0,1.05],[.55,1],[.555,.84],[.95,.8],[.96,.9],[1,.9]],low:{front:.86,r:.85,w:1.05},shield:[[.42,.26,.6,.16],[.9,.3,.6,.16],[1.4,.2,.6,.16],[1.42,.19,.6,0],[1.5,.15,.6,0]],windows:[[-.36,1.24,.12,.1]],seats:[-1,1],ammo:{cased:false},extra:c=>{coil(c,[.34,.86,.36]);brakes(c)}},
  'gb-6inhow':{breech:'screw',wheel:{n:12,w:.13},rows:[[0,1.02],[.45,1],[.455,.86],[.95,.8],[.96,.9],[1,.9]],low:{front:.8,r:.66,w:1.1},highs:[{r:.3,z:0,front:.62}],trail:{h:.3},ammo:{cased:false,bags:true},extra:brakes},
  'gb-37mountain':{breech:'screw',wheel:{n:10},rows:[[0,1.08],[.45,1.04],[.455,.9],[1,.84]],low:{front:.98,r:.75},highs:[{r:.34,front:.9}],trail:{tube:.036,spade:.12},shield:[[.3,.22,.5,.16],[.75,.26,.5,.16],[1.0,.18,.5,.16],[1.02,.17,.5,0],[1.08,.14,.5,0]],windows:[[-.32,.9,.1,.08]],ammo:{cased:false}},
  'fr-155c':{breech:'screw',wheel:{n:14,w:.12,shoe:true},rows:[[0,1.02],[.5,1],[.505,.86],[.95,.8],[.96,.86],[1,.86]],low:{front:.96,r:.82,w:1.02},shieldAt:.45,shield:schneider(.6,.62,.25),windows:[[-.42,1.3,.12,.1]],trail:{h:.26},ammo:{cased:false,bags:true},extra:brakes},
  'it-65':{wheel:{n:12,w:.05},rows:[[0,1.08],[.45,1.04],[.455,.9],[.95,.82],[.96,.95],[1,.95]],low:{front:.92,r:.72},shield:[[.3,.2,.42,.12],[.66,.24,.42,.12],[.92,.18,.42,.12],[.94,.17,.42,0],[1.0,.14,.42,0]],windows:[[-.27,.86,.09,.08]],trail:{h:.13},seats:[[-.6,.62,-.24]]},
  'at-10cm':{...german,rows:[[0,1.02],[.5,1],[.505,.88],[.95,.82],[.955,.9],[1,.9]],low:{front:.95,r:.8},shield:[[.45,.26,.6,.16],[.92,.3,.6,.16],[1.3,.23,.6,.16],[1.32,.22,.6,0],[1.48,.15,.6,0]],windows:[[-.36,1.26,.13,.1]],ammo:{cased:false}},
  'at-15cm':{...german,wheel:{n:12,w:.09},rows:[[0,.98],[.5,.96],[.505,.86],[.95,.8],[.955,.86],[1,.86]],low:{front:.95,r:.7},shield:[[.5,.26,.6,.22],[1.0,.32,.62,.22],[1.46,.22,.62,.2],[1.48,.21,.62,0],[1.62,.14,.62,0]],windows:[[-.4,1.34,.14,.12]],trail:{h:.27},ammo:{cased:false}},
  'ru-122':{breech:'screw',wheel:{n:14,shoe:true,w:.08},rows:[[0,1.02],[.5,1],[.505,.88],[.95,.82],[.955,.9],[1,.9]],low:{front:.98,r:.85,w:1.02},shield:schneider(.5,.62,.2).map(([y,...r])=>[y*.95,...r]),windows:[[-.38,1.2,.12,.1]],ammo:{cased:false},extra:brakes},
  'ru-152':{breech:'screw',wheel:{n:14,shoe:true,w:.09},rows:[[0,1.02],[.5,1],[.505,.86],[.95,.8],[.955,.88],[1,.88]],low:{front:1,r:.82,w:1.02},shield:schneider(.56,.62,.24),windows:[[-.42,1.28,.12,.1]],trail:{h:.26},ammo:{cased:false},extra:brakes},
  // Second World War
  'de-lefh18':{wheel:{kind:'spoke',n:12,w:.1,rim:'solid'},rows:[[0,1.1],[.35,1.05],[.355,.92],[.6,.86],[.605,.8],[.95,.7],[.955,.78],[1,.78]],low:{kind:'tube',r:.66,front:.66,y:.95},highs:[{r:.6,front:.62}],
    shield:[[.5,.36,.62,.24],[.95,.3,.84,.24],[1.18,.18,.86,.22],[1.52,-.02,.8,.17],[1.54,-.03,.79,0],[1.62,-.07,.72,0]],windows:[[-.42,1.34,.16,.14]],trail:{h:.24,t:.075},ammo:{cased:false}},
  'de-pak40':{wheel:{kind:'spoke',n:8,w:.12,rim:'solid'},breech:'wedge',rows:[[0,1.12],[.3,1.08],[.305,.98],[.42,.96],[.425,.84],[1,.62]],low:{front:.44,r:.6,w:1.2},trail:{tube:.05,spread:.3,y:.56},
    shield:[[.5,.3,.42,.15],[.72,.3,.66,.15],[.8,.28,.84,.14],[.98,.16,.84,.14],[1,.15,.84,0],[1.22,-.01,.76,0]],windows:[[-.36,1.09,.13,.09]],double:.03,apron:[[.14,.3,.56],[.32,.31,.6],[.48,.3,.6]],sight:'scope',right:false},
  'gb-25':{breech:'drop',brake:'pair',wheel:{n:6,w:.2,size:.09},rows:[[0,1.12],[.28,1.08],[.285,.98],[.4,.95],[.42,.8],[1,.7]],low:{front:.7,r:.92,w:1.15},
    shield:[[.42,.45,.34,0],[.56,.43,.62,0],[.7,.4,.76,.2],[1.0,.29,.78,.2],[1.3,.18,.78,.17],[1.32,.17,.78,0],[1.44,.12,.76,0],[1.46,.11,.72,0]],windows:[[-.4,1.16,.15,.13]],
    trail:{z:.4,z2:.3,h:.2,lever:true,line:[[.2,R25(.1),R25(-.1)],[-.7,.84,.62],[-1.5,.62,.42],[-2.05,.38,.16],[-2.5,.26,.1]]},
    // The turning platform, a wheel of steel laid flat, and the ropes at the shield
    extra:c=>{const {k,P,kit}=c;k.at([-.2,.03,0],[0,0,Math.PI/2],()=>{kit.crisp([[-.02,.82],[-.02,.98],[0,.98],[0,.86],[.045,.86],[.045,.82],[-.02,.82]],P,{n:56});kit.crisp([[-.01,0],[-.01,.12],[.06,.1],[.06,0]],P,{n:24})});for(let i=0;i<12;i++){const a=i/12*Math.PI*2;k.at([-.2+Math.cos(a)*.46,.04,Math.sin(a)*.46],[0,-a,0],()=>k.box([0,0,0],[.74,.022,.045],P))}
      coil(c,[.42,1.0,.55],.4);coil(c,[.42,1.0,.42],.4);k.bar([.46,.72,-.62],[.46,.72,.62],.016,canvas,.016,8);for(let i=0;i<6;i++)k.bar([.46,.72,-.6+i*.21],[.46,.72,-.5+i*.21],.018,dark,.018,8)}},
  'us-105':{wheel:{n:8,w:.21,size:.06},rows:[[0,1.14],[.3,1.1],[.305,.96],[.94,.78],[.945,.86],[1,.86]],low:{front:.84,r:.72,w:1.05},highs:[{r:.55,front:.78,bands:[.2,.92]}],trail:{h:.21,t:.07},
    shield:[[.44,.34,.48,.27],[.74,.34,.48,.27],[1.0,.32,.48,.27],[1.02,.32,.86,.25],[1.28,.27,.86,.25],[1.34,.26,.56,.25],[1.48,.23,.56,.26]],windows:[[-.4,1.38,.14,.1]],apron:[[.16,.3,.56],[.42,.34,.56]],ammo:{part:.52,long:.72}},
  'ru-zis3':{breech:'drop',brake:'pair',wheel:{n:6,w:.17,size:.05,tread:'lug'},trail:{tube:.055,spread:.3},rows:[[0,1.08],[.22,1.06],[.225,.92],[1,.66]],low:{front:.56,r:.72,w:1},highs:[{r:.62,front:.5,bands:[.3,.88]}],
    shield:[[.46,.34,.46,.17],[.68,.33,.48,.17],[.82,.32,.72,.17],[1.02,.27,.74,.17],[1.16,.23,.74,.15],[1.18,.22,.74,0],[1.36,.16,.73,0],[1.4,.15,.68,0]],windows:[[-.4,1.1,.12,.12]],apron:[[.2,.3,.44],[.44,.33,.46]]},
  'jp-92':{wheel:{kind:'holes',n:8,w:.07,rim:'iron'},breech:'screw',rows:[[0,1.1],[.5,1.06],[.51,.92],[1,.84]],low:{front:.86,r:.6},trail:{tube:.03,spread:.36,spade:.1,y1:.18},shield:[[.26,.18,.44,.15],[.5,.2,.44,.15],[.74,.14,.42,.14],[.76,.13,.41,0],[.82,.11,.36,0]],windows:[[-.27,.66,.08,.07]]},
  'de-pak36':{wheel:{n:8,w:.12,size:.08,tread:'rib'},rows:[[0,1.5],[.26,1.45],[.27,1.15],[.95,.86],[.96,1.05],[1,1.05]],u:1.55,low:{front:.5,r:1.05,w:1.4,y:1.35},trail:{tube:.036,spread:.34,spade:.13,y1:.2},side:.13,
    shield:[[.34,.2,.36,.12],[.5,.2,.5,.12],[.7,.14,.62,.11],[.83,.05,.62,.1],[.85,.04,.62,0],[.98,-.07,.58,0]],windows:[[-.24,.84,.1,.06]],apron:[[.12,.2,.4],[.32,.21,.42]],sight:'scope',right:false},
  'de-sfh18':{wheel:{kind:'holes',n:8,w:.17,rim:'solid'},rows:[[0,1.12],[.32,1.08],[.325,.96],[.5,.92],[.505,.82],[.96,.7],[.965,.78],[1,.78]],low:{kind:'tube',r:.7,front:.54},highs:[{r:.66,front:.46}],struts:[[.62,.82,-.02,1.62,.3,.085]],trail:{h:.32,t:.1,spread:.3,spade:.28},side:.36,
    extra:({k,P,R})=>{k.bar([.3,R-.12,-.6],[.3,R-.12,.6],.04,P)},ammo:{cased:false}},
  'de-k18':{wheel:{kind:'holes',n:10,w:.24,rim:'solid'},rows:[[0,1.15],[.28,1.12],[.285,1],[.45,.94],[.455,.82],[.98,.56],[.985,.66],[1,.66]],low:{kind:'tube',r:.7,front:.42},highs:[{r:.6,z:-.7,front:.4},{r:.6,z:.7,front:.4}],struts:[[1.1,.95,.1,1.85,.46,.1]],trail:{h:.42,t:.1,line:[[1.3,1.05,.7],[-.5,1.2,.78],[-2.6,1.05,.6],[-4.2,.6,.24],[-4.8,.4,.1]],z:.5,z2:.34},side:.46,ammo:{cased:false,n:3},
    // The gun slides back in its carriage as well, on rails over a round base
    extra:({k,P,kit,R})=>{k.at([.5,0,0],[0,0,Math.PI/2],()=>kit.crisp([[0,.85],[.06,.85],[.1,.6],[.2,.55],[.2,.4],[.62,.36],[.62,0]],P,{n:44}));for(const s of mirror){k.box([-.3,1.26,s*.5],[2.7,.07,.14],dark);k.bar([-1.8,1.2,s*.72],[-3.6,.9,s*.6],.03,P)}k.box([-2.7,.98,0],[1.6,.04,1.5],P)}},
  'gb-6pdr':{breech:'drop',wheel:{n:6,w:.16,size:.07},rows:[[0,1.3],[.3,1.25],[.31,1],[.95,.74],[.955,.95],[1,.95]],low:{front:.52,r:.85,w:1.2},trail:{tube:.05,spread:.32},shield:[[.32,.26,.5,.13],[.5,.26,.56,.13],[.62,.22,.86,.13],[.86,.1,.86,.12],[.88,.09,.86,0],[1.0,.03,.82,0],[1.03,.02,.7,0]],windows:[[-.3,.94,.12,.05]],apron:[[.12,.26,.48],[.3,.27,.5]],sight:'scope',right:false},
  'gb-17pdr':{breech:'drop',wheel:{n:6,w:.19,size:.07},rows:[[0,1.25],[.28,1.2],[.285,1.02],[.4,1],[.405,.86],[1,.68]],low:{front:.42,r:.78,w:1.15},trail:{h:.2,t:.07,spread:.3},shield:[[.42,.3,.6,.16],[.66,.3,.64,.16],[.78,.27,.96,.15],[1.08,.14,.96,.14],[1.1,.13,.96,0],[1.24,.05,.9,0]],windows:[[-.34,1.17,.14,.07]],double:.035,sight:'scope',right:false},
  'us-37':{breech:'drop',u:1.5,wheel:{n:8,w:.14,size:.06},rows:[[0,1.5],[.3,1.4],[.31,1.1],[.96,.84],[.965,1.02],[1,1.02]],low:{front:.42,r:1,w:1.4,y:1.35},side:.13,trail:{tube:.034,spread:.32,spade:.12,y1:.2},shield:[[.32,.22,.3,.1],[.5,.22,.5,.1],[.74,.16,.52,.09],[.76,.15,.52,0],[.86,.11,.48,0],[.9,.1,.4,0]],windows:[[-.22,.82,.09,.045]],sight:'scope',right:false},
  'us-pack75':{wheel:{n:6,w:.15,size:.07},rows:[[0,1.08],[.6,1.04],[.61,.9],[1,.84]],low:{front:.98,r:.7},highs:[{r:.5,front:.9,free:true,y:-3.4}],trail:{h:.13,z:.17,z2:.13},seats:[],ammo:{long:.5}},
  'us-longtom':{breech:'screw',wheel:{n:6,w:.24,size:.09,tread:'rib'},rows:[[0,1.2],[.12,1.18],[.125,1.08],[.32,1.02],[.325,.92],[.98,.66],[1,.66]],low:{front:.42,r:1.05,w:1.25,y:.9},highs:[],side:.36,
    cheek:[[.5,1.08],[.36,1.6],[.2,1.95],[.16,2.2],[-.02,2.62],[-.16,2.6],[-.2,2.2],[-.26,1.9],[-.42,1.55],[-.75,1.22],[-.75,1.0],[.5,1.0]],struts:[[-.04,2.5,1.25,2.05,.43,.075]],trail:{h:.42,t:.13,spread:.26,y:1.0,y1:.42,spade:.34},ammo:{cased:false,bags:true,n:4},extra:heavyUS()},
  'us-8in':{breech:'screw',wheel:{n:6,w:.24,size:.09,tread:'rib'},rows:[[0,1.02],[.3,1],[.305,.92],[.5,.88],[.505,.8],[.98,.7],[1,.7]],low:{front:.52,r:.82,w:1.05,y:.8},highs:[],side:.36,
    cheek:[[.5,1.08],[.36,1.6],[.2,1.95],[.16,2.2],[-.02,2.62],[-.16,2.6],[-.2,2.2],[-.26,1.9],[-.42,1.55],[-.75,1.22],[-.75,1.0],[.5,1.0]],struts:[[-.04,2.5,1.12,2.2,.43,.075]],trail:{h:.42,t:.13,spread:.26,y:1.0,y1:.42,spade:.34},ammo:{cased:false,bags:true,n:3},extra:heavyUS()},
  'ru-45':{breech:'drop',u:1.4,wheel:{n:8,w:.12,size:.05,tread:'rib'},rows:[[0,1.35],[.24,1.3],[.25,1.06],[.96,.8],[.965,.95],[1,.95]],low:{front:.5,r:.95,w:1.3,y:1.25},side:.14,trail:{tube:.038,spread:.32,spade:.13,y1:.2},shield:[[.3,.22,.32,.12],[.5,.22,.46,.12],[.6,.21,.66,.12],[.82,.15,.66,.11],[.84,.14,.66,0],[1.0,.08,.6,0],[1.03,.07,.5,0]],windows:[[-.24,.9,.1,.08]],apron:[[.1,.2,.32],[.28,.23,.34]],sight:'scope',right:false},
  'ru-ml20':{breech:'screw',brake:'slots',wheel:{n:8,w:.2,size:.07,tread:'rib',twin:true},rows:[[0,1.1],[.35,1.06],[.355,.94],[.6,.88],[.605,.8],[1,.68]],low:{front:.66,r:.85,w:1.1},highs:[],side:.32,struts:[[.56,.84,.42,2.3,.42,.095]],trail:{h:.3,t:.1,spread:.3,spade:.28},
    shield:[[.8,.26,.5,.32],[1.1,.24,.66,.32],[1.5,.18,.68,.3],[1.72,.14,.68,.24],[1.74,.13,.68,0],[1.9,.1,.6,0]],windows:[[-.46,1.6,.14,.12]],ammo:{cased:false}},
  'it-47':{breech:'drop',u:1.35,wheel:{n:0,kind:'holes',w:.07,rim:'solid'},rows:[[0,1.3],[.5,1.2],[.51,1],[.95,.9],[.96,1.05],[1,1.05]],low:{front:.72,r:.9,w:1.25,y:1.2},side:.12,trail:{tube:.03,spread:.4,spade:.11,y1:.17},sight:'scope',right:false},
  // After 1945
  'ru-m46':{breech:'wedge',brake:'pepper',wheel:{n:8,w:.26,size:.07},rows:[[0,1.2],[.2,1.16],[.205,1.04],[.36,.98],[.365,.86],[1,.6]],low:{front:.36,r:.7,w:1.05},highs:[{r:.72,front:.34,z:0}],side:.32,struts:[[.5,.95,.1,1.62,.42,.07]],trail:{h:.32,t:.12,spread:.28,spade:.3},
    shield:[[.8,.32,.56,.32],[1.15,.28,.66,.32],[1.55,.14,.72,.26],[1.78,.05,.7,.2],[1.8,.04,.68,0],[1.9,0,.6,0]],windows:[[-.48,1.6,.14,.12]],
    extra:({k,P,T})=>{for(const s of mirror){k.pad([-T*.72,.48,s*1.32],[.7,.42,.34],P,[],.07);for(const x of [-.2,.2])k.box([-T*.72+x,.48,s*1.32],[.05,.46,.38],dark)}},ammo:{part:.66,long:1.05}},
  'us-m198':{breech:'screw',brake:'two',wheel:{n:8,w:.28,size:.05},rows:[[0,1.1],[.3,1.06],[.305,.94],[1,.68]],low:{front:.42,r:.72,w:1.1},highs:[{r:.42,z:-.6,front:.42},{r:.42,z:.6,front:.42}],side:.36,struts:[[.62,.95,.0,1.95,.46,.075]],trail:{h:.3,t:.12,spread:.28,spade:.36},ammo:{cased:false,bags:true},
    extra:({k,P,kit})=>{k.at([.35,0,0],[0,0,Math.PI/2],()=>kit.crisp([[0,.62],[.05,.62],[.1,.4],[.1,.14],[.7,.14],[.7,0]],P,{n:36}))}},
  'de-fh70':{breech:'drop',brake:'two',wheel:{n:8,w:.3,size:.06},rows:[[0,1.12],[.3,1.08],[.305,.95],[1,.68]],low:{front:.44,r:.8,w:1.15},highs:[],side:.36,struts:[[.6,.95,.15,1.72,.44,.08]],trail:{h:.32,t:.13,spread:.26,spade:.36},ammo:{cased:false,bags:true},
    // The engine that lets it drive by itself sits in front of the axle, small wheels carry the trails
    extra:({k,P,kit,T})=>{k.pad([.85,.72,0],[.75,.5,1.15],P,[],.05);for(let i=0;i<9;i++)k.box([1.23,.55+i*.042,0],[.014,.016,.8],dark);k.bar([.7,1,-.45],[.45,1.2,-.62],.035,dark);k.box([.55,.98,.55],[.5,.06,.4],P);for(const s of mirror)kit.wheel([-T*.8,.34,s*1.62],s,{kind:'air',r:.33,w:.16,n:6,tread:'rib',look:P})}},
  'gb-light':{breech:'drop',brake:'pair',wheel:{n:6,w:.2,size:.07},rows:[[0,1.16],[.3,1.1],[.305,.95],[1,.68]],low:{front:.4,r:.72,w:1.1},highs:[{r:.42,front:.36}],side:.26,arms:true,struts:[[.42,.5,.05,1.05,.32,.05]],
    // The trail is bent from tubes, so that the breech can go down between them; the round platform lies below
    trail:{kind:'none'},extra:({k,P,kit,R,half,T})=>{
      for(const s of mirror){k.tube([[.3,.52,s*.3],[-.4,.56,s*.44],[-1.4,.62,s*.5],[-2.4,.46,s*.36],[-T,.2,s*.08]],[.055,.06,.06,.055,.05],P,{n:14,steps:6});k.loft([[.1,.5,.26],[.06,R,half-.08]].map(([x,y,z])=>[[x-.09,y-.05,s*z],[x+.09,y-.05,s*z],[x+.09,y+.05,s*z],[x-.09,y+.05,s*z]]),P);for(const x of [-.7,-1.1])k.box([x,.6,s*.62],[.05,.05,.3],P)}
      for(const [x,z,y] of [[-1.5,.5,.6],[-2.3,.38,.48],[.1,.32,.52]])k.bar([x,y,-z],[x,y,z],.035,P);k.box([-T,.14,0],[.12,.34,.5],P);k.loft([0,.02].map(d=>[[-T+.02-d,.25,-.3],[-T+.02-d,.25,.3],[-T-.2-d,-.05,.34],[-T-.2-d,-.05,-.34]]),P);k.ring([-T-.18,.28,0],.05,.017,steel,[Math.PI/2,0,0],20)
      k.at([-.25,.02,0],[0,0,Math.PI/2],()=>kit.crisp([[-.01,.74],[-.01,.86],[.04,.86],[.04,.74],[-.01,.74]],P,{n:48}));for(let i=0;i<8;i++){const a=i/8*Math.PI*2;k.at([-.25+Math.cos(a)*.4,.03,Math.sin(a)*.4],[0,-a,0],()=>k.box([0,0,0],[.7,.02,.05],P))}
      k.box([-.05,.5,0],[.5,.09,.6],P)}},
  'us-m777':{breech:'screw',brake:'two',rows:[[0,1.08],[.3,1.04],[.305,.92],[1,.66]],low:{front:.36,r:.5,w:.9},highs:[],side:.36,build:m777,ammo:false,scale:1.4},
  'de-c36':{breech:'wedge',rows:[[0,1.25],[.3,1.2],[.305,1.08],[.45,1.0],[.455,.9],[.975,.66],[.98,.78],[1,.78]],low:{front:.36,r:.7,w:1.1},build:coastal,arc:false}
}
function R25(d){return .625+d}
/** The heavy carriage that the 155 mm gun and the 8-inch howitzer share. */
function heavyUS(){return ({k,P,kit,R})=>{
  k.at([-.08,0,0],[0,0,Math.PI/2],()=>kit.crisp([[.62,.5],[.98,.5],[1.02,.42],[1.08,.42],[1.08,0]],P,{n:40}))
  k.pad([.0,R+.12,0],[2.1,.26,1.05],P,[],.05);k.box([1.12,R+.1,0],[.24,.34,.62],P);k.bar([1.2,R+.1,-.28],[1.2,R+.1,.28],.06,dark);for(const s of mirror){k.bar([1.24,R-.02,s*.2],[1.4,R-.06,s*.2],.035,steel);k.bar([.9,R+.3,s*.5],[1.18,R+.3,s*.5],.05,P)
    k.tube([[1.22,R+.2,s*.1],[1.34,R+.05,s*.12],[1.3,R-.12,s*.1]],[.012,.012,.012],dark,{n:6})}
}}
/** The M777 lies on four feet: two arms in front, two short trails behind; it is all of titanium tubes and towed by its muzzle. */
function m777({k,P,kit,g,H,T,half,cal,side}){
  const R=.5,B=[-.35,1.25]
  k.box([.0,.42,0],[1.5,.2,.9],P);k.at([-.1,0,0],[0,0,Math.PI/2],()=>kit.crisp([[.02,.62],[.08,.62],[.1,.5],[.32,.42],[.32,0]],P,{n:40}))
  for(const s of mirror){
    for(const [x,y,X,Y,z,r] of [[.62,.5,.05,1.32,.34,.07]]){k.bar([x,y,s*z],[X*.4+x*.6,Y*.4+y*.6,s*z],r,P,r,20);k.bar([X*.38+x*.62,Y*.38+y*.62,s*z],[X,Y,s*z],r*.6,steel,r*.6,14)}
    kit.girder([[.45,.6,.36,s*side],[.1,H-.12,.36,s*side],[-.18,H+.02,.36,s*side],[-.7,.62,.36,s*side]],.05,P,{lip:.9,step:.14})
    // Feet in front and behind
    k.loft([[.6,.52,.36,.4,.07],[2.1,.2,.1,1.0,.05]].map(([x,y,q,z,w])=>[[x,y,s*z-w],[x,y,s*z+w],[x,q,s*z+w],[x,q,s*z-w]]),P);k.box([2.15,.05,s*1.02],[.34,.05,.4],P);k.loft([0,.02].map(d=>[[2.22+d,.08,s*1.02-.18],[2.22+d,.08,s*1.02+.18],[2.32+d,-.05,s*1.02+.18],[2.32+d,-.05,s*1.02-.18]]),P)
    k.loft([[-.55,.58,.34,.4,.075],[-T,.32,.1,.95,.06]].map(([x,y,q,z,w])=>[[x,y,s*z-w],[x,y,s*z+w],[x,q,s*z+w],[x,q,s*z-w]]),P);k.loft([0,.03].map(d=>[[-T+.1-d,.4,s*.95-.3],[-T+.1-d,.4,s*.95+.3],[-T-.2-d,-.05,s*.95+.34],[-T-.2-d,-.05,s*.95-.34]]),P);for(const q of [-.2,0,.2])k.loft([-.01,.01].map(d=>[[-T+.1,.38,s*.95+q+d],[-T+.42,.3,s*.95+q+d],[-T-.12,.02,s*.95+q+d]]),P)
    k.bar([-.7,.62,s*.5],[-T+.75,.42,s*.84],.036,P,.036,14)
    // Wheels on arms that lift them
    k.loft([[.1,.5,.42],[-.1,.62,half-.2]].map(([x,y,z])=>[[x-.12,y-.06,s*z],[x+.12,y-.06,s*z],[x+.12,y+.06,s*z],[x-.12,y+.06,s*z]]),P);kit.wheel([-.1,R+.1,s*half],s,{kind:'air',r:R,w:.3,n:8,size:.05,look:P})
  }
  k.at([0,H,0],[0,0,g.tilt],()=>{for(const s of mirror){kit.crisp([[-1.1,0],[-1.1,.075],[1.35,.075],[1.35,.09],[1.5,.09],[1.5,0]],P,{centre:[0,.12,s*.24],n:24});kit.crisp([[-.9,0],[-.9,.06],[1.7,.06],[1.7,0]],P,{centre:[0,-.12,s*.24],n:20})}for(const x of [-.75,.1,1.05])k.box([x,0,0],[.09,.36,.56],P)
    // The eye by which it is towed hangs below the muzzle brake
    k.ring([4.85,-.24,0],.06,.022,steel,[],22);k.box([4.75,-.14,0],[.18,.1,.08],P)})
  kit.hand([-.35,H-.05,-side-.16],.13,'z',{s:-1});kit.hand([-.6,H-.25,-side-.1],.11,'x');kit.panorama([-.1,H+.12,-side-.1]);k.pad([-.1,H+.02,-side-.08],[.24,.2,.1],P,[],.02);kit.hand([-.3,H-.08,side+.16],.13)
  if(k.fine===1)k.stays(()=>{for(let i=0;i<4;i++)kit.stand([-1.2-i*.26,0,half+.6],()=>kit.shell(cal,.7,['#5a6147','paint']))})
}
/** The coastal gun turns on a pivot in its bed of concrete, in a shield that is open behind. */
function coastal({k,P,kit,H,side,cal}){
  const S=[['#96938a'],'paint'],w=1.22,floor=y=>({turn:[0,0,Math.PI/2],n:64,centre:[0,y,0]}),{sheet,hex,rivets}=kit
  kit.crisp([[-.32,0],[-.32,2.75],[-.16,2.75],[-.16,2.5],[0,2.5],[0,1.5],[-.05,1.5],[-.05,0]],S,floor(0));kit.crisp([[-.05,1.42],[.05,1.42],[.05,1.28],[-.05,1.28]],dark,floor(0));for(let i=0;i<24;i++){const a=i/24*Math.PI*2;hex([Math.cos(a)*1.35,.05,Math.sin(a)*1.35],[0,1,0],.035,dark)}
  kit.crisp([[.0,1.2],[.14,1.2],[.18,.95],[H*.4,.62],[H*.44,.8],[H*.52,.8],[H*.52,0]],P,floor(0));for(let i=0;i<8;i++){const a=i/8*Math.PI*2;k.at([Math.cos(a)*.86,.42,Math.sin(a)*.86],[0,-a,0],()=>sheet([[-.18,-.28],[.24,-.28],[-.06,.4],[-.18,.4]],.03))}
  for(const s of mirror){k.at([0,0,s*(side+.12)-.04],[],()=>sheet([[-.75,H*.52],[.75,H*.52],[.36,H+.2],[-.32,H+.2]],.08,P,[[[-.45,H*.56],[.42,H*.56],[.2,H-.3],[-.24,H-.3]]]));k.bar([0,H-.1,s*(side+.16)],[0,H-.1,s*(side+.3)],.17,P,.16,28);for(let i=0;i<8;i++){const a=i/8*Math.PI*2;hex([Math.cos(a)*.13,H-.1+Math.sin(a)*.13,s*(side+.3)],[0,0,s],.018,dark)}}
  // Front plate, leaning back: a high slot for the barrel, a window on each side for the men who lay, a hatch below
  const y0=.3,l=H+.62-y0,lean=-.62,X=q=>1.62+lean*q/l,W=q=>w-.42*q/l,up=[...kit.circle(.27,9,0,l*.86,0,Math.PI)]
  k.frame([1.62,y0,0],[0,0,1],[lean,l,0],()=>{
    sheet([[-w,0],[w,0],[W(l*.84),l*.84],[W(l)-.24,l],[.24-W(l),l],[-W(l*.84),l*.84]],.04,P,[[[-.27,l*.42],[.27,l*.42],...up.map(([x,y])=>[x,Math.min(y,l*.94)])],...mirror.map(s=>[[s*.42,l*.56],[s*.8,l*.56],[s*.8,l*.8],[s*.66,l*.86],[s*.42,l*.86]]),[[.45,l*.1],[.85,l*.1],[.85,l*.27],[.45,l*.27]]])
    for(const s of mirror){
      for(const [x,y,a,c] of [[s*.61,l*.54,.44,.03],[s*.405,l*.7,.03,l*.3],[s*.29,l*.66,.035,l*.5]])k.box([x,y,-.015],[a,c,.05],P)
      for(let i=0;i<11;i++){const q=.12+i*l*.075;hex([s*(W(q)-.07),q,0],[0,0,-1],.018)}
      k.at([s*.61,l*.9,-.05],[1.0,0,0],()=>k.box([0,.0,-.12],[.44,.02,.26],P));for(const y of [.32,.44])k.bar([s*.95-.1,l*y,-.05],[s*.95+.1,l*y,-.05],.012,dark)
    }
    for(let i=0;i<14;i++)hex([-w+.12+i*(w*2-.24)/13,.07,0],[0,0,-1],.018);k.box([.65,l*.185,.03],[.46,l*.2,.02],P)})
  // Walls that lean in, a roof in three planes and an open back
  const back=-1.3,wb=1.42,tb=H+.42,crest=[[X(l)+.02,y0+l,W(l)-.24],[back,tb+.05,.86]]
  for(const s of mirror){
    const skin=(list,d=.03)=>k.loft([0,d].map(e=>list.map(([x,y,z])=>[x,y-e*.6,s*(z-e)])),P)
    skin([[1.62,y0,w],[back,y0,wb],[back,tb-.22,1.12],[X(l*.84),y0+l*.84,W(l*.84)]]);skin([[X(l*.84),y0+l*.84,W(l*.84)],[back,tb-.22,1.12],[back,tb+.05,.86],crest[0]])
    for(let i=0;i<14;i++){const f=(i+.5)/14;hex([1.62+(back-1.62)*f,y0+.08,s*(w+(wb-w)*f-.008)],[0,0,s],.018);hex([X(l*.84)+(back-X(l*.84))*f,y0+l*.84+(tb-.3-y0-l*.84)*f-.05,s*(W(l*.84)+(1.14-W(l*.84))*f+.015)],[0,0,s],.018)}
    for(const f of [.25,.55,.85]){const x=1.62+(back-1.62)*f,z=w+(wb-w)*f;k.bar([x,y0,s*(z-.06)],[x*.86,tb-.24,s*(1.05)],.03,P,.03,8)}
    k.tube([[-.4,1.35,s*1.33],[-.4,1.35,s*1.42],[-.9,1.35,s*1.44],[-.9,1.35,s*1.34]],[.016,.016,.016,.016],dark,{n:6});for(let i=0;i<3;i++)k.tube([[.2,.75+i*.4,s*(1.33-i*.07)],[.2,.75+i*.4,s*(1.44-i*.07)],[-.12,.75+i*.4,s*(1.45-i*.07)],[-.12,.75+i*.4,s*(1.34-i*.07)]],[.014,.014,.014,.014],dark,{n:6})
  }
  k.loft([0,.03].map(d=>[...[-1,1].map(s=>[crest[0][0],crest[0][1]-d,s*crest[0][2]]),...[1,-1].map(s=>[back,crest[1][1]-d,s*crest[1][2]])]),P);rivets([X(l)-.06,y0+l-.01,-.5],[X(l)-.06,y0+l-.01,.5],[0,1,0],.16,.016);k.box([-.35,H+.52,0],[.7,.03,.75],P,[0,0,.02]);for(const s of mirror)k.bar([-.05,H+.55,s*.3],[-.05,H+.55,s*.18],.02,dark)
  // Seats, laying wheels and the platform of the crew
  k.at([0,0,0],[],()=>kit.crisp([[.5,1.2],[.54,1.2],[.54,.85],[.5,.85]],['#6a6c66','iron'],floor(0)))
  for(const s of mirror){kit.hand([.35,H-.45,s*.8],.2,'x',{spokes:5});k.bar([.35,H-.45,s*.8],[.1,H-.45,s*.6],.025,dark);kit.hand([.1,H-.75,s*.95],.17,'z',{s});kit.seat([-.25,1.05,s*.9],[-.1,.6,s*.8]);k.pad([.1,H-.5,s*.66],[.36,.45,.18],P,[],.04)}
  kit.scope([.2,H+.12,-.85],.6);k.box([.45,H+.02,-.72],[.12,.1,.3],dark)
}
