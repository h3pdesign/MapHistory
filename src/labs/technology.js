import {arrow,disc,ink,line,num,say} from './bench.js'

/** The pulleys of the Greek crane. */
export function pulley(b){
  let ropes=3,load=500,pulled=0,way=1
  const redraw=b.sheet((c,w,h)=>{
    const x=w*.42,top=h*.12,MAX=h*.36,lift=pulled/ropes,low=h*.7-lift,wheels=Math.ceil(ropes/2),r=Math.min(15,w*.026),span=r*2.5
    for(const [wide,colour] of [[13,'#5b3d1f'],[8,'#8a6237'],[2.5,'#b98a55']]){c.strokeStyle=colour;c.lineWidth=wide;line(c,[w*.12,h*.96],[x+20,top-14]);line(c,[w*.2,h*.96],[x+20,top-14])}
    c.fillStyle='#8a6237';c.fillRect(x-span*wheels/2-12,top-14,span*wheels+40,13)
    // Strands between the upper and the lower block
    c.strokeStyle=ink.sun;c.lineWidth=2.2
    const left=x-(ropes-1)*r;for(let i=0;i<ropes;i++)line(c,[left+i*r*2,top+r],[left+i*r*2,low-r])
    const end=left+(ropes-1)*r*2+(ropes%2||ropes===1?2*r:2*r)
    line(c,[end,top+r],[end+w*.16,h*.62+pulled*.12])
    c.fillStyle='#c98b4e';const odd=ropes%2;for(let i=0;i<Math.ceil(ropes/2);i++)disc(c,left+(odd?1:3)*r+i*4*r,top+r,r);for(let i=0;i<Math.floor(ropes/2);i++)disc(c,left+(odd?3:1)*r+i*4*r,low-r,r)
    // The block that holds the lower wheels, and the end of the rope tied to it or to the beam
    c.fillStyle='#8a6237';c.fillRect(left-6,low-3,(ropes-1)*r*2+12,7);c.strokeStyle=ink.sun;if(odd)line(c,[left,low-r],[left,low]);else line(c,[left,top-4],[left,top+r])
    const s=26+load/2500*44;c.strokeStyle=ink.line;c.lineWidth=4;line(c,[x,low],[x,low+16]);const stone=c.createLinearGradient(x-s/2,low+16,x+s/2,low+16+s*.8);stone.addColorStop(0,'#dcd7ca');stone.addColorStop(1,'#8d887b');c.fillStyle=stone;c.beginPath();c.roundRect(x-s/2,low+16,s,s*.8,3);c.fill();c.fillStyle='#0e191d';c.textAlign='center';c.textBaseline='middle';c.fillText(num(load),x,low+16+s*.4)
    c.strokeStyle=ink.warm;c.lineWidth=2.5;const long=18+load/ropes/1000*w*.14;arrow(c,end+w*.16,h*.62+pulled*.12,end+w*.16+long*.75,h*.62+pulled*.12+long*.66);c.fillStyle=ink.warm;c.textAlign='left';c.fillText(num(load/ropes)+' kg',Math.min(w-70,end+w*.16+long*.75+8),h*.62+pulled*.12+long*.66)
    c.textBaseline='alphabetic';c.fillStyle=ink.soft;const sx=w-150>end+w*.05?w-150:end+20;c.fillText(say('Rope pulled in: ','Eingezogenes Seil: ')+num(pulled/MAX*3*ropes,1)+' m',sx-10,22,w-sx);c.fillText(say('Load raised: ','Last gehoben: ')+num(pulled/MAX*3,1)+' m',sx-10,42,w-sx)
    redraw.max=MAX
  })
  const force=b.reading(say('Pull: load ÷ strands','Zug: Last ÷ Stränge')),men=b.reading(say('Men who pull with 50 kg each','Männer, die je 50 kg ziehen')),rope=b.reading(say('Rope for one metre of height','Seil für einen Meter Höhe'))
  const show=()=>{force(num(load/ropes)+' kg');men(num(Math.ceil(load/ropes/50)));rope(num(ropes)+' m');redraw()}
  b.slider(say('Strands that carry the load','Tragende Seilstränge'),{min:1,max:5,value:ropes},v=>{ropes=v;pulled=0;show()})
  b.slider(say('Load','Last'),{min:100,max:2500,step:100,value:load,show:v=>num(v)+' kg'},v=>{load=v;show()})
  b.clock(past=>{pulled+=way*past*26;const max=(redraw.max||90)*.95;if(pulled>max){pulled=max;way=-1.6}if(pulled<0){pulled=0;way=1}redraw()})
  b.tell(say('Nothing is given away: with three strands a third of the force is enough, but three times as much rope has to be pulled in. The Greek trispastos had three strands, the pentaspastos five. Friction is left out here.','Geschenkt wird nichts: Bei drei Strängen genügt ein Drittel der Kraft, dafür muss dreimal so viel Seil eingeholt werden. Der griechische Trispastos hatte drei Stränge, der Pentaspastos fünf. Die Reibung fehlt hier.'))
  show()
}
/** Ctesibius: a water clock that keeps even time. */
export function clepsydra(b){
  let hours=0,full=true
  const LONG=6
  // A plain vessel runs ever more slowly as its level sinks. One with an overflow keeps its level.
  const plain=t=>1-Math.max(0,1-t/LONG)**2,even=t=>Math.min(1,t/LONG)
  const redraw=b.sheet((c,w,h)=>{
    const water='#5cc8ffb3',clock=(x,name,level,done,over)=>{
      const v=Math.min(110,w*.2),t=h*.3,y1=h*.13,y2=h*.58,s=Math.min(90,w*.17)
      c.fillStyle=water;c.fillRect(x-v/2,y1+t*(1-level),v,t*level);c.fillRect(x-s/2,y2+h*.34*(1-done),s,h*.34*done)
      c.strokeStyle=ink.text;c.lineWidth=2.4;line(c,[x-v/2,y1-6],[x-v/2,y1+t],[x+v/2,y1+t],[x+v/2,y1-6]);line(c,[x-s/2,y2],[x-s/2,y2+h*.34],[x+s/2,y2+h*.34],[x+s/2,y2])
      if(done<1&&level>0){c.strokeStyle=ink.cool;c.lineWidth=1+2*Math.sqrt(level);line(c,[x,y1+t],[x,y2+h*.34*(1-done)])}
      if(over){c.strokeStyle=ink.cool;c.lineWidth=2;c.beginPath();c.moveTo(x-v/2-24,y1-22);c.lineTo(x-v/2+10,y1-22);c.lineTo(x-v/2+10,y1);c.stroke();c.beginPath();c.moveTo(x+v/2,y1+2);c.quadraticCurveTo(x+v/2+16,y1+4,x+v/2+16,y1+t*.6);c.stroke()}
      // Float with a pointer on an even scale
      const fy=y2+h*.34*(1-done);c.fillStyle='#c98b4e';c.fillRect(x-s*.3,fy-5,s*.6,8);c.strokeStyle='#c98b4e';line(c,[x+s*.18,fy-4],[x+s*.18,fy-16],[x+s/2+14,fy-16])
      c.strokeStyle=ink.line;c.lineWidth=1;c.fillStyle=ink.soft;c.textAlign='left';for(let i=0;i<=LONG;i++){const y=y2+h*.34*(1-i/LONG)-16;line(c,[x+s/2+14,y],[x+s/2+21,y]);c.fillText(i,x+s/2+25,y+4)}
      c.fillStyle=ink.text;c.textAlign='center';c.fillText(name,x,h-4)
    }
    clock(w*.27,say('Plain vessel','Einfaches Gefäß'),Math.max(0,1-hours/LONG)**2,plain(hours));clock(w*.72,say('With overflow','Mit Überlauf'),1,even(hours),full)
  })
  const real=b.reading(say('True time','Wahre Zeit')),one=b.reading(say('The plain clock shows','Die einfache Uhr zeigt')),two=b.reading(say('The clock of Ctesibius shows','Die Uhr des Ktesibios zeigt'))
  const text=v=>{const m=Math.round(v*60);return `${Math.floor(m/60)}:${String(m%60).padStart(2,'0')}`},show=()=>{real(text(hours));one(text(plain(hours)*LONG));two(text(even(hours)*LONG));redraw()}
  const clock=b.clock(past=>{hours=Math.min(LONG,hours+past*.5);slide.value=hours;show();if(hours===LONG)clock.set(false)})
  const slide=b.slider(say('Time','Zeit'),{min:0,max:LONG,step:.05,value:0,show:text},v=>{hours=v;clock.set(false);show()})
  b.tell(say('Water runs faster while the vessel is full, so a plain water clock hurries at first and drags later. Ctesibius let water flow in all the time and the surplus run off. The level stays the same, and so does the pace.','Aus einem vollen Gefäß läuft Wasser schneller, darum eilt eine einfache Wasseruhr erst voraus und wird dann träge. Ktesibios ließ ständig Wasser nachlaufen und den Überschuss abfließen. Der Stand bleibt gleich und damit auch das Tempo.'))
  show()
}
