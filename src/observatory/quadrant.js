import {num,say} from '../labs/bench.js'
import {brass,dark,gone,iron,oak,pale,paper,place} from '../inventions/tools.js'
import {band,drum,minutes,person,rad,scale,turnBy,upright} from './parts.js'
export const look=[-16,8,1.2]
// The pin in the opening of the south wall, and the radius of the arc: almost life size.
const C=[-.95,2.2],R=1.8,wall=['#d9d0bd','shade'],brick=['#8d5743','shade'],ink=['#2b2114','shade']
const on=(h,r=R)=>[C[0]+Math.cos(h*rad)*r,C[1]-Math.sin(h*rad)*r]
export function draw(k,s){
  Object.assign(s,{high:30,light:0})
  k.box([0,-.04,.35],[2.6,.08,1.5],oak);for(let i=0;i<9;i++)k.box([-1.3+i*.29+.14,.004,.35],[.004,.01,1.5],dark)
  // The wall stands in the direction of the meridian. The south wall on the left has the opening for the light.
  k.box([.06,1.3,-.18],[2.44,2.6,.14],wall);k.box([.06,2.63,-.17],[2.5,.07,.18],pale)
  k.box([-1.22,.97,.24],[.12,1.94,.72],wall);k.box([-1.22,2.52,.24],[.12,.16,.72],wall);for(const [z,w] of [[-.02,.2],[.41,.38]])k.box([-1.22,2.2,z],[.12,.5,w],wall)
  for(const y of [1.95,2.44])k.box([-1.22,y,.15],[.17,.03,.2],brick);k.bar([-1.22,2.2,.05],[-1.22,2.2,.25],.012,brass,.012,12)
  // The arc of brass, screwed to the wall, with its scale
  k.at([...C,0],[0,0,-Math.PI/2],()=>{band(k,R,.13,.03,brass,{from:0,to:90,n:60,z:-.075});band(k,R-.13,.014,.045,['#a37a2c','bright'],{from:0,to:90,n:60,z:-.075});scale(k,R-.012,-.058,ink,{to:90,every:1,long:i=>i%10?i%5?.03:.05:.1});for(let i=0;i<=9;i++)k.at([Math.cos(i*10*rad)*(R-.065),Math.sin(i*10*rad)*(R-.065),-.056],[0,0,i*10*rad],()=>k.turned(drum(0,.008,.009),iron,{turn:[0,-Math.PI/2,0],n:10}))})
  // The sight slides along the arc. A line of light joins it with the opening while the star passes.
  k.moves(()=>place(...on(s.high),-.04,[0,0,-s.high*rad]),()=>{k.box([-.02,0,0],[.2,.05,.03],['#e3bd62','bright']);k.box([.06,0,.055],[.012,.14,.09],['#e3bd62','bright']);k.box([.068,0,.055],[.004,.05,.05],ink);k.ball([-.09,0,.03],.017,iron,{n:10})})
  k.moves(()=>s.light?place(...C,.02,[0,0,-s.high*rad]):gone(),()=>k.bar([0,0,0],[R-.03,0,0],.006,['#fff1b8','gem'],.006,6))
  // Table with a clock, a candle and the book for the numbers
  k.at([-1.62,0,.12],[],()=>{
    k.box([.86,.62,.62],[.7,.035,.5],oak);for(const x of [-1,1])for(const z of [-1,1])k.box([.86+x*.3,.3,.62+z*.2],[.05,.62,.05],oak);k.box([.8,.655,.68],[.26,.02,.19],paper,[0,.2,0]);k.box([.8,.668,.68],[.004,.004,.19],ink,[0,.2,0])
    upright(k,[[.64,0],[.64,.045],[.655,.045],[.66,.012],[.72,.012],[.73,.02],[.735,0]],brass,[1.12,0,.5],14);k.bar([1.12,.73,.5],[1.12,.86,.5],.011,['#f3ead2','shade'],.011,8);k.ball([1.12,.885,.5],[.009,.022,.009],['#ffcf6a','gem'],{n:10})
    k.box([.98,.86,.42],[.17,.3,.13],iron);k.turned(drum(0,.012,.075),['#eadfbd','shade'],{centre:[.98,.9,.487],turn:[0,-Math.PI/2,0],n:28});k.moves(t=>place(.98,.9,.503,[0,0,-t*.5]),()=>k.box([0,.028,0],[.007,.062,.003],ink));upright(k,[[1.01,.05],[1.03,.05],[1.05,.03],[1.08,0]],brass,[.98,0,.42],16)
  })
  person(k,[1.02,0,.16],1.36,'#4d3a57','#241d20',2.9)
}
const stars=[[say('Sirius','Sirius'),-16.7],[say('Betelgeuse','Beteigeuze'),7.4],[say('Regulus','Regulus'),12],['Aldebaran',16.5],[say('Arcturus','Arktur'),19.2],['Pollux',28],[say('Vega','Wega'),38.8]]
/** A star crosses the meridian. Whoever has the sight at the right height just then has measured its place. */
export function use(b,m){
  const {s}=m,LAT=55.9
  let n=3,time=0,goal=s.high,held=false,done=0
  const height=b.reading(say('Height on the arc','Höhe auf dem Bogen')),place=b.reading(say('Declination of the star','Deklination des Sterns')),up=()=>90-LAT+stars[n][1],ROUND=9
  // The painting on the wall: Tycho himself points to the opening, behind him his castle in three storeys.
  const {mesh,c,w,h,changed}=m.sheet(1.22,1.42,360)
  mesh.position.set(-.27,1.5,-.106)
  const paint=picture=>{
    const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#5d7f93');g.addColorStop(1,'#a08a62');c.fillStyle=g;c.fillRect(0,0,w,h)
    for(const [y,tall,count,colour] of [[.1,.22,3,'#9b8a6b'],[.38,.24,4,'#7f6f55'],[.68,.32,3,'#65553f']]){c.fillStyle=colour;c.fillRect(0,y*h,w,tall*h);for(let i=0;i<count;i++){const q=w/count,x=i*q+q*.16,wide=q*.68;c.fillStyle='#2a2a30';c.beginPath();c.moveTo(x,(y+tall)*h-6);c.lineTo(x,(y+.1)*h);c.arc(x+wide/2,(y+.1)*h,wide/2,Math.PI,0);c.lineTo(x+wide,(y+tall)*h-6);c.fill();c.fillStyle='#d9b765';c.beginPath();c.arc(x+wide/2,(y+tall*.75)*h,wide*.13,0,7);c.fill()}}
    if(picture){const wide=w*.52,tall=wide*1.25;c.save();c.beginPath();c.ellipse(w*.52,h*.52,wide/2,tall/2,0,0,7);c.clip();c.drawImage(picture,w*.52-wide/2,h*.52-tall/2,wide,tall);c.restore();c.strokeStyle='#d9b765';c.lineWidth=7;c.beginPath();c.ellipse(w*.52,h*.52,wide/2,tall/2,0,0,7);c.stroke()}
    c.strokeStyle='#4a3420';c.lineWidth=16;c.strokeRect(0,0,w,h);changed()
  }
  paint();const picture=new Image;picture.onload=()=>paint(picture);picture.src='./science/people/tycho.webp'
  const eye=m.inset(say('Through the sight','Blick durch das Visier'),(c,z)=>{
    const f=z/7,x=((time%ROUND)/ROUND-.5)*z*1.5+z/2,y=z/2-(up()-s.high)*f
    c.fillStyle='#0a1230';c.fillRect(0,0,z,z);for(let i=0;i<26;i++){c.fillStyle='#ffffff55';c.beginPath();c.arc((i*83.7+time*z/6)%z,((i*47.3+s.high*f)%z+z)%z,1.1,0,7);c.fill()}
    c.fillStyle='#fff6da';c.beginPath();c.arc(x,y,6,0,7);c.fill();c.fillStyle='#fff6da33';c.beginPath();c.arc(x,y,14,0,7);c.fill()
    c.strokeStyle='#e9c46a';c.lineWidth=2;c.beginPath();c.moveTo(z/2,0);c.lineTo(z/2,z);c.stroke();for(const e of [-1,1]){c.beginPath();c.moveTo(0,z/2+e*11);c.lineTo(z,z/2+e*11);c.stroke()}
  })
  const show=()=>{height(minutes(s.high));place(done?(stars[n][1]>0?'+':'')+minutes(s.high-90+LAT):'?')}
  const next=()=>{done=0;held=false;show();b.tell(say(`${stars[n][0]} will cross the wall. Slide the sight until the star runs between the two lines, and catch it on the upright one.`,`${stars[n][0]} wird die Mauer kreuzen. Schieb das Visier, bis der Stern zwischen den beiden Linien läuft, und fang ihn auf der senkrechten.`))}
  const slider=b.slider(say('Slide the sight','Visier schieben'),{min:10,max:85,step:.05,value:s.high,show:v=>num(v,1)+'°'},v=>{goal=v})
  b.button('− 0.1°'.replace('.',say('.',',')),()=>{goal=slider.value=slider.value-.1});b.button('+ 0.1°'.replace('.',say('.',',')),()=>{goal=slider.value=slider.value+.1})
  b.button(say('Another star','Anderer Stern'),()=>{n=(n+1)%stars.length;next()})
  m.at();next()
  return past=>{
    const was=time%ROUND/ROUND;time+=past;const now=time%ROUND/ROUND,off=up()-s.high
    s.high=Math.abs(goal-s.high)<.01?goal:s.high+(goal-s.high)*turnBy(9,past)
    s.light=Math.abs(now-.5)<.09&&Math.abs(off)<.4?1:0
    if(was<.5&&now>=.5&&!held){
      if(Math.abs(off)<.23){done=1;held=true;b.tell(say(`Now! ${stars[n][0]} at ${minutes(s.high)}. One man watched the star, one called out the time, one wrote. Tycho’s numbers were right to about one minute of arc, the best before the telescope.`,`Jetzt! ${stars[n][0]} bei ${minutes(s.high)}. Einer beobachtete den Stern, einer rief die Zeit, einer schrieb. Tychos Zahlen stimmten auf etwa eine Bogenminute, die besten vor dem Fernrohr.`))}
      else b.tell(off>0?say(`Too low by ${minutes(off)}. A star that stands higher needs the sight farther down on the arc. It will come again.`,`Um ${minutes(off)} zu tief. Für einen höheren Stern muss das Visier weiter hinunter auf dem Bogen. Er kommt wieder.`):say(`Too high by ${minutes(-off)}. It will come again.`,`Um ${minutes(-off)} zu hoch. Er kommt wieder.`))
    }
    m.at(m.clock+past);show();eye()
  }
}
