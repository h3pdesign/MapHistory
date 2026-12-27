import {say,num,disc,line,shine} from '../labs/bench.js'
import {bar,dice,flame,glass,held,matter,shadow,shape,top,words} from './matter.js'

/** Priestley: a flame uses up what is good in the air, and a certain gas makes it blaze. */
export function candle(s){
  let y=70,air=.21,time=0,out=false,gas=0,said=''
  const closed=()=>y>146
  const say1=(id,text)=>{if(id!==said){said=id;s.tell(text)}}
  s.paint(c=>{
    top(c,262);shine(c,90,30,240,'#9fc6ea');shadow(c,214,274,92,8);bar(c,'wood',124,262,180,12,4)
    c.fillStyle=matter(c,'silver',0,226,0,262);c.beginPath();c.roundRect(134,248,160,15,3);c.fill()
    bar(c,'brass',186,240,56,8);c.fillStyle='#f3ead2';c.beginPath();c.roundRect(203,186,22,56,3);c.fill();c.strokeStyle='#33291d';c.lineWidth=2;line(c,[214,187],[214,179])
    const strong=out?0:held((air-.155)/.055,0,1)+(air>.22?(air-.21)*3.2:0)
    if(strong>0)flame(c,214,183,18+strong*30,time,air>.26?'#ffe08a':'#ffb347',air>.26?'#ffffff':'#fff3c4')
    else{c.strokeStyle='#c8d0d266';c.lineWidth=3;c.beginPath();for(let i=0;i<9;i++)c.lineTo(214+Math.sin(time*2+i*.8)*i*1.1,178-i*9);c.stroke()}
    // The bell jar.
    c.fillStyle='#cfeaf012';c.strokeStyle='#d8eef2a0';c.lineWidth=1.8;c.beginPath();c.moveTo(148,y+104);c.lineTo(148,y+20);c.bezierCurveTo(148,y-34,280,y-34,280,y+20);c.lineTo(280,y+104);c.stroke();c.fill()
    c.strokeStyle='#ffffff80';c.lineWidth=3;c.beginPath();c.moveTo(160,y+80);c.lineTo(160,y+18);c.quadraticCurveTo(163,y-4,182,y-12);c.stroke();c.fillStyle='#d8eef250';c.strokeStyle='#d8eef2';c.lineWidth=1.4;c.beginPath();c.arc(214,y-29,9,0,7);c.fill();c.stroke()
    // The flask with the new gas, over the burning glass.
    c.strokeStyle='#d8eef2a0';c.lineWidth=1.5;c.fillStyle='#ff8f5c18';c.beginPath();c.moveTo(382,150);c.lineTo(382,186);c.bezierCurveTo(330,204,340,262,392,262);c.bezierCurveTo(444,262,454,204,402,186);c.lineTo(402,150);c.fill();c.stroke()
    c.fillStyle='#b5341f';c.beginPath();c.ellipse(392,252,30,8,0,0,7);c.fill();c.fillStyle=matter(c,'silver',370,0,414,0);for(let i=0;i<5;i++)disc(c,376+i*8,250+i%2*3,2.6)
    c.fillStyle='#e6f7fb70';for(let i=0;i<7;i++){const k=(time*.5+i/7)%1;disc(c,392+Math.sin(i*4+time)*14*(1-k*.7),244-k*88,2.2)}
    if(gas>0){c.fillStyle='#fff6d8a0';for(let i=0;i<14;i++){const k=(time*1.3+i/14)%1;disc(c,392-k*160,150-Math.sin(k*3.1)*42+k*66,3)}}
    words(c,say('new gas','neues Gas'),392,284,{size:12,colour:'#f0e4cc'})
    words(c,num(air*100)+' %',56,150,{size:24,bold:true,colour:air<.17?'#ff8f5c':'#7fdc8a'});words(c,say('oxygen','Sauerstoff'),56,168,{size:12,colour:'#b9c8c8'})
  })
  s.step(past=>{
    time+=past;gas=Math.max(0,gas-past)
    if(closed()){if(gas)air=Math.min(.6,air+past*.28);else if(!out)air=Math.max(.15,air-past*(air>.22?.05:.0125))}
    else air+=(.21-air)*past*3
    if(air<.156&&!out){out=true;say1('out',say('Out, though most of the air is left: only a fifth of it feeds a flame, and not even all of that is used.','Aus, obwohl das meiste an Luft noch da ist: Nur ein Fünftel nährt die Flamme, und nicht einmal das wird ganz verbraucht.'))}
    if(out&&!closed()&&air>.2){out=false;say1('lit',say('Fresh air, and the candle can burn again.','Frische Luft, und die Kerze kann wieder brennen.'))}
    if(air>.3&&!out)say1('blaze',say('It blazes! Priestley had made this gas from red mercury powder with a burning glass. Lavoisier named it oxygen.','Sie lodert! Priestley hatte dieses Gas mit einem Brennglas aus rotem Quecksilberpulver gewonnen. Lavoisier nannte es Sauerstoff.'))
    return true
  })
  s.handle({name:say('Bell jar','Glasglocke'),at:()=>[214,y+4],r:40,stride:20,move(_,to){y=held(to-4,40,158)},drop(){if(y>120)y=158;if(closed()&&!out)say1('shut',say('Closed. No fresh air comes in now.','Zu. Jetzt kommt keine frische Luft mehr hinein.'))},demo:t=>[0,4+40+118*held(Math.sin(t*.42)*2.4+.5,0,1)]})
  s.handle({name:say('Let the new gas in','Neues Gas hineinlassen'),at:()=>[392,222],r:36,press(){gas=1.5;if(out&&closed())out=false;if(!closed())say1('lost',say('The gas escapes. Close the jar first.','Das Gas entweicht. Schließ erst die Glocke.'))}})
}

/** Tsvet: colours that travel at different speeds part from one another. */
export function chromatography(s){
  const bands=[[say('carotene','Carotin'),'#f0a020',.94,10],[say('xanthophyll','Xanthophyll'),'#f3da45',.62,13],[say('chlorophyll a','Chlorophyll a'),'#1f8a78',.42,15],[say('chlorophyll b','Chlorophyll b'),'#8dbb3c',.27,13]]
  let at=[356,120],run=0,time=0,wet=0
  const over=()=>Math.abs(at[0]-(170+44))<40&&at[1]<110
  s.paint(c=>{
    top(c,284);shine(c,170,120,200,'#cfeaf0');bar(c,'iron',92,20,8,266);bar(c,'iron',60,280,90,8);bar(c,'iron',96,92,60,6);bar(c,'iron',96,220,60,6)
    c.fillStyle='#f4f1e6';c.fillRect(153,66,34,182);c.fillStyle='#d9e6e0';c.fillRect(153,66,34,Math.min(182,run*260))
    if(run===0||run<.05){c.fillStyle='#3f7a2f';c.fillRect(153,66,34,13)}
    else for(const [,colour,speed,wide] of bands){const y=66+run*speed*180,h=wide*(1+run*.5),g=c.createLinearGradient(0,y-h/2,0,y+h);g.addColorStop(0,colour+'00');g.addColorStop(.4,colour);g.addColorStop(.7,colour);g.addColorStop(1,colour+'00');c.globalAlpha=Math.min(1,.55+run);c.fillStyle=g;c.fillRect(153,Math.min(y-h/2,240),34,Math.min(h*1.5,Math.max(0,248-y+h/2)));c.globalAlpha=1}
    if(wet>0){c.fillStyle='#cfeaf060';c.fillRect(153,66-wet*22,34,wet*22)}
    glass(c,150,30,40,222,4);bar(c,'clay',153,248,34,9,2);c.strokeStyle='#d8eef2a0';c.beginPath();c.moveTo(162,257);c.lineTo(167,272);c.lineTo(173,272);c.lineTo(178,257);c.stroke()
    if(run>.05&&wet>0){c.fillStyle='#cfeaf0';disc(c,170,272+(time*1.6%1)*10,2)}
    if(run>.3)for(const [name,colour,speed] of bands){const y=66+run*speed*180;if(y<246){c.strokeStyle=colour;c.lineWidth=1.2;line(c,[192,y+3],[212,y+3]);c.globalAlpha=held((run-.3)*4,0,1);words(c,name,217,y+7,{size:12.5,align:'left',colour:'#e6eeec'});c.globalAlpha=1}}
    const [x,y]=at,lean=over()?-1.25:0;c.save();c.translate(x,y);c.rotate(lean);c.fillStyle='#cfeaf02e';c.strokeStyle='#d8eef2c0';c.lineWidth=1.6;c.beginPath();c.moveTo(-8,-40);c.lineTo(-8,-14);c.lineTo(-29,28);c.quadraticCurveTo(-31,36,-22,36);c.lineTo(22,36);c.quadraticCurveTo(31,36,29,28);c.lineTo(8,-14);c.lineTo(8,-40);c.fill();c.stroke();c.fillStyle='#cfeaf070';shape(c,[[-20,10],[20,10],[29,29],[23,36],[-23,36],[-29,29]]);c.fill();c.restore()
    if(over()){c.strokeStyle='#cfeaf0c0';c.lineWidth=3;c.beginPath();c.moveTo(x-38,y-12);c.quadraticCurveTo(172,y-12,170,60);c.stroke()}
    c.fillStyle='#2f6b2a';c.save();c.translate(424,262);for(const a of [-.5,.1,.6]){c.save();c.rotate(a);c.beginPath();c.ellipse(0,-18,9,23,0,0,7);c.fill();c.restore()}c.restore()
  })
  s.step(past=>{
    time+=past;if(over()){if(run>=1)run=0;wet=Math.min(1,wet+past*2)}else wet=Math.max(0,wet-past*.12)
    const was=run;if(wet>0)run=Math.min(1,run+past*.13)
    if(was<.55&&run>=.55)s.tell(say('Leaf green is no single colour. Chalk holds each substance back to a different degree, so they part into bands.','Blattgrün ist nicht eine einzige Farbe. Kreide hält jeden Stoff verschieden stark zurück, deshalb trennen sie sich in Bänder.'))
    return run<1&&wet>0||over()
  })
  s.handle({name:say('Flask with solvent','Kolben mit Lösungsmittel'),at:()=>at,r:34,stride:22,move(x,y){at=[held(x,206,440),held(y,48,240)]},drop(){if(!over())at=[356,238]},demo:t=>{const k=t%12;return k<1?[356-140*k,120-50*k]:k<3?[216,70]:k<4?[216+140*(k-3),70+50*(k-3)]:undefined}})
}

/** The Lycurgus Cup: tiny grains of gold and silver make glass with two colours. */
export function cup(s){
  let at=[96,120],time=0,inner=0
  const body=c=>{c.beginPath();c.moveTo(176,70);c.bezierCurveTo(172,170,196,220,236,226);c.lineTo(244,226);c.bezierCurveTo(284,220,308,170,304,70);c.closePath()}
  s.paint(c=>{
    top(c,272)
    const [x,y]=at,mix=(a,b)=>`rgb(${a.map((v,i)=>Math.round(v+(b[i]-v)*inner))})`
    if(inner<.5)shine(c,x,y,190,'#ffd79a');else shine(c,240,150,230,'#ff4a2a')
    shadow(c,240,280,70,8);c.fillStyle=matter(c,'brass',206,0,274,0);shape(c,[[232,226],[248,226],[252,254],[278,270],[202,270],[228,254]]);c.fill()
    const g=c.createRadialGradient(inner>.5?x:176+held((x-120)/2.4,0,120),inner>.5?y:held(y,80,200),6,240,150,130);g.addColorStop(0,mix([176,196,128],[255,146,84]));g.addColorStop(.45,mix([98,124,70],[214,40,24]));g.addColorStop(1,mix([38,54,34],[84,8,10]));body(c);c.fillStyle=g;c.fill()
    // The relief: King Lycurgus caught in the vine.
    c.save();body(c);c.clip();c.strokeStyle=mix([192,208,150],[255,186,128]);c.globalAlpha=.75;c.lineWidth=3.2
    for(const [a,b] of [[186,1],[292,-1]]){c.beginPath();c.moveTo(a,66);c.bezierCurveTo(a+34*b,104,a-14*b,140,a+30*b,176);c.quadraticCurveTo(a+44*b,200,a+30*b,222);c.stroke();for(const [u,v] of [[20,88],[2,122],[26,156],[42,196]]){c.save();c.translate(a+u*b,v);c.rotate(b*.6);c.fillStyle=c.strokeStyle;for(let i=0;i<5;i++){c.rotate(1.256);c.beginPath();c.ellipse(0,-5,2.6,6,0,0,7);c.fill()}c.restore()}}
    c.fillStyle=mix([204,216,166],[255,200,146]);disc(c,240,102,10);shape(c,[[229,114],[251,114],[256,150],[250,166],[262,212],[251,214],[240,176],[229,214],[218,212],[230,166],[224,150]],true);c.fill();c.lineWidth=5.5;c.strokeStyle=c.fillStyle;line(c,[231,118],[212,100],[218,80]);line(c,[249,118],[270,128],[276,110]);c.beginPath();c.moveTo(234,110);c.quadraticCurveTo(240,124,246,110);c.stroke()
    c.restore();c.fillStyle=matter(c,'brass',176,0,304,0);c.beginPath();c.ellipse(240,69,65,9,0,0,7);c.fill();c.fillStyle=mix([26,34,24],[255,120,60]);c.beginPath();c.ellipse(240,69,57,5.6,0,0,7);c.fill()
    // The oil lamp.
    if(inner>.5)c.globalAlpha=.45
    c.fillStyle=matter(c,'clay',0,y+6,0,y+30);c.beginPath();c.ellipse(x+12,y+18,24,10,0,0,7);c.fill();c.beginPath();c.ellipse(x-9,y+14,12,6,.2,0,7);c.fill();c.strokeStyle='#93502f';c.lineWidth=4;c.beginPath();c.arc(x+40,y+14,8,0,7);c.stroke();c.globalAlpha=1;flame(c,x-14,y+12,25,time)
  })
  s.step(past=>{time+=past;const [x,y]=at,aim=Math.abs(x-240)<46&&y>44&&y<212?1:0;const was=inner;inner+=(aim-inner)*Math.min(1,past*5);if(s.touched&&(was<.5)!==(inner<.5))s.tell(inner>.5?say('Light from inside shines through the glass, and it glows red.','Licht von innen scheint durch das Glas, und es leuchtet rot.'):say('Light from outside is thrown back, and the cup looks green. Grains of gold and silver a thousandth of a hair thick do it.','Licht von außen wird zurückgeworfen, und der Becher wirkt grün. Das machen Körner aus Gold und Silber, tausendmal feiner als ein Haar.'));return true})
  s.handle({name:say('Oil lamp','Öllampe'),at:()=>at,r:34,stride:24,move(x,y){at=[held(x,30,430),held(y,28,236)]},demo:t=>{const k=(1-Math.cos(t*.8))/2,e=held(k*1.7-.3,0,1);return [90+150*e,120-Math.sin(e*Math.PI)*88+20*e]}})
}
