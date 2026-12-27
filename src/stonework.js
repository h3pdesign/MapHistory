import {ShapeUtils,Vector2} from 'three'
import {BLOCKS,LATTICE,OPEN,back,box,drum,loft,put,side,skirt,statue} from './cityModel.js'

// Tools for the fine baroque buildings of the cities in 3D: walls with real openings, mouldings, dormers, vases.
// A frame f is a place with a direction: a runs along it, b to its right, which is also where a wall looks. m.posts takes the
// small parts that a distant view leaves out.
export const tau=Math.PI*2
export const move=(f,a,b)=>{const [x,,z]=put(f,a,b,0);return {...f,x,z}}
export const turned=(f,t)=>({...f,ux:f.ux*Math.cos(t)-f.uz*Math.sin(t),uz:f.uz*Math.cos(t)+f.ux*Math.sin(t)})
export const four=f=>[f,side(f),back(f),side(back(f))]
export const range=(n,draw)=>Array.from({length:n},(_,i)=>draw(i))

/* Openings, as outlines in a wall: middle, half its width, foot, top. */
export const arched=(a,w,y0,y1,rise=w,n=10)=>[[a-w,y0],[a+w,y0],...range(n+1,i=>{const t=i/n*Math.PI;return [a+w*Math.cos(t),y1-rise+rise*Math.sin(t)]})]
export const square=(a,w,y0,y1)=>[[a-w,y0],[a+w,y0],[a+w,y1],[a-w,y1]]
export const oval=(a,y,w,h,n=18)=>range(n,i=>[a+w*Math.cos(i/n*tau),y+h*Math.sin(i/n*tau)])
// A flat piece of wall with holes. at(a,y,deep) places a point of it, so that the same wall can also be bent. Blocks are 1.5 metres long.
export function face(m,at,outline,holes,ink,kind=BLOCKS+.1){
  const v=r=>r.map(([a,y])=>new Vector2(a,y)),all=[outline,...holes].flat()
  for(const tri of ShapeUtils.triangulateShape(v(outline),holes.map(v))){
    let [p,q,r]=tri.map(i=>all[i]);if((q[0]-p[0])*(r[1]-p[1])-(r[0]-p[0])*(q[1]-p[1])<0)[q,r]=[r,q]
    const uv=([a,y])=>[a/1.5+90,y/.62+30]
    m.tri(at(...p,0),at(...q,0),at(...r,0),ink,kind,uv(p),uv(q),uv(r))
  }
}
// The sides of an opening, running inwards from one depth to another.
export const reveal=(m,at,r,from,to,ink)=>r.forEach((p,i)=>{const q=r[(i+1)%r.length];m.quad(at(...p,from),at(...q,from),at(...q,to),at(...p,to),ink)})
const pane=[.66,.68,.66]
// Window panes with their bars. The pattern draws an arch whose edge hides behind the stone.
export const glass=(m,at,a,w,y0,y1,deep)=>{const u=w/.31,h=(y1-y0)*1.03/.86;m.quad(at(a-u/2,y0,deep),at(a+u/2,y0,deep),at(a+u/2,y0+h,deep),at(a-u/2,y0+h,deep),pane,LATTICE)}
export const flat=(f,b)=>(a,y,deep)=>put(f,a,b-deep,y)
/* Mouldings: a profile [out, height] pulled along a line [a, lift]; the line may rise and fall as the cornices of this church do. */
export function pull(m,at,line,profile,ink,top='slate'){
  for(let i=1;i<line.length;i++)for(let k=1;k<profile.length;k++){
    const [a0,r0]=line[i-1],[a1,r1]=line[i],[o0,h0]=profile[k-1],[o1,h1,own]=profile[k],p=(a,r,o,h)=>at(a,h+r,-o)
    m.quad(p(a0,r0,o0,h0),p(a1,r1,o0,h0),p(a1,r1,o1,h1),p(a0,r0,o1,h1),own?top:ink)
  }
  // Closed ends.
  for(const [i,s] of [[0,1],[line.length-1,-1]]){const [a,r]=line[i],v=profile.map(([o,h])=>at(a,h+r,-o));for(let k=1;k<v.length-1;k++)s>0?m.tri(v[0],v[k],v[k+1],ink):m.tri(v[0],v[k+1],v[k],ink)}
}
export const line=(a0,a1)=>[[a0,0],[a1,0]]
// A vase, a ball on its foot, balusters: turned bodies [radius, height].
export const turn=(m,x,z,y,rows,ink,n=8,bays=0)=>{for(let i=1;i<rows.length;i++)drum(m,x,z,rows[i-1][0],rows[i][0],y+rows[i-1][1],y+rows[i][1],ink,n,bays?BLOCKS:0,bays||n,rows[i][1]/.75,rows[i-1][1]/.75)}
export const urn=(m,f,a,b,y,h,ink)=>{const [x,,z]=put(f,a,b,0);turn(m,x,z,y,[[.2,0],[.2,.1],[.08,.18],[.3,.38],[.33,.5],[.16,.58],[.1,.66],[.2,.76],[.14,.9],[0,1]].map(([r,v])=>[r*h*.75,v*h]),ink,7)}
export const ball=(m,f,a,b,y,h,ink)=>{const [x,,z]=put(f,a,b,0);turn(m,x,z,y,[[.26,0],[.2,.2],[.13,.35],[.3,.55],[.27,.8],[0,1]].map(([r,v])=>[r*h,v*h]),ink,7)}
// Balusters between two rails, b to b+deep.
export function balusters(m,f,a0,a1,b,y,h,ink,deep=.42,gap=.52){
  const p=m.posts||m,n=Math.max(1,Math.round((a1-a0)/gap));box(m,f,a0,a1,b-deep,b,y,y+h*.18,ink);box(m,f,a0,a1,b-deep-.05,b+.05,y+h*.84,y+h,ink)
  for(let i=0;i<n;i++){const [x,,z]=put(f,a0+(a1-a0)*(i+.5)/n,b-deep/2,0);turn(p,x,z,y,[[.1,.18],[.17,.38],[.08,.68],[.13,.84]].map(([r,v])=>[r,v*h]),ink,5)}
}
// A house on a roof or dome: window in front, hood above it as an arch or a gable, body running back.
export function dormer(m,f,b,back_,{w,open,y0,spring,top,out=.35,arch=true,glazed=true},ink,hood=ink){
  const at=flat(f,b),n=8,rise=top-spring,head=arch?range(n+1,i=>{const t=i/n*Math.PI;return [w*Math.cos(t),spring+rise*Math.sin(t)]}):[[w,spring],[0,top],[-w,spring]]
  const hole=arched(0,open,y0+.12,arch?top-(w-open)*.9:spring+.05,open,8)
  face(m,at,[[-w,y0],[w,y0],...head],[hole],ink);reveal(m,at,hole,0,.4,ink)
  if(glazed)glass(m,at,0,open,y0+.12,hole[2+4][1],.34)
  else {const q=[-open,open];m.quad(at(q[0],y0,.3),at(q[1],y0,.3),at(q[1],top,.3),at(q[0],top,.3),'wood');for(let v=y0+.25;v<top-.3;v+=.24)(m.posts||m).quad(at(q[0],v,.26),at(q[1],v,.26),at(q[1],v+.12,.16),at(q[0],v+.12,.16),'timber')}
  const deep=b-back_;m.quad(at(w,y0,0),at(w,y0,deep),at(w,spring,deep),at(w,spring,0),ink);m.quad(at(-w,y0,deep),at(-w,y0,0),at(-w,spring,0),at(-w,spring,deep),ink);m.quad(at(-w,y0,deep),at(w,y0,deep),at(w,y0,0),at(-w,y0,0),ink)
  // The hood stands out over the front and follows its line.
  const wide=(w+out)/w,edge=[[w+out,spring-.08],...head.map(([a,y])=>[a*wide,y+.28]),[-w-out,spring-.08]].filter((p,i,l)=>i===0||Math.hypot(p[0]-l[i-1][0],p[1]-l[i-1][1])>.02),under=edge.map(([a,y])=>[a,y-.24])
  for(let i=1;i<edge.length;i++){const p=edge[i-1],q=edge[i],u=under[i-1],v=under[i];m.quad(at(...p,-out),at(...p,deep),at(...q,deep),at(...q,-out),hood);m.quad(at(...u,-out),at(...p,-out),at(...q,-out),at(...v,-out),ink);m.quad(at(...u,deep),at(...u,-out),at(...v,-out),at(...v,deep),ink)}
}
// An outline of eight sides, square with cut corners, turned with f.
const eight=(f,half,cut)=>[[half,-cut],[half,cut],[cut,half],[-cut,half],[-half,cut],[-half,-cut],[-cut,-half],[cut,-half]].map(([a,b])=>{const [x,,z]=put(f,a,b,0);return [x,z]}).reverse()
export const stack=(m,f,rows,kind)=>{for(let i=1;i<rows.length;i++)loft(m,([h,c])=>eight(f,h,c),[[[rows[i-1][0],rows[i-1][1]],rows[i-1][2]],[[rows[i][0],rows[i][1]],rows[i][2],rows[i][3],kind,1.1,Math.max(1,(rows[i][2]-rows[i-1][2])/.6)]])}

// Shares the light between triangles that meet in a corner of a curved roof.
export function smooth(m,from){
  const sums=new Map(),key=i=>`${Math.round(m.at[i*3]*50)},${Math.round(m.at[i*3+1]*50)},${Math.round(m.at[i*3+2]*50)}`
  for(let i=from;i<m.count;i++){const k=key(i),s=sums.get(k)||[0,0,0];for(let j=0;j<3;j++)s[j]+=m.normal[i*4+j];sums.set(k,s)}
  for(let i=from;i<m.count;i++){const s=sums.get(key(i)),l=Math.hypot(...s)||1;for(let j=0;j<3;j++)m.normal[i*4+j]=Math.round(s[j]/l*127)}
}
// Frames along a line of points, seen from the side to which the wall looks: its left end first. Each piece becomes whole bays.
export function pieces(f,points){
  return points.slice(1).map(([a1,b1],i)=>{const [a0,b0]=points[i],t=Math.atan2(b1-b0,a1-a0);return {g:turned(move(f,(a0+a1)/2,(b0+b1)/2),t),l:Math.hypot(a1-a0,b1-b0)}})
}
export const arc=(a,b,r,t0,t1,n)=>range(n+1,i=>{const t=(t0+(t1-t0)*i/n)*Math.PI/180;return [a+r*Math.cos(t),b+r*Math.sin(t)]})
export const at2=(f,a,b)=>{const [x,,z]=put(f,a,b,0);return [x,z]}
// A moulding along a line of walls, mitred where it turns. The wall looks to the right of its line.
export function mould(m,f,points,y,rows,ink){
  const n=points.length,shut=Math.hypot(points[0][0]-points[n-1][0],points[0][1]-points[n-1][1])<.01
  const look=points.slice(1).map(([a,b],i)=>{const [c,d]=points[i],l=Math.hypot(a-c,b-d);return [(d-b)/l,(a-c)/l]})
  const out=points.map((_,i)=>{const p=look[i-1]||(shut?look[n-2]:look[0]),q=look[i]||(shut?look[0]:p),k=1+p[0]*q[0]+p[1]*q[1];return [(p[0]+q[0])/k,(p[1]+q[1])/k]})
  pull(m,(i,v,deep)=>put(f,points[i][0]-out[i][0]*deep,points[i][1]-out[i][1]*deep,v),points.map((_,i)=>[i,0]),rows.map(([o,v,own])=>[o,v+y,own]),ink,ink)
}
// A railing of balusters on the edge of a roof, with posts.
export function rail(m,g,l,y,ink,gap=5){
  const at=flat(g,0),n=Math.max(1,Math.round(l/gap));box(m,g,-l/2,l/2,-.4,.05,y,y+.25,ink)
  m.quad(at(-l/2,y+.25,.05),at(l/2,y+.25,.05),at(l/2,y+1,.05),at(-l/2,y+1,.05),ink,OPEN,Math.round(l/.42),1);m.quad(at(l/2,y+.25,.3),at(-l/2,y+.25,.3),at(-l/2,y+1,.3),at(l/2,y+1,.3),ink,OPEN,Math.round(l/.42),1)
  box(m,g,-l/2,l/2,-.45,.12,y+1,y+1.2,ink);for(let i=0;i<=n;i++){const a=-l/2+l*i/n;box(m,g,Math.max(-l/2,a-.35),Math.min(l/2,a+.35),-.46,.14,y,y+1.25,ink)}
}
// The part of a wall below the ground, for a slope.
export const sunk=(m,g,l,y,ink)=>m.quad(put(g,-l/2,.05,y-skirt),put(g,l/2,.05,y-skirt),put(g,l/2,.05,y),put(g,-l/2,.05,y),ink,BLOCKS,l/1.5,skirt/.62)
// A niche with a figure, on a storey without windows.
export function niche(m,g,a,foot,head,w,ink){
  const at=flat(g,0),r=arched(a,w,foot,head),deep=.75;reveal(m,at,r,0,deep,ink);m.quad(at(a-w,foot,deep),at(a+w,foot,deep),at(a+w,head,deep),at(a-w,head,deep),ink)
  const [x,z]=at2(g,a,-.25);statue(m.posts||m,x,z,foot,(head-foot)*.8,ink,{fine:true,turn:Math.atan2(g.ux,g.uz)+Math.PI/2});return r
}
