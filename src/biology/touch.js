import {say,num,disc,line,shine,ball} from '../labs/bench.js'
import {held,shape,words} from '../exhibits/matter.js'

// Eight exhibits of the human body that are used by hand, listed in touchList.js. Each is a function of a stage (src/exhibits/stage.js), 480 x 320 large.
// The pictures are drawings to explain, not to measure. docs/biology.md names the sources of the numbers.

export const wave=(x,w)=>Math.exp(-((x/w)**2)),mix=(a,b,k)=>a+(b-a)*k
/** A place along a chain of points, at from 0 to 1. */
export function along(points,at){
  const long=points.slice(1).map((p,i)=>Math.hypot(p[0]-points[i][0],p[1]-points[i][1]))
  let rest=held(at,0,1)*long.reduce((a,b)=>a+b)
  for(let i=0;i<long.length;i++){if(rest<=long[i]||i===long.length-1){const k=Math.min(1,rest/long[i]);return [mix(points[i][0],points[i+1][0],k),mix(points[i][1],points[i+1][1],k)]}rest-=long[i]}
}
/** Points of a smooth curve through a few given ones. */
export function curve(p,steps=10){
  const out=[]
  for(let i=0;i<p.length-1;i++)for(let k=0;k<steps;k++){
    const t=k/steps,[a,b,c,d]=[p[Math.max(0,i-1)],p[i],p[i+1],p[Math.min(p.length-1,i+2)]]
    out.push([0,1].map(n=>.5*(2*b[n]+(c[n]-a[n])*t+(2*a[n]-5*b[n]+4*c[n]-d[n])*t*t+(3*b[n]-a[n]-3*c[n]+d[n])*t*t*t)))
  }
  return [...out,p.at(-1)]
}
/** A tube: a dark edge, its colour, and a light line. */
export function tube(c,points,w,colour,edge='#0006',light='#ffffff40'){
  for(const [width,tint] of [[w+3,edge],[w,colour],[w*.25,light]]){c.lineWidth=width;c.strokeStyle=tint;line(c,...points)}
}
export function flesh(c,points,light,dark,at,r){
  const g=c.createRadialGradient(at[0]-r*.3,at[1]-r*.35,r*.1,...at,r);g.addColorStop(0,light);g.addColorStop(1,dark)
  c.fillStyle=g;shape(c,points,true);c.fill();c.strokeStyle='#0004';c.lineWidth=1.5;c.stroke()
}
/** A knob on a track from a to b. draw(c) belongs into the picture. */
export function knob(s,{name,a,b,value,set,demo,drop}){
  const at=()=>[mix(a[0],b[0],value()),mix(a[1],b[1],value())],long=(b[0]-a[0])**2+(b[1]-a[1])**2
  s.handle({name,at,r:20,stride:Math.sqrt(long)/16,move:(x,y)=>set(held(((x-a[0])*(b[0]-a[0])+(y-a[1])*(b[1]-a[1]))/long,0,1)),drop,demo:demo&&(t=>{const v=demo(t);return [mix(a[0],b[0],v),mix(a[1],b[1],v)]})})
  return c=>{c.strokeStyle='#0a1214';c.lineWidth=9;line(c,a,b);c.strokeStyle='#5e7276';c.lineWidth=5;line(c,a,b);c.strokeStyle='#ffd166';line(c,a,at());ball(c,...at(),11,'#ffe3a0','#b27c1c')}
}
export const label=(c,text,x,y,align='center')=>words(c,text,x,y,{colour:'#dfe8e6',size:14,align})

/** The two pumps of the heart, cut open, seen from the front. */
export function heart(s){
  let effort=0,beat=0,said=''
  const rate=()=>Math.round(mix(75,150,effort)),stroke=()=>mix(70,130,effort)
  const roads=[
    {colour:'#4c78c9',way:curve([[132,6],[132,60],[146,112],[172,152],[196,204],[216,236],[220,190],[222,130],[230,84],[196,46],[128,34]]),turn:.52},
    {colour:'#e2453c',way:curve([[372,104],[330,104],[304,118],[294,156],[284,206],[270,240],[262,196],[258,136],[252,70],[270,26],[318,24],[341,60]]),turn:.46}
  ]
  const drops=roads.flatMap((road,r)=>Array.from({length:30},(_,i)=>({road,r,at:i/30,off:[Math.sin(i*7.3)*8,Math.cos(i*5.1)*8]})))
  // The chambers press for a third of a beat, at 0; then they fill.
  const press=()=>wave((beat%1)-.17,.13),knobs=knob(s,{name:say('Effort','Anstrengung'),a:[436,250],b:[436,70],value:()=>effort,set:v=>{effort=v},demo:t=>.5-.5*Math.cos(t*.55),
    drop(){const next=effort>.6?'run':'rest';if(next!==said){said=next;s.tell(next==='run'?say('Faster and fuller beats: up to four times as much blood a minute.','Schnellere und vollere Schläge: bis zu viermal so viel Blut in der Minute.'):say('At rest the heart moves all your blood, about 5 litres, once a minute.','In Ruhe bewegt das Herz Ihr ganzes Blut, etwa 5 Liter, einmal in der Minute.'))}}})
  s.paint(c=>{
    const p=press(),k=1-p*.1,open=held(1-p*2.2,0,1),out=held(p*1.8-.3,0,1)
    // The great vessels behind.
    tube(c,curve([[258,150],[250,76],[270,30],[318,26],[342,62],[346,120]]),32,'#b8342d');tube(c,[[286,24],[288,-6]],11,'#b8342d');tube(c,[[312,20],[318,-6]],11,'#b8342d')
    tube(c,[[132,-8],[132,100]],26,'#3d5fa6');tube(c,[[330,104],[404,92]],15,'#b8342d');tube(c,[[330,122],[404,130]],15,'#b8342d')
    c.save();c.translate(230,170);c.scale(k,k);c.translate(-230,-170)
    flesh(c,[[108,96],[150,70],[210,92],[262,92],[330,76],[366,112],[356,176],[318,246],[262,300],[214,290],[150,240],[112,176]],'#d9685c','#8c2b28',[230,170],170)
    // Four rooms; the left wall is the thicker one.
    c.fillStyle='#24407c';shape(c,[[118,102],[150,82],[196,100],[202,138],[168,156],[128,140]],true);c.fill()
    shape(c,mixAll([[150,164],[196,150],[232,140],[236,196],[238,262],[196,246],[160,206]],[206,206],p*.24),true);c.fill()
    c.fillStyle='#7f1c1a';shape(c,[[276,100],[322,84],[350,106],[340,136],[300,146],[274,132]],true);c.fill()
    shape(c,mixAll([[262,152],[300,150],[330,160],[316,206],[270,258],[256,206]],[288,200],p*.3),true);c.fill()
    // The pulmonary artery leaves in front.
    tube(c,curve([[222,164],[230,100],[204,54],[116,40]]),28,'#3d5fa6')
    // Valves: open one way only.
    c.strokeStyle='#f7e6c8';c.lineWidth=3.4
    for(const [x,y,a] of [[176,156,.45],[300,148,-.2]]){c.save();c.translate(x,y);c.rotate(a);for(const f of [-1,1])line(c,[f*19,0],[f*mix(1,13,open),mix(8,21,open)]);c.restore()}
    for(const [x,y,a] of [[224,134,.12],[258,140,-.06]]){c.save();c.translate(x,y);c.rotate(a);for(const f of [-1,1])line(c,[f*12,0],[f*mix(0,10,out),mix(5,-13,out)]);c.restore()}
    c.restore()
    for(const {road,at,off} of drops){const [x,y]=along(road.way,at);c.fillStyle=road.r===0||road.colour==='#4c78c9'?'#a9c6ff':'#ffb3a8';disc(c,x+off[0],y+off[1],2.4)}
    knobs(c);label(c,say('run','Laufen'),436,46);label(c,say('rest','Ruhe'),436,280)
    c.fillStyle='#0a1215c8';c.beginPath();c.roundRect(8,268,190,46,6);c.fill()
    words(c,`${rate()} ${say('beats a minute','Schläge je Minute')}`,18,289,{align:'left',size:14});words(c,`${num(rate()*stroke()/1000,1)} ${say('litres a minute','Liter je Minute')}`,18,306,{align:'left',size:14,bold:true,colour:'#ffd166'})
  })
  s.step(past=>{
    const was=beat%1;beat+=past*rate()/60*.75
    const now=beat%1,p=press()
    if(was>now)s.tone(58,{length:.16,loud:.32,to:44})
    if(was<.36&&now>=.36)s.tone(86,{length:.09,loud:.2,to:64})
    // Filled between the beats, pushed out with the beat.
    for(const drop of drops){const goes=drop.at<drop.road.turn?1-p:p*2.1;drop.at=(drop.at+past*rate()/60*.24*goes)%1}
    return true
  })
}
const mixAll=(points,[x,y],k)=>points.map(p=>[mix(p[0],x,k),mix(p[1],y,k)])

/** The diaphragm is the bellows of the lungs. */
export function breath(s){
  let deep=.12,was=.12,flow=0,time=0,said='',motes=Array.from({length:26},(_,i)=>i/26)
  const litres=()=>mix(1.2,6,deep),low=()=>mix(196,258,deep)
  const lung=(k,side)=>{const x=240+side*20,w=mix(62,84,k),y=low();return [[x-side*4,92],[x+side*w*.5,66],[x+side*w*1.05,112],[x+side*w*1.3,y-30],[x+side*w*1.36,y+40],[x+side*w*.95,y+2],[x+side*w*.4,y-14],[x+side*(side>0?20:-2),y-22],[x+side*(side>0?26:0),160]]}
  s.paint(c=>{
    const wide=mix(0,12,deep),y=low()
    const skin=c.createLinearGradient(90,0,390,0);skin.addColorStop(0,'#8f6248');skin.addColorStop(.5,'#c08c6b');skin.addColorStop(1,'#8f6248');c.fillStyle=skin
    shape(c,[[212,-10],[210,34],[130-wide,54],[104-wide,110],[112-wide,210],[126,330],[354,330],[368+wide,210],[376+wide,110],[350+wide,54],[270,34],[268,-10]],true);c.fill()
    c.fillStyle='#3a2422';shape(c,[[240,56],[160-wide,70],[128-wide,140],[132-wide,250],[180,y+6],[240,y-8],[300,y+6],[348+wide,250],[352+wide,140],[320+wide,70]],true);c.fill()
    for(const side of [-1,1]){const pts=lung(deep,side);flesh(c,pts,'#f3b3a6','#b8685f',[240+side*66,140],110)}
    flesh(c,[[236,136],[262,138],[284,168],[288,y-24],[262,y-8],[232,y-22],[226,166]],'#a9463c','#641f1c',[254,174],60)
    // The windpipe and its branches.
    c.lineCap='round';tube(c,[[240,-6],[240,88]],15,'#e9d8c0');c.strokeStyle='#c9b394';c.lineWidth=2;for(let i=0;i<8;i++)line(c,[234,8+i*10],[246,8+i*10])
    for(const side of [-1,1]){const w=mix(.86,1.05,deep),X=v=>240+side*v*w;tube(c,[[240,86],[X(34),112],[X(58),y-64]],8,'#e9d8c0');const M=k=>[mix(34,58,k),mix(112,y-64,k)];for(const [k,dx,dy] of [[0,30,-20],[.35,34,-6],[.7,36,8],[1,30,26],[1,2,30]]){const [x,yy]=M(k);tube(c,[[X(x),yy],[X(x+dx),yy+dy]],4,'#e9d8c0')}}
    c.fillStyle='#d8f2ff';for(const m of motes){const side=Math.round(m*26)%2?1:-1,at=(m+time)%1,p=along([[240,-4],[240,86],[240+side*38,116],[240+side*(60+Math.sin(m*40)*22),y-66]],at);c.globalAlpha=held(Math.abs(flow)*3,0,1);disc(c,p[0]+Math.sin(m*70)*3,p[1],2.2)}c.globalAlpha=1
    c.strokeStyle='#e8d5b7';c.globalAlpha=.34;c.lineWidth=7;for(let i=0;i<6;i++)for(const side of [-1,1]){const yy=84+i*26,x=128+wide+i*2.4;c.beginPath();c.moveTo(240+side*14,yy+12);c.quadraticCurveTo(240+side*x*.7,yy-12,240+side*(x*.88),yy+22);c.stroke()}c.globalAlpha=1
    // The diaphragm: a dome that flattens.
    c.strokeStyle='#8e2f2a';c.lineWidth=11;c.beginPath();c.moveTo(130-wide,262);c.bezierCurveTo(160,y-14,206,y-10,240,y+4);c.bezierCurveTo(274,y-10,320,y-14,350+wide,262);c.stroke();c.strokeStyle='#d4756a';c.lineWidth=3;c.stroke()
    ball(c,240,y+4,10,'#ffe3a0','#b27c1c')
    c.fillStyle='#0a1215d8';c.beginPath();c.roundRect(398,70,34,190,6);c.fill();const h=180*litres()/6;c.fillStyle='#7ad0ff';c.beginPath();c.roundRect(403,255-h,24,h,4);c.fill()
    words(c,`${num(litres(),1)} l`,415,60,{bold:true,colour:'#ffd166'});label(c,say('air in the lungs','Luft in der Lunge'),410,280)
  })
  s.step(past=>{flow=mix(flow,(deep-was)/Math.max(past,.008),.3);was=deep;time+=flow*past*.9;return Math.abs(flow)>.004})
  s.handle({name:say('Diaphragm','Zwerchfell'),at:()=>[240,low()+4],r:28,stride:8,move:(x,y)=>{deep=held((y-200)/62,0,1)},demo:t=>[240,200+62*(.17+.055*Math.sin(t*1.5)+(t%14>9?.6*Math.sin((t%14-9)/5*Math.PI)**2:0))],
    drop(){const next=deep>.7?'in':deep<.12?'out':'mid';if(next!==said){said=next;s.tell(next==='in'?say('A deep breath. The space grows, so air flows in by itself; the lungs have no muscle for it.','Ein tiefer Atemzug. Der Raum wächst, also strömt Luft von selbst ein; die Lunge hat dafür keinen Muskel.'):next==='out'?say('Even after breathing out hard, more than a litre stays in the lungs.','Selbst nach kräftigem Ausatmen bleibt über ein Liter in der Lunge.'):say('A quiet breath moves only about half a litre.','Ein ruhiger Atemzug bewegt nur etwa einen halben Liter.'))}}})
}

/** Biceps and triceps on the bones of the arm. */
export function elbow(s){
  const top=[150,34],joint=[176,184],R=150
  let bend=.35,was=.35,lift=0,said=''
  const angle=()=>mix(.9,-1.12,bend),dir=()=>[Math.cos(angle()),Math.sin(angle())],hand=()=>[joint[0]+dir()[0]*R,joint[1]+dir()[1]*R]
  const muscle=(c,a,b,out,rest,force)=>{
    const dx=b[0]-a[0],dy=b[1]-a[1],long=Math.hypot(dx,dy),w=held(rest*150/long,.6,1.7)*22,n=[-dy/long*out,dx/long*out],P=(k,o)=>[a[0]+dx*k+n[0]*o,a[1]+dy*k+n[1]*o]
    c.strokeStyle='#efe3cb';c.lineWidth=6;line(c,a,P(.16,4));line(c,P(.84,4),b)
    const g=c.createLinearGradient(...P(.5,-w*.3),...P(.5,w*1.5));g.addColorStop(0,'#7d2420');g.addColorStop(.55,`rgb(${mix(176,232,force)},${mix(66,84,force)},${mix(58,70,force)})`);g.addColorStop(1,'#8c2b28')
    c.fillStyle=g;shape(c,[P(.08,0),P(.26,w*.95),P(.5,w*1.42),P(.74,w*.95),P(.92,0),P(.7,-w*.18),P(.3,-w*.18)],true);c.fill()
    c.strokeStyle='#ffffff2e';c.lineWidth=1.2;for(const o of [.25,.6,.95]){c.beginPath();c.moveTo(...P(.18,w*o*.5));c.quadraticCurveTo(...P(.5,w*o*1.5),...P(.82,w*o*.5));c.stroke()}
  }
  const bone=(c,a,b,w)=>{tube(c,[a,b],w,'#efe6d2','#5c5140','#ffffff90');for(const p of [a,b])ball(c,...p,w*.78,'#f6eedd','#b3a585')}
  s.paint(c=>{
    const [dx,dy]=dir(),h=hand(),up=held(lift*3,0,1),down=held(-lift*3,0,1)
    c.strokeStyle='#54433a';c.lineWidth=104;line(c,[top[0]+4,top[1]-40],joint);c.lineWidth=66;line(c,joint,h)
    // Behind the bone the triceps pulls at the tip of the ulna, before it the biceps at the radius.
    const tip=[joint[0]-dx*24-dy*4,joint[1]-dy*24+dx*4],hold=[joint[0]+dx*30+dy*7,joint[1]+dy*30-dx*7]
    muscle(c,[top[0]-14,top[1]+20],tip,1,1.02,down);bone(c,top,joint,17)
    bone(c,joint,[joint[0]+dx*(R-34),joint[1]+dy*(R-34)],11);tube(c,[[joint[0]+dx*8+dy*13,joint[1]+dy*8-dx*13],[joint[0]+dx*(R-36)+dy*7,joint[1]+dy*(R-36)-dx*7]],8,'#efe6d2','#5c5140')
    muscle(c,[top[0]+12,top[1]-4],hold,-1,1.05,Math.max(.35,up))
    // Hand and weight.
    c.save();c.translate(...h);c.rotate(angle());c.fillStyle='#c98f68';c.beginPath();c.roundRect(-34,-15,42,30,12);c.fill();c.restore()
    c.strokeStyle='#8d979b';c.lineWidth=9;line(c,[h[0]-27,h[1]],[h[0]+27,h[1]]);for(const k of [-1,1]){c.fillStyle='#2f383c';c.beginPath();c.roundRect(h[0]+k*33-9,h[1]-23,18,46,5);c.fill();c.fillStyle='#566268';c.fillRect(h[0]+k*33-6,h[1]-19,4,38)}
    label(c,say('Biceps','Bizeps'),240,66,'left');label(c,say('Triceps','Trizeps'),78,118,'right')
    c.fillStyle='#ffd166';if(up>.3)disc(c,230,62,4);if(down>.3)disc(c,86,114,4)
  })
  s.step(past=>{lift=mix(lift,(bend-was)/Math.max(past,.008),.2);was=bend;return Math.abs(lift)>.01})
  s.handle({name:say('Hand with a weight','Hand mit Gewicht'),at:hand,r:36,stride:14,move(x,y){bend=held((.9-Math.atan2(y-joint[1],Math.max(6,x-joint[0])))/2.02,0,1)},demo:t=>{const a=mix(.9,-1.12,.5-.45*Math.cos(t*.9));return [joint[0]+Math.cos(a)*R,joint[1]+Math.sin(a)*R]},
    drop(){const next=bend>.6?'up':bend<.25?'down':'';if(next&&next!==said){said=next;s.tell(next==='up'?say('The biceps is short and thick. It holds close to the joint, so it must pull several times the weight in the hand.','Der Bizeps ist kurz und dick. Er setzt nah am Gelenk an und muss deshalb ein Mehrfaches des Gewichts ziehen.'):say('A muscle can only pull. To stretch the arm its partner at the back, the triceps, shortens.','Ein Muskel kann nur ziehen. Zum Strecken verkürzt sich der Partner auf der Rückseite, der Trizeps.'))}}})
}

/** Lens and pupil. */
export function eye(s){
  let near=.1,light=.55,said=''
  const X=()=>mix(30,196,near),mid=[372,150]
  const knobs=knob(s,{name:say('Light','Licht'),a:[60,296],b:[210,296],value:()=>light,set:v=>{light=v},demo:t=>.5+.45*Math.sin(t*.8),drop(){tell(light>.7?'bright':light<.3?'dark':'')}})
  const tell=next=>{if(!next||next===said)return;said=next;s.tell({
    bright:say('Bright light: a ring of muscle closes the pupil to about 2 millimetres.','Helles Licht: Ein Ringmuskel verengt die Pupille auf etwa 2 Millimeter.'),dark:say('In the dark the pupil opens to as much as 8 millimetres.','Im Dunkeln öffnet sich die Pupille auf bis zu 8 Millimeter.'),
    close:say('To see what is near, a muscle lets the lens grow round. From about 45 on it is too stiff for that, and glasses help.','Für die Nähe lässt ein Muskel die Linse rund werden. Ab etwa 45 ist sie dafür zu steif, dann hilft eine Brille.'),far:say('Far away the lens is flat. The picture in the eye stands upside down; the brain turns it.','In der Ferne ist die Linse flach. Das Bild im Auge steht auf dem Kopf; das Gehirn dreht es.')}[next])}
  s.paint(c=>{
    c.fillStyle=`rgba(255,240,200,${light*.2})`;c.fillRect(0,0,480,320)
    const x=X(),[ex,ey]=mid,pupil=mix(25,7,light),fat=mix(12,21,near),lens=ex-62
    // The eyeball.
    c.fillStyle='#f2efe8';disc(c,ex,ey,92);c.strokeStyle='#c56a5e';c.lineWidth=5;c.beginPath();c.arc(ex,ey,86,-2.4,2.4);c.stroke();c.strokeStyle='#e9b45c';c.lineWidth=4;c.beginPath();c.arc(ex,ey,81,-1.9,1.9);c.stroke()
    const g=c.createRadialGradient(ex,ey,10,ex,ey,80);g.addColorStop(0,'#33434c');g.addColorStop(1,'#1b272e');c.fillStyle=g;disc(c,ex,ey,79)
    tube(c,curve([[ex+84,ey+20],[ex+104,ey+28],[492,ey+44]]),18,'#e6c36a')
    c.fillStyle='#bfe0ea';c.beginPath();c.ellipse(ex-76,ey,30,48,0,Math.PI/2,Math.PI*1.5);c.fill();c.strokeStyle='#e8f7fb';c.lineWidth=3;c.stroke()
    // Rays from the tip and the foot of the flame, crossing in the lens.
    const flame=[[x,ey-34],[x,ey+18]],back=[[ex+76,ey+26*mix(.75,1.15,near)],[ex+79,ey-14*mix(.75,1.15,near)]]
    flame.forEach((from,i)=>{const colour=i?'#ffb36b':'#fff0a8';c.fillStyle=colour+'30';c.beginPath();c.moveTo(...from);c.lineTo(lens,ey-pupil*.9);c.lineTo(...back[i]);c.lineTo(lens,ey+pupil*.9);c.closePath();c.fill();c.strokeStyle=colour+'c0';c.lineWidth=1.2;for(const k of [-.9,.9])line(c,from,[lens,ey+pupil*k],back[i])})
    // Iris and lens.
    c.fillStyle='#4f8a7a';for(const k of [-1,1]){c.beginPath();c.moveTo(ex-79,ey+k*pupil);c.lineTo(ex-72,ey+k*47);c.lineTo(ex-66,ey+k*47);c.lineTo(ex-73,ey+k*pupil);c.fill();c.fillStyle='#b8685f';disc(c,ex-58,ey+k*52,mix(6,9,near));c.fillStyle='#4f8a7a';c.strokeStyle='#e8e2d0';c.lineWidth=1;for(const d of [-4,0,4])line(c,[ex-58,ey+k*46],[lens+d,ey+k*mix(36,31,near)])}
    const l=c.createLinearGradient(lens-fat,0,lens+fat,0);l.addColorStop(0,'#ffffffd0');l.addColorStop(.5,'#cfeaf090');l.addColorStop(1,'#ffffffb0');c.fillStyle=l;c.beginPath();c.ellipse(lens,ey,fat,mix(37,32,near),0,0,7);c.fill()
    // The picture, upside down.
    c.save();c.translate(ex+74,ey+6);c.scale(.34*mix(.8,1.2,near),-.5*mix(.8,1.2,near));candle(c,0,0);c.restore()
    c.save();c.translate(x,ey);shine(c,0,-22,50,'#ffb347');candle(c,0,0);c.restore()
    c.fillStyle='#0003';c.fillRect(0,ey+79,276,3)
    knobs(c);label(c,say('dark','dunkel'),36,300,'right');label(c,say('bright','hell'),226,300,'left')
    // The pupil from the front.
    c.fillStyle='#f2efe8';c.beginPath();c.ellipse(436,284,34,21,0,0,7);c.fill();c.fillStyle='#4f8a7a';disc(c,436,284,18);c.fillStyle='#101416';disc(c,436,284,pupil*.56);c.fillStyle='#fff';disc(c,430,277,2.6)
  })
  s.handle({name:say('Candle','Kerze'),at:()=>[X(),150],r:32,stride:12,move:x=>{near=held((x-30)/166,0,1)},drop(){tell(near>.6?'close':near<.3?'far':'')},demo:t=>[113-83*Math.cos(t*.6),150]})
}
function candle(c,x,y){
  c.fillStyle='#efe6d2';c.beginPath();c.roundRect(x-8,y+18,16,60,2);c.fill();c.strokeStyle='#3b2c1a';c.lineWidth=2;line(c,[x,y+18],[x,y+8])
  for(const [k,colour] of [[1,'#ffb347'],[.55,'#fff3c4']]){c.fillStyle=colour;c.beginPath();c.moveTo(x,y-34*k+10*(1-k));c.bezierCurveTo(x+12*k,y-8,x+10*k,y+12,x,y+13);c.bezierCurveTo(x-10*k,y+12,x-12*k,y-8,x,y-34*k+10*(1-k));c.fill()}
}

/** The snail of the inner ear: each place has its tone. */
export function ear(s){
  // The place of a tone after Greenwood: at from the tip (0) to the base (1).
  let at=.5,time=0,last=0,ring=1
  const pitch=()=>held(165.4*(10**(2.1*at)-.88),20,20000)
  // Two and a half turns, from the entrance to the tip.
  const snail=k=>{const a=2.7+(1-k)*Math.PI*5.1,r=mix(9,60,k**.8);return [372+Math.cos(a)*r,150+Math.sin(a)*r*.92]}
  const way=Array.from({length:90},(_,i)=>snail(1-i/89))
  const knobs=knob(s,{name:say('Pitch','Tonhöhe'),a:[90,292],b:[390,292],value:()=>at,set(v){at=v;ring=1;if(time-last>.22){last=time;s.tone(pitch(),{length:.4,loud:pitch()>7000?.03:pitch()<150?.2:.07})}},demo:t=>.5-.48*Math.cos(t*.5),
    drop(){s.tell(at>.88?say('Very high tones are felt right at the entrance. These cells wear out first, so older people no longer hear them.','Sehr hohe Töne werden gleich am Eingang gespürt. Diese Zellen verbrauchen sich zuerst, daher hören Ältere sie nicht mehr.'):at<.2?say('Deep tones travel to the tip of the snail, where the membrane is wide and loose.','Tiefe Töne laufen bis zur Spitze der Schnecke, wo die Membran breit und locker ist.'):say('In the middle lie the tones of speech. Hair cells there turn the shaking into nerve signals.','In der Mitte liegen die Töne der Sprache. Haarzellen machen dort aus dem Zittern Nervensignale.'))}})
  s.paint(c=>{
    const w=Math.sin(time*mix(9,34,at))*ring*3
    const bone=c.createLinearGradient(100,0,470,0);bone.addColorStop(0,'#c98f68');bone.addColorStop(.25,'#b98a68');bone.addColorStop(.35,'#a99878');bone.addColorStop(1,'#7e7058');c.fillStyle=bone;shape(c,[[104,42],[300,20],[480,34],[500,258],[300,262],[100,250]],true);c.fill()
    // The outer ear and the canal.
    flesh(c,[[108,150],[104,216],[72,250],[52,214],[30,160],[28,92],[66,48],[106,66],[116,110]],'#eec3a0','#a86f4e',[72,140],120)
    c.strokeStyle='#8a5a3e';c.lineWidth=6;c.beginPath();c.moveTo(96,82);c.bezierCurveTo(52,62,44,120,58,168);c.stroke();c.lineWidth=5;c.beginPath();c.moveTo(94,112);c.bezierCurveTo(70,112,72,150,86,176);c.stroke()
    c.fillStyle='#3b241b';shape(c,[[88,140],[150,128],[222,122],[222,172],[150,166],[88,166]],true);c.fill()
    c.fillStyle='#2b1f1a';shape(c,[[214,104],[262,92],[318,110],[322,168],[270,196],[216,186]],true);c.fill()
    // Waves of sound in the canal.
    for(let i=0;i<6;i++){const x=(i*38+time*70)%214;c.strokeStyle=`rgba(122,208,255,${.65*ring})`;c.lineWidth=2;c.beginPath();c.arc(x-24,152,30,-.42,.42);c.stroke()}
    // The drum and the three small bones.
    c.strokeStyle='#f0d6b8';c.lineWidth=4;c.beginPath();c.moveTo(216,120);c.quadraticCurveTo(226+w,146,220,176);c.stroke()
    c.save();c.translate(w,0);c.strokeStyle='#5c5140';c.lineWidth=11;const bones=[[[224,150],[238,118]],[[242,116],[262,122],[268,146]],[[270,148],[296,143]],[[270,148],[296,157]],[[298,138],[298,162]]];for(const b of bones)line(c,...b);c.strokeStyle='#f3ead4';c.lineWidth=8;for(const b of bones)line(c,...b);ball(c,240,115,9,'#f3ead4','#b3a585');c.restore()
    // The snail, its nerve, and the place that answers.
    tube(c,curve([[372,150],[410,170],[446,196],[490,204]]),20,'#e6c36a')
    for(const [width,colour] of [[25,'#4d4333'],[21,'#d9c39a'],[13,'#86a9b8']]){c.lineWidth=width;c.strokeStyle=colour;line(c,[312,152],...way)}
    way.forEach(([x,y],i)=>{const k=1-i/89,hit=wave(k-at,.05)*ring;if(hit>.03){c.fillStyle=`rgba(255,209,102,${hit})`;disc(c,x,y,3+hit*6)}})
    shine(c,...snail(at),30*ring,'#ffd166')
    c.fillStyle='#10191cd8';c.fillRect(0,264,480,56);knobs(c);label(c,say('low','tief'),70,296,'right');label(c,say('high','hoch'),410,296,'left')
    const hz=pitch(),shown=hz>=1000?num(hz/1000,1)+' kHz':num(Math.round(hz/5)*5)+' Hz';words(c,shown,20,34,{bold:true,colour:'#ffd166',size:17,align:'left'})
    words(c,say('Drum','Trommelfell'),210,220,{size:14,colour:'#1c2426'});words(c,say('Snail','Schnecke'),372,234,{size:14,colour:'#1c2426'})
  })
  s.step(past=>{time+=past;return true})
}

/** The knee jerk goes over the spinal cord, without the brain. */
export function reflex(s){
  let time=9,swing=0,go=0
  const knee=[262,190],cord=[392,86]
  const toCord=curve([[214,176],[236,130],[312,104],[366,70],[396,74]]),toFront=curve([[398,92],[362,108],[300,140],[222,146],[176,166]]),toBack=curve([[400,96],[356,140],[290,220],[214,232],[180,222]]),toBrain=[[404,78],[430,60],[430,-6]]
  const spark=(c,road,at,colour)=>{if(at<=0||at>=1)return;for(let i=0;i<5;i++){const p=along(road,at-i*.022);c.globalAlpha=1-i*.2;shine(c,...p,13,colour);c.fillStyle='#fff';disc(c,...p,3-i*.4)}c.globalAlpha=1}
  s.paint(c=>{
    const a=Math.PI/2+.08-swing,foot=[knee[0]+Math.cos(a)*92,knee[1]+Math.sin(a)*92],tight=held(swing*1.4,0,1)
    c.fillStyle='#4a3626';c.beginPath();c.roundRect(-10,236,200,18,5);c.fill();c.fillRect(24,250,14,80);c.fillRect(150,250,14,80)
    // The leg: skin, then muscles and bones.
    c.strokeStyle='#c08c6b';c.lineWidth=84;line(c,[-20,196],[knee[0]-10,knee[1]]);c.lineWidth=56;line(c,knee,foot);const f=[Math.cos(a-1.45),Math.sin(a-1.45)];c.lineWidth=28;line(c,[foot[0],foot[1]+6],[foot[0]+f[0]*46,foot[1]+6+f[1]*46])
    tube(c,[[-10,200],knee],15,'#efe6d2','#5c5140');tube(c,[[knee[0],knee[1]+12],foot],13,'#efe6d2','#5c5140');ball(c,...knee,15,'#f6eedd','#b3a585')
    const cap=[knee[0]+24+swing*4,knee[1]-14-swing*4],shin=[knee[0]+Math.cos(a-.5)*32,knee[1]+Math.sin(a-.5)*32]
    c.strokeStyle='#efe3cb';c.lineWidth=7;line(c,[214,166],cap,shin)
    flesh(c,[[-20,162],[80,152-tight*8],[160,152-tight*8],[226,168],[160,184],[60,186],[-20,186]],mixColour(tight),'#7d2420',[110,166],130);ball(c,...cap,11,'#f6eedd','#b3a585')
    flesh(c,[[-20,216],[100,214],[190,212],[236,214],[180,232],[80,234],[-20,232]],'#b8564c','#6b211d',[110,222],130)
    c.strokeStyle='#efe3cb';c.lineWidth=5;line(c,[214,218],[knee[0]+Math.cos(a+.42)*36,knee[1]+Math.sin(a+.42)*36])
    // The spinal cord, cut across.
    c.fillStyle='#efe6d2';c.beginPath();c.ellipse(...cord,60,44,0,0,7);c.fill();c.strokeStyle='#8d8268';c.lineWidth=2;c.stroke();c.fillStyle='#b5a0a0';for(const k of [-1,1]){c.beginPath();c.ellipse(cord[0]+k*17,cord[1]-10,8,22,k*-.35,0,7);c.fill();c.beginPath();c.ellipse(cord[0]+k*17,cord[1]+13,12,14,0,0,7);c.fill()}c.fillRect(cord[0]-15,cord[1]-5,30,9)
    c.lineWidth=3;for(const [road,colour] of [[toCord,'#5cc8ff'],[toFront,'#ffb347'],[toBack,'#a5b0b2'],[toBrain,'#c9a7ff']]){c.strokeStyle=colour+'a0';line(c,...road)}
    spark(c,toCord,time/.8,'#5cc8ff');spark(c,toFront,(time-.86)/.8,'#ffb347');spark(c,toBack,(time-.92)/.8,'#dfe8e6');spark(c,toBrain,(time-1.6)/1.2,'#c9a7ff')
    label(c,say('Spinal cord','Rückenmark'),392,150);label(c,say('to the brain','zum Gehirn'),424,20,'right')
    // The hammer.
    const hit=wave(time+.02,.1),h=[356-hit*46,212];c.save();c.translate(...h);c.rotate(.3-hit*.3);c.strokeStyle='#b9c4c7';c.lineWidth=6;line(c,[4,0],[84,18]);c.fillStyle='#c4553f';c.beginPath();c.moveTo(-14,-16);c.lineTo(12,-13);c.lineTo(12,13);c.lineTo(-14,16);c.closePath();c.fill();c.restore()
    label(c,say('100 times slower than real','100-mal langsamer als echt'),392,304)
  })
  s.step(past=>{
    time+=past
    const push=time>1.66&&time<1.96?22:0;go+=(push-swing*19-go*3.2)*past;swing=held(swing+go*past,-.12,1.2)
    return time<8
  })
  s.handle({name:say('Hammer','Hammer'),at:()=>[362,214],r:34,every:7,first:.8,press(){time=-.12;s.tone(150,{length:.08,loud:.2,to:70});s.tell(say('The stretched muscle calls the spinal cord, and the answer comes back within a few hundredths of a second. The brain hears of it later.','Der gedehnte Muskel ruft das Rückenmark, und die Antwort kommt nach wenigen Hundertstelsekunden. Das Gehirn erfährt es später.'))}})
}
const mixColour=k=>`rgb(${mix(200,250,k)},${mix(92,120,k)},${mix(80,96,k)})`

/** From the mouth to the end, with the hours. */
export function meal(s){
  const way=curve([[212,34],[232,44],[238,70],[239,110],[246,132],[270,142],[274,166],[250,182],[222,176],[204,176],[202,196],[232,204],[270,206],[276,220],[240,224],[208,224],[206,238],[240,242],[270,244],[262,258],[222,258],[190,250],[180,236],[178,206],[180,186],[210,190],[250,194],[290,184],[298,210],[298,250],[276,270],[246,274],[240,302]],9)
  const all=way.slice(1).reduce((n,p,i)=>n+Math.hypot(p[0]-way[i][0],p[1]-way[i][1]),0);let sum=0;const at=[0,...way.slice(1).map((p,i)=>(sum+=Math.hypot(p[0]-way[i][0],p[1]-way[i][1]))/all)]
  const where=i=>at[i*9]
  const stops=[{to:where(1.6),name:['Mouth','Mund'],hours:['a minute','eine Minute'],text:['Teeth grind, and saliva begins to turn starch into sugar.','Zähne mahlen, und Speichel beginnt, Stärke in Zucker zu verwandeln.']},{to:where(4),name:['Gullet','Speiseröhre'],hours:['some seconds','einige Sekunden'],text:['A wave of muscle pushes the bite down, even when you stand on your head.','Eine Muskelwelle schiebt den Bissen weiter, selbst im Kopfstand.']},
    {to:where(8),name:['Stomach','Magen'],hours:['some hours','einige Stunden'],text:['Acid kills germs and unfolds protein. The stomach kneads all into a thin pulp.','Säure tötet Keime und entfaltet Eiweiß. Der Magen knetet alles zu dünnem Brei.']},{to:where(20.5),name:['Small intestine','Dünndarm'],hours:['3 to 6 hours','3 bis 6 Stunden'],text:['Nearly all food passes into the blood here, through millions of tiny folds.','Fast alle Nahrung geht hier ins Blut über, durch Millionen winziger Zotten.']},
    {to:where(30),name:['Large intestine','Dickdarm'],hours:['about a day','etwa ein Tag'],text:['Water returns to the body. Countless bacteria live on what is left.','Wasser kehrt in den Körper zurück. Unzählige Bakterien leben vom Rest.']},{to:1.01,name:['Rectum','Enddarm'],hours:['one to three days in all','insgesamt ein bis drei Tage'],text:['What nobody can use leaves the body.','Was niemand nutzen kann, verlässt den Körper.']}]
  let bite=0,time=0,last=null
  const stop=()=>stops.find(own=>bite<own.to),place=k=>along(way,k)
  s.paint(c=>{
    c.fillStyle='#c08c6b';shape(c,[[240,-34],[196,-10],[192,28],[202,56],[206,74],[150,92],[136,150],[150,220],[138,330],[342,330],[330,220],[344,150],[330,92],[274,74],[276,50],[288,20],[284,-14]],true);c.fill()
    c.fillStyle='#6d3f33';shape(c,[[240,96],[172,112],[166,170],[172,240],[190,286],[240,296],[290,286],[310,240],[314,170],[308,112]],true);c.fill()
    // Gullet, liver, stomach, large and small intestine.
    const cut=(a,b)=>way.slice(Math.round(a*9),Math.round(b*9)+1)
    tube(c,cut(0,4),11,'#d98d86');flesh(c,[[174,122],[214,112],[252,124],[240,142],[196,164],[172,152]],'#9c4a3c','#5b2420',[206,130],60)
    tube(c,cut(21,32),21,'#c78a72');c.strokeStyle='#00000024';c.lineWidth=2;for(let k=where(21.5);k<where(30);k+=.021){const p=place(k),q=place(k+.004),d=Math.hypot(q[0]-p[0],q[1]-p[1])||1,n=[-(q[1]-p[1])/d*10,(q[0]-p[0])/d*10];line(c,[p[0]-n[0],p[1]-n[1]],[p[0]+n[0],p[1]+n[1]])}
    tube(c,cut(8,20.5),12,'#e8a79a')
    flesh(c,[[238,120],[252,126],[270,116],[290,136],[286,168],[258,190],[222,184],[220,172],[244,170],[252,154],[244,138]],'#eba79b','#b35f56',[262,146],60)
    c.strokeStyle='#8a5a3e';c.lineWidth=3;line(c,[196,34],[212,34])
    const here=stop();const [x,y]=place(bite)
    if(here===stops[3]||here===stops[2]){c.fillStyle='#ffd166';for(let i=0;i<9;i++){const k=(time*.5+i/9)%1,a=i*2.4;c.globalAlpha=1-k;disc(c,x+Math.cos(a)*(8+k*30),y+Math.sin(a)*(8+k*30),2.2)}c.globalAlpha=1}
    const k=held(bite/where(20),0,1);shine(c,x,y,26,'#ffd166');ball(c,x,y,mix(8,6,k),`rgb(${mix(236,150,k)},${mix(196,104,k)},${mix(110,58,k)})`,'#5e3b1c')
    words(c,say(...here.name),20,40,{align:'left',size:17,bold:true});words(c,say(...here.hours),20,60,{align:'left',colour:'#ffd166'})
    c.strokeStyle='#ffffff30';c.lineWidth=1;line(c,[20,72],[118,72])
    stops.forEach((own,i)=>{c.fillStyle=own===here?'#ffd166':'#ffffff50';disc(c,24+i*18,86,own===here?5:3.4)})
  })
  s.step(past=>{time+=past;const here=stop();return here===stops[3]||here===stops[2]})
  s.handle({name:say('Bite','Bissen'),at:()=>place(bite),r:24,stride:9,
    // The bite stays on its way: the nearest place a little before or behind.
    move(x,y){let best=1e9,to=bite;for(let k=-.045;k<=.0451;k+=.003){const v=held(bite+k,0,1),[px,py]=place(v),d=Math.hypot(px-x,py-y)-(k>0?.4:0);if(d<best){best=d;to=v}}bite=to;const here=stop();if(here!==last){last=here;s.tell(say(...here.text))}},
    demo:t=>place(Math.min(1,bite+.0019*(t%16>15?0:1))*(bite>=.999?0:1))})
}

/** One of a million filters, and what thirst does to it. */
export function kidney(s){
  let drunk=.35,time=0,said=''
  // Of 100 millilitres a minute that are filtered, so many become urine.
  const urine=()=>.4*(30**drunk),knobs=knob(s,{name:say('Water drunk','Getrunkenes Wasser'),a:[36,250],b:[36,74],value:()=>drunk,set:v=>{drunk=v},demo:t=>.5-.5*Math.cos(t*.5),
    drop(){const next=drunk>.7?'wet':drunk<.25?'dry':'';if(next&&next!==said){said=next;s.tell(next==='wet'?say('Much to drink: the last tube stays shut for water, and thin, pale urine runs off.','Viel getrunken: Das letzte Röhrchen bleibt für Wasser dicht, und dünner, heller Urin fließt ab.'):say('Thirst: a hormone opens the last tube, and almost every drop returns to the blood. The urine is dark.','Durst: Ein Hormon öffnet das letzte Röhrchen, und fast jeder Tropfen kehrt ins Blut zurück. Der Urin ist dunkel.'))}}})
  const pipe=curve([[150,96],[172,104],[188,84],[206,104],[222,86],[238,112],[240,180],[246,244],[262,256],[276,240],[280,180],[284,112],[298,88],[314,106],[330,88],[350,104],[356,160],[358,246]],9)
  s.paint(c=>{
    const g=c.createLinearGradient(0,20,0,300);g.addColorStop(0,'#a5564a');g.addColorStop(.42,'#8f4037');g.addColorStop(1,'#5d2521');c.fillStyle=g;c.beginPath();c.roundRect(76,18,318,262,18);c.fill()
    // Blood comes in, is filtered in a knot, and runs along the tube to take back what the body needs.
    const blood=curve([[70,60],[112,66],[130,84]]),back=curve([[134,112],[150,140],[208,142],[216,200],[224,276],[290,280],[304,200],[312,140],[384,140],[404,190]])
    tube(c,back,9,'#4c66ad');tube(c,blood,11,'#d23f37');c.fillStyle='#e9c9a4';disc(c,134,96,27);c.fillStyle='#5a2a24';disc(c,134,96,23)
    c.strokeStyle='#e2453c';c.lineWidth=5;c.beginPath();for(let i=0;i<=70;i++){const a=i*.42,r=6+9*Math.abs(Math.sin(i*.31));c.lineTo(132+Math.cos(a)*r,96+Math.sin(a)*r)}c.stroke()
    const pale=`rgb(${mix(214,246,drunk)},${mix(150,232,drunk)},${mix(40,150,drunk)})`
    tube(c,pipe,13,'#e9c9a4');c.strokeStyle='#8c6a4c';c.lineWidth=7;line(c,...pipe);c.strokeStyle=pale;c.lineWidth=mix(3,7,drunk);line(c,...pipe.slice(-20))
    // Water on its way: most turns back early, the rest at the last tube, as the body needs.
    for(let i=0;i<54;i++){
      const k=(time*.09+i/54)%1,[x,y]=along(pipe,k),leaves=i%6?.12+(i*.37%1)*.62:.83+(i/6*.29%1)*.14,stays=i%6===0&&(i/6)%9<drunk*9,since=k-leaves
      if(since<0||stays){c.fillStyle='#9fdcff';disc(c,x+Math.sin(i*9)*1.5,y,2.3)}
      else if(since<.09){const p=along(pipe,leaves),q=since/.09;c.globalAlpha=1-q;c.fillStyle='#9fdcff';disc(c,p[0]+(p[0]>330?1:-1)*q*22,p[1]+q*10,2.3);c.globalAlpha=1}
    }
    // The glass below.
    const h=mix(7,48,drunk);c.fillStyle=pale;c.fillRect(420,300-h,40,h);c.strokeStyle='#d8eef2b0';c.lineWidth=2;c.beginPath();c.moveTo(418,246);c.lineTo(418,301);c.lineTo(462,301);c.lineTo(462,246);c.stroke();tube(c,curve([[358,244],[362,286],[400,262],[434,232],[440,246]]),7,'#e9c9a4')
    knobs(c);label(c,say('much','viel'),36,54);label(c,say('thirst','Durst'),36,276)
    label(c,say('Filter','Filter'),134,46);label(c,say('back to the blood','zurück ins Blut'),476,214,'right')
    c.fillStyle='#0a1215c8';c.beginPath();c.roundRect(76,284,310,30,6);c.fill();words(c,say(`100 ml filtered, ${num(urine(),1)} ml urine a minute`,`100 ml gefiltert, ${num(urine(),1)} ml Urin je Minute`),86,305,{align:'left',size:14,colour:'#ffd166'})
  })
  s.step(past=>{time+=past;return true})
}
