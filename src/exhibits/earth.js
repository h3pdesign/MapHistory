import {say,disc,line,shine} from '../labs/bench.js'
import {bar,dice,held,matter,shadow,shape,top,words} from './matter.js'

/** Zhang Heng: a tremor from one side opens the dragon on that side. */
export function dragons(s){
  const mid=[240,238],ports=Array.from({length:8},(_,i)=>i*Math.PI/4+Math.PI/8),names=[say('east','Osten'),say('south-east','Südosten'),say('south-west','Südwesten'),say('west','Westen')]
  let quake=[92,268],waves=-1,balls=ports.map(()=>0),chosen=-1,shake=0,time=0
  const place=(a,r)=>[mid[0]+Math.cos(a)*r,mid[1]+Math.sin(a)*r*.36]
  s.paint(c=>{
    const wall=c.createLinearGradient(0,0,0,190);wall.addColorStop(0,'#39423a');wall.addColorStop(1,'#59614f');c.fillStyle=wall;c.fillRect(0,0,480,190);const floor=c.createLinearGradient(0,180,0,320);floor.addColorStop(0,'#7d6a4e');floor.addColorStop(1,'#4b3c2a');c.fillStyle=floor;c.fillRect(0,180,480,140)
    c.strokeStyle='#ffffff14';c.lineWidth=1.4;for(const r of [170,215])  {c.beginPath();c.ellipse(...mid,r,r*.36,0,0,7);c.stroke()}
    if(waves>=0)for(let i=0;i<4;i++){const r=waves-i*20;if(r>0){c.strokeStyle=`rgba(255,143,92,${held(.8-r/330,0,1)})`;c.lineWidth=3;c.beginPath();c.ellipse(...quake,r,r*.36,0,0,7);c.stroke()}}
    const jolt=Math.sin(time*60)*shake*3
    const dragon=(i)=>{
      const a=ports[i],[x,y]=place(a,104),front=Math.sin(a),out=Math.cos(a),hx=mid[0]+out*78+jolt,hy=116+front*15
      // Toad on the floor, head up.
      const toad=()=>{shadow(c,x,y+16,17,5);c.fillStyle=matter(c,'bronze',x,y-10,x,y+16);c.beginPath();c.ellipse(x,y+8,16,9,0,0,7);c.fill();for(const k of [-1,1]){c.beginPath();c.ellipse(x+k*15,y+11,7,5,k*.7,0,7);c.fill();c.beginPath();c.ellipse(x+k*11,y+17,7,2.4,0,0,7);c.fill()}c.beginPath();c.moveTo(x-10,y+4);c.quadraticCurveTo(x-11,y-9,x,y-9);c.quadraticCurveTo(x+11,y-9,x+10,y+4);c.fill();c.fillStyle='#24160c';c.beginPath();c.ellipse(x,y-6,7,3,0,0,7);c.fill();c.fillStyle='#e9c46a';disc(c,x-9,y-6,3.2);disc(c,x+9,y-6,3.2);c.fillStyle='#24160c';disc(c,x-9,y-6,1.3);disc(c,x+9,y-6,1.3);if(balls[i]>=1){c.fillStyle=matter(c,'brass',x-5,y-12,x+5,y-2);disc(c,x,y-8,4.6)}}
      const head=()=>{c.save();c.translate(hx,hy);const m=Math.abs(out)<.5?.62:1;c.scale(Math.sign(out)*m,1);c.lineCap='round';c.strokeStyle='#7b4d28';c.lineWidth=13;c.beginPath();c.moveTo(-24,2);c.quadraticCurveTo(-6,-26,12,-8);c.stroke();c.strokeStyle='#c98c55';c.lineWidth=5;c.beginPath();c.moveTo(-24,-1);c.quadraticCurveTo(-6,-29,12,-11);c.stroke()
        c.fillStyle='#d99a62';for(const k of [0,1,2,3])shape(c,[[-14+k*7,-19+k%3],[-15+k*7,-29],[-8+k*7,-18]]),c.fill()
        c.fillStyle=matter(c,'bronze',0,-20,0,16);shape(c,[[4,-16],[18,-17],[34,-7],[38,0],[24,0],[14,2],[4,0]],true);c.fill();shape(c,[[6,0],[16,4],[30,14],[27,18],[12,12],[2,4]],true);c.fill();c.strokeStyle='#e0ab74';c.lineWidth=2.6;line(c,[10,-16],[-2,-32]);line(c,[15,-17],[7,-34]);c.fillStyle='#ffe9a8';disc(c,18,-11,2.4);if(balls[i]===0){c.fillStyle='#ffd86b';disc(c,29,6,5)}c.restore()
        if(balls[i]>0&&balls[i]<1){const k=balls[i];c.fillStyle='#ffe08a';const from=hx+Math.sign(out)*(Math.abs(out)<.5?18:29);disc(c,from+(x-from)*k,hy+6+(y-hy-14)*k*k,5)}}
      return {toad,head}
    }
    const parts=ports.map((_,i)=>dragon(i)),back=ports.map((a,i)=>i).filter(i=>Math.sin(ports[i])<0),front=ports.map((a,i)=>i).filter(i=>Math.sin(ports[i])>=0)
    for(const i of back)parts[i].toad();for(const i of back)parts[i].head()
    shadow(c,mid[0],250,74,16)
    c.save();c.translate(mid[0]+jolt,0);c.fillStyle=matter(c,'bronze',-84,0,84,0);c.beginPath();c.moveTo(-28,26);c.bezierCurveTo(-34,60,-84,70,-82,130);c.bezierCurveTo(-80,186,-44,206,-46,246);c.lineTo(46,246);c.bezierCurveTo(44,206,80,186,82,130);c.bezierCurveTo(84,70,34,60,28,26);c.closePath();c.fill()
    c.strokeStyle='#2d1d1390';c.lineWidth=2;for(const [y,r] of [[88,71],[164,73],[226,46]]){c.beginPath();c.ellipse(0,y,r,r*.16,0,0,Math.PI);c.stroke()}
    c.strokeStyle='#f0c78a66';c.lineWidth=1.8;for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(i*24-10,204);c.quadraticCurveTo(i*22,184,i*24+10,206);c.stroke()}
    c.fillStyle=matter(c,'bronze',-34,0,34,0);c.beginPath();c.moveTo(-35,30);c.bezierCurveTo(-26,8,26,8,35,30);c.closePath();c.fill();c.fillStyle='#e0ab74';disc(c,0,11,5);c.restore()
    for(const i of front)parts[i].head();for(const i of front)parts[i].toad()
    const [x,y]=quake;c.fillStyle='#ff8f5c';shape(c,[[x-13,y+2],[x-4,y-5],[x-6,y-14],[x+3,y-5],[x+14,y-9],[x+6,y+1],[x+12,y+8],[x,y+5],[x-9,y+9]]);c.fill()
  })
  s.step(past=>{
    time+=past
    if(waves>=0){waves+=past*230;const far=Math.hypot(quake[0]-mid[0],(quake[1]-mid[1])/.36);if(chosen<0&&waves>far-60){const a=Math.atan2((quake[1]-mid[1])/.36,quake[0]-mid[0]);chosen=ports.map((p,i)=>[Math.cos(p-a),i]).toSorted((a,b)=>b[0]-a[0])[0][1];shake=1;balls[chosen]=.001}if(waves>420)waves=-1}
    shake=Math.max(0,shake-past*1.2)
    if(chosen>=0&&balls[chosen]>0&&balls[chosen]<1){balls[chosen]=Math.min(1,balls[chosen]+past*1.7);if(balls[chosen]===1){s.tone(1250,{length:.9,loud:.09});const at=ports[chosen]*180/Math.PI,name=at<45||at>315?names[0]:at<90?names[1]:at<135?names[2]:at<225?names[3]:at<270?say('north-west','Nordwesten'):say('north-east','Nordosten');s.tell(say(`The ball falls into the toad’s mouth: something shook in the ${name}. In 138 it is said to have told of an earthquake that nobody at court had felt.`,`Die Kugel fällt der Kröte ins Maul: Im ${name} hat etwas gebebt. 138 soll das Gerät ein Beben gemeldet haben, das am Hof niemand spürte.`))}}
    return waves>=0||shake>0||chosen>=0&&balls[chosen]<1
  })
  const strike=()=>{if(waves>=0&&waves<200)return;balls=ports.map(()=>0);chosen=-1;waves=0;s.tone(46,{length:1.3,type:'triangle',loud:.3,to:30})}
  let turn=0
  s.handle({name:say('Place of the earthquake','Ort des Erdbebens'),at:()=>quake,r:24,stride:26,every:4.6,first:.8,press(hand){if(!hand){const a=[2.7,.35,3.6,1.2,5.9][turn++%5];quake=place(a,198).map((v,i)=>held(v,20,i?300:460))}strike()},
    move(x,y){const a=Math.atan2((held(y,186,304)-mid[1])/.36,x-mid[0]),r=held(Math.hypot(x-mid[0],(held(y,186,304)-mid[1])/.36),150,226);quake=place(a,r).map((v,i)=>held(v,16,i?306:464))},drop:strike})
}

/** Pytheas: the sea rises where the Moon stands, and on the far side too. */
export function tides(s){
  const chance=dice(8),sky=Array.from({length:60},()=>[chance()*288,chance()*320,.4+chance()*.8])
  let angle=-.6,time=0,told=''
  const mid=[150,160],far=112,level=()=>.68*Math.cos(2*(angle+Math.PI/2))+.32
  s.paint(c=>{
    c.fillStyle='#070c18';c.fillRect(0,0,290,320);c.fillStyle='#cfdcf0';for(const [x,y,r] of sky)disc(c,x,y,r)
    c.strokeStyle='#ffffff20';c.setLineDash([3,5]);c.lineWidth=1;c.beginPath();c.arc(...mid,far,0,7);c.stroke();c.setLineDash([])
    shine(c,...mid,74,'#5cc8ff');c.save();c.translate(...mid);c.save();c.rotate(angle);c.fillStyle='#3f93cc';c.beginPath();c.ellipse(0,0,61,45,0,0,7);c.fill();c.restore()
    const g=c.createRadialGradient(-12,-14,4,0,0,42);g.addColorStop(0,'#9cc77a');g.addColorStop(1,'#3d6a3a');c.fillStyle=g;disc(c,0,0,40);c.strokeStyle='#ff8f5c';c.lineWidth=2.5;line(c,[0,-40],[0,-56]);c.fillStyle='#ff8f5c';shape(c,[[0,-56],[12,-52],[0,-47]]);c.fill();c.restore()
    const x=mid[0]+Math.cos(angle)*far,y=mid[1]+Math.sin(angle)*far,m=c.createRadialGradient(x-5,y-5,1,x,y,16);m.addColorStop(0,'#fff');m.addColorStop(1,'#8f8d85');c.fillStyle=m;disc(c,x,y,15);c.fillStyle='#77756c70';disc(c,x-4,y+2,3.6);disc(c,x+5,y-4,2.6)
    // The harbour under the little flag.
    c.save();c.beginPath();c.rect(292,0,188,320);c.clip();const air=c.createLinearGradient(0,0,0,220);air.addColorStop(0,'#5f93b6');air.addColorStop(1,'#d6e4e2');c.fillStyle=air;c.fillRect(292,0,188,320)
    const sea=206-level()*58;c.fillStyle='#7d8f7a';c.beginPath();c.moveTo(280,140);c.bezierCurveTo(320,96,360,132,400,116);c.lineTo(480,104);c.lineTo(480,150);c.lineTo(280,150);c.fill();c.fillStyle='#2d7299';c.fillRect(292,sea-Math.max(0,sea-146),188,180)
    c.fillStyle='#b9a071';shape(c,[[292,Math.max(sea,238)],[330,Math.max(sea,236)],[420,Math.max(sea-6,226)],[420,320],[292,320]]);c.fill()
    // The ship lies on the sand at low water.
    const float=Math.min(sea+4,222),lean=sea>222?.16:Math.sin(time*1.4)*.025;c.save();c.translate(352,float);c.rotate(lean);bar(c,'wood',-2,-92,5,88);c.fillStyle='#e9dcc0';c.beginPath();c.moveTo(4,-88);c.quadraticCurveTo(38,-58,5,-22);c.fill();c.fillStyle=matter(c,'wood',0,-16,0,18);c.beginPath();c.moveTo(-42,-16);c.quadraticCurveTo(-32,16,-8,16);c.lineTo(16,16);c.quadraticCurveTo(36,12,44,-20);c.quadraticCurveTo(0,-8,-42,-16);c.fill();c.restore()
    c.fillStyle='#2f86b8d0';c.beginPath();c.moveTo(292,320);for(let k=292;k<=424;k+=6)c.lineTo(k,sea+Math.sin(k*.09+time*1.6)*1.7);c.lineTo(424,320);c.fill()
    bar(c,'stone',420,132,60,190,2);c.strokeStyle='#4b463b70';c.lineWidth=1.2;for(let i=0;i<9;i++)line(c,[421,150+i*20],[480,150+i*20]);c.fillStyle='#f3ead2';c.fillRect(424,136,11,150);c.fillStyle='#22201c';for(let i=0;i<15;i++)c.fillRect(424,136+i*10,i%5?5:11,1.6);c.fillStyle='#a8432a';shape(c,[[418,sea],[408,sea-5],[408,sea+5]]);c.fill();c.restore()
    c.strokeStyle='#ffffff30';c.lineWidth=2;line(c,[291,0],[291,320])
  })
  s.step(past=>{time+=past;return true})
  s.handle({name:say('Moon','Mond'),at:()=>[mid[0]+Math.cos(angle)*far,mid[1]+Math.sin(angle)*far],r:25,stride:16,move(x,y){angle=Math.atan2(y-mid[1],x-mid[0]);const v=level(),id=v>.75?'high':v<-.05?'low':'';if(s.touched&&id&&id!==told){told=id;s.tell(id==='high'?angle<0?say('High water: the Moon stands above the harbour.','Hochwasser: Der Mond steht über dem Hafen.'):say('High water again, though the Moon is on the far side. The Earth is pulled a little away from the water there.','Wieder Hochwasser, obwohl der Mond auf der anderen Seite steht. Dort wird die Erde ein wenig vom Wasser weggezogen.'):say('Low water: the ship lies on the sand. The Moon stands at the side.','Niedrigwasser: Das Schiff liegt auf dem Sand. Der Mond steht seitlich.'))}},demo:t=>[mid[0]+Math.cos(-.6-t*.5)*far,mid[1]+Math.sin(-.6-t*.5)*far]})
}

// Coasts of today, simplified from the land of our own maps. Longitude and latitude.
const america=[[-82,8.9],[-79.1,9.5],[-76.8,7.9],[-75.2,10.8],[-71.6,12.4],[-71.6,9],[-70,12.2],[-68.1,10.5],[-61.9,10.7],[-58.8,7.7],[-58.7,6.4],[-53.8,5.8],[-51.2,4.1],[-49.9,1.2],[-52.7,-1.6],[-49.3,-1.7],[-47.3,-.6],[-44.7,-1.7],[-44.7,-3.2],[-40,-2.9],[-35.2,-5.6],[-35,-8.4],[-38.9,-12.8],[-39.2,-17.7],[-41,-22],[-48.7,-25.4],[-48.8,-28.6],[-52,-32.1],[-54.2,-34.7],[-57.8,-34.5],[-58.5,-34.3],[-56.7,-37],[-58.2,-38.4],[-62.3,-38.8],[-62.4,-40.9],[-65.1,-40.9],[-65,-42.1],[-63.9,-42.1],[-67.6,-46.1],[-65.8,-47.9],[-69,-50],[-69.5,-51.6],[-68.4,-52.4],[-71.7,-53.8],[-73.3,-53.1],[-75.1,-50.7],[-74.6,-48],[-75.7,-46.7],[-72.7,-44.6],[-72.3,-41.5],[-74,-41.1],[-73.7,-37.3],[-71.5,-32.7],[-70.2,-19.7],[-71.4,-17.4],[-75.9,-14.6],[-81.1,-6.1],[-81.3,-4.3],[-79.7,-2.6],[-80.9,-1.1],[-77.1,3.9],[-78.1,8.5],[-79.4,9],[-80.8,7.2]]
const africa=[[32.5,29.9],[39.5,15.5],[43.4,12.4],[42.5,11.5],[44.9,10.4],[50.8,12],[51.4,10.4],[48,4.5],[39.2,-4.7],[40.6,-15.5],[34.6,-19.7],[35.4,-24.2],[32.8,-25.6],[32.5,-28.2],[30,-31.3],[25.6,-34],[18.5,-34.3],[18.2,-31.7],[15.3,-27.3],[14.5,-22.4],[11.7,-17.8],[13.8,-11.8],[12.3,-6.1],[13.1,-5.9],[8.7,-.6],[10,.2],[9.9,3.1],[8.5,4.8],[6.1,4.3],[3.7,6.6],[-7.7,4.4],[-12.5,7.4],[-15.1,12],[-16.7,12.4],[-17.5,14.8],[-16,17.9],[-16.9,21.9],[-12.9,27.9],[-9.7,30],[-9.2,32.6],[-5.4,35.9],[-1.9,35.1],[1.3,36.5],[9.7,37.3],[11.1,36.9],[10.3,33.7],[18.9,30.3],[21.7,32.9],[29.1,30.8],[32.7,31.1]]
/** Wegener: the coasts fit, and so do the fossils and rocks on both sides. */
export function drift(s){
  const k=3.25,home=[118,186],fit=[296,203],land=(p,x,y)=>p.map(([a,b])=>[(a-x)*k,(y-b)*k])
  const south=land(america,-56,-16),east=land(africa,16,2)
  let at=[...home],joined=0,time=0
  const near=()=>held(1-Math.hypot(at[0]-fit[0],at[1]-fit[1])/120,0,1)
  const bands=(c,which)=>{
    const spots=which?[[[17,-27],[24,-31],5,'#ffd166'],[[1,9],[-6,8],7,'#c96f8b'],[[13,-3],[17,-10],5,'#c96f8b']]:[[[-51,-25],[-55,-31],5,'#ffd166'],[[-41,-5],[-46,-6],6,'#c96f8b'],[[-41,-12],[-45,-18],6,'#c96f8b']]
    for(const [[a,b],[d,e],w,colour] of spots){const [p,q]=land([[a,b],[d,e]],which?16:-56,which?2:-16);c.strokeStyle=colour;c.lineCap='round';c.lineWidth=w*k;c.globalAlpha=.85;line(c,p,q)}c.globalAlpha=1
  }
  const plate=(c,points,which)=>{
    c.fillStyle='#0006';c.save();c.translate(3,5);shape(c,points);c.fill();c.restore();const g=c.createLinearGradient(-60,-130,80,130);g.addColorStop(0,'#c9b27a');g.addColorStop(.45,'#7fa05c');g.addColorStop(1,'#a98d58');c.fillStyle=g;shape(c,points);c.fill()
    c.save();c.clip();bands(c,which);c.restore();c.strokeStyle='#f3ead2a0';c.lineWidth=1.2;shape(c,points);c.stroke()
  }
  s.paint(c=>{
    const sea=c.createRadialGradient(240,140,30,240,160,320);sea.addColorStop(0,'#2f7196');sea.addColorStop(1,'#123247');c.fillStyle=sea;c.fillRect(0,0,480,320)
    c.strokeStyle='#ffffff10';c.lineWidth=1;for(let i=1;i<8;i++){line(c,[i*60,0],[i*60,320]);line(c,[0,i*45],[480,i*45])}
    c.save();c.translate(352,146);plate(c,east,1);c.restore()
    if(joined>0){c.globalAlpha=joined*(.35+.2*Math.sin(time*4));shine(c,340,205,80,'#ffd166');c.globalAlpha=1}
    c.save();c.translate(...at);c.rotate(-near()*.75);plate(c,south,0);c.restore()
    c.fillStyle='#0a1a24c0';c.beginPath();c.roundRect(10,10,say(232,254),40,8);c.fill()
    for(const [y,colour,name] of [[23,'#ffd166',say('Mesosaurus, a small reptile of lakes','Mesosaurus, ein kleines Reptil der Seen')],[40,'#c96f8b',say('very old rock, over 2 billion years','sehr altes Gestein, über 2 Mrd. Jahre')]]){c.fillStyle=colour;disc(c,22,y,5);words(c,name,34,y+4,{align:'left',size:11.5})}
  })
  s.step(past=>{time+=past;const there=near()>.93;joined=held(joined+(there?past*2:-past*3),0,1);return joined>0})
  s.handle({name:say('South America','Südamerika'),at:()=>at,r:46,stride:18,move(x,y){at=[held(x,70,320),held(y,90,230)];if(near()>.86)at=[...fit]},
    drop(){s.tell(near()>.93?say('It fits, and the bands run on from one side to the other. Mesosaurus could not cross an ocean. So, said Wegener, there was none.','Es passt, und die Bänder laufen von einer Seite zur anderen weiter. Mesosaurus konnte keinen Ozean überqueren. Also, sagte Wegener, gab es keinen.'):say('Not yet. Push the bulge of Brazil into the bend of Africa.','Noch nicht. Schieb den Bauch Brasiliens in die Bucht von Afrika.'))},
    demo:t=>{const e=(1-Math.cos(t*.55))/2,k=e*e*(3-2*e);return [home[0]+(fit[0]-home[0])*k,home[1]+(fit[1]-home[1])*k]}})
}
