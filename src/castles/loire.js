import {ASHLAR,BRICK,CLOTH,GLASS,LEAVES,PLAIN,SLATE,WOOD} from './kit.js'
import {drum,face,facesOf,mason,side} from './facade.js'
import {valois} from './valois.js'

// Parts of the smaller castles of the Loire: whole houses and round towers with their windows, roofs, dormers and chimneys, given in
// the castle's own directions u and v (turned() of valois.js) and set by hand after photographs.

const BARS='#efede4'
/** A name and a text in English and German for what is drawn. */
export const story=(name,text)=>({item:{name,text}})
/** The corners of a rectangle in u and v, for lawns, pavings and rings of a castle. */
export const area4=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]]
/** A bent line of water, trench or wall: a ring around a path, `w` metres wide. */
export const strip=(path,w)=>{const side=s=>path.map((p,i)=>{const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [p[0]-(b[1]-a[1])/l*w/2*s,p[1]+(b[0]-a[0])/l*w/2*s]});return [...side(1),...side(-1).reverse()]}

/** Q: from turned(); wall: [ink, kind]. */
export function manor(k,Q,{wall=['#eee6d6',PLAIN],trim='#e6dcc6',slate='#5f666f',lead='#8b949c',brick='#c7a08e',bars=BARS}={}){
  const m=mason(k,{stone:trim,trim,roof:slate,metal:'#5f666c'}),o=valois(k,m,{stone:trim,trim,slate,lead}),{loose,block}=m,{spot}=o,{P,box}=Q
  /** Faces of a rectangle, seen from outside: n (towards -v), s, w (towards -u), e. c(x) turns u or v into metres along the face. */
  function sides(a,b,c,d){
    const f=(p,q,own)=>Object.assign(Q.F(...p,...q),{c:own})
    return {n:f([c,b],[a,b],u=>c-u),s:f([a,d],[c,d],u=>u-a),w:f([a,b],[a,d],v=>v-b),e:f([c,d],[c,b],v=>d-v)}
  }
  /** White bars of small panes; rows, cols: how many. */
  const panes=(f,u,y,w,h,deep,rows,cols,ink=bars)=>loose(ink,PLAIN,()=>{const q=(a,b,c,d)=>k.quad(...[[a,c],[b,c],[b,d],[a,d]].map(([s,v])=>spot(f,s,.05-deep,v)));for(let i=1;i<cols;i++){const c=u-w/2+w*i/cols,e=i*2===cols?.055:.022;q(c-e,c+e,y,y+h)}for(let i=1;i<rows;i++)q(u-w/2,u+w/2,y+h*i/rows-.022,y+h*i/rows+.022);for(const s of [-1,1])q(u+s*(w/2-.04)-.04,u+s*(w/2-.04)+.04,y,y+h);q(u-w/2,u+w/2,y+h-.09,y+h);q(u-w/2,u+w/2,y,y+.1)})
  /**
   * One window or door, u metres along a face. style: 'sash' with white bars in a flat frame, 'cross' with a cross of stone, 'mullion'
   * with one post, 'plain' a small one, 'door', 'arch' a round one, 'gate' a dark arch, 'slit', 'pointed'.
   */
  function win(f,u,y,w=1.2,h=2.2,{style='sash',ink=trim,edge=.22,sill=true,key=false,hood,deep=.26,rows=Math.max(2,Math.round(h/.5)),shut,back}={}){
    if(style==='cross'||style==='mullion')return o.cross(f,u,y,w,h,{n:2,cross:style==='cross'?[.62]:[],rim:edge,panes:2,ink,sill,hood})
    if(style==='slit')return [[f.at(u),y,'slit',w,h,.5]]
    const round=style==='arch'||style==='gate',kind=round?'round':style==='pointed'?'pointed':style==='low'?'round':'rect'
    loose(ink,PLAIN,()=>{
      if(edge)for(const s of [-1,1])block(f,u+s*(w+edge)/2-edge/2,u+s*(w+edge)/2+edge/2,y,y+h-(round?w/2:kind==='pointed'?w*.8:0),.05)
      if(round)m.arch(f,u,y+h-w/2,y+h-w/2,w/2,edge||.18,.05,8);else if(edge&&kind==='rect')block(f,u-w/2-edge,u+w/2+edge,y+h,y+h+edge*1.15,.05)
      if(kind==='pointed'){const p=t=>spot(f,u+t[0],.05,y+h-w*.87+t[1]);for(const s of [-1,1])for(let i=0;i<4;i++){const a=j=>{const e=j/4*Math.PI/3;return [s*(w*Math.cos(e)-w/2),w*Math.sin(e)]};k.beam(p(a(i)),p(a(i+1)),.12,.18)}}
      if(key)block(f,u-.15,u+.15,y+h-.02,y+h+edge*1.15+.14,.12)
      if(sill&&style!=='door'&&style!=='gate')block(f,u-w/2-edge-.06,u+w/2+edge+.06,y-.16,y,.13)
      if(hood==='gable'){const a=w/2+edge+.25,t=y+h+edge+.42;block(f,u-a,u+a,t-.16,t,.26);for(const s of [-1,1])k.beam(spot(f,u+s*a,.12,t+.04),spot(f,u,.12,t+a*.5),.26,.14)}
      else if(hood)block(f,u-w/2-edge-.16,u+w/2+edge+.16,y+h+edge*1.15+.12,y+h+edge*1.15+.3,.24)
    })
    if(shut)loose(shut,WOOD,()=>{for(const s of [-1,1])block(f,u+s*(w*.78+edge)-w*.25,u+s*(w*.78+edge)+w*.25,y,y+h,.09)})
    if(style==='sash'||style==='low'||round&&style!=='gate')panes(f,u,y,w,round?h-w/2:h,deep,rows,w>.9?4:2)
    return [[f.at(u),y,kind,w,h,style==='gate'?1.2:deep,back||(style==='door'?'door':style==='gate'?'dark':'pane')]]
  }
  /** Rows of windows on a face: [[sill, [places in u or v], width, height, options]]. */
  const rows=(f,list=[])=>list.flatMap(([y,at,w,h,own])=>at.flatMap(x=>win(f,f.c?f.c(x):x,y,w,h,own)))
  const belt=(f,list,ink=trim)=>o.lines(f,list,{ink})
  /** A cornice under the eaves: 'plain', 'teeth' with small blocks, 'bold'. */
  function cornice(f,y,style='plain'){
    belt(f,style==='bold'?[[y-.95,.16,.1],[y-.34,.2,.38],[y-.16,.18,.52]]:[[y-.4,.18,.12],[y-.2,.2,.28]])
    if(style!=='plain')loose(trim,PLAIN,()=>{for(let u=.2;u<f.long-.1;u+=.62)block(f,u-.1,u+.1,y-(style==='bold'?.55:.4),y-(style==='bold'?.34:.2),style==='bold'?.32:.22)})
  }
  /** Toothed stones up both ends of a face, or beside u. */
  const teeth=(f,y0,y1,{at=[0,f.long],w=.6,h=.42,ink=trim}={})=>loose(ink,PLAIN,()=>{for(const u of at){const d=u<f.long/2?1:-1;for(let y=y0,i=0;y<y1-.1;y+=h,i++){const l=(i%2?.55:1)*w,a=d>0?u:u-l;block(f,a,a+l,y,Math.min(y1,y+h-.02),.035)}}})
  /** The roof of a house. along 'u' or 'v': the ridge; ends: how far it stays behind both ends (0: a gable); mansard: [inwards, height] of its bend. */
  function roof(a,b,c,d,y,top,{along=c-a>d-b?'u':'v',ends=[(along==='u'?d-b:c-a)*.35,(along==='u'?d-b:c-a)*.35],over=.35,mansard,ink=slate,kind=SLATE,ridge=lead,shift=0}={}){
    if(mansard){const [i,h]=mansard;m.hood(box(a-over,b-over,c+over,d+over).reverse(),[[0,y-.1],[i,h]],{ink,kind,seams:0,cap:false});loose(lead,PLAIN,()=>k.band(box(a+i-over,b+i-over,c-i+over,d-i+over),0,2*(c-a+d-b-4*i+4*over),-.1,.12,h-.1,h+.08));[a,b,c,d,y,over]=[a+i-over,b+i-over,c-i+over,d-i+over,h,0]}
    const g=ends.map(e=>e?0:1),x=(a+c)/2+(along==='v'?shift:0),z=(b+d)/2+(along==='u'?shift:0)
    along==='u'?o.hip([P(a,b),P(c,b),P(c,d),P(a,d)],P(a+ends[0],z),P(c-ends[1],z),y,top,{over,ink,kind,ridge,gables:g}):o.hip([P(c,b),P(c,d),P(a,d),P(a,b)],P(x,b+ends[0]),P(x,d-ends[1]),y,top,{over,ink,kind,ridge,gables:g})
    if(!ends[0]||!ends[1])for(const [i,f] of (along==='u'?[[0,'w'],[1,'e']]:[[0,'n'],[1,'s']]))if(!ends[i]){const s=sides(a,b,c,d)[f];k.using({ink:wall[0],kind:wall[1]},()=>m.gable(s,y-.02,top-.05,{thick:.6,cope:trim,copeWide:.2,mid:s.long/2+(shift?(f==='w'||f==='s'?shift:-shift):0)}))}
  }
  /**
   * A house over a rectangle from y0 to its eaves y1. win: {n, s, w, e: rows}; belts: heights; edge: true for toothed corners;
   * eaves: style of the cornice or false; top: height of the ridge and more options of roof(); flat: ink of a flat roof instead.
   */
  function house(a,b,c,d,y0,y1,{win:list={},belts=[],edge=false,foot=y0+.3,eaves='plain',top,flat,ink=wall[0],kind=wall[1],...own}={}){
    const s=sides(a,b,c,d),open=Object.entries(list).flatMap(([n,l])=>rows(s[n],l))
    k.using({ink,kind},()=>k.solid(box(a,b,c,d),y0,y1,{openings:open,...flat?{top:[flat,CLOTH]}:{}}))
    for(const n of own.faces||['n','s','w','e']){const f=s[n];if(eaves)cornice(f,y1,eaves);for(const y of belts)belt(f,[[y,.22,.1]]);if(edge)teeth(f,foot,y1-.45)}
    if(top)roof(a,b,c,d,y1,top,own)
    return s
  }
  /** A dormer on a face, at the height y. style: 'gable', 'bow', 'hip' of slate, 'eye' a round window. stone: true, else slate cheeks. */
  function dormer(f,x,y,{w=1.5,h=2.1,deep=2.6,style='gable',out=-.3,ink=trim,glass=w*.62,stone=true,rise=w*.42,light='sash'}={}){
    const u=f.c?f.c(x):x,g=f.part(u-w/2,u+w/2,out),q=g.at,c=w/2,T=y+h
    if(style==='eye'){loose(ink,PLAIN,()=>m.arch(g,c,y+w*.5,y+w*.5,w*.34,.16,.1,12,0,360));k.using({ink,kind:PLAIN},()=>k.solid([q(0),q(w),q(w,-deep),q(0,-deep)],y-.3,y+w,{openings:[]}));loose('#39424a',GLASS,()=>k.polygon(Array.from({length:12},(_,i)=>spot(g,c+Math.cos(i/12*6.2832)*w*.34,.03,y+w*.5+Math.sin(i/12*6.2832)*w*.34))));o.hip([q(0,-.1),q(0,-deep-.6),q(w,-deep-.6),q(w,-.1)],q(c,-.1),q(c,-deep-.6),y+w,y+w*1.25,{over:.08,gables:[1,1],ridge:slate});return}
    const open=win(g,c,y+.25,glass,h-.55,{style:light,edge:Math.min(.18,(w-glass)/2-.02),sill:false})
    k.using({ink,kind:stone?ASHLAR:PLAIN},()=>k.solid([q(0),q(w),q(w,-deep),q(0,-deep)],y-.3,T,{openings:open}))
    loose(ink,PLAIN,()=>{block(g,-.12,w+.12,T-.12,T+.08,.16,-.3)
      if(style==='bow'){const p=j=>spot(g,c+Math.cos(j/8*Math.PI)*(c+.1),.08,T+.05+Math.sin(j/8*Math.PI)*rise);k.polygon([spot(g,-.1,.02,T+.05),spot(g,w+.1,.02,T+.05),...Array.from({length:7},(_,j)=>{const e=(j+1)/8*Math.PI;return spot(g,c+Math.cos(e)*(c+.1),.02,T+.05+Math.sin(e)*rise)})]);for(let j=0;j<8;j++)k.beam(p(j),p(j+1),.3,.12)}
      if(style==='gable'){k.polygon([spot(g,-.05,.02,T),spot(g,w+.05,.02,T),spot(g,c,.02,T+rise)]);for(const s of [-1,1])k.beam(spot(g,c+s*(c+.14),.08,T+.06),spot(g,c,.08,T+rise+.08),.3,.12)}})
    if(style==='hip')o.hip([q(0,0),q(0,-deep-1),q(w,-deep-1),q(w,0)],q(c,-c*.8),q(c,-deep-1),T,T+rise*1.6,{over:.16,gables:[0,1],ridge:slate})
    else o.hip([q(0,-.2),q(0,-deep-1),q(w,-deep-1),q(w,-.2)],q(c,-.2),q(c,-deep-1),T+.04,T+rise*.96,{over:.04,gables:[1,1],ridge:slate})
  }
  /** A chimney over a rectangle l by w, with a ledge and a cap. */
  const flue=(u,v,l,w,y0,y1,{ink=brick,kind=BRICK,cap=trim,pots=0}={})=>{const r=e=>box(u-l/2-e,v-w/2-e,u+l/2+e,v+w/2+e);k.using({ink,kind},()=>k.solid(r(0),y0,y1));loose(cap,PLAIN,()=>{k.solid(r(.07),y1-.95,y1-.8);k.solid(r(.13),y1-.2,y1+.06)});if(pots)loose('#bf9582',PLAIN,()=>{for(let i=0;i<pots;i++){const [x,z]=l>w?P(u+(i-(pots-1)/2)*l/pots,v):P(u,v+(i-(pots-1)/2)*w/pots);k.cone(x,z,.16,.13,y1,y1+.6,7)}})}
  /**
   * A round tower. win: [[bearing on the compass, sill, width, height, options]]; cap: [[radius, height]] of its roof from the eaves
   * to the point; belts: heights; crown: [foot, breast] machicolation with an own merlon crown (options of crown in facade.js).
   */
  function tower(u,v,r,y0,y1,{win:list=[],cap,belts=[],crown,ink=wall[0],kind=wall[1],n=28,out=0,eaves=true,capInk=slate,point=1.6}={}){
    const [x,z]=P(u,v),bear=[...new Map(list.map(([b,,w])=>[b,w+.5]))],ring=drum(x,z,r,bear,n),open=list.flatMap(([b,y,w,h,own])=>{const f=side(x,z,r,b,w+.5);return win(f,f.long/2,y,w,h,{edge:.12,...own})})
    k.using({ink,kind},()=>{if(out)k.cone(x,z,r+out,r+.02,y0,y0+out*4,n);k.solid(ring,y0,y1,{openings:open})})
    loose(trim,PLAIN,()=>{for(const y of belts)k.cone(x,z,r+.1,r+.13,y,y+.2,n);if(eaves&&cap)k.cone(x,z,r+.06,r+.3,y1-.35,y1,n)})
    if(crown)m.crown(x,z,r,crown[0],{ink,...crown[1]})
    if(cap){o.bell(x,z,cap,{n,ink:capInk});if(point)m.finial(x,cap.at(-1)[1]-.1,z,point)}
    return [x,z]
  }
  /** A flat lawn, a hedge around a ring and a row of clipped trees. */
  const lawn=(list,y,ink='#7d9560')=>loose(ink,CLOTH,()=>k.lid(Q.ring(list),y))
  const hedge=(list,y,{h=.6,w=.5,ink='#47633c',closed=true}={})=>loose(ink,LEAVES,()=>list.forEach((p,i)=>{if(!closed&&i===list.length-1)return;const f=Q.F(...p,...list[(i+1)%list.length]);if(f.long>.3)block(f,-w/2,f.long+w/2,y,y+h,w/2,-w/2)}))
  const topiary=(u,v,y,h=2,r=.7,ink='#3f5c37')=>loose(ink,LEAVES,()=>{const [x,z]=P(u,v);k.cone(x,z,r,.1,y,y+h,8)})
  /** Steps down from a face: at u metres along it, n steps, from the height top to foot. */
  const steps=(f,u,w,top,foot,{tread=.34,ink=trim,n=Math.max(2,Math.round((top-foot)/.17))}={})=>k.using({ink,kind:PLAIN},()=>{for(let i=0;i<n;i++)k.solid([f.at(u-w/2,-.05),f.at(u+w/2,-.05),f.at(u+w/2,(i+1)*tread),f.at(u-w/2,(i+1)*tread)],foot-.5,top-(top-foot)*i/n)})
  /** A triangular gable of stone on a face, between a and b along it. */
  const pediment=(f,a,b,y,rise,{out=.3,back=-.6,ink=trim,field=wall[0]}={})=>{const c=(a+b)/2;k.using({ink:field,kind:PLAIN},()=>{const p=[[a,y],[b,y],[c,y+rise]],A=p.map(([u,t])=>spot(f,u,out*.4,t)),B=p.map(([u,t])=>spot(f,u,back,t));k.polygon(A);k.polygon([...B].reverse());for(let i=0;i<3;i++)k.quad(A[(i+1)%3],A[i],B[i],B[(i+1)%3])});loose(ink,PLAIN,()=>{block(f,a-.2,b+.2,y-.05,y+.25,out);for(const [s,e] of [[a-.25,c],[b+.25,c]])k.beam(spot(f,s,out*.55,y+.25),spot(f,e,out*.55,y+rise+.25),out*1.5,.26)})}
  return {...m,...o,m,sides,panes,win,rows,belt,cornice,teeth,roof,house,dormer,flue,tower,lawn,hedge,topiary,steps,pediment,faces:facesOf,face}
}
