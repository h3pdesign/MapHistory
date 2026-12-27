import {say,num,disc,line,shine,ball} from '../labs/bench.js'
import {held,shape,words} from '../exhibits/matter.js'
import {along,curve,flesh,knob,label,mix,tube,wave} from './touch.js'

const soft=k=>k*k*(3-2*k)

// Three exhibits of the wing on the beginning of life: the cycle, the first ten days, and the weeks to birth.
// Drawings to explain. The numbers come from the sources that docs/biology.md names.

/** Ovary, lining of the womb and hormones through the days of a cycle. */
export function cycle(s){
  let at=0,said=-1
  const day=()=>1+Math.round(at*27)
  const hormones=[
    {name:['Oestrogen','Östrogen'],colour:'#ff9ec4',of:d=>.12+.8*wave(d-12.6,2.8)+.42*wave(d-21,4)},
    {name:['Progesterone','Progesteron'],colour:'#ffd166',of:d=>.05+.86*wave(d-21.5,4)},
    {name:['LH','LH'],colour:'#7ad0ff',of:d=>.1+.86*wave(d-13.2,.9)}
  ]
  const thick=d=>d<5.5?mix(1,.16,d/5.5):d<14?mix(.16,.82,(d-5.5)/8.5):mix(.82,1,held((d-14)/8,0,1))
  const phases=[[5,say('Days 1 to 5: the period. Without a pregnancy the womb sheds its lining, with a little blood.','Tag 1 bis 5: die Regel. Ohne Schwangerschaft stößt die Gebärmutter ihre Schleimhaut ab, mit etwas Blut.')],[12,say('An egg ripens in its follicle. Its hormone oestrogen lets the lining grow again.','Eine Eizelle reift in ihrem Bläschen. Dessen Hormon Östrogen lässt die Schleimhaut wieder wachsen.')],
    [15,say('Ovulation, here on day 14: a surge of the hormone LH opens the follicle. The egg lives about a day.','Eisprung, hier am Tag 14: Eine Welle des Hormons LH öffnet das Bläschen. Die Eizelle lebt etwa einen Tag.')],[25,say('The empty follicle makes progesterone. The lining is thick and ready for an embryo.','Das leere Bläschen bildet Progesteron. Die Schleimhaut ist dick und bereit für einen Embryo.')],[29,say('Without an embryo the hormones fall, and the cycle starts anew. 21 to 32 days are usual, not only 28.','Ohne Embryo sinken die Hormone, und der Zyklus beginnt neu. Üblich sind 21 bis 32 Tage, nicht nur 28.')]]
  const tell=()=>{const i=phases.findIndex(([to])=>day()<=to);if(i!==said){said=i;s.tell(phases[i][1])}}
  const X=d=>mix(56,424,(d-1)/27),knobs=knob(s,{name:say('Day','Tag'),a:[56,296],b:[424,296],value:()=>at,set(v){at=v;tell()},demo:t=>(t*.075)%1})
  s.paint(c=>{
    const d=1+at*27
    for(const [from,to,colour] of [[1,5.5,'#c0392f26'],[12.8,15.2,'#7ad0ff26']]){c.fillStyle=colour;c.fillRect(X(from),18,X(to)-X(from),262)}
    // The ovary: a row of what the follicle becomes.
    words(c,say('Ovary','Eierstock'),16,18,{align:'left',size:14,colour:'#dfe8e6'})
    for(const k of [2,5,8,11,14,18,22,26]){
      const near=wave(k-d,1.8),x=X(k),y=56,r=k<14?4+k*1.35:k===14?15:mix(16,6,(k-18)/9);c.globalAlpha=.45+.55*near
      if(k<14){ball(c,x,y,r,'#f6cfc0','#b8685f');c.fillStyle='#ffe9b0';disc(c,x-r*.25,y+r*.2,Math.min(5,r*.42))}
      else if(k===14){c.fillStyle='#b8685f';c.beginPath();c.arc(x,y,r,-.7,4.1);c.lineTo(x,y);c.fill();ball(c,x+8,y-26,5.5,'#fff3c4','#d9a441')}
      else ball(c,x,y,r,'#ffe08a','#b27c1c')
    }
    c.globalAlpha=1
    // The lining.
    label(c,say('Lining of the womb','Schleimhaut der Gebärmutter'),16,104,'left')
    c.fillStyle='#7f3530';c.fillRect(56,158,368,10);c.fillStyle='#d9736c';c.beginPath();c.moveTo(56,159);for(let k=1;k<=28;k+=.25)c.lineTo(X(k),159-46*thick(k)-(k>5?Math.sin(k*11)*1.2:Math.sin(k*17)*2.4));c.lineTo(424,159);c.fill()
    c.strokeStyle='#8c2b28';c.lineWidth=1.3;for(let k=2;k<28;k+=1.3){const h=46*thick(k);c.beginPath();c.moveTo(X(k),158);c.bezierCurveTo(X(k)+5,158-h*.3,X(k)-5,158-h*.6,X(k),160-h*.86);c.stroke()}
    c.fillStyle='#c0392f';for(let i=0;i<8;i++){const k=1.2+i*.5;disc(c,X(k),112+i*17%30,2.2)}
    // Hormones.
    hormones.forEach(({name,colour,of},i)=>{c.strokeStyle=colour;c.lineWidth=2.4;c.beginPath();for(let k=1;k<=28;k+=.25)c.lineTo(X(k),276-84*of(k));c.stroke();c.fillStyle=colour;disc(c,X(d),276-84*of(d),4.5);words(c,say(...name),[92,300,206][i],190,{size:14,colour})})
    c.strokeStyle='#ffffff90';c.lineWidth=1.2;line(c,[X(d),24],[X(d),284])
    knobs(c);words(c,`${say('Day','Tag')} ${day()}`,X(d)<390?X(d)+8:X(d)-8,38,{bold:true,colour:'#ffd166',align:X(d)<390?'left':'right'})
  })
}

/** From the meeting of egg and sperm to the lining of the womb. */
export function journey(s){
  let at=0,time=0,said=-1
  const day=()=>at*10,way=curve([[392,92],[356,58],[304,54],[262,66],[230,92],[206,128],[196,170],[184,196]])
  const steps=[[.4,say('In the tube hundreds of sperm loosen the coat of the egg. When one gets in, the egg closes to all others.','Im Eileiter lockern Hunderte Spermien die Hülle der Eizelle. Sobald eines eindringt, verschließt sie sich für alle anderen.')],[1.6,say('The two sets of 23 chromosomes join. After about a day the cell divides for the first time.','Die beiden Sätze von 23 Chromosomen vereinen sich. Nach etwa einem Tag teilt sich die Zelle zum ersten Mal.')],[4.3,say('Four cells, eight, sixteen: they grow in number, not in size, while fine hairs move them on.','Vier Zellen, acht, sechzehn: Sie werden mehr, nicht größer, während feine Härchen sie weiterschieben.')],[6.4,say('A hollow ball of about a hundred cells reaches the womb. The inner group will be the child, the shell the placenta.','Eine Hohlkugel aus rund hundert Zellen erreicht die Gebärmutter. Die innere Gruppe wird das Kind, die Schale die Plazenta.')],[11,say('It settles in the lining. Its hormone hCG, which a pregnancy test shows, stops the next period.','Sie nistet sich in der Schleimhaut ein. Ihr Hormon hCG, das ein Schwangerschaftstest zeigt, verhindert die nächste Regel.')]]
  const tell=()=>{const i=steps.findIndex(([to])=>day()<to);if(i!==said){said=i;s.tell(steps[i][1])}}
  const knobs=knob(s,{name:say('Day','Tag'),a:[56,298],b:[424,298],value:()=>at,set(v){at=v;tell()},demo:t=>Math.min(1,(t*.08)%1.2)})
  /** The germ on its day, r large. */
  function germ(c,x,y,r,d){
    c.save();c.translate(x,y)
    const coat=held(6.2-d,0,1);c.globalAlpha=coat;c.fillStyle='#cfeaf045';disc(c,0,0,r*1.24);c.strokeStyle='#e8f7fb';c.lineWidth=r*.09;c.beginPath();c.arc(0,0,r*1.2,0,7);c.stroke();c.globalAlpha=1
    const cell=(a,b,q)=>{ball(c,a,b,q,'#ffe3c4','#cf8a62');c.fillStyle='#8c4a35a0';disc(c,a,b,q*.28)}
    if(d<1)cell(0,0,r)
    else if(d<4.4){const n=d<2?2:d<3?4:d<3.7?8:16,q=r*[0,0,.56,0,.5,0,0,0,.4][n]||r*.32;for(let i=0;i<n;i++){const a=i*2.4+.5,k=n<=4?(r-q)*.94:(r-q)*Math.sqrt((i+.5)/n)*1.05;n<=4?cell(Math.cos(i/n*6.283)*k,Math.sin(i/n*6.283)*k,q):cell(Math.cos(a)*k,Math.sin(a)*k,q)}}
    else{c.fillStyle='#5c2f2a70';disc(c,0,0,r*.95);for(let i=0;i<22;i++){const a=i/22*6.283;cell(Math.cos(a)*r*.96,Math.sin(a)*r*.96,r*.17)}for(let i=0;i<12;i++){const a=i*2.4,k=r*.36*Math.sqrt(i/12);cell(Math.cos(a)*k-r*.2,Math.sin(a)*k+r*.48,r*.17)}}
    c.restore()
  }
  s.paint(c=>{
    const d=day(),[x,y]=along(way,held(d/6.2,0,1)),sunk=held((d-6.2)/2.6,0,1)
    // Womb, tube and ovary of one side, cut open.
    flesh(c,[[40,70],[110,44],[186,62],[238,72],[242,108],[212,190],[176,268],[84,290],[20,240]],'#d9827a','#8c3a36',[120,160],170)
    tube(c,curve([[214,92],[262,66],[304,54],[352,58],[384,84]]),36,'#d9827a','#0005','#ffffff00');c.fillStyle='#d9827a';for(let i=0;i<5;i++){const a=.1+i*.42;c.beginPath();c.ellipse(388+Math.cos(a)*16,92+Math.sin(a)*14,15,6,a,0,7);c.fill()}
    c.fillStyle='#e9a49a';shape(c,[[60,96],[120,80],[190,92],[214,118],[190,196],[150,258],[92,262],[52,214]],true);c.fill()
    c.fillStyle='#4a211f';shape(c,[[84,122],[130,110],[180,112],[196,130],[172,184],[134,234],[104,236],[82,196]],true);c.fill()
    tube(c,way.slice(0,48),18,'#4a211f','#0000','#0000')
    flesh(c,[[388,128],[424,118],[452,142],[446,182],[410,192],[384,166]],'#f3d3bd','#b98468',[418,156],46);for(const [a,b,r] of [[404,144,6],[430,166,8],[428,138,4],[408,170,5]])ball(c,a,b,r,'#f6cfc0','#b8685f')
    // Sperm on the first day.
    if(d<.9){c.strokeStyle=c.fillStyle='#e8f7fb';c.lineWidth=1.3;for(let i=0;i<9;i++){const k=.34-((time*.02+i*.037)%.3),[a,b]=along(way,k),[q,w]=along(way,k-.03),wag=Math.sin(time*9+i)*2.5,go=Math.atan2(w-b,q-a);c.save();c.translate(a+Math.sin(i*5)*5,b+Math.cos(i*3)*5);c.rotate(go);c.beginPath();c.ellipse(0,0,3.4,2,0,0,7);c.fill();c.beginPath();c.moveTo(-3,0);c.quadraticCurveTo(-8,wag,-13,0);c.quadraticCurveTo(-16,-wag,-19,0);c.stroke();c.restore()}}
    const px=mix(x,190,sunk),py=mix(y,206,sunk);shine(c,px,py,20,'#ffd166');germ(c,px,py,7,d)
    // The same under a lens.
    c.strokeStyle='#ffffff60';c.lineWidth=1;line(c,[px+8,py+4],[262,196]);c.fillStyle='#14232a';disc(c,304,206,58);c.save();c.beginPath();c.arc(304,206,58,0,7);c.clip()
    if(sunk>0){c.fillStyle='#e9a49a';c.fillRect(240,mix(262,196,sunk),130,120);c.strokeStyle='#c0392f';c.lineWidth=3;for(let i=0;i<5;i++){c.beginPath();c.moveTo(250+i*28,270);c.quadraticCurveTo(262+i*24,240,256+i*26,mix(280,214,sunk));c.stroke()}}
    germ(c,304,206+sunk*12,36,d)
    if(d<.5)for(let i=0;i<12;i++){const a=i*.52+.2,r=47+Math.sin(time*3+i)*1.5;c.save();c.translate(304+Math.cos(a)*r,206+Math.sin(a)*r);c.rotate(a);c.fillStyle=c.strokeStyle='#e8f7fb';c.lineWidth=1.2;c.beginPath();c.ellipse(0,0,4,2.3,0,0,7);c.fill();c.beginPath();c.moveTo(4,0);c.quadraticCurveTo(10,Math.sin(time*12+i)*4,18,0);c.stroke();c.restore()}
    c.restore();c.strokeStyle='#d9a441';c.lineWidth=5;c.beginPath();c.arc(304,206,58,0,7);c.stroke()
    label(c,say('Ovary','Eierstock'),420,212);label(c,say('Tube','Eileiter'),304,28);label(c,say('Womb','Gebärmutter'),112,60)
    c.fillStyle='#10191ce0';c.fillRect(0,276,480,44);knobs(c);words(c,`${say('Day','Tag')} ${Math.round(d)}`,466,34,{align:'right',bold:true,colour:'#ffd166',size:16})
  })
  s.step(past=>{time+=past;return day()<.95})
}

// Week, length in centimetres, weight in grams (0: not told), and what is new. Lengths and weights: Cleveland Clinic, rounded.
const weeks=[
  [4,.2,0,'The germ has settled. Placenta and amniotic sac begin to form.','Der Keim hat sich eingenistet. Plazenta und Fruchtblase entstehen.'],
  [5,.3,0,'The neural tube forms, from which brain and spinal cord grow. The first heart tube begins to pulse.','Das Neuralrohr entsteht, aus dem Gehirn und Rückenmark wachsen. Der erste Herzschlauch beginnt zu pulsieren.'],
  [6,.6,0,'Buds of arms and legs appear. Ultrasound can show the heartbeat.','Knospen von Armen und Beinen erscheinen. Im Ultraschall lässt sich der Herzschlag erkennen.'],
  [8,2,0,'All large organs are laid out. From now on the embryo is called a fetus.','Alle großen Organe sind angelegt. Von nun an heißt der Embryo Fötus.'],
  [10,4,0,'Fingers and toes are separate, and nails begin to grow.','Finger und Zehen sind getrennt, und Nägel beginnen zu wachsen.'],
  [12,7,0,'The organs work. It drinks from the amniotic fluid.','Die Organe arbeiten. Es trinkt vom Fruchtwasser.'],
  [16,13,110,'It moves its arms and legs and begins to hear.','Es bewegt Arme und Beine und beginnt zu hören.'],
  [20,24,450,'About now most mothers feel it kick. Fine down covers the skin.','Um diese Zeit spüren die meisten Mütter seine Tritte. Feiner Flaum bedeckt die Haut.'],
  [24,30,900,'Born this early, a child can survive with intensive care.','So früh geboren, kann ein Kind mit Intensivmedizin überleben.'],
  [28,36,1200,'It opens its eyes, blinks, and stores fat. Many now turn head down.','Es öffnet die Augen, blinzelt und lagert Fett ein. Viele drehen sich nun mit dem Kopf nach unten.'],
  [32,44,2000,'The brain grows fast. It sleeps and wakes in turns.','Das Gehirn wächst schnell. Es schläft und wacht im Wechsel.'],
  [36,46,2900,'The down goes, the hair stays. The lungs are nearly ready.','Der Flaum geht, das Haar bleibt. Die Lunge ist fast bereit.'],
  [40,49,3500,'Ready for birth. Only few children come exactly on the day that was worked out.','Bereit zur Geburt. Nur wenige Kinder kommen genau am errechneten Tag.']
]
/** The child in the womb, week by week. The bar tells its size. */
export function growth(s){
  let at=0,shown=0,beat=0,said=-1
  const last=weeks.length-1,now=()=>Math.round(at*last)
  const tell=()=>{const i=now();if(i!==said){said=i;s.tell(say(weeks[i][3],weeks[i][4]))}}
  const knobs=knob(s,{name:say('Week','Woche'),a:[56,298],b:[424,298],value:()=>at,set(v){at=v;tell()},drop(){at=now()/last},demo:t=>(t*.055)%1})
  const between=k=>{const v=held(shown,0,last-1e-6),i=Math.floor(v);return mix(weeks[i][k],weeks[i+1][k],v-i)}
  function child(c,week,R,to){
    const old=held((week-8)/32,0,1),skin=['#f6c9b2','#c97f66'],blob=(pts,at,r)=>flesh(c,pts,...skin,at,r)
    if(week<4.7){ball(c,0,0,R*.34,'#ffe3c4','#cf8a62');c.fillStyle='#5c2f2a90';disc(c,R*.04,-R*.05,R*.2);ball(c,R*.02,R*.12,R*.12,'#ffe3c4','#cf8a62');return}
    if(week<7){
      // A comma with buds.
      const k=held((week-5)/2,0,1);blob([[-R*.1,-R*.66],[R*.32,-R*.62],[R*.52,-R*.2],[R*.46,R*.3],[R*.1,R*.62],[-R*.34,R*.52],[-R*.42,R*.3],[-R*.1,R*.34],[R*.1,R*.06],[-R*.02,-R*.14],[-R*.4,-R*.2],[-R*.44,-R*.5]],[0,0],R)
      c.strokeStyle='#a55f4c70';c.lineWidth=1.5;for(let i=0;i<9;i++){const a=-.55+i*.2;line(c,[R*.32*Math.cos(a)+R*.06,R*.5*Math.sin(a)],[R*.44*Math.cos(a)+R*.06,R*.62*Math.sin(a)])}
      const pulse=1+.16*Math.max(0,Math.sin(beat*9));ball(c,-R*.03,R*.02,R*.1*pulse,'#ff8a7a','#a02620');c.fillStyle='#3b3440';disc(c,-R*.2,-R*.42,R*.05*k);for(const [a,b] of [[R*.16,R*.12],[R*.06,R*.44]])ball(c,a,b,R*.11*k,...skin);return
    }
    // A curled child that faces left: the head is half of it at first, a quarter at birth.
    const h=R*mix(.44,.36,old),limb=mix(.11,.15,old)*R,arm=mix(.6,1,held((week-8)/6,0,1)),far='#b97059'
    const stick=(pts,w,colour)=>{for(const [k,tint] of [[2,'#0003'],[0,colour]]){c.lineWidth=w+k;c.strokeStyle=tint;c.beginPath();c.moveTo(...pts[0]);c.quadraticCurveTo(...pts[1],...pts[1].map((v,i)=>(v+pts[2][i])/2));c.lineTo(...pts[2]);c.stroke()}}
    const hip=[R*.2,R*.5],knee=[-R*.34*arm,R*.2],heel=[-R*.22*arm,R*.68]
    stick([[hip[0]+4,hip[1]-4],[knee[0]+R*.09,knee[1]+4],[heel[0]+R*.1,heel[1]+5]],limb,far)
    blob([[R*.02,-R*.24],[R*.34,-R*.26],[R*.56,R*.04],[R*.54,R*.42],[R*.3,R*.68],[R*.02,R*.6],[-R*.12,R*.3],[-R*.1,0]],[R*.2,R*.2],R*.62)
    // Cord to the placenta.
    tube(c,curve([0,.28,.52,.76,1].map((k,i)=>[mix(-R*.1,to[0],k)+[0,1,-1,1,0][i]*R*.09,mix(R*.34,to[1],k)+[0,1,-1,1,0][i]*R*.13])),R*.07,'#b9a0c4','#0004')
    const head=[-R*.08,-R*.5];blob([[head[0]-h*.86,head[1]-h*.2],[head[0]-h*.42,head[1]-h*.84],[head[0]+h*.3,head[1]-h*.98],[head[0]+h*.96,head[1]-h*.36],[head[0]+h*.86,head[1]+h*.42],[head[0]+h*.26,head[1]+h*.86],[head[0]-h*.44,head[1]+h*.86],[head[0]-h*.8,head[1]+h*.44],[head[0]-h*1.02,head[1]+h*.18]],head,h*1.15)
    // Eye, ear, mouth, hair.
    c.strokeStyle='#7a3f30';c.lineWidth=1.8;const ey=[head[0]-h*.52,head[1]+h*.05];if(week<10){c.fillStyle='#3b3440';disc(c,...ey,h*.1)}else{c.beginPath();c.arc(ey[0],ey[1]-h*.03,h*.13,.3,2.8);c.stroke()}
    c.beginPath();c.moveTo(head[0]-h*.72,head[1]+h*.5);c.lineTo(head[0]-h*.5,head[1]+h*.52);c.stroke();c.beginPath();c.arc(head[0]+h*.28,head[1]+h*.16,h*.16,-2.4,2);c.stroke()
    if(week>30){c.strokeStyle='#5b3a2660';c.lineWidth=1.4;for(let i=0;i<15;i++){const a=-1.9+i*.15;line(c,[head[0]+h*.1+Math.cos(a)*h*.9,head[1]+Math.sin(a)*h*.92],[head[0]+h*.1+Math.cos(a+.16)*h*.72,head[1]+Math.sin(a+.16)*h*.74])}}
    stick([hip,knee,heel],limb*1.12,'#e3a489');ball(c,heel[0]-R*.05,heel[1]+2,limb*.6,...skin)
    const hand=[-R*.4*arm,-R*.04];stick([[R*.14,-R*.08],[R*.02,R*.2],hand],limb*.86,'#e9ae93');ball(c,...hand,limb*.56,...skin)
  }
  s.paint(c=>{
    const week=between(0),long=between(1),i=now(),R=mix(56,104,held((week-4)/20,0,1)),turn=soft(held((week-26)/6,0,1))*Math.PI*.94,x=226,y=140
    // Womb, water and placenta.
    c.fillStyle='#8c3a36';c.beginPath();c.ellipse(x,y,172,134,0,0,7);c.fill();c.fillStyle='#d9827a';c.beginPath();c.ellipse(x,y,162,125,0,0,7);c.fill()
    const g=c.createRadialGradient(x-20,y-30,10,x,y,150);g.addColorStop(0,'#7b4a4a');g.addColorStop(1,'#3a1d20');c.fillStyle=g;c.beginPath();c.ellipse(x,y,150,113,0,0,7);c.fill()
    c.save();c.beginPath();c.ellipse(x,y,150,113,0,0,7);c.clip();if(week>7){c.fillStyle='#a5414a';c.beginPath();c.ellipse(x-150,y,34,74,0,0,7);c.fill();c.strokeStyle='#d98a8a';c.lineWidth=2;for(let k=-2;k<3;k++)line(c,[x-148,y+k*22],[x-124,y+k*18])}c.restore()
    const flip=turn>1.5?-1:1,dx=-142,dy=-4,to=[flip*(dx*Math.cos(turn)-dy*Math.sin(turn)),dx*Math.sin(turn)+dy*Math.cos(turn)]
    c.save();c.translate(x+(week>7?18:0),y+4);c.rotate(-turn);c.scale(flip,1);child(c,week,R,to);c.restore()
    // The bar: so long is this much of the picture. The child is about 1.9 R long, curled.
    const unit=long<1?.1:long<8?1:long<20?5:10,px=unit/long*R*1.9
    c.strokeStyle='#e6eeec';c.lineWidth=2;line(c,[408,262],[408+Math.min(60,px),262]);line(c,[408,257],[408,267]);line(c,[408+Math.min(60,px),257],[408+Math.min(60,px),267]);label(c,unit<1?'1 mm':unit+' cm',408+Math.min(60,px)/2,252)
    const [w,cm,gram]=weeks[i];words(c,`${say('Week','Woche')} ${w}`,466,34,{align:'right',bold:true,size:17,colour:'#ffd166'})
    words(c,say('about ','etwa ')+(cm<1?num(cm*10)+' mm':num(cm)+' cm'),466,54,{align:'right'});if(gram)words(c,gram<1000?num(gram)+' g':num(gram/1000,1)+' kg',466,72,{align:'right'})
    c.fillStyle='#10191ce0';c.fillRect(0,278,480,42);knobs(c)
  })
  s.step(past=>{beat+=past;const to=at*last;shown+=(to-shown)*Math.min(1,past*7);return Math.abs(to-shown)>.004||(between(0)<7&&between(0)>4.7)})
}
