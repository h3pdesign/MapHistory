import {say,disc,line,shine} from '../labs/bench.js'
import {bar,dice,held,matter} from './matter.js'

/** Griffin: the bat calls, and the echo draws the cave. */
export function echo(s){
  const edge=[],chance=dice(9)
  for(let x=0;x<=480;x+=6){
    const drop=38+18*Math.sin(x*.02)+[[90,62,26],[210,96,20],[330,70,24],[420,44,30]].reduce((sum,[p,h,w])=>sum+h*Math.exp(-(((x-p)/w)**2)*2.2),0)
    const rise=284-14*Math.sin(x*.017+1)-[[60,34,30],[150,70,20],[285,58,24],[385,82,22]].reduce((sum,[p,h,w])=>sum+h*Math.exp(-(((x-p)/w)**2)*2.2),0)
    edge.push([x,drop,0],[x,rise,0])
  }
  let bat=[60,160],face=1,rings=[],due=0,time=0,moth=[300,150],seen=0,caught=0,way=[1,.4]
  s.paint(c=>{
    c.fillStyle='#05080c';c.fillRect(0,0,480,320)
    for(const p of edge)if(p[2]>.02){c.globalAlpha=p[2];c.fillStyle='#7ad0ff';disc(c,p[0]+(chance()-.5)*1.5,p[1],2.6)}
    c.globalAlpha=1
    for(const [x,y,r] of rings){c.strokeStyle=`rgba(122,208,255,${Math.max(0,.5-r/420)})`;c.lineWidth=2;c.beginPath();c.arc(x,y,r,0,7);c.stroke()}
    if(seen>.02){c.globalAlpha=seen;shine(c,...moth,24,'#ffd166');c.fillStyle='#ffe2a0';const f=Math.abs(Math.sin(time*22))*7+2;for(const k of [-1,1]){c.beginPath();c.ellipse(moth[0]+k*5,moth[1]-2,6,f,k*.6,0,7);c.fill()}c.globalAlpha=1}
    const [x,y]=bat,f=Math.sin(time*15)
    c.fillStyle='#6a5a6e';for(const k of [-1,1]){c.beginPath();c.moveTo(x,y-3);c.quadraticCurveTo(x+k*16,y-16-f*14,x+k*34,y-6-f*16);c.quadraticCurveTo(x+k*27,y+2-f*6,x+k*22,y+6-f*8);c.quadraticCurveTo(x+k*16,y+1,x+k*10,y+8);c.closePath();c.fill()}
    c.fillStyle='#8a7488';c.beginPath();c.ellipse(x,y+1,7,11,0,0,7);c.fill();c.beginPath();c.moveTo(x-6,y-6);c.lineTo(x-7,y-17);c.lineTo(x-1,y-9);c.lineTo(x+7,y-17);c.lineTo(x+6,y-6);c.fill();c.fillStyle='#120d12';disc(c,x+face*2-2,y-6,1.2);disc(c,x+face*2+2,y-6,1.2)
  })
  s.step(past=>{
    time+=past;due-=past
    const far=Math.hypot(moth[0]-bat[0],moth[1]-bat[1])
    if(due<=0){rings.push([...bat,8]);due=held(far/190,.16,.9)}
    for(const ring of rings){
      const was=ring[2];ring[2]+=230*past
      for(const p of edge){const d=Math.hypot(p[0]-ring[0],p[1]-ring[1]);if(d>was&&d<=ring[2])p[2]=Math.min(1,1.25-d/330)}
      const d=Math.hypot(moth[0]-ring[0],moth[1]-ring[1]);if(d>was&&d<=ring[2])seen=1
    }
    rings=rings.filter(([,,r])=>r<330)
    for(const p of edge)p[2]*=1-past*1.1
    seen*=1-past*1.4
    way[0]+=(Math.random()-.5)*past*9;way[1]+=(Math.random()-.5)*past*9
    if(moth[0]<70||moth[0]>420)way[0]=Math.sign(240-moth[0]);if(moth[1]<128||moth[1]>196)way[1]=Math.sign(160-moth[1])
    way=way.map(v=>held(v,-1.2,1.2));moth=[moth[0]+way[0]*34*past,moth[1]+way[1]*30*past]
    if(far<17){caught++;s.tone(1500,{length:.12,loud:.05,to:700});moth=[bat[0]>240?90:400,160];s.tell(say(`Caught in the dark: ${caught}. Close to its prey a bat calls much faster, up to 200 times a second.`,`Im Dunkeln gefangen: ${caught}. Nah an der Beute ruft die Fledermaus viel schneller, bis zu 200 Mal in der Sekunde.`))}
    return true
  })
  s.handle({name:say('Bat','Fledermaus'),at:()=>bat,r:30,stride:16,move(x,y){if(Math.abs(x-bat[0])>.4)face=Math.sign(x-bat[0]);bat=[held(x,20,460),held(y,24,296)]},
    demo:()=>[bat[0]+held(moth[0]-bat[0],-1.1,1.1),bat[1]+held(moth[1]-bat[1],-.8,.8)]})
}

/** Lorenz: goslings follow whomever they saw first. */
export function goslings(s){
  let man=[330,190],face=1,time=0,step=0
  const own=Array.from({length:6},(_,i)=>({x:250-i*24,y:206+i%2*14,face:1,go:0})),trail=[]
  const water=(x,y)=>((x-110)/104)**2+((y-262)/36)**2<1
  s.paint(c=>{
    const g=c.createLinearGradient(0,0,0,320);g.addColorStop(0,'#a9c9d6');g.addColorStop(.34,'#dfe6cf');g.addColorStop(.345,'#7b9d55');g.addColorStop(1,'#48702f');c.fillStyle=g;c.fillRect(0,0,480,320)
    c.fillStyle='#557a55';for(let i=0;i<13;i++)disc(c,i*42,106+i*7%9,18+i*5%11)
    c.strokeStyle='#3c6427';c.lineWidth=1.4;for(let i=0;i<90;i++){const x=i*61%480,y=132+i*43%184;if(!water(x,y))line(c,[x,y],[x+2,y-6-y*.012])}
    c.fillStyle='#5a7c8b';c.beginPath();c.ellipse(110,262,104,36,0,0,7);c.fill();c.fillStyle='#8fb7c6';c.beginPath();c.ellipse(110,259,99,32,0,0,7);c.fill()
    c.strokeStyle='#d7ecf3';c.lineWidth=1.2;for(let i=0;i<5;i++)line(c,[50+i*28,248+i*9%27],[70+i*28,248+i*9%27])
    const all=[...own.map(goose=>({y:goose.y,draw(){
      const {x,y,face}=goose,k=.62+(y-120)/300,swim=water(x,y)
      c.save();c.translate(x,y);c.scale(k*face,k)
      if(!swim){c.fillStyle='#0003';c.beginPath();c.ellipse(0,1,14,4,0,0,7);c.fill();c.strokeStyle='#6b6a4a';c.lineWidth=2.4;const w=Math.sin(goose.go*.45)*5;line(c,[-2,-6],[-2+w,0]);line(c,[3,-6],[3-w,0])}else{c.strokeStyle='#e6f5fa';c.beginPath();c.ellipse(0,-3,19,4,0,0,7);c.stroke();c.beginPath();c.rect(-30,-60,60,57);c.clip()}
      const bob=swim?2:Math.abs(Math.sin(goose.go*.45))*-1.5
      const fluff=c.createRadialGradient(-3,-17+bob,2,0,-12+bob,17);fluff.addColorStop(0,'#f3e28c');fluff.addColorStop(1,'#a59a4c');c.fillStyle=fluff;c.beginPath();c.ellipse(-1,-12+bob,15,10,-.1,0,7);c.fill();c.beginPath();c.ellipse(9,-22+bob,4.4,9,.3,0,7);c.fill();disc(c,12,-30+bob,6.4)
      c.fillStyle='#3c3a30';c.beginPath();c.moveTo(17,-32+bob);c.lineTo(24,-29+bob);c.lineTo(17,-27+bob);c.fill();c.fillStyle='#1d1b16';disc(c,14,-31+bob,1.2);c.restore()
    }})),{y:man[1],draw(){
      const [x,y]=man,k=.62+(y-120)/300,w=Math.sin(step*.075)*13,swim=water(x,y)
      c.save();c.translate(x,y);c.scale(k*face,k);if(!swim){c.fillStyle='#0003';c.beginPath();c.ellipse(0,1,24,5,0,0,7);c.fill()}
      if(swim){c.beginPath();c.rect(-40,-200,80,176);c.clip()}
      c.lineCap='round';c.strokeStyle='#39424a';c.lineWidth=12;line(c,[0,-52],[w,-6]);c.strokeStyle='#4a545d';line(c,[0,-52],[-w,-6]);c.strokeStyle='#4a2f1c';c.lineWidth=11;line(c,[w,-4],[w+7,-3]);line(c,[-w,-4],[-w+7,-3])
      c.strokeStyle='#5b6d52';c.lineWidth=9;line(c,[0,-94],[-w*.8-3,-62]);const coat=c.createLinearGradient(-14,0,14,0);coat.addColorStop(0,'#55664c');coat.addColorStop(1,'#8b9c78');c.fillStyle=coat;c.beginPath();c.roundRect(-14,-104,28,56,10);c.fill();c.strokeStyle='#7e8f6b';line(c,[1,-94],[w*.8+5,-64])
      c.fillStyle='#d9a884';disc(c,3,-117,11);c.fillStyle='#eceae2';c.beginPath();c.arc(1,-120,12,Math.PI*.8,Math.PI*1.85);c.fill();c.beginPath();c.moveTo(-5,-113);c.quadraticCurveTo(4,-92,15,-111);c.quadraticCurveTo(8,-108,-5,-113);c.fill();c.fillStyle='#2b2520';disc(c,9,-119,1.2);c.restore()
    }}]
    all.toSorted((a,b)=>a.y-b.y).forEach(one=>one.draw())
  })
  s.step(past=>{
    time+=past;let moved=false
    own.forEach((goose,i)=>{
      const [gx,gy]=i?[own[i-1].x,own[i-1].y]:man,dx=gx-goose.x,dy=gy-goose.y,d=Math.hypot(dx,dy*1.6),near=i?25:42
      if(d<=near)return
      const go=Math.min(150,(d-near)*3.4+14)*past*(water(goose.x,goose.y)?.75:1);goose.x+=dx/d*go;goose.y+=dy/d*go;goose.go+=go;moved=true;if(Math.abs(dx)>3)goose.face=Math.sign(dx)
    })
    return moved
  })
  s.handle({name:'Konrad Lorenz',at:()=>[man[0],man[1]-52],r:38,stride:20,
    move(x,y){const next=[held(x,24,456),held(y+52,138,306)],d=Math.hypot(next[0]-man[0],next[1]-man[1]);step+=d;if(Math.abs(next[0]-man[0])>.5)face=Math.sign(next[0]-man[0]);man=next},
    drop(){s.tell(water(...man)?say('Even into the pond. For geese the first hours decide who is mother.','Sogar in den Teich. Bei Gänsen entscheiden die ersten Stunden, wer die Mutter ist.'):say('Whoever they see first after hatching is their mother. Lorenz called it imprinting.','Wen sie nach dem Schlüpfen zuerst sehen, der ist ihre Mutter. Lorenz nannte das Prägung.'))},
    demo:t=>[250+165*Math.sin(t*.42+.5),160+50*Math.sin(t*.84)]})
}

/** Leeuwenhoek: a bead of glass shows life in a drop of water. */
export function droplet(s){
  const chance=dice(31),kinds=[{r:9,v:13,n:7},{r:4,v:32,n:16},{r:15,v:4,n:4},{r:2.2,v:22,n:34}]
  const beasts=kinds.flatMap(({r,v,n},kind)=>Array.from({length:n},()=>({kind,r:r*(.8+chance()*.4),v,x:chance()*250-125,y:chance()*170-85,a:chance()*7,t:chance()*9})))
  let lens=[330,110],time=0;const found=new Set
  const mid=[214,186]
  s.paint(c=>{
    const g=c.createLinearGradient(0,0,0,320);g.addColorStop(0,'#5a4a35');g.addColorStop(1,'#2b2117');c.fillStyle=g;c.fillRect(0,0,480,320);shine(c,60,20,260,'#ffe2a0')
    // The drop on a slip of glass.
    c.fillStyle='#cfeaf02c';c.strokeStyle='#e6f7fb70';c.beginPath();c.roundRect(70,108,300,166,4);c.fill();c.stroke()
    const d=c.createRadialGradient(mid[0]-34,mid[1]-26,6,...mid,86);d.addColorStop(0,'#e3f3e9d0');d.addColorStop(.7,'#9fc4b08c');d.addColorStop(1,'#5f8f7ac0');c.fillStyle=d;c.beginPath();c.ellipse(...mid,84,58,0,0,7);c.fill();c.fillStyle='#ffffffb0';c.beginPath();c.ellipse(mid[0]-38,mid[1]-30,16,7,-.5,0,7);c.fill()
    // The brass plate with its bead.
    const [x,y]=lens;c.save();c.translate(x,y);c.fillStyle='#0005';c.beginPath();c.roundRect(-58,-60,124,172,16);c.fill();c.fillStyle=matter(c,'brass',-70,-60,80,110);c.beginPath();c.roundRect(-64,-66,128,172,16);c.moveTo(48,0);c.arc(0,0,48,0,2*Math.PI,true);c.fill('evenodd')
    c.fillStyle='#5c3f12';for(const [px,py] of [[-52,-54],[52,-54],[-52,94],[52,94]])disc(c,px,py,3.4);bar(c,'iron',-4,64,8,50)
    c.beginPath();c.arc(0,0,48,0,7);c.clip();const inside=((x-mid[0])/84)**2+((y-mid[1])/58)**2<1.3
    const w=c.createRadialGradient(-10,-12,4,0,0,50);w.addColorStop(0,inside?'#eef7df':'#c9b78f');w.addColorStop(1,inside?'#8fb58c':'#6b5a3c');c.fillStyle=w;c.fillRect(-50,-50,100,100)
    if(inside){
      c.translate(-(x-mid[0])*1.5,-(y-mid[1])*1.5)
      for(const b of beasts){
        c.save();c.translate(b.x,b.y);c.rotate(b.a);const r=b.r
        if(b.kind===0){c.fillStyle='#5b8a6ab8';c.strokeStyle='#2f5540';c.lineWidth=1;c.beginPath();c.ellipse(0,0,r*1.7,r*.75,0,0,7);c.fill();c.stroke();for(let i=0;i<12;i++){const a=i*Math.PI/6;line(c,[Math.cos(a)*r*1.7,Math.sin(a)*r*.75],[Math.cos(a)*r*2+Math.sin(time*16+i)*1.4,Math.sin(a)*r*1.15])}c.fillStyle='#2f5540aa';disc(c,r*.3,0,r*.3)}
        else if(b.kind===1){c.fillStyle='#4f9a3e';c.beginPath();c.ellipse(0,0,r*1.8,r*.7,0,0,7);c.fill();c.strokeStyle='#2f5f28';c.lineWidth=.9;c.beginPath();c.moveTo(r*1.8,0);for(let i=1;i<7;i++)c.lineTo(r*1.8+i*1.8,Math.sin(time*26+i*1.2)*2.2);c.stroke();c.fillStyle='#c4381f';disc(c,r*1.1,0,.9)}
        else if(b.kind===2){c.strokeStyle='#4a7a5a';c.lineWidth=1.4;c.beginPath();c.moveTo(0,r*1.6);for(let i=0;i<9;i++)c.lineTo(Math.sin(i*2)*2.6*(1+Math.sin(time*2+b.t)*.4),r*1.6-i*r*.16);c.stroke();c.fillStyle='#8fbf8fc0';c.beginPath();c.moveTo(-r*.3,r*.3);c.quadraticCurveTo(-r*.8,-r*.2,-r*.6,-r*.6);c.lineTo(r*.6,-r*.6);c.quadraticCurveTo(r*.8,-r*.2,r*.3,r*.3);c.fill();c.stroke()}
        else{c.fillStyle='#33443a';c.beginPath();c.ellipse(0,0,r*1.6,r*.55,0,0,7);c.fill()}
        c.restore()
      }
    }
    c.restore();c.strokeStyle='#5c3f12';c.lineWidth=4;c.beginPath();c.arc(x,y,48,0,7);c.stroke();c.fillStyle='#ffffff50';c.beginPath();c.ellipse(x-20,y-25,13,6,-.7,0,7);c.fill()
  })
  s.step(past=>{
    time+=past
    for(const b of beasts){
      b.a+=(Math.random()-.5)*past*(b.kind===2?1:7);if(b.kind!==2){b.x+=Math.cos(b.a)*b.v*past;b.y+=Math.sin(b.a)*b.v*past}else b.a*=.99
      if(Math.hypot(b.x/126,b.y/87)>1){b.a=Math.atan2(-b.y,-b.x);b.x*=.99;b.y*=.99}
      if(s.touched&&Math.hypot(b.x-(lens[0]-mid[0])*1.5,b.y-(lens[1]-mid[1])*1.5)<26)found.add(b.kind)
    }
    if(s.touched&&found.size>told){told=found.size;s.tell(say(`${told} of 4 kinds seen. Leeuwenhoek called them little animals, and in 1676 hardly anyone believed it.`,`${told} von 4 Arten gesehen. Leeuwenhoek nannte sie Tierchen, und 1676 glaubte es kaum jemand.`))}
    return true
  })
  let told=0
  s.handle({name:say('Leeuwenhoek’s lens','Leeuwenhoeks Linse'),at:()=>lens,r:48,stride:14,move(x,y){lens=[held(x,60,420),held(y,54,262)]},demo:t=>[214+62*Math.cos(t*.5),178+36*Math.sin(t*.8)]})
}
