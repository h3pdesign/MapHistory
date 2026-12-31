import {carpenter,F,front,spot} from './timber.js'
import {abbey} from './abbey.js'
import {arc,ASHLAR,PLAIN,RUBBLE,SLATE} from './kit.js'

// Helpers for the castles of Hesse and Thuringia that are drawn over a survey: windows with stone frames, turrets, friezes, gables.
export function crafts(k,ground,{stone:STONE,trim:TRIM,roof:ROOF,clad:CLAD,bar:BAR,red:RED}){
  const m=carpenter(k,{stone:STONE,trim:TRIM,roof:ROOF,dark:CLAD,bar:BAR}),a=abbey(k,ground,{stone:STONE,trim:TRIM,tile:ROOF,slate:ROOF,bar:BAR,tiled:SLATE}),{block,loose}=m
  /** A window of n lights in a stone frame, with a stone cross where across is given. */
  const win=(f,u,y,n,w,h,{ink=TRIM,across,...o}={})=>{if(across)loose(ink,PLAIN,()=>block(f,u-(n*w+(n-1)*.16)/2,u+(n*w+(n-1)*.16)/2,y+h*across-.07,y+h*across+.07,.03,-.3));return m.pane(f,u,y,w,h,{n,ink,gap:.16,bars:[2,Math.max(3,Math.round(h/.4))],frame:.15,...o})}
  const pair=(f,u,y,o)=>win(f,u,y,2,.72,1.95,o)
  const gothic=(f,u,y,w,h,o)=>a.light(f,u,y,w,h,{n:2,rows:6,deep:.6,...o})
  const lancet=(f,u,y,w,h,o)=>a.light(f,u,y,w,h,{tracery:false,rows:4,deep:.55,...o})
  /** A round or eight-sided turret with a slate cap: levels [foot of its stem, floor, eaves, tip]. */
  const spire=(x,z,r,y0,y1,{n=8,turn=22.5,foot=.3,curve=.45}={})=>{a.needle(x,z,[[r+foot,y0],[r*.92,y0+(y1-y0)*.12],[r*curve,y0+(y1-y0)*.5],[.01,y1]],{n,turn});loose('#5d6268',PLAIN,()=>{k.cone(x,z,.16,.05,y1-.25,y1+.3,6);k.cone(x,z,.05,.17,y1+.3,y1+.45,7);k.cone(x,z,.17,.03,y1+.45,y1+.65,7);k.cone(x,z,.03,.02,y1+.6,y1+1.5,5)})}
  const onion=(x,z,r,y0,y1)=>{const h=y1-y0;a.needle(x,z,[[r+.32,y0],[r+.12,y0+h*.12],[r*.98,y0+h*.3],[r*.72,y0+h*.52],[r*.34,y0+h*.7],[.14,y0+h*.82],[.01,y1]],{n:8,turn:22.5});loose('#5d6268',PLAIN,()=>k.cone(x,z,.14,.04,y1-.5,y1+.5,6))}
  const octagon=(x,z,r,y0,y1,{ink=STONE,kind=ASHLAR,ops=()=>[]}={})=>{const ring=arc(x,z,r,22.5,-337.5,8);k.using({ink,kind},()=>k.solid(ring,y0,y1,{openings:ring.flatMap((p,i)=>ops(F(p,ring[(i+1)%8]),i))}));return ring}
  /** Small shed dormers on a roof above a face, in rows. */
  const dormers=(f,low,high,back,rows,look)=>m.sheds(f,low,high,back,rows.flatMap(([y,...us])=>us.map(u=>[u,y])),{w:.95,h:.6,...look})
  const strings=(f,ys,u0=0,u1=f.long,ink=TRIM)=>loose(ink,PLAIN,()=>{for(const y of ys)block(f,u0-.05,u1+.05,y-.12,y+.12,.16,-.05,.08)})
  /** Takes measured walls out of the survey that lie on a face, so that they can be drawn by hand. */
  const strip=(data,f,{tol=.35,u0=0,u1=f.long,over=-99}={})=>{const [x0,z0]=f.at(0);for(const b of data)b.faces=b.faces.filter(([kind,rings])=>kind!==1&&kind!==3||!rings[0].every(([x,y,z])=>{const u=(x-x0)*f.d[0]+(z-z0)*f.d[1],o=(x-x0)*f.n[0]+(z-z0)*f.n[1];return Math.abs(o)<tol&&u>u0-tol&&u<u1+tol&&(y>over||y<b.base-2)}))}
  /** Small round arches on brackets, that carry a wall which stands out: from u0 to u1, y at the top of the arches. */
  const frieze=(f,u0,u1,y,{out=.45,step=.8,high=.75,ink=TRIM}={})=>{const n=Math.max(1,Math.round((u1-u0)/step)),w=(u1-u0)/n;loose(ink,PLAIN,()=>{block(f,u0,u1,y,y+.22,out);for(let i=0;i<=n;i++){const u=u0+w*i;block(f,Math.max(u0,u-w*.2),Math.min(u1,u+w*.2),y-high,y,out,-.05,.06)}})}
  /** A round turret on rings of stone: foot, floor, eaves and tip of the cone. */
  const turret=(x,z,r,foot,y0,y1,tip,{ink=STONE,kind=RUBBLE,cap=ROOF,n=20,ops=()=>[],bell=0}={})=>{
    if(foot<y0)loose(TRIM,PLAIN,()=>{for(let i=0;i<4;i++)k.cone(x,z,r*(.15+i*.22),r*(.3+i*.22),foot+(y0-foot)*i/4,foot+(y0-foot)*(i+1)/4+.02,14)})
    k.using({ink,kind},()=>k.solid(arc(x,z,r,0,-360,n).slice(0,n),y0,y1,{openings:ops()}));loose(TRIM,PLAIN,()=>k.cone(x,z,r+.1,r+.16,y1-.2,y1,14))
    const h=tip-y1;a.needle(x,z,bell?[[r+.4,y1-.1],[r*.82,y1+h*.18],[r*.42,y1+h*.55],[.01,tip]]:[[r+.3,y1-.1],[r*.55,y1+h*.42],[.01,tip]],{n:14,turn:0,ink:cap});loose('#5d6268',PLAIN,()=>{k.cone(x,z,.09,.05,tip-.3,tip+.9,5);k.cone(x,z,.03,.13,tip+.2,tip+.32,7);k.cone(x,z,.13,.03,tip+.32,tip+.45,7)})
  }
  /** A slated gable before a roof: a face, its foot, eaves and top, d metres deep. */
  const cross=(f,u0,u1,y0,y1,top,d,ops=[],{ink=CLAD,kind=SLATE,edge,over=.18}={})=>{
    const c=(u0+u1)/2;k.using({ink,kind},()=>{front(k,f,[[u0,y0],[u1,y0],[u1,y1],[c,top],[u0,y1]],ops);for(const [u,s] of [[u0,0],[u1,1]]){const q=[spot(f,u,0,y0),spot(f,u,-d,y0),spot(f,u,-d,y1),spot(f,u,0,y1)];k.quad(...s?q:q.reverse())}})
    for(const s of [-1,1]){const u=s<0?u0-over:u1+over,y=y1-over*(top-y1)/(c-u0);a.slab([spot(f,u,over,y),spot(f,u,-d,y),spot(f,c,-d,top),spot(f,c,over,top)],{ink:ROOF,kind:SLATE})}
    if(edge)loose(edge,PLAIN,()=>{for(const u of [u0,u1])k.beam(spot(f,u,.05,y1),spot(f,c,.05,top),.16,.1)})
  }
  return {strip,frieze,turret,cross,m,a,block,loose,win,pair,gothic,lancet,spire,onion,octagon,dormers,strings}
}
