import * as T from 'three'
import {common,shade,finish} from './seaLight.js'
import {shotDelay} from './firing.js'
import {plain,addHulls,hullLines} from './sailHulls.js'
import {oaredClasses,oaredModels,oaredLooks,isOared,oaredPoints} from './oaredShip.js'

// Sailing warships about 1800, built from a few measurements. The bow points to +x, starboard is +z, the water lies at y 0.
// Typical forms of each rate, not surveys. One shader paints ports, bands, planks, windows and sailcloth, so detail costs no triangles.
const classes={
  four:{L:61,B:16.4,ports:[2.1,4.3,6.5,8.7],waist:9.7,upper:10.4,poop:12.6,masts:[55,61,45]},
  three:{L:57,B:15.8,ports:[2.1,4.3,6.5],upperPort:8.8,waist:7.7,upper:9.9,poop:12.1,masts:[55,61,45]},
  two:{L:53,B:14.7,ports:[2.1,4.5],upperPort:6.9,waist:5.8,upper:8,poop:10,masts:[50,56,41]},
  frigate:{L:44,B:11.8,ports:[2.5],upperPort:4.8,waist:3.7,upper:5.8,masts:[41,46,34]},
  // Screw frigates of the 1850s kept their full rig; the funnel stands between fore and main mast.
  steam:{L:80.7,B:15.7,ports:[3.1],upperPort:6,waist:4.9,upper:7,masts:[52,58,42],funnel:[.085,15.5,1.25]},
  brig:{L:29,B:8.6,ports:[1.8],waist:2.9,upper:2.9,masts:[29,32]},
  schooner:{L:22,B:6.4,ports:[1.4],waist:2.3,upper:2.3,masts:[22,24],foreAft:true},
  boat:{L:11,keel:.18,B:3.2,ports:[],waist:1.3,upper:1.3,masts:[],oars:7},
  // Ships of oars and galleons have a builder of their own.
  ...oaredClasses
}
/** Class of model and its scale for the rates used in battle data. */
export const modelOf={136:['four',1],130:['four',.97],120:['three',1.08],112:['three',1.04],100:['three',1],98:['three',.97],90:['three',.95],84:['two',1.1],80:['two',1.09],74:['two',1],72:['two',.98],70:['two',.97],68:['two',.95],66:['two',.94],64:['two',.93],62:['two',.92],60:['two',.91],56:['two',.89],54:['two',.88],50:['two',.87],frigate:['frigate',1],greatfrigate:['frigate',1.22],steamfrigate:['steam',1],brig:['brig',1],schooner:['schooner',1],corvette:['frigate',.78],gunboat:['schooner',.8],boat:['boat',1],raft:['brig',1.35],fort:['brig',1],...oaredModels}
addHulls(classes,modelOf)
/** Kind of model of a ship: hull names the form of her navy and time, see src/sailHulls.js. */
export const formOf=ship=>ship.hull&&modelOf[ship.hull+' '+ship.kind]?ship.hull+' '+ship.kind:ship.kind
export const lookOf={chequer:0,black:1,yellow1:2,yellow2:3,red1:4,spanish3:5,trinidad:6,white1:25,oak:26,sovereign:26,oakGreen:27,oakBlue:28,...oaredLooks}
const pitch=3.5
/**
 * A class for one ship, from her length on the gun deck, her beam and the ports on a side of the lowest gun deck, 0 if unknown.
 * Heights, rig and form stay those of the type. Gives the kind for shipYard and pointsOf.
 */
export function ownKind(kind,[length,beam,ports]){
  const [name,scale]=modelOf[kind],c=classes[name],L=length,own=[kind,length,beam,ports].join(' '),high=y=>y&&y*scale
  classes[own]={...c,L,B:beam,ports:c.ports.map(high),upperPort:high(c.upperPort),waist:high(c.waist),upper:high(c.upper),poop:high(c.poop),royal:high(c.royal),beak:high(c.beak),counter:high(c.counter),channel:high(c.channel),masts:c.masts.map(h=>h*L/c.L),pitch:ports?.81*L/ports:pitch*L/c.L}
  modelOf[own]=[own,1]
  return own
}
const place=[.355,-.045,-.325]
/** The measures of a kind and their scale, for src/warshipModel.js. */
export function measuresOf(kind){const [name,scale]=modelOf[kind];return {...classes[name],scale}}
// Distance from the middle of the next port in the shader below, for ports so many metres apart
const row=gap=>{const metres=gap.toFixed(3).replace(/00$/,'');return `abs(fract(q.x/${metres}-shift)-.5)*${metres}`}
const smooth=(a,b,x)=>{const k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k)}

export function shape(c){
  const {L,B}=c,f=c.form||plain
  // Upper edge from stern to bow: [up to this place, height]
  const [royal,poop,quarter,fore]=f.at
  const steps=[...c.royal?[[royal,c.royal]]:[],...c.poop?[[poop,c.poop]]:[],[quarter,c.upper],[fore,c.waist],...c.beak?[[.458,c.upper],[.5,c.beak]]:[[.5,c.upper]]]
  const high=Math.max(c.upper,c.poop||0,c.royal||0)
  const {sheer,half}=c.keel?{sheer:s=>(2*s)**2*f.sheer[s>0?1:0]*L/57,half:boatHalf}:hullLines(c,f,high)
  const top=s=>(steps.find(([to])=>s<to)||steps.at(-1))[1]
  const deck=s=>top(s)-(c.beak&&s>=.458?.3:c.poop&&s<poop?.95:1.25)
  function boatHalf(s,y){
    const bow=s>f.entry?Math.sqrt(Math.max(0,1-((s-f.entry)/(.5-f.entry))**(y>1?f.bow:f.bow-.5))):1
    const k=Math.max(0,(-.2-s)/.3),stern=1-(f.stern+(.94-f.stern)*smooth(...f.tuck,y))*k**1.6
    const under=y<0?1-.32*(y/-3.6)**2:1,lean=smooth(c.old?1.4:2.4,high,y),home=1-(f.home+f.pinch*k)*lean
    return B/2*bow*stern*under*home
  }
  // Rake from the measured gun deck. Let the sheer die away below it so
  // that the sampled waterlines stay level even under a high stern.
  const datum=c.ports.length?c.ports[0]-(L<35?.72:.98):0
  function point(s,y,side){
    const lift=sheer(s)*(c.keel?Math.min(1,(y+3.6)/3.6):smooth(0,datum,y))
    const rise=y-datum
    const rake=(s>.3?(s-.3)/.2*(rise*.17):0)-(s<-.4?(-.4-s)/.1*Math.max(0,rise)*f.rake:0)
    return [s*L+rake,(y<0?y*(c.keel||1):y)+lift,side*half(s,y)]
  }
  return {sheer,top,deck,half,point,steps,high,f}
}

function build(c,detail){
  const {L,B}=c,{top,deck,half,point,sheer,steps,high,f}=shape(c)
  const pos=[],nor=[],uv=[],col=[],id=[],home=[],bill=[],index=[],rope=[],ropeCol=[],ropeId=[]
  // Surface: 0 paint, 1 side, 2 stern, 3 deck, 4 sail. Mast: 1 bowsprit, 2 fore, 3 main, 4 mizen. Role: 1 mast, 2 above the top, +4 turns with the yard, 8 Spanish only.
  let pen={surface:0,mast:0,role:0,slot:0,colour:[1,1,1],home:null}
  const guns=[]
  const using=(next,draw)=>{const old=pen;pen={...pen,...next};draw();pen=old}
  function vertex(p,n,t=[0,0],away=pen.home||[0,0,0],billow=0){
    pos.push(...p);nor.push(...n);uv.push(...t);col.push(...pen.colour);id.push(pen.surface,pen.mast,pen.role,pen.slot);home.push(...away);bill.push(billow)
    return pos.length/3-1
  }
  const sub=(a,b)=>a.map((v,i)=>v-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
  const unit=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)}
  function sheet(nu,nv,at){
    const first=pos.length/3
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
      const u=i/nu,v=j/nv,e=.01,p=at(u,v)
      const du=sub(at(Math.min(1,u+e),v).p,at(Math.max(0,u-e),v).p),dv=sub(at(u,Math.min(1,v+e)).p,at(u,Math.max(0,v-e)).p)
      vertex(p.p,p.n||unit(cross(du,dv)),p.uv,p.home,p.billow)
    }
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=first+j*(nu+1)+i,b=a+nu+1;index.push(a,b,a+1,a+1,b,b+1)}
  }
  function quad(a,b,d,e,tex=[[0,0],[1,0],[1,1],[0,1]]){
    const n=unit(cross(sub(b,a),sub(e,a))),k=[a,b,d,e].map((p,i)=>vertex(p,n,tex[i]))
    index.push(k[0],k[1],k[2],k[0],k[2],k[3])
  }
  function box([x,y,z],[a,h,b],narrow=1){
    const p=(i,j,k)=>[x+i*a/2*(j?narrow:1),y+j*h,z+k*b/2*(j?narrow:1)]
    quad(p(-1,0,1),p(1,0,1),p(1,1,1),p(-1,1,1));quad(p(1,0,-1),p(-1,0,-1),p(-1,1,-1),p(1,1,-1))
    quad(p(1,0,1),p(1,0,-1),p(1,1,-1),p(1,1,1));quad(p(-1,0,-1),p(-1,0,1),p(-1,1,1),p(-1,1,-1));quad(p(-1,1,1),p(1,1,1),p(1,1,-1),p(-1,1,-1))
  }
  function spar(a,b,r0,r1,sides=detail>1?8:detail?5:3){
    const axis=unit(sub(b,a)),s=unit(cross(axis,Math.abs(axis[1])>.9?[1,0,0]:[0,1,0])),t=cross(axis,s),first=pos.length/3
    for(const [p,r] of [[a,r0],[b,r1]])for(let i=0;i<=sides;i++){
      const w=i/sides*Math.PI*2,n=s.map((v,k)=>v*Math.cos(w)+t[k]*Math.sin(w))
      vertex(p.map((v,k)=>v+n[k]*r),n)
    }
    for(let i=0;i<sides;i++){const k=first+i,m=k+sides+1;index.push(k,m,k+1,k+1,m,m+1)}
  }
  function blob([x,y,z],[a,b,d],n=6){
    sheet(n,n-2,(u,v)=>{const p=u*Math.PI*2,q=(v-.5)*Math.PI,w=[Math.cos(q)*Math.cos(p),Math.sin(q),-Math.cos(q)*Math.sin(p)];return {p:[x+a*w[0],y+b*w[1],z+d*w[2]],n:w}})
  }
  const line=(a,b)=>{for(const p of [a,b]){rope.push(...p);ropeCol.push(...pen.colour);ropeId.push(5,pen.mast,pen.role,pen.slot)}}

  // Sides
  const cuts=steps.slice(0,-1).map(([to])=>to)
  const n=[14,26,58][detail],stations=[]
  for(let i=0;i<=n;i++){const k=i/n;stations.push(-.5+k+(k>.75?(1-(1-(k-.75)*4)**1.8-(k-.75)*4)*.25*.6:0))}
  for(const cut of cuts)stations.push(cut-.0008,cut+.0008)
  stations.sort((a,b)=>a-b)
  const rows=detail>1?14:detail?8:4,levels=Array.from({length:rows+1},(_,j)=>-3.6+(high+3.6)*j/rows)
  if(!c.keel)levels.push(0)
  if(detail)levels.push(...steps.slice(c.royal||c.poop?1:0).map(([,y])=>y))
  levels.sort((a,b)=>a-b)
  for(const side of [1,-1])using({surface:1},()=>{
    const first=pos.length/3
    for(const y0 of levels)for(const s of stations){
      const y=Math.min(y0,top(s)),e=.004,q=Math.min(s,.492)
      const a=point(Math.max(-.5,q-e),y,side),b=point(Math.min(.5,q+e),y,side),d=point(q,y-.3,side),f=point(q,y+.3,side)
      const normal=unit(cross(sub(b,a),sub(f,d)).map(v=>v*side))
      vertex(point(s,y,side),normal[2]*side<-.2?[0,0,side]:normal,[s*L,y])
    }
    const w=stations.length
    for(let j=0;j<levels.length-1;j++)for(let i=0;i<w-1;i++){
      if(levels[j]>=Math.min(top(stations[i]),top(stations[i+1])))continue
      const a=first+j*w+i,b=a+w
      if(side>0)index.push(a,a+1,b,a+1,b+1,b);else index.push(a,b,a+1,a+1,b,b+1)
    }
    // Capping rail
    if(detail)using({surface:0,colour:[.09,.08,.07]},()=>{
      for(let i=0;i<w-1;i+=1){
        const p=point(stations[i],top(stations[i]),side),q=point(stations[i+1],top(stations[i+1]),side)
        if(Math.abs(p[1]-q[1])>1)continue
        quad(...[[p[0],p[1]+.06,p[2]+side*.12],[q[0],q[1]+.06,q[2]+side*.12],[q[0],q[1]+.06,q[2]-side*.4],[p[0],p[1]+.06,p[2]-side*.4]])
      }
    })
  })
  // Stern and quarter galleries
  const low=c.counter||1.2,out=(k,v)=>f.bulge*(1-k*k)*smooth(0,.5,v)
  using({surface:2},()=>{
    sheet(detail>1?10:4,detail>1?10:4,(u,v)=>{
      const y=low+(high-low)*v,k=u*2-1,p=point(-.5,y,1),w=p[2]
      return {p:[p[0]-out(k,v),p[1],-k*w],uv:[k*w,y]}
    })
    const [long,wide,style]=f.quarter,y0=Math.max(low-.4,Math.min(3.1,c.ports[0]+1)),y1=style==='scroll'?c.upper-.6:c.upper+.5
    if(detail&&c.upperPort)for(const side of [1,-1])sheet(6,6,(u,v)=>{
      const y=y0+(y1-y0)*v,q=-.5+long*u,p=point(q,y,side),o=wide*Math.sin(Math.PI*Math.min(1,u*.75+.25))*smooth(0,.22,v)*(1-.45*smooth(.8,1,v))
      return {p:[p[0],p[1],p[2]+side*(o+.03)],uv:[100+(q+.5)*L,y],n:unit([u<.1?-.7:.15,.05,side])}
    })
  })
  if(detail&&c.upperPort){
    const [long,wide,style]=f.quarter,gilt=[.5,.34,.1]
    for(const side of [1,-1])using({colour:gilt},()=>{
      const roof=(q,y,r,h)=>{const p=point(q,y,side),z=p[2]+side*wide*.35;spar([p[0],p[1],z],[p[0],p[1]+h*.6,z],r,r*.62);spar([p[0],p[1]+h*.6,z],[p[0],p[1]+h,z],r*.62,.05)}
      if(style==='turret')roof(-.5+long*.45,c.upper-.15,wide*.95,2.2)
      if(style==='turrets'){roof(-.5+long*.25,c.upper-.15,wide*.75,2.3);roof(-.5+long*.8,c.upper-1.4,wide*.62,1.8)}
      if(style==='dome'){const p=point(-.5+long*.45,c.upper+.1,side);blob([p[0],p[1],p[2]+side*wide*.3],[long*L*.42,.75,wide*.8])}
      if(style==='scroll'){const p=point(-.5+long*.6,c.upper-.5,side);blob([p[0],p[1],p[2]+side*wide*.3],[long*L*.55,.4,.45])}
      if(style==='open')for(const y of c.ports.slice(1)){const a=point(-.5,y-.75,side),b=point(-.5+long,y-.75,side);spar([a[0]-.8,a[1]+.8,a[2]+side*wide],[b[0],b[1]+.8,b[2]+side*wide*.6],.09,.09,4);spar([a[0]-.8,a[1],a[2]+side*wide],[b[0],b[1],b[2]+side*wide*.6],.14,.14,4)}
    })
    // Open walks across the stern
    for(const row of f.balcony){const y=c.ports[row]??c.upperPort,v=(y-low)/(high-low),n=detail>1?10:4;if(!y)continue
      const at=(i,up,o)=>{const k=i/n*2-1,p=point(-.5,y-.85,1);return [p[0]-out(k,v)-o,p[1]+up,k*p[2]*1.02]}
      for(let i=0;i<n;i++){
        using({colour:[.16,.11,.06]},()=>quad(at(i,0,0),at(i+1,0,0),at(i+1,0,1),at(i,0,1)))
        using({colour:gilt},()=>{spar(at(i,0,1),at(i+1,0,1),.11,.11,4);spar(at(i,.9,1),at(i+1,.9,1),.07,.07,4);for(const h of detail>1?[0,.33,.66]:[0]){const a=at(i+h,0,1);spar(a,[a[0],a[1]+.9,a[2]],.045,.045,3)}})
      }
    }
  }
  // Carved arms between two supporters above the windows
  if(detail&&f.arms&&c.upperPort){
    const y0=c.upperPort+1.05,h=(high-y0)/2,y=y0+h,at=(k,up=0)=>{const p=point(-.5,y+up,1);return [p[0]-out(k,(y+up-low)/(high-low))-.05,p[1],-k*p[2]]}
    if(h>.5){
      using({colour:[.5,.34,.1]},()=>{blob(at(0),[.22,h*.86,h*.8]);for(const k of [-.42,.42]){blob(at(k,-.1*h),[.24,h*.72,h*.34]);blob(at(k*.92,h*.62),[.22,h*.25,h*.24])}for(const k of [-.74,.74])blob(at(k),[.18,h*.4,h*.5])})
      using({colour:f.arms},()=>blob(at(0,-.05*h),[.32,h*.58,h*.5]))
    }
  }
  // The carved taffrail
  if(c.poop||c.upperPort)using({colour:f.square||f.wreath?[.36,.24,.075]:[.2,.135,.05]},()=>{
    const rise={round:k=>1-k*k,flat:k=>.62+.38*Math.cos(k*Math.PI)**2,horns:k=>.3+.7*(1-Math.min(1,Math.abs(k)*1.6)**2)+.5*Math.exp(-(((Math.abs(k)-.88)/.11)**2)),shoe:k=>Math.sqrt(Math.max(0,1-k**4))}[f.arch]
    sheet([4,8,20][detail],1,(u,v)=>{const k=u*2-1,p=point(-.5,high,1);return {p:[p[0]-out(k,1)-f.crest*v*.2,p[1]+f.crest*rise(k)*v,-k*p[2]],n:[-1,.1,0]}})
  })
  // Counter and sternpost: the stern is closed down to the keel, with the rudder behind it. Planks of a square tuck run up to the windows.
  using({surface:0,colour:f.square?[.2,.115,.045]:[.05,.042,.036]},()=>sheet(2,detail?8:3,(u,v)=>{const p=point(-.5,-3.6+(low+3.65)*v,1);return {p:[p[0],p[1],p[2]*(1-u*2)],n:[-1,-.15,0]}}))
  if(detail&&f.square)for(const z of [.45,-.45]){const y=c.ports[0],p=point(-.5,y,1),w=p[2]*z;using({colour:[.02,.02,.02]},()=>box([p[0]-.03,p[1]-.45,w],[.1,.9,.95]));if(detail>1)using({colour:[.03,.03,.032]},()=>spar([p[0],p[1],w],[p[0]-1,p[1]+.04,w],.18,.14,6))}
  if(detail)using({surface:0,colour:[.1,.07,.045]},()=>{const y=point(-.5,-3.4,1)[1];box([-.5*L-(c.keel?.3:.85),y,0],c.keel?[.5,1.9,.12]:[1.5,c.old?6.6:5.6,.4],.8)})
  // Decks and the bulkheads between them
  using({surface:3},()=>{
    for(let i=0;i<stations.length-1;i++){
      const a=stations[i],b=stations[i+1]
      const ya=deck(a),yb=deck(b),p=point(a,ya,1),q=point(b,yb,1)
      if(b-a<.002&&Math.abs(ya-yb)>.2){
        using({surface:0,colour:[.42,.29,.13]},()=>quad([p[0],p[1],-p[2]],[p[0],p[1],p[2]],[p[0],q[1],p[2]],[p[0],q[1],-p[2]]))
        continue
      }
      quad([p[0],p[1],p[2]],[q[0],q[1],q[2]],[q[0],q[1],-q[2]],[p[0],p[1],-p[2]],[[a*L,p[2]],[b*L,q[2]],[b*L,-q[2]],[a*L,-p[2]]])
    }
  })
  // The deck reaches out into the curve of the stern.
  using({surface:3},()=>{
    const y=deck(-.5),p=point(-.5,y,1),far=f.bulge*smooth(0,.5,(y-low)/(high-low))
    sheet(detail>1?10:4,1,(u,v)=>{const k=u*2-1,x=p[0]-far*(1-k*k)*v;return {p:[x,p[1],-k*p[2]],uv:[x,-k*p[2]],n:[0,1,0]}})
  })
  const deckAt=s=>deck(s)+sheer(s)
  // Head, figurehead and stern lanterns
  if(detail){
    if(!c.oars){
      const close=detail>1,scale=Math.min(1.25,L/45),sides=[1,-1],m=close?10:4
      const beak=c.beak||c.waist,stem=point(.5,c.waist*.8,1),foot=point(.5,.2,1),up=point(.5,beak,1)
      const [reach,height,lift,[along,rise]=[.62+.33*lift,.42-.32*lift]]=f.head
      const tip=[stem[0]+L*reach,c.waist*height+sheer(.5),0],gold=[.62,.45,.13],oak=[.23,.125,.055],tar=[.048,.039,.031]
      const bend=(a,b,d,k)=>a.map((v,i)=>(1-k)**2*v+2*k*(1-k)*b[i]+k*k*d[i])
      const cut=k=>bend(foot,[foot[0]+(tip[0]-foot[0])*along,foot[1]+(tip[1]-foot[1])*rise,0],tip,k)
      const brow=k=>bend([up[0]-.4*scale,up[1]-.45*scale,0],[(up[0]+tip[0])/2,Math.min(up[1],tip[1])-(.4+1.5*Math.max(0,lift))*scale,0],[tip[0]-.15*scale,tip[1],0],k)
      const width=k=>(.26-.13*k)*scale
      const face=(path,k,side)=>{const [x,y]=path(k);return [x,y,side*width(k)]}
      const run=(path,r,n=m)=>{let a=path(0);for(let i=1;i<=n;i++){const b=path(i/n);spar(a,b,r*scale,r*scale,4);a=b}}
      // The knee is thick at the stem and tapers towards the figure.
      // Keep the separate lower bend supplied for the long English beak.
      using({colour:c.old?oak:tar},()=>{
        for(let i=0;i<m;i++){
          const a=i/m,b=(i+1)/m
          for(const side of sides){
            const strip=[face(cut,a,side),face(cut,b,side),face(brow,b,side),face(brow,a,side)]
            quad(...(side>0?strip:strip.reverse()))
          }
          quad(face(brow,a,1),face(brow,b,1),face(brow,b,-1),face(brow,a,-1))
          quad(face(cut,a,-1),face(cut,b,-1),face(cut,b,1),face(cut,a,1))
        }
        spar(point(.5,-1,1),up,.21*scale,.26*scale,6)
      })
      // A trailboard lies between the mouldings on each face of the knee.
      const trail=(k,v,side)=>{const a=cut(k),b=brow(k);return [a[0]+v*(b[0]-a[0]),a[1]+v*(b[1]-a[1]),side*(width(k)+.012*scale)]}
      if(close&&L>25)for(const side of sides){
        using({colour:gold},()=>{
          for(const v of [.43,.71])run(t=>trail(.18+.7*t,v,side),.034,8)
          // Small pairs of leaves follow the curve, with the longest
          // frieze on ships with a long projecting head.
          const count=reach>.13?8:c.old?6:4
          for(let i=0;i<count;i++){
            const k=.23+.48*i/count
            for(const h of [.46,.68])spar(trail(k,.56,side),trail(k+.048,h,side),.063*scale,.013*scale,4)
          }
        })
      }
      if(L>25){
        const rails=close&&L>35&&!c.funnel?3:2
        // The rails sweep out from the actual bow planking, then converge
        // at the cheeks. Brackets connect their lower ends to the knee.
        const rail=(row,side,k)=>{
          const drop=row*.69*scale,a=point(.452,beak-.05-drop,side)
          const b=[tip[0]-(.23+.14*row)*scale,tip[1]-.13*scale-drop*.59,side*(width(1)+.05*scale)]
          return bend(a,[(a[0]+b[0])/2,Math.min(a[1],b[1])-(.39+1.18*Math.max(0,lift))*scale,a[2]*.435],b,k)
        }
        for(const side of sides){
          for(let row=0;row<rails;row++){
            using({colour:close?(c.old?oak:tar):gold},()=>run(k=>rail(row,side,k),row?.091:.115))
            if(close)using({colour:gold},()=>run(k=>{const [x,y,z]=rail(row,side,k);return [x,y+.033*scale,z+side*(row?.082:.103)*scale]},.039))
          }
          using({colour:c.old?gold:tar},()=>{
            for(const k of close?[.14,.31,.48,.65,.82]:[.25,.55,.8]){
              const a=rail(0,side,k),b=rail(rails-1,side,k)
              spar(a,b,.083*scale,.074*scale,4)
              spar(b,trail(k,.78,side),.074*scale,.098*scale,4)
            }
          })
        }
        // Bolsters around the hawse holes follow the curvature of the bow.
        if(close&&L>35)for(const side of sides)for(const s of [.464,.478]){
          const y=Math.min(beak-1.42*scale,c.ports[0]+.68*scale)
          const seat=(a,b,out)=>{const [x,h,z]=point(s+a*scale/L,y+b*scale,side);return [x+out*scale,h,z+side*out*scale]}
          using({colour:oak},()=>run(t=>seat(.193*Math.cos(2*Math.PI*t),.222*Math.sin(2*Math.PI*t),.049),.058,8))
          using({colour:[.012,.01,.009]},()=>sheet(8,1,(u,v)=>({p:seat(.19*v*Math.cos(2*Math.PI*u),.22*v*Math.sin(2*Math.PI*u),.045),n:[.71,0,.71*side]})))
        }
        // Open gratings drain through the gaps between the crosspieces.
        const floor=(k,z)=>{const [x,y]=brow(k);return [x,y+.045*scale,z*Math.abs(rail(0,1,k)[2])*.81]}
        using({colour:[.38,.245,.113]},()=>{
          if(close){
            const bars=Math.max(7,Math.round(reach*L/.41))
            for(let i=0;i<=bars;i++){
              const k=.02+.77*i/bars
              spar(floor(k,-1),floor(k,1),.077*scale,.077*scale,4)
            }
            for(const z of [-.9,-.47,.47,.9])run(t=>floor(.02+.77*t,z),.053,5)
          }else quad(floor(.02,1),floor(.79,1),floor(.79,-1),floor(.02,-1))
        })
      }
      // A coloured lion, a draped half-figure or a plain scroll. These are
      // class motifs, not portraits of the carvings of particular ships.
      const at=(x,y,z=0)=>[tip[0]+x*scale,tip[1]+y*scale,z*scale]
      const carve=(x,y,z,a,b,d,n=6)=>blob(at(x,y,z),[a*scale,b*scale,d*scale],close?n:5)
      using({colour:gold},()=>{
        if(close)run(t=>{const a=5.8*t,r=.41-.32*t;return at(.024+Math.sin(a)*r,.03-Math.cos(a)*r)},.107,11)
        else carve(.04,0,0,.38,.32,.25)
      })
      if(f.lion&&L>25)using({colour:f.lion},()=>{
        carve(.04,.36,0,.89,.395,.36)
        carve(.655,.785,0,.469,.702,.39)
        carve(.943,1.39,0,.421,.407,.375,8)
        using({colour:gold},()=>carve(.664,1.32,0,.371,.527,.49,8))
        if(close){
          carve(1.266,1.295,0,.253,.168,.247)
          using({colour:tar},()=>carve(1.454,1.36,0,.084,.085,.139,5))
          for(const side of sides){
            carve(.885,1.705,side*.262,.109,.158,.099,5)
            using({colour:tar},()=>carve(1.203,1.492,side*.256,.055,.049,.043,5))
            spar(at(.661,.846,side*.26),at(1.135,.506,side*.289),.157*scale,.11*scale,6)
            carve(1.158,.469,side*.282,.211,.106,.114,5)
            using({colour:gold},()=>{for(const y of [.98,1.21,1.44])spar(at(.774,y,side*.405),at(.303,y-.185,side*.285),.124*scale,.015*scale,5)})
          }
        }
      })
      else if(L>40){
        using({colour:[.756,.709,.588]},()=>{
          spar(at(.09,-.09),at(.493,1.037),.366*scale,.414*scale,8)
          carve(.49,1.02,0,.334,.296,.507)
          carve(.64,1.481,0,.252,.34,.262,8)
          if(close)carve(.868,1.5,0,.088,.096,.067,5)
        })
        if(close)using({colour:gold},()=>{
          carve(.503,1.63,0,.265,.239,.282)
          for(const side of sides){
            spar(at(.365,1.58,side*.123),at(.176,1.004,side*.271),.14*scale,.051*scale,6)
            run(t=>bend(at(.583,1.1,side*.418),at(.43,.551,side*.363),at(.366,.097,side*.141),t),.051,4)
          }
        })
      }
    }
    if(c.upperPort)using({colour:[.7,.52,.18]},()=>{const r=f.lanterns.at(-1)*Math.min(1,L/45);for(const z of c.poop?f.lanterns.slice(0,-1):[0]){const p=point(-.5,high,1),y=p[1]+f.crest*.6,x=p[0]-out(z/p[2],1);spar([x-.2,y-.4,z],[x-.9*r,y+.9*r,z],.06,.06,4);box([x-r,y+.9*r,z],[.6*r,.95*r,.6*r],1.25);spar([x-r,y+1.85*r,z],[x-r,y+2.3*r,z],.4*r,.06,6)}})
    // Planks that spread the shrouds
    if(c.channel)using({colour:[.07,.055,.04]},()=>{for(const side of [1,-1])for(let m=0;m<3;m++){const s=place[m]-.055,p=point(s,c.channel,side);box([p[0],p[1]-.1,p[2]+side*.35],[L*(m===2?.075:.115),.16,.95])}})
  }
  // Guns and port lids
  if(detail>1)for(const side of [1,-1]){
    const all=c.ports.map((y,i)=>[y,i%2*.5,-.44,.37]),gap=c.pitch||pitch
    if(c.upperPort)all.push([c.upperPort,0,-.44,-.05],[c.upperPort,0,.25,.36])
    for(const [y,shift,from,to] of all)for(let x=(Math.ceil(from*L/gap-shift-.5)+shift+.5)*gap;x<to*L;x+=gap){
      if(y+.3>top(x/L))continue
      const p=point(x/L,y-.1,side),r=y===c.upperPort?.13:.19
      // A gun can run in when it fires: role 14, home tells which one it is.
      using({colour:[.03,.03,.032],role:14,home:p},()=>spar([p[0],p[1],p[2]-side*.3],[p[0],p[1]+.04,p[2]+side*1.15],r,r*.8,6))
      guns.push({at:[p[0],p[1]+.04,p[2]+side*1.15],way:[0,.03,side],cal:r*.75,home:p})
      if(f.wreath&&y>=c.ports.at(-1))using({colour:[.6,.42,.11]},()=>{const q=point(x/L,y,side);sheet(10,1,(u,v)=>{const a=u*Math.PI*2,k=.6+.26*v;return {p:[q[0]+k*Math.cos(a),q[1]+k*Math.sin(a),point(x/L,y+k*Math.sin(a),side)[2]+side*.07],n:[0,0,side]}})})
      if(y===c.upperPort||f.wreath&&y===c.ports.at(-1)||c.L<30)continue
      const q=point(x/L,y+.5,side),w=.52,out=.72,a=[q[0]-w,q[1],q[2]+side*.03],b=[q[0]+w,q[1],q[2]+side*.03],d=[q[0]+w,q[1]+.42,q[2]+side*out],e=[q[0]-w,q[1]+.42,q[2]+side*out]
      using({colour:[.33,.05,.035]},()=>side>0?quad(b,a,e,d):quad(a,b,d,e))
      const lift=v=>[v[0],v[1]+.06,v[2]]
      using({colour:[.04,.037,.034]},()=>side>0?quad(...[a,b,d,e].map(lift)):quad(...[b,a,e,d].map(lift)))
    }
  }
  // Boats, hatches, wheel, anchors and crew
  if(detail&&!c.oars){
    if(c.L>40)using({colour:[.5,.36,.18]},()=>{
      for(const [x,z] of [[.1,-1.7],[.1,1.7],[.06,0]])sheet(8,4,(u,v)=>{const a=(v-.5)*Math.PI,w=Math.sin(Math.PI*Math.min(1,.08+u*.98))**.6;return {p:[(x-.085+.17*u)*L,deckAt(.1)+2.1-Math.cos(a)*1.1*w+(z?0:.9),z+Math.sin(a)*1.25*w]}})
    })
    using({colour:[.16,.12,.08]},()=>{for(const s of [.03,.17,-.12,-.2,.27])box([s*L,deckAt(s),0],[2.6,.35,2]);if(c.L>30)using({colour:[.3,.17,.07]},()=>box([-.24*L,deckAt(-.24),0],[.4,1.5,1.7]))})
    using({colour:[.05,.05,.055]},()=>{for(const side of [1,-1]){const p=point(.4,c.upper-.6,side);spar([p[0]+.5,p[1]+.6,p[2]+side*.7],[p[0]-2.2,p[1]-2.6,p[2]+side*.35],.14,.14,4);spar([p[0]-3.4,p[1]-1.6,p[2]+side*.5],[p[0]-.9,p[1]-3.2,p[2]+side*.35],.12,.12,4)}})
  }
  if(detail>1){
    let seed=17
    const random=()=>(seed=seed*16807%2147483647)/2147483647
    const coats=[[.10,.13,.25],[.10,.13,.25],[.55,.52,.45],[.42,.07,.05],[.3,.22,.14],[.6,.57,.5]]
    for(let i=0;i<L*1.7;i++){
      const s=random()<.7?-.46+random()*.42:.235+random()*.16,z=(random()*1.7-.85)*(half(s,deck(s))-1),y=deckAt(s),x=s*L
      if(Math.abs(z)<.8)continue
      using({colour:coats[Math.floor(random()*6)]},()=>box([x,y+.8,z],[.34,.68,.5]))
      using({colour:[.55,.53,.48]},()=>box([x,y,z],[.28,.8,.36]))
      using({colour:[.5,.33,.24]},()=>box([x,y+1.5,z],[.22,.25,.22]))
    }
  }

  // Masts, yards, sails and rigging
  const wood=[.55,.38,.16],dark=[.06,.05,.045]
  const pivots=[[0,0,0],[.46*L,c.upper+.6,0]]
  const nu=[2,5,10][detail],nv=[2,4,7][detail]
  function square(x,yHigh,yLow,a,b,slot,depth=.16){
    const height=yHigh-yLow
    using({surface:4,slot,colour:[1,1,1]},()=>sheet(nu,nv,(u,v)=>{
      const k=1-u*2,arch=slot===1?.1:.07,y=yHigh-height*v+arch*height*(1-k*k)*v*v,w=a+(b-a)*v
      const billow=depth*height*(1-k*k*.8)*Math.sin(Math.PI*(.06+.8*v))
      return {p:[x+billow,y,k*w],uv:[k*w,height*v],home:[-billow,yHigh-y-.25-.3*(1-k*k)*v,0],billow}
    }))
  }
  c.masts.forEach((M,m)=>{
    const s=c.masts.length===2?[.2,-.14][m]:place[m],x=s*L,foot=deckAt(s),mizen=m===2,k=[.93,1,.7][m],lower=.43*M,cross=.74*M,mast=m+2
    pivots.push([x,foot+2.2,lower])
    const r=B*(mizen?.021:.03)
    using({colour:wood},()=>spar([x,foot-.5,0],[x,foot+2.4,0],r,r)) // the stump that stays
    using({mast,role:1,colour:wood},()=>{
      spar([x,foot+2.3,0],[x,lower+2,0],r,r*.8)
      if(detail>1)using({colour:dark},()=>{for(let i=1;i<6;i++){const y=foot+2.3+(lower-foot-3)*i/6;spar([x,y,0],[x,y+.25,0],r*1.06,r*1.06)}})
      using({colour:dark},()=>detail?box([x-.2,lower,0],[B*.17*k+1,.35,B*.3*k]):0)
    })
    using({mast,role:2,colour:wood},()=>{
      spar([x+r*1.5,lower-.4,0],[x+r*1.5,cross+1.5,0],r*.66,r*.48);spar([x+r*2.4,cross,0],[x+r*2.4,M,0],r*.4,r*.18)
      if(detail>1)using({colour:dark},()=>box([x+r,cross,0],[1,.2,B*.13*k]))
    })
    if(c.foreAft){
      using({surface:4,mast,role:1,slot:6},()=>sheet(nu,nv,(u,v)=>{const reach=L*(m?.42:.27)*(1-.35*(1-v)),y0=foot+2.6,p=[x-.3-u*reach,y0+(1-v)*(lower-y0+u*3.4),0];return {p,uv:[u*reach,v*12],home:[x-.3-p[0],0,0],billow:-1.1*Math.sin(Math.PI*u)*Math.sin(Math.PI*(.15+.7*v)),n:[0,0,1]}}))
      if(m)return
    }
    const yards=[[lower-2.2,.98*B*k,.2],[.70*M,.70*B*k,.15],[.865*M,.44*B*k,.1],[.955*M,.3*B*k,.07]]
    yards.forEach(([y,w,thick],i)=>{
      if(c.foreAft&&i!==1||!detail&&i===3||c.old&&(i===3||mizen&&i!==1)||c.lateen&&i===3)return
      const role=(i?2:1)+4,front=x+r*(i?2.6:1.6)+.25
      using({mast,role,colour:dark},()=>{spar([front,y,0],[front,y,w],thick,thick*.5);spar([front,y,-w],[front,y,0],thick*.5,thick)})
      const below=yards[i-1]
      if(i)using({mast,role},()=>square(front+.12,y-.15,below[0]+(i===1?1:.5),w*.93,below[1]*(i===1?.86:.9),i===1?2:3))
      else if(!mizen&&!c.foreAft)using({mast,role},()=>square(front+.12,y-.15,Math.max(deckAt(s)+2.4,c.upper+3.6),w*.93,w*.9,1,.13))
      if(detail>1){
        using({mast,role,colour:dark},()=>{const up=Math.min(M-.5,y+M*.075);for(const z of [1,-1]){line([x,up,0],[front,y,z*w*.96]);if(i<2)for(const g of [.3,.62]){line([front,y,z*w*g],[front,y-.7,z*w*(g-.13)]);line([front,y-.7,z*w*(g-.13)],[front,y,z*w*(g-.28)])}}})
      }
      // Studding sails outside the topsail and the course on the approach
      if(detail&&!mizen&&(i===1||i===0)&&c.L>40&&!c.old)using({mast,role:role,surface:4,slot:4},()=>{for(const z of [1,-1]){
        const low=i?yards[0][0]+1:c.upper+4,wide=w*(i?.42:.4),inside=i?below[1]*.88:w*.95,up=i?w*.95:w*.95
        sheet(3,3,(u,v)=>{const y1=y-.3-(y-.3-low)*v,edge=up+(inside-up)*v,p=[front+.25+.8*Math.sin(Math.PI*(.1+.7*v)),y1,z*(edge+wide*(z>0?1-u:u))];return {p,uv:[p[2],v*10],home:[front-p[0],y-p[1],z*w*.9-p[2]],billow:.8*Math.sin(Math.PI*(.1+.7*v))}})
      }})
    })
    if(detail){
      const side=point(s-.02,c.channel?c.channel+.75:Math.min(top(s-.02),c.upper),1),steps=detail>1?7:3
      using({mast,role:1,colour:dark},()=>{
        for(const z of [1,-1]){
          const low=i=>[x+.6-i*(5.4*k/steps),side[1]-.6,z*(side[2]+.55)],up=i=>[x+.3-i*.12,lower,z*.5]
          for(let i=0;i<=steps;i++)line(low(i),up(i))
          if(detail>1)for(let q=1;q<20;q++){const f=q/20,mix=i=>low(i).map((v,j)=>v+(up(i)[j]-v)*f);line(mix(0),mix(steps))}
          using({role:2},()=>{for(let i=0;i<(detail>1?4:2);i++)line([x-.1-i*.45,lower+.3,z*B*.14*k],[x+r*1.5,cross,z*.25]);line([x-6*k,side[1]-.6,z*(side[2]+.4)],[x+r*1.5,cross,0]);line([x-6.8*k,side[1]-.6,z*(side[2]+.4)],[x+r*2.4,.93*M,0])})
        }
      })
    }
    // Lateen sail on a long sloping yard
    if((c.old||c.lateen)&&mizen){
      const low=[x+.13*L,foot+.18*lower,.5],high1=[x-.19*L,lower*1.2,.5],clew=[x-.17*L,foot+2.6,.5],mix=(a,b,k)=>a.map((q,i)=>q+(b[i]-q)*k)
      using({mast,role:1,colour:dark},()=>{const mid=mix(low,high1,.45);spar(mid,low,.2,.1,5);spar(mid,high1,.2,.08,5)})
      using({surface:4,mast,role:1,slot:6},()=>sheet(nu,nv,(u,v)=>{const a=mix(low,high1,.03+.94*u),p=mix(a,mix(low,clew,u),v*.96);return {p,uv:[u*L*.3,v*12],home:a.map((q,i)=>q-p[i]),billow:-1.3*Math.sin(Math.PI*u)*Math.sin(Math.PI*(.1+.75*v)),n:[0,0,1]}}))
    }
    // Spanker with its gaff and boom
    if(m===c.masts.length-1&&!c.foreAft&&!c.old&&!c.lateen){
      const y0=deckAt(-.45)+3.2,reach=c.L*.24,throat=lower-3,peak=lower+3
      using({mast,role:1,colour:dark},()=>{spar([x-.3,y0,0],[x-reach*1.25,y0+1.2,0],.17,.1,5);spar([x-.3,throat,0],[x-reach*.85,peak,0],.14,.08,5)})
      using({mast,role:9,colour:[.3,.2,.1]},()=>{const e=[x-reach*1.25,y0+1.2];spar([e[0],e[1]-1.7,0],[e[0],e[1]+1.9,0],.14,.14,4);spar([e[0],e[1]+.8,-1.1],[e[0],e[1]+.8,1.1],.14,.14,4)})
      using({surface:4,mast,role:1,slot:6},()=>sheet(nu,nv,(u,v)=>{const wide=reach*(.82+.38*v),high0=throat+(peak-throat)*u,low0=y0+.5+u,y=high0+(low0-high0)*v,p=[x-.4-u*wide,y,0];return {p,uv:[u*wide,v*14],home:[x-.4-p[0],0,0],billow:-1.5*Math.sin(Math.PI*u)*Math.sin(Math.PI*(.15+.7*v)),n:[0,0,1]}}))
    }
  })
  // A rowing boat has oars, benches and a staff for its flag instead of masts.
  if(c.oars)using({colour:wood},()=>{
    spar([-.47*L,.4,0],[-.5*L,3.4,0],.05,.04,4)
    for(let i=0;i<c.oars;i++){
      const s=-.3+.62*i/(c.oars-1),y=top(s)+sheer(s),w=half(s,1)
      box([s*L,y-.5,0],[.25,.08,w*2],1)
      for(const z of [1,-1]){spar([s*L,y+.25,z*w*.3],[s*L-.7,-.05,z*(w+2.6)],.045,.035,4);box([s*L-.7,-.2,z*(w+2.6)],[.18,.2,.8],1)}
    }
  })
  // What stands where masts are missing: a staff for the ensign, and on a hulk a pole for signals with its stays.
  if(c.masts.length)using({...c.old||c.lateen?{}:{mast:c.masts.length+1,role:11},colour:wood},()=>{const p=point(-.5,high,1);spar([p[0]-.3,p[1]-.5,0],[p[0]-.6,p[1]+6.8,0],.13,.08,5)})
  if(c.L>25)using({mast:3,role:10},()=>{
    const s=c.masts.length===2?.03:place[1],x=s*L,foot=deckAt(s),top0=foot+c.masts[1]*.3,side=point(s,c.upper,1)
    using({colour:wood},()=>{spar([x+1.3,foot-.3,0],[x+1.3,top0,0],.26,.13,5);spar([x+1.3,top0-2.2,-2.6],[x+1.3,top0-2.2,2.6],.08,.08,4)})
    if(detail)using({colour:dark},()=>{for(const z of [1,-1])for(const dx of [-5,5])line([x+1.3+dx,side[1]-.3,z*side[2]],[x+1.3,top0-1.2,0])})
    // Nets with rolled hammocks along the rail
    if(detail)using({colour:[.5,.46,.36]},()=>{for(const z of [1,-1])for(let i=0;i<(detail>1?12:6);i++){const n=detail>1?12:6,q=-.3+.5*(i+.5)/n,e=point(q,top(q),z);box([e[0],e[1]+.05,e[2]-z*.25],[.5*L/n*.94,.62,.55])}})
  })
  if(c.funnel)using({colour:[.045,.042,.04]},()=>{const [s,high,r]=c.funnel,x=s*L;spar([x,deckAt(s),0],[x,high,0],r,r,[6,12,20][detail]);if(detail)using({colour:[.09,.085,.08]},()=>{spar([x,high-.6,0],[x,high,0],r*1.08,r*1.08,20);spar([x-r-.2,deckAt(s),0],[x-r-.2,high-.5,0],.14,.14,5)})})
  // Bowsprit, jib-boom and head sails
  if(c.masts.length){
  const [bx,by]=pivots[1],angle=c.old?.6:.46,reach=L*(c.foreAft?.3:c.old?.44:.52),out=k=>[bx+Math.cos(angle)*reach*k,by-.6+Math.sin(angle)*reach*k,0]
  using({mast:1,role:1,colour:wood},()=>{spar(out(-.05),out(.58),B*.027,B*.02);spar(out(.5),out(1),B*.013,B*.007);if(detail&&!c.foreAft)using({colour:dark},()=>spar([...out(.42).slice(0,2),-B*.55],[...out(.42).slice(0,2),B*.55],.13,.13,5))})
  const fore=c.masts[0],fx=pivots[2][0]
  const jibs=[[.52,.72*fore,.2],[.78,.76*fore,.45],[.97,.92*fore,.74]].slice(0,c.old?0:detail?3:1)
  jibs.forEach(([k,head,clew],i)=>{
    const a=out(k),b=[fx+.5,head,0],d=[out(clew*.42)[0]-(i?1:3),by+1.5+(i?2.5:.4)+i*2,0]
    using({mast:1,role:1,surface:4,slot:5},()=>sheet(nu,Math.max(2,nv-2),(u,v)=>{
      const g=.05+.8*u,stay=a.map((q,j)=>q+(b[j]-q)*g),p=stay.map((q,j)=>q+(d[j]-q)*v)
      return {p,uv:[v*12,u*20],home:stay.map((q,j)=>q-p[j]),billow:1.6*Math.sin(Math.PI*u)*Math.sin(Math.PI*v*.9),n:[0,0,1]}
    }))
    // Stays, slot 7, go with the mast at either end.
    if(detail)using({mast:2,role:2,slot:7,colour:dark},()=>line(a,b))
  })
  // Spritsail below the bowsprit, and the small mast at its end
  if(c.old){
    const [sx,sy]=out(.6),[ex,ey]=out(.96),h=.12*fore
    using({mast:1,role:1,colour:dark},()=>{spar([sx,sy-.4,-B*.42],[sx,sy-.4,B*.42],.13,.13,4);spar([ex,ey,0],[ex,ey+h*1.35,0],.16,.1,5);spar([ex+.2,ey+h,-B*.2],[ex+.2,ey+h,B*.2],.07,.07,4)})
    using({mast:1,role:1},()=>{square(sx+.2,sy-.6,sy-.36*sy,B*.4,B*.4,1,.12);square(ex+.3,ey+h-.1,ey+.6,B*.18,B*.24,2)})
  }
  if(detail&&!c.foreAft)using({role:1,colour:dark},()=>{
    const p=pivots
    using({mast:2,slot:7},()=>line(out(.55),[fx,.43*fore,0]))
    for(let i=1;i<c.masts.length;i++)using({mast:i+2,slot:7},()=>{line([p[i+1][0],p[i+1][1]+1,0],[p[i+2][0],p[i+2][2],0]);using({role:2},()=>{line([p[i+1][0],p[i+1][2],0],[p[i+2][0],.74*c.masts[i],0]);line([p[i+1][0],.74*c.masts[i-1],0],[p[i+2][0],.93*c.masts[i],0])})})
  })

  }

  // Wind every triangle to match its normals, so that front and back faces are told apart.
  for(let i=0;i<index.length;i+=3){
    const at=k=>pos.slice(3*index[i+k],3*index[i+k]+3),face=cross(sub(at(1),at(0)),sub(at(2),at(0)))
    let same=0
    for(let k=0;k<3;k++)for(let j=0;j<3;j++)same+=face[j]*nor[3*index[i+k]+j]
    if(same<0)[index[i+1],index[i+2]]=[index[i+2],index[i+1]]
  }
  const make=(base,list)=>{for(const [name,array,size,kind=Float32Array,norm=false] of list)base.setAttribute(name,new T.BufferAttribute(new kind(array),size,norm));return base}
  const bytes=list=>list.map(v=>Math.round(Math.max(0,Math.min(1,v))*255))
  const mesh=make(new T.BufferGeometry(),[['position',pos,3],['normal',nor,3],['uv',uv,2],['aColour',bytes(col),3,Uint8Array,true],['aId',id,4,Uint8Array],['aHome',home,3],['aBillow',bill,1]])
  mesh.setIndex(index)
  const lines=rope.length?make(new T.BufferGeometry(),[['position',rope,3],['aColour',bytes(ropeCol),3,Uint8Array,true],['aId',ropeId,4,Uint8Array]]):null
  return {mesh,lines,pivots,guns}
}

// The guns run in and out again. uShot: seconds since the first one fired, side that fires, where the first stands, seconds for each metre to the next.
const running=`
  if(role==14||role==15){
    float s=uShot.x-shotDelay(aHome,uShot),in1=smoothstep(0.,.1,s)*(1.-smoothstep(2.4,3.7,s))*1.25;
    if(role==15)p.x-=in1;else if(aHome.z*uShot.y>0.)p.z-=sign(aHome.z)*in1;
  }`
const vertexShader=(lines,shot)=>`
${lines?'#define LINES':'attribute vec3 aHome;attribute float aBillow;'}
attribute vec3 aColour;
attribute vec4 aId;
attribute vec4 iPlace,iTurn,iTrim,iFall,iTop,iSet;
uniform vec3 uPivot[5];
uniform mat4 uView;
varying vec3 vWorld,vNormal2,vColour;
varying vec2 vUv2;
flat varying vec4 vKind; // surface, look, damage, nation
varying float vCloth;
${common}
${shot?shotDelay:''}
vec3 spin(vec3 v,vec4 q){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
void main(){
  vec3 p=position;
  #ifdef LINES
  vec3 n=vec3(0.,1.,0.);
  #else
  vec3 n=normal;
  #endif
  int mast=int(aId.y+.5),role=int(aId.z+.5),slot=int(aId.w+.5);${shot&&!lines?running:''}
  vCloth=1.;
  #ifndef LINES
  if(slot>0){
    float amount=slot==1?iSet.x:slot==2?iSet.y:slot==3?iSet.z:slot==4?iSet.w:slot==5?iTop.w:iTop.w;
    vCloth=amount;
    float flutter=1.+.06*sin(uTime*3.+p.y*.7+iPlace.x);
    if(slot<5){p.x+=aBillow*(iTrim.y*flutter-1.);n=normalize(mix(vec3(1.,0.,0.),n,abs(iTrim.y)));}
    else p.z+=aBillow*sign(iTrim.x+.0001)*-1.3*flutter;
    p+=aHome*(1.-amount);
    if(slot==4&&amount<.03)p=uPivot[mast]*vec3(1.,1.,0.);
  }
  #endif
  bool spanish=role==9;
  if(spanish)role=1;
  // An oar turns about its thole: aft through the water, forward above it. iSet.z is the beat of the ship, iSet.w how hard she rows, below 0 astern.
  #ifndef LINES
  if(role==12){
    float beat=uTime*2.3+iSet.z+aHome.x*.012,swing=.42*iSet.w*sin(beat),lift=.15*abs(iSet.w)*smoothstep(-.35,.5,cos(beat)*sign(iSet.w+.0001)),side=sign(aHome.z);
    vec3 q=p-aHome;
    float c1=cos(lift),s1=sin(lift)*side;q=vec3(q.x,c1*q.y+s1*q.z,c1*q.z-s1*q.y);
    float c2=cos(swing),s2=sin(swing)*side;p=vec3(c2*q.x+s2*q.z,q.y,c2*q.z-s2*q.x)+aHome;
    n=vec3(c2*n.x+s2*n.z,n.y,c2*n.z-s2*n.x);
    if(fract(sin(aHome.x*12.99+aHome.z*4.1+iPlace.w)*43.7)<iTrim.w*.55)role=13;
  }
  #endif
  float gone=0.;
  // Gear of ships without masts: 10 on hulks, 11 where the last mast is gone.
  if(role>11){gone=role==13?1.:0.;role=0;mast=0;}
  if(role>9){gone=role==10?(iFall.x>2.5?0.:1.):(iFall[mast-1]>0.?0.:1.);role=0;mast=0;}
  if(role>4){float c=cos(iTrim.x),s=sin(iTrim.x);p.x-=uPivot[mast].x;p=vec3(c*p.x-s*p.z,p.y,s*p.x+c*p.z)+vec3(uPivot[mast].x,0.,0.);n=vec3(c*n.x-s*n.z,n.y,s*n.x+c*n.z);role-=4;}
  if(slot==5&&max(iFall.y,iTop.x)>.02)gone=1.;
  if(mast>0){
    float f=iFall[mast-1],g=mast>1?iTop[mast-2]:0.;
    vec3 at=uPivot[mast];
    if(g>0.&&role==2){
      float a=min(g,1.)*min(g,1.)*2.7;p.yz-=vec2(at.z,0.);p.yz=vec2(cos(a)*p.y-sin(a)*p.z,sin(a)*p.y+cos(a)*p.z)+vec2(at.z,0.);n.yz=vec2(cos(a)*n.y-sin(a)*n.z,sin(a)*n.y+cos(a)*n.z);
      gone=max(gone,g-1.);
    }
    if(f>0.){
      float a=min(f,1.)*min(f,1.)*(mast==1?.7:1.72);
      vec2 o=vec2(at.y,0.);
      p.yz-=o;p.yz=vec2(cos(a)*p.y-sin(a)*p.z,sin(a)*p.y+cos(a)*p.z)+o;n.yz=vec2(cos(a)*n.y-sin(a)*n.z,sin(a)*n.y+cos(a)*n.z);
      p.x-=min(f,1.)*(p.z)*.22;
      gone=max(gone,f-1.);
    }
    #ifdef LINES
    if(f>.02||(g>.02&&role==2))gone=1.;
    if(slot==7&&(iFall[mast-2]>.02||(mast>2&&role==2&&iTop[mast-3]>.02)))gone=1.;
    #endif
  }
  vKind=vec4(aId.x,iTrim.z,iTrim.w,floor(iPlace.w));
  float scale=fract(iPlace.w)*2.;
  if(spanish&&abs(floor(iPlace.w)-2.)>.5)gone=1.;
  vNormal2=spin(n,iTurn);
  vec3 world=spin(p*scale,iTurn)+iPlace.xyz;
  world.y-=gone*16.;
  if(gone>=.999)world=vec3(0.,-9e4,0.);
  vWorld=world;
  vColour=aColour;
  #ifdef LINES
  vUv2=vec2(0.);
  #else
  vUv2=uv;
  #endif
  gl_Position=uView*vec4(world,1.);
}`

const fragmentShader=`
varying vec3 vWorld,vNormal2,vColour;
varying vec2 vUv2;
flat varying vec4 vKind;
varying float vCloth;
uniform float uPorts[5];
uniform float uLength,uWaist,uUpper;
${common}${shade}
float band(float a,float b,float y,float w){return clamp((y-a)/w+.5,0.,1.)*clamp((b-y)/w+.5,0.,1.);}
// Colours of the fleets of oars and of 1588: hull, first and second colour. The numbers are oaredLooks in oaredShip.js.
vec3 coat(int look,int part){
  if(look==7)return part==0?vec3(.04,.034,.03):part==1?vec3(.4,.085,.035):vec3(.6,.54,.4);
  if(look==8)return part==0?vec3(.2,.12,.06):part==1?vec3(.2,.045,.16):vec3(.5,.33,.09);
  if(look==9)return part==0?vec3(.07,.055,.045):part==1?vec3(.05,.15,.28):vec3(.5,.31,.09);
  if(look==10)return part==0?vec3(.11,.07,.042):part==1?vec3(.42,.045,.03):vec3(.52,.36,.11);
  if(look==11)return part==0?vec3(.19,.115,.06):part==1?vec3(.055,.2,.2):vec3(.58,.52,.38);
  if(look==12)return part==0?vec3(.075,.05,.045):part==1?vec3(.27,.05,.13):vec3(.52,.35,.1);
  if(look==13)return part==0?vec3(.2,.04,.15):part==1?vec3(.3,.045,.24):vec3(.64,.44,.12);
  if(look==14)return part==0?vec3(.3,.055,.035):part==1?vec3(.56,.38,.1):vec3(.4,.05,.035);
  if(look==15)return part==0?vec3(.2,.075,.04):part==1?vec3(.5,.05,.035):vec3(.6,.42,.1);
  if(look==16)return part==0?vec3(.18,.11,.055):part==1?vec3(.55,.42,.12):vec3(.6,.56,.46);
  if(look==17)return part==0?vec3(.17,.1,.05):part==1?vec3(.045,.23,.12):vec3(.44,.06,.04);
  if(look==18)return part==0?vec3(.03,.027,.026):part==1?vec3(.46,.045,.035):vec3(.62,.58,.48);
  if(look==19)return part==0?vec3(.2,.125,.06):part==1?vec3(.055,.24,.12):vec3(.6,.56,.45);
  if(look==20)return part==0?vec3(.17,.1,.05):part==1?vec3(.42,.05,.035):vec3(.58,.5,.32);
  if(look==21)return part==0?vec3(.12,.075,.045):part==1?vec3(.36,.05,.03):vec3(.52,.34,.09);
  if(look==23)return part==0?vec3(.25,.15,.08):part==1?vec3(.05,.22,.19):vec3(.4,.07,.045);
  if(look==24)return part==0?vec3(.05,.038,.034):part==1?vec3(.4,.05,.032):vec3(.55,.5,.4);
  return part==0?vec3(.2,.13,.07):part==1?vec3(.3,.19,.09):vec3(.42,.29,.13);
}
float portsAt(vec2 q,float y,float shift,float from,float to,vec2 w){
  if(y<=0.)return 0.;
  float x=${row(pitch)};
  float inX=clamp((.5-x)/w.x+.5,0.,1.)*step(from*uLength,q.x)*step(q.x,to*uLength);
  inX=mix(inX,.28*step(from*uLength,q.x)*step(q.x,to*uLength),smoothstep(1.2,3.,w.x));
  return inX*band(y-.5,y+.46,q.y,w.y);
}
void main(){
  int kind=int(vKind.x+.5),look=int(vKind.y+.5);
  float damage=vKind.z,nation=vKind.w;
  vec3 c=vColour,n=normalize(vNormal2);
  if(!gl_FrontFacing)n=-n;
  float gloss=0.,glow=0.;
  vec3 view=normalize(uEye-vWorld);
  if(kind==1){
    vec2 q=vUv2,w=max(fwidth(q),vec2(.004));
    vec3 black=vec3(.021,.02,.019),ochre=vec3(.40,.215,.035),red=vec3(.27,.035,.022),white=vec3(.62,.59,.5);
    vec4 grain=texture2D(uNoise,q*vec2(.021,.19));
    if(gl_FrontFacing){
      float stripe=0.;vec3 paint=ochre;
      bool each=look==0||look==3||look==5||look==6;
      if(look==4||look==5||look==6)paint=red;
      if(look==5)paint=mix(red,ochre,.35);
      if(look==25)paint=white;
      if(look!=1){
        for(int i=0;i<4;i++){float y=uPorts[i];if(y>0.&&each)stripe=max(stripe,band(y-.72,y+.68,q.y,w.y));}
        if(!each)stripe=band(uPorts[0]-.9,(uPorts[1]>0.?uPorts[1]:uPorts[0])+.85,q.y,w.y);
      }
      c=mix(black,paint,stripe);
      if(look==6)for(int i=0;i<4;i++){float y=uPorts[i];c=mix(c,white,band(y+.74,y+1.3,q.y,w.y));}
      if(look==1||look==4)c=mix(c,vec3(.33,.2,.06),band(uWaist-.42,uWaist-.24,q.y,w.y)*.8);
      if(look>25){
        // Bare oak below, painted and gilded upper works above, black wales between the rows of guns.
        vec3 oak=vec3(.235,.125,.042),work=look==26?vec3(.026,.022,.02):look==27?vec3(.02,.07,.04):vec3(.014,.035,.12);
        float over=band(uWaist-.1,99.,q.y,w.y);
        c=mix(oak,work,over);
        for(int i=0;i<4;i++){float y=uPorts[i];if(y>0.)c=mix(c,black,band(y-1.14,y-.74,q.y,w.y)*.9);}
        float scroll=smoothstep(.5,.62,texture2D(uNoise,q*vec2(.05,.085)).x)*(1.-smoothstep(.15,.6,w.x));
        float rails=0.;
        for(int i=0;i<5;i++){float y=uWaist-.05+float(i)*1.05;rails=max(rails,band(y,y+.16,q.y,w.y));}
        c=mix(c,vec3(.5,.33,.09),over*max(rails*.85,scroll*.45));
      }
      float port=0.;
      for(int i=0;i<4;i++)port=max(port,portsAt(q,uPorts[i],mod(float(i),2.)*.5,-.44,.37,w));
      port=max(port,max(portsAt(q,uPorts[4],0.,-.44,-.05,w),portsAt(q,uPorts[4],0.,.25,.36,w)));
      c=mix(c,vec3(.006),port);
      float plank=abs(fract(q.y/.31)-.5)*.31;
      c*=1.-.34*(1.-smoothstep(.0,.02+w.y,plank))*(1.-smoothstep(.08,.25,w.y));
      c*=.72+.5*grain.z;
      c=mix(c,vec3(.13,.085,.05)*(.6+.8*grain.w),1.-smoothstep(.18,.32,q.y)); // copper
      c*=mix(.5,1.,smoothstep(.2,1.5,q.y));
      gloss=.35;
      // Shot holes and splintered wood
      vec4 hit=texture2D(uNoise,q*vec2(.11,.15)+nation*.31+floor(uLength)*.017);
      float torn=smoothstep(.93-.13*damage,.97-.13*damage,hit.w);
      c=mix(c,vec3(.36,.24,.13)*(.5+grain.w),torn*step(.4,q.y));
      c=mix(c,vec3(.004),smoothstep(.96-.13*damage,.99-.13*damage,hit.w)*step(.4,q.y));
    }else c=vec3(.38,.23,.075)*(.55+.6*grain.z);
  }else if(kind==2){
    vec2 q=vUv2,w=max(fwidth(q),vec2(.004));
    bool side=q.x>50.;
    if(side)q.x-=100.;
    vec3 gold=vec3(.5,.33,.09);
    c=vec3(.026,.024,.022);
    float glass=0.,rail=0.;
    for(int i=1;i<5;i++){
      float y=uPorts[i];
      if(y<=0.)continue;
      float x=abs(fract(q.x/1.45+.5)-.5)*1.45;
      float pane=clamp((.52-x)/w.x+.5,0.,1.)*band(y-.55,y+.62,q.y,w.y);
      float bars=max(1.-smoothstep(.02,.03+w.x,abs(abs(x)-.18)),1.-smoothstep(.02,.03+w.y,abs(fract((q.y-y)*2.6)-.5)*.38));
      glass=max(glass,pane*(1.-.6*bars*(1.-smoothstep(.1,.3,w.x))));
      rail=max(rail,max(band(y-.98,y-.74,q.y,w.y),band(y+.8,y+.95,q.y,w.y)));
      float post=(1.-smoothstep(.07,.1+w.x,abs(x-.725)))*band(y-.74,y+.8,q.y,w.y);
      rail=max(rail,post*.8);
    }
    vec3 trim=look==4||look==6?mix(gold,vec3(.4,.06,.03),.45):gold;
    c=mix(c,trim,rail);
    vec3 r=reflect(-view,n);
    c=mix(c,vec3(.02,.03,.035)+.14*skyColour(vec3(r.x,abs(r.y),r.z)),glass);
    // French ships carried a tricolour lozenge on the stern (Fraser).
    if(nation>.5&&nation<1.5&&!side){vec2 d=(q-vec2(0.,uUpper+.55))/vec2(1.9,.75);float inside=1.-smoothstep(.95,1.,abs(d.x)+abs(d.y));c=mix(c,d.x<-.3?vec3(.02,.05,.3):d.x<.3?vec3(.7):vec3(.5,.02,.02),inside);}
    c=mix(c,vec3(.004),smoothstep(.95-.2*damage,.98-.2*damage,texture2D(uNoise,q*.06+.4).w));
    gloss=.4;
  }else if(kind==3){
    vec2 w=fwidth(vUv2);
    float seam=abs(fract(vUv2.y/.26)-.5)*.26;
    c=vec3(.36,.255,.15)*(.7+.55*texture2D(uNoise,vUv2*vec2(.03,.4)).z);
    c*=1.-.5*(1.-smoothstep(0.,.018+w.y,seam))*(1.-smoothstep(.06,.2,w.y));
    c=mix(c,vec3(.1,.05,.035),damage*.5*texture2D(uNoise,vUv2*.04).z);
  }else if(kind==4){
    vec2 w=fwidth(vUv2);
    vec4 stain=texture2D(uNoise,vUv2*.018+.13*nation);
    c=vec3(.71,.635,.5)*(.8+.3*stain.z);
    float seam=abs(fract(vUv2.x/.75)-.5)*.75;
    c*=1.-.16*(1.-smoothstep(.0,.025+w.x,seam))*(1.-smoothstep(.2,.6,w.x));
    if(vCloth>.5)c*=1.-.14*band(1.7,1.95,vUv2.y,max(w.y,.02))-.14*band(3.4,3.65,vUv2.y,max(w.y,.02));
    c*=1.-.35*damage*stain.w;
    if(look==13)c*=vec3(.32,.07,.22);
    if(look==17)c*=vec3(1.,.93,.8);
    if(look==23)c*=vec3(.74,.6,.42);
    // The red cross on the courses of the Armada
    if(vColour.g<.5&&look==21){vec2 d=abs(vUv2-vec2(0.,4.3));float ragged=.45+.12*sin(d.x*9.+d.y*9.);c=mix(c,vec3(.36,.03,.02),(1.-smoothstep(ragged,ragged+.12+w.x,min(d.x,d.y)))*step(max(d.x,d.y),3.4));}
    if(vCloth>.4){
      float hole=texture2D(uNoise,vUv2*.06+.21*nation+uLength*.013).w;
      if(hole>1.-.17*damage)discard;
    }
    float facing=dot(n,uSun);
    float lit=sunlit(vWorld+n*.25);
    vec3 light=uSunColour*(max(facing,0.)*.62+max(-facing,0.)*.5*vec3(1.,.88,.66))*mix(.25,1.,lit);
    vec3 ambient=mix(uHorizon*.42,uZenith*.4+uHorizon*.38,n.y*.5+.5);
    gl_FragColor=vec4(inHaze(c*(light+ambient+flashAt(vWorld)*vec3(1.,.5,.15)),vWorld),1.);
    ${finish}
    return;
  }
  if(kind>5){
    // Planked wood in its own colour or in those of the fleet
    vec2 q=vUv2,w=max(fwidth(q),vec2(.004));
    vec4 grain=texture2D(uNoise,q*vec2(.03,.23));
    if(kind==7){
      if(vColour.r<.2)c=coat(look,0);
      else if(vColour.r<.55)c=coat(look,1);
      else if(vColour.r<.85)c=coat(look,2);
      else{
        // Painted lozenges of the castles and stripes of the canopies
        vec2 d=abs(fract(vec2(q.x*.5+q.y*.62,q.x*.5-q.y*.62))-.5);
        c=mix(coat(look,1),coat(look,2),mix(smoothstep(.24-w.x,.26+w.x,max(d.x,d.y)),.5,smoothstep(.5,1.6,w.x)));
      }
    }
    float plank=abs(fract(q.y/.29)-.5)*.29;
    c*=1.-.32*(1.-smoothstep(.0,.018+w.y,plank))*(1.-smoothstep(.07,.22,w.y));
    c*=.72+.5*grain.z;
    c*=mix(.42,1.,smoothstep(.0,.55,vWorld.y));
    vec4 hit=texture2D(uNoise,q*vec2(.11,.15)+uLength*.017);
    c=mix(c,vec3(.36,.24,.13)*(.5+grain.w),smoothstep(.93-.11*damage,.97-.11*damage,hit.w)*step(.02,damage));
    c=mix(c,vec3(.004),smoothstep(.96-.11*damage,.99-.11*damage,hit.w)*step(.02,damage));
    gloss=.22;
  }
  float lit=sunlit(vWorld+n*.18);
  float d=max(dot(n,uSun),0.);
  vec3 ambient=mix(uHorizon*vec3(.2,.25,.26),uZenith*.45+uHorizon*.45,n.y*.5+.5);
  vec3 colour=c*(uSunColour*d*lit+ambient+flashAt(vWorld)*vec3(1.2,.6,.2));
  float shine=pow(max(dot(n,normalize(uSun+view)),0.),42.)*gloss*lit;
  colour+=uSunColour*shine*.12+skyColour(reflect(-view,n)*vec3(1.,-1.,1.)*sign(reflect(-view,n).y)*-1.)*gloss*.05*pow(1.-max(dot(n,view),0.),3.);
  if(kind==5)colour=c*(uSunColour*.4+uHorizon*.5);
  gl_FragColor=vec4(inHaze(colour,vWorld),1.);
  ${finish}
}`

const slots=['iPlace','iTurn','iTrim','iFall','iTop','iSet']
/** All ships of a scene: a few draws for each class and level of detail, however many ships there are. */
export function shipYard(scene,light,most,shot){
  const kits=new Map(),view={value:new T.Matrix4()},shadowView={value:new T.Matrix4()}
  const depth='precision highp float;void main(){gl_FragColor=vec4(1.);}'
  function kit(name,detail){
    const key=name+detail
    if(kits.has(key))return kits.get(key)
    const c=classes[name],{mesh,lines,pivots,guns}=(c.build||build)(c,detail)
    while(pivots.length<5)pivots.push([0,0,0])
    const uniforms={...light.uniforms,uPivot:{value:pivots.map(p=>new T.Vector3(...p))},uPorts:{value:[...c.ports,0,0,0,0].slice(0,4).concat(c.upperPort||0)},uLength:{value:c.L},uWaist:{value:c.waist||0},uUpper:{value:c.upper||0}}
    const store=Object.fromEntries(slots.map(s=>[s,new T.InstancedBufferAttribute(new Float32Array(most*4),4).setUsage(T.DynamicDrawUsage)]))
    const part=(geometry,Kind,line)=>{
      const g=new T.InstancedBufferGeometry()
      for(const [k,a] of Object.entries(geometry.attributes))g.setAttribute(k,a)
      g.setIndex(geometry.index)
      for(const s of slots)g.setAttribute(s,store[s])
      g.instanceCount=0
      const object=new Kind(g,new T.ShaderMaterial({uniforms:{...uniforms,...shot&&{uShot:shot},uView:view},vertexShader:vertexShader(line,shot),fragmentShader:c.pitch?fragmentShader.replaceAll(row(pitch),row(c.pitch)):fragmentShader,side:T.DoubleSide}))
      object.frustumCulled=false
      scene.add(object)
      return object
    }
    const made={store,hull:part(mesh,T.Mesh,false),rope:lines&&part(lines,T.LineSegments,true),count:0,detail,guns}
    if(detail){
      const {uShadow,uShadowFrom,...rest}=uniforms
      made.cast=new T.Mesh(made.hull.geometry,new T.ShaderMaterial({uniforms:{...rest,uView:shadowView},vertexShader:vertexShader(false),fragmentShader:depth,side:T.DoubleSide}))
      made.cast.frustumCulled=false
    }
    kits.set(key,made)
    return made
  }
  return {
    view,shadowView,
    begin(){for(const k of kits.values())k.count=0},
    /** state: x,y,z, quaternion, trim [brace, fill, look, damage], fall [4], top [3 + head sails], set [4], nation as in flags of seaView.js. */
    add(kind,detail,s){
      const [name,scale]=modelOf[kind],k=kit(name,detail),i=k.count++
      k.store.iPlace.setXYZW(i,s.x,s.y,s.z,s.nation+scale/2)
      k.store.iTurn.setXYZW(i,s.q.x,s.q.y,s.q.z,s.q.w)
      k.store.iTrim.setXYZW(i,...s.trim);k.store.iFall.setXYZW(i,...s.fall);k.store.iTop.setXYZW(i,...s.top);k.store.iSet.setXYZW(i,...s.set)
    },
    end(){
      for(const k of kits.values()){
        for(const o of [k.hull,k.rope])if(o){o.geometry.instanceCount=k.count;o.visible=k.count>0}
        if(k.count)for(const s of slots){k.store[s].clearUpdateRanges();k.store[s].addUpdateRange(0,k.count*4);k.store[s].needsUpdate=true}
      }
    },
    casters:()=>[...kits.values()].filter(k=>k.cast&&k.count).map(k=>k.cast),
    /** The guns of a ship that was added: {at,way,cal,home} in its own metres. home is what shotDelay wants. */
    guns(kind,detail){
      const [name,scale]=modelOf[kind]
      return (kits.get(name+detail)?.guns||[]).map(g=>({...g,at:g.at.map(v=>v*scale),cal:g.cal*scale}))
    },
    dispose(){for(const k of kits.values())for(const o of [k.hull,k.rope,k.cast])if(o){o.geometry.dispose();o.material.dispose()}}
  }
}
/** Points on a ship in its own metres, for flags, guns and labels. */
export function pointsOf(kind){
  if(isOared(kind))return oaredPoints(kind)
  if(kind==='fort')return {length:110,beam:64,height:16,deck:8,ports:[6,7],masts:[[0,14],[0,14],[0,14]],ensign:[0,13],staff:[0,13],jack:[[0,13],[0,13]]}
  if(kind==='boat')return {length:11,beam:3.2,height:3.6,deck:1.3,ports:[1.4],masts:[[0,3.4],[0,3.4],[0,3.4]],ensign:[-5.5,3],staff:[-5.5,3],jack:[[0,3],[0,3]]}
  const [name,scale]=modelOf[kind],c=classes[name],n=c.masts.length,M=c.masts
  const mast=i=>(n===2?[.2,-.14]:place)[Math.min(i,n-1)]*c.L*scale
  return {length:c.L*scale,beam:c.B*scale,height:M[1]*scale,deck:c.upper*scale,ports:c.ports.map(y=>y*scale),funnels:c.funnel&&[[c.funnel[0]*c.L*scale,c.funnel[1]*scale,c.funnel[2]*2*scale]],masts:M.map((h,i)=>[mast(i),h*scale]),
    ensign:c.old||c.lateen?[-.53*c.L*scale,((c.poop||c.upper)+6.4)*scale]:n===3?[(place[2]-.21)*c.L*scale,(.43*M[2]+1.5)*scale]:[(c.foreAft?-.41:-.344)*c.L*scale,(.43*M[1]+1.5)*scale],staff:[-.53*c.L*scale,((c.poop||c.upper)+(c.old||c.lateen?6.4:5))*scale],
    jack:[c.old?[(.46+.44*.96*Math.cos(.6))*c.L*scale,(c.upper+.44*.96*Math.sin(.6)*c.L+.2*M[0])*scale]:[(.36+.14)*c.L*scale,.62*M[0]*scale],[.12*c.L*scale,.55*M[1]*scale]]}
}
