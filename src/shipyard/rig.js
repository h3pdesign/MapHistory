import {INK,ROPE,IRON,RED,at,line,area,areas,square,many,box,ring,part,span,between,dots,pole,block,rope,bar} from '../resolution/pen.js'
import {deadeyes,tackle,chains,mastWork,topWork,yardWork,booms} from '../resolution/detail.js'
import {lineAt} from '../resolution/plan.js'

/**
 * Masts, yards, sails and ropes for the ships drawn in detail. Everything is in feet: x forward from the after end of the
 * lower gun deck, z up from the top of the keel. The yards are turned fore and aft so that their true length can be seen.
 */
const SAIL='#f7f1e1',ELM='#8a6234'
/** Works out the heights of a mast from its spars. head and topHead are the doublings. */
export function step(m){
  m.cap=m.heel+m.low.feet
  m.tree=m.cap-m.head
  m.topCap=m.top?m.tree+m.top.feet:m.cap
  m.topTree=m.topCap-(m.topHead??0)
  m.truck=m.gallant?m.topTree+m.gallant.feet+m.pole:m.topCap+m.pole
  // Heights of the hoisted yards, lowest first.
  m.at=m.hoist??[m.tree-(m.sling??2.6),m.topTree-1.8,...(m.gallant?[m.topTree+m.gallant.feet-1.4]:[]),...(m.royal?[m.truck-1.6]:[])]
  return m
}
export const spar=(feet,thick)=>({feet,thick})
/**
 * Lengths and thicknesses after the rules in Steel's Mastmaking, 1794: main mast half of length and breadth together, the
 * others as fractions of it. Thickness in inches for every yard of length.
 */
export function steel(length,breadth,{big=true}={}){
  const main=(length+breadth)/2,fore=main*8/9,mizzen=main*6/7,mainTop=main*3/5,foreTop=mainTop*8/9,mizzenTop=mainTop*(big?5/7:3/4),mainYard=main*8/9,foreYard=mainYard*7/8,sprit=main*(big?7/11:3/5)
  const t=(l,per)=>spar(l,l/3*per),low=big?1:7/8
  return {main:t(main,low),fore:t(fore,low),mizzen:t(mizzen,low*.66),mainTop:t(mainTop,big?.9:1),foreTop:t(foreTop,big?1:1),mizzenTop:t(mizzenTop,.83),mainGallant:t(mainTop/2,1),foreGallant:t(foreTop/2,1),mizzenGallant:t(mizzenTop/2,1),
    mainYard:t(mainYard,.7),foreYard:t(foreYard,.7),mainTopYard:t(mainYard*5/7,.625),foreTopYard:t(foreYard*5/7,.625),mainGallantYard:t(mainYard*5/7*2/3,.6),foreGallantYard:t(foreYard*5/7*2/3,.6),crossjack:t(foreYard*5/7,.6),mizzenTopYard:t(mainYard*5/7*2/3,.6),mizzenGallantYard:t(mainYard*5/7*4/9,.6),
    bowsprit:t(sprit,big?1.5:1.35),jibboom:t(sprit*5/7,.875),spritsailYard:t(foreYard*5/7,.6)}
}
export function rigging(S){
  const rig=S.rig,masts=Object.entries(rig),main=rig.main,fore=rig.fore,mizzen=rig.mizzen,first=masts[0][1]
  const s=S.sprit,cos=Math.cos(s.slope),sin=Math.sin(s.slope)
  const onSprit=(f,over=0)=>[s.x+f*cos-over*sin,s.z+f*sin+over*cos]
  const boomEnd=s.boom?onSprit(s.boomFrom+s.boom.feet,s.low.thick/24+s.boom.thick/24+.3):onSprit(s.low.feet)
  const rail=(x,o)=>S.rail(x,o)
  const yard=(m,z,y)=>{const h=y.feet/2,t=y.thick/24;return area([[m.x-h,z-t*.4],[m.x-h,z+t*.4],[m.x-h*.3,z+t],[m.x+h*.3,z+t],[m.x+h,z+t*.4],[m.x+h,z-t*.4],[m.x+h*.3,z-t],[m.x-h*.3,z-t]],S.paint?.yard??'#6b4a2b',{w:.7})}
  function mast(m){
    const f=S.paint?.mast??'#e3c48d',t=m.low.thick/24,step=t*.55+(m.top?.thick??0)/24
    const out=[pole([m.x,m.heel+(m.show??18)],[m.x,m.cap],m.low.thick,m.low.thick*.8,f),many(span(m.tree-m.low.feet*.4,m.tree-4,Math.max(3.4,m.low.feet*.05)).flatMap(z=>[0,.22,.44].map(o=>[[m.x-t-.04,z+o],[m.x+t+.04,z+o]])),{w:1.1,c:S.paint?.hoop??'#5c4a33'})]
    if(m.top)out.push(pole([m.x+step,m.tree-.6],[m.x+step,m.topCap],m.top.thick))
    if(m.gallant)out.push(pole([m.x+step+.7,m.topTree-.5],[m.x+step+.7,m.truck],m.gallant.thick,3))
    else if(m.pole)out.push(pole([m.x+step+(m.top?.4:0),m.topTree],[m.x+step+(m.top?.4:0),m.truck],(m.top??m.low).thick*.66,2.5))
    const end=step+(m.gallant?.7:.4)
    if(m.top)out.push(box(m.x-t,m.cap-.9*t-.3,m.x+step*1.6,m.cap,S.paint?.cap??'#5a4632'))
    if(m.gallant)out.push(box(m.x+step-.7,m.topCap-.7,m.x+step+1.3,m.topCap,S.paint?.cap??'#5a4632'))
    out.push(ring(m.x+end,m.truck+.3,.4,{f:'#c9a24a'}))
    return m.top?[...out,mastWork(m)]:out
  }
  function top(m){
    if(!m.top||m.noTop)return ''
    const w=m.wide
    return [area([[m.x-w,m.tree+.45],[m.x+w,m.tree+.45],[m.x+w*.86,m.tree-.15],[m.x-w*.86,m.tree-.15]],S.paint?.top??'#8a6a42'),line([[m.x-w,m.tree+.45],[m.x-w,m.tree+3.6],[m.x+1,m.tree+3.6]],{w:.7}),
      [-.85,-.6,-.35,-.1].map(k=>[rope([m.x+w*k,m.tree],[m.x-.2,m.tree-w*.6],.8),rope([m.x+w*k,m.tree+1.1],[m.x+.95,m.topTree],1),ring(m.x+w*k,m.tree+.95,.27,{f:'#4a3828'})]),
      many(span(m.tree+2.6,m.topTree-1.6,1.25).map(h=>{const t=(h-m.tree-1.1)/(m.topTree-m.tree-1.1),e=k=>m.x+w*k+(.95-w*k)*t;return [[e(-.85),h],[e(-.1),h]]}),{w:.5,c:ROPE}),
      m.gallant?area([[m.x-2.4,m.topTree+.2],[m.x+3.6,m.topTree+.2],[m.x+2.8,m.topTree-.3],[m.x-1.6,m.topTree-.3]],'#8a6a42',{w:.7}):'',topWork(m,w)]
  }
  /** Shrouds with ratlines, deadeyes, chains and the channel they stand on. */
  function shrouds(m,o={}){
    const c=m.channel(o),head=[m.x,m.tree+.8],eyes=m.shrouds,z=x=>typeof c==='number'?c:lineAt(c,x),z0=z(eyes[0]),rows=span(Math.max(z(eyes[0]),z(eyes.at(-1)))+3.4,m.tree-2.4,1.25),step=(e,h)=>e+(head[0]-e)*(h-z(e))/(head[1]-z(e)),big=m.eye??.5
    return [eyes.map(x=>rope([x,z(x)+2.2],head,1.6)),many(rows.map(h=>[[step(eyes[0],h),h],[step(eyes.at(-1),h),h]]),{w:.55,c:ROPE}),
      (m.stays??[]).map(x=>[rope([x,z(x)+1.5],[m.x+.4,m.topTree+.4],1),ring(x,z(x)+.1,big*.8,{f:'#4a3828'})]),
      eyes.map(x=>deadeyes(x,z(x)+big*.5,2.2,big)),line([[eyes[0]-.6,z0+3],[eyes.at(-1)+.6,z(eyes.at(-1))+3]],{w:1.3,c:ELM}),dots(rows.flatMap(h=>eyes.map(e=>[step(e,h),h])),{w:1.5,c:ROPE}),
      [...eyes,...(m.stays??[])].map(x=>chains(x,z(x),m.foot(x,o),(m.x-x)*(z(x)-m.foot(x,o))/(m.tree-z(x)))),
      line([...eyes,...(m.stays??[])].sort((a,b)=>a-b).reduce((l,x,i,a)=>i===0?[[x-1.6,z(x-1.6)-.2]]:i===a.length-1?[...l,[x+1.6,z(x+1.6)-.2]]:l,[]),{w:6,c:INK}),
      line([[Math.min(...eyes,...(m.stays??[]))-1.5,z0-.2],[Math.max(...eyes,...(m.stays??[]))+1.5,z(eyes.at(-1))-.2]],{w:4.4,c:'#5a4632'})]
  }
  function stays(o){
    const out=[]
    const bow=onSprit
    out.push(rope([fore.x,fore.tree+1],bow(s.low.feet*.62),2),rope([fore.x,fore.tree+2.2],bow(s.low.feet*.56),1.3))
    if(fore.topTree>fore.tree)out.push(rope([fore.x+.9,fore.topTree+.6],bow(s.low.feet*.94),1.3))
    if(fore.gallant)out.push(rope([fore.x+1.6,fore.topTree+fore.gallant.feet],boomEnd,.8))
    if(s.boom)out.push(rope([fore.x+.9,fore.topTree+.2],[boomEnd[0]-1.4,boomEnd[1]-.5],.9))
    out.push(rope([main.x,main.tree+1],s.mainStay,2.3),rope([main.x,main.tree+2.4],[s.mainStay[0]-3,s.mainStay[1]],1.4))
    if(main.top)out.push(rope([main.x+.9,main.topTree+.6],[fore.x,fore.tree+.4],1.2))
    if(main.gallant)out.push(rope([main.x+1.6,main.topTree+main.gallant.feet],[fore.x+.9,fore.topTree+.5],.8))
    if(mizzen){
      out.push(rope([mizzen.x,mizzen.tree+1],[main.x,rail(main.x,o)+3],1.4))
      if(mizzen.top)out.push(rope([mizzen.x+.9,mizzen.topTree+.5],[main.x,main.tree-.4],.9),rope([mizzen.x+1.3,mizzen.truck-1.5],[main.x+.9,main.topTree],.6))
    }
    if(s.bob)out.push(s.bob.map(([f,x,z])=>rope(onSprit(f,-s.low.thick/24),[x,z],1.5)))
    for(const [name,m] of masts)if(m.top)out.push(rope([m.x-.2,m.topTree],[m.shrouds[0]-2.5,rail(m.shrouds[0]-2.5,o)],.8),m.gallant?rope([m.x+1,m.topTree+m.gallant.feet],[m.shrouds[0]-5,rail(m.shrouds[0]-5,o)],.6):'')
    return out
  }
  function cloth(id,points,{bulge=0,seam=2,reefs=0}={}){
    const [a,b,e,f]=points,q=(p,r,k)=>[(p[0]+r[0])/2+k[0],(p[1]+r[1])/2+k[1]]
    const shape=`M${at(a)}L${at(b)}Q${at(q(b,e,[-bulge*.3,0]))} ${at(e)}Q${at(q(e,f,[0,bulge]))} ${at(f)}Q${at(q(f,a,[bulge*.3,0]))} ${at(a)}Z`
    const count=Math.max(3,Math.round(Math.abs(b[0]-a[0])/seam)),seams=span(1,count-1,1).map(i=>[between(a,b,i/count),between(f,e,i/count)]),bands=span(1,reefs,1).map(i=>[between(a,f,i*.11),between(b,e,i*.11)])
    return `<clipPath id="${id}"><path d="${shape}"/></clipPath><path d="${shape}" fill="${SAIL}" fill-opacity=".93" stroke="${INK}" stroke-width="1"/><g clip-path="url(#${id})">${many(seams,{w:.45,c:'#b9aa8a'})}${many(bands,{w:1.5,c:'#cdbf9f'})}${bands.map(([l,r])=>many(span(1,count*2-1,1).map(i=>{const p=between(l,r,i/count/2);return [[p[0],p[1]+.35],[p[0],p[1]-.7]]}),{w:.5,c:'#7d6c50'})).join('')}</g>`
  }
  const triangle=(key,a,b,c)=>{
    const shape=`M${at(a)}Q${at([(a[0]+b[0])/2+.3,(a[1]+b[1])/2-.6])} ${at(b)}Q${at([(b[0]+c[0])/2,(b[1]+c[1])/2+1.4])} ${at(c)}Q${at([(a[0]+c[0])/2+.8,(a[1]+c[1])/2])} ${at(a)}Z`
    return `<clipPath id="${key}"><path d="${shape}"/></clipPath><path d="${shape}" fill="${SAIL}" fill-opacity=".9" stroke="${INK}" stroke-width="1"/><g clip-path="url(#${key})">${many(span(-20,60,2).map(i=>[between(c,a,i/40-.3).map((v,k)=>v+(k?-i*.2:0)),between(c,a,i/40-.3).map((v,k)=>v+(k?-i*.2-24:58))]),{w:.45,c:'#b9aa8a'})}</g>`
  }
  const feet=(m,o)=>Math.max(...span(m.x-m.yards[0][1].feet*.3,m.x+m.yards[0][1].feet*.3,4).filter(x=>x<S.length).map(x=>rail(x,o)))+(m.clear??7)
  /** Square sails as [id of the part, drawing]. */
  function sails(key,o){
    const out=[]
    for(const [name,m] of masts){
      if(!m.yards)continue
      const z=m.at,h=m.yards.map(y=>y[1].feet/2-1.3)
      m.yards.forEach(([id],i)=>{
        if(m.bare?.includes(i))return
        const low=i?z[i-1]+.9:feet(m,o),under=i?h[i-1]*.95:h[0]*.94
        out.push([m.sails[i],cloth(key+name+i,[[m.x-h[i]*.88,z[i]-.5],[m.x+h[i]*.88,z[i]-.5],[m.x+under,low],[m.x-under,low]],{bulge:i?2:1.8,reefs:i===0?1:i===1?3:0})])
      })
    }
    return out
  }
  const driver=S.gaff?.on?rig[S.gaff.on]:mizzen,gaffAt=driver&&S.gaff?[driver.x-1,driver.tree-(S.gaff.drop??5)]:null,gaffEnd=gaffAt?[gaffAt[0]-S.gaff.feet*Math.cos(S.gaff.up??.62),gaffAt[1]+S.gaff.feet*Math.sin(S.gaff.up??.62)]:null
  function spanker(key,o){
    const foot=rail(driver.x-4,o)+(S.gaff.clear??7),end=[Math.max(gaffEnd[0]-2,S.taff-4),rail(S.taff+4,o)+(S.gaff.clear??7)-1]
    return [cloth(key+'mizzen',[[gaffEnd[0]+.8,gaffEnd[1]-.9],[gaffAt[0],gaffAt[1]-.6],[gaffAt[0],foot],end],{bulge:1.2}),many(span(foot+2,gaffAt[1]-1.5,1.8).map(z=>[[driver.x-1.3,z],[driver.x+.5,z+.1]]),{w:.8,c:ROPE}),many(span(.05,.95,.06).map(t=>{const p=between(gaffAt,gaffEnd,t);return [[p[0]-.1,p[1]+.4],[p[0]+.15,p[1]-.8]]}),{w:.5,c:'#efe6cf'}),[.4,.65,.9].map((q,i)=>rope(between(gaffAt,gaffEnd,q),[driver.x-(18-i*4),foot+7+i*8],.45))]
  }
  const gaff=o=>[S.gaff.boom&&!(o.alt&&S.gaff.boom.later)?(z=>pole([driver.x-1,z],[driver.x-1-S.gaff.boom.feet,z+(S.gaff.boom.rise??1.5)],S.gaff.boom.thick,S.gaff.boom.thick*.7,S.paint?.gaff??'#6b4a2b'))(rail(driver.x-4,o)+(S.gaff.clear??7)-1):'',S.gaff.tail?pole([gaffAt[0]+S.gaff.tail*Math.cos(S.gaff.up),gaffAt[1]-S.gaff.tail*Math.sin(S.gaff.up)],gaffAt,S.gaff.thick*.8,S.gaff.thick,S.paint?.gaff??'#6b4a2b'):'',pole(gaffAt,gaffEnd,S.gaff.thick,S.gaff.thick*.6,S.paint?.gaff??'#6b4a2b'),rope(gaffEnd,[driver.x,driver.cap],.8),rope(between(gaffEnd,gaffAt,.45),[driver.x,driver.cap-1],.8)]
  const jib=(key,o)=>{const a=[fore.x+5,fore.topTree-8],b=[boomEnd[0]-4,boomEnd[1]+1.4],c=[fore.x+15,rail(S.length-6,o)+14];return [triangle(key+'jib',a,b,c),many(span(.03,.97,.04).map(t=>{const p=between(a,b,t);return [[p[0]-.1,p[1]-.25],[p[0]+.4,p[1]+.25]]}),{w:.6,c:ROPE}),tackle(c,[fore.x+6,rail(fore.x+6,o)+1],2,.3)]}
  const staysail=(key,o)=>{const a=[fore.x+4,fore.tree+(fore.topTree-fore.tree)*.55],b=[onSprit(s.low.feet*.9)[0],onSprit(s.low.feet*.9)[1]+3],c=[fore.x+9,rail(S.length-6,o)+9];return [triangle(key+'stay',a,b,c),many(span(.03,.97,.05).map(t=>{const p=between(a,b,t);return [[p[0]-.1,p[1]-.25],[p[0]+.4,p[1]+.25]]}),{w:.6,c:ROPE}),tackle(c,[fore.x+3,rail(fore.x+3,o)+1],2,.3)]}
  const sprit=()=>{
    const t=s.low.thick/24,cross=(f,a=1.15)=>[onSprit(f,t*a),onSprit(f,-t*a)]
    return [pole(onSprit(s.from??0),onSprit(s.low.feet),s.low.thick,s.low.thick*.66,S.paint?.sprit),many(span((s.from??0)+4,s.low.feet-4,5).flatMap(f=>[cross(f),cross(f+.24)]),{w:.7,c:S.paint?.band??IRON}),
      s.gammon?many(s.gammon.f.flatMap(f=>span(0,7,1).map(i=>[onSprit(f+i*.32,t*1.2),[s.gammon.x+i*.12+(f-s.gammon.f[0])*.9,s.gammon.z]])),{w:1,c:ROPE}):'',
      s.boom?[pole(onSprit(s.boomFrom,t+s.boom.thick/24+.2),boomEnd,s.boom.thick,s.boom.thick*.6),areas([[onSprit(s.low.feet-1.3,-t),onSprit(s.low.feet+.3,-t),onSprit(s.low.feet+.3,t+s.boom.thick/12+.9),onSprit(s.low.feet-1.3,t+s.boom.thick/12+.9)]],'#5a4632',{w:.8}),many([0,.3,.6,.9].map(k=>[onSprit(s.boomFrom+4+k,-t*1.1),onSprit(s.boomFrom+4+k,t*3.2)]),{w:.9,c:ROPE}),
        rope(onSprit(s.low.feet,t),onSprit(s.low.feet+s.boom.feet*.55,t),.5,2.4),many([.15,.3,.45].map(q=>[onSprit(s.low.feet+s.boom.feet*q,t+.6),onSprit(s.low.feet+s.boom.feet*q,-1)]),{w:.45,c:ROPE})]:'',
      [s.low.feet*.56,s.low.feet*.62].map(f=>{const p=onSprit(f,t*1.5);return [ring(...p,.55,{f:'#4a3828',w:.7}),ring(...p,.24,{f:'#e8dcc0',w:.4})]}),
      // Dolphin striker: a spar that spreads the stays below the jib-boom.
      s.striker?[pole(onSprit(s.low.feet,-t),[onSprit(s.low.feet)[0]+.6,onSprit(s.low.feet)[1]-s.striker],8,5),rope([onSprit(s.low.feet)[0]+.6,onSprit(s.low.feet)[1]-s.striker],boomEnd,.8),rope([onSprit(s.low.feet)[0]+.6,onSprit(s.low.feet)[1]-s.striker],s.strikerTo,.8)]:'']
  }
  const spritsail=()=>{const p=onSprit(s.low.feet*.78),r=s.yard.thick/24;return [pole([p[0]-4,p[1]-r-t0],[p[0]+4,p[1]-r-t0],s.yard.thick,s.yard.thick,S.paint?.gaff??'#6b4a2b'),ring(p[0],p[1]-r-t0,r*1.1,{f:S.paint?.gaff??'#6b4a2b',w:.8}),ring(p[0],p[1]-r-t0,r*.7,{w:.4,c:'#c9a56b'})]},t0=s.low.thick/24
  /** Lifts, foot ropes, jeers, halyards, braces, sheets, clewlines, buntlines and bowlines. */
  function running(set,o){
    const out=[]
    masts.forEach(([name,m],n)=>{
      if(!m.yards)return
      const z=m.at,h=m.yards.map(y=>y[1].feet/2),behind=masts[n-1]?.[1],ahead=masts[n+1]?.[1],low=feet(m,o)
      const aft=[behind?[behind.x,behind.tree-2]:ahead?[ahead.x-.7,ahead.tree-7]:null,behind?[behind.x+.8,behind.tree+1.5]:ahead?[ahead.x-.7,ahead.cap]:null,behind?[behind.x+1,behind.topTree-.4]:ahead?[ahead.x,ahead.topTree]:null]
      if(name==='main')aft[0]=[S.taff+8,rail(S.taff+8,o)]
      m.yards.forEach(([,y],i)=>{
        const e=h[i]-.8,up=i===0?m.cap-.4:i===1?m.topCap-.3:m.truck-1.2
        out.push([-1,1].map(k=>[rope([m.x+k*e,z[i]+.2],[m.x+.5,up],.5),block(m.x+k*e,z[i]-.1,.34),rope([m.x+k*e,z[i]],[m.x+k*1.2,z[i]-.3],.45,2.5)]),many([-.15,.15].map(q=>[[m.x-1.2,z[i]+q],[m.x+1.4,z[i]+q]]),{w:.9,c:ROPE}))
        if(aft[i]){const a=[m.x+(aft[i][0]<m.x?-1:1)*(h[i]-.5),z[i]],p=between(a,aft[i],.09);out.push(rope(a,p,.8),block(...p,.34),many([[p,aft[i]],[[p[0],p[1]-.28],[aft[i][0],aft[i][1]-.5]]],{w:.5,c:ROPE}),block(...aft[i],.32))}
      })
      out.push([-1,1].map(k=>tackle([m.x+k*1.4,m.tree-.9],[m.x+k*1.4,z[0]+1.1],4,.42)))
      if(z[1])out.push(line([[m.x+.95,z[1]+.5],[m.x+.95,m.topTree-.6]],{w:1,c:ROPE}),rope([m.x+.6,m.topTree-.6],[m.x-m.wide*.5,m.tree+6],.6),tackle([m.x-m.wide*.5,m.tree+6],[m.x-m.wide*.8,rail(m.x-m.wide*.8,o)+1],3,.36))
      if(z[2])out.push(rope([m.x+1.5,z[2]+.3],[m.x+1.5,m.truck-1.2],.6))
      if(!set)return
      m.yards.forEach((_,i)=>{
        if(m.bare?.includes(i))return
        const foot=i?z[i-1]+1.1:low+.1,half=i?(h[i-1]-1.3)*.94:h[0]*.9
        out.push([-1,1].map(k=>{const c=[m.x+k*half,foot],q=[m.x+k*2.4,z[i]-.7];return [rope(c,q,.5),rope([c[0]-k*.35,c[1]],[q[0]+k*.4,q[1]],.5),block(...q,.3),block(c[0]-k*.15,c[1]+.1,.34)]}))
        if(i<2)out.push((i?[-.35,.35]:[-.6,-.25,.25,.6]).map(k=>{const x=m.x+k*h[i];return [rope([x,z[i]-.4],[x,foot+1],.4),block(x,z[i]+.8,.22)]}))
        if(i)out.push([-1,1].map(k=>[rope([m.x+k*half,foot],[m.x+k*(h[i-1]-.8),z[i-1]+.1],.9),i===1?rope([m.x+k*(h[0]-.8),z[0]-.5],[m.x+k*1.6,z[0]-.7],.6):'']))
        else out.push(rope([m.x-h[0]*.9,low],[Math.max(S.taff+3,m.x-h[0]*.9-16),rail(Math.max(S.taff+3,m.x-h[0]*.9-16),o)],.9),rope([m.x+h[0]*.9,low],[Math.min(S.length+4,m.x+h[0]*.9+8),rail(Math.min(S.length-4,m.x+h[0]*.9+8),o)-1],.9))
        // Bowlines that pull the weather edge forward.
        if(i<2&&name!=='mizzen'){const r=q=>[m.x+(i?h[1]*.9:h[0]*.94),z[i]-(z[i]-foot)*q],j=[r(.5)[0]+3,r(.62)[1]];out.push(many([.38,.55,.72].map(q=>[r(q),j]).concat([[j,[j[0]+14,j[1]-(i?5:14)]]]),{w:.45,c:ROPE}))}
      })
    })
    return out
  }
  /** Groups of the rigging behind and before the hull, as [part, drawing]. */
  return {onSprit,boomEnd,mast,top,shrouds,stays,sails,running,triangle,cloth,gaff,spanker,jib,staysail,sprit,spritsail,gaffAt,gaffEnd,rope,
    yards:sail=>masts.flatMap(([,m])=>(m.yards??[]).map(([id,y],i)=>part(id,yard(m,m.at[i],y),yardWork(m,m.at[i],y,i,sail&&!m.bare?.includes(i))))),
    studding:()=>part('booms',masts.filter(([n,m])=>n!=='mizzen'&&m.yards).flatMap(([,m])=>[0,1].filter(i=>m.yards[i]).map(i=>booms(m,m.at[i],m.yards[i][1])))),
    bar,RED,dots,square}
}
