// Draws ships and aircraft from the side, bow to the right, on a sheet of 200 by 172 units. The water stands at 150.
// Every painter takes a canvas context. src/ships.js says which vessel is drawn with which one.
export const SHEET=[200,172],SEA=150
const WOOD='#8a5a30',DARK='#3b2a1e',MAST='#8b5e34',CANVAS='#f6edd6',ROPE='#4a3a2acc'

const line=(c,points)=>{c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))}
// What suits the size a vessel is drawn in. Ropes and smoke go to a sheet of their own, so that they get no edge; on small
// pictures ropes, seams and letters are left out, and masts and yards keep about a pixel.
let fine=null
export function sketch(scale,air,paint){
  fine={scale,air,small:scale<.3}
  try{paint()}finally{fine=null}
}
function aloft(c,draw){
  if(!fine)return draw(c)
  const {air}=fine
  air.save();air.setTransform(c.getTransform());air.lineCap='round';draw(air);air.restore()
}
function stroke(c,points,colour,width){
  if(colour===ROPE&&fine){
    if(!fine.small)aloft(c,c=>{line(c,points);c.strokeStyle=ROPE;c.lineWidth=Math.max(width,.7/fine.scale);c.stroke()})
    return
  }
  line(c,points);c.strokeStyle=colour;c.lineWidth=fine&&width>=2.4?Math.max(width,.8/fine.scale):width;c.stroke()
}
function fill(c,points,colour){line(c,points);c.closePath();c.fillStyle=colour;c.fill()}
const block=(c,x,y,w,h,colour)=>{c.fillStyle=colour;c.fillRect(x,y,w,h)}
const dot=(c,x,y,r,colour)=>{c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=colour;c.fill()}
// The same drawings with depth, as the second style. The sheet is then the middle plane of the ship, seen from ahead and a
// little above. Hulls and houses are laid out in slices from the far side to the near one, each a cut through the
// drawing, and square sails stand across the ship.
let depth=null,girth=0
// How far a place moves on the sheet for each unit towards the viewer.
const ASIDE=-.62,DOWN=.34
// reach(z) gives the part of a slice between stern and stem, z from 0 in the middle to 1 at the side.
const reach=(z,full)=>[full?(1-Math.max(0,(z-full)/(1-full||1))**2.6)**.5:(1-z**2.2)**.6,(1-z**2.4)**.62]
// path sets the outline and draw paints it, both on the canvas they are given. half is half the width of the body, full the
// width of the stern as a part of it, and round makes a body turned on its long axis.
function slab(c,path,draw,{half,from=0,to=200,full=.62,top='#c39a64',round,taper=.45}={}){
  if(!depth){path(c);return draw(c)}
  girth=round?0:half
  const {far,step}=depth,mid=(from+to)/2,long=(to-from)/2,n=Math.max(2,Math.ceil(half/(round?step*.5:step)))
  far.setTransform(c.getTransform())
  for(let i=-n;i<=n;i++){
    const z=i/n,k=i<0?far:c
    k.save();k.translate(z*half*ASIDE,z*half*DOWN)
    if(round){
      const w=Math.sqrt(Math.max(0,1-z*z))
      k.translate(mid,round);k.scale(1-taper+taper*w,w);k.translate(-mid,-round)
      if(w>.05){path(k);draw(k)}
    }else{
      const [a,b]=reach(Math.abs(z),full)
      // Cuts lie on whole pixels, so that no seams show.
      const t=k.getTransform(),snap=x=>(Math.round(t.a*x+t.e)-t.e)/t.a
      const left=snap(mid-long*a-(a>.97?20:0)),right=snap(mid+long*b+(b>.97?20:0))
      k.beginPath();k.rect(left,-90,Math.max(0,right-left),360);k.clip()
      if(i<n){path(k);k.clip();k.fillStyle=top;k.fill();k.translate(0,2.1)}
      path(k);draw(k)
    }
    k.restore()
  }
}
// One log of a raft, z units towards the viewer. Those behind the mast go to the far part.
function slabLog(c,z,draw){
  if(z>0)return near(c,draw,z)
  const {far}=depth
  far.save();far.setTransform(c.getTransform());far.translate(z*ASIDE,z*DOWN);draw(far);far.restore()
}
// Draws something on the near side of the hull, or z units from the middle.
export function near(c,draw,z=girth){
  if(!depth)return draw()
  c.save();c.translate(z*ASIDE,z*DOWN);draw();c.restore()
}
export function solid(paint,c,far,sea,step){
  depth={far,sea,step};girth=0
  try{
    c.translate(16,-2);c.transform(.84,.13,0,.93,0,0)
    paint(c)
  }finally{depth=null}
}
// Light from the bow, shade towards the stern, over whatever path is set.
function shade(c,x1,y1,x2,y2,from='#0000004d',to='#ffffff40'){
  const g=c.createLinearGradient(x1,y1,x2,y2)
  g.addColorStop(0,from);g.addColorStop(.6,'#ffffff00');g.addColorStop(1,to)
  c.fillStyle=g;c.fill()
}
function cloth(c,path,box,colour,mark){
  path();c.fillStyle=colour;c.fill()
  if(mark){c.save();path();c.clip();mark(c,box);c.restore();path()}
  shade(c,box[0],0,box[2],0)
  c.strokeStyle='#5b472fb3';c.lineWidth=fine?Math.max(1.3,.6/fine.scale):1.3;c.stroke()
}
// Emblems on sails. A box is left, top, right and bottom.
const middle=([a,b,d,e])=>[(a+d)/2+3,(b+e)/2,Math.min(d-a,e-b)]
export const marks={
  cross:colour=>(c,box)=>{
    const [x,y,s]=middle(box)
    block(c,x-s*.07,y-s*.4,s*.14,s*.8,colour);block(c,x-s*.4,y-s*.07,s*.8,s*.14,colour)
  },
  // The cross of the Order of Christ, with wide ends.
  christ:(c,box)=>{
    const [x,y,s]=middle(box),r=s*.4
    for(let i=0;i<4;i++){c.save();c.translate(x,y);c.rotate(i*Math.PI/2);fill(c,[[-s*.05,0],[-s*.05,-r*.6],[-s*.17,-r],[s*.17,-r],[s*.05,-r*.6],[s*.05,0]],'#c1272d');c.restore()}
  },
  ringed:(c,box)=>{
    const [x,y,s]=middle(box)
    marks.cross('#b3261e')(c,box)
    c.beginPath();c.arc(x,y,s*.25,0,7);c.strokeStyle='#b3261e';c.lineWidth=s*.08;c.stroke()
  },
  stripes:colour=>(c,[a,b,d,e])=>{const w=(d-a+16)/9;for(let i=0;i<9;i+=2)block(c,a-4+i*w,b-6,w,e-b+16,colour)},
  sun:colour=>(c,box)=>{const [x,y,s]=middle(box);dot(c,x,y,s*.27,colour)},
  pyramid:(c,box)=>{const [x,y,s]=middle(box);dot(c,x,y-s*.13,s*.2,'#e8a33d');fill(c,[[x-s*.4,y+s*.3],[x-s*.18,y+s*.3],[x-s*.18,y+s*.15],[x-s*.09,y+s*.15],[x-s*.09,y],[x+s*.09,y],[x+s*.09,y+s*.15],[x+s*.18,y+s*.15],[x+s*.18,y+s*.3],[x+s*.4,y+s*.3]],'#8a3b24')},
  // The bearded face on the raft's sail.
  face:(c,box)=>{
    const [x,y,s]=middle(box),ink='#9c2f1f'
    c.beginPath();c.ellipse(x,y,s*.27,s*.36,0,0,7);c.strokeStyle=ink;c.lineWidth=s*.05;c.stroke()
    dot(c,x-s*.11,y-s*.09,s*.07,ink);dot(c,x+s*.11,y-s*.09,s*.07,ink)
    block(c,x-s*.03,y-s*.06,s*.06,s*.17,ink);block(c,x-s*.13,y+s*.15,s*.26,s*.07,ink)
    for(let i=-2;i<3;i++)stroke(c,[[x+i*s*.07,y-s*.36],[x+i*s*.1,y-s*.48]],ink,s*.035)
  }
}
export function square(c,x,top,bottom,w1,w2,{colour=CANVAS,mark,belly=9,yard=MAST}={}){
  if(depth){
    // Seen from ahead: the yard runs from the far side on the right to the near one on the left, the sail swells to the bow.
    const swell=belly*1.1,rise=(bottom-top)*.12
    c.save();c.transform(-ASIDE*1.15,-DOWN*1.15,0,1,x,0)
    cloth(c,()=>{
      c.beginPath();c.moveTo(-w1/2,top);c.lineTo(w1/2,top)
      c.quadraticCurveTo(w1/2+swell*1.5,(top+bottom)/2,w2/2+swell*.6,bottom)
      c.quadraticCurveTo(swell*1.6,bottom-rise,-w2/2+swell*.6,bottom)
      c.quadraticCurveTo(-w1/2+swell*1.5,(top+bottom)/2,-w1/2,top)
      c.closePath()
    },[-w2/2+swell*.7,top,w2/2+swell*.7,bottom],colour,mark&&((k,box)=>mark(k,[box[0]+2,box[1],box[2]-2,box[3]])))
    stroke(c,[[-w1/2-3,top],[w1/2+3,top]],yard,3)
    return c.restore()
  }
  const box=[x-w2/2,top,x+w2/2+belly,bottom]
  cloth(c,()=>{
    c.beginPath();c.moveTo(x-w1/2,top)
    c.lineTo(x+w1/2,top)
    c.quadraticCurveTo(x+w1/2+belly*1.5,(top+bottom)/2,x+w2/2+belly*.5,bottom)
    c.quadraticCurveTo(x+belly*.4,bottom-belly*.75,x-w2/2+belly*.3,bottom)
    c.quadraticCurveTo(x-w1/2+belly*.9,(top+bottom)/2,x-w1/2,top)
    c.closePath()
  },box,colour,mark)
  stroke(c,[[x-w1/2-3,top],[x+w1/2+3,top]],yard,2.6)
}
// Any sail with three or four corners. bend pushes its sides towards the bow.
export function sail(c,corners,{colour=CANVAS,mark,bend=5}={}){
  const xs=corners.map(p=>p[0]),ys=corners.map(p=>p[1])
  cloth(c,()=>{
    c.beginPath();c.moveTo(...corners[0])
    for(let i=1;i<=corners.length;i++){
      const [a,b]=corners[i-1],[x,y]=corners[i%corners.length]
      c.quadraticCurveTo((a+x)/2+bend,(b+y)/2,x,y)
    }
    c.closePath()
  },[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)],colour,mark&&((c,box)=>{
    if(corners.length>3)return mark(c,box)
    const x=xs.reduce((a,b)=>a+b)/3,y=ys.reduce((a,b)=>a+b)/3,r=Math.min(box[2]-box[0],box[3]-box[1])*.21
    mark(c,[x-r-6,y-r+4,x+r-6,y+r+4])
  }))
}
// A lateen sail on its long yard: x is the mast, the front end is low, the peak high towards the stern.
export function lateen(c,x,top,deck,wide,{colour=CANVAS,mark}={}){
  const front=[x+wide*.5,deck-6],peak=[x-wide*.42,top-4],foot=[x-wide*.46,deck-10]
  sail(c,[front,peak,foot],{colour,mark,bend:4})
  stroke(c,[[front[0]+4,front[1]+4],[peak[0]-3,peak[1]-5]],MAST,2.8)
}
export function battened(c,x,top,bottom,front,back,colour='#b5653a',n=6){
  const edge=i=>{const u=i/n;return [x+front*(.8+.2*u),top+10+(bottom-top-10)*u,x-back*(.62+.38*Math.sin(Math.min(1,u*1.25)*Math.PI/2)),top+(bottom-top+3)*u]}
  cloth(c,()=>{
    c.beginPath()
    for(let i=0;i<=n;i++){const [a,b]=edge(i);i?c.lineTo(a,b):c.moveTo(a,b)}
    for(let i=n;i>=0;i--){const [,,a,b]=edge(i);if(i<n){const [,,p,q]=edge(i+1);c.quadraticCurveTo((a+p)/2+5,(b+q)/2,a,b)}else c.lineTo(a,b)}
    c.closePath()
  },[x-back,top,x+front,bottom],colour)
  for(let i=0;i<=n;i++){const [a,b,d,e]=edge(i);stroke(c,[[a+2,b],[d-2,e]],'#4e2a17',1.7)}
}
export function flag(c,x,y,colours,{wide=17,tall=10,cross,upright,saltire,canton}={}){
  if(!colours)return
  stroke(c,[[x,y-2],[x,y+tall+5]],'#4a3a2a',1.4)
  const n=colours.length
  colours.forEach((colour,i)=>upright?block(c,x+i*wide/n,y,wide/n+.3,tall,colour):block(c,x,y+i*tall/n,wide,tall/n+.3,colour))
  if(cross){block(c,x+wide*.3,y,tall*.26,tall,cross);block(c,x,y+tall*.37,wide,tall*.26,cross)}
  if(saltire){stroke(c,[[x+.8,y+.8],[x+wide-.8,y+tall-.8]],saltire,1.8);stroke(c,[[x+wide-.8,y+.8],[x+.8,y+tall-.8]],saltire,1.8)}
  if(canton)block(c,x,y,wide*.42,tall*.6,canton)
}
function smoke(c,x,y,size=1,colour='#c6cbce'){
  aloft(c,c=>{
    for(const [dx,dy,r,a] of [[-3,-6,4.5,.8],[-10,-12,6.5,.62],[-21,-16,8,.45],[-34,-18,8.5,.28]]){c.globalAlpha=a;dot(c,x+dx*size,y+dy*size,r*size,colour)}
    c.globalAlpha=1
  })
}
function funnel(c,{x,y=110,w=10,h=26,colour='#d9b45a',top='#22201f',band,fume=.8,rake=0}){
  if(fume)smoke(c,x-rake,y-h,fume)
  const at=(u,v)=>[x+u*w/2-rake*v,y-h*v]
  slab(c,c=>{line(c,[at(-1,0),at(1,0),at(1,1),at(-1,1)]);c.closePath()},c=>{
  c.fillStyle=colour;c.fill()
  fill(c,[at(-1,.8),at(1,.8),at(1,1),at(-1,1)],top)
  if(band)fill(c,[at(-1,.5),at(1,.5),at(1,.68),at(-1,.68)],band)
  line(c,[at(-1,0),at(1,0),at(1,1),at(-1,1)]);c.closePath();shade(c,x-w/2,0,x+w/2,0)
  },{half:w*.5,from:x-w/2-rake,to:x+w/2,full:0,top:'#15171a'})
}
// Letters stay readable when the picture is turned round.
function letter(c,text,x,y,size,colour){
  if(fine&&size*fine.scale<4.5)return
  c.save();c.translate(x,y)
  if(c.getTransform().a<0)c.scale(-1,1)
  c.fillStyle=colour;c.font=`700 ${size}px Inter,Arial,sans-serif`;c.textAlign='center';c.fillText(text,0,0)
  c.restore()
}
function person(c,x,y,colour,{hat,size=1,paddle}={}){
  if(paddle)stroke(c,[[x-2,y-15*size],[x+paddle,y+6]],'#6b4423',1.8)
  c.beginPath();c.ellipse(x,y-5*size,4.2*size,7*size,.12,0,7);c.fillStyle=colour;c.fill()
  dot(c,x+1,y-14*size,3.4*size,'#b67d55')
  if(hat)fill(c,[[x-4*size,y-15*size],[x+6*size,y-15*size],[x+1,y-20*size]],hat)
}

// The hull hangs below its upper edge, from the stern on the left to the stem on the right.
// bands follow the curve of the planks: distance below the edge, width and colour.
export function hull(c,{edge,colour=WOOD,bow=[178,142],stern=[-4,140],feet=[34,160],bands=[],ports,sheer,curve,below='#00000059',half,full}){
  const span=[Math.min(...edge.map(p=>p[0])),Math.max(...edge.map(p=>p[0]))+4]
  const first=edge[0],last=edge.at(-1)
  const path=c=>{
    c.beginPath();c.moveTo(...first)
    if(curve)for(let i=1;i<edge.length;i++){const [x,y]=edge[i],[a,b]=edge[i-1],m=(a+x)/2;c.bezierCurveTo(m,b,m,y,x,y)}
    else edge.slice(1).forEach(p=>c.lineTo(...p))
    c.quadraticCurveTo(...bow,feet[1],SEA+4)
    c.lineTo(feet[0],SEA+4)
    c.quadraticCurveTo(first[0]+stern[0],stern[1],...first)
    c.closePath()
  }
  slab(c,path,c=>{
    c.fillStyle=colour;c.fill()
    c.save();path(c);c.clip()
    // Planks run in one even curve, whatever stands on the deck.
    const [a,b,d]=sheer||[first[1],Math.max(...edge.map(p=>p[1])),last[1]]
    const plank=(down,tint,width)=>{c.beginPath();c.moveTo(first[0]-20,a+down);c.quadraticCurveTo((first[0]+last[0])/2,2*b-(a+d)/2+down,last[0]+20,d+down);c.strokeStyle=tint;c.lineWidth=width;c.stroke()}
    if(!fine?.small)for(let down=5;down<60;down+=6)plank(down,'#00000024',1)
    for(const [down,width,tint] of bands)plank(down+width/2,tint,width)
    for(const {down,n,colour:tint='#1c1613',size=5,from=.16,to=.84} of ports?[ports].flat():[]){
      for(let i=0;i<n;i++){
        const u=from+(to-from)*i/(n-1),x=first[0]-20+(last[0]-first[0]+40)*u,y=(1-u)**2*a+2*u*(1-u)*(2*b-(a+d)/2)+u*u*d+down
        block(c,x-size/2,y-size/2,size,size,tint)
      }
    }
    const g=c.createLinearGradient(0,Math.min(first[1],last[1]),0,SEA+4)
    g.addColorStop(0,'#ffffff33');g.addColorStop(.45,'#ffffff00');g.addColorStop(1,below)
    c.fillStyle=g;c.fillRect(0,0,200,172)
    c.restore()
    path(c);c.strokeStyle='#2a1c12';c.lineWidth=1.8;c.stroke()
  },{half:half??(span[1]-span[0])*.13,from:span[0],to:span[1],full})
}
// Water along the hull, so that the vessel sits in it.
export function water(c,from=26,to=180){
  if(depth){
    const k=depth.sea,mid=(from+to)/2+2,ring=(more,y)=>{k.beginPath();for(let i=0;i<=40;i++){const a=i*Math.PI/20,z=(girth+more)*Math.sin(a),x=mid+((to-from)/2+more+8)*Math.cos(a)*(1-.1*Math.sin(a)**2);k.lineTo(x+z*ASIDE,y+z*DOWN)}k.closePath()}
    k.setTransform(c.getTransform());k.lineJoin='round'
    ring(9,SEA+5);const g=k.createLinearGradient(0,SEA-10,0,SEA+22);g.addColorStop(0,'#bfe3ee');g.addColorStop(.5,'#6fb4cf');g.addColorStop(1,'#3f8fb3');k.fillStyle=g;k.fill()
    ring(3,SEA+4);k.fillStyle='#cdeaf3';k.fill()
    return
  }
  c.beginPath();c.moveTo(from-22,SEA+5)
  c.bezierCurveTo(from+10,SEA-3,from+30,SEA+3,(from+to)/2,SEA+1)
  c.bezierCurveTo(to-30,SEA-1,to-10,SEA-7,to+12,SEA+5)
  c.quadraticCurveTo((from+to)/2,SEA+17,from-22,SEA+5)
  c.closePath()
  const g=c.createLinearGradient(0,SEA-4,0,SEA+12)
  g.addColorStop(0,'#eefaff');g.addColorStop(.45,'#8fc6da');g.addColorStop(1,'#3f8fb3')
  c.fillStyle=g;c.fill()
  c.beginPath();c.moveTo(from-4,SEA+5);c.quadraticCurveTo((from+to)/2,SEA+11,to-6,SEA+4)
  c.strokeStyle='#ffffffcc';c.lineWidth=2;c.stroke()
}

// Painters keep what they were given as `look`; the models of the ships register are built from it, see voyageModels.js.
const known=(kind,make)=>(look={})=>Object.assign(make(look),{look:{kind,...look}})
// Upper edges of hulls by build.
export const edges={
  bark:{edge:[[22,110],[62,118],[118,120],[168,112]],curve:true},
  bluff:{edge:[[22,104],[56,109],[62,115],[128,118],[134,112],[166,108]],bow:[176,128]},
  caravel:{edge:[[22,98],[58,106],[60,116],[118,121],[170,107]],bow:[176,138]},
  carrack:{edge:[[18,82],[56,90],[57,104],[76,106],[77,119],[124,121],[130,101],[176,92],[172,104],[160,112]],sheer:[96,121,104],bow:[166,138]},
  galleon:{edge:[[16,78],[48,88],[49,99],[78,104],[79,115],[128,117],[131,107],[160,107],[161,114],[188,109],[186,115],[164,124]],sheer:[90,118,108],bow:[164,142]},
  // Seventeenth century by country, laid over the galleon. body holds the measures of byBuild in voyageModels.js that differ.
  dutch:{edge:[[17,66],[44,80],[45,92],[72,103],[73,113],[134,119],[139,110],[164,107],[186,105],[184,112],[164,124]],sheer:[80,125,104],bow:[166,142],body:{entry:.26,full:2.6,transom:.42,home:.3}},
  indiaman:{edge:[[14,74],[36,84],[37,93],[82,103],[83,112],[134,116],[135,106],[164,103],[165,110],[187,106],[185,113],[166,124]],sheer:[88,121,104],bow:[167,142],body:{entry:.22,full:2.8,transom:.62,home:.12}},
  vasa:{edge:[[12,54],[30,62],[31,72],[52,80],[53,91],[84,101],[85,111],[130,115],[131,103],[158,103],[159,111],[194,108],[191,114],[162,124]],sheer:[82,122,106],bow:[163,142],body:{entry:.32,full:2.1,transom:.44,home:.36,vh:.54}},
  english:{edge:[[18,84],[52,92],[53,101],[86,107],[87,116],[122,118],[123,109],[162,107],[163,113],[188,101],[186,110],[165,124]],sheer:[92,119,106],bow:[164,142],body:{entry:.34,full:2.2,transom:.64,home:.3}},
  twodecker:{edge:[[16,90],[60,96],[61,102],[94,105],[95,111],[122,111],[123,104],[166,102],[167,107],[186,99],[184,108],[167,122]],sheer:[96,112,103],bow:[168,140],body:{entry:.24,full:2.6,transom:.66,home:.2}},
  round:{edge:[[20,96],[54,106],[104,117],[150,108],[172,92]],curve:true,bow:[176,140]},
  liner:{edge:[[20,112],[60,118],[120,119],[172,108]],curve:true,bow:[168,136],stern:[4,146]},
  small:{edge:[[46,122],[80,128],[120,128],[156,117]],curve:true,bow:[158,146],feet:[56,146],stern:[0,146]}
}
// Ships with masts. Each mast has a place, a height and its sails: a number of square ones, or lateen, gaff, bermuda or junk.
export const sailing=known('sailing',function({build='bark',hull:look={},masts,jibs=2,sprit=[194,96],colour,mark,funnels=[],flag:ensign,top,rail,extra,before,ropes=true}){
  return c=>{
    const shape={...edges[build],...look},{edge}=shape
    const deck=x=>{const i=Math.max(1,edge.findIndex(p=>p[0]>=x)),[a,b]=edge[i-1],[d,e]=edge[i];return b+(e-b)*(x-a)/(d-a||1)}
    const bow=edge.reduce((m,p)=>p[0]>m[0]?p:m)
    before?.(c)
    if(sprit)stroke(c,[[bow[0]-14,bow[1]+5],sprit],MAST,3.2)
    for(const f of funnels)funnel(c,{y:deck(f.x)+3,...f})
    if(ropes)masts.forEach((m,i)=>{
      const base=deck(m.x)
      for(const dx of [-15,-9,9])stroke(c,[[m.x,m.top+16],[m.x+dx,base+1]],ROPE,.8)
      const next=masts[i+1]
      stroke(c,[[m.x,m.top+6],next?[next.x,deck(next.x)-26]:sprit||bow],ROPE,.9)
    })
    const lead=masts.at(-1)
    for(const m of masts)stroke(c,[[m.x,deck(m.x)+4],[m.x-(m.rake||0),m.top]],m.wood||MAST,m.thick||3.4)
    for(const m of masts){
      const base=deck(m.x),{x}=m,wide=m.wide||46,tint=m.colour||colour,sign=m.mark===undefined?mark:m.mark,style={colour:tint,mark:sign}
      if(m.gaff)sail(c,[[x-1,base-7],[x-1,m.top+(m.square?46:20)],[x-wide*.62,m.top+(m.square?34:7)],[x-wide,base-9]],{...style,bend:3})
      if(m.gaff){stroke(c,[[x,m.top+(m.square?46:20)],[x-wide*.66,m.top+(m.square?33:6)]],MAST,2.2);stroke(c,[[x,base-6],[x-wide-3,base-8]],MAST,2.2)}
      if(m.topsail)sail(c,[[x-1,m.top+18],[x-1,m.top+1],[x-wide*.55,m.top+6]],{...style,bend:1})
      if(m.bermuda){sail(c,[[x-1,base-8],[x-1,m.top+3],[x-wide,base-9]],{...style,bend:-3});stroke(c,[[x,base-7],[x-wide-2,base-8]],m.wood||MAST,2)}
      if(m.lateen)lateen(c,x,m.top,base,wide,style)
      if(m.junk)battened(c,x,m.top,base-5,wide*.3,wide*.7,tint)
      if(m.square){
        // The lowest sail is the largest.
        const n=m.square,low=base-(m.clear||9),high=m.top+(m.pole??9),sum=n*(n+1)/2+n*1.1
        let y=high
        for(let i=0;i<n;i++){
          const tall=(low-high)*(i+2.1)/sum,w1=wide*(.52+.48*i/Math.max(1,n-1)),w2=wide*(.52+.48*Math.min(1,(i+1)/Math.max(1,n-1)))
          square(c,x,y,y+tall-2.5,n===1?wide:w1,n===1?wide*1.04:w2,{...style,mark:i===n-1||m.all?sign:null,belly:m.belly||Math.min(9,tall*.3)})
          y+=tall
        }
      }
      if(m.nest)fill(c,[[x-6,m.top+m.nest],[x+6,m.top+m.nest],[x+4,m.top+m.nest+7],[x-4,m.top+m.nest+7]],'#6d4a2a')
    }
    // Staysails between the last mast and the bowsprit.
    if(sprit)for(let i=0;i<jibs;i++){
      const reach=sprit[0]-lead.x,tip=[sprit[0]-2-i*reach*.24,sprit[1]+i*3],head=[lead.x+5+i*2,lead.top+16+i*17]
      sail(c,[tip,head,[lead.x+reach*(.42-i*.12),deck(lead.x)-12]],{colour:lead.jib||colour,bend:4})
    }
    hull(c,shape)
    if(rail)stroke(c,edge,rail,2.4)
    extra?.(c,deck)
    if(ensign)flag(c,edge[0][0]+2,edge[0][1]-20,...ensign)
    if(top)flag(c,lead.x===masts[0].x?lead.x:(masts.find(m=>m.top===Math.min(...masts.map(n=>n.top)))).x,Math.min(...masts.map(m=>m.top))-2,...top)
    water(c,shape.feet?.[0]??34,shape.feet?.[1]??160)
  }
})
// A round shield row or oars along the side.
export function oars(c,from,to,n,colour='#c9a067',y=132){near(c,()=>{for(let i=0;i<n;i++){const x=from+(to-from)*i/(n-1);stroke(c,[[x,y],[x-13-(depth?6:0),SEA+(depth?11:7)]],colour,1.8)}})}
export function shields(c,from,to,n,y){near(c,()=>{for(let i=0;i<n;i++){const u=i/(n-1),x=from+(to-from)*u;dot(c,x,y+7*Math.sin(u*Math.PI),5.2,['#b3382a','#e0b545','#2c2c30'][i%3]);dot(c,x,y+7*Math.sin(u*Math.PI),1.7,'#ddd5c4')}})}

// Open boats and long ships: a slim hull with raised ends.
export const longship=known('longship',function({beast,shields:guard,wide=1,colour='#7a4c28',sail:tint='#f3e7cd',mark,men}){
  return c=>{
    const f=guard?1:1.02
    stroke(c,[[100,132],[100,22]],MAST,4)
    for(const [x,y] of [[24,104],[178,104]])stroke(c,[[100,26],[x,y]],ROPE,1)
    square(c,100,32,112,94*wide,98*wide,{colour:tint,mark,belly:12})
    slab(c,c=>{
      c.beginPath();c.moveTo(12,84)
      c.bezierCurveTo(16,118,50,128*f,100,128*f);c.bezierCurveTo(150,128*f,184,118,190,80)
      c.bezierCurveTo(196,112,184,146,158,SEA+4);c.lineTo(42,SEA+4);c.bezierCurveTo(16,146,4,112,12,84);c.closePath()
    },c=>{
      c.fillStyle=colour;c.fill();shade(c,0,154,0,100,'#00000066','#ffffff40')
      c.strokeStyle='#2a1c12';c.lineWidth=1.8;c.stroke()
    },{half:guard?19:24,from:4,to:196,full:0})
    for(const d of [6,12,18]){c.beginPath();c.moveTo(20,112+d*.7);c.quadraticCurveTo(100,142+d,182,112+d*.7);c.strokeStyle='#00000038';c.lineWidth=1;c.stroke()}
    if(beast){
      c.beginPath();c.moveTo(182,96);c.quadraticCurveTo(188,72,178,60);c.lineTo(172,54);c.lineTo(181,54);c.lineTo(179,46);c.quadraticCurveTo(190,46,199,58);c.lineTo(191,60);c.lineTo(198,65);c.quadraticCurveTo(190,68,190,74);c.quadraticCurveTo(193,86,190,96);c.closePath()
      c.fillStyle='#b9822f';c.fill();c.stroke();dot(c,186,55,1.8,'#1d130b')
      c.beginPath();c.arc(14,79,6,1.2,6);c.strokeStyle='#a3702f';c.lineWidth=4;c.stroke()
    }
    if(guard){oars(c,52,158,10,'#d2aa70',136);shields(c,42,160,12,122)}
    men?.(c)
    water(c,42,164)
  }
})
export function egyptian(c){
  // As in the reliefs of Deir el-Bahari: one wide low sail between two yards, a cable above the deck, a stern like a lotus.
  stroke(c,[[96,130],[96,38]],MAST,4.4)
  square(c,96,48,100,132,140,{colour:'#f4ead0',belly:8,yard:'#7a4d25'})
  stroke(c,[[26,99],[172,99]],'#7a4d25',3)
  for(let x=36;x<=164;x+=16)stroke(c,[[96,38],[x,99]],ROPE,.8)
  slab(c,c=>{
    c.beginPath();c.moveTo(6,72);c.quadraticCurveTo(2,96,24,116);c.quadraticCurveTo(100,136,176,112);c.lineTo(190,86);c.lineTo(196,88)
    c.quadraticCurveTo(190,128,160,SEA+4);c.lineTo(44,SEA+4);c.quadraticCurveTo(-6,130,-1,74);c.closePath()
  },c=>{
    c.fillStyle='#c98f4c';c.fill();shade(c,0,154,0,100,'#0000005c','#ffffff4d');c.strokeStyle='#4b2e14';c.lineWidth=1.8;c.stroke()
  },{half:21,from:-2,to:196,full:0})
  // The stern curls inwards and ends in a papyrus flower.
  c.save();c.translate(depth?0:3,0)
  c.beginPath();c.moveTo(2,78);c.quadraticCurveTo(2,58,18,58);c.strokeStyle='#c98f4c';c.lineWidth=6;c.stroke()
  fill(c,[[16,51],[31,47],[29,58],[31,69],[16,65]],'#3f8f6b');stroke(c,[[17,52],[17,65]],'#d8463a',2.4);c.restore()
  for(const x of [52,140])stroke(c,[[x,120],[x,106]],MAST,2.4)
  stroke(c,[[22,112],[52,106],[140,106],[178,106]],'#8b6b3f',2.2)
  block(c,28,103,18,14,'#d8463a');block(c,28,103,18,4,'#e9c04f');block(c,152,104,15,11,'#2f6f9f')
  for(let x=60;x<136;x+=12)person(c,x,121,'#f1ece0',{size:.7})
  oars(c,62,146,8,'#e0bb7c',134)
  water(c,44,164)
}
export const galley=known('galley',function({colour='#6d3f20',stripe='#b3382a',eye,horse,sail:tint=CANVAS,mark,banks=2,top}){
  return c=>{
    stroke(c,[[104,128],[104,30]],MAST,4);stroke(c,[[104,34],[178,112]],ROPE,.9);stroke(c,[[104,34],[26,104]],ROPE,.9)
    square(c,104,40,104,78,82,{colour:tint,mark,belly:11})
    slab(c,c=>{
      c.beginPath();c.moveTo(10,74);c.quadraticCurveTo(22,112,46,118);c.lineTo(162,118);c.quadraticCurveTo(176,114,178,horse?84:90)
      c.lineTo(184,horse?84:92);c.quadraticCurveTo(182,124,176,136);c.lineTo(196,143);c.lineTo(172,150);c.lineTo(168,SEA+4);c.lineTo(34,SEA+4)
      c.quadraticCurveTo(10,138,4,76);c.closePath()
    },c=>{
      c.fillStyle=colour;c.fill();shade(c,0,154,0,104,'#00000066','#ffffff3d');c.strokeStyle='#2a1810';c.lineWidth=1.8;c.stroke()
      stroke(c,[[34,122],[172,122]],stripe,3.4)
    },{half:18,from:4,to:196,full:0})
    c.beginPath();c.moveTo(6,78);c.quadraticCurveTo(2,56,22,58);c.strokeStyle=colour;c.lineWidth=5;c.stroke()
    if(horse){fill(c,[[176,90],[178,68],[186,58],[190,62],[199,72],[195,76],[188,73],[186,90]],'#a3702f');dot(c,188,66,1.3,'#1d130b')}
    if(eye)near(c,()=>{c.beginPath();c.ellipse(166,131,6,3.6,0,0,7);c.fillStyle='#fff';c.fill();dot(c,167,131,2.2,'#111')},8)
    for(let i=0;i<banks;i++)oars(c,52-i*4,152-i*4,14,i?'#c79c62':'#e2bd82',130+i*5)
    if(top)flag(c,104,24,...top)
    water(c,34,168)
  }
})
export const junk=known('junk',function({masts=[[52,42,44],[104,14,64],[150,38,46]],colour='#7c4526',tint='#b5653a',eye=true,flag:sign=[['#d9352b','#f0c23b']]}={}){
  return c=>{
    for(const [x,top] of masts)stroke(c,[[x,120],[x,top-6]],'#6b4423',4)
    for(const [x,top,wide] of masts)battened(c,x,top,112,wide*.32,wide*.72,tint)
    hull(c,{edge:[[8,80],[40,88],[41,102],[66,107],[67,118],[134,120],[178,98],[190,100]],sheer:[94,122,104],colour,bow:[186,136],stern:[6,140],feet:[36,162],bands:[[2,4,'#d6a03a'],[10,3,'#a32c22']]})
    block(c,16,92,20,5,'#e7c67c')
    if(eye)near(c,()=>{dot(c,170,114,4.6,'#fff');dot(c,171,114,2.3,'#111')},8)
    if(sign)flag(c,masts[1]?.[0]??masts[0][0],Math.min(...masts.map(m=>m[1]))-15,...sign)
    water(c,36,166)
  }
})
export const dhow=known('dhow',function({masts=[[112,14,128],[56,40,72]],colour='#7b4d2a',tint='#f1e4c6',band='#e8dcc0'}={}){
  return c=>{
    for(const [x,top] of masts)stroke(c,[[x-3,122],[x+4,top+8]],MAST,4)
    for(const [x,top,wide] of masts){
      // A settee sail keeps a short edge at the front.
      const front=[x+wide*.44,108],peak=[x-wide*.36,top-6]
      sail(c,[front,peak,[x-wide*.44,104],[x+wide*.4,114]],{colour:tint,bend:7})
      stroke(c,[[front[0]+5,front[1]+5],[peak[0]-3,peak[1]-4]],MAST,3)
    }
    hull(c,{edge:[[14,92],[46,100],[48,114],[108,122],[162,112],[196,90]],colour,bow:[166,142],feet:[36,150],sheer:[100,124,100],bands:[[3,3.5,band]]})
    near(c,()=>{for(let i=0;i<8;i++)stroke(c,[[60+i*12,126],[60+i*12,130]],'#d9b27b',1.4)})
    water(c,36,154)
  }
})

// Small open craft with their crew.
export const canoe=known('canoe',({colour='#c98d4e',crew=['#b3382a','#2f5f8f','#e0b545','#3f7a4a'],seams=true,dug})=>c=>{
  crew.forEach((tint,i)=>person(c,52+i*96/Math.max(1,crew.length-1),134,tint,{size:1.5,paddle:i%2?-13:13,hat:dug?'#d9bf86':null}))
  slab(c,c=>{
    c.beginPath();c.moveTo(14,dug?122:112);c.quadraticCurveTo(24,130,60,132);c.lineTo(140,132);c.quadraticCurveTo(176,130,186,dug?122:112)
    c.quadraticCurveTo(190,144,168,SEA+4);c.lineTo(32,SEA+4);c.quadraticCurveTo(10,144,14,dug?122:112);c.closePath()
  },c=>{
    c.fillStyle=colour;c.fill();shade(c,0,154,0,112,'#00000066','#ffffff4d');c.strokeStyle='#3a2413';c.lineWidth=1.9;c.stroke()
    if(seams)for(const x of [48,74,100,126,152])stroke(c,[[x,133],[x-1,152]],'#4a2d18',1.7)
  },{half:13,from:12,to:188,full:0,top:'#6b4527'})
  water(c,28,172)
})
export const boat=known('boat',({sail:tint,colour='#e9e2d0',band='#2f5f8f',crew=5,mast=2,rowers=true,mark,deck})=>c=>{
  if(tint){
    for(const [x,top] of mast===2?[[72,52],[122,38]]:[[104,30]]){
      stroke(c,[[x,132],[x,top]],MAST,3.4)
      sail(c,[[x-1,126],[x-1,top+14],[x-30,top+3],[x-36,124]],{colour:tint,mark,bend:5});stroke(c,[[x+2,top+18],[x-32,top]],MAST,2)
    }
    const x=mast===2?122:104;sail(c,[[178,122],[x+3,48],[x+12,124]],{colour:tint,bend:4})
  }
  const coats=['#7a3b2a','#2e4a66','#6a6a4a','#3a3a3f']
  for(let i=0;i<crew;i++)person(c,50+i*92/Math.max(1,crew-1),134,coats[i%4],{size:1.25})
  if(rowers)oars(c,60,150,crew,'#d9b27b',132)
  hull(c,{edge:[[22,118],[60,129],[140,129],[182,113]],curve:true,colour,bow:[184,146],feet:[42,160],stern:[2,146],bands:band?[[1,4.5,band]]:[]})
  if(deck)fill(c,[[60,128],[140,128],[176,116],[150,121],[64,122]],deck)
  water(c,38,166)
})
export function raft(c){
  // Nine balsa logs, a bamboo hut and a mast of two legs.
  stroke(c,[[92,128],[106,24]],MAST,4);stroke(c,[[120,128],[106,24]],MAST,4)
  square(c,108,36,104,76,76,{colour:'#efe0bd',mark:marks.face,belly:9})
  slab(c,c=>{line(c,[[30,106],[56,88],[90,106],[84,108],[84,126],[36,126],[36,109]]);c.closePath()},c=>{
    fill(c,[[36,126],[36,104],[56,92],[84,104],[84,126]],'#b98c4c');fill(c,[[30,106],[56,88],[90,106],[84,108],[56,95],[36,109]],'#7e8f45')
  },{half:15,from:30,to:90,full:1,top:'#8fa052'})
  near(c,()=>block(c,54,110,12,16,'#4a3218'),15)
  const logs=c=>{for(let i=0;i<3;i++){c.beginPath();c.roundRect(16-i*2,126+i*8,166+i*4,9,4);c.fillStyle=['#d0a767','#bd9150','#a97c3f'][i];c.fill();c.strokeStyle='#4a3218';c.lineWidth=1.3;c.stroke()}}
  if(depth)for(let z=-4;z<5;z++)slabLog(c,z*6,(k=c)=>{const c=k;c.beginPath();c.roundRect(14,126,172,16,7);c.fillStyle=z%2?'#c99f5e':'#b98c4c';c.fill();c.strokeStyle='#4a3218';c.lineWidth=1.3;c.stroke()})
  else logs(c)
  near(c,()=>{for(const x of [50,100,150])stroke(c,[[x,125],[x,depth?142:150]],'#e9d9ae',3)},24);girth=24
  stroke(c,[[18,126],[4,150]],MAST,3.4)
  person(c,140,126,'#3d6ea0',{size:1.1});flag(c,176,96,[['#c8202f','#c8202f','#c8202f']][0],{cross:'#28407c'})
  water(c,24,176)
}
export const reed=known('reed',({mark,colour,ends=82,masts=1,cabins=1})=>c=>{
  if(masts===2){stroke(c,[[84,126],[100,20]],MAST,4);stroke(c,[[116,126],[100,20]],MAST,4)}
  else {stroke(c,[[88,126],[104,18]],MAST,4);stroke(c,[[120,126],[104,18]],MAST,4)}
  square(c,106,32,96,masts===2?92:74,masts===2?70:62,{colour,mark,belly:10})
  for(let i=0;i<cabins;i++){const x=cabins===2?48+i*56:52;const w=cabins===2?36:46;slab(c,c=>{c.beginPath();c.roundRect(x,102,w,24,[10,10,0,0])},c=>{c.fillStyle='#d9b871';c.fill();c.strokeStyle='#6b4f22';c.lineWidth=1.3;c.stroke()},{half:13,from:x,to:x+w,full:1,top:'#e3c886'});near(c,()=>block(c,x+13,111,11,15,'#5a3c1a'),13)}
  slab(c,c=>{
    c.beginPath();c.moveTo(16,ends);c.quadraticCurveTo(22,122,56,126);c.lineTo(146,126);c.quadraticCurveTo(178,122,186,ends);c.lineTo(194,ends+2)
    c.quadraticCurveTo(192,148,162,SEA+4);c.lineTo(38,SEA+4);c.quadraticCurveTo(8,148,8,ends+2);c.closePath()
  },c=>{
    c.fillStyle='#d8ab52';c.fill();shade(c,0,154,0,104,'#5a340080','#fff2');c.strokeStyle='#5f4116';c.lineWidth=1.8;c.stroke()
    for(let i=0;i<4;i++){c.beginPath();c.moveTo(13+i*3,106+i*6);c.quadraticCurveTo(100,142+i*6,188-i*3,106+i*6);c.strokeStyle='#7d5a1f80';c.lineWidth=1.2;c.stroke()}
    for(let x=44;x<165;x+=20)stroke(c,[[x,126],[x+3,152]],'#7a5316',2)
  },{half:24,from:8,to:194,full:0,top:'#e6c375'})
  water(c,38,164)
})
export function doubleCanoe(c){
  // Two hulls with a platform. The sails are shaped like claws.
  for(const [x,top,k] of [[62,34,.82],[118,16,1]]){
    stroke(c,[[x,128],[x,top+22]],MAST,3.6)
    c.beginPath();c.moveTo(x+12*k,122);c.bezierCurveTo(x+58*k,96,x+50*k,48,x+30*k,top);c.quadraticCurveTo(x+22*k,top+52,x-18*k,top+20);c.bezierCurveTo(x-24*k,70,x-14*k,104,x+12*k,122);c.closePath()
    c.fillStyle='#b5492d';c.fill();shade(c,x-20,0,x+50,0);c.strokeStyle='#5b2412';c.lineWidth=2.6;c.stroke()
  }
  block(c,48,120,96,4,'#a87b45');fill(c,[[84,120],[88,108],[110,108],[116,120]],'#e0cfa0')
  person(c,36,122,'#d8b23c',{size:1});person(c,72,120,'#b3382a',{size:1})
  for(const d of [0,7])slab(c,c=>{
    c.beginPath();c.moveTo(6,104+d);c.quadraticCurveTo(24,130+d,60,130+d);c.lineTo(146,130+d);c.quadraticCurveTo(178,128+d,194,106+d);c.quadraticCurveTo(190,142+d,160,148+d);c.lineTo(38,148+d);c.quadraticCurveTo(12,142+d,6,104+d);c.closePath()
  },c=>{c.fillStyle=d?'#a8642f':'#6f3f1d';c.fill();c.strokeStyle='#2f1a0c';c.lineWidth=1.6;c.stroke()},{half:7,from:6,to:194,full:0})
  stroke(c,[[14,120],[30,137],[160,137],[188,122]],'#f0dfb4',1.8)
  water(c,34,166)
}
export function dinghy(c){
  // The inflatable boat Hérétique with its small sail.
  stroke(c,[[112,128],[112,34]],'#c7ccd0',3.4)
  sail(c,[[111,120],[111,50],[72,38],[60,118]],{bend:5});stroke(c,[[112,56],[70,36]],MAST,2)
  person(c,54,132,'#d06a2a',{size:1.5})
  slab(c,c=>{
    c.beginPath();c.moveTo(26,128);c.lineTo(150,128);c.quadraticCurveTo(178,122,184,112);c.quadraticCurveTo(190,140,160,SEA+3);c.lineTo(30,SEA+3);c.quadraticCurveTo(12,140,26,128);c.closePath()
  },c=>{
    c.fillStyle='#8f9aa3';c.fill();shade(c,0,154,0,122,'#00000066','#fff8');c.strokeStyle='#3b444b';c.lineWidth=1.8;c.stroke()
    stroke(c,[[24,138],[172,138]],'#e9edf0',1.8)
  },{half:22,from:18,to:188,full:.6,top:'#6c777f'})
  water(c,28,164)
}

// Steamers and motor ships. decks are blocks of x, y, width, height and colour.
export const steamer=known('steamer',({colour='#1f2226',foot='#8c2f25',stripe,edge=[[14,112],[60,117],[130,117],[184,106]],decks=[[52,102,92,15]],funnels=[{x:98}],masts=[44,152],wheel,sails,flag:sign,bow=[182,140],extra,hullBands=[],low=.86})=>c=>{
  c.save();c.translate(0,SEA*(1-low));c.scale(1,low)
  for(const x of masts){stroke(c,[[x,116],[x,40]],'#8c7350',3)}
  if(masts.length>1)stroke(c,[[masts[0],44],[masts.at(-1),44]],ROPE,.7)
  if(sails)for(const x of masts)sail(c,[[x-1,106],[x-1,58],[x-22,48],[x-30,106]],{bend:3})
  for(const f of funnels)funnel(c,{y:104,h:42,w:11,...f})
  for(const [x,y,w,h,tint='#f4f1e8',windows=true] of decks){
    slab(c,c=>{c.beginPath();c.rect(x,y,w,h)},c=>{c.fillStyle=tint;c.fill();c.strokeStyle='#00000059';c.lineWidth=1;c.stroke()},{half:14,from:x,to:x+w,full:.95,top:'#cdb68c'})
    if(windows)near(c,()=>{for(let u=x+5;u<x+w-4;u+=7)block(c,u,y+h*.35,3.4,Math.min(4,h*.35),'#2b4356')},14)
  }
  hull(c,{edge,curve:true,colour,bow,feet:[26,172],stern:[6,146],bands:[...stripe?[[2,3,stripe]]:[],...hullBands]})
  near(c,()=>stroke(c,[[depth?60:28,149],[depth?146:172,149]],foot,4))
  if(wheel)near(c,()=>{c.beginPath();c.arc(wheel,134,19,Math.PI,0);c.closePath();c.fillStyle='#efe9da';c.fill();c.strokeStyle='#2a2320';c.lineWidth=1.8;c.stroke();for(let a=1;a<6;a++)stroke(c,[[wheel,134],[wheel-17*Math.cos(a*Math.PI/6),134-17*Math.sin(a*Math.PI/6)]],'#a43a2c',2)},girth+4)
  extra?.(c)
  if(sign)flag(c,18,92,...sign)
  c.restore()
  water(c,28,176)
})
// Warships of the Second World War, by their outline.
export const warship=known('warship',({kind='battleship',colour='#7d8a94',camouflage})=>c=>{
  const dark='#55616b',guns=(x,y,way,long=24)=>{slab(c,c=>{line(c,[[x-9,y],[x+9,y],[x+7,y-8],[x-7,y-8]]);c.closePath()},c=>{c.fillStyle=colour;c.fill()},{half:7,from:x-9,to:x+9,top:'#a3aeb6'});for(const d of [2,5])stroke(c,[[x+way*6,y-d],[x+way*long,y-d-2]],dark,2)}
  const deck=kind==='carrier'?104:120
  c.save();c.translate(0,SEA*.22);c.scale(1,.78)
  if(kind==='carrier'){
    funnel(c,{x:112,y:104,h:30,w:12,colour,fume:.7});block(c,104,84,34,20,colour);block(c,110,72,18,12,colour);stroke(c,[[122,74],[122,40]],dark,2.4)
    hull(c,{edge:[[4,104],[196,104],[186,116]],colour,bow:[178,140],feet:[24,170],stern:[12,136],sheer:[110,112,110],bands:[[2,2.5,dark]]})
    for(const x of [30,48,66,84])fill(c,[[x-6,101],[x+7,98],[x+7,103],[x-6,103]],'#4d5b45')
  }else{
    const big=kind==='battleship',small=kind==='destroyer'
    const stacks=big?[[92,36,15]]:small?[[88,30,9]]:[[74,34,9],[94,36,10],[112,34,9]]
    for(const [x,h,w] of stacks)funnel(c,{x,y:112,h,w,colour,fume:.75})
    slab(c,c=>line(c,[[56,120],[60,106],[120,104],[126,92],[132,72],[142,72],[146,104],[150,120]]),c=>{c.fillStyle=colour;c.fill();shade(c,56,0,150,0)},{half:10,from:56,to:150,full:.8,top:'#a3aeb6'})
    block(c,129,68,17,5,dark);stroke(c,[[137,68],[137,34]],dark,2.6);stroke(c,[[129,46],[145,46]],dark,1.8);stroke(c,[[64,108],[64,56]],dark,2.2)
    if(big){guns(164,115,1);guns(150,107,1,26);guns(40,115,-1);guns(54,107,-1,26)}
    else if(small){guns(162,116,1,18);guns(44,116,-1,18)}
    else {guns(164,115,1,19);guns(152,108,1,19);guns(40,115,-1,19)}
    hull(c,{edge:[[10,deck],[100,deck-1],[190,deck-9]],curve:true,colour,bow:[176,142],feet:[24,170],stern:[4,146],sheer:[deck,deck,deck-8],bands:[[1,2,'#a9b4bc']]})
    if(camouflage)near(c,()=>{for(const x of [52,70,132,150])fill(c,[[x,123],[x+7,123],[x-2,146],[x-9,146]],x%4?'#1f262b':'#f1f3f2')})
  }
  near(c,()=>stroke(c,[[depth?60:28,149],[depth?146:170,149]],'#7a2c25',3))
  c.restore()
  water(c,28,174)
})
// The Bismarck of the hunt: painted over in plain greys at Bergen on 21 May 1941, dark turret tops, silver funnel cap.
export function bismarck(c){
  const hullGrey='#78858b',light='#9aa5ab',top='#474a50',ink='#30383d'
  const part=(points,colour=light)=>{
    const xs=points.map(p=>p[0]),from=Math.min(...xs),to=Math.max(...xs)
    slab(c,c=>{line(c,points);c.closePath()},c=>{c.fillStyle=colour;c.fill();shade(c,from,0,to,0,'#00000040','#ffffff4d');c.strokeStyle=ink;c.lineWidth=.9;c.stroke()},{half:Math.min(9,(to-from)*.45),from,to,full:.7,top:'#b3bcc0'})
  }
  // A turret with two long barrels. way is 1 towards the bow.
  const turret=(x,y,way)=>{
    for(const d of [3.2,5.4])stroke(c,[[x+way*7,y-d],[x+way*25,y-d-2.2]],ink,1.7)
    block(c,x-5,y-1,10,7,light)
    part([[x-way*9,y],[x+way*7,y],[x+way*9.5,y-3],[x+way*5,y-8],[x-way*9,y-8]],hullGrey)
    fill(c,[[x+way*5,y-8],[x-way*9,y-8],[x-way*8,y-9.6],[x+way*4,y-9.6]],top)
  }
  const dome=(x,y,r)=>{c.beginPath();c.arc(x,y,r,Math.PI,0);c.closePath();c.fillStyle=light;c.fill();c.strokeStyle=ink;c.lineWidth=.9;c.stroke()}
  stroke(c,[[88,112],[88,48]],ink,1.8);stroke(c,[[81,62],[95,62]],ink,1.2)
  stroke(c,[[119,70],[119,46]],ink,1.6);stroke(c,[[112,54],[126,54]],ink,1.2)
  smoke(c,99,88,.8)
  // The after part with its director, the hangar and the crane.
  part([[66,128],[68,112],[82,112],[84,104],[93,104],[95,128]])
  part([[72,112],[73,103],[81,103],[82,112]]);dome(77,103,4)
  // The funnel leans back a little and ends in a slanting cap.
  part([[93,120],[95,92],[108,92],[111,120]]);fill(c,[[94,93],[95,87],[109,90],[109,94]],'#c3c6c7');line(c,[[94,93],[95,87],[109,90],[109,94]]);c.closePath();c.strokeStyle=ink;c.stroke()
  stroke(c,[[92,116],[82,96]],ink,1.6)
  // Bridge and foretop.
  part([[104,128],[106,112],[113,110],[114,82],[124,82],[125,102],[131,104],[133,114],[139,116],[141,128]])
  part([[111,82],[112,75],[126,75],[127,82]],hullGrey);dome(119,75,5.5)
  part([[108,81],[108,78],[130,78],[130,81]],hullGrey)
  dome(130,104,3.6)
  for(const [y,a,b] of [[96,115,123],[106,117,129]])for(let x=a;x<b;x+=3)block(c,x,y,1.7,1.8,ink)
  block(c,66,119,74,1,'#5d696f')
  turret(150,125,1);turret(137,116,1);turret(48,126,-1);turret(61,117,-1)
  // The clipper bow and the rounded stern.
  const edge=c=>{c.beginPath();c.moveTo(8,130);c.quadraticCurveTo(90,133,150,128);c.quadraticCurveTo(176,125,197,117);c.quadraticCurveTo(188,134,182,SEA+4);c.lineTo(18,SEA+4);c.quadraticCurveTo(6,144,8,130);c.closePath()}
  slab(c,edge,c=>{
    c.fillStyle=hullGrey;c.fill()
    c.save();edge(c);c.clip()
    block(c,0,145,200,12,'#383e42')
    c.beginPath();c.moveTo(20,139);c.quadraticCurveTo(100,141,172,137);c.strokeStyle='#5f6b71';c.lineWidth=2.2;c.stroke()
    for(let x=26;x<176;x+=7)block(c,x,134.5,1.3,1.3,ink)
    c.restore()
    edge(c);shade(c,0,154,0,118,'#0000004d','#ffffff4d');c.strokeStyle='#22292d';c.lineWidth=1.5;c.stroke()
  },{half:20,from:7,to:197,full:.4,top:'#8b8577'})
  // The medium guns stand along the side.
  near(c,()=>{for(const [x,way] of [[127,1],[111,1],[90,-1]]){stroke(c,[[x+way*4,126],[x+way*13,124.5]],ink,1.3);part([[x-5,130],[x+5,130],[x+4,123],[x-4,123]],light)}},14)
  stroke(c,[[178,124],[179,131]],ink,1.4);stroke(c,[[176.5,131],[181.5,130.5]],ink,1.2)
  water(c,24,176)
}
// Three British ships after the real ones: varnished sides and black wales. The Endeavour and the Resolution were colliers
// from Whitby with a bluff bow, a square stern and a white bottom. The Bounty was smaller, with a copper bottom.
const british={
  endeavour:{sprit:80,tops:[28,7,14],after:1,windows:3,ledge:'#d8b04c',
    edge:[[26,97],[62,103],[63,110],[124,113],[126,108],[164,103]],bow:[180,126],stern:[7,132],colour:'#c08a48',sheer:[100,113,105],
    bands:[[0,6,'#2f5f95'],[6,1.6,'#e8c65a'],[13,1.4,'#8a5a2c'],[21,7,'#1f1d1b'],[29,40,'#f1ecdf']],ports:{down:11,n:5,size:4.4,from:.3,to:.74}},
  resolution:{sprit:74,tops:[20,2,9],after:2,windows:4,ledge:'#c9a24a',gallery:true,head:'#d8b04c',
    edge:[[21,92],[60,98],[61,104],[126,108],[128,103],[168,98]],bow:[181,126],stern:[7,130],colour:'#c08f45',sheer:[96,108,100],
    bands:[[0,6,'#1f1d1b'],[7,1.6,'#e8c65a'],[21,4,'#1f1d1b'],[28,6,'#1f1d1b'],[35,40,'#f1ecdf']],ports:{down:15.5,n:7,size:5,from:.27,to:.86}},
  bounty:{sprit:86,tops:[34,13,20],after:2,windows:2,ledge:'#e8c65a',head:'#4f7fb0',lady:true,curve:true,
    edge:[[28,104],[62,110],[120,113],[164,105]],bow:[172,136],stern:[2,136],colour:'#b98242',sheer:[105,116,106],
    bands:[[0,5,'#24425f'],[5,1.4,'#e8c65a'],[18,6,'#1f1d1b'],[25,40,'#b5683c']],ports:{down:10,n:4,size:3.8,from:.36,to:.72}}
}
export function britishShip(name){
  const {sprit,tops,after,windows,ledge,gallery,head,lady,...shape}=british[name]
  const [aft,high]=shape.edge[0]
  return sailing({build:'bluff',hull:{...shape,below:'#00000033'},rail:shape.curve?null:ledge,jibs:2,sprit:[198,sprit],
    masts:[
      {x:50,top:tops[0],wide:26,gaff:true,square:after,clear:after>1?42:48},
      {x:94,top:tops[1],wide:55,square:3},{x:139,top:tops[2],wide:46,square:3}],
    before:c=>{
      // The red ensign as it was before 1801.
      stroke(c,[[aft+3,high+4],[aft-6,high-28]],MAST,1.8)
      const [x,y]=[2,high-28]
      block(c,x,y,aft-8,13,'#c8202f');block(c,aft-14,y,8,7,'#23408e');block(c,aft-14,y+2.6,8,1.8,'#fff');block(c,aft-11,y,2,7,'#fff');block(c,aft-14,y+3,8,1,'#c8202f');block(c,aft-10.5,y,1,7,'#c8202f')
    },
    extra:(c,deck)=>{
      // Windows of the great cabin and the figurehead.
      const x=aft+(gallery?6:5),y=high+9,n=windows
      near(c,()=>{
        fill(c,[[x-2,y-2],[x+n*5+1,y-1],[x+n*5-1,y+8],[x,y+8]],'#e8c65a')
        for(let i=0;i<n;i++)block(c,x+i*5,y,3.6,5.6,'#24343f')
        if(gallery)fill(c,[[x,y+8],[x+n*5-1,y+8],[x+n*5-6,y+12],[x+3,y+12]],'#1f1d1b')
      },girth*.86)
      if(head){fill(c,[[169,107],[178,99],[183,101],[180,109],[172,117]],head);if(lady)dot(c,182,97,2.8,'#e9c9a4')}
      stroke(c,[[aft+1,high],[aft-1,high-7]],'#3a2a1a',1.2);dot(c,aft-1,high-9,2.6,'#e8c65a')
      // Shrouds end at channels on the side.
      near(c,()=>{for(const at of [50,94,139]){const d=deck(at)+7;stroke(c,[[at-11,d],[at+7,d]],'#1f1d1b',1.8);for(let i=-9;i<7;i+=4)stroke(c,[[at+i,d],[at+i+.6,d+6]],'#1f1d1b',.8)}},girth*.97)
      // The anchor at the bow.
      const [p,q]=[161,deck(161)+7]
      near(c,()=>{stroke(c,[[p,q],[p+1,q+13]],'#1a1a1c',1.7);stroke(c,[[p-4,q+1],[p+4,q+1]],'#6b4a2a',2);c.beginPath();c.arc(p+1,q+8,5,.3,Math.PI-.3);c.strokeStyle='#1a1a1c';c.lineWidth=1.7;c.stroke()},girth*.6)
    }})
}
export function submarine(c){
  slab(c,c=>{
    c.beginPath();c.moveTo(6,136);c.quadraticCurveTo(24,120,60,120);c.lineTo(162,120);c.quadraticCurveTo(192,122,194,138);c.quadraticCurveTo(190,152,170,SEA+4);c.lineTo(30,SEA+4);c.closePath()
  },c=>{
    c.fillStyle='#2c3338';c.fill();shade(c,0,154,0,116,'#0007','#ffffff59');c.strokeStyle='#0d1113';c.lineWidth=1.8;c.stroke()
  },{half:15,from:6,to:194,full:0,top:'#454e55'})
  stroke(c,[[122,92],[122,64]],'#5b656c',3);stroke(c,[[114,92],[114,74]],'#5b656c',2.2)
  fill(c,[[92,121],[97,90],[130,90],[136,121]],'#353e44');line(c,[[92,121],[97,90],[130,90],[136,121]]);shade(c,92,0,136,0)
  letter(c,'571',115,111,16,'#fff')
  fill(c,[[16,130],[10,104],[22,104],[32,126]],'#2c3338');stroke(c,[[60,121],[160,121]],'#87929a',1.4)
  water(c,30,174)
}
export function bathyscaphe(c){
  // A long float full of petrol, and below it the small sphere for two.
  slab(c,c=>{c.beginPath();c.roundRect(12,76,176,40,20)},c=>{
    c.fillStyle='#f3f3ee';c.fill()
    c.save();c.clip();for(const x of [18,50,82,114,146,178])block(c,x,70,9,52,'#d95b2b');c.restore();c.beginPath();c.roundRect(12,76,176,40,20)
    shade(c,0,116,0,76,'#0006','#fff6');c.strokeStyle='#39424a';c.lineWidth=1.8;if(!depth)c.stroke()
  },{half:20,from:12,to:188,round:96,taper:.1})
  block(c,84,56,34,21,'#e9ebe8');stroke(c,[[84,56],[118,56],[118,77]],'#39424a',1.5);stroke(c,[[100,56],[100,34]],'#5b656c',2.4);flag(c,100,26,['#b22234','#fff','#b22234','#fff'])
  stroke(c,[[88,116],[92,128]],'#39424a',2.4);stroke(c,[[116,116],[112,128]],'#39424a',2.4)
  dot(c,102,137,16,'#8b979f');c.beginPath();c.arc(102,137,16,0,7);shade(c,88,150,112,122,'#0007','#fff8');dot(c,111,139,4,'#1c2a33')
}

// Aircraft.
export const airship=({colour='#c9ced2',name,cars=1,fins='#b9bfc4',stripe})=>c=>{
  fill(c,[[6,44],[32,58],[32,104],[6,118],[14,81]],fins)
  slab(c,c=>{
  c.beginPath();c.moveTo(12,81);c.bezierCurveTo(34,40,150,40,186,74);c.quadraticCurveTo(192,81,186,88);c.bezierCurveTo(150,122,34,122,12,81);c.closePath()
  },c=>{c.fillStyle=colour;c.fill();shade(c,0,118,0,46,'#00000073','#ffffffb3');c.strokeStyle='#4a545c';c.lineWidth=1.8;if(!depth)c.stroke()},{half:30,from:12,to:190,round:81})
  for(const y of [66,81,96]){c.beginPath();c.moveTo(18,81);c.quadraticCurveTo(100,81+(y-81)*1.9,188,81);c.strokeStyle='#4a545c55';c.lineWidth=1.1;c.stroke()}
  if(stripe)fill(c,[[8,48],[24,56],[24,68],[8,62]],stripe)
  c.beginPath();c.roundRect(cars===1?112:142,108,cars===1?42:28,14,5);c.fillStyle='#e8e6de';c.fill();c.stroke()
  for(let i=0;i<4;i++)block(c,(cars===1?118:145)+i*(cars===1?9:6),112,4,4,'#2b4356')
  for(const x of cars===1?[54,84]:[44,78,112]){c.beginPath();c.ellipse(x,121,9,5,0,0,7);c.fillStyle='#8a949b';c.fill();c.stroke();stroke(c,[[x-11,113],[x-11,130]],'#5b4630',2)}
  if(name){letter(c,name,104,86,15,'#22303a')}
}
export const balloon=({colour='#d9c79a',gore='#b89b62',basket='#8a5a30',long,sails})=>c=>{
  const y=long?66:64,rx=long?42:54,ry=long?60:54
  for(const x of [72,88,112,128])stroke(c,[[x,y+ry*.72],[100+(x-100)*.4,142]],ROPE,1.2)
  c.beginPath();c.moveTo(100,y-ry);c.bezierCurveTo(100+rx*1.32,y-ry,100+rx*1.25,y+ry*.5,100+rx*.2,y+ry+8);c.lineTo(100-rx*.2,y+ry+8);c.bezierCurveTo(100-rx*1.25,y+ry*.5,100-rx*1.32,y-ry,100,y-ry);c.closePath()
  c.fillStyle=colour;c.fill()
  c.save();c.clip();for(const k of [-.62,-.22,.22,.62]){c.beginPath();c.moveTo(100,y-ry);c.bezierCurveTo(100+rx*1.5*k,y-ry*.6,100+rx*1.5*k,y+ry*.4,100+rx*.2*k,y+ry+8);c.strokeStyle=gore;c.lineWidth=2;c.stroke()}
  c.restore();c.beginPath();c.moveTo(100,y-ry);c.bezierCurveTo(100+rx*1.32,y-ry,100+rx*1.25,y+ry*.5,100+rx*.2,y+ry+8);c.lineTo(100-rx*.2,y+ry+8);c.bezierCurveTo(100-rx*1.25,y+ry*.5,100-rx*1.32,y-ry,100,y-ry);c.closePath()
  shade(c,100-rx,y+ry,100+rx,y-ry);c.strokeStyle='#4d3d20';c.lineWidth=1.8;c.stroke()
  if(sails)sail(c,[[132,136],[120,104],[158,104],[154,136]],{bend:4})
  c.beginPath();c.roundRect(long?78:86,142,long?44:28,20,4);c.fillStyle=basket;c.fill();shade(c,84,0,118,0);c.strokeStyle='#2f1d0e';c.lineWidth=1.6;c.stroke()
}
// Aeroplanes from the side, a little from above. wings: high, low or two of them; engines on the wing besides the nose.
export const plane=({colour='#c4cad0',wing=colour,wings='high',engines=0,nose=true,floats,tail=wing,letters,gear=true,twinTail,cabin=true})=>c=>{
  // Long wings with round tips: the far one runs up to the right, the near one down to the left.
  const wide=(from,to,tip,reach,tint,light)=>{
    const [y,end]=[from[2],from[2]+reach]
    c.beginPath();c.moveTo(from[0],y);c.lineTo(tip,end-Math.sign(reach)*4);c.quadraticCurveTo(tip+2,end,tip+8,end);c.lineTo(tip+to-6,end);c.quadraticCurveTo(tip+to,end,tip+to,end-Math.sign(reach)*5);c.lineTo(from[1],y);c.closePath()
    c.fillStyle=tint;c.fill();shade(c,0,reach>0?end:y,0,reach>0?y:end,'#00000040',light);c.strokeStyle='#2f383f';c.lineWidth=1.5;c.stroke()
  }
  const far=(y,tint)=>wide([90,122,y],20,108,-36,tint,'#ffffff33'),near=(y,tint)=>wide([82,120,y],26,62,54,tint,'#ffffff59')
  const engine=(x,y)=>{c.beginPath();c.roundRect(x-8,y-5,22,11,5);c.fillStyle='#59646c';c.fill();stroke(c,[[x+16,y-15],[x+16,y+15]],'#3d2c1ccc',2.4)}
  const y=wings==='low'?100:wings==='two'?104:80
  if(wings==='two')far(74,wing)
  far(y,wing);if(engines)engine(110,y-16)
  fill(c,[[16,92],[10,58],[28,58],[44,88]],tail);line(c,[[16,92],[10,58],[28,58],[44,88]]);c.closePath();c.strokeStyle='#2f383f';c.lineWidth=1.5;c.stroke()
  if(twinTail){fill(c,[[30,96],[26,66],[40,66],[50,94]],tail);c.stroke()}
  c.beginPath();c.moveTo(10,90);c.quadraticCurveTo(70,74,140,76);c.quadraticCurveTo(178,78,182,92);c.quadraticCurveTo(178,108,140,110);c.lineTo(100,110);c.quadraticCurveTo(50,104,10,96);c.closePath()
  if(floats){c.moveTo(60,104);c.lineTo(168,104);c.quadraticCurveTo(178,112,160,122);c.lineTo(96,124);c.lineTo(60,104)}
  c.fillStyle=colour;c.fill();shade(c,0,112,0,74,'#0000005c','#ffffff80');c.strokeStyle='#2f383f';c.lineWidth=1.7;c.stroke()
  if(cabin){block(c,132,80,20,9,'#26404f');block(c,155,82,8,8,'#26404f')}else{person(c,122,84,'#6b4423',{size:.9})}
  fill(c,[[20,94],[46,94],[34,108],[14,106]],tail);c.stroke()
  if(gear&&!floats){stroke(c,[[122,108],[128,132]],'#4a545c',2.6);stroke(c,[[140,108],[128,132]],'#4a545c',2.2);dot(c,128,134,8,'#23282c');dot(c,128,134,3,'#aab2b8')}
  near(y,wing);if(wings==='two'){for(const [x,d] of [[92,18],[76,42],[104,18],[86,42]])stroke(c,[[x,70+d],[x,y+d]],'#5b4630',2);near(70,wing)}
  if(engines)engine(90,y+24)
  if(floats){c.beginPath();c.roundRect(82,60,42,12,6);c.fillStyle='#59646c';c.fill();for(const x of [80,126])stroke(c,[[x,48],[x,84]],'#3d2c1ccc',2.6)}
  if(nose)stroke(c,[[185,66],[185,118]],'#3d2c1cdd',3.2)
  if(letters){letter(c,letters,57,98,10,'#22303a')}
}
export function capsule(c){
  // Vostok: the round cabin, its instruments and the last stage behind them.
  c.beginPath();c.roundRect(12,68,62,44,6);c.fillStyle='#4d7a57';c.fill();shade(c,0,112,0,68);c.strokeStyle='#26332a';c.lineWidth=1.8;c.stroke()
  fill(c,[[2,76],[12,72],[12,108],[2,104]],'#59646c')
  fill(c,[[74,72],[104,60],[122,70],[122,110],[104,120],[74,108]],'#c3c9cd');line(c,[[74,72],[104,60],[122,70],[122,110],[104,120],[74,108]]);c.closePath();shade(c,0,118,0,62);c.stroke()
  for(let i=0;i<7;i++)dot(c,116-Math.abs(i-3)*1.2,66+i*8,5,'#eef1f2')
  dot(c,150,90,33,'#dfe3e5');c.beginPath();c.arc(150,90,33,0,7);shade(c,126,120,172,62,'#0008','#fff');c.stroke()
  for(const a of [-.7,.3,1.3]){c.beginPath();c.arc(150,90,24,a,a+.45);c.strokeStyle='#8f9aa1';c.lineWidth=2;c.stroke()}
  dot(c,164,84,7,'#26404f');dot(c,166,82,2.4,'#cfe9f5');stroke(c,[[122,64],[108,34]],'#8f9aa1',2);stroke(c,[[122,116],[108,146]],'#8f9aa1',2)
}

// People on foot, flat and from the side. Their soles stand where the keel of a ship lies on the course.
export const walker=({coat='#b5482a',legs='#4a3b2c',pack='#5d6b3a',hat='#6b4524',hood})=>c=>{
  const limb=(points,colour,width)=>{line(c,points);c.strokeStyle=colour;c.lineWidth=width;c.stroke()}
  limb([[139,64],[147,163]],WOOD,5)
  // The far leg pushes off behind, the near one steps ahead.
  limb([[94,104],[86,134],[66,158]],DARK,15);limb([[65,160],[74,162]],'#241a12',11)
  c.beginPath();c.roundRect(55,48,32,50,10);c.fillStyle=pack;c.fill()
  c.beginPath();c.roundRect(53,37,34,14,7);c.fillStyle='#d9c08a';c.fill()
  limb([[101,104],[116,131],[117,158]],legs,16);limb([[118,160],[128,161]],'#241a12',12)
  fill(c,[[84,46],[111,46],[119,78],[122,116],[79,116]],coat)
  limb([[101,58],[113,83],[139,82]],coat,12);dot(c,141,82,6.5,'#e8b98f')
  limb([[80,93],[120,93]],DARK,5)
  if(hood){
    dot(c,100,29,20,coat);dot(c,107,30,13.5,hood);dot(c,110,30,9.5,'#e8b98f')
  }else{
    dot(c,103,30,14,'#e8b98f')
    c.beginPath();c.roundRect(89,5,28,20,7);c.fillStyle=hat;c.fill()
    limb([[80,24],[127,24]],hat,7)
  }
}
