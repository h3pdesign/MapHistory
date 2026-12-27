import * as T from 'three'
import {airman,airscrew,ball,beside,board,box,canopy,colour,fixed,flexible,float,gills,gunTurret,lamps,lining,radial,strut,tub,turned,wheel,wires} from '../../navalPlaneParts.js'

// Forms of aircraft for the register, see src/planes/more/index.js.
const lerp=(a,b,k)=>a+(b-a)*k
/** A smooth line through rows that begin with x. */
function curve(rows,x){
  const next=rows.findIndex(r=>r[0]>x),i=next<0?rows.length-2:Math.max(0,next-1),a=rows[i],b=rows[i+1],p=rows[i-1],n=rows[i+2],w=b[0]-a[0],u=Math.min(1,Math.max(0,(x-a[0])/w))
  return a.map((v,j)=>{
    if(!j)return x
    const e=b[j]-v,m=p?(b[j]-p[j])/(b[0]-p[0])*w:e,o=n?(n[j]-v)/(n[0]-a[0])*w:e
    return (2*u**3-3*u*u+1)*v+(u**3-2*u*u+u)*m+(-2*u**3+3*u*u)*b[j]+(u**3-u*u)*o
  })
}
/** Height of the deck of a hull at x, z from its middle. */
const deck=({s,b},x,z)=>{const [,w,top,n]=curve(s,x),[,low]=curve(b.find(r=>r.at(-1)[0]>x),x);return low+(top-low)*(1-Math.min(1,Math.abs(z)/w)**n)**(1/n)}
/** A hull with a V bottom. s: rows of [x, half width, height of the deck, squareness]; b: for each length between two steps rows of [x, height of the chine, height of the keel]. */
function hull(kit,{s,b}){
  const up=26,down=5,n=up+1+2*(down+1)
  b.forEach((rows,part)=>{
    const from=rows[0][0],to=rows.at(-1)[0],bow=part?0:10,m=Math.ceil((to-from)/.45),xs=[...Array.from({length:bow},(_,i)=>from+i*.1),...Array.from({length:m+1},(_,i)=>lerp(from+bow*.1,to,i/m))],points=[],index=[]
    for(const x of xs){
      const [,w,top,e]=curve(s,x),[,low,keel]=curve(rows,x),side=t=>Array.from({length:down+1},(_,i)=>{const u=i/down;return [x,keel+(low-keel)*u**1.15,t*w*u]})
      points.push(...Array.from({length:up+1},(_,i)=>{const q=i/up*Math.PI,c=Math.cos(q);return [x,low+(top-low)*Math.sin(q)**(2/e),w*Math.sign(c)*Math.abs(c)**(2/e)]}),...side(-1).reverse(),...side(1))
    }
    for(let r=0;r<xs.length-1;r++)for(const [a,b] of [[0,up],[up+1,up+1+down],[up+2+down,n-1]])for(let j=a;j<b;j++){const o=r*n;index.push(o+j,o+j+1,o+n+j+1,o+j,o+n+j+1,o+n+j)}
    for(const [o,turn] of [[0,0],[(xs.length-1)*n,1]]){const k=points.push([points[o][0],(points[o][1]+points[o+n-1-down][1])/2,0])-1;for(let j=0;j<n;j++){const i=(j+1)%n;index.push(...turn?[o+j,o+i,k]:[o+i,o+j,k])}}
    kit.skin(points,index)
  })
}
/** A point of a wing, k along its chord. */
const wingAt=(rows,z,k)=>{const i=Math.max(1,rows.findIndex(r=>r[0]>=z)),[a,b]=[rows[i-1],rows[i]],u=(z-a[0])/(b[0]-a[0]);return [lerp(a[1],b[1],u)+lerp(a[2],b[2],u)*k,z,lerp(a[3],b[3],u)]}
/** Lines of the wing and the tail: ribs, spars, and the gaps before the parts that move, each [first z, last z, place on the chord]. */
function plan(wing,tail,{moves,elevator,step=1.1,cloth}){
  const at=(...of)=>wingAt(...of).slice(0,2),gap=rows=>([a,b,k])=>[at(rows,a,1),at(rows,a,k),at(rows,b,k),at(rows,b,1)],end=rows=>rows.at(-1)[0]-.3
  const spar=(rows,k)=>rows.map(r=>at(rows,Math.min(r[0],end(rows)),k)),chords=(rows,n)=>Array.from({length:Math.floor(end(rows)/n)},(_,i)=>[at(rows,(i+1)*n,.02),at(rows,(i+1)*n,.98)])
  const cuts=[...moves.map(gap(wing)),...elevator?[gap(tail)(elevator)]:[]]
  // Cloth over ribs has fine bands in place of joints
  if(cloth)return {cuts,lines:[spar(wing,.1)],ribs:[wing,...elevator?[tail]:[]].flatMap(rows=>rows.slice(0,-1).map((r,i)=>[[...[.03,.98].map(k=>at(rows,r[0]+.02,k)[0]),r[0]+.02],[...[.03,.98].map(k=>at(rows,Math.min(rows[i+1][0],end(rows)),k)[0]),Math.min(rows[i+1][0],end(rows))],Math.max(1,Math.round((rows[i+1][0]-r[0])*3))]))}
  return {cuts,lines:[...[.12,.36,.62].map(k=>spar(wing,k)),...[.12,.36].map(k=>spar(tail,k)),...chords(wing,step),...chords(tail,step*.8)]}
}
const frames=(xs,top,low)=>xs.map(x=>[[x,top],[x,low]])
const says=(text,x,y,h,colour='#1c2024',more={})=>({text,x,y,h,colour,...more})
/** Fills an outline of [x, y] on both sides of the body. */
const patch=({left,right,X,Y},line,paint)=>{for(const c of [left,right]){c.fillStyle=paint;c.beginPath();line.forEach(([x,y],i)=>i?c.lineTo(X(x),Y(y)):c.moveTo(X(x),Y(y)));c.fill()}}
/** The flash in red, white and blue on the fin, red to the front. */
const flash=(s,x,y,w,h)=>['#8f2a23','#dfddd4','#1f2f57'].forEach((k,i)=>patch(s,[[x+i*w/3,y],[x+(i+1)*w/3,y],[x+(i+1)*w/3,y+h],[x+i*w/3,y+h]],k))
const plank=(x,y)=>[[x,.05,.9,y+.9],[x+1,.05,.9,y+.9]]

const boat={s:[[0,.3,.36,2.2],[.25,.55,.44,2.3],[1.1,.92,.46,2.6],[2.2,1.18,.48,2.7],[3.2,1.36,.52,2.7],[3.8,1.43,1.08,2.7],[4.8,1.5,1.4,2.7],[6,1.55,1.5,2.8],[9,1.56,1.62,2.8],[11,1.54,1.55,2.8],[15,1.32,1.42,2.6],[20,1.02,1.15,2.3],[23,.78,1.1,2.2],[25.2,.5,1.05,2],[25.75,.3,.9,2]],
  b:[[[0,-1.1,-1.3],[.25,-1.4,-1.75],[1.1,-1.68,-2.5],[3,-2.35,-3.2],[5,-2.8,-3.5],[7,-2.95,-3.65],[9.85,-3,-3.8]],[[9.85,-2.95,-3.15],[14,-2.45,-2.75],[17,-2.1,-2.45],[19.5,-1.6,-1.95],[22,-1.05,-1.4],[24,-.65,-.95],[25.75,-.25,-.5]]]}
const boatTail={s:[[9.85,1.52,-1.8,3],[12,1.4,-1.8,3],[15,.95,-1.75,3],[17.5,.34,-1.6,3],[18.7,.03,-1.5,3]],b:[[[9.85,-2.75,-3.6],[13,-2.65,-3.35],[16,-2.7,-3.08],[18.7,-2.8,-2.86]]]}
const boatWing=[[0,6.3,6.55,.84,.2],[1.6,6.42,6.4,.86,.2],[9,7.6,4.65,1.14,.16],[13,8.3,3.5,1.31,.13],[15.5,8.85,2.65,1.42,.11],[17.185,9.2,2,1.5,.1]],boatStab=[[0,21.7,3.2,.5,.12],[1,22,2.9,.5,.12],[4.5,22.85,1.52,.5,.1],[5.45,23.1,1.1,.5,.09]]

const gladUp=[[0,1.72,1.62,1.3,.12],[1.2,1.72,1.62,1.32,.12],[4,1.72,1.62,1.45,.12],[4.915,1.76,1.5,1.49,.1]],gladLow=[[0,2.42,1.62,-.56,.12],[4,2.42,1.62,-.4,.12],[4.915,2.46,1.5,-.36,.1]],gladStab=[[0,6.95,1.05,.3,.09],[.5,6.97,1.2,.3,.09],[1.3,7.15,.98,.3,.08],[1.72,7.35,.65,.3,.07]]
const metWing=[[0,4.75,3.55,-.12,.12],[2.75,4.85,3.35,-.08,.12],[4.5,5.2,2.55,.08,.11],[6.1,5.52,1.75,.24,.1],[6.55,5.66,1.4,.28,.09]],metStab=[[0,10.75,1.45,1.42,.09],[1.8,11,1.1,1.42,.08],[2.4,11.15,.8,1.42,.07]]
const e28Wing=[[0,2.55,2.35,-.36,.13],[.7,2.62,2.2,-.34,.13],[3.4,3.02,1.4,-.14,.11],[4.42,3.18,1.05,-.06,.1]],e28Stab=[[0,6.25,1.2,.4,.09],[1.4,6.45,.9,.4,.08],[1.85,6.58,.65,.4,.07]]
const lysWing=[[0,2.95,1.35,1.12,.12],[.62,2.93,1.42,1.12,.12],[3.35,2.72,2.05,1.22,.12],[6.4,3.32,1.38,1.33,.11],[7.62,3.6,.98,1.37,.1]],lysStab=[[0,7.55,1.35,.38,.1],[.5,7.6,1.35,.38,.1],[1.7,7.85,1.05,.38,.09],[2.1,8,.75,.38,.08]]
const heWing=[[0,2.35,1.75,.3,.14],[.45,2.37,1.7,.31,.14],[2.6,2.72,1.15,.45,.12],[3.6,2.92,.78,.52,.1]],heStab=[[0,6.05,.95,.34,.09],[1,6.2,.75,.36,.08],[1.35,6.32,.55,.37,.07]]
/** The lone pilot with his cockpit. a, b: ends of the hole, w: half width. */
const pilot=(kit,{a,b,w,sill,floor,x,y,cap='leather'})=>{tub(kit,[a,b,w,sill,floor]);board(kit,{x:a+.08,y:[sill].flat()[0]-.12,w:w*.85,h:.24});airman(kit,{x,y,cap})}
/** Round inlet or nozzle: rows of a turned body, dark inside at x. */
const duct=(kit,rows,x,r,y,material,z=0)=>{turned(kit,rows,{y,z,material,sides:36});turned(kit,[[x,r],[x+.001,.001]],{y,z,material:kit.materials.black,sides:30})}

export const britishOdd={
  sunderland:{
    L:26.01,span:34.37,seed:201,round:1.8,tailRound:1,scale:62,low:-4,high:6.4,paint:{top:['#535a5c','#5c6456'],side:'#dcdfdd',under:'#dcdfdd',pattern:'bands',limit:.12,frame:'#8d9494',spinner:'#22272a',cowl:'#535a5c'},
    body:plank(8,-3.75),wing:boatWing,tail:boatStab,
    holes:[[-1,1.06,-.56,2,-.6,.6],[3.24,4.75,-.4,4,-.98,.98],[25.02,27,-.02,3,-.6,.6]],
    fins:[{round:.8,s:[[.9,21,4.1,0,.09],[2,21.42,3.28,0,.1],[4,22.08,2.4,0,.1],[5.3,22.5,1.7,0,.1],[6.05,22.72,1.3,0,.09]]}],
    plan:plan(boatWing,boatStab,{moves:[[8.8,15.9,.76],[1.65,8.7,.66]],elevator:[1.1,5.1,.55]}),
    profile:{cuts:[[[24.2,5.4],[23.65,5.4],[23.25,1.45],[24.8,1.45]],[[2.9,-.85],[3.45,-.85],[3.45,-1.95],[2.9,-1.95],[2.9,-.85]],[[.5,-.52],[1.35,-.45],[1.45,.4]]],
      lines:[...frames(Array.from({length:24},(_,i)=>1.6+i*.8),1.6,-4),...[[[1.2,.1],[25,.5]],[[1.2,-1],[24,-.4]],[[4.9,.75],[21,.95]],[[8.5,-1.9],[19,-1.3]],[[21.7,2.4],[24.6,2.4]],[[22,3.6],[24.4,3.6]],[[22.3,4.6],[24.3,4.6]]]]},
    windows:[{x:3.9,y:-1.4,n:5,step:.69,w:.26,round:true},{x:8,y:-1.4,n:3,step:.65,w:.26,round:true},{x:12.7,y:-1.45,n:3,step:.7,w:.26,round:true},{x:9.7,y:-.55,n:3,step:.65,w:.28,round:true},{x:5.2,y:-.02,w:.26,round:true}],
    signs:{kind:'raf',wing:[13.6,.42,1],body:[16.3,-.62,.62],letters:[says('E',14.95,-.62,1.05,'#5b6264')]},
    extra(kit){
      const {rod}=kit,c=(colour(kit,'skin'),kit.colours),dark=kit.materials.dark,black=kit.materials.black,pipe=kit.plain('#4a3d34',{metalness:.45,roughness:.45}),R=.7
      hull(kit,boat);hull(kit,boatTail)
      // Two pilots behind their glass, whose arch goes on from that of the hull
      const sill=x=>deck(boat,x,.98)-.02,floor=-1
      tub(kit,[3.3,4.74,.95,[sill(3.3),sill(4.74)],floor],'crank');board(kit,{x:3.75,y:.4,w:.8,h:.34,stick:false})
      for(const o of [.46,-.46]){const k=beside(kit,o);airman(k,{x:4.45,y:.2,vest:o>0,cap:'#2b3140'});rod([3.9,.15,o],[3.98,.42,o],.02,black);rod([3.97,.45,o-.16],[3.97,.45,o+.16],.017,black)}
      canopy(kit,{square:2.6,frame:.02,bars:[.14,.3,.42,.58,.7,.86],s:[3.2,3.6,4,4.4,4.78].map(x=>[x,.99,deck(boat,x,0)-sill(x)+.03,sill(x)])})
      // Turrets in the bow, on the back beside the middle, and in the stern, with their floors
      const fl=(x,y,r)=>kit.add(new T.CylinderGeometry(r,r,.03,36).translate(...kit.at(x,y,0)),c.crank)
      gunTurret(kit,{x:.56,y:-.06,r:.5,high:.5,deep:.5,face:0,guns:2,gap:.13,long:.45,ribs:9,rise:.05,seat:-.55,paint:'#6a7274'});fl(.56,-.56,.56);box(kit,1.08,-.06,0,[.04,1,1.1],c.crank)
      gunTurret(beside(kit,.42),{x:12.9,y:1.5,r:.42,high:.42,deep:.1,face:Math.PI,guns:2,gap:.13,long:.7,ribs:8,rise:.2,gunner:false,paint:'#535a5c'})
      gunTurret(kit,{x:25.42,y:.45,r:.47,high:.6,deep:.46,face:Math.PI,guns:4,gap:.2,long:.55,ribs:9,rise:.04,seat:-.5,paint:'#6a7274'});fl(25.42,-.02,.5);box(kit,25,.5,0,[.04,1.05,.92],c.crank)
      for(const [x,y,z0] of [[5.5,.92,3.85],[6.05,1.08,7.75]])for(const s of [1,-1]){
        const z=s*z0
        kit.skin(...kit.rings([[x,.63,.63,y],[x+.1,R*.985,R*.985,y],[x+.3,R,R,y],[x+1.12,R*.98,R*.98,y],[x+1.14,R*.89,R*.89,y],[x+1.9,R*.88,R*.88,y],[x+2.9,R*.72,R*.72,y-.03],[x+4.2,.05,.1,y-.06]],{z,around:36,close:'tail',fine:4}),true)
        radial(kit,{x,y,z,r:.6,cylinders:9,deep:.6,lip:.05});airscrew(kit,{x:x-.24,y,z,r:1.94,spinner:null,shape:[.055,.125,.1]})
        gills(kit,{x:x+1.06,y,z,r:[R*.985,R*.985],long:.2,open:.05,n:18,skip:[[.44,.56]],material:c.cowl})
        rod([x+1.1,y-R*.5,z+s*R*.78],[x+2.2,y-R*.5,z+s*R*.82],.09,pipe,14);rod([x+2.18,y-R*.5,z+s*R*.82],[x+2.21,y-R*.5,z+s*R*.82],.075,dark,14)
        kit.skin(...kit.rings([[x+.45,.1,.08,y+R],[x+.6,.13,.1,y+R*1.02],[x+1.7,.1,.09,y+R*.95],[x+2.3,.02,.02,y+R*.8]],{z:z-.12,around:14,fine:3}),true);box(kit,x+.445,y+R,z-.12,[.02,.12,.16],dark)
      }
      // Floats under the wings on two struts with crossed wires
      const [fx,fy,fz,fl2,fr]=[6.75,-2.5,10.6,4.45,.5],at=k=>fx+fl2*k,high=(k,d)=>wingAt(boatWing,fz+d,k)[2]-.15
      float(kit,{z:fz,material:c.skin,s:[[fx,.05,fy+fr*1.5,fy+fr*1.35,fy+fr*1.2],[at(.08),fr*.55,fy+fr*1.95,fy+fr*.95,fy+fr*.5],[at(.3),fr,fy+fr*2.15,fy+fr*.75,fy+fr*.03],[at(.6),fr,fy+fr*2.05,fy+fr*.6,fy],[at(.605),fr*.98,fy+fr*2.05,fy+fr*.75,fy+fr*.25],[at(.8),fr*.65,fy+fr*1.75,fy+fr*1.05,fy+fr*.4],[fx+fl2,.04,fy+fr*1.25,fy+fr*.9,fy+fr*.6]]})
      for(const s of [1,-1]){for(const k of [.28,.62])strut(kit,[at(k),fy+fr*2,s*fz],[at(k)+.15,high(.3,0),s*fz],.22,.08,c.skin);for(const [a,b] of [[.28,.62],[.62,.28]])rod([at(a),fy+fr*2,s*fz],[at(b)+.15,high(.3,0),s*fz],.011,dark,5);for(const o of [-1,1])for(const k of [.28,.62])rod([at(k),fy+fr*1.95,s*(fz+o*.2)],[at(k)+.15,high(.3,o*2),s*(fz+o*2)],.011,dark,5)}
      // Dome for the stars, loop of the direction finder, mast, and the masts of the radar along the back
      kit.add(new T.SphereGeometry(.32,24,12,0,7,0,Math.PI/2).translate(...kit.at(6.6,1.5,0)),kit.materials.glass);ball(kit,7.35,1.78,.35,[.3,.12,.12],c.crank);rod([7.35,1.5,.35],[7.35,1.75,.35],.03,c.crank)
      strut(kit,[9.3,1.55,.25],[9.3,2.95,.25],.12,.05,c.skin,.07);wires(kit,[[9.3,2.9,.25],[23.2,5.95,0]],[[9.3,2.9,.25],[10,1.5,-14]])
      for(const x of [14.6,16,17.4,18.8]){const y=lerp(1.42,1.2,(x-14.6)/5);strut(kit,[x,y-.1,0],[x,y+.95,0],.09,.04,c.crank,.06);for(const h of [.45,.7,.93])rod([x,y+h,-.42],[x,y+h,.42],.012,dark,5)}
      for(const s of [1,-1])for(const [x,y] of [[11.6,.35],[14,.3],[16.4,.25]]){const z=x<13?1.45:x<15?1.25:1.12;rod([x,y,s*z],[x,y+.02,s*(z+.55)],.014,dark,5);rod([x-.45,y+.02,s*(z+.55)],[x+.45,y+.02,s*(z+.55)],.012,dark,5)}
      for(const z of [10,12.3,14.8])for(const s of [1,-1]){const [x,,y]=wingAt(boatWing,z,.76);box(kit,x,y-.14,s*z,[.34,.08,.03],c.skin)}
      lamps(kit,[10,1.5,17.1])
    },draw(s){patch(s,[[3.1,.1],[4.8,.72],[9,.95],[15,.85],[21,.62],[21,7],[27.5,7],[27.5,.1]],'#dcdfdd');flash(s,22.75,2.5,.9,.75);lining(s)}
  },
  gladiator:{
    L:8.36,span:9.83,open:true,seed:202,round:.75,tailRound:.45,scale:170,low:-1.2,high:1.7,around:56,paint:{top:['#5d5440','#46503c'],under:'#a9b4b1',pattern:'bands',limit:-.12,rise:.1,frame:'#46503c',spinner:'#2a2d2c',cowl:'#5a5342',side:'#46503c'},
    body:[[1.18,.5,.52,0],[1.5,.5,.56,.0],[2,.48,.58,.0,2.2],[2.7,.45,.6,.02,2.3],[3.3,.43,.62,.04,2.3],[4.3,.41,.6,.05,2.3],[4.9,.36,.56,.05,2.2],[5.8,.28,.47,.06],[6.8,.18,.36,.08],[7.6,.09,.26,.1],[7.95,.04,.18,.12]],holes:[[3.36,4.2,.36,2,-.32,.32]],
    wing:gladUp,tail:gladStab,second:{plan:plan(gladLow,gladStab,{moves:[[1.3,4.5,.76]],cloth:true})},
    fins:[{round:.4,s:[[.25,6.75,1.25,0,.08],[.7,6.98,1.2,0,.09],[1.1,7.3,.98,0,.09],[1.45,7.55,.7,0,.08]]},{round:.25,start:.2,s:[[-.2,7.7,.42,0,.08],[.1,7.68,.62,0,.09],[.35,7.68,.6,0,.09]]}],
    plan:plan(gladUp,gladStab,{moves:[[1.3,4.5,.76]],elevator:[.12,1.55,.56],cloth:true}),
    profile:{cuts:[[[7.68,1.45],[7.68,-.3]]],lines:[...frames([1.55,2.2,2.95],.7,-.7),[[1.2,.2],[4.4,.28]],[[1.2,-.25],[4.4,-.28]]],ribs:[[[4.7,7.6,-.38],[4.7,7.6,.5],6],[[7.72,8.3,0],[7.72,8.1,1.3],6]]},soot:[[1.6,-.4,2.4,.2,.12]],
    signs:{kind:'raf',wing:[3.7,.5,.55],body:[5.35,.06,.3],letters:[says('HE',4.72,.08,.4,'#a6a89c'),says('G',5.9,.08,.36,'#a6a89c')]},
    extra(kit){
      const {rod}=kit,skin=colour(kit,'skin'),{metal,crank}=kit.colours,dark=kit.materials.dark,ring=kit.plain('#4a3b2f',{metalness:.45,roughness:.45})
      radial(kit,{x:.55,r:.6,lip:.05,cylinders:9,deep:.45,nose:.25,shaft:.05});airscrew(kit,{x:.32,r:1.63,blades:2,spinner:null,shape:[.075,.12,.1],paint:'#26241f'})
      // The ring before the cylinders gathers the exhaust, then the cowling with its flaps
      turned(kit,[[.62,.52],[.5,.56],[.46,.61],[.5,.665],[.62,.685]],{material:ring,sides:48});turned(kit,[[.62,.68],[.72,.7],[1,.7],[1.2,.66],[1.2,.63],[.72,.66]],{material:kit.colours.cowl,sides:48});gills(kit,{x:1.17,r:[.645,.645],long:.13,open:.02,n:20})
      for(const s of [1,-1]){rod([.72,-.52,s*.46],[1.7,-.6,s*.5],.05,ring,14);rod([1.68,-.598,s*.5],[1.71,-.601,s*.501],.04,dark,12)
        rod([1.3,.16,s*.51],[2.9,.2,s*.47],.028,dark,8);kit.skin(...kit.rings([[2.2,.03,.03,-.62],[2.32,.07,.07,-.62],[3.1,.07,.08,-.62],[3.7,.02,.02,-.58]],{z:s*2.1,around:12,fine:3}),true)}
      fixed(kit,{x:1.3,y:.16,z:.51,long:.12,cal:.0077});fixed(kit,{x:2.24,y:-.62,z:2.1,long:.42,cal:.0077})
      turned(kit,[[1.5,.02],[1.7,.12],[2.3,.13],[2.7,.03]],{y:-.62,material:kit.colours.cowl,sides:20,flat:.8})
      pilot(kit,{a:3.38,b:4.18,w:.31,sill:[.5,.48],floor:-.4,x:3.88,y:.02});canopy(kit,{square:2.3,frame:.013,bars:[.25,.5,.75],s:[[2.98,.24,.07,.58],[3.32,.32,.45,.5],[3.8,.32,.52,.49],[4.24,.29,.46,.47]]})
      kit.skin(...kit.rings([[4.22,.27,.44,.47],[4.6,.24,.32,.45],[5.4,.13,.16,.42],[6.6,.04,.06,.38]],{around:28,fine:4}),true)
      for(const side of [1,-1])kit.skin(...kit.blade(gladLow,{round:.75,side}),true,true)
      const up=(k,z)=>{const [x,,y]=wingAt(gladUp,z,k);return [x,y-.05,z]},low=(k,z)=>{const [x,,y]=wingAt(gladLow,z,k);return [x,y+.05,z]}
      for(const s of [1,-1]){
        const f=([x,y,z])=>[x,y,s*z],S=(a,b,d=.13,t=.04)=>strut(kit,f(a),f(b),d,t,skin),W=(a,b)=>{for(const o of [-.03,.03])rod(f([a[0]+o,a[1],a[2]]),f([b[0]+o,b[1],b[2]]),.006,dark,4)}
        for(const [a,b] of [[.14,.14],[.66,.66]]){S(up(a,3.15),low(b,3.05));W(up(a,1),low(b,3.05));W(up(a,3.15),low(b,.5))}
        W(up(.14,3.15),low(.66,3.05));S([2.05,.5,.36],up(.14,.95),.1,.035);S([2.95,.58,.34],up(.68,.95),.1,.035);S([2.95,.58,.34],up(.14,.95),.08,.03)
        // One leg on each side with the spring inside the wheel
        S([2.05,-.5,.32],[1.85,-1.42,.88],.2,.09);wheel(kit,1.82,-1.47,s*1,.34,.19);kit.add(new T.SphereGeometry(1,20,10).scale(.21,.21,.05).translate(...kit.at(1.82,-1.47,s*1.08)),skin)
        S([7.35,.27,.9],[7.45,-.05,.08],.07,.025);W([7.3,1.1,.03],[7.35,.34,1.15])
      }
      strut(kit,[7.5,-.1,0],[7.68,-.36,0],.08,.05,skin);wheel(kit,7.72,-.42,0,.11,.08);wires(kit,[[2.6,1.4,0],[7.75,1.4,0]]);rod([1.75,1.5,4.2],[1.42,1.5,4.2],.012,metal,6)
      lamps(kit,[2.4,1.49,4.88],[8.3,.3,0])
    },draw(s){flash(s,7.13,.62,.48,.42);lining(s)}
  },
  meteor:{
    L:12.6,span:13.1,seed:47,round:.6,tailRound:.5,scale:125,low:-1.3,high:2.4,around:56,paint:{top:['#5d666a','#4a543f'],under:'#8f9a9d',pattern:'bands',limit:-.02,rise:.35,frame:'#4a543f',spinner:'#2a2d2c',cowl:'#5d666a',side:'#5d666a'},
    body:[[0,.04,.04,-.2],[.05,.12,.13,-.2],[.2,.21,.23,-.19],[.5,.3,.33,-.17],[1.2,.39,.43,-.1],[2.3,.48,.58,-.03],[3.4,.52,.66,0],[4.6,.53,.68,0],[6.4,.52,.67,.01],[8,.44,.58,.06],[9.6,.31,.44,.14],[11,.18,.32,.22],[12.1,.07,.2,.3],[12.45,.02,.06,.33]],holes:[[2.95,4.25,.36,2,-.36,.36]],
    wing:metWing,tail:metStab,
    fins:[{round:.45,s:[[.35,9.6,2.72,0,.06],[.75,10.25,2.12,0,.08],[1.42,10.6,1.75,0,.09],[1.9,10.95,1.3,0,.09],[2.3,11.25,.88,0,.08]]}],
    plan:plan(metWing,metStab,{moves:[[3.3,6.05,.74],[.55,1.4,.76]],elevator:[.14,2.2,.6],step:.8}),
    profile:{cuts:[[[11.75,2.3],[11.75,1.5]],[[11.7,1.3],[11.7,.2]],[[.75,-.42],[2.2,-.5]],[[1.35,.2],[2.65,.24],[2.65,-.2],[1.35,-.18],[1.35,.2]]],lines:[...frames([.6,1.3,2,2.8,4.6,5.4,6.2,7,7.8,8.6,9.4,10.2,11],.75,-.75),[[1.2,.05],[11.4,.32]],[[10.6,.95],[12.3,.95]]]},
    signs:{kind:'raf',wing:[4.7,.45,.62],body:[8.6,.12,.36],letters:[says('YQ',7.55,.12,.5,'#a9423a'),says('E',9.35,.16,.46,'#a9423a')],bands:[{x:10.05,w:.4,colours:['#b9c4a8']}]},
    extra(kit){
      const {rod}=kit,cowl=colour(kit,'cowl'),{metal,crank}=kit.colours,black=kit.materials.black
      pilot(kit,{a:2.97,b:4.23,w:.35,sill:[.5,.52],floor:-.4,x:3.85,y:.06});box(kit,4.12,.66,0,[.05,.36,.36],crank,.1)
      canopy(kit,{square:2.5,frame:.018,bars:[.2,.4,.6,.8],s:[[2.72,.22,.05,.58],[3.1,.34,.42,.5],[3.5,.36,.5,.49],[4.2,.35,.5,.5],[4.75,.28,.36,.55],[5.4,.1,.08,.62]],hoops:[0,1,2,3,4]})
      for(const s of [1,-1])for(const [x,y,z] of [[1.15,-.02,.34],[1.35,-.24,.37]]){ball(kit,x,y,s*z,[.2,.045,.05],black);rod([x-.12,y,s*(z+.015)],[x+.3,y,s*(z+.02)],.022,kit.materials.steel);kit.muzzles.push({at:kit.at(x-.2,y,s*z),way:[1,0,0],cal:.02,kind:'burst'})}
      for(const s of [1,-1]){
        const z=s*2.08,y=-.06
        kit.skin(...kit.rings([[4.23,.47,.47,y],[4.28,.52,.52,y],[4.34,.585,.59,y],[4.55,.62,.63,y],[5.2,.67,.68,y],[6.2,.67,.68,y],[7.3,.58,.6,y],[8.1,.44,.45,y],[8.5,.35,.35,y]],{z,around:44,close:false,fine:4}),true)
        duct(kit,[[4.3,.565],[4.21,.53],[4.2,.49],[4.4,.45],[4.95,.44]],4.95,.44,y,metal,z);turned(kit,[[4.12,.001],[4.18,.1],[4.4,.22],[4.95,.3]],{y,z,material:cowl,sides:28})
        for(let i=0;i<4;i++){const q=(i+.5)*Math.PI/2,d=k=>[4.5,y+Math.cos(q)*k,z+Math.sin(q)*k];rod(d(.22),d(.46),.018,metal,6)}
        duct(kit,[[8.42,.36],[8.56,.33],[8.52,.31],[8,.33]],8,.33,y,crank,z);turned(kit,[[8,.2],[8.3,.16],[8.62,.001]],{y,z,material:crank,sides:24})
        for(const [x,r] of [[4.95,.655],[7.35,.588]])kit.add(new T.TorusGeometry(r+.012,.006,6,44).rotateY(Math.PI/2).translate(...kit.at(x,y,z)),black)
      }
      rod([5.6,.2,-5.7],[5,.2,-5.7],.013,metal,8);strut(kit,[6.6,.64,0],[6.62,1.05,0],.1,.03,cowl,.05);wires(kit,[[6.62,1.02,0],[11.3,2.25,0]]);
      lamps(kit,[6.3,.28,6.53],[12.38,.7,0])
    },draw(s){
      // The engines carry on the bands of the body, so that no colour breaks along their backs
      const {top:c,X,Z,scale}=s,w=4.4*scale;for(const o of [1,-1])c.drawImage(c.canvas,X(4.2),Math.round(Z(.42)),w,1,X(4.2),Z(o*2.08)-.68*scale,w,1.36*scale)
      flash(s,10.85,.6,.6,.42);lining(s)
    }
  },
  e2839:{
    L:7.71,span:8.84,seed:204,round:.5,tailRound:.4,scale:190,low:-1.4,high:2,around:60,open:true,paint:{top:['#564a36','#454f3a'],under:'#c9a227',pattern:'bands',limit:-.22,rise:.35,frame:'#454f3a',cowl:'#564a36',side:'#564a36',spinner:'#2a2d2c'},
    body:[[.03,.3,.3,-.08],[.1,.36,.36,-.08],[.35,.45,.46,-.07],[1,.56,.6,-.03],[1.8,.63,.7,0],[2.7,.65,.74,.02],[3.8,.61,.71,.03],[5,.5,.58,.06],[6,.36,.43,.09],[7,.23,.27,.12],[7.45,.185,.2,.13]],holes:[[1.95,2.95,.42,2,-.34,.34]],
    wing:e28Wing,tail:e28Stab,
    fins:[{round:.4,s:[[.2,5.75,1.75,0,.07],[.6,6,1.62,0,.09],[1.1,6.32,1.36,0,.09],[1.55,6.62,.95,0,.08]]}],
    plan:plan(e28Wing,e28Stab,{moves:[[2.35,4.1,.74],[.7,2.3,.76]],elevator:[.16,1.65,.56],step:.55}),
    profile:{cuts:[[[7.05,1.55],[7.05,.35]],[[2.9,.3],[4.6,.32],[4.6,-.4],[2.9,-.4]]],lines:[...frames([.5,1.1,1.75,3.6,4.3,5,5.7,6.4],.8,-.8),[[.4,.1],[7.2,.18]]]},
    signs:{kind:'raf',wing:[3.4,.45,.42],body:[4.75,.02,.3],letters:[says('P',4.05,.0,.42,'#d8ae22'),says('W4041/G',5.85,.06,.2,'#1a1d1f')]},
    extra(kit){
      const {rod}=kit,cowl=colour(kit,'cowl'),{metal,crank,under}=kit.colours,black=kit.materials.black
      // The air parts behind the open nose and flows around the pilot to the engine
      duct(kit,[[.1,.365],[.01,.335],[0,.3],[.1,.27],[.7,.3]],.7,.3,-.08,metal);box(kit,.42,-.08,0,[.5,.56,.02],black)
      duct(kit,[[7.4,.19],[7.71,.165],[7.69,.145],[7.2,.15]],7.2,.15,.13,crank);kit.add(new T.TorusGeometry(.17,.01,8,30).rotateY(Math.PI/2).translate(...kit.at(7.62,.13,0)),metal)
      pilot(kit,{a:1.97,b:2.93,w:.33,sill:[.53,.55],floor:-.35,x:2.62,y:.02});canopy(kit,{square:2.4,frame:.014,bars:[.2,.5,.8],s:[[1.62,.2,.05,.62],[2,.33,.4,.53],[2.35,.34,.47,.53],[2.85,.32,.45,.55],[3.35,.24,.27,.6],[3.9,.06,.04,.7]],hoops:[0,1,2,3,4]})
      // The short legs with the nose wheel, by which it stood level
      strut(kit,[1.15,-.55,0],[1.08,-1.12,0],.08,.08,metal);wheel(kit,1.05,-1.3,0,.19,.13,'z',.2);box(kit,1.3,-.78,.14,[.5,.32,.015],under);box(kit,1.3,-.78,-.14,[.5,.32,.015],under)
      for(const s of [1,-1]){strut(kit,[3.45,-.42,s*1.15],[3.5,-1.1,s*1.22],.09,.08,metal);wheel(kit,3.52,-1.22,s*1.3,.27,.16);box(kit,3.5,-.78,s*1.36,[.4,.5,.015],under);rod([3.9,-.4,s*1.1],[3.52,-.95,s*1.2],.022,metal,8);box(kit,3.48,-.42,s*.95,[.62,.02,.75],black)}
      rod([3.3,-.13,-3.5],[2.65,-.13,-3.5],.013,metal,8)
      lamps(kit,[3.6,-.05,4.4],[7.55,1.1,0])
    },draw(s){
      for(const c of [s.left,s.right]){c.strokeStyle='#d8ae22';c.lineWidth=s.scale*.04;c.beginPath();c.arc(s.X(4.05),s.Y(0),s.scale*.27,0,7);c.stroke()}
      flash(s,6.55,.62,.42,.42);lining(s)
    }
  },
  lysander:{
    L:9.3,span:15.24,open:true,seed:205,round:.7,tailRound:.5,scale:125,low:-1.2,high:1.9,around:56,paint:{top:['#5a5140','#454f3a'],under:'#a3ada2',pattern:'bands',limit:-.1,rise:.35,frame:'#454f3a',spinner:'#2a2d2c',cowl:'#454f3a',side:'#454f3a'},
    body:[[1.3,.5,.52,0],[1.7,.5,.6,-.02,2.2],[2.3,.47,.66,-.04,2.5],[3.1,.45,.68,-.06,2.7],[4.2,.44,.66,-.06,2.7],[5.3,.4,.6,-.04,2.5],[6.2,.32,.5,.0,2.3],[7.3,.2,.38,.06],[8.3,.1,.26,.11],[8.9,.03,.12,.14]],holes:[[2.62,3.5,.36,.95,-.36,.36],[4.3,5.35,.36,.95,-.33,.33]],
    wing:lysWing,tail:lysStab,
    fins:[{round:.45,s:[[.25,7.1,2,0,.08],[.6,7.5,1.72,0,.09],[1.1,7.82,1.42,0,.09],[1.6,8.15,.95,0,.08]]}],
    plan:plan(lysWing,lysStab,{moves:[[3.6,7.05,.72],[.75,3.5,.76]],elevator:[.14,1.9,.52],cloth:true}),
    profile:{cuts:[[[8.42,1.6],[8.42,-.05]]],lines:[...frames([1.7,2.3],.6,-.8),[[1.4,.12],[5.4,.16]]],ribs:[[[3.2,8.3,-.5],[3.2,8.3,.38],6],[[8.48,9.2,.1],[8.48,9.05,1.45],6]]},soot:[[1.9,-.5,2.6,.2,.13]],
    signs:{kind:'raf',wing:[5.6,.5,.62],body:[6.35,.02,.3],letters:[says('E',5.55,.02,.46,'#9a9f98')]},
    extra(kit){
      const {rod}=kit,skin=colour(kit,'skin'),{metal,crank,under}=kit.colours,dark=kit.materials.dark,pipe=kit.plain('#4a3b2f',{metalness:.45,roughness:.45})
      radial(kit,{x:.5,r:.6,lip:.05,cylinders:9,deep:.5,nose:.25,shaft:.05});airscrew(kit,{x:.3,r:1.68,spinner:[.15,.32,1.4],shape:[.06,.115,.1]})
      turned(kit,[[.6,.52],[.47,.56],[.43,.61],[.47,.665],[.6,.69]],{material:pipe,sides:48});turned(kit,[[.6,.685],[.75,.71],[1.1,.71],[1.32,.67],[1.32,.64],[.75,.67]],{material:kit.colours.cowl,sides:48});gills(kit,{x:1.28,r:[.65,.65],long:.17,open:.04,n:20})
      rod([.8,-.5,.5],[2,-.62,.62],.065,pipe,14);rod([1.98,-.618,.618],[2.02,-.622,.622],.05,dark,12)
      kit.skin(...kit.rings([[.75,.05,.04,-.72],[.85,.1,.08,-.72],[1.8,.12,.1,-.68],[2.4,.03,.03,-.62]],{around:14,fine:3}),true)
      // The pilot sits high before the wing, the observer looks aft under the end of the long hood
      pilot(kit,{a:2.64,b:3.48,w:.35,sill:[.46,.46],floor:-.36,x:3.2,y:.14});tub(kit,[4.32,5.33,.31,[.42,.4],-.3]);airman(kit,{x:4.85,y:.0,way:-1});flexible(kit,{x:5.28,y:.72,rise:.3,guns:2,long:.75,cal:.0077,ring:.24});kit.add(kit.solid(...kit.rings([[3.55,.3,.3,.42],[4.25,.3,.3,.42]],{square:4,around:20,fine:2})),crank)
      canopy(kit,{square:3.4,frame:.014,bars:[.1,.2,.3,.5,.7,.8,.9],s:[[2.32,.34,.05,.5],[2.7,.41,.5,.44],[3.05,.42,.59,.44],[3.7,.41,.61,.44],[4.35,.39,.58,.43],[4.9,.36,.5,.42]]});canopy(kit,{square:3,frame:.014,bars:[.25,.5,.75],s:[[5.36,.28,.22,.44],[5.7,.25,.14,.44],[6.1,.16,.03,.42]]})
      box(kit,3.65,1.05,0,[1.25,.1,.7],skin)
      for(const s of [1,-1]){
        const f=([x,y,z])=>[x,y,s*z],S=(a,b,d,t,e)=>strut(kit,f(a),f(b),d,t,skin,e),u=k=>{const [x,,y]=wingAt(lysWing,3.3,k);return [x,y-.06,3.3]}
        // The bent beam of light metal that carries both wheels, their fairings with a lamp and a gun in each, and the struts of the wing
        S([2.45,-.6,.3],[2.05,-1.55,1.28],.42,.13,.3);S([2.4,-.62,.42],u(.13),.15,.05);S([2.5,-.62,.42],u(.6),.12,.045);
        kit.add(kit.solid(...kit.rings([[1.42,.03,.05,-1.72],[1.5,.13,.24,-1.72],[1.75,.19,.38,-1.72],[2.1,.2,.42,-1.68],[2.6,.15,.3,-1.62],[3.05,.06,.12,-1.55],[3.25,.01,.02,-1.52]],{z:s*1.36,around:28,fine:4})),skin)
        wheel(kit,1.95,-1.9,s*1.36,.36,.2);ball(kit,1.5,-1.72,s*1.36,[.05,.11,.09],kit.colours.lamp)
        kit.add(kit.solid(...kit.blade([[1.5,1.8,.72,-1.55,.1],[2.35,1.88,.55,-1.5,.09]],{round:.12,side:s})),skin);for(const z of [1.75,2.1])turned(kit,[[1.75,.01],[1.82,.06],[2.1,.065],[2.32,.03],[2.42,.05]],{y:-1.63,z:s*z,material:kit.colours.bomb,sides:14})
        rod([8,.36,s*1.2],[8.05,-.05,s*.1],.018,metal,6)
      }
      fixed(kit,{x:1.62,y:-1.42,z:1.36,long:.32,cal:.0077})
      strut(kit,[7.9,-.12,0],[8.15,-.42,0],.09,.05,skin);wheel(kit,8.2,-.5,0,.13,.09);strut(kit,[3.6,1.15,0],[3.62,1.75,0],.08,.03,skin,.05);wires(kit,[[3.62,1.72,0],[8.4,1.55,0]]);lamps(kit,[3.95,1.37,7.58],[9.22,.5,0])
    },draw(s){flash(s,7.75,.62,.5,.45);lining(s)}
  },
  he178:{
    L:7.48,span:7.2,seed:206,round:.4,tailRound:.35,scale:200,low:-1.2,high:1.8,around:60,open:true,paint:{top:['#b4babb'],side:'#bcc2c4',under:'#adb4b6',metal:true,frame:'#8f979a',cowl:'#bcc2c4',spinner:'#8f979a'},
    body:[[.03,.3,.3,-.16],[.12,.335,.335,-.16],[.4,.385,.41,-.13],[1,.44,.5,-.05],[1.7,.46,.56,0],[2.6,.46,.55,.02],[3.8,.45,.52,.02],[5,.38,.42,.03],[6,.29,.31,.05],[6.75,.2,.21,.06]],holes:[[1,1.85,.24,2,-.29,.29]],
    wing:heWing,tail:heStab,
    fins:[{round:.35,s:[[.15,5.5,1.65,0,.07],[.5,5.85,1.5,0,.09],[.95,6.2,1.25,0,.09],[1.3,6.5,.9,0,.08]]}],
    plan:plan(heWing,heStab,{moves:[[1.9,3.35,.74],[.5,1.85,.74]],elevator:[.12,1.22,.58],step:.5}),
    profile:{cuts:[[[6.88,1.3],[6.88,.3]],[[3.5,.1],[4.7,.1],[4.7,-.32],[3.5,-.32],[3.5,.1]]],lines:[...frames([.45,.95,1.9,2.5,3.1,4.3,4.95,5.6,6.2],.7,-.7),[[.4,.02],[6.6,.1]],[[.6,-.32],[6,-.1]]]},
    extra(kit){
      colour(kit,'skin');const {rod}=kit,shine=kit.plain('#bcc2c4',{metalness:.72,roughness:.36,side:T.DoubleSide}),{metal,crank}=kit.colours
      duct(kit,[[.12,.33],[.02,.3],[0,.265],[.1,.24],[.6,.26]],.6,.26,-.16,shine)
      duct(kit,[[6.7,.205],[7.12,.185],[7.1,.165],[6.5,.17]],6.5,.17,.06,crank);turned(kit,[[6.5,.1],[6.75,.08],[7,.001]],{y:.06,material:crank,sides:20})
      pilot(kit,{a:1.02,b:1.83,w:.28,sill:[.33,.37],floor:-.42,x:1.55,y:-.14});canopy(kit,{square:2.3,frame:.013,bars:[.25,.5,.75],s:[[.72,.18,.04,.36],[1.04,.29,.36,.33],[1.4,.3,.43,.34],[1.8,.28,.4,.37],[2.2,.2,.24,.44],[2.7,.05,.03,.55]],hoops:[0,1,2,3,4]})
      // The legs stayed out on the first flight
      for(const s of [1,-1]){strut(kit,[2.55,-.4,s*.3],[2.35,-1.02,s*.68],.09,.07,metal);rod([2.95,-.4,s*.28],[2.42,-.86,s*.6],.02,metal,8);wheel(kit,2.33,-1.05,s*.78,.27,.14);strut(kit,[2.62,-.42,s*.36],[2.42,-.9,s*.7],.34,.014,shine)}
      strut(kit,[6,-.16,0],[6.2,-.42,0],.06,.05,metal);wheel(kit,6.24,-.48,0,.11,.08);rod([2.95,.47,-2.9],[2.35,.47,-2.9],.011,metal,8);lamps(kit,[3.15,.52,3.58],[7.42,.75,0])
    },draw:lining
  },
}
