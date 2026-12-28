import {F,front,spot} from './timber.js'
import {GLASS,IRON,outline,PLAIN,PLASTER,WOOD} from './kit.js'

// Fronts of gabled town houses as in the towns of the Hanse: a wall with its own outline stands before the measured house and hides its roof.
/** Outlines of gables, half of the width by height, from the shoulder up: [[half, y]...]. */
export const gables={
  /** A low triangle on a cornice. */
  pediment:(w,y,top)=>[[w,y],[w,y+.35],[0,top]],
  /** Straight slopes with a small level piece on top. */
  slope:(w,y,top,t=.5)=>[[w,y],[t,top],[t,top+.05]],
  /** Steps: [half, height] of each, from the outside in. */
  steps:(...s)=>s.flatMap(([w,y],i)=>i?[[w,s[i-1][1]],[w,y]]:[[w,y-.6],[w,y]]),
  /** Scrolls up to a narrow piece with a low arch or a pediment. */
  scroll:(w,y,top,{t=w*.3,neck=top-(top-y)*.26,cap='arch'}={})=>{const h=neck-y,at=(a,b)=>[t+(w-t)*a,y+h*b];return [[w,y],at(.97,.1),at(.8,.2),at(.62,.3),at(.55,.4),at(.52,.5),at(.42,.58),at(.27,.66),at(.12,.8),at(.05,.92),[t,neck],[t+.12,neck],[t+.12,neck+.16],...cap==='arch'?[[t*.95,neck+(top-neck)*.45],[t*.72,neck+(top-neck)*.75],[t*.38,neck+(top-neck)*.94],[0,top]]:[[0,top]]]},
  /** One round sweep, as on baroque houses. */
  bell:(w,y,top)=>{const h=top-y,at=(a,b)=>[w*a,y+h*b];return [[w,y],at(.93,.12),at(.78,.2),at(.66,.32),at(.58,.48),at(.48,.6),at(.4,.74),at(.32,.87),at(.18,.96),[0,top]]},
  /** A straight wall that ends in a low arch. */
  arch:(w,y,top)=>[[w,y],...[.25,.5,.75,1].map(a=>[w*Math.cos(a*Math.PI/2),y+(top-y)*Math.sin(a*Math.PI/2)])]
}
/**
 * draw(spec): at [x, z, bearing of the front, width], y ground, h height of the wall under the gable, ink, trim; gable: [[half, height]...] of `gables`
 * (heights over the ground), mid: where its middle lies along the front; rows: [foot, high, middles or their number, width, look], look: kind (rect, round, pointed, segment), n lights,
 * head: a small roof over it ('cap', 'peak'), trim: colour of its frame, none if false; wood: colour of the bars; bands: heights of string courses [y, out, high]; shops: [middle, width, high];
 * door: [middle, width, high, kind, colour]; strips: middles of pilasters; curls: [[half, height, radius]]; plinth: its height; sills.
 */
export function gablehouse(k){
  const loose=(ink,kind,draw)=>k.using({ink,kind,loose:true},draw)
  const tri=(a,b,c)=>k.tri(a,b,c,[[0,0],[1,0],[.5,.5]])
  const plate=(f,a,b,y0,y1,o)=>k.quad(spot(f,a,o,y0),spot(f,b,o,y0),spot(f,b,o,y1),spot(f,a,o,y1))
  /** A flat ledge: its front, its upper and its lower side. */
  const ledge=(f,a,b,y0,y1,o,back=0)=>{plate(f,a,b,y0,y1,o);k.quad(spot(f,a,o,y1),spot(f,b,o,y1),spot(f,b,back,y1),spot(f,a,back,y1));k.quad(spot(f,a,back,y0),spot(f,b,back,y0),spot(f,b,o,y0),spot(f,a,o,y0))}
  const spread=(list,a,b)=>Array.isArray(list)?list:Array.from({length:list},(_,i)=>a+(b-a)*(i+.5)/list)
  /** One window as an opening, with its bars and its frame. */
  function light(f,c,y,w,h,{kind='rect',n=1,trim='#f2efe6',wood='#f4f2ea',head,sill=true,bars=[2,3],rim=.13,deep=.17,back='pane'}={}){
    const o=.05-deep,top=kind==='rect'?h:kind==='segment'?h-w*.12:h-w/2,all=[]
    if(back==='pane')loose(wood,PLAIN,()=>{for(const s of [-1,1])plate(f,c+s*w/2-(s>0?.07:0),c+s*w/2+(s>0?0:.07),y,y+top,o);plate(f,c-w/2,c+w/2,y,y+.08,o)
      for(let i=1;i<bars[0]*n;i++){const u=c-w/2+w*i/(bars[0]*n),t=i%bars[0]?.025:.07;plate(f,u-t,u+t,y,y+(kind==='rect'?h:h-w*(kind==='segment'?.02:.12)),o)}
      const cross=h*(kind==='rect'?.64:top/h*.86);plate(f,c-w/2,c+w/2,y+cross-.05,y+cross+.05,o+.01);if(bars[1]>2)for(let j=1;j<bars[1]-1;j++)plate(f,c-w/2,c+w/2,y+cross*j/(bars[1]-1)-.02,y+cross*j/(bars[1]-1)+.02,o)})
    if(trim)loose(trim,PLAIN,()=>{
      if(kind==='rect'){for(const s of [-1,1])plate(f,c+s*(w/2+rim/2)-rim/2,c+s*(w/2+rim/2)+rim/2,y,y+h+rim,.05);plate(f,c-w/2,c+w/2,y+h,y+h+rim,.05)}
      else{const p=outline(kind,w,h).slice(1),q=outline(kind,w+rim*2,h+rim).slice(1),r=[...p,[-w/2,0]],R=[...q,[-w/2-rim,0]];for(let i=1;i<r.length;i++)k.quad(spot(f,c+r[i][0],.05,y+r[i][1]),spot(f,c+r[i-1][0],.05,y+r[i-1][1]),spot(f,c+R[i-1][0],.05,y+R[i-1][1]),spot(f,c+R[i][0],.05,y+R[i][1]))}
      if(sill)ledge(f,c-w/2-rim-.08,c+w/2+rim+.08,y-.14,y,.15)
      if(head==='cap')ledge(f,c-w/2-rim-.12,c+w/2+rim+.12,y+h+rim+.12,y+h+rim+.28,.2)
      if(head==='peak'){const a=y+h+rim+.14,e=w/2+rim+.16;ledge(f,c-e,c+e,a,a+.1,.18);tri(spot(f,c-e,.14,a+.1),spot(f,c+e,.14,a+.1),spot(f,c,.14,a+.1+e*.55));for(const s of [-1,1])k.beam(spot(f,c+s*e,.09,a+.12),spot(f,c,.09,a+.14+e*.55),.2,.09)}})
    all.push([f.at(c),y,kind,w,h,back==='open'?.34:deep,back]);return all
  }
  /** An oriel: a box on the wall with a window in front and at its sides, on a sloping foot, under a small roof. */
  function bay(f,c,y0,y1,{w=1.9,o=.8,ink,trim=ink,roof='#6d7780',panes=[[y0+.7,1.9]],peak=1,wood='#5f6b75'}){
    const a=c-w/2,b=c+w/2,p=(u,q,y)=>spot(f,u,q,y),side=(y2,y3)=>{k.quad(p(a,0,y2),p(a,o,y2),p(a,o,y3),p(a,0,y3));k.quad(p(b,o,y2),p(b,0,y2),p(b,0,y3),p(b,o,y3));plate(f,a,b,y2,y3,o)}
    loose(ink,PLAIN,()=>{side(y0,y1);k.quad(p(a+.3,0,y0-.6),p(b-.3,0,y0-.6),p(b,o,y0),p(a,o,y0));tri(p(a+.3,0,y0-.6),p(a,o,y0),p(a,0,y0));tri(p(b-.3,0,y0-.6),p(b,0,y0),p(b,o,y0))})
    loose(trim,PLAIN,()=>{ledge(f,a-.1,b+.1,y1-.12,y1+.1,o+.12);ledge(f,a-.05,b+.05,y0-.06,y0+.12,o+.08)})
    for(const [y,h] of panes){loose('#363e45',GLASS,()=>{plate(f,a+.2,b-.2,y,y+h,o+.02);k.quad(p(a-.02,.15,y),p(a-.02,o-.15,y),p(a-.02,o-.15,y+h),p(a-.02,.15,y+h));k.quad(p(b+.02,o-.15,y),p(b+.02,.15,y),p(b+.02,.15,y+h),p(b+.02,o-.15,y+h))})
      loose(wood,PLAIN,()=>{plate(f,c-.04,c+.04,y,y+h,o+.04);plate(f,a+.2,b-.2,y+h*.62,y+h*.62+.08,o+.04)})}
    loose(roof,PLAIN,()=>{const t=y1+.1,q=p(c,0,t+peak);tri(p(a-.1,o+.12,t),p(b+.1,o+.12,t),q);tri(p(a-.1,0,t),p(a-.1,o+.12,t),q);tri(p(b+.1,o+.12,t),p(b+.1,0,t),q)})
  }
  function draw({at:[x,z,bearing,long],y:g,h,ink,trim='#f0ece0',gable,mid=long/2,rows=[],bands=[],shops=[],door,strips=[],curls=[],plinth=.5,foot='#a59d90',wood,out=.42,kind=PLASTER,thick=.34,cope=true,extra,name,text,frame}){
    const t=bearing*Math.PI/180,n=[Math.sin(t),-Math.cos(t)],d=[n[1],-n[0]]
    const f=F([x-d[0]*long/2+n[0]*out,z-d[1]*long/2+n[1]*out],[x+d[0]*long/2+n[0]*out,z+d[1]*long/2+n[1]*out]),Y=v=>g+v
    const body=()=>{
      const right=(gable||[]).map(([w,v])=>[Math.min(long,mid+w),v]),left=[...(gable||[])].reverse().filter(q=>q[0]>.01).map(([w,v])=>[Math.max(0,mid-w),v]),tidy=l=>l.filter((q,i)=>!i||Math.hypot(q[0]-l[i-1][0],q[1]-l[i-1][1])>.02)
      const top=tidy([[long,h],...right,...left,[0,h]]),ring=[[0,Y(-1.2)],[long,Y(-1.2)],...top.map(([u,v])=>[u,Y(v)])],ops=[]
      for(const [y0,high,list,w=1.1,look={}] of rows)for(const c of spread(list,look.a??.25,look.b??long-.25))ops.push(...light(f,c,Y(y0),w,high,{trim:frame??trim,wood,...look}))
      for(const [c,w,high,ink_='#39424a'] of shops){ops.push([f.at(c),Y(.35),'rect',w,high,.18,'pane']);loose(ink_,PLAIN,()=>{const m=Math.max(2,Math.round(w/1.1));for(let i=0;i<=m;i++){const u=c-w/2+w*i/m;plate(f,Math.max(c-w/2,u-.05),Math.min(c+w/2,u+.05),Y(.35),Y(.35+high),-.14)}plate(f,c-w/2,c+w/2,Y(high-.35),Y(high-.27),-.13)})}
      if(door){const [c,w,high,shape='rect',leaf='#5b4a3c']=door;ops.push([f.at(c),Y(-.05),shape,w,high,.24,'none']);loose(leaf,WOOD,()=>k.polygon(outline(shape,w,high).map(([a,b])=>spot(f,c+a,-.22,Y(-.05)+b))))
        loose(trim,PLAIN,()=>{const r=[...outline(shape,w,high).slice(1),[-w/2,0]],R=[...outline(shape,w+.4,high+.2).slice(1),[-w/2-.2,0]];for(let i=1;i<r.length;i++)k.quad(spot(f,c+r[i][0],.07,Y(r[i][1])),spot(f,c+r[i-1][0],.07,Y(r[i-1][1])),spot(f,c+R[i-1][0],.07,Y(R[i-1][1])),spot(f,c+R[i][0],.07,Y(R[i][1])))})}
      if(extra)ops.push(...extra(f,Y,{light,plate,ledge,loose,bay})||[])
      k.using({ink,kind},()=>{front(k,f,ring,ops)
        // The back of the wall where it stands above the roof, and its sides.
        const b=F(f.at(long,-thick),f.at(0,-thick)),r=top.map(([u,v])=>[long-u,Y(v)]);front(k,b,[[0,Y(h-1.6)],[long,Y(h-1.6)],...r.reverse()],ops.filter(q=>q[6]==='open').map(q=>[...q.slice(0,5),0,'open']))
        for(const [u,s] of [[0,1],[long,-1]]){const q=[spot(f,u,-thick,Y(-1.2)),spot(f,u,0,Y(-1.2)),spot(f,u,0,Y(h)),spot(f,u,-thick,Y(h))];k.quad(...s>0?q:q.reverse())}})
      loose(trim,PLAIN,()=>{
        for(let i=1;i<top.length;i++){const [p,q]=[top[i],top[i-1]],l=Math.hypot(q[0]-p[0],q[1]-p[1]);if(l<.05)continue
          // The upper side of the wall, a little wider than the wall; seen from the front as a pale line.
          const e=cope?.07:0,w=cope?.13:0,m=[-(q[1]-p[1])/l*w,(q[0]-p[0])/l*w],A=o=>spot(f,p[0]+m[0],o,Y(p[1]+m[1])),B=o=>spot(f,q[0]+m[0],o,Y(q[1]+m[1]));k.quad(A(e),B(e),B(-thick-e),A(-thick-e));if(cope){k.quad(spot(f,p[0]-m[0]*.6,e,Y(p[1]-m[1]*.6)),spot(f,q[0]-m[0]*.6,e,Y(q[1]-m[1]*.6)),B(e),A(e))}}
        for(const [v,o=.14,high=.22,a=0,b=long] of bands)ledge(f,a-o*.3,b+o*.3,Y(v),Y(v+high),o)
        for(const [c,y0,y1,w=.34,o=.07] of strips){plate(f,c-w/2,c+w/2,Y(y0),Y(y1),o);for(const s of [-1,1])k.quad(...(s>0?q=>q:q=>q.reverse())([spot(f,c+s*w/2,o,Y(y0)),spot(f,c+s*w/2,0,Y(y0)),spot(f,c+s*w/2,0,Y(y1)),spot(f,c+s*w/2,o,Y(y1))]))}
        for(const [w,v,r] of curls)for(const s of [-1,1]){const m=9,q=(i,t,o)=>spot(f,mid+s*w+Math.cos(i/m*6.2832)*r*t,o,Y(v)+Math.sin(i/m*6.2832)*r*t);for(let i=0;i<m;i++){k.quad(q(i,1,0),q(i+1,1,0),q(i+1,1,.13),q(i,1,.13));k.quad(q(i,1,.13),q(i+1,1,.13),q(i+1,.55,.13),q(i,.55,.13));k.tri(q(i,.42,.12),q(i+1,.42,.12),spot(f,mid+s*w,.16,Y(v)),[[0,0],[.1,0],[.05,.1]])}}})
      if(plinth)loose(foot,PLAIN,()=>{let from=0;for(const [c,w] of [...door?[door]:[],...shops.map(s=>[s[0],s[1],1]).filter(()=>plinth>.4)].sort((a,b)=>a[0]-b[0])){if(c-w/2-from>.1)ledge(f,from,c-w/2,Y(-1),Y(Math.min(plinth,.35)),.06);from=c+w/2}if(long-from>.1)ledge(f,from,long,Y(-1),Y(Math.min(plinth,.35)),.06)})
    }
    name?k.using({item:{name,text}},body):body()
    return f
  }
  return {draw,light,plate,ledge,loose,bay}
}
/** Iron lamp of a town, its light over the ground. */
export const lamp=(k,x,z,y,{h=3.9,ink='#2d3a35'}={})=>k.using({ink,kind:IRON,loose:true},()=>{k.cone(x,z,.13,.07,y,y+1,6);k.cone(x,z,.05,.045,y+1,y+h,5);k.cone(x,z,.1,.21,y+h,y+h+.5,4);k.cone(x,z,.24,.02,y+h+.5,y+h+.75,4);k.using({ink:'#f3dd9a',kind:GLASS},()=>k.cone(x,z,.11,.2,y+h+.03,y+h+.46,4))})
