import {arc as arcOf,ASHLAR,at,FACADE,frame,GLASS,IRON,outline,PAVING,PLAIN,PLASTER,SLATE,TILES,WATER,WOOD} from './kit.js'
import {drum as drumOf,face,mason,side} from './facade.js'
import {surveyed} from './survey.js'
import {clearOf,turned} from './valois.js'

// Sacré-Cœur on Montmartre. The spot is the middle of the great dome; u runs to the east side, v to the porch, both turned 4.5 degrees
// against the map. Heights are metres above the square before the steps. Outlines and heights follow the laser survey, the fronts photographs.
const A=turned(0,0,85.46),{P,F,box}=A,STONE='#e4e1d8',TRIM='#efece4',DOME='#dbd7cd',OLD='#9b978e',ROOF='#c3c0b7',PANE='#2e3841',GREEN='#5fa58c'
const RISE=22.45,D=[0,-29.2],WELL=arcOf(0,0,7.5,A.bear(0),A.bear(0)+360,40)
const BARE=[[[-35,-12],[-29,-46],[-14,-66],[8,-67],[17,-54],[27,-32],[33,-12],[34,24],[24,44],[-22,48],[-31,28]],[[-108,30],[-33,30],[-32,62],[-50,69],[-68,64],[-108,50]],[[-112,-20],[-112,8],[-54,11],[-40,3],[-46,-14],[-62,-14]],[[30,-46],[53,-46],[55,-65],[73,-65],[73,-17],[53,-17],[52,-2],[30,-2]]]
const TODAY=1e4
/** A ring of stone lies between two heights: n equal parts around c = [u, v]. */
const about=([u,v],r,a)=>P(u+Math.sin(a/57.29578)*r,v-Math.cos(a/57.29578)*r)

/** The basilica. small: without columns, corbels and other small parts, for the view over a whole city. */
export function basilica(k,{small=false}={}){
  // The small one has rounds of fewer sides, and no opening narrower than a man.
  const few=n=>small?n>9?Math.max(8,Math.round(n/2.4)):Math.min(n,4):n,arc=(x,z,r,a,b,n)=>arcOf(x,z,r,a,b,n&&few(n)),drum=(x,z,r,flats,n)=>drumOf(x,z,r,flats,few(n))
  if(small){const {cone,solid}=k;k={...k,cone:(x,z,r,q,y0,y1,n,o)=>cone(x,z,r,q,y0,y1,few(n??24),o),solid:(ring,y0,y1,o={})=>solid(ring,y0,y1,{...o,openings:o.openings?.filter(q=>q[3]>.8)??[]})}}
  const m=mason(k,{stone:STONE,trim:TRIM,roof:DOME,metal:TRIM}),{loose,block,ledge}=m,arch=(f,u,y0,y,r,t,o,n=10,...q)=>m.arch(f,u,y0,y,r,t,o,few(n),...q)
  const S=(ring,y0,y1,o)=>k.using({ink:STONE,kind:ASHLAR},()=>k.solid(ring,y0,y1,o)),spot=(f,u,o,y)=>{const [x,z]=f.at(u,o);return [x,y,z]}
  const years=(from,to,draw)=>k.using({span:[from,to]},draw),fine=draw=>{if(!small)draw()},part=(name,text,draw)=>k.using({item:{name,text}},draw)
  const both=draw=>{for(const s of [-1,1])draw(s)},four=draw=>both(s=>both(t=>draw(s,t)))
  // The face on the west (s -1) or east side at the distance u, from v0 to v1 for somebody who stands before it.
  const flank=(s,u,v0,v1)=>s<0?F(-u,v0,-u,v1):F(u,v1,u,v0),south=(u0,u1,v)=>F(u0,v,u1,v),north=(u0,u1,v)=>F(u1,v,u0,v)
  const touch=(c,r,a,w)=>side(...P(...c),r,A.bear(a),w)
  /** A column with base, capital and slab, light enough for hundreds of them. */
  const col=([x,z],r,y0,y1,n=8)=>loose(TRIM,PLAIN,()=>{
    const c=Math.min(r*3,(y1-y0)*.22),o={under:false,over:false}
    if(small){k.cone(x,z,r,r,y0,y1,4,o);return}
    k.cone(x,z,r*1.55,r*1.1,y0,y0+r*1.1,n,o);k.cone(x,z,r,r*.92,y0+r,y1-c,n,o);k.cone(x,z,r*.95,r*1.6,y1-c,y1-r*.6,n,o);k.box(frame(x,z,A.turn),r*3.3,r*3.3,y1-r*.7,y1)
  })
  const pane=(f,u,y,w,h,o=.03,kind='round')=>loose(PANE,GLASS,()=>k.polygon(outline(kind,w,h).map(([a,b])=>spot(f,u+a,o,y+b))))
  /** A deep niche under an arch with windows [[from its middle, sill, width, height]] in its back. Gives the opening of the wall. */
  function niche(f,u,y,w,h,deep,lights=[],{rim=.3,out=.1,line=.16}={}){
    if(rim)loose(TRIM,PLAIN,()=>arch(f,u,y+h-w/2,y+h-w/2,w/2,rim,out,12))
    const g=f.part(0,f.long,-deep)
    for(const [d,s,a,b] of lights){pane(g,u+d,s,a,b,.05);fine(()=>{if(line)loose(TRIM,PLAIN,()=>{arch(g,u+d,s,s+b-a/2,a/2,line,.09,8);block(g,u+d-a/2-line,u+d+a/2+line,s-.16,s,.12)})})}
    return [f.at(u),y,'round',w,h,deep,'stone']
  }
  const win=(f,u,y,w,h,{rim=.18,deep=.45,sill=true}={})=>{loose(TRIM,PLAIN,()=>{arch(f,u,y,y+h-w/2,w/2,rim,.07,8);if(sill)block(f,u-w/2-rim,u+w/2+rim,y-.18,y,.12)});return [f.at(u),y,'round',w,h,deep,'pane']}
  /** Blind arches with small columns between them. */
  function arcade(f,u0,u1,y0,y1,n,{deep=.3,r=.085,back='stone'}={}){
    const e=(u1-u0)/n,open=[]
    for(let i=0;i<n;i++)open.push([f.at(u0+(i+.5)*e),y0,'round',e*.66,y1-y0,deep,back])
    fine(()=>{for(let i=0;i<=n;i++)col(f.at(u0+i*e,.03),r,y0,y1-e*.36,6);loose(TRIM,PLAIN,()=>{for(let i=0;i<n;i++)arch(f,u0+(i+.5)*e,y1-e*.33,y1-e*.33,e*.33,.12,.08,6)})})
    return open
  }
  /** A cornice on small brackets along a face. */
  const cornice=(f,y,{h=.38,out=.42,u0=0,u1=f.long,every=.62,ink=TRIM,drop=.42}={})=>loose(ink,PLAIN,()=>{
    block(f,u0,u1,y,y+h,out,-.1,out*.8);if(small)return
    const n=Math.max(1,Math.round((u1-u0)/every)),e=(u1-u0)/n;for(let i=0;i<n;i++)block(f,u0+(i+.3)*e,u0+(i+.7)*e,y-drop,y,out*.72,-.05,out*.25)
  })
  const around=(c,r,y,{h=.4,out=.45,n=72,ink=TRIM,drop=.45,sides=48,from=0,to=360}={})=>loose(ink,PLAIN,()=>{
    const ring=arc(...P(...c),r,A.bear(from),A.bear(from)+to-from,sides),opt={closed:to-from>=360};if(!opt.closed)ring.left=area2(ring,P(...c))
    k.band(ring,0,k.lengthOf(ring,opt.closed),-.3,out,y,y+h,opt)
    if(!small)for(let i=0;i<n;i++){const f=touch(c,r,from+(to-from)*(i+.5)/n,1);block(f,.5-.13,.5+.13,y-drop,y,out*.75,-.05,out*.25)}
  })
  const area2=(ring,[x,z])=>{const [a,b]=ring;return (a[0]-x)*(b[1]-z)-(b[0]-x)*(a[1]-z)<0}
  /** A flower of stone on a point. */
  const flower=(x,z,y,h)=>loose(TRIM,PLAIN,()=>{const o={under:false,over:false};k.cone(x,z,h*.13,h*.09,y-.2,y+h*.3,6,o);k.cone(x,z,h*.09,h*.17,y+h*.3,y+h*.42,6);k.cone(x,z,h*.17,h*.06,y+h*.42,y+h*.52,6);k.cone(x,z,h*.06,h*.12,y+h*.6,y+h*.7,6);k.cone(x,z,h*.12,.01,y+h*.7,y+h,6)})
  /** Courses of a dome: a closed body through [[radius, height]…] with a small ledge on every course. */
  function shell([x,z],list,{n=48,every=1,kind=PLASTER,ink=DOME,lip=.07}={}){
    k.using({ink,kind},()=>{for(let i=1;i<list.length;i++)k.cone(x,z,list[i-1][0],list[i][0],list[i-1][1],list[i][1],n)})
    if(!every||small)return
    const y0=list[0][1],y1=list.at(-1)[1],radius=y=>{const i=Math.max(1,list.findIndex(q=>q[1]>=y)),[a,b]=[list[i-1],list[i]],t=(y-a[1])/(b[1]-a[1]);return a[0]+(b[0]-a[0])*t}
    loose(TRIM,PLAIN,()=>{for(let y=y0+every;y<y1-.2;y+=every){const r=radius(y),o={under:false,over:false};k.cone(x,z,radius(y-.1)-.01,r+lip,y-.1,y,n,o);k.cone(x,z,r+lip,radius(y+.09)-.01,y,y+.09,n,o)}})
  }
  /** Limbs, horses and wings: a body through points [along, up, across, radius] around [x, y, z], turned to a bearing. */
  function limb([x,y,z],turn,points,{n=6,flat=1,s=1}={}){
    const a=turn/57.29578,f=[Math.sin(a),-Math.cos(a)],r=[-f[1],f[0]],W=([u,v,w])=>[x+(f[0]*u+r[0]*w)*s,y+v*s,z+(f[1]*u+r[1]*w)*s],q=points.map(W)
    const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=v=>{const l=Math.hypot(...v)||1;return v.map(c=>c/l)}
    let last=[r[0],0,r[1]]
    k.sweep(q.map((c,i)=>{const d=unit(q[Math.min(i+1,q.length-1)].map((v,j)=>v-q[Math.max(0,i-1)][j])),e=unit(cross(cross(d,last),d));last=e;const g=cross(d,e),R=points[i][3]*s;return Array.from({length:n},(_,j)=>{const t=j/n*2*Math.PI;return c.map((v,l)=>v+(e[l]*Math.cos(t)*flat+g[l]*Math.sin(t))*R)})}))
  }
  const spout=(f,u,y,l=1.5)=>fine(()=>loose(OLD,PLAIN,()=>{const [x,z]=f.at(u,-.2);limb([x,y,z],f.turn+90,[[0,0,0,.24],[l*.45,.12,0,.25],[l*.75,.2,0,.17],[l,.34,0,.2],[l+.25,.26,0,.1]])}))
  const saddle=(c,v0,v1,half,y,top,{ink=ROOF,over=.1}={})=>k.using({ink,kind:PAVING},()=>k.roof(frame(...P(c,(v0+v1)/2),A.turn+90),v1-v0,half*2,y,top-y,{over,gable:{ink:STONE,kind:ASHLAR}}))
  const across=(u0,u1,v,half,y,top,{over=.1}={})=>k.using({ink:ROOF,kind:PAVING},()=>k.roof(frame(...P((u0+u1)/2,v),A.turn),u1-u0,half*2,y,top-y,{over,gable:{ink:STONE,kind:ASHLAR}}))
  /** The coping of a gable with small brackets below it. */
  const coping=(f,a,ya,c,yc,{w=.55,h=.34,n=9}={})=>loose(TRIM,PLAIN,()=>{for(const s of [-1,1]){const p=t=>[c+s*(a-c)*(1-t)*-1,ya+(yc-ya)*t];k.beam(spot(f,p(0)[0],.05,ya),spot(f,p(1)[0],.05,yc),w+.3,h);fine(()=>{for(let i=0;i<n;i++){const [u,y]=p((i+.5)/n);block(f,u-.13,u+.13,y-.62,y-.15,.24,-.05,.08)}})}})

  // The great dome over the crossing.
  const O=[0,0],[ox,oz]=P(0,0),half=(r,v)=>[P(-r,v),...arc(...P(...D),r,A.bear(270),A.bear(270)+180,r>15?40:26),P(r,v)]
  part(['Great dome','Große Kuppel'],['The cross stands 83 m above the ground. The gallery with its small arches is open to visitors. The dome was finished in 1899.','Das Kreuz steht 83 m über dem Boden. Die Galerie mit ihren kleinen Bögen ist für Besucher offen. Die Kuppel wurde 1899 vollendet.'],()=>{
    S(box(-10.4,-10.4,10.4,10.4),26.2,33.5,{holes:[WELL]})
    years(1896,TODAY,()=>{
      S(arc(ox,oz,10.3,0,360,60),33.5,41.2,{out:1.1,holes:[WELL]})
      around(O,10.2,41,{h:.35,out:.4,n:0,sides:60});around(O,10.95,36.4,{h:.3,out:.3,n:0,sides:60});fine(()=>loose(TRIM,PLAIN,()=>{for(let i=0;i<60;i++){const f=touch(O,9.76,i*6,1),p=(u,y)=>spot(f,u,.05,y);k.polygon([p(.06,41.6),p(.94,41.6),p(.5,42.5)])}}))
      const flats=Array.from({length:20},(_,i)=>[A.bear(9+i*18),2.3]),open=[]
      for(let i=0;i<20;i++){
        const f=touch(O,9.75,9+i*18,2.3),e=touch(O,9.75,i*18,2)
        open.push([f.at(1.15),44.3,'round',1.72,5,.55,'pane'])
        loose(TRIM,PLAIN,()=>{arch(f,1.15,48.5,48.54,.86,.36,.2,10);block(e,.38,1.62,48.05,48.5,.34);block(e,.36,1.64,42.6,44.1,.3)})
        fine(()=>{for(const d of [-.33,.33])col(e.at(1+d,.14),.17,44.1,48.05);col(e.at(1,.12),.12,48.5,50.7,6);loose('#1f262c',IRON,()=>{for(const y of [45.6,46.9,48.2])block(f,.3,2,y,y+.06,-.45,-.52)})})
      }
      const wide=drum(ox,oz,9.75,flats,40);S(wide,41,51.5,{openings:open,holes:[WELL]})
      around(O,9.8,43.9,{h:.3,out:.22,n:0,sides:60});around(O,9.75,50.8,{h:.95,out:.2,n:0,sides:60})
      around(O,9.75,52.45,{h:.45,out:1,n:80,ink:OLD,drop:.62,sides:60});around(O,9.75,52.9,{h:.55,out:1.12,n:0,sides:60})
      loose(TRIM,PLAIN,()=>k.cone(ox,oz,10.8,9.9,53.45,54.3,60))
      const g=[];for(let i=0;i<20;i++){const f=touch(O,9.5,i*18,2.36);g.push([A.bear(i*18),2.36]);for(const d of [-.62,0,.62])open.push([f.at(1.18+d),55.7,'round',.44,1.55,.9,'dark'])
        fine(()=>{for(const d of [-.31,.31])col(f.at(1.18+d,.03),.075,55.7,56.95,6);loose(TRIM,PLAIN,()=>{for(const d of [-.62,0,.62])arch(f,1.18+d,57.03,57.03,.22,.12,.08,6)})})
        loose(TRIM,PLAIN,()=>block(touch(O,9.5,9+i*18,1),.24,.76,54.2,57.7,.2))}
      // Below the outer dome hangs the inner one, see rooms(): this body is open there.
      const upper=drum(ox,oz,9.5,g,40);S(upper,54,58,{openings:open.slice(20),under:false});S(wide,51.5,54,{under:false,over:false});k.using({ink:STONE,kind:ASHLAR},()=>{k.lid(wide,54,[upper]);k.lid(wide,51.5,small?[]:[WELL],true)})
      around(O,9.5,55.15,{h:.3,out:.28,n:0,sides:60});around(O,9.5,57.65,{h:.6,out:.38,n:90,drop:.28,sides:60})
      shell([ox,oz],[[9.12,58],[8.98,58.9],[8.72,59.9],[8.3,61],[7.72,62.1],[7.04,63.2],[6.28,64.4],[5.42,65.6],[4.5,66.7],[3.6,67.7],[2.95,68.5],[2.55,69.3],[2.34,70.4]],{n:60,every:.78,kind:SLATE})
      top([ox,oz],1,70.4,83)
    })
  })
  /** The lantern on a dome: s its size, y its foot, end: the tip. */
  function top([x,z],s,y,end){
    const h=v=>y+v*s
    k.using({ink:TRIM,kind:PLAIN},()=>{k.cone(x,z,2.4*s,2.12*s,h(0),h(1.5),24);k.cone(x,z,2.3*s,2.3*s,h(1.5),h(1.75),24)})
    // The small picture on the map leaves out what is loose, but not a roof.
    k.using({ink:'#4b4a46',kind:PLAIN,loose:'roof'},()=>k.cone(x,z,1.05*s,1.05*s,h(1.7),h(5.2),12))
    for(let i=0;i<12;i++){const a=i/6*Math.PI;col([x+Math.sin(a)*1.72*s,z-Math.cos(a)*1.72*s],.2*s,h(1.75),h(4.95),7)}
    k.using({ink:TRIM,kind:PLAIN},()=>{k.cone(x,z,2*s,2*s,h(4.95),h(5.6),24);k.cone(x,z,2.35*s,2.35*s,h(5.6),h(5.85),24)})
    shell([x,z],[[2.1*s,h(5.85)],[2*s,h(6.7)],[1.72*s,h(7.7)],[1.28*s,h(8.6)],[.72*s,h(9.4)],[.3*s,h(9.9)]],{n:24,every:.55*s,lip:.05})
    if(s===1)k.using({ink:TRIM,kind:PLAIN,loose:'roof'},()=>{const d=P(1,0),b=(u,y0,v,y1,w)=>k.beam([x+d[0]*u,y0,z+d[1]*u],[x+d[0]*v,y1,z+d[1]*v],w);b(0,h(9.8),0,end,.34);b(-.85,end-1.05,.85,end-1.05,.32);for(const u of [-.85,.85])b(u,end-1.3,u,end-.8,.3);k.cone(x,z,.5,.26,h(9.8),h(10.5),8)})
    else flower(x,z,h(9.8),end-h(9.8))
  }

  // Four towers with the smaller domes. Below: a square with great arches and round windows.
  four((s,t)=>{
    const c=[s*14.4,t*14.4],[x,z]=P(...c),eight=r=>arcOf(x,z,r,A.bear(22.5),A.bear(22.5)+360,8),name=[['Small dome','Kleine Kuppel'],['Four smaller domes stand around the great one. The windows below them open in pairs.','Vier kleinere Kuppeln stehen um die große. Die Fenster darunter öffnen sich paarweise.']]
    const lower=box(c[0]-5.55,c[1]-5.55,c[0]+5.55,c[1]+5.55),f=[t>0?south(c[0]-5.55,c[0]+5.55,c[1]+5.55):north(c[0]-5.55,c[0]+5.55,c[1]-5.55),flank(s,Math.abs(c[0])+5.55,c[1]-5.55,c[1]+5.55)]
    const open=f.map(f=>{
      const o=niche(f,5.55,18.2,6.9,8.5,.75,[],{rim:.62,out:.22}),g=f.part(0,f.long,-.75)
      // The round window with its ten leaves.
      loose(PANE,GLASS,()=>{const r=1.75,q=[];for(let i=0;i<60;i++){const a=i/30*Math.PI,l=r*(.84+.16*Math.abs(Math.cos(a*5)));q.push(spot(g,5.55+Math.cos(a)*l,.05,22+Math.sin(a)*l))}k.polygon(q)})
      loose(TRIM,PLAIN,()=>{arch(g,5.55,22,22,1.85,.22,.12,20,0,360);fine(()=>{for(let i=0;i<10;i++){const a=(i+.5)/5*Math.PI;k.beam(spot(g,5.55+Math.cos(a)*.5,.08,22+Math.sin(a)*.5),spot(g,5.55+Math.cos(a)*1.55,.08,22+Math.sin(a)*1.55),.09,.08)}arch(g,5.55,22,22,.42,.1,.1,10,0,360)})})
      return o
    })
    S(lower,8,27.4,{openings:open});for(const g of f)loose(TRIM,PLAIN,()=>ledge(g,0,g.long,27.3,.25,.15))
    // The corners go over into eight sides in steps.
    k.using({ink:STONE,kind:ASHLAR},()=>{for(let i=0;i<4;i++)k.solid(arc(x,z,1,0,360,8).map((_,j)=>{const a=(22.5+j*45)/57.29578,q=5.62+(3-i)*.0,u=Math.sin(a),v=-Math.cos(a),e=(3-i)*.62,big=j%2?[u,v]:[u,v];const L=q*.924+.02,ku=Math.max(-L,Math.min(L,u*(q+e*1.6))),kv=Math.max(-L,Math.min(L,v*(q+e*1.6)));return P(c[0]+ku,c[1]+kv)}),27.4+i*.45,27.9+i*.45)})
    years(1893,TODAY,()=>part(...name,()=>{
      const ring=eight(5.6),windows=[]
      for(let i=0;i<8;i++){
        const g=touch(c,5.6*.924,i*45,4.28),mid=g.long/2,hid=Math.sin(i*45/57.3)*s<-.5&&Math.cos(i*45/57.3)*t>.5
        loose(TRIM,PLAIN,()=>{block(g,0,g.long,29.05,29.45,.2);block(g,0,g.long,33.3,33.75,.16)});cornice(g,34.15,{h:.5,out:.4,every:.6})
        if(hid)continue
        for(const d of [-.66,.66])windows.push([g.at(mid+d),30.05,'round',.92,2.85,.6,'dark'])
        loose(TRIM,PLAIN,()=>{for(const d of [-.66,.66])arch(g,mid+d,32.42,32.44,.46,.19,.14,8);for(const d of [-1.32,0,1.32])block(g,mid+d-.26,mid+d+.26,32,32.4,.2)})
        for(const d of [-1.32,0,1.32])col(g.at(mid+d,.05),.15,30,32,7)
      }
      S(ring,28.7,34.4,{openings:windows});k.using({ink:DOME,kind:PLAIN},()=>k.cone(x,z,5.75,5.1,34.6,35.9,40))
      for(const [a,b] of eight(5.75))loose(TRIM,PLAIN,()=>{k.cone(a,b,.3,.42,34.6,35.2,7);k.cone(a,b,.42,.05,35.2,36.1,7)})
      shell([x,z],[[5.08,35.2],[5,36],[4.75,37],[4.32,38.2],[3.75,39.3],[3.05,40.4],[2.3,41.4],[1.7,42.1],[1.38,42.9]],{n:40,every:.72,lip:.09})
      top([x,z],.58,42.9,51.7)
    }))
    // The turret on the outer corner, with gables on its four sides.
    years(1887,TODAY,()=>{
      const q=[s*19.6,t*19.4],[a,b]=P(...q),r=box(q[0]-1.15,q[1]-1.15,q[0]+1.15,q[1]+1.15)
      S(r,16,24.7,{out:.35});loose(TRIM,PLAIN,()=>k.band(r,0,k.lengthOf(r),-.05,.16,24.4,24.75))
      k.using({ink:STONE,kind:ASHLAR},()=>{for(const d of [0,90])k.roof(frame(a,b,A.turn+d),2.5,2.3,24.7,1.8,{over:.08,gable:{ink:STONE,kind:ASHLAR}})})
      fine(()=>{for(const g of [south(q[0]-1.25,q[0]+1.25,q[1]+1.25),north(q[0]-1.25,q[0]+1.25,q[1]-1.25),flank(-1,1.25-q[0],q[1]-1.25,q[1]+1.25),flank(1,q[0]+1.25,q[1]-1.25,q[1]+1.25)])coping(g,0,24.8,1.25,26.6,{w:.05,h:.2,n:4})})
      k.using({ink:TRIM,kind:PLAIN},()=>{k.cone(a,b,.95,.95,24.7,27.7,14);k.cone(a,b,1.12,1.12,27.7,27.9,14)})
      shell([a,b],[[1,27.9],[1.02,28.5],[.86,29.4],[.55,30.2],[.2,30.8]],{n:16,every:.45,lip:.05});flower(a,b,30.7,1.5)
    })
  })

  // The nave with the front, the transepts and the choir: a cross of four short arms.
  // The body below the dome is open upwards there, and its halls are in rooms().
  const low=[[-10,30.2],[-10,9.2],[-24.1,9.2],[-24.1,-9.2],[-10,-9.2],[-10,-21.6]].map(q=>P(...q)),body=[...low,...half(11,-21.6),...[[10,-21.6],[10,-9.2],[24.1,-9.2],[24.1,9.2],[10,9.2],[10,30.2]].map(q=>P(...q))]
  const windows=[-72,-48,-24,0,24,48,72].map(a=>{const f=touch(D,11,a,2.2);return [f.at(1.1),20.5,'round',.9,1.6,.4,'pane']})
  S(body,-4.8,RISE,{openings:small?[]:windows,over:false});k.using({ink:STONE,kind:ASHLAR},()=>k.lid(body,RISE,small?[]:[WELL]))
  S([...low,...[[10,-21.6],[10,-9.2],[24.1,-9.2],[24.1,9.2],[10,9.2],[10,30.2]].map(q=>P(...q))],RISE,26.2,{holes:[WELL]});S(half(11,-21.6),RISE,23.2)
  S(box(-10,9.2,10,30.2),26.2,26.6);S(box(-10,-22,10,-9.2),26.2,26.6);saddle(0,10,30.7,10,26.6,32.6)
  saddle(0,-21.6,-10,10,26.6,32.8)
  both(s=>{
    fine(()=>{for(const [a,b] of [[20.4,29.6]]){const f=flank(s,10,a,b);cornice(f,26.1,{h:.4,out:.35});loose(TRIM,PLAIN,()=>{for(let i=0;i<9;i++)arch(f,.5+i*1.02,26.6,26.75,.32,.14,.05,6)})}})
    // Aisles beside the front, chapels at the corners.
    for(const t of [1,-1]){
      const w=[],v=t>0?[11,20.6]:[-20.2,-11],f=flank(s,25,...v),mid=f.long/2
      for(const [d,y,a,h] of [[-1.55,7,.85,5.2],[0,6.6,1,7.7],[1.55,7,.85,5.2]])w.push(win(f,mid+d,y,a,h))
      if(t>0){const g=south(s>0?10:-25,s>0?25:-10,20.6),u=d=>s>0?d-10:25-d
        w.push(win(g,u(22.6),5.4,.95,3.6))
        cornice(g,16.2,{out:.3,u0:s>0?10:0,u1:s>0?15:5})}
      S(s<0?box(-25,v[0],-10,v[1]):box(10,v[0],25,v[1]),-4.6,17.1,{openings:w,out:.12})
      cornice(f,16.4,{h:.45,out:.34});loose(TRIM,PLAIN,()=>block(f,0,f.long,16.85,17.7,.1,-.35))
      loose('#8f8a80',PLAIN,()=>block(f,mid-2.7,mid+2.7,2.4,5.2,.03));loose(TRIM,PLAIN,()=>block(f,mid-2.9,mid+2.9,5.2,5.5,.16))
      for(const e of [.75,f.long-.75])buttress(f,e,1.5,[[1,.75],[13.4,.5]]);for(const e of [.6,f.long-.6])spout(f,e,16.6)
    }
    const g=south(s>0?10:-20,s>0?20:-10,25.2),mid=5+s*1.2
    S(s<0?box(-20,20,-10,25.2):box(10,20,20,25.2),-3,17,{openings:[win(g,mid,5.6,1.15,6.6),win(g,mid-2.3,5.2,.85,3.3),win(g,mid+2.3,5.2,.85,3.3)]})
    cornice(g,16.4,{h:.45,out:.34});cornice(flank(s,20,20,25.2),16.4,{h:.45,out:.34});loose(TRIM,PLAIN,()=>{block(g,0,g.long,16.85,17.7,.1,-.35);block(g,0,g.long,14.9,15.1,.12)})
  })
  function buttress(f,u,w,list){let y=-4.5;for(const [i,[top,o]] of list.entries()){const next=list[i+1]?.[1]??0;k.using({ink:STONE,kind:ASHLAR,loose:true},()=>block(f,u-w/2,u+w/2,y,top,o));loose(TRIM,PLAIN,()=>{const p=(a,o,y)=>spot(f,u+a*(w/2+.05),o,y);k.quad(p(-1,o+.08,top-.06),p(1,o+.08,top-.06),p(1,next,top+.75),p(-1,next,top+.75));for(const a of [-1,1]){const q=[p(a,o+.08,top-.06),p(a,next,top-.06),p(a,next,top+.75)];k.polygon(a>0?q:q.reverse())}});y=top}}

  // The transepts.
  both(s=>part(['Transept','Querhaus'],['The ends of the transept have gables of their own, with three windows under a great arch. On the west side a small bridge leads to a side door.','Die Enden des Querhauses haben eigene Giebel mit drei Fenstern unter einem großen Bogen. Auf der Westseite führt eine kleine Brücke zu einer Seitentür.'],()=>{
    const f=flank(s,25.3,-9.2,9.2),c=9.2,open=[]
    open.push(niche(f,c,15.4,6,8.6,.6,[[-1.75,15.7,1.05,5.4],[0,15.7,1.25,6.9],[1.75,15.7,1.05,5.4]],{rim:.55,out:.2}))
    const g=f.part(0,f.long,-.6);for(const d of [-2.6,-.88,.88,2.6])col(g.at(c+d,.2),.2,15.5,d*d>4?20.4:21,8)
    for(const d of [-4.3,4.3]){for(const e of [-.42,.42])open.push([f.at(c+d+e),18.4,'round',.56,1.9,.4,'dark']);for(const e of [-.84,0,.84])col(f.at(c+d+e,.04),.09,18.3,19.95,6);loose(TRIM,PLAIN,()=>{for(const e of [-.42,.42])arch(f,c+d+e,20,20.02,.28,.13,.09,6);block(f,c+d-1,c+d+1,18,18.3,.16)});cornice(f,21,{u0:c+d-1.15,u1:c+d+1.15,out:.34})}
    for(const d of [-1.7,0,1.7])open.push(win(f,c+d,9.2,.95,3.5));for(const d of [-4.6,-3.9,3.9,4.6])open.push(win(f,c+d,9.4,.42,3.1,{rim:.1}))
    loose(TRIM,PLAIN,()=>{ledge(f,3.8,14.6,14.4,.4,.18);ledge(f,3.8,14.6,8.2,.35,.2);arch(f,c,28.4,28.4,.72,.3,.12,16,0,360)})
    loose(PANE,GLASS,()=>k.polygon(outline('ring',1.44,1.44).map(([a,b])=>spot(f,c+a,.04,27.68+b))))
    if(s<0){open.push([f.at(c),1.9,'round',2,4.4,.7,'door']);loose(TRIM,PLAIN,()=>{arch(f,c,1.9,5.3,1,.34,.3,12);block(f,c-1.6,c-1.3,1.9,5.3,.5);block(f,c+1.3,c+1.6,1.9,5.3,.5);const p=(u,y)=>spot(f,u,.3,y);k.beam(p(c-1.8,6),p(c,8.1),.6,.24);k.beam(p(c,8.1),p(c+1.8,6),.6,.24)})}
    else open.push(win(f,c,3,1.3,4))
    for(const d of [-4.2,4.2])open.push(win(f,c+d,2.6,1,3.4))
    const ring=s<0?box(-25.3,-9.2,-24.1,9.2):box(24.1,-9.2,25.3,9.2);S(ring,-4.8,26.2,{openings:open});s<0?across(-25.3,-10,0,9.2,26.2,32.2):across(10,25.3,0,9.2,26.2,32.2)
    coping(f,3.6,28.3,c,32.5,{n:8});for(const d of [-1.05,1.05]){const [x,z]=f.at(c+d,-.25);loose(TRIM,PLAIN,()=>{k.box(frame(x,z,A.turn),.6,.62,31.4,33.3);k.cone(x,z,.42,.42,33.2,33.55,10)})}
    // Side walls with their gallery of small arches on the cornice.
    for(const t of [-1,1]){const h=t>0?south(s>0?10:-21.5,s>0?21.5:-10,9.2):north(s>0?10:-21.5,s>0?21.5:-10,-9.2);cornice(h,25.7,{out:.4});fine(()=>loose(TRIM,PLAIN,()=>{for(let i=0;i<11;i++)arch(h,.6+i*1.03,26.1,26.45,.34,.14,.12,6)}))
      // The square towers at both corners of the gable.
      const v0=t>0?7.1:-10.9,r=s<0?box(-25.8,v0,-21.6,v0+3.8):box(21.6,v0,25.8,v0+3.8),e=flank(s,25.8,v0,v0+3.8),b=t>0?south(s>0?21.6:-25.8,s>0?25.8:-21.6,v0+3.8):north(s>0?21.6:-25.8,s>0?25.8:-21.6,v0)
      S(r,-4.8,28.7,{openings:[...[e,b].flatMap(q=>[[q.at(q.long/2),25.6,'round',.5,1.7,.5,'dark'],[q.at(q.long/2),17.6,'round',1.5,5.6,.22,'stone'],[q.at(q.long/2),12,'slit',.16,1.3,.5],[q.at(q.long/2),7,'slit',.16,1.3,.5]])]})
      for(const q of [e,b]){loose(TRIM,PLAIN,()=>{ledge(q,0,q.long,24.1,.3,.16);ledge(q,0,q.long,14.4,.3,.14);arch(q,q.long/2,22.4,22.45,.75,.16,.07,8);arch(q,q.long/2,27.05,27.05,.25,.13,.06,6)});cornice(q,28.4,{h:.35,out:.3,every:.5,drop:.3});for(const d of [.35,q.long-.35])col(q.at(d,.02),.12,24.5,27.9,6)}
      k.using({ink:ROOF,kind:PLAIN},()=>k.roof(frame(...P(s*23.7,v0+1.9),A.turn),4.5,3.8,28.7,2,{over:.35,gable:{ink:STONE,kind:ASHLAR}}));coping(flank(s,25.95,v0,v0+3.8),-.3,28.75,1.9,30.9,{w:.2,h:.24,n:5})
    }
  }))
  // The bridge over the ditch to the side door.
  S(box(-31.5,-1.3,-25.2,1.3),-4.8,1.85,{openings:[[P(-28.4,1.3),-4.6,'round',3.6,4.9,2.4,'dark']]})
  loose(TRIM,PLAIN,()=>both(s=>block(s>0?south(-31.5,-25.8,1.3):north(-31.5,-25.8,-1.3),0,5.7,1.8,2.75,.05,-.22)))

  // The front to the south.
  const N=south(-10,10,31.25)
  part(['Front','Fassade'],['The front looks south over Paris. In the niche stands Christ with his heart, five metres high. The reliefs show the penitent Magdalene and the soldier with the lance.','Die Fassade blickt nach Süden über Paris. In der Nische steht Christus mit seinem Herzen, fünf Meter hoch. Die Reliefs zeigen die Büßerin Magdalena und den Soldaten mit der Lanze.'],()=>{
    const f=N,c=10,open=[],mid=south(-3.15,3.15,31.7)
    for(const d of [-5.25,5.25]){
      open.push(niche(f,c+d,14.6,2.3,9.9,.5,[[0,16.6,.95,4.3]],{rim:.62,out:.16}));const g=f.part(0,f.long,-.5)
      loose(TRIM,PLAIN,()=>{block(g,c+d-1.15,c+d+1.15,21.3,21.75,.25);arch(g,c+d,23.3,23.32,.86,.28,.2,10);block(f,c+d-1.78,c+d-1.15,23,23.35,.24);block(f,c+d+1.15,c+d+1.78,23,23.35,.24)})
      for(const e of [-1.42,1.42])col(f.at(c+d+e,.08),.16,15,23,8)
      // Two figures of the relief.
      const [x,z]=g.at(c+d+.18,.3),[a,b]=g.at(c+d-.5,.35);m.figure(x,21.75,z,1.9,{ink:TRIM,turn:A.bear(200)});m.figure(a,21.75,b,1.05,{ink:TRIM,turn:A.bear(120)})
    }
    for(const e of [-1,1])S(e<0?box(-10,30.2,-3.15,31.25):box(3.15,30.2,10,31.25),-3,26.6,{openings:open.slice(e<0?0:1,e<0?1:2)})
    const o=[niche(mid,3.15,14.9,3.3,10.2,.75,[[0,17.4,1.75,6.9]],{rim:.62,out:.14,line:.42})]
    S(box(-3.15,30.2,3.15,31.7),-3,27.2,{openings:o})
    for(const e of [-2.72,-2.12,2.12,2.72])col(mid.at(3.15+e,.3),.23,15,22.9,10)
    loose(TRIM,PLAIN,()=>{for(const e of [-2.42,2.42])block(mid,3.15+e-.72,3.15+e+.72,22.9,23.35,.62);for(const e of [-2.42,2.42])block(mid,3.15+e-.72,3.15+e+.72,14.4,15,.62)});for(const e of [-2.85,2.85])col(mid.at(3.15+e,.05),.15,23.35,25.7,7)
    for(const [u0,u1] of [[1.2,6.8],[13.2,18.8]]){cornice(f,26,{u0,u1,h:.35,out:.45});loose(TRIM,PLAIN,()=>block(f,u0,u1,26.9,27.1,.3))}
    loose('#cfcabb',PLAIN,()=>block(mid,-.1,6.4,25.75,26.4,.14));cornice(mid,26.5,{h:.6,out:.35});loose(TRIM,PLAIN,()=>block(mid,-.15,6.45,27.1,28.4,.12,-1.4))
    // The gable: its slopes end at the niche.
    both(s=>k.using({ink:STONE,kind:ASHLAR},()=>k.plate(f.frame(c,-.52),[[s*2.3,26.6],[s*7.6,26.6],[s*7.6,28.2],[s*2.3,31.6]],[],1.04)))
    loose(TRIM,PLAIN,()=>both(s=>{k.beam(spot(f,c+s*7.6,-.35,28.4),spot(f,c+s*2.3,-.35,31.8),1.5,.32);fine(()=>{for(let i=0;i<9;i++){const u=c+s*(7.3-i*.57),y=28.35+i*.365;block(f,u-.12,u+.12,y-.45,y-.02,.32,-.05,.1)}});arch(f,c+s*4.3,28.7,28.7,.36,.2,.12,10,0,360)}))
    const n=south(-2.4,2.4,31.75),[x,z]=P(0,31.05)
    S(box(-2.4,29.6,2.4,31.75),28.2,33.9,{openings:[[n.at(2.4),28.75,'round',2.6,4.75,1.25,'stone']]})
    loose(TRIM,PLAIN,()=>{arch(n,2.4,32.1,32.18,1.32,.42,.12,14);for(const u of [.32,4.48]){block(n,u-.24,u+.24,28.4,33.2,.12);block(n,u-.34,u+.34,33.1,33.6,.2)}ledge(n,0,4.8,33.7,.28,.2)})
    for(const e of [-1.2,1.2])col(n.at(2.4+e,-.25),.15,28.8,31.9,8)
    k.using({ink:ROOF,kind:PLAIN},()=>k.roof(frame(...P(0,30.68),A.turn+90),2.3,4.8,33.9,1.7,{over:.3,gable:{ink:STONE,kind:ASHLAR}}));coping(n,-.2,34,2.4,35.8,{w:.1,h:.3,n:7})
    k.using({ink:TRIM,kind:PLAIN},()=>k.box(frame(...P(0,31.35),A.turn),.7,.7,35.6,36.4));loose(TRIM,PLAIN,()=>{const q=P(0,31.35),d=P(.6,0);k.beam([q[0],36.3,q[1]],[q[0],38,q[1]],.28);k.beam([q[0]-d[0],37.4,q[1]-d[1]],[q[0]+d[0],37.4,q[1]+d[1]],.26)})
    christ(x,28.8,z,4.3,A.bear(180))
    // Two slender turrets.
    both(s=>{
      const u=s*8.85,q=box(u-1.35,30,u+1.35,32),[a,b]=P(u,30.9),e=arc(a,b,1.62,A.bear(22.5),A.bear(22.5)+360,8),g=south(u-1.35,u+1.35,32);S(q,-3,24.4,{openings:[[g.at(1.35),18.6,'slit',.16,1.2,.5]]})
      for(const [v,h] of [[.5,.14],[2.2,.14]])col(g.at(v,.02),h,15,22.6,7);loose(TRIM,PLAIN,()=>{ledge(g,0,2.7,22.6,.35,.14);ledge(g,0,2.7,24.3,.25,.18)})
      S(e,24.3,30.2,{openings:[180,180-s*45,180+s*45,s*90].flatMap(w=>[[A.bear(w),24.9,'round',.3,1.3,.4,'dark'],[A.bear(w),28.3,'round',.3,1.3,.4,'dark']])})
      loose(TRIM,PLAIN,()=>{const l=k.lengthOf(e);k.band(e,0,l,-.1,.2,26.6,27.1);k.band(e,0,l,-.1,.1,27.6,27.8);k.band(e,0,l,-.1,.26,30,30.35)})
      shell([a,b],[[1.5,30.35],[1.48,30.9],[1.25,31.7],[.85,32.4],[.4,32.9]],{n:20,every:.5,lip:.06});flower(a,b,32.8,1.6)
    })
  })
  /** Christ in the niche, his hand on his heart. */
  function christ(x,y,z,h,turn){
    loose(TRIM,PLAIN,()=>{
      k.box(frame(x,z,turn),.9,1.1,y-.05,y+.25);const s=h/4.3,o={s,n:9}
      limb([x,y+.25,z],turn,[[0,0,0,.52],[0,.8,0,.46],[0,1.9,0,.42],[.02,2.5,0,.44],[0,3,0,.4],[0,3.3,0,.16],[.02,3.45,0,.15]],{...o,flat:1.15});limb([x,y+.25,z],turn,[[.04,3.35,0,.12],[.05,3.6,0,.24],[.04,3.9,0,.2],[.02,4.05,0,.08]],o)
      limb([x,y+.25,z],turn,[[0,3,-.46,.16],[.12,2.45,-.62,.15],[.42,2.6,-.14,.1]],{s});limb([x,y+.25,z],turn,[[0,3,.46,.16],[.2,2.45,.72,.14],[.6,2.5,.72,.1]],{s})
    })
  }

  // The porch with its three arches.
  part(['Porch','Vorhalle'],['Three arches lead into the porch. The riders of bronze beside them, Saint Louis and Joan of Arc, are by Hippolyte Lefebvre and came in 1927.','Drei Bögen führen in die Vorhalle. Die Reiter aus Bronze daneben, der heilige Ludwig und Jeanne d’Arc, sind von Hippolyte Lefebvre und kamen 1927.'],()=>{
    const f=south(-8.2,8.2,38.4),c=8.2,open=[]
    for(const d of [-5.15,0,5.15]){
      open.push([f.at(c+d),2.05,'round',3.7,8.25,4.6,'stone']);loose(TRIM,PLAIN,()=>{arch(f,c+d,8.45,8.45,1.88,.28,.12,16);arch(f,c+d,8.45,8.45,2.2,.26,.2,16)})
      const g=f.part(0,f.long,-4.6);loose('#6d4a2f',WOOD,()=>k.polygon(outline('rect',2.2,4.2).map(([a,b])=>spot(g,c+d+a,.08,2.1+b))));loose(TRIM,PLAIN,()=>{arch(g,c+d,2.1,6.7,1.2,.3,.16,12);block(g,c+d-1.2,c+d+1.2,6.3,6.6,.14)})
    }
    S(box(-9.6,31,9.6,38.4),-3,12.4,{openings:open})
    for(const d of [-7.35,-2.58,2.58,7.35]){loose(TRIM,PLAIN,()=>{block(f,c+d-.68,c+d+.68,2,3.1,.55);block(f,c+d-.72,c+d+.72,7.75,8.45,.5)});for(const e of [-.42,0,.42])col(f.at(c+d+e,.28),.19,3.1,7.75,8)}
    loose('#d8d3c5',PLAIN,()=>block(f,0,f.long,11.1,11.75,.06));cornice(f,12.2,{h:.4,out:.5,every:.55});loose(TRIM,PLAIN,()=>block(f,0,f.long,12.6,14.2,.24,-.4))
    both(s=>{const g=flank(s,9.6,31,38.4);cornice(g,12.2,{h:.4,out:.4});loose(TRIM,PLAIN,()=>block(g,0,g.long,12.6,14.2,.2,-.4));const q=box(s*9.3-1.25,35.9,s*9.3+1.25,39);S(q,1.5,14.3,{out:.75});loose(TRIM,PLAIN,()=>{const l=k.lengthOf(q);k.band(q,0,l,-.2,.3,14.3,14.75);k.band(q,0,l,-.2,.12,13.6,13.8)})
      years(1927,TODAY,()=>rider(P(s*9.3,37.4),14.75,A.bear(180),s>0))})
  })
  /** A rider of green bronze with a sword or a cross held up. */
  function rider([x,z],y,turn,sword){
    const L=(q,o)=>limb([x,y,z],turn,q,{s:1.05,...o})
    loose(GREEN,PLAIN,()=>{
      k.box(frame(x,z,turn),2.9,1.3,y-.02,y+.18)
      L([[-1.25,1.72,0,.3],[-1,1.8,0,.5],[-.3,1.72,0,.52],[.45,1.75,0,.55],[.85,1.9,0,.42],[1.02,2,0,.2]],{n:9,flat:.82});L([[.7,2,0,.42],[1.1,2.6,0,.3],[1.32,3.05,0,.22]],{n:8,flat:.6});L([[1.2,3.12,0,.2],[1.5,2.95,0,.2],[1.85,2.55,0,.13],[1.92,2.42,0,.09]],{n:7,flat:.75})
      for(const [a,b,c,d] of [[-1,-.27,-1.25,-1.05],[-.95,.27,-.8,-.75],[.65,-.25,.6,.7],[.7,.25,1.2,.95]])L([[a,1.6,b,.25],[(a+c)/2,.95,b,.13],[c,.55,b,.1],[d,.16,b,.13]],{n:6})
      L([[-1.3,1.95,0,.12],[-1.6,1.5,0,.17],[-1.6,.7,0,.08]],{n:6})
      L([[-.1,2.1,0,.3],[-.12,2.7,0,.27],[-.1,3.15,0,.32],[-.1,3.35,0,.13],[-.08,3.45,0,.18],[-.08,3.75,0,.17],[-.1,3.85,0,.06]],{n:8});both(s=>{L([[-.05,2.25,s*.3,.2],[.35,1.75,s*.56,.15],[.2,1.1,s*.58,.1],[.45,1,s*.58,.08]])})
      L([[-.1,3.2,.35,.12],[.1,3.55,.55,.1],[.15,4.05,.5,.08]]);L([[-.1,3.2,-.35,.12],[.1,2.75,-.5,.1],[.5,2.7,-.25,.08]]);L(sword?[[.15,4,.5,.05],[.5,5.3,.5,.03]]:[[.15,3.7,.5,.04],[.15,5,.5,.04]]);if(!sword)L([[.15,4.75,.28,.04],[.15,4.75,.72,.04]])
      L([[-.35,3.1,0,.3],[-.75,2.3,0,.42],[-1.1,1.95,0,.3]],{n:7,flat:.9})
    })
  }

  // The choir: apse, ambulatory and the ring of chapels.
  part(['Choir','Chor'],['Seven chapels stand around the choir. Saint Michael on the roof, made of bronze by François Sicard, came in 1908.','Sieben Kapellen stehen um den Chor. Der heilige Michael auf dem Dach, aus Bronze von François Sicard, kam 1908.'],()=>{
    S([...half(19.6,-20.4),...half(11,-20.4).reverse()],-4.8,19.4)
    // Roofs of stone slabs.
    k.using({ink:ROOF,kind:PLAIN},()=>{
      const ring=half(19.75,-20.4),inner=half(10.9,-21.6),up=[...D,0],peak=P(...D);k.solid([...ring,...half(11,-20.4).reverse()],19.3,19.75)
      for(let i=0;i<ring.length-1;i++){const t=i/(ring.length-1),n=inner.length-1,q=j=>{const e=j*n,a=Math.min(n-1,Math.floor(e)),r=e-a;return inner[a].map((v,l)=>v+(inner[a+1][l]-v)*r)},[a,b,c,d]=[ring[i],ring[i+1],q((i+1)/(ring.length-1)),q(t)];k.quad([b[0],19.75,b[1]],[a[0],19.75,a[1]],[d[0],21.1,d[1]],[c[0],21.1,c[1]]);k.quad([a[0],19.75,a[1]],[b[0],19.75,b[1]],[c[0],19.75,c[1]],[d[0],19.75,d[1]]);k.quad([c[0],21.1,c[1]],[d[0],21.1,d[1]],[d[0],19.75,d[1]],[c[0],19.75,c[1]]);if(!i)k.polygon([[d[0],21.1,d[1]],[a[0],19.75,a[1]],[d[0],19.75,d[1]]]);if(i===ring.length-2)k.polygon([[b[0],19.75,b[1]],[c[0],21.1,c[1]],[c[0],19.75,c[1]]])}
      const eaves=half(11.35,-21.6),n=eaves.length;k.solid(eaves,23.1,23.4);const e=[P(0,-21.6),peak]
      for(let i=1;i<n-2;i++)k.polygon([[eaves[i+1][0],23.4,eaves[i+1][1]],[eaves[i][0],23.4,eaves[i][1]],[peak[0],31.2,peak[1]]])
      k.quad([eaves[1][0],23.4,eaves[1][1]],[eaves[0][0],23.4,eaves[0][1]],[e[0][0],31.2,e[0][1]],[peak[0],31.2,peak[1]]);k.quad([eaves[n-1][0],23.4,eaves[n-1][1]],[eaves[n-2][0],23.4,eaves[n-2][1]],[peak[0],31.2,peak[1]],[e[0][0],31.2,e[0][1]])
      k.lid(eaves,23.4,[],true);k.polygon([[e[0][0],31.2,e[0][1]],[eaves[0][0],23.4,eaves[0][1]],[eaves[n-1][0],23.4,eaves[n-1][1]]])
    })
    // Every course of slabs lies a little over the one below it.
    fine(()=>loose(TRIM,PLAIN,()=>{const b=(p,q)=>k.beam(p,q,.16,.1);for(let i=1;i<9;i++){const t=i/9,e=arc(...P(...D),11.35*(1-t),A.bear(270),A.bear(270)+180,18),y=23.47+7.8*t;e.slice(1).forEach((q,j)=>b([e[j][0],y,e[j][1]],[q[0],y,q[1]]));for(const s of [-1,1]){const g=P(s*11.35*(1-t),-21.6),h=P(s*11.35*(1-t),-29.2);b([g[0],y,g[1]],[h[0],y,h[1]])}}for(let i=1;i<6;i++){const e=half(19.75-i*1.47,-20.8);e.slice(1).forEach((q,j)=>b([e[j][0],19.8+i*.225,e[j][1]],[q[0],19.8+i*.225,q[1]]))}}))
    around(D,11,22.7,{h:.4,out:.4,n:36,from:-90,to:90,sides:26});both(s=>cornice(flank(s,11,-29.2,-21.6),22.7,{out:.4}))
    // The gable behind it.
    const g=north(-10.3,10.3,-22.3);k.using({ink:STONE,kind:ASHLAR},()=>k.plate(g.frame(10.3,-.45),[[-10.3,26],[10.3,26],[10.3,26.4],[0,34.2],[-10.3,26.4]],[],.9));loose(TRIM,PLAIN,()=>both(s=>k.beam(spot(g,10.3+s*10.5,-.4,26.5),spot(g,10.3,-.4,34.4),1.2,.35)));{const [x,z]=g.at(10.3,-.45);flower(x,z,34.3,1.2)}
    years(1908,TODAY,()=>{const [x,z]=P(...D);loose(TRIM,PLAIN,()=>k.cone(x,z,.9,.45,30.8,32,10));michael(x,32,z,A.bear(0))})
    // The chapels.
    for(let i=-3;i<=3;i++){
      const a=i*26,c=[Math.sin(a/57.29578)*20.4,D[1]-Math.cos(a/57.29578)*20.4],[x,z]=P(...c),R=4.75,bays=i?[-40,0,40]:[-90,90],open=[]
      for(const b of bays){
        const f=touch(c,R,a+b,2.35);open.push(niche(f,1.175,5.3,2.05,6.1,.6,[[0,5.7,1.1,4.7]],{rim:.3,out:.12,line:.08}))
        loose(TRIM,PLAIN,()=>block(f,-.1,2.45,4.85,5.25,.3));loose('#c9c4b6',PLAIN,()=>block(f,.05,2.3,1.6,4.7,.03))
      }
      const flats=bays.map(b=>[A.bear(a+b),2.35]);S(drum(x,z,R,flats,30),-4.8,12.3,{openings:open})
      if(i)for(const b of [-60,-20,20,60]){const f=touch(c,R,a+b,1);loose(STONE,ASHLAR,()=>block(f,.02,.98,-4.6,5.1,.42));loose(TRIM,PLAIN,()=>block(f,0,1,9.35,9.85,.4));for(const e of [-.25,.25])col(f.at(.5+e,.2),.15,5.1,9.35,7)}
      S(arc(x,z,R+.5,0,360,30),-4.8,1.1);loose(TRIM,PLAIN,()=>k.cone(x,z,R+.5,R+.05,1.1,1.6,30,{under:false}))
      // The gallery of small columns below the cornice.
      const n=36,top=[],r=R;for(let j=0;j<n;j++){const b=j*360/n;if(Math.abs((b+540)%360-180)>100)continue;const f=touch(c,r,a+b,.8);top.push([f.at(.4),12.95,'round',.54,1.75,.32,'stone']);fine(()=>{col(touch(c,r,a+b+5,.6).at(.3,.03),.085,12.9,14.25,6);loose(TRIM,PLAIN,()=>arch(f,.4,14.43,14.43,.27,.13,.09,5))})}
      S(arc(x,z,r,A.bear(a+5),A.bear(a+5)+360,n),12.3,15.4,{openings:top});around(c,R,12.2,{h:.32,out:.24,n:0,sides:36})
      around(c,R,15.4,{h:.4,out:.5,n:44,ink:OLD,drop:.4,sides:36});around(c,R,15.8,{h:.55,out:.62,n:0,sides:36});shell([x,z],[[R+.5,16.35],[R-.4,16.8],[2.6,17.9],[.5,18.6]],{n:36,every:.5,ink:ROOF,kind:PLAIN,lip:.05})
      fine(()=>{for(let j=-2;j<=2;j++){const [p,q]=about(c,R+.35,a+j*36);loose(TRIM,PLAIN,()=>{k.cone(p,q,.24,.24,16.3,16.5,7);k.cone(p,q,.24,.02,16.5,16.85,7)})}})
      if(i<3&&i!==-1&&i!==0||i===-1||i===0){const b=a+13,f=touch(D,23.3,b,1.9);if(i<3){S([f.at(0),f.at(1.9),f.at(1.9,-4),f.at(0,-4)],-4.8,13.4);loose(TRIM,PLAIN,()=>{const p=(u,o,y)=>spot(f,u,o,y);k.quad(p(-.05,.08,13.3),p(1.95,.08,13.3),p(1.95,-1.2,15),p(-.05,-1.2,15))});loose(OLD,PLAIN,()=>{const [q,w]=f.at(.95,-.9);limb([q,15.6,w],f.turn+90,[[-.5,.1,0,.3],[0,.5,0,.36],[.3,1.1,0,.3],[.65,1.35,0,.24],[.95,1.25,0,.12]],{n:7})})}}
    }
    // The square stair towers beside the choir, then a bay with two windows.
    both(s=>{
      const r=s<0?box(-22.6,-29.2,-18,-24.6):box(18,-29.2,22.6,-24.6),f=flank(s,22.6,-29.2,-24.6),n=north(s>0?18:-22.6,s>0?22.6:-18,-29.2),o=south(s>0?18:-22.6,s>0?22.6:-18,-24.6)
      S(r,-4.8,23.3,{openings:[[f.at(2.3),20.4,'round',.6,1.5,.4,'pane'],...[2,5.4,8.8,12.2,15.6].map(y=>[f.at(2.3),y,'slit',.2,1.2,.5]),[n.at(2.3),20.4,'round',.6,1.5,.4,'pane'],[o.at(2.3),20.4,'round',.6,1.5,.4,'pane']]})
      for(const q of [f,n,o])loose(TRIM,PLAIN,()=>{ledge(q,0,q.long,18.8,.35,.2);ledge(q,0,q.long,23.1,.4,.25);arch(q,2.3,20.4,21.6,.3,.14,.06,7)})
      const c=[s*20.3,-26.9],[x,z]=P(...c),sq=(e,y)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{const q=P(c[0]+a*e,c[1]+b*e);return [q[0],y,q[1]]}),L=[[2.45,23.5],[2.3,24.3],[1.85,25.1],[1.15,25.8],[.35,26.2]].map(([e,y])=>sq(e,y));k.using({ink:DOME,kind:PLAIN},()=>k.sweep(L));flower(x,z,26.1,1.1)
      const w=flank(s,21.6,-24.6,-20.2),q=w.long/2
      S(s<0?box(-21.6,-24.6,-10,-20.2):box(10,-24.6,21.6,-20.2),-4.8,17.6,{openings:[win(w,q,13.2,.95,2.8),win(w,q,3.6,1.15,3.9,{rim:.45})]})
      loose(OLD,PLAIN,()=>block(w,q-1.35,q+1.35,11.9,12.35,.3));cornice(w,17,{h:.4,out:.35});loose(TRIM,PLAIN,()=>block(w,0,w.long,17.4,18.3,.1,-.35));buttress(w,.5,1,[[14,.7]]);spout(w,w.long-.3,16.8,2)
    })
  })
  /** Saint Michael with wings and lance above the dragon. */
  function michael(x,y,z,turn){
    const L=(q,o)=>limb([x,y,z],turn,q,{s:.78,...o})
    loose(GREEN,PLAIN,()=>{
      L([[-.7,.15,0,.12],[-.2,.35,.3,.3],[.4,.3,-.2,.28],[.9,.6,-.1,.14]],{n:7});L([[0,.4,.12,.15],[.02,1.2,.14,.17],[0,1.8,.05,.24],[0,2.3,0,.3],[.03,2.9,0,.32],[.04,3.1,0,.12],[.06,3.35,0,.18],[.06,3.65,0,.07]],{n:8});L([[-.3,.7,-.15,.12],[.05,1.3,-.14,.16],[0,1.8,-.08,.2]])
      L([[0,2.85,.3,.12],[.2,3.3,.55,.1],[.35,3.8,.45,.08]]);L([[.6,4.6,.45,.04],[.2,2.9,.5,.04],[.3,.6,.2,.04]]);L([[0,2.85,-.3,.12],[.3,2.4,-.55,.1]])
      both(s=>{for(const [a,b] of [[1.5,4.5],[1.9,3.8],[1.75,3],[1.3,2.3]])L([[-.15,2.75,s*.15,.1],[-.35,(2.8+b)/2+.25,s*a*.6,.2],[-.5,b,s*a,.05]],{flat:.35})})
    })
  }

  // The bell tower on the north side, built from 1905.
  years(1912,TODAY,()=>part(['Bell tower','Glockenturm'],['The tower was finished in 1912. In it hangs the Savoyarde, cast at Annecy-le-Vieux in 1895. It weighs more than 19 tonnes.','Der Turm wurde 1912 vollendet. In ihm hängt die Savoyarde, 1895 in Annecy-le-Vieux gegossen. Sie wiegt mehr als 19 Tonnen.'],()=>{
    const V=-54.4,q=e=>box(-e,V-e,e,V+e),sides=e=>[north(-e,e,V-e),flank(1,e,V-e,V+e),flank(-1,e,V-e,V+e),south(-e,e,V+e)],[x,z]=P(0,V)
    S(q(7.3),-4.9,8.6,{out:.55});for(const f of sides(7.3).slice(0,3)){loose('#c4beaf',PLAIN,()=>block(f,-.1,f.long+.1,8.2,9.2,.16));loose(TRIM,PLAIN,()=>{block(f,-.2,f.long+.2,9.2,9.5,.28);block(f,-.05,f.long+.05,8,8.2,.24)})
      fine(()=>loose(OLD,PLAIN,()=>{for(let i=0;i<5;i++)arch(f,7.3+(i-2)*1.25,6.6,6.6,.3,.14,.4,8,0,360);block(f,7.3-3.4,7.3+3.4,5.95,6.05,.34);block(f,7.3-3.4,7.3+3.4,7.15,7.3,.34)}))}
    const open=sides(6.95).slice(0,3).flatMap(f=>{
      const c=6.95,o=[niche(f,c,9.4,6.6,8.3,1,[[-1.95,10,.95,4.4],[0,10,1.15,6.3],[1.95,10,.95,4.4]],{rim:.6,out:.16})]
      o.push(...arcade(f,2.4,11.5,18.55,20.1,11));cornice(f,20.9,{h:.5,out:.65,every:.6,ink:OLD,drop:.5});loose(TRIM,PLAIN,()=>{block(f,-.65,f.long+.65,21.4,21.7,.7);ledge(f,0,f.long,18.2,.25,.14)});return o
    })
    S(q(6.95),8.6,21.2,{openings:open})
    k.using({ink:STONE,kind:ASHLAR},()=>{for(let i=0;i<6;i++)k.solid(q(7.35-i*.19),21.6+i*.42,22.03+i*.42)})
    const slits=sides(5.75).flatMap((f,i)=>{
      const c=5.75,o=[];
      for(const d of [-1.45,0,1.45]){o.push([f.at(c+d),i===0?31.5:28,'round',1,i===0?18:21.5,.7,'dark']);loose(TRIM,PLAIN,()=>{arch(f,c+d,48.8,48.95,.5,.24,.1,8);for(let y=i===0?35:31.5,j=0;y<48;y+=3.6,j++)for(const [a,b,h] of [[-.5,.5,.12],...small?[]:[[-.5,.5,.9]]])block(f,c+d+a,c+d+b,y+h-.1,y+h,.0,-.35)});fine(()=>loose(TRIM,PLAIN,()=>{for(let y=i===0?35:31.5;y<48;y+=3.6)for(let j=0;j<4;j++)block(f,c+d-.42+j*.26,c+d-.36+j*.26,y,y+.8,-.05,-.18)}))}
      for(const d of [-2.2,-.72,.72,2.2])loose(TRIM,PLAIN,()=>{const [a,b]=f.at(c+d,.32);if(i)k.beam([...f.at(c+d,.36)].toSpliced(1,0,27.4),[...f.at(c+d,.12)].toSpliced(1,0,48.4),.36);else k.beam([...f.at(c+d,.3)].toSpliced(1,0,31),[...f.at(c+d,.12)].toSpliced(1,0,48.4),.36);block(f,c+d-.32,c+d+.32,48.3,48.8,.36)})
      if(i===0){o.push([f.at(c),25,'round',1.9,3.2,.6,'dark']);loose(TRIM,PLAIN,()=>arch(f,c,25,27.25,.95,.3,.3,10))}
      o.push([f.at(c),51.7,'round',4.3,5.4,1.1,'dark']);loose(TRIM,PLAIN,()=>{arch(f,c,54.85,54.95,2.15,.5,.24,16);ledge(f,3,8.5,50.3,.3,.18);block(f,3.4,8.1,51.45,51.75,.2)})
      // Broad piers at the corners.
      for(const [a,b] of [[-.05,2.7],[8.8,11.55]]){loose(STONE,ASHLAR,()=>block(f,a,b,24.1,53.8,.42,-.1,.95));loose(TRIM,PLAIN,()=>{block(f,a-.1,b+.1,53.8,54.2,.56);block(f,a+.2,b-.2,54.2,54.7,.35)})}
      fine(()=>{for(const d of [1.1,10.4]){const [a,b]=f.at(d,.28);m.figure(a,54.8,b,3.2,{ink:TRIM,turn:f.turn+90})}})
      cornice(f,59.7,{h:.6,out:.75,every:.62,drop:.6});loose('#d3cebf',PLAIN,()=>block(f,0,f.long,58.5,59,.1));loose(TRIM,PLAIN,()=>block(f,-.75,f.long+.75,60.3,60.6,.82));return o
    })
    S(q(5.75),23.9,60.2,{openings:slits,out:.5});S(q(5.9),60.2,61.4)
    const rose=[];for(let i=0;i<24;i++){const f=touch([0,V],5.45,i*15,1.3);rose.push([f.at(.65),62.3,'round',.78,2.1,.6,'dark']);loose(TRIM,PLAIN,()=>arch(f,.65,64,64.01,.39,.2,.1,7));fine(()=>col(touch([0,V],5.45,i*15+7.5,1).at(.5,.02),.13,62.2,63.95,7))}
    S(arc(x,z,5.5,A.bear(7.5),A.bear(7.5)+360,24),61.3,65,{openings:rose});around([0,V],5.45,61.7,{h:.35,out:.3,n:0});around([0,V],5.45,64.9,{h:.5,out:.45,n:60,drop:.3})
    both(s=>both(t=>{const [a,b]=P(s*5.6,V+t*5.6);loose(TRIM,PLAIN,()=>{const e=A.bear(s>0?(t>0?135:45):t>0?225:315),q=[a,61.3,b];limb(q,e,[[-.9,.2,0,.2],[-.3,.5,0,.42],[.25,1,0,.45],[.5,1.5,0,.26],[.62,1.75,0,.24],[.95,1.65,0,.07]],{n:7});for(const j of [-1,1])limb(q,e,[[.25,1.25,j*.3,.3],[-.2,.95,j*.75,.4],[-.8,.35,j*.8,.12]],{n:6,flat:.4})})}))
    shell([x,z],[[5.6,65.4],[5.38,66.6],[5,68],[4.52,69.5],[3.95,71],[3.35,72.6],[2.8,74],[2.4,75.4],[2.1,77],[1.96,78]],{n:44,every:.8,kind:SLATE})
    top([x,z],.82,77.6,87.2)
  }))
  scaffold(k,m,{years,col,limb})
}

/** The scaffolds of the years when the domes and the bell tower rose. */
function scaffold(k,m,{years}){
  const beam=(a,b,w=.34)=>k.beam(a,b,w),wood='#8a6c4a',cage=(pts,levels,{lean=1}={})=>m.loose(wood,WOOD,()=>{
    const n=pts.length,p=(i,y)=>{const t=(y-levels[0])/(levels.at(-1)-levels[0]),[cx,cz]=pts.reduce((s,q)=>[s[0]+q[0]/n,s[1]+q[1]/n],[0,0]),q=pts[(i+n)%n],e=1+(lean-1)*t;return [cx+(q[0]-cx)*e,y,cz+(q[1]-cz)*e]}
    for(let i=0;i<n;i++){beam(p(i,levels[0]),p(i,levels.at(-1)),.42);for(let j=0;j<levels.length;j++){beam(p(i,levels[j]),p(i+1,levels[j]),.3);if(j)beam(p(i+(j%2),levels[j-1]),p(i+1-(j%2),levels[j]),.22)}}
  })
  // 1889: a crown of timber over the crossing, where the dome is to stand, and the hoist on the east side.
  years(-1e4,1895,()=>{
    const c=P(0,0),ring=r=>arcOf(...c,r,A.bear(15),A.bear(15)+360,12);cage(ring(13.4),[27,31.5,36,40.5,44],{lean:1.05});cage(ring(10.4),[33.4,36,40.5,44],{lean:1.05})
    m.loose(wood,WOOD,()=>{const a=ring(14.1),b=ring(10.9);a.forEach((q,i)=>beam([q[0],44,q[1]],[b[i][0],44,b[i][1]],.3));k.beam([a[0][0],44.6,a[0][1]],[a[6][0],44.6,a[6][1]],.6);k.beam([a[3][0],44.4,a[3][1]],[a[9][0],44.4,a[9][1]],.5)})
    m.loose('#b89a70',WOOD,()=>k.band(ring(12.5),0,k.lengthOf(ring(12.5)),-1.4,1.4,43.9,44.05))
    k.using({ink:STONE,kind:ASHLAR},()=>k.cone(...c,10.2,10,33.5,35.6,48))
  })
  years(-1e4,1911,()=>{cage(box(27.5,-9,33.5,-3),[-3,3,9,15,21,27,33,37]);m.loose('#b89a70',WOOD,()=>k.solid(box(20,-7.4,34,-4.6),33,33.2))})
  // Around 1900 only the foot of the bell tower stood, in a scaffold of its own.
  years(-1e4,1911,()=>{const q=e=>box(-e,-54.4-e,e,-54.4+e);k.using({ink:STONE,kind:ASHLAR},()=>k.solid(q(7.3),-4.9,3.2,{out:.55}))})
  years(1896,1911,()=>cage([[-9,-63.4],[9,-63.4],[9,-49.8],[-9,-49.8]].map(q=>P(...q)),[-4,1.5,7,12.5]))
}

/** The rooms, seen where the church is cut open: nave, crossing with the dome, choir with the mosaic. */
function rooms(k){
  const W='#ddd6c5',G='#c49a3c',B='#2c4f8f',H=7.5,Y=2.3,S=RISE-7.85,p=(u,v,y)=>{const [x,z]=P(u,v);return [x,y,z]},n=10,since=[1896,1e4],site=[-1e4,1895]
  // The directions of the four arms, from [along, across] to [u, v], and the points of a vault of the radius r.
  const turn=[(s,c)=>[c,s],(s,c)=>[s,-c],(s,c)=>[-c,-s],(s,c)=>[-s,c]],bow=(i,r=H)=>{const a=i/n*Math.PI;return [r*Math.cos(a),S+r*Math.sin(a)]}
  const round=(r0,y0,r1,y1,c,from=0,to=360,m=40)=>{for(let i=0;i<m;i++){const g=j=>(from+(to-from)*j/m),q=(r,y,j)=>{const [x,z]=about(c,r,g(j));return [x,y,z]};k.quad(q(r0,y0,i),q(r0,y0,i+1),q(r1,y1,i+1),q(r1,y1,i))}}
  const apse=r=>{for(let i=0;i<5;i++){const a=i/10*Math.PI,b=(i+1)/10*Math.PI;round(r*Math.cos(a),S+r*Math.sin(a),Math.max(.01,r*Math.cos(b)),S+r*Math.sin(b),D,-90,90,24)}}
  // Nave, transept, crossing and choir, open towards the dome. e: how far they lie before the wall.
  const halls=(e,use)=>{
    const h=H-e,y0=Y+e,wall=(ink,kind,draw)=>k.using({...use,ink,kind},draw)
    // An arm of the cross from the distance a to b.
    const arm=(a,b,dir,end)=>{
      const q=(s,[c,y])=>p(...dir(s,c),y),flip=dir(1,0)[0]*dir(0,1)[1]-dir(1,0)[1]*dir(0,1)[0]>0,Q=(...c)=>k.quad(...flip?c:c.reverse()),ring=[[h,y0],...Array.from({length:n+1},(_,i)=>bow(i,h)),[-h,y0]]
      wall(W,ASHLAR,()=>{for(let i=0;i<ring.length-1;i++)Q(q(a,ring[i]),q(a,ring[i+1]),q(b,ring[i+1]),q(b,ring[i]));if(end){const c=q(b,[0,S]);for(let i=0;i<ring.length;i++){const e=[c,q(b,ring[i]),q(b,ring[(i+1)%ring.length])];k.polygon(flip?e:e.reverse())}}})
      wall('#b7a994',PAVING,()=>Q(q(b,[h,y0]),q(b,[-h,y0]),q(a,[-h,y0]),q(a,[h,y0])))
    }
    arm(h,29.6-e,turn[0],true);arm(h,21.5-e,turn[1],true);arm(h,21.5-e,turn[3],true);arm(h,-D[1],turn[2],false)
    wall('#b7a994',PAVING,()=>{k.quad(p(-h,h,y0),p(h,h,y0),p(h,-h,y0),p(-h,-h,y0));k.lid(Array.from({length:25},(_,i)=>about(D,h,-90+i*7.5)),y0)})
    // Four spandrels carry the round of the dome. Behind the altar the apse.
    wall(W,ASHLAR,()=>{for(const d of turn)for(let i=0;i<n;i++){const o=j=>{const [c,y]=bow(j,h);return p(...d(h,c),y)},r=j=>{const a=(45-90*j/n)/57.29578;return p(...d(h*Math.cos(a),h*Math.sin(a)),RISE)};k.quad(o(i+1),r(i+1),r(i),o(i))};round(h,y0,h,S,D,-90,90,24);apse(h)})
  }
  const dome=e=>{for(let i=0;i<8;i++){const a=i/16*Math.PI,b=(i+1)/16*Math.PI,r=H-e;round(r*Math.cos(a),51.5+(5.5-e)*Math.sin(a),Math.max(.02,r*Math.cos(b)),51.5+(5.5-e)*Math.sin(b),[0,0])}}
  // Once as the inner side of the masonry, so that it is hollow there, and close before it as rooms, which a cut shows in their own light.
  halls(0,{});k.using({ink:W,kind:PAVING,span:site},()=>{k.lid(WELL,RISE,[],true);k.lid(WELL,RISE)});k.using({ink:W,kind:ASHLAR,span:since},()=>dome(0))
  const e=.04,open=arcOf(0,0,H-e,A.bear(0),A.bear(0)+360,40);halls(e,{part:'room',span:site});halls(e,{part:'room',span:since})
  k.using({part:'room',ink:W,kind:PAVING,span:site},()=>k.lid(open,RISE,[],true));k.using({part:'room',ink:W,kind:ASHLAR,span:since},()=>{round(H-e,RISE,H-e,51.5,[0,0]);dome(e)})
  // The space between the inner and the outer dome, and the rooms of the bell tower with the Savoyarde.
  k.using({part:'room',ink:'#b9b2a2',kind:ASHLAR,span:since},()=>{const l=[[8.3,57.95],[8,59.5],[7.3,61.4],[6.2,63.3],[4.7,65.3],[2.9,67.4],[1.6,69],[1.5,71.4]];l.slice(1).forEach((q,i)=>round(...l[i],...q,[0,0]));k.lid(arcOf(0,0,8.3,A.bear(0),A.bear(0)+360,40),57.95);k.lid(arcOf(0,0,1.5,A.bear(0),A.bear(0)+360,40),71.4,[],true)})
  const V=-54.4,cell=(e,y0,y1)=>k.using({ink:W,kind:ASHLAR,span:[1912,1e4]},()=>k.solid(A.box(-e,V-e,e,V+e),y0,y1,{inside:true}));cell(4,25,49.5);cell(4,50.6,59)
  k.using({part:'core',loose:true,ink:'#6f5a35',kind:IRON,span:[1912,1e4]},()=>{const [x,z]=P(0,V);k.cone(x,z,1.52,1.2,51.6,52.2,24);k.cone(x,z,1.2,.85,52.2,53.9,24);k.cone(x,z,.85,.5,53.9,54.5,24);k.cone(x,z,.16,.24,51,52,8);k.beam([...P(-3.9,V)].toSpliced(1,0,55),[...P(3.9,V)].toSpliced(1,0,55),.7,.9)})
  // The mosaic of 1922 in the half dome of the apse, and the arches below it.
  k.using({part:'core',loose:true,ink:B,kind:PLAIN,span:[1922,1e4]},()=>apse(H-.1))
  const inside=(r,a,h)=>{const e=h/57.29578,[x,z]=about(D,r*Math.cos(e),a);return [x,S+r*Math.sin(e),z]},core=(ink,kind,draw,span)=>k.using({part:'core',loose:true,ink,kind,...span?{span}:{}},draw)
  const patch=(ink,list,r=H-.12)=>k.using({ink,kind:PLAIN,part:'core',loose:true,span:[1922,1e4]},()=>{const q=list.map(([a,h])=>inside(r,a,h));k.polygon(q);k.polygon([...q].reverse())})
  for(let i=0;i<24;i++){const a=-90+i*7.5,b=a+7.5;patch(G,[[a,1],[b,1],[b,6],[a,6]]);patch('#7a2f2a',[[a,0],[b,0],[b,1],[a,1]])}
  for(let i=0;i<12;i++)for(const s of [-1,1]){const h=i*7+4;patch(G,[[s*88,h],[s*82,h],[s*82,h+7],[s*88,h+7]])}
  // Christ in white with open arms, Mary and Michael, the crowds of the Church and of France on both sides.
  patch('#f4efe2',[[-5,8],[5,8],[6,24],[8,38],[4,43],[-4,43],[-8,38],[-6,24]],H-.2);for(const s of [-1,1])patch('#f4efe2',[[s*3,37],[s*24,43],[s*26,46],[s*3,42.5]],H-.2)
  patch(G,Array.from({length:12},(_,i)=>[Math.cos(i/6*Math.PI)*7,48+Math.sin(i/6*Math.PI)*5]),H-.16);patch('#c99a72',Array.from({length:10},(_,i)=>[Math.cos(i/5*Math.PI)*3.4,48+Math.sin(i/5*Math.PI)*3.6]),H-.22);patch(G,Array.from({length:8},(_,i)=>[Math.cos(i/4*Math.PI)*2,34+Math.sin(i/4*Math.PI)*1.8]),H-.26)
  patch('#4b6ea8',[[-22,8],[-14,8],[-14,24],[-18,29],[-22,24]],H-.2);patch(G,[[14,8],[22,8],[22,25],[18,30],[14,25]],H-.2)
  const crowd=['#b8a184','#8a4b3a','#e6dcc4','#6c7f8f','#a9853f','#cfc3a8'];for(const s of [-1,1])for(let i=0;i<11;i++){const a=s*(27+i*5),h=14+k.roll()*6;patch(crowd[i%6],[[a-2.2,7],[a+2.2,7],[a+2,h],[a,h+3],[a-2,h]],H-.18)}
  for(let i=0;i<9;i++){const a=(i-4)*18,o=j=>{const t=j/8*Math.PI;return [a+Math.cos(t)*5.6,10.6+Math.sin(t)*.9]};core('#6f675a',PLAIN,()=>{const pts=[[a+5.6,2.4],...Array.from({length:9},(_,j)=>o(j)),[a-5.6,2.4]].map(([g,y])=>{const [x,z]=about(D,H-.08,g);return [x,y,z]});k.polygon(pts);k.polygon([...pts].reverse())});core(W,PLAIN,()=>{for(const d of [-8,8.01]){const [x,z]=about(D,H-.35,a+d);k.column(x,z,.24,Y,10.3,{n:8})}})}
  // Arches, galleries and ribs on the walls of the four arms, and the light of the windows.
  const facing=[[-H,28.6,-H,9.2],[H,9.2,H,28.6],[-H,-9.2,-H,-22],[H,-22,H,-9.2]],arched=(f,u,y,w,h,ink,kind=PLAIN,o=.09)=>core(ink,kind,()=>k.polygon(outline('round',w,h).map(([a,b])=>{const [x,z]=f.at(u+a,o);return [x,y+b,z]})))
  const wing=f=>{
    const bays=Math.max(1,Math.round(f.long/6.4)),e=f.long/bays,m=mason(k,{});k.using({part:'core'},()=>{for(let i=0;i<bays;i++){
      const c=(i+.5)*e;arched(f,c,Y,3.9,8.2,'#5d564b');for(let j=-2;j<=2;j++)arched(f,c+j*.95,11.7,.62,2,'#57513f')
      core('#efe9da',PLAIN,()=>{m.arch(f,c,Y,Y+6.25,1.95,.45,.22,10);m.block(f,c-e/2,c+e/2,11.1,11.45,.25);m.block(f,c-e/2,c+e/2,S-.25,S+.15,.32);for(let j=-2;j<=2;j++)m.arch(f,c+j*.95,13.38,13.4,.31,.13,.1,5)})
    }
    for(let i=0;i<=bays;i++)core('#efe9da',PLAIN,()=>m.block(f,i*e-.35,i*e+.35,Y,S,.42))})
  }
  for(const q of facing)wing(A.F(...q));for(const t of [-1,1])for(const q of [[8.6,t*H,21.1,t*H],[-21.1,t*H,-8.6,t*H]])wing(t<0?A.F(...q):A.F(q[2],q[1],q[0],q[3]))
  for(const g of [A.F(21.5,-H,21.5,H),A.F(-21.5,H,-21.5,-H)]){for(const [d,h] of [[-2.2,5],[0,6.6],[2.2,5]])arched(g,g.long/2+d,13.2,1.3,h,'#8fb0c9',GLASS);for(const d of [-1.9,0,1.9])arched(g,g.long/2+d,8.4,1,3.4,'#8fb0c9',GLASS)}
  core('#efe9da',PLAIN,()=>{const along=(dir,c)=>{for(let i=0;i<n;i++){const o=j=>{const [q,y]=bow(j),l=[q*.965,S+(y-S)*.965];return p(...dir(c,l[0]),l[1])};k.beam(o(i),o(i+1),.7,.45)}};for(const c of [9.4,15.6,22])along(turn[0],c);for(const d of [turn[1],turn[3]])for(const c of [9.4,16.4])along(d,c);for(const c of [9.4,15.6,22,28.6])along(turn[2],c)})
  const ringed=(r,y0,y1,ink)=>k.using({part:'core',loose:true,ink,kind:PLAIN,span:since},()=>{const q=arcOf(0,0,r,A.bear(0),A.bear(0)+360,48);k.band(q,0,k.lengthOf(q),-.35,.0,y0,y1)});for(const [a,b] of [[23,23.6],[27.6,28],[42.6,43.3],[50.6,51.4]])ringed(H-.02,a,b,'#efe9da')
  for(const [cnt,y,w,h,ink] of [[20,44.3,1.45,5,'#a9c6da'],[40,24.2,.7,2.9,'#57513f']])for(let i=0;i<cnt;i++){const a=(i+.5)*360/cnt,t=a/57.29578,c=P(Math.sin(t)*7.33,-Math.cos(t)*7.33),d=P(Math.cos(t),Math.sin(t));k.using({part:'core',loose:true,ink,kind:h>3?GLASS:PLAIN,span:since},()=>k.polygon(outline('round',w,h).map(([u,b])=>[c[0]+d[0]*u,y+b,c[1]+d[1]*u])))}
  // Altar, steps, benches and the piers of the crossing.
  core('#e9e4d6',PLAIN,()=>{const f=(u,v)=>frame(...P(u,v),A.turn);for(let i=0;i<4;i++)k.box(f(0,-20+i*-.35),14.4,14-i*.7,Y+i*.2,Y+(i+1)*.2);k.box(f(0,-27.5),6.4,1.4,Y+.8,Y+2.6);k.box(f(0,-28),2.2,1.2,Y+2.6,Y+4.6);k.box(f(0,-19),3,1.1,Y+.8,Y+1.8);for(const s of [-1,1])for(const t of [-1,1])k.box(f(s*6.9,t*6.9),1.2,1.2,Y,S)})
  core(G,PLAIN,()=>{k.box(frame(...P(0,-28),A.turn),1.2,.9,Y+4.6,Y+7);const [x,z]=P(0,-28);k.cone(x,z,.6,.02,Y+7,Y+8.6,8)})
  core('#7b5434',WOOD,()=>{for(let i=0;i<12;i++)for(const s of [-1,1]){const f=frame(...P(s*3.4,9+i*1.35),A.turn);k.box(f,4.8,.45,Y,Y+.48);k.box(frame(...P(s*3.4,9.25+i*1.35),A.turn),4.8,.08,Y+.4,Y+1)}})
}
// The ground: a ditch around choir and transepts, the terrace before the porch, the square, and the garden with its basin.
const DITCH=[[-30.6,26],[-30.6,-30],[-28.8,-40],[-23.5,-49],[-15,-57],[-10,-61.5],[10,-61.5],[15,-57],[22,-49],[26.6,-40],[28,-29]].map(q=>P(...q)),TERRACE=[[-20.5,31],...[0,1,2,3,4].map(i=>{const a=i/8*Math.PI;return [-14.5-6*Math.cos(a),38.5+6*Math.sin(a)]}),...[4,3,2,1,0].map(i=>{const a=i/8*Math.PI;return [14.5+6*Math.cos(a),38.5+6*Math.sin(a)]}),[20.5,31]].map(q=>P(...q))
const SQUARE=[[-30,33],[36,33],[36,58],[20,63.2],[-28,63.2],[-36,56]].map(q=>P(...q)),lie=(x,z)=>.28-.0085*x-.012*(z-46),GARDEN=[[26,-3],[46,-3],[46,32],[24,32],[24,22],[28,18]].map(q=>P(...q))
const LANDING=[[-2,104.5],[31,104.5],[31,111],[21,113.6],[10,114.6],[-2,113]],BASIN=[[-3.5,113],[10,114.6],[21,113.6],[32,111],[33,132],[-8,132],[-9,113]]
const LEVEL=[[[...DITCH,P(20,-29),P(20,26)],-4.5],[TERRACE,1.2],[GARDEN,.2],[[P(20,-19),P(30,-19),P(30,30),P(20,30)],.1],[SQUARE,lie],[LANDING,-13],[BASIN,-21.4]]
/** What lies around the church, drawn by hand: terrace, steps, ditch, square, garden stairs and the painted fronts of the town. */
function around(k,ground,data){
  const m=mason(k,{stone:'#d3cdbd',trim:'#e2ddcf'}),{loose,block}=m,walk='#b9b4a8'
  // Fronts of the houses, painted by the shader: u counts bays, v floors.
  for(const b of data){
    const [x,z]=b.foot[0]?.[0]||[0,0];if(b.skip||!b.foot.length)continue
    k.using({ink:['#ddd3bf','#d6cab3','#e3dccb','#cfc4b0'][Math.floor(k.roll()*4)],kind:FACADE,loose:true},()=>{for(const [kind,[r]] of b.faces){
      if(kind!==1&&kind!==3||r.length<3)continue
      const far=r.reduce((a,q)=>Math.hypot(q[0]-r[0][0],q[2]-r[0][2])>Math.hypot(a[0]-r[0][0],a[2]-r[0][2])?q:a,r[0]),l=Math.hypot(far[0]-r[0][0],far[2]-r[0][2]);if(l<2)continue
      const d=[(far[0]-r[0][0])/l,(far[2]-r[0][2])/l],us=r.map(q=>(q[0]-r[0][0])*d[0]+(q[2]-r[0][2])*d[1]),lo=Math.min(...us),wide=Math.max(...us)-lo,foot=Math.min(ground(r[0][0],r[0][2]),ground(far[0],far[2])),bays=Math.max(1,Math.round(wide/2.8))
      let n=[0,0];r.forEach((a,i)=>{const c=r[(i+1)%r.length];n=[n[0]+(a[1]-c[1])*(a[2]+c[2]),n[1]+(a[0]-c[0])*(a[1]+c[1])]});const e=Math.hypot(...n)||1,q=r.map(p=>[p[0]+n[0]/e*.05,p[1],p[2]+n[1]/e*.05]),t=r.map((p,i)=>[(us[i]-lo)/wide*bays,(p[1]-foot-.6)/3.25])
      for(let i=1;i<r.length-1;i++)k.tri(q[0],q[i],q[i+1],[t[0],t[i],t[i+1]])
    }})
  }
  const S=(ring,y0,y1,o)=>k.using({ink:'#d9d3c4',kind:ASHLAR,loose:true},()=>k.solid(ring,y0,y1,{top:['#cbc5b6',PAVING],...o}))
  S(TERRACE,-1.5,1.85);S(box(-11,36,11,40.6),1.5,2.05)
  // Rounded steps down to the square.
  for(let i=0;i<9;i++){const w=i*.42,y=1.68-i*.185;S([[-11.5-w*.3,43],[-11.5-w*.3,44.6+w*.6],[-9-w*.2,45+w],[9+w*.2,45+w],[11.5+w*.3,44.6+w*.6],[11.5+w*.3,43]].map(q=>P(...q)),-.8,y)}
  k.using({ink:'#a5a29a',kind:PAVING,loose:true},()=>k.lid(SQUARE,(x,z)=>lie(x,z)+.09))
  // The ditch with its wall, a pavement and a railing.
  const top=[1.5,2,2,1.7,1.3,.9,.4,-.1,-.3,-.35];DITCH.slice(0,-1).forEach((p,i)=>{
    const f=face(DITCH[i+1],p),y=ground(...f.at(f.long/2,6)),h=Math.abs(y-top[i])<2?y+.1:top[i];loose(walk,PAVING,()=>block(f,-.7,f.long+.7,-4.6,h,2.6,0));loose('#d5cfc0',ASHLAR,()=>block(f,-.1,f.long+.1,-4.6,h+.45,.45,-.02))
    loose('#2b2f30',IRON,()=>{const n=Math.round(f.long/.55);block(f,0,f.long,h+1.35,h+1.42,.24,.18);block(f,0,f.long,h+.6,h+.66,.24,.18);for(let j=0;j<n;j++)block(f,(j+.45)*f.long/n,(j+.55)*f.long/n,h+.4,h+1.6,.23,.19)})
  })
  k.using({ink:'#b3ad9f',kind:PAVING,loose:true},()=>k.lid(LEVEL[0][0],-4.38))
  // The arched passage from the choir to the priests' house.
  const b=box(22.6,-26,36,-21.6),n=F(36,-26,22.6,-26),w=F(22.6,-21.6,36,-21.6);S(b,-5,8.3,{openings:[n,w].flatMap(f=>[[f.at(f===n?9.6:3.8),-4.4,'round',4.6,6.2,2,'dark'],...Array.from({length:9},(_,i)=>[f.at(1+i*1.42),4.1,'round',.8,2.3,.3,'pane'])]),top:['#8b8f92',SLATE]})
  for(const f of [n,w])loose('#e2ddcf',PLAIN,()=>{block(f,0,f.long,3.3,3.6,.2);block(f,0,f.long,7.4,7.9,.3);block(f,0,f.long,7.9,8.8,.1,-.3)})
  // The reservoir of 1889 on the west side, with blind arches of rough stone, and the old church of Saint-Pierre behind it.
  const wall=(ring,top,faces)=>{
    const f=ring.map((q,i)=>face(ring[(i+1)%ring.length],q)).filter((_,i)=>faces.includes(i)),open=[],n=f=>Math.max(1,Math.round(f.long/5.2));for(const g of f)for(let i=0;i<n(g);i++){const w=Math.min(3.4,g.long/n(g)*.68);open.push([g.at((i+.5)*g.long/n(g)),1.6,'round',w,top-4,.5,'stone']);loose('#e2ddcf',PLAIN,()=>m.arch(g,(i+.5)*g.long/n(g),1.6+top-4-w/2,1.6+top-4-w/2,w/2,.45,.1,8))}
    S(ring,-3,top,{openings:open,top:['#a19d94',PAVING]});for(const g of f){loose('#e2ddcf',PLAIN,()=>{block(g,0,g.long,top-.9,top-.55,.3)});m.balustrade(g,0,g.long,top,{h:1.05,out:-.3,every:5.2,step:.6})}
  }
  wall([[-70,31.5],[-35.5,32.5],[-33.5,58],[-38,61.5],[-45,65.5],[-53,66.5],[-60,65],[-66,61.5],[-70,58]],13.2,[1,2,3,4,5,6]);wall([[-106,31],[-70.1,31.5],[-70.1,59.5],[-106,48]],9.7,[2,3])
  for(const [x,z,y] of [[-36.8,34.3,13.2],[-35.4,57,13.2],[-68.6,59.4,13.2],[-69.5,33.5,13.2],[-104.6,33,9.7],[-104.4,46.8,9.7]]){const q=frame(x,z,90);k.using({ink:'#d9d3c4',kind:ASHLAR,loose:true},()=>k.box(q,4,4,-3,y+3.4));loose('#e2ddcf',PLAIN,()=>{k.box(q,4.5,4.5,y+3.2,y+3.6);k.cone(x,z,3.1,.2,y+3.6,y+6.4,4)})}
  const old={ink:'#cfc5b0',kind:ASHLAR,loose:true},tile={ink:'#8c6653',kind:TILES,loose:true},N=frame(-82,-3.7,94.2),C=frame(-51,-1.6,94.2),K=(f,l,w,y,rise)=>{k.using(old,()=>k.box(f,l,w,1.5,y,{openings:[-1,1].flatMap(s=>Array.from({length:Math.floor(l/5)},(_,i)=>[at(f,-l/2+(i+.5)*l/Math.floor(l/5),s*w/2),y-4.6,'pointed',1.1,3.4,.4,'pane']))}));k.using(tile,()=>k.roof(f,l,w,y,rise,{gable:{ink:old.ink,kind:ASHLAR}}))}
  K(N,52,17,10.5,4.5);K(N,52,9,17.6,5.2);K(C,10.5,9.4,15,5.2);const [ex,ez]=at(C,5.2,0);k.using(old,()=>k.cone(ex,ez,4.7,4.7,1.5,13,16));k.using(tile,()=>k.cone(ex,ez,5,.1,13,18,16));K(frame(-60.5,-11.5,4),7,8,11,5)
  k.using(old,()=>k.box(frame(-52.4,-8.4,94),7,6.6,1.5,22,{openings:[[[-52.4,-11.7],18,'round',1,2.4,.5,'dark'],[[-48.9,-8.4],18,'round',1,2.4,.5,'dark'],[[-52.4,-5.1],18.4,'round',1,2.4,.5,'dark'],[[-55.9,-8.4],18,'round',1,2.4,.5,'dark']]}));k.using(tile,()=>k.roof(frame(-52.4,-8.4,94),7,6.6,22,6.5,{hip:3.4}))
  // The house of the priests with its steep roofs of slate.
  const house=(x0,z0,x1,z1,y,rise,every=3.4)=>{
    const ring=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]],faces=[face([x0,z1],[x1,z1]),face([x1,z1],[x1,z0]),face([x1,z0],[x0,z0]),face([x0,z0],[x0,z1])],along=z1-z0>x1-x0,l=along?z1-z0:x1-x0,w=along?x1-x0:z1-z0,open=[]
    for(const f of faces){const n=Math.floor(f.long/every);for(let v=y-3.3;v>ground(...f.at(f.long/2,1))+.6;v-=4)for(let i=0;i<n;i++)open.push([f.at((i+.5)*f.long/n),v,'segment',1.2,2.3,.35,'pane']);loose('#e2ddcf',PLAIN,()=>{block(f,-.2,f.long+.2,y-.35,y+.05,.35);block(f,0,f.long,y-4.2,y-3.95,.12)})}
    k.using({ink:'#d2ccbd',kind:ASHLAR,loose:true},()=>k.solid(ring,-13,y,{openings:open}));k.using({ink:'#6b7078',kind:SLATE,loose:true},()=>k.roof(frame((x0+x1)/2,(z0+z1)/2,along?0:90),l,w,y,rise,{over:.3,hip:w*.35}))
    if(rise>5)for(const f of [faces[along?3:0],faces[along?1:2]])for(let i=0;i<4;i++){const [x,z]=f.at((i+.5)*f.long/4,-.3);m.dormer(x,z,f.turn+90,y+.8,{w:1.5,h:1.7,deep:2.6,ink:'#d2ccbd',kind:PLASTER})}
    for(const t of [-.25,.2]){const [x,z]=along?[(x0+x1)/2+1,(z0+z1)/2+t*l]:[(x0+x1)/2+t*l,(z0+z1)/2+1];loose('#cfc9ba',ASHLAR,()=>{k.box(frame(x,z,along?90:0),1.8,.9,y+rise-2.5,y+rise+1.6);k.box(frame(x,z,along?90:0),2.1,1.2,y+rise+1.2,y+rise+1.45)})}
  }
  house(36.5,-44,50.5,-5,12.6,7.8);house(56.5,-63,71,-19,5.8,3.4);house(50,-34,57,-20,7.6,2.6)
  // The garden below: stairs, basin and lawns with their two long flights.
  const flight=(list,wide,rail=true)=>{for(let i=1;i<list.length;i++){const [x0,z0,y0]=list[i-1],[x1,z1,y1]=list[i],l=Math.hypot(x1-x0,z1-z0),u=[(z1-z0)/l,-(x1-x0)/l]
    k.using({ink:'#c9c4b8',kind:PLAIN,loose:true},()=>k.stairs([x0,z0,y0],[x1,z1,y1],wide,{tread:Math.max(.42,l/Math.max(3,Math.abs(y1-y0)/.32))}))
    if(rail)loose('#d9d3c4',PLAIN,()=>{for(const s of [-1,1]){const o=s*(wide/2+.3);k.beam([x0+u[0]*o,y0-.1,z0+u[1]*o],[x1+u[0]*o,y1-.1,z1+u[1]*o],.55,1.4)}})}}
  flight([[8.6,63.4,-.7],[8.9,71,-3.6],[8.9,73,-3.7],[9.6,81,-7.8]],16.6)
  flight([[10.6,92.6,-8.2],[10.9,97.5,-10.3],[10.9,99,-10.4],[11.2,104.6,-12.9]],17.4)
  const land=(x,z)=>ground(x,z)+.12
  for(const [a,b] of [[[6.7,132.8],[10.3,157.5]],[[10.6,164],[14.2,189]],[[26.4,130.8],[29.6,156]],[[30.4,162],[33.4,186]],[[-3.5,139],[4.5,132.4]],[[-11,150],[6.5,159.5]],[[-9,176],[7,162]],[[33,128.5],[48,137]],[[34,155],[43,149]]]){const list=[];for(let i=0;i<=4;i++){const t=i/4,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;list.push([x,z,land(x,z)])}flight(list[0][2]<list[4][2]?list.reverse():list,3.6,false)}
  // The terrace above the basin, with a balustrade and niches in its wall.
  const line=[[-9,111.8],[-3,113],[4,114.4],[12,114.7],[20,113.8],[27,112.2],[33,110.4]];S([[-2,103.5],[31,103.5],[33,106],...[...line].reverse(),[-9,107]],-21.8,-12.9)
  for(let i=1;i<line.length;i++){const f=face(line[i-1],line[i]);m.balustrade(f,0,f.long,-12.9,{h:1.05,out:-.25,every:7,step:.55});loose('#e2ddcf',PLAIN,()=>{block(f,0,f.long,-13.4,-12.9,.3);if(i>1&&i<6)m.arch(f,f.long/2,-20.6,-16.6,1.7,.5,.3,12)});if(i>1&&i<6)loose('#57564f',PLAIN,()=>k.polygon(outline('round',3.4,5.7).map(([a,y])=>{const [x,z]=f.at(f.long/2+a,.03);return [x,-20.6+y,z]})))}
  const pool=[[-3,114],[10,115.6],[21,114.6],[31,111.8],[32,117],[22,120.6],[10,122],[-2.5,120.4]];S(pool,-22,-20.75);k.using({ink:'#6d8a72',kind:WATER,loose:true},()=>k.lid(pool.map(([x,z])=>[14+(x-14)*.96,117+(z-117)*.86]),-20.7))
}

export const castle=surveyed({
  id:'sacrecoeur',name:['Sacré-Cœur','Sacré-Cœur'],place:['Paris, France','Paris, Frankreich'],spot:[2.343029,48.886672],zero:123.5,
  office:'fr',survey:['Paris, Montmartre','Paris, Montmartre'],
  clear:clearOf(BARE),park:60,
  soil:{uGrass:'#6f8a45',uDry:'#7f8e52',uSoil:'#8d867a',uRock:'#a19b8c',uTree:'#3f5a34',uPath:'#aeaaa1'},
  look:{loose:true,wall:['#ddd2bd',PLASTER],trim:'#ebe3d2',eaves:.2,finial:0,windows:null,parts:[]},
  level:LEVEL,
  more(k,ground,p,data){basilica(k);rooms(k);around(k,ground,data)},
  usual:2026,
  stages:[
    [1889,['Building site','Baustelle'],['The front and the lower walls stand. A crown of timber rises where the dome is to be.','Die Fassade und die unteren Mauern stehen. Wo die Kuppel hinkommt, ragt ein Kranz aus Holz auf.']],
    [1900,['With the dome','Mit der Kuppel'],['The domes are finished. The bell tower is still missing.','Die Kuppeln sind vollendet. Der Glockenturm fehlt noch.']],
    [1914,['Finished','Vollendet'],['The bell tower stands. The war put off the consecration to 1919.','Der Glockenturm steht. Der Krieg verschob die Weihe auf 1919.']],
    [2026,['Today','Heute'],['With the riders of bronze beside the porch and the mosaic in the choir.','Mit den Reitern aus Bronze neben der Vorhalle und dem Mosaik im Chor.']]],
  home:[[0,30,2],215,14,190],cover:[[0,32,0],205,10,165],mini:{view:[[0,30,-8],215,20,330],foot:-3},
  cuts:[[['Lengthwise','Längsschnitt'],[.9969,-.0792],0,[[0,26,-6],78,8,150]],[['Across the dome','Quer durch die Kuppel'],[.0792,.9969],0,[[0,30,0],176,8,150]]],
  table:[0,-12,75,215],
  about:['The outlines, heights, domes and the bell tower follow the laser survey and the aerial picture of the French mapping agency, and so do the ground, the trees and the houses around. The fronts are drawn by hand after photographs. The building site of 1889, its timber crown, hoist and scaffold follow photographs and prints of the time, their sizes are estimated. Estimated are also the carving and the statues, small windows of the side walls, the east side, the house of the priests, Saint-Pierre and the reservoir. The inside is simplified: arches, vaults and the mosaic are hinted at, and the crypt is left out. The houses and trees around are those of today in every year.','Umrisse, Höhen, Kuppeln und Glockenturm folgen der Laservermessung und dem Luftbild des französischen Kartenamts, ebenso Gelände, Bäume und Häuser ringsum. Die Fassaden sind von Hand nach Fotografien gezeichnet. Die Baustelle von 1889 mit Holzkranz, Aufzug und Gerüst folgt Fotografien und Drucken der Zeit, ihre Maße sind geschätzt. Geschätzt sind auch Bauschmuck und Statuen, kleine Fenster der Seitenwände, die Ostseite, das Haus der Priester, Saint-Pierre und der Wasserspeicher. Das Innere ist vereinfacht: Bögen, Gewölbe und Mosaik sind angedeutet, die Krypta fehlt. Häuser und Bäume ringsum sind in jedem Jahr die von heute.'],
  sights:[
    [['From the garden stairs','Von der Gartentreppe'],[0,26,20],183,-2,150],
    [['Front with Christ','Fassade mit Christus'],[0,21,30],186,7,64],
    [['Rider and porch','Reiter und Vorhalle'],[-4,12,34],212,9,38,2026],
    [['Great dome','Große Kuppel'],[0,56,0],200,8,75,2026],
    [['Small domes','Kleine Kuppeln'],[-14,38,14],225,12,48,2026],
    [['Transept','Querhaus'],[-24,17,0],272,24,62],
    [['Choir and chapels','Chor und Kapellen'],[0,16,-40],318,16,75],
    [['Bell tower','Glockenturm'],[0,46,-54],330,4,90,2026],
    [['Dome without its tower','Kuppel ohne Turm'],[0,36,-10],300,10,150,1900],
    [['From above','Von oben'],[0,20,-10],200,56,190]],
  story:[
    ['In December 1870, in the war lost to Prussia, Catholics vowed a church to the Sacred Heart. In July 1873 the National Assembly voted a law that gave it the top of Montmartre. Out of 78 designs the jury chose that of Paul Abadie, and on 16 June 1875 the first stone was laid.','Im Dezember 1870, im verlorenen Krieg gegen Preußen, gelobten Katholiken eine Kirche für das Heilige Herz. Im Juli 1873 gab ihr die Nationalversammlung per Gesetz die Kuppe des Montmartre. Unter 78 Entwürfen wählte die Jury den von Paul Abadie, und am 16. Juni 1875 wurde der Grundstein gelegt.'],
    ['The foundations took two years: 83 shafts, 33 m deep, carry the church. The white limestone comes from Souppes-sur-Loing. Rain washes it, and so it stays pale.','Die Fundamente dauerten zwei Jahre: 83 Schächte, 33 m tief, tragen die Kirche. Der weiße Kalkstein kommt aus Souppes-sur-Loing. Der Regen wäscht ihn, und so bleibt er hell.'],
    ['Services began in 1891, before there was a dome. The great dome was completed in 1899, the bell tower in 1912. The war delayed the consecration until 16 October 1919.','1891 begannen die Gottesdienste, noch ohne Kuppel. Die große Kuppel wurde 1899 vollendet, der Glockenturm 1912. Der Krieg verzögerte die Weihe bis zum 16. Oktober 1919.'],
    ['In 1922 the mosaic of 475 m² in the choir was finished. Bombs broke the windows on 21 April 1944. Critics saw the church as a monument against the Commune of 1871, and it still divides opinion. It has been a historic monument since 2022.','1922 wurde das Mosaik von 475 m² im Chor vollendet. Bomben zerstörten am 21. April 1944 die Fenster. Kritiker sahen in der Kirche ein Denkmal gegen die Kommune von 1871, und sie ist bis heute umstritten. Seit 2022 ist sie ein Denkmal.']],
  sources:[['Ville de Paris: Le Sacré-Cœur de Montmartre','https://www.paris.fr/pages/le-sacre-coeur-de-montmartre-qui-fete-ses-150-ans-n-a-pas-pris-une-ride-30567'],['French Moments: Sacré-Cœur','https://frenchmoments.eu/?p=18941']]
})
