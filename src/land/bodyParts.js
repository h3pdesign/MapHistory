// Head, hands and feet of the soldiers. Used by soldiers.js; sizes in metres.
const brass=['#d0a545','metal'],steel=['#aeb4b8','metal'],hide=['#6d4526','leather'],sole=['#2a1d14','leather'],black=['#1b1b1d','leather']
const bell=(v,at,wide)=>Math.exp(-(((v-at)/wide)**2)),clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),step=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)}

// The head from chin to crown: height, half width, reach to the front, reach to the back.
const skull=[[-.107,.012,.05,0],[-.103,.028,.069,.002],[-.093,.043,.079,.012],[-.078,.0485,.0815,.031],[-.06,.0565,.082,.053],[-.04,.0635,.083,.069],[-.015,.0695,.084,.082],[.01,.0715,.085,.09],[.035,.073,.0875,.095],[.06,.072,.087,.095],[.085,.064,.077,.086],[.105,.048,.056,.065],[.118,.028,.032,.038],[.124,.008,.009,.011]]
const row=y=>{let i=skull.findIndex(r=>r[0]>=y);i=clamp(i<0?skull.length-1:i,1,skull.length-1);const at=j=>skull[clamp(j,0,skull.length-1)],[a,b,c,d]=[at(i-2),at(i-1),at(i),at(i+1)],t=clamp((y-b[0])/(c[0]-b[0]));return [1,2,3].map(k=>Math.max(.001,b[k]+.5*t*(c[k]-a[k]+t*(2*a[k]-5*b[k]+4*c[k]-d[k]+t*(3*(b[k]-c[k])+d[k]-a[k])))))}
/** What brow, eyes, nose, cheeks, mouth and chin add to the front. */
function features(y,z){
  const q=Math.abs(z),t=clamp((.03-y)/.046),below=y<-.018?Math.exp(-(((y+.018)/.0045)**2)):1
  return .0055*bell(y,.034,.009)*bell(q,.024,.022)-.0125*bell(y,.0125,.0115)*bell(q,.031,.015)+(y<.036?(.003+.0205*t**1.15)*below*Math.exp(-((z/(.0062+.0042*t))**2)):0)
    +.0085*bell(y,-.0155,.0058)*bell(q,.0118,.0052)+.0055*bell(y,-.009,.015)*bell(q,.044,.015)-.0035*bell(y,-.044,.014)*bell(q,.047,.013)-.0014*bell(q-.017+(y+.018)*.45,0,.004)*bell(y,-.031,.013)
    -.0012*bell(y,-.03,.007)*bell(q,0,.004)+.0055*bell(y,-.0405,.0045)*bell(q,0,.019)+.006*bell(y,-.0515,.005)*bell(q,0,.016)-.0045*bell(y,-.0458,.0017)*bell(q,0,.02)-.0045*bell(y,-.0635,.006)*bell(q,0,.017)+.0065*bell(y,-.085,.012)*bell(q,0,.018)
}
const E=.92
/** How far the face reaches to the front at a height and a place to the side. */
export const surface=(y,z)=>{const [w,f]=row(y),s=clamp(Math.abs(z)/w)**(1/E),c=Math.sqrt(1-s*s);return f*c**E+features(y,z)*Math.min(1,c*3)}
/** Rings of the head. grow tells how far hair or beard stands out at a height, an angle from the front and a place to the side. */
const rings=(ys,n,grow)=>ys.map(y=>{const [w,f,b]=row(y);return Array.from({length:n},(_,i)=>{const u=i/n*2-1,a=Math.PI*Math.sign(u)*Math.abs(u)**1.5,c=Math.cos(a),s=Math.sin(a),z=w*Math.sign(s)*Math.abs(s)**E,d=grow?grow(y,a,z):0;return [(c>0?f:b)*Math.sign(c)*Math.abs(c)**E+(c>0?features(y,z)*Math.min(1,c*3):0)+d*c,y+(grow&&y>.09?d*(y-.09)*20:0),z+d*s]})})
const range=(a,b,n)=>Array.from({length:n},(_,i)=>a+(b-a)*i/(n-1))
const faceRows=[...range(-.107,-.068,8),...range(-.0645,-.02,20),...range(-.0175,.04,17),...range(.048,.124,9)]
/** Lies on the face between a lower and an upper line, each [height, place to the side]. */
const onFace=(k,low,high,look,out=.0013)=>{const at=([y,z],d)=>[surface(y,z)+d,y,z];k.loft(low.map((p,i)=>{const q=high[i],m=p.map((v,j)=>(v+q[j])/2);return [at(p,-.002),at(p,out*.55),at(m,out),at(q,out*.55),at(q,-.002)]}),look,{smooth:true})}

/** o.hair, o.eyes: colours; o.beard, o.moustache (true, curl or long); o.head bare shows all hair; o.curls: rolled hair at the temples. */
export function head(k,o,seed,skin){
  const {ball,tube,loft,at}=k,tone=o.hair||['#4b3020','#33211a','#6b4a2c'][seed%3],hair=[tone,'fur'],dark=o.brows||(o.curls?'#4b3626':tone),lip=o.lip||['#b07a65','skin'],lid=o.lid||['#b98a6c','skin']
  tube([[-.012,-.17,0],[-.01,-.1,0],[-.008,-.04,0]],[[.056,.058],[.051,.053],[.052,.056]],skin,{n:16,steps:3,relief:(u,w)=>.003*bell(Math.sin(w),1,.4)*bell(u,.6,.2)})
  for(const s of [-1,1])tube([[-.028,-.045,.05*s],[.012,-.1,.032*s],[.036,-.155,.012*s]],[.008,.011,.007],skin,{n:7,steps:3})
  loft(rings(faceRows,46),skin,{smooth:true})
  for(const s of [-1,1]){
    const z=.0305*s,y=.0115,x=surface(y,z)+.0012
    // Eyeball, iris and pupil between two lids
    ball([x-.0055,y,z],[.0105,.009,.0135],['#dcd5c8','skin'],{n:12});ball([x+.0032,y,z-.0006*s],[.0021,.0054,.0054],[o.eyes||(o.sandals||o.hair?'#4b3524':['#4b3524','#5a7080','#5f6547'][seed%3]),'skin'],{n:10});ball([x+.0049,y,z-.0006*s],[.0008,.0024,.0024],['#0d0b0a','skin'],{n:7})
    at([x-.0055,y,z],[.12*s,0,-.12],()=>{ball([0,0,0],[.0125,.0112,.0158],skin,{n:14,to:1.27});ball([0,0,0],[.0119,.0106,.0152],skin,{n:14,from:Math.PI-1.05})})
    tube([[x-.0035,y+.0006,z-.0133*s],[x+.0052,y+.0044,z-.004*s],[x+.0035,y+.0042,z+.006*s],[x-.0045,y+.0004,z+.0145*s]],[.0006,.0011,.0011,.0006],['#3a261c','skin'],{n:4,steps:3})
    onFace(k,[[.0305,.0125*s],[.034,.024*s],[.0355,.036*s],[.031,.0485*s]],[[.0365,.0115*s],[.0405,.024*s],[.0405,.037*s],[.0325,.049*s]],[dark,'fur'],.0032)
    // Ear with its rim
    tube([[.004,-.024,.0665*s],[-.004,-.013,.0765*s],[-.015,.012,.0825*s],[-.008,.029,.079*s],[.004,.023,.0735*s],[.007,.005,.071*s]],[.0055,.0052,.0047,.0047,.0042,.0035],skin,{n:6,steps:3});ball([-.003,.003,.0725*s],[.0115,.019,.0055],lid,{n:8})
    ball([surface(-.0195,.0085*s)-.0022,-.0215,.008*s],[.004,.002,.003],['#5d3a2c','skin'],{n:6})
  }
  const side=[-.0215,-.013,-.0045,0,.0045,.013,.0215]
  onFace(k,side.map((z,i)=>[[-.0465,-.0462,-.0465,-.0462,-.0465,-.0462,-.0465][i],z]),side.map((z,i)=>[[-.0455,-.0405,-.0368,-.0382,-.0368,-.0405,-.0455][i],z]),lip);onFace(k,side.map((z,i)=>[[-.0475,-.0525,-.056,-.0565,-.056,-.0525,-.0475][i],z]),side.map((z,i)=>[i%6?-.0463:-.0468,z]),lip,.0015)
  const strand=(y,a)=>.0016*Math.sin(a*46+Math.sin(y*90)*2)+.0012*Math.sin(a*23+y*160)
  if(o.head!=='bare')loft(rings(range(-.075,.1,18),52,(y,a)=>{const q=Math.abs(a),in_=Math.max(step(.05,.07,y),step(1.42,1.62,q)*step(-.075,-.045,y));return -.009+in_*(.0155+strand(y,a))}),hair,{smooth:true})
  else loft(rings(range(-.08,.124,26),64,(y,a)=>{const q=Math.abs(a),in_=Math.max(step(.052,.074,y+.006*Math.sin(a*9)),step(1.3,1.55,q)*step(-.08,-.05,y));return -.009+in_*(.021+strand(y,a)*2)}),hair,{smooth:true})
  // Hair rolled over the ears
  if(o.curls)for(const s of [-1,1])for(let i=0;i<o.curls;i++){const y=.004-i*.024;tube([[.02,y,.082*s],[-.01,y-.001,.087*s],[-.045,y-.002,.084*s]],[.0105,.0125,.0105],hair,{n:9,steps:3,relief:(u,w)=>.001*Math.sin(w*5+u*30)})}
  if(o.beard){const long=o.beard==='long'?1:o.beard==='short'?.35:.7;loft(rings(range(-.107,-.008,26),48,(y,a,z)=>{const q=Math.abs(a),mouth=bell(y,-.0465,.0085)*bell(z,0,.021),edge=step(-.026,-.04,y+(q>.75?-.034*step(.75,1.4,q):0)),in_=edge*(1-step(1.45,1.7,q))*(1-clamp(mouth*1.6));return -.008+in_*(.011+.011*long+strand(y,a)*1.6+.008*long*step(-.07,-.105,y))}),hair,{smooth:true})
    if(o.beard!=='short')tube([[.05,-.088,0],[.068,-.118,0],[.066,-.118-.045*long,0]],[[.036,.03],[.03,.024],[.008,.008]],hair,{n:12,steps:4,relief:(u,w)=>.002*Math.sin(w*9+u*14)})}
  if(o.moustache)for(const s of [-1,1])for(let i=0;i<3;i++){const end=o.moustache==='curl'?.012:o.moustache==='long'?-.02:-.002;tube([[surface(-.031,.002*s)+.002,-.0305-i*.0024,.0015*s],[surface(-.036,.017*s)+.0042-i*.0005,-.0345-i*.0026,.017*s],[surface(-.043,.033*s)+.003,-.042+end-i*.002,.036*s]],[.0028,.0034,.0009],[dark,'fur'],{n:5,steps:3})}
}

/** A strap from the temples to below the chin, close to the cheeks. */
export function chinStrap(k,look,wide=.007,low=-.108,from=.03){
  const path=s=>[[.012,from,.09*s],[.018,-.01,.0775*s],[surface(-.045,.057*s)+.002,-.05,.063*s],[surface(-.08,.04*s)+.003,-.082,.045*s]]
  k.tube([...path(-1),[.052,low,0],...path(1).reverse()],Array(9).fill([wide,.0022]),look,{n:6,steps:3,across:[1,0,0]})
}

/**
 * A plate that lies on the head. inside(height, angle from the front, place to the side) is how many metres a place lies within its edge.
 * It rises from below the skin at the edge, so that the edge is smooth however coarse the rows are.
 */
export const shell=(k,look,from,to,inside,out=.013,n=84)=>k.loft(rings(range(from,to,Math.max(3,Math.round((to-from)/.0045))),n,(y,a,z)=>-.016+(out+.016)*step(-.003,.003,inside(y,Math.abs(a),Math.abs(z)))),look,{smooth:true})

/** A hand. grip is the direction of what it holds, or null for a hand that hangs. from is the place of the elbow. */
export function hand(k,at,from,side,look,grip,thick=.016){
  const {tube}=k,sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),unit=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],put=(...terms)=>terms.reduce((p,[d,f])=>p.map((v,i)=>v+d[i]*f),at)
  const back=unit(sub(from,at))
  if(!grip){
    const down=back.map(v=>-v),fore=unit(sub([1,0,0],back.map(v=>v*back[0]))),out=cross(down,fore)
    tube([put([back,.05]),put([back,.01]),put([down,.045])],[[.024,.018],[.033,.016],[.036,.013]],look,{n:12,across:fore})
    for(let i=0;i<4;i++){const f=-.027+i*.018,l=[.05,.062,.066,.058][i];tube([put([down,.035],[fore,f]),put([down,.035+l*.6],[fore,f],[out,-.006*side]),put([down,.035+l],[fore,f*.9],[out,-.02*side])],[.0088,.0082,.006],look,{n:7})}
    tube([put([back,.015],[fore,.026]),put([down,.02],[fore,.046]),put([down,.055],[fore,.045],[out,-.01*side])],[.0115,.0105,.0065],look,{n:7})
    return
  }
  const U=unit(grip),flat=sub(back,U.map(v=>v*dot(back,U))),R=Math.hypot(...flat)<.15?unit(cross(U,[0,1,.2])):unit(flat),Q=cross(U,R).map(v=>v*(U[0]*.6+U[1]+U[2]*.3>0?side:-side)),r=thick+.0085
  tube([put([back,.055],[R,thick*.6]),put([R,thick+.022]),],[[.026,.021],[.03,.022]],look,{n:12})
  tube([put([U,-.041],[R,thick+.01]),put([U,-.015],[R,thick+.018],[Q,.004]),put([U,.018],[R,thick+.018],[Q,.004]),put([U,.043],[R,thick+.01])],[[.014,.02],[.021,.026],[.021,.026],[.014,.02]],look,{n:12,across:R})
  for(let i=0;i<4;i++){const f=-.0315+i*.0205;tube([.35,1.1,1.95,2.75,3.6].map((a,j)=>put([U,f+(i-1.5)*-.0005*j],[R,Math.cos(a)*(r+(j===1||j===2?.002:0))],[Q,Math.sin(a)*r])),[.0105,.0102,.0095,.009,.0068],look,{n:8,steps:2})}
  tube([put([U,.03],[R,thick+.022],[Q,-.01]),put([U,.05],[R,thick*.6],[Q,-r]),put([U,.048],[R,-thick*.6],[Q,-r*.95])],[.0125,.011,.0075],look,{n:8})
}

/** A foot with its sole, ankle at the origin. kind: shoe, boot, sandal or bare foot in straps. */
export function foot(k,kind,look,skin,turn=0,side=1,laced=true){
  const {at,loft,tube,ball,bar,box}=k,low=-.1,rows=[[-.078,.018,.045],[-.066,.031,.078],[-.035,.037,.112],[.01,.037,.116],[.045,.038,.092],[.085,.043,.066],[.125,.047,.05],[.158,.042,.041],[.18,.028,.033],[.19,.012,.022]]
  at([0,0,0],[0,0,turn],()=>{
    const lean=x=>x>.05?side*(x-.05)*-.09:0,part=(grow,look)=>loft(rows.map(([x,w,h])=>Array.from({length:18},(_,i)=>{const a=i/18*Math.PI*2,c=Math.cos(a),s=Math.sin(a);return [x+(x>.1?grow:x<-.05?-grow:0),low+.01+Math.max(0,(h+grow)*(s*.5+.5)**.82-(s<-.6?.004:0)),lean(x)+(w+grow)*Math.sign(c)*Math.abs(c)**.8*(1-Math.max(0,s)*.25)]})),look,{smooth:true})
    const plate=(y0,y1,x0,x1,grow,look)=>{const edge=y=>Array.from({length:30},(_,i)=>{const a=i/30*Math.PI*2,x=(x0+x1)/2+Math.cos(a)*(x1-x0)/2,w=(x>.03?.049-.9*Math.max(0,x-.13)**1.4:.038+Math.max(0,x)*.33)+grow;return [x,y,lean(x)+Math.sin(a)*w]});loft([edge(y0),edge(y1)],look)}
    if(kind==='sandal'||kind==='bare'){
      part(-.003,skin);if(kind==='sandal')plate(low,low+.012,-.082,.198,.003,sole)
      for(let i=0;i<5;i++)ball([.183-i*i*.0035,low+.022,lean(.18)-side*(.028-i*.0155)*-1],[.018,.011,i===0?.0115:.0078],skin,{n:8})
      if(kind==='bare')return
      const over=(x,h,w,tilt=0)=>tube([[x,low+.012,lean(x)-w],[x+tilt,low+h*.7,lean(x)-w*.92],[x+tilt,low+h+.004,lean(x)],[x+tilt,low+h*.7,lean(x)+w*.92],[x,low+.012,lean(x)+w]],[[.007,.003],[.007,.003],[.007,.003],[.007,.003],[.007,.003]],hide,{n:6,across:[1,0,0]})
      over(.13,.058,.05);over(.095,.072,.047);over(.06,.094,.044,-.012);over(.03,.118,.042,-.02);tube([[.15,low+.05,lean(.14)],[.1,low+.075,0],[.055,low+.1,0],[.03,low+.125,0]],[.004,.004,.004,.004],hide,{n:6})
      if(laced)for(const y of [.002,.035,.068])k.ring([0,y,0],.045+(y>.05?.004:0),.0045,hide,[Math.PI/2,0,0],22);tube([[-.075,low+.02,0],[-.06,low+.07,0],[-.045,.03,0],[-.05,.07,0]],[[.02,.004],[.022,.004],[.014,.004],[.01,.004]],hide,{n:8})
    }else{
      part(0,look);plate(low-.002,low+.012,-.084,.198,.006,sole);plate(low-.016,low,-.084,-.018,.003,sole)
      tube([[.04,low+.085,-.042],[.044,low+.107,0],[.04,low+.085,.042]],[.003,.004,.003],look,{n:6})
      if(kind==='boot'){for(let i=0;i<5;i++){const x=.082-i*.0145,y=low+.083+i*.0115;bar([x-.006,y,-.017],[x+.004,y+.003,.017],.0024,black,.0024,5);bar([x+.004,y,-.017],[x-.006,y+.003,.017],.0024,black,.0024,5);for(const s of [-1,1])ball([x,y-.002,.019*s],.003,brass,{n:5})}tube([[.115,low+.046,-.042],[.128,low+.057,0],[.115,low+.046,.042]],[.0025,.003,.0025],look,{n:6})}
      if(kind==='shoe'){box([.07,low+.083,0],[.03,.006,.036],brass,[0,0,-.62]);box([.071,low+.084,0],[.018,.007,.022],look,[0,0,-.62])}
    }
  })
}

