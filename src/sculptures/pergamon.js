import * as T from 'three'
import {figures,parts,places,scenes,note,sources} from './pergamonFigures.js'
import {block,ionic,loadRelief,loadStatues,many,merged,moulding,reliefWall,slab,solid,stone} from './kit.js'

// The Great Altar of Pergamon as it may have stood about 170 BCE. The stairs lead up from +z (west), north is -x. The plan is made of
// bays of 1.408 m between the columns and thirteen wider ones above the stairs (Hoepfner), the steps are 24. The same altar is shown alone, on its hill (pergamonHill.js) and in the
// hall in Berlin, where its frieze hangs on the walls of the hall.
const BAY=1.408,RISE=.2604,TREAD=.4,FLOOR=24*RISE,COLUMN=2.66,AX=10.5*BAY,FRONT=13.35,BACK=FRONT-19*BAY,IN=AX-3*BAY,CROSS=FRONT-5*BAY,OUT=.75
const HALL={x:23.5,back:CROSS-.9,front:27.5,high:18}
const FX=AX+OUT,FZ=FRONT+OUT,FB=BACK-OUT,IX=IN-OUT,FOOT=2.84,HIGH=2.3
const wing=x=>[[-x[2],CROSS],[-x[2],x[1]],[-x[0],x[1]],[-x[0],x[3]],[x[0],x[3]],[x[0],x[1]],[x[2],x[1]],[x[2],CROSS]]
/** Darkens a relief outside the part [u from, u to, v from, v to] of its picture. */
function spot(material){
  const part={value:new T.Vector4(-9,9,-9,9)},before=material.onBeforeCompile,key=material.customProgramCacheKey()
  material.onBeforeCompile=s=>{
    before(s);s.uniforms.part=part
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec4 part;')
      .replace('#include <opaque_fragment>','{vec2 a=smoothstep(part.xz-.002,part.xz+.002,vNormalMapUv)*(1.-smoothstep(part.yw-.002,part.yw+.002,vNormalMapUv));outgoingLight*=mix(.58,1.,a.x*a.y);}\n#include <opaque_fragment>')
  }
  material.customProgramCacheKey=()=>key+'spot'
  return part.value
}
const roomy=(x0,x1,y0,y1,z0,z1)=>new T.Box3(new T.Vector3(x0,y0,z0),new T.Vector3(x1,y1,z1))
export async function build(){
  const [relief,telephos,statues]=await Promise.all([loadRelief('pergamon'),loadRelief('telephos'),loadStatues('pergamon-roof')])
  const marble=stone(),walls=stone({joints:[1.408,.5]}),steps=stone({colour:'#ddd4c2',joints:[1.9,RISE]}),carved=stone({colour:'#e9e0cd',carved:relief.normals}),small=stone({colour:'#e9e0cd',carved:telephos.normals}),roof=stone({colour:'#b9a184',stain:'#8b6a4c',joints:[.7,.7]}),ash=stone({colour:'#5c544b',stain:'#2f2a26'})
  const group=new T.Group(),altar=new T.Group(),old=new T.Group(),add=(...list)=>altar.add(...list),great=spot(carved),court_=spot(small)
  group.add(altar);altar.add(old)
  const foot=wing([FX,FZ,IX,FB]),ring=o=>{const x=AX+o,z=FRONT+o,i=IN-o,b=BACK-o,c=CROSS+o;return [[-i,c],[-i,z],[-x,z],[-x,b],[x,b],[x,z],[i,z],[i,c]]}
  // Four steps all round, then the base, the frieze and its cornice.
  const krepis=[];for(let i=0;i<4;i++){const o=2.29-i*TREAD;krepis.push([o,i*RISE],[o,(i+1)*RISE])}
  add(solid(moulding(foot,[...krepis,[.6,4*RISE]]),steps))
  const base=[[.66,1.04],[.66,1.14],[.7,1.17],[.7,1.23],[.62,1.27],[.58,1.32],[.5,1.36],[.42,1.4],[.42,2.52],[.45,2.55],[.52,2.58],[.55,2.64],[.62,2.67],[.62,2.76],[.54,2.8],[.44,2.82],[.4,FOOT],[-.02,FOOT]]
  add(solid(moulding(foot,base),walls))
  const lid=FOOT+HIGH,crown=[[0,lid-.02],[.05,lid],[.07,lid+.06],[.16,lid+.08],[.16,lid+.2],[.5,lid+.2],[.52,lid+.18],[.56,lid+.2],[.56,lid+.31],[.62,lid+.35],[.7,lid+.44],[.72,lid+.5],[-.33,lid+.56],[-.33,FLOOR-.06],[-.3,FLOOR-.04],[-.3,FLOOR]]
  add(solid(moulding(foot,crown),walls))
  const teeth=(path,o,y,s)=>path.slice(0,-1).flatMap(([x,z],i)=>{const [u,v]=path[i+1],l=Math.hypot(u-x,v-z),a=(u-x)/l,b=(v-z)/l,n=Math.floor(l/(s*1.75));return Array.from({length:n},(_,k)=>{const t=(k+.5)*l/n;return [x+a*t+b*o,y,z+b*t-a*o,Math.atan2(b,-a)*180/Math.PI]})})
  add(many(block(-.05,.05,0,.1,-.04,.08),marble,teeth(foot,.17,lid+.09,.1)))
  // The great frieze: where each wall begins, seen from outside, and which metres of which side it shows.
  const rows={east:[0,4],north:[1,4],south:[2,4],west:[3,4],first:[0,2],second:[1,2]},w=31.2
  const wall=(side,from,corner,way,long)=>{
    const inner=side==='first'||side==='second',[i,n]=rows[side],high=inner?1.58:HIGH,width=inner?29.4:w
    const mesh=solid(reliefWall(inner?telephos:relief,{corner,way,long,high,rows:[i/n,(i+1)/n],from:from/width,to:(from+long)/width,deep:inner?.41:.6,step:inner?.05:.045}),inner?small:carved)
    return {side,from,corner,way,long,high,mesh}
  }
  const s=FX-IX,side=5.65,flank=FZ-FB
  const outer=[wall('east',0,[FX,FOOT,FB],[-1,0],2*FX),wall('north',0,[-FX,FOOT,FB],[0,1],flank),wall('south',0,[FX,FOOT,FZ],[0,-1],flank)]
  const wings=[wall('west',0,[-FX,FOOT,FZ],[1,0],s),wall('west',s,[-IX,FOOT,FZ],[0,-1],side),wall('west',s+side,[IX,FOOT,FZ-side],[0,1],side),wall('west',s+2*side,[IX,FOOT,FZ],[1,0],s)]
  old.add(...outer.map(o=>o.mesh));add(...wings.map(o=>o.mesh))
  // The stairs between the wings.
  const start=FZ+2.29,flight=[];for(let i=0;i<24;i++)flight.push(block(-IX-.05,IX+.05,i?i*RISE-.05:0,(i+1)*RISE,CROSS-.6,start-i*TREAD))
  add(solid(merged(flight),steps))
  // Hall: floor, columns, beams, roof, and the walls behind them.
  const inner=[-AX+2,AX-2],n=BACK+2,q=CROSS-2.49,court=[[inner[0],n],[inner[1],n],[inner[1],q],[inner[0],q]]
  add(solid(slab(ring(.45),FLOOR),steps))
  const line=(a,b,k)=>Array.from({length:k},(_,i)=>a+(b-a)*i/(k-1)),posts=[]
  for(const x of line(-AX,AX,22))posts.push([x,FLOOR,BACK,0])
  for(const s of [-1,1]){
    for(let j=1;j<20;j++)posts.push([s*AX,FLOOR,BACK+j*BAY,j<19?90:0])
    for(let i=1;i<4;i++)posts.push([s*(AX-i*BAY),FLOOR,FRONT,0])
    for(let k=1;k<5;k++)posts.push([s*IN,FLOOR,FRONT-k*BAY,90])
  }
  for(const x of line(-IN,IN,14).slice(1,-1))posts.push([x,FLOOR,CROSS,0])
  add(many(ionic(COLUMN,.19),marble,posts))
  const top=FLOOR+COLUMN,beam=[[-.17,top],[.17,top],[.17,top+.11],[.19,top+.11],[.19,top+.22],[.21,top+.22],[.21,top+.31],[.26,top+.34],[.26,top+.47],[.5,top+.47],[.51,top+.45],[.54,top+.47],[.54,top+.55],[.6,top+.6],[.62,top+.68],[.58,top+.69],[-.17,top+.76]]
  add(solid(moulding(ring(0),beam,true),marble),solid(moulding([...ring(0)].reverse(),[[.17,top],[.17,top+.47]],true),marble))
  add(many(block(-.035,.035,0,.08,-.03,.07),marble,teeth([...ring(0),ring(0)[0]],.27,top+.37,.07)))
  // Lions' heads throw the rain off the edge of the roof.
  add(many(merged([new T.SphereGeometry(.075,10,8).toNonIndexed(),new T.SphereGeometry(.045,8,6).translate(0,-.02,.07).toNonIndexed()]),marble,teeth([...ring(0),ring(0)[0]],.62,top+.64,.4)))
  add(solid(slab(ring(.56),top+.76,[court]),roof),solid(slab(ring(-.16),top+.42,[court],false),walls))
  const high=top+.45,socle=(a,b,c,d,o=.07)=>block(a-o,b+o,FLOOR,FLOOR+.62,c-o,d+o),t=.55,wallN=AX-BAY,solids=[]
  const stand=[],put=(a,b,c,d)=>{stand.push([a,b,c,d]);solids.push(block(a,b,FLOOR,high,c,d),socle(a,b,c,d))}
  put(-wallN,wallN,BACK+BAY,n)
  for(const s of [-1,1]){const a=s*wallN,b=s*inner[1];put(Math.min(a,b),Math.max(a,b),n,CROSS-.3);const c=s*(IN+BAY);put(Math.min(a,c),Math.max(a,c),CROSS-.3,FRONT-BAY);solids.push(block(s*IN-.27,s*IN+.27,FLOOR,top,CROSS-.27,CROSS+.27))}
  for(const x of line(-IN,IN,14)){stand.push([x-.27,x+.27,q-t+.05,q+.05]);solids.push(block(x-.22,x+.22,FLOOR,high,q-t+.1,q),block(x-.27,x+.27,FLOOR,FLOOR+.3,q-t+.05,q+.05))}
  add(solid(merged(solids),walls))
  // The court: its edge, the small frieze with the story of Telephos, and the altar for the fire.
  add(solid(moulding([[inner[0],n],[inner[0],q-t],[inner[1],q-t],[inner[1],n]],[[-.02,top+.1],[.1,top+.16],[.1,top+.3],[.28,top+.34],[.3,top+.5],[.26,top+.76],[-.6,top+.76]],true),marble))
  const y=FLOOR+.82,deep=q-t-n
  const inside=[wall('first',0,[inner[0]+.02,y,q-t],[0,-1],deep),wall('second',0,[inner[0],y,n+.02],[1,0],inner[1]-inner[0]),wall('first',deep,[inner[1]-.02,y,n],[0,1],deep)]
  add(...inside.map(o=>o.mesh))
  const m=(n+q)/2;add(solid(merged([block(-3.3,3.3,FLOOR,FLOOR+.2,m-1.7,m+2.3),block(-3,3,FLOOR+.2,FLOOR+.4,m-1.5,m+1.9),block(-2.6,2.6,FLOOR+.4,FLOOR+1.35,m-1.2,m+.9),block(-2.72,2.72,FLOOR+1.35,FLOOR+1.5,m-1.32,m+1.02)]),walls))
  const heap=new T.SphereGeometry(1,28,10,0,Math.PI*2,0,Math.PI/2).scale(2,.17,.7).translate(0,FLOOR+1.5,m-.15);add(solid(heap,ash))
  // On the roof: gods along the edge, teams of four towards the outside, centaurs at the corners of the wings, griffins and Tritons.
  const [goddess,god,horse,centaur,griffin,triton]=statues,up=top+.74,gods=[[],[]],horses=[],beasts=[[],[],[]]
  posts.forEach(([x,,z],i)=>{const edge=z===FRONT||Math.abs(x)===AX||z===BACK;if(!edge||i%3)return;const turn=z===FRONT?0:z===BACK?180:x<0?-90:90;gods[i/3%2].push([x,up,z,turn])})
  for(const [x,z,turn] of [[-AX+3,0,180],[AX-3,0,0],[-6.5,BACK+2.6,90],[6.5,BACK+2.6,90],[-AX+2.4,-8,180],[AX-2.4,-8,0]])for(let k=0;k<4;k++){const o=(k-1.5)*.46;horses.push(turn===90?[x+o,up,z,90]:[x*.955,up,z+o,turn])}
  for(const s of [-1,1]){beasts[0].push([s*(AX-.35),up,FRONT-.3,s<0?-135:-45],[s*(IN+.5),up,CROSS+.4,-90]);beasts[1].push([s*(AX-.3),up,BACK+.3,s<0?135:45]);beasts[2].push([s*4.2,up,CROSS-.8,s<0?-100:-80])}
  for(const [g,p] of [[goddess,gods[0]],[god,gods[1]],[horse,horses],[centaur,beasts[0]],[griffin,beasts[1]],[triton,beasts[2]]])old.add(many(g,marble,p))
  // The names of the gods in the hollow of the cornice. Only those are written here whose place is agreed on.
  const named=figures.filter(f=>f.greek),sheet=document.createElement('canvas');sheet.width=1024;sheet.height=48*Math.ceil(named.length/2)
  const pen=sheet.getContext('2d');pen.fillStyle='#fff';pen.font='600 40px Georgia,"Times New Roman",serif';pen.textAlign='center';pen.textBaseline='middle';pen.letterSpacing='7px'
  named.forEach((f,i)=>pen.fillText(f.greek,i%2*512+256,(i>>1)*48+26))
  const letters=new T.CanvasTexture(sheet),ink=new T.MeshStandardMaterial({color:'#4b3a2a',alphaMap:letters,transparent:true,opacity:.8,roughness:1,depthWrite:false});letters.anisotropy=8
  const written=walls=>{
    const list=[]
    named.forEach((f,i)=>{
      const m=(f.from+f.to)/2,o=walls.find(o=>o.side===f.side&&m>=o.from&&m<o.from+o.long);if(!o)return
      const g=new T.PlaneGeometry(1.12,.105),[a,b]=o.way,d=m-o.from,uv=g.attributes.uv,n=sheet.height/48,j=i>>1
      for(let k=0;k<4;k++)uv.setXY(k,(i%2+uv.getX(k))/2,1-(j+1-uv.getY(k))/n)
      list.push(g.rotateY(Math.atan2(-b,a)).translate(o.corner[0]+a*d-b*.566,lid+.255,o.corner[2]+b*d+a*.566))
    })
    return new T.Mesh(merged(list),ink)
  }
  add(written(wings));old.add(written(outer))
  /** The hall in Berlin: the west front against the back wall, the other three sides of the frieze around it in their old order. */
  const berlin=new T.Group(),hung=[],lit=[];berlin.visible=false;group.add(berlin)
  function buildHall(){
    const {x:X,back:z0,front:z1,high:h}=HALL,p=X-.5,e=z1-.5,long=e-z0,rest=flank-long,left=(2*p-2*FX-2*rest)/2
    hung.push(wall('north',rest,[-p,FOOT,e],[0,-1],long),wall('north',0,[-p+rest+left,FOOT,e],[-1,0],rest),wall('east',0,[FX,FOOT,e],[-1,0],2*FX),
      wall('south',long,[p-left,FOOT,e],[-1,0],rest),wall('south',0,[p,FOOT,z0],[0,1],long))
    const way=[[-p,z0],[-p,e],[p,e],[p,z0]],pane=(...c)=>[0,1,2,0,2,3].flatMap(i=>c[i]),sheets=list=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(list.flat(),3));g.computeVertexNormals();return g}
    const plaster=stone({colour:'#b9b2a4',stain:'#a59d8d',grain:.3}),floor=stone({colour:'#847d70',stain:'#6d675b',joints:[1.6,1.6]}),glass=new T.MeshBasicMaterial({color:'#c9d0d3'}),iron=new T.MeshStandardMaterial({color:'#8f9698',roughness:.6});lit.push(plaster,floor,glass,iron)
    const roofLine=top+.76,wallsIn=new T.Mesh(sheets([pane([-X,0,z1],[-X,0,z0],[-X,h,z0],[-X,h,z1]),pane([X,0,z0],[X,0,z1],[X,h,z1],[X,h,z0]),pane([X,0,z1],[-X,0,z1],[-X,h,z1],[X,h,z1]),
      pane([-X,0,z0],[-FX,0,z0],[-FX,h,z0],[-X,h,z0]),pane([FX,0,z0],[X,0,z0],[X,h,z0],[FX,h,z0]),pane([-FX,roofLine,z0],[FX,roofLine,z0],[FX,h,z0],[-FX,h,z0])]),plaster)
    const ground=new T.Mesh(sheets([pane([-X,.004,z1],[X,.004,z1],[X,.004,z0],[-X,.004,z0])]),floor);wallsIn.receiveShadow=ground.receiveShadow=true
    const sky=new T.Mesh(sheets([pane([-X,h,z0],[X,h,z0],[X,h,z1],[-X,h,z1]),pane([inner[0],top+.7,n],[inner[1],top+.7,n],[inner[1],top+.7,q],[inner[0],top+.7,q])]),glass)
    const bars=[];for(let i=0;i<=12;i++){const a=-X+i*2*X/12;bars.push(block(a-.09,a+.09,h-.22,h-.02,z0,z1))}for(let i=0;i<=6;i++){const b=z0+i*(z1-z0)/6;bars.push(block(-X,X,h-.2,h-.03,b-.08,b+.08))}
    // The two short sides of the wings carry no frieze here.
    const blank=[-1,1].map(s=>block(s*FX-.04,s*FX+.04,FOOT,lid,z0,FZ))
    berlin.add(wallsIn,ground,sky,new T.Mesh(merged(bars),iron),...hung.map(o=>o.mesh),written(hung),solid(moulding(way,base),plaster),solid(moulding(way,crown),plaster),new T.Mesh(merged(blank),plaster))
  }
  let state='antiquity',redraw=()=>{},hill,room
  const rooms={antiquity:undefined,
    berlin:{box:roomy(-22.4,22.4,.4,17,BACK,26.4),fov:50,max:21,far:400,near:.1,ground:false,sun:[24,62,44],bright:[1.6,.45,.2],home:{eye:[13,6.4,26],at:[-6.5,5,CROSS]}},
    hill:{box:roomy(-330,330,-90,60,-300,300),max:900,far:14000,near:.3,ground:false,sun:[38,44,95],bright:[2.9,.42,.28],home:{eye:[118,44,190],at:[-32,6,8],wide:170}}}
  rooms.remains={...rooms.hill,home:{eye:[34,21,52],at:[-3,-1,-2],wide:46}}
  async function show(next){
    state=next;room=rooms[next]
    altar.visible=next!=='remains';old.visible=next!=='berlin';berlin.visible=next==='berlin'
    if(next==='berlin'&&!hung.length)buildHall()
    hill?.show(next);redraw()
    if((next==='hill'||next==='remains')&&!hill){hill=await (await import('./pergamonHill.js')).build();group.add(hill.group);hill.show(state);redraw()}
  }
  const walls_=()=>[...state==='berlin'?hung:outer,...wings,...inside]
  /** The view of a group of a frieze, from in front of the wall on which it is now. */
  function before(f){
    const m=(f.from+f.to)/2,o=walls_().find(o=>o.side===f.side&&m>=o.from&&m<=o.from+o.long)||walls_().find(o=>o.side===f.side),[a,b]=o.way,d=m-o.from,h=o.high,y=o.corner[1]+h*(f.low+f.high)/2,tall=h*(f.high-f.low)
    const x=o.corner[0]+a*d,z=o.corner[2]+b*d,far=Math.max(2.8,tall*3.15),top=f.greek?.16:0
    return {eye:[x-b*far-a*far*.09,y+far*.05,z+a*far-b*far*.09],at:[x,y+top,z],wide:(f.to-f.from)*1.12,fov:24}
  }
  const seen=['antiquity','hill','berlin'],spots={
    stairs:{eye:[5,3.4,start+17],at:[-2,5.4,CROSS],wide:20},base:{eye:[-FX-5,2.2,FZ+8],at:[-FX+1.5,2.6,FZ]},columns:{eye:[-IN+1.5,FLOOR+2.4,FRONT+4.5],at:[-IN-1.6,FLOOR+1.6,CROSS-1],wide:4},
    roof:{eye:[-AX-6,FLOOR+7,FRONT+7],at:[-AX+3,top+.8,FRONT-4]},court:{eye:[4.5,FLOOR+7.6,q+3.5],at:[-1.5,FLOOR+.6,n+2],wide:14},fire:{eye:[5,FLOOR+3.2,q-1],at:[0,FLOOR+1,m-.2],wide:7},
    hill:rooms.hill.home,athena:{eye:[-62,33,52],at:[-103,21,-2],wide:46},theatre:{eye:[-96,18,215],at:[-96,-4,70],wide:120},palaces:{eye:[-70,62,-10],at:[-158,28,-78],wide:80},berlin:rooms.berlin.home,remains:rooms.remains.home}
  const group_=(chapter,list)=>list.map(f=>({chapter,name:f.name,text:f.text,more:f.more,f,in:seen,fov:24,get eye(){return before(f).eye},get at(){return before(f).at},get wide(){return before(f).wide}}))
  const of=side=>figures.filter(f=>f.side===side),west=of('west'),half=s+side
  const place=([key,where,name,text,more],chapter)=>({chapter,name,text,more,in:where?where.split(' '):seen,key,...spots[key]})
  const stops=[...parts.map(p=>place(p,['The building','Der Bau'])),
    ...group_(['East side: the great gods','Ostseite: die großen Götter'],of('east')),...group_(['North side: Aphrodite to Poseidon','Nordseite: Aphrodite bis Poseidon'],of('north')),
    ...group_(['North wing: gods of the sea','Nordflügel: Götter des Meeres'],west.filter(f=>f.to<=half+.01)),...group_(['South wing: Dionysus and his circle','Südflügel: Dionysos und sein Kreis'],west.filter(f=>f.to>half+.01)),
    ...group_(['South side: lights of heaven','Südseite: Lichter des Himmels'],of('south')),
    ...group_(['The court: the story of Telephus','Der Hof: die Geschichte des Telephos'],[...scenes.filter(f=>f.from<14&&f.side==='first'),...scenes.filter(f=>f.side==='second'),...scenes.filter(f=>f.from>14&&f.side==='first')]),
    ...places.map(p=>place(p,['Where it stood and stands','Wo er stand und steht']))]
  const index=key=>stops.findIndex(s=>s.key===key),hit=new T.Vector3(),fits=i=>i<0||!stops[i]||stops[i].in.includes(state)
  function focus(i=-1){
    const stop=stops[i],f=stop?.f;if(stop&&!fits(i))show(stop.in[0])
    for(const v of [great,court_])v.set(-9,9,-9,9)
    if(f){const inner=f.side==='first'||f.side==='second',[j,k]=rows[f.side],l=inner?29.4:w;(inner?court_:great).set(f.from/l,f.to/l,(j+1-f.high)/k,(j+1-f.low)/k)}
  }
  const solidsAt=[['roof',roomy(-AX-.6,AX+.6,top+.7,top+2.4,BACK-.6,FRONT+.6),1],['fire',roomy(-2.8,2.8,FLOOR,FLOOR+1.8,m-1.6,m+2)],['columns',roomy(-AX-.4,AX+.4,FLOOR,top+.7,BACK-.4,FRONT+.4)],['base',roomy(-FX,FX,0,FOOT,FB,FZ)]]
  /** What the ray meets first, as the number of a stop, or -1. When one walks, reach is the way to the ground, and only what explains itself counts. */
  function pick(ray,reach=Infinity){
    let best=reach,found=-1;const {origin:p,direction:v}=ray,within=p.y>FLOOR&&Math.abs(p.x)<inner[1]&&p.z>n&&p.z<CROSS||p.y>top&&reach===Infinity
    if(state!=='remains'){
      for(const o of walls_()){
        if(o.high<2&&!within)continue
        const [a,b]=o.way,x=o.corner[0]-b*.25,z=o.corner[2]+a*.25,down=v.x*-b+v.z*a;if(down>-1e-4)continue
        const t=((x-p.x)*-b+(z-p.z)*a)/down;if(t<0||t>=best)continue
        hit.copy(p).addScaledVector(v,t);const u=(hit.x-x)*a+(hit.z-z)*b,h=(hit.y-o.corner[1])/o.high;if(u<0||u>o.long||h<0||h>1)continue
        const at=u+o.from,i=stops.findIndex(({f})=>f&&f.side===o.side&&at>=f.from&&at<=f.to&&h>=f.low&&h<=f.high);if(i>=0){best=t;found=i}
      }
      for(const [key,box,far] of solidsAt){
        if(far&&state==='berlin'||reach<Infinity&&key!=='fire'||box.containsPoint(p)||!ray.intersectBox(box,hit))continue
        const t=hit.distanceTo(p),open=far&&Math.abs(hit.x)<inner[1]&&hit.z>n&&hit.z<q;if(t<best){best=t;found=index(open?'court':key)}
      }
      // The stairs are a slope.
      const k=RISE/TREAD,t=((start-p.z)*k-p.y)/(v.y+v.z*k)
      if(reach===Infinity&&t>0&&t<best){hit.copy(p).addScaledVector(v,t);if(Math.abs(hit.x)<IX&&hit.y>0&&hit.y<FLOOR){best=t;found=index('stairs')}}
    }
    for(const [key,box] of hill?.boxes(state)||[]){if(!box.containsPoint(p)&&ray.intersectBox(box,hit)){const t=hit.distanceTo(p);if(t<best){best=t;found=index(key)}}}
    return found
  }
  /** The ground under somebody who walks, or null where nobody can stand. */
  const near=([a,b,c,d],x,z)=>x>a-.28&&x<b+.28&&z>c-.28&&z<d+.28,fireplace=[-3.3,3.3,m-1.7,m+2.3]
  function height(x,z){
    if(state==='remains')return hill?hill.height(x,z):null
    const X=Math.abs(x)
    if(X<AX+.1&&z>BACK-.1&&z<FRONT+.1&&!(X<IN-.2&&z>CROSS+.3)){
      if(state==='berlin'&&z<HALL.back&&X>inner[1])return null
      if(near(fireplace,x,z)||stand.some(r=>near(r,x,z))||posts.some(p=>Math.hypot(p[0]-x,p[2]-z)<.42))return null
      return FLOOR
    }
    if(X<IX-.35&&z>CROSS&&z<start)return Math.min(FLOOR,(start-z)*RISE/TREAD)
    const out=Math.max(X-FX,z-FZ,FB-z)
    if(out<.95)return null
    if(state==='berlin'&&(X>21.9||z>25.9||z<HALL.back+1.1))return null
    if(out<2.29)return (2.29-out)*RISE/TREAD
    return state==='hill'?hill?hill.height(x,z):null:Math.max(X,Math.abs(z))<70?0:null
  }
  return {group,box:roomy(-FX-2.29,FX+2.29,0,FLOOR+COLUMN+1.9,FB-2.29,start),look:[-27,17,1],level:'reconstructed',note,sources,stops,pick,focus,fits,
    get room(){return room},ready(again){redraw=again},
    states:{list:[['antiquity',['The altar','Der Altar']],['hill',['On the hill','Auf dem Burgberg']],['berlin',['In Berlin','In Berlin']],['remains',['Remains today','Reste heute']]],get now(){return state},show},
    walk:{where:['hill','berlin','remains'],height,get start(){return state==='remains'?{at:[14,30],to:[0,0,0]}:state==='berlin'?{at:[4,25],to:[0,5,CROSS]}:{at:[7,31],to:[0,5.5,CROSS]}}},
    dispose(){hill?.dispose();group.traverse(o=>{o.geometry?.dispose();o.dispose?.()});for(const x of [marble,walls,steps,carved,small,roof,ash,ink,letters,...lit])x.dispose();for(const r of [relief,telephos]){r.normals.image.close?.();r.normals.dispose()}}}
}
