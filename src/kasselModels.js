import {box,column,cornice,dome,drum,extrude,gable,hip,limb,back,pediment,put,side,skirt,statue,ARCADE,ASHLAR,CASEMENT,COLUMNS,FRENCH,GOTHIC,LATTICE,SHINGLES,WINDOWS} from './cityModel.js'
import {saxon} from './saxonModels.js'
import {bergpark} from './kasselPark.js'

// The great buildings of Kassel between 1770 and 1943, for src/kassel3d.js. The kinds of src/saxonModels.js serve for churches and plain houses.
// `turn` is the direction in which the front looks, clockwise from north, `at` the middle of the building. Fronts follow the views on the
// border of Koppen's plan of about 1840, lengths the plan of 1925; both lie in the university library of Kassel (ORKA). o.year chooses a state.
const RED=[.62,.44,.36],PALE=[.86,.82,.72],CREAM=[.88,.82,.66],GREY=[.66,.63,.57]
/** The middle of a building with its front ahead at b, a runs along the front to the right. */
const look=o=>{const a=o.turn*Math.PI/180;return {x:o.centre[0],z:o.centre[1],ux:-Math.cos(a),uz:-Math.sin(a)}}
const move=(f,a,b)=>{const [x,,z]=put(f,a,b,0);return {...f,x,z}}
const at=(f,a,b)=>{const [x,,z]=put(f,a,b,0);return [x,z]}
const four=f=>[f,side(f),back(f),side(back(f))]
const pane=(m,f,a0,a1,b,y0,y1,ink,kind,wide=1,high=1)=>m.quad(put(f,a0,b,y0),put(f,a1,b,y0),put(f,a1,b,y1),put(f,a0,b,y1),ink,kind,wide,high)
const lathe=(m,x,z,rows,n=16)=>{for(let i=1;i<rows.length;i++){const [r0,y0]=rows[i-1],[r1,y1,ink,kind,bays]=rows[i];if(y1>y0||r1!==r0)drum(m,x,z,r0,r1,y0,y1,ink||rows[i+1][2],n,kind,bays)}}
/** A body of storeys [height, pattern, width of a bay], with string courses, a cornice and a hipped roof. Returns the height of its eaves. */
function body(m,f,a0,a1,b0,b1,y,storeys,ink,{roof='slate',rise=6,trim=PALE,over=.6}={}){
  let q=y;box(m,f,a0-.15,a1+.15,b0-.15,b1+.15,y-skirt,y+.9,trim)
  for(const [high,kind,bay] of storeys){box(m,f,a0,a1,b0,b1,q===y?y-1:q,q+high,ink,null,kind,bay,high,q);q+=high;if(q>y+high)cornice(m,f,a0,a1,b0,b1,q-high-.2,.18,.36,trim)}
  cornice(m,f,a0,a1,b0,b1,q-.9,over,.9,trim)
  if(rise)hip(m,a1-a0>=b1-b0?f:side(f),...(a1-a0>=b1-b0?[a0-over,a1+over,b0-over,b1+over]:[b0-over,b1+over,-a1-over,-a0+over]),q,rise,roof,SHINGLES);else pane2(m,f,a0,a1,b0,b1,q,roof)
  return q
}
const pane2=(m,f,a0,a1,b0,b1,q,ink)=>m.quad(put(f,a0,b1,q+.06),put(f,a1,b1,q+.06),put(f,a1,b0,q+.06),put(f,a0,b0,q+.06),ink)
const chimneys=(m,f,list,y0,y1)=>{for(const [a,b] of list)box(m,f,a-.7,a+.7,b-.5,b+.5,y0,y1,'brickwork')}
/** Dormers in a row on the front and back slope. */
const lucarnes=(m,f,a0,a1,n,b,y,ink=PALE)=>{for(const g of [f,back(f)])for(let i=0;i<n;i++){const a=(g===f?1:-1)*(a0+(a1-a0)*(i+.5)/n);box(m,g,a-.8,a+.8,b-3,b,y,y+1.9,ink,'slate');pane(m,g,a-.5,a+.5,b+.04,y+.3,y+1.6,ink,CASEMENT)}}
/** A portico: columns from a0 to a1 before the wall at b, an entablature, and a gable if there is one. */
function portico(m,f,a0,a1,b,deep,y,high,n,ink,{rise=0,r=.55,steps=4,roof='slate'}={}){
  for(let i=0;i<steps;i++)box(m,f,a0-1-(steps-i)*.4,a1+1+(steps-i)*.4,b,b+deep+(steps-i)*.4,y-skirt,y+(i+1)*.18,PALE)
  const base=y+steps*.18;for(let i=0;i<n;i++)column(m,...at(f,a0+r+(a1-a0-2*r)*i/(n-1),b+deep-r-.2),r,base,y+high-1.4,ink,12)
  for(const a of [a0+r,a1-r])pane(m,f,a-r,a+r,b+.12,base,y+high-1.4,ink)
  box(m,f,a0-.2,a1+.2,b,b+deep,y+high-1.4,y+high,ink);cornice(m,f,a0-.2,a1+.2,b,b+deep,y+high-.5,.45,.5,ink)
  if(rise)gable(m,side(f),b-.2,b+deep+.45,-a1-.6,-a0+.6,y+high,rise,roof,ink)
}
/** A gable of the Renaissance: steps with scrolls, a ball on top. */
function scrolled(m,g,half,y,h,ink,trim=RED){
  const n=3;for(let i=0;i<n;i++){const s=half*(1-i*.31),q=y+h*.27*i;box(m,g,-s,s,-.35,.35,q,q+h*.27,ink,trim);box(m,g,-s-.25,s+.25,-.5,.5,q+h*.27-.3,q+h*.27,trim);if(s>1.6)for(const a of s>3?[-s*.5,s*.5]:[0])pane(m,g,a-.55,a+.55,.4,q+.5,q+h*.27-.5,trim,CASEMENT,1,1)
    if(i<n-1)for(const e of [-1,1]){const p=(a,v)=>put(g,e*a,.4,v),t=[p(s,q+h*.27),p(half*(1-(i+1)*.31),q+h*.27),p(half*(1-(i+1)*.31),q+h*.47)];e>0?m.tri(t[1],t[0],t[2],trim):m.tri(t[0],t[1],t[2],trim)}}
  drum(m,g.x,g.z,.5,.2,y+h*.81,y+h,trim,8)
}
const steep=(m,f,a0,a1,b0,b1,y,rise,ink,roof='slate')=>gable(m,f,a0,a1,b0-.4,b1+.4,y,rise,roof,ink,SHINGLES)

/** The Drahtbrücke of 1870, a foot bridge that hung on wires between two gates of stone. Returns the height of the deck, as bridge() does. */
export function wires(m,line,river,ground){
  const a=line[0],b=line.at(-1),l=Math.hypot(b[0]-a[0],b[1]-a[1]),f={x:(a[0]+b[0])/2,z:(a[1]+b[1])/2,ux:(b[0]-a[0])/l,uz:(b[1]-a[1])/l},y=Math.max(river+5.4,(ground(...a)+ground(...b))/2+.6),t=l/2-9,top=y+10
  box(m,f,-l/2-6,l/2+6,-1.7,1.7,y-.4,y,'wood','paving')
  for(const e of [-1,1]){
    for(const s of [-1,1])box(m,f,e*t-1.1,e*t+1.1,s*2.6-.9,s*2.6+.9,river-3,top,'sandstone');box(m,f,e*t-1.2,e*t+1.2,-3.6,3.6,top-2,top,'sandstone');cornice(m,f,e*t-1.2,e*t+1.2,-3.6,3.6,top,.3,.5,'sandstone')
    for(const s of [-1,1]){const g=s*1.9,rope=(p,q)=>limb(m,put(f,p[0],g,p[1]),put(f,q[0],g,q[1]),.12,.12,'dark',4);rope([e*t,top-2],[e*(l/2+12),y]);for(let i=0;i<8;i++){const at=u=>[e*t*u,y+1.2+(top-3.2-y)*u*u];rope(at(i/8),at((i+1)/8));rope(at((i+1)/8),[e*t*(i+1)/8,y])}}
  }
  return y
}
export const kassel={
  ...saxon,bergpark,
  // Simon Louis du Ry, 1767 to 1771: a house of three storeys, the pilasters of its middle under a gable.
  white:(m,_,h,y,o)=>{
    const f=look(o),ink=o.year<1890?PALE:GREY,top=body(m,f,-15.5,15.5,-20,20,y,[[5.4,ARCADE,4.4],[5.6,FRENCH,3.44],[4.2,FRENCH,3.44]],ink,{rise:h-15.2})
    for(const [g,s,d] of [[f,5.4,20],[side(back(f)),5.4,15.5]]){box(m,g,-s,s,d-1,d+.35,y+5.4,top,ink,null,FRENCH,3.5,4.9,y+5.4);for(const a of [-1,-.36,.36,1])box(m,g,a*(s-.4)-.35,a*(s-.4)+.35,d,d+.7,y+5.6,top-.6,PALE);pediment(m,side(g),d-1,d+.9,-s-.5,s+.5,top,2.6,'slate',PALE,'relief')}
    box(m,f,-6,6,20,22,y+5.1,y+5.5,PALE);for(const a of [-5.6,-1.9,1.9,5.6])box(m,f,a-.35,a+.35,20,21.7,y,y+5.1,PALE);pane(m,f,-6,6,22,y+5.5,y+6.5,'dark',ARCADE,16,1)
    lucarnes(m,f,-14,14,4,18,top+.4);chimneys(m,f,[[-9,0],[9,0],[0,-9]],top,y+h+1)
  },
  // Bromeis, 1821 to 1826: two high storeys of red sandstone, arches below, a portico of six Doric columns with a balcony.
  red:(m,_,h,y,o)=>{
    const f=look(o),top=body(m,f,-25,25,-20,20,y,[[7.4,ARCADE,4.55],[8.6,FRENCH,4.55]],RED,{trim:[.68,.5,.41],rise:h-16.8,over:.9})
    box(m,f,-25,25,19.6,20.4,top,top+1.3,RED)
    // The hall above the portico: five arched windows between half columns, thermal windows in the wings.
    box(m,f,-10.5,10.5,19,20.25,y+7.4,top-.9,RED,null,ARCADE,4.2,7.6,y+7.4);for(let i=0;i<6;i++)column(m,...at(f,-10.2+i*4.08,20.6),.42,y+7.6,top-1.2,[.7,.52,.43],8)
    for(const a of [-16.6,16.6]){box(m,f,a-3.1,a+3.1,20,20.3,y+7.8,top-1.4,RED);pane(m,f,a-2.6,a+2.6,20.34,y+8.4,top-1.7,RED,ARCADE);for(const e of [-1,1])box(m,f,a+e*.95-.2,a+e*.95+.2,20.3,20.55,y+8.4,y+12.4,[.7,.52,.43])}
    for(const a of [-22.4,22.4]){pane(m,f,a-1.1,a+1.1,20.12,y+8.6,y+12.6,RED,CASEMENT,1,2);pediment(m,side(f),20,20.5,a-1.6,a+1.6,y+12.9,.9,'slate',[.7,.52,.43],'relief')}
    portico(m,f,-12.5,12.5,20,5.4,y,7.3,6,[.76,.66,.52],{r:.62,steps:6});pane(m,f,-12.7,12.7,25.4,y+7.3,y+8.3,'dark',ARCADE,24,1)
    chimneys(m,f,[[-20,0],[-7,0],[7,0],[20,0]],top+1,y+h+1.2)
  },
  // Simon Louis du Ry, 1769 to 1779, the first museum on the Continent built for all: nineteen bays between tall pilasters, a portico with six
  // columns of the Ionic order and six figures above it.
  fridericianum:(m,_,h,y,o)=>{
    const f=look(o),ink=CREAM,wing=(a0,a1,b0,b1)=>body(m,f,a0,a1,b0,b1,y,[[6.6,ARCADE,4.4],[7.6,FRENCH,4.4]],ink,{rise:0,roof:'slate',over:.8})
    const top=wing(-42.7,42.7,9,26);for(const e of [-1,1])wing(...(e<0?[-42.7,-27]:[27,42.7]),-26,9.2);body(m,f,-9,9,-6,9.2,y,[[6.6,ARCADE,4.4],[7.6,FRENCH,4.4]],ink,{rise:0,roof:'slate'})
    for(let i=0;i<=19;i++){const a=-42.3+i*4.453;if(Math.abs(a)>13)box(m,f,a-.42,a+.42,26,26.42,y+.9,top-1.6,PALE)}
    for(const g of [side(f),side(back(f))])for(let i=0;i<=11;i++)box(m,g,-25.6+i*4.65-.42,-25.6+i*4.65+.42,42.7,43.1,y+.9,top-1.6,PALE)
    // The balustrade with its vases.
    for(const [g,s,d] of [[f,42.7,26],[side(f),26,42.7],[side(back(f)),26,42.7]]){pane(m,g,-s,s,d+.2,top,top+1.7,PALE,ARCADE,Math.round(s),1);pane(m,back(g),-s,s,-d+.4,top,top+1.7,PALE);for(let i=0;i<=Math.round(s/4.45);i++){const a=-s+.5+i*(2*s-1)/Math.round(s/4.45),[x,z]=at(g,a,d-.2);box(m,move(g,a,d-.2),-.5,.5,-.5,.5,top,top+1.9,PALE);lathe(m,x,z,[[.2,top+1.9],[.55,top+2.5,PALE],[.25,top+3,PALE]],8)}}
    portico(m,f,-13,13,26,6.4,y,14.2,6,PALE,{r:.78,steps:7,rise:4,roof:'lead'});box(m,f,-13,13,20.6,26,top,top+4.6,ink,'lead');cornice(m,f,-13,13,20.6,26,top+4,.4,.6,PALE)
    for(let i=0;i<6;i++)statue(m,...at(f,-11.8+i*4.72,25),top+4.6,2.9,PALE,{fine:false})
  },
  // Beside the museum: a palace of three storeys on arches, and St Elizabeth's behind the front of a house, with a small temple on its roof.
  elisabeth:(m,_,h,y,o)=>{
    const f=look(o),s=[[5.6,ARCADE,4],[4.8,FRENCH,4],[4,FRENCH,4]],p=move(f,-19,11),c=move(f,24,11)
    const a=body(m,p,-23,23,-9,9,y,s,PALE,{rise:5.6});box(m,p,-6.4,6.4,8,9.4,y+5.6,a,PALE,null,FRENCH,4.2,4.5,y+5.6);pediment(m,side(p),7,9.8,-6.8,6.8,a,2.8,'slate',PALE,'relief');for(const i of [-6,-2.1,2.1,6])box(m,p,i-.35,i+.35,9.4,9.75,y+5.7,a-.6,CREAM);lucarnes(m,p,-22,22,6,7.6,a+.3)
    body(m,move(f,-34,-9),-8,8,-11,11,y,s,PALE,{rise:5.6})
    const q=body(m,c,-18,18,-9,9,y,s,CREAM,{rise:6});box(m,c,-6,6,8,10,y,q,CREAM,null,ARCADE,4,5.6,y);pediment(m,side(c),7,10.4,-6.6,6.6,q,3,'slate',CREAM,'relief');for(const i of [-5.6,-2,2,5.6])box(m,c,i-.35,i+.35,10,10.35,y+5.7,q-.6,PALE)
    const [x,z]=at(c,0,2);box(m,move(c,0,2),-3,3,-3,3,q+3,q+6.4,CREAM);for(let i=0;i<8;i++)column(m,x+2.2*Math.cos(i*Math.PI/4),z+2.2*Math.sin(i*Math.PI/4),.24,q+6.4,q+10.6,PALE,6,false);drum(m,x,z,1.2,1.2,q+6.4,q+10.6,'shade',10);drum(m,x,z,2.7,2.7,q+10.6,q+11.2,PALE,16);dome(m,x,z,2.5,q+11.2,2.4,'copper',16)
  },
  // Government and law courts, 1875 to 1882, on the site of the castle: four wings round a court, high corners under bent roofs.
  government:(m,_,h,y,o)=>{
    const f=look(o),s=[[5.6,ARCADE,4.4],[5,LATTICE,4.4],[5,ARCADE,4.4],[3.6,WINDOWS,4.4]],ink='sandstone',L=57,W=45.5,d=16
    for(const e of [-1,1]){body(m,f,-L+8,L-8,...(e>0?[W-d,W]:[-W,-W+d]),y,s,ink,{rise:5.5});body(m,f,...(e>0?[L-d,L]:[-L,-L+d]),-W+8,W-8,y,s,ink,{rise:5.5})}
    for(const i of [-1,1])for(const j of [-1,1]){const g=move(f,i*(L-9),j*(W-9)),q=body(m,g,-10.4,10.4,-10.4,10.4,y,[...s,[2.4,WINDOWS,4.4]],ink,{rise:0});for(const [r0,r1,v0,v1] of [[10.6,8,0,6],[8,3,6,8.4]])for(const k of four(g))m.quad(put(k,-r0,r0,q+v0),put(k,r0,r0,q+v0),put(k,r1,r1,q+v1),put(k,-r1,r1,q+v1),'slate',SHINGLES,8,4);pane2(m,g,-3,3,-3,3,q+8.4,'slate')}
    for(const g of [f,back(f)]){const q=y+21;box(m,g,-12,12,W-4,W+2,y-skirt,q,ink,null,ARCADE,4.8,6.4,y);cornice(m,g,-12,12,W-4,W+2,q-1,.7,1,ink);for(let i=0;i<6;i++)column(m,...at(g,-11.2+i*4.48,W+2.6),.5,y+7,q-1.2,ink,8);pediment(m,side(g),W-5,W+2.8,-12.6,12.6,q,4.4,'slate',ink,'relief')}
  },
  // The old castle on the Fulda until the fire of 1811: four wings round a court, gables on all roofs, stair towers in the corners of the court.
  castle:(m,_,h,y,o)=>{
    const f=look(o),ink=[.8,.74,.62],L=62,W=48,d=15,tall=[[5,ARCADE,5],[4.8,WINDOWS,3.6],[4.8,WINDOWS,3.6],[4.4,WINDOWS,3.6]]
    const wing=(g,l,b)=>{const p=move(g,0,b-d/2),q=body(m,p,-l,l,-d/2,d/2,y,tall,ink,{rise:0,trim:RED});steep(m,p,-l,l,-d/2,d/2,q,11,ink);for(const e of [-1,1])scrolled(m,{...side(move(p,e*l,0)),...(e<0?back(side(p)):{}),...pick(move(p,e*(l+.1),0))},d/2,q,12,ink)
      const n=Math.round(l/13);for(const c of [p,back(p)])for(let i=0;i<n;i++){const a=-l+l*(2*i+1)/n;box(m,c,a-3,a+3,d/2-3,d/2+.1,q-.6,q+3.4,ink,null,WINDOWS,3,3.4);scrolled(m,move(c,a,d/2-.2),3.1,q+3.4,5.4,ink)}}
    for(const [g,l,b] of [[f,L,W],[back(f),L,W],[side(f),W,L],[side(back(f)),W,L]])wing(g,l,b)
    for(const i of [-1,1])for(const j of [-1,1]){const [x,z]=at(f,i*(L-d-2),j*(W-d-2));lathe(m,x,z,[[3.6,y-skirt],[3.6,y+25,ink,WINDOWS,6],[4,y+25.6,RED],[2.6,y+29,'slate'],[1.3,y+31,'slate'],[1.3,y+33.5,'slate',ARCADE,6],[1.7,y+34,'slate'],[0,y+h,'slate']],8)}
    for(const e of [-1,1]){const [x,z]=at(f,e*L,W);lathe(m,x,z,[[5.6,y-skirt],[5.4,y+22,ink,WINDOWS,10],[6,y+22.8,RED],[4,y+27,'slate'],[0,y+34,'slate']],14)}
  },
  // Jussow's Chattenburg, begun in 1817 and left at the ground floor when the elector died in 1821.
  ruin:(m,_,h,y,o)=>{const f=look(o);for(const [a0,a1,b0,b1] of [[-60,60,40,54],[-60,60,-54,-40],[-60,-44,-40,40],[44,60,-40,40]])for(const [c,d,e,g] of [[a0,a1,b1-1.4,b1],[a0,a1,b0,b0+1.4],[a0,a0+1.4,b0,b1],[a1-1.4,a1,b0,b1]])box(m,f,c,d,e,g,y-skirt,y+h,RED,[.7,.52,.43],ARCADE,5,h,y);for(let i=0;i<10;i++)column(m,...at(f,-22+i*4.9,57),1,y,y+h*(.5+.5*((i*7)%5)/4),RED,10,false)},
  // The royal theatre, opened in 1909 at the open end of the square: a front with giant columns, the round of the seats, and a high stage.
  theatre:(m,_,h,y,o)=>{
    const f=look(o),ink=PALE,s=[[5.6,ARCADE,4.6],[8.4,FRENCH,4.6]],roof={rise:6,roof:'slate',trim:CREAM}
    body(m,f,-24,24,22,40,y,s,ink,roof);body(m,f,-30,30,-14,24,y,s,ink,{...roof,rise:7});const q=body(m,f,-19,19,-34,-8,y,[[14,FRENCH,5],[9,WINDOWS,5]],ink,{...roof,rise:h-23});body(m,f,-30,30,-46,-30,y,s,ink,roof);body(m,f,28,56,-30,-8,y,[[5,ARCADE,4.6],[5,FRENCH,4.6]],ink,{...roof,rise:4});body(m,f,-44,-28,-12,14,y,[[5,ARCADE,4.6],[5,FRENCH,4.6]],ink,{...roof,rise:4})
    portico(m,f,-14,14,40,4.6,y+5.6,10,6,CREAM,{r:.7,steps:0,rise:4.4});box(m,f,-14.6,14.6,40,45,y-skirt,y+5.7,ink,null,ARCADE,4.6,5.4,y);for(const a of [-20,20])statue(m,...at(f,a,38),y+15,3.4,'bronze',{fine:false})
    const [x,z]=at(f,0,8);lathe(m,x,z,[[17,y+18],[17,y+20.6,PALE,ARCADE,24],[17.6,y+21,PALE],[14,y+23.4,'slate'],[7,y+25.4,'slate'],[0,y+26,'slate']],24);cornice(m,f,-19,19,-34,-8,q-1,.6,.8,CREAM)
  },
  // The theatre of the court on the corner of the Königsstraße, a palace turned into an opera house in 1769 and rebuilt by Bromeis in 1821.
  courttheatre:(m,_,h,y,o)=>{const f=look(o),s=[[4.6,COLUMNS,3.6],[4.8,FRENCH,3.6],[4,FRENCH,3.6]],q=body(m,f,-17,17,-29,29,y,s,PALE,{rise:h-13.4});for(const [g,e,d] of [[f,7,29],[side(f),8,17],[side(back(f)),8,17]]){box(m,g,-e,e,d-2,d+.8,y+4.6,q+1.6,PALE,null,FRENCH,3.6,4.8,y+4.6);for(const i of [-1,-.34,.34,1])box(m,g,i*(e-.4)-.35,i*(e-.4)+.35,d+.8,d+1.2,y+4.8,q+.8,CREAM);pediment(m,side(g),d-6,d+1.4,-e-.5,e+.5,q+1.6,3,'slate',PALE,'relief')}portico(m,f,-15,15,29,3,y,4.6,8,PALE,{r:.3,steps:2})},
  // The hall of the Huguenots, eight-sided, by Paul du Ry, 1698 to 1710, with a dome and lantern.
  octagon:(m,_,h,y,o)=>{const [x,z]=o.centre;lathe(m,x,z,[[12.2,y-skirt],[12.2,y+13,CREAM,LATTICE,8],[12.9,y+13.2,PALE],[12.9,y+14,PALE],[11.4,y+18,'slate'],[8,y+22.4,'slate'],[3,y+24.6,'slate'],[2.2,y+24.8,PALE],[2.2,y+29,PALE,ARCADE,8],[2.7,y+29.4,'copper'],[1.6,y+31.4,'copper'],[.2,y+32.6,'copper'],[0,y+h,'gilt']],8);const f=look(o);for(const g of four(f)){box(m,g,-3.6,3.6,8,13.6,y-skirt,y+11,CREAM);pane(m,g,-1.7,1.7,13.65,y,y+8,PALE,LATTICE);pediment(m,side(g),8,13.8,-4,4,y+11,2.2,'slate',CREAM)}},
  // Town Hall of 1905 to 1909 by Karl Roth: two cross wings, a long middle with a broad flight of steps, a slender turret on the roof.
  townhall:(m,_,h,y,o)=>{
    const f=look(o),s=[[5,ASHLAR,4],[5.4,LATTICE,4],[5.4,LATTICE,4],[3.6,WINDOWS,4]],ink=[.72,.66,.54],roof={rise:9,roof:'slate',trim:[.78,.72,.6]}
    body(m,f,-40,40,-2,16,y,s,ink,roof);for(const e of [-1,1]){const c=move(f,e*46.5,0),q=body(m,c,-8.6,8.6,-28,28,y,s,ink,roof);for(const g of [c,back(c)]){box(m,g,-6,6,27,28.4,y,q+2,ink,null,LATTICE,4,5.4,y+5);pediment(m,side(g),22,28.8,-6.6,6.6,q+2,4,'slate',ink,'relief')}}
    const q=y+19.4;box(m,f,-11,11,15,18.4,y-skirt,q,ink,null,LATTICE,4.4,5.4,y+5);for(let i=0;i<6;i++)column(m,...at(f,-10.4+i*4.16,19),.55,y+5.4,q-1,[.78,.72,.6],10);box(m,f,-11.4,11.4,18,19.8,q-1.2,q,ink);pediment(m,side(f),12,20,-12,12,q,5,'slate',ink,'relief')
    for(let i=0;i<9;i++)box(m,f,-9-(9-i)*.35,9+(9-i)*.35,18.4,24-i*.6,y-skirt,y+(i+1)*.55,PALE)
    const [x,z]=at(f,0,7);lathe(m,x,z,[[3.2,q],[3.2,q+11,ink,LATTICE,8],[3.6,q+11.5,ink],[2.6,q+14,'copper'],[1.7,q+15,'copper'],[1.7,q+19,'copper',ARCADE,8],[2.1,q+19.4,'copper'],[1,q+22,'copper'],[.25,q+26,'copper'],[0,y+h,'gilt']],12);lucarnes(m,f,-38,38,8,14,q+.6,ink)
  },
  // The Hessian State Museum by Theodor Fischer, 1910 to 1913, with its square tower.
  museum:(m,_,h,y,o)=>{const f=look(o),s=[[5,ASHLAR,5],[6,LATTICE,5],[5,WINDOWS,5]],ink=[.75,.69,.58],r={rise:7,roof:'tile',trim:ink};body(m,f,-32,32,8,24,y,s,ink,r);body(m,f,-32,-16,-24,9,y,s,ink,r);body(m,f,14,32,-18,9,y,s,ink,r);const g=move(f,-2,4);box(m,g,-6,6,-6,6,y-skirt,y+h-8,ink,null,ASHLAR,4,3);for(const k of four(g))for(const a of [-3.4,0,3.4])pane(m,k,a-1,a+1,6.05,y+h-14,y+h-9,ink,ARCADE);cornice(m,g,-6,6,-6,6,y+h-8.8,.5,.8,ink);hip(m,g,-6.6,6.6,-6.6,6.6,y+h-8,8,'tile',SHINGLES);portico(m,f,-6,6,24,3,y,7,4,ink,{r:.5,steps:5})},
  // Gallery of the old masters, 1871 to 1877, by Heinrich von Dehn-Rotfelser: closed walls below, light from above, loggias at the corners.
  gallery:(m,_,h,y,o)=>{const f=look(o),ink='sandstone',q=body(m,f,-43,43,-13.5,13.5,y,[[6.4,LATTICE,5],[9.4,ARCADE,5]],ink,{rise:0,roof:'glass'});box(m,f,-37,37,-7,7,q,q+2.2,'lead');gable(m,f,-37,37,-7.4,7.4,q+2.2,2.6,'glass','lead',CASEMENT);for(const e of [-1,1]){const c=move(f,e*36,0);body(m,c,-8,8,-14.6,14.6,y,[[6.4,LATTICE,5],[10.4,ARCADE,4.6]],ink,{rise:0,roof:'lead'});for(const g of [c,back(c)])for(let i=0;i<4;i++)column(m,...at(g,-7+i*4.67,15.1),.42,y+6.6,y+15.6,PALE,8)}portico(m,side(f),-6,6,43,4,y,7,4,PALE,{r:.45})},
  // The town hall for concerts, 1911 to 1914: a temple front, two low wings, a high hall behind.
  concert:(m,_,h,y,o)=>{const f=look(o),ink=[.82,.76,.64],r={rise:5,roof:'tile',trim:ink};body(m,f,-20,20,-30,24,y,[[6,LATTICE,5],[9,LATTICE,5]],ink,{...r,rise:h-15});for(const e of [-1,1])body(m,f,...(e<0?[-46,-19]:[19,46]),-20,14,y,[[5,ARCADE,4.5],[4.6,FRENCH,4.5]],ink,r);portico(m,f,-17,17,24,7,y,14,8,ink,{r:.8,steps:8,rise:5,roof:'tile'})},
  // The house for orange trees below the town, built for Landgrave Karl from 1702 to 1711: two long low galleries between three pavilions.
  orangery:(m,_,h,y,o)=>{
    const f=look(o),ink=[.9,.79,.55],r={trim:PALE,roof:'slate'};for(const e of [-1,1]){body(m,f,...(e<0?[-60,-12]:[12,60]),-5,6,y,[[8,FRENCH,4]],ink,{...r,rise:3});for(let i=0;i<12;i++)statue(m,...at(f,e*(14+i*4),6),y+8.1,2,PALE,{fine:false})}
    const q=body(m,f,-13,13,-8.5,9.5,y,[[7.4,ARCADE,5],[6.4,FRENCH,4.3]],ink,{...r,rise:0});for(const [r0,r1,v0,v1] of [[1,.78,0,3.6],[.78,.2,3.6,6]])for(const g of four(f)){const long=g.ux===f.ux&&g.uz===f.uz||g.ux===-f.ux&&g.uz===-f.uz,A=long?13.6:9.6,B=long?9.6:13.6;m.quad(put(g,-A*r0,B*r0,q+v0),put(g,A*r0,B*r0,q+v0),put(g,A*r1,B*r1,q+v1),put(g,-A*r1,B*r1,q+v1),'copper',SHINGLES,6,3)}
    pane2(m,f,-2.8,2.8,-2,2,q+6,'copper');const [x,z]=o.centre;lathe(m,x,z,[[1.6,q+6],[1.6,q+8.6,PALE,ARCADE,8],[1.9,q+8.9,'copper'],[0,q+11,'copper']],8)
    for(const e of [-1,1]){const c=move(f,e*64.5,0),t=body(m,c,-5.5,5.5,-7,8,y,[[7.4,FRENCH,3.7],[4.4,FRENCH,3.7]],ink,{...r,rise:0});for(const g of four(c)){const long=Math.abs(g.ux*f.ux+g.uz*f.uz)>.5,A=long?6:8,B=long?8:6;m.quad(put(g,-A,B,t),put(g,A,B,t),put(g,A*.35,B*.35,t+4.6),put(g,-A*.35,B*.35,t+4.6),'copper',SHINGLES,4,3)}pane2(m,c,-2.1,2.1,-2.8,2.8,t+4.6,'copper')}
    portico(m,f,-5,5,9.5,1.4,y,7.4,4,PALE,{r:.4,steps:3})
  },
  // The bath of marble (1722 to 1728) and the kitchen pavilion (1770): two cubes with a balustrade.
  cube:(m,_,h,y,o)=>{const f=look(o),q=body(m,f,-8.2,8.2,-8.2,8.2,y,[[6.6,FRENCH,3.3],[3.6,CASEMENT,3.3]],[.9,.79,.55],{rise:0,roof:'copper',trim:PALE});for(const g of four(f)){pane(m,g,-8.4,8.4,8.4,q,q+1.2,PALE,ARCADE,12,1);for(const a of [-8.2,-2.8,2.8])statue(m,...at(g,a,8.2),q+1.2,2,PALE,{fine:false});for(const a of [-8,-2.7,2.7,8])box(m,g,a-.35,a+.35,8.2,8.55,y+.9,q-.9,PALE)}hip(m,f,-7,7,-7,7,q+.2,3,'copper',SHINGLES)},
  // Church of the Unterneustadt, 1801 to 1808: a plain hall, a gable on columns and a slim tower.
  temple:(m,_,h,y,o)=>{const f=look(o),q=body(m,f,-9,9,-15,12,y,[[10,ARCADE,4.5]],PALE,{rise:5});portico(m,f,-7,7,12,3.6,y,9.4,4,PALE,{r:.5,rise:3});const [x,z]=at(f,0,6);box(m,move(f,0,6),-2.6,2.6,-2.6,2.6,q,q+9,PALE,null,ARCADE,5.2,8);cornice(m,move(f,0,6),-2.6,2.6,-2.6,2.6,q+8.4,.4,.6,PALE);lathe(m,x,z,[[2.4,q+9],[2.2,q+13,PALE,ARCADE,8],[2.6,q+13.4,PALE],[1.6,q+16,'slate'],[0,y+h,'slate']],8)},
  // Rosengarten's synagogue of 1836 to 1839, one of the first in the round-arched style, sacked in November 1938 and pulled down.
  synagogue:(m,_,h,y,o)=>{const f=look(o),ink=[.76,.68,.54],q=body(m,f,-9.4,9.4,-18.6,14,y,[[6.4,ARCADE,4.6],[6.4,ARCADE,4.6]],ink,{rise:0,trim:ink});gable(m,side(f),-18.6,14.4,-10,10,q,5.4,'slate',ink,SHINGLES);for(const e of [-1,1]){const c=move(f,e*7.4,15);box(m,c,-3,3,-3.6,3.6,y-skirt,y+16,ink,null,ARCADE,3,5.3,y);cornice(m,c,-3,3,-3.6,3.6,y+15.4,.35,.6,ink);hip(m,side(c),-4,4,-3.4,3.4,y+16,3,'slate',SHINGLES)}box(m,f,-4.6,4.6,13,17.4,y-skirt,y+14.4,ink,'slate',ARCADE,3,7,y)},
  // The first station front, 1852 to 1856, by Gottlob Engelhard: arches between two towers, two long side wings along the tracks.
  station:(m,_,h,y,o)=>{const f=look(o),ink=[.76,.66,.5],r={rise:4,trim:PALE},s=[[7,ARCADE,4.4],[5,WINDOWS,3.4]];body(m,f,-34,34,-9,9,y,s,ink,r);for(const e of [-1,1]){body(m,f,...(e<0?[-52,-34]:[34,52]),-12,12,y,[...s,[3.6,WINDOWS,3.4]],ink,r);const c=move(f,e*31,4);box(m,c,-3.4,3.4,-3.4,3.4,y-skirt,y+h-3,ink,null,ARCADE,3.4,5,y);cornice(m,c,-3.4,3.4,-3.4,3.4,y+h-3.8,.5,.8,PALE);hip(m,c,-4,4,-4,4,y+h-3,3,'slate',SHINGLES)}
    body(m,f,-52,-38,-130,-12,y,[[6,ARCADE,4.4],[4,WINDOWS,3.4]],ink,r);box(m,f,-10,10,9,13,y-skirt,y+7,ink,'lead',ARCADE,5,6.6,y);for(let i=0;i<4;i++){const a=-24+i*16;box(m,f,a-3.2,a+3.2,-150,-10,y-skirt,y+.9,'paving');for(let k=0;k<14;k++)box(m,f,a-.12,a+.12,-146+k*10,-145.7+k*10,y,y+5,'dark');m.quad(put(f,a-5,-10,y+5.6),put(f,a+5,-10,y+5.6),put(f,a+5,-150,y+5.6),put(f,a-5,-150,y+5.6),'lead');m.quad(put(f,a-5,-150,y+5.5),put(f,a+5,-150,y+5.5),put(f,a+5,-10,y+5.5),put(f,a-5,-10,y+5.5),'lead')}},
  // Houses of the Renaissance with scrolled gables: the Ottoneum (1603 to 1606), the stables, the arsenal. o.l and o.w are half lengths.
  gabled:(m,_,h,y,o)=>{const f=look(o),{l,w,n=3}=o,ink=o.ink||[.82,.74,.6],s=Array.from({length:o.storeys||3},(_,i)=>[i?3.8:4.6,i?WINDOWS:ARCADE,3.6]);if(o.court){for(const g of four(f)){const long=Math.abs(g.ux*f.ux+g.uz*f.uz)>.5,A=long?l:w,B=long?w:l,c=move(g,0,B-5),q=body(m,c,-A,A,-5,5,y,s,ink,{rise:0,trim:RED});steep(m,c,-A,A,-5,5,q,h-(q-y),ink);for(const e of [-1,1])scrolled(m,move(c,e*(A-5.2),4.9),5,q,h-(q-y)+1.5,ink)}return}
    const q=body(m,f,-l,l,-w,w,y,s,ink,{rise:0,trim:RED}),t=h-(q-y);steep(m,f,-l,l,-w,w,q,t,ink);for(const e of [-1,1])scrolled(m,{...side(e>0?back(f):f),...pick(move(f,e*(l+.1),0))},w,q,t+1.5,ink);for(const g of [f,back(f)])for(let i=0;i<n;i++)scrolled(m,move(g,-l+l*(2*i+1)/n,w-.1),Math.min(4.4,l/n*.62),q,t*.86,ink)},
  // Round or square towers of the old wall.
  tower:(m,_,h,y,o)=>{const [x,z]=o.centre,ink=[.68,.6,.5];if(o.round){lathe(m,x,z,[[4.7,y-skirt],[4.5,y+h*.62,ink,ASHLAR,10],[5,y+h*.64,ink],[5,y+h*.68,ink],[4.2,y+h*.7,'slate'],[0,y+h,'slate']],18);return}const f=look(o);box(m,f,-4.4,4.4,-4.4,4.4,y-skirt,y+h*.72,ink,null,ASHLAR,4,3);cornice(m,f,-4.4,4.4,-4.4,4.4,y+h*.7,.4,.6,ink);if(o.year<1780){hip(m,f,-4.8,4.8,-4.8,4.8,y+h*.72,h*.28,'slate',SHINGLES);return}lathe(m,x,z,[[4,y+h*.72],[4,y+h*.86,ink,ARCADE,12],[4.4,y+h*.87,'copper'],[2,y+h*.97,'copper'],[0,y+h,'copper']],16)},
  // Bellevue: a tall narrow house above the river meadows, once an observatory.
  bellevue:(m,_,h,y,o)=>{const f=look(o),q=body(m,f,-11,11,-10.8,10.8,y,[[4.6,ARCADE,3.6],[4.8,FRENCH,3.6],[3.6,FRENCH,3.6]],PALE,{rise:5});box(m,f,-11,-1,10.6,12,y+4.6,y+5,PALE);for(const a of [-10.4,-7.4,-4.4,-1.4])column(m,...at(f,a,11.6),.22,y,y+4.6,PALE,6,false);lucarnes(m,f,-10,10,3,9.4,q+.3)},
  // The house of the estates, 1834 to 1836, in the manner of a palace in Florence.
  estates:(m,_,h,y,o)=>{const f=look(o),ink=[.78,.7,.54];body(m,f,-31,31,2,20,y,[[6.4,ARCADE,4.2],[7,ARCADE,4.2],[3.6,WINDOWS,4.2]],ink,{rise:h-17,over:1.2});body(m,f,-12,12,-24,3,y,[[6.4,LATTICE,4.2],[6,LATTICE,4.2]],ink,{rise:4});box(m,f,-6.4,6.4,19,21,y-skirt,y+7,ink,'lead',ARCADE,4.2,6.6,y)},
  // Works of Henschel, builders of locomotives: rows of halls with light from above, and chimneys.
  works:(m,_,h,y,o)=>{const f=look(o),n=o.year<1870?4:8,ink='brickwork';for(let i=0;i<n;i++){const c=move(f,-97+i*27.5,0),d=60+((i*5)%3)*6;box(m,c,-12.6,12.6,-d,d,y-skirt,y+7,ink,null,LATTICE,5,6.6,y);gable(m,side(c),-d,d,-12.9,12.9,y+7,4.4,'slate',ink,SHINGLES);box(m,c,-2,2,-d+4,d-4,y+10,y+12.2,'glass','lead',CASEMENT,2,2)}for(const [a,b] of n>4?[[-60,-30],[-5,40],[40,-44],[76,20]]:[[-60,-30],[-10,30]]){const [x,z]=at(f,a,b);drum(m,x,z,2,1.2,y,y+h,ink,12)}},
  // A figure on a high base: Landgrave Frederick II since 1783.
  figure:(m,_,h,y,o)=>{const f=look(o);for(let i=0;i<3;i++)box(m,f,-3.4+i*.6,3.4-i*.6,-3.4+i*.6,3.4-i*.6,y-1,y+.3*(i+1),PALE);box(m,f,-1.3,1.3,-1.3,1.3,y+.9,y+h*.52,PALE);cornice(m,f,-1.3,1.3,-1.3,1.3,y+h*.5,.3,.35,PALE);statue(m,f.x,f.z,y+h*.55,h*.45,PALE,{fine:true})},
  // The Friedrichstor or Auetor, a gate of honour with colonnades between the square and the park.
  auegate:(m,_,h,y,o)=>{const f=look(o),ink=PALE;for(const e of [-1,1]){box(m,f,e*5-1.6,e*5+1.6,-1.8,1.8,y-skirt,y+10,ink);for(let i=0;i<7;i++)for(const b of [-1.5,1.5])column(m,...at(f,e*(9+i*3),b),.36,y,y+5,ink,8);box(m,f,...(e<0?[-28,-6.6]:[6.6,28]),-2.1,2.1,y+5,y+6.2,ink);for(const a of [10,18,26])statue(m,...at(f,e*a,0),y+6.2,1.9,ink,{fine:false})}box(m,f,-6.6,6.6,-1.8,1.8,y+7.6,y+10,ink);for(let i=0;i<8;i++){const t=i/8*Math.PI,u=(i+1)/8*Math.PI,p=(v,b)=>put(f,-3.4*Math.cos(v),b,y+4.6+3.2*Math.sin(v)),q=(v,b)=>put(f,-3.4*Math.cos(v),b,y+7.8);for(const b of [1.8,-1.8]){const w=[p(t,b),p(u,b),q(u,b),q(t,b)];m.quad(...(b>0?w:w.reverse()),ink)}m.quad(p(u,1.8),p(t,1.8),p(t,-1.8),p(u,-1.8),ink)}cornice(m,f,-6.6,6.6,-1.8,1.8,y+9.4,.4,.7,ink);statue(m,f.x,f.z,y+10,3,ink,{fine:false})}
}
function pick({x,z}){return {x,z}}
