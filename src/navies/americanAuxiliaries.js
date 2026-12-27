// Colliers, tankers, tenders, repair, hospital and mine ships, transports, landing ships, gunboats, cutters, minesweepers and submarine chasers of the United States,
// on the board of japaneseKit.js. Places in metres from the bow, heights in metres above the water.
// Measured on the Navy's own booklets of general plans (public domain, archive.org): cyclops10, kanawha15, vestal09, dixie93, wright21, aroostook17, relief20, barnegat41, gilliam44, hayes41,
// jamestown44, lst42, lsd43, lci42, erie36, panay28, campbell36, auk42, bird18, eagle18, sc42 and pc42. The others follow published sizes, their sisters and photographs.
import {ship} from './japaneseKit.js'
import {derrick,flat,hatches,lantern,oiler,pole,rails,range} from './japaneseAuxiliaries.js'
import {navy,pre,sea} from './americanKit.js'

const broad={fore:.26,aft:.78,stern:.55,flare:3},full={fore:.2,aft:.84,stern:.62,flare:3},slim={fore:.4,aft:.72,stern:.5},level=[[0,1.4],[.08,.5],[.18,0],[1,0]]
const white={grey:[.72,.72,.68],hull:[.72,.72,.68],funnel:[.52,.36,.14],deck:[.33,.25,.16],roof:[.42,.4,.35]},mercy={...white,funnel:[.72,.72,.68],band:[4.6,5.7,[.05,.24,.12]]}
const build=(L,B,{paint=navy,...more},draw)=>ship(L,B,{crest:undefined,paint,...more},draw)
/** Cowl ventilators on both sides */
const cowls=(k,y,z,...xs)=>{const q=k.L<70?.62:1;for(const x of xs){k.drum(x,z,y,1.7*q,.36*q);k.drum(x-.3*q,z,y+1.5*q,.85*q,.56*q,'dark')}}
/** Life rafts leaning on their racks */
const rafts=(k,y,z,...xs)=>{for(const x of xs)for(const [a,b] of [[[0,0],[2.3,0]],[[2.3,0],[2.3,1]],[[2.3,1],[0,1]],[[0,1],[0,0]]])k.spar([x+a[0],z,y+a[1]],[x+b[0],z-.1,y+b[1]],.15)}
/** Net of a search radar on its mast */
const radar=(k,x,y,w=1.6,h=w)=>{for(let i=0;i<=4;i++){k.spar([x-.5,w*i/4,y-h/2],[x-.5,w*i/4,y+h/2],i%4?.035:.07);k.spar([x-.5,0,y-h/2+h*i/4],[x-.5,w,y-h/2+h*i/4],i%4?.035:.07)}k.drum(x,0,y-h/2-.5,.6,.35);k.spar([x,0,y],[x-.5,0,y],.08)}
/** The small round cover of a surface radar */
const dome=(k,x,y,r=.7)=>{k.drum(x,0,y,r*1.1,r);k.drum(x,0,y+r*1.1,r*.5,r*.7)}
const whips=(k,y,z,...xs)=>{for(const x of xs)k.spar([x,z,y],[x-.6,z*1.05,y+8],.06,.02)}
/** Wheelhouse of the war years: closed bridge, open bridge above, wings to both sides */
const wheel=(k,x0,l,y,w,{n=1,nose=.35,wing=1.2,shut=2.3}={})=>{for(let i=0;i<n;i++)k.house(y+i*2.4,2.4,x0+i*.5,x0+l-i,w-i*.3,{nose});const h=y+n*2.4;k.house(h,shut,x0+.6,x0+l*.66,w*.78,{nose,how:'glass'});k.stage(h,x0-.2,x0+l*.9,w+wing,{nose:.2,flat:.9});k.stage(h+shut,x0+.4,x0+l*.72,w*.84,{nose});k.drum(x0+2,0,h+shut,1.35,.3);return h+shut}
/** Depth charges: racks at the stern and throwers at the sides */
const charges=(k,x,z,y,...throwers)=>{for(const e of [-.45,.45])for(const u of [.25,1])k.spar([x,z+e,y+u+.2],[k.L*.985,z+e,y+u],.05);for(let i=x+.5;i<k.L*.98;i+=.75)k.drum(i,z,y+.35,.55,.3,'dark');for(const t of throwers){k.drum(t,z*1.5,y,.7,.34);k.spar([t,z*1.5,y+.7],[t,(z*1.5+.8),y+1.5],.13);k.drum(t,(z*1.5+.8),y+1.35,.5,.28,'dark')}}
/** Sweep gear: winch, reels with their wire, davits and floats at the stern */
const sweeps=(k,y,b,x,l)=>{k.block(y,.7,x,x+1.9,1.6);k.drum(x+1,1.9,y+.1,1.4,.7,'dark');for(const q of [.3,1.8])k.spar([x+l*.33,q,y+1],[x+l*.33,(q+.1),y+1],.95);k.spar([x+l*.33,.3,y+1],[x+l*.33,1.8,y+1],.55);const e=k.L*.975;k.spar([e-1,b*.55,y],[e-.6,b*.55,y+2.4],.16);k.spar([e-.6,b*.55,y+2.4],[e+1,b*.6,y+3],.14,.09);k.spar([e+1,b*.6,y+3],[e+1,b*.6,y+1.4],.03);k.spar([x+l*.55,b*.72,y+.7],[x+l*.85,b*.66,y+.7],.34,.12);k.spar([x+l*.85,b*.66,y+.7],[x+l*.85,b*.66,y+1.5],.05)}
/** Landing craft hanging one above the other at the ship's side */
const nest=(k,x,z,y,n=2,l=11)=>{for(let i=0;i<n;i++)k.p.craft.push([x/k.L,z,y+i*2.5,l,l*.29],[x/k.L,-z,y+i*2.5,l,l*.29]);for(const d of [-.38,.38]){k.spar([x+d*l,z-1.7,k.top(x)],[x+d*l,z-1.5,y+n*2.5+.6],.24,.18);k.spar([x+d*l,z-1.5,y+n*2.5+.6],[x+d*l,z+.7,y+n*2.5+1],.19,.13)}}

// Colliers: pairs of towers on both sides of the hatches, joined by beams along the ship, with a clamshell bucket for every hold
const collier=({L,B,fore,aft,towers,high,masts,funnels,bridge,stage})=>build(L,B,{paint:{...pre,funnel:[.16,.165,.17]},ram:1,deck:[[0,8.4],[fore/L,6],[aft/L,8.4]],sheer:[[0,1.2],[.08,.3],[.16,0],[.9,0],[1,.7]],form:full},k=>{
  const z=B*.25
  towers.forEach((x,i)=>{k.spar([x,z,6],[x,z,high],.42,.34);k.spar([x-1.6,z,6],[x,z,10.6],.2);k.spar([x+1.6,z,6],[x,z,10.6],.2);k.spar([x,z,high-3.4],[x,(z-1.8),high],.16);if(i){const p=towers[i-1],m=(p+x)/2;k.spar([p,z,high],[x,z,high],.3);k.spar([p,z,high-3],[p+2.6,z,high],.14);k.spar([x,z,high-3],[x-2.6,z,high],.14)
    k.spar([p+.6,z,8],[m,(z+2.4),14.6],.17,.1);k.spar([m,(z+2.4),14.6],[p,z,high],.03);k.spar([x-.6,z,8],[m+.6,(z+2.2),14.2],.17,.1);k.spar([m+.6,(z+2.2),14.2],[x,z,high],.03);k.drum(x-2,z*.5,6,1.1,.6)}
    k.spar([x,-z,high],[x,z,high],.3);k.spar([x,-z,high-3.4],[x,z,high-3.4],.16);if(i){const p=towers[i-1],m=(p+x)/2;hatches(k,6,2.6,[p+1.8,x-1.8]);k.spar([m,0,high+.2],[m,0,11.4],.04);k.spar([m,-z,high],[m,z,high],.2);k.house(9.6,1.5,m-.8,m+.8,.9,{nose:.4});k.spar([m,.5,9.6],[m,1.2,8.6],.12)}})
  for(const [x,h,foot] of masts)pole(k,x,foot,h,[[h*.8,3.4]]);for(const [x,z0,l,w,h] of funnels){if(z0){k.drum(x,z0,10.8,h-10.8,l/2,undefined,w/2);k.drum(x,z0,h-.9,1,l/2+.12,'dark',w/2+.12)}else k.funnel(x,l,w,h,{rake:0,base:10.8});k.spar([x+l*.7,0,10.8],[x+l*.7,0,h+.6],.13)}
  const [b,y]=bridge;k.house(8.4,y-8.4,b-3,b+3,2.6,{nose:.2});for(const q of [-2.4,2.4])k.spar([b+q,5.4,8.4],[b+q,5.4,y],.16);k.stage(y,b-3.6,b+3.4,B*.47,{nose:.1,flat:1});k.house(y,2.4,b-2.6,b+2.6,3.4,{nose:.3,how:'glass'});k.stage(y+2.4,b-3,b+2.6,3.8,{nose:.3});k.lamp(b-1.6,0,y+3.9,y+2.4)
  k.house(8.4,2.4,aft+4,L-13,B*.3,{nose:.2,tail:1.4});k.house(10.8,2.2,aft+17,L-18,B*.2,{nose:.3});cowls(k,10.8,B*.22,aft+7,aft+15,aft+25,aft+34);for(const x of stage)k.davits(x,B*.4,10.6,8.4);k.gun(7,0,k.top(7),0,'u5b');k.gun(L-6,0,k.top(L-6),180,'u5b');k.clutter(8.4,B*.3,9,13,19,aft+2,L-10);k.clutter(6,B*.42,...towers.slice(1).map(x=>x-6))
})
const cyclops10=collier({L:165.2,B:19.8,fore:27,aft:107,towers:[29,41,53.5,66,79,91.5,103],high:19,masts:[[29.4,33,8.4],[48,30,19],[77,30,19],[103.4,33,8.4],[130.5,30,10.8]],funnels:[[114.6,0,3.6,3.6,25]],bridge:[25.6,14],stage:[117,139]})
const proteus13=collier({L:159.2,B:19,fore:24,aft:110,towers:[27,40.6,54.2,67.8,81.4,95,108],high:20,masts:[[27.4,34,8.4],[108.4,34,8.4],[136,27,10.8]],funnels:[[121,3.6,2.8,2.8,24]],bridge:[21,13],stage:[118,131]})

// Tankers with a bridge island forward or amidships and the engines aft
const us=c=>({...c,crest:undefined})
const tanker=o=>{const {paint=navy,...rest}=o;return us({...oiler(rest),paint})}
const kanawha15=tanker({L:145.2,B:17.1,h:4.7,clipper:.4,mid:[.335,.415],aft:.735,funnel:[.71,3.4,3,19.6],guns:[[.09,0,'u5m'],[.95,180,'u5m']],masts:[[.243,28],[.64,28]],more(k,d,y){for(const x of [105,121])k.tub(x,3.4,y+2.8,'q40',90,1.9,y+2.4);for(const x of [68,30])k.tub(x,5.4,d+3.4,'u20',90,1.2,d);k.house(y+2.4,2.2,124,130,3,{nose:.3});k.director(127,0,y+4.6,1.4);dome(k,35.2,28);radar(k,93,27.4,1.4);cowls(k,y+2.4,3.6,110,114);rafts(k,y+1,7.6,55,112,116,120)}})
const patoka21=tanker({paint:pre,L:145.5,B:18.3,h:6,clipper:.4,mid:[.36,.45],aft:.72,funnel:[.79,3.6,3.2,21],guns:[[.05,0,'u5b'],[.95,180,'u5b']],masts:[[.24,28],[.41,30],[.62,28]],more(k,d,y){for(const x of [112,125])k.gun(x,4,y+2.4,90,'q3');cowls(k,y+2.4,3.6,109,119,122);rafts(k,y+1,7.8,60,120)}})
const cimarron39=tanker({L:168.6,B:22.9,h:6.4,clipper:3.4,mid:[.315,.405],aft:.71,funnel:[.8,5.4,4.2,21.6],guns:[[.07,0,'u5m'],[.955,180,'u5m']],masts:[[.215,25],[.37,33],[.56,25]],more(k,d,y){
  // Fuel hoses hang in saddles from the booms and king posts, so that two ships could be fed at once
  for(const x of [48,83,110]){k.house(d,2,x-1.6,x+1.6,2.2,{nose:.2});k.spar([x,4.6,d],[x,4.6,20],.3,.24);k.spar([x,4.6,d+2],[x+7,9.6,15],.17,.1);k.spar([x+7,9.6,15],[x,4.6,20],.035);for(let i=0;i<4;i++)k.spar([x+1.4*i,(5.4+i),d+3+2*i],[x+1.4*i+1.4,(6.4+i),d+3.4+2*i],.13);k.spar([x,-4.6,19.4],[x,4.6,19.4],.2)}
  for(const x of [123,150])k.tub(x,5,y+2.9,'q40',90,2,y+2.4);for(const x of [24,31])k.tub(x,6.4,d+3,'q40',30,1.9,d);for(const x of [56,64])k.tub(x,7.2,y+5.2,'u20',90,1.2,y+2.4);k.director(146,0,y+5,1.6);dome(k,62.4,33);radar(k,36,26,1.5);rafts(k,y+1,10.2,54,58,62,124,128,132);cowls(k,y+2.4,4.4,129,140,143)}})

// Repair ships and tenders of the first war, high out of the water, with workshops where a collier has its holds
const vestal09=build(142,18.4,{paint:navy,ram:1,deck:[[0,8.6]],sheer:[[0,1.4],[.08,.4],[.16,0],[.9,0],[1,.6]],form:full},k=>{
  const d=8.6,y=d+2.5;k.gun(16.6,0,k.top(16.6)+.1,0,'u5b');k.gun(136,0,k.top(136)+.1,180,'u5b');k.house(d,2.3,20,40,4,{nose:.3});k.house(d,2.5,58,100,8.2,{nose:.1,flat:1});k.house(y,2.4,60,68,5.4,{nose:.35});k.house(y,2.3,71,90,4.6,{nose:.2});k.house(y+2.4,2.3,60.6,67,3.6,{nose:.4,how:'glass'})
  k.stage(y+2.4,59.4,68.6,7.6,{nose:.15,flat:1});k.stage(y+4.7,60.6,67,4,{nose:.4});k.lamp(64,0,y+6.2,y+4.7);k.funnel(73,3.8,3.8,20.6,{rake:0,base:y+2.3});k.house(y,2.3,92,99,5.4,{nose:.2});k.house(d,2.5,120,133,3.4,{nose:.4});k.gun(129,0,y,180,'q3')
  for(const [x,h] of [[42,43],[109,44]])pole(k,x,d,h,[[h*.5,4.4],[h*.7,3.2]]);for(const x of [42,109])k.spar([x+.6,1.2,d+2],[x+13,3.4,d+11],.2,.12)
  for(const [x,z] of [[72.6,8],[88.4,4],[96.4,3.6]])k.pair(x,z,y+(x>90?2.9:.5),z===8?8.6:10.6);k.davits(72.6,8,y+.8,8.6);k.davits(113,8,d+1,8);k.pair(122,6,d+.8,10.4);cowls(k,y,7,70,78,84,90);cowls(k,d,6,24,46,52,104,116);k.clutter(d,7.6,28,50,55,103,112,118);for(const x of [66,86])k.tub(x,7.6,y+.4,'u20',90,1.2,y);rafts(k,d+.6,8,30,34,44,48);dome(k,42,43)
})
const dixie93=build(123.9,14.7,{paint:pre,ram:1,deck:[[0,7.4]],sheer:[[0,2.6],[.1,1.6],[.25,.6],[.45,0],[.7,.2],[.9,1.2],[1,2]],form:{fore:.34,aft:.7,stern:.6}},k=>{
  const d=7.4,y=d+2.3;k.house(d,2.3,20,101,4.8,{nose:.3,tail:1});k.slab(y,18,106,6.6,{nose:.3,flat:.8});for(const x of range(22,104,14))k.posts(d,y-.15,6.4,x);k.house(y,2.3,23.6,30.6,3.4,{nose:.5});k.house(y+2.3,2.1,24.2,29,2.8,{nose:.5,how:'glass'});k.stage(y+2.3,23,31,6.6,{nose:.2,flat:1});k.stage(y+4.4,24,29,3,{nose:.4});k.lamp(32,0,y+3.4,y)
  k.funnel(67,3.6,3.6,19.4,{rake:.5,base:y});pole(k,35.4,y,38,[[24,4.6],[33,2.6]]);pole(k,87,y,38,[[24,4.6],[33,2.6]]);k.spar([36,.6,y+1.6],[48.6,2,y+13],.18,.1);k.spar([86,.6,y+1.6],[78,2,y+14],.18,.1);k.house(y,2,60,75,3,{nose:.2,tail:.6})
  for(const x of [42,54,64,78,97,107])k.davits(x,6.2,y+1,x===54||x===107?9.4:8);cowls(k,y,2.8,40,46,57,62,76,82,92);k.gun(12,0,k.top(12)+.1,0,'q3');k.gun(116,0,k.top(116)+.1,180,'q3');for(const x of [44,72,94])k.gun(x,6.4,d+.1,90,'q3');k.clutter(d,5.8,16,108,111);k.clutter(y,4.4,50,70,84,100)
})
/** Tenders built between the wars: straight stem or clipper bow, deep houses, two masts and one or two funnels */
const depot=({L,B,h,paint=pre,clipper,guns,house,upper,funnels,masts,booms,boats,light=[],more=()=>{}})=>build(L,B,{paint,...clipper?{clipper}:{ram:1},deck:[[0,h]],sheer:level,form:full},k=>{
  const d=h,y=d+2.5,b=B/2,[a,z]=house;k.house(d,2.5,a,z,b*.9,{nose:.2,flat:.9});k.house(y,2.4,...upper,b*.62,{nose:.3});const t=wheel(k,a+1,10,y,b*.56,{n:1,wing:b*.4});k.lamp(a+7,b*.4,t+1.4,t)
  for(const [x,l,w,top,z0=0] of funnels)if(z0){k.drum(x,z0,y+2.4,top-y-2.4,l/2,undefined,w/2);k.drum(x,z0,top-.9,1,l/2+.12,'dark',w/2+.12)}else k.funnel(x,l,w,top,{rake:.4,base:y+2.4})
  for(const [x,top,foot=d] of masts)pole(k,x,foot,top,[[top*.66,3.8],[top*.82,2.2]]);for(const [x,foot,to,z0,up] of booms)k.spar([x,.5,foot],[to,z0,up],.2,.11),k.spar([to,z0,up],[x,.1,up+6],.035)
  for(const [x,z0,up,dir,type] of guns)k.gun(x,z0,up?y+.1:k.top(x)+.1,dir,type);for(const [x,l] of boats)k.davits(x,b*.86,y+1,l);for(const [x,z0,type] of light)k.tub(x,z0,y+.5,type,90,type==='u20'?1.2:1.9,y)
  cowls(k,y,b*.72,a+14,a+24,z-6);cowls(k,d,b*.5,a-5,z+4);k.clutter(d,b*.74,a-9,a-3,z+3,z+8);k.clutter(y,b*.8,a+18,a+30,z-3);more(k,d,y)
})
const melville15=depot({L:127.2,B:16.6,h:8.2,house:[38,92],upper:[50,84],guns:[[8,0,0,0,'u5b'],[24,5.6,0,40,'u5b'],[96,5.6,0,140,'u5b'],[119,0,0,180,'u5b']],funnels:[[62,4.6,3.8,23]],masts:[[33,36],[96,34]],booms:[[33,10,21,3,19],[96,10,108,3,19]],boats:[[56,8.4],[68,8.4],[80,8.4]]})
const dobbin24=depot({L:147.4,B:18.6,h:8.6,clipper:1.6,paint:navy,house:[40,112],upper:[54,104],guns:[[8,0,0,0,'u5b'],[24,6.4,0,35,'u5b'],[44,7,1,60,'u5b'],[108,7,1,120,'u5b'],[138,0,0,180,'u5b']],funnels:[[72,5.6,4.2,24]],masts:[[36,37],[116,36]],booms:[[36,11,23,3.4,20],[116,11,103,3.4,21],[116,11,130,3.4,20]],boats:[[60,9],[72,9],[84,9],[96,9]],light:[[66,7.4,'u20'],[90,7.4,'u20']],more(k,d,y){k.house(d,2.4,120,130,4,{nose:.3});k.gun(126,0,y,180,'q3');rafts(k,y+.4,8.6,52,78,102);dome(k,36,37)}})
const holland26=depot({L:156.1,B:18.6,h:9,clipper:1.6,paint:navy,house:[42,118],upper:[56,108],guns:[[9,0,0,0,'u5b'],[26,6.4,0,35,'u5b'],[46,7,1,60,'u5b'],[114,7,1,120,'u5b'],[147,0,0,180,'u5b']],funnels:[[78,5.6,4.2,25]],masts:[[37,38],[123,37]],booms:[[37,11,24,3.4,21],[123,11,110,3.4,22],[123,11,137,3.4,21]],boats:[[64,9],[76,9],[88,9],[100,9]],light:[[70,7.4,'u20'],[94,7.4,'u20']],more(k,d,y){k.drum(20,4,d,2.4,.9);k.spar([20,4,d+2.6],[10,7.4,d+9],.24,.12);k.spar([20,4,d+4.6],[10,7.4,d+9],.05);rafts(k,y+.4,8.6,54,82,106)}})
const canopus21=depot({L:113.7,B:15.6,h:7.2,house:[40,74],upper:[48,68],guns:[[7,0,0,0,'u5b'],[107,0,0,180,'u5b'],[43,5.8,1,60,'q3'],[71,5.8,1,120,'q3']],funnels:[[58,3.8,3.4,21]],masts:[[26,30],[86,30]],booms:[[26,9,15,3,17],[26,9,37,3,17],[86,9,76,3,17],[86,9,97,3,17]],boats:[[54,8],[65,8]],more(k,d){hatches(k,d,2.8,[17,23],[29,36],[78,83],[89,95])}})

/** The big tenders and repair ships of 1940: one long workshop under a boat deck with heavy cranes at both ends */
const yard=({L,B,h,guns,house,cranes,funnels,bridge,masts,light,plane,more=()=>{}})=>build(L,B,{clipper:4,deck:[[0,h]],sheer:[[0,1.7],[.08,.7],[.18,.1],[.24,0],[1,0]],form:{fore:.24,aft:.82,stern:.7,flare:3}},k=>{
  const d=h,y=d+2.6,b=B/2,[a,z]=house;k.house(d,2.6,a,z,b*.94,{nose:.15,flat:.9});k.house(y,2.5,a+2,z-12,b*.7,{nose:.3});k.house(y+2.5,2.4,bridge,z-24,b*.5,{nose:.3});const t=wheel(k,bridge,11,y+2.5,b*.5,{n:2,wing:b*.36});k.director(bridge+3,0,t+1.2,2.2);k.lamp(bridge+8,b*.42,t+1.4,t)
  for(const [x,l,w,top] of funnels){k.funnel(x,l,w,top,{rake:1.2,base:y+4.9,cap:.7});k.spar([x+l*.4,w*.3,y+4.9],[x+l*.4+1,w*.3,top+.8],.14)}
  k.tripod(masts[0],y+2.5,t+5,masts[1],{back:3,spread:1.8,r:.24,yards:[[t+7,4.4],[t+10,2.4]],stages:[[t+4,1.2]]});radar(k,masts[0],masts[1]+1.4,2.2);if(masts[2]){pole(k,masts[2],y,masts[3],[[masts[3]*.8,3]]);dome(k,masts[2],masts[3])}
  for(const [x,z0,foot,up,l,dir] of cranes){const e=x+dir*l*.72,o=(z0+(z0?l*.12:0));k.drum(x,z0,foot,up,.95);k.drum(x,z0,foot+up,2,1.6);k.spar([x+dir*.6,z0,foot+up+1],[e,o,foot+up+l*.6],.36,.18);k.spar([x+dir*.6,z0+.7,foot+up+1],[e,o+.1,foot+up+l*.6],.1);k.spar([x-dir*1.2,z0,foot+up+4],[e,o,foot+up+l*.6],.05);k.spar([x-dir*.4,z0,foot+up+1.8],[x-dir*1.2,z0,foot+up+4],.16);k.spar([e,o,foot+up+l*.6],[e,o,foot+up+l*.6-6],.04);k.drum(e,o,foot+up+l*.6-6.8,.8,.3,'dark')}
  for(const [x,up,dir] of guns)k.gun(x,0,up?y+.1+(up>1?2.5:0):k.top(x)+.1,dir,'u5');for(const [x,z0,type,up=0] of light)k.tub(x,z0,(up?y+3:y+.5),type,90,type==='u20'?1.2:type==='u40'?2.3:1.9,up?y+2.5:y)
  for(let x=a+20;x<z-14;x+=11.5)k.davits(x,b*.9,y+1,9.4);for(let x=a+25;x<z-18;x+=11)k.pair(x,b*.62,y+2.9,8.4);rafts(k,y+3,b*.68,a+16,a+36,z-20,z-17);cowls(k,y+2.5,b*.56,a+22,a+34,z-18);k.clutter(d,b*.78,a-7,a-2.4,z+3,z+7);k.clutter(y,b*.8,a+8,a+13,z-10,z-5);whips(k,t,b*.3,bridge+6);if(plane)k.plane(...plane);more(k,d,y)
})
const dixie40=yard({L:161.7,B:22.3,h:9.6,house:[33,133],bridge:46,funnels:[[80,6,4.4,27]],masts:[58,36,118,32],guns:[[22,0,0],[30,1,0],[141,1,180],[150,0,180]],cranes:[[104,0,17.3,2.4,17,1],[66,6.6,14.7,3,15,1]],light:[[43,8,'q40'],[92,8,'q40'],[124,7,'q40'],[74,7,'u20',1],[98,7,'u20',1]]})
const fulton41=yard({L:161.4,B:22.4,h:9.2,house:[34,134],bridge:48,funnels:[[84,5.4,4.2,25.6]],masts:[60,34,120,30],guns:[[23,0,0],[31,1,0],[142,1,180],[151,0,180]],cranes:[[41,7,11.8,5,14,-1],[110,0,16.8,3,18,1],[70,7,14.3,3,14,1]],light:[[46,8.4,'q40'],[95,8,'q40'],[126,7,'q40'],[78,7,'u20',1],[100,7,'u20',1]],more(k,d){k.house(d,2.2,136,139,3,{nose:.2})}})
const vulcan41=yard({L:161.4,B:22.4,h:9.2,house:[35,132],bridge:46,funnels:[[79,5.8,4.2,26]],masts:[58,35,116,31],guns:[[23,0,0],[32,1,0],[140,1,180],[150,0,180]],cranes:[[100,6.6,14.3,5,18,-1],[69,6.8,14.3,3,14,1],[126,5,11.8,4,16,1]],light:[[44,8.4,'q40'],[91,8,'q40'],[122,7,'q40'],[76,7,'u20',1]]})
const medusa24=depot({L:147.7,B:21.3,h:9.2,clipper:1,paint:navy,house:[38,112],upper:[50,102],guns:[[10,0,0,0,'u5b'],[42,8,1,60,'u5b'],[108,8,1,120,'u5b'],[138,0,0,180,'u5b']],funnels:[[72,5.6,4.4,25]],masts:[[34,38],[108,36,11.7]],booms:[[34,12,20,4,22],[108,14,96,4,24]],boats:[[56,9],[68,9],[80,9],[92,9]],light:[[62,8,'u20'],[88,8,'u20']],more(k,d,y){k.drum(122,5,d,5,1);k.spar([122,5,d+5.4],[134,7,d+15],.36,.18);k.spar([121,5,d+8.6],[134,7,d+15],.05);k.drum(122,5,d+5,1.6,1.5);k.house(d,2.4,114,119,5,{nose:.2});rafts(k,y+.4,9.8,50,74,98)}})

// Seaplane tenders: an open deck with cranes aft for the flying boats
const wright21=build(136.5,17.7,{paint:navy,ram:.6,deck:[[0,7.8]],sheer:[[0,.5],[.05,.1],[.12,0],[1,0]],form:full},k=>{
  const d=7.8,y=d+2.4;k.gun(18,0,d+.1,0,'u5b');k.gun(119,0,d+.1,180,'u5b');for(const x of [30,107])k.gun(x,6,d+.1,x<60?40:140,'u5b');k.house(d,2.4,50,88,7.2,{nose:.1,flat:1});k.house(y,2.4,51,60,5.6,{nose:.3});k.house(y+2.4,2.2,51.6,58.6,4.6,{nose:.3,how:'glass'});k.stage(y+2.4,50,60.4,8.2,{nose:.1,flat:1});k.stage(y+4.6,51,59,5,{nose:.3});k.director(54,0,y+5.6,1.6)
  // The lattice mast between bridge and funnel and the two high poles with their twin derricks
  k.house(y,2.4,61,86,4.4,{nose:.2});for(const q of [1,-1])k.spar([63+q*1.1,1.1,y+2.4],[63+q*.8,.8,23],.13);for(const [i,h] of range(y+3,22,7).entries()){const n=h+1.4;k.spar([62,-1,h],[64,1,n],.06);k.spar([62,1,h],[64,1,n],.06);k.spar([62,1,h],[64,1,h],.06);k.spar([62,-1,h],[62,1,h],.06)}k.stage(23,61.4,64.6,1.6,{nose:.3});radar(k,63,26,1.7);k.funnel(66.6,3.6,3.4,19.4,{rake:0,base:y+2.4})
  pole(k,41.6,d,30.4,[[27,4],[21,2.8]]);pole(k,83.4,y,30.4,[[27,4],[21,2.8]]);derrick(k,41.6,d,20,[-9,7],{twin:4});derrick(k,91,d,18,[10,-6],{twin:4});hatches(k,d,3,[31.6,37],[44,48.6],[97,104]);k.plane(110,0,d+1,30,'kingfisher');k.davits(56,7.6,y+1,8);k.pair(69,7,y+.6,12);k.pair(81,7,y+.6,10.4);cowls(k,y,6.6,62,72,76,88)
  for(const x of [23,115])k.tub(x,0,d+3.4,'q40',x<60?0:180,2,d);for(const [x,z] of [[26,5.6],[53,6.6],[86,6.6],[112,5.6]])k.tub(x,z,(x>50&&x<90?y:d)+.6,'u20',90,1.2,x>50&&x<90?y:d);rafts(k,d+.6,7.8,45,47.6,92,95);k.clutter(d,6.4,14,27,34,40,94,101,124,128)
})
const barnegat41=build(94.7,12.5,{clipper:3,deck:[[0,5],[.12,4.6]],sheer:[[0,1.5],[.08,.8],[.2,.2],[.3,0],[.85,-.5],[1,-.7]],form:{fore:.36,aft:.76,stern:.66}},k=>{
  const d=4.6,y=d+2.5;k.gun(14.4,0,k.top(14.4)+.1,0,'u5');k.house(d,2.5,19,80,5.1,{nose:.4,tail:1});k.gun(22.4,0,y+.1,0,'u5');const t=wheel(k,28,11,y,3.7,{n:1,wing:1.4});k.house(t,1.6,31,37.6,2.6,{nose:.3});k.director(34,0,t+1.6,2.2);k.tripod(40.6,y,20,27.6,{back:-3.4,spread:1.9,yards:[[21.4,3.6],[17,2.2]],stages:[[19,1]]});dome(k,40.6,27.6);radar(k,45.6,17,1.6)
  k.funnel(48.4,4.6,3,14.6,{rake:.3,base:y+1,cap:.6});k.house(y,2.2,42,55,3,{nose:.3});k.tub(52,0,y+2.8,'q40',180,1.9,y+2.2);for(const x of [32,41,58])k.tub(x,4.4,y+.5,'u20',90,1.15,y)
  // The crane that lifted a flying boat onto the stern, on the after end of the deckhouse
  k.drum(68.4,0,d,5,1.3);k.drum(68.4,0,d+5,1,1.8);pole(k,68.4,d+6,20.4,[[18.4,1.6]]);k.boom(67.8,y+2.4,58.6,14.8);k.house(d,3.4,64,73,3,{nose:.3});k.tub(76,0,y+.6,'u40',180,2.3,y);k.gun(86,0,k.top(86)+.1,180,'u5m');k.pair(60,2.4,y+.5,10.4);k.boat(60,0,y+2.6,8);k.davits(52,5,y+.6,7);charges(k,86,2.4,d-.6,84)
  rafts(k,y+.3,5,25,44,47,54);cowls(k,y,3.6,57,64);k.clutter(d,4.6,17,82,84,90);whips(k,t,2,35);k.drum(72,3,y,1,.4)
})
const curtiss40=yard({L:160.7,B:21.1,h:9.4,house:[30,106],bridge:42,funnels:[[66,4.6,3.6,25],[82,4.6,3.6,25]],masts:[54,35],guns:[[20,0,0],[29,1,0],[100,2,180],[151,0,180]],cranes:[[110,7,9.4,6,18,1],[146,0,9.4,4,15,-1]],light:[[40,8,'q40'],[74,8,'q40'],[96,7.4,'q40'],[60,7,'u20',1],[90,7,'u20',1]],plane:[126,0,11.4,15,'kingfisher']})
const currituck44=yard({L:164.7,B:21.1,h:9.8,house:[32,116],bridge:48,funnels:[[88,5.6,4.2,26]],masts:[62,36,108,30],guns:[[23,0,0],[31,1,0],[42,2,0],[152,0,180]],cranes:[[118,7,9.8,6,18,1],[148,0,9.8,4,15,-1]],light:[[46,8,'u40'],[78,8,'q40'],[100,7.4,'u40'],[70,7,'u20',1],[94,7,'u20',1]],plane:[133,0,11.8,15,'kingfisher']})

// Mine ships
const aroostook17=build(120.4,15.9,{paint:pre,ram:.6,deck:[[0,9.6],[.335,8.4],[.655,5.4]],sheer:[[0,1.6],[.1,.9],[.25,.2],[.33,0],[.66,0],[1,.8]],form:{fore:.34,aft:.72,stern:.6}},k=>{
  const d=8.4,y=10.8;k.gun(10,0,k.top(10)+.1,0,'q3');k.gun(113,0,k.top(113)+.1,180,'u5b');k.house(9.6,2.3,27,40,5.2,{nose:.5});k.house(11.9,2.2,28,36.6,4.2,{nose:.5,how:'glass'});k.stage(11.9,27,38,7.4,{nose:.2,flat:1});k.stage(14.1,28.4,36,4.4,{nose:.5});k.drum(35.4,0,14.1,5,.4);k.stage(19,34.2,36.6,1.6,{nose:.4});k.lamp(35.4,0,20.4)
  k.house(d,2.4,41,78,6.6,{nose:.1,flat:1,tail:1});k.slab(y,40,79,7.6,{nose:.1,flat:1});k.funnel(41.4,3.8,3.8,22,{rake:0,base:y+1});k.funnel(56.6,3.8,3.8,21,{rake:0,base:y+1});pole(k,23.4,9.6,30,[[27,3.4]]);pole(k,73.6,y,31,[[28,4],[22,2.4]]);k.stage(24,72.4,75,1.4,{nose:.4});k.house(y,2.1,46,53,3,{nose:.3});k.house(y,2.1,60,69,3,{nose:.3})
  k.spar([54,3,y+1],[48,6.4,17],.18,.1);for(const x of [49,64,72])k.davits(x,7,y+1,x===72?6.4:8);cowls(k,y,4.6,44,53,59,76);for(const x of [30,76])k.gun(x,6.8,d+(x<40?1.3:0),x<40?50:130,'q3')
  k.house(5.4,2.2,80,90,3,{nose:.3});pole(k,90,5.4,15,[[12,1.6]]);rails(k,81,3.6,6);k.spar([117.6,4.8,6.4],[121.2,4.8,7.4],.2);k.spar([117.6,4.8,6],[117.6,4.8,8],.14);k.clutter(9.6,5.4,14,18,21);k.clutter(5.4,2.4,93,99,104)
})
const terror42=build(138.6,18.4,{clipper:3.4,deck:[[0,8.4]],sheer:[[0,1.6],[.08,.7],[.2,.1],[.26,0],[1,0]],form:{fore:.34,aft:.76,stern:.66}},k=>{
  const d=8.4,y=d+2.5;k.gun(19,0,k.top(19)+.1,0,'u5');k.house(d,2.5,26,98,6.4,{nose:.5});k.gun(29.6,0,y+.1,0,'u5');k.house(y,2.4,36,56,4.8,{nose:.5});const t=wheel(k,36,12,y+2.4,4,{n:1});k.director(40,0,t+1,2.4);k.tripod(50,y+2.4,22,34,{back:3.4,spread:2,yards:[[25,4.4],[29,2.4]],stages:[[21,1.2]]});radar(k,50,35.4,2.2)
  k.funnel(64,6,4,22.4,{rake:1,base:y});k.house(y,2.4,76,94,4,{nose:.4});k.director(80,0,y+2.4,2.4);k.gun(90,0,y+2.5,180,'u5');k.gun(103,0,d+.1,180,'u5');pole(k,84,y+2.4,27);dome(k,84,27);for(const [x,z] of [[56,5.6],[73,5.6],[96,4.8]])k.tub(x,z,y+.6,'u40',90,2.3,y);k.tub(24,3.6,d+2.6,'u40',20,2.2,d);for(const x of [46,60,68,87])k.tub(x,6,y+.4,'u20',90,1.1,y)
  for(const x of [52,65,79])k.davits(x,8.2,d+1.6,8.4);rails(k,106,3.2,6.4);k.drum(112,7,d,2,.7);k.spar([112,7,d+2],[119,7.6,d+7],.2,.1);rafts(k,y+.3,6.2,42,58,70,82);k.clutter(d,7.2,33,45,60,72,86,100)
})

// Hospital ships in white with a green band
const relief20=build(147.3,18.5,{paint:mercy,clipper:1,deck:[[0,8.8],[.31,7]],sheer:[[0,1.6],[.08,.9],[.2,.2],[.31,0],[1,0]],form:{fore:.32,aft:.74,stern:.55}},k=>{
  const d=7,y=d+2.5;k.house(8.8,2.3,31,45,5,{nose:.3});k.house(d,2.5,53,110,8.8,{nose:.1,flat:1});k.house(y,2.4,53,110,8.4,{nose:.15,flat:1});k.house(d,2.5,112.6,138,8,{nose:.1,flat:1,tail:3});k.house(y,2.3,114,130,6,{nose:.2});k.slab(y+2.4,52,111,9,{nose:.1,flat:1});for(const x of range(55,109,12))k.posts(y,y+2.3,8.8,x)
  const u=y+2.4;k.house(u,2.4,54,64,6,{nose:.35});k.house(u+2.4,2.3,54.6,61,4.6,{nose:.35,how:'glass'});k.stage(u+2.4,53,64,8.4,{nose:.1,flat:1});k.stage(u+4.7,55,61,4.8,{nose:.35});k.house(u,2.3,66,107,4.6,{nose:.2});k.funnel(86.4,4.6,4,23,{rake:.2,base:u+2.3});pole(k,33,11.1,32,[[27,3]]);pole(k,107,u,28,[[24,3]])
  k.spar([32,.6,12],[22,3,20],.18,.1);hatches(k,8.8,2.6,[20,27]);hatches(k,d,2.6,[47,51]);for(const x of [67,79,92,103,122])k.davits(x,8.4,(x>115?y:u)+1,x===67?8:9.4);cowls(k,u,6.6,72,76,97,100);cowls(k,u+2.3,3.4,70,80,92,96);k.clutter(8.8,6,16,19,29);k.clutter(u,7.4,74,85,98)
})
const haven44=build(158.5,21.8,{paint:{...mercy,band:[6,7.1,[.05,.24,.12]]},clipper:4,deck:[[0,10.6]],sheer:[[0,2],[.08,.8],[.2,.1],[.26,0],[.88,0],[1,.7]],form:{fore:.24,aft:.8,stern:.5,flare:3}},k=>{
  const d=10.6,y=d+2.5;k.house(d,2.5,38,128,9.6,{nose:.15,flat:.9});k.house(y,2.5,40,122,8.8,{nose:.2,flat:.9});k.house(y+2.5,2.4,52,104,7.6,{nose:.25});const t=wheel(k,52,11,y+4.9,5.8,{n:1,wing:3});k.funnel(84,7,5,28.6,{rake:1.6,base:y+4.9});k.tripod(64,y+4.9,28,36,{back:3,spread:1.8,yards:[[30,4]]});dome(k,64,36)
  derrick(k,28,d,27,[-11,8],{twin:4.6});derrick(k,133,d,26,[10],{twin:4.6});hatches(k,d,3.4,[15,23],[32,36],[137,144]);for(const x of [58,69,80,91,102,113])k.davits(x,9.6,y+3.6,9);cowls(k,y+4.9,5,72,76,94,98);k.house(y+4.9,2.2,92,102,4,{nose:.3});k.clutter(d,8,12,26,37,130,147);whips(k,t,3,58)
})

// Transports
const lcvp=(k,z,y,xs,n)=>{for(const x of xs)nest(k,x,z,y,n)}
const henderson17=build(147.4,18.6,{paint:pre,ram:1,deck:[[0,10.6],[.2,8.4],[.82,10.4]],sheer:[[0,1.2],[.1,.3],[.2,0],[1,0]],form:full},k=>{
  const d=8.4,y=d+2.5;k.gun(9,0,k.top(9)+.1,0,'u5b');k.gun(139,0,k.top(139)+.1,180,'u5b');for(const [x,a] of [[24,40],[126,140]])k.gun(x,6.4,k.top(x)+.1,a,'u5b');k.house(d,2.5,46,104,8.8,{nose:.1,flat:1});k.house(y,2.4,47,100,6,{nose:.2});k.slab(y+2.4,45,102,8.8,{nose:.1,flat:1});for(const x of range(48,100,11))k.posts(y,y+2.3,8.6,x);const u=y+2.4;k.house(u,2.3,48,60,4.8,{nose:.3,how:'glass'});k.stage(u+2.3,47,58,8,{nose:.1,flat:1});k.house(u+2.3,2,49,54,2.6,{nose:.4,how:'glass'})
  k.funnel(74,4.8,4.2,26.4,{rake:.3,base:u});for(const x of [36,113])derrick(k,x,d,34,[-10,10]);pole(k,61,u,30);hatches(k,d,3,[31,34.6],[38,43],[106,111],[115,120]);for(const x of [56,67,79,91])k.davits(x,8.4,u+1,8.8);cowls(k,u,4.6,64,70,79,84,94);k.house(u,2.2,86,96,3.4,{nose:.3});k.clutter(d,7.4,31,45,105,117);k.clutter(k.top(14),5,12,17,20);k.clutter(k.top(130),6,124,132)
})
const hayes41=build(149.8,21.2,{clipper:3.4,deck:[[0,11],[.105,8.6]],sheer:level,form:{fore:.24,aft:.82,stern:.5,flare:3}},k=>{
  const d=8.6,y=d+2.5;k.house(11,2.3,11,19,3,{nose:.3});k.tub(9,0,k.top(9)+.4,'u5m',0,2.6);k.house(d,2.5,64,97,8.6,{nose:.1,flat:1});k.house(y,2.4,65,95,6.8,{nose:.2});const t=wheel(k,63.6,10,y+2.4,5.6,{n:1,wing:3});k.funnel(74,5,4,21.4,{rake:.4,base:y+2.4});k.house(d,2.6,133,146,5.6,{nose:.2,tail:1});k.gun(138,0,d+2.7,180,'u5m')
  for(const [x,h,r] of [[34.6,30,[-10,9]],[53.6,24,[8]],[98,20,[8]],[117,30,[-9,10]]])derrick(k,x,d,h,r,{twin:x===53.6||x===98?4.6:0});hatches(k,d,3.4,[22,31],[38,49],[101,107],[120,130]);dome(k,34.6,30);radar(k,117,29,1.8);k.house(d,2.2,105,122,6,{nose:.1,flat:1});lcvp(k,9.6,d+3.4,[72,84,92],2);lcvp(k,9.6,d+3,[112],2);for(const x of [44,129])k.pair(x,4,d+1.6,11);for(const x of [22,34])k.pair(x,6.4,d+.6,9)
  for(const [x,z,type] of [[17,4.6,'q40'],[52,8,'u20'],[99,8,'u20'],[142,3.6,'q40']])k.tub(x,z,k.top(x)+3,type,x<60?30:120,type==='q40'?1.9:1.2,k.top(x));for(const x of [70,80,90])k.tub(x,5,y+5.2,'u20',90,1.15,y+4.8);rafts(k,d+.6,9,26,29,57,60,125);cowls(k,y+2.4,5,78,82,88);k.clutter(d,8,24,36,50,58,102,124,131);whips(k,t,3,70)
})
const gilliam44=build(129.8,17.7,{clipper:4,deck:[[0,9.4]],sheer:[[0,1.7],[.08,.7],[.2,.1],[.26,0],[1,0]],form:{fore:.26,aft:.8,stern:.62,flare:3}},k=>{
  const d=9.4,y=d+2.4;k.house(d,2.4,46,78,6.4,{nose:.15,flat:.9});k.house(y,2.4,46.6,77,5,{nose:.25});const t=wheel(k,45,8,y+2.4,4,{n:0,wing:2.4});for(const x of [54,71.6]){k.house(y+2.4,1.6,x-3,x+3,2.6,{nose:.2});k.funnel(x,4.8,3,21.6,{rake:0,base:y+3})}lcvp(k,8.2,d+.6,[54,66,76],2)
  for(const [x,to] of [[27.4,8],[95.6,-11]]){k.tripod(x,d,24,32,{back:-3,spread:2,r:.34,yards:[[29,3.4],[26,2]]});k.spar([x+(to>0?.6:-.6),1.4,d+2],[x+to,4,to>0?25:23.4],.2,.12);k.spar([x+to,4,to>0?25:23.4],[x,.2,27],.035);k.house(d,2.2,x-1.6,x+1.6,2.6,{nose:.2})}radar(k,95.6,33.4,2.2);dome(k,27.4,32)
  hatches(k,d,3,[30,36],[80,88]);k.pair(38,4.4,d+1.2,10.4);k.pair(87,4.4,d+1.4,10.4);k.tub(15,0,k.top(15)+.6,'q40',0,1.9);k.tub(22,4,d+2.4,'q40',30,1.9,d);k.tub(106,0,d+2.6,'q40',180,1.9,d);k.gun(113.6,0,d+.1,180,'u5m');for(const [x,z] of [[42,6],[49,5],[80,6],[101,5],[109,5]])k.tub(x,z,d+3,'u20',90,1.15,d);rafts(k,d+.4,7.8,39,42,82,85,98);cowls(k,y+2.4,3.4,60,64,68);k.clutter(d,6.4,19,32,44,91,104,118);whips(k,t,2.6,50)
})
/** Attack transports and cargo ships on the hulls of standard freighters: house amidships, king posts and boats on the hatches */
const attack=({L,B,h,house,funnel,masts,holds,boats,deckBoats,stern})=>build(L,B,{clipper:3.4,deck:[[0,h+2.3],[.1,h]],sheer:[[0,1.8],[.08,.6],[.18,0],[.9,0],[1,.6]],form:{fore:.22,aft:.82,stern:.5,flare:3}},k=>{
  const d=h,y=d+2.5,b=B/2,[a,z]=house;k.tub(7.6,0,k.top(7.6)+1.4,'q40',0,1.9,k.top(7.6));k.house(d,2.5,a,z,b*.88,{nose:.12,flat:1});k.house(y,2.4,a+.6,z-2,b*.72,{nose:.2});k.house(y+2.4,2.4,a+1,z-6,b*.6,{nose:.25});const t=wheel(k,a+1,9,y+4.8,b*.52,{n:1,wing:b*.34});k.funnel(...funnel,{rake:.6,base:y+4.8,cap:.6});cowls(k,y+4.8,b*.4,funnel[0]-5,funnel[0]+5)
  masts.forEach(([x,top,reach,twin=0],i)=>{derrick(k,x,d,top,reach,{twin});if(!twin)(i?radar(k,x,top+1.4,2):dome(k,x,top));k.house(d,2.2,x-1.8,x+1.8,b*.5,{nose:.1,flat:1})});hatches(k,d,b*.4,...holds);if(boats.length)lcvp(k,b*.92,y+.4,boats,2);for(const x of deckBoats){k.pair(x,b*.4,d+1.3,10.6);k.boat(x,0,d+3.6,10.6,3)}
  k.house(d,2.3,L-17,L-7,b*.5,{nose:.3});k.gun(L-stern,0,d+2.4,180,'u5m');for(const [x,type] of [[L*.1,'q40'],[L-19,'q40'],[a-3,'u20'],[z+3,'u20'],[L*.27,'u20'],[L*.78,'u20']])k.tub(x,b*.7,k.top(x)+(type==='q40'?2.6:2.2),type,x<L/2?40:130,type==='q40'?1.9:1.15,k.top(x));for(const x of [a+12,z-5])k.tub(x,b*.5,y+5.2,'u20',90,1.15,y+4.8)
  rafts(k,d+.4,b*.92,a-9,a-6,z+5,z+8);k.clutter(d,b*.8,L*.14,L*.22,L*.3,a-5,z+4,L*.72,L*.84);whips(k,t,b*.3,a+7)
})
const haskell44=attack({L:138.7,B:18.9,h:8.8,house:[53,84],funnel:[70,5,3.8,24],masts:[[19,22,[8],4],[31,30,[-8,9]],[95,30,[-8,9]],[109,22,[-7],4]],holds:[[21,28],[34,41],[44,50],[87,92],[98,106],[111,118]],boats:[58,70,81],deckBoats:[37,103],stern:11})
const tolland44=attack({L:140,B:19.2,h:8.8,house:[61,84],funnel:[74,5,3.8,23.6],masts:[[24,23,[-7,8],4.4],[42,30,[-9,9]],[93,30,[-8,9]],[112,23,[-8,8],4.4]],holds:[[15,21],[27,38],[46,57],[86,91],[97,108],[115,121]],boats:[],deckBoats:[33,51,103],stern:11})

// The command ship: a freighter with a forest of aerials
const mckinley43=us(attack({L:140,B:19.2,h:8.8,house:[56,92],funnel:[78,5,3.8,23.6],masts:[[38,34,[]],[101,34,[]]],holds:[[16,24],[27,34]],boats:[60,84],deckBoats:[113],stern:11}))

const jamestown44=build(127.3,15.2,{clipper:2.4,deck:[[0,7.2]],sheer:[[0,1.8],[.1,.8],[.22,.1],[.3,-.6],[.8,-.8],[1,0]],form:{fore:.28,aft:.8,stern:.6,flare:3}},k=>{
  const d=6.4,y=d+2.4;k.house(d,2.2,44,117,6.4,{nose:.1,flat:1,tail:2});k.house(y-.2,2.5,62,86,5.2,{nose:.25});const t=wheel(k,61,9,y+2.3,4,{n:1,wing:2});k.funnel(72.6,5.6,3.6,20,{rake:0,base:y+2.3});k.tripod(67,t,22,29,{back:2,spread:1.4,yards:[[25,3]],stages:[[23.6,1.1]]});dome(k,67,29);for(const [x,r] of [[47.4,[-13,11]],[95.4,[-11,11]]]){derrick(k,x,d,28,r,{top:21});k.house(d,4.4,x-2,x+2,3,{nose:.1,flat:1})}
  // A torpedo boat on its cradle over the forward hatch
  for(const x of [24,31,38]){k.block(d,1.6,x-.3,x+.3,3);k.spar([x,2.8,d],[x,1.6,d+2.4],.12)}k.boat(31,0,d+1.6,24,6);k.house(d+3.6,1.5,29,33,1.4,{nose:.4});hatches(k,d,2.6,[53,59],[88,92],[99,104])
  for(const x of [17,109])k.tub(x,x<60?0:4,k.top(x)+2.8,'q40',x<60?0:140,1.9,k.top(x));k.gun(122,0,k.top(122)+.1,180,'u5m');k.tub(115,0,y+2.6,'q40',180,1.9,y);for(const [x,z] of [[64,4.4],[82,4.4],[106,4]])k.tub(x,z,y+2.8,'u20',90,1.15,y);k.davits(55,6.8,y+.8,7.6);k.pair(105,3.6,y+.4,9.4);rafts(k,y,6.4,50,58,88,91);cowls(k,y,4.6,52,60,90,111);k.clutter(d,6,10,20,42);whips(k,t,2.4,68)
})

// Ammunition ships
const pyro20=depot({L:146.8,B:18.6,h:8.4,paint:pre,house:[52,90],upper:[62,84],guns:[[8,0,0,0,'u5b'],[24,6,0,40,'u5b'],[122,6,0,140,'u5b'],[139,0,0,180,'u5b']],funnels:[[72,4.6,4,23.4]],masts:[[34,33],[106,33]],booms:[[34,10,22,3.4,19],[34,10,46,3.4,19],[106,10,95,3.4,19],[106,10,118,3.4,19]],boats:[[66,8.6],[78,8.6]],more(k,d){hatches(k,d,3,[14,20],[27,32],[37,44],[94,102],[109,117],[124,131])}})
const mounthood44=attack({L:140,B:19.2,h:8.8,house:[61,84],funnel:[74,5,3.8,23.6],masts:[[24,26,[-7,8],4.4],[42,31,[-9,9]],[93,31,[-8,9]],[112,26,[-8,8],4.4]],holds:[[15,21],[27,38],[46,57],[86,91],[97,108],[115,121]],boats:[],deckBoats:[],stern:11})

// Landing ships
const lst42=build(100,15.2,{deck:[[0,8.6],[.19,5.2]],sheer:[[0,.4],[.06,.1],[.12,-.8],[.19,-1.9],[.1901,0],[1,0]],form:{fore:.16,aft:.88,stern:.88,flare:3,fine:2.4}},k=>{
  // The bow opens in two doors; behind them the ramp drops and the tanks roll ashore
  const d=5.2;const a=[1.4,1.6],b=[9,6];k.spar([1.2,.35,8],[1.6,.3,.6],.11);k.spar([9.4,6.35,6.6],[9.4,5.6,.6],.1);for(const h of [2,4.4,6.6])k.spar([9,(5.9+h*.06),h],[8,(5.6+h*.06),h],.17)
  k.tub(3.6,0,8.6,'q40',0,1.9);k.drum(9,4.4,k.top(9),.9,1.2,'open');k.gun(9,4.4,k.top(9)+.1,40,'u20');for(const x of [18.6,23.6,31,39,54,62])for(const z of [5.4]){k.drum(x,z,d,2.3,.55);k.drum(x,z,d+2.2,.55,.78,'dark')}k.block(d,.7,24,29.6,3.6);k.block(d,.7,46,51,2.8);for(const x of range(30,68,14))for(const z of [2.4])k.drum(x,z,d,.16,.5,'dark')
  k.house(d,2.8,70,90.5,5.4,{nose:.05,flat:1});k.slab(d+2.8,69.4,92,6.8,{nose:.05,flat:1});for(const x of range(72,90,4))k.posts(d,d+2.7,6.5,x);const y=d+2.8;k.house(y,2.3,72.4,79.4,2.6,{nose:.2});k.house(y+2.3,2.1,72.8,77.2,2.1,{nose:.3,how:'glass'});k.stage(y+2.3,72,79.6,4,{nose:.1,flat:1});k.stage(y+4.4,72.6,77.4,2.3,{nose:.3})
  k.tripod(82,y,17,24.4,{back:-3.4,spread:1.8,r:.2,yards:[[20.6,3],[17,1.8]]});dome(k,82,24.4,.55);for(const x of [76,86])k.davits(x,7,y+.6,11);k.drum(84,1.4,y,1.5,.4,'dark')
  k.tub(95.4,0,d+2,'q40',180,1.9,d);for(const [x,z] of [[80,4.8],[89.6,4.6],[93,5.8],[68,5.6]])k.tub(x,z,(x>70&&x<92?y:d)+1,'u20',x>85?140:90,1.15,x>70&&x<92?y:d);k.drum(97.6,2.6,d,1,.9);k.spar([98.6,2.6,d+1],[100,2.6,d+1.4],.14);rafts(k,d+.3,7,20,22.6,64,66.4,88);k.clutter(d,6.4,27,35,44,49,58,66,93)
})
const lsd43=build(139.5,22,{clipper:2.4,deck:[[0,8.4],[.135,11],[.425,7],[.52,5.2]],sheer:[[0,1.2],[.08,.3],[.135,0],[1,0]],form:{fore:.24,aft:.9,stern:.92,flare:3}},k=>{
  // Two walls with the open dock between them: the stern gate sinks and the landing craft swim out
  const d=5.2;k.slab(11,18,60,10.8,{nose:.2,flat:.9});k.house(11,2.5,33,60,7.6,{nose:.3});const t=wheel(k,36,12,13.5,5.4,{n:0,wing:3.6});k.director(38,0,t+1,1.8);k.house(13.5,2.4,49,58,4.4,{nose:.2});k.tripod(60,11,19,25,{back:-4,spread:2.2,yards:[[22,4]],stages:[[20.6,1.2]]});radar(k,60,26.6,1.9);pole(k,44,t,24,[[23,2]]);k.drum(54,6.4,13.5,6,1.2);k.drum(54,6.4,19.4,.6,1.35,'dark')
  // Well deck: the floor lies dark below the rim, with the landing craft in rows
  k.p.forms.push([d+.02,.06,[[1,7],[.6,7]],'slab']);for(const [a,b,h] of [[76,82,3],[82,106,2.6],[106,136,1.4]])for(let x=a;x<b-.1;x+=2){k.spar([x,7.4,d],[x,7.4,d+h],.09);k.spar([x,10.4,d],[x,10.4,d+h],.09);k.spar([x,7.4,d+h],[x+2,7.4,d+h],.12);k.spar([x,10.4,d+h],[x+2,10.4,d+h],.12);k.spar([x,7.4,d+h],[x,10.4,d+h],.1)}
  for(const [x,z] of [[93,-3.4],[93,3.4],[109,-3.4],[109,3.4],[125,-3.4],[125,3.4]]){k.boat(x,z,d+.1,14.6,4.2);k.drum(x+5.4,z,d+.4,1.7,.8)}
  k.drum(78.6,8.6,d,5.4,1.5);k.drum(78.6,8.6,d+5.4,2,1.9);k.spar([77.6,8.6,d+7],[67.6,7.4,17.6],.4,.18);k.spar([80,8.6,d+9.6],[67.6,7.4,17.6],.05);k.spar([67.6,7.4,17.6],[67.6,7.4,13.4],.04)
  k.gun(13.4,0,k.top(13.4)+.1,0,'u5m');for(const [x,z,type,up] of [[24,0,'u40',2.6],[36,9,'u40',.6],[116,9,'q40',3.4],[122,9,'u40',3.4],[66,8,'q40',2],[30,8,'u20',.6],[46,8.6,'u20',.6],[104,9,'u20',2.8],[131,9,'u20',2]])k.tub(x,z,k.top(x)+up,type,z?90:0,type==='u40'?2.3:type==='q40'?1.9:1.15,k.top(x));nest(k,69,9.6,8.4,1,11);rafts(k,11.4,10,22,25,50,53,57);cowls(k,11,6.4,27,31);k.clutter(k.top(8),4,8,11,17);k.clutter(11,8.8,28,42,56)
})
const lci42=build(48.5,7.2,{small:1,deck:[[0,6.4],[.19,3.8]],sheer:[[0,.3],[.1,0],[.19,-.4],[.1901,0],[1,0]],form:{fore:.16,aft:.9,stern:.9,flare:3}},k=>{
  const d=3.8;k.tub(2.8,0,6.4,'u20',0,1.1);k.house(d,2.3,17.4,40,2.5,{nose:.1,flat:.9});k.house(d+2.3,2.2,23,29,1.9,{nose:.8,flat:.6});k.house(d+4.5,1.6,24,28.4,1.7,{nose:.9,flat:.6});k.stage(d+6.1,23.8,28.6,1.8,{nose:.8,flat:.6});k.tripod(27.2,d+4.5,13.4,17.6,{back:1.6,spread:.9,r:.12,yards:[[14.4,1.8]]});for(const [x,z] of [[20.6,1.4],[36.6,1.4]])k.tub(x,z,d+2.8,'u20',x<30?60:120,1.05,d+2.3)
  // The two gangways that slid out beside the bow
  for(const e of [2.2,3.2]){k.spar([1,e,k.top(1)+.2],[13.6,e,d+.6],.09)}for(let x=1.6;x<13;x+=1.1){const y=k.top(1)+.2+(d+.6-k.top(1)-.2)*(x-1)/12.6;k.spar([x,2.2,y],[x,3.2,y],.06)}k.spar([.6,2.7,6.6],[.6,2.7,8],.08);k.spar([10.4,3.4,d],[17,3.5,d+1.3],.05)
  hatches(k,d,1.1,[13,16]);k.block(d,1.2,41,42.8,1);k.drum(44.4,0,d+.1,1,.8,'dark');k.spar([46.4,0,d+.4],[48.2,0,d+.8],.16);k.spar([42,1.2,d],[41,2.6,d+2.2],.07);rafts(k,d+.2,2.9,38.4,40.8);cowls(k,d+2.3,1.6,31,34);k.clutter(d,2.6,14.6,43.4,46);k.drum(30,1.2,d+2.3,1,.3,'dark')
})
const lcs44=build(48.3,7.1,{small:1,deck:[[0,5],[.24,3.7]],sheer:[[0,.9],[.12,.2],[.24,0],[1,0]],form:{fore:.24,aft:.88,stern:.88,flare:3}},k=>{
  const d=3.7;k.tub(6.4,0,k.top(6.4)+.6,'q40',0,1.8);for(const [x,n] of [[10.4,3],[12,3]])for(let i=-n;i<=n;i++)k.spar([x+.6,i*.5,k.top(x)+.2],[x-.8,i*.5,k.top(x)+1.5],.12);k.house(d,2.2,15,35,2.4,{nose:.2});k.tub(17,0,d+2.8,'q40',0,1.8,d+2.2);k.house(d+2.2,2.2,20,26.4,1.9,{nose:.8,flat:.6});k.stage(d+4.4,20,26,1.9,{nose:.8,flat:.6});k.drum(21.4,0,d+4.4,1.6,.8)
  k.tripod(26.6,d+2.2,12.4,17.4,{back:1.6,spread:.9,r:.12,yards:[[14,1.8]]});dome(k,26.6,17.4,.45);for(const x of [28.6,33])k.tub(x,1.5,d+2.7,'u20',90,1.05,d+2.2);k.tub(38.4,0,d+1.6,'q40',180,1.8,d);k.drum(43.4,0,d+.1,1,.8,'dark');k.spar([46,0,d+.4],[48,0,d+.8],.16);k.pair(31,2.6,d+2.5,3.6);rafts(k,d+.2,2.9,24,34.6,36.8);cowls(k,d+2.2,1.5,30,35);k.clutter(d,2.6,13.6,41,45)
})
const lsm44=build(62,10.4,{small:1,deck:[[0,6.4],[.16,3.6]],sheer:[[0,.4],[.1,0],[.16,-.6],[.1601,0],[1,0]],form:{fore:.16,aft:.9,stern:.86,flare:3}},k=>{
  const d=3.6;k.tub(3.4,0,6.4,'q40',0,1.8);k.spar([1,.3,6.2],[1.3,.3,.6],.1);k.spar([7,4.6,5.6],[7,4.2,.6],.09);for(let x=12;x<46;x+=2){k.spar([x,3.6,d],[x,3.6,d+1.1],.07);k.spar([x,3.6,d+1.1],[x+2,3.6,d+1.1],.09)}k.drum(9.6,3.4,k.top(9.6),.9,1.1,'open');k.gun(9.6,3.4,k.top(9.6)+.1,50,'u20')
  // The bridge is a round tower on the starboard side, beside the open well with its tanks
  const lone=(...list)=>{for(const [x,y,h,rad,how] of list)k.p.drums.push([x/k.L,4,y,y+h,rad,rad,how,1])}
  lone([32,d,6.2,1.7],[32,d+6.2,1.1,2,'open'],[32,d+3.4,.16,2.3],[34,17,.5,.4]);k.p.struts.push([[34/k.L,4,d+4],[34/k.L,4,17],.14,.06,1],[[34/k.L,2.4,14.6],[34/k.L,5.6,14.6],.06,.06,1]);k.pair(41,4.4,d+.4,5)
  for(const [x,z] of [[16,1.6],[16,-1.6],[24,1.6],[24,-1.6],[38,0]]){for(const e of [.95,-.95])k.spar([x-2.7,z+e,d+.45],[x+2.7,z+e,d+.45],.42);k.drum(x,z,d+.8,.6,1.1);k.drum(x+.2,z,d+1.4,.6,.8);k.spar([x-.4,z,d+1.7],[x-3,z,d+1.8],.08)}
  k.house(d,2.2,47,57,3.6,{nose:.1,flat:1});k.tub(49,2.4,d+2.7,'u20',90,1.1,d+2.2);k.tub(55,2.4,d+2.7,'u20',140,1.1,d+2.2);cowls(k,d+2.2,1.4,51,53);k.drum(59,0,d+.1,1,.8,'dark');k.spar([60,0,d+.6],[61.8,0,d+1],.16);rafts(k,d+.4,4.6,14,17,44);k.clutter(d,4.6,12,20,58)
})

// Gunboats
const erie36=build(100,12.6,{paint:sea,clipper:4,deck:[[0,5.6]],sheer:[[0,1.7],[.08,1],[.2,.2],[.3,0],[.75,-.6],[1,-.4]],form:{fore:.4,aft:.74,stern:.55}},k=>{
  const d=5.6,y=d+2.5;k.gun(15.4,0,k.top(15.4)+.1,0,'u6o');k.house(d,2.5,20,78,5,{nose:.5,tail:1});k.gun(24.4,0,y+.1,0,'u6o');k.house(y,2.4,28,46,4.4,{nose:.5});k.tub(31,0,y+2.8,'u28',0,2,y+2.4);k.house(y+2.4,2.4,34,45,3.6,{nose:.5});k.house(y+4.8,2.2,34.4,39.6,3,{nose:.5,how:'glass'});k.stage(y+4.8,33.6,42,4.6,{nose:.5});k.stage(y+7,34.4,42,3,{nose:.5});k.director(36.4,0,y+7,3,2,1.2)
  k.tripod(44.4,y,24,34,{back:-3.2,spread:1.9,rake:.6,yards:[[28,3.6],[25,2]],stages:[[17,1.8]]});k.funnel(49.4,3.6,2.8,16.6,{rake:.4,base:y,cap:.6});k.house(d,2.2,47,58,2.4,{nose:.2});k.house(y,2.4,59,71,3.6,{nose:.4});k.tub(66.6,0,y+2.8,'u28',180,2,y+2.4);k.tripod(61,y+2.4,18,25,{back:-2,spread:1.3,yards:[[21,2.2]],stages:[[14,1.4]]});k.lamp(61,0,15.4);k.gun(74,0,y+.1,180,'u6o');k.gun(82,0,d-.6+.1,180,'u6o')
  // Room for a seaplane and its boom between the funnel and the after bridge
  k.boom(60,y+1,52,16.6);k.plane(54,3.2,y+.8,0,'kingfisher');k.davits(41,5.4,d+1.4,8);k.davits(52,5.4,d+1.4,8.4);cowls(k,y,3.6,46.6,57);rafts(k,y+.2,4.8,30,64,68);k.clutter(d,5,18,80);k.clutter(d-.6,3.8,86,90,94);charges(k,92,2.2,d-.6);whips(k,y+4.8,3,42)
})
const river={...white,deck:[.36,.28,.18]}
const panay28=build(58.2,8.5,{paint:river,deck:[[0,2.4]],sheer:[[0,.7],[.12,.2],[.2,0],[1,0]],form:{...broad,stern:.75}},k=>{
  const d=2.4,y=d+2.2,u=y+2.2;k.gun(6.6,0,k.top(6.6)+.1,0,'q3');k.house(d,2.2,10,51,3.3,{nose:.15,flat:.9});k.slab(y,8.6,52,4.2,{nose:.1,flat:1});for(const x of range(10,51,9))k.posts(d,y-.1,4,x);k.house(y,2.2,11,20.4,2.7,{nose:.3,flat:.8});k.house(y,2.2,34,48,2.7,{nose:.15,flat:.9});k.slab(u,9.4,50.6,4.1,{nose:.1,flat:1});for(const x of range(10,49,8))k.posts(y,u-.1,3.9,x)
  k.house(u,2.1,10.6,15.6,2.2,{nose:.4,flat:.8,how:'glass'});k.stage(u,9.6,16.6,3.9,{nose:.2,flat:.9});k.slab(u+2.1,10,17,2.5,{nose:.3});k.lamp(12.4,0,u+3.4,u+2.1);pole(k,15.4,u,17.6,[[13,2.4]]);pole(k,43,u,17.6,[[13,2.4]]);for(const x of [23,28])k.funnel(x,2,2,10.6,{rake:.6,base:y-1,cap:.3})
  // Lewis guns behind shields of armour plate along both decks
  for(const x of [19,24,31,39]){k.drum(x,3.6,u,1,.6,'open');k.gun(x,3.6,u+.1,90,'mg')}k.gun(51,0,y+.1,180,'q3');k.davits(26,3.9,y+.8,7);k.davits(35,3.9,y+.8,5.6);cowls(k,u,1.8,21,30,36);k.clutter(d,2.4,8,53,55);k.spar([56,0,d],[57.4,0,6.6],.05);k.spar([21,2,y],[21,2,u+2.6],.12)
})
const luzon28=build(64.2,9.4,{paint:river,deck:[[0,2.6]],sheer:[[0,.7],[.12,.2],[.2,0],[1,0]],form:{...broad,stern:.75}},k=>{
  const d=2.6,y=d+2.3,u=y+2.3;k.gun(7,0,k.top(7)+.1,0,'q3');k.house(d,2.3,11,56,3.7,{nose:.15,flat:.9});k.slab(y,9.4,58,4.6,{nose:.1,flat:1});for(const x of range(11,57,9))k.posts(d,y-.1,4.4,x);k.house(y,2.3,12,23,3,{nose:.3,flat:.8});k.house(y,2.3,36,53,3,{nose:.15,flat:.9});k.slab(u,10.4,55.6,4.5,{nose:.1,flat:1});for(const x of range(11,54,8))k.posts(y,u-.1,4.3,x)
  k.house(u,2.2,11.6,17.4,2.4,{nose:.4,flat:.8,how:'glass'});k.stage(u,10.4,18.4,4.2,{nose:.2,flat:.9});k.slab(u+2.2,11,19,2.7,{nose:.3});k.lamp(13.6,0,u+3.6,u+2.2);pole(k,17.6,u,19,[[14,2.6]]);pole(k,47,u,19,[[14,2.6]]);for(const x of [26,31.6])k.funnel(x,2.3,2.2,11.8,{rake:.6,base:y-1,cap:.3})
  for(const x of [21,29,37,44]){k.drum(x,3.9,u,1,.6,'open');k.gun(x,3.9,u+.1,90,'mg')}k.gun(56.4,0,y+.1,180,'q3');k.davits(29,4.3,y+.8,7.6);k.davits(39,4.3,y+.8,6);cowls(k,u,1.9,24,34,40);k.clutter(d,2.6,9,59,61);k.spar([62,0,d],[63.4,0,7],.05)
})
/** Smaller gunboats and cutters with a raised forecastle, one funnel and two masts */
const patrol=({L,B,h,step=.3,paint=sea,ice=0,clipper=1.6,ram,bridge,funnel,masts,guns,house,after,boats,light=[],n=1,more=()=>{}})=>build(L,B,{paint,...ram?{ram}:{clipper},...B<10?{small:1}:{},deck:[[0,h[0]],[step,h[1]]],sheer:[[0,1.4],[.08,.8],[.2,.2],[step,0],[.88,0],[1,.4]],form:ice?{fore:.36,aft:.72,stern:.5}:slim},k=>{
  const [f,d]=h,y=d+2.3,b=B/2,t=wheel(k,bridge,L*.115,f,b*.62,{n,nose:.5,wing:b*.26,shut:2.1});k.lamp(bridge+L*.09,b*.4,t+1.2,t-2.1)
  k.house(d,2.3,...house,b*.66,{nose:.2,tail:.8});k.slab(y,house[0]-.6,house[1]+1,b*.84,{nose:.15,flat:1});for(const x of range(house[0]+1,house[1]-1,5))k.posts(d,y-.1,b*.8,x);k.funnel(...funnel,{rake:.4,base:y});if(after){k.house(d,2.2,...after,b*.5,{nose:.4})}
  for(const [x,top,foot=d] of masts)pole(k,x,foot,top,[[top*.68,b*.6],[top*.84,b*.34]]);for(const [x,up,dir,type,z=0] of guns)k.gun(x,z,(up==='f'?f+2.3:up?d+2.3:k.top(x))+.1,dir,type);for(const [x,z,type] of light)k.tub(x,z,y+.5,type,90,type==='u20'?1.15:1.8,y);for(const [x,l] of boats)k.davits(x,b*.8,y+.9,l)
  cowls(k,y,b*.42,funnel[0]-3.4,funnel[0]+4);k.clutter(k.top(L*.1),b*.42,L*.09,L*.2);k.clutter(d,b*.6,house[1]+2.4,L*.9,L*.94);more(k,d,y,t,b)
})
const sacramento14=patrol({L:69,B:12.4,h:[6,3.8],paint:pre,ram:.6,bridge:16,funnel:[33,3,2.6,15],masts:[[24,28],[48,26]],guns:[[9,0,0,'q4'],[61,0,180,'q4'],[52,1,180,'q3']],house:[25,46],after:[49,56],boats:[[29,7],[38,7]]})
const asheville20=patrol({L:73.5,B:12.5,h:[6.4,4],paint:pre,ram:.6,bridge:17,funnel:[36,3.4,2.8,16.4],masts:[[25,31],[52,29]],guns:[[10,0,0,'q4'],[64,0,180,'q4'],[56,1,180,'q4'],[30,1,90,'q3',4.6],[30,1,-90,'q3',-4.6]],house:[26,49],after:[53,60],boats:[[32,7.6],[42,7.6]]})

// Coast Guard cutters
const campbell36=build(99.7,12.5,{paint:sea,clipper:3.4,deck:[[0,6.4],[.385,2.9]],sheer:[[0,1.3],[.08,.7],[.2,.1],[.385,0],[.7,0],[1,.5]],form:{fore:.42,aft:.7,stern:.42}},k=>{
  const d=6.4,m=2.9;k.gun(13.4,0,k.top(13.4)+.1,0,'u5b');k.house(d,2.2,20,41,4.4,{nose:.5});k.gun(23.6,0,d+2.3,0,'q3');const t=wheel(k,29,12,d+2.2,3.6,{n:1,nose:.5,wing:1.6});k.director(36,0,t+.4,1.6);k.tripod(40.4,d+2.2,20,34,{back:-2.6,spread:1.4,rake:1.4,yards:[[27,3.4],[23,2]],stages:[[18,1.1]]});dome(k,41.8,34);radar(k,40.8,22.6,1.7)
  k.house(m,3.4,38.6,61,5,{nose:.1,flat:1});k.house(d,2.2,42,55,3,{nose:.2});k.funnel(47.6,3.8,3.2,14.4,{rake:.4,base:d+2,cap:.6});k.spar([50,1,d+2],[50,1,14.8],.13);for(const x of [46,56])k.davits(x,5.6,d-.2,7.8);pole(k,61.6,m,14.4,[[13,1.4]]);k.spar([61.4,.4,m+3],[53,2,14],.13,.08)
  k.tub(58,0,d+.6,'q40',180,1.9,d);for(const [x,z,y] of [[31,4.4,d+2.2],[44,4,d+2.2],[53,4,d+2.2]])k.tub(x,z,y+.4,'u20',90,1.15,y);k.house(m,2.3,68,76,3.2,{nose:.3});k.gun(72,0,m+2.4,180,'u5b');k.gun(83,0,m+.1,180,'q3');charges(k,90,2,m+.2,66,79,86);rafts(k,d+.2,5,26,33,36,49);cowls(k,d,3.6,44.6,53.6);k.clutter(d,4.6,17,19);k.clutter(m,4.8,64,78,88);whips(k,t,2.6,38)
})
const tampa21=patrol({L:73.2,B:11.9,h:[6.2,3.9],ram:.6,bridge:16,funnel:[34,3.2,2.7,15],masts:[[24.6,29],[50,26]],guns:[[9.4,0,0,'u5m'],[64,0,180,'u5m'],[54,1,180,'q3']],house:[25,47],after:[51,58],boats:[[30,7.4],[40,7.4]],light:[[27.6,4,'u20'],[45.6,4,'u20']],more(k,d,y,t,b){charges(k,67,2,d+.1,48,61);rafts(k,y+.2,4.6,36,43);dome(k,24.6,29);radar(k,24.6,21,1.4)}})
const escanaba32=patrol({L:50.3,B:11,h:[5.8,3.6],ice:1,ram:.6,bridge:12,funnel:[25.4,2.8,2.4,13],masts:[[18.6,22],[36,20]],guns:[[7,0,0,'q3'],[41,0,180,'q3']],house:[19,34.6],boats:[[23,6.4],[30.4,6.4]],light:[[20.6,3.4,'u20'],[33,3.4,'u20']],more(k,d,y,t){charges(k,44.6,1.7,d+.1,37,40);rafts(k,y+.2,4,26.4);dome(k,18.6,22,.55)}})
const icarus31=patrol({L:50.3,B:7.7,h:[4.8,2.8],clipper:1.4,bridge:12.4,funnel:[24,2.4,1.9,10.6],masts:[[18.4,20],[36,15]],guns:[[7.6,0,0,'q3'],[40,0,180,'q3']],house:[18.6,33.6],boats:[[22.6,5.4],[29.4,5.4]],light:[[31.6,2.2,'u20']],more(k,d,y,t){charges(k,43.6,1.2,d+.1,36,39);rafts(k,y+.1,2.8,26);dome(k,18.4,20,.5)}})
const northland27=patrol({L:66,B:11.9,h:[6.4,4.4],ice:1,ram:1.6,bridge:15,funnel:[33,2.8,2.6,14.4],masts:[[23,24],[45,22]],guns:[[9,0,0,'q3'],[56,0,180,'q3']],house:[24,43],after:[46,52],boats:[[29,7],[38,7]],light:[[26,4,'u20'],[42,4,'u20']],more(k,d,y,t){charges(k,59,2,d+.1,54);rafts(k,y+.2,4.6,34);dome(k,23,24,.55)}})
const wind44=build(82,19.4,{paint:sea,clipper:5,deck:[[0,7.2]],sheer:[[0,1.8],[.1,.9],[.25,.1],[.35,0],[1,0]],form:{fore:.42,aft:.6,stern:.55,flare:2.2}},k=>{
  const d=7.2,y=d+2.5;k.gun(14,0,k.top(14)+.1,0,'u52');k.house(d,2.5,20,58,6.6,{nose:.6});k.tub(22.6,0,y+.6,'u40',0,2.3,y);k.house(y,2.4,27,50,5,{nose:.5});const t=wheel(k,27.4,9,y+2.4,4.2,{n:1,nose:.5,wing:2.4});k.director(31,0,t+.6,2.2);k.tripod(38,y+2.4,21,30,{back:3,spread:2,yards:[[24,3.6]],stages:[[20,1.3]]});radar(k,38,31.4,2)
  k.funnel(45,5.4,4.6,19.6,{rake:.6,base:y+2.4,cap:.7});for(const x of [33,50])k.tub(x,5.4,y+.6,x<40?'u20':'u40',90,x<40?1.15:2.3,y);k.davits(41,8.2,y+.6,8.4);k.davits(51,8,y+.6,8.4);k.drum(56.6,4,d,5,.8);k.spar([57,4,d+4.6],[68,5.6,15],.26,.13);k.spar([56,4,d+7],[68,5.6,15],.05)
  k.gun(75,0,d+.1,180,'u52');charges(k,77,3,d,62);rafts(k,y+.2,6.2,29,44.6,54);cowls(k,y,4.6,37,48);k.clutter(d,7,18,24,60,71);whips(k,t,2.8,34)
})

// Minesweepers
const auk42=build(67.4,9.8,{small:1,clipper:2.2,deck:[[0,5.6],[.375,3.1]],sheer:[[0,1],[.08,.6],[.2,.1],[.375,0],[1,.3]],form:{fore:.38,aft:.76,stern:.66}},k=>{
  const d=3.1,f=5.6,y=d+2.4;k.tub(12.6,0,k.top(12.6)+.3,'q3',0,1.9);k.house(d,2.4,25.4,50.4,3.7,{nose:.1,flat:.9});k.house(f,2.2,18.6,26,3.2,{nose:.4});k.house(f+2.2,2,19,23.6,2.5,{nose:.4,how:'glass'});k.stage(f+2.2,18.4,25.6,4.2,{nose:.3,flat:.8});k.stage(f+4.2,18.8,24,2.7,{nose:.4});k.drum(20.6,0,f+4.2,1.3,.28);k.lamp(24.4,0,14.4,f+4.2)
  k.tripod(26,f,17,25.4,{back:-1.8,spread:1.2,r:.2,yards:[[21,3],[18.4,1.8]]});dome(k,26,25.4,.6);k.funnel(30.8,3.2,2.2,11.6,{rake:.2,base:y-1.6,cap:.5});k.funnel(45.4,3.2,2.2,10,{rake:.2,base:y-1.6,cap:.5});for(const x of [35.6,39])k.tub(x,2.7,y+.4,'u20',90,1.1,y);k.house(y,1.4,40.6,42.6,1.4,{nose:.2});k.tub(49,0,y+.4,'q40',180,1.8,y)
  k.davits(33,3.9,y+.2,7);k.spar([26.6,.6,f+1.6],[31,2.4,14],.13,.07);sweeps(k,d,4.9,52.6,12);charges(k,62.6,1.5,d+.2,51,60);cowls(k,y,1.8,28,37,43);rafts(k,y+.1,3.6,28,42.6);k.clutter(k.top(9),2.6,8.6,16.4);k.clutter(d,3.6,52,58);whips(k,f+4.2,2,23)
})
const admirable43=build(56.2,10,{small:1,clipper:1.8,deck:[[0,5.2],[.52,2.9]],sheer:[[0,1.2],[.1,.6],[.25,.1],[.52,0],[1,.3]],form:{fore:.38,aft:.76,stern:.66}},k=>{
  const d=2.9,f=5.2;k.tub(10,0,k.top(10)+.3,'q3',0,1.9);k.house(f,2.2,15,27,3.4,{nose:.4});k.house(f+2.2,2,15.6,20.6,2.6,{nose:.4,how:'glass'});k.stage(f+2.2,14.8,23,4.2,{nose:.3,flat:.8});k.stage(f+4.2,15.4,21,2.8,{nose:.4});k.tripod(22,f+2.2,16,22,{back:-1.6,spread:1.1,r:.18,yards:[[18.6,2.6]]});dome(k,22,22,.55);k.funnel(26,2.6,2,11,{rake:.2,base:f-.8,cap:.5})
  k.house(d,2.2,29,37,3,{nose:.2});k.tub(32,1.4,d+2.7,'q40',90,1.7,d+2.2);for(const x of [18,24])k.tub(x,3.7,f+2.7,'u20',90,1.05,f);k.davits(27,4.3,f+.6,6);sweeps(k,d,5,39,14);charges(k,51.4,1.5,d+.2,37.6,48);rafts(k,f+.2,4.2,13,21);cowls(k,f,2.6,28,29);k.clutter(k.top(7),2.4,7,13);k.clutter(d,3.8,30,38,46);whips(k,f+4.2,2,20)
})
const bird18=build(57.3,10.8,{paint:sea,ram:.6,deck:[[0,5],[.24,3]],sheer:[[0,1.7],[.1,1.2],[.24,.5],[.2401,1],[.45,.3],[.65,0],[.9,.2],[1,.6]],form:{fore:.34,aft:.74,stern:.6}},k=>{
  const d=3,y=5.6;k.house(d,2.6,12.6,43,3.7,{nose:.3,tail:.6});k.slab(y,11.6,44,4.7,{nose:.3,flat:.8});for(const x of range(14,43,6))k.posts(d,y-.1,4.4,x);k.house(y,2.3,15.8,22.6,2.6,{nose:.6,flat:.5});k.house(y+2.3,1.4,16.4,20,2,{nose:.6,flat:.5,how:'glass'});k.stage(y+2.3,15.4,24,3.8,{nose:.4});k.stage(y+3.7,16,20.6,2.2,{nose:.6,flat:.5});k.lamp(17.6,0,y+5.2)
  k.funnel(26.4,2,2,13,{rake:.2,base:y,cap:.3});k.spar([25,0,y],[25,0,13.4],.1);for(const x of [11.6,41]){k.tripod(x,d,17,24,{back:x<20?-1.6:1.6,spread:1.2,r:.2,yards:[[20,2.8]]});for(const [q,h] of x<20?[[-6,12.4]]:[[7,14.6],[-7,12.6]]){k.spar([x+Math.sign(q)*.4,.6,y+1],[x+q,2,h],.16,.1);k.spar([x+q,2,h],[x,.1,18.6],.03)}}k.stage(13.4,40,42.2,1.1,{nose:.4})
  for(const x of [13.6,37])k.gun(x,0,y+.1,x<20?0:180,'q3');k.davits(33,3.9,y+.4,7);k.drum(43.8,1.6,d,1.6,.9,'dark');k.block(d,1.1,45,47,2);k.spar([49.4,2.4,d],[49.4,2.4,d+1],.2);k.spar([54.6,3,d+.4],[56.2,3.4,d+3],.13)
  cowls(k,y,2,24.4,29.4,31.6);charges(k,51.6,1.6,d+.4);k.clutter(d,3.6,46,49);k.clutter(k.top(7),2.6,6,9);rafts(k,y+.2,4,20,28.6)
})
const eagle18=build(61,10.1,{paint:pre,ram:.4,deck:[[0,3.4]],sheer:[[0,.4],[.1,.2],[.3,0],[1,-.4]],form:{fore:.36,aft:.74,stern:.6}},k=>{
  // Flat plates and straight lines: Henry Ford built the hull like a motor car
  const d=3.4,y=d+2.3;k.house(d,2.3,14.6,27.6,4.2,{nose:.05,flat:1});k.gun(18.6,0,y+.1,0,'q4');k.house(y,2.3,21.2,27.2,3,{nose:.1,flat:.9});k.house(y+2.3,1.6,21.2,26,2.7,{nose:.1,flat:.9,how:'glass'});k.stage(y+3.9,21,25.6,2.9,{nose:.1,flat:1});k.lamp(23,0,y+5.2,y+3.9);k.tripod(26,y,13.6,19.6,{back:1.4,spread:.9,r:.18,yards:[[17.6,2.4]],stages:[[13,.9]]});k.funnel(28.6,1.9,1.9,11.2,{rake:0,base:d,cap:.3})
  k.house(d,1.7,29.6,39.4,2.6,{nose:.1,flat:1});k.house(d+1.7,1.6,33.6,37,1.6,{nose:.1,flat:1});k.stage(d+3.3,33.4,37.4,1.7,{nose:.1,flat:1});k.drum(35.4,0,d+3.3,1.3,.3);k.davits(35.6,3.8,d+1.4,7.6);k.house(d,2.2,41,46,2.7,{nose:.1,flat:1});k.gun(43.6,0,y,180,'q4');k.tub(49.6,0,d+.4,'q3',180,1.6)
  charges(k,54,1.8,d-.2,48,52);cowls(k,d+1.7,1.7,31,38.6);cowls(k,d,2.8,28.4,40);pole(k,57,d-.2,8.4,[]);k.clutter(d,3.4,8,11.6,47,53);rafts(k,d+.2,4,29.6,44);k.spar([4.2,1,d+.3],[4.2,1.2,d+1.8],.1)
})

// Submarine chasers
const sc42=build(33.8,5.2,{small:1,clipper:1.2,deck:[[0,2.8]],sheer:[[0,.4],[.1,.2],[.3,-.2],[.6,-.6],[1,-.8]],form:{fore:.42,aft:.74,stern:.6}},k=>{
  const d=2.4,a=k.top(24)+.02;k.gun(9.2,0,k.top(9.2)+.1,0,'q40');k.house(d,1.6,14.2,18.4,1.6,{nose:.4});k.house(d+1.6,1,14.4,17,1.3,{nose:.4,how:'glass'});k.stage(d+2.6,14.2,18.2,1.4,{nose:.4});k.tripod(17.2,d,8,11.6,{back:.9,spread:.6,r:.1,yards:[[9.6,1.3]]});dome(k,17.2,11.6,.35)
  for(const x of [19.6,21.4])k.tub(x,1.2,a+.4,'u20',90,.95,a);k.house(a,.7,22.6,27.6,1.1,{nose:.2});k.tub(24.4,0,a+1,'u20',180,.95,a+.7);k.boat(26.6,0,a+.9,3.6);charges(k,30,1.1,a-.2,23.6,28.4);k.spar([28.8,0,a],[28.8,0,a+3.4],.05);k.drum(20,1.8,a,1,.2);cowls(k,a,.9,21.6,28);k.clutter(k.top(5),1,4.4,11.6);rafts(k,a+.1,1.9,25.4);k.spar([2.6,.6,k.top(2)],[2.4,.6,k.top(2)+1],.06)
})
const sc17=build(33.5,4.5,{small:1,paint:pre,ram:.3,deck:[[0,2.4]],sheer:[[0,.7],[.12,.3],[.3,0],[.7,-.5],[1,-.4]],form:{fore:.42,aft:.7,stern:.5}},k=>{
  const d=1.95;k.gun(8,0,k.top(8)+.1,0,'q3');k.house(k.top(11),1.7,10.6,13.8,1.3,{nose:.4,how:'glass'});k.stage(k.top(11)+1.7,10.4,14,1.4,{nose:.4});k.tripod(14.6,d,7.6,12,{back:-1,spread:.6,r:.1,yards:[[9.6,1.4]],stages:[[8,.5]]});k.spar([10.7,0,d+3.6],[10.7,0,d+4.6],.05);k.house(d,.8,15.6,23,1.2,{nose:.2});cowls(k,d+.8,.6,16.6,20,22.4)
  k.boat(18.6,0,d+1,3.8);k.drum(25,0,d-.1,1.3,.3);k.spar([24.8,.25,d+1.3],[27,.6,d+2.2],.13);charges(k,30.4,.8,d-.1);k.gun(23.8,0,d+.8,180,'mg');k.clutter(d,1.2,24,28.6);k.clutter(k.top(5),.9,4.6,6.4);k.spar([31.6,0,d],[32.4,0,d+3],.04);k.spar([14.9,.1,11.2],[31.8,.02,d+2.8],.02)
})
const pc42=build(52.9,7,{small:1,clipper:1.8,deck:[[0,3.6]],sheer:[[0,.9],[.1,.5],[.3,-.2],[.5,-.8],[.75,-1],[1,-.8]],form:{fore:.42,aft:.74,stern:.62}},k=>{
  const d=3.1,a=2.65;k.gun(9.4,0,k.top(9.4)+.1,0,'q3');k.house(d,2.3,13.6,26.4,2.4,{nose:.4});k.house(d+2.3,1.8,13.8,17,1.9,{nose:.5,how:'glass'});k.stage(d+2.3,13.4,19,2.7,{nose:.4});k.stage(d+4.1,13.8,17.4,2,{nose:.5});k.tripod(19.8,d+2.3,12.4,17,{back:-1.1,spread:.7,r:.13,yards:[[14.6,1.8],[12.6,1.1]]});dome(k,19.8,17,.42);k.house(d+2.3,1,20.4,24.4,1.4,{nose:.2});k.drum(25,0,d+2.3,1.7,.7);k.drum(25,0,d+3.8,.6,.78,'dark')
  for(const x of [18,22.4])k.tub(x,2,d+2.7,'u20',90,1,d);k.boat(30,1.7,a+.5,5.6);k.spar([28.4,1.4,a],[31.4,1.6,a+4],.09,.06);k.tub(38,0,a+.5,'q40',180,1.7);k.block(a,1,33.6,35.4,1);charges(k,46.6,1.3,a,34.6,41.6,44.4);rafts(k,d+2.4,2.2,20.6);rafts(k,a+.1,2.7,27,36);cowls(k,a,1.3,33,42.6);k.clutter(k.top(5.6),1.6,5,11.8);k.clutter(a,2.4,29,40.4);k.drum(5,.5,k.top(5),.6,.3)
  k.spar([4.6,.5,k.top(4)+.1],[6.4,.5,k.top(5)+1.1],.09)
})
// The fleet tug
const navajo40=build(62.5,11.7,{ram:.4,deck:[[0,6.2],[.6,3.4]],sheer:[[0,1.6],[.1,.9],[.25,.2],[.36,0],[1,.2]],form:{fore:.34,aft:.74,stern:.6}},k=>{
  const f=6.2,d=3.4,y=f+2.4;k.gun(9.6,0,k.top(9.6)+.1,0,'q3');k.house(f,2.4,14.6,36,4.2,{nose:.4});const t=wheel(k,15,7,y,3.2,{n:0,nose:.4,wing:1.6});k.tripod(24.6,y,17,24,{back:-2,spread:1.4,r:.2,yards:[[20,2.8]]});dome(k,24.6,24,.55);k.funnel(29,3,2.4,13.6,{rake:.3,base:y,cap:.5});for(const x of [22,33])k.tub(x,3.6,y+.4,x<30?'u20':'q40',90,x<30?1.1:1.8,y)
  k.davits(30,4.9,y+.2,7);k.tripod(38,d,14,17.6,{back:1.8,spread:1.4,r:.24,yards:[]});k.spar([38.6,.6,d+1.6],[51,2.4,13],.22,.12);k.spar([51,2.4,13],[38,.1,17],.04);k.block(d,1.7,41,44.4,1.9);k.drum(42.8,0,d+1.7,.3,1.2,'dark');for(const x of [47,53])k.spar([x,-4.6,d+.9],[x,4.6,d+.9],.16);for(const x of [47,53])k.spar([x,4.6,d],[x,4.6,d+.9],.16);k.spar([42,0,d+1],[61.6,0,d+1.3],.06)
  charges(k,58.6,1.6,d+.1);cowls(k,y,2,26,31.6);rafts(k,y+.1,4,19,35);k.clutter(f,4.4,13,34);k.clutter(d,4.4,40,49,56);k.clutter(k.top(6),2,5,7.4);whips(k,t,2.4,20)
})

export const auxiliaries={cyclops10,proteus13,kanawha15,patoka21,cimarron39,vestal09,medusa24,vulcan41,dixie93,melville15,dobbin24,dixie40,canopus21,holland26,fulton41,wright21,curtiss40,currituck44,barnegat41,aroostook17,terror42,relief20,haven44,
  henderson17,hayes41,gilliam44,haskell44,tolland44,mckinley43,jamestown44,pyro20,mounthood44,lst42,lsd43,lci42,lcs44,lsm44,erie36,panay28,luzon28,sacramento14,asheville20,campbell36,tampa21,escanaba32,icarus31,northland27,wind44,auk42,admirable43,bird18,eagle18,sc42,sc17,pc42,navajo40}
/** Open guns: length, breadth and height of the mounting, barrels, how far they reach, their radius, how far they train */
export const auxiliaryGuns={u5m:[2.2,2.4,1.9,1,4.4,.15,130],u5b:[2.4,2.5,1.9,1,5.6,.15,130],u6o:[3.4,3.4,2.4,1,5.8,.18,140],u28:[2.4,2.5,1.7,4,1.6,.05,150],mg:[.5,.5,1.3,1,1,.03,150]}
