// Japanese submarines that fought in none of the 3D battles, drawn by src/submarineModel.js. The order of the numbers is that of src/famousCraft.js, where the I-19 and the I-400 stand.
// Lengths, beams and guns are published ones, see data/navies/japanese-classes.txt; towers and decks follow photographs and are estimates.
import {classOf} from '../steelShip.js'
import {sub,body,oval} from '../famousCraft.js'

const at=(base,more)=>({...base,...more}),i19=classOf('i19'),i400=classOf('i400')
const paint=[.045,.05,.053]
const wires=(p,h,bow,stern)=>[[[p,h,0],[.985,bow,0]],[[p-.035,h,0],[.03,stern,0]]]
/** A cruiser submarine or fleet boat without a hangar: length, beam, draught, place of the tower and its size, guns [place, facing aft] */
const boat=({L,B,deep,rise=1.4,high=2.9,tower:[p,l,w,h],guns=[],aa=[],reach=5.2,more})=>{
  const k=high/2.9,b=B/2,peak=high+h
  return sub({L,B,deep,top:peak+7.5*k,paint,form:2.4,hull:body(b,rise,-deep,{fore:.38,aft:.42,full:2,bow:[3.2*k,-2.4*k],stern:[.3,-1.4]}),deckHigh:high,
    casing:[[.005,.2,1.5*k],[.04,b*.215,1.9*k],[.15,b*.37,2.3*k],[.3,b*.49,2.65*k],[.5,b*.56,2.85*k],[.68,b*.52,3*k],[.82,b*.37,3.6*k],[.92,b*.24,4.4*k],[.98,.4,5*k],[.998,.05,4.9*k]],
    slots:[[.08,.95,.8*k,.5,.25,.2],[.1,.92,.8*k,.5,.55,.2]],sails:[{at:p,low:oval(l,w),h,open:1}],poles:[[l*.42,0,peak,peak+6.4*k,.13,'peri'],[l*.54,0,peak,peak+5.8*k,.12,'peri'],[l*.7,w*.3,peak,peak+3.2*k,.06,'whip']],
    guns:guns.map(([f,back])=>[f,reach,back,(f<.5?2.75:2.95)*k]),aa,staff:[.03,4.4*k],men:[[p-1.6/L,w*.5,peak-1.1,.2,'glasses',1],[p-3/L,-w*.55,peak-1.1,-.8,'glasses']],
    wires:wires(p-l*.45/L,peak+4*k,5*k,2.2*k),lids:[[.2,0,1,.9],[.45,0,1,.9],[.28,0,2,1]],railings:[[.12,.32]],fins:[[.0,.02,-deep*.86,-.8,.1]],planes:[[.06,-deep*.44,.6,L*.036,2.5*k],[.9,2.4*k,b*.26,2.2*k,2.6*k]],screws:[[.045,-deep*.5,b*.37,1.2*k,4]],...more})
}

const i16=boat({L:109.3,B:9.1,deep:5.3,tower:[.565,10.5,1.35,4.6],guns:[[.4,1]],aa:[[.476,6.4,Math.PI,2]]})
const i52=boat({L:108.7,B:9.3,deep:5.1,tower:[.56,10.5,1.35,4.6],guns:[[.4,1],[.655,0]],aa:[[.474,6.4,Math.PI,2]]})
// The hangars of the I-7 lie in the deck behind the tower
const i7=boat({L:109.3,B:9.1,deep:5.3,tower:[.575,11,1.5,4.8],guns:[[.67,0]],more:{hangar:[[.36,.45,.95,3,1],[.36,.45,-.95,3,1]],crane:[.33,1.5,3,6]}})
const i68=boat({L:104.7,B:8.2,deep:4.6,tower:[.565,9.6,1.25,4.4],guns:[[.65,0]],reach:4.6})
const i153=boat({L:100.6,B:7.98,deep:4.8,tower:[.56,9,1.25,4.2],guns:[[.65,0]],reach:4.8})
const i1=boat({L:94.1,B:9.04,deep:5.4,tower:[.555,9.6,1.35,4.4],guns:[[.4,1],[.655,0]]})
const i121=boat({L:85.2,B:7.4,deep:4.4,high:2.6,tower:[.56,8,1.15,3.8],guns:[[.66,0]],more:{lids:[[.2,0,3.2,1.1],[.28,0,1,.9],[.33,0,3.2,1.1]]}})
const ro35=boat({L:79,B:7,deep:4,high:2.4,tower:[.56,7,1.1,3.8],guns:[[.65,0]],reach:3.4})
const ro100=boat({L:59.3,B:6,deep:3.5,high:2,tower:[.565,5.4,1,3.5],aa:[[.655,2.06,0,2]]})
const ro60=boat({L:74,B:7.3,deep:3.8,high:2.3,tower:[.555,6,1.1,3.4],guns:[[.65,0]],reach:3.2})
// Like the I-19, with a larger bridge and a hangar for one seaplane
const i9=sub(at(i19,{L:113.7,B:9.55,deep:5.4,hull:body(4.77,1.4,-5.4,{fore:.38,aft:.42,full:2,bow:[3.2,-2.4],stern:[.3,-1.4]}),aa:[[.475,7.5,Math.PI,2],[.42,3.1,Math.PI,2]]}))
const i13=sub(at(i400,{L:113.7,B:11.7,deep:5.9,top:17.6,hull:body(5.85,1.9,-5.9,{fore:.38,aft:.42,full:2,bow:[4,-3],stern:[.5,-1.8]}),hangar:[[.42,.628,.75,5.5,2.05]],aa:[[.6,7.35,0,3,.8],[.43,7.35,Math.PI,3,0]]}))
// Fast under water: a smooth hull, a narrow tower, light guns that fold away
const fast=({L,B,deep,high,tower:[p,l,w,h],more})=>sub({L,B,deep,top:high+h+4,paint,form:2.2,round:1,hull:body(B/2,high*.55,-deep,{fore:.34,aft:.48,full:2,bow:[high*.75,-deep*.5],stern:[-.4,-deep*.4]}),deckHigh:high,
  casing:[[.02,.1,high*.5],[.08,B*.12,high*.72],[.25,B*.2,high*.92],[.5,B*.23,high],[.75,B*.22,high*1.02],[.9,B*.15,high*1.08],[.98,.25,high*1.1],[.998,.04,high]],sails:[{at:p,low:oval(l,w),h,open:.95}],
  poles:[[l*.45,0,high+h,high+h+3.6,.1,'peri'],[l*.6,0,high+h,high+h+2.6,.14,'snort']],staff:[.05,high+1.6],men:[[p-1/L,w*.4,high+h-1,.2,'glasses',1]],lids:[[.25,0,.9,.8],[.75,0,.9,.8]],fins:[[.0,.03,-deep*.85,-.3,.08]],planes:[[.05,-deep*.5,.3,L*.034,1.6],[.88,-deep*.3,B*.36,1.6,1]],screws:[[.035,-deep*.5,B*.2,B*.14,3]],...more})
const i201=fast({L:79,B:5.8,deep:5.4,high:2.1,tower:[.565,7.5,.95,3.6],more:{aa:[[.66,2.2,0,1],[.42,2.1,Math.PI,1]],slots:[[.15,.88,.5,.4,.3,.14]]}})
const ha201=fast({L:53,B:4,deep:3.4,high:1.5,tower:[.56,5,.75,2.9]})
// The two-man boat of Pearl Harbor: a cylinder with a small tower, the bow open for two torpedoes
const ha19=sub({L:23.9,B:1.85,deep:1.85,top:4.4,flag:.6,paint:[.05,.055,.058],form:2,round:1,hull:body(.925,.32,-1.53,{fore:.2,aft:.42,full:2.2,lean:1.7,bow:[-.25,-.95],stern:[-.45,-.75]}),deckHigh:.32,seams:[.2,.36,.5,.64,.8],sails:[{at:.54,low:oval(2,.42),h:1.35,y:.25}],
  poles:[[.8,0,1.55,3.3,.05,'peri']],staff:[.3,1.9],fins:[[.0,.06,-1.35,.05,.04]],planes:[[.03,-.6,.1,.7,.8]],screws:[[-.012,-.6,0,.4,4]],wires:[[[.53,1.5,0],[.97,.05,0]],[[.49,1.5,0],[.08,-.1,0]]]})

export const boatsBelow={i153,i1,i7,i9,i13,i16,i52,i68,i121,i201,ha201,ha19,ro35,ro60,ro100}
