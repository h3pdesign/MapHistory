import {say,num,disc,shine,line} from '../labs/bench.js'
import {bar,dice,flame,held,matter,shadow,shape,top,words} from './matter.js'

/** Faraday: only a magnet in motion drives a current through the coil. */
export function induction(s){
  let x=110,was=x,needle=0,speed=0,volt=0,best=0
  const through=at=>1/(1+((at-292)/62)**2)**1.5
  s.paint(c=>{
    top(c,250);shadow(c,292,266,92);shadow(c,x,268,64,5)
    const ring=(from,to)=>{for(let i=0;i<13;i++){const cx=232+i*10;c.strokeStyle=matter(c,'bronze',0,112,0,236);c.lineWidth=7;c.beginPath();c.ellipse(cx,174,15,62,0,from,to);c.stroke()}}
    ring(Math.PI/2,Math.PI*1.5)
    // The magnet, red for north.
    bar(c,'iron',x-66,158,132,32,3)
    c.fillStyle='#d0392bc4';c.beginPath();c.roundRect(x,158,66,32,3);c.fill()
    words(c,'S',x-46,180,{bold:true,size:16});words(c,'N',x+46,180,{bold:true,size:16})
    ring(-Math.PI/2,Math.PI/2)
    bar(c,'wood',216,236,152,16)
    // Wires to the lamp and to the needle.
    c.strokeStyle='#c98a4c';c.lineWidth=2.5
    shape(c,[[238,112],[232,80],[196,66],[166,66]],true,false);c.stroke()
    shape(c,[[352,112],[360,84],[392,92],[410,92]],true,false);c.stroke()
    c.fillStyle='#f2ead6';c.strokeStyle='#8a6a2f';c.lineWidth=4;c.beginPath();c.arc(118,86,50,Math.PI,0);c.lineTo(168,94);c.lineTo(68,94);c.closePath();c.fill();c.stroke()
    c.strokeStyle='#3b3126';c.lineWidth=1.2
    for(let i=-4;i<=4;i++){const a=i*.27;line(c,[118+Math.sin(a)*39,86-Math.cos(a)*39],[118+Math.sin(a)*44,86-Math.cos(a)*44])}
    c.strokeStyle='#b3261e';c.lineWidth=2.4;line(c,[118,88],[118+Math.sin(needle)*41,88-Math.cos(needle)*41]);c.fillStyle='#3b3126';disc(c,118,88,5)
    const light=Math.min(1,Math.abs(volt)/2.2)
    if(light>.05){c.globalAlpha=light;shine(c,424,66,78,'#ffd166');c.globalAlpha=1}
    bar(c,'brass',411,86,26,22);c.strokeStyle='#d8eef2a0';c.lineWidth=1.5;c.fillStyle=`rgba(255,226,140,${.08+light*.8})`;disc(c,424,64,24);c.beginPath();c.arc(424,64,24,0,7);c.stroke()
    c.strokeStyle=light>.05?'#fff6d8':'#8c7a5c';shape(c,[[417,86],[417,62],[421,54],[424,62],[427,54],[431,62],[431,86]],false,false);c.stroke()
  })
  s.step(past=>{
    if(!past)return true
    const change=(through(x)-through(was))/past
    was=x;volt+=(change-volt)*Math.min(1,past*14)
    speed+=((held(volt*.55,-1.1,1.1)-needle)*90-speed*11)*past;needle=held(needle+speed*past,-1.2,1.2)
    if(Math.abs(volt)>best&&s.touched){best=Math.abs(volt);if(best>2)s.tell(say('Fast! The quicker the magnet moves, the stronger the current.','Schnell! Je flinker der Magnet, desto stärker der Strom.'))}
    if(s.touched&&Math.abs(volt)<.02&&Math.abs(x-292)<30)s.tell(say('The magnet rests inside the coil, and no current flows. Only change counts.','Der Magnet ruht in der Spule, und es fließt kein Strom. Nur die Änderung zählt.'))
    return Math.abs(volt)>.004||Math.abs(speed)>.01||Math.abs(needle)>.01
  })
  s.handle({name:say('Bar magnet','Stabmagnet'),at:()=>[x,174],r:36,stride:26,move:nx=>{x=held(nx,70,410)},demo:t=>[205+140*Math.sin(t*2.1),0]})
}

/** Chladni: sand gathers where the plate stands still. */
export function chladni(s){
  const modes=[[0,2,1],[1,3,-1],[2,4,1],[1,5,-1],[3,5,1],[2,6,-1]],chance=dice(77),size=208,left=120,up=44,count=1500
  const sand=Array.from({length:count},()=>[chance(),chance()])
  let y=150,power=0,mode=1,sounded=0
  const wave=(u,v)=>{const [m,n,sign]=modes[mode];return (Math.cos(m*Math.PI*u)*Math.cos(n*Math.PI*v)+sign*Math.cos(n*Math.PI*u)*Math.cos(m*Math.PI*v))/2}
  s.paint(c=>{
    top(c,0)
    c.fillStyle='#0007';c.fillRect(left+8,up+11,size,size)
    c.fillStyle=matter(c,'brass',left-40,up-60,left+size+60,up+size+40);c.fillRect(left,up,size,size)
    c.strokeStyle='#fff3c080';c.strokeRect(left+.7,up+.7,size-1.4,size-1.4)
    c.fillStyle='#3f3427'
    for(const [u,v] of sand)c.fillRect(left+u*size-.8,up+v*size-.8,1.9,1.9)
    c.fillStyle=matter(c,'iron',left+size/2-7,0,left+size/2+7,0);disc(c,left+size/2,up+size/2,6)
    // The violin bow at the edge.
    const push=power>.05?Math.sin(performance.now()/38)*5*Math.min(1,power):0
    c.strokeStyle='#f3ead2';c.lineWidth=3;line(c,[left+size+2,y+push],[left+size+138,y+push])
    c.strokeStyle='#6d3a1c';c.lineWidth=5;shape(c,[[left+size+4,y-7+push],[left+size+70,y-20+push],[left+size+138,y-6+push]],true,false);c.stroke()
    bar(c,'iron',left+size+118,y-9+push,16,12)
    words(c,`${mode+1} / ${modes.length}`,60,164,{size:22,bold:true})
    words(c,say('figure','Figur'),60,184,{colour:'#e6d7bd'})
  })
  s.step(past=>{
    if(power>.02){
      const jump=.085*Math.min(1,power)
      for(const grain of sand){
        const move=Math.abs(wave(...grain))
        if(move<.03)continue
        grain[0]=held(grain[0]+(Math.random()-.5)*jump*move,.004,.996);grain[1]=held(grain[1]+(Math.random()-.5)*jump*move,.004,.996)
      }
    }
    power=Math.max(0,power-past*.55)
    return power>.02
  })
  const bow=()=>{
    power=1.6
    const [m,n]=modes[mode]
    if(performance.now()-sounded>500){sounded=performance.now();s.tone(150+22*(m*m+n*n),{length:1.1,type:'triangle',loud:.06})}
    if(s.touched)s.tell(say(`Figure ${mode+1}. The sand hops away from where the plate shakes and stays where it is still. A higher tone has more lines.`,`Figur ${mode+1}. Der Sand hüpft weg, wo die Platte schwingt, und bleibt, wo sie ruht. Ein höherer Ton hat mehr Linien.`))
  }
  s.handle({name:say('Violin bow at the edge of the plate','Geigenbogen am Rand der Platte'),at:()=>[left+size+48,y],r:34,stride:36,press:bow,every:3.4,first:.6,
    move(_,ny){y=held(ny,up+6,up+size-6);const next=Math.min(modes.length-1,Math.floor((y-up)/size*modes.length));if(next!==mode||power<.8){mode=next;bow()}},
    demo:t=>[0,up+size*((Math.floor(t/3.4)*2+1)%6+.5)/6]})
}

/** Franklin: the rod leads the lightning into the ground. */
export function lightning(s){
  let x=120,charge=0,rod=true,bolt=null,fire=0,time=0
  const rain=Array.from({length:60},(_,i)=>[i*8.3%480,i*47%200])
  const aims=()=>[{x:132,y:rod?104:140,id:'house'},{x:262,y:150,id:'tree'},{x:385,y:112,id:'church'}]
  const strike=()=>{
    const goal=aims().toSorted((a,b)=>Math.hypot(a.x-x,(a.y-60)*1.5)-Math.hypot(b.x-x,(b.y-60)*1.5))[0],path=[[x+(Math.random()-.5)*50,74]]
    for(let i=1;i<9;i++)path.push([path[0][0]+(goal.x-path[0][0])*i/9+(Math.random()-.5)*26,74+(goal.y-74)*i/9])
    path.push([goal.x,goal.y]);bolt={path,age:0,safe:goal.id==='house'&&rod}
    s.tone(90,{length:1.1,type:'sawtooth',loud:.09,to:32})
    if(goal.id==='house'&&!rod)fire=5
    s.tell(goal.id==='house'?rod?say('Struck, and nothing happens: the iron rod leads the current along the wire into the ground.','Getroffen, und nichts passiert: Die Eisenstange leitet den Strom am Draht in die Erde.'):say('Without a rod the current goes through the wood of the house, and it burns.','Ohne Stange geht der Strom durch das Holz des Hauses, und es brennt.'):goal.id==='tree'?say('The tree was the highest point nearby. Never shelter under one.','Der Baum war der höchste Punkt in der Nähe. Nie darunter Schutz suchen.'):say('Church towers were struck most of all, until they got rods too.','Kirchtürme traf es am häufigsten, bis auch sie Stangen bekamen.'))
  }
  s.paint(c=>{
    const sky=c.createLinearGradient(0,0,0,270);sky.addColorStop(0,'#1a2233');sky.addColorStop(1,'#4b5566');c.fillStyle=sky;c.fillRect(0,0,480,320)
    c.fillStyle='#1d2a22';shape(c,[[0,262],[120,254],[250,262],[380,252],[480,260],[480,320],[0,320]],false);c.fill()
    c.strokeStyle='#b9cbe038';c.lineWidth=1;for(const [rx,ry] of rain){const y=70+(ry+time*330)%200;line(c,[rx,y],[rx-3,y+11])}
    // House, tree and church.
    c.fillStyle='#8c6b4f';c.fillRect(90,188,84,72);c.fillStyle=fire?'#3a1d14':'#5c2f25';shape(c,[[80,190],[132,142],[184,190]]);c.fill()
    c.fillStyle='#ffd98a';for(const wx of [102,144])c.fillRect(wx,206,16,20);c.fillStyle='#3f2a1c';c.fillRect(124,226,16,34)
    if(rod){c.strokeStyle='#d8dfe2';c.lineWidth=2.6;line(c,[132,144],[132,104]);c.lineWidth=1.6;line(c,[132,142],[184,190],[184,268]);c.fillStyle='#e9c46a';disc(c,132,104,2.6)}
    c.fillStyle='#4b3524';c.fillRect(257,210,10,50);c.fillStyle='#29452f';for(const [tx,ty,r] of [[262,178,28],[244,198,22],[281,198,23]])disc(c,tx,ty,r)
    c.fillStyle='#a49b8b';c.fillRect(366,168,38,90);c.fillRect(400,206,58,52);c.fillStyle='#3c4a52';shape(c,[[361,170],[385,114],[409,170]]);c.fill();shape(c,[[398,208],[408,186],[456,186],[464,208]]);c.fill();c.fillStyle='#1c2326';c.beginPath();c.arc(385,190,6,Math.PI,0);c.lineTo(391,204);c.lineTo(379,204);c.fill()
    for(let i=0;i<4&&fire>.3;i++)flame(c,104+i*19,176-(i%2)*12,Math.min(1,fire)*34,time+i)
    // The cloud, brighter as its charge grows.
    if(charge>.4){c.globalAlpha=(charge-.4)*.9;shine(c,x,56,96,'#a9c4ff');c.globalAlpha=1}
    for(const [dx,dy,r,tint] of [[-46,56,24,'#39414f'],[42,58,26,'#39414f'],[-20,42,31,'#4a5364'],[20,40,33,'#4f596b'],[0,58,27,'#424a5a']]){c.fillStyle=tint;disc(c,x+dx,dy,r)}
    if(bolt&&bolt.age<.5){
      const shown=Math.max(0,1-bolt.age*2);c.globalAlpha=shown
      c.fillStyle='#cddcff22';c.fillRect(0,0,480,320)
      c.shadowColor='#9dbcff';c.shadowBlur=18;c.strokeStyle='#f4f8ff';c.lineWidth=3.4;line(c,...bolt.path)
      if(bolt.safe){c.strokeStyle='#ffe9a8';c.lineWidth=3;line(c,[132,104],[132,142],[184,190],[184,268]);c.globalAlpha=1;c.shadowBlur=0;shine(c,184,268,44*shown+1,'#ffd166')}
      c.shadowBlur=0;c.globalAlpha=1
    }
  })
  s.step(past=>{
    time+=past;charge+=past*.42
    if(bolt)bolt.age+=past
    fire=Math.max(0,fire-past)
    if(charge>=1){charge=0;strike()}
    return true
  })
  s.handle({name:say('Storm cloud','Gewitterwolke'),at:()=>[x,54],r:46,stride:24,move:nx=>{x=held(nx,60,420)},demo:t=>[235+150*Math.sin(t*.45-1),0]})
  s.handle({name:say('Take the lightning rod off or put it up','Blitzableiter abnehmen oder aufsetzen'),at:()=>[132,rod?122:146],r:20,press(){rod=!rod;s.tell(rod?say('The rod is up again.','Die Stange steht wieder.'):say('The rod is gone. Now wait for the cloud.','Die Stange ist weg. Jetzt warte auf die Wolke.'))}})
}

/** Galileo: wide or narrow, a swing takes almost the same time. Only the length counts. */
export function swing(s){
  const pivot=[240,34],metre=230
  let length=.86,angle=.75,rate=0,other=.18,otherRate=0,taken=false,time=0,said=0
  const spot=(a,l=length)=>[pivot[0]+Math.sin(a)*l*metre,pivot[1]+Math.cos(a)*l*metre]
  s.paint(c=>{
    top(c,284);bar(c,'wood',150,18,180,14);bar(c,'brass',232,26,16,12)
    c.strokeStyle='#ffffff1c';c.lineWidth=1;c.beginPath();c.arc(...pivot,length*metre,Math.PI/2-1.2,Math.PI/2+1.2);c.stroke()
    for(const [a,kind,r] of [[other,'iron',13],[angle,'brass',19]]){
      const [x,y]=spot(a);shadow(c,x,296,r,3)
      c.strokeStyle='#d9cdb4';c.lineWidth=1.6;line(c,pivot,[x,y])
      const g=c.createRadialGradient(x-r*.35,y-r*.4,1,x,y,r);g.addColorStop(0,'#fffbe8');g.addColorStop(.35,kind==='brass'?'#e9c46a':'#a9b4b8');g.addColorStop(1,kind==='brass'?'#6b4a16':'#2d3639');c.fillStyle=g;disc(c,x,y,r)
    }
    words(c,num(length,2)+' m',16,40,{align:'left',size:16,bold:true})
    words(c,num(2*Math.PI*Math.sqrt(length/9.81),2)+' s',16,62,{align:'left',size:16,bold:true,colour:'#ffd166'})
    words(c,say('there and back','hin und zurück'),16,80,{align:'left',size:12,colour:'#a9bbbb'})
  })
  s.step(past=>{
    for(let i=0;i<8;i++){
      const dt=past/8
      if(!taken){rate-=(9.81/length*Math.sin(angle)+.03*rate)*dt;angle+=rate*dt}
      otherRate-=(9.81/length*Math.sin(other)+.03*otherRate)*dt;other+=otherRate*dt
    }
    time+=past
    if(s.touched&&!taken&&time-said>5){said=time;s.tell(say('Both bobs hang on strings of equal length. The wide swing and the narrow one stay almost in step, whatever the weight.','Beide Kugeln hängen gleich lang. Weiter und enger Schwung bleiben fast im Takt, egal wie schwer die Kugel ist.'))}
    return taken||Math.abs(rate)+Math.abs(angle)+Math.abs(otherRate)+Math.abs(other)>.02
  })
  s.handle({name:say('Brass bob','Messingkugel'),at:()=>spot(angle),r:24,
    move(x,y){taken=true;rate=0;const dx=x-pivot[0],dy=Math.max(20,y-pivot[1]);length=held(Math.hypot(dx,dy)/metre,.25,1);angle=held(Math.atan2(dx,dy),-1.25,1.25)},
    drop(){taken=false;other=Math.sign(angle||1)*Math.min(.18,Math.abs(angle));otherRate=0;said=time;s.tell(say(`Let go. A string of ${num(length,2)} m swings there and back in about ${num(2*Math.PI*Math.sqrt(length/9.81),2)} seconds.`,`Losgelassen. Ein Faden von ${num(length,2)} m schwingt in etwa ${num(2*Math.PI*Math.sqrt(length/9.81),2)} Sekunden hin und zurück.`))}})
}
