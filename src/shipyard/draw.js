import {INK,FINE,CUT,WOOD,PALE,DARK,RED,ROPE,BLUE,IRON,n,at,d,line,area,areas,many,box,ring,words,part,clip,sheet,span,cutLine,between,ruler,noise,man,pole,block,rope,dots,arc,bar,square} from '../resolution/pen.js'
import * as fine from '../resolution/detail.js'
import {round,lineAt,halfAt,upTo} from '../resolution/plan.js'
import {strip,cask,sack,rolled,coil,wall,ringOf,insetHalf,planks,hatch,mastSpot,named,boatPlan} from './stores.js'
import {level,inner,outlineAt} from './shape.js'
import {rigging} from './rig.js'

/**
 * Drawings of a ship as SVG text, all from one set of measured numbers: side view, lengthwise section, cross-section, decks from
 * above, and stern, lines and bow. The numbers of each ship stand in its own folder. docs/ships.md explains what a ship needs.
 * o.alt draws the second state of a ship, o.sail its sails. A ship with stripped lies without yards and sails in its second state,
 * unless stripped says dressed: then it carries the rig given there, on every sheet. Whatever carries data-part can be chosen on the page.
 * altPaint gives the second state masts and yards of other colours. sheathed hides the planks below the copper. lidRise is how far
 * the open lids stand up, as a part of the height of a port. fenderFill, painted (bands of colour on the bow and stern views),
 * anchor.stock and face (stem, rudder and cathead seen from the ends) are colours that belong to one ship.
 */
const OAK='#a98250',ELM='#8a6234',BRASS='#c9a24a',TIMBER='#cba06a',KNEE='#c0935a'
const mirror=points=>points.map(([y,z])=>[-y,z])
const both=draw=>[draw(1),draw(-1)]
const turn=(x,z,r,a)=>[x+r*Math.cos(a),z+r*Math.sin(a)]
const scaled=(x,z,k,svg)=>`<g transform="translate(${n(x*10)} ${n(-z*10)}) scale(${k})" style="--k:${k}">${[svg].flat(9).join('')}</g>`

export function shipyard(S){
  const R=Object.assign(rigging(S),S.ownRig),bareS=S.stripped&&{...S,...S.stripped},bareR=bareS&&Object.assign(rigging(bareS),S.ownRig),altR=S.altPaint&&Object.assign(rigging({...S,paint:S.altPaint}),S.ownRig),far=S.box,X0=far.back,X1=far.front,B=S.breadth/2
  const deck=Object.fromEntries(S.decks.map(q=>[q.id,q])),z=(id,x)=>id==='floor'?lineAt(S.floor,x):lineAt(deck[id].line,x)
  const seen=(q,o)=>q.when==null||q.when===!!o.alt
  const depth=q=>(q.beam??1)+(q.plank??.3)
  const under=(id,x)=>z(id,x)-depth(deck[id])
  const beamsOf=q=>q.beams??span(q.from+2.2,q.to-2,q.step??4.4)
  const hatchesOf=(id,o)=>S.hatches.filter(h=>h.decks.includes(id)&&seen(h,o))
  const wales=S.wales.map(w=>({...w,low:level(w.low),high:level(w.high)}))
  const thick=S.thick??(v=>1.6-.8*Math.min(1,Math.max(0,(v-S.water)/18)))
  const stemAt=v=>{const l=S.stem;for(let i=1;i<l.length;i++)if((l[i-1][1]-v)*(l[i][1]-v)<=0)return l[i-1][0]+(l[i][0]-l[i-1][0])*(v-l[i-1][1])/((l[i][1]-l[i-1][1])||1);return v>l[0][1]?l[0][0]:l.at(-1)[0]}
  const postAt=v=>{const l=S.post;return l[0][0]+(l.at(-1)[0]-l[0][0])*Math.min(1,v/l.at(-1)[1])}
  const rigOf=o=>o.alt&&S.stripped?.dressed?S.stripped.rig:S.rig,water=(a,b)=>line([[a,S.water],[b,S.water]],{w:1.2,c:BLUE,o:.75})

  /* ---- skin of the ship ---- */
  function planking(low,high,rows,c,nails){
    const xs=span(X0,X1,1.5),row=t=>x=>low(x)+(high(x)-low(x))*t
    return [many(span(1,rows-1,1).map(i=>xs.map(x=>[x,row(i/rows)(x)])),{w:.45,c}),many(span(0,rows-1,1).flatMap(r=>span(X0+3+(r*7.7)%23,X1,23).map(x=>[[x,row(r/rows)(x)],[x,row((r+1)/rows)(x)]])),{w:.45,c}),nails===false?'':fine.nails(low,high,rows,X0+1,S.length+4,c)]
  }
  /** Copper sheets, four feet long, or white stuff and tar under water. */
  function bottom(kind){
    const colour={copper:'#b9764a',white:'#efe7d3',tar:'#4d443b',green:'#5b7a5e',red:'#a5503c',ice:'#7d5a38'}[kind],top=x=>S.bottomTop?level(S.bottomTop)(x):S.water+.7
    const out=[area([...span(X0,X1,1.5).map(x=>[x,Math.min(top(x),wales[0].low(x))]),[X1,-3],[X0,-3]],colour,{w:0})]
    if(kind==='copper'){
      const rows=span(0,Math.ceil((S.water+1)/1.15),1),h=(x,r)=>Math.min(top(x),r*1.15)
      out.push(many(rows.map(r=>span(X0,X1,2).map(x=>[x,h(x,r)])),{w:.5,c:'#7a4526'}),many(rows.flatMap(r=>span(X0+(r%2)*2,X1,4).filter(x=>h(x,r+1)>h(x,r)+.1).map(x=>[[x,h(x,r)],[x,h(x,r+1)]])),{w:.45,c:'#7a4526'}),dots(rows.flatMap(r=>span(X0+(r%2)*2,X1,4).flatMap(x=>[[x+.3,r*1.15+.2],[x+.3,r*1.15+.9],[x+3.7,r*1.15+.2],[x+3.7,r*1.15+.9],[x+2,r*1.15+.2],[x+2,r*1.15+.9]])),{w:.7,c:'#7a4526'}))
    }
    return out
  }
  function skin(o,key){
    const paint=S.colours(o),hull=S.outline(o),xs=span(X0,X1,1.5),rail=x=>S.rail(Math.min(S.bowRail??S.length,x),o),first=wales[0],last=wales.at(-1)
    const field=(low,high,f)=>area([...xs.map(x=>[x,high(x)]),...[...xs].reverse().map(x=>[x,low(x)])],f,{w:0}),tone=paint.seam??'#9a7b4f'
    const topRows=Math.max(4,Math.round((Math.max(...xs.filter(x=>x>0&&x<S.length).map(x=>rail(x)-last.high(x))))/1)),topLine=x=>last.high(x)+(level(S.sheer)(x)-last.high(x))
    return clip(key+'hull',hull,[
      area([[X0,-3],[X1,-3],[X1,far.top],[X0,far.top]],paint.wood??WOOD,{w:0}),(paint.bands??[]).map(([a,b,f])=>field(level(a),level(b),f)),
      S.sheathed&&paint.bottom==='copper'?[planking(()=>0,first.low,S.rows?.bottom??22,tone),bottom(paint.bottom)]:[bottom(paint.bottom),planking(()=>0,first.low,S.rows?.bottom??22,paint.bottom==='white'?'#a89a80':paint.bottom==='copper'?'#8f5531':'#2f2a24',paint.bottom!=='copper')],
      wales.slice(1).map((w,i)=>planking(wales[i].high,w.low,w.rows??5,paint.seams?.[i]??tone)),planking(last.high,topLine,topRows,paint.upperSeam??tone),
      wales.map(w=>{const f=w.f?.(o)??paint.wale??'#2b2724',rows=w.planks??4;return [area([...xs.map(x=>[x,w.high(x)]),...[...xs].reverse().map(x=>[x,w.low(x)])],f,{w:1}),planking(w.low,w.high,rows,f==='#2b2724'?'#6d655c':'#7a5a35')]}),
      S.mouldings(o).map(m=>{const l=level(m.z);return [line(xs.filter(x=>x>(m.from??-99)&&x<(m.to??999)).map(x=>[x,l(x)]),{w:m.w??3,c:m.c??DARK}),m.gold===false?'':line(xs.filter(x=>x>(m.from??-99)&&x<(m.to??999)).map(x=>[x,l(x)+.3]),{w:.9,c:'#d9bd7f'})]}),
      S.decoration?.(o)??'',
      `<path d="${d([...xs.map(x=>[x,first.low(x)*.72]),[X1,-3],[X0,-3]],true)}" fill="#2b241c" opacity=".06"/><path d="${d([...xs.map(x=>[x,first.low(x)*.36]),[X1,-3],[X0,-3]],true)}" fill="#2b241c" opacity=".07"/>`])
  }
  /** Guns of bronze instead of iron. */
  const metal=(svg,b)=>(b?.metal??S.metal)?[svg].flat(9).join('').replaceAll(IRON,b?.metal??S.metal):svg
  const portZ=(b,x)=>z(b.deck,x+b.w/2)+b.sill
  const gunsOf=(b,o)=>b.ports.filter(x=>!(b.empty??[]).includes(x))
  function portSide(b,x,o){
    const v=portZ(b,x),paint=S.colours(o),lid=paint.lid??RED,k=b.gun?.k??1,armed=gunsOf(b,o).includes(x),up=S.lidRise??.62
    // A gun behind an open rail: carriage and muzzle, no port.
    if(b.open)return [box(x+b.w/2-.75*k,v-b.sill+.3,x+b.w/2+.75*k,v+b.h*.45,'#8c5a2b',{w:.7}),ring(x+b.w/2,v+b.h*.45,.36*k,{f:IRON}),ring(x+b.w/2,v+b.h*.45,.17*k,{f:'#111'})]
    // A round opening in the bulwark inside a carved ring.
    if(b.round){const c=[x+b.w/2,v+b.h/2];return [ring(...c,b.w*.78,{f:b.round,w:.9}),dots(span(0,11,1).map(i=>turn(...c,b.w*.64,i*Math.PI/6)),{w:1.8,c:DARK}),ring(...c,b.w/2,{f:'#1d1713',w:.8}),armed&&b.gun?metal(ring(...c,.4*k,{f:IRON})+ring(...c,.2*k,{f:'#111'}),b):'']}
    if(!armed&&b.lid!==false)return [box(x,v,x+b.w,v+b.h,paint.shut??'#cfae76',{w:1.2}),many([[[x+.6,v+b.h],[x+.6,v+b.h*.5]],[[x+b.w-.6,v+b.h],[x+b.w-.6,v+b.h*.5]]],{w:1.6,c:IRON})]
    return [box(x,v,x+b.w,v+b.h,'#1d1713',{w:1.1}),b.lid===false?areas([square(x-.12,v-.15,x+b.w+.12,v)],OAK,{w:.5}):[area([[x-.05,v+b.h],[x+b.w+.05,v+b.h],[x+b.w-.05,v+b.h*(1+up)],[x+.05,v+b.h*(1+up)]],lid,{w:.8}),areas([.22,.78].map(q=>square(x+b.w*q-.11,v+b.h,x+b.w*q+.11,v+b.h*(1+.55*(up/.62)))),IRON,{w:.35}),dots([.22,.78].flatMap(q=>[.1,.28,.46].map(h=>[x+b.w*q,v+b.h*(1+h*(up/.62))])),{w:.8,c:'#d8d4c8'}),many([.22,.78].map(q=>[[x+b.w*q,v+b.h*(1+.5*(up/.62))],[x+b.w*q+(q-.5)*.4,v+b.h*(1+.9*(up/.62))]]),{w:.55,c:ROPE}),areas([square(x-.14,v-.16,x+b.w+.14,v)],OAK,{w:.4})],
      armed&&b.gun?metal([ring(x+b.w/2,v+b.h*.45,.36*k,{f:IRON}),ring(x+b.w/2,v+b.h*.45,.27*k,{w:.4,c:'#9aa0a3'}),ring(x+b.w/2,v+b.h*.45,.17*k,{f:'#111'})],b):'']
  }
  function anchorAt([x,v],l){
    // Shank, arms, flukes, wooden stock and puddened ring, lying along the bow.
    const c=[x-l,v-l*.06],a=k=>round([[c[0],c[1]],[c[0]+l*.05,c[1]+k*l*.17],[c[0]+l*.2,c[1]+k*l*.33]],5),w=l*.42
    return [line([[x+.4,v+.2],c],{w:w+2.2,c:INK}),line([[x+.4,v+.2],c],{w,c:IRON}),[1,-1].map(k=>[line(a(k),{w:w+3,c:INK}),line(a(k),{w:w+1,c:IRON}),area([[c[0]+l*.09,c[1]+k*l*.24],[c[0]+l*.29,c[1]+k*l*.26],[c[0]+l*.21,c[1]+k*l*.38]],IRON,{w:.8})]),
      area([[x-1.1,v+l*.34],[x-.2,v+l*.34],[x+.4,v],[x-.2,v-l*.34],[x-1.1,v-l*.34],[x-1.5,v]],S.anchor?.stock??ELM),many([.27,.16,-.16,-.27].map(k=>[[x-1.35,v+l*k],[x,v+l*k]]),{w:1.4,c:IRON}),ring(x+1.2,v+.3,l*.055,{w:2,c:IRON}),many(span(0,11,1).map(i=>[turn(x+1.2,v+.3,l*.043,i*Math.PI/6),turn(x+1.2,v+.3,l*.068,i*Math.PI/6+.2)]),{w:.5,c:ROPE}),many([-.25,-.27,-.7,-.72].map(k=>[[x+l*k,v+l*.02],[x+l*k,v-l*.1]]),{w:.9,c:ROPE})]
  }
  const rudder=o=>S.rudder.own?part('rudder',S.rudder.own(o)):part('rudder',area(S.rudder.shape,S.rudder.f??'#c9a468'),S.rudder.irons.map(v=>{const x=postAt(v);return [areas([square(x-S.rudder.wide*.8,v-.18,x+S.rudder.wide*.7,v+.18)],IRON,{w:.5}),dots(span(-.6,.6,.2).map(k=>[x+k*S.rudder.wide,v]),{w:1.3,c:'#d8d4c8'}),areas([square(x-.22,v-.6,x+.22,v+.35)],IRON,{w:.5})]}),many((S.rudder.seams??[]),{w:.45,c:'#7d5c33'}))
  const keel=()=>S.keelSide?part('keel',S.keelSide()):part('keel',area([[S.keel[0],0],[S.keel[1],0],[S.keel[1]-1.5,-S.keel[2]],[S.keel[0]-.2,-S.keel[2]]],OAK),many([[[S.keel[0],-S.keel[2]*.74],[S.keel[1]-1.2,-S.keel[2]*.74]]],{w:.8}),many(span(S.keel[0]+24,S.keel[1]-14,26).map(x=>[[x-2.5,-.05],[x-2.5,-.25],[x+2.5,-S.keel[2]*.55],[x+2.5,-S.keel[2]*.74]]),{w:.8}),dots(span(S.keel[0]+24,S.keel[1]-14,26).flatMap(x=>[-1.6,-.5,.5,1.6].map(k=>[x+k,-S.keel[2]*.36])),{w:1.5,c:INK}))
  const marks=()=>S.marks===false?'':part('marks',(()=>{const roman=v=>{let s='';for(const [k,c] of [[20,'XX'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']])while(v>=k){s+=c;v-=k}return s},from=Math.max(6,Math.round(S.water)-9);return span(from,Math.round(S.water)+4,1).map(v=>[words(stemAt(v)-1.8,v-S.keel[2],roman(v),{s:6,c:DARK}),words(postAt(v)+1.6,v-S.keel[2],roman(v),{s:6,c:DARK})])})())

  function side(o={}){
    const {alt=false,key='s'}=o,bare=alt&&bareS,sail=(!bare||S.stripped.dressed)&&(o.sail??true)
    return sideOf(bare?bareS:S,bare?bareR:alt&&altR||R,o,sail,key)
  }
  function sideOf(S,R,o,sail,key){
    const far=S.box,hull=S.outline(o),rail=x=>S.rail(x,o),names=Object.keys(S.rig)
    const back=[S.ensign?part('ensign',S.ensign(o)):'',part('lantern',S.lanterns(o).map(([x,v,k=1.3])=>scaled(x,v,k,fine.lantern(0,0)))),part('stays',R.stays(o)),
      names.map(k=>part(k+'Mast',R.mast(S.rig[k]),R.top(S.rig[k]))),part('bowsprit',R.sprit()),S.sprit.yard?part('spritsailYard',R.spritsail()):'',S.sprit.extra?.(R,o)??'']
    const left=far.left??340,right=far.right??Math.max(X1,R.boomEnd[0])*10+60
    return sheet([X0*10-left,-far.high*10,right-X0*10+left,far.high*10+110],S.name,[
      water(X0-14,X1+28),back,sail?R.sails(key,o).map(([id,s])=>part(id,s)):'',sail&&S.gaff?part(S.gaff.sail??'mizzenSail',R.spanker(key,o)):'',sail&&S.jib!==false?[part('jib',R.jib(key,o)),part('staysail',R.staysail(key,o))]:'',sail&&S.moreSails?S.moreSails(R,key,o):'',
      S.studding===false?'':R.studding(),R.yards(sail),S.gaff?part('gaff',R.gaff(o)):'',S.running===false?'':part('lines',R.running(sail,o)),S.boatsSide?part('boats',S.boatsSide(o)):'',
      rudder(o),keel(),part('head',S.head(o)),part('hull',skin(o,key),line(hull,{w:1.9,close:true})),
      part('wales',wales.map(w=>area([...span(S.waleFrom??0,S.length,2).map(x=>[x,w.high(x)]),...span(S.waleFrom??0,S.length,2).reverse().map(x=>[x,w.low(x)])],'#2b2724',{w:1,o:.001}))),S.stern?part('stern',S.stern(o)):'',S.over?.(o)??'',
      S.steps?part('steps',S.steps.map(x=>fine.steps(x,rail(x),wales[0].high(x)+.4))):'',S.fenders?part('fenders',S.fenders.map(x=>area([[x,rail(x)],[x+.7,rail(x)],[x+.7,wales[0].low(x)],[x,wales[0].low(x)]],S.fenderFill?.(o)??'#7a5a35',{w:.7}))):'',
      S.batteries.filter(b=>seen(b,o)).map(b=>part(b.id,b.ports.map(x=>portSide(b,x,o)))),
      S.gallery?part('gallery',S.gallery(o)):'',names.map(k=>S.rig[k].shrouds?part(k+'Shrouds',R.shrouds(S.rig[k],o)):''),marks(),S.hawse?part('hawse',fine.hawse(S.hawse)):'',
      S.anchor?part('anchor',anchorAt(S.anchor.at,S.anchor.long),fine.cable(round([[S.anchor.at[0]+1.2,S.anchor.at[1]-.3],[S.anchor.at[0]+3,S.anchor.at[1]-3.4],S.hawse.at(-1)],8),S.anchor.cable??.6)):'',S.cathead?part('cathead',S.catheadSide(o)):'',S.figure?part('figurehead',S.figure(o)):'',
      part('scale',man(X0-6,-S.keel[2])),ruler(0,-S.keel[2]-2.4,far.ruler??100)])
  }

  /* ---- things inside, seen from the side ---- */
  const FILL={cabin:'#dfe5ea',great:'#d7e3cf',ward:'#dde4d3',store:'#e8e2c4',bread:'#ead7ab',casks:'#e9dcbb',powder:'#e6c1b1',shot:'#cdcdcb',sails:'#e9e4d2',mess:'#eee3c6',coal:'#8d8882',cables:'#e4d7bd',well:'#dcd3c2',steerage:'#ead9bb',surgeon:'#e9dfe6',spirit:'#e7cfa8',plain:'#f0e2c4',galley:'#eed8bb',light:'#f0dfa4',bakery:'#eccfb2',pens:'#e3dcc5',lab:'#d9e4e6'}
  const chests=(x0,x1,f,gap=2.6)=>span(x0+.4,x1-2,gap).map((x,i)=>{const h=1.1+noise(i+x0)*.7;return [areas([square(x,f(x),x+1.8,f(x)+h)],i%3?OAK:'#5d7a63',{w:.6}),many([[[x,f(x)+h*.75],[x+1.8,f(x)+h*.75]]],{w:.4}),dots([[x+.9,f(x)+h*.6]],{w:1.4,c:INK})]})
  const shelf=(x0,x1,v,i)=>[areas([square(x0+.3,v,x1-.3,v+.12)],ELM,{w:.4}),areas(span(x0+.5,x1-.9,.62).map((x,k)=>square(x,v+.12,x+.42,v+.5+noise(k+i*7+x0)*.4)),i%2?'#c9a874':'#8aa089',{w:.35})]
  const FURNISH={
    cabin(x0,x1,f,c){return span(x0,x1-3.6,Math.max(4,(x1-x0)/Math.max(1,Math.round((x1-x0)/6.5)))).map((x,i,l)=>{const e=l[i+1]??x1;return [fine.berth(x+.2,e-.2,f(x+1),0),i?wall(x,f(x),c(x)):'',box(e-2.3,f(e-1.6),e-.7,Math.min(c(e)-.2,f(e-1.6)+4.6),'#c9a874',{w:.6}),fine.doorWork(e-1.5,f(e-1.6))]})},
    great(x0,x1,f,c){
      const m=(x0+x1)/2,v=f(m),w=Math.min(4.5,(x1-x0)*.24)
      return [many(span(x0+1.6,x1-1.2,2.7).flatMap(x=>[[[x,f(x)+.35],[x+2.2,f(x)+.35],[x+2.2,f(x)+2.1],[x,f(x)+2.1],[x,f(x)+.35]],[[x,f(x)+2.5],[x+2.2,f(x)+2.5],[x+2.2,c(x)-.4],[x,c(x)-.4],[x,f(x)+2.5]]]),{w:.4,c:'#8fa083'}),areas([square(m-w,v+2.3,m+w,v+2.55)],ELM,{w:.7}),many([-.8,.8].map(k=>[[m+k*w,v],[m+k*w,v+2.3]]),{w:2,c:ELM}),areas([square(m-w*.5,v+2.55,m+w*.45,v+2.66)],'#fff',{w:.5}),
        [-1,1].map(s=>[many([[[m+s*(w+1.7),v],[m+s*(w+1.7),v+3.1]],[[m+s*(w+.5),v],[m+s*(w+.5),v+1.45]],[[m+s*(w+1.7),v+1.45],[m+s*(w+.4),v+1.45]]],{w:1,c:ELM})]),line([[m,c(m)],[m,c(m)-.7]],{w:.6}),area([[m-.3,c(m)-1.4],[m+.3,c(m)-1.4],[m+.2,c(m)-.7],[m-.2,c(m)-.7]],'#f0dfa4',{w:.5}),shelf(x1-4.4,x1-.6,v+3.9,3)]
    },
    ward(x0,x1,f,c){const m=(x0+x1)/2;return [fine.mess([m-3],f,c),many(span(x0+1.5,x1-1.5,3).map(x=>[[x,f(x)+.3],[x,c(x)-.3]]),{w:.4,c:'#8fa083'}),shelf(x0+.6,Math.min(x1,x0+6),f(x0+2)+4,2)]},
    store(x0,x1,f,c){const h=c(x0+1)-f(x0+1);return [chests(x0,x1,f),h>4.6?[shelf(x0,x1,f(x0+1)+3,1),h>5.7?shelf(x0,x1,f(x0+1)+4.1,2):'']:'']},
    bread(x0,x1,f,c){return span(x0+.3,x1-1.9,1.75).flatMap(x=>span(0,Math.floor((c(x)-Math.max(f(x),f(x+1.6))-1.6)/1.6),1).map(i=>sack(x,Math.max(f(x),f(x+1.6))+.1+i*1.6)))},
    casks(x0,x1,f,c,r=1.35){
      const out=[area([...span(x0,x1,2).map(x=>[x,f(x)]),...span(x0,x1,2).reverse().map(x=>[x,f(x)+.8])],'#b8ad98',{w:.4})]
      for(let t=0;t<6;t++)for(let x=x0+.4+(t%2)*1.7;x<x1-3.7;x+=3.8){const v=Math.max(f(x),f(x+3.5))+.8+r+t*r*1.85;if(v+r<c(x+1.7)-.5)out.push(cask(x,v,3.6,r))}
      return out
    },
    spirit(x0,x1,f,c){return FURNISH.casks(x0,x1,x=>f(x)-.6,c,1)},
    powder(x0,x1,f,c){return span(0,Math.min(3,Math.floor((c(x0+1)-f(x0+1)-1)/1.25)),1).flatMap(t=>span(x0+.3,x1-1.5,1.4).map(x=>cask(x,Math.max(f(x),f(x+1.3))+.65+t*1.2,1.25,.56)))},
    shot(x0,x1,f,c){return span(0,4,1).flatMap(r=>span(x0+.3,x1-.3,.5).map(x=>ring(x,Math.max(f(x-.2),f(x+.2))+.3+r*.44,.23,{f:'#33373a',w:.4})))},
    sails(x0,x1,f,c){return span(0,Math.floor((c(x0+1)-f(x0+1)-1.2)/.98),1).flatMap(t=>span(x0+.3+(t%2)*.7,x1-6,7.4).map(x=>rolled(x,Math.max(f(x),f(x+6))+.05+t*.95,Math.min(6.8,x1-x-.5))))},
    mess(x0,x1,f,c){
      return [fine.mess(span(x0+1,x1-5,11),f,c),span(x0+4,x1-6,6).map(x=>[line([[x,c(x)],[x+.6,c(x)-1.4],[x+4.4,c(x)-1.4],[x+5,c(x)]],{w:.7,c:ROPE}),area(round([[x+.6,c(x)-1.4],[x+2.5,c(x)-2.4],[x+4.4,c(x)-1.4],[x+2.5,c(x)-1.7]],4),'#e7dcc2',{w:.6})])]
    },
    coal(x0,x1,f,c){return span(0,Math.round((x1-x0)*9),1).map(i=>{const x=x0+.4+noise(i)*(x1-x0-.8);return ring(x,f(x)+.3+noise(i+91)*(c(x)-f(x)-.8)*.72,.3,{f:'#3a3836',w:.3})})},
    cables(x0,x1,f,c){return span(x0+3.6,x1-3,7.3).map(x=>fine.cableTier(x,Math.max(f(x-3),f(x+3))+.1,3.4,Math.max(2,Math.floor((c(x)-f(x)-.8)/.52))))},
    well:()=>'',plain:()=>'',steerage:(x0,x1,f,c)=>chests(x0+1,x1-1,f,4.2),
    surgeon(x0,x1,f,c){return [shelf(x0,x1,f(x0)+2.6,1),shelf(x0,x1,f(x0)+3.6,2),chests(x0,x1,f)]},
    light(x0,x1,f,c){const m=(x0+x1)/2;return [area([[m-.3,f(m)+2.2],[m+.3,f(m)+2.2],[m+.4,f(m)+3.2],[m-.4,f(m)+3.2]],'#f7c55a',{w:.6}),many([.5,1,1.5].map(r=>[turn(m,f(m)+2.7,r,.6),turn(m,f(m)+2.7,r,2.5)]),{w:.4,c:'#c98a1b'})]},
    galley:()=>'',pens(x0,x1,f){return many(span(x0+.4,x1-.4,.5).map(x=>[[x,f(x)],[x,f(x)+3.4]]).concat([[[x0,f(x0)+3.4],[x1,f(x1)+3.4]]]),{w:.9,c:ELM})}
  }
  const furnish=(r,...a)=>(S.kinds?.[r.kind]?.long??FURNISH[r.kind]??FURNISH.plain)(...a)
  const topOf=(r,x)=>r.top?under(r.top,x):(()=>{const v=z(r.deck,x)+3,up=S.decks.filter(q=>q.line&&x>=q.from-1&&x<=q.to+1&&lineAt(q.line,x)>v&&!q.roof).sort((a,b)=>lineAt(a.line,x)-lineAt(b.line,x))[0];return up?under(up.id,x):v+4})()
  const roomLong=r=>{
    const f=x=>z(r.deck,x),c=x=>topOf(r,x),xs=[r.x0,...span(r.x0+1.5,r.x1-1,1.5),r.x1]
    return part(r.id,area([...xs.map(x=>[x,f(x)]),...[...xs].reverse().map(x=>[x,c(x)])],r.f??S.kinds?.[r.kind]?.fill??FILL[r.kind]??FILL.plain,{w:0,o:.85}),furnish(r,r.x0+.15,r.x1-.15,f,c),r.open==='aft'?'':wall(r.x0,f(r.x0),c(r.x0)),r.open==='fore'?'':wall(r.x1,f(r.x1),c(r.x1)))
  }
  const cannonBack=(x,v,k)=>scaled(x,v,k,[ring(0,1.35,.42,{f:IRON}),box(-.75,.25,.75,.95,'#8c5a2b',{w:.7}),ring(-.55,.28,.28,{f:'#6d4522',w:.6}),ring(.55,.28,.28,{f:'#6d4522',w:.6}),fine.gunBack(0,0)])
  const stairs=(x,a,b)=>{const l=(b-a)*.62;return [line([[x,a],[x+l,b]],{w:1.5,c:'#7a5a35'}),line([[x+.8,a],[x+.8+l,b]],{w:1.5,c:'#7a5a35'}),many(span(1,8,1).map(i=>[[x+l*i/9,a+(b-a)*i/9],[x+.8+l*i/9,a+(b-a)*i/9]]),{w:1.2,c:'#7a5a35'})]}
  /** Fixtures seen from the side: every one has an id, a kind, a place and the decks it stands on. */
  const LONG={
    capstan(q){const lo=z(q.deck,q.x),up=q.up&&z(q.up,q.x);return [pole([q.x,q.foot?z(q.foot,q.x):lo],[q.x,(up??lo)+3.4],18,18),[lo,...(up?[up]:[])].map(v=>[area([[q.x-1.5,v+.1],[q.x+1.5,v+.1],[q.x+.95,v+3],[q.x-.95,v+3]],OAK),many([-.7,-.2,.2,.7].map(k=>[[q.x+k*1.8,v+.2],[q.x+k*1.2,v+2.95]]),{w:.6}),areas([square(q.x-1.75,v,q.x+1.75,v+.25)],IRON,{w:.4}),q.plain&&v!==(up??lo)?'':[box(q.x-2.2,v+3,q.x+2.2,v+4.2,ELM),many([-1.6,-.8,0,.8,1.6].map(k=>[[q.x+k,v+3.4],[q.x+k,v+3.85]]),{w:3,c:DARK}),areas([square(q.x-2.2,v+3.4,q.x+2.2,v+3.48)],IRON,{w:.3})]])]},
    wheel(q){const v=z(q.deck,q.x);return scaled(q.x,v,q.k??1.1,[ring(0,2.7,.35,{f:ELM}),many([[[-.9,0],[-.6,2.7]],[[.9,0],[.6,2.7]]],{w:2,c:'#7a5a35'}),many([[[-1.05,.55],[-1.05,4.85]],[[1.05,.55],[1.05,4.85]]],{w:3,c:ELM}),fine.wheelWork(0,0)])},
    binnacle(q){return fine.binnacle(q.x,z(q.deck,q.x))},
    tiller(q){const v=z(q.deck,q.x1)+(q.high??5.4);return [line([[q.x0,v],[q.x1,v-.1]],{w:5,c:ELM}),many([[[q.x0+1,v+.2],[q.x1,v+.08]]],{w:.4}),q.wheel?rope([q.x1,v],[q.wheel.x,z(q.wheel.deck,q.wheel.x)-1],.7):'']},
    chainPumps(q){const v=z(q.deck,q.x),f=lineAt(S.floor,q.x)-.4;return [many([-.55,.55].map(k=>[[q.x+k,v-.4],[q.x+k,f]]),{w:3.4,c:ELM}),box(q.x-1.2,v+.2,q.x+1.2,v+2.6,OAK),ring(q.x,v+1.9,.85,{f:'#c9b48c'}),fine.pumpWork(q.x,v+1.9,v+.6,f),line([[q.x-7,v+2.1],[q.x-1.6,v+2.1],[q.x-1.6,v+1.4],[q.x+1.6,v+1.4],[q.x+1.6,v+2.1],[q.x+7,v+2.1]],{w:2.4,c:IRON})]},
    handPumps(q){const v=z(q.deck,q.x),f=lineAt(S.floor,q.x)-.3;return [line([[q.x,f],[q.x,v+2.8]],{w:5,c:ELM}),line([[q.x-.1,v+2.7],[q.x-3.6,v+3.8]],{w:1.5,c:IRON}),fine.handPumpWork(q.x,v,f)]},
    stove(q){
      const v=z(q.deck,q.x),k=q.k??1,top=q.funnel?z(q.funnel,q.x)+2.8:v+8
      return [box(q.x+4.4*k,v+3.6*k,q.x+5.4*k,top,'#5a5f62'),area([[q.x+4.1*k,top],[q.x+5.7*k,top],[q.x+5.5*k,top+1.1],[q.x+4.3*k,top+1.1]],'#5a5f62'),scaled(q.x,v,k,[box(.3,0,6.4,.5,'#a65b41'),box(.7,.5,6,3.6,IRON),box(1.1,.8,2.6,2.2,'#e07a32',{w:.6}),area(round([[3,3.6],[3.1,4.4],[4.4,4.6],[5.7,4.4],[5.8,3.6]],3),'#b87333',{w:.8}),fine.stoveWork(0,0)])]
    },
    hearth(q){const v=z(q.deck,q.x);return [box(q.x,v,q.x+q.l,v+1.2,'#a65b41'),many(span(q.x+.5,q.x+q.l-.3,.8).map(x=>[[x,v],[x,v+1.2]]).concat([[[q.x,v+.4],[q.x+q.l,v+.4]],[[q.x,v+.8],[q.x+q.l,v+.8]]]),{w:.4,c:'#e6cfa3'}),box(q.x,v+1.2,q.x+.7,v+5.4,'#a65b41'),box(q.x+q.l-.7,v+1.2,q.x+q.l,v+5.4,'#a65b41'),area(round([[q.x+1.6,v+1.4],[q.x+2,v+2.5],[q.x+2.6,v+1.7],[q.x+3.1,v+2.7],[q.x+3.6,v+1.4]],3),'#e07a32',{w:.6}),line([[q.x+.7,v+4.4],[q.x+q.l-.7,v+4.4]],{w:1.6,c:IRON}),area(round([[q.x+1.9,v+3.6],[q.x+1.7,v+2.9],[q.x+2.7,v+2.6],[q.x+3.7,v+2.9],[q.x+3.5,v+3.6]],3),'#b87333',{w:.8}),many([[[q.x+1.9,v+3.6],[q.x+2.7,v+4.4]],[[q.x+3.5,v+3.6],[q.x+2.7,v+4.4]]],{w:.7,c:IRON})]},
    bitts(q){const v=z(q.deck,q.x),t=v+(q.h??4.4),k=q.k??.6;return [box(q.x-k,z(q.foot??q.deck,q.x),q.x+k,t,OAK),area([[q.x+k,v],[q.x+k+3.2,v],[q.x+k+.8,v+1],[q.x+k,v+2.6]],KNEE,{w:.7}),areas([square(q.x-k-.5,t-1.9,q.x-k,t-1)],ELM,{w:.6}),dots([[q.x,t-1.4],[q.x+k+.5,v+.6],[q.x+k+1.6,v+.25]],{w:1.8,c:INK})]},
    bell(q){return scaled(q.x,z(q.deck,q.x),q.k??1.15,fine.belfry(0,0))},
    windlass(q){const v=z(q.deck,q.x);return [area([[q.x-.4,v],[q.x+.4,v],[q.x+.3,v+4.2],[q.x-.5,v+4.2]],OAK),ring(q.x+1,v+1.9,1.05,{f:ELM}),ring(q.x+1,v+1.9,.8,{w:.5}),many(span(0,5,1).map(i=>[turn(q.x+1,v+1.9,.25,i*1.047),turn(q.x+1,v+1.9,1,i*1.047)]),{w:.6}),areas(span(0,3,1).map(i=>{const p=turn(q.x+1,v+1.9,.68,i*1.57+.5);return square(p[0]-.16,p[1]-.16,p[0]+.16,p[1]+.16)}),DARK,{w:.4}),line([[q.x+1.2,v+2.7],[q.x+3.4,v+6]],{w:2.4,c:'#d9bd8c'}),line([[q.x-1.6,v+.2],[q.x+.4,v+1]],{w:2,c:IRON})]},
    skylight(q){const v=z(q.deck,q.x);return [area([[q.x-q.l/2,v],[q.x+q.l/2,v],[q.x+q.l/2,v+1.6],[q.x,v+2.5],[q.x-q.l/2,v+1.6]],'#cfe0e4'),many(span(-q.l/2+.6,q.l/2-.4,.7).map(k=>[[q.x+k,v+.4],[q.x+k,v+1.6+.9*(1-Math.abs(k)*2/q.l)]]).concat([[[q.x-q.l/2,v+.4],[q.x+q.l/2,v+.4]]]),{w:.7,c:'#7a5a35'})]},
    companion(q){const v=z(q.deck,q.x);return [box(q.x-1.6,v,q.x+1.6,v+3.2,'#c9a874'),areas([square(q.x-1.85,v+3.2,q.x+1.85,v+3.45)],ELM,{w:.6}),many([[[q.x-1.2,v+.3],[q.x+1.2,v+.3],[q.x+1.2,v+2.8],[q.x-1.2,v+2.8],[q.x-1.2,v+.3]]],{w:.5})]}
  }
  const hatchCut=(h,o)=>h.decks.filter(id=>seen(deck[id],o)).map(id=>[[h.x0-.35,h.x0],[h.x1,h.x1+.35]].map(([a,b])=>box(a,z(id,a)-depth(deck[id])*.4,b,z(id,a)+.75,OAK,{w:.6})))
  const seat=(m,o)=>S.decks.filter(q=>seen(q,o)&&!q.roof&&m.x>q.from&&m.x<q.to&&z(q.id,m.x)>m.heel+1.5)
  const boatLong=b=>{const v=b.z,l=b.l,x=b.x;return [area(round([[x,v+l*.14],[x+l*.08,v+l*.02],[x+l*.3,v-l*.02],[x+l*.8,v],[x+l*.96,v+l*.06],[x+l,v+l*.165],[x+l*.6,v+l*.115],[x+l*.3,v+l*.108]],5),b.f??'#e8dcbf',{w:1}),many([.03,.055,.08].map(k=>[[x+l*.06,v+l*k],[x+l*.35,v+l*(k-.01)],[x+l*.75,v+l*k],[x+l*.95,v+l*(k+.03)]]),{w:.4,c:'#8a7a5c'}),many(span(x+2,x+l-2,1.6).map(q=>[[q,v+l*.1],[q,v+l*.005]]),{w:.25,c:'#8a7a5c'})]}

  function long(o={}){
    const {key='l'}=o,hull=S.outline(o),decks=S.decks.filter(q=>seen(q,o)),L=S.length
    const holes=id=>hatchesOf(id,o).map(h=>[h.x0,h.x1]).sort((a,b)=>a[0]-b[0])
    const pieces=q=>{const out=[];let a=q.from;for(const [s,e] of holes(q.id)){if(s>a)out.push([a,s]);a=Math.max(a,e)}if(a<q.to)out.push([a,q.to]);return out}
    const rooms=S.rooms.filter(r=>seen(r,o)&&(r.y1??99)>.5)
    const guns=S.batteries.filter(b=>seen(b,o)&&b.gun).map(b=>part(b.id,b.open?'':b.ports.map(x=>b.round?ring(x+b.w/2,portZ(b,x)+b.h/2,b.w/2,{f:'#dce9ee',w:.8}):box(x,portZ(b,x),x+b.w,portZ(b,x)+b.h,'#dce9ee',{w:.8})),gunsOf(b,o).filter(x=>b.gun.carronade||!rooms.some(r=>r.deck===b.deck&&r.hides&&x>r.x0-1&&x<r.x1-1)).map(x=>b.gun.carronade?carronadeBack(x+b.w/2,z(b.deck,x),b.gun.k):metal(cannonBack(x+b.w/2,z(b.deck,x+1),b.gun.k),b)),b.racks===false?'':b.ports.slice(1,-1).filter((_,i)=>i%2).map(x=>fine.shotRack(x-3.6,z(b.deck,x-2),7))))
    const inside=clip(key+'in',hull,[
      area([[X0,-3],[X1,-3],[X1,far.top],[X0,far.top]],'#f6ecd4',{w:0}),fine.ceiling(x=>lineAt(S.decks[0].line,x),x=>lineAt(S.floor,x),9,2,L-3),
      decks.filter(q=>!q.roof).map(q=>{const up=decks.filter(p=>p!==q&&lineAt(p.line,(q.from+q.to)/2)>lineAt(q.line,(q.from+q.to)/2)+3)[0];if(!up||q.open)return '';const xs=span(q.from,q.to,2);return part(q.id,area([...xs.map(x=>[x,z(q.id,x)]),...[...xs].reverse().map(x=>[x,topOf({deck:q.id},x)])],q.f??'#f3e3c2',{w:0,o:.8}))}),
      rooms.filter(r=>!r.hides).map(roomLong),guns,rooms.filter(r=>r.hides).map(roomLong),S.longBehind?.(o,{z,under,topOf,scaled})??'',
      part('keelson',area([...cutLine(S.keelson,S.keelson[0][0],S.keelson.at(-1)[0]),[S.keelson.at(-1)[0]-2,0],...(S.sink?span(S.keelson[0][0]+2,S.keelson.at(-1)[0]-3,4).reverse().map(x=>[x,S.sink(x)??0]):[]),[S.keelson[0][0]+2,S.sink?.(S.keelson[0][0]+2)??0]],'#dcbf8e',{w:.8}),many(span(S.keelson[0][0]+1,S.keelson.at(-1)[0]-1,1.12).map(x=>[[x,.02],[x,lineAt(S.keelson,x)-.1]]),{w:.35,c:'#8a6a42'}),line(S.keelson.map(([x,v])=>[x,v-(S.keelsonDeep??1.4)]),{w:.8}),dots(span(S.keelson[0][0]+2,S.keelson.at(-1)[0]-2,2.2).map(x=>[x,lineAt(S.keelson,x)-.3]),{w:1.8,c:INK})),
      part('knees',decks.filter(q=>!q.roof&&!q.light).map(q=>fine.kneeRow(q.line,beamsOf(q),Math.min(2.6,depth(q)*1.7)))),
      decks.map(q=>part(q.id,beamsOf(q).map(x=>box(x-(q.wide??.55),z(q.id,x)-(q.plank??.3),x+(q.wide??.55),z(q.id,x)-depth(q),TIMBER,{w:.6})),pieces(q).map(([a,b])=>strip(cutLine(q.line,a,b),q.plank??.3)),fine.deckWork(q.line,beamsOf(q),q.from+.5,q.to-.5,holes(q.id)))),
      part('breasthooks',(()=>{const list=span(2,wales.at(-1).high(L)+4,5.2).map(v=>{const x=stemAt(v)-(S.stemThick??1.6);return [[x,v+.6],[x-5.4,v+.25],[x-5.7,v-.25],[x-.1,v-.6]]});return [areas(list,KNEE,{w:.7}),dots(list.flatMap(l=>[.2,.5,.8].map(t=>between(between(l[0],l[3],.5),between(l[1],l[2],.5),t))),{w:1.5,c:INK})]})()),
      S.transoms===false?'':part('transoms',(()=>{const list=span(S.post.at(-1)[1]-12,S.post.at(-1)[1],2.7).map(v=>{const x=postAt(v)+1.4;return square(x,v-.5,x+1.6,v+.55)});return [areas(list,KNEE,{w:.7}),many(list.flatMap(l=>[[l[0],l[2]],[l[1],l[3]]]),{w:.4})]})())])
    const things=(S.fixtures??[]).filter(q=>seen(q,o)),cutTop=far.top-1
    const mast=(k,m)=>{const t=m.low.thick/24;return part(k+'Mast',pole([m.x,m.heel],[m.x,cutTop],m.low.thick,m.low.thick),line([[m.x-t-.5,cutTop-.6],[m.x-t*.3,cutTop+.5],[m.x+t*.3,cutTop-.5],[m.x+t+.5,cutTop+.6]],{w:1.2}),fine.mastCutWork(m.x,m.heel,cutTop,t),seat(m,o).map(q=>fine.mastFoot(m.x,z(q.id,m.x),t)),box(m.x-t-1,m.heel-.9,m.x+t+1,m.heel+.4,OAK,{w:.8}))}
    return sheet([X0*10-80,-(far.top+2)*10,(X1-X0)*10+(far.head??180)+80,(far.top+2)*10+95],'Lengthwise section',[
      water(X0-6,X1+16),rudder(o),part('head',S.head(o)),keel(),S.figure?part('figurehead',S.figure(o)):'',inside,
      part('ladder',S.hatches.filter(h=>seen(h,o)).map(h=>[hatchCut(h,o),h.kind==='ladder'?h.decks.map(id=>{const lower=decks.filter(q=>lineAt(q.line,h.x0)<z(id,h.x0)-3&&h.x0>=q.from&&h.x0<=q.to).at(-1);return lower?stairs(h.x0+.4,z(lower.id,h.x0),z(id,h.x0)):''}):''])),
      Object.entries(rigOf(o)).map(([k,m])=>mast(k,m)),things.map(q=>part(q.id,LONG[q.kind]?LONG[q.kind](q):q.long(q,{z,under,scaled}))),
      part('bowsprit',pole([S.sprit.heel?.[0]??S.sprit.x,S.sprit.heel?.[1]??S.sprit.z],R.onSprit(S.sprit.show??S.sprit.low.feet*.5),S.sprit.low.thick,S.sprit.low.thick*.96)),
      S.boats?part('boats',S.boats.filter(b=>seen(b,o)).map(boatLong)):'',S.longOver?.(o,{z,under,scaled})??'',
      part('hull',line(hull,{w:2.4,close:true}),area([...S.stem,...[...S.stem].reverse().map(([x,v])=>[x-(S.stemThick??1.6),v+(v<8?1.2:0)])],CUT,{w:.8}),area(S.deadwood??[...S.post,[S.post.at(-1)[0]+1.5,S.post.at(-1)[1]],...round([[postAt(8)+3,8],[postAt(4)+7,4.2],[S.keel[0]+22,1.6]],3),[S.keel[0]+22,0]],CUT,{w:.8}),S.deadwood?'':many([[[postAt(3)+1.4,1],[postAt(3)+13,1.4]],[[postAt(12)+1.4,S.post.at(-1)[1]-2],[S.keel[0]+1.6,3]]],{w:.7}),dots(span(3,S.post.at(-1)[1]-2,2).map(v=>[postAt(v)+.8,v]),{w:1.7,c:INK}),dots(span(3,wales[0].high(L)+6,2).map(v=>[stemAt(v)-.8,v]),{w:1.7,c:INK})),
      part('scale',S.men.map(([x,id])=>man(x,z(id,x)))),ruler(0,-S.keel[2]-1.6,far.ruler??100)])
  }
  const carronadeBack=(x,v,k)=>scaled(x,v,k,[box(-.8,.55,.8,.85,'#8c5a2b',{w:.7}),box(-.62,.85,.62,1.25,OAK,{w:.7}),ring(x*0,1.75,.52,{f:IRON}),ring(0,1.75,.36,{w:.5,c:'#9aa0a3'}),ring(0,2.32,.14,{f:IRON,w:.5}),ring(-.5,.28,.26,{f:'#6d4522',w:.6}),ring(.5,.28,.26,{f:'#6d4522',w:.6}),line([[0,1.75],[0,1.75]],{w:2})])

  /* ---- cross section ---- */
  const reach=[Math.ceil(S.reach[0]),Math.floor(S.reach[1])]
  const near=(x,v,w)=>Math.abs(x-v)<w
  /** Gun run out through its port, seen from the bow or stern: barrel, stepped carriage, trucks, quoin, breeching and tackles. */
  function cannonCross(s,i,w,floor,axis,g){
    const k=g.k,l=g.long,p=(a,v)=>[s*a,v],end=w+l*.22,back=end-l,tr=.5*k
    if(g.carronade)return [area([p(i-3.6*k,floor+.55*k),p(i-.1,floor+.55*k),p(i-.1,floor+.95*k),p(i-3.6*k,floor+.95*k)],'#8c5a2b',{w:.7}),area([p(back+.3*k,floor+.95*k),p(back+2.4*k,floor+.95*k),p(back+2.1*k,axis-.2*k),p(back+.6*k,axis-.2*k)],OAK,{w:.7}),ring(s*(i-3.1*k),floor+.28*k,.27*k,{f:'#6d4522',w:.6}),area([p(back,axis+.5*k),p(end-.4*k,axis+.4*k),p(end,axis+.46*k),p(end,axis-.46*k),p(end-.4*k,axis-.4*k),p(back,axis-.5*k)],IRON,{w:.8}),ring(s*(back-.2*k),axis,.24*k,{f:IRON,w:.7}),many([.25,.6].map(t=>[p(back+l*t,axis+.45*k),p(back+l*t,axis-.45*k)]),{w:.5,c:'#9aa0a3'}),fine.tackle(p(back+.6*k,floor+.8*k),p(i-.2,axis-.3*k),3,.18)]
    return [area([p(back+.1*k,floor+tr),p(i-.35,floor+tr),p(i-.35,axis-.35*k),p(i-1.7*k,axis-.35*k),p(i-1.8*k,axis-.62*k),p(i-2.7*k,axis-.62*k),p(i-2.8*k,axis-.9*k),p(back+.1*k,axis-.95*k)],'#8c5a2b',{w:.8}),many([[p(back+.3*k,floor+tr+.5*k),p(i-.6,floor+tr+.5*k)]],{w:.45}),
      [i-.95*k,back+.8*k].map((a,j)=>[ring(s*a,floor+tr*(j?.92:1),tr*(j?.92:1),{f:'#6d4522',w:.7}),ring(s*a,floor+tr,tr*.28,{f:INK,w:.3})]),area([p(back+.1*k,axis-.46*k),p(back+1.6*k,axis-.44*k),p(back+1.6*k,axis-.7*k),p(back+.1*k,axis-.92*k)],OAK,{w:.5}),
      area([p(back,axis+.47*k),p(back+l*.45,axis+.42*k),p(end-.5*k,axis+.27*k),p(end-.2*k,axis+.36*k),p(end,axis+.29*k),p(end,axis-.29*k),p(end-.2*k,axis-.36*k),p(end-.5*k,axis-.27*k),p(back+l*.45,axis-.42*k),p(back,axis-.47*k)],IRON,{w:.8}),ring(s*(back-.27*k),axis,.25*k,{f:IRON,w:.7}),ring(s*(back+l*.45),axis-.15*k,.2*k,{f:'#6b7175',w:.7}),many([.02,.2,.46,.72,.94].map(t=>[p(back+l*t,axis+.44*k*(1-t*.35)),p(back+l*t,axis-.44*k*(1-t*.35))]),{w:.5,c:'#9aa0a3'}),
      line(round([p(back-.3*k,axis+.1),p(back+.8*k,axis+.95*k),p(i-1.4,axis+.7*k),p(i-.1,axis+.5*k)],4),{w:1.7,c:ROPE}),fine.tackle(p(back+1*k,floor+tr*1.8),p(i-.15,axis-.35),3,.2),fine.tackle(p(back-.3*k,floor+.6),p(back-3.4*k,floor+.15),3,.2),ring(s*(back-3.6*k),floor+.1,.15,{w:.8,c:IRON})]
  }
  const CROSS={
    cabin(y0,y1,v,c,s,w){const o=Math.min(y1,w(v+2));return [box(s*(o-2.5),v+1.4,s*(o-.1),v+1.6,ELM,{w:.6}),area(round([[s*(o-2.4),v+1.6],[s*(o-1.2),v+2.2],[s*(o-.2),v+1.7],[s*(o-.2),v+1.6]],3),'#e7dcc2',{w:.6}),box(s*(y0+.3),v+2.4,s*(y0+1.5),v+2.6,ELM,{w:.5}),box(s*(y0+.3),v,s*(y0+1.7),v+1.3,OAK,{w:.5})]},
    store(y0,y1,v,c,s,w){return span(y0+.4,Math.min(y1,w(v+1))-1.9,2.3).map((y,i)=>box(s*y,v,s*(y+1.8),v+1.2+noise(i+y0)*.6,i%2?OAK:'#5d7a63',{w:.6})).concat(span(v+3,c-1,1.15).map(q=>box(s*(Math.min(y1,w(q))-1.7),q,s*(Math.min(y1,w(q))-.05),q+.12,ELM,{w:.4})))},
    great(y0,y1,v,c,s,w){return [s>0?[areas([square(-3,v+2.3,3,v+2.55)],ELM,{w:.7}),many([-2.6,2.6].map(y=>[[y,v],[y,v+2.3]]),{w:2,c:ELM}),areas([square(-1.6,v+2.55,1.5,v+2.68)],'#fff',{w:.5})]:'',many(span(y0+1.2,y1-1,1.9).map(y=>[[s*y,v+.3],[s*y,c-.3]]),{w:.4,c:'#8fa083'})]},
    casks(y0,y1,v,c,s,w,room,r=1.35){const out=[];for(let t=0,q=v+.8+r;q+r<c;t++,q+=r*1.78)for(let y=t%2?r*1.02:0;y<y1;y+=r*2.05)if(w(q-r*.6)>y+r*.95&&y>=y0-.01&&(y||s>0))out.push([ring(s*y,q,r,{f:'#c49a62',w:.9}),ring(s*y,q,r*.84,{w:.6}),dots([[s*y+.12,q-r*.5]],{w:2.2,c:'#5c3f20'}),many([-.4,0,.4].map(k=>[[s*y+r*k,q-r*.72*Math.sqrt(1-k*k)],[s*y+r*k,q+r*.72*Math.sqrt(1-k*k)]]),{w:.4,c:'#7d5c33'})]);return out},
    spirit(...a){return CROSS.casks(...a.slice(0,6),null,.95)},
    powder(y0,y1,v,c,s,w){return CROSS.casks(y0,y1,v-.75,c,s,w,null,.62)},
    bread(y0,y1,v,c,s,w){return span(v+.1,c-1.7,1.65).flatMap(q=>span(y0+.2,y1-1.8,1.75).filter(y=>y+1.8<w(q)).map(y=>sack(s>0?y:-y-1.7,q)))},
    shot(y0,y1,v,c,s,w){return span(0,4,1).flatMap(r=>span(y0+.3,Math.min(y1,w(v+.5))-.2,.5).map(y=>ring(s*y,v+.3+r*.44,.23,{f:'#33373a',w:.4})))},
    sails(y0,y1,v,c,s,w){return span(v+.6,c-.6,1.1).flatMap((q,r)=>span(y0+.6+(r%2)*.5,Math.min(y1,w(q))-.6,1.2).map(y=>ring(s*y,q,.55,{f:'#efe6d0',w:.7})))},
    mess(y0,y1,v,c,s,w){return [span(1.6,Math.min(y1,w(c-2))-1.2,2).map(y=>[many([[[s*y,c],[s*y-.75,c-1.3]],[[s*y,c],[s*y+.75,c-1.3]]],{w:.6,c:ROPE}),area(round([[s*y-.75,c-1.3],[s*y-.5,c-2.05],[s*y+.5,c-2.05],[s*y+.75,c-1.3],[s*y,c-1.45]],3),'#e7dcc2',{w:.7})]),box(s*(w(v)-3.2),v,s*(w(v)-1.4),v+1.4,OAK,{w:.6})]},
    coal(y0,y1,v,c,s,w){return span(0,Math.round((y1>90?B:y1)*7),1).map(i=>{const q=v+.3+noise(i+57)*(c-v)*.6,y=noise(i+s)*w(q);return ring(s*y,q,.32,{f:'#3a3836',w:.3})})},
    cables(y0,y1,v,c,s,w){return span(v,c-1,.5).map(q=>areas([square(s*Math.max(y0,.6),q+.03,s*Math.min(y1-.5,w(q)-.7,8.5),q+.47)],'#a58a5c',{w:.6}))},
    light:()=>'',well:()=>'',plain:()=>'',galley:()=>''}
  CROSS.surgeon=CROSS.steerage=CROSS.store
  CROSS.ward=CROSS.great

  function cross(x,o={}){
    const {key='c'}=o,rail=S.rail(x,o),whole=S.section(x),curve=upTo(whole,rail),shell=inner(curve,thick),out=[]
    const full=[...mirror(curve).reverse(),...curve],lip=[...shell,[shell.at(-1)[0],rail]],hollow=[...mirror(lip).reverse(),...lip],wide=v=>halfAt(shell,v)
    const decks=S.decks.filter(q=>seen(q,o)&&x>=q.from&&x<=q.to).map(q=>({...q,z:z(q.id,x),hole:Math.max(0,...hatchesOf(q.id,o).filter(h=>x>h.x0&&x<h.x1).map(h=>h.h))})),floor=lineAt(S.floor,x),keelsonTop=lineAt(S.keelson,x)
    const first=wales[0]
    out.push(water(-B-6,B+6),part('hull',area(full,CUT,{w:0,c:'none'}),area(hollow,'#f6ecd4',{w:0,c:'none'}),line(full,{w:1.6}),line(hollow,{w:.9})))
    out.push(part('futtocks',fine.layers(curve,shell,x,decks.map(q=>({...q,id:q.light?'Platform':q.id})),first.high(x),first.low(x))))
    out.push(part('wales',wales.filter(w=>!w.flat&&w.high(x)<rail).map(w=>both(s=>{const a=w.high(x),b=w.low(x),h=v=>halfAt(whole,v);return area([[s*h(a),a],[s*(h(a)+.4),a-.1],[s*(h((a+b)/2)+.45),(a+b)/2],[s*(h(b)+.4),b+.1],[s*h(b),b]],w.f?.(o)??'#2b2724',{w:.8})}))))
    // sink gives the depth of a sloping keel, or null where there is none.
    const low=S.sink?S.sink(x):0
    if(low!=null){
      out.push(part('keel',box(-.7,low+.1,.7,low-S.keel[2]*.74,CUT),box(-.7,low-S.keel[2]*.74,.7,low-S.keel[2],OAK),line([[0,low-S.keel[2]*.7],[0,keelsonTop-.1]],{w:1,c:IRON}),many([[[-.7,low-.35],[-.25,low+.1]],[[.7,low-.35],[.25,low+.1]]],{w:.8})))
      out.push(part('keelson',box(-.75,Math.min(shell[0][1],keelsonTop-.6),.75,Math.max(keelsonTop,shell[0][1]+.5),OAK)))
    }
    const beam=q=>{
      const half=wide(q.z),camber=q.light?0:(q.camber??.55),v=y=>q.z+camber*(1-(y/half)**2)-camber*.4,p=q.plank??.3,deep=q.beam??1,to=(a,b)=>span(0,16,1).map(i=>a+(b-a)*i/16)
      const piece=(a,b)=>[area([...to(a,b).map(y=>[y,v(y)-p]),...to(b,a).map(y=>[y,v(y)-p-deep])],TIMBER,{w:.8}),area([...to(a,b).map(y=>[y,v(y)]),...to(b,a).map(y=>[y,v(y)-p])],CUT,{w:.7}),many(span(Math.ceil(a/.95),Math.floor(b/.95),1).map(i=>[[i*.95,v(i*.95)],[i*.95,v(i*.95)-p]]),{w:.5})]
      const t=q.z-p-deep
      return part(q.id,q.hole?[piece(-half,-q.hole),piece(q.hole,half),both(s=>box(s*q.hole,q.z-.8,s*(q.hole+.4),q.z+.9,OAK,{w:.7})),fine.hatchCover(q.hole,q.z)]:piece(-half,half),q.light||half<3?'':both(s=>{const w=wide(t);return area([[s*w,t+.1],[s*(w-3),t+.1],[s*(w-2.2),t-.55],[s*(w-.8),t-1.5],[s*wide(t-2.8),t-2.8]],KNEE,{w:.7})}))
    }
    const inShell=(id,inner,i)=>part(id,clip(key+id+i,hollow,[inner])),order=S.rooms.filter(r=>seen(r,o)&&x>=r.x0&&x<=r.x1)
    order.forEach((r,i)=>{
      const v=z(r.deck,x),c=topOf(r,x),y0=r.y0??0,y1=r.y1??99,f=r.f??S.kinds?.[r.kind]?.fill??FILL[r.kind]??FILL.plain,sides=r.y0==null&&r.y1==null||r.both?[1,-1]:y1<=0?[-1]:[1],a=Math.min(Math.abs(y0),Math.abs(y1)),b=Math.max(Math.abs(y0),Math.abs(y1)),whole2=y0<0&&y1>0
      const draw=S.kinds?.[r.kind]?.cross??CROSS[r.kind]??CROSS.plain
      if(whole2)out.push(inShell(r.id,[area(square(y0,v,y1,c),f,{w:0,o:.85}),draw(0,y1,v,c,1,y=>Math.min(y1,wide(y)),r),draw(0,-y0,v,c,-1,y=>Math.min(-y0,wide(y)),r),wall(y0,v,c),wall(y1,v,c)],i))
      else out.push(inShell(r.id,[sides.map(s=>area(square(s*a,v,s*Math.min(b,B+3),c),f,{w:0,o:.85})),sides.map(s=>[draw(a,b,v,c,s,wide,r),a>.1?wall(s*a,v,c):'',b<B&&b<wide(v+1)?wall(s*b,v,c):''])],i))
    })
    for(const q of decks)out.push(beam(q))
    const mastIn=Object.entries(rigOf(o)).find(([,m])=>near(x,m.x,1.6)),top=Math.max(rail,...decks.map(q=>q.z))
    if(!mastIn)out.push(part('pillars',decks.filter(q=>!q.hole&&!q.roof).map((q,i)=>{const lower=decks.filter(p=>p.z<q.z-3).at(-1),a=lower?lower.z:keelsonTop;return lower?.hole||order.some(r=>r.deck===(lower?.id??'floor')&&(r.y0??0)<0)?'':line([[0,a],[0,q.z-depth(q)]],{w:q.light?4:6,c:'#8a6a42'})})))
    const batteries=S.batteries.filter(b=>seen(b,o))
    batteries.forEach(b=>{
      const port=b.ports.find(v=>near(x,v+b.w/2,b.w/2+.3))
      if(port==null)return
      out.push(part(b.id,both(s=>{const v=portZ(b,port),w=halfAt(whole,v+1),i=wide(v+1),g=v+b.h*.45;return [b.open?'':area([[s*(i-.35),v],[s*(w+.3),v],[s*(w+.3),v+b.h],[s*(i-.35),v+b.h]],'#fbf7ec',{w:.9}),b.lid===false?'':[line([[s*w,v+b.h],[s*(w+b.h*.85),v+b.h*1.42]],{w:3.4,c:S.colours(o).lid??RED}),rope([s*(w+b.h*.75),v+b.h*1.4],[s*(w+.15),v+b.h*1.95],.6)],b.gun&&gunsOf(b,o).includes(port)?metal(cannonCross(s,i,w,z(b.deck,x),g,b.gun),b):'']})))
    })
    // Channels where the shrouds of a mast come down.
    const held=Object.entries(rigOf(o)).find(([,m])=>m.shrouds?.some(v=>near(x,v,.6)))
    if(held){
      const [name,m]=held,c=level(m.channel(o))(x),w=halfAt(whole,c-.6),foot=m.foot(x,o)
      out.push(part(name+'Shrouds',both(s=>fine.channelCut(s,w,c,rail+7,foot,halfAt(whole,foot)))))
    }
    if(mastIn)out.push(part(mastIn[0]+'Mast',pole([0,mastIn[1].heel],[0,top+7],mastIn[1].low.thick,mastIn[1].low.thick),line([[-1.6,top+6.6],[-.4,top+7.5],[.4,top+6.5],[1.6,top+7.5]],{w:1.1}),decks.filter(q=>q.z>mastIn[1].heel).map(q=>fine.mastFoot(0,q.z,mastIn[1].low.thick/24))))
    for(const q of (S.fixtures??[]).filter(q=>seen(q,o))){
      const v=q.deck&&z(q.deck,x),on=(q.at??q.x)
      if(q.cross){if(near(x,on,q.near??1.6))out.push(part(q.id,q.cross(q,{z,wide,x,scaled})))}
      else if(q.kind==='capstan'&&near(x,q.x,1.7))out.push(part(q.id,LONG.capstan({...q,x:0,deck:q.deck,up:q.up},x)&&capstanCross(q,x)))
      else if(q.kind==='wheel'&&near(x,q.x,1.5))out.push(part(q.id,ring(0,v+3,2.4,{w:4.4,c:ELM}),ring(0,v+3,2.4,{w:.6,c:'#e6cfa3'}),ring(0,v+3,.45,{f:ELM}),span(0,9,1).map(i=>line([turn(0,v+3,.45,i*Math.PI/5),turn(0,v+3,3,i*Math.PI/5)],{w:1.9,c:ELM}))))
      else if((q.kind==='stove'&&x>q.x&&x<q.x+6.4*(q.k??1))||(q.kind==='hearth'&&x>q.x&&x<q.x+q.l))out.push(part(q.id,stoveCross(q,v,x)))
      else if(q.kind==='chainPumps'&&near(x,q.x,1.6))out.push(part(q.id,both(s=>[box(s*2.2,floor-.4,s*2.8,v,OAK,{w:.7}),box(s*3.2,floor-.4,s*3.8,v,OAK,{w:.7}),box(s*2,v,s*4,v+1,OAK,{w:.7}),ring(s*3,v+1.9,.95,{f:'#c9b48c'}),many(span(0,5,1).map(i=>[turn(s*3,v+1.9,.1,i*1.047),turn(s*3,v+1.9,.9,i*1.047)]),{w:.8}),line([[s*3,v+1.9],[s*6.5,v+1.9]],{w:2,c:IRON})])))
      else if(q.kind==='handPumps'&&near(x,q.x,1.3))out.push(part(q.id,both(s=>line([[s*2.6,floor-.3],[s*2.6,v+2.8]],{w:6,c:ELM}))))
      else if(q.kind==='bitts'&&near(x,q.x,1.2))out.push(part(q.id,both(s=>box(s*(q.half??3),v-1,s*((q.half??3)+1.1),v+(q.h??4.4),OAK)),box(-(q.half??3)-2.2,v+(q.h??4.4)-1.9,(q.half??3)+2.2,v+(q.h??4.4)-1,ELM)))
      else if(q.kind==='windlass'&&near(x,q.x+.6,1.7))out.push(part(q.id,both(s=>box(s*(q.half??4.4),v,s*((q.half??4.4)+.8),v+4.2,OAK)),box(-(q.half??4.4)-1.6,v+1,(q.half??4.4)+1.6,v+2.8,ELM),many(span(-(q.half??4.4)+.6,(q.half??4.4)-.4,.9).map(y=>[[y,v+1.5],[y,v+2.3]]),{w:3,c:DARK})))
    }
    const boat=(S.boats??[]).filter(b=>seen(b,o)&&x>b.x+1&&x<b.x+b.l-1)
    if(boat.length)out.push(part('boats',box(-wide(boat[0].z-1)-.2,boat[0].z-.9,wide(boat[0].z-1)+.2,boat[0].z-.2,'#c9a56b',{w:.8}),boat.map(b=>{const w=b.wide/2,h=b.l*.13,y=b.y??0;return [area(round([[y-w,b.z+h],[y-w*.86,b.z+h*.4],[y-w*.4,b.z+.05],[y,b.z],[y+w*.4,b.z+.05],[y+w*.86,b.z+h*.4],[y+w,b.z+h]],5),b.f??'#e8dcbf',{w:1.1}),many([[[y-w*.8,b.z+h*.75],[y+w*.8,b.z+h*.75]]],{w:1.4,c:OAK})]})))
    out.push(S.crossExtra?.(x,o,{z,wide,curve,shell,rail,key,hollow})??'')
    out.push(part('rail',both(s=>area(square(s*(halfAt(curve,rail)-1),rail,s*(halfAt(curve,rail)+.3),rail+.4),'#5a4632',{w:.7}))))
    const free=decks.find(q=>!q.hole&&!q.light&&!q.roof&&!batteries.some(b=>b.deck===q.id&&b.ports.some(v=>near(x,v+b.w/2,b.w/2+.3)))&&!order.some(r=>r.deck===q.id&&Math.abs(r.y0??0)<6))
    if(free)out.push(part('scale',man(Math.min(5,wide(free.z)*.55),free.z)))
    const up=far.cut??Math.max(...span(...S.reach,2).map(v=>S.rail(v,o)))+11
    return sheet([-(B+9)*10,-up*10,(B+9)*20,up*10+75],'Cross section',[out,ruler(-15,-S.keel[2]-1,30)])
  }
  const capstanCross=(q,x)=>{const lo=z(q.deck,q.x),up=q.up&&z(q.up,q.x);return [pole([0,q.foot?z(q.foot,q.x):lo],[0,(up??lo)+3.4],18,18),[lo,...(up?[up]:[])].map(v=>[area([[-1.5,v+.1],[1.5,v+.1],[.95,v+3],[-.95,v+3]],OAK),q.plain&&v!==(up??lo)?'':[box(-2.2,v+3,2.2,v+4.2,ELM),many([-1.6,-.8,0,.8,1.6].map(k=>[[k,v+3.4],[k,v+3.85]]),{w:3,c:DARK}),many([[[-8,v+3.62],[-2.2,v+3.62]],[[2.2,v+3.62],[8,v+3.62]]],{w:2.6,c:'#c9a56b'})]])]}
  const stoveCross=(q,v,x)=>{const k=q.k??1,w=(q.wide??6)/2;return q.kind==='hearth'?[box(-w,v,w,v+1.2,'#a65b41'),box(-w,v+1.2,-w+.7,v+5.4,'#a65b41'),box(w-.7,v+1.2,w,v+5.4,'#a65b41'),line([[-w+.7,v+4.4],[w-.7,v+4.4]],{w:1.6,c:IRON}),area(round([[-1,v+1.4],[-.5,v+2.5],[0,v+1.7],[.5,v+2.7],[1,v+1.4]],3),'#e07a32',{w:.6}),area(round([[-.9,v+3.6],[-1.1,v+2.9],[0,v+2.6],[1.1,v+2.9],[.9,v+3.6]],3),'#b87333',{w:.8})]:[box(-w,v,w,v+.5*k,'#a65b41'),box(-w+.3,v+.5*k,w-.3,v+3.6*k,IRON),box(-w+.8,v+.9*k,-.2,v+2.2*k,'#e07a32',{w:.6}),box(.4,v+.9*k,w-.7,v+2.2*k,'#5a5f62',{w:.6}),area(round([[0,v+3.6*k],[.2,v+4.4*k],[w*.5,v+4.6*k],[w*.85,v+4.4*k],[w*.9,v+3.6*k]],3),'#b87333'),dots(span(-w+.6,w-.5,.6).flatMap(y=>[[y,v+.65*k],[y,v+2.65*k],[y,v+3.45*k]]),{w:1.1,c:'#d8d4c8'}),many(span(-w+1,-.4,.3).map(y=>[[y,v+.9*k],[y,v+1.35*k]]),{w:.8,c:'#9aa0a3'}),Math.abs(x-q.x-4.9*k)<1.2&&q.funnel?box(-.6,v+3.6*k,.6,z(q.funnel,x)+2.8,'#5a5f62'):'']}

  /* ---- decks from above ---- */
  const outlines={}
  const outlineOf=q=>outlines[q.id]??=q.half?round(q.half,3):outlineAt(S.section,x=>lineAt(q.line,x)+(q.high??1.5),Math.max(q.from,S.reach[0]),Math.min(q.to,S.reach[1]),q.to>S.reach[1]?q.to:0)
  const gunTop=(b,x,half)=>{
    const k=b.gun.k,l=b.gun.long,m=x+b.w/2
    return both(s=>{const y=v=>s*v,e=half+l*.22,a=e-l
      return b.gun.carronade?[box(m-.8*k,y(half-3.6*k),m+.8*k,y(half-.2),'#8c5a2b',{w:.7}),area([[m-.5*k,y(a)],[m+.5*k,y(a)],[m+.46*k,y(e)],[m-.46*k,y(e)]],IRON,{w:.7}),ring(m,y(a-.2*k),.22*k,{f:IRON,w:.6}),dots([[m,y(half-.6)],[m-.6*k,y(half-3.2*k)],[m+.6*k,y(half-3.2*k)]],{w:2,c:INK})]:
        [box(m-.78*k,y(a+.2*k),m+.78*k,y(half-1),'#8c5a2b',{w:.7}),areas([a+.5*k,half-2.1*k].flatMap(v=>[-1,1].map(q=>square(m+q*.8*k,y(v),m+q*1.12*k,y(v+.85*k)))),'#6d4522',{w:.5}),area([[m-.46*k,y(a)],[m+.46*k,y(a)],[m+.28*k,y(e-.5*k)],[m+.36*k,y(e-.2*k)],[m+.3*k,y(e)],[m-.3*k,y(e)],[m-.36*k,y(e-.2*k)],[m-.28*k,y(e-.5*k)]],IRON,{w:.7}),ring(m,y(a-.27*k),.23*k,{f:IRON,w:.6}),many([.05,.24,.48,.74].map(t=>[[m-.42*k*(1-t*.3),y(a+l*t)],[m+.42*k*(1-t*.3),y(a+l*t)]]),{w:.5,c:'#9aa0a3'}),many([[[m-1.05*k,y(a+l*.45)],[m+1.05*k,y(a+l*.45)]]],{w:1.6,c:IRON}),
        line(round([[m-1.7*k,y(half-.9)],[m-1.5*k,y(a+1.2*k)],[m,y(a-.5*k)],[m+1.5*k,y(a+1.2*k)],[m+1.7*k,y(half-.9)]],5),{w:1.1,c:ROPE}),both(q=>fine.tackle([m+q*.9*k,y(a+1.4*k)],[m+q*1.8*k,y(half-1.1)],3,.18)),fine.tackle([m,y(a-.7*k)],[m,y(a-3*k)],3,.18)]})
  }
  const PLAN={
    capstan:(q,o,id)=>[ring(q.x,0,2.2,{f:'#c9a874'}),span(0,11,1).map(i=>{const p=turn(q.x,0,1.65,i*Math.PI/6);return box(p[0]-.18,p[1]-.18,p[0]+.18,p[1]+.18,DARK,{w:.3})}),ring(q.x,0,.7,{f:ELM}),fine.capstanPlan(q.x,!q.short)],
    wheel:q=>[box(q.x-1.2,-.85,q.x+1.2,.85,'#c9a874'),box(q.x-.95,-1.15,q.x-.75,1.15,ELM),box(q.x+.75,-1.15,q.x+.95,1.15,ELM),many(span(q.x-1,q.x+1,.16).map(x=>[[x,-.4],[x+.05,.4]]),{w:.6,c:ROPE}),many([[[q.x-1.05,-3],[q.x-1.05,3]],[[q.x+1.05,-3],[q.x+1.05,3]]],{w:1.6,c:ELM})],
    binnacle:q=>fine.binnaclePlan(q.x),
    chainPumps:q=>both(s=>[box(q.x-1.2,s*2,q.x+1.2,s*4,'#c9a56b'),ring(q.x,s*3,.85,{f:'#c9b48c'}),many([[[q.x-7,s*3.3],[q.x+7,s*3.3]]],{w:2.2,c:IRON})]),
    handPumps:q=>both(s=>[ring(q.x,s*2.6,.62,{f:OAK}),ring(q.x,s*2.6,.24,{f:INK})]),
    stove(q){const k=q.k??1,w=(q.wide??6)/2,l=q.kind==='hearth'?q.l:6.4*k;return [box(q.x,-w,q.x+l,w,'#a65b41'),q.kind==='hearth'?[box(q.x+.8,-w+.8,q.x+l-.8,w-.8,'#5c4a36'),ring(q.x+l/2,0,1,{f:'#b87333'})]:[box(q.x+.4*k,-w+.5,q.x+l-.4*k,w-.5,IRON),ring(q.x+l*.66,w*.42,1.05*k,{f:'#b87333'}),ring(q.x+l*.66,-w*.42,1.05*k,{f:'#b87333'}),ring(q.x+l*.3,0,.6*k,{f:'#5a5f62'})],many([...span(q.x+.5,q.x+l,.8).flatMap(x=>[[[x,-w],[x,-w+.5]],[[x,w-.5],[x,w]]])],{w:.5,c:'#e6cfa3'})]},
    bitts:q=>{const h=q.half??3;return [box(q.x-.6,-h-2.2,q.x+.6,h+2.2,OAK),both(s=>box(q.x-1,s*h,q.x+1.1,s*(h+1.1),OAK))]},
    windlass:q=>{const h=q.half??4.4;return [box(q.x,-h-1.4,q.x+2,h+1.4,ELM),both(s=>box(q.x-.7,s*h,q.x+2.4,s*(h+.8),OAK)),many(span(-h+.5,h-.3,.9).map(y=>[[q.x+.5,y],[q.x+1.5,y]]),{w:2.6,c:DARK})]},
    bell:q=>[box(q.x-.45,-1.5,q.x+.45,1.5,ELM,{w:.7}),ring(q.x,0,.55,{f:BRASS,w:.8})],
    tiller:q=>[bar([q.x0,0],[q.x1,0],.75,ELM),both(s=>rope([q.x1-.5,0],[q.x1-1,s*(Math.min(B,lineAt(outlineOf(deck[q.deck]),q.x1))-2)],.9))],
    skylight:q=>[box(q.x-q.l/2,-1.8,q.x+q.l/2,1.8,'#cfe0e4'),many([...span(q.x-q.l/2+.6,q.x+q.l/2-.3,.7).map(x=>[[x,-1.8],[x,1.8]]),[[q.x-q.l/2,0],[q.x+q.l/2,0]]],{w:.8,c:'#7a5a35'})],
    companion:q=>[box(q.x-1.6,-1.5,q.x+1.6,1.5,'#c9a874'),many([[[q.x-1.6,0],[q.x+1.6,0]]],{w:.7})]}
  PLAN.hearth=PLAN.stove
  const PLANFILL={
    cabin(x0,x1,y0,y1,s){const l=(x1-x0)/Math.max(1,Math.round((x1-x0)/7.5));return span(x0,x1-l*.9,l).map((x,i)=>[fine.cabinPlan(x,x+l,y0,y1,s),i?box(x-.1,y0,x+.1,y1,'#7a5a35',{w:.4}):''])},
    store(x0,x1,y0,y1,s){return Math.abs(y1-y0)>2.6?fine.shelves(x0+.4,x1-.4,y1-s*.1,s):''},
    casks(x0,x1,y0,y1,s,p){return span(x0+.3,x1-3.5,3.8).flatMap(x=>span(0,9,1).map(i=>i*2.25+1.15).filter(y=>y>Math.abs(y0)&&y+1.2<Math.min(Math.abs(y1),lineAt(p,x+1.7)-1.4)).map(y=>[cask(x,s*y,3.5,1.05),fine.caskEnds(x,s*y)]))},
    bread(x0,x1,y0,y1,s,p){return span(x0+.8,x1-.6,1.85).flatMap(x=>span(0,14,1).map(i=>i*1.75+.9).filter(y=>y>Math.abs(y0)&&y+1<Math.min(Math.abs(y1),lineAt(p,x)-1.3)&&y>2).map(y=>ring(x,s*y,.72,{f:'#d8c7a0',w:.6})))},
    powder(x0,x1,y0,y1,s,p){return span(x0+.7,x1-.6,1.3).flatMap(x=>span(0,14,1).map(i=>i*1.3+.7).filter(y=>y>Math.abs(y0)&&y+.6<Math.min(Math.abs(y1),lineAt(p,x)-1.3)&&y>1.6).map(y=>[ring(x,s*y,.56,{f:'#b98f58',w:.6}),ring(x,s*y,.42,{w:.35})]))},
    shot(x0,x1,y0,y1,s,p){return span(x0+.4,x1-.3,.55).flatMap(x=>span(Math.abs(y0)+.4,Math.min(Math.abs(y1),lineAt(p,x)-1.4)-.2,.55).filter(y=>y>1.4).map(y=>ring(x,s*y,.24,{f:'#33373a',w:.35})))},
    coal(x0,x1,y0,y1,s,p){const a=Math.abs(y0),b=Math.min(Math.abs(y1)-.3,lineAt(p,(x0+x1)/2)-1.6);return span(0,Math.round((x1-x0)*8),1).map(i=>ring(x0+.4+noise(i)*(x1-x0-.8),s*(a+.3+noise(i+31)*Math.max(.3,b-a-.3)),.32,{f:'#3a3836',w:.3}))},
    cables(x0,x1,y0,y1,s,p){const m=(x0+x1)/2,w=Math.min((x1-x0)/2-.4,(Math.min(Math.abs(y1),lineAt(p,m)-1.3)-Math.abs(y0))/2-.3),y=s*(Math.abs(y0)+w+.3);return w<1?'':span(w*.35,w,.5).map(r=>ring(m,y,r,{w:3.6,c:'#a58a5c'})).concat(span(w*.35,w,.5).map(r=>ring(m,y,r+.24,{w:.5,c:'#5c4a33'})))},
    sails(x0,x1,y0,y1,s,p){const w=Math.min(Math.abs(y1),lineAt(p,(x0+x1)/2)-1.4);return span(Math.abs(y0)+.8,w-.6,1.1).filter(y=>y>1.6).map(y=>box(x0+.4,s*y-.4,x1-.4,s*y+.4,'#efe6d0',{w:.6}))},
    great(x0,x1,y0,y1,s,p,r){const m=r.table??(x0+x1)/2;return s<0?'':[box(m-3.5,-2,m+3.5,2,ELM,{w:.8}),box(m-2,-1.1,m+1.6,1,'#fff',{w:.5}),[-2.6,0,2.6].flatMap(k=>[1,-1].map(q=>box(m+k-.6,q*2.6,m+k+.6,q*3.7,'#b98d5d',{w:.6})))]},
    mess(x0,x1,y0,y1,s,p){return fine.hammockPlan(x0+1,x1,span(-Math.floor(B/1.6)*1.6,B,1.6).filter(y=>y*s>0),(a,b,y)=>Math.abs(y)<3.6||Math.abs(y)>lineAt(p,b)-2.4)}}
  PLANFILL.spirit=PLANFILL.casks;PLANFILL.surgeon=PLANFILL.steerage=PLANFILL.store;PLANFILL.ward=PLANFILL.great
  function deckPlan(id,o={}){
    const {key='u'}=o,P=S.plans[id],decks=P.decks.map(q=>deck[q]).filter(q=>seen(q,o)),main=decks[0]??deck[P.below],p=P.half?round(P.half,3):outlineOf(main),wallIn=P.wall??1.6,waist=typeof P.waist==='function'?P.waist(o):P.waist,half=x=>lineAt(p,x),inn=insetHalf(p,wallIn),out=ringOf(p),inside=ringOf(inn)
    const parts=[]
    if(waist){const w=deck[waist];parts.push(part(P.waistPart??'waist',box(X0,-B-2,X1,B+2,'#e3cfa0',{w:0}),planks(p,X0,X1,1.05),fine.deckNails(p,w.from,w.to,1.05,beamsOf(w)),hatchesOf(w.id,o).map(h=>hatch(h.x0,h.x1,h.h,{grate:h.kind!=='ladder',ladder:h.kind==='ladder'}))),S.batteries.filter(b=>b.deck===w.id&&b.gun&&seen(b,o)).map(b=>part(b.id,gunsOf(b,o).filter(x=>!decks.some(q=>x+2>q.from&&x<q.to)).map(x=>gunTop(b,x,half(x+b.w/2))))))}
    for(const q of decks){
      const a=q.from-(q===main?2:0),e=q.to+2,xs=beamsOf(q)
      parts.push(part(q.id,box(a,-B-2,e,B+2,q.planf??PALE,{w:waist?1:0}),many(span(-Math.floor((B+1)/.95),Math.floor((B+1)/.95),1).map(i=>[[a,i*.95],[e,i*.95]]),{w:.4,c:'#c4ab7c'}),fine.deckNails(p,q.from+1,q.to-1,.95,xs)),many(xs.flatMap(x=>[[[x-.5,-B],[x-.5,B]],[[x+.5,-B],[x+.5,B]]]),{w:.45,c:RED,o:.45}))
      if(!q.light&&P.knees!==false)parts.push(part('knees',fine.lodging(insetHalf(p,wallIn-1),xs,q.to-8)))
    }
    const onHere=q=>decks.some(k=>k.id===q.deck||k.id===q.up)||P.floor&&q.deck==='floor'&&q.plan||q.deck===waist&&!decks.some(k=>q.x>k.from&&q.x<k.to)
    for(const r of S.rooms.filter(r=>seen(r,o)&&(decks.some(q=>q.id===r.deck)||P.floor&&r.deck==='floor'))){
      const y0=r.y0??-99,y1=r.y1??99,edge=(x,v)=>Math.sign(v)*Math.min(Math.abs(v),half(x)-wallIn+.3),xs=[r.x0,...span(r.x0+2,r.x1-1,2),r.x1],sides=r.both?[[r.y0,r.y1,1],[-r.y0,-r.y1,-1]]:y0<0&&y1>0?[[y0,y1,0]]:[[Math.abs(y0)<Math.abs(y1)?y0:y1,Math.abs(y0)<Math.abs(y1)?y1:y0,y1>0&&y0>=0?1:-1]]
      parts.push(part(r.id,sides.map(([a,b,s])=>{
        const shape=[...xs.map(x=>[x,edge(x,a)]),...[...xs].reverse().map(x=>[x,edge(x,b)])],m=(r.x0+r.x1)/2,fill=S.kinds?.[r.kind]?.plan??PLANFILL[r.kind]
        return [area(shape,r.f??S.kinds?.[r.kind]?.fill??FILL[r.kind]??FILL.plain,{w:1.2,o:r.open?.75:undefined}),fill?(s?fill(r.x0,r.x1,a,edge(m,b)-s*.2,s,p,r):[fill(r.x0,r.x1,0,edge(m,Math.max(Math.abs(a),Math.abs(b))),1,p,r),fill(r.x0,r.x1,0,-edge(m,Math.max(Math.abs(a),Math.abs(b))),-1,p,r)]):'',
          r.door==null?'':both(q=>s&&q!==s?'':box(r.door-1,(s?a:q>0?b:a)-.18,r.door+1,(s?a:q>0?b:a)+.18,'#fff',{w:.5}))]
      }),r.name?(()=>{const [a,b,s]=sides[0],m=(r.x0+r.x1)/2,l=[r.name].flat(),y=r.at??(s?(a+edge(m,b))/2:0),size=Math.min(r.size??10,(r.x1-r.x0)*14/Math.max(...l.map(t=>t.length))*1.25),w=Math.max(...l.map(t=>t.length))*size*.052;return [areas([square(m-w/2,y-l.length*.52-.15,m+w/2,y+l.length*.52+.1)],'#fdf8ea',{w:0,o:.82}),named(m,y,l,size)]})():''))
    }
    for(const q of decks)for(const h of hatchesOf(q.id,o))parts.push(part(h.id??'ladder',hatch(h.x0,h.x1,h.h,{grate:h.kind==='grate',ladder:h.kind==='ladder'})))
    for(const b of S.batteries.filter(b=>seen(b,o)&&b.gun&&decks.some(q=>q.id===b.deck)))parts.push(part(b.id,gunsOf(b,o).map(x=>metal(gunTop(b,x,half(x+b.w/2)),b))))
    const over=[...(S.fixtures??[]).filter(q=>seen(q,o)&&onHere(q)&&q.plan!==false).map(q=>part(q.id,typeof q.plan==='function'?q.plan(q,{half}):PLAN[q.kind]?.(q,o,id)??'')),
      P.boats?part('boats',S.boats.filter(b=>seen(b,o)&&(P.boats===true||P.boats(b))).map(b=>[boatPlan(b.x,b.y??0,b.l,b.wide/2,b.f??'#e8dcbf'),fine.boatInside(b.x,b.y??0,b.l,b.wide/2)])):'',
      ...Object.entries(rigOf(o)).filter(([,m])=>P.masts!==false&&(m.heel<z(main.id,m.x)+2)).map(([k,m])=>part(k+'Mast',mastSpot(m,m.low.thick/24)))]
    const side=Math.max(S.length*.5+40,(far.ruler??100)+15)
    const outside=P.outside?[...Object.entries(rigOf(o)).filter(([,m])=>m.shrouds).map(([k,m])=>{const xs=[...m.shrouds,...(m.stays??[])],a=Math.min(...xs)-1.6,e=Math.max(...xs)+1.6;return part(k+'Shrouds',both(s=>[areas([[[a,s*(half(a)-.05)],...span(a+3,e-2,3).map(x=>[x,s*(half(x)-.05)]),[e,s*(half(e)-.05)],...span(a,e,3).reverse().map(x=>[x,s*(half(x)+2.3)])]],'#5a4632',{w:.7}),m.shrouds.map(x=>{const y=s*(half(x)+1.9);return [box(x-.5,y-.2,x+.5,y+.2,'#4a3828',{w:.6}),many([[[x-.3,y],[x+.3,y]]],{w:.5,c:'#e8dcc0'})]})]))}),
      S.cathead?part('cathead',both(s=>{const a=[S.cathead[0]-4,s*(half(S.cathead[0]-4)-3.5)],b=[S.cathead[0]+4,s*(half(S.cathead[0])+5)];return [bar(a,b,1.3),dots([.2,.4,.6].map(t=>between(a,b,t)),{w:1.8}),many([.86,.93].map(t=>{const q=between(a,b,t);return [[q[0]-.5,q[1]],[q[0]+.5,q[1]]]}),{w:1,c:INK})]})):'',S.headPlan?part('head',S.headPlan(p,o)):'',S.gallerPlan?part('gallery',S.gallerPlan(p,o)):'',part('bowsprit',pole([S.sprit.x,0],[S.sprit.x+S.sprit.low.feet*.62,0],S.sprit.low.thick,S.sprit.low.thick*.86))]:''
    return sheet([X0*10-90,-(B+7)*10,(X1-X0)*10+(P.outside?far.head??180:60)+90,(B+7)*20+40],P.name,[
      outside,part('hull',area(out,CUT,{w:1.8})),clip(key+'deck'+id,inside,[area(inside,PALE,{w:0}),parts]),line(inside,{w:1,close:true}),part('futtocks',fine.rim(p,inn,Math.max(p[0][0]+.5,3),p.at(-1)[0]-9)),over,S.plans[id].over?.(o,{half})??'',
      ruler(0,-B-3.4,far.ruler??100),words(side,B+4.2,'Port · Backbord',{s:12,c:FINE}),words(side,-B-4.6,'Starboard · Steuerbord',{s:12,c:FINE})])
  }

  /* ---- stern, lines, bow ---- */
  function ends(o={}){
    const {key='e'}=o,gap=B*2+22,mid=gap,right=gap*2,xs=S.stations,mi=xs.reduce((a,x,i)=>Math.abs(x-S.midship)<Math.abs(xs[a]-S.midship)?i:a,0),fr=xs.map(x=>upTo(S.section(x),S.rail(x,o)))
    const shift=(l,by)=>l.map(([y,v])=>[y+by,v]),out=[],high=Math.max(...fr.map(c=>c.at(-1)[1])),top=Math.ceil(high)
    out.push(part('bodyPlan',line([[mid-B-2,S.water],[mid+B+2,S.water]],{w:1.1,c:BLUE}),many(span(3,top,3).map(v=>[[mid-B-1,v],[mid+B+1,v]]),{w:.28,c:'#8aa3b0'}),many(span(3,B,3).flatMap(y=>[1,-1].map(s=>[[mid+s*y,-.4],[mid+s*y,top]])),{w:.28,c:'#8aa3b0'}),many([[.25,.12],[.42,.35],[.62,.62]].flatMap(([a,b])=>[1,-1].map(s=>[[mid,top*a],[mid+s*B,top*b*.6]])),{w:.5,c:RED}),line([[mid,-S.keel[2]],[mid,top+1]],{w:.5}),line([[mid-B,0],[mid-B,top],[mid+B,top],[mid+B,0]],{w:.5,close:true}),box(mid-.7,0,mid+.7,-S.keel[2],CUT),
      fr.map((c,i)=>[line(shift(i<mi?mirror(c):c,mid),{w:i===mi?2:1.1}),i===mi?line(shift(mirror(c),mid),{w:2}):''])))
    const band=(list,by,w)=>both(s=>{const e=l=>round(list.map(i=>[Math.max(.4,halfAt(fr[i],l(xs[i]))),l(xs[i])]),4).map(([y,v])=>[by+s*y,v]);return area([...e(w.high),...e(w.low).reverse()],w.f?.(o)??'#2b2724',{w:.5,o:.92})})
    const view=(list,by,id,tones)=>part(id,list.map((i,k)=>{const f=shift([...mirror(fr[i]).reverse(),...fr[i]],by);return [area(f,tones(k/(list.length-1||1)),{w:k?1:1.7}),clip(key+id+k,f,[area(square(by-B-3,S.water+.5,by+B+3,-1),{copper:'#b9764a',white:'#efe7d3',tar:'#4d443b',red:'#a5503c',green:'#5b7a5e',ice:'#7d5a38'}[S.colours(o).bottom],{w:0,o:.75})]),line(f,{w:k?.35:1})]}),many(fine.runs(list.map(i=>S.section(xs[i])),by,S.water+6,24,.5),{w:.5,c:'#8a7a5c'}),[...(S.painted?.(o)??[]),...wales].map(w=>band(list,by,w)))
    const [dark,pale]=S.tones?.(o)??[[214,187,136],[236,219,176]],tone=t=>'#'+dark.map((a,i)=>Math.round(a+(pale[i]-a)*t).toString(16).padStart(2,'0')).join('')
    out.push(view(xs.map((_,i)=>i).filter(i=>i<=mi).reverse(),0,'sternBody',tone),S.sternFace?part('sternWindows',S.sternFace(o,{key})):'',part('rudder',box(-.8,-S.keel[2],.8,S.rudder.shape[0][1],S.face?.(o).rudder??'#c9a468',{w:1.2}),S.rudder.irons.map(v=>box(-1.2,v-.2,1.2,v+.2,IRON,{w:.4}))))
    out.push(view(xs.map((_,i)=>i).filter(i=>i>=mi),right,'bowView',tone),part('stem',box(right-.7,-S.keel[2],right+.7,S.stem[0][1],S.face?.(o).stem??'#c9a468',{w:1.2})),S.bowFace?part('head',S.bowFace(right,o)):'',S.hawse?part('hawse',both(s=>S.hawse.map(([x,v],i)=>[ring(right+s*(2.2+i*2.1),v,.85,{w:.9,c:ELM}),ring(right+s*(2.2+i*2.1),v,.6,{f:'#1d1713',w:1.3})]))):'',S.cathead?part('cathead',both(s=>area([[right+s*(B*.36),S.cathead[1]-3],[right+s*(B*.68),S.cathead[1]+.6],[right+s*(B*.71),S.cathead[1]-.6],[right+s*(B*.42),S.cathead[1]-4.2]],S.face?.(o).cathead??OAK))):'',part('bowsprit',ring(right,R.onSprit(S.sprit.low.feet*(S.sprit.seen??.3))[1],S.sprit.low.thick/24,{f:'#e3c48d',w:1.4}),ring(right,R.onSprit(S.sprit.low.feet*(S.sprit.seen??.3))[1],S.sprit.low.thick/70,{w:.8})))
    out.push(water(-B-3,B+3),water(right-B-3,right+B+3),ruler(-15,-S.keel[2]-2,30))
    const h=far.end??far.top
    return sheet([-(B+7)*10,-h*10,(gap*2+B*2+14)*10,h*10+80],'Stern, body plan and bow',out)
  }
  /** Places for the cross-section: x of every fixture, the middle of rooms and hatches, ports and masts. */
  function cuts(o={}){
    const map={},put=(id,x)=>{if(x>=reach[0]&&x<=reach[1])map[id]??=Math.round(x*2)/2}
    for(const q of S.fixtures??[])put(q.id,q.at??(q.kind==='stove'?q.x+3*(q.k??1):q.kind==='hearth'?q.x+q.l/2:q.x??q.x0+4))
    for(const r of S.rooms)put(r.id,(r.x0+r.x1)/2)
    for(const h of S.hatches)put(h.id??'ladder',(h.x0+h.x1)/2)
    for(const b of S.batteries)put(b.id,b.ports[Math.floor(b.ports.length/2)]+b.w/2)
    for(const [k,m] of Object.entries(rigOf(o))){put(k+'Mast',m.x);if(m.shrouds)put(k+'Shrouds',m.shrouds[2]??m.shrouds[0])}
    for(const q of S.decks)put(q.id,(q.from+q.to)/2)
    for(const id of ['hull','futtocks','wales','keel','keelson','pillars','rail'])put(id,S.midship)
    if(S.boats)put('boats',S.boats[0].x+S.boats[0].l/2)
    return {...map,...S.cuts}
  }
  return {S,side,long,cross,deckPlan,ends,reach,cuts,R,z,under,anchorAt,cannonCross:(...a)=>metal(cannonCross(...a),a[6]),frame:[X0*10-80,(X1-X0)*10+(far.head??180)+80,-(far.top+2)*10,(far.top+2)*10+95]}
}
