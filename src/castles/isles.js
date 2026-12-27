import {face,mason} from './facade.js'
import {arc,area,ASHLAR,at,CLOTH,frame,IRON,PAVING,PLAIN,rect,SLATE,WOOD} from './kit.js'

// Parts that the castles of Britain and Ireland share: walls on slopes, houses with stepped gables, chimneys, guns and windows.
export const every=(from,to,n)=>Array.from({length:n},(_,i)=>from+(to-from)*(n>1?i/(n-1):0))
/** stone, trim, roof, lead and bar are the usual colours of the castle. */
export function isles(k,ground,{stone,trim,roof='#646a70',lead='#a9b3b9',bar='#e9e6dd'}){
  const m=mason(k,{stone,trim,roof,metal:'#3f4346'}),{rows,loose,steps}=m,u=k.using
  // Windows: sashes with white bars, tall ones of the halls with stone crosses, slits and small chapel windows.
  const sash={n:1,w:1.05,h:1.85,kind:'rect',back:'glass',deep:.24,over:false,sill:true,bars:[3,4,bar]},small={...sash,w:.8,h:1.15,bars:[2,2,bar]},tall={...sash,w:1.15,h:2.4,bars:[3,5,bar]}
  const cross={n:2,w:.75,h:3.3,gap:.18,kind:'rect',back:'pane',deep:.35,over:false,frame:[trim,.2],bars:[1,2,trim]},slit={n:1,w:.22,h:1.1,kind:'rect',back:'dark',deep:.5,over:false,sill:false},door={n:1,w:1.3,h:2.4,kind:'rect',back:'door',deep:.4,over:false,sill:false}
  /** A wall on a slope: points [x, z, foot, top] with the outside on the left; its foot stands out by batter. */
  function rampart(points,{thick=1.5,batter=.8,cope=true}={}){
    const side_=points.map((q,i)=>{
      const n=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [(b[1]-a[1])/l,-(b[0]-a[0])/l]},a=i?n(points[i-1],q):n(q,points[1]),b=i<points.length-1?n(q,points[i+1]):a,c=Math.max(.35,1+a[0]*b[0]+a[1]*b[1])
      return [(a[0]+b[0])/c,(a[1]+b[1])/c]
    }),out=(i,d,y)=>[points[i][0]+side_[i][0]*d,y,points[i][1]+side_[i][1]*d]
    for(let i=0;i<points.length-1;i++)k.sweep([i,i+1].map(j=>[out(j,batter,points[j][2]),out(j,0,points[j][3]),out(j,-thick,points[j][3]),out(j,-thick,points[j][2])]))
    if(cope)loose(trim,PLAIN,()=>{for(let i=0;i<points.length-1;i++)k.beam(out(i,-thick/2,points[i][3]+.06),out(i+1,-thick/2,points[i+1][3]+.06),thick+.22,.16)})
  }
  /**
   * A house over a rectangle: middle, bearing of its long side, length, width, foot, eaves and ridge. Its faces are R and L, the long
   * ones to the right and left of that bearing, E at its end and S at its start: [[sill, places, window]] for each.
   */
  function house(x,z,turn,l,w,y0,y1,top,{R,L,E,S,hip=0,crow='ES',over=.25,ink=roof,kind=SLATE,extra=[]}={}){
    const f=frame(x,z,turn),r=rect(f,l,w),of={L:face(r[1],r[0]),R:face(r[3],r[2]),E:face(r[2],r[1]),S:face(r[0],r[3])},open=[...extra]
    for(const [name,list] of Object.entries({R,L,E,S}))if(list)open.push(...rows(of[name],list))
    k.solid(r,y0,y1,{openings:open})
    if(top>y1)u({ink,kind},()=>k.roof(f,l-(hip?0:.5),w,y1,top-y1,{over,hip}))
    if(top>y1&&!hip)for(const n of 'ES'){if(crow.includes(n))steps(of[n],y1,top+.35,{n:Math.max(5,Math.round(w/1.15)),out:.02,ink:trim});else{const g=of[n];u({ink:stone},()=>k.plate(g.frame(g.long/2,-.25),[[-g.long/2,y1],[g.long/2,y1],[0,top]],[],.5))}}
    return {f,...of}
  }
  /** Chimney of ashlar with pots: middle, direction, length, foot and top. */
  const stack=(x,z,turn,l,y0,y1,{w=.95}={})=>{const f=frame(x,z,turn);u({ink:stone,kind:ASHLAR},()=>k.solid(rect(f,l,w),y0,y1));loose(trim,PLAIN,()=>k.solid(rect(f,l+.24,w+.24),y1-.3,y1));loose('#b08a68',PLAIN,()=>{const n=Math.max(1,Math.round(l/.75));for(let i=0;i<n;i++){const [a,b]=at(f,(i-(n-1)/2)*.7,0);k.cone(a,b,.17,.13,y1-.05,y1+.65,7)}})}
  /** A curved cap of lead with ribs and a gilded ball. */
  const cap=(x,z,r,y,h,n=8,ink=lead)=>{const q=[[r+.16,0],[r*1.02,h*.1],[r*.93,h*.32],[r*.62,h*.6],[r*.26,h*.8],[.08,h]];u({ink,kind:PLAIN},()=>{for(let i=0;i<q.length-1;i++)k.cone(x,z,q[i][0],q[i+1][0],y+q[i][1],y+q[i+1][1],n)});loose('#c9a950',IRON,()=>{k.cone(x,z,.05,.03,y+h-.1,y+h+1,6);k.cone(x,z,.04,.18,y+h+.15,y+h+.32,8);k.cone(x,z,.18,.04,y+h+.32,y+h+.5,8)})}
  const battle=(ring,y,o)=>k.parapet(ring,y,{thick:.45,breast:.7,high:.75,merlon:1.3,gap:.7,loops:false,...o})
  /** A gun on a garrison carriage. */
  const gun=(x,z,turn,y=ground(x,z),s=1)=>{const f=frame(x,z,turn),q=(a,b,h)=>{const [e,n]=at(f,a*s,b*s);return [e,y+h*s,n]};loose('#2f3133',IRON,()=>{const a=q(-.8,0,.85),b=q(.4,0,.95),c=q(1.5,0,1.04);k.beam(a,b,.42*s);k.beam(b,c,.3*s)});loose('#5a5348',WOOD,()=>{for(const b of [-.32,.32]){k.beam(q(-1,b,.45),q(.7,b,.6),.14*s,.42*s);for(const a of [-.7,.5])k.cone(...at(f,a*s,b*1.35*s),.24*s,.24*s,y,y+.42*s,8)}})}
  const flag=(x,z,y,h,mark)=>{loose('#e4e2da',PLAIN,()=>k.cone(x,z,.11,.05,y,y+h,7));if(mark)loose('#2b5b9c',CLOTH,()=>{const q=[[x+.1,y+h-1.9,z],[x+2.9,y+h-1.7,z+.6],[x+2.9,y+h-.1,z+.6],[x+.1,y+h-.2,z]];k.quad(...q);k.quad(...[...q].reverse());u({ink:'#f3f1ea'},()=>{k.beam(q[0],q[2],.05,.3);k.beam(q[1],q[3],.05,.3)})})}
  return {m,sash,small,tall,cross,slit,door,rampart,house,stack,cap,battle,gun,flag}
}

/**
 * Towers and curtain walls of stone castles over outlines of any shape. middle: a place inside the castle, which tells the outer side
 * of a wall from the inner one. bands: [ink, [heights]], courses of another stone around the outer sides.
 */
export function wards(k,{trim,middle=[0,0],paving=['#a59d8c',PAVING],bands}={}){
  const facing=ring=>{const r=area(ring)<0?[...ring].reverse():ring;return r.map((p,i)=>{const q=r[(i+1)%r.length],l=Math.hypot(q[0]-p[0],q[1]-p[1])||1,c=[(p[0]+q[0])/2,(p[1]+q[1])/2],n=[(q[1]-p[1])/l,-(q[0]-p[0])/l];return {p,q,l,c,n,out:n[0]*(c[0]-middle[0])+n[1]*(c[1]-middle[1])>0,f:face(q,p)}})}
  const courses=(path,y0,y1,closed,out=0,open=[])=>{if(bands)k.using({ink:bands[0],kind:ASHLAR,loose:true},()=>{for(const y of bands[1])if(y>y0&&y<y1-.6&&!open.some(q=>q[1]<y+(bands[2]||.55)+.15&&q[1]+q[4]>y-.15)){const o=out*(y1-y)/(y1-y0);k.band(path,0,k.lengthOf(path,closed),o-.08,o+.025,y,y+(bands[2]||.55),{closed})}})}
  /**
   * Openings on the sides of a ring that see out (or in): rows [[height, wish, opening]]. wish: number of openings for each side, or
   * metres between two if below 0. opening: [kind, wide, high, deep, back]. Sides shorter than `least` stay blind.
   */
  function holes(ring,list,{inner=false,least=1.6,when}={}){
    return facing(ring).filter(e=>e.l>=least&&(inner===null||e.out!==inner)&&(!when||when(e))).flatMap(e=>list.flatMap(([y,wish,[kind,w,h,deep=.7,back='dark']])=>{const n=wish>0?wish:Math.max(1,Math.round(e.l/-wish));return Array.from({length:n},(_,i)=>[e.f.at(e.l*(i+.5)/n),y,kind,w,h,deep,back])}))
  }
  /** A tower: y0 foot, y1 its walk, with battlements. hole: an open shaft inside. out: how far the foot spreads. */
  function tower(ring,y0,y1,{openings=[],yard=[],hole,out=.5,top=paving,crest={},marks=true}={}){
    k.solid(ring,y0,y1,{openings,yard,out,holes:hole?[hole]:[],top})
    if(crest)k.parapet(ring,y1,{breast:.95,high:.85,merlon:1.55,gap:.75,thick:.5,loops:false,cope:trim,...crest})
    if(marks)courses(ring,y0,y1,true,out,openings)
  }
  /** A curtain wall over its outline: battlements on the long sides that see out, a low breastwork on those that see in. */
  function curtain(ring,y0,y1,{openings=[],out=.4,crest={},inside=true,least=3.4,marks=true}={}){
    k.solid(ring,y0,y1,{openings,out,top:paving})
    for(const e of facing(ring))if(e.l>=least){
      if(e.out){if(crest)k.parapet([e.p,e.q],y1,{closed:false,breast:.95,high:.85,merlon:1.55,gap:.75,thick:.5,loops:false,cope:trim,...crest});if(marks)courses([e.p,e.q],y0,y1,false,out,openings)}
      else if(inside)k.parapet([e.p,e.q],y1,{closed:false,breast:.5,high:.02,merlon:3,gap:.01,thick:.35,loops:false})
    }
  }
  return {tower,curtain,holes,facing,courses}
}

/**
 * Bodies of large houses with battlements, over rings of any shape. looks(side): a letter for the direction in which a side of
 * wards().facing looks; crest: its usual battlements; top and walk: ink of roofs and of the platforms of towers.
 */
export function bodies(k,m,{trim,crest,top,walk,looks,facing,rampart}){
  const spread=(e,step,win,y)=>{const n=Math.max(1,Math.floor(e.l/step));return e.l<win.n*win.w+1.4?[]:m.rows(e.f,[[y,every(e.l/n/2,e.l-e.l/n/2,n),win]])}
  /** A house: rows of windows [letters, height, metres between two, window], heights of its string courses. */
  const body=(ring,y0,y1,wins=[],{out=0,rim=true,roof=top,courses=[],c}={})=>{
    const r=area(ring)<0?[...ring].reverse():ring,fs=facing(r);k.solid(r,y0,y1,{out,top:roof,openings:fs.flatMap(e=>wins.flatMap(([on,y,step,win])=>on.includes(looks(e))?spread(e,step,win,y):[]))})
    if(rim)k.parapet(r,y1,{...crest,...c});m.loose(trim,PLAIN,()=>{for(const y of courses)k.band(r,0,k.lengthOf(r,true),-.05,.14,y,y+.24,{closed:true})});return fs
  }
  /** A round tower, or one with n sides. */
  const drum=(x,z,r,y0,y1,{n=16,turn=0,out=.4,holes=[],c}={})=>{const t=arc(x,z,r,turn,turn+360,n);k.solid(t,y0,y1,{out,top:walk,openings:holes});k.parapet(t,y1,{...crest,merlon:1.1,gap:.65,...c})}
  /** A curtain wall on a slope, points as for rampart, with battlements or, without rim, a plain coping. */
  const rail=(points,{rim=true,...o}={})=>{rampart(points,{thick:1.2,batter:.25,cope:!rim,...o});if(rim)for(let i=0;i<points.length-1;i++){const [a,b]=[points[i],points[i+1]];if(Math.abs(a[3]-b[3])<1.2)k.parapet([[b[0],b[1]],[a[0],a[1]]],(a[3]+b[3])/2,{closed:false,...crest,breast:.5,high:.7,merlon:1.6,gap:.7,thick:.4})}}
  return {spread,body,drum,rail}
}
