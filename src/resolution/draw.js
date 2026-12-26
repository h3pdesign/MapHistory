import {ink,areas,square,arc,dots,bar,INK,n,at,px,d,line,area,many,box,ring,words,part,clip,sheet,span,cutLine,between,ruler,noise,seaLine,man,FINE,CUT,WOOD,PALE,DARK,RED,ROPE,BLUE,IRON,pole,block,rope} from './pen.js'
import * as fine from './detail.js'
import {feet,fx,fz,lowerX,platformX,upperX,lines,lineAt,railAt,section,halfAt,upTo,inside,resample,round,outlines,beams,ports,portSize,portFoot,masts,heels,spars,frames,reach,water,scale} from './plan.js'

/**
 * Drawings of the Resolution as SVG text, made from the measured numbers in plan.js. Ten units are one foot.
 * Whatever carries data-part can be chosen on the page. `banks` draws the ship with the round house and spar deck of spring 1772.
 */
const stem=round([[1167,178],[1163,205],[1158,238],[1155,258],[1151,280],[1146,302],[1139,322],[1130,342],[1117,361],[1102,376],[1083,386],[1062,391],[1045,392]].map(p=>px(...p)))
const cutwater=round([[1232,168],[1237,175],[1239,190],[1240,203],[1235,222],[1222,243],[1204,260],[1188,277],[1175,298],[1163,325],[1152,352],[1141,375],[1128,391],[1112,401],[1092,404]].map(p=>px(...p)))
const post=[[335.5,392],[321,236]].map(p=>px(...p))
const counter=round([[321,236],[311,230],[304,223],[299,212],[295,201],[290,183],[285,168],[279,152]].map(p=>px(...p)),4)
const keelFoot=fz(404)

function hullOutline(banks){
  const top=span(fx(283),fx(1130),.8).map(x=>[x,railAt(x,banks)])
  const taff=banks?[[266,97],[272,98],[276,110],[281,126]].map(p=>px(...p)):[[274,139],[279,138],[283,146]].map(p=>px(...p))
  return [...counter,...taff,...(banks?lines.roof:[]),...(banks?[px(507,143),px(512,151),px(516,162)]:[]),...top.filter(p=>!banks||p[0]>fx(516)),px(1142,179),px(1166,176),...stem,px(337,392),...post]
}

/* ---- rigging ---- */
const rig={
  main:{x:masts.main,heel:heels.main,low:spars.main,head:10,top:spars.mainTop,topHead:5.4,gallant:spars.mainGallant,pole:7,yards:[['mainYard',spars.mainYard],['mainTopYard',spars.mainTopYard],['mainGallantYard',spars.mainGallantYard]],shrouds:[568,582,595,607,620,633,645,656],stays:[541,556,678],eye:190},
  fore:{x:masts.fore,heel:heels.fore,low:spars.fore,head:9.4,top:spars.foreTop,topHead:5.2,gallant:spars.foreGallant,pole:6.5,yards:[['foreYard',spars.foreYard],['foreTopYard',spars.foreTopYard],['foreGallantYard',spars.foreGallantYard]],shrouds:[936,950,963,978,994,1009,1024],stays:[911,921],eye:197.5},
  mizzen:{x:masts.mizzen,heel:heels.mizzen,low:spars.mizzen,head:7.5,top:spars.mizzenTop,topHead:3.4,gallant:null,pole:7,yards:[['crossjack',spars.crossjack],['mizzenTopYard',spars.mizzenTopYard]],shrouds:[404,417,431,442,456],stays:[375],eye:158}}
for(const m of Object.values(rig)){
  m.cap=m.heel+m.low.feet
  m.tree=m.cap-m.head
  m.topCap=m.tree+m.top.feet
  m.topTree=m.topCap-m.topHead
  m.truck=m.gallant?m.topTree+m.gallant.feet+m.pole:m.topCap+m.pole
}
const slope=Math.atan2(42,97)
const sprit={x:fx(1058),z:fz(236)}
sprit.end=[sprit.x+spars.bowsprit.feet*Math.cos(slope),sprit.z+spars.bowsprit.feet*Math.sin(slope)]
const onSprit=(feet,over=0)=>[sprit.x+feet*Math.cos(slope)-over*Math.sin(slope),sprit.z+feet*Math.sin(slope)+over*Math.cos(slope)]
export const boomEnd=onSprit(30+spars.jibboom.feet,1.9)
const yardHeights=m=>m.gallant?[m.tree-2.2,m.topTree-1.6,m.truck-m.pole-1.2]:[m.tree-2.2,m.topTree-1.6]
function yard(m,z,s){
  const h=s.feet/2,t=s.thick/24
  return area([[m.x-h,z-t*.35],[m.x-h,z+t*.35],[m.x-h*.3,z+t],[m.x+h*.3,z+t],[m.x+h,z+t*.35],[m.x+h,z-t*.35],[m.x+h*.3,z-t],[m.x-h*.3,z-t]],'#6b4a2b',{w:.7})
}
function lowerShrouds(m,banks){
  const lift=m===rig.mizzen&&!banks?18:0,z=fz(m.eye+lift),place=v=>fx(v),eyes=m.shrouds.map(place),head=[m.x,m.tree+.6]
  const rows=span(z+3.4,m.tree-2.4,1.25),step=(e,h)=>e+(head[0]-e)*(h-z)/(head[1]-z)
  const foot=v=>lineAt(lines.waleTop,v)+ (m===rig.mizzen?5:2.2)
  return [
    eyes.map(x=>rope([x,z+2],head,1.5)),
    many(rows.map(h=>[[step(eyes[0],h),h],[step(eyes.at(-1),h),h]]),{w:.55,c:ROPE}),
    m.stays.map(place).map(x=>[rope([x,z+1.4],[m.x,(m===rig.mizzen?m.topTree:m.topTree)+.4],1),ring(x,z,.34,{f:'#4a3828'})]),
    eyes.map(x=>[fine.deadeyes(x,z)]),
    line([[eyes[0]-.6,z+2.75],[eyes.at(-1)+.6,z+2.75]],{w:1.3,c:'#8a6234'}),dots(rows.flatMap(h=>eyes.map(e=>[step(e,h),h])),{w:1.5,c:ROPE}),
    // Chain plates down to the side.
    [...eyes,...(m===rig.main?[fx(678)]:[])].map(x=>fine.chains(x,z,m===rig.mizzen?z-3.4:foot(x)+1.5,m.x-x>0?(m.x-x)*.09:0)),
    box(eyes[0]-2.6,z-.55,eyes.at(-1)+(m===rig.main?4.3:1.4),z-.95,'#5a4632',{w:.8}),dots(eyes.map(x=>[x+.9,z-.75]),{w:1.3,c:'#d8d4c8'})]
}
function mast(m){
  const parts=[pole([m.x,m.heel+18],[m.x,m.cap],m.low.thick,m.low.thick*.8)]
  // Rope wooldings on the lower mast.
  parts.push(many(span(m.tree-26,m.tree-4,4.4).flatMap(z=>[0,.22,.44].map(o=>[[m.x-.78,z+o],[m.x+.78,z+o]])),{w:1.1,c:'#5c4a33'}))
  parts.push(pole([m.x+.95,m.tree-.6],[m.x+.95,m.topCap],m.top.thick))
  if(m.gallant)parts.push(pole([m.x+1.6,m.topTree-.5],[m.x+1.6,m.truck],m.gallant.thick,3))
  else parts.push(pole([m.x+1.3,m.topTree],[m.x+1.3,m.truck],6,2.5))
  const end=m.gallant?1.6:1.3
  parts.push(box(m.x-.9,m.cap-.9,m.x+1.7,m.cap,'#5a4632'),box(m.x-.6,m.topCap-.6,m.x+2.1,m.topCap,'#5a4632'))
  parts.push(ring(m.x+end,m.truck+.25,.35,{f:'#c9a24a'}))
  return [...parts,fine.mastWork(m)]
}
const top=m=>{
  const w=m===rig.mizzen?4.4:6.4
  return [area([[m.x-w,m.tree+.45],[m.x+w,m.tree+.45],[m.x+w*.86,m.tree-.15],[m.x-w*.86,m.tree-.15]],'#8a6a42'),line([[m.x-w,m.tree+.45],[m.x-w,m.tree+3.4],[m.x+1,m.tree+3.4]],{w:.7}),
    // Futtock shrouds below the top and topmast shrouds above it.
    [-.85,-.55,-.25].map(k=>[rope([m.x+w*k,m.tree],[m.x-.2,m.tree-3.6],.8),rope([m.x+w*k,m.tree+1.1],[m.x+.95,m.topTree],1),ring(m.x+w*k,m.tree+.95,.27,{f:'#4a3828'})]),
    many(span(m.tree+2.6,m.topTree-1.6,1.25).map(h=>{
      const t=(h-m.tree-1.1)/(m.topTree-m.tree-1.1),e=k=>m.x+w*k+(.95-w*k)*t
      return [[e(-.85),h],[e(-.25),h]]
    }),{w:.5,c:ROPE}),
    area([[m.x-2.2,m.topTree+.2],[m.x+3.4,m.topTree+.2],[m.x+2.6,m.topTree-.3],[m.x-1.4,m.topTree-.3]],'#8a6a42',{w:.7}),fine.topWork(m,w)]
}
function stays(){
  const {main,fore,mizzen}=rig,end=boomEnd
  return [
    rope([fore.x,fore.tree+1],onSprit(27),1.9),rope([fore.x,fore.tree+2],onSprit(24),1.3),
    rope([main.x,main.tree+1],[fx(1062),fz(188)],2.2),rope([main.x,main.tree+2.4],[fx(1035),fz(186)],1.4),
    rope([mizzen.x,mizzen.tree+1],[main.x,fz(170)],1.4),
    rope([fore.x+.9,fore.topTree+.6],onSprit(44),1.3),rope([fore.x+1.6,fore.truck-fore.pole],end,.8),rope([fore.x+.9,fore.topTree+.2],[end[0]-1.2,end[1]-.4],.9),
    rope([main.x+.9,main.topTree+.6],[fore.x,fore.tree+.4],1.2),rope([main.x+1.6,main.truck-main.pole],[fore.x+.9,fore.topTree+.5],.8),
    rope([mizzen.x+.9,mizzen.topTree+.5],[main.x,main.tree-.4],.9),
    rope([mizzen.x+1.3,mizzen.truck-1],[main.x+.9,main.topTree],.6),
    // Bobstays and martingale side of the head.
    rope(onSprit(36,-.9),px(1229,214),1.6),rope(onSprit(40,-.9),px(1236,205),1.4),
    rope([main.x-.2,main.topTree],[fx(541),fz(188)],.8),rope([main.x+1,main.truck-main.pole],[fx(530),fz(180)],.6),rope([fore.x+1,fore.truck-fore.pole],[fx(905),fz(196)],.6)]
}
function running(set){
  return [...Object.values(rig).flatMap(m=>{
    const zs=yardHeights(m)
    return m.yards.flatMap(([,s],i)=>{
      const h=s.feet/2-.7,z=zs[i],up=i===0?m.cap-.4:i===1?m.topCap-.3:m.truck-1.4
      return [-1,1].flatMap(k=>[rope([m.x+k*h,z+.2],[m.x+.4,up],.5),block(m.x+k*h,z-.1,.3),
        // Foot ropes.
        rope([m.x+k*h,z],[m.x+k*1.2,z-.3],.45,2.2)])
    })
  }),fine.gear(rig,yardHeights,{set,rail:x=>railAt(x,false)})]
}
const SAIL='#f7f1e1'
function cloth(id,points,{bulge=0,seam=2,reefs=0,c=SAIL}={}){
  // points: head aft, head fore, foot fore, foot aft
  const [a,b,e,f]=points,q=(p,r,k)=>[(p[0]+r[0])/2+k[0],(p[1]+r[1])/2+k[1]]
  const shape=`M${at(a)}L${at(b)}Q${at(q(b,e,[-bulge*.3,0]))} ${at(e)}Q${at(q(e,f,[0,bulge]))} ${at(f)}Q${at(q(f,a,[bulge*.3,0]))} ${at(a)}Z`
  const count=Math.max(3,Math.round(Math.abs(b[0]-a[0])/seam)),seams=span(1,count-1,1).map(i=>[between(a,b,i/count),between(f,e,i/count)])
  const bands=span(1,reefs,1).map(i=>[between(a,f,i*.11),between(b,e,i*.11)])
  return `<clipPath id="${id}"><path d="${shape}"/></clipPath><path d="${shape}" fill="${c}" fill-opacity=".93" stroke="${INK}" stroke-width="1"/><g clip-path="url(#${id})">${many(seams,{w:.45,c:'#b9aa8a'})}${many(bands,{w:1.5,c:'#cdbf9f'})}${bands.map(([l,r])=>many(span(1,count*2-1,1).map(i=>{const p=between(l,r,i/count/2);return [[p[0],p[1]+.35],[p[0],p[1]-.7]]}),{w:.5,c:'#7d6c50'})).join('')}</g>`
}
function sails(key){
  const out=[]
  for(const [name,m] of Object.entries(rig)){
    const z=yardHeights(m),half=m.yards.map(y=>y[1].feet/2-1.3),low=name==='main'?fz(150):fz(146)
    if(name!=='mizzen')out.push([name+'Course',cloth(key+name+0,[[m.x-half[0],z[0]-.5],[m.x+half[0],z[0]-.5],[m.x+half[0]*.93,low],[m.x-half[0]*.93,low]],{bulge:1.6,reefs:1})])
    out.push([name+'Topsail',cloth(key+name+1,[[m.x-half[1]*.84,z[1]-.5],[m.x+half[1]*.84,z[1]-.5],[m.x+half[0]*.95,z[0]+.8],[m.x-half[0]*.95,z[0]+.8]],{bulge:2,reefs:name==='mizzen'?2:3})])
    if(m.gallant)out.push([name+'Gallant',cloth(key+name+2,[[m.x-half[2]*.86,z[2]-.4],[m.x+half[2]*.86,z[2]-.4],[m.x+half[1]*.92,z[1]+.7],[m.x-half[1]*.92,z[1]+.7]],{bulge:1.4})])
  }
  return out
}
const GAFF_AT=rig.mizzen.tree-4.4,gaffEnd=[rig.mizzen.x-1-spars.gaff.feet*Math.cos(.62),GAFF_AT+spars.gaff.feet*Math.sin(.62)]
const mizzenSail=(key,banks)=>cloth(key+'mizzen',[[gaffEnd[0]+.7,gaffEnd[1]-.8],[rig.mizzen.x-1,GAFF_AT-.6],[rig.mizzen.x-1.1,banks?fz(98):fz(136)],[fx(296),banks?fz(92):fz(130)]],{bulge:1.2,reefs:0})
const triangle=(key,a,b,c)=>{
  const shape=`M${at(a)}Q${at([(a[0]+b[0])/2+.3,(a[1]+b[1])/2-.6])} ${at(b)}Q${at([(b[0]+c[0])/2,(b[1]+c[1])/2+1.4])} ${at(c)}Q${at([(a[0]+c[0])/2+.8,(a[1]+c[1])/2])} ${at(a)}Z`
  return `<clipPath id="${key}"><path d="${shape}"/></clipPath><path d="${shape}" fill="${SAIL}" fill-opacity=".9" stroke="${INK}" stroke-width="1"/><g clip-path="url(#${key})">${many(span(-10,50,2).map(i=>[between(c,a,i/40-.3).map((v,k)=>v+(k?-i*.2:0)),between(c,a,i/40-.3).map((v,k)=>v+(k?-i*.2-14:34))]),{w:.45,c:'#b9aa8a'})}</g>`
}
function ensign(banks){
  const [x,z]=px(270,banks?98:138),h=z+20,cross=[]
  // Red ensign with the union flag used until 1801: without the red saltire.
  cross.push(area([[x-3,h-1],[x-19,h-3.2],[x-18.4,h-12.6],[x-2.4,h-10.4]],'#b5232b',{w:.9}))
  const o=[x-3,h-1],u=[-7.4,-1],v=[.3,-4.8],p=(a,b)=>[o[0]+u[0]*a+v[0]*b,o[1]+u[1]*a+v[1]*b]
  cross.push(area([p(0,0),p(1,0),p(1,1),p(0,1)],'#2a4a86',{w:.4}),many([[p(0,0),p(1,1)],[p(1,0),p(0,1)]],{w:4.6,c:'#fff'}),many([[p(.5,0),p(.5,1)],[p(0,.5),p(1,.5)]],{w:13,c:'#fff'}),many([[p(.5,0),p(.5,1)],[p(0,.5),p(1,.5)]],{w:7.5,c:'#b5232b'}))
  return [pole([x+.5,z-1],[x-3.4,h+1.4],7,4),cross]
}

/* ---- side view ---- */
/** Carries a line of the side on in its last direction as far as the stem. */
const onward=points=>{const [a,b]=points.slice(-2);return [...points,[112,b[1]+(b[1]-a[1])/(b[0]-a[0])*(112-b[0])]]}
const strakes=(a,b,count,from,to)=>span(1,count-1,1).map(i=>span(from,to,1.5).map(x=>[x,a(x)+(b(x)-a(x))*i/count]))
/** Twelve guns for sixteen ports: here the foremost and aftermost port of each side stay shut, because no record names the empty ones. */
const armed=ports.slice(1,-1)
function gunPort(x,open=armed.includes(x)){
  const z=portFoot(x),s=portSize
  if(!open)return [box(x,z,x+s,z+1.95,'#cfae76',{w:1.3}),many([[[x+.5,z+1.9],[x+.5,z+1]],[[x+s-.5,z+1.9],[x+s-.5,z+1]]],{w:1.6,c:IRON})]
  return [box(x,z,x+s,z+1.95,'#1d1713',{w:1.1}),[area([[x-.05,z+1.95],[x+s+.05,z+1.95],[x+s-.05,z+2.85],[x+.05,z+2.85]],RED,{w:.8}),ring(x+s/2,z+.85,.38,{f:IRON}),ring(x+s/2,z+.85,.17,{f:'#111'})],fine.portLid(x,z,s)]
}
function quarterGallery(){
  const p=l=>l.map(a=>px(...a))
  return [
    area(p([[301,160],[335,164],[334,172],[350,181],[350,185],[353,213],[361,219],[354,236],[343,243],[341,250],[335,243],[322,236],[309,226],[303,210],[299,176],[298,170]]),'#d9b878'),
    area(p([[301,160],[335,164],[334,169],[301,165]]),'#8c6b3f',{w:.8}),area(p([[298,175],[350,181],[350,185],[298,179]]),'#8c6b3f',{w:.8}),area(p([[303,209],[361,218],[360,221],[302,212]]),'#8c6b3f',{w:.8}),
    area(p([[307,182],[324,185],[331,208],[314,206]]),'#cfe0e4'),area(p([[331,186],[346,188],[353,211],[338,209]]),'#cfe0e4'),
    many(p([[315,184],[322,207],[310,194],[328,196.5],[338,187],[345,210],[334,197.5],[350,199.5]]).reduce((r,v,i)=>(i%2?r.at(-1).push(v):r.push([v]),r),[]),{w:.8}),
    many([p([[309,226],[355,232]]),p([[313,230],[352,236]]),p([[322,236],[343,243]])],{w:.8})]
}
function head(){
  const p=l=>round(l.map(a=>px(...a)))
  const upper=p([[1131,190],[1137,186],[1141,196],[1149,202],[1162,204.5],[1177,203.5],[1192,199],[1206,191],[1214,183],[1217,176],[1222,173]])
  const lower=p([[1133,196],[1136,208],[1144,217],[1157,221.5],[1175,221],[1192,216],[1207,208],[1215,199],[1217,188]])
  const cheek=p([[1141,237.5],[1165,233.5],[1188,226],[1204,217],[1214,207],[1218,196]]),cheekLow=p([[1141,254],[1170,247.5],[1200,238],[1218,228.5],[1231,217],[1238,204]])
  return [
    area([...cutwater,...[...stem].filter(q=>q[1]<fz(238)).reverse(),px(1158,200),px(1190,186)],'#c9a468'),
    many([p([[1166,236],[1160,280],[1149,320],[1133,355],[1112,382],[1090,393]]),p([[1200,236],[1186,262],[1172,292],[1158,325],[1144,358],[1124,384]])],{w:.7}),
    line(cheek,{w:5.4,c:INK}),line(cheek,{w:3.6,c:'#c9a24a'}),line(cheekLow,{w:5.4,c:INK}),line(cheekLow,{w:3.6,c:'#c9a24a'}),
    [[1159,204,1159,221],[1175,203.5,1175,227],[1190,199.5,1190,222],[1204,192,1204,215]].map(([a,b,x,y])=>line([px(a,b),px(x,y)],{w:3.2,c:'#8c6b3f'})),
    many([p([[1160,214],[1176,211],[1191,206],[1205,199],[1215,190]])],{w:1.5,c:'#6b5130'}),
    line(lower,{w:4.6,c:INK}),line(lower,{w:3,c:'#c9a24a'}),line(upper,{w:4.6,c:INK}),line(upper,{w:3,c:'#c9a24a'}),
    // The plan ends the head in a plain scroll.
    ring(...px(1221,176),.75,{f:'#c9a24a',w:1.1}),ring(...px(1221,176),.32,{w:.9})]
}
const cathead=()=>[area([[1122,181],[1140,160],[1147,159.5],[1149,166],[1142,175],[1131,184]].map(p=>px(...p)),'#a98250'),line([px(1141,160),px(1142,167),px(1149,166)],{w:.8})]
function anchor(){
  const [x,z]=px(1101,186)
  const crown=[x-11.4,z-1],arm=k=>round([[crown[0],crown[1]],[crown[0]+.5,crown[1]+k*2.1],[crown[0]+2.4,crown[1]+k*4]],5)
  return [line([[x+.4,z+.3],crown],{w:6,c:INK}),line([[x+.4,z+.3],crown],{w:4,c:IRON}),...[1,-1].flatMap(k=>[line(arm(k),{w:7,c:INK}),line(arm(k),{w:5,c:IRON}),area([[crown[0]+1.1,crown[1]+k*3],[crown[0]+3.4,crown[1]+k*3.2],[crown[0]+2.5,crown[1]+k*4.5]],IRON,{w:.8})]),
    area([[x-.9,z+3.6],[x-.2,z+3.6],[x+.2,z],[x-.2,z-3.6],[x-.9,z-3.6],[x-1.2,z]],'#8a6234'),many([2.2,1,-1,-2.2].map(k=>[[x-1.1,z+k],[x,z+k]]),{w:1.4,c:IRON}),ring(x+1.1,z+.4,.65,{w:1.8,c:IRON})]
}
export function side({banks=false,sail=true,key='s'}={}){
  const hull=hullOutline(banks),rail=x=>railAt(x,banks),low=x=>lineAt(lines.waleFoot,x),topW=x=>lineAt(lines.waleTop,x),keel=()=>0,strakeLine=onward(lines.strake),sheer=x=>topW(x)+(lineAt(strakeLine,x)-topW(x))*1.9
  const shrouds=[['mainShrouds',rig.main],['foreShrouds',rig.fore],['mizzenShrouds',rig.mizzen]],set=sail?sails(key):[]
  const skin=clip(key+'hull',hull,[
    area([[-9,-2],[125,-2],[125,45],[-9,45]],WOOD,{w:0}),
    // White stuff over wooden sheathing below the water line.
    area([...span(-1,112,1.5).map(x=>[x,Math.min(low(x)-.2,water+.4)]),[112,-2],[-1,-2]],'#efe7d3',{w:0}),
    many(strakes(low,keel,15,-1,112),{w:.45,c:'#a89a80'}),
    many(strakes(topW,sheer,16,-7,112),{w:.45,c:'#9a7b4f'}),
    // Butts of the planks, shifted from row to row.
    many(span(0,14,1).flatMap(r=>span(3+(r*7)%22,108,22).map(x=>{const a=topW(x),b=sheer(x);return [[x,a+(b-a)*r/16],[x,a+(b-a)*(r+1)/16]]})),{w:.45,c:'#9a7b4f'}),
    many(span(0,14,1).flatMap(r=>span(5+(r*9)%24,108,24).map(x=>[[x,low(x)*(1-r/15)],[x,low(x)*(1-(r+1)/15)]])),{w:.45,c:'#a89a80'}),
    fine.nails(topW,sheer,16,-5,108,'#8a6b40'),fine.nails(low,keel,15,2,107,'#a89a80'),fine.sheathing(low,15),
    area([...span(-1,112,1.5).map(x=>[x,topW(x)]),...span(-1,112,1.5).reverse().map(x=>[x,low(x)])],'#2b2724',{w:1}),
    many(strakes(topW,low,4,-1,112),{w:.6,c:'#57504a'}),fine.nails(low,topW,4,1,107,'#8d857c'),many(span(0,3,1).flatMap(r=>span(6+(r*11)%23,106,23).map(x=>{const a=topW(x),b=low(x);return [[x,a+(b-a)*r/4],[x,a+(b-a)*(r+1)/4]]})),{w:.5,c:'#8d857c'}),
    line(onward(lines.moulding),{w:3,c:'#3a2f26'}),line(onward(lines.moulding).map(([x,z])=>[x,z+.32]),{w:1,c:'#d9bd7f'}),line(onward(lines.strake),{w:2.2,c:'#3a2f26'}),
    line(span(-6,112,1.5).map(x=>[x,rail(x)-.35]),{w:3.4,c:'#3a2f26'}),line(span(-6,112,1.5).map(x=>[x,rail(x)-.95]),{w:.9,c:'#d9bd7f'}),
    banks?line(lines.railAfter.map(p=>p),{w:.8,c:'#7d6c50',dash:'4 3'}):'',
    `<path d="${d([...span(-1,112,2).map(x=>[x,low(x)-3]),[112,-2],[-1,-2]],true)}" fill="#2b241c" opacity=".06"/>`,
    `<path d="${d([...span(-1,112,2).map(x=>[x,5]),[112,-2],[-1,-2]],true)}" fill="#2b241c" opacity=".07"/>`])
  const rudder=area([[321,234],[336.5,403],[302,403],[303,283],[310,272],[311,254],[313,250],[312,234]].map(p=>px(...p)),'#c9a468')
  const back=[
    part('ensign',ensign(banks)),part('lantern',fine.lantern(...px(banks?262:270,banks?96:134))),part('stays',stays()),
    ...['mizzen','main','fore'].map(k=>part(k+'Mast',mast(rig[k]),top(rig[k]))),
    part('bowsprit',pole(onSprit(9),onSprit(spars.bowsprit.feet),spars.bowsprit.thick,15),pole(onSprit(30,1.9),boomEnd,spars.jibboom.thick,6),box(...onSprit(43.8,-.9),...onSprit(45.4,3.1),'#5a4632'),many([onSprit(17),onSprit(23),onSprit(29)].map(p=>[[p[0]-.45,p[1]+1],[p[0]+.45,p[1]-1]]),{w:3,c:'#5c4a33'}),fine.spritWork(onSprit,boomEnd,spars.bowsprit.thick)),
    part('spritsailYard',pole([onSprit(38)[0]-3,onSprit(38)[1]-1.2],[onSprit(38)[0]+3,onSprit(38)[1]-1.2],10,10,'#6b4a2b'),ring(onSprit(38)[0],onSprit(38)[1]-1.2,.55,{f:'#6b4a2b',w:.8}),ring(onSprit(38)[0],onSprit(38)[1]-1.2,.34,{w:.4,c:'#c9a56b'}))]
  const yards=Object.values(rig).flatMap(m=>m.yards.map(([id,s],i)=>part(id,yard(m,yardHeights(m)[i],s),fine.yardWork(m,yardHeights(m)[i],s,i,sail)))),studding=part('booms',[rig.main,rig.fore].flatMap(m=>[0,1].map(i=>fine.booms(m,yardHeights(m)[i],m.yards[i][1])))),gaff=part('gaff',pole([rig.mizzen.x-.9,GAFF_AT],gaffEnd,spars.gaff.thick,5.5,'#6b4a2b'),rope(gaffEnd,[rig.mizzen.x,rig.mizzen.cap],.7),rope(between(gaffEnd,[rig.mizzen.x,GAFF_AT],.45),[rig.mizzen.x,rig.mizzen.cap-1],.7))
  const fenders=[744,757].map(v=>area([[v,banks?184:213],[v+3,banks?184:213],[v+3,285],[v,285]].map(p=>px(...p)),'#7a5a35',{w:.7}))
  const heads=[...(banks?[764,780,838,865,910]:[]),948,975,997,1010,1038,1050,1083,1094,1111].map(v=>{const x=fx(v);return box(x-.3,rail(x)-.05,x+.3,rail(x)+.85,'#a98250',{w:.8})})
  const poop=!banks?'':part('roundhouse',area([...lines.roof,px(507,143),px(512,151),px(516,162),...lines.railBefore.filter(p=>p[0]<fx(516)).reverse()],'#d9bb84'),
    many(span(1,4,1).map(i=>lines.roof.map(([x,z])=>[x,z-(z-rail(x))*i/5])),{w:.5,c:'#9a7b4f'}),line(lines.roof,{w:3,c:'#3a2f26'}),
    line([px(277,107),px(400,114.5),px(503,120)],{w:2.6,c:'#8c6b3f'}),[318,362,407,455,502].map(v=>line([[fx(v),lineAt(lines.roof,fx(v))],[fx(v),lineAt(lines.roof,fx(v))+2.55]],{w:1.8,c:'#8c6b3f'})))
  const spar=!banks?'':part('sparDeck',line([px(699,167),px(790,169),px(927,171)],{w:2.4,c:'#8c6b3f'}),[702,732,792,850,917].map(v=>line([[fx(v),rail(fx(v))],[fx(v),fz(169)]],{w:1.8,c:'#8c6b3f'})))
  const boat=banks?'':part('boats',(()=>{const x=fx(760),z=fz(205);return area(round([[x,z+1.9],[x+2,z-.6],[x+7,z-1.2],[x+15,z-1],[x+18.5,z+.4],[x+20,z+2.6],[x+13,z+1.7],[x+6,z+1.5]],4),'#e9dcc0',{w:.9})})(),fine.boatSide(fx(760),fz(205),20))
  return sheet([-290,-1400,1940,1530],'HMS Resolution',[
    seaLine(-28,166),back,
    set.map(([id,s])=>part(id,s)),sail?[part('mizzenSail',mizzenSail(key,banks),fine.brails([rig.mizzen.x-1,GAFF_AT],gaffEnd,rig.mizzen.x,banks?fz(95):fz(133))),part('jib',triangle(key+'jib',[rig.fore.x+5,rig.fore.topTree-7],[boomEnd[0]-3.4,boomEnd[1]+1.2],[rig.fore.x+12,fz(118)]),fine.hanks([rig.fore.x+5,rig.fore.topTree-7],[boomEnd[0]-3.4,boomEnd[1]+1.2],[[rig.fore.x+12,fz(118)],[rig.fore.x+5,fz(180)]])),part('stagsail',triangle(key+'stay',[rig.fore.x+4,rig.fore.tree+15],[onSprit(41)[0],onSprit(41)[1]+3],[rig.fore.x+7,fz(140)]),fine.hanks([rig.fore.x+4,rig.fore.tree+15],[onSprit(41)[0],onSprit(41)[1]+3],[[rig.fore.x+7,fz(140)],[rig.fore.x+2,fz(182)]]))]:'',
    studding,yards,gaff,part('lines',running(sail)),boat,spar,
    part('rudder',rudder,fine.rudderWork()),part('keel',area([px(302,392),px(1112,392),px(1098,404),px(302,404)],'#a98250'),many([[px(302,400),px(1100,400)]],{w:.8})),
    part('head',head(),fine.headWork()),part('hull',skin,line(hull,{w:1.8,close:true})),poop,part('wales',area([...span(fx(332),fx(1152),2).map(x=>[x,topW(x)]),...span(fx(338),fx(1150),2).reverse().map(x=>[x,low(x)])],'#2b2724',{w:1,o:.001})),
    part('fenders',fenders),part('steps',fine.steps(fx(727),rail(fx(727)),topW(fx(727))+.4)),part('ports',ports.map(x=>gunPort(x))),part('scuttles',span(0,6,1).map(i=>{const x=lowerX(545+i*52);return x<fx(700)?box(x,topW(x)+.85,x+.8,topW(x)+1.55,'#33444c',{w:.6}):''})),
    part('gallery',quarterGallery(),fine.galleryWork()),shrouds.map(([id,m])=>part(id,lowerShrouds(m,banks))),part('timberheads',heads),part('marks',fine.marks(z=>[stem.find(p=>p[1]<z)?.[0]-1.7,z],z=>[post[0][0]+(post[1][0]-post[0][0])*(z-post[0][1])/(post[1][1]-post[0][1])+1,z])),part('hawse',fine.hawse([px(1126,226),px(1141,225)])),part('anchor',anchor(),fine.anchorWork(...px(1101,186)),fine.cable(round([[px(1101,186)[0]+1.1,px(1101,186)[1]+.4],[px(1101,186)[0]+2.6,px(1101,186)[1]-2.2],px(1141,224)],8),.42)),part('cathead',cathead(),dots([px(1132,176),px(1139,167),px(1145,163)],{w:1.8}),many([[px(1134,170),px(1139,176)]],{w:.5})),
    part('swivels',swivelSpots(banks).map(x=>fine.swivelGun(x,rail(x)+.35))),
    part('scale',man(-13,-5.4)),ruler(0,-5.4,100)])
}

/* ---- lengthwise section ---- */
const strip=(points,thick=.28,f=CUT)=>area([...points,...[...points].reverse().map(([x,z])=>[x,z-thick])],f,{w:.7})
const cask=(x,z,l=3.3,r=1.25)=>[area(round([[x,z+r*.8],[x+l/2,z+r],[x+l,z+r*.8]],5).concat(round([[x+l,z-r*.8],[x+l/2,z-r],[x,z-r*.8]],5)),'#b98f58',{w:.7}),many([.08,.27,.73,.92].map(t=>{const h=r*(.8+.2*Math.sin(Math.PI*t));return [[x+l*t,z+h],[x+l*t,z-h]]}),{w:1.1,c:'#4a3f35'}),many([-.45,0,.45].map(k=>[[x+.05,z+r*k],[x+l-.05,z+r*k]]),{w:.4,c:'#7d5c33'})]
const sack=(x,z)=>area(round([[x,z],[x-.1,z+1],[x+.5,z+1.7],[x+1.3,z+1.6],[x+1.7,z+.9],[x+1.5,z]],4),'#d8c7a0',{w:.7})
const rolled=(x,z,l)=>[box(x,z,x+l,z+.9,'#efe6d0',{w:.7}),many([.25,.5,.75].map(t=>[[x+l*t,z],[x+l*t,z+.9]]),{w:.8})]
const coil=(x,z,r=1.5)=>span(0,3,1).map(i=>area(round([[x-r,z+i*.42],[x,z+i*.42-.1],[x+r,z+i*.42],[x+r,z+i*.42+.36],[x,z+i*.42+.28],[x-r,z+i*.42+.36]],3),'#a58a5c',{w:.5}))
const wall=(x,a,b)=>area([[x-.1,a],[x+.1,a],[x+.1,b],[x-.1,b]],'#7a5a35',{w:.5})
const room=(x0,x1,floor,ceiling,f)=>area([...cutLine(floor,x0,x1),...cutLine(ceiling,x0,x1).reverse().map(([x,z])=>[x,z-1.05])],f,{w:0,o:.75})
const gun=(x,z)=>[ring(x,z+1.35,.42,{f:IRON}),box(x-.75,z+.25,x+.75,z+.95,'#8c5a2b',{w:.7}),ring(x-.55,z+.28,.28,{f:'#6d4522',w:.6}),ring(x+.55,z+.28,.28,{f:'#6d4522',w:.6}),fine.gunBack(x,z)]
export function long({banks=false,key='l'}={}){
  const hull=hullOutline(banks),L=lines,deckAt=(l,x)=>lineAt(l,x)
  const aftDecks=banks?[...L.quarterDeck,...L.sparDeck.slice(1),...L.forecastle.slice(1)]:null
  const inner=[...L.floor.map(p=>p)]
  const under=(l,x)=>deckAt(l,x)-1.05
  const step=(x,from,to)=>[line([[x,from],[x+3.4,to]],{w:1.5,c:'#7a5a35'}),line([[x+.8,from],[x+4.2,to]],{w:1.5,c:'#7a5a35'}),many(span(1,7,1).map(i=>[[x+3.4*i/8,from+(to-from)*i/8],[x+.8+3.4*i/8,from+(to-from)*i/8]]),{w:1.2,c:'#7a5a35'})]
  const beamRow=(l,xs)=>xs.map(x=>box(x-.42,deckAt(l,x)-.28,x+.42,deckAt(l,x)-1.05,'#cba06a',{w:.6}))
  const G=L.gunDeck,D=L.lowerDeck,Q=L.quarterDeck,F=L.floor,R=L.roof
  const xs=v=>fx(v),hold=[]
  // Casks in tiers on shingle ballast, bung up and lengthwise as in the navy.
  for(const [a,b] of [[590,656],[730,1036]])for(let tier=0;tier<3;tier++)for(let x=xs(a)+.4+tier*1.6;x<xs(b)-3.5;x+=3.5){
    const z=deckAt(F,x+1.6)+2.1+tier*2.35
    if(z+1.3<under(D,x)-1.1&&!(tier===2&&x>xs(850)))hold.push(cask(x,z))
  }
  const open=[[654,702],[840,912],[967,1004]].map(q=>q.map(lowerX))
  const guns=armed.map(x=>gun(x+1,deckAt(G,x+1)))
  const hammocks=span(lowerX(925),lowerX(1035),5.6).map(x=>[line([[x,under(D,x)*0+under(G,x)-.2],[x+.6,under(G,x)-1.6],[x+4.4,under(G,x)-1.6],[x+5,under(G,x)-.2]],{w:.7,c:ROPE}),area(round([[x+.6,under(G,x)-1.6],[x+2.5,under(G,x)-2.6],[x+4.4,under(G,x)-1.6],[x+2.5,under(G,x)-1.9]],4),'#e7dcc2',{w:.6})])
  const capX=upperX(627),wheelX=upperX(538)
  const capstan=[pole([capX,deckAt(G,capX)],[capX,deckAt(Q,capX)+3.2],13,13),area([[capX-1.1,deckAt(Q,capX)+.1],[capX+1.1,deckAt(Q,capX)+.1],[capX+.7,deckAt(Q,capX)+2.9],[capX-.7,deckAt(Q,capX)+2.9]],'#a98250'),box(capX-1.75,deckAt(Q,capX)+2.9,capX+1.75,deckAt(Q,capX)+4,'#8a6234'),many([-1.2,-.4,.4,1.2].map(o=>[[capX+o,deckAt(Q,capX)+3.25],[capX+o,deckAt(Q,capX)+3.65]]),{w:3,c:DARK})]
  const zq=deckAt(Q,wheelX),wheel=[ring(wheelX,zq+2.7,.35,{f:'#8a6234'}),line([[wheelX-.9,zq],[wheelX-.6,zq+2.7]],{w:2,c:'#7a5a35'}),line([[wheelX+.9,zq],[wheelX+.6,zq+2.7]],{w:2,c:'#7a5a35'}),line([[wheelX-1.05,zq+.55],[wheelX-1.05,zq+4.85]],{w:3,c:'#8a6234'}),line([[wheelX+1.05,zq+.55],[wheelX+1.05,zq+4.85]],{w:3,c:'#8a6234'})]
  const tillerZ=deckAt(G,xs(322))+1.1,rope1=[line([px(320,238),[xs(322),tillerZ]],{w:4,c:'#8a6234'}),line([[xs(319),tillerZ],[xs(400),tillerZ-.05]],{w:3.4,c:'#8a6234'})]
  const pumpX=xs(711),pumps=[line([[pumpX-.45,deckAt(G,pumpX)-.6],[pumpX-.45,fz(377)]],{w:3,c:'#8a6234'}),line([[pumpX+.45,deckAt(G,pumpX)-.6],[pumpX+.45,fz(377)]],{w:3,c:'#8a6234'}),box(pumpX-1,fz(262),pumpX+1,fz(242),'#a98250'),ring(pumpX,fz(248),.75,{f:'#c9b48c'}),
    line([[xs(621),fz(251)],[xs(630),fz(251)],[xs(630),fz(258.5)],[xs(660),fz(258.5)],[xs(660),fz(251)],[xs(724),fz(251)],[xs(727),fz(259)],[xs(746),fz(259)],[xs(746),fz(251)],[xs(752),fz(251)]],{w:2.2,c:IRON})]
  const elm=xs(674),handPump=[line([[elm,fz(377)],[elm,deckAt(G,elm)+2.6]],{w:4.6,c:'#8a6234'}),line([[elm-.1,deckAt(G,elm)+2.5],[elm-3.4,deckAt(G,elm)+3.6]],{w:1.5,c:IRON})]
  const hearth=xs(973),hz=deckAt(G,hearth+3),fire=[box(hearth+.3,hz,hearth+6.4,hz+.5,'#a65b41'),box(hearth+.7,hz+.5,hearth+6,hz+3.6,IRON),box(hearth+1.1,hz+.8,hearth+2.6,hz+2.2,'#e07a32',{w:.6}),area(round([[hearth+3,hz+3.6],[hearth+3.1,hz+4.4],[hearth+4.4,hz+4.6],[hearth+5.7,hz+4.4],[hearth+5.8,hz+3.6]],3),'#b87333',{w:.8}),box(xs(987),hz+3.6,xs(993),deckAt(L.forecastle,xs(990))+2.6,'#5a5f62'),area([[xs(985),deckAt(L.forecastle,xs(990))+2.6],[xs(1000),deckAt(L.forecastle,xs(990))+2.6],[xs(998),deckAt(L.forecastle,xs(990))+3.8],[xs(987),deckAt(L.forecastle,xs(990))+3.8]],'#5a5f62')]
  const cabinEnd=xs(470),gz=x=>deckAt(G,x)
  const cabin=[room(xs(312),cabinEnd,G,Q,'#d7e3cf'),many(span(xs(330),cabinEnd-1,3).map(x=>[[x,gz(x)+.1],[x,under(Q,x)]]),{w:.4,c:'#8fa083'}),wall(cabinEnd,gz(cabinEnd),under(Q,cabinEnd)),
    // Stern windows, table with a chart, chairs and stove.
    [px(292,182),px(296,202)].reduce((a,b)=>[a,b]).length?line([px(290.5,176),px(296.5,199)],{w:3.5,c:'#9fc4cf'}):'',
    box(xs(372),gz(xs(380))+2.4,xs(412),gz(xs(380))+2.65,'#8a6234'),many([[xs(375),xs(376)],[xs(408),xs(409)]].map(([a])=>[[a,gz(a)],[a,gz(a)+2.4]]),{w:2,c:'#8a6234'}),box(xs(382),gz(xs(380))+2.65,xs(402),gz(xs(380))+2.78,'#fff',{w:.5}),box(xs(440),gz(xs(445)),xs(452),gz(xs(445))+2.6,IRON),line([[xs(446),gz(xs(445))+2.6],[xs(446),deckAt(Q,xs(446))+1.6]],{w:2.6,c:IRON})]
  const S=lowerX,cab=[[494,524,'#ecd9b0'],[524,574,'#dfe5ea'],[574,626,'#e9dfe6'],[626,674,'#e3e9d6'],[674,728,'#ecdccb'],[728,780,'#e8e4cf']],lower=cab.map(([a,b,f])=>[room(S(a),S(b),D,G,f),wall(S(b),deckAt(D,S(b)),under(G,S(b)))])
  const doors=[[548],[602],[648],[702]].map(([a])=>[box(S(a)-.95,deckAt(D,S(a)),S(a)+.95,deckAt(D,S(a))+4.7,'#c9a874',{w:.7}),ring(S(a)+.6,deckAt(D,S(a))+2.3,.09,{f:INK})])
  const P=platformX,AP=L.afterPlatform,plat=[[173,217,'#eadfbe'],[217,287,'#e4d7d0']].map(([a,b,f])=>[room(P(a),P(b),AP,D,f),wall(P(b),deckAt(AP,P(b)),under(D,P(b)))])
  const under1=[[xs(462),xs(510),'fishRoom','#cfdfe4'],[xs(510),xs(559),'spiritRoom','#e7cfa8'],[xs(559),xs(580),'shotLocker','#cdcdcb']].map(([a,b,id,f])=>part(id,area([...cutLine(F,a,b),[b,deckAt(AP,b)-.9],[a,deckAt(AP,a)-.9]],f,{w:0,o:.8}),wall(b,deckAt(F,b),deckAt(AP,b)-.9),
    id==='spiritRoom'?[0,1].map(i=>cask(a+.2+i*3.2,deckAt(F,a+2)+1.2,3,1.05)):id==='fishRoom'?[0,1].map(i=>cask(a+.5+i*2.8,deckAt(F,a+2)+1.1,2.6,.9)):span(0,3,1).flatMap(r=>span(0,4,1).map(i=>ring(a+.45+i*.45,deckAt(F,b)+.3+r*.42,.2,{f:'#33373a',w:.4})))))
  const FP=L.forePlatform,foreRooms=[
    part('magazine',room(xs(1047),xs(1092),FP,D,'#e6c1b1'),wall(xs(1047),fz(362),under(D,xs(1047))),wall(xs(1092),fz(319),under(D,xs(1092))),span(0,3,1).map(i=>cask(xs(1050)+i*1.4,fz(319)+.65,1.25,.55)),span(0,2,1).map(i=>cask(xs(1055)+i*1.4,fz(319)+1.85,1.25,.55))),
    part('fillingRoom',room(xs(1092),xs(1128),FP,D,'#efd6c9')),
    part('coalHole',area([...cutLine(F,xs(1043),xs(1116)),px(1122,321),px(1043,321)],'#8d8882',{w:0,o:.8}),span(0,110,1).map(i=>ring(xs(1048)+noise(i)*8.6,fz(364)+noise(i+91)*3.6+noise(i)*1.2,.27,{f:'#3a3836',w:.3})))]
  const foreLower=[part('sailRoom',room(S(1047),S(1121),D,G,'#e9e4d2'),wall(S(1047),deckAt(D,S(1047)),under(G,S(1047))),wall(S(1121),deckAt(D,S(1121)),under(G,S(1121))),span(0,3,1).map(i=>rolled(S(1052)+(i%2)*.8,deckAt(D,S(1080))+.1+i*.95,7.4))),
    part('foreSailRoom',room(S(1150),S(1214),D,G,'#e3dcc5'),wall(S(1150),deckAt(D,S(1150)),under(G,S(1150))),wall(S(1214),deckAt(D,S(1214)),under(G,S(1214))),span(0,3,1).map(i=>rolled(S(1155)+(i%2)*.6,deckAt(D,S(1180))+.1+i*.95,6.4))),
    part('foreStore',area([...cutLine(D,S(1214),S(1247)),[S(1247),under(G,S(1247))],[S(1214),under(G,S(1214))]],'#ddd0b4',{w:0,o:.8}),coil(S(1230),deckAt(D,S(1230)),1.4))]
  const mastCut=(m,w)=>[pole([m.x,m.heel],[m.x,m===rig.mizzen?fz(60):fz(60)],w,w),line([[m.x-1.1,fz(63)],[m.x-.3,fz(57)],[m.x+.2,fz(63)],[m.x+1.1,fz(56)]],{w:1.2})]
  const hatchZ=(l,a,b,coam=.7)=>[box(a-.35,deckAt(l,a)-.3,a,deckAt(l,a)+coam,'#a98250',{w:.6}),box(b,deckAt(l,b)-.3,b+.35,deckAt(l,b)+coam,'#a98250',{w:.6})]
  const boats=banks?'':part('boats',(()=>{const x=xs(764),z=fz(190),shell=(a,b,l,f)=>area(round([[a,b+2.4],[a+1.4,b+.3],[a+l*.3,b-.3],[a+l*.8,b],[a+l*.96,b+1],[a+l,b+2.9],[a+l*.6,b+2],[a+l*.3,b+1.9]],5),f,{w:1})
    return [box(xs(700),fz(192),xs(906),fz(192)-.55,'#c9a56b'),shell(x,z,17.5,'#e8dcbf'),shell(x+1.4,z+1.5,14.5,'#d5c094'),many([[[x+1,z+1],[x+16.6,z+1.5]],[[x+3,z+2.3],[x+15,z+2.8]]],{w:.6})]})())
  const waist=banks?'':[...span(xs(706),xs(902),.8).map(()=>'' )]
  const content=clip(key+'in',hull,[
    area([[-9,-2],[125,-2],[125,45],[-9,45]],'#f6ecd4',{w:0}),
    many(strakes(x=>lineAt(D,x),x=>lineAt(F,x),9,0,108),{w:.35,c:'#cdb88f'}),
    fine.ceiling(x=>lineAt(D,x),x=>lineAt(F,x),9,1,108),
    part('greatCabin',cabin,fine.cabinWork(xs(300),cabinEnd,gz,x=>deckAt(Q,x))),part('timepiece',fine.watchBox(xs(425),gz(xs(425))+2.6)),part('steerage',room(cabinEnd,xs(518),G,Q,'#ead9bb'),wall(xs(518),gz(xs(518)),under(Q,xs(518)))),
    part('gunDeck',room(xs(518),xs(905),G,banks?aftDecks:[...Q,[xs(905),fz(191)]],'#f3e3c2'),fine.sideInside(G,Q,armed.filter(x=>x>xs(520)&&x<xs(905)),portFoot,portSize),guns,[600,735,850].map(v=>fine.shotRack(xs(v),gz(xs(v))))),part('galley',room(xs(905),xs(1160),G,L.forecastle,'#eed8bb'),fire,fine.stoveWork(hearth,hz)),
    part('cabins',lower,cab.slice(1).map(([a,b])=>fine.berth(S(a)+.3,S(b)-.2,deckAt(D,S(a)+2),0)),doors,[548,602,648,702].map(a=>fine.doorWork(S(a),deckAt(D,S(a))))),part('gunroom',room(S(432),S(494),D,G,'#e6e0ea')),part('messDeck',room(S(780),S(1047),D,G,'#eee3c6'),fine.mess([S(795),S(1012)],x=>deckAt(D,x),x=>under(G,x)),hammocks,box(S(960),deckAt(D,S(960)),S(985),deckAt(D,S(960))+1.5,'#a98250',{w:.7}),box(S(1000),deckAt(D,S(1000)),S(1020),deckAt(D,S(1000))+1.5,'#a98250',{w:.7})),
    part('breadRoom',area([...cutLine(D,xs(352),xs(440)).map(([x,z])=>[x,z-1.05]),px(440,362),px(400,362),px(372,330),px(352,290)],'#ead7ab',{w:0,o:.9}),wall(xs(440),fz(361),under(D,xs(440))),span(0,3,1).flatMap(r=>span(0,4-(r===0?2:r===1?1:0),1).map(i=>sack(xs(440)-2.2-i*1.8,fz(345)+r*1.75)))),
    part('storeRooms',plat,room(xs(440),P(173),AP,D,'#e8e2c4'),wall(P(173),fz(316),under(D,P(173))),box(P(222),fz(319),P(240),fz(319)+1.4,'#a98250',{w:.6}),box(P(244),fz(319),P(262),fz(319)+1.4,'#b99260',{w:.6}),cask(P(190),fz(317)+.8,2.2,.75)),
    under1,part('afterHold',area([...cutLine(F,xs(580),xs(660)),[xs(660),under(D,xs(660))],[xs(580),under(D,xs(580))]],'#e9dcbb',{w:0,o:.6})),
    part('hold',area([...cutLine(F,xs(588),xs(656)),...cutLine(F,xs(588),xs(656)).reverse().map(([x,z])=>[x,z+.95])],'#b8ad98',{w:.4}),area([...cutLine(F,xs(727),xs(1040)),...cutLine(F,xs(727),xs(1040)).reverse().map(([x,z])=>[x,z+.95])],'#b8ad98',{w:.4}),hold,fine.vesselFrame(xs(748),deckAt(F,xs(748))+6.4)),part('cables',[xs(886),xs(960)].map(x=>fine.cableTier(x,deckAt(F,x)+6.1,3.3,3))),
    part('well',area([...cutLine(F,xs(660),xs(726)),[xs(726),under(D,xs(726))],[xs(660),under(D,xs(660))]],'#dcd3c2',{w:0,o:.9}),wall(xs(660),deckAt(F,xs(660)),under(D,xs(660))),wall(xs(726),deckAt(F,xs(726)),under(D,xs(726)))),
    foreRooms,foreLower,
    // Cut timbers: keelson and floors, decks with their beams.
    part('keelson',area([...L.keelson,px(1125,332),...[...F].reverse()],'#cfa976',{w:.8,o:.95}),area([...L.keelson,px(1110,392),px(400,392)],'#dcbf8e',{w:.8}),many(span(xs(402),xs(1080),1.12).map(x=>[[x,.02],[x,lineAt(L.keelson,x)-.08]]),{w:.35,c:'#8a6a42'}),fine.backbone()),
    part('knees',[[D,span(xs(450),xs(1110),6.3)],[G,beams.filter(x=>x>1&&x<xs(1130))],[Q,beams.filter(x=>x>xs(480)&&x<xs(700))],[L.forecastle,beams.filter(x=>x>xs(905)&&x<xs(1130))]].map(([l,list],i)=>fine.kneeRow(l,list,i>1?1.8:2.3))),
    beamRow(D,span(xs(450),xs(1110),6.3)),beamRow(G,beams.filter(x=>x>1)),beamRow(Q,beams.filter(x=>x<xs(700))),beamRow(L.forecastle,beams.filter(x=>x>xs(905)&&x<xs(1155))),banks?beamRow(L.sparDeck,beams.filter(x=>x>xs(700)&&x<xs(905))):'',banks?beamRow(R,span(xs(306),xs(490),2.75)):'',beamRow(AP,span(xs(446),xs(580),4)),beamRow(FP,span(xs(1052),xs(1120),4)),
    [cutLine(D,xs(350),S(654)),cutLine(D,S(702),S(840)),cutLine(D,S(912),S(967)),cutLine(D,S(1004),xs(1152)),AP,FP,cutLine(G,xs(312),S(654)),cutLine(G,S(702),S(840)),cutLine(G,S(912),S(967)),cutLine(G,S(1004),xs(1158)),cutLine(Q,xs(290),upperX(580)),cutLine(Q,upperX(673),xs(700)),L.forecastle,...(banks?[cutLine(L.sparDeck,xs(700),upperX(763)),cutLine(L.forecastle,xs(905),xs(910)),R]:[])].map(p=>strip(p)),
    fine.deckWork(D,span(xs(450),xs(1110),6.3),xs(352),xs(1150),open),fine.deckWork(G,beams.filter(x=>x>1),xs(330),xs(1150),open),fine.deckWork(Q,beams.filter(x=>x<xs(700)),xs(295),upperX(578)),fine.deckWork(L.forecastle,beams.filter(x=>x>xs(905)&&x<xs(1155)),xs(910),xs(1155)),fine.deckWork(AP,span(xs(446),xs(580),4),xs(445),xs(585)),fine.deckWork(FP,span(xs(1052),xs(1120),4),xs(1046),xs(1126)),
    part('breasthooks',fine.breastHooks()),part('transoms',fine.transoms())])
  const steps=[step(S(656)-2.6,deckAt(D,S(656)),deckAt(G,S(656))),step(upperX(650)-3.2,gz(upperX(650)),deckAt(Q,upperX(650)))]
  const ladderW=[hatchZ(D,S(655),S(701)),hatchZ(D,S(841),S(912)),hatchZ(D,S(967),S(1004)),hatchZ(G,S(841),S(912)),hatchZ(G,S(967),S(1004)),hatchZ(Q,upperX(578),upperX(676))]
  const bitts=[[1058,11],[1026,7]].map(([v,h])=>box(xs(v)-.5,deckAt(G,xs(v)),xs(v)+.5,deckAt(L.forecastle,xs(v))+(h>8?2.4:2),'#a98250'))
  const poopWalls=!banks?'':part('roundhouse',area([...cutLine(Q,upperX(349),upperX(497)),...cutLine(R,upperX(349),upperX(497)).reverse().map(([x,z])=>[x,z-1])],'#d5e0ea',{w:0,o:.85}),[349,438,497].map(v=>wall(upperX(v),deckAt(Q,upperX(v)),deckAt(R,Math.min(xs(503),upperX(v)))-1)),box(upperX(375),deckAt(Q,upperX(380))+2.3,upperX(405),deckAt(Q,upperX(380))+2.55,'#8a6234'),box(upperX(445),deckAt(Q,upperX(450))+1.1,upperX(490),deckAt(Q,upperX(450))+1.9,'#e7dcc2'),line([px(277,107),px(503,120)],{w:2.4,c:'#8c6b3f'}))
  const rails=banks?'':part('waist',line(span(xs(704),xs(904),2).map(x=>[x,railAt(x,false)]),{w:3,c:'#3a2f26'}))
  return sheet([-190,-505,1500,565],'Lengthwise section',[
    seaLine(-19,128),part('rudder',area([[321,234],[336.5,403],[302,403],[303,283],[310,272],[311,254],[313,250],[312,234]].map(p=>px(...p)),'#c9a468'),fine.rudderWork()),part('head',head(),fine.headWork()),
    part('keel',area([px(302,392),px(1112,392),px(1098,404),px(302,404)],'#b98d5d')),content,
    part('ladder',ladderW,steps),[['mainMast',rig.main,21.75],['foreMast',rig.fore,21],['mizzenMast',rig.mizzen,15]].map(([id,m,w])=>part(id,mastCut(m,w),fine.mastCutWork(m.x,m.heel,fz(63),w/24),[[D,true],[G,true],[m===rig.fore?L.forecastle:Q,m!==rig.main]].map(([l,on])=>on?fine.mastFoot(m.x,deckAt(l,m.x),w/24):''),box(m.x-1.5,m.heel-.5,m.x+1.5,m.heel+.3,'#a98250',{w:.8}))),
    part('chainPumps',pumps,fine.pumpWork(pumpX,fz(248),deckAt(G,pumpX)-.6,fz(377))),part('handPumps',handPump,fine.handPumpWork(elm,deckAt(G,elm),fz(377))),part('capstan',capstan,fine.capstanWork(capX,deckAt(G,capX),deckAt(Q,capX))),part('wheel',wheel,fine.wheelWork(wheelX,zq)),part('binnacle',fine.binnacle(wheelX+3.1,deckAt(Q,wheelX+3))),part('tiller',rope1,many([[[xs(330),tillerZ+.17],[xs(400),tillerZ+.1]]],{w:.4}),rope([xs(400),tillerZ],[wheelX,deckAt(Q,wheelX)-1],.7)),part('bowsprit',pole([sprit.x,sprit.z],onSprit(23),23.5,22),bitts,fine.bittWork(xs(1026),deckAt(G,xs(1026)),deckAt(L.forecastle,xs(1026))+2),fine.bittWork(xs(1058),deckAt(G,xs(1058)),deckAt(L.forecastle,xs(1058))+2.4)),part('bell',fine.belfry(xs(925),deckAt(L.forecastle,xs(925)))),
    boats,poopWalls,rails,
    part('hull',line(hull,{w:2.4,close:true}),area([...stem,...[...stem].reverse().map(([x,z])=>[x-1.1,z+(z<8?.9:0)])],CUT,{w:.8}),area([...post,px(333,236),px(352,362),px(400,374),px(400,392)],CUT,{w:.8}),fine.deadwood()),
    part('scale',man(xs(545),gz(xs(545))),man(S(890)-7,deckAt(D,S(880))),man(xs(990)-5.4,gz(xs(960)))),ruler(0,-3.1,100)])
}

/* ---- cross section ---- */
const mirror=points=>points.map(([y,z])=>[-y,z])
export const crossReach=[Math.ceil(reach[0]),Math.floor(reach[1])]
export function decksAt(x,banks){
  const S=lowerX,U=upperX,all=[]
  if(x>=fx(440)&&x<=fx(588))all.push(['afterPlatform',lines.afterPlatform,0])
  if(x>=fx(1043)&&x<=fx(1118))all.push(['forePlatform',lines.forePlatform,0])
  all.push(['lowerDeck',lines.lowerDeck,x>S(655)&&x<S(701)?2:x>S(841)&&x<S(912)?2.8:x>S(967)&&x<S(1004)?2.7:0])
  all.push(['gunDeck',lines.gunDeck,x>S(655)&&x<S(701)?2:x>S(841)&&x<S(912)?2.8:x>S(967)&&x<S(1004)?2.7:0])
  if(x<=fx(702))all.push(['quarterDeck',lines.quarterDeck,x>U(580)&&x<U(673)?2.1:0])
  else if(x>=fx(905))all.push(['forecastle',lines.forecastle,x>U(1034)&&x<U(1050)||x>U(1070)&&x<U(1091)?1.75:0])
  else if(banks)all.push(['sparDeck',lines.sparDeck,x>U(763)&&x<U(960)?4.3:0])
  if(banks&&x<=fx(504))all.push(['roof',lines.roof,0])
  return all.map(([id,l,open])=>({id,z:lineAt(l,x),open}))
}
export function cross(x,{banks=false,key='c'}={}){
  const rail=railAt(x,banks),whole=section(x),curve=upTo(whole,rail),shell=inside(curve),out=[],near=(v,w)=>Math.abs(x-v)<w
  const both=draw=>[draw(1),draw(-1)],full=[...mirror(curve).reverse(),...curve],lip=[...shell,[shell.at(-1)[0],rail]],hollow=[...mirror(lip).reverse(),...lip]
  const roofed=banks&&x<=fx(504),decks=decksAt(x,banks),wide=z=>halfAt(shell,z)
  let roofHalf=0
  if(roofed)roofHalf=lineAt(outlines.round,x)
  out.push(line([[-22,water],[22,water]],{w:1.2,c:BLUE,o:.7}))
  out.push(part('hull',area(full,CUT,{w:0,c:'none'}),area(hollow,'#f6ecd4',{w:0,c:'none'}),line(full,{w:1.6}),line(hollow,{w:.9})))
  const layerAt=out.length
  out.push('')
  const top=lineAt(lines.waleTop,x),foot=lineAt(lines.waleFoot,x)
  out.push(part('wales',both(s=>area([[s*halfAt(whole,top),top],[s*(halfAt(whole,top)+.35),top-.1],[s*(halfAt(whole,(top+foot)/2)+.38),(top+foot)/2],[s*(halfAt(whole,foot)+.35),foot+.1],[s*halfAt(whole,foot),foot]],'#2b2724',{w:.8}))))
  out[layerAt]=part('futtocks',fine.layers(curve,shell,x,decks,top,foot))
  out.push(part('keel',box(-.5,.1,.5,-1.05,CUT),box(-.5,-1.05,.5,-1.6,'#a98250'),fine.keelCut(Math.max(lineAt(lines.keelson,x),shell[0][1]+.4),lineAt(lines.floor,x),halfAt(shell,lineAt(lines.floor,x)+.3)>2.4)))
  const floor=lineAt(lines.floor,x),keelsonTop=lineAt(lines.keelson,x)
  out.push(part('keelson',box(-.55,shell[0][1]>0?Math.min(shell[0][1],keelsonTop):0,.55,Math.max(keelsonTop,shell[0][1]+.4),'#a98250')))
  const lower=decks.find(q=>q.id==='lowerDeck').z,platform=decks.find(q=>/Platform/.test(q.id)),gunZ=decks.find(q=>q.id==='gunDeck').z,above=decks.find(q=>q.z>gunZ+2&&q.id!=='roof')
  const inShell=(id,inner)=>part(id,clip(key+id,hollow,[inner]))
  const S=lowerX,P=platformX
  // Hold.
  const tier=(limit,r=1.25,from=floor)=>{
    const list=[]
    for(let row=0,z=from+.95+r;z+r<limit;row++,z+=r*1.76)for(let y=row%2?r*1.02:0;y<16;y+=r*2.04)if(wide(z-r*.6)>y+r*.95)for(const s of y?[1,-1]:[1])list.push([ring(s*y,z,r,{f:'#c49a62',w:.9}),ring(s*y,z,r*.84,{w:.6}),dots([[s*y+.12,z-r*.5]],{w:2.2,c:'#5c3f20'}),many([-.4,0,.4].map(k=>[[s*y+r*k,z-r*.72*Math.sqrt(1-k*k)],[s*y+r*k,z+r*.72*Math.sqrt(1-k*k)]]),{w:.4,c:'#7d5c33'})])
    return list
  }
  const shingle=[area([[-16,floor-2],[16,floor-2],[16,floor+.95],[-16,floor+.95]],'#b8ad98',{w:.6}),span(0,110,1).map(i=>ring(noise(i)*24-12,floor+noise(i+31)*.9,.2,{f:'#9b917e',w:.3}))]
  if(x>fx(588)&&x<fx(660))out.push(inShell('hold',[shingle,tier(lower-2.1)]))
  else if(x>fx(726)&&x<fx(1043))out.push(inShell('hold',[shingle,tier(lower-2.1)]))
  else if(x>=fx(660)&&x<=fx(726))out.push(inShell('well',[area([[-16,-1],[-3.8,-1],[-3.8,lower-1],[-16,lower-1]],'#efe2c2',{w:0}),shingle,wall(-3.8,floor,lower-1),wall(3.8,floor,lower-1)]))
  else if(x<fx(440))out.push(inShell('breadRoom',[area([[-16,-1],[16,-1],[16,lower-1],[-16,lower-1]],'#ead7ab',{w:0}),span(0,3,1).flatMap(r=>span(-6,6,1).map(i=>Math.abs(i*1.75)+1<wide(floor+5+r*1.6)?sack(i*1.75-.8,floor+5+r*1.6):''))]))
  if(x>=fx(1043)&&platform){
    out.push(inShell('coalHole',[area([[-16,0],[16,0],[16,platform.z-1],[-16,platform.z-1]],'#8d8882',{w:0,o:.8}),span(0,120,1).map(i=>ring(noise(i)*17-8.5,floor+noise(i+57)*4.6,.32,{f:'#3a3836',w:.3}))]))
    out.push(inShell(x<fx(1092)?'magazine':'fillingRoom',[area([[-16,platform.z],[16,platform.z],[16,lower-1],[-16,lower-1]],x<fx(1092)?'#e6c1b1':'#efd6c9',{w:0}),x<fx(1092)?span(-4,4,1).map(i=>[ring(i*1.35,platform.z+.62,.58,{f:'#b98f58',w:.7}),Math.abs(i)<4?ring(i*1.35+.68,platform.z+1.7,.58,{f:'#b98f58',w:.7}):'']):'']))
  }
  if(x>=fx(440)&&x<fx(580)&&platform){
    const id=x<fx(510)?'fishRoom':x<fx(559)?'spiritRoom':'shotLocker',f={fishRoom:'#cfdfe4',spiritRoom:'#e7cfa8',shotLocker:'#cdcdcb'}[id]
    out.push(inShell(id,[area([[-16,0],[16,0],[16,platform.z-.9],[-16,platform.z-.9]],f,{w:0}),id==='shotLocker'?span(-5,5,1).flatMap(i=>span(0,3,1).map(r=>ring(i*.5,floor+.4+r*.45,.23,{f:'#33373a',w:.4}))):tier(platform.z-1.2,.85,floor-.7)]))
    out.push(inShell('storeRooms',[area([[-16,platform.z],[16,platform.z],[16,lower-1],[-16,lower-1]],'#eadfbe',{w:0}),both(s=>[wall(s*4.7,platform.z,lower-1),box(s*7,platform.z,s*8.8,platform.z+1.5,'#a98250',{w:.6}),box(s*(wide(platform.z+3)-1.6),platform.z+2.8,s*wide(platform.z+3),platform.z+3,'#8a6234',{w:.5})])]))
  }
  // Lower deck: cabins along the sides abaft the main mast, hammocks before it.
  if(x>S(432)&&x<S(780)){
    const wallAt=lineAt([[S(432),5.8],[S(494),5.9],[S(524),5.5],[S(728),7.2],[S(780),7.6]],x),store=x<S(494)
    out.push(inShell(store?'gunroom':'cabins',both(s=>{const w=wide(lower+2);return [area([[s*wallAt,lower],[s*16,lower],[s*16,gunZ-1],[s*wallAt,gunZ-1]],store?'#e6e0ea':'#dfe5ea',{w:0}),wall(s*wallAt,lower,gunZ-1),store?box(s*(w-3),lower,s*(w-1),lower+1.6,'#a98250',{w:.6}):[box(s*(w-2.6),lower+1.4,s*(w-.1),lower+1.6,'#8a6234',{w:.6}),area(round([[s*(w-2.5),lower+1.6],[s*(w-1.3),lower+2.2],[s*(w-.2),lower+1.7],[s*(w-.2),lower+1.6]],3),'#e7dcc2',{w:.6}),box(s*(wallAt+.3),lower+2.4,s*(wallAt+1.5),lower+2.6,'#8a6234',{w:.5})]]})))
  }else if(x>S(800)&&x<S(1040))out.push(inShell('messDeck',[span(-6,6,1).map(i=>i===0&&decks[platform?2:1].open?'':Math.abs(i*2)<wide(gunZ-2.4)-1&&!(decks.find(q=>q.id==='lowerDeck').open&&Math.abs(i)<2)?[line([[i*2,gunZ-1],[i*2-.75,gunZ-2.2]],{w:.6,c:ROPE}),line([[i*2,gunZ-1],[i*2+.75,gunZ-2.2]],{w:.6,c:ROPE}),area(round([[i*2-.75,gunZ-2.2],[i*2-.5,gunZ-2.95],[i*2+.5,gunZ-2.95],[i*2+.75,gunZ-2.2],[i*2,gunZ-2.35]],3),'#e7dcc2',{w:.7})]:''),both(s=>box(s*(wide(lower)-3),lower,s*(wide(lower)-1.2),lower+1.4,'#a98250',{w:.6}))]))
  else if(x>=S(1047)&&x<=S(1121))out.push(inShell('sailRoom',[area([[-3.4,lower],[3.3,lower],[3.3,gunZ-1],[-3.4,gunZ-1]],'#e9e4d2',{w:0}),wall(-3.4,lower,gunZ-1),wall(3.3,lower,gunZ-1),span(0,3,1).flatMap(r=>span(-2,2,1).map(i=>ring(i*1.2+(r%2)*.5-.2,lower+.6+r*1.1,.55,{f:'#efe6d0',w:.7})))]))
  else if(x>S(1121))out.push(inShell('foreSailRoom',[both(s=>wall(s*7.3,lower,gunZ-1)),area([[-7.3,lower],[7.3,lower],[7.3,gunZ-1],[-7.3,gunZ-1]],'#e3dcc5',{w:0}),span(-3,3,1).map(i=>ring(i*1.3,lower+.6,.55,{f:'#efe6d0',w:.7}))]))
  if(x<fx(470)&&above)out.push(inShell('greatCabin',[area([[-16,gunZ],[16,gunZ],[16,above.z-1],[-16,above.z-1]],'#d7e3cf',{w:0}),many(span(-12,12,1.6).map(y=>[[y,gunZ],[y,above.z-1]]),{w:.35,c:'#8fa083'}),box(-3,gunZ+2.4,3,gunZ+2.65,'#8a6234'),many([[[-2.7,gunZ],[-2.7,gunZ+2.4]],[[2.7,gunZ],[2.7,gunZ+2.4]]],{w:2,c:'#8a6234'}),box(-1.8,gunZ+2.65,1.4,gunZ+2.8,'#fff',{w:.5})]))
  if(near(fx(998),3.4))out.push(part('galley',box(-3.2,gunZ,3.2,gunZ+.5,'#a65b41'),box(-2.8,gunZ+.5,2.8,gunZ+3.6,IRON),box(-2.3,gunZ+.8,-.2,gunZ+2.2,'#e07a32',{w:.6}),area(round([[-.2,gunZ+3.6],[0,gunZ+4.4],[1.2,gunZ+4.6],[2.3,gunZ+4.4],[2.5,gunZ+3.6]],3),'#b87333'),many([[[-2.8,gunZ+2.45],[2.8,gunZ+2.45]],[[.1,gunZ+.5],[.1,gunZ+3.6]]].concat(span(-2.1,-.3,.3).map(y=>[[y,gunZ+.8],[y,gunZ+1.3]])),{w:.8,c:'#9aa0a3'}),box(.5,gunZ+.8,2.4,gunZ+2.1,'#5a5f62',{w:.6}),ring(.75,gunZ+1.45,.09,{f:'#c9a24a',w:.4}),dots(span(-2.6,2.6,.52).flatMap(y=>[[y,gunZ+.65],[y,gunZ+2.65],[y,gunZ+3.45]]),{w:1.1,c:'#d8d4c8'}),many([[[-2.8,gunZ+3.95],[-1,gunZ+3.95]],[[-2.7,gunZ+3.6],[-2.7,gunZ+3.95]],[[-1.2,gunZ+3.6],[-1.2,gunZ+3.95]]],{w:.8,c:IRON}),many(span(-3,3,.6).map(y=>[[y,gunZ+.03],[y,gunZ+.47]]).concat([[[-3.2,gunZ+.25],[3.2,gunZ+.25]]]),{w:.4,c:'#e6cfa3'}),near(fx(991),1.2)?box(-.6,gunZ+3.6,.6,above.z+2.8,'#5a5f62'):''))
  const beam=(q,half)=>{
    const deep=/Platform/.test(q.id)?.7:.8,camber=/Platform/.test(q.id)?0:.4,z=y=>q.z+camber*(1-(y/half)**2)-camber*.5
    const arc=(a,b)=>span(0,16,1).map(i=>a+(b-a)*i/16),piece=(a,b)=>[area([...arc(a,b).map(y=>[y,z(y)-.25]),...arc(b,a).map(y=>[y,z(y)-.25-deep])],'#cba06a',{w:.8}),area([...arc(a,b).map(y=>[y,z(y)]),...arc(b,a).map(y=>[y,z(y)-.25])],CUT,{w:.7}),many(span(Math.ceil(a/.85),Math.floor(b/.85),1).map(i=>[[i*.85,z(i*.85)],[i*.85,z(i*.85)-.25]]),{w:.5})]
    const knees=/Platform/.test(q.id)?'':both(s=>{const w=wide(q.z-1.2);return area([[s*w,q.z-1.05],[s*(w-2),q.z-1.05],[s*(w-1.5),q.z-1.5],[s*(w-.55),q.z-2.2],[s*wide(q.z-3.4),q.z-3.4]],'#c0935a',{w:.7})})
    return part(q.id,q.open?[piece(-half,-q.open),piece(q.open,half),both(s=>box(s*q.open,q.z-.8,s*(q.open+.35),q.z+.85,'#a98250',{w:.7}))]:piece(-half,half),q.open&&q.id!=='sparDeck'?fine.hatchCover(q.open,q.z):'',knees)
  }
  for(const q of decks)if(q.id!=='roof')out.push(beam(q,wide(q.z)))
  if(!near(masts.main,2)&&!near(masts.fore,2)&&!near(masts.mizzen,1.5))out.push(part('pillars',!decks.find(q=>q.id==='lowerDeck').open&&x>fx(588)&&!(x>fx(660)&&x<fx(726))?line([[0,keelsonTop],[0,lower-1.05]],{w:5,c:'#8a6a42'}):'',!decks.find(q=>q.id==='gunDeck').open?line([[0,lower],[0,gunZ-1.05]],{w:4,c:'#8a6a42'}):''))
  const port=armed.find(p=>near(p+portSize/2,1.7))
  if(port!=null)out.push(part('ports',both(s=>{
    const z=portFoot(port),w=halfAt(whole,z+1),i=wide(z+1),g=z+.85
    return [area([[s*(i-.3),z],[s*(w+.2),z],[s*(w+.2),z+1.95],[s*(i-.3),z+1.95]],'#fbf7ec',{w:.9}),line([[s*w,z+1.95],[s*(w+1.6),z+2.7]],{w:3,c:RED}),area([[s*(i-4),g+.42],[s*(w+1.4),g+.26],[s*(w+1.4),g-.26],[s*(i-4),g-.42]],IRON,{w:.8}),ring(s*(i-4.2),g,.24,{f:IRON}),area([[s*(i-4.4),gunZ+.55],[s*(i-.5),gunZ+.55],[s*(i-.5),g-.1],[s*(i-2),g-.1],[s*(i-2.4),g-.5],[s*(i-4.4),g-.8]],'#8c5a2b',{w:.8}),ring(s*(i-1),gunZ+.45,.42,{f:'#6d4522',w:.7}),ring(s*(i-3.7),gunZ+.42,.36,{f:'#6d4522',w:.7}),fine.gunSide(s,i,w,gunZ,g)]
  })))
  // Channels with deadeyes where the shrouds of a mast come down.
  const held=Object.entries(rig).find(([,m])=>m.shrouds.some(v=>near(fx(v),.5)))
  if(held){
    const [name,m]=held,z=fz(m.eye+(m===rig.mizzen&&!banks?18:0))
    // The chains end where the side is as wide as the channel, or just above the wales.
    const w=halfAt(whole,z-.6),foot=span(1.5,z-top-1,.25).map(v=>z-v).find(v=>halfAt(whole,v)>w+1.1)??top+1
    out.push(part(name+'Shrouds',both(s=>fine.channelCut(s,w,z,rail+6.5,foot,halfAt(whole,foot)))))
  }
  const mastIn=Object.entries(rig).find(([,m])=>near(m.x,1.4))
  const crown=roofed?lineAt(lines.roof,x):Math.max(rail,above?above.z:0)
  if(mastIn)out.push(part(mastIn[0]+'Mast',pole([0,mastIn[1].heel],[0,crown+6],mastIn[1].low.thick,mastIn[1].low.thick),line([[-1.2,crown+5.7],[-.3,crown+6.4],[.3,crown+5.6],[1.2,crown+6.4]],{w:1.1}),fine.mastFoot(0,gunZ,mastIn[1].low.thick/24),fine.mastFoot(0,lower,mastIn[1].low.thick/24)))
  if(near(fx(711),1.6))out.push(part('chainPumps',both(s=>[box(s*1.55,floor-.6,s*2.1,gunZ-1,'#a98250',{w:.7}),box(s*2.5,floor-.6,s*3.05,gunZ-1,'#a98250',{w:.7}),ring(s*2.3,gunZ-1.9,.85,{f:'#c9b48c'}),span(0,5,1).map(i=>line([[s*2.3,gunZ-1.9],[s*2.3+.8*Math.cos(i*Math.PI/3),gunZ-1.9+.8*Math.sin(i*Math.PI/3)]],{w:.8})),box(s*3.2,lower+2.7,s*wide(lower+3),lower+3.5,'#c9a56b',{w:.7})])))
  if(near(fx(674),1.3))out.push(part('handPumps',both(s=>line([[s*2.8,floor-.4],[s*2.8,gunZ+2.8]],{w:6,c:'#8a6234'}))))
  if(near(upperX(627),1.5)&&above)out.push(part('capstan',line([[0,gunZ],[0,above.z+3]],{w:8,c:'#8a6234'}),area([[-1.1,above.z+.2],[1.1,above.z+.2],[.7,above.z+2.9],[-.7,above.z+2.9]],'#a98250'),box(-1.8,above.z+2.9,1.8,above.z+4,'#8a6234'),fine.capstanWork(0,gunZ,above.z),line([[-6.5,above.z+3.45],[6.5,above.z+3.45]],{w:2.6,c:'#c9a56b'})))
  if(near(upperX(538),1.3)&&above)out.push(part('wheel',ring(0,above.z+2.7,2.15,{w:4,c:'#8a6234'}),ring(0,above.z+2.7,.4,{f:'#8a6234'}),span(0,9,1).map(i=>line([[0,above.z+2.7],[2.75*Math.cos(i*Math.PI/5),above.z+2.7+2.75*Math.sin(i*Math.PI/5)]],{w:1.8,c:'#8a6234'}))))
  if(roofed){
    const r=lineAt(lines.roof,x),w=halfAt(curve,rail)
    const deck=above.z
    out.push(part('roundhouse',area([[-(w-.6),deck],[w-.6,deck],[w-.6,rail],[roofHalf-.4,r-.9],[-(roofHalf-.4),r-.9],[-(w-.6),rail]],'#d5e0ea',{w:0,c:'none'}),both(s=>area([[s*w,rail],[s*roofHalf,r],[s*(roofHalf-.35),r-.1],[s*(w-.5),rail]],'#c49a62',{w:1})),beam({id:'roof',z:r,open:0},roofHalf-.2),both(s=>[line([[s*(roofHalf-.3),r],[s*(roofHalf-.3),r+2.5]],{w:2.4,c:'#8c6b3f'}),box(s*(roofHalf-.6),r+2.5,s*roofHalf,r+2.8,'#8c6b3f')])))
  }
  if(!banks&&x>fx(766)&&x<fx(885))out.push(part('boats',(()=>{const z=fz(191);return [area([[-wide(z)-.2,z+.35],[wide(z)+.2,z+.35],[wide(z)+.2,z-.35],[-wide(z)-.2,z-.35]],'#c9a56b',{w:.8}),[-2.4,-1.2,0,1.2,2.4].map(y=>ring(y*2.4,z+.65,.35,{f:'#e3c48d',w:.7})),area(round([[-3.6,z+4],[-3.1,z+2.1],[-1.4,z+1.1],[0,z+1],[1.4,z+1.1],[3.1,z+2.1],[3.6,z+4]],5),'#e8dcbf',{w:1.2}),area(round([[-2.7,z+4.6],[-2.3,z+3],[-1,z+2.2],[0,z+2.1],[1,z+2.2],[2.3,z+3],[2.7,z+4.6]],5),'#d5c094',{w:1.1}),both(s=>many([[2.9,1.85],[2.3,1.45],[1.6,1.17],[3.35,2.7],[3.5,3.4]].map(([y,h])=>[[s*y,z+h],[s*(y-.22),z+h+.2]]).concat([[2.05,2.75],[1.5,2.4],[2.45,3.4],[2.6,4]].map(([y,h])=>[[s*y,z+h],[s*(y-.2),z+h+.15]])),{w:.6})),many([[[-2.6,z+4.2],[2.6,z+4.2]],[[-2.5,z+4],[2.5,z+4]]],{w:.6}),box(-.12,z+.75,.12,z+1.05,'#a98250',{w:.6})]})()))
  if(swivelSpots(banks).some(v=>near(v,.6)))out.push(part('swivels',both(s=>{const y=s*(halfAt(curve,rail)-.3);return [box(y-.2,rail-1,y+.2,rail+1.05,'#a98250',{w:.7}),line([[y-.2,rail+1.4],[y-.2,rail+1.1],[y+.2,rail+1.1],[y+.2,rail+1.4]],{w:.9,c:IRON}),area([[y-s*1.1,rail+1.62],[y+s*1.2,rail+1.52],[y+s*1.2,rail+1.26],[y-s*1.1,rail+1.18]],IRON,{w:.6}),ring(y-s*1.25,rail+1.4,.12,{f:IRON,w:.5}),line([[y-s*1.35,rail+1.4],[y-s*2.1,rail+1.2]],{w:.9,c:IRON})]})))
  const railing=both(s=>area([[s*(halfAt(curve,rail)-.75),rail],[s*(halfAt(curve,rail)+.2),rail],[s*(halfAt(curve,rail)+.2),rail+.28],[s*(halfAt(curve,rail)-.75),rail+.28]],'#5a4632',{w:.7}))
  out.push(part('rail',railing))
  if(!decks.find(q=>q.id==='gunDeck').open&&port==null&&!near(fx(998),3.4))out.push(man(4.6,gunZ))
  return sheet([-230,-420,460,455],'Cross section',[out,ruler(-15,-1.85,30)])
}

/* ---- decks from above ---- */
const plan=(points,sign)=>points.map(([x,y])=>[x,sign*y])
const ringOf=points=>[...points,...plan(points,-1).reverse()]
const insetHalf=(points,by)=>points.map(([x,y],i)=>{const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [x+(b[1]-a[1])/l*by,Math.max(0,y-(b[0]-a[0])/l*by)]})
const planks=(points,from,to,gap=.85)=>many(span(-Math.floor(15/gap),Math.floor(15/gap),1).map(i=>[[from,i*gap],[to,i*gap]]),{w:.4,c:'#c4ab7c'})
const hatch=(x0,x1,h,{grate=false,ladder=false}={})=>[box(x0-.35,-h-.35,x1+.35,h+.35,'#b98d5d'),box(x0,-h,x1,h,grate?'#5c4a36':'#3a2f26'),grate?many([...span(x0+.4,x1-.2,.45).map(x=>[[x,-h],[x,h]]),...span(-h+.4,h-.2,.45).map(y=>[[x0,y],[x1,y]])],{w:1.3,c:'#c9a874'}):'',ladder?many(span(x0+.5,x1-.2,.55).map(x=>[[x,-h+.3],[x,h-.3]]),{w:1.8,c:'#c9a874'}):'',fine.hatchWork(x0,x1,h)]
const mastSpot=(m,r)=>[ring(m.x,0,r*1.35,{f:'#c9a874'}),ring(m.x,0,r,{f:'#e3c48d'}),fine.mastPlan(m.x,r),ring(m.x,0,r*.2,{f:INK})]
const gunPlan=(x,half)=>[1,-1].map(s=>[box(x+.3,s*(half-4.6),x+1.75,s*(half-.9),'#8c5a2b',{w:.7}),area([[x+.6,s*(half-4.9)],[x+1.45,s*(half-4.9)],[x+1.28,s*(half+1.2)],[x+.77,s*(half+1.2)]],IRON,{w:.7})]).concat(fine.gunTop(x,half))
const gauge=ruler
const deckSheet=(name,points,key,inner,over='')=>{
  const out=ringOf(points),inn=ringOf(insetHalf(points,1.05).filter(p=>p[0]<=points.at(-1)[0]))
  return sheet([-170,-190,1480,410],name,[part('hull',area(out,CUT,{w:1.8})),clip(key+'deck',inn,[area(inn,PALE,{w:0}),inner]),line(inn,{w:1,close:true}),part('futtocks',fine.rim(points,insetHalf(points,1.05),Math.max(points[0][0]+.5,2),Math.min(points.at(-1)[0]-6,103))),over,gauge(0,-17.6,100),words(116,17,'Port · Backbord',{s:12,c:FINE}),words(116,-16.4,'Starboard · Steuerbord',{s:12,c:FINE})])
}
const named=(x,y,list,s=8.5)=>list.map((w,i)=>words(x,y-(i-(list.length-1)/2)*.98-.25,w,{s}))
export function deckUpper({banks=false,key='u'}={}){
  const U=upperX,p=outlines.upper,b=beams.map(x=>[[x-.42,-16],[x-.42,16]]),halfAtX=x=>lineAt(p,x)
  const parts=[]
  if(banks)parts.push(part('sparDeck',area([[-7,-16],[112,-16],[112,16],[-7,16]],PALE,{w:0}),planks(p,-7,112),fine.deckNails(p,-6,109)))
  else parts.push(part('quarterDeck',area([[-7,-16],[fx(702),-16],[fx(702),16],[-7,16]],PALE,{w:0}),planks(p,-7,fx(702)),fine.deckNails(p,-6,fx(702))),part('forecastle',area([[fx(905),-16],[112,-16],[112,16],[fx(905),16]],PALE,{w:0}),planks(p,fx(905),112),fine.deckNails(p,fx(905),109)),part('waist',box(fx(702),-16,fx(905),16,'#e3cfa0',{w:1}),planks(p,fx(702),fx(905),1),fine.deckNails(p,fx(702),fx(905),1),hatch(lowerX(841),lowerX(912),2.4,{grate:true}),armed.filter(x=>x>fx(700)&&x<fx(905)).map(x=>gunPlan(x,halfAtX(x)-.2))))
  parts.push(many(beams.flatMap(x=>!banks&&x>fx(702)&&x<fx(905)?[]:[[[x-.42,-16],[x-.42,16]],[[x+.42,-16],[x+.42,16]]]),{w:.5,c:RED,o:.55}),part('knees',fine.lodging(p,beams.filter(x=>banks||x<fx(690)||x>fx(905)))))
  if(banks)parts.push(part('roundhouse',box(U(349),-16,U(497),16,'#d5e0ea',{w:0,o:.75}),[349,438,497].map(v=>box(U(v)-.12,-16,U(v)+.12,16,'#7a5a35',{w:.4})),box(U(438),-.12,U(497),.12,'#7a5a35',{w:.4}),named(U(393),0,["Captain's","cabin"],11),named(U(467),4.4,['Steerage'],10),named(U(467),-4.4,["Captain's","bed place"],10)))
  parts.push(part('wheel',box(U(528),-.85,U(549),.85,'#c9a874'),box(U(531),-1.15,U(533),1.15,'#8a6234'),box(U(544),-1.15,U(546),1.15,'#8a6234'),many(span(U(529),U(548),.16).map(x=>[[x,-.4],[x+.05,.4]]),{w:.6,c:ROPE}),many([[[U(538.5),-2.7],[U(538.5),2.7]]],{w:1.6,c:'#8a6234'})),part('binnacle',fine.binnaclePlan(U(538)+3.1)))
  parts.push(part('ladder',hatch(U(580),U(605),2.05,{ladder:true}),hatch(U(648),U(673),2.05,{ladder:true})),part('capstan',ring(U(627),0,1.95,{f:'#c9a874'}),span(0,9,1).map(i=>box(U(627)+1.45*Math.cos(i*Math.PI/5)-.16,1.45*Math.sin(i*Math.PI/5)-.16,U(627)+1.45*Math.cos(i*Math.PI/5)+.16,1.45*Math.sin(i*Math.PI/5)+.16,DARK,{w:.3})),ring(U(627),0,.55,{f:'#8a6234'}),fine.capstanPlan(U(627))))
  parts.push(part('handPumps',[3.9,-3.9].map(y=>[ring(U(726),y,.65,{f:'#a98250'}),ring(U(726),y,.25,{f:INK})])))
  if(banks)parts.push(part('mainHatch',hatch(U(763.5),U(959.5),4.35),words(U(860),-.4,'Main hatch',{s:13,c:'#f3e6c8'})),part('foreHatch',hatch(U(969),U(995),2.3),words(U(982),-.35,'Fore hatch',{s:7,c:'#f3e6c8'})))
  parts.push(part('bitts',box(U(750),-5.5,U(757),5.5,'#a98250'),box(U(1027),-5.5,U(1034),5.5,'#a98250'),box(U(1123),-3,U(1128),3,'#a98250'),[1.5,-1.5].map(y=>box(U(1128),y-.4,U(1133),y+.4,'#a98250'))))
  parts.push(part('galley',hatch(U(1036),U(1049),1.8,{grate:true}),box(U(1054),-1.8,U(1065),1.8,'#5a5f62'),words(U(1059.5),-.3,'Funnel',{s:7,c:'#fff',turn:-90}),hatch(U(1070),U(1090),1.8,{grate:true})))
  if(!banks)parts.push(part('boats',boatPlan(fx(764),1.7,17.5,3.3),boatPlan(fx(764)+1.4,1.7,14.5,2.4,'#d5c094'),boatPlan(fx(772),-4.4,13.5,2.2,'#e0d0a8'),fine.boatInside(fx(764),1.7,17.5,3.3),fine.boatInside(fx(772),-4.4,13.5,2.2)))
  // Outside the rail: channels with their deadeyes, catheads, swivels.
  const outside=[...Object.entries(rig).map(([name,m])=>part(name+'Shrouds',[1,-1].map(s=>[fine.outriggers(p,m,s,fx(m.shrouds[0])-2,fx(m.shrouds.at(-1))+1.6),m.shrouds.map(v=>{const x=fx(v),y=s*(halfAtX(x)+1.45);return [box(x-.4,y-.17,x+.4,y+.17,'#4a3828',{w:.6}),many([[[x-.25,y],[x+.25,y]]],{w:.5,c:'#e8dcc0'})]})]))),
    part('cathead',[1,-1].map(s=>{const a=[fx(1124),s*(halfAtX(fx(1124))-2)],b=[fx(1124)+4.6,s*(halfAtX(fx(1124))+3.6)];return [bar(a,b,.95),dots([.2,.4,.6].map(t=>between(a,b,t)),{w:1.8}),many([.86,.93].map(t=>{const q=between(a,b,t);return [[q[0]-.4,q[1]],[q[0]+.4,q[1]]]}),{w:1,c:INK})]})),
    part('swivels',swivelSpots(banks).map(x=>[1,-1].map(s=>{const y=s*(halfAtX(x)-.35);return [box(x-.22,y-.22,x+.22,y+.22,'#a98250',{w:.6}),area([[x-.17,y-s*1.1],[x+.17,y-s*1.1],[x+.13,y+s*1.2],[x-.13,y+s*1.2]],IRON,{w:.6}),line([[x,y-s*1.1],[x,y-s*1.9]],{w:.9,c:IRON})]}))),
    part('timberheads',[948,975,997,1010,1038,1050,1083,1094].map(v=>[1,-1].map(s=>{const x=fx(v),y=s*(halfAtX(x)-.5);return box(x-.3,y-.3,x+.3,y+.3,'#a98250',{w:.6})})))]
  const over=[outside,part('bell',box(fx(925)-.4,-1.3,fx(925)+.4,1.3,'#8a6234',{w:.7}),ring(fx(925),0,.5,{f:'#c9a24a',w:.8})),part('mizzenMast',mastSpot({x:U(506)},.63)),part('mainMast',mastSpot({x:U(741)},.95)),part('foreMast',mastSpot({x:U(1104)},.9)),part('head',area([[U(1239),1.4],[U(1239)+9.5,.5],[U(1239)+9.5,-.5],[U(1239),-1.4]],'#c9a468'),many(span(.6,8.6,.5).flatMap(k=>[1,-1].map(s=>[[U(1239)+k,s*.5],[U(1239)+k,s*Math.max(.9,4.4-k*.42)]])),{w:.7,c:'#8c6b3f'}),[1,-1].map(s=>line(round([[U(1239)-1.6,s*5.6],[U(1239)+3,s*3.3],[U(1239)+9.3,s*.8]]),{w:2.4,c:'#8c6b3f'}))),part('bowsprit',pole([U(1131),0],[U(1239)+15,0],23.5,21))]
  return deckSheet('Upper deck',p,key,parts,over)
}
const boatPlan=(x,y,l,w,f='#e8dcbf')=>[area(round([[x,y-w*.62],[x+l*.25,y-w*.95],[x+l*.55,y-w],[x+l*.85,y-w*.6],[x+l,y],[x+l*.85,y+w*.6],[x+l*.55,y+w],[x+l*.25,y+w*.95],[x,y+w*.62]],5),f,{w:1}),many([.2,.4,.6,.78].map(t=>[[x+l*t,y-w*(.93-(t>.7?.25:0))],[x+l*t,y+w*(.93-(t>.7?.25:0))]]),{w:1.8,c:'#a98250'})]
export function deckGun({banks=false,key='g'}={}){
  const S=lowerX,sideAt=x=>halfAt(section(x),lineAt(lines.gunDeck,x)+1.5),[r0,r1]=reach,first=outlines.upper[0]
  // No plan of this deck exists: its outline follows the measured frames, rounded to stem and stern.
  const p=round([[first[0],first[1]+.7],[first[0]+(r0-first[0])/2,(first[1]+.7+sideAt(r0))/2+.2],...span(r0,r1,(r1-r0)/12).map(x=>[x,sideAt(x)]),...[.35,.6,.8,.93,1].map(t=>[r1+(108.6-r1)*t,Math.max(.5,sideAt(r1)*(1-t**2.4)**.62)])],5)
  const end=fx(470),half=x=>lineAt(p,x)
  return deckSheet('Gun deck',p,key,[planks(p,-7,112),fine.deckNails(p,-6,107),part('knees',fine.lodging(p,beams)),
    part('greatCabin',box(-7,-16,end,16,'#d7e3cf',{w:0,o:.85}),box(end-.12,-16,end+.12,16,'#7a5a35',{w:.4}),box(3,-1.8,10,1.8,'#8a6234',{w:.8}),box(4.5,-1.1,8.4,1,'#fff',{w:.5}),named(5.6,4.1,['Great cabin'],12)),
    part('steerage',box(end,-16,fx(518),16,'#ead9bb',{w:0,o:.8}),box(fx(518)-.12,-16,fx(518)+.12,16,'#7a5a35',{w:.4}),named((end+fx(518))/2,0,['Steerage'],8)),
    part('ports',armed.map(x=>gunPlan(x,half(x+1)-.2))),
    part('ladder',hatch(S(660),S(698),1.9,{ladder:true})),part('capstan',ring(upperX(627),0,1,{f:'#c9a874'}),ring(upperX(627),0,.45,{f:'#8a6234'}),fine.mastPlan(upperX(627),.7)),part('handPumps',[3,-3].map(y=>ring(fx(674),y,.6,{f:'#a98250'}))),part('mainHatch',hatch(S(845),S(909),2.4,{grate:true})),part('foreHatch',hatch(S(970),S(1000),2.4,{grate:true})),
    part('galley',box(fx(974),-3.2,fx(1020),3.2,'#a65b41'),box(fx(978),-2.7,fx(1016),2.7,IRON),ring(fx(1003),1.1,1.05,{f:'#b87333'}),ring(fx(1003),-1.3,1.05,{f:'#b87333'}),ring(fx(990),0,.6,{f:'#5a5f62'}),many(span(fx(975),fx(1019),.75).map(x=>[[x,-3.2],[x,-2.7]]).concat(span(fx(975),fx(1019),.75).map(x=>[[x,2.7],[x,3.2]])),{w:.5,c:'#e6cfa3'}),[1.1,-1.3].map(y=>[ring(fx(1003),y,.8,{w:.5}),ring(fx(1003),y,.16,{f:INK,w:.4})]),dots(span(fx(979),fx(1015),.9).flatMap(x=>[[x,2.5],[x,-2.5]]),{w:1.1,c:'#d8d4c8'}),many(span(-2,2,.4).map(y=>[[fx(980),y],[fx(985),y]]),{w:.7,c:'#9aa0a3'})),
    part('bitts',box(fx(1022),-5.5,fx(1026.5),5.5,'#a98250'),[4,-4].map(y=>box(fx(1019),y-.6,fx(1030),y+.6,'#a98250')))],
    [part('mizzenMast',mastSpot(rig.mizzen,.63)),part('mainMast',mastSpot(rig.main,.95)),part('foreMast',mastSpot(rig.fore,.9)),part('bowsprit',pole([fx(1058),0],[fx(1058)+27,0],23.5,21))])
}
const door=(x,y,l,up,way=-1)=>{const tip=[x+way*l*.8,y+up*l*.6];return [line([[x,y],[x+way*l,y]],{w:2.6,c:PALE}),line([[x,y],tip],{w:1.3}),`<path d="M${at(tip)}A${n(l*10)} ${n(l*10)} 0 0 ${way*up>0?1:0} ${at([x+way*l,y])}" fill="none" stroke="${FINE}" stroke-width=".6" stroke-dasharray="2 2"/>`]}
export function deckLower({key='w'}={}){
  const S=lowerX,Y=y=>(187-y)/scale.lower,p=outlines.lower,b=(x0,y0,x1,y1,f)=>area([[S(x0),Y(y0)],[S(x1),Y(y0)],[S(x1),Y(y1)],[S(x0),Y(y1)]],f,{w:1.2})
  const cabin=(id,x0,x1,port,f,names)=>{
    const edge=x=>port?lineAt([[494,142],[524,145.5],[728,132],[780,129]],x):lineAt([[494,230.5],[524,227.5],[728,239.5],[780,244]],x),s=port?1:-1
    return part(id,area([[S(x0),Y(edge(x0))],[S(x1),Y(edge(x1))],[S(x1),s*16],[S(x0),s*16]],f,{w:1.3}),x0<494?fine.shelves(S(x0)+.6,S(x1)-.4,s*(lineAt(p,S(x0)+3)-1.3),s):fine.cabinPlan(S(x0),S(x1),Y(edge((x0+x1)/2)),s*(lineAt(p,(S(x0)+S(x1))/2)-1.05),s),named((S(x0)+S(x1))/2,(Y((edge(x0)+edge(x1))/2)+s*(lineAt(p,(S(x0)+S(x1))/2)-1.05))/2,names,7.6))
  }
  return deckSheet('Lower deck',p,key,[planks(p,-2,112),fine.deckNails(p,-1,107,.85,span(S(445),S(1240),5.2)),part('knees',fine.lodging(p,span(S(445),S(1240),5.2))),
    part('messDeck',box(S(802),-16,S(1115),16,'#eee3c6',{w:0,o:.7}),many([[[S(728),Y(86)],[S(1108),Y(86)]],[[S(740),Y(278)],[S(1160),Y(280)]]],{w:.8}),fine.hammockPlan(S(806),S(1040),span(-11,11,1.45),(a,b,y)=>Math.abs(y)<3.4||Math.abs(y)>lineAt(p,b)-1.8)),
    cabin('gunroom',432,494,true,'#e6e0ea',['Store room']),cabin('gunroom',432,494,false,'#e6e0ea',['Store room']),part('lockers',area([[S(494),Y(131.5)],[S(524),Y(131.5)],[S(524),16],[S(494),16]],'#ecd9b0'),area([[S(494),Y(242)],[S(524),Y(242)],[S(524),-16],[S(494),-16]],'#ecd9b0'),named(S(509),Y(113),['Locker'],7),named(S(509),Y(256),['Locker'],7)),
    cabin('lieutenant3',524,574,true,'#dfe5ea',['3rd','Lieutenant']),cabin('surgeon',574,626,true,'#e9dfe6',['Mr Patten','Surgeon']),cabin('draughtsmen',626,674,true,'#e3e9d6',['Mr Jn Miller','Draughtsman']),cabin('gunner',674,728,true,'#ecdccb',['Mr Anderson','Gunner']),
    cabin('lieutenant2',524,575,false,'#dfe5ea',['2nd Lieutenant','Mr Clerke']),cabin('marines',575,627,false,'#f0dcd6',['Mr Edgcumbe','Marines']),cabin('draughtsmen',627,674,false,'#e3e9d6',['Mr Js Miller','Draughtsman']),cabin('clerk',674,728,false,'#ecdccb',["Captain's clerk",'Mr Dawson']),cabin('banksClerk',728,781,false,'#e8e4cf',["Mr Banks's",'clerk']),
    box(S(657)-.1,Y(136),S(657)+.1,Y(235),'#7a5a35',{w:.4}),
    part('breadRoom',hatch(S(443),S(460),1.3),words(S(451),2.3,'Bread room scuttle',{s:7})),part('ladder',hatch(S(660),S(698),2,{ladder:true})),
    part('chainPumps',b(791,148,805,223,'#c9a56b'),b(794,72,801,148,'#d9bd8c'),b(794,223,801,302,'#d9bd8c'),[[158,178],[193,215]].map(([q,r])=>[b(796,q,801,r,'#8a6234'),many(span(q+3,r-2,3).map(y=>[[S(796),Y(y)],[S(801),Y(y)]]),{w:1})]),line([[S(702),Y(167)],[S(708),Y(167)],[S(708),Y(157)],[S(745),Y(157)],[S(745),Y(167)],[S(819),Y(167)],[S(819),Y(158)],[S(838),Y(158)],[S(838),Y(167)],[S(846),Y(167)]],{w:2.4,c:IRON}),line([[S(702),Y(203)],[S(708),Y(203)],[S(708),Y(213)],[S(745),Y(213)],[S(745),Y(203)],[S(819),Y(203)],[S(819),Y(213)],[S(838),Y(213)],[S(838),Y(203)],[S(846),Y(203)]],{w:2.4,c:IRON})),
    part('handPumps',[164,207].map(y=>ring(S(762),Y(y),.52,{f:'#a98250'}))),part('mainHatch',hatch(S(845),S(909),2.75,{grate:true})),part('foreHatch',hatch(S(971),S(1001),2.55,{grate:true})),
    part('bitts',b(1038,162,1046,171,'#a98250'),b(1038,202,1046,211,'#a98250')),part('sailRoom',b(1047,161,1121,212,'#e9e4d2'),named(S(1084),0,['Sail room'],11)),
    part('boatswain',area([[S(1115),Y(130)],[S(1250),Y(130)],[S(1250),16],[S(1115),16]],'#dbe3cf'),named(S(1160),Y(108),["Boatswain's",'store room'],10)),part('carpenter',area([[S(1115),Y(242)],[S(1250),Y(242)],[S(1250),-16],[S(1115),-16]],'#dbe3cf'),named(S(1162),Y(262),["Carpenter's",'store room'],10)),
    part('magazine',b(1151,131,1224,152,'#e6c1b1'),b(1152,132,1167,150,DARK),b(1204,132,1223,150,DARK),named(S(1185.5),Y(141),['Passage to','magazine'],5.6)),part('foreSailRoom',area([[S(1150),Y(152)],[S(1214),Y(154.5)],[S(1214),Y(242)],[S(1150),Y(242)]],'#e3dcc5',{w:1.3}),named(S(1182),Y(198),['Fore','sail room'],10)),part('foreStore',named(S(1230),Y(200),['Store','room'],8)),
    // Doors as the plan shows them, all opening towards the middle of the ship.
    part('cabins',[[449,462,144],[540,555,146.5],[596,609,142.3],[646,657,138.5],[696,711,135]].map(([a,q,y])=>door(S(q),Y(y),(q-a)/scale.lower,-1)),[[449,462,229],[540,555,227.6],[596,609,231],[646,657,234.5],[696,708,237.5],[748,763,241]].map(([a,q,y])=>door(S(q),Y(y),(q-a)/scale.lower,1)),door(S(1121),Y(130),18/scale.lower,-1,1),door(S(1147),Y(242),18/scale.lower,1))],
    [part('mizzenMast',mastSpot({x:S(543)},.6)),part('mainMast',mastSpot({x:S(773)},.98)),part('foreMast',mastSpot({x:S(1132)},.9))])
}
export function deckHold({key='h'}={}){
  const P=platformX,Y=y=>(188-y)/scale.lower,p=[...outlines.platform,...outlines.lower.filter(q=>q[0]>platformX(372)&&q[0]<fx(1030)).map(([x,y])=>[x,y-.55]),...round([0,.25,.5,.75,.92,1].map(t=>[fx(1030)+(fx(1143)-fx(1030))*t,Math.max(.4,(lineAt(outlines.lower,fx(1030))-.55)*(1-t**2.2)**.8)]),5)]
  const b=(x0,y0,x1,y1,f,o)=>area([[P(x0),Y(y0)],[P(x1),Y(y0)],[P(x1),Y(y1)],[P(x0),Y(y1)]],f,{w:1.2,...o}),far=x=>lowerX(x)
  const casks=span(fx(733),fx(1036),3.5).flatMap(x=>span(-6,6,1).map(i=>Math.abs(i*2.15)+1.6<lineAt(p,x+1.5)-1?[`<g transform="translate(0 0)">${cask(x,i*2.15,3.2,1)}</g>`,fine.caskEnds(x,i*2.15)]:''))
  const aft=span(P(291),P(362)-3.2,3.4).flatMap(x=>span(-5,5,1).map(i=>Math.abs(i*2.3)+1.6<lineAt(p,x)-1.2?cask(x,i*2.3,3.1,1.05):''))
  return deckSheet('Platforms and hold',p,key,[
    part('breadRoom',b(30,60,142,316,'#ead7ab',{w:0}),span(P(60),P(136),1.9).flatMap(x=>span(-9,9,1).map(i=>Math.abs(i*1.7)>2&&Math.abs(i*1.7)+1<lineAt(p,x)-1.4?ring(x,i*1.7,.72,{f:'#d8c7a0',w:.6}):'')),named(P(98),0,['Bread room'],14)),
    part('steward',b(142,40,210,153,'#e6e0ea'),fine.shelves(P(172),P(206),lineAt(p,P(174))-1.25,1),named(P(178),Y(136),['Steward','room'],9.5)),part('banksStore',b(210,40,287,151,'#e8e4cf'),fine.shelves(P(214),P(283),lineAt(p,P(240))-1.3,1),named(P(248),Y(120),["Mr Banks's",'store room'],9.5)),
    part('captainStore',b(142,223,224,340,'#e2d9ea'),fine.shelves(P(170),P(220),-(lineAt(p,P(172))-1.25),-1),named(P(186),Y(246),["Captain's",'store room'],9.5)),part('slops',b(224,223,287,340,'#dfe5ea'),fine.shelves(P(228),P(283),-(lineAt(p,P(250))-1.3),-1),named(P(256),Y(250),['Marine clothing','and slops'],8.6)),
    part('storeRooms',b(142,154,174,223,'#efe8cf'),named(P(152),Y(188),['Store'],7.5)),
    part('fishRoom',b(186,169,217,207,'#cfdfe4'),named(P(201.5),Y(188),['Fish','room'],8.5)),part('spiritRoom',b(223,166,257,186.5,'#e7cfa8'),b(223,189.5,257,209,'#e7cfa8'),named(P(240),Y(176),['Spirit'],8),named(P(240),Y(199),['room'],8)),part('shotLocker',b(265,166,285,209,'#d6d6d3',{dash:'5 3'}),b(268,181,284,198,'#a9acad'),named(P(275),Y(174),['Shot'],6)),
    part('afterHold',b(287,40,366,340,'#e9dcbb',{w:1.3}),aft),part('well',b(366,40,433,340,'#efe2c2',{w:0}),b(366,158,432,217,'#dcd3c2'),named(P(404),Y(150),['Well'],10),[176,199].map(y=>ring(P(380.5),Y(y),.5,{f:'#a98250'})),[173,201].map(y=>[b(414,y-4,422,y+4,'#a98250',{w:.8})])),
    part('hold',area([[fx(726),-16],[fx(1043),-16],[fx(1043),16],[fx(726),16]],'#e9dcbb',{w:1.3}),casks),
    part('coalHole',area([[fx(1043),-16],[fx(1150),-16],[fx(1150),16],[fx(1043),16]],'#a7a29a',{w:1.3}),named(fx(1082),-5.6,['Coal hole below'],10)),part('magazine',area([[fx(1047),-4],[fx(1092),-4],[fx(1092),4],[fx(1047),4]],'#e6c1b1',{dash:'6 4'}),named(fx(1069),0,['Magazine'],10)),part('fillingRoom',area([[fx(1092),-3.5],[fx(1124),-3.5],[fx(1124),3.5],[fx(1092),3.5]],'#efd6c9',{dash:'6 4'}))],
    [part('mizzenMast',mastSpot({x:P(162)},.6)),part('mainMast',mastSpot({x:P(393)},.98)),part('foreMast',mastSpot(rig.fore,.9))])
}

/* ---- body plan, stern and bow ---- */
const STERN_DOWN=75
const sp=(x,y)=>[(x-140)/scale.profile,(391-y-STERN_DOWN)/scale.profile]
export {ink}
export {fittings} from './fittings.js'
export function ends({banks=false,key='e'}={}){
  const shift=(points,by)=>points.map(([y,z])=>[y+by,z]),out=[],mid=41,right=82
  // Body plan: after frames on the left, fore frames on the right, as on the drawing.
  const fr=frames.map(f=>round(f.points))
  out.push(part('bodyPlan',line([[mid-16,water],[mid+16,water]],{w:1.1,c:BLUE}),span(3,27,4).map(z=>line([[mid-15.2,z],[mid+15.2,z]],{w:.35,c:RED,o:.6})),line([[mid,-1.6],[mid,29]],{w:.5}),line([[mid-15.02,0],[mid-15.02,27.4],[mid+15.02,27.4],[mid+15.02,0]],{w:.5,close:true}),box(mid-.45,0,mid+.45,-1.6,CUT),fr.map((c,i)=>line(shift(i<7?mirror(upTo(c,27.4)):upTo(c,27.4),mid),{w:i===7?2:1.15})),many(span(1,27,2).map(z=>[[mid-15.2,z],[mid+15.2,z]]),{w:.25,c:'#8aa3b0'}),many([3,6,9,12].flatMap(y=>[1,-1].map(s=>[[mid+s*y,-.4],[mid+s*y,27.6]])),{w:.25,c:'#8aa3b0'}),
    // Diagonals of the draughtsman, on which the frames were made fair.
    many([[6,0],[12,3],[19,8]].flatMap(([z,to])=>[1,-1].map(s=>[[mid,z],[mid+s*15,to]])),{w:.5,c:RED})))
  // The wales seen from the end: their half breadth on every frame, closed at the post or stem.
  const band=(list,by,close)=>[1,-1].map(s=>{
    const edge=l=>{const q=list.map(i=>[halfAt(fr[i],lineAt(l,frames[i].x)),lineAt(l,frames[i].x)]);close?q.push([.45,lineAt(l,close)]):q.unshift([.6,lineAt(l,0)]);return round(q,4).map(([y,z])=>[by+s*y,z])}
    return area([...edge(lines.waleTop),...edge(lines.waleFoot).reverse()],'#2b2724',{w:.5,o:.92})
  })
  // Stern: the plan draws it apart; here it stands on the after body.
  const back=[...fr[6]],body=upTo(fr[6],24)
  const base=[...mirror(body).reverse(),...body]
  const edge=[[46,128],[49,112],[57,98],[74,85.5],[96,84],[106,80],[122,72],[140,69],[158,72],[174,80],[184,84],[206,85.5],[223,98],[231,112],[234,128]]
  const lowTop=[[46,128],[50,108],[60,94],[84,88],[106,87],[122,82],[140,79],[158,82],[174,87],[196,88],[220,94],[230,108],[234,128]]
  const face=[...(banks?edge:lowTop),[231,132],[227,147],[222,153],[218,163],[216,178],[140,175],[64,178],[62,163],[58,153],[53,147],[49,132]].map(q=>sp(...q))
  out.push(part('sternBody',area(base,WOOD,{w:1.6}),clip(key+'b',base,[area([[-16,water+.4],[16,water+.4],[16,-1],[-16,-1]],'#efe7d3',{w:0}),many(fr.slice(0,6).flatMap(c=>[upTo(c,22),mirror(upTo(c,22))]),{w:.25,c:'#c2b492'}),many(fine.runs([6,4,2,1,0].map(i=>fr[i]),0,22,24,.6),{w:.55,c:'#8a7a5c'}),band([0,1,2,3,4,5,6],0,0)])))
  if(banks)out.push(part('roundhouse',line([sp(97,83),sp(99,45),sp(112,42),sp(140,40),sp(170,42),sp(181,45),sp(184,83)],{w:1.6}),[99,140,181].map(v=>[ring(...sp(v,55),.75,{f:'#e9c66a'}),line([sp(v,45),sp(v,72)],{w:1.4})])))
  const glass=[[[65,103],[89,98],[87,122],[61,125]],[[94,97.5],[106,96.5],[104,122],[92,122.5]],[[110,96],[127,96],[126,122],[109,122]],[[132,96],[148.5,96],[148.5,122],[132,122]],[[155,96],[171,96],[172,122],[155,122]],[[178,97],[193,98],[196,123],[178,122]],[[200,99],[214,103],[222,125.5],[203,124]]]
  out.push(part('sternWindows',area(face,'#d9b878',{w:1.5}),glass.map(g=>{const q=g.map(v=>sp(...v));return [area(q,'#cfe0e4',{w:1}),many([[between(q[0],q[1],.5),between(q[3],q[2],.5)],[between(q[0],q[3],.34),between(q[1],q[2],.34)],[between(q[0],q[3],.67),between(q[1],q[2],.67)]],{w:1.2,c:'#7a5a35'}),fine.glazing(q)]}),
    many(span(0,5,1).map(i=>round([[62-i*2,163+i*2.4],[100,160+i*2.6],[140,159+i*2.7],[180,160+i*2.6],[218+i*2,163+i*2.4]].map(v=>sp(...v)))),{w:.45,c:'#9a7b4f'}),many([[[50,132],[95,128.5],[140,127.5],[185,128.5],[230,132]],[[50,143],[95,139.5],[140,138.5],[185,139.5],[230,143]]].map(l=>round(l.map(v=>sp(...v)))),{w:.6}),
    // Carved brackets between the windows and scrolls over them.
    [[60,113],[90.5,110],[107.5,109],[130,109],[152,109],[175,109],[199,111],[221,114]].map(v=>{const q=sp(...v);return [areas([square(q[0]-.22,q[1]-1.5,q[0]+.22,q[1]+1.5)],'#c9a24a',{w:.5}),many([-.9,-.3,.3,.9].map(k=>[[q[0]-.22,q[1]+k],[q[0]+.22,q[1]+k]]),{w:.4})]}),[1,-1].map(s=>fine.scrolls(sp(140+s*70,banks?92:97),s)),
    line(round([[45,128],[90,124.5],[140,123.5],[190,124.5],[236,128]].map(v=>sp(...v))),{w:5,c:'#8c6b3f'}),line(round([[49,148],[95,144.5],[140,143.5],[185,144.5],[231,148]].map(v=>sp(...v))),{w:4,c:'#8c6b3f'}),many([round([[70,136],[100,134],[140,133],[180,134],[210,136]].map(v=>sp(...v)))],{w:.8}),
    banks?'':line(round(lowTop.map(q=>sp(...q)),4),{w:3,c:'#8c6b3f'}),banks?line(round(edge.map(q=>sp(...q)),4),{w:3,c:'#8c6b3f'}):''))
  out.push(part('sternPorts',[[106,124],[157,175]].map(([a,b])=>box(...sp(a,168),...sp(b,151),'#1d1713',{w:1.2})),[[106,124],[157,175]].map(([a,b])=>{const p=sp(a,168),q=sp(b,151);return [areas([square(p[0]-.1,q[1],q[0]+.1,q[1]+1.6)],RED,{w:.7}),areas([.3,.7].map(t=>square(p[0]+(q[0]-p[0])*t-.12,q[1],p[0]+(q[0]-p[0])*t+.12,q[1]+1.3)),IRON,{w:.4})]})))
  out.push(part('rudder',box(-.62,-1.6,.62,sp(0,147)[1],'#c9a468',{w:1.2}),span(0,4,1).map(i=>box(-.95,1.6+i*3.6,.95,2+i*3.6,IRON,{w:.4}))))
  // Bow: the fore frames one before the other.
  const bow=[7,8,9,10,11,12].map(i=>fr[i]),low=x=>x
  out.push(part('bowView',bow.map((c,i)=>{const x=frames[7+i].x,q=upTo(c,Math.min(27.4,railAt(Math.min(x,107),banks))),f=[...mirror(q).reverse(),...q].map(([y,z])=>[y+right,z]);return [area(f,['#d8bd8a','#dcc391','#e0c998','#e4cf9f','#e8d5a7','#ecdbb0'][i],{w:i?1:1.7}),clip(key+'w'+i,f,[area([[right-16,water+.4],[right+16,water+.4],[right+16,-1],[right-16,-1]],'#efe7d3',{w:0,o:.9})]),line(f,{w:i?.35:1})]}),many(fine.runs([0,2,3,4,5].map(i=>bow[i]),right,24,26,1.1),{w:.5,c:'#8a7a5c'}),dots(fine.runs([0,2,3,4,5].map(i=>bow[i]),right,24,26,0).flatMap(l=>resample(l,14)),{w:.9,c:'#8a7a5c'}),band([7,8,9,10,11,12],right,108),box(right-.45,-1.6,right+.45,27.6,'#c9a468',{w:1.2}),[1,-1].map(s=>[1.7,3.1].map(y=>ring(right+s*y,21.6,.5,{f:'#1d1713',w:1.4}))),[1,-1].map(s=>[1.7,3.1].map(y=>ring(right+s*y,21.6,.72,{w:.9,c:'#8a6234'})))))
  out.push(part('cathead',[1,-1].map(s=>area([[right+s*6,27.4],[right+s*11.6,30.4],[right+s*12.1,29.7],[right+s*8,26.8]],'#a98250'))),part('head',[1,-1].map(s=>[line(round([[right+s*7,27.5],[right+s*5,25.4],[right+s*2.4,25],[right+s*.6,28.6]]),{w:3.4,c:'#8c6b3f'}),line(round([[right+s*7.6,25.6],[right+s*4.6,23],[right+s*2,23.2],[right+s*.5,26]]),{w:3.4,c:'#8c6b3f'})])),part('bowsprit',ring(right,29.9,.98,{f:'#e3c48d',w:1.4}),ring(right,29.9,.3,{w:.8})))
  out.push(line([[-18,water],[18,water]],{w:1.1,c:BLUE,o:.7}),line([[right-18,water],[right+18,water]],{w:1.1,c:BLUE,o:.7}),ruler(-15,-3.4,30))
  return sheet([-190,-400,1200,470],'Stern, body plan and bow',out)
}
/** Where the twelve swivel guns stand: six on each side, on the rail of quarterdeck and forecastle. */
function swivelSpots(banks){
  return (banks?[530,612,690,930,985,1060]:[345,440,530,617,930,1062]).map(v=>fx(v))
}
export const facts={rig:Object.fromEntries(Object.entries(rig).map(([k,m])=>[k,{truck:m.truck,cap:m.cap}])),boomEnd}
