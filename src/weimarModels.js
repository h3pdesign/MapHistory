import {box,column,cornice,dome,drum,gable,hip,back,pediment,put,rider,side,skirt,statue,ARCADE,ASHLAR,CASEMENT,FRENCH,LATTICE,ROSE,SHINGLES,WINDOWS} from './cityModel.js'
import {at,body,chimneys,four,lathe,look,lucarnes,move,pane,pane2,portico,scrolled} from './palaceParts.js'

// The great buildings of Weimar and the houses of its poets from 1775 to today, for src/weimar3d.js. `turn` is the direction in which the front
// looks, clockwise from north, `at` the middle of the frame. Ground plans are those of the land register, fronts follow photographs of
// today and of about 1900; heights are estimated from storeys and photographs. o.year chooses a state.
const CREAM=[.9,.85,.7],PALE=[.88,.86,.79],WHITE=[.93,.92,.88],YELLOW=[.9,.78,.44],OCHRE=[.84,.76,.6],ROSY=[.9,.83,.77],GREY=[.62,.61,.57],STONE=[.76,.7,.58],SALMON=[.78,.5,.4],RUST=[.62,.39,.31],BRICK=[.68,.38,.28],TREAD=[.7,.68,.62],GREEN=[.3,.45,.27],HELM=[.27,.3,.33]
const TILE=[.6,.33,.25],SLATE=[.32,.35,.39],DARK=[.25,.27,.29],LAWN=[.45,.56,.32],shingle=[.55,.53,.49]
/** A roof between two rectangles [a0, a1, b0, b1], the lower at y0 and the upper at y1. */
const slope=(m,f,p,y0,q,y1,ink)=>{const c=([a0,a1,b0,b1])=>[[a0,b1],[a1,b1],[a1,b0],[a0,b0]],u=c(p),v=c(q);for(let i=0;i<4;i++){const j=(i+1)%4;m.quad(put(f,...u[i],y0),put(f,...u[j],y0),put(f,...v[j],y1),put(f,...v[i],y1),ink,SHINGLES,Math.max(2,Math.round(Math.hypot(u[j][0]-u[i][0],u[j][1]-u[i][1])/1.6)),Math.max(1,Math.round((y1-y0)/1.2)))}}
/** A hipped roof whose ridge runs along the longer side. */
const hipped=(m,f,a0,a1,b0,b1,y,rise,ink)=>a1-a0>=b1-b0?hip(m,f,a0,a1,b0,b1,y,rise,ink,SHINGLES):hip(m,side(f),b0,b1,-a1,-a0,y,rise,ink,SHINGLES)
/** A bent roof: a steep part of height low, a flatter one of height up above it. */
const mansard=(m,f,a0,a1,b0,b1,y,low,up,ink)=>{const e=.5,i=low*.36;slope(m,f,[a0-e,a1+e,b0-e,b1+e],y,[a0+i,a1-i,b0+i,b1-i],y+low,ink);hipped(m,f,a0+i-.15,a1-i+.15,b0+i-.15,b1-i+.15,y+low,up,ink)}
/** Dormers on one side of a roof. */
const dorms=(m,g,a0,a1,n,b,y,ink=PALE,roof='slate',big=1)=>{for(let i=0;i<n;i++){const a=a0+(a1-a0)*(i+.5)/n,s=.75*big;box(m,g,a-s,a+s,b-2.4,b,y,y+1.7*big,ink,null);gable(m,side(g),b-2.6,b+.15,-a-s-.15,-a+s+.15,y+1.7*big,.6*big,roof,ink);pane(m,g,a-s*.62,a+s*.62,b+.05,y+.25,y+1.5*big,ink,CASEMENT)}}
/** A house of storeys with a hipped or bent roof, its dormers and chimneys. */
function home(m,f,[a0,a1,b0,b1],y,storeys,ink,{roof=TILE,trim=PALE,low=0,up=3,rise=5,dorm=0,stacks=[],big=1,behind=dorm}={}){
  const q=body(m,f,a0,a1,b0,b1,y,storeys,ink,{rise:0,trim,over:.45,roof})
  low?mansard(m,f,a0,a1,b0,b1,q,low,up,roof):hipped(m,f,a0-.5,a1+.5,b0-.5,b1+.5,q,rise,roof)
  const b=low?-.25:1.2,v=q+(low?.45:.7);if(dorm)dorms(m,f,a0+1,a1-1,dorm,b1-b,v,trim,roof,big);if(behind)dorms(m,back(f),-a1+1,-a0-1,behind,-b0-b,v,trim,roof,big)
  chimneys(m,f,stacks,q+1,q+(low?low+up:rise)+1.1);return q
}
/** The height of the ground under a part of a model that stands on a slope, or y where nobody knows it. */
const on=(o,g,y)=>o.ground?o.ground(g.x,g.z)+.4:y
const rows=(n,h,bay=2.6,kind=WINDOWS,first=kind)=>Array.from({length:n},(_,i)=>[h,i?kind:first,bay])
const strips=(m,f,list,b,y0,y1,ink=PALE,w=.35,out=.22)=>{for(const a of list)box(m,f,a-w,a+w,b-.1,b+out,y0,y1,ink)}
/** Frames of a door: posts, a lintel and a small gable. */
const door=(m,f,a,b,y,w,h,ink,rise=.8)=>{pane(m,f,a-w,a+w,b+.1,y,y+h,[.33,.24,.17]);strips(m,f,[a-w-.2,a+w+.2],b,y,y+h,ink,.2,.3);box(m,f,a-w-.5,a+w+.5,b-.1,b+.45,y+h,y+h+.35,ink);if(rise)pediment(m,side(f),b-.1,b+.5,-a-w-.6,-a+w+.6,y+h+.35,rise,'slate',ink,'plaster',.1)}
const tomb=(m,x,z,y,h)=>{for(let i=0;i<2;i++)drum(m,x,z,.09,.09,y,y+h,'gilt',4)}
/** An onion dome from radius r at y, with a cross. */
const onion=(m,x,z,r,y,ink,cross=1.6)=>{lathe(m,x,z,[[r*.8,y],[r*1.12,y+r*.45,ink],[r*1.16,y+r*.8,ink],[r*.95,y+r*1.3,ink],[r*.5,y+r*1.8,ink],[r*.14,y+r*2.3,ink],[.07,y+r*2.5,ink]],16);tomb(m,x,z,y+r*2.4,cross);box(m,{x,z,ux:1,uz:0},-.45*cross/1.6,.45*cross/1.6,-.05,.05,y+r*2.4+cross*.6,y+r*2.4+cross*.7,'gilt')}

export const weimar={
  // The palace: three wings of 1789 to 1803 under Goethe's eye, the open side to the south closed in 1913 and 1914. In 1775 a burnt ruin.
  palace:(m,_,h,y,o)=>{
    const f=look(o),s=[[4.6,ARCADE,4],[4.2,WINDOWS,4],[5.8,FRENCH,4],[3.4,WINDOWS,4]],ink=OCHRE,e=side(back(f)),n=back(f),w=side(f)
    if(o.year<1803){
      const high=o.year<1789?.72:.95;for(const [a0,a1,b0,b1] of [[-43,34,-52,-36],[10,44,-36,54],[-43,-29,-36,40]]){const t=y+18*high;for(const [c,d,p,q] of [[a0,a1,b1-1.2,b1],[a0,a1,b0,b0+1.2],[a0,a0+1.2,b0,b1],[a1-1.2,a1,b0,b1]])for(let i=0,k=Math.max(1,Math.round(Math.max(d-c,q-p)/9));i<k;i++){const u=d-c>q-p,l=u?(d-c)/k:(q-p)/k,v=o.year<1789?((i*7+c*3|0)%5)*1.1:0;box(m,f,...(u?[c+i*l,c+(i+1)*l,p,q]:[c,d,p+i*l,p+(i+1)*l]),y-skirt,t-Math.abs(v),[.66,.6,.5],[.5,.46,.4],ARCADE,4,4.6,y)}}
      return
    }
    // The east wing towards the river is two rooms deep, with a flat roof between its slopes.
    const roof=o.year<1914?SLATE:TILE,wing=(a0,a1,b0,b1,rise,flat)=>{const q=body(m,f,a0,a1,b0,b1,y,s,ink,{rise:0,trim:PALE,over:.9,roof});flat?(slope(m,f,[a0-.9,a1+.9,b0-.9,b1+.9],q,[a0+9,a1-9,b0+9,b1-9],q+rise,roof),pane2(m,f,a0+9,a1-9,b0+9,b1-9,q+rise,'lead')):hipped(m,f,a0-.9,a1+.9,b0-.9,b1+.9,q,rise,roof);return q}
    const q=wing(-43,33,-52,-35,6.4);body(m,f,10,33,-36,-25,y,s,ink,{rise:0,trim:PALE,over:.9,roof:'lead'});wing(10,44,-26,54,6.6,true)
    dorms(m,n,-31,41,11,50.4,q+.9,PALE,roof);dorms(m,e,-50,34,13,42.6,q+.9,PALE,roof);dorms(m,f,12,42,4,52.6,q+.9,PALE,roof);dorms(m,side(f),-32,52,11,-11.4,q+.9,PALE,roof);dorms(m,f,-28,8,6,-36.4,q+.9,PALE,roof)
    // Low west wing between two high corners.
    body(m,f,-43,-29,-35,38,y,[[4.6,ARCADE,4],[4.4,WINDOWS,4],[4.4,FRENCH,4]],ink,{rise:3.4,roof:SLATE});for(let i=0;i<6;i++)column(m,...at(back(w),-12+i*3,-27.6),.4,y+4.8,y+12.4,PALE,8);box(m,back(w),-13,4,-29,-27,y+3.9,y+4.8,PALE);box(m,back(w),-13,4,-29,-27,y+12.4,y+13.6,PALE)
    if(o.year<1914)wing(-43,-27,24,40,5);else{
      wing(-43,11,38,54,6.2);dorms(m,f,-41,9,8,52.4,q+.9,PALE,roof)
      box(m,f,-28,0,53,54.7,y,q+.4,ink,null,FRENCH,4,5.6,y+4.6);for(let i=0;i<8;i++)column(m,...at(f,-27.4+i*3.83,54.9),.62,y+5,q-1.3,PALE,10);box(m,f,-28.6,.6,53,55.8,q-1.3,q+.3,PALE);box(m,f,-20,-8,52,55,q+.3,q+2.4,PALE);strips(m,f,[-42,-38,-34,-30,2,6,10],54,y+4.8,q-1)
    }
    // Loggia of columns on the river side, portal in the north.
    pane(m,e,-26,0,44.12,y+8.8,y+14.4,'shade');for(let i=0;i<8;i++)column(m,...at(e,-25.4+i*3.55,44.9),.46,y+8.9,y+14.4,PALE,10);box(m,e,-26.4,.4,44,45.6,y+8,y+8.9,PALE);box(m,e,-26.4,.4,44,45.6,y+14.4,y+15.3,PALE);box(m,e,-26,0,43,44.6,y,y+8,ink,null,ARCADE,3.6,7.6,y)
    box(m,n,-9,9,51,53.2,y,y+9,ink,PALE,ARCADE,6,8.6,y);chimneys(m,f,[[-30,-44],[-8,-44],[14,-44],[27,0],[27,28],[-36,0]],q,y+h)
  },
  // The tower of the old castle, medieval below, slated storeys and a lantern of 1729 to 1732 above; the gatehouse called Bastille beside it.
  bastille:(m,_,h,y,o)=>{
    const f=look(o),[x,z]=at(f,-7.5,-2.5),st=[.68,.62,.5]
    lathe(m,x,z,[[5,y-skirt],[4.9,y+h*.4,st,ASHLAR,16],[5.5,y+h*.41,'slate'],[5.5,y+h*.44,DARK,ARCADE,16],[4.6,y+h*.46,DARK]],20)
    lathe(m,x,z,[[4.4,y+h*.46],[4.3,y+h*.57,HELM,LATTICE,8],[4.7,y+h*.575,DARK],[4.1,y+h*.585,DARK],[4,y+h*.7,HELM,LATTICE,8],[4.6,y+h*.71,'copper'],[4.8,y+h*.735,HELM],[4.9,y+h*.76,HELM],[3.6,y+h*.79,HELM],[2,y+h*.81,HELM],[1.9,y+h*.88,'copper',ARCADE,8],[2.5,y+h*.885,'copper'],[1.8,y+h*.92,'copper'],[.5,y+h*.95,'copper'],[.12,y+h*.96,'copper'],[.6,y+h*.972,'gilt'],[.1,y+h*.985,'gilt'],[.05,y+h,'gilt']],8)
    for(let i=0;i<4;i++){const g=move([f,side(f),back(f),side(back(f))][i],0,0),c={...g,x,z};box(m,c,-1.3,1.3,3.4,4.35,y+h*.655,y+h*.7,HELM);drum(m,...at(c,0,4.42),0,0,y,y,'gilt',3);pane(m,c,-.95,.95,4.42,y+h*.66,y+h*.692,'gilt',ROSE)}
    const s=rows(3,3.7,2.8),k={roof:SLATE,trim:SALMON,rise:6},ink=GREY,g=move(f,-6.5,9);home(m,{...g},[-6,6,-7.6,8],y,s,ink,{...k,dorm:2});home(m,f,[8,21,-7,6],y,s,ink,{...k,dorm:3});home(m,f,[-1,9,-4.4,4.6],y,rows(2,3.7,2.8),ink,{...k,rise:4})
    for(const [c,b] of [[move(f,14.5,0),6.1],[back(move(f,14.5,0)),7.1],[g,8.1]]){box(m,c,-3,3,b-3,b,y+11.1,y+12.6,ink);gable(m,side(c),b-6,b,-3.2,3.2,y+12.6,4.4,SLATE,ink);pane(m,c,-.6,.6,b+.06,y+12.8,y+14.4,SALMON,CASEMENT)}
    door(m,g,0,8,y,1.5,3.6,SALMON,1)
  },
  // The library: the Green Palace of 1562 in the dress of 1761 to 1766, with the round tower of the town wall. Burnt in 2004, open again in 2007.
  library:(m,_,h,y,o)=>{
    const f=look(o),s=[[4.4,0,30],[5,WINDOWS,4.1],[4,WINDOWS,4.1]],ink=ROSY,wall=o.year<1761?CREAM:ink,q=home(m,f,[-20.2,20.2,-7.2,7.4],y,s,wall,{roof:SLATE,trim:WHITE,low:3.8,up:2.4,dorm:9,behind:9,big:1.15})
    for(const g of [f,back(f)]){strips(m,g,[-19.8,-12,-4,4,12,19.8],7.4,y+4.6,q-.8,WHITE,.45,.18);for(let i=0;i<8;i++){const a=(i-3.5)*4.1;pediment(m,side(g),7.3,7.75,-a-1.1,-a+1.1,y+8.6,.7,'slate',WHITE,'plaster',.1);for(const [v,t] of [[1.7,.9],[5.8,2.5],[10.4,1.9]])pane(m,g,a-.8,a+.8,7.47,y+v,y+v+t,WHITE,CASEMENT,1,2)}}
    door(m,f,-4,7.4,y,1,2.9,WHITE);door(m,f,14,7.4,y,1,2.9,WHITE)
    if(o.year>=1805){home(m,f,[20.4,31.4,-7,6.8],y,rows(4,3.2,2.7),CREAM,{roof:SLATE,rise:3,dorm:2});const [x,z]=at(f,35.8,-4.4);lathe(m,x,z,[[5.8,y-skirt],[5.7,y+17,PALE,WINDOWS,12],[6.2,y+17.4,WHITE],[3.4,y+19.6,SLATE],[0,y+21.4,SLATE]],24)}
    else{const [x,z]=at(f,35.8,-4.4);lathe(m,x,z,[[5.8,y-skirt],[5.7,y+12,STONE,ASHLAR,12],[0,y+17,SLATE]],20)}
  },
  // Fürstenhaus, 1770 to 1774, seat of the court after the fire, now the university of music; its columns came in 1889.
  princes:(m,_,h,y,o)=>{const f=look(o),q=home(m,f,[-32,32,-10,8.6],y,[[4.8,WINDOWS,3.2],[4.8,FRENCH,3.2],[4,WINDOWS,3.2]],CREAM,{trim:WHITE,low:3.6,up:3,dorm:16,behind:12,stacks:[[-20,0],[6,0],[22,0]]});strips(m,f,[-31.4,-22,-12.6,12.6,22,31.4],8.6,y+4.9,q-.8,WHITE,.5);if(o.year>=1889){for(let i=0;i<4;i++)box(m,f,-10+i*6.67-.9,-10+i*6.67+.9,8.5,11,y-1,y+4.8,CREAM);box(m,f,-11.6,11.6,8.4,11.2,y+4.4,y+5,WHITE);for(let i=0;i<6;i++)column(m,...at(f,-10.4+i*4.16,10.2),.56,y+5,q-.9,STONE,12);box(m,f,-11.6,11.6,8.4,11.2,q-.9,q+.3,WHITE);pane(m,f,-11.6,11.6,11.2,q+.3,q+1.4,WHITE,ARCADE,20,1);pane(m,back(f),-11.6,11.6,-10.9,q+.3,q+1.4,WHITE);for(let i=0;i<6;i++){const [x,z]=at(f,-10.8+i*4.32,11);lathe(m,x,z,[[.35,q+.3],[.35,q+1.5,WHITE],[.6,q+2.1,WHITE],[.2,q+2.7,WHITE]],8)}}door(m,f,0,o.year>=1889?8.7:8.6,y,1.2,3.4,STONE);door(m,f,-22,8.6,y,.9,2.8,STONE);door(m,f,22,8.6,y,.9,2.8,STONE)},
  // Wittumspalais, 1767, the house of Duchess Anna Amalia and her round table.
  widow:(m,_,h,y,o)=>{const f=look(o),k={trim:SALMON,roof:RUST,low:3.6,up:2.2};home(m,f,[-1.8,15.4,5,12.4],y,[[5,FRENCH,2.9]],YELLOW,{...k,dorm:5});home(m,f,[-15.4,-1.8,1,12.6],y,[[4.6,FRENCH,2.7],[4,FRENCH,2.7]],YELLOW,{...k,dorm:4,stacks:[[-9,6]]});home(m,f,[-15.2,-6.8,-13,1.4],y,[[4.6,WINDOWS,2.7],[3.6,WINDOWS,2.7]],YELLOW,{...k,dorm:0});door(m,f,-4,12.6,y,.9,3,SALMON)},
  // The stables, 1873 to 1878, and the riding house of the court.
  stables:(m,_,h,y,o)=>{
    const f=look(o),s=[[5.4,ARCADE,3.8],[4.6,LATTICE,3.8]],k={rise:3,roof:SLATE,trim:STONE};const q=body(m,f,-37,37,-6,6,y,s,CREAM,k);box(m,f,-36.8,36.8,5.9,6.2,y,y+4.9,SALMON,null,ARCADE,3.8,5,y)
    for(const [a,l,t] of [[-37,6.5,0],[0,5.6,1.6],[37,6.5,0]]){const p=body(m,f,a-l,a+l,-7.4,7.6,y,[[5.4,a?ASHLAR:ARCADE,a?2:9],[5+t,LATTICE,4]],CREAM,{rise:0,trim:STONE,roof:SLATE});slope(m,f,[a-l-.4,a+l+.4,-7.8,8],p,[a-l+1.6,a+l-1.6,-5.8,6],p+2.6,SLATE);slope(m,f,[a-l+1.6,a+l-1.6,-5.8,6],p+2.6,[a-l+3.4,a+l-3.4,-4,4.2],p+3.7,SLATE);pane2(m,f,a-l+3.4,a+l-3.4,-4,4.2,p+3.7,SLATE);for(const g of [f,back(f)])pane(m,g,g===f?a-l+3.4:-a-l+3.4,g===f?a+l-3.4:-a+l-3.4,g===f?4.2:4,p+3.7,p+4.4,DARK,LATTICE,8,1)}
    for(const e of [-1,1])body(m,f,e<0?-43:24,e<0?-30:37,-50,-7,y,[[5.4,ARCADE,3.8],[4,WINDOWS,3.4]],CREAM,k)
  },
  riding:(m,_,h,y,o)=>{const f=look(o);home(m,f,[-13.4,17.4,-8.6,8.6],y,[[8,ARCADE,4.4]],CREAM,{rise:6,dorm:4});home(m,f,[-17.3,-13.4,-6.8,7.7],y,rows(2,3.6),CREAM,{rise:3})},
  // Bertuch's house, 1780 to 1803: publisher, maker of flowers of silk, owner of the first map office. A long front of three parts.
  bertuch:(m,_,h,y,o)=>{const f=look(o),q=home(m,f,[-25,25,-4,7.4],y,[[4,WINDOWS,2.9],[4.2,FRENCH,2.9],[3.4,WINDOWS,2.9]],CREAM,{rise:4.6,dorm:6,trim:WHITE});if(o.year>=1803){const [x,z]=at(f,-15.4,-4);drum(m,x,z,4.6,4.6,y-skirt,q-1,CREAM,18,WINDOWS,9,3,y);drum(m,x,z,4.9,.6,q-1,q+1.4,SLATE,18)}pediment(m,side(f),5,7.8,-4.6,4.6,q,2.2,'slate',WHITE,'relief');door(m,f,0,7,y,1.3,3.2,STONE,0)},
  // Goethe's House on the Frauenplan, 1707 to 1709: a long front, bent at both ends to follow the street, a yard and a house at the back towards the garden.
  goethe:(m,_,h,y,o)=>{
    const f=look(o),k={trim:SALMON,roof:RUST,low:3.4,up:2.2},ink=[.93,.88,.66],s=[[3.9,FRENCH,2.55],[3.7,FRENCH,2.55]]
    const q=home(m,f,[-10.2,10.6,-5.6,5.6],y,s,ink,{...k,dorm:4,stacks:[[-5,-1],[4,-1]]})
    const l=move(f,-13.6,-.3),r=move(f,13.6,-.6);home(m,l,[-3.4,4,-5.2,5],y,s,ink,{...k,dorm:1,behind:0});home(m,r,[-3.6,3.8,-5,5],y,s,ink,{...k,dorm:1,behind:0})
    door(m,f,0,5.6,y+.6,.95,3,SALMON,.9);for(let i=0;i<3;i++)box(m,f,-2-(3-i)*.3,2+(3-i)*.3,5.6,7.4-i*.4,y-1,y+.2*(i+1),TREAD);for(const a of [-13,14])door(m,f,a,5.1,y,1.3,3.2,SALMON,0)
    // The yard with its passages, the study and the library in the house behind.
    home(m,f,[-8.6,21,-15,-10.4],y,[[3.2,WINDOWS,2.6],[2.6,WINDOWS,2.6]],YELLOW,{...k,low:2.8,up:1.6,dorm:0,behind:6});for(const a of [-14,-1.6,12.5])home(m,f,[a-2.2,a+2.2,-11,-5],y,[[3.2,WINDOWS,2.6],[2.8,WINDOWS,2.6]],YELLOW,{roof:RUST,rise:1.8,trim:SALMON})
  },
  // Schiller's House on the Esplanade, 1777; the poet bought it in 1802 and died there in 1805.
  schiller:(m,_,h,y,o)=>{
    const f=look(o),frame=[.47,.56,.53],w=[[3.2,WINDOWS,40],[3.5,WINDOWS,40]],q=home(m,f,[-8.4,8.4,-4.1,4.1],y,w.map(([a])=>[a,0,3]),YELLOW,{trim:frame,roof:SLATE,low:2.8,up:1.5,stacks:[[-4.6,-1],[5,-1]]})
    box(m,f,-2.7,2.7,-1,4.35,q-1,q+2.9,YELLOW);gable(m,side(f),-2,4.7,-3.1,3.1,q+2.9,1.9,SLATE,YELLOW);pane(m,f,-.4,.4,4.42,q+3.4,q+4,frame,CASEMENT);strips(m,f,[-8.2,-2.6,2.6,8.2],4.35,y+.6,q-.4,YELLOW,.22,.12)
    for(const [n,lo] of [[0,1.05],[1,4.2],[2,7.3]])for(const a of n===2?[-1.05,1.05]:[-7,-4.7,-1.05,1.05,4.7,7]){if(!n&&a===-4.7)continue;const b=Math.abs(a)<2?4.4:4.16;pane(m,f,a-.5,a+.5,b,y+lo,y+lo+1.55,frame,CASEMENT);if(n<2)for(const e of [-1,1]){const c=a+e*.86;pane(m,f,c-.3,c+.3,b+.04,y+lo,y+lo+1.55,GREY)}}
    for(const a of [-6.6,-4.6,4.6,6.6]){dorms(m,f,a-.5,a+.5,1,3.8,q+.4,frame,SLATE,.9)}door(m,f,-4.7,4.1,y,.6,2.3,frame,0);for(const a of [-6,-2,2,6])for(const v of [1.1,4.3])pane(m,back(f),a-.5,a+.5,4.16,y+v,y+v+1.5,frame,CASEMENT)
    home(m,f,[-14.4,-4.4,-11.2,-4.2],y,rows(2,2.7,2.4),YELLOW,{roof:SLATE,rise:2.4,trim:frame})
  },
  // Goethe's garden house by the Ilm, a present of the duke in 1776.
  garden:(m,_,h,y,o)=>{const f=look(o),q=y+5.6,g=move(f,0,0);box(m,f,-5.9,5.9,-3.95,3.95,y-skirt,q,WHITE);hipped(m,f,-6.3,6.3,-4.3,4.3,q,5.4,shingle);for(const c of [f,back(f)])for(const v of [.9,3.6])for(const a of [-3.7,0,3.7])pane(m,c,a-.42,a+.42,4,y+v,y+v+1.25,GREEN,CASEMENT);for(const c of [side(f),side(back(f))])for(const v of [.9,3.6])for(const a of [-1.8,1.8])pane(m,c,a-.42,a+.42,5.95,y+v,y+v+1.25,GREEN,CASEMENT);for(let i=0;i<9;i++)box(m,f,-5.6+i*1.4-.04,-5.6+i*1.4+.04,3.95,4.08,y+.2,y+4.8,shingle);for(let i=0;i<6;i++)box(m,f,-5.7,5.7,3.95,4.08,y+.5+i*.8,y+.56+i*.8,shingle);dorms(m,f,-2,2,1,2.9,q+1,WHITE,shingle,.8);chimneys(m,g,[[0,0]],q+4,q+6.3)},
  // The town church where Herder preached: a hall of 1498 to 1500 under one steep roof, changed inside and out from 1735 to 1745. Hit by bombs in 1945, whole again in 1953.
  church:(m,_,h,y,o)=>{
    const f=look(o),mid=move(f,0,-1.6),q=y+13,ink=WHITE;box(m,mid,-24,17,-10.4,10.4,y-skirt,q,ink);cornice(m,mid,-24,17,-10.4,10.4,q-.6,.4,.6,ink)
    const p=(a,b,v)=>put(mid,a,b,v),R=16.6;m.quad(p(-24.4,11,q),p(17.4,11,q),p(13.4,0,q+R),p(-23.6,0,q+R),SLATE,SHINGLES,26,14);m.quad(p(17.4,-11,q),p(-24.4,-11,q),p(-23.6,0,q+R),p(13.4,0,q+R),SLATE,SHINGLES,26,14);m.tri(p(17.4,11,q),p(17.4,-11,q),p(13.4,0,q+R),SLATE);m.tri(p(-24.4,-11,q),p(-24.4,11,q),p(-23.6,0,q+R),ink)
    for(const g of [mid,back(mid)])for(let i=0;i<6;i++){const a=(g===mid?1:-1)*(-24+i*8.2);box(m,g,a-.6,a+.6,10.3,12.6,y-skirt,y+6,ink);box(m,g,a-.55,a+.55,10.3,11.6,y+6,y+10.4,ink);if(i<5){const c=a+(g===mid?4.1:-4.1);pane(m,g,c-.8,c+.8,10.46,y+8,y+11.4,'dark',CASEMENT);pane(m,g,c-.8,c+.8,10.46,y+4.6,y+6.6,'dark',CASEMENT);pane(m,g,c-.8,c+.8,10.46,y+1.2,y+3.2,i%2?GREEN:'dark',i%2?0:CASEMENT);for(const [k,v] of [[-2,3],[1.6,6]])dorms(m,g,c+k-.4,c+k+.4,1,10-v*.55,q+v,SLATE,SLATE,.55)}}
    // The choir with five sides of an octagon, lower than the nave, a sacristy beside it.
    const [x,z]=at(mid,18.2,0),n=8,c={x,z},a0=Math.PI/8,pt=(i,r,v)=>{const t=a0+i*Math.PI/4;return put({...mid,x,z},r*Math.cos(t),r*Math.sin(t),v)};for(let i=0;i<n;i++){m.quad(pt(i+1,7.2,y-skirt),pt(i,7.2,y-skirt),pt(i,7.2,q),pt(i+1,7.2,q),ink);m.tri(pt(i+1,7.7,q),pt(i,7.7,q),[c.x,q+9,c.z],SLATE,SHINGLES);const t=a0+(i+.5)*Math.PI/4,u={...mid,x:c.x,z:c.z,ux:mid.ux*Math.cos(t-Math.PI/2)-mid.uz*Math.sin(t-Math.PI/2),uz:mid.uz*Math.cos(t-Math.PI/2)+mid.ux*Math.sin(t-Math.PI/2)};if(Math.cos(t)>-.2)pane(m,u,-.9,.9,6.72,y+4,y+11,'dark',LATTICE,1,1);const [bx,,bz]=pt(i,7.6,0);box(m,{...u,x:bx,z:bz},-.7,.7,-.7,.7,y-skirt,y+10,ink)}
    home(m,f,[14.6,22,6,12],y,[[4.4,WINDOWS,2.4],[3.6,WINDOWS,2.4]],ink,{roof:SLATE,low:2.6,up:1.2,dorm:1,trim:PALE});home(m,f,[15,20.4,-12,-7],y,[[4.4,WINDOWS,2.4],[2.4,WINDOWS,2.4]],ink,{roof:SLATE,rise:2.4,trim:PALE})
    // The west tower with its slim spire, a turret on the ridge.
    const t=move(f,-22.4,-1),T=y+h*.55;box(m,t,-4.6,4.6,-4.7,4.7,y-skirt,T,ink);for(const g of four(t)){pane(m,g,-.8,.8,4.76,T-6,T-2,'dark',LATTICE);m.quad(put(g,-4.9,5,T),put(g,4.9,5,T),put(g,1.9,2.6,T+4.5),put(g,-1.9,2.6,T+4.5),SLATE,SHINGLES,6,4)}cornice(m,t,-4.6,4.6,-4.7,4.7,T-.5,.3,.5,ink);lathe(m,t.x,t.z,[[3.5,T+3],[2.4,T+h*.12,SLATE],[.12,y+h-1.4,SLATE],[.5,y+h-1,'gilt'],[.05,y+h,'gilt']],8)
    const [rx,rz]=at(mid,11.6,0);lathe(m,rx,rz,[[1.3,q+R-2],[1.2,q+R+3.4,DARK,LATTICE,8],[1.6,q+R+3.7,SLATE],[1.1,q+R+4,SLATE],[1.1,q+R+6.4,DARK,ARCADE,8],[1.5,q+R+6.7,SLATE],[.1,q+R+16.5,SLATE],[.35,q+R+16.8,'gilt'],[.05,q+R+18,'gilt']],8)
  },
  // St James, 1712 and 1713: court church after the palace fire; Goethe was married here in 1806, Schiller first buried in its yard.
  jacob:(m,_,h,y,o)=>{const f=look(o),k={roof:SLATE,trim:STONE,low:3.2,up:2.2};const q=home(m,f,[-9.4,12.4,-6,6],y,[[8.6,ARCADE,4.2]],CREAM,{...k,dorm:3});strips(m,f,[-9,-4.6,0,4.6,9,12],6,y+.6,q-.6,YELLOW,.4,.2);home(m,f,[-16,-9.4,-4.2,4.2],y,[[8,ARCADE,4]],CREAM,{...k,dorm:1});home(m,f,[15.6,21.6,-6.4,3],y,[[4.4,WINDOWS,3]],YELLOW,{roof:SLATE,rise:2.8});const t=move(f,14,0),T=y+17;box(m,t,-3.1,3.1,-3.1,3.1,y-skirt,T,CREAM);for(const g of four(t)){pane(m,g,-.8,.8,3.15,T-4.6,T-1.4,STONE,LATTICE);strips(m,g,[-2.8,2.8],3.1,y+8,T-.6,YELLOW,.3,.15)}cornice(m,t,-3.1,3.1,-3.1,3.1,T-.5,.4,.6,STONE);lathe(m,t.x,t.z,[[3.6,T],[2.7,T+1.4,SLATE],[2.5,T+4,SLATE,LATTICE,8],[2.9,T+4.3,SLATE],[1.2,T+6.2,SLATE],[.1,y+h-1,SLATE],[.35,y+h-.7,'gilt'],[.05,y+h,'gilt']],8)},
  // Sacred Heart, 1888 to 1891 by Max Meckel, after the cathedral of Florence.
  heart:(m,_,h,y,o)=>{
    const f=look(o),ink=[.79,.77,.7],g=side(f),q=y+15;box(m,f,-4.9,4.9,-10,17.4,y-skirt,q,ink,null,LATTICE,4.6,15,y+1);gable(m,g,-10,17.8,-5.3,5.3,q,6,SLATE,ink,SHINGLES);for(const e of [-1,1]){const a=e<0?[-7.8,-4.9]:[4.9,7.8];box(m,f,...a,-10,16.6,y-skirt,y+8,ink,null,LATTICE,4.6,8,y);m.quad(...(e>0?[put(f,8.1,17,y+8),put(f,8.1,-10,y+8),put(f,4.8,-10,y+11),put(f,4.8,17,y+11)]:[put(f,-8.1,-10,y+8),put(f,-8.1,17,y+8),put(f,-4.8,17,y+11),put(f,-4.8,-10,y+11)]),SLATE,SHINGLES,14,3);for(let i=0;i<5;i++)box(m,f,e*8.4-.5,e*8.4+.5,-8+i*5.8,-7+i*5.8,y-skirt,y+8.6,ink)}
    box(m,f,-12.2,12.2,-7.4,2.2,y-skirt,q-1,ink,null,LATTICE,4.6,14,y+1);gable(m,f,-12.4,12.4,-7.8,2.6,q-1,5.6,SLATE,ink,SHINGLES);const [x,z]=at(f,0,-13);drum(m,x,z,5.6,5.6,y-skirt,y+12,ink,14,LATTICE,9);drum(m,x,z,6,0,y+12,y+16.4,SLATE,14)
    const [cx,cz]=at(f,0,-2.6);lathe(m,cx,cz,[[5.4,q],[5.4,q+8.6,ink,LATTICE,8],[5.9,q+9,PALE],[5.3,q+11.6,SLATE],[3.8,q+14.4,SLATE],[1.5,q+16.2,SLATE],[1.1,q+16.3,'copper'],[1.1,q+18.4,'copper',ARCADE,8],[1.3,q+18.6,'copper'],[.1,q+21,'copper'],[.06,q+22.6,'gilt']],8)
    pane(m,f,-1.8,1.8,17.55,y+9.6,y+13.2,'dark',ROSE);pane(m,f,-1.2,1.2,17.55,q+.6,q+3.4,'dark',LATTICE,3,1);const p=side(f);box(m,f,-3,3,17,19.2,y-skirt,y+4.6,ink);gable(m,p,16,19.6,-3.3,3.3,y+4.6,3.8,SLATE,ink);pane(m,f,-1.3,1.3,19.28,y,y+4.8,[.5,.36,.22],ARCADE)
    const t=move(f,-12.4,14.4),T=y+h-3;box(m,t,-3.4,3.4,-3.4,3.4,y-skirt,T,ink);cornice(m,t,-3.4,3.4,-3.4,3.4,T-1.2,.7,1.2,PALE);for(const v of [y+9,y+18])cornice(m,t,-3.4,3.4,-3.4,3.4,v,.15,.3,PALE);for(const c of four(t)){pane(m,c,-1.1,1.1,3.46,T-9,T-3,'dark',LATTICE);pane(m,c,-.6,.6,3.46,y+10,y+13,'dark',LATTICE);pane(m,c,-3.9,3.9,4,T,T+1,PALE,ARCADE,10,1);drum(m,...at(c,3.7,3.7),.4,.1,T,y+h,PALE,6)}pane2(m,t,-3.4,3.4,-3.4,3.4,T,'lead')
  },
  // The theatre. Goethe led that of 1779, which burnt in 1825; its successor stood until 1907. In the house of 1908 the National Assembly met from February to August 1919.
  theatre:(m,_,h,y,o)=>{
    const f=look(o),ink=[.86,.8,.67],s=[[6,ASHLAR,3],[7,FRENCH,6],[3.6,WINDOWS,4]]
    if(o.year<1908){const old=o.year<1825,l=old?20:22.5,w=old?10:12,c=move(f,-13,4),q=home(m,c,[-w-6,w+6,-l,l],y,old?[[4.2,WINDOWS,3],[4,WINDOWS,3]]:[[4.4,WINDOWS,3.2],[4.6,WINDOWS,3.2],[2,WINDOWS,3.2]],old?CREAM:PALE,{rise:old?7:6,dorm:2,trim:WHITE,roof:old?TILE:RUST});if(!old){box(m,c,-6,6,l-1,l+.6,y,q,PALE);for(const i of [-3.4,0,3.4])for(const v of [4.9])pane(m,c,i-.8,i+.8,l+.65,y+v,y+v+2.6,WHITE,CASEMENT);pediment(m,side(c),l-4,l+1.2,-6.4,6.4,q,2.4,'slate',WHITE,'relief')}for(const a of [-3.4,0,3.4])door(m,c,a,l+(old?0:.6),y,.9,2.8,SALMON,0);return}
    const c=move(f,-13,0);body(m,f,-31,5,24,44.6,y,[[5,ASHLAR,3],[8.6,0,9]],ink,{rise:0,roof:'lead'});for(const e of [-1,1]){pane(m,c,e*15-1.3,e*15+1.3,44.75,y+6.6,y+10.4,WHITE,CASEMENT,2,3);pane(m,c,e*15-1.1,e*15+1.1,44.75,y+1.4,y+3.4,WHITE,CASEMENT,2,1);hip(m,side(c),24,42,e*15-3.4,e*15+3.4,y+13.6,1.8,TILE,SHINGLES);pane(m,c,e*15-3.2,e*15+3.2,44.8,y+13.6,y+14.6,GREY,LATTICE,8,1)}
    const q=y+17.4;body(m,c,-11.6,11.6,0,45.4,y,s,ink,{rise:0});gable(m,side(c),0,46,-12.4,12.4,q,7.2,TILE,ink,SHINGLES);cornice(m,c,-11.8,11.8,44,45.6,q-.7,.7,.9,PALE);pediment(m,side(c),44.6,46.2,-12.5,12.5,q+.1,7.2,TILE,ink,ink,.2);pane(m,c,-2.8,2.8,46.05,q+1.7,q+4.2,GREY,ARCADE,3,1)
    for(let i=0;i<6;i++){const a=-10.6+i*4.24;box(m,c,a-.65,a+.65,45.3,46,y+6.4,q-.8,PALE);if(i<5){pane(m,c,a+1.2,a+3.04,45.5,y+6.8,y+11.6,WHITE,CASEMENT,2,3);pane(m,c,a+1.3,a+2.94,45.5,y+13.4,y+15.4,WHITE,CASEMENT,1,1)}}
    for(let i=0;i<6;i++)column(m,...at(c,-10.6+i*4.24,49),.6,y+.6,y+5.2,ink,10);box(m,c,-11.6,11.6,45,50,y+5.2,y+5.9,PALE);pane(m,c,-11.6,11.6,50,y+5.9,y+6.9,GREY,LATTICE,20,1);for(let i=0;i<4;i++)box(m,c,-12-(4-i)*.4,12+(4-i)*.4,45,52-i*.4,y-1,y+.15*(i+1),TREAD);for(let i=0;i<5;i++)pane(m,c,-10.6+i*4.24+1.1,-10.6+i*4.24+3.14,45.5,y+.6,y+4.4,[.55,.28,.16])
    // Stage house and workshops, renewed after the bombs of 1945.
    body(m,f,-32,31,-39,4,y,[[5,WINDOWS,4],[5,WINDOWS,4],[3.6,WINDOWS,4]],PALE,{rise:0,roof:'lead'});body(m,f,-26,2,-32,0,y,[[14,0,4],[h-14,0,4]],PALE,{rise:4,roof:'lead'});body(m,f,-21,22,-47,-39,y,rows(3,3.6,3.4),PALE,{rise:0,roof:'lead'})
  },
  // Goethe and Schiller by Ernst Rietschel, 1857: two figures of bronze, one wreath.
  poets:(m,_,h,y,o)=>{const f=look(o);for(let i=0;i<4;i++)box(m,f,-5.4+i*.9,5.4-i*.9,-4.6+i*.8,4.6-i*.8,y-1,y+.22*(i+1),[.6,.5,.44]);box(m,f,-1.7,1.7,-1.25,1.25,y+.88,y+h*.5,[.5,.36,.31]);cornice(m,f,-1.7,1.7,-1.25,1.25,y+h*.5-.5,.25,.5,[.5,.36,.31]);const turn=(180-o.turn)*Math.PI/180;for(const e of [-1,1])statue(m,...at(f,e*.62,0),y+h*.5,h*.5,'bronze',{turn,fine:true});const [x,z]=at(f,0,.35);drum(m,x,z,.24,.24,y+h*.74,y+h*.78,'copper',10)},
  // Town Hall, 1841, after the fire of 1837; before it a hall of 1583 with a gable.
  townhall:(m,_,h,y,o)=>{
    const f=look(o),ink=WHITE;if(o.year<1841){if(o.year>=1838)return;const q=body(m,f,-13,13,-8,10,y,[[4.6,ARCADE,3.6],[3.8,WINDOWS,3],[3.6,WINDOWS,3]],STONE,{rise:0});gable(m,f,-13.4,13.4,-8.4,10.4,q,8,TILE,STONE,SHINGLES);scrolled(m,move(f,0,9.8),5.4,q,8.6,STONE,RUST);const [x,z]=at(f,0,1);lathe(m,x,z,[[1.8,q+6],[1.8,q+11,STONE,ARCADE,8],[2.1,q+11.3,SLATE],[1.2,q+13.4,SLATE],[0,q+18,SLATE]],8);return}
    const q=body(m,f,-15.6,15.8,-8,10.8,y,[[5,LATTICE,3.4],[5.4,LATTICE,3.4],[4.6,LATTICE,3.4]],ink,{rise:4.6,roof:SLATE,trim:ink});strips(m,f,Array.from({length:10},(_,i)=>-15.4+i*3.44),10.8,y+.6,q+.7,ink,.2,.3);pane(m,f,-15.8,16,11.1,q-.1,q+.9,ink,LATTICE,26,1)
    box(m,f,-3.6,3.6,10.6,14,y-skirt,y+5.2,ink,TREAD,ARCADE,2.4,5,y);pane(m,f,-3.6,3.6,14,y+5.2,y+6.2,ink,LATTICE,10,1);home(m,f,[-15,-4,-11,-8],y,rows(4,3.5),PALE,{rise:1.2})
    // The middle with the clock and the open top.
    const c=move(f,0,8.4);box(m,c,-5.2,5.2,-3,2.7,q-.4,q+4.6,ink);for(const i of [-3.5,3.5])pane(m,c,i-1,i+1,2.76,q+1,q+3.4,'dark',LATTICE,2,1);pane(m,c,-1.2,1.2,2.78,q+.8,q+3.2,[.2,.3,.5],ROSE);cornice(m,c,-5.2,5.2,-3,2.7,q+4.4,.3,.4,ink);for(const g of [c,back(c)])pane(m,g,-5.4,5.4,g===c?3:3.3,q+4.8,q+5.8,ink,LATTICE,10,1)
    const T=q+4.6;box(m,c,-1.9,1.9,-1.9,1.9,T,T+6.4,ink);for(const g of four(c)){pane(m,g,-1,1,1.95,T+1,T+5.4,'dark',LATTICE);pane(m,g,-2.1,2.1,2.1,T+6.4,T+7.4,ink,LATTICE,4,1)}for(const i of [-1,1])for(const j of [-1,1])drum(m,...at(c,i*1.9,j*1.9),.35,.15,T,T+9.2,ink,6)
  },
  // The Stadthaus on the Market, 1526 to 1547, with green tracery on its gable, and next to it the two houses built in 1549, in one of which Cranach the Elder died in 1553. The Stadthaus burnt in 1945 and got its front back by 1970.
  market:(m,_,h,y,o)=>{
    const f=look(o),q=y+8.4;if(o.year<1945||o.year>=1970){
      box(m,f,-10.5,10.5,-3,14,y-skirt,q,CREAM);gable(m,f,-10.5,10.5,2,14.4,q,6.4,RUST,CREAM,SHINGLES);home(m,f,[-10,8,-14,-3],y,[[4.4,WINDOWS,3],[4,WINDOWS,3]],CREAM,{rise:5});const g=move(f,-3.4,14)
      for(let i=0;i<5;i++){const s=7-i*1.45,t=q+i*2.05;box(m,g,-s,s,-.5,.1,t,t+2.05,CREAM);box(m,g,-s-.2,s+.2,-.6,.22,t+1.85,t+2.05,GREEN);const n=Math.max(1,Math.round(s*1.1));for(let k=0;k<=n;k++)box(m,g,-s+2*s*k/n-.09,-s+2*s*k/n+.09,.1,.2,t,t+1.9,GREEN);if(i<4)for(const e of [-1,1]){const [x,z]=at(g,e*(s-.72),-.2);drum(m,x,z,.7,.7,t+2.05,t+2.9,CREAM,10);dome(m,x,z,.72,t+2.9,.6,GREEN,10)}}statue(m,...at(g,0,-.2),q+10.3,1.6,'copper',{fine:false})
      for(const a of [-3.4,0,-6.8])pane(m,g,a+3.4-.95,a+3.4+.95,.24,q+.3,q+1.7,GREEN,CASEMENT,2,1)
      for(const a of [-8,-4.8,-1.6,1.8,6.6])pane(m,f,a-(a>5?1.6:1.05),a+(a>5?1.6:1.05),14.06,y+5,y+6.9,GREEN,CASEMENT,a>5?3:2,1);for(const a of [-8.4,-5.6,2.2])pane(m,f,a-.8,a+.8,14.06,y+1.2,y+3.2,GREEN,CASEMENT);box(m,f,-10.6,10.6,13.9,14.12,q-.3,q,GREEN);box(m,f,-10.6,10.6,13.9,14.12,y+4,y+4.2,GREEN);strips(m,f,[-10.3],14,y,q,GREEN,.3,.1);pane(m,f,-2.6,-.6,14.08,y,y+3.4,GREEN,ARCADE);pane(m,f,5.6,7.4,14.08,y,y+3.4,GREEN,LATTICE)
    }
    const c=move(f,20.2,0),p=y+13.4;box(m,c,-9.6,9.6,1,14,y-skirt,p,GREY);gable(m,c,-9.6,9.6,.6,14.5,p,5.6,SLATE,GREY,SHINGLES);home(m,c,[-9.2,9.2,-9,1],y,rows(3,3.6),PALE,{rise:3.4,roof:SLATE});for(const v of [4.6,8.6,13])box(m,c,-9.7,9.7,13.9,14.25,y+v,y+v+.35,SALMON)
    for(const a of [-7.6,-5,-2.4,2.4,5,7.6])for(const v of [6,10])pane(m,c,a-.85,a+.85,14.08,y+v,y+v+2,SALMON,CASEMENT,2,1);for(const a of [-7,-2.3,2.3,7]){pane(m,c,a-1.35,a+1.35,14.12,y+.2,y+4.1,SALMON,ARCADE);strips(m,c,[a-1.7,a+1.7],14,y,y+4.4,SALMON,.22,.35)}
    for(const e of [-1,1]){const g=move(c,e*6.4,14);box(m,g,-3,3,-5,.1,p,p+2.6,GREY);box(m,g,-2.2,2.2,-5,.1,p+2.6,p+4.6,GREY);const [x,,z]=put(g,0,.1,0);gable(m,side(g),-5,.1,-2.2,2.2,p+4.6,1.6,SLATE,GREY);strips(m,g,[-2.9,2.9,-1,1],.1,p,p+4.2,SALMON,.16,.14);box(m,g,-3.1,3.1,-.3,.3,p+2.5,p+2.75,SALMON);for(const a of [-1.8,1.8])pane(m,g,a-.6,a+.6,.16,p+.5,p+2,SALMON,CASEMENT);pane(m,g,-.45,.45,.16,p+3,p+4.4,SALMON,CASEMENT);drum(m,x,z,.25,.05,p+6,p+7,SALMON,6)}
  },
  // The Elephant, an inn since 1696, pulled down and built anew in 1937 and 1938.
  elephant:(m,_,h,y,o)=>{const f=look(o);if(o.year<1938){home(m,f,[-13,13,-7,7],y,[[4.2,ARCADE,3.2],[3.7,WINDOWS,2.6],[3.5,WINDOWS,2.6]],CREAM,{low:3,up:2.6,dorm:5});return}const q=home(m,f,[-13,15,-7,7.5],y,[[4.6,WINDOWS,4],[3.7,WINDOWS,3.4],[3.5,WINDOWS,3.4],[3,WINDOWS,3.4]],CREAM,{rise:4,dorm:6,trim:STONE});box(m,f,-13.05,15.05,-7,7.56,y,y+4.5,STONE,null,WINDOWS,4,4.5,y);const c=move(f,-11.6,7);box(m,c,-1.5,1.5,-1.5,1.6,y+4.4,y+10.8,STONE,'copper',LATTICE,1.5,3.2,y+4.6);box(m,f,-1.6,4,7.4,9,y+4.6,y+4.9,STONE);pane(m,f,-1.6,4,9,y+4.9,y+5.8,DARK,LATTICE,8,1);home(m,f,[-13,11,-40,-7.5],y,rows(3,3.6,3.4),PALE,{rise:3.4});door(m,f,1.2,7.5,y,1.1,3,DARK,0)},
  // The New Museum, 1863 to 1869 by Josef Zitek; ransacked, roofless after 1945, opened again in 1999.
  museum:(m,_,h,y,o)=>{
    const f=look(o),ink=[.63,.45,.37],ruin=o.year>=1950&&o.year<1999,s=[[6.4,LATTICE,6],[6.6,LATTICE,6]],q=y+15;body(m,f,-19.4,19.4,-14.3,14.4,y+2,s,ink,{rise:0,roof:ruin?'dark':SLATE,trim:STONE});for(const e of [-1,1])for(const b of [9,-9]){const c=move(f,e*14.6,b);if(e*b===0)continue;box(m,c,-5,5,-5.6,5.9,y,q+1.4,ink);for(const g of four(c)){const d=Math.abs(g.ux*f.ux+g.uz*f.uz)>.5?6:5.1;for(const v of [3.4,9.6]){pane(m,g,-1.3,1.3,d,y+v,y+v+3.6,STONE,CASEMENT,2,2);strips(m,g,[-1.7,1.7,-4.6,4.6],d-.1,y+v-.6,y+v+4.4,STONE,.25,.2)}}cornice(m,c,-5,5,-5.6,5.9,q+.8,.6,.8,ink);if(!ruin)hip(m,c,-5.6,5.6,-6.2,6.5,q+1.6,3,SLATE,SHINGLES)}
    for(let i=0;i<7;i++){const a=-8.4+i*2.8;for(const v of [2.4,9.2])pane(m,f,a-1.15,a+1.15,14.5,y+v,y+v+5,STONE,ARCADE);for(const v of [2.4,9.2])for(const e of [-1.4,1.4])box(m,f,a+e-.2,a+e+.2,14.3,15,y+v,y+v+4.6,STONE)}box(m,f,-10,10,14.3,15.2,y+7.6,y+8.4,STONE)
    if(!ruin){slope(m,f,[-10,10,-13,14],q,[-7,7,-9,9],q+2.4,SLATE);box(m,f,-6.4,6.4,-6,6,q+1,q+4,ink,null,LATTICE,2.6,2.8,q+1.2);slope(m,f,[-6.8,6.8,-6.4,6.4],q+4,[-5.4,5.4,-5,5],q+6.6,SLATE);slope(m,f,[-5.4,5.4,-5,5],q+6.6,[-3,3,-2.8,2.8],q+8,SLATE);pane2(m,f,-3,3,-2.8,2.8,q+8,SLATE);for(const g of [f,back(f)])pane(m,g,-3,3,2.8,q+8,q+8.8,'copper',LATTICE,8,1)}
    for(let i=0;i<10;i++)box(m,f,-6-(10-i)*.2,6+(10-i)*.2,14.3,21-i*.6,y-1,y+.22*(i+1),PALE)
  },
  // The archive of Goethe and Schiller above the Ilm, 1893 to 1896 by Otto Minckert, in the manner of the Petit Trianon.
  archive:(m,_,h,y,o)=>{const f=look(o),ink=[.62,.58,.5],b=y+4;box(m,f,-19.6,19.6,-12,17,y-skirt,b,[.5,.48,.43],LAWN,ASHLAR,2,.8,y);pane(m,f,-19.6,19.6,17,b,b+1,ink,ARCADE,40,1);const q=body(m,f,-17.6,17.6,-9.6,9.6,b,[[6.6,FRENCH,3.5],[4,WINDOWS,3.5]],ink,{rise:1.4,roof:'lead',trim:ink});box(m,f,-6,6,8,11,b,q+.8,ink,null,FRENCH,3.6,6.6,b);for(let i=0;i<4;i++)column(m,...at(f,-5.4+i*3.6,11.5),.45,b+.5,q-.6,ink,10);box(m,f,-6.4,6.4,8,12.2,q-.6,q+.8,ink);for(const [g,l,d] of [[f,17.8,9.9],[side(f),9.8,17.8],[side(back(f)),9.8,17.8],[back(f),17.8,9.8]])pane(m,g,-l,l,d,q,q+1.2,ink,ARCADE,Math.round(l*2),1);pane(m,f,-6.4,6.4,12.2,q+.8,q+2,ink,ARCADE,14,1)},
  // The art school by Henry van de Velde, 1904 to 1911: studios behind tall windows, from 1919 to 1925 the first home of the Bauhaus.
  bauhaus:(m,_,h,y,o)=>{
    const f=look(o),ink=[.9,.86,.74],s=[[5,WINDOWS,4.2],[4.6,WINDOWS,4.2]];const q=home(m,f,[-34,39,-3.4,12.8],y,s,ink,{roof:TILE,low:5.2,up:1.6,trim:PALE,behind:12})
    // Windows of the studios run on from the top storey into the roof.
    for(const g of [f])for(let i=0;i<11;i++){const a=-22+i*4.4;pane(m,g,a-1.75,a+1.75,13,y+5.4,q-.6,PALE,CASEMENT,4,3);const p=(u,b,v)=>put(g,u,b,v);m.quad(p(a-1.75,13.35,q+.3),p(a+1.75,13.35,q+.3),p(a+1.75,11.9,q+3.6),p(a-1.75,11.9,q+3.6),'glass',CASEMENT,4,3)}
    home(m,f,[-34,-22,-14,12.9],y,[...s,[4,LATTICE,4]],ink,{roof:TILE,rise:4});home(m,f,[-55,-34,1,11.6],y,[[4.4,WINDOWS,3],[4,WINDOWS,3]],ink,{rise:3.6});box(m,f,-5,3,12,14.4,y,y+4.4,ink,PALE,ARCADE,4,4.2,y)
    const [x,z]=at(f,2.5,-3.4);drum(m,x,z,4.5,4.5,y-skirt,y+11,ink,18,LATTICE,9,3,y);drum(m,x,z,4.8,.4,y+11,y+13.6,TILE,18)
  },
  // Van de Velde's school of arts and crafts, 1905 and 1906, with its round gable.
  crafts:(m,_,h,y,o)=>{const f=look(o),ink=[.92,.89,.8],k={low:4,up:2,trim:PALE},s=[[4.4,WINDOWS,3],[4,WINDOWS,3]];home(m,f,[-25,25,12,22],y,s,ink,{...k,dorm:9});home(m,f,[14,25,-22,12],y,s,ink,k);const c=move(f,19.5,22);box(m,c,-5,5,-6,.6,y-skirt,y+11.6,ink,null,LATTICE,3.3,3.9,y);const [x,,z]=put(c,0,0,0);for(let i=0;i<10;i++){const t=i/10*Math.PI,u=(i+1)/10*Math.PI,p=(v,b)=>put(c,-5*Math.cos(v),b,y+11.6+3.6*Math.sin(v));m.tri(p(u,.6),p(t,.6),[x,y+11.6,z],ink);m.quad(p(t,.6),p(u,.6),p(u,-6),p(t,-6),TILE,SHINGLES)}pane(m,c,-1.6,1.6,.66,y+11.8,y+14,PALE,ARCADE,3,1)},
  // Haus Am Horn, 1923 by Georg Muche, the only building the Bauhaus itself put up in Weimar.
  horn:(m,_,h,y,o)=>{const f=look(o),ink=[.95,.95,.93];box(m,f,-6.35,6.35,-6.35,6.35,y-skirt,y+3.1,ink,'lead');box(m,f,-6.42,6.42,-6.42,6.42,y+3,y+3.25,PALE,'lead');box(m,f,-3.1,3.1,-3.1,3.1,y+3.2,y+4.8,ink,'lead');for(const g of four(f)){pane(m,g,-2.8,2.8,3.15,y+3.7,y+4.4,GREY,CASEMENT,5,1);for(const a of [-4.4,0,4.4])pane(m,g,a-1,a+1,6.45,y+1,y+2.3,GREY,CASEMENT,2,1)}},
  // Van de Velde's own house, 1907 and 1908, like a ship on its keel.
  poplars:(m,_,h,y,o)=>{const f=look(o);home(m,f,[-10,9,-5.4,5.4],y,[[3.6,ASHLAR,3],[3.2,WINDOWS,2.6]],[.72,.66,.53],{low:4.4,up:1.8,roof:RUST,dorm:4});home(m,f,[-13.6,-9,-3.6,3.6],y,[[4.4,WINDOWS,3]],[.72,.66,.53],{rise:3.4,roof:RUST});box(m,f,-3,4,5,6.8,y,y+6,[.72,.66,.53],'slate',LATTICE,2.4,3,y);chimneys(m,f,[[-6,0],[5,0]],y+9,y+15)},
  // Bauhaus Museum, 2019 by Heike Hanada: a closed cube of concrete with bands of light.
  cube:(m,_,h,y,o)=>{const f=look(o),ink=[.72,.72,.7],s=h/5;box(m,f,-22,22,-13.1,13.1,y-skirt,y+h,ink,'lead');for(const g of four(f)){const long=Math.abs(g.ux*f.ux+g.uz*f.uz)>.5,l=long?22:13.1,d=long?13.1:22;for(let i=1;i<10;i++)box(m,g,-l-.05,l+.05,d-.1,d+.12,y+h*i/10-.09,y+h*i/10+.09,[.93,.93,.9]);pane(m,g,l*.3,l*.62,d+.14,y+s*1.2,y+s*2,'shade')}pane(m,f,-9,-3,13.25,y,y+h*.42,'shade');box(m,f,-9.4,-2.6,13,13.4,y,y+.3,PALE)},
  // The hall in the park, 1932 to 1997, and its successor of 1999.
  hall:(m,_,h,y,o)=>{const f=look(o);if(o.year<1999){const ink=[.8,.74,.62];body(m,f,-38,38,-15,15,y,[[5,WINDOWS,4],[8,LATTICE,5]],ink,{rise:5,roof:SLATE});portico(m,f,-14,14,15,4,y,11,8,ink,{r:.45,steps:4,roof:'lead'});return}box(m,f,-43,30,-17,17,y-skirt,y+5,PALE,'lead',WINDOWS,3,4.8,y);box(m,f,-36,24,-13,13,y+5,y+15,[.88,.87,.83],'lead',LATTICE,3,9.6,y+5);box(m,f,-37,25,-14.4,14.4,y+15,y+15.8,'lead','lead');for(let i=0;i<14;i++)column(m,...at(f,-36+i*4.6,16.4),.24,y,y+15,PALE,8,false);box(m,f,30,43,-21,21,y-skirt,y+9,PALE,'lead',WINDOWS,3,4.4,y)},
  // The forum of the Nazi party, begun in 1937 on a quarter pulled down for it, unfinished in 1945: offices round a parade ground, a bell tower, a hall for 20,000 that stayed a frame until 1967 to 1976. A shopping centre since 2005.
  forum:(m,_,h,y,o)=>{
    const f=look(o),plaster=[.88,.75,.47],base=[.8,.76,.66],s=[[5,LATTICE,4],[4.4,WINDOWS,4],[4.4,WINDOWS,4]],k={rise:6,roof:DARK,trim:base},wing=(ink,...p)=>{const q=body(m,f,...p,y,s,ink,k);return q}
    wing(plaster,-93,38,-76,-60);for(const [a0,a1] of [[-58,-44],[-18,-4],[23,38]])wing(plaster,a0,a1,-95,-75);wing(plaster,-44,-18,-98,-76)
    wing(plaster,-95,39,31,47);for(const [a0,a1] of [[-93,-77],[-50,-4],[23,39]])wing(plaster,a0,a1,46,67);wing(BRICK,-117,-76,67,84)
    // The long house on the west side with its two courts.
    for(const [a0,a1,b0,b1] of [[-192,-179,-82,53],[-155,-142,-82,53],[-180,-154,-82,-69],[-180,-154,40,53],[-180,-154,-21,-8]])wing(BRICK,a0,a1,b0,b1)
    // The tower of the bells.
    const t=move(f,-101,38);box(m,t,-5,5,-5,5,y-skirt,y+h,[.72,.68,.58],null,ASHLAR,3,1.4,y);hip(m,t,-5.6,5.6,-5.6,5.6,y+h,2.6,DARK,SHINGLES);for(const g of four(t))for(const a of [-2.6,0,2.6])pane(m,g,a-.7,a+.7,5.06,y+h-7,y+h-2,'dark',ARCADE)
  },
  forumhall:(m,_,h,y,o)=>{const f=look(o),l=58,w=33;if(o.year<1970){for(let i=0;i<13;i++)for(const e of [-1,1])box(m,f,-l+i*9.4-.8,-l+i*9.4+.8,e*w-1,e*w+1,y-skirt,y+h-3,STONE);for(const e of [-1,1])box(m,f,-l-1,l+1,e*w-1.1,e*w+1.1,y+h-4,y+h-2,STONE);return}const red=[.72,.17,.13];box(m,f,-l,l,-w,w,y-skirt,y+h,o.year<2005?PALE:[.9,.9,.89],'lead');for(let i=0;i<14;i++)for(const e of [-1,1])box(m,f,-l+i*8.9-.6,-l+i*8.9+.6,e*w-.1,e*w+(e>0?1:.1),y,y+h,PALE);if(o.year>=2005)box(m,f,-l-1,-l+.2,-w+4,w-4,y,y+7,red,null,LATTICE,4,6.6,y);for(let i=0;i<5;i++)box(m,f,-l+8+i*22,-l+20+i*22,-w+6,w-6,y+h,y+h+1.4,'glass','glass')},
  // The Roman House, 1791 to 1797 after a plan by Johann August Arens, with a temple front to the west and a passage in the slope below.
  roman:(m,_,h,y,o)=>{const f=look(o),q=y+6.4;box(m,f,-4.95,4.95,-11.4,8,y-skirt,q,WHITE,null);box(m,f,-5.1,5.1,-11.6,8,y-skirt,y+.2,STONE);for(const g of [side(f),side(back(f))])for(let i=0;i<5;i++){const a=(g.ux===side(f).ux&&g.uz===side(f).uz?1:-1)*(-9+i*3.6);pane(m,g,a-.6,a+.6,5,y+1.4,y+4,GREY,CASEMENT)}for(let i=0;i<4;i++)column(m,...at(f,-4.2+i*2.8,10.8),.4,y+.2,q-1,WHITE,12);pane(m,f,-.8,.8,8.06,y+.2,y+3.8,[.35,.25,.17]);box(m,f,-4.95,4.95,8,11.4,q-1,q,WHITE);cornice(m,f,-4.95,4.95,-11.4,11.4,q-.5,.35,.5,WHITE);pediment(m,side(f),-11.7,11.8,-5.4,5.4,q,2.2,SLATE,WHITE,'relief',.5);for(let i=0;i<4;i++)box(m,f,-5.4-(4-i)*.1,5.4+(4-i)*.1,8,13-i*.4,y-2,y+.05*(i+1),TREAD);for(const a of [-3,3])pane(m,back(f),a-1.3,a+1.3,11.65,y-4.6,y-.6,'shade',ARCADE);box(m,f,-6,6,-12.6,-11.4,y-skirt,y-.3,STONE,TREAD,ARCADE,4,3.8,y-4.4)},
  // Belvedere, 1724 to 1748 for Duke Ernst August: a house with a lookout, joined by low wings to two round pavilions; houses for the court around the yard.
  belvedere:(m,_,h,y,o)=>{
    const f=look(o),ink=[.9,.76,.42],k={trim:WHITE,roof:SLATE},s=[[4.6,FRENCH,3.3],[4.6,FRENCH,3.3]];const q=home(m,f,[-11.7,11.7,-12,12.2],y,[...s,[2.4,WINDOWS,3.3]],ink,{...k,low:3.2,up:1.2,dorm:4});strips(m,f,[-11.2,-6,6,11.2],12.2,y+.8,q-.7,WHITE,.45);box(m,f,-5.4,5.4,11.6,13.2,y,q,ink,null,FRENCH,3.6,4.6,y);pediment(m,side(f),10,13.8,-5.8,5.8,q,2.4,'slate',WHITE,'relief')
    const [x,z]=o.centre;lathe(m,x,z,[[3.6,q+2],[3.6,q+7.4,ink,LATTICE,8],[4.2,q+7.8,WHITE],[3.8,q+9.4,'copper'],[2.6,q+11,'copper'],[1,q+11.8,'copper'],[.9,q+13.4,'copper',ARCADE,8],[1.1,q+13.6,'copper'],[.1,q+15.4,'copper'],[.3,q+15.8,'gilt'],[.04,q+17,'gilt']],16)
    for(const e of [-1,1]){const a=e<0?[-20.4,-11.7]:[11.7,20.4];box(m,f,...a,-4.4,4.8,y-skirt,y+4.4,ink,null,ARCADE,2.9,4.4,y);box(m,f,...a,-4.4,4.8,y+4.4,y+8,ink,null,FRENCH,2.9,3.6,y+4.4);hip(m,f,a[0]-.3,a[1]+.3,-4.8,5.2,y+8,2,SLATE,SHINGLES);const [u,v]=at(f,e*21.8,.4);lathe(m,u,v,[[7.4,y-skirt],[7.4,y+8.4,ink,FRENCH,14],[7.9,y+8.8,WHITE],[5.4,y+12,SLATE],[0,y+14,SLATE]],24);dorms(m,move(f,e*21.8,.4),-3,3,2,6.4,y+9.2,WHITE,SLATE)}
    for(const e of [-1,1]){const p=move(f,e*39,31);home(m,p,[-4.6,4.6,-6.8,6.8],on(o,p,y),s,ink,{...k,low:2.8,up:1.6,dorm:2});const c=move(f,e*53,54),v=on(o,c,y);home(m,c,[-20,20,-6,6],v,s,ink,{trim:WHITE,roof:TILE,low:3.2,up:2,dorm:7});lathe(m,...at(c,-e*13,0),[[2,v+12],[2,v+17,WHITE,ARCADE,8],[2.4,v+17.3,SLATE],[1.8,v+19,SLATE],[.4,v+20.4,SLATE],[0,v+23,'gilt']],8);const d=move(c,-e*2,14);home(m,{...d,ux:f.ux*Math.cos(e*.5)-f.uz*Math.sin(e*.5),uz:f.uz*Math.cos(e*.5)+f.ux*Math.sin(e*.5)},[-5,5,-10,10],on(o,d,y),[[4.4,WINDOWS,3]],ink,{rise:3.4})}
  },
  // The orangery at Belvedere: a house for the gardener between long halls with tall windows.
  orangery:(m,_,h,y,o)=>{const f=look(o),ink=[.9,.8,.52],hall=(a,b,l,w,more)=>{const g=move(f,a,b);home(m,g,[-l,l,-w,w],on(o,g,y),[[5.2,FRENCH,3]],ink,{rise:3.6,dorm:0,...more})};hall(-5.4,0,17.5,6);home(m,move(f,-5.4,0),[-4.6,4.6,-6.4,6.6],on(o,move(f,-5.4,0),y),rows(2,4,3),ink,{rise:4,dorm:2});hall(-17.8,-25,6,19);hall(-3.9,35.4,10,17,{roof:SLATE})},
  // Tiefurt House, from 1781 the summer house of Duchess Anna Amalia, once the home of the duke's farmer; a passage of trellis joins its parts.
  tiefurt:(m,_,h,y,o)=>{const f=look(o),ink=[.92,.87,.72],s=[[3.6,WINDOWS,3],[3.4,WINDOWS,3]],k={trim:PALE,low:2.6,up:2.6,dorm:3};home(m,f,[-9.4,9.4,-1,9],y,s,ink,{...k,dorm:4});home(m,f,[-9.4,-1,-9,-1],y,s,ink,{...k,dorm:1});const c=move(f,4,-16.4),q=body(m,c,-6,6,-3.6,3.6,y,s,ink,{rise:0});gable(m,c,-6.2,6.2,-4,4,q,5,TILE,ink,SHINGLES);const g=side(back(f));for(let i=0;i<4;i++)for(const b of [6.9,9.4])box(m,g,1.2+i*3.8-.14,1.2+i*3.8+.14,b-.14,b+.14,y,y+6.8,WHITE);box(m,g,1,12.8,6.8,9.6,y+3.3,y+3.6,PALE);pane(m,g,1,12.8,9.6,y+3.6,y+4.6,WHITE,LATTICE,10,1);box(m,g,1,12.8,6.8,9.8,y+6.7,y+7,WHITE,TILE)},
  // The vault of the dukes, 1823 to 1827 by Coudray, where Goethe and Schiller lie side by side; behind it the chapel of Grand Duchess Maria Pavlovna.
  vault:(m,_,h,y,o)=>{const f=move(look(o),0,-7.5),ink=[.87,.79,.67],q=body(m,f,-8.5,8.6,-2.8,14,y,[[5.6,0,4]],ink,{rise:0});hip(m,f,-9.2,9.3,-3.5,14.7,q,2.4,SLATE,SHINGLES);for(const g of [side(f),side(back(f))])for(const a of [0,5.6,11.2]){const u=(g.ux===side(f).ux&&g.uz===side(f).uz?1:-1)*a;pane(m,g,u-1,u+1,8.7,y+3,y+4.3,'dark',ARCADE)}portico(m,f,-4,4,14,3.6,y,5.2,4,ink,{r:.42,steps:4,rise:1.8});pane(m,f,-1,1,14.1,y+.7,y+3.4,DARK);const [x,z]=at(f,0,5.6);lathe(m,x,z,[[4,q+.6],[4,q+3.8,ink,ARCADE,8],[4.5,q+4.2,PALE],[.4,q+6.4,SLATE],[.3,q+7,'copper'],[.05,q+8.2,'gilt']],8)},
  chapel:(m,_,h,y,o)=>{
    const f=look(o),ink=[.82,.56,.3],band=[.92,.78,.52],[x,z]=o.centre;box(m,f,-3.6,3.6,-3.6,3.6,y-skirt,y+9.4,ink);for(const g of [side(f),side(back(f))]){const [u,v]=at(g,0,3.4);drum(m,u,v,3,3,y-skirt,y+7,ink,16);drum(m,u,v,3.3,0,y+7,y+8.8,'copper',16);for(const t of [-.7,0,.7])pane(m,{...g,x:u,z:v,ux:g.ux*Math.cos(t)-g.uz*Math.sin(t),uz:g.uz*Math.cos(t)+g.ux*Math.sin(t)},-.4,.4,3.05,y+2.4,y+5,'dark',ARCADE)}
    lathe(m,x,z,[[2.9,y+9],[2.9,y+12.6,ink,ARCADE,10],[3.2,y+12.9,band]],20);onion(m,x,z,3,y+12.9,'gilt',2.6);for(const i of [-1,1])for(const j of [-1,1]){const [u,v]=at(f,i*4.3,j*4);drum(m,u,v,1.05,1.05,y-skirt,y+12.6,ink,8);drum(m,u,v,1.25,1.25,y+8.8,y+9.1,band,8);drum(m,u,v,1.07,1.07,y+9.8,y+11.8,ink,8,ARCADE,8);drum(m,u,v,1.3,1.3,y+12.4,y+12.7,band,8);onion(m,u,v,1.05,y+12.7,'gilt',1.3)}
    for(let i=0;i<8;i++)box(m,f,-3.65,3.65,-3.65,3.65,y+.6+i*1.1,y+.75+i*1.1,band)
  },
  // The Red Palace, 1574 to 1576: gables with scrolls and a portal in colour. The Yellow Palace, 1702 to 1704.
  redpalace:(m,_,h,y,o)=>{const f=look(o),ink=[.58,.57,.53],q=body(m,f,-17,16.4,-3,6,y,[[4.2,WINDOWS,2.8],[3.8,WINDOWS,2.8],[3.6,WINDOWS,2.8]],ink,{rise:0,trim:RUST});gable(m,f,-17.2,16.6,-3.4,6.4,q,5.6,SLATE,ink,SHINGLES);for(const a of [-11,0,11]){box(m,f,a-3,a+3,3,6.1,q-.6,q+.6,ink);scrolled(m,move(f,a,5.8),3,q+.4,6.4,ink,PALE)}dorms(m,f,-7.4,-3.6,1,5,q+.8,RUST,SLATE);dorms(m,f,3.6,7.4,1,5,q+.8,RUST,SLATE);door(m,f,-1,6,y,1.3,3.6,RUST,1.6)},
  yellow:(m,_,h,y,o)=>{const f=look(o),q=home(m,f,[-11.4,11.4,-9.6,10.4],y,[[4.6,WINDOWS,3],[4.2,FRENCH,3],[3.8,WINDOWS,3]],[.91,.83,.56],{rise:5,trim:WHITE,dorm:3});strips(m,f,[-11,-4.4,4.4,11],10.4,y+.8,q-.7,WHITE);door(m,f,0,10.4,y,1.2,3.2,STONE,1.2)},
  // The Kasseturm, a round tower of the town wall, students' club since 1962.
  drumtower:(m,_,h,y,o)=>{const [x,z]=o.centre||o.spot,r=o.r||7.4,ink=[.85,.74,.62];lathe(m,x,z,[[r,y-skirt],[r,y+h*.4,ink,WINDOWS,7],[r+.12,y+h*.415,SALMON],[r,y+h*.42,ink],[r,y+h*.66,ink,WINDOWS,9],[r+.6,y+h*.68,PALE],[0,y+h,RUST]],28);tomb(m,x,z,y+h,1.6)},
  // The station: a plain house of 1846, the long front of 1914 to 1922.
  station:(m,_,h,y,o)=>{const f=look(o);if(o.year<1916){home(m,f,[-26,20,-6,8],y,[[5,ARCADE,4],[4.4,WINDOWS,3.4]],CREAM,{rise:3.6,roof:SLATE});for(const e of [-29,23])home(m,f,[e-7,e+7,-7,9.6],y,[[5,ARCADE,4],[4.4,WINDOWS,3.4],[3,WINDOWS,3.4]],CREAM,{rise:3.6,roof:SLATE});return}
    const ink=[.85,.8,.67],r={roof:TILE,trim:PALE};home(m,f,[-45,-37,-5,7.6],y,[[5,LATTICE,4],[4.4,WINDOWS,3.4]],ink,{...r,rise:3});home(m,f,[25,44,-3,9],y,[[5,LATTICE,4],[4.4,WINDOWS,3.4]],ink,{...r,rise:3.4});const q=home(m,f,[-37.6,25.6,-9,12],y,[[6.4,LATTICE,4.2],[5.4,FRENCH,4.2]],ink,{...r,rise:5.4,dorm:9});strips(m,f,Array.from({length:16},(_,i)=>-37+i*4.13),12,y+.8,q-.7,PALE,.4,.3);const c=move(f,-6,0);box(m,c,-11,11,8,13.4,y,q+1.6,ink,null,LATTICE,4.4,11,y);pediment(m,side(c),4,14,-11.6,11.6,q+1.6,3.6,TILE,PALE,'relief');pane(m,c,-1,1,14.05,q+2.1,q+4.1,PALE,ROSE);for(const a of [-5,0,5])door(m,c,a,13.4,y,1.2,3.4,STONE,0)},
  // Any other house of note: o.l and o.w are its half lengths, o.n its storeys, o.ink its colour.
  home:(m,_,h,y,o)=>{const f=look(o),{l,w,n=2,ink=CREAM,roof=TILE,low=0,dorm=3}=o,s=(h-(low?low+2.4:Math.min(6,w*.8)))/n;home(m,f,[-l,l,-w,w],y,rows(n,s),ink,{roof,low,up:2.4,rise:Math.min(6,w*.8),dorm,trim:o.trim||PALE,stacks:[[-l*.4,0],[l*.4,0]]});door(m,f,o.door||0,w,y,.9,2.7,STONE,o.gable||0);if(o.porch)portico(m,f,-3,3,w,2.6,y,4,4,PALE,{r:.25,steps:2})},
  // The bark hut where the duke slept in the park, 1778.
  hut:(m,_,h,y,o)=>{const f=look(o),bark=[.42,.33,.24];box(m,f,-3.2,3.2,-2.2,2.2,y-3,y+2.6,bark);gable(m,f,-3.7,3.7,-2.8,2.8,y+2.6,2,shingle,bark,SHINGLES);pane(m,f,-.5,.5,2.25,y,y+2,DARK);for(const a of [-1.8,1.8])pane(m,f,a-.45,a+.45,2.25,y+.9,y+1.8,WHITE,CASEMENT)},
  // The artificial ruin of 1784.
  folly:(m,_,h,y,o)=>{const f=look(o),st=[.6,.56,.47];for(const [a,l,t] of [[-6,2,h],[-2.4,1.6,h*.6],[1,1.8,h*.8],[4.6,1.8,h*.45]])box(m,f,a-l,a+l,-.6,.6,y-3,y+t,st,null,ASHLAR,2,1,y);box(m,f,-8.2,-6.8,-5,.6,y-3,y+h*.7,st,null,ASHLAR,2,1,y)},
  // A stone with a snake, for the spirit of the place, 1787.
  snake:(m,_,h,y,o)=>{const [x,z]=o.centre;box(m,look(o),-.7,.7,-.7,.7,y-1,y+.4,STONE);drum(m,x,z,.42,.4,y+.4,y+h,STONE,12);drum(m,x,z,.5,.5,y+h-.15,y+h,STONE,12);for(let i=0;i<14;i++){const t=i*.8;drum(m,x+.46*Math.cos(t),z+.46*Math.sin(t),.09,.09,y+.5+i*(h-.6)/14,y+.62+i*(h-.6)/14,'bronze',5)}},
  // The monument to the workers shot in March 1920, by Walter Gropius, 1922: a bolt of lightning in concrete. Destroyed in 1936, rebuilt in 1946.
  bolt:(m,_,h,y,o)=>{if(o.year>=1936&&o.year<1946)return;const f=look(o),ink=[.7,.69,.66],p=(a,b,v)=>put(f,a,b,y+v),part=(l)=>{for(let i=1;i<l.length;i++){const [a0,b0,v0,r0]=l[i-1],[a1,b1,v1,r1]=l[i],c=(a,b,v,r)=>[[-1,1],[1,1],[1,-1],[-1,-1]].map(([s,t])=>p(a+s*r,b+t*r,v)),u=c(a0,b0,v0,r0),w=c(a1,b1,v1,r1);for(let k=0;k<4;k++)m.quad(u[k],u[(k+1)%4],w[(k+1)%4],w[k],ink)}};part([[-1,0,-1,1.6],[-.6,0,1.4,1.1],[.6,.3,h*.55,.9],[2.6,0,h,.05]]);for(const [a,b] of [[-4,2],[-4,-3],[1,-4],[4,-1]])part([[a,b,-1,1.4],[a*.8,b*.8,1.2,1],[a*.5,b*.5,1.8,.2]]);for(const [a,l] of [[-3.6,3],[3.8,2.4]])box(m,f,a-l,a+l,-4.8,-3.6,y-1,y+.8,ink)},
  // Bridges over the valley: o.l is half the length, o.n the number of arches, o.w half the width. Their deck is level.
  arches:(m,_,h,y,o)=>{const f=look(o),{l,n,w=4,deck=0}=o,ink=o.ink||STONE,top=y+deck,g=2*l/n,r=g/2-(o.pier||1.1),spring=top-1.2-r*(o.flat||1);for(let i=0;i<=n;i++){const a=-l+i*g,k=o.pier||1.1;box(m,f,Math.max(-l,a-k),Math.min(l,a+k),-w,w,top-h-4,top-1.1,ink,null,ASHLAR,2,1.2);if(o.sharp&&i&&i<n)for(const e of [1,-1])drum(m,...at(f,a,e*w),k,k*.8,top-h-4,top-2.4,ink,8)}for(let i=0;i<n;i++){const c=-l+(i+.5)*g,N=10;for(let j=0;j<N;j++){const p=t=>[c-r*Math.cos(t*Math.PI),spring+r*(o.flat||1)*Math.sin(t*Math.PI)],[a0,v0]=p(j/N),[a1,v1]=p((j+1)/N);for(const e of [f,back(f)]){const s=e===f?1:-1,q=[put(f,a0,s*w,v0),put(f,a1,s*w,v1),put(f,a1,s*w,top-1.1),put(f,a0,s*w,top-1.1)];m.quad(...(s>0?q:q.reverse()),ink)}m.quad(put(f,a1,w,v1),put(f,a0,w,v0),put(f,a0,-w,v0),put(f,a1,-w,v1),ink)}}box(m,f,-l-3,l+3,-w,w,top-1.1,top,ink,o.rail?[.45,.42,.38]:'paving');for(const e of [-1,1])box(m,f,-l-3,l+3,e*w-.25,e*w+.25,top-1.1,top+1,ink)},
  // Herder in bronze by Ludwig Schaller, 1850.
  preacher:(m,_,h,y,o)=>{const f=look(o);box(m,f,-1.3,1.3,-1.3,1.3,y-1,y+.4,TREAD);box(m,f,-.85,.85,-.85,.85,y+.4,y+h*.45,PALE);cornice(m,f,-.85,.85,-.85,.85,y+h*.42,.15,.25,PALE);statue(m,f.x,f.z,y+h*.47,h*.53,'bronze',{turn:(180-o.turn)*Math.PI/180,fine:true})},
  // The grand duke on horseback by Adolf von Donndorf, 1875.
  duke:(m,_,h,y,o)=>{const f=look(o),g=side(back(f));box(m,f,-2.6,2.6,-4,4,y-1,y+.4,TREAD);box(m,f,-1.5,1.5,-2.8,2.8,y+.4,y+h*.42,[.52,.4,.36]);cornice(m,f,-1.5,1.5,-2.8,2.8,y+h*.4,.2,.35,[.52,.4,.36]);rider(m,g,y+h*.45,h*.55)},
  // A gate of the town wall: a square tower over the road.
  gatehouse:(m,_,h,y,o)=>{const f=look(o),q=y+h*.62;box(m,f,-4.4,4.4,-4,4,y-skirt,q,STONE,null,ASHLAR,3,1.2,y);for(const g of [f,back(f)]){pane(m,g,-1.8,1.8,4.06,y,y+4.4,'shade',ARCADE);pane(m,g,-.6,.6,4.06,q-2.6,q-1,DARK,CASEMENT)}hipped(m,f,-4.9,4.9,-4.5,4.5,q,h*.38,RUST)}
}
