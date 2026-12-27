import {num,say} from '../labs/bench.js'
import {knock,wake} from './sound.js'
import {brass,dark,drum,ease,oak,place} from './tools.js'
export const motion=['Focus and expose','Scharf stellen und belichten'],look=[38,16,1]
const walnut=['#6d4427','wood'],inner=['#2a1c12','wood']
export function draw(k,o){
  // The rear box slides until the picture is sharp, then the cover of the lens swings open.
  const slide=t=>o.using?-.18*o.focus:-.13*(ease(t%7,.2,1.6)-ease(t%7,5.8,6.8)),open=t=>o.using?-1.9*o.open:-1.9*(ease(t%7,2.1,2.7)-ease(t%7,4.6,5.2))
  k.pad([-.1,.04,0],[2.05,.08,1.02],dark,[],.02);for(const z of [-.45,.45])k.box([-.35,.095,z],[1.3,.03,.035],walnut)
  const shell=(x0,x1,h,w,look)=>{const c=(x0+x1)/2,l=x1-x0;for(const s of [-1,1])k.box([c,.09+h/2,s*w],[l,h,.03],look);k.box([c,.09+h,0],[l,.03,w*2+.03],look);k.box([c,.105,0],[l,.03,w*2],look)}
  shell(-.2,.62,.92,.42,walnut);k.box([.62,.55,0],[.035,.95,.87],walnut)
  for(const s of [-1,1])for(const y of [.1,.99])k.box([.21,y,s*.437],[.84,.03,.012],dark)
  // Oval seal with the maker's name, that made a camera a true one
  k.ball([.2,.56,.437],[.16,.1,.012],brass,{n:32});k.ball([.2,.56,.442],[.14,.083,.012],['#efe6cf','enamel'],{n:32});for(const y of [-.035,0,.035])k.box([.2,.56+y,.455],[.16-Math.abs(y)*1.4,.008,.003],['#3a2a1a','shade'])
  k.moves(t=>place(slide(t),0,0),()=>{
    shell(-.72,.1,.86,.385,oak)
    for(const s of [-1,1]){k.box([-.735,.52,s*.36],[.05,.84,.06],oak);k.box([-.735,.52+s*.39,0],[.05,.06,.78],oak)}
    k.box([-.73,.52,0],[.012,.74,.68],['#dfe9e6','lens']);k.box([-.7,.52,0],[.006,.74,.68],['#93a5a2','lens'])
    // The mirror behind the ground glass shows the picture upright.
    k.at([-.76,.13,0],[0,0,-.78],()=>{k.box([-.33,0,0],[.68,.025,.72],oak);k.box([-.33,.015,0],[.58,.006,.62],['#cfd8da','chrome'])});for(const s of [-1,1])k.bar([-.76,.92,s*.375],[-1.21,.58,s*.375],.008,brass,.008,8)
    k.turned(drum(-.02,.03,.03),brass,{centre:[-.4,.13,.41],turn:[0,-Math.PI/2,0],n:18})
  })
  // Lens in its mount, with a stop in front
  k.turned([[.63,0],[.63,.21],[.66,.21],[.67,.17],[.7,.165],[1.02,.165],[1.03,.18],[1.1,.18],[1.1,.15],[1.04,.14],[1.04,0]],brass,{centre:[0,.54,0],n:48});k.turned([[1.03,0],[1.045,.1],[1.05,.1],[1.07,0]],['#24343c','glass'],{centre:[0,.54,0],n:36})
  k.turned([[1.09,.075],[1.09,.17],[1.115,.17],[1.115,.075]],brass,{centre:[0,.54,0],n:48});for(let i=0;i<6;i++){const a=i*Math.PI/3+.3;k.ball([.665,.54+Math.sin(a)*.19,Math.cos(a)*.19],.011,brass,{n:10})}
  k.moves(t=>place(1.125,.68,0,[open(t),0,0]),()=>{k.turned(drum(-.006,.008,.095),brass,{centre:[0,-.14,0],n:36});k.box([0,-.03,0],[.012,.12,.035],brass);k.turned(drum(-.012,.018,.02),brass,{n:16});k.ball([.012,-.24,0],.014,brass,{n:10})})
  // A silver plate in its case
  k.box([.9,.09,.36],[.34,.03,.24],dark);k.box([.9,.107,.36],[.28,.005,.19],['#cfd6d8','chrome'])
}
/** A street in the morning, drawn on a sheet. now moves the people and carriages, alpha is how clearly they stand there. */
function street(c,w,h,now,alpha=1){
  c.fillStyle='#d9dcda';c.fillRect(0,0,w,h)
  const house=(x,y,wide,high,tone,rows,across)=>{c.fillStyle=tone;c.fillRect(x,y,wide,high);c.fillStyle='#4b4a48';c.beginPath();c.moveTo(x-3,y);c.lineTo(x+wide*.12,y-high*.14);c.lineTo(x+wide*.88,y-high*.14);c.lineTo(x+wide+3,y);c.fill();for(let i=0;i<2;i++)c.fillRect(x+wide*(.25+i*.4),y-high*.24,wide*.07,high*.12);c.fillStyle='#3c3d3e';for(let r=0;r<rows;r++)for(let q=0;q<across;q++)c.fillRect(x+wide*(q+.3)/across,y+high*(r+.25)/rows,wide*.4/across,high*.55/rows)}
  house(w*.02,h*.26,w*.3,h*.46,'#b9b3a6',4,4);house(w*.33,h*.34,w*.2,h*.36,'#a39d91',4,3);house(w*.54,h*.3,w*.17,h*.38,'#c4beb1',4,2);house(w*.72,h*.38,w*.26,h*.28,'#aca698',3,4)
  c.fillStyle='#a9a69d';c.beginPath();c.moveTo(0,h);c.lineTo(0,h*.74);c.lineTo(w,h*.64);c.lineTo(w,h);c.fill();c.strokeStyle='#8b887f';c.lineWidth=2;for(let i=0;i<4;i++){c.beginPath();c.moveTo(0,h*(.8+i*.06));c.lineTo(w,h*(.68+i*.08));c.stroke()}
  for(let i=0;i<4;i++){const x=w*(.12+i*.24),y=h*(.76-i*.03),r=w*(.06-i*.007);c.strokeStyle='#4a463f';c.lineWidth=4;c.beginPath();c.moveTo(x,y);c.lineTo(x,y-r*2.4);c.stroke();c.fillStyle='#6b6f63';c.beginPath();c.ellipse(x,y-r*2.9,r,r*1.25,0,0,7);c.fill()}
  // One man stands still to have his boots cleaned. The others walk and drive.
  const man=(x,y,s)=>{c.fillStyle='#22211f';c.fillRect(x-3*s,y-22*s,6*s,14*s);c.fillRect(x-3*s,y-9*s,2.4*s,9*s);c.fillRect(x+.8*s,y-9*s,2.4*s,9*s);c.beginPath();c.arc(x,y-25*s,3*s,0,7);c.fill();c.fillRect(x-3*s,y-32*s,6*s,5*s)}
  man(w*.3,h*.9,1.5);c.fillRect(w*.3+10,h*.9-12,10,12);c.beginPath();c.arc(w*.3+14,h*.9-16,4,0,7);c.fill()
  if(alpha<=.01)return
  c.globalAlpha=alpha
  for(let i=0;i<5;i++)man((w*(.2*i+.1)+now*w*(.05+i*.012)*(i%2?-1:1)%w+w)%w,h*(.84+i%3*.04),1.2)
  const x=(now*w*.16)%(w*1.5)-w*.2,y=h*.83;c.fillStyle='#2b2927';c.fillRect(x,y-34,52,24);c.fillRect(x+54,y-26,30,12);c.fillRect(x+80,y-36,8,16);for(const q of [8,44]){c.beginPath();c.arc(x+q,y-6,8,0,7);c.fill()}for(const q of [56,64,76,82])c.fillRect(x+q,y-15,3,15);c.globalAlpha=1
}
/** Focus on the ground glass, then a plate that sees only what stands still. */
export function use(b,m){
  const {s}=m,SHARP=.62,W=300,sheet=Object.assign(document.createElement('canvas'),{width:W,height:W}),c=sheet.getContext('2d'),tiny=document.createElement('canvas'),t=tiny.getContext('2d'),plate=Object.assign(document.createElement('canvas'),{width:W,height:W}),p=plate.getContext('2d')
  Object.assign(s,{using:true,focus:.1,open:1})
  let goal=.1,time=0,minutes=8,going=-1,done=false
  // Blur by drawing it small and large again, which every browser can do quickly
  const blurred=(to,size,off)=>{const n=Math.max(9,Math.round(W/(1+off*26)));tiny.width=tiny.height=n;t.imageSmoothingEnabled=to.imageSmoothingEnabled=true;t.imageSmoothingQuality='high';t.drawImage(sheet,0,0,n,n);to.drawImage(tiny,0,0,size,size)}
  const view=m.inset(say('On the ground glass','Auf der Mattscheibe'),(to,z)=>{
    if(done){to.drawImage(plate,0,0,z,z);return}
    if(going>=0){to.fillStyle='#050505';to.fillRect(0,0,z,z);to.fillStyle='#d8b765';to.fillRect(0,z-8,z*Math.min(1,Math.max(0,(going-.6)/3)),8);return}
    street(c,W,W,time);to.save();to.translate(z,0);to.scale(-1,1);blurred(to,z,Math.abs(s.focus-SHARP));to.restore();to.fillStyle='#4a5a4a55';to.fillRect(0,0,z,z)
  },{round:false}),caption=()=>{b.screen.querySelector('.useInset figcaption').textContent=done?say('The finished plate','Die fertige Platte'):going>=0?say('The plate is exposed','Die Platte wird belichtet'):say('On the ground glass','Auf der Mattscheibe')}
  const develop=()=>{
    street(c,W,W,time,minutes<3?.5/minutes:0);p.globalCompositeOperation='source-over';p.fillStyle='#000';p.fillRect(0,0,W,W);p.save();p.translate(W,0);p.scale(-1,1);blurred(p,W,Math.abs(s.focus-SHARP));p.restore()
    // Too short leaves the plate dark, too long bleaches it.
    const k=minutes/9;p.globalCompositeOperation='multiply';const v=Math.round(255*Math.min(1,k**.8));p.fillStyle=`rgb(${v} ${v} ${v})`;p.fillRect(0,0,W,W)
    if(k>1.25){p.globalCompositeOperation='screen';const q=Math.round(200*Math.min(1,(k-1.25)*1.1));p.fillStyle=`rgb(${q} ${q} ${q})`;p.fillRect(0,0,W,W)}
    p.globalCompositeOperation='multiply';p.fillStyle='#cdd2dc';p.fillRect(0,0,W,W);p.globalCompositeOperation='source-over'
  }
  b.slider(say('Move the rear box','Hinteren Kasten schieben'),{min:0,max:1,step:.02,value:.1,show:v=>num(v*18,1)+' cm'},v=>{goal=v;done=false;caption()})
  b.slider(say('Exposure','Belichtung'),{min:1,max:20,value:minutes,show:v=>num(v)+' min'},v=>{minutes=v})
  const key=b.button(say('Expose a plate','Platte belichten'),()=>{if(going>=0)return;wake();done=false;going=0;key.disabled=true;caption();b.tell(say('The cover swings aside, and light falls on the silver, minute after minute.','Der Deckel schwingt zur Seite, und Licht fällt auf das Silber, Minute um Minute.'))});key.classList.add('main')
  b.tell(say('The glass at the back shows the street mirrored. Slide the box until it is sharp, then expose.','Die Scheibe hinten zeigt die Straße spiegelverkehrt. Schiebe den Kasten, bis sie scharf ist, dann belichte.'))
  let closed=0
  return past=>{
    time+=past;s.focus+=(goal-s.focus)*Math.min(1,past*8)
    if(going>=0){
      const before=going;going+=past;s.open=going<.5?1-ease(going,0,.2):ease(going,.55,.8)-ease(going,3.4,3.65)
      if(before===0||before<3.5&&going>=3.5)knock({f:1400,long:.05,loud:.5})
      if(going>4.1){going=-1;done=true;closed=0;key.disabled=false;develop();caption()
        b.tell(Math.abs(s.focus-SHARP)>.09?say('The picture is not sharp. Move the box and try again.','Das Bild ist nicht scharf. Verschiebe den Kasten und versuche es noch einmal.'):minutes<5?say('Too dark: the silver had too little light. Leave the cover open longer.','Zu dunkel: Das Silber bekam zu wenig Licht. Lass den Deckel länger offen.'):minutes>12?say('Too pale: the light has eaten the drawing away. Expose for a shorter time.','Zu blass: Das Licht hat die Zeichnung zerfressen. Belichte kürzer.'):say('A good plate, but where are the carriages? Whatever moves leaves no trace. Only the man who has his boots cleaned stood still long enough, as in Daguerre’s view of the Boulevard du Temple.','Eine gute Platte, aber wo sind die Kutschen? Was sich bewegt, hinterlässt keine Spur. Nur der Mann, der sich die Stiefel putzen lässt, stand lange genug still, wie auf Daguerres Ansicht des Boulevard du Temple.'))}
    }else if(done)s.open=0;else s.open+=(1-s.open)*Math.min(1,past*5)
    m.at();view()
  }
}
