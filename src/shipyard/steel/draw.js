import {part,line,area,many,box,ring,words,clip,sheet,span,arc,areas,square,n,INK,FINE} from '../../resolution/pen.js'
import {HULL,SIDE,PALE,DIM,RED,BOOT,TEAK,GLASS,portLight,GUN,BLUE,OIL,HEAT,ROOM,PAPER,SHELL,RADIO,mirror,bar,man,scale,boat,lamp,railing,breadth,drum,fills,label,shade,ruler} from './parts.js'
import {gunAbove,gunFront,gunSide,inside,layersOf,muzzle,planeAbove,planeSide,screw,shellAt} from './fit.js'
import {hullOf,lineAt} from './hull.js'

/**
 * The sheets of a steel ship: side, long, cross, decks, above, armour and enlarged, ten units to the metre, bow on the right.
 * What stands above the deck comes from the class of the 3D model, so that both show the same ship. Everything else is in ship:
 * model, gunTypes, turrets: class, measures and outlines of the guns. name, water, stem, stern, full or cuts: see hull.js.
 * ids: which gun is which part, {type: part}. zones: [part, from, to, foot, top, only half breadths above] for houses, first match counts, else house.
 * asPlanned: every room stands only where it is given, otherwise rooms off the middle lie on both sides.
 * holds: rooms [part, from, to, floor, ceiling, fill, from abreast, to abreast, name]. platforms: [part, [[x, z], ...], width of the line].
 * walls: the skins in the side, {at, lean, list: [[x, y], ...], to}, from inside, wallFill: what lies outside each of them.
 * levels: [{name, id, z, hull: true or edge: [[x, half breadth], ...] or also outline: a form that is not the same on both sides, rooms, bare: no guns}, ...] per row of the sheet with the decks.
 * plates: armour [part, from, to, foot, top, mm, inset at the foot, inset at the top], deckPlates [part, from, to, height, mm, slope: [width, foot, inset at the foot], 'low' if it lies under another one, half breadth by place if it does not reach the side].
 * sideRooms: more rooms like holds, off the middle and so only in the cross-section.
 * wider(x, z): how much further the hull reaches at port than at starboard, for a hull that is not the same on both sides.
 * beside(x): what lies outside the shell on one side only, in the cross-section.
 * For liners: topHolds: rooms in the houses, like holds. furnish, across: what stands in a room by its fill, from the side and in the cross-section. funnelMarks: rings on the funnels
 * [from, to, colour] by share of the height. over(kit): drawn on top from above, onSide(kit): on the hull from the side. davits: extra draws the boats of the side view. details(kit): the last sheet for a ship without guns, who then has a sheet on armour only with thick.
 * profile(kit): all above the deck in the side view, traced on a yard plan with the pen of profile.js. Without it the forms of the 3D model are drawn.
 * tall: height of the sheet with the cross-section, if the masts are much higher than what stands there. ownStaffs: the profile draws the flagstaffs.
 * bulkheads: places of the watertight walls. uptakes: outlines. pits: turrets with their floors. colours: paint of hull and houses.
 */
const thin={w:.4},both=f=>[1,-1].map(f)
export function steelDraw(ship){
  const c=ship.model,h=hullOf(ship),{L,X,water:T,deck,deckHalf,waterHalf,half,keel,camber,deckLine}=h,{gunTypes,turrets={},ids,holds=[],platforms=[],plates=[],deckPlates=[],bulkheads=[],pits=[],zones=[],screws=[],rudders=[],levels=[]}=ship
  const wider=ship.wider||(()=>0),walls=(ship.walls||[]).map(w=>({...w,list:[...w.list].sort((a,b)=>a[0]-b[0])})),B=ship.base??T,Z=y=>y+B,paint={hull:HULL,house:SIDE,deck:TEAK,...ship.colours},R=[-90,L*10+180]
  const idAt=(x,z,w=0)=>zones.find(q=>x>=q[1]&&x<=q[2]&&z>=q[3]&&z<=q[4]&&w>=(q[5]||0))?.[0]||'house'
  const along=(f,from,to,step=2)=>[...span(from,to-.01,step),to].map(x=>[x,f(x)])

  /* ---- the class of the model, turned into places on the drawing ---- */
  const forms=(c.forms||[]).map(([y,high,edge,how,own])=>{const e=edge.map(([f,w])=>[X(f),w]).sort((a,b)=>a[0]-b[0]),wide=Math.max(...e.map(p=>p[1])),z=Z(y),mid=(e[0][0]+e.at(-1)[0])/2;return {id:own||idAt(mid,z+high/2,wide),z,z2:z+high,edge:e,how,wide}})
  const guns=c.guns.map(([f,z,y,dir,type])=>{const x=X(f),raise=deck(x)-B-c.deck.reduce((h,[from,v])=>f>=from?v:h,c.deck[0][1]);return {x,y:z,z:Z(y)+raise,dir,type,d:gunTypes[type],own:turrets[type],id:ids[type]||'light',s:Math.abs(dir)<90||Math.abs(dir)===90&&x>L*.47?1:-1}})
  const main=guns.filter(g=>g.id==='turret').sort((a,b)=>b.x-a.x),funnels=(c.funnels||[]).map(([f,l,w,high,,rake=0])=>({x:X(f),l,w,top:Z(high),rake}))
  const finders=(c.finders||[]).map(([f,y,high,arm,z=0,r=1.45])=>[X(f),Z(y),Z(y+high),arm,r,z]),lamps=(c.lamps||[]).map(([f,z,y])=>[X(f),z,Z(y)])
  const drums=(c.drums||[]).map(([f,z,y0,y1,a,b,how])=>({id:how==='open'?'tubs':how==='dark'?'funnel':idAt(X(f),(Z(y0)+Z(y1))/2,b),x:X(f),y:z,z:Z(y0),z2:Z(y1),a,b,how}))
  const struts=(c.struts||[]).map(([a,b,r,q=r])=>[[X(a[0]),a[1],Z(a[2])],[X(b[0]),b[1],Z(b[2])],r,q]),strutId=([a,b])=>ship.strutId?.((a[0]+b[0])/2,(a[2]+b[2])/2,Math.abs(a[1]+b[1])/2)||'masts'
  const craft=(c.craft||[]).map(([f,z,y,l])=>[X(f),z,Z(y),l]),planes=[...c.plane?[[c.plane[0],c.plane[1],0,c.plane[2],c.plane[3]]]:[],...c.aircraft||[]].map(([k,f,z,y,turn=0])=>[k,X(f),z,Z(y),turn])
  const balls=(c.balls||[]).map(([f,z,y,r])=>[X(f),z,Z(y),r]),masts=(c.masts||[]).filter(m=>m[2]!=='n').map(([f,high,type,plat])=>({x:X(f),top:Z(high),plat:plat&&Z(plat),z:deck(X(f))}))
  const seen=y=>y>=-.01 // the side view shows starboard, the other side is hidden behind it

  /* ---- side view ---- */
  function wall({id,z,z2,edge,how,wide}){
    const x=edge[0][0],x2=edge.at(-1)[0],high=z2-z,long=x2-x>40
    if(how==='slab')return part(id,box(x,z,x2,z2,DIM,{w:.35}))
    if(how==='open')return part(id,box(x,z,x2,z2,PALE,{w:.4}),many(span(x+1,x2-.6,1.4).map(q=>[[q,z],[q,z2]]),{w:.18,c:DIM}))
    if(how==='glass')return part(id,box(x,z,x2,z2,paint.house,{w:.5}),span(x+.4,x2-.8,1.15).map(q=>box(q,z2-Math.min(1.1,high*.5),q+.8,z2-.25,GLASS,{w:.2})))
    const corners=edge.slice(1,-1).filter(([q])=>q>x+.6&&q<x2-.6&&!long).map(([q])=>[[q,z],[q,z2]]),floors=high>3.6?span(z+2.6,z2-1.2,2.6):[]
    return part(id,box(x,z,x2,z2,paint.house,{w:.55}),x2-x>2?[area([[x,z],[x+.6,z],[x+.6,z2],[x,z2]],DIM,{w:0,o:.3}),area([[x2-.6,z],[x2,z],[x2,z2],[x2-.6,z2]],'#fff',{w:0,o:.25})]:'',many(corners,{w:.28,c:DIM}),line([[x-.12,z2],[x2+.12,z2]],{w:.7,c:DIM}),
      many(floors.map(q=>[[x,q],[x2,q]]),{w:.25,c:DIM}),
      high>1.9&&x2-x>2.4&&id!=='funnel'?[z,...floors].map((b,i)=>{
        const doors=i?[]:span(x+2.8,x2-2.4,long?11:7.7),high=(floors[i]??z2)-b
        const edges=[...doors,...corners.map(c=>c[0][0])]
        const ports=span(x+1.2,x2-.9,long?2.9:2.2).filter(q=>edges.every(a=>Math.abs(a-q)>.36+.17))
        return [ports.map(q=>portLight(q,b+Math.min(1.5,high/2),.17)),doors.map(q=>box(q-.36,b+.1,q+.36,b+1.9,PALE,{w:.28}))]
      }):'')
  }
  const round=({id,x,z,z2,a,how})=>{const lean=how>0?-how:0;return part(id,area([[x-a,z],[x+a,z],[x+a+lean,z2],[x-a+lean,z2]],how==='dark'?BOOT:how==='open'?PALE:paint.house,{w:.45}),how==='open'?'':line([[x-a+lean*.5+.12,(z+z2)/2],[x+a+lean*.5-.12,(z+z2)/2]],{w:.2,c:DIM}))}
  const funnelSide=f=>{const q=k=>[f.x+f.rake*k,f.foot+(f.top-f.foot)*k],[a,b]=[q(0),q(1)],r=f.l/2;return part('funnel',area([[a[0]-r,a[1]],[a[0]+r,a[1]],[b[0]+r,b[1]],[b[0]-r,b[1]]],paint.funnel||paint.house,{w:.8}),area([[a[0]-r,a[1]],[a[0]-r+1.1,a[1]],[b[0]-r+1.1,b[1]],[b[0]-r,b[1]]],DIM,{w:0,o:.35}),
    many([...span(.18,.85,.22).map(k=>[[q(k)[0]-r,q(k)[1]],[q(k)[0]+r,q(k)[1]]]),[[a[0]+r*.35,a[1]],[b[0]+r*.35,b[1]]],[[a[0]+r*.5,a[1]],[b[0]+r*.5,b[1]]]],{w:.25,c:DIM}),bar([a[0]+r+.25,a[1]],[b[0]+r+.25,b[1]+1],.24,DIM),(ship.funnelMarks||[]).map(([u,v,f])=>area([[q(u)[0]-r,q(u)[1]],[q(u)[0]+r,q(u)[1]],[q(v)[0]+r,q(v)[1]],[q(v)[0]-r,q(v)[1]]],f,{w:.3})),c.caps||ship.plainFunnel?'':box(b[0]-r-.15,b[1]-1,b[0]+r+.15,b[1]+.1,BOOT,{w:.4}))}
  for(const f of funnels){const under=forms.filter(q=>q.edge[0][0]<=f.x&&q.edge.at(-1)[0]>=f.x&&q.z2<f.top-2&&q.how==null);f.foot=Math.max(deck(f.x),...under.map(q=>q.z2))}
  const cap=([f,a,b,y0,y1,slope])=>{const x=X(f);return part('funnel',area([[x-a,Z(y0)],[x+a,Z(y0)],[x+a,Z(y0+1.1)],[x+a*.8-.3,Z(y1+slope*.8)],[x-a*.8-.3,Z(y1-slope*.8)],[x-a,Z(y0+1.1)]],BOOT,{w:.6}))}
  const aerial=()=>ship.aerials===false?'':part('aerials',many(ship.aerials.map(l=>l.map(([x,z])=>[x,z])),{w:.25,c:DIM}))
  function upper(o={}){
    if(ship.profile)return [aerial(),...ship.profile(kit,o)]
    const list=[]
    for(const s of struts)if(seen(s[0][1])&&Math.hypot(s[0][0]-s[1][0],s[0][2]-s[1][2])>.1)list.push([Math.max(s[0][1],s[1][1]),part(strutId(s),bar([s[0][0],s[0][2]],[s[1][0],s[1][2]],Math.max(.12,s[2]+s[3]),DIM,{w:.3}))])
    for(const f of forms)list.push([f.wide-(f.how==='slab'?.05:0),wall(f)])
    for(const d of drums)if(seen(d.y))list.push([d.y+d.b,round(d)])
    for(const f of funnels)list.push([f.w/2,funnelSide(f)])
    for(const q of c.caps||[])list.push([q[2]+.1,cap(q)])
    for(const f of finders)if(seen(f[5]))list.push([f[5]+f[4]+.1,part('finder',drum(f))])
    for(const [x,y,z,r] of balls)if(seen(y))list.push([y+r,part('directors',ring(x,z,r,{f:PALE,w:.6}),box(x-.35,z+r*.1,x+.35,z+r*.5,GLASS,{w:.25}))])
    for(const [x,y,z] of lamps)if(seen(y))list.push([y+.6,part('searchlights',lamp(x,z-.6))])
    for(const [x,y,z,l] of craft)if(seen(y)&&!ship.davits)list.push([y+1,part('boats',boat(x,z,l))])
    for(const [k,x,y,z,turn] of planes)if(seen(y))list.push([y+3,part('plane',planeSide(k,x,z-.3,Math.cos(turn*Math.PI/180)<0?-1:1))])
    for(const m of masts)list.push([.1,part('masts',bar([m.x,m.z],[m.x-(m.top-m.z)*.01,m.top],.42,DIM))])
    for(const g of guns)if(seen(g.y))list.push([g.y+(g.d[0]>5?g.d[1]/2+4:g.d[1]/2),[g.id==='turret'?part('barbette',box(g.x-g.d[1]*.5,deck(g.x)-.2,g.x+g.d[1]*.5,g.z+.1,paint.house,{w:.6}),line([[g.x-g.d[1]*.5+.8,deck(g.x)],[g.x-g.d[1]*.5+.8,g.z]],{w:.25,c:DIM})):g.id==='second'&&g.z>deck(g.x)+.4&&g.d[0]>4?'':'',part(g.id,gunSide(g.x,g.z,g.s,g.d,g.own))]])
    return [aerial(),...list.sort((a,b)=>a[0]-b[0]).map(p=>p[1]),...(ship.extra?.(kit,o)||[])]
  }
  const under=()=>[part('rudder',rudders.map(r=>area(r.side,DIM,{w:.6}))),part('propeller',ship.skegs?areas(ship.skegs,DIM,{w:.5}):'',screws.map(q=>[bar([q.x,q.z],[q.x+q.shaft,q.z+(q.rise||0)],.5,DIM),area([[q.x-1.6,q.z],[q.x-.5,q.z+.55],[q.x+.8,q.z+.5],[q.x+.8,q.z-.5],[q.x-.5,q.z-.55]],'#c9a24b',thin),area([[q.x-.45,q.z+.4],[q.x-.6,q.z+q.r],[q.x+.1,q.z+q.r*.9],[q.x+.5,q.z+.4]],'#c9a24b',thin),area([[q.x-.4,q.z-.4],[q.x+.15,q.z-q.r*.95],[q.x+.8,q.z-q.r*.8],[q.x+.5,q.z-.4]],'#c9a24b',thin)]))]
  const rail=(from,to)=>{const at=k=>deckLine(from,to,2.5).map(([x,z])=>[x,z+k]);return part('rails',many([at(1.05),at(.55),...deckLine(from,to,2.5).map(([x,z])=>[[x,z],[x,z+1.05]])],{w:.22,c:DIM}))}
  // Only for inferred rows. The specified drop selects a deck interval. Keep the
  // whole rim clear of deck edges, the waterline band, outside armour and anchors.
  function hullPorts(o,belt){
    const r=o.r||.18
    return o.rows.flatMap(([a,b,down,step=2.4])=>span(a,b,step).map(x=>{
      const target=deck(x)-down
      let low=0,high=deck(x)
      for(const [,path] of platforms){
        if(x<path[0][0]||x>path.at(-1)[0])continue
        const level=lineAt(path,x)
        if(level>target)high=Math.min(high,level)
        else low=Math.max(low,level)
      }
      // A run follows its deck even where the armour changes height.
      const z=low?(low+high)/2:target
      if(z-r<=Math.max(low,T+.5)||z+r>=high)return ''
      if(belt.some(([,from,to,foot,top])=>x+r>=from&&x-r<=to&&z+r>=foot&&z-r<=top))return ''
      if(!half(x-r,z-r)||!half(x+r,z-r)||(ship.anchor||[]).some(([a,b])=>Math.abs(x-a)<1.3+r&&z+r>b-1&&z-r<b+1.9))return ''
      return portLight(x,z,r,o.fill)
    }))
  }
  function side({sail=true,banks=false,key='s'}={}){
    const o=ship.ports||{},belt=plates.filter(p=>p[8]!=='inner'),sea=along(x=>T+.12*Math.sin(x*.55),-9,L+9,1)
    return sheet([R[0],-(ship.height+4)*10,R[1],(ship.height+4)*10+75],ship.name,[
      under(),upper({banks}),
      area(h.outline,paint.hull,{w:.9}),part('bottom',area(h.under,ship.bottom||RED,{w:.4}),area([...along(()=>T+.5,h.from,h.to-.2,20),...along(()=>T-.7,h.from+.3,h.to,20).reverse()],BOOT,{w:.3})),
      banks&&ship.pattern?ship.pattern(kit,key):'',
      belt.length?part('belt',many(belt.filter(p=>p[4]>T).flatMap(([,a,b,z,z2])=>[[[a,z2],[b,z2]],[[a,z],[b,z]],[[a,z],[a,z2]],[[b,z],[b,z2]]]),{w:.3,c:DIM})):'',
      o.rows?part('ports',hullPorts(o,belt)):'',
      ship.onSide?.(kit)||'',
      ship.degauss?part('degaussing',line(along(x=>deck(x)-ship.degauss,6,L-14,4),{w:.7,c:DIM})):'',
      ship.anchor?part('anchor',ship.anchor.map(([x,z])=>[ring(x,z+1.4,.5,{f:BOOT,w:.5}),box(x-.17,z-.6,x+.17,z+1.4,DIM,{w:.4}),area([[x-1.3,z+1],[x-1.1,z-.4],[x-.5,z-1],[x+.5,z-1],[x+1.1,z-.4],[x+1.3,z+1],[x+.7,z],[x+.35,z-.3],[x-.35,z-.3],[x-.7,z]],BOOT,{w:.5})])):'',
      (ship.rails||[[0,L]]).map(([a,b])=>rail(a,b)),ship.ownStaffs?'':part('jack',line([[L-1.2,deck(L-1)],[L-.9,deck(L-1)+6]],{w:.6}),line([[1.2,deck(1)],[-.6,deck(1)+6]],{w:.7})),
      sail?part('sea',area([...sea,[L+9,-1.6],[-9,-1.6]],BLUE,{w:0,o:.22}),line(sea,{w:.7,c:BLUE})):line([[-9,T],[L+9,T]],{w:.5,c:BLUE,dash:'6 4'}),
      man(ship.man??L*.86,deck(ship.man??L*.86)),scale(L*.3,-2.2,100,10)])
  }

  /* ---- lengthwise section ---- */
  const tone=f=>ship.fills?.[f]||fills[f]||{turbine:'#a9bcc6',void:'#fff',diesel:'#a9bcc6',diesel2:'#a9bcc6',cold:'#d7e6ea',office:'#dbe2cf',cabin:'#efe6cd',coal:'#8d8680',cargo:'#e3d3ad',hall:'#ecd9bd'}[f]||ROOM
  /** A turret with its barbette and the floors below that turn with it. */
  const pit=({gun:i,name,r,wall,stalk,floors,foot,shells,charges})=>{
    const g=main[i],x=g.x;return [part('barbette',both(s=>box(x+s*(r-wall),floors.at(-1),x+s*r,g.z+.1,BOOT,{w:.3}))),
      part('hoist',floors.slice(0,-1).map((z,k)=>box(x-r*(k?.8:.88),floors[k+1],x+r*(k?.8:.88),z-.12,k%2?'#dde4e6':'#cdd6da',thin)),box(x-stalk,foot,x+stalk,floors.at(-1),'#cdd6da',thin),both(s=>box(x+s*stalk*.55-.3,foot+.2,x+s*stalk*.55+.3,g.z-.8,PALE,{w:.35}))),
      part('shells',shells.flatMap(z=>both(s=>span(0,3,1).map(k=>shellAt(x+s*(stalk+.45+k*.55),z+.08,ship.shell.r,ship.shell.l))))),part('charges',charges.flatMap(z=>both(s=>span(0,3,1).map(k=>box(x+s*(stalk+.5+k*.55)-.18,z+.15,x+s*(stalk+.5+k*.55)+.18,z+1.5,'#c7ad5a',{w:.25}))))),
      part('turret',gunSide(x,g.z,g.s,g.d,g.own)),words(x-g.s*g.d[0]*.05,g.z+g.d[2]*.35,name,{s:12})]}
  const hung=(id,f)=>ship.furnish?.[f]||inside[id==='shellRoom'||id==='magazine'?id:f]||inside[id]
  function long({key='l'}={}){
    const cut=q=>q[6]==null||q[6]<=0&&q[7]>=0,middle=holds.filter(cut)
    return sheet([R[0],-(ship.height+4)*10,R[1],(ship.height+4)*10+95],ship.name,[
      under(),upper(),area(h.outline,PAPER,{w:.9}),
      part('oil',clip(key+'db',h.outline,[box(ship.tank[0],0,ship.tank[1],ship.tank[2],'#e3dcc4',thin),many(span(ship.tank[0]+2,ship.tank[1]-1,2).map(x=>[[x,0],[x,ship.tank[2]]]),{w:.22,c:DIM})])),
      clip(key+'in',h.outline,middle.map(([id,x,x2,z,z2,f,,,name])=>part(id,box(x,z,x2,z2,tone(f),{w:.45}),hung(id,f)?.(x,x2,z,z2)||'',ship.namesOnLong!==false&&name&&(x2-x)>5&&!hung(id,f)?words((x+x2)/2,(z+z2)/2-.3,name,{s:Math.min(8,(x2-x)*17/name.length)}):''))),
      ship.shafts?part('shafts',ship.shafts.map(([a,b])=>bar(a,b,.45,DIM))):'',
      clip(key+'dk',h.outline,platforms.map(([id,list,w=.6,gap])=>part(id,(gap?[[list[0],[gap[0],list[0][1]]],[[gap[1],list[0][1]],list.at(-1)]]:[list]).map(l=>line(l,{w,c:w>.9?BOOT:INK}))))),
      part('bulkheads',clip(key+'bh',h.outline,[many(bulkheads.map(q=>Array.isArray(q)?[[q[0],0],[q[0],q[1]]]:[[q,0],[q,ship.bulkheadTop]]),{w:.9,c:INK})])),
      deckPlates.map(([id,a,b,z,mm])=>part(id,line([[a,z],[b,z]],{w:Math.max(.8,mm/90),c:BOOT}))),(ship.endPlates||[]).map(([id,x,z,z2,mm])=>part(id,box(x-mm/2000,z,x+mm/2000,z2,BOOT,{w:.5}))),
      part('upperDeck',line(deckLine(1,L-1),{w:.8,c:ship.wood===false?BOOT:TEAK})),
      (ship.topHolds||[]).filter(cut).map(([id,x,x2,z,z2,f])=>part(id,box(x,z,x2,z2,tone(f),{w:.45}),hung(id,f)?.(x,x2,z,z2)||'')),
      (ship.uptakes||[]).map(p=>part('uptake',area(p,'#e9d6cc',{w:.5}))),ship.inner?.(kit)||'',
      pits.map(pit),(ship.sections||[]).map(([a,b,t])=>words((a+b)/2,-1.7,t,{s:9,c:FINE})),
      line([[-9,T],[L+9,T]],{w:.5,c:BLUE,dash:'6 4'}),scale(L*.3,-5,100,10)])
  }

  /* ---- cross-section ---- */
  const wallAt=(w,x,z)=>{
    const a=w.list[0][0],b=w.list.at(-1)[0]
    if(x<a||x>b)return null
    const y=lineAt(w.list,x)+(z-w.at)*w.lean
    // A wall that bends inwards ends at the inmost one.
    return Math.min(half(x,Math.max(z,keel(x)+.05)),w.bend&&z<w.bend[0]?Math.max(y-w.bend[1]*(w.bend[0]-z)**2,wallAt(walls[0],x,z)??0):y)
  }
  const crossIn=f=>ship.across?.[f]||ship.furnish?.[f]
  function cross({at:x=ship.at,key='c'}={}){
    x=Math.min(L-1,Math.max(1,x))
    const low=keel(x),top=deck(x),pts=[...span(low,top-.05,.2),top].map(z=>[half(x,z),z]),port=pts.map(([y,z])=>[y+wider(x,z),z]),shape=[...port,...pts.map(([y,z])=>[-y,z]).reverse()],W=z=>Math.max(0,half(x,z)),inner=[],out=z=>W(z)+wider(x,z),tank=x>ship.tank[0]&&x<ship.tank[1]?ship.tank[2]:0,rise=camber(x)
    const gun=main.find(g=>Math.abs(g.x-x)<g.d[1]*.48),pitHere=gun&&pits.find(p=>main[p.gun]===gun),edge=walls.length&&wallAt(walls[0],x,walls[0].at)!=null
    if(tank>low)inner.push(part('oil',areas([[...pts.filter(p=>p[1]<=tank).map(p=>p),...pts.filter(p=>p[1]<=tank).map(([y,z])=>[-y,z]).reverse()]],'#e3dcc4',{w:.5}),many(both(s=>span(1.5,W(tank),1.8).map(y=>[[s*y,low],[s*y,tank]])).flat(),{w:.3,c:DIM})))
    // The cells in the side, from the inmost wall to the shell
    if(edge)walls.forEach((w,i)=>{
      const next=walls[i+1],up=Math.min(w.to,top),zs=span(Math.max(tank,low+.3),up,.5).concat(up),a=zs.map(z=>[wallAt(w,x,z),z]),b=zs.map(z=>[next?wallAt(next,x,Math.min(z,next.to)):W(z)-.05,z]).reverse()
      inner.push(part(ship.wallFill[i],both(s=>area([...a,...b].map(([y,z])=>[s*y,z]),ship.wallFill[i]==='oil'?OIL:ship.wallFill[i]==='coal'?'#4b4642':'#fff',{w:.45,o:ship.wallFill[i]==='oil'?.75:1}))),part('torpedo',both(s=>line(a.map(([y,z])=>[s*y,z]),{w:i?.7:1,c:BOOT}))))
    })
    for(const [id,,,z,z2,f,from,to] of [...holds,...ship.sideRooms||[]].filter(q=>x>=q[1]&&x<q[2])){
      const mid=(z+z2)/2,w=Math.max(.4,edge&&walls[0].to>mid?wallAt(walls[0],x,mid)-.05:W(z+.5)-.1),b=Math.max(z,low+.25),lanes=from==null?[[-w,w]]:ship.asPlanned?[[Math.max(-w,from),Math.min(w+wider(x,mid),to)]]:from>0?[[from,Math.min(w,to)],[-Math.min(w,to),-from]]:from===0&&to>50?[[0,w],[-w,0]]:[[Math.max(-w,from),Math.min(w,to)]]
      if(b>z2-.4)continue
      inner.push(part(id,lanes.filter(([y,y2])=>y2>y).map(([y,y2])=>[box(y,b,y2,z2,tone(f),{w:.5}),crossIn(f)?crossIn(f)(y,y2,b,z2):f==='boiler'?boilers(y,y2,b,z2):f==='turbine'?turbines(y,y2,b,z2):f==='diesel'||f==='diesel2'?span(y+2.4,y2-1.6,3.1).map((q,i)=>[area([[q-1,b+.3],[q+1,b+.3],[q+.7,b+2],[q-.7,b+2]],SIDE,{w:.45}),ring(q,b+1.2,.62,{f:PALE,w:.45}),box(q-.42,b+2,q+.42,b+4.4,PALE,{w:.4}),box(q-.7,b+3.7,q+.7,b+4.3,DIM,{w:.35}),box(q-.2,b+4.4,q+.2,b+4.9,DIM,{w:.3}),span(3.2,4.7,.72).map(k=>ring(q+(i%2?.95:-.95),b+k,.3,{f:PALE,w:.45}))]):id==='magazine'&&!gun?span(y+.6,y2-.5,.9).map(q=>box(q-.2,b+.15,q+.2,Math.min(z2-.3,b+1.6),'#c7ad5a',{w:.25})):id==='shellRoom'&&!gun?span(y+.6,y2-.5,.9).map(q=>shellAt(q,b+.1,ship.shell?.r||.15,1.6)):
        f==='plot'||f==='radio'?(y2-y>5?[box((y+y2)/2-2,b+.1,(y+y2)/2+2,b+1.1,PALE,{w:.4}),man((y+y2)/2-3,b),man((y+y2)/2+3,b)]:man((y+y2)/2,b)):f==='generator'?span(y+1.6,y2-1.4,3.4).map(q=>[box(q-1,b+.2,q+1,b+Math.min(2.2,z2-b-.4),PALE,thin),ring(q,b+1.1,.6,{f:SIDE,w:.4})]):f==='coal'?area([[y,b],[y2,b],[y2,b+(z2-b)*.75],[(y+y2)/2,b+(z2-b)*.9],[y,b+(z2-b)*.75]],'#4b4642',{w:.3}):f==='chain'?many(span(y+.3,y2-.3,.4).map(q=>[[q,b+.2],[q,z2-.5]]),{w:.8}):''])))
    }
    // A gap is a room that breaks through a level deck: from, to, starboard and port side.
    for(const [id,list,w=.6,gap] of platforms){
      if(x<list[0][0]||x>list.at(-1)[0])continue
      const z=lineAt(list,x);if(z<low+.3||z>top-.5)continue
      const e=W(z),e2=out(z);inner.push(part(id,(gap&&x>gap[0]&&x<gap[1]?[[-e,gap[2]],[gap[3],e2]]:[[-e,e2]]).map(([a,b])=>line([[a,z],[b,z]],{w,c:w>.9?BOOT:INK}))))
    }
    for(const [id,a,b,z,mm,slope,,reach] of deckPlates)if(x>=a&&x<=b){const e=Math.min(W(z),reach?.(x)??99),t=Math.max(.06,mm/1000);inner.push(part(id,slope?[area([[-e+slope[0],z],[e-slope[0],z],[e-slope[0],z-t],[-e+slope[0],z-t]],BOOT,thin),both(s=>area([[s*(e-slope[0]),z],[s*(W(slope[1])-(slope[2]||0)),slope[1]],[s*(W(slope[1])-(slope[2]||0)),slope[1]-t],[s*(e-slope[0]),z-t]],BOOT,thin))]:area([[-e,z],[e,z],[e,z-t],[-e,z-t]],BOOT,thin)))}
    const inset=(v,z)=>typeof v==='function'?Math.max(0,W(z)-v(x,z)):v
    for(const [id,a,b,z,z2,mm,low1=0,low2=0,,mm2=mm] of plates)if(x>=a&&x<=b&&z2>low){const y1=W(Math.max(z,low+.1))-inset(low1,z),y2=W(z2)-inset(low2,z2);inner.push(part(id,both(s=>area([[s*y1,Math.max(z,low)],[s*y2,z2],[s*(y2-mm/1000),z2],[s*(y1-mm2/1000),Math.max(z,low)]],BOOT,thin))))}
    inner.push(part('crew',(ship.bunks||[]).filter(b=>x>b[0]&&x<b[1]).map(([,,z])=>both(s=>span(gun?gun.d[1]*.55:1.6,Math.max(0,W(z)-1.6),2.2).map(y=>[line([[s*y,z],[s*y,z+1.8]],{w:.3}),box(s*y-.6,z+.45,s*y+.6,z+.6,'#e6cfa3',{w:.25}),box(s*y-.6,z+1.25,s*y+.6,z+1.4,'#e6cfa3',{w:.25})])))))
    const arch=span(-6,6,1).map(i=>[(i>0?out(top):W(top))*i/6,top+rise*(1-(i/6)**2)]),above=[part('upperDeck',line(arch,{w:1,c:ship.wood===false?BOOT:TEAK}))]
    for(const {id,z,z2,edge,how} of [...forms].sort((a,b)=>a.z-b.z||b.wide-a.wide)){
      const w=breadth(edge,x);if(w<.15)continue
      above.push(part(id,how==='slab'?box(-w,z,w,z2,DIM,{w:.4}):how==='open'?both(s=>box(s*w-.05,z,s*w+.05,z2,DIM,{w:.4})):[box(-w,Math.max(z,top-.1),w,z2,how==='glass'?PALE:paint.house,{w:.6}),line([[-w-.12,z2],[w+.12,z2]],{w:.7,c:DIM}),z2-z>3.6?many(span(Math.max(z,top)+2.6,z2-1.2,2.6).map(q=>[[-w,q],[w,q]]),{w:.4}):'',w>1.4&&z2-Math.max(z,top)>1.9?[-w*.6,w*.6].map(y=>man(y,Math.max(z,top+rise*.6))):'']))
    }
    for(const [id,,,z,z2,f,y,y2] of (ship.topHolds||[]).filter(q=>x>=q[1]&&x<q[2]))above.push(part(id,box(y,z,y2,z2,tone(f),{w:.5}),crossIn(f)?.(y,y2,z,z2)||''))
    for(const f of funnels)if(Math.abs(x-f.x-f.rake/2)<f.l/2)above.push(part('funnel',box(-f.w/2,f.foot,f.w/2,f.top,paint.funnel||paint.house,{w:.8}),many([[[-f.w*.18,f.foot],[-f.w*.18,f.top]],[[f.w*.18,f.foot],[f.w*.18,f.top]]],{w:.35,c:RED}),box(-f.w/2-.1,f.top-.9,f.w/2+.1,f.top+.1,BOOT,thin)))
    for(const q of drums)if(Math.abs(q.x-x)<q.a)above.push(part(q.id,(q.y?both(s=>s*q.y):[0]).map(y=>box(y-q.b,q.z,y+q.b,q.z2,q.how==='open'?PALE:q.how==='dark'?BOOT:paint.house,{w:.45}))))
    for(const s of struts){const [a,b]=s,lo=Math.min(a[0],b[0])-.6,hi=Math.max(a[0],b[0])+.6;if(x>=lo&&x<=hi&&Math.abs(a[0]-b[0])<4&&Math.hypot(a[1]-b[1],a[2]-b[2])>.1)above.push(part(strutId(s),both(k=>bar([k*a[1],a[2]],[k*b[1],b[2]],Math.max(.12,s[2]+s[3]),DIM,{w:.3}))))}
    for(const [q,z,z2,arm,r,y] of finders)if(Math.abs(q-x)<r)above.push(part('finder',(y?both(s=>s*Math.abs(y)):[0]).map(m=>[box(m-arm,z+(z2-z)*.35,m+arm,z+(z2-z)*.35+1,SIDE,{w:.5}),box(m-r,z,m+r,z2,PALE,{w:.5}),both(s=>ring(m+s*(arm-.4),z+(z2-z)*.35+.5,.26,{f:GLASS,w:.3}))])))
    for(const [q,y,z,r] of balls)if(Math.abs(q-x)<r)above.push(part('directors',ring(y,z,r,{f:PALE,w:.6})))
    for(const [q,y,z] of lamps)if(Math.abs(q-x)<1)above.push(part('searchlights',lamp(y,z-.6)))
    for(const [q,y,z,l] of craft)if(Math.abs(q-x)<l*.45)above.push(part('boats',area([[-1.2,1.3],[-1,.3],[0,0],[1,.3],[1.2,1.3]].map(([a,b])=>[y+a,z+b]),'#e6cfa3',{w:.5})))
    if(c.turntable){const [f,foot,top,ahead=0]=c.turntable;if(Math.abs(X(f)-x)<2)above.push(part('catapult',box(-2,Z(foot),2,Z(top)-1.25,PALE,{w:.5})));if(Math.abs(X(f)+ahead-x)<6)above.push(part('catapult',box(-.6,Z(top)-.85,.6,Z(top),PALE,{w:.5})))}
    for(const [k,q,y,z] of planes)if(Math.abs(q-x)<1.5)above.push(part('plane',box(y-5.4,z+2.2,y+5.4,z+2.45,'#8295a8',thin),ring(y,z+2.7,.7,{f:'#8295a8',w:.5}),box(y-.45,z-.2,y+.45,z+.6,PALE,thin)))
    for(const g of guns)if(g!==gun&&Math.abs(g.x-x)<Math.max(1,g.d[0]*.4))above.push(part(g.id,gunFront(g.y,g.z,g.d,g.own,Math.sign(g.y)||1)))
    const tower=!gun?'':[part('barbette',both(s=>box(s*((pitHere?.r??gun.d[1]/2)-(pitHere?.wall??.3)),pitHere?.floors.at(-1)??top,s*(pitHere?.r??gun.d[1]/2),gun.z+.1,BOOT,{w:.3}))),
      pitHere?[part('hoist',pitHere.floors.slice(0,-1).map((z,k)=>box(-pitHere.r*(k?.8:.88),pitHere.floors[k+1],pitHere.r*(k?.8:.88),z-.12,k%2?'#dde4e6':'#cdd6da',thin)),box(-pitHere.stalk,pitHere.foot,pitHere.stalk,pitHere.floors.at(-1),'#cdd6da',thin),span(0,gun.d[3]-1,1).map(i=>{const y=(i-(gun.d[3]-1)/2)*pitHere.stalk*.8;return box(y-.3,pitHere.foot+.2,y+.3,gun.z-.8,PALE,{w:.35})})),part('shells',pitHere.shells.flatMap(z=>both(s=>span(0,3,1).map(k=>shellAt(s*(pitHere.stalk+.45+k*.55),z+.08,ship.shell.r,ship.shell.l))))),part('charges',pitHere.charges.flatMap(z=>both(s=>span(0,3,1).map(k=>box(s*(pitHere.stalk+.5+k*.55)-.18,z+.15,s*(pitHere.stalk+.5+k*.55)+.18,z+1.5,'#c7ad5a',{w:.25})))))]:'',
      part('turret',gunFront(0,gun.z,gun.d,gun.own)),words(0,gun.z+gun.d[2]+1,pitHere?.name||'',{s:7})]
    const place=ship.place?.(x)||''
    return sheet([-260,-((ship.tall||ship.height)+3)*10,520,((ship.tall||ship.height)+3)*10+60],ship.name,[
      ship.beside?.(x)||'',area(shape,PAPER,{w:.6}),clip(key+'in',shape,inner),part('shell',line(port,{w:1.1,c:INK}),line(pts.map(([y,z])=>[-y,z]),{w:1.1,c:INK})),
      ship.keels&&x>ship.keels[0]&&x<ship.keels[1]?part('keels',both(s=>{const z=ship.keels[2]||1.6;return area([[s*(W(z)-.1),z],[s*(W(z)+.5),z-.75],[s*(W(z-.5)-.1),z-.45]],DIM,thin)})):'',
      part('rudder',rudders.filter(r=>x>=r.x&&x<=r.x2).map(r=>(r.y?both(s=>s*r.y):[0]).map(y=>box(y-.28,r.z,y+.28,Math.min(low+.3,r.z2),DIM,{w:.6})))),
      part('propeller',screws.filter(q=>x>q.x-4&&x<q.x+14).map(q=>(q.y?both(s=>s*q.y):[0]).map(y=>screw(y,q.z,q.r,q.blades||3)))),
      ...above,...tower,line([[-25,T],[-W(T)-.3,T]],{w:.7,c:BLUE}),line([[out(T)+.3,T],[25,T]],{w:.7,c:BLUE}),words(-24.8,T+.5,`${T} m`,{s:6,anchor:'start',c:BLUE}),man(Math.max(.3,W(top)-.6),top+.1),words(-24.8,-2.4,`${place} · ${n(x)} m`,{s:8,anchor:'start'}),scale(-10,-1.4,20,5)])
  }
  const boilers=(y,y2,z,z2)=>{const k=ship.abreast||2,w=(y2-y)/k,hh=Math.min(7,z2-z-.8);return span(0,k-1,1).map(i=>{const m=y+(i+.5)*w,r=Math.min(w*.42,hh*.55);return [area([[m-r,z+.3],[m+r,z+.3],[m+r*.45,z+hh],[m-r*.45,z+hh]],'#efe3dc',{w:.6}),ring(m,z+hh*.92,r*.3,{f:PALE,w:.5}),both(s=>ring(m+s*r*.8,z+.8,r*.17,{f:PALE,w:.4})),many(span(0,3,1).flatMap(q=>both(s=>[[m+s*(r*.8-q*.2),z+1.1],[m+s*(r*.22-q*.08),z+hh*.85]])),{w:.25,c:RED}),area([[m-r*.25,z+.4],[m+r*.25,z+.4],[m,z+hh*.45]],HEAT,{w:.3})]})}
  const turbines=(y,y2,z,z2)=>{const k=Math.max(1,Math.round((y2-y)/11)),w=(y2-y)/k;return span(0,k-1,1).map(i=>{const m=y+(i+.5)*w,r=Math.min(1.9,w*.18,(z2-z)*.2);return [ring(m-r*1.2,z+r*1.5,r*.8,{f:PALE,w:.6}),ring(m+r*1.1,z+r*1.6,r*1.1,{f:PALE,w:.6}),ring(m,z+r*3.4,r*1.2,{f:PALE,w:.6}),span(0,11,1).map(q=>line([[m,z+r*3.4],[m+r*1.2*Math.cos(q*Math.PI/6),z+r*3.4+r*1.2*Math.sin(q*Math.PI/6)]],{w:.2})),man(m+r*3,z+.05)]})}

  /* ---- from above ---- */
  const rim=()=>{const p=along(x=>deckHalf(x),0,L,1.5);return [...p.map(([x,y])=>[x,y+wider(x,deck(x))]),...p.map(([x,y])=>[x,-y]).reverse()]}
  function above({banks=false,key='a'}={}){
    const m=c.B*5+45,edge=rim(),list=[]
    for(const f of forms)list.push([f.how==null||f.how==='glass'?f.z2:f.z,part(f.id,area(mirror(f.edge),f.how==='slab'&&paint.slab||(f.how==='slab'||f.how==='open'?PALE:paint.roof||paint.house),{w:f.how==='open'?.35:.55}))])
    for(const d of drums)list.push([d.z2,part(d.id,(seen(d.y)&&d.y?both(s=>s*d.y):[d.y]).map(y=>[area(arc(d.x,y,d.a,d.b),d.how==='dark'?BOOT:d.how==='open'?PALE:paint.house,{w:.5}),d.how==='open'?area(arc(d.x,y,d.a*.86,d.b*.86),paint.house,{w:.25}):'']))])
    for(const f of funnels)list.push([f.top,part('funnel',area(arc(f.x+f.rake,0,f.l/2,f.w/2),DIM,{w:.8}),area(arc(f.x+f.rake,0,f.l/2-.6,f.w/2-.6),BOOT,{w:.6}),many([[[f.x+f.rake-f.l/2+.6,0],[f.x+f.rake+f.l/2-.6,0]]],{w:.5,c:PALE}))])
    for(const [x,z,z2,arm,r,y] of finders)list.push([z2,part('finder',(y>0?both(s=>s*y):[y]).map(q=>[box(x-.5,q-arm,x+.5,q+arm,SIDE,{w:.6}),ring(x,q,r,{f:PALE,w:.6})]))])
    for(const [x,y,z,r] of balls)list.push([z+r,part('directors',ring(x,y,r,{f:PALE,w:.6}))])
    for(const [x,y,z] of lamps)list.push([z+1,part('searchlights',ring(x,y,1,{f:DIM,w:.4}),ring(x,y,.68,{f:'#f8f4dc',w:.4}))])
    for(const [x,y,z,l] of craft)list.push([z+1,part('boats',area([[x-l/2,y-l*.09],[x+l*.25,y-l*.11],[x+l/2,y],[x+l*.25,y+l*.11],[x-l/2,y+l*.09]],'#e6cfa3',{w:.5}),many(span(x-l*.35,x+l*.3,1.3).map(q=>[[q,y-l*.07],[q,y+l*.07]]),{w:.3}))])
    if(c.turntable){const at=X(c.turntable[0]),x=at+(c.turntable[3]||0);list.push([Z(c.turntable[2]),part('catapult',ring(at,0,2.3,{f:DIM,w:.4}),box(at-1.2,-3,at+1.2,3,PALE,{w:.4}),box(x-6,-.6,x+6,.6,PALE,{w:.5}),many(span(x-5,x+5,1).map(q=>[[q,-.6],[q,.6]]),{w:.25}))])}
    for(const [k,x,y,z,turn] of planes)list.push([z+4,part('plane',planeAbove(k,x,y,turn))])
    for(const s of struts){const [a,b]=s;if(Math.hypot(a[0]-b[0],a[1]-b[1])>1.4)list.push([Math.max(a[2],b[2]),part(strutId(s),(a[1]||b[1]?both(k=>k):[1]).map(k=>bar([a[0],k*a[1]],[b[0],k*b[1]],Math.max(.14,s[2]+s[3]),DIM,{w:.3})))])}
    for(const q of masts)list.push([q.top,part('masts',ring(q.x,0,.42,{f:DIM,w:.5}))])
    for(const g of guns)list.push([g.z+g.d[2],[g.id==='turret'?part('barbette',ring(g.x,0,g.d[1]/2,{f:paint.house,w:.5})):'',part(g.id,gunAbove(g.x,g.y,g.id==='second'?(g.s>0?0:180):g.dir,g.d,g.own,paint.roof||paint.house))]])
    return sheet([R[0],-m,R[1],m*2+55],ship.name,[
      part('planks',area(edge,paint.deck,{w:.9}),clip(key+'pl',edge,[many(span(-c.B/2,c.B/2,.6).map(y=>[[2,y],[ship.planksTo||L*.92,y]]),{w:.12,c:ship.wood===false?DIM:'#8d6f45'}),ship.planksTo?box(ship.planksTo,-c.B/2,L,c.B/2,paint.hull,thin):''])),
      part('waterline',many([mirror(along(waterHalf,h.from,h.to,2))],{w:.5,c:BLUE})),
      ship.breakwaters?part('breakwater',ship.breakwaters.flatMap(l=>both(s=>line(l.map(([x,y])=>[x,s*y]),{w:1})))):'',
      ship.capstans?part('capstan',ship.capstans.map(([x,y,to])=>both(s=>[ring(x,s*y,.8,{f:DIM,w:.6}),to?line([[x,s*y],[to,s*Math.max(.8,deckHalf(to)-.6)]],{w:1.1,c:BOOT}):'']))):'',
      (ship.hatches||[]).length?part('hatches',ship.hatches.flatMap(([x,y,l=1.8,w=1.4])=>(y?both(s=>s*y):[0]).map(q=>box(x-l/2,q-w/2,x+l/2,q+w/2,PALE,{w:.5})))):'',
      ship.flat?.(kit)||'',
      ...list.sort((a,b)=>a[0]-b[0]).map(p=>p[1]),ship.over?.(kit)||'',man(L*.84,-deckHalf(L*.84)*.5),scale(L*.3,-m/10-1.4,100,10)])
  }

  /* ---- decks and platforms ---- */
  const tones={magazine:'#e6d69a',shellRoom:'#b9c4aa',boiler:HEAT,turbine:'#a9bcc6',oil:OIL,void:'#f4f2ea',torpedo:'#f4f2ea',plot:RADIO,radio:RADIO,...ship.tones}
  function decks({key='d'}={}){
    let y=0;const rows=[]
    for(const row of levels){const deep=Math.max(...row.map(q=>q.wide||(q.hull?Math.max(...along(x=>half(x,q.z),q.from??0,q.to??L,4).map(p=>p[1])):Math.max(...q.edge.map(p=>p[1])))));y-=deep+(row[0].hull?3.4:6);rows.push([row,y]);y-=deep+(row[0].hull?.6:3)}
    const left=Math.min(...rows.flatMap(([r])=>r.map(q=>(q.from??(q.hull?0:q.edge[0][0]))+(q.dx||0)))),right=Math.max(...rows.flatMap(([r])=>r.map(q=>(q.to??(q.hull?L:q.edge.at(-1)[0]))+(q.dx||0))))
    return sheet([left*10-50,-10,(right-left)*10+100,-y*10+75],ship.name,[rows.map(([row,yy],r)=>row.map((q,i)=>{
      const a=q.from??(q.hull?0:q.edge[0][0]),b=q.to??(q.hull?L:q.edge.at(-1)[0]),out=q.outline||(q.hull?mirror(along(x=>half(x,typeof q.z==='number'?q.z:lineAt(q.z,x)),a,b,2)).map(([x,y])=>[x,y>0&&ship.wider?y+wider(x,q.z):y]):mirror(q.edge)),wide=Math.max(...out.map(p=>p[1])),z=typeof q.z==='number'?q.z:q.height
      const cut=q.hull?[]:forms.filter(f=>f.how!=='slab'&&f.how!=='open'&&f.z<=z+.5&&f.z2>z+1.2&&f.edge.at(-1)[0]>a&&f.edge[0][0]<b),ringed=guns.filter(g=>g.id==='turret'&&g.x>a&&g.x<b&&(q.hull?pits.some(p=>main[p.gun]===g&&p.foot<z+1):g.z>z+.4))
      const rooms=q.rooms?.map(p=>{if(!q.hull)return p;const w=Math.min(...[p[1]+.4,p[2]-.4].map(x=>half(x,z)))-.1;return [p[0],p[1],p[2],Math.max(-w,p[3]),Math.min(w+(ship.wider?Math.min(...[p[1]+.4,p[2]-.4].map(x=>wider(x,z))):0),p[4]),p[5]]}).filter(p=>p[4]>p[3])||holds.filter(p=>p[3]<=z+.3&&p[4]>z+.6&&p[1]<b&&p[2]>a).flatMap(p=>{const lanes=p[6]==null?[[-99,99]]:ship.asPlanned?[[p[6],p[7]]]:p[6]>0||p[6]===0&&p[7]>50?[[p[6],p[7]],[-p[7],-p[6]]]:[[p[6],p[7]]];return lanes.map(([u,v])=>{const w=Math.min(...[p[1]+.5,p[2]-.5].map(x=>{const e=walls.length?wallAt(walls[0],x,z+.5):null;return Math.max(.6,e??half(x,z)-.1)}));return [p[0],p[1],p[2],Math.max(u,-w),Math.min(v,w),p[8]||'']})}).filter(p=>p[4]>p[3])
      return `<g transform="translate(${n((q.dx||0)*10)} ${n(-yy*10)})">${[
        part(q.id||'house',area(out,q.hull?PAPER:'#e4ddc8',{w:.8}),cut.map(f=>area(mirror(f.edge),PAPER,{w:.8}))),
        q.hull&&walls.length&&walls[0].to>z?clip(`${key}w${r}${i}`,out,walls.map((w,k)=>{const lines=w.list.map(p=>p[0]).filter(x=>x>=a&&x<=b).sort((u,v)=>u-v).map(x=>[x,wallAt(w,x,z+.3)]),next=walls[k+1],o=lines.map(([x])=>[x,next?wallAt(next,x,z+.3):half(x,z)+.2]).reverse();return lines.length>1?part(ship.wallFill[k],both(s=>area([...lines,...o].map(([x,y])=>[x,s*y]),ship.wallFill[k]==='oil'?OIL:'#f8f6ef',{w:.4,o:ship.wallFill[k]==='oil'?.7:1}))):''})):'',
        clip(`${key}r${r}${i}`,out,rooms.map(p=>part(p[0],area(square(p[1],p[3],p[2],p[4]),tones[p[0]]||'#efe6cd',{w:.4})))),
        ringed.map(g=>part('barbette',ring(g.x,0,(pits.find(p=>main[p.gun]===g)?.r)||g.d[1]/2,{f:PAPER,w:.9}),ring(g.x,0,((pits.find(p=>main[p.gun]===g)?.r)||g.d[1]/2)-.45,{f:PAPER,w:.5}),q.hull?ring(g.x,0,pits.find(p=>main[p.gun]===g).stalk,{f:'#cdd6da',w:.5}):'')),
        q.hull||q.bare?'':guns.filter(g=>g.id!=='turret'&&Math.abs(g.z-z)<1.3&&g.x>a&&g.x<b).map(g=>part(g.id,ring(g.x,g.y,Math.max(.5,g.d[1]/2),{f:PALE,w:.4}))),
        rooms.map(p=>p[5]?part(p[0],label(p)):''),q.more?.(kit)||''
      ].flat(9).join('')}${words((a+b)/2,wide+(q.hull?1.2:4),`${q.name} · ${n(z)} m`,{s:13})}</g>`
    })),man(left+3,y-3.4),scale(left+6,y-2.8,20,5)])
  }

  /* ---- armour ---- */
  function armour({key='r'}={}){
    const m=c.B/2+7,sign=(x,z,mm,s=15)=>words(x,z-s*.034,mm,{s,c:Number(String(mm).split('-').at(-1))>=140?'#fff':INK}),deckSet=deckPlates.filter(q=>q[6]!=='low')
    // A figure on the armoured deck stands in the middle, or beside the barbette that would cover it.
    const clear=(a,b)=>{const m=(a+b)/2,g=main.find(q=>Math.abs(q.x-m)<q.d[1]/2+2);if(!g)return m;const r=g.d[1]/2+2.4,s=m<g.x?-1:1;return g.x+s*r>a+2&&g.x+s*r<b-2?g.x+s*r:m}
    return sheet([R[0],-(ship.height+3)*10,R[1],(ship.height+3)*10+(m*2+c.B/2)*10*.72+60],ship.name,[
      area(h.outline,PAPER,{w:.8}),line([[-9,T],[L+9,T]],{w:.6,c:BLUE,dash:'6 4'}),
      plates.map(([id,a,b,z,z2,mm,,,,mm2])=>part(id,area([[a,z],[b,z],[b,Math.min(z2,deck(b))],[a,Math.min(z2,deck(a))]],shade(mm),{w:.5}),sign((a+b)/2,(z+z2)/2,mm2?`${mm2}-${mm}`:mm,Math.min(17,(z2-z)*9)))),
      (ship.endPlates||[]).map(([id,x,z,z2,mm])=>part(id,box(x-.45,z,x+.45,z2,shade(mm),thin),words(x+(x>L/2?1:-1),z-1.2,mm,{s:13,anchor:x>L/2?'start':'end'}))),
      deckSet.map(([id,a,b,z,mm])=>part(id,line([[a,z],[b,z]],{w:Math.max(1.4,mm/40),c:shade(Math.max(140,mm))}))),
      main.map((g,i)=>{const r=pits.find(p=>p.gun===i)?.r||g.d[1]/2,b=ship.thick.barbette;return [part('barbette',box(g.x-r,deck(g.x)-.1,g.x+r,g.z,shade(parseInt(String(b).split('-').at(-1))),{w:.5}),sign(g.x,(deck(g.x)+g.z)/2,b,Math.min(13,(g.z-deck(g.x))*9))),part('turret',gunSide(g.x,g.z,g.s,g.d,g.own),words(g.x-g.s*g.d[0]*.06,g.z+g.d[2]*.35,ship.thick.turret,{s:12}))]}),
      many(forms.filter(f=>f.how==null).map(f=>[[f.edge[0][0],f.z],[f.edge[0][0],f.z2],[f.edge.at(-1)[0],f.z2],[f.edge.at(-1)[0],f.z],[f.edge[0][0],f.z]]).concat(funnels.map(f=>[[f.x-f.l/2,f.foot],[f.x+f.rake-f.l/2,f.top],[f.x+f.rake+f.l/2,f.top],[f.x+f.l/2,f.foot]])),{w:.35,c:DIM}),
      (ship.boxes||[]).map(([id,a,b,z,z2,mm])=>part(id,box(a,z,b,z2,shade(mm),{w:.5}),sign((a+b)/2,(z+z2)/2,mm,Math.min(14,(b-a)*22/String(mm).length,(z2-z)*9)))),
      `<g transform="translate(0 ${n((m+2.5)*10)})">${[area(mirror(along(waterHalf,h.from,h.to,2)),PAPER,{w:.7}),
        deckSet.map(([id,a,b,z,mm,,,reach])=>part(id,area(mirror(along(x=>Math.max(0,reach?.(x)??waterHalf(x)-.2),Math.max(a,h.from),Math.min(b,h.to),2)),shade(mm),{w:.6}),words(clear(a,b),-.5,mm,{s:Math.min(17,(b-a)*6),c:mm>=140?'#fff':INK}))),
        walls.length&&ship.thick.torpedo?part('torpedo',many(both(s=>walls[ship.torpedoWall||0].list.map(([x,y])=>[x,s*y])),{w:1.2,c:BOOT}),words(L*.42,-waterHalf(L*.42)+1.6,ship.thick.torpedo,{s:14})):'',
        main.map((g,i)=>part('barbette',ring(g.x,0,pits.find(p=>p.gun===i)?.r||g.d[1]/2,{f:shade(200),w:.5}),ring(g.x,0,(pits.find(p=>p.gun===i)?.r||g.d[1]/2)-.3,{f:PAPER,w:.4}))),
        [[320,'300 mm +'],[220,'200 +'],[145,'140 +'],[110,'100 +'],[80,'60 +'],[20,'20 +']].map(([mm,t],i)=>[box(L*.2+i*25,-m+2.6,L*.2+5+i*25,-m+.1,shade(mm),{w:.5}),words(L*.2+6+i*25,-m+.5,t,{s:18,anchor:'start'})])
      ].flat(9).join('')}</g>`])
  }

  /* ---- enlarged: a turret down to its shells and other fittings, each at its own scale ---- */
  function enlarged({key='e'}={}){
    const big=(k,x,y,...inner)=>`<g transform="translate(${n(x)} ${n(y)}) scale(${n(k*10)/10})">${inner.flat(9).join('')}</g>`,p=pits[ship.show||0],g=main[p.gun],[l,w,hh,,reach,r]=g.d,floors=p.floors,up=g.z,wide=Math.max(p.r+4.5,8),tall=up+hh+2,k=Math.min(118/tall,124/(wide+muzzle(g.d))),own=layersOf(0,g.d,g.own),mm=(z)=>z
    const front=own.map(([y,e])=>[Math.max(...e.map(q=>q[0])),y]),back=own.map(([y,e])=>[Math.min(...e.map(q=>q[0])),y]).reverse(),skin=[...front,...back],mid=[(front[0][0]+back.at(-1)[0])/2,hh*.5],hollow=skin.map(([a,b])=>[mid[0]+(a-mid[0])*.93,mid[1]+(b-mid[1])*.84]),shell=ship.shell,axis=hh*.52
    const x0=wide*k*10+60
    return sheet([0,40,2360,1290],ship.name,[
      big(k,x0,1240-Math.max(0,(118-tall*k)*4),[
        part('decks',many(platforms.filter(q=>g.x>=q[1][0][0]&&g.x<=q[1].at(-1)[0]).map(q=>lineAt(q[1],g.x)).filter(z=>z<deck(g.x)-.5).flatMap(z=>both(s=>[[s*(p.r+.05),z],[s*wide,z]])),{w:.35})),part('upperDeck',both(s=>line([[s*p.r,deck(g.x)],[s*wide,deck(g.x)]],{w:.5,c:ship.wood===false?BOOT:TEAK}))),
        deckPlates.filter(q=>g.x>q[1]&&g.x<q[2]).map(q=>part(q[0],both(s=>box(s*p.r,q[3]-q[4]/1000,s*wide,q[3],BOOT,{w:.12})))),
        part('barbette',both(s=>box(s*(p.r-p.wall),floors.at(-1),s*p.r,up,BOOT,{w:.15}))),
        part('hoist',floors.slice(0,-1).map((z,i)=>[box(-p.r*(i?.8:.88),floors[i+1],p.r*(i?.8:.88),z-.1,i%2?'#dde4e6':'#cdd6da',{w:.2}),man((i%2?-1:1)*p.r*.55,floors[i+1])]),box(-p.stalk,p.foot,p.stalk,floors.at(-1),'#cdd6da',{w:.2}),both(s=>[box(s*p.stalk*.55-.35,p.foot+.1,s*p.stalk*.55+.35,up-.5,PALE,{w:.18}),many(span(p.foot+.5,up-.8,.6).map(z=>[[s*p.stalk*.55-.35,z],[s*p.stalk*.55+.35,z]]),{w:.1})]),span(-p.r+.6,p.r-.6,.8).map(q=>ring(q,up+.02,.13,{f:DIM,w:.12})),man(p.r+2.6,platforms.length?p.foot:0)),
        part('shells',p.shells.flatMap(z=>both(s=>span(0,Math.floor((p.r-p.wall-p.stalk-.65)/.5),1).map(i=>shellAt(s*(p.stalk+.35+i*.5),z+.05,shell.r,shell.l))))),part('charges',p.charges.flatMap(z=>both(s=>span(0,Math.floor((p.r-p.wall-p.stalk-.65)/.5),1).map(i=>box(s*(p.stalk+.35+i*.5)-.17,z+.05,s*(p.stalk+.35+i*.5)+.17,z+1.45,'#c7ad5a',{w:.12}))))),
        `<g transform="translate(0 ${n(-up*10)})">${[part('turret',area(skin,SHELL,{w:.35}),area(hollow,ROOM,{w:.2}),man(back[0][0]*.62,hh*.1),man(back[0][0]*.3,hh*.1)),part('gun',bar([-l*.12,axis],[l*.42+reach*.2,axis],r*3,GUN,{w:.22}),bar([l*.42+reach*.2,axis],[l*.42+reach*.5,axis],r*2.4,GUN,{w:.22}),bar([l*.42+reach*.5,axis],[muzzle(g.d),axis],r*1.75,GUN,{w:.22}),line([[-l*.1,axis],[muzzle(g.d),axis]],{w:.16,c:PALE}),ring(l*.22,axis,.75,{f:SIDE,w:.22}))].join('')}</g>`]),
      big(15,1590,430,[part('shells',shell.kinds.map(([len,f],i)=>[shellAt(i*1.15,0,shell.r,len,f),line([[i*1.15-shell.r,.16],[i*1.15+shell.r,.16]],{w:.35,c:'#c9a24b'})])),part('charges',shell.charge.map(([len,rr],i)=>box(shell.kinds.length*1.15+i*.75-rr,0,shell.kinds.length*1.15+i*.75+rr,len,i%2?'#d9c9a0':'#c9a24b',{w:.12}))),man(-1.2,0),ruler(-1.8,-.25,4,1,.12,1.6)]),
      planes[0]?big(4.6,1960,750,[part('plane',planeSide(planes[0][0],0,0)),man(-6.8,0),ruler(-5,-.8,10,2,.35,5)]):'',
      big(6,1440,1240,[part('propeller',screw(0,screws[0].r,screws[0].r,screws[0].blades||3)),man(screws[0].r+1.2,0)]),
      big(Math.min(6,38/(rudders[0].z2-rudders[0].z),46/(rudders[0].x2-rudders[0].x)),1990,1240,[part('rudder',area(rudders[0].side.map(([a,b])=>[a-rudders[0].x-2,b-rudders[0].z]),DIM,{w:.3})),man(-4.4,0)])])
  }
  const kit={h,X,Z,deck,half,forms,guns,main,funnels,paint,under,ship,planes,plane:(k,x,z,turn)=>part('plane',planeSide(k,x,z-.3,Math.cos(turn*Math.PI/180)<0?-1:1))}
  return {draw:{side,long,cross,decks,above,...ship.details?{...ship.thick&&{armour},enlarged:()=>ship.details(kit)}:{armour,enlarged}},hull:h,kit}
}
