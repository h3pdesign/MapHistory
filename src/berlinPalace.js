import {FRENCH,LATTICE,box,extrude,lid} from './cityModel.js'
import {arched,at2,face,flat,mould,move,range,reveal,turned} from './stonework.js'
import {CORNICE,STRING,around,block,bulge,compass,figure,fronts,gabled,look,post,railing,rails,rib,root,scaled,spun,storey,vault} from './berlinFronts.js'

// The palace of the kings from 1698 on. Outline, portals, dome and heights follow the survey of the rebuilt palace, whose fronts repeat
// the old ones; the fourth side, by the river, was older and is drawn like the others.
const DARK=[.2,.17,.15],TOP=28.9
const ROWS=[
  {y0:0,y1:6.6,w:.8,foot:1.7,head:4.7,arch:false,mould:STRING,high:1.05,hoods:'flat'},
  {y0:6.6,y1:14.2,w:.86,foot:8.3,head:12,hoods:['bow','gable'],mould:STRING},
  {y0:14.2,y1:21.4,w:.84,foot:15.7,head:19.2,hoods:'bow'},
  {y0:21.4,y1:26.2,w:.74,foot:22.7,head:24.5,mould:CORNICE,high:1.25,out:1.35}
]
// A portal of three axes behind four giant columns.
function portal(m,g,y,ink){
  const L=16.4,out=1.7,e=move(g,0,out);root(m,e,L,y,ink)
  storey(m,e,L,y,y+7.2,ink,{at:[-5.6,0,5.6],w:1.5,foot:y+.2,head:y+5.8,arch:true,key:true,deep:1.3,pane:DARK,sill:false});storey(m,e,L,y+7.2,y+15.4,ink,{at:[-5.4,0,5.4],w:1.15,foot:y+8.6,head:y+13.2,arch:true,key:true});storey(m,e,L,y+15.4,y+24,ink,{at:[-5.4,0,5.4],w:.95,foot:y+16.8,head:y+20.6,hoods:['gable','bow','gable']})
  for(const s of [-1,1]){const k=look({...g,ux:g.ux*s,uz:g.uz*s},L/2);storey(m,{...k,...spot(g,s*L/2,out/2)},out,y,y+24,ink);for(const a of [2.75,7.4]){box(m,e,s*a-1,s*a+1,0,2,y-1,y+7.2,ink);post(m,e,s*a,1.05,.78,y+7.2,y+24,ink,12)}}
  box(m,e,-L/2,L/2,-out,2,y+24,y+27,ink);mould(m,e,[[-L/2,-out],[-L/2,2],[L/2,2],[L/2,-out]],y+24.4,scaled(CORNICE,1.3,1.1),ink);box(m,e,-L/2+.3,L/2-.3,-2,1.4,y+27,y+30.6,ink);box(m,e,-L/2,L/2,-2.2,1.7,y+30.6,y+31.1,ink)
  box(m.posts||m,e,-3,3,1.4,1.6,y+28,y+30,ink);for(const a of [-7.4,-2.75,2.75,7.4])figure(m,e,a,.6,y+31.1,3.2,ink)
}
const spot=(g,a,b)=>{const [x,z]=at2(g,a,b);return {x,z}}
// Eosander's gate after the arch of Septimius Severus, with the arms of Prussia.
function gate(m,g,y,ink){
  const L=29,p=m.posts||m,at=flat(g,0),mid=arched(0,3.1,y,y+11.6),low=[-1,1].map(s=>arched(s*8.9,1.9,y,y+6.8)),high=TOP-4.6
  root(m,g,L,y,ink);face(m,at,[[-L/2,y],[L/2,y],[L/2,y+high],[-L/2,y+high]],[mid,...low],ink)
  for(const h of [mid,...low]){reveal(m,at,h,0,3,ink);const a=h.map(q=>q[0]),b=h.map(q=>q[1]),x0=Math.min(...a),x1=Math.max(...a);m.quad(at(x0,y,3),at(x1,y,3),at(x1,Math.max(...b),3),at(x0,Math.max(...b),3),DARK)}
  for(const s of [-1,1]){box(p,g,s*8.9-2.3,s*8.9+2.3,0,.3,y+8.2,y+8.7,ink);box(p,g,s*8.9-2,s*8.9+2,0,.18,y+10.4,y+13.2,[.33,.24,.18]);box(p,g,s*8.9-2.2,s*8.9+2.2,0,.2,y+14.4,y+16.4,[.25,.24,.22]);for(const a of [5.4,12.9]){box(m,g,s*a-1.3,s*a+1.3,0,3,y-1,y+4.6,ink);post(m,g,s*a,1.6,1.02,y+4.6,y+20,ink,14);box(m,g,s*a-1.4,s*a+1.4,0,2.9,y+20,y+23.4,ink);mould(m,g,[[s*a-1.4,0],[s*a-1.4,2.9],[s*a+1.4,2.9],[s*a+1.4,0]],y+20.6,scaled(CORNICE,1.3,1),ink);figure(m,g,s*a,1.5,y+23.4,3.8,ink)}}
  for(const s of [-1,1])figure(m,g,s*2.6,.8,y+12.2,2.8,ink);box(p,g,-.6,.6,0,.7,y+11.2,y+13.2,ink);mould(m,g,[[-L/2,0],[L/2,0]],y+20.6,scaled(CORNICE,1.3,.9),ink)
  box(m,g,-L/2,L/2,-2.4,.2,y+high,y+TOP+1.6,ink);mould(m,g,[[-L/2,-2],[-L/2,.2],[L/2,.2],[L/2,-2]],y+TOP-.9,scaled(CORNICE,1.2,1),ink)
  // A curved top over the arms, eagles in dark bronze round a gilt shield.
  const n=10;for(let i=0;i<n;i++){const q=k=>[4.6*Math.cos(k/n*Math.PI),TOP+1.6+3.4*Math.sin(k/n*Math.PI)],[a,b]=q(i),[c,d]=q(i+1);m.quad(put3(g,a,.3,y+TOP+1.6),put3(g,a,.3,y+b),put3(g,c,.3,y+d),put3(g,c,.3,y+TOP+1.6),ink);m.quad(put3(g,a,.7,y+b),put3(g,a,-2.4,y+b),put3(g,c,-2.4,y+d),put3(g,c,.7,y+d),ink)}
  for(const [w,h,o,c] of [[3,2.6,.9,[.12,.11,.11]],[1.4,1.7,1.2,'gilt']]){const q=i=>put3(g,w*Math.cos(i/6*Math.PI),o,y+TOP-1.2+h*Math.sin(i/6*Math.PI));for(let i=0;i<12;i++)m.tri(put3(g,0,o+.3,y+TOP-1.2),q(i),q(i+1),c)}
  for(const s of [-1,1]){figure(m,g,s*13.6,-1,y+TOP+1.6,3.4,ink);figure(m,g,s*7.4,-.6,y+TOP+1.6,2.6,ink)}
}
const put3=(g,a,b,y)=>flat(g,0)(a,y,-b)
// Stüler's chapel of 1845 to 1853 over the gate.
function chapel(m,f,y,ink){
  const c=move(f,-74,.3),half=12.4,{x,z}=c,R=half/Math.cos(Math.PI/8),eight=range(9,i=>{const t=(22.5-45*i)*Math.PI/180;return [R*Math.cos(t),R*Math.sin(t)]})
  around(c,eight,(g,l)=>{storey(m,g,l,y+TOP,y+34,ink);storey(m,g,l,y+34,y+43.6,ink,{at:[-2.7,0,2.7],w:.95,foot:y+36,head:y+41,sill:true});for(const a of [-4.6,-1.35,1.35,4.6])post(m,g,a,.35,.42,y+34.6,y+42.8,ink,8);railing(m,g,l,y+46,ink,{gap:l,tall:3.2})})
  mould(m,c,eight,y+34,STRING,ink);mould(m,c,eight,y+43,scaled(CORNICE,1.35,1.2),ink);lid(m,{ring:eight.slice(0,-1).map(([a,b])=>at2(c,a,b))},y+46,'lead')
  spun(m,x,z,y,[[11.9,46],[11.9,49],[12.4,49.2],[12.4,49.7]],ink,32);const rows=bulge(11.9,10.4,9,2.4);vault(m,x,z,y+49.7,rows,'copper',32);compass(c,24,q=>rib(m,q,y+49.7,rows,.17,'gilt',.16));compass(c,8,q=>{const e=look(q,10.9);box(m,e,-.7,.7,-1.4,.5,y+52.6,y+54.4,'gilt');gabled(m,e,1.6,y+54.4,.5,.5,1.4,'gilt',{roof:'gilt',relief:false,over:.1})})
  spun(m,x,z,y,[[2.9,60],[2.9,60.7],[1.5,60.8],[1.5,64.6]],'gilt',12);compass(c,8,q=>figure(m,look(q,2.1),0,0,y+60.8,3.8,'gilt'));spun(m,x,z,y,[[2.6,64.6],[2.6,65.2],[1.9,66.6],[1,67.6],[.4,68],[.7,68.4],[0,69]],'gilt',12);box(m,c,-.13,.13,-.13,.13,y+68.6,y+72.4,'gilt');box(m,c,-.13,.13,-1,1,y+70.8,y+71.1,'gilt')
}
// Walls to a court, seen from inside.
const court=(m,f,[a0,a1,b0,b1],y,ink)=>around(f,[...block(a0,a1,b0,b1)].reverse(),(g,l)=>m.quad(put3(g,-l/2,0,y),put3(g,l/2,0,y),put3(g,l/2,0,y+TOP),put3(g,-l/2,0,y+TOP),ink,FRENCH,Math.round(l/5.3),4))
export function palace(m,f,y,ink,year){
  const west=year>=1711,a0=west?-83.5:-4,a1=94,b=57.4,B=57.4,ring=block(a0,a1,-B,b)
  // The long fronts are left open where a portal stands.
  const gaps=[...(west?[-3]:[]),46],line=[]
  for(const s of [1,-1]){const at=[a0,...gaps.flatMap(q=>[q-8.2,q+8.2]),a1];for(let k=0;k<at.length;k+=2)line.push(s>0?[[at[k],b],[at[k+1],b]]:[[at[k+1],-B],[at[k],-B]]);for(const q of gaps)portal(m,look(turned(move(f,q,s*B),s*Math.PI/2),0),y,ink)}
  line.push([[a1,b],[a1,-B]]);if(west)line.push([[a0,-B],[a0,-14.5]],[[a0,14.5],[a0,b]]);else line.push([[a0,-B],[a0,b]])
  for(const p of line){fronts(m,f,p,y,ink,ROWS,{bay:5.5});rails(m,f,p,y+TOP,ink,{gap:5.5,tall:year<1900?2.7:0,every:2})}
  for(const [a,c] of [[a0,b],[a1,b],[a1,-B],[a0,-B]])box(m,move(f,a,c),-.9,.9,-.9,.9,y-1,y+26,ink)
  const east=[19.9,73,-41,41],wide=[-60,2,-40,40],hole=([p,q,r,s])=>[[p,r],[q,r],[q,s],[p,s]].map(([u,v])=>at2(f,u,v))
  extrude(m,{ring:ring.slice(0,-1).map(([u,v])=>at2(f,u,v)),holes:west?[hole(east),hole(wide)]:[hole(east)]},y+TOP-.4,y+TOP,ink,'copper');court(m,f,east,y,ink);if(west)court(m,f,wide,y,ink)
  // Schlüter's court: galleries on two floors, with giant columns before the stairs.
  for(const [p,q,l] of [[73,0,82],[46,41,53],[46,-41,53]]){
    const g=p===73?look({...f,ux:-f.ux,uz:-f.uz},-73):look(turned(move(f,p,q),q>0?-Math.PI/2:Math.PI/2),0),n=Math.round(l/5.6)
    for(let i=0;i<=n;i++){const a=-l/2+.6+(l-1.2)*i/n;if(Math.abs(a)<8)continue;post(m,g,a,3,.42,y+.6,y+7,ink,8);post(m,g,a,3,.38,y+8.6,y+14.4,ink,8);if(i%2===0)figure(m,g,a,3,y+15.6,2.4,ink)}
    for(const v of [7,14.4])for(const s of [-1,1])box(m,g,s<0?-l/2:8,s<0?-8:l/2,0,3.7,y+v,y+v+1.2,ink)
    box(m,g,-8,8,0,4,y,y+27,ink,'copper',LATTICE,5,8.6,y);for(const a of [-7,-2.6,2.6,7]){box(m,g,a-1,a+1,4,6,y,y+2.4,ink);post(m,g,a,5,.72,y+2.4,y+17,ink,12);figure(m,g,a,5,y+19,3.4,ink)}box(m,g,-8.2,8.2,3.8,6,y+17,y+19,ink);mould(m,g,[[-8,0],[-8,4],[8,4],[8,0]],y+25.4,CORNICE,ink)
  }
  if(!west)return
  gate(m,look({...f,ux:-f.ux,uz:-f.uz},87.8),y,ink);for(const s of [-1,1])box(m,f,-87.8,-80,s>0?11:-14.5,s>0?14.5:-11,y,y+TOP,ink);if(year>=1850)chapel(m,f,y,ink)
}
