import {ARCADE,ASHLAR,FRIEZE,LATTICE,ORDER,TILES,WINDOWS,box,chariot,cornice,frame,back,side,gable,hip,lid,pediment,pool,put,rider,skirt,statue} from './cityModel.js'
import {aisles,beam,cella,front,nave,podium,post,prostyle,reliefs,roof,row,spot,stones as S,thin,towards,turned} from './romanForum.js'

// The forums of the emperors and the House of the Vestals. Places come from the surveyed remains, measures from Platner and
// Ashby where they have them (see docs/history-of-the-world.md); upper storeys, roofs and most statues follow what was usual.
// All forums lie along two directions, 140 and 230 degrees; a model turns its frame that way, a along the first, b along the second.
const rose=[.6,.4,.36],leaf='green'
const at=(f,a,b)=>{const [x,z]=spot(f,a,b);return {...f,x,z}}
const moved=(f,{x,z})=>({...f,x,z})
const flat=(f,a0,a1,b0,b1)=>({ring:[[a0,b0],[a1,b0],[a1,b1],[a0,b1]].map(([a,b])=>spot(f,a,b))})
// The four sides of a court, each as a frame whose second direction looks into it.
const sides=f=>({left:f,right:back(f),rear:back(side(f)),fore:side(f)})
// A wall from p to q that looks away from the point c.
function outward(m,p,q,c,y0,y1,ink,...pattern){
  const dx=q[0]-p[0],dz=q[1]-p[1];if(-dz*(p[0]-c[0])+dx*(p[1]-c[1])<0)[p,q]=[q,p]
  m.quad([p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],y1,q[1]],[p[0],y1,p[1]],ink,...pattern)
}
// A round shield on the plane b of a frame.
function shield(m,g,a,b,y,r,ink=S.white){
  const list=thin(m),n=8,p=(i,k,d)=>put(g,a+r*k*Math.cos(i/n*Math.PI*2),b+d,y+r*k*Math.sin(i/n*Math.PI*2)),mid=put(g,a,b+.22,y)
  for(let i=0;i<n;i++){list.quad(p(i+1,1,0),p(i,1,0),p(i,.8,.14),p(i+1,.8,.14),ink);list.tri(p(i+1,.8,.1),p(i,.8,.1),mid,S.gilt)}
}
// A porch along a: its wall at b=wall, its columns `deep` before it.
// attic: a closed storey above the beam with figures and shields; without it a sloping roof.
function porch(m,g,a0,a1,wall,deep,y,{high=7,r=.42,gap=3.6,ink=S.white,cap=S.white,plain=false,inner=0,floor=.9,bear=1.5,back:rear=S.tufa,face=S.luna,attic=0,figure=S.white,tile='tile',up=1.8,order,facets=8,every=2}={}){
  const edge=wall+deep,line=edge-r*1.7,long=a1-a0,n=Math.max(1,Math.round((long-r*4)/gap)),foot=y+floor,eave=foot+high,top=eave+bear,place=i=>a0+r*2+(long-r*4)*i/n
  box(m,g,a0,a1,wall-1,edge,y-skirt,foot,S.white,S.travertine)
  for(let i=1;i<3;i++)box(m,g,a0,a1,edge,edge+(3-i)*.4,y-1,y+floor*i/3,S.white)
  box(m,g,a0,a1,wall-1,wall,y-skirt,top+(attic?attic+.7:up),rear,S.travertine,ASHLAR,2.4,.8,y);front(m,back(side(g)),wall+.04,-a1,-a0,foot,eave,face,ASHLAR,Math.round(long/2.4),Math.round(high/1.2))
  for(let i=0;i<=n;i++)post(m,g,place(i),line,r,foot,eave,{ink,cap,plain,n:facets,order})
  if(inner)for(let i=0;i<=n;i+=every)post(m,g,place(i),wall+deep*inner,r*.9,foot,eave,{ink:S.white,plain:true,n:6,order:'ionic'})
  m.quad(put(g,a0,edge,eave),put(g,a0,wall,eave),put(g,a1,wall,eave),put(g,a1,edge,eave),S.wood)
  beam(m,g,a0,a1,line-r*1.1,line+r*1.1,eave,bear)
  // Closed ends.
  for(const a of [a0+.3,a1-.3])box(m,g,a-.3,a+.3,wall,line,y,top+(attic||0),rear,null,ASHLAR,2.4,.8,y)
  if(!attic){m.quad(put(g,a0,edge+.35,top),put(g,a1,edge+.35,top),put(g,a1,wall,top+up),put(g,a0,wall,top+up),tile,TILES,long,Math.hypot(deep,up));return top+up}
  box(m,g,a0,a1,line-r,line+r*.5,top,top+attic,S.white,null,ASHLAR,3,1.6);cornice(m,g,a0,a1,line-r,line+r*.5,top+attic-.4,.35,.5,S.white)
  m.quad(put(g,a0,line,top+attic-.3),put(g,a1,line,top+attic-.3),put(g,a1,wall,top+attic+.7),put(g,a0,wall,top+attic+.7),tile,TILES,long,deep)
  const list=thin(m),turn=turned(g,0,1)
  for(let i=0;i<=n;i++){const [x,z]=spot(g,place(i),line+r*1.1);statue(list,x,z,top,attic-.45,figure,{turn,fine:false});if(i<n)shield(m,g,place(i+.5),line+r*.5,top+attic*.5,Math.min(gap*.3,attic*.3))}
  return top+attic
}
// Half a round hall behind a porch, bulging to s times the second direction. a, b: middle of its open side.
function exedra(m,f,a,b,s,r,y,h,{ink=S.brick,kind=ARCADE,bays=2,storeys=2,tile='tile',up=2.4}={}){
  const n=18,p=(i,q)=>spot(f,a+q*Math.cos(i/n*Math.PI),b+s*q*Math.sin(i/n*Math.PI)),c=spot(f,a,b),e=y+h,peak=[c[0],e+up,c[1]]
  for(let i=0;i<n;i++){
    outward(m,p(i,r),p(i+1,r),c,y-skirt,y+1,S.travertine);outward(m,p(i,r),p(i+1,r),c,y+1,e-.7,ink,kind,bays,storeys);outward(m,p(i,r+.4),p(i+1,r+.4),c,e-.7,e,S.white)
    const u=p(i,r+.5),v=p(i+1,r+.5),t=[[u[0],e,u[1]],[v[0],e,v[1]]],turn=(t[1][2]-t[0][2])*(peak[0]-t[0][0])-(t[1][0]-t[0][0])*(peak[2]-t[0][2])>0
    turn?m.tri(t[0],t[1],peak,tile,TILES,[i*3,0],[i*3+3,0],[i*3+1.5,r]):m.tri(t[1],t[0],peak,tile,TILES,[i*3+3,0],[i*3,0],[i*3+1.5,r])
  }
}
// Columns on three sides of a cella, the fourth against a wall, on a high base with a stair.
function peripteral(m,f,y,{foot,high,bear,rise,r,run,cols=8,flank=8,step,stair,ink=S.white,plain,porchRows=2,...top}){
  const {l,w}=f,a0=-l/2,a1=l/2-run,floor=y+foot,eave=floor+high,e=r*1.75,gap=(w-2*e)/(cols-1),along=step||(a1-a0-2*e)/flank
  podium(m,f,a0,a1,w,y,foot,{run,stair:stair||w*.72})
  for(let i=0;i<cols;i++)for(let j=0;j<=flank;j++)if(i===0||i===cols-1||j===0||j<porchRows&&(i===2||i===cols-3))post(m,f,a1-e-along*j,-w/2+e+gap*i,r,floor,eave,{ink,plain,n:12})
  cella(m,f,a0,a1-e-along*(porchRows+.1),w/2-e-gap*1.3,floor,eave)
  m.quad(put(f,a0,-w/2+1,eave),put(f,a1-1,-w/2+1,eave),put(f,a1-1,w/2-1,eave),put(f,a0,w/2-1,eave),S.luna)
  const s=e-r*.9,up=beam(m,f,a0,a1-s,-w/2+s,w/2-s,eave,bear)
  roof(m,f,a0,a1-s+.6,-w/2+s-.6,w/2-s+.6,up,rise,{tile:S.luna,...top})
}
// A row of beds or trees along a.
const beds=(m,f,a0,a1,b,half,y,ink=leaf)=>box(thin(m),f,a0,a1,b-half,b+half,y,y+.55,ink)

export const foraModels={
  // A long square with two rows of columns on its sides, the temple at its end.
  caesarForum(m,parts,h,y){
    const f=towards(frame(parts[0].ring),140),{l,w}=f,q=sides(f),deep=13,o={high:6.8,r:.4,gap:3.6,bear:1.5,inner:.5}
    lid(m,parts[0].holes[0]?{ring:parts[0].holes[0]}:parts[0],y+.35,S.travertine,2.6)
    porch(m,q.left,-l/2,l/2,-w/2,deep,y,o);porch(m,q.right,-l/2,l/2,-w/2,deep,y,o);porch(m,q.fore,-w/2+deep,w/2-deep,-l/2,8,y,{...o,inner:0});porch(m,q.rear,-w/2+deep,w/2-deep,-l/2,9,y,o)
    // Caesar on his horse before the temple.
    rider(m,moved(back(side(f)),at(f,2,0)),y+.3,6.4)
    row(m,f,8,i=>[-22+(i>>1)*24,i%2?w/2-deep-3:deep+3-w/2],y+.3,2.6,[S.bronze,S.white],turned(f,1,0))
  },
  venus(m,parts,h,y){
    const f=towards(frame(parts[0].ring),140),pools=at(f,f.l/2+5,0)
    peripteral(m,f,y,{foot:4.6,high:12.4,bear:2.5,rise:h-19.5,r:.62,run:4.4,flank:8,crown:'statue'})
    // Fountains on both sides of the stair.
    for(const s of [-1,1]){box(m,pools,-2.4,2.4,s*8.4-2.4,s*8.4+2.4,y-1,y+1,S.white);pool(m,flat(pools,-2,2,s*8.4-2,s*8.4+2),y+1.05)}
  },
  // Marble porches with women as pillars above them, half-round halls behind, and a wall against fire at the end.
  augustusForum(m,parts,h,y){
    const f=towards(frame(parts[0].ring),230),{l,w}=f,q=sides(f),deep=13,o={high:9.5,r:.48,gap:3.7,bear:1.9,ink:S.yellow,attic:4.6,floor:1.1}
    lid(m,parts[0].holes[0]?{ring:parts[0].holes[0]}:parts[0],y+.35,S.white,3)
    porch(m,q.left,-l/2,l/2,-w/2,deep,y,o);porch(m,q.right,-l/2,l/2,-w/2,deep,y,o)
    for(const s of [-1,1])exedra(m,f,-l/2+20,s*w/2,s,20,y,17,{ink:S.tufa,kind:ASHLAR,bays:2,storeys:14})
    // The great wall of peperino with bands of travertine kept the fires of the Subura away.
    for(let i=0;i<4;i++){const s=h/4;box(m,f,-l/2-2.2,-l/2-.02,-w/2-4,w/2+4,i?y+s*i:y-skirt,y+s*(i+1)-.7,S.tufa,null,ASHLAR,2.2,.75,y);box(m,f,-l/2-2.35,-l/2+.1,-w/2-4.1,w/2+4.1,y+s*(i+1)-.7,y+s*(i+1),S.travertine)}
    box(m,f,l/2-1.2,l/2,-w/2+deep,w/2-deep,y-skirt,y+14,S.tufa,S.travertine,ASHLAR,2.4,.8,y);for(const b of [-18,0,18])front(m,f,l/2-1.26,b-2.4,b+2.4,y,y+6.5,S.door)
    front(m,back(f),-l/2+1.26,-w/2+deep,w/2-deep,y+.4,y+13,S.luna,ASHLAR,24,10)
    // The chariot that the senate gave him.
    const base=at(f,l*.14,0);box(m,base,-3.4,3.4,-2.6,2.6,y,y+3,S.white);cornice(m,base,-3.4,3.4,-2.6,2.6,y+2.7,.25,.35,S.white);chariot(m,moved(back(side(f)),base),y+3.05,4.4)
    row(m,f,8,i=>[-4+(i>>1)*13,(i%2?1:-1)*(w/2-deep-3)],y+.3,2.7,[S.bronze,S.white],turned(f,1,0))
  },
  mars(m,parts,h,y){
    // Eight columns in front and along the sides. The remains fix their places.
    const f=towards(frame(parts[0].ring),230)
    peripteral(m,f,y,{foot:3.55,high:15.3,bear:3.3,rise:h-22.2,r:.88,run:15,flank:9,step:3.8,stair:26,crown:'chariot'})
    const altar=at(f,f.l/2-6.5,0);box(m,altar,-2.2,2.2,-2.6,2.6,y,y+3.4,S.white);cornice(m,altar,-2.2,2.2,-2.6,2.6,y+3.1,.25,.35,S.white)
  },
  // Too narrow for porches: the columns stand close before the walls, each with its own piece of beam and attic.
  nervaForum(m,parts,h,y){
    const f=towards(frame(parts[0].ring),230),{l,w}=f,n=20,foot=y+.6,eave=foot+9,top=eave+1.7,high=top+4.2
    lid(m,{ring:parts[0].ring},y+.35,S.white,2.8)
    for(const g of [f,back(f)]){
      const face=back(side(g)),wall=-w/2+1.6;box(m,g,-l/2,l/2,-w/2,wall,y-skirt,high-.5,S.tufa,S.travertine,ASHLAR,2.4,.8,y)
      box(m,g,-l/2,l/2,wall,wall+.5,eave,top,S.white,S.white,FRIEZE,1,1.7);cornice(m,g,-l/2,l/2,-w/2+.3,wall,high-.6,.4,.6,S.white)
      for(let i=0;i<n;i++){
        const a=-l/2+3+(l-6)*i/(n-1);box(m,g,a-.75,a+.75,wall,wall+2.3,y,foot,S.white);post(m,g,a,wall+1.55,.47,foot,eave,{ink:S.phrygian,n:10})
        beam(m,g,a-.62,a+.62,wall,wall+2.1,eave,1.7);box(m,g,a-.6,a+.6,wall,wall+1.9,top,high-.5,S.white);cornice(m,g,a-.6,a+.6,wall,wall+1.9,high-.6,.25,.6,S.white)
        if(i<n-1){const b=a+(l-6)/(n-1)/2;reliefs(m,face,wall+.05,-b-1.5,-b+1.5,top+.5,high-1);reliefs(m,face,wall+.53,-b-2,-b+2,eave+.65,eave+1.25)}
      }
    }
    for(const s of [-1,1]){const a=s*(l/2-.8);box(m,f,a-.8,a+.8,-w/2,w/2,y-skirt,y+12,S.tufa,S.travertine,ASHLAR,2.4,.8,y);for(const b of [-12,12]){front(m,s>0?back(f):f,-l/2+1.65,b-2,b+2,y+.4,y+6,S.dark);front(m,s>0?f:back(f),l/2+.05,b-2,b+2,y,y+6,S.dark)}}
  },
  minerva(m,parts,h,y){
    const f=towards(frame(parts[0].ring),230)
    prostyle(m,f,y,{foot:4,high:10.5,bear:2,rise:h-16.5,r:.6,flank:3,run:5.5,ink:S.phrygian,crown:'statue'})
  },
  // A garden with long basins between flower beds, porches of rose granite, and the hall of the goddess in the rear one.
  peace(m,parts,h,y){
    const f=towards(frame(parts[0].ring),140),{l,w}=f,q=sides(f),deep=12,o={high:7.6,r:.46,gap:4,ink:S.pink,plain:true,bear:1.6,floor:1.2}
    lid(m,{ring:parts[0].ring},y+.35,S.earth)
    porch(m,q.left,-l/2,l/2,-w/2,deep,y,o);porch(m,q.right,-l/2,l/2,-w/2,deep,y,o)
    for(const s of [-1,1])porch(m,q.fore,s>0?17:-w/2+deep,s>0?w/2-deep:-17,-l/2,deep,y,o)
    // The front wall has columns against it but no porch.
    box(m,f,-l/2,-l/2+1.2,-w/2,w/2,y-skirt,y+11.5,S.tufa,S.travertine,ASHLAR,2.4,.8,y);front(m,f,-l/2+1.26,-w/2+deep,w/2-deep,y+.4,y+10,S.luna,ASHLAR,40,8)
    for(let i=0;i<=22;i++)post(m,q.rear,(i-11)*(w-2*deep-2)/22,-l/2+1.7,.42,y+.5,y+9,{ink:S.pink,plain:true,n:8});beam(m,f,-l/2,-l/2+2.3,-w/2+deep,w/2-deep,y+9,1.6);for(const b of [-26,0,26])front(m,f,-l/2+1.3,b-1.9,b+1.9,y+.4,y+6,S.door)
    for(const s of [-1,1])for(let k=0;k<3;k++)for(let i=0;i<4;i++){
      const b=s*(15+k*12),a0=-l/2+12+i*21,a1=a0+18
      box(m,f,a0,a1,b-1.3,b+1.3,y-1,y+1,S.brick,S.white);pool(m,flat(f,a0+.4,a1-.4,b-.85,b+.85),y+1.03)
      for(const e of [-1,1])beds(m,f,a0,a1,b+e*2.2,.6,y+.35,i%2?rose:leaf)
    }
    const altar=at(f,l/2-deep-13,0);box(m,altar,-3,3,-4,4,y,y+1,S.white);box(m,altar,-1.6,1.6,-2.6,2.6,y+1,y+3,S.white);cornice(m,altar,-1.6,1.6,-2.6,2.6,y+2.7,.2,.3,S.white)
    row(m,f,10,i=>[-l/2+18+(i>>1)*18,(i%2?1:-1)*8],y+.35,2.6,[S.bronze,S.white],turned(f,-1,0))
    // The hall with its six columns, and the rooms on both sides; the marble plan of the city hung in one of them.
    const hall=parts[1]?towards(frame(parts[1].ring),140):at(f,l/2+13,0),off=(hall.x-f.x)*f.ux+(hall.z-f.z)*f.uz,a0=off-hall.l/2,a1=off+hall.l/2,c=(hall.x-f.x)*-f.uz+(hall.z-f.z)*f.ux
    box(m,f,a0,a1,-17,17,y-skirt,y+17.5,S.stucco,null,LATTICE,6,8,y);cornice(m,f,a0,a1,-17,17,y+17,.5,.6,S.white);gable(m,f,a0,a1+.6,-17.6,17.6,y+17.6,h-17.6,'tile',S.stucco)
    for(const s of [-1,1]){const b0=s>0?17.8:c-hall.w/2,b1=s>0?c+hall.w/2:-17.8;box(m,f,a0,a1,b0,b1,y-skirt,y+13,S.brick,null,WINDOWS,5,6,y);hip(m,side(at(f,off,(b0+b1)/2)),-(b1-b0)/2-.5,(b1-b0)/2+.5,-hall.l/2-.5,hall.l/2+.5,y+13,3.6)}
    const porchFront=back(f),p0=-(l/2-deep-1.5);box(m,porchFront,-a0,p0+2,-16,16,y-1,y+1.2,S.white,S.travertine);for(let i=0;i<6;i++)for(const d of [0,5])post(m,porchFront,p0-d,(i-2.5)*5.6,.9,y+1.2,y+14.6,{ink:S.pink,plain:true,n:12})
    const up=beam(m,porchFront,-a0,p0+1.2,-15.6,15.6,y+14.6,2.6);roof(m,porchFront,-a0-4,p0+1.6,-16,16,up,h-17.8,{crown:'statue'})
  },
  // The largest one: porches with captive Dacians above them, half-round halls, and Trajan on his horse.
  trajanForum(m,parts,h,y){
    const f=towards(frame(parts[0].ring),140),{l,w}=f,q=sides(f),deep=14,o={high:8.6,r:.5,bear:1.9,ink:S.phrygian,attic:5,figure:S.phrygian,inner:.5,floor:1,gap:4.8,facets:7,every:4}
    lid(m,{ring:parts[0].ring},y+.35,S.white,3.4)
    porch(m,q.left,-l/2,l/2,-w/2,deep,y,o);porch(m,q.right,-l/2,l/2,-w/2,deep,y,o)
    for(const s of [-1,1])exedra(m,f,-18.5,s*w/2,s,22,y,15.5,{ink:S.brick,kind:ARCADE})
    // The hall at the southern end: a tall front of columns, higher in the middle.
    const end=l/2,hall=18,b0=-w/2+deep,b1=w/2-deep,g=back(f)
    box(m,f,end+4,end+hall,b0,b1,y-skirt,y+17,S.tufa,null,ASHLAR,2.4,.9,y);front(m,g,-end-3.95,b0,b1,y+1,y+14,S.luna,ASHLAR,36,11);box(m,f,end-.5,end+4,b0,b1,y-1,y+1,S.white,S.travertine)
    for(const b of [-26,0,26])front(m,g,-end-3.9,b-2.2,b+2.2,y+1,y+8,S.door)
    const n=15;for(let i=0;i<=n;i++)post(m,f,end+1,b0+1.2+(b1-b0-2.4)*i/n,.62,y+1,y+12.8,{ink:i%2?S.yellow:S.phrygian,n:8})
    beam(m,f,end-.2,end+4,b0,b1,y+12.8,2.2);box(m,f,end+.4,end+4.2,b0,b1,y+15,y+19,S.white,null,ASHLAR,3,1.6);cornice(m,f,end+.4,end+4.2,b0,b1,y+18.6,.4,.6,S.white)
    row(m,f,n+1,i=>[end+.1,b0+1.2+(b1-b0-2.4)*i/n],y+15,3.2,S.phrygian,turned(f,-1,0));for(let i=0;i<n;i++)shield(m,q.fore,b0+1.2+(b1-b0-2.4)*(i+.5)/n,-end-.4,y+16.8,1.1)
    gable(m,side(f),b0,b1,-end-hall-.4,-end-4,y+17,3.4,'tile',S.stucco)
    rider(m,moved(back(side(f)),at(f,14.5,-1)),y+.3,12)
    row(m,f,8,i=>[-46+(i>>1)*28,(i%2?1:-1)*(w/2-deep-3.4)],y+.3,2.8,[S.bronze,S.gilt,S.white],turned(f,1,0))
  },
  ulpia(m,parts,h,y){
    // The long side looks onto the square: three porches with chariots, captives before the attic, a roof of gilded bronze.
    const f=back(side(towards(frame(parts[0].ring),140))),{l,w}=f,floor=y+1,low=floor+10.5,top=low+2,attic=top+4.4,n=26,list=thin(m),gold=[.72,.56,.27]
    box(m,f,-l/2,l/2,-w/2,w/2+1,y-skirt,floor,S.white,S.travertine);for(let i=1;i<4;i++)box(m,f,-l/2,l/2,w/2+1,w/2+1+(4-i)*.6,y-1,y+i/4,S.yellow)
    box(m,f,-l/2,l/2,-w/2,w/2-5,floor,top,S.stucco,null,ASHLAR,2.6,1.2);const face=back(side(f));for(let i=-3;i<=3;i++)front(m,face,w/2-4.95,i*15-2,i*15+2,floor,floor+7.4,S.door,ASHLAR,2,5)
    for(let i=0;i<=n;i++)post(m,f,-l/2+1.4+(l-2.8)*i/n,w/2-1,.56,floor,low,{ink:S.yellow,n:10})
    beam(m,f,-l/2,l/2,w/2-5.2,w/2,low,2);box(m,f,-l/2+.3,l/2-.3,w/2-2.4,w/2-.7,top,attic,S.white,null,ASHLAR,3,1.6);cornice(m,f,-l/2+.3,l/2-.3,w/2-2.4,w/2-.7,attic-.4,.4,.6,S.white)
    for(let i=0;i<=n;i++){const a=-l/2+1.4+(l-2.8)*i/n,[x,z]=spot(f,a,w/2-.1);statue(list,x,z,top,3.6,S.phrygian,{turn:turned(f,0,1),fine:false})}
    for(const [a,half] of [[-36,7],[0,9],[36,7]]){
      box(m,f,a-half-1,a+half+1,w/2,w/2+5.4,y-1,floor,S.white,S.travertine);for(let i=0;i<4;i++)post(m,f,a-half+i*half*2/3,w/2+4.2,.6,floor,low,{ink:S.yellow,n:12})
      beam(m,f,a-half-.8,a+half+.8,w/2-1,w/2+5,low,2);box(m,f,a-half-.4,a+half+.4,w/2-1,w/2+4.4,top,attic,S.white,S.white);cornice(m,f,a-half-.4,a+half+.4,w/2-1,w/2+4.4,attic-.4,.45,.6,S.white);reliefs(m,face,w/2+4.45,-a-half+1,-a+half-1,top+.7,attic-1)
      chariot(list,at(f,a,w/2+1.2),attic+.2,half>8?5:3.8);for(const s of [-1,1]){const [x,z]=spot(f,a+s*(half-.6),w/2+3.4);statue(list,x,z,attic+.2,2.6,S.gilt,{turn:turned(f,0,1)})}
    }
    // Two storeys of aisles around the high hall in the middle, and a round end on both sides.
    box(m,f,-l/2+.5,l/2-.5,-w/2+.5,w/2-6,top,attic+2.6,S.stucco,null,LATTICE,4.6,3.6,top);cornice(m,f,-l/2+.5,l/2-.5,-w/2+.5,w/2-6,attic+2.2,.5,.6,S.white)
    const inner=at(f,0,-2.75),iw=w-6.5
    aisles(m,inner,l-.4,iw+.4,l/2-9,13.5,attic+2.8,attic+6.4);nave(m,inner,l/2-9,13.5,attic+5.6,y+h-5.4,5,gold)
    for(const s of [-1,1])exedra(m,side(f),0,-s*l/2,-s,22,y,15.5,{ink:S.stucco,kind:ORDER,bays:1,storeys:2,tile:gold,up:4})
  },
  // Two halls for Greek and Latin books, with the column between them.
  libraries(m,parts,h,y){
    const mid=parts.map(p=>frame(p.ring)),c={x:(mid[0].x+mid.at(-1).x)/2,z:(mid[0].z+mid.at(-1).z)/2}
    for(const g of mid){
      let f=towards(g,230);if((c.x-f.x)*f.ux+(c.z-f.z)*f.uz<0)f=back(f)
      const {l,w}=f,top=y+h-4;box(m,f,-l/2,l/2,-w/2,w/2,y-skirt,top,S.brick,null,LATTICE,6,(h-4)/2,y);cornice(m,f,-l/2,l/2,-w/2,w/2,top-.6,.5,.7,S.white);pediment(m,f,-l/2-.5,l/2+.5,-w/2-.5,w/2+.5,top+.1,3.9,'tile',S.white,S.stucco,.4)
      box(m,f,l/2,l/2+3.4,-w/2,w/2,y-1,y+.8,S.white,S.travertine);for(let i=0;i<7;i++)post(m,f,l/2+2.6,-w/2+.9+(w-1.8)*i/6,.42,y+.8,y+7.6,{ink:S.phrygian,n:8});beam(m,f,l/2,l/2+3.3,-w/2,w/2,y+7.6,1.3)
    }
  },
  divusTraianus(m,parts,h,y){
    const f=towards(frame(parts.at(-1).holes.length?parts.at(-1).ring:parts[0].ring),140)
    peripteral(m,f,y,{foot:5,high:17.5,bear:3.6,rise:h-26.1,r:.95,run:9,flank:9,ink:S.grey,plain:true,crown:'chariot'})
  },
  // Shops of brick in a half circle against the cut hill: doors below, a corridor with arched windows above, terraces behind.
  markets(m,parts,h,y){
    for(const part of parts.slice(1)){const f=frame(part.ring);box(m,f,-f.l/2+2,f.l/2-2,-f.w/2+2,f.w/2-2,y-skirt,y+h-3.4,S.brick,null,WINDOWS,4.4,4.2,y);hip(m,f,-f.l/2+1.6,f.l/2-1.6,-f.w/2+1.6,f.w/2-1.6,y+h-3.4,3.2)}
    const f=towards(frame(parts[0].ring),230),r1=f.w/2,r0=r1*2/3,c=at(f,f.l/2,0),n=22,p=(i,r)=>{const t=(i/n-.5)*Math.PI;return spot(c,-r*Math.cos(t),r*Math.sin(t))},eyes=[c.x,c.z]
    const inward=(i,r,y0,y1,ink,...k)=>{const u=p(i,r),v=p(i+1,r),far=[2*u[0]-eyes[0],2*u[1]-eyes[1]];outward(m,u,v,far,y0,y1,ink,...k)}
    const deck=(i,a,b,q,ink)=>{const [u,v,s,t]=[p(i,a),p(i+1,a),p(i+1,b),p(i,b)].map(([x,z])=>[x,q,z]);(v[2]-u[2])*(s[0]-u[0])-(v[0]-u[0])*(s[2]-u[2])>0?m.quad(u,v,s,t,ink):m.quad(t,s,v,u,ink)}
    const rm=r0+7,low=y+5.6,mid=y+12.4,top=y+19
    for(let i=0;i<n;i++){
      inward(i,r0,y-skirt,low,S.brick);inward(i,r0-.3,low-.5,low,S.travertine);inward(i,r0+.3,low,mid-.8,S.brick,ARCADE,2,1);inward(i,r0-.1,mid-.8,mid,S.travertine);deck(i,r0-.3,r0+.3,low,S.travertine);deck(i,r0-.1,rm,mid,S.travertine)
      inward(i,rm,mid,top-.5,S.brick,WINDOWS,1,2);inward(i,rm-.3,top-.5,top,S.travertine);deck(i,rm-.3,r1,top,'tile');outward(m,p(i,r1),p(i+1,r1),eyes,y-skirt,top,S.brick,WINDOWS,2,4)
      // The door of a shop in its frame of travertine.
      const u=p(i,r0),v=p(i+1,r0),q=k=>[u[0]+(v[0]-u[0])*k,u[1]+(v[1]-u[1])*k],o=k=>q(k).map((s,j)=>s+(eyes[j]-s)*.0035)
      const far=[2*u[0]-eyes[0],2*u[1]-eyes[1]];outward(m,q(.2).map((s,j)=>s+(eyes[j]-s)*.002),q(.8).map((s,j)=>s+(eyes[j]-s)*.002),far,y,y+4.2,S.travertine);outward(m,o(.28),o(.72),far,y,y+3.8,S.dark)
    }
    for(const s of [-1,1]){const u=s>0?p(n,r0):p(0,r0),v=s>0?p(n,r1):p(0,r1),in_=p(s>0?n-3:3,(r0+r1)/2);outward(m,u,v,in_,y-skirt,mid,S.brick)}
  },
  // The house of the priestesses. Before the fire of 64 it was small, with rooms on two sides of a court.
  vestalsEarly(m,parts,h,y,{year}){
    const f=towards(frame(parts[0].ring),114),{l,w}=f,ink=S.stucco,e=y+h*.62,poor=year<-200
    lid(m,parts[0],y+.35,S.earth);box(m,f,-l/2,l/2,w/2-11,w/2,y-skirt,e,ink,null,WINDOWS,4,3.4,y);hip(m,f,-l/2-.6,l/2+.6,w/2-11.6,w/2+.6,e,h*.38,poor?S.thatch:'tile');box(m,f,-l/2,-l/2+10,-w/2,w/2-11,y-skirt,e-.4,ink,null,WINDOWS,4,3.4,y);gable(m,side(f),-w/2-.5,w/2-11,-(-l/2+10.6),l/2+.6,e-.4,h*.34,poor?S.thatch:'tile',ink)
    for(const [a0,a1,b0,b1] of [[-l/2+10,l/2,-w/2,-w/2+.6],[l/2-.6,l/2,-w/2,w/2-11]])box(m,f,a0,a1,b0,b1,y-skirt,y+3.4,S.tufa,S.travertine)
    for(let i=0;i<7;i++)post(m,f,-l/2+13+i*4,w/2-13.6,.24,y+.3,y+3.6,{ink,cap:ink,order:'tuscan',plain:true,n:7});box(m,f,-l/2+11,l/2-1,w/2-14,w/2-11,y+3.6,y+3.95,S.wood,'tile')
    for(let i=0;i<3;i++)beds(m,f,-2+i*6,2+i*6,-6,2,y+.35)
  },
  // Later a long court with columns in two storeys, pools and statues of the chief priestesses, and up to three storeys around it.
  vestals(m,parts,h,y,{year}){
    const f=towards(frame(parts[0].ring),114),{l,w}=f,late=year>=140,north=late?h-4:7.6,south=late?h-1:8,east=late?h-2.4:7.6
    const c={a0:-37.8,a1:23.8,b0:-9.4,b1:8.6},d=3.2,list=thin(m),mid=y+5,top=y+8.4,g=side(f)
    lid(m,{ring:parts[0].ring},y+.35,S.travertine,2.2)
    const range=(a0,a1,b0,b1,high)=>{
      const e=y+high-2.6;box(m,f,a0,a1,b0,b1,y-skirt,e,S.brick,null,WINDOWS,4,3.6,y);cornice(m,f,a0,a1,b0,b1,e-.4,.35,.45,S.travertine)
      const long=a1-a0>=b1-b0,q=long?f:g;long?hip(m,q,a0-.5,a1+.5,b0-.5,b1+.5,e,2.6):hip(m,q,b0-.5,b1+.5,-a1-.5,-a0+.5,e,2.6)
    }
    range(-l/2,l/2-13,-w/2,c.b0-d,north);range(-l/2,l/2-13,c.b1+d,w/2,south);if(c.a0-d>-l/2+2)range(-l/2,c.a0-d,c.b0-d,c.b1+d,Math.min(north,7.6));if(year>=120)range(c.a1+d,l/2,-w/2,w/2,east);else range(c.a1+d,l/2,c.b0-d,c.b1+d,7)
    // Shops along the Sacred Way.
    const street=back(g);for(let i=0;i<14;i++)front(m,street,w/2+.06,-l/2+3.6+i*5,-l/2+6.4+i*5,y,y+3.2,S.dark)
    // The colonnade: green marble below, small coloured columns above, a sloping roof all around.
    const runs=[[f,c.a0,c.a1,c.b1,1],[f,c.a0,c.a1,c.b0,-1],[g,c.b0,c.b1,-c.a0,1],[g,c.b0,c.b1,-c.a1,-1]]
    for(const [q,p0,p1,b,s] of runs){
      const n=Math.round((p1-p0)/3.5);for(let i=0;i<=n;i++){const a=p0+(p1-p0)*i/n;post(m,q,a,b,.3,y+.4,mid-.6,{ink:S.cipollino,plain:true,n:8});post(m,q,a,b,.22,mid,top-.4,{ink:i%2?S.african:S.pink,plain:true,n:7})}
      beam(m,q,p0-.3,p1+.3,b-.3,b+.3,mid-.6,.7);beam(m,q,p0-.3,p1+.3,b-.25,b+.25,top-.4,.6)
      const o=b+s*d,t=[put(q,p0-.5,b-s*.4,top+.2),put(q,p1+.5,b-s*.4,top+.2),put(q,p1+d,o,top+1.4),put(q,p0-d,o,top+1.4)];m.quad(...(s>0?[t[1],t[0],t[3],t[2]]:t),'tile',TILES,p1-p0,d)
      const u=[put(q,p0,b,mid+.05),put(q,p1,b,mid+.05),put(q,p1+d,o,mid+.05),put(q,p0-d,o,mid+.05)];m.quad(...(s>0?[u[1],u[0],u[3],u[2]]:u),S.travertine)
      box(list,q,p0,p1,b-.05,b+.05,mid,mid+.95,S.white,S.white,LATTICE,.9,.95)
    }
    const basin=(a,la,lb)=>{const q=at(f,a,-.4);box(m,q,-la/2,la/2,-lb/2,lb/2,y-1,y+.75,S.white);pool(m,flat(q,-la/2+.35,la/2-.35,-lb/2+.35,lb/2-.35),y+.79)}
    if(year<310){if(year>=90)basin(-7,42,4.6)}else{
      basin(-29.3,6,4.6);basin(16.8,4.6,4.4);const q=at(f,-7,-.4)
      for(let i=0;i<8;i++){const t=(i+.5)/8*Math.PI*2,k={x:q.x,z:q.z,ux:Math.cos(t),uz:Math.sin(t)};box(m,k,5,5.5,-2.25,2.25,y,y+.8,S.white);box(list,k,2.6,4.6,-1.4,1.4,y+.3,y+.8,i%2?rose:leaf)}
    }
    for(const s of [-1,1])for(let i=0;i<5;i++)beds(m,f,-33+i*11,-27+i*11,s*5.6-.4,.7,y+.35,i%2?rose:leaf)
    // The chief priestesses on inscribed bases.
    if(year>=200)for(const s of [-1,1])for(let i=0;i<8;i++){const q=at(f,-33+i*7,s*7.6-.4);box(m,q,-.5,.5,-.5,.5,y+.3,y+1.7,S.white);statue(list,q.x,q.z,y+1.7,2.1,S.luna,{turn:turned(f,0,-s),fine:true})}
  }
}
