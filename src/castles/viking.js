import {arc,at,CLOTH,DARK,DAUB,frame,LEAVES,PLAIN,PLASTER,rect,SOIL,THATCH,WATTLE,WOOD} from './kit.js'

// Parts of Viking towns and villages: houses under reed, fences, lanes, jetties, clinker-built ships. Used by haithabuTown.js.
export const chance=i=>{const s=Math.sin(i*127.1+3.7)*43758.5453;return s-Math.floor(s)}
const toLine=([ax,az],[bx,bz],x,z)=>{const ex=bx-ax,ez=bz-az,t=Math.max(0,Math.min(1,((x-ax)*ex+(z-az)*ez)/(ex*ex+ez*ez||1)));return Math.hypot(ax+ex*t-x,az+ez*t-z)}
export const near=(line,x,z)=>{let d=1e9;for(let i=1;i<line.length;i++)d=Math.min(d,toLine(line[i-1],line[i],x,z));return d}
/** Compass bearing from a to b. */
export const heading=(a,b)=>Math.atan2(b[0]-a[0],a[1]-b[1])*57.2958

/** Parts of a Viking town: houses, fences, ways, jetties, ships. G(x, z): the ground without rampart. */
export function town(k,G){
  const loose=(ink,kind,draw)=>k.using({ink,kind,loose:true},draw),both=(...q)=>{k.quad(...q);k.quad(...[...q].reverse())}
  const upright=(p,q,y0,y1,h)=>[[p,y0],[q,y0],[q,y1],[p,y1]].map(([u,v])=>h?[v,u]:[u,v])
  /** A ribbon on the ground. along: boards lie across it. */
  const lane=(line,w,ink,kind=PLASTER,{lift=.21,y=(x,z)=>G(x,z)+lift,every=7}={})=>loose(ink,kind,()=>{let s=0;for(let i=1;i<line.length;i++){
    const [a,b]=[line[i-1],line[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/l*w/2,(b[1]-a[1])/l*w/2],m=Math.ceil(l/every),p=(t,e)=>{const x=a[0]+(b[0]-a[0])*t-u[1]*e,z=a[1]+(b[1]-a[1])*t+u[0]*e;return [x,y(x,z),z]}
    for(let j=0;j<m;j++){const v0=s+l*j/m,v1=s+l*(j+1)/m;k.quad(p(j/m,1),p((j+1)/m,1),p((j+1)/m,-1),p(j/m,-1),[[0,v0],[0,v1],[w,v1],[w,v0]])}
    if(i<line.length-1&&kind!==WOOD)k.polygon(arc(...b,w/2,0,360,8).map(([x,z])=>[x,y(x,z),z]).reverse());s+=l
  }})
  /** A fence of wattle or of split planks. */
  const fence=(line,{h=1,ink='#8a7050',planks=false}={})=>loose(ink,planks?WOOD:WATTLE,()=>{for(let i=1;i<line.length;i++){
    const [a,b]=[line[i-1],line[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),m=Math.ceil(l/3);for(let j=0;j<m;j++){const p=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],[q,r]=[p(j/m),p((j+1)/m)],y0=G(...q),y1=G(...r),e=h*(.9+chance(q[0]+q[1])*.2),t=planks?[[0,0],[0,3],[h,3],[h,0]]:[[0,0],[3,0],[3,h],[0,h]],w=[[q[0],y0-.15,q[1]],[r[0],y1-.15,r[1]],[r[0],y1+e,r[1]],[q[0],y0+e,q[1]]]
      k.quad(...w,t);k.quad(w[1],w[0],w[3],w[2],[t[1],t[0],t[3],t[2]]);k.beam([q[0],y0-.1,q[1]],[q[0],y0+e+.18,q[1]],.09)}
  }})
  const CLAY=['#c69a5e','#b98d57','#cda56c','#a98455','#bd9660','#b39468'],REED=['#887c68','#7a6f5e','#94866c','#81745f','#9b8c6e'],OAK=['#8a7458','#7a6750','#97805f'],BEAM='#75634c'
  /**
   * A house. The long side runs along turn. roof: 'gable', 'hip' (a small opening for the smoke is left under the ridge) or 'low', down to the ground.
   * wall: 'clay', 'stave' (upright split planks) or 'board'; gables: the same for the gable ends. props: slanting posts before the long walls. doors: [[side, place]], side 0 and 1 the
   * gables at the start and the end, 2 and 3 the long walls to the left and to the right.
   */
  const house=(x,z,turn,l,w,i,{eaves=1.95,rise=w*.56,roof='gable',wall='clay',gables=wall,props=false,doors=[[2,0]],ink,reed=REED[Math.floor(chance(i+.3)*5)],moss=true,fine=true,bare=false}={})=>{
    const f=frame(x,z,turn),ys=rect(f,l,w).map(p=>G(...p)),y=ys.reduce((a,b)=>a+b)/4+.05,foot=Math.min(...ys)-.4,a=l/2,b=w/2,c=(u,v,h)=>{const [p,q]=at(f,u,v);return [p,h,q]},low=roof==='low',E=y+(low?.35:eaves),T=E+rise,o=low?.35:.55,t=low?.16:.3,slant=Math.hypot(b+o,rise*(b+o)/b)
    const drop=o*rise/b,paint=(kind,draw)=>loose(kind==='clay'?ink||CLAY[Math.floor(chance(i)*6)]:OAK[Math.floor(chance(i+.6)*3)],kind==='clay'?DAUB:WOOD,draw),wood=kind=>kind==='stave'
    const long=(s)=>{const q=[c(-s*a,s*b,foot),c(s*a,s*b,foot),c(s*a,s*b,E-.05),c(-s*a,s*b,E-.05)];k.quad(...q,upright(0,l,foot-y,eaves,wood(wall)))}
    const cap=(s)=>{const q=[c(s*a,s*b,foot),c(s*a,-s*b,foot),c(s*a,-s*b,E-.05),c(s*a,s*b,E-.05)];k.quad(...q,upright(0,w,foot-y,eaves,wood(gables)));if(roof==='gable'||low){const h=[[0,eaves],[w,eaves],[b,eaves+rise]].map(([u,v])=>wood(gables)?[v,u]:[u,v]);k.tri(c(s*a,s*b,E-.05),c(s*a,-s*b,E-.05),c(s*a,0,T-.05),h)}}
    if(!low)paint(wall,()=>{long(1);long(-1)});paint(gables,()=>{cap(1);cap(-1)})
    // Thatch with the thickness of its edge.
    const thatch=()=>{
      const g=.42,e=E-drop,peak=T+.05
      if(roof!=='hip'){for(const s of bare?[-1]:[-1,1]){
        const A=a+g,p=[c(-s*A,s*(b+o),e),c(s*A,s*(b+o),e),c(s*A,0,peak),c(-s*A,0,peak)],n=p.map(([u,h,v])=>[u,h-t,v]);k.quad(...p,[[0,0],[l,0],[l,slant],[0,slant]]);k.quad(n[0],n[1],p[1],p[0],[[0,-.3],[l,-.3],[l,0],[0,0]])
        k.quad(n[1],n[2],p[2],p[1],[[0,0],[0,slant],[.3,slant],[.3,0]]);k.quad(n[3],n[0],p[0],p[3],[[0,slant],[0,0],[.3,0],[.3,slant]]);if(fine)k.quad(n[3],n[2],n[1],n[0])}
      }else{
        const run=Math.min(b*.92,a*.6),s0=.83,W=b+o,A=a+o,end=a-run+.12,cut=A+(end-A)*s0,H=e+(peak-e)*s0,v0=W*(1-s0)
        for(const s of [-1,1]){
          const p=[c(-s*A,s*W,e),c(s*A,s*W,e),c(s*cut,s*v0,H),c(s*end,0,peak),c(-s*end,0,peak),c(-s*cut,s*v0,H)],t0=[[0,0],[2*A,0],[A+cut,slant*s0],[A+end,slant],[A-end,slant],[A-cut,slant*s0]];for(let j=1;j<5;j++)k.tri(p[0],p[j],p[j+1],[t0[0],t0[j],t0[j+1]])
          const q=[c(s*A,s*W,e),c(s*A,-s*W,e),c(s*cut,-s*v0,H),c(s*cut,s*v0,H)];k.quad(...q,[[0,0],[2*W,0],[W+v0,slant*s0],[W-v0,slant*s0]])
          const m=r=>[r[0],r[1]-t,r[2]];k.quad(m(p[0]),m(p[1]),p[1],p[0],[[0,-.3],[2*A,-.3],[2*A,0],[0,0]]);k.quad(m(q[0]),m(q[1]),q[1],q[0],[[0,-.3],[2*W,-.3],[2*W,0],[0,0]])
          loose('#241e18',DARK,()=>k.tri(c(s*(cut-.05),s*v0,H),c(s*(cut-.05),-s*v0,H),c(s*end,0,peak-.02),[[0,0],[1,0],[.5,1]]));if(fine){k.quad(m(p[1]),m(p[0]),c(-s*a,s*b,E+.05),c(s*a,s*b,E+.05));k.quad(m(q[1]),m(q[0]),c(s*a,s*b,E+.05),c(s*a,-s*b,E+.05))}
        }
      }
    }
    loose(reed,THATCH,thatch)
    // One slope of the roof left off, to look inside: rafters, laths and the inner faces of the walls.
    if(bare){loose(BEAM,WOOD,()=>{for(let j=0;j<=6;j++){const u=-a+l*j/6;k.beam(c(u,b+o,E-drop),c(u,0,T),.13)}for(const e of [.3,.6])k.beam(c(-a,b*(1-e),E+rise*e+.1),c(a,b*(1-e),E+rise*e+.1),.07);k.beam(c(-a-.3,0,T+.02),c(a+.3,0,T+.02),.18)})
      paint(wall,()=>{const i=.12;for(const s of [-1,1]){k.quad(c(s*a,s*(b-i),y),c(-s*a,s*(b-i),y),c(-s*a,s*(b-i),E-.05),c(s*a,s*(b-i),E-.05),upright(0,l,0,eaves,wood(wall)));k.quad(c(-s*a,s*b,E-.05),c(s*a,s*b,E-.05),c(s*a,s*(b-i),E-.05),c(-s*a,s*(b-i),E-.05));const v=[c(s*(a-i),-s*b,y),c(s*(a-i),s*b,y),c(s*(a-i),s*b,E-.05),c(s*(a-i),0,T-.05),c(s*(a-i),-s*b,E-.05)];k.polygon(v)}})
      loose('#8a7655',SOIL,()=>k.quad(c(-a,b,y+.02),c(a,b,y+.02),c(a,-b,y+.02),c(-a,-b,y+.02)))}
    // Barge boards that cross above the ridge, and an opening for the smoke in the gable.
    if(fine&&roof==='gable'){const g=a+.45,e=chance(i+.21)<.6?.42:.05,m=rise/b;loose('#6b5a46',WOOD,()=>{for(const s of [-1,1])for(const v of bare?[-1]:[-1,1])both(c(s*g,v*(b+o),E-drop-.14),c(s*g,-v*e,T+.03+e*m-.14),c(s*g,-v*e,T+.05+e*m+.08),c(s*g,v*(b+o),E-drop+.08))})
      loose('#1d1813',DARK,()=>{for(const s of [-1,1])k.quad(c(s*(a+.06),s*.24,T-1.05),c(s*(a+.06),-s*.24,T-1.05),c(s*(a+.06),-s*.16,T-.6),c(s*(a+.06),s*.16,T-.6))})}
    // A small window with its shutter in a long wall.
    if(fine&&chance(i+.13)<.55&&!bare){const s=chance(i+.17)<.5?1:-1,u=l*(.16+chance(i+.19)*.14)*(chance(i+.23)<.5?1:-1),q=(u0,u1,h0,h1,d)=>k.quad(c(s*u0,s*(b+d),h0),c(s*u1,s*(b+d),h0),c(s*u1,s*(b+d),h1),c(s*u0,s*(b+d),h1));loose('#5f4d39',WOOD,()=>{q(u-.36,u+.36,y+.92,y+1.5,.055);q(u+.38,u+.92,y+.95,y+1.47,.075)});loose('#17130f',DARK,()=>q(u-.25,u+.25,y+1,y+1.42,.07))}
    if(moss)loose(chance(i+.8)<.5?'#666a3e':'#737148',SOIL,()=>{const L=roof==='hip'?a-Math.min(b*.92,a*.6)+.1:a+.44,r=.42,h=r*rise/b;for(const s of [-1,1])k.quad(c(-s*L,s*r,T+.12-h),c(s*L,s*r,T+.12-h),c(s*L,0,T+.24),c(-s*L,0,T+.24))})
    if(low){loose('#1d1813',DARK,()=>k.quad(c(-a-.04,-.4,y),c(-a-.04,.4,y),c(-a-.04,.35,y+1.35),c(-a-.04,-.35,y+1.35)));return}
    const bar=(s,u,h0,h1,r=.09)=>k.quad(c(s*(u-r),s*(b+.05),h0),c(s*(u+r),s*(b+.05),h0),c(s*(u+r),s*(b+.05),h1),c(s*(u-r),s*(b+.05),h1)),n=Math.max(2,Math.round(l/2.1))
    if(wall==='clay')loose(BEAM,PLAIN,()=>{for(const s of [-1,1])for(let j=0;j<=n;j++)bar(s,Math.max(-a+.09,Math.min(a-.09,-a+l*j/n)),y-.2,E)})
    if(gables==='clay'&&roof==='gable')loose(BEAM,PLAIN,()=>{for(const s of [-1,1]){const p=(v,h)=>c(s*(a+.05),s*v,h);k.quad(p(b,E-.02),p(-b,E-.02),p(-b,E+.18),p(b,E+.18));for(const v of [-b+.09,0,b-.09])k.quad(p(v+.09,v?y-.2:E),p(v-.09,v?y-.2:E),p(v-.09,v?E:T-.2),p(v+.09,v?E:T-.2))}})
    if(props)loose(BEAM,WOOD,()=>{for(const s of [-1,1])for(let j=0;j<=n;j++){const u=-a+.15+(l-.3)*j/n;k.beam(c(u,s*(b+.85),y-.2),c(u,s*(b+.12),E-.4),.17,.13)}})
    for(const [side,u] of doors){
      const s=side%2?1:-1,p=side<2?(v,h,d)=>c(s*(a+d),u-s*v,h):(v,h,d)=>c(u+s*v,s*(b+d),h),q=(v0,v1,h0,h1,d)=>k.quad(p(v0,h0,d),p(v1,h0,d),p(v1,h1,d),p(v0,h1,d))
      loose('#17130f',DARK,()=>q(-.42,.42,y+.02,y+1.72,.07));loose('#6d5a43',WOOD,()=>{q(-.56,-.4,y,y+1.88,.09);q(.4,.56,y,y+1.88,.09);q(-.6,.6,y+1.7,y+1.88,.1)})
      if(chance(i+u)<.6)loose(OAK[1],WOOD,()=>{const w0=[p(.44,y+.05,.08),p(1.02,y+.05,.62),p(1.02,y+1.68,.62),p(.44,y+1.68,.08)],t0=[[0,0],[0,.8],[1.6,.8],[1.6,0]];k.quad(...w0,t0);k.quad(w0[1],w0[0],w0[3],w0[2],[t0[1],t0[0],t0[3],t0[2]])})
    }
  }
  /** A yard of trodden earth. soft: how far it fades into the grass around it. */
  const yard=(f,l,w,ink='#8d7b58',soft=0)=>loose(ink,SOIL,()=>{const p=(a,b,h=.17)=>{const [x,z]=at(f,a,b);return [x,G(x,z)+h,z]}
    if(soft){const m=[[-l/2,-w/2],[0,-w/2],[l/2,-w/2],[l/2,0],[l/2,w/2],[0,w/2],[-l/2,w/2],[-l/2,0]],e=([a,b])=>[a+Math.sign(a)*soft,b+Math.sign(b)*soft],i=([a,b])=>[a*.72,b*.72],u=v=>[1e4+v,0];m.forEach((q,j)=>{const r=m[(j+1)%8];k.quad(p(...i(r)),p(...r),p(...q),p(...i(q)),[u(0),u(.3),u(.3),u(0)]);k.quad(p(...r),p(...e(r),.04),p(...e(q),.04),p(...q),[u(.3),u(1),u(1),u(.3)]);k.tri(p(...i(r)),p(...i(q)),p(0,0),[u(0),u(0),u(0)])});return}
    const n=Math.ceil(l/8);for(let i=0;i<n;i++){const u=-l/2+l*i/n,v=u+l/n;k.quad(p(u,w/2),p(v,w/2),p(v,-w/2),p(u,-w/2))}})
  const stake=(x,z,y0,y1,r=.16)=>k.cone(x,z,r,r*.7,y0,y1,5,{under:false})
  /** A jetty on piles. */
  const jetty=(a,b,w,{y=1.05,ink='#8f7f68',rail=true}={})=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),f=frame((a[0]+b[0])/2,(a[1]+b[1])/2,heading(a,b)),c=(u,v,h)=>{const [p,q]=at(f,u,v);return [p,h,q]}
    loose(ink,WOOD,()=>{const h=l/2,g=w/2;k.quad(c(-h,g,y),c(h,g,y),c(h,-g,y),c(-h,-g,y),[[0,0],[0,l],[w,l],[w,0]]);for(const s of [-1,1])k.quad(c(-s*h,s*g,y-.28),c(s*h,s*g,y-.28),c(s*h,s*g,y),c(-s*h,s*g,y));k.quad(c(h,g,y-.28),c(h,-g,y-.28),c(h,-g,y),c(h,g,y));k.quad(c(-h,-g,y-.28),c(-h,g,y-.28),c(-h,g,y),c(-h,-g,y))
      if(rail)for(const s of [-1,1])k.beam(c(-h,s*(g-.12),y+.06),c(h,s*(g-.12),y+.06),.2,.14)})
    loose('#5f5140',WOOD,()=>{const n=Math.round(l/2.6),m=Math.max(1,Math.round(w/3));for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const [x,z]=at(f,-l/2+l*i/n,-w/2+w*j/m);if(G(x,z)<.7)stake(x,z,-1.6,j%m||i%3?y-.05:y+.75,.17)}})
  }
  /** A clinker-built ship with its keel along turn. deep: how far it lies in the water, side: height of the side amidships, stem: height of the ends. */
  const ship=(x,z,turn,{l=16,w=3.4,deep=.6,side=.8,stem=2.4,mast=0,sail,set=true,shields=0,ink='#6b4d33',trim='#4b3727',cargo=false,y=0,dragon=false,oars=0}={})=>{
    const f=frame(x,z,turn),c=(a,b,h)=>{const [p,q]=at(f,a,b);return [p,y+h,q]},n=14,hull=t=>{const e=Math.abs(t),v=w/2*(1-e**2.7)**.85,b=-deep+(deep+stem*.45)*e**5,h=side+(stem*.8-side)*e**3.4;return [[0,b],[v*.66,b+(h-b)*.2],[v*.94,b+(h-b)*.58],[v,h]].map(([p,q])=>[t*l/2,p,q])}
    const rows=Array.from({length:n+1},(_,i)=>hull(-1+2*i/n))
    loose(ink,WOOD,()=>{for(let i=0;i<n;i++)for(let j=0;j<3;j++)for(const s of [-1,1]){const p=[rows[i][j],rows[i+1][j],rows[i+1][j+1],rows[i][j+1]],q=p.map(([a,b,h])=>c(a,s*b,h)),t=p.map(([a],e)=>[a,(j+(e>1?1:0))*.62]);if(s>0){k.quad(...q,t);if(j)k.quad(q[1],q[0],q[3],q[2],[t[1],t[0],t[3],t[2]])}else{k.quad(q[1],q[0],q[3],q[2],[t[1],t[0],t[3],t[2]]);if(j)k.quad(...q,t)}}})
    loose(trim,WOOD,()=>{for(const s of [-1,1])for(let i=0;i<n;i++)k.beam(c(rows[i][3][0],s*rows[i][3][1],rows[i][3][2]),c(rows[i+1][3][0],s*rows[i+1][3][1],rows[i+1][3][2]),.1,.09)
      for(const s of [-1,1]){const p=[[.985,stem*.4],[1.03,stem*.75],[1.045,stem],[1.02,stem*1.12]].map(([a,h])=>c(s*a*l/2,0,h));for(let i=0;i<3;i++)k.beam(p[i],p[i+1],.16,.2)}
      k.beam(c(-l*.4,w*.36,side+1),c(-l*.41,w*.4,-deep),.12,.3)})
    loose('#8b7355',WOOD,()=>{const top=i=>[rows[i][0][0],rows[i][2][1]*.93],h=.12;for(let i=2;i<n-2;i++){const [a,b]=top(i),[u,v]=top(i+1);k.quad(c(a,b,h),c(u,v,h),c(u,-v,h),c(a,-b,h),[[0,a],[0,u],[w,u],[w,a]])}for(let i=3;i<n-2;i++)k.beam(c(rows[i][3][0],-rows[i][3][1]*.96,side*.62),c(rows[i][3][0],rows[i][3][1]*.96,side*.62),.18,.06)})
    if(mast){loose('#a08055',WOOD,()=>{k.beam(c(0,0,0),c(0,0,mast),.22);if(sail&&set)k.beam(c(.2,-w*1.05,mast*.93),c(.2,w*1.05,mast*.93),.16);else{k.beam(c(-l*.3,.16,side+.95),c(l*.24,.16,side+1.1),.17);for(const e of [-.27,.2])k.beam(c(l*e,-w*.3,side*.6),c(l*e,.1,side+1),.1)}})
      loose('#3a322a',PLAIN,()=>{for(const [a,b,h] of [[l*.49,0,stem*.9],[-l*.49,0,stem*.9],[-.8,w*.48,side],[-.8,-w*.48,side],[.8,w*.48,side],[.8,-w*.48,side]])k.beam(c(0,0,mast*.95),c(a,b,h),.045)})
      if(sail){if(set)for(let j=0;j<6;j++)loose(j%2?sail[1]:sail[0],CLOTH,()=>{const at_=(v,t)=>c(.3+Math.sin(t*3.1)*l*.075,(v/6-.5)*w*2,mast*.92-t*mast*.68);for(let e=0;e<4;e++)both(at_(j,e/4),at_(j,(e+1)/4),at_(j+1,(e+1)/4),at_(j+1,e/4))});else{
        // The sail lies rolled along its yard, tied every metre or so.
        const m=7,q=e=>[-l*.27+l*.47*e/m,.16,side+1.12+.14*e/m-Math.abs(Math.sin(e*2.1))*.05],r=e=>.15+.05*Math.sin(e*1.9+1);loose('#d3c7ab',CLOTH,()=>{for(let e=0;e<m;e++)k.beam(c(...q(e)),c(...q(e+1)),r(e)*2,r(e)*1.7)});loose('#4a3d2e',PLAIN,()=>{for(let e=1;e<m;e++){const [u,v,h]=q(e);k.beam(c(u-.03,v,h),c(u+.03,v,h),.42,.38)}})}}}
    // Head of a beast on the stem and a vane, as on the longships of kings.
    if(dragon){const D=(a,h)=>c(l/2*1.03+a,0,stem+h);loose(trim,WOOD,()=>{k.beam(D(.03,.1),D(.12,.75),.17,.3);k.beam(D(.12,.75),D(.02,1.15),.15,.26);k.beam(D(-.08,1.15),D(.62,1.02),.17,.27);k.beam(D(.05,1.2),D(-.28,1.5),.08,.12);const S=(a,h)=>c(-l/2*1.03-a,0,stem+h);k.beam(S(0,.1),S(.1,.8),.13,.22);k.beam(S(.1,.8),S(-.25,1.15),.11,.18)});loose('#c7963a',PLAIN,()=>{both(D(-.3,.35),D(-.95,.5),D(-.9,.95),D(-.3,.8));for(const s of [-1,1])k.beam(c(l/2*1.03+.3,s*.06,stem+1.16),c(l/2*1.03+.36,s*.1,stem+1.16),.07)})}
    // Oars laid in along the thwarts.
    if(oars)loose('#a58a60',WOOD,()=>{for(let i=0;i<oars;i++)k.beam(c(-l*.26+i*.35,(i%2?1:-1)*w*(.14+.03*(i%4)),side*.68),c(l*.1+i*.35,(i%2?1:-1)*w*(.12+.03*(i%4)),side*.72),.07,.1)})
    for(let i=0;i<shields;i++)for(const s of [-1,1]){const t=-.62+1.24*(i+.5)/shields,p=hull(t)[3];loose(['#b5443a','#d9b04a','#2f3a40','#d8d0bd'][(i+(s>0?1:0))%4],PLAIN,()=>k.polygon(Array.from({length:9},(_,j)=>{const g=j/9*6.283*s;return c(p[0]+Math.cos(g)*.44,s*(p[1]+.09),p[2]+.02+Math.sin(g)*.44)}).reverse()))}
    if(cargo)loose('#a58d66',WOOD,()=>{for(let i=0;i<9;i++){const [u,v]=at(f,-2.4+(i%5)*1.15,(Math.floor(i/5)-.5)*1.1);k.box(frame(u,v,turn+chance(i)*30),.8,.7,y+.1,y+.7+chance(i+.3)*.5)}})
  }
  /** Cattle, sheep or a pig. size: height of the back. */
  const beast=(x,z,turn,size=1.1,ink='#6b4630',horns=false)=>{const f=frame(x,z,turn),y=G(x,z),c=(a,b,h)=>{const [p,q]=at(f,a*size,b*size);return [p,y+h*size,q]};loose(ink,CLOTH,()=>{k.beam(c(-.6,0,.75),c(.55,0,.78),.46*size,.52*size);k.beam(c(.55,0,.85),c(1,0,.8),.26*size,.3*size);for(const [a,b] of [[-.5,.15],[-.5,-.15],[.45,.15],[.45,-.15]])k.beam(c(a,b,0),c(a,b,.6),.13*size)});if(horns)loose('#d9cdb3',PLAIN,()=>{for(const s of [-1,1])k.beam(c(.85,s*.1,.95),c(.95,s*.38,1.12),.06)})}
  /** A stall: a cloth over four posts, a board with goods. */
  const stall=(x,z,turn,ink,y=G(x,z),i=1)=>{const f=frame(x,z,turn),c=(a,b,h)=>{const [p,q]=at(f,a,b);return [p,y+h,q]};loose('#6d5a43',WOOD,()=>{for(const a of [-1.7,1.7])for(const b of [-1.1,1.1])k.beam(c(a,b,0),c(a,b,b>0?1.9:2.35),.1);k.beam(c(-1.5,.7,.8),c(1.5,.7,.8),.8,.08);for(const a of [-1.3,1.3])k.beam(c(a,.7,0),c(a,.7,.8),.1)});loose(ink,CLOTH,()=>both(c(-1.95,1.4,1.85),c(1.95,1.4,1.85),c(1.95,-1.35,2.42),c(-1.95,-1.35,2.42)))
    for(let j=0;j<4;j++)loose(['#8b3a2e','#c9a24a','#5b6f7a','#d8cdb4','#7a5a3a'][(j+i)%5],CLOTH,()=>k.box(frame(...at(f,-1.05+j*.7,.7),turn),.45,.4,y+.84,y+1+chance(i+j)*.2))}
  /** A mound over a grave. */
  const mound=(x,z,r,h,ink='#76894a')=>loose(ink,LEAVES,()=>{const y=G(x,z)-.3;k.cone(x,z,r,r*.72,y,y+.3+h*.55,14,{under:false,over:false});k.cone(x,z,r*.72,r*.3,y+.3+h*.55,y+.3+h*.92,14,{under:false,over:false});k.cone(x,z,r*.3,0,y+.3+h*.92,y+.3+h,14,{under:false})})
  return {loose,both,lane,fence,house,yard,stake,jetty,ship,beast,stall,mound}
}
