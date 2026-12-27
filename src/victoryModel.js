import * as T from 'three'
import {modelKit,mix,smooth,tint,PAINT,SIDE,DECK,CLOTH,WOOD,METAL,REED} from './modelKit.js'
import {lineAt} from './resolution/plan.js'
import * as plan from './shipyard/victory/plan.js'
import {named,start} from './partMarks.js'

// HMS Victory as she fought at Trafalgar in 1805, for the ships register. Hull, decks, ports, masts and yards stand where
// src/shipyard/victory/plan.js measured them on the plans in Greenwich. All places here are in feet as there: x forward from the
// after end of the lower gun deck, y up from the top of the keel, z to starboard. The finished model is turned into metres.
const FOOT=.3048,MIDDLE=94,WATER=21,{gunDeck,middleDeck,upperDeck,quarterDeck,forecastle,poop,lines,rigged,spars,stem,post,counter,beak}=plan
const black='#1f1c1a',ochre='#bd8a3a',red='#8a2a1c',buff='#c79b52',copper='#6e4531',gold=tint('#c9983a'),iron=[.022,.023,.026],rope=[.03,.024,.018],hemp=[.16,.115,.06],dark=[.012,.011,.01]
const pine=tint('#b58a50'),oak=tint('#7c5530'),planks=tint('#b3946a'),tar=tint('#26211d'),hammock=tint('#b9ad8c'),fresh=tint('#a9824a'),within=tint('#b08a4c')
const unit=a=>{const l=Math.hypot(...a)||1;return a.map(q=>q/l)},between=(a,b,k)=>a.map((q,i)=>mix(q,b[i],k)),range=(n,f)=>Array.from({length:n},(_,i)=>f(i))

/* ---- the hull ---- */
const upward=list=>[...list].map(([x,z])=>[z,x]).sort((a,b)=>a[0]-b[0]),stemLine=upward(stem),postLine=upward(post),sternLine=upward(counter)
const stemX=y=>lineAt(stemLine,y),sternX=y=>y<sternLine[0][0]?lineAt(postLine,y):lineAt(sternLine,y),tuck=counter[0][1]
const breaks=[36.4,81.2,140.4],step=.04
/** Upper edge of the side. The nettings with the hammocks stand on it. */
const railAt=x=>x<breaks[0]?plan.railAt(x)+.6:x<breaks[1]?Math.max(plan.railAt(x),lineAt(quarterDeck,x)+4.3):x<breaks[2]?plan.railAt(x):Math.max(plan.railAt(x),lineAt(forecastle,x)+1.3)
const shelf=x=>lineAt(upperDeck,x)+1.35
const sections=new Map,sectionAt=x=>{const k=Math.round(x*20)/20;if(!sections.has(k))sections.set(k,plan.section(k));return sections.get(k)}
/** Half the breadth outside the planks. */
function half(x,y){
  const c=sectionAt(x);let h=c.at(-1)[0]-Math.max(0,y-c.at(-1)[1])*.035
  for(let i=1;i<c.length;i++)if(c[i][1]>=y){const [a,b]=[c[i-1],c[i]];h=mix(a[0],b[0],(y-a[1])/((b[1]-a[1])||1));break}
  // Below the counter the planks run in to the sternpost.
  if(y<tuck){const long=mix(7,15,smooth(14,tuck,y)),k=Math.min(1,Math.max(0,(x-sternX(y))/long));h=Math.max(.6,h*Math.sqrt(k*(2-k)))}
  // At the bow they meet the stem.
  if(y<shelf(x)&&x>174){const k=Math.min(1,Math.max(0,(stemX(y)-x)/8));h=Math.min(h,13*Math.sqrt(k*(2-k)))}
  return Math.max(.45,h+.33)
}
const battery=[
  {deck:gunDeck,ports:plan.lowerPorts,w:3.4,h:2.9,sill:2.4,long:9.5,r:.98,cal:.163},
  {deck:middleDeck,ports:plan.middlePorts,w:3.1,h:2.75,sill:2.1,long:9.5,r:.9,cal:.148},
  {deck:upperDeck,ports:plan.upperPorts,w:2.8,h:2.6,sill:1.9,long:9,r:.76,cal:.117},
  {deck:quarterDeck,ports:plan.quarterPorts,w:2.7,h:2.3,sill:1.4,long:7.5,r:.72,cal:.117}]
const low=(b,x)=>lineAt(b.deck,x)+b.sill,high=(b,x)=>low(b,x)+b.h
const rows=[()=>15.5,()=>18,()=>20,()=>22.4,x=>mix(22.4,low(battery[0],x),.5),...battery.slice(0,2).flatMap(b=>[x=>low(b,x),x=>high(b,x),x=>high(b,x)+.9]),shelf,shelf,x=>low(battery[2],x),x=>high(battery[2],x),x=>mix(high(battery[2],x),lineAt(quarterDeck,x)+1.4,.5),x=>lineAt(quarterDeck,x)+1.4,x=>lineAt(quarterDeck,x)+3.7,x=>lineAt(quarterDeck,x)+3.9,x=>mix(lineAt(quarterDeck,x)+3.9,railAt(x),.5),railAt]
const firstOf=[5,8,13,16],SHELF=12 // the row where the ports of each deck begin, and the first row above the beakhead
const stations=(()=>{
  const s=[...range(66,i=>-14.4+i*3),...range(15,i=>173.4+i),...battery.flatMap(b=>b.ports.flatMap(x=>[x,x+b.w])),...breaks.flatMap(x=>[x-step,x+step]),beak,...range(12,i=>-1+i*1.4)].sort((a,b)=>a-b)
  return s.filter((x,i)=>!i||x-s[i-1]>.02)
})()

/** The painted side: copper, planks and the three yellow bands that Nelson's captains had round the rows of guns. */
const PW=4096,PH=1024,SHOWN=800,X0=-20,X1=212,Y0=14.5,Y1=60
const across=x=>(x-X0)/(X1-X0),upright=y=>(Y1-y)/(Y1-Y0)*SHOWN/PH,skinMap=(x,y)=>[across(x),1-upright(y)]
function sidePaint(){
  const canvas=Object.assign(document.createElement('canvas'),{width:PW,height:PH}),c=canvas.getContext('2d'),X=x=>across(x)*PW,Y=y=>upright(y)*PH
  let seed=11;const random=()=>(seed=seed*16807%2147483647)/2147483647
  const strip=(lower,upper,style,from=X0,to=X1)=>{
    c.fillStyle=style;c.beginPath();const n=60,x=i=>mix(from,to,i/n)
    for(let i=0;i<=n;i++)c[i?'lineTo':'moveTo'](X(x(i)),Y(upper(x(i))));for(let i=n;i>=0;i--)c.lineTo(X(x(i)),Y(lower(x(i))));c.closePath();c.fill()
  }
  const on=(line,by)=>x=>lineAt(line,x)+by
  c.fillStyle=black;c.fillRect(0,0,PW,PH)
  strip(on(lines.waleHigh,0),on(lines.middle,-1.5),ochre);strip(on(lines.middle,1.5),on(lines.channel,-1.1),ochre);strip(on(lines.channel,1.1),on(lines.sheer,0),ochre)
  // Every plank has its own shade, seams and butts between them, and streaks of weather.
  const seam=k=>x=>mix(22.6,lineAt(lines.sheer,x),k/24)
  for(let k=0;k<40;k++){
    strip(seam(k),seam(k+1),random()<.5?`rgba(0,0,0,${(random()*.16).toFixed(3)})`:`rgba(255,236,200,${(random()*.09).toFixed(3)})`)
    strip(x=>seam(k)(x)-.05,x=>seam(k)(x)+.05,'rgba(0,0,0,.42)')
    c.fillStyle='rgba(0,0,0,.4)';for(let x=X0+(k*37%24);x<X1;x+=24){const y=Y(seam(k+1)(x));c.fillRect(X(x),y,1.6,Y(seam(k)(x))-y);for(const d of [-.35,.35])for(const q of [.3,.7])c.fillRect(X(x+d),mix(y,Y(seam(k)(x)),q),1.5,1.5)}
  }
  for(let i=0;i<520;i++){const x=random()*PW,y=random()*SHOWN*.72,h=10+random()*70;c.fillStyle=i%3?`rgba(20,14,8,${(random()*.1).toFixed(3)})`:`rgba(235,225,205,${(random()*.07).toFixed(3)})`;c.fillRect(x,y,1+random()*4,h)}
  c.fillStyle=copper;c.fillRect(0,Y(22.3),PW,SHOWN-Y(22.3))
  for(let j=0,y=22.3;y>Y0;y-=1.17,j++)for(let x=X0-(j%2)*2;x<X1;x+=4){c.fillStyle=random()<.35?`rgba(70,120,100,${(random()*.35).toFixed(3)})`:`rgba(0,0,0,${(random()*.2).toFixed(3)})`;c.fillRect(X(x),Y(y),PW*4/(X1-X0),PH*.02);c.fillStyle='rgba(0,0,0,.4)';c.fillRect(X(x),Y(y),1.4,Y(y-1.17)-Y(y));c.fillRect(X(x),Y(y),PW*4/(X1-X0),1.4)}
  // The name on the counter
  c.fillStyle=black;c.fillRect(0,SHOWN,PW,PH-SHOWN)
  c.fillStyle='#e0b458';c.textAlign='center';c.textBaseline='middle';c.font='600 150px Georgia,"Times New Roman",serif'
  ;[...'VICTORY'].forEach((letter,i)=>c.fillText(letter,150+i*165,SHOWN+118))
  return canvas
}
const NAME=(u,v)=>[(20+u*1250)/PW,1-(SHOWN+14+v*200)/PH]
/** Sailcloth with and without reef bands, the white ensign, the union flag and the flag of a vice-admiral of the white. */
const field=(x,y,w,h)=>(u,v)=>[(x+4+u*(w-8))/2048,1-(y+4+v*(h-8))/2048]
const REEFED=field(0,0,1024,1024),SAIL=field(1024,0,1024,1024),ENSIGN=field(0,1024,1024,512),UNION=field(0,1536,1024,512),ADMIRAL=field(1024,1024,768,512)
function clothPaint(){
  const canvas=Object.assign(document.createElement('canvas'),{width:2048,height:2048}),c=canvas.getContext('2d')
  c.fillStyle='#fff';c.fillRect(0,0,2048,2048)
  let seed=5;const random=()=>(seed=seed*16807%2147483647)/2147483647
  for(const x of [0,1024]){
    for(let i=0;i<30;i++){const w=1024/30;c.fillStyle=`rgba(120,92,50,${(random()*.13).toFixed(3)})`;c.fillRect(x+i*w,0,w,1024);c.fillStyle='rgba(70,50,20,.3)';c.fillRect(x+i*w,0,2,1024)}
    c.fillStyle='rgba(70,50,20,.2)';for(const y of [0,1008])c.fillRect(x,y,1024,16);for(const e of [0,1012])c.fillRect(x+e,0,12,1024)
    if(!x)for(const y of [110,205,300,395]){c.fillStyle='rgba(90,66,30,.2)';c.fillRect(0,y,1024,20);c.fillStyle='rgba(70,48,20,.75)';for(let i=0;i<60;i++)c.fillRect(i*17+8,y+4,2.4,34)}
  }
  const union=(x,y,w,h)=>{
    c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.fillStyle='#1d2f63';c.fillRect(x,y,w,h)
    const bar=(a,b,wide,style)=>{const d=[b[0]-a[0],b[1]-a[1]],l=Math.hypot(...d),n=[-d[1]/l*wide/2,d[0]/l*wide/2];c.fillStyle=style;c.beginPath();c.moveTo(a[0]+n[0],a[1]+n[1]);c.lineTo(b[0]+n[0],b[1]+n[1]);c.lineTo(b[0]-n[0],b[1]-n[1]);c.lineTo(a[0]-n[0],a[1]-n[1]);c.closePath();c.fill()}
    for(const [a,b] of [[[x,y],[x+w,y+h]],[[x,y+h],[x+w,y]]]){bar(a,b,h*.2,'#f4f0e4');bar(a,b,h*.075,'#b3222b')}
    for(const [k,style] of [[.33,'#f4f0e4'],[.2,'#b3222b']]){c.fillStyle=style;c.fillRect(x+w/2-h*k/2,y,h*k,h);c.fillRect(x,y+h/2-h*k/2,w,h*k)}
    c.restore()
  }
  const cross=(x,y,w,h)=>{c.fillStyle='#f4f0e4';c.fillRect(x,y,w,h);c.fillStyle='#b3222b';c.fillRect(x+w/2-h*.08,y,h*.16,h);c.fillRect(x,y+h*.42,w,h*.16)}
  cross(0,1024,1024,512);union(0,1024,470,215);union(0,1536,1024,512);cross(1024,1024,768,512)
  return canvas
}

function build(kit){
  const {using,face,sheet,spar,bar,ball,box,tube,line}=kit,guns=[],recoils=[]
  const paint=(colour,draw,kind=PAINT)=>using({kind,colour:typeof colour==='string'?tint(colour):colour},draw)
  const place=(x,y,side,row=99)=>{const bow=row<SHELF?stemX(y):beak,q=Math.min(bow,Math.max(sternX(y),x));return [q,y,side*half(q,y)]}
  function outward(x,y,side,row){
    const bow=row<SHELF?stemX(y):beak,q=Math.min(bow-.02,Math.max(sternX(y)+.02,x)),e=.3,a=Math.max(sternX(y),q-e),b=Math.min(bow,q+e)
    return unit([-(half(b,y)-half(a,y))/(b-a),-(half(q,y+e)-half(q,y-e))/(2*e),side])
  }
  const skin=(x,y,side,out=0,row=99)=>{const p=place(x,y,side,row),n=outward(x,y,side,row);return p.map((q,i)=>q+n[i]*out)}

  // The side, open where the ports are
  const portOf=(a,b,row)=>{const i=firstOf.indexOf(row);return i>=0&&battery[i].ports.some(x=>a>x-.01&&b<x+battery[i].w+.01)}
  for(const side of [1,-1]){
    const grid=rows.map((f,j)=>stations.map(x=>{
      const y=Math.min(f(x),railAt(x)),p=place(x,y,side,j),open=y>lineAt(upperDeck,x)+.3&&x>81||y>lineAt(quarterDeck,x)
      let i
      // Within, the bulwarks are painted; below deck it is dark.
      using({kind:SIDE,colour:open?within:dark},()=>{i=kit.vertex(p,outward(x,y,side,j),skinMap(p[0],y))})
      return {p,i}
    }))
    for(let j=0;j<rows.length-1;j++)for(let i=0;i<stations.length-1;i++){
      const [a,b,d,e]=[grid[j][i],grid[j][i+1],grid[j+1][i+1],grid[j+1][i]]
      if(j===SHELF-1||a.p[0]===b.p[0]&&d.p[0]===e.p[0]||e.p[1]-a.p[1]<.002&&d.p[1]-b.p[1]<.002||portOf(stations[i],stations[i+1],j))continue
      kit.index.push(a.i,b.i,e.i,b.i,d.i,e.i)
    }
  }
  // Wales, mouldings and rails stand out from it. A port cuts through them.
  function strake(lower,upper,out,colour,from=-15,to=188,row=99){
    for(const side of [1,-1])paint(colour,()=>{
      const xs=stations.filter(x=>x>=from&&x<=to)
      for(let i=0;i<xs.length-1;i++){
        const a=xs[i],b=xs[i+1];let gaps=[[lower,upper]]
        if(b-a<.06)continue
        for(const g of battery)if(g.ports.some(x=>a>x-.01&&b<x+g.w+.01))gaps=gaps.flatMap(([l,u])=>[[l,x=>Math.min(u(x),low(g,x))],[x=>Math.max(l(x),high(g,x)),u]])
        for(const [l,u] of gaps){
          if(u(a)-l(a)<.04||u(b)-l(b)<.04)continue
          const [p,q,r,s]=[skin(a,l(a),side,out,row),skin(b,l(b),side,out,row),skin(b,u(b),side,out*.8,row),skin(a,u(a),side,out*.8,row)]
          if(Math.abs(p[0]-q[0])<.01)continue
          const n=[outward(a,l(a),side,row),outward(b,l(b),side,row)],k=[[p,n[0]],[q,n[1]],[r,n[1]],[s,n[0]]].map(([v,m])=>kit.vertex(v,m,[v[0],v[1]]))
          kit.index.push(k[0],k[1],k[2],k[0],k[2],k[3])
          face([s,r,skin(b,u(b),side,-.05,row),skin(a,u(a),side,-.05,row)],null,[0,1,0]);face([p,q,skin(b,l(b),side,-.05,row),skin(a,l(a),side,-.05,row)],null,[0,-1,0])
        }
      }
    })
  }
  const on=(l,by=0)=>x=>lineAt(l,x)+by
  strake(on(lines.waleLow),on(lines.waleHigh),.42,black,-1,186,0);strake(on(lines.middle,-1.5),on(lines.middle,1.5),.26,black,-6,188,0)
  strake(on(lines.channel,-1.1),on(lines.channel,1.1),.22,black,-9,188,0);strake(on(lines.sheer,-.28),on(lines.sheer,.28),.34,black,-10,beak)
  strake(x=>railAt(x)-1.35,x=>railAt(x)-1.05,.22,black,-14.4,81);strake(x=>railAt(x)-.45,railAt,.32,black,-14.4,beak)
  // The upper edge of the side is as thick as the frames.
  for(const side of [1,-1])paint(black,()=>{for(let i=0;i<stations.length-1;i++){const a=stations[i],b=stations[i+1];if(b>beak||b-a<.03)continue
    const step=Math.abs(railAt(a)-railAt(b))>1;if(step)continue
    const p=skin(a,railAt(a),side,.36),q=skin(b,railAt(b),side,.36),w=v=>[v[0],v[1],v[2]-side*1.25];face([p,q,w(q),w(p)],null,[0,1,0]);face([w(p),w(q),[...w(q)].map((v,k)=>k===1?v-.5:v),[...w(p)].map((v,k)=>k===1?v-.5:v)],null,[0,0,-side])}})

  /* ---- guns, ports and lids ---- */
  cannon=named('cannon',cannon)
  function cannon(b,x,y,z,side,{carriage}={}){
    const home=[(x-MIDDLE)*FOOT,(y-WATER)*FOOT,z*FOOT],first=kit.index.length,r=b.r,l=b.long,at=(d,up=0)=>[x,y+up+d*.02,z+side*(d-l*.52)]
    paint(iron,()=>{
      const shape=b.short?[[-.9,.3],[-.5,.45],[0,.95],[.3,1],[1.4,.96],[1.6,.86],[3.6,.8],[3.8,.9],[4.3,.86]]:[[-1,.26],[-.72,.36],[-.42,.22],[-.05,.84],[.1,1],[.3,.94],[l*.28,.88],[l*.29,.94],[l*.31,.8],[l*.5,.74],[l*.51,.8],[l*.53,.68],[l*.88,.5],[l*.95,.62],[l,.58]]
      bar(shape.map(([d])=>at(d)),k=>shape[Math.round(k*(shape.length-1))][1]*r,9)
      const end=shape.at(-1)[0];paint([.002,.002,.002],()=>face(range(9,i=>{const w=i/9*2*Math.PI,q=b.cal/FOOT/2*1.1;return [x+Math.cos(w)*q,y+end*.02+Math.sin(w)*q,z+side*(end-l*.52+.03)]}),null,[0,0,side]))
      if(carriage)spar([x-r*1.15,y,z-side*l*.1],[x+r*1.15,y,z-side*l*.1],.24,.24,6)
      const mouth=at(end+.1);guns.push({at:[(mouth[0]-MIDDLE)*FOOT,(mouth[1]-WATER)*FOOT,mouth[2]*FOOT],way:[0,.03,side],cal:b.cal,home})
    })
    if(carriage)paint(tint('#b07f36'),()=>{
      const floor=y-r*1.95
      if(b.short)box(x,floor+.35,z-side*1.1,1.5,r*.9,5.4)
      else for(const s of [1,-1])for(const [d,h,e] of [[-2.9,.55,1.5],[-1.4,.95,1.6],[.2,1.5,1.7]])box(x+s*r*.86,floor+.55,z+side*(d-l*.06),.42,h*r+.2,e)
      if(!b.short){box(x,floor+.45,z-side*l*.17,r*1.5,.4,4.8);for(const d of [-2.7,.4])for(const s of [1,-1])paint(oak,()=>spar([x+s*r*1.02,floor+.5,z+side*(d-l*.06)],[x+s*(r*1.02+.36),floor+.5,z+side*(d-l*.06)],.52,.52,10))}
    })
    recoils.push([first,kit.index.length,home])
  }
  const EMPTY=battery[1].ports.at(-1) // Beatty's time knew 28 guns here for 30 ports; which stood empty is not recorded.
  start('gunport')
  for(const [i,b] of battery.entries())for(const x0 of b.ports)for(const side of [1,-1]){
    const x1=x0+b.w,x=(x0+x1)/2,y0=low(b,x),y1=high(b,x),corner=(q,y,out)=>skin(q,y,side,out),shut=x0===EMPTY
    if(x1>beak&&i>2)continue
    // The thickness of the side, painted red
    if(!shut)paint(red,()=>{const n=1.5,inn=p=>[p[0],p[1],p[2]-side*n],k=[[x0,low(b,x0)],[x1,low(b,x1)],[x1,high(b,x1)],[x0,high(b,x0)]].map(([q,y])=>corner(q,y,.02));for(let j=0;j<4;j++){const p=k[j],q=k[(j+1)%4];face([p,q,inn(q),inn(p)],null,[[0,1,0],[-1,0,0],[0,-1,0],[1,0,0]][j])}})
    if(i<3){
      const n=outward(x,y1,side,0),flat=unit([n[0],0,n[2]]),turn=shut?-1.5:1.12,edge=[corner(x0-.12,y1+.05,.3),corner(x1+.12,y1+.05,.3)],down=d=>edge.map(p=>[p[0]+flat[0]*Math.cos(turn)*d,p[1]+Math.sin(turn)*d,p[2]+flat[2]*Math.cos(turn)*d]),thick=[-flat[0]*Math.sin(turn)*.24,Math.cos(turn)*.24,-flat[2]*Math.sin(turn)*.24]
      const up=p=>p.map((q,k)=>q+thick[k]),a=edge,e=down(b.h+.15)
      paint(red,()=>face([a[0],a[1],e[1],e[0]],null,thick.map(q=>-q)));paint(black,()=>{face([a[0],a[1],e[1],e[0]].map(up),null,thick);face([e[0],e[1],up(e[1]),up(e[0])],null,[flat[0],.4,flat[2]]);for(const s of [0,1])face([a[s],e[s],up(e[s]),up(a[s])],null,[s?1:-1,0,0])})
      paint(iron,()=>{for(const q of [.24,.76]){const p=between(up(a[0]),up(a[1]),q),t=between(up(e[0]),up(e[1]),q);spar(p,t,.09,.07,4)}})
      if(!shut)for(const q of [.25,.75])line(between(e[0],e[1],q),corner(mix(x0,x1,q),y1+b.h*.95,.1),rope)
      if(shut)continue
    }
    const wall=half(x,(y0+y1)/2),open=i===3||i===2&&x>81&&x<140
    cannon(b,x,(y0+y1)/2-.1,side*(wall-(i===3?.6:.2)),side,{carriage:open})
  }
  start('hull')
  const bow={deck:forecastle,sill:1.6,h:2,long:8.5,r:.72,cal:.117},smasher={...bow,long:5.2,r:1.05,cal:.2,short:true}
  for(const side of [1,-1])for(const [b,x] of [[smasher,151.8],[bow,162.4]])cannon(b,x,lineAt(forecastle,x)+2.5,side*(half(x,49)-.2),side,{carriage:true})

  start('stern')
  /* ---- stern, galleries and head ---- */
  const wide=y=>lineAt([[30,17.8],[35,18],[36.4,17.6],[42.4,16.4],[49.4,14.9],[55.2,13.5],[61,12.6]],y),sternWide=y=>mix(half(sternX(y),y),Math.max(half(sternX(y),y),wide(y)),smooth(31,35,y))
  const crown=k=>mix(56.2,61,Math.cos(Math.min(1,Math.abs(k))**2.2*1.45)),bulge=y=>1.7*smooth(31,36,y)
  const S=(k,y,out=0)=>[sternX(y)-bulge(y)*(1-k*k)-out,y,k*sternWide(y)]
  paint(black,()=>{sheet(18,14,(u,v)=>S(u*2-1,mix(tuck,55.3,v)));sheet(30,4,(u,v)=>{const k=u*2-1;return S(k,mix(55.3,crown(k),v))})})
  // Below the counter up to the transom
  paint(black,()=>{for(const side of [1,-1])for(let i=0;i<10;i++){const x=i*1.6-.7,q=x+1.6,z=half(x,tuck+.02),t=half(q,tuck+.02);face([[x,tuck,side*half(x,tuck-.05)],[x,tuck,side*z],[q,tuck,side*t],[q,tuck,side*half(q,tuck-.05)]],null,[0,-1,0])}})
  using({kind:SIDE,colour:[1,1,1]},()=>sheet(12,1,(u,v)=>S(mix(-.47,.47,u),mix(33.2,35.6,v),.08),(u,v)=>NAME(u,1-v)))
  const glass=[.018,.028,.04]
  /** A row of sash windows on a curved wall W(u,y,out), u from a to b. */
  function windows(W,a,b,y0,y1,n,out){
    const at=(u,y,o)=>W(mix(a,b,u),mix(y0,y1,y),o),frame=(u0,u1,v0,v1,o,colour,kind)=>paint(colour,()=>face([at(u0,v0,o),at(u1,v0,o),at(u1,v1,o),at(u0,v1,o)],null,out),kind)
    paint(ochre,()=>sheet(n*5,1,(u,v)=>at(u,v,.03)))
    for(let i=0;i<n;i++){
      const u0=(i+.14)/n,u1=(i+.86)/n
      paint(glass,()=>sheet(4,1,(u,v)=>at(mix(u0,u1,u),mix(.1,.9,v),.12)),METAL)
      const w=(u1-u0),fine=tint('#e6d6ae')
      for(let j=0;j<=3;j++)frame(u0+w*(j/3)-.0055*9/n,u0+w*(j/3)+.0055*9/n,.1,.9,.22,fine);for(let j=0;j<=4;j++)paint(fine,()=>sheet(3,1,(u,v)=>at(mix(u0,u1,u),.1+.2*j+(v-.5)*.024,.2)))
    }
    for(let i=0;i<=n;i++)paint(gold,()=>spar(at(Math.min(.995,Math.max(.005,i/n)),0,.12),at(Math.min(.995,Math.max(.005,i/n)),1,.12),.2,.16,5))
    for(const v of [-.03,1.03])paint(gold,()=>bar(range(13,i=>at(i/12,v,.2)),.2,6))
  }
  const tiers=[[36.4,42.4],[43.8,49.4],[50.6,55.2]]
  for(const [a,b] of tiers)windows((u,y,o)=>S(u,y,o),-.95,.95,a+.35,b-.2,9,[-1,0,0])
  // Carving on the taffrail: leaves on both sides of a shell
  paint(gold,()=>{
    bar(range(41,i=>S(i/20-1,crown(i/20-1),.1)),.3,6);bar(range(25,i=>S(i/12-1,55.9,.12)),.14,5)
    for(const s of [1,-1])for(let i=0;i<9;i++){const k=.12+i*.082,y=58.7-i*.17,p=S(s*k,y,.12);ball(p[0],p[1],p[2],.1,.2,.42,6);const q=S(s*(k+.03),y+(i%2?.42:-.42),.12);ball(q[0],q[1],q[2],.09,.3,.17,6)}
    for(let i=-3;i<=3;i++){const p=S(i*.013,58.2,.14),q=S(i*.034,59.4-Math.abs(i)*.12,.18);spar(p,q,.1,.17,5)}
  })
  paint(iron,()=>{for(const z of [1,-1]){const p=S(z*.31,32.2,.06);box(p[0],p[1]-.8,p[2],.12,1.7,3.2)}}) // chase ports, shut
  // The galleries on the quarters run into the stern.
  const bow0=y=>8.8-Math.max(0,y-37)*.13,swell=y=>smooth(29.6,34.4,y)*(1-smooth(55.6,58.4,y))
  const G=side=>(u,y,o=0)=>{const x=mix(bow0(y)-(1-smooth(29.6,36,y))*5,sternX(y),u),w=half(x,y),full=Math.max(w,sternWide(y))+1.1*Math.sin(Math.PI*Math.min(1,u*1.15)),k=swell(y)*Math.sin(Math.min(1,u*3.4)*Math.PI/2)**.8;return [x+(u<.12?o:0),y,side*(mix(w,full,k)+o)]}
  for(const side of [1,-1]){
    const W=G(side)
    paint(black,()=>sheet(16,18,(u,v)=>W(u,mix(29.7,58.4,v),.02)))
    for(const [i,[a,b]] of tiers.entries())windows(W,.1,.97,a+.35,b-.2,i===2?4:5,[0,0,side])
    paint(gold,()=>{for(const y of [35.2,33.6,56.2])bar(range(13,i=>W(i/12,y,.1)),.13,5);const p=W(.55,31,.4);ball(p[0],p[1],p[2],1,.6,.5,8);ball(p[0],p[1]-.7,p[2],.45,.5,.35,8)})
  }
  start('rudder')
  // Rudder, its irons and the sternpost
  const helm=[[14.5,-3.9,2.7],[17,-3.9,2.4],[21,-3.8,1.8],[26,-3.2,.2],[29.6,-2.9,-.6],[33,-2.6,-.8]]
  paint(black,()=>{for(const s of [1,-1])for(let i=0;i<helm.length-1;i++){const [y,a,b]=helm[i],[q,d,e]=helm[i+1];face([[a,y,s*.55],[b,y,s*.6],[e,q,s*.6],[d,q,s*.55]],null,[0,0,s])}for(let i=0;i<helm.length-1;i++){const [y,a]=helm[i],[q,d]=helm[i+1];face([[a,y,-.55],[a,y,.55],[d,q,.55],[d,q,-.55]],null,[-1,0,0])}})
  paint(iron,()=>{for(const y of [19.6,25])for(const s of [1,-1])box(1,y,s*.75,6,.5,.18)})
  start('figurehead')
  // The knee of the head, its cheeks, rails and gratings
  const lower=[[181.6,15.2],[187.7,17.7],[192.3,23.3],[197,26.5],[203.3,33],[205.1,37.7],[205.8,41.6],[205.6,45.8]],upper=[[185.6,38.6],[186.6,38.6],[190,37.6],[194,37.6],[198,39],[201.5,41.6],[204,44.6],[205,46.6]]
  const along=(list,k)=>{const q=k*(list.length-1),i=Math.min(list.length-2,Math.floor(q));return between(list[i],list[i+1],q-i)},thick=k=>mix(.95,.5,k)
  paint(black,()=>{
    for(const s of [1,-1])sheet(14,4,(u,v)=>{const p=between(along(lower,u),along(upper,u),v);return [p[0],p[1],s*thick(u)]})
    sheet(14,1,(u,v)=>{const p=along(lower,u);return [p[0]+.02,p[1],(v*2-1)*thick(u)]});sheet(14,1,(u,v)=>{const p=along(upper,u);return [p[0],p[1],(v*2-1)*thick(u)]})
    bar(stem.map(([x,y])=>[x,y,0]).filter(p=>p[1]>14),.75,8)
  })
  const reach=x=>lineAt([[171,14.6],[176,11.6],[180,9.4],[186,6.6],[192,4.7],[198,2.8],[204.4,1.2]],x),railing=[
    [[172,46.4],[175,43.4],[180,41.6],[187,41.6],[194,43],[200,45.4],[203.8,48.4]],[[173.5,41.6],[178,39],[184,38],[192,39],[199,41.8],[204,45.6]],[[177,37.4],[182,35.2],[189,35.2],[196,37.4],[202,41.2]]]
  const curve=(list,n=22)=>range(n+1,i=>{const x=mix(list[0][0],list.at(-1)[0],i/n);return [x,lineAt(list,x)]})
  for(const side of [1,-1]){
    railing.forEach((r,i)=>{const pts=curve(r).map(([x,y])=>[x,y,side*reach(x)*(1-i*.13)]);paint(black,()=>bar(pts,.36,7));paint(gold,()=>bar(pts.map(([x,y,z])=>[x,y+.1,z+side*.22]),.2,5))})
    paint(black,()=>{for(const [x,x2] of [[180,180.4],[185.6,186],[191,191.4],[196,196.4]]){const r=reach(x),a=lineAt(railing[0],x),b=lineAt(railing[2],x2);bar([[x,a,side*r],[x+.2,mix(a,b,.5),side*r*.82],[x2,b-.6,side*r*.45]],.3,6)}})
    for(const list of [[[184,31.2],[191,32],[198,34.6],[203.4,39.4]],[[184,27.6],[191,28.2],[198,31.2],[204,36.8]]])paint(gold,()=>bar(curve(list,14).map(([x,y],i)=>[x,y,side*Math.max(thick(i/14)+.1,half(Math.min(x,185.6),y)-(x>185.6?(x-185.6)*.9:0))]),.3,6))
    // Carved leaves between the cheeks and the trailboard
    paint(gold,()=>{for(let i=0;i<13;i++){const u=i/12,x=mix(187.5,203.6,u),y=mix(29.8,38.4,u**1.6);ball(x,y+(i%2?.5:-.45),side*(thick(u)+.08),.62,.3,.12,6)}})
    // Hawse holes for the cables
    for(const [x,y] of [[180.4,30.2],[183.4,30.6]]){const p=skin(x,y,side,.12,0),n=outward(x,y,side,0);paint(tint('#8a8a86'),()=>spar(p.map((q,k)=>q-n[k]*.2),p.map((q,k)=>q+n[k]*.12),.95,.95,14));paint([.002,.002,.002],()=>spar(p,p.map((q,k)=>q+n[k]*.16),.66,.66,12))}
    // Seats of ease and the gratings where the crew washed
    paint(fresh,()=>{box(182.4,39,side*5,3.4,1.7,2.4);for(let i=0;i<13;i++){const x=178.5+i*1.5;box(x,mix(39,42.6,(x-178.5)/19)-.4,side*(reach(x)*.88+1)/2,.32,.22,Math.max(.3,reach(x)*.88-1))}for(const q of [.3,.55,.8])bar(range(8,i=>{const x=177.5+i*2.8;return [x,mix(39,42.6,(x-178.5)/19)-.2,side*Math.max(1,reach(x)*.88*q)]}),.13,4)})
  }
  // The flat bulkhead above the head, with its two doors
  paint(ochre,()=>{const y0=shelf(beak)-.1,y1=railAt(beak-.1),w=y=>half(beak,y);for(let i=0;i<6;i++){const a=mix(y0,y1,i/6),b=mix(y0,y1,(i+1)/6);face([[beak,a,-w(a)],[beak,a,w(a)],[beak,b,w(b)],[beak,b,-w(b)]],null,[1,0,0])}})
  paint(black,()=>{for(const y of [shelf(beak)+.1,railAt(beak-.1)-.2,44.6])spar([beak+.15,y,-half(beak,y)],[beak+.15,y,half(beak,y)],.3,.3,6);for(const z of [-9.2,9.2])box(beak+.06,shelf(beak),z,.12,5.4,2.4);for(const z of [-13,-6,-2.6,2.6,6,13])box(beak+.12,shelf(beak),z,.3,railAt(beak-.1)-shelf(beak),.45)})
  using({kind:DECK,colour:planks},()=>{for(let i=0;i<11;i++){const x=beak+i,q=x+1;face([[x,40.9,half(x,40.9)],[q,40.9,half(q,40.9)],[q,40.9,-half(q,40.9)],[x,40.9,-half(x,40.9)]],null,[0,1,0])}})

  /** A man or a figure of the carving, h feet tall. */
  function figure(x,y,z,{h=5.6,coat='#23304f',legs='#d8cfb8',hat='#1b1a19',belt,face:skinTone='#c58f68',dir=1,arm}={}){
    const k=h/5.6
    paint(legs,()=>{for(const s of [1,-1])spar([x,y,z+s*.32*k],[x,y+2.6*k,z+s*.26*k],.26*k,.3*k,5)})
    paint(coat,()=>{tube(x,z,.42*k,.62*k,y+2.4*k,y+4.6*k,{n:8,taper:.86});for(const s of [1,-1])bar(arm&&s>0?[[x,y+4.4*k,z+s*.55*k],[x+dir*.9*k,y+4.3*k,z+s*.7*k],[x+dir*1.7*k,y+4.8*k,z+s*.6*k]]:[[x,y+4.4*k,z+s*.55*k],[x+dir*.1*k,y+3.4*k,z+s*.85*k],[x+dir*.4*k,y+2.7*k,z+s*.7*k]],.2*k,5)})
    if(belt)paint(belt,()=>{for(const s of [1,-1])bar([[x+dir*.44*k,y+4.4*k,z+s*.4*k],[x+dir*.5*k,y+3.5*k,z],[x+dir*.44*k,y+2.8*k,z-s*.36*k]],.07*k,4)})
    paint(skinTone,()=>ball(x,y+5.05*k,z,.34*k,.42*k,.33*k,8))
    if(hat==='bicorne')paint(black,()=>{ball(x,y+5.5*k,z,.38*k,.3*k,.75*k,8);ball(x,y+5.72*k,z,.2*k,.28*k,.42*k,6)})
    else if(hat)paint(hat,()=>{tube(x,z,.36*k,.36*k,y+5.32*k,y+5.85*k,{n:8});tube(x,z,.56*k,.56*k,y+5.3*k,y+5.38*k,{n:8})})
  }
  // Figurehead of 1803: the royal arms under a crown, between a sailor and a marine
  const F=[205.4,46.2,0],shield=(z0,z1,y0,y1,colour)=>paint(colour,()=>sheet(4,4,(u,v)=>{const z=mix(z0,z1,u),y=mix(y0,y1,v),d=(z*z)/(1.62**2)+((y-49)/2.3)**2;return [F[0]+.95-.55*Math.min(1.6,d),y-(1-Math.min(1,Math.abs(z)/1.6))*(y<48?.5:0),z]}))
  shield(-1.45,0,49,50.9,'#a8252a');shield(0,1.45,49,50.9,'#d9a63c');shield(-1.45,0,47,49,'#24478f');shield(0,1.45,47,49,'#a8252a')
  paint(gold,()=>{
    bar(range(25,i=>{const w=i/24*2*Math.PI,z=1.62*Math.sin(w),y=48.95+2.15*Math.cos(w);return [F[0]+.55,y,z*(y<48?.9:1)]}),.2,6)
    for(const [z,y] of [[-.72,50.4],[-.72,49.7],[.72,47.4],[.72,48],[.72,48.6]])ball(F[0]+1,y,z,.12,.15,.45,6);bar([[F[0]+1,50.6,.4],[F[0]+1.05,49.9,1],[F[0]+1,49.4,.5]],.13,5);bar([[F[0]+1,47.3,-.9],[F[0]+1,48.6,-.9],[F[0]+1,48.4,-.4],[F[0]+1,47.3,-.5]],.1,5)
    tube(F[0]+.3,0,.95,.95,51.1,51.55,{n:16});for(let i=0;i<8;i++){const w=i*Math.PI/4;ball(F[0]+.3+.95*Math.cos(w),51.8,.95*Math.sin(w),.2,.3,.2,6)}
    for(const w of [0,Math.PI/2])bar(range(9,i=>{const q=i/8*Math.PI;return [F[0]+.3+.95*Math.cos(q)*Math.cos(w),51.6+1.15*Math.sin(q),.95*Math.cos(q)*Math.sin(w)]}),.13,5);ball(F[0]+.3,53,0,.26,.3,.26,8)
    ball(F[0]-.2,46.4,0,1.3,.7,1.5,10);for(const s of [1,-1])bar(range(9,i=>[F[0]-2.6+i*.3,45.4+Math.sin(i*.8)*.35,s*(1.1+.3*Math.cos(i))]),.24,6)
  })
  paint('#a8252a',()=>ball(F[0]+.3,51.75,0,.78,.75,.78,8))
  figure(F[0]-.7,46.1,2,{h:5,coat:'#27467f',legs:'#e7dfca',hat:'#1b1a19',dir:1});figure(F[0]-.7,46.1,-2,{h:5,coat:'#a52a25',legs:'#e7dfca',hat:'#1b1a19',belt:'#efe9da',dir:1})
  start('lantern')
  // Lanterns over the taffrail
  for(const [z,k] of [[-6.4,.85],[0,1.1],[6.4,.85]]){const p=S(z/12.6,59.4),x=p[0]-2.2*k,y=61.6
    paint(iron,()=>{bar([[p[0],58.6,z],[p[0]-1.8*k,59.6,z],[x,y,z]],.13,5)});paint(tint('#d7b46a'),()=>tube(x,z,.62*k,.62*k,y+.25,y+2.1*k,{n:6,taper:1.35}),METAL)
    paint(gold,()=>{tube(x,z,.75*k,.75*k,y,y+.3,{n:6});tube(x,z,.98*k,.98*k,y+2.1*k,y+2.35*k,{n:6});tube(x,z,.9*k,.9*k,y+2.35*k,y+3.1*k,{n:6,taper:.25});ball(x,y+3.3*k,z,.18*k,.25*k,.18*k,6);for(let i=0;i<6;i++){const w=i/6*2*Math.PI;spar([x+.62*k*Math.cos(w),y+.25,z+.62*k*Math.sin(w)],[x+.84*k*Math.cos(w),y+2.1*k,z+.84*k*Math.sin(w)],.07,.07,4)}})}

  /* ---- decks ---- */
  function deck(l,from,to,{colour=planks,inset=1.1,step=4}={}){
    const n=Math.ceil((to-from)/step),y=x=>lineAt(l,x),w=x=>Math.max(.2,half(Math.min(beak-.05,Math.max(sternX(y(x))+.02,x)),y(x))-inset)
    using({kind:DECK,colour},()=>{for(let i=0;i<n;i++){const a=mix(from,to,i/n),b=mix(from,to,(i+1)/n);face([[a,y(a),w(a)],[b,y(b),w(b)],[b,y(b),-w(b)],[a,y(a),-w(a)]],null,[0,1,0])}})
  }
  start('deck')
  for(const l of [gunDeck,middleDeck])deck(l,0,172,{colour:tint('#4a3a26',.5),step:8})
  deck(upperDeck,-7,beak-.1);deck(quarterDeck,-10,breaks[1]);deck(forecastle,breaks[2],beak-.1);deck(poop,-13.4,breaks[0])
  // Bulkheads and beams where the decks end; the great cabin lies behind the one below the poop.
  const wallAt=(x,l,colour,side,h)=>paint(colour,()=>{const y=lineAt(l,x),w=half(x,y+1)-1.1;face([[x,y,-w],[x,y,w],[x,y+h,w-.2],[x,y+h,-w+.2]],null,[side,0,0])})
  wallAt(24,quarterDeck,ochre,1,6.3);wallAt(38,upperDeck,ochre,1,6.2);wallAt(158,upperDeck,tint('#6b5230'),-1,6.4)
  paint(tint('#d8c9a4'),()=>{for(const [x,l] of [[breaks[0],poop],[breaks[1],quarterDeck],[breaks[2],forecastle]]){const y=lineAt(l,x),w=half(x,y)-1.1;box(x,y-1,0,.7,1.05,w*2)}})
  function railingAt(x,y,w,n,open=0){paint(black,()=>{for(const s of [1,-1]){spar([x,y+3.1,s*open],[x,y+3.1,s*w],.2,.2,6);for(let i=0;i<=n;i++){const z=s*mix(open,w,i/n);spar([x,y,z],[x,y+3.1,z],.13,.13,5)}}})}
  railingAt(breaks[0]-.4,lineAt(poop,36),half(36,54)-1.4,9);railingAt(breaks[1]-.4,lineAt(quarterDeck,80),half(80,46)-7,5);railingAt(breaks[2]+.5,lineAt(forecastle,141),half(141,47)-7,5)
  // Gangways along the waist, and the beams that carry the boats
  for(const side of [1,-1]){
    using({kind:DECK,colour:planks},()=>{for(let i=0;i<15;i++){const a=mix(breaks[1],breaks[2],i/15),b=mix(breaks[1],breaks[2],(i+1)/15),y=x=>mix(lineAt(quarterDeck,81),lineAt(forecastle,141),(x-81)/59)-.1,w=x=>half(x,y(x))-1,p=[[a,y(a),side*w(a)],[b,y(b),side*w(b)],[b,y(b),side*(w(b)-5)],[a,y(a),side*(w(a)-5)]];face(p,null,[0,1,0]);paint(oak,()=>{face([p[2],p[3],...[p[3],p[2]].map(q=>[q[0],q[1]-.5,q[2]])],null,[0,0,-side]);face(p.map(q=>[q[0],q[1]-.5,q[2]]),null,[0,-1,0])})}})
    paint(iron,()=>{for(let i=0;i<9;i++){const x=85+i*6.6,z=side*(half(x,46)-6);spar([x,45.7,z],[x,49,z],.08,.08,5)}});for(const h of [47.4,48.9])line([85,h,side*(half(85,46)-6)],[137.8,h,side*(half(137,46)-6)],hemp)
  }
  paint(oak,()=>{for(const x of [88,97,106,115,124])box(x,45,0,1.1,.9,(half(x,45)-5)*2)})
  function boat(x,y,z,l,w,{colour='#e4dcc6',strakes='#1f1c1a',oars=0}={}){
    const d=w*.42,at=(u,v)=>{const s=u*2-1,round=Math.sqrt(Math.max(0,1-Math.abs(s<0?s*.93:s)**(s<0?5:2.6))),a=(v-.5)*Math.PI,p=Math.sign(Math.sin(a))*Math.abs(Math.sin(a))**.75;return [x+s*l/2,y+d*(1-Math.cos(a))+d*.22*s*s,z+w/2*round*p]}
    paint(colour,()=>sheet(16,12,at));paint('#8a6a42',()=>sheet(14,8,(u,v)=>{const p=at(mix(.03,.97,u),mix(.08,.92,v));return [p[0],p[1]+.18,p[2]*1+(z-p[2])*.04]}))
    paint(strakes,()=>{for(const v of [0,1])bar(range(17,i=>at(i/16,v)),.16,5);bar(range(17,i=>at(i/16,.5)),.14,5)})
    paint(fresh,()=>{for(let i=1;i<7;i++){const a=at(.1+i*.115,.06),b=at(.1+i*.115,.94);box((a[0]+b[0])/2,a[1]-.6,z,.8,.14,Math.abs(a[2]-b[2]))}})
    if(oars)paint(pine,()=>{for(let i=0;i<oars;i++)spar([x-l*.36,y+d+.2,z+(i-oars/2)*.32],[x+l*.36,y+d+.25,z+(i-oars/2)*.32],.12,.09,5)})
  }
  boat(103,46.1,0,34,9.4,{oars:8});boat(100,46.1,8.4,28,6.6,{colour:'#2b3e63',oars:5});boat(105,46.1,-8.4,31,6.2,{colour:'#d8c28e',strakes:'#7a2a1c',oars:6})
  start('spares')
  // Spare topmasts and yards beside the boats
  paint(pine,()=>{for(const s of [1,-1])for(const i of [0,1])spar([84,47-i*.2,s*(12.6-i*1.3)],[139,48.2-i*.2,s*(12.6-i*1.3)],.62,.45,8)})
  start('hatch')
  function hatch(x0,x1,h,l,kind){
    const x=(x0+x1)/2,y=lineAt(l,x),L=x1-x0
    paint(oak,()=>{for(const s of [1,-1]){box(x,y,s*h,L+.8,.95,.5);box(x+s*L/2,y,0,.5,.95,h*2)}});paint(dark,()=>face([[x0,y+.12,-h],[x1,y+.12,-h],[x1,y+.12,h],[x0,y+.12,h]],null,[0,1,0]))
    if(kind==='ladder')paint(fresh,()=>{for(let i=0;i<5;i++)box(x0+.8+i*(L-1.6)/4,y+.72-i*.16,0,.7,.12,h*1.5)})
    else paint(fresh,()=>{const n=Math.round(L/.75),m=Math.round(h*2/.75);for(let i=0;i<=n;i++)box(x0+L*i/n,y+.72,0,.22,.2,h*2);for(let i=0;i<=m;i++)box(x,y+.76,-h+h*2*i/m,L,.2,.22)})
  }
  hatch(87.2,97.6,4.6,upperDeck,'grate');hatch(99.4,105.4,4.4,upperDeck,'ladder');hatch(118.6,124.6,3.4,upperDeck,'ladder');hatch(127.4,132.8,3.6,upperDeck,'grate')
  hatch(62.2,67.6,3,quarterDeck,'ladder');hatch(51,56.4,2.4,quarterDeck,'grate');hatch(153.6,158,2.2,forecastle,'grate')
  start('deck')
  // Skylight on the poop, chests of signal flags, wheel, binnacle, belfry, galley funnel and knights
  {const y=lineAt(poop,11);paint(oak,()=>{box(11,y,0,7.4,1.5,5);box(11,y+1.5,0,7.4,1.3,.3)});paint(glass,()=>{for(const s of [1,-1])for(let i=0;i<5;i++)face([[8+i*1.35,y+1.55,s*2.4],[9.1+i*1.35,y+1.55,s*2.4],[9.1+i*1.35,y+2.75,s*.25],[8+i*1.35,y+2.75,s*.25]],null,[0,1,s])},METAL)
    paint('#d8cdb0',()=>{for(const s of [1,-1])box(-9.5,lineAt(poop,-9),s*5.4,2.6,2.6,8)});paint(['#a8252a','#24478f','#d9a63c','#efe9da'][0],()=>{for(const s of [1,-1])for(let i=0;i<8;i++)paint(['#a8252a','#24478f','#d9a63c','#efe9da'][i%4],()=>box(-8.14,lineAt(poop,-9)+.5+(i%2)*1,s*(2.4+Math.floor(i/2)*1.7),.12,.75,1.2))})}
  {const y=lineAt(quarterDeck,33.6);paint(tint('#5e3a1f'),()=>{for(const d of [-.9,.9]){bar(range(25,i=>[33.6+d,y+3.3+2.1*Math.cos(i/12*Math.PI),2.1*Math.sin(i/12*Math.PI)]),.17,6);for(let i=0;i<5;i++){const a=i*Math.PI/5,c=Math.cos(a)*2.9,s=Math.sin(a)*2.9;spar([33.6+d,y+3.3+c,s],[33.6+d,y+3.3-c,-s],.1,.1,5)}}spar([31.9,y+3.3,0],[35.3,y+3.3,0],.42,.42,10);for(const d of [-1.7,1.7])box(33.6+d,y,0,.4,3.2,1.1)});paint(oak,()=>box(38.8,y,0,1.7,3.6,4.2));paint(glass,()=>{for(const z of [-1.2,1.2])box(37.93,y+2.2,z,.08,.9,1.1)},METAL)}
  {const y=lineAt(forecastle,143);paint(ochre,()=>{for(const z of [-1.3,1.3])box(141.6,y,z,.6,5.4,.5);box(141.6,y+5.4,0,1.5,.5,4);tube(141.6,0,.8,2,y+5.9,y+6.7,{n:10,taper:.3})});paint(tint('#c79a3a'),()=>{tube(141.6,0,.78,.78,y+3,y+4.6,{n:14,taper:.55})},METAL);paint(iron,()=>{box(147,y,0,2.2,4.6,2.2);tube(147,0,1,1,y+4.6,y+5.7,{n:12});box(146.4,y+5.2,0,2.6,.9,2.1)})}
  paint(oak,()=>{for(const [x,l] of [[76.4,quarterDeck],[85.6,upperDeck],[158.6,forecastle],[168,forecastle]])for(const s of [1,-1]){box(x,lineAt(l,x),s*2.6,.8,3.6,.8)}for(const [x,l] of [[76.4,quarterDeck],[158.6,forecastle],[168,forecastle]])box(x,lineAt(l,x)+2.5,0,.6,.6,7)})
  start('ladder')
  for(const side of [1,-1]){ // ladders from the waist and to the poop
    const ladder=(x0,y0,x1,y1,z,w=2.6)=>paint(fresh,()=>{for(const s of [-1,1])spar([x0,y0,z+s*w/2],[x1,y1,z+s*w/2],.18,.18,4);for(let i=1;i<9;i++)box(mix(x0,x1,i/9),mix(y0,y1,i/9)-.05,z,.75,.12,w)})
    ladder(86,lineAt(upperDeck,85),81.6,lineAt(quarterDeck,81),side*8.6);ladder(136,lineAt(upperDeck,136),140,lineAt(forecastle,141),side*8.6);ladder(41.4,lineAt(quarterDeck,41),37,lineAt(poop,36),side*11.4)
  }
  start('hammocks')
  // Nettings with the rolled hammocks along the rails, as a wall against musket shot
  for(const side of [1,-1])for(const [a,b,up] of [[3,35.8,.1],[37.2,80.6,.1],[82,139.8,2.7],[141.4,171.6,1.6]]){
    const n=Math.round((b-a)/1.15),at=(x,y)=>{const e=railAt(x)+up;return [x,e+y,side*(half(Math.min(beak-.1,x),railAt(x))-.45)]}
    for(let i=0;i<n;i++){const x=mix(a,b,(i+.5)/n),p=at(x,0),t=.9+.12*Math.sin(i*12.9);using({kind:REED,colour:hammock.map(q=>q*t)},()=>tube(p[0],p[2],.56,.62,p[1],p[1]+2.5+.12*Math.sin(i*7.7),{n:7,taper:.86}))}
    paint(iron,()=>{for(let i=0;i<=Math.round((b-a)/5.8);i++){const x=mix(a,b,i/Math.round((b-a)/5.8));for(const s of [-.78,.78]){const p=at(x,0);spar([p[0],p[1]-up-.3,p[2]+s*.8],[p[0],p[1]+2.4,p[2]+s],.09,.07,4)}}})
    for(const s of [-.82,.82])for(const h of [.7,1.5,2.3])for(let i=0;i<12;i++){const p=at(mix(a,b,i/12),h),q=at(mix(a,b,(i+1)/12),h);p[2]+=s;q[2]+=s;line(p,q,hemp)}
  }
  start('ladder')
  // Steps up the side, fenders and the chests in the channels
  for(const side of [1,-1]){
    paint(black,()=>{for(let i=0;i<17;i++){const y=22.8+i*1.35,p=skin(85,y,side,.2,0);box(85,y,p[2],2.3,.24,1.1)}})
    paint(black,()=>{for(const x of [91.2,94.2,107.6,123.8]){const pts=range(17,i=>skin(x,mix(24,railAt(x)-.4,i/16),side,.32,0));bar(pts,.3,5)}})
  }

  /* ---- channels, masts and rigging ---- */
  const channels={mizzen:49.4,main:44.4,fore:44.8},cord=(a,b,r=.13)=>paint(rope,()=>spar(a,b,r,r,4))
  const deadeye=([x,y,z])=>paint(tar,()=>ball(x,y,z,.44,.46,.26,8))
  const setUp=(foot,head,r)=>{ // two deadeyes with their lanyard, and the shroud above them
    const l=Math.hypot(...foot.map((q,i)=>q-head[i])),a=between(foot,head,.5/l),b=between(foot,head,3.9/l)
    deadeye(a);deadeye(b);for(const d of [-.24,0,.24])line([a[0]+d,a[1],a[2]],[b[0]+d,b[1],b[2]],hemp);cord(b,head,r)
    return b
  }
  const gear={}
  for(const [name,m] of Object.entries(rigged)){
    start('mast')
    const y=channels[name],xs=[...m.shrouds].sort((a,b)=>a-b),stays=m.stays.map(x=>x),all=[...xs,...stays],x0=Math.min(...all)-1.5,x1=Math.max(...all)+2,mizzen=name==='mizzen',out=mizzen?2:2.7
    const headAt=s=>[m.x,m.tree+1.6,s*1.5]
    for(const side of [1,-1]){
      const edge=x=>side*(half(x,y)+out)
      paint(black,()=>{for(let i=0;i<8;i++){const a=mix(x0,x1,i/8),b=mix(x0,x1,(i+1)/8),k=[[a,side*(half(a,y)-.2)],[b,side*(half(b,y)-.2)],[b,edge(b)],[a,edge(a)]];kit.prism(k,k,y-.35,y);face(k.map(([x,z])=>[x,y-.35,z]),null,[0,-1,0])}for(let i=0;i<5;i++){const x=mix(x0+1,x1-1,i/4);bar([[x,y-2.3,side*(half(x,y-2.3)+.1)],[x,y-.35,edge(x)-side*.4]],.24,5)}})
      const lowers=xs.map(x=>{
        const f=[x,y+.2,edge(x)-side*.15],foot=mizzen?lineAt(lines.sheer,x)-.6:lineAt(lines.channel,x)-1.5
        paint(iron,()=>{const p=skin(x,foot,side,.3,0);spar(f,p,.1,.12,4);ball(p[0],p[1],p[2],.24,.26,.16,6)})
        return setUp(f,headAt(side),mizzen?.13:.17)
      })
      stays.forEach((x,i)=>{const f=[x,y+.2,edge(x)-side*.2];setUp(f,i<stays.length-1||mizzen&&i<1?[m.x+1,m.topTree+1,side*.6]:[m.x+1.6,m.truck-9,side*.3],.09)})
      // Ratlines, and the futtock staves below the top
      const head=headAt(side),first=lowers[0],last=lowers.at(-1),top0=Math.max(first[1],last[1]),rungs=Math.floor((m.tree-6-top0)/1.35)
      for(let i=1;i<rungs;i++){const h=top0+i*1.35,at=p=>between(p,head,(h-p[1])/(head[1]-p[1]));for(let j=0;j<lowers.length-1;j++)line(at(lowers[j]),at(lowers[j+1]),hemp)}
      // Topmast shrouds from the edge of the top
      const n=mizzen?4:6,rim=range(n,i=>[m.x-1-i*(mizzen?1.4:1.75)+1.6,m.tree+.6,side*(m.wide-.35)]),peak=[m.x+2.2,m.topTree+.6,side*.6]
      const ups=rim.map(p=>{const l=Math.hypot(...p.map((q,i)=>q-peak[i])),b=between(p,peak,2.4/l);deadeye(between(p,peak,.4/l));deadeye(b);line(p,b,hemp);cord(b,peak,.1);line([p[0],p[1]-1,p[2]],[m.x-.4,m.tree-6.5,side*1.9],rope);return b})
      for(let i=1;i<Math.floor((m.topTree-m.tree-4)/1.5);i++){const h=m.tree+3+i*1.5,at=p=>between(p,peak,(h-p[1])/(peak[1]-p[1]));line(at(ups[0]),at(ups.at(-1)),hemp)}
      for(const d of [-.8,.5])line([m.x+2+d,m.topTree+.4,side*3.2],[m.x+3,m.truck-10,0],rope)
    }
    const r=k=>k/24,low0=r(m.low.thick),mid=r(m.top.thick),slim=r(m.gallant.thick),foot=lineAt(mizzen?quarterDeck:name==='main'?upperDeck:forecastle,m.x)-3
    const X1=m.x+low0*.75+mid*.95+.2,X2=X1+mid*.7+slim+.2
    paint(tint(buff),()=>spar([m.x,foot,0],[m.x,m.tree-2.4,0],low0,low0*.86,16),WOOD)
    paint(black,()=>{spar([m.x,m.tree-2.5,0],[m.x,m.cap,0],low0*.86,low0*.74,12)})
    // Iron hoops, painted yellow like the mast before the battle
    paint(tint('#b98d47'),()=>{for(let h=foot+9;h<m.tree-4;h+=mizzen?4.2:3.6)tube(m.x,0,low0*1.05,low0*1.05,h,h+.4,{n:16})})
    // The top: a platform round in front, square behind, with a rail and netting
    const w=m.wide,round=[[m.x-w*.62,-w],[m.x+w*.35,-w],[m.x+w*.72,-w*.62],[m.x+w*.86,0],[m.x+w*.72,w*.62],[m.x+w*.35,w],[m.x-w*.62,w]]
    paint(black,()=>{kit.prism(round.map(([x,z])=>[m.x+(x-m.x)*.94,z*.94]),round,m.tree,m.tree+.55,{lidColour:tint('#6a5436')});face(round.map(([x,z])=>[m.x+(x-m.x)*.94,m.tree,z*.94]),null,[0,-1,0])
      for(const z of [-1.9,1.9])box(m.x,m.tree-1,z,w*1.4,.9,.6);for(const x of [-2,2])box(m.x+x,m.tree-.4,0,.6,.5,w*1.9);for(const s of [1,-1])box(m.x,m.tree-4,s*(low0*.86+.25),low0*1.5,3.2,.7)
      spar([m.x-w*.6,m.tree+3.8,-w*.95],[m.x-w*.6,m.tree+3.8,w*.95],.17,.17,6);for(let i=0;i<=6;i++)spar([m.x-w*.6,m.tree+.5,mix(-w*.95,w*.95,i/6)],[m.x-w*.6,m.tree+3.8,mix(-w*.95,w*.95,i/6)],.11,.11,4)
      box(m.x+(X1-m.x)/2,m.cap-1.5,0,low0*2+mid*2+1,1.6,low0*2) })
    paint(pine,()=>{spar([X1,m.tree-.8,0],[X1,m.topTree,0],mid,mid*.74,12);spar([X2,m.topTree-.6,0],[X2,m.truck-9,0],slim,slim*.7,9);spar([X2,m.truck-9,0],[X2,m.truck,0],slim*.55,slim*.3,7)},WOOD)
    paint(black,()=>{spar([X1,m.topTree,0],[X1,m.topCap,0],mid*.76,mid*.66,9);for(const s of [1,-1])box(X1,m.topTree-.3,s*.8,5,.4,.3);for(const d of [-1.4,0,1.6])box(X1+d,m.topTree,0,.3,.3,d?5:7);box((X1+X2)/2,m.topCap-.9,0,mid*1.6+slim*2+.8,.9,mid*1.7)})
    paint(gold,()=>{tube(X2,0,.42,.42,m.truck,m.truck+.35,{n:10});ball(X2,m.truck+.45,0,.3,.2,.3,8)})
    gear[name]={m,X1,X2,front:[m.x+low0+.4,X1+mid+.3,X2+slim+.25]}
  }

  /* ---- yards and sails ---- */
  const TURN=.24,ahead=[Math.cos(TURN),0,Math.sin(TURN)],beam=[-Math.sin(TURN),0,Math.cos(TURN)],canvas=tint('#efe3c6'),off=(o,a,b,up=0)=>[o[0]+ahead[0]*a+beam[0]*b,o[1]+up,ahead[2]*a+beam[2]*b]
  const pull=(from,to)=>line(from,to,hemp)
  start('mast')
  for(const [name,{m,front}] of Object.entries(gear)){
    const yards=m.yards.map(([,s],i)=>{
      const r=s.thick/24,o=[front[i]+r+(i?0:1.2),m.at[i],0],l=s.feet/2,tip=(s,k=1)=>off(o,0,s*l*k)
      paint(black,()=>{for(const s of [1,-1]){spar(tip(s,0),tip(s,.45),r,r*.9,9);spar(tip(s,.45),tip(s,1),r*.9,r*.45,9)}});paint(tar,()=>spar(off(o,-1.4,0),off(o,-.1,0),r*.8,r*.8,8))
      for(const s of [1,-1]){
        const stirrups=range(6,j=>tip(s,.12+j*.165).map((q,k)=>k===1?q-(j%5?2.9:.4):q));for(let j=0;j<5;j++){pull(stirrups[j],stirrups[j+1]);if(j)pull(stirrups[j],tip(s,.12+j*.165))}
        // Lifts to the cap above, and braces that run aft
        pull(tip(s,.97),[front[Math.min(2,i+(i<2?1:0))]-1,i===0?m.cap-1:i===1?m.topCap-1:m.truck-6,s*.4])
        if(i<2&&name!=='mizzen'||i===1){for(const [q,reach] of [[.98,9]])paint(pine,()=>{spar(off(o,r+.5,s*l*.42),off(o,r+.5,s*(l*q+(name==='mizzen'?3:reach*(i?.6:.8)))),.32,.22,7)});paint(iron,()=>{for(const q of [.62,.97])spar(off(o,0,s*l*q),off(o,r+.55,s*l*q),.12,.12,5)})}
      }
      return {o,l,r,tip}
    })
    const after=name==='main'?gear.mizzen:name==='fore'?gear.main:null
    yards.forEach(({tip},i)=>{for(const s of [1,-1])pull(tip(s,.98),after?[after.m.x+2,[after.m.tree-9,after.m.tree+8,after.m.topTree-4][i],s*1.2]:i?[gear.main.m.x-1,[0,gear.main.m.tree-3,gear.main.m.topTree-5][i],s]:[gear.main.m.x-3,60,s*17])})
    // Topsails and topgallants stand full, sheeted home to the yards below.
    for(const i of [1,2]){
      const up=yards[i],down=yards[i-1],a=up.l*.9,b=down.l*(i===1?.86:.84),top=up.o[1]-up.r,bottom=down.o[1]+down.r+.5,h=top-bottom,belly=h*(i===1?.17:.15),x0=up.o[0]+up.r*.6,x1=down.o[0]+down.r*.4
      const at=(u,v)=>{const k=2*u-1,arch=(1-k*k),o=[mix(x0,x1,v),0,0],p=off(o,belly*Math.sin(Math.PI*Math.min(1,.08+.88*v))*(1-.62*k*k)*(1+.12*k),-k*mix(a,b,v)*(1-.03*Math.sin(Math.PI*v)));p[1]=top-h*v+arch*h*.075*v*v;return p}
      using({kind:CLOTH,colour:canvas},()=>sheet(18,16,at,i===1?REEFED:SAIL))
      paint(hemp,()=>{bar(range(17,j=>at(j/16,1)),.12,4);for(const u of [0,1])bar(range(13,j=>at(u,j/12)),.1,4)})
      if(i===1)for(const s of [0,1]){for(const [v,w] of [[.62,.5],[.74,.62]])pull(at(s,v),[at(s,v)[0]+9,at(s,v)[1]-9,at(s,v)[2]*.7]);for(const u of [.3,.7])for(let j=0;j<7;j++){const p=at(u,j/7),q=at(u,(j+1)/7);pull([p[0]+.12,p[1],p[2]],[q[0]+.12,q[1],q[2]])}}
      for(const s of [1,-1])pull(at(s>0?0:1,1),off(down.o,0,s*down.l*.95))
    }
    // The courses hang in their gear, hauled up for the fight so that guns and decks are clear.
    if(name!=='mizzen'){
      const {o,l,r}=yards[0],deep=u=>4.6+3.4*Math.abs(Math.sin(u*Math.PI*4))+3*Math.exp(-(((Math.abs(2*u-1)-.52)/.12)**2))
      using({kind:CLOTH,colour:canvas},()=>sheet(56,8,(u,v)=>{const p=off(o,r+.2+Math.sin(Math.PI*v)*(1.5+.7*Math.abs(Math.sin(u*Math.PI*8))),-(2*u-1)*l*.92);p[1]=o[1]-r*.7-deep(u)*Math.sin(v*1.45);return p},(u,v)=>SAIL(u,v*.2)))
      paint(hemp,()=>bar(range(57,j=>{const u=j/56,p=off(o,r+.4,-(2*u-1)*l*.92);p[1]=o[1]-r*.7-deep(u)*.99;return p}),.14,4))
      for(const s of [1,-1])for(const q of [.52]){const p=off(o,0,s*l*q);p[1]-=9.5;pull(p,[m.x-30,lineAt(name==='main'?quarterDeck:upperDeck,m.x-30)+4,s*(half(m.x-30,46)-1)]);pull(p,[Math.min(172,m.x+26),48,s*(half(Math.min(172,m.x+26),46)-1)])}
    }
  }
  // Driver with gaff and boom, and the white ensign at the peak
  {
    const {m}=gear.mizzen,g=rigged.mizzen.x-1.6,throat=m.tree-9,q=.16,swing=(d,y)=>[g-d*Math.cos(q),y,d*Math.sin(q)],peak=swing(50*Math.cos(.66),throat+50*Math.sin(.66)),boom=[swing(0,59.5),swing(58,64)],n=(a,b,k)=>between(a,b,k)
    paint(black,()=>{spar(swing(0,throat),peak,.6,.38,9);spar(boom[0],boom[1],.62,.45,9)})
    const cloth=(u,v)=>{const a=n(swing(.5,throat-1),n(swing(0,throat),peak,.93),u),b=n(swing(.5,62.4),swing(54,66),u),p=n(a,b,v),w=6.5*Math.sin(Math.PI*Math.min(1,u*.92+.03))*Math.sin(Math.PI*(.08+.84*v));a[1]-=.5;return [p[0]+w*.35,p[1]-(u>0?.6*(1-v):0),p[2]+w]}
    using({kind:CLOTH,colour:canvas},()=>sheet(16,16,cloth,(u,v)=>SAIL(1-u,v)));paint(hemp,()=>{bar(range(17,j=>cloth(j/16,1)),.12,4);bar(range(17,j=>cloth(1,j/16)),.12,4)})
    for(let i=0;i<13;i++){const p=cloth(0,i/12);paint(hemp,()=>bar(range(9,j=>{const w=j/8*2*Math.PI;return [m.x+1.15*Math.cos(w),p[1],1.15*Math.sin(w)]}),.08,3))}
    for(const k of [.35,.65,.95])pull(n(swing(0,throat),peak,k),[m.x-.6,m.cap-1,0]);for(const s of [1,-1]){pull(peak,[-10,58,s*11]);pull(boom[1],[-12,59,s*7])}
    for(const s of [1,-1])pull(boom[1],[gear.mizzen.m.x,m.tree-2,s*1.4])
    flag([peak[0]-.4,peak[1]-1,peak[2]],30,15,ENSIGN);pull(peak,[-13.5,60,2])
  }
  /** Flags stream aft, a little to the lee side. */
  function flag([x,y,z],long,high,map){using({kind:CLOTH,colour:[1,1,1]},()=>sheet(26,8,(u,v)=>[x-u*long*.95,y-v*high-u*u*high*.2,z-u*long*.12+Math.sin(u*8.5+v*.7)*high*.12*Math.min(1,u*2.5)],map))}
  flag([gear.fore.X2-.3,rigged.fore.truck-.4,0],13,8.6,ADMIRAL)

  start('bowsprit')
  // Bowsprit, jib-boom and their rigging
  const S0=[stem[0][0]-13,lineAt(middleDeck,174)+4.4],slope=.5,sprit=(f,up=0,z=0)=>[S0[0]+f*Math.cos(slope)-up*Math.sin(slope),S0[1]+f*Math.sin(slope)+up*Math.cos(slope),z],sr=spars.bowsprit.thick/24,jr=spars.jibboom.thick/24,end=spars.bowsprit.feet,far=47+spars.jibboom.feet
  paint(tint(buff),()=>spar(sprit(6),sprit(end),sr,sr*.72,14),WOOD);paint(pine,()=>spar(sprit(47,sr+jr*.9),sprit(far,sr+jr*.9),jr,jr*.6,10),WOOD)
  paint(tint('#b98d47'),()=>{for(let f=22;f<end-6;f+=4.4)spar(sprit(f),sprit(f+.45),sr*1.05,sr*1.05,14)})
  paint(black,()=>{spar(sprit(end-1.4),sprit(end+.2),sr*1.02,sr*1.02,12);spar(sprit(end-1.4,sr+jr*.9),sprit(end+.2,sr+jr*.9),jr*1.5,jr*1.5,12);for(const s of [1,-1])box(sprit(end-9)[0],sprit(end-9)[1]-.4,s*(sr+.6),4.5,.8,.8);spar(sprit(end-.6,-.6),sprit(end,-13),.34,.2,7)})
  {const y=spars.spritsailYard,o=sprit(end-13,-sr-.7);paint(black,()=>{for(const s of [1,-1])spar(o,[o[0]-1.5*s,o[1],s*y.feet/2],y.thick/24,y.thick/48,8)});for(const s of [1,-1]){const tip=[o[0]-1.5*s,o[1],s*y.feet/2*.97];pull(tip,sprit(end,1));pull(tip,[172,48,s*13]);pull(tip,sprit(far-3,sr))}
    // Furled along its yard
    using({kind:CLOTH,colour:canvas},()=>{for(const s of [1,-1])bar(range(12,i=>[o[0]-1.4*s*(i/12),o[1]+.75+.12*Math.sin(i*2.3),s*(.8+i*2.2)]),k=>.62-.3*k,7)})}
  paint(hemp,()=>{for(const d of range(9,i=>i*.28))for(const s of [1,-1])spar([sprit(24)[0]+d,sprit(24)[1]+d*.55+sr*.5,s*sr],[197.4+d,38,s*.75],.12,.12,4)}) // gammoning
  for(const s of [1,-1]){cord(sprit(end-4,-.5,s*sr),[skin(180,37.6,s,.1,0)[0],37.6,skin(180,37.6,s,.1,0)[2]],.1);line(sprit(far-1,sr),sprit(end,-13),rope);line(sprit(end,-13),[190,40,s*6],rope);line(sprit(end-1,3.4,s*3),sprit(30,5,s*3.4),hemp)}
  cord(sprit(end-12,-sr),[203.6,33.6,0],.12);cord(sprit(end-4,-sr),[204.6,36.8,0],.12)
  /* Stays: thick ropes that hold the masts forward */
  const {mizzen:Z,main:M,fore:V}=gear,twice=(a,b,r)=>{cord(a,b,r);cord([a[0],a[1]+2,a[2]],[b[0]+1.6,b[1]+1.2,b[2]],r*.7)}
  twice([Z.m.x+1,Z.m.tree+1,0],[M.m.x-2,54,0],.16);twice([M.m.x+1.5,M.m.tree+1.5,0],[171.6,49.4,0],.22);twice([V.m.x+1.5,V.m.tree+1.5,0],sprit(48,sr),.2)
  cord([Z.X1,Z.m.topTree,0],[M.m.x-1,M.m.tree+3,0],.1);twice([M.X1,M.m.topTree,0],[V.m.x-1,V.m.tree+3,0],.16);twice([V.X1,V.m.topTree,0],sprit(end-4,sr+.4),.15)
  line([Z.X2,Z.m.truck-9,0],[M.X1,M.m.topTree-2,0],rope);line([M.X2,M.m.truck-9,0],[V.X1,V.m.topTree+4,0],rope);line([V.X2,V.m.truck-9,0],sprit(far-1,sr+jr),rope)
  // Jib and fore topmast staysail on their stays
  for(const [from,to,k0,k1,clew] of [[[V.X1+.6,V.m.topTree+2,0],sprit(far-4,sr+jr+.3),.1,.95,[185,69,9]],[[V.X1+.6,V.m.topTree-6,0],sprit(end-5,sr+1),.32,.93,[177,64,7]]]){
    cord(from,to,.09);const head=between(from,to,k0),tack=between(from,to,k1),at=(u,v)=>{const a=between(head,tack,v),b=between(head,clew,v),p=between(a,b,u),w=5.2*Math.sin(Math.PI*u)*Math.sin(Math.PI*v*.9);return [p[0]+w*.3,p[1]+(u>0?-Math.sin(Math.PI*u)*v*1.4:0),p[2]+w]}
    using({kind:CLOTH,colour:canvas},()=>sheet(12,16,at,SAIL));paint(hemp,()=>{bar(range(13,j=>at(j/12,1)),.1,4);bar(range(13,j=>at(1,j/12)),.1,4)});pull(clew,[165,49,14]);pull(clew,[165,49,-14])
  }
  // The union flag on the main topmast stay, as ordered for the battle
  {const a=[M.X1,M.m.topTree,0],b=[V.m.x-1,V.m.tree+3,0],p=between(a,b,.42),q=between(a,b,.62);using({kind:CLOTH,colour:[1,1,1]},()=>sheet(18,8,(u,v)=>{const s=between(q,p,1-u);return [q[0]-u*15,q[1]-v*8-u*1.2,-u*2+Math.sin(u*8+v)*.8]},UNION));pull(q,p)}

  /* ---- anchors ---- */
  for(const side of [1,-1]){
    const a=[172.4,46.6,side*(half(172.4,45)-1.6)],b=[177.4,51.4,side*(half(174,46)+6.6)]
    paint(black,()=>{const n=unit(b.map((q,i)=>q-a[i])),s=[0,0,0];spar(a,b,.85,.8,4);bar([[170.5,43,side*(half(170.5,43)+.1)],[172.6,45.6,side*(half(172,45)+1.4)],between(a,b,.55)],.5,6)});paint(gold,()=>ball(b[0]+.2,b[1]+.1,b[2]+side*.1,.55,.6,.3,8))
    // Bower and sheet anchor, catted and fished
    for(const [ring,crownX,y,w] of [[[174.6,42.8],155.4,43.4,.5],[[143.6,46.6],126,46.4,3]]){
      const z=x=>side*(half(Math.min(x,172),y)+w+.7),R=[ring[0],ring[1],z(ring[0])],C=[crownX,y,z(crownX)]
      paint(iron,()=>{spar(R,C,.42,.62,8);bar(range(11,i=>{const k=i/5-1;return [crownX+k*k*5,y+k*6.4,C[2]+side*.1]}),k=>.62-.5*Math.abs(k-.5),7);for(const s of [1,-1])for(const t of [0])face([[crownX+2.2,y+s*5,C[2]-1.5],[crownX+5.6,y+s*6.6,C[2]],[crownX+2.2,y+s*5,C[2]+1.5],[crownX+1.2,y+s*3.6,C[2]]],null,[1,0,0]);bar(range(13,i=>{const w=i/12*2*Math.PI;return [R[0]+1.1+1.1*Math.cos(w),R[1]+1.1*Math.sin(w),R[2]]}),.17,5)})
      paint(oak,()=>{for(const s of [1,-1])spar([R[0]-1.6,R[1],R[2]],[R[0]-1.6,R[1]+s*7.4,R[2]+side*Math.abs(s)*.6],.72,.4,4)})
      line([crownX+1,y+2,C[2]],[crownX+2,railAt(crownX)+.5,side*half(crownX,46)],rope)
    }
    for(let i=0;i<3;i++)line([b[0]-.4+i*.3,b[1]-.6,b[2]-side*.6],[175.6,43.6,side*(half(172,43)+1.2)],rope)
    const h=skin(180.4,30.2,side,.5,0);paint(hemp,()=>bar([h,[h[0]+1,h[1]-1.4,h[2]+side*.6],[h[0]-1,34,h[2]+side*3],[176,42.4,side*(half(172,43)+1.4)]],.42,7))
  }

  /* ---- the men ---- */
  const deckOf=l=>x=>lineAt(l,x),q=deckOf(quarterDeck),w=deckOf(upperDeck),f=deckOf(forecastle),p=deckOf(poop)
  figure(57.4,q(57),-2.4,{coat:'#1c2a4d',legs:'#ece5d2',hat:'bicorne'});figure(57.6,q(57),.4,{coat:'#1c2a4d',legs:'#ece5d2',hat:'bicorne',arm:true}) // Nelson and Hardy
  for(let i=0;i<9;i++)for(const s of [1,-1])if((i+s)%4)figure(3+i*3.6,p(10),s*(12.6-Math.max(0,3-i)*.7),{coat:'#a52a25',legs:'#e9e2d0',belt:'#f3eee0'})
  for(const z of [-1.5,1.5])figure(31.4,q(31),z,{coat:'#2b3c62',legs:'#cfc4a6'});figure(41.6,q(41),2.6,{coat:'#1c2a4d',legs:'#ece5d2',hat:'bicorne'})
  const shirts=['#e8dfc8','#2f456f','#8f3b2e','#c9bd9a','#4b5a3c'],trousers=['#cfc4a6','#8d8468','#e4dbc4']
  let turn=0;const sailor=(x,y,z,more)=>{turn++;figure(x,y,z,{coat:shirts[turn%5],legs:trousers[turn%3],hat:turn%3?'#1b1a19':null,dir:turn%2?1:-1,...more})}
  for(const x0 of plan.quarterPorts)for(const s of [1,-1])for(const [dx,dz] of [[-1.4,6.4],[3.6,7.2],[4.8,4.6]])sailor(x0+dx,q(x0),s*(half(x0,48)-dz))
  for(const x0 of plan.upperPorts.filter(x=>x>82&&x<138))for(const s of [1,-1])for(const [dx,dz] of [[-1.6,7.4],[4,6.6]])sailor(x0+dx,w(x0),s*(half(x0,43)-dz))
  for(const [x,z] of [[149.4,8],[154.6,8.4],[160,9],[164.8,8.4],[150,-8],[155,-8.6],[160.4,-9],[165,-8.2],[170,3],[144.6,4]])sailor(x,f(x),z)
  for(const {m} of Object.values(gear))for(const [x,z] of [[-4,3],[-3,-4],[2,5]])figure(m.x+x*(m.wide/11),m.tree+.55,z*(m.wide/11),{coat:m===gear.mizzen.m?'#a52a25':shirts[(x+9)%5],legs:'#cfc4a6'})
  return {guns,recoils}
}

/** The model as src/shipStage.js wants it, in metres with the water at height 0. */
export function victoryModel(){
  const kit=modelKit(),{guns,recoils}=build(kit),made=kit.made()
  for(const g of [made.mesh,made.lines])g.translate(-MIDDLE,-WATER,0).scale(FOOT,FOOT,FOOT)
  // A gun runs in when it fires: its corners know where it stands.
  const home=new Float32Array(made.mesh.getAttribute('position').count*3),index=made.mesh.index.array
  for(const [from,to,at] of recoils)for(let i=from;i<to;i++)home.set(at,index[i]*3)
  made.mesh.setAttribute('aHome',new T.Float32BufferAttribute(home,3))
  return {...made,guns,side:sidePaint(),cloth:clothPaint(),length:69,beam:15.8,wide:26}
}
