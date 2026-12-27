import {pave,surveyed} from './survey.js'
import {face,facesOf,mason} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {area,ASHLAR,BRICK,CLOTH,frame,GLASS,IRON,LEAVES,PAVING,PLAIN,rect,SLATE} from './kit.js'

// Drawn by hand after photographs, on an outline from OpenStreetMap and heights measured by laser. 0 is the main court, the terrace
// lies at 5.5, the garden at 1 to 2. All fronts share their levels: string courses at 6.1 and 12.9, cornice at 17.5.
const STONE='#e6dbc0',TRIM='#ece3cd',WORN='#c9bfa6',ROOF='#76818c',LEAD='#98a2a8',BRICKS='#b99683',WHITE='#f1eee6',COBBLE='#c3b8a3',BOX='#66875a',HEDGE='#66844f',LIME='#6d8a55',BLUE='#5d8197',SAND='#dccfb1'
const TOP=17.5
const BARE=[[[-102,13],[-68,-15],[-52,-29],[-35,-43],[-1,-70],[28,-95],[46,-111],[53,-115],[45,-125],[47,-137],[55,-136],[61,-122],[70,-109],[45,-87],[55,-73],[71,-68],[60,-11],[33,64],[24,69],[7,114],[-9,109],[-30,108],[-45,90],[-52,76],[-60,71],[-74,57],[-85,41]]]
// The south-eastern wing of the court, its middle stands out a little.
const SE=face([18.5,45.8],[-30,85.3]),MID=[28,38.5]
/** The high body of the palace around its courts. */
const BODY=[[-35.2,-43.3],[-51.7,-29],[-51.1,-28.3],[-67,-14.4],[-67.8,-15.4],[-76.5,-8],[-75.7,-7.1],[-89.1,3.8],[-90,2.7],[-101.9,13],[-81.6,38.1],[-84.9,40.8],[-81.5,44.7],[-82.7,45.8],[-74,56.3],[-72.5,55],[-69.7,58.2],[-59.5,49.5],[-62,46.7],[-58.9,43.8],[-59.9,42.8],[-44.2,30],[-43.2,31.1],[-35,24.6],[-35.7,23.8],[-18.9,9.4],[-17.3,10.7],[-13.8,8.1],[-11.1,11.2],[-9.6,9.9],[14.8,39.5],[13.9,40.4],[18.5,45.8],SE.at(28),SE.at(28,.7),SE.at(38.5,.7),SE.at(38.5),[-30,85.3],[-33.4,81.5],[-43.4,89.8],[-40.6,93.1],[-42,94.3],[-32.9,105.6],[-31.5,104.4],[-28.9,107.4],[-21.9,101.4],[-7.7,106.7],[-8.4,108.1],[6.5,113.4],[10.2,103],[8.9,102.5],[21.1,67.5],[22.4,68.1],[25.1,60.5],[33.2,63.2],[37.5,51.6],[36.2,51.1],[54.1,.5],[55.4,1.2],[59.7,-11],[51.8,-13.9],[54.3,-21.6],[52.7,-22.5],[65.1,-58.5],[66.6,-58.3],[69.9,-67.7],[54.9,-73.7],[43.4,-88.1],[36.4,-93.8],[28.4,-85.6],[32.7,-82.5],[49.3,-62.9],[49.3,-59.8],[24.1,-39.2],[6.5,-60.4],[-2.3,-53.5],[16.1,-31.9],[-11.6,-8.9],[-12.9,-10.2],[-14.6,-8.8],[-16.2,-10.9],[-14.2,-12.6],[-27,-28.2],[-29.1,-26.5],[-31.5,-29.4],[-27,-33.2]]
const YARDS=[[[-67.4,2.6],[-59,-4.6],[-59.9,-5.8],[-37.8,-24.2],[-35.4,-21.3],[-37.4,-19.7],[-24.7,-3.9],[-22.5,-5.7],[-20.7,-3.5],[-43,14.9],[-44,13.6],[-52.2,20.5],[-51.4,21.4],[-67.7,34.2],[-83.9,14.3],[-68.5,1.3]],
  [[25.1,-21.4],[39.9,-3.7],[29.6,26.3],[24.3,19.9],[27.2,17.5],[18.4,6.4],[15.7,8.5],[14.2,6.7],[17.8,3.4],[9.1,-7.9]],[[38.6,-21.6],[30.4,-31.4],[41.1,-40.3],[47.4,-33.1],[44.7,-26]],[[.3,80.6],[-6.4,97.2],[-12.4,94.7],[-16,90.7],[-1.9,79]]]
/** Edge of the terrace from south to north. */
const EDGE=[[8,165],[23,121],[38,80],[44,79.4],[51,76.4],[56.4,71],[58.6,60]],EDGE2=[[79.4,9],[81.6,1.4],[83.2,-3.6],[82,-9.6],[78.4,-14.2],[75.6,-15],[82.6,-40],[90,-62],[96,-85],[101.4,-101.6],[96.6,-104.6],[107,-138],[113,-140],[113.4,-144.4],[119,-147],[119.4,-152.6],[116.4,-156],[116.6,-165],[121,-167.4],[121.4,-172]]
const SQUARE=[[-150,20],[-102,13],[-60,-20],[-52,-29],[-46,-26],[-84,41],[-70,59],[-62,46],[-10,10],[19,46],[-33,86],[-43,90],[-30,108],[-20,103],[-8,110],[-20,150],[-30,190],[-60,190],[-125,115],[-165,70]]
const YARD=[[-69.7,58.2],[-59.5,49.5],[-62,46.7],[-10,9],[19,46],[-33,86],[-43.4,89.8]]
const TERRACE=[[-8,109],[7,114],[33,64],[60,-11],[52,-15],[71,-68],[66,-72],[90,-128],[86,-155],[95,-168],[114,-170],[120,-168],[116,-156],[119,-148],[107,-138],[96,-105],[101,-102],[90,-62],[75,-15],[83,-4],[79,10],[79,22],[86,32],[112,43],[150,53],[161,44],[172,38],[176,46],[158,70],[150,95],[146,92],[143,78],[128,65],[100,51],[76,47],[66,50],[58,60],[56,71],[44,79],[38,80],[23,121],[8,165],[4,164],[18,122]]
const WEDGES=[[[81,21],[85,13],[110,28],[150,40],[157,44],[152,51],[112,42],[86,31]],[[67,58],[66,51],[76,48],[100,52],[128,66],[142,78],[141,84],[112,84],[86,77],[70,69]]]
/** Walks of the garden as rings, and its low side along the terrace wall. */
const way=(line,w)=>[...line.map((p,i)=>[p,i,1]),...line.map((p,i)=>[p,i,-1]).reverse()].map(([p,i,s])=>{const a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [p[0]-(b[1]-a[1])/l*w/2*s,p[1]+(b[0]-a[0])/l*w/2*s]})
const PATHS=[way([[84,8],[92,18],[106,24],[130,34],[160,42]],3),way([[36,112],[44,96],[54,85],[66,80],[85,85],[112,88],[142,88]],3.4),way([[58,86],[64,104],[74,128],[88,150]],3),way([[128,30],[118,10],[110,-10],[98,-22],[86,-30]],2.6)]
const FOOT=[[21,122],[35.6,79],[43,76],[49,73.4],[53.4,69],[55.6,60],[59,57],[70,58],[70,70],[56,88],[44,100],[34,124]],FOOT2=[[76.6,9],[78.6,1],[80,-3.6],[79,-8],[76,-11],[73,-13],[79.6,-40],[87,-62],[98,-62],[92,-20],[92,8],[86,14]]
const FLAT=[[-8,104],[1,108],[16,66],[26,60],[50,-10],[46,-17],[63,-68],[88,-62],[74.6,-15],[78,-13.6],[81.4,-9],[82.4,-3.6],[80.6,1.6],[78.6,9],[78,24],[62,50],[57.8,60],[55.6,70.6],[50.6,75.6],[44,78.6],[37.4,79.4],[22.4,120],[14,140],[17,122]]
/** Clipped limes: outer ring, open middle, height of the top. */
const LIMES=[[[[-143,43],[-123,62],[-141,81],[-166,67]],[[-146,56],[-135,64],[-146,75],[-156,66]],5],[[[-140,81],[-130,74],[-112,112],[-120,119]],null,5],[[[-108,18],[-101,23],[-110,33],[-116,35],[-110,42],[-99,29],[-93,36],[-113,54],[-126,35]],null,5],[[[-10,116],[17,124],[3,165],[-30,133]],[[-8,125],[6,129],[-1,151],[-20,133]],12],[[[-26,116],[-22,121],[-36,134],[-5,165],[-12,168],[-46,131]],null,4.6],[[[-112,133],[-104,127],[-77,158],[-58,142],[-42,161],[-50,168],[-59,156],[-78,172]],null,5]]
const ROSES=[[54,-151],[58,-170],[66,-173],[88,-160],[84,-148],[71,-112],[60,-123],[56,-136]]
const Q=turned(63.4,-148.4,36)
const story=(name,text)=>({item:{name,text}}),range=(n,a,e)=>Array.from({length:n},(_,i)=>a+i*e),out=r=>area(r)<0?r:[...r].reverse()
const spotAt=(f,u,y,e=0)=>{const [x,z]=f.at(u,e);return [x,y,z]}
const some=(i,s=1)=>{const v=Math.sin(i*127.1+s*311.7)*43758.5453;return v-Math.floor(v)}
/** Places of n bays, spread evenly from a to b. */
const even=(n,a,b)=>range(n,a+(b-a)/n/2,(b-a)/n)

function more(k,ground,p,data){
  for(const r of [SQUARE,TERRACE,ROSES,YARD.map(([x,z])=>[x+(x+22)*.08,z+(z-49)*.08]),...PATHS])pave(data,r,(x,z)=>r!==ROSES&&WEDGES.some(w=>clearOf([w])(x,z)))
  panes(k,data)
  // The survey lays flower beds as flat fields; here they are beds of shrubs, as in the photographs.
  const beds=(data.around?.areas||[]).filter(a=>a[0]===3).map(a=>a[1][0]);if(data.around)data.around.areas=data.around.areas.filter(a=>a[0]!==3)
  k.using({ink:STONE,kind:ASHLAR},()=>{
    const m=mason(k,{stone:STONE,trim:TRIM,roof:ROOF,metal:'#59616b'}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:ROOF,lead:LEAD}),t=tools(k,m,o)
    for(const part of [palace,roofs,colonnade,low,terrace,garden,roses])part(k,m,o,t,ground)
    for(const [i,q] of beds.entries()){const [x,z]=q[0];if(Math.max(Math.abs(x),Math.abs(z))<230&&!clearOf([...WEDGES,TERRACE,ROSES,SQUARE])(x,z))bushes(k,m,q,i+20,Math.min(32,Math.abs(area(q))/16),ground)}
  })
}

/** Windows of the houses around as flat panes, with a pale frame on the near ones: light enough for a whole town. */
function panes(k,data){
  for(const b of data){if(b.skip)continue;for(const [kind,rings] of b.faces){
    if(kind!==1&&kind!==3)continue
    const r=rings[0],low=Math.min(...r.map(p=>p[1])),a=r.filter(p=>p[1]<low+1.2),top=Math.min(...r.filter(p=>p[1]>=low+1.2).map(p=>p[1]));if(a.length<2||!(top>low+3))continue
    let [p,q]=a,far=0;for(const c of a)for(const d of a){const l=Math.hypot(c[0]-d[0],c[2]-d[2]);if(l>far){far=l;[p,q]=[c,d]}}
    if(far<2.6)continue
    let n=[0,0];r.forEach((c,i)=>{const d=r[(i+1)%r.length];n=[n[0]+(c[1]-d[1])*(c[2]+d[2]),n[1]+(c[0]-d[0])*(c[1]+d[1])]});const e=[(q[0]-p[0])/far,(q[2]-p[2])/far];if(-e[1]*n[0]+e[0]*n[1]<0)[p,q]=[q,p]
    const f=face([p[0],p[2]],[q[0],q[2]]),near=Math.hypot(p[0],p[2])<125,c=Math.max(1,Math.round(far/(near?3.3:4.2))),floors=Math.floor((top-low-.6)/3.2)
    if(Math.hypot(p[0],p[2])>215)continue
    const pane=(u,y,w,h,o)=>{const [x,z]=f.at(u-w/2,o),[X,Z]=f.at(u+w/2,o);k.quad([x,y,z],[X,y,Z],[X,y+h,Z],[x,y+h,z])}
    for(let i=0;i<c;i++)for(let j=0;j<floors;j++){const u=(i+.5)*far/c,y=low+1+j*(top-low-.6)/floors;if(near)k.using({ink:'#f0ebdf',kind:PLAIN,loose:true},()=>pane(u,y-.14,1.36,1.98,.03));k.using({ink:'#4a5258',kind:GLASS,loose:true},()=>pane(u,y,1.05,1.7,.05))}
  }}
}

function tools(k,m,o){
  const {loose,block}=m
  /** A window in a flat frame. top: 'mask', 'tri', 'arc', 'hood', 'swag'; flat: only panes before the wall. */
  const win=(f,u,y,w,h,{top,door,bars=[2,4,WHITE],flat}={})=>{
    const e=w/2+.24,c=y+h
    if(flat){const pane=(a,b,y0,y1,q)=>k.quad(spotAt(f,a,y0,q),spotAt(f,b,y0,q),spotAt(f,b,y1,q),spotAt(f,a,y1,q));loose(TRIM,PLAIN,()=>{pane(u-e,u+e,y-.2,c+.24,.03)});loose('#4a5258',GLASS,()=>pane(u-w/2,u+w/2,y,c,.05));loose(WHITE,PLAIN,()=>{pane(u-.05,u+.05,y,c,.07);for(let i=1;i<bars[1];i++)pane(u-w/2,u+w/2,y+h*i/bars[1]-.03,y+h*i/bars[1]+.03,.07)});return []}
    const open=m.lights(f,u,y,{n:1,w,h,over:false,kind:'rect',deep:.3,sill:!door,bars})
    // The white frame of the casements within the opening.
    loose(WHITE,PLAIN,()=>{const bar=(a,b,y0,y1)=>k.quad(spotAt(f,a,y0,-.23),spotAt(f,b,y0,-.23),spotAt(f,b,y1,-.23),spotAt(f,a,y1,-.23));for(const q of [-w/2,-.07,w/2-.14])bar(u+q,u+q+.14,y,c);bar(u-w/2,u+w/2,y,y+(door?.8:.16));bar(u-w/2,u+w/2,c-.14,c);if(h>3)bar(u-w/2,u+w/2,c-h*.3,c-h*.3+.14)})
    loose(TRIM,PLAIN,()=>{
      for(const s of [-1,1])block(f,Math.min(u+s*w/2,u+s*e),Math.max(u+s*w/2,u+s*e),y,c,.09);block(f,u-e,u+e,c,c+.24,.09)
      if(top==='mask'){block(f,u-.2,u+.2,c+.02,c+.62,.24,-.1,.14);block(f,u-.42,u+.42,c+.55,c+.72,.3)}
      if(top==='swag'){for(let i=0;i<4;i++){const q=j=>spotAt(f,u-.8+j*.4,c+.95-Math.sin(j/4*Math.PI)*.4,.08);k.beam(q(i),q(i+1),.16,.2)}for(const s of [-.85,.85])block(f,u+s-.09,u+s+.09,c+.35,c+1.1,.12)}
      if(top==='hood'||top==='tri'||top==='arc'){const r=e+.22,b=c+.62;for(const s of [-1,1])block(f,u+s*(e-.02)-.14,u+s*(e-.02)+.14,c-.1,b,.24,-.1,.1);block(f,u-r,u+r,b,b+.2,.5,-.1,.3)
        if(top==='tri'){k.tri(spotAt(f,u-r,b+.2,.1),spotAt(f,u+r,b+.2,.1),spotAt(f,u,b+.85,.1),[[0,0],[1,0],[.5,1]]);for(const s of [-1,1])k.beam(spotAt(f,u+s*r,b+.25,.16),spotAt(f,u,b+.9,.22),.5,.18)}
        if(top==='arc'){const q=j=>spotAt(f,u-Math.cos(j/6*Math.PI)*r,b+.22+Math.sin(j/6*Math.PI)*.62,.16);k.polygon(range(7,0,1).map(j=>{const [x,yy,z]=q(6-j);return [x-f.n[0]*.06,yy,z-f.n[1]*.06]}).reverse());for(let j=0;j<6;j++)k.beam(q(j),q(j+1),.5,.18)}}
    })
    return open
  }
  /** A balustrade with a pier at its beginning and slim balusters of few faces. */
  const rail=(f,u0,u1,y,{h=1.25,step=.62,out:at=-.25,pier=.7,ink=TRIM}={})=>loose(ink,PLAIN,()=>{
    block(f,u0,u1,y,y+h*.2,at+.15,at-.15);block(f,u0,u1,y+h*.84,y+h,at+.18,at-.18);block(f,u0,Math.min(u1,u0+pier),y,y+h+.03,at+.2,at-.2)
    const n=Math.max(1,Math.round((u1-u0-pier)/step));for(let i=0;i<n;i++){const [x,z]=f.at(u0+pier+(i+.5)*(u1-u0-pier)/n,at);k.cone(x,z,.06,.13,y+h*.2,y+h*.45,3,{under:false,over:false});k.cone(x,z,.13,.05,y+h*.45,y+h*.84,3,{under:false,over:false})}
  })
  const string=(f,list,a=0,b=f.long,ink=TRIM)=>loose(ink,PLAIN,()=>{for(const [y,h,e] of list)block(f,a,b,y,y+h,e,-.1,e*.5)})
  /** Courses of stone with joints between, beside the openings [[from, to]]. */
  const rustic=(f,gaps,y0,y1,a=0,b=f.long,e=.65)=>{const q=[a,...gaps.flat(),b],n=Math.round((y1-y0)/e);for(let i=0;i<q.length;i+=2)if(q[i+1]-q[i]>.15)for(let j=0;j<n;j++)block(f,q[i],q[i+1],y0+j*(y1-y0)/n+.05,y0+(j+1)*(y1-y0)/n-.02,.09)}
  /** Free or half columns with a beam and a gable above. us: places of the columns, at: how far they stand out. */
  const temple=(f,us,y0,{at=1.4,r=.55,peak=20.6,figures=0,flat=false}={})=>{
    const a=us[0]-1,b=us.at(-1)+1,c=(a+b)/2,w=(b-a)/2,s=flat?.42:at+.7,yc=15.5
    loose(TRIM,PLAIN,()=>{
      for(const u of us){
        if(flat){block(f,u-.45,u+.45,y0,yc-.45,.34);block(f,u-.62,u+.62,y0-.9,y0+.35,.5);block(f,u-.5,u+.5,yc-.2,yc,.4)}
        else{const [x,z]=f.at(u,at);k.box(f.frame(u,at),r*2.7,r*2.7,y0,y0+.5);k.cone(x,z,r*1.3,r*1.05,y0+.5,y0+.8,14,{under:false});for(let i=0;i<5;i++)k.cone(x,z,r*(1-i*.03),r*(.97-i*.03),y0+.8+i*(yc-1.5-y0)/5,y0+.8+(i+1)*(yc-1.5-y0)/5-.03,16,{under:false,over:false});k.box(f.frame(u,at),r*2.5,r*2.5,yc-.15,yc)}
        // Scrolls of the capital.
        const e=flat?.4:at+r*.75;for(const d of [-1,1]){const [x,z]=f.at(u+d*(flat?.42:r*.95),e),v=[x-f.n[0]*(flat?.2:r*1.5),z-f.n[1]*(flat?.2:r*1.5)];k.beam([x+f.n[0]*.12,yc-.42,z+f.n[1]*.12],[v[0],yc-.42,v[1]],.44,.46)}block(f,u-(flat?.42:r*.95),u+(flat?.42:r*.95),yc-.5,yc-.15,e,flat?-.05:at-r*.7)
      }
      block(f,a,b,yc,TOP-.6,s);block(f,a-.1,b+.1,TOP-.6,TOP-.35,s+.25);block(f,a-.35,b+.35,TOP-.35,TOP,s+.6);for(let u=a+.2;u<b;u+=.5)block(f,u-.11,u+.11,TOP-.62,TOP-.36,s+.38,s)
      const q=(u,y,e)=>spotAt(f,c+u,y,e);k.beam(q(-w-.35,TOP+.16,s+.1),q(0,peak+.1,s+.1),1.1,.34);k.beam(q(w+.35,TOP+.16,s+.1),q(0,peak+.1,s+.1),1.1,.34)
    })
    const q=(u,y,e)=>spotAt(f,c+u,y,e);k.using({ink:STONE,kind:PLAIN},()=>k.tri(q(-w,TOP,s-.1),q(w,TOP,s-.1),q(0,peak,s-.1),[[-w,0],[w,0],[0,peak-TOP]]))
    k.using({ink:LEAD,kind:CLOTH},()=>{o.up(q(-w-.4,TOP+.1,s+.5),q(0,peak+.2,s+.5),q(0,peak+.2,-5),q(-w-.4,TOP+.1,-5));o.up(q(w+.4,TOP+.1,s+.5),q(0,peak+.2,s+.5),q(0,peak+.2,-5),q(w+.4,TOP+.1,-5));k.tri(q(w,TOP,-4.9),q(-w,TOP,-4.9),q(0,peak,-4.9),[[0,0],[1,0],[.5,1]])})
    for(let i=0;i<figures;i++){const d=(i-(figures-1)/2)/((figures-1)/2),[x,z]=f.at(c+d*w*.66,s+.05),h=(peak-TOP)*(1-Math.abs(d)*.66)*.8;m.figure(x,TOP+.03,z,h,{ink:STONE,turn:f.turn+90,arm:i%2===1,n:5});if(i)loose(STONE,PLAIN,()=>block(f,c+(d-1/(figures-1))*w*.66-.4,c+(d-1/(figures-1))*w*.66+.4,TOP,TOP+h*.42,s+.12,s-.1))}
  }
  const chim=([x,z],turn,y1=22.4,l=2,w=1)=>{const g=frame(x,z,turn);k.using({ink:BRICKS,kind:BRICK},()=>k.solid(rect(g,l,w),17.4,y1-.3,{under:false}));loose(WORN,PLAIN,()=>k.solid(rect(g,l+.25,w+.25),y1-.32,y1-.1));loose('#a9796a',PLAIN,()=>{const n=Math.round(l/.6);for(let i=0;i<n;i++){const c=(i+.5)/n*l-l/2;k.cone(x+c*g.ux,z+c*g.uz,.17,.14,y1-.12,y1+.3,5,{under:false})}})}
  const roundel=(f,u,y,r,fill)=>{loose(fill,fill==='#4a5258'?GLASS:PLAIN,()=>k.polygon(range(16,0,1).map(i=>spotAt(f,u+Math.cos(i*.3927)*r,y+Math.sin(i*.3927)*r,.05))));loose(TRIM,PLAIN,()=>m.arch(f,u,y,y,r,.24,.14,16,0,360))}
  /** A tub of blue boards with a small tree. */
  const tub=(x,z,y,s=1,turn=20)=>{loose(BLUE,PLAIN,()=>{k.box(frame(x,z,turn),1.25*s,1.25*s,y+.12,y+1.2*s);k.box(frame(x,z,turn),1.35*s,1.35*s,y+1.05*s,y+1.16*s)});loose('#6d5a43',PLAIN,()=>k.cone(x,z,.07,.06,y+1.1*s,y+2.1*s,5,{under:false,over:false}));loose('#567b3a',LEAVES,()=>{k.cone(x,z,.35*s,.85*s,y+1.8*s,y+2.2*s,9);k.cone(x,z,.85*s,.8*s,y+2.2*s,y+2.8*s,9,{under:false,over:false});k.cone(x,z,.8*s,.3*s,y+2.8*s,y+3.3*s,9,{under:false})})}
  const palm=(x,z,y)=>{loose(BLUE,PLAIN,()=>k.box(frame(x,z,15),1.5,1.5,y+.1,y+1.3));loose('#7d6446',PLAIN,()=>k.cone(x,z,.34,.26,y+1.2,y+3.2,8));loose('#6f9048',LEAVES,()=>{for(let i=0;i<16;i++){const a=i*2.4,r=1.2+some(i)*.9,h=y+3.1+(i%3)*.35,p=(d,yy,s)=>[x+Math.cos(a)*d-Math.sin(a)*s,yy,z+Math.sin(a)*d+Math.cos(a)*s],q=[p(.1,h,0),p(r*.6,h+.95,-.2),p(r*.6,h+.95,.2),p(r*1.35,h+.5,0)];k.tri(q[0],q[1],q[2],[[0,0],[0,1],[1,1]]);k.tri(q[0],q[2],q[1],[[0,0],[1,1],[0,1]]);k.tri(q[1],q[3],q[2],[[0,0],[1,1],[0,1]]);k.tri(q[1],q[2],q[3],[[0,0],[0,1],[1,1]])}})}
  return {win,rail,string,rustic,temple,chim,roundel,tub,palm}
}

/** The fronts drawn by hand: from left to right as seen from outside, with their bays. */
const seven=(a,b,n,o)=>({f:face(a,b),us:even(n,0,face(a,b).long),...o})
const FRONTS=[
  // Court: the wing of the marshals, the middle with its portico, the wing of the queen.
  seven([-62,46.7],[-58.9,43.8],1,{court:1,top:'hood'}),seven([-59.9,42.8],[-44.2,30],6,{court:1,top:'mask'}),{f:face([-43.2,31.1],[-35,24.6]),us:[5.23],court:1,top:'tri',portal:1},seven([-35.7,23.8],[-18.9,9.4],6,{court:1,top:'mask'}),seven([-17.3,10.7],[-13.8,8.1],1,{court:1,top:'hood'}),
  seven([-13.8,8.1],[-11.1,11.2],1,{court:1,top:'hood'}),{f:face([-9.6,9.9],[14.8,39.5]),us:[...even(4,.2,12.3),15.8,19.35,22.9,...even(4,26.5,38.2)],court:1,top:'mask',middle:1},seven([13.9,40.4],[18.5,45.8],2,{court:1,top:'hood'}),
  {f:SE.part(0,28),us:[...even(1,.4,5),...even(6,5.4,27.8)],court:1,top:'mask'},{f:SE.part(28,38.5,.7),us:[5.25],court:1,top:'tri',portal:2},{f:SE.part(38.5,SE.long),us:even(6,.2,SE.long-38.7),court:1,top:'mask'},seven([-30,85.3],[-33.4,81.5],1,{court:1,top:'hood'}),
  // The square: two pavilions and the wing to the street.
  seven([-101.9,13],[-81.6,38.1],1,{court:1,top:'mask',street:1}),
  seven([-84.9,40.8],[-81.5,44.7],1,{court:1,top:'hood'}),{f:face([-82.7,45.8],[-74,56.3]),us:[3,6.82,10.64],court:1,front:1},seven([-72.5,55],[-69.7,58.2],1,{court:1,top:'hood'}),seven([-69.7,58.2],[-59.5,49.5],3,{court:1,tops:['hood','tri','hood']}),
  seven([-43.4,89.8],[-40.6,93.1],1,{court:1,top:'hood'}),{f:face([-42,94.3],[-32.9,105.6]),us:[3.44,7.26,11.08],court:1,front:1},seven([-31.5,104.4],[-28.9,107.4],1,{court:1,top:'hood'}),seven([-33.4,81.5],[-43.4,89.8],3,{court:1,tops:['hood','tri','hood']}),seven([-28.9,107.4],[-21.9,101.4],2,{court:1,top:'hood'}),
  // The garden.
  seven([-21.9,101.4],[-7.7,106.7],4,{top:'mask'}),seven([-8.4,108.1],[6.5,113.4],4,{top:'mask',door:[1]}),seven([6.5,113.4],[10.2,103],3,{tops:['hood','tri','hood'],door:[1],edges:1}),seven([8.9,102.5],[21.1,67.5],11,{top:'mask'}),seven([22.4,68.1],[25.1,60.5],2,{top:'hood',door:[0,1]}),seven([25.1,60.5],[33.2,63.2],2,{top:'hood',door:[0,1]}),
  seven([33.2,63.2],[37.5,51.6],3,{tops:['swag','tri','swag'],door:[1],edges:1}),{f:face([36.2,51.1],[54.1,.5]),us:[...even(5,0,19.7),22.35,26.85,31.35,...even(5,34,53.7)],portico:1,tops:['arc','swag','tri','swag','arc','tri','arc','tri','arc','swag','tri','swag','arc'],door:[5,6,7]},seven([55.4,1.2],[59.7,-11],3,{tops:['swag','tri','swag'],door:[1],edges:1}),
  seven([59.7,-11],[51.8,-13.9],2,{top:'hood',door:[0,1]}),seven([51.8,-13.9],[54.3,-21.6],2,{top:'hood',door:[0,1]}),seven([52.7,-22.5],[65.1,-58.5],11,{top:'mask'}),seven([66.6,-58.3],[69.9,-67.7],3,{tops:['hood','tri','hood'],door:[1],edges:1}),seven([69.9,-67.7],[54.9,-73.7],4,{top:'mask'})]

function palace(k,m,o,t,ground){
  const {loose,block}=m,open=[]
  k.using(story(['Palace','Schloss'],['Ange-Jacques Gabriel planned the palace for Louis XV in 1751 and set it on a triangle of land. It took about forty years to finish. The flat balustrade runs at one height around all fronts, although the garden side stands a storey higher than the town side.','Ange-Jacques Gabriel plante das Schloss 1751 für Ludwig XV. auf einem dreieckigen Grundstück. Der Bau dauerte rund vierzig Jahre. Die Balustrade läuft in einer Höhe um alle Fronten, obwohl die Gartenseite ein Geschoss höher liegt als die Stadtseite.']),()=>{
    for(const s of FRONTS){
      const {f,us,court}=s,L=f.long,list=s.street?[...even(7,0,26),29]:us
      const top=i=>s.tops?s.tops[i]:s.middle&&i>3&&i<7?'tri':s.front?['tri','arc','tri'][i]:s.portal?'tri':s.top
      list.forEach((u,i)=>{
        const mid=s.middle&&i>3&&i<7,gate=s.portal||s.street&&i===7,w=L/us.length<3.4&&us.length>1?1.35:1.5
        // Ground floor towards the town.
        if(court&&!mid){if(gate)open.push(...s.portal===2?t.win(f,u,-.2,2.6,4.7,{door:true,bars:[4,5,WHITE]}):[[f.at(u),-.3,s.street?'round':'rect',2.6,s.street?5.2:4.9,.9,'dark']]);else open.push(...t.win(f,u,1.2,w,4))}
        // The high storey, on the garden side level with the terrace.
        const door=s.door?.includes(i);open.push(...t.win(f,u,door?5.95:7.35,s.portico&&door?1.8:w,door?5.45:4.05,{top:top(i),door,bars:[2,door?5:4,WHITE]}))
        if(mid)t.roundel(f,u,14.75,.72,i===5?'#f4f1e8':'#4a5258');else if(s.portico&&door)t.roundel(f,u,14.6,.85,'#8d8573');else open.push(...t.win(f,u,13.85,1.25,1.75,{bars:[2,3,WHITE]}))
      })
      t.string(f,[...court?[[6.1,.42,.24]]:[],[12.9,.3,.18]])
      if(court){const gaps=list.map((u,i)=>{const q=s.portal||s.street&&i===7?1.6:1.02;return [u-q,u+q]});if(s.middle){const c=19.35;t.rustic(f,gaps.slice(0,4),.9,6.05,0,c-7.1);t.rustic(f,gaps.slice(7),.9,6.05,c+7.1,L)}else t.rustic(f,gaps,.9,6.05);loose(WORN,PLAIN,()=>{let a=0;for(const [p,q] of [...s.middle?[[12.25,26.45]]:s.portal||s.street?[gaps.at(-1)]:[],[L,L]]){block(f,a,p,-1.4,.85,.16);a=q}})}
      else loose(WORN,PLAIN,()=>{let a=0;for(const [p,q] of [...(s.portico?[[19.7,34]]:(s.door||[]).map(i=>[us[i]-1,us[i]+1])),[L,L]]){if(p-a>.05)block(f,a,p,4.6,6.75,.16);a=q}})
      if(s.edges)loose(TRIM,PLAIN,()=>{for(let y=6.8;y<16.4;y+=.62)for(const a of [0,L-.9])block(f,a,a+.9,y,y+.55,.09)})
      if(s.door&&!s.portico)for(const i of s.door)steps(k,f,us[i],1.9,4,ground)
      if(s.portal){const u=us[0];loose(TRIM,PLAIN,()=>{for(const d of [-1,1]){block(f,u+d*1.75-.3,u+d*1.75+.3,-.4,5,.3);block(f,u+d*1.75-.25,u+d*1.75+.25,5,5.9,.55,-.1,.3)}block(f,u-2.4,u+2.4,5.85,6.25,.8,-.1,.55);block(f,u-1.9,u+1.9,6.25,6.6,.35)
        for(const d of [-1,1]){const c=u+d*3.45,q=j=>spotAt(f,c+Math.cos(j/12*6.2832)*.72,14.7+Math.sin(j/12*6.2832)*1.05,.09);for(let j=0;j<12;j++)k.beam(q(j),q(j+1),.2,.18);block(f,c-.75,c+.75,11.6,11.8,.25);for(let j=0;j<3;j++)k.beam(spotAt(f,c-.6+j*.4,10.7-(j===1?.2:0),.08),spotAt(f,c-.2+j*.4,10.7-(j===1?.2:0),.08),.16,.18)}})}
      if(s.front){const c=us[1];t.temple(f,[-1.5,-.5,.5,1.5].map(q=>c+q*3.82),7.4,{flat:true,figures:7,peak:20.7});for(const u of us)t.rail(f,u-1.1,u+1.1,6.55,{h:.8,step:.4,out:.18,pier:.08})}
      if(s.middle){const c=19.35,q=[f.at(c-7.1),f.at(c-7.1,1.5),f.at(c+7.1,1.5),f.at(c+7.1)],g=f.part(c-7.1,c+7.1,1.5),holes=[-3.55,0,3.55].flatMap(d=>t.win(g,7.1+d,-.1,2.3,5,{door:true,bars:[4,5,WHITE]}))
        k.using({ink:STONE,kind:PLAIN},()=>k.solid(q,-1.4,6.1,{openings:holes}));t.rustic(g,[-3.55,0,3.55].map(d=>[7.1+d-1.42,7.1+d+1.42]),.4,5.6);t.string(g,[[6,.5,.75]]);loose(TRIM,PLAIN,()=>{for(const d of [-5.3,-1.8,1.8,5.3])block(g,7.1+d-.4,7.1+d+.4,5.1,6,.65,-.1,.2);k.solid([g.at(-.2,.7),g.at(14.4,.7),g.at(14.4,-1.4),g.at(-.2,-1.4)],6.1,6.55)})
        t.temple(f,[-1.5,-.5,.5,1.5].map(d=>c+d*3.62),6.55,{at:1.25,r:.5,figures:7,peak:20.4});for(let i=0;i<3;i++)t.rail(g,7.1+(i-1.5)*3.62+.62,7.1+(i-.5)*3.62-.62,6.55,{h:1,step:.4,out:.3,pier:.08});steps(k,g,7.1,12,2,()=>-.45,-.1)}
      if(s.portico){const c=26.85;t.temple(f,[-1.5,-.5,.5,1.5].map(d=>c+d*4.5),5.95,{at:1.75,r:.66,peak:21});k.solid([f.at(c-7.8),f.at(c-7.8,2.8),f.at(c+7.8,2.8),f.at(c+7.8)],4,5.95,{top:[WORN,PAVING]});steps(k,f.part(0,L,2.8),c,15.6,4,ground,5.95)
        loose('#a59c86',PLAIN,()=>{for(const d of [-4.5,0,4.5])m.figure(...spotAt(f,c+d,13.95,.12),1.3,{ink:'#a59c86',turn:f.turn+90,n:5})})}
    }
    k.using({ink:STONE,kind:PLAIN},()=>k.solid(BODY,-6,TOP,{holes:YARDS,openings:open,top:[LEAD,CLOTH]}))
    // The other faces: by rule, flat panes. All faces: cornice, and a balustrade on the fronts.
    const known=FRONTS.map(({f})=>f.at(f.long/2)),all=[...facesOf(out(BODY)).map(f=>[f,0]),...YARDS.flatMap(r=>facesOf(out(r).reverse()).map(f=>[f,1]))]
    for(const [f,yard] of all){
      const [x,z]=f.at(f.long/2),drawn=!yard&&FRONTS.some((s,i)=>{const a=s.f,u=(x-a.at(0)[0])*a.d[0]+(z-a.at(0)[1])*a.d[1],d=(x-a.at(0)[0])*a.n[0]+(z-a.at(0)[1])*a.n[1];return u>-.1&&u<a.long+.1&&Math.abs(d)<.12&&a.n[0]*f.n[0]+a.n[1]*f.n[1]>.98}),tiny=f.long<2
      t.string(f,[[16.6,.3,.22],[16.9,.25,.45],[17.15,.35,.72]],tiny?0:-.4,tiny?f.long:f.long+.4)
      if(!drawn&&!yard&&f.long<2.4)t.string(f,[[6.1,.42,.24],[12.9,.3,.18]])
      if(!drawn&&f.long>2.4){const n=Math.max(1,Math.round(f.long/3.7)),[a,b]=f.at(f.long/2,1.5),low=ground(a,b)<3;t.string(f,[[6.1,.3,.12],[12.9,.3,.12]]);for(const u of even(n,0,f.long)){if(low)t.win(f,u,1,1.3,3.2,{flat:true});t.win(f,u,7.3,1.4,3.7,{flat:true});t.win(f,u,13.7,1.2,1.8,{flat:true,bars:[2,2]})}}
      // The street side in the north-west and all courts have plain eaves; the fronts carry the balustrade.
      if(yard||!drawn&&f.long>2.4)continue
      const n=Math.max(1,Math.round(f.long/3.9)),e=f.long/n,skip=drawn&&FRONTS.find(s=>s.front&&Math.hypot(...[0,1].map(i=>s.f.at(0)[i]-f.at(0)[i]))<.1||s.middle&&Math.hypot(...[0,1].map(i=>s.f.at(0)[i]-f.at(0)[i]))<.1||s.portico&&Math.hypot(...[0,1].map(i=>s.f.at(0)[i]-f.at(0)[i]))<.1)
      const hole=skip?(skip.middle?[19.35,6.6]:skip.portico?[26.85,7.9]:[skip.us[1],6.9]):[0,-1]
      for(let i=0;i<n;i++)if(Math.abs((i+.5)*e-hole[0])>hole[1])t.rail(f,i*e,(i+1)*e,TOP)
    }
  })
}
/** Steps on three sides before a door. */
function steps(k,f,u,w,n,ground,top=5.95){const [x,z]=f.at(u,1.5),low=ground(x,z)-.3,c=n+1;k.using({ink:WORN,kind:PAVING},()=>{for(let i=0;i<c;i++){const e=.4+i*.36,y=top-i*.17;k.solid([f.at(u-w/2-e+.3,0),f.at(u-w/2-e+.3,e),f.at(u+w/2+e-.3,e),f.at(u+w/2+e-.3,0)],Math.min(low,y-.3),y,{under:false})}})}

/** Low roofs of slate and lead behind the balustrades, with chimneys of brick and small dormers to the courts. */
function roofs(k,m,o,t){
  const S=17.45,P=(p,y)=>[p[0],y,p[1]]
  /** Along a face: eaves at a, ridge at r, back at b metres behind it. h: heights of ridge and back. dorm: dormers on the back slope. */
  const roof=(f,u0,u1,a,r,b,h=20.4,back=S,{e0=r-a,e1=r-a,ch=[],dorm=0}={})=>{
    const q=(u,d,y)=>P(f.at(u,-d),y),A=q(u0,a,S),B=q(u1,a,S),R=q(u0+e0,r,h),T=q(u1-e1,r,h),C=q(u1,b,back),D=q(u0,b,back)
    k.using({ink:ROOF,kind:SLATE},()=>{o.up(A,B,T,R);o.up(D,C,T,R);if(e0)o.up(A,D,R);else o.up(A,D,R);o.up(B,C,T)})
    m.loose(LEAD,PLAIN,()=>k.beam([R[0],h+.04,R[2]],[T[0],h+.04,T[2]],.5,.16))
    for(const [i,u] of ch.entries())t.chim(f.at(u,-(r+(i%2?1.6:-1.4))),f.turn+(i%3===1?90:0),h+1.1+(i%2)*.4,i%3===1?1.6:2.3)
    for(let i=0;i<dorm;i++){const u=u0+(i+.5)*(u1-u0)/dorm;if(u<u0+3||u>u1-3)continue;m.dormer(...f.at(u,-b+1),f.turn+270,S+.1,{w:1.1,h:1.1,deep:2.4,ink:WHITE,kind:PLAIN})}
  }
  const N=face([-59.9,42.8],[-18.9,9.4]),R_=face([-51.7,-29],[-89.1,3.8]),W=face([-101.9,13],[-81.6,38.1]),C=face([-9.6,9.9],[14.8,39.5]),G=face([33.2,63.2],[59.7,-11]),GN=face([52.7,-22.5],[65.1,-58.5]),GS=face([8.9,102.5],[21.1,67.5])
  roof(N,-9,N.long+3,1.1,7,13.6,20.4,S,{ch:range(7,4,8),dorm:15});roof(R_,-20,R_.long+14,1,6,11.6,20.3,S,{ch:range(9,-13,8),dorm:0})
  roof(W,1,W.long+4,1.1,6.4,13,20.2,S,{ch:range(4,5,7.4)});roof(C,-6,C.long+6,1.1,7.4,14,20.4,18.4,{ch:[3,34],e0:3,e1:3})
  roof(G,.8,G.long-.8,1.6,5.6,16,20.4,18.2,{ch:range(9,5,8.4)});roof(GN,-7,GN.long+9,1.4,6,13.6,20.4,S,{ch:range(5,4,7.6)});roof(GS,-9,GS.long+3,1.4,6,12.4,20.4,S,{ch:range(5,2,7.6),dorm:0})
  roof(SE,2,SE.long-1,1.1,6,11.4,20,S,{ch:range(6,8,8)})
  // Pavilions to the square.
  for(const f of [face([-84.9,40.8],[-69.7,58.2]),face([-43.4,89.8],[-28.9,107.4])]){roof(f,1.2,f.long-1.2,1.2,6.4,12,21,S,{e0:6,e1:6});for(const [u,d] of [[3.6,3.4],[f.long-3.6,3.4],[5,9],[f.long-5,9.4]])t.chim(f.at(u,-d),f.turn+(d>5?90:0),21.8,1.8)}
  // Flat lead roof over the guard room, the chapel wing and the other inner wings.
  k.using({ink:LEAD,kind:CLOTH},()=>k.solid([[15,9.4],[18.4,7.4],[26,17.4],[23,20],[29.6,27.4],[36,36],[30,50],[22,42],[2,14]],17.3,18.9,{under:false}))
  const wing=(a,b,w,h,q)=>roof(face(a,b),0,Math.hypot(b[0]-a[0],b[1]-a[1]),.6,w/2,w-.6,h,S,q)
  wing([24.6,-22.2],[-6,3.6],13.4,20,{ch:[6,28]});wing([-22,-6.6],[-38,-25.6],9.4,20,{ch:[8,17]});wing([22,-38],[2,-61.6],11.6,20.4,{ch:[4,12,20,27],dorm:7});wing([34,-82],[50,-62],11.6,20.4,{ch:[4,12,20]});wing([50,-60.4],[25.4,-40.6],9,19.8,{ch:[5,14,23]});wing([-9,109],[6,113.6],9,20.2,{ch:[4,11]});wing([-22,101.2],[-7,106.6],8,20,{ch:[4,10]})
  // The two higher roofs beside the chapel court.
  const hip=(x,z,l,w,h)=>{const g=turned(x,z,-40),c=g.box(-l/2,-w/2,l/2,w/2);o.hip(c,g.P(-l/2+w/2,0),g.P(l/2-w/2,0),18.6,h,{over:.1});k.solid(c,17.3,18.7,{under:false})}
  hip(7,-.6,11.6,9.6,22.8);hip(19.4,14.4,10,8.4,21.2)
}

/** The colonnade that closes the court towards the square, with its gate. */
function colonnade(k,m,o,t){
  const {loose,block}=m,f=face([-67.3,56.2],[-40.8,87.7]),L=f.long,D=4.6,g0=L/2-3.9,g1=L/2+3.9
  k.using(story(['Colonnade','Kolonnade'],['A colonnade closes the main court towards the square. A walk with a balustrade runs above it from pavilion to pavilion, and the gate in the middle leads to the portico of the court.','Eine Kolonnade schließt den Ehrenhof zum Platz ab. Über ihr läuft ein Gang mit Balustrade von Pavillon zu Pavillon, das Tor in der Mitte führt auf den Säulenvorbau des Hofs zu.']),()=>{
    for(const [a,b] of [[0,g0],[g1,L]]){
      const us=even(5,a,b);k.using({ink:TRIM,kind:ASHLAR},()=>k.solid([f.at(a),f.at(b),f.at(b,-D),f.at(a,-D)],5,6.4,{top:[WORN,PAVING]}))
      loose(TRIM,PLAIN,()=>{for(const u of us)for(const d of [-.6,-D+.6]){const [x,z]=f.at(u,d);k.box(f.frame(u,d),1.15,1.15,-1.2,.25);k.column(x,z,.41,.2,5.02,{n:14})}k.solid([f.at(a,.1),f.at(b,.1),f.at(b,-1.2),f.at(a,-1.2)],-1.2,-.15);k.solid([f.at(a,-D+1.2),f.at(b,-D+1.2),f.at(b,-D-.1),f.at(a,-D-.1)],-1.2,-.15)})
      for(const [e,s] of [[f.part(a,b),0],[face(f.at(b,-D),f.at(a,-D)),1]]){t.string(e,[[5.55,.14,.1],[6.05,.35,.45]]);loose(TRIM,PLAIN,()=>{for(let u=.4;u<e.long;u+=1)block(e,u-.18,u+.18,5.68,6.05,.08)});for(let i=0;i<4;i++)t.rail(e,i*e.long/4,(i+1)*e.long/4,6.4,{h:1})
        // Benches between the columns outside, a dark railing with gilded points inside.
        if(!s)loose(WORN,PLAIN,()=>{for(let i=0;i<4;i++){const u=(us[i]+us[i+1])/2-a;block(e,u-.9,u+.9,.28,.42,.1,-.5)}})}
      const y=(u,h)=>spotAt(f,u,h,-.6);loose('#2f3a3c',IRON,()=>{for(const h of [.25,1.75])k.beam(y(a,h),y(b,h),.05);for(let u=a+.15;u<b;u+=.24)if(!us.some(c=>Math.abs(c-u)<.45))k.beam(y(u,-.1),y(u,2),.035)});loose('#d3a83f',IRON,()=>{for(let u=a+.15;u<b;u+=.24)if(!us.some(c=>Math.abs(c-u)<.45))k.cone(...f.at(u,-.6),.05,.005,2,2.3,4,{under:false})})
    }
    // The gate: piers, a deep beam and a round gable with arms.
    k.using({ink:STONE,kind:ASHLAR},()=>{for(const [a,b] of [[g0,g0+2.1],[g1-2.1,g1]])k.solid([f.at(a,.35),f.at(b,.35),f.at(b,-D-.35),f.at(a,-D-.35)],-1.2,5.2);k.solid([f.at(g0,.35),f.at(g1,.35),f.at(g1,-D-.35),f.at(g0,-D-.35)],5.15,7)})
    for(const e of [f.part(g0,g1,.35),face(f.at(g1,-D-.35),f.at(g0,-D-.35))]){
      const w=g1-g0,c=w/2,q=(j,r=0)=>spotAt(e,c-Math.cos((.17+j/12*.66)*Math.PI)*(c+.35+r)/.861,7.25+(Math.sin((.17+j/12*.66)*Math.PI)-.51)*(4+r)/1,.05)
      k.polygon([spotAt(e,-.3,7,.05),spotAt(e,w+.3,7,.05),...range(13,0,1).map(j=>q(12-j))]);t.string(e,[[5.75,.14,.12],[6.7,.32,.5]],-.3,w+.3)
      loose(TRIM,PLAIN,()=>{for(let j=0;j<12;j++)k.beam(q(j),q(j+1),1,.3);for(const u of [1.25,w-1.25]){const [x,z]=e.at(u,.55);k.box(e.frame(u,.55),1.2,1.2,-1.2,.5);k.column(x,z,.45,.45,5.2,{n:14});block(e,u-.75,u+.75,5.2,6.9,1.05)}
        const [x,y,z]=spotAt(e,c,7.1,.25);k.cone(x,z,.62,.5,y,y+.8,8);k.cone(x,z,.36,.2,y+.8,y+1.3,7);for(const s of [-1,1])for(let j=0;j<4;j++)k.beam(spotAt(e,c+s*.5,7.3,.2),spotAt(e,c+s*(1.2+j*.45),8.35-j*.3,.2),.14,.2)})
    }
    k.using({ink:TRIM,kind:PLAIN},()=>{const top=j=>{const a=(.17+j/12*.66)*Math.PI;return [L/2-Math.cos(a)*(4.25)/.861,7.35+(Math.sin(a)-.51)*4]};for(let j=0;j<12;j++){const [a,y]=top(j),[b,h]=top(j+1);o.up(spotAt(f,a,y,.4),spotAt(f,b,h,.4),spotAt(f,b,h,-D-.4),spotAt(f,a,y,-D-.4))}})
    loose('#2f3a3c',IRON,()=>{for(let u=g0+2.3;u<g1-2.1;u+=.28)k.beam(spotAt(f,u,-.2,-2),spotAt(f,u,3.4,-2),.045);for(const h of [.1,1.4,3.2])k.beam(spotAt(f,g0+2.1,h,-2),spotAt(f,g1-2.1,h,-2),.07)});loose('#d3a83f',IRON,()=>{for(let u=g0+2.3;u<g1-2.1;u+=.28)k.cone(...f.at(u,-2),.06,.005,3.4,3.8,4,{under:false})})
  })
}

/** Lower buildings: the roofed kitchen court, the ranges to the north and east. */
function low(k,m,o,t){
  const bay=(f,n,ys,h=2)=>{for(const u of even(n,0,f.long))for(const y of ys)t.win(f,u,y,1.2,h,{flat:true,bars:[2,3]})}
  const range_=(ring,y0,eaves,top,ends)=>{k.solid(ring,y0,eaves);const [a,b,c,d]=ring,mid=(p,q,s=.5)=>[p[0]+(q[0]-p[0])*s,p[1]+(q[1]-p[1])*s],p=mid(a,d),q=mid(b,c);o.hip(ring,mid(p,q,ends),mid(p,q,1-ends),eaves,top,{over:.3,ridge:LEAD});for(const f of facesOf(out(ring)))t.string(f,[[eaves-.35,.35,.25]])}
  k.using(story(['Kitchen court','Küchenhof'],['Once an open court, now under a low roof.','Einst ein offener Hof, heute unter einem niedrigen Dach.']),()=>{
    const r=[[-29.4,-31.4],[-2.3,-53.5],[16.1,-31.9],[-12,-8.6]];k.solid(r,-3,9.6,{top:[LEAD,CLOTH]});const g=[[-24,-30.6],[-2.6,-48],[10.6,-32.2],[-10.8,-14.6]];o.hip(g,[-13.8,-25.8],[.4,-36.8],9.6,11.6,{over:.1,ink:LEAD,kind:CLOTH})
    range_([[-35,-43.2],[-1.4,-70],[5.4,-61.6],[-27.6,-34]],-3,10,13.2,.06);bay(face([-1.4,-70],[-35,-43.2]),11,[.2,4.6])
    range_([[-1.4,-70],[27.4,-94.1],[34.4,-85],[6.4,-61]],-3,9,13,.08);bay(face([27.4,-94.1],[-1.4,-70]),10,[0,4.4]);bay(face([6.4,-61],[34.4,-85]),10,[0,4.4])
  })
  range_([[36,-94],[60.8,-121.5],[69.6,-109.5],[43.6,-88.2]],-3,12.4,18,.12);bay(face([43.6,-88.2],[69.6,-109.5]),8,[7,9.8],1.7);bay(face([60.8,-121.5],[36,-94]),8,[0,4,8.4],1.8)
  range_([[59.6,-120.4],[53.8,-115],[46.2,-125.4],[54,-127.8]],-3,9.6,12,.1);range_([[54,-127.8],[46.2,-125.4],[47.4,-136.6],[55,-135.7]],-3,9.6,12,.2)
}

/** The terrace: walls with balustrades, bastions with statues and palms, stairs, and the tubs before the garden front. */
function terrace(k,m,o,t,ground){
  const {loose,block}=m
  k.using({loose:true,...story(['Terrace','Terrasse'],['The terrace lies on the level of the state apartments. Louis-Martin Berthault redesigned the garden for Napoleon I. His ramp of 1810 let carriages drive from the terrace straight into the park. Of the planned stairs only the two at the sides were built.','Die Terrasse liegt auf der Höhe der Prunkräume. Louis-Martin Berthault gestaltete den Garten für Napoleon I. neu. Über seine Rampe von 1810 fuhren Kutschen von der Terrasse direkt in den Park. Von den geplanten Treppen entstanden nur die beiden seitlichen.'])},()=>{
    for(const [s,line] of [EDGE,EDGE2].entries())for(let i=0;i<line.length-1;i++){
      const f=face(line[i],line[i+1]),plain=s?i>7:i<1,n=Math.max(1,Math.round(f.long/4.2)),top=s?i>7?6.05:5.6:5.4
      k.using({ink:WORN,kind:ASHLAR,loose:true},()=>{k.solid([f.at(0),f.at(f.long),f.at(f.long,-.9),f.at(0,-.9)],-6,top,{top:[TRIM,PAVING]});if(s?i>1&&i<8:i>1)k.solid([f.at(0,-.8),f.at(f.long,-.8),f.at(f.long,-5),f.at(0,-5)],2,top-.02-i*.006,{top:['#c0b08c',PAVING],under:false})});loose(WORN,PLAIN,()=>{block(f,0,f.long,top-.3,top,.2)})
      if(plain)k.using({ink:STONE,kind:ASHLAR},()=>{k.solid([f.at(0,-.1),f.at(f.long,-.1),f.at(f.long,-.6),f.at(0,-.6)],top,top+.9);loose(TRIM,PLAIN,()=>k.solid([f.at(0,.02),f.at(f.long,.02),f.at(f.long,-.72),f.at(0,-.72)],top+.9,top+1.05))});else for(let j=0;j<n;j++)t.rail(f,j*f.long/n,(j+1)*f.long/n,top,{h:1,out:-.4,pier:.8,step:.45,ink:STONE})
    }
    // Statues on the piers of the bastions, palms behind.
    for(const [x,z,b] of [[58.4,60.6,100],[56,70.6,130],[43.6,79,160],[38,80,150],[79.4,8.6,100],[83,-3.6,95],[75.8,-14.6,60]]){k.using({ink:STONE,kind:ASHLAR},()=>k.box(frame(x,z,b),1.4,1.4,3,7));loose(TRIM,PLAIN,()=>k.box(frame(x,z,b),1.7,1.7,6.95,7.15));m.figure(x,7.15,z,1.95,{ink:'#efeadd',turn:b,arm:x>57&&x<59,n:9})}
    for(const [x,z] of [[47,61],[52,64.4],[46,71],[51,70],[76,-9],[76.6,-2],[74,3.4]])t.palm(x,z,ground(x,z))
    // The two stairs beside the bastions.
    for(const [a,b] of STAIRS){const f=face(a,b),n=17;k.using({ink:STONE,kind:PAVING},()=>{for(let i=0;i<n;i++)k.solid([f.at(i*f.long/n,2.1),f.at((i+1)*f.long/n,2.1),f.at((i+1)*f.long/n,-2.1),f.at(i*f.long/n,-2.1)],.5,5.1-i*3.1/(n-1),{under:false})})
      for(const e of [2.4,-2.4])k.using({ink:WORN,kind:ASHLAR},()=>{const p=[[0,0],[f.long,0]].map(([u])=>u);for(let i=0;i<6;i++){const u=p[1]*i/6,v=p[1]*(i+1)/6;k.solid([f.at(u,e+.3),f.at(v,e+.3),f.at(v,e-.3),f.at(u,e-.3)],.4,5.6-i*3.1/6,{under:false})}});for(const e of [2.4,-2.4]){const [x,z]=f.at(-.4,e),q=f.at(f.long+.4,e);k.using({ink:STONE,kind:ASHLAR},()=>{k.box(frame(x,z,f.turn),1.1,1.1,1,6.3);k.box(frame(...q,f.turn),1.1,1.1,0,3.2)})}}
    // Tubs along the garden front and at the edge of the terrace.
    const G=face([10.2,103],[69.9,-67.7]);for(let u=5;u<G.long;u+=6.4){const e=u>42&&u<128?13.6:7;if(u>76&&u<94)continue;const [x,z]=G.at(u,e);t.tub(x,z,ground(x,z),1,G.turn)}
    for(let i=0;i<9;i++){const [x,z]=[80.5+i*1.55,-52-i*5.6];t.tub(x,z,ground(x,z),1,70)}
    // The trellis walk, today a high clipped arbour.
    const H=turned(79,-100,111.4);loose(HEDGE,LEAVES,()=>{for(let i=0;i<12;i++){const u0=-30+i*5,h=13.4+some(i)*.35;k.solid(H.box(u0,-2.5,u0+5,2.5),4.6,h,{under:false});k.solid(H.box(u0+.1,-1.9,u0+4.9,1.9),h,h+.35,{under:false})}});loose('#3d5f30',LEAVES,()=>{for(let i=0;i<150;i++){const s=i%2?1:-1,[x,z]=H.P(-30+some(i)*60,s*2.5),y=6+some(i,2)*7;k.cone(x,z,.5,.1,y,y+.8,5)}})
  })
  // Boxes in the main court.
  const C=face([-59.9,42.8],[-18.9,9.4]);for(const u of [2,8,14.6,20.4,33,39,45,50.6]){const [x,z]=C.at(u,2.6);t.tub(x,z,-.5,1.05,C.turn)}
  const E=face([-9.6,9.9],[14.8,39.5]);for(const u of [3,8.6,30,35.4]){const [x,z]=E.at(u,3);t.tub(x,z,-.5,1.05,E.turn)}for(const u of [8,15,23,43,50,57]){const [x,z]=SE.at(u,2.8);t.tub(x,z,-.5,1.05,SE.turn)}
}
const STAIRS=[[[64.6,53],[61.6,63.4]],[[80.4,20],[83.4,9.6]]]

/** Shrubs strewn over a bed, low at its edge. */
function bushes(k,{loose},r,seed,count,ground){
  const xs=r.map(p=>p[0]),zs=r.map(p=>p[1]),inside=clearOf([r]),edge=r.map((p,i)=>[p,r[(i+1)%r.length]]);let n=0
  for(let j=0;j<count*6&&n<count;j++){
    const x=Math.min(...xs)+some(j,seed)*(Math.max(...xs)-Math.min(...xs)),z=Math.min(...zs)+some(j,seed+4)*(Math.max(...zs)-Math.min(...zs));if(!inside(x,z)||clearOf(PATHS)(x,z)||STAIRS.some(([a,b])=>Math.hypot(x-(a[0]+b[0])/2,z-(a[1]+b[1])/2)<6.6))continue
    const d=Math.min(...edge.map(([a,b])=>{const e=[b[0]-a[0],b[1]-a[1]],t=Math.max(0,Math.min(1,((x-a[0])*e[0]+(z-a[1])*e[1])/(e[0]**2+e[1]**2||1)));return Math.hypot(a[0]+e[0]*t-x,a[1]+e[1]*t-z)}));if(d<1.4)continue;n++
    const y=ground(x,z)-.1,s=.8+some(j,9)*1,h=d<3?1:1.5+some(j,4)*1.6;loose(['#6a8850','#7d9a58','#5f7f4c','#94a35f','#86666a'][Math.floor(some(j,7)*4.25)],LEAVES,()=>{k.cone(x,z,s*.75,s,y,y+h*.35,8,{under:false,over:false});k.cone(x,z,s,s*.8,y+h*.35,y+h*.7,8,{under:false,over:false});k.cone(x,z,s*.8,s*.2,y+h*.7,y+h,8,{under:false})})
  }
}

/** Clipped limes around the square, beds beside the ramp, the oval lawn that begins the long view to the Beaux Monts. */
function garden(k,m,o,t,ground){
  const {loose}=m
  k.using(story(['Square','Schlossplatz'],['Limes clipped into hollow squares frame the place in front of the palace.','Zu hohlen Vierecken geschnittene Linden rahmen den Platz vor dem Schloss.']),()=>{
    for(const [i,[ring,hole,top]] of LIMES.entries()){
      const c=ring.reduce((a,p)=>[a[0]+p[0]/ring.length,a[1]+p[1]/ring.length],[0,0]),y=ground(...c);loose(LIME,LEAVES,()=>k.solid(ring,y+2.3,top,{holes:hole?[hole]:[]}));loose('#64814d',LEAVES,()=>{for(const f of facesOf(out(ring)))for(let u=.8;u<f.long;u+=2.6){const [x,z]=f.at(u,-.1),b=y+2.5+some(u*3+i)*(top-y-3.6);k.cone(x,z,.75,.12,b,b+1,5)}})
      loose('#6d604e',PLAIN,()=>{for(const f of facesOf(out(ring)))for(let u=2;u<f.long-1;u+=4.4){const [x,z]=f.at(u,-1.6);k.cone(x,z,.16,.13,ground(x,z)-.3,y+2.6,5,{under:false,over:false})}})
    }
    // Stone posts with chains before the court.
    const f=face([-93,72],[-62,108]);for(let i=0;i<13;i++){const [x,z]=f.at(i*f.long/12),y=ground(x,z);k.using({ink:WORN,kind:PLAIN},()=>k.cone(x,z,.26,.22,y-.3,y+.95,9));if(i&&i!==6&&i!==7)loose('#5b4a40',IRON,()=>{const p=j=>spotAt(f,(i-1+j/4)*f.long/12,ground(...f.at((i-1+j/4)*f.long/12))+.85-Math.sin(j/4*Math.PI)*.4);for(let j=0;j<4;j++)k.beam(p(j),p(j+1),.06)})}
  })
  k.using(story(['Ramp and long view','Rampe und Sichtachse'],['The ramp leads down to the garden between beds of shrubs. In line with it a broad opening was cut through the trees on the hill of Beaux Monts, so that the palace looks out into the forest.','Die Rampe führt zwischen Strauchbeeten in den Garten hinab. In ihrer Verlängerung wurde eine breite Schneise durch die Bäume auf dem Hügel der Beaux Monts geschlagen, damit der Blick vom Schloss bis in den Wald reicht.']),()=>{
    for(const [i,r] of WEDGES.entries()){
      const edge=facesOf(out(r));bushes(k,m,r,i+1,135,ground)
      for(const f of edge){const c=Math.max(1,Math.round(f.long/5));for(let j=0;j<c;j++){const a=j*f.long/c,b=(j+1)*f.long/c,h=ground(...f.at((a+b)/2,-.5));if(STAIRS.some(([p,q])=>Math.hypot(f.at(a)[0]-(p[0]+q[0])/2,f.at(a)[1]-(p[1]+q[1])/2)<8))continue;loose('#6f9148',LEAVES,()=>k.solid([f.at(a,-.1),f.at(b,-.1),f.at(b,-1.2),f.at(a,-1.2)],h-.6,h+.2,{under:false}))}}
    }
    for(const [x,z,b] of [[153,46,110],[139,80,100]]){const y=ground(x,z);k.using({ink:STONE,kind:ASHLAR},()=>k.box(frame(x,z,b),1.3,1.3,y-.5,y+1.8));loose(TRIM,PLAIN,()=>k.box(frame(x,z,b),1.6,1.6,y+1.75,y+1.95));m.figure(x,y+1.95,z,2,{ink:'#efeadd',turn:b,n:9})}
  })
}

/** The rose garden: a round basin, a lawn, rings of box and rows of roses. */
function roses(k,m,o,t,ground){
  const {loose}=m,[x,z]=Q.P(0,0),y=ground(x,z),inside=clearOf([ROSES])
  k.using(story(['Rose garden','Rosengarten'],['Beds edged with box lie in rings and rows around a basin with a fountain. Standard roses grow in them.','Von Buchs gefasste Beete liegen in Ringen und Reihen um ein Becken mit Springbrunnen. Darin wachsen Hochstammrosen.']),()=>{
    k.using({ink:WORN,kind:ASHLAR},()=>k.solid(round(x,z,2.9,28),y-.5,y+.5,{holes:[round(x,z,2.3,28)]}));k.water(round(x,z,2.4,28),y+.28);loose('#eef3f4',PLAIN,()=>{for(let i=0;i<6;i++)k.beam([x,y+.3,z],[x+Math.cos(i*1.05)*.3,y+2.3+(i%2)*.3,z+Math.sin(i*1.05)*.3],.07)})
    loose('#87a653',LEAVES,()=>{for(let i=0;i<5;i++){const q=Q.box(3.6+i*2.7,-5,6.3+i*2.7,5);k.solid(q,y-.6,Math.max(...q.map(c=>ground(...c)))+.12,{under:false})}})
    /** A bed: box around it, earth and flowers within. */
    let n=0;const bed=r=>{if(!r.every(p=>inside(...p)))return;const h=ground(...r[0]);loose(BOX,LEAVES,()=>{for(const f of facesOf(out(r)))k.solid([f.at(0),f.at(f.long),f.at(f.long,-.3),f.at(0,-.3)],h-.3,h+.42,{under:false})});loose('#8b7355',PLAIN,()=>k.lid(r,h+.1));const c=facesOf(out(r)).sort((a,b)=>b.long-a.long)[0];for(let u=.9;u<c.long-.4;u+=1.5){const [a,b]=c.at(u,-.75);n++;if(n%3===0){loose('#6d5a43',PLAIN,()=>k.cone(a,b,.04,.04,h,h+1.2,3,{under:false,over:false}));loose('#53783a',LEAVES,()=>k.cone(a,b,.38,.2,h+1.1,h+1.7,6));loose(['#f3e6e4','#e2a7b2','#d9705f'][n%9/3|0],PLAIN,()=>k.cone(a,b,.3,.1,h+1.6,h+1.8,5))}else loose(['#5f8740','#8aa04c','#d58fa0'][n%3],LEAVES,()=>k.cone(a,b,.45,.15,h+.1,h+.75,6))}}
    const at=(a,r)=>[x+Math.sin(a/57.2958)*r,z-Math.cos(a/57.2958)*r];for(const [r0,r1,c] of [[4.2,5.8,8],[7,8.8,10],[10,12,12],[13.4,15.2,12],[16.8,18.6,12],[20.4,22.2,12],[24,25.8,12]])for(let i=0;i<c;i++){const a=126+i*188/c,b=a+188/c-60/r0;bed([at(a,r0),at((a+b)/2,r0),at(b,r0),at(b,r1),at((a+b)/2,r1),at(a,r1)])}
    for(const s of [-1,1])for(let i=0;i<4;i++)for(let j=0;j<3;j++){const v=s*(6.4+i*2.6);bed(Q.box(1+j*6,Math.min(v,v+s*1.5),6+j*6,Math.max(v,v+s*1.5)))}
    // The railing with gilded points towards the terrace.
    const f=face([71.4,-112.6],[85.4,-153]);loose('#2f4a50',IRON,()=>{for(const h of [.3,1.9])k.beam(spotAt(f,0,ground(...f.at(0))+h),spotAt(f,f.long,ground(...f.at(f.long))+h),.06);for(let u=0;u<f.long;u+=.45)k.beam(spotAt(f,u,ground(...f.at(u))-.1),spotAt(f,u,ground(...f.at(u))+2.2),.045)});loose('#d3a83f',IRON,()=>{for(let u=0;u<f.long;u+=.45)k.cone(...f.at(u),.06,.005,ground(...f.at(u))+2.2,ground(...f.at(u))+2.5,4,{under:false})})
  })
}

export const castle=surveyed({
  id:'compiegne',name:['Palace of Compiègne','Schloss Compiègne'],place:['France','Frankreich'],spot:[2.83118,49.41919],zero:46,survey:250,office:'fr',fields:0,park:60,reach:250,woods:[200,.1],themes:[['5',['Neoclassicism','Klassizismus']]],
  clear:clearOf([...BARE,SQUARE,TERRACE,ROSES,...WEDGES,...LIMES.map(l=>l[0]),[[66,-70],[73,-73],[95,-128],[86,-130]]]),
  level:[[YARD,-.5],...STAIRS.map(([a,b])=>{const f=face(a,b);return [[f.at(-.2,2.6),f.at(f.long+.2,2.6),f.at(f.long+.2,-2.6),f.at(-.2,-2.6)],(x,z,y)=>Math.min(y,4.6-3.1*Math.max(0,Math.min(1,((x-a[0])*f.d[0]+(z-a[1])*f.d[1])/f.long)))]}),[FOOT,(x,z,y)=>Math.min(y,1.9)],[FOOT2,(x,z,y)=>Math.min(y,2)],[FLAT,(x,z,y)=>Math.max(5.25,Math.min(5.45,y))]],
  look:{loose:true,wall:['#e6dcc6',6],trim:'#e6dfcf',eaves:.2,finial:0,windows:null,parts:[]},
  more,
  about:['The ground, trees and houses around and the heights of roofs, court and terrace come from the laser survey of the French mapping agency, the outline of the palace from OpenStreetMap. The fronts to the square, the main court, the colonnade and the garden front are drawn after photographs, window by window, to about half a metre. The rose garden and the terrace follow the aerial picture. Estimated are the inner courts, the street sides, the number of windows on parts of the northern and southern ends, the roofs in detail and the chimneys. Sculpture and ornament are simplified, and the inside is not shown.','Gelände, Bäume und Häuser ringsum sowie die Höhen von Dächern, Hof und Terrasse stammen aus der Laservermessung des französischen Kartenamts, der Umriss des Schlosses aus OpenStreetMap. Die Fronten zum Platz, der Ehrenhof, die Kolonnade und die Gartenfront sind Fenster für Fenster nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Rosengarten und Terrasse folgen dem Luftbild. Geschätzt sind die Innenhöfe, die Straßenseiten, die Zahl der Fenster an Teilen des Nord- und Südendes, die Einzelheiten der Dächer und die Kamine. Skulpturen und Schmuck sind vereinfacht, das Innere fehlt.'],
  stages:[[2026,['Today','Heute'],['The palace of Louis XV and Napoleon, today a national museum.','Das Schloss Ludwigs XV. und Napoleons, heute ein Nationalmuseum.']]],
  home:[[-4,6,30],222,24,215],cover:[[-10,8,34],226,20,170],mini:{view:[[0,2,10],222,34,290],foot:-6},
  sights:[[['Main court','Ehrenhof'],[-14,7,36],230,9,58],[['Front to the square','Front zum Platz'],[-46,8,64],229,9,96],[['Colonnade and gate','Kolonnade und Tor'],[-54,4,72],215,4,26],[['Garden front','Gartenfront'],[46,10,26],109,6,68,null,[140,38]],[['Portico to the garden','Säulenvorbau am Garten'],[46,12,26],135,2,32,null,[140,38]],[['Terrace and stairs','Terrasse und Treppe'],[54,7,66],128,14,48,null,[150,40]],[['Rose garden','Rosengarten'],[64,6,-146],150,22,44],[['Triangle from above','Dreieck von oben'],[-4,2,4],130,52,250]],
  story:[['Louis XV had an older royal house replaced. Ange-Jacques Gabriel drew the plans in 1751, and the new palace was finished about forty years later.','Ludwig XV. ließ ein älteres Königshaus ersetzen. Ange-Jacques Gabriel zeichnete 1751 die Pläne, rund vierzig Jahre später war das neue Schloss fertig.'],
    ['In 1807 Napoleon I ordered the palace to be fitted out again. The architect Louis-Martin Berthault led the works and turned the garden into an English park linked with the forest. On 27 March 1810 Napoleon received Marie-Louise of Austria here.','1807 ließ Napoleon I. das Schloss neu einrichten. Der Architekt Louis-Martin Berthault leitete die Arbeiten und machte aus dem Garten einen englischen Park, der in den Wald übergeht. Am 27. März 1810 empfing Napoleon hier Marie-Louise von Österreich.'],
    ['In 1832 Leopold I, King of the Belgians, married Princess Louise of Orléans here. From 1856 the court of Napoleon III spent the autumn at Compiègne and invited its guests in groups, the famous series.','1832 heiratete hier Leopold I., König der Belgier, Prinzessin Louise von Orléans. Ab 1856 verbrachte der Hof Napoleons III. den Herbst in Compiègne und lud seine Gäste in Gruppen ein, den berühmten Séries.']],
  sources:[['Fondation Napoléon: Musée national du château de Compiègne','https://www.napoleon.org/magazine/lieux/musee-national-du-chateau-de-compiegne-les-appartements-historiques'],['Fondation Napoléon: Les aménagements du palais de Compiègne sous le Premier Empire','https://www.napoleon.org/histoire-des-2-empires/articles/les-amenagements-du-palais-de-compiegne-sous-le-premier-empire']]
})
