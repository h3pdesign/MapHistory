import {num,say} from '../labs/bench.js'

// What is seen through the telescope and the microscope of the science museum (src/labs/instrumentModels.js), which stand in the museum of inventions too.
const disc=(c,x,y,r,colour)=>{c.fillStyle=colour;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
/** Four moons of Jupiter: distance in half widths of the planet and days of a round. Where each stood at the start is made up. */
const MOONS=[[5.9,1.769,.7],[9.4,3.551,2.6],[15,7.155,4.4],[26.4,16.689,1.2]]
/** Sixteen or twenty times larger, but only a small piece of the sky at once. */
export function buildTelescope(b,m){
  let what='moon',front=980,aim=0,night=0;const eye=48,power=()=>front/eye
  const times=b.reading(say('Enlarges','Vergrößert')),reach=b.reading(say('Field of view','Gesichtsfeld'))
  const craters=[[.3,-.3,.2],[-.2,-.4,.26],[-.35,.1,.3],[.15,.2,.1],[-.05,.55,.09],[.45,.15,.13],[-.55,-.2,.12],[.05,-.05,.08],[.3,.55,.07],[-.1,.28,.06],[.62,-.1,.08],[-.62,.42,.1]]
  const view=m.inset(say('Through the tube','Durch das Rohr'),(c,z)=>{
    // The hollow lens at the eye shows a quarter of a degree at twenty times.
    const k=z*power()/5.2;c.fillStyle='#04070a';c.fillRect(0,0,z,z);c.save();c.translate(z/2-aim*k,z/2)
    if(what==='moon'){const r=.26*k;disc(c,0,0,r,'#e9e5d6');for(const [x,y,s] of craters){disc(c,x*r,y*r,s*r,'#b5b1a3');disc(c,x*r+s*r*.12,y*r+s*r*.12,s*r*.82,'#cfcabb')}c.save();c.beginPath();c.arc(0,0,r*1.01,0,7);c.clip();disc(c,r*1.15,0,r*1.1,'#04070af2');for(let i=0;i<9;i++){const y=(i-4+Math.sin(i*5.1)*.4)*.19*r;disc(c,r*1.15-Math.sqrt(r*r*1.21-y*y)+(.025+.03*Math.abs(Math.sin(i*2.3)))*r,y,r*(.006+.007*Math.abs(Math.sin(i*3.7))),'#fff6da')}c.restore()}
    else if(what==='jupiter'){const r=.0061*k;disc(c,0,0,r*1.3,'#fff2d055');disc(c,0,0,r,'#ffe9c2');c.fillStyle='#d7b487';for(const y of [-.35,.3])c.fillRect(-r*.93,y*r-r*.09,r*1.86,r*.18);for(const [far,days,start] of MOONS){const a=start+night/days*2*Math.PI;if(Math.cos(a)>0||Math.abs(Math.sin(a)*far)>1)disc(c,Math.sin(a)*far*r,Math.sin(a)*far*r*.03,3,'#fff')}}
    else{const r=.0045*k*2;disc(c,0,0,r,'#fff8e2');c.save();c.beginPath();c.arc(0,0,r*1.05,0,7);c.clip();disc(c,r*.62,-r*.1,r*.98,'#04070a');c.restore()}
    c.restore();const g=c.createRadialGradient(z/2,z/2,z*.36,z/2,z/2,z*.5);g.addColorStop(0,'#0000');g.addColorStop(1,'#000c');c.fillStyle=g;c.fillRect(0,0,z,z)
  })
  const words={moon:()=>say('Mountains on the Moon: where light and shadow meet, single peaks already shine in the sun. The heavens were not as smooth as the scholars taught.','Berge auf dem Mond: Wo sich Licht und Schatten treffen, leuchten einzelne Gipfel schon in der Sonne. Der Himmel war nicht so glatt, wie die Gelehrten lehrten.'),
    jupiter:()=>say('Go through the nights: the small stars wander from side to side, because they circle Jupiter. In January 1610 Galileo saw that not everything turns around the Earth.','Geh durch die Nächte: Die kleinen Sterne wandern hin und her, denn sie umkreisen den Jupiter. Im Januar 1610 sah Galilei, dass sich nicht alles um die Erde dreht.'),
    venus:()=>say('Venus is a sickle like the Moon. She can only look so because she circles the Sun.','Die Venus ist eine Sichel wie der Mond. So kann sie nur aussehen, weil sie die Sonne umkreist.')}
  const show=()=>{times(num(power())+say(' times','-fach'));reach(num(5.2/power(),2)+'°');nights.input.parentElement.hidden=what!=='jupiter';b.tell(words[what]());view()}
  b.choice(say('Point it at','Richten auf'),[['moon',say('The Moon','Den Mond')],['jupiter','Jupiter'],['venus','Venus']],what,v=>{what=v;aim=0;turn.value=0;show()})
  const turn=b.slider(say('Turn the tube','Rohr schwenken'),{min:-.3,max:.3,step:.005,value:0,show:v=>num(v,2)+'°'},v=>{aim=v;m.group.rotation.y=-v*.35;view()})
  b.slider(say('Focal length of the front lens','Brennweite der vorderen Linse'),{min:400,max:1300,step:10,value:front,show:v=>num(v/10)+' cm'},v=>{front=v;show()})
  const nights=b.slider(say('Night in January 1610','Nacht im Januar 1610'),{min:0,max:6,step:.05,value:0,show:v=>num(7+Math.floor(v))+(say(' January',' . Januar').replace(' .','.'))},v=>{night=v;view()})
  show()
}
/** Hooke's things under the lens. The picture is only sharp in one place. */
export function buildMicroscope(b,m){
  let what='cork',zoom=50,focus=35,light=70
  const times=b.reading(say('Enlarges','Vergrößert')),wide=b.reading(say('Width of the picture','Breite des Bildes')),sharp=b.reading(say('Picture','Bild')),plate=document.createElement('canvas'),p=plate.getContext('2d');plate.width=plate.height=300
  // Everything is drawn in thousandths of a millimetre around the middle.
  const things={
    cork(c){c.fillStyle='#c79a62';c.fillRect(-3000,-3000,6000,6000);c.fillStyle='#4a2c14';for(let r=-40;r<40;r++)for(let q=-40;q<40;q++){const n=Math.abs(Math.sin(q*12.99+r*78.2)*43758)%1,x=q*36+(r%2)*17,y=r*27;c.beginPath();c.roundRect(x-15+n*3,y-11+n*2,29-n*5,21-n*4,7);c.fill()}},
    flea(c){
      c.fillStyle='#e7dcc0';c.fillRect(-9000,-9000,18000,18000);c.strokeStyle='#4a2010';c.fillStyle='#7a3b1c';c.lineCap='round';c.lineJoin='round'
      for(const [w,...way] of [[70,[-350,300],[-700,700],[-500,1150],[-800,1400]],[110,[250,300],[800,250],[560,1000],[1150,1420]],[80,[-100,350],[100,800],[-60,1250],[-250,1420]]]){c.lineWidth=w;c.beginPath();way.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()}
      c.beginPath();c.ellipse(150,0,900,540,.12,0,7);c.fill();c.lineWidth=26;for(let i=0;i<8;i++){c.beginPath();c.ellipse(-420+i*190,-20+i*16,140,500-Math.abs(i-3.5)*55,.12,-1.45,1.45);c.stroke()}c.beginPath();c.ellipse(-830,-20,270,300,.2,0,7);c.fill();c.stroke();disc(c,-900,-70,46,'#160a04')
      c.lineWidth=14;for(let i=0;i<26;i++){const a=i*.24;c.beginPath();c.moveTo(150+Math.cos(a)*880,Math.sin(a)*530);c.lineTo(150+Math.cos(a)*1010+60,Math.sin(a)*620+30);c.stroke()}
    },
    needle(c){c.fillStyle='#33465a';c.fillRect(-9000,-9000,18000,18000);const g=c.createLinearGradient(-350,0,350,0);g.addColorStop(0,'#5b6165');g.addColorStop(.35,'#eef1f2');g.addColorStop(1,'#555b60');c.fillStyle=g;c.beginPath();c.moveTo(-1500,5000);for(let i=0;i<=20;i++){const a=Math.PI+i/20*Math.PI;c.lineTo(Math.cos(a)*(62+(i%3)*7),Math.sin(a)*(40+(i%4)*7)-150)}c.lineTo(1500,5000);c.fill();c.fillStyle='#3d4448';for(let i=0;i<70;i++){const y=-150+i*28,x=Math.sin(i*4.7)*(50+i*7);c.fillRect(x,y,18+i%5*9,7)}}
  }
  const good={cork:35,flea:55,needle:62},words={cork:()=>say('A thin slice of cork. Hooke saw rows of small empty boxes, like a honeycomb, and called them cells. The word has stayed.','Eine dünne Scheibe Kork. Hooke sah Reihen kleiner leerer Kammern, wie eine Honigwabe, und nannte sie Zellen. Das Wort ist geblieben.'),
    flea:()=>say('The flea was the largest plate of his book, almost half a metre wide. Readers had never seen an animal that small as a creature in armour.','Der Floh war die größte Tafel seines Buchs, fast einen halben Meter breit. Nie zuvor hatten die Leser ein so kleines Tier als gepanzertes Wesen gesehen.'),
    needle:()=>say('The point of a needle, the first thing Hooke looked at. What feels sharp is blunt and full of scratches.','Die Spitze einer Nadel, das Erste, was Hooke betrachtete. Was sich spitz anfühlt, ist stumpf und voller Kratzer.')}
  const across=()=>175000/zoom,view=m.inset(say('Through the lens','Durch die Linse'),(c,z)=>{
    const k=z/across(),far=Math.min(26,Math.abs(focus-good[what])*zoom/75);p.setTransform(1,0,0,1,0,0);p.clearRect(0,0,z,z);p.setTransform(k,0,0,k,z/2,z/2);things[what](p)
    // Out of focus every point becomes a disc: the picture lies over itself, moved a little each time.
    if(far<.8)c.drawImage(plate,0,0);else for(let i=0;i<24;i++){const r=far*Math.sqrt((i+.5)/24),a=i*2.4;c.globalAlpha=1/(i+1);c.drawImage(plate,Math.cos(a)*r,Math.sin(a)*r)}
    c.globalAlpha=1;c.fillStyle=`rgba(4,6,8,${Math.max(0,.92-light/85)})`;c.fillRect(0,0,z,z);const g=c.createRadialGradient(z/2,z/2,z*.3,z/2,z/2,z*.5);g.addColorStop(0,'#0000');g.addColorStop(1,'#000d');c.fillStyle=g;c.fillRect(0,0,z,z)
  })
  const show=()=>{times(num(zoom)+say(' times','-fach'));wide(num(across()/1000,1)+' mm');sharp(Math.abs(focus-good[what])*zoom/75<1.2?say('sharp','scharf'):say('blurred, turn the tube','unscharf, am Rohr drehen'));b.tell(words[what]());view()}
  b.choice(say('Under the lens','Unter der Linse'),[['cork',say('Cork','Kork')],['flea',say('A flea','Ein Floh')],['needle',say('Point of a needle','Nadelspitze')]],what,v=>{what=v;show()})
  b.slider(say('Focus','Schärfe'),{min:0,max:100,value:focus,show:v=>num(v)},v=>{focus=v;show()})
  b.slider(say('Enlargement','Vergrößerung'),{min:20,max:150,step:5,value:zoom,show:v=>num(v)+say(' times','-fach')},v=>{zoom=v;show()})
  b.slider(say('Oil lamp','Öllampe'),{min:10,max:100,step:5,value:light,show:v=>num(v)+' %'},v=>{light=v;view()});show()
}
