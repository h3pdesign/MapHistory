import {pave,PAVED,SIDE,surveyed} from './survey.js'
import {carpenter,F,front,leaves} from './timber.js'
import {abbey} from './abbey.js'
import {inValley} from './valley.js'
import {BRICK,DARK,GLASS,IRON,LEAVES,outline,PLAIN,PLASTER,RUBBLE,SLATE,TILES,within,WOOD} from './kit.js'
import town from './towns/wienhausen.js'

// The abbey, its garden houses, the bell tower and the houses at the street are drawn by hand after the state's surface model (1 m),
// its aerial picture and photographs; land, trees and the houses further off come from the survey. Heights are metres over 42,
// the lawn before the church. Rings run against the clock on the map.
const RED='#a6785f',PALE='#b28469',CORD='#7d5646',BLACK='#4a3a36',LIME='#e4dac6',TILE='#c2683f',OLDTILE='#9c5b42',OAK='#4b352b',WHITE='#efebe0',LEAD='#7d868c',BOARD='#574a42',MOSS='#8b7b5c'
/** A place in the church's own plan: u metres from the west gable to the old church, v from the cloister to the south. */
const C=Math.cos(-19/57.29578),S=Math.sin(-19/57.29578),A=(u,v)=>[u*C-v*S,u*S+v*C]
const ring=list=>list.map(q=>A(...q)),box=(u0,u1,v0,v1)=>ring([[u0,v1],[u1,v1],[u1,v0],[u0,v0]]),tall=(u0,u1,v0,v1)=>ring([[u1,v1],[u1,v0],[u0,v0],[u0,v1]])
/** What this file draws itself. */
const ABBEY=ring([[-37,-28],[-37,13],[-14,24],[37,25],[43,10],[43,-25],[54,-26],[54,-38],[8,-38],[8,-70],[4,-88],[-10,-88],[-26,-76],[-26,-63],[-9,-61],[-4,-38],[-16,-37],[-16,-48],[-30,-48]])
const COTTAGES=[ring([[11,-73],[22,-73],[22,-86],[11,-86]]),[[75,-25.5],[80,-17.3],[88,-22.5],[82,-30.3]],[[50,-10],[59,1],[77,-13],[67,-24]],[[61.5,4.5],[69,15.5],[80.5,8],[72,-4.5]],[[0,44],[8,55],[25,42],[16,32]],[[33.9,34.5],[27.5,40.1],[35.1,49],[41.5,43.4]]]
const OWN=[ABBEY,...COTTAGES],WEST=ring([[-17,-22],[-3,-22],[-3,-4],[3,-4],[3,4],[-14,4]]),EAST=ring([[8,-21],[30,-21],[30,4],[8,4]])
/** Drives and paths that trees and shadows hide on the aerial picture: [width, places in the plan]. */
const WAYS=[[3.4,[[-30,37],[-32.5,25],[-34.5,12],[-36.6,-2],[-38.2,-16]]],[2.2,[[-38,-15],[-48,-14.5],[-60,-13]]],[1.6,[[-38,-16],[-42,-23],[-37,-31],[-31,-31]]],[1.5,[[-62,3],[-55,14],[-47,26],[-38,32],[-31,35]]],[5.6,[[-40,43],[-24,38.5],[-8,33.5],[8,29.8],[24,26.8],[40,22.5],[56,17.5],[70,11]]],[3.4,[[-26,40],[-24,58],[-23.5,72],[-23,90]]],[3.4,[[57,-33],[52,-47],[45,-55],[41,-64],[38,-80],[36,-96]]],[1.4,[[41,14],[48,9],[56,2]]],[1.2,[[-9,-60],[-17,-58],[-26,-55]]]]
const strips=([w,p])=>p.slice(1).map((b,i)=>{const [q,r]=[A(...p[i]),A(...b)],l=Math.hypot(r[0]-q[0],r[1]-q[1]),d=[(r[0]-q[0])/l*w/2,(r[1]-q[1])/l*w/2];return [[q[0]-d[0]*.6-d[1],q[1]-d[1]*.6+d[0]],[r[0]+d[0]*.6-d[1],r[1]+d[1]*.6+d[0]],[r[0]+d[0]*.6+d[1],r[1]+d[1]*.6-d[0]],[q[0]-d[0]*.6+d[1],q[1]-d[1]*.6-d[0]]]})

function more(k,ground,p,data){
  const around=data.around,s=PAVED/SIDE;around.trees=around.trees.filter(([x,z])=>!OWN.some(q=>within(q,x,z)))
  /* The two courts are lawns; the survey takes every enclosed place for a paved yard. */
  for(let j=0;j<PAVED;j++)for(let i=0;i<PAVED;i++){const x=(i+.5)/s-SIDE/2,z=(j+.5)/s-SIDE/2;if(Math.abs(x)<60&&Math.abs(z)<60&&(within(ABBEY,x,z)||within(WEST,x,z)||within(EAST,x,z)))around.paved[j*PAVED+i]=0}
  for(const way of WAYS)for(const r of strips(way))pave(data,r)
  pave(data,ring([[56,-37],[56,-26],[66,-22],[72,-30],[66,-39]]))
  const a=abbey(k,ground,{stone:RED,trim:BLACK,tile:TILE,slate:LEAD}),{u,loose,item,P,sides,low,block,slab,ridge,wall,house,pent,light,lights,bays,ledge,needle,tip,dormer,chimney}=a
  const m=carpenter(k,{stone:RED,trim:RED,roof:TILE,beam:OAK,bar:'#d9d4c8'}),{truss,arch}=m
  const brick=(ink,draw)=>u({ink,kind:BRICK},draw),pt=(f,c,o,y)=>{const [x,z]=f.at(c,o);return [x,y,z]}
  /** A flat shape on a wall: c the middle, y the foot. */
  const sheet=(f,c,y,kind,w,h,o)=>k.polygon(outline(kind,w,h).map(([a,b])=>pt(f,c+a,o,y+b)))
  /** Dark and pale bricks by turns along the edge of a blind arch. */
  const teeth=(f,c,y,w,h,kind='pointed',t=.2,o=.03)=>{
    const l=[...outline(kind,w,h).slice(1),[-w/2,0]],q=[];let n=0
    for(let i=1;i<l.length;i++){const [p0,p1]=[l[i-1],l[i]],d=Math.hypot(p1[0]-p0[0],p1[1]-p0[1]),m=Math.max(1,Math.round(d/.27));for(let j=0;j<m;j++){const g=e=>[p0[0]+(p1[0]-p0[0])*e/m,p0[1]+(p1[1]-p0[1])*e/m];q.push([n++%2,g(j),g(j+1),[(p1[1]-p0[1])/d*t,-(p1[0]-p0[0])/d*t]])}}
    [BLACK,'#cfa288'].forEach((ink,s)=>loose(ink,PLAIN,()=>{for(const [i,g,e,[nx,ny]] of q)if(i===s)k.quad(pt(f,c+e[0],o,y+e[1]),pt(f,c+g[0],o,y+g[1]),pt(f,c+g[0]+nx,o,y+g[1]+ny),pt(f,c+e[0]+nx,o,y+e[1]+ny))}))
  }
  /** A blind arch: a shallow opening whose back shows the bricks. */
  const blind=(f,c,y,w,h,{kind='pointed',deep=.24,edge=true,back='stone'}={})=>{if(edge)teeth(f,c,y,w,h,kind);return [[f.at(c),y,kind,w,h,deep,back]]}
  /** Dark openings and lancets of plaster on the back of a blind arch. */
  const hole=(f,c,y,w,h,kind='round',o=-.2)=>loose('#241f1e',DARK,()=>sheet(f,c,y,kind,w,h,o)),lime=(f,c,y,w,h,kind='pointed',o=-.2)=>loose(LIME,PLAIN,()=>sheet(f,c,y,kind,w,h,o))
  /** A small opening with an edge of dark bricks. */
  const small=(f,list,y,w=.75,h=1.3,{kind='round',back='dark'}={})=>[list].flat().flatMap(c=>{teeth(f,c,y,w,h,kind,.15);return [[f.at(c),y,kind,w,h,.42,back]]})
  const white=(f,list,y,w=.95,h=1.35,look={})=>[list].flat().flatMap(c=>m.pane(f,c,y,w,h,{ink:WHITE,bars:[2,3],frame:.12,deep:.14,...look}))
  const door=(f,c,y,w,h,kind='pointed',look={})=>light(f,c,y,w,h,{kind,back:'door',deep:.7,sill:false,...look})
  /** A gable in steps: parts from left to right [from, to, top, top at the other end], over a roof at the height over(u). */
  const stepped=(f,y0,parts,over,ops,{ink=RED,t=.62}={})=>{
    const o=0,q=(c,y,d)=>pt(f,c,o-d,y);brick(ink,()=>{
      front(k,f,[[parts[0][0],y0],[parts.at(-1)[1],y0],...[...parts].reverse().flatMap(([a,b,h,g=h])=>[[b,g],[a,h]])],ops,o)
      parts.forEach(([a,b,h,g=h],i)=>{
        const la=over(a)-.5,lb=over(b)-.5;k.quad(q(b,lb,t),q(a,la,t),q(a,h,t),q(b,g,t))
        const before=i?parts[i-1][3]??parts[i-1][2]:y0,after=i<parts.length-1?parts[i+1][2]:y0
        if(h>before)k.quad(q(a,before,t),q(a,before,0),q(a,h,0),q(a,h,t));if(g>after)k.quad(q(b,after,0),q(b,after,t),q(b,g,t),q(b,g,0))
      })
    })
    loose(MOSS,PLAIN,()=>{for(const [a,b,h,g=h] of parts)k.beam(pt(f,a-.08,o-t/2,h+.08),pt(f,b+.08,o-t/2,g+.08),t+.2,.18)})
  }
  /**
   * A house of oak and brick: rows of windows [height, high], floors where the storeys begin, base: brick or stone up to there.
   * own: for a side its own places [[row, places]], or null for a wall without windows; gable: windows in the gables [y, number].
   */
  const oak=(c,{e,r,ends=['gable','gable'],mid=.5,base,rows,floors,every=2.3,w=.9,gable=[],own=[],ink=PALE,wood=OAK,step=1.15,tile=TILE,over=.5,kind=BRICK,extra=[],plain=[],skip=[],shut}={})=>{
    const E=Array.isArray(e)?e:[e,e],free=[[],[],[],[]],put=(f,i,y,h,list,wide=w)=>{free[i].push(...list.map(q=>[q-wide/2-.2,q+wide/2+.2,y-.12,y+h+.12]));return white(f,list,y,wide,h,shut?{shut}:{})}
    const ops=(f,i)=>{
      const l=[...(extra[i]?.(f)||[])];if(own[i]===null)return l
      rows.forEach(([y,h],j)=>{const list=own[i]?.[j]??bays(.6,f.long-.6,Math.max(1,Math.round((f.long-1.2)/every)));l.push(...put(f,i,y,h,list))})
      if(i%2&&ends[i===1?0:1]!=='hip')for(const [y,n] of gable){const c0=f.long*(i===1?mid:1-mid);l.push(...put(f,i,y,1.05,bays(c0-n*.95,c0+n*.95,n),.75))}
      return l
    }
    const h=house(c,{e,r,ends,mid,ink,kind,over,verge:.3,roof:{ink:tile},plate:wood,ops:[0,1,2,3].map(i=>f=>ops(f,i)),skip})
    h.f.forEach((f,i)=>{
      if(plain.includes(i)||skip.includes(i))return
      const end=i%2?ends[i===1?0:1]:null,[l,q]=i===1?E:i===3?[E[1],E[0]]:[E[i/2],E[i/2]],c0=f.long*(i===1?mid:1-mid)
      const top=end==='gable'?[[0,l],[c0,r],[f.long,q]]:typeof end==='number'?[[0,l],[c0*(end-l)/(r-l),end],[f.long-(f.long-c0)*(end-q)/(r-q),end],[f.long,q]]:[[0,Math.min(l,q)],[f.long,Math.min(l,q)]]
      truss(f,base,top,[base,...floors.filter(y=>y>base+.5),...end&&end!=='hip'?[Math.max(l,q)+.1,...gable.map(([y])=>y-.55).filter(y=>y>Math.max(l,q)+1)]:[]],{step,ink:wood,w:.19,free:free[i]})
    })
    return h
  }
  const stack=(q,v,y0,y1,o={})=>{const [x,z]=A(q,v);chimney(x,z,y0,y1,{w:.6,l:.8,ink:'#8d5541',turn:-19,...o})}

  item(['Nuns’ church','Nonnenkirche'],['The nuns of Wienhausen sang and prayed on a gallery that fills the upper part of this church, hidden from the parish below. Its walls and vaults have been covered with paintings since about 1330. In 1953 small things the nuns had lost were found under the floor, among them the oldest riveted spectacles known.','Die Nonnen von Wienhausen sangen und beteten auf einer Empore, die den oberen Teil dieser Kirche füllt, verborgen vor der Gemeinde darunter. Seit etwa 1330 sind Wände und Gewölbe ganz bemalt. 1953 fanden sich unter dem Fußboden kleine Dinge, die die Nonnen verloren hatten, darunter die ältesten bekannten Nietbrillen.'],()=>{
    const over=v=>v<14.6?7.5+(v-4.5)*1.436:22-(v-14.6)*1.617,places=[3.6,10.6,16.8]
    house(box(-14.4,12.2,4.5,20.6),{e:[12.3,7.5],r:22,mid:.373,kind:BRICK,verge:-.5,ends:['gable','open'],plate:BLACK,ops:[
      f=>[...places.flatMap(c=>{teeth(f,c-.5,4,2.35,6.7,'pointed',.16);return [...light(f,c-.5,5.4,1.55,5,{n:2,ink:'#96644f',rim:.36,deep:.55,rows:6,out:.05}),...light(f,c-.5,4.05,1.5,1.1,{kind:'rect',back:'stone',deep:.3,rim:0,sill:true,ink:'#96644f'}),...small(f,c+(c<4?-.2:.1),1,.9,1.7,{kind:'pointed'})]}),...light(f,23.9,8.6,1.2,2.6,{kind:'round',ink:'#96644f',rim:.2,rows:4})],
      f=>{const c=6;for(const s of [-.42,.42])lime(f,c+s,18.3,.42,1.9,'pointed',-.12);return [...blind(f,c,18.1,1.5,2.7,{deep:.16}),...[-2.3,2.3].flatMap(s=>{lime(f,c+s,18,.5,1.1,'pointed',-.12);return blind(f,c+s,17.9,.8,1.4,{deep:.16})})]},
      f=>[...bays(9.8,26.2,6).flatMap(c=>light(f,c,4.6,.9,1.7,{kind:'pointed',ink:'#96644f',rim:.18}))]]})
    const s=F(A(-14.9,20.6),A(12.2,20.6)),w=F(A(-15.02,4.5),A(-15.02,20.6)),E=16.1,c0=10.1
    ledge(s,3,0,24,{h:.14,out:.1,ink:CORD});ledge(s,11.75,0,27.1,{h:.3,out:.2,ink:CORD})
    // The west gable: five blind arches with lancets of plaster in two rows, a loading hatch in the middle.
    const lancets=(c,y,h,ring=true)=>{for(const q of [-.34,.34])lime(w,c+q,y,.36,h);if(ring)loose(LIME,PLAIN,()=>sheet(w,c,y+h+.08,'ring',.5,.5,-.2))}
    lancets(c0,18.9,2.2);lancets(c0,15.8,2.6,false);hole(w,c0,12.9,.95,2.3,'segment');for(const q of [-2.15,2.15]){lancets(c0+q,16,2,true);lancets(c0+q,12.8,2.6,false)}for(const q of [-4.25,4.25])lancets(c0+q,12.8,2)
    loose(BLACK,PLAIN,()=>{for(const [q,y] of [[0,18.6],[0,15.5],[-2.15,15.65],[2.15,15.65]])block(w,c0+q-.7,c0+q+.7,y,y+.13,.02,-.24)})
    const three=light(w,9.6,3.5,2.3,6.9,{n:3,ink:LIME,rim:.2,deep:.5,rows:7});teeth(w,9.6,3.5,2.8,7.8,'pointed',.18)
    const cols=[[0,3.55,7.9,12.95],[3.55,4.75,14.4]];[4.75,5.9,7,8.05,9.1].forEach((q,i,l)=>i<4&&cols.push([q,l[i+1],16.3+i*1.95]));cols.push([9.1,11.1,24]);[11.1,12.15,13.2,14.25,15.2].forEach((q,i,l)=>i<4&&cols.push([q,l[i+1],22.1-i*2.05]));cols.push([15.2,E+.1,13.9])
    stepped(w,low(w),cols,v=>over(v+4.5),[...blind(w,c0,12.8,1.5,9.7),...blind(w,c0-2.15,12.7,1.4,6.8),...blind(w,c0+2.15,12.7,1.4,6.8),...blind(w,c0-4.25,12.7,1.4,3.7),...blind(w,c0+4.25,12.7,1.4,3.5),...three,...blind(w,14.1,-.1,1.25,3.1),...small(w,6.9,1.3,.7,1.4,{kind:'segment'})])
    ledge(w,12.25,0,E,{h:.24,out:.18,ink:MOSS});ledge(w,3,6,E,{h:.14,out:.12,ink:CORD})
    // Buttresses whose tiled tops run into the roof.
    for(const q of [-7.7,-1.4,4.9]){const c=q+14.9;brick(RED,()=>{block(s,c-.62,c+.62,low(s),3,1.95,-.1);block(s,c-.6,c+.6,3,6.6,1.8,-.1);block(s,c-.58,c+.58,6.6,11,1.45,-.1)});loose(CORD,PLAIN,()=>{block(s,c-.66,c+.66,2.98,3.12,2,-.1);block(s,c-.64,c+.64,6.52,6.66,1.86,-.1)});slab([pt(s,c-.75,1.62,10.9),pt(s,c+.75,1.62,10.9),pt(s,c+.75,-.3,12.75),pt(s,c-.75,-.3,12.75)],{thick:.16});brick(RED,()=>{for(const q of [-1,1]){const t=[pt(s,c+q*.58,1.45,11),pt(s,c+q*.58,0,11),pt(s,c+q*.58,0,12.4)];k.polygon(q>0?t:t.reverse())}})}
    loose('#8f979b',GLASS,()=>{for(const [q,t] of [[4,.35],[9,.7],[14.5,.35],[19,.7],[23,.35]]){const g=(d,e)=>pt(s,q+d,-(t*6)-e*.5,12.3+(t*6+e*.5)*1.617+.3);k.quad(g(-.22,0),g(.22,0),g(.22,1),g(-.22,1))}})
    // Stair turret at the corner.
    const [x,z]=A(-14.7,20.9),turn=-19+22.5;needle(x,z,[[2.15,low(w)],[2.15,3]],{turn,ink:RED,kind:BRICK});needle(x,z,[[2.02,3],[2.02,8]],{turn,ink:RED,kind:BRICK});needle(x,z,[[1.94,8],[1.94,12.3]],{turn,ink:RED,kind:BRICK});needle(x,z,[[2.2,2.9],[2.2,3.12]],{turn,ink:CORD,kind:PLAIN});needle(x,z,[[2.1,7.9],[2.1,8.12]],{turn,ink:CORD,kind:PLAIN});needle(x,z,[[2.15,12.1],[2.3,12.35]],{turn,ink:CORD,kind:PLAIN});needle(x,z,[[2.5,12.2],[.08,16]],{turn,ink:TILE,kind:TILES,ribs:'#a9583a'});tip(x,16,z,.5,'#55504a')
    loose('#241f1e',DARK,()=>{for(const [b,y] of [[0,1.9],[0,5.6],[0,9.8],[-90,3.8],[-90,10.3]]){const t=(b-19)/57.29578,n=[-Math.sin(t),Math.cos(t)],f=F([x+n[0]*2-n[1]*1,z+n[1]*2+n[0]*1],[x+n[0]*2+n[1]*1,z+n[1]*2-n[0]*1]);sheet(f,1,y,'rect',.3,.85,.02)}})
  })
  item(['Ridge turret','Dachreiter'],['A slender turret covered with lead. It carries a bell and stands over the middle of the nuns’ church.','Ein schlanker, mit Blei gedeckter Dachreiter. Er trägt eine Glocke und steht über der Mitte der Nonnenkirche.'],()=>{
    const [x,z]=A(-2.5,14.5),t=-19+22.5;needle(x,z,[[1.3,20.2],[1.22,22.6],[1.12,25.8]],{turn:t,kind:PLAIN});loose('#2f3336',DARK,()=>{for(let i=0;i<8;i++){const b=(i*45-19)/57.29578,n=[Math.sin(b),-Math.cos(b)],q=[x+n[0]*1.06,z+n[1]*1.06],f=F([q[0]-n[1]*.5,q[1]+n[0]*.5],[q[0]+n[1]*.5,q[1]-n[0]*.5]);sheet(f,.5,23.4,'round',.42,1.7,.03)}})
    needle(x,z,[[1.75,25.6],[1.7,25.75],[1.05,26.7],[.62,27.7],[.06,33.4]],{turn:t,kind:PLAIN,ribs:'#949ca1'});tip(x,33.4,z,.9,'#c9a24a');loose('#c9a24a',PLAIN,()=>{k.beam([x-.1,35,z],[x+.75,35.05,z-.2],.1,.35)})
  })
  item(['Old parish church of St Mary','Alte Pfarrkirche St. Marien'],['When the nuns came in 1229 they were given the archdeacon’s church that already stood here. Its walls of dark field stone still show between the later bricks, and the parish still uses it.','Als die Nonnen 1229 kamen, erhielten sie die Kirche des Archidiakons, die schon hier stand. Ihre Mauern aus dunklem Feldstein sind zwischen den späteren Ziegeln noch zu sehen, und die Gemeinde nutzt sie bis heute.'],()=>{
    const glass=(f,c,y,w,h)=>light(f,c,y,w,h,{kind:'segment',ink:PALE,rim:.22,out:.03,deep:.4,rows:9,n:2,tracery:false,back:'pane'})
    const h=house(box(12.2,36,4.7,22.9),{e:[8.9,7.5],r:17.8,mid:.395,kind:BRICK,ink:PALE,ends:['gable','open'],verge:.1,plate:BLACK,ops:[
      f=>[...[4.2,7.6,11].flatMap(c=>glass(f,c,1.9,1.25,4.9)),...[17.7,21.3].flatMap(c=>glass(f,c,2.1,1.25,4.6)),...door(f,14.4,-.1,2.1,2.9,'segment',{ink:PALE,rim:.3})],
      f=>[...lights(f,[4.6,10.8],1.9,1.3,4.6,{kind:'round',ink:PALE,rim:.25,rows:7}),...small(f,[6.6,8.6],11.4,.6,1.1),...small(f,7.6,14.4,.45,.9)],
      f=>bays(1,22.8,6).flatMap(c=>light(f,c,4.3,.95,1.8,{kind:'round',ink:'#96644f',rim:.18}))]}),[s]=h.f
    loose('#3d5c48',WOOD,()=>{sheet(s,14.4,-.05,'segment',2,2.8,-.45)});loose('#2d4536',PLAIN,()=>block(s,14.37,14.43,0,2.7,-.38,-.5))
    // Patches of the old field stone.
    loose('#6b6058',RUBBLE,()=>{for(const [a,b,y0,y1] of [[.2,2.6,.1,4.6],[8.6,9.8,1.2,4.9],[12.4,13,.2,1.7],[15.9,16.8,2,4.4],[13.1,16.2,3.4,5.6],[18.8,20.3,.2,4.3],[22.4,23.7,.2,3.4],[5.2,6.4,6.9,7.4]]){const n=9,c=(a+b)/2,d=(y0+y1)/2;k.polygon(Array.from({length:n},(_,i)=>{const t=i/n*6.283,g=.86+((i*37+a*10|0)%5)*.05,q=v=>Math.sign(v)*Math.abs(v)**.55;return pt(s,c+q(Math.cos(t))*(b-a)/2*g,.025,d+q(Math.sin(t))*(y1-y0)/2*g)}))}})
    ledge(s,8.35,0,23.8,{h:.28,out:.16})
    // The little stair house between the two churches.
    const f=sides(box(7.9,12.4,20.6,23.9));u({ink:'#7a675a',kind:RUBBLE},()=>{front(k,f[0],[[0,low(f[0])],[4.5,low(f[0])],[4.5,5.3],[0,5.3]],[...light(f[0],2.6,3.2,.55,1,{kind:'round',rim:.12,ink:PALE}),...door(f[0],1.1,ground(...f[0].at(1,.4)),1,2.1,'round',{ink:PALE,rim:.16})]);front(k,f[3],[[0,low(f[3])],[3.3,low(f[3])],[3.3,5.3],[0,7.6]],light(f[3],1.6,4.2,.6,.9,{kind:'rect',rim:.14,ink:WHITE}))});brick(RED,()=>front(k,f[1],[[0,5.2],[3.3,5.2],[3.3,7.6],[0,5.3]]));slab([pt(f[0],-.35,.4,5.1),pt(f[0],4.8,.4,5.1),pt(f[0],4.8,-3.35,7.75),pt(f[0],-.35,-3.35,7.75)]);brick(RED,()=>block(f[0],-.35,.5,low(f[0]),3.2,.9,-.1,1.1))
    const [x,z]=A(35.9,15.7);tip(x,17.9,z,.55,'#55504a')
  })
  item(['West wing','Westflügel'],['The great brick house of the convent from the early 14th century, with the two-storey cloister behind it. Hatches in the middle of the stepped gable took corn up to the lofts. Tall blind arches with dark and pale bricks by turns frame them.','Der große Backsteinbau des Konvents aus dem frühen 14. Jahrhundert, dahinter der zweigeschossige Kreuzgang. Durch die Luken in der Mitte des Staffelgiebels kam das Korn auf die Speicherböden. Hohe Blendbögen mit abwechselnd dunklen und hellen Ziegeln rahmen sie.'],()=>{
    const c=ring([[-15,9.8],[-19,-29],[-35.4,-27.2],[-31.3,10.8]]),[e,n,w,s0]=sides(c),s=s0.part(0,s0.long,.12),over=q=>q<s.long/2?8+(q/s.long*2)*11:8.5+(2-q/s.long*2)*10.5
    house([A(-15.05,9.3),c[1],c[2],A(-31.35,10.3)],{e:[8.5,8],r:19,kind:BRICK,verge:-.5,plate:BLACK,skip:[3],roof:{ink:'#cb6f38'},ops:[
      f=>[...bays(2.5,36,11).flatMap(q=>light(f,q,5,.9,1.5,{kind:'segment',ink:WHITE,rim:.14,rows:2})),...bays(2.5,36,8).flatMap(q=>light(f,q,1.2,1.7,2.5,{n:2,ink:'#96644f',rim:.25}))],
      f=>[...small(f,[3.4,7.6,12.4],9.4,.7,1.2),...small(f,[6,10.6],12.4,.6,1.1),...small(f,8.2,15.4,.6,1.1),...small(f,[2.6,6,10.4,13.8],5.2,.75,1.4)],
      f=>{
        const up=bays(1,f.long-.8,13),gate=11.3;loose(BLACK,PLAIN,()=>{arch(f,gate,.2,1.5,1.35,.42,.1,12)})
        return [...up.flatMap((q,i)=>{teeth(f,q,4.05,1.35,3.15,'pointed',.14);return [...white(f,q,4.2,1.15,2.15,{bars:[2,3],frame:.13}),...i<12&&q+1.4<f.long-1?[[f.at(q+1.4),6.35,'pointed',.42,1.1,.4,'dark']]:[]]}),
          ...door(f,gate,-.1,2.5,3.2,'pointed',{back:'dark',ink:RED,rim:.45,deep:1.6}),...[3.2,8.2,15,17.4,26.4,29,34.2].flatMap((q,i)=>{teeth(f,q,.6,1.15,2.4,'pointed',.16);return [[f.at(q),1,'segment',.62,1.15,.35,i%2?'dark':'pane']]}),...blind(f,21.4,0,2.5,3.5,{deep:.42})]
      }]})
    // The doors stand open.
    loose('#5a2f26',WOOD,()=>{for(const q of [-1,1]){const g=11.3+q*1.3;k.solid([w.at(g,.1),w.at(g+.07*q,.1),w.at(g+q*.45,1.3),w.at(g+q*.38,1.3)].slice()[q>0?'slice':'reverse'](),.05,2.5,{under:false})}})
    // Gable to the south.
    const g=8.25;for(const [q,y] of [[-2.4,11.9],[-2.4,9.3],[2.4,11.9],[2.4,9.3],[-4.4,9.4],[4.4,9.4]])for(const o of [-.3,.3])hole(s,g+q+o,y,.46,y>11?1.75:1.4);for(const [y,h] of [[14.3,2.1],[11.2,2.2],[9,1.7]])hole(s,g,y,1.1,h,'segment')
    loose(BLACK,PLAIN,()=>{for(const [q,o,l] of [[0,.95,[16.9,13.85,10.95]],[-2.4,.68,[13.9,11.1]],[2.4,.68,[13.9,11.1]],[-4.4,.68,[11.1]],[4.4,.68,[11.1]]])for(const y of l)block(s,g+q-o,g+q+o,y,y+.12,-.13,-.26)})
    const cols=[[0,1.35,9.7]];for(let i=0;i<6;i++)cols.push([1.35+i*.98,1.35+(i+1)*.98,11.5+i*1.6]);cols.push([7.23,9.27,21.4]);for(let i=5;i>=0;i--)cols.push([9.27+(5-i)*.98,9.27+(6-i)*.98,11.5+i*1.6]);cols.push([15.15,s.long,9.9])
    stepped(s,low(s),cols,over,[...blind(s,g,8.85,1.65,11.4),...[-2.4,2.4].flatMap(q=>blind(s,g+q,8.85,1.4,8.8)),...[-4.4,4.4].flatMap(q=>blind(s,g+q,8.85,1.4,5.7)),...[-6.25,6.3].flatMap(q=>blind(s,g+q,8.9,1.1,2.4)),
      ...small(s,[g-4.9,g-2.4,g+3.9,g+6.2],6.3,.8,1.6),...small(s,g+.1,5.6,1.15,1.9,{kind:'segment'}),...small(s,[g-4.7,g+4.9],3.7,.8,1.6),...small(s,g+.2,3.7,.65,1.3),...blind(s,g-4.7,.4,.95,1.5,{kind:'round'}),...blind(s,g+.2,.5,.7,1.2,{kind:'round'})])
    ledge(s,8.5,0,s.long,{h:.16,out:.12,ink:MOSS})
    {const [x,z]=A(-31,11.6),turn=-19+22.5;needle(x,z,[[1.62,low(s)],[1.6,9.6]],{turn,ink:RED,kind:BRICK});needle(x,z,[[1.75,6.1],[1.75,6.3]],{turn,ink:CORD,kind:PLAIN});needle(x,z,[[1.7,9.45],[1.8,9.7]],{turn,ink:CORD,kind:PLAIN});needle(x,z,[[2,9.6],[.07,13]],{turn,ink:TILE,kind:TILES,ribs:'#a9583a'});tip(x,13,z,.45,'#55504a');loose('#241f1e',DARK,()=>{for(const [b,y] of [[0,2.6],[0,5.2],[45,8.6],[0,8.6],[-45,8.6]]){const t=(b-19)/57.29578,n=[-Math.sin(t),Math.cos(t)];sheet(F([x+n[0]*1.5-n[1],z+n[1]*1.5+n[0]],[x+n[0]*1.5+n[1],z+n[1]*1.5-n[0]]),1,y,'rect',.26,.7,.03)}})}
    // North gable with its metal edge and the nest of the storks.
    a.cope(n,[-.1,8.5],[n.long/2,19],[n.long+.1,8],{ink:'#8d959a',w:.7,h:.22});{const [x,z]=n.at(n.long/2,-.3);brick(RED,()=>k.solid([[x-.45,z+.45],[x+.45,z+.45],[x+.45,z-.45],[x-.45,z-.45]],18,20.3));loose('#7a6547',LEAVES,()=>{k.cone(x,z,.5,.95,20.3,20.8,11);k.cone(x,z,.95,.6,20.8,21,11)})}
    // Lean-to at the court, down-pipes, climbers on the garden side.
    {const f=F(A(-14.2,-.5),A(-15.7,-13.5));wall(f,undefined,3.1,bays(.5,f.long-.5,4).flatMap(q=>white(f,q,1,.9,1.3)),{kind:BRICK,ink:PALE});pent([A(-15.8,0),A(-17.3,-14)],6.2,[A(-13.8,0),A(-15.3,-14)],2.9)}
    loose('#4a4744',IRON,()=>{for(const q of [18.6,33])block(w,q-.05,q+.05,0,7.8,.14,.03)})
    k.using({ink:'#4f6b33',kind:LEAVES,loose:true},()=>{for(const [q0,q1,y] of [[23,25.2,6.6],[27.6,28.2,5],[30.2,33.6,7.2],[35,37.6,7]])for(let i=0;i<(q1-q0)*y*3.2;i++)leaves(k,w,q0+k.roll()*(q1-q0),k.roll()**.8*y,i)})
    loose('#5d4a3a',WOOD,()=>{const f=w,b=19.2;for(let i=0;i<4;i++)block(f,b-.6+i*.4,b-.55+i*.4,.3,4,.12,.06);for(let i=0;i<9;i++)block(f,b-.65,b+.7,.6+i*.4,.65+i*.4,.14,.08)})
  })
  item(['Middle wing','Mittelflügel'],['After the Reformation the duke had parts of the abbey pulled down. The houses of oak and brick between the courts belong to the rebuilding that followed. Protestant women of the convent have lived here since then.','Nach der Reformation ließ der Herzog Teile des Klosters abbrechen. Die Fachwerkhäuser zwischen den Höfen gehören zum Wiederaufbau danach. Seither leben hier evangelische Konventualinnen.'],()=>{
    oak(tall(-3.8,7.5,-24,-4.5),{e:5.5,r:11.5,mid:.46,base:.7,floors:[3.1],rows:[[1.2,1.25],[3.75,1.2]],ends:['open','gable'],gable:[[6.4,3],[8.9,1]],own:[,null,,[[2.2,5.6,9],[2.2,4.6,7,9.4]]]});stack(1.2,-14,8.5,12.6)
    oak(tall(1,6.5,-4.5,4.9),{e:5.2,r:8.9,base:3,floors:[],rows:[[3.6,1]],ends:['open','open'],own:[,null,,null],every:2.4,extra:[f=>door(f,6.5,.1,1.2,2.2,'round',{ink:PALE}),,f=>[...door(f,3,.1,1.3,2.3,'round',{ink:PALE,back:'dark'}),...small(f,6.5,1,.7,1.1)]]})
    house(box(6,10.3,-11.6,-5.4),{e:4.4,r:8,kind:BRICK,ink:PALE,ends:['gable','open'],verge:.2,ops:[,f=>[...small(f,3.1,5.2,.6,.9),...white(f,[1.9,4.3],1.2)],,]})
  })
  item(['North wing','Nordflügel'],['The long wing closes both courts to the north. Its ground floor is of brick, the upper floor of oak with fields of brick. Towards the street it goes on in a lower house with dormers.','Der lange Flügel schließt beide Höfe nach Norden ab. Das Erdgeschoss ist aus Backstein, darüber steht Fachwerk mit Ziegelfeldern. Zur Straße hin setzt er sich in einem niedrigeren Haus mit Gauben fort.'],()=>{
    oak(ring([[-19,-23.2],[35.5,-22.4],[35.5,-34.2],[-19,-35.2]]),{e:6.5,r:13.5,base:3.2,floors:[],rows:[[1.1,1.35],[4,1.35]],own:[[bays(5,14.5,4).concat(bays(27.5,49.5,9)),bays(5,14.5,4).concat(bays(27.5,49.5,10))],null,,null],every:2.5,ends:['gable','hip'],gable:[[8,2]]})
    oak(box(35.4,53,-36.4,-27),{e:6,r:12,mid:.48,base:3,floors:[],rows:[[1,1.35],[3.7,1.35]],tile:'#c07149',ends:['gable','open'],own:[,,,null],gable:[[6.9,3],[9.3,1]],every:2.2})
    const f=F(A(35.4,-27),A(53,-27));for(const c of [3,6.6,10.4,14.6])dormer(f,c,7.6,y=>(y-6)/6*4.7,{w:1.5,h:.9,ink:WHITE,n:2,roof:{ink:'#c07149'}});for(const [q,v] of [[37,-32],[44.5,-31.6],[51.5,-31.6]])stack(q,v,10.5,13.8);for(const [q,v] of [[-9,-28],[11.5,-30.6],[28,-30.8]])stack(q,v,11.5,14.3)
  })
  item(['East wing','Ostflügel'],['It joins the old church and looks on the lawn with its cut labyrinth. The gable of oak beside the church can be seen from the pond.','Er schließt an die alte Kirche an und blickt auf den Rasen mit dem gemähten Labyrinth. Den Fachwerkgiebel neben der Kirche sieht man vom Teich aus.'],()=>{
    oak(tall(30.7,41.2,-24.6,8.5),{e:6.4,r:12.7,mid:.5,base:.6,floors:[3.3],rows:[[1.2,1.3],[3.9,1.3]],tile:'#b95f3d',ends:['gable','gable'],gable:[[7.4,3],[10,1]],own:[,,[bays(1,28,10).filter(q=>q<4||q>12),bays(1,28,10).filter(q=>q<4||q>12)],[[1.6,3.8],[1.6,3.8]]],plain:[],every:2.7})
    const f=F(A(28,-20.2),A(28,-12.8));brick(PALE,()=>k.solid(box(28,31,-20.2,-12.8),low(f),3,{under:false}));loose(PALE,BRICK,()=>{for(const [q,s] of [[-20.2,1],[-12.8,0]]){const t=[P(A(28,q),2.9),P(A(30.7,q),2.9),P(A(30.7,q),5.4)];k.polygon(s?t.reverse():t)}});pent([A(30.9,-20.5),A(30.9,-12.5)],5.6,[A(27.6,-20.5),A(27.6,-12.5)],2.9,{ink:'#b95f3d'});for(const q of [-21,-3,6])stack(36,q,11,13.7)
    brick('#8d7567',()=>k.solid(box(23,28,1.5,4.6),-.6,2.6,{under:false}));loose('#6f757a',PLAIN,()=>k.solid(box(22.8,28.2,1.3,4.7),2.6,2.8,{under:false}))
  })
  item(['House at the north-west corner','Haus an der Nordwestecke'],['Dwelling of the convent beside the great brick wing, of dark oak with white windows.','Wohnhaus des Konvents neben dem großen Backsteinflügel, aus dunklem Fachwerk mit weißen Fenstern.'],()=>{
    oak(tall(-28.6,-17,-46.6,-31),{e:6.8,r:11,mid:.52,base:.5,floors:[3.5],rows:[[1.2,1.6],[4.3,1.6]],ends:['hip','gable'],own:[,,,null],every:2.6,w:1});stack(-22.6,-36.5,9.5,12.6);stack(-24,-41.5,9,12.2)
  })
  item(['Garden houses and passage','Gartenhäuser und Gang'],['A narrow covered passage leads from the abbey to the houses in the garden, so that the ladies could walk there dry.','Ein schmaler überdachter Gang führt vom Kloster zu den Häusern im Garten, sodass die Damen trocken dorthin kamen.'],()=>{
    oak(tall(-1.9,4.6,-66,-34.5),{e:3.9,r:6.8,mid:.52,base:.4,floors:[],rows:[[1.7,.9]],ends:['open','open'],own:[,null,,null],every:2.1,w:.7})
    oak(box(-10,2.8,-70.3,-65.3),{e:4.4,r:8.3,base:.4,floors:[],rows:[[1.4,1.2]],ends:['gable','open'],own:[,[[2.5]],,null],gable:[[5.2,1]],tile:OLDTILE})
    pent([A(-1.9,-65.6),A(-1.9,-60)],5.9,[A(-7.2,-65.6),A(-7.2,-60)],3.2);{const f=F(A(-6.9,-65.5),A(-6.9,-60)),g=F(A(-6.9,-60),A(-1.9,-60));wall(f,undefined,3.3,white(f,[1.5,3.8],1.2),{ink:PALE,kind:BRICK});truss(f,.4,[[0,3.3],[f.long,3.3]],[.4],{ink:OAK,free:[[1,2,1.1,2.6],[3.3,4.3,1.1,2.6]]});wall(g,0,0,door(g,2.6,0,1,2.1,'rect'),{ink:PALE,kind:BRICK,ring:[[0,low(g)],[5,low(g)],[5,5.9],[0,3.3]]})}
    oak(box(-24,-10,-75,-64.4),{e:6.8,r:11,base:.5,floors:[3.6],rows:[[1.2,1.6],[4.4,1.6]],ends:['hip','hip'],every:2.3,w:1.05,tile:'#b9643f'})
    oak(tall(-8.3,2.4,-86.6,-71.2),{e:6.6,r:11,base:.4,floors:[3.5],rows:[[1.2,1.4],[4.3,1.4]],ends:[8.8,8.8],gable:[[7.3,2]],every:2.4,tile:OLDTILE});stack(-3,-80,9.8,12.4)
    oak(tall(12.3,20.8,-84.4,-73.6),{e:3.9,r:8,base:.3,floors:[],rows:[[1.2,1.25]],ends:[6.3,'gable'],gable:[[4.7,3]],every:2.6,ink:WHITE,kind:PLASTER,wood:'#2f2a27',tile:OLDTILE});stack(16.6,-79,6.8,9)
  })
  item(['Bell tower','Glockenturm'],['The bells of Wienhausen hang in a tower of their own beside the street. Its frame of oak goes back to the 14th century and was repaired in the 18th; its boards spread towards the foot in three tiers.','Die Glocken von Wienhausen hängen in einem eigenen Turm an der Straße. Sein Eichengerüst geht auf das 14. Jahrhundert zurück und wurde im 18. ausgebessert; die Bretterverkleidung wird in drei Stufen nach unten breiter.'],()=>{
    const c=[[80.4,-18.6],[86.5,-23],[81.5,-29],[76.3,-24.6]],o=[81.2,-23.8],at=t=>c.map(([x,z])=>[o[0]+(x-o[0])*t,o[1]+(z-o[1])*t]),tiers=[[-.4,4.3,1.06,.99],[4.2,8.4,1.02,.95],[8.3,12.3,.98,.91]]
    for(const [y0,y1,t0,t1] of tiers){const [b,t]=[at(t0),at(t1)];u({ink:BOARD,kind:WOOD},()=>b.forEach((q,i)=>{const j=(i+1)%4;k.quad(P(q,y0),P(b[j],y0),P(t[j],y1),P(t[i],y1))}));loose('#463b35',WOOD,()=>b.forEach((q,i)=>{const j=(i+1)%4,f=F(q,b[j]),g=F(t[i],t[j]);for(let v=.18;v<f.long;v+=.36){const d=v/f.long;k.beam(pt(f,v,.02,y0),pt(g,d*g.long,.02,y1),.05,.05)}}));loose('#3b322d',PLAIN,()=>k.solid(at(t0+.012),y0-.02,y0+.08,{under:false}))}
    const q=at(.91),f=sides(q),L=f[0].long,top=16.2,e=12.2;for(const i of [0,2]){u({ink:PALE,kind:BRICK},()=>front(k,f[i],[[0,e],[L,e],[L/2,top]]));truss(f[i],e,[[0,e],[L/2,top],[L,e]],[e,e+1.5],{step:1.05,ink:OAK})}
    const n=f[0].n,g=t=>[q[0][0]+(q[1][0]-q[0][0])*.5+n[0]*t,q[0][1]+(q[1][1]-q[0][1])*.5+n[1]*t],D=f[1].long,r0=P(g(.35),top+.1),r1=P(g(-D-.35),top+.1),ed=(i,s,t)=>{const [x,z]=f[i].at(s,.4);return [x,e-.45,z]}
    slab([ed(1,-.35),ed(1,D+.35),r1,r0]);slab([ed(3,-.35),ed(3,D+.35),r0,r1]);ridge(r0,r1)
    loose('#2f2925',DARK,()=>{for(const i of [0,1,2,3]){const h=F(at(.985)[i],at(.985)[(i+1)%4]);for(const s of i%2?[2.2,5.2]:[2.6,4.6])sheet(h,s,10.3,'rect',.9,1,.0+.02)}});loose('#6d5f55',WOOD,()=>{for(const i of [0,1,2,3]){const h=F(at(.985)[i],at(.985)[(i+1)%4]);for(const s of i%2?[2.2,5.2]:[2.6,4.6])for(let j=0;j<5;j++)block(h,s-.48,s+.48,10.3+j*.2,10.36+j*.2,.12,0,.18)}})
    // The small bell under its copper hood.
    const [x,z]=g(-D*.45),w=.75;loose(OAK,WOOD,()=>{for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])k.beam([x+a*w*.8,top-.6,z+b*w*.8],[x+a*w*.8,top+1.5,z+b*w*.8],.13)});loose('#8b7443',PLAIN,()=>k.cone(x,z,.42,.16,top+.6,top+1.2,10));loose('#6fa08a',PLAIN,()=>{const h=[[x-w*1.3,z+w*1.3],[x+w*1.3,z+w*1.3],[x+w*1.3,z-w*1.3],[x-w*1.3,z-w*1.3]];h.forEach((p0,i)=>{const p1=h[(i+1)%4];k.polygon([P(p0,top+1.45),P(p1,top+1.45),[x,top+2.2,z]])})});for(const t of [.1,-D-.1]){const [a,b]=g(t);loose('#6fa08a',PLAIN,()=>k.cone(a,b,.09,.02,top+.1,top+1.7,6))}
  })
  item(['House by the pond','Haus am Teich'],['A house of black timber and white fields between the street and the mill pond, with a wooden porch towards the water.','Ein Haus aus dunklem Fachwerk mit weißen Feldern zwischen Straße und Mühlenteich, mit einer hölzernen Laube zum Wasser.'],()=>{
    const c=[[69.7,13],[78.4,7.2],[71.4,-2.3],[63.3,4.4]],h=oak(c,{e:6.7,r:11.3,ends:['hip','gable'],base:-.2,floors:[3],rows:[[.7,1.5],[3.8,1.4]],gable:[[7.3,2]],ink:WHITE,kind:PLASTER,wood:'#2f2a27',tile:'#cb6f45',every:2.2}),f=h.f[0]
    loose('#5c2e28',WOOD,()=>{block(f,3.6,8.2,2.9,3.1,1.5,0);for(const q of [3.7,5.2,6.6,8.1])block(f,q-.09,q+.09,-.6,2.9,1.5,1.32);block(f,3.6,8.2,3.9,4.02,1.5,1.36);for(let q=3.7;q<8.2;q+=.25)block(f,q,q+.1,3.1,3.9,1.47,1.38)});dormer(f,2.8,7.4,y=>(y-6.2)/5.2*6.6,{w:1.3,h:1,ink:WHITE,kind:'gabled'});chimney(70.6,3.8,9.5,12.9,{w:.8,l:.8,ink:'#8d5541',turn:-34})
  })
  /* Neighbours at the street */
  oak([[7.5,53.5],[23.7,42],[17.2,33],[1.1,44.5]],{e:4.9,r:9.4,base:.2,floors:[2.7],rows:[[.9,1.4]],ends:[7.2,7.2],gable:[[5.3,3]],wood:'#3a302a',tile:'#a85b3c',every:2.5,ink:BOARD,kind:WOOD,plain:[1,3]})
  for(const h of [F([7.5,53.5],[23.7,42]),F([17.2,33],[1.1,44.5])])for(const c of [6,13])dormer(h,c,6.1,y=>(y-4.9)/4.5*5.5,{w:4.2,h:1.15,ink:'#c8a35e',n:5,roof:{ink:'#b8683f'}})
  house([[28.9,40.1],[35.1,47.3],[40.2,43],[33.9,35.8]],{e:2.6,r:4.9,kind:BRICK,ink:PALE,ops:[f=>bays(.5,f.long-.5,4).flatMap(q=>[[f.at(q),.1,'rect',1.4,2,.6,'dark']])]})
  {const h=house([[58.1,-1.3],[74.3,-12.9],[67.8,-21.9],[51.7,-10.3]],{e:3.6,r:9.1,kind:BRICK,ink:PALE,verge:.2,ops:[f=>white(f,bays(1,f.long-1,6),1.1,1,1.4),f=>[...white(f,[2.4,8.6],1.2,1,1.5),...white(f,[4,7],4.6,.95,1.4),...door(f,5.5,.1,1.1,2.3,'segment')],f=>white(f,bays(1,f.long-1,6),1.1,1,1.4),f=>white(f,[4,7],4.4,.9,1.3)]});k.using({ink:'#54753a',kind:LEAVES,loose:true},()=>{for(let i=0;i<260;i++)leaves(k,h.f[0],1+k.roll()*14,k.roll()*3.4,i)});chimney(66.5,-14,7.6,10.2,{w:.7,l:.7,ink:'#8d5541',turn:-36})
    loose('#79828a',GLASS,()=>{for(const q of [3,6,9,12]){const g=(d,e)=>pt(h.f[0],q+d,-2.4-e*1.1,3.6+(2.4+e*1.1)*.99+.3);k.quad(g(-.4,0),g(.4,0),g(.4,1),g(-.4,1))}})}

  /* Walls, gate and fences along the street */
  const line=list=>list.map(q=>A(...q)),along=(list,step,draw)=>{for(let i=1;i<list.length;i++){const f=F(list[i-1],list[i]),n=Math.max(1,Math.round(f.long/step));for(let j=0;j<n;j++)draw(f,(j+.5)*f.long/n,f.long/n)}}
  const low1=line([[8,24],[7.6,26],[6.2,28],[4,29],[-4,30.9],[-12,33.2],[-20,35.8],[-27.6,38.6]]);along(low1,2.4,(f,c,l)=>{const y=ground(...f.at(c));brick('#a0573f',()=>block(f,c-l/2,c+l/2,y-.6,y+.95,.2,-.2));brick('#a0573f',()=>block(F(f.at(f.long),f.at(0)),f.long-c-l/2,f.long-c+l/2,y-.6,y+.95,.2,-.2));loose('#75695e',PLAIN,()=>block(f,c-l/2,c+l/2,y+.95,y+1.1,.28,-.28))})
  const gate=line([[-27.8,38.8],[-33,40.6]]);for(const q of gate){const [x,z]=q,y=ground(x,z),r=t=>[[x-t,z+t],[x+t,z+t],[x+t,z-t],[x-t,z-t]];brick('#b0593c',()=>k.solid(r(.55),y-.5,y+2.1));loose('#75695e',PLAIN,()=>k.solid(r(.72),y+2.1,y+2.35))}
  loose('#2b2a29',IRON,()=>{const [q,r]=gate.map(g=>[...g]),out=[-(r[1]-q[1]),r[0]-q[0]];for(const [s,d] of [[q,1],[r,-1]]){const e=[s[0]-out[0]*.42+(r[0]-q[0])*.08*d,s[1]-out[1]*.42+(r[1]-q[1])*.08*d],f=F(s,e),y=ground(...s);for(const h of [.25,1.5])k.beam([f.at(.5)[0],y+h,f.at(.5)[1]],[f.at(f.long)[0],y+h,f.at(f.long)[1]],.05);for(let c=.5;c<f.long;c+=.17){const [x,z]=f.at(c);k.beam([x,y+.1,z],[x,y+1.85,z],.03)}}})
  loose('#7d6b57',WOOD,()=>{for(const l of [[[16,35],[30,30.5],[44,27],[57,22.8]],[[41,-14],[46,3],[54,0.5]],[[11,-51],[24,-49],[38,-46.5],[52,-45]]])along(line(l),.24,(f,c,s)=>{const y=ground(...f.at(c));block(f,c-.05,c+.05,y,y+1,.02,-.02);block(f,c-s/2,c+s/2,y+.7,y+.78,-.02,-.06)})})
  loose('#34383a',IRON,()=>{for(const [q,v] of [[13,30.5],[34,26],[-14,38.5]]){const [x,z]=A(q,v),y=ground(x,z);k.cone(x,z,.16,.07,y,y+.9,8);k.cone(x,z,.06,.05,y+.9,y+3.2,8);k.beam([x-.55,y+3.1,z],[x+.55,y+3.1,z],.06);for(const s of [-.55,.55]){k.cone(x+s,z,.1,.2,y+3.15,y+3.6,6);k.cone(x+s,z,.24,.04,y+3.6,y+3.85,6)}}})
  /* Gardens: labyrinth, shrubs, benches */
  loose('#c9b98a',PLAIN,()=>{const c=[18.9,-9],hx=9.4,hv=9.2,y=ground(...A(...c))+.05,s=(a,b,d,e)=>{const [p0,p1]=[A(c[0]+a,c[1]+b),A(c[0]+d,c[1]+e)];k.beam([p0[0],y,p0[1]],[p1[0],y,p1[1]],.24,.06)};for(let i=0;i<7;i++){const a=hx-i*1.12,b=hv-i*1.12,g=i%2?1:-1;s(-a,-b,a,-b);s(a,-b,a,b);s(-a,b,-a,-b);s(-a,b,g*a*.3-.6,b);s(g*a*.3+.6,b,a,b);if(i<6){const q=i%2?-1:1;s(q*a*.55,-b,q*a*.55,-b+1.12)}}})
  const {tree}=p,shrub=(q,v,h,ink='#6b8a43',kind='bush')=>{const [x,z]=A(q,v);tree(x,z,{h,kind,ink,y:ground(x,z)-.1})}
  for(const [q,v,h,ink] of [[-8,-10,4.2],[-14.5,-19,2],[-9,-21.6,2.2,'#a7b487'],[-5.2,-21.4,1.8],[2.5,-2,1.5],[-5,-3,1.6,'#a7b487'],[9.5,-20.6,1.6],[16,-20.8,1.5,'#c98f9a'],[22,-20.8,1.8,'#a7b487'],[27.5,-21,1.6],[-27,14,1.6],[-24,13.4,1.4,'#8ca25c'],[-20,12.6,1.7],[-17,12,1.8],[-12.5,22,1.7,'#a7b487'],[-9.6,22.2,1.6],[-4.6,22.3,1.9,'#a7b487'],[1.8,22.4,1.8],[6.4,23,1.6],[14,24.4,1.7],[16.6,24.6,1.4],[25,24.2,1.6],[28.5,24.2,1.4]])shrub(q,v,h,ink)
  k.using({ink:'#7f9a55',kind:LEAVES,loose:true},()=>along(line([[5.4,27.2],[-4,29.6],[-12,31.9],[-20,34.4]]),1.1,(f,c)=>{const [x,z]=f.at(c),y=ground(x,z);k.cone(x,z,.7,.55,y,y+.75,7);k.cone(x,z,.55,.1,y+.75,y+1.15,7)}))
  for(const [q,v,h,ink,kind] of [[-46,8.5,19,'#5d7a3c','round'],[43,2,14,'#3c5733','cypress'],[52,-15,13,'#4c6a35','round'],[-53,-31,6,'#6b3b3c','round'],[-56,-23,11,'#56723a','round'],[14,-41,11,'#4c6b34','round'],[9.5,-40,8,'#597a3c','round'],[-9,-46,4,'#6f8b45','bush'],[-7,-52,4,'#8aa15e','bush'],[-13,-41,3,'#a7b487','bush'],[32,48,9,'#7a9250','round'],[26,38,5,'#8ca25c','round'],[44,33,8,'#6b8a43','round']])shrub(q,v,h,ink,kind)
  loose('#6a5441',WOOD,()=>{for(const [q,v] of [[-40.5,-4],[-40.2,-10],[-39.6,4]]){const y=ground(...A(q,v)),f=F(A(q,v-1),A(q,v+1));for(const s of [.2,1.8])block(f,s-.06,s+.06,y,y+.45,.5,0);block(f,0,2,y+.42,y+.5,.55,0);block(f,0,2,y+.6,y+.95,.06,0)}})
  loose('#4f6b35',LEAVES,()=>{for(const [q,v] of [[-37.1,-13.7],[-37.5,-18]]){const [x,z]=A(q,v),y=ground(x,z);k.cone(x,z,.5,.55,y,y+.6,9);k.cone(x,z,.55,.3,y+.6,y+.85,9);k.cone(x,z,.25,.42,y+1.5,y+1.8,8);k.cone(x,z,.42,.1,y+1.8,y+2.2,8);k.cone(x,z,.05,.05,y+.8,y+1.6,5)}})
  const coats=['#8c3b33','#35507a','#d8d2c4','#4c6b4a','#b98a3c'];[[-33,30],[-35.4,12],[-36.8,1],[-39,-14],[-30,36],[4,31],[20,27.5],[22,28],[42,22],[-22,24],[18.9,-9],[-10,-14],[-24.5,60],[60,-31]].forEach(([q,v],i)=>{const [x,z]=A(q,v);p.person(x,z,k.roll()*360,{coat:coats[i%5]})})
}

export const castle=inValley(town,{river:-3.3,above:(x,z,y)=>x>20&&z<60&&z>-20&&x<130?Math.min(y,-1.3):z>-150&&x>130?y:null,castles:[],ink:'#4d5a4c',street:'#a39a8b',ground:'#7f8a58',trees:260,
  roofs:[['#a9583d',TILES],['#b9643f',TILES],['#96523c',TILES],['#5d5b5c',SLATE],['#a5604a',TILES]],walls:['#b17a63','#e2ddd0','#a56f5a','#d9cfb8','#b98a72']},{
  ...surveyedParts()
})
function surveyedParts(){return {
  id:'wienhausen',office:'ni',survey:235,name:['Wienhausen Abbey','Kloster Wienhausen'],place:['Germany','Deutschland'],spot:[10.1853,52.5807],zero:42,
  look:{roof:['#a85a3e'],wall:[PALE,BRICK],trim:'#7d5a49',frame:WHITE,chimney:'#8d5541',eaves:.4,windows:{story:3,every:2.6,wide:.95,high:1.3},openings:(k,ground,data)=>{for(const b of data){const r=b.foot[0]||b.points.map(([x,,z])=>[x,z]);if(r.length>90||OWN.some(q=>r.filter(c=>within(q,...c)).length>=r.length*.5))b.skip=true}return []}},
  more,woods:[260,.12],park:90,
  home:[[-2,6,0],206,31,132],mini:{view:[[4,8,-14],222,30,200]},table:[4,-6,82,206],
  stages:[[2026,['Today','Heute'],['The abbey as it stands today: brick churches and convent of the Middle Ages, wings of oak and brick from the time after the Reformation, the bell tower and the houses along the street.','Das Kloster, wie es heute steht: Backsteinkirchen und Konventsbau des Mittelalters, Fachwerkflügel aus der Zeit nach der Reformation, der Glockenturm und die Häuser an der Straße.']]],
  sights:[
    [['Two stepped gables','Zwei Staffelgiebel'],[-17,11.5,11],173,4,43],[['South side of the churches','Südseite der Kirchen'],[8,8,16],131,8,46],[['Garden side and entrance','Gartenseite und Eingang'],[-33,4,0],292,7,24],[['The two courts','Die beiden Höfe'],[6,4,-20],250,32,60],
    [['Bell tower','Glockenturm'],[81,8,-23.8],158,9,38],[['Garden houses','Gartenhäuser'],[-24,4,-62],318,22,62],[['View over the mill pond','Blick über den Mühlenteich'],[30,7,4],115,4,72],[['Abbey from the air','Kloster aus der Luft'],[4,4,-16],225,38,185]
  ],
  story:[
    ['Agnes, a daughter-in-law of Henry the Lion, founded a convent of nuns about 1221, probably at nearby Nienhagen. By 1229 it stood in Wienhausen, where it received the archdeacon’s church. The bishop of Hildesheim confirmed it in 1233. The nuns lived by the customs of the Cistercians, but the order never formally took them in.','Agnes, eine Schwiegertochter Heinrichs des Löwen, gründete um 1221 ein Nonnenkloster, wahrscheinlich im nahen Nienhagen. 1229 stand es in Wienhausen, wo es die Kirche des Archidiakons erhielt. Der Bischof von Hildesheim bestätigte es 1233. Die Nonnen lebten nach den Gewohnheiten der Zisterzienser, doch der Orden nahm sie nie förmlich auf.'],
    ['The chapel of All Saints of about 1290 is the oldest part that has survived. The two-storey cloister followed in the early 14th century, and about 1330 the nuns’ choir was painted from floor to vault. Usually 30 to 50 nuns lived here. They stitched large tapestries and wrote a song book about 1500.','Die Allerheiligenkapelle von etwa 1290 ist der älteste erhaltene Teil. Im frühen 14. Jahrhundert folgte der zweigeschossige Kreuzgang, und um 1330 wurde der Nonnenchor vom Boden bis zum Gewölbe ausgemalt. Meist lebten hier 30 bis 50 Nonnen. Sie stickten große Bildteppiche und schrieben um 1500 ein Liederbuch.'],
    ['From 1527 the nuns resisted the Reformation of their duke for decades. In 1587 the first Protestant abbess took office. The abbey has been a convent of Protestant women since then, and its tapestries are shown every year.','Ab 1527 widersetzten sich die Nonnen jahrzehntelang der Reformation ihres Herzogs. 1587 trat die erste evangelische Äbtissin ihr Amt an. Seither ist das Kloster ein Konvent evangelischer Frauen, und seine Bildteppiche sind jedes Jahr zu sehen.']
  ],
  about:['Outlines and heights of roofs and walls come from the state’s surface model and aerial picture. The stepped gables, the south side of the churches and the garden side are drawn after photographs, window by window. The fronts towards the courts are known only from the air, so their windows, the north side of the churches and the exact height of the ridge turret are estimates. Shrubs, benches and the lines of the labyrinth are simplified. The painted choir and the other rooms are not shown.','Umrisse und Höhen von Dächern und Mauern stammen aus dem Oberflächenmodell und dem Luftbild des Landes. Staffelgiebel, Südseite der Kirchen und Gartenseite sind nach Fotografien gezeichnet, Fenster für Fenster. Die Hofseiten sind nur aus der Luft bekannt; ihre Fenster, die Nordseite der Kirchen und die genaue Höhe des Dachreiters sind geschätzt. Sträucher, Bänke und die Linien des Labyrinths sind vereinfacht. Der gemalte Chor und die anderen Räume werden nicht gezeigt.'],
  sources:[['Universität Göttingen, Institut für Historische Landesforschung: Wienhausen','https://www.landesgeschichte.uni-goettingen.de/kloester/website/Wienhausen-Zisterzienserinnen.html'],['Lüneburger Heide: Kloster Wienhausen','https://www.lueneburger-heide.de/stadt/sehenswuerdigkeit/6850/kloster-wienhausen.html']]
}}
