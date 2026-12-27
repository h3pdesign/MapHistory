import {ink,line,num,say,disc,shine} from '../../labs/bench.js'
import {elementOf} from '../elements.js'
import {beaker,blend,bubbles,frame,glass,hex,shape,TAU,top} from './glass.js'
import {F,freed,metals,MOLAR,voltage} from './laws.js'

// Experiments with electric current: taking substances apart with it, and getting it out of two metals.
const tubes={
  water:{name:['Water','Wasser'],color:'#a9d8e6',left:['H₂','#dff4ff',2],right:['O₂','#dff4ff',4],
    told:['Water becomes hydrogen and oxygen, always two parts to one. A little sulphuric acid lets the current through and is not used up.','Aus Wasser werden Wasserstoff und Sauerstoff, immer zwei Teile zu einem. Etwas Schwefelsäure lässt den Strom durch und wird nicht verbraucht.']},
  brine:{name:['Salt water','Salzwasser'],color:'#c4dcd6',left:['H₂','#dff4ff',2],right:['Cl₂','#c9e06a',2],
    told:['Strong salt water gives as much chlorine as hydrogen, and caustic soda remains. This is how chlorine is made for plastics and drinking water. Some of it dissolves, which is left out here.','Starkes Salzwasser gibt ebenso viel Chlor wie Wasserstoff, und Natronlauge bleibt zurück. So wird Chlor für Kunststoffe und Trinkwasser gewonnen. Ein Teil löst sich, das ist hier weggelassen.']},
  copper:{name:['Copper sulphate','Kupfersulfat'],color:'#2f8fe0',left:['Cu',null,2],right:['O₂','#dff4ff',4],
    told:['Here no gas rises on the left. Copper covers the platinum, atom by atom, and oxygen rises on the right. Copper is refined in this way.','Hier steigt links kein Gas auf. Kupfer überzieht das Platin, Atom für Atom, und rechts entsteht Sauerstoff. So wird Kupfer gereinigt.']}
}
const FULL=50 // cm³ in a tube
export function electrolysis(b){
  let id='water',amps=1,seconds=0,carry=0
  const left=bubbles(),right=bubbles(),reset=()=>{seconds=0;left.all.length=right.all.length=0}
  const volume=side=>side[1]?freed(amps,1,side[2])*MOLAR*(charge/amps):0
  let charge=0
  b.choice(say('What is in the glass','Was im Glas ist'),Object.entries(tubes).map(([k,{name}])=>[k,say(...name)]),id,next=>{id=next;charge=0;reset();b.tell(say(...tubes[id].told));draw()})
  b.slider(say('Current','Strom'),{min:.1,max:2,step:.1,value:amps,show:v=>num(v,1)+' A'},v=>{amps=v})
  const time=b.reading(say('Time','Zeit')),electric=b.reading(say('Charge','Ladung')),one=b.reading(say('On the left','Links')),two=b.reading(say('On the right','Rechts'))
  const draw=b.sheet((c,w,h)=>{
    const sheet=frame(c,w,h),{W}=sheet,own=tubes[id],x=W/2,gap=66,top0=56,foot=286,half=17
    top(c,W)
    const amount=[own.left,own.right].map(volume),level=v=>top0+26+Math.min(FULL,v)/FULL*150
    c.fillStyle='#46565b';c.fillRect(x-3,330,6,22);c.beginPath();c.moveTo(x-70,352);c.lineTo(x-50,338);c.lineTo(x+50,338);c.lineTo(x+70,352);c.fill()
    // H-shaped glass: the pushed-out liquid rises in the middle.
    const pushed=(Math.min(FULL,amount[0])+Math.min(FULL,amount[1]))/(2*FULL),mid=190-pushed*118
    const path=()=>{c.beginPath()
      c.moveTo(x-gap-half,foot+26);c.lineTo(x-gap-half,top0+14);c.quadraticCurveTo(x-gap-half,top0,x-gap-5,top0-4);c.lineTo(x-gap-5,top0-26);c.moveTo(x-gap+5,top0-26);c.lineTo(x-gap+5,top0-4);c.quadraticCurveTo(x-gap+half,top0,x-gap+half,top0+14);c.lineTo(x-gap+half,foot-20);c.lineTo(x-9,foot-20);c.lineTo(x-9,84);c.quadraticCurveTo(x-34,78,x-34,40);c.moveTo(x+34,40);c.quadraticCurveTo(x+34,78,x+9,84);c.lineTo(x+9,foot-20);c.lineTo(x+gap-half,foot-20);c.lineTo(x+gap-half,top0+14);c.quadraticCurveTo(x+gap-half,top0,x+gap-5,top0-4);c.lineTo(x+gap-5,top0-26);c.moveTo(x+gap+5,top0-26);c.lineTo(x+gap+5,top0-4);c.quadraticCurveTo(x+gap+half,top0,x+gap+half,top0+14);c.lineTo(x+gap+half,foot+26)
      c.moveTo(x-gap-half,foot+26);c.lineTo(x+gap+half,foot+26)}
    const used=id==='copper'?Math.min(.55,charge/9000):0,liquid=blend(own.color,'#b9d6de',used)
    c.save();c.globalAlpha=.5;c.fillStyle=liquid
    c.fillRect(x-gap-half+2,foot-20,2*(gap+half)-4,44)
    for(const [s,v] of [[-1,amount[0]],[1,amount[1]]])c.fillRect(x+s*gap-half+2,level(v),2*half-4,foot-20-level(v))
    c.fillRect(x-8,mid,16,foot-20-mid);c.restore()
    for(const [s,side,v] of [[-1,own.left,amount[0]],[1,own.right,amount[1]]]){
      if(side[1]&&v>0){c.fillStyle=side[1]+(side[0]==='Cl₂'?'80':'28');c.fillRect(x+s*gap-half+2,top0+2,2*half-4,level(v)-top0-2)}
      c.fillStyle='#c9d2d5';c.fillRect(x+s*gap-7,foot-62,14,46);c.strokeStyle='#c9d2d5';c.lineWidth=2.4;line(c,[x+s*gap,foot-16],[x+s*gap,foot+40])
      if(!side[1]&&charge){const d=Math.min(8,1+charge/1100);c.fillStyle='#c8743f';c.beginPath();c.roundRect(x+s*gap-7-d,foot-62-d*.6,14+2*d,46+d,4);c.fill()}
      // stopcock
      c.fillStyle='#e7edee';c.fillRect(x+s*gap-13,top0-17,26,6)
    }
    left.draw(c);right.draw(c);glass(c,path)
    c.strokeStyle='#cfe6ea90';c.lineWidth=1
    for(const s of [-1,1])for(let i=0;i<=5;i++){const y=top0+26+i*30;line(c,[x+s*(gap+half),y],[x+s*(gap+half+8),y]);if(i)sheet.words(String(i*10),x+s*(gap+half+12),y+4,{align:s<0?'right':'left',big:.85})}
    sheet.words('cm³',x+gap+half+12,top0+30,{big:.85})
    // wires to the battery
    c.lineWidth=3;c.strokeStyle='#4b9be0';c.beginPath();c.moveTo(x-gap,foot+40);c.bezierCurveTo(x-gap,376,x-150,384,x-178,372);c.stroke();c.strokeStyle='#e2574c';c.beginPath();c.moveTo(x+gap,foot+40);c.bezierCurveTo(x+gap,376,x+150,384,x+178,372);c.stroke()
    sheet.words('−',x-gap-30,foot+20,{align:'center',color:'#7cbcf2',bold:true,big:1.5});sheet.words('+',x+gap+30,foot+20,{align:'center',color:'#ff8a7e',bold:true,big:1.5})
    sheet.words(own.left[0],x-gap,22,{align:'center',color:ink.text,bold:true,big:1.15});sheet.words(own.right[0],x+gap,22,{align:'center',color:ink.text,bold:true,big:1.15})
    time(say(`${num(seconds/60)} min`,`${num(seconds/60)} min`));electric(num(charge)+' C')
    one(own.left[1]?`${num(amount[0],1)} cm³ ${own.left[0]}`:`${num(freed(1,charge,2)*63.546,2)} g Cu`);two(`${num(amount[1],1)} cm³ ${own.right[0]}`)
  })
  const run=b.clock(dt=>{
    const own=tubes[id],full=()=>[own.left,own.right].some(side=>volume(side)>=FULL)
    // A second on the screen is a minute at the apparatus.
    if(!full()){
      seconds+=dt*60;charge+=dt*60*amps;carry+=dt*amps*26
      while(carry>1){carry--;const x=draw.canvas.clientWidth/draw.canvas.clientHeight*200,at=()=>7*(Math.random()*2-1)
        if(own.left[1])left.add(x-66+at(),224+Math.random()*44);if(Math.random()<own.left[2]/own.right[2]||!own.left[1])right.add(x+66+at(),224+Math.random()*44)}
      if(full())b.tell(say('A tube is full. Empty the tubes to go on.','Ein Rohr ist voll. Leeren Sie die Rohre, um fortzufahren.'))
    }
    left.move(dt,82+Math.min(FULL,volume(own.left))*3);right.move(dt,82+Math.min(FULL,volume(own.right))*3);draw()
  })
  b.button(say('Empty the tubes','Rohre leeren'),()=>{charge=0;reset();b.tell(say(...tubes[id].told));draw()})
  b.tell(say(...tubes[id].told))
}

export function cell(b){
  const signs=Object.keys(metals),name=s=>say(...elementOf(s).name)
  let one='Zn',two='Cu',rich=0,t=0,drift=0,worn=0
  const swap=(which,next)=>{if(which)two=next;else one=next;worn=0;told();draw()}
  const pick=(which,words,value)=>b.choice(words,signs.map(s=>[s,s]),value,next=>swap(which,next))
  const left=pick(0,say('Metal on the left','Metall links'),one),right=pick(1,say('Metal on the right','Metall rechts'),two)
  b.slider(say('Ions around the nobler metal','Ionen um das edlere Metall'),{min:-6,max:0,step:1,value:0,show:v=>v?`10${'⁻'+'⁰¹²³⁴⁵⁶'[-v]} mol/l`:'1 mol/l'},v=>{rich=v;draw()})
  const base=()=>metals[one][0]<=metals[two][0]?one:two,noble=()=>base()===one?two:one,volts=()=>one===two?0:voltage(base(),noble(),1,10**rich)
  const value=b.reading(say('Voltage','Spannung')),gives=b.reading(say('Gives electrons','Gibt Elektronen ab')),takes=b.reading(say('Its ions take them','Seine Ionen nehmen sie'))
  const told=()=>b.tell(one===two?say('The same metal on both sides: no voltage. It takes two that hold their electrons with different strength.','Auf beiden Seiten dasselbe Metall: keine Spannung. Es braucht zwei, die ihre Elektronen verschieden fest halten.')
    :one==='Zn'&&two==='Cu'?say('Daniell’s cell of 1836. The zinc dissolves and leaves its electrons behind, which run through the wire to the copper. It fed the first telegraphs.','Daniells Element von 1836. Das Zink löst sich auf und lässt seine Elektronen zurück, die durch den Draht zum Kupfer laufen. Es speiste die ersten Telegrafen.')
    :say(`${name(base())} is less noble than ${name(noble()).toLowerCase()}, so it dissolves and gives up electrons. The further apart two metals stand in the row, the higher the voltage.`,`${name(base())} ist unedler als ${name(noble())}, löst sich deshalb auf und gibt Elektronen ab. Je weiter zwei Metalle in der Reihe auseinanderstehen, desto höher die Spannung.`))
  const draw=b.sheet((c,w,h)=>{
    const sheet=frame(c,w,h),{W}=sheet,d=Math.min(150,W*.25),x=W/2,v=volts(),sides=[[one,x-d],[two,x+d]]
    top(c,W)
    // the salt bridge
    c.save();c.lineCap='round';for(const [wide,color] of [[24,'#cfe6eaa0'],[20,'#203036'],[20,'#e8ecd050']]){c.strokeStyle=color;c.lineWidth=wide;c.beginPath();c.moveTo(x-d+42,262);c.lineTo(x-d+42,196);c.quadraticCurveTo(x-d+42,166,x-d+72,166);c.lineTo(x+d-72,166);c.quadraticCurveTo(x+d-42,166,x+d-42,196);c.lineTo(x+d-42,262);c.stroke()}c.restore()
    sheet.words(say('salt bridge','Salzbrücke'),x,171,{align:'center'})
    sides.forEach(([s,at],side)=>{
      const [, ,metal,water]=metals[s],rod=at+(side?22:-22),k=one===two?0:s===base()?-1:1,thick=20+k*Math.min(9,worn*(v>0?1:0)),pale=s===noble()&&one!==two?-rich*.13:0
      const m=c.createLinearGradient(rod-12,0,rod+16,0);m.addColorStop(0,blend(metal,'#ffffff',.35));m.addColorStop(1,blend(metal,'#101618',.3));c.fillStyle=m
      c.beginPath();c.roundRect(rod-thick/2,130,thick,176,2);c.fill()
      if(k>0&&worn>.4){c.fillStyle=blend(metal,'#ffffff',.18);for(let i=0;i<Math.min(46,worn*7);i++){const a=i*2.4;disc(c,rod+Math.cos(a)*thick*.55,232+(i*37%70),2.6)}}
      beaker(c,at,352,138,150,{color:blend(water,'#dfeef0',pale),level:.8,opacity:.42})
      sheet.words(`${name(s)}`,at,384,{align:'center',color:ink.text,bold:true});sheet.words((metals[s][0]>0?'+':'')+num(metals[s][0],2).replace('-','−')+' V',at-(side?22:-22),334,{align:'center',big:.9})
    })
    // wires, meter and lamp
    c.lineWidth=3;c.strokeStyle='#b98a4a';const path=[[x-d-22,132],[x-d-22,64],[x+d+22,64],[x+d+22,132]];shape(c,path);c.stroke()
    c.fillStyle='#e9eeea';c.strokeStyle='#55666b';c.lineWidth=4;c.beginPath();c.arc(x,66,47,0,TAU);c.fill();c.stroke()
    c.strokeStyle='#33464b';c.lineWidth=1.4;for(let i=0;i<=8;i++){const a=(-150+i*15)*Math.PI/180;line(c,[x+Math.cos(a)*35,74+Math.sin(a)*35],[x+Math.cos(a)*40,74+Math.sin(a)*40])}
    const a=(-90+(one===base()?1:-1)*Math.min(60,v/3.5*60))*Math.PI/180;c.strokeStyle='#d23b30';c.lineWidth=2.4;line(c,[x,82],[x+Math.cos(a)*42,82+Math.sin(a)*42]);c.fillStyle='#33464b';disc(c,x,82,4)
    sheet.words('V',x,104,{align:'center',color:'#33464b',bold:true})
    if(v>0){
      const from=one===base()?0:1,long=2*d+44,at=k=>{const q=k*(136+long);return q<68?[x-d-22,132-q]:q<68+long?[x-d-22+q-68,64]:[x+d+22,64+q-68-long]}
      for(let i=0;i<14;i++){const k=(i/14+drift)%1,[px,py]=at(from?1-k:k);if(Math.abs(px-x)<50&&py<120)continue;shine(c,px,py,9,'#ffe27a');c.fillStyle='#fff3b8';disc(c,px,py,3)}
    }
    value(num(v,2)+' V');gives(v?name(base()):'–');takes(v?name(noble()):'–')
  })
  b.clock(dt=>{t+=dt;const v=volts();drift=(drift+dt*.07*v)%1;worn=Math.min(9,worn+dt*.12*v);draw()});told()
}
