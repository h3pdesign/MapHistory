import {say,disc,line,shine} from '../labs/bench.js'
import {bar,dice,held,matter,shape,top,words} from './matter.js'

/** Laennec: a wooden tube brings the sounds of the chest to the ear. */
export function stethoscope(s){
  let at=[330,214],time=0,beat=0,pen=[],told=''
  const zone=()=>{const [x,y]=at;return Math.hypot(x-252,y-140)<34?'heart':(Math.abs(x-184)<36||Math.abs(x-290)<34)&&y>70&&y<186?'lungs':Math.abs(x-230)<56&&y>=196&&y<290?'belly':''}
  const sound=()=>{
    const phase=beat%1,z=zone()
    if(z==='heart')return Math.exp(-(((phase-.1)/.035)**2))*Math.sin(phase*190)*.95+Math.exp(-(((phase-.42)/.026)**2))*Math.sin(phase*260)*.6
    if(z==='lungs')return (Math.random()-.5)*.8*Math.max(0,Math.sin(time*1.9))**.7
    if(z==='belly')return Math.max(0,Math.sin(time*2.3)*Math.sin(time*5.1)-.35)*Math.sin(time*62)*1.2
    return (Math.random()-.5)*.03
  }
  s.paint(c=>{
    const g=c.createLinearGradient(0,0,0,320);g.addColorStop(0,'#3d4a4d');g.addColorStop(1,'#1c2427');c.fillStyle=g;c.fillRect(0,0,480,320)
    const breath=Math.sin(time*1.9)*2.4,skin=c.createRadialGradient(210,130,20,230,170,190);skin.addColorStop(0,'#eec3a0');skin.addColorStop(.7,'#c98f68');skin.addColorStop(1,'#8a5a3e');c.fillStyle=skin
    shape(c,[[206,0],[206,38],[150-breath,58],[106-breath,84],[92-breath,150],[104,330],[128,330],[136-breath,176],[146,240],[140,330],[330,330],[324,240],[334+breath,176],[342,330],[366,330],[378+breath,150],[364+breath,84],[320+breath,58],[264,38],[264,0]],true);c.fill()
    c.strokeStyle='#8a5a3e90';c.lineWidth=2;shape(c,[[168,64],[206,72],[232,66]],true,false);c.stroke();shape(c,[[302,64],[264,72],[238,66]],true,false);c.stroke();shape(c,[[150,158],[180,172],[232,160]],true,false);c.stroke();shape(c,[[320,158],[290,172],[238,160]],true,false);c.stroke();line(c,[235,90],[235,200]);c.fillStyle='#7a4a34';disc(c,235,252,3);c.fillStyle='#a5644a';disc(c,184,142,5);disc(c,286,142,5)
    const z=zone(),phase=beat%1,thump=Math.exp(-(((phase-.1)/.07)**2))
    if(z==='heart'){c.globalAlpha=.35+.5*thump;shine(c,252,140,46+thump*12,'#ff6b5c');c.globalAlpha=1}
    if(z==='lungs'){c.globalAlpha=.3+.3*Math.max(0,Math.sin(time*1.9));for(const x of [184,290])shine(c,x,120,54,'#7ad0ff');c.globalAlpha=1}
    // The tube, seen a little from the side.
    const [x,y]=at;c.fillStyle='#0005';c.beginPath();c.ellipse(x+5,y+6,19,14,0,0,7);c.fill();c.save();c.translate(x,y);c.rotate(-.5);bar(c,'wood',-13,-78,26,82,5);c.fillStyle='#5a3a22';for(const k of [-76,-40,-4])c.fillRect(-14,k,28,4);c.fillStyle=matter(c,'wood',-20,0,20,0);c.beginPath();c.ellipse(0,-80,20,7,0,0,7);c.fill();c.fillStyle='#24160c';c.beginPath();c.ellipse(0,-80,5,2.4,0,0,7);c.fill();c.restore()
    c.fillStyle='#0a1215d8';c.fillRect(0,270,480,50);c.strokeStyle='#7fdc8a';c.lineWidth=1.8;c.beginPath();pen.forEach((v,i)=>c.lineTo(i*3,295-v*21));c.stroke()
  })
  let last=0
  s.step(past=>{
    time+=past;const was=beat%1;beat+=past*1.15;const now=beat%1,z=zone()
    if(z==='heart'){if(was<.08&&now>=.08)s.tone(62,{length:.17,loud:.5,to:44});if(was<.4&&now>=.4)s.tone(84,{length:.1,loud:.3,to:62})}
    last+=past;while(last>1/75){last-=1/75;pen.push(sound());if(pen.length>161)pen.shift()}
    if(s.touched&&z!==told){told=z;s.tell(z==='heart'?say('Lub-dub: the heart valves close, first the large ones, then the ones to the arteries.','Lub-dub: Die Herzklappen schließen, erst die großen, dann die zu den Schlagadern.'):z==='lungs'?say('A soft rustle while the patient breathes in. A sick lung crackles or stays silent.','Ein sanftes Rauschen beim Einatmen. Eine kranke Lunge knistert oder bleibt still.'):z==='belly'?say('Gurgling. Here only dinner is at work.','Ein Gurgeln. Hier arbeitet nur das Essen.'):say('Hardly a sound. Look for the heart, the lungs or the belly.','Kaum ein Laut. Such das Herz, die Lunge oder den Bauch.'))}
    return true
  })
  const tour=[[252,140],[184,112],[232,232],[290,104]]
  s.handle({name:say('Stethoscope','Hörrohr'),at:()=>at,r:28,stride:16,move(x,y){at=[held(x,90,390),held(y,50,262)]},demo:t=>{const i=Math.floor(t/3.4)%4,k=Math.min(1,(t/3.4%1)*3.4),e=k*k*(3-2*k),a=tour[(i+3)%4],b=tour[i];return [a[0]+(b[0]-a[0])*e,a[1]+(b[1]-a[1])*e]}})
}

/** Landsteiner: two serums tell the four groups of blood. */
export function blood(s){
  const chance=dice(12),groups=['A','B','AB','0'],home=i=>[84+i*62,58],cells=Array.from({length:150},()=>[chance()*2-1,chance()*2-1]).filter(([x,y])=>x*x+y*y<.92)
  const clots=Array.from({length:9},()=>[chance()*1.2-.6,chance()*1.2-.6]),vial=groups.map((_,i)=>home(i))
  let on=-1,age=0
  s.paint(c=>{
    top(c,0)
    bar(c,'wood',50,82,250,22,4)
    ;['Anti-A','Anti-B'].forEach((name,k)=>{
      const x=140+k*200,y=214;c.fillStyle='#0005';c.beginPath();c.ellipse(x+3,y+7,80,62,0,0,7);c.fill();c.fillStyle='#e9eef0';c.beginPath();c.ellipse(x,y,80,62,0,0,7);c.fill();c.fillStyle='#cfd8dc';c.beginPath();c.ellipse(x,y+2,66,50,0,0,7);c.fill()
      const serum=k?'#f1dc8a':'#9fc6ea';c.fillStyle=serum+'c0';c.beginPath();c.ellipse(x,y+2,56,42,0,0,7);c.fill()
      if(on>=0){
        const meets=groups[on].includes(k?'B':'A'),spread=Math.min(1,age*1.4),pull=meets?held((age-.7)/1.6,0,1):0
        if(!meets){c.globalAlpha=.55*spread;c.fillStyle='#c4302b';c.beginPath();c.ellipse(x,y+2,54*spread,40*spread,0,0,7);c.fill();c.globalAlpha=1}
        c.fillStyle=meets?'#a3201d':'#b8322c'
        cells.forEach(([u,v],i)=>{const [a,b]=clots[i%9],px=u+(a+u*.13-u)*pull,py=v+(b+v*.13-v)*pull;disc(c,x+px*52*spread,y+2+py*38*spread,meets?2.6+pull*1.1:2)})
      }
      words(c,name,x,y+82,{bold:true,colour:k?'#f1dc8a':'#9fc6ea'})
    })
    groups.forEach((name,i)=>{
      const [x,y]=vial[i];c.save();c.translate(x,y);if(y>120)c.rotate(.6);c.fillStyle='#a3201d';c.beginPath();c.roundRect(-9,-8,18,36,8);c.fill();c.strokeStyle='#e6f7fbc0';c.fillStyle='#e6f7fb22';c.beginPath();c.roundRect(-11,-34,22,64,9);c.fill();c.stroke();bar(c,'wood',-9,-42,18,11,3);c.fillStyle='#f7f3e6';c.fillRect(-11,-4,22,17);c.fillStyle='#22201c';c.font='620 12px Inter Variable,Inter,sans-serif';c.textAlign='center';c.fillText(name,0,9);c.restore()
    })
    if(on>=0)words(c,say('Group ','Gruppe ')+groups[on],390,66,{size:24,bold:true})
  })
  s.step(past=>{age+=past;return on>=0&&age<3})
  const pour=i=>{
    on=i;age=0
    const name=groups[i];s.tell(name==='0'?say('No clumps in either serum: group 0. Its red cells carry neither mark.','In keinem Serum Klumpen: Gruppe 0. Ihre roten Zellen tragen keins der beiden Merkmale.'):name==='AB'?say('Clumps in both: group AB, which was found a year later.','In beiden Klumpen: Gruppe AB, die ein Jahr später gefunden wurde.'):say(`Clumps only with anti-${name}: group ${name}. In a vein such clumps would be deadly.`,`Klumpen nur mit Anti-${name}: Gruppe ${name}. In einer Ader wären solche Klumpen tödlich.`))
  }
  groups.forEach((name,i)=>s.handle({name:say(`Blood of group ${name}`,`Blut der Gruppe ${name}`),at:()=>vial[i],r:27,stride:30,press:()=>pour(i),every:16,first:.8+i*4,move(x,y){vial[i]=[held(x,20,460),held(y,40,270)]},drop(){if(vial[i][1]>126)pour(i);vial[i]=home(i)}}))
}

/** Fleming: around the mould no bacteria grow. */
export function mould(s){
  const chance=dice(44),germs=Array.from({length:620},()=>{const a=chance()*7,r=Math.sqrt(chance())*126;return {x:230+Math.cos(a)*r,y:160+Math.sin(a)*r,size:0,grow:.5+chance()*.8}})
  let at=[418,70],age=0,time=0
  s.paint(c=>{
    top(c,0);shine(c,120,20,280,'#ffe2a0');c.fillStyle='#0006';disc(c,236,170,148);c.fillStyle='#dfe8ea';disc(c,230,160,146)
    const g=c.createRadialGradient(200,120,10,230,160,140);g.addColorStop(0,'#e8d9a4');g.addColorStop(1,'#c4ac6a');c.fillStyle=g;disc(c,230,160,138)
    c.fillStyle='#f7edc6';for(const {x,y,size} of germs)if(size>.05)disc(c,x,y,size*3.4)
    c.fillStyle='#b8933a50';for(const {x,y,size} of germs)if(size>.6)disc(c,x+.8,y+.8,size*1.4)
    c.strokeStyle='#ffffff90';c.lineWidth=3;c.beginPath();c.arc(230,160,142,3.4,4.6);c.stroke()
    const [x,y]=at,r=15+Math.min(14,age*2.2);c.fillStyle='#f3f4ea';for(let i=0;i<14;i++)disc(c,x+Math.cos(i*.449)*r*.8,y+Math.sin(i*.449)*r*.8,r*.32);const m=c.createRadialGradient(x,y,1,x,y,r);m.addColorStop(0,'#35614c');m.addColorStop(.7,'#6f9a7f');m.addColorStop(1,'#e6eee0');c.fillStyle=m;disc(c,x,y,r)
    c.fillStyle='#284b3a70';for(let i=0;i<18;i++)disc(c,x+Math.cos(i*2.4)*r*.044*i,y+Math.sin(i*2.4)*r*.044*i,1.6)
    words(c,say('Mould','Schimmel'),418,24,{size:12,colour:'#f0e4cc'})
  })
  s.step(past=>{
    time+=past;const inside=Math.hypot(at[0]-230,at[1]-160)<140;age=inside?age+past:0
    const reach=inside?20+Math.min(64,age*13):0
    let busy=inside&&age<7
    for(const germ of germs){const d=Math.hypot(germ.x-at[0],germ.y-at[1]),was=germ.size;germ.size=held(germ.size+(inside&&d<reach?-1.1:.42*germ.grow)*past,0,d<reach+12&&inside?.45:1);busy||=germ.size!==was}
    return busy
  })
  s.handle({name:say('Flake of mould','Schimmelflocke'),at:()=>at,r:26,stride:18,move(x,y){if(Math.hypot(x-at[0],y-at[1])>2)age=Math.max(0,age-.35);at=[held(x,20,460),held(y,20,300)]},
    drop(){s.tell(Math.hypot(at[0]-230,at[1]-160)<140?say('A clear ring opens around the mould. Something from it bursts the bacteria: Fleming called it penicillin.','Um den Schimmel öffnet sich ein klarer Hof. Etwas aus ihm lässt die Bakterien platzen: Fleming nannte es Penicillin.'):say('Without the mould the bacteria cover the whole dish.','Ohne den Schimmel überziehen die Bakterien die ganze Schale.'))},
    demo:t=>{const k=held((t-1.6)/1.4,0,1);return k<1?[418+(262-418)*k*k*(3-2*k),70+(128-70)*k]:undefined}})
}
