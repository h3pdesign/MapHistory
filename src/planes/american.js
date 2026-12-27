import {airman,airscrew,ball,beside,board,box,canopy,colour,exhausts,fixed,gills,gunTurret,lamps,lining,radial,sheet,strut,tub,turned,wheel,wires} from '../navalPlaneParts.js'

// Fine models of the American aircraft of the bombing war. See src/planes/index.js.
const olive={top:['#4d4f38'],side:'#4d4f38',under:'#868d90',limit:-.45,frame:'#4d4f38',spinner:'#1d1f20'}
const silver={top:['#b9bdbf'],side:'#b9bdbf',under:'#b4b8ba',metal:true,frame:'#8d9294',spinner:'#1d1f20'}
const text=(text,x,y,h,colour='#22252c')=>({text,x,y,h,colour})
/** Front edge and depth of a wing z metres out. */
const at=(rows,z)=>{const i=Math.max(1,rows.findIndex(r=>r[0]>=z)),[a,b]=[rows[i-1],rows[i]],k=(z-a[0])/(b[0]-a[0]);return a.map((v,j)=>v+(b[j]-v)*k)}
const point=(rows,z,k)=>{const [,x,d]=at(rows,z);return [x+d*k,z]}
/** Lines on a wing: ribs at the places given, spars along it, and the outline of a flap from z a to b whose hinge lies at k of the depth. */
const ribs=(rows,list,to=.72)=>list.map(z=>[point(rows,z,.02),point(rows,z,to)])
const spars=(rows,list,a,b)=>list.map(k=>[point(rows,a,k),point(rows,b,k)])
const flap=(rows,a,b,k)=>[point(rows,a,1),point(rows,a,k),point(rows,b,k),point(rows,b,1)]
const frames=(list,top,low)=>list.map(x=>[[x,top],[x,low]])
const row=(from,to,n)=>Array.from({length:n},(_,i)=>from+(to-from)*i/(n-1))

/** Parts of bare metal shine like the painted sheets. Gives back the usual colours. */
function bare(kit){
  const list=['skin','under','cowl','metal','crank'].map(name=>colour(kit,name))
  for(const m of [...list.slice(0,3),kit.materials.frame])m.setValues({color:'#aeb3b5',metalness:.7,roughness:.38})
  return Object.fromEntries(['skin','under','cowl','metal','crank'].map((name,i)=>[name,list[i]]))
}
/** The rounded lip and the dark inside of a cowling, w half as wide and h half as high. */
function mouth(kit,x,y,z,w,h){
  for(const [list,material] of [[[[x+.04,w*.9],[x-.035,w*.87],[x-.02,w*.835],[x+.1,w*.83]],colour(kit,'cowl')],[[[x+.1,w*.83],[x+.6,w*.83],[x+.6,.02]],kit.materials.black]])turned(kit,list,{material,sides:36}).geometry.scale(1,h/w,1).translate(0,y,z)
}
/** A radial engine in its cowling, r half as wide and as high, that runs out l metres behind over the wing. */
function nacelle(kit,{x,y,z,r:[w,h],l,rows=1,cylinders=9,prop,drop=0,gap=.09}){
  const cowl=1.15,k=kit.rings([[x,w*.88,h*.88,y],[x+.05,w*.94,h*.94,y],[x+.18,w*.985,h*.985,y],[x+.45,w,h,y],[x+cowl,w*.97,h*.97,y],[x+cowl+.1,w*.88,h*.9,y],[x+l*.45,w*.84,h*.88,y+drop*.4],[x+l*.7,w*.66,h*.66,y+drop*.8],[x+l*.9,w*.3,h*.3,y+drop],[x+l,.02,.02,y+drop]],{z,around:32,close:'tail',fine:3})
  kit.skin(...k,true)
  mouth(kit,x,y,z,w,h)
  radial(kit,{x:x+.04,y,z,r:w*.78,cylinders,lip:.008,nose:.4,shaft:.1})
  // A second star of cylinders shows only between those of the first.
  if(rows>1)for(let i=0;i<cylinders;i++){const q=(i+.5)/cylinders*2*Math.PI,[a,b]=[Math.cos(q)*w,Math.sin(q)*w];kit.rod([x+.4,y+a*.3,z+b*.3],[x+.4,y+a*.8,z+b*.8],.085,colour(kit,'fins'),12)}
  airscrew(kit,{x:x-gap-.12,y,z,r:prop,spinner:null,shape:[.05,.125,.115]})
  gills(kit,{x:x+cowl-.02,y,z,r:[w*.965,h*.965],long:.2,open:.05,n:14,skip:[[.36,.64]]})
}
/** Two of the crew side by side behind their boards, y the height of the seat. */
function pilots(kit,x,y,z=.42){
  for(const s of [1,-1]){const k=beside(kit,s*z);airman(k,{x,y,vest:false});k.rod([x-.52,y+.1,0],[x-.45,y+.42,0],.02,kit.materials.black,6);k.rod([x-.45,y+.42,-.14],[x-.45,y+.42,.14],.018,kit.materials.black,6)}
  board(kit,{x:x-.75,y:y+.38,w:z*1.9,h:.36,stick:false})
}
/** Head and shoulders of a gunner where the glass is too narrow for more, way 1 looks aft. */
function head(kit,x,y,way=1){ball(kit,x,y,0,[.1,.12,.09],colour(kit,'leather'));ball(kit,x+way*.03,y-.03,0,[.08,.1,.075],colour(kit,'face'));ball(kit,x-way*.02,y-.24,0,[.13,.14,.2],colour(kit,'suit'))}
/** A gun that looks out of a window, way pointing away from it. */
function gun(kit,from,way,long=.95){
  const p=k=>from.map((v,i)=>v+way[i]*k),{rod}=kit
  rod(p(-.35),p(.1),.05,kit.materials.black,8);rod(p(.1),p(long),.02,kit.materials.steel,8);rod(p(.12),p(long*.65),.032,kit.materials.black,8)
  kit.muzzles.push({at:kit.at(...p(long)),way:[-way[0],way[1],way[2]],cal:.0127,kind:'mg'})
}

const b17Wing=[[0,5.95,5.95,-.62,.18],[1.2,6.12,5.75,-.52,.18],[15.82,8.75,2.1,.64,.1]],b17Tail=[[0,17.35,3.75,.62,.11],[6.55,19.15,1.5,.62,.09]]
const b24Wing=[[0,5.96,4,.85,.2],[1,5.99,3.86,.88,.2],[16.76,6.5,1.5,1.5,.12]],b24Tail=[[0,17.1,2.42,.98,.11],[4,17.1,2.42,.98,.11]]
const p47Wing=[[0,2.58,2.85,-.55,.13],[.8,2.61,2.72,-.48,.13],[2,2.65,2.53,-.36,.13],[3.3,2.69,2.26,-.22,.12],[4.3,2.73,1.98,-.12,.11],[5.2,2.8,1.6,-.03,.1],[6.21,2.95,1.1,.07,.09]],p47Tail=[[0,9.08,1.5,.2,.09],[1,9.42,1.24,.2,.09],[2.45,9.82,.72,.2,.08]]
const p38Wing=[[0,3.12,2.88,-.08,.15],[2.44,3.3,2.3,.06,.15],[7,3.65,1.12,.52,.12],[7.92,3.72,.85,.6,.11]],p38Tail=[[0,10.08,1.13,.27,.09],[3.4,10.08,1.13,.27,.09]]
const p51Wing=[[0,2.42,2.98,-.7,.15],[.6,2.64,2.64,-.66,.15],[1,2.8,2.4,-.62,.15],[5.64,3.1,1.25,-.23,.11]],p51Tail=[[0,7.82,1.34,.1,.1],[2,8.18,.85,.1,.09]]
/** Paints a stretch of the sheets in one colour, such as a nose or the panel against glare before the windshield. */
function stretch({top,below,left,right,X,Y,Z,scale},from,to,colour,{half,over}={}){
  for(const c of half?[top]:[top,below]){c.fillStyle=colour;half?c.fillRect(X(from),Z(-half),(to-from)*scale,half*2*scale):c.fillRect(X(from),0,(to-from)*scale,c.canvas.height)}
  if(over!==undefined)for(const c of [left,right]){c.fillStyle=colour;c.fillRect(X(from),0,(to-from)*scale,Y(over))}
}

export const american={
  b17:{
    L:22.66,span:31.65,square:2.05,around:56,open:true,seed:61,round:1.5,tailRound:1.1,scale:62,low:-2.2,high:5.2,paint:olive,
    body:[[.72,.56,.6,-.14],[1.2,.75,.84,-.1],[1.9,.92,1.04,-.05],[2.8,1.04,1.2,-.01],[4,1.13,1.3,0],[6,1.16,1.33,0],[9.5,1.15,1.32,0],[12,1.08,1.22,.03],[14,.93,1.06,.12],[16,.74,.88,.24],[18,.55,.71,.39],[20,.38,.55,.55],[21.2,.29,.44,.65]],
    holes:[[3.5,4.75,.55,2,-.72,.72]],
    wing:b17Wing,tail:b17Tail,
    fins:[{round:.75,s:[[.95,12.4,9.2,0,.03],[1.35,14.5,7.15,0,.045],[1.8,16.2,5.5,0,.06],[2.4,17.5,4.25,0,.08],[3.3,18.45,3.3,0,.09],[4.1,19.05,2.65,0,.09],[4.6,19.45,2.15,0,.08]]}],
    engines:[],
    plan:{walk:[[8.2,1.25],[11.1,1.25],[11.1,1.6],[8.2,1.6]],cuts:[flap(b17Wing,1.6,7.7,.8),flap(b17Wing,8,14.6,.76),flap(b17Wing,8.4,9.9,.9),flap(b17Tail,.5,6,.6)],
      lines:[...ribs(b17Wing,row(2.2,14.6,11)),...spars(b17Wing,[.15,.42,.62],1.3,14.8),...ribs(b17Tail,row(1.4,5.6,4),.6),...spars(b17Tail,[.25],.6,6)],ribs:[[[10.3,10.75,8.1],[10.1,10.6,14.5],16],[[19.75,20.9,.7],[20.1,20.75,5.9],14]]},
    profile:{cuts:[[[20.55,4.7],[20.55,1.1],[20.9,.9]],[[20.1,4.45],[20.5,4.45]],[[6.7,-1.1],[10.6,-1.05]],[[16.95,.75],[17.65,.75],[17.65,-.25],[16.95,-.25],[16.95,.75]]],
      lines:[...frames(row(1.5,20.3,14),1.5,-1.4),[[1.2,.3],[20.4,.75]],[[1.2,-.45],[20.4,.45]],[[5,.95],[17,1]],...[1.9,2.6,3.3,4].map(y=>[[16.4+(y-1.9)*1.05,y],[20.5,y]])],ribs:[[[20.6,21.75,1.1],[20.6,21.55,4.4],14]]},
    windows:[{x:3.1,y:.3,n:1,w:.42,h:.36},{x:14.15,y:.33,w:.95,h:.66},{x:10.4,y:.5,n:1,w:.42,h:.4}],
    signs:{kind:'usa',wing:[11.6,.45,1.05],body:[15.95,.2,.55],letters:[text('OR',12.3,.05,.95,'#d8b54a'),text('R',17.5,.3,.72,'#d8b54a'),text('230377',19.3,2.05,.42,'#d8b54a')],
      tail(c,{X,Y,scale}){c.fillStyle='#e8e6df';c.beginPath();c.moveTo(X(19.95),Y(4.45));c.lineTo(X(19.05),Y(2.75));c.lineTo(X(20.95),Y(2.75));c.fill();c.fillStyle='#22252c';c.font=`bold ${scale*1.1}px Arial`;c.textAlign='center';c.textBaseline='alphabetic';c.fillText('A',X(19.98),Y(2.86))}},
    extra(kit){
      const {rod}=kit,{black,steel,dark}=kit.materials,skin=colour(kit,'skin'),metal=colour(kit,'metal'),under=colour(kit,'under')
      // Nose of clear plastic, bombardier, turret below his chin and guns in the cheeks
      kit.cabin({s:[[0,.04,.04,-.14],[.07,.2,.22,-.14],[.2,.34,.37,-.14],[.42,.47,.5,-.14],[.72,.56,.6,-.14]],bars:[.25,.75],hoops:false})
      airman(kit,{x:1.35,y:-.7,vest:false});box(kit,.8,-.35,0,[.3,.4,.22],black)
      ball(kit,1.55,-1.02,0,[.55,.34,.42],skin);for(const s of [1,-1])gun(kit,[1.2,-1.1,s*.2],[-1,0,0],.85)
      for(const s of [1,-1])gun(kit,[2.15,.18,s*.9],[-.9,.05,s*.42],.8)
      // Flight deck, raised above the round body
      tub(kit,[3.5,4.75,.66,[.95,1],-.1]);pilots(kit,4.45,.42,.36)
      canopy(kit,{s:[[3.2,.42,.1,1.12],[3.62,.68,.64,1],[3.95,.72,.8,.98],[4.4,.74,.82,.98],[4.95,.74,.8,.98]],square:2.9,bars:[.16,.3,.42,.58,.7,.84],frame:.018})
      kit.skin(...kit.rings([[4.0,.4,.02,1.79],[4.2,.56,.03,1.795],[4.95,.58,.04,1.775]],{around:16,fine:2}),true)
      kit.skin(...kit.rings([[4.93,.75,.76,1.02],[5.5,.76,.72,1.02],[6.3,.72,.6,.98],[7.6,.6,.45,.98],[9.4,.42,.32,1.02],[11.2,.2,.18,1.08]],{square:2.4,around:36,fine:4}),true)
      gunTurret(kit,{x:5.72,y:1.7,r:.5,high:.52,guns:2,rise:.1,long:.95,cal:.0127,seat:-.72})
      // Room of the radio operator, ball turret, waist guns and the gunner in the tail
      box(kit,10.7,1.28,0,[.8,.12,.6],kit.materials.glass)
      ball(kit,12.65,-1.38,0,[.57,.57,.55],skin);ball(kit,12.36,-1.46,0,[.36,.36,.3],kit.materials.glass);for(const s of [1,-1])gun(kit,[12.3,-1.52,s*.4],[-.96,-.28,0],.95);rod([12.65,-1,0],[12.65,-1.18,0],.62,skin,28)
      for(const s of [1,-1])gun(kit,[14.15,.34,s*.92],[.25,-.05,s*.97],.85)
      kit.skin(...kit.rings([[21.15,.29,.44,.65],[21.8,.27,.36,.62],[22.05,.2,.26,.52]],{around:28,fine:3}),true)
      canopy(kit,{s:[[20.75,.12,.1,1.06],[21.05,.27,.4,.93],[21.5,.27,.4,.9],[21.95,.2,.26,.76]],bars:[.22,.5,.78],frame:.016});head(kit,21.45,1.02)
      for(const s of [1,-1])gun(kit,[22,.5,s*.1],[1,0,0],.66)
      for(const [z,y,x] of [[3.5,-.36,4.62],[7.25,-.07,5.3]])for(const s of [1,-1]){
        nacelle(kit,{x,y,z:s*z,r:[.72,.72],l:z<4?6.2:4.8,prop:1.77,drop:z<4?.02:.2})
        // Supercharger with its glowing pipe and intakes in the wing below each engine
        const e=x+2.6;rod([x+1.35,y-.5,s*(z+.42)],[e,y-.62,s*(z+.12)],.09,colour(kit,'crank'),10)
      }
      wires(kit,[[9.2,1.32,0],[19.7,4.74,0]])
      rod([2.5,-1,.3],[2.05,-1.5,.3],.016,metal,8);rod([2.05,-1.5,.3],[1.75,-1.5,.3],.016,metal,8)
      lamps(kit,[9.5,.66,15.78],[22.1,.62,0])
    },draw:lining
  },
  p51:{
    L:9.83,span:11.28,square:2.25,around:60,open:true,seed:97,round:.3,tailRound:.25,scale:150,low:-1.5,high:2,paint:{...silver,spinner:'#a8322a',more:k=>{stretch(k,.6,1.25,'#a8322a',{half:.3});stretch(k,1.25,3.25,'#4a4d3b',{half:.3,over:.4})}},
    body:[[.63,.335,.35,0],[.95,.38,.46,-.04],[1.5,.41,.56,-.09],[2.2,.43,.63,-.13],[3,.45,.68,-.16],[3.8,.46,.71,-.15],[4.6,.455,.72,-.13],[5.6,.42,.66,-.14],[6.6,.35,.55,-.17],[7.6,.27,.42,-.165],[8.6,.16,.31,-.155],[9.2,.08,.25,-.15],[9.4,.03,.2,-.15]],
    holes:[[3.5,4.6,.1,2,-.33,.33]],
    wing:p51Wing,tail:p51Tail,
    fins:[{round:.16,s:[[-.32,9.1,.5,0,.1],[0,8.2,1.62,0,.06],[.16,7.1,2.7,0,.02],[.34,7.95,1.82,0,.05],[.55,8.3,1.42,0,.08],[1.4,8.92,.68,0,.09]]}],
    engines:[],
    plan:{walk:[[3.4,.52],[4.95,.52],[4.95,.8],[3.4,.8]],cuts:[flap(p51Wing,.75,3.45,.8),flap(p51Wing,3.5,5.4,.8),flap(p51Tail,.2,1.9,.6),[[3.55,1.9],[4.2,1.9],[4.2,2.75],[3.55,2.75],[3.55,1.9]]],
      lines:[...ribs(p51Wing,[1.4,2,2.6,3.2,3.8,4.4,5],.78),...spars(p51Wing,[.14,.4,.62],.7,5.4),...ribs(p51Tail,[.7,1.2,1.6],.6)],ribs:[[[8.75,9.05,.4],[8.75,8.95,1.8],8]]},
    profile:{cuts:[[[9.18,1.4],[9.18,-.35]],[[1.05,.32],[3.05,.42]],[[1.05,-.1],[3.05,-.1]],[[.95,.5],[.95,-.6]],[[3.05,.6],[3.05,-.9]]],lines:[...frames([1.7,2.4,5.1,5.7,6.4,7.1,7.8,8.5],.7,-.9),[[3.1,.05],[8.6,-.02]],[[3.1,-.4],[8.6,-.3]],[[8.35,.6],[9.18,.6]],[[8.65,1],[9.18,1]]],ribs:[[[9.2,9.75,.1],[9.2,9.6,1.3],7]]},
    soot:[[2.1,.06,3,.16,.18]],
    signs:{kind:'usa',wing:[4.1,.45,.46],body:[6.55,-.08,.3],nose:'#a8322a',noseTo:1.25,letters:[text('B6',5.45,-.05,.5),text('Y',7.5,-.08,.44),text('413691',8.84,.62,.14)],wingBands:[{z:1.6,w:.3,colours:['#e8e6df','#1b1d1f','#e8e6df','#1b1d1f','#e8e6df']}]},
    extra(kit){
      const {rod}=kit,{black}=kit.materials,{skin,metal}=bare(kit)
      airscrew(kit,{x:.62,r:1.7,blades:4,spinner:[.335,.62],shape:[.06,.14,.12],back:.06});exhausts(kit,{x:1.22,y:.06,z:.405,n:6,step:.18,long:.13,out:.045})
      kit.skin(...kit.rings([[.7,.16,.08,-.42],[1,.2,.12,-.47],[1.7,.16,.06,-.62]],{around:20,fine:3}),true);box(kit,.7,-.42,0,[.02,.1,.24],black)
      // Radiator below the body
      kit.skin(...kit.rings([[4.15,.25,.14,-1],[4.35,.29,.18,-.98],[5.3,.3,.23,-.9],[6.3,.24,.17,-.8],[7.05,.13,.06,-.68]],{square:3,around:28,fine:4}),true);box(kit,4.148,-1,0,[.02,.22,.44],black);box(kit,6.75,-.86,0,[.3,.02,.3],black,-.2)
      tub(kit,[3.5,4.6,.33,[.36,.36],-.3]);board(kit,{x:3.6,y:.36,w:.29,h:.28});airman(kit,{x:4.2,y:-.05,vest:true});box(kit,4.72,.32,0,[.3,.2,.4],black);box(kit,4.46,.55,0,[.04,.62,.36],colour(kit,'zinc'),.08)
      canopy(kit,{s:[[3.12,.05,.02,.55],[3.52,.32,.44,.4]],bars:[.3,.7],frame:.014});canopy(kit,{s:[[3.54,.33,.47,.38],[3.8,.355,.6,.35],[4.25,.36,.65,.34],[4.75,.335,.58,.36],[5.25,.24,.36,.42],[5.65,.06,.07,.5]],bars:[],hoops:[0],frame:.014})
      rod([3.4,.62,0],[3.5,.62,0],.03,black,10);ball(kit,3.5,.68,0,[.03,.05,.05],kit.materials.glass)
      for(const z of [2.08,2.32,2.56])fixed(kit,{x:3,y:-.665+(z-.6)*.085,z,long:.18,r:.017,jacket:false})
      rod([5.5,.55,.0],[5.46,1.1,0],.012,skin,6);rod([3.5,-.28,4.7],[3.5,-.5,4.7],.012,metal,6);rod([3.5,-.5,4.7],[3.05,-.5,4.7],.012,metal,8)
      lamps(kit,[3.6,-.2,5.62],[9.76,.4,0])
    },draw:lining
  },
  b24:{
    L:20.22,span:33.53,square:2.8,around:52,open:true,seed:71,round:1.4,tailRound:.12,scale:62,low:-2.4,high:3.4,paint:silver,
    body:[[.72,.5,.72,-.34],[1.1,.72,.98,-.2],[2,.93,1.15,-.15],[2.85,1.01,1.25,-.18],[4.1,1.06,1.46,-.04],[5.2,1.08,1.5,-.08],[8,1.1,1.51,-.14],[10.5,1.09,1.44,-.17],[12.5,1.02,1.29,-.16],[14.5,.92,1.19,-.12],[16.5,.77,.98,.02],[18,.6,.8,.15],[19.3,.46,.62,.26]],
    holes:[[3,4.1,.5,2,-.72,.72]],
    wing:b24Wing,tail:b24Tail,
    fins:[{z:4,start:1.1,round:1.15,s:[[.22,17.03,2.72,0,.08],[2.78,17.03,2.72,0,.08]]}],
    engines:[],
    plan:{cuts:[flap(b24Wing,1.3,9.2,.76),flap(b24Wing,9.4,15.4,.78),flap(b24Wing,10,11.6,.92),flap(b24Tail,.6,3.9,.55)],lines:[...ribs(b24Wing,row(2,15,14),.75),...spars(b24Wing,[.12,.32,.6],1.2,15.4),...ribs(b24Tail,[1.2,2,2.8,3.5],.55)],ribs:[[[8.05,8.7,9.6],[7.75,8.1,15.2],18],[[18.5,19.5,.8],[18.5,19.5,3.8],12]]},
    profile:{cuts:[[[18.85,2.8],[18.85,-.9]],[[6.6,-1.45],[6.6,-.55],[10.6,-.55],[10.6,-1.45]],[[8.6,-.55],[8.6,-1.6]]],lines:[...frames(row(1.4,17,13),1.5,-1.6),[[1.1,.55],[17,.55]],[[1.1,-.35],[17,-.25]],[[1.6,-1],[16,-.8]],...[.2,1,1.8].map(y=>[[17.15,y],[18.8,y]])],ribs:[[[18.9,19.7,-.4],[18.9,19.6,2.3],14]]},
    windows:[{x:1.75,y:.35,w:.34,h:.36},{x:13.2,y:.1,w:1.05,h:.66},{x:9.9,y:.1,w:.36,h:.3}],
    signs:{kind:'usa',wing:[12.6,.45,.95],body:[14.85,-.1,.5],letters:[text('RE',11.5,-.1,.75),text('P',16.4,-.02,.7)],
      tail(c,{X,Y,scale,s}){const put=(t,y)=>{c.save();c.translate(X(18.1),Y(y));if(s>0)c.scale(-1,1);c.fillText(t,0,0);c.restore()};c.fillStyle='#16181a';c.beginPath();c.arc(X(18.1),Y(1.72),scale*.66,0,7);c.fill();c.fillStyle='#e8e6df';c.font=`bold ${scale*.95}px Arial`;c.textAlign='center';c.textBaseline='middle';put('I',1.7);c.fillStyle='#16181a';c.font=`bold ${scale*.34}px Arial`;put('110575',.62)}},
    extra(kit){
      const {rod}=kit,{black,glass}=kit.materials,{skin,metal}=bare(kit)
      // Turret in the nose above the window of the bombardier
      gunTurret(kit,{x:.72,y:.05,r:.56,high:.66,deep:.36,rise:.04,long:.55,cal:.0127,square:1.25,ribs:8,gunner:false})
      head(kit,.95,.42,-1);head(kit,19.35,.62)
      kit.cabin({s:[[.2,.1,.06,-.68],[.36,.34,.2,-.66],[.72,.47,.32,-.62],[1.02,.6,.4,-.66]],square:2.6,bars:[.12,.38,.62,.75,.88],hoops:false})
      tub(kit,[3,4.1,.7,[.78,.98],-.15]);pilots(kit,3.95,.3,.36)
      canopy(kit,{s:[[2.72,.4,.06,1],[3.05,.72,.5,.88],[3.45,.76,.57,.95],[4.1,.78,.46,1.04]],square:3,bars:[.14,.32,.5,.68,.86],frame:.018})
      kit.skin(...kit.rings([[3.6,.44,.02,1.5],[3.75,.5,.025,1.505],[4.3,.5,.05,1.45]],{around:14,fine:2}),true)
      gunTurret(kit,{x:5.3,y:1.42,r:.48,high:.5,rise:.12,long:.85,cal:.0127,seat:-.7,ribs:8})
      ball(kit,12.3,-1.55,0,[.54,.5,.52],skin);ball(kit,12.02,-1.62,0,[.34,.34,.28],glass);for(const s of [1,-1])gun(kit,[11.95,-1.66,s*.38],[-.97,-.24,0],.9);rod([12.3,-1.2,0],[12.3,-1.42,0],.58,skin,28)
      for(const s of [1,-1])gun(kit,[13.2,.1,s*.92],[.25,-.05,s*.97],.85)
      gunTurret(kit,{x:19.55,y:.3,r:.5,high:.56,deep:.34,face:Math.PI,rise:.03,long:.5,cal:.0127,square:1.25,ribs:8,gunner:false})
      for(const [z,y,x] of [[3.32,.42,4.42],[7.6,.6,4.6]])for(const s of [1,-1]){
        nacelle(kit,{x,y,z:s*z,r:[.78,.68],l:4.1,rows:2,cylinders:7,prop:1.77,drop:.35})
        rod([x+1.5,y-.62,s*z],[x+3.2,y-.38,s*z],.13,colour(kit,'crank'),14);rod([x+1.75,y-.62,s*z],[x+1.75,y-.74,s*z],.2,colour(kit,'crank'),20)
      }
      // The large wheels lie open in the wing.
      for(const s of [1,-1]){kit.add(beside(kit,s*5.25).rod([7.7,.8,0],[7.7,.86,0],.74,black,30).geometry,black);wheel(kit,7.7,.85,s*5.25,.68,.26,'y')}
      for(const s of [1,-1]){rod([2.05,.4,s*.9],[1.72,1.22,s*1.25],.022,metal,8);rod([1.72,1.22,s*1.25],[1.45,1.24,s*1.25],.016,metal,8)}
      kit.skin(...kit.rings([[10.6,.03,.03,1.42],[10.75,.12,.13,1.42],[11,.12,.12,1.42],[11.4,.02,.02,1.4]],{around:16,fine:3}),true);rod([10.9,1.1,0],[10.9,1.35,0],.03,skin,8)
      for(const s of [1,-1])wires(kit,[[10.9,1.5,0],[17.6,2.6,s*4]])
      lamps(kit,[7.1,1.49,16.74],[19.6,.95,0])
    },draw:lining
  },
  p47:{
    L:11.02,span:12.42,square:2.1,around:64,open:true,seed:83,round:1.05,tailRound:.9,scale:150,low:-1.6,high:2.4,paint:{...silver,more:k=>{stretch(k,.5,1.1,'#a8322a',{half:.6});stretch(k,1.1,3.6,'#4a4d3b',{half:.32,over:.68})}},
    body:[[.64,.52,.74,-.2],[.72,.58,.8,-.2],[.95,.63,.84,-.2],[1.4,.655,.88,-.22],[2,.68,.95,-.225],[3.4,.7,1,-.2],[4.5,.69,.97,-.21],[6,.63,.85,-.18],[7,.55,.73,-.17],[8,.43,.58,-.15],[9,.28,.44,-.1],[10,.13,.33,-.02],[10.6,.05,.22,.05],[10.8,.02,.12,.08]],
    holes:[[3.95,4.9,.3,2,-.35,.35]],
    wing:p47Wing,tail:p47Tail,
    fins:[{round:.62,s:[[.02,9.6,1.36,0,.06],[.42,9.02,1.95,0,.05],[.7,9.16,1.78,0,.075],[1.3,9.48,1.32,0,.09],[2,9.8,.8,0,.08]]}],
    engines:[],
    plan:{walk:[[3.5,.75],[5.05,.75],[5.05,1.05],[3.5,1.05]],cuts:[flap(p47Wing,.8,3.2,.86),[[4.95,3.3],[4.65,3.3],[3.9,5.72],[4.1,5.72]],flap(p47Tail,.25,2,.55),[[3.3,2.6],[3.95,2.6],[3.95,3.3],[3.3,3.3],[3.3,2.6]]],lines:[...ribs(p47Wing,[1.3,1.9,2.5,3.6,4.2,4.8,5.4],.7),...spars(p47Wing,[.16,.4,.68],.8,5.6),...ribs(p47Tail,[.8,1.3,1.8],.55)],ribs:[[[10.2,10.6,.5],[10.2,10.5,1.9],8]]},
    profile:{cuts:[[[10.25,2],[10.25,-.2]],[[6.7,.13],[7.17,.13],[7.17,-.28],[6.7,-.28],[6.7,.13]],[[1.67,.8],[1.67,-.4]],[[1.98,.8],[1.98,-1.3]]],lines:[...frames([2.7,3.4,5.2,5.9,6.4,7.6,8.3,9],1,-1.3),[[2,.35],[9,.25]],[[2,-.3],[9,-.15]],[[2.7,-.85],[8,-.5]],[[9.3,.95],[10.25,.95]],[[9.6,1.5],[10.25,1.5]]],ribs:[[[10.28,10.95,.4],[10.28,10.7,1.6],8]]},
    soot:[[2.1,-.7,2.6,.2,.14]],
    signs:{kind:'usa',wing:[4.55,.45,.5],body:[7.7,-.02,.29],nose:'#a8322a',noseTo:1.1,letters:[text('HV',5.7,-.05,.55),text('A',8.72,.02,.36),text('276179',9.83,.98,.17)]},
    extra(kit){
      const {rod}=kit,{black,glass}=kit.materials,{skin,metal,crank}=bare(kit)
      mouth(kit,.64,-.2,0,.6,.82);radial(kit,{x:.68,r:.46,rows:2,cylinders:9,lip:.008,nose:.1,shaft:.1});airscrew(kit,{x:.42,r:1.98,blades:4,spinner:null,shape:[.055,.15,.15]});box(kit,.85,-.7,0,[.05,.12,.5],crank)
      gills(kit,{x:1.7,y:-.22,r:[.665,.915],long:.3,open:.03,n:20,skip:[[.3,.7]]})
      // The high back behind the pilot, with a window on each side
      kit.skin(...kit.rings([[4.92,.36,.52,.57],[5.7,.36,.52,.48],[6.5,.31,.46,.4],[7.5,.2,.35,.33],[8.6,.1,.2,.33],[9.1,.03,.08,.4]],{square:2.4,around:36,fine:4}),true)
      for(const s of [1,-1])sheet(kit,[[5.02,.66,s*.385],[5.6,.66,s*.382],[5.36,.94,s*.31],[5.02,.94,s*.34]],.02,black)
      tub(kit,[3.95,4.9,.35,[.62,.62],-.1]);board(kit,{x:4.02,y:.62,w:.31,h:.3});airman(kit,{x:4.6,y:.2,vest:true});box(kit,4.86,.75,0,[.03,.6,.42],colour(kit,'zinc'),.05)
      canopy(kit,{s:[[3.5,.05,.03,.8],[4.05,.36,.5,.62],[4.5,.375,.51,.62],[4.95,.37,.49,.62]],bars:[.22,.4,.6,.78],frame:.015})
      rod([3.75,.88,0],[3.9,.9,0],.022,black,10)
      ;[2.7,2.87,3.03,3.19].forEach((z,i)=>fixed(kit,{x:2.8,y:-.555+z*.105,z,long:.58-i*.14,r:.018}))
      for(const s of [1,-1]){rod([2.2,-.62,s*.62],[2.42,-.66,s*.72],.05,crank,12);rod([2.42,-.66,s*.72],[2.44,-.663,s*.727],.04,black,12);box(kit,6.95,-.08,s*.555,[.4,.34,.05],skin,0,s*.1)}
      box(kit,7.6,-.78,0,[.45,.08,.3],crank,.16)
      strut(kit,[6.12,.88,0],[6.08,1.8,0],.12,.03,skin,.07);wires(kit,[[6.12,1.72,0],[9.8,1.66,0]])
      strut(kit,[2.85,-.02,5.3],[2.75,-.02,5.3],.1,.03,metal);rod([2.8,-.02,5.3],[2.05,-.02,5.3],.013,metal,8)
      lamps(kit,[3.4,.07,6.2],[10.98,.3,0])
    },draw:lining
  },
  p38:{
    L:11.53,span:15.85,square:2.05,around:52,open:true,seed:89,round:1.05,tailRound:.45,scale:115,low:-1.5,high:2,paint:{...silver},
    body:[[.1,.1,.1,-.19],[.25,.19,.2,-.17],[.5,.29,.36,-.15],[.9,.38,.5,-.15],[1.5,.46,.6,-.17],[2.5,.52,.67,-.16],[3.4,.51,.66,-.17],[4.3,.4,.52,-.09],[5,.26,.33,-.03],[5.6,.12,.14,-.02],[6,.02,.02,0]],
    holes:[[3.1,4.05,.0,2,-.38,.38]],
    wing:p38Wing,tail:p38Tail,
    fins:[{z:2.47,start:.75,round:.85,bare:false,s:[[.2,10.05,1.5,0,.07],[1.53,10.05,1.5,0,.07]]}],
    engines:[],
    plan:{cuts:[flap(p38Wing,.6,1.95,.8),flap(p38Wing,3.05,4.55,.78),flap(p38Wing,4.65,7.35,.76),flap(p38Tail,.02,2.3,.52)],lines:[...ribs(p38Wing,[.9,1.5,3.3,3.9,4.5,5.1,5.7,6.3,6.9,7.35],.76),...spars(p38Wing,[.14,.38,.6],.6,7.4),...ribs(p38Tail,[.6,1.2,1.8],.5)],ribs:[[[10.7,11.2,.1],[10.7,11.2,2.2],12]]},
    profile:{cuts:[[[10.93,1.55],[10.93,-.6]],[[1.72,.6],[1.72,-.6]],[[2.92,.6],[2.92,-.8]]],lines:[...frames([2.3,3.7,5.9,6.5,8.2,9,9.7],.6,-.8),[[1.7,.24],[2.9,.24]],[[1.7,-.08],[2.9,-.08]],[[5.5,.1],[10,.2]]],ribs:[[[10.96,11.5,-.2],[10.96,11.5,1.1],8]]},
    signs:{kind:'usa',wing:[5.6,.45,.52],body:[8.45,.1,.24],letters:[text('MC',6.32,-.03,.34),text('O',9.35,.17,.28)]},
    extra(kit){
      const {rod}=kit,{black}=kit.materials,{skin,metal,crank}=bare(kit),z=2.47
      kit.add(kit.solid(...kit.rings([[.95,.02,.01,.34],[1.05,.15,.025,.35],[1.5,.19,.03,.41],[2,.19,.03,.465],[2.72,.17,.03,.49]],{around:16,fine:4})),kit.plain('#4a4d3b'))
      // Four machine guns and a cannon in the nose
      for(const [x,y,w] of [[.62,.15,.13],[.78,.1,.25]])fixed(kit,{x,y,z:w,long:.34,r:.018});rod([.14,-.19,0],[0,-.19,0],.03,black,12);kit.muzzles.push({at:kit.at(0,-.19,0),way:[1,0,0],cal:.02,kind:'burst'})
      tub(kit,[3.1,4.05,.38,[.2,.1],-.5]);board(kit,{x:3.18,y:.3,w:.34,h:.3});airman(kit,{x:3.72,y:-.12,vest:true})
      canopy(kit,{s:[[2.6,.08,.04,.47],[3.15,.4,.58,.25],[3.95,.42,.68,.15],[4.35,.33,.48,.17],[4.78,.06,.05,.4]],bars:[.2,.4,.6,.8],frame:.015})
      for(const s of [1,-1]){
        // Boom with its engine, supercharger on top and radiators on both sides
        kit.skin(...kit.rings([[1.74,.35,.36,0],[2.05,.44,.47,-.03],[2.5,.49,.57,-.07],[3.1,.5,.6,-.1],[4,.5,.61,-.11],[5,.44,.52,-.09],[6,.38,.46,-.03],[7,.31,.39,.01],[8,.25,.31,.07],[9,.18,.23,.13],[10,.12,.14,.19],[10.9,.04,.05,.25]],{z:s*z,around:44,fine:4}),false)
        airscrew(kit,{x:1.72,z:s*z,r:1.75,spinner:[.36,.55],shape:[.06,.15,.12],spin:s,back:.05})
        for(const o of [1,-1]){
          kit.skin(...kit.rings([[2.05,.05,.07,.02],[2.2,.07,.1,.02],[2.62,.02,.05,.03]],{z:s*z+o*.46,around:14,fine:3}),true);rod([2.04,.02,s*z+o*.46],[2.06,.02,s*z+o*.46],.045,black,12)
          kit.skin(...kit.rings([[6.75,.13,.3,.03],[6.95,.17,.34,.03],[7.4,.18,.33,.05],[7.95,.03,.24,.08]],{z:s*z+o*.27,square:2.6,around:24,fine:3}),true);box(kit,6.748,.03,s*z+o*.3,[.02,.48,.17],black)
          rod([3.05,.3,s*z+o*.36],[3.5,.36,s*z+o*.3],.05,crank,10)
        }
        rod([5.2,.36,s*z],[5.2,.45,s*z],.24,crank,28);rod([5.2,.45,s*z],[5.2,.47,s*z],.13,black,20);rod([5.2,.44,s*z],[5.75,.42,s*z],.05,crank,10);box(kit,4.15,.51,s*z,[.55,.13,.34],skin,-.06);box(kit,3.87,.5,s*z,[.02,.09,.28],black)
      }
      rod([1.05,-.62,0],[1.05,-1.12,0],.02,skin,8);ball(kit,1.05,-1.12,0,[.05,.025,.025],skin);rod([4.1,.36,-6],[4.1,.08,-6],.012,metal,6);rod([4.1,.08,-6],[3.5,.08,-6],.012,metal,8)
      rod([10.75,.29,0],[10.75,.52,0],.02,skin,8);ball(kit,10.7,.52,0,[.16,.035,.035],skin)
      wires(kit,[[4.6,.55,0],[10.5,1.4,z]],[[4.6,.55,0],[10.5,1.4,-z]])
      lamps(kit,[4.1,.6,7.9]);for(const s of [1,-1])ball(kit,11.55,.4,s*z,[.02,.03,.02],colour(kit,'lamp'))
    },draw:lining
  }
}
