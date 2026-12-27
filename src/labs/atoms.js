import {arrow,disc,ink,lightColour,line,num,say} from './bench.js'

// Experiments that showed what atoms are made of and how they behave, in the order of time. src/scienceLabs.js lists them.
const TAU=2*Math.PI,KB=1.380649e-23,E0=1.602177e-19,ME=9.10938e-31,H=6.62607e-34,C=299792458
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
const bell=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(TAU*Math.random())
const high=v=>String(v).replace(/./g,d=>({'-':'⁻',0:'⁰',1:'¹',2:'²',3:'³',4:'⁴',5:'⁵',6:'⁶',7:'⁷',8:'⁸',9:'⁹'})[d])
/** A number with a power of ten, for the very large and very small. */
const power=(v,digits=2)=>{let e=Math.floor(Math.log10(Math.abs(v))),m=v/10**e;if(+m.toFixed(digits)>=10){m/=10;e++}return num(m,digits)+' · 10'+high(e)}
const glow=(c,x,y,r,colour)=>{c.fillStyle=colour;c.globalAlpha=.18;disc(c,x,y,r*2.4);c.globalAlpha=1;disc(c,x,y,r)}
/** A plate or block of metal. */
const metal=(c,x,y,w,h)=>{const g=w>h?c.createLinearGradient(0,y,0,y+h):c.createLinearGradient(x,0,x+w,0);g.addColorStop(0,'#c9d6d8');g.addColorStop(1,'#5b6b70');c.fillStyle=g;c.beginPath();c.roundRect(x,y,w,h,Math.min(w,h)*.25);c.fill()}
const words=(c,text,x,y,colour=ink.soft,align='left')=>{c.fillStyle=colour;c.textAlign=align;c.fillText(text,x,y);c.textAlign='left'}

/** Maxwell: a wave of electricity and magnetism. */
export function wave(b){
  let long=Math.log10(5.5e-7),time=0,matter='air'
  const slow={air:1,water:1.333,glass:1.52}
  const kinds=[[1e-11,'Gamma rays','Gammastrahlen'],[1e-8,'X-rays','Röntgenstrahlen'],[3.8e-7,'Ultraviolet','Ultraviolett'],[7.8e-7,'Visible light','Sichtbares Licht'],[1e-3,'Infrared, felt as warmth','Infrarot, spürbar als Wärme'],[1,'Microwaves','Mikrowellen'],[1/0,'Radio waves','Radiowellen']]
  const redraw=b.sheet((c,w,h)=>{
    const y=h*.47,x0=w*.06,len=w*.88,size=Math.min(h*.29,130),n=slow[matter],waves=(3.1-long*.17)*n,at=x=>Math.sin(TAU*(x*waves-time*.55)),nm=10**long*1e9,seen=nm>=380&&nm<=780
    // The magnetic part swings towards the reader, drawn aslant
    const e=x=>[x0+x*len,y-at(x)*size],m=x=>[x0+x*len-at(x)*size*.5,y+at(x)*size*.36]
    const sheet=(f,colour)=>{
      c.beginPath();c.moveTo(x0,y);for(let i=0;i<=240;i++)c.lineTo(...f(i/240));c.lineTo(x0+len,y);c.closePath();c.fillStyle=colour+'22';c.fill()
      c.strokeStyle=colour+'88';c.lineWidth=1.2;for(let i=0;i<=60;i++){const [px,py]=f(i/60);line(c,[x0+i/60*len,y],[px,py])}
      c.strokeStyle=colour;c.lineWidth=2.6;c.beginPath();for(let i=0;i<=240;i++)c.lineTo(...f(i/240));c.stroke()
    }
    sheet(m,'#5cc8ff');c.strokeStyle=ink.line;c.lineWidth=1.4;arrow(c,x0-w*.03,y,x0+len+w*.035,y);sheet(e,seen?lightColour(nm).replace(/rgb\((\d+),(\d+),(\d+)\)/,(_,...v)=>'#'+v.slice(0,3).map(q=>Math.max(40,+q).toString(16).padStart(2,'0')).join('')):'#ffd166')
    words(c,say('Electric field','Elektrisches Feld'),x0,y-size-12,ink.text);words(c,say('Magnetic field','Magnetisches Feld'),x0+len,y-size-12,ink.cool,'right')
    // Where this wave stands among all others
    const bar=h-34,from=-12,to=3,px=v=>x0+(v-from)/(to-from)*len
    for(const [i,[end]] of kinds.entries()){const a=i?Math.log10(kinds[i-1][0]):from,z=Math.min(to,Math.log10(end));if(i===3){for(let v=a;v<z;v+=.004){c.fillStyle=lightColour(10**v*1e9);c.fillRect(px(v),bar,px(.004)-px(0)+.6,10)}}else{c.fillStyle=i%2?'#33474e':'#26383e';c.fillRect(px(a),bar,px(z)-px(a)-1,10)}}
    c.fillStyle='#fff';c.beginPath();c.moveTo(px(long),bar-3);c.lineTo(px(long)-6,bar-13);c.lineTo(px(long)+6,bar-13);c.fill()
    words(c,'1 pm',x0,h-8);words(c,'1 km',x0+len,h-8,ink.soft,'right')
  })
  const kind=b.reading(say('Called','Heißt')),beats=b.reading(say('Swings per second','Schwingungen je Sekunde')),speed=b.reading(say('Speed','Geschwindigkeit'))
  const size=v=>{const m=10**v;for(const [k,u] of [[1e3,'km'],[1,'m'],[1e-2,'cm'],[1e-3,'mm'],[1e-6,'µm'],[1e-9,'nm'],[1e-12,'pm']])if(m>=k*.9995)return num(m/k,m/k<10?1:0)+' '+u;return num(m*1e12,1)+' pm'}
  const show=()=>{
    const [,en,de]=kinds.find(([end])=>10**long<end);kind(say(en,de));beats(power(C/10**long,1)+' Hz');speed(num(C/slow[matter]/1000)+' km/s')
    b.tell(matter==='air'?say('From two numbers measured with wires and magnets Maxwell calculated how fast such a wave must be: as fast as light. So light is one of them, and others of any length had to exist.','Aus zwei Zahlen, gemessen mit Drähten und Magneten, berechnete Maxwell, wie schnell eine solche Welle sein muss: so schnell wie das Licht. Also ist Licht eine davon, und es musste andere jeder Länge geben.')
      :say('In matter the wave is slower and shorter, but it swings as often as before. That is why a lens can bend light. The number holds for visible light.','In Stoff ist die Welle langsamer und kürzer, schwingt aber so oft wie vorher. Darum kann eine Linse Licht brechen. Die Zahl gilt für sichtbares Licht.'));redraw()
  }
  b.slider(say('Length of one wave','Länge einer Welle'),{min:-12,max:3,step:.01,value:long,show:size},v=>{long=v;show()})
  b.choice(say('Runs through','Läuft durch'),[['air',say('Empty space','Leerer Raum')],['water',say('Water','Wasser')],['glass',say('Glass','Glas')]],matter,v=>{matter=v;show()})
  b.clock(dt=>{time+=dt;redraw()});show()
}

/** Maxwell: how the speeds of molecules are spread, and his demon at a door. */
export function gas(b){
  const kinds={helium:[4.0026,'#ffd166',.0085],nitrogen:[28.01,'#5cc8ff',.0125],xenon:[131.3,'#c49bff',.017]},N=190,BINS=36,TOP=3000
  let kind='nitrogen',heat=300,start='equal',all=[],counts=[],passed=0,time=0
  const rms=()=>Math.sqrt(3*KB*heat/(kinds[kind][0]*1.66054e-27)),likely=v=>{const a=kinds[kind][0]*1.66054e-27/(2*KB*heat);return 4*Math.PI*(a/Math.PI)**1.5*v*v*Math.exp(-a*v*v)}
  const fill=()=>{
    const v=rms();time=0;passed=0;counts=Array(BINS).fill(0)
    all=Array.from({length:N},()=>{const p={x:.02+.96*Math.random(),y:.02+.96*Math.random(),rest:0};const u=2*Math.random()-1,a=TAU*Math.random(),s=Math.sqrt(1-u*u),q=start==='equal'?v:v*Math.sqrt((bell()**2+bell()**2+bell()**2)/3);p.v=[q*s*Math.cos(a),q*s*Math.sin(a),q*u];return p})
  }
  const quick=p=>Math.hypot(...p.v)
  // Positions are in halves of the box, 1 wide; speeds are drawn much slowed
  const step=dt=>{
    const slow=dt*3.4e-4,r=kinds[kind][2]*1.7;time+=dt
    for(const p of all){
      const old=p.x;p.x+=p.v[0]*slow;p.y+=p.v[1]*slow*1.6;p.rest-=dt
      if(p.x<.01||p.x>.99){p.v[0]=Math.abs(p.v[0])*(p.x<.5?1:-1);p.x=clamp(p.x,.01,.99)}
      if(p.y<.015||p.y>.985){p.v[1]=Math.abs(p.v[1])*(p.y<.5?1:-1);p.y=clamp(p.y,.015,.985)}
      if(start==='demon'&&(old<.5)!==(p.x<.5)){
        // The demon lets fast ones to the right and slow ones to the left
        const right=p.x>=.5,through=p.y>.34&&p.y<.66&&(quick(p)>rms()*.92)===right
        if(through)passed++;else{p.x=old;p.v[0]*=-1}
      }
    }
    // Two that meet part in a new direction and share their energy: this alone makes the curve
    for(let i=0;i<N;i++)for(let j=i+1;j<N;j++){
      const p=all[i],q=all[j]
      if(p.rest>0||q.rest>0||Math.abs(p.x-q.x)>r||Math.abs(p.y-q.y)>r*1.6||start==='demon'&&(p.x<.5)!==(q.x<.5))continue
      const u=2*Math.random()-1,a=TAU*Math.random(),s=Math.sqrt(1-u*u),n=[s*Math.cos(a),s*Math.sin(a),u],k=n.reduce((sum,e,i)=>sum+e*(p.v[i]-q.v[i]),0)
      for(let i=0;i<3;i++){p.v[i]-=k*n[i];q.v[i]+=k*n[i]}
      p.rest=q.rest=.12
    }
    const fresh=Array(BINS).fill(0);for(const p of all)fresh[Math.min(BINS-1,Math.floor(quick(p)/TOP*BINS))]++
    const keep=Math.exp(-dt/.9);counts=counts.map((old,i)=>time<.1?fresh[i]:old*keep+fresh[i]*(1-keep))
  }
  const warmth=side=>{const own=all.filter(p=>(p.x>=.5)===side);return own.length?own.reduce((sum,p)=>sum+quick(p)**2,0)/own.length*kinds[kind][0]*1.66054e-27/3/KB:0}
  const redraw=b.sheet((c,w,h)=>{
    const wide=w>560,bw=wide?w*.5:w-24,bh=wide?h-44:h*.5,x0=12,y0=wide?22:12,[,colour,r]=kinds[kind],size=Math.max(2.2,r*bw*.42),v0=rms()
    c.strokeStyle=ink.line;c.lineWidth=2;c.strokeRect(x0,y0,bw,bh)
    if(start==='demon'){metal(c,x0+bw/2-3,y0,6,bh*.34);metal(c,x0+bw/2-3,y0+bh*.66,6,bh*.34);c.strokeStyle='#ff8f5c';c.setLineDash([3,4]);line(c,[x0+bw/2,y0+bh*.34],[x0+bw/2,y0+bh*.66]);c.setLineDash([])}
    for(const p of all){const q=quick(p)/v0;c.fillStyle=start==='demon'?(q>.92?'#ff8f5c':'#5cc8ff'):colour;c.globalAlpha=clamp(.35+.5*q,.35,1);disc(c,x0+p.x*bw,y0+p.y*bh,size)}
    c.globalAlpha=1
    const gx=wide?x0+bw+34:20,gw=w-gx-14,gy=wide?h-46:h-26,gh=wide?h*.68:h*.3,top=N*TOP/BINS*Math.max(likely(v0*Math.sqrt(2/3))*1.35,.0011),x=v=>gx+v/TOP*gw,y=n=>gy-Math.min(1.05,n/top)*gh
    c.fillStyle=colour+'66';counts.forEach((n,i)=>c.fillRect(x(i*TOP/BINS)+.5,y(n),gw/BINS-1,gy-y(n)))
    if(start!=='demon'){c.strokeStyle='#fff';c.lineWidth=2.2;c.beginPath();for(let v=0;v<=TOP;v+=20)c.lineTo(x(v),y(likely(v)*N*TOP/BINS));c.stroke()}
    c.strokeStyle=ink.line;c.lineWidth=1.2;line(c,[gx,gy],[gx+gw,gy]);c.font='12px Inter Variable,Inter,sans-serif'
    for(const v of [0,1000,2000,3000])words(c,num(v),x(v),gy+16,ink.soft,v===3000?'right':v?'center':'left')
    if(wide)words(c,say('Speed in metres a second','Geschwindigkeit in Metern je Sekunde'),gx+gw,gy+33,ink.soft,'right')
    words(c,say('How many are how fast','Wie viele sind wie schnell'),wide?gx:w-14,gy-gh-(wide?14:4)+(wide?0:14),ink.text,wide?'left':'right')
  })
  const mean=b.reading(say('Mean speed','Mittlere Geschwindigkeit')),left=b.reading(say('Left half','Linke Hälfte')),right=b.reading(say('Right half','Rechte Hälfte'))
  const show=()=>{
    fill();b.tell(start==='demon'?say('Maxwell’s demon of 1867 opens a door for fast molecules to one side and for slow ones to the other. One half grows hot, the other cold, without work. Why it cannot work: the demon must remember what it saw, and forgetting costs energy.','Maxwells Dämon von 1867 öffnet eine Tür, nach rechts für schnelle, nach links für langsame Moleküle. Eine Hälfte wird heiß, die andere kalt, ohne Arbeit. Warum das nicht geht: Der Dämon muss sich merken, was er sah, und das Vergessen kostet Energie.')
      :start==='equal'?say('All start equally fast. After a few collisions the speeds spread out, and always in the same way: along the white curve that Maxwell calculated in 1859.','Alle starten gleich schnell. Nach wenigen Stößen verteilen sich die Geschwindigkeiten, und zwar immer gleich: entlang der weißen Kurve, die Maxwell 1859 berechnete.')
      :say('No molecule keeps its speed, but the shape stays. Heavy ones are slower, warm ones faster. The fastest helium escapes from the air into space.','Kein Molekül behält seine Geschwindigkeit, doch die Form bleibt. Schwere sind langsamer, warme schneller. Das schnellste Helium entkommt aus der Luft ins All.'));redraw()
  }
  b.slider(say('Temperature','Temperatur'),{min:100,max:600,step:10,value:heat,show:v=>num(v-273.15)+' °C'},v=>{const k=Math.sqrt(v/heat);heat=v;for(const p of all)p.v=p.v.map(e=>e*k)})
  b.choice(say('Gas','Gas'),[['helium','Helium'],['nitrogen',say('Nitrogen','Stickstoff')],['xenon','Xenon']],kind,v=>{kind=v;show()})
  b.choice(say('Beginning','Anfang'),[['equal',say('All equally fast','Alle gleich schnell')],['mixed',say('Well mixed','Gut gemischt')],['demon',say('Maxwell’s demon','Maxwells Dämon')]],start,v=>{start=v;show()})
  b.clock(dt=>{step(dt);redraw();mean(num(all.reduce((s,p)=>s+quick(p),0)/N)+' m/s');left(num(warmth(false)-273.15)+' °C');right(num(warmth(true)-273.15)+' °C')});show()
  mean(num(all.reduce((s,p)=>s+quick(p),0)/N)+' m/s');left(num(warmth(false)-273.15)+' °C');right(num(warmth(true)-273.15)+' °C')
}

/** Perrin: grains in water tremble, and their steps count the molecules. */
export function brown(b){
  const M=60,STEP=30
  let size=.5,heat=20,grains,past=0,wait=0,sum=0
  const thick=()=>2.414e-5*10**(247.8/(heat+273.15-140)),spread=()=>8.314*(heat+273.15)/6.02214e23/(6*Math.PI*thick()*size*1e-6)
  const fresh=()=>{grains=Array.from({length:M},(_,i)=>({x:i?(Math.random()-.5)*110:0,y:i?(Math.random()-.5)*60:0,way:[]}));for(const g of grains)g.way.push([g.x,g.y]);past=0;sum=0}
  const redraw=b.sheet((c,w,h)=>{
    const k=w/110,at=([x,y])=>[w/2+x*k,h/2+y*k]
    // Molecules are far too small to be seen; these dots only stand for them
    c.fillStyle='#5cc8ff2e';for(let i=0;i<260;i++){const q=Math.sin(i*91.7)*1e4,p=Math.sin(i*47.3)*1e4;disc(c,(q-Math.floor(q))*w+bell()*1.2,(p-Math.floor(p))*h+bell()*1.2,1.8)}
    c.lineWidth=1;c.strokeStyle='#8fa5a840';for(const g of grains.slice(1)){line(c,...g.way.slice(-7).map(at));c.fillStyle='#d9a94a88';disc(c,...at([g.x,g.y]),Math.max(2.4,size*k*.8))}
    const one=grains[0];c.strokeStyle=ink.sun;c.lineWidth=1.8;line(c,...one.way.map(at));c.fillStyle='#fff';for(const p of one.way)disc(c,...at(p),1.9);glow(c,...at([one.x,one.y]),Math.max(4,size*k*1.1),'#ffd166')
    c.strokeStyle=ink.soft;c.lineWidth=2;line(c,[14,h-16],[14+10*k,h-16]);words(c,say('10 thousandths of a millimetre','10 Tausendstel Millimeter'),22+10*k,h-12)
  })
  const time=b.reading(say('Watched for','Beobachtet')),far=b.reading(say('Mean step in 30 s','Mittlerer Schritt in 30 s')),count=b.reading(say('Molecules in 1 mol, from these steps','Moleküle in 1 mol, aus diesen Schritten'))
  const tell=()=>{
    const mean=sum/M/(past||1),known=past>0
    time(num(past*STEP/60,past%2?1:0)+' min');far(known?num(Math.sqrt(mean),1)+' µm':'…');count(known?power(8.314*(heat+273.15)/(6*Math.PI*thick()*size*1e-6)*4*STEP/(mean*1e-12),2):'…')
  }
  const show=()=>{fresh();tell();b.tell(say('Every 30 seconds Perrin marked where a grain of resin lay and joined the dots. The grain goes nowhere in particular, but the longer it is watched, the farther it gets. Einstein had calculated how far. The steps give the number of molecules, today 6.022 · 10²³.','Alle 30 Sekunden markierte Perrin, wo ein Harzkorn lag, und verband die Punkte. Das Korn will nirgendwo hin, doch je länger man zusieht, desto weiter kommt es. Einstein hatte berechnet, wie weit. Aus den Schritten folgt die Zahl der Moleküle, heute 6,022 · 10²³.'));redraw()}
  const step=()=>{
    const s=Math.sqrt(2*spread()*STEP)*1e6
    for(const g of grains){const dx=bell()*s,dy=bell()*s;sum+=dx*dx+dy*dy;g.x+=dx;g.y+=dy;if(Math.abs(g.x)>54||Math.abs(g.y)>30){g.x=clamp(g.x,-54,54)*.3;g.y=clamp(g.y,-30,30)*.3;g.way=[]}g.way.push([g.x,g.y]);if(g.way.length>90)g.way.shift()}
    past++;tell()
  }
  b.slider(say('Radius of the grains','Radius der Körner'),{min:.2,max:1.5,step:.05,value:size,show:v=>num(v,2)+' µm'},v=>{size=v;show()})
  b.slider(say('Water','Wasser'),{min:5,max:80,value:heat,show:v=>num(v)+' °C'},v=>{heat=v;show()})
  b.button(say('Another grain','Anderes Korn'),show)
  b.clock(dt=>{wait+=dt;while(wait>.16){wait-=.16;step()}redraw()});show();for(let i=0;i<16;i++)step()
}

/** Thomson: a ray in an empty tube, bent by plates and a magnet. */
export function cathode(b){
  let push=2.5,volts=120,field=0
  const GAP=.015,LONG=.05,REST=.2
  const path=()=>{
    const v=Math.sqrt(2*E0*push*1000/ME),a=E0/ME*(volts/GAP-v*field/1000),t=LONG/v,out=[[0,0]]
    for(let i=1;i<=20;i++){const s=t*i/20;out.push([LONG*i/20,.5*a*s*s])}
    const y=out[20][1],slope=a*t/v,hit=out.find(([,y])=>Math.abs(y)>GAP/2);return {v,out,hit,end:y+slope*REST,slope}
  }
  const redraw=b.sheet((c,w,h)=>{
    const {out,hit,end}=path(),y0=h*.5,x0=w*.3,k=w*.62/(LONG+REST),ky=k*1.15,at=([x,y])=>[x0+x*k,y0-y*ky],R=Math.min(h*.4,w*.2),sx=x0+(LONG+REST)*k
    // The tube of glass
    c.beginPath();c.moveTo(w*.03,y0-26);c.lineTo(sx-w*.22,y0-26);c.quadraticCurveTo(sx-w*.1,y0-R,sx-10,y0-R);c.quadraticCurveTo(sx+16,y0,sx-10,y0+R);c.quadraticCurveTo(sx-w*.1,y0+R,sx-w*.22,y0+26);c.lineTo(w*.03,y0+26);c.quadraticCurveTo(w*.012,y0,w*.03,y0-26);c.closePath()
    const g=c.createLinearGradient(0,y0-R,0,y0+R);g.addColorStop(0,'#bfe3ec30');g.addColorStop(.5,'#bfe3ec0a');g.addColorStop(1,'#bfe3ec22');c.fillStyle=g;c.fill();c.strokeStyle='#bfe3ec99';c.lineWidth=1.6;c.stroke()
    metal(c,w*.05,y0-13,5,26);for(const x of [.17,.21]){metal(c,w*x,y0-20,7,16);metal(c,w*x,y0+4,7,16)}
    const plate=GAP/2*ky;metal(c,x0,y0-plate-6,LONG*k,6);metal(c,x0,y0+plate,LONG*k,6)
    if(volts){words(c,volts>0?'+':'−',x0+LONG*k/2,y0-plate-12,'#ff8f5c','center');words(c,volts>0?'−':'+',x0+LONG*k/2,y0+plate+20,'#5cc8ff','center')}
    if(field){c.strokeStyle='#7fdc8a88';c.lineWidth=1.4;const n=Math.round(1+Math.abs(field)*2.2);for(let i=0;i<n*2;i++){const x=x0+LONG*k*((i%n)+.5)/n,y=y0+(i<n?-1:1)*plate*.55;c.beginPath();c.arc(x,y,4.5,0,TAU);c.stroke();if(field>0){line(c,[x-3,y-3],[x+3,y+3]);line(c,[x-3,y+3],[x+3,y-3])}else{c.fillStyle='#7fdc8a';disc(c,x,y,1.6)}}}
    const way=hit?out.slice(0,out.indexOf(hit)+1):[...out,[LONG+REST,clamp(end,-R/ky,R/ky)]],ray=[[w*.05+5,y0],...way.map(at)]
    c.strokeStyle='#7fffb033';c.lineWidth=9;line(c,...ray);c.strokeStyle='#8dffbd';c.lineWidth=2.4;line(c,...ray)
    if(!hit&&Math.abs(end)<R/ky)glow(c,...at([LONG+REST,end]),5,'#8dffbd')
    c.strokeStyle=ink.line;c.lineWidth=1;for(let mm=-60;mm<=60;mm+=10){const y=y0-mm/1000*ky;if(Math.abs(y-y0)<R*.9)line(c,[sx-18,y],[sx-(mm%50?12:7),y])}
    words(c,say('Cathode','Kathode'),w*.03,y0+46);words(c,say('Plates','Platten'),x0+LONG*k/2,y0+plate+38,ink.soft,'center');words(c,say('Screen','Schirm'),sx-6,y0-R-9,ink.soft,'right')
  })
  const speed=b.reading(say('Speed of the ray','Tempo des Strahls')),shift=b.reading(say('Spot on the screen','Fleck auf dem Schirm')),ratio=b.reading(say('Charge ÷ mass','Ladung ÷ Masse'))
  const show=()=>{
    const {v,end,hit}=path(),even=Math.abs(end)<.0008&&volts&&field
    speed(num(v/1e6,1)+' · 10⁶ m/s');shift(hit?say('hits a plate','trifft eine Platte'):num(end*1000,1).replace('-','−')+' mm')
    // With both forces equal, speed is E/B, and the known push gives the ratio
    ratio(even?power((volts/GAP/(field/1000))**2/(2*push*1000),2)+' C/kg':say('first balance the ray','erst den Strahl ausgleichen'))
    b.tell(even?say('Both forces are equal. Now the speed is known, and with it the ratio of charge to mass: about 1,800 times that of hydrogen, whatever metal or gas is in the tube. Every atom holds these light particles.','Beide Kräfte sind gleich. Jetzt kennt man das Tempo und damit das Verhältnis von Ladung zu Masse: rund 1800-mal so groß wie beim Wasserstoff, ganz gleich, welches Metall oder Gas in der Röhre ist. Jedes Atom enthält diese leichten Teilchen.')
      :say('The ray bends towards the positive plate, so it carries negative charge. Switch on the magnet and turn it up until the ray runs straight again.','Der Strahl biegt sich zur positiven Platte, also ist er negativ geladen. Schalte den Magneten ein und dreh ihn auf, bis der Strahl wieder gerade läuft.'));redraw()
  }
  b.slider(say('Voltage on the plates','Spannung an den Platten'),{min:-200,max:200,step:5,value:volts,show:v=>num(v)+' V'},v=>{volts=v;show()})
  const magnet=b.slider(say('Magnet','Magnet'),{min:-1,max:1,step:.005,value:field,show:v=>num(v,3)+' mT'},v=>{field=v;show()})
  b.slider(say('Voltage that drives the ray','Spannung, die den Strahl treibt'),{min:1,max:6,step:.1,value:push,show:v=>num(v,1)+' kV'},v=>{push=v;show()})
  b.button(say('Balance both','Beide ausgleichen'),()=>{if(!volts)return;field=clamp(Math.round(volts/GAP/Math.sqrt(2*E0*push*1000/ME)*1e3/.005)*.005,-1,1);magnet.value=field;show()});show()
}

/** Becquerel, the Curies, Rutherford: chance with a law. */
export function decay(b){
  const kinds={radon:['Radon-222',3.82,['days','Tage'],2],iodine:[say('Iodine-131','Jod-131'),8.02,['days','Tage'],2],carbon:[say('Carbon-14','Kohlenstoff-14'),5700,['years','Jahre'],0],uranium:[say('Uranium-238','Uran-238'),4.47,['billion years','Mrd. Jahre'],2]},N=400
  let kind='radon',time=0,atoms,curve,on=true
  const fresh=()=>{time=0;atoms=new Float32Array(N).fill(-1);curve=[[0,N]];on=true}
  const redraw=b.sheet((c,w,h)=>{
    const wide=w>560,side=wide?Math.min(h-40,w*.42):Math.min(h*.52,w-30),x0=wide?24:(w-side)/2,y0=wide?(h-side)/2:10,cell=side/20
    for(let i=0;i<N;i++){const x=x0+(i%20+.5)*cell,y=y0+(Math.floor(i/20)+.5)*cell,age=atoms[i]<0?-1:time-atoms[i];if(age>=0&&age<.12){c.fillStyle='#fff';c.globalAlpha=1-age/.12;disc(c,x,y,cell*.75);c.globalAlpha=1}c.fillStyle=age<0?'#ffd166':'#34474d';disc(c,x,y,cell*(age<0?.36:.24))}
    const gx=wide?x0+side+52:40,gw=w-gx-18,gy=h-(wide?40:24),gh=wide?h-84:h-side-60,x=t=>gx+t/6*gw,y=n=>gy-n/N*gh
    c.lineWidth=1;c.font='12px Inter Variable,Inter,sans-serif';for(let i=0;i<=6;i++){c.strokeStyle=ink.grid;line(c,[x(i),gy],[x(i),gy-gh]);words(c,num(i),x(i),gy+15,ink.soft,'center')}
    for(const n of [N,N/2,N/4]){c.strokeStyle=ink.grid;line(c,[gx,y(n)],[gx+gw,y(n)]);words(c,num(n),gx-6,y(n)+4,ink.soft,'right')}
    c.strokeStyle='#ffffff88';c.setLineDash([5,5]);c.beginPath();for(let t=0;t<=6;t+=.05)c.lineTo(x(t),y(N*2**-t));c.stroke();c.setLineDash([])
    c.strokeStyle='#ffd166';c.lineWidth=2.6;line(c,...curve.map(([t,n])=>[x(t),y(n)]));glow(c,x(curve.at(-1)[0]),y(curve.at(-1)[1]),4,'#ffd166')
    if(wide)words(c,say('Half-lives','Halbwertszeiten'),gx+gw,gy+31,ink.soft,'right')
  })
  const past=b.reading(say('Time','Zeit')),left=b.reading(say('Left of 400 atoms','Übrig von 400 Atomen')),law=b.reading(say('By the law','Nach dem Gesetz'))
  const tell=()=>{const [,half,unit,digits]=kinds[kind];past(num(time*half,digits)+' '+say(...unit));left(num(curve.at(-1)[1]));law(num(N*2**-time))}
  const show=()=>{fresh();tell();b.tell(say('Nobody can tell which atom breaks next, and nothing can hurry it. But of many atoms half are gone after a fixed time, then half of the rest. So radon tells of days, carbon of ancient camp fires and uranium of the age of the Earth.','Niemand kann sagen, welches Atom als nächstes zerfällt, und nichts kann es beschleunigen. Doch von vielen Atomen ist nach fester Zeit die Hälfte weg, dann die Hälfte vom Rest. So misst Radon Tage, Kohlenstoff alte Lagerfeuer und Uran das Alter der Erde.'));redraw()}
  b.choice(say('Substance','Stoff'),Object.entries(kinds).map(([id,[name]])=>[id,name]),kind,v=>{kind=v;show()})
  b.button(say('Once more','Noch einmal'),show)
  b.clock(dt=>{if(!on)return;const s=dt*.4,p=1-2**-s;time+=s;let n=0;for(let i=0;i<N;i++){if(atoms[i]<0&&Math.random()<p)atoms[i]=time;n+=atoms[i]<0}curve.push([time,n]);if(time>=6)on=false;tell();redraw()});show()
}

/** Einstein: light knocks electrons out of metal, grain by grain. */
export function photo(b){
  const metals={caesium:[2.1,say('Caesium','Cäsium'),'#d9c27a'],sodium:[2.36,say('Sodium','Natrium'),'#c9d6d8'],zinc:[4.3,say('Zinc','Zink'),'#9fb0b8']}
  let kind='sodium',nm=400,bright=5,stop=0,grains=[],free=[],wait=0,flow=0
  const own=()=>H*C/(nm*1e-9)/E0,rest=()=>own()-metals[kind][0]
  const redraw=b.sheet((c,w,h)=>{
    const wide=w>560,tw=wide?w*.62:w,y0=h*(wide?.5:.26),top=y0-h*(wide?.3:.17),tall=h*(wide?.6:.34),x0=tw*.17,x1=tw*.9,colour=nm<380?'#b9a2ff':lightColour(nm)
    c.strokeStyle='#bfe3ec77';c.lineWidth=1.6;c.beginPath();c.roundRect(x0-26,top-14,x1-x0+52,tall+28,30);c.stroke()
    c.fillStyle=metals[kind][2];c.fillRect(x0-8,top,9,tall);metal(c,x1,top,8,tall)
    if(stop){words(c,'+',x0-18,y0+5,'#ff8f5c','center');words(c,'−',x1+18,y0+5,'#5cc8ff','center')}
    // Grains of light come aslant from above
    for(const g of grains){const x=x0+(1-g.t)*tw*.46,y=top+g.y*tall-(1-g.t)*h*.3;c.strokeStyle=colour;c.lineWidth=2.2;c.beginPath();for(let i=0;i<=16;i++){const s=i/16-.5,q=Math.sin(i*1.1)*4*(1-4*s*s);c.lineTo(x+s*24+q*.55,y-s*16+q*.8)}c.stroke()}
    for(const e of free)glow(c,x0+e.x*(x1-x0),top+e.y*tall,3.2,'#5cc8ff')
    // Energy of the fastest against the frequency
    const gx=wide?tw+46:46,gw=w-gx-20,gy=wide?h-60:h-30,gh=wide?h*.62:h*.3,f=1239.84/nm/4.1357,x=v=>gx+v/1.6*gw,y=v=>gy-v/4.4*gh
    c.font='12px Inter Variable,Inter,sans-serif';c.lineWidth=1.2;c.strokeStyle=ink.line;line(c,[gx,gy-gh],[gx,gy],[gx+gw,gy]);for(const v of [0,2,4])words(c,num(v)+' eV',gx-6,y(v)+4,ink.soft,'right')
    for(const [id,[need,name]] of Object.entries(metals)){const a=need/4.1357,z=1.55;c.strokeStyle=id===kind?'#fff':'#5b6b70';c.lineWidth=id===kind?2:1.3;line(c,[x(a),y(0)],[x(z),y(4.1357*z-need)])}
    if(rest()>0){glow(c,x(f),y(rest()),4.5,colour)}else{c.strokeStyle=ink.warm;c.lineWidth=2;line(c,[x(f)-5,gy-5],[x(f)+5,gy+5]);line(c,[x(f)-5,gy+5],[x(f)+5,gy-5])}
    if(stop){c.strokeStyle='#5cc8ff';c.setLineDash([4,4]);line(c,[gx,y(stop)],[gx+gw,y(stop)]);c.setLineDash([])}
    words(c,say('Energy of the fastest electrons','Energie der schnellsten Elektronen'),gx-(wide?30:0),gy-gh-10,ink.text);words(c,say('Frequency of the light →','Frequenz des Lichts →'),gx+gw,gy+18,ink.soft,'right')
  })
  const grain=b.reading(say('One grain of light','Ein Lichtkorn')),fast=b.reading(say('Fastest electron','Schnellstes Elektron')),current=b.reading(say('Arriving','Ankommend'))
  const show=()=>{
    grain(num(own(),2)+' eV');fast(rest()>0?num(rest(),2)+' eV':say('none','keines'));flow=0
    b.tell(rest()<=0?say('No electron comes out, however bright the light is. A single grain is too weak, and two do not add up. A wave could not explain that.','Kein Elektron kommt heraus, wie hell das Licht auch ist. Ein einzelnes Korn ist zu schwach, und zwei zählen nicht zusammen. Mit einer Welle lässt sich das nicht erklären.')
      :stop>=rest()?say('The voltage turns back even the fastest. This stopping voltage gives their energy. It grows in a straight line with the frequency, for every metal at the same slope: Planck’s number.','Die Spannung lässt selbst die schnellsten umkehren. Diese Bremsspannung nennt ihre Energie. Sie wächst geradlinig mit der Frequenz, bei jedem Metall gleich steil: Das ist Plancks Zahl.')
      :say('Brighter light frees more electrons, but not faster ones. Only a shorter wavelength makes them faster. Raise the stopping voltage until none arrives.','Helleres Licht löst mehr Elektronen, aber keine schnelleren. Schneller werden sie nur durch kürzere Wellen. Erhöhe die Bremsspannung, bis keines mehr ankommt.'));redraw()
  }
  b.slider(say('Wavelength of the light','Wellenlänge des Lichts'),{min:220,max:700,step:5,value:nm,show:v=>num(v)+' nm'},v=>{nm=v;show()})
  b.slider(say('Brightness','Helligkeit'),{min:1,max:10,value:bright},v=>{bright=v;show()})
  b.slider(say('Stopping voltage','Bremsspannung'),{min:0,max:4,step:.05,value:stop,show:v=>num(v,2)+' V'},v=>{stop=v;show()})
  b.choice(say('Metal','Metall'),Object.entries(metals).map(([id,[,name]])=>[id,name]),kind,v=>{kind=v;show()})
  b.clock(dt=>{
    wait+=dt*bright*4;while(wait>1){wait--;grains.push({t:0,y:.12+.76*Math.random()})}
    for(const g of grains){g.t+=dt*1.1;if(g.t>=1&&rest()>0&&Math.random()<.8)free.push({x:0,y:g.y,v:Math.sqrt(rest()*(.25+.75*Math.random()))*.55})}
    grains=grains.filter(({t})=>t<1)
    // The field slows them evenly: with v² for the energy, stop volts are used up on the whole way
    let came=0;for(const e of free){e.v-=stop*.3025/2*dt;e.x+=e.v*dt;if(e.x>=1)came++}
    free=free.filter(({x})=>x<1&&x>=0);flow+=(came/dt-flow)*Math.min(1,dt/1.5);current(num(flow,1)+say(' a second',' je Sekunde'));redraw()
  });show()
}

/** Millikan: a drop of oil hangs between two plates. */
export function oildrop(b){
  const GAP=.006,DENSE=886,THICK=1.82e-5
  let volts=0,drop,found=[],y=.25
  const weight=()=>4/3*Math.PI*drop.r**3*DENSE*9.81,pace=()=>(weight()-drop.n*E0*volts/GAP)/(6*Math.PI*THICK*drop.r)
  const fresh=()=>{drop={r:(.62+.36*Math.random())*1e-6,n:1+Math.floor(Math.random()*6)};y=.2}
  const redraw=b.sheet((c,w,h)=>{
    const wide=w>560,tw=wide?w*.52:w,top=wide?h*.16:h*.1,tall=wide?h*.66:h*.46,x=tw/2,at=top+y*tall
    metal(c,tw*.1,top-12,tw*.8,12);metal(c,tw*.1,top+tall,tw*.8,12);c.fillStyle='#0e191d';c.fillRect(x-4,top-13,8,14)
    if(volts>0){words(c,'+',tw*.06,top-2,'#ff8f5c','center');words(c,'−',tw*.06,top+tall+11,'#5cc8ff','center');c.strokeStyle='#ffffff12';for(let i=0;i<9;i++){const px=tw*(.14+i*.09);arrow(c,px,top+8,px,top+tall-8,6)}}
    c.fillStyle='#d9c27a55';for(let i=0;i<14;i++)disc(c,x+Math.sin(i*7.3)*9*(i/14),top-22-i*3,1.3)
    c.strokeStyle='#ffffff30';c.lineWidth=1;for(let i=0;i<=6;i++)line(c,[x+34,top+tall*i/6],[x+(i%3?42:48),top+tall*i/6])
    const r=Math.max(6,drop.r*1.05e7),g=c.createRadialGradient(x-r*.35,at-r*.4,1,x,at,r);g.addColorStop(0,'#fff8dc');g.addColorStop(.5,'#ffd166');g.addColorStop(1,'#a9781f');c.fillStyle=g;disc(c,x,at,r)
    // Weight down, pull of the plates up
    const unit=Math.min(54,tall*.24),pull=drop.n*E0*volts/GAP/weight();c.lineWidth=2.4;c.strokeStyle='#ff8f5c';arrow(c,x,at+r+3,x,at+r+3+unit);if(pull>.03){c.strokeStyle='#5cc8ff';arrow(c,x,at-r-3,x,at-r-3-unit*Math.min(2.2,pull))}
    words(c,say('Weight','Gewicht'),x+10,at+r+unit*.8,'#ff8f5c');if(pull>.2)words(c,say('Charge','Ladung'),x+10,at-r-unit*Math.min(2.2,pull)*.7,'#5cc8ff')
    // Every measured charge as a dot over the multiples of the smallest one
    const gx=wide?tw+30:26,gw=w-gx-22,gy=wide?h*.78:h-24,gh=wide?h*.56:h*.2,px=q=>gx+q/11.6*gw
    c.font='12px Inter Variable,Inter,sans-serif';for(let n=1;n<=7;n++){c.strokeStyle='#ffd16630';line(c,[px(n*1.602),gy],[px(n*1.602),gy-gh]);words(c,n+' e',px(n*1.602),gy-gh-7,ink.soft,'center')}
    c.strokeStyle=ink.line;c.lineWidth=1.3;line(c,[gx,gy],[gx+gw,gy]);for(const v of [0,2,4,6,8,10])words(c,num(v),px(v),gy+16,ink.soft,'center')
    if(wide)words(c,say('Charge in 10⁻¹⁹ coulombs','Ladung in 10⁻¹⁹ Coulomb'),gx+gw,gy+34,ink.soft,'right')
    const piles={};for(const q of found){const pile=Math.round(q/.12),n=piles[pile]=(piles[pile]||0)+1;c.fillStyle='#5cc8ff';disc(c,px(q),gy-5-(n-1)*8,3.4)}
  })
  const speed=b.reading(say('It sinks with','Er sinkt mit')),charge=b.reading(say('Last charge','Letzte Ladung')),drops=b.reading(say('Measured','Gemessen'))
  const tell=()=>{const v=pace()*1000;speed(Math.abs(v)<.0006?say('hangs still','schwebt'):num(v,3).replace('-','−')+' mm/s');charge(found.length?num(found.at(-1),2)+' · 10⁻¹⁹ C':'—');drops(num(found.length))}
  const words2=()=>b.tell(found.length<6?say('Without voltage the drop sinks, and its speed tells its size and weight. Raise the voltage until it hangs still: then the pull on its charge equals its weight. Write the charge down and take the next drop.','Ohne Spannung sinkt der Tropfen, und sein Tempo verrät Größe und Gewicht. Erhöhe die Spannung, bis er schwebt: Dann ist der Zug an seiner Ladung so groß wie sein Gewicht. Schreib die Ladung auf und nimm den nächsten Tropfen.')
    :say('The charges are not spread evenly. They sit at one, two, three times the same amount, never between. Charge comes in grains, and the smallest is that of the electron.','Die Ladungen sind nicht gleichmäßig verteilt. Sie sitzen beim Ein-, Zwei-, Dreifachen derselben Menge, nie dazwischen. Ladung kommt in Körnern, und das kleinste ist die des Elektrons.'))
  const note=()=>{found.push(weight()*GAP/volts/1e-19*(1+bell()*.012));if(found.length>60)found.shift()}
  const slider=b.slider(say('Voltage on the plates','Spannung an den Platten'),{min:0,max:1200,step:1,value:0,show:v=>num(v)+' V'},v=>{volts=v;tell();redraw()})
  const hold=()=>{volts=Math.min(1200,Math.round(weight()*GAP/(drop.n*E0)));slider.value=volts}
  b.button(say('Make it hang','Schweben lassen'),()=>{hold();tell();redraw()})
  const write=b.button(say('Write down, next drop','Aufschreiben, nächster Tropfen'),()=>{if(Math.abs(pace()*1000)>.004)return b.tell(say('The drop still moves. Change the voltage until it hangs still.','Der Tropfen bewegt sich noch. Ändere die Spannung, bis er schwebt.'));note();fresh();volts=0;slider.value=0;tell();words2();redraw()})
  b.button(say('20 more drops','20 weitere Tropfen'),()=>{for(let i=0;i<20;i++){fresh();hold();note()}fresh();volts=0;slider.value=0;tell();words2();redraw()})
  fresh();while(weight()*GAP/(drop.n*E0)>900)fresh()
  // Shown eight times as fast as it was
  b.clock(dt=>{y+=pace()/GAP*dt*8;if(y>1.02||y<-.02)y=y>.5?.04:.96;tell();redraw()});tell();words2()
}

/** Wilson: rays draw their tracks into mist. */
export function cloud(b){
  let source='radium',field=0,tracks=[],wait=0
  // Twenty centimetres are the width of the chamber. Moments in MeV/c, radii in centimetres.
  const run=(kind,x,y,a,p,sign,range,over)=>{
    const points=[],turn=field?sign*field*2.998/p*.1:0;let left=range,wild=kind==='beta'?.05:0,bend=turn*10
    for(let i=0;i<900&&left>0&&x>-.5&&x<20.5&&y>-.5&&y<12.5;i++){
      const s=.06;x+=Math.cos(a)*s;y+=Math.sin(a)*s;a+=bend*s+bell()*wild;left-=s
      if(over&&Math.abs(y-6)<.3&&!over.done){over.done=true;p*=.37;bend/=.37}
      if(kind==='alpha'||Math.random()<.75)points.push([x+bell()*(kind==='alpha'?.05:.022),y+bell()*(kind==='alpha'?.05:.022),(kind==='alpha'?1.9:1.1)*(.7+.6*Math.random())])
    }
    tracks.push({kind,points,age:0});if(tracks.length>26)tracks.shift()
  }
  const send=()=>{
    const a=TAU*Math.random()
    if(source==='radium'){if(Math.random()<.62)run('alpha',10,6.2,a,120,-1,Math.random()<.5?3.4:4.6);else run('beta',10,6.2,a,.5+1.6*Math.random(),1,60)}
    else if(source==='sky'){const down=Math.PI/2+bell()*.25;run('muon',2+16*Math.random(),-.3,down,600+2500*Math.random(),Math.random()<.55?-1:1,60);if(Math.random()<.35)run('beta',20*Math.random(),12*Math.random(),a,.3+Math.random(),1,60)}
    else run('positron',10+bell()*3,12.3,-Math.PI/2+bell()*.2,63,1,60,{})
  }
  const redraw=b.sheet((c,w,h)=>{
    const k=Math.max(w/20,h/12),ox=(w-20*k)/2,oy=(h-12*k)/2,g=c.createRadialGradient(w/2,h/2,10,w/2,h/2,w*.6);g.addColorStop(0,'#1d3036');g.addColorStop(1,'#0a1316');c.fillStyle=g;c.fillRect(0,0,w,h)
    for(const {kind,points,age} of tracks){
      const drift=age*.09,shown=Math.min(points.length,Math.ceil(points.length*age*9));c.fillStyle=kind==='alpha'?'#fff':kind==='positron'?'#ffd9a0':'#d5ecf5'
      c.globalAlpha=Math.max(0,.85*(1-age/5.5));const grow=1+age*.22
      for(let i=0;i<shown;i++){const [x,y,r]=points[i];c.beginPath();c.arc(ox+(x+Math.sin(i*3.1)*drift*.3)*k,oy+(y+drift*(1+.6*Math.sin(i*1.7)))*k,r*grow,0,TAU);c.fill()}
    }
    c.globalAlpha=1
    if(source==='radium'){metal(c,w/2-3,oy+6.2*k,6,h);glow(c,w/2,oy+6.2*k,4,'#7fdc8a')}
    if(source==='positron')metal(c,ox+2*k,oy+5.7*k,16*k,.6*k)
  })
  const bend=b.reading(say('Bent into a circle of','Gebogen zu einem Kreis von')),seen=b.reading(say('To be seen','Zu sehen'))
  const show=()=>{
    tracks=[];const p={radium:1.2,sky:1500,positron:63}[source],r=p/(2.998*field);bend(field?(r>100?num(r/100,0)+' m':num(r,1)+' cm')+(source==='radium'?say(' (beta)',' (Beta)'):''):say('not bent','nicht gebogen'))
    seen({radium:say('alpha short and thick, beta thin','Alpha kurz und dick, Beta dünn'),sky:say('muons and electrons','Myonen und Elektronen'),positron:say('one positron at a time','je ein Positron')}[source])
    b.tell({radium:say('Moist air cools suddenly, and droplets settle where a particle has passed. Heavy alpha particles make short, thick, straight tracks. Light beta electrons wander, and a magnet curls them up.','Feuchte Luft kühlt schlagartig ab, und wo ein Teilchen flog, setzen sich Tröpfchen ab. Schwere Alphateilchen ziehen kurze, dicke, gerade Spuren. Leichte Beta-Elektronen irren umher, und ein Magnet rollt sie auf.'),
      sky:say('Even without a source there are tracks. Most come from above: muons, made high in the air by rays from space. About one passes through your hand each second.','Auch ohne Quelle gibt es Spuren. Die meisten kommen von oben: Myonen, die Strahlen aus dem All hoch in der Luft erzeugen. Etwa eines je Sekunde geht durch deine Hand.'),
      positron:say('In 1932 Carl Anderson photographed this: a track that is bent more tightly above the lead plate. So it lost speed there and came from below. An electron would bend the other way. It was the first antimatter.','1932 fotografierte Carl Anderson dies: eine Spur, die über der Bleiplatte enger gebogen ist. Dort wurde sie also langsamer und kam von unten. Ein Elektron böge sich andersherum. Es war die erste Antimaterie.')}[source]);send();redraw()
  }
  const magnet=b.slider(say('Magnet','Magnet'),{min:0,max:1.5,step:.05,value:0,show:v=>num(v,2)+' T'},v=>{field=v;show()})
  b.choice(say('Source','Quelle'),[['radium',say('Grain of radium','Radiumkorn')],['sky',say('Only the sky','Nur der Himmel')],['positron',say('Anderson, 1932','Anderson 1932')]],source,v=>{source=v;if(v==='positron')magnet.value=field=1.5;show()})
  b.clock(dt=>{wait-=dt;if(wait<0){send();wait=source==='radium'?.28:source==='sky'?.5:1.6}for(const t of tracks)t.age+=dt;tracks=tracks.filter(({age})=>age<5.5);redraw()});show()
}

/** Bohr: leaps of the electron make the lines of hydrogen. */
export function hydrogen(b){
  let from=3,to=2,time=0,phase=0
  const energy=n=>-13.606/n/n,long=(m,n)=>1e9/(1.0967758e7*(1/m/m-1/n/n))/1.00028
  const redraw=b.sheet((c,w,h)=>{
    const wide=w>560,aw=w*.5,bar=h-(wide?52:44),ah=bar-14,x0=aw/2,y0=ah/2+6,R=Math.min(aw,ah)*.47,r=n=>R*(n/7)**1.25,nm=long(to,from),seen=nm>=380&&nm<=750,colour=seen?lightColour(nm):nm<380?'#b9a2ff':'#ff8f5c'
    for(let n=1;n<=7;n++){c.strokeStyle=n===from||n===to?'#e6eeec':'#3a4d54';c.lineWidth=n===from||n===to?1.8:1;c.beginPath();c.arc(x0,y0,r(n),0,TAU);c.stroke()}
    glow(c,x0,y0,5,'#ff8f5c')
    // Two seconds on the outer orbit, the leap, then the inner orbit
    const cycle=time%3.4,out=cycle<1.5,leap=clamp((cycle-1.5)/.22,0,1),radius=r(from)+(r(to)-r(from))*leap,ex=x0+Math.cos(phase)*radius,ey=y0+Math.sin(phase)*radius
    if(!out){const go=(cycle-1.5)/1.9,a=-.55,px=x0+Math.cos(a)*(r(to)+go*w*.55),py=y0+Math.sin(a)*(r(to)+go*w*.55);c.strokeStyle=colour;c.lineWidth=2.6;c.globalAlpha=clamp(3-3*go,0,1);c.beginPath();for(let i=0;i<=44;i++){const s=i/44-.5,q=Math.sin(i*clamp(330/nm,.35,1.7)*1.3)*9*(1-4*s*s);c.lineTo(px+Math.cos(a)*s*74-Math.sin(a)*q,py+Math.sin(a)*s*74+Math.cos(a)*q)}c.stroke();c.globalAlpha=1}
    glow(c,ex,ey,5,'#5cc8ff')
    // The ladder of energies
    const lx=aw+(wide?56:48),lw=w-lx-(wide?26:14),top=26,low=bar-(wide?44:28),y=e=>low+(top-low)*(1-Math.sqrt(-e/13.606))
    c.font='12px Inter Variable,Inter,sans-serif';for(let n=1;n<=7;n++){const e=energy(n),on=n===from||n===to;c.strokeStyle=on?'#fff':'#5b6b70';c.lineWidth=on?2.2:1.2;line(c,[lx,y(e)],[lx+lw,y(e)]);if(n<6)words(c,'n = '+n,lx-8,y(e)+4,ink.soft,'right')}
    c.strokeStyle=colour;c.lineWidth=2.6;arrow(c,lx+lw*.4,y(energy(from)),lx+lw*.4,y(energy(to)));words(c,num(energy(from)-energy(to),2)+' eV',lx+lw*.4+10,(y(energy(from))+y(energy(to)))/2+4,ink.text)
    // The spectrum with the four lines that can be seen
    const sx=20,sw=w-40,at=v=>sx+(v-380)/370*sw;c.fillStyle='#05090a';c.fillRect(sx,bar,sw,24)
    for(const n of [3,4,5,6]){const v=long(2,n);c.fillStyle=lightColour(v);c.globalAlpha=to===2&&from===n?1:.4;c.fillRect(at(v)-1.5,bar,3,24)}c.globalAlpha=1
    if(seen){c.strokeStyle='#fff';c.lineWidth=1.5;c.strokeRect(at(nm)-5,bar-3,10,30)}
    words(c,'380 nm',sx,bar+40);words(c,'750 nm',sx+sw,bar+40,ink.soft,'right');if(!seen)words(c,nm<380?say('← ultraviolet, off the band','← ultraviolett, außerhalb des Bands'):say('infrared, off the band →','infrarot, außerhalb des Bands →'),w/2,bar+40,ink.text,'center')
  })
  const wide=b.reading(say('Wavelength','Wellenlänge')),strength=b.reading(say('Energy','Energie')),name=b.reading(say('Series','Serie'))
  const show=()=>{
    wide(num(long(to,from),1)+' nm');strength(num(energy(from)-energy(to),2)+' eV');name({1:'Lyman, 1906',2:'Balmer, 1885',3:'Paschen, 1908'}[to])
    b.tell(say('In 1885 the teacher Balmer found a formula for the four coloured lines, but no reason. Bohr gave one: only certain orbits are allowed, and a leap inwards sends out one grain of light. The orbits are no longer taken literally, the energies still hold.','1885 fand der Lehrer Balmer eine Formel für die vier farbigen Linien, aber keinen Grund. Bohr nannte ihn: Nur bestimmte Bahnen sind erlaubt, und ein Sprung nach innen sendet ein Lichtkorn aus. Die Bahnen nimmt man nicht mehr wörtlich, die Energien gelten noch.'));redraw()
  }
  const upper=b.slider(say('Leap from orbit','Sprung von Bahn'),{min:2,max:7,value:from},v=>{from=Math.max(to+1,v);if(from!==v)upper.value=from;time=.9;show()})
  b.choice(say('To orbit','Auf Bahn'),[[1,say('to 1','auf 1')],[2,say('to 2','auf 2')],[3,say('to 3','auf 3')]],to,v=>{to=v;if(from<=to)upper.value=from=to+1;time=.9;show()})
  b.clock(dt=>{time+=dt;phase+=dt*2.2;redraw()});show()
}

/** Stern and Gerlach: a beam of silver splits in two. */
export function spin(b){
  let pull=.7,mode='measured',tilt=90,atoms=[],hits=[],wait=0,tally=[0,0]
  const redraw=b.sheet((c,w,h)=>{
    const y0=h*.5,two=mode==='second',x0=w*.1,m1=w*.2,ml=w*(two?.2:.34),m2=w*.56,sx=w*.88,spread=h*.26*pull
    // Oven, slit, magnets and a plate of glass
    metal(c,w*.02,y0-20,w*.06,40);c.fillStyle='#ff8f5c';disc(c,w*.05,y0,8);c.fillStyle='#0e191d';c.fillRect(w*.078,y0-2,6,4);metal(c,w*.135,y0-46,5,42);metal(c,w*.135,y0+4,5,42)
    const magnet=(x,len,label,mid)=>{
      const g=c.createLinearGradient(0,mid-h*.3,0,mid+h*.3);g.addColorStop(0,'#d14a45');g.addColorStop(.42,'#a33a37');g.addColorStop(.58,'#3569a8');g.addColorStop(1,'#4c8fd6');c.fillStyle=g
      const o=h*(two?.13:.17);c.beginPath();c.roundRect(x,mid-o-h*.13,len,h*.13,4);c.fill();c.beginPath();c.moveTo(x,mid-o);c.lineTo(x+len,mid-o);c.lineTo(x+len-6,mid-o+9);c.lineTo(x+6,mid-o+9);c.fill();c.beginPath();c.roundRect(x,mid+o,len,h*.13,4);c.fill()
      words(c,'N',x+len/2,mid-o-h*.045,'#fff','center');words(c,'S',x+len/2,mid+o+h*.085,'#fff','center');if(label)words(c,label,x+len/2,mid-o-h*.13-8,ink.text,'center')
    }
    const lift=two?spread*.62:0
    magnet(m1,ml,two?say('First','Erster'):'',y0);if(two){magnet(m2,ml,say('turned by ','gedreht um ')+num(tilt)+'°',y0-lift);metal(c,w*.5,y0+4,6,h*.3)}
    const g=c.createLinearGradient(sx,0,sx+16,0);g.addColorStop(0,'#bfe3ec55');g.addColorStop(1,'#bfe3ec18');c.fillStyle=g;c.fillRect(sx,h*.08,16,h*.84);c.strokeStyle='#bfe3ec88';c.lineWidth=1;c.strokeRect(sx,h*.08,16,h*.84)
    const at=a=>{
      if(!two){const s=clamp((a.x-m1)/(sx-m1),0,1);return y0-a.s*spread*s*s}
      const s=clamp((a.x-m1)/(m2-m1),0,1),first=y0-a.s*spread*.62*s*s;if(a.x<m2)return first
      const t=clamp((a.x-m2)/(sx-m2),0,1);return y0-lift-a.s2*spread*.62*t*t
    }
    c.fillStyle='#dfeaf0';for(const a of atoms){a.x=x0+a.t*(sx-x0);if(two&&a.s<0&&a.x>w*.5)continue;disc(c,a.x,at(a),1.9)}
    c.fillStyle='#f3f7f8';c.globalAlpha=.5;for(const [s,q] of hits)disc(c,sx+3+q*10,y0-lift-s*spread*(two?.62:1),1.5);c.globalAlpha=1
    words(c,say('Oven with silver','Ofen mit Silber'),w*.02,y0+64);words(c,say('Plate','Platte'),sx+8,h*.08-7,ink.soft,'center')
  })
  const up=b.reading(say('Upper spot','Oberer Fleck')),down=b.reading(say('Lower spot','Unterer Fleck')),share=b.reading(say('By the law','Nach dem Gesetz'))
  const tell=()=>{const n=tally[0]+tally[1];up(mode==='expected'?'—':n?num(tally[0]/n*100)+' %':'…');down(mode==='expected'?'—':n?num(tally[1]/n*100)+' %':'…');share(mode==='expected'?say('one broad smear','ein breiter Streifen'):mode==='measured'?'50 % / 50 %':num(Math.cos(tilt*Math.PI/360)**2*100)+' % / '+num(Math.sin(tilt*Math.PI/360)**2*100)+' %')}
  const show=()=>{
    atoms=[];hits=[];tally=[0,0];b.tell({expected:say('Atoms of silver are small magnets. If they could point anywhere, some would be pulled up strongly, some weakly, some down, and the plate would show one smear.','Silberatome sind kleine Magnete. Könnten sie in jede Richtung zeigen, würden manche stark, manche schwach nach oben und andere nach unten gezogen, und die Platte zeigte einen breiten Streifen.'),
      measured:say('Two spots and nothing between them. Whatever direction is asked for, the answer is only up or down. In 1922 the gap was 0.2 millimetres. The reason, the spin of the electron, was understood only years later.','Zwei Flecken und nichts dazwischen. Nach welcher Richtung man auch fragt, die Antwort ist nur oben oder unten. 1922 war die Lücke 0,2 Millimeter breit. Den Grund, den Spin des Elektrons, verstand man erst Jahre später.'),
      second:say('Only the atoms that went up enter a second magnet. At 0° all go up again. At 90° half do, by pure chance: the first answer says nothing about the second question.','Nur die Atome, die nach oben gingen, kommen in einen zweiten Magneten. Bei 0° gehen alle wieder nach oben. Bei 90° ist es die Hälfte, rein zufällig: Die erste Antwort sagt nichts über die zweite Frage.')}[mode]);tell();redraw()
  }
  b.slider(say('How uneven the magnet is','Wie ungleich der Magnet ist'),{min:0,max:1,step:.05,value:pull,show:v=>num(v*10,1)+' T/cm'},v=>{pull=v;show()})
  const angle=b.slider(say('Second magnet turned by','Zweiter Magnet gedreht um'),{min:0,max:180,step:5,value:tilt,show:v=>num(v)+'°'},v=>{tilt=v;if(mode!=='second'){mode='second';keys.set(mode)}show()})
  const keys=b.choice(say('Experiment','Versuch'),[['expected',say('As expected','Wie erwartet')],['measured',say('As measured','Wie gemessen')],['second',say('Two magnets','Zwei Magnete')]],mode,v=>{mode=v;show()})
  const step=dt=>{
    wait+=dt*46;while(wait>1){wait--;atoms.push({t:0,v:.4+.12*Math.random(),s:mode==='expected'?2*Math.random()-1:(Math.random()<.5?1:-1)*(1+bell()*.045),s2:(Math.random()<Math.cos(tilt*Math.PI/360)**2?1:-1)*(1+bell()*.045)})}
    for(const a of atoms){a.t+=a.v*dt;if(a.t>=1&&!(mode==='second'&&a.s<0)){const s=mode==='second'?a.s2:a.s;hits.push([s,Math.random()]);if(hits.length>900)hits.shift();tally[s>0?0:1]++}}
    atoms=atoms.filter(({t})=>t<1)
  }
  b.clock(dt=>{step(dt);tell();redraw()});show();for(let i=0;i<300;i++)step(.02)
}

/** Electrons one by one: each a dot, all together a wave. */
export function electrons(b){
  let volts=50,open='two',pace=2,count=0,wait=0,bins=new Float32Array(120)
  // As in Tübingen in 1961: slits 1 µm apart and 0.3 µm wide, the plate 35 cm behind them; the plate shows 20 µm
  const long=()=>{const e=E0*volts*1000;return H/Math.sqrt(2*ME*e*(1+e/(2*ME*C*C)))},WIDE=20e-6,plate=document.createElement('canvas'),p=plate.getContext('2d');plate.width=900;plate.height=130
  const chance=x=>{const s=x/.35/long(),q=Math.PI*.3e-6*s,one=q?(Math.sin(q)/q)**2:1;return open==='two'?one*Math.cos(Math.PI*1e-6*s)**2:open==='seen'?one:one}
  const place=()=>{for(;;){const x=(Math.random()-.5)*WIDE;if(Math.random()<chance(x))return x}}
  const hit=()=>{const x=place()/WIDE+.5;p.fillStyle='#8dffbd';p.globalAlpha=.75;p.beginPath();p.arc(x*900,Math.random()*130,1.5,0,TAU);p.fill();bins[Math.min(119,Math.floor(x*120))]++;count++}
  const redraw=b.sheet((c,w,h)=>{
    const mid=w/2,top=h*.1,wall=h*.27,gap=Math.min(26,w*.04),py=h*.42,ph=h*.3
    glow(c,mid,top,5,'#5cc8ff');c.fillStyle='#8dffbd0c';c.beginPath();c.moveTo(mid,top);c.lineTo(mid-gap-6,wall);c.lineTo(mid+gap+6,wall);c.fill()
    for(const [a,z] of open==='one'?[[w*.18,mid-gap-4],[mid-gap+4,w*.82]]:[[w*.18,mid-gap-4],[mid-gap+4,mid+gap-4],[mid+gap+4,w*.82]])metal(c,a,wall,z-a,6)
    if(open==='seen')for(const s of [-1,1]){c.strokeStyle='#ffd166';c.lineWidth=1.6;c.beginPath();c.arc(mid+s*gap,wall+14,8,0,TAU);c.stroke();c.fillStyle='#ffd166';disc(c,mid+s*gap,wall+14,2.6)}
    // Rings of the wave between slits and plate
    c.save();c.beginPath();c.rect(0,wall+6,w,py-wall-8);c.clip();c.lineWidth=1;for(const s of open==='one'?[-1]:[-1,1]){c.strokeStyle='#8dffbd2e';for(let r=(performance.now()/90)%9;r<h*.4;r+=9){c.beginPath();c.arc(mid+s*gap,wall+6,r,0,Math.PI);c.stroke()}}c.restore()
    c.fillStyle='#070d0f';c.fillRect(w*.04,py,w*.92,ph);c.drawImage(plate,w*.04,py,w*.92,ph);c.strokeStyle=ink.line;c.lineWidth=1.2;c.strokeRect(w*.04,py,w*.92,ph)
    const gy=h-22,gh=h*.16,most=Math.max(4,...bins);c.fillStyle='#8dffbd66';bins.forEach((n,i)=>c.fillRect(w*(.04+.92*i/120)+.5,gy-n/most*gh,w*.92/120-1,n/most*gh))
    if(count>200){c.strokeStyle='#fff';c.lineWidth=1.8;let best=0;for(let i=0;i<=240;i++)best=Math.max(best,chance((i/240-.5)*WIDE));const all=count/Array.from({length:120},(_,i)=>chance(((i+.5)/120-.5)*WIDE)).reduce((a,v)=>a+v,0);c.beginPath();for(let i=0;i<=360;i++)c.lineTo(w*(.04+.92*i/360),gy-Math.min(1.1,chance((i/360-.5)*WIDE)*all/most)*gh);c.stroke()}
    c.strokeStyle=ink.soft;c.lineWidth=1.6;line(c,[w*.04,h-9],[w*(.04+.92/4),h-9]);c.font='12px Inter Variable,Inter,sans-serif';words(c,'5 µm',w*(.05+.92/4),h-5);words(c,say('Source of electrons','Elektronenquelle'),mid+14,top+4)
  })
  const number=b.reading(say('Electrons so far','Elektronen bisher')),size=b.reading(say('Length of their wave','Länge ihrer Welle')),stripes=b.reading(say('Distance of the stripes','Abstand der Streifen'))
  const show=()=>{
    p.clearRect(0,0,900,130);bins.fill(0);count=0;number('0');size(num(long()*1e12,2)+' pm');stripes(open==='two'?num(long()*.35/1e-6*1e6,2)+' µm':'—')
    b.tell({two:say('Each electron leaves one dot at a place that nobody can foretell. But thousands of dots draw stripes, as waves do that pass both slits. Yet each electron came alone.','Jedes Elektron hinterlässt einen Punkt an einer Stelle, die niemand vorhersagen kann. Doch Tausende Punkte zeichnen Streifen wie Wellen, die durch beide Spalte laufen. Dabei kam jedes Elektron allein.'),
      one:say('With one slit open the stripes are gone, though more light falls on places that were dark before.','Ist nur ein Spalt offen, verschwinden die Streifen, und Stellen, die vorher dunkel waren, werden getroffen.'),
      seen:say('Watch at the slits which way each electron takes, and the stripes vanish. It is enough that the way could be known.','Beobachtet man an den Spalten, welchen Weg jedes Elektron nimmt, verschwinden die Streifen. Es genügt, dass man den Weg wissen könnte.')}[open]);redraw()
  }
  b.slider(say('Voltage that drives them','Spannung, die sie treibt'),{min:10,max:100,step:5,value:volts,show:v=>num(v)+' kV'},v=>{volts=v;show()})
  b.slider(say('Electrons a second','Elektronen je Sekunde'),{min:0,max:3,step:.25,value:pace,show:v=>num(Math.round(3*10**v))},v=>{pace=v})
  b.choice(say('Slits','Spalte'),[['two',say('Both open','Beide offen')],['one',say('One open','Einer offen')],['seen',say('Both, but watched','Beide, aber beobachtet')]],open,v=>{open=v;show()})
  b.clock(dt=>{if(count<9000){wait+=dt*3*10**pace;while(wait>1){wait--;hit()}number(num(count))}redraw()});show();for(let i=0;i<500;i++)hit();number(num(count))
}

/** Hahn, Strassmann, Meitner, Frisch, Fermi: a nucleus splits and sets off others. */
export function chain(b){
  let rods=50,size=.8,atoms=[],free=[],sparks=[],splits=0,born=0,lost=0,history=[],time=0,over=false
  const K=[-.6,-.2,.2,.6]
  const lay=()=>{
    atoms=[];let seed=7;const spot=()=>{seed=seed*16807%2147483647;return seed/2147483647};
    for(let tries=0;tries<5000&&atoms.length<330;tries++){const a=TAU*spot(),r=Math.sqrt(spot()),x=r*Math.cos(a),y=r*Math.sin(a);if(atoms.every(o=>(o.x-x)**2+(o.y-y)**2>.0058)&&K.every(k=>Math.abs(x-k)>.045))atoms.push({x,y,rest:0})}
  }
  const fire=(x,y)=>{const a=TAU*Math.random();free.push({x,y,vx:Math.cos(a)*.75,vy:Math.sin(a)*.75})}
  const redraw=b.sheet((c,w,h)=>{
    const wide=w>560,R=Math.min(h*.46,(wide?w*.56:w)*.47)*(wide?1:.72),x0=wide?w*.3:w/2,y0=wide?h/2:h*.36,k=R
    c.fillStyle='#17262b';disc(c,x0,y0,size*k+6);c.strokeStyle='#5b6b70';c.lineWidth=2;c.beginPath();c.arc(x0,y0,size*k+6,0,TAU);c.stroke()
    for(const a of atoms)if(Math.hypot(a.x,a.y)<size){c.fillStyle=a.rest>0?'#3a4d54':'#7fdc8a';disc(c,x0+a.x*k,y0+a.y*k,k*.024)}
    for(const at of K){const half=Math.sqrt(Math.max(0,size*size-at*at)),deep=2*half*rods/100;if(deep)metal(c,x0+at*k-k*.02,y0-half*k-10,k*.04,deep*k+10)}
    for(const s of sparks){c.globalAlpha=Math.max(0,1-s.age/.35);c.fillStyle='#ffd166';disc(c,x0+s.x*k,y0+s.y*k,k*(.03+.16*s.age));c.globalAlpha=1}
    c.fillStyle='#fff';for(const n of free)disc(c,x0+n.x*k,y0+n.y*k,2.1)
    const gx=wide?w*.64:40,gw=w-gx-20,gy=h-(wide?44:22),gh=wide?h*.6:h*.18;c.strokeStyle=ink.line;c.lineWidth=1.2;line(c,[gx,gy-gh],[gx,gy],[gx+gw,gy]);c.font='12px Inter Variable,Inter,sans-serif'
    words(c,say('Neutrons on their way','Neutronen unterwegs'),gx,gy-gh-10,ink.text);if(history.length>1){c.strokeStyle='#ffd166';c.lineWidth=2.2;line(c,...history.map((n,i)=>[gx+i/200*gw,gy-Math.min(1,n/300)*gh]))}if(wide)words(c,say('Time →','Zeit →'),gx+gw,gy+18,ink.soft,'right')
  })
  const number=b.reading(say('Nuclei split','Gespaltene Kerne')),factor=b.reading(say('Each neutron makes','Aus einem Neutron werden')),state=b.reading(say('The chain','Die Kette'))
  let k=0
  const tell=()=>{number(num(splits));factor(born+lost>20?num(k,2):'…');state(over?say('ran away, stopped','ging durch, gestoppt'):!free.length?say('is out','ist erloschen'):k>1.04?say('grows','wächst'):k<.96?say('dies away','erlischt'):say('keeps going','hält sich'))}
  const start=()=>{free=[];sparks=[];splits=born=lost=0;history=[];over=false;k=0;for(const a of atoms)a.rest=0;for(let i=0;i<18;i++)fire(0,0);tell();redraw()}
  const step=dt=>{
    if(over||!free.length)return
    const next=[]
    for(const n of free){
      n.x+=n.vx*dt;n.y+=n.vy*dt
      const r=Math.hypot(n.x,n.y);if(r>size){lost++;continue}
      const half=y=>Math.sqrt(Math.max(0,size*size-y*y)),rod=K.find(at=>Math.abs(n.x-at)<.02&&n.y<-half(at)+2*half(at)*rods/100);if(rod!==undefined){lost++;continue}
      const hit=atoms.find(a=>a.rest<=0&&(a.x-n.x)**2+(a.y-n.y)**2<.00058&&Math.hypot(a.x,a.y)<size)
      if(hit){hit.rest=1.4;sparks.push({x:hit.x,y:hit.y,age:0});splits++;lost++;const many=Math.random()<.43?3:2;for(let i=0;i<many;i++){const a=TAU*Math.random();next.push({x:hit.x+Math.cos(a)*.03,y:hit.y+Math.sin(a)*.03,vx:Math.cos(a)*.75,vy:Math.sin(a)*.75});born++}continue}
      next.push(n)
    }
    free=next;for(const a of atoms)a.rest-=dt;for(const s of sparks)s.age+=dt;sparks=sparks.filter(({age})=>age<.35)
    if(born+lost>4){const was=lost?born/lost:0;k=k?k+(was-k)*.2:was}born*=1-dt*.8;lost*=1-dt*.8
    time+=dt;if(time>.1){time=0;history.push(free.length);if(history.length>200)history.shift()}
    if(free.length>420)over=true
  }
  b.slider(say('Control rods pushed in','Steuerstäbe eingeschoben'),{min:0,max:100,step:2,value:rods,show:v=>num(v)+' %'},v=>{rods=v;redraw()})
  b.slider(say('Size of the pile','Größe des Stapels'),{min:.3,max:1,step:.05,value:size,show:v=>num(v*100)+' %'},v=>{size=v;redraw()})
  b.button(say('Send neutrons in','Neutronen hineinschicken'),start)
  b.clock(dt=>{step(dt);tell();redraw()});lay();start()
  b.tell(say('A slow neutron splits a nucleus of uranium, and two or three new ones fly off. If on average exactly one of them splits the next nucleus, the pile gives steady heat. In a small pile too many escape; the rods swallow more. A strongly simplified model.','Ein langsames Neutron spaltet einen Urankern, und zwei oder drei neue fliegen davon. Spaltet im Mittel genau eines davon den nächsten Kern, gibt der Stapel gleichmäßig Wärme. Aus einem kleinen Stapel entkommen zu viele, die Stäbe schlucken weitere. Ein stark vereinfachtes Modell.'))
}
