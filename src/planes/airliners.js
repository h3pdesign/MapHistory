import * as T from 'three'
import {airman,airscrew,ball,beside,board,box,colour,gills,lamps,lining,radial,sheet,strut,wheel,wires} from '../navalPlaneParts.js'

// Fine models of the airliners from 1930 on. See src/planes/index.js.
const lerp=(a,b,k)=>a+(b-a)*k,both=[1,-1]
/** The half width of the body at x and y, read from the very shape that src/planeModel.js draws. */
function hull(kit){
  if(kit.hull)return kit.hull
  const {body,square=2,around:n=36}=kit.form,[points]=kit.rings(body,{square,around:n}),rows=[]
  for(let i=0;i+n<=points.length;i+=n)rows.push(points.slice(i,i+n))
  const across=(row,y)=>{for(let i=-n/4;i<n/4;i++){const a=row[(i+n)%n],b=row[(i+1+n)%n];if(y>=a[1]&&y<=b[1])return lerp(a[2],b[2],(y-a[1])/(b[1]-a[1]||1))}return 0}
  const wide=(x,y)=>{const r=Math.max(1,rows.findIndex(q=>q[0][0]>=x)),[a,b]=[rows[r-1],rows[r]];return lerp(across(a,y),across(b,y),(x-a[0][0])/(b[0][0]-a[0][0]))}
  return kit.hull=Object.assign(wide,{rows})
}
/** Windows of the cabin on both sides: rows of [x of the first, y, width, height, how many, distance]. */
function panes(kit,rows,frame=colour(kit,'metal')){
  const wide=hull(kit),points=[],index=[],glass=kit.plain('#1d2a30',{roughness:.08,metalness:.35,side:T.DoubleSide})
  for(const [x0,y,w,h,n=1,step=1,only] of rows)for(let i=0;i<n;i++)for(const s of only?[only]:both){
    const x=x0+i*step,at=(u,v)=>[x+u*w/2,y+v*h/2,s*(wide(x+u*w/2,y+v*h/2)+.006)],first=points.length
    for(const v of [-1,-.33,.33,1])points.push(at(-1,v),at(1,v))
    for(let k=first;k<first+6;k+=2)index.push(k,k+1,k+3,k,k+3,k+2)
    const edge=[[-1,-1],[1,-1],[1,1],[-1,1]].map(p=>at(...p));edge.forEach((p,k)=>kit.rod(p,edge[(k+1)%4],.012,frame,5))
  }
  kit.add(kit.solid(points,index),glass)
}
/** Glass of the pilots in the band that form.holes cuts from the body, with posts at the places x and bars between two points, and the crew behind it. */
function lookout(kit,{posts,bars=[],crew:[cx,cy,cz],panel,frame=.016}){
  const wide=hull(kit),[[x0,x1,y0,y1]]=kit.form.holes,rows=hull(kit).rows.filter(r=>r[0][0]>x0-.25&&r[0][0]<x1+.2),n=rows[0].length,m=kit.materials.frame,index=[]
  for(let r=0;r<rows.length-1;r++)for(let i=0;i<n/2;i++){const a=r*n+i,b=a+1;if(rows[r][i][1]>y0-.12||rows[r+1][i+1][1]>y0-.12)index.push(a,b,b+n,a,b+n,a+n)}
  const inner=rows.flat().map(([x,y,z])=>[x+.012,y-.012,z*.985]);kit.add(kit.solid(inner,index),kit.materials.glass)
  for(const s of both){
    for(const y of [y0,y1]){let last;for(let i=0;i<=12;i++){const x=lerp(x0,x1,i/12),z=wide(x,y);if(z>.02){const p=[x,y,s*z];kit.rod(last||[x-.02,y,0],p,frame,m,6);last=p}}}
    for(const x of posts){let last;for(let i=0;i<=4;i++){const y=lerp(y0,y1,i/4),z=wide(x,y),p=[x,y,s*z];if(last&&z>.02)kit.rod(last,p,frame,m,6);last=p}}
    for(const [a,b] of bars)kit.rod([a[0],a[1],s*a[2]],[b[0],b[1],s*b[2]],frame,m,6)
    if(cz||s>0)airman(beside(kit,s*cz),{x:cx,y:cy,vest:false})
  }
  board(kit,{x:panel[0],y:panel[1],w:cz*1.5||.35,h:.3,stick:false})
  const back=x1+.15,w=wide(back,y1);sheet(kit,[[back,y1,w*.9],[back,y1,-w*.9],[back,y0-.7,-w*.9],[back,y0-.7,w*.9]],.02,colour(kit,'crank'))
}
/** A body of rings in one plain paint. */
const pod=(kit,rows,shape,paint)=>kit.add(kit.solid(...kit.rings(rows,shape)),paint)
/** A radial engine with cowling and nacelle on the wing, on both sides when z is not 0. rows as for the body, the last one the end of the nacelle, the first `hood` of them in the paint of the cowling. */
function nacelle(kit,{x,y,z,r,rows,gill,screw,cylinders=9,stars=1,around=36,square=2,hood=0}){
  for(const s of z?both:[1]){
    const shape={z:s*z,around,square,close:'tail',fine:4}
    if(hood)pod(kit,rows.slice(0,hood),shape,colour(kit,'cowl'))
    kit.skin(...kit.rings(rows.slice(Math.max(0,hood-1)),shape),true)
    radial(kit,{x,y,z:s*z,r,cylinders,rows:stars});airscrew(kit,{x:x-.32,y,z:s*z,spinner:null,...screw})
    if(gill)gills(kit,{x:gill[0],y,z:s*z,r:[gill[1],gill[1]],long:gill[2]||.18,open:.045,n:22,skip:gill[3]||[]})
  }
}
/** Letters across a wing, on top to be read from aft, below from aft too. h is their height along the flight. */
function across(c,{X,Z,scale},text,x,z,h,ink,below){
  c.save();c.transform(0,below?-1:1,1,0,X(x),Z(z));c.fillStyle=ink;c.font=`bold ${h*scale*1.36}px "Arial Narrow","Liberation Sans Narrow",Arial,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(text,0,0);c.restore()
}
/** A stripe on both sides through the points [x, y], h high. */
const stripe=({left,right,X,Y,scale},points,h,ink)=>{for(const c of [left,right]){c.strokeStyle=ink;c.lineWidth=h*scale;c.lineJoin='round';c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(X(x),Y(y)):c.moveTo(X(x),Y(y)));c.stroke()}}
/** The same lines at each of the places given. */
const at=(list,f)=>list.map(f),hoops=(list,low=-3,high=3)=>at(list,x=>[[x,low],[x,high]])
/** Red and green lamps in the tips, the lights for landing in the front of the wing. */
function landing(kit,[x,y,z]){for(const s of both){ball(kit,x,y,s*z,[.06,.11,.17],colour(kit,'lamp'));for(const o of both)kit.rod([x-.05,y-.1,s*(z+o*.17)],[x-.05,y+.1,s*(z+o*.17)],.012,colour(kit,'crank'),6)}}

export const airliners={
  // Measured on the poster of the Skytrain, the same aircraft in war service
  dc3:{
    L:19.7,span:29,square:2.15,around:48,seed:31,round:1.5,tailRound:.9,scale:88,low:-2,high:4.4,holes:[[.97,2.08,.68,1.03,-2,2]],
    paint:{top:['#c6cbcd'],side:'#c6cbcd',under:'#bcc2c5',frame:'#aeb4b7',metal:true,more:s=>{
      stripe(s,[[1.2,.06],[9,.1],[14,.32],[18.6,.62]],.09,'#b3322a');across(s.top,s,'NC21798',7.45,8.4,1,'#1d2226');across(s.below,s,'NC21798',7.45,-8.4,1,'#1d2226',true)}},
    body:[[.02,.07,.07,-.02],[.1,.25,.23,-.02],[.4,.48,.5,-.05],[.9,.72,.74,-.04],[1,.76,.79,-.04],[1.2,.83,.96,.06],[1.5,.91,1.12,.15],[2,1,1.265,.205],[3,1.12,1.385,.215],[4.5,1.18,1.43,.18],[7,1.2,1.43,.17],[10,1.2,1.365,.185],[12,1.16,1.25,.25],[14,1.02,1.055,.325],[15,.9,.9,.32],[16,.75,.7,.32],[17,.58,.56,.36],[18,.4,.4,.4],[19,.2,.21,.45],[19.62,.05,.05,.47]],
    wing:[[0,4.8,4.46,-.88,.16],[3.6,4.75,4.47,-.8,.155],[14.5,8,1.15,.32,.09]],
    tail:[[0,15.85,3.45,.62,.1],[.8,16.3,3.05,.65,.1],[4.1,18.15,1.3,.82,.08]],
    fins:[{round:.75,s:[[.7,13.1,6.2,0,.03],[1.48,13.5,5.84,0,.045],[1.57,14.75,4.58,0,.06],[1.76,15.5,3.82,0,.08],[2.1,15.95,3.34,0,.1],[2.7,16.42,2.83,0,.1],[3.4,16.95,2.22,0,.1],[4.1,17.4,1.62,0,.08]]}],engines:[],
    windows:[],signs:{letters:[{text:'AMERICAN AIRLINES',x:8,y:.95,h:.32,colour:'#a82c24'},{text:'NC21798',x:18.6,y:2.4,h:.2,colour:'#1d2226'}]},
    plan:{cuts:[[[8.45,6.25],[8.78,13.7]],[[8.45,6.25],[9.2,6.25]],[[8.78,13.7],[9.1,13.7]],[[18.15,.6],[18.2,3.95]],[[8.35,1.25],[8.35,6.1]]],
      lines:[[[4.8,3.65],[9.2,3.65]],...at([5,6.3,7.6,8.9,10.2,11.5,12.8,13.8],z=>[[4.7+(z-3.6)*.3,z],[9.2,z]]),[[5.7,1.2],[5.7,3.6],[8.35,14]],[[6.9,1.2],[6.9,3.6],[8.6,14]],...at([1.4,2.4,3.3],z=>[[16.2+z*.55,z],[18.15,z]])],
      ribs:[[[8.5,9.2,6.4],[8.8,9.1,13.6],20],[[18.2,19.4,.9],[18.25,19.3,3.7],8]]},
    profile:{cuts:[[[17.7,3.98],[17.72,2.1],[18.1,1.2],[19.3,1.1]],[[11.85,-.55],[11.85,.65],[12,.9],[12.35,.9],[12.5,.65],[12.5,-.55],[11.85,-.55]],[[2.15,-.6],[2.15,.35],[2.7,.35],[2.7,-.6],[2.15,-.6]]],
      lines:[...hoops([.6,1.35,3.1,4.2,5.6,6.6,7.6,8.6,9.6,10.6,11.6,12.8,13.8,14.8],-2,1.45),[[.6,.55],[16,.72]],[[.6,-.35],[17,.2]],[[3,1.2],[13.5,1.15]],[[14.8,1.5],[16.6,1.5]],[[16.2,2.4],[17.7,2.4]],[[16.9,3.2],[17.7,3.2]]],ribs:[[[17.8,19.25,1.9],[17.75,19.1,3.8],9]]},
    extra(kit){
      const {rod}=kit,metal=colour(kit,'metal'),dark=kit.materials.dark,z=2.76,y=-.82
      lookout(kit,{posts:[1.5,1.72,2.08],bars:[[[1,.73,0],[1.205,1.03,0]]],crew:[1.78,.13,.42],panel:[1.3,.5]})
      panes(kit,[[5.35,.3,.43,.38,7,.965],[12.17,.42,.3,.32,1,1,-1]])
      nacelle(kit,{x:3.3,y,z,r:.52,rows:[[3.3,.565,.565,y],[3.36,.62,.62,y],[3.55,.67,.67,y],[4.3,.69,.69,y],[4.36,.65,.65,y],[5,.64,.68,-.84],[6,.45,.6,-.86],[6.95,.06,.1,-.6]],gill:[4.28,.685,.2,[[.44,.56]]],screw:{r:1.75}})
      for(const s of both){
        // Half of the wheel stays outside
        wheel(kit,5.08,-1.38,s*z,.5,.3);for(const o of both)rod([5.08,-1.38,s*z+o*.2],[4.5,-1.12,s*z+o*.3],.035,metal,8)
        kit.skin(...kit.rings([[4.35,.05,.05,-.12],[4.5,.13,.09,-.14],[5,.1,.05,-.2]],{z:s*z,around:16,fine:3}),true);kit.skin(...kit.rings([[3.95,.1,.08,-1.52],[4.1,.13,.12,-1.55],[4.5,.1,.08,-1.45]],{z:s*z,around:16,fine:3}),true);box(kit,3.95,-1.53,s*z,[.02,.1,.14],dark)
        rod([4.7,-1.2,s*(z+.55)],[5.25,-1.28,s*(z+.6)],.085,colour(kit,'crank'),14);rod([5.24,-1.279,s*(z+.6)],[5.26,-1.281,s*(z+.6)],.07,dark,14)
        // Fairing where the wing meets the body
        kit.skin(...kit.rings([[4.6,.1,.1,-.88],[5.6,.32,.32,-.86],[8,.4,.3,-.88],[9.2,.33,.24,-.94],[10.1,.1,.1,-.9]],{z:s*1.08,around:20,fine:4}),true)
        // Aerials under the nose and on the roof
        rod([.72,-.72,s*.28],[.7,-1.08,s*.28],.018,metal,6);rod([.7,-1.08,s*.28],[.5,-1.08,s*.28],.02,metal,8)
      }
      landing(kit,[5.36,-.66,5.75]);ball(kit,.03,-.03,0,[.05,.1,.1],colour(kit,'lamp'))
      strut(kit,[3.35,1.5,.45],[3.4,1.95,.45],.12,.03,metal,.06);wires(kit,[[3.38,1.93,.45],[17.05,3.55,0]])
      // Tail wheel, which stays out
      strut(kit,[16.1,-.32,0],[16.55,-.78,0],.16,.1,metal);wheel(kit,16.67,-.85,0,.21,.12);rod([16.55,-.78,0],[16.67,-.85,0],.05,metal,8)
      lamps(kit,[8.2,.32,14.4],[19.64,.47,0])
    },draw:lining
  },
  // No free drawing from all sides was found; length and span are known, the rest follows what is known of the type.
  hp42:{
    L:27.4,span:39.6,square:4,around:48,seed:42,round:1.1,tailRound:.6,scale:62,low:-2.2,high:5,holes:[[.98,2.3,.72,1.16,-2,2]],
    paint:{top:['#bcc1bd'],side:'#aab2b6',under:'#b3b8b6',frame:'#8f979b',cowl:'#1f3a5c',more:s=>{
      for(const c of [s.left,s.right])for(let y=-1.5;y<1.5;y+=.075){c.fillStyle='rgba(20,28,34,.17)';c.fillRect(s.X(.5),s.Y(y),15.5*s.scale,.022*s.scale);c.fillStyle='rgba(255,255,255,.3)';c.fillRect(s.X(.5),s.Y(y+.03),15.5*s.scale,.02*s.scale)}
      for(const c of [s.top,s.below])for(const z of both)across(c,s,'G-AAXC',8.4,z*11,2.1,'#1c2126',c===s.below)}},
    body:[[.03,.3,.3,-.5],[.2,.62,.66,-.5],[.6,.9,.98,-.44],[1,1.04,1.13,-.36],[1.3,1.13,1.34,-.19],[1.9,1.24,1.47,-.07],[3,1.34,1.53,-.01],[4,1.36,1.55,0],[14,1.36,1.55,0],[17,1.2,1.38,.1],[21,.8,.98,.42],[25,.38,.52,.86],[27.35,.08,.2,1.1]],
    wing:[[0,6.55,4.15,4.3,.13],[19.8,6.75,3.75,4.66,.11]],
    tail:[[0,23.3,2.5,1.6,.09],[5.2,23.5,2.1,1.6,.07]],
    fins:[{round:.45,s:[[1,23.8,2.75,0,.07],[4.5,24.3,2.15,0,.05]]},{round:.45,z:2.6,s:[[1.35,24.1,2.3,0,.06],[4.2,24.4,1.85,0,.05]]}],engines:[],
    second:{rows:[[1.15,8.5,3.2,1.62,.13],[3.9,8.4,3.2,.3,.13],[14.6,8.4,2.95,.6,.11]],plan:{cuts:[[[24.9,.3],[24.9,5]]],lines:[[[9.2,1.3],[9.2,14.5]],[[10.9,1.3],[10.9,14.5]]],ribs:[[[8.6,11.5,1.6],[8.6,11.3,14.3],30],[[23.5,25.6,.4],[23.6,25.5,5],12]]}},
    signs:{letters:[{text:'IMPERIAL AIRWAYS LONDON',x:9.6,y:-.62,h:.46,colour:'#1f3a5c'},{text:'G-AAXC',x:19.3,y:.36,h:.9,colour:'#1c2126'}]},
    plan:{cuts:[[[9.5,9.2],[9.4,19.2]],[[9.5,9.2],[10.6,9.2]],[[24.9,.3],[24.9,5]],[[7.05,9.5],[7.15,19.2]]],lines:[[[7.4,.3],[7.6,19.5]],[[9.3,.3],[9.2,9.2]]],ribs:[[[6.7,10.6,.6],[6.9,10.4,19.4],46],[[23.5,25.6,.4],[23.6,25.5,5],12]]},
    profile:{cuts:[[[25.35,1.2],[25.4,4.4]],[[10.9,-1.2],[10.9,.75],[11.7,.75],[11.7,-1.2],[10.9,-1.2]]],lines:hoops([2.6,3.9,8.6,10.2,12,14,16],-1.5,1.5),ribs:[[[16.4,17.3,.1],[25.6,26.5,.9],0],[[24,26.3,1.6],[24.4,26.3,4.3],9]]},
    extra(kit){
      const {rod}=kit,{second}=kit.form,silver=colour(kit,'under'),dark=kit.materials.dark,metal=colour(kit,'metal')
      lookout(kit,{posts:[1.32,1.62,1.95,2.3],bars:[[[1.0,.76,0],[1.16,1.14,0]],[[1.01,.74,.45],[1.17,1.15,.45]]],crew:[1.95,.2,.5],panel:[1.35,.62],frame:.022})
      panes(kit,[[4.25,.42,.8,.62,4,1.03],[12.3,.42,.8,.62,4,1.03]])
      for(const s of both){
        kit.skin(...kit.blade(second.rows,{round:.9,side:s}),true,true)
        kit.skin(...kit.blade([[0,23.3,2.5,3.5,.09],[5.2,23.5,2.1,3.5,.07]],{round:.6,side:s}),true,true)
        // Girders without wires: every strut leans, in front and behind
        const low=[[1.35,1.62],[5.2,.42],[10.9,.5]],up=[[2.6,4.2],[8.1,4.32],[14.3,4.42]]
        for(const [l,u] of [[0,0],[1,0],[1,1],[2,1],[2,2]])for(const [a,b] of [[9.1,7.6],[10.8,9.6]])strut(kit,[a,low[l][1],s*low[l][0]],[b,up[u][1],s*up[u][0]],.2,.09,silver)
        // Wheels under the lower engines
        for(const [a,z] of [[8.8,5.1],[10.3,4.3]])strut(kit,[a,.25,s*z],[8.95,-2.35,s*4.62],.15,.09,silver);strut(kit,[8.95,-2.3,s*4.4],[9.2,-1.35,s*1.25],.14,.08,silver)
        wheel(kit,8.9,-2.5,s*4.72,.74,.3);rod([8.9,-2.5,s*4.4],[8.9,-2.5,s*5],.05,metal,10)
        // Struts between the two tailplanes, fuel gauges and exhausts
        for(const z of [1.5,4])for(const x of [23.9,25])strut(kit,[x,1.62,s*z],[x,3.5,s*z],.1,.05,silver)
        for(const [x,y,z] of [[6.3,4.3,1.9],[7,.5,5.2]]){for(const o of both)rod([x+.35,y-.35,s*z+o*.45],[x+2,y-.42,s*z+o*.5],.06,colour(kit,'crank'),10);strut(kit,[x+1.2,y-.4,s*z],[x+2.4,y<1?y-.2:y-.3,s*z],.3,.1,silver)}
      }
      for(const [x,y,z] of [[6.3,4.3,1.9],[7,.5,5.2]])nacelle(kit,{x,y,z,r:.62,around:30,hood:3,rows:[[x,.66,.66,y],[x+.06,.7,.7,y],[x+.42,.71,.71,y],[x+.47,.58,.58,y],[x+1,.52,.55,y],[x+2.2,.42,.48,y],[x+3.6,.12,.2,y]],screw:{r:1.72,blades:4,paint:'#5a3a22',tip:'#a5823f',shape:[.07,.12,.09]}})
      for(const z of [1.4])for(const s of both)strut(kit,[24.6,1,s*.3],[24.6,3.5,s*z],.1,.05,silver)
      strut(kit,[24.4,.45,0],[24.9,0,0],.14,.09,metal);wheel(kit,24.95,-.12,0,.27,.16);rod([24.9,0,0],[24.95,-.12,0],.06,metal,8)
      rod([1.1,-1.35,0],[.7,-1.55,0],.02,metal,6);strut(kit,[3.4,1.5,0],[3.4,2.5,0],.12,.05,silver);wires(kit,[[3.4,2.5,0],[24.4,4.4,0]])
      lamps(kit,[8.4,4.66,19.75],[27.4,1.1,0])
    },draw:lining
  },
  // After what is known of the type; no free drawing from all sides was found
  electra:{
    L:11.8,span:16.76,square:2.2,around:48,seed:10,round:.9,tailRound:.35,scale:112,low:-1.7,high:2.4,holes:[[1.58,2.62,.6,.87,-1,1]],
    paint:{top:['#c3c9cb'],side:'#c3c9cb',under:'#babfc2',frame:'#a9b0b3',metal:true,more:s=>{
      for(const c of [s.top,s.below]){c.strokeStyle='#b3322a';c.lineWidth=.3*s.scale;for(const z of both)for(const [a,b] of [[[2.9,2.8],[3.98,8.36]],[[9.76,.5],[10.02,2.4]]])s.line(c,[s.X(a[0]),s.Z(z*a[1])],[s.X(b[0]),s.Z(z*b[1])])}
      across(s.top,s,'NR16020',4.75,5.3,.95,'#1d2226');across(s.below,s,'NR16020',4.75,-5.3,.95,'#1d2226',true)}},
    body:[[.02,.05,.05,-.12],[.15,.17,.17,-.12],[.5,.36,.38,-.1],[1,.52,.54,-.07],[1.5,.61,.64,-.03],[1.72,.64,.69,.01],[2.05,.67,.83,.1],[2.6,.7,.9,.09],[3.6,.71,.88,.07],[5.5,.7,.82,.07],[7.5,.55,.64,.14],[9.5,.32,.4,.26],[11,.16,.2,.36],[11.77,.04,.05,.42]],
    wing:[[0,2.75,3.35,-.52,.17],[2.35,2.85,3.1,-.47,.16],[8.38,3.9,1.35,.3,.1]],
    tail:[[0,9.72,1.62,.42,.1],[2.42,9.98,1.22,.42,.09]],
    fins:[{round:.42,start:.3,z:2.35,s:[[-.12,10.05,1.35,0,.07],[.42,9.8,1.75,0,.09],[1.1,9.98,1.5,0,.09],[1.65,10.36,1,0,.08]]}],engines:[],
    signs:{letters:[{text:'NR16020',x:10.72,y:.85,h:.21,colour:'#1d2226'}]},
    plan:{cuts:[[[5.05,4.4],[4.92,8]],[[5.05,4.4],[5.7,4.4]],[[10.65,.35],[10.65,2.3]],[[5.2,1],[5.15,4.3]]],lines:[[[2.85,2.62],[5.9,2.62]],...at([3.4,4.3,5.2,6.1,7,7.8],z=>[[2.85+(z-2.35)*.18,z],[5.95-(z-2.35)*.12,z]]),[[3.4,.8],[3.4,2.6],[4.3,8.1]],[[4.4,.8],[4.4,2.6],[4.75,8.1]]],ribs:[[[5.1,5.7,4.6],[4.95,5.3,7.8],12],[[10.7,11.25,.5],[10.7,11.2,2.2],7]]},
    profile:{cuts:[[[10.75,-.3],[10.75,1.6]],[[6.95,-.35],[6.95,.55],[7.55,.52],[7.55,-.3],[6.95,-.35]]],lines:[...hoops([.5,1.1,1.6,2.9,3.6,4.4,5.2,6,6.8,7.8,8.6,9.4,10.2],-1,1),[[.4,.05],[11.4,.4]],[[2.7,.7],[9,.45]]]},
    extra(kit){
      const {rod}=kit,metal=colour(kit,'metal'),dark=kit.materials.dark,z=2.1,y=-.32
      lookout(kit,{posts:[1.98,2.28,2.62],bars:[[[1.5,.61,0],[1.95,.88,0]]],crew:[2.36,-.02,.3],panel:[1.98,.42],frame:.012})
      panes(kit,[[7.25,.3,.34,.3]])
      nacelle(kit,{x:1.35,y,z,r:.54,rows:[[1.35,.585,.585,y],[1.4,.63,.63,y],[1.58,.68,.68,y],[2.2,.69,.69,y],[2.26,.63,.63,y],[3.2,.56,.62,-.34],[4.6,.38,.48,-.4],[5.95,.05,.08,-.42]],screw:{r:1.37,blades:2}})
      for(const s of both){
        wheel(kit,3.95,-.82,s*z,.42,.22);for(const o of both)rod([3.95,-.82,s*z+o*.15],[3.2,-.75,s*z+o*.2],.03,metal,8)
        rod([2.5,-.75,s*(z+.42)],[3.1,-.86,s*(z+.46)],.055,colour(kit,'crank'),12);rod([3.09,-.859,s*(z+.46)],[3.11,-.861,s*(z+.46)],.045,dark,12)
        kit.skin(...kit.rings([[2.6,.08,.08,-.5],[3.4,.24,.24,-.5],[5.2,.24,.18,-.54],[6.3,.07,.06,-.42]],{z:s*.66,around:18,fine:4}),true)
        rod([1.3,-.55,s*.3],[1.28,-.85,s*.3],.014,metal,6);rod([1.28,-.85,s*.3],[1.05,-.85,s*.3],.016,metal,8)
      }
      // The loop of the direction finder over the cabin and the wires of the radio
      kit.add(new T.TorusGeometry(.2,.018,8,36).translate(...kit.at(2.85,1.24,0)),metal);strut(kit,[2.85,.96,0],[2.85,1.05,0],.1,.05,metal)
      strut(kit,[4.6,.9,0],[4.6,1.32,0],.08,.025,metal);wires(kit,...both.map(s=>[[4.6,1.3,0],[10.35,1.6,s*2.35]]))
      landing(kit,[3.16,-.32,4]);lamps(kit,[4.15,.31,8.3],[11.79,.42,0])
    },draw:lining
  },
  // After what is known of the type; no free drawing from all sides was found
  rapide:{
    L:10.5,span:14.6,square:4,around:48,seed:89,round:1.1,tailRound:.5,scale:125,low:-1.9,high:2.2,holes:[[.6,1.72,.36,.67,-1,1]],
    paint:{top:['#c3c8c8'],side:'#c3c8c8',under:'#bbc0c0',frame:'#d5d8d8',cowl:'#1f5a45',spinner:'#1f5a45',more:s=>{
      for(const c of [s.left,s.right]){c.fillStyle='#1f5a45';c.fillRect(0,0,s.X(.46),c.canvas.height)}
      stripe(s,[[.4,-.12],[4.5,-.1],[7.6,.14],[10.2,.4]],.09,'#1f5a45');for(const c of [s.top,s.below])for(const z of both)across(c,s,'G-ACPM',3.3,z*4.3,.85,'#1f5a45',c===s.below)}},
    body:[[.02,.07,.09,-.2,2],[.12,.21,.25,-.2,2],[.35,.36,.41,-.15,2.3],[.6,.43,.48,-.13,2.6],[1.1,.52,.67,.02,3.2],[1.6,.57,.77,.06,4],[2.5,.6,.82,.06],[5.4,.56,.77,.07],[7.6,.34,.47,.2],[9.6,.1,.19,.36],[10.4,.03,.06,.42]],
    wing:[[0,2.3,1.74,1.04,.12],[1.9,2.33,1.72,1.09,.12],[5,2.68,1.3,1.38,.11],[7.3,3.05,.72,1.6,.09]],
    tail:[[0,8.5,1.5,.42,.08],[2.1,8.95,.88,.42,.07]],
    fins:[{round:.5,s:[[.35,8.0,2.35,0,.05],[.8,8.55,1.85,0,.08],[1.3,8.98,1.42,0,.08],[1.85,9.4,.95,0,.07]]}],engines:[],
    second:{rows:[[.5,2.7,1.74,-.66,.12],[1.9,2.72,1.72,-.6,.12],[4.9,3.05,1.28,-.34,.11],[7,3.35,.72,-.12,.09]],plan:{cuts:[[[3.95,4.6],[3.86,6.8]],[[3.95,4.6],[4.35,4.6]]],ribs:[[[2.8,4.4,.7],[3.4,4,6.9],26]]}},
    signs:{letters:[{text:'G-ACPM',x:7.05,y:.4,h:.34,colour:'#1f5a45'}]},
    plan:{cuts:[[[3.62,4],[3.6,7.1]],[[3.62,4],[4,4]],[[9.3,.2],[9.3,1.95]]],lines:[[[2.6,.2],[3.2,7.1]]],ribs:[[[2.4,4,.3],[3.1,3.7,7.1],30],[[8.6,9.9,.3],[9,9.8,1.95],8]]},
    profile:{cuts:[[[9.4,.5],[9.42,1.8]],[[5.75,-.55],[5.75,.52],[6.3,.5],[6.3,-.5],[5.75,-.55]]],lines:hoops([1.8,4.9,7.1],-1,1),ribs:[[[8.3,10.35,.6],[9.3,10.35,1.75],7]]},
    extra(kit){
      const {rod}=kit,{second}=kit.form,silver=colour(kit,'under'),green=colour(kit,'cowl'),dark=kit.materials.dark,metal=colour(kit,'metal'),wire=(a,b)=>rod(a,b,.008,metal,5)
      lookout(kit,{posts:[1.08,1.4,1.72],bars:[[[.6,.35,0],[1.06,.65,0]],[[.61,.35,.24],[1.08,.65,.28]]],crew:[1.62,-.2,0],panel:[1.05,.22],frame:.013})
      panes(kit,[[2.35,.32,.56,.42,5,.7]],silver)
      for(const s of both){
        kit.skin(...kit.blade(second.rows,{round:1.1,side:s}),true,true)
        // Two bays of struts and crossed wires
        const foot=(z,k)=>[3.05+z*.075+k,-.62+(z-1.9)*.088,s*z],head=(z,k)=>[2.68+z*.075+k,1.06+(z-1.9)*.093,s*z]
        for(const z of [1.9,4.85])for(const k of [0,.85])strut(kit,foot(z,z>2&&k?k*.75:k),head(z,z>2&&k?k*.75:k),.11,.045,silver)
        for(const k of [0,.75]){wire(foot(1.9,k),head(4.85,k));wire(head(1.9,k),foot(4.85,k));wire([2.95+k,.85,s*.5],foot(1.9,k));}
        // Engine in line and the trousers of the wheel
        const z=s*1.9
        pod(kit,[[1.42,.13,.16,-.44],[1.52,.2,.27,-.48],[1.75,.26,.37,-.52],[2.3,.28,.43,-.55],[3.3,.27,.42,-.6],[4.1,.18,.28,-.64],[4.85,.02,.04,-.66]],{z,square:3.2,around:36,fine:4,close:true},green)
        pod(kit,[[1.98,.03,.14,-1.02],[2.12,.12,.34,-1.06],[2.6,.18,.44,-1.1],[3.2,.13,.36,-1.06],[3.85,.02,.12,-.98]],{z,square:2.4,around:28,fine:4,close:true},green)
        wheel(kit,2.62,-1.44,z,.31,.17);airscrew(kit,{x:1.36,y:-.42,z,r:.98,blades:2,spinner:[.15,.28],paint:'#7d8487',tip:'#7d8487'})
        box(kit,1.6,-.68,z,[.16,.12,.24],dark);rod([2.1,-.82,z+s*.24],[3.3,-.98,z+s*.3],.035,colour(kit,'crank'),10);rod([1.7,-.35,z+s*.27],[2.9,-.33,z+s*.275],.012,metal,6)
        strut(kit,[9.15,.4,s*1.3],[9.02,.12,0],.06,.025,silver)
      }
      rod([1,-.55,.2],[.8,-.72,.2],.012,metal,6);wires(kit,[[3.2,1.2,0],[9.35,1.78,0]])
      strut(kit,[9.6,.2,0],[9.75,-.02,0],.08,.05,metal);wheel(kit,9.78,-.06,0,.12,.07)
      lamps(kit,[3.3,1.6,7.26],[10.43,.42,0])
    },draw:lining
  },
  // After what is known of the type; no free drawing from all sides was found
  b247:{
    L:15.7,span:22.6,square:2.3,around:48,seed:47,round:1.2,tailRound:.7,scale:96,low:-2,high:3.4,holes:[[1.5,2.6,.73,1.01,-2,2]],
    paint:{top:['#a6b0b0'],side:'#a6b0b0',under:'#9da7a8',frame:'#8c9697',metal:true,more:s=>{across(s.top,s,'NC13301',5.75,6.9,1.1,'#1d2226');across(s.below,s,'NC13301',5.75,-6.9,1.1,'#1d2226',true)}},
    body:[[.03,.08,.08,-.2],[.2,.26,.26,-.2],[.6,.5,.5,-.15],[1.2,.7,.72,-.09],[1.55,.77,.8,-.04],[1.95,.82,.98,.07],[2.6,.87,1.07,.07],[8,.86,1.01,.09],[10.5,.66,.8,.2],[13,.38,.5,.35],[15,.14,.2,.5],[15.67,.03,.05,.55]],
    wing:[[0,3.4,4.5,-.62,.17],[3.1,3.5,4.2,-.54,.165],[11.3,5.5,1.5,.35,.1]],
    tail:[[0,12.6,2.45,.45,.1],[3.7,13.5,1.25,.48,.08]],
    fins:[{round:.6,s:[[.55,11.7,3.75,0,.04],[1,12.2,3.25,0,.07],[1.5,12.9,2.6,0,.1],[2.2,13.5,2,0,.1],[3,14.05,1.35,0,.08]]}],engines:[],
    signs:{letters:[{text:'UNITED AIR LINES',x:6.15,y:-.02,h:.32,colour:'#1d2f55'},{text:'NC13301',x:14.95,y:2.1,h:.17,colour:'#1d2226'}]},
    plan:{cuts:[[[6.5,5.8],[6.45,10.8]],[[6.5,5.8],[7.25,5.8]],[[14.15,.4],[14.15,3.6]]],lines:[[[3.5,3.5],[7.7,3.5]],...at([4.6,5.8,7,8.2,9.4,10.5],z=>[[3.5+(z-3.1)*.24,z],[7.7-(z-3.1)*.085,z]]),[[4.4,.9],[4.4,3.5],[5.9,11]],[[5.8,.9],[5.8,3.5],[6.35,11]]],ribs:[[[6.55,7.4,6],[6.5,7,10.6],16],[[14.2,15,.6],[14.2,14.75,3.5],8]]},
    profile:{cuts:[[[14.55,.65],[14.55,2.95]],[[9.35,-.55],[9.35,.75],[10.05,.72],[10.05,-.5],[9.35,-.55]]],lines:[...hoops([.6,1.4,2.8,3.6,4.6,5.6,6.6,7.6,8.6,9.3,10.8,12,13,14],-1.3,1.2),[[.6,.2],[15,.55]],[[2.6,.85],[12,.6]],[[1,-.4],[13,.1]]],ribs:[[[14.6,15.4,1],[14.6,15.3,2.8],8]]},
    extra(kit){
      const {rod}=kit,metal=colour(kit,'metal'),dark=kit.materials.dark,z=2.85,y=-.42
      lookout(kit,{posts:[1.95,2.26,2.6],bars:[[[1.45,.74,0],[1.9,1.02,0]]],crew:[2.35,.12,.38],panel:[1.95,.52]})
      panes(kit,[[4.1,.38,.52,.4,5,.98],[9.7,.42,.3,.26]])
      nacelle(kit,{x:2.05,y,z,r:.56,rows:[[2.05,.605,.605,y],[2.1,.65,.65,y],[2.28,.7,.7,y],[2.95,.71,.71,y],[3.02,.65,.65,y],[4,.6,.66,-.45],[5.4,.42,.56,-.52],[6.7,.05,.1,-.42]],screw:{r:1.5}})
      for(const s of both){
        wheel(kit,4.6,-1.08,s*z,.5,.26);for(const o of both)rod([4.6,-1.08,s*z+o*.18],[3.7,-.9,s*z+o*.24],.035,metal,8)
        rod([3.2,-.8,s*(z+.48)],[4,-1,s*(z+.52)],.07,colour(kit,'crank'),12);rod([3.99,-.998,s*(z+.52)],[4.01,-1.002,s*(z+.52)],.058,dark,12)
        kit.skin(...kit.rings([[3.2,.1,.1,-.6],[4.2,.3,.3,-.6],[6.8,.32,.24,-.68],[8.4,.08,.08,-.6]],{z:s*.82,around:20,fine:4}),true)
      }
      landing(kit,[3.92,-.42,4.7]);rod([.9,-.7,0],[.87,-1.05,0],.018,metal,6);rod([.87,-1.05,0],[.62,-1.05,0],.02,metal,8)
      strut(kit,[3.3,1.12,0],[3.3,1.62,0],.1,.03,metal);wires(kit,[[3.3,1.6,0],[14.15,2.95,0]])
      strut(kit,[14.2,.1,0],[14.5,-.2,0],.12,.07,metal);wheel(kit,14.55,-.26,0,.17,.1)
      lamps(kit,[5.75,.36,11.24],[15.69,.55,0])
    },draw:lining
  },
  // After what is known of the type; no free drawing from all sides was found
  d338:{
    L:22.1,span:29.4,square:2.6,around:48,open:true,seed:33,round:1.5,tailRound:1,scale:85,low:-2.3,high:4.3,holes:[[2.36,3.85,1.02,1.34,-2,2]],
    paint:{top:['#c3c8cb'],side:'#c3c8cb',under:'#babfc3',frame:'#a5acb0',cowl:'#24508c',metal:true,more:s=>{
      stripe(s,[[1,-.12],[10,-.1],[21.4,.72]],.13,'#24508c');for(const c of [s.top,s.below])for(const z of both)across(c,s,'F-AQBA',8.95,z*8.9,1.25,'#1d2226',c===s.below)}},
    body:[[1.15,.56,.56,-.1,2],[1.8,.82,.88,-.05,2.2],[2.3,.96,1.05,-.03,2.6],[2.55,1.01,1.15,.02],[3,1.07,1.34,.11],[3.8,1.12,1.45,.11],[6,1.13,1.46,.1],[11.5,1.09,1.38,.12],[14,.88,1.13,.24],[16.4,.62,.82,.42],[19,.33,.46,.64],[21,.13,.2,.79],[21.75,.04,.06,.84]],
    wing:[[0,5.6,5.25,-.9,.165],[3.7,5.8,4.85,-.8,.16],[9,7.15,3.6,-.18,.13],[14.7,9.1,1.7,.45,.09]],
    tail:[[0,17.95,3.1,.82,.1],[4.6,19.1,1.55,.85,.08]],
    fins:[{round:.8,s:[[.95,16.4,5.2,0,.03],[1.4,17.2,4.65,0,.06],[1.9,18.2,3.8,0,.09],[2.8,19.1,2.95,0,.1],[3.95,19.95,1.9,0,.08]]}],engines:[],
    signs:{letters:[{text:'AIR FRANCE',x:8.7,y:1.03,h:.34,colour:'#1d2f55'},{text:'F-AQBA',x:16,y:.76,h:.42,colour:'#1d2226'}]},
    plan:{cuts:[[[9.75,7.2],[10,14]],[[9.75,7.2],[10.85,7.2]],[[9.7,1.2],[9.7,7]],[[19.85,.5],[19.9,4.4]]],lines:[[[5.8,4.35],[10.6,4.35]],...at([5.6,6.8,8,9.2,10.4,11.6,12.8,13.8],z=>[[5.9+(z-3.7)*.27,z],[10.65,z]]),[[6.9,1.2],[6.9,4.3],[9.4,14.3]],[[8.4,1.2],[8.4,4.3],[9.8,14.3]]],ribs:[[[9.8,10.7,7.4],[10.05,10.7,13.8],20],[[19.9,21,.7],[19.95,20.7,4.3],10]]},
    profile:{cuts:[[[20.2,1],[20.4,3.9]],[[13,-.6],[13,.95],[13.75,.95],[13.75,-.5],[13,-.6]]],lines:[...hoops([1.7,2.3,4.3,5,6.2,7.4,8.6,9.8,11,12.2,14.6,15.8,17,18.2,19.4],-1.6,1.6),[[1.4,.35],[20,.95]],[[4,1.15],[14,1.05]],[[2,-.7],[17,.2]]],ribs:[[[20.3,21.9,1.4],[20.4,21.6,3.7],9]]},
    extra(kit){
      const {rod}=kit,metal=colour(kit,'metal'),dark=kit.materials.dark,z=3.4,cowl=(x,y)=>[[x,.565,.565,y],[x+.06,.62,.62,y],[x+.25,.67,.67,y],[x+.95,.68,.68,y]]
      lookout(kit,{posts:[2.98,3.38,3.85],bars:[[[2.28,1.02,0],[2.86,1.34,0]]],crew:[3.45,.42,.45],panel:[2.95,.8]})
      panes(kit,[[5.35,.52,.58,.46,8,.95],[13.38,.62,.32,.3]])
      nacelle(kit,{x:.38,y:-.1,z:0,r:.52,hood:4,rows:[...cowl(.38,-.1),[1.36,.6,.6,-.1],[1.7,.6,.6,-.1]],screw:{r:1.6}})
      nacelle(kit,{x:3.75,y:-.62,z,r:.52,hood:4,rows:[...cowl(3.75,-.62),[4.74,.62,.62,-.62],[5.8,.6,.7,-.68],[7.4,.45,.64,-.8],[9.2,.05,.1,-.72]],screw:{r:1.6}})
      for(const s of both){
        wheel(kit,6.3,-1.35,s*z,.55,.28);for(const o of both)rod([6.3,-1.35,s*z+o*.19],[5.4,-1.15,s*z+o*.26],.04,metal,8)
        rod([4.85,-1,s*(z+.46)],[5.6,-1.24,s*(z+.52)],.08,colour(kit,'crank'),12);rod([5.59,-1.237,s*(z+.52)],[5.61,-1.243,s*(z+.52)],.066,dark,12)
        rod([1.4,-.5,s*.52],[2.4,-.98,s*.72],.07,colour(kit,'crank'),12);rod([2.39,-.977,s*.72],[2.41,-.983,s*.72],.058,dark,12)
        kit.skin(...kit.rings([[5.4,.1,.1,-.95],[6.6,.36,.36,-.92],[9,.42,.3,-.98],[11.3,.08,.1,-.85]],{z:s*1.05,around:20,fine:4}),true)
        strut(kit,[19.4,.75,s*1.9],[18.9,.35,s*.3],.1,.04,metal)
      }
      landing(kit,[6.42,-.58,5.6]);rod([1.75,-.85,0],[1.72,-1.3,0],.02,metal,6);rod([1.72,-1.3,0],[1.4,-1.3,0],.022,metal,8)
      for(const [a,b] of [[4.6,2.15],[11,2.1]])strut(kit,[a,1.45,0],[a,b,0],.12,.035,metal);wires(kit,[[4.6,2.13,0],[11,2.08,0]],[[11,2.08,0],[20.1,3.9,0]])
      strut(kit,[19.9,.5,0],[20.2,.02,0],.14,.09,metal);wheel(kit,20.25,-.06,0,.22,.13)
      lamps(kit,[9.4,.46,14.6],[21.77,.84,0])
    },draw:lining
  },
}
