import {say,disc,line,shine,ball} from '../labs/bench.js'
import {held,shape,words} from '../exhibits/matter.js'
import {along,curve,flesh,knob,label,mix,tube,wave} from './touch.js'

// Two exhibits of the wing on the beginning of life: the cycle and the first ten days.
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
