import * as T from 'three'
import {airshipKit} from './airshipParts.js'
import {block,person,plate} from './earlyPlaneParts.js'
import {named} from './partMarks.js'
import {girth} from './airships.js'

// What lay below the covering of an airship: rings and girders, the cells of gas, the walk in the keel with its tanks, and the rooms of the passengers.
// The number of the lengthwise girders is that of the hull in src/airships.js. The spacing of the rings, tanks, bombs and furniture is simplified.
const lerp=(a,b,u)=>a+(b-a)*u,TAU=2*Math.PI,rad=Math.PI/180
const tones={girder:['#a9b0b3',1],thin:['#8b9396',1],wire:['#6f777b',1],wall:['#e6dfcd',0],deck:['#8a6a45',0],carpet:['#5f6f78',0],tank:['#c3c8ca',1],water:['#7d8f9a',0],table:['#efe9dc',0],chair:['#b4552d',0],bunk:['#d9d2bf',0],bomb:['#3b4043',0]}

const rings=named('girder',(k,{places,n,R,deep,wide})=>{
  for(const [i,x] of places.entries()){
    const main=wide(x)>R*.12,r=wide(x)-.12,inner=r-deep*Math.min(1,r/R*1.4),at=(q,m)=>[x,Math.cos(q)*m,Math.sin(q)*m]
    if(!main||r<.6)continue
    const step=Math.max(1,Math.round(n/(k.fine?40:20)))
    for(let j=0;j<n;j+=step){
      const a=j/n*TAU,b=Math.min(n,j+step)/n*TAU,m=(a+b)/2;k.bar(at(a,r),at(b,r),.07,'girder',4)
      if(inner>r-.3)continue
      k.bar(at(a,inner),at(b,inner),.055,'girder',4)
      if(k.fine){k.bar(at(a,r),at(m,inner),.028,'thin',3);k.bar(at(m,inner),at(b,r),.028,'thin',3)}else k.bar(at(a,r),at(a,inner),.03,'thin',3)
    }
    // Wires across the ring like the spokes of a wheel hold it round
    if(k.fine&&i%2===0)for(let j=0;j<n;j+=Math.max(1,Math.round(n/12)))k.bar(at(j/n*TAU,inner),[x,0,0],.014,'wire',3)
  }
})
const along=named('girder',(k,{places,n,wide})=>{
  for(let j=0;j<n;j++){
    const a=j/n*TAU,at=(x,off)=>{const r=Math.max(.05,wide(x)-off);return [x,Math.cos(a)*r,Math.sin(a)*r]}
    for(let i=1;i<places.length;i++){
      const [x0,x1]=[places[i-1],places[i]],cut=x1-x0>9&&k.fine?2:1
      for(let c=0;c<cut;c++){const p=lerp(x0,x1,c/cut),q=lerp(x0,x1,(c+1)/cut);k.bar(at(p,.12),at(q,.12),.05,'girder',4)}
      if(k.fine&&j%2===0&&wide(x0)>4&&wide(x1)>4){k.bar(at(x0,.12),at((x0+x1)/2,.42),.022,'thin',3);k.bar(at((x0+x1)/2,.42),at(x1,.12),.022,'thin',3)}
    }
  }
})
/** The walk in the keel, inside the hull or hanging below it, with tanks for fuel and water, bunks and, on a ship of war, bombs. */
const walk=named('keel',(k,{from,to,below,war,rim})=>{
  const n=Math.max(4,Math.round((to-from)/(k.fine?3:6))),w=below?1.1:1.35,h=below||2.5
  const low=x=>rim(x,0,below?-.1:-.35)[1]-(below?below-.25:0),row=i=>{const x=lerp(from,to,i/n);return {x,y:low(x)}}
  for(let i=0;i<n;i++){
    const a=row(i),b=row(i+1),A=[[a.x,a.y,-.28],[a.x,a.y,.28],[a.x,a.y+h,-w],[a.x,a.y+h,w]],B=[[b.x,b.y,-.28],[b.x,b.y,.28],[b.x,b.y+h,-w],[b.x,b.y+h,w]]
    for(let j=0;j<4;j++)k.bar(A[j],B[j],.045,'girder',4)
    k.bar(A[0],A[2],.035,'girder',4);k.bar(A[1],A[3],.035,'girder',4);k.bar(A[2],A[3],.035,'girder',4)
    if(k.fine){k.bar(A[0],B[2],.018,'thin',3);k.bar(A[1],B[3],.018,'thin',3)}
    plate(k,[[a.x,a.y+.06,-.24],[a.x,a.y+.06,.24],[b.x,b.y+.06,.24],[b.x,b.y+.06,-.24]],.03,'deck')
  }
  const len=to-from
  for(const u of [.18,.24,.32,.46,.56,.64,.76])for(const s of [1,-1]){const x=from+len*u,y=low(x);for(const e of k.fine?[-.9,0,.9]:[0])k.bar([x+e,y+h*.36,s*w*.78],[x+e,y+h*.94,s*w*.78],k.fine?.36:.7,'tank',12)}
  for(const u of [.12,.4,.7,.86]){const x=from+len*u;k.ball([x,low(x)+h*.62,w*.7],.55,'water',[1.5,.9,.7],10)}
  if(war)for(let i=0;i<(k.fine?14:6);i++){const x=from+len*(.48+i*.007*(k.fine?1:2)),y=low(x);for(const s of [1,-1])k.ball([x,y+h*.42,s*.62],.17,'bomb',[1,3.2,1],8)}
  if(k.fine){for(let i=0;i<5;i++){const x=from+len*.34+i*2.1,y=low(x);block(k,[x,y+h*.55,-w*.7],[1.8,.09,.62],'bunk')}for(const u of [.29,.52,.8]){const x=from+len*u;person(k,[x,low(x)+.98,0,'stand','suit',[.3,.1]])}}
})
const middle=named('keel',(k,{from,to})=>{
  const n=Math.round((to-from)/3)
  for(let i=0;i<n;i++){const a=lerp(from,to,i/n),b=lerp(from,to,(i+1)/n);for(const [y,z] of [[0,.4],[0,-.4],[1.7,0]])k.bar([a,y,z],[b,y,z],.045,'girder',4);if(k.fine){k.bar([a,0,.4],[a,1.7,0],.025,'thin',3);k.bar([a,0,-.4],[b,1.7,0],.025,'thin',3)}plate(k,[[a,.04,-.34],[a,.04,.34],[b,.04,.34],[b,.04,-.34]],.03,'deck')}
})
/** Two decks inside the hull: above cabins between dining room and lounge with promenades at the windows, below kitchen, bar and crew. */
const rooms=named('saloon',(k,{a,b,R})=>{
  const upper=-R*.845,lower=-R*.955,half=y=>Math.sqrt(R*R-y*y)-.35,mid=(a+b)/2,long=b-a
  for(const [y,z,name] of [[upper,half(upper),'carpet'],[lower,half(lower),'deck']])block(k,[mid,y-.06,0],[long,.12,z*2],name)
  const wall=(x0,z0,x1,z1,y,h=2.2)=>plate(k,[[x0,y,z0],[x1,y,z1],[x1,y+h,z1],[x0,y+h,z0]],.05,'wall')
  // Cabins in two rows with a corridor between them
  const many=Math.max(5,Math.round(long/2.1)),deep=2.3
  for(const s of [1,-1]){
    wall(a,s*.45,b,s*.45,upper);wall(a,s*(.45+deep),b,s*(.45+deep),upper)
    for(let i=0;i<=many;i++){const x=lerp(a,b,i/many);wall(x,s*.45,x,s*(.45+deep),upper);if(i<many&&k.fine)for(const h of [.4,1.35])block(k,[x+long/many*.5,upper+h,s*(.45+deep-.45)],[long/many*.82,.14,.72],'bunk')}
    // Tables with their chairs
    const z0=.45+deep+1.1,z1=half(upper)-1.7,lines=z1-z0>1.6?2:1
    for(let i=0;i<Math.round(long/2.3);i++)for(let l=0;l<lines;l++){
      const x=a+1.2+i*2.3,z=s*lerp(z0,z1,lines>1?l:.5);block(k,[x,upper+.72,z],[.85,.05,.8],'table');k.bar([x,upper,z],[x,upper+.7,z],.04,'girder',6)
      if(k.fine)for(const e of [-1,1]){block(k,[x+e*.72,upper+.42,z],[.42,.07,.42],'chair');block(k,[x+e*.92,upper+.7,z],[.05,.5,.42],'chair')}
    }
    // The rail along the promenade
    const z=s*(half(upper)-1.05);k.bar([a,upper+.95,z],[b,upper+.95,z],.03,'tank',6);for(let x=a;x<=b+.1;x+=long/8)k.bar([x,upper,z],[x,upper+.95,z],.025,'tank',5)
  }
  const z=half(lower)*.55
  for(const s of [1,-1]){for(let i=0;i<=5;i++){const x=lerp(a,b,i/5);wall(x,s*.5,x,s*half(lower)*.9,lower,1.9)}wall(a,s*.5,b,s*.5,lower,1.9)}
  block(k,[lerp(a,b,.3),lower+.5,z],[2.4,1,1],'tank');block(k,[lerp(a,b,.7),lower+.55,-z],[2.2,1.1,.5],'deck')
  if(k.fine)for(const [u,w] of [[.3,z-1],[.62,-z+.2],[.8,z]])person(k,[lerp(a,b,u),lower+.92,w,'stand','suit',[.3,.1]])
  if(k.fine)for(const [u,w] of [[.2,1],[.45,-1],[.75,1]])person(k,[lerp(a,b,u),upper+.92,w*(half(upper)-1.4),'stand','suit',[.2,.05]])
})

/** The frame of a ship of src/airships.js as a group in metres, as large as her model. */
export function frameOf(spec,{rim,fine,own}){
  const [L,D,,,sides]=spec.hull,R=D/2,n=sides>=64?16:sides,group=new T.Group(),wide=x=>girth(spec,Math.min(1,Math.max(0,x/L)))*R*(sides>=64?1:Math.cos(Math.PI/n)**.5),k=airshipKit({L,group,props:[],own,fine,rim,more:tones})
  const bay=spec.bay||(D>25?15:D>20?10:8),many=Math.round(L*.94/bay),places=[L*.012,...Array.from({length:many+1},(_,i)=>L*.03+i*L*.94/many),L*.985],stiff=!spec.soft
  if(stiff){
    rings(k,{places,n,R,deep:spec.plain?2.4:D>25?1.1:D>16?.6:.4,wide});along(k,{places,n,wide})
    walk(k,{from:L*.1,to:L*.9,below:spec.keel,war:spec.guns,rim});if(D>35&&!spec.plain)middle(k,{from:L*.05,to:L*.93})
    // The hull of the Akron and the Macon had two more walks at the engines
    if(spec.plain)for(const s of [1,-1])for(let i=0;i<spec.props.length;i++){const x=spec.props[i][0]*L,[,y,z]=k.rim(x,s*46,-2.6);block(k,[x,y,z],[2.4,1.5,1.3],'bomb');k.bar([x,y,z],k.rim(x,s*62,0),.09,'tank',8);block(k,[x,y-1,z],[7,.1,1.6],'deck')}
    if(spec.plane){const x=spec.plane*L,y=k.rim(x,0,0)[1]+3.2;block(k,[x,y,0],[23,.12,17],'deck');for(const [a,z] of [[-7,5],[7,5],[7,-5],[-7,-5]]){block(k,[x+a,y+1.5,z],[5.6,.8,.8],'tank');for(const h of [1.15,2.35])block(k,[x+a-1.2,y+h,z],[1.1,.08,7.4],'chair')}}
    if(spec.decks)rooms(k,{a:spec.decks[0]*L,b:spec.decks[1]*L,R})
  }else if(spec.keel){
    // A semi-rigid ship: a girder below the gas and stiff ribs at the bow
    walk(k,{from:L*.12,to:L*.9,below:spec.keel,rim})
    for(let j=0;j<20;j++)for(let i=0;i<6;i++){const p=u=>k.rim(L*u,j*18,-.12);k.bar(p(.01+i*.018),p(.028+i*.018),.05,'girder',4)}
  }
  k.finish()
  // The cells of gas fill the bays. In a ship without a frame two bags of air at bow and stern keep the envelope tight.
  // Above rooms the cells end higher up.
  const room=[spec.decks&&spec.decks.map(u=>u*L),spec.plane&&[spec.plane*L-12,spec.plane*L+12]].filter(Boolean),bags=[],cloth=(x0,x1,scale,cut)=>{
    const steps=10,around=fine?28:16,at=[],index=[]
    for(let i=0;i<=steps;i++){const u=i/steps,x=lerp(x0,x1,u),swell=Math.min(1,Math.sqrt(1-Math.abs(u*2-1)**9));for(let j=0;j<=around;j++){const a=j/around*TAU,r=Math.max(.01,wide(x)-scale)*swell;let y=Math.cos(a)*r;if(cut!==undefined)y=Math.max(y,-wide(x)*cut);at.push(L/2-x,y,Math.sin(a)*r)}}
    for(let i=0;i<steps;i++)for(let j=0;j<around;j++){const p=i*(around+1)+j;index.push(p,p+1,p+around+2,p,p+around+2,p+around+1)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setIndex(index);g.computeVertexNormals();return g
  }
  if(spec.soft&&!spec.keel)for(const u of [.24,.7]){const g=new T.SphereGeometry(1,28,18).scale(L*.13,R*.36,R*.62);g.translate(L/2-u*L,-wide(u*L)*.52,0);bags.push(g)}
  else for(let i=1;i<places.length-1;i++){const [a,b]=[places[i],places[i+1]];if(b<L*.97&&wide((a+b)/2)>1.5)bags.push(cloth(a+.25,b-.25,D>25?1.5:.75,spec.soft?undefined:room.some(([from,to])=>b>from&&a<to)?.7:.8))}
  const skin=own(new T.MeshStandardMaterial({color:'#e2c98f',roughness:.55,transparent:true,opacity:.42,side:T.DoubleSide,depthWrite:false}))
  for(const [n,g] of bags.entries()){g.userData.marks=[[0,{kind:'gascell',n}]];const mesh=new T.Mesh(own(g),skin);mesh.renderOrder=1;group.add(mesh)}
  return group
}
