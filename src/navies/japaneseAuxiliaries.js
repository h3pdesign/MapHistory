// Minelayers, gunboats, tenders, supply, repair and landing ships and auxiliary cruisers of Japan, on the board of japaneseKit.js.
// Lengths, beams and guns are published ones, see data/navies/japanese-classes.txt; houses, masts, cranes and heights follow photographs and are estimates.
import {ship} from './japaneseKit.js'
import {bridgeOf,flattop} from './japaneseCapital.js'

export const flat=[[0,2],[.05,1.3],[.14,.4],[.24,0],[1,0]],broad={fore:.26,aft:.78,stern:.55,flare:3},range=(a,b,n)=>Array.from({length:n},(_,i)=>a+(b-a)*i/(n-1||1))
/** A pole mast */
export const pole=(k,x,foot,high,yards=[[high*.72,3.2]])=>k.tripod(x,foot,foot+(high-foot)*.55,high,{back:3,spread:0,r:.24,yards})
/** A mast or pair of posts with derricks: how far they reach fore and aft */
export function derrick(k,x,foot,high,reach,{twin=0,top=high*.72}={}){
  if(twin){for(const z of [twin,-twin])k.spar([x,z,foot],[x,z,high],.34,.26);k.spar([x,-twin,high-.8],[x,twin,high-.8],.22);k.drum(x,0,high-.8,4,.12)}
  else pole(k,x,foot,high,[[high*.8,2.6]])
  for(const s of reach.map(Math.sign))for(const z of [1.4,-1.4]){const l=Math.abs(reach.find(r=>Math.sign(r)===s)),q=twin?Math.sign(z)*twin:z*.6,p=[x+s*l,z,foot+(top-foot)*.62];k.spar([x+s*.4,q,foot+1.8],p,.17,.1);k.spar([x,twin?q:.05*z,top],p,.035);k.drum(x+s*1.6,z*1.6,foot,1,.5)}
}
/** Hatches with their coamings and wedged covers */
export const hatches=(k,y,w,...list)=>{for(const [a,b] of list){k.block(y,.95,a,b,w);for(let x=a+1.2;x<b;x+=1.5)k.spar([x,0,y+1],[x,w,y+1],.05),k.spar([x,-w,y+1],[x,0,y+1],.05)}}
export const lantern=(k,x0,x1,y,w)=>{k.house(y,2.4,x0,x1,w,{nose:.2});k.house(y+2.4,2.3,x0+.8,x0+6,w*.8,{nose:.3,how:'glass'});k.stage(y+4.7,x0,x0+6.4,w+.9,{nose:.15,flat:1})}

// Minelayers: the mines stand on rails that run out at the stern
export const rails=(k,x,...z)=>{const d=k.top(k.L*.8);for(const q of z)for(const e of [q,-q]){for(const g of [.35,-.35])k.spar([x,e+g,d+.12],[k.L*.992,e+g,d+.12],.05);for(let i=x+1;i<k.L*.97;i+=1.9){k.drum(i,e,d+.2,.3,.36,'dark');k.drum(i,e,d+.5,.7,.44)}}}
const okinoshima=ship(124.5,15.75,{deck:[[0,8.2],[.34,5.9]],sheer:flat,clipper:4,form:{fore:.38,aft:.72,stern:.55}},k=>{
  const d=5.9;k.turret(19,.3,0,'j14t');k.house(8.2,2.4,25,42,4.8,{nose:.7});bridgeOf(k,27,{foot:10.6,l:12,w:4.6,n:3,arm:2.2});k.tripod(41,8.2,21,33,{back:3.4,spread:2,yards:[[25,4],[29,2]],stages:[[20.6,1.2]]})
  k.house(d,2.5,43,88,4.8,{nose:.3});k.funnel(56,5,3.6,20,{rake:.6,base:d+2.5});for(const x of [48,64])k.tub(x,5,d+3,'a25d',90,1.5,d+2.5);k.lamp(63,2,d+5.6,d+2.5);k.catapult(75,0,d+3.7,{long:16,foot:d+2.5});k.plane(75,0,d+6)
  k.tripod(85,d,19,29,{back:-3.4,spread:2,yards:[[23,3]]});k.boom(84,d+3,72,d+11);k.house(d,2.5,92,101,3,{nose:.4});k.gun(96,0,d+2.5,180,'j14t');k.davits(50,7,d+1,8);k.davits(62,7,d+1,8);k.davits(80,7,d+1,7.4);rails(k,102,2.2,4.6);k.clutter(d,5.8,68,72,90,99)
})
const tsugaru=ship(124.5,15.6,{deck:[[0,8.2],[.34,5.9]],sheer:flat,clipper:4.4,form:{fore:.4,aft:.72,stern:.55}},k=>{
  const d=5.9;k.flak(19.5,0,k.top(19.5)+.5,0);k.house(8.2,2.4,26,42,4.8,{nose:.7});bridgeOf(k,28,{foot:10.6,l:11.5,w:4.4,n:3,arm:2.2});k.tripod(41,8.2,21,33,{back:3.4,spread:2,yards:[[25,4],[29,2]],stages:[[20.6,1.2]]})
  k.house(d,2.5,43,86,4.4,{nose:.3});k.funnel(56,5.4,3.4,19.6,{rake:1,base:d+2.5});for(const x of [48,65])k.tub(x,4.8,d+3,'a25d',90,1.5,d+2.5);k.lamp(63.5,1.8,d+5.4,d+2.5);k.catapult(74,0,d+3.7,{long:17,foot:d+2.5});k.plane(74,0,d+6)
  k.tripod(84,d,19,29,{back:-3.4,spread:2,yards:[[23,3]]});k.boom(83,d+3,71,d+11);k.house(d,2.5,90,100,3,{nose:.4});k.flak(95,0,d+2.9,180);k.davits(50,6.9,d+1,8);k.davits(61,6.9,d+1,8);k.davits(79,6.9,d+1,7.4);rails(k,102,2.2,4.6);k.clutter(d,5.8,67,71,88,98)
})
const layer=({L,B,h=[6.6,4.4],guns,high,funnels,size,house=[.4,.66],clipper=2.6,row,n=2,light='a25d'})=>ship(L,B,{deck:[[0,h[0]],[.33,h[1]]],sheer:[[0,1.5],[.06,.9],[.16,.2],[.24,0],[1,0]],clipper,form:{fore:.38,aft:.74,stern:.6}},k=>{
  const d=h[1],b=B/2,[bow,...aft]=guns;k.gun(L*bow[0],0,k.top(L*bow[0])+.05,0,bow[1]);k.house(h[0],2.3,L*.2,L*.325,b*.62,{nose:.7});bridgeOf(k,L*.215,{foot:h[0]+2.3,l:Math.min(9.5,L*.105),w:b*.52,n,arm:1.4});const m=L*.33;pole(k,m,h[0],high,[[high*.7,3.2],[high*.86,1.7]])
  k.house(d,2.4,L*house[0],L*house[1],b*.62,{nose:.3});for(const f of funnels)k.funnel(L*f,size[0],size[1],size[2],{rake:.4,base:d+2.4});k.tub(L*(funnels.at(-1)+.07),b*.45,d+2.9,light,90,1.3,d+2.4);k.lamp(L*(funnels[0]-.05),0,d+5,d+2.4)
  pole(k,L*.69,d,high*.8);for(const [f,type,up=0] of aft){if(up)k.house(d,up,L*f-3.4,L*f+3,b*.45,{nose:.4});k.gun(L*f,0,d+up+.05,180,type)}
  k.davits(L*.44,b*.86,d+1,6.6);k.davits(L*.55,b*.86,d+1,6.4);if(row)rails(k,L*.72,...row);k.clutter(d,b*.72,L*.37,L*.62,L*.66)
})
const itsukushima29=layer({L:104,B:11.84,h:[7.2,5],guns:[[.15,'j15o'],[.62,'j15o',2.4],[.79,'j15o',2.4]],high:31,funnels:[.42,.52],size:[3.2,2.6,17],house:[.37,.6],n:3,row:[1.7,3.9]})
const yaeyama32=layer({L:89,B:10.64,guns:[[.15,'j12'],[.76,'j12',2.3]],high:27,funnels:[.43,.53],size:[3,2.3,15],row:[1.6,3.6]})
const shirataka29=layer({L:84,B:11.56,guns:[[.15,'j12'],[.8,'j12',2.3]],high:26,funnels:[.48],size:[3.4,2.6,15],row:[3.6]})
const hatsutaka39=layer({L:90.9,B:11.3,guns:[[.15,'a25d'],[.74,'a25d',2.3]],high:26,funnels:[.44,.53],size:[2.8,2.2,14.6],clipper:3.4,row:[1.6,3.8]})
const sokuten38=layer({L:75.5,B:7.85,h:[5.6,3.6],guns:[[.16,'j8t'],[.8,'a25d',2.2]],high:21,funnels:[.49],size:[2.8,1.9,12],row:[2.2]})
const natsushima33=layer({L:72,B:7.5,h:[5.4,3.5],guns:[[.16,'j8t'],[.79,'j8t',2.2]],high:21,funnels:[.45,.53],size:[2.2,1.8,11.4],row:[2.1]})
const katsuriki17=layer({L:76,B:11.9,h:[6.4,4.4],guns:[[.15,'j8t'],[.62,'j8t',2.3],[.8,'j8t',2.3]],high:25,funnels:[.49],size:[2.8,2.2,14],clipper:.5,row:[2,4]})

// Gunboats for the coast and the rivers of China
const hashidate40=layer({L:80.5,B:9.7,h:[6,3.9],guns:[[.15,'j12'],[.72,'j12',2.3],[.84,'j12']],high:25,funnels:[.49],size:[3.2,2.3,13.4],clipper:3,n:3})
const ataka22=ship(70,9,{deck:[[0,4.4]],sheer:[[0,1.3],[.1,.4],[.25,0],[1,0]],clipper:1,form:broad},k=>{
  const d=4.4;k.gun(9.5,0,k.top(9.5),0,'j12');k.gun(60,0,d+.05,180,'j8t');k.house(d,2.3,15,52,3.3,{nose:.4});k.slab(d+2.3,14.4,55,4.3,{nose:.3,flat:.8});for(const x of range(17,53,9))k.posts(d,d+2.2,4.1,x)
  k.house(d+2.3,2.3,16,26,2.6,{nose:.7});k.house(d+4.6,2.1,17,23.5,2.3,{nose:.8,how:'glass'});k.stage(d+4.6,15.6,26,3.5,{nose:.7});k.stage(d+6.7,17,24,2.6,{nose:.7});pole(k,27.5,d+2.3,25);k.funnel(35,2.8,2.2,14,{rake:.3,base:d+2.3});pole(k,48,d+2.3,21)
  k.gun(43,0,d+2.35,180,'j8t');for(const x of [30,40])k.tub(x,3.4,d+2.7,'a13',90,1);k.davits(33,4.3,d+3.1,6);k.davits(45,4.3,d+3.1,6);k.lamp(25,0,d+8.6,d+6.7);k.clutter(d,2,13,56,63)
})
const seta23=ship(56.1,8.23,{paint:{grey:[.62,.61,.57],hull:[.62,.61,.57],funnel:[.5,.38,.17],deck:[.25,.185,.115],roof:[.36,.34,.3]},deck:[[0,1.7]],sheer:[[0,.6],[.12,.1],[.2,0],[1,0]],form:{...broad,stern:.75}},k=>{
  const d=1.7,y=d+2.3;k.gun(6.6,0,d+.1,0,'j8t');k.house(d,2.3,11,49,3.3,{nose:.2,flat:.9});k.slab(y,10,51,4,{nose:.15,flat:1});for(const x of range(12,50,9))k.posts(d,y-.15,3.8,x)
  k.house(y,2.2,14,23,2.7,{nose:.3,flat:.8});k.house(y,2.2,30,45,2.6,{nose:.2,flat:.9});k.slab(y+2.2,12.6,47,3.9,{nose:.15,flat:1});for(const x of range(14,46,6))k.posts(y,y+2,3.7,x);k.house(y+2.2,2.1,14.4,19,2.1,{nose:.3,flat:.8,how:'glass'});k.stage(y+4.3,13.6,19.6,2.4,{nose:.3,flat:.8})
  pole(k,21.5,y+2.2,17);for(const z of [1.3,-1.3]){k.drum(26.5,z,y,6.6,.62);k.drum(26.5,z,y+6.5,.4,.72,'dark')}k.gun(49.5,0,y+.05,180,'j8t');for(const x of [33,40])k.tub(x,3.1,y+2.4,'a13',90,.85);k.davits(36,4,y+.9,5);k.clutter(d,2.4,9.4,51.5)
})

// Supply ships and tankers
const mamiya24=ship(150.9,18.6,{deck:[[0,10.6],[.13,8]],sheer:[[0,1.4],[.1,.3],[.2,0],[.86,0],[1,.8]],clipper:.6,form:broad},k=>{
  const d=8;k.gun(8,0,k.top(8),0,'j15o');k.gun(144,0,k.top(144),180,'j15o');k.house(d,2.5,46,106,6.8,{nose:.1,flat:1});k.house(d+2.5,2.4,48,72,5.8,{nose:.3});lantern(k,49,62,d+4.9,5);k.house(d+2.5,2.4,80,103,5.4,{nose:.2})
  k.funnel(75,3.4,3,27.5,{rake:.3,base:d+2.5});for(const [x,h,r] of [[33,27,[-12,12]],[66,33,[]],[116,27,[-10,12]]])derrick(k,x,x===66?d+4.9:d,h,r);hatches(k,d,3.4,[22,30],[36,44],[109,114],[119,129],[132,138])
  for(const x of [54,64,86,96])k.davits(x,7.6,d+3.4,8);for(const x of [70,84])k.gun(x,6.2,d+2.6,90,'j8t');for(const x of range(82,102,6))for(const z of [2.6,-2.6]){k.drum(x,z,d+4.9,1.7,.36);k.drum(x-.3,z,d+6.4,.8,.55,'dark')}k.clutter(d,7.8,24,32,42,112,124,134)
})
const irako41=ship(150.5,19,{deck:[[0,10.8],[.12,8.2]],sheer:[[0,1.8],[.1,.4],[.2,0],[1,0]],clipper:3.4,form:broad},k=>{
  const d=8.2;k.flak(12,0,k.top(12)+.4,0);k.flak(137,0,d+2.9,180);k.house(d,2.5,130,143,4.4,{nose:.3});k.house(d,2.5,44,102,7,{nose:.1,flat:1});k.house(d+2.5,2.4,46,96,5.8,{nose:.3});lantern(k,47,61,d+4.9,5.2);k.director(50,0,d+9.6,1.8)
  k.funnel(76,5,3.8,22.4,{rake:.6,base:d+4.9});for(const [x,h,r] of [[32,26,[-12,11]],[66,30,[]],[112,26,[-10,13]]])derrick(k,x,x===66?d+4.9:d,h,r);hatches(k,d,3.6,[21,29],[35,42],[105,110],[115,125]);for(const x of [69,85])k.tub(x,5,d+5.3,'a25d',90,1.5,d+4.9)
  for(const x of [54,64,84,94])k.davits(x,8,d+3.4,8.4);k.clutter(d,8,24,31,40,108,120,128)
})
/** A fleet tanker: bridge amidships, engines and funnel aft, a gangway over the tanks */
export const oiler=({L,B,h,clipper,mid,aft,funnel,guns,masts,more=()=>{}})=>ship(L,B,{deck:[[0,h+2.4],[.12,h],[mid[0],h+2.4],[mid[1],h],[aft,h+2.4]],sheer:[[0,1.6],[.08,.4],[.2,0],[.88,0],[1,.6]],clipper,form:{fore:.2,aft:.82,stern:.5,flare:3}},k=>{
  const d=h,y=d+2.4,b=B/2,[a,z]=mid.map(f=>f*L);k.house(y,2.4,a+1,z-1,b*.66,{nose:.2});lantern(k,a+1.6,z-2,y+2.4,b*.56);k.house(y,2.4,aft*L+4,L*.93,b*.58,{nose:.2,tail:1});k.funnel(L*funnel[0],funnel[1],funnel[2],funnel[3],{rake:.4,base:y+2.4})
  for(const [f,top] of masts)derrick(k,L*f,f>mid[0]&&f<mid[1]||f>aft||f<.12?y:d,top,f>mid[0]&&f<mid[1]?[]:[-9,9]);for(const [f,dir,type] of guns)k.gun(L*f,0,k.top(L*f)+.1,dir,type)
  for(const [p,q] of [[.12*L,a],[z,aft*L]]){k.slab(d+2.3,p,q,1,{nose:.1,flat:1});for(const x of range(p+2,q-2,Math.max(2,Math.round((q-p)/8))))k.posts(d,d+2.2,.8,x);for(const e of [1.8,-1.8,2.3,-2.3])k.spar([p+1,e,d+.4],[q-1,e,d+.4],.13);for(let x=p+4;x<q-2;x+=6)for(const e of [b*.5,-b*.5]){k.drum(x,e,d,.8,.85);k.drum(x+2.4,e*1.3,d,1.1,.16)}}
  k.davits(a+5,b*.8,y+3.2,8);k.davits(L*(aft+.07),b*.72,y+1,8);more(k,d,y)
})
const shiretoko20=oiler({L:143.5,B:17.7,h:6.6,clipper:0,mid:[.36,.46],aft:.7,funnel:[.8,3.6,3.2,21],guns:[[.06,0,'j8t'],[.94,180,'j8t']],masts:[[.24,28],[.42,30],[.6,28]]})
const kazahaya43=oiler({L:148,B:18.1,h:7.4,clipper:3,mid:[.36,.46],aft:.72,funnel:[.82,5,3.6,20.4],guns:[[.07,0,'j12'],[.93,180,'j12']],masts:[[.24,24],[.42,29],[.6,24]]})
const hayasui44=oiler({L:161,B:20.1,h:7.8,clipper:4,mid:[.28,.38],aft:.74,funnel:[.82,5.4,3.8,21],guns:[[.07,0,'j5a'],[.94,180,'j5a']],masts:[[.18,23],[.36,30]],more(k,d,y){
  // The flight deck of the tanker: a platform over the tanks with rails and one catapult for torpedo bombers
  k.slab(y+3,68,112,8.8,{nose:.1,flat:1});for(const x of range(71,110,6))k.posts(d,y+2.9,8.2,x);k.catapult(94,7.2,y+4,{long:19,foot:y+3});for(const [x,z,t] of [[78,3,20],[78,-3.6,-20],[90,0,0],[101,3,12],[101,-3.6,-12]])k.plane(x,z,y+4.4,t,'kate')}})
const kamoi22=oiler({L:151.2,B:20.4,h:8.2,clipper:0,mid:[.24,.34],aft:.76,funnel:[.84,4,3.4,24],guns:[[.05,0,'j15o'],[.95,180,'j15o']],masts:[[.17,27],[.32,30],[.72,28]],more(k,d,y){
  k.slab(y+2.4,54,106,8.6,{nose:.1,flat:1});for(const x of range(57,103,6))k.posts(d,y+2.3,8,x);k.catapult(66,0,y+3.6,{long:18,foot:y+2.4});k.plane(66,0,y+5.8);for(const [x,z,t] of [[82,3.8,60],[82,-3.8,-60],[96,3.8,60],[96,-3.8,-60]])k.plane(x,z,y+4.6,t)}})
const kashino40=ship(140.6,18.8,{deck:[[0,9.8],[.12,7.4],[.7,9.8]],sheer:[[0,1.8],[.1,.4],[.2,0],[1,0]],clipper:3,form:broad},k=>{
  const d=7.4;k.gun(9,0,k.top(9),0,'j12');k.gun(132,0,k.top(132),180,'j12');k.house(d,2.4,56,72,6.6,{nose:.2});lantern(k,57,68,d+2.4,5.6);pole(k,64,d+4.8,31);k.house(9.8,2.4,100,124,6,{nose:.2});k.funnel(110,4.4,3.4,21,{rake:.4,base:12.2});k.davits(107,7.6,10.8,8);k.davits(118,7.6,10.8,8);k.davits(64,8.4,d+3.2,7.6)
  // Three huge hatches, each for a gun barrel or a turret of the Yamato
  hatches(k,d,6.2,[21,34],[38,53],[76,96]);derrick(k,36,d,26,[-13,14],{twin:5});derrick(k,74.4,d,24,[17],{twin:5});for(const x of [104,116])k.tub(x,4.6,12.6,'a25d',90,1.4,12.2);k.clutter(d,8.2,24,46,82,92)
})
const soya38=ship(82.3,12.8,{deck:[[0,8],[.24,5.6],[.4,7.8]],sheer:[[0,1.2],[.1,.3],[.2,0],[.85,0],[1,.6]],clipper:1,form:broad},k=>{
  const d=5.6,y=7.8;k.gun(6.5,0,k.top(6.5),0,'j8t');hatches(k,d,2.8,[21,27]);derrick(k,18,8,23,[10]);k.house(y,2.4,34,60,4.6,{nose:.2});lantern(k,35,46,y+2.4,3.9);pole(k,47,y+2.4,27);k.funnel(52,3,2.6,18,{rake:.3,base:y+2.4});k.davits(50,5.4,y+3,7);k.davits(57,5.4,y+3,6.4);for(const x of [48,58])k.tub(x,3.4,y+2.8,'a25s',90,1.1,y+2.4)
  hatches(k,y,2.6,[64,70]);derrick(k,62,y,21,[9]);k.clutter(y,4.6,66,72,76)
})

// The repair ship: workshops from bow to stern and 23 cranes along the sides
const akashi39=ship(158.5,20.5,{deck:[[0,9.4]],sheer:[[0,1.2],[.08,.4],[.18,0],[1,0]],clipper:2.6,form:{fore:.24,aft:.8,stern:.6,flare:3}},k=>{
  const d=9.4,y=d+2.6;k.flak(17,0,k.top(17)+.4,0);k.flak(146,0,d+3,180);k.house(d,2.6,140,152,4.4,{nose:.4});k.house(d,2.6,28,132,6.6,{nose:.4});k.house(y,2.4,30,54,5.2,{nose:.7});bridgeOf(k,31,{foot:y+2.4,l:12,w:4.6,n:2,arm:2});k.tripod(46,y,21,33,{back:3.4,spread:2,yards:[[26,4],[30,2]]})
  k.funnel(97,6.4,4.2,22.6,{rake:.4,base:y});k.funnel(59,2,1.8,18,{rake:.2,base:y});for(const [a,b] of [[63,74],[78,90],[105,126]]){k.house(y,2.2,a,b,3.6,{nose:.05,flat:1});for(let x=a+1.4;x<b;x+=2)k.spar([x,-3,y+2.3],[x,3,y+2.3],.12)}
  pole(k,129,y,29);const crane=(x,z,h,l,dir)=>{const s=Math.sign(z),e=x+dir*l*.6;k.drum(x,z,d,h,.62);k.drum(x,z,d+h,1.5,1.05);k.spar([x,z,d+h+.8],[e,z+s*l*.12,d+h+l*.75],.24,.12);k.spar([x-dir*.6,z,d+h+2.6],[e,z+s*l*.12,d+h+l*.75],.05);k.spar([e,z+s*l*.12,d+h+l*.75],[e,z+s*l*.12,d+h+l*.75-3],.04)}
  range(38,128,10).forEach((x,i)=>{crane(x,8.4,i%3?3.4:5,i%3?9:13,i%2?1:-1);crane(x,-8.4,i%3?3.4:5,i%3?9:13,i%2?1:-1)});crane(136,0,5,16,1);crane(24,5,3,9,1);crane(24,-5,3,9,1);for(const x of [66,86,112])k.davits(x,8.9,d+.9,8.4);for(const x of [57,92,103])k.tub(x,4.9,y+.4,'a25d',90,1.4,y);k.clutter(d,7.6,33,43,53,72,82,94,117)
})
const jingei23=ship(125,17.2,{deck:[[0,8.4]],sheer:[[0,2],[.08,.8],[.18,.1],[.24,0],[1,0]],clipper:1.6,form:{fore:.32,aft:.74,stern:.55}},k=>{
  const d=8.4,y=d+2.5;k.turret(18,.3,0,'j14t');k.turret(108,.3,180,'j14t');k.house(d,2.5,26,98,6,{nose:.5});k.house(y,2.4,28,44,4.8,{nose:.8});bridgeOf(k,29,{foot:y+2.4,l:10.5,w:4.4,n:2,arm:2});k.tripod(43,y,21,35,{back:3.4,spread:2,yards:[[26,4],[31,2]],stages:[[20.6,1.2]]})
  for(const x of [55,66])k.funnel(x,4.2,3.2,20.6,{rake:.4,base:y});k.house(y,2.4,74,86,3.4,{nose:.4});k.flak(80,0,y+2.8,180,'a25t',2);pole(k,90,y,30);derrick(k,49,y,20,[]);for(const x of [51,61,72])k.tub(x,5,y+.5,'a25d',90,1.4,y);for(const x of [52,62,72,82])k.davits(x,8,d+1,8.6);k.clutter(d,7,28,36,46,94,101);k.lamp(61,0,y+5,y)
})

// Landing ships
const t1=ship(96,10.2,{deck:[[0,6.4],[.3,4.2]],sheer:[[0,1.3],[.08,.5],[.18,0],[.3,0],[.62,0],[.8,-1],[1,-3.6]],clipper:2.4,form:{fore:.4,aft:.8,stern:.8}},k=>{
  const d=4.2;k.flak(13.5,0,k.top(13.5)+.4,0);k.house(6.4,2.3,20,29.5,3.2,{nose:.7});bridgeOf(k,20.6,{foot:8.7,l:8.4,w:2.9,n:2,arm:1.4});k.tripod(31,d,16,25,{back:3,spread:1.8,yards:[[19,3.2],[22,1.6]]});k.house(d,2.3,33,52,2.7,{nose:.3});k.funnel(41,3.2,2.2,13.6,{rake:.8,base:d+2.3})
  k.tub(36,2.6,d+2.8,'a25t',90,1.5,d);k.tub(48,2.6,d+2.8,'a25t',90,1.5,d);k.davits(44,4.2,d+1,6.6);derrick(k,56,d,15,[13])
  // Four landing craft on rails: the stern slopes into the water, so that they slide off under way
  for(const e of [1.2,3.4,-1.2,-3.4])for(let x=54;x<94;x+=4)k.spar([x,e,k.top(x)+.15],[x+4,e,k.top(x+4)+.15],.09);for(const x of [66,81])for(const z of [2.3,-2.3]){const y=k.top(x)+.3;k.block(y,1.5,x-6.6,x+6.6,1.5,'open');k.boat(x,z,y+.2,13.4,2.7);k.drum(x+4.8,z,y+.6,1.3,.6)}
})
const shinshu35=ship(154.5,18.9,{deck:[[0,11.4]],sheer:[[0,1.6],[.08,.5],[.18,0],[1,0]],clipper:1.2,form:{fore:.24,aft:.8,stern:.7,flare:3}},k=>{
  const d=11.4,y=d+6.4;k.house(d,6.4,38,96,8.4,{nose:.05,flat:1});for(const x of range(42,92,6))k.spar([x,8.5,d+.2],[x,8.5,y-.2],.12),k.spar([x,-8.5,d+.2],[x,-8.5,y-.2],.12);k.house(y,2.4,40,56,6,{nose:.4});lantern(k,41,52,y+2.4,5);k.tripod(54,y,26,37,{back:3.2,spread:2,yards:[[30,4],[34,2]]})
  k.funnel(74,5,3.8,28,{rake:.3,base:y});for(const x of [18,28,112,126])derrick(k,x,d,25,[9],{twin:4.4});hatches(k,d,4,[19.5,26],[29.5,36],[99,110],[114,124]);for(const [x,z] of [[12,0],[138,0]])k.flak(x,z,k.top(x)+.4,x<70?0:180,'j8t',1.8);for(const x of [60,90])k.tub(x,6.6,y+.4,'a25s',90,1.3,y)
  for(const x of [62,76,90])k.davits(x,8.4,y+1,10);for(const [x,z] of [[104,6.6],[118,6.6],[131,3.4]])k.pair(x,z,d+.6,13);k.clutter(d,7.6,22,33,98,128,142);k.clutter(y,5,64,82,94)
})
const akitsu42=flattop({L:152,B:19.5,deck:10.4,wide:22.4,high:17,from:.06,to:.82,planes:['val'],guns:range(.24,.7,5).flatMap(f=>[[f,9.6,12.6,90,'j8t'],[f,-9.6,12.6,-90,'j8t']]),trunks:[[.45,4.4,12]],lifts:[.76],island:.3,form:{fore:.27,aft:.76,stern:.55}},k=>{const x=132;derrick(k,x,k.top(x),25,[-9,9],{twin:4});for(const z of [2.4,-2.4])k.boat(142,z,k.top(142)+.8,12,2.6)})

// Liners and fast freighters under the naval flag: guns fore and aft, tubes, two seaplanes
const raider=({L,B,h,funnel,guns,tubes,planes,masts,house})=>ship(L,B,{deck:[[0,h+2.4],[.11,h],[.88,h+2.2]],sheer:[[0,1.8],[.08,.5],[.18,0],[.88,0],[1,.5]],clipper:3,form:broad},k=>{
  const d=h,b=B/2,[a,z]=house.map(f=>f*L);k.house(d,2.5,a,z,b*.92,{nose:.08,flat:1});k.house(d+2.5,2.5,a+1,z-3,b*.8,{nose:.25});k.house(d+5,2.4,a+2,z-8,b*.64,{nose:.35});lantern(k,a+2.6,a+14,d+7.4,b*.56);k.stage(d+9.8,a+2,a+9,b*.98,{nose:.1,flat:1})
  k.funnel(L*funnel[0],funnel[1],funnel[2],funnel[3],{rake:.8,base:d+7.4});for(const [f,top] of masts)derrick(k,L*f,d,top,[-11,11]);hatches(k,d,3.2,...[[.145,.2],[.27,.315],[.665,.71],[.77,.82]].map(v=>v.map(f=>f*L)))
  for(const [f,z0,dir,type] of guns){const x=L*f;if(z0)k.drum(x,z0,k.top(x),.9,2),k.drum(x,-z0,k.top(x),.9,2);k.gun(x,z0,k.top(x)+(z0?.95:.1),dir,type)}
  if(tubes)k.tubes(L*tubes,b*.72,2);if(planes)for(const [f,z0,t] of planes)k.plane(L*f,z0,d+2.6,t);for(const x of range(a+17,z-9,4))k.davits(x,b*.93,d+6,8.4);for(const x of [a+18,z-11])k.tub(x,b*.5,d+7.8,'a13',90,1.2,d+7.4);k.clutter(d,b*.8,L*.22,L*.25,L*.68,L*.74,L*.84)
})
const aikoku41=raider({L:160.8,B:20.2,h:9.6,funnel:[.49,6.4,4.6,25.4],guns:[[.05,0,0,'j15o'],[.215,6.6,40,'j15o'],[.735,6.6,140,'j15o'],[.945,0,180,'j15o'],[.33,7.6,60,'j8t'],[.66,7.6,120,'j8t']],tubes:.7,planes:[[.75,0,60]],masts:[[.23,29],[.74,29]],house:[.34,.65]})
const akagi41=raider({L:148,B:19,h:8.8,funnel:[.5,5,4,23.6],guns:[[.05,0,0,'j15o'],[.21,6.2,40,'j15o'],[.945,0,180,'j15o']],tubes:0,planes:0,masts:[[.24,28],[.735,28]],house:[.39,.61]})

export const auxiliaries={katsuriki17,okinoshima36:okinoshima,tsugaru41:tsugaru,itsukushima29,yaeyama32,shirataka29,hatsutaka39,sokuten38,natsushima33,hashidate40,ataka22,seta23,mamiya24,irako41,shiretoko20,kazahaya43,hayasui44,kamoi22,kashino40,soya38,akashi39,jingei23,t1,shinshu35,akitsu42,aikoku41,akagi41}
