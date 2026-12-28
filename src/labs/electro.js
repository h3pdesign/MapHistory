import {arrow,ball,disc,ink,line,num,say,shine} from './bench.js'
import {swings} from './swings.js'

// Electricity and magnetism. Each scene is drawn 640 wide and 360 high and then fitted into the screen; words keep their size.
const W=640,H=360,MU=4e-7*Math.PI,north='#e0533f',south='#4a86c8',copper='#d98a4e'
const scene=(c,w,h)=>{const k=Math.min(w/W,h/H);c.translate((w-W*k)/2,(h-H*k)/2);c.scale(k,k);c.font=`${Math.min(19,13/k)}px Inter Variable,Inter,sans-serif`;return k}
const label=(c,text,x,y,align='left',colour=ink.soft)=>{c.fillStyle=colour;c.textAlign=align;c.fillText(text,x,y)}
const box=(c,x,y,w,h,r=0)=>{c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
/** A colour that shines like a rod lying across, from y to y+h. */
const round=(c,y,h,dark,light)=>{const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,dark);g.addColorStop(.3,light);g.addColorStop(1,dark);return g}
const upright=(c,x,w,dark,light)=>{const g=c.createLinearGradient(x,0,x+w,0);g.addColorStop(0,dark);g.addColorStop(.32,light);g.addColorStop(1,dark);return g}
/** The same numbers each time, for things strewn about. */
const dice=seed=>()=>(seed=seed*16807%2147483647)/2147483647
/** A flash from one place to another, with branches. */
function flash(c,x,y,X,Y,wild=.22,depth=0){
  const l=Math.hypot(X-x,Y-y),n=Math.max(3,Math.round(l/11)),nx=-(Y-y)/l,ny=(X-x)/l,p=[[x,y]]
  let off=0
  for(let i=1;i<n;i++){off=(off+(Math.random()-.5)*l*wild)*.72;p.push([x+(X-x)*i/n+nx*off,y+(Y-y)*i/n+ny*off])}
  p.push([X,Y])
  for(const [wide,colour] of [[7,'#7f8cff22'],[3,'#b9c4ff66'],[1.3,'#f4f6ff']]){c.strokeStyle=colour;c.lineWidth=wide/(1+depth*.6);line(c,...p)}
  if(depth<2)for(let i=2;i<n-1;i++)if(Math.random()<.16){const a=Math.atan2(Y-y,X-x)+(Math.random()-.5)*1.7,s=l*(.12+Math.random()*.22);flash(c,...p[i],p[i][0]+Math.cos(a)*s,p[i][1]+Math.sin(a)*s,wild,depth+1)}
}

/** Iron filings show the field of magnets and currents. */
export function filings(b){
  // Lengths in centimetres. A pole of the magnets gives 40 millitesla one centimetre away, an ordinary strong bar magnet.
  const POLE=40,LONG=6,CM=26,roll=dice(77),grains=Array.from({length:3400},()=>[(roll()-.5)*W/CM,(roll()-.5)*H/CM,.7+roll()*.6])
  let kind='one',turn=0,gap=3,amps=60,x=6,y=-3.5
  const magnets=()=>kind==='one'?[[0,0,turn]]:[[-(gap+LONG)/2,0,0],[(gap+LONG)/2,0,turn]]
  const poles=()=>magnets().flatMap(([mx,my,a])=>{const u=Math.cos(a*Math.PI/180)*(LONG/2-.4),v=Math.sin(a*Math.PI/180)*(LONG/2-.4);return [[mx+u,my+v,1],[mx-u,my-v,-1]]})
  // A coil of ten rings, 2.4 cm in radius, summed up piece by piece after Biot and Savart
  const rings=Array.from({length:10},(_,i)=>i*.9-4.05),pieces=Array.from({length:20},(_,i)=>[Math.cos((i+.5)*Math.PI/10)*2.4,Math.sin((i+.5)*Math.PI/10)*2.4])
  const field=(px,py,from)=>{
    let u=0,v=0
    if(kind==='wire'){const r2=Math.max(.05,px*px+py*py),s=.2*amps/r2;return [-py*s,px*s]}
    if(kind==='coil'){
      const dl=2.4*Math.PI/10
      for(const at of rings)for(const [ry,rz] of pieces){const dx=px-at,dy=py-ry,dz=-rz,r3=(dx*dx+dy*dy+dz*dz+.02)**1.5,ty=-rz/2.4*dl,tz=ry/2.4*dl;u+=(ty*dz-tz*dy)/r3;v+=tz*dx/r3}
      return [u*.1*amps,v*.1*amps]
    }
    for(const [qx,qy,s] of from){const dx=px-qx,dy=py-qy,r3=(dx*dx+dy*dy+.03)**1.5;u+=s*dx/r3;v+=s*dy/r3}
    return [u*POLE,v*POLE]
  }
  const redraw=b.sheet((c,w,h)=>{
    scene(c,w,h);c.translate(W/2,H/2)
    const from=poles()
    c.lineWidth=1.15
    const shades=[[],[],[],[]]
    for(const [gx,gy,l] of grains){const [u,v]=field(gx,gy,from),m=Math.hypot(u,v);if(m<.02)continue;const s=Math.min(3,Math.floor(Math.max(0,Math.log10(m)+1.1)*1.5)),q=4.6*l/m;shades[s].push(gx*CM-u*q,gy*CM-v*q,gx*CM+u*q,gy*CM+v*q)}
    shades.forEach((p,i)=>{c.strokeStyle=['#6f838688','#93a7a9aa','#c3d0d0cc','#f0f4f2'][i];c.beginPath();for(let j=0;j<p.length;j+=4){c.moveTo(p[j],p[j+1]);c.lineTo(p[j+2],p[j+3])}c.stroke()})
    if(kind==='wire'){ball(c,0,0,15,copper,'#6e3a17');c.fillStyle='#2b1406';if(amps>0){c.lineWidth=3;c.strokeStyle='#2b1406';line(c,[-6,-6],[6,6]);line(c,[-6,6],[6,-6])}else disc(c,0,0,4)}
    else if(kind==='coil')for(const at of rings)for(const s of [-1,1]){ball(c,at*CM,s*2.4*CM,9,copper,'#6e3a17');c.fillStyle='#2b1406';c.strokeStyle='#2b1406';c.lineWidth=2;if(s*amps<0)disc(c,at*CM,s*2.4*CM,2.6);else{line(c,[at*CM-4,s*2.4*CM-4],[at*CM+4,s*2.4*CM+4]);line(c,[at*CM-4,s*2.4*CM+4],[at*CM+4,s*2.4*CM-4])}}
    else for(const [mx,my,a] of magnets()){
      c.save();c.translate(mx*CM,my*CM);c.rotate(a*Math.PI/180);const l=LONG*CM/2
      c.fillStyle=round(c,-17,34,'#7c2418',north);c.beginPath();c.roundRect(0,-17,l,34,[0,4,4,0]);c.fill();c.fillStyle=round(c,-17,34,'#1f4270',south);c.beginPath();c.roundRect(-l,-17,l,34,[4,0,0,4]);c.fill()
      c.font='700 17px Inter Variable,Inter,sans-serif';for(const [t,at] of [['N',l-16],['S',16-l]]){c.save();c.translate(at,0);c.rotate(-a*Math.PI/180);label(c,t,0,6,'center','#fff');c.restore()}
      c.restore()
    }
    const [u,v]=field(x,y,from)
    c.save();c.translate(x*CM,y*CM);c.fillStyle='#f4ecd6';c.strokeStyle='#c79f48';c.lineWidth=4;c.beginPath();c.arc(0,0,21,0,7);c.fill();c.stroke()
    c.rotate(Math.atan2(v,u));for(const [s,colour] of [[1,north],[-1,'#2f4654']]){c.fillStyle=colour;c.beginPath();c.moveTo(s*16,0);c.lineTo(0,4.5);c.lineTo(0,-4.5);c.fill()}
    c.restore()
  })
  const here=b.reading(say('Field at the compass','Feld am Kompass')),earth=b.reading(say('Compared with the Earth’s','Verglichen mit dem der Erde'))
  const show=()=>{
    const m=Math.hypot(...field(x,y,poles()));here(num(m,m<10?2:0)+' mT');earth(num(m/.05,m<.5?1:0)+say(' times',' Mal'))
    for(const [own,on] of [[turning,kind==='one'||kind==='two'],[far,kind==='two'],[current,kind==='wire'||kind==='coil']])own.input.parentElement.hidden=!on
    b.tell({one:say('Each grain of iron becomes a small magnet and turns along the field. Pierre de Maricourt followed a needle round a ball of lodestone in the same way in 1269, and named the two poles.','Jedes Eisenkorn wird zu einem kleinen Magneten und dreht sich in Richtung des Feldes. Genauso verfolgte Pierre de Maricourt 1269 eine Nadel um eine Kugel aus Magnetstein und gab den beiden Polen ihren Namen.'),
      two:Math.abs(turn)>90?say('North faces north. The lines bend away from each other, and the magnets push each other off.','Nord steht vor Nord. Die Linien weichen einander aus, und die Magnete stoßen sich ab.'):say('North faces south. The lines run across the gap, and the magnets pull each other. Turn the right one round.','Nord steht vor Süd. Die Linien laufen über den Spalt, und die Magnete ziehen sich an. Dreh den rechten um.'),
      wire:say('A wire that points into the picture. Its field has no poles, it runs round in circles. Reverse the current and the compass turns round.','Ein Draht, der ins Bild hineinzeigt. Sein Feld hat keine Pole, es läuft im Kreis herum. Kehr den Strom um, und der Kompass dreht sich um.'),
      coil:say('A coil, cut open. The circles of all its turns add up inside to a strong, even field. Outside it looks like a bar magnet.','Eine Spule, aufgeschnitten. Die Kreise aller Windungen ergeben innen zusammen ein starkes, gleichmäßiges Feld. Außen sieht sie aus wie ein Stabmagnet.')}[kind])
    redraw()
  }
  const canvas=redraw.canvas,move=e=>{const r=canvas.getBoundingClientRect(),k=Math.min(r.width/W,r.height/H);x=Math.max(-11.5,Math.min(11.5,(e.clientX-r.left-r.width/2)/k/CM));y=Math.max(-6,Math.min(6,(e.clientY-r.top-r.height/2)/k/CM));aside.value=x;up.value=-y;show()}
  canvas.style.touchAction='none';canvas.style.cursor='grab'
  canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);move(e)});canvas.addEventListener('pointermove',e=>{if(canvas.hasPointerCapture(e.pointerId))move(e)})
  b.choice(say('What makes the field','Was das Feld macht'),[['one',say('One magnet','Ein Magnet')],['two',say('Two magnets','Zwei Magnete')],['wire',say('Wire','Draht')],['coil',say('Coil','Spule')]],kind,v=>{kind=v;show()})
  const turning=b.slider(say('Turn the magnet','Magnet drehen'),{min:-180,max:180,step:5,value:turn,show:v=>num(v)+'°'},v=>{turn=v;show()})
  const far=b.slider(say('Gap','Abstand'),{min:.5,max:8,step:.1,value:gap,show:v=>num(v,1)+' cm'},v=>{gap=v;show()})
  const current=b.slider(say('Current','Strom'),{min:-100,max:100,step:5,value:amps,show:v=>num(v)+' A'},v=>{amps=v;show()})
  const aside=b.slider(say('Compass across','Kompass seitwärts'),{min:-11.5,max:11.5,step:.1,value:x,show:v=>num(v,1)+' cm'},v=>{x=v;show()}),up=b.slider(say('Compass up','Kompass aufwärts'),{min:-6,max:6,step:.1,value:-y,show:v=>num(v,1)+' cm'},v=>{y=-v;show()})
  show()
}

/** Coulomb: how the force between charges falls with distance. */
export function coulomb(b){
  // The arm turns until the twist of the wire holds the push. SIZE makes the arm stand at 36 degrees at first, as in Coulomb's report.
  const rad=Math.PI/180,push=a=>Math.cos(a*rad/2)/(4*Math.sin(a*rad/2)**2),SIZE=36/push(36)
  let knob=0,charge=1,angle=70,speed=0,notes=[]
  const settled=()=>{let lo=.5,hi=175;for(let i=0;i<50;i++){const m=(lo+hi)/2;if(SIZE*charge*push(m)>m+knob)lo=m;else hi=m}return lo}
  const far=a=>2*Math.sin(a*rad/2)
  const redraw=b.sheet((c,w,h)=>{
    scene(c,w,h)
    const x=176,y=186,r=148
    let g=c.createRadialGradient(x-40,y-50,20,x,y,r+16);g.addColorStop(0,'#24434a');g.addColorStop(1,'#122329');c.fillStyle=g;disc(c,x,y,r+14)
    c.strokeStyle='#bfe3ec88';c.lineWidth=3;c.beginPath();c.arc(x,y,r+14,0,7);c.stroke()
    for(let i=0;i<360;i+=5){const a=(i-90)*rad,l=i%30?i%10?5:8:13;c.strokeStyle=i%30?'#8fa5a877':'#e6eeec';c.lineWidth=1.2;line(c,[x+Math.cos(a)*(r+8),y+Math.sin(a)*(r+8)],[x+Math.cos(a)*(r+8-l),y+Math.sin(a)*(r+8-l)])}
    const R=112,at=a=>[x+Math.cos((a-90)*rad)*R,y+Math.sin((a-90)*rad)*R],A=at(0),B=at(angle),C=[x*2-B[0],y*2-B[1]]
    c.strokeStyle='#ffd16633';c.lineWidth=22;c.beginPath();c.arc(x,y,R,-Math.PI/2,(angle-90)*rad);c.stroke()
    c.strokeStyle='#c98f52';c.lineWidth=5;line(c,C,B);c.fillStyle='#e9e0ca';c.save();c.translate(...C);c.rotate((angle-90)*rad);box(c,-3,-13,6,26,2);c.restore()
    // The knob on top turns the upper end of the wire
    ball(c,x,y,19,'#e2bd63','#6d4e16');c.strokeStyle='#3b2a0b';c.lineWidth=3;const q=(-knob-90)*rad;line(c,[x,y],[x+Math.cos(q)*15,y+Math.sin(q)*15])
    for(const p of [A,B]){shine(c,...p,44*Math.sqrt(charge),ink.sun);ball(c,...p,13,'#f2e3b8','#9c7a35');label(c,'+',p[0],p[1]+6,'center','#4a3207')}
    // Beside it force over distance, with the readings noted down
    const X=390,Y=308,WX=216,HY=250,px=d=>X+d/.75*WX,py=t=>Y-Math.min(1.04,t/650)*HY
    c.strokeStyle=ink.line;c.lineWidth=1.4;line(c,[X,Y-HY-8],[X,Y],[X+WX+8,Y])
    c.strokeStyle='#ffd166aa';c.setLineDash([5,5]);c.beginPath();let first=true;for(let a=6;a<=44;a+=.5){const t=SIZE*charge*push(a);if(t>660)continue;c[first?'moveTo':'lineTo'](px(far(a)),py(t));first=false}c.stroke();c.setLineDash([])
    c.fillStyle=ink.cool;for(const [d,t] of notes)disc(c,px(d),py(t),5)
    if(angle<44){c.strokeStyle=ink.text;c.lineWidth=2;c.beginPath();c.arc(px(far(angle)),py(angle+knob),8,0,7);c.stroke()}
    label(c,say('Force (twist)','Kraft (Drehung)'),X+8,Y-HY);label(c,say('Distance','Abstand'),X+WX+6,Y+20,'right')
  })
  const apart=b.reading(say('The balls stand apart by','Die Kugeln stehen auseinander um')),twist=b.reading(say('The wire is twisted by','Der Draht ist verdreht um')),law=b.reading(say('Twist × angle²','Drehung × Winkel²'))
  const read=()=>{apart(num(angle,1)+'°');twist(num(angle+knob)+'°');law(num((angle+knob)*angle*angle/1000)+say(' thousand',' Tausend'))}
  const show=()=>{b.tell(knob===0&&charge===1?say('Both balls carry the same charge and push each other off, until the twisted wire holds against it. Coulomb read 36 degrees. Now turn the knob and press them together.','Beide Kugeln tragen die gleiche Ladung und stoßen sich ab, bis der verdrehte Draht dagegenhält. Coulomb las 36 Grad ab. Dreh jetzt den Knopf und drück sie zusammen.')
    :charge<1?say('A second, equal ball has taken half of the charge from one of the two. At the same distance the force is only half as strong.','Eine zweite, gleiche Kugel hat einer der beiden die halbe Ladung abgenommen. Bei gleichem Abstand ist die Kraft nur noch halb so groß.')
    :say('Half the distance needs four times the force. In 1785 Coulomb turned the knob by 126 degrees and read 18 instead of 36, then by 567 and read 8.5. Our wire is without error, his lost a little charge to the air.','Halber Abstand braucht die vierfache Kraft. 1785 drehte Coulomb den Knopf um 126 Grad und las 18 statt 36 ab, dann um 567 und las 8,5 ab. Unsere Waage hat keine Fehler, seine verlor etwas Ladung an die Luft.'));read();redraw()}
  const slide=b.slider(say('Turn the knob by','Knopf drehen um'),{min:0,max:600,step:3,value:knob,show:v=>num(v)+'°'},v=>{knob=v;show()})
  b.choice(say('Coulomb’s three readings','Coulombs drei Messungen'),[[0,'0°'],[126,'126°'],[567,'567°']],0,v=>{slide.value=knob=v;show()})
  b.button(say('Note the reading','Messung notieren'),()=>{const a=settled();notes=[...notes.slice(-11),[far(a),a+knob]];redraw()})
  const half=b.button(say('Take half the charge away','Halbe Ladung wegnehmen'),()=>{charge=charge>.2?charge/2:1;half.textContent=charge>.2?say('Take half the charge away','Halbe Ladung wegnehmen'):say('Charge them again','Neu aufladen');show()})
  b.clock(past=>{
    const goal=settled();if(Math.abs(goal-angle)<.02&&Math.abs(speed)<.05){if(angle!==goal){angle=goal;read();redraw()}return}
    speed+=((goal-angle)*26-speed*2.6)*past;angle=Math.max(3,Math.min(176,angle+speed*past));read();redraw()
  },{button:false})
  show()
}

/** Ampère: two currents pull or push each other. */
export function ampere(b){
  let one=10,two=10,gap=2,bow=0,shift=0
  const force=()=>MU/2/Math.PI*one*two/(gap/100)
  const redraw=b.sheet((c,w,h)=>{
    scene(c,w,h)
    const mid=W/2-90,half=20+gap*11,top=44,low=318
    // Wooden frame with bowls of mercury, in which the wires end
    c.fillStyle=round(c,20,22,'#5a3a1f','#a8743f');box(c,60,20,340,22,4);c.fillStyle=round(c,318,24,'#5a3a1f','#a8743f');box(c,60,318,340,24,4)
    for(const [x,i,s] of [[mid-half,one,1],[mid+half,two,-1]]){
      // Circles of the field seen slantwise
      const n=Math.min(5,Math.ceil(Math.abs(i)/4));c.lineWidth=1.3
      const bend=bow*s,at=t=>[x+bend*Math.sin(t*Math.PI),top+(low-top)*t]
      for(let j=1;j<=n;j++){c.strokeStyle=`rgba(92,200,255,${.62-j*.09})`;for(const t of [.3,.7]){const [px,py]=at(t);c.beginPath();c.ellipse(px,py,j*13,j*4,0,0,7);c.stroke();const e=i>0?1:-1;c.beginPath();c.moveTo(px-e*4,py+j*4-4);c.lineTo(px+e*3,py+j*4);c.lineTo(px-e*4,py+j*4+4);c.stroke()}}
      const p=Array.from({length:25},(_,j)=>at(j/24));c.strokeStyle='#6e3a17';c.lineWidth=8;line(c,...p);c.strokeStyle=copper;c.lineWidth=4.5;line(c,...p)
      c.fillStyle='#fff1b0';const pace=i*.022,go=((shift*pace)%.1+.1)%.1;if(i)for(let t=go;t<1;t+=.1)disc(c,...at(1-t),3.4)
      for(const y of [top,low]){c.fillStyle='#cfd6d8';c.beginPath();c.ellipse(x,y,13,4,0,0,7);c.fill()}
      if(i){c.strokeStyle=ink.sun;c.lineWidth=2.5;const X=x-s*34-(s>0?6:-6);i>0?arrow(c,X,206,X,160):arrow(c,X,160,X,206)}
      if(Math.abs(bow)>1.5){c.strokeStyle=ink.warm;c.lineWidth=3;const l=Math.min(44,12+Math.abs(bow)),q=Math.sign(bend),X=x+bend;arrow(c,X+q*8,181,X+q*(8+l*Math.min(1,half/60)),181)}
    }
    // The same from above: the field between the wires
    const X=530,Y=180;c.fillStyle='#ffffff08';box(c,432,58,196,244,10);label(c,say('From above','Von oben'),530,48,'center')
    const u=16+gap*5.5,B=(x,y)=>{let p=0,q=0;for(const [i,at] of [[one,-u],[two,u]]){const dx=x-at,r2=dx*dx+y*y+40;p+=i*y/r2;q-=i*dx/r2}return [p,q]}
    c.lineWidth=1.4;for(let i=-5;i<=5;i++)for(let j=-6;j<=6;j++){const x=i*17,y=j*17,[p,q]=B(x,y),m=Math.hypot(p,q);if(m<.004)continue;c.strokeStyle=`rgba(92,200,255,${Math.min(.95,.15+m*1.5)})`;arrow(c,X+x-p/m*6,Y+y-q/m*6,X+x+p/m*6,Y+y+q/m*6,4)}
    for(const [i,at] of [[one,-u],[two,u]]){ball(c,X+at,Y,10,copper,'#6e3a17');c.fillStyle=c.strokeStyle='#241004';c.lineWidth=2.4;if(i>0)disc(c,X+at,Y,3.2);else if(i<0){line(c,[X+at-4,Y-4],[X+at+4,Y+4]);line(c,[X+at-4,Y+4],[X+at+4,Y-4])}}
  })
  const pull=b.reading(say('Force on each metre','Kraft auf jeden Meter')),like=b.reading(say('That is the weight of','Das ist das Gewicht von'))
  const show=()=>{
    const f=Math.abs(force());pull(num(f*1000,2)+' mN');like(num(f/9.81*1e6)+' mg')
    b.tell(!one||!two?say('One wire is without current. Nothing happens.','Ein Draht ist ohne Strom. Nichts geschieht.'):one*two>0?say('Both currents run the same way: between the wires their fields cancel, and the wires are drawn together. Reverse one of them.','Beide Ströme laufen gleich: Zwischen den Drähten heben sich die Felder auf, und die Drähte ziehen sich an. Kehr einen um.'):say('The currents run against each other: between the wires the field is strong, and it drives them apart. Charges at rest behave the other way: equal ones push each other off.','Die Ströme laufen gegeneinander: Zwischen den Drähten ist das Feld stark und treibt sie auseinander. Bei ruhenden Ladungen ist es umgekehrt: Gleiche stoßen sich ab.'))
    redraw()
  }
  b.slider(say('Current on the left','Strom links'),{min:-20,max:20,value:one,show:v=>num(v)+' A'},v=>{one=v;show()});const right=b.slider(say('Current on the right','Strom rechts'),{min:-20,max:20,value:two,show:v=>num(v)+' A'},v=>{two=v;show()})
  b.slider(say('Distance','Abstand'),{min:1,max:6,step:.5,value:gap,show:v=>num(v,1)+' cm'},v=>{gap=v;show()})
  b.button(say('Reverse the right one','Rechten umkehren'),()=>{right.value=two=-two;show()})
  // How far the wires bend is drawn much larger than it would be
  b.clock(past=>{shift+=past;const goal=Math.sign(force())*Math.min(14+gap*7,Math.sqrt(Math.abs(force())*1000)*11);bow+=(goal-bow)*Math.min(1,past*5);redraw()})
  show()
}

/** Lenz: a magnet sinks slowly through a copper tube. */
export function lenz(b){
  // A ball of neodymium iron, 12 mm wide, in a tube 1 m long and 16 mm wide inside. Drag after Levin and others, American Journal of Physics 2006.
  const MASS=.0068,DIPOLE=.86,A=.008,G=9.81,LONG=1,conduct={copper:5.9e7,cold:4.1e8,aluminium:3.6e7,brass:1.5e7,slit:5.9e7,plastic:0},names={copper:say('Copper','Kupfer'),cold:say('Copper, −196 °C','Kupfer, −196 °C'),aluminium:'Aluminium',brass:say('Brass','Messing'),slit:say('Copper, slit','Kupfer, geschlitzt'),plastic:say('Plastic','Kunststoff')}
  const looks={copper:['#7c3f1c','#e39a60'],cold:['#5e4b4a','#c9b0a6'],aluminium:['#5d676b','#d5dde0'],brass:['#6f5316','#e6c668'],slit:['#7c3f1c','#e39a60'],plastic:['#3e5a63','#a9c9d2']}
  let kind='copper',wall=1.5,z=0,v=0,t=0,running=false,other=0,ov=0,done=null,free=null
  // A slit stops the rings of current. Small eddies stay in the wall, taken here as four per cent of the drag.
  const drag=()=>45/1024*MU*MU*DIPOLE*DIPOLE*conduct[kind]*wall/1000/A**4*(kind==='slit'?.04:1),last=()=>drag()?MASS*G/drag():Infinity
  const redraw=b.sheet((c,w,h)=>{
    scene(c,w,h)
    const top=30,low=316,at=q=>top+(low-top)*Math.min(1,q/LONG),pipe=(x,[dark,light],q,magnet)=>{
      const thick=5+(magnet?wall*3.4:5),inner=21
      // Cut open: the wall behind, then both cut edges
      c.fillStyle=upright(c,x-inner,inner*2,light,dark);c.globalAlpha=.34;c.fillRect(x-inner,top,inner*2,low-top);c.globalAlpha=1
      if(magnet&&kind==='slit'){c.fillStyle='#0e191d';c.fillRect(x-3,top,6,low-top)}
      c.fillStyle=upright(c,x-inner-thick,thick,dark,light);c.fillRect(x-inner-thick,top,thick,low-top);c.fillStyle=upright(c,x+inner,thick,light,dark);c.fillRect(x+inner,top,thick,low-top)
      const y=at(q)
      if(magnet&&drag()&&v>.001&&q<LONG){
        // Rings of current above and below the magnet, one with and one against the clock
        const power=Math.min(1,drag()*v/MASS/G)
        for(const s of [-1,1])for(let j=0;j<4;j++){const Y=y+s*(15+j*8);if(Y<top+4||Y>low-4)continue;c.strokeStyle=(s<0?ink.sun:ink.cool);c.globalAlpha=power*(.95-j*.22);c.lineWidth=3-j*.5;c.beginPath();c.ellipse(x,Y,inner+thick/2,7,0,0,7);c.stroke();if(!j){arrow(c,x-s*7,Y+7,x+s*7,Y+7,7)}}
        c.globalAlpha=1
      }
      if(magnet){c.save();c.beginPath();c.rect(x-17,y-17,34,17);c.clip();ball(c,x,y,16,south,'#1f4270');c.restore();c.save();c.beginPath();c.rect(x-17,y,34,17);c.clip();ball(c,x,y,16,north,'#7c2418');c.restore()}
      else ball(c,x,y,16,'#c5cdd0','#4c575b')
    }
    pipe(210,looks[kind],z,true);pipe(430,looks[kind],other,false)
    c.fillStyle=round(c,328,18,'#5a3a1f','#a8743f');box(c,130,333,380,14,4)
    label(c,say('Magnet','Magnet'),210,20,'center');label(c,say('Steel ball','Stahlkugel'),430,20,'center')
    c.strokeStyle=ink.line;c.lineWidth=1.2;for(let i=0;i<=10;i++)line(c,[312,at(i/10)],[i%5?322:328,at(i/10)]);label(c,'0',334,at(0)+5);label(c,'1 m',334,at(1)+5)
  })
  const steady=b.reading(say('Steady speed','Gleichbleibendes Tempo')),clock=b.reading(say('Magnet','Magnet')),ball2=b.reading(say('Steel ball','Stahlkugel')),heat=b.reading(say('Becomes heat','Wird zu Wärme'))
  const pace=()=>{clock(done!==null?num(done,2)+' s':running?num(t,1)+' s':'—');ball2(free!==null?num(free,2)+' s':'—')}
  const show=()=>{
    const s=last();steady(s<4.4?num(s*100,1)+' cm/s':say('it keeps speeding up','es wird immer schneller'));const e=Math.min(s,Math.sqrt(2*G*LONG));heat(num(Math.max(0,1-e*e/2/G/LONG)*100)+' %')
    b.tell({plastic:say('Plastic carries no current, so nothing holds the magnet back.','Kunststoff leitet keinen Strom, also hält nichts den Magneten auf.'),slit:say('The slit cuts the rings of current. The magnet falls almost freely, though copper is all around it.','Der Schlitz zerschneidet die Stromringe. Der Magnet fällt fast frei, obwohl ringsum Kupfer ist.'),cold:say('In liquid nitrogen copper conducts about seven times as well. The currents grow, and the magnet only creeps.','In flüssigem Stickstoff leitet Kupfer etwa siebenmal so gut. Die Ströme wachsen, und der Magnet kriecht nur noch.')}[kind]||say('Copper is not magnetic. But the moving magnet drives rings of current round the wall, and by Lenz’s rule these hold it back: below it they push, above it they pull. The energy of the fall warms the tube.','Kupfer ist nicht magnetisch. Aber der bewegte Magnet treibt Ringe aus Strom durch die Wand, und nach der Lenzschen Regel halten sie ihn auf: Unter ihm schieben sie, über ihm ziehen sie. Die Energie des Falls erwärmt das Rohr.'))
    pace();redraw()
  }
  const reset=()=>{z=v=t=other=ov=0;done=free=null;running=false},drop=()=>{reset();running=true}
  b.button(say('Drop both','Beide fallen lassen'),drop).classList.add('main')
  b.choice(say('Tube','Rohr'),Object.entries(names),kind,q=>{kind=q;reset();show()})
  b.slider(say('Thickness of the wall','Dicke der Wand'),{min:.5,max:4,step:.5,value:wall,show:q=>num(q,1)+' mm'},q=>{wall=q;reset();show()})
  b.clock(past=>{
    if(!running){if((t-=past)<-1.2&&!b.calm&&done===null){drop()}return}
    const n=20,dt=past/n
    for(let i=0;i<n;i++){
      t+=dt
      if(z<LONG){const s=last(),k=drag()/MASS;v=drag()?s+(v-s)*Math.exp(-k*dt):v+G*dt;z+=v*dt;if(z>=LONG)done=t}
      if(other<LONG){ov+=G*dt;other+=ov*dt;if(other>=LONG)free=t}
    }
    if(done!==null&&free!==null)running=false
    pace();redraw()
  },{button:false})
  show()
}

/** Faraday's ring: two coils that only share a magnetic field. */
export function transformer(b){
  const U=12,LAMP=24
  let n1=100,n2=100,kind='ac',closed=true,phase=0,flux=0,kick=0,needle=0,shine2=0,broken=false
  const out=()=>U*n2/n1,redraw=b.sheet((c,w,h)=>{
    scene(c,w,h)
    const x=320,y=180,R=98
    // The iron ring, and the field that runs in it
    c.strokeStyle='#23292c';c.lineWidth=44;c.beginPath();c.arc(x,y,R,0,7);c.stroke();c.strokeStyle='#59646a';c.lineWidth=36;c.beginPath();c.arc(x,y,R,0,7);c.stroke();c.strokeStyle='#7d8a90';c.lineWidth=10;c.beginPath();c.arc(x,y,R+7,0,7);c.stroke()
    const f=flux;if(Math.abs(f)>.03){c.strokeStyle=ink.cool;c.globalAlpha=Math.abs(f);c.lineWidth=2.4;for(let i=0;i<12;i++){const a=i*Math.PI/6+.26,s=Math.sign(f),p=[x+Math.cos(a-s*.1)*R,y+Math.sin(a-s*.1)*R],q=[x+Math.cos(a+s*.1)*R,y+Math.sin(a+s*.1)*R];arrow(c,...p,...q,8)}c.globalAlpha=1}
    // Windings, one drawn for ten
    const wind=(side,n,colour,dark)=>{const m=Math.max(2,Math.round(n/10)),span=Math.min(2.1,m*.13);for(let i=0;i<m;i++){const a=(side<0?Math.PI:0)+(m>1?i/(m-1)-.5:0)*span,u=Math.cos(a),v=Math.sin(a);for(const [wide,col] of [[7,dark],[4.5,colour]]){c.strokeStyle=col;c.lineWidth=wide;line(c,[x+u*(R-25),y+v*(R-25)],[x+u*(R+25),y+v*(R+25)])}}return [-.5,.5].map(q=>[x+Math.cos((side<0?Math.PI:0)+q*span)*(R+26),y+Math.sin((side<0?Math.PI:0)+q*span)*(R+26)]).sort((p,q)=>p[1]-q[1])}
    const [a1,a2]=wind(-1,n1,copper,'#6e3a17'),[b1,b2]=wind(1,n2,'#7fdc8a','#2d6b39')
    c.lineWidth=3;c.strokeStyle=copper;line(c,a1,[150,64],[74,64],[74,136]);line(c,a2,[150,296],[74,296],[74,224])
    if(kind==='ac'){c.fillStyle='#26363c';disc(c,74,180,44);c.strokeStyle='#8fa5a8';c.lineWidth=3;c.beginPath();c.arc(74,180,44,0,7);c.stroke();c.strokeStyle=ink.sun;c.beginPath();for(let i=-26;i<=26;i++)c[i>-26?'lineTo':'moveTo'](74+i,180-Math.sin(i/26*Math.PI+phase)*17);c.stroke()}
    else{c.fillStyle=upright(c,48,52,'#1d272c','#6c7d86');box(c,48,136,52,88,6);c.fillStyle=upright(c,48,52,'#8a4d15','#f0b064');box(c,48,136,52,26,6);label(c,'+',74,157,'center','#fff');label(c,'−',74,214,'center','#fff')
      c.fillStyle='#0e191d';c.fillRect(96,58,36,12);c.fillStyle='#e8c15a';disc(c,96,64,5);disc(c,132,64,5);c.strokeStyle='#e8c15a';c.lineWidth=4;line(c,[96,64],closed?[132,64]:[126,40])}
    c.lineWidth=3;c.strokeStyle='#7fdc8a';line(c,b1,[490,64],[560,64],[560,92]);line(c,b2,[490,296],[560,296],[560,268]);line(c,[560,176],[560,196])
    // Lamp and needle
    const s=Math.min(1.25,shine2);if(s>.02&&!broken){c.globalAlpha=Math.min(1,s);shine(c,560,132,50+66*s,ink.sun);c.globalAlpha=1}
    c.fillStyle=broken?'#4b4b4baa':`rgba(255,236,170,${.1+.75*Math.min(1,s)})`;c.strokeStyle='#dcecf0';c.lineWidth=2;c.beginPath();c.arc(560,132,30,0,7);c.fill();c.stroke();c.strokeStyle=broken?'#111':s>.05?'#fff6d8':'#8d989b';line(c,[560,162],[552,146],[broken?549:554,124],...(broken?[]:[[560,132],[566,124]]));if(broken)line(c,[568,150],[571,128]);else line(c,[566,124],[568,146],[560,162]);c.fillStyle='#b98d3e';box(c,548,160,24,16,3)
    c.fillStyle='#f4efdf';c.strokeStyle='#26343a';c.lineWidth=4;c.beginPath();c.arc(560,232,36,0,7);c.fill();c.stroke();c.lineWidth=1.2;for(let i=-4;i<=4;i++){const a=-Math.PI/2+i*.25;line(c,[560+Math.cos(a)*30,232+Math.sin(a)*30],[560+Math.cos(a)*25,232+Math.sin(a)*25])}
    c.strokeStyle='#c4322b';c.lineWidth=2.4;const a=-Math.PI/2+needle*1.05;line(c,[560,240],[560+Math.cos(a)*27,232+Math.sin(a)*27])
    label(c,num(n1)+say(' turns',' Windungen'),204,30,'center',copper);label(c,num(n2)+say(' turns',' Windungen'),438,30,'center','#7fdc8a')
  })
  const first=b.reading(say('Into the first coil','In die erste Spule')),second=b.reading(say('Out of the second: U · N₂ ÷ N₁','Aus der zweiten: U · N₂ ÷ N₁')),draw=b.reading(say('Current in and out','Strom hinein und heraus'))
  const show=()=>{
    const u=out(),i=u/LAMP;if(kind==='ac'&&u>19)broken=true
    first(num(U)+' V');second(kind==='ac'?num(u,1)+' V':say('only a kick at the switch','nur ein Stoß beim Schalten'));draw(kind!=='ac'?'—':broken?'0':num(i*n2/n1,2)+' A · '+num(i,2)+' A')
    if(switchKey)switchKey.hidden=kind==='ac'
    b.tell(broken?say('Too much for a lamp of 12 volts: its wire is burnt. Take fewer turns, then put in a new lamp.','Zu viel für eine Lampe von 12 Volt: Der Glühdraht ist durchgebrannt. Nimm weniger Windungen und setz dann eine neue Lampe ein.'):kind==='dc'?say('Faraday’s first trial on 29 August 1831. The needle jumps when he closes the switch and jumps back when he opens it. In between it rests, however strong the battery. Only a field that changes makes a current.','Faradays erster Versuch am 29. August 1831. Die Nadel zuckt, wenn er den Schalter schließt, und zuckt zurück, wenn er ihn öffnet. Dazwischen ruht sie, so stark die Batterie auch ist. Nur ein Feld, das sich ändert, macht Strom.')
      :u>13?say('More turns on the right give more voltage, but the first coil has to carry more current for it. Nothing comes for free.','Mehr Windungen rechts geben mehr Spannung, aber die erste Spule muss dafür mehr Strom führen. Geschenkt wird nichts.'):say('No wire joins the two sides. The current to and fro makes the field in the iron change all the time, and this drives a current in the second coil. The turns decide its voltage. The swings are drawn very slowly.','Kein Draht verbindet die beiden Seiten. Der Strom hin und her ändert das Feld im Eisen ständig, und das treibt Strom in der zweiten Spule. Die Windungen bestimmen seine Spannung. Die Schwingungen sind sehr langsam gezeichnet.'))
    if(lampKey)lampKey.hidden=!broken
    redraw()
  }
  let switchKey=null,lampKey=null
  b.choice(say('Source','Quelle'),[['ac',say('Alternating current','Wechselstrom')],['dc',say('Battery, as Faraday','Batterie, wie Faraday')]],kind,v=>{kind=v;closed=v==='ac';broken=false;flux=kick=0;show()})
  switchKey=b.button(say('Close or open the switch','Schalter schließen oder öffnen'),()=>{closed=!closed;kick=closed?1:-1;redraw()})
  b.slider(say('Turns of the first coil','Windungen der ersten Spule'),{min:20,max:200,step:10,value:n1,show:v=>num(v)},v=>{n1=v;show()});b.slider(say('Turns of the second coil','Windungen der zweiten Spule'),{min:20,max:200,step:10,value:n2,show:v=>num(v)},v=>{n2=v;show()})
  lampKey=b.button(say('New lamp','Neue Lampe'),()=>{broken=false;show()})
  b.clock(past=>{
    const ease=(v,to,k)=>v+(to-v)*Math.min(1,past*k)
    if(kind==='ac'){phase+=past*4;flux=-Math.cos(phase)*.95;const u=broken?0:out()/U;needle=ease(needle,Math.max(-1,Math.min(1,Math.sin(phase)*u*.6)),16);shine2=broken?0:ease(shine2,u*u*(.82+.18*Math.cos(phase*2)),6)}
    else{const to=closed?.9:0;flux=ease(flux,to,5);kick=ease(kick,0,4.5);needle=ease(needle,Math.max(-1,Math.min(1,kick*n2/n1*.9)),13);shine2=0}
    redraw()
  })
  show()
}

/** Hertz: standing waves before a wall of zinc. */
export function hertz(b){
  const ROOM=12,X0=62,X1=590,at=m=>X1-m/ROOM*(X1-X0-40)
  let wave=6,place=1.5,wall=true,t=0
  // The field at so many metres before the wall, as it swings, and how far it swings there
  const strong=x=>wall?Math.abs(Math.sin(2*Math.PI*x/wave)):.5,now=x=>wall?Math.sin(2*Math.PI*x/wave)*Math.cos(t):.5*Math.cos(t+2*Math.PI*x/wave)
  const redraw=b.sheet((c,w,h)=>{
    scene(c,w,h)
    const y=150,tall=88
    c.fillStyle=round(c,318,20,'#4a3018','#8a5f35');c.fillRect(0,322,W,38)
    c.strokeStyle=ink.grid;c.lineWidth=1;for(let m=0;m<=ROOM;m+=1){line(c,[at(m),314],[at(m),m%3?320:324]);if(m%3===0)label(c,num(m)+' m',at(m),344,'center')}
    // Wave and how far it reaches
    c.fillStyle='#5cc8ff14';c.beginPath();for(let i=0;i<=120;i++)c.lineTo(at(ROOM*i/120),y-strong(ROOM*i/120)*tall);for(let i=120;i>=0;i--)c.lineTo(at(ROOM*i/120),y+strong(ROOM*i/120)*tall);c.fill()
    c.strokeStyle='#5cc8ff66';c.setLineDash([3,5]);for(const s of [-1,1]){c.beginPath();for(let i=0;i<=120;i++)c.lineTo(at(ROOM*i/120),y+s*strong(ROOM*i/120)*tall);c.stroke()}c.setLineDash([])
    c.strokeStyle=ink.cool;c.lineWidth=2.6;c.beginPath();for(let i=0;i<=160;i++)c.lineTo(at(ROOM*i/160),y-now(ROOM*i/160)*tall);c.stroke()
    c.lineWidth=1.3;for(let i=1;i<40;i++){const m=ROOM*i/40,v=now(m)*tall;if(Math.abs(v)>7){c.strokeStyle='#5cc8ff55';arrow(c,at(m),y,at(m),y-v,5)}}
    // Sender: two rods with plates and a gap for the spark
    const S=at(ROOM)-14;c.strokeStyle='#c79f48';c.lineWidth=6;line(c,[S,66],[S,y-9]);line(c,[S,y+9],[S,234]);c.fillStyle='#aab4b8';box(c,S-20,54,40,14,3);box(c,S-20,232,40,14,3);ball(c,S,y-8,6,'#f6dc92','#7a5a1c');ball(c,S,y+8,6,'#f6dc92','#7a5a1c')
    if(Math.floor(t*3)%2===0||b.calm){shine(c,S,y,30,'#b9c4ff');flash(c,S,y-4,S,y+4,.6,2)}
    c.fillStyle='#5b3b20';box(c,S-4,246,8,72,2)
    if(wall){c.fillStyle=upright(c,X1,14,'#6f7a7e','#cfd8da');c.fillRect(X1,34,12,286);label(c,say('Zinc','Zink'),X1+6,26,'center')}
    // The open ring with its own small gap
    const p=at(place);c.strokeStyle='#0e191d';c.lineWidth=8;c.beginPath();c.arc(p,y,25,-Math.PI/2+.16,Math.PI*1.5-.16);c.stroke();c.strokeStyle=copper;c.lineWidth=4;c.beginPath();c.arc(p,y,25,-Math.PI/2+.16,Math.PI*1.5-.16);c.stroke();c.strokeStyle='#8a5f35';c.lineWidth=5;line(c,[p,y+27],[p,320])
    const s=strong(place);if(s>.12){shine(c,p,y-25,14+44*s,'#c9d2ff');if(Math.random()<.5+s)flash(c,p-4,y-25,p+4,y-25,.7,2)}
  })
  const spark=b.reading(say('Spark in the ring','Funke im Ring')),half=b.reading(say('From one dark place to the next','Von einer dunklen Stelle zur nächsten')),beat=b.reading(say('Swings a second: c ÷ λ','Schwingungen je Sekunde: c ÷ λ'))
  const show=()=>{
    const s=strong(place);spark(s<.12?say('none','keiner'):num(s*100)+' %');half(wall?num(wave/2,2)+' m':say('none','keine'));beat(num(299.79/wave,1)+say(' million',' Millionen'))
    b.tell(!wall?say('Without the wall the waves run on and out of the room. The ring sparks the same everywhere, and nothing tells how long the waves are.','Ohne die Wand laufen die Wellen weiter und hinaus. Der Ring funkt überall gleich, und nichts verrät, wie lang die Wellen sind.')
      :s<.12?say('Here is a node: the wave from the sender and the one thrown back cancel each other. Look for the next one. The way between two of them is half a wavelength.','Hier ist ein Knoten: Die Welle vom Sender und die zurückgeworfene löschen sich aus. Such den nächsten. Der Weg zwischen zweien ist eine halbe Wellenlänge.')
      :say('The sheet of zinc throws the waves back, and they stand still in the room. Hertz carried a ring of wire along and noted where its spark went out. Wavelength times swings gave the speed of light: Maxwell was right.','Das Zinkblech wirft die Wellen zurück, und sie bleiben im Raum stehen. Hertz trug einen Drahtring hindurch und notierte, wo sein Funke erlosch. Wellenlänge mal Schwingungen ergab die Lichtgeschwindigkeit: Maxwell hatte recht.'))
    redraw()
  }
  const slide=b.slider(say('Ring before the wall','Ring vor der Wand'),{min:.2,max:11,step:.05,value:place,show:v=>num(v,2)+' m'},v=>{place=v;show()})
  b.slider(say('Wavelength λ','Wellenlänge λ'),{min:3,max:10,step:.2,value:wave,show:v=>num(v,1)+' m'},v=>{wave=v;show()})
  b.choice(say('Wall','Wand'),[[true,say('Wall of zinc','Wand aus Zink')],[false,say('No wall','Keine Wand')]],wall,v=>{wall=v;show()})
  const canvas=redraw.canvas,move=e=>{const r=canvas.getBoundingClientRect(),k=Math.min(r.width/W,r.height/H),x=(e.clientX-r.left-(r.width-W*k)/2)/k;slide.value=place=Math.max(.2,Math.min(11,(X1-x)/(X1-X0-40)*ROOM));show()}
  canvas.style.touchAction='pan-y';canvas.style.cursor='ew-resize';canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);move(e)});canvas.addEventListener('pointermove',e=>{if(canvas.hasPointerCapture(e.pointerId))move(e)})
  b.clock(past=>{t+=past*3.2;redraw()})
  show()
}

/** Tesla: two circuits that swing in step. */
export function tesla(b){
  let c1=26,c2=30,run=null,time=0,spark=0,next=.2,aims=[]
  const calc=()=>{run=swings(c1,c2)},height=()=>Math.max(0,run.peak-120)/230
  const redraw=b.sheet((c,w,h)=>{
    scene(c,w,h)
    const x=196,top=72,low=262,size=26+c2*.62,part=Math.min(1,run.peak/350)
    if(spark>0)shine(c,x,top,90+150*part,'#8f9cff')
    // Table, first coil of thick copper, second coil of thin wire, ring on top
    c.fillStyle=round(c,290,20,'#4a3018','#9a6b3c');box(c,30,292,350,16,4)
    const turns=(from,to)=>{for(let i=5;i>=0;i--){const r=46+i*13;for(const [wide,col] of [[8,'#6e3a17'],[5,copper]]){c.strokeStyle=col;c.lineWidth=wide;c.beginPath();c.ellipse(x,264,r,r*.2,0,from,to);c.stroke()}}}
    turns(Math.PI,Math.PI*2)
    c.fillStyle=upright(c,x-25,50,'#5b2c12','#e0935a');c.fillRect(x-25,top+14,50,low-top+14);c.strokeStyle='#3b1a0855';c.lineWidth=1;for(let y=top+18;y<low+26;y+=3.2)line(c,[x-25,y],[x+25,y])
    c.fillStyle='#cfd6d8';box(c,x-29,top+8,58,7,2);box(c,x-32,low+24,64,8,2)
    turns(0,Math.PI)
    const g=c.createLinearGradient(0,top-15,0,top+13);g.addColorStop(0,'#f8fbfc');g.addColorStop(.45,'#aab6bb');g.addColorStop(1,'#47535a');c.fillStyle=g;box(c,x-size,top-15,size*2,28,14)
    // Condenser and spark gap on the left
    c.strokeStyle=copper;c.lineWidth=3;line(c,[52,221],[52,250]);line(c,[52,200],[52,176],[16,176],[16,284],[96,284],[104,274])
    c.fillStyle='#9fb1b6';c.fillRect(28,216,48,5);c.fillRect(28,200,48,5);ball(c,52,252,6,'#e8eef0','#5b676c');ball(c,74,252,6,'#e8eef0','#5b676c');c.strokeStyle=copper;line(c,[80,252],[88,258]);if(spark>0){shine(c,63,252,26,'#c9d2ff');flash(c,57,252,69,252,.8,2)}
    // Flashes from the ring; a lamp without a wire glows in the field
    if(spark>0)for(const [a,l] of aims)flash(c,x+Math.cos(a)*size*.96,top-1+Math.sin(a)*13,x+Math.cos(a)*(size+l),top+Math.sin(a)*(13+l))
    const glow=spark>0?Math.min(1,run.peak/220):0;c.save();c.translate(362,196);c.rotate(-1.05);if(glow){c.globalAlpha=glow;c.shadowColor='#bfe6ff';c.shadowBlur=26}c.fillStyle=glow?'#eaf6ff':'#33454c';box(c,-46,-6,92,12,6);c.shadowBlur=0;c.globalAlpha=1;c.fillStyle='#c5cdd0';box(c,-52,-6,9,12,2);box(c,43,-6,9,12,2);c.restore()
    // How both circuits swing after one spark
    const X=424,L=200,draw=(col,row,y,colour,full)=>{c.strokeStyle=ink.grid;c.lineWidth=1;line(c,[X,y],[X+L,y]);c.strokeStyle=colour;c.lineWidth=1.3;c.beginPath();run.rows.forEach((p,i)=>c.lineTo(X+i/run.rows.length*L,y-p[col]/full*44));c.stroke()}
    draw(0,0,104,copper,10);draw(1,0,232,'#b9c4ff',370)
    label(c,say('First circuit','Erster Kreis'),X,46);label(c,say('Second circuit','Zweiter Kreis'),X,176);label(c,say('240 millionths of a second','240 Millionstelsekunden'),X+L,302,'right')
  })
  const f1=b.reading(say('First circuit swings at','Erster Kreis schwingt mit')),f2=b.reading(say('Second circuit','Zweiter Kreis')),volts=b.reading(say('Highest voltage on top','Höchste Spannung oben'))
  const show=()=>{
    calc();f1(num(run.f1)+' kHz');f2(num(run.f2)+' kHz');volts(num(run.peak)+' kV')
    const off=run.f1/run.f2-1
    b.tell(Math.abs(off)<.035?say('In step! Each swing of the first circuit pushes the second at the right moment, like a child on a swing. After a few beats most of the energy is on top, and the air gives way.','Im Takt! Jede Schwingung des ersten Kreises stößt den zweiten im richtigen Augenblick an, wie ein Kind auf der Schaukel. Nach wenigen Takten ist die meiste Energie oben, und die Luft gibt nach.')
      :off>0?say('The first circuit swings too fast. A larger condenser slows it down. Watch both frequencies.','Der erste Kreis schwingt zu schnell. Ein größerer Kondensator macht ihn langsamer. Achte auf beide Frequenzen.'):say('The first circuit swings too slowly. Take a smaller condenser, or a larger ring on top.','Der erste Kreis schwingt zu langsam. Nimm einen kleineren Kondensator oder oben einen größeren Ring.'))
    redraw()
  }
  const fire=()=>{spark=.16;const l=height()*105;aims=l>4?Array.from({length:1+Math.round(height()*3)},()=>[-Math.PI*(Math.random()*1.1-.05),l*(.7+Math.random()*.5)]):[]}
  const tune=b.slider(say('Condenser of the first circuit','Kondensator des ersten Kreises'),{min:15,max:60,step:.5,value:c1,show:v=>num(v,1)+' nF'},v=>{c1=v;show()})
  b.slider(say('Size of the ring on top','Größe des Rings oben'),{min:22,max:45,value:c2,show:v=>num(v)+' pF'},v=>{c2=v;show()})
  b.button(say('Bring them into step','In Takt bringen'),()=>{tune.value=c1=Math.round(25e-3*c2/20e-6/1000*2)/2;show();fire()})
  // Far fewer sparks than a real coil gives, and no flicker for those who want calm
  b.clock(past=>{time+=past;if(spark>0){spark-=past;redraw()}if(time>next){next=time+.55+Math.random()*.5;fire();redraw()}})
  if(b.calm)fire()
  show()
}

/** Onnes and Meissner: a cold conductor without resistance, and a magnet above it. */
export function levitate(b){
  // A magnet of 8 by 3 mm. It is held up by its mirror image in the conductor: 3 μ₀ m² ÷ (64 π h⁴), for a wide disc that lets no field in.
  const DIPOLE=.144,WEIGHT=.0011,stuffs={ybco:{t:92,name:say('Ceramic (YBCO)','Keramik (YBCO)'),dark:'#1b1d22',light:'#50555f',from:20,to:140},lead:{t:7.2,name:say('Lead','Blei'),dark:'#3f474c',light:'#97a2a8',from:1,to:15}}
  let kind='ybco',temp=130,load=0,high=0,speed=0
  const cold=()=>temp<stuffs[kind].t,lift=()=>(3*MU*DIPOLE*DIPOLE/(64*Math.PI*(WEIGHT+load/1000)*9.81))**.25*1000
  const redraw=b.sheet((c,w,h)=>{
    scene(c,w,h)
    const x=230,face=262,K=7.4,y=face-12-high*K,{t:edge,dark,light,from,to}=stuffs[kind],up=(face-y)
    // Lines of the magnet's field; the cold disc adds a mirror image below its face
    const out=cold()?1:0,B=(px,py)=>{let u=0,v=0;for(const [my,s] of [[y,1],[face*2-y,out]]){if(!s)continue;const dx=px-x,dy=py-my,r2=dx*dx+dy*dy+30,r5=r2**2.5;u+=s*(3*dx*dx-r2)/r5;v+=s*3*dx*dy/r5}return [u,v]}
    c.save();c.beginPath();c.rect(0,0,412,H);c.clip();c.lineWidth=1.5
    for(const s of [-1,1])for(let i=0;i<9;i++){
      const a=s*(.22+i*.3),p=[[x+Math.cos(a)*24,y+Math.sin(a)*13]];let [px,py]=p[0]
      for(let n=0;n<260;n++){let [u,v]=B(px,py);const m=Math.hypot(u,v)||1;const mx=px+u/m*2,my=py+v/m*2;[u,v]=B(mx,my);const q=Math.hypot(u,v)||1;px+=u/q*4;py+=v/q*4;if(out&&py>face-1)py=face-1;p.push([px,py]);if(px<-20||px>440||py<-20||py>380||Math.hypot(px-x,py-y)<15)break}
      c.strokeStyle='#5cc8ff70';line(c,...p);line(c,...p.map(([px,py])=>[2*x-px,py]))
    }
    c.restore()
    // Dish with the cold liquid and the disc in it
    const frost=Math.max(0,Math.min(1,(150-temp)/90));c.fillStyle=`rgba(190,225,240,${.1+.22*frost})`;box(c,92,face+4,276,54,8);c.strokeStyle='#d7e6ea88';c.lineWidth=3;c.beginPath();c.moveTo(88,face-6);c.lineTo(88,face+52);c.quadraticCurveTo(88,face+62,98,face+62);c.lineTo(362,face+62);c.quadraticCurveTo(372,face+62,372,face+52);c.lineTo(372,face-6);c.stroke()
    c.globalAlpha=out?.88:.6;c.fillStyle=upright(c,130,200,dark,light);box(c,130,face,200,34,3);c.globalAlpha=1;if(out){c.strokeStyle='#bfe9ff';c.lineWidth=2;line(c,[132,face],[328,face])}
    if(frost>.1)for(let i=0;i<7;i++){const g=c.createRadialGradient(110+i*40,face+2,2,110+i*40,face+2,40);g.addColorStop(0,`rgba(235,246,250,${.17*frost})`);g.addColorStop(1,'rgba(235,246,250,0)');c.fillStyle=g;disc(c,110+i*40,face+2,40)}
    // The magnet lies flat, its north pole to the right
    c.fillStyle='#0006';c.beginPath();c.ellipse(x,face-1,28,3.5,0,0,7);c.fill()
    c.fillStyle=round(c,y-11,22,'#7c2418',north);c.beginPath();c.roundRect(x,y-11,29,22,[0,4,4,0]);c.fill();c.fillStyle=round(c,y-11,22,'#1f4270',south);c.beginPath();c.roundRect(x-29,y-11,29,22,[4,0,0,4]);c.fill();label(c,'N',x+15,y+5,'center','#fff');label(c,'S',x-15,y+5,'center','#fff')
    if(load){c.fillStyle=round(c,y-31,20,'#6d4e16','#e2bd63');const q=9+load*2.2;box(c,x-q,y-29,q*2,18,3)}
    if(out&&up>30){c.strokeStyle=ink.sun;c.lineWidth=2;arrow(c,x+62,face-2,x+62,y+2,7);arrow(c,x+62,y+2,x+62,face-2,7)}
    // Resistance over temperature, as Onnes saw it break off
    const X=432,Y=252,L=182,T=170,px=q=>X+(q-from)/(to-from)*L,py=q=>Y-(q<edge?0:(.32+.5*(q-edge)/(to-edge)))*T
    c.strokeStyle=ink.line;c.lineWidth=1.4;line(c,[X,Y-T],[X,Y],[X+L,Y]);c.strokeStyle=ink.warm;c.lineWidth=2.6;line(c,[X,Y],[px(edge),Y],[px(edge),py(edge)],[px(to),py(to)]);c.fillStyle='#fff';disc(c,px(temp),py(temp),6);label(c,say('Resistance','Widerstand'),X+8,Y-T+4);label(c,say('Temperature','Temperatur'),X+L,Y+42,'right');label(c,num(edge,edge<10?1:0)+' K',px(edge),Y+22,'center',ink.warm)
  })
  const deg=b.reading(say('Temperature','Temperatur')),float=b.reading(say('It floats at','Er schwebt in'))
  const show=()=>{
    deg(num(temp-273.15)+' °C');float(cold()?num(lift(),1)+' mm':say('it lies there','er liegt auf'))
    b.tell(cold()?say('The disc has lost all resistance. Currents run in its skin without end and push the field out, as if a second magnet lay mirrored below. That carries the magnet. A real disc lets some field in and holds the magnet in place, this one is ideal.','Die Scheibe hat jeden Widerstand verloren. In ihrer Haut kreisen Ströme ohne Ende und drängen das Feld hinaus, als läge darunter gespiegelt ein zweiter Magnet. Das trägt den Magneten. Eine wirkliche Scheibe lässt etwas Feld hinein und hält den Magneten fest, diese hier ist ideal.')
      :kind==='lead'?say('Lead has to be cooled with liquid helium to 7.2 kelvin. In 1933 Meissner and Ochsenfeld found with lead and tin that the field is driven out at that moment.','Blei muss man mit flüssigem Helium auf 7,2 Kelvin kühlen. 1933 fanden Meißner und Ochsenfeld an Blei und Zinn, dass das Feld in diesem Augenblick hinausgedrängt wird.'):say('The field runs through the warm disc as if it were not there. Cool it below 92 kelvin. Liquid nitrogen at 77 kelvin is enough.','Das Feld läuft durch die warme Scheibe, als wäre sie nicht da. Kühl sie unter 92 Kelvin. Flüssiger Stickstoff mit 77 Kelvin genügt.'))
    redraw()
  }
  const slider=b.slider(say('Temperature','Temperatur'),{min:0,max:100,step:.5,value:92,show:()=>num(temp,kind==='lead'?1:0)+' K'},v=>{const {from,to}=stuffs[kind];temp=from+(to-from)*v/100;slider.value=v;show()})
  const put=q=>{const {from,to}=stuffs[kind];temp=q;slider.value=(q-from)/(to-from)*100;show()}
  b.button(say('Pour in the cold liquid','Kalte Flüssigkeit eingießen'),()=>{chill=true}).classList.add('main')
  b.choice(say('Disc','Scheibe'),Object.entries(stuffs).map(([id,{name}])=>[id,name]),kind,v=>{kind=v;chill=false;put(v==='lead'?12:130)})
  b.slider(say('Load on the magnet','Last auf dem Magneten'),{min:0,max:10,step:.5,value:load,show:v=>num(v,1)+' g'},v=>{load=v;show()})
  let chill=!b.calm
  b.clock(past=>{
    const {t:edge,from,to}=stuffs[kind],goal=kind==='lead'?4.2:77
    if(chill){const q=temp-past*(to-from)*.16;if(q<=goal){chill=false;put(goal)}else put(q)}
    const to2=cold()?lift():0,before=high
    speed+=((to2-high)*60-speed*5)*past;high+=speed*past;if(high<0){high=0;speed=Math.abs(speed)*.2}
    if(Math.abs(before-high)>.004)redraw()
  },{button:false})
  put(temp)
}
