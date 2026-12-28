import {F,front,spot} from './timber.js'
import {mason} from './facade.js'
import {area,BRICK,GLASS,IRON,PLAIN,TILES,WOOD} from './kit.js'

// Parts of the brick churches along the Baltic: tall windows with bars of brick in stepped jambs, white blind niches, friezes, stepped
// buttresses, half arches, steep roofs and thin spires of copper. A face is F(a, b), left to right as seen from outside, so every part
// works on a wall in any direction. D(u, v) turns the axes of a church into x and z; places given as [u, v] go through it.
export const BRICKS={brick:'#a97863',deep:'#8f5f4e',glaze:'#4a332d',white:'#e6dfd0',copper:'#83b5a2',tile:'#ab6a55',glass:'#38424a'}

/** turn: degrees that D turns by, for towers with n sides. fine: false leaves out jambs, bars and friezes, for a whole city around it. */
export function brickwork(k,{D=(u,v)=>[u,v],turn=0,fine=true,...inks}={}){
  const c={...BRICKS,...inks},{block}=mason(k,{trim:c.deep,metal:c.glaze}),P=(f,u,y,o=0)=>spot(f,u,o,y),at=([u,v,y])=>{const [x,z]=D(u,v);return [x,y,z]}
  const paint=(ink,draw,kind=BRICK)=>k.using({ink,kind},draw),loose=(ink,draw,kind=PLAIN)=>k.using({ink,kind,loose:true},draw)
  /** The wall between two places of the church; those of a ring, each seen from outside. */
  const side=(a,b)=>F(D(...a),D(...b)),sides=ring=>{const r=area(ring)>0?[...ring].reverse():ring;return r.map((p,i)=>side(p,r[(i+1)%r.length]))}
  /** A wall from y0 to y1, or of any outline [[u, y]…], with the openings that the parts below give. */
  const wall=(f,y0,y1,ops=[],{ink=c.brick,ring,o=0,kind=BRICK}={})=>paint(ink,()=>front(k,f,ring||[[0,y0],[f.long,y0],[f.long,y1],[0,y1]],ops,o),kind)
  /** The outline of a wall with a gable: its foot, the eaves and the point. */
  const gabled=(f,y0,y1,top,mid=f.long/2)=>[[0,y0],[f.long,y0],[f.long,y1],[mid,top],[0,y1]]
  /** A pointed arch, w wide and h high; rise: height of its bow as a part of w. */
  function ogive(w,h,rise=.866,n=fine?5:3){
    const s=h-w*rise,right=Array.from({length:n+1},(_,i)=>{const t=i/n*Math.PI/3;return [-w/2+w*Math.cos(t),s+w*rise*Math.sin(t)/.8660254]})
    return [[-w/2,0],[w/2,0],...right,...right.slice(0,-1).reverse().map(([x,y])=>[-x,y])]
  }
  const disc=(r,n=fine?20:12)=>Array.from({length:n},(_,i)=>{const t=i/n*6.28319-1.5708;return [r*Math.cos(t),r+r*Math.sin(t)]})
  const strip=(f,list,w,o)=>{for(let i=1;i<list.length;i++){const [a,b]=[list[i-1],list[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,n=[-(b[1]-a[1])/l*w/2,(b[0]-a[0])/l*w/2];k.quad(P(f,a[0]-n[0],a[1]-n[1],o),P(f,b[0]-n[0],b[1]-n[1],o),P(f,b[0]+n[0],b[1]+n[1],o),P(f,a[0]+n[0],a[1]+n[1],o))}}
  const fill=(f,u,y,ring,o,ink,kind=PLAIN)=>loose(ink,()=>k.polygon(ring.map(([a,b])=>P(f,u+a,y+b,o))),kind)
  const hole=(f,u,y,ring,deep)=>[f.at(u),y,ring,2*Math.max(...ring.map(p=>p[0])),Math.max(...ring.map(p=>p[1])),deep,'open']
  /** Jambs that narrow inwards: rings of outlines, each `step` deeper than the one before. Gives the hole for the wall. */
  function jambs(f,u,y,rings,step,{ink=c.deep,o=0}={}){
    const p=([a,b],d)=>P(f,u+a,y+b,o-d)
    loose(ink,()=>rings.forEach((r,i)=>{const next=rings[i+1];if(next)r.forEach((a,j)=>{const e=(j+1)%r.length;k.quad(p(r[e],(i+1)*step),p(next[e],(i+1)*step),p(next[j],(i+1)*step),p(a,(i+1)*step));if(i)k.quad(p(a,i*step),p(r[e],i*step),p(r[e],(i+1)*step),p(a,(i+1)*step))})}))
    return hole(f,u,y,rings[0],step)
  }
  /**
   * A pointed window: w and h of its glass, n lights. steps: of the jambs; rose: a circle over the lights; hood: a dark bow of glazed brick
   * around it; panel: a colour instead of glass, which makes it a blind niche. Gives the opening for wall().
   */
  function window(f,u,y,w,h,{n=2,steps=fine?2:0,step=.22,rise=.866,rose=false,hood=fine,panel,ink=c.brick,o=0,sill=true}={}){
    const rings=Array.from({length:steps+1},(_,i)=>ogive(w+(steps-i)*.3,h+(steps-i)*.18,rise)),deep=step*(steps||1),q=o-deep+.1,top=h-w*rise
    fill(f,u,y,rings.at(-1),o-deep+.02,panel||c.glass,panel?PLAIN:GLASS)
    if(n>1)loose(ink,()=>{
      const e=w/n,head=v=>{const a=Math.abs(v)/w+.5;return y+top+w*rise*Math.sqrt(Math.max(0,1-a*a))/.8660254}
      for(let i=1;i<n;i++){const v=-w/2+i*e;strip(f,[[u+v,y],[u+v,rose?y+top:head(v)]],.17,q)}
      if(!fine)return
      for(let i=0;i<n;i++){const v=u-w/2+(i+.5)*e,m=(n%2&&i===(n-1)/2&&!rose)?w*.42:0,b=y+top+m-e*.15;if(m)continue;strip(f,[[v-e/2,b-e*.3],[v-e*.27,b+e*.35],[v,b+e*.62],[v+e*.27,b+e*.35],[v+e/2,b-e*.3]],.14,q)}
      if(rose){const r=w*.22,m=y+top+w*rise*.5;strip(f,disc(r,10).concat([[0,0]]).map(([a,b])=>[u+a,m-r+b]),.15,q);for(let i=0;i<4;i++){const t=i*1.5708;strip(f,[[u+Math.cos(t)*r*.25,m+Math.sin(t)*r*.25],[u+Math.cos(t)*r,m+Math.sin(t)*r]],.1,q)}}
    })
    if(sill&&fine)loose(c.glaze,()=>{const a=w/2+steps*.15+.1;k.quad(P(f,u-a,y-.12,o+.1),P(f,u+a,y-.12,o+.1),P(f,u+a,y+.12,o-deep),P(f,u-a,y+.12,o-deep))})
    if(hood)loose(c.glaze,()=>{const r=ogive(w+steps*.3+.5,h+steps*.18+.3,rise);strip(f,r.slice(2).map(([a,b])=>[u+a,y+b]),.16,o+.05)})
    return jambs(f,u,y,steps?rings:[rings[0],rings[0]],step,{o})
  }
  /** A flat niche of plaster under a pointed arch, alone or with n arches in one. */
  const niche=(f,u,y,w,h,{ink=c.white,deep=.16,n=1,o=0}={})=>{
    const ring=ogive(w,h);fill(f,u,y,ring,o-deep,ink)
    if(n>1&&fine)loose(c.brick,()=>{for(let i=1;i<n;i++)strip(f,[[u-w/2+i*w/n,y],[u-w/2+i*w/n,y+h-w*.5]],.14,o-.04)})
    return hole(f,u,y,ring,deep)
  }
  /** A portal: jambs in many steps, a door below and a field above it. */
  function portal(f,u,y,w,h,{steps=4,step=.28,wide=.42,door='#5a4433',field=c.white,high=h-w*.86,o=0}={}){
    const rings=Array.from({length:steps+1},(_,i)=>ogive(w+(steps-i)*wide,h+(steps-i)*wide*.6)),d=o-step*steps+.02
    fill(f,u,y,rings.at(-1),d,field);loose(door,()=>k.quad(P(f,u-w/2,y,d+.05),P(f,u+w/2,y,d+.05),P(f,u+w/2,y+high,d+.05),P(f,u-w/2,y+high,d+.05)),WOOD)
    loose(c.deep,()=>{strip(f,[[u-w/2,y+high],[u+w/2,y+high]],.3,d+.12);strip(f,[[u,y],[u,y+high]],.16,d+.1)})
    return jambs(f,u,y,rings,step,{o,ink:c.brick})
  }
  const ledge=(f,y,{h=.3,out=.16,a=0,b=f.long,ink=c.glaze}={})=>loose(ink,()=>block(f,a,b,y,y+h,out,-.06,out*.5))
  /** A white band with small pointed arches, or with a lattice of glazed bricks, below a dark edge. */
  function frieze(f,y,{a=0,b=f.long,h=.85,every=.95,lattice=false,ink=c.white,o=0}={}){
    loose(ink,()=>k.quad(P(f,a,y,o+.03),P(f,b,y,o+.03),P(f,b,y+h,o+.03),P(f,a,y+h,o+.03)));ledge(f,y+h,{a,b,h:.2,out:o+.2});if(!fine)return
    const n=Math.max(1,Math.round((b-a)/every)),e=(b-a)/n;loose(lattice?c.glaze:c.brick,()=>{for(let i=0;i<n;i++){const m=a+(i+.5)*e
      if(lattice){strip(f,[[m-e/2,y],[m+e/2,y+h]],.16,o+.07);strip(f,[[m-e/2,y+h],[m+e/2,y]],.16,o+.09)}
      else strip(f,[[m-e/2,y-.1],[m-e*.4,y+h*.35],[m,y+h*.85],[m+e*.4,y+h*.35],[m+e/2,y-.1]],.17,o+.08)}})
  }
  /** A buttress in stages, each [foot, top, how far out], with sloping stones of glazed brick between them and on top. */
  function buttress(f,u,w,stages,{ink=c.brick,cap=c.glaze,slope=1.1,o=0}={}){
    paint(ink,()=>{for(const [y0,y1,out] of stages)block(f,u-w/2,u+w/2,y0,y1,o+out,o-.1)})
    stages.forEach(([,y,out],i)=>{const back=stages[i+1]?.[2]??-.05,q=w/2+.06,p=(a,b,d)=>P(f,u+a,b,o+d),up=y+(out-back)*slope
      loose(cap,()=>k.quad(p(-q,y-.05,out+.08),p(q,y-.05,out+.08),p(q,up,back),p(-q,up,back)))
      paint(ink,()=>{k.tri(p(q-.06,y,out),p(q-.06,y,back),p(q-.06,up,back),[[0,0],[1,0],[1,1]]);k.tri(p(.06-q,y,back),p(.06-q,y,out),p(.06-q,up,back),[[0,0],[1,0],[0,1]])})})
  }
  /** A half arch from a place on the high wall to the pier outside: heights of its back and of its under side at both ends, how far the pier reaches. */
  function flyer(a,b,[top0,top1],[under0,under1],[p0,p1],foot,{w=1.1,cap=c.tile}={}){
    const [x0,z0]=D(...a),[x1,z1]=D(...b),l=Math.hypot(x1-x0,z1-z0),n=fine?7:3,bow=Array.from({length:n+1},(_,i)=>{const t=i/n*Math.PI/2;return [-.05+p0*Math.sin(t),under1+(under0-under1)*Math.cos(t)]})
    paint(c.brick,()=>k.plate({x:x0,z:z0,ux:(x1-x0)/l,uz:(z1-z0)/l},[...bow,[p0,foot],[p1,foot],[p1,top1],[-.05,top0]],[],w))
    loose(cap,()=>k.beam([x0,top0+.1,z0],[x0+(x1-x0)/l*(p1+.15),top1+.05,z0+(z1-z0)/l*(p1+.15)],w+.25,.22))
  }
  /** One side of a roof through places [u, v, y]; which way round does not matter. */
  const roof=(points,{ink=c.tile,kind=TILES}={})=>k.using({ink,kind,loose:'roof'},()=>{
    const q=points.map(at);let up=0;q.forEach((p,i)=>{const r=q[(i+1)%q.length];up+=(p[2]-r[2])*(p[0]+r[0])});k.polygon(up>0?q:q.reverse())})
  /** The ridge of a roof. */
  const ridge=(a,b,ink=c.tile)=>loose(ink,()=>k.beam(at(a),at(b),.4,.25))
  /** A body with n flat sides through [[half its width, height]…]; one side looks along the church, or a corner if `corner`. */
  function prism(u,v,list,{n=8,ink=c.brick,kind=BRICK,cap=false,corner=false,roof:top=false}={}){
    const [x,z]=D(u,v),p=(i,[r,y])=>{const a=(90+turn+(i+(corner?0:.5))*360/n)/57.29578,q=r/Math.cos(Math.PI/n);return [x+Math.sin(a)*q,y,z-Math.cos(a)*q]}
    k.using({ink,kind,...top?{loose:'roof'}:{}},()=>{for(let l=1;l<list.length;l++)for(let i=0;i<n;i++){const [a,b]=[list[l-1],list[l]];if(b[0]<.03)k.polygon([p(i+1,a),p(i,a),p(0,[0,b[1]])]);else k.quad(p(i+1,a),p(i,a),p(i,b),p(i+1,b))}
      if(cap)k.polygon(Array.from({length:n},(_,i)=>p(n-1-i,list.at(-1))))})
    return Array.from({length:n},(_,i)=>r=>{const [a,b]=[p(i+1,[r,0]),p(i,[r,0])];return F([a[0],a[2]],[b[0],b[2]])})
  }
  /** A thin roof of copper with a ball and a cross or vane. */
  function spire(u,v,r,y0,y1,{n=8,ink=c.copper,flare=1.18,ball=Math.min(.35,(y1-y0)*.02+.1),mast=(y1-y0)*.1+.6,gold='#c9a24a',corner=false}={}){
    const h=y1-y0;prism(u,v,[[r*flare,y0],[r*.95,y0+h*.07],[.04,y1]],{n,ink,kind:PLAIN,corner,roof:true});prism(u,v,[[.05,y0-.02],[r*flare,y0]],{n,ink:c.glaze,kind:PLAIN,corner})
    const [x,z]=D(u,v);loose(gold,()=>{k.cone(x,z,.05,ball,y1-.1,y1+ball*.9,6);k.cone(x,z,ball,.04,y1+ball*.9,y1+ball*1.9,6);k.beam([x,y1,z],[x,y1+mast,z],.07);k.beam([x-mast*.16,y1+mast*.78,z],[x+mast*.16,y1+mast*.78,z],.07)},IRON)
  }
  /** The slopes of a gable: a coping of brick, on request with small steps of glazed bricks. */
  const coping=(f,y,top,{mid=f.long/2,ink=c.brick,w=.6,over=.15}={})=>loose(ink,()=>{for(const [a,b] of [[-over,mid],[mid,f.long+over]])k.beam(P(f,a,a<b&&b===mid?y:top,-.12),P(f,b,b===mid?top:y,-.12),w,.35)})
  /** A clock on a wall. */
  const clock=(f,u,y,r,o=.1,{ink='#2d2f31',gold='#e2d6ae'}={})=>{const round=q=>disc(q,20).map(([a,b])=>[a,b-q]);fill(f,u,y,round(r),o,ink);loose(gold,()=>{for(let i=0;i<12;i++){const t=i*.5236;strip(f,[[u+Math.sin(t)*r*.72,y+Math.cos(t)*r*.72],[u+Math.sin(t)*r*.93,y+Math.cos(t)*r*.93]],r*.07,o+.02)}strip(f,[[u,y],[u+r*.5,y+r*.28]],r*.09,o+.03);strip(f,[[u,y],[u-r*.12,y+r*.78]],r*.06,o+.04)})}
  return {c,P,at,paint,loose,side,sides,wall,gabled,ogive,disc,strip,fill,hole,jambs,window,niche,portal,ledge,frieze,buttress,flyer,roof,ridge,prism,spire,coping,clock,block}
}
