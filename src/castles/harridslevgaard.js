import {ASHLAR,BRICK,EARTH,IRON,LEAVES,PAVING,PLAIN,PLASTER,RUBBLE,SLATE,TILES,WATER,within,WOOD} from './kit.js'
import {face,facesOf,mason} from './facade.js'
import {fieldwork,lakes,nordic} from './nordic.js'
import {props} from './props.js'
import {drawTown,townOf} from './town.js'
import around from './towns/harridslevgaard.js'

// Harridslevgaard near Bogense. Outlines from OpenStreetMap in metres around 10.1022 E, 55.542 N. Heights, gables and windows of the court
// from one photograph, solved together with that plan. Level 0 is the paving of the court.
const POOL=-2.6,LAKE=[[-64,106],[-56,120],[-49,131],[-53,142],[-46,164],[-37,167],[-33,156],[-41,142],[-42,124],[-47,84],[-34,68],[-45,52],[-45,25],[-51,17],[-60,20],[-72,24],[-87,37],[-73,44],[-65,68]]
const PONDS=[[[-46,-36],[-47,-35],[-54,-2],[-44,-4],[-42,-7],[-36,-32]],[[-35,43],[-38,50],[-35,57],[-32,59],[-25,58],[-22,52],[-25,47],[-29,43]],[[17,25],[16,28],[18,31],[23,33],[30,30],[32,26],[30,22],[24,21]],[[-5,27],[-9,29],[-10,32],[-8,36],[-3,38],[2,37],[3,32],[1,28]]],YARDPOND=[[8,-129],[3,-124],[3,-101],[5,-98],[16,-100],[18,-102],[17,-129]]
const WOODS=[
  [[-342,-607],[-359,-600],[-349,-592],[-352,-467],[-480,-434],[-473,-401],[-385,-425],[-378,-401],[-411,-382],[-397,-367],[-303,-384],[-284,-295],[-348,-276],[-269,-257],[-249,-267],[-243,-245],[-245,-198],[-216,-99],[-164,-49],[-160,-64],[-207,-107],[-216,-184],[-211,-222],[-225,-237],[-182,-247],[-198,-275],[-289,-383],[-326,-478],[-308,-569],[-326,-640],[-344,-640]],
  [[-157,62],[-151,40],[-162,37],[-181,116],[-175,122],[-160,109],[-163,102],[-145,71]],[[-66,-34],[-80,-36],[-104,-29],[-93,-17],[-82,-22],[-72,-21],[-75,-15],[-61,-7],[-55,-28]],[[-74,14],[-91,-10],[-97,-8],[-91,11],[-102,17],[-98,25]],
  [[-118,18],[-115,-1],[-134,-6],[-103,-154],[-37,-157],[-35,-162],[-110,-166],[-143,-48],[-158,19],[-137,27]],[[-174,-234],[-181,-232],[-165,-199],[-182,-204],[-186,-194],[-182,-172],[-161,-153],[-128,-138],[-110,-211],[-121,-211],[-119,-199],[-129,-170]],
  [[-136,-111],[-155,-101],[-158,-70],[-165,-43],[-221,-33],[-178,-25],[-175,12],[-201,12],[-167,24]],[[88,-435],[112,-420],[107,-453],[89,-460]],[[-46,-39],[-19,-32],[-19,-58],[-40,-56],[-44,-50]],[[46,-50],[10,-46],[12,-35],[50,-33]],
  [[136,-78],[93,-71],[67,-76],[57,-69],[59,-48],[85,-51],[90,-61],[123,-66],[145,-23],[137,-20],[137,-6],[57,31],[64,47],[161,-6]],[[-119,51],[-101,61],[-91,70],[-87,95],[-77,120],[-92,113],[-106,76]],
  [[502,-219],[505,-193],[497,-191],[486,-148],[529,-103],[567,-116],[640,-129],[640,-275],[623,-265],[607,-269],[595,-247],[570,-228],[515,-242]],[[605,-587],[586,-514],[585,-456],[570,-404],[567,-366],[575,-338],[549,-297],[564,-299],[586,-330],[607,-326],[640,-293],[640,-640],[603,-640]]
]
const MARSH=[[-47,84],[-11,100],[0,81],[20,72],[35,122],[44,178],[75,233],[92,347],[-33,364],[-43,304],[-46,276],[-43,221],[-49,191],[-37,167],[-33,156],[-41,142]]
const soft=(v,a,b)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t
/* The frame of the house: u metres to the east from the court front of the main wing, v to the south from its northern gable. */
const L=(u,v)=>[6.54+u*.98766+v*.1566,-33.96-u*.1566+v*.98766],back=(x,z)=>[(x-6.54)*.98766-(z+33.96)*.1566,(x-6.54)*.1566+(z+33.96)*.98766]
const town=townOf(around),big=lakes([LAKE],{water:POOL,deep:1.4,bank:5}),small=lakes([...PONDS,YARDPOND],{water:-1.3,deep:.9,bank:3}),HOUSE=(x,z)=>{const [u,v]=back(x,z);return u>-28&&u<16&&v>-3&&v<50}
export function land(x,z,natural){
  // The measured heights carry the tops of trees and roofs, so the ground near the house is written by hand.
  const r=Math.hypot(x,z),far=natural>4?4+(natural-4)*.55:natural
  if(r>430)return far
  let y=2.2*soft(x,50,190)-1.5*soft(-x,34,90)-.5*soft(z,60,110);y=mix(y,-2.1,soft(within(MARSH,x,z)?1:0,0,1)*soft(z,75,120));y=mix(y,far,soft(r,230,420))
  const [u,v]=back(x,z),d=Math.max(-27-u,u-15,-2-v,v-49.5);y=mix(-.02,y,soft(d,0,14))
  return small(x,z,big(x,z,y))
}
const RED='#c8957d',DEEP='#a66f59',PALE='#d9b19b',STONE='#b7afa0',GRANITE='#a19c95',WHITE='#eeebe4',SASH='#d6d1c4',ROOF='#c0714f',BLACK='#46464c',SHINGLE='#8b8780',TAR='#2b2a29',LEAD='#aab0b5',PIPE='#4c4b4a',GRAVEL='#b3aa9b',OAK='#8f6a42'

export function build(k,ground){
  const m=mason(k,{stone:GRANITE,trim:STONE,roof:ROOF,metal:'#2e3133'}),{rows,block,arch,figure,loose}=m,n=nordic(k,m,{brick:DEEP,pale:WHITE,tile:ROOF}),{put,slope}=fieldwork(k,m,n),{person,tree}=props(k,ground)
  const story=(name,text,draw)=>k.using({item:{name,text}},draw),P=(u,v,y)=>{const [x,z]=L(u,v);return [x,y,z]},box=(u0,u1,v0,v1)=>[L(u0,v0),L(u0,v1),L(u1,v1),L(u1,v0)],F=(u0,v0,u1,v1)=>face(L(u0,v0),L(u1,v1)),brick=draw=>k.using({ink:RED,kind:BRICK},draw),granite=(ring,openings=[])=>k.using({ink:GRANITE,kind:ASHLAR},()=>k.solid(ring,-1.2,PL,{under:false,openings}))
  const PL=1.16,E=11.12,R=17.15,LEN=39.6,W=11.1,HE=10.62,HR=16.75,HW=-7.05,D=9.25,GE=6.72,GR=11.45,GW=-11.5
  /* Cross windows of the 1750s with small panes under a flat arch of bricks, which often keeps the width of the older window. */
  const win=(f,y,list,{w=1.16,h=1.9,rows:c=5,cross=.6,wide=.18}={})=>{
    loose(SASH,PLAIN,()=>{for(const u of list){block(f,u-.055,u+.055,y,y+h,-.05,-.17);if(cross)block(f,u-w/2,u+w/2,y+h*cross-.05,y+h*cross+.05,-.05,-.17);block(f,u-w/2-.06,u+w/2+.06,y-.09,y,.06)}})
    return n.bowed(f,y,list,{w,h,rise:.24,thick:wide,field:'#bd8a74',arch:'#b27a63',sill:false,rim:0,frame:[SASH,.075],bars:[4,c,SASH],deep:.18})
  },low=(f,y,list,o)=>win(f,y,list,{h:1.2,rows:4,cross:0,w:.98,...o}),pane=(f,y,list,w=.5,h=.55)=>rows(f,[[y,list,{n:1,w,h,kind:'rect',over:false,sill:false,rim:0,frame:[SASH,.08],bars:[2,2,SASH],deep:.14}]])
  const worn=(f,y0,y1,open=[],many=.55)=>n.patches(f,0,f.long,y0,y1,Math.round(f.long*(y1-y0)*many),open,{inks:[DEEP,PALE,'#b98670','#a06d59','#dcc0ad']})
  /* Wall anchors like lilies. */
  const lily=(f,u,y,s=.36)=>loose('#3a332f',IRON,()=>{const q=(a,b)=>n.at(f,u+a,y+b,.05);k.beam(q(0,-s*1.2),q(0,s*.8),.045);for(const e of [-1,1]){k.beam(q(0,-s*.1),q(e*s*.42,s*.4),.04);k.beam(q(e*s*.42,s*.4),q(e*s*.75,s*.15),.04)}}),bar=(f,u,y)=>loose('#3a332f',IRON,()=>k.beam(n.at(f,u,y-.3,.04),n.at(f,u,y+.3,.04),.045))
  const cornice=(f,u0,u1,y)=>loose(DEEP,PLAIN,()=>{const c=Math.round((u1-u0)/.3);for(let i=0;i<c;i++)block(f,u0+(i+.2)*(u1-u0)/c,u0+(i+.7)*(u1-u0)/c,y-.42,y-.25,.1);block(f,u0,u1,y-.25,y-.03,.17)})
  const gutter=(f,u0,u1,y,o=.37)=>loose(PIPE,PLAIN,()=>k.beam(n.at(f,u0,y,o),n.at(f,u1,y,o),.13,.11)),pipe=(f,u,y0,y1)=>loose('#8d9093',PLAIN,()=>{const [x,z]=f.at(u,.13);k.cone(x,z,.065,.065,y0,y1-.5,6);k.beam(n.at(f,u,y1-.5,.13),n.at(f,u,y1-.12,.4),.12)})
  const ridge=(p,q,ink='#a55e42')=>loose(ink,PLAIN,()=>k.beam(p,q,.3,.2))
  /** A chimney of brick: its middle, its foot and top, l metres along u and w along v. */
  const chimney=(u,v,y0,y1,l=.95,w=1.5)=>{const [x,z]=L(u,v),g={x,z,ux:.98766,uz:-.1566,turn:0};brick(()=>k.box(g,l,w,y0,y1));loose(DEEP,PLAIN,()=>{k.box(g,l+.12,w+.12,y0+(y1-y0)*.55,y0+(y1-y0)*.55+.12);k.box(g,l+.16,w+.16,y1-.34,y1-.2);k.box(g,l+.26,w+.26,y1-.2,y1)});loose(TAR,PLAIN,()=>k.box(g,l-.3,w-.3,y1,y1+.03))}
  /**
   * A curved gable before the end of a roof: half its outline as [metres from the middle, height] from the foot up, with a small pediment on top.
   * belts: [height, half the width] of the mouldings; holes: windows [middle, foot, wide, high, blind or not]; bond: heights between which white joints lie.
   */
  const gable=(f,mid,half,{belts=[],holes=[],thick=.5,out=0,bond,ink=RED,kind=BRICK,cope=STONE,tip=[.5,.42]}={})=>{
    const top=half.at(-1),edge=[...half,...half.map(([a,y])=>[-a,y]).reverse()],g=f.frame(mid,out-thick/2),q=([a,y],s)=>n.at(f,mid+s*a,y+.04,out-thick/2)
    k.using({ink,kind},()=>k.plate(g,edge,holes.map(([u,y,w,h])=>[[u-w/2,y],[u+w/2,y],[u+w/2,y+h],[u-w/2,y+h]]),thick))
    loose(cope,PLAIN,()=>{
      for(const s of [-1,1])for(let i=1;i<half.length-1;i++){const [a,b]=[half[i],half[i+1]];if(Math.abs(a[0]-b[0])>.03||b[1]-a[1]>.05)k.beam(q(a,s),q(b,s),thick+.14,.16)}
      for(const [y,w] of belts){block(f,mid-w,mid+w,y,y+.1,out+.2,out-thick-.05);block(f,mid-w+.06,mid+w-.06,y-.09,y,out+.1)}
      const [a,h]=[top[0]+.12,top[1]],r=tip[1];k.box(g,a*2+.12,thick+.2,h,h+.1);n.sheet(f,[[mid-a,h+.1],[mid+a,h+.1],[mid,h+.1+r]],out+.06);const B=face(f.at(f.long,out-thick),f.at(0,out-thick)),c=f.long-mid;n.sheet(B,[[c-a,h+.1],[c+a,h+.1],[c,h+.1+r]],.06);for(const s of [-1,1])k.beam(n.at(f,mid+s*(a+.05),h+.12,out-thick/2),n.at(f,mid,h+.16+r,out-thick/2),thick+.24,.11)
      for(const [u,y,w,h] of holes)block(f,mid+u-w/2-.08,mid+u+w/2+.08,y-.08,y,out+.05)
    })
    for(const [u,y,w,h,blind] of holes){loose(blind?'#cfcac0':'#30363b',PLAIN,()=>n.sheet(f,[[mid+u-w/2,y],[mid+u+w/2,y],[mid+u+w/2,y+h],[mid+u-w/2,y+h]],out-(blind?.08:.22)));if(!blind)loose(SASH,PLAIN,()=>{for(let i=0;i<=4;i++){const x=mid+u-w/2+w*i/4,t=i%2?.018:.045;block(f,x-t,x+t,y,y+h,out-.08,out-.21)}for(let i=0;i<=4;i++){const e=y+h*i/4,t=i%4?.018:.045;block(f,mid+u-w/2,mid+u+w/2,e-t,e+t,out-.08,out-.21)}})}
    // White joints that draw large blocks on the brick.
    if(bond){const wide=y=>{let w=half[0][0];for(let i=0;i<half.length-1;i++){const [a,b]=[half[i],half[i+1]];if(y>=a[1]&&y<=b[1]&&b[1]>a[1])w=mix(a[0],b[0],(y-a[1])/(b[1]-a[1]))}return w-.14},free=(u,y)=>!holes.some(([c,s,w,h])=>Math.abs(u-c)<w/2+.1&&y>s-.15&&y<s+h+.1);loose('#e2dcd0',PLAIN,()=>{let j=0;for(let y=bond[0];y<bond[1];y+=bond[2]||.38,j++){const w=wide(y);for(let u=-w;u<w-.05;u+=.5)if(free(u+.25,y)&&free(u,y)&&free(u+.5,y))block(f,mid+u,mid+Math.min(w,u+.5),y-.025,y+.025,out+.02);for(let u=-Math.floor(w/1.15)*1.15+(j%2?.57:0);u<w-.1;u+=1.15)if(free(u,y+.1)&&free(u,y+.3)&&u>-wide(y+.35)&&u<wide(y+.35))block(f,mid+u-.025,mid+u+.025,y,y+(bond[2]||.38),out+.02)}})}
  }
  /* Half the outline of the great gables: h half the width of the house, y the foot, t stretches the height. */
  const great=(h,y,t=1)=>[[1,0],[1,.25],[.985,.7],[.93,1.1],[.83,1.45],[.72,1.6],[.575,1.65],[.575,2.3],[.51,2.36],[.43,2.52],[.36,2.8],[.31,3.2],[.305,3.5],[.3,3.8],[.27,4.1],[.21,4.33],[.13,4.42],[.13,4.95]].map(([a,b])=>[a*h,y+b*t]),belts=(h,y,t)=>[[y,h+.05],[y+1.72*t,h*.6],[y+3.5*t,h*.33]]
  const court=F(0,0,0,LEN),gs=F(GW,D,HW,D),hs=F(HW,D,0,D)

  /* ---- Main wing ---- */
  story(['Main wing','Hauptflügel'],['Breide Rantzau had this wing of red brick built in 1606, with two storeys above a tall cellar. Christiane Hoppe gave it the regular windows in 1753. The arches above them still show where the older windows were.','Breide Rantzau ließ diesen Flügel aus rotem Backstein 1606 errichten, zwei Geschosse über einem hohen Keller. Christiane Hoppe gab ihm 1753 die regelmäßigen Fenster. Die Bögen darüber zeigen noch, wo die älteren Fenster saßen.'],()=>{
    const list=[10.55,15.25,19.9,26.45,31.2,35.6],o=[...win(court,7.9,list),...win(court,3.96,list),...low(court,1.2,list)]
    const e=F(W,LEN,W,0),ev=v=>LEN-v,el=[3.4,8,12.6,23.4,33.6,37.2].map(ev),eo=[...win(e,7.9,el),...win(e,3.96,el),...low(e,1.3,el)],s=F(0,LEN,W,LEN),so=[...win(s,7.9,[1.6,8.9]),...win(s,3.96,[8.9])],nf=F(W,0,0,0),no=[...win(nf,7.9,[2.6,7.6]),...win(nf,3.96,[2.6,7.6]),...low(nf,1.3,[2.6,7.6])]
    brick(()=>k.solid(box(0,W,0,LEN),PL-.05,E,{under:false,openings:[...o,...eo,...so,...no]}));granite(box(-.05,W+.05,-.05,LEN+.05))
    worn(court,1.3,E-.6,o);worn(e,1.3,E-.6,eo);worn(s,1.3,E-.4,so);worn(nf,1.3,E-.4,no);cornice(court,D,LEN,E-.25);cornice(e,0,LEN,E-.25);gutter(court,D,LEN,10.78);gutter(e,0,LEN,10.78);pipe(court,38.9,0,10.85);pipe(e,.6,0,10.85);pipe(e,ev(1),0,10.85)
    for(const v of [10.9,13,17.4,19.4,28.9,33.4,37.6])lily(court,v,6.88);lily(court,15.75,6.88)
    // Wide arches of the first windows, left in the wall.
    loose('#b27a63',PLAIN,()=>{for(const [v,y] of [[16.7,5.95],[16.7,10],[12.4,9.95],[29.1,5.95]])n.bow(v,y,1.7,.42,7).forEach((a,i,l)=>i&&k.beam(n.at(court,...a,.01),n.at(court,...l[i-1],.01),.05,.2))})
    // The garden side has a wide white band with joints between its storeys.
    loose('#e9e5dc',PLAIN,()=>{for(const [f,a,b,holes] of [[e,0,LEN,[[ev(30.8),ev(27)],[ev(19.85),ev(15.9)]]],[s,0,W,[]]]){let u=a;for(const [p,q] of [...holes,[b,b]]){if(p>u)block(f,u,p,6.5,7.2,.03);u=q}}});loose('#a39d92',PLAIN,()=>{for(let u=.8;u<LEN;u+=1.2)if(!(u>ev(31)&&u<ev(26.8)||u>ev(20)&&u<ev(15.7)))block(e,u-.012,u+.012,6.5,7.2,.036)});for(const v of [1.2,5.7,10.3,14.4,21.4,25.4,32,35.4,38.6])lily(e,ev(v),6.86);for(const u of [2.6,5.5,8.4])lily(s,u,6.86)
  })
  story(['Roofs','Dächer'],['The main wing and the gatehouse are covered with red tiles. The short north wing between them has a roof of black tiles.','Hauptflügel und Torhaus sind mit roten Ziegeln gedeckt. Der kurze Nordflügel dazwischen trägt ein Dach aus schwarzen Ziegeln.'],()=>{
    const y=10.8;slope(ROOF,TILES,P(-.4,.3,y),P(-.4,LEN-.3,y),P(W/2,LEN-.3,R),P(W/2,.3,R));slope(ROOF,TILES,P(W+.4,.3,y),P(W+.4,LEN-.3,y),P(W/2,LEN-.3,R),P(W/2,.3,R));ridge(P(W/2,.3,R+.04),P(W/2,LEN-.3,R+.04))
    const h=10.3,mid=D/2;slope(BLACK,TILES,P(HW+.3,D+.35,h),P(-.42,D+.35,h),P(5.15,mid,HR),P(HW+.3,mid,HR));slope(BLACK,TILES,P(HW+.3,-.35,h),P(-.42,-.35,h),P(5.15,mid,HR),P(HW+.3,mid,HR));ridge(P(HW+.3,mid,HR+.04),P(5.1,mid,HR+.04),'#3c3c42')
    const g=6.4;slope(ROOF,TILES,P(GW+.3,D+.35,g),P(HW,D+.35,g),P(HW,mid,GR),P(GW+.3,mid,GR));slope(ROOF,TILES,P(GW+.3,-.35,g),P(HW,-.35,g),P(HW,mid,GR),P(GW+.3,mid,GR));ridge(P(GW+.3,mid,GR+.04),P(HW,mid,GR+.04))
    // Lead in the valleys and where roofs meet walls; flat skylights.
    loose(LEAD,PLAIN,()=>{k.beam(P(-.45,D+.3,h+.08),P(5.1,mid,HR+.02),.34,.06);for(const s of [-1,1])k.beam(P(HW-.05,mid+s*(mid+.35),g+.08),P(HW-.05,mid,GR+.08),.2,.12)});for(const [v,t] of [[11,12.6],[27.7,12.8],[35.3,12.7]]){const q=(a,b)=>{const y=t+b*.72;return P((y-10.8)*5.95/(R-10.8)-.4,v+a,y+.1)};loose('#cfd1cd',PLAIN,()=>put([q(-.5,0),q(.5,0),q(.5,1),q(-.5,1)],[-1,1,0]));loose('#39424a',PLAIN,()=>put([q(-.42,.08),q(.42,.08),q(.42,.92),q(-.42,.92)].map(p=>[p[0],p[1]+.03,p[2]]),[-1,1,0]))}
  })
  const curl=[[1.65,0],[1.65,.1],[1.63,.45],[1.5,.85],[1.25,1.15],[1.02,1.27],[1.02,1.62],[.86,1.68],[.6,1.88],[.43,2.15],[.39,2.42]]
  /** A dormer in line with the wall of the court, v its middle. */
  const dormer=v=>{
    const f=F(-.06,v-1.65,-.06,v+1.65),c=1.65,y=13.12,arched=t=>[[f.at(c),t,'round',.46,1.02,.34,'stone']],in_=t=>-(t-10.8)*5.95/(R-10.8)+.3
    brick(()=>k.solid([f.at(0),f.at(3.3),f.at(3.3,in_(y)),f.at(0,in_(y))],E-.4,y,{under:false,openings:arched(11.25)}));brick(()=>k.plate(f.frame(c,-.24),[...curl.map(([a,b])=>[a,y+b]),...curl.map(([a,b])=>[-a,y+b]).reverse()],[],.48));loose('#c9b8a4',WOOD,()=>block(f,c-.2,c+.2,11.27,12.15,-.16,-.3))
    loose('#6e4a3c',PLAIN,()=>n.sheet(f,[[c-.22,y+.12],[c+.22,y+.12],...n.bow(c,y+.78,.44,.2)],.012));loose('#b27a63',PLAIN,()=>arch(f,c,y+.7,y+.72,.24,.13,.05,8))
    loose(STONE,PLAIN,()=>{for(const [h,w] of [[y-.02,1.76],[y-.32,1.7]]){block(f,c-w,c+w,h,h+.11,.17,-.4);block(f,c-w+.05,c+w-.05,h-.08,h,.09)}for(const s of [-1,1])for(let i=1;i<curl.length-1;i++){const [a,b]=[curl[i],curl[i+1]];k.beam(n.at(f,c+s*a[0],y+a[1]+.03,-.24),n.at(f,c+s*b[0],y+b[1]+.03,-.24),.6,.13)}const t=y+2.42;block(f,c-.52,c+.52,t,t+.1,.12,-.6);n.sheet(f,[[c-.5,t+.1],[c+.5,t+.1],[c,t+.5]],.05);for(const s of [-1,1])k.beam(n.at(f,c+s*.55,t+.12,-.24),n.at(f,c,t+.54,-.24),.62,.1);block(f,-.08,3.38,10.72,10.86,.16)})
    // Raised courses like blocks of stone, and the gutter running through below.
    loose('#bd8d77',PLAIN,()=>{for(let j=0;j<5;j++)for(let i=0;i<4;i++){const a=.08+i*.82-(j%2?.38:0),b=a+.74,y0=11+j*.36;const [p,q]=[Math.max(.05,a),Math.min(3.25,b)];if(q-p>.15&&(q<c-.36||p>c+.36||y0>12.35))block(f,p,q,y0,y0+.29,.045)}});loose(DEEP,PLAIN,()=>{for(let i=0;i<11;i++)block(f,i*.3+.06,i*.3+.21,10.5,10.7,.12)})
    // Saddle roof back into the great roof.
    const back=t=>-in_(t)-.1;for(const s of [-1,1])slope(ROOF,TILES,P(.1,v+s*1.8,y-.12),P(.1,v,y+1.5),P(back(y+1.5),v,y+1.5),P(back(y-.12),v+s*1.8,y-.12))
  }
  story(['Dormers','Zwerchhäuser'],['Two small gables stand above the wall of the court. They repeat the curves of the great gables.','Zwei kleine Giebel stehen über der Hofwand. Sie wiederholen die Schwünge der großen Giebel.'],()=>{dormer(14.9);dormer(31.2)})
  story(['South gable','Südgiebel'],['The main wing ends in curved gables capped with sandstone. The low annex below, hung with tiles, hides a bread oven of the cellar kitchen.','Der Hauptflügel endet in geschweiften Giebeln mit Abdeckungen aus Sandstein. Der niedrige, mit Ziegeln verkleidete Anbau darunter verbirgt einen Brotofen der Kellerküche.'],()=>{
    const f=F(0,LEN,W,LEN);gable(f,W/2,great(W/2,E,1.24),{belts:belts(W/2,E,1.24),holes:[[-1.3,E+.45,1,1.2],[1.3,E+.45,1,1.2],[0,E+2.7,.7,.8,1]],bond:[E+.35,E+4.3]});chimney(W/2,LEN-1.1,16.2,19.2,1.5,.95)
    const r=box(2.7,6.6,LEN-.1,43.3),[w,s,e]=facesOf(r);k.using({ink:'#b9674a',kind:TILES},()=>k.solid(r,1.1,5.4,{under:false}));granite([L(2.65,LEN-.1),L(2.65,43.35),L(6.65,43.35),L(6.65,LEN-.1)]);loose('#5a4334',WOOD,()=>{for(const g of [w,s,e]){for(const u of [.1,g.long-.1])block(g,u-.09,u+.09,1.16,5.4,.05);block(g,0,g.long,5.2,5.4,.07);block(g,0,g.long,1.16,1.34,.07)}});slope(ROOF,TILES,P(2.4,43.7,5.25),P(6.9,43.7,5.25),P(6.9,LEN,7.3),P(2.4,LEN,7.3));k.using({ink:'#b9674a',kind:TILES},()=>{for(const u of [2.7,6.6])put([P(u,43.3,5.3),P(u,LEN,5.3),P(u,LEN,7.15)],[u>5?1:-1,0,0])})
  })
  story(['North gable','Nordgiebel'],['The northern gable of the main wing matches the southern one.','Der nördliche Giebel des Hauptflügels gleicht dem südlichen.'],()=>{gable(F(W,0,0,0),W/2,great(W/2,E,1.24),{belts:belts(W/2,E,1.24),holes:[[-1.3,E+.45,1,1.2],[1.3,E+.45,1,1.2],[0,E+2.7,.7,.8,1]],bond:[E+.35,E+4.3]});chimney(W/2,1.1,16.2,19.2,1.5,.95)})

  story(['Privy towers','Aborttürme'],['Square towers project from the garden side. The privies of the house, called the secrets, were in them.','Vor die Gartenseite treten quadratische Türme. In ihnen lagen die Aborte des Hauses, die man die Heimlichkeiten nannte.'],()=>{
    for(const [a,b] of [[15.9,19.85],[27,30.8]]){const r=box(W-.1,13.9,a,b),[,s,e,no]=facesOf(r),c=e.long/2,o=[...pane(e,8.4,[c],.62,.85),...pane(e,4.5,[c],.62,.85),...pane(e,1.7,[c],.5,.55),...pane(s,8.4,[1.5]),...pane(no,8.4,[1.4])];brick(()=>k.solid(r,PL-.05,10.3,{under:false,openings:o}));granite(box(W-.1,13.95,a-.05,b+.05));for(const f of [s,e,no]){worn(f,1.3,9.9,o);cornice(f,0,f.long,10.3);loose('#e9e5dc',PLAIN,()=>block(f,0,f.long,6.5,7.2,.03));lily(f,.6,6.86,.3);lily(f,f.long-.6,6.86,.3)}slope(ROOF,TILES,P(14.25,a-.3,10.2),P(14.25,b+.3,10.2),P(9.1,b+.3,13),P(9.1,a-.3,13));brick(()=>{for(const [v,d] of [[a,-1],[b,1]])put([P(13.9,v,10.28),P(W-.2,v,10.28),P(W-.2,v,11.8)],[0,0,d])});gutter(e,-.3,e.long+.3,10.2,.36)}
  })

  /* ---- North wing and gatehouse ---- */
  story(['North wing','Nordflügel'],['The short north wing is as tall as the main wing. A narrow bay with a door and small windows fills the corner between them.','Der kurze Nordflügel ist so hoch wie der Hauptflügel. Die Ecke zwischen beiden füllt ein schmaler Vorsprung mit einer Tür und kleinen Fenstern.'],()=>{
    const c=2.1,o=[...win(hs,7.2,[c],{w:1.08,h:1.4,cross:.5,rows:4}),...win(hs,3.8,[c],{h:1.72}),...low(hs,1.25,[c],{w:.95})],nf=F(0,0,HW,0),no=[...win(nf,7.2,[2,5.2],{w:1.08,h:1.4,cross:.5,rows:4}),...win(nf,3.8,[2,5.2],{h:1.72}),...low(nf,1.25,[2,5.2],{w:.95})],w=F(HW,0,HW,D),wo=[]
    brick(()=>k.solid(box(HW,.02,0,D),PL-.05,HE,{under:false,openings:[...o,...no,...wo]}));granite(box(HW,.02,-.05,D+.05));worn(hs,1.3,HE-.6,o);worn(nf,1.3,HE-.6,no);worn(w,7,HE-.1,[]);cornice(hs,0,hs.long,HE-.25);cornice(nf,0,nf.long,HE-.25);gutter(hs,0,hs.long,10.3);gutter(nf,0,nf.long,10.3);pipe(hs,.1,6.5,10.35);pipe(hs,4.8,.4,10.35)
    // The bay in the corner.
    const b=box(-2.1,.02,D-.1,D+.22),s=facesOf(b)[1],bo=[...[2.86,6.62,9.05].flatMap(y=>pane(s,y,[1.2],.44,.52))],door=[s.at(1.35),.02,'round',.86,2.2,.2,'door'];brick(()=>k.solid(b,PL,HE-.55,{under:false,openings:[...bo,[s.at(1.35),PL+.02,'round',.86,1.06,.2,'door']]}));k.using({ink:GRANITE,kind:ASHLAR},()=>k.solid(box(-2.14,.02,D-.1,D+.26),-1,PL,{under:false,openings:[]}));loose(OAK,WOOD,()=>{const f=s.part(0,s.long,.05);block(f,1.35-.4,1.35+.4,.05,1.75,.03);n.sheet(f,[[.95,1.75],[1.75,1.75],...n.bow(1.35,1.75,.8,.4)],.03);for(let i=0;i<4;i++)block(f,.99+i*.2,1.01+i*.2,.1,1.8,.045)});loose('#6e4a3c',PLAIN,()=>arch(s,1.35,1.75,1.77,.42,.1,.08,8));for(const [y,u] of [[9.6,2.9],[9.6,.9]])lily(hs,u,y-.3,.28);loose(TAR,PLAIN,()=>block(hs,2.1,2.35,9.3,9.45,.01))
    // Doors of the cellar stair, lying aslant.
    loose('#2d2b2a',WOOD,()=>{const q=(u,o,y)=>n.at(hs,u,y,o),a=[q(2.6,.3,1),q(4.6,.3,1),q(4.6,2.3,.12),q(2.6,2.3,.12)];put(a,[0,1,0]);for(const u of [2.6,4.6])put([q(u,.3,1),q(u,2.3,.12),q(u,.3,0)],[u>3?1:-1,0,0]);for(const u of [2.6,3.6,4.6])k.beam(q(u,.3,1.04),q(u,2.3,.16),.1,.08)})
  })
  story(['Gable of the north wing','Giebel des Nordflügels'],['White joints draw large blocks on the brick of this gable. Scrolls of sandstone run up its sides in three steps.','Weiße Fugen zeichnen große Quader auf den Backstein dieses Giebels. Seine Seiten steigen in drei Stufen mit Schwüngen aus Sandstein an.'],()=>{
    const f=F(HW,0,HW,D),y=11,h=D/2;brick(()=>k.solid(box(HW,HW+.5,0,D),HE-.1,y+.02,{under:false}));gable(f,h,great(h,y),{belts:belts(h,y,1),holes:[[-1.05,12.68,.62,.72,1],[1,12.68,.62,.72,1]],bond:[y+.35,14.4]});const o=win(f,10.05,[h+2.55],{w:1.02,h:1.15,cross:.5,rows:4});dressed(f,o);chimney(HW+.95,h,15.2,17.5,.9,1.25);chimney(1.1,h+.2,16.2,18,.9,1.2);lily(f,8.75,8.4,.34);lily(f,.5,8.4,.34)
  })
  story(['Gatehouse','Torhaus'],['The low gatehouse leads from the farm into the court. Its curved gable rises in front of a chimney.','Das niedrige Torhaus führt vom Wirtschaftshof in den Schlosshof. Sein geschweifter Giebel ragt vor einem Schornstein auf.'],()=>{
    const g=2.26,nf=F(HW,0,GW,0),ng=nf.long-g,o=win(gs,4.28,[1.42,3.24],{w:1.12,h:1.36,cross:.5,rows:4}),no=win(nf,4.5,[1.2,3.24],{w:1.12,h:1.2,cross:.5,rows:4}),way=[[gs.at(g),-.05,'round',2.46,3.12,.5,'open'],[nf.at(ng),-.05,'round',2.46,3.12,.5,'open']],w=F(GW,0,GW,D)
    brick(()=>k.solid(box(GW,HW+.05,0,D),-1,GE,{under:false,openings:[...o,...no,...way]}));worn(gs,.3,GE-.6,[...o,way[0]]);worn(nf,.3,GE-.6,[...no,way[1]]);worn(w,3,GE-.2,[]);cornice(gs,0,gs.long,GE-.25);cornice(nf,0,nf.long,GE-.25);gutter(gs,0,gs.long,6.42);gutter(nf,0,nf.long,6.42);pipe(gs,.12,.1,6.5);for(const u of [.45,1.05,2.3,3.85])bar(gs,u,3.4)
    loose('#b27a63',PLAIN,()=>arch(gs,g,1.85,1.85,1.25,.34,.03,14))
    // Vault and walls of the passage.
    k.using({ink:'#c49a84',kind:BRICK},()=>{const u=GW+g,p=(t,v)=>P(u+Math.cos(t)*1.23,v,1.84+Math.sin(t)*1.23);for(let i=0;i<10;i++){const a=i*Math.PI/10,b=a+Math.PI/10;put([p(a,.35),p(a,D-.35),p(b,D-.35),p(b,.35)],[0,-1,0])}for(const s of [-1,1])put([P(u+s*1.23,.35,-.05),P(u+s*1.23,D-.35,-.05),P(u+s*1.23,D-.35,1.86),P(u+s*1.23,.35,1.86)],[-s,0,0])});loose(OAK,WOOD,()=>{const f=F(GW+g+1.2,3.4,GW+g+1.2,4.8);n.sheet(f,[[0,.1],[1.1,.1],[1.1,2.1],[0,2.1]],.02)});loose('#a79c8d',PAVING,()=>k.lid([L(GW+g-1.22,-1),L(GW+g-1.22,D+.5),L(GW+g+1.22,D+.5),L(GW+g+1.22,-1)],.03))
  })
  function dressed(f,list){for(const [[x,z],y,,w,h] of list){const c=(x-f.at(0)[0])*f.d[0]+(z-f.at(0)[1])*f.d[1];loose('#343b41',PLAIN,()=>n.sheet(f,[[c-w/2,y],[c+w/2,y],[c+w/2,y+h],[c-w/2,y+h]],.012));loose(SASH,PLAIN,()=>{for(let i=0;i<=4;i++){const t=i%2?.018:.045;block(f,c-w/2+w*i/4-t,c-w/2+w*i/4+t,y,y+h,.05);block(f,c-w/2,c+w/2,y+h*i/4-t,y+h*i/4+t,.05)}})}}
  story(['Gable of the gatehouse','Giebel des Torhauses'],['Five mouldings divide this gable. Between them it narrows in curves of brick and stone.','Fünf Gesimse gliedern diesen Giebel. Dazwischen verjüngt er sich in Schwüngen aus Backstein und Stein.'],()=>{
    const f=F(GW,0,GW,D),h=D/2,line=[[4.62,6.65],[4.62,7.15],[4.5,7.25],[4.36,7.55],[4.2,7.95],[3.85,8.2],[3.45,8.3],[3.38,8.75],[3.38,9.3],[2.95,9.38],[2.35,9.58],[1.98,9.95],[1.86,10.4],[1.95,10.6],[1.55,10.75],[1.15,11],[.92,11.45],[.62,11.52],[.62,11.8]]
    gable(f,h,line,{belts:[[6.62,4.68],[7.12,4.68],[8.76,3.48],[9.28,3.48],[10.42,2.12],[11.46,1.05]],holes:[[1.8,7.5,.78,.8]]});chimney(GW+1,h+.25,10.6,13.2,.9,1.5)
  })
  story(['Portal','Portal'],['The portal of sandstone faces the farm. A man and a woman of stone flank it. Above are the arms of Breide Rantzau and his wives, and the year 1606.','Das Sandsteinportal blickt zum Wirtschaftshof. Ein Mann und eine Frau aus Stein flankieren es. Darüber stehen die Wappen von Breide Rantzau und seinen Frauen und die Jahreszahl 1606.'],()=>{
    const f=F(HW,0,GW,0),c=f.long-2.26,S='#c0b59f';loose(S,PLAIN,()=>{arch(f,c,0,1.85,1.24,.26,.1,14);for(const s of [-1,1]){const u=c+s*1.82;block(f,u-.26,u+.26,0,1.2,.3);block(f,u-.31,u+.31,1.2,1.32,.36);block(f,u-.14,u+.14,1.32,2.2,.26,-.05,.18);block(f,u-.3,u+.3,3.02,3.16,.36)}block(f,c-2.2,c+2.2,3.16,3.3,.34);block(f,c-2.12,c+2.12,3.3,4,.14);block(f,c-2.25,c+2.25,4,4.14,.36);block(f,c-.14,c+.14,2.95,3.3,.24)})
    for(const s of [-1,1]){const [x,z]=f.at(c+s*1.82,.2);figure(x,1.75,z,1.28,{ink:S,turn:-9})}
    loose('#a8987d',PLAIN,()=>{for(let i=0;i<5;i++){const u=c-1.6+i*.8;n.sheet(f,[[u-.2,3.86],[u-.2,3.6],[u,3.4],[u+.2,3.6],[u+.2,3.86]].reverse(),.17);block(f,u-.13,u+.13,3.62,3.82,.2)}})
  })

  /* ---- Stair tower ---- */
  story(['Stair tower','Treppenturm'],['The eight-sided tower holds the stair of the house. Strips of white stone mark its corners, and wooden shingles cover its pointed roof.','Der achteckige Turm birgt die Treppe des Hauses. Weiße Steine betonen seine Ecken, und Holzschindeln decken seinen spitzen Helm.'],()=>{
    const cu=-1.39,cv=23.18,r=2.38,T=14.5,ring=q=>Array.from({length:8},(_,i)=>{const a=-i*Math.PI/4;return L(cu+Math.cos(a)*q,cv+Math.sin(a)*q)}),base=ring(r),fs=facesOf(base),c=fs[0].long/2,by=a=>fs.find(f=>{const [u,v]=back(...f.at(c,1)),t=Math.atan2(v-cv,u-cu)*57.2958;return Math.abs(((t-a)%360+540)%360-180)<3})
    const nw=by(-157.5),sw=by(157.5),ss=by(112.5),nn=by(-112.5),arched=f=>[f.at(c),13,'round',.6,1.05,.4,'pane'],o=[arched(nw),arched(sw),arched(ss),arched(nn),[nw.at(c),8.8,'round',.82,1.82,.22,'stone'],...pane(sw,5.98,[c],.44,.62),...pane(sw,2.8,[c],.44,.58),...pane(ss,9.18,[c],.4,.55),...pane(ss,5.4,[c],.4,.55),...pane(nn,7.4,[c],.4,.55),...pane(nn,4.2,[c],.4,.55)],door=[nn.at(c),PL-.02,'round',.95,1.28,.25,'door']
    brick(()=>k.solid(base,PL-.05,T,{under:false,openings:[...o,door]}));granite(ring(r+.06),[[nn.at(c,.02),.02,'rect',.95,1.12,.3,'door']]);loose(OAK,WOOD,()=>block(nn,c-.44,c+.44,.05,1.95,-.12,-.2));loose('#d3cec4',WOOD,()=>block(nw,c-.38,c+.38,8.84,10.3,-.12,-.2))
    for(const f of fs)worn(f,1.3,T-.5,o,.7)
    loose('#e3dfd5',PLAIN,()=>{for(const f of fs){for(let y=PL,i=0;y<T-.3;y+=.3,i++){const w=(i%2?.17:.3)+(k.roll()-.5)*.05,h=Math.min(.29,T-.3-y);block(f,0,w,y,y+h,.015);block(f,f.long-w,f.long,y,y+h,.015)}}for(const f of [nw,sw,ss,nn]){arch(f,c,13,13.75,.31,.13,.03,8)}arch(nw,c,8.8,10.2,.42,.13,.03,8);block(nw,c-.5,c+.5,8.66,8.8,.05)})
    loose(DEEP,PLAIN,()=>{for(const f of fs){for(let i=0;i<7;i++)block(f,i*.26+.04,i*.26+.17,T-.28,T-.14,.08);block(f,-.04,f.long+.04,T-.14,T+.02,.14)}});for(const [f,y] of [[sw,11.8],[nw,11.9]])lily(f,c,y,.28);for(const f of [nw,sw,ss])for(const u of [.25,f.long-.25])lily(f,u,7.05,.26)
    const [x,z]=L(cu,cv),hat=[[2.72,14.46],[2.05,14.95],[1.42,15.65],[1.08,16.4],[.86,17.2],[.05,22.1]],rs=hat.map(([q,y])=>ring(q).map(([a,b])=>[a,y,b]));k.using({ink:SHINGLE,kind:SLATE},()=>{for(let i=1;i<rs.length;i++)for(let j=0;j<8;j++){const q=(j+1)%8,m=[rs[i-1][j],rs[i-1][q],rs[i][q],rs[i][j]];put(m,[(m[0][0]+m[1][0])/2-x,1,(m[0][2]+m[1][2])/2-z])}});loose('#4a4743',PLAIN,()=>{for(let j=0;j<8;j++){k.beam(rs[0][j],rs[0][(j+1)%8],.12,.1);for(let i=1;i<rs.length;i++)k.beam(rs[i-1][j],rs[i][j],.07,.06)}});n.vane(x,z,22,2.2)
    // Two steps before its door.
    k.using({ink:GRANITE,kind:PLAIN},()=>{const a=(o,h)=>k.solid([nn.at(c-.8,o),nn.at(c+.8,o),nn.at(c+.8,.05),nn.at(c-.8,.05)],-.5,h,{under:false});a(.9,.03)})
  })

  /* ---- White wings ---- */
  /** A low white wing: v0 to v1 its sides, u0 its west end, e its eaves; joined: whether its east end stands against a house. */
  const lowWing=(u0,u1,v0,v1,joined,inner)=>{
    const f=F(u0,v1,u1,v1),b=F(u1,v0,u0,v0),w=F(u0,v0,u0,v1),q=F(u1,v1,u1,v0),h=(v1-v0)/2,mid=(v0+v1)/2,e=3.55,T=8.05,wins=(g,list)=>rows(g,[[1.42,list,{n:1,w:1.26,h:1.36,kind:'segment',over:false,sill:false,rim:0,frame:['#f4f2ec',.07],bars:[4,4,'#f4f2ec'],deep:.12}]]),l=f.long,at=[1.6,4.4,10,12.5].map(u=>u*l/14),fl=inner==='f'?at:[2.2,7,11.6].map(u=>u*l/14),bl=inner==='f'?[2.2,7,11.6].map(u=>u*l/14):at.map(u=>l-u),d=inner==='f'?[f,7.2*l/14]:[b,l-7.2*l/14]
    k.using({ink:WHITE,kind:PLASTER},()=>k.solid(box(u0,u1,v0,v1),.6,e,{under:false,openings:[...wins(f,fl),...wins(b,bl),...wins(w,[h-2,h+2]),...joined?[]:wins(q,[h-2,h+2])].concat([[d[0].at(d[1]),.62,'segment',1.1,1.75,.2,'door']])}))
    k.using({ink:TAR,kind:PLAIN},()=>k.solid(box(u0-.03,u1+(joined?0:.03),v0-.03,v1+.03),-1.2,.62,{under:false}));loose('#5c7067',WOOD,()=>block(d[0],d[1]-.55,d[1]+.55,.05,2.3,.04,-.12));loose('#b9b4aa',PLAIN,()=>block(d[0],d[1]-.8,d[1]+.8,-.3,.06,.7));loose(WHITE,PLAIN,()=>{for(const [g,li] of [[f,fl],[b,bl]])for(const u of li)block(g,u-.76,u+.76,1.32,1.42,.09)})
    const y=3.25,o=.38,a=u0+.3,z=u1-(joined?0:.3);slope(ROOF,TILES,P(a,v1+o,y),P(z,v1+o,y),P(z,mid,T),P(a,mid,T));slope(ROOF,TILES,P(a,v0-o,y),P(z,v0-o,y),P(z,mid,T),P(a,mid,T));ridge(P(a,mid,T+.04),P(z,mid,T+.04));gutter(f,0,l,3.28);gutter(b,0,l,3.28);loose('#d8d3c8',PLAIN,()=>{block(f,0,l,3.2,3.5,.12);block(b,0,l,3.2,3.5,.12)})
    const bar=[[1,0],[1,.35],[.93,.5],[.86,.95],[.76,1.6],[.6,2.15],[.5,2.4],[.47,2.85],[.42,3.4],[.32,3.95],[.18,4.4],[.09,4.6],[.09,4.95]].map(([p,r])=>[p*h,e+r]);for(const g of joined?[w]:[w,q]){gable(g,h,bar,{belts:[[e-.02,h+.05]],holes:[[0,e+.75,1.25,1.2]],thick:.45,ink:WHITE,kind:PLASTER,cope:'#b9694c',tip:[.3,.25]})}
    chimney((u0+u1)/2,mid,7.4,9.3,1.1,.8)
  }
  story(['White north wing','Weißer Nordbau'],['This low white building with baroque gables continues the gatehouse. It dates from the middle of the 1800s.','Dieser niedrige weiße Bau mit barocken Giebeln setzt das Torhaus fort. Er stammt aus der Mitte des 19. Jahrhunderts.'],()=>{lowWing(-25.55,GW-.02,.77,9.5,true,'f');loose(LEAD,PLAIN,()=>{for(const s of [-1,1])k.beam(P(GW-.06,5.13+s*4.75,3.35),P(GW-.06,5.13,8.15),.16,.14)})})
  story(['White south wing','Weißer Südbau'],['Its counterpart on the south side of the court is of the same age. Older wings on the south and west were pulled down in the 1750s.','Das Gegenstück an der Südseite des Hofes ist gleich alt. Ältere Flügel im Süden und Westen wurden in den 1750er Jahren abgebrochen.'],()=>lowWing(-25.45,-.25,39.75,48.1,false,'b'))

  /* ---- Court and garden ---- */
  const lawn=(ring,ink,kind,dy=.05)=>loose(ink,kind,()=>k.lid(ring,(x,z)=>ground(x,z)+dy))
  story(['Castle court','Schlosshof'],['Cobbles pave the court between the wings. It opens to the west, towards the mill and the lake.','Kopfsteinpflaster bedeckt den Hof zwischen den Flügeln. Er öffnet sich nach Westen zur Mühle und zum See.'],()=>loose('#a59d8d',RUBBLE,()=>k.lid([L(-25.5,9.6),L(-25.5,39.6),L(-.1,39.6),L(-.1,9.6)],.02)))
  const ivy=(v0,v1,h)=>{const c=(v0+v1)/2,w=(v1-v0)/2;loose('#4c6236',LEAVES,()=>{k.plate(court.frame(c,.35),[[-w,-.1],[w,-.1],[w,h-.8],[w*.75,h-.25],[w*.4,h],[-w*.4,h],[-w*.75,h-.25],[-w,h-.8]],[],.6)});for(const ink of ['#5d7640','#405630'])loose(ink,LEAVES,()=>{for(let i=0;i<70;i++){const u=c+(k.roll()-.5)*w*1.9,y=.2+k.roll()*(h-.7),s=.12+k.roll()*.12;n.sheet(court,[[u-s,y],[u,y-s],[u+s,y],[u,y+s]],.67+k.roll()*.05)}})};ivy(11.9,14.1,3.4);ivy(16.2,18.3,3.4)
  for(const [u,v,h,ink] of [[.8,11.2,1.5,'#56703a'],[1,15.4,2.6,'#7a7a45'],[.8,26.6,1.1,'#56703a'],[.8,28.4,1.2,'#56703a'],[.8,33.4,1.3,'#56703a']])tree(...L(-u,v),{h,kind:'bush',ink});tree(...L(-6.4,10.5),{h:2.6,kind:'bush',ink:'#8d8558'});tree(...L(-5.2,10.4),{h:2.2,kind:'bush',ink:'#8a8a55'})
  const iron=(u,v)=>{const [x,z]=L(u,v),y=.04;loose('#33383a',IRON,()=>{k.cone(x,z,.42,.42,y+.7,y+.73,14);k.cone(x,z,.03,.03,y,y+.7,5);for(let i=0;i<3;i++){const a=i*2.1;k.beam([x,y+.35,z],[x+Math.cos(a)*.3,y,z+Math.sin(a)*.3],.03);const p=[x+Math.cos(a+.9)*.8,z+Math.sin(a+.9)*.8],d=[Math.cos(a+.9),Math.sin(a+.9)],q=(s,t,h)=>[p[0]+d[0]*s-d[1]*t,y+h,p[1]+d[1]*s+d[0]*t];put([q(-.2,-.2,.45),q(.2,-.2,.45),q(.2,.2,.45),q(-.2,.2,.45)],[0,1,0]);for(const s of [-.2,.2])for(const t of [-.2,.2])k.beam(q(s,t,0),q(s,t,s>0?.9:.45),.03);k.beam(q(.2,-.2,.9),q(.2,.2,.9),.04);k.beam(q(.2,0,.45),q(.2,0,.9),.03)}})};for(const [u,v] of [[-1.7,13.2],[-1.8,17.4],[-12.8,11]])iron(u,v)
  for(const [u,v] of [[-1.1,11.9],[-3.9,22.6],[-3.7,24.6]]){const [x,z]=L(u,v);loose('#a9694d',PLAIN,()=>k.cone(x,z,.22,.32,0,.55,9));loose('#5d7640',LEAVES,()=>k.cone(x,z,.34,.1,.5,.95,8))}
  story(['Lake and ponds','See und Teiche'],['The mill brook feeds the lake south-west of the castle. Small ponds lie in the park.','Der Mühlbach speist den See südwestlich des Schlosses. Kleine Teiche liegen im Park.'],()=>loose('#50635c',WATER,()=>{k.lid(LAKE,POOL+.02);for(const r of [...PONDS,YARDPOND])k.lid(r,-1.28)}))
  const reeds=(ring,every,y)=>ring.forEach((a,i)=>{const f=face(a,ring[(i+1)%ring.length]);for(let u=.5;u<f.long;u+=every){const [x,z]=f.at(u,(k.roll()-.5)*1.8);loose(['#8d9a56','#7c8f4b','#a09a5c'][Math.floor(k.roll()*3)],LEAVES,()=>{for(let j=0;j<3;j++)k.cone(x+(k.roll()-.5)*1.4,z+(k.roll()-.5)*1.4,.2,.03,y-.3,y+.8+k.roll()*.8,4,{under:false})})}});reeds(LAKE,3.2,POOL);reeds(PONDS[0],4,-1.3)

  /* ---- Farm and mill ---- */
  const every=(l,s)=>{const c=Math.max(1,Math.round(l/s));return Array.from({length:c},(_,i)=>(i+.5)*l/c)}
  const farm=(a,b,w,e,r,{ink='#bd8670',roof='#b9694c',hip=0,kind=BRICK,step=4.2,timber=0}={})=>{
    const f=face(a,b),y=Math.min(...[f.at(0),f.at(f.long),f.at(0,-w),f.at(f.long,-w)].map(p=>ground(...p))),own=t=>[[y+1.5,every(f.long,t),{n:1,w:1,h:1,kind:'segment',over:false,sill:false,rim:0,frame:[WHITE,.07],bars:[3,3,WHITE],deep:.12}]]
    n.house(a,b,w,y-.8,y+e,y+e+r,{ink,roof,hip,kind,front:own(step),back:own(step)});loose('#7b7a75',RUBBLE,()=>{for(const g of [f,face(f.at(f.long,-w),f.at(0,-w))])block(g,0,g.long,y-.8,y+.6,.05)})
    if(timber)loose('#453229',WOOD,()=>{for(const g of [f,face(f.at(f.long),f.at(f.long,-w)),face(f.at(f.long,-w),f.at(0,-w)),face(f.at(0,-w),f.at(0))]){for(const h of [.65,e*.55,e-.12])block(g,0,g.long,y+h-.09,y+h+.09,.05);for(const u of [.1,...every(g.long,1.5).map(u=>u+.75).filter(u=>u<g.long-.3),g.long-.1])block(g,u-.09,u+.09,y+.6,y+e,.06)}});return [f,y]
  }
  story(['Home farm','Wirtschaftshof'],['The brick barns north of the castle form three sides of a yard that opens towards it. They were rebuilt after a fire in 1887.','Die Backsteinscheunen nördlich des Schlosses bilden drei Seiten eines Hofes, der sich zum Schloss öffnet. Nach einem Brand 1887 wurden sie neu errichtet.'],()=>{
    farm([-30.5,-141.7],[-24.9,-62.7],10.4,4.4,5.6);farm([51.3,-87.5],[46.6,-151.4],14.6,4.8,6.6);farm([32,-149.2],[-3.4,-144.2],9.9,4.4,5.4);farm([53.4,-57.6],[51,-87.4],6.3,3.6,3.6);k.using({ink:'#8d9499',kind:PLAIN},()=>{const y=ground(-29.4,-76.5);k.cone(-29.4,-76.5,2.6,2.6,y-.5,y+9,18,{under:false});k.cone(-29.4,-76.5,2.65,.3,y+9,y+10.2,18)})
  })
  story(['Half-timbered barn','Fachwerkscheune'],['This listed barn dates from 1880.','Diese denkmalgeschützte Scheune stammt von 1880.'],()=>farm([-58.6,-71.3],[-63.4,-45.3],8.8,3.4,4.8,{ink:'#d9cdb6',kind:PLASTER,timber:1,step:6.5}))
  story(['Mill','Mühle'],['The water mill of 1834 has white walls on a tarred base of field stones and a tiled roof with small hips. An angled wing followed in 1850.','Die Wassermühle von 1834 hat weiße Mauern auf einem geteerten Feldsteinsockel und ein Ziegeldach mit kleinen Walmen. 1850 kam ein Winkelbau hinzu.'],()=>{
    farm([-85,-4.8],[-73.6,11.4],6.7,3.6,4,{ink:WHITE,kind:PLASTER,hip:1.4,step:3.4});farm([-68.6,5.4],[-61.5,.4],8.4,3.4,4.2,{ink:WHITE,kind:PLASTER,hip:1.4,step:3})
    // The wheel stands in the brook.
    const [x,z]=[-80.9,4.6],f=face([-85,-4.8],[-73.6,11.4]),y=ground(x,z)+1,o=1.1,c=f.at(f.long*.45,o),at=(r,a,s)=>[c[0]+f.d[0]*Math.cos(a)*r+f.n[0]*s,y+Math.sin(a)*r,c[1]+f.d[1]*Math.cos(a)*r+f.n[1]*s];loose('#5a4634',WOOD,()=>{for(const s of [-.45,.45])for(let i=0;i<16;i++){k.beam(at(1.9,i*.3927,s),at(1.9,(i+1)*.3927,s),.08,.26);if(i%2)k.beam(at(0,0,s),at(1.8,i*.3927,s),.09)}for(let i=0;i<24;i++)k.beam(at(1.95,i*.2618,-.45),at(1.95,i*.2618,.45),.05,.3);k.beam(at(0,0,-1.1),at(0,0,.8),.28)})
  })

  /* ---- Ways, trees and woods ---- */
  const path=(pts,w,ink=GRAVEL,dy=.07)=>loose(ink,EARTH,()=>{for(let i=0;i<pts.length-1;i++){const f=face(pts[i],pts[i+1]),c=Math.max(1,Math.ceil(f.long/3)),p=(u,o)=>{const [x,z]=f.at(u,o);return [x,ground(x,z)+dy,z]};for(let j=0;j<c;j++)put([p(j*f.long/c-(j?0:w*.4),-w),p((j+1)*f.long/c+(j<c-1?0:w*.4),-w),p((j+1)*f.long/c+(j<c-1?0:w*.4),w),p(j*f.long/c-(j?0:w*.4),w)],[0,1,0])}})
  const WAYS=[[[-5.6,-157.6],[-4.4,-111.8],[-3.8,-78.8],[-3.5,-62.8],[-2.9,-37.3],[-3,-32]],[[-47.6,-58.1],[-14.1,-59.5],[-3.5,-62.8]],[[-3.9,-91.7],[43.1,-81]],[[-60.5,4.8],[-34,-.5],[-14.5,-4.5]]],ROAD=[[-35.4,-132.1],[-47.6,-58.1],[-52.7,-28.9],[-60.5,4.8],[-65.2,10.8],[-76.3,19],[-98.7,32.4],[-121.2,39.9],[-135.7,41]];WAYS.forEach((w,i)=>path(w,[2.2,2,1.6,2][i]));path(ROAD,2.6,'#807d78',.1);path([[-140,41],[-160,28],[-178,30]],2.6,'#807d78',.1)
  // Garden paths round the house, with low hedges and roses.
  const G=(...l)=>l.map(p=>L(...p));path(G([20,-4],[20,52],[-22,54]),1.1,'#c0b49d');path(G([20,23.4],[48,23.4]),1.1,'#c0b49d');path(G([12,23.4],[20,23.4]),1.1,'#c0b49d');const hedge=(a,b,h=.7,w=.35,ink='#58753a')=>{const f=face(L(...a),L(...b)),c=Math.max(1,Math.round(f.long/2.5));for(let i=0;i<c;i++){const p=[f.at(i*f.long/c,-w),f.at((i+1)*f.long/c,-w),f.at((i+1)*f.long/c,w),f.at(i*f.long/c,w)].reverse(),y=ground(...f.at((i+.5)*f.long/c));k.using({ink,kind:LEAVES},()=>k.solid(p,y-.5,y+h+(k.roll()-.5)*.06,{under:false}))}}
  for(const s of [0,1]){const v=s?25.6:4.2,w=v+17;hedge([23,v],[44,v]);hedge([44,v],[44,w]);hedge([44,w],[23,w]);hedge([23,w],[23,v]);for(let i=0;i<4;i++)for(let j=0;j<3;j++)tree(...L(26+i*5,v+3+j*5.5),{h:3.6+k.roll()*.8,kind:'round',ink:'#6f8a45'})}
  for(const [u,v,t,c] of [[-8,22,60,'#5a6472'],[-9,23,240,'#8a5a4c'],[-9.2,3,0,'#6a6a58'],[20,30,120,'#7a7264'],[-14,30,200,'#4d5a48']])person(...L(u,v),t,{coat:c})
  const heap=['#5c7a36','#668640','#52702f','#5f7f38','#728a44'],free=(x,z)=>!big.wet(x,z)&&!small.wet(x,z),onWay=(x,z,w=4)=>[...WAYS,ROAD].some(l=>l.some((p,j)=>{if(!j)return false;const f=face(l[j-1],p),t=(x-l[j-1][0])*f.d[0]+(z-l[j-1][1])*f.d[1],o=(x-l[j-1][0])*f.n[0]+(z-l[j-1][1])*f.n[1];return t>-2&&t<f.long+2&&Math.abs(o)<w})),FARM=(x,z)=>x>-36&&x<58&&z>-158&&z<-54||x>-68&&x<-46&&z>-76&&z<-41||x>-90&&x<-58&&z>-14&&z<15,plant=(x,z,h,kind='round',ink)=>{if(free(x,z)&&!onWay(x,z)&&!FARM(x,z)&&!HOUSE(x,z)&&!town.houses.some(q=>within(q.rings[0],x,z)||Math.hypot(q.rings[0][0][0]-x,q.rings[0][0][1]-z)<8))tree(x,z,{h,kind,ink:ink||heap[Math.floor(k.roll()*5)]})}
  for(const [x,z,h] of [[-31,70,13],[-16,58,11],[10,50,12],[44,40,14],[84,10,14],[104,-34,16],[76,18,13],[38,62,12],[-44,60,11],[2,66,13],[-20,40,8]])plant(x,z,h)
  const DUSK=['#5a7538','#66803d','#4f6a34','#728a44'],rough=(i,j)=>{const v=Math.sin(i*127.1+j*311.7)*43758.5453;return v-Math.floor(v)},Q=13,cells=new Set();for(let i=-50;i<50;i++)for(let j=-50;j<50;j++){const x=(i+.5)*Q,z=(j+.5)*Q;if(WOODS.some(r=>within(r,x,z))&&Math.hypot(x,z)>330)cells.add(i+','+j)}
  const inside=(i,j)=>[[0,0],[-1,0],[0,-1],[-1,-1]].every(([a,b])=>cells.has((i+a)+','+(j+b))),crown=(i,j)=>{const x=(i+(rough(i,j)-.5)*.7)*Q,z=(j+(rough(j,i)-.5)*.7)*Q;return [x,ground(x,z)+(inside(i,j)?(9+rough(i+9,j)*6)*mix(1,.15,soft(Math.hypot(x,z),500,660)):1.5),z]}
  for(const [q,ink] of DUSK.entries())loose(ink,LEAVES,()=>{for(const c of cells){const [i,j]=c.split(',').map(Number);if(Math.floor(rough(i*3,j*7)*4)!==q)continue;const [a,b,d,e]=[crown(i,j),crown(i,j+1),crown(i+1,j+1),crown(i+1,j)];put([a,b,d],[0,1,0]);put([a,d,e],[0,1,0])}})
  WOODS.forEach(r=>{r.forEach((a,i)=>{const f=face(a,r[(i+1)%r.length]);for(let u=5;u<f.long;u+=12+k.roll()*9){const [x,z]=f.at(u,(k.roll()-.5)*6),d=Math.hypot(x,z);if(d>250&&d<620)plant(x,z,11+k.roll()*5,k.roll()<.7?'crown':'round')}});for(let x=-250;x<250;x+=8)for(let z=-250;z<250;z+=8){const X=x+k.roll()*6,Z=z+k.roll()*6;if(Math.hypot(X,Z)<252&&within(r,X,Z))plant(X,Z,11+k.roll()*6,k.roll()<.4?'crown':'round')}})
  // Alders and willows in the wet valley of the brook.
  for(let i=0;i<150;i++){const x=-50+k.roll()*150,z=95+k.roll()*270;if(within(MARSH,x,z)&&k.roll()<.55)plant(x,z,5+k.roll()*6,k.roll()<.4?'bush':'round','#7c8f4e')}
  drawTown(k,town,{y:(x,z)=>ground(x,z),sea:POOL-4,clear:(x,z)=>HOUSE(x,z)||FARM(x,z)||onWay(x,z,5)||Math.hypot(x+29.4,z+76.5)<4,tree,trees:40,street:'#8b8883',ground:'#8f9a68',roofs:[['#b5654a',TILES],['#a85d44',TILES],['#5a5a5e',TILES]],walls:['#e3ddd0','#b5745d','#d6c7ac','#c08a72']})
}

export const castle={
  id:'harridslevgaard',name:['Harridslevgaard','Schloss Harridslevgaard'],place:['Denmark','Dänemark'],spot:[10.1022,55.542],zero:17,dem:'harridslevgaard',usual:2025,seed:1606,reach:215,
  soil:{uGrass:'#759446',uDry:'#8a9a50',uSoil:'#82765a',uRock:'#7f7768',uTree:'#4a6030'},sun:[215,36],air:['#7fabd4','#dfe7ea'],haze:.00014,fade:[540,980],fields:.6,farthest:580,
  stages:[[2025,['Today','Heute'],['The Renaissance house with its red brick laid bare again, between the white wings of the 1800s.','Das Renaissancehaus mit wieder freigelegtem rotem Backstein zwischen den weißen Bauten des 19. Jahrhunderts.']]],
  home:[[6,6,-14],251,12,72],cover:[[5,7,-16],236,6,54],table:[0,-10,36,248],mini:{view:[[4,6,-13],248,24,80],foot:-1.5},
  sights:[
    [['Castle court','Schlosshof'],[6,6.5,-18],222,2,30],[['Stair tower','Treppenturm'],[9,11,-11],238,4,28],[['Gables of the gatehouse','Giebel am Torhaus'],[0,9,-28],250,6,28],[['Portal','Portal'],[-2.8,3,-32],352,3,15,0,[20,32]],
    [['Garden side','Gartenseite'],[18,6,-15],84,8,52,0,[110,34]],[['South gable','Südgiebel'],[16,8,4],160,8,40],[['Mill and lake','Mühle und See'],[-50,2,10],225,16,95],[['Castle and farm from the air','Schloss und Gutshof aus der Luft'],[0,0,-40],215,36,215]
  ],
  cuts:[],
  story:[
    ['The estate near Bogense on Funen is first named in 1231, in the land register of King Valdemar. A vaulted cellar older than the present house survives below it.','Das Gut bei Bogense auf Fünen wird 1231 im Erdbuch König Waldemars zuerst genannt. Unter dem heutigen Haus ist ein älterer gewölbter Keller erhalten.'],
    ['Breide Rantzau, a friend of King Christian IV, acquired it in 1589. He had the medieval castle pulled down and finished the present house in 1606.','Breide Rantzau, ein Freund König Christians IV., erwarb es 1589. Er ließ die mittelalterliche Burg abbrechen und vollendete 1606 das heutige Haus.'],
    ['Its court was once closed on all four sides. Christiane Hoppe rebuilt the castle in 1753 and replaced the south and west wings.','Der Hof war einst an allen vier Seiten geschlossen. Christiane Hoppe baute das Schloss 1753 um und ersetzte den Süd- und den Westflügel.'],
    ['The great hall on the upper floor is described as the largest in private hands in Denmark.','Der Rittersaal im Obergeschoss gilt als der größte in Privatbesitz in Dänemark.'],
    ['For a long time the walls were whitewashed. A restoration from 1963 to 1965 brought back the rooms of the Renaissance, and the red brick shows again.','Lange waren die Mauern weiß gekalkt. Eine Restaurierung von 1963 bis 1965 stellte die Räume der Renaissance wieder her, und heute zeigt sich wieder der rote Backstein.']
  ],
  themes:[],
  sources:[['Danske Herregårde: Harritslevgaard (Danish)','https://www.danskeherregaarde.dk/nutid/harritslevgaard'],['Kroneborg: Harritslevgård (Danish)','https://www.kroneborg.dk/281/harritslevg%C3%A5rd'],['OpenStreetMap','https://www.openstreetmap.org/copyright']],
  about:['The buildings, ponds and ways follow the outlines in OpenStreetMap. Heights, gables and windows of the court come from one photograph solved together with that plan, so they should be right to about half a metre. A drawing of 1887 shows the part of the court right of the stair tower. No free photograph was found of the garden side, the south gable and the portal. They are drawn after written descriptions and in the manner of the court, so their windows, the roofs of the privy towers and the portal are an estimate. The mill and the farm are simplified, the garden and most single trees are placed freely, and the rooms inside are not shown.','Gebäude, Teiche und Wege folgen den Umrissen in OpenStreetMap. Höhen, Giebel und Fenster des Hofes stammen aus einer Fotografie, die zusammen mit diesem Grundriss ausgewertet wurde, und dürften auf etwa einen halben Meter stimmen. Den Teil des Hofes rechts vom Treppenturm zeigt eine Zeichnung von 1887. Von Gartenseite, Südgiebel und Portal fand sich keine freie Fotografie. Sie sind nach Beschreibungen und in der Art des Hofes gezeichnet; ihre Fenster, die Dächer der Aborttürme und das Portal sind also geschätzt. Mühle und Wirtschaftshof sind vereinfacht, der Garten und die meisten einzelnen Bäume sind frei gesetzt, und die Innenräume sind nicht gezeigt.'],
  land,build
}
