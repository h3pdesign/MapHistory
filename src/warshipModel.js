import {modelKit,SIDE} from './modelKit.js'
import {measuresOf,shape} from './shipModel.js'
import {carvings,frieze,royalGallery} from './shipCarving.js'
import {shipParts,sailPaint,REEFED,SAIL,range,between,far,unit,mix,smooth,tint,iron,rope,hemp,dark,gold,pine,oak,planks,fresh,black,DECK,CLOTH,WOOD,METAL} from './shipParts.js'
import {start,startFunnel} from './partMarks.js'

// Fine models of warships under sail for the ships register. Hull, ports and masts have the measures of src/shipModel.js, so a ship
// keeps the form of her navy and time from src/sailHulls.js; this file adds what a model on a table shows: open ports with their guns,
// wales, galleries, carving, deck gear, full rigging and the crew. The battles in 3D keep the light models of src/shipModel.js.
// All places are in the measures of the class; `u` is a metre for men and gear, because a class is drawn at the scale of the ship.
const places=[.355,-.045,-.325]
const light=c=>'#'+c.map(v=>Math.round(255*(v<=.0031308?v*12.92:1.055*v**(1/2.4)-.055)).toString(16).padStart(2,'0')).join('')
const looks={
  chequer:{wall:'#bd8a3a',each:1},black:{},yellow1:{wall:'#bd8a3a'},yellow2:{wall:'#c2903c',each:1},red1:{wall:'#8c2f22'},spanish3:{wall:'#96452a',each:1},trinidad:{wall:'#8c2f22',each:1,line:'#d8d0bd'},white1:{wall:'#dcd6c6'},
  oak:{old:1,wall:'#86603a',work:'#1f1c1a'},oakGreen:{old:1,wall:'#86603a',work:'#1d3d31'},oakBlue:{old:1,wall:'#86603a',work:'#1b2f55'},sovereign:{old:1,wall:'#744526',work:'#15110e',rail:'#8c2f22',rich:1},merchant:{wall:'#8a6238',each:1}
}
const coats={british:['#23304f','#a52a25'],french:['#25407a','#2f3e66'],spanish:['#24407a','#e8e0cc'],dutch:['#3a4a63','#7a5a30'],danish:['#8f2f26','#a52a25'],swedish:['#2a4a86','#d2a83c'],russian:['#2f4a3a','#e8e0cc']}

/** The painted side: planks with their seams, bands along the rows of ports, carved friezes on older ships, copper below. */
function paintSide(c,look,{old,X,Y,W,H,L,high,bands,title,small}){
  const canvas=Object.assign(document.createElement('canvas'),{width:W,height:H}),q=canvas.getContext('2d')
  let seed=11;const random=()=>(seed=seed*16807%2147483647)/2147483647
  const strip=(a,b,style)=>{q.fillStyle=style;q.fillRect(0,Y(b),W,Y(a)-Y(b))}
  strip(-9,99,look.old?look.wall:black);for(const [a,b] of bands)strip(a,b,look.wall)
  if(look.line)for(const y of c.ports)strip(y+.74,y+1.2,look.line)
  if(look.old){
    const w=look.rich?c.ports.at(-1)-1:c.waist-.1;strip(w,99,look.work)
    for(const y of c.ports)for(const d of [-1.12,-.86])strip(y+d,y+d+.16,black)
    // Rails and gilded scrolls on the painted works
    const gilt='#c39a44'
    q.strokeStyle=gilt;q.lineCap='round'
    if(look.rich)frieze(q,{X,Y,L,from:w,high,ports:[...c.ports,c.upperPort]});else for(let k=0,y=w+.55;y<high+1;y+=1.05,k++){
      strip(y+.34,y+.46,gilt)
      for(let x=-L*.55;x<L*.55;x+=1.5){
        const s=.36,a=X(x+(k%2)*.75),b=Y(y-.12),f=X(1)-X(0),g=Y(0)-Y(1),turn=(k+Math.round(x/1.5))%2?1:-1
        q.lineWidth=.075*g;q.beginPath();for(let i=0;i<=16;i++){const t=i/16*4.6,r=s*(1-t/5.4);q[i?'lineTo':'moveTo'](a+Math.cos(t*turn+2)*r*f*1.2,b+Math.sin(t*turn+2)*r*g)}q.stroke()
        q.fillStyle=gilt;for(const [d,e] of [[.5,.18],[.66,-.05],[.5,-.24]]){q.beginPath();q.ellipse(a+d*f,b+e*g*turn,.13*f,.06*g,e*2,0,7);q.fill()}
      }
    }
  }
  const step=.28
  for(let k=0,y=-.2;y<high+2;y+=step,k++){
    strip(y,y+step,random()<.5?`rgba(0,0,0,${(random()*.17).toFixed(3)})`:`rgba(255,236,200,${(random()*.1).toFixed(3)})`);strip(y-.016,y+.016,'rgba(0,0,0,.45)')
    q.fillStyle='rgba(0,0,0,.4)';for(let x=-L*.6+(k*37%24)/3;x<L*.6;x+=7.3){q.fillRect(X(x),Y(y+step),1.6,Y(y)-Y(y+step));for(const d of [-.1,.1])for(const e of [.3,.7])q.fillRect(X(x+d),Y(y+step*e),1.5,1.5)}
  }
  for(let i=0;i<420;i++){const x=random()*W,y=random()*Y(.3);q.fillStyle=i%3?`rgba(20,14,8,${(random()*.1).toFixed(3)})`:`rgba(235,225,205,${(random()*.07).toFixed(3)})`;q.fillRect(x,y,1+random()*4,10+random()*60)}
  if(old||small)strip(-9,.22,small?'#6e4531':'#c9bfa4');else{
    strip(-9,.3,'#6e4531');for(let y=.3,j=0;y>-1.6;y-=.36,j++)for(let x=-L*.6-(j%2)*.6;x<L*.6;x+=1.2){q.fillStyle=random()<.35?`rgba(70,120,100,${(random()*.35).toFixed(3)})`:`rgba(0,0,0,${(random()*.2).toFixed(3)})`;q.fillRect(X(x),Y(y),X(1.2)-X(0),Y(0)-Y(.36));q.fillStyle='rgba(0,0,0,.4)';q.fillRect(X(x),Y(y),1.3,Y(0)-Y(.36));q.fillRect(X(x),Y(y),X(1.2)-X(0),1.3)}
  }
  // A strip below the side holds the name on the counter.
  q.fillStyle=black;q.fillRect(0,H*.88,W,H*.12)
  if(title){q.fillStyle='#e0b458';q.textAlign='center';q.textBaseline='middle';let size=H*.09;do q.font=`600 ${size}px Georgia,"Times New Roman",serif`;while(q.measureText(title).width>W*.44&&(size-=4)>20);q.fillText(title.toUpperCase(),W*.25,H*.943)}
  return canvas
}

function build(kind,{look:name='yellow1',hull,title,year=1800}={}){
  const c=measuresOf(kind),{scale}=c,u=1/scale,kit=modelKit(),{using,face,sheet,spar,bar,ball,box,tube,line}=kit,parts=shipParts(kit,{u})
  const {paint,cord,pull,slack,cannon,figure,boat,hatch,ladder,railing,yard,off,windows,leaves,guns}=parts,look=looks[name]||looks.yellow1
  const {L,B}=c,{sheer,top:edge,half,point,steps,high,f}=shape(c),navy=(/^[a-z]+/.exec(hull||'')||['british'])[0],old=!!c.old,small=L<35,cuts=steps.slice(0,-1).map(([s])=>s),[,,quarter,fore]=f.at
  // Decks: the upper guns stand on them, so that their ports are at the height of the barrels.
  const last=c.ports.at(-1),waistDeck=last-(small?.72:.98),upDeck=c.upperPort?c.upperPort-.84:waistDeck,poopDeck=c.poop?c.poop-1.15:0,royalDeck=c.royal?c.royal-1:0
  const level=s=>c.royal&&s<f.at[0]?royalDeck:c.poop&&s<f.at[1]?poopDeck:s<quarter||s>=fore?c.beak&&s>=.458?c.beak-.35:upDeck:waistDeck
  const deckAt=s=>level(s)+sheer(s),wide=s=>half(s,level(s)),X=s=>point(s,level(s),1)[0],P=(s,y,side,out=0)=>{const p=point(s,y,side);if(out){const n=outward(s,y,side);return p.map((q,i)=>q+n[i]*out)}return p}
  function outward(s,y,side){const e=.004,q=Math.max(-.496,Math.min(.492,s)),a=point(q-e,y,side),b=point(q+e,y,side),d=point(q,y-.3,side),g=point(q,y+.3,side),n=unit([(b[1]-a[1])*(g[2]-d[2])-(b[2]-a[2])*(g[1]-d[1]),(b[2]-a[2])*(g[0]-d[0])-(b[0]-a[0])*(g[2]-d[2]),(b[0]-a[0])*(g[1]-d[1])-(b[1]-a[1])*(g[0]-d[0])]);return n[2]*side<0?n.map(v=>-v):n}

  /* ---- ports ---- */
  const gap=c.pitch||3.5,ports=[],rowsOf=c.ports.map((y,i)=>[y,i%2*.5,-.44,.37,i])
  if(c.upperPort)rowsOf.push([c.upperPort,0,-.44,-.05,9],[c.upperPort,0,.25,.36,9])
  for(const [y,shift,from,to,deck] of rowsOf)for(let x=(Math.ceil(from*L/gap-shift-.5)+shift+.5)*gap;x<to*L;x+=gap){
    const w=deck===9?.8:small?.72:1-.06*deck,h=deck===9?.8:small?.66:.88-.04*deck
    if(y+h/2+.12>edge((x-w/2)/L)||y+h/2+.12>edge((x+w/2)/L))continue
    ports.push({x,y,w,h,deck,a:(x-w/2)/L,b:(x+w/2)/L,low:y-h/2,high:y+h/2})
  }
  const holes=(a,b,l,h)=>ports.some(p=>a>=p.a-1e-6&&b<=p.b+1e-6&&l>=p.low-1e-6&&h<=p.high+1e-6)

  /* ---- the sides ---- */
  const stations=[...range(57,i=>{const k=i/56;return -.5+k+(k>.75?(1-(1-(k-.75)*4)**1.8-(k-.75)*4)*.15:0)}),...cuts.flatMap(s=>[s-.0008,s+.0008]),...ports.flatMap(p=>[p.a,p.b])].sort((a,b)=>a-b).filter((s,i,all)=>!i||s-all[i-1]>1e-4)
  const levels=[-1.3,-.5,.1,...ports.flatMap(p=>[p.low,p.high]),...steps.map(([,y])=>y),...range(9,i=>.8+(high-.8)*i/8)].sort((a,b)=>a-b).filter((y,i,all)=>!i||y-all[i-1]>.02)
  const PW=small?2048:4096,PH=1024,top0=high+.6,sx=x=>(x/L/1.1+.5)*PW,sy=y=>(top0-y)/(top0+1.4)*PH*.88,skin=(x,y)=>[sx(x)/PW,1-sy(y)/PH]
  const bands=look.wall&&!look.old?look.each?c.ports.map(y=>[y-.72,y+.68]):[[c.ports[0]-.9,(c.ports[1]||c.ports[0])+.85]]:[]
  const within=old||year<1795?'#8a3a24':'#a9844a'
  for(const side of [1,-1])using({kind:SIDE,colour:tint(within)},()=>{
    const n=stations.length,grid=levels.map(y0=>stations.map(s=>{const y=Math.min(y0,edge(s));return kit.vertex(point(s,y,side),outward(s,y,side),skin(s*L,y))}))
    for(let j=0;j<levels.length-1;j++)for(let i=0;i<n-1;i++){
      const a=stations[i],b=stations[i+1];if(levels[j]>=Math.min(edge(a),edge(b))||holes(a,b,levels[j],levels[j+1]))continue
      const [p,q,r,t]=[grid[j][i],grid[j][i+1],grid[j+1][i+1],grid[j+1][i]];kit.index.push(p,q,t,q,r,t)
    }
  })
  /** A plank that stands out from the side between two heights; ports and steps of the rail cut it. */
  function strake(low,up,out,colour,from=-.5,to=.497){
    const xs=stations.filter(s=>s>=from&&s<=to);let on=0
    for(const side of [1,-1])paint(colour,()=>{for(let i=0;i<xs.length-1;i++){
      const a=xs[i],b=xs[i+1];if(b-a<.0017||low>=Math.min(edge(a),edge(b))||holes(a,b,Math.max(low,ports.find(p=>a>=p.a-1e-6&&b<=p.b+1e-6&&low<p.high&&up>p.low)?.low??low),Math.max(low,ports.find(p=>a>=p.a-1e-6&&b<=p.b+1e-6&&low<p.high&&up>p.low)?.low??low)+.001))continue
      const t=Math.min(up,edge(a),edge(b)),k=[[a,low],[b,low],[b,t],[a,t]].map(([s,y])=>P(s,y,side,out)),n=[outward(a,low,side),outward(b,low,side)],v=k.map((p,j)=>kit.vertex(p,n[j===1||j===2?1:0]))
      kit.index.push(v[0],v[1],v[2],v[0],v[2],v[3]);const c1=P(a,t,side,-.02),c2=P(b,t,side,-.02),d1=P(a,low,side,-.02),d2=P(b,low,side,-.02)
      face([k[3],k[2],c2,c1],null,[0,1,0]);face([k[0],k[1],d2,d1],null,[0,-1,0]);on++
    }})
    return on
  }
  const p0=c.ports[0],wale=black
  if(look.old)for(const y of c.ports){strake(y-1.12,y-.95,.1,wale);strake(y-.84,y-.68,.1,wale)}
  else{strake(p0-(small?.9:1.25),p0-(small?.58:.78),.12,wale);for(const y of c.ports.slice(1))strake(y-1.18,y-.8,.07,wale)}
  strake(c.waist-.12,c.waist+.04,.09,look.old?'#c39a44':name==='black'||name==='red1'?'#b8933e':wale)
  if(c.upper>c.waist+.6)strake(c.upper-.5,c.upper-.4,.07,look.old?'#c39a44':wale)
  if(c.poop)strake(c.upper-.02,c.upper+.09,.07,look.old?'#c39a44':wale,-.5,f.at[1])
  // The rail on the edge of the side, which ends in a scroll at every step
  for(const side of [1,-1]){
    paint(look.rail||black,()=>{for(let i=0;i<stations.length-1;i++){const a=stations[i],b=stations[i+1];if(b-a<.0017)continue
      const p=P(a,edge(a),side,.1),q=P(b,edge(b),side,.1),t=.1,w=v=>[v[0],v[1],v[2]-side*.46*Math.min(1,u*1.1)];face([p,q,w(q),w(p)].map(v=>[v[0],v[1]+t,v[2]]),null,[0,1,0]);face([p,q,[q[0],q[1]+t,q[2]],[p[0],p[1]+t,p[2]]],null,[0,0,side]);face([w(p),w(q),[w(q)[0],q[1]+t,w(q)[2]],[w(p)[0],p[1]+t,w(p)[2]]],null,[0,0,-side])}})
    paint(old?gold:black,()=>{for(const s of cuts){const a=edge(s-.001),b=edge(s+.001),y=Math.max(a,b),way=a>b?1:-1;if(Math.abs(a-b)<.4)continue;const r=Math.min(.42,Math.abs(a-b)*.28);bar(range(15,i=>{const w=i/14*4.4,q=r*(1-w/6),p=P(s,y,side,.05);return [p[0]+way*(Math.sin(w)*q),p[1]+.05-r+Math.cos(w)*q,p[2]]}),k=>.09-.04*k,5)}})
  }
  // Steps up the side and fenders
  if(!small)for(const side of [1,-1])paint(black,()=>{const s=quarter+.012;for(let y=.6;y<edge(s)-.3;y+=.42){const p=P(s,y,side,.02);if(ports.some(q=>s>q.a-.01&&s<q.b+.01&&y>q.low-.1&&y<q.high+.1))continue;box(p[0],p[1],p[2],.7*u,.07,.3*u)}})
  start('gunport')
  for(const {x,y,w,h,deck,a,b,low,high:up} of ports)for(const side of [1,-1]){
    const s=x/L,k=[[a,low],[b,low],[b,up],[a,up]].map(([s,y])=>P(s,y,side,.02)),n=outward(s,y,side),deep=old?.34:.42
    paint('#8a2a1c',()=>{for(let j=0;j<4;j++){const p=k[j],q=k[(j+1)%4],i=v=>[v[0],v[1],v[2]-side*deep];face([p,q,i(q),i(p)],null,[[0,1,0],[-1,0,0],[0,-1,0],[1,0,0]][j])}})
    const wreath=f.wreath&&(deck===9||f.wreath===1&&deck===c.ports.length-1&&deck),lid=deck!==9&&!wreath&&!small
    if(wreath)paint(gold,()=>{for(let i=0;i<18;i++){const t=i/9*Math.PI,p=P((x+Math.cos(t)*w*.68)/L,y+Math.sin(t)*h*.72,side,.05);ball(p[0],p[1],p[2],.13,.13,.07,5)}bar(range(19,i=>{const t=i/9*Math.PI;return P((x+Math.cos(t)*w*.58)/L,y+Math.sin(t)*h*.62,side,.05)}),.05,4)})
    if(lid){
      const flat=unit([n[0],0,n[2]]),t=1.12,rim=[P(a-.035/L,up+.02,side,.08),P(b+.035/L,up+.02,side,.08)],down=d=>rim.map(p=>[p[0]+flat[0]*Math.cos(t)*d,p[1]+Math.sin(t)*d,p[2]+flat[2]*Math.cos(t)*d]),thick=[-flat[0]*Math.sin(t)*.07,Math.cos(t)*.07,-flat[2]*Math.sin(t)*.07],over=p=>p.map((q,i)=>q+thick[i]),e=down(h+.04)
      paint('#8a2a1c',()=>face([rim[0],rim[1],e[1],e[0]],null,thick.map(q=>-q)))
      paint(look.each&&name==='chequer'||!look.wall?black:look.wall,()=>{face([rim[0],rim[1],e[1],e[0]].map(over),null,thick);face([e[0],e[1],over(e[1]),over(e[0])],null,[flat[0],.4,flat[2]]);for(const i of [0,1])face([rim[i],e[i],over(e[i]),over(rim[i])],null,[i?1:-1,0,0])})
      paint(iron,()=>{for(const q of [.24,.76])spar(between(over(rim[0]),over(rim[1]),q),between(over(e[0]),over(e[1]),q),.028,.022,4)});for(const q of [.25,.75])line(between(e[0],e[1],q),P(mix(a,b,q),up+h*.9,side,.03),rope)
    }
    const open=y>waistDeck&&(deck===9||deck===c.ports.length-1&&s>quarter&&s<fore||!c.upperPort),cal=(deck===9?.1:small?.1:[.165,.14,.13,.11][deck])*mix(1,u,.5)
    if(!open)paint([.006,.005,.005],()=>face(k.map(p=>[p[0],p[1],p[2]-side*deep]),null,[0,0,side])) // the dark deck within
    cannon(P(s,y-.04,side,-.05),[0,0,side],{long:(deck===9?2.1:small?1.9:2.9-.15*deck)*mix(1,u,.4),cal,carriage:open,wood:tint(old?'#8a3a24':'#a0622c'),metal:old&&deck===0&&navy!=='english'?tint('#7d6232'):iron})
    if(open)for(const e of [-1,1]){const p=P(s+e*.5*w/L,y,side,-.05);line(p,[p[0]-e*.25*w,p[1]-.15,p[2]-side*1.1],hemp)}
  }

  /* ---- decks and the bulkheads between them ---- */
  start('deck')
  const deck=(a,b,y0)=>using({kind:DECK,colour:planks},()=>{const xs=[a,...stations.filter(s=>s>a+.004&&s<b-.004),b].filter((s,i,all)=>!i||i===all.length-1||s-all[i-1]>.012);for(let i=0;i<xs.length-1;i++){const p=point(xs[i],y0,1),q=point(xs[i+1],y0,1);face([[p[0],p[1],p[2]-.02],[q[0],q[1],q[2]-.02],[q[0],q[1],.02-q[2]],[p[0],p[1],.02-p[2]]],null,[0,1,0])}})
  const zones=[];{let from=-.5;for(const s of [...cuts,.4985]){zones.push([from,s,level((from+s)/2)]);from=s}}
  for(const [a,b,y] of zones)deck(a,b,y)
  if(zones.length>1&&c.upperPort){ // the deck of the upper guns runs on below quarterdeck and forecastle
    deck(quarter-.1,quarter,waistDeck);deck(fore,fore+.06,waistDeck)
  }
  const doorway=(x,y,z,way,h=1.75*u,w=.75*u)=>{paint(tint('#5b3a22'),()=>box(x+way*.03,y,z,.08,h,w));paint(gold,()=>{for(const s of [-1,1])spar([x+way*.08,y,z+s*w/2],[x+way*.08,y+h,z+s*w/2],.035,.035,5);spar([x+way*.08,y+h,z-w/2],[x+way*.08,y+h,z+w/2],.045,.045,5)})}
  for(let i=0;i<zones.length-1;i++){
    const [,s,y0]=zones[i],y1=zones[i+1][2],low=Math.min(y0,y1),up=Math.max(y0,y1),way=y0>y1?1:-1,x=point(s,low,1)[0],a=low+sheer(s),b=up+sheer(s),w=y=>half(s,y);if(up-low<.3)continue
    const n=way<0&&!old&&s===fore||way>0&&s===quarter&&!old,wall=(z0,z1)=>paint(old?'#8a5c36':'#b98d4a',()=>face([[x,a,z0],[x,a,z1],[x,b,z1*w(up)/w(low)],[x,b,z0*w(up)/w(low)]],null,[way,0,0]))
    if(n&&s!==.458){ // open below, with the beam and its pillars
      paint(dark,()=>face([[x-way*3*u,a,-w(low)],[x-way*3*u,a,w(low)],[x-way*3*u,b,w(up)],[x-way*3*u,b,-w(up)]],null,[way,0,0]));paint(oak,()=>{box(x,b-.32*u,0,.3*u,.3*u,w(up)*1.98);for(const z of [-.62,-.24,.24,.62])tube(x-way*.2*u,z*w(low),.09*u,.09*u,a,b-.3*u,{n:8})})
    }else{
      wall(-w(low),w(low));const beak=s>.44,m=beak?6:4;paint(old||beak?gold:black,()=>{for(let j=0;j<=m;j++){const z=mix(-.96,.96,j/m)*w(low);spar([x+way*.05,a,z],[x+way*.05,b,z*w(up)/w(low)],.055,.05,5)}for(const y of [a+.06,b-.05])spar([x+way*.05,y,-w(low)*.99],[x+way*.05,y,w(low)*.99],.06,.06,5)})
      for(const z of [-.46,.46])doorway(x,a,z*w(low),way,Math.min(1.75*u,(b-a)*.86));if(!beak&&b-a>1.6)windows((q,y,o)=>[x+way*(.02+o),y,mix(-.3,.3,q)*w(low)],0,1,mix(a,b,.42),mix(a,b,.88),4,[way,0,0],{panes:[2,3],wall:old?'#8a5c36':'#b98d4a'})
    }
    // Rail of the higher deck over the lower one, and ladders
    if(!(s>.44)){railing([x-way*.1,b,-w(up)*.96],[x-way*.1,b,w(up)*.96],{h:Math.min(.95*u,1.1),baluster:old,colour:old?'#a9824a':black})
      for(const z of small?[.3]:[-.72,.72])ladder([x+way*1.5*u*(b-a)/2.4,a,z*w(low)],[x+way*.05,b,z*w(low)],.75*u,Math.max(4,Math.round((b-a)/(.26*u))))}
  }
  start('stern')
  // The deck reaches out into the curve of the stern.
  const low=c.counter||1.2,out=(k,y)=>f.bulge*(1-k*k)*smooth(low,mix(low,high,.5),y),S=(k,y,o=0)=>{const p=point(-.5,y,1);return [p[0]-out(k,y)-o,p[1],k*p[2]]}
  using({kind:DECK,colour:planks},()=>{const y=level(-.5);sheet(10,1,(a,v)=>{const k=a*2-1,p=point(-.5,y,1),q=S(k,y);return [mix(p[0],q[0],v),p[1],q[2]]})})
  start('deck')
  // Gangways along the waist, and beams with the boats
  const [w0,w1]=[X(quarter),X(fore)],waist=w1-w0
  if(!old&&c.upperPort)for(const side of [1,-1]){
    const y=x=>upDeck+sheer(x/L),z=x=>half(x/L,upDeck)-.12
    using({kind:DECK,colour:planks},()=>{for(let i=0;i<10;i++){const a=mix(w0,w1,i/10),b=mix(w0,w1,(i+1)/10),g=1.25*u,p=[[a,y(a),side*z(a)],[b,y(b),side*z(b)],[b,y(b),side*(z(b)-g)],[a,y(a),side*(z(a)-g)]];face(p,null,[0,1,0]);paint(oak,()=>{face([p[2],p[3],...[p[3],p[2]].map(q=>[q[0],q[1]-.16,q[2]])],null,[0,0,-side]);face(p.map(q=>[q[0],q[1]-.16,q[2]]),null,[0,-1,0])})}})
    paint(iron,()=>{for(let i=0;i<=8;i++){const x=mix(w0,w1,i/8),q=side*(z(x)-1.22*u);spar([x,y(x),q],[x,y(x)+1*u,q],.025*u,.025*u,5)}});for(const h of [.52,.98])for(let i=0;i<8;i++){const a=mix(w0,w1,i/8),b=mix(w0,w1,(i+1)/8);line([a,y(a)+h*u,side*(z(a)-1.22*u)],[b,y(b)+h*u,side*(z(b)-1.22*u)],hemp)}
  }
  const tall=c.upperPort?upDeck:waistDeck+.55*u,bx=x=>tall+sheer(x/L),middle=(w0+w1)/2+waist*.06
  if(!small||c.upperPort){
    paint(oak,()=>{for(let i=0;i<5;i++){const x=mix(w0,w1,.14+.18*i);box(x,bx(x)-.18*u,0,.3*u,.26*u,(half(x/L,upDeck)-1.3*u)*1.98)}})
    const l=Math.min(waist*.66,10.5*u),b=bx(middle)+.08*u;boat(middle,b,0,l,l*.27,{oars:6});if(B>10){boat(middle-.4,b,B*.2,l*.84,l*.2,{colour:'#2b3e63',oars:4});boat(middle+.5,b,-B*.2,l*.92,l*.19,{colour:'#d8c28e',strakes:'#7a2a1c',oars:4})}
    paint(pine,()=>{for(const s of [1,-1])for(const i of [0,1])spar([mix(w0,w1,.04),b+.05,s*(B*.32+i*.3)],[mix(w0,w1,.94),b+.05,s*(B*.32+i*.3)],.15*u,.1*u,7)})
  }else{const x=w0<-1?-.02*L:.03*L;boat(x,deckAt(x/L)+.3,0,L*.2,L*.056,{oars:4});paint(oak,()=>{for(const d of [-1,1])box(x+d*L*.05,deckAt(x/L),0,.12*u,.4,L*.05)})}

  /* ---- stern and galleries ---- */
  const E=(k,y)=>S(k,y),crownOf={round:k=>1-k*k,flat:k=>.62+.38*Math.cos(k*Math.PI)**2,horns:k=>.3+.7*(1-Math.min(1,Math.abs(k)*1.6)**2)+.5*Math.exp(-(((Math.abs(k)-.88)/.11)**2)),shoe:k=>Math.sqrt(Math.max(0,1-k**4))}[f.arch]
  const crest=f.crest,sternWall=look.old?look.work:black,crown=k=>high+crest*crownOf(k),R=(k,v,o=0)=>{const p=S(k,high,o);return [p[0]-crest*v*.2,p[1]+crest*crownOf(k)*v,p[2]]}
  paint(sternWall,()=>{sheet(14,16,(a,v)=>E(a*2-1,mix(low,high,v)));if(c.poop||c.upperPort)for(const o of [0,-.16])sheet(24,2,(a,v)=>R(a*2-1,v,o))})
  start('stern')
  // Down to the keel, with planks up to the windows where the stern is square, else round
  paint(f.square?'#7a5a38':look.rich?look.wall:black,()=>sheet(4,8,(a,v)=>{const y=mix(-1.4,low+.05,v),p=point(-.5,y,1);return [p[0],p[1],p[2]*(1-a*2)]}))
  paint(sternWall,()=>sheet(10,2,(a,v)=>{const k=a*2-1,p=point(-.5,low,1),q=S(k,low+.3);return [mix(p[0],q[0],v),mix(p[1],q[1],v)-.02,k*p[2]]}))
  if(f.square&&!small)for(const z of [.45,-.45]){const y=p0,p=point(-.5,y,1),w=p[2]*z;paint([.02,.02,.02],()=>box(p[0]-.03,p[1]-.45,w,.1,.9,.95));cannon([p[0],p[1],w],[-1,0,0],{long:2.5*u,cal:.14*u,carriage:false,run:false});guns.pop();paint('#8a2a1c',()=>{box(p[0]-.3,p[1]+.52,w,.62,.06,1)})}
  if(c.upperPort||c.poop){
    const glazed=[...c.ports.slice(1),...c.upperPort?[c.upperPort]:[],...c.royal&&c.upperPort?[mix(c.upperPort,c.royal,.62)]:c.poop&&c.poop-c.upperPort>2.6?[c.upperPort+1.95]:[]].filter(y=>y-.62>low&&y+.6<high),n=Math.max(4,Math.round(half(-.5,glazed[0]||high)*2/1.4))
    for(const [i,y] of glazed.entries())windows(E,-.93,.93,y-.6,y+.62,old?n-(n%2?0:1):n,[-1,0,0],{wall:look.old?look.work:look.wall||'#bd8a3a',arched:old||navy==='french'||navy==='spanish',panes:old?[3,4]:[3,3],lights:false})
    paint(gold,()=>{for(const y of [low+.12,...glazed.map(y=>y-.9)].filter((y,i,a)=>y>low&&a.indexOf(y)===i))bar(range(15,i=>S(i/7-1,y,.08)),.07,5)})
    if(title&&!old&&low<(glazed[0]||9)-.9){const y1=Math.min((glazed[0]||high)-.72,low+1.1),y0=Math.max(low+.1,y1-.62);using({kind:SIDE,colour:[1,1,1]},()=>sheet(12,1,(a,v)=>S(mix(-.56,.56,a),mix(y0,y1,v),.05),(a,v)=>[a*.5,.12-(1-v)*.118]))}
    // Leaves between the rows of windows, figures at the corners, arms and crown in the middle of the taffrail
    if(old)for(const y of glazed.slice(0,-1))leaves(k=>S(mix(-.9,.9,k),y+.92,.1),Math.round(B*1.1),.3)
    leaves(k=>{const q=mix(-.94,.94,k);return R(q,.78,.1)},Math.round(B*.9),.42*Math.min(1,crest));paint(gold,()=>bar(range(41,i=>R(i/20-1,1,.03)),.1,6));paint(gold,()=>bar(range(17,i=>S(i/8-1,high,.08)),.07,5))
    const y=(glazed.at(-1)||high-1.2)+.78,h=high+crest*.92-y
    if(h>.7&&!f.carved){const m=S(0,y+h*.5,.12),r=Math.min(1.25,h*.42)
      paint(f.arms?f.arms.map(v=>v*.8):tint(navy==='french'?'#24408a':'#9a2a22'),()=>{ball(m[0]-.05,m[1]-.08,0,.16,r*.72,r*.62,12)});paint(gold,()=>{bar(range(19,i=>{const w=i/9*Math.PI;return [m[0]-.08,m[1]-.08+Math.cos(w)*r*.78,Math.sin(w)*r*.68]}),.08,6);bar([[m[0]-.2,m[1]+r*.4,0],[m[0]-.24,m[1]-r*.55,0]],.06,5);bar([[m[0]-.2,m[1],-r*.45],[m[0]-.2,m[1],r*.45]],.06,5)
        tube(m[0]-.05,0,r*.3,r*.3,m[1]+r*.72,m[1]+r*.95,{n:12,taper:1.2});for(let i=0;i<7;i++){const w=i/7*2*Math.PI;ball(m[0]-.05+r*.34*Math.cos(w),m[1]+r*1.03,r*.34*Math.sin(w),.06,.11,.06,5)}
        for(const s of [1,-1]){const a=S(s*r*1.35/half(-.5,high),y+h*.36,.14);bar([[a[0],a[1]-r*.6,a[2]+s*r*.18],[a[0]-.05,a[1],a[2]],[a[0]-.05,a[1]+r*.5,a[2]-s*r*.12]],k=>r*(.13+.1*Math.sin(k*Math.PI)),8);ball(a[0]-.08,a[1]+r*.72,a[2]-s*r*.14,r*.15,r*.18,r*.15,8);bar([[a[0]-.05,a[1]+r*.4,a[2]],[a[0]-.08,a[1]+r*.32,a[2]-s*r*.42]],r*.07,5);bar([[a[0]-.05,a[1]-r*.5,a[2]+s*r*.2],[a[0]-.02,a[1]-r*.68,a[2]+s*r*.6],[a[0]-.02,a[1]-r*.45,a[2]+s*r*.8]],r*.08,5)}})}
    if(old)for(const s of [1,-1]){const p=k=>S(s*.985,mix(low+.5,high-.2,k),.05);paint(gold,()=>{bar(range(13,i=>p(i/12)),k=>.13+.05*Math.sin(k*20),6);for(const k of [.3,.62,.93]){const a=p(k);ball(a[0]-.05,a[1],a[2],.18,.36,.2,7);ball(a[0]-.1,a[1]+.45,a[2],.15,.17,.15,7)}})}
    // Open walks before the windows
    for(const row of f.balcony){const y=c.ports[row]??c.upperPort;if(!y)continue
      const W=(k,o)=>{const p=S(k,y-.85,o);p[2]*=1.02;return p};using({kind:DECK,colour:planks},()=>sheet(12,1,(a,v)=>W(a*2-1,v*1.05*u)))
      paint(gold,()=>{bar(range(13,i=>W(i/6-1,1.05*u)),.1,6);bar(range(13,i=>{const p=W(i/6-1,1.05*u);p[1]+=.92*u;return p}),.065*u,6);const m=Math.round(B*2.2);for(let i=0;i<=m;i++){const p=W(i/m*2-1,1.05*u);bar(range(4,j=>[p[0],p[1]+j*.3*u,p[2]]),k=>u*(.025+.03*Math.sin(k*Math.PI)),5)}})
      paint(sternWall,()=>{for(let i=0;i<=4;i++){const p=W(i/2-1,.1),q=W(i/2-1,.95*u);bar([[p[0],p[1]-.65,p[2]],[mix(p[0],q[0],.6),p[1]-.3,p[2]],q],.09,5)}})
    }
    /* Quarter galleries */
    const [long,wideness,style]=f.quarter,g0=style==='royal'?low+.55:Math.max(low-.4,Math.min(3.1,p0+1)),g1=style==='scroll'?c.upper-.6:c.upper+.5
    for(const side of [1,-1]){
      const G=(q,y,o=0)=>{const v=(y-g0)/(g1-g0),p=point(-.5+long*q,y,side),n=wideness*Math.sin(Math.PI*Math.min(1,q*.75+.25))*smooth(0,.2,v)*(1-.4*smooth(.8,1,v))+.03+o;return [p[0]-(q<.05?o:0),p[1],p[2]+side*n]}
      paint(sternWall,()=>{sheet(12,12,(a,v)=>G(a,mix(g0,g1,v)));sheet(12,1,(a,v)=>{const p=G(a,g1),q=point(-.5+long*a,g1+.15,side);return [mix(p[0],q[0],v),mix(p[1],q[1],v),mix(p[2],q[2],v)]});sheet(1,10,(a,v)=>{const y=mix(g0,g1,v),p=G(0,y),q=point(-.5,y,side);return [p[0],p[1],mix(q[2]*.96,p[2],a)]})})
      const n=Math.max(2,Math.round(long*L/1.5));for(const y of glazed)if(y-.6>g0+.1&&y+.6<g1+.2)windows(G,.05,.86,y-.58,y+.6,n,[0,0,side],{wall:look.old?look.work:look.wall||'#bd8a3a',arched:old,panes:[3,3]})
      paint(gold,()=>{for(const y of [g0+.35,g1-.05,...glazed.map(y=>y-.88)])if(y>g0&&y<=g1)bar(range(11,i=>G(i/10,y,.04)),.065,5);const p=G(.45,g0+.1);ball(p[0],p[1]-.15,p[2]-side*.1,.5,.3,.25,8);ball(p[0],p[1]-.5,p[2]-side*.18,.22,.26,.16,7)
        const roof=(q,y,r,h)=>{const p=point(-.5+long*q,y,side),z=p[2]+side*wideness*.4;const s=k=>r*Math.sqrt(1-k*k);tube(p[0],z,r,r,p[1],p[1]+h*.18,{n:12,taper:.95});for(let i=0;i<6;i++){const a=i/6,b=(i+1)/6;tube(p[0],z,s(a),s(a),p[1]+h*(.18+.5*a),p[1]+h*(.18+.5*b),{n:12,taper:s(b)/s(a)||.05,lid:false})}spar([p[0],p[1]+h*.66,z],[p[0],p[1]+h,z],.06,.03,5);ball(p[0],p[1]+h,z,.1,.14,.1,6);for(let i=0;i<8;i++){const w=i/4*Math.PI;bar(range(5,j=>{const k=j/4*.96;return [p[0]+Math.cos(w)*s(k)*1.02,p[1]+h*(.18+.5*k),z+Math.sin(w)*s(k)*1.02]}),.04,4)}}
        if(style==='turret')roof(.45,c.upper+.3,wideness*.95,2.4);if(style==='turrets'){roof(.25,c.upper+.3,wideness*.75,2.4);roof(.8,c.upper-1,wideness*.62,1.9)}if(style==='royal')royalGallery({kit,parts,G,wall:(q,y)=>point(-.5+long*q,y,side),side,g0,g1,glazed});if(style==='dome')roof(.45,c.upper+.3,wideness*.9,1.5)
        if(style==='scroll'||!style){leaves(k=>{const q=mix(.1,.95,k),p=G(q,g1);return [p[0],p[1]+.3*(1-k),p[2]]},6,.32)}
        if(style==='open')for(const y of c.ports.slice(1)){const a=G(0,y-.6,.12),b=G(.9,y-.6,.12);spar([a[0]-.7,a[1]+.75,a[2]],[b[0],b[1]+.75,b[2]],.07,.07,5);for(let i=0;i<7;i++){const q=between([a[0]-.7,a[1],a[2]],b,i/6);spar(q,[q[0],q[1]+.75,q[2]],.045,.045,5)}}})
    }
    const r=f.lanterns.at(-1)*Math.min(1,L/45)*.42;for(const z of c.poop?f.lanterns.slice(0,-1):[0]){const k=z/half(-.5,high),p=R(k,.85),y=p[1]+.5;parts.lantern(p[0]-1.1*r-.2,y+r*.6,z,r,[p[0],p[1]-.3,z])}
  }else{ // small ships: a flat stern with a few windows
    const y=mix(low,high,.55);if(L>25)windows(S,-.6,.6,y-.28,y+.32,4,[-1,0,0],{panes:[2,2],wall:look.wall||black});paint(gold,()=>{for(const q of [y-.4,y+.45,high-.02])bar(range(9,i=>S(i/4-1,q,.04)),.045,5)})
  }
  start('rudder')
  // Rudder with its irons
  {const a=point(-.5,-1.3,1),b=point(-.5,low+.5,1),z=.16;paint(black,()=>{for(const s of [1,-1])face([[a[0]+.1,a[1],s*z],[a[0]-1.35,a[1],s*z*.8],[mix(a[0],b[0],.6)-.95,mix(a[1],b[1],.55),s*z*.8],[b[0]-.55,b[1],s*z],[b[0]+.1,b[1],s*z]],null,[0,0,s]);face([[a[0]-1.35,a[1],-z*.8],[a[0]-1.35,a[1],z*.8],[mix(a[0],b[0],.6)-.95,mix(a[1],b[1],.55),z*.8],[mix(a[0],b[0],.6)-.95,mix(a[1],b[1],.55),-z*.8]],null,[-1,0,0]);face([[b[0]-.55,b[1],-z],[b[0]-.55,b[1],z],[b[0]+.1,b[1],z],[b[0]+.1,b[1],-z]],null,[0,1,0])});paint(iron,()=>{for(const k of [.35,.7]){const q=between(a,b,k);for(const s of [1,-1])box(q[0]-.2,q[1],s*(z+.03),1.4,.12,.05)}})}

  /* ---- the head ---- */
  start('figurehead')
  const beakTop=c.beak||c.waist,stem=point(.5,c.waist*.8,1),tip=[stem[0]+L*f.head[0],c.waist*f.head[1]+sheer(.5),0],foot=point(.5,.2,1),up=point(.5,beakTop,1),lift=f.head[2]
  const bend=(a,b,d,k)=>a.map((v,i)=>(1-k)**2*v+2*k*(1-k)*b[i]+k*k*d[i]),[along,rise]=f.head[3]||[.62+.33*lift,.42-.32*lift],cut=k=>bend([foot[0],-.4,0],[foot[0]+(tip[0]-foot[0])*along,foot[1]+(tip[1]-foot[1])*rise,0],tip,k),brow=k=>bend([up[0]-.4,up[1]-.5,0],[(up[0]+tip[0])/2,Math.min(up[1],tip[1])-.4-1.5*Math.max(0,lift),0],[tip[0]-.3,tip[1],0],k),flat=k=>mix(.26,.13,k)*Math.min(1,L/45)
  paint(look.old?oak:black,()=>{for(const s of [1,-1])sheet(12,3,(a,v)=>{const p=between(cut(a),brow(a),v);return [p[0],p[1],s*flat(a)]});for(const e of [cut,brow])sheet(12,1,(a,v)=>{const p=e(a);return [p[0]+.01,p[1],(v*2-1)*flat(a)]});bar(range(9,i=>{const p=point(.5,mix(-1,beakTop,i/8),1);return [p[0],p[1],0]}),.26*Math.min(1,L/45),8)})
  let headRail
  if(L>25){
    // Drop of the upper rail below its chord, sampled at eighths of
    // the horizontal run in shipyard/{beagle,constitution,dannebroge,victory}/ship.js.
    // Adapt the curves to the class, keeping the older carved heads intact.
    const dannebrog=hull==='danish1800'&&year===1801&&/^Dannebroge?$/i.test(title)
    const constitution=year===1812&&/^(USS )?Constitution$/i.test(title)
    const frigate=c.ports.length===1,rails=old?(small?2:3):frigate?2:3
    const drops=old?null:small?[0,.007,.014,.016,.017,.017,.017,.008,0]:
      dannebrog?[0,.265,.305,.313,.297,.259,.194,.094,0]:
      frigate?[0,.202,.249,.255,.237,.214,.169,.106,0]:
      [0,.115,.161,.17,.174,.16,.136,.097,0]
    const rail=(i,side,k)=>{
      const y=(old?beakTop:edge(.452))-.05-i*.75*Math.min(1,L/45),a=point(.452,y,side)
      const e=[tip[0]-.35-.2*i,tip[1]-.15-i*.5,side*(flat(1)+.08)]
      const p=bend(a,[(a[0]+e[0])/2,Math.min(a[1],tip[1])-.45-1.3*Math.max(0,lift)-i*.35,a[2]*.46],e,k)
      if(drops){
        const j=Math.min(7,Math.floor(k*8)),sag=mix(drops[j],drops[j+1],k*8-j)
        p[1]=mix(a[1],e[1],k)-(e[0]-a[0])*sag
      }
      return p
    }
    headRail=(v,side,k)=>between(rail(0,side,k),rail(rails-1,side,k),v)
    for(const side of [1,-1]){
      for(let i=0;i<rails;i++){paint(look.old?oak:black,()=>bar(range(15,j=>rail(i,side,j/14)),k=>.12-.03*k,6));paint(gold,()=>bar(range(15,j=>{const p=rail(i,side,j/14);return [p[0],p[1]+.03,p[2]+side*.08]}),.05,5))}
      // Four head timbers with a short return to the knee. The cheeks
      // run forward from the planking below them, framing the trailboard.
      const timbers=old?[.12,.3,.48,.66]:dannebrog?[.184,.413,.607,.827]:[.255,.462,.653,.828]
      paint(look.old?gold:black,()=>{for(const k of timbers){
        const d=between(cut(k),brow(k),.85)
        bar([...range(rails,i=>rail(i,side,k)),[d[0]-.1,d[1],side*flat(k)]],.085,5)
      }})
      if(!old)for(const v of [.42,.62]){
        const end=between(cut(.22),brow(.22),v),a=P(.472,Math.min(beakTop-.62,end[1]-sheer(.472)),side,.06)
        const path=range(8,i=>bend(a,[mix(a[0],end[0],.72),a[1],a[2]*.72],[end[0],end[1],side*(flat(.22)+.05)],i/7))
        paint(black,()=>bar(path,.098,6))
        paint(gold,()=>bar(path.map(([x,y,z])=>[x,y+.035,z+side*.078]),.036,5))
      }
      paint(gold,()=>{for(const v of [.42,.62])bar(range(9,j=>{const k=.22+.72*j/8,p=between(cut(k),brow(k),v);return [p[0],p[1],side*(flat(k)+.05)]}),.055,5)});leaves(k=>{const q=.3+.6*k,p=between(cut(q),brow(q),.52);return [p[0],p[1],side*(flat(q)+.04)]},7,.24*Math.min(1,L/45))
      // Hawse holes, a cable, and seats of ease
      if(c.L>35){const s=.478,y=Math.min(beakTop-1,p0+.85);for(const d of [0,.35]){const p=P(s-d*.03,y+d*.2,side),n=outward(s-d*.03,y,side);paint(tint('#8a8a86'),()=>spar(p.map((q,i)=>q-n[i]*.05),p.map((q,i)=>q+n[i]*.08),.27,.27,12));paint(dark,()=>spar(p,p.map((q,i)=>q+n[i]*.09),.19,.19,10))}const q=brow(.3);paint(fresh,()=>box(q[0],q[1],side*.95*Math.min(1,B/12),.9*u,.45*u,.6*u))}
    }
    paint(fresh,()=>{const w=k=>Math.abs(point(.452,beakTop,1)[2])*(1-k)*.74+.15;for(let i=0;i<12;i++){const k=.06+i*.065,p=brow(k);box(p[0],p[1]-.02,0,.1,.07,w(k)*2)}for(const z of [-.75,-.4,.4,.75])bar(range(6,j=>{const k=.06+j*.145,p=brow(k);return [p[0],p[1]+.06,z*w(k)]}),.05,4)})
    const k=Math.min(1.25,L/42)
    if(dannebrog){
      // Rigsarkivet b 70 (1772), shipyard/dannebroge: crowned warrior.
      // The earlier Dannebroge lost in 1710 retains her class lion.
      const h=2.1*k,x=tip[0]+.1,y=tip[1]+.05*k,at=(a,b,z)=>[x+a*h,y+b*h,z*h]
      parts.bust(x,y,h,{robe:'#b9bfc2',cloak:'#a8452f'})
      paint(gold,()=>{
        tube(x+.13*h,0,.101*h,.103*h,y+.96*h,y+1.015*h,{n:12})
        for(let i=0;i<6;i++){
          const a=Math.PI*i/3,p=.105*Math.cos(a),q=.105*Math.sin(a)
          spar(at(.13+p,1,q),at(.13+p,1.1,q),.034*h,.006*h,5)
        }
        spar(at(.17,.43,.207),at(.32,.396,.207),.013*h,.013*h,6)
        ball(...at(.2,.34,.2),.052*h,.047*h,.045*h,8)
      },METAL)
      paint('#dfe4e6',()=>spar(at(.2,.34,.2),at(.429,1.055,.248),.024*h,.004*h,5),METAL)
    }else if(constitution){
      // Her Hercules was lost in 1804. The 1812 plan shows a white billethead.
      paint('#f4ecd8',()=>{
        bar([[tip[0]-.48*k,tip[1]-.52*k,0],tip,[tip[0]+.36*k,tip[1]+.39*k,0]],.236*k,10)
        for(const side of [1,-1])bar(range(26,i=>{
          const a=i/25*8.6,r=(.53-.015*i)*k
          return [tip[0]+.22*k+Math.sin(a)*r,tip[1]+.37*k-Math.cos(a)*r,side*.206*k]
        }),t=>(.119-.052*t)*k,8)
      })
    }else if(f.carved)carvings[f.carved]({kit,parts,S,P,glazed:[...c.ports.slice(1),c.upperPort].filter(y=>y-.62>low),high,crest,tip,cut,brow,flat,half,rails:headRail});else if(f.lion)parts.lion(tip[0]+.25*k,tip[1]+.2*k,2*k,f.lion.map(v=>v*.9));else if(c.L>28)parts.bust(tip[0]+.1,tip[1]+.05*k,2.1*k,navy==='french'?{robe:'#e9e3d2',cloak:'#24408a'}:navy==='spanish'?{robe:'#c9983a',cloak:'#8c2f22'}:{cloak:'#8c2f22'});else paint(gold,()=>bar(range(13,i=>{const w=i/12*5,r=.34*(1-i/16);return [tip[0]-.05+Math.sin(w)*r,tip[1]+.28-Math.cos(w)*r,0]}),t=>.1-.05*t,6))
  }else paint(gold,()=>bar(range(13,i=>{const w=i/12*5,r=.24*(1-i/16);return [tip[0]-.05+Math.sin(w)*r,tip[1]+.2-Math.cos(w)*r,0]}),t=>.07-.03*t,6))
  start('anchor')
  // Anchors: one catted at the bow, one lashed to the fore channel
  if(L>16)for(const side of [1,-1]){
    const s=.425,y=(c.beak?c.upper:beakTop)-.15,a=P(s,y,side),l=L*.085+.6,b=[a[0]+1.2*u,a[1]+.55*u,a[2]+side*1.5*u];paint(black,()=>spar([a[0]-1*u,a[1]-.05,a[2]-side*1.2*u],b,.17*u,.16*u,4));paint(gold,()=>ball(...b,.12*u,.18*u,.18*u,8))
    const ring=[a[0]+.2,a[1]-1*u,a[2]+side*.62*u],e=s-l/L,q=P(e,y-1*u-(c.beak?.2:0),side,.42*u);parts.anchor(ring,q,{side:.7});cord(ring,[b[0]-.15,b[1]-.1,b[2]-side*.2],.03*u);if(!small)slack(ring,[P(.478,p0+.85,side)[0]+.1,P(.478,p0+.85,side)[1],P(.478,p0+.85,side)[2]],.12,rope)
  }

  /* ---- on deck ---- */
  const masts=c.masts.length===2?[.2,-.14]:places,clear=(s,d=.028)=>masts.every(m=>Math.abs(m-s)>d),D=s=>[s*L,deckAt(s)]
  start('deck')
  for(const [s,kind2,l,w] of small?[[.08,'grate',1.7,1.3],[-.05,'ladder',1.1,.9],[-.25,'ladder',1.2,.9],[.29,'grate',1.2,1]]:[[.17,'grate',3,2.7],[.075,'ladder',2,2.4],[-.0,'grate',2.2,2.2],[-.095,'ladder',1.9,1.8],[-.17,'grate',2,1.6],[-.235,'ladder',1.7,1.5],[.275,'ladder',1.7,1.4],[.4,'grate',1.4,1.3]]){if(!clear(s,.02)||c.beak&&s>.44)continue;const [x,y]=D(s);hatch(x,y,0,l*u,w*u,kind2)}
  const helm=small?-.4:Math.max(-.29,(c.poop?f.at[1]:-.42)+.035);if(!old||year>1705){const [x,y]=D(helm);if(L<18)paint(fresh,()=>spar([-.47*L,y+.8*u,0],[-.38*L,y+1*u,.2*u],.06*u,.045*u,6));else{parts.wheel(x,y,0,{double:L>40});parts.binnacle(x+1.7*u,y)}}
  if(!small){const [x,y]=D(-.2);if(!old)parts.capstan(x,y,0,{bars:false});const [fx,fy]=D(fore+.018);parts.belfry(fx,fy,0,old?'#b8842c':'#b98d4a');const [gx,gy]=D(fore+.045);parts.chimney(gx,gy,0,1.5*u)
    if(c.poop){const [px,py]=D(-.43);if(!old)parts.skylight(px,py,0,2.3*u,1.5*u);for(const s of [1,-1])parts.chest(-.485*L,deckAt(-.485),s*half(-.485,poopDeck)*.5,.8*u,2*u,.7*u)}
  }else{const [x,y]=D(.33);if(L>14)parts.windlass(x,y,Math.min(2.6*u,wide(.33)*1.2));if(L>24){const [gx,gy]=D(.255);parts.chimney(gx,gy,0,1.4*u)}const [a,b]=D(-.3);parts.skylight(a,b,0,1.6*u,1.1*u)}
  for(const m of masts)for(const s of [1,-1]){const q=m+.03,[x,y]=D(q);paint(oak,()=>{box(x,y,s*.8*u,.2*u,1*u,.2*u);if(s>0)box(x,y+.66*u,0,.14*u,.14*u,2.1*u)});for(let i=0;i<4;i++)parts.coil(x+.35*u,y,s*(.35+.55*i)*u,.2*u)}
  for(let i=0;i<(small?2:6);i++)for(const s of [1,-1]){const q=mix(quarter+.03,fore-.03,(i+.5)/(small?2:6)),[x,y]=D(q);paint([.02,.02,.022],()=>{for(let j=0;j<6;j++)ball(x+(j-2.5)*.17*u,y+.12*u,s*(wide(q)*.42),.075*u,.075*u,.075*u,6)});paint(oak,()=>box(x,y,s*wide(q)*.42,1.15*u,.09*u,.24*u))} // shot in its rack
  start('funnel')
  if(c.funnel){const [s,h,r]=c.funnel,x=s*L,y=deckAt(s);startFunnel(x,h,0,r);paint([.045,.042,.04],()=>{tube(x,0,r,r,y,h,{n:28,lid:false});tube(x,0,r*1.15,r*1.15,y,y+.9,{n:28});for(const k of [.35,.7,.97])tube(x,0,r*1.05,r*1.05,mix(y,h,k),mix(y,h,k)+.18,{n:28,lid:false});spar([x-r-.2,y,0],[x-r-.2,h+.6,0],.14,.14,7)});paint([.004,.004,.004],()=>face(kit.ring(x,0,r*.96,r*.96,20).map(([a,b])=>[a,h-.4,b]),null,[0,1,0]))
    for(const z of [-1,1]){paint('#e9e2d0',()=>{tube(x+2.6,z*2,.3,.3,y,y+1.9,{n:10,lid:false});ball(x+2.75,y+2.1,z*2,.45,.42,.42,10)});for(const d of [-1,1])line([x,h*.86,0],[x+d*6,y+.6,z*B*.42],rope)}}
  start('hammocks')
  // Hammocks in their nettings along the rails
  if(!old&&L>27)for(const side of [1,-1])for(const [a,b] of small?[[-.4,.4]]:[[quarter-.27,quarter-.008],[quarter+.008,fore-.008],[fore+.008,.44]])if(b-a>.04){const n=8,at=k=>{const s=mix(Math.max(a,c.poop?f.at[1]+.01:a),b,k),p=point(s,edge(s),side);return [p[0],p[1]+.1,p[2]-side*.24*Math.min(1,u)]};parts.hammocks(at,(b-a)*L)}

  /* ---- masts, rigging and sails ---- */
  const gear=[],anchorage=c.channel??(c.upperPort?c.waist-.15:c.waist-.32),royals=!old&&!c.lateen&&!c.foreAft&&L>27
  c.masts.forEach((M,m)=>{
    start('mast')
    const s=masts[m],x=s*L,k=c.masts.length===2?[.97,1][m]:[.93,1,.7][m],mizzen=m===2,after=m===c.masts.length-1,y0=deckAt(s),tree=.43*M,cap=tree+.05*M,cross=.74*M,top2=cross+.03*M,r0=B*(mizzen?.019:.0265),r1=r0*.62,r2=r0*.36,X1=x+r0*.8+r1+.05,X2=X1+r1*.8+r2+.04,w=B*.165*k*(old?1:1.1)
    const n=c.L<18?3:Math.round((mizzen?4.4:6)*Math.sqrt(L/50))+1,spread=(mizzen?.062:.092)*L,feetX=range(n,i=>x+.35*u-spread*i/(n-1)),backs=small?1:2
    for(const side of [1,-1]){
      const e=(q,o=0)=>{const p=point(q/L,anchorage,side);return [p[0],p[1]+.05,p[2]+side*o]},out1=(small?.42:.72)*mix(1,u,.4)
      paint(black,()=>{const a=feetX[0]+.45,b=feetX.at(-1)-1.5*u*backs;for(let i=0;i<6;i++){const p=e(mix(b,a,i/6),-.06),q=e(mix(b,a,(i+1)/6),-.06),g=e(mix(b,a,i/6),out1),h=e(mix(b,a,(i+1)/6),out1);for(const [d,o] of [[0,1],[-.13,-1]])face([p,q,h,g].map(v=>[v[0],v[1]+d,v[2]]),null,[0,o,0]);face([g,h,[h[0],h[1]-.13,h[2]],[g[0],g[1]-.13,g[2]]],null,[0,0,side])}for(let i=0;i<4;i++){const q=mix(b+.4,a-.4,i/3),d=e(q,out1*.8);bar([[d[0],d[1]-.75*u,point(q/L,anchorage-.75*u,side)[2]],[d[0],d[1]-.14,d[2]]],.07*u,5)}})
      const head=[x,tree+.35*u,side*r0*1.1],lowers=feetX.map(q=>{const p=e(q,out1*.93);paint(iron,()=>{const g=P((q-.05)/L,anchorage-1.05*u,side,.05);spar([p[0],p[1]+.1,p[2]],g,.028*u,.032*u,4);ball(...g,.065*u,.075*u,.04*u,5)});return parts.setUp([p[0],p[1]+.08,p[2]],head,(mizzen?.034:.044)*u)})
      parts.ratlines(lowers,head,{to:.86})
      for(let i=0;i<backs;i++){const p=e(feetX.at(-1)-(.55+i*.55)*u,out1*.93);parts.setUp([p[0],p[1]+.08,p[2]],i?[X2,.93*M,side*.06]:[X1,cross+.2,side*r1],.026*u)}
      // Topmast shrouds from the edge of the top, and the futtocks below it
      if(L>18){const q=mizzen||small?3:5,peak=[X1,cross,side*r1],rim=range(q,i=>{if(old){const a=mix(1.05,2.3,i/(q-1));return [x+Math.cos(a)*w*.98,tree+.95*u,side*Math.sin(a)*w*.98]}return [x+w*.35-i*w*.95/(q-1),tree+.2*u,side*w*.97]}),ups=rim.map(p=>{const l=far(p,peak),b=between(p,peak,.75*u/l);parts.deadeye(p,.095*u);parts.deadeye(b,.095*u);line(p,b,hemp);cord(b,peak,.026*u);line([p[0],p[1]-.3*u,p[2]],[x,tree-2*u,side*r0],rope);return b});parts.ratlines(ups,peak,{to:.9})
        if(!small)for(const d of [-.3,.3])line([X1+d,cross+.1,side*w*.42],[X2,.86*M,side*.04],rope)}
    }
    // Lower mast with its hoops, topmast and topgallant mast
    const buff=tint(old?'#a9824a':'#c79b52')
    paint(buff,()=>spar([x,y0-.4,0],[x,tree-.6*u,0],r0,r0*.86,14),WOOD);paint(old?buff:black,()=>spar([x,tree-.65*u,0],[x,cap,0],r0*.86,r0*.72,12))
    paint(old?rope:tint('#b98d47'),()=>{for(let h=y0+2.4*u;h<tree-1.4*u;h+=1.15*u)old?spar([x,h,0],[x,h+.22*u,0],r0*1.04,r0*1.04,12):tube(x,0,r0*1.03,r0*1.03,h,h+.12*u,{n:14})})
    paint(oak,()=>tube(x,0,r0*1.5,r0*1.5,y0,y0+.16*u,{n:14,taper:.85}))
    parts.top(x,tree,w,{round:old&&year<1700,r:r0*1.05,rail:!small})
    paint(black,()=>{box((x+X1)/2,cap-.42*u,0,r0*2+r1*2+.25*u,.42*u,r0*2);spar([X1,cross,0],[X1,top2,0],r1*.74,r1*.64,9);for(const s of [1,-1])box(X1,cross-.08*u,s*r1*.95,1.35*u,.12*u,.09*u);for(const d of [-.4,0,.42])box(X1+d*u,cross,0,.09*u,.09*u,w*.95);box((X1+X2)/2,top2-.26*u,0,r1*1.6+r2*2+.2*u,.26*u,r1*1.7)})
    paint(pine,()=>{spar([X1,tree-.25*u,0],[X1,cross,0],r1,r1*.74,12);spar([X2,cross-.2*u,0],[X2,.93*M,0],r2,r2*.7,9);spar([X2,.93*M,0],[X2,M,0],r2*.55,r2*.3,7)},WOOD);paint(gold,()=>tube(X2,0,r2*.8,r2*.8,M,M+.12*u,{n:10}))
    const heights=[tree-.05*M,.7*M,.865*M,.955*M],lengths=[.98*B*k,.7*B*k,.44*B*k,.3*B*k],thick=[r0*.52,r1*.62,r2*.72,r2*.45],fronts=[x+r0+.35*u,X1+r1+.06*u,X2+r2+.05*u,X2+r2*.7+.04*u]
    const yards=heights.map((h,i)=>c.foreAft&&(i!==1||m)||i===3&&!royals||old&&mizzen&&i!==1||i===0&&mizzen&&(old||c.lateen)||old&&small&&i===2?null:yard([fronts[i]+thick[i],h,0],lengths[i],thick[i],{booms:!old&&!mizzen&&!small&&i===1,horses:i<3,colour:old?'#5b3a22':black}))
    if(old&&mizzen)yards[0]=yard([fronts[0]+.1,tree-.5*u,0],B*.42,thick[1],{horses:false,colour:'#5b3a22'}) // the bare yard that spreads the foot of the topsail
    gear.push({m,M,x,X1,X2,tree,cap,cross,top2,mizzen,after,y0,yards,k,r0})
  })
  start('bowsprit')
  const last2=gear.at(-1),main=gear[1],V=gear[0]
  // Bowsprit, jib-boom, and the stays of the fore mast
  const root=[.46*L,c.upper+.6-(c.upperPort?0:.25)],slope=old?.6:c.foreAft?.3:.46,reach=L*(c.foreAft?.3:old?.44:.52),sprit=(k,up2=0,z=0)=>[root[0]+Math.cos(slope)*reach*k-Math.sin(slope)*up2,root[1]-.6+Math.sin(slope)*reach*k+Math.cos(slope)*up2,z],sr=B*.026,jr=B*.012
  paint(tint(old?'#a9824a':'#c79b52'),()=>spar(sprit(-.1),sprit(.58),sr,sr*.72,14),WOOD);paint(pine,()=>spar(sprit(.42,sr+jr),sprit(1,sr+jr),jr,jr*.55,9),WOOD)
  paint(black,()=>{spar(sprit(.565),sprit(.59),sr*1.05,sr*1.05,12);spar(sprit(.565,sr+jr),sprit(.59,sr+jr),jr*1.5,jr*1.5,10);if(!old&&!small)spar(sprit(.575,-.1),[sprit(.575)[0]+.1,sprit(.575)[1]-B*.24,0],.09*u,.05*u,7)});paint(hemp,()=>{const a=sprit(.13),b=cut(.55);for(let i=0;i<7;i++)for(const s of [1,-1])spar([a[0]+i*.09*u,a[1]+sr*.6+i*.045*u,s*sr],[b[0]-.5+i*.09*u,b[1]+.7,s*flat(.5)],.032*u,.032*u,4)})
  for(const s of [1,-1]){const h=P(.47,beakTop-1,s,.05);cord(sprit(.53,0,s*sr),h,.03*u);if(!old&&!small){line(sprit(.97,jr),[sprit(.575)[0]+.1,sprit(.575)[1]-B*.24,0],rope);line([sprit(.575)[0]+.1,sprit(.575)[1]-B*.24,0],P(.455,beakTop-.3,s),rope)}line(sprit(.55,1*u,s*.9*u),sprit(.1,1.4*u,s*1*u),hemp)}cord(sprit(.4,-sr),cut(.9),.035*u);cord(sprit(.5,-sr),cut(.97),.035*u)
  if(old){
    // Spritsail below the bowsprit, and the small mast with its top at the end
    const o=sprit(.56,-sr-.3),a=yard([o[0],o[1],0],B*.42,.1,{horses:false,turn:.1,colour:'#5b3a22'}),[ex,ey]=sprit(.96,sr),h=.12*V.M;parts.squareSail(a,{low:o[1]-B*.3,a:B*.36,b:B*.38,belly:.18})
    if(!small){parts.top(ex,ey+.1,B*.055,{round:true,r:.1,rail:false});paint(pine,()=>spar([ex,ey-.3,0],[ex,ey+h*1.35,0],.13,.07,8));const b=yard([ex+.2,ey+h,0],B*.2,.06,{horses:false,turn:.1,colour:'#5b3a22'});parts.squareSail(b,{down:{o:sprit(.98,sr+.3),r:.02,l:B*.27},b:B*.25});for(const s of [1,-1])line([ex,ey+h*1.2,0],[ex-.6,ey,s*B*.05],rope)}
  }else if(L>30&&!c.funnel){const o=sprit(.46,-sr-.25),a=yard([o[0],o[1],0],B*.4,.11*u,{horses:false,turn:.08});parts.furled(a,{thick:.2*u});for(const s of [1,-1])pull(a.tip(s,.96),sprit(.57,.2))}
  start('mast')
  // Stays
  const stay=(a,b,r=.05*u)=>{cord(a,b,r);if(!small)cord([a[0],a[1]+.5*u,0],[b[0]+.4*u,b[1]+.35*u,0],r*.7)}
  gear.forEach((g,i)=>{const p=gear[i-1];if(!p){stay([g.x,g.tree+.4,0],sprit(.4,sr),.055*u);cord([g.X1,g.cross,0],sprit(.56,sr+.1),.04*u);line([g.X2,.93*g.M,0],sprit(.98,sr+jr),rope);return}
    stay([g.x,g.tree+.4,0],i===1&&L>27?[p.x+(small?0:.05*L),deckAt(p.x/L+.05)+.6,p.x?.35:0]:[p.x-p.r0,p.y0+(small?2:4)*u,0],.055*u);cord([g.X1,g.cross,0],[p.x-p.r0,p.tree+.6,0],.036*u);line([g.X2,.93*g.M,0],[p.X1,p.cross+.3,0],rope)})
  const canvas=tint(old?'#ead9b4':'#efe3c6')
  for(const g of gear){
    const {yards,m,M,x}=g,p=gear[m+1],q=gear[m-1]
    for(const [i,y] of yards.entries())if(y&&!(old&&g.mizzen&&!i)){
      for(const s of [1,-1]){
        pull(y.tip(s,.97),i===0?[x,g.cap-.1,s*.1]:i===1?[g.X1,g.top2,s*.08]:[g.X2,Math.min(M-.3,y.o[1]+M*.055),0])
        // Braces run aft to the next mast, from the last mast forward
        const to=p?[p.x-(i?0:.3),i===0?p.tree-2.6*u:i===1?p.tree+1.4*u:p.cross-1.2*u,s*p.r0]:q?[q.x-.2,i===0?q.tree-2*u:i===1?q.tree-1*u:q.cross-1.4*u,s*q.r0]:[x-6*u,y.o[1]*.5,s];slack(y.tip(s,.98),to,.03)
      }
      const down=yards[i-1],lead=s=>q?[q.x,q.tree,s*.3]:sprit(.8,0,s*.3)
      if(i===3)parts.furled(y,{thick:.16*u,colour:canvas})
      else if(i)down?parts.squareSail(y,{down,b:down.l*(i===1?.84:.86),map:i===1?REEFED:SAIL,colour:canvas,belly:i===1?.17:.15,bowlines:i===1&&lead}):parts.squareSail(y,{low:g.tree-.22*M+(c.foreAft?.06*M:0),a:y.l*.9,b:y.l*1.02,colour:canvas})
      else if(m===0&&(old||small))parts.squareSail(y,{low:Math.max(deckAt(.355)+2.6*u,c.upper+sheer(.355)+1.3),b:y.l*.88,colour:canvas,belly:.15}).feet.forEach((e,j)=>{const s=j?1:-1,b=P(.2,c.waist,-s);pull(e,[b[0],b[1],Math.sign(e[2])*Math.abs(b[2])]);const t=P(.46,beakTop,Math.sign(e[2]));pull(e,t)})
      else parts.hauledUp(y,{colour:canvas,deep:mix(1,L/50,.5)})
    }
  }
  // Sails along the ship: lateen on older ships, spanker or gaff sails on later ones
  const swing=(g,d,y,a=.16)=>[g.x-g.r0-.1-d*Math.cos(a),y,d*Math.sin(a)]
  if((old||c.lateen)&&last2.mizzen){
    const g=last2,a=[g.x+.12*L,g.y0+2.2*u,-.9],b=[g.x-.19*L,g.tree*1.2,.9],clew=[g.x-.165*L,deckAt(-.47)+1.6*u,2],mid=between(a,b,.45);paint(old?'#5b3a22':black,()=>{spar(mid,a,.2,.1,8);spar(mid,b,.2,.08,8)})
    if(c.lateen){const k=.42;parts.cloth([between(a,b,.95),between(a,b,k),between(a,b,.95),clew].map((p,i)=>i===1?[g.x-.3,g.y0+2.3*u,.1]:p),{colour:canvas,belly:.07})}
    else{const at=(q,v)=>{const p=between(between(a,b,.04+.92*q),between(a,clew,.04+.96*q),v),w=L*.028*Math.sin(Math.PI*q)*Math.sin(Math.PI*(.08+.84*v));return [p[0]+w*.3,p[1],p[2]+w]};using({kind:CLOTH,colour:canvas},()=>sheet(16,14,at,SAIL));paint(hemp,()=>{bar(range(17,j=>at(j/16,1)),.032*u,4);bar(range(15,j=>at(1,j/14)),.03*u,4)})}
    pull(between(a,b,.93),[g.X1,g.cross,0]);pull(between(a,b,.6),[g.x,g.cap,0]);pull(clew,[-.51*L,deckAt(-.5)+1*u,.6])
  }else for(const g of c.foreAft?gear:[last2]){
    const long=c.foreAft?g.after?.36*L:(g.x-gear[1].x)*.92:L*(c.masts.length===2?.3:.235),y=deckAt(Math.max(-.48,g.x/L-.1))+(c.poop?1.9:2.3)*u,throat=g.tree-1.2*u,pk=Math.min(g.tree*.32,long*.62)
    const peak=swing(g,long*.76,throat+pk),end=swing(g,long*1.06,y+long*.075);paint(black,()=>{spar(swing(g,0,throat),peak,.15*u,.09*u,8);if(g.after)spar(swing(g,0,y),end,.16*u,.1*u,8)})
    const at=parts.cloth([swing(g,.08,throat-.25),swing(g,.08,y+.5*u),between(swing(g,0,throat-.25),[peak[0],peak[1]-.25,peak[2]],.94),swing(g,long*(g.after?1:.94),y+.5*u+long*.07)],{colour:canvas,hoops:Math.max(5,Math.round((throat-y)/(1.1*u))),belly:.075,map:c.foreAft?REEFED:SAIL})
    for(const k of [.4,.7,.96])pull(between(swing(g,0,throat),peak,k),[g.x,g.cap-.1,0]);for(const s of [1,-1]){pull(peak,[-.49*L,deckAt(-.49)+.8*u,s*half(-.49,c.upper)*.8]);if(g.after){pull(end,[-.485*L,deckAt(-.485)+.7*u,s*half(-.48,c.upper)*.6]);pull(end,[g.x,g.tree-.6,s*.2])}}
    if(!g.after)pull(at(1,1),[g.x-long,g.y0+.4*u,.8])
    g.peak=peak
  }
  // Jibs
  for(const [k,head,clew] of old?[]:small&&!c.foreAft?[[.98,.86,.5],[.62,.66,.32]]:c.foreAft?[[.98,.9,.5],[.62,.62,.2]]:[[.97,.9,.62],[.74,.76,.4],[.52,.7,.2]]){
    const a=[V.X1+.2,head*V.M,0],b=sprit(k,sr+jr+.1),h=between(a,b,.06),t=between(a,b,.96),e=[sprit(clew*.42)[0]-(k<.6?1.5:.4),root[1]+(1.6+k*3)*mix(1,L/50,.5),1.6*u];cord(a,b,.024*u);parts.cloth([h,t,between(h,e,.012),e],{colour:canvas,belly:.075,cut:.05});for(const s of [1,-1])pull(e,[fore*L+.02*L,deckAt(fore+.02)+1*u,s*half(fore,upDeck)*.8])
  }

  /* ---- the men ---- */
  let turn=0;const shirts=old?['#8a6a45','#5b4a3a','#7a3b2a','#c9bd9a','#3f4a3f']:['#e8dfc8','#2f456f','#8f3b2e','#c9bd9a','#4b5a3c'],trousers=old?['#6a5a40','#8d8468','#4b4238']:['#cfc4a6','#8d8468','#e4dbc4'],[coat,guard]=coats[navy==='english'?'british':navy]||coats.british,hat=year<1690?'#2b2119':year<1795?'tricorne':'bicorne'
  start('deck')
  const sailor=(s,z,more)=>{if(!clear(s,.012)||Math.abs(z)>wide(s)-.35*u)return;turn++;figure(s*L,deckAt(s),z,{coat:shirts[turn%5],legs:trousers[turn%3],hat:old?(turn%2?'#4a3826':'cap'):turn%3?'#1b1a19':null,dir:turn%2?1:-1,arm:turn%4===0,...more})}
  for(const p of ports)if(p.y>waistDeck&&(p.deck===9||!c.upperPort||p.x/L>quarter&&p.x/L<fore))for(const side of [1,-1])for(const [dx,dz] of small?[[.7,1.3]]:[[-.65,2],[1.1,2.2],[1.25,1.35]])sailor((p.x+dx*u)/L,side*(half(p.x/L,p.y)-dz*u))
  if(!small){for(const [s,z,arm] of [[helm+.05,-1.1],[helm+.055,.2,true],[helm+.09,1.5]])sailor(s,z*u,{coat,legs:'#ece5d2',hat,arm,skirt:!old||year>1680,belt:old?'#c9983a':undefined,dir:1});for(const z of [-.6,.6])sailor(helm-.012,z*u,{dir:1,hold:true})
    if(c.poop)for(let i=0;i<7;i++)for(const s of [1,-1])if((i+s)%4)sailor(mix(-.47,f.at[1]-.02,i/6),s*(half(-.42,poopDeck)-.75*u),{coat:guard,legs:'#e9e2d0',belt:'#f3eee0',hat:old?hat:'#1b1a19'})
    for(let i=0;i<8;i++)sailor(mix(fore+.03,.43,i/7),(i%2?1:-1)*(1+i%3)*u);for(const g of gear)if(g.M>30)for(const [a,b] of [[-.3,.4],[.2,-.5]])figure(g.x+a*B*.15,g.tree+.17*u,b*B*.15,{coat:shirts[(g.m+3)%5],legs:trousers[g.m%3],hat:null})
  }else{sailor(-.36,-.5*u,{coat,legs:'#ece5d2',hat,arm:true});sailor(-.41,.35*u,{hold:true,dir:1});for(let i=0;i<Math.round(L/5);i++)sailor(mix(-.28,.36,i/Math.round(L/5)),(i%2?.55:-.6)*u)}

  start('flag')
  const staff=[S(0,high)[0]-.3-(crest?crest*.2:0),high+sheer(-.5)+(old||c.lateen?6.4:0)*mix(1,u,.3)+(old||c.lateen?crest*.4:0),0],own=old||c.lateen||c.funnel;if(own)paint(pine,()=>spar([staff[0]+.25,point(-.5,high,1)[1]-.4,0],staff,.12*u,.07*u,7))
  const mesh=kit.made(),wideness=B*1.95;for(const g of [mesh.mesh,mesh.lines])g.scale(scale,scale,scale)
  const S1=p=>p.map(v=>v*scale);for(const g of guns){g.at=S1(g.at);g.home=S1(g.home);g.cal*=scale}for(const r of parts.recoils)r[2]=S1(r[2]);parts.recoil(mesh.mesh)
  const flagAt=own?[staff[0],staff[1]-L*.035,0]:[last2.peak[0],last2.peak[1]-L*.035,last2.peak[2]]
  return {...mesh,guns,side:paintSide(c,look,{old:old||year<1779,small,X:sx,Y:sy,W:PW,H:PH,L,high,bands,title}),cloth:sailPaint(),length:L*scale,beam:B*scale,wide:wideness*scale,flags:{ensign:S1(flagAt),jack:S1(old&&!small?[sprit(.96,sr)[0],sprit(.96,sr)[1]+.12*V.M*1.35,0]:[V.X2,V.M-.3,0]),size:L*scale*.075}}
}
/** The model of a warship under sail as src/shipStage.js wants it, in metres with the water at height 0. kind as shipModel.js knows it. */
export const warshipModel=(kind,more)=>build(kind,more)
