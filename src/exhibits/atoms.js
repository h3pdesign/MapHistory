import {say,num,disc,line,shine} from '../labs/bench.js'
import {bar,dice,held,matter,shape,top,words} from './matter.js'

/** Becquerel: uranium blackens a plate through black paper, without any Sun. */
export function becquerel(s){
  const W=216,H=168,ox=64,oy=70,grains=dice(3),film=Object.assign(document.createElement('canvas'),{width:W,height:H}),f=film.getContext('2d')
  let stone=[160,140],cross=[236,176],days=0,open=0,developed=false,time=0
  const crossAt=(c,x,y)=>{c.fillRect(x-5,y-24,10,48);c.fillRect(x-20,y-13,40,10)}
  s.paint(c=>{
    top(c,0);c.fillStyle='#0006';c.fillRect(ox-6,oy-2,W+20,H+18)
    c.fillStyle='#e8e2d2';c.fillRect(ox-8,oy-8,W+16,H+16);c.fillStyle='#cfc9b6';c.fillRect(ox,oy,W,H);c.drawImage(film,ox,oy)
    // Black paper covers the plate until it is developed.
    const lid=(1-open)*(W+16);if(lid>1){c.fillStyle='#16181b';c.fillRect(ox-8,oy-8,lid,H+16);c.strokeStyle='#ffffff14';c.lineWidth=1;line(c,[ox-8,oy+30],[ox-8+lid,oy+26]);line(c,[ox-8,oy+118],[ox-8+lid,oy+122])}
    if(!developed){
      c.fillStyle='#0008';crossAt(c,cross[0]+2,cross[1]+3);c.fillStyle=matter(c,'bronze',cross[0]-20,cross[1]-24,cross[0]+20,cross[1]+24);crossAt(c,...cross)
      const [x,y]=stone;c.fillStyle='#0007';c.beginPath();c.ellipse(x+3,y+10,35,20,0,0,7);c.fill();const g=c.createLinearGradient(x-30,y-22,x+30,y+20);g.addColorStop(0,'#f3f58a');g.addColorStop(.5,'#b3b52c');g.addColorStop(1,'#5d6016');c.fillStyle=g;shape(c,[[x-34,y+4],[x-20,y-17],[x+4,y-24],[x+28,y-13],[x+34,y+7],[x+14,y+19],[x-18,y+18]]);c.fill();c.strokeStyle='#fdffc470';c.lineWidth=1.2;line(c,[x-20,y-17],[x-4,y+2],[x+14,y+19]);line(c,[x-4,y+2],[x+28,y-13])
      c.fillStyle='#eaf07a70';for(let i=0;i<8;i++){const k=(time*.7+i/8)%1,a=i*2.4;disc(c,x+Math.cos(a)*(26+k*26),y+Math.sin(a)*(18+k*24),1.6*(1-k))}
    }
    c.fillStyle='#ece7da';c.beginPath();c.roundRect(338,176,106,74,8);c.fill();c.fillStyle=developed?'#8d4b33':'#a85a3c';c.beginPath();c.roundRect(346,184,90,58,5);c.fill();c.strokeStyle='#e9b59b80';line(c,[356,200],[386,198]);line(c,[384,220],[420,218])
    words(c,developed?say('new plate','neue Platte'):say('develop','entwickeln'),391,270,{size:12.5,colour:'#f0e4cc'})
    words(c,num(days,1),391,104,{size:28,bold:true});words(c,say('days in the drawer','Tage in der Schublade'),391,126,{size:12,colour:'#e0d3bc'})
  })
  s.step(past=>{
    time+=past
    if(!developed&&days<4){
      days=Math.min(4,days+past*.6)
      // Each picture adds the grains that the rays of this moment blacken. Metal stops most of them.
      for(let i=0;i<34;i++){
        const a=grains()*7,r=Math.sqrt(-Math.log(1-grains()*.999))*21,x=stone[0]-ox+Math.cos(a)*r*1.25,y=stone[1]-oy+Math.sin(a)*r*.85,u=x+ox-cross[0],v=y+oy-cross[1],shielded=Math.abs(u)<5&&Math.abs(v)<24||Math.abs(u)<20&&v>-13&&v<-3
        if(!shielded||grains()<.08){f.fillStyle='#1a1512b0';f.fillRect(x,y,1.8,1.8)}
      }
    }
    if(developed)open=Math.min(1,open+past*1.3);else open=Math.max(0,open-past*4)
    return !developed||open<1
  })
  s.handle({name:say('Uranium salt','Uransalz'),at:()=>developed?[-90,-90]:stone,r:30,stride:14,move(x,y){stone=[held(x,ox+10,ox+W-10),held(y,oy+10,oy+H-10)]},demo:t=>{const k=held((t-1)/3,0,1);return t<6?[150+76*k,132+36*k]:undefined}})
  s.handle({name:say('Metal cross','Metallkreuz'),at:()=>developed?[-90,-90]:cross,r:24,stride:14,move(x,y){cross=[held(x,ox+20,ox+W-20),held(y,oy+24,oy+H-24)]}})
  s.handle({name:say('Develop the plate, or take a new one','Platte entwickeln oder neue nehmen'),at:()=>[391,213],r:38,every:5.5,first:7,press(){
    if(developed){developed=false;days=0;f.clearRect(0,0,W,H)}
    else{developed=true;s.tell(days<.8?say('Hardly a trace. Give it more days.','Kaum eine Spur. Gib ihm mehr Tage.'):say('The dark patch shows where the salt lay, and the cross left its shadow. No sunlight was needed: the rays come out of the uranium itself.','Der dunkle Fleck zeigt, wo das Salz lag, und das Kreuz hinterließ seinen Schatten. Sonne war nicht nötig: Die Strahlen kommen aus dem Uran selbst.'))}
  }})
}

/** Röntgen: flesh and wood let the rays through, bone and metal stop them. */
export function xray(s){
  let at=[96,120],time=0,told=''
  const joints=[[[148,206],[128,166],[114,140],[104,120]],[[176,168],[166,118],[161,88],[157,64]],[[196,164],[195,108],[195,74],[195,48]],[[216,168],[224,114],[229,84],[233,60]],[[232,180],[250,138],[260,114],[268,96]]]
  const hand=(c,colour)=>{c.fillStyle=c.strokeStyle=colour;c.lineJoin='round';shape(c,[[150,206],[160,166],[196,156],[232,166],[240,190],[228,236],[222,322],[166,322],[164,246]],true);c.fill();joints.forEach((finger,i)=>{c.lineWidth=i?23:27;line(c,...finger)})}
  const boxAt=(c,colour,edge)=>{c.fillStyle=colour;c.beginPath();c.roundRect(316,150,120,92,6);c.fill();if(edge){c.strokeStyle='#2d1c10';c.lineWidth=2;line(c,[316,176],[436,176]);bar(c,'brass',368,168,16,18,3)}}
  s.paint(c=>{
    top(c,0);shine(c,330,10,220,'#ffe2a0')
    c.save();c.translate(5,8);hand(c,'#0005');c.restore();hand(c,'#d9a07a');c.strokeStyle='#a56c4a';c.lineWidth=1.3;for(const [,a,b] of joints)for(const [x,y] of [a,b])line(c,[x-7,y],[x+7,y+1]);c.fillStyle='#f6d6bf';for(const f of joints){const [x,y]=f[3];c.beginPath();c.ellipse(x,y-3,5,7,0,0,7);c.fill()}
    bar(c,'brass',215,126,23,8,3)
    c.fillStyle='#0005';c.fillRect(322,158,120,92);boxAt(c,matter(c,'wood',316,150,316,242),true)
    // The screen of Röntgen glows green where rays arrive.
    const [x,y]=at,w=74,h=58;c.fillStyle='#0007';c.fillRect(x-w-2,y-h+4,2*w+14,2*h+12);bar(c,'wood',x-w-8,y-h-8,2*w+16,2*h+16,4)
    c.save();c.beginPath();c.rect(x-w,y-h,2*w,2*h);c.clip();const glow=.94+.06*Math.sin(time*23);c.fillStyle=`rgb(${120*glow},${214*glow},${142*glow})`;c.fillRect(0,0,480,320)
    hand(c,'#4f9a68');c.lineCap='round'
    joints.forEach((f,i)=>{const start=[186+(f[0][0]-190)*.5,214];c.strokeStyle='#173a28';for(const [a,b,wide] of [[start,f[0],0],[f[0],f[1],8.5],[f[1],f[2],7.5],[f[2],f[3],6.5]]){if(!wide)continue;const dx=b[0]-a[0],dy=b[1]-a[1],p=[a[0]+dx*.1,a[1]+dy*.1],q=[a[0]+dx*.9,a[1]+dy*.9];c.lineWidth=wide*.72;line(c,p,q);c.fillStyle='#173a28';disc(c,...p,wide*.56);disc(c,...q,wide*.5)}if(i){c.lineWidth=6.4;line(c,[178+i*8,212],[f[0][0],f[0][1]+4])}else{c.lineWidth=7;line(c,[172,218],[150,208])}})
    c.fillStyle='#173a28';for(const [a,b] of [[174,226],[188,222],[201,222],[213,226],[180,238],[194,236],[207,238]]){c.beginPath();c.ellipse(a,b,6.6,5.6,0,0,7);c.fill()}c.strokeStyle='#173a28';c.lineWidth=13;line(c,[180,256],[178,322]);c.lineWidth=10;line(c,[206,256],[208,322])
    c.fillStyle='#07130d';c.beginPath();c.roundRect(215,126,23,8,3);c.fill()
    boxAt(c,'#6fb886');c.fillStyle='#07130d';disc(c,346,196,11);c.fillStyle='#6fb886';disc(c,346,196,5.5);c.fillStyle='#07130d';c.fillRect(354,193,52,6);c.fillRect(392,199,5,9);c.fillRect(400,199,5,12);c.fillRect(368,168,16,18);for(const [a,b] of [[320,154],[432,154],[320,238],[432,238]])disc(c,a,b,2);c.fillStyle='#07130d';c.beginPath();c.ellipse(384,222,16,8,0,0,7);c.fill()
    c.restore();c.strokeStyle='#fff3';c.lineWidth=1;c.strokeRect(x-w,y-h,2*w,2*h)
  })
  s.step(past=>{time+=past;return true})
  s.handle({name:say('Glowing screen','Leuchtschirm'),at:()=>at,r:52,stride:20,move(x,y){at=[held(x,70,410),held(y,54,266)];const z=x<270?'hand':'box';if(s.touched&&z!==told){told=z;s.tell(z==='hand'?say('Bones stop the rays, flesh hardly does, and the ring stops them all. The first picture showed the hand of Anna Bertha Röntgen.','Knochen halten die Strahlen auf, Fleisch kaum, der Ring ganz. Das erste Bild zeigte die Hand von Anna Bertha Röntgen.'):say('Closed, and yet the key and the coin inside can be seen.','Geschlossen, und doch sieht man Schlüssel und Münze darin.'))}},demo:t=>[240+150*Math.sin(t*.45-1),150+46*Math.sin(t*.7)]})
}

/** Binnig and Rohrer: a tip feels single atoms. */
export function tunnel(s){
  const gap=30,count=16,cols=28,rows=9,image=Array.from({length:rows},()=>Array(cols*4).fill(null)),missing=new Set([9])
  let x=60,row=0,trail=[]
  const ground=(at,r=0)=>{let h=0;for(let i=0;i<count;i++)if(!(missing.has(i)&&r>=3&&r<6)){const d=(at-(15+i*gap+Math.floor(r/3)%2*15))/11;h=Math.max(h,Math.exp(-d*d))}return h*(r%3===1?1:.55)}
  const base=258
  s.paint(c=>{
    c.fillStyle='#0a1118';c.fillRect(0,0,480,320)
    // The picture that grows line by line.
    const w=356/(cols*4),h=88/rows;c.fillStyle='#ffffff0d';c.fillRect(62,14,356,88)
    image.forEach((line,j)=>line.forEach((v,i)=>{if(v!==null){c.fillStyle=`hsl(${28+v*18} ${70-v*10}% ${10+v*56}%)`;c.fillRect(62+i*w,14+j*h,w+.6,h+.6)}}))
    c.strokeStyle='#ffd16690';c.lineWidth=1;c.strokeRect(62,14+row*h,356,h)
    for(let i=0;i<count;i++){
      const ax=15+i*gap+Math.floor(row/3)%2*15
      for(const [bx,by] of [[ax-15,base+27],[ax,base+54]]){const g=c.createRadialGradient(bx-5,by-6,1,bx,by,17);g.addColorStop(0,'#8fa3b3');g.addColorStop(1,'#1c2a36');c.fillStyle=g;disc(c,bx,by,16)}
      if(missing.has(i)&&row>=3&&row<6)continue
      const g=c.createRadialGradient(ax-5,base-7,1,ax,base,17);g.addColorStop(0,'#ffe9c0');g.addColorStop(.5,'#d99a4a');g.addColorStop(1,'#6b3d14');c.fillStyle=g;disc(c,ax,base,16)
    }
    c.strokeStyle='#ffd166';c.lineWidth=1.8;c.beginPath();trail.forEach(([a,b])=>c.lineTo(a,b));c.stroke()
    const y=228-ground(x,row)*13;c.globalAlpha=.5+.3*Math.random();shine(c,x,y+6,19,'#7ad0ff');c.globalAlpha=1
    // The tip ends in a single atom.
    c.fillStyle=matter(c,'silver',x-30,0,x+30,0);shape(c,[[x-30,112],[x+30,112],[x+24,150],[x+5,y-14],[x-5,y-14],[x-24,150]]);c.fill();const g=c.createRadialGradient(x-3,y-9,1,x,y-6,8);g.addColorStop(0,'#fff');g.addColorStop(1,'#5f7480');c.fillStyle=g;disc(c,x,y-6,7.5)
    c.strokeStyle='#7ad0ff';c.lineWidth=1.3;c.setLineDash([2,3]);line(c,[x,y+2],[x,y+9]);c.setLineDash([])
  })
  const see=()=>{const i=Math.round((x-6)/(468)*(cols*4-1));for(let k=-2;k<=2;k++)if(image[row][i+k]!==undefined)image[row][i+k]=ground(6+(i+k)/(cols*4-1)*468,row)}
  s.step(()=>true)
  let way=1
  s.handle({name:say('Tip of the microscope','Spitze des Mikroskops'),at:()=>[x,140],r:34,stride:7,move(to){
    const next=held(to,6,474),steps=Math.max(1,Math.ceil(Math.abs(next-x)/4)),from=x
    for(let i=1;i<=steps;i++){x=from+(next-from)*i/steps;see();trail.push([x,228-ground(x,row)*13])}
    trail=trail.slice(-120)
    if(x>=474&&way>0||x<=6&&way<0){way*=-1;const full=image[row].filter(v=>v!==null).length>cols*3.4;if(full){row=(row+1)%rows;trail=[];if(!row)image.forEach(line=>line.fill(null))}}
    if(s.touched)s.tell(row>=3&&row<6?say('Here one atom is missing, and the picture shows the gap.','Hier fehlt ein Atom, und das Bild zeigt die Lücke.'):say('Electrons jump across the gap. The tip rises and sinks so that their number stays the same, and draws each atom. Sweep from edge to edge.','Elektronen springen über den Spalt. Die Spitze hebt und senkt sich, damit ihre Zahl gleich bleibt, und zeichnet jedes Atom. Fahr von Rand zu Rand.'))
  },demo:t=>[240+240*Math.asin(Math.sin(t*1.7-1.2))/(Math.PI/2),0]})
}
