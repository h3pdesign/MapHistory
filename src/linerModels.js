import * as T from 'three'
import {modelKit,tint,mix,smooth,SIDE} from './modelKit.js'
import {partsOf,sideSheet,clothSheet,HULL,SAIL,ENSIGN,PAINT,DECK,WINDOWS,CLOTH,WOOD,white,black,buff,red,teak,gilt,deckWood,glass,rope,wire,railing} from './linerParts.js'
import {linerPlan,openings} from './linerPorts.js'
import {arm} from './warshipParts.js'
import {part,start,startFunnel} from './partMarks.js'

// Ocean liners and other steamers for the ships register, each built from her own length, beam, funnels, masts and houses.
// The words of a form stand in data/liners.txt and are explained in docs/ships.md. Places along the ship count from 0 at
// the stern to 100 at the bow. What stands on deck follows from the year. The fittings come from src/linerParts.js.
const yellow='#e0a53a'
/** Funnels of the shipping companies: colour, share of the black top (or its colour), and bands [from, to, colour] in parts of the height. */
const funnelsOf={
  black:{colour:black},cunard:{colour:'#c9472a',top:.2,bands:[[.38,.395,black],[.56,.575,black]]},whitestar:{colour:'#cf9d57',top:.2},buff:{colour:buff},buffblack:{colour:buff,top:.2},yellow:{colour:yellow},
  inman:{colour:black,bands:[[.62,.78,white]]},hapag:{colour:yellow,top:.24,bands:[[.76,.82,white],[.82,.88,red]]},cgt:{colour:'#c03524',top:.22},hal:{colour:yellow,bands:[[.55,.62,'#2f7a4a'],[.62,.72,white],[.72,.79,'#2f7a4a']]},
  hamburgsud:{colour:white,top:.24,cap:red},italia:{colour:white,top:.22,cap:red,bands:[[.7,.78,'#2f7a4a']]},unioncastle:{colour:'#c4402a',top:.2},usl:{colour:red,top:.2,cap:'#27406e',bands:[[.68,.8,white]]},nyk:{colour:black,bands:[[.5,.56,red],[.56,.62,white],[.62,.68,red]]},
  swedish:{colour:yellow,disc:'#2b5fa3'},poland:{colour:'#e2c58c',top:.12,bands:[[.55,.75,red]]},anchor:{colour:black,bands:[[.55,.72,white]]},white:{colour:white},whiteblack:{colour:white,top:.18},
  // The Austrian ironclads at Lissa told each other apart by their funnels.
  drab:{colour:'#b9b09a'},red:{colour:'#a32c24'},ochre:{colour:'#c99a35'},blue:{colour:'#33557f'},green:{colour:'#3f6b45'},brown:{colour:'#8a5a30'},dark:{colour:'#55504a',top:.12}
}
const usual={year:1910,bow:'straight',stern:'counter',hull:black,foot:'#8c2f25',free:0,rake:.08,oval:.62,front:3,livery:'black',tiers:'30-70:1',masts:'',funnels:'50',boats:'',cowls:0}
const spots=text=>text?String(text).split(',').map(q=>{const [place,...more]=q.split(':');return [place,...more.map(Number)]}):[]
const steps=(n,at)=>Array.from({length:n+1},(_,i)=>at(i/n))

/** Builds the liner from length and beam in metres and the words of her form. Gives back the same as voyageModel in voyageModels.js. */
export function linerModel([L,B],form,extra){
  const o={...usual,...form},year=Number(o.year),kit=modelKit(),parts=partsOf(kit),{painted,metal,brass,rail}=parts,free=Number(o.free)||1.6+L*.034,sheer=Number(o.sheer??L*.0085),px=p=>(p/100-.5)*L
  const navy=!!(o.guns||o.turrets||o.pivots);if(navy&&!form.tiers)o.tiers=''
  let seed=11;const random=()=>(seed=seed*16807%2147483647)/2147483647
  const size=Math.min(1,.45+L*.003) // small ships have small fittings
  // The hull. `edge` is the line of the main deck, `rim` the top of the side with the raised ends.
  const plan=linerPlan(o.name,L)
  const clipper=o.bow==='clipper',cruiser=o.stern!=='counter',over=plan?.overhang??L*(cruiser?.014:.042),rake=L*({straight:.002,clipper:.05,raked:.028,sharp:.045,ram:.022}[o.bow])
  const edge=s=>free+sheer*(s>.5?((s-.5)*2)**2.2:.55*((.5-s)*2)**2.2),up=Number(o.rise)||2.4,ends=[[Number(o.fore||100)/100,1],[0,Number(o.poop||0)/100]].filter(([a,b])=>b>a)
  const raised=s=>ends.some(([a,b])=>s>=a&&s<=b)?up:0,rim=s=>edge(s)+raised(s),stem=rim(1),tail=rim(0)
  const x0=v=>-L/2+over*(cruiser?(v>.45?(v-.45)*.6:(.45-v)*1.6):Math.max(0,1-v)**1.3),x1=v=>L/2-rake*(clipper?Math.max(0,1-v)**1.7:o.bow==='ram'?Math.max(0,v)**.8:1-v)
  const half=(s,v)=>{
    const entry=mix(.34,L>230?.25:.2,v),run=cruiser?mix(.24,.16,v):mix(.3,.11,v),t=Math.min(1,(1-s)/entry),r=Math.min(1,s/run)
    return B/2*(1-(1-t)**mix(1.7,2.3,v))**mix(1.05,.85,v)*(1-(1-r)**2)**mix(cruiser?.62:1.1,.5,v)
  }
  const place=(s,y,side,out=0)=>[mix(x0(y/tail),x1(y/stem),s),y,side*(half(s,Math.max(0,Math.min(1,y/edge(s))))+out)]
  const at=x=>Math.max(0,Math.min(1,(x+L/2)/L)),wide=x=>half(at(x),1),deck=x=>rim(at(x))
  const foot=free*.1,skirt=o.white?s=>edge(s)-Number(o.white):edge
  const jumps=ends.flatMap(([a,b])=>[a,b]).filter(s=>s>0&&s<1),along=[...steps(96,u=>u<.5?2*u*u*.35+u*.65:1-(2*(1-u)**2*.35+(1-u)*.65)),...jumps.flatMap(s=>[s-1e-4,s+1e-4])].sort((a,b)=>a-b)
  const high=Math.max(stem,tail)+.2,low=-1.2,tex=(s,y)=>[.002+.996*s,1-HULL*(1-(y-low)/(high-low))*.998-.001]
  kit.using({kind:SIDE,colour:tint(o.hull)},()=>{
    const levels=[low,0,...steps(9,v=>v).slice(1)]
    for(const side of [1,-1]){
      const row=(s,j)=>j<2?levels[j]:levels[j]*rim(s),first=levels.map((_,j)=>along.map(s=>{
        const y=row(s,j),e=.004,a=place(Math.max(0,s-e),y,side),b=place(Math.min(1,s+e),y,side),c=place(s,y-.2,side),d=place(s,y+.2,side),p=b.map((v,i)=>v-a[i]),q=d.map((v,i)=>v-c[i]),n=[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]].map(v=>v*side),l=Math.hypot(...n)||1
        return kit.vertex(place(s,y,side),n.map(v=>v/l),tex(s,y))
      }))
      for(let j=0;j<levels.length-1;j++)for(let i=0;i<along.length-1;i++){const [a,b,c,d]=[first[j][i],first[j+1][i],first[j][i+1],first[j+1][i+1]];kit.index.push(a,b,c,c,b,d)}
    }
  })
  start('deck')
  // Decks, with a waterway along the edge, and the bulkheads of the raised ends
  painted(deckWood,()=>{for(let i=0;i<along.length-1;i++){const [a,b]=[along[i],along[i+1]];if(b-a<.001)continue;const p=place(a,rim(a),1),q=place(b,rim(b),1);kit.face([p,q,[q[0],q[1],-q[2]],[p[0],p[1],-p[2]]],null,[0,1,0])}},DECK)
  for(const [a,b] of ends){const s=a||b,[x,,z]=place(s,rim(s),1),y=edge(s),way=a?-1:1;painted(o.ends||(o.white?white:o.hull),()=>kit.face([[x,y,z],[x,y,-z],[x,y+up,-z],[x,y+up,z]],null,[way,0,0]));painted(teak,()=>{for(const q of [-.55,.55])kit.box(x+way*.04,y+.1,q*z,.1,1.9,.85)},WOOD);painted(white,()=>{for(const q of [-.8,.8])for(let i=0;i<7;i++)kit.box(x+way*(1.7-i*.24),y+i*up/7,q*z,.26,.07,.8)})}
  painted(o.white?white:o.hull,()=>{for(const side of [1,-1]){const line=along.filter(s=>!jumps.some(j=>Math.abs(j-s)<.001)).map(s=>place(s,rim(s),side,.03));for(let i=0;i<line.length-1;i++)if(Math.abs(line[i][1]-line[i+1][1])<1)kit.spar(line[i],line[i+1],.09,.09,4)}})
  start('windows')
  // The drawing gives metres along the ship. A station moves forward with the overhang
  // at the stern, so invert place() at each height. Mirror starboard on the other side.
  const traced=plan&&openings(plan)
  const station=(x,y)=>(x-L/2-x0(y/tail))/(x1(y/stem)-x0(y/tail))
  const holes=[],doors=traced?traced.doors.map(([x,y,w,h])=>[station(x,y),y,w,h]):
    (L>90?[.24,.36,.52,.63,.75]:[.4,.62]).map(s=>[s,foot+(edge(s)-foot)*.36,1.5,2])
  if(traced){
    for(const [x,height,r,row] of traced.holes){
      if(row==='shelter'||row==='boat')continue // Houses above the main deck
      const s=station(x,height)
      if(s<=0||s>=1)continue
      // At the raised bow the simplified sheer can fall just short of the drawing.
      const y=Math.min(height,rim(s)-r-.05)
      holes.push([station(x,y),y,r])
    }
  }else{
    // Inferred rows follow the sheer. Allow for doorways, gun ports and the waterline.
    const ports=Number(o.ports??Math.max(1,Math.min(5,Math.floor((o.white?free-o.white:free)/2.7))))
    const guns=spots(o.guns).map(([span,,y,cal=.1])=>[...span.split('-').map(x=>x/100),y,cal])
    const hole=(s,y,r)=>{
      if(y-r<foot+.36||y+r>rim(s)-.12)return
      if(doors.some(([at,h,w,t])=>Math.abs(s-at)*L<w/2+r+.14&&y+r>h-.1&&y-r<h+t+.1))return
      if(guns.some(([a,b,h,cal])=>s>=a-.012&&s<=b+.012&&Math.abs(h-y)<r+.55+2*cal))return
      holes.push([s,y,r])
    }
    const pitch=year<1880?2.45:year<1930?2.72:2.8
    for(let i=0;i<ports;i++){
      const radius=(navy?.145:year<1880?.155:Math.max(.14,.20-i*.018))*Math.min(1,.76+L/450)
      const spacing=navy?3.5:year<1880?2.5:2.15,limit=.94-i*.018
      for(let x=L*(.055+.018*i);x<L*limit;x+=spacing){
        const s=x/L
        hole(s,skirt(s)-Math.min(1.42,free*.43)-i*pitch,radius)
      }
    }
    if(ports&&(o.white||year>1880&&jumps.length))for(let q=3;q<97;q+=250/L){
      const s=q/100,h=raised(s)
      if(o.white&&edge(s)-1.3>skirt(s))hole(s,edge(s)-1.3,.20)
      if(h)hole(s,edge(s)+h-1.25,.18)
    }
  }
  // Follow the curvature of the plating instead of hovering in a vertical plane.
  const pane=(radius,point,side)=>{
    const r=radius-.02 // leave the rim within the stated diameter
    kit.face(Array.from({length:16},(_,i)=>point(r*Math.cos(i*Math.PI/8),r*Math.sin(i*Math.PI/8))),null,[0,0,side])
  }
  metal(()=>{for(const side of [1,-1])for(const [s,y,r] of holes){
    const x=place(s,y,side)[0]+L/2
    pane(r,(dx,dy)=>place(station(x+dx,y+dy),y+dy,side,.012),side)
  }},glass)
  start('house')
  // Houses, one storey on the other. A storey is a plated side (p), a house with windows (h), an open promenade (o), one behind glass (g) or half behind glass (m), cabins with balconies (b), or the recess that holds the boats (r).
  const tops=[],tiers=spots(o.tiers),kinds=(o.kinds||'').split(','),nine=year<1885
  const insetOf=w=>Math.min(3.2,Math.max(1.2,w*.13))
  tiers.forEach(([span,storeys=1,width=.86,front=Number(o.front)],n)=>{
    const [a,b]=span.split('-').map(px),under=tops.findLast(t=>t.a<=(a+b)/2&&t.b>=(a+b)/2),lift=under?under.y:Math.min(deck(a),deck(b),deck((a+b)/2)),rise=storeys*2.6+(under?0:Math.max(deck(a),deck(b))-lift),l=b-a,last=n===tiers.length-1
    const back=Math.min(front*.6,l*.2),nose=Math.min(front*1.6,l*.4),flush=width>.97
    const us=[...steps(7,t=>t*back).slice(0,-1),...steps(Math.max(12,Math.round(l/7)),t=>mix(back,l-nose,t)),...steps(9,t=>l-nose+nose*Math.sin(t*Math.PI/2)).slice(1)]
    /** Half breadth of the storey d metres from its after end, pulled in or pushed out. */
    const breadth=(d,out)=>{const e=d>l-nose?Math.sqrt(Math.max(0,1-((d-(l-nose))/nose)**2)):1,k=d<back?Math.sqrt(1-(1-d/back)**2):1,round=Math.max(e,front>5?0:.72),end=Math.max(k,front>5?.35:.8);return Math.max(.05,Math.min(B/2*width*round*end+out,wide(a+d)*(flush?1.002:.985)*(flush?1:round*end)+(flush?.05:0)+out*.5))}
    const outline=(more,out)=>{const row=us.map(d=>[a-more+d*(l+2*more)/l,breadth(d,out)]);return [...row,...row.toReversed().map(([x,w])=>[x,-w])]}
    const walls=outline(0,0),eaves=outline(.35,Math.min(.7,B*.03)),colour=o.house||white
    for(let i=0;i<storeys;i++){
      const y=lift+rise*i/storeys,z=lift+rise*(i+1)/storeys,first=!i&&!under,floor=first?x=>Math.min(deck(x)-.1,z-1):y,h=x=>first?deck(x):y
      const kind=(kinds[n]||'')[i]||(nine||l<20||width<.8?'h':flush&&!n?'p':year<1922?'o':year<1934?'m':'g')
      if(kind==='a')painted(o.hull,()=>kit.prism(walls,walls,floor,z,{lid:false})) // armour without windows
      else if(kind==='p'&&first&&traced){
        // Match the forward rows above the hull and retain rectangular windows aft.
        const lights=traced.holes.filter(p=>p[3]==='shelter'||p[3]==='boat'),join=lights[0][0]-L/2-.65
        const flank=walls.slice(0,us.length)
        for(const side of [1,-1])for(let j=1;j<flank.length;j++){
          const [x,w]=flank[j-1],[x2,w2]=flank[j],width=q=>mix(w,w2,(q-x)/(x2-x))
          const wall=(l,h,kind)=>{if(h>l)painted(colour,()=>kit.face([[l,floor(l),side*width(l)],[h,floor(h),side*width(h)],[h,z,side*width(h)],[l,z,side*width(l)]],[[l,0],[h,0],[h,z-floor(h)],[l,z-floor(l)]],[0,0,side]),kind)}
          wall(x,Math.min(join,x2),WINDOWS);wall(Math.max(join,x),x2,PAINT)
          for(const [along,y,r] of lights){
            const q=along-L/2
            if(q>=x&&q<x2)part('windows',()=>metal(()=>pane(r,(dx,dy)=>[q+dx,Math.min(y,z-r-.05)+dy,side*(width(q+dx)+.012)],side),glass))
          }
        }
        for(const [x,w] of [flank[0],flank.at(-1)])painted(colour,()=>kit.face([[x,floor(x),-w],[x,floor(x),w],[x,z,w],[x,z,-w]],null,[Math.sign(x),0,0]))
      }
      else if(kind==='h'||kind==='p')kit.using({kind:WINDOWS,colour:tint(colour)},()=>kit.prism(walls,walls,floor,z,{lid:false}))
      else{
        // The wall of the cabins stands back behind the deck, the fore end is plated.
        const inset=kind==='b'?1.7:kind==='r'?Math.min(4.4,B*.15):insetOf(B*width),inner=us.map(d=>[a+d,Math.max(.4,breadth(d,0)-inset)]),cut=kind==='r'?b-Math.max(nose*.5,2):kind==='m'?mix(a,b,.52):kind==='g'?a+back:b-Math.max(nose,5)
        kit.using({kind:WINDOWS,colour:tint(colour)},()=>{const row=inner.filter(([x])=>x<b-1.5);kit.prism([...row,...row.toReversed().map(([x,w])=>[x,-w])],[...row,...row.toReversed().map(([x,w])=>[x,-w])],floor,z,{lid:false})})
        const screen=walls.map(([x,w])=>[Math.max(x,cut),w]);for(let k=0;k<us.length-1;k++)if(us[k+1]+a>cut)for(const s of [1,-1]){
          const p=[Math.max(cut,a+us[k]),breadth(Math.max(cut-a,us[k]),0)],q=[a+us[k+1],breadth(us[k+1],0)],run=[p[0]-a,q[0]-a],m=x=>first?Math.min(deck(x),z-1):y
          if('obr'.includes(kind)||q[0]>b-nose*.35)kit.using({kind:WINDOWS,colour:tint(colour)},()=>kit.face([[p[0],m(p[0]),s*p[1]],[q[0],m(q[0]),s*q[1]],[q[0],z,s*q[1]],[p[0],z,s*p[1]]],[[run[0],0],[run[1],0],[run[1],z-m(q[0])],[run[0],z-m(p[0])]],[.3,0,s]))
          else{ // bulwark, a row of tall panes and a beam over them
            const wall=(e,f)=>kit.face([[p[0],e(p[0]),s*p[1]],[q[0],e(q[0]),s*q[1]],[q[0],f(q[0]),s*q[1]],[p[0],f(p[0]),s*p[1]]],null,[.2,0,s])
            painted(colour,()=>{wall(m,x=>m(x)+1);wall(()=>z-.45,()=>z)});metal(()=>wall(x=>m(x)+1,()=>z-.45),glass)
            const far=Math.hypot(q[0]-p[0],q[1]-p[1]),bars=Math.max(1,Math.round(far/1.6));painted(colour,()=>{for(let e=0;e<bars;e++){const x=mix(p[0],q[0],e/bars),w=mix(p[1],q[1],e/bars)+.03;kit.box(x,m(x)+1,s*w,.2,z-1.4-m(x),.1)}})
          }
        }
        if(kind==='b'){ // cabins with balconies
          for(const s of [1,-1]){painted(colour,()=>{for(let x=a+2;x<cut;x+=3.1){const w=breadth(x-a,0);kit.box(x,h(x),s*(w-.85),.12,z-h(x),1.7)}});metal(()=>{const row=us.map(d=>a+d).filter(x=>x<=cut);for(let k=0;k<row.length-1;k++)kit.face([[row[k],h(row[k]),s*breadth(row[k]-a,0)],[row[k+1],h(row[k+1]),s*breadth(row[k+1]-a,0)],[row[k+1],h(row[k+1])+1.05,s*breadth(row[k+1]-a,0)],[row[k],h(row[k])+1.05,s*breadth(row[k]-a,0)]],null,[0,0,s])},[.12,.16,.18])}
        }else if(kind==='r'){ // the boats hang in this gap, between strong posts
          painted(colour,()=>{for(const s of [1,-1])for(let x=a+back+2;x<cut;x+=11.4){const w=breadth(x-a,0);kit.box(x,h(x),s*(w-.3),.5,z-h(x),.6)}})
        }else if(kind!=='g'){
          // Stanchions and rail along the open part, doors and benches at the wall
          const open=us.map(d=>a+d).filter(x=>x<cut),posts=Math.max(2,Math.round((cut-a)/3.4))
          for(const s of [1,-1]){
            painted(white,()=>{for(let k=0;k<=posts;k++){const x=mix(a+.3,cut,k/posts),w=breadth(x-a,0)-.12;kit.spar([x,h(x),s*w],[x,z-.1,s*w],.085,.085,5)}})
            rail(open.map(x=>[x,h(x),s*(breadth(x-a,0)-.12)]),{colour:[.72,.7,.65]})
            painted(teak,()=>{for(let x=a+8;x<cut-3;x+=19)kit.box(x,h(x)+.12,s*(Math.max(.4,breadth(x-a,0)-inset)+.02),.95,1.95,.1)},WOOD)
            if(L>120)for(let x=a+13;x<cut-4;x+=19)parts.bench(x,h(x),s*(breadth(x-a,0)-inset+.45),2,s)
          }
        }
      }
      painted('#efe9da',()=>kit.prism(eaves,eaves,z-.12,z+.04,{lidKind:DECK,lidColour:deckWood}))
    }
    const y=lift+rise+.04;tops.push({a,b,y,w:B*width,breadth:x=>breadth(Math.max(0,Math.min(l,x-a)),0),inset:insetOf(B*width)})
  })
  // The sloping armoured box of warshipParts.js counts as a house
  for(const [span,h,lean] of spots(o.casemate)){const [a,b]=span.split('-').map(px),w=x=>wide(x)*.99-lean;tops.push({a:a+lean,b:b-lean,y:deck((a+b)/2)+h,w:w((a+b)/2)*2,breadth:w,inset:0})}
  const roof=x=>tops.findLast(t=>t.a<=x&&t.b>=x)?.y??deck(x),covered=(x,y)=>tops.some(t=>t.y>y+.5&&x>t.a-1&&x<t.b+1)
  start('deck')
  // Rails round every deck
  tops.forEach(t=>{const list=steps(Math.max(6,Math.round((t.b-t.a)/8)),u=>mix(t.a+.2,t.b-.1,u));for(const s of [1,-1])rail(list.map(x=>[x,t.y,s*(t.breadth(x)+.1)]));for(const x of [t.a+.2,t.b-.1]){const w=t.breadth(x)+.1;if(w>1)rail([[x,t.y,-w],[x,t.y,w]])}})
  const main=along.filter((s,i)=>s>.008&&s<.985&&i%2===0&&!tops.some(t=>t.w>B*.9&&px(s*100)>t.a&&px(s*100)<t.b))
  for(const s of [1,-1])for(let i=0;i<main.length-1;i++)if(main[i+1]-main[i]<.03&&Math.abs(rim(main[i])-rim(main[i+1]))<1)rail([main[i],main[i+1]].map(q=>{const p=place(q,rim(q),s,-.12);return p}))
  // Ladders between the decks, at the after end of every house
  painted(white,()=>tops.forEach((t,i)=>{const from=i?tops.findLast((u,j)=>j<i&&u.a<t.a-1.5&&u.b>t.a)?.y:deck(t.a-2);if(from!==undefined&&t.y-from>1.5&&t.y-from<6)for(const s of [1,-1]){const n=Math.round((t.y-from)/.28),z=s*t.breadth(t.a+1)*.62;for(let k=0;k<n;k++)kit.box(t.a-.35-(n-k)*.2,from+(k+.6)*(t.y-from)/n,z,.24,.05,.9);for(const e of [.46,-.46])kit.spar([t.a-.35-n*.2,from+.9,z+e],[t.a-.2,t.y+.9,z+e],.035,.035,4)}}))
  start('bridge')
  // The bridge: wheelhouse, wings with their cabs, the open bridge on top, telegraphs and side lights
  const lastTop=tops.at(-1),funnels=spots(o.funnels)
  let bridge=null
  if(lastTop&&o.bridge!=='none'){
    const x=o.bridge?px(Number(o.bridge)):lastTop.b-L*.018,y=roof(x-1),l=Math.max(4,L*.026),w=Math.min(lastTop.w*.8,B*.62),c=x-l*.3,wing=B*.51;bridge={x,y,l,w}
    painted(o.house||white,()=>{kit.box(c,y,0,l,1.15,w,{cut:.7});kit.box(c,y+2.1,0,l,.5,w,{cut:.7})});metal(()=>kit.box(c,y+1.15,0,l-.1,.95,w-.1,{cut:.7,lid:false}),glass)
    painted(o.house||white,()=>{for(const [u,v] of kit.rect(c,0,l,w,.7))kit.box(u,y+1.1,v,.16,1.1,.16);const n=Math.round(w/1.1);for(let i=1;i<n;i++)kit.box(c+l/2,y+1.1,mix(-w/2+.7,w/2-.7,i/n),.1,1.1,.1);for(const s of [1,-1])for(let i=1;i<4;i++)kit.box(c-l/2+l*i/4,y+1.1,s*w/2,.1,1.1,.1)
      kit.box(c,y+2.6,0,l+.8,.14,w+.8,{lidKind:DECK,lidColour:deckWood});kit.box(x,y-.06,0,2.8,.16,wing*2)
      for(const s of [1,-1]){kit.box(x+1.3,y+.1,s*(w/2+(wing-w/2)/2),.1,1.05,wing-w/2);kit.box(x-1.3,y+.1,s*(w/2+(wing-w/2)*.8),.1,1.05,(wing-w/2)*.4)
        const z=s*(wing-.8);kit.box(x,y+.1,z,2.2,1.05,1.6);kit.box(x,y+2.05,z,2.4,.16,1.8);for(const e of [1,-1])for(const f of [1,-1])kit.box(x+e*1,y+1.1,z+f*.7,.12,1,.12)}})
    metal(()=>{for(const s of [1,-1])kit.box(x,y+1.15,s*(wing-.8),2,.9,1.4,{lid:false})},glass)
    for(const s of [1,-1]){painted(s>0?'#1f6b41':'#a3221c',()=>kit.box(x-1.7,y+.35,s*(wing+.02),1,.45,.35));parts.ring(x-3.2,y+.65,s*(w/2+.15))}
    rail(kit.rect(c,0,l+.5,w+.5).concat([kit.rect(c,0,l+.5,w+.5)[0]]).map(([u,v])=>[u,y+2.74,v]))
    brass(()=>{for(const z of [-w*.2,0,w*.2]){kit.tube(x-.2,z,.12,.12,y+2.74,y+3.7,{n:8});kit.ball(x-.2,y+3.85,z,.2,.2,.14,8)}});parts.person(x+.4,y+2.74,w*.32,0,true);parts.person(x+.2,y+.1,-(w/2+1.2),1,true);parts.person(x-.2,y+.1,wing-3,2,true)
    if(year>1945){const h=y+2.74;parts.lattice([c-.5,h,0],[c-.8,h+5.5,0],.55,.09,5);metal(()=>{kit.box(c-.6,h+3.4,0,.35,.28,3.4);kit.box(c-.8,h+5.6,0,.3,.22,2.6)})}
  }
  start('funnel')
  // Funnels: place : height over the deck : length
  const spec=funnelsOf[o.livery]||funnelsOf.black,tall=Number(o.tall)||L*.075,thick=Number(o.thick)||L*.024,oval=Number(o.oval)
  let height=0
  funnels.forEach(([p,h=tall,l=thick],index)=>{
    const x=px(Number(p)),y=roof(x)-.3,lean=h*Number(o.rake),r=l/2,side=Number(o.aside||0),smart=year>1927,x3=k=>x-lean*k
    for(const z of side?[side,-side]:[0]){
      startFunnel(x-lean,y+h,z,r)
      const ring=(a,b,colour,grow=1)=>painted(colour,()=>kit.tube(x3(a),z,r*grow,r*oval*grow,y+h*a,y+h*b,{lean:-lean*(b-a),n:32,lid:false})),cut=spec.top?1-spec.top:1,tone=k=>k>cut?spec.cap||black:spec.colour
      ring(0,cut,spec.colour);if(cut<1)ring(cut,1,spec.cap||black,1.004);for(const [a,b,c] of spec.bands||[])ring(a,b,c,1.012)
      // Plates, overlapping hoops and the rim
      if(!smart)for(let k=1;k<6;k++){const a=k/6;ring(a-.0035,a+.0035,tone(a),1.016)}
      ring(.978,1.004,tone(.99),smart?1.015:1.035);painted('#0c0c0d',()=>{kit.tube(x3(.97),z,r*.95,r*oval*.95,y+h*.86,y+h*1.002,{n:24,lid:false});kit.tube(x3(.88),z,r*.94,r*oval*.94,y+h*.84,y+h*.86,{n:24})})
      // The casing below, with ventilators in its sides
      painted(o.house||white,()=>{const c=kit.ring(x,z,r+(smart?1.8:.9),r*oval+(smart?1.4:.8),20);kit.prism(c,c,y,y+Math.min(h*.25,smart?2.4:1.7),{lidKind:DECK,lidColour:tint('#a9a392')})})
      // Steam pipes, whistle with its platform, ladder
      const run=(k,off,q,w,colour)=>painted(colour,()=>kit.spar([x+off,y,z+q],[x3(k)+off,y+h*k,z+q],w,w,6))
      if(!smart||year<1945){run(1.03,r*1.06+.12,0,.1+l*.018,tone(.6));if(year>1860)run(1.01,-r*1.06-.12,.35,.08+l*.012,tone(.6))}
      if(year>1880&&index<2&&h>5){const k=.72,u=x3(k)+r*1.02;painted(tone(k),()=>kit.box(u+.45,y+h*k-.3,z,1,.08,1.8));brass(()=>{for(const q of [-.45,.05,.5]){kit.tube(u+.45,z+q,.12,.12,y+h*k-.2,y+h*k+.35,{n:7});kit.tube(u+.45,z+q,.2,.2,y+h*k+.35,y+h*k+1.25,{n:8,taper:.9})}});rail([[u,y+h*k-.2,z-.9],[u+.95,y+h*k-.2,z-.9],[u+.95,y+h*k-.2,z+.9],[u,y+h*k-.2,z+.9]],{high:.9,rows:2})}
      for(const q of [-.22,.22])kit.line([x-r*.75,y+1.5,z+q+r*oval*.7],[x3(.98)-r*.75,y+h*.98,z+q+r*oval*.7],[.2,.18,.16]);for(let k=4;k<h*2;k++){const e=k/(h*2);kit.line([x3(e)-r*.75,y+h*e,z+r*oval*.7-.22],[x3(e)-r*.75,y+h*e,z+r*oval*.7+.22],[.2,.18,.16])}
      if(spec.disc)painted(spec.disc,()=>{for(const s of [1,-1])kit.spar([x3(.6),y+h*.6,z+s*r*oval*.96],[x3(.6),y+h*.6,z+s*(r*oval+.12)],l*.2,l*.2,20)})
      if(o.cap==='fins')painted(black,()=>{for(const s of [1,-1])for(const e of [0,.35])kit.face([[x-lean-r*1.1,y+h*.93+e,s*r*.4],[x-lean+r*.7,y+h*.99+e,s*r*.4],[x-lean+r*.1,y+h*1.02+e,s*B*.42],[x-lean-r*1.3,y+h*.97+e,s*B*.42]])})
      if(o.cap==='lattice'){painted(white,()=>{for(let i=0;i<14;i++){const w=i/14*2*Math.PI,u=r*1.5*Math.cos(w),v=r*oval*1.5*Math.sin(w);kit.spar([x+u,y,z+v],[x+u-lean,y+h*.93,z+v],.16)}for(let j=1;j<7;j++)kit.bar(steps(24,t=>[x-lean*j/7+r*1.5*Math.cos(t*2*Math.PI),y+h*.93*j/7,z+r*oval*1.5*Math.sin(t*2*Math.PI)]),.13,5)});painted(red,()=>kit.tube(x-lean*.95,z,r*2.1,r*oval*2.1,y+h*.93,y+h*.99,{n:28}))}
    }
    height=Math.max(height,y+h)
    if(h>8&&year<1950){const [d,n]=smart?[.8,3]:[.84,6];parts.hoop(x3(d),y+h*d,0,r*1.02,r*oval*1.02,.07);for(const s of [1,-1])for(let i=0;i<n;i++){const e=n===6?[-1,-.62,-.22,.22,.62,1][i]:i-1,on=tops.findLast(t=>t.a<=x&&t.b>=x)||{a:-L/2,b:L/2,w:B},q=Math.max(on.a+.3,Math.min(on.b-1,x+e*(r+h*.3))),w=Math.min(B*.42,on.w/2);kit.line([x3(d)+e*r*.7,y+h*d,s*r*oval*Math.sqrt(1-(e*.7)**2)],[q,roof(q)+.1,s*w],rope)}}
  })
  const clear=(x,room=0)=>funnels.every(([p,,l=thick])=>Math.abs(px(Number(p))-x)>l*.5+1.4+room)&&(!bridge||x<bridge.x-bridge.l-room)
  start('deck')
  // Ventilators, skylights, houses for the lifts and tanks on the uppermost deck
  const hub=lastTop||{a:-L*.25,b:L*.25,w:B*.7,y:0},cowls=Number(o.cowls)
  for(let i=0;i<cowls;i++){const x=mix(hub.a+L*.02,hub.b-L*.06,(i+.5)/cowls);if(!clear(x,.4))continue;for(const s of [1,-1]){const r=Math.min(.85,.28+L*.0017)*(i%3===1?.72:1);parts.cowl(x,roof(x)-.05,s*hub.w*.3,r*.62,r*(i%2?2.6:3.6))}}
  if(year>1850&&L>60)for(let x=hub.a+3,k=0;x<hub.b-4;x+=5.5,k++)if(clear(x,1.6)){
    const y=roof(x);if(y!==hub.y&&lastTop)continue
    if(k%4===1&&year>1890&&L>150)parts.dome(x,y,1.9,1.5,.9);else if(k%4===3)painted(white,()=>{kit.box(x,y,0,3,1.7,2.2,{cut:.2,lidColour:tint('#d9d2bf')});painted(teak,()=>kit.box(x-1.52,y+.1,.4,.06,1.45,.7),WOOD)});else parts.skylight(x,y,3.4,1.9)
    if(year>1900)for(const s of [1,-1])parts.mushroom(x+1.9,y,s*hub.w*.17,.32,1.1)
  }
  start('boat')
  // Boats in their davits: number on each side : house they stand on, counted from 1
  const davits=o.davits||(year<1910?'radial':year<1927?'welin':'gravity'),people=[]
  for(const [n,on=tops.length,from=0,to=100] of spots(o.boats)){
    const t=tops[on-1]||{a:px(25),b:px(75),y:null,w:B*.9,breadth:wide},count=Number(n),a=from?px(from):t.a+L*.01,b=to<100?px(to):t.b-L*.035,l=Math.min(9.2,(b-a)/count*.82)
    for(let i=0;i<count;i++){const x=mix(a,b,(i+.5)/count);for(const s of [1,-1])parts.lifeboat(x,t.y??deck(x),s,Math.min(t.breadth(x),wide(x)),l,davits,{colour:o.boat||white});if(i<count-1&&L>120)people.push([x+(b-a)/count/2,t.y??deck(x),Math.min(t.breadth(x),wide(x))-1.2])}
  }
  start('mast')
  // Masts: place and rig (p pole, y yards with furled sails, q square sails, f fore-and-aft sail) : height over the water
  const heads=[],top=Number(o.mast)||L*.19+8,masts=spots(o.masts),spars=o.spars||(L>150&&free>9?buff:'#a97a43')
  masts.forEach(([word,h=top],i)=>{
    const [,p,rig]=/^([\d.]+)(\D*)$/.exec(word),x=px(Number(p)),y=roof(x)-.2,r=.12+L*.0014,lean=h*.045,on=(k,z=0)=>[x-lean*k,y+(h-y)*k,z],sails=rig&&rig!=='p';height=Math.max(height,h)
    painted(spars,()=>{
      if(sails){ // lower mast with its top, topmast, topgallant mast
        kit.spar(on(0),on(.62),r,r*.8,10);kit.spar(on(.56).map((v,j)=>j?v:v+r*1.5),on(.86).map((v,j)=>j?v:v+r*1.5),r*.6,r*.45,8);kit.spar(on(.82).map((v,j)=>j?v:v+r*2.2),on(1),r*.4,r*.18,6)
        const [u,v]=on(.6);kit.box(u+r,v,0,r*6,.14,r*8,{cut:r*1.4});const [e,f]=on(.84);kit.box(e+r,f,0,r*2.6,.08,r*4.4)
      }else{kit.spar(on(0),on(1),r,r*.4,12);for(const k of [.3,.55,.8])kit.spar(on(k),on(k+.006),r*(1.08-.6*k),undefined,10)}
    })
    if(!sails){
      if(o.derricks!=='0'&&L>50)for(const d of [1,-1])if(!covered(x+d*L*.04,y+.5)){
        const far=L*.05,q=x+d*far,z=B*.15;painted(spars,()=>{for(const s of [1,-1])kit.spar([x+d*.5,y+1.4,s*.7],[q,deck(q)+2.4,s*z],r*.55,r*.38,7)});for(const s of [1,-1]){kit.line([q-d*.4,deck(q)+2.5,s*z],on(.42),wire);kit.line([q-d*.4,deck(q)+2.4,s*z],[q-d*.6,deck(q),s*B*.36],rope)}
        painted('#8a7a5e',()=>kit.box(q-d*.6,deck(q),0,.25,2.2,z*2+.5))
      }
      if(i===masts.length-1&&year>1885&&h>12){const [u,v]=on(.4);painted(o.house||white,()=>{kit.tube(u+r+.45,0,.75,.6,v,v+1.25,{n:12,lid:false,taper:1.12});kit.tube(u+r+.45,0,.75,.6,v,v+.08,{n:12})});parts.person(u+r+.5,v+.1,0,0,true)}
      brass(()=>{const [u,v]=on(.68);kit.tube(u+r+.12,0,.2,.2,v,v+.5,{n:8});if(i===0){const [u2,v2]=on(.86);kit.tube(u2+r+.1,0,.18,.18,v2,v2+.45,{n:8})}})
      for(let k=1;k<h-y-2;k+=1.2)kit.line([x-lean*k/(h-y)-r*1.05,y+k,-.22],[x-lean*k/(h-y)-r*1.05,y+k,.22],[.25,.2,.14])
    }
    const yards=rig==='y'||rig==='q'?[[.46,.95],[.68,.75],[.87,.52]]:[]
    yards.forEach(([k,w],j)=>{
      const q=on(k),half=B*w,t=r*(.46-.07*j);painted(spars,()=>{for(const s of [1,-1])kit.spar([q[0]+.4,q[1],0],[q[0]+.4,q[1],s*half],t,t*.5,6)})
      for(const s of [1,-1]){kit.line([q[0]+.4,q[1],s*half*.97],on(Math.min(1,k+.12)),rope);const far=x-L*(.075+.012*j);kit.line([q[0]+.4,q[1],s*half*.98],[far,deck(far)+.7,s*wide(far)],rope)}
      if(rig==='y'){painted('#efe6cf',()=>kit.bar(steps(12,u=>[q[0]+.45,q[1]+t+.12-.07*Math.abs(Math.sin(u*Math.PI*6)),(u*2-1)*half*.92]),u=>t*(1.05+.25*Math.sin(u*Math.PI)+.14*Math.abs(Math.sin(u*Math.PI*6))),7))}
    })
    if(sails){
      const reach=Math.min(L*.1,masts[i-1]?(x-px(parseFloat(masts[i-1][0])))*.72:L*.08),boom=roof(x-reach)+3.1
      painted(spars,()=>{kit.spar([x-.4,boom,0],[x-reach,boom+.5,0],r*.45,r*.3,7);kit.spar(on(.6),[x-reach*.76,y+(h-y)*.72,0],r*.38,r*.25,6)});kit.line([x-reach*.76,y+(h-y)*.72,0],on(.86),rope);for(const s of [1,-1])kit.line([x-reach*.95,boom+.4,0],[x-reach*.9,deck(x-reach)+.3,s*B*.25],rope)
      if(rig==='y')painted('#efe6cf',()=>kit.bar(steps(9,u=>[x-.5-u*reach*.72,mix(y+(h-y)*.6,y+(h-y)*.71,u)-.25,0]),u=>r*(.8+.3*Math.sin(u*20)**2),6))
      painted('#efe6cf',()=>{
        if(rig==='q')for(const [a,b,w0,w1] of [[.14,.45,.9,.93],[.47,.67,.92,.74],[.69,.86,.73,.5]])kit.sheet(14,9,(u,v)=>{const k=mix(a,b,v),e=u*2-1,w=mix(w0,w1,v)*B*e,q=on(k);return [q[0]+.6+h*.06*Math.sin(Math.PI*(.12+v*.86))*(1-e*e*.62),q[1]+(1-v)**3*h*.025*(1-e*e),w]},(u,v)=>SAIL(u,1-v))
        if(rig!=='y')kit.sheet(10,8,(u,v)=>{const a=[x-.3-(reach-.4)*u,boom+.3+.5*u],b=[x-lean*.6-reach*.72*u,mix(y+(h-y)*.59,y+(h-y)*.7,u)];return [mix(a[0],b[0],v),mix(a[1],b[1],v),Math.sin(u*Math.PI)*Math.sin((.08+v*.86)*Math.PI)*B*.13]},(u,v)=>SAIL(u,1-v))
      },CLOTH)
    }
    if(o.tripod)painted(spars,()=>{for(const s of [1,-1])kit.spar([x-h*.14,deck(x-h*.14),s*wide(x-h*.14)*.72],on(.58),r*.8,r*.62,9)})
    for(const s of [1,-1]){
      const n=sails?5:4,feet=steps(n-1,u=>{const q=x+L*.004-u*Math.max(2.2,L*.021);return [q,deck(q)+.15,s*(wide(q)-.05)]}).filter(([q,v])=>!covered(q,v)||sails),head=on(sails?.6:.8,s*.12)
      if(feet.length>2)parts.shrouds(feet,head,sails||h<30?.6:1.1);else for(const u of [0,1.2,2.4])kit.line([x-u-.5,y+.2,s*Math.min(4.5,B*.2)],head,rope)
      if(sails){for(const d of [-.5,0,.5])kit.line([on(.6)[0]+d,on(.6)[1]+.1,s*r*3.8],on(.84,s*.05),rope);const q=x-L*.03;kit.line([q,deck(q)+.4,s*wide(q)],on(.86),rope);kit.line([q-.8,deck(q)+.4,s*wide(q)],on(.98),rope)}
    }
    heads.push([on(.97),on(.6),sails])
  })
  // Stays between the masts; aerials only once ships carried wireless
  const line=heads.toSorted((a,b)=>a[0][0]-b[0][0]),tip=[x1(1),deck(L*.499)+.3,0]
  line.slice(1).forEach(([q,m,sails],i)=>{const [p,n]=line[i];if(year>1901&&!sails){const w=L>150?1.6:.8;painted(spars,()=>{for(const [a,d] of [[p,2.2],[q,-2.2]])kit.spar([a[0]+d,a[1]-.3,-w],[a[0]+d,a[1]-.3,w],.07,.07,4)});for(const z of [-1,-.33,.33,1])kit.line([p[0]+2.2,p[1]-.3,z*w],[q[0]-2.2,q[1]-.3,z*w],wire)}else{kit.line(p,[mix(q[0],m[0],.6),mix(q[1],m[1],.6),0],rope);kit.line(n,[q[0]-.3,roof(q[0])+2,0],rope)}})
  start('bowsprit')
  if(clipper||o.sprit){
    const out=[tip[0]+L*.055,tip[1]+L*.018,0],r=.16+L*.0012;painted(spars,()=>kit.spar([tip[0]-L*.02,tip[1]-L*.004,0],out,r,r*.55,9));for(const e of [.5,.98])kit.line(out.map((v,j)=>mix(tip[j],v,e)),[x1(.35),stem*.35,0],rope)
    // Knee with gilded scrolls and the figure under the bowsprit
    if(clipper)painted(gilt,()=>{const y=tip[1]-1.1;kit.ball(tip[0]+.2,y-.2,0,.34,.8,.3,8);kit.ball(tip[0]+.42,y+.75,0,.24,.28,.22,8);for(const s of [1,-1]){for(const d of [0,.55])kit.bar(steps(9,u=>{const q=place(1-u*.055,stem-1.5-d-u*.2,s,.06);q[1]+=.12*Math.sin(u*14);return q}),u=>.1*(1-u*.6),5);kit.bar([[tip[0]-.2,y-.4,s*.2],[tip[0]-.9,y-1.1,s*.32]],.12,5)}})
    if(line.length)for(const e of [1,.72])kit.line([line.at(-1)[0][0]+.2,line.at(-1)[0][1]*e,0],[mix(tip[0],out[0],e),mix(tip[1],out[1],e),0],rope)
    if(navy)painted('#efe6cf',()=>kit.bar(steps(10,u=>[mix(tip[0],out[0],.15+u*.75),mix(tip[1],out[1],.15+u*.75)+.35,0]),u=>.2+.1*Math.sin(u*22)**2,6))
    else if(line.at(-1)?.[2]){const m=line.at(-1)[1],a=[m[0]+.6,m[1]*.97,0],b=[mix(tip[0],out[0],.9),mix(tip[1],out[1],.9)+.3,0],c=[mix(m[0],tip[0],.3),tip[1]+2,B*.16];painted('#efe6cf',()=>kit.sheet(8,10,(u,v)=>{const p=a.map((q,j)=>mix(q,b[j],v)),e=a.map((q,j)=>mix(q,c[j],v)),k=p.map((q,j)=>mix(q,e[j],u));k[2]+=Math.sin(u*Math.PI)*v*B*.08;return k},SAIL),CLOTH);kit.line(a,b,rope)}
  }else if(line.length)kit.line(line.at(-1)[0],tip,rope)
  if(line.length)kit.line(line[0][0],[-L/2+.6,deck(-L*.498)+.5,0],rope)
  start('paddle')
  // Paddle wheels: place : radius
  for(const [p,r=L*.068] of spots(o.wheels))for(const s of [1,-1]){
    const x=px(Number(p)),z0=wide(x)-.1,w=B*.27,arc=steps(28,t=>[x+r*1.12*Math.cos(t*Math.PI),r*.42+r*.84*Math.sin(t*Math.PI)]),face=z0+w,bare=o.box==='none'
    if(!bare)painted(o.box||black,()=>{for(let i=0;i<28;i++)kit.face([[...arc[i],s*z0],[...arc[i+1],s*z0],[...arc[i+1],s*face],[...arc[i],s*face]],null,[Math.cos((i+.5)/28*Math.PI),Math.sin((i+.5)/28*Math.PI),0]);kit.face(arc.map(([u,v])=>[u,v,s*face]),null,[0,0,s])})
    if(!bare)painted(gilt,()=>{
      for(const k of [1,.93,.36])kit.bar(arc.map(([u,v])=>[x+(u-x)*k,r*.42+(v-r*.42)*k,s*(face+.03)]),k===1?.13:.06,5)
      for(let i=1;i<18;i++){const a=i/18*Math.PI;kit.spar([x+r*.42*Math.cos(a),r*.44+r*.31*Math.sin(a),s*(face+.04)],[x+r*1.03*Math.cos(a),r*.44+r*.77*Math.sin(a),s*(face+.04)],.05,.13,4)}
      kit.ball(x,r*.55,s*(face+.03),r*.2,r*.2,.12,10);for(let i=0;i<9;i++){const a=i/8*Math.PI;kit.spar([x,r*.5,s*(face+.06)],[x+r*.34*Math.cos(a),r*.44+r*.27*Math.sin(a),s*(face+.06)],.05,.03,4)}
    })
    // The guard round the box, the wheel with its floats below
    painted('#8a6a44',()=>{kit.box(x,r*.36,s*(z0+w*.5),r*3,.25,w*1.05);for(const e of [1,-1])kit.spar([x+e*r*1.45,r*.36,s*(z0+w*.9)],[x+e*r*1.45,.4,s*z0],.1,.1,5)},WOOD)
    const round=bare?2:1
    painted(o.foot,()=>{for(const k of [.12,.92])for(const g of [.98,.72])kit.bar(steps(bare?40:20,t=>[x+r*g*Math.cos((t*round-1)*Math.PI),r*.42+r*g*.92*Math.sin((t*round-1)*Math.PI),s*(z0+w*k)]),.09,5);for(let i=1;i<12*round;i++){const a=(i/12-1)*Math.PI;for(const k of [.12,.92])kit.spar([x,r*.42,s*(z0+w*k)],[x+r*Math.cos(a),r*.42+r*.92*Math.sin(a),s*(z0+w*k)],.06,.06,4)}})
    painted('#8a6a44',()=>{for(let i=1;i<12*round;i++){const a=(i/12-1)*Math.PI,c=[x+r*.88*Math.cos(a),r*.42+r*.81*Math.sin(a)],d=[Math.cos(a)*r*.12,Math.sin(a)*r*.12];kit.face([[c[0]-d[0],c[1]-d[1],s*(z0+w*.08)],[c[0]+d[0],c[1]+d[1],s*(z0+w*.08)],[c[0]+d[0],c[1]+d[1],s*(z0+w*.95)],[c[0]-d[0],c[1]-d[1],s*(z0+w*.95)]])}},WOOD)
    if(!bare)rail(arc.slice(6,-6).map(([u,v])=>[u,v,s*(face-.1)]),{high:.9,rows:2})
  }
  start('deck')
  if(o.wheels&&o.bridge==='none'){const x=px(parseFloat(o.wheels)),y=Number(spots(o.wheels)[0][1]||L*.068)*1.28;painted(white,()=>kit.box(x,y,0,1.7,.12,wide(x)*2+B*.1));for(const e of [-.8,.8])rail([[x+e,y+.12,-wide(x)-B*.04],[x+e,y+.12,wide(x)+B*.04]],{high:.95});parts.person(x,y+.12,B*.12,0,true)}
  // Hatches with their winches, or companions and a wheel on the small old ships
  const bare=(x,room)=>!tops.some(t=>x>t.a-room&&x<t.b+room)&&masts.every(([p])=>Math.abs(px(parseFloat(p))-x)>room*.6)&&(!o.wheels||L<90||Math.abs(x-px(parseFloat(o.wheels)))>room*2)&&funnels.every(([p])=>Math.abs(px(Number(p))-x)>L*.03)
  for(let q=93,k=0;q>6;q-=L<40&&year>1885?17:year<1885&&L<130?6.5:5.2){const x=px(q),l=L*.026,y=deck(x);if(q>89||q<11||!bare(x,l*.9))continue
    if(year<1885&&k++%2)parts.skylight(x,y,Math.min(3.2,l),B*.16,1*size+.2,teak)
    else{parts.hatch(x,y,Math.min(6,Math.max(2,l)),B*.24);if(year>1870&&L>90&&!navy)for(const s of [1,-1])parts.winch(x-l*.95,y,s*B*.2,size)}
  }
  if(year<1870||tail<6&&L<100&&L>40){const x=px(7),y=roof(x);painted(teak,()=>{for(const g of [0,.7]){kit.bar(steps(16,t=>[x+g,y+1.05+.72*Math.cos(t*2*Math.PI),.72*Math.sin(t*2*Math.PI)]),.05,5);for(let i=0;i<4;i++){const a=i*Math.PI/4;kit.spar([x+g,y+1.05+.95*Math.cos(a),.95*Math.sin(a)],[x+g,y+1.05-.95*Math.cos(a),-.95*Math.sin(a)],.035,.035,4)}}kit.box(x+.35,y,0,1,.75,.5)},WOOD);parts.person(x+1.2,y,.3,0,true);brass(()=>{kit.tube(x+2.4,0,.22,.22,y,y+1.05,{n:8});kit.ball(x+2.4,y+1.15,0,.22,.2,.22,8)})}
  start('deck')
  // Forecastle: windlass, chains, capstans, bollards, breakwater, anchors, crane and staff
  const gear=size*(L>200?1.25:1),front=x=>deck(px(x))
  for(const s of [1,-1]){
    const zed=q=>s*Math.min(B*.1,wide(px(q))*.45);parts.capstan(px(94.4),front(94.4),zed(94.4),.62*gear);parts.capstan(px(92),front(92),zed(92)*1.25,.62*gear)
    const hawse=place(.968,rim(.968)*.8,s,.04);metal(()=>{for(let k=0;k<14;k++){const u=k/14,x=mix(px(94.4)+.5,px(97),u);kit.ball(x,front(94.4)+.14,mix(zed(94.4),zed(97)*.7,u),.2*gear,.1*gear,.12*gear,5)}kit.tube(px(97.1),zed(97)*.7,.34*gear,.34*gear,front(97.1),front(97.1)+.25,{n:8})})
    parts.anchor(year<1882?place(.955,rim(.955)-1.2,s,.05):hawse,s,(.2+L*.0009)*(year<1882?.8:1),year<1882)
    for(const q of [96.4,90.2,87.8,12,7,3.6]){const x=px(q);if(covered(x,deck(x)))continue;parts.bollards(x,deck(x),s*(wide(x)-.9*gear),.24*gear)}
    if(!covered(px(5),deck(px(5)))&&L>60)parts.capstan(px(5),deck(px(5)),s*Math.min(B*.16,wide(px(5))*.5),.55*gear)
    if(L>90)for(const q of [90.6,85.5,12])if(!covered(px(q),deck(px(q))))parts.cowl(px(q),front(q),s*Math.min(B*.2,wide(px(q))*.55),.34*gear,1.5*gear)
  }
  if(L>140){const x=px(90),w=wide(x)*.9;painted(o.house||white,()=>{for(const s of [1,-1])kit.face([[x+3.2,deck(x),0],[x-1,deck(x),s*w],[x-1.2,deck(x)+1.05,s*w],[x+3.3,deck(x)+1.15,0]],null,[1,0,0])});painted(spars,()=>{kit.spar([px(96.8),front(96.8),0],[px(96.8),front(96.8)+2.6,0],.16,.12,7);kit.spar([px(96.8),front(96.8)+.5,0],[px(98.7),front(98.7)+2.2,0],.12,.08,6)});kit.line([px(96.8),front(96.8)+2.6,0],[px(98.7),front(98.7)+2.2,0],wire)}
  painted(spars,()=>kit.spar([px(99.4),front(99.4),0],[px(99.4)+.3,front(99.4)+3+L*.008,0],.07,.04,6));brass(()=>{kit.tube(px(95.6),0,.26,.18,front(95.6)+.9,front(95.6)+1.3,{n:8,taper:.6})});metal(()=>{for(const z of [-.32,.32])kit.box(px(95.6),front(95.6),z,.1,1.45,.08);kit.box(px(95.6),front(95.6)+1.4,0,.1,.08,.72)})
  start('bridge')
  // The docking bridge over the poop of the great liners
  if(L>150&&year>1888&&year<1938&&!navy&&!covered(px(6.5),deck(px(6.5)))){const x=px(6.5),y=deck(x),w=wide(x)*.96;painted(white,()=>{kit.box(x,y+2.3,0,1.8,.12,w*2);for(const s of [1,-1])for(const k of [.2,.6,.95])for(const e of [.7,-.7])kit.spar([x+e,y,s*w*k],[x+e,y+2.3,s*w*k],.07,.07,5)});for(const e of [.85,-.85])rail([[x+e,y+2.42,-w],[x+e,y+2.42,w]]);brass(()=>{for(const z of [-1.2,1.2]){kit.tube(x+.3,z,.11,.11,y+2.4,y+3.4,{n:7});kit.ball(x+.3,y+3.5,z,.18,.18,.12,7)}})}
  start('crane')
  // Cargo cranes in pairs, the great girders for boats of the Britannic
  for(const [p] of spots(o.cranes)){const x=px(Number(p));for(const s of [1,-1])parts.crane(x,roof(x),s*Math.min(B*.3,wide(x)*.62),8.5,x>0?1:-1)}
  for(const [p,on] of spots(o.gantries)){const x=px(Number(p)),t=tops[on-1];for(const s of [1,-1])parts.gantry(x,t.y,s,t.breadth(x))}
  start('rudder')
  // Head of the rudder below the counter, and the gangway doors in the side
  if(!cruiser)metal(()=>kit.box(x0(0)-L*.006,-.8,0,L*.014,1.6,.3),tint(o.foot))
  start('pool')
  // Pools of later ships
  for(const [p,l=9] of spots(o.pools)){const x=px(Number(p)),y=roof(x);painted(white,()=>{const w=B*.3;for(const s of [1,-1]){kit.box(x+s*(l/2+.4),y,0,.8,.5,w);kit.box(x,y,s*(w/2-.4),l,.5,.8)}});metal(()=>kit.box(x,y+.05,0,l,.32,B*.3-1.4),tint('#3f9fb8'));metal(()=>{for(const s of [.3,-.3])kit.bar([[x-l/2+.5,y+.2,s],[x-l/2-.1,y+1.1,s],[x-l/2-.5,y+.5,s]],.04,4)},tint('#c4cacf'));for(const s of [1,-1])for(let k=-2;k<3;k++)parts.deckChair(x+k*1.3,y,s*(B*.15+1.3),s)}
  start('deck')
  // People and deck chairs
  if(L>40){
    people.forEach(([x,y,z],i)=>{for(const s of [1,-1])if((i+(s>0))%2)parts.person(x+random()-.5,y,s*(z-random()),i+(s>0?3:0),navy)})
    const t=lastTop;for(let i=0;i<Math.min(26,L*.11);i++){const x=mix(t?t.a+2:-L*.35,t?t.b-L*.05:L*.35,random()),s=i%2?1:-1,z=t?t.breadth(x)-1-random()*1.5:wide(x)*.75;if(clear(x)&&z>1)parts.person(x,roof(x),s*z,i,navy)}
    for(let i=0;i<6;i++){const x=px(i<3?86+i*3.3:9+i*2.2);if(!covered(x,deck(x)))parts.person(x,deck(x),(i%2?1:-1)*Math.min(B*.25,wide(x)*.6),i,true)}
    if(year>1890&&t&&L>120&&!navy)for(let x=t.a+6;x<t.b-L*.06;x+=1.15)if(clear(x,1)&&Math.floor(x/9)%2)for(const s of [1,-1])parts.deckChair(x,roof(x),s*(hub.w*.36),s)
  }
  start('flag')
  // Ensign on its staff
  const flag=o.flag||'britain'
  if(flag!=='none'){const x=-L/2+.5,y=deck(-L*.498),h=2.6+L*.024,w=2+L*.017;painted(white,()=>{kit.spar([x,y,0],[x-h*.2,y+h,0],.05+L*.0002,.04,6);kit.ball(x-h*.2,y+h,0,.12,.1,.12,6)});painted([1,1,1],()=>kit.sheet(14,6,(u,v)=>[x-h*.2-.08-u*w,y+h*.97-v*w*.6-u*u*w*.14,Math.sin(u*6.5)*w*.07*u],ENSIGN),CLOTH)}
  start('hull')
  // Letters of the name on both bows and across the stern
  const side=sideSheet(),name=(o.name||'').replace(/_/g,' ').toUpperCase(),g=side.getContext('2d')
  const lettered=paintSide(g,{o,L,edge,rim,skirt,foot,high,low,holes,doors,name,ends,year,cruiser})
  if(name){
    const strip=(row,wideAt,h,at)=>kit.using({kind:SIDE,colour:tint(o.hull)},()=>kit.sheet(12,1,at,(u,v)=>[(row?.5:0)+.002+u*wideAt,(row?.0:.0)+.012+v*.226]))
    const h=Math.min(1.5,.55+L*.0036),l=h*lettered[0],y=s=>(o.ends?edge(s)-.5:rim(s)-(o.white||line.length?h*.9:h*.8))-h*(o.ends?.7:.35)
    for(const s of [1,-1])strip(0,lettered[0]*240/4096,h,(u,v)=>{const q=(year<1882?.935:.955)-(s>0?1-u:u)*l/L,c=y(q),e=c+(v-.5)*h,x=place(q,c,s)[0];return place(q+(x-place(q,e,s)[0])/L,e,s,.07)})
    const y2=tail-h*1.5,l2=Math.min(B*.55,h*.9*lettered[1]);strip(1,lettered[1]*240/4096,h,(u,v)=>{const w=(u-.5)*l2,q=y2+(v*2-1)*h*.45*(o.port?1.7:1);let s=0;for(let k=0;k<24&&Math.abs(place(s,q,1)[2])<Math.abs(w);k++)s+=.0012;const p=place(s,q,1);return [p[0]-.09,q,-w]})
  }
  const arms=navy&&arm({kit,parts,L,B,px,at,deck,rim,edge,wide,roof,place,rail,o})
  extra?.({kit,parts,L,B,px,deck,roof,wide,tops,place,rail,painted})
  const made=kit.made();if(arms)arms.recoil(made.mesh,T)
  return {...made,guns:arms&&arms.guns,side,cloth:clothSheet(flag),length:L,beam:B,wide:o.wheels?B*1.6:0,height}
}

/** The side of the hull: colours by height, plates with their butts and rivets, rims of the portholes, draught marks and streaks. Below it the name. */
function paintSide(c,{o,L,edge,rim,skirt,foot,high,low,holes,doors,name,ends,year,cruiser}){
  const W=4096,H=1024*HULL,X=s=>(.002+.996*s)*W,Y=y=>H*(1-(y-low)/(high-low)),m=W*.996/L,n=H/(high-low),bow=s=>Array.from({length:s?33:65},(_,i)=>i/(s?32:64))
  const under=(line,colour)=>{c.beginPath();c.moveTo(0,H);for(const s of bow())c.lineTo(X(s),Y(line(s)));c.lineTo(W,Y(line(1)));c.lineTo(W,H);c.closePath();c.fillStyle=colour;c.fill()}
  const stroke=(line,w,colour,dash=[])=>{c.beginPath();bow().forEach((s,i)=>c[i?'lineTo':'moveTo'](X(s),Y(line(s))));c.lineWidth=w;c.strokeStyle=colour;c.setLineDash(dash);c.stroke();c.setLineDash([])}
  c.fillStyle=o.ends&&!o.white?o.ends:o.white?white:o.hull;c.fillRect(0,0,W,H)
  under(o.white?skirt:s=>rim(s)+1,o.hull)
  if(o.ends){c.save();for(const [a,b] of ends){c.beginPath();c.moveTo(X(a),0);c.lineTo(X(b),0);for(const s of [1,.75,.5,.25,0])c.lineTo(X(a+(b-a)*s),Y(edge(a+(b-a)*s)));c.closePath();c.fillStyle=o.ends;c.fill()}c.restore()}
  const ribbon=o.ribbon?.split(':');if(ribbon)stroke(s=>edge(s)*ribbon[1],.7*n,ribbon[0])
  for(const [low2,high2,colour] of (o.band||'').split(',').filter(Boolean).map(q=>q.split(':'))){const mid=(+low2+ +high2)/2;stroke(s=>mid+edge(s)-edge(.5),(high2-low2)*n,colour)}
  if(o.line)stroke(s=>skirt(s)-.22,.4*n,o.line)
  // Strakes of plates, one lapping over the next
  const dark=/^#(1|2)/.test(o.hull),seam=dark?'#00000088':'#0000003a',shine=dark?'#ffffff16':'#ffffff66',lap=1.65,iron=year<1938
  for(let k=0,y=.55;y<1;k++,y+=lap/edge(.5)){const f=s=>edge(s)*(1-(k+1)*lap/edge(.5));if(f(.5)<foot)break;stroke(f,1.6,seam);stroke(s=>f(s)+1.6/n,1,shine);if(iron&&year>1840)stroke(s=>f(s)+.17,1.1,dark?'#ffffff1d':'#00000022',[1.4,3.2])
    for(let q=(k*37%50)/50*6+4;q<L-4;q+=6.4){const s=q/L,a=Y(f(s)+lap),b=Y(f(s));c.fillStyle=seam;c.fillRect(X(s),a,1.3,b-a);c.fillStyle=shine;c.fillRect(X(s)+1.3,a,1,b-a)}}
  // Armour: thick plates with the heads of their bolts, from-to : height above the water
  for(const [span,top] of spots(o.armour)){const [a,b]=span.split('-').map(q=>q/100);for(let y=foot,k=0;y<top-.2;y+=1.05,k++)for(let x=a*L+(k%2)*2.2;x<b*L-1;x+=4.4){const s=x/L,w=Math.min(4.4,b*L-x)*m,h=1.05*n;c.strokeStyle=seam;c.lineWidth=2;c.strokeRect(X(s),Y(y+1.05),w,h);c.fillStyle=shine;c.fillRect(X(s)+1,Y(y+1.05)+1.5,w-2,1.2);c.fillStyle=dark?'#ffffff2e':'#00000038';for(let i=0;i<4;i++)for(const q of [.24,.76])c.fillRect(X(s)+w*(i+.5)/4-1.2,Y(y+1.05*q)-1.2,2.6,2.6)}}
  under(()=>foot,o.foot);if(o.belt)stroke(()=>foot+Math.max(.18,foot*.25),Math.max(.35,foot*.5)*n,o.belt)
  // Rims and runs of water below the portholes
  for(const [s,y,r] of holes){c.fillStyle=dark?'#6d655688':'#8c867a';c.beginPath();c.ellipse(X(s),Y(y),r*m,r*n,0,0,7);c.fill();c.fillStyle='#0c1114';c.beginPath();c.ellipse(X(s),Y(y),(r-.02)*m,(r-.02)*n,0,0,7);c.fill()}
  let seed=5;const random=()=>(seed=seed*16807%2147483647)/2147483647
  for(let i=0;i<70;i++){const s=.03+random()*.94,y=foot+random()*(edge(s)-foot)*.9,l=(.6+random()*2.2)*n;c.fillStyle=random()<.3?'#7a452a22':dark?'#ffffff0b':'#4a3a2a14';c.fillRect(X(s),Y(y),1.5+random()*2.5,l)}
  // Doors for passengers and coal
  for(const [s,y,width,height] of doors){const w=width*m,h=height*n;c.strokeStyle=seam;c.lineWidth=1.6;c.strokeRect(X(s)-w/2,Y(y)-h,w,h);c.strokeStyle=shine;c.lineWidth=1;c.strokeRect(X(s)-w/2+2,Y(y)-h+2,w-4,h-4)}
  // Draught marks at bow and stern, streaks under the hawse
  c.fillStyle=dark?'#efe9dacc':'#2a2a2acc';for(const s of [.985,cruiser?.03:.05])for(let k=0;k<7;k++)c.fillRect(X(s),Y(foot*.4+k*.42),.3*m,.16*n)
  c.fillStyle='#7a452a30';c.fillRect(X(.967),Y(edge(.967)*.72),.5*m,edge(.967)*.42*n)
  if(!name)return
  // The names: letters 240 high at the most
  c.fillStyle=o.hull;c.fillRect(0,H,W,1024-H);const light=dark||/^#[3-7]/.test(o.hull),out=[]
  c.textBaseline='middle';c.textAlign='left'
  for(const [i,words] of [[0,[name]],[1,[name,(o.port||'').replace(/_/g,' ').toUpperCase()].filter(Boolean)]]){
    let size=(1024-H)*(words.length>1?.42:.66);const face=()=>`600 ${size}px Georgia,"Times New Roman",serif`;do c.font=face();while(Math.max(...words.map(w=>c.measureText(w).width))>1980&&(size-=6)>40)
    const w=Math.max(...words.map(q=>c.measureText(q).width))+30;words.forEach((q,k)=>{c.fillStyle=light?'#ead9a6':'#2c2a26';c.fillText(q,i*W/2+15+(w-30-c.measureText(q).width)/2,H+(1024-H)*(words.length>1?.28+k*.46:.52))});out.push(w/240)
  }
  return out
}
