import {say,num,disc,line} from '../labs/bench.js'
import {bar,held,matter,shadow,shape,top} from './matter.js'

/** Hero's machine: the weight of a coin opens the valve until the coin slides off. */
export function vending(s){
  let coin=[92,216],state='rest',pan=0,cup=0,water=0,time=0,sold=0
  const slot=[212,58]
  s.paint(c=>{
    top(c)
    shadow(c,250,272,104,8);bar(c,'stone',160,64,190,206,4)
    // The front is cut open to show the works.
    c.fillStyle='#161d20';c.beginPath();c.roundRect(176,82,158,132,4);c.fill()
    bar(c,'stone',150,52,210,16,3);c.fillStyle='#0b1012';c.fillRect(200,56,24,6)
    c.fillStyle='#4aa3d655';c.fillRect(270,132+cup*3,58,80-cup*3);c.strokeStyle='#8fc9e8';c.lineWidth=1.4;line(c,[270,132+cup*3],[328,132+cup*3])
    c.strokeStyle=matter(c,'bronze',0,130,0,214);c.lineWidth=4;line(c,[268,124],[268,212],[330,212],[330,124])
    // The beam: pan on the left, valve rod on the right.
    const tip=pan*.3
    c.save();c.translate(248,106);c.rotate(-tip);bar(c,'brass',-46,-3,96,6);c.restore()
    const px=248-44*Math.cos(tip),py=106+44*Math.sin(tip),qx=248+48*Math.cos(tip),qy=106-48*Math.sin(tip)
    bar(c,'bronze',244,84,8,24)
    c.strokeStyle='#d6b56a';c.lineWidth=1.4;line(c,[px,py],[px-14,py+22]);line(c,[px,py],[px+14,py+22])
    c.save();c.translate(px,py+24);c.rotate(-tip*1.3);bar(c,'brass',-18,-2,36,5);c.restore()
    c.strokeStyle='#cfd8da';c.lineWidth=2.4;line(c,[qx,qy],[qx,qy+92]);bar(c,'bronze',qx-9,qy+92,18,10)
    // Spout and bowl.
    bar(c,'bronze',330,202,36,9);bar(c,'bronze',358,202,9,16)
    if(water>.02){c.strokeStyle='#8fd0f0';c.lineWidth=2+4*water;line(c,[362,218],[362+Math.sin(time*30)*.8,248])}
    c.fillStyle=matter(c,'clay',334,0,392,0);c.beginPath();c.moveTo(334,240);c.quadraticCurveTo(338,268,356,270);c.lineTo(370,270);c.quadraticCurveTo(388,268,392,240);c.fill()
    c.fillStyle='#7cc4ea';c.beginPath();c.ellipse(363,241,28*Math.min(1,.4+cup*.12),4*Math.min(1,cup*.4),0,0,7);c.fill()
    c.fillStyle='#8c6b35';for(let i=0;i<Math.min(9,sold);i++){c.beginPath();c.ellipse(196+i%3*12,208-Math.floor(i/3)*4,7,2.6,0,0,7);c.fill()}
    const [x,y]=coin;c.fillStyle=matter(c,'bronze',x-13,y-13,x+13,y+13);disc(c,x,y,13);c.strokeStyle='#f0c78a';c.lineWidth=1.2;c.beginPath();c.arc(x,y,9.5,0,7);c.stroke();c.fillStyle='#4a2f1a';c.font='600 11px serif';c.textAlign='center';c.fillText('V',x,y+4)
  })
  let speed=0
  s.step(past=>{
    time+=past
    if(state==='fall'){speed+=700*past;coin[1]+=speed*past;coin[0]=205;if(coin[1]>112){state='pan';s.tone(1900,{length:.25,loud:.05})}}
    if(state==='pan'){pan=Math.min(1,pan+past*3);coin=[206+(pan>=1?(time-landed)*9:0),108+pan*13];if(pan<1)landed=time;if(coin[0]>224||coin[0]<190||time-landed>1.7){state='slide';speed=0}}
    if(state==='slide'){speed+=700*past;coin[1]+=speed*past;coin[0]-=26*past;if(coin[1]>204){state='rest';sold++;coin=[92,216];s.tell(say('The coin slid off the pan, the beam swung back and closed the valve. One coin, one measure of holy water.','Die Münze rutschte von der Schale, der Balken schwang zurück und schloss das Ventil. Eine Münze, ein Maß Weihwasser.'))}}
    if(state!=='pan')pan=Math.max(0,pan-past*4)
    water+=((pan>.6?1:0)-water)*Math.min(1,past*9);cup=water>.1?Math.min(5,cup+past*2.4):Math.max(0,cup-past*(state==='rest'?.35:0))
    return state!=='rest'||water>.01||cup>.01||pan>0
  })
  let landed=0
  const throwIn=()=>{if(state!=='rest')return;state='fall';speed=0;coin=[205,60]}
  s.handle({name:say('Coin of five drachmas','Münze zu fünf Drachmen'),at:()=>coin,r:22,press:throwIn,every:5.5,first:.8,
    move(x,y){if(state==='rest')coin=[held(x,20,460),held(y,20,250)]},
    drop(){if(state!=='rest')return;if(Math.hypot(coin[0]-slot[0],coin[1]-slot[1])<46)throwIn();else{coin=[92,216];s.tell(say('Drop it into the slot on top.','Wirf sie oben in den Schlitz.'))}}})
}

/** The mill: water, wheel, two gears and a stone that turns faster than the wheel. */
export function mill(s){
  let gate=0,turn=0,speed=0,flour=0,time=0,told=0
  s.paint(c=>{
    top(c,276)
    c.fillStyle='#33443a';c.fillRect(0,60,86,220);bar(c,'stone',0,52,96,12)
    // Head race, sluice and jet.
    c.fillStyle='#4aa3d6aa';c.fillRect(0,36,84,16)
    const flow=speed/2.2
    if(gate>.02){c.fillStyle='#7cc4eacc';shape(c,[[84,52-gate*15],[112,50-gate*8],[128,74],[128,96],[112,80],[84,52]],true);c.fill();c.strokeStyle='#d9f1fc';c.lineWidth=1.2;for(let i=0;i<4;i++){const k=(time*2+i/4)%1;line(c,[88+k*36,46+k*k*36],[94+k*36,48+k*k*42])}}
    bar(c,'wood',80,16-gate*16,8,38);bar(c,'wood',70,8-gate*16+4,28,8)
    // The overshot wheel.
    c.save();c.translate(156,176);c.rotate(turn)
    c.strokeStyle=matter(c,'wood',-90,-90,90,90);c.lineWidth=9;c.beginPath();c.arc(0,0,82,0,7);c.stroke();c.lineWidth=5;c.beginPath();c.arc(0,0,64,0,7);c.stroke()
    for(let i=0;i<8;i++){c.rotate(Math.PI/4);c.lineWidth=6;line(c,[0,0],[0,-80])}
    for(let i=0;i<20;i++){c.rotate(Math.PI/10);c.strokeStyle='#a87648';c.lineWidth=4;line(c,[0,-64],[11,-88])}
    c.restore()
    for(let i=0;i<7&&flow>.05;i++){const a=turn+i*Math.PI/10,b=(a%(Math.PI)+Math.PI)%Math.PI;c.fillStyle='#8fd0f0b0';disc(c,156+Math.sin(b)*76,176-Math.cos(b)*76,5*Math.min(1,flow+.3))}
    if(flow>.05){c.fillStyle='#4aa3d680';c.beginPath();c.ellipse(168,272,92,7,0,0,7);c.fill()}
    // The shaft with the upright gear, the lantern gear and the stones.
    bar(c,'wood',156,169,176,14)
    c.save();c.translate(322,176);c.fillStyle=matter(c,'wood',0,-58,0,58);c.beginPath();c.ellipse(0,0,13,56,0,0,7);c.fill()
    for(let i=0;i<14;i++){const a=turn+i*Math.PI/7;if(Math.cos(a)>-.2)bar(c,'wood',8+3*Math.cos(a),Math.sin(a)*52-3,13,6)}
    c.restore()
    bar(c,'iron',361,84,8,120)
    for(const y of [112,140])bar(c,'wood',340,y,50,7)
    for(let i=0;i<6;i++){const a=turn*2.6+i*Math.PI/3;if(Math.cos(a)>-.1)bar(c,'wood',363+Math.sin(a)*21,118,5,24)}
    bar(c,'stone',316,82,98,18,5);bar(c,'stone',322,60,86,20,5)
    c.fillStyle='#5f594f';for(let i=0;i<4;i++){const a=turn*2.6+i*Math.PI/2;if(Math.cos(a)>0)c.fillRect(363+Math.sin(a)*40,62,4*Math.cos(a)+.5,16)}
    c.fillStyle=matter(c,'wood',340,0,390,0);shape(c,[[338,22],[392,22],[372,56],[358,56]]);c.fill();c.fillStyle='#e2b85c';c.beginPath();c.ellipse(365,23,25,5,0,0,7);c.fill()
    if(flow>.1){c.fillStyle='#f4ead2';for(let i=0;i<8;i++){const k=(time*1.7+i/8)%1;c.fillRect(413+Math.sin(i*9)*4,98+k*(172-flour*1.1),2,2)}}
    c.fillStyle='#f4ead2';shape(c,[[414-26-flour*.4,276],[414,276-flour],[414+26+flour*.4,276]],false);if(flour>1)c.fill()
  })
  s.step(past=>{
    time+=past
    speed+=(gate*2.2-speed)*Math.min(1,past*.9);turn+=speed*past
    flour=Math.min(46,flour+speed*past*1.3)
    if(s.touched&&gate>.1&&time-told>4){told=time;s.tell(say(`The wheel makes ${num(speed*60/2/Math.PI)} turns a minute, the stone ${num(speed*2.6*60/2/Math.PI)}: a large gear drives a small one.`,`Das Rad macht ${num(speed*60/2/Math.PI)} Umdrehungen in der Minute, der Stein ${num(speed*2.6*60/2/Math.PI)}: Ein großes Zahnrad treibt ein kleines.`))}
    return speed>.004||gate>.02
  })
  s.handle({name:say('Sluice gate','Schieber am Wasser'),at:()=>[84,30-gate*16],r:26,stride:8,move(_,y){gate=held((30-y)/16,0,1);if(gate<.05&&s.touched)s.tell(say('Closed. The wheel runs down.','Zu. Das Rad läuft aus.'))},demo:t=>[0,30-16*Math.min(1,t/2)]})
}

/** Ctesibius: two pistons take turns, so that the jet hardly stops. */
export function pump(s){
  let tilt=.25,was=tilt,moving=0,jet=0,height=0,time=0,drops=[]
  s.paint(c=>{
    top(c,284)
    c.fillStyle='#4aa3d64d';c.fillRect(110,232,260,54);c.strokeStyle='#8fc9e8';c.lineWidth=1.4;line(c,[110,232],[370,232]);bar(c,'wood',102,226,8,62);bar(c,'wood',370,226,8,62);bar(c,'wood',102,282,276,8)
    const lift={180:-Math.sin(tilt)*62,300:Math.sin(tilt)*62}
    for(const x of [180,300]){
      const y=172-lift[x]
      c.fillStyle='#6fc0e8a0';c.fillRect(x-20,y,40,254-y)
      c.fillStyle='#d79b5533';c.strokeStyle=matter(c,'bronze',x-26,0,x+26,0);c.lineWidth=6;line(c,[x-23,128],[x-23,256],[x-8,256]);line(c,[x+8,256],[x+23,256],[x+23,128])
      bar(c,'iron',x-19,y-12,38,14);bar(c,'iron',x-3,92-lift[x],6,y-104+lift[x]+12)
      // The flap in the floor opens when the piston rises.
      const rising=(x===180)===(moving<0)&&Math.abs(moving)>.05
      c.strokeStyle='#ffd166';c.lineWidth=3;line(c,[x-8,256],rising?[x+2,246]:[x+8,256])
    }
    bar(c,'bronze',200,240,80,10);bar(c,'bronze',235,80,10,166)
    c.fillStyle=matter(c,'bronze',222,0,258,0);c.beginPath();c.roundRect(222,176,36,46,10);c.fill()
    // The beam above and its post, the nozzle on top.
    c.save();c.translate(240,92);c.rotate(-tilt);bar(c,'wood',-150,-6,300,12,5);bar(c,'brass',-150,-9,26,18,6);c.restore()
    c.strokeStyle='#ffffff22';c.fillStyle='#e9c46a';disc(c,240,92,6)
    bar(c,'bronze',235,46,10,42);c.save();c.translate(240,46);c.rotate(-.5);bar(c,'bronze',-4,-20,8,22);c.restore()
    c.fillStyle='#a9def7';for(const [x,y] of drops)disc(c,x,y,2.4)
  })
  s.step(past=>{
    time+=past
    const v=past?(tilt-was)/past:0;was=tilt;moving+=(v-moving)*Math.min(1,past*16)
    // The air in the vessel evens out the strokes.
    height+=(Math.min(1.6,Math.abs(moving))-height)*Math.min(1,past*2.6);jet+=height*past*90
    while(jet>1){jet--;const push=95+85*height;drops.push([232,30,-Math.sin(.95)*push*(.9+Math.random()*.2),-Math.cos(.95)*push*(.9+Math.random()*.2)])}
    for(const d of drops){d[3]+=230*past;d[0]+=d[2]*past;d[1]+=d[3]*past}
    drops=drops.filter(([,y])=>y<284)
    if(s.touched&&height>.8)s.tell(say('While one piston presses, the other draws in water. Air in the vessel between them keeps the jet going at each turn.','Während ein Kolben drückt, saugt der andere Wasser an. Luft im Kessel dazwischen hält den Strahl beim Wechsel aufrecht.'))
    return drops.length>0||height>.01||Math.abs(moving)>.01
  })
  s.handle({name:say('Lever of the pump','Hebel der Pumpe'),at:()=>[240-137*Math.cos(tilt),92+137*Math.sin(tilt)],r:26,stride:44,move(_,y){tilt=Math.asin(held((y-92)/137,-.42,.42))},demo:t=>[0,92+52*Math.sin(t*3.1)]})
}
