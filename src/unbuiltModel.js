// Draws the carriers with an angled or very wide deck that were never finished: United States, CVA-01, Ulyanovsk and Habakkuk, see src/unbuiltClasses.js.
// Metres; +x points to the bow, starboard is +z, the water lies at y 0. p counts from the bow (0) to the stern (1).
import {craft} from './steelShip.js'
import {mountedAircraft} from './deckPlane.js'
import {sovietJets} from './planes/more/sovietJets.js'
import {airscrew,canopy,wheel} from './navalPlaneParts.js'
import {craftFittings,darkTone,rail} from './craftFittings.js'
import {start,startFunnel} from './partMarks.js'
const mix=(a,b,k)=>a+(b-a)*k,range=(n,make)=>Array.from({length:n},(_,i)=>make(i)),clamp=v=>Math.max(0,Math.min(1,v)),smooth=v=>{const k=clamp(v);return k*k*(3-2*k)}
const read=(list,p)=>{const k=Math.max(1,list.findIndex(s=>s[0]>=p)),b=list.at(-1)[0]<p?list.length-1:k,a=list[b-1],z=list[b];return mix(a[1],z[1],clamp((p-a[0])/(z[0]-a[0]||1)))}
const white=[.62,.62,.58],yellow=[.55,.38,.05],glass=[.02,.03,.04]

// Only a silhouette is specified for the unbuilt air groups. Keep its length,
// span and sweep, using the gallery builder without claiming a particular aircraft.
function proposed(type,L,span,sweep,chord){
  const prop=type==='prop',r=L*.055,tone={prop:'#606451',swept:'#92999b',bomber:'#acaca6',straight:'#415064'}[type]
  return {L,span,paint:{top:[tone],under:'#a9afb2'},open:prop,
    body:[[0,r*.26,r*.26,0],[.12*L,r*.8,r*.8,0],[.3*L,r,r,0],[.55*L,r,r,0],[.8*L,r*.68,r*.66,.08],[L,.08,.08,.2]],
    wing:[[0,.5*L-chord*.7,chord*1.4,0],[span*.5,.5*L+sweep-chord*.15,chord*.5,.15]],
    tail:[[0,.83*L,.13*L,.3],[span*.2,.89*L,.1*L,.42]],
    fins:[{s:[[.2,.78*L,L*.2,0],[.2*L,.91*L,L*.08,0]]}],
    extra(kit){
      canopy(kit,{s:[[.17*L,.12,.08,r*.65],[.23*L,r*.64,r*.8,r*.75],[.32*L,r*.5,r*.5,r*.9],[.4*L,.12,.1,r*.92]],bars:[.5]})
      if(prop)airscrew(kit,{x:0,r:1.32,spinner:[.16,.22]})
      for(const [x,z] of [[.22*L,0],[.56*L,1.4],[.56*L,-1.4]]){
        kit.rod([x,-.1,z],[x,-1.5,z],.085,kit.materials.steel)
        wheel(kit,x,-1.5,z,.31)
      }
    }}
}
craft.wide=(kit,c,detail)=>{
  const {using,box,tube,face,spar,line}=kit,{sheet,turned,ball,railing,man,anchor}=craftFittings(kit),{L,B,high,main,paint}=c,fine=detail>2,X=p=>(.5-p)*L,n=[24,40,70,130][Math.ceil(detail)]
  const steel=(draw,colour=paint.grey)=>using({kind:0,colour},draw),shade=(k,colour=paint.grey)=>colour.map(v=>v*k),blunt=c.blunt
  const [from,to]=c.span||[0,1],up=p=>high+(c.jump?c.jump[1]*Math.max(0,1-(p-from)/c.jump[0])**2:0),edge=(p,side)=>read(side>0?c.star:c.port,p)
  start('hull')
  // The hull rises to the main deck, then the sponsons swell out to the edge of the flight deck.
  const wide=(p,k)=>B/2*(blunt?Math.min(1,1-(1-clamp(p/.1))**2.2)*Math.min(1,1-(1-clamp((1-p)/.06))**3*.6):(1-(1-clamp(p/mix(.44,.36,k)))**mix(1.8,2.7,k))*(p>.68?1-.32*((p-.68)/.32)**2*(1.3-k):1))*(c.flare?mix(.94,1,k):1)
  const rake=c.rake??14,back=c.back??5
  const place=side=>(u,v)=>{
    const y=v<.7?v/.7*main:main+(v-.7)/.3*(up(from+u*(to-from))-1.1-main),k=Math.min(1,y/main),hullX=L/2-rake*(1-k)-u*(L-rake*(1-k)-back*(1-k)),w=Math.max(.05,wide(u,k)),s=smooth((v-.7)/.3)
    return v<.7?[hullX,y,side*w]:[mix(hullX,X(from+u*(to-from)),s),y,side*mix(w,Math.max(.05,edge(from+u*(to-from),side)),s**.8)]
  }
  const worn=([x,y],u)=>paint.hull.map(v=>v*(.92+.08*Math.sin(x*.37+y*1.3)*Math.sin(x*.11))*(y<.7?.14:1)*(y>main+.4?.82:1))
  using({kind:0},()=>{for(const side of [1,-1])side>0?sheet(n,fine?22:10,(u,v)=>place(1)(1-u,v),worn):sheet(n,fine?22:10,place(-1),worn)})
  // Stern and the open bow or stern where the flight deck is shorter than the ship
  steel(()=>{const s=range(7,i=>place(1)(1,i/6));for(let i=1;i<7;i++)face([s[i-1],s[i],place(-1)(1,i/6),place(-1)(1,(i-1)/6)],null,[-1,0,0])},paint.hull)
  if(from>0||to<1)steel(()=>{for(let i=0;i<20;i++){const a=place(1)(i/20,.7),b=place(1)((i+1)/20,.7);face([[a[0],a[1],a[2]],[b[0],b[1],b[2]],[b[0],b[1],-b[2]],[a[0],a[1],-a[2]]],null,[0,1,0])}},shade(.8))
  start('flightdeck')
  // Flight deck: plate and rim
  const steps=[...new Set([...range(n+1,i=>mix(from,to,i/n)),...c.star.map(s=>s[0]),...c.port.map(s=>s[0])])].filter(p=>p>=from&&p<=to).sort((a,b)=>a-b)
  for(let i=1;i<steps.length;i++){
    const p=steps[i-1],q=steps[i],a=up(p),b=up(q)
    using({kind:c.timber?2:0,colour:paint.deck},()=>face([[X(p),a,edge(p,1)],[X(q),b,edge(q,1)],[X(q),b,-edge(q,-1)],[X(p),a,-edge(p,-1)]],null,[0,1,0]))
    steel(()=>{for(const s of [1,-1])face([[X(p),a,s*edge(p,s)],[X(q),b,s*edge(q,s)],[X(q),b-1.15,s*edge(q,s)],[X(p),a-1.15,s*edge(p,s)]],null,[0,0,s])},shade(.8))
  }
  steel(()=>{for(const [p,d] of [[from,1],[to,-1]])face([[X(p),up(p),edge(p,1)],[X(p),up(p),-edge(p,-1)],[X(p),up(p)-1.15,-edge(p,-1)],[X(p),up(p)-1.15,edge(p,1)]],null,[d,0,0])},shade(.8))
  // Paint on the deck: [p, z, p, z, breadth, colour, dashes], and lifts [p, z, length, breadth]
  const paintLine=([p,z,q,w,b=.6,colour=white,dash])=>using({kind:5,colour},()=>{
    const m=dash?Math.round(Math.hypot((q-p)*L,w-z)/dash/2):1,parts=dash?1:18,l=Math.hypot((q-p)*L,w-z),ox=(w-z)/l*b/2,oz=(q-p)*L/l*b/2
    for(let i=0;i<m;i++)for(let j=0;j<parts;j++){const g=dash?(i*2)/(m*2-1):j/parts,h=dash?(i*2+1)/(m*2-1):(j+1)/parts,at=(k,s)=>{const r=mix(p,q,k);return [X(r)+s*ox,up(r)+.07,mix(z,w,k)+s*oz]};face([at(g,1),at(h,1),at(h,-1),at(g,-1)],null,[0,1,0])}
  })
  for(const m of c.marks||[])paintLine(m)
  for(const [p,z,l,w] of c.lifts||[])for(const [a,b,d,e] of [[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]])paintLine([p+a*l/2/L,z+b*w/2,p+d*l/2/L,z+e*w/2,.35,darkTone])
  for(const [p,z,q,w] of c.cats||[]){paintLine([p,z,q,w,1.1,[.05,.05,.052]]);paintLine([p,z,q,w,.16,[.32,.32,.3]])}
  for(const [p,z,q,w] of c.wires||[])line([X(p),up(p)+.2,z],[X(q),up(q)+.2,w],darkTone)
  start('bridge')
  // Island: [p, z, length, breadth, foot over the deck, height, cut, windows]
  for(const [p,z,l,w,y,h,cut=.8,panes] of c.island||[]){
    steel(()=>box(X(p),high+y,z,l,h,w,cut))
    if(panes)using({kind:0,colour:glass},()=>{const m=Math.round(l/1.7),k=Math.round(w/1.7);for(let i=0;i<m;i++)for(const s of [1,-1])box(X(p)-l/2+cut+(i+.5)*(l-2*cut)/m,high+y+h-1.7,z+s*w/2,(l-2*cut)/m*.72,.95,.08);for(let i=0;i<k;i++)for(const s of [1,-1])box(X(p)+s*l/2,high+y+h-1.7,z-w/2+cut+(i+.5)*(w-2*cut)/k,.08,.95,(w-2*cut)/k*.72)})
    if(fine)railing([[X(p)-l/2+.3,high+y+h,z-w/2+.3],[X(p)+l/2-.3,high+y+h,z-w/2+.3],[X(p)+l/2-.3,high+y+h,z+w/2-.3],[X(p)-l/2+.3,high+y+h,z+w/2-.3],[X(p)-l/2+.3,high+y+h,z-w/2+.3]],{step:2.4,r:.03})
  }
  start('funnel')
  // Funnels and round towers: [p, z, half length, half breadth, foot, top, black cap, taper]
  for(const [p,z,a,b,y,t,cap,taper=.9] of c.stacks||[]){if(cap)startFunnel(X(p),high+t,z,a*taper);else start('tower');steel(()=>tube(X(p),z,a,b,high+y,high+t,{taper,n:26,lid:!cap}));if(cap)using({kind:0,colour:darkTone},()=>{tube(X(p),z,a*taper*1.03,b*taper*1.03,high+t-1.4,high+t,{n:26,lid:false});tube(X(p),z,a*taper*.8,b*taper*.8,high+t-1.4,high+t-.6,{n:20})})}
  for(const [p,z,y,r] of c.domes||[])using({kind:0,colour:[.5,.5,.47]},()=>ball([X(p),high+y,z],r,22,1))
  for(const [p,z,foot,t,arms=[]] of c.poles||[])steel(()=>{spar([X(p),high+foot,z],[X(p),high+t,z],.42,.12,8);for(const [y,w] of arms){spar([X(p),high+y,z-w],[X(p),high+y,z+w],.09,.09,5);spar([X(p),high+y-2,z],[X(p),high+y,z+w*.7],.06,.06,4);spar([X(p),high+y-2,z],[X(p),high+y,z-w*.7],.06,.06,4)}},shade(.7))
  start('radar')
  // Aerials like a mattress: [p, z, height, breadth, height of the frame]
  for(const [p,z,y,w,h] of c.nets||[])steel(()=>{for(let i=0;i<=4;i++)spar([X(p)+.5,high+y+h*i/4,z-w/2],[X(p)+.5,high+y+h*i/4,z+w/2],.06,.06,4);for(let i=0;i<=8;i++)spar([X(p)+.5,high+y,z-w/2+w*i/8],[X(p)+.5,high+y+h,z-w/2+w*i/8],.05,.05,4);spar([X(p),high+y-1.2,z],[X(p),high+y+h/2,z],.25,.2,7)},shade(.6))
  // Flat aerials on the walls of the island: [p, z, height, size, bearing 0 ahead, 1 starboard, 2 astern, 3 port]
  for(const [p,z,y,s,way] of c.panels||[])using({kind:0,colour:shade(.62)},()=>box(X(p),high+y,z,way%2?s:.3,s,way%2?.3:s,.05))
  start('gun')
  // Guns in galleries at the edge: [p, side, below the deck, reach, barrels, size]
  for(const [p,s,down,reach,barrels=1,size=1] of c.arms||[])for(const side of s?[s]:[1,-1]){
    const x=X(p),y=up(p)-down,z=side*(edge(p,side)+1.6*size);steel(()=>{turned([x,y-2.6*size,z-side*1.6*size],[x,y,z],[[0,.5*size],[.6,2.4*size],[1,3.4*size]],18);tube(x,z,2*size,1.9*size,y,y+2.3*size,{taper:.86,n:14});for(const q of barrels===1?[0]:range(barrels,i=>(i-(barrels-1)/2)*.8*size))spar([x+q,y+1.4*size,z+side*1.4*size],[x+q,y+1.9*size,z+side*(1.6*size+reach)],.16*size,.11*size,8)})
  }
  start('missiles')
  for(const [p,z,y,arms] of c.launchers||[])steel(()=>{tube(X(p),z,1.6,1.6,y,y+1.6,{n:18});for(const s of [1,-1])box(X(p),y+1.7,z+s*1.5,.6,1.6,.5,.1);for(const s of arms===1?[0]:[1,-1]){spar([X(p)+2,y+2.4,z+s*1.5],[X(p)-3.4,y+3.6,z+s*1.5],.22,.12,8)}})
  // Lids of the missiles that stand in the bow, [p, z]
  for(const [p,z] of c.lids||[]){const q=(a,b)=>[X(p)+a,up(p-a/L)+.05,z+b];using({kind:0,colour:shade(.6,paint.deck)},()=>face([q(1.7,-1.2),q(1.7,1.2),q(-1.7,1.2),q(-1.7,-1.2)],null,[0,1,0]))}
  start('hangar')
  // Openings of the hangar in the side: [p, side, length, height, foot]
  for(const [p,side,l,h,y] of c.doors||[]){const v=.7+.3*(y+h/2-main)/(high-1.1-main),q=place(side)((p-from)/(to-from),clamp(v))[2];using({kind:0,colour:[.03,.032,.035]},()=>box(X(p),y,q,l,h,.5,.1))}
  // Aircraft, [kind, p, z, bearing in degrees]: straight, swept or propeller
  const mount=kit.onStand&&mountedAircraft(kit)
  for(const [type,p,z,way] of c.aircraft||[]){
    start('aircraft')
    const t=way*Math.PI/180,y0=up(p),at=(f,y,q)=>[X(p)+f*Math.cos(t)-q*Math.sin(t),y0+y,z+f*Math.sin(t)+q*Math.cos(t)],[l,w,sweep,chord,colour]={swept:[17,11.6,4.4,4.6,[.3,.32,.33]],bomber:[23,15,6,5.6,[.42,.42,.4]],flanker:[21,14.7,5,6,[.2,.29,.38]],straight:[12,12.6,.5,2.6,[.05,.075,.13]],prop:[9.5,12,.4,2.4,[.13,.14,.1]],yak:[15.5,7.3,2.4,3.6,[.06,.1,.17]]}[type],r=l*.055
    if(mount){
      const form=type==='flanker'?sovietJets.su33:type==='yak'?sovietJets.yak38:proposed(type,l,w,sweep,chord)
      if(form&&mount(type,X(p)+.08*form.L*Math.cos(t),y0,z+.08*form.L*Math.sin(t),way,form))continue
    }
    using({kind:0,colour},()=>{
      turned(at(-l/2,1.9,0),at(l/2,1.8,0),[[0,r*.7],[.2,r],[.6,r*1.05],[.8,r*.75],[1,.05]],fine?9:6)
      for(const s of [1,-1]){
        face([at(chord*.7,1.8,s*r*.6),at(-sweep+chord*.15,1.95,s*w/2),at(-sweep-chord*.35,1.95,s*w/2),at(-chord*.7,1.8,s*r*.6)],null,[0,1,0])
        face([at(-l*.33,2.1,s*r*.5),at(-l*.43-sweep*.2,2.2,s*w*.2),at(-l*.5-sweep*.2,2.2,s*w*.2),at(-l*.46,2.1,s*r*.5)],null,[0,1,0])
        if(type==='flanker')face([at(-l*.26,2,s*1.7),at(-l*.4,5.2,s*2),at(-l*.5,5.2,s*2),at(-l*.45,2,s*1.7)],null,[0,0,s])
      }
      if(type!=='flanker')face([at(-l*.3,2.3,0),at(-l*.45,4.6,0),at(-l*.53,4.6,0),at(-l*.47,2.2,0)],null,[0,0,1])
      for(const [f,q] of [[l*.28,0],[-l*.06,1.4],[-l*.06,-1.4]])spar(at(f,1.6,q),at(f,.05,q),.12,.22,4)
    })
    using({kind:6,colour:glass},()=>turned(at(l*.17,2.2,0),at(l*.34,2.05,0),[[0,.05],[.35,r*.7],[1,.05]],7))
  }
  start('flightdeck')
  if(!fine)return
  start('flightdeck')
  // Walks below the edge of the deck with their rails, anchors and the crew
  for(const s of [1,-1])for(let i=1;i<steps.length-1;i++){const p=steps[i],q=steps[i+1]??p,a=[X(p),up(p)-1.1,s*(edge(p,s)+1.1)],b=[X(q),up(q)-1.1,s*(edge(q,s)+1.1)];steel(()=>face([[a[0],a[1],a[2]-s*1.1],[b[0],b[1],b[2]-s*1.1],b,a],null,[0,1,0]),shade(.7));for(const h of [.5,1])line([a[0],a[1]+h,a[2]],[b[0],b[1]+h,b[2]],rail);line(a,[a[0],a[1]+1,a[2]],rail)}
  if(!blunt)for(const s of [1,-1]){const q=place(s)(.035,.5);anchor([q[0],q[1],q[2]+s*.3],2.2)}
  const shirts=[[.5,.4,.03],[.05,.12,.4],[.45,.04,.04],[.4,.4,.38],[.1,.3,.08]];let seed=11;const random=()=>(seed=seed*16807%2147483647)/2147483647
  for(let i=0;i<(c.crew||36);i++){const p=mix(from+.05,to-.03,random()),s=i%2?1:-1,k=random();man([X(p),up(p)+.05,s*edge(p,s)*(.35+.55*k)],random()*6.3,{coat:shirts[i%5],cap:shirts[i%5]})}
}
