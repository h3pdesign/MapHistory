import * as T from 'three'
import {airman,airscrew,ball,beside,board,box,canopy,colour,float,gills,lamps,lining,radial,strut,tub,wires} from '../navalPlaneParts.js'

// Fine models of the flying boats from 1930 on. See src/planes/index.js.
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
/**
 * A hull with a V bottom. s: rows of [x, half width, height of the deck, squareness]; b: for each length between two steps rows of [x, height of the chine, height of the keel].
 * With material the bottom has that paint, otherwise the sheets of the sides.
 */
function hull(kit,{s,b},material,z=0){
  const up=26,down=5
  b.forEach((rows,part)=>{
    const from=rows[0][0],to=rows.at(-1)[0],bow=part?0:10,n=Math.ceil((to-from)/.42),xs=[...Array.from({length:bow},(_,i)=>from+i*.1),...Array.from({length:n+1},(_,i)=>lerp(from+bow*.1,to,i/n))]
    const rings=xs.map(x=>{
      const [,w,top,n]=curve(s,x),[,low,keel]=curve(rows,x),side=t=>Array.from({length:down+1},(_,i)=>{const u=i/down;return [x,keel+(low-keel)*u**1.15,z+t*w*u]})
      return [Array.from({length:up+1},(_,i)=>{const q=i/up*Math.PI,c=Math.cos(q);return [x,low+(top-low)*Math.sin(q)**(2/n),z+w*Math.sign(c)*Math.abs(c)**(2/n)]}),side(-1).reverse(),side(1)]
    })
    const shell=[[],[]],index=[[],[]]
    const put=(k,line)=>{const at=shell[k].length;shell[k].push(...line);return at}
    for(let l=0;l<3;l++){const k=l&&material?1:0,n=rings[0][l].length;rings.forEach((r,i)=>{const at=put(k,r[l]);if(i)for(let j=0;j<n-1;j++){const o=at-n;index[k].push(o+j,o+j+1,at+j+1,o+j,at+j+1,at+j)}})}
    // The ends are closed, at a step only as far as the bottom behind it
    for(const [r,turn] of [[rings[0],0],[rings.at(-1),1]]){
      const step=turn?part<b.length-1:part>0,[x,low]=r[2].at(-1),line=step?[...r[1],...r[2],[x,low+.35,r[2].at(-1)[2]*.96],[x,low+.35,r[1][0][2]*.96]]:r.flat(),k=material?1:0,
        at=put(k,line),m=put(k,[[line[0][0],(line[0][1]+r[1].at(-1)[1])/2,z]]);for(let j=0;j<line.length;j++){const i=(j+1)%line.length;index[k].push(...turn?[at+j,at+i,m]:[at+i,at+j,m])}
    }
    kit.skin(shell[0],index[0]);if(material)kit.add(kit.solid(shell[1],index[1]),material)
  })
}
/** Two pilots behind their glass. s: rows of [x, half width, height of the glass above the deck]; seat below the deck. */
function bridge(kit,shape,{s,seat=.5,square=2.8,bars=[.12,.25,.38,.5,.62,.75,.88],apart=.42}){
  const rows=s.map(([x,w,h])=>[x,w,h,deck(shape,x,w)-.03]),a=rows[0],b=rows.at(-1),w=Math.min(a[1],b[1])*.97,sill=[a,b].map(r=>deck(shape,r[0],w)-.03),floor=Math.min(...sill)-1
  tub(kit,[a[0]+.1,b[0]-.05,w,sill,floor],'crank');colour(kit,'suit');kit.colours.suit=kit.plain('#232b3d',{roughness:.9})
  const x=lerp(a[0],b[0],.72),y=deck(shape,x,w)-seat;board(kit,{x:x-.72,y:sill[0]-.08,w:w*.8,h:.36,stick:false})
  for(const o of [1,-1]){const k=beside(kit,o*apart);airman(k,{x,y,vest:false,cap:'#1c2333'});k.rod([x-.62,y-.1,0],[x-.48,y+.22,0],.02,kit.materials.black);k.rod([x-.5,y+.24,-.15],[x-.5,y+.24,.15],.016,kit.materials.black)}
  canopy(kit,{s:rows,square,bars,frame:.018})
}
/** Struts, cowlings and gills shine like the sheets of the hull. */
function polished(kit){colour(kit,'skin');const {side,under}=kit.form.paint;for(const k of ['skin','cowl'])kit.colours[k]=kit.plain(k==='skin'?side:under,{metalness:.72,roughness:.36,side:T.DoubleSide});return kit.colours.skin}
/** Engines on both sides, each [x of the cowling, y, z]. r: radius of the opening, l: length of the nacelle, drop: how far its end sinks. */
function engines(kit,list,{r,l,prop,rows=1,cylinders=9,blades=3,wide=1.16,tail=0,cowl=1.15}){
  const pipe=kit.plain('#4a3d34',{metalness:.45,roughness:.45}),R=r*wide
  for(const [x,y,z0] of list)for(const s of [1,-1]){
    const z=s*z0
    kit.skin(...kit.rings([[x,r*1.05,r*1.05,y],[x+.1,R*.985,R*.985,y],[x+.3,R,R,y],[x+cowl,R*.98,R*.98,y],[x+cowl+.02,R*.88,R*.88,y],[x+l*.5,R*.84,R*.86,y+tail*.3],[x+l*.8,R*.5,R*.5,y+tail*.8],[x+l,.03,.05,y+tail]],{z,around:36,close:'tail',fine:4}),true)
    radial(kit,{x,y,z,r,rows,cylinders,deep:.6,lip:.05});airscrew(kit,{x:x-.24,y,z,r:prop,blades,spinner:null,shape:[.05,.125,.1]})
    gills(kit,{x:x+cowl-.06,y,z,r:[R*.985,R*.985],long:.2,open:.05,n:20,skip:[[.44,.56]]})
    // Exhaust to the outside, oil cooler below, intake above
    kit.rod([x+cowl-.05,y-R*.55,z+s*R*.72],[x+cowl+.85,y-R*.6,z+s*R*.78],.085,pipe,14);kit.rod([x+cowl+.83,y-R*.6,z+s*R*.78],[x+cowl+.86,y-R*.6,z+s*R*.78],.07,kit.materials.dark,14)
    for(const [o,h] of [[1,.09],[-1,.11]]){kit.skin(...kit.rings([[x+.42,.15,h,y+o*R*1.02],[x+.6,.17,h,y+o*R*1.03],[x+cowl+.5,.13,h*.8,y+o*R*.95],[x+cowl+1.1,.03,.03,y+o*R*.8]],{z,around:14,fine:3}),true);box(kit,x+.415,y+o*R*1.04,z,[.02,h*1.1,.22],kit.materials.dark)}
  }
}
/** A point of a wing, k along its chord. */
const wingAt=(rows,z,k)=>{const i=Math.max(1,rows.findIndex(r=>r[0]>=z)),[a,b]=[rows[i-1],rows[i]],u=(z-a[0])/(b[0]-a[0]);return [lerp(a[1],b[1],u)+lerp(a[2],b[2],u)*k,z,lerp(a[3],b[3],u)]}
/** A float under each wing on two struts with wires. x of its bow, l its length, y of its keel. */
function pontoons(kit,{x,y,z,l,r,material}){
  const at=k=>x+l*k,m=kit.colours.skin,high=d=>wingAt(kit.form.wing,z+d,.4)[2]-.05
  float(kit,{z,material:material||m,over:material&&m,s:[[x,.05,y+r*1.5,y+r*1.35,y+r*1.2],[at(.08),r*.55,y+r*1.95,y+r*.95,y+r*.5],[at(.3),r,y+r*2.15,y+r*.75,y+r*.03],[at(.55),r,y+r*2.1,y+r*.75,y],[at(.555),r*.98,y+r*2.1,y+r*.85,y+r*.2],[at(.8),r*.6,y+r*1.9,y+r*1.2,y+r*.75],[x+l,.04,y+r*1.7,y+r*1.55,y+r*1.45]]})
  for(const s of [1,-1]){for(const k of [.28,.62])strut(kit,[at(k),y+r*2,s*z],[at(k)-.1,high(0),s*z],.2,.07,m);for(const o of [-1,1])for(const k of [.28,.62])kit.rod([at(k),y+r*2,s*z],[at(k)-.1,high(o*1.9),s*(z+o*1.9)],.011,kit.materials.dark,5);kit.rod([at(.28),y+r*2,s*z],[at(.62)-.1,high(0),s*z],.011,kit.materials.dark,5)}
}
/** The short wings low on the hull that hold it level on the water and take fuel. */
const seaWings=(kit,rows,material)=>{for(const side of [1,-1])kit.add(kit.solid(...kit.blade(rows,{round:.7,side})),material)}
/** Lines of the wing and the tail: ribs, spars, and the gaps before the parts that move, each [first z, last z, place on the chord]. */
function plan(wing,tail,{moves,elevator,step=1.1}){
  const at=(...of)=>wingAt(...of).slice(0,2),gap=rows=>([a,b,k])=>[at(rows,a,1),at(rows,a,k),at(rows,b,k),at(rows,b,1)],end=rows=>rows.at(-1)[0]-.5
  const spar=(rows,k)=>rows.map(r=>at(rows,Math.min(r[0],end(rows)),k)),chords=(rows,n)=>Array.from({length:Math.floor(end(rows)/n)},(_,i)=>[at(rows,(i+1)*n,.02),at(rows,(i+1)*n,.98)])
  return {cuts:[...moves.map(gap(wing)),gap(tail)(elevator)],lines:[...[.12,.36,.62].map(k=>spar(wing,k)),...[.12,.36].map(k=>spar(tail,k)),...chords(wing,step),...chords(tail,step*.8)]}
}
/** Lines of the sides: frames and stringers with their rivets. */
const profile=(from,to,step,levels,cuts)=>({cuts,lines:[...Array.from({length:Math.floor((to-from)/step)},(_,i)=>[[from+i*step,3.2],[from+i*step,-4]]),...levels.map(p=>p[0][0]!==undefined?p:[[from,p[0]],[to,p[1]]])]})
/** Letters on the wing, on top to starboard and below to port, with their heads to the front. */
function wingText({top,below,X,Z,scale},text,x,z,h,ink='#1c2024'){
  for(const [c,s] of [[top,1],[below,-1]]){c.save();c.translate(X(x),Z(s*z));if(s>0)c.scale(1,-1);c.rotate(-Math.PI/2);c.fillStyle=ink;c.font=`bold ${h*scale*1.36}px "Arial Narrow","Liberation Sans Narrow",Arial,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(text,0,0);c.restore()}
}
/** Paint of the bottom that runs up the sides to the water line: [x, y] from bow to stern. */
function bottom({left,right,X,Y},line,paint=navy){for(const c of [left,right]){const high=c.canvas.height;c.fillStyle=paint;c.beginPath();c.moveTo(X(line[0][0]),high);for(const [x,y] of line)c.lineTo(X(x),Y(y));c.lineTo(X(line.at(-1)[0]),high);c.fill()}}
/** The flag of the United States on both sides, its stars to the bow. */
function flag({left,right,X,Y,scale},x,y,h){
  for(const c of [left,right]){
    for(let i=0;i<13;i++){c.fillStyle=i%2?'#e9e8e2':'#a3271f';c.fillRect(X(x),Y(y)+i*h/13*scale,h*1.8*scale,h/13*scale+1)}
    c.fillStyle='#22335c';c.fillRect(X(x),Y(y),h*.75*scale,h*7/13*scale);c.fillStyle='#e9e8e2';for(let i=0;i<24;i++)c.fillRect(X(x+h*(.06+i%6*.12)),Y(y-h*(.06+(i/6|0)*.13)),h*.05*scale,h*.05*scale)
  }
}
/** The ring of the direction finder on its foot. */
const ringLoop=(kit,x,y)=>new T.TorusGeometry(.24,.028,10,30).translate(...kit.at(x,y+.26,0))
const says=(text,x,y,h,colour='#1c2024')=>({text,x,y,h,colour}),navy='#263441'
// The hull draws all of the body. This keel plank inside it only tells how deep the boat is.
const plank=(x,y)=>[[x,.05,.9,y+.9],[x+1,.05,.9,y+.9]]

/** The narrow end of the bottom behind the first step, with a sharp stern. */
const stern=(from,to,w,top,chine,keel)=>({s:[[from,w,top,3],[lerp(from,to,.45),w*.76,top+.08,3],[lerp(from,to,.8),w*.32,top+.25,3],[to,.04,top+.3,3]],b:[[[from,chine,keel],[lerp(from,to,.5),chine+.05,keel+.07],[to,chine+.2,keel+.27]]]})
const aerial=(kit,x,y,z=.4)=>{kit.rod([x,y-.1,z],[x,y+.32,z],.014,kit.materials.dark);kit.rod([x,y+.32,z],[x-.45,y+.32,z],.014,kit.materials.dark)}
/** Hinges of the ailerons at the given places along the span. */
const hinges=(kit,...list)=>{for(const z of list)for(const s of [1,-1]){const [x,,y]=wingAt(kit.form.wing,z,.76);box(kit,x,y-.07,s*z,[.3,.07,.03],kit.colours.skin)}}

const m130={s:[[0,.1,.62,2.2],[.3,.62,.95,2.4],[1,1.1,1.12,2.7],[2.4,1.5,1.34,3],[4.4,1.75,1.74,3.2],[7,1.83,1.84,3.2],[13,1.8,1.84,3.2],[17,1.45,1.8,2.9],[21,.92,1.78,2.5],[25,.45,1.82,2.2],[27.4,.1,1.8,2]],
  b:[[[0,.45,.4],[.3,.2,-.3],[1,-.15,-1],[2.4,-.65,-1.65],[4.4,-1.05,-1.98],[7,-1.25,-2.08],[12.6,-1.25,-2.08]],[[12.6,-1,-1.6],[16,-.7,-1.2],[19.5,-.1,-.5],[23,.75,.4],[27.4,1.6,1.5]]]}
const b314={s:[[0,.1,.35,2],[.3,.75,.95,2.2],[1.2,1.35,1.3,2.5],[2.6,1.72,1.62,2.7],[4.8,1.9,2.5,2.7],[7,1.93,2.64,2.7],[14,1.92,2.64,2.7],[19,1.6,2.58,2.6],[25,.95,2.48,2.3],[29.5,.45,2.42,2.1],[31.9,.1,2.35,2]],
  b:[[[0,.15,.1],[.3,-.1,-.6],[1.2,-.55,-1.4],[2.6,-1.05,-2.05],[5,-1.45,-2.42],[8,-1.65,-2.52],[14.4,-1.65,-2.52]],[[14.4,-1.4,-2.05],[18,-1.05,-1.6],[22,-.3,-.75],[27,.95,.5],[31.9,2.05,1.95]]]}
const empire={s:[[0,.1,.95,2],[.3,.5,1.35,2.3],[1.2,1,1.62,2.7],[2.3,1.28,1.86,3],[4.1,1.5,2.5,3],[6,1.54,2.6,3],[12,1.52,2.6,3],[17,1.15,2.56,2.7],[22,.6,2.54,2.3],[26.6,.1,2.5,2]],
  b:[[[0,.6,.5],[.3,.25,-.3],[1.2,-.5,-1.3],[2.6,-1.15,-2.05],[4.5,-1.6,-2.36],[7,-1.75,-2.42],[11.4,-1.75,-2.42]],[[11.4,-1.5,-2],[15,-1.1,-1.55],[19,-.1,-.5],[23,1.05,.8],[26.6,2.15,2.05]]]}
const s42={s:[[0,.1,.45,2],[.3,.5,.75,2.4],[1.2,.98,.95,3],[2.5,1.3,1.12,3.6],[4.2,1.48,1.4,3.8],[6,1.52,1.42,3.8],[11,1.48,1.42,3.8],[14,1.05,1.36,3.2],[17.5,.5,1.28,2.5],[20.4,.1,1.2,2]],
  b:[[[0,.3,.2],[.3,.05,-.35],[1.2,-.35,-.95],[2.5,-.7,-1.35],[4.5,-.95,-1.52],[9.2,-.95,-1.52]],[[9.2,-.7,-1.1],[12,-.45,-.8],[15,.1,-.3],[18,.65,.45],[20.4,1.05,1]]]}
const m130Wing=[[0,8.4,6.3,2.72,.17],[11,8.9,5.8,2.86,.15],[19.8,10.9,2.3,3.22,.1]],m130Tail=[[0,22.5,3.5,2.72,.11],[2,22.6,3.3,2.72,.11],[6,23.5,2,2.72,.09]]
const b314Wing=[[0,8.6,8.6,1.75,.19],[9.6,9.6,6.4,2.35,.17],[23.15,12.3,2.5,3.6,.1]],b314Tail=[[0,26.2,4.1,2.6,.11],[3,26.4,3.8,2.68,.11],[7.6,27.5,2.3,2.85,.09]]
const empireWing=[[0,6.3,6.1,2.02,.18],[8,7.75,4.15,2.36,.16],[17.35,9.5,1.9,2.78,.1]],empireTail=[[0,21.4,3.5,2.3,.11],[2.4,21.8,3,2.4,.11],[5.6,22.7,1.7,2.55,.09]]
const s42Wing=[[0,5.5,4.4,3,.16],[8.5,5.6,4.3,3.05,.15],[17.4,7.2,1.8,3.25,.1]],s42Tail=[[0,16.8,2.8,1.95,.1],[2.4,16.9,2.7,1.95,.1],[4.6,17.4,1.9,1.95,.08]]
export const flyingBoats={
  m130:{
    L:27.7,span:39.6,round:1.7,tailRound:.9,scale:60,low:-2.4,high:6.2,seed:130,paint:{top:['#bfc8cc'],side:'#bfc8cc',under:'#b4bdc2',frame:'#8d979c',metal:true,
      more(c){bottom(c,[[0,0],[2,-.6],[5,-.8],[13,-.75],[20,.05],[24,1]]);wingText(c,'NC14716',11.75,13,1.8)}},
    body:plank(9,-2.08),holes:[[2.62,4.05,.6,3,-.98,.98]],wing:m130Wing,tail:m130Tail,
    fins:[{round:1.1,s:[[1.6,20.6,6.6,0,.07],[2.3,22,5.5,0,.1],[3.6,23.1,4.45,0,.1],[5.7,24.4,2.7,0,.08]]}],engines:[],
    plan:plan(m130Wing,m130Tail,{moves:[[11.2,18.9,.74],[1.1,11,.8]],elevator:[.35,5.6,.6]}),
    profile:profile(1,24,.92,[[1.25,1.75],[.9,1.5],[.1,1.2],[-.45,.3]],[[[25.25,6],[25.25,1.8]],[[25.25,3],[26,3],[26,4.6],[25.25,4.6]],[[14.7,1.2],[15.5,1.2],[15.5,-.35],[14.7,-.35],[14.7,1.2]]]),
    windows:[{x:5.6,y:.62,n:4,step:1,w:.52,h:.44},{x:10.3,y:.62,n:4,step:1.05,w:.52,h:.44},{x:16.5,y:.8,n:2,step:1.1,w:.42,h:.4},{x:1.7,y:.55,w:.34,round:true}],
    signs:{letters:[says('PAN AMERICAN AIRWAYS SYSTEM',10.2,1.22,.34),says('CHINA CLIPPER',3.5,.12,.26),says('NC14716',25.3,4.2,.42)]},
    extra(kit){
      const {rod}=kit,dark=kit.plain(navy),skin=polished(kit),black=kit.materials.dark
      hull(kit,m130,dark);hull(kit,stern(12.6,20.6,1.72,-.2,-1.1,-1.82),dark)
      bridge(kit,m130,{s:[[2.6,.95,.06],[3.1,1.02,.52],[3.55,1.05,.62],[4.1,1.05,.52]]})
      // The hull rises to the wing
      kit.skin(...kit.rings([[4.1,.95,.4,1.72],[5.5,.98,.62,1.75],[7.4,1,.95,1.85],[9,1,1.1,1.9],[13.5,.95,1,1.85],[16.6,.55,.5,1.68],[18.6,.06,.08,1.75]],{square:2.6,around:30}),true)
      engines(kit,[[6.5,2.74,3.6],[6.7,2.82,8]],{r:.6,l:5.4,prop:1.75,rows:2,cylinders:7})
      seaWings(kit,[[1.2,8.7,5,-.95,.2],[3.2,8.9,4.7,-.78,.19],[4.9,9.4,3.9,-.62,.16]],dark)
      for(const s of [1,-1]){
        for(const a of [9.8,12.2])strut(kit,[a,-.5,s*4],[a+.1,2.55,s*6.1],.3,.1,skin)
        rod([10,-.42,s*4.05],[12.3,2.5,s*6.08],.02,black);rod([12.2,-.42,s*4.05],[10,2.5,s*6.08],.02,black)
        strut(kit,[24,1.45,s*.35],[24.3,2.62,s*3.1],.16,.05,skin);strut(kit,[25.2,1.6,s*.25],[25.2,2.65,s*3.1],.12,.05,skin)
        rod([24.3,2.8,s*3.2],[25,4.9,s*.05],.012,black,6)
      }
      hinges(kit,12.8,15.2,17.6)
      wires(kit,[[4.6,2.6,0],[24.6,5.6,0]],[[4.6,2.6,0],[13.4,3.1,8]]);rod([4.6,2,0],[4.6,2.65,0],.025,skin);aerial(kit,1.7,1.2)
      kit.add(ringLoop(kit,5.4,2.5),skin);lamps(kit,[11.6,3.22,19.72],[27.42,1.78,0])
    },draw:lining
  },
  b314:{
    L:32.3,span:46.3,round:1.8,tailRound:.9,scale:52,low:-2.8,high:7,seed:314,paint:{top:['#c4cbce'],side:'#c4cbce',under:'#b9c1c5',frame:'#8d979c',metal:true,
      more(c){bottom(c,[[0,-.35],[2,-.85],[6,-1.1],[15,-1.05],[22,-.2],[27,1.05]]);flag(c,1.25,.85,.62);wingText(c,'NC18603',13.6,14.6,2.4)}},
    body:plank(11,-2.52),holes:[[2.85,4.75,.7,4,-1.12,1.12]],wing:b314Wing,tail:b314Tail,
    fins:[{round:1,s:[[1.9,24.6,7.4,0,.07],[2.8,26.2,5.6,0,.1],[4.4,27.5,4.1,0,.1],[6.5,28.9,2.5,0,.08]]},{z:6.3,round:.9,start:.5,bare:true,s:[[1.7,27.8,2.5,0,.08],[2.8,27.2,3.4,0,.1],[4.4,27.6,3,0,.1],[5.8,28.3,1.9,0,.08]]}],engines:[],
    plan:plan(b314Wing,b314Tail,{moves:[[12.6,22,.76],[2,12.4,.8]],elevator:[.5,7,.6],step:1.25}),
    profile:profile(1,28,1.05,[[2.1,2.3],[1.2,2.05],[.45,1.6],[-.75,.7]],[[[29.5,7],[29.5,2.2]],[[29.5,3.4],[30.3,3.4],[30.3,5],[29.5,5]],[[13.2,.5],[14.1,.5],[14.1,-1.1],[13.2,-1.1],[13.2,.5]]]),
    windows:[{x:6.6,y:-.1,n:6,step:1.05,w:.56,h:.48},{x:15,y:.05,n:5,step:1.1,w:.52,h:.46},{x:21.4,y:.75,n:2,step:.95,w:.42,h:.4},{x:5.6,y:1.75,n:2,step:.85,w:.5,h:.4}],
    signs:{letters:[says('PAN AMERICAN AIRWAYS SYSTEM',13.2,1.05,.44),says('YANKEE CLIPPER',5.1,.72,.3),says('NC18603',30.05,4.7,.4)]},
    extra(kit){
      const {rod}=kit,dark=kit.plain(navy),skin=polished(kit)
      hull(kit,b314,dark);hull(kit,stern(14.4,23.4,1.8,-.6,-1.5,-2.26),dark)
      bridge(kit,b314,{s:[[2.8,1.1,.06],[3.3,1.2,.42],[3.8,1.25,.6],[4.3,1.25,.62],[4.8,1.2,.45]],apart:.5})
      kit.skin(...kit.rings([[4.6,1.15,.3,2.35],[5.5,1.1,.32,2.42],[8,1.05,.35,2.46],[14,.9,.35,2.45],[18,.3,.2,2.42],[19.5,.04,.04,2.45]],{around:26}),true)
      engines(kit,[[7.1,2.02,4.6],[7.7,2.34,9.6]],{r:.67,l:6,prop:2.15,rows:2,cylinders:7,cowl:1.3})
      seaWings(kit,[[1.3,9,6.6,-1.3,.2],[3.6,9.5,5.7,-1.08,.19],[5.8,10.3,4.4,-.88,.16]],dark)
      // The dome of the navigator, the ring of the direction finder and the aerials
      ball(kit,9.4,2.78,0,[.42,.26,.36],kit.materials.glass);kit.add(ringLoop(kit,6.6,2.8),skin);aerial(kit,2,1.45)
      hinges(kit,14.5,17.5,20.5)
      rod([5.6,2.7,0],[5.6,3.35,0],.03,skin);wires(kit,[[5.6,3.3,0],[29.2,6.4,0]],[[5.6,3.3,0],[15.2,3.1,14]],[[5.6,3.3,0],[15.2,3.1,-14]])
      for(const s of [1,-1])for(const x of [10,13])box(kit,x,-.72,s*5.2,[.3,.12,.06],skin)
      for(const s of [1,-1])for(const o of [.13,-.13])rod([29.45,1.5,s*(6.3+o)],[29.5,5.3,s*(6.3+o*.6)],.012,kit.materials.dark,5)
      lamps(kit,[13.1,3.6,23.08],[32,2.35,0])
    },draw:lining
  },
  empire:{
    L:26.8,span:34.7,round:1.3,tailRound:.8,scale:66,low:-2.7,high:7.2,seed:23,paint:{top:['#c9ced0'],side:'#c9ced0',under:'#bcc3c6',frame:'#939b9f',metal:true,more(c){wingText(c,'G-ADHL',10.5,11.2,1.9)}},
    body:plank(8,-2.42),holes:[[2.35,4.4,.9,4,-.97,.97]],wing:empireWing,tail:empireTail,
    fins:[{round:1.2,s:[[1.7,18.6,8,0,.06],[2.7,20.6,5.9,0,.09],[4,21.9,4.6,0,.1],[6.6,23.9,2.4,0,.08]]}],engines:[],
    plan:plan(empireWing,empireTail,{moves:[[10,16.7,.76],[1.7,9.8,.72]],elevator:[.4,5.1,.58]}),
    profile:profile(.9,22,.78,[[2,2.1],[1.05,1.7],[-.1,1],[-.95,.2]],[[[24.35,7],[24.35,2.1]],[[24.35,3],[24.95,3],[24.95,4.4],[24.35,4.4]],[[14.1,1.35],[14.95,1.35],[14.95,-.35],[14.1,-.35],[14.1,1.35]],[[4.5,.6],[5.2,.6],[5.2,-1],[4.5,-1],[4.5,.6]]]),
    windows:[{x:6.1,y:.42,n:4,step:1,w:.6,h:.46},{x:10.6,y:.62,n:4,step:.86,w:.62,h:.44},{x:15.9,y:.75,n:3,step:1,w:.5,h:.42},{x:2.4,y:-.05,n:3,step:.75,w:.36,round:true}],
    signs:{letters:[says('IMPERIAL AIRWAYS',9.2,1.45,.42),says('G-ADHL',19.3,1.5,.8),says('CANOPUS',2.7,.95,.28)]},
    extra(kit){
      const {rod}=kit,skin=polished(kit)
      hull(kit,empire);hull(kit,stern(11.4,18.2,1.46,-.7,-1.62,-2.2))
      bridge(kit,empire,{s:[[2.3,.92,.06],[2.75,1,.4],[3.3,1.05,.58],[3.9,1.05,.55],[4.45,1,.4]],apart:.42,seat:.72})
      engines(kit,[[4.95,2.18,3.4],[5.75,2.36,7.6]],{r:.6,l:4.9,prop:1.9})
      pontoons(kit,{x:7.7,y:-.35,z:12.6,l:4.5,r:.42})
      kit.add(ringLoop(kit,6.4,2.65),skin);aerial(kit,1.5,1.7,.25);rod([5.4,2.5,0],[5.4,3.3,0],.028,skin);wires(kit,[[5.4,3.25,0],[24.1,6.55,0]],[[5.4,3.25,0],[11,2.7,14]],[[5.4,3.25,0],[11,2.7,-14]])
      // The hatch for the ropes in the bow
      box(kit,1,1.56,0,[.6,.05,.5],skin,-.27);hinges(kit,11.5,13.6,15.7);lamps(kit,[10.3,2.78,17.28],[26.62,2.5,0])
    },draw:lining
  },
  s42:{
    L:20.6,span:34.8,round:1.6,tailRound:.6,scale:66,low:-1.8,high:4.4,seed:42,paint:{top:['#bcc5c9'],side:'#bcc5c9',under:'#b1babf',frame:'#8d979c',metal:true,more(c){bottom(c,[[0,-.05],[2,-.5],[5,-.62],[10,-.58],[15,0],[18,.6]]);wingText(c,'NC823M',8.2,11.8,1.7)}},
    body:plank(7,-1.52),holes:[[2.35,3.85,.35,3,-.92,.92]],wing:s42Wing,tail:s42Tail,
    fins:[{z:2.4,round:.7,start:.35,s:[[1.15,17.5,1.9,0,.08],[2,17,2.7,0,.1],[3,17.2,2.4,0,.1],[3.85,17.7,1.6,0,.08]]}],engines:[],
    plan:plan(s42Wing,s42Tail,{moves:[[9,16.5,.76],[1,8.8,.76]],elevator:[.25,4.2,.6],step:1}),
    profile:profile(.9,16,.8,[[1.05,1.15],[.1,.85],[-.3,.3]],[[[18.65,4],[18.65,1.15]],[[13.2,1],[14,1],[14,-.3],[13.2,-.3],[13.2,1]]]),
    windows:[{x:4.9,y:.5,n:8,step:.95,w:.5,h:.42},{x:1.5,y:.42,w:.3,round:true}],
    signs:{letters:[says('PAN AMERICAN AIRWAYS',8.4,1,.26),says('NC823M',18.05,3,.3)]},
    extra(kit){
      const {rod}=kit,dark=kit.plain(navy),skin=polished(kit),black=kit.materials.dark
      hull(kit,s42,dark);hull(kit,stern(9.2,15.2,1.4,-.1,-.82,-1.32),dark)
      bridge(kit,s42,{s:[[2.3,.9,.06],[2.75,.96,.42],[3.2,.98,.55],[3.9,.98,.45]],apart:.4})
      // The pylon under the wing
      kit.skin(...kit.rings([[4.9,.05,.3,1.7],[5.4,.4,.75,2.1],[6.6,.52,.85,2.2],[8.8,.42,.85,2.2],[10.2,.2,.72,2.05],[11.6,.03,.3,1.6]],{square:3,around:26}),true)
      engines(kit,[[3.7,3,2.9],[3.75,3.03,6.6]],{r:.6,l:4.3,prop:1.75})
      for(const s of [1,-1]){
        for(const [a,b] of [[6.4,6.5],[8.5,8.6]]){strut(kit,[a,.6,s*1.45],[b,2.82,s*5.9],.24,.085,skin);strut(kit,[a,1.3,s*1.2],[b,2.8,s*2.4],.16,.06,skin)}
        rod([6.4,.7,s*1.5],[8.6,2.8,s*5.85],.016,black,6);rod([8.5,.7,s*1.5],[6.5,2.8,s*5.85],.016,black,6)
        for(const [a,z] of [[17.3,2.4],[18.6,2.4],[17.6,.12]])strut(kit,[a,1.05,s*.3],[a+.1,1.88,s*z],.13,.045,skin)
        rod([17.6,2.05,s*.2],[17.6,3.3,s*2.36],.012,black,6);rod([18.2,1.2,s*.25],[17.5,1.3,s*2.36],.012,black,6)
      }
      pontoons(kit,{x:5.7,y:-.55,z:9.7,l:4,r:.36,material:dark})
      hinges(kit,10.5,12.7,14.9);aerial(kit,1.4,1.05,.3);kit.add(ringLoop(kit,4.6,1.5),skin)
      rod([4.3,1.4,0],[4.3,2.05,0],.022,skin);wires(kit,[[7.4,3.35,0],[17.8,3.75,2.4]],[[7.4,3.35,0],[17.8,3.75,-2.4]]);lamps(kit,[7.9,3.25,17.33],[20.42,1.2,0])
    },draw:lining
  }
}
