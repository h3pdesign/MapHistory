import {disc,ink,line,num,say} from '../../labs/bench.js'
import {beaker,blend,bubbles,burner,diagram,flame,frame,glass,shape,TAU,top} from './glass.js'
import {boil,holds,massFrom,massOf,molesOf,salts,share,splitting,volumeOf} from './laws.js'

// Experiments that part and join substances: distilling, growing crystals, and an equilibrium that can be pushed.
export function distil(b){
  let plates=3,start=12,x,left,got,pure,t=0
  const drops=[],steam=bubbles(80)
  const reset=()=>{x=molesOf(massFrom(start));left=100;got=0;pure=0;drops.length=0;told()}
  /** What leaves the column when each plate boils the liquid once more. */
  const head=()=>{let y=x;for(let i=0;i<plates;i++)y=boil(y).vapour;return y}
  const told=()=>b.tell(plates<3?say('A single boiling makes brandy out of wine, not more. That is what the pot stills of the Middle Ages did.','Ein einziges Sieden macht aus Wein Branntwein, mehr nicht. So arbeiteten die Brennblasen des Mittelalters.')
    :plates<12?say('In the column the vapour condenses and boils again on every plate, and each time it holds more alcohol. The steps in the diagram are the plates.','In der Kolonne schlägt sich der Dampf auf jedem Boden nieder und siedet neu, jedes Mal mit mehr Alkohol. Die Stufen im Diagramm sind die Böden.')
    :say('However many plates: it stops close to 97 per cent. There the vapour holds just as much alcohol as the liquid, and distilling parts them no further.','Mit noch so vielen Böden: Bei rund 97 Prozent ist Schluss. Dort enthält der Dampf ebenso viel Alkohol wie die Flüssigkeit, und Destillieren trennt sie nicht weiter.'))
  b.slider(say('Plates in the column','Böden der Kolonne'),{min:1,max:25,value:plates},v=>{plates=v;told();draw()})
  b.slider(say('Alcohol at the start','Alkohol am Anfang'),{min:4,max:60,value:start,show:v=>num(v)+' % vol.'},v=>{start=v;reset();draw()})
  const pot=b.reading(say('In the flask','Im Kolben')),up=b.reading(say('At the top','Am Kopf')),now=b.reading(say('Dripping now','Tropft jetzt')),all=b.reading(say('Collected','Gesammelt'))
  const draw=b.sheet((c,w,h)=>{
    const sheet=frame(c,w,h),{W}=sheet,narrow=W<640,cx=narrow?92:W*.16+30,y=head(),dx=narrow?W-196:Math.max(cx+330,W*.58),end=narrow?W-88:cx+240
    top(c,W)
    // burner and flask
    c.save();c.translate(cx,352);c.scale(.62,.62);burner(c,0,0);flame(c,0,-94,44,t,'#4a8dff',.4);c.restore()
    const ball=236,r=46,level=.1+.75*left/100,cut=ball+r-2*r*level
    c.save();c.beginPath();c.arc(cx,ball,r-2,0,TAU);c.clip();c.fillStyle='#e8c98a80';c.fillRect(cx-r,cut,2*r,2*r);c.restore();steam.draw(c)
    c.strokeStyle='#65767b';c.lineWidth=3;line(c,[cx-58,ball+r-2],[cx+58,ball+r-2]);line(c,[cx-50,ball+r],[cx-56,352]);line(c,[cx+50,ball+r],[cx+56,352])
    // column with plates, head with thermometer, cooler
    const low=ball-r+3,high=64
    c.fillStyle='#ffffff10';c.fillRect(cx-13,high,26,low-high)
    for(let i=0;i<plates;i++){const py=low-6-(i+.5)*(low-high-22)/plates;c.strokeStyle='#cfe6ea90';c.lineWidth=plates>12?1:1.8;line(c,[cx-12,py],[cx+12,py])}
    const ex=end,ey=narrow?236:222
    glass(c,()=>{c.beginPath();c.arc(cx,ball,r,-Math.PI/2+.3,1.5*Math.PI-.3);c.lineTo(cx-13,high-22);c.moveTo(cx+13,low+2);c.lineTo(cx+13,high+12);c.lineTo(ex-3,ey+4);c.moveTo(cx+13,high-22);c.lineTo(cx+13,high-3);c.lineTo(ex+3,ey-6)})
    const along=(k,o=0)=>{const x0=cx+16,y0=high+5,n=Math.hypot(ex-x0,ey-y0);return [x0+(ex-x0)*k-(ey-y0)/n*o,y0+(ey-y0)*k+(ex-x0)/n*o]}
    c.fillStyle='#4fa9d833';shape(c,[along(.25,-15),along(.85,-15),along(.85,15),along(.25,15)],true);c.fill();glass(c,()=>shape(c,[along(.25,-15),along(.85,-15),along(.85,15),along(.25,15)],true))
    c.fillStyle='#e5ecec';c.fillRect(cx-2.5,high-46,5,56);c.fillStyle='#e2473c';disc(c,cx,high+10,5);c.fillRect(cx-1.2,high-26,2.4,36)
    beaker(c,ex+2,352,74,84,{color:'#dfeef2',level:got/60,opacity:.5})
    c.fillStyle='#e6f5fa';for(const d of drops)disc(c,ex+1,d,2.6)
    // the diagram: vapour against liquid
    const box=narrow?{x:W-172,y:28,w:150,h:128}:{x:dx,y:44,w:Math.min(W-dx-34,330),h:258}
    const {X,Y}=diagram(c,sheet,{...box,from:0,to:1,bottom:0,upto:1,...(narrow?{}:{across:say('alcohol in the liquid, share of particles','Alkohol in der Flüssigkeit, Anteil der Teilchen'),ticks:[[0,'0'],[.5,'50 %'],[1,'100 %']],steps:[[.5,'50'],[1,'100']]}),up:say('alcohol in the vapour','Alkohol im Dampf')})
    c.strokeStyle='#8fa5a888';c.lineWidth=1.2;line(c,[X(0),Y(0)],[X(1),Y(1)]);c.strokeStyle='#5cc8ff';c.lineWidth=2.4;shape(c,curve.map(([a,q])=>[X(a),Y(q)]));c.stroke()
    c.strokeStyle='#ffd166';c.lineWidth=1.6;const steps=[[X(x),Y(x)]];let a=x;for(let i=0;i<plates;i++){const q=boil(a).vapour;steps.push([X(a),Y(q)],[X(q),Y(q)]);a=q}shape(c,steps);c.stroke();c.fillStyle='#ffd166';disc(c,X(a),Y(a),4)
    const strong=volumeOf(massOf(y))
    pot(num(boil(x).t,1)+' °C');up(num(boil(y).t,1)+' °C');now(num(strong,1)+' % vol.');all(got>.05?num(volumeOf(massOf(pure/got)),1)+' % vol.':'–')
  })
  const curve=[...Array(61)].map((_,i)=>[i/60,boil(i/60).vapour])
  let drip=0
  const run=b.clock(dt=>{
    t+=dt
    if(left>42&&x>.002){
      const y=head(),d=dt*1.6;x=Math.max(0,(x*left-y*d)/(left-d));left-=d;got+=d;pure+=y*d
      if(Math.random()<dt*22)steam.add((draw.canvas.clientWidth/draw.canvas.clientHeight*400<640?92:draw.canvas.clientWidth/draw.canvas.clientHeight*64+30)+Math.random()*50-25,272)
      if((drip+=dt)>.4){drip=0;drops.push(250)}
    }
    steam.move(dt,250-left*.35);for(let i=drops.length;i--;)if((drops[i]+=dt*190)>346-got*1.2)drops.splice(i,1)
    draw()
  })
  b.button(say('Fill anew','Neu füllen'),()=>{reset();draw()});reset()
}

const looks={vitriol:[['Copper sulphate','Kupfersulfat'],'#2a7fe0','#3f9df0'],alum:[['Alum','Alaun'],'#e9f2f5','#dbeaf0'],nitre:[['Saltpetre','Salpeter'],'#f3f1ea','#e6ecec'],salt:[['Table salt','Kochsalz'],'#ffffff','#e9eef0']}
export function crystals(b){
  let id='vitriol',warm=80,grams=70,rate=0,grown=[],solid=0
  const told=()=>{
    const over=grams-holds(id,warm)
    b.tell(id==='salt'?say('Hot water holds hardly more table salt than cold. Cooling yields next to nothing, so salt is won by letting the sea dry up.','Heißes Wasser löst kaum mehr Kochsalz als kaltes. Abkühlen bringt fast nichts, deshalb gewinnt man Salz, indem man Meerwasser verdunsten lässt.')
      :over<=0?say('Everything is dissolved. Let it cool: the water can hold less and less of the salt.','Alles ist gelöst. Lassen Sie es abkühlen: Das Wasser kann immer weniger Salz halten.')
      :grown.length>24?say('Cooled fast, the salt has no time and falls out as many small crystals.','Rasch gekühlt hat das Salz keine Zeit und fällt in vielen kleinen Kristallen aus.')
      :say('Cooled slowly, the particles find their places on a few crystals, which grow large and even.','Langsam gekühlt finden die Teilchen ihren Platz an wenigen Kristallen, die groß und ebenmäßig werden.'))
  }
  b.choice(say('Salt','Salz'),Object.entries(looks).map(([k,[name]])=>[k,say(...name)]),id,next=>{id=next;grams=Math.round(Math.min(140,holds(id,70)*.98));dose.value=grams;warm=80;heat.value=80;rate=0;grown=[];told();draw()})
  const dose=b.slider(say('Salt in 100 g of water','Salz in 100 g Wasser'),{min:2,max:140,value:grams,show:v=>num(v)+' g'},v=>{grams=v;settle(30);told();draw()})
  const heat=b.slider(say('Temperature','Temperatur'),{min:0,max:100,value:warm,show:v=>num(v)+' °C'},v=>{rate=0;const fast=Math.abs(v-warm);warm=v;settle(fast*4);told();draw()})
  const dissolved=b.reading(say('Dissolved','Gelöst')),fallen=b.reading(say('As crystals','Als Kristalle')),most=b.reading(say('The water can hold','Das Wasser fasst'))
  /** Crystals take up what is too much. Fast cooling starts many, slow cooling few. */
  function settle(speed){
    solid=Math.max(0,grams-holds(id,warm))
    if(solid<=.05){grown=[];return}
    const want=Math.min(70,speed>10?20+speed*.5:5)
    while(grown.length<want){const i=grown.length;grown.push({x:(i*.618+.13)%1,layer:(i*.37)%1,a:(i*2.4)%TAU,s:.7+(i*.77%1)*.6})}
  }
  const crystal=(c,own,size,color)=>{
    const face=(points,k)=>{shape(c,points.map(([x,y])=>[x*size,y*size]),true);c.fillStyle=k>0?blend(color,'#ffffff',k):blend(color,'#0b2a45',-k);c.fill();c.strokeStyle='#ffffff55';c.lineWidth=.8;c.stroke()}
    c.globalAlpha=.92
    if(own==='vitriol'){face([[-1,.1],[-.5,-.6],[.35,-.75],[.1,.1]],.28);face([[.1,.1],[.35,-.75],[1,-.2],[.75,.5]],-.18);face([[-1,.1],[.1,.1],[.75,.5],[-.45,.62]],0)}
    if(own==='alum'){face([[0,-1],[-.85,.1],[-.15,.3]],.3);face([[0,-1],[-.15,.3],[.9,0]],-.1);face([[0,.9],[-.85,.1],[-.15,.3]],-.14);face([[0,.9],[-.15,.3],[.9,0]],-.3)}
    if(own==='nitre'){face([[-1.7,-.15],[1.5,-.25],[1.75,0],[-1.45,.08]],.2);face([[-1.45,.08],[1.75,0],[1.5,.25],[-1.7,.2]],-.16)}
    if(own==='salt'){face([[-.7,-.3],[0,-.62],[.7,-.3],[0,0]],.3);face([[-.7,-.3],[0,0],[0,.72],[-.7,.42]],-.06);face([[0,0],[.7,-.3],[.7,.42],[0,.72]],-.24)}
    c.globalAlpha=1
  }
  const draw=b.sheet((c,w,h)=>{
    const sheet=frame(c,w,h),{W}=sheet,[,color,water]=looks[id],narrow=W<620,wide=narrow?W*.42:Math.min(300,W*.36),x=narrow?wide/2+18:W*.26,can=holds(id,warm),loose=Math.min(grams,can)
    top(c,W)
    const glow=Math.max(0,(warm-30)/70);c.fillStyle='#4d5c61';c.beginPath();c.roundRect(x-wide*.55,346,wide*1.1,13,4);c.fill();c.fillStyle=blend('#5d6b70','#ff7a3c',rate>0?1:glow*.4);c.fillRect(x-wide*.5,346,wide,3.5)
    c.save();c.beginPath();c.rect(x-wide/2+5,120,wide-10,222);c.clip()
    const size=grown.length?Math.min(58,Math.cbrt(solid/grown.length)*17*Math.min(1.2,wide/250)):0
    for(const own of [...grown].sort((p,q)=>p.layer-q.layer)){const s=size*own.s;c.save();c.translate(x+(own.x-.5)*(wide-20-s),338-s*.6-(grown.length>24?own.layer*Math.min(44,solid*.45):own.layer*12));c.rotate(id==='nitre'?(own.a-Math.PI)*.2:(own.a-Math.PI)*.12);crystal(c,id,s,color);c.restore()}
    c.restore()
    beaker(c,x,346,wide,216,{color:water,level:.82,opacity:id==='vitriol'?.16+.5*Math.min(1,loose/90):.2})
    c.fillStyle='#e5ecec';c.fillRect(x+wide*.3,84,6,190);c.fillStyle='#e2473c';disc(c,x+wide*.3+3,276,6);c.fillRect(x+wide*.3+1.6,268-warm*1.55,2.8,warm*1.55+6);sheet.words(num(warm)+' °C',x+wide*.3+3,74,{align:'center',color:ink.text,bold:true})
    const left=narrow?x+wide/2+48:Math.max(W*.52,x+wide/2+70),{X,Y}=diagram(c,sheet,{x:left,y:54,w:W-left-26,h:narrow?220:244,from:0,to:100,bottom:0,upto:160,up:say('g of salt in 100 g of water','g Salz in 100 g Wasser'),across:'°C',ticks:[[0,'0'],[50,'50'],[100,'100']],steps:[[50,'50'],[100,'100'],[150,'150']]})
    c.save();c.beginPath();c.rect(left,54,W-left-26,244);c.clip()
    for(const own of Object.keys(salts)){c.strokeStyle=own===id?'#5cc8ff':'#6f858a88';c.lineWidth=own===id?2.8:1.3;shape(c,[...Array(41)].map((_,i)=>[X(i*2.5),Y(holds(own,i*2.5))]));c.stroke()}
    c.restore();c.setLineDash([4,4]);c.strokeStyle='#ffd16690';c.lineWidth=1.4;line(c,[X(warm),Y(grams)],[X(warm),Y(loose)]);c.setLineDash([]);c.fillStyle='#ffd166';disc(c,X(warm),Y(loose),5);c.strokeStyle='#ffd166';c.beginPath();c.arc(X(warm),Y(grams),5,0,TAU);c.stroke()
    dissolved(num(loose,1)+' g');fallen(num(solid,1)+' g');most(num(can,1)+' g')
  })
  const go=(v,speed)=>()=>{rate=v;grown=speed?[]:grown;pace=speed}
  let pace=0
  b.button(say('Cool slowly','Langsam abkühlen'),go(-7,1));b.button(say('Cool fast','Rasch abkühlen'),go(-55,90));b.button(say('Heat','Erhitzen'),go(30,0))
  b.clock(dt=>{if(!rate)return;warm=Math.max(5,Math.min(95,warm+rate*dt));heat.value=warm;settle(rate<0?pace:0);if(warm===5||warm===95)rate=0;told();draw()},{button:false})
  settle(0);told()
}

export function balance(b){
  // Nitrogen dioxide in a syringe. n counts the double molecules as if none were split.
  const n=.0024,wide=300
  let celsius=25,ml=60,shown=60,split=share(n,.06,298.15),pushed=0
  const kelvin=()=>celsius+273.15,goal=()=>share(n,shown/1000,kelvin())
  const dots=[...Array(46)].map((_,i)=>({x:Math.random(),y:Math.random(),a:i*2.4,vx:Math.cos(i*2.4),vy:Math.sin(i*2.4)}))
  const plunger=b.slider(say('Room in the syringe','Raum in der Spritze'),{min:20,max:100,value:ml,show:v=>num(v)+' cm³'},v=>{pushed=v<ml?1:-1;ml=v;told()})
  b.slider(say('Temperature of the bath','Temperatur des Bades'),{min:-5,max:100,value:celsius,show:v=>num(v)+' °C'},v=>{celsius=v;pushed=0;told()})
  const brown=b.reading(say('Split into NO₂','In NO₂ gespalten')),press=b.reading(say('Pressure','Druck')),constant=b.reading(say('Constant K','Konstante K'))
  const told=()=>b.tell(pushed>0?say('Pressed together, the gas first grows darker, then paler: pairs form, for they need less room. Le Chatelier’s rule of 1884: a system gives way to the push.','Zusammengedrückt wird das Gas erst dunkler, dann blasser: Es bilden sich Paare, denn sie brauchen weniger Platz. Le Chateliers Regel von 1884: Ein System weicht dem Zwang aus.')
    :pushed<0?say('With more room the pairs fall apart again. The colour first grows paler, then a little darker.','Mit mehr Raum zerfallen die Paare wieder. Die Farbe wird erst blasser, dann etwas dunkler.')
    :celsius>55?say('Heat splits the pairs, since that takes energy. The brown of the single molecules grows deep.','Wärme spaltet die Paare, denn das kostet Energie. Das Braun der Einzelnen wird tief.')
    :celsius<8?say('In the cold almost all molecules stay in pairs, and the gas grows pale.','In der Kälte bleiben fast alle Moleküle gepaart, und das Gas wird blass.')
    :say('Two gases in one: brown NO₂ and pairs of it, N₂O₄, without colour. They change into each other all the time, and their shares still stay the same.','Zwei Gase in einem: braunes NO₂ und seine Paare, farbloses N₂O₄. Sie verwandeln sich ständig ineinander, und doch bleiben ihre Anteile gleich.'))
  b.button(say('Press quickly','Rasch drücken'),()=>{ml=25;plunger.value=25;pushed=1;told()});b.button(say('Pull quickly','Rasch ziehen'),()=>{ml=95;plunger.value=95;pushed=-1;told()})
  const draw=b.sheet((c,w,h)=>{
    const sheet=frame(c,w,h),{W}=sheet,long=Math.min(wide*1.5,W*.66),x=W/2-long*.62,y=150,r=54,end=x+20+shown/100*(long-20),none=2*n*split/(shown/1000)
    top(c,W)
    const bath=celsius>25?blend('#6fb7cf','#e88a5c',(celsius-25)/75):blend('#6fb7cf','#cfeaff',(25-celsius)/30)
    beaker(c,W/2,352,Math.min(W-24,long*1.55),290,{color:bath,level:.93,opacity:.2})
    // the gas, as dark as the share of brown molecules makes it
    const g=c.createLinearGradient(0,y-r,0,y+r),alpha=1-Math.exp(-none*21),tone=v=>`rgba(${v},${v*.42|0},${v*.12|0},${.06+.9*alpha})`;g.addColorStop(0,tone(150));g.addColorStop(.45,tone(205));g.addColorStop(1,tone(120))
    c.fillStyle='#e9f1ee2a';c.fillRect(x+20,y-r,end-x-20,2*r);c.fillStyle=g;c.fillRect(x+20,y-r+2,end-x-20,2*r-4)
    const singles=Math.round(dots.length*2*split/(1+split))
    dots.forEach((d,i)=>{const px=x+29+d.x*(end-x-38),py=y-r+11+d.y*(2*r-22);if(i<singles){c.fillStyle='#ffb27a';disc(c,px,py,4.4)}else{c.fillStyle='#eaf3f4';const q=Math.cos(d.a)*4,s=Math.sin(d.a)*4;disc(c,px-q,py-s,4.4);disc(c,px+q,py+s,4.4)}})
    c.fillStyle='#d7dfe1';c.fillRect(end,y-r+3,12,2*r-6);c.fillStyle='#27343a';c.fillRect(end+2,y-r+2,4,2*r-4);c.fillStyle='#c4ced1';c.fillRect(end+12,y-7,long*.55,14);c.fillRect(end+12+long*.55,y-30,9,60)
    glass(c,()=>{c.beginPath();c.moveTo(x+long+16,y-r);c.lineTo(x+20,y-r);c.lineTo(x+14,y-9);c.lineTo(x-14,y-5);c.moveTo(x-14,y+5);c.lineTo(x+14,y+9);c.lineTo(x+20,y+r);c.lineTo(x+long+16,y+r);c.moveTo(x+long+10,y-r-12);c.lineTo(x+long+10,y-r);c.moveTo(x+long+10,y+r);c.lineTo(x+long+10,y+r+12)})
    c.fillStyle='#8f3d2f';c.fillRect(x-22,y-8,10,16);c.strokeStyle='#e6f1f2b0';c.lineWidth=1;for(let i=0;i<=10;i++)line(c,[x+20+i*(long-20)/10,y+r],[x+20+i*(long-20)/10,y+r-(i%5?6:11)])
    sheet.words('N₂O₄  ⇌  2 NO₂',W/2,262,{align:'center',color:ink.text,bold:true,big:1.25})
    // two bars for the shares
    const bw=Math.min(300,W*.6),bx=W/2-bw/2;c.fillStyle='#dfe9ea';c.fillRect(bx,280,bw,14);c.fillStyle='#d9793a';c.fillRect(bx+bw*(1-split),280,bw*split,14)
    sheet.words(say('in pairs ','gepaart ')+num((1-split)*100)+' %',bx,314);sheet.words(say('single ','einzeln ')+num(split*100)+' %',bx+bw,314,{align:'right'})
    brown(num(split*100,1)+' %');press(num(n*(1+split)*.083145*kelvin()/(shown/1000),2)+' bar');constant(num(splitting(kelvin()),splitting(kelvin())<.1?3:2)+' bar')
  })
  b.clock(dt=>{
    shown+=(ml-shown)*Math.min(1,dt*9);split+=(goal()-split)*Math.min(1,dt*1.1)
    const v=.16*Math.sqrt(kelvin()/298);for(const d of dots){d.x+=d.vx*v*dt*60/Math.max(30,shown);d.y+=d.vy*v*dt*1.5;d.a+=dt*2;if(d.x<0||d.x>1){d.vx*=-1;d.x=Math.max(0,Math.min(1,d.x))}if(d.y<0||d.y>1){d.vy*=-1;d.y=Math.max(0,Math.min(1,d.y))}}
    draw()
  },{button:false});told()
}
