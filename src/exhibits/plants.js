import {say,disc,line,shine} from '../labs/bench.js'
import {bar,dice,glass,held,matter,top,words} from './matter.js'

const petals=(c,x,y,r,count,colour,dark,open=1)=>{
  for(let i=0;i<count;i++){
    c.save();c.translate(x,y);c.rotate(i*2*Math.PI/count);c.scale(1,open)
    const g=c.createLinearGradient(0,0,0,-r);g.addColorStop(0,dark);g.addColorStop(.6,colour);c.fillStyle=g
    c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-r*.55,-r*.35,-r*.42,-r*1.02,0,-r);c.bezierCurveTo(r*.42,-r*1.02,r*.55,-r*.35,0,0);c.fill()
    // The lines that show the way to the nectar.
    c.strokeStyle=dark;c.lineWidth=1.1;for(const k of [-.13,0,.13])line(c,[k*r*.5,-r*.18],[k*r*1.5,-r*.66])
    c.restore()
  }
}
/** Sprengel: the bee looks for nectar and carries the pollen on. */
export function flowers(s){
  const spots=[[96,150,'#5f7fe0','#2a3a9a'],[238,112,'#5b86ea','#24409a'],[384,158,'#6d7be0','#33379a']]
  let bee=[40,70],time=0,load=-1,fruit=[0,0,0],done=0,face=1
  s.paint(c=>{
    const g=c.createLinearGradient(0,0,0,320);g.addColorStop(0,'#4d7f8c');g.addColorStop(.7,'#6f9a62');g.addColorStop(1,'#29452a');c.fillStyle=g;c.fillRect(0,0,480,320)
    c.strokeStyle='#20401f88';c.lineWidth=2;for(let i=0;i<60;i++){const x=i*8.2,h=34+i*37%40;c.beginPath();c.moveTo(x,320);c.quadraticCurveTo(x+4,320-h*.6,x+Math.sin(time*.8+i)*4+(i%5-2)*5,320-h);c.stroke()}
    spots.forEach(([x,y,colour,dark],i)=>{
      const sway=Math.sin(time*.9+i)*3
      c.strokeStyle='#2f5e2c';c.lineWidth=5;c.beginPath();c.moveTo(x-8,320);c.quadraticCurveTo(x-12,230,x+sway,y);c.stroke()
      c.fillStyle='#3a7434';c.beginPath();c.ellipse(x-30,252,29,9,.35,0,7);c.ellipse(x+16,236,28,8,-.5,0,7);c.fill()
      const ripe=fruit[i],px=x+sway
      if(ripe<1){petals(c,px,y,46*(1-ripe*.75),5,colour,dark,1-ripe*.2);c.fillStyle='#f3e6a2';disc(c,px,y,9*(1-ripe));c.fillStyle='#e8a52a';for(let k=0;k<5;k++)if(load!==i||k%2)disc(c,px+Math.cos(k*1.256+.6)*12*(1-ripe),y+Math.sin(k*1.256+.6)*12*(1-ripe),3.2*(1-ripe))}
      if(ripe>.1){c.save();c.translate(px,y);c.scale(ripe,ripe);c.fillStyle='#8a9a45';for(let k=0;k<5;k++){c.save();c.rotate((k-2)*.3);c.beginPath();c.ellipse(0,-12,5,20,0,0,7);c.fill();c.restore()}c.restore()}
    })
    const [x,y]=bee,b=y+Math.sin(time*9)*1.6
    c.save();c.translate(x,b);c.scale(face,1)
    c.fillStyle='#ffffff8c';for(const k of [0,1]){c.save();c.translate(k*6-3,-9);c.rotate(-.5+Math.sin(time*70+k)*.45);c.beginPath();c.ellipse(0,-10,6,13,0,0,7);c.fill();c.restore()}
    c.fillStyle='#d99a2b';c.beginPath();c.ellipse(-4,0,16,10,0,0,7);c.fill();c.fillStyle='#3a2a18';for(const k of [-13,-6,1])c.fillRect(k,-9,3.4,18)
    c.fillStyle='#6b4a26';disc(c,9,-1,8);c.fillStyle='#2a1d12';disc(c,16,0,5.4);c.strokeStyle='#2a1d12';c.lineWidth=1.2;line(c,[18,-4],[25,-10]);line(c,[0,8],[-3,14]);line(c,[7,7],[6,14])
    if(load>=0){c.fillStyle='#ffcc45';for(let k=0;k<9;k++)disc(c,-8+k*2.6,7+Math.sin(k*5)*4,2)}
    c.restore()
  })
  s.step(past=>{
    time+=past
    spots.forEach(([x,y],i)=>{
      if(fruit[i]>0){fruit[i]=Math.min(1,fruit[i]+past*.7);return}
      if(Math.hypot(bee[0]-x,bee[1]-y)>30||load===i)return
      if(load>=0){fruit[i]=.01;s.tell(say('Pollen from another flower reached the stigma: the petals fall and a fruit grows. The bee only wanted nectar.','Pollen einer anderen Blüte kam auf die Narbe: Die Blätter fallen, und eine Frucht wächst. Die Biene wollte nur Nektar.'))}
      else s.tell(say('Coloured lines lead the bee to the nectar. On the way it brushes off yellow pollen. Now fly to another flower.','Farbige Striche führen die Biene zum Nektar. Dabei streift sie gelben Pollen ab. Flieg nun zu einer anderen Blüte.'))
      load=i
    })
    if(fruit.every((ripe,i)=>ripe>=1||i===load)&&fruit.some(Boolean)){done+=past;if(done>3){fruit=[0,0,0];load=-1;done=0}}
    return true
  })
  s.handle({name:say('Bee','Biene'),at:()=>bee,r:26,stride:22,
    move(x,y){if(Math.abs(x-bee[0])>.4)face=Math.sign(x-bee[0]);bee=[held(x,16,464),held(y,20,290)]},
    demo:t=>{const p=t/2.6%3,i=Math.floor(p),k=Math.min(1,(p-i)*1.7),a=spots[i],b=spots[(i+1)%3],e=k*k*(3-2*k);return [a[0]+(b[0]-a[0])*e,a[1]+(b[1]-a[1])*e-Math.sin(e*Math.PI)*48]}})
}

const fern=(c,x,y,size)=>{
  c.save();c.translate(x,y);c.scale(size,size);c.rotate(.25)
  c.lineWidth=2.2;c.beginPath();c.moveTo(0,72);c.quadraticCurveTo(-7,0,3,-72);c.stroke()
  for(let i=0;i<15;i++){
    const y=54-i*8.4,long=(34-Math.abs(i-4)*1.9)*(i>11?.7:1),at=-5+(i/15)*7
    for(const side of [-1,1])for(let k=0;k<6;k++){const d=long*(k+.7)/6;c.beginPath();c.ellipse(at+side*d,y-d*.42,long*.105,long*.17*(1-k/8),side*.5,0,7);c.fill()}
  }
  c.restore()
}
/** Anna Atkins: sunlight turns the paper blue where no plant lies on it. */
export function cyanotype(s){
  const W=228,H=196,ox=126,oy=74,leaf=Object.assign(document.createElement('canvas'),{width:W,height:H}),light=Object.assign(document.createElement('canvas'),{width:W,height:H}),look=Object.assign(document.createElement('canvas'),{width:W,height:H})
  const lc=light.getContext('2d'),tc=leaf.getContext('2d'),kc=look.getContext('2d')
  let at=[246,170],sun=0,washed=0,wet=false,time=0
  const fresh=()=>{lc.clearRect(0,0,W,H);sun=0;washed=0;wet=false}
  s.paint(c=>{
    top(c,0);if(!wet)shine(c,70,-10,230,'#ffe2a0')
    c.fillStyle='#0006';c.fillRect(ox-7,oy-3,W+22,H+20);c.fillStyle='#e9e2cf';c.fillRect(ox-9,oy-9,W+18,H+18)
    c.fillStyle=`rgb(${201+washed*40},${206+washed*38},${142+washed*98})`;c.fillRect(ox,oy,W,H)
    kc.globalCompositeOperation='copy';kc.drawImage(light,0,0);kc.globalCompositeOperation='source-in';kc.fillStyle=`rgb(${84-washed*66},${104-washed*48},${116+washed*20})`;kc.fillRect(0,0,W,H)
    c.drawImage(look,ox,oy);c.drawImage(look,ox,oy)
    if(!wet){c.fillStyle='#0004';c.strokeStyle='#0004';fern(c,at[0]+4,at[1]+5,1.1);c.fillStyle='#4c6d34';c.strokeStyle='#3c5628';fern(c,...at,1.1)}
    else{c.fillStyle=`rgba(150,205,230,${.24*(1-washed)})`;c.fillRect(ox,oy,W,H)}
    // The tray of water.
    c.fillStyle='#ece7da';c.beginPath();c.roundRect(386,206,80,66,8);c.fill();c.fillStyle='#5fb0d2';c.beginPath();c.roundRect(393,213,66,52,5);c.fill();c.strokeStyle='#d5f0fa';c.lineWidth=1.3;for(let i=0;i<3;i++)line(c,[402+i*12,228+i*9],[420+i*12,226+i*9+Math.sin(time*2+i)*1.5])
    words(c,wet?say('new paper','neues Papier'):say('water','Wasser'),426,290,{size:12,colour:'#f0e4cc'})
    c.fillStyle='#0004';c.fillRect(ox,oy+H+16,W,5);c.fillStyle='#ffd166';c.fillRect(ox,oy+H+16,W*sun,5)
  })
  s.step(past=>{
    time+=past
    if(!wet&&sun<1){
      sun=Math.min(1,sun+past/6)
      tc.globalCompositeOperation='copy';tc.globalAlpha=Math.min(.2,past*.72);tc.fillStyle='#000';tc.fillRect(0,0,W,H);tc.globalAlpha=1;tc.globalCompositeOperation='destination-out';tc.strokeStyle='#000';fern(tc,at[0]-ox,at[1]-oy,1.1)
      lc.drawImage(leaf,0,0)
      if(sun===1)s.tell(say('Exposed. Now wash the paper in the water.','Belichtet. Wasch das Papier nun im Wasser.'))
    }
    if(wet)washed=Math.min(1,washed+past*.6)
    return !wet||washed<1
  })
  s.handle({name:say('Fern','Farn'),at:()=>wet?[-90,-90]:at,r:42,move(x,y){at=[held(x,ox+30,ox+W-30),held(y,oy+50,oy+H-50)]}})
  s.handle({name:say('Wash the print, or take new paper','Abzug wässern oder neues Papier nehmen'),at:()=>[426,239],r:34,every:5,first:6.6,press(){
    if(wet){fresh();s.tell(say('A new sheet lies in the sun. Place the fern.','Ein neues Blatt liegt in der Sonne. Leg den Farn zurecht.'))}
    else{wet=true;s.tell(sun<.35?say('Too short in the sun: the blue stays pale.','Zu kurz in der Sonne: Das Blau bleibt blass.'):say('The water takes away the salts that saw no light. A white fern stays on Prussian blue.','Das Wasser löst die Salze, die kein Licht sahen. Ein weißer Farn bleibt auf Preußischblau.'))}
  }})
}

/** Hales: a cut branch drinks so strongly that mercury rises in the tube below it. */
export function sap(s){
  const chance=dice(5),leaves=Array.from({length:14},(_,i)=>({a:(i%2?-1:1)*(.5+chance()*.7),y:30+i*8.4,on:true,fall:0,long:26+chance()*14}))
  let sun=390,rise=.12,time=0,vapour=[]
  const draw=()=>leaves.filter(({on})=>on).length/leaves.length*(.15+.85*held((sun-240)/-190+1,0,1))
  s.paint(c=>{
    const g=c.createLinearGradient(0,0,0,262);g.addColorStop(0,'#30505c');g.addColorStop(1,'#1c2b30');c.fillStyle=g;c.fillRect(0,0,480,320);top(c,286)
    shine(c,sun,40,120,'#ffd166');c.fillStyle='#ffe9a8';disc(c,sun,40,19)
    c.strokeStyle='#5c4326';c.lineWidth=7;c.beginPath();c.moveTo(180,176);c.quadraticCurveTo(174,110,184,24);c.stroke()
    for(const {a,y,on,fall,long} of leaves){
      if(fall>=1)continue
      c.save();c.translate(180+fall*a*50,y+(on?0:fall*(262-y)));c.rotate(a*1.15+(on?Math.sin(time*1.4+y)*.05:fall*4))
      const green=c.createLinearGradient(0,-8,0,8);green.addColorStop(0,'#7fb457');green.addColorStop(1,'#356b32');c.fillStyle=green
      c.beginPath();c.moveTo(0,0);const d=Math.sign(a)*long;c.quadraticCurveTo(d*.5,-13,d,0);c.quadraticCurveTo(d*.5,13,0,0);c.fill();c.strokeStyle='#d3e8b06a';c.lineWidth=1;line(c,[0,0],[d*.9,0]);c.restore()
    }
    c.fillStyle='#d5eefa';for(const v of vapour){c.globalAlpha=v[2]*.5;disc(c,v[0],v[1],2)}c.globalAlpha=1
    // The branch sits in a water tube whose foot stands in mercury.
    bar(c,'clay',165,170,30,12,3)
    c.fillStyle='#4aa3d688';c.fillRect(172,182,16,92);const h=rise*78;c.fillStyle=matter(c,'silver',172,0,188,0);c.fillRect(172,274-h,16,h)
    glass(c,170,180,20,96,3)
    c.fillStyle=matter(c,'silver',140,0,220,0);c.fillRect(142,264,76,20);glass(c,138,246,84,40,5)
    c.strokeStyle='#e6eeec';c.lineWidth=1;for(let i=0;i<=8;i++)line(c,[196,272-i*9.7],[i%4?201:206,272-i*9.7])
    words(c,say('mercury','Quecksilber'),232,280,{align:'left',size:12,colour:'#c9d4d6'})
    const pull=draw();words(c,say('Pull of the leaves','Zug der Blätter'),352,196,{size:12,colour:'#b9c8c8'});bar(c,'iron',292,206,120,9,4);c.fillStyle='#7fdc8a';c.beginPath();c.roundRect(293,207,118*pull,7,3);c.fill()
  })
  s.step(past=>{
    time+=past;const pull=draw();rise+=(pull-rise)*past*.35
    if(Math.random()<pull*past*16){const own=leaves[Math.floor(Math.random()*leaves.length)];if(own.on)vapour.push([180+Math.sign(own.a)*own.long*.7,own.y,1])}
    for(const v of vapour){v[1]-=22*past;v[0]+=Math.sin(time*3+v[1])*.3;v[2]-=past*.7}
    vapour=vapour.filter(v=>v[2]>0)
    for(const own of leaves)if(!own.on&&own.fall<1)own.fall=Math.min(1,own.fall+past*.7)
    if(!leaves.some(({on})=>on)&&rise<.05)for(const own of leaves){own.on=true;own.fall=0}
    return true
  })
  s.handle({name:say('Sun','Sonne'),at:()=>[sun,40],r:26,stride:24,move(x){sun=held(x,60,450);s.tell(sun<270?say('In strong sun the leaves let much water go as vapour. They pull, and the mercury climbs.','In starker Sonne geben die Blätter viel Wasser als Dampf ab. Sie ziehen, und das Quecksilber steigt.'):say('Little light, little pull: the mercury sinks.','Wenig Licht, wenig Zug: Das Quecksilber sinkt.'))},demo:t=>[255+185*Math.cos(t*.5),0]})
  s.handle({name:say('Pick leaves','Blätter abzupfen'),at:()=>[180,86],r:30,press(){let n=4;for(const own of leaves)if(own.on&&n-->0)own.on=false;s.tell(leaves.some(({on})=>on)?say('Fewer leaves, less pull. That is how Hales found where the water goes.','Weniger Blätter, weniger Zug. So fand Hales heraus, wohin das Wasser geht.'):say('A bare branch hardly drinks at all.','Ein kahler Zweig trinkt fast nichts.'))}})
}
