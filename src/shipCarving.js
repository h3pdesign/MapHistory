import {range,between,mix,gold,tint} from './shipParts.js'

// Carved work of single ships under sail, for src/warshipModel.js. The forms in src/sailHulls.js name it by `carved`.

/** Gilded carving on the black upper works: fields between pilasters with scrolls, trophies of arms, heads in wreaths and beasts. */
export function frieze(q,{X,Y,L,from,high,ports}){
  const g=Y(0)-Y(1),f=X(1)-X(0),gilt='#d0a344',pale='#e8c86e',deep='#8a6425'
  let seed=23;const random=()=>(seed=seed*16807%2147483647)/2147483647
  const curl=(x,y,s,turn,phase=0)=>{q.beginPath();for(let i=0;i<=18;i++){const t=i/18*5.2,r=s*(1-t/6);q[i?'lineTo':'moveTo'](X(x)+Math.cos(t*turn+phase)*r*f,Y(y)+Math.sin(t*turn+phase)*r*g)}q.stroke()}
  const dot=(x,y,a,b=a,turn=0)=>{q.beginPath();q.ellipse(X(x),Y(y),a*f,b*g,turn,0,7);q.fill()}
  const stroke=(points,w)=>{q.lineWidth=w*g;q.beginPath();points.forEach(([x,y],i)=>q[i?'lineTo':'moveTo'](X(x),Y(y)));q.stroke()}
  const things=[
    // The head of an emperor in a wreath
    (x,y,s)=>{q.lineWidth=.07*g;q.beginPath();q.ellipse(X(x),Y(y),s*.95*f,s*g,0,0,7);q.stroke();for(let i=0;i<14;i++){const a=i/7*Math.PI;dot(x+Math.cos(a)*s*.95,y+Math.sin(a)*s,.09,.05,-a)}q.fillStyle=pale;dot(x,y+s*.12,s*.3,s*.38);dot(x+s*.3,y+s*.08,s*.09,s*.07);dot(x-s*.05,y-s*.45,s*.48,s*.24)},
    // Arms: crossed spears and trumpets behind a shield and a helmet
    (x,y,s)=>{for(const e of [-1,1]){stroke([[x-e*s,y-s*.85],[x+e*s,y+s*.85]],.055);dot(x+e*s,y+s*.88,.07,.14,e*.8);stroke([[x-e*s*.95,y-s*.2],[x+e*s*.85,y+s*.4]],.05);dot(x+e*s*.88,y+s*.42,.1,.1)}q.fillStyle=pale;dot(x,y-s*.12,s*.36,s*.46);q.fillStyle=deep;dot(x,y-s*.12,s*.2,s*.28);q.fillStyle=pale;dot(x,y+s*.6,s*.24,s*.22)},
    // A beast of the zodiac: ram, bull or lion
    (x,y,s)=>{q.fillStyle=pale;dot(x-s*.1,y,s*.62,s*.26);dot(x+s*.56,y+s*.36,s*.22,s*.22);for(const d of [-.55,-.35,.2,.4])stroke([[x+d*s,y-s*.1],[x+(d+.06)*s,y-s*.7]],.075);stroke([[x-s*.68,y+s*.05],[x-s*.95,y+s*.4],[x-s*.8,y+s*.62]],.05);stroke([[x+s*.45,y+s*.5],[x+s*.5,y+s*.8],[x+s*.72,y+s*.78]],.05)},
    // Leafwork to both sides of a rose
    (x,y,s)=>{q.lineWidth=.07*g;for(const e of [-1,1]){curl(x+e*s*.62,y+s*.18,s*.5,e,e>0?Math.PI:0);curl(x+e*s*.58,y-s*.52,s*.34,-e,e>0?Math.PI:0)}q.fillStyle=pale;for(let i=0;i<5;i++){const a=i/5*6.283;dot(x+Math.cos(a)*s*.14,y+Math.sin(a)*s*.14,s*.11)}}
  ]
  q.lineCap=q.lineJoin='round'
  // Two bands of fields above the third row of guns and one between its ports
  const rows=[[from+.1,ports[2]+.75],[ports[2]+.85,ports[3]+.8],[ports[3]+.9,ports[3]+2.35],[ports[3]+2.45,high+.1]]
  for(const [j,[a,b]] of rows.entries()){
    if(b-a<.5)continue
    const mid=(a+b)/2,s=Math.min(.68,(b-a)/2-.12),step=j?1.95:1.8
    q.fillStyle='rgba(176,128,48,.16)';q.fillRect(X(-L),Y(b),X(2*L)-X(0),Y(a)-Y(b))
    for(let x=-L*.56,k=j;x<L*.56;x+=step,k++){
      q.strokeStyle=q.fillStyle=gilt;things[Math.floor(random()*2.999)*(k%2)+(k%2?0:3)](x,mid,s)
      // Pilaster with capital between two fields, and drops of leaves filling the corners
      q.fillStyle=gilt;q.fillRect(X(x+step/2-.07),Y(b-.05),.14*f,Y(a+.05)-Y(b-.05));q.fillStyle=pale;q.fillRect(X(x+step/2-.13),Y(b-.02),.26*f,.13*g);q.fillRect(X(x+step/2-.13),Y(a+.13),.26*f,.13*g)
      q.fillStyle=gilt;for(const e of [-1,1])for(const v of [-1,1])dot(x+e*(step/2-.24),mid+v*s*.82,.11,.06,e*v*.7)
    }
    for(const y of [a-.04,b+.04]){q.fillStyle=pale;q.fillRect(X(-L),Y(y+.05),X(2*L)-X(0),.1*g);q.fillStyle=deep;q.fillRect(X(-L),Y(y-.05),X(2*L)-X(0),.03*g)}
  }
}

/** Tools for gilded statues. A place is [x,y,z], h the height of the figure, way the direction it looks along the ship. */
function sculptor({kit,parts}){
  const {bar,ball}=kit,{paint}=parts
  const at=(p,h,way)=>(ahead,up,side)=>[p[0]+way*ahead*h,p[1]+up*h,p[2]+side*h]
  /** arms: the places of both hands, ahead, up and to the side. */
  function statue(p,h,{way=-1,arms=[[.1,.42,.22],[.1,.42,-.22]],wings,robe=true,tail,helmet,colour=gold}={}){
    const q=at(p,h,way)
    paint(colour,()=>{
      if(tail)bar([q(0,.42,0),q(.04,.24,.05),q(.02,.08,-.08),q(.05,-.06,.1),q(.03,.02,.24)],k=>h*(.12-.09*k),8)
      else if(robe)bar([q(-.02,0,0),q(0,.12,0),q(.02,.32,0),q(0,.5,0)],k=>h*(.17-.08*k),10)
      else for(const s of [1,-1])bar([q(.02,0,s*.1),q(.07,.25,s*.09),q(0,.48,s*.06)],k=>h*(.045+.03*k),7)
      bar([q(0,.44,0),q(.02,.6,0),q(.03,.74,0),q(0,.82,0)],k=>h*(.09+.05*Math.sin(k*2.6)),10)
      arms.forEach((hand,i)=>{const s=i?-1:1,a=q(0,.77,s*.14),b=q(...hand),m=between(a,b,.5);bar([a,[m[0]+way*.03*h,m[1]-.05*h,m[2]+s*.04*h],b],k=>h*(.05-.018*k),6)})
      ball(...q(.03,.93,0),h*.065,h*.085,h*.065,9);ball(...q(-.005,.96,0),h*.075,h*.075,h*.078,8)
      if(helmet){ball(...q(0,1,0),h*.08,h*.05,h*.08,8);bar([q(.05,1.05,0),q(-.03,1.09,0),q(-.1,1,0)],h*.02,5)}
      if(wings)for(const s of [1,-1])for(let i=0;i<8;i++)bar([q(-.05,.72,s*.1),q(-.05,.92+.05*Math.sin(i),s*(.2+i*.035)),q(-.03,.86-i*.075,s*(.5-i*.022))],k=>h*(.04-.026*k),5)
    })
    return q
  }
  return {statue,at}
}

/** The closed gallery on the quarter: carved fields above and below two rows of windows, three shells as roofs, consoles below. */
export function royalGallery({kit,parts,G,wall,side,g0,g1,glazed}){
  const {bar,ball,sheet}=kit,{paint,leaves}=parts,rows=glazed.filter(y=>y-.6>g0+.1&&y+.6<g1+.2)
  // Shells: from the edge of the gallery up to the ship's side, ribbed
  for(const [a,b,h] of [[0,.27,1.15],[.27,.71,1.75],[.71,.98,1.15]]){
    const at=(u,v,o=0)=>{const q=mix(a,b,u),w=v*Math.PI/2,p=G(q,g1,o),r=wall(q,g1+h),top=h*Math.sin(Math.PI*u)**.7;return [mix(p[0],r[0],v*.4),p[1]+top*Math.sin(w)+o*.6,mix(p[2],r[2],1-Math.cos(w))]}
    paint(tint('#3a2a14'),()=>sheet(12,6,(u,v)=>at(u,v)))
    paint(gold,()=>{for(let i=1;i<8;i++)bar(range(6,j=>at(i/8,j/5,.05)),.065,5);for(const v of [0,.5])bar(range(15,i=>at(i/14,v,.05)),v?.05:.1,6);const p=at(.5,1,.05);ball(p[0],p[1]+.05,p[2]+side*.12,.16,.22,.16,7)})
  }
  // Fields of leaves between the windows
  const fields=[[g0+.05,rows[0]-.72],...rows.map((y,i)=>[y+.72,rows[i+1]?rows[i+1]-.72:g1-.1])]
  for(const [a,b] of fields)if(b-a>.35){const y=(a+b)/2;leaves(k=>G(mix(.05,.93,k),y,.05),9,Math.min(.55,(b-a)*.62));paint(gold,()=>{for(const v of [a,b])bar(range(11,i=>G(mix(.02,.97,i/10),v,.05)),.07,5);for(let i=0;i<7;i++)bar([G(.03+i*.155,a,.05),G(.03+i*.155,b,.05)],.06,5)})}
  paint(gold,()=>{for(let i=0;i<8;i++){const q=.05+i*.125,a=G(q,g0+.35,.06),b=wall(q,g0-.85);bar([a,[a[0],a[1]-.5,a[2]-side*.02],[b[0],b[1],b[2]+side*.08]],k=>.17-.1*k,6);ball(a[0],a[1]-.25,a[2]+side*.05,.13,.2,.13,6)}})
}

export const carvings={
  /** After Thomas Heywood's programme: King Edgar rides over seven kings at the bow, Victory stands on the stern among gods and heroes. */
  sovereign({kit,parts,S,P,glazed,high,crest,tip,cut,brow,flat,half,rails}){
    const {bar,ball,sheet,spar}=kit,{paint,leaves,lantern}=parts,{statue}=sculptor({kit,parts})
    // The long beak: gilded between its rails, with panels of leaves on both sides
    for(const side of [1,-1]){
      const Q=(k,v,o=.03)=>{const p=between(cut(k),brow(k),v);return [p[0],p[1],side*(flat(k)+o)]}
      paint(tint('#1a1510'),()=>sheet(14,3,(a,v)=>Q(mix(.16,.99,a),mix(.32,.97,v))))
      for(const v of [.5,.8])leaves(k=>Q(mix(.2,.96,k),v,.07),16,.36)
      paint(gold,()=>{for(let i=0;i<12;i++){const k=.2+i*.068;bar([Q(k,.34,.07),Q(k,.96,.07)],.055,5)}for(const v of [.34,.65,.96])bar(range(17,i=>Q(mix(.16,.99,i/16),v,.06)),.07,5)})
    }
    // The outer sides of the head, closed with carving between its rails
    for(const side of [1,-1]){
      const Q=(k,v,o=0)=>{const p=rails(v,side,k);return [p[0],p[1],p[2]+side*o]}
      paint(tint('#1a1510'),()=>sheet(16,2,(a,v)=>Q(mix(0,.97,a),v)));leaves(k=>Q(mix(.03,.95,k),.5,.05),19,.42)
      paint(gold,()=>{for(let i=0;i<13;i++){const k=.02+i*.077;bar([Q(k,0,.05),Q(k,1,.05)],.06,5)}bar(range(17,i=>Q(mix(0,.97,i/16),.5,.02)),.05,5)})
    }
    // King Edgar on horseback, his sword raised, over the seven kings who rowed him
    const [x,y]=[tip[0]-1.15,tip[1]+.25],h=(a,b,c=0)=>[x+a,y+b,c]
    paint(gold,()=>{
      bar([h(-.95,.95),h(-.5,1.15),h(.1,1.2),h(.55,1.5)],k=>.36+.08*Math.sin(k*6),12)
      bar([h(.4,1.4),h(.75,1.95),h(.95,2.3)],k=>.27-.09*k,9);bar([h(.88,2.32),h(1.2,2.2),h(1.42,2)],k=>.16-.06*k,8)
      for(const s of [.09,-.09])bar([h(.9,2.42,s),h(.93,2.62,s)],.035,5);bar(range(8,i=>h(.35+i*.075,1.75+i*.1)),.07,5)
      bar([h(-.98,1),h(-1.35,.95),h(-1.45,.4)],k=>.13-.05*k,7)
      for(const s of [.22,-.22]){bar([h(-.8,.95,s),h(-.95,.5,s),h(-.75,.05,s)],k=>.17-.09*k,7);bar([h(.45,1.25,s),h(.95,1.15,s),h(1.05,.72+s*.6,s)],k=>.14-.07*k,7)}
    })
    statue([x-.12,y+1.25,0],1.75,{way:1,arms:[[.18,1.12,.3],[.3,.6,-.1]],robe:false,helmet:true});paint(gold,()=>spar([x+.2,y+3.2,.52],[x+.75,y+4.15,.7],.045,.02,5))
    for(let i=0;i<7;i++){const a=i/6*2-1,p=[tip[0]-1.2+(i%2?.5:-.35)+.12*i,tip[1]+.12-.1*(i%2),a*.55];paint(gold,()=>{ball(...p,.2,.17,.2,7);ball(p[0]+.02,p[1]+.2,p[2],.13,.14,.13,7);for(let j=0;j<5;j++){const w=j/5*6.283;ball(p[0]+.02+Math.cos(w)*.11,p[1]+.34,p[2]+Math.sin(w)*.11,.03,.06,.03,4)}})}
    // Cupid bridling a lion, below them on the stem
    parts.lion(tip[0]+.15,tip[1]-.75,1.1,gold)
    // Statues of virtues before the forecastle
    for(const [i,z] of [-.85,-.6,-.22,.22,.6,.85].entries()){const p=P(.462,6.2,1);statue([p[0]+.25,p[1],p[2]*z],1.75,{way:1,arms:i%2?[[.2,.8,.2],[.1,.4,-.2]]:[[.1,.4,.2],[.22,.85,-.2]]})}
    /* The stern. K is a place on it: k from -1 to 1 across, y the height, o how far it stands out. */
    const K=(k,y,o=.2)=>S(k,y,o),top=glazed.at(-1)+.75,hall=high-top
    paint(tint('#8c2f22'),()=>{const m=K(0,glazed[0]+1.1,.1);ball(m[0]-.02,m[1],0,.12,.42,.5,12)})
    // The arms of England between lion and unicorn, below Victory
    const m=K(0,glazed.at(-1)+.05,.16)
    paint(tint('#7a231c'),()=>ball(m[0]-.1,m[1],0,.2,.72,.62,14));paint(tint('#27407e'),()=>{for(const [a,b] of [[.26,-.24],[-.26,.24]])ball(m[0]-.22,m[1]+a,b,.1,.27,.23,10)})
    paint(gold,()=>{bar(range(23,i=>{const w=i/11*Math.PI;return [m[0]-.16,m[1]+Math.cos(w)*.78,Math.sin(w)*.68]}),.08,6);for(let i=0;i<7;i++){const w=i/6*Math.PI;ball(m[0]-.12,m[1]+.98+.08*Math.sin(w),Math.cos(w)*.38,.09,.17,.08,6)}for(const [a,b] of [[.26,.24],[-.26,-.24]])for(let i=-1;i<2;i++)ball(m[0]-.3,m[1]+a+i*.12,b,.05,.045,.16,6)})
    for(const s of [1,-1])statue([m[0]-.1,m[1]-.85,s*1.25],1.65,{robe:false,arms:s>0?[[.15,.75,-.1],[.2,.6,-.35]]:[[.2,.6,.35],[.15,.75,.1]]})
    // Victory with spread wings, one hand to Jason and the other to Hercules
    const v=K(0,top+.1,.28),tall=Math.max(2.3,hall+crest*.75);statue(v,tall,{wings:true,arms:[[.12,.8,.42],[.12,.8,-.42]]})
    paint(gold,()=>{for(const s of [1,-1])bar(range(13,i=>{const w=i/6*Math.PI;return [v[0]-.12*tall,v[1]+(.84+.07*Math.cos(w))*tall,s*(.46+.07*Math.sin(w))*tall]}),.035,5)})
    const wide=half(-.5,high),side=(s,z,y,o,h,more)=>statue(K(s*z/wide,y,o),h,more)
    side(1,2.75,top+.05,.25,2,{robe:false,arms:[[.2,.5,.3],[.15,.9,-.25]],helmet:true});side(-1,2.75,top+.05,.25,2,{robe:false,arms:[[.12,1.05,.28],[.15,.45,-.3]]})
    paint(gold,()=>{const p=K(-2.75/wide,top+.05,.3);spar([p[0]-.2,p[1]+2,p[2]+.55],[p[0]-.2,p[1]+2.7,p[2]+1],.06,.13,6);const e=K(2.75/wide,top+.05,.3);ball(e[0]-.35,e[1]+1.05,e[2]+.62,.12,.2,.26,7)})
    // Neptune with his trident and Aeolus with the winds, lower at the corners
    for(const s of [1,-1])side(s,wide*.86,glazed[1]+.95,.25,1.9,{tail:s>0,robe:false,arms:[[.15,.9,.25],[.18,.5,-.25]]})
    paint(gold,()=>{const p=K(.86,glazed[1]+.95,.5),z=p[2]+.45;spar([p[0],p[1]+.2,z],[p[0],p[1]+2.5,z],.045,.045,5);for(const d of [-.18,0,.18])spar([p[0],p[1]+2.25,z+d],[p[0],p[1]+2.75,z+d],.035,.015,4)})
    // Terms carry the stern between the windows; leaves run below every row
    for(const y of glazed.slice(0,2))for(const k of [-.97,-.5,.5,.97])statue(K(k,y-.7,.16),1.5,{arms:[[.08,.95,.12],[.08,.95,-.12]]})
    for(const y of [glazed[0]-1.15,...glazed.map(y=>y+.94)])if(y<high)leaves(k=>K(mix(-.92,.92,k),y,.12),17,.32)
    // Unicorn and lion on the ends of the taffrail, and small lamps beside the great lantern
    for(const s of [1,-1]){const p=K(s*.9,high+.15,-.1);parts.lion(p[0]+.1,p[1],1.15,gold,p[2]);lantern(...K(s*.52,high+crest*.95+.5,.3),.42,K(s*.52,high+crest*.7,0))}
  }
}
