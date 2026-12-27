import {ball,disc,shine} from '../labs/bench.js'
import {looks,vapours} from './known.js'
import {elementOf} from './elements.js'

// Draws the vessel in which things are combined: a glass on a burner, heaps, melts, gases and solutions, and the course of the reaction.
const flames={Li:'#ff3a4a',Na:'#ffc02a',K:'#c78aff',Rb:'#c06aff',Cs:'#7a8aff',Ca:'#ff7a3a',Sr:'#ff2f3f',Ba:'#a8e05a',Cu:'#3fd8a0',B:'#6ae05a',Mg:'#f4f8ff',Al:'#f4f8ff',S:'#5a7aff',P:'#f4f0d0',Tl:'#5ae06a',In:'#5a6aff'}
const metalLike=/(S|Se|Te|As|Sb|P|C|Si)\d?$/
export const colourOf=s=>looks[s.formula]||(s.element?elementOf(s.element).hall==='noble'?'#cfd8dc':'#a9b1b7':metalLike.test(s.formula)&&!/CO|SO/.test(s.formula)?'#55575c':'#eceae4')
export const gasColour=s=>vapours[s.formula]||''
/** Fixed chance, so that a heap looks the same each time. */
const dice=seed=>()=>{seed=seed*16807%2147483647;return seed/2147483647}
const N=620,M=80
const atoms={H:'#f2f4f5',C:'#59616a',N:'#5a7cf0',O:'#ea4a3f',F:'#9be06a',Cl:'#52c85a',Br:'#a8482f',I:'#8a4fb0',S:'#f0d04a',P:'#f09a3a'}
/** Atoms of a small molecule: the middle one first, colour and direction of each. */
export function molecule(s){
  const list=Object.entries(s.atoms).flatMap(([sign,n])=>Array(Math.min(n,6)).fill(sign)).slice(0,7),mid=list.length>2?list.findIndex(x=>x!=='H'&&list.filter(y=>y===x).length===1):0,[heart]=list.splice(Math.max(0,mid),1),paint=x=>[atoms[x]||'#a9b7c4',x==='H'?.72:1]
  return [[...paint(heart),0,0],...list.map((x,i)=>{const a=list.length===1?0:list.length===2?(['C'].includes(heart)?i*Math.PI:i*1.85+.65):i*2*Math.PI/list.length;return [...paint(x),Math.cos(a),Math.sin(a)]})]
}
const grains=(()=>{const r=dice(7),list=[];for(let i=0;i<N;i++){const u=(r()+r()+r())/1.5-1;list.push({u,v:r()*(1-u*u*.8),size:.75+r()*.7,turn:r()*6.3,pick:r(),when:r(),shade:r()})}return list.sort((a,b)=>b.v-a.v)})()
const dots=(()=>{const r=dice(31);return Array.from({length:M},()=>({x:r(),y:r(),dx:r()-.5,dy:r()-.5,pick:r(),when:r()}))})()
const choose=(list,pick)=>{let sum=0;for(const x of list){sum+=x.share;if(pick<sum)return x}return list.at(-1)}
const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)),blend=(a,b,k)=>{const [p,q]=[rgb(a),rgb(b)];return `rgb(${p.map((v,i)=>Math.round(v+(q[i]-v)*k)).join()})`}
const shares=list=>{const sum=list.reduce((t,x)=>t+x.amount,0)||1;return list.map(x=>({...x,share:x.amount/sum}))}
/** Glow of hot matter: colour and strength at a temperature in °C. */
const glow=c=>c<520?null:[c<800?'#8a1a08':c<1100?'#e0461a':c<1500?'#ff9a3a':c<2200?'#ffd88a':'#fff4e0',Math.min(1,(c-520)/900)]

/** scene: {before,after: lists of {colour,state,amount,sign}, celsius, hot (highest °C), burst 0..1, water (colour before, after), strip, bubbles, falls, grows, layers, smoke}. */
export function drawVessel(c,w,h,scene,time,past){
  const {celsius,hot,burst}=scene,s=Math.min(h/420,w/420),cx=w/2,floor=h-84*s,wide=Math.min(w*.4,205*s),top=58*s
  // The bench and the burner
  c.fillStyle='#0a1417';c.fillRect(0,h-26*s,w,26*s)
  if(!scene.water){
    if(celsius>60){const k=Math.min(1,.35+celsius/1800),f=(38+26*k+3*Math.sin(time*13)+2*Math.sin(time*29))*s;for(const [size,colour] of [[1,'#3f7dff66'],[.72,'#6fb4ff99'],[.4,'#d8f0ffcc']]){c.fillStyle=colour;c.beginPath();c.moveTo(cx-15*s*size,h-30*s);c.quadraticCurveTo(cx-20*s*size,h-30*s-f*size*.6,cx+2*s*Math.sin(time*9),h-30*s-f*size);c.quadraticCurveTo(cx+20*s*size,h-30*s-f*size*.6,cx+15*s*size,h-30*s);c.fill()}}
    c.fillStyle='#4b5a60';c.fillRect(cx-9*s,h-32*s,18*s,14*s);c.fillRect(cx-26*s,h-20*s,52*s,7*s)
    c.strokeStyle='#5c6d74';c.lineWidth=3*s;c.beginPath();c.moveTo(cx-wide-14*s,floor+13*s);c.lineTo(cx+wide+14*s,floor+13*s);c.moveTo(cx-wide+4*s,floor+13*s);c.lineTo(cx-wide-10*s,h-24*s);c.moveTo(cx+wide-4*s,floor+13*s);c.lineTo(cx+wide+10*s,h-24*s);c.stroke()
  }
  const round=26*s,shape=()=>{c.beginPath();c.moveTo(cx-wide,top);c.lineTo(cx-wide,floor+8*s-round);c.quadraticCurveTo(cx-wide,floor+8*s,cx-wide+round,floor+8*s);c.lineTo(cx+wide-round,floor+8*s);c.quadraticCurveTo(cx+wide,floor+8*s,cx+wide,floor+8*s-round);c.lineTo(cx+wide,top)}
  c.save();shape();c.closePath();c.fillStyle='#ffffff08';c.fill();c.clip()
  if(scene.water)water(c,scene,{s,cx,wide,floor,top,time,past})
  else dry(c,scene,{s,cx,wide,floor,top,time,past})
  // Light of the reaction
  if(burst>0&&hot>500){
    const k=burst*Math.min(1,(hot-400)/2200),own=scene.flame&&flames[scene.flame]||glow(Math.max(700,hot))[0]
    c.globalCompositeOperation='lighter';shine(c,cx,floor-40*s,(140+190*k)*s,own);shine(c,cx,floor-30*s,(60+110*k)*s,'#ffffff')
    c.strokeStyle=own;c.lineWidth=2*s
    for(let i=0;i<46*k;i++){const d=dots[i],life=(time*1.7+d.pick)%1,a=-Math.PI*(.08+.84*d.x),r=(30+230*life*(.5+d.y))*s,x=cx+Math.cos(a)*r,y=floor-24*s+Math.sin(a)*r+90*s*life*life;c.globalAlpha=(1-life)*k;c.beginPath();c.moveTo(x,y);c.lineTo(x-Math.cos(a)*9*s,y-Math.sin(a)*9*s);c.stroke()}
    c.globalAlpha=1;c.globalCompositeOperation='source-over'
  }
  if(scene.smoke&&burst>0)for(let i=0;i<26;i++){const d=dots[i],life=(time*.35+d.when)%1;c.globalAlpha=.16*burst*(1-life);c.fillStyle='#f2f4f3';disc(c,cx+(d.x-.5)*wide*1.5+Math.sin(time+i)*8*s,floor-40*s-life*(floor-top),(16+36*life)*s)}
  c.globalAlpha=1;c.restore()
  // The glass itself
  c.strokeStyle='#cfe6ea88';c.lineWidth=2.2*s;shape();c.stroke()
  c.strokeStyle='#ffffff3a';c.lineWidth=5*s;c.beginPath();c.moveTo(cx-wide+12*s,top+20*s);c.lineTo(cx-wide+12*s,floor-34*s);c.stroke()
  if(celsius<-5&&!scene.water){c.fillStyle=`rgba(200,230,250,${Math.min(.3,-celsius/500)})`;shape();c.closePath();c.fill()}
  if(burst>0&&hot>1500){c.fillStyle=`rgba(255,250,235,${Math.min(.5,burst*burst*(hot-1500)/3500)})`;c.fillRect(0,0,w,h)}
}

function dry(c,scene,{s,cx,wide,floor,top,time,past}){
  const {before,after,done,celsius,burst,hot}=scene,split=list=>({solid:shares(list.filter(x=>x.state==='solid')),melt:shares(list.filter(x=>x.state==='liquid')),gas:shares(list.filter(x=>x.state==='gas')),all:list.reduce((t,x)=>t+x.amount,0)||1})
  const a=split(before),b=split(after),part=(x,name)=>x[name].reduce((t,y)=>t+y.amount,0)/x.all,mix=name=>part(a,name)*(1-done)+part(b,name)*done
  // Gases: a veil of their colour, and dots that fly about
  const veil=[...a.gas.map(x=>({...x,k:x.share*(1-done)*part(a,'gas')})),...b.gas.map(x=>({...x,k:x.share*done*part(b,'gas')}))]
  for(const g of veil)if(g.colour&&g.k>.01){c.globalAlpha=Math.min(.62,.7*g.k**.5);c.fillStyle=g.colour;c.fillRect(cx-wide,top,2*wide,floor+10*s-top)}
  c.globalAlpha=1
  const many=Math.round(M*Math.min(1,mix('gas')**.6)),quick=Math.sqrt((celsius+273)/293)*(1+3*burst)
  for(let i=0;i<many;i++){
    const d=dots[i];d.x+=d.dx*past*.34*quick;d.y+=d.dy*past*.34*quick
    if(d.x<0||d.x>1){d.dx*=-1;d.x=Math.max(0,Math.min(1,d.x))}if(d.y<0||d.y>1){d.dy*=-1;d.y=Math.max(0,Math.min(1,d.y))}
    const list=(d.when<done?b:a).gas;if(!list.length)continue
    const g=choose(list,d.pick),x=cx+(d.x-.5)*2*(wide-15*s),y=top+13*s+d.y*(floor-top-26*s),spin=time*(d.dx*5)+d.pick*6.3,r=5.4*s
    for(const [colour,size,u,v] of g.shape){const p=(u*Math.cos(spin)-v*Math.sin(spin))*r*1.25,q=(u*Math.sin(spin)+v*Math.cos(spin))*r*1.25;ball(c,x+p,y+q,r*size,colour,blend(colour,'#000000',.6))}
  }
  // Melts, the heavier below
  const deep=mix('melt')*120*s
  if(deep>1){
    const list=(done<.5?a:b).melt.length?(done<.5?a:b).melt:(a.melt.length?a:b).melt;let y=floor+9*s
    if(scene.layers){for(const x of [...list].sort((p,q)=>q.dense-p.dense)){const t=deep*x.share;pool(c,cx,wide,y-t,t,x.colour,s,time,x.metal);y-=t}}
    else{let colour=list[0].colour,sum=list[0].share;for(const x of list.slice(1)){sum+=x.share;colour=toHex(blend(colour,x.colour,x.share/sum))}pool(c,cx,wide,y-deep,deep,scene.pool&&done>.5?scene.pool:colour,s,time,list.some(x=>x.metal))}
  }
  // The heap: a dark mound, and grains on it
  const solid=mix('solid'),count=Math.round(N*Math.min(1,.12+solid*1.1)*(solid>.004?1:0)),tall=112*s*Math.min(1,.25+solid),light=glow(Math.max(celsius,burst>.05?300+(hot-300)*burst:0))
  const under=(done<.5?a:b).solid
  if(count&&under.length&&!scene.apart){c.fillStyle=blend(under[0].colour,'#000000',.55);c.beginPath();c.moveTo(cx-wide*.82,floor+8*s);for(let i=0;i<=24;i++){const u=i/12-1;c.lineTo(cx+u*wide*.8,floor+6*s-(1-u*u*.9)*tall*.86*Math.min(1,(1-Math.abs(u))*5)-(deep>1?deep*.25:0))}c.lineTo(cx+wide*.82,floor+8*s);c.fill()}
  for(let i=N-count;i<N;i++){
    const g=grains[i],list=(g.when<done?b:a).solid;if(!list.length)continue
    const x=scene.apart?choose(list,g.u*.5+.5):choose(list,g.pick),px=cx+g.u*wide*.8,py=floor+4*s-g.v*tall-(deep>1?deep*.25:0),r=5.6*g.size*s
    const lit=(g.shade-.5)*(x.metal?.9:.45)-.24*(1-g.v)-(x.metal?.12:.04)*Math.abs(g.u);c.fillStyle=blend(x.colour,lit>0?'#ffffff':'#000000',Math.min(.7,Math.abs(lit)));c.beginPath()
    for(let k=0;k<5;k++){const t=g.turn+k*1.257,q=r*(.75+.35*Math.sin(k*2.4+g.turn));k?c.lineTo(px+Math.cos(t)*q,py+Math.sin(t)*q*.8):c.moveTo(px+Math.cos(t)*q,py+Math.sin(t)*q*.8)}
    c.fill()
  }
  if(light&&(solid>.01||deep>1)){c.globalCompositeOperation='lighter';c.globalAlpha=.75*light[1];const g=c.createRadialGradient(cx,floor-20*s,5,cx,floor-10*s,wide*1.05);g.addColorStop(0,light[0]);g.addColorStop(.6,light[0]+'aa');g.addColorStop(1,light[0]+'00');c.fillStyle=g;c.fillRect(cx-wide,floor-(tall+50*s),2*wide,tall+66*s);c.globalAlpha=1;c.globalCompositeOperation='source-over'}
}
const toHex=text=>'#'+text.match(/\d+/g).map(v=>(+v).toString(16).padStart(2,'0')).join('')
function pool(c,cx,wide,y,deep,colour,s,time,metal){
  const g=c.createLinearGradient(0,y,0,y+deep);g.addColorStop(0,blend(colour,'#ffffff',metal?.45:.16));g.addColorStop(.25,colour);g.addColorStop(1,blend(colour,'#000000',.4))
  c.fillStyle=g;c.beginPath();c.moveTo(cx-wide,y+deep+3);for(let i=0;i<=20;i++)c.lineTo(cx-wide+i*wide/10,y+Math.sin(i*.9+time*1.6)*1.4*s);c.lineTo(cx+wide,y+deep+3);c.fill()
}
function water(c,scene,{s,cx,wide,floor,top,time,past}){
  const {done}=scene,[first,last]=scene.water,y=top+92*s,deep=floor+10*s-y
  c.fillStyle=blend(first,last,done);c.globalAlpha=.5;c.fillRect(cx-wide,y,2*wide,deep);c.globalAlpha=1
  c.strokeStyle='#eaf6f8aa';c.lineWidth=1.6*s;c.beginPath();c.ellipse(cx,y,wide,5*s,0,0,2*Math.PI);c.stroke()
  if(scene.strip){
    const k=scene.shrinks?1-.6*done:1,x=cx-14*s*k,tall=(floor-top-50*s),g=c.createLinearGradient(x,0,x+28*s*k,0);g.addColorStop(0,blend(scene.strip,'#ffffff',.35));g.addColorStop(.5,scene.strip);g.addColorStop(1,blend(scene.strip,'#000000',.4))
    c.fillStyle=g;c.fillRect(x,top+20*s,28*s*k,72*s);c.fillRect(cx-14*s*k,y,28*s*k,(tall-72*s)*(scene.shrinks?1-.35*done:1))
  }
  if(scene.stone){for(let i=N-Math.round(260*(1-.8*done));i<N;i++){const g=grains[i];c.fillStyle=blend(scene.stone,g.shade>.5?'#ffffff':'#000000',Math.abs(g.shade-.5)*.4);disc(c,cx+g.u*wide*.6,floor+4*s-g.v*60*s,6*g.size*s)}}
  if(scene.grows){
    // Branches of metal, each a little further on as the reaction goes
    const r=dice(11);c.lineCap='round'
    const branch=(x,y0,a,long,depth)=>{if(depth>4||long<3*s)return;const k=Math.min(1,Math.max(0,done*1.7-depth*.16)),x1=x+Math.cos(a)*long*k,y1=y0+Math.sin(a)*long*k;if(k<=0)return;c.strokeStyle=blend(scene.grows,'#ffffff',r()*.5);c.lineWidth=(4.4-depth*.8)*s;c.beginPath();c.moveTo(x,y0);c.lineTo(x1,y1);c.stroke();for(const v of [-.65,0,.65])branch(x1,y1,a+v+(r()-.5)*.5,long*(.52+r()*.24),depth+1)}
    for(let i=0;i<9;i++)for(const side of [-1,1])branch(cx+side*13*s,y+(14+i*22)*s,side>0?-.15+(r()-.5)*.8:Math.PI+.15+(r()-.5)*.8,(24+r()*16)*s,0)
  }
  if(scene.bubbles&&done>0){const live=scene.slow?14:44;for(let i=0;i<live;i++){const d=dots[i],life=(time*(.35+.4*d.pick)+d.when)%1,x=cx+(d.x-.5)*(scene.stone?wide*1.1:50*s)+Math.sin(time*3+i)*4*s;if(done>=1&&!scene.keeps&&i>8)continue;c.strokeStyle='#ffffffb0';c.lineWidth=1.2*s;c.beginPath();c.arc(x,floor-10*s-life*(floor-y-14*s),(2+4*life*d.y)*s,0,2*Math.PI);c.stroke()}}
  if(scene.vapour&&done>0){c.globalAlpha=.45*Math.min(1,done*1.4);c.fillStyle=scene.vapour;c.fillRect(cx-wide,top,2*wide,y-top);c.globalAlpha=1}
  if(scene.falls&&done>0){
    c.globalAlpha=.5*(1-Math.abs(done*2-1))+.1;c.fillStyle=scene.falls;c.fillRect(cx-wide,y,2*wide,deep);c.globalAlpha=1
    const count=Math.round(N*.7*done);for(let i=0;i<count;i++){const g=grains[i],land=Math.min(1,Math.max(0,(done*1.5-g.when*.5))),px=cx+g.u*wide*.95,end=floor+6*s-g.v*34*s,py=y+(end-y)*land+(land<1?Math.sin(time*2+i)*3*s:0);c.fillStyle=blend(scene.falls,g.shade>.5?'#ffffff':'#000000',Math.abs(g.shade-.5)*.25);disc(c,px,py,3.4*g.size*s)}
  }
}
