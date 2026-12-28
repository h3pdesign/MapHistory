import {inValley} from './valley.js'
import town from './towns/weissenfels.js'
import {roofer} from './roofs.js'
import {carpenter,F,spot} from './timber.js'
import {scrollwork} from './scrollwork.js'
import {arc,DARK,GLASS,IRON,PAVING,PLAIN,PLASTER,RUBBLE,SLATE,TILES,within} from './kit.js'

// Neu-Augustusburg in axes of its own: u runs from the court side of the west wing to the gate in the east, v to the south, in metres.
// The plan is that of the map of today; heights and windows are read from photographs against it. Level 0 is the court, about 130 m above the sea.
const WHITE={wall:'#ebebec',trim:'#d9dbdf',wood:'#b98446'},OCHRE={wall:'#d3b082',trim:'#c0917a',wood:'#b98a62'},ROOF='#6b717b',COPPER='#a3cdb9',GREEN='#5f8f7e',GOLD='#d9ab35',BLUE='#2450a0',ROCK='#b3a288',STONE='#c9bda6'
const C=.94224,S=.33495,L=(u,v)=>[-41.9+u*C+v*S,13-u*S+v*C],own=(x,z)=>[(x+41.9)*C-(z-13)*S,(x+41.9)*S+(z-13)*C],at=(u,v,y)=>{const [x,z]=L(u,v);return [x,y,z]},box=(a,b,c,d)=>[L(a,c),L(b,c),L(b,d),L(a,d)]
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),line=(a,b,n)=>Array.from({length:n},(_,i)=>a+(b-a)*i/(n-1))
/** A front that looks n, s, e or w, from a to b along its axis, at c on the other one. of: its own metres for a place. */
const W=(d,a,b,c)=>{const f=d==='n'?F(L(b,c),L(a,c)):d==='s'?F(L(a,c),L(b,c)):d==='e'?F(L(c,b),L(c,a)):F(L(c,a),L(c,b));f.of=q=>d==='n'||d==='e'?b-q:q-a;return f}
const E=18.2,TOP=29.3,MID=28

// The hilltop inside its old walls, the garden terraces below it to the north-west and the road on the south side.
const HILL=[[-84,-4],[-82.7,-19],[-68.1,-28.6],[-60.8,-29.8],[-29.1,-30.9],[-20,-42],[30,-55],[74.6,-46],[75.3,-52.8],[82.9,-54.3],[88.7,-53.9],[94.1,-51.9],[97.6,-49.5],[115,-22.7],[132.2,4.2],[142.6,33.6],[147,39],[136.5,42],[95.2,44.1],[84,58],[74.9,59.2],[50.8,61.8],[38.1,57.1],[17,50],[-18,47],[-32,38],[-43,22],[-84,20]]
const gap=(u,v)=>{let d=1e9;HILL.forEach(([a,b],i)=>{const [c,e]=HILL[(i+1)%HILL.length],t=clamp(((u-a)*(c-a)+(v-b)*(e-b))/((c-a)**2+(e-b)**2));d=Math.min(d,Math.hypot(u-a-t*(c-a),v-b-t*(e-b)))});return within(HILL,u,v)?-d:d}
const lawn=(u,v)=>v>38?-2.4*clamp((v-38)/4)*clamp((92-u)/18):u<-24?-1*clamp((-24-u)/6):0
const terraced=(u,v)=>v<8?clamp((-20-u)/9):0
/** Where walls hold the hill, the land already falls behind them, and a strip of lawn covers the gap: the model of the land is too coarse for an upright step. */
const walled=(u,v)=>u<-29&&v<-2||u>76&&v<3||u>32&&u<84&&v>50
function land(x,z,n){
  const [u,v]=own(x,z),d=gap(u,v)+(walled(u,v)?2.4:0);if(d<=0)return lawn(u,v)
  const drop=!walled(u,v)?0:v>30?2.4:3.4
  const slope=clamp(n,-drop-d*.55-d*d*.004,-drop*clamp(1-d/40)+d*.12),t=d<17?terraced(u,v):0
  return slope+((d<8?-6-d*.1:-10.5-(d-8)*.12)-slope)*t
}

function more(k,ground,p){
  const m=carpenter(k,{stone:WHITE.trim,trim:WHITE.trim,roof:ROOF,dark:'#3b3a38'}),{loose,block,arch,balustrade,pane}=m,{up}=roofer(k,m,{ink:ROOF}),{u:use,item,wall,brow}=scrollwork(k,m,ground,{wall:WHITE.wall,trim:WHITE.trim,tile:'#a4573f',slate:ROOF})
  const slate=(...faces)=>use({ink:ROOF,kind:SLATE,loose:'roof'},()=>faces.forEach(f=>{const q=f.map(c=>at(...c));for(let i=2;i<q.length;i++)up([q[0],q[i-1],q[i]])}))
  /** The frame, sill and flat hood that all windows of the upper floors share; kind 1 a gable, 2 a low arch instead of the hood. */
  const hood=(f,c,y,h,o,kind=0)=>loose(o.trim,PLAIN,()=>{const t=y+h;block(f,c-1.02,c+1.02,y-.42,y-.24,.2);if(!kind){block(f,c-.86,c+.86,t+.22,t+.62,.07);block(f,c-1.06,c+1.06,t+.62,t+.82,.3)}else{block(f,c-1.1,c+1.1,t+.4,t+.55,.26);const n=kind===2?6:2,q=i=>{const s=-1+2*i/n;return spot(f,c+s*1.1,.12,t+.6+(kind===2?.42*(1-s*s):.55*(1-Math.abs(s))))};for(let i=0;i<n;i++)k.beam(q(i),q(i+1),.28,.13)}})
  const light=(f,c,y,h,o,w=1.2)=>pane(f,c,y,w,h,{ink:o.trim,frame:.2,deep:.26,bars:[2,h>2.3?4:3,o.wood]})
  /** Rough blocks around a window of the ground floor. */
  const rough=(f,c,y,w,h,o)=>loose(o.trim,PLAIN,()=>{for(let i=0;i<5;i++)for(const s of [-1,1]){const l=i%2?.5:.34,a=c+s*w/2,b=a+s*l;block(f,Math.min(a,b),Math.max(a,b),y+h*i/5+.02,y+h*(i+1)/5-.03,.07)}block(f,c-w/2-.4,c+w/2+.4,y+h,y+h+.42,.07);block(f,c-w/2-.36,c+w/2+.36,y-.22,y-.04,.16)})
  const door=(f,c,o,w=1.35,h=3)=>{rough(f,c,.3,w,h,o);loose('#b27a36',PLAIN,()=>{for(const y of [.55,1.35])for(const s of [-1,1])block(f,c+s*.3-.22,c+s*.3+.22,y,y+.6,-.2,-.3);block(f,c-w/2,c+w/2,2.35,2.47,-.16,-.3)});loose(STONE,PLAIN,()=>{block(f,c-1.1,c+1.1,-.3,.14,.9);block(f,c-.9,c+.9,.14,.3,.5)});return [[f.at(c),.3,'rect',w,h,.3,'door']]}
  /** Bands between the storeys and the cornice under the roof. */
  const bands=(f,o,y1=E)=>loose(o.trim,PLAIN,()=>{block(f,-.05,f.long+.05,-.3,.62,.1);for(const y of [6.3,12.3]){block(f,-.1,f.long+.1,y,y+.2,.1);block(f,-.22,f.long+.22,y+.32,y+.6,.3)}if(y1===E){block(f,-.1,f.long+.1,17.1,17.28,.1);block(f,-.3,f.long+.3,17.6,17.85,.32);block(f,-.55,f.long+.55,17.85,E,.58)}})
  /** The strip of dressed stone at an end of a front: rough below, smooth above, a capital with two scrolls under the roof. */
  const strip=(f,a,b,o)=>loose(o.trim,PLAIN,()=>{
    for(let y=.7,i=0;y<5.9;y+=.52,i++){const e=i%2?.16:0;block(f,a+(a<.3?0:e),b-(b>f.long-.3?0:e),y,y+.46,i%2?.1:.17)}
    for(const [y0,y1] of [[6.95,11.9],[12.95,16.2]]){for(let y=y0;y<y1-.3;y+=.55)block(f,a,b,y,y+.5,.12);block(f,a-.06,b+.06,y0,y0+.22,.18)}
    block(f,a-.08,b+.08,11.9,12.12,.2);block(f,a-.05,b+.05,16.25,16.5,.2);block(f,a-.16,b+.16,16.78,17,.3);for(const e of [a,b])block(f,e-.2,e+.2,16.42,16.8,.32)
  })
  /** Three storeys with windows at us. doors: places of doors; panels: the wall between the windows stands out; ends: strips left and right. */
  const storeys=(f,us,o,{doors=[],panels=false,ends=[1,1],blind=()=>false,hoods=()=>0,low=us}={})=>{
    const ops=[...low.flatMap(c=>doors.includes(c)?door(f,c,o):(rough(f,c,1.62,1.2,2.43,o),pane(f,c,1.62,1.2,2.43,{frame:0,ink:o.trim,deep:.26,bars:[2,4,o.wood]}))),...us.flatMap((c,i)=>[[7.85,2.35],[13.8,2.2]].flatMap(([y,h],j)=>{hood(f,c,y,h,o,hoods(i,j));return light(f,c,y,h,o)}))]
    wall(f,E,ops,{ink:o.wall});bands(f,o);if(ends[0])strip(f,.02,1.08,o);if(ends[1])strip(f,f.long-1.08,f.long-.02,o)
    if(panels)loose(o.wall,PLASTER,()=>{for(let i=1;i<us.length;i++){const g=Math.abs(us[i]-us[i-1]),c=(us[i]+us[i-1])/2,w=(g-2.5)/2;if(w>.2&&g<5)for(const [a,b] of [[.7,6.2],[7,12.2],[13,17]])block(f,c-w,c+w,a,b,.06)}})
  }
  /** A dormer clad in slate with louvres: c its middle along the front, y its foot, slope: how steep the roof behind it is. */
  const dormer=(f,c,y=19.35,slope=1.13)=>{const g=f.part(0,f.long,-(y-E)/slope+.75),w=.88,t=y+1.35,q=(a,o,h)=>spot(g,c+a,o,h),deep=2.7
    use({ink:ROOF,kind:SLATE,loose:'roof'},()=>{block(g,c-w,c+w,y-.9,t,0,-1.6);k.polygon([q(-w,0,t),q(w,0,t),q(0,0,t+.62)]);for(const s of [-1,1])up([q(s*(w+.22),.25,t-.14),q(0,.25,t+.68),q(0,-deep,t+.68),q(s*(w+.22),-deep*.62,t-.14)])})
    loose('#33363c',PLAIN,()=>{for(const s of [-1,1])k.beam(q(s*(w+.22),.24,t-.12),q(0,.24,t+.7),.1,.12);block(g,c-w-.12,c+w+.12,y-.06,y+.04,.1)});loose('#6d4a34',DARK,()=>block(g,c-.42,c+.42,y+.2,y+1.2,.04));loose('#3d2b20',PLAIN,()=>{for(let v=y+.3;v<y+1.15;v+=.18)block(g,c-.42,c+.42,v,v+.06,.07)})}
  const stack=(u0,v0,y1=TOP+.9,ink='#d8d3c8',s=.52)=>{use({ink,kind:PLASTER,loose:'roof'},()=>k.solid(box(u0-s,u0+s,v0-s*.8,v0+s*.8).reverse(),TOP-3.2,y1));loose('#b3aea4',PLAIN,()=>k.solid(box(u0-s*1.12,u0+s*1.12,v0-s*.95,v0+s*.95).reverse(),y1,y1+.16))}
  const COURT=Array.from({length:22},(_,i)=>1.8+i*3.55)

  /** The two long wings mirror each other but for their outer projections. s: -1 north, 1 south; in: court front, out: outer front. */
  function wing(s,o){
    const inn=s<0?-20:18.9,out=s<0?-38:37.5,mid=(inn+out)/2,A=s<0?'s':'n',B=s<0?'n':'s'
    // Court front: thirteen axes, five in the middle part that stands out a little, four beyond.
    const step=inn-s*.35,parts=[[0,46.15,COURT.slice(0,13),inn,[0,0]],[46.15,63.95,COURT.slice(13,18),step,[1,1]],[63.95,78.2,COURT.slice(18),inn,s<0?[0,1]:[1,0]]]
    parts.forEach(([a,b,us,c,ends],i)=>{const f=W(A,a,b,c),q=us.map(f.of);if(s>0)q.reverse()
      storeys(f,q,o,{panels:true,ends,doors:i===1?[]:(i?[COURT[20]]:s<0?[COURT[1],COURT[4],COURT[11]]:[COURT[2],COURT[10]]).map(f.of),low:i===1?q.filter(e=>Math.abs(e-f.of(COURT[15]))>1):q})})
    for(const [d,c] of [[s<0?'w':'w',46.15],['e',63.95]]){const f=W(d,Math.min(inn,step),Math.max(inn,step),c);wall(f,E,[],{ink:o.wall})}
    chapel(W(A,46.15,63.95,step),COURT[15],s,o)
    // End towards the forecourt.
    const e=W('e',Math.min(inn,out),Math.max(inn,out),78.2),q=line(2.35,e.long-2.35,6);storeys(e,q,o);dormer(e,e.long/2,20.1,.7)
    // Outer front, broken by the projection.
    const cut=s<0?[40,66.4]:[38,62],f=W(B,-19,cut[0],out),g=W(B,cut[1],78.2,out),many=(a,b,n)=>line(a+2.4,b-2.4,n)
    for(const [h,l] of [[f,many(-19,cut[0],s<0?16:15)],[g,many(cut[1],78.2,s<0?3:4)]]){const r=l.map(h.of).sort((a,b)=>a-b);storeys(h,r,o,{ends:s<0?(h===f?[0,1]:[1,0]):(h===f?[1,0]:[0,1])})}
    if(s<0){
      const a=W('n',40,66.4,-43),b=W('n',45.3,60.6,-49.8);storeys(b,[2.9,7.65,12.4],o);for(const [x0,x1] of [[40,45.3],[60.6,66.4]]){const h=W('n',x0,x1,-43);storeys(h,[h.long/2],o,{ends:x0===40?[0,1]:[1,0]})}
      for(const [d,x,v0,v1] of [['w',40,-43,-38],['e',66.4,-43,-38],['w',45.3,-49.8,-43],['e',60.6,-49.8,-43]]){const h=W(d,v0,v1,x);storeys(h,[h.long/2],o,{ends:[0,0]})}
      slate([[39.4,-43.6,E],[67,-43.6,E],[62.5,-34.6,22.7],[43.9,-34.6,22.7]],[[39.4,-43.6,E],[39.4,-38,E],[43.9,-34.6,22.7]],[[67,-43.6,E],[67,-38,E],[62.5,-34.6,22.7]])
      slate([[44.7,-50.4,E],[61.2,-50.4,E],[53,-42.2,22.5]],[[44.7,-50.4,E],[53,-42.2,22.5],[53,-34.5,22.5],[44.7,-42.6,E]],[[61.2,-50.4,E],[53,-42.2,22.5],[53,-34.5,22.5],[61.2,-42.6,E]])
    }else{
      const b=W('s',38,62,49.5);storeys(b,line(2.6,21.4,6),o);for(const [d,x] of [['w',38],['e',62]]){const h=W(d,37.5,49.5,x);storeys(h,line(2.6,9.4,3),o,{ends:d==='w'?[0,1]:[1,0]})}
      slate([[37.4,50.1,E],[62.6,50.1,E],[50,38,25.6]],[[37.4,50.1,E],[50,38,25.6],[50,31.4,25.6],[37.4,37.9,E]],[[62.6,50.1,E],[50,38,25.6],[50,31.4,25.6],[62.6,37.9,E]])
    }
    const i=inn-s*.6,x=out+s*.6,j=mid-s*1.1
    slate([[.6,i,E],[78.8,i,E],[62.5,mid,TOP],[-8.2,mid,TOP],[-9.5,j,MID]],[[-19.6,x,E],[78.8,x,E],[62.5,mid,TOP],[-8.2,mid,TOP]],[[78.8,i,E],[78.8,x,E],[62.5,mid,TOP]])
    loose('#565c66',PLAIN,()=>k.beam(at(-8.2,mid,TOP+.03),at(62.5,mid,TOP+.03),.34,.16))
    const n=W(A,0,78.2,inn);for(let t=0;t<10;t++)dormer(n,n.of(5.35+t*7.1));for(const t of s<0?[-8,8,24,33,73]:[-6,10,26,70])dormer(W(B,-19,78.2,out),W(B,-19,78.2,out).of(t))
    if(s<0)for(const t of [3,13,23,34,49,63])stack(t,mid+1.2);else{for(const t of [6,20,52,66])stack(t,mid-1.2);stack(38,mid-1,TOP+2.6,'#8f6c4f',1);loose('#5c5a58',IRON,()=>{for(const y of [TOP+2.75,TOP+3.6])for(const [a,b,c,d] of [[-1.5,-1.3,1.5,-1.3],[1.5,-1.3,1.5,1.3],[1.5,1.3,-1.5,1.3],[-1.5,1.3,-1.5,-1.3]])k.beam(at(38+a,mid-1+b,y),at(38+c,mid-1+d,y),.07,.07)})}
  }
  /** The doorway in the middle of a wing: the one to the chapel has a round gable, the one opposite columns. */
  function chapel(f,where,s,o){
    const c=f.of(where),d=s<0?.35:1
    loose(o.trim,PLAIN,()=>{block(f,c-1.95,c+1.95,-.3,.3,d+.7);block(f,c-1.75,c-1,.3,1.3,d);block(f,c+1,c+1.75,.3,1.3,d);block(f,c-2,c+2,4.5,5.2,d+.12);block(f,c-2.15,c+2.15,5.2,5.42,d+.35)
      for(const e of [-1.38,1.38])if(s>0){const [x,z]=f.at(c+e,.62);k.cone(x,z,.34,.27,1.3,4.1,12,{under:false,over:false});k.cone(x,z,.28,.4,4.1,4.5,10)}else block(f,c+e-.28,c+e+.28,1.3,4.5,d)
      const q=i=>{const t=-1+i/4;return spot(f,c+t*2.05,d*.5,5.5+(s<0?1.05*(1-t*t):.95*(1-Math.abs(t))))};for(let i=0;i<8;i++)k.beam(q(i),q(i+1),d+.35,.2);if(s<0)block(f,c-.55,c+.55,5.6,7.2,.22)})
    loose('#a8712f',PLAIN,()=>{block(f,c-.95,c+.95,.3,3.4,.05);block(f,c-.95,c+.95,3.5,4.4,.03)});loose('#8a5a22',PLAIN,()=>{for(const e of [-.47,.47])for(const y of [.55,1.5,2.45])block(f,c+e-.32,c+e+.32,y,y+.72,.09);block(f,c-.02,c+.02,.3,3.4,.1)});loose('#3a4249',GLASS,()=>{for(const e of [-.46,.46])block(f,c+e-.38,c+e+.38,3.58,4.3,.06)})
  }

  /** A shallow niche with a round top. */
  const niche=(f,c,y,w,h)=>{loose('#c9cbcf',PLAIN,()=>k.polygon([spot(f,c-w/2,.03,y),spot(f,c+w/2,.03,y),...Array.from({length:9},(_,i)=>spot(f,c+Math.cos(i*Math.PI/8)*w/2,.03,y+h-w/2+Math.sin(i*Math.PI/8)*w/2))]));loose(WHITE.trim,PLAIN,()=>{arch(f,c,y,y+h-w/2,w/2,.14,.12,8);block(f,c-w/2-.2,c+w/2+.2,y-.18,y,.2)})}

  function west(){
    const n=W('e',-20,-5.9,0),s=W('e',5.9,18.9,0),nv=[-18.1,-14.6,-11.1,-7.6].map(n.of).reverse(),sv=[7.6,10.9,14.4,17.6].map(s.of).reverse()
    storeys(n,nv,WHITE,{panels:true,ends:[0,0]})
    // South of the tower one axis is white like the rest, the others still wait for their restoration.
    const a=W('e',5.9,9.2,0),b=W('e',9.2,18.9,0);storeys(a,[a.of(7.6)],WHITE,{ends:[0,0]});storeys(b,[10.9,14.4,17.6].map(b.of).reverse(),OCHRE,{ends:[0,0]});dormer(n,n.of(-9.4),20);dormer(b,b.of(9.9),20)
    // Garden front with eyebrow dormers.
    const g=W('w',-38,-5.9,-19),h=W('w',5.9,37.5,-19),slope=[E,MID,9.8];storeys(g,line(2.5,30,9),WHITE,{ends:[1,0]});storeys(h,line(2,29,9),OCHRE,{ends:[0,1]})
    for(const [f,c] of [[g,11],[g,25],[h,7],[h,20]])brow(f,c,20.3,slope,2.3,1.15,ROOF)
    slate([[-19.6,-38.6,E],[-19.6,38.1,E],[-8.2,28.2,TOP],[-9.5,27.1,MID],[-9.5,-27.9,MID],[-8.2,-29,TOP]]);slate([[.6,-19.4,E],[.6,18.3,E],[-9.5,27.1,MID],[-9.5,-27.9,MID]]);loose('#565c66',PLAIN,()=>k.beam(at(-9.5,-27.9,MID+.03),at(-9.5,27.1,MID+.03),.34,.16))
    for(const v of [-19,-10.5,10,17.5])stack(-9.5,v,MID+1.3)
  }

  const T=28.5
  function tower(){
    const e=W('e',-5.9,5.9,.5),w=W('w',-5.9,5.9,-19.5),vs=[-3.6,0,3.6],high=[-3.35,0,3.35]
    // Above the roof: two rows of windows between tall pilasters with leafy capitals.
    const upper=(f,us)=>us.flatMap(c=>[[19.55,1.95],[23.95,1.95]].flatMap(([y,h])=>{loose(WHITE.trim,PLAIN,()=>{block(f,c-.82,c+.82,y+h+.2,y+h+.34,.12);block(f,c-.92,c+.92,y-.4,y-.24,.16)});return light(f,c,y,h,WHITE,1.1)}))
    const pilaster=(f,c)=>loose(WHITE.trim,PLAIN,()=>{block(f,c-.62,c+.62,18.75,19.2,.24);block(f,c-.5,c+.5,19.2,25.35,.14);block(f,c-.56,c+.56,25.35,25.5,.22);for(const [y,g,o] of [[25.5,.46,.2],[25.9,.54,.28]])for(let i=-1;i<2;i++){block(f,c+i*g*.72-.16,c+i*g*.72+.16,y,y+.42,o,-.05,o-.06)}for(const s of [-1,1])block(f,c+s*.52-.16,c+s*.52+.16,26.3,26.68,.38);block(f,c-.72,c+.72,26.68,26.86,.36)})
    const crown=f=>loose(WHITE.trim,PLAIN,()=>{block(f,-.1,f.long+.1,26.86,27.1,.2);block(f,-.05,f.long+.05,27.2,27.34,.16);block(f,-.3,f.long+.3,27.85,28.1,.34);block(f,-.62,f.long+.62,28.1,T,.66);block(f,-.1,f.long+.1,18.5,18.75,.14)})
    for(const f of [e,w]){
      const us=vs.map(f.of).sort((a,b)=>a-b),front=f===e,low=front?[]:[us[0],us[2]].flatMap(c=>(rough(f,c,1.62,1.2,2.43,WHITE),pane(f,c,1.62,1.2,2.43,{frame:0,deep:.26,ink:WHITE.trim,bars:[2,4,WHITE.wood]})))
      wall(f,T-.2,[...low,[f.at(f.long/2),.12,'round',front?2.7:1.9,front?4.35:3.7,front?.75:.5,'dark'],...us.flatMap((c,i)=>[[7.85,2.35],[13.8,2.2]].flatMap(([y,h],j)=>{hood(f,c,y,h,WHITE,front?j?(i===1?1:2):0:0);return light(f,c,y,h,WHITE)})),...upper(f,high.map(f.of))]);bands(f,WHITE,0);loose(WHITE.trim,PLAIN,()=>{block(f,-.3,f.long+.3,17.6,17.85,.32);block(f,-.55,f.long+.55,17.85,18.4,.58)})
      if(!front){strip(f,.02,1.08,WHITE);strip(f,f.long-1.08,f.long-.02,WHITE);loose('#9b6a35',PLAIN,()=>block(f,f.long/2-.95,f.long/2+.95,.12,2.9,-.3,-.4))}
      for(const v of [-5.2,-1.72,1.72,5.2])pilaster(f,f.of(v));crown(f)
    }
    for(const [d,v] of [['n',-5.9],['s',5.9]]){const f=W(d,-19.5,.5,v);wall(f,T-.2,upper(f,[f.of(-16.9)]).slice(1),{y0:17.4});for(const c of [-18.9,-14.9,-.1])pilaster(f,f.of(c));crown(f)}
    portal(e);for(const [d,v] of [['n',-5.9],['s',5.9]])for(const [a,b] of [[-19.5,-19],[0,.5]])wall(W(d,a,b,v),18)
    // The curved roof, longer than wide, falls to all four sides.
    const shell=(list,[u0,u1,v0,v1],ink,kind)=>use({ink,kind,loose:'roof'},()=>{const r=([a,y,b=a])=>[at(u0+b,v0+a,y),at(u1-b,v0+a,y),at(u1-b,v1-a,y),at(u0+b,v1-a,y)];for(let i=1;i<list.length;i++){const a=r(list[i-1]),b=r(list[i]);for(let j=0;j<4;j++){const q=(j+1)%4;up([a[j],a[q],b[q],b[j]],L((u0+u1)/2,(v0+v1)/2))}}up(r(list.at(-1)))})
    shell([[0,T,0],[.55,T+.35,.6],[.85,T+1,.95],[1.1,T+2,1.35],[1.5,T+3.2,2],[2.1,T+4.3,3],[2.95,T+5.3,4.4],[3.7,T+6,5.8],[4.1,T+6.3,6.8]],[-20.2,1.2,-6.6,6.6],ROOF,SLATE)
    for(const f of [W('e',-2.4,2.4,.15),W('w',-2.4,2.4,-19.15)])clock(f)
    lantern(shell)
  }
  function clock(f){
    const c=2.4,y=31.1,q=(R,t,o)=>spot(f,c+Math.cos(t)*R,o,y+Math.sin(t)*R),n=20
    use({ink:GREEN,kind:PLAIN,loose:'roof'},()=>{block(f,c-1.5,c+1.5,T+.45,y+.6,0,-2.6);k.polygon(Array.from({length:n},(_,i)=>q(1.72,i/n*6.2832,.02)))})
    loose(COPPER,PLAIN,()=>{arch(f,c,y+.5,y+.5,1.62,.3,.4,12);block(f,c-2.35,c+2.35,T+.42,T+.66,.42);for(const s of [-1,1]){block(f,c+s*1.75-.28,c+s*1.75+.28,y+.35,y+.7,.45);k.beam(spot(f,c+s*1.75,.2,y+.4),spot(f,c+s*1.55,.2,y-.7),.3,.26);k.beam(spot(f,c+s*1.55,.2,y-.7),spot(f,c+s*2.1,.2,T+.7),.3,.3)}block(f,c-.3,c+.3,y+2.2,y+2.6,.45)})
    loose(BLUE,PLAIN,()=>k.polygon(Array.from({length:n},(_,i)=>q(1.45,i/n*6.2832,.12))));loose(GOLD,PLAIN,()=>{for(let i=0;i<n;i++)k.beam(q(1.47,i/n*6.2832,.13),q(1.47,(i+1)/n*6.2832,.13),.1,.07);for(let i=0;i<12;i++)k.beam(q(1.02,i*.5236,.15),q(1.32,i*.5236,.15),.12,.04);k.beam(q(.2,-1.35,.18),q(1.15,1.8,.18),.09,.04);k.beam(q(.2,-1,.18),q(.75,2.15,.18),.13,.04)})
  }
  function lantern(shell){
    const u0=-12.65,u1=-6.35,v0=-2.3,v1=2.3,y=T+6.3,t=y+3.55,sides=[['e',v0,v1,u1,2],['w',v0,v1,u0,2],['n',u0,u1,v0,3],['s',u0,u1,v1,3]]
    use({ink:GREEN,kind:PLAIN,loose:'roof'},()=>{k.solid(box(u0-.25,u1+.25,v0-.25,v1+.25).reverse(),y-.7,y+.25);k.solid(box(u0,u1,v0,v1).reverse(),t,t+.45)});loose(GREEN,PLAIN,()=>k.solid(box(u0-.55,u1+.55,v0-.55,v1+.55).reverse(),t+.45,t+.72))
    for(const [d,a,b,c,n] of sides){const f=W(d,a,b,c),e=f.long/n;loose('#7fae9b',PLAIN,()=>{for(let i=0;i<=n;i++){const g=clamp(i*e,.17,f.long-.17);block(f,g-.17,g+.17,y+.25,y+1.05,.1,-.3);const [x,z]=f.at(g,-.1);k.cone(x,z,.15,.12,y+1.05,t-.5,8,{under:false,over:false});k.cone(x,z,.13,.24,t-.5,t-.2,8);block(f,g-.24,g+.24,t-.2,t+.02,.16,-.36)}for(let i=0;i<n;i++)arch(f,(i+.5)*e,t-.75,t-.75,e/2-.32,.16,-.04,8)});loose(GREEN,IRON,()=>{for(const h of [.35,.95])block(f,0,f.long,y+h,y+h+.08,.02,-.06);for(let g=.25;g<f.long;g+=.3)block(f,g-.025,g+.025,y+.4,y+.95,0,-.05)})}
    const [x,z]=L(-9.5,0);loose('#54503f',IRON,()=>{k.cone(x,z,.62,.42,y+1.9,y+2.5,12);k.cone(x,z,.42,.15,y+2.5,y+2.85,12);k.beam(at(u0,0,y+2.95),at(u1,0,y+2.95),.18,.18)})
    const top=t+.72;shell([[0,top],[.25,top+.45,.3],[.7,top+1.05,.95],[1.35,top+1.5,1.9],[1.9,top+1.65,2.8]],[u0-.5,u1+.5,v0-.5,v1+.5],COPPER,PLAIN)
    loose(GREEN,PLAIN,()=>{k.cone(x,z,.5,.3,top+1.6,top+1.95,10);k.cone(x,z,.22,.3,top+1.95,top+2.25,10)});const cy=top+3.2;loose(COPPER,PLAIN,()=>{for(let i=0;i<8;i++){const a=-Math.PI/2+i*Math.PI/8,b=a+Math.PI/8;k.cone(x,z,Math.max(.01,Math.cos(a)),Math.max(.01,Math.cos(b)),cy+Math.sin(a),cy+Math.sin(b),16,{under:false,over:false})}});loose(GOLD,PLAIN,()=>{k.cone(x,z,.05,.03,cy+.95,cy+2.6,5);const f=F(L(-9.5,-.02),L(-8.4,-.4));block(f,.05,.95,cy+1.9,cy+2.4,.02,-.02)})
  }
  /** Before the tower: four pairs of columns carry three balconies. */
  function portal(f){
    const c=f.long/2,M=[-5.1,-2.15,2.15,5.1].map(v=>v+c)
    loose(STONE,PLAIN,()=>{for(const q of M)block(f,q-.78,q+.78,-.3,1.5,1.25);for(const q of [0,3])block(f,Math.min(M[q],c+(q?4.4:-4.4))-.1,Math.max(M[q],c+(q?4.4:-4.4))+.1,-.3,.6,1)})
    loose(WHITE.trim,PLAIN,()=>{for(const q of M){block(f,q-.84,q+.84,1.4,1.62,1.34);for(const e of [-.4,.4]){const [x,z]=f.at(q+e,.82);k.cone(x,z,.38,.32,1.62,1.85,12);k.cone(x,z,.31,.26,1.85,5.1,14,{under:false,over:false});k.cone(x,z,.27,.38,5.1,5.4,12);block(f,q+e-.38,q+e+.38,5.4,5.52,1.2,.44)}block(f,q-.8,q+.8,5.52,6.25,1.22);block(f,q-.92,q+.92,6.25,6.62,1.5)}
      block(f,.1,f.long-.1,5.52,6.25,.9);block(f,0,f.long,6.25,6.62,1.15);arch(f,c,3.1,3.12,1.35,.42,.16,12);block(f,c-.22,c+.22,4.4,5.5,.36)
      // Garlands below the gables, and the wreath with the letter A of Duke August.
      for(const v of [-3.6,3.6]){const q=c+v;for(let i=0;i<8;i++){const g=j=>{const t=-1+j/4;return spot(f,q+t*1.05,.18,11.15+.75*t*t)};k.beam(g(i),g(i+1),.26,.2)}for(const s of [-1,1]){block(f,q+s*1.05-.13,q+s*1.05+.13,10.75,11.95,.2);block(f,q+s*1.05-.2,q+s*1.05+.2,11.8,12.08,.26)}}
      const o=(R,i)=>spot(f,c+Math.cos(i*.5236)*R,.2,11.45+Math.sin(i*.5236)*R);for(let i=0;i<12;i++)k.beam(o(.72,i),o(.72,i+1),.3,.24);for(const s of [-1,1])k.beam(spot(f,c+s*.36,.1,11),spot(f,c,.1,11.95),.12,.12);k.beam(spot(f,c-.22,.1,11.33),spot(f,c+.22,.1,11.33),.1,.1)
      for(const q of [.55,3.85-.45,f.long-3.4,f.long-.55])for(const [a,b] of [[7,12.2],[13,17.2]])block(f,q-.45,q+.45,a,b,.12)})
    for(const v of [-3.6,3.6])niche(f,c+v,2.1,1.2,2.6);for(const v of [-3.6,0,3.6])balustrade(f,c+v-1.25,c+v+1.25,6.62,{h:1,every:2.5,step:.32,out:v?.9:1.15,ink:WHITE.trim,pier:.32})
    // The wooden gate under its fan of glass, one leaf open.
    loose('#a8712f',PLAIN,()=>{block(f,c-1.33,c+1.33,2.95,3.15,-.35,-.55);for(let i=0;i<=6;i++){const t=i*Math.PI/6;k.beam(spot(f,c,-.45,3.1),spot(f,c+Math.cos(t)*1.3,-.45,3.1+Math.sin(t)*1.3),.1,.08)}arch(f,c,3.1,3.1,.5,.09,-.38,8);for(const s of [-1,1]){block(f,c+s*1.1-.24,c+s*1.1+.24,.12,2.95,-.3,-.45);for(const y of [.3,1.2,2.1])block(f,c+s*1.1-.15,c+s*1.1+.15,y,y+.65,-.25,-.3)}})
    loose('#f0eff2',PLAIN,()=>block(f,f.of(-2.15)-.45,f.of(-2.15)+.45,2.2,6.9,1.62,1.56));loose('#5b4a8e',PLAIN,()=>{[...'MUSEUM'].forEach((l,i)=>{const a=f.of(-2.15)-.16,y=6.1-i*.55,bar=(u0,u1,v0,v1)=>block(f,a+u0,a+u1,y+v0,y+v1,1.65,1.6);if(l!=='S')bar(0,.06,0,.34);if('MU'.includes(l))bar(.26,.32,0,.34);if(l==='M')bar(.13,.19,.14,.34);if(l!=='U')bar(0,.32,.28,.34);if(l!=='M')bar(0,.32,0,.06);if('SE'.includes(l))bar(0,.3,.14,.2);if(l==='S'){bar(0,.06,.17,.34);bar(.26,.32,0,.17)}})});loose('#d2334a',PLAIN,()=>block(f,f.of(-2.15)-.25,f.of(-2.15)+.25,2.5,2.68,1.66,1.6))
  }

  /** The wall that closes the court to the east: smooth outside, swinging inwards on the court side, with a walk on top. */
  function gate(){
    const H=6.6,o=W('e',-20,18.9,73.2),g=W('e',-5.2,5.2,74),c=o.of(0),gc=g.long/2,hole=(f,m)=>[[f.at(m),-.05,'round',3,5.2,1.6,'open']]
    wall(W('e',5.2,18.9,73.2),H);wall(W('e',-20,-5.2,73.2),H);wall(g,H,hole(g,gc))
    loose(WHITE.trim,PLAIN,()=>{for(const s of [-1,1])for(let i=0;i<4;i++){const q=c+s*(7.4+i*3.45);block(o,q-.95,q+.95,.9,5.5,.05);if(i<3)block(o,q+s*1.72-.16,q+s*1.72+.16,0,6,.05)}block(o,0,o.long,-.2,.5,.08);block(o,0,o.long,6.05,6.2,.1);block(o,0,o.long,6.3,H,.34)})
    const pair=(f,m,out,s,banded)=>{for(const e of [2.45,4.35]){const q=m+s*e,[x,z]=f.at(q,out);k.box(f.frame(q,out),1.1,1.1,-.2,1.65);k.cone(x,z,.5,.42,1.65,1.9,12);k.cone(x,z,.4,.35,1.9,5.35,14,{under:false,over:false});if(banded)for(let y=2.05;y<5.2;y+=.62)k.cone(x,z,.46,.46,y,y+.46,14);k.cone(x,z,.36,.52,5.35,5.65,12);block(f,q-.52,q+.52,5.65,5.8,out+.52)}block(f,m+s*3.4-1.62,m+s*3.4+1.62,5.8,6.35,out+.5);block(f,m+s*3.4-1.78,m+s*3.4+1.78,6.35,H+.05,out+.78)}
    loose(WHITE.trim,PLAIN,()=>{for(const s of [-1,1])pair(g,gc,.5,s,true);arch(g,gc,3.65,3.65,1.5,.6,.12,14);block(g,gc-.34,gc+.34,4.9,6,.42);block(g,gc-1.7,gc+1.7,5.8,H,.2);for(const s of [-1,1])for(let y=.1;y<3.6;y+=.5)block(g,gc+s*1.72-.2,gc+s*1.72+.2,y,y+.44,.14)});loose('#cfc8bb',PLAIN,()=>{const [x,z]=g.at(gc,.44);k.cone(x,z,.05,.27,4.95,5.3,8);k.cone(x,z,.27,.2,5.3,5.75,8)})
    // The court side: straight ends, two hollow curves, and the gate between pairs of columns.
    const curve=s=>[[68.7,s*12.2],[69.1,s*10.6],[69.95,s*9.1],[70.9,s*7.7],[71.3,s*6]],i=W('w',-6,6,71.3),ic=i.long/2;wall(i,H,[...hole(i,ic)])
    loose(WHITE.trim,PLAIN,()=>{for(const s of [-1,1])pair(i,ic,.45,s,false);arch(i,ic,3.65,3.65,1.5,.4,.12,14);block(i,ic-.3,ic+.3,5,6,.36);block(i,0,i.long,6.05,H,.2)})
    for(const e of [-3.4,3.4])niche(i,ic+e,2.1,1.05,2.6)
    for(const s of [-1,1]){
      const r=curve(s),fs=r.slice(1).map((q,j)=>s>0?F(L(...q),L(...r[j])):F(L(...r[j]),L(...q))),a=s>0?W('w',12.2,18.9,68.7):W('w',-20,-12.2,68.7),us=s>0?[1.8,4.9]:[2,5.4]
      wall(a,H,us.flatMap((q,j)=>s<0&&!j?door(a,q,WHITE,1.2,2.8):(rough(a,q,1.4,1.2,2.3,WHITE),pane(a,q,1.4,1.2,2.3,{frame:0,deep:.26,ink:WHITE.trim,bars:[2,4,WHITE.wood]}))))
      fs.forEach((f,j)=>{wall(f,H,j===1?[[f.at(f.long/2),.1,'rect',1,2.1,.2,'door']]:[]);if(j===1)m.oval(f,f.long/2,4.1,.42,.58,{ink:WHITE.trim})})
      for(const f of [a,...fs]){loose(WHITE.trim,PLAIN,()=>{block(f,0,f.long,6.05,6.2,.1);block(f,-.05,f.long+.05,6.3,H,.3)});balustrade(f,0,f.long,H,{h:1,every:f===a?3.6:f.long,step:.42,ink:WHITE.trim,pier:.34,out:.05})}
      use({ink:'#b9b3a6',kind:PAVING},()=>{const q=[...r.map(v=>L(...v)),L(73.2,s*6),L(73.2,s*(s>0?18.9:20)),L(68.7,s*(s>0?18.9:20))];for(let j=1;j<q.length-1;j++)up([q[0],q[j],q[j+1]].map(([x,z])=>[x,H,z]))})
      balustrade(W('e',...s>0?[5.2,18.9]:[-20,-5.2],73.2),0,s>0?13.7:14.8,H,{h:1,every:3.45,step:.42,ink:WHITE.trim,pier:.42,out:.05})
      // Yew bushes in stone beds stand in the hollows.
      const [bx,bz]=L(66.9,s*9.7);loose(STONE,PLAIN,()=>k.cone(bx,bz,1.7,1.8,-.1,.55,14));p.tree(bx,bz,{y:.4,h:3.6,kind:'bush',ink:'#2f4a2b'})
    }
    use({ink:'#b9b3a6',kind:PAVING},()=>up(box(71.3,74,-6,6).map(([x,z])=>[x,H,z])));for(const s of [-1,1]){const f=W(s<0?'s':'n',71.3,74,s*1.5);use({ink:WHITE.wall,kind:PLASTER},()=>k.quad(spot(f,0,0,-.2),spot(f,f.long,0,-.2),spot(f,f.long,0,3.7),spot(f,0,0,3.7)))}
    use({ink:WHITE.wall,kind:PLASTER},()=>{for(let j=0;j<8;j++){const q=(t,u0)=>{const a=t*Math.PI/8;return at(u0,Math.cos(a)*1.5,3.65+Math.sin(a)*1.5)};k.quad(q(j,71.3),q(j,74),q(j+1,74),q(j+1,71.3));k.quad(q(j+1,71.3),q(j+1,74),q(j,74),q(j,71.3))}})
    for(const s of [-1,1]){const f=W(s<0?'n':'s',73.2,74,s*5.2);wall(f,H);const h=W(s<0?'n':'s',68.7,73.2,s<0?-19.9:18.8);wall(h,H)}
    for(const [f,m,o1] of [[g,gc,.75],[i,ic,.7]]){for(const s of [-1,1]){balustrade(f,m+s*3.4-1.5,m+s*3.4+1.5,H,{h:1.05,every:3,step:.4,ink:WHITE.trim,pier:.5,out:o1});for(const e of [2.15,4.65]){const [x,z]=f.at(m+s*e,o1);if(f===g)loose(WHITE.trim,PLAIN,()=>{k.cone(x,z,.16,.2,H+1.05,H+1.25,8);for(let j=0;j<6;j++){const a=-Math.PI/2+j*Math.PI/6,b=a+Math.PI/6;k.cone(x,z,Math.max(.01,.42*Math.cos(a)),Math.max(.01,.42*Math.cos(b)),H+1.62+.42*Math.sin(a),H+1.62+.42*Math.sin(b),10,{under:false,over:false})}})}}balustrade(f,m-1.7,m+1.7,H,{h:1,every:3.4,step:.42,ink:WHITE.trim,pier:.3,out:.1})}
  }

  /** A wall of rubble along a path of places, seen from its left side as it runs. */
  const rubble=(path,top,low,t=.9,ink=ROCK,earth)=>path.slice(1).forEach((b,i)=>{const f=F(L(...path[i]),L(...b));if(earth!==undefined)loose('#61793f',PLAIN,()=>k.quad(spot(f,-.6,-t+.1,earth),spot(f,f.long+.6,-t+.1,earth),spot(f,f.long+.6,-5.4,earth),spot(f,-.6,-5.4,earth)));use({ink,kind:RUBBLE},()=>k.solid([f.at(-.1),f.at(f.long+.1),f.at(f.long+.1,-t),f.at(-.1,-t)],low,top));loose(STONE,PLAIN,()=>block(f,-.12,f.long+.12,top,top+.16,.08,-t-.08))})
  function outworks(){
    const west=HILL.slice(0,5),shift=(path,d)=>path.map(([a,b],i)=>{const q=path[Math.max(0,i-1)],r=path[Math.min(path.length-1,i+1)],l=Math.hypot(r[0]-q[0],r[1]-q[1]);return [a+(r[1]-q[1])/l*d,b-(r[0]-q[0])/l*d]})
    // Seen from the slope the paths run from right to left.
    const face=path=>path.slice().reverse();rubble(face(west),0,-8,.9,ROCK,-.93);rubble(face(shift(west,8)),-6,-13,.8,ROCK,-6.7);rubble(face(shift(west.slice(1),15)),-10.4,-15,.8,'#a89880')
    rubble(face(HILL.slice(7,15)),1.1,-7,.9,ROCK,.05);const [tx,tz]=L(145.5,37.6);use({ink:ROCK,kind:RUBBLE},()=>k.solid(arc(tx,tz,3.6,0,360,18).reverse(),-5,3.2));rubble(face(HILL.slice(16,19)),2.6,-5);rubble(face(HILL.slice(20,23)),-1.4,-9,.9,ROCK,-2.35)
    rubble([[106.4,18.6],[91.7,18.2],[91,33.7],[90.8,37.7]].reverse(),.9,-3,.7);rubble([[93.2,48.5],[94.5,37.4],[106.4,37]],1.2,-3,.7)
  }
  function yard(){
    const lay=(ink,ring,y)=>use({ink,kind:PAVING,loose:true},()=>k.lid(ring,y));lay('#a98d78',box(.3,71.3,-19.8,18.7),.03);lay('#b9b2a4',box(1.7,71.2,-2.1,2.1),.06);lay('#c39a86',box(78,106,-38,17.5),.03);lay('#bdb3a2',box(78,88,17.5,38),.03);lay('#c9c4b8',[L(74,-1),L(74,1),L(106,7),L(106,5)].reverse(),.06);lay('#c0b8a8',box(74,78,-20,18.9),.05);lay('#c9c4b8',box(71.2,74,-1.5,1.5),.05)
  }
  /** The latrine house that the Prussian garrison built of yellow brick. */
  function latrine(){
    const a=110,b=133,c=8,d=16,yellow='#d6b978',red='#a55f42',y0=ground(...L(121.5,12))
    for(const [f,n] of [[W('n',a,b,c),9],[W('s',a,b,d),9],[W('e',c,d,b),3],[W('w',c,d,a),3]]){const us=line(1.5,f.long-1.5,n);wall(f,y0+5.6,[],{ink:yellow});loose(ROCK,RUBBLE,()=>block(f,0,f.long,y0-1,y0+1.1,.08));loose(red,PLAIN,()=>{for(const q of us)arch(f,q,y0+4.2,y0+4.2,.45,.2,.06,6);block(f,0,f.long,y0+5.3,y0+5.6,.14)});loose('#39424a',GLASS,()=>{for(const q of us)block(f,q-.42,q+.42,y0+3,y0+4.4,.03)});if(n===9)loose('#35767c',PLAIN,()=>{for(const q of [us[1],us[4],us[7]])block(f,q-.55,q+.55,y0,y0+2.3,.1)});if(n===3)use({ink:yellow,kind:PLASTER},()=>k.polygon([spot(f,0,0,y0+5.6),spot(f,f.long,0,y0+5.6),spot(f,f.long/2,0,y0+7)]))}
    use({ink:'#5b5f66',kind:TILES,loose:'roof'},()=>{for(const [v,w] of [[c-.4,12],[d+.4,12]])up([at(a-.4,v,y0+5.5),at(b+.4,v,y0+5.5),at(b+.4,w,y0+7.1),at(a-.4,w,y0+7.1)])})
  }

  item(['North wing','Nordflügel'],['The wing was built from 1660 on the ruins of the old castle. Its white coat is the one that restoration has given back. A doorway with a round gable opens in the middle of the court front.','Der Flügel entstand ab 1660 auf den Trümmern der alten Burg. Sein weißes Kleid hat ihm die Restaurierung zurückgegeben. In der Mitte der Hoffront öffnet sich ein Portal mit rundem Giebel.'],()=>wing(-1,WHITE))
  item(['South wing','Südflügel'],['The plaster is still ochre here and the stone red, as the palace looked before its restoration. The windows are the same as opposite.','Hier ist der Putz noch ocker und der Stein rötlich, so wie das Schloss vor der Restaurierung aussah. Die Fenster gleichen denen gegenüber.'],()=>wing(1,OCHRE))
  item(['West wing','Westflügel'],['The middle wing has eleven windows in a row towards the court. White and ochre meet south of the tower: that far the restoration has come.','Der mittlere Flügel hat zum Hof elf Fensterachsen. Südlich des Turms stoßen Weiß und Ocker aneinander: So weit ist die Restaurierung gekommen.'],west)
  item(['Tower','Turm'],['The tower was set on the middle of the palace in 1693 and 1694, as the end of more than thirty years of building. Two clocks look to the court and to the west, and an open lantern of copper carries a ball.','Der Turm wurde 1693 und 1694 auf die Mitte des Schlosses gesetzt und schloss mehr als dreißig Jahre Bauzeit ab. Zwei Uhren blicken in den Hof und nach Westen, eine offene Laterne aus Kupfer trägt eine Kugel.'],tower)
  item(['Gate wall','Torbau'],['A wall with a walk and a balustrade closes the court to the east. Columns with rough bands stand beside the arch, a mask looks down from its keystone.','Eine Mauer mit Gang und Balustrade schließt den Hof nach Osten ab. Säulen mit rauen Bändern stehen neben dem Bogen, von seinem Schlussstein blickt eine Maske herab.'],gate)
  item(['Walls and terraces','Mauern und Terrassen'],['Old walls of quarry stone hold the hilltop. To the north-west the slope falls to the town in terraces.','Alte Mauern aus Bruchstein halten die Hügelkuppe. Nach Nordwesten fällt der Hang in Terrassen zur Stadt ab.'],outworks)
  item(['Latrine house','Latrinenhaus'],['The palace became barracks from 1819. The soldiers had this small house of yellow brick in the forecourt.','Ab 1819 war das Schloss Kaserne. Dazu gehörte dieses kleine Haus aus gelbem Ziegel im Vorhof.'],latrine)
  yard()

  const tree=(u,v,h,kind='round',ink)=>{const [x,z]=L(u,v);p.tree(x,z,{h,kind,...ink&&{ink}})}
  for(const [u,v,h] of [[-34,-25,9],[-42,-26,10],[-52,-25,11],[-62,-24,9],[-72,-18,10],[-78,-8,9],[-76,10,10],[-64,16,9],[-50,17,10],[88,-44,9],[93,-36,8],[101,-24,9],[112,-8,8],[88,26,7],[99,28,9],[113,30,10],[125,28,9],[137,30,8],[100,40,8]])tree(u,v,h,'round','#50693a')
  for(let i=0;i<9;i++)tree(66-i*10,56+(i%2)*2-(i>3?(i-3)*2.4:0),10+i%3,'round','#4b6336')
  for(let i=0;i<30;i++){const u=-26+i*3.6;tree(u,-57-(i*7%5)*2.2,6+i*5%5,i%3?'round':'bush',['#5f7a3f','#4e6a36','#6b8444'][i%3])}
  for(let i=0;i<16;i++){const t=i/15;tree(-88+t*56,-30-t*8-(i%2)*6,3.4,'bush','#66803f')}
  for(let i=0;i<18;i++)tree(-29+(i%3)*3.2+(i%2),-35-i*1.5,2.6+i%4*.5,'bush','#5f7a3c')
  for(const [u,v,t,c] of [[20,4,70,'#46607a'],[21.2,4.6,240,'#8a3d34'],[45,-9,190,'#5a5f70'],[60,1,85,'#b08a3a'],[84,6,280,'#6a7a42'],[92,-6,260,'#8a3d34'],[8,-3,90,'#46607a']])p.person(...L(u,v),t,{coat:c})
}

const near=(x,z)=>{const [u,v]=own(x,z);return gap(u,v)<16&&!(v>62)}
export const castle=inValley(town,{river:-33,ground:'#7d8559',roofs:[['#a4583f',TILES],['#94523d',TILES],['#8a4b3a',TILES],['#b0634a',TILES],['#55585f',SLATE]]},{
  id:'weissenfels',name:['Neu-Augustusburg Palace, Weissenfels','Schloss Neu-Augustusburg, Weißenfels'],place:['Weissenfels, Saxony-Anhalt','Weißenfels, Sachsen-Anhalt'],spot:[11.97539,51.20003],near:30,zero:130.5,office:'ie',park:160,reach:210,
  look:{wall:[WHITE.wall,PLASTER],trim:WHITE.trim,roof:[ROOF,SLATE],finial:0,loose:true,openings:(k,ground,data)=>{data.forEach(b=>{b.skip=true});return []}},
  sun:[112,36],level:[[box(-135,195,-110,110),land]],clear:near,mini:{view:[at(30,0,10),75,30,235],foot:-3},table:[...L(30,0),78,75],more,
  about:['The ground plan follows the map of today. Heights and windows were read from photographs against that plan, to about half a metre at the gate, the court and the tower. No usable open survey of the hill was at hand: the levels of the terraces and the lower walls are estimated, and the outer south front and the north projection are simplified.','Der Grundriss folgt der heutigen Karte. Höhen und Fenster wurden aus Fotos an diesem Grundriss gemessen, an Tor, Hof und Turm auf etwa einen halben Meter genau. Eine nutzbare offene Vermessung des Hügels lag nicht vor: Die Höhen der Terrassen und die unteren Mauern sind geschätzt, die südliche Außenfront und der Vorbau im Norden sind vereinfacht.'],
  stages:[[2025,['Today','Heute'],['The palace with its north wing and tower restored, the south wing still in ochre.','Das Schloss mit restauriertem Nordflügel und Turm, der Südflügel noch in Ocker.']]],
  home:[at(34,0,8),70,21,150],
  sights:[[['Court and tower','Hof und Turm'],at(6,0,15),82,3,58],[['Gate wall','Torbau'],at(74,0,5),74,4,36],[['Clock and lantern','Uhr und Laterne'],at(-4,0,33),76,8,30],[['Portal','Portal'],at(1,0,6),70,2,24],[['Two colours','Zwei Farben'],at(0,10,10),48,6,44],[['Terraces','Terrassen'],at(-30,-20,2),322,9,105],[['From the south','Von Süden'],at(35,40,8),165,20,140]],
  story:[
    ['A castle above the crossing of the Saale is first recorded in 1047. In the Thirty Years’ War Swedish troops blew it up around the turn of the year 1644 to 1645. The ruin was cleared from 1658.','Eine Burg über dem Saaleübergang ist zuerst 1047 belegt. Im Dreißigjährigen Krieg sprengten schwedische Truppen sie um den Jahreswechsel 1644/45. Ab 1658 wurde die Ruine abgetragen.'],
    ['Duke August of Saxe-Weissenfels, a younger son of the elector of Saxony, laid the foundation stone of a new palace on 25 July 1660. Johann Moritz Richter designed three wings around a court. Duke Johann Adolf I moved in with his household in 1680.','Herzog August von Sachsen-Weißenfels, ein jüngerer Sohn des sächsischen Kurfürsten, legte am 25. Juli 1660 den Grundstein für ein neues Schloss. Johann Moritz Richter entwarf drei Flügel um einen Hof. Herzog Johann Adolf I. zog 1680 mit seinem Hofstaat ein.'],
    ['The palace church was consecrated in November 1682 and the tower completed in 1694. In the crypt stand 38 decorated coffins of the ducal family from 1669 to 1775.','Die Schlosskirche wurde im November 1682 geweiht, der Turm 1694 vollendet. In der Gruft stehen 38 verzierte Särge der herzoglichen Familie aus den Jahren 1669 bis 1775.'],
    ['The dukes died out in 1746. From 1819 the palace was a Prussian barracks. It has belonged to the town since 1993 and is being restored step by step; the museum shows the history of the town, of the duchy and of shoes.','1746 starben die Herzöge aus. Ab 1819 war das Schloss preußische Kaserne. Seit 1993 gehört es der Stadt und wird Stück für Stück restauriert; das Museum zeigt die Geschichte der Stadt, des Herzogtums und des Schuhs.']],
  sources:[['Burgenwelt: Neu-Augustusburg','https://www.burgenwelt.org/deutschland/neu_augustusburg/object.php'],['Architektur-Blicklicht: Residenzschloss Neu-Augustusburg','https://www.architektur-blicklicht.de/schloesser-herrenhaeuser/weissenfels-residenzschloss-neu-augustusburg-burgenlandkreis-halle-saale/'],['Von Ort zu Ort: Schloss Neu-Augustusburg','https://vonortzuort.reisen/deutschland/sachsen-anhalt/weissenfels/schloss-neu-augustusburg/']]
})
