import {say,num,disc,line} from '../labs/bench.js'
import {bar,held,matter,shadow,shape,top,words} from './matter.js'

/** Pythagoras: simple fractions of a string sound well together. */
export function monochord(s){
  let part=.5,pull=0,pulled=false,loud=0,time=0
  const left=60,right=420,y=132,close=[[1/2,'1 : 2',say('octave','Oktave')],[2/3,'2 : 3',say('fifth','Quinte')],[3/4,'3 : 4',say('fourth','Quarte')],[4/5,'4 : 5',say('major third','große Terz')]]
  const named=()=>close.find(([v])=>Math.abs(v-part)<.012)
  const sound=()=>{s.tone(196,{length:1.8,type:'triangle',loud:.07});s.tone(196/part,{length:1.8,type:'triangle',loud:.09});const hit=named();s.tell(hit?say(`${hit[1]}, a ${hit[2]}. Whole string and part sound well together.`,`${hit[1]}, eine ${hit[2]}. Ganze Saite und Teil klingen gut zusammen.`):say(`${num(part,2)} of the string: no simple fraction, and the two notes rub against each other.`,`${num(part,2)} der Saite: kein einfacher Bruch, und die beiden Töne reiben sich.`))}
  s.paint(c=>{
    top(c,268);shadow(c,240,276,210,8)
    c.fillStyle=matter(c,'wood',0,150,0,262);c.beginPath();c.roundRect(34,150,412,114,6);c.fill();c.strokeStyle='#2a180c70';c.lineWidth=1;for(let i=0;i<6;i++){c.beginPath();c.moveTo(38,166+i*17);c.bezierCurveTo(150,160+i*17,300,176+i*16,442,164+i*17);c.stroke()}
    c.fillStyle='#1b100a';for(const x of [170,310]){c.beginPath();c.ellipse(x,216,22,22,0,0,7);c.fill();c.strokeStyle='#e0ab74';c.lineWidth=2;c.stroke()}
    for(const x of [left,right])bar(c,'wood',x-6,118,12,36,2)
    c.strokeStyle='#e0c89a';c.lineWidth=1.5;for(const [v,name] of close){const x=left+(right-left)*v;line(c,[x,152],[x,164]);words(c,name,x,v===3/4?194:180,{size:12,colour:'#f3e2bd'})}
    // The whole string behind, the parted one in front.
    const wave=(from,to,amp,at,colour,wide,speed)=>{for(const k of [-1,-.4,.4,1]){c.strokeStyle=colour;c.globalAlpha=amp>.5?.42:1;c.lineWidth=wide;c.beginPath();c.moveTo(from,at);c.quadraticCurveTo((from+to)/2,at+2*amp*k*Math.sin(time*speed+k),to,at);c.stroke()}c.globalAlpha=1}
    wave(left,right,loud*8,y-16,'#c9b684',1.6,60)
    const x=left+(right-left)*part
    if(pull)
      {c.strokeStyle='#fff0bd';c.lineWidth=2;line(c,[left,y],[left+(x-left)/2,y+pull],[x,y],[right,y])}
    else{wave(left,x,loud*10,y,'#fff0bd',2,80);c.strokeStyle='#fff0bd';c.lineWidth=2;line(c,[x,y],[right,y])}
    c.fillStyle=matter(c,'brass',x-14,0,x+14,0);shape(c,[[x-14,152],[x-3,y-1],[x+3,y-1],[x+14,152]]);c.fill()
    const hit=named();words(c,hit?hit[1]:num(part,2),x,64,{size:22,bold:true,colour:hit?'#ffd166':'#e6eeec'});if(hit)words(c,hit[2],x,84,{size:13,colour:'#ffd166'})
  })
  s.step(past=>{time+=past;loud=Math.max(0,loud-loud*past*1.7-.002);return loud>.01||pulled})
  const pluck=()=>{pull=0;loud=1;sound()}
  s.handle({name:say('Bridge','Steg'),at:()=>[left+(right-left)*part,150],r:22,stride:3.6,move(x){part=held((x-left)/(right-left),.3,.92);const hit=close.find(([v])=>Math.abs(v-part)<.012);if(hit)part=hit[0]},drop:pluck,
    demo:t=>{const i=Math.floor(t/2.6)%4,k=held((t/2.6%1)*3,0,1),a=close[(i+3)%4][0],b=close[i][0];return [left+(right-left)*(a+(b-a)*k*k*(3-2*k)),0]}})
  s.handle({name:say('String','Saite'),at:()=>[left+(right-left)*part*.5,y+pull],r:22,press:pluck,every:2.6,first:1,move(_,to){pulled=true;loud=0;pull=held(to-y,-26,26)},drop(){pulled=false;pluck()}})
}

/** Cheng Dawei's suanpan: five beads below, two above that count five each. */
export function abacus(s){
  const digits=[0,0,0,1,5,9,2],shown=digits.map(()=>[0,0]),x=i=>84+i*52
  s.paint(c=>{
    top(c,0);c.fillStyle='#0006';c.beginPath();c.roundRect(46,40,400,236,8);c.fill()
    c.fillStyle='#2b1c12';c.fillRect(50,40,380,216)
    digits.forEach((_,i)=>{
      bar(c,'brass',x(i)-2,44,4,208);const [low,high]=shown[i]
      const bead=y=>{c.fillStyle='#0005';c.beginPath();c.ellipse(x(i)+2,y+4,22,10,0,0,7);c.fill();const g=c.createLinearGradient(0,y-11,0,y+11);g.addColorStop(0,'#e58a5a');g.addColorStop(.35,'#a8432a');g.addColorStop(1,'#4d190f');c.fillStyle=g;c.beginPath();c.ellipse(x(i),y,22,10.5,0,0,7);c.fill();c.fillStyle='#ffd9b866';c.beginPath();c.ellipse(x(i)-6,y-5,8,2.4,0,0,7);c.fill()}
      for(let k=0;k<2;k++)bead(56+k*21+held(high-(1-k),0,1)*20)
      for(let k=0;k<5;k++)bead(160+k*20-held(low-k,0,1)*20)
    })
    for(const [y,h] of [[30,14],[116,11],[252,14]])bar(c,'wood',40,y,400,h,3)
    bar(c,'wood',36,30,14,236,3);bar(c,'wood',430,30,14,236,3)
    digits.forEach((d,i)=>words(c,String(d),x(i),296,{size:20,bold:true,colour:digits.slice(0,i+1).some(Boolean)?'#ffd166':'#ffd16644'}))
  })
  s.step(past=>{
    let moves=false
    digits.forEach((d,i)=>{const aim=[d%5,Math.floor(d/5)];aim.forEach((v,k)=>{const gap=v-shown[i][k];if(Math.abs(gap)>.001){shown[i][k]+=Math.sign(gap)*Math.min(Math.abs(gap),past*14);moves=true}})})
    return moves
  })
  const set=(i,d)=>{digits[i]=held(d,0,9);s.tone(900+Math.random()*200,{length:.05,type:'square',loud:.02})
    s.tell(say(`${num(Number(digits.join('')))}. A bead below counts one, a bead above counts five, and each rod is worth ten times the rod to its right.`,`${num(Number(digits.join('')))}. Eine Perle unten zählt eins, eine oben fünf, und jeder Stab ist zehnmal so viel wert wie der rechts daneben.`))}
  // A finger pushes the beads up and down, one step for each bead.
  digits.forEach((_,i)=>s.handle({name:say(`Rod ${digits.length-i}: up adds one, down takes one away`,`Stab ${digits.length-i}: hoch zählt eins dazu, runter eins ab`),at:()=>[x(i),184],r:25,stride:21,move(_,y){const step=Math.trunc((184-y)/20);if(step)set(i,digits[i]+Math.sign(step))},press:hand=>{if(hand)set(i,(digits[i]+1)%10);else{let k=6;while(k>=0&&digits[k]===9)digits[k--]=0;if(k>=0)digits[k]++;else digits.fill(0)}},every:i===6?.75:0,first:.5}))
}

/** Pascal and Fermat: nobody knows the next throw, but the shape of many. */
export function chances(s){
  const bins=Array(11).fill(0);let throws=0,pair=[3,4],roll=0,spin=[0,0],fast=0
  const cube=(c,x,y,n,a)=>{
    c.save();c.translate(x,y);c.fillStyle='#0005';c.beginPath();c.ellipse(4,26,28,8,0,0,7);c.fill();c.rotate(a);const g=c.createLinearGradient(-22,-22,22,22);g.addColorStop(0,'#fffdf3');g.addColorStop(1,'#cfc4a4');c.fillStyle=g;c.beginPath();c.roundRect(-22,-22,44,44,8);c.fill()
    c.fillStyle='#2a2118';const p=11;for(const [u,v] of {1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,1],[-1,1],[1,-1]],5:[[-1,-1],[1,1],[-1,1],[1,-1],[0,0]],6:[[-1,-1],[1,1],[-1,1],[1,-1],[-1,0],[1,0]]}[n])disc(c,u*p,v*p,4.2);c.restore()
  }
  const once=()=>{pair=[1+Math.floor(Math.random()*6),1+Math.floor(Math.random()*6)];bins[pair[0]+pair[1]-2]++;throws++}
  s.paint(c=>{
    c.fillStyle='#1f4a3a';c.fillRect(0,0,480,320);const v=c.createRadialGradient(240,140,60,240,160,300);v.addColorStop(0,'#2f6b5200');v.addColorStop(1,'#0a1c15d0');c.fillStyle=v;c.fillRect(0,0,480,320)
    cube(c,74,92-Math.sin(roll*Math.PI)*46,roll?1+Math.floor(roll*23)%6:pair[0],spin[0]*roll);cube(c,134,104-Math.sin(roll*Math.PI)*60,roll?1+Math.floor(roll*31)%6:pair[1],spin[1]*roll)
    const most=Math.max(1,...bins,throws/6*1.1)
    bins.forEach((n,i)=>{const x=208+i*23,h=n/most*190;bar(c,'brass',x,250-h,18,Math.max(1,h),2);words(c,String(i+2),x+9,268,{size:12,colour:'#d7e6dc'})})
    if(throws){c.strokeStyle='#fff';c.lineWidth=2;c.setLineDash([5,4]);line(c,...bins.map((_,i)=>[217+i*23,250-throws*(6-Math.abs(5-i))/36/most*190]));c.setLineDash([])}
    words(c,num(throws),104,196,{size:26,bold:true});words(c,say('throws','Würfe'),104,214,{size:12,colour:'#d7e6dc'})
    for(const [x,text] of [[64,'1'],[144,'+ 300']]){c.fillStyle='#0f2a20';c.strokeStyle='#ffd166a0';c.lineWidth=1.4;c.beginPath();c.roundRect(x-32,236,64,34,17);c.fill();c.stroke();words(c,text,x,258,{bold:true,colour:'#ffd166'})}
  })
  s.step(past=>{
    if(roll){roll=Math.max(0,roll-past*1.9);if(!roll){once();s.tell(say(`${pair[0]} + ${pair[1]} = ${pair[0]+pair[1]}. Six of the 36 cases give a seven, only one gives a twelve.`,`${pair[0]} + ${pair[1]} = ${pair[0]+pair[1]}. Sechs von 36 Fällen ergeben sieben, nur einer zwölf.`))}}
    if(fast){const n=Math.min(fast,4);for(let i=0;i<n;i++)once();fast-=n;if(!fast)s.tell(say(`${num(throws)} throws, and the bars come close to the dashed line that Pascal and Fermat could calculate.`,`${num(throws)} Würfe, und die Balken kommen der gestrichelten Linie nahe, die Pascal und Fermat berechnen konnten.`))}
    return roll>0||fast>0
  })
  const start=()=>{if(!roll){roll=1;spin=[Math.random()*14-7,Math.random()*14-7]}}
  s.handle({name:say('Throw two dice','Zwei Würfel werfen'),at:()=>[104,98],r:52,press:start,every:1.5,first:.6})
  s.handle({name:say('Throw once','Einmal werfen'),at:()=>[64,253],r:24,press:start})
  s.handle({name:say('Throw 300 times','300-mal werfen'),at:()=>[144,253],r:24,press(){fast+=300}})
}
