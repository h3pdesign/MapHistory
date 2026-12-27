import {modelKit,SIDE} from './modelKit.js'
import {lines,oaredClasses,oaredModels} from './oaredShip.js'
import {shipParts,sailPaint,REEFED as MARKED,SAIL,range,between,far,unit,mix,smooth,tint,iron,rope,hemp,dark,gold,pine,oak,planks,fresh,tar,bronze,canvasWhite,DECK,CLOTH,WOOD,METAL} from './shipParts.js'
import {namedAll,start} from './partMarks.js'

// Fine models for the ships register of the ships with oars, the galleons and their time, the ships of Korea and Japan, and of the
// rowing boats and floating batteries of the battles. Measures come from src/oaredShip.js, small parts from src/shipParts.js. The
// battles in 3D keep the light models. Bow +x, starboard +z, water at y 0, all in metres.
/** An oar: src/shipStage.js turns it about the thole that aHome names. */
export const OAR=8
// Colours of the fleets, as `coat` in src/shipModel.js has them: hull, first and second colour
const coats={
  greek:[[.04,.034,.03],[.4,.085,.035],[.6,.54,.4]],phoenician:[[.2,.12,.06],[.2,.045,.16],[.5,.33,.09]],ionian:[[.07,.055,.045],[.05,.15,.28],[.5,.31,.09]],roman:[[.11,.07,.042],[.42,.045,.03],[.52,.36,.11]],
  punic:[[.19,.115,.06],[.055,.2,.2],[.58,.52,.38]],antony:[[.075,.05,.045],[.15,.018,.05],[.52,.35,.1]],cleopatra:[[.05,.025,.04],[.085,.014,.045],[.64,.44,.12]],venice:[[.3,.055,.035],[.56,.38,.1],[.4,.05,.035]],
  spain:[[.2,.075,.04],[.5,.05,.035],[.6,.42,.1]],papal:[[.18,.11,.055],[.55,.42,.12],[.6,.56,.46]],ottoman:[[.17,.1,.05],[.045,.23,.12],[.44,.06,.04]],malta:[[.03,.027,.026],[.46,.045,.035],[.62,.58,.48]],
  tudor:[[.2,.125,.06],[.055,.24,.12],[.6,.56,.45]],tudorRed:[[.17,.1,.05],[.42,.05,.035],[.58,.5,.32]],armada:[[.12,.075,.045],[.36,.05,.03],[.52,.34,.09]],korea:[[.25,.15,.08],[.05,.22,.19],[.4,.07,.045]],japan:[[.05,.038,.034],[.4,.05,.032],[.55,.5,.4]],
  merchant:[[.2,.13,.07],[.3,.19,.09],[.42,.29,.13]],black:[[.021,.02,.019],[.021,.02,.019],[.4,.215,.035]],yellow1:[[.021,.02,.019],[.4,.215,.035],[.4,.215,.035]]
}
const css=c=>'#'+c.map(v=>Math.round(255*Math.min(1,v<=.0031308?v*12.92:1.055*v**(1/2.4)-.055)).toString(16).padStart(2,'0')).join('')
const linen=[[.5,.46,.36],[.4,.08,.05],[.34,.25,.15],[.22,.2,.17]],skins=['#c58f68','#b27a52','#a56d48'],white=[.62,.58,.48]

/* ---- the painted planks: the hull above, then the two colours of the fleet and the lozenges of the castles ---- */
const rows={hull:[0,.46],first:[.47,.64],second:[.65,.82],chequer:[.83,1]},STRIP=4.6
function woodwork({L,low,high,look,extra}){
  const W=2048,H=1024,canvas=Object.assign(document.createElement('canvas'),{width:W,height:H}),q=canvas.getContext('2d'),wide=L*1.2,m=W/wide,[hull,first,second]=coats[look]||coats.merchant
  let seed=23;const random=()=>(seed=seed*16807%2147483647)/2147483647
  const place=(part,x,y)=>{const [a,b]=rows[part],k=part==='hull'?(y-low)/(high-low):y/STRIP;return [x*m+W/2,mix(b*H-3,a*H+3,Math.max(0,Math.min(1,k)))]}
  for(const [part,colour] of [['hull',hull],['first',first],['second',second],['chequer',first]]){
    const [a,b]=rows[part],y0=a*H,h=(b-a)*H,py=part==='hull'?h/(high-low):h/STRIP
    q.save();q.beginPath();q.rect(0,y0,W,h);q.clip();q.fillStyle=css(colour);q.fillRect(0,y0,W,h)
    if(part==='chequer'){ // lozenges with a small flower in each, as on the castles of 1588
      const s=py*1.05;q.fillStyle=css(second);for(let j=-1;j<h/s+1;j++)for(let i=0;i<W/s+1;i++){const x=(i+(j&1)/2)*s,y=y0+j*s*.5+s*.3;q.beginPath();q.moveTo(x,y-s*.42);q.lineTo(x+s*.42,y);q.lineTo(x,y+s*.42);q.lineTo(x-s*.42,y);q.fill();q.fillStyle=css(first);q.beginPath();q.arc(x,y,s*.09,0,7);q.fill();q.fillStyle=css(second)}
    }
    // Planks with their seams, butts and nails
    const step=.25*py
    for(let y=b*H,k=0;y>y0;y-=step,k++){
      q.fillStyle=random()<.5?`rgba(0,0,0,${(random()*.2).toFixed(3)})`:`rgba(255,232,190,${(random()*.13).toFixed(3)})`;q.fillRect(0,y-step,W,step);q.fillStyle='rgba(0,0,0,.42)';q.fillRect(0,y-1,W,1.6)
      for(let x=(k*37%24)/24*6*m;x<W;x+=6*m){q.fillRect(x,y-step,1.4,step);for(const e of [-3,4])for(const v of [.3,.7])q.fillRect(x+e,y-step*v,1.6,1.6)}
    }
    q.restore()
  }
  for(let i=0;i<380;i++){const x=random()*W,y=random()*H;q.fillStyle=i%3?`rgba(20,14,8,${(random()*.1).toFixed(3)})`:`rgba(235,225,205,${(random()*.06).toFixed(3)})`;q.fillRect(x,y,1+random()*3,8+random()*40)}
  extra?.(q,(x,y)=>place('hull',x,y),m,(rows.hull[1]*H)/(high-low))
  // Tar and weed at the waterline
  const g=q.createLinearGradient(0,place('hull',0,.75)[1],0,place('hull',0,0)[1]);g.addColorStop(0,'rgba(8,7,6,0)');g.addColorStop(1,'rgba(8,7,6,.62)');q.fillStyle=g;q.fillRect(0,place('hull',0,.75)[1],W,rows.hull[1]*H-place('hull',0,.75)[1])
  return {canvas,tex:(part,x,y)=>{const p=place(part,x,y);return [p[0]/W,1-p[1]/H]}}
}
/** Sails: plain on the right, on the left with the ragged cross of the Armada. */
function clothOf(look){
  const canvas=sailPaint();if(look!=='armada')return canvas
  const c=canvas.getContext('2d');c.drawImage(canvas,1024,0,1024,1024,0,0,1024,1024);c.strokeStyle='#a02a1c';c.lineWidth=62;c.beginPath()
  for(const s of [1,-1]){c.moveTo(232,512-s*300);c.lineTo(792,512+s*300)}c.stroke();c.lineWidth=26;c.beginPath()
  for(const s of [1,-1])for(let i=0;i<7;i++){const k=.06+i*.147,x=232+560*k,y=512-s*300+s*600*k;if(Math.abs(k-.5)<.08)continue;c.moveTo(x-34,y-s*58+i%2*20);c.lineTo(x+34,y+s*58-i%2*20)}c.stroke()
  return canvas
}

/** Everything the builders share for one ship. */
function yard(c,{look,low,high,extra,tone}){
  const kit=modelKit(),parts=shipParts(kit),{using,face,sheet,spar,bar,ball,box,tube,line}=kit,{paint,cord,pull,slack,figure}=parts,[hull,first,second]=coats[look]||coats.merchant,skin=woodwork({L:c.L,low,high,look,extra}),colours={hull,first,second,chequer:first}
  const canvas=tone||(look==='cleopatra'?[.12,.018,.055]:look==='ottoman'?tint('#efe0b8'):canvasWhite)
  let seed=101;const random=()=>(seed=seed*16807%2147483647)/2147483647
  /** A planked wall. out is a direction or a function that says where its outside lies; base is the foot of the wall. */
  function panel(nu,nv,at,out,{part='hull',base=0,inner='#8a6238',tx,ty}={}){
    const P=range(nv+1,j=>range(nu+1,i=>at(i/nu,j/nv))),sub=(a,b)=>a.map((v,i)=>v-b[i])
    using({kind:SIDE,colour:typeof inner==='string'?tint(inner):inner},()=>{
      const id=P.map((row,j)=>row.map((p,i)=>{const s=sub(row[Math.min(nu,i+1)],row[Math.max(0,i-1)]),t=sub(P[Math.min(nv,j+1)][i],P[Math.max(0,j-1)][i]),o=typeof out==='function'?out(p):out;let n=unit([s[1]*t[2]-s[2]*t[1],s[2]*t[0]-s[0]*t[2],s[0]*t[1]-s[1]*t[0]]);if(n[0]*o[0]+n[1]*o[1]+n[2]*o[2]<0)n=n.map(v=>-v);return kit.vertex(p,n,skin.tex(part,tx?tx(p):Math.abs(n[0])>.8?p[2]:p[0],ty===undefined?p[1]-base:ty*j/nv))}))
      for(let j=0;j<nv;j++)for(let i=0;i<nu;i++)kit.index.push(id[j][i],id[j][i+1],id[j+1][i],id[j][i+1],id[j+1][i+1],id[j+1][i])
    })
  }
  /** A thick board in a colour of the fleet, standing along x at z, with its outside to `side`. */
  const board=(x0,x1,y0,y1,z,side,part,t=.09)=>{panel(Math.max(1,Math.round((x1-x0)/6)),1,(a,b)=>[mix(x0,x1,a),mix(y0,y1,b),z+side*t/2],[0,0,side],{part,base:y0});panel(1,1,(a,b)=>[mix(x0,x1,a),mix(y0,y1,b),z-side*t/2],[0,0,-side],{part,base:y0});paint(colours[part].map(v=>v*.8),()=>{face([[x0,y1,z-t/2],[x1,y1,z-t/2],[x1,y1,z+t/2],[x0,y1,z+t/2]],null,[0,1,0]);for(const [x,o] of [[x0,-1],[x1,1]])face([[x,y0,z-t/2],[x,y0,z+t/2],[x,y1,z+t/2],[x,y1,z-t/2]],null,[o,0,0])})}
  /** The same across the ship. */
  const across=(x,y0,y1,z0,z1,way,part,t=.09)=>{for(const s of [1,-1])panel(2,1,(a,b)=>[x+s*t/2,mix(y0,y1,b),mix(z0,z1,a)],[s,0,0],{part,base:y0});paint(colours[part].map(v=>v*.8),()=>{face([[x-t/2,y1,z0],[x+t/2,y1,z0],[x+t/2,y1,z1],[x-t/2,y1,z1]],null,[0,1,0])})}
  const deck=(h,y,from,to,{n=24,wide,open=0,inset=.05}={})=>using({kind:DECK,colour:planks},()=>{
    const edge=s=>wide?typeof wide==='function'?wide(s):wide:Math.max(.02,h.half(s,y(s))-inset)
    for(const side of open?[1,-1]:[0])for(let i=0;i<n;i++){const [p,q]=[mix(from,to,i/n),mix(from,to,(i+1)/n)].map(s=>[h.x(s,y(s)),y(s),side?side*open:-edge(s),side?side*Math.max(open,edge(s)):edge(s)]);face([[p[0],p[1],p[2]],[q[0],q[1],q[2]],[q[0],q[1],q[3]],[p[0],p[1],p[3]]],null,[0,1,0])}
  })
  const sides=(h,keel,top,nu=64,nv=12)=>{for(const side of [1,-1])panel(nu,nv,(a,v)=>{const s=-.5+a,y=mix(keel(s),top(s),v);return h.point(s,y,side)},p=>[0,.05,side],{part:'hull'})}
  /** A timber along the side at the height y(s). */
  const wale=(h,y,r,colour,from=-.498,to=.497,out=.02,n=48)=>{for(const side of [1,-1])paint(colour,()=>bar(range(n+1,i=>{const s=mix(from,to,i/n),p=h.point(s,y(s),side);return [p[0],p[1],p[2]+side*out]}),r,6))}
  /** Oars of one level on both sides. */
  function bank({n,from,to,L=c.L,y,z,long,inside=.3,thick=.05,blade=[1,.2],reach=.25,sleeve,cap=99}){
    const hands=[]
    for(const side of [1,-1])for(let i=0;i<n;i++){
      const x=mix(from,to,n>1?i/(n-1):0)*L,ty=typeof y==='function'?y(x/L):y,tz=typeof z==='function'?z(x/L):z,out=long*(1-inside),drop=ty+reach,run=Math.sqrt(Math.max(1,out*out-drop*drop)),neck=blade[0]/out,at=k=>[x,mix(ty,-reach,k),side*(tz+run*k)],back=Math.min(long*inside,tz*.86,Math.max(.35,(cap-ty)*run/drop)),butt=[x,ty+drop/run*back,side*(tz-back)],first=kit.index.length
      using({kind:OAR,colour:pine},()=>{spar(butt,between(butt,at(0),.3),thick*.55,thick,6);spar(between(butt,at(0),.3),at(0),thick,thick*1.05,6);spar(at(0),at(1-neck),thick,thick*.62,6);spar(at(1-neck),at(1),thick*.62,thick*.35,5)
        const bw=blade[1]/2;for(const e of [.012,-.012])face([[-.35,1-neck*1.1],[.35,1-neck*1.1],[1,1-neck*.72],[1.15,1],[-1.15,1],[-1,1-neck*.72]].map(([q,k])=>{const p=at(k);return [p[0]+q*bw,p[1]+e,p[2]]}),null,[0,Math.sign(e),0])})
      parts.recoils.push([first,kit.index.length,[x,ty,side*tz]]);hands.push([x,butt,side])
      if(sleeve)paint(tar,()=>{spar([x,ty,side*(tz-.03)],[x,ty-.03,side*(tz+.1)],.17,.15,10);spar([x,ty-.03,side*(tz+.1)],[x,ty-.08,side*(tz+.3)],.13,thick*1.3,8)})
      else paint(oak,()=>spar([x-.13,ty-.18,side*tz],[x-.13,ty+.22,side*tz],.03,.026,5))
    }
    return hands
  }
  /** A rower on his bench, with his hands at the oar: hands is a place inboard of him. */
  function rower(x,y,z,k,way=1){
    const skin=tint(skins[k%3]),shirt=k%4===1?skin:k%4===2?tint('#c9bd9a'):k%4===3?tint('#7a4a34'):tint('#8f8468')
    paint(shirt,()=>bar([[x-.05,y,z],[x-way*.08,y+.3,z],[x-way*.02,y+.58,z]],q=>.16+.05*q,6));paint(skin,()=>{ball(x+way*.04,y+.8,z,.1,.13,.1,6);for(const s of [1,-1]){spar([x,y+.53,z+s*.2],[x+way*.42,y+.42,z+s*.12],.05,.04,4);spar([x,y+.03,z+s*.1],[x+way*.42,y+.02,z+s*.13],.08,.065,4);spar([x+way*.42,y+.02,z+s*.13],[x+way*.5,y-.36,z+s*.13],.06,.045,4)}})
    if(k%5===0)paint('#8a2f22',()=>ball(x+way*.03,y+.88,z,.11,.09,.11,6))
  }
  function roundShield([x,y,z],side,r,a,b,k=0){
    paint(a,()=>sheet(12,2,(i,v)=>{const w=i*2*Math.PI;return [x+Math.cos(w)*r*v,y+Math.sin(w)*r*v,z+side*r*.26*(1-v*v)]}));paint(b,()=>{bar(range(15,i=>{const w=i/7*Math.PI;return [x+Math.cos(w)*r*.97,y+Math.sin(w)*r*.97,z+side*.02]}),r*.07,4);if(k%3===0)bar(range(11,i=>{const w=i/5*Math.PI;return [x+Math.cos(w)*r*.55,y+Math.sin(w)*r*.55,z+side*r*.2]}),r*.06,4);else if(k%3===1)for(let i=0;i<4;i++){const w=i/4*Math.PI,d=[Math.cos(w)*r*.62,Math.sin(w)*r*.62];bar([[x-d[0],y-d[1],z+side*r*.17],[x,y,z+side*r*.28],[x+d[0],y+d[1],z+side*r*.17]],r*.055,4)}});paint(bronze,()=>ball(x,y,z+side*r*.24,r*.17,r*.17,r*.12,6),METAL)
  }
  function longShield([x,y,z],side,a,b,w=.72,h=1.1){
    const at=(q,v,o=0)=>{const k=q*2-1;return [x+k*w/2*(1-.12*(2*v-1)**2),y+(v-.5)*h,z+side*(.14*(1-k*k)+o)]}
    paint(a,()=>sheet(6,2,(q,v)=>at(q,v)));paint(b,()=>{bar([...range(7,i=>at(i/6,0,.01)),...range(7,i=>at(1-i/6,1,.01)),at(0,0,.01)],.024,4);bar(range(5,i=>at(.5,.08+.84*i/4,.015)),.03,4);for(const v of [.25,.75])bar(range(5,i=>at(.14+.72*i/4,v,.01)),.018,4)});paint(bronze,()=>ball(...at(.5,.5,.02),.1,.12,.07,6),METAL)
  }
  /** A fighting man with what he carries. */
  function fighter(x,y,z,k,{colours=linen,helm='helmet',shield,arms='spear',skirt=true,legs='#b98a64'}={}){
    const dir=1,side=z<0?-1:1,own=arms==='mixed'?['spear','gun','bow'][k%2]:arms
    figure(x,y,z,{coat:colours[k%colours.length],legs,hat:helm,skirt,dir,hold:own!=='spear'})
    if(shield==='round')roundShield([x+.06,y+1.05,z+side*.36],side,.42,k%2?first:second,k%2?second:white,k);if(shield==='long')longShield([x+.06,y+.85,z+side*.36],side,k%3?first:second,gold)
    if(own==='spear'){paint(oak,()=>spar([x+.36,y+.05,z-side*.24],[x+.42,y+2.5,z-side*.26],.02,.016,4));paint(iron,()=>spar([x+.42,y+2.5,z-side*.26],[x+.43,y+2.78,z-side*.26],.04,.004,4),METAL)}
    else if(own==='gun'){paint(oak,()=>spar([x+.02,y+1.18,z],[x+.5,y+1.2,z],.045,.035,5));paint(iron,()=>spar([x+.3,y+1.24,z],[x+1.25,y+1.3,z],.026,.02,5),METAL)}
    else if(own==='bow'){paint(oak,()=>bar(range(7,i=>{const q=i/3-1;return [x+.62-.2*q*q,y+1.15+q*.72,z]}),.022,4));line([x+.42,y+.43,z],[x+.42,y+1.87,z],hemp);paint(oak,()=>{spar([x-.2,y+.8,z+.12],[x-.26,y+1.4,z+.2],.07,.08,6)})}
  }
  /** Men spread over a deck, so that nobody stands in a mast or in another. */
  function crowd({n,from,to,y,wide,clear=[],...more}){
    const taken=[];let made=0
    for(let i=0;i<n*8&&made<n;i++){const s=mix(from,to,random()),w=typeof wide==='function'?wide(s):wide,z=(random()*2-1)*w,x=s*c.L;if(clear.some(([a,b])=>s>a&&s<b)||taken.some(p=>Math.abs(p[0]-x)<.75&&Math.abs(p[1]-z)<.62))continue;taken.push([x,z]);fighter(x,y(s),z,made++,more)}
  }
  /** Steering oars on both sides of the stern. */
  const steering=(x,y,z,long)=>{for(const side of [1,-1]){const a=[x+1,y+1.35,side*(z-.25)],b=[x-1.3,-long*.24,side*(z+.42)],at=k=>between(a,b,k);paint(oak,()=>{spar(a,at(.55),.075,.085,8);spar(at(.55),b,.085,.05,8);const d=unit(b.map((v,i)=>v-a[i])),n=[-d[1],d[0],0];for(const o of [.03,-.03])face([[.5,.05],[.62,.42],[.95,.46],[1.02,.2],[1.02,-.12],[.95,-.3],[.62,-.24],[.5,-.05]].map(([k,w])=>at(k).map((v,i)=>v+n[i]*w+(i===2?o:0))),null,[0,0,o]);box(x-.05,y-.1,side*(z-.05),.35,.5,.5);spar(a,[a[0]+.1,a[1]+.05,a[2]-side*.85],.04,.035,6)});paint(hemp,()=>{for(const k of [.27,.3,.33])spar(at(k),at(k+.012),.12,undefined,8)})}}
  /** A square sail on its yard, with braces and sheets. */
  function square(x,y,half,{low,foot=half*.97,r=.13,mark,belly=.16,to,sheets,booms=false,colour='#5b3a22',lift,horses=false}){
    const s=parts.yard([x,y,0],half,r,{horses,colour,booms}),sail=parts.squareSail(s,{low,a:half*.93,b:foot,belly,map:mark?MARKED:SAIL,colour:canvas})
    if(lift)for(const e of [1,-1]){pull(s.tip(e,.97),lift);pull(s.tip(e,.5),lift)}
    if(to)for(const e of [1,-1])slack(s.tip(e,.98),[to[0],to[1],e*to[2]],.03)
    if(sheets)for(const p of sail.feet)for(const q of sheets)pull(p,[q[0],q[1],Math.sign(p[2])*q[2]])
    return {...s,sail}
  }
  /** A three-cornered sail on a long yard of two spars. */
  function lateen({x,at:high,long,angle=.72,clew,share=.42,side=.4,r=.16,tackle}){
    const co=Math.cos(angle),si=Math.sin(angle),Y=k=>[x-(k-share)*long*co,high+(k-share)*long*si+.012*long*Math.sin(k*3.1),side],end=[clew[0],clew[1],side*1.6]
    paint(pine,()=>{bar(range(9,i=>Y(.62*i/8)),k=>r*(.62+.5*k),8);bar(range(9,i=>{const p=Y(.38+.62*i/8);return [p[0],p[1]+r*1.1,p[2]]}),k=>r*(1.05-.72*k),8)},WOOD);paint(hemp,()=>{for(const k of [.4,.45,.5,.55,.6]){const a=Y(k-.004),b=Y(k+.004);spar([a[0],a[1]+r*.5,a[2]],[b[0],b[1]+r*.5,b[2]],r*1.7,undefined,8)}})
    const cloth=(q,v)=>{const a=Y(.03+.94*q),p=[mix(a[0],end[0],v),mix(a[1]-r,end[1],v)-.55*Math.sin(Math.PI*q)*v,a[2]],w=long*.07*Math.sin(Math.PI*Math.min(1,q*.92+.03))*Math.sin(Math.PI*(.07+.8*v));return [p[0]+w*.3,p[1],mix(p[2],end[2],v)+w*Math.sign(side)]}
    using({kind:CLOTH,colour:canvas},()=>sheet(18,14,cloth,(q,v)=>SAIL(q,v)));paint(hemp,()=>{bar(range(19,i=>cloth(i/18,1)),.035,4);bar(range(13,i=>cloth(1,i/12)),.03,4);bar(range(13,i=>cloth(0,i/12)),.03,4)})
    for(let i=0;i<=20;i++)line(cloth(i/20,.004),Y(.03+.94*i/20).map((v,j)=>j===1?v+r*1.4:v),hemp);for(const q of [.25,.5,.75])for(let j=0;j<7;j++)pull(cloth(q,j/8).map((v,i)=>i===2?v+Math.sign(side)*.03:v),cloth(q,(j+1)/8).map((v,i)=>i===2?v+Math.sign(side)*.03:v))
    paint(oak,()=>{for(let i=0;i<9;i++){const w=i/8*Math.PI-Math.PI/2;ball(x+Math.sin(w)*.42,high-.12+.04*(i%2),side-Math.sign(side)*(.15+Math.cos(w)*.5),.07,.09,.07,5)}});cord([x,high+.05,side],[x,high+1.2,0],.04)
    if(tackle){pull(end,tackle);const p=Y(.93);for(const s of [1,-1])slack(p,[tackle[0],tackle[1],s*Math.max(.8,Math.abs(tackle[2]))],.04);for(const s of [1,-1])pull(Y(.03),[x+long*.2,high-long*.42>0?tackle[1]-.4:1,s*1.2])}
    return Y
  }
  /** A pennant, long and forked. */
  const streamer=([x,y,z],l,colour,w=.5)=>paint(colour,()=>sheet(16,1,(q,v)=>[x-l*q,y+(v-.5)*w*(1-.75*q)+Math.sin(q*7)*.08*l*.3-q*l*.1,z+Math.sin(q*9)*.05*l]),CLOTH)
  const shroud=(foot,head,r=.03)=>{const b=between(foot,head,1.3/far(foot,head));parts.block(foot,.13);parts.block(b,.13);line(foot,b,hemp);line([foot[0]+.08,foot[1],foot[2]],[b[0]+.08,b[1],b[2]],hemp);cord(b,head,r)}
  /** What the stage needs. */
  function finish(scale,{beam=c.B,wide=beam*1.95,ensign,jack,staff,oars}={}){
    if(staff)paint(pine,()=>{spar(staff,ensign.map((v,i)=>i===1?v+c.L*.045:v),.07,.04,6);ball(ensign[0],ensign[1]+c.L*.048,ensign[2],.1,.12,.1,6)})
    const made=kit.made();for(const g of [made.mesh,made.lines])g?.scale(scale,scale,scale)
    const S=p=>p.map(v=>v*scale);for(const g of parts.guns){g.at=S(g.at);g.home=S(g.home);g.cal*=scale}for(const r of parts.recoils)r[2]=S(r[2]);parts.recoil(made.mesh)
    return {...made,guns:parts.guns,side:skin.canvas,cloth:clothOf(look),length:c.L*scale,beam:beam*scale,wide:wide*scale,oars:!!oars,flags:{ensign:ensign&&S(ensign),jack:jack&&S(jack),size:Math.max(1.6,c.L*scale*.055)}}
  }
  return namedAll({oar:'bank',crew:'rower fighter crowd',shield:'roundShield longShield',rudder:'steering',sail:'square lateen',flag:'streamer',rigging:'shroud'},{kit,parts,...kit,...parts,yard2:parts.yard,hull,first,second,colours,skin,canvas,random,panel,board,across,deck,sides,wale,bank,rower,roundShield,longShield,fighter,crowd,steering,square,lateen,streamer,shroud,finish})
}

/* ---- warships of antiquity ---- */
function ancient(c,look,scale){
  const {L,B,deckAt,wide,box:boxed,out}=c,D=c.D||1.1,R=c.ram||1
  const keel=s=>-D+(s<-.28?((-.28-s)/.22)**2.1*(D+c.high*.95):0)+(s>.38?((s-.38)/.12)**2*.35:0),top=s=>c.high+(s<-.27?((-.27-s)/.23)**1.7*(c.rise||2.3):0)+(s>.36?((s-.36)/.14)**2*.8:0)
  const h=lines({L,B,keel,top,bow:[.12,2.2,.75],stern:[-.12,2,.12],full:.62}),w=yard(c,{look,low:-D-.2,high:c.high+(c.rise||2.3)+.4}),{paint,bar,ball,spar,box,sheet,face,tube,line,cord,pull,first,second,hull}=w,[from,to]=c.span,nose=.5*L
  w.sides(h,keel,top,72,10);w.wale(h,s=>mix(keel(s),top(s),.72)+.12,.085,first);w.wale(h,s=>mix(keel(s),top(s),.5),.07,hull.map(v=>v*.7));w.wale(h,s=>top(s),.075,first)
  paint(hull.map(v=>v*.7),()=>bar(range(33,i=>{const s=mix(-.5,.49,i/32);return [h.x(s,keel(s)),keel(s)-.03,0]}),.13,6))
  const y=s=>deckAt+Math.max(0,top(s)-c.high)*.8,edge=s=>Math.max(.3,wide*Math.min(1,h.half(s,top(s))/(B/2)*1.25))
  w.deck(h,y,-.4,.42,{n:40,wide:edge,open:c.open||0});w.deck(h,()=>Math.min(.4,c.high-.5),-.36,.4,{n:12});for(const e of [-.4,.42]){const p=[h.x(e,y(e)),y(e),0];paint(oak,()=>box(p[0],p[1]-.12,0,.16,.14,edge(e)*2))}
  for(const side of [1,-1])paint(fresh,()=>bar(range(25,i=>{const s=mix(-.4,.42,i/24);return [h.x(s,y(s)),y(s)-.04,side*edge(s)]}),.06,5))
  if(c.open){paint(oak,()=>{for(let i=0;i<=26;i++)box(mix(from,to,i/26)*L,deckAt-.16,0,.12,.13,wide*1.98)});w.using({kind:DECK,colour:planks},()=>{for(const s of [-.4,.36])box((s+.03)*L,deckAt-.08,0,L*.075,.1,c.open*2.2);box(0,.95,0,(to-from)*L*.94,.07,.62)})}
  if(boxed){
    start('deck')
    // The oarbox stands out from the hull and carries the deck; the air for the rowers comes in under it.
    const low=c.boxLow,x0=from*L,x1=to*L
    for(const side of [1,-1]){
      w.panel(20,3,(a,v)=>[mix(x0,x1,a),mix(low,deckAt-.42,v),side*out],[0,0,side]);w.panel(20,1,(a,v)=>[mix(x0+.6*(1-v),x1-.6*(1-v),a),low-.35*(1-v),side*mix(B*.42,out,v)],[0,-1,side*.3]);for(const [x,e,l] of [[x1,1,1.6],[x0,-1,1.2]])w.panel(3,3,(a,v)=>[x+e*l*a,mix(low,deckAt,v),side*mix(out,B*.36,a)],[e,0,side*.5])
      w.using({kind:DECK,colour:planks},()=>face([[x0,deckAt,side*out],[x1,deckAt,side*out],[x1,deckAt,side*wide*.9],[x0,deckAt,side*wide*.9]],null,[0,1,0]))
      paint(dark,()=>face([[x0,deckAt-.42,side*(out-.12)],[x1,deckAt-.42,side*(out-.12)],[x1,deckAt,side*(out-.12)],[x0,deckAt,side*(out-.12)]],null,[0,0,side]))
      paint(first,()=>{for(const [v,r] of [[low,.09],[deckAt-.42,.07],[deckAt-.02,.1]])spar([x0,v,side*(out+.02)],[x1,v,side*(out+.02)],r,r,6);for(let i=0;i<=46;i++){const x=mix(x0,x1,i/46);box(x,deckAt-.42,side*out,.09,.42,.09)}});paint(second,()=>spar([x0,mix(low,deckAt,.86)-.35,side*(out+.03)],[x1,mix(low,deckAt,.86)-.35,side*(out+.03)],.03,.03,4))
      // The great beam before the oarbox that takes the blow of a ram, and the anchor on it
      paint(oak,()=>{box(x1+.9,deckAt-.75,side*(out-.5),.55,.5,1.5);spar([x1+1,deckAt-.6,side*(out+.2)],[x1+3.2,c.high-.9,side*(h.half(.42,1.6)+.05)],.13,.11,6)});w.anchor([x1+1.05,deckAt-.9,side*(out+.18)],[x1+1.6,deckAt-3.1+.9,side*(out-.02)],{side})
    }
    const k=Math.round((x1-x0)/.98);for(const side of [1,-1]){for(let i=0;i<k;i++){const x=mix(x0,x1,(i+.5)/k);c.shields==='round'?w.roundShield([x,deckAt+.55,side*(out+.04)],side,.47,i%2?first:second,i%2?second:first,i):w.longShield([x,deckAt+.55,side*(out+.03)],side,i%2?first:second,i%2?second:first,.8,1)}w.railing([x0,deckAt,side*(out-.12)],[x1,deckAt,side*(out-.12)],{h:.98,n:Math.round(k/2),colour:oak,mid:true})}
  }else{
    start('oar')
    // The outrigger on its brackets, with the rail for the oars of the highest level
    for(const side of [1,-1]){
      const x0=from*L,x1=to*L,r=c.rail
      paint(oak,()=>{for(const [v,q] of [[r-.1,.085],[r+.13,.05]])spar([x0,v,side*out],[x1,v,side*out],q,q,6);box(x1+.35,r-.35,side*(out-.35),.65,.6,1.15);box(x0-.2,r-.25,side*(out-.4),.4,.45,1.1);spar([x1+.5,r-.2,side*(out-.1)],[x1+2.6,r-.5,side*(h.half(.41,r)+.04)],.1,.09,6)
        const k=30;for(let i=0;i<=k;i++){const x=mix(x0,x1,i/k),b=h.half(x/L,c.high);bar([[x,r+.1,side*out],[x,mix(r,deckAt,.6),side*mix(out,wide,.35)],[x,deckAt-.05,side*wide]],.045,5);bar([[x,r-.12,side*out],[x,r-.45,side*mix(out,b,.5)],[x,c.high-.75,side*(b+.03)]],.05,5);spar([x,r-.05,side*out],[x,r-.05,side*b],.04,.04,4)}})
      w.anchor([x1+.5,r-.15,side*(out+.12)],[x1+1.3,r-1.8,side*(out-.35)],{side})
      paint(first,()=>spar([x0,r-.1,side*(out+.075)],[x1,r-.1,side*(out+.075)],.03,.03,4))
      if(c.shields){const k=26;for(let i=0;i<k;i++){const at=[mix(x0,x1,(i+.5)/k),deckAt+.5,side*(wide+.12)];c.shields==='long'?w.longShield(at,side,i%2?first:second,i%2?second:first,.8,1):w.roundShield(at,side,.48,i%2?first:second,i%2?second:first,i)}w.railing([x0,deckAt,side*wide],[x1,deckAt,side*wide],{h:.92,n:18,colour:oak})}
    }
    const q=c.levels.at(-1);for(const side of [1,-1]){for(let i=0;i<q.n;i++){const x=mix(q.from,q.to,i/(q.n-1))*L-.45;w.rower(x,c.rail+.02,side*(out-.72),i*3+(side>0?1:0));paint(fresh,()=>box(x-.02,c.rail-.05,side*(out-.72),.3,.06,.5))}
      if(c.open){const m=c.levels[1];for(let i=0;i<m.n;i++){const x=mix(m.from,m.to,i/(m.n-1))*L-.42;w.rower(x,1.05,side*1.15,i*5+2)}}}
  }
  for(const q of c.levels)w.bank({thick:.045,blade:[.85,.2],...q,cap:deckAt-.25,sleeve:boxed||q!==c.levels.at(-1)})
  start('ram')
  // Ram of cast bronze with three fins, its sheathing along keel and wales, and a small ram above
  paint(bronze,()=>{
    sheet(14,5,(q,v)=>{const a=q*Math.PI*2,k=1-.55*v;return [nose-2.4+4.1*v*R,-.12+Math.sin(a)*.5*k*R,Math.cos(a)*.42*k*R]});for(const k of [-.3,0,.3])for(const s of [1,-1])face([[nose-.6*R,-.12+k*R,0],[nose+.7*R,-.12+k*R,s*.46*R],[nose+2.45*R,-.12+k*R,s*.4*R],[nose+2.55*R,-.12+k*R,0]],null,[0,1,0])
    for(const k of [-.3,0,.3]){spar([nose+2.47*R,-.12+k*R,-.42*R],[nose+2.47*R,-.12+k*R,.42*R],.06*R,.06*R,6);for(const s of [1,-1])spar([nose+.7*R,-.12+k*R,s*.46*R],[nose+2.45*R,-.12+k*R,s*.4*R],.045*R,.045*R,5)}box(nose+2.2*R,-.52*R,0,.55*R,.82*R,.1)
    for(const s of [1,-1])for(const v of [.12,-.35])bar([[nose-.9,v,s*.36*R],[nose-2.6,v+.05,s*(h.half(.43,.1)+.06)],[nose-4.6,v+.1,s*(h.half(.37,.1)+.06)]],.07,6)
    bar([[nose-.4,c.high*.8,0],[nose+.45,c.high*.84,0],[nose+1.05,c.high*.86,0]],k=>.19-.05*k,8);ball(nose+1.1,c.high*.87,0,.2,.2,.17,8);for(const s of [1,-1])bar([[nose+1,c.high*.95,s*.12],[nose+.85,c.high*1.02,s*.26],[nose+1.05,c.high*1.08,s*.32]],.035,5)
  },METAL)
  start('ram')
  if(c.boar)paint(bronze,()=>{ // the snout, ears and tusks of a boar
    bar([[nose-1.2,.25,0],[nose+.5,.35,0],[nose+1.5,.2,0]],k=>.62-.3*k,12);spar([nose+1.45,.2,0],[nose+1.62,.19,0],.33,.33,12);for(const s of [1,-1]){bar([[nose-.35,.75,s*.3],[nose-.6,1.15,s*.42]],k=>.14*(1-.8*k),6);bar([[nose+1.1,.05,s*.25],[nose+1.25,.12,s*.45],[nose+1.2,.42,s*.5]],k=>.06*(1-.7*k),5);ball(nose+.35,.68,s*.33,.08,.08,.06,6)}
  },METAL)
  if(c.crocodile)paint(gold,()=>{for(const side of [1,-1]){ // the crocodile on the bow
    const at=(q,v)=>{const s=.4+q*.075,p=h.point(s,c.high*.55+v,side);return [p[0],p[1],p[2]+side*.1]};bar(range(15,i=>at(i/14,.12*Math.sin(i/14*5))),k=>.04+.15*Math.sin(Math.min(1,k*1.25)*Math.PI)**.8,7);bar([at(.97,.1),at(1.18,.16)],.06,5);bar([at(.97,.02),at(1.18,-.03)],.05,5);for(const q of [.35,.72])for(const d of [-.04,.05])bar([at(q,0),at(q+d,-.24),at(q+d+.03,-.27)],.04,4)
    for(let i=0;i<9;i++){const p=at(.12+i*.085,.2+.1*Math.sin((.12+i*.085)*5));ball(...p,.06,.08,.05,4)}}})
  start('house')
  if(c.cabin){ // a curved cabin before the helmsman, with an arched roof
    const x0=-.36*L,x1=-.27*L,f=deckAt,b=wide*.72;for(const side of [1,-1])paint(first,()=>sheet(1,1,(a,v)=>[mix(x0,x1,a),f+v*1.1,side*b]));paint(second,()=>sheet(8,10,(a,v)=>{const g=v*Math.PI;return [mix(x0-.15,x1+.15,a),f+1.1+Math.sin(g)*.85,Math.cos(g)*(b+.08)]}));paint(gold,()=>{for(const x of [x0-.15,mix(x0,x1,.5),x1+.15])bar(range(11,i=>{const g=i/10*Math.PI;return [x,f+1.1+Math.sin(g)*.87,Math.cos(g)*(b+.1)]}),.05,5)})}
  start('figurehead')
  // Stem that curls inward, the eyes, and a carved band behind them
  paint(hull,()=>bar([[nose-.75,-.4,0],[nose-.5,c.high*.3,0],[nose-.3,c.high*.75,0],[nose+.1,c.high+.6,0],[nose+.12,c.high+1.35,0],[nose-.2,c.high+1.95,0]],k=>.27-.12*k,8),WOOD)
  paint(gold,()=>{bar(range(17,i=>{const a=i/16*5.6,r=.42*(1-i/19);return [nose-.52-Math.cos(a)*-.32*(1-i/19),c.high+1.95+Math.sin(a)*r,0]}),k=>.13-.07*k,6);for(const side of [1,-1])bar(range(9,i=>{const s=mix(.36,.485,i/8),v=top(s)-.18,p=h.point(s,v,side);return [p[0],p[1],p[2]+side*.05]}),.04,5)})
  for(const side of [1,-1]){const s=.435,ey=c.high*.7,p=h.point(s,ey,side),q=h.point(s+.01,ey,side),yaw=Math.atan2(q[2]-p[2],q[0]-p[0]),at=(a,b,o)=>[p[0]+Math.cos(yaw)*a,ey+b,p[2]+Math.sin(yaw)*a+side*o]
    for(const [a,b,o,col] of [[.6,.3,.04,white],[.24,.24,.07,[.05,.12,.25]],[.11,.11,.09,[.01,.01,.012]]])paint(col,()=>sheet(14,2,(q,v)=>{const g=q*2*Math.PI;return at(Math.cos(g)*a*v,Math.sin(g)*b*v*(a>.5?1-.25*Math.abs(Math.cos(g)):1),o+.03*(1-v))}));paint(first,()=>bar(range(13,i=>{const k=i/6-1;return at(k*.68,.36*(1-k*k)+.03,.05)}),.04,5))}
  start('stern')
  // The feathers of the stern, held by a round shield, with a pennon on its staff
  const t=top(-.5),x=h.x(-.5,t),fan=c.fan||1
  for(let i=0;i<6;i++){const r=(1.2+i*.27)*fan;paint(i%2?first:second,()=>bar(range(13,k=>{const a=mix(3.6,1.25-i*.07,k/12);return [x+1.15*fan+Math.cos(a)*r,t+.6+Math.sin(a)*r*1.15,(i-2.5)*.035]}),k=>.11*(1-.35*k)+.04*Math.sin(k*Math.PI),6));paint(gold,()=>ball(x+1.15*fan+Math.cos(1.25-i*.07)*r,t+.6+Math.sin(1.25-i*.07)*r*1.15,(i-2.5)*.035,.1,.1,.08,6))}
  for(const side of [1,-1]){w.roundShield([x+.62*fan,t+1.35*fan,side*.2],side,.36,first,gold,1);paint(oak,()=>{const a=[x+1.2,t-.2,side*.5];spar(a,[x-.5,t+2.2,side*.62],.045,.04,5);spar([a[0]+.55,a[1],a[2]],[x+.05,t+2.3,side*.62],.045,.04,5);for(let i=1;i<9;i++)spar(between(a,[x-.5,t+2.2,side*.62],i/9),between([a[0]+.55,a[1],a[2]],[x+.05,t+2.3,side*.62],i/9),.028,.028,4)})}
  paint(oak,()=>spar([x+1.9,t-.6,0],[x+1.5,t+3.4,0],.05,.03,6));w.streamer([x+1.5,t+3.25,0],2.4,first,.42)
  start('deck')
  // Chair of the commander, helmsman, piper and lookout
  const g=y(-.4);paint(oak,()=>{box(-.385*L,g,0,.7,.45,.72);box(-.385*L-.32,g+.45,0,.09,.8,.72);for(const s of [1,-1])box(-.385*L+.02,g+.45,s*.33,.62,.3,.07)});w.figure(-.385*L,g+.45,0,{sit:true,coat:'#e8e0cc',belt:first,hat:null});w.figure(-.415*L+.25,y(-.42),.62,{coat:'#8f8468',legs:'#b98a64',hat:'cap',hold:true,skirt:true});w.figure(-.33*L,y(-.33),c.open?.95:.4,{coat:'#d9cfb4',legs:'#b98a64',hat:null,hold:true,skirt:true,dir:1});w.figure(.405*L,y(.4),.3,{coat:'#9a5a34',legs:'#b98a64',hat:null,arm:true,skirt:true})
  w.steering(-.41*L,c.high+.2,h.half(-.41,c.high)+.15,5)
  const clear=[[-.4,-.36],...(c.towers||[]).map(([s,a])=>[s-a/2/L-.012,s+a/2/L+.012]),...(c.engines||[]).map(s=>[s-1.8/L,s+1.6/L]),...c.corvus?[[.33,.42]]:[],...c.mast?[[(c.mastAt??.06)-.02,(c.mastAt??.06)+.02]]:[]]
  const men={shield:'round',arms:'spear',...c.men};if(c.open){let k=0;for(const side of [1,-1])for(let i=0;i<c.men.n/2;i++)w.fighter(mix(-.31,.35,(i+.3+.3*side)/(c.men.n/2))*L,deckAt+.02,side*mix(c.open+.35,wide-.35,(i*.37)%1),k++,{...men})}else w.crowd({from:-.34,to:.37,y:s=>y(s)+.02,wide:s=>edge(s)*.8,...men,clear})
  for(const [s,a,high] of c.towers||[]){
    start('house')
    // Fighting towers of wood, painted like masonry
    const X=s*L,b=Math.min(a,wide*1.7),f=deckAt
    for(const side of [1,-1]){w.board(X-a/2,X+a/2,f,f+high,side*b*.48,side,'second');w.across(X+side*a*.5,f,f+high,-b*.48,b*.48,side,'second')}w.using({kind:DECK,colour:planks},()=>face([[X-a/2,f+high-.1,-b/2],[X+a/2,f+high-.1,-b/2],[X+a/2,f+high-.1,b/2],[X-a/2,f+high-.1,b/2]],null,[0,1,0]))
    paint(first,()=>{for(const v of [.06,.5,.97])for(const side of [1,-1]){box(X,f+high*v,side*b*.5,a*1.05,.16,.12);box(X+side*a*.51,f+high*v,0,.12,.16,b*1.02)}for(let i=0;i<4;i++)for(const side of [1,-1]){const k=mix(-.42,.42,i/3);box(X+k*a,f+high,side*b*.48,a*.15,.78,.14);box(X+side*a*.49,f+high,k*b,.14,.78,b*.15)}});paint(oak,()=>{for(const i of [1,-1])for(const j of [1,-1])box(X+i*a*.5,f,j*b*.48,.2,high+.1,.2)})
    paint(dark,()=>{for(const side of [1,-1])for(const k of [-.26,.26]){box(X+k*a,f+high*.62,side*(b*.48+.05),.28,.7,.05);box(X+side*(a*.5+.05),f+high*.62,k*b,.05,.7,.28)}for(const side of [1,-1])box(X+side*(a*.5+.05),f,0,.05,1.7,.8)})
    for(let i=0;i<5;i++)w.fighter(X+(i%3-1)*a*.27,f+high-.08,(i<3?-.24:.24)*b,i,{arms:'bow',colours:[[.45,.1,.06],[.5,.46,.36]],legs:'#b98a64'})
  }
  for(const s of c.engines||[]){
    start('engineOfWar')
    // An arrow engine: two bundles of sinew in a frame, bow arms, slide and winch
    const X=s*L,f=deckAt;paint(oak,()=>{for(const a of range(3,i=>i*2.09+.5))spar([X+Math.cos(a)*.75,f,Math.sin(a)*.6],[X,f+1,0],.06,.06,5);spar([X-1.5,f+1.05,0],[X+1.4,f+1.35,0],.1,.1,4);box(X+.72,f+.95,0,.2,.14,1.05);box(X+.72,f+1.62,0,.2,.14,1.05);for(const z of [-.46,.46,-.16,.16])box(X+.72,f+1.02,z,.18,.66,.08);for(const side of [1,-1]){spar([X+.75,f+1.36,side*.3],[X+.15,f+1.36,side*1.3],.05,.035,5);line([X+.15,f+1.36,side*1.3],[X-.9,f+1.2,0],hemp)}spar([X-1.35,f+1.08,-.45],[X-1.35,f+1.08,.45],.06,.06,6);for(let i=0;i<3;i++){const a=i*Math.PI/3;for(const z of [-.45,.45])spar([X-1.35+Math.cos(a)*.32,f+1.08+Math.sin(a)*.32,z],[X-1.35-Math.cos(a)*.32,f+1.08-Math.sin(a)*.32,z],.025,.025,4)}})
    paint(hemp,()=>{for(const z of [-.31,.31])spar([X+.72,f+1,z],[X+.72,f+1.72,z],.1,.1,8)});paint(bronze,()=>{for(const z of [-.31,.31])for(const v of [.93,1.72])spar([X+.72,f+v,z],[X+.72,f+v+.06,z],.14,.14,10)},METAL);paint(iron,()=>spar([X-.6,f+1.28,0],[X+1.7,f+1.52,0],.025,.02,5));for(const z of [-.75,.7])w.figure(X-1.1,f,z,{coat:'#8a3a28',legs:'#b98a64',hat:'helmet',hold:true,skirt:true})
  }
  start('mast')
  if(c.mast){
    const X=(c.mastAt??.06)*L,M=c.mast;paint(oak,()=>{box(X,deckAt,0,1,.35,1);spar([X,deckAt-.4,0],[X,M,0],.24,.13,12)},WOOD);paint(hemp,()=>{for(let v=deckAt+1.5;v<M*.85;v+=1.7)spar([X,v,0],[X,v+.2,0],.25,.24,10)});paint(gold,()=>ball(X,M+.1,0,.16,.2,.16,8));w.streamer([X,M-.2,0],3,second,.4)
    const side=wide*.97;w.square(X+.4,M*.9,M*.52,{low:deckAt+2.6,foot:M*.5,r:.14,to:[-.36*L,deckAt+.9,side*.8],sheets:[[X-3.6,deckAt+.3,side],[X+4,deckAt+.3,side]],lift:[X,M-.1,0]})
    for(const e of [1,-1])for(const d of [-3.4,-2.2,-1,1.2])w.shroud([X+d,deckAt+.05,e*side],[X,M*.91,e*.1]);cord([X,M*.95,0],[.44*L,c.high+1.1,0],.04);cord([X,M*.95,0],[-.42*L,y(-.42)+.2,.3],.035)
  }
  if(c.corvus){
    start('corvus')
    // The boarding bridge of the Romans, hoisted against its pole (Polybius 1.22)
    const X=.36*L,f=deckAt,A=[X+.45,f+.35],Z=[X+2.6,f+10.4],d=unit([Z[0]-A[0],Z[1]-A[1]]),at=(k,o,z)=>[mix(A[0],Z[0],k)+d[1]*o,mix(A[1],Z[1],k)-d[0]*o,z]
    paint(oak,()=>{spar([X,f-.4,0],[X,f+7.3,0],.17,.14,12);box(X,f,0,1.4,.22,1.6);for(let i=0;i<34;i++){const k=(i+.5)/34;face([at(k-.0135,0,-.62),at(k+.0135,0,-.62),at(k+.0135,0,.62),at(k-.0135,0,.62)],null,[-1,0,0]);face([at(k-.0135,.07,-.62),at(k+.0135,.07,-.62),at(k+.0135,.07,.62),at(k-.0135,.07,.62)],null,[1,0,0])}for(const s of [1,-1]){spar(at(0,.1,s*.55),at(1,.1,s*.55),.07,.07,5);spar(at(.03,-.75,s*.62),at(.97,-.75,s*.62),.04,.04,5);for(let i=0;i<=12;i++)spar(at(.03+i*.078,0,s*.62),at(.03+i*.078,-.75,s*.62),.035,.035,4)}},WOOD)
    paint(iron,()=>{spar(at(.96,.05,0),at(.96,1.5,0),.13,.015,6);bar(range(13,i=>{const a=i/6*Math.PI;return at(1.01+.02*Math.cos(a),0,.25*Math.sin(a))}),.03,5)},METAL);w.block([X+.1,f+7.35,0],.24);cord([X+.1,f+7.3,0],at(.98,-.1,0),.035);cord([X-.1,f+7.3,0],[X-.6,f+.9,.2],.035);for(const s of [1,-1])cord([X,f+7,0],[X-4,f+.1,s*wide*.9],.03);for(const z of [-.4,.5])w.figure(X-.9,f+.02,z,{coat:'#8a3a28',legs:'#b98a64',hold:true,hat:'helmet',skirt:true})
  }
  return w.finish(scale,{wide:(out+Math.max(...c.levels.map(q=>q.long*.72)))*2,oars:true})
}

/* ---- a round ship of antiquity for horses and stores ---- */
function roundShip(c,look,scale){
  const {L,B}=c,keel=s=>-2+(Math.abs(s)>.3?((Math.abs(s)-.3)/.2)**2*2.3:0),top=s=>2.6+(2*s)**2*1.5,h=lines({L,B,keel,top,bow:[.02,2,.7],stern:[-.05,2.2,.05],full:.55}),w=yard(c,{look,low:-2.2,high:4.4}),{paint,bar,ball,spar,box,face,sheet,tube,line,cord,first,second,hull}=w,y=s=>top(s)-.8,M=c.mast,X=.05*L
  w.sides(h,keel,top,56,12);for(const [k,r,q] of [[.62,.1,.75],[.78,.1,.75],[1,.12,.6]])w.wale(h,s=>mix(keel(s),top(s),k),r,hull.map(v=>v*q));w.wale(h,s=>top(s)-.32,.05,first)
  w.deck(h,y,-.47,-.2,{n:10});w.deck(h,y,.2,.46,{n:10});w.deck(h,()=>.7,-.24,.24,{n:12});for(const side of [1,-1])w.using({kind:DECK,colour:planks},()=>{for(let i=0;i<10;i++){const p=[i,i+1].map(j=>{const s=mix(-.2,.2,j/10);return [s*L,y(s),h.half(s,y(s))-.05]});face([[p[0][0],p[0][1],side*p[0][2]],[p[1][0],p[1][1],side*p[1][2]],[p[1][0],p[1][1],side*(p[1][2]-.7)],[p[0][0],p[0][1],side*(p[0][2]-.7)]],null,[0,1,0])}})
  paint(oak,()=>{for(let i=0;i<7;i++){const s=mix(-.2,.2,i/6);box(s*L,y(s)-.2,0,.22,.2,h.half(s,y(s))*1.96)}for(let i=0;i<=5;i++){const s=-.36+i*.145,p=top(s)-.55;box(s*L,p,0,.24,.24,(h.half(s,p)+.28)*2)}}) // beams that show through the side
  for(const x of [-.2,.2])paint(fresh,()=>{const z=h.half(x,1)*.97;face([[x*L,.7,-z],[x*L,.7,z],[x*L,y(x),z],[x*L,y(x),-z]],null,[x<0?1:-1,0,0])})
  start('figurehead')
  // Stem, and the goose neck of the stern
  paint(hull,()=>{bar([[.47*L,.6,0],[.505*L,2.6,0],[.515*L,4.6,0],[.5*L,5.4,0]],k=>.22-.07*k,8);bar([[-.45*L,.6,0],[-.5*L,3,0],[-.505*L,4.8,0],[-.485*L,6,0]],k=>.24-.06*k,8)},WOOD);paint(gold,()=>{bar([[-.485*L,6,0],[-.468*L,6.8,0],[-.44*L,7.05,0],[-.42*L,6.7,0],[-.415*L,6.2,0]],k=>.17-.07*k,8);ball(-.413*L,6.1,0,.24,.18,.15,8);bar([[-.4*L-.25,6.05,0],[-.4*L+.2,5.9,0]],k=>.09-.06*k,5)})
  for(const side of [1,-1])for(const [a,b,o,col] of [[.42,.24,.03,white],[.16,.16,.06,[.01,.01,.012]]])paint(col,()=>{const p=h.point(.44,2.3,side),q=h.point(.45,2.3,side),g=Math.atan2(q[2]-p[2],q[0]-p[0]);sheet(12,1,(i,v)=>{const e=i*2*Math.PI;return [p[0]+Math.cos(g)*Math.cos(e)*a*v,2.3+Math.sin(e)*b*v,p[2]+Math.sin(g)*Math.cos(e)*a*v+side*o]})})
  start('house')
  // Deckhouse with a roof of tiles, a lattice rail behind it
  const a=-.4*L,b=-.27*L,f=y(-.33),z=B*.23;for(const side of [1,-1]){w.board(a,b,f,f+1.8,side*z,side,'second');paint(dark,()=>box(mix(a,b,.35),f+.9,side*(z+.06),.45,.5,.04));paint(gold,()=>{for(const o of [-.26,.26])box(mix(a,b,.35)+o,f+.86,side*(z+.08),.05,.58,.05)})}w.across(a,f,f+1.8,-z,z,-1,'second');w.across(b,f,f+1.8,-z,z,1,'second');paint(dark,()=>box(b+.06,f,0,.05,1.5,.75))
  paint('#9a4a2c',()=>{for(const side of [1,-1]){face([[a-.3,f+1.75,side*(z+.35)],[b+.3,f+1.75,side*(z+.35)],[b+.3,f+2.5,0],[a-.3,f+2.5,0]],null,[0,1,side]);for(let i=0;i<=12;i++){const x=mix(a-.25,b+.25,i/12);spar([x,f+1.8,side*(z+.35)],[x,f+2.54,0],.055,.055,5)}}spar([a-.3,f+2.55,0],[b+.3,f+2.55,0],.09,.09,6)})
  w.railing([-.46*L,y(-.45),-1.2],[-.46*L,y(-.45),1.2],{h:1,colour:oak});w.steering(-.42*L,3.3,h.half(-.4,2.6)+.1,5.4)
  start('cargo')
  // Horses in their stalls, tied by the head, with fodder
  const horse=(x,z,colour,way)=>{const g=.72,at=(p,q,r=0)=>[x+way*p,g+q,z+r];paint(colour,()=>{bar([at(-.75,1.18),at(-.4,1.24),at(.1,1.17),at(.55,1.24),at(.72,1.3)],k=>.3+.03*Math.cos(k*9),10);bar([at(.6,1.3),at(.95,1.72),at(1.08,1.98)],k=>.21-.08*k,8);bar([at(1.05,2),at(1.3,1.82),at(1.48,1.62)],k=>.13-.045*k,8);for(const s of [.15,-.15]){bar([at(.55,1.1,s),at(.58,.55,s),at(.55,.02,s)],k=>.1-.05*k,6);bar([at(-.62,1.15,s),at(-.78,.6,s),at(-.68,.02,s)],k=>.13-.08*k,6);ball(...at(1.02,2.14,s*.5),.03,.09,.03,5)}});paint([.02,.015,.012],()=>{bar([at(.5,1.55),at(.82,1.92),at(1,2.15)],.05,5);bar([at(-.95,1.25),at(-1.1,.95),at(-1.08,.5)],k=>.05+.03*k,5)});line(at(1.4,1.7),at(1.5,1.1),hemp)}
  for(let i=0;i<c.horses;i++){const x=(-.165+i*.052)*L,s=i%2?1:-1;horse(x,s*1.35,[[.2,.1,.05],[.32,.2,.1],[.1,.08,.07],[.45,.4,.33]][i%4],i%3?1:-1);paint(oak,()=>{for(const v of [.6,1.1])spar([x-1.2,.7+v,s*2.1],[x+1.2,.7+v,s*2.1],.05,.05,5)})}
  for(let i=0;i<9;i++)paint('#b0623a',()=>{const x=(.13+.02*(i%3))*L,q=(i/3|0)*.55-.55;bar(range(8,j=>[x,.72+j*.13,q]),k=>.05+.17*Math.sin(Math.min(1,k*1.25)*Math.PI)**.8,8);for(const s of [1,-1])bar([[x,1.62,q+s*.05],[x,1.58,q+s*.16],[x,1.35,q+s*.17]],.022,4)}) // jars of water
  for(let i=0;i<4;i++)paint('#b39a56',()=>ball((-.2+.012*i)*L,.95,(i-1.5)*.7,.45,.32,.36,8))
  paint(oak,()=>{box(X,.7,0,1.1,.5,1.1);spar([X,.7,0],[X,M,0],.27,.14,12)},WOOD);paint(gold,()=>ball(X,M+.1,0,.15,.18,.15,8));w.streamer([X,M-.2,0],2.6,[.4,.08,.05],.36)
  const side=B*.47;w.square(X+.45,M*.9,M*.5,{low:4.9,foot:M*.48,r:.15,to:[-.4*L,4.4,side*.6],sheets:[[X-5,y(-.15)+.6,side],[X+4.6,y(.2)+.8,side*.9]],lift:[X,M-.1,0]})
  start('mast')
  for(const e of [1,-1])for(const d of [-2.9,-1.9,-.9,1.4])w.shroud([X+d,top(X/L)-.1,e*side],[X,M*.91,e*.1]);cord([X,M*.95,0],[.5*L,5,0],.045);cord([X,M*.95,0],[-.44*L,y(-.44)+.2,.6],.04)
  for(const [s,q,o] of [[-.43,.8,{hold:true}],[-.24,-1.6,{arm:true}],[.27,.9,{}],[.33,-1,{hold:true}],[.4,.2,{arm:true}],[-.22,1.8,{}]])w.figure(s*L,y(s),q,{coat:['#d9cfb4','#8a4a30','#6d7a55'][Math.round(Math.abs(s*100))%3],legs:'#b98a64',hat:null,skirt:true,...o})
  for(const e of [1,-1])w.anchor([.42*L,3.7,e*(h.half(.42,3.4)+.15)],[.36*L,1.9,e*(h.half(.36,2)+.2)],{side:e});for(let i=0;i<3;i++)w.coil((.3+.03*i)*L,y(.32),-.5+i*.6)
  return w.finish(scale,{wide:B*1.9})
}

/* ---- galleys and galleasses of the sixteenth century ---- */
function galley(c,look,scale){
  const {L,B,high,frame}=c,keel=s=>-1.3+(s<-.36?((-.36-s)/.14)**2*(1.2+high):0)+(s>.36?((s-.36)/.14)**2*.8:0),top=s=>high+(s<-.3?((-.3-s)/.2)**2*1.1:0)+(s>.3?((s-.3)/.2)**2*.5:0)
  const h=lines({L,B,keel,top,bow:[.1,2.4,.85],stern:[-.16,2,.28],full:.5,flare:.06,rake:.35}),w=yard(c,{look,low:-1.5,high:high+1.3}),{paint,bar,ball,spar,box,face,sheet,tube,line,cord,pull,first,second,hull}=w,[from,to]=c.span,f=c.frameAt,x0=from*L,x1=to*L,big=!!c.round
  w.sides(h,keel,top,64,10);w.wale(h,s=>top(s)-.02,.09,first);w.wale(h,s=>top(s)-.34,.07,gold);w.wale(h,s=>mix(keel(s),top(s),.6),.07,hull.map(v=>v*.6))
  w.panel(6,4,(a,v)=>{const y=mix(keel(-.5),top(-.5),v),k=a*2-1;return [h.x(-.5,y),y,k*mix(.7,1,v)*h.half(-.5,top(-.5))]},[-1,0,0],{part:'first',base:0})
  w.deck(h,s=>Math.min(top(s)-.05,high+Math.max(0,top(s)-high)*.5),-.42,.46,{n:30})
  start('oar')
  // The frame that carries the oars, on brackets, and the gangway between the benches
  for(const side of [1,-1]){
    paint(oak,()=>{box((x0+x1)/2,f-.12,side*frame,x1-x0,.26,.26);for(let i=0;i<=c.oars;i++){const x=mix(x0,x1,i/c.oars);bar([[x,f-.14,side*(frame-.08)],[x,f-.42,side*mix(frame,B*.48,.5)],[x,high-.55,side*(B*.47)]],.06,5)}},WOOD);paint(gold,()=>spar([x0,f-.02,side*(frame+.14)],[x1,f-.02,side*(frame+.14)],.035,.035,5))
    w.using({kind:DECK,colour:planks},()=>face([[x0,f,side*frame],[x1,f,side*frame],[x1,high+.02,side*B*.47],[x0,high+.02,side*B*.47]],null,[0,1,0]))
    if(c.board){w.board(x0,x1,f+.14+.45,f+.14+.45+c.board,side*(frame+.05),side,'second');paint(first,()=>{for(let i=0;i<=c.oars;i++)box(mix(x0,x1,i/c.oars),f+.1,side*(frame+.05),.12,c.board+.55,.16);spar([x0,f+.62+c.board,side*(frame+.05)],[x1,f+.62+c.board,side*(frame+.05)],.08,.08,6)})}
    else{ // shields along the rail
      paint(oak,()=>{spar([x0,f+1.12,side*(frame+.02)],[x1,f+1.12,side*(frame+.02)],.045,.045,6);for(let i=0;i<=c.oars;i++)box(mix(x0,x1,i/c.oars),f+.1,side*(frame+.02),.08,1.05,.08)})
      const m=look==='malta'?[first,white]:[i=>i,0];for(let i=0;i<c.oars;i++){const x=mix(x0,x1,(i+.5)/c.oars),a=look==='malta'?first:i%2?first:second,b=look==='malta'?white:i%2?second:first,W=(x1-x0)/c.oars*.43,y=f+.78,z=side*(frame+.1);if(look==='ottoman'){w.roundShield([x,y,z],side,W*.86,a,b,i);continue}
        paint(a,()=>sheet(6,3,(q,v)=>{const k=q*2-1;return [x+k*W*(v<.35?.35+.65*(v/.35)**.6:1),y-.42+.86*v,z+side*.1*(1-k*k)]}));paint(b,()=>{bar([[x,y-.36,z+side*.12],[x,y+.38,z+side*.12]],.03,4);bar([[x-W*.8,y+.1,z+side*.04],[x,y+.1,z+side*.13],[x+W*.8,y+.1,z+side*.04]],.03,4)})}
    }
  }
  paint(oak,()=>{for(const x of [x0,x1])box(x,f-.15,0,.42,.32,frame*2.05)},WOOD);for(const side of [1,-1])w.board(x0,x1,high-.05,high+.7,side*.46,side,'hull');w.using({kind:DECK,colour:planks},()=>face([[x0,high+.72,-.52],[x1,high+.72,-.52],[x1,high+.72,.52],[x0,high+.72,.52]],null,[0,1,0]))
  w.bank({n:c.oars,from:from+.012,to:to-.012,y:f+.16,z:frame,long:c.oar,inside:.31,thick:.085,blade:[2.1,.32],reach:.3})
  const skip=(i,side)=>!big&&side>0&&(i===Math.round(c.oars*.62)) // the hearth takes the place of a bench
  for(const side of [1,-1])for(let i=0;i<c.oars;i++){
    const x=mix(from+.012,to-.012,i/(c.oars-1))*L
    if(skip(i,side)){paint('#9a5238',()=>box(x-.3,high,1.55*side,.95,.5,1.5));paint(iron,()=>{for(const q of [1.2,1.9]){tube(x-.3,q*side,.22,.24,high+.5,high+.85,{n:10,taper:1.1})}});continue}
    paint(fresh,()=>{const a=[x-.55,high+.42,side*.52],b=[x-.02,high+.42,side*B*.5];for(const d of [0,.07])face([[a[0],a[1]-d,a[2]],[a[0]+.32,a[1]-d,a[2]],[b[0]+.32,b[1]-d,b[2]],[b[0],b[1]-d,b[2]]],null,[0,d?-1:1,0]);face([[a[0],a[1],a[2]],[b[0],b[1],b[2]],[b[0],b[1]-.07,b[2]],[a[0],a[1]-.07,a[2]]],null,[-1,0,0]);spar([mix(a[0],b[0],.6)+.16,high,side*B*.34],[mix(a[0],b[0],.6)+.16,high+.38,side*B*.34],.06,.06,5);box(x+.45,high+.02,side*(B*.25+.2),.14,.12,B*.5-.6)})
    for(let k=0;k<c.crew;k++)w.rower(x-.36+k*.15,high+.45,side*(.86+k*(B*.5-1.05)/Math.max(1,c.crew-1)*.92),i*7+k*3+(side>0?1:0))
  }
  start('ram')
  // Spur with its iron and carving
  const nose=.5*L,fy=high+c.fore,tip=[nose+c.spur,high+.95,0]
  paint(hull,()=>{for(const [d,r] of [[0,.36],[-.3,.26]])bar([[nose-2.6,high+.1+d,0],[nose,high+.42+d*.9,0],[tip[0]-(d?1.4:0),tip[1]+d*.4,0]],k=>r*(1-.62*k),8);for(const s of [1,-1])bar([[nose-2,high+.15,s*h.half(.45,high)*.9],[nose+.6,high+.4,s*.42],[nose+c.spur*.62,high+.74,s*.12]],.075,6)},WOOD);paint(iron,()=>{spar([tip[0]-.5,tip[1]-.05,0],[tip[0]+.35,tip[1]+.06,0],.15,.1,8)},METAL);paint(gold,()=>{for(const s of [1,-1])w.leaves(k=>[mix(nose-.6,nose+c.spur*.7,k),high+.5+.33*k,s*(.3-.16*k)],8,.24);ball(tip[0]-.75,tip[1]+.02,0,.3,.24,.22,8)})
  start('house')
  // Forecastle
  const bow0=(to+.012)*L,bow1=c.foreTo*L,fw=c.foreWide
  if(big){
    const A=(q,y,o=0)=>{const a=(q-.5)*Math.PI;return [bow0+Math.cos(a)*(bow1-bow0+o),y,Math.sin(a)*(fw+o)]},out=p=>[p[0]-bow0+.01,0,p[2]]
    w.panel(28,3,(q,v)=>A(q,mix(high-.2,fy+1.1,v)),out);for(const [y,r,col] of [[high+.1,.11,gold],[fy-.05,.1,gold],[fy+1.12,.13,first],[fy+.8,.06,gold]])paint(col,()=>bar(range(33,i=>A(i/32,y,.05)),r,6))
    w.using({kind:DECK,colour:planks},()=>sheet(20,2,(q,v)=>{const p=A(q,fy);return [mix(bow0,p[0],v),fy,p[2]*v]}));w.across(bow0,high,fy+1.1,-fw,fw,-1,'hull');w.ladder([bow0-1.5,high+.7,1.6],[bow0-.05,fy+.02,1.6]);paint(dark,()=>box(bow0-.07,high+.02,-1.4,.05,1.7,.8))
    for(let i=0;i<c.guns;i++){const q=.04+.92*i/(c.guns-1),p=A(q,high+1.1,.02),a=(q-.5)*Math.PI,d=unit([Math.cos(a)*fw,0,Math.sin(a)*(bow1-bow0)]);paint(dark,()=>spar(p.map((v,j)=>v-d[j]*.1),p.map((v,j)=>v+d[j]*.03),.48,.48,4));paint(gold,()=>bar(range(5,j=>{const g=j/4*2*Math.PI+Math.PI/4,t=[-d[2],0,d[0]];return p.map((v,k)=>v+d[k]*.05+t[k]*Math.cos(g)*.5+(k===1?Math.sin(g)*.5:0))}),.06,4));w.cannon(p,d,{long:2.8,cal:.15,metal:bronze,carriage:false,run:false})}
    for(let i=0;i<7;i++){const p=A(.08+.84*i/6,fy+1.2);w.swivel(p,p[2]<0?-1:1)}
  }else{
    w.using({kind:DECK,colour:planks},()=>{for(const y of [fy+.06,fy-.1])face([[bow0,y,-fw],[bow1,y,-fw],[bow1,y,fw],[bow0,y,fw]],null,[0,y>fy?1:-1,0])});paint(oak,()=>{for(const s of [1,-1]){box((bow0+bow1)/2,fy-.12,s*fw,bow1-bow0,.2,.12);for(let i=0;i<4;i++){const x=mix(bow0+.2,bow1-.25,i/3);spar([x,high-.2,s*Math.min(fw-.3,h.half(x/L,high))],[x,fy-.1,s*(fw-.2)],.11,.11,6)}}for(const x of [bow0,bow1])box(x,fy-.12,0,.12,.2,fw*2)},WOOD)
    for(const s of [1,-1]){w.board(bow0,bow1,fy+.06,fy+.92,s*fw,s,'first');w.railing([bow0,fy+.95,s*fw],[bow1,fy+.95,s*fw],{h:.28,n:5,colour:gold,mid:false});w.swivel([bow1-.8,fy+1.05,s*fw],s);w.ladder([bow0-1.1,high+.05,s*1.3],[bow0+.02,fy+.05,s*1.3],.6,7)}w.across(bow1,fy+.06,fy+.92,-fw,fw,1,'first');w.railing([bow1,fy+.95,-fw],[bow1,fy+.95,fw],{h:.28,n:6,colour:gold,mid:false})
    // The gun on the midline between the smaller ones, on beds that slide back along the gangway
    const floor=high+.2;for(let i=0;i<c.guns;i++){const k=i?(i+1>>1)*(i%2?1:-1):0,z=k*.95,long=i?2.8:4.8,p=[bow1+.35,high+.78,z];paint(tint('#7a4426'),()=>{for(const s of [1,-1])box(p[0]-long*.5,floor,z+s*(i?.17:.29),long*.86,i?.42:.5,.1);box(p[0]-long*.5,floor-.04,z,long*.94,.12,i?.5:.8)});w.cannon(p,[1,.02,0],{long,cal:i?.09+.02*(i<3):.17,metal:bronze,carriage:false,run:false,out:.3})}
    for(let i=0;i<5;i++)w.figure(bow1-3.6+i%2*.8,high+.08,(i-2)*.95+.4,{coat:['#8a6a45','#7a3b2a','#c9bd9a'][i%3],legs:'#8d8468',hat:'cap',hold:i%2===0})
  }
  start('stern')
  // Poop: carved sides, the steps, and the canopy on its hoops
  const p0=-.485*L,p1=(from-.012)*L,py=high+c.poop,pw=c.poopWide,rise=k=>py+.75+.55*(1-k),wideAt=k=>pw*mix(.86,1,k)
  w.using({kind:DECK,colour:planks},()=>face([[p0,py,-wideAt(0)],[p1,py,-pw],[p1,py,pw],[p0,py,wideAt(0)]],null,[0,1,0]))
  for(const side of [1,-1]){
    w.panel(8,3,(a,v)=>[mix(p0,p1,a),mix(high-.1,rise(a),v),side*wideAt(a)*mix(.9,1,v)],[0,0,side],{part:'hull',base:0});const S=(k,v)=>[mix(p0,p1,k),mix(high,rise(k),v),side*(wideAt(k)*mix(.9,1,v)+.05)]
    paint(gold,()=>{for(const v of [.42,.99])bar(range(9,i=>S(i/8,v)),v>.9?.09:.05,6);for(let i=0;i<=5;i++)bar(range(4,j=>S(i/5,.42+.57*j/3)),k=>.05+.03*Math.sin(k*Math.PI),6);bar([S(0,1),[p0-.7,rise(0)+.4,side*wideAt(0)*.9],[p0-1.2,rise(0)+1,side*wideAt(0)*.7]],k=>.1-.04*k,6)});w.leaves(k=>S(.06+.88*k,.2),6,.3*Math.min(1,c.poop));for(let i=0;i<5;i++)w.leaves(k=>S((i+.2+.6*k)/5,.7),1,.32)
    // Ladder at the quarter
    const e=[p1-.2,py-.1,side*pw];w.ladder([p1+1.4,.35,side*(frame-.1)],e,.6,8)
  }
  w.across(p1,high-.05,py,-pw,pw,1,'first');w.panel(6,3,(a,v)=>{const k=a*2-1;return [p0-.02-.25*(1-k*k),mix(high-.1,py+1.3,v),k*wideAt(0)*mix(.9,1,v)]},[-1,0,0],{part:'first',base:high})
  paint(gold,()=>{const S=(k,y)=>[p0-.08-.25*(1-k*k),y,k*wideAt(0)];for(const y of [py+.05,py+1.32])bar(range(11,i=>S(i/5-1,y)),.08,6);ball(p0-.38,py+.7,0,.1,.42,.36,10);for(const s of [1,-1])w.leaves(k=>S(s*(.25+.6*k),py+.68),4,.34)});paint(first,()=>ball(p0-.44,py+.7,0,.08,.28,.24,10))
  const C=(u,v,o=0)=>{const a=(v-.5)*2.7;return [mix(p0-.7,p1-.3,u),py+1.35+Math.cos(a)*(1.3+o)+.45*(1-u)-.16*Math.sin(Math.PI*u),Math.sin(a)*(pw*1.05+o)]}
  const stripes=look==='ottoman'?[first,[.6,.5,.2]]:look==='malta'?[first,white]:look==='papal'?[[.6,.45,.1],[.6,.55,.42]]:[first,second];for(let i=0;i<9;i++)paint(stripes[i%2],()=>sheet(1,14,(a,v)=>C((i+a)/9,v)),CLOTH);paint(gold,()=>{for(let i=0;i<=5;i++)bar(range(15,j=>C(i/5,j/14,-.04)),.045,5);for(const v of [0,1])bar(range(9,i=>C(i/8,v,.02)),.05,5);for(const s of [1,-1])for(let i=0;i<=5;i++){const p=C(i/5,s>0?1:0);spar([p[0],py+.7,s*pw],p,.045,.045,5)}});paint(stripes[1],()=>{for(const s of [0,1])for(let i=0;i<18;i++){const a=C(i/18,s),b=C((i+1)/18,s);face([a,b,[(a[0]+b[0])/2,Math.min(a[1],b[1])-.3,a[2]]],null,[0,0,s?1:-1])}},CLOTH)
  const lamps=c.lanterns??1;for(let i=0;i<lamps;i++){const z=(i-(lamps-1)/2)*1.7;w.lantern(p0-1.4,py+2.7+(i===1&&lamps>1?.6:0),z,lamps>1?.34:.3,[p0-.1,py+1.2,z*.7])}
  start('rudder')
  // Rudder with its long tiller, men on the poop, soldiers on gangway and forecastle
  paint(oak,()=>{const a=h.x(-.5,.2)-.1;for(const s of [.09,-.09])face([[a+.9,-1.25,s],[a-.3,-1.2,s],[a-.75,high+.4,s],[a-.35,high+1,s],[a+.05,high+.9,s]],null,[0,0,s]);face([[a-.3,-1.2,-.09],[a-.3,-1.2,.09],[a-.75,high+.4,.09],[a-.75,high+.4,-.09]],null,[-1,0,0]);spar([a-.4,high+.95,0],[p0+1.6,py+.95,0],.07,.05,6)},WOOD);paint(iron,()=>{for(const y of [0,high*.8])box(h.x(-.5,y)-.35,y,0,.9,.1,.24)})
  const men=c.men,hat=look==='ottoman'?'turban':'#6d6f74',kind={legs:look==='ottoman'?'#c9bd9a':'#7a2f24',helm:hat,arms:men.arms,colours:men.colours}
  w.figure(p0+2,py,.35,{coat:'#8a6a45',hat:'cap',hold:true,dir:-1});w.crowd({n:9,from:-.462,to:from-.03,y:()=>py,wide:pw*.62,...kind,arms:look==='ottoman'?'bow':'spear'});w.crowd({n:big?22:15,from:to+.022,to:c.foreTo-(big?.045:.015),y:()=>big?fy+.02:fy+.08,wide:fw*(big?.6:.78),...kind});for(let i=0;i<14;i++){const s=mix(from+.02,to-.02,(i+.5)/14);if(c.masts.every(m=>Math.abs(m[0]-s)>.012))w.fighter(s*L,high+.74,i%2?.22:-.22,i,{...kind,arms:i%3?men.arms:'spear'})}
  if(!big&&c.oars>20)for(const side of [1,-1])for(let i=0;i<4;i++)w.swivel([mix(x0,x1,.14+.24*i),f+1.2,side*(frame+.02)],side)
  const staffs=[]
  c.masts.forEach(([s,M,long,clew],m)=>{
    const x=s*L,at=M*.86,r=.3*Math.min(1.2,M/20)
    paint(pine,()=>spar([x,high-.2,0],[x,M,0],r,r*.55,12),WOOD);paint(oak,()=>{box(x,at+.1,0,.62,1.15,.46);box(x,high+.7,0,1.1,.3,1.1)});paint(hemp,()=>{for(let v=high+2.2;v<at-1;v+=1.8)spar([x,v,0],[x,v+.22,0],r*1.02,undefined,10)})
    if(c.top!==false&&!m){paint(second,()=>{sheet(14,3,(a,v)=>{const g=a*2*Math.PI,q=.36+.38*v**.6;return [x+Math.cos(g)*q,M*.93+.95*v,Math.sin(g)*q]})});paint(gold,()=>{for(const [v,q] of [[.02,.4],[.96,.75]])bar(range(17,i=>{const g=i/8*Math.PI;return [x+Math.cos(g)*q,M*.93+v,Math.sin(g)*q]}),.05,5)});paint(pine,()=>spar([x,M,0],[x,M+1.6,0],.07,.05,6))}
    const side=.45*(m%2?-1:1);w.lateen({x,at,long,clew:[x-clew,high+2.7],side,r:.17*Math.min(1.25,long/27),tackle:[Math.max(-.46*L,x-clew-2.4),high+1,side*3]})
    start('mast')
    // The shrouds on the side of the sail are let go, as galleys did, because the yard lies outside them.
    for(let i=0,e=-Math.sign(side);i<6;i++)w.shroud([x+1.4-i*1.05,f+.1,e*(frame-.12)],[x,at+.3,e*.16],.032);cord([x,M*.95,0],[x+Math.min(M*.7,nose-x),high+.9,0],.035)
    w.streamer([x,M+(m?.2:1.5),0],long*.24,m%2?second:first,.55);staffs.push([x,M])
  })
  for(const side of [1,-1])w.anchor([.405*L,high+.9,side*(fw+.1)],[.36*L,.75,side*(h.half(.36,.8)+.45)],{side,stock:false})
  return w.finish(scale,{wide:(frame+c.oar*.68)*2,oars:true,ensign:[p0-1.2,py+4.6,0],staff:[p0-.3,py+1,0],jack:[staffs.at(big?1:-1)[0],staffs.at(big?1:-1)[1]+.9,0]})
}

/* ---- galleons, great merchantmen and the galleasses of Naples ---- */
function galleon(c,look,scale){
  const {L,B,waist}=c,D=c.D||4,sheer=s=>s<0?(2*s)**2*c.sheer:(2*s)**2*c.sheer*.45,keel=s=>-D+(s>.36?((s-.36)/.14)**2.2*D*.8:0),top=s=>waist+sheer(s),small=L<22,k0=Math.min(1,B/10)
  const h=lines({L,B,keel,top,bow:[.16,2.1,.62],stern:[-.1,2,c.transom||.5],full:c.full||.5,flare:c.flare??-.07,rake:.35,aft:.12}),low=s=>mix(1.2,1.6,Math.abs(s)*2)+sheer(s)*.55,w=yard(c,{look,low:-1.4,high:waist+c.sheer+.3}),{paint,bar,ball,spar,box,face,sheet,tube,line,cord,pull,slack,first,second,hull}=w,armada=look==='armada'
  const side0=s=>Math.max(-1.3,keel(s)),narrow=y=>1-(y-waist)*.022,edge=(s,y)=>y<=top(s)?h.half(s,y):h.half(s,top(s))*narrow(y),P=(s,y,side,o=0)=>[h.x(s,y),y,side*(edge(s,y)+o)]
  w.sides(h,side0,top,64,14);const wale=[.045,.034,.026];for(const [k,r] of [[.03,.15],[.2,.09],[.5,.13],[.74,.08],[.99,.13]])w.wale(h,s=>mix(low(s),top(s),k),r*mix(.6,1,k0),k===.74?gold:wale)
  w.deck(h,s=>top(s)-1.15*Math.min(1,waist/3.6),-.49,.47,{n:40});const sill=1.15*Math.min(1,waist/3.6)
  start('house')
  // Castles: walls above the sheer line, each with its deck, rails, pillars and a bulkhead
  const level=s=>{const q=c.castles.filter(([a,b])=>s>a&&s<b).reduce((m,e)=>Math.max(m,e[3]),0);return top(s)+(q?q-.95:-sill)}
  for(const [from,to,base,high,colour='chequer'] of c.castles){
    const n=Math.max(4,Math.round(40*(to-from)))
    for(const side of [1,-1]){
      w.panel(n,3,(a,v)=>{const s=mix(from,to,a);return P(s,mix(top(s)+base-.02,top(s)+high,v),side)},[0,0,side],{part:colour,ty:high-base,tx:p=>p[0]})
      const rail=(v,r,col,o=.05)=>paint(col,()=>bar(range(n+1,i=>{const s=mix(from,to,i/n);return P(s,top(s)+v,side,o)}),r,6));rail(high+.03,.1*k0,gold);rail(high-.95,.075*k0,wale);rail(base+.08,.085*k0,wale)
      const m=Math.max(2,Math.round((to-from)*L/1.6));paint(oak,()=>{for(let i=0;i<=m;i++){const s=mix(from,to,i/m),a=P(s,top(s)+base,side,.04),b=P(s,top(s)+high+.22,side,.04);spar(a,b,.06*k0,.06*k0,5)}});paint(gold,()=>{for(let i=0;i<=m;i++){const s=mix(from,to,i/m);ball(...P(s,top(s)+high+.3,side,.04),.09*k0,.1,.09*k0,5)}})
      if(high-base>1.6)for(let i=0;i<m;i+=2){const s=mix(from,to,(i+.5)/m),p=P(s,top(s)+mix(base,high,.42),side);paint(dark,()=>box(p[0],p[1]-.16,p[2],.26,.32,.06));paint(gold,()=>{for(const o of [-.17,.17])box(p[0]+o,p[1]-.2,p[2],.05,.4,.1)})}
    }
    for(const [s,e] of [[from,-1],[to,1]])if(s>-.49&&s<.46){
      const Y=v=>top(s)+v,W=v=>edge(s,Y(v));w.panel(6,2,(a,v)=>{const y=mix(base-(base?0:sill),high-(small?.3:0),v);return [h.x(s,Y(y)),Y(y),(a*2-1)*W(Math.max(0,y))]},[e,0,0],{part:colour,base:top(s)+base,tx:p=>p[2]});const f=Y(base-(base?.95:sill)),x=h.x(s,Y(base))+e*.06
      const floor=level(s+e*.01);if(Y(high)-floor>1.7)for(const z of small?[.3]:[-.5,.5]){const hh=Math.min(1.75,Y(high)-.3-floor);paint(tint('#5b3a22'),()=>box(x,floor,z*W(0),.07,hh,.72));paint(gold,()=>{for(const o of [-.4,.4])spar([x+e*.05,floor,z*W(0)+o],[x+e*.05,floor+hh,z*W(0)+o],.04,.04,5);spar([x+e*.05,floor+hh,z*W(0)-.42],[x+e*.05,floor+hh,z*W(0)+.42],.05,.05,5)})}
      paint(gold,()=>spar([x,Y(high)+.04-(small?.3:0),-W(high)],[x,Y(high)+.04-(small?.3:0),W(high)],.08*k0,.08*k0,6));const to0=level(s-e*.01);if(to0-floor>.9&&to0-floor<3.4)w.ladder([x+e*(to0-floor)*.55,floor,0],[x,to0+.1,0],.8*Math.max(.7,k0),Math.max(4,Math.round((to0-floor)/.27)))
    }
    w.using({kind:DECK,colour:planks},()=>{for(let i=0;i<n;i++){const [p,q]=[i,i+1].map(j=>{const s=mix(from,to,j/n),y=top(s)+high-.95;return [h.x(s,y),y,edge(s,y)-.03]});face([[p[0],p[1],-p[2]],[q[0],q[1],-q[2]],[q[0],q[1],q[2]],[p[0],p[1],p[2]]],null,[0,1,0])}})
  }
  start('cannon')
  // Swivels on the castles
  for(const [from,to,,high] of c.castles)if(high>2)for(const side of [1,-1])for(const k of [.25,.75]){const s=mix(Math.max(from,-.47),to,k);if(level(s)>top(s)+high-.9)continue;w.swivel(P(s,top(s)+high+.12,side),side)}
  // Bulwark of the waist with its cloths, and beams above with a netting
  const last=c.castles.filter(q=>q[0]<=-.5).reduce((a,q)=>Math.max(a,q[3]),0),sy=top(-.5),aft=Math.max(...c.castles.filter(q=>q[0]<=-.5).map(q=>q[1])),fore=Math.min(...c.castles.filter(q=>q[1]>.3).map(q=>q[0]))
  for(const side of [1,-1]){paint(oak,()=>{const m=Math.round((fore-aft)*L/1.3);for(let i=0;i<=m;i++){const s=mix(aft,fore,i/m),p=P(s,top(s),side);spar([p[0],p[1]-.1,p[2]],[p[0],p[1]+.8*k0,p[2]],.055,.05,5)}bar(range(13,i=>{const s=mix(aft,fore,i/12),p=P(s,top(s),side);return [p[0],p[1]+.82*k0,p[2]]}),.07,6)});for(let i=0;i<Math.round((fore-aft)*L/.9);i++){const n=Math.round((fore-aft)*L/.9),A=P(mix(aft,fore,i/n),top(mix(aft,fore,i/n)),side,.03),Z=P(mix(aft,fore,(i+1)/n),top(mix(aft,fore,(i+1)/n)),side,.03);paint(i%2?first:second,()=>face([[A[0],A[1]+.06,A[2]],[Z[0],Z[1]+.06,Z[2]],[Z[0],Z[1]+.76*k0,Z[2]],[A[0],A[1]+.76*k0,A[2]]],null,[0,0,side]))}}
  start('stern')
  // The flat stern: planks below, painted works with windows above, gallery, arms and lantern
  const T=(k,y,o=0)=>[h.x(-.5,y)-o,y,k*edge(-.5,y)],ty=sy+last
  w.panel(8,10,(a,v)=>T(a*2-1,mix(.4,ty,v)),[-1,0,0],{part:'first',base:sy-1.8,tx:p=>p[2]});w.panel(6,5,(a,v)=>T(a*2-1,mix(-1.3,.42,v)),[-1,0,0],{part:'hull',tx:p=>p[2]})
  const rowsY=small?[sy+last*.35]:[sy-.75,sy+last*.4,...last>5?[sy+last*.74]:[]];for(const y of rowsY)w.windows((q,v,o)=>T(q,v,o),-.82,.82,y-.42*Math.max(.7,k0),y+.42*Math.max(.7,k0),small?3:5,[-1,0,0],{panes:[3,4],arched:!small,wall:css(first)});paint(gold,()=>{for(const y of [sy-1.6*k0,sy-.1,...range(2,i=>sy+last*(.2+.4*i)),ty])bar(range(9,i=>T(i/4-1,y,.06)),.08*k0,6);for(const s of [1,-1])bar(range(9,i=>T(s,mix(sy-1.6*k0,ty,i/8),.05)),.11*k0,6);for(let i=0;i<7;i++){const p=T(i/3-1,ty+.14,.02);ball(...p,.12*k0,.18*k0,.12*k0,6)}});w.leaves(k=>T(mix(-.85,.85,k),ty-.38,.1),Math.round(B),.34*k0)
  {const y=sy+last*.9-(small?.5:0),r=.62*k0,p=T(0,y,.12);if(last>3){paint(armada?tint('#a52a1c'):tint('#a03024'),()=>ball(p[0],y-.35,0,.12,r,r*.8,10));paint(gold,()=>{bar(range(15,i=>{const a=i/7*Math.PI;return [p[0]-.06,y-.35+Math.sin(a)*r*1.05,Math.cos(a)*r*.86]}),.06,5);bar([[p[0]-.14,y-.35-r*.8,0],[p[0]-.14,y-.35+r*.8,0]],.05,5);bar([[p[0]-.14,y-.35,-r*.6],[p[0]-.14,y-.35,r*.6]],.05,5)})}}
  if(c.gallery){const y=sy-1.75,G=(k,o,v=0)=>{const p=T(k*1.04,y+v,o);return p};w.using({kind:DECK,colour:planks},()=>sheet(8,1,(a,v)=>G(a*2-1,v*1.35)));paint(gold,()=>{for(const [v,r] of [[0,.1],[.95,.085]])bar([G(-1,.1,v),...range(9,i=>G(i/4-1,1.35,v)),G(1,.1,v)],r,6);const n=Math.round(B*1.6);for(let i=0;i<=n;i++)bar(range(5,j=>G(i/n*2-1,1.35,.95*j/4)),k=>.035+.035*Math.sin(k*Math.PI),5)});paint(oak,()=>{for(let i=0;i<=5;i++){const k=i/2.5-1,a=T(k,y-1,.05),b=G(k,1.2);bar([a,between(a,b,.5).map((v,j)=>j===1?v-.15:v),b],.1,5)}});paint(first,()=>sheet(8,1,(a,v)=>G(a*2-1,1.32,.06+v*.8)))}
  w.lantern(T(0,ty)[0]-.95,ty+1.1,0,.42*Math.max(.6,k0),[T(0,ty)[0],ty-.1,0]);paint(oak,()=>{const x=y=>h.x(-.5,y);for(const s of [.14,-.14])face([[x(-1.3)+.05,-1.3,s],[x(-1.3)-1.5*k0,-1.3,s],[x(1)-1.05*k0,1,s],[x(sy-1.7)-.45,Math.max(1.6,sy-1.8),s],[x(sy-1.7),Math.max(1.6,sy-1.8),s]],null,[0,0,s]);face([[x(-1.3)-1.5*k0,-1.3,-.14],[x(-1.3)-1.5*k0,-1.3,.14],[x(1)-1.05*k0,1,.14],[x(1)-1.05*k0,1,-.14]],null,[-1,0,0])},WOOD);paint(iron,()=>{for(const y of [.35,1.35])box(h.x(-.5,y)-.35,y,0,1.1,.12,.34)})
  start('figurehead')
  // Beakhead with rails, grating and beast
  const nose=h.x(.5,waist),beak=c.beak,ny=waist+sheer(.5),tipX=nose+beak,Q=(k,side,v)=>[mix(nose-1.3,tipX,k),mix(ny-1.3+v*1.35,ny-.35+v*.62,k)-.35*Math.sin(k*Math.PI)*(1-v*.4),side*mix(B*.17,.16,k**.8)*(v*.35+.65)]
  for(const side of [1,-1]){w.panel(10,3,(a,v)=>Q(a,side,v*.62),[0,0,side]);paint(gold,()=>{for(const v of [.62,1])bar(range(11,i=>Q(i/10,side,v)),.075*k0,6)});paint(oak,()=>{for(let i=0;i<=8;i++){const a=Q(i/8.5,side,.6),b=Q(i/8.5,side,1);bar([a,between(a,b,.5),b],k=>k0*(.04+.03*Math.sin(k*Math.PI)),5)}bar(range(11,i=>Q(i/10,side,0)),.1*k0,6)});if(!small)w.leaves(k=>Q(.1+.75*k,side,.3).map((v,i)=>i===2?v+side*.04:v),6,.26)}
  paint(fresh,()=>{for(let i=0;i<13;i++){const a=Q(i/13,1,.62);box(a[0],a[1]-.05,0,.11,.08,Math.abs(a[2])*2)}for(const z of [-.5,0,.5])bar(range(6,i=>{const a=Q(i/6,1,.62);return [a[0],a[1]+.05,z*Math.abs(a[2])*1.4]}),.045,4)})
  if(look==='merchant')paint(gold,()=>bar(range(15,i=>{const a=i/14*5.2,r=.42*k0*(1-i/18);return [tipX+.1+Math.sin(a)*r,ny+.4*k0-Math.cos(a)*r,0]}),k=>.12-.06*k,6));else w.lion(tipX+.2*k0,ny+.35*k0,2*Math.max(.55,k0),armada?tint('#b8842c'):undefined)
  start('gunport')
  // Guns behind open ports
  for(const [y,count,from,to,size=1] of c.guns)for(const side of [1,-1])for(let i=0;i<count;i++){
    const s=mix(from,to,count>1?i/(count-1):0),gy=y+sheer(s)*.55,a=P(s,gy,side),q=Math.max(.62,Math.min(.95,size))*Math.max(.62,k0),t=[P(s-.5*q/L,gy,side),P(s+.5*q/L,gy,side)],u=(k,v,o)=>{const e=between(t[0],t[1],k);return [e[0],gy+v*q*.46,e[2]+side*o]}
    paint([.004,.004,.004],()=>face([u(0,-1,.035),u(1,-1,.035),u(1,1,.035),u(0,1,.035)],null,[0,0,side]));paint(wale,()=>{for(const [A,Z] of [[u(-.06,-1.1,.05),u(1.06,-1.1,.05)],[u(-.06,1.1,.05),u(1.06,1.1,.05)],[u(-.06,-1.1,.05),u(-.06,1.1,.05)],[u(1.06,-1.1,.05),u(1.06,1.1,.05)]])spar(A,Z,.06*q,.06*q,4)})
    if(size>.75){const A=u(-.03,1.12,.06),Z=u(1.03,1.12,.06),d=(p,o=0)=>[p[0],p[1]+.42*q+o,p[2]+side*.86*q];paint('#8a2a1c',()=>face([A,Z,d(Z),d(A)],null,[0,-1,side*.4]));paint(hull,()=>{face([A,Z,d(Z),d(A)].map((p,i)=>[p[0],p[1]+.07,p[2]]),null,[0,1,0]);face([d(A),d(Z),d(Z,.07),d(A,.07)],null,[0,0,side])});paint(iron,()=>{for(const k of [.22,.78])spar(between([A[0],A[1]+.08,A[2]],[Z[0],Z[1]+.08,Z[2]],k),between(d(A,.08),d(Z,.08),k),.03,.025,4)})}
    w.cannon([a[0],gy-.02,a[2]-side*.05],[0,0,side],{long:(size>.75?2.7:1.9)*Math.max(.6,k0),cal:(size>.75?.15:.1)*Math.max(.6,k0),metal:(i+(size>.75))%3?bronze:iron,carriage:false})
  }
  start('deck')
  // The deck of the waist: hatches, boat, capstan, guns' crews
  const clear=[...c.masts.map(([s])=>[s-.02,s+.02]),...c.castles.flatMap(([a,b])=>[[a-.014,a+.014],[b-.014,b+.014]])],my=s=>top(s)-sill,wx=(aft+fore)/2+.015
  w.hatch(wx*L-(small?1:2.4),my(wx),0,small?1.1:1.8,small?1:1.6);if(!small){w.boat((wx+.07)*L,my(wx)+.5,0,Math.min(8,(fore-aft)*L*.6),Math.min(2.1,B*.2),{oars:6,strakes:css(first)});paint(oak,()=>{for(const d of [-1.8,1.8])box((wx+.07)*L+d,my(wx),0,.2,.55,1.6)});w.hatch((aft-.015-.05)*L,level(aft-.06),0,1.4,1.3);w.capstan((aft-.12)*L,level(aft-.12),0,{bars:false});w.belfry((fore+.02)*L,level(fore+.02),0);for(let i=0;i<5;i++)w.barrel((aft+.02)*L+.5+(i%2)*.7,my(aft),(i-2)*.75-.1,.3,i===4);for(const s of [aft+.05,fore-.03])for(const e of [1,-1])w.coil(s*L,my(s),e*B*.3)}
  w.crowd({n:Math.round(c.men.n*.62),from:-.45,to:.36,y:s=>level(s)+.02,wide:s=>Math.max(.4,edge(s,level(s))-.6),clear:[...clear,...small?[]:[[wx+.07-.12,wx+.07+.12]]],...c.men,helm:armada||look==='merchant'?'#7b7d82':'#6b5a45',legs:armada?'#8c2f22':'#6a5a40',skirt:false})
  for(let i=0;i<4;i++){const s=mix(-.47,-.4,i/3);w.figure(h.x(s,level(s)),level(s)+.02,(i%2?1:-1)*edge(s,level(s))*.35,{coat:['#1c1b20','#7a2a24','#2b3e63'][i%3],legs:'#1c1b20',hat:'#1b1a19',skirt:true,arm:i===1})}
  if(c.oars)w.bank({n:c.oars,from:-.3,to:.24,y:s=>1.75+sheer(s)*.3,z:s=>h.half(s,1.8)+.35,long:11.5,inside:.3,thick:.09,blade:[2,.32],reach:.3}),paint(oak,()=>{for(const side of [1,-1])bar(range(17,i=>{const s=mix(-.31,.25,i/16);return [s*L,1.62+sheer(s)*.3,side*(h.half(s,1.8)+.32)]}),.13,6)})
  for(const side of [1,-1]){const s=.4,y=top(s)-.2,a=P(s,y,side),l=L*.075+1;paint(oak,()=>spar([a[0]-.4,a[1]+.3,a[2]-side*.6],[a[0]+.5,a[1]+.8,a[2]+side*1.1],.13*k0+.04,.12*k0+.03,4));w.anchor([a[0]+.4,a[1]-.25,a[2]+side*.9],P(s-l*.85/L,y-1.2*k0,side,.4),{side:side*.7});cord([a[0]+.4,a[1]-.25,a[2]+side*.9],[a[0]+.5,a[1]+.8,a[2]+side*1.1],.035);const q=P(.46,ny-1.6*k0,side,.02);paint(dark,()=>spar(q,[q[0]+.05,q[1],q[2]+side*.05],.2*k0,.2*k0,10));slack([a[0]+.4,a[1]-.25,a[2]+side*.9],q,.12,rope)}
  /* Masts and sails */
  const bs=[h.x(.45,waist),waist+(c.castles.at(-1)[1]>.3?1:.4)+sheer(.47)],angle=.5,reach=L*.44,out=k=>[bs[0]+Math.cos(angle)*reach*k,bs[1]+Math.sin(angle)*reach*k,0],br=B*.027
  paint(pine,()=>spar(out(-.1),out(1),br,br*.5,12),WOOD);paint(hemp,()=>{const a=out(.17);for(let i=0;i<6;i++)for(const s of [1,-1])spar([a[0]+i*.09,a[1]+br*.7,s*br*.8],[mix(nose,tipX,.45)+i*.09,ny-.5,s*.2],.035,.035,4)})
  {const o=out(.8);const sp=w.square(o[0],o[1]-br-.35,B*.46,{low:o[1]-br-.35-B*.36,foot:B*.46,r:.09,belly:.13});for(const e of [1,-1]){pull(sp.tip(e,.95),out(.98));slack(sp.tip(e,.97),[.42*L,top(.42)+1,e*B*.3],.05)}for(const p of sp.sail.feet)pull(p,[.44*L,top(.44)+.5,Math.sign(p[2])*B*.28])}
  const heads=[];let jack
  c.masts.forEach(([s,M],m)=>{
    const x=s*L,foot=level(s),mizzen=m>1,lower=M*(mizzen?.66:.56),r=B*(mizzen?.02:.031),b=y=>edge(s,y),channel=mizzen?top(s)+last*(s<-.36?.55:.3):top(s)-.05,n=mizzen?4:small?4:7
    paint(pine,()=>spar([x,foot-.5,0],[x,mizzen?M:lower+1.7,0],r,mizzen?r*.5:r*.78,14),WOOD);paint(hemp,()=>{for(let y=foot+2.2;y<lower-1.5;y+=1.7)spar([x,y,0],[x,y+.24,0],r*1.05,undefined,12)});paint(oak,()=>tube(x,0,r*1.6,r*1.6,foot,foot+.16,{n:12}))
    const tw=mizzen?B*.06:B*.115;w.top(x,lower,tw,{round:true,r,colour:css(m%2?first:second),rail:false})
    for(const side of [1,-1]){
      const X=i=>x+.4-i*(mizzen?.62:.72)*Math.max(.7,k0),E=(X0,o=0)=>{const q=X0/L,p=P(q,channel,side,o);return [X0,p[1],p[2]]};paint(wale,()=>{const a=E(X(-.5),.0),z=E(X(n-.4),.0),a2=E(X(-.5),.55*k0),z2=E(X(n-.4),.55*k0);for(const d of [0,-.13])face([a,z,z2,a2].map(p=>[p[0],p[1]+d,p[2]]),null,[0,d?-1:1,0]);face([a2,z2,[z2[0],z2[1]-.13,z2[2]],[a2[0],a2[1]-.13,a2[2]]],null,[0,0,side])})
      const head=[x,lower-.25,side*r],up=range(mizzen&&side>0?0:n,i=>{const p=E(X(i),.5*k0);paint(iron,()=>spar([p[0],p[1],p[2]],[p[0],p[1]-.9*k0,E(X(i))[2]],.025,.03,4));return w.setUp([p[0],p[1]+.06,p[2]],head,.036)});if(up.length)w.ratlines(up,head,{to:.9})
      if(!mizzen&&!small){const peak=[x+r*1.4,M*.93,side*.05],q=range(4,i=>{const a=mix(1,2.3,i/3);return [x+Math.cos(a)*tw,lower+.92,side*Math.sin(a)*tw]});for(const p of q){w.deadeye(p,.08);cord(p,peak,.022);line([p[0],p[1]-.9,p[2]*.82],[x,lower-1.9,side*r],rope)}w.ratlines(q,peak,{to:.8})}
    }
    heads.push([x,lower,M]);const prev=heads[m-1]
    if(mizzen){const lift=level(Math.max(-.49,s-.05));w.lateen({x,at:lower-.5,long:M*.82,angle:.86,share:.45,clew:[x-M*.32,lift+1.9],side:.35,r:.1+.004*M,tackle:[Math.max(h.x(-.5,ty)-1.6,x-M*.36),ty+.1,.5]});paint(gold,()=>ball(x,M+.05,0,.1,.13,.1,6));w.streamer([x,M-.2,0],3.4*k0,first,.4);cord([x,lower,0],[prev[0]-.3,level(prev[0]/L)+1.6,0],.04);return}
    const X1=x+r*.8+r*.62+.05;paint(pine,()=>spar([X1,lower-.5,0],[X1,M,0],r*.62,r*.24,10),WOOD);paint(wale,()=>{box((x+X1)/2,lower+1.35,0,r*3.4,.34,r*2.3)});paint(gold,()=>ball(X1,M+.08,0,.13,.17,.13,8))
    const cy=lower-1.4,wide=B*(m?1.08:.92),aftM=c.masts[m+1],back=aftM?[aftM[0]*L,aftM[1]*(m?.6:.5)]:[-.45*L,ty],bot=Math.max(top(s)+1.7,waist+3)+(m?0:c.castles.at(-1)[3]*.45)
    const e=h.half(Math.max(-.4,s-.16),waist);w.square(x+r*2+.25,cy,wide,{low:bot,foot:wide*.96,mark:c.mark&&armada,r:.17*Math.max(.55,k0),belly:.15,to:[back[0],back[1]-2,.3],sheets:[[x-L*.15,top(s-.15)-.2,e],[Math.min(.44*L,x+L*.13),top(Math.min(.44,s+.13)),edge(Math.min(.44,s+.13),top(Math.min(.44,s+.13)))]],lift:[x,lower+.4,0],horses:false})
    const ts=topsail(w,X1+r+.12,M*.925,wide*.44,{down:{o:[x+r*2+.25,cy,0],r:.17,l:wide},b:wide*.84,colour:w.canvas});for(const e2 of [1,-1]){pull(ts.tip(e2,.97),[X1,M-.1,0]);slack(ts.tip(e2,.98),[back[0],back[1],.3*e2],.03)}
    w.streamer([X1,M-.15,0],Math.min(8,M*.2),m?first:second,.55);const to=m?[prev[0]-.2,level(prev[0]/L)+1.4,0]:out(.66);cord([x,lower-.2,0],to,.055);cord([X1,M*.93,0],m?[prev[0],prev[1]+.9,0]:out(.97),.035);if(m)jack=[X1,M+.9,0];paint(pine,()=>spar([X1,M,0],[X1,M+1.4*k0,0],.05,.035,6))
  })
  const e0=T(0,ty);return w.finish(scale,{wide:c.oars?(B/2+8.5)*2:B*2,oars:!!c.oars,ensign:[e0[0]-1.1,ty+(small?2.6:4.6),0],staff:[e0[0]+.1,ty-.4,0],jack})
}
/** A topsail on its yard above a course. */
function topsail(w,x,y,half,{down,b,colour}){const s=w.yard2([x,y,0],half,.1,{horses:false,colour:'#5b3a22'});w.squareSail(s,{down,b,colour,belly:.14});return s}

/* ---- Korea and Japan, 1597 ---- */
function eastern(c,look,scale){
  const {L,B,low,floor,high,wide}=c,korea=look==='korea',[from,to]=c.span,keel=s=>-1.4+Math.max(0,Math.abs(s)-.3)**2*(c.blunt?34:28),top=s=>low+(2*s)**4*(c.rise||1),h=lines({L,B,keel,top,bow:c.blunt?[.1,2,1]:[.0,1.9,.8],blunt:c.blunt||0,stern:[-.2,2,.72],full:.6,flare:.12,rake:c.blunt?.3:.9})
  const w=yard({...c},{look,low:-1.6,high:low+(c.rise||1)+.3,tone:korea?tint('#c9a873'):tint('#e6d9ba')}),{paint,bar,ball,spar,box,face,sheet,tube,line,cord,pull,first,second,hull}=w,x0=from*L,x1=to*L,mid=(x0+x1)/2,long=x1-x0,base=low-.35,timber=c.timber
  w.sides(h,keel,top,56,9);for(const [s,e] of [[-.5,-1],...c.blunt?[[.5,1]]:[]])w.panel(6,5,(a,v)=>{const y=mix(keel(s),top(s),v);return [h.x(s,y),y,(a*2-1)*h.half(s,y)]},[e,0,0],{tx:p=>p[2]})
  for(const [k,r] of [[.98,.12],[.7,.06],[.45,.06]])w.wale(h,s=>mix(keel(s),top(s),k),r,timber.map(v=>v*(r>.1?.55:.75)));w.deck(h,s=>top(s)-.3,-.48,.46,{n:20});paint(timber.map(v=>v*.8),()=>{for(let i=0;i<9;i++){const s=mix(-.44,.42,i/8),y=mix(keel(s),top(s),.78);box(s*L,y,0,.26,.26,(h.half(s,y)+.16)*2)}},WOOD)
  start('house')
  // The house over the oarsmen: posts, planks, doors for the oars, and the deck with its breastwork
  const bays=Math.round(long/1.55),post=i=>mix(x0,x1,i/bays)
  for(const side of [1,-1]){
    w.panel(bays,3,(a,v)=>[mix(x0,x1,a),mix(base,floor,v),side*wide],[0,0,side],{part:'hull'});w.panel(bays,1,(a,v)=>[mix(x0,x1,a),mix(low-.8,base,v),side*mix(B*.46,wide,v)],[0,-1,side*.2])
    paint(timber.map(v=>v*.6),()=>{for(let i=0;i<=bays;i++)box(post(i),base,side*wide,.18,floor-base+high+.08,.2);for(const [y,r] of [[base,.1],[mix(base,floor,.55),.055],[floor-.06,.11],[floor+high+.05,.1]])spar([x0-.15,y,side*(wide+.04)],[x1+.15,y,side*(wide+.04)],r,r,6)},WOOD)
    for(let i=0;i<bays;i++){const a=post(i)+.1,b=post(i+1)-.1,x=(a+b)/2;if(korea){w.board(a,b,floor+.05,floor+high,side*wide,side,i%2?'first':'second',.08);paint(gold,()=>{bar(range(13,j=>{const g=j/6*Math.PI;return [x+Math.cos(g)*.36,floor+.05+high*.5+Math.sin(g)*.36,side*(wide+.07)]}),.035,4);ball(x,floor+.05+high*.5,side*(wide+.07),.13,.13,.05,6)})}else w.board(a,b,floor+.05,floor+high,side*wide,side,i%3===2?'second':'hull',.08)
      paint(dark,()=>{box(x-.05,mix(base,floor,.62),side*(wide+.01),.7,.36,.06);if(c.loops)for(const o of [-.32,.32])box(x+o,floor+high*.5,side*(wide+.05),.16,.24,.05)});paint(timber.map(v=>v*.75),()=>{const y=mix(base,floor,.62)+.38;face([[x-.42,y,side*(wide+.03)],[x+.32,y,side*(wide+.03)],[x+.32,y+.16,side*(wide+.36)],[x-.42,y+.16,side*(wide+.36)]],null,[0,1,0])})}
  }
  for(const [x,e] of [[x0,-1],[x1,1]]){w.across(x,base,floor,-wide,wide,e,'hull');const n=6;for(let i=0;i<n;i++)w.across(x,floor+.05,floor+high,mix(-wide,wide,i/n)+.06,mix(-wide,wide,(i+1)/n)-.06,e,korea?i%2?'first':'second':i%3===1?'second':'hull');paint(timber.map(v=>v*.6),()=>{for(let i=0;i<=n;i++)box(x,base,mix(-wide,wide,i/n),.2,floor-base+high+.08,.18);for(const y of [floor-.06,floor+high+.05])spar([x,y,-wide-.1],[x,y,wide+.1],.1,.1,6)},WOOD);paint(dark,()=>box(x+e*.07,base+.05,0,.06,1.5,1.2))}
  w.using({kind:DECK,colour:planks},()=>face([[x0,floor,-wide],[x1,floor,-wide],[x1,floor,wide],[x0,floor,wide]],null,[0,1,0]))
  w.bank({n:c.oars,from:from+.03,to:to-.03,y:low+.1,z:wide,long:c.oar,inside:.25,thick:.075,blade:[1.8,.27],reach:.45})
  start('cannon')
  if(c.guns)for(const side of [1,-1])for(let i=0;i<c.guns;i++){const x=mix(x0+1.7,x1-1.7,c.guns>1?i/(c.guns-1):.5);paint(dark,()=>box(x,floor+.5,side*(wide+.045),.5,.55,.05));w.cannon([x,floor+.8,side*wide],[0,0,side],{long:2.1,cal:.13,metal:bronze,carriage:false});paint(oak,()=>{box(x,floor,side*(wide-1.05),.55,.52,1.5);for(const d of [-.24,.24])box(x+d,floor+.5,side*(wide-1),.09,.3,1.2)})}
  if(c.curtain)for(const side of [1,-1]){const a=mix(x0,x1,.24),b=mix(x0,x1,.76),n=6;for(let i=0;i<n;i++){const p=mix(a,b,i/n),q=mix(a,b,(i+1)/n);paint(i%2?white:first,()=>sheet(5,3,(s,v)=>[mix(p,q,s),floor+high*(1-.86*v),side*(wide+.16+.05*Math.sin(s*Math.PI*3)*v)]),CLOTH);const x=(p+q)/2,y=floor+high*.52;paint(i%2?[.03,.03,.035]:white,()=>{bar(range(15,j=>{const g=j/7*Math.PI;return [x+Math.cos(g)*.33,y+Math.sin(g)*.33,side*(wide+.24)]}),.03,4);for(let j=0;j<3;j++){const g=j*2.094+Math.PI/2;ball(x+Math.cos(g)*.14,y+Math.sin(g)*.14,side*(wide+.24),.1,.1,.03,6)}})}}
  start('house')
  // Tower of the commander under its tiled roof
  const [ts,ta,tb,th]=c.tower,tx=ts*L,fy=floor+th
  paint(second,()=>{for(const i of [1,-1])for(const j of [1,-1])tube(tx+i*ta*.45,j*tb*.45,.14,.14,floor,fy+2.1,{n:10});if(ta>5)for(const j of [1,-1])tube(tx,j*tb*.45,.13,.13,floor,fy+2.1,{n:10})});w.using({kind:DECK,colour:planks},()=>box(tx,fy-.15,0,ta,.18,tb));paint(first,()=>{for(const i of [1,-1]){box(tx+i*ta*.5,fy-.18,0,.12,.24,tb);box(tx,fy-.18,i*tb*.5,ta,.24,.12)}})
  for(const i of [1,-1]){w.railing([tx+i*ta*.49,fy+.03,-tb*.49],[tx+i*ta*.49,fy+.03,tb*.49],{h:.75,colour:css(first)});w.railing([tx-ta*.49,fy+.03,i*tb*.49],[tx+ta*.49,fy+.03,i*tb*.49],{h:.75,colour:css(first)})}
  if(c.walled){for(const side of [1,-1]){w.board(tx-ta*.46,tx+ta*.46,floor,fy-.15,side*tb*.46,side,'first');w.across(tx+side*ta*.46,floor,fy-.15,-tb*.46,tb*.46,side,'first');paint(white,()=>{for(let i=0;i<4;i++)box(tx+(i-1.5)*ta*.2,floor+1,side*(tb*.46+.06),ta*.14,.85,.04)});paint(dark,()=>{for(let i=0;i<4;i++)for(let j=0;j<=3;j++)box(tx+(i-1.5)*ta*.2+(j/3-.5)*ta*.14,floor+1,side*(tb*.46+.09),.03,.85,.03)})}}else w.ladder([tx-ta*.5-1.1,floor,0],[tx-ta*.46,fy,0],.8,8)
  const roof=(x,y,a,b,H,eave)=>{const E=(i,k,q)=>[x+i*(a/2+eave)*(1-q*.62*(b/a+.35)),y+H*q**1.45,k*(b/2+eave)*(1-q)],up=(p,k)=>{p[1]+=.32*Math.abs(k)**4;return p}
    paint(c.roof,()=>{for(const s of [1,-1]){sheet(14,6,(u,v)=>{const k=u*2-1;return up(E(k,s,v),k*(1-v))});sheet(8,6,(u,v)=>{const k=u*2-1,p=E(s,k,v);return up(p,k*(1-v))});const n=Math.round((a+eave*2)/.34);for(let i=0;i<=n;i++){const k=i/n*2-1;bar(range(5,j=>{const v=j/4;const p=up(E(k,s,v),k*(1-v));p[1]+=.04;return p}),.05,4)}const m=Math.round((b+eave*2)/.34);for(let i=0;i<=m;i++){const k=i/m*2-1;bar(range(5,j=>{const v=j/4,p=up(E(s,k,v),k*(1-v));p[1]+=.04;return p}),.05,4)}}
      const r=E(1,0,1)[0]-x;spar([x-r-.15,y+H+.1,0],[x+r+.15,y+H+.1,0],.15,.15,8);for(const i of [1,-1]){bar([[x+i*r,y+H+.05,0],[x+i*(r+.25),y+H+.45,0],[x+i*(r+.05),y+H+.7,0]],k=>.13-.07*k,6);for(const s of [1,-1])bar(range(6,j=>{const v=1-j/5,p=up(E(i,s,v),1-v);p[1]+=.08;return p}),.09,5)}})
    paint(second,()=>{for(const s of [1,-1]){bar(range(9,i=>{const k=i/4-1;return up(E(k,s,.03),k).map((v,j)=>j===1?v-.12:v)}),.07,5);bar(range(9,i=>{const k=i/4-1;return up(E(s,k,.03),k).map((v,j)=>j===1?v-.12:v)}),.07,5)}});paint(dark,()=>sheet(4,4,(u,v)=>[x+(u*2-1)*(a/2+eave*.9),y-.03,(v*2-1)*(b/2+eave*.9)]))}
  roof(tx,fy+2.05,ta,tb,1.75,.85)
  start('deck')
  // Commander with his drum
  w.figure(tx+.2,fy+.04,0,{coat:korea?'#8a2f24':'#1f2126',legs:korea?'#3a4a6a':'#1f2126',hat:korea?'#17161a':'cone',belt:gold,skirt:true,arm:true});paint(tint('#9a2f22'),()=>spar([tx-ta*.25,fy+.75,-tb*.26-.3],[tx-ta*.25,fy+.75,-tb*.26+.3],.42,.42,14));paint(white,()=>{for(const s of [1,-1])spar([tx-ta*.25,fy+.75,-tb*.26+s*.3],[tx-ta*.25,fy+.75,-tb*.26+s*.33],.38,.38,14)});w.figure(tx-ta*.25-.6,fy+.04,-tb*.26,{coat:'#4a5a78',legs:'#c9bd9a',hat:korea?'#17161a':'cone',hold:true})
  const clear=[[ts-ta/2/L-(c.walled?.01:.05),ts+ta/2/L+.01],...c.masts.map(m=>[m[0]-.02,m[0]+.02])],men={...c.men,helm:korea?'#201c1a':'cone',skirt:true,legs:korea?'#c9bd9a':'#23242b'};w.crowd({n:Math.round(c.fighters*.8),from:from+.03,to:to-.03,y:()=>floor+.02,wide:wide*.8,clear,...men});w.crowd({n:korea?5:3,from:to+.02,to:.44,y:s=>top(s)-.28,wide:B*.24,...men,arms:'none',clear:[]});w.figure(-.465*L,top(-.465)-.28,.2,{coat:'#6d5a40',legs:'#c9bd9a',hold:true,hat:'#26231f'})
  start('flag')
  // Banners of the fleet along the breastwork
  for(const [i,s] of [-.4,-.22,.12,.27].entries())if(s>from&&s<to)for(const side of korea?[i%2?1:-1]:[1,-1]){const x=s*L,z=side*(wide-.1),t=floor+high+3.6;paint(oak,()=>{spar([x,floor,z],[x,t,z],.045,.035,6);if(!korea)spar([x,t-.05,z],[x-.75,t-.05,z],.03,.03,5)});if(korea)w.streamer([x,t-.4,z],1.7,i%2?first:[.5,.32,.05],1.05);else{paint(i%2?first:white,()=>sheet(2,7,(u,v)=>[x-.72*u,t-.1-2.5*v,z+.09*Math.sin(v*6+i)]),CLOTH);paint(i%2?white:[.03,.03,.035],()=>{for(const v of [.5,1.15])ball(x-.36,t-.1-v,z+.09*Math.sin(v/2.5*6+i),.21,.21,.05,8)})}}
  start('figurehead')
  // Bow: the board with its painted face, the anchor beam; or the sharp stem
  if(c.blunt){const y0=low*.18,y1=low+.1,Z=h.half(.5,low),X=y=>h.x(.5,y)+.12;w.panel(6,3,(a,v)=>{const y=mix(y0,y1,v);return [X(y),y,(a*2-1)*Z*.92]},[1,0,0],{part:'first',base:y0,tx:p=>p[2]});if(korea){const y=mix(y0,y1,.55);paint(white,()=>{for(const s of [1,-1])ball(X(y)+.02,y+.35,s*.62,.1,.24,.32,8);for(let i=0;i<8;i++)box(X(y)+.05,y-.58,(i-3.5)*.2,.08,.2,.15)});paint([.01,.01,.012],()=>{for(const s of [1,-1]){ball(X(y)+.09,y+.33,s*.58,.06,.11,.12,6);bar([[X(y)+.08,y+.78,s*1.1],[X(y)+.1,y+.62,s*.6],[X(y)+.08,y+.5,s*.24]],.06,5)}});paint(second,()=>{ball(X(y)+.08,y-.02,0,.16,.2,.26,8);bar(range(13,i=>{const g=i/6*Math.PI;return [X(y)+.04,y-.48+Math.sin(g)*.24,Math.cos(g)*.98]}),.07,5)})}
    paint(oak,()=>{spar([.47*L,top(.47)+.35,-B*.5],[.47*L,top(.47)+.35,B*.5],.25,.25,8);for(const s of [1,-1])box(.47*L,top(.47)-.3,s*B*.3,.5,.8,.3)},WOOD);for(const s of [1,-1])w.anchor([.485*L,top(.47)+.1,s*B*.46],[.475*L+.7,.4,s*(h.half(.47,.8)+.9)],{side:s,stock:!korea})}
  else{paint(timber.map(v=>v*.6),()=>bar([[.465*L,.1,0],[h.x(.5,top(.5))-.2,top(.5)-.3,0],[h.x(.5,top(.5))+.7,top(.5)+.5,0],[h.x(.5,top(.5))+1.3,top(.5)+1,0]],k=>.27-.08*k,8),WOOD);paint(bronze,()=>spar([h.x(.5,top(.5))+1.2,top(.5)+.92,0],[h.x(.5,top(.5))+1.5,top(.5)+1.15,0],.21,.21,8),METAL);for(const s of [1,-1])w.anchor([.42*L,top(.42)+.35,s*(h.half(.42,1.6)+.2)],[.34*L,.9,s*(h.half(.34,1)+.35)],{side:s,stock:false})}
  paint(oak,()=>{const x=h.x(-.5,.3);for(const s of [.11,-.11])face([[x+.2,-1.3,s],[x-1.4,-1.1,s],[x-1.15,.5,s],[x-.35,low+1.1,s],[x+.05,low+1.1,s]],null,[0,0,s]);face([[x-1.4,-1.1,-.11],[x-1.4,-1.1,.11],[x-1.15,.5,.11],[x-1.15,.5,-.11]],null,[-1,0,0]);spar([x-.2,low+1,0],[-.45*L,top(-.45)+.9,.1],.09,.07,6)},WOOD)
  let jack
  c.masts.forEach(([s,M],m)=>{
    const x=s*L,y1=M*.92,y0=floor+2.7,W=c.sail;paint(pine,()=>spar([x,floor-.3,0],[x,M,0],.23,.13,12),WOOD);paint(oak,()=>{for(const e of [1,-1])box(x,floor,e*.34,.5,1.7,.16);box(x,floor+.02,0,1,.2,1.2)})
    if(korea){ // a sail of matting between battens
      const at=(q,v)=>[x+.35+.5*Math.sin(Math.PI*v)*Math.sin(Math.PI*q)+(q-.5)*W*.5,mix(y1,y0,v),(q-.5)*2*W*mix(.92,1,v)];w.using({kind:7,colour:tint('#b89a62')},()=>sheet(14,24,at,(q,v)=>[q*9,v*2.2]));paint(oak,()=>{for(let i=0;i<=9;i++){const v=i/9;bar(range(7,j=>{const p=at(j/6,v);return [p[0]+.05,p[1],p[2]]}),i%9?.045:.09,5)}});for(let i=1;i<=9;i++)for(const e of [0,1])pull(at(e,i/9),[x-3.6,floor+1.2+i*.12,(e*2-1)*wide*.7])
      for(const e of [0,1])pull(at(e,0),[x,M-.1,0])
    }else{const g=w.square(x+.4,y1,W,{low:y0,foot:W,belly:.1,r:.12,to:[x-L*.3,floor+high,wide*.8],sheets:[[x-4,floor+high,wide],[x+3,floor+high,wide]],lift:[x,M-.1,0]});for(let j=1;j<10;j++)for(let i=0;i<8;i++)pull(g.sail.at(j/10,i/8).map((v,k)=>k?v:v+.04),g.sail.at(j/10,(i+1)/8).map((v,k)=>k?v:v+.04))}
    for(const e of [1,-1])for(const d of [-3,-1.6])cord([x+d,floor+high,e*wide],[x,M*.93,e*.08],.03);cord([x,M*.95,0],[Math.min(.47*L,x+M*.8),top(.45)+.4,0],.035);jack=[x,M+.9,0];paint(pine,()=>spar([x,M,0],[x,M+1.5,0],.06,.045,6))
  })
  return w.finish(scale,{wide:(wide+c.oar*.72)*2,oars:true,jack:korea?undefined:jack,ensign:korea?[jack[0],jack[1],0]:[-.47*L,floor+high+2.6,0],...!korea&&{staff:[-.455*L,floor+.2,0]}})
}

/* ---- rowing boats and floating batteries ---- */
function boat(look){
  const c={L:11,B:3.2},{L,B}=c,keel=s=>-.42+Math.max(0,Math.abs(s)-.36)**2*14,top=s=>.95+(2*s)**2*.32,h=lines({L,B,keel,top,bow:[.02,2,.72],stern:[-.2,2,.6],full:.6,flare:.05,rake:.25})
  const w=yard(c,{look,low:-.5,high:1.5,extra:(q,at)=>{const y=at(0,.72)[1];q.fillStyle='#d9d0b8';q.fillRect(0,0,2048,at(0,-.42)[1]);q.fillStyle='rgba(0,0,0,.35)';for(let v=-.4;v<1.4;v+=.2)q.fillRect(0,at(0,v)[1],2048,1.6);q.fillStyle='#1f1c1a';q.fillRect(0,at(0,1.4)[1],2048,y-at(0,1.4)[1])}}),{paint,bar,ball,spar,box,face}=w
  w.sides(h,keel,top,40,8);w.panel(5,4,(a,v)=>{const y=mix(keel(-.5),top(-.5),v);return [h.x(-.5,y),y,(a*2-1)*h.half(-.5,y)]},[-1,0,0],{tx:p=>p[2]});w.wale(h,s=>top(s),.05,'#1f1c1a');w.wale(h,s=>top(s)-.26,.035,'#8a2a1c');w.deck(h,()=>.12,-.42,.4,{n:16,inset:.08});paint('#1f1c1a',()=>{bar(range(9,i=>{const y=mix(-.42,1.35,i/8);return [h.x(.5,y)+.02,y,0]}),.07,6);spar([h.x(-.5,1.27),1.27,-h.half(-.5,1.2)],[h.x(-.5,1.27),1.27,h.half(-.5,1.2)],.05,.05,6)})
  paint(oak,()=>{for(const side of [1,-1])for(let i=0;i<=18;i++){const s=mix(-.44,.42,i/18);bar(range(5,j=>{const p=h.point(s,mix(.1,top(s)-.05,j/4),side);return [p[0],p[1],p[2]-side*.05]}),.03,4)}})
  w.bank({n:7,from:-.27,to:.26,y:1.02,z:1.56,long:5.2,inside:.27,thick:.038,blade:[1,.17],reach:.18});for(const side of [1,-1])for(let i=0;i<7;i++)w.rower(mix(-.27,.26,i/6)*c.L-.42,.62,side*.78,i*3+(side>0?1:0))
  paint(fresh,()=>{for(let i=0;i<7;i++)box(mix(-.27,.26,i/6)*c.L-.42,.52,0,.28,.06,2.9);box(-4.35,.55,0,1,.07,2.3)})
  start('cannon')
  // A light gun on its slide in the bow
  paint(oak,()=>{box(3.9,.62,0,2,.1,.62);for(const s of [1,-1])box(3.8,.72,s*.2,1.1,.26,.1)});w.cannon([4.9,1.12,0],[1,.02,0],{long:1.6,cal:.1,carriage:false,run:false,out:.25});for(const s of [1,-1])w.figure(3.3,.45,s*.72,{coat:s>0?'#e8dfc8':'#2f456f',legs:'#cfc4a6',hat:'#1b1a19',hold:s>0})
  w.figure(-4.55,.6,0,{sit:true,coat:'#2f456f',legs:'#cfc4a6',hat:'#1b1a19',hold:true});w.figure(-3.75,.42,.62,{coat:'#23304f',legs:'#ece5d2',hat:'bicorne',arm:true,skirt:true});w.barrel(-3.5,.2,-.6,.2);w.coil(2.6,.35,0,.22)
  paint('#7a4426',()=>{for(const s of [.03,-.03])face([[-5.35,-.45,s],[-5.75,-.4,s],[-5.72,.7,s],[-5.4,1.3,s]],null,[0,0,s]);spar([-5.45,1.2,0],[-4.5,1.35,.1],.035,.03,5)})
  const r=w.finish(1,{wide:11.6,oars:true,staff:[-5.2,.7,-.3],ensign:[-5.35,3.1,-.3],jack:undefined});r.flags.size=1.35;return r
}
/** A floating battery of the Danish defence of 1801: a low square-ended hull with one row of guns and a pole for signals. */
function raft(look){
  const c={L:39.2,B:11.6},{L,B}=c,keel=s=>-1.3+Math.max(0,Math.abs(s)-.4)**2*60,high=3.1,top=()=>high,h=lines({L,B,keel,top,bow:[.34,2.2,.6],stern:[-.38,2.2,.72],full:.42,flare:-.02}),P=1.85
  const w=yard(c,{look,low:-1.5,high:3.3,extra:look==='yellow1'?(q,at,m,py)=>{const a=at(0,P+.72)[1],b=at(0,P-.72)[1];q.fillStyle='#bd8a3a';q.fillRect(0,a,2048,b-a);q.fillStyle='rgba(0,0,0,.35)';for(let y=a;y<b;y+=.25*py)q.fillRect(0,y,2048,1.6)}:undefined}),{paint,bar,ball,spar,box,face,line,cord,pull}=w,f=.95
  w.sides(h,keel,top,64,8);w.panel(8,5,(a,v)=>{const y=mix(keel(-.5),high,v);return [h.x(-.5,y),y,(a*2-1)*h.half(-.5,y)]},[-1,0,0],{tx:p=>p[2]});w.deck(h,()=>f,-.495,.485,{n:30});for(const [y,r] of [[.75,.14],[P+.86,.07],[high,.13]])w.wale(h,()=>y,r,[.021,.02,.019]);paint([.021,.02,.019],()=>{for(const y of [.75,high])spar([-.5*L-.03,y,-h.half(-.5,y)],[-.5*L-.03,y,h.half(-.5,y)],.13,.13,6)})
  const n=10,men=['#e8dfc8','#2f456f','#8f3b2e','#c9bd9a'];let k=0
  for(const side of [1,-1])for(let i=0;i<n;i++){
    const s=mix(-.4,.37,i/(n-1)),x=s*L,z=h.half(s,P),t=[h.point(s-.5/L,P,side),h.point(s+.5/L,P,side)],u=(a,v,o)=>{const e=between(t[0],t[1],a);return [e[0],P+v*.44,e[2]+side*o]}
    for(const o of [.03,-.1])paint([.004,.004,.004],()=>face([u(0,-1,o),u(1,-1,o),u(1,1,o),u(0,1,o)],null,[0,0,Math.sign(o)*side]));paint([.021,.02,.019],()=>{for(const [A,Z] of [[[-.05,-1.1],[1.05,-1.1]],[[-.05,1.1],[1.05,1.1]],[[-.05,-1.1],[-.05,1.1]],[[1.05,-1.1],[1.05,1.1]]])spar(u(...A,.05),u(...Z,.05),.06,.06,4)});const A=u(-.03,1.12,.06),Z=u(1.03,1.12,.06),d=(p,o=0)=>[p[0],p[1]+.4+o,p[2]+side*.84];paint('#8a2a1c',()=>face([A,Z,d(Z),d(A)],null,[0,-1,side*.4]));paint([.021,.02,.019],()=>{face([A,Z,d(Z),d(A)].map(p=>[p[0],p[1]+.07,p[2]]),null,[0,1,0]);face([d(A),d(Z),d(Z,.07),d(A,.07)],null,[0,0,side])})
    w.cannon([x,P-.05,side*z],[0,0,side],{long:2.9,cal:.15});for(const e of [-1,1])line([x+e*.55,P,side*(z-.1)],[x+e*.3,P-.35,side*(z-1.7)],hemp);for(const [dx,dz,o] of [[-.75,1.5,{hold:true}],[.8,1.7,{}],[.9,2.9,{arm:i%3===0}],[-.7,3,{hold:i%2===0}]]){if((i+dx*10+(side>0?1:0))%4===3)continue;w.figure(x+dx,f,side*(z-dz),{coat:men[k%4],legs:k%2?'#cfc4a6':'#8d8468',hat:k++%3?'#1b1a19':'cap',dir:k%2?1:-1,...o})}
    paint([.02,.02,.022],()=>{for(let j=0;j<5;j++)ball(x+1.35+j*.17-.3,f+.1,side*(z-.5),.08,.08,.08,6)})
  }
  for(const [x,l,q] of [[-9,2,'ladder'],[-3,2.2,'grate'],[6,2.2,'grate'],[11,2,'ladder']])w.hatch(x,f,0,l,1.7,q);w.capstan(.6,f,0);w.chimney(14.5,f,0,2);w.windlass(16.2,f,3);w.skylight(-14.2,f,0,2.4,1.6);for(let i=0;i<4;i++)w.barrel(-6.2+(i%2)*.75,f,(i<2?-.45:.45),.33);for(const x of [-5,3.6,9])w.coil(x,f,1.1,.4)
  // Cabin aft, and an awning over the officers
  const a=-.47*L,b=-.395*L;for(const s of [1,-1]){w.board(a,b,f,f+2.1,s*2.3,s,look==='yellow1'?'second':'hull');paint(dark,()=>box((a+b)/2,f+1,s*2.37,.6,.6,.04))}w.across(b,f,f+2.1,-2.3,2.3,1,look==='yellow1'?'second':'hull');w.across(a,f,f+2.1,-2.3,2.3,-1,'hull');w.using({kind:DECK,colour:planks},()=>box((a+b)/2,f+2.1,0,b-a+.4,.12,5));paint(tint('#5b3a22'),()=>box(b+.06,f,0,.06,1.75,.8));w.railing([b+.15,f+2.2,-2.4],[b+.15,f+2.2,2.4],{});for(const s of [1,-1])w.railing([a-.1,f+2.2,s*2.4],[b+.15,f+2.2,s*2.4],{})
  for(const [x,z,o] of [[-16.6,.8,{coat:'#8f2f26',hat:'bicorne',arm:true}],[-16.3,-.9,{coat:'#8f2f26',hat:'bicorne'}],[-17.4,0,{coat:'#a52a25',hat:'#1b1a19'}]])w.figure(x,f+2.22,z,{legs:'#ece5d2',skirt:true,belt:'#f3eee0',...o})
  for(const e of [1,-1])for(const side of [1,-1]){const s=e*.45,p=h.point(s,high,side);paint([.021,.02,.019],()=>spar([p[0]-e*.5,p[1]-.1,p[2]-side*.8],[p[0]+e*.6,p[1]+.45,p[2]+side*.9],.16,.15,4));if(e>0)w.anchor([p[0]+.5,p[1]-.4,p[2]+side*.75],[p[0]-2.6,p[1]-1.7,p[2]+side*.75],{side});const c2=h.point(e*.49,1.4,side);cord(c2,[c2[0]+e*6,-.3,c2[2]+side*.7],.09)}
  const x=.03*L,M=17;paint('#c79b52',()=>spar([x,f-.3,0],[x,M*.62,0],.27,.22,12),WOOD);paint(pine,()=>spar([x+.36,M*.55,0],[x+.36,M,0],.15,.07,9),WOOD);paint([.021,.02,.019],()=>{box(x+.18,M*.6,0,.75,.25,.5);spar([x+.36,M*.86,-2.3],[x+.36,M*.86,2.3],.08,.08,7)});for(const s of [1,-1]){for(const d of [-3.4,-1.8,1.6,3.2]){w.setUp([x+d,high,s*(h.half(.03,high)-.1)],[x,M*.59,s*.2],.035)}pull([x+.36,M*.86,s*2.2],[x+.36,M*.97,0]);line([x+.36,M*.86,s*2.1],[x-2,f+1,s*2],hemp)}cord([x,M*.6,0],[.47*L,high,0],.045);cord([x,M*.6,0],[-.38*L,f+2.3,0],.045);w.boat(-.5*L-2.6,.05,3.6,6,1.7,{oars:4})
  return w.finish(1,{wide:B*1.9,staff:[-.485*L,f+2,0],ensign:[-.5*L,f+6.6,0],jack:[x+.36,M-.2,0]})
}

/** A single ancient ship of src/shipFinds.js. */
export const ancientModel=({look:{of,colours,kind,...own},size})=>{const m=ancient({...oaredClasses[of],...own},colours,1);return {...m,length:size[0],beam:size[1]}}
/** Kinds with a fine model here. */
export const isOaredModel=kind=>kind in oaredModels||kind==='boat'||kind==='raft'
/** The model as src/shipStage.js wants it: kind as in src/oaredShip.js, or 'boat' and 'raft'. look names the colours of a fleet. */
export function oaredModel(kind,{look='merchant'}={}){
  if(kind==='boat')return boat(look);if(kind==='raft')return raft(look)
  const [name,scale]=oaredModels[kind],c=oaredClasses[name],build=c.levels?ancient:c.horses?roundShip:c.frame?galley:c.tower?eastern:galleon
  return build(c,look,scale)
}
