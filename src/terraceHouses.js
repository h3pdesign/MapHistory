import {BLOCKS,PLAIN,SHINGLES,back,box,column,drum,frame,lid,put,side,skirt,statue} from './cityModel.js'
import {arched,at2,ball,face,flat,four,glass,mould,move,oval,pieces,pull,rail,range,reveal,square,sunk,tau,turn,turned,urn} from './stonework.js'

// The great houses of the time around 1900 by Brühl's Terrace: Paul Wallot's Diet building (1901 to 1907), Constantin Lipsius's
// Academy of Arts with its exhibition hall (1887 to 1894) and the Albertinum (1884 to 1887). Outlines and ridges follow the
// state survey's 3D model (GeoSN, LoD2). Eaves, storeys, the tower and the pavilions were measured in photographs of the river
// side of 1910 to 2003. The courts and the sides away from the river repeat what those show.
const PLINTH=[[0,-.6],[.35,-.6],[.35,1],[.15,1.25],[0,1.3]],BELT=[[0,0],[.14,.05],[.14,.35],[.4,.55],[.4,.78],[0,.88]],EAVE=[[0,-1.5],[.12,-1.45],[.12,-.75],[.3,-.6],[.4,-.35],[.9,-.1],[1,.25],[-.4,.3]]
const COPPER=[.36,.42,.4],LEAD=[.4,.42,.43],GLASS=[.45,.55,.55]
export const looking=g=>Math.atan2(g.ux,g.uz)+Math.PI/2
export const figure=(m,g,a,b,y,h,ink)=>statue(m.posts||m,...at2(g,a,b),y,h,ink,{fine:true,turn:looking(g)})
export const ring=(f,points)=>({ring:points.map(([a,b])=>at2(f,a,b)),holes:[]})
export const rect=(a0,a1,b0,b1)=>[[a0,b1],[a1,b1],[a1,b0],[a0,b0],[a0,b1]]
export const lathe=(m,x,z,rows,n)=>{for(let i=1;i<rows.length;i++){const [r0,y0]=rows[i-1],[r1,y1,ink]=rows[i];drum(m,x,z,r0,r1,y0,y1,ink,n)}}

// A window with frame, sill and, if asked for, a pediment.
export function light(m,g,a,[foot,head,w=1,round,crown],y,ink){
  const at=flat(g,0),p=m.posts||m,r=(round?arched:square)(a,w,y+foot,y+head),top=y+head
  reveal(m,at,r,0,.45,ink);glass(m,at,a,w,y+foot,top,.36)
  box(p,g,a-w-.4,a+w+.4,0,.26,y+foot-.3,y+foot,ink);for(const s of [-1,1])box(p,g,Math.min(a+s*w,a+s*(w+.26)),Math.max(a+s*w,a+s*(w+.26)),0,.14,y+foot,top-(round?w:0),ink)
  if(round){box(p,g,a-.2,a+.2,0,.3,top-.05,top+.7,ink);return r}
  box(p,g,a-w-.3,a+w+.3,0,.18,top,top+.32,ink)
  if(crown)pull(p,at,[[a-w-.5,0],[a,crown],[a+w+.5,0]],[[0,top+.45],[.4,top+.5],[.4,top+.75],[0,top+.8]],ink,ink)
  return r
}
// The walls along a line of points, which look to the right of it. rows: storeys as [foot, head, half the width, round, pediment].
// orders: half columns between the windows from one height to another.
export function walls(m,f,points,y,eave,ink,rows,{step=4,orders,belts=[],foot=0,skip}={}){
  pieces(f,points).forEach(({g,l},k)=>{
    const n=Math.max(1,Math.floor(l/step)),d=l/n,holes=[]
    if(l>3.4&&!skip?.(k))for(let i=0;i<n;i++)for(const [j,r] of rows.entries())holes.push(light(m,g,-l/2+d*(i+.5),r[4]&&(i%2)?[...r.slice(0,4),0]:r,y,ink))
    face(m,flat(g,0),[[-l/2,y+foot],[l/2,y+foot],[l/2,y+eave],[-l/2,y+eave]],holes,ink);if(!foot)sunk(m,g,l,y,ink)
    if(orders&&l>7&&!skip?.(k))for(let i=0;i<=n;i++){const a=Math.min(l/2-.5,Math.max(-l/2+.5,-l/2+d*i));column(m.posts||m,...at2(g,a,.16),.42,y+orders[0],y+orders[1],ink,8);box(m,g,a-.6,a+.6,-.1,.62,y+orders[0]-1,y+orders[0],ink)}
  })
  if(!foot)mould(m,f,points,y,PLINTH,ink);for(const b of belts)mould(m,f,points,y+b,BELT,ink);mould(m,f,points,y+eave,EAVE,ink)
}
// A roof that slopes from an outline to a smaller one, and its flat top.
export function mansard(m,f,low,high,y0,y1,ink,kind=SHINGLES,top=ink,hole){
  const n=low.length;low.forEach(([a,b],i)=>{const j=(i+1)%n,[c,d]=low[j],[e,g]=high[j],[h,k]=high[i],l=Math.hypot(c-a,d-b);m.quad(put(f,a,b,y0),put(f,c,d,y0),put(f,e,g,y1),put(f,h,k,y1),ink,kind,l,Math.hypot(e-c,g-d,y1-y0))})
  lid(m,{ring:high.map(([a,b])=>at2(f,a,b)),holes:hole?[hole.map(([a,b])=>at2(f,a,b))]:[]},y1,top)
}
const arms=(m,g,a,b,y,h,ink)=>{if(h>4){figure(m,g,a,b,y,h,ink);for(const s of [-1,1])figure(m,g,a+s*h*.4,b,y,h*.62,ink);return}const x=at2(g,a,b),p=m.posts||m;turn(p,...x,y,[[.5,0],[.9,.25],[1,.55],[.6,.8],[.35,.86],[.5,.92],[0,1]].map(([r,v])=>[r*h*.38,v*h]),ink,9);for(const s of [-1,1])figure(m,g,a+s*h*.55,b,y,h*.75,ink)}
// A square storey of a tower, open on all sides, with columns at its corners.
export function open(m,t,s,y0,y1,w,ink,{round=true,sill=0,r=.5,deep=1.2}={}){
  for(const g of four(t)){
    const at=flat(g,s),b=turned(move(g,0,s-deep),Math.PI),h=(round?arched:square)(0,w,y0+sill+.02,y1-1.2);face(m,at,[[-s,y0],[s,y0],[s,y1],[-s,y1]],[h],ink);face(m,flat(b,0),[[-s+deep,y0],[s-deep,y0],[s-deep,y1],[-s+deep,y1]],[h],ink);reveal(m,at,h,0,deep,ink)
    for(const e of [-1,1])for(const k of [.86,.6])if(s*k-r>w+.05){column(m,...at2(g,e*s*k,s+r*.75),r,y0+.6,y1,ink,10,true);box(m,g,e*s*k-r*1.3,e*s*k+r*1.3,s-.1,s+r*2,y0-.2,y0+.6,ink)}
    if(round)pull(m,at,range(9,i=>{const v=i/8*Math.PI;return [-(w+.25)*Math.cos(v),(w+.25)*Math.sin(v)]}),[[0,y1-1.2-w-.2],[.18,y1-1.2-w-.2],[.18,y1-1.2-w+.2],[0,y1-1.2-w+.2]],ink,ink)
  }
  lid(m,ring(t,rect(-s,s,-s,s).slice(0,4)),y0+.02,ink);box(m,t,-s,s,-s,s,y1-.4,y1,ink)
}
// Its entablature stands out above the columns.
export const entablature=(m,t,s,y,h,ink)=>{box(m,t,-s,s,-s,s,y,y+h,ink);mould(m,t,rect(-s,s,-s,s),y+h-.55,[[0,-h+.55],[.05,-h+.6],[.05,-.3],[.55,0],[.65,.5],[-.3,.55]],ink);for(const g of four(t))for(const e of [-1,1])box(m,g,e*s*.74-s*.24,e*s*.74+s*.24,s-.1,s+.45,y,y+h-.2,ink)}

/** The Diet building. The tower stands before its front on the terrace, 56 metres with the gilt Saxonia. */
export function staendehaus(m,f,y,h,ink){
  const A=[-41.8,-21.8],B=[35.1,-35.2],C=[40.5,-.8],D=[38.9,37.3],E=[-43.3,20.2],inner=[[-35.9,15.5],[33,29.5],[33.1,-4],[29.9,-26.8],[-35.4,-16.3]],court=[[-13.6,-9.2],[-14,9.3],[10.2,14.6],[11.6,10],[11,-13.3]],R=32.4,V=22.3
  const rows=[[1.2,4.3,.95],[6.6,9.8,.95],[12.4,16.4,1,false,.7],[18.4,19.8,.7]],o={step:4.2,belts:[5,10.9]}
  walls(m,f,[E,D,C,B],y,V,ink,rows,o)
  // The river front: left of the tower tall round windows between half columns, right of it straight ones.
  const river=pieces(f,[B,A])[0],T=river.g,L=river.l,x=L/2-23.6,p=(a,b)=>{const v=put(T,a,b,0),g=at2(f,0,0),d=[v[0]-g[0],v[2]-g[1]];return [d[0]*f.ux+d[1]*f.uz,d[1]*f.ux-d[0]*f.uz]}
  walls(m,f,[B,p(x-6,0)],y,V,ink,[[1.2,4.3,.95],[6.6,9.8,.95],[12.4,18.3,1.05,true]],{step:3.95,belts:[5,10.9],orders:[12.2,19.6]});walls(m,f,[p(x+6,0),A],y,V,ink,rows,o);walls(m,f,[A,E],y,V,ink,rows,o)
  // Roof with a flat top round the court, and the glass over the halls.
  mansard(m,f,[E,D,C,B,A],inner,y+V+.2,y+R,COPPER,SHINGLES,[.42,.45,.43],court);walls(m,f,[...court,court[0]],y+9,R-9,ink,rows.slice(0,3),{step:4.2,foot:.01});lid(m,ring(f,court),y+9,GLASS)
  for(const [a0,a1,b0,b1] of [[-29,-18,-9,9],[15,29,-18,-6],[15,29,4,22]]){box(m,f,a0,a1,b0,b1,y+R,y+R+.7,COPPER);const c=(b0+b1)/2;for(const s of [-1,1]){const q=(a,b,v)=>put(f,a,b,y+R+v);m.quad(...(s>0?[q(a0,b1,.7),q(a1,b1,.7),q(a1,c,2),q(a0,c,2)]:[q(a1,b0,.7),q(a0,b0,.7),q(a0,c,2),q(a1,c,2)]),GLASS)}}
  // Houses on the roof: one over the river front, two bays to Augustusstraße.
  const house=(g,w,b,top,deep,s=ink)=>{box(m,g,-w,w,b-deep,b,y+V,y+top,s);mould(m,g,rect(-w,w,b-deep,b),y+top,EAVE,s);const h=light({quad(){},tri(){}},g,0,[V+1.4,top-1.6,1.2],y,s),at=flat(g,b+.04);m.quad(at(-1.4,y+V+1.4,0),at(1.4,y+V+1.4,0),at(1.4,y+top-1.7,0),at(-1.4,y+top-1.7,0),'shade');return h}
  {const g=move(T,x-46,0);house(g,3.2,.7,30.2,6);pull(m,flat(g,.8),range(9,i=>{const v=i/8*Math.PI;return [-3.2*Math.cos(v),1.9*Math.sin(v)]}),[[0,y+30.2],[.4,y+30.3],[.4,y+30.8],[-.8,y+30.9]],ink,ink);face(m,flat(g,.7),range(9,i=>{const v=i/8*Math.PI;return [3.2*Math.cos(v),y+30.2+2*Math.sin(v)]}),[],ink);arms(m,g,0,.4,y+30.6,2.6,ink)}
  const south=pieces(f,[E,D])[0];for(const a of [-19,8]){const g=move(south.g,a-(E[0]+D[0])/2,0);box(m,g,-3.4,3.4,-1,1.1,y+5,y+V,ink);for(const r of [rows[1],rows[2]]){const at=flat(g,1.14);m.quad(at(-2.1,y+r[0],0),at(2.1,y+r[0],0),at(2.1,y+r[1],0),at(-2.1,y+r[1],0),'shade');for(const e of [-1,1])box(m,g,e*1.05-.12,e*1.05+.12,1,1.3,y+r[0],y+r[1],ink)}house(g,3.4,1.1,27.4,7);mansard(m,g,rect(-3.9,3.9,-6.4,1.7).slice(0,4),rect(-1.6,1.6,-6,-1).slice(0,4),y+27.6,y+31,COPPER)}
  // The middle of the front on Schloßplatz: three doors, columns through two floors, the arms of the kingdom.
  {const w=pieces(f,[A,E])[0],g=move(w.g,-(-.9-(A[1]+E[1])/2),0),c=5.2;box(m,g,-c,c,-3,1.5,y-skirt,y+5.4,ink);box(m,g,-c,c,-3,.7,y+5.4,y+27,ink)
    for(const a of [-3.2,0,3.2]){const d=flat(g,1.52);m.quad(d(a-1,y+.2,0),d(a+1,y+.2,0),d(a+1,y+4.2,0),d(a-1,y+4.2,0),[.26,.17,.11]);const u=flat(g,.74);for(const [v0,v1] of [[6.8,10],[12.4,17.4]])m.quad(u(a-.95,y+v0,0),u(a+.95,y+v0,0),u(a+.95,y+v1,0),u(a-.95,y+v1,0),'shade')}
    for(const a of [-4.7,-1.6,1.6,4.7])column(m,...at2(g,a,1.25),.55,y+6.4,y+19.6,ink,12,true);box(m,g,-c-.2,c+.2,-1,1.9,y+5.3,y+6.4,ink);mould(m,g,rect(-c-.2,c+.2,-2,1.9),y+V-.6,[[0,-2],[.05,-1.95],[.05,-.6],[.6,-.1],[.7,.4],[-.5,.5]],ink);box(m,g,-c-.2,c+.2,-2,1.9,y+19.6,y+V,ink)
    mould(m,g,rect(-c,c,-3,.7),y+27,EAVE,ink);arms(m,g,0,-.6,y+27.2,4.6,ink);for(const a of [-4.7,4.7])figure(m,g,a,1.2,y+V,3,ink)}
  // The tower.
  const t=move(T,x,-.6),[tx,tz]=at2(t,0,0),b=6
  for(const g of four(t)){const l=2*b;const holes=[light(m,move(g,0,b),0,[12.4,16.6,1.1,false,.8],y,ink)];sunk(m,move(g,0,b),l,y,ink);face(m,flat(g,b),[[-b,y],[b,y],[b,y+22.5],[-b,y+22.5]],holes,ink)}
  mould(m,t,rect(-b,b,-b,b),y,PLINTH,ink);mould(m,t,rect(-b,b,-b,b),y+10.9,BELT,ink);mould(m,t,rect(-b,b,-b,b),y+22.4,EAVE,ink);lid(m,ring(t,rect(-b,b,-b,b).slice(0,4)),y+22.5,ink)
  box(m,t,-5.1,5.1,-5.1,5.1,y+22.5,y+24.6,ink);for(const u of [-1,1])for(const v of [-1,1])figure(m,side(side(t)),u*5.4,v*5.4,y+22.8,3.4,ink)
  open(m,t,4.5,y+24.6,y+34.4,2.15,ink,{r:.55});entablature(m,t,4.7,y+34.4,2.2,ink)
  box(m,t,-4.1,4.1,-4.1,4.1,y+36.6,y+38.6,ink);for(const u of [-1,1])for(const v of [-1,1])figure(m,side(t),u*4.4,v*4.4,y+36.6,2.8,ink)
  open(m,t,3.9,y+38.6,y+44.4,1.5,ink,{round:false,r:.4,deep:1});entablature(m,t,4.05,y+44.4,1.5,ink)
  // The storey with round windows, its corners cut, and the dome.
  const k=2.3,s=3.8,cut=[[-k,s],[k,s],[s,k],[s,-k],[k,-s],[-k,-s],[-s,-k],[-s,k]];pieces(t,[...cut,cut[0]]).forEach(({g,l},i)=>{const at=flat(g,0),r=i%2?[]:[oval(0,y+47.3,.7,.7,12)];face(m,at,[[-l/2,y+45.9],[l/2,y+45.9],[l/2,y+48.6],[-l/2,y+48.6]],r,ink);for(const q of r){reveal(m,at,q,0,.5,ink);m.quad(at(-.8,y+46.5,.5),at(.8,y+46.5,.5),at(.8,y+48.1,.5),at(-.8,y+48.1,.5),'shade')}if(i%2)arms(m,g,0,.3,y+45.9,2,ink)})
  mould(m,t,[...cut,cut[0]],y+48.5,[[0,-.3],[.1,-.25],[.45,.1],[.5,.4],[-.4,.45]],ink);lathe(m,tx,tz,[[4,y+48.8],[3.95,y+49.4,COPPER],...range(7,i=>{const v=(i+1)/7*1.35;return [3.95*Math.cos(v),y+49.4+3.9*Math.sin(v),COPPER]}),[.6,y+53.3,COPPER],[.75,y+53.6,COPPER],[.45,y+54,COPPER],[0,y+54,COPPER]],20);statue(m,tx,tz,y+54,h-54,'gilt',{fine:true,turn:looking(T)})
}

// A pavilion of the Academy: a deep niche under an arch in its front, a gilt genius on top.
function pavilion(m,f,a0,a1,b0,b1,y,g0,ink,rows,o){
  const top=28.4,c=[(a0+a1)/2,(b0+b1)/2],half=(a1-a0)/2,p=rect(a0,a1,b0,b1);walls(m,f,p,y,top,ink,rows,{...o,skip:k=>k===2});mould(m,f,p,y+20.2,EAVE,ink)
  const g=back(move(f,c[0],b0)),n=.05
  for(const s of [-1,1])for(const a of [3.4,5.6])column(m,...at2(g,s*a,.75),.55,y+g0+1.4,y+19,ink,12,true);box(m,g,-half,half,-.2,1.5,y-skirt,y+g0+1.4,ink);box(m,g,-half,half,-.2,1.5,y+19,y+20.8,ink)
  const at=flat(g,n);for(const [v0,v1,w] of [[g0+2,g0+5.4,1.3],[g0+7,18,1.5]])m.quad(at(-w,y+v0,0),at(w,y+v0,0),at(w,y+v1,0),at(-w,y+v1,0),'shade')
  const e=flat(g,1.2),big=arched(0,3,y+21,y+28,3,14);face(m,e,[[-half+.6,y+20.8],[half-.6,y+20.8],[half-.6,y+27.6],[0,y+30.6],[-half+.6,y+27.6]],[big],ink);reveal(m,e,big,0,1.15,ink);m.quad(e(-3,y+21,1.1),e(3,y+21,1.1),e(3,y+28,1.1),e(-3,y+28,1.1),[.3,.27,.24]);pull(m,e,[[-half+.2,0],[0,3],[half-.2,0]],[[0,y+27.5],[.5,y+27.6],[.5,y+28],[-1.2,y+28.1]],ink,ink)
  for(const s of [-1,1]){m.quad(put(g,s*(half-.6),s>0?1.2:-1,y+20.8),put(g,s*(half-.6),s>0?-1:1.2,y+20.8),put(g,s*(half-.6),s>0?-1:1.2,y+27.6),put(g,s*(half-.6),s>0?1.2:-1,y+27.6),ink);figure(m,g,s*(half-.9),.6,y+28.2,2.8,ink)}
  figure(m,g,0,.7,y+21,3.6,ink);genius(m,g,0,.4,y+30.7,4.6)
  // Roof with a square lantern.
  const r=(d)=>rect(a0-.5+d,a1+.5-d,b0+.2+d,b1+.5-d).slice(0,4);mansard(m,f,r(0),r(3.4),y+top+.3,y+30.2,LEAD);box(m,f,a0+3,a1-3,b0+3.6,b1-3,y+30.2,y+32,LEAD);mould(m,f,rect(a0+3,a1-3,b0+3.6,b1-3),y+32,[[0,-.3],[.4,0],[.45,.25],[-.3,.3]],LEAD);mansard(m,f,r(3.2),r(5.4),y+32.3,y+33.4,LEAD)
}
const genius=(m,g,a,b,y,h)=>{statue(m,...at2(g,a,b),y,h*.8,'gilt',{fine:true,turn:looking(g)});for(const s of [-1,1]){const p=(u,v)=>put(g,a+s*u*h,b-.12*h,y+v*h),w=[p(.06,.52),p(.34,.72),p(.4,1),p(.12,.76)];m.quad(...w,'gilt');m.quad(...w.reverse(),'gilt')}}
// A glass roof on a hall, with its bars.
const skylight=(m,f,a0,a1,b0,b1,y,rise,ink)=>{const c=(b0+b1)/2,q=(a,b,v)=>put(f,a,b,y+v),n=Math.round((a1-a0)/2.4);m.quad(q(a0,b1,0),q(a1,b1,0),q(a1,c,rise),q(a0,c,rise),GLASS);m.quad(q(a1,b0,0),q(a0,b0,0),q(a0,c,rise),q(a1,c,rise),GLASS);m.tri(q(a1,b1,0),q(a1,b0,0),q(a1,c,rise),ink);m.tri(q(a0,b0,0),q(a0,b1,0),q(a0,c,rise),ink);const p=m.posts||m;for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;for(const [b,s] of [[b1,1],[b0,-1]])p.quad(q(a-s*.1,b,.1),q(a+s*.1,b,.1),q(a+s*.1,c,rise+.1),q(a-s*.1,c,rise+.1),LEAD)}}

/** The Academy of Arts. foot: how high the terrace lies above the lanes behind it. */
export function academy(m,f,y,h,ink,foot=6.4){
  const g=foot,rows=[[g+1.4,g+4.6,.95],[g+7,g+11.6,1.05]],o={step:3.9,belts:[g+5.6]},low=[[1.4,4.4,.9],[6.6,10.6,1]]
  // The front on the river: two long wings between three pavilions.
  walls(m,f,rect(-60,-9,-55,-42),y,20.8,ink,rows,{...o,orders:[g+6.8,18.9]})
  for(const [a0,a1] of [[-58,-46.4],[-32.6,-9]]){const w=back(move(f,(a0+a1)/2,-55)),l=a1-a0;rail(m,w,l,y+21,ink);mansard(m,f,rect(a0,a1,-54.4,-42).slice(0,4),rect(a0,a1,-51.5,-45).slice(0,4),y+21,y+26.2,LEAD);for(let i=0,n=Math.round(l/4);i<n;i++){const a=-l/2+l*(i+.5)/n,q=(u,b,v)=>put(w,a+u,b,y+v);m.quad(q(-1.1,-1,22.2),q(1.1,-1,22.2),q(1.1,-2.75,25.2),q(-1.1,-2.75,25.2),GLASS);ball(m.posts||m,w,a+l/n/2,-.2,y+22.2,.9,ink)}const p=m.posts||m;for(let a=-l/2;a<l/2;a+=.8)box(p,w,a,a+.12,-3.6,-3.48,y+26.2,y+27.1,LEAD)}
  pavilion(m,f,-9,4,-57.1,-41.2,y,g,ink,[...rows,[23,25.6,.9,false,.7]],{step:6,belts:[g+5.6]});pavilion(m,f,-71,-58,-57.1,-41.2,y,g,ink,[...rows,[23,25.6,.9,false,.7]],{step:6,belts:[g+5.6]})
  // The middle with its colossal columns and the dome of eight sides.
  {const c=[-46.4,-32.6],p=rect(...c,-58.2,-45);walls(m,f,p,y,26.2,ink,[],{});mould(m,f,p,y+20.2,EAVE,ink);const w=back(move(f,-39.5,-58.2)),at=flat(w,.04)
    box(m,w,-6.9,6.9,0,2.2,y-skirt,y+g+1.2,ink);for(const a of [-6,-4.2,4.2,6])column(m,...at2(w,a,1.1),.7,y+g+1.2,y+18.8,ink,14,true);box(m,w,-6.9,6.9,0,2,y+18.8,y+20.8,ink);mould(m,w,rect(-6.9,6.9,-.5,2),y+20.6,EAVE,ink)
    const door=arched(0,1.7,y+g+1.2,y+g+6),win=arched(0,2,y+g+7.4,y+18);for(const [r,ink_] of [[door,[.26,.17,.11]],[win,'shade']]){for(let i=1;i<r.length-1;i++)m.tri(at(...r[0],0),at(...r[i],0),at(...r[i+1],0),ink_)}for(let i=0;i<5;i++)box(m,w,-4-i*.4,4+i*.4,0,3+i*.45,y+g-.2-(i===4?1:0),y+g+1.2-i*.28,ink)
    for(const a of [-6,-4.2,4.2,6])figure(m,w,a,1.2,y+21,3,ink);arms(m,w,0,.6,y+21,4.6,ink);genius(m,w,0,1.2,y+25,2.6)
    const oct=(r,y0)=>range(8,i=>{const v=(i+.5)/8*tau;return [-39.5+r*Math.cos(v),-51.6+r*Math.sin(v)]}),x=at2(f,-39.5,-51.6),steps=[[6.5,26.4],[6.3,28],[6,29.6],[5.1,31.8],[3.8,33.3],[2.2,34.2]]
    for(let i=1;i<steps.length;i++)oct(1).forEach((_,k)=>{const P=([r,v],j)=>{const q=oct(r)[j%8];return put(f,q[0],q[1],y+v)};const a=P(steps[i-1],k+1),b=P(steps[i-1],k),c_=P(steps[i],k),d=P(steps[i],k+1);m.quad(b,a,d,c_,i>1&&i<5?GLASS:LEAD);m.quad(a,b,c_,d,i>1&&i<5?GLASS:LEAD)})
    for(let k=0;k<8;k++)for(let i=1;i<steps.length;i++){const v=(k+.5)/8*tau,P=([r,q],s)=>put(f,-39.5+(r+.12)*Math.cos(v)-s*Math.sin(v)*.22,-51.6+(r+.12)*Math.sin(v)+s*Math.cos(v)*.22,y+q);m.quad(P(steps[i-1],1),P(steps[i-1],-1),P(steps[i],-1),P(steps[i],1),LEAD);m.quad(P(steps[i-1],-1),P(steps[i-1],1),P(steps[i],1),P(steps[i],-1),LEAD)}
    lathe(m,...x,[[2.3,y+34.2],[1.6,y+35.2,LEAD],[.3,y+36.2,LEAD],[.45,y+36.7,LEAD],[0,y+37.6,LEAD]],8)}
  // Studios round the court, the bow on Brühlsche Gasse, the west wing.
  const flatRoof=(p,v)=>{lid(m,ring(f,p),y+v,LEAD)}
  {const p=[[-84,-41.4],[-83,-19],[-72,-19],[-72,-10],[-66.8,-10],[-66.8,5.4],[-15.5,5.4],[-15.5,-14],[-4,-16.5],[4,-15.6],[4,-42]];walls(m,f,p,y,14.7,ink,low,{step:4,belts:[5.6]});const c=[[-9.5,-41.4],[-9.5,-19],[-18.5,-12.6],[-61,-12.6],[-67,-20],[-67,-41.4]];walls(m,f,c,y,14.7,ink,low,{step:4,belts:[5.6]});lid(m,{ring:p.map(q=>at2(f,...q)),holes:[c.map(q=>at2(f,...q))]},y+14.8,LEAD);skylight(m,f,-60,-20,-9,2,y+15,2.8,LEAD)}
  {const p=[[-54.4,5],...range(9,i=>{const v=Math.PI-i/8*Math.PI;return [-39.8+11.2*Math.cos(v),7.5+11.2*Math.sin(v)]}),[-25.4,5]];walls(m,f,p,y,16.6,ink,[[1.4,4.4,.9],[6.6,12.6,1.1,true]],{step:4,belts:[5.6]});lathe(m,...at2(f,-39.8,7.5),[[11.6,y+16.8],[9,y+19.4,LEAD],[4,y+21,GLASS],[0,y+21.2,LEAD]],24)}
  {const p=rect(-76.6,-64,-9,21);walls(m,f,p,y,26.6,ink,[...low,[13.4,17.4,1,false,.7],[20,23,.9]],{step:4.2,belts:[5.6,12.2]});mansard(m,f,rect(-77.2,-63.4,-9.6,21.6).slice(0,4),rect(-73,-67.6,-5,17).slice(0,4),y+26.9,y+30,LEAD)}
  // The low wing towards the Albertinum, with a round pavilion under a small dome.
  {const p=[[4,-42],[11,-42],[17.8,-39],[23.5,-35],[31,-45],[19.4,-54.5],[4,-54.5]];walls(m,f,p,y,14.5,ink,[[g+1.2,g+6,1,true]],{step:4});flatRoof(p,14.6);const x=at2(f,18.6,-52);lathe(m,...x,[[5.6,y-skirt],[5.6,y+15,ink],[6.1,y+15.4,ink],[5.4,y+15.8,ink],[4.4,y+16,ink],[4.4,y+18,ink],[4.9,y+18.3,ink],[4.3,y+18.8,LEAD],[3.7,y+20.4,LEAD],[2,y+21.7,LEAD],[.3,y+22.2,LEAD],[0,y+23.4,LEAD]],20);for(let i=0;i<8;i++){const w=turned(move(f,18.6,-52),i/8*tau),at=flat(w,4.5),r=oval(0,y+17,.75,.6,10);for(let k=1;k<9;k++)m.tri(at(...r[0],0),at(...r[k],0),at(...r[k+1],0),'shade');const d=flat(w,5.66);m.quad(d(-1,y+g+1,0),d(1,y+g+1,0),d(1,y+13,0),d(-1,y+13,0),'shade')}}
  // The exhibition hall, turned towards the garden: the round hall with its folded glass dome, three wings, the temple front.
  const e=turned(f,Math.atan2(-.772,.636)),[X,Z]=at2(f,0,0),hall=[[g+1.4,g+5,1],[g+8,18.4,1.25,true]]
  {const w=12.9,cb=1.6;walls(m,e,[[8,w+cb-.5],[36.5,w+cb-.5],[36.5,-w+cb+.5],[8,-w+cb+.5]],y,23.4,ink,hall,{step:4.3,belts:[g+6]});lid(m,ring(e,rect(8,36.5,-w+cb,w+cb).slice(0,4)),y+23.6,LEAD);skylight(m,e,10,36,-8,11,y+23.8,5.4,LEAD)
    const q=rect(35.5,51.5,-w+cb,w+cb);walls(m,e,q,y,28.8,ink,hall,{step:4.6,belts:[g+6]});mould(m,e,q,y+21,EAVE,ink);lid(m,ring(e,q.slice(0,4)),y+29,LEAD);rail(m,move(turned(e,-Math.PI/2),0,51.5),2*w-2,y+29.1,ink);skylight(m,e,38,49,-7,10,y+29.2,3,LEAD)
    // Six columns under a gable, reliefs, and a wide flight of steps.
    const t=move(turned(e,-Math.PI/2),-cb,51.5),z=12;box(m,t,-z,z,-1,4.4,y-skirt,y+g+1.4,ink);for(const a of [-11,-7.6,-3,3,7.6,11])column(m,...at2(t,a,3.4),.8,y+g+1.4,y+19,ink,14,true);box(m,t,-z,z,-.5,4.4,y+19,y+21.2,ink);mould(m,t,rect(-z,z,-1,4.4),y+21.1,EAVE,ink)
    const u=flat(t,4);face(m,u,[[-z+2,y+21.4],[z-2,y+21.4],[0,y+26]],[],ink);pull(m,u,[[-z+1.4,0],[0,4.9],[z-1.4,0]],[[0,y+21.3],[.6,y+21.4],[.6,y+21.9],[-3.6,y+22]],ink,LEAD);for(const a of [-5,-2.6,0,2.6,5])figure(m,t,a,4.2,y+21.6,3.6-Math.abs(a)*.42,ink);genius(m,t,0,2.6,y+26.6,3.8);for(const a of [-11,11])figure(m,t,a,3.2,y+21.6,3.6,ink)
    const d=flat(t,.05),r=arched(0,2.2,y+g+1.5,y+17);for(let i=1;i<r.length-1;i++)m.tri(d(...r[0],0),d(...r[i],0),d(...r[i+1],0),'shade');for(const s of [-1,1])figure(m,t,s*5.3,1.2,y+g+1.6,4,ink);for(let i=0;i<7;i++)box(m,t,-9-i*.3,9+i*.3,4,4.6+i*.45,y+g-.5-(i===6?1:0),y+g+1.4-i*.24,ink)}
  for(const p of [rect(-16.3,-1.5,-.5,21.3),null]){const q=p||[[.5,-.9],[17.2,12.9],[26.7,1.5],[10,-12.4],[.5,-.9]].slice();const w=p?p:[...q];walls(m,f,w,y,28.8,ink,[[1.4,4.6,.9],[7.6,11.6,1],[14,19.4,1.1,true]],{step:4.6,belts:[6,12.6]});mould(m,f,w,y+21.6,EAVE,ink);lid(m,ring(f,w.slice(0,4)),y+29,LEAD)}
  {const p=[...range(9,i=>{const v=Math.PI/2-i/8*Math.PI*.5;return [12.4*Math.cos(v)-1,1+15.4*Math.sin(v)]})].reverse();walls(m,f,[...p].reverse(),y,23.8,ink,[[1.4,4.6,.9],[8,13,1,true]],{step:4.6,belts:[6]});lid(m,ring(f,[[-1,0],...p]),y+24,LEAD)}
  // The drum and the dome: twenty folds of glass between ribs, the gilt Fama with her trumpet.
  lathe(m,X,Z,[[15.6,y-skirt],[15.6,y+28.6,ink],[16.2,y+29,ink],[15,y+29.3,ink],[10.2,y+29.4,LEAD],[10.2,y+30.8,ink],[10.8,y+31.2,ink],[9.9,y+31.6,ink]],32)
  for(let i=0;i<28;i++){const w=turned(f,i/28*tau);box(m,w,-.55,.55,15.2,16,y+g+6,y+27.4,ink)}
  const n=20,ribs=[[9.7,31.4],[9.5,34.4],[8.7,37.6],[7.1,40.6],[4.7,43],[1.9,44.4]]
  for(let i=0;i<n;i++)for(const s of [0,1])for(let k=1;k<ribs.length;k++){const p=(v,[r,q])=>{const t=(i+v/2)/n*tau,u=r*(v%2?1.03:.88);return [X+u*Math.cos(t),y+q,Z-u*Math.sin(t)]};m.quad(p(s,ribs[k-1]),p(s+1,ribs[k-1]),p(s+1,ribs[k]),p(s,ribs[k]),[.5,.6,.56])}
  for(let i=0;i<n;i++)for(let k=1;k<ribs.length;k++){const t=(i+.5)/n*tau,p=([r,q],s)=>[X+(r*1.03+.08)*Math.cos(t)-s*Math.sin(t)*.13,y+q,Z-(r*1.03+.08)*Math.sin(t)-s*Math.cos(t)*.13];(m.posts||m).quad(p(ribs[k-1],-1),p(ribs[k-1],1),p(ribs[k],1),p(ribs[k],-1),LEAD)}
  lathe(m,X,Z,[[2.2,y+44.2],[2.4,y+44.7,LEAD],[1.2,y+45.3,LEAD],[.8,y+46.2,LEAD],[.9,y+46.4,LEAD],[0,y+46.4,LEAD]],12);genius(m,back(f),0,0,y+46.4,(h-46.4)/.8)
}

/** The Albertinum on the walls of the old arsenal, along its outline: rough stone below, tall round windows above. */
export function albertinum(m,plan,y,ink){
  const f={x:0,z:0,ux:1,uz:0},p=plan.ring,area=p.reduce((s,[x,z],i)=>{const [u,v]=p[(i+1)%p.length];return s+x*v-u*z},0),r=area>0?[...p].reverse():p,shape=[...r,r[0]]
  walls(m,f,shape,y,20.6,ink,[[1.4,4.8,1.05,true],[7.6,12.4,1.1,true],[15,18,.95]],{step:4.6,belts:[6,13.2],orders:[14.4,19]})
  for(const {g,l} of pieces(f,shape))if(l>8)rail(m,g,l,y+20.9,ink)
  // Four wings with low copper roofs round a court.
  const o=frame(p),q=d=>rect(-o.l/2+d,o.l/2-d,-o.w/2+d,o.w/2-d),court=q(18);lid(m,{ring:r,holes:[ring(o,court.slice(0,4)).ring]},y+20.9,COPPER)
  mansard(m,o,q(4).slice(0,4),q(10).slice(0,4),y+20.9,y+25.4,COPPER,SHINGLES,COPPER,court.slice(0,4));walls(m,o,[...court].reverse(),y+6,19.4,ink,[[1.6,5,1,true],[8,12,1]],{step:4.6,foot:.01});lid(m,ring(o,court.slice(0,4)),y+6,GLASS)
}
