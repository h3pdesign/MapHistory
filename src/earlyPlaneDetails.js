import * as T from 'three'
import {airscrew,block,door,gaps,hoop,inline,lamps,lathe,pipe,plate,radiator,seam,sides,star,stay,windscreen} from './earlyPlaneParts.js'

// What only one of the early aircraft has: its engine, controls, tanks and fittings. The outlines are in src/earlyPlaneForms.js, the shared parts in
// src/earlyPlaneParts.js. k holds the tools of src/earlyPlaneModel.js. x counts from the nose, y up, z to starboard, in metres.
// Engines and fittings follow what is known of each type and are simplified; places and sizes were set by eye.
const lerp=(a,b,u)=>a+(b-a)*u
const both=run=>sides(1,run)
/** A round tank with straps and a cap, lying along the flight. */
const tank=(k,[x,y,z],r,l,name='brass')=>{lathe(k,[x,y,z],[[0,.001],[.02,r*.7],[.05,r],[l-.05,r],[l-.02,r*.7],[l,.001]],name,24);for(const u of [.25,.75])lathe(k,[x,y,z],[[l*u-.02,r+.004],[l*u+.02,r+.004]],'steel',24);k.bar([x+l*.5,y+r,z],[x+l*.5,y+r+.05,z],.03,name,12)}
/** Louvres on both sides of a hood. */
const louvres=(k,x,y,n,step,h,of=0)=>{for(let i=0;i<n;i++)both(s=>{const X=x+i*step,a=k.flank(of,X,y-h/2)+.004,b=k.flank(of,X,y+h/2)+.004;plate(k,[[X,y-h/2,s*a],[X,y+h/2,s*b],[X+step*.5,y+h/2,s*(b+.02)],[X+step*.5,y-h/2,s*(a+.02)]],.004,'dark')})}
const skid=(k,x,y,l=.6)=>pipe(k,[[x,y,0],[x+l*.5,y-l*.42,0],[x+l,y-l*.62,0],[x+l*1.15,y-l*.6,0]],.018,'wood',5,7)

export const earlyPlaneDetails={
  lilienthal(k){
    // Willow ribs that spread like the fingers of a hand below the cloth, from the pocket at the frame
    for(const [z1,u1] of [[1.35,.03],[2.35,.03],[3.12,.25],[3.02,.96],[2.53,.985],[2.07,.985],[1.61,.985],[1.15,.985],[.69,.985]])both(s=>{
      const from=[1.62,.42],row=k.onWing(0,z1,u1),line=[]
      for(let i=0;i<=8;i++){const u=i/8,z=lerp(from[1],z1,u),x=lerp(from[0],row[0],u),front=k.onWing(0,z,0)[0],back=k.onWing(0,z,1)[0];line.push(k.onWing(0,z,Math.max(.01,Math.min(.99,(x-front)/(back-front))),false,.012,s))}
      pipe(k,line,.0135,'wicker',3,6)
    })
    // The hoop in which he hangs, its padding, and the bow of willow that breaks a fall
    pipe(k,Array.from({length:15},(_,i)=>{const q=i/14*2*Math.PI;return [1.78+Math.cos(q)*.36,.03,Math.sin(q)*.34]}),.02,'wood',3,8);both(s=>{pipe(k,[[1.5,.05,s*.3],[1.78,.07,s*.345],[2.05,.05,s*.3]],.045,'leather',5,9);k.bar([1.55,.05,s*.3],[1.42,.12,s*.17],.02,'wood',8)})
    pipe(k,[[1.5,.02,.3],[.9,-.32,.26],[.55,-.55,.1],[.52,-.57,-.1],[.9,-.32,-.26],[1.5,.02,-.3]],.013,'wicker',6,7)
    k.bar([1.7,1.15,-.28],[1.7,1.15,.28],.016,'wood',8);both(s=>{for(const [x,z] of [[4.2,.5],[4.9,.5]])stay(k,[1.7,1.15,s*.28],[x,.24,s*z]);k.bar([4.05,.235,0],[5.05,.235,s*.55],.011,'wicker',6);k.bar([3.75,.25,0],[4.75,.9,s*.004],.011,'wicker',6)})
  },
  wright(k){
    // Four cylinders lying on their side to the right of the pilot, flywheel, chains in tubes and the two airscrews that turn against each other
    inline(k,{x:2.72,y:-.67,z:0,n:4,pitch:.15,r:.062,h:.26,l:.72,base:.11,rolls:[Math.PI/2],jacket:'alloy',pipes:false,feed:null});k.bar([3.4,-.67,0],[3.98,-.67,0],.02,'steel',10)
    lathe(k,[3.5,-.67,0],[[0,.05],[0,.2],[.05,.2],[.05,.05]],'dark',32);for(const x of [2.78,3.36])k.bar([x,-.9,-.13],[x,-.9,.4],.022,'wood',8)
    for(const [s,x] of [[1,3.86],[-1,3.94]]){
      lathe(k,[x-.012,-.67,0],[[0,.02],[0,.055],[.024,.055],[.024,.02]],'steel',18);lathe(k,[x-.012,-.05,s*1.55],[[0,.02],[0,.16],[.024,.16],[.024,.02]],'steel',28)
      const cross=s<0?-1:1;for(const e of [1,-1])k.bar([x,-.67+e*.052,0],[x,-.05+cross*e*.155,s*1.55],.011,'steel',7)
      k.bar([3.72,-.05,s*1.55],[4.44,-.05,s*1.55],.024,'steel',10);for(const y of [-.9,.86])for(const w of [.18,-.18])k.bar([4.02,y,s*(1.55+w)],[4.02,-.05,s*1.55],.014,'steel',8)
      airscrew(k,{x:4.42,y:-.05,z:s*1.55,r:1.3,hub:.07,way:s,wide:1.12,tips:false})
    }
    // The tall radiator at the middle strut, the tank under the upper wing, the cradle for the hips and the lever of the elevator
    for(let i=0;i<9;i++)k.bar([2.32,-.72,.13+i*.017],[2.32,.72,.13+i*.017],.0075,'copper',6);for(let i=0;i<34;i++)block(k,[2.32,-.7+i*.0425,.198],[.05,.004,.16],'copper')
    k.add(new T.CylinderGeometry(.075,.075,.42,18).translate(...k.at([2.42,.62,-.2]).toArray()),'steel');pipe(k,[[2.42,.42,-.2],[2.5,.1,-.1],[2.7,-.4,.05],[2.8,-.55,.08]],.007,'copper',6,6);pipe(k,[[2.32,.72,.2],[2.6,.5,.22],[2.9,-.3,.24],[3,-.5,.26]],.013,'rubber',6,7)
    block(k,[3.02,-.86,-.42],[.24,.05,.44],'wood');both(s=>k.bar([3.02,-.86,-.42+s*.2],[3.02,-.74,-.42+s*.21],.018,'wood',8));k.bar([2.3,-.88,-.62],[2.12,-.6,-.62],.013,'wood',8)
    both(s=>{stay(k,[2.12,-.62,-.62],[.42,-.5,s*.2]);pipe(k,[[2.3,-.95,s*.66],[1.1,-.5,s*.62],[.45,-.12,s*.58]],.018,'wood',6,7);stay(k,[2.35,-1,s*.62],[.45,.28,s*.55]);k.bar([.42,-.5,s*1.72],[.42,.28,s*1.72],.012,'wood',7);stay(k,[4.18,-.92,s*5.5],[4.18,.9,s*2.75]);for(const x of [2.35,3,3.7])k.bar([x,-1,s*.65],[x,-1.32,s*.65],.016,'wood',7)})
    k.bar([.42,-.11,-1.8],[.42,-.11,1.8],.015,'wood',8);both(s=>stay(k,[5.78,0,s*.24],[4.1,.6,s*2.6]))
  },
  bis14(k){
    // Eight cylinders in a V at the very end, in jackets of copper, with the two paddles of aluminium
    inline(k,{x:9.32,y:.06,n:4,pitch:.17,r:.062,h:.24,l:.8,base:.12,rolls:[Math.PI/4,-Math.PI/4],jacket:'copper',pipes:false,d:-1});k.bar([9.2,.06,0],[9.6,.06,0],.03,'steel',12)
    both(s=>{plate(k,[[9.58,.06,-.05],[9.52,.06+s*.62,-.05],[9.5,.06+s*1.22,-.02],[9.62,.06+s*1.22,.14],[9.62,.06+s*.62,.09],[9.6,.06,.05]],.001,'steel')})
    airscrew(k,{x:9.58,y:.06,r:1.25,wood:false,hub:.06,wide:1.5})
    // The basket of wicker in which he stood, wheel for the front cell, tank and radiator
    for(let i=0;i<11;i++)k.add(new T.TorusGeometry(1,.028,6,28).rotateX(Math.PI/2).scale(.4,.6,.3).translate(...k.at([7.18,.42+i*.052,0]).toArray()),'wicker');for(let i=0;i<22;i++){const q=i/22*2*Math.PI;k.bar([7.18+Math.cos(q)*.4,.4,Math.sin(q)*.3],[7.18+Math.cos(q)*.4,.96,Math.sin(q)*.3],.011,'wicker',5)}
    k.add(new T.CylinderGeometry(1,1,.02,28).scale(.4,1,.3).translate(...k.at([7.18,.4,0]).toArray()),'floor');hoop(k,[6.76,1.02,0],.14,.012,'wood');k.bar([6.76,.5,0],[6.76,1.02,0],.014,'steel',8)
    tank(k,[7.7,1.06,0],.13,.55,'copper');for(let i=0;i<14;i++)block(k,[8.4+i*.03,.72,0],[.006,.26,.42],'copper');k.bar([8.3,.6,.18],[8.95,.3,.18],.014,'copper',7)
    both(s=>{for(const x of [6.7,8.1])for(const e of [.03,-.03])k.bar([x+e,-.5,s*.36],[7.4,-1.42,s*.35],.009,'steel',5);hoop(k,[7.4,-1.42,s*.35],.08,.012,'rubber','z',16);stay(k,[6.4,.5,s*.4],[1.7,.42,s*.24]);stay(k,[6.4,-.3,s*.4],[1.7,-.02,s*.24])})
    k.bar([7.4,-1.42,-.42],[7.4,-1.42,.42],.022,'steel',10);for(const y of [-.42,.82])for(let i=0;i<5;i++)k.bar([.05,y,-1.29+i*.645],[1.72,y,-1.29+i*.645],.012,'wood',6)
  },
  voisin(k){
    inline(k,{x:5.28,y:-.32,n:4,pitch:.17,r:.065,h:.25,l:.82,base:.12,rolls:[Math.PI/4,-Math.PI/4],jacket:'copper',d:-1,pipes:false});for(const z of [-.2,.2])k.bar([3.6,-.42,z],[5.3,-.42,z],.028,'wood',8)
    airscrew(k,{x:5.44,y:-.32,r:1.15,wood:false,hub:.07,wide:1.35});both(s=>radiator(k,{x:4.1,y:-.28,z:s*.62,w:.06,h:.7,deep:.55,name:'copper'}));tank(k,[4.15,.42,0],.14,.6);k.bar([4.45,.55,0],[4.45,.74,0],.012,'steel',6)
    // Wheel on its column, which turns the rudder and lifts the plane in front
    k.bar([1.75,-.42,0],[3.1,-.02,0],.016,'steel',9);const g=new T.TorusGeometry(.17,.013,7,28).rotateY(Math.PI/2).rotateZ(-.29);k.add(g.translate(...k.at([3.12,0,0]).toArray()),'wood');for(let i=0;i<3;i++){const q=i*Math.PI/3;k.bar([3.12,Math.sin(q)*.165,Math.cos(q)*.165],[3.12,-Math.sin(q)*.165,-Math.cos(q)*.165],.007,'steel',6)}
    both(s=>{k.bar([.93,-.4,.0],[.93,-.4,s*2],.018,'steel',8);for(const x of [3.4,4.9])k.bar([x,-.78,s*.7],[x,.74,s*.7],.026,'wood',8);pipe(k,[[2.3,-.72,s*.36],[2.55,-1.1,s*.6],[3.1,-1.55,s*.72]],.02,'steel',6,8);k.bar([3.1,-1.6,s*.6],[3.1,-1.6,-s*.02],.018,'steel',8)
      // Springs of the carriage and the struts of the small wheels behind
      for(let i=0;i<9;i++)hoop(k,[2.95-i*.012,-1.3+i*.05,s*.67],.036,.006,'steel','y',12);k.bar([8.9,-1.05,s*.5],[8.9,-.72,s*.5],.02,'steel',8);k.bar([8.9,-1.05,s*.5],[9.4,-.72,s*.5],.014,'steel',7);for(const x of [8.7,10.2])k.bar([x,-.7,s*1.32],[x,.7,s*1.32],.017,'wood',7)})
    k.letters({text:'HENRI FARMAN Nº 1',x:9.46,y:0,h:.3,fin:1.36});k.bar([9.56,-.6,0],[9.56,.6,0],.016,'steel',8)
  },
  bleriot(k){
    // Three cylinders of the Anzani in a fan, without exhausts, and the walnut airscrew of Chauvière
    star(k,{x:.12,y:.06,r:.44,fan:[-60,0,60],fins:11,out:false});airscrew(k,{x:.1,y:.06,r:1.04,hub:.07,tips:false,wide:1.15})
    lathe(k,[.42,.06,0],[[0,.13],[.02,.135],[.05,.135],[.06,.1]],'steel',28);for(const y of [.34,-.34])k.bar([.55,y,-.38],[.55,y,.38],.02,'wood',8)
    both(s=>{
      // Wheels that swing like castors on steel tubes, with cords of rubber as springs
      for(const y of [-.92,-.22])k.bar([.75,y,s*.72],[1.05,-1.12,s*.8],.013,'steel',8);for(const y of [-.92,-.22])k.bar([.75,y,s*.72],[1.05,-1.12,s*.64],.013,'steel',8);k.bar([.75,-1.02,s*.72],[.75,.32,s*.72],.028,'steel',12);hoop(k,[.75,-.22,s*.72],.036,.012,'brass','y',14);hoop(k,[.75,-.92,s*.72],.036,.012,'brass','y',14);for(const w of [-.03,.03])k.bar([.72,-.9,s*.72+w],[.72,-1.03,s*.72+w],.012,'rubber',6)
      for(const y of [.3,-.42])k.bar([.72,y,s*.36],[.55,y*.8,s*.36],.018,'steel',8);stay(k,[.72,.3,s*.74],[.72,-.42,s*.36]);stay(k,[.72,-.42,s*.74],[.72,.3,s*.36]);k.bar([1.2,-.34,s*.33],[1.8,-1,0],.016,'steel',8);k.bar([2.4,-.33,s*.3],[1.8,-1,0],.016,'steel',8)
      // Elevators at the ends of the tail plane, wires to them and to the warping post
      k.bar([6.1,-.29,s*1.02],[6.1,-.29,s*1.48],.012,'dark',5);stay(k,[2.9,-.2,s*.22],[6.05,-.2,s*.35]);stay(k,[2.9,.05,s*.25],[7.25,.14,s*.1]);k.bar([5.72,-.3,s*.98],[6.62,-.29,s*.98],.007,'dark',4);stay(k,[6.2,.12,s*.12],[6.3,-.28,s*.9])
    })
    // Bell at the foot of the stick, tank for oil and petrol, tail wheel on its fork
    k.add(new T.SphereGeometry(.1,18,8,0,2*Math.PI,0,Math.PI/2).translate(...k.at([2.42,-.25,0]).toArray()),'steel');hoop(k,[2.42,.13,0],.085,.012,'wood','y');k.bar([2.42,-.2,0],[2.42,.13,0],.012,'steel',8)
    k.bar([2.35,.56,0],[2.35,.61,0],.035,'brass',12);both(s=>{k.bar([5.4,-.62,s*.05],[5.55,-.22,s*.05],.01,'steel',7);k.bar([5.55,-.22,s*.05],[5.7,.1,s*.1],.012,'steel',7)});k.bar([7.3,-.42,0],[7.3,.56,0],.014,'steel',8)
    pipe(k,[[.5,.18,.2],[1,.3,.3],[2,.4,.12]],.008,'copper',5,6)
  },
  taube(k){
    // Six standing cylinders of the Mercedes out of the hood, radiators at the sides, bamboo at the wing tips
    inline(k,{x:.5,y:.26,n:6,pitch:.165,r:.058,h:.24,l:1.18,base:.13,out:null,cap:'steel'});pipe(k,[[.62,.5,.14],[1.2,.5,.15],[1.66,.44,.19],[1.9,.2,.44],[2.5,-.1,.56]],.042,'rust',7,10);for(let i=0;i<6;i++)k.bar([.68+i*.165,.52,.05],[.7+i*.165,.5,.15],.03,'rust',8)
    airscrew(k,{x:.12,y:.1,r:1.38,hub:.1});lathe(k,[.2,.1,0],[[0,.08],[.04,.2],[.12,.27]],'metal',24);both(s=>radiator(k,{x:1.55,y:.12,z:s*.6,w:.12,h:.5,deep:.46,name:'steel'}));louvres(k,.85,-.05,6,.11,.3)
    for(const z of [4.7,5.05,5.4,5.75,6.05,6.35,6.6])both(s=>pipe(k,[.35,.6,.8,.99].map(u=>k.onWing(0,z,u,true,.008,s)),.011,'wicker',4,5))
    for(const [n,rows] of [[1,[.25,.5,.75,1,1.25]]])for(const z of rows)both(s=>pipe(k,[.4,.7,.97].map(u=>k.onWing(n,z,u,true,.006,s)),.008,'wicker',3,5))
    both(s=>{for(const x of [2,3.1])k.bar([x,-.35,s*.35],[2.3,-1.35,0],.022,'steel',8);for(const w of [-.03,.03])for(let i=0;i<3;i++)hoop(k,[2.3,-1.35,s*(.86+i*.02)],.05,.011,'rubber','z',12);stay(k,[2,-.35,s*.35],[2.3,-1.35,-s*.9]);for(const x of [2.5])for(const [a,b] of [[2,3.7],[3.7,5.5]]){stay(k,[x,-.85,s*a],[x,.38,s*b]);stay(k,[x,-.85,s*b],[x,.3,s*a])};pipe(k,[[2.5,-.85,s*5.5],[2.55,-1.05,s*5.55],[2.75,-1.1,s*5.6]],.018,'wicker',4,6);stay(k,[4.4,.35,s*.3],[8.9,.55,s*.03])})
    skid(k,8.6,-.02,.7);tank(k,[2.05,.62,0],.1,.5);k.bar([2.3,-1.35,-1.1],[2.3,-1.35,1.1],.028,'steel',10)
  },
  triad(k){
    inline(k,{x:4.4,y:.02,n:4,pitch:.17,r:.062,h:.26,l:.84,base:.13,rolls:[Math.PI/4,-Math.PI/4],d:-1,jacket:'steel',pipes:false});airscrew(k,{x:4.6,y:.02,r:1.2,hub:.08})
    for(const z of [-.2,.2])k.bar([3.5,-.12,z],[4.55,-.12,z],.028,'wood',8);radiator(k,{x:3.42,y:.2,w:.5,h:.78,deep:.1});tank(k,[3.55,.78,0],.12,.62);pipe(k,[[3.44,.6,.12],[3.7,.5,.1],[3.9,.32,.05]],.02,'rubber',5,8)
    // Wheel for elevator and rudder, and the yoke at the shoulders that moves the ailerons
    const [[px,py]]=k.form.people;k.bar([px-1.15,py-.42,0],[px-.5,py+.3,0],.018,'wood',9);hoop(k,[px-.5,py+.3,0],.19,.014,'wood');for(let i=0;i<2;i++)k.bar([px-.5,py+.3+(i?.185:0),i?0:.185],[px-.5,py+.3-(i?.185:0),i?0:-.185],.008,'steel',6)
    both(s=>{pipe(k,[[px+.12,py+.05,s*.26],[px+.1,py+.42,s*.27],[px+.02,py+.6,s*.24]],.013,'steel',5,7);k.bar([px-.7,py-.42,s*.2],[px+.15,py-.08,s*.24],.018,'wood',8)});block(k,[px+.02,py-.12,0],[.36,.05,.42],'leather')
    // Two seats on the wing, wheels beside the float that swing up on the water, braces and cleats
    both(s=>{const w=[3.1,-1.86,s*.46];hoop(k,w,.2,.03,'rubber','z',24);k.bar([w[0],w[1],w[2]-s*.05],[w[0],w[1],w[2]+s*.05],.03,'steel',10);for(let i=0;i<10;i++){const q=i/10*2*Math.PI;k.bar(w,[w[0]+Math.cos(q)*.18,w[1]+Math.sin(q)*.18,w[2]],.004,'steel',4)}k.bar(w,[3.3,-1.42,s*.36],.018,'steel',8);for(const x of [2.1,3.4,4.6])stay(k,[x,-1.42,s*.3],[x+.2,-.95,-s*.3])})
    for(const x of [1.5,5.6]){hoop(k,[x,-1.36,0],.04,.009,'brass')}for(let i=0;i<9;i++)both(s=>k.bar([1.9+i*.42,-1.42,s*.336],[1.9+i*.42,-1.74,s*.336],.006,'brass',4))
  },
  benoist(k){
    // The Roberts of six cylinders low in the boat; a chain drives the airscrew between the wings
    inline(k,{x:3.15,y:.27,n:6,pitch:.16,r:.06,h:.25,l:1.16,base:.11,jacket:'alloy',cap:'steel'});airscrew(k,{x:4.78,y:1.12,r:1.12,hub:.07});k.bar([4.3,1.12,0],[4.75,1.12,0],.024,'steel',10)
    for(const [y,r] of [[.27,.07],[1.12,.16]])lathe(k,[4.4,y,0],[[0,.02],[0,r],[.03,r],[.03,.02]],'steel',26);both(s=>k.bar([4.415,.27,s*.066],[4.415,1.12,s*.155],.011,'steel',6));k.bar([4.32,.27,0],[4.42,.27,0],.025,'steel',9)
    radiator(k,{x:2.96,y:.62,w:.42,h:.5,deep:.09});tank(k,[3.2,1.62,0],.13,.7);pipe(k,[[2.98,.88,.1],[3.2,.75,.09],[3.35,.62,.07]],.018,'rubber',4,8)
    hoop(k,[1.98,.55,.24],.16,.013,'wood');k.bar([1.75,.1,.24],[1.98,.55,.24],.015,'steel',8);block(k,[2.62,-.1,0],[.4,.06,.86],'leather')
    // Rubbing strakes, keel, nails, cleat and line
    both(s=>{k.bar([.9,.2,s*.49],[4.9,.27,s*.36],.018,'wood',7);for(let i=0;i<20;i++){const x=.9+i*.21;k.ball([x,.05,s*k.flank(0,x,.05)],.009,'brass',[1,1,1],5)}stay(k,[3.05,-.02,s*5.9],[3.05,.32,s*4.8]);k.bar([3.3,-.02,s*5.9],[3.3,.32,s*5.9],.02,'wood',7);k.bar([3.9,-.02,s*5.9],[3.9,.32,s*5.9],.02,'wood',7)});hoop(k,[.4,.24,0],.05,.01,'brass')
  },
  muromets(k){
    // Four Argus standing free between the wings, each with its radiators, on beams of wood
    for(const z of [2.4,4.6]){
      inline(k,{x:4.25,y:-.18,z,n:4,pitch:.22,r:.08,h:.36,l:1.1,base:.15});both(s=>{for(const w of [-.24,.24])k.bar([4,-.32,s*z+w],[7.2,-.3,s*z+w],.045,'wood',8);for(const w of [-.24,.24])for(const x of [4.6,6.4]){k.bar([x,-.32,s*z+w],[x+.5,-.95,s*z+w],.03,'wood',7);k.bar([x,-.32,s*z+w],[x+.6,1.88,s*z+w],.026,'steel',7)}})
      sides(z,s=>{airscrew(k,{x:4,y:-.18,z:s*z,r:1.3});tank(k,[5.8,1.3,s*z],.2,.9)});for(const w of [-.36,.36])both(s=>radiator(k,{x:5.8,y:.18,z:s*z+w*s,w:.1,h:.9,deep:.4}))
    }
    // The balcony in front of the cabin, the rail on its roof, the glazing of the nose
    both(s=>{for(const x of [1.75,2.1,2.5])k.bar([x,-.6,s*.55],[x,.15,s*.55],.018,'wood',7);k.bar([1.7,.15,s*.55],[2.62,.15,s*.55],.02,'wood',7);k.bar([1.7,-.22,s*.55],[2.62,-.22,s*.55],.014,'wood',7);for(let i=0;i<8;i++)k.bar([9.2+i*.6,1,s*.55],[9.2+i*.6,1.62,s*.55],.015,'steel',6);k.bar([9.2,1.62,s*.55],[13.4,1.62,s*.55],.018,'steel',7)
      for(const [z,x] of [[2.4,0],[4.6,0]])for(const e of [-.4,.4])k.bar([5.5,-1,s*z],[5.6,-1.95,s*(1.9+e*.4)],.03,'steel',7);for(const y of [-1.75])for(let i=0;i<6;i++)hoop(k,[5.6,-2.13,s*(1.72+i*.07)],.1,.02,'rubber','z',14);k.bar([5.6,-2.15,s*1.5],[5.6,-2.15,s*2.3],.05,'steel',10);pipe(k,[[16.8,.2,0],[17.1,-.5,0],[17.6,-.62,0]],.03,'wood',5,7)})
    k.bar([1.7,.15,-.55],[1.7,.15,.55],.02,'wood',7);k.bar([1.7,-.22,-.55],[1.7,-.22,.55],.014,'wood',7);block(k,[2.15,-.62,0],[1,.05,1.14],'wood');for(let i=0;i<5;i++){block(k,[2.62,.4,-.46+i*.23],[.02,.55,.19],'glass');k.bar([2.6,.1,-.575+i*.23],[2.6,.7,-.575+i*.23],.013,'wood',6)}k.bar([2.6,.1,.575],[2.6,.7,.575],.013,'wood',6)
    gaps(k,1,[[11.2,15.2,.74]]);gaps(k,2,[[.3,3.8,.6]],{horns:false})
  },
  breguet14(k){
    // The Renault of twelve cylinders under its hood: radiator in front, louvres, and the chimney that leads the exhaust over the upper wing
    radiator(k,{x:.36,y:.12,w:.68,h:.9,deep:.08,name:'hood'});for(let i=0;i<7;i++)block(k,[.31,-.22+i*.115,0],[.03,.012,.62],'steel',.5);airscrew(k,{x:.18,y:.1,r:1.45,hub:.1})
    louvres(k,.75,.06,9,.12,.44);for(const x of [.62,1.95,2.12])seam(k,0,x);pipe(k,[[1,.55,0],[1.15,.8,0],[1.3,1.3,0],[1.7,1.48,0]],.07,'rust',7,12);for(let i=0;i<6;i++)both(s=>k.bar([.75+i*.2,.5,s*.16],[1.02,.66,0],.028,'rust',7))
    gaps(k,1,[[4.6,6.9,.76]]);gaps(k,0,[[3.4,5.9,.76]],{horns:false});gaps(k,2,[[.3,1.75,.58]]);skid(k,7.2,-.1,.6);k.bar([1.75,-1.6,-1.1],[1.75,-1.6,1.1],.03,'steel',10)
    both(s=>{for(let i=0;i<4;i++)hoop(k,[1.75,-1.58,s*(.8+i*.028)],.06,.013,'rubber','z',12);stay(k,[1.75,-1.5,s*.9],[2.9,-.6,-s*.4]);for(const z of [2.6,5.4])k.bar([2.05,-.72,s*z],[3.1,1.1,s*z],.004,'wire',3);stay(k,[4.2,.4,s*.4],[7.6,.36,s*.5]);block(k,[2.95,-.3,s*.475],[.22,.04,.05],'dark');k.bar([2.85,-1.25,s*1.75],[2.85,-.8,s*1.9],.02,'steel',7);k.bar([2.85,-1.25,s*1.25],[2.85,-.8,s*1.1],.02,'steel',7)})
    // Mail behind the pilot
    for(const [x,z] of [[4.85,.12],[4.95,-.12]])k.ball([x,.38,z],.16,'canvas',[1.2,.8,.8],10)
  },
  goliath(k){
    // Salmson with nine cylinders cooled by water, radiators below them, the tall fairings over the wheels
    both(s=>{const z=s*2.5;airscrew(k,{x:3.25,y:-.05,z,r:1.4});block(k,[4.3,-.86,z],[.7,.26,.62],'hood');k.body({s:[[4,.12,.3,-1.45],[4.5,.3,.48,-1.45],[5.6,.24,.42,-1.4],[6.4,.03,.2,-1.3]],shift:z,square:3,skin:'cloth'});k.bar([4.8,-2.05,z-s*.42],[4.8,-2.05,z+s*.42],.05,'steel',10);tank(k,[4.6,.62,z],.2,1.1,'hood')
      for(const w of [-.24,.24])k.bar([4.9,1.9,z+w],[4.9,.35,z+w*.6],.03,'steel',7)
      // The five ailerons have wires from one wing to the other
      for(const y of [11.4])stay(k,[7,-1,s*y],[7,1.95,s*y]);stay(k,[7.6,.9,s*.5],[12.6,.95,s*.5])})
    radiator(k,{x:4,y:-.86,z:2.5,w:.56,h:.24,deep:.06,name:'hood'});gaps(k,1,[[7.6,12.7,.78]]);gaps(k,0,[[7.6,12.7,.78]],{horns:false});gaps(k,2,[[.35,2.5,.56]]);door(k,{x:7.9,y:-.2,w:.75,h:1.35});for(const x of [4,5.1,10.2])seam(k,0,x,'canvas',.006)
    // Glazing of the nose
    for(const y of [.05,.45])for(const z of [-.22,.22])block(k,[.03+(.45-y)*.02,y-.1,z],[.02,.3,.36],'glass');skid(k,12.8,.28,.6);lamps(k,1,13,9)
  },
  f13(k){
    radiator(k,{x:.27,y:.1,w:.62,h:.72,deep:.07,name:'hood'});airscrew(k,{x:.1,y:.12,r:1.4,hub:.1});louvres(k,.6,.1,7,.13,.36);seam(k,0,1.7);seam(k,0,.5)
    pipe(k,[[.62,.42,.42],[1,.42,.5],[1.6,.4,.56],[2.1,.3,.66]],.045,'rust',6,10);for(let i=0;i<6;i++)k.bar([.62+i*.17,.42,.36],[.66+i*.17,.42,.47],.026,'rust',7)
    door(k,{x:4.95,y:0,w:.62,h:1.1});gaps(k,0,[[3.7,7.1,.8]]);gaps(k,1,[[.2,1.9,.62]]);lamps(k,0,7.1,4.4);both(s=>{pipe(k,[[2.05,.98,s*.06],[2.2,1.1,s*.25],[2.32,1.08,s*.5]],.009,'brass',4,5);stay(k,[1.9,-1.55,s*1],[1.9,-.7,-s*.45]);for(let i=0;i<3;i++)hoop(k,[1.9,-1.55,s*(.86+i*.026)],.055,.012,'rubber','z',12);stay(k,[6,.5,s*.3],[8.4,.6,s*.4]);block(k,[3,-.42,s*1],[1.6,.012,.3],'dark')})
    skid(k,8.4,.1,.6);k.bar([6.4,.72,0],[6.4,1.3,0],.012,'steel',6);stay(k,[6.4,1.3,0],[8.8,1.4,0])
  },
  f3(k){
    // The pilot sat beside the engine, whose cylinders look out of the hood
    airscrew(k,{x:.24,y:.2,r:1.4,hub:.1});radiator(k,{x:.36,y:.05,w:.66,h:.9,deep:.07,name:'hood'});inline(k,{x:.7,y:.42,z:0,n:6,pitch:.15,r:.055,h:.2,l:1.08,base:.1,cap:'steel',out:null});pipe(k,[[.75,.6,-.12],[1.3,.62,-.16],[1.75,.6,-.2],[2.1,1,-.62]],.045,'rust',6,10);louvres(k,.7,-.05,8,.12,.4);seam(k,0,1.9);seam(k,0,.62)
    door(k,{x:5.6,y:-.15,w:.62,h:1.25,name:'canvas'});gaps(k,0,[[5.2,8.2,.78]]);gaps(k,1,[[.2,2,.62]]);lamps(k,0,8.1,6);skid(k,9.7,.08,.65)
    for(let i=0;i<14;i++)pipe(k,[.02,.3,.7,.98].map(u=>k.onWing(0,.7+i*.55,u,true,.005,1)),.004,'dark',6,3);for(let i=0;i<14;i++)pipe(k,[.02,.3,.7,.98].map(u=>k.onWing(0,.7+i*.55,u,true,.005,-1)),.004,'dark',6,3)
    both(s=>{stay(k,[1.9,-1.8,s*1.02],[2.1,-.85,-s*.5]);for(let i=0;i<3;i++)hoop(k,[1.9,-1.8,s*(.9+i*.026)],.055,.012,'rubber','z',12);stay(k,[7,.6,s*.35],[10.2,1.2,s*.03])})
  },
  wal(k){
    // Two engines in one house, one pulls and one pushes, with radiators at both ends
    for(const [x,d] of [[4.6,1],[9.62,-1]])radiator(k,{x,y:2.75,w:.4,h:0,round:true,deep:.08,name:'steel'}),k.bar([x,2.75,0],[x-d*.2,2.75,0],.05,'steel',12);airscrew(k,{x:9.86,y:2.75,r:1.55,blades:4,way:-1})
    both(s=>{for(let i=0;i<6;i++)for(const [x,d] of [[5.2,1],[8,1]])k.bar([x+i*.2,2.98,s*.55],[x+i*.2+.1,3.02,s*.72],.035,'rust',7);for(const [a,b] of [[5.1,6.7],[7.6,9.2]])k.bar([a,2.3,s*.42],[b,2.3,s*.42],.012,'dark',4);block(k,[7.1,2.75,s*.665],[.5,.5,.01],'steel')
      // Hand rails, bollards, the line of the chine and the steps below
      k.bar([.7,.92,s*.3],[2.4,1.12,s*.55],.012,'steel',6);for(const x of [1,10.4])k.bar([x,k.crown(0,x,.3),s*.3],[x,k.crown(0,x,.3)+.14,s*.3],.035,'steel',9);stay(k,[5.9,-.6,s*2.9],[7.9,1.95,s*4.3]);stay(k,[8,-.6,s*2.9],[5.9,1.95,s*4.3]);k.bar([5.4,1.75,s*1],[9,1.75,s*1],.006,'dark',3);for(const x of [6.2,7.4])k.bar([x,-.42,s*1.2],[x,-.38,s*3.2],.008,'dark',3)
      k.bar([14.6,1.5,s*2.4],[15.2,.7,s*.2],.02,'steel',7)})
    for(const x of [2.2,4.4,6.6,8.8,11,13.2,15])seam(k,0,x);gaps(k,0,[[5.2,10.8,.77]]);gaps(k,2,[[.35,2.85,.58]]);lamps(k,0,11,8);block(k,[10.6,-1.02,0],[1.5,.18,.9],'hull');hoop(k,[.35,.35,0],.09,.016,'steel');pipe(k,[[2.1,-1.25,0],[5,-1.42,0],[9,-1.35,0]],.035,'hull',5,7)
    k.bar([10.4,2.2,0],[10.4,3.5,0],.03,'steel',8);stay(k,[10.4,3.5,0],[15.9,2.75,0]);both(s=>stay(k,[10.4,3.45,0],[7.4,2.35,s*10.8]))
  },
  f7(k){
    // Three Whirlwinds, open to the wind
    for(const [x,y,z,l] of [[.35,-.12,0,0],[2.7,-.2,2.75,2.3]])sides(z,s=>{pipe(k,Array.from({length:11},(_,i)=>{const q=lerp(-2.6,2.6,i/10);return [x+.62,y+Math.cos(q)*.47,s*z+Math.sin(q)*.47]}),.04,'rust',3,8);k.bar([x+.62,y-.4,s*z+.24],[x+1.5,y-.62,s*z+.3],.045,'rust',9)})
    for(let i=0;i<17;i++)both(s=>pipe(k,[.02,.3,.7,.985].map(u=>k.onWing(0,.8+i*.6,u,true,.005,s)),.0045,'dark',6,3));gaps(k,0,[[6.6,10.2,.78]]);gaps(k,1,[[.3,2.7,.6]]);for(const x of [1.65,3.2,8.4])seam(k,0,x,'dark',.004);door(k,{x:8.05,y:-.2,w:.68,h:1.35});lamps(k,0,10.2,7.6)
    // Panes of the cockpit below the wing, the shock struts, tail skid and the aerial
    windscreen(k,{x:[1.8,2.35],w:.5});both(s=>{k.bar([3.4,-1.25,s*2.75],[3.4,-1.9,s*2.75],.075,'dark',12);for(let i=0;i<7;i++)hoop(k,[3.4,-1.3-i*.07,s*2.75],.082,.012,'rubber','y',14);stay(k,[3.4,-1.9,s*2.7],[3.6,-.95,-s*.6]);k.bar([3.4,-1.95,s*2.55],[3.4,-1.95,s*2.98],.045,'steel',10);stay(k,[8.6,.7,s*.55],[13,.95,s*.3])})
    skid(k,12.8,.12,.8);k.bar([7.6,1.28,0],[7.6,2.1,0],.016,'steel',7);stay(k,[7.6,2.1,0],[13.6,2.25,0])
  },
  ford(k){
    for(const [x,y,z] of [[.35,-.18,0],[2.8,-.25,3]])sides(z,s=>{hoop(k,[x+.6,y,s*z],.5,.045,'rust','x',36);k.bar([x+.6,y-.46,s*z+.2],[x+1.9,y-.68,s*z+.24],.05,'rust',9)})
    gaps(k,0,[[7.3,11.2,.76]]);gaps(k,1,[[.35,3.2,.58]]);door(k,{x:8.6,y:-.2,w:.72,h:1.4,s:1});lamps(k,0,11.2,8.6);windscreen(k,{x:[1.9,2.45],w:.54})
    both(s=>{k.bar([3.5,-1.1,s*2.97],[3.5,-1.95,s*2.95],.09,'trim',14);k.bar([3.5,-2.1,s*2.7],[3.5,-2.1,s*3.2],.05,'steel',10);
      // Cables to the tail run outside along the hull, from horns beside the cockpit
      stay(k,[3.1,.32,s*.9],[12.9,.62,s*.5]);stay(k,[3.1,.18,s*.9],[12.9,.45,s*.4]);plate(k,[[3.05,.05,s*.86],[3.15,.05,s*.86],[3.1,.42,s*.92]],.015,'steel');stay(k,[13.8,.75,s*2.6],[13.7,2.3,0]);stay(k,[13.8,.7,s*2.4],[13.4,.1,s*.15]);block(k,[2.9,-.3,s*1.02],[.35,.04,.12],'dark')})
    k.bar([14,-.1,0],[13.6,.35,0],.03,'steel',8);k.bar([8.4,1.2,0],[8.4,1.95,0],.016,'steel',7);stay(k,[8.4,1.95,0],[13.9,2.4,0]);k.bar([5.6,1.55,-.8],[5.6,1.7,-.8],.05,'alloy',12)
  },
  vega(k){
    // Six panes in front of the pilot, louvres, seams of the two shells of plywood, lamps in the wing
    windscreen(k,{x:[1.06,1.36],w:.5,n:6,name:'red'});for(const x of [1.08,2.2])seam(k,0,x,'dark',.004);louvres(k,.86,-.12,3,.09,.24);door(k,{x:4.62,y:-.05,w:.55,h:.82,step:false})
    gaps(k,0,[[3.7,5.7,.78]]);gaps(k,1,[[.25,1.8,.56]]);lamps(k,0,5.75,4.6);both(s=>{const p=k.onWing(0,5.1,.0,true,0,s);k.ball([p[0]+.03,p[1],p[2]],.1,'pane',[1,.9,1.3],14);k.ball([p[0]+.05,p[1],p[2]],.07,'alloy',[.6,1,1],12);pipe(k,[[.9,-.52,s*.32],[1.4,-.72,s*.36],[2,-.78,s*.36]],.045,'rust',5,10);k.bar([1.75,-1.35,s*.92],[1.75,-1.35,s*1.2],.03,'steel',8)})
    k.bar([3.4,.95,0],[3.4,1.45,0],.012,'steel',6);stay(k,[3.4,1.45,0],[7.6,1.42,0]);hoop(k,[2.9,1.2,0],.14,.011,'dark','x',24);k.bar([2.9,.98,0],[2.9,1.08,0],.016,'dark',6);k.bar([7.6,-.18,0],[7.35,.08,0],.018,'steel',7);k.letters({text:'NR-7952',x:7.35,y:.92,h:.2,fin:.065,colour:'#d8b04a'})
  },
  late28(k){
    // Hispano-Suiza of twelve cylinders in a V, their exhausts in two rows, radiators below the nose
    both(s=>{for(let i=0;i<6;i++){pipe(k,[[.6+i*.19,.34,s*.3],[.66+i*.19,.38,s*.44],[.78+i*.19,.38,s*.5]],.032,'rust',3,8)}stay(k,[3.4,-1.8,s*1.35],[3.5,-.8,-s*.5]);k.bar([3.4,-1.15,s*1.4],[3.4,-1.8,s*1.4],.062,'dark',12);k.bar([3.5,-.05,s*2.4],[3.4,-1.25,s*1.4],.03,'steel',7);k.bar([4.35,-.8,s*.6],[4.5,1.02,s*4.4],.02,'steel',6);k.bar([4.9,.75,s*.62],[4.45,.12,s*2.6],.018,'steel',6)})
    radiator(k,{x:1.5,y:-.92,w:.66,h:.42,deep:.3,name:'hood'});for(const x of [.62,1.25,1.8,2.95,8])seam(k,0,x);louvres(k,.7,-.1,6,.15,.34);windscreen(k,{x:[1.95,2.45],w:.5})
    door(k,{x:7.6,y:-.12,w:.7,h:1.3});gaps(k,0,[[5.3,9.1,.78]]);gaps(k,1,[[.3,2.5,.58]]);lamps(k,0,9.1,6.8);skid(k,11.8,.1,.7);k.bar([7.8,1.02,0],[7.8,1.7,0],.014,'steel',6);stay(k,[7.8,1.7,0],[12.8,2.2,0]);both(s=>{stay(k,[12,.62,s*2.4],[12.3,2,0]);stay(k,[12,.55,s*2.4],[12,.02,s*.12])})
  },
  g38(k){
    // Passengers also sat in the wing, behind panes in its front edge
    both(s=>{for(let i=0;i<4;i++){const p=k.onWing(0,1.95+i*.52,.004,true,.01,s);block(k,[p[0]-.02,p[1]+.02,p[2]],[.06,.62,.42],'glass',.12)}for(const z of [4.2,8.6]){const x=z<5?2.4:4.1,y=z<5?-.05:.2;k.bar([x-.1,y,s*z],[x+.5,y,s*z],.11,'steel',14);radiator(k,{x:x+1.9,y:y-.78,z:s*z,w:.7,h:.42,deep:.5,name:'hood'});for(let i=0;i<6;i++)k.bar([x+.9+i*.24,y+.36,s*(z+.44)],[x+1.02+i*.24,y+.42,s*(z+.58)],.04,'rust',7)}
      for(const [x,z] of [[7.2,3.9],[9,3.9]])for(let i=0;i<2;i++)hoop(k,[x,-2.2-i*.1,s*z],.13,.02,'steel','y',14);k.bar([7.2,-2.95,s*3.9],[9,-2.95,s*3.9],.09,'steel',10);stay(k,[20.6,.95,s*4],[20.8,2.45,s*.4])
      k.bar([20.9,.95,s*1.6],[20.9,2.45,s*1.6],.04,'steel',7)})
    windscreen(k,{x:[.72,1.08],w:.62,n:5});windscreen(k,{x:[1.9,2.5],w:.95,n:6})
    door(k,{x:15.2,y:.1,w:.8,h:1.5});gaps(k,0,[[5,12.4,.82],[13,21,.72]]);gaps(k,1,[[.3,3.9,.6]],{horns:false});gaps(k,2,[[.3,3.9,.6]],{horns:false});lamps(k,0,21,15);for(const x of [3.4,8.6,14])seam(k,0,x,'dark',.007)
    k.bar([11,1.4,0],[11,2.6,0],.025,'steel',7);stay(k,[11,2.6,0],[21.8,3.5,0]);k.bar([14.4,1.2,0],[14.4,2.1,0],.02,'steel',7);hoop(k,[13,1.75,0],.35,.02,'dark','x',28)
  },
  dox(k){
    // Rows of rivets and strakes, the bridge, the pylons with ladders, bollards, anchor and lines
    for(const x of [2.6,6.4,10.4,14.4,18.4,22.4,26,30,34])seam(k,0,x,'dark',.009);both(s=>{
      for(const y of [-1.9,-.95,1.35])for(let i=0;i<9;i++){const a=4+i*2.6,b=a+2.6;k.bar([a,y+Math.max(0,a-20)*.05,s*(k.flank(0,a,y+Math.max(0,a-20)*.05)+.006)],[b,y+Math.max(0,b-20)*.05,s*(k.flank(0,b,y+Math.max(0,b-20)*.05)+.006)],.012,'dark',4)}
      for(const x of [1.2,3.2,29]){const y=k.crown(0,x,.5);k.bar([x,y-.05,s*.5],[x,y+.22,s*.5],.055,'steel',10);k.bar([x-.12,y+.18,s*.5],[x+.12,y+.18,s*.5],.03,'steel',8)}
      for(const z of [2.1,6.2,10.3])for(let i=0;i<6;i++){block(k,[13.2,3.15+i*.24,s*z+.2],[.3,.02,.03],'steel');k.bar([11,5.32,s*z+(i%2?.5:-.5)],[11.25,5.36,s*z+(i%2?.66:-.66)],.05,'rust',7)}
      // Auxiliary wing that joins the pylons
      const w=[12.4,15.8];for(const [a,b] of [[2.1,6.2],[6.2,10.3]])plate(k,[[w[0],4.42,s*a],[w[1],4.42,s*a],[w[1],4.42,s*b],[w[0],4.42,s*b]],.14,'hood')
      for(let i=0;i<14;i++)k.bar([7.6+i*1.1,2.8+(i>10?-(i-10)*.05:0),s*.7],[7.6+i*1.1,3.4+(i>10?-(i-10)*.05:0),s*.7],.014,'steel',5);stay(k,[12.2,-1,s*4.8],[17.6,2.6,s*9.4]);stay(k,[17.6,-1,s*4.8],[12.2,2.6,s*9.4]);for(const x of [12,14,16])k.bar([x,-1.05,s*1.8],[x,-.95,s*5.2],.012,'dark',4)})
    windscreen(k,{x:[3.2,4],w:1.15,n:8});pipe(k,[[2.6,2.35,-1.2],[3.6,2.95,-1.2],[5.6,3.05,-1.2]],.02,'steel',6,6)
    door(k,{x:13.2,y:.25,w:.9,h:1.6,step:false});door(k,{x:20.6,y:.3,w:.9,h:1.6,step:false});gaps(k,0,[[12.4,17.6,.85],[17.9,23.2,.85]]);gaps(k,2,[[.6,6.4,.6]]);gaps(k,3,[[.6,3.9,.6]],{horns:false});lamps(k,0,23.4,19)
    pipe(k,[[4,-2.35,0],[12,-2.92,0],[21,-2.75,0]],.09,'hull',6,8);block(k,[21.4,-2.55,0],[2.6,.3,1.7],'hull');k.bar([24,2.7,0],[24,4.6,0],.05,'steel',8);stay(k,[24,4.6,0],[38.2,7,0]);both(s=>stay(k,[24,4.6,0],[17,3.3,s*22.5]));hoop(k,[.7,1.1,0],.2,.035,'steel')
  },
  vimy(k){
    // Two Rolls-Royce Eagles with their radiators and shutters in front, the exhausts in rows, extra tanks for the ocean
    both(s=>{const z=s*2.35;radiator(k,{x:2.42,y:.5,z,w:.74,h:.86,deep:.1,name:'hood'});for(let i=0;i<8;i++)block(k,[2.35,.17+i*.095,z],[.035,.012,.66],'steel',.6)
      for(const e of [1,-1]){for(let i=0;i<6;i++)k.bar([3+i*.2,.86,z+e*.26],[3.04+i*.2,.9,z+e*.43],.03,'rust',7);pipe(k,[[2.95,.92,z+e*.44],[3.6,.93,z+e*.45],[4.3,.92,z+e*.44],[5.4,.86,z+e*.4]],.05,'rust',5,10)}
      k.bar([4,-1.92,z-s*.62],[4,-1.92,z+s*.62],.045,'steel',10);for(const w of [-.3,.3])for(let i=0;i<3;i++)hoop(k,[4,-1.9,z+w+i*.026],.07,.014,'rubber','z',14);stay(k,[4,-1.85,z],[4.9,-.9,s*.5]);stay(k,[3.4,-.85,s*1.35],[3.5,.1,z]);stay(k,[5.9,-.8,s*9],[5.9,2.2,s*9.9])})
    gaps(k,1,[[6.4,9.9,.78]]);gaps(k,0,[[6.4,9.9,.78]],{horns:false});gaps(k,2,[[.3,2.3,.6]],{horns:false});gaps(k,3,[[.3,2.3,.6]]);for(const x of [1.7,3.1,6.4,9])seam(k,0,x,'canvas',.006);skid(k,11.6,-.02,.7);lamps(k,1,9.9)
    for(const x of [5.4,6.2])k.bar([x,.72,0],[x,.82,0],.05,'brass',12);k.bar([1.15,.6,0],[1.15,.95,0],.014,'steel',6);lathe(k,[1.02,1,0],[[0,.001],[.03,.05],[.26,.05],[.28,.001]],'brass',14);both(s=>stay(k,[6.6,.7,s*.5],[11.4,.35,s*.9]))
  },
  spirit(k){
    // The Whirlwind J-5C with its rods and short exhausts, spinner and metal airscrew
    airscrew(k,{x:.24,r:1.33,wood:false,hub:.085,wide:1.15});for(let i=0;i<9;i++){const q=(i+.12)/9*2*Math.PI;pipe(k,[[.86,Math.cos(q)*.45,Math.sin(q)*.45],[.98,Math.cos(q)*.56,Math.sin(q)*.56],[1.1,Math.cos(q)*.59,Math.sin(q)*.59]],.03,'rust',4,9)}
    // Polished hood in panels, the door with its window, the hatch in the roof, the periscope to port, since there is no pane in front
    for(const x of [1,1.36,1.7])seam(k,0,x);door(k,{x:3.72,y:-.05,w:.66,h:.98,s:1,step:false});for(const [x,z] of [[3.95,0]])block(k,[x,.745,z],[.42,.012,.4],'glass');block(k,[2.95,.42,-.56],[.07,.2,.13],'dark');block(k,[2.91,.42,-.58],[.01,.13,.09],'glass')
    // Small windmill for the compass on the back, tube for the speed, aerial and lamp
    k.bar([4.55,.6,0],[4.55,.86,0],.018,'steel',8);lathe(k,[4.46,.88,0],[[0,.001],[.02,.03],[.14,.03],[.18,.001]],'alloy',12);for(let i=0;i<4;i++){const q=i*Math.PI/2+.3;k.bar([4.45,.88,0],[4.45,.88+Math.cos(q)*.13,Math.sin(q)*.13],.01,'alloy',5)}
    lamps(k,0,6.8,4.7);gaps(k,0,[[3.55,5.75,.79]]);gaps(k,1,[[.2,1.7,.56]]);k.letters({text:'N-X-211',wing:0,z:4.65,h:1.35,side:1});k.letters({text:'N-X-211',wing:0,z:4.65,h:1.35,side:-1,under:true})
    // Struts of the wheels with springs under fairings, tail skid, horns and cables
    both(s=>{k.bar([1.95,-.55,s*1.82],[1.77,-1.25,s*1.36],.075,'cloth',12);for(let i=0;i<5;i++)hoop(k,[1.8+i*.03,-1.12+i*.11,s*(1.42+i*.075)],.08,.011,'steel','y',12);k.bar([1.75,-1.45,s*1.2],[1.75,-1.45,s*1.5],.026,'steel',9);stay(k,[5.6,.25,s*.34],[7.1,.3,s*.4]);k.bar([6.7,.24,s*1.25],[7.1,.02,s*.12],.016,'steel',7);k.bar([2.7,.78,s*1.7],[2.75,-.0,s*1.45],.016,'steel',7);plate(k,[[7.62,.55,s*.03],[7.72,.55,s*.03],[7.64,.62,s*.17]],.01,'steel')})
    k.bar([7.55,.02,0],[8.02,-.14,0],.02,'steel',8);block(k,[8.06,-.15,0],[.16,.02,.08],'steel');for(const y of [-.42,-.16,.52])both(s=>{for(let i=0;i<6;i++){const a=2+i*.95,b=a+.95,d=i/6*.3;k.bar([a,y+d*.4,s*(k.flank(0,a,y+d*.4)+.002)],[b,y+(d+.05)*.4,s*(k.flank(0,b,y+(d+.05)*.4)+.002)],.005,'canvas',3)}})
  },
  bremen(k){
    radiator(k,{x:.3,y:.1,w:.6,h:.72,deep:.07,name:'hood'});airscrew(k,{x:.1,y:.12,r:1.55,wood:false,hub:.09});louvres(k,.62,.12,8,.13,.28);for(const x of [.52,1.2,1.9])seam(k,0,x)
    for(let i=0;i<6;i++)k.bar([.68+i*.18,.44,.4],[.72+i*.18,.44,.52],.028,'rust',7);pipe(k,[[.66,.44,.52],[1.2,.45,.58],[1.8,.43,.64],[2.5,.3,.72]],.048,'rust',6,10)
    both(s=>{block(k,[2.62,.84,s*.2],[.02,.3,.36],'glass',.55);block(k,[2.9,.86,s*.46],[.42,.26,.02],'glass');stay(k,[2.3,-1.6,s*1.12],[2.3,-.7,-s*.45]);for(let i=0;i<3;i++)hoop(k,[2.3,-1.62,s*(.98+i*.026)],.055,.012,'rubber','z',12);stay(k,[6.6,.5,s*.32],[9.2,.62,s*.45]);block(k,[3.5,-.42,s*1.05],[1.7,.012,.3],'dark')});block(k,[2.82,1.02,0],[.42,.02,.9],'metal')
    door(k,{x:4.6,y:0,w:.66,h:1.05});gaps(k,0,[[4.5,8.5,.8]]);gaps(k,1,[[.25,2.2,.6]]);lamps(k,0,8.5,5.4);skid(k,9.2,.1,.65)
  },
  moth(k){
    // The Gipsy with its four cylinders standing on the hood, one long exhaust along the port side
    inline(k,{x:.42,y:.1,n:4,pitch:.17,r:.066,h:.26,l:.84,base:.12,jacket:'engine',fins:9,cap:'steel',out:null});airscrew(k,{x:.08,y:.02,r:.98,hub:.075});for(let i=0;i<4;i++)k.bar([.6+i*.17,.36,-.06],[.62+i*.17,.34,-.24],.026,'rust',8);pipe(k,[[.56,.34,-.25],[1.2,.33,-.29],[1.45,.1,-.38],[2.6,-.12,-.4],[4.1,-.14,-.38]],.032,'rust',7,10)
    block(k,[.86,.36,.02],[.74,.34,.012],'silver');seam(k,0,1.42);seam(k,0,.5);k.bar([2.05,1.55,0],[2.05,1.6,0],.03,'brass',10);gaps(k,0,[[2.2,4.2,.74]]);gaps(k,2,[[.15,1.3,.55]]);skid(k,6.6,-.02,.35)
    both(s=>{stay(k,[1.55,-1.05,s*.78],[2.4,-.4,-s*.28]);for(let i=0;i<3;i++)hoop(k,[1.55,-1.05,s*(.7+i*.02)],.04,.009,'rubber','z',12);stay(k,[4,.2,s*.3],[6.6,.42,s*.08]);k.bar([1.95,-.42,s*.36],[2.7,-.42,s*.36],.012,'dark',5)});door(k,{x:2.35,y:.18,w:.5,h:.42,s:1,step:false,name:'silver'});door(k,{x:3.3,y:.18,w:.5,h:.42,s:1,step:false,name:'silver'})
  }
}
