// Head, hands and feet of the soldiers, and their firearms, blades and points. Used by soldiers.js; sizes in metres.
const brass=['#d0a545','metal'],steel=['#aeb4b8','metal'],gun=['#3c4145','metal'],walnut=['#5a3822','wood'],hide=['#6d4526','leather'],sole=['#2a1d14','leather'],black=['#1b1b1d','leather']
const bell=(v,at,wide)=>Math.exp(-(((v-at)/wide)**2)),clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),step=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)}

// The head from chin to crown: height, half width, reach to the front, reach to the back.
const skull=[[-.128,.012,.052,.0],[-.12,.03,.074,.004],[-.1,.05,.083,.03],[-.07,.061,.081,.056],[-.04,.068,.085,.076],[0,.074,.088,.09],[.04,.077,.092,.098],[.07,.074,.085,.093],[.095,.061,.066,.075],[.114,.038,.04,.046],[.124,.012,.012,.014]]
const row=y=>{let i=skull.findIndex(r=>r[0]>=y);i=clamp(i<0?skull.length-1:i,1,skull.length-1);const at=j=>skull[clamp(j,0,skull.length-1)],[a,b,c,d]=[at(i-2),at(i-1),at(i),at(i+1)],t=clamp((y-b[0])/(c[0]-b[0]));return [1,2,3].map(k=>Math.max(.001,b[k]+.5*t*(c[k]-a[k]+t*(2*a[k]-5*b[k]+4*c[k]-d[k]+t*(3*(b[k]-c[k])+d[k]-a[k])))))}
/** What brow, eyes, nose, cheeks, mouth and chin add to the front. */
function features(y,z){
  const q=Math.abs(z),t=clamp((.028-y)/.05),below=y<-.022?Math.exp(-(((y+.022)/.005)**2)):1
  return .006*bell(y,.034,.009)*bell(q,.026,.024)-.011*bell(y,.016,.011)*bell(q,.031,.015)+(y<.034?(.004+.021*t)*below*Math.exp(-((z/(.0065+.005*t))**2)):0)
    +.007*bell(y,-.0195,.007)*bell(q,.0125,.006)+.006*bell(y,-.006,.017)*bell(q,.046,.016)-.003*bell(y,-.034,.006)*bell(q,0,.02)
    +.0055*bell(y,-.0445,.0045)*bell(q,0,.019)-.0035*bell(y,-.0505,.0022)*bell(q,0,.021)+.006*bell(y,-.0575,.0048)*bell(q,0,.015)-.0045*bell(y,-.069,.006)*bell(q,0,.018)+.007*bell(y,-.092,.014)*bell(q,0,.02)
}
const E=.92
const surface=(y,z)=>{const [w,f]=row(y),s=clamp(Math.abs(z)/w)**(1/E),c=Math.sqrt(1-s*s);return f*c**E+features(y,z)*Math.min(1,c*3)}
/** Rings of the head. grow tells how far hair or beard stands out at a height, an angle from the front and a place to the side. */
const rings=(ys,n,grow)=>ys.map(y=>{const [w,f,b]=row(y);return Array.from({length:n},(_,i)=>{const u=i/n*2-1,a=Math.PI*Math.sign(u)*Math.abs(u)**1.35,c=Math.cos(a),s=Math.sin(a),z=w*Math.sign(s)*Math.abs(s)**E,d=grow?grow(y,a,z):0;return [(c>0?f:b)*Math.sign(c)*Math.abs(c)**E+(c>0?features(y,z)*Math.min(1,c*3):0)+d*c,y+(grow&&y>.09?d*(y-.09)*20:0),z+d*s]})})
const range=(a,b,n)=>Array.from({length:n},(_,i)=>a+(b-a)*i/(n-1))

export function head(k,o,seed,skin){
  const {ball,tube,bar,loft}=k,tone=o.hair||['#4b3020','#3a2418','#5f3f26'][seed%3],hair=[tone,'fur'],lip=['#a9695a','skin'],lid=['#b17f61','skin']
  tube([[-.014,-.16,0],[-.008,-.11,0],[-.006,-.05,0]],[[.056,.056],[.05,.052],[.052,.056]],skin,{n:18})
  for(const s of [-1,1])tube([[-.03,-.06,.045*s],[.012,-.1,.034*s],[.036,-.15,.012*s]],[.009,.012,.008],skin,{n:8})
  loft(rings([...range(-.128,-.074,8),...range(-.07,.038,50),...range(.044,.124,11)],52),skin,{smooth:true})
  for(const s of [-1,1]){
    const z=.031*s,y=.016,x=surface(y,z)
    ball([x-.0015,y,z],[.0075,.0072,.0125],['#ded8cd','skin'],{n:14});ball([x+.0043,y,z-.001*s],[.0025,.0052,.0052],[o.eyes||(o.sandals||o.hair?'#4b3524':['#4b3524','#54697a','#5b6147'][seed%3]),'skin'],{n:12});ball([x+.0062,y,z-.001*s],[.001,.0024,.0024],['#0d0b0a','skin'],{n:8})
    tube([[x-.002,y+.0005,z-.0145*s],[x+.0052,y+.0072,z-.004*s],[x+.0035,y+.007,z+.006*s],[x-.005,y+.0005,z+.0155*s]],[.002,.0029,.0029,.002],lid,{n:7});tube([[x-.001,y-.001,z-.0135*s],[x+.004,y-.0068,z],[x-.005,y-.001,z+.0145*s]],[.0016,.0019,.0016],lid,{n:6})
    tube([[surface(.034,.012*s)+.001,.0335,.012*s],[surface(.039,.03*s)+.002,.0395,.03*s],[surface(.035,.047*s)+.001,.035,.047*s]],[[.0035,.0035],[.0042,.004],[.002,.0025]],hair,{n:7})
    // Ear with its rim
    tube([[.004,-.022,.069*s],[-.004,-.01,.08*s],[-.016,.016,.086*s],[-.008,.033,.082*s],[.005,.026,.076*s],[.008,.006,.073*s]],[.006,.0055,.005,.005,.0045,.004],skin,{n:7});ball([-.002,.006,.075*s],[.012,.02,.006],lid,{n:10})
    ball([surface(-.023,.0095*s)-.002,-.0255,.0085*s],[.0045,.0024,.0035],['#5d3a2c','skin'],{n:7})
  }
  tube([-1,-.45,0,.45,1].map(s=>[surface(-.045,.021*s)+(s?.0004:-.0003),-.0465+(Math.abs(s)===.45?.0022:0)-(Math.abs(s)===1?.003:0),.021*s]),[.0012,.0027,.0024,.0027,.0012],lip,{n:7});tube([-1,0,1].map(s=>[surface(-.057,.018*s)+.0002,-.0565+Math.abs(s)*.006,.018*s]),[.0012,.0035,.0012],lip,{n:7})
  const strand=(y,a)=>.0016*Math.sin(a*46+Math.sin(y*90)*2)+.0012*Math.sin(a*23+y*160)
  if(o.head!=='bare')loft(rings(range(-.075,.1,26),72,(y,a)=>{const q=Math.abs(a),in_=Math.max(step(.05,.07,y),step(1.42,1.62,q)*step(-.075+Math.max(0,q-2)*-.0,-.045,y));return -.009+in_*(.0155+strand(y,a))}),hair,{smooth:true})
  else loft(rings(range(-.08,.124,32),72,(y,a)=>{const q=Math.abs(a),in_=Math.max(step(.052,.074,y+.006*Math.sin(a*9)),step(1.3,1.55,q)*step(-.08,-.05,y));return -.009+in_*(.021+strand(y,a)*2)}),hair,{smooth:true})
  if(o.beard)loft(rings(range(-.128,-.012,36),64,(y,a,z)=>{const q=Math.abs(a),mouth=bell(y,-.051,.0085)*bell(z,0,.02),edge=step(-.03,-.044,y+(q>.75?-.03*step(.75,1.4,q):0)),in_=edge*(1-step(1.45,1.7,q))*(1-clamp(mouth*1.6));return -.008+in_*(.019+strand(y,a)*1.6+.008*step(-.08,-.12,y))}),hair,{smooth:true})
  if(o.beard)tube([[.055,-.105,0],[.072,-.135,0],[.068,-.165,0]],[[.036,.03],[.03,.024],[.008,.008]],hair,{n:16,steps:6,relief:(u,w)=>.002*Math.sin(w*9+u*14)})
  if(o.moustache)for(const s of [-1,1])for(let i=0;i<3;i++)tube([[surface(-.036,.003*s)+.003,-.034-i*.0025,.002*s],[surface(-.04,.017*s)+.0045-i*.0006,-.0375-i*.003,.017*s],[surface(-.045,.032*s)+.003,-.044+(o.moustache==='curl'?.01:-.003*i),.034*s]],[.0032,.0036,.0012],hair,{n:6})
}

/** A plate that lies on the head where cover(height, angle from the front, place to the side) is above a half, like the cheeks of a helmet. */
export const shell=(k,look,from,to,cover,out=.013)=>k.loft(rings(range(from,to,Math.round((to-from)/.0035)),110,(y,a,z)=>-.016+(out+.016)*step(.35,.65,cover(y,Math.abs(a),Math.abs(z)))),look,{smooth:true})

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
    if(kind==='sandal'){
      part(-.003,skin);plate(low,low+.012,-.082,.198,.003,sole)
      for(let i=0;i<5;i++)ball([.183-i*i*.0035,low+.022,lean(.18)-side*(.028-i*.0155)*-1],[.018,.011,i===0?.0115:.0078],skin,{n:8})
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

const across=(x,y,h,w,n=14,p=.75)=>Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2,c=Math.cos(a),s=Math.sin(a);return [x,y+h*Math.sign(s)*Math.abs(s)**p,w*Math.sign(c)*Math.abs(c)**p]})
/** A blade with a ridge or a fuller, along x: rows of [place, half width, height of the middle line]. */
export const blade=(k,rows,thick,look=steel)=>k.loft(rows.map(([x,w,y=0])=>[[x,y+w,0],[x,y+w*.25,thick],[x,y-w*.25,thick],[x,y-w,0],[x,y-w*.25,-thick],[x,y+w*.25,-thick]]),look)
/** The point of a spear on its socket, from x on. */
export const point=(k,x,long,wide,look=steel)=>{k.bar([x-.07,0,0],[x+.02,0,0],wide*.42,look,wide*.3,10);blade(k,[[x,wide*.25],[x+long*.12,wide*.6],[x+long*.32,wide],[x+long*.6,wide*.72],[x+long*.86,wide*.3],[x+long,.0008]],wide*.24,look)}

/** A musket or rifle, lying along x with its wrist at the origin and the barrel above. */
export function firearm(k,{long,butt=.36,barrel=gun,wood=walnut,flint=false,bands=2,bayonet=0,kind='sword',cover=true,sling=false,magazine=0,stockTo=.9}){
  const {loft,bar,tube,box,ball,turned,ring}=k,end=long-butt,fore=end*stockTo
  loft([across(-butt,-.052,.062,.021),across(-butt+.05,-.047,.056,.022),across(-butt*.6,-.03,.042,.02),across(-butt*.32,-.012,.026,.017),across(-.05,-.002,.0185,.0155),across(.02,-.003,.021,.017),across(.07,-.004,.024,.021),across(.16,-.004,.0235,.021),across(.24,-.003,.019,.018),across(fore*.7,0,.0165,.0165),across(fore,.002,.013,.014)],wood,{smooth:true})
  loft([across(-butt-.006,-.052,.063,.0215),across(-butt+.004,-.052,.0635,.022)],flint?brass:steel)
  bar([.03,.0135,0],[end,.0135,0],flint?.0125:.0118,barrel,.009,14);bar([end-.001,.0135,0],[end+.0015,.0135,0],.0055,['#0b0b0c','rubber'],.0055,10)
  if(!flint&&cover)loft([across(.17,.012,.0165,.017,12,1),across(fore*.82,.012,.0145,.015,12,1)],wood)
  for(let i=0;i<bands;i++){const x=.3+(fore-.33)*(bands===1?1:i/(bands-1));loft([across(x-.008,.004,.0215-i*.001,.0195-i*.001,14,1),across(x+.008,.004,.021-i*.001,.019-i*.001,14,1)],flint&&barrel[0]!==gun[0]?barrel:flint?brass:gun)}
  // Trigger and its guard
  tube([[-.035,-.017,0],[-.02,-.045,0],[.02,-.047,0],[.045,-.022,0]],[[.005,.002],[.006,.002],[.006,.002],[.005,.002]],flint?brass:gun,{n:6});tube([[.008,-.018,0],[.004,-.03,0],[.01,-.04,0]],[.003,.0025,.002],gun,{n:5})
  if(flint){
    box([.045,.0,.0195],[.13,.026,.005],steel);tube([[.02,.006,.024],[.012,.03,.025],[.03,.046,.024],[.044,.038,.023]],[.006,.006,.0055,.004],steel,{n:7});box([.05,.037,.022],[.014,.007,.012],['#6b6459','iron']);tube([[.078,.012,.023],[.07,.03,.023],[.075,.045,.022]],[[.008,.003],[.008,.003],[.006,.003]],steel,{n:6,across:[0,0,1]});box([.068,.01,.026],[.026,.008,.012],brass)
    bar([.2,-.0195,0],[end-.03,-.009,0],.0042,steel,.0036,7);ball([end-.03,.0265,0],[.007,.004,.002],brass,{n:6})
  }else{
    // Bolt, magazine and sights
    bar([-.045,.0165,0],[.13,.0165,0],.0145,gun,.0145,12);bar([-.062,.0165,0],[-.045,.0165,0],.009,steel,.012,10);tube([[.0,.0165,.012],[.0,.008,.036],[.004,-.012,.044]],[.0042,.0042,.0042],steel,{n:7});ball([.005,-.017,.045],.0085,steel,{n:9})
    if(magazine)k.pad([.075,-.02-magazine/2,0],[.072,magazine,.024],gun,[],.004)
    box([.21,.031,0],[.045,.008,.013],gun);box([.224,.038,0],[.004,.01,.012],gun);box([end-.02,.03,0],[.01,.015,.003],gun);bar([fore-.02,-.004,0],[end-.03,-.001,0],.003,steel,.003,6)
  }
  if(sling)tube([[-butt*.62,-.075,0],[-.03,-.075,0],[.17,-.055,0],[.36,-.018,0]],[[.012,.002],[.013,.002],[.013,.002],[.011,.002]],hide,{n:6,across:[0,0,1]})
  if(bayonet&&kind==='socket'){bar([end-.075,.0135,0],[end-.005,.0135,0],.0145,steel,.0145,12);tube([[end-.03,.0135,.012],[end-.015,.0135,.03],[end+.02,.012,.034]],[.006,.0055,.006],steel,{n:7});k.at([0,.012,.034],[Math.PI/2,0,0],()=>blade(k,[[end+.015,.007],[end+.05,.0115],[end+bayonet*.75,.0075],[end+bayonet,.0006]],.004))}
  else if(bayonet){bar([end-.1,-.012,0],[end+.012,-.012,0],.0115,kind==='brass'?brass:walnut,.011,10);box([end+.012,.0,0],[.008,.05,.014],kind==='brass'?brass:steel);k.at([0,-.012,0],[],()=>blade(k,kind==='needle'?[[end+.016,.007],[end+bayonet*.8,.0055],[end+bayonet,.0006]]:[[end+.016,.0115],[end+bayonet*.8,.0105],[end+bayonet,.0008]],.0035))}
}
