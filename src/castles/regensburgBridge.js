import {abbey} from './abbey.js'
import {F,spot} from './timber.js'
import {mason} from './facade.js'
import {arc,ASHLAR,GLASS,IRON,PAVING,PLAIN,PLASTER,RUBBLE,TILES,WOOD} from './kit.js'

// The Stone Bridge of Regensburg and the houses at its foot. Axis, crown, piers and the stone islands around them follow the survey of Bavaria
// and the aerial picture; arches, parapets, lamps and the fronts follow photographs. Metres: x east, z south, y above 337 m.
const STONE='#b9ac8b',RING='#c8bd9f',GRANITE='#b8b6b0',OLD='#8f8670'
// The middle of the roadway with its height, from the town to Stadtamhof.
const AXIS=[[90,-173,-1.9],[92.7,-184,-1.4],[95,-206,-.4],[97,-227,.2],[100,-260,1.3],[102,-281,2],[103.7,-315,2.9],[105,-334,2.4],[106,-352,2],[106.2,-385,1.1],[106.3,-408,.4],[108,-445,-.8],[109.5,-480,-2.7]]
const PIERS=[-188.5,-209.5,-231,-255,-278,-298,-320,-342.5,-364,-385,-407,-429.5,-454],WET=[-188.5,-209.5,-231,-255,-298,-320,-407,-429.5]
const on=z=>{let i=1;while(i<AXIS.length-1&&AXIS[i][1]>z)i++;const [a,b]=[AXIS[i-1],AXIS[i]],t=(z-a[1])/(b[1]-a[1]);return [a[0]+(b[0]-a[0])*t,z,a[2]+(b[2]-a[2])*t]}
/** The bank before the old town: a wall of blocks with a paved landing, from the edge of the water in the survey. */
const BANK=[[-300,-233],[-220,-224],[-140,-216],[-60,-208],[20,-198],[60,-187],[90,-177.5],[140,-162],[180,-152],[220,-143],[260,-137],[300,-131],[420,-115]],LANDING=-6
/** How far a place lies inland of that wall, else nothing. */
export const inland=(x,z)=>{for(let i=1;i<BANK.length;i++){const [a,b]=[BANK[i-1],BANK[i]];if(x>=a[0]&&x<b[0])return z-(a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]))}return null}
export const bank=(x,z,y,river)=>{const d=inland(x,z);return d===null||d<-14||d>10?y:d<4.5?Math.min(y,river-1.5):d<7?LANDING-.4:LANDING-.4+(Math.max(y,LANDING-.4)-LANDING+.4)*(d-7)/3}
export function quay(k,river){
  for(let i=1;i<BANK.length;i++){const [[a,b],[c,d]]=[BANK[i-1],BANK[i]],l=Math.hypot(c-a,d-b),n=Math.max(1,Math.round(l/14)),p=(t,o,y)=>[a+(c-a)*t,y,b+(d-b)*t+o]
    k.water([[a,b-13],[a,b],[c,d],[c,d-13]],river-.02)
    for(let j=0;j<n;j++){const [s,t]=[j/n,(j+1)/n];k.using({ink:'#a49b86',kind:ASHLAR,loose:true},()=>k.quad(p(t,0,river-2),p(s,0,river-2),p(s,0,LANDING),p(t,0,LANDING)));loose_(k,'#bdb6a4',PLAIN,()=>k.quad(p(s,.7,LANDING),p(t,.7,LANDING),p(t,0,LANDING),p(s,0,LANDING)));loose_(k,'#a7a08f',PAVING,()=>k.quad(p(s,7.6,LANDING-.02),p(t,7.6,LANDING-.02),p(t,.7,LANDING),p(s,.7,LANDING)))}}
}
const loose_=(k,ink,kind,draw)=>k.using({ink,kind,loose:true},draw)
export function bridge(k,ground,river){
  const m=mason(k),{loose,figure}=m,item=(name,text,draw)=>k.using({item:{name,text}},draw)
  const nodes=[-177.5,...PIERS,-479.5],W=3.95,LOW=river-2
  // A point beside the axis: s -1 west, 1 east.
  const side=(z,s,o=W)=>{const [a,b]=[on(z+2),on(z-2)],l=Math.hypot(b[0]-a[0],b[1]-a[1]),[x,,y]=on(z);return [x-(b[1]-a[1])/l*o*s,y,z+(b[0]-a[0])/l*o*s]}
  const at=(z,s,y,o)=>{const p=side(z,s,o);return [p[0],y,p[2]]},face=(s,a,b,c,d)=>s<0?k.quad(b,a,d,c):k.quad(a,b,c,d)
  item(['Stone Bridge','Steinerne Brücke'],['Built from 1135 to 1146, it was for centuries the only stone bridge over the Danube for a long way. Of 16 arches 14 can be seen. The pointed islands of stone protect the piers from the current.','Von 1135 bis 1146 gebaut und lange weit und breit die einzige steinerne Brücke über die Donau. Von 16 Bögen sind 14 zu sehen. Die spitzen Inseln aus Stein, die Beschlächte, schützen die Pfeiler vor der Strömung.'],()=>{
    for(let i=0;i<nodes.length-1;i++){
      const a=nodes[i]-(i?3.1:0),b=nodes[i+1]+(i<nodes.length-2?3.1:0),r=(a-b)/2,mid=(a+b)/2,crown=on(mid)[2]-1.25,foot=Math.max(crown-r*.92,river+.4),N=12
      const bow=Array.from({length:N+1},(_,j)=>{const t=j/N*Math.PI;return [mid+r*Math.cos(t),foot+(crown-foot)*Math.sin(t)]})
      for(const s of [-1,1]){
        k.using({ink:STONE,kind:ASHLAR},()=>{
          for(let j=0;j<N;j++){const [z0,y0]=bow[j],[z1,y1]=bow[j+1];face(s,at(z0,s,y0),at(z1,s,y1),at(z1,s,on(z1)[2]),at(z0,s,on(z0)[2]))}
          for(const [p,q] of [[nodes[i],a],[b,nodes[i+1]]])if(p-q>.05)face(s,at(p,s,LOW),at(q,s,LOW),at(q,s,on(q)[2]),at(p,s,on(p)[2]))
          for(const [z,y] of [[a,1],[b,-1]])if(z!==nodes[i]&&z!==nodes[i+1]&&s>0){const p=[at(z,1,LOW),at(z,-1,LOW),at(z,-1,foot),at(z,1,foot)];y>0?k.quad(...p.reverse()):k.quad(...p)}
        })
        // Wedge stones around the arch.
        loose(RING,PLAIN,()=>{for(let j=0;j<N;j++){const p=(q,g)=>{const t=q/N*Math.PI;return at(mid+(r+g)*Math.cos(t),s,foot+(crown-foot+g)*Math.sin(t),W+.05)};face(s,p(j+.04,0),p(j+.96,0),p(j+.96,.62),p(j+.04,.62))}})
      }
      k.using({ink:OLD,kind:ASHLAR},()=>{for(let j=0;j<N;j++){const [z0,y0]=bow[j],[z1,y1]=bow[j+1];k.quad(at(z0,-1,y0),at(z0,1,y0),at(z1,1,y1),at(z1,-1,y1))}})
    }
    // Roadway, gutter and parapets of granite slabs.
    const steps=[];for(let z=-184;z>=-479.5;z-=5.9)steps.push(z);steps.push(-479.5)
    for(let i=1;i<steps.length;i++){const [p,q]=[steps[i-1],steps[i]],y=(z,h)=>on(z)[2]+h
      loose('#a7a298',PAVING,()=>k.quad(at(p,-1,y(p,.05)),at(p,1,y(p,.05)),at(q,1,y(q,.05)),at(q,-1,y(q,.05))))
      loose(i%2?GRANITE:'#aeaca6',PLAIN,()=>{for(const s of [-1,1]){if(s<0&&p<-379&&q>-392)continue;const A=(z,o,h)=>at(z,s,y(z,h),o),e=s<0?-1:1;face(e,A(p,W+.1,-.35),A(q,W+.1,-.35),A(q,W+.1,1),A(p,W+.1,1));face(-e,A(p,W-.28,0),A(q,W-.28,0),A(q,W-.28,1),A(p,W-.28,1));const t=[A(p,W-.28,1),A(p,W+.1,1),A(q,W+.1,1),A(q,W-.28,1)];k.quad(...(s>0?t:t.reverse()))}})
    }
    // The wide end on the town's side.
    const fan=[[97,-184],[88.4,-184.2],[80,-173.4],[87,-170.9],[96.6,-172]];k.using({ink:STONE,kind:ASHLAR},()=>k.solid([[96.6,-177],[88.6,-184.1],[80,-173.4],[87,-170.9],[96.6,-172]],-5.4,-1.95));loose('#a7a298',PAVING,()=>k.lid(fan,-1.55));loose(GRANITE,PLAIN,()=>{for(const [p,q] of [[[88.4,-184.2],[80,-173.4]],[[97,-172.3],[96.9,-184.4]]])k.beam([p[0],-1,p[1]],[q[0],-1,q[1]],.36,1.5)})
    for(const [i,z] of PIERS.entries()){
      // Three-cornered heads against and along the stream.
      for(const s of [-1,1]){const A=side(z+3.1,s),B=side(z-3.1,s),C=side(z,s,W+(s<0?4.2:3.6)),r=[[A[0],A[2]],[B[0],B[2]],[C[0],C[2]]],top=on(z)[2]-(i%2?3.4:2.5);k.using({ink:OLD,kind:ASHLAR},()=>{k.solid(r,LOW,Math.max(river+2.6,top-(z<-400?1:0)-1.2))})}
      if(WET.includes(z)){const [x]=on(z),n=7,rim=[];for(const e of [1,-1])for(let j=0;j<n;j++){const t=-1+2*j/n,u=e*t,o=5.2*(1-Math.abs(u)**2.3)*(e>0?1:-1);rim.push([x-2+u*18.6,z+u*4.6+o])}k.using({ink:'#a59d86',kind:RUBBLE},()=>k.solid(rim,river-2,river+1,{out:.5}))}
      {for(const s of i%2?[-1]:[1]){const [x,y,q]=side(z,s,W-.1);loose('#3c4240',IRON,()=>{k.cone(x,q,.1,.06,y+1,y+4.2,6);k.cone(x,q,.2,.3,y+4.2,y+4.8,6);k.cone(x,q,.36,.05,y+4.8,y+5.1,6)})}}
    }
    // The road down to the island Oberer Wöhrd.
    const R=(x,o)=>[x,-381.6+o],h=x=>1.1-(104-x)*.0475,X=[103,97,88,76,64,52,40,24,4,-24]
    for(let i=1;i<X.length;i++){const [a,b]=[X[i],X[i-1]],q=(x,o,d)=>[x,h(x)+d,-381.6+o+(x>100?0:0)],w=2.9
      loose('#a7a298',PAVING,()=>k.quad(q(a,w,.05),q(b,w,.05),q(b,-w,.05),q(a,-w,.05)));loose('#b6b1a4',PLAIN,()=>{k.quad(q(a,w,-.8),q(b,w,-.8),q(b,w,.1),q(a,w,.1));k.quad(q(b,-w,-.8),q(a,-w,-.8),q(a,-w,.1),q(b,-w,.1));k.quad(q(a,-w,-.8),q(b,-w,-.8),q(b,w,-.8),q(a,w,-.8))})
      if(a>60)k.using({ink:STONE,kind:ASHLAR},()=>k.solid([R(a-1,-2.4),R(a-1,2.4),R(a+1,2.4),R(a+1,-2.4)],LOW,h(a)-.7));else k.using({ink:STONE,kind:ASHLAR},()=>k.solid([R(a,-2.8),R(a,2.8),R(b,2.8),R(b,-2.8)],LOW,h(a)-.75))
      loose('#59605f',IRON,()=>{for(const o of [-w,w])for(const d of [.5,1.05])k.beam(q(a,o,d),q(b,o,d),.07)})}
  })
  item(['Bridge mannikin','Bruckmandl'],['The figure on the crown of the bridge shades its eyes with a hand and looks to the cathedral. This one is of 1854.','Die Figur auf dem Scheitel der Brücke hält die Hand über die Augen und schaut zum Dom. Diese hier ist von 1854.'],()=>{
    const [x,y,z]=side(-318,-1,W+.1);loose('#a99c7c',PLAIN,()=>{k.box({x,z,ux:0,uz:-1},1.2,1.2,y-.5,y+1.6);k.box({x,z,ux:0,uz:-1},.9,.9,y+1.6,y+3.1);k.cone(x,z,.75,.12,y+3.1,y+3.8,4)});figure(x,y+3.6,z,1.5,{ink:'#a08c62',turn:150,arm:true})
  })
}

/** The gate tower at the bridge, dormers and turrets of the houses beside it. */
export function gate(k,ground){
  const m=mason(k,{stone:'#c98d6c',trim:'#d9c9a8'}),a=abbey(k,ground,{stone:'#c98d6c',trim:'#d8cdb4',tile:'#94503a'}),{loose,item,light,wall,ledge}=a,Y=-1.9
  item(['Bridge tower','Brückturm'],['Of the three towers of the bridge only this one still stands. The clock looks to the river.','Von den drei Türmen der Brücke steht nur noch dieser. Die Uhr schaut zum Strom.'],()=>{
    const r=[[87,-163.4],[94,-163.2],[94.3,-170.3],[87.2,-170.8]],f=r.map((p,i)=>F(p,r[(i+1)%4]))
    f.forEach((g,i)=>{const c=g.long/2,open=i===0||i===2
      wall(g,-6,17,[...open?light(g,c,Y,3.2,4.4,{back:'dark',deep:1.6}):[],...i%2?[]:light(g,c,5.2,.8,1.6,{kind:'rect',rim:.14}),...[-1.5,1.5].flatMap(d=>light(g,c+d,14.6,.6,1,{kind:'rect',rim:.12}))],{kind:PLASTER});ledge(g,16.7,0,g.long,{h:.4,out:.35});ledge(g,3.6);m.quoins(g,.05,-1.9,16.4,{h:.6});m.quoins(g,g.long-.05,-1.9,16.4,{h:.6})
      if(i!==3)dial(g,c,11.6)
      if(i===2){loose('#b8ab90',PLAIN,()=>a.block(g,c-1.9,c+1.9,6.9,8.6,.12));for(const d of [-1.3,0,1.3])m.figure(...spot(g,c+d,.45,7),1.5,{ink:'#a4977b',turn:0,n:6})}
    })
    const [x,z]=[90.7,-166.9];a.needle(x,z,[[5.5,17],[4.1,18],[2.2,20.2],[1.5,20.9]],{n:4,turn:45,ink:'#93492f',kind:TILES});loose('#8a4a36',PLAIN,()=>{k.cone(x,z,1.35,1.25,20.7,21.2,8);for(const p of arc(x,z,1.05,0,360,8))k.beam([p[0],21.1,p[1]],[p[0],23,p[1]],.2);k.cone(x,z,1.5,1.35,22.9,23.2,8);k.cone(x,z,1.05,1.35,23.2,23.9,12);k.cone(x,z,1.35,.9,23.9,24.6,12);k.cone(x,z,.9,.1,24.6,25.8,12)});a.tip(x,25.8,z,.8)
  })
  function dial(g,c,y,R=1.75){const p=(t,r,o)=>spot(g,c+Math.sin(t)*r,o,y+Math.cos(t)*r),disc=(r,o,ink)=>loose(ink,PLAIN,()=>k.polygon(Array.from({length:20},(_,i)=>p(-i/20*6.2832,r,o))));disc(R,.05,'#ece6d6');disc(R*.68,.08,'#2c3850');loose('#2b2b2b',PLAIN,()=>{for(let i=0;i<12;i++)k.beam(p(i*.5236,R*.76,.09),p(i*.5236,R*.92,.09),.1,.03)});loose('#d9b04e',PLAIN,()=>{k.beam(p(-.75,0,.13),p(-.75,R*.8,.13),.1,.03);k.beam(p(1.1,0,.15),p(1.1,R*.55,.15),.14,.03)})}
  // Rows of small dormers on the steep roof of the salt barn, set on the measured faces.
  const hatch=(x,y,z,nx,nz,ink='#8d5340')=>{const f=F([x-nz*-.75,z+nx*-.75],[x+nz*-.75,z-nx*-.75]),g=f.n[0]*nx+f.n[1]*nz>0?f:F(f.at(f.long),f.at(0));loose('#4a3a31',PLAIN,()=>a.block(g,.1,1.4,y-.2,y+.75,.35,-1));loose(ink,TILES,()=>k.quad(spot(g,-.1,.6,y+.72),spot(g,1.6,.6,y+.72),spot(g,1.6,-1.6,y+1.35),spot(g,-.1,-1.6,y+1.35)))}
  item(['Salt barn','Salzstadel'],['Built from 1616 to 1620 for the salt that came up the Danube by ship. Five floors of the store lie under the roof.','Von 1616 bis 1620 für das Salz gebaut, das auf Schiffen die Donau heraufkam. Fünf Böden des Speichers liegen unter dem Dach.'],()=>{
    const n=[[F([125.2,-155.5],[105.3,-163.5]),[[-4.6,8],[-.2,8]]],[F([105.3,-163.5],[96,-167.7]),[[-4.6,3],[-.2,3]]],[F([116.3,-135.4],[125.2,-155.5]),[[-4.4,6],[-.6,6],[3.2,6],[7,5],[10.6,4],[14,3],[17.2,2]]],[F([89.7,-140.7],[116.3,-135.4]),[[-4.4,8],[-.6,8]]]]
    for(const [f,rows] of n)for(const [y,c] of rows){const mid=f===n[2][0]&&y>4?f.long*.5:f.long/2,w=f===n[2][0]&&y>4?3:f.long/c;m.dress(f,[[y,Array.from({length:c},(_,i)=>mid+(i-(c-1)/2)*w),{n:1,w:.85,h:1.25,kind:'rect',over:false,frame:['#b9b299',.14]}]])}
    const u=[.95,.31],p=(t,s,y)=>[95.7+u[0]*t+s*u[1]*-1,y,-153.7+u[1]*t+s*u[0]]
    for(const t of [6.5,18])for(let i=0;i<5;i++){const v=2+i*2;let q=p(t,-v,0);hatch(q[0],23.7-v*1.28-.1,q[2],u[1],-u[0]);q=p(t,v,0);if(i<4)hatch(q[0],23.7-v*1.6-.1,q[2],-u[1],u[0],'#a5644a')}
  })
  item(['Historic sausage kitchen','Wurstkuchl'],['The small kitchen by the salt barn has grilled sausages over charcoal for some hundreds of years.','Die kleine Küche am Salzstadel brät seit einigen Hundert Jahren Würste über Holzkohle.'],()=>loose('#7a4a34',WOOD,()=>{for(const [x,z] of [[127,-146],[131,-144],[135,-142],[129,-149]]){const y=ground(x,z);k.box({x,z,ux:.95,uz:.3},2.2,.8,y+.6,y+.75);k.box({x,z,ux:.95,uz:.3},.3,.6,y-.2,y+.6)}}))
  // The round oriel of the yellow barn.
  item(['Amberger Stadel','Amberger Stadel'],['A second salt store of the 15th century on the other side of the gate.','Ein zweiter Salzspeicher aus dem 15. Jahrhundert auf der anderen Seite des Tores.'],()=>{const [x,z]=[77.6,-171.3];k.using({ink:'#dcb765',kind:PLASTER},()=>{k.cone(x,z,.4,1.75,1.6,3.4,14);k.cone(x,z,1.75,1.75,3.4,9.6,14)});k.using({ink:'#5b4a41',kind:TILES,loose:true},()=>k.cone(x,z,2.1,.05,9.6,13.2,14));loose('#39434a',GLASS,()=>{for(const [w,y] of [[0,4.4],[-50,4.4],[50,4.4],[0,7.4],[50,7.4]]){const g=m.loose&&F([x+Math.sin((w-14)/57.3)*1.8,z-Math.cos((w-14)/57.3)*1.8],[x+Math.sin((w+14)/57.3)*1.8,z-Math.cos((w+14)/57.3)*1.8]),h=g.n[0]*Math.sin(w/57.3)-g.n[1]*Math.cos(w/57.3)>0?g:F(g.at(g.long),g.at(0));k.quad(spot(h,0,.05,y),spot(h,h.long,.05,y),spot(h,h.long,.05,y+1.4),spot(h,0,.05,y+1.4))}})})
}
