import * as T from 'three'
import {airshipKit,basket,boxes,cars,cross,fittings,keel,lattice,outrigger,saloon,scoutPlane,spyBasket,vanes} from './airshipParts.js'
import {blackLetter} from './zeppelins/lettering.js'

// The Zeppelins as models in metres. The nose points to +x, starboard is +z, the axis of the hull lies at y 0.
// Lengths, diameters, gondolas, engines and fins follow published measures and photographs. The spacing of the rings,
// the engine cars and the shades of the covering are simplified. Gondolas, engines, fins and fittings are in src/airshipParts.js. The swastikas of the ships after 1933 are left out.
// hull: [length, diameter, nose, tail, sides]: nose and tail are the shares of the length that taper, sides those of the cross-section.
// cars: [kind, share of the length behind the nose, degrees from the keel, length, width, height, gap to the hull]
//   kind: car (open boat with engines), engine (closed, with a propeller behind), bridge (closed, with windows), cabin (against the hull)
// thick: metres a fin measures at its root. guns: platform for gunners on the back. battens: around the mooring cone at the bow
// props: [share behind the nose, degrees from the keel, metres from the hull, radius, blades]
// both: every engine car has a propeller at each end. plain: engines inside the hull, the propellers stand on arms. war: cars like those of the war without its crosses
// round: [place, colours from the rim inwards] of a national sign. low: a second line of letters, lowAt its place, lowSize its height as a share of the diameter
// water: places of the panels that won back water from the exhaust. gores: seams of a hull without a frame. soft: such a hull.  spy, plane: what hangs below
// The frame inside, src/airshipFrame.js: bay: metres between two main rings
// fins: box for the shelves of the early ships, otherwise [begin, end, height, share of the chord that stays at the tip] of a cross of fins
const grey='#d8d3c2',silver='#ccd2d6'
export const airships={
  // Further Zeppelins
  lz2:{hull:[128,11.7,.085,.085,16],colour:'#ddd6c0',keel:1.6,cars:[['car',.27,0,7.5,2,1.5,2.4],['car',.69,0,7.5,2,1.5,2.4]],props:[[.27,62,1.2,1.3,3],[.67,62,1.2,1.3,3]],rudder:1},
  lz5:{hull:[136,13,.085,.1,16],colour:'#ddd6c0',keel:1.8,cars:[['car',.27,0,8.5,2.2,1.6,2.4],['car',.7,0,8.5,2.2,1.6,2.4]],props:[[.27,62,1.3,1.5,3],[.68,62,1.3,1.5,3]],fins:'box',box:[.85,.975,7.5,3]},
  lz6:{hull:[144,13,.085,.1,16],colour:'#ddd6c0',keel:1.8,cars:[['car',.25,0,8.5,2.2,1.6,2.4],['car',.72,0,8.5,2.2,1.6,2.4]],cabin:[.43,.52],props:[[.25,62,1.3,1.5,3],[.69,62,1.3,1.5,2],[.73,62,1.3,1.5,2]],fins:'box',box:[.86,.975,7.5,3]},
  lz13:{hull:[148,14,.085,.11,16],colour:grey,keel:2,cars:[['car',.21,0,8.5,2.3,1.7,2.6],['car',.75,0,8.5,2.3,1.7,2.6]],cabin:[.38,.55],props:[[.71,60,1.4,1.7,4],[.755,60,1.4,1.7,4]],fins:'box',box:[.88,.995,8,4],name:'HANSA',at:.2},
  lz14:{hull:[158,14.9,.09,.12,17],colour:grey,keel:2,cars:[['car',.2,0,9,2.4,1.9,2.5],['car',.75,0,9,2.4,1.9,2.5]],cabin:[.44,.5],props:[[.2,60,1.4,1.8,2],[.71,60,1.4,1.8,4],[.755,60,1.4,1.8,4]],fins:'box',box:[.88,.99,8.5,4],name:'L 1',at:.12},
  lz26:{hull:[161.2,16,.13,.22,17],colour:'#cfc6ad',cars:[['bridge',.15,0,9,2.4,2.3,1.9],['car',.72,0,11,2.5,2.2,1.9]],props:[[.69,60,1.5,1.8,4],[.735,60,1.5,1.8,4]],fins:[.8,.965,7.4,.42],name:'Z XII',at:.12,cross:[.42],guns:1,spy:.33},
  lz36:{hull:[161.4,16,.13,.22,17],colour:'#cfc6ad',cars:[['bridge',.15,0,9,2.4,2.3,1.9],['car',.72,0,11,2.5,2.2,1.9]],props:[[.69,60,1.5,1.8,4],[.735,60,1.5,1.8,4]],fins:[.8,.965,7.4,.42],name:'L 9',at:.12,cross:[.42],guns:1},
  lz59:{hull:[178.5,18.7,.16,.25,19],colour:'#cfc6ad',cars:[['bridge',.13,0,11,2.5,2.4,1.9],['car',.73,0,13,2.6,2.3,1.9]],props:[[.166,0,3.2,2.5,2],[.695,62,1.6,1.9,2],[.767,0,3.2,2.5,2]],fins:[.805,.965,8.4,.42],name:'L 20',at:.12,cross:[.42],guns:1},
  lz76:{hull:[196.5,23.9,.2,.3,13],colour:'#c5bda6',under:'#4b4a45',cars:[['bridge',.13,0,13,2.7,2.6,2],['engine',.48,34,6.5,2.2,2.2,2.4],['engine',.48,-34,6.5,2.2,2.2,2.4],['car',.72,0,13,2.8,2.4,2]],props:[[.168,0,3.4,2.6,2],[.69,58,1.7,2.1,2],[.756,0,3.4,2.6,2]],fins:[.8,.965,10.5,.4],name:'L 33',at:.11,cross:[.42],guns:1},
  lz95:{hull:[196.5,23.9,.2,.3,13],colour:'#b9b19c',under:'#1f2024',cars:[['bridge',.13,0,12,2.5,2.5,2],['engine',.47,33,6,2.1,2.1,2.4],['engine',.47,-33,6,2.1,2.1,2.4],['car',.72,0,8,2.4,2.3,2]],props:[[.166,0,3.4,2.6,2],[.745,0,3.4,2.6,2]],fins:[.8,.965,10.5,.4],name:'L 48',at:.11,cross:[.42]},
  lz100:{hull:[196.5,23.9,.2,.3,13],colour:'#a39d8c',under:'#1b1c20',cars:[['bridge',.13,0,8,2.3,2.4,2],['engine',.185,0,5.6,2,2.1,2.4],['engine',.47,33,5.6,2,2.1,2.4],['engine',.47,-33,5.6,2,2.1,2.4],['engine',.72,0,7,2.3,2.2,2]],fins:[.8,.965,10.5,.4],name:'L 53',at:.11,cross:[.42],pale:1},
  lz114:{hull:[226.5,23.95,.17,.27,13],colour:'#c9c7bd',cars:[['bridge',.11,0,8.5,2.5,2.5,2],['engine',.33,30,6,2.1,2.1,2.4],['engine',.33,-30,6,2.1,2.1,2.4],['engine',.52,30,6,2.1,2.1,2.4],['engine',.52,-30,6,2.1,2.1,2.4],['engine',.72,0,8,2.6,2.3,2]],props:[[.135,0,3.4,2.5,2]],fins:[.82,.97,10.5,.4],name:'DIXMUDE',at:.1,round:[.42,['#b3262e','#f1efe6','#24386b']],war:1},
  lz121:{hull:[130.8,18.7,.28,.47,17],colour:silver,cars:[['cabin',.2,0,24,3,2.7,-.5],['engine',.55,36,6,2,2,2.2],['engine',.55,-36,6,2,2,2.2],['engine',.71,0,7,2.2,2.1,1.6]],fins:[.79,.965,7.8,.42],name:'NORDSTERN',at:.16,thick:1.1},
  // Airships of other builders
  pl6:{hull:[70,15,.4,.6,64],colour:'#d8c48f',cars:[['basket',.44,0,8.6,1.9,1.35,7.4]],fins:[.79,.95,3.4,.6],planes:[90,180,270],name:'STOLLWERCK',at:.27,soft:1,gores:16,thick:.3},
  sl2:{hull:[144,18.2,.3,.48,20],colour:'#d6cba9',cars:[['bridge',.17,0,7,2.2,2.3,1.8],['engine',.43,38,5.6,1.9,2,2.2],['engine',.43,-38,5.6,1.9,2,2.2],['engine',.6,0,8,2.3,2.2,1.9]],fins:[.8,.965,8.2,.42],name:'S.L. II',at:.2,cross:[.45]},
  sl11:{hull:[174,20.1,.28,.42,20],colour:'#cfc6ad',cars:[['bridge',.14,0,8,2.3,2.4,1.9],['engine',.38,36,6,2,2.1,2.3],['engine',.38,-36,6,2,2.1,2.3],['engine',.57,0,6.5,2.1,2.1,2],['engine',.7,0,6.5,2.1,2.1,1.9]],fins:[.81,.965,9,.42],name:'S.L. 11',at:.15,cross:[.44],guns:1},
  r34:{hull:[196,24.1,.2,.3,13],colour:'#cfd1cd',cars:[['bridge',.13,0,15,2.8,2.7,2],['engine',.48,34,6.5,2.2,2.2,2.4],['engine',.48,-34,6.5,2.2,2.2,2.4],['car',.72,0,12,2.7,2.4,2]],props:[[.175,0,3.4,2.6,2],[.758,0,3.6,2.9,2]],fins:[.8,.965,10.5,.4],name:'R 34',at:.12,round:[.4,['#24386b','#f1efe6','#b3262e']],war:1,guns:1},
  r38:{hull:[213,26.1,.22,.34,13],colour:'#cfd4d6',cars:[['bridge',.13,0,9,2.8,2.6,.3],['engine',.31,24,6.5,2.2,2.3,2.4],['engine',.31,-24,6.5,2.2,2.3,2.4],['engine',.49,52,6.5,2.2,2.3,2.4],['engine',.49,-52,6.5,2.2,2.3,2.4],['engine',.67,24,6.5,2.2,2.3,2.4],['engine',.67,-24,6.5,2.2,2.3,2.4]],fins:[.79,.965,11.5,.42],name:'R 38',at:.12,round:[.42,['#24386b','#f1efe6','#b3262e']],war:1},
  r80:{hull:[163,21.3,.3,.48,21],colour:'#d2d5d3',cars:[['bridge',.2,0,14,2.7,2.6,1.7],['engine',.52,34,6,2.1,2.1,2.2],['engine',.52,-34,6,2.1,2.1,2.2]],props:[[.257,0,3.3,2.5,2]],fins:[.79,.965,9.2,.42],name:'R 80',at:.2,round:[.45,['#24386b','#f1efe6','#b3262e']],war:1},
  r100:{hull:[216.1,40.7,.36,.62,16],colour:'#d3d8da',cars:[['bridge',.25,0,10.5,3.1,3,.3],['engine',.5,30,10.5,2.8,2.9,3],['engine',.5,-30,10.5,2.8,2.9,3],['engine',.63,0,10.5,2.8,2.9,2.4]],both:1,fins:[.77,.95,14,.45],name:'R 100',at:.2,low:'G–FAAV',lowAt:.55,decks:[.3,.37],thick:2.6,battens:16,bay:13.5},
  r101:{hull:[236.8,40,.36,.58,30],colour:'#cfd4d6',cars:[['bridge',.28,0,9,3,2.8,.3],['engine',.36,34,9,2.8,2.9,3.2],['engine',.36,-34,9,2.8,2.9,3.2],['engine',.56,34,9,2.8,2.9,3.2],['engine',.56,-34,9,2.8,2.9,3.2],['engine',.69,0,9,2.8,2.9,2.4]],fins:[.78,.955,14,.45],name:'R 101',at:.2,low:'G–FAAW',lowAt:.5,decks:[.4,.47],thick:2.8,battens:20,bay:14},
  shenandoah:{hull:[207.3,24.1,.2,.32,13],colour:'#d0d5d9',cars:[['bridge',.13,0,9,2.6,2.6,2.2],['engine',.36,34,6,2.2,2.2,2.4],['engine',.36,-34,6,2.2,2.2,2.4],['engine',.53,34,6,2.2,2.2,2.4],['engine',.53,-34,6,2.2,2.2,2.4],['engine',.7,0,6.5,2.3,2.3,2]],fins:[.8,.965,10.8,.42],name:'SHENANDOAH',at:.3,low:'U.S. NAVY',lowAt:.45,star:[.17],war:1,battens:12,bay:10},
  akron:{hull:[239.3,40.5,.3,.5,36],colour:'#ccd2d6',cars:[['bridge',.16,0,8.5,3,2.6,.2]],plain:1,props:[[.37,62,3.4,2.45,2],[.46,62,3.4,2.45,2],[.55,62,3.4,2.45,2],[.64,62,3.4,2.45,2]],fins:[.77,.945,15,.5],name:'AKRON',at:.66,low:'U.S. NAVY',lowAt:.36,lowSize:.24,star:[.14],thick:2.6,battens:24,water:[.37,.46,.55,.64],bay:22.5,plane:.31},
  macon:{hull:[239.3,40.5,.3,.5,36],colour:'#d2d7da',cars:[['bridge',.16,0,8.5,3,2.6,.2]],plain:1,props:[[.37,62,3.4,2.45,3],[.46,62,3.4,2.45,3],[.55,62,3.4,2.45,3],[.64,62,3.4,2.45,3]],fins:[.77,.945,15,.5],name:'MACON',at:.66,low:'U.S. NAVY',lowAt:.36,lowSize:.24,star:[.14],thick:2.6,battens:24,water:[.37,.46,.55,.64],bay:22.5,plane:.31},
  norge:{hull:[106,19.5,.3,.6,64],colour:'#d3d6d4',keel:2.1,cars:[['cabin',.2,0,9,2.4,2.5,.9],['engine',.5,34,4.6,1.7,1.8,2.2],['engine',.5,-34,4.6,1.7,1.8,2.2],['engine',.66,0,4.8,1.7,1.8,3.4]],fins:[.8,.95,6.4,.5],name:'NORGE',at:.32,soft:1,gores:20,battens:16},
  italia:{hull:[104,18.5,.3,.6,64],colour:'#d3d6d4',keel:2.1,cars:[['cabin',.2,0,9,2.4,2.5,.9],['engine',.5,34,4.6,1.7,1.8,2.2],['engine',.5,-34,4.6,1.7,1.8,2.2],['engine',.66,0,4.8,1.7,1.8,3.4]],fins:[.8,.95,6.4,.5],name:'ITALIA',at:.32,soft:1,gores:20,battens:16},
  // The first twenty models
  lz1:{hull:[128,11.7,.085,.085,24],colour:'#ddd6c0',keel:3,cars:[['car',.27,0,6.5,1.8,1.3,3.4],['car',.69,0,6.5,1.8,1.3,3.4]],walk:[.27,.69,3.6],props:[[.29,72,.9,.62,4],[.67,72,.9,.62,4]],rudder:1},
  lz3:{hull:[128,11.7,.085,.1,16],colour:'#ddd6c0',keel:1.6,cars:[['car',.27,0,7.5,2,1.5,2.4],['car',.69,0,7.5,2,1.5,2.4]],props:[[.27,62,1.2,1.4,3],[.67,62,1.2,1.4,3]],fins:'box',box:[.86,.97,6.5,3]},
  lz4:{hull:[136,12.95,.085,.1,16],colour:'#ddd6c0',keel:1.8,cars:[['car',.27,0,8.5,2.2,1.6,2.4],['car',.7,0,8.5,2.2,1.6,2.4]],cabin:[.44,.52],props:[[.27,62,1.3,1.5,3],[.68,62,1.3,1.5,3]],fins:'box',box:[.84,.97,7.5,3]},
  lz7:{hull:[148,14,.085,.11,16],colour:grey,keel:2,cars:[['car',.23,0,8.5,2.3,1.7,2.6],['car',.74,0,8.5,2.3,1.7,2.6]],cabin:[.4,.57],props:[[.23,60,1.4,1.7,3],[.71,60,1.4,1.7,4],[.75,60,1.4,1.7,4]],fins:'box',box:[.86,.985,8,4],name:'DEUTSCHLAND',at:.23},
  lz10:{hull:[140,14,.085,.11,16],colour:grey,keel:2,cars:[['car',.22,0,8.5,2.3,1.7,2.6],['car',.75,0,8.5,2.3,1.7,2.6]],cabin:[.38,.56],props:[[.71,60,1.4,1.7,4],[.755,60,1.4,1.7,4]],fins:'box',box:[.88,.995,8,4],name:'SCHWABEN',at:.2},
  lz11:{hull:[148,14,.085,.11,16],colour:grey,keel:2,cars:[['car',.21,0,8.5,2.3,1.7,2.6],['car',.75,0,8.5,2.3,1.7,2.6]],cabin:[.38,.55],props:[[.71,60,1.4,1.7,4],[.755,60,1.4,1.7,4]],fins:'box',box:[.88,.995,8,4],name:'VIKTORIA LUISE',at:.2},
  lz17:{hull:[140,14.8,.09,.12,16],colour:grey,keel:2,cars:[['car',.2,0,8.5,2.3,1.7,2.6],['car',.74,0,8.5,2.3,1.7,2.6]],cabin:[.36,.54],props:[[.7,60,1.4,1.8,4],[.745,60,1.4,1.8,4]],fins:'box',box:[.88,.995,8,4],name:'SACHSEN',at:.17},
  lz18:{hull:[158,16.6,.1,.16,17],colour:grey,cars:[['bridge',.14,0,5,2.2,2.2,1.4],['car',.25,0,8.5,2.4,2,1.8],['car',.71,0,8.5,2.4,2,1.8]],props:[[.24,58,1.4,1.8,4],[.28,58,1.4,1.8,4],[.68,58,1.4,1.8,4],[.72,58,1.4,1.8,4]],fins:'box',box:[.88,.99,9,4],name:'L 2',at:.12,cross:[.45]},
  lz24:{hull:[158,14.8,.09,.13,17],colour:grey,keel:1.9,cars:[['car',.19,0,9,2.4,2,2.4],['car',.74,0,9,2.4,2,2.4]],props:[[.7,60,1.4,1.8,4],[.745,60,1.4,1.8,4]],fins:'box',box:[.88,.99,8.5,4],name:'L 3',at:.11,cross:[.4]},
  lz38:{hull:[163.5,18.7,.17,.27,19],colour:'#cfc6ad',cars:[['bridge',.14,0,11,2.5,2.4,1.9],['car',.72,0,13,2.6,2.3,1.9]],props:[[.18,0,3.2,2.5,2],[.685,62,1.6,1.9,2],[.76,0,3.2,2.5,2]],fins:[.79,.965,8.2,.42],name:'LZ 38',at:.12,cross:[.42],guns:1},
  lz45:{hull:[163.5,18.7,.17,.27,19],colour:'#cfc6ad',cars:[['bridge',.14,0,11,2.5,2.4,1.9],['car',.72,0,13,2.6,2.3,1.9]],props:[[.18,0,3.2,2.5,2],[.685,62,1.6,1.9,2],[.76,0,3.2,2.5,2]],fins:[.79,.965,8.2,.42],name:'L 13',at:.12,cross:[.42],guns:1},
  lz62:{hull:[198,23.9,.2,.3,13],colour:'#c5bda6',under:'#4b4a45',cars:[['bridge',.13,0,13,2.7,2.6,2],['engine',.48,34,6.5,2.2,2.2,2.4],['engine',.48,-34,6.5,2.2,2.2,2.4],['car',.72,0,13,2.8,2.4,2]],props:[[.168,0,3.4,2.6,2],[.69,58,1.7,2.1,2],[.756,0,3.4,2.6,2]],fins:[.8,.965,10.5,.4],name:'L 30',at:.11,cross:[.42],guns:1},
  lz104:{hull:[226.5,23.95,.17,.27,13],colour:'#b9b19c',under:'#24252a',cars:[['bridge',.11,0,12,2.6,2.6,2],['engine',.46,34,6,2.2,2.2,2.4],['engine',.46,-34,6,2.2,2.2,2.4],['car',.74,0,9,2.6,2.3,2]],props:[[.142,0,3.4,2.6,2],[.763,0,3.4,2.6,2]],fins:[.82,.97,10.5,.4],name:'L 59',at:.1,cross:[.4],guns:1},
  lz112:{hull:[211.5,23.95,.18,.29,13],colour:'#8c887c',under:'#191a1e',cars:[['bridge',.12,0,9,2.5,2.5,2],['engine',.34,30,6,2.1,2.1,2.4],['engine',.34,-30,6,2.1,2.1,2.4],['engine',.54,30,6,2.1,2.1,2.4],['engine',.54,-30,6,2.1,2.1,2.4],['engine',.72,0,8,2.6,2.3,2]],props:[[.148,0,3.4,2.5,2]],fins:[.81,.968,10.5,.4],name:'L 70',at:.11,cross:[.44],pale:1},
  lz120:{hull:[120.8,18.7,.3,.5,17],colour:silver,cars:[['cabin',.21,0,24,3,2.7,-.5],['engine',.55,36,6,2,2,2.2],['engine',.55,-36,6,2,2,2.2],['engine',.71,0,7,2.2,2.1,1.6]],fins:[.78,.965,7.8,.42],name:'BODENSEE',at:.16,thick:1.1},
  lz126:{hull:[200,27.6,.27,.45,24],colour:'#d3d8dc',cars:[['cabin',.17,0,24,4.2,3.2,-.6],['engine',.42,38,7.5,2.5,2.6,2.6],['engine',.42,-38,7.5,2.5,2.6,2.6],['engine',.56,38,7.5,2.5,2.6,2.6],['engine',.56,-38,7.5,2.5,2.6,2.6],['engine',.71,0,8,2.6,2.7,2]],fins:[.77,.955,11.5,.45],name:'LOS ANGELES',at:.3,star:[.17],thick:1.7,battens:16},
  lz127:{hull:[236.6,30.5,.24,.42,28],colour:'#d0d5d9',cars:[['cabin',.115,0,30,6,3.8,-.8],['engine',.44,40,8.5,2.6,2.8,3],['engine',.44,-40,8.5,2.6,2.8,3],['engine',.57,40,8.5,2.6,2.8,3],['engine',.57,-40,8.5,2.6,2.8,3],['engine',.72,0,9,2.7,2.9,2.2]],fins:[.79,.957,12.5,.45],name:'GRAF ZEPPELIN',at:.13,low:'D–LZ 127',thick:1.9,battens:20,rooms:7},
  lz129:{hull:[245,41.2,.29,.47,36],colour:'#cdd3d7',cars:[['bridge',.14,0,9,2.9,2.6,.2],['engine',.4,42,8.5,3.1,3.2,3.4],['engine',.4,-42,8.5,3.1,3.2,3.4],['engine',.6,40,8.5,3.1,3.2,3.4],['engine',.6,-40,8.5,3.1,3.2,3.4]],four:1,fins:[.77,.965,15.5,.42],name:'Hindenburg',at:.1,red:1,low:'D–LZ 129',decks:[.27,.355],thick:3,battens:24},
  lz130:{hull:[245,41.2,.29,.47,36],colour:'#cdd3d7',cars:[['bridge',.14,0,9,2.9,2.6,.2],['engine',.4,42,8.5,3.1,3.2,3.4],['engine',.4,-42,8.5,3.1,3.2,3.4],['engine',.6,40,8.5,3.1,3.2,3.4],['engine',.6,-40,8.5,3.1,3.2,3.4]],four:1,pull:1,fins:[.77,.965,15.5,.42],name:'Graf Zeppelin',at:.1,red:1,low:'D–LZ 130',decks:[.27,.355],thick:3,battens:24},
  nt:{hull:[75,14.2,.4,.6,64],colour:'#f1f3f4',cars:[['cabin',.34,0,10.7,2.3,2.3,-.35],['engine',.42,82,2.6,1.1,1.1,1.6],['engine',.42,-82,2.6,1.1,1.1,1.6]],three:1,fins:[.8,.965,5.6,.5],name:'ZEPPELIN NT',at:.3,blue:1,stern:1,thick:.55,battens:12}
}

const rad=Math.PI/180
/** Radius of the hull as a share of the largest one, x from 0 at the nose to 1 at the stern. */
export function girth(spec,x){
  const [,,nose,tail]=spec.hull
  if(x<nose){const u=1-x/nose;return Math.sqrt(Math.max(0,1-u**2.1))}
  if(x>1-tail){const u=(x-1+tail)/tail;return Math.max(.012,tail>.2?1-u**2.05:Math.sqrt(Math.max(0,1-u**2.2)))}
  return 1
}

/** The covering: rings and seams, dark undersides, windows, names and signs. u runs from stern to nose, v from the back down starboard to the keel and up port. */
function skin(spec,fine){
  const W=fine?4096:1024,H=fine?1536:256,canvas=Object.assign(document.createElement('canvas'),{width:W,height:H}),c=canvas.getContext('2d'),[L,D,nose,tail,n]=spec.hull,k=W/4096,deep=H/1024
  let seed=11
  const chance=()=>(seed=seed*16807%2147483647)/2147483647
  c.fillStyle=spec.colour;c.fillRect(0,0,W,H)
  const rings=Math.max(10,Math.round(L/(L>190?10:8)))
  if(n<64)for(let r=0;r<rings;r++)for(let i=0;i<n;i++){const v=chance();c.fillStyle=v>.5?`rgba(255,255,255,${(v-.5)*.1})`:`rgba(40,36,28,${(.5-v)*.09})`;c.fillRect(r*W/rings,i*H/n,W/rings+1,H/n+1)}
  if(spec.gores){
    // Strips of cloth sewn together lengthwise and across
    c.strokeStyle='rgba(60,48,24,.2)';c.lineWidth=2.4*k
    for(let i=0;i<spec.gores;i++){c.beginPath();c.moveTo(0,(i+.5)*H/spec.gores);c.lineTo(W,(i+.5)*H/spec.gores);c.stroke()}
    c.lineWidth=1.4*k;for(let x=3;x<L;x+=3){c.beginPath();c.moveTo(x/L*W,0);c.lineTo(x/L*W,H);c.stroke()}
  }
  if(spec.under){
    const [from,to]=spec.pale?[.17,.23]:[.2,.29],g=c.createLinearGradient(0,0,0,H)
    for(const [at,a] of [[0,0],[from,0],[to,1],[1-to,1],[1-from,0],[1,0]])g.addColorStop(at,spec.under+(a?'ff':'00'))
    c.fillStyle=g;c.fillRect(0,0,W,H)
  }
  if(n<64){
    c.strokeStyle='rgba(30,28,24,.2)';c.lineWidth=2.2*k
    for(let r=1;r<rings;r++){c.beginPath();c.moveTo(r*W/rings,0);c.lineTo(r*W/rings,H);c.stroke()}
    c.strokeStyle='rgba(255,255,255,.12)'
    for(let r=1;r<rings;r++){c.beginPath();c.moveTo(r*W/rings+3*k,0);c.lineTo(r*W/rings+3*k,H);c.stroke()}
    c.strokeStyle='rgba(30,28,24,.16)';c.lineWidth=1.6*k
    for(let i=0;i<n;i++){c.beginPath();c.moveTo(0,i*H/n);c.lineTo(W,i*H/n);c.stroke()}
  }
  if(fine&&n<64){
    // Doped cloth takes on spots and streaks: rain from the back down the sides, soot behind the engines
    for(let i=0;i<260;i++){const v=chance()*W,r=(20+chance()*90)*k,a=chance();c.fillStyle=a>.5?'rgba(255,252,240,.028)':'rgba(60,50,30,.03)';c.beginPath();c.ellipse(v,chance()*H,r*1.6,r*.5,0,0,7);c.fill()}
    for(let i=0;i<340;i++){const from=(.03+chance()*.1)*H,long=(.05+chance()*.16)*H,at=chance()*W;c.fillStyle=`rgba(50,44,32,${.015+chance()*.035})`;for(const y of [from,H-from-long])c.fillRect(at,y,(1+chance()*3)*k,long)}
    for(const [kind,x,deg] of spec.cars)if(kind!=='cabin'&&x>.2){const mid=(1-x)*W,v=(.5-deg/360)*H,g=c.createLinearGradient(mid,0,mid-W*.09,0);g.addColorStop(0,'rgba(30,24,18,0)');g.addColorStop(.12,'rgba(30,24,18,.16)');g.addColorStop(1,'rgba(30,24,18,0)');c.fillStyle=g;for(const [half,a] of [[.022,1],[.012,1]]){c.globalAlpha=a;c.fillRect(mid-W*.09,v-half*H,W*.09,half*2*H)}c.globalAlpha=1}
    // Hatches below the keel walk, laced flaps along the rings
    c.strokeStyle='rgba(24,22,18,.4)';c.lineWidth=2*k
    for(let r=2;r<rings-2;r+=2)c.strokeRect((r+.3)*W/rings,H*.5-7*deep,W/rings*.36,14*deep)
  }
  // One metre along the hull and one around it, in dots
  const mx=W/L,my=H/(Math.PI*D),dark=spec.under&&spec.pale
  /** Draws at a place of both sides, upright for someone who looks at it. at: share behind the nose, high: degrees above the middle of the side. */
  const sides=(at,high,action)=>{for(const port of [0,1]){c.save();c.translate((1-at)*W,(port?.75+high/360:.25-high/360)*H);if(port)c.rotate(Math.PI);c.scale(mx,my);action(port);c.restore()}}
  const text=(words,at,size,high,colour)=>sides(at,high,port=>{c.scale(size,size);c.font='600 10px Arial,Helvetica,sans-serif';c.scale(.1,.1);c.textBaseline='middle';c.textAlign=port?'left':'right';c.fillStyle=colour;c.fillText(words,0,0)})
  const letter=spec.red?'#a3261f':spec.blue?'#174a8c':dark?'#d9d4c4':'#24252a'
  // Panels on both sides in which the exhaust gave back its water, so that the ship did not grow lighter
  for(const at of spec.water||[])sides(at,-6,()=>{for(let i=0;i<5;i++){const y=(i-2.5)*2.7;c.fillStyle='#50585e';c.fillRect(-1.5,y,3,2.4);c.fillStyle='rgba(255,255,255,.16)';for(let j=1;j<6;j++)c.fillRect(-1.5,y+j*.4,3,.07)}})
  if(spec.red){const size=D*.2;sides(spec.at,4,port=>{c.fillStyle=letter;blackLetter(c,spec.name,size,!port)})}
  else if(spec.name)text(spec.name,spec.at,D*(spec.name.length<7?.2:.15),spec.under?dark?4:22:10,letter)
  if(spec.low)text(spec.low,spec.lowAt||.47,D*(spec.lowSize||.15),spec.lowSize?26:-6,'#24252a')
  for(const at of spec.cross||[])sides(at,spec.under?26:4,()=>{const s=D*.15;c.fillStyle='#ece8dc';c.beginPath();c.arc(0,0,s*1.25,0,7);c.fill();c.fillStyle='#1b1b1c';for(let i=0;i<4;i++){c.rotate(Math.PI/2);c.beginPath();c.moveTo(-s*.1,0);c.lineTo(-s*.42,-s);c.quadraticCurveTo(0,-s*.84,s*.42,-s);c.lineTo(s*.1,0);c.fill()}})
  if(spec.round)sides(spec.round[0],8,()=>spec.round[1].forEach((colour,i)=>{c.fillStyle=colour;c.beginPath();c.arc(0,0,D*.14*(1-i/3),0,7);c.fill()}))
  for(const at of spec.star||[])sides(at,8,()=>{const s=D*.13;c.fillStyle='#24386b';c.beginPath();c.arc(0,0,s,0,7);c.fill();c.fillStyle='#fff';c.beginPath();for(let i=0;i<10;i++){const r=i%2?s*.38:s,a=i*Math.PI/5;c.lineTo(r*Math.sin(a),-r*Math.cos(a))}c.fill();c.fillStyle='#b3262e';c.beginPath();c.arc(0,0,s*.3,0,7);c.fill()})
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  return map
}

/** Relief of the covering over one field between two rings and two girders: the cloth sags between them and is laced along the edges. */
function relief(){
  const c=Object.assign(document.createElement('canvas'),{width:256,height:256}),x=c.getContext('2d')
  let seed=5
  const chance=()=>(seed=seed*16807%2147483647)/2147483647
  x.fillStyle='#777';x.fillRect(0,0,256,256)
  for(const [at,wide,light] of [[0,30,.5],[128,18,.24],[256,30,.5]]){const g=x.createLinearGradient(at-wide,0,at+wide,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,`rgba(255,255,255,${light})`);g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(at-wide,0,wide*2,256)}
  for(const at of [0,256]){const g=x.createLinearGradient(0,at-24,0,at+24);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,'rgba(255,255,255,.34)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,at-24,256,48)}
  // Wrinkles run from the corners
  x.lineWidth=3;for(let i=0;i<26;i++){const u=chance()*256,v=chance()*256,a=chance()*.09;x.strokeStyle=i%2?`rgba(255,255,255,${a})`:`rgba(0,0,0,${a})`;x.beginPath();x.moveTo(u,v);x.lineTo(u+(chance()-.5)*150,v+(chance()-.5)*110);x.stroke()}
  x.fillStyle='rgba(0,0,0,.5)';for(let i=0;i<256;i+=8){x.fillRect(9,i,4,3);x.fillRect(243,i,4,3)}
  const map=new T.CanvasTexture(c);map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=8
  return map
}

/**
 * One airship, in full detail or lighter for a phone. Gives {group,props,length,span,belly,box,dispose} for src/planeStage.js:
 * props turn around their x, belly is the height where a stand meets the ship.
 */
export function buildAirship(id,fine=true){
  const spec=airships[id],[L,D,nose,tail,n]=spec.hull,R=D/2,group=new T.Group(),props=[],owned=[],own=o=>{owned.push(o);return o}
  const dim=spec.under?'#c4c4c4':'#b2b2b2',shade=(c,f=1)=>'#'+new T.Color(c).multiply(new T.Color(dim)).multiplyScalar(f).getHexString(),metal=n<64&&L>190&&!spec.under,cover=own(new T.MeshStandardMaterial({map:own(skin(spec,fine)),color:dim,roughness:metal?.5:.78,metalness:metal?.18:0}))
  if(fine&&n<64){cover.bumpMap=own(relief());cover.bumpMap.repeat.set(Math.max(10,Math.round(L/(L>190?10:8))),n);cover.bumpScale=1.6}
  // Half the breadth of the hull at x metres behind the nose, and a place on its flat sides
  const breadth=x=>girth(spec,Math.min(1,Math.max(0,x/L)))*R,rim=(x,deg,off=0)=>{const q=Math.PI-deg*rad,part=2*Math.PI/n,a=((q%part)+part)%part-part/2,r=breadth(x)*Math.cos(part/2)/Math.cos(a)+off;return [x,Math.cos(q)*r,Math.sin(q)*r]}
  const body=spec.under||spec.colour,fin=spec.pale?'#5a5954':spec.colour,k=airshipKit({L,group,props,own,fine,rim,more:{cover:[shade(body),0],fin:[shade(fin),0],seam:[shade(fin,.76),0],car:[spec.under?'#77746a':'#a9a69a',0]}})
  let hull
  // The hull: flat between the lengthwise girders, smooth along them
  {
    const steps=fine?96:48,at=[],normal=[],uv=[],index=[],xs=Array.from({length:steps+1},(_,i)=>{const t=i/steps;return .5-.5*Math.cos(Math.PI*t)})
    const wide=x=>girth(spec,x)*R
    for(let i=0;i<n;i++){
      const a=[i/n,(i+1)/n].map(v=>v*2*Math.PI),mid=(a[0]+a[1])/2,round=n>=64
      for(let s=0;s<=steps;s++){
        const x=xs[s],r=wide(x),e=.002,slope=(wide(Math.min(1,x+e))-wide(Math.max(0,x-e)))/(L*(Math.min(1,x+e)-Math.max(0,x-e)))
        for(const q of a){
          const w=round?q:mid,m=new T.Vector3(slope,Math.cos(w),Math.sin(w)).normalize()
          at.push(L/2-x*L,Math.cos(q)*r,Math.sin(q)*r);normal.push(m.x,m.y,m.z);uv.push(1-x,1-q/2/Math.PI)
        }
        if(s<steps){const k=(i*(steps+1)+s)*2;index.push(k,k+2,k+1,k+1,k+2,k+3)}
      }
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('normal',new T.Float32BufferAttribute(normal,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index)
    hull=new T.Mesh(own(g),cover);hull.castShadow=hull.receiveShadow=true;group.add(hull)
  }
  if(spec.walk)lattice(k,{from:spec.walk[0]*L,to:spec.walk[1]*L,y:-R-spec.walk[2]})
  else if(spec.keel)keel(k,{from:.12*L,to:.88*L,deep:spec.keel})
  if(spec.cabin)saloon(k,{x:(spec.cabin[0]+spec.cabin[1])/2*L,l:(spec.cabin[1]-spec.cabin[0])*L})
  // Cars, each with the propellers that its engines drive
  const war=!!spec.war||Array.isArray(spec.fins)&&!spec.battens&&!!spec.cross,beside=(spec.props||[]).filter(p=>p[1]),below=(spec.props||[]).filter(p=>!p[1])
  let bow
  for(const [i,[kind,x,deg,l,w,h,gap]] of spec.cars.entries()){
    const place={x:x*L,deg,l,w,h,gap}
    if(kind==='basket')basket(k,place)
    else if(kind==='engine')cars.pod(k,{...place,both:spec.both,prop:spec.stern?1.3:Math.min(3.2,R*.19+.2),blades:spec.four?4:spec.stern?3:2,pull:spec.pull||spec.stern,big:!!spec.thick&&!spec.stern,small:spec.stern})
    else if(kind==='cabin'||kind==='bridge'&&(spec.battens&&!spec.war||gap<1))bow=[cars.cabin(k,{...place,bridge:kind==='bridge',modern:spec.stern,rooms:spec.stern||kind==='bridge'?0:spec.rooms||5}),place]
    else if(kind==='bridge'||war)cars.warCar(k,{...place,bridge:kind==='bridge',pusher:below.some(p=>Math.abs(p[0]-x)<.06),guns:spec.guns})
    else cars.boat(k,{...place,front:i===0||spec.cars[i-1][0]==='bridge',cylinders:L<137?4:6,motors:Math.max(1,beside.filter(p=>Math.abs(p[0]-x)<.06).length)})
  }
  for(const [x,deg,off,r,blades] of beside){
    if(spec.plain){outrigger(k,{x:x*L,deg,off,r,blades,wood:blades===2,strong:true});continue}
    const [,cx,,l,,h,gap]=spec.cars.toSorted((a,b)=>Math.abs(a[1]-x)-Math.abs(b[1]-x))[0]
    outrigger(k,{x:x*L,deg,off,r,blades,wood:blades===2,from:[Math.min(cx*L+l*.3,Math.max(cx*L-l*.3,x*L+.2)),-breadth(cx*L)-gap-h*.35,.45]})
  }
  for(const [x,,off,r,blades] of below)k.pair(x*L,-breadth(x*L)-off,r,blades)
  if(spec.fins==='box'){const [a,b,wide,many]=spec.box;boxes(k,{from:a*L,to:b*L,wide,many,R})}
  else if(spec.fins){
    const [a,b,high,tip]=spec.fins
    cross(k,{front:a*L,back:b*L,high,tip,angles:spec.planes||(spec.three?[0,125,-125]:[0,90,180,270]),thick:spec.thick||.55,wires:!spec.thick,tabs:!!spec.battens})
    if(spec.stern)k.pair(L+.5,0,1.1,3)
  }
  // The first ship had only small rudders, two at the bow and two at the stern.
  if(spec.rudder)vanes(k,[.045*L,.955*L])
  if(spec.spy)spyBasket(k,spec.spy*L)
  if(spec.plane)scoutPlane(k,spec.plane*L)
  const wheels=[]
  if(bow&&spec.battens&&!spec.soft&&!spec.war){const [{low},c]=bow;wheels.push([c.x+(spec.stern?-c.l*.1:0),low-(spec.stern?.75:1),0,spec.stern?.42:.62]);if(spec.four){const x=(spec.fins[0]+spec.fins[1])/2*L;wheels.push([x,-breadth(x)-spec.fins[2]-.5,0,.62])}}
  fittings(k,{R,L,D,guns:spec.guns,tail:L>190,spindle:!!spec.battens,battens:spec.battens,vents:L>115&&n<64&&Array.isArray(spec.fins),lamps:!!spec.thick,decks:spec.decks,wheels})
  k.finish()
  const box=new T.Box3().setFromObject(group),span=box.max.z-box.min.z
  // What lies below the covering is only built when somebody asks for it.
  let within=null
  const inside={async show(on){
    if(on&&!within){const {frameOf}=await import('./airshipFrame.js');inside.fit(frameOf)}
    inside.open(on)
  },
  /** Builds the frame. The Apple TV app brings frameOf of airshipFrame.js itself, because it cannot wait for a file. */
  fit(frameOf){within??=frameOf(spec,{rim,fine,own});group.add(within)},open(on){
    if(within)within.visible=on
    hull.castShadow=!on;hull.userData.through=on;Object.assign(cover,{transparent:on,opacity:on?.13:1,depthWrite:!on,needsUpdate:true})
  }}
  return {group,props,inside,length:L,span,belly:-R*girth(spec,.5)-(spec.keel&&!spec.walk?spec.keel:0),box,dispose(){for(const o of owned)o.dispose()}}
}
