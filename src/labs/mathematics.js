import {disc,ink,line,num,say,shine} from './bench.js'

/** Archimedes: pi between two polygons. */
export function circle(b){
  let n=6
  const low=()=>n*Math.sin(Math.PI/n),high=()=>n*Math.tan(Math.PI/n)
  const redraw=b.sheet((c,w,h)=>{
    const r=Math.min(w*.4,h*.4),x=w/2,y=h/2,shape=(k,turn)=>{c.beginPath();for(let i=0;i<n;i++){const a=(i+turn)/n*2*Math.PI-Math.PI/2;c[i?'lineTo':'moveTo'](x+k*Math.cos(a),y+k*Math.sin(a))}c.closePath()}
    shape(r/Math.cos(Math.PI/n),.5);c.fillStyle='#ff8f5c26';c.fill();c.strokeStyle=ink.warm;c.lineWidth=2;c.stroke()
    c.fillStyle='#142227';disc(c,x,y,r)
    shape(r,0);c.fillStyle='#5cc8ff2e';c.fill();c.strokeStyle=ink.cool;c.stroke()
    c.strokeStyle=ink.text;c.lineWidth=1.5;c.beginPath();c.arc(x,y,r,0,7);c.stroke();line(c,[x-r,y],[x+r,y]);c.fillStyle=ink.text;c.textAlign='center';c.fillText('d = 1',x,y-8)
  })
  const inner=b.reading(say('Inner polygon','Inneres Vieleck')),outer=b.reading(say('Outer polygon','Äußeres Vieleck')),gap=b.reading(say('Between them','Dazwischen'))
  const show=()=>{
    inner(num(low(),6));outer(num(high(),6));gap('π = 3'+say('.',',')+'141593')
    b.tell(n===96?say('Archimedes stopped here, at 96 sides: pi lies between 3 10/71 and 3 1/7. He had to draw every root by hand.','Hier, bei 96 Ecken, hörte Archimedes auf: Pi liegt zwischen 3 10/71 und 3 1/7. Jede Wurzel zog er von Hand.')
      :say('The circle is longer than the blue polygon and shorter than the orange one. The more sides, the closer both come.','Der Kreis ist länger als das blaue und kürzer als das orange Vieleck. Je mehr Ecken, desto näher rücken beide.'))
    redraw()
  }
  const sides=[6,12,24,48,96,192,384]
  b.slider(say('Number of sides','Zahl der Ecken'),{min:0,max:sides.length-1,value:0,show:i=>num(sides[i])},i=>{n=sides[i];show()})
  show()
}
// Königsberg: four pieces of land and seven bridges, each from one to the other by way of a point between them.
const lands=[[.42,.14],[.36,.5],[.42,.88],[.82,.5]],names=[['Altstadt','Altstadt'],['Kneiphof','Kneiphof'],['Vorstadt','Vorstadt'],['Lomse','Lomse']]
const crossings=[[0,1,.27,.31],[0,1,.42,.31],[1,2,.27,.69],[1,2,.42,.69],[1,3,.58,.5],[0,3,.72,.3],[2,3,.72,.7]],extra=[0,2,.1,.5]
/** Euler: a walk over every bridge once. */
export function bridges(b){
  let at=-1,walk=[],all=crossings
  const spot=(w,h)=>([x,y])=>[x*w,y*h],curve=(c,w,h,[from,to,x,y])=>{const p=spot(w,h),[ax,ay]=p(lands[from]),[bx,by]=p(lands[to]),mx=x*w*2-(ax+bx)/2,my=y*h*2-(ay+by)/2;c.beginPath();c.moveTo(ax,ay);c.quadraticCurveTo(mx,my,bx,by)}
  const redraw=b.sheet((c,w,h)=>{
    c.fillStyle='#16404e';c.fillRect(0,0,w,h);c.fillStyle='#24432f'
    c.fillRect(0,0,w,h*.25);c.fillRect(0,h*.75,w,h*.25);c.beginPath();c.roundRect(w*.18,h*.38,w*.34,h*.24,14);c.fill();c.beginPath();c.roundRect(w*.64,h*.38,w*.5,h*.24,14);c.fill()
    all.forEach((bridge,i)=>{const used=walk.includes(i);curve(c,w,h,bridge);c.lineWidth=11;c.strokeStyle=used?'#0e191dcc':'#c89f68';c.stroke();if(used){curve(c,w,h,bridge);c.lineWidth=3;c.strokeStyle=ink.sun;c.setLineDash([3,7]);c.stroke();c.setLineDash([])}
      const [x,y]=spot(w,h)([bridge[2],bridge[3]]);c.fillStyle='#0e191d';disc(c,x,y,11);c.fillStyle=used?ink.sun:ink.text;c.textAlign='center';c.textBaseline='middle';c.fillText(used?walk.indexOf(i)+1:'',x,y+1)})
    lands.forEach((land,i)=>{const [x,y]=spot(w,h)(land),many=all.filter(x=>x[0]===i||x[1]===i).length;c.fillStyle=i===at?ink.sun:ink.text;disc(c,x,y,19);c.fillStyle='#0e191d';c.font='600 15px Inter Variable,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(many,x,y+1);c.font='13px Inter Variable,sans-serif';c.fillStyle=ink.text;c.textAlign='left';c.fillText(names[i][0],x+26,y)})
  })
  const done=b.reading(say('Bridges crossed','Brücken überquert')),odd=b.reading(say('Places with an odd number of bridges','Orte mit ungerader Brückenzahl'))
  const oddOnes=()=>lands.filter((_,i)=>all.filter(x=>x[0]===i||x[1]===i).length%2).length
  const show=()=>{
    done(`${walk.length} / ${all.length}`);odd(String(oddOnes()))
    const stuck=at>=0&&walk.length<all.length&&!all.some((x,i)=>!walk.includes(i)&&(x[0]===at||x[1]===at))
    b.tell(walk.length===all.length?say('Done! With two odd places the walk works, if it starts at one of them and ends at the other.','Geschafft! Bei zwei ungeraden Orten geht der Weg auf, wenn er am einen beginnt und am anderen endet.')
      :stuck?say('Stuck: no bridge is left here. Whoever enters a place must leave it again, so only the start and the end may have an odd number of bridges. Königsberg has four such places.','Festgefahren: Hier ist keine Brücke mehr frei. Wer einen Ort betritt, muss ihn auch verlassen. Nur Anfang und Ende dürfen also eine ungerade Zahl von Brücken haben. Königsberg hat vier solche Orte.')
      :at<0?say('Choose a place to start, then bridges that touch it. Can you cross each one exactly once?','Wähle einen Ort als Start und dann Brücken, die ihn berühren. Kommst du über jede genau einmal?'):say('Now choose the next bridge. The number at each place counts its bridges.','Wähle die nächste Brücke. Die Zahl an jedem Ort zählt seine Brücken.'))
    keys();redraw()
  }
  const cross=i=>{const [from,to]=all[i];if(walk.includes(i)||at!==from&&at!==to)return;walk.push(i);at=at===from?to:from;show()}
  redraw.canvas.style.cursor='pointer'
  redraw.canvas.onclick=e=>{
    const box=redraw.canvas.getBoundingClientRect(),x=e.clientX-box.left,y=e.clientY-box.top,near=(p,r)=>Math.hypot(p[0]*box.width-x,p[1]*box.height-y)<r
    const land=lands.findIndex(p=>near(p,28)),bridge=all.findIndex(p=>near([p[2],p[3]],26))
    if(bridge>=0&&at>=0)cross(bridge)
    else if(land>=0&&!walk.length){at=land;show()}
  }
  // The same by keyboard: the bridges that can be taken now.
  const row=document.createElement('div');row.className='labChoice'
  const keys=()=>{
    const focus=row.contains(document.activeElement),items=at<0?names.map((name,i)=>[say(...name),()=>{at=i;show()}]):all.map((x,i)=>[i,x]).filter(([i,x])=>!walk.includes(i)&&(x[0]===at||x[1]===at)).map(([i,x])=>[`→ ${names[x[0]===at?x[1]:x[0]][0]} (${x[3]<.5?say('north','Nord'):x[3]>.5?say('south','Süd'):say('middle','Mitte')}${x[2]<.35?say(', west',', West'):x[2]<.5?say(', east',', Ost'):''})`,()=>cross(i)])
    row.replaceChildren(...items.map(([text,press])=>{const key=document.createElement('button');key.type='button';key.textContent=text;key.onclick=press;return key}))
    if(focus)row.firstChild?.focus()
  }
  b.screen.after(row)
  b.button(say('Start again','Von vorn'),()=>{at=-1;walk=[];show()})
  b.choice(say('Bridges','Brücken'),[[0,say('Seven bridges','Sieben Brücken')],[1,say('Build an eighth','Eine achte bauen')]],0,more=>{all=more?[...crossings,extra]:crossings;at=-1;walk=[];show()})
  show()
}
/** Fourier: any shape out of waves. */
export function waves(b){
  let n=1,kind='square',at=0
  // Strength of the k-th wave of each shape
  const part=k=>kind==='square'?k%2?4/Math.PI/k:0:kind==='saw'?2/Math.PI*(k%2?1:-1)/k:k%2?8/Math.PI**2*((k-1)/2%2?-1:1)/k**2:0,orders=()=>Array.from({length:60},(_,i)=>i+1).filter(k=>part(k)).slice(0,n)
  const wanted=x=>{const p=((x/(2*Math.PI))%1+1)%1;return kind==='square'?p<.5?1:-1:kind==='saw'?p<.5?2*p:2*p-2:p<.25?4*p:p<.75?2-4*p:4*p-4}
  const redraw=b.sheet((c,w,h)=>{
    const y=h*.36,size=h*.22,low=h*.8,all=orders(),x=i=>i/w*4*Math.PI+at
    c.strokeStyle=ink.grid;line(c,[0,y],[w,y]);line(c,[0,low],[w,low])
    all.slice(0,8).forEach((k,i)=>{c.beginPath();for(let q=0;q<=w;q+=2)c[q?'lineTo':'moveTo'](q,low-part(k)*Math.sin(k*x(q))*size*.55);c.strokeStyle=['#5cc8ff','#ffd166','#7fdc8a','#f58fc0','#ff8f5c','#b7a6ff','#8fe3dc','#e6eeec'][i];c.globalAlpha=.85;c.lineWidth=1.3;c.stroke()})
    c.globalAlpha=.5;c.strokeStyle=ink.soft;c.setLineDash([5,5]);c.beginPath();for(let q=0;q<=w;q++)c[q?'lineTo':'moveTo'](q,y-wanted(x(q))*size);c.stroke();c.setLineDash([]);c.globalAlpha=1
    c.beginPath();for(let q=0;q<=w;q++)c[q?'lineTo':'moveTo'](q,y-all.reduce((s,k)=>s+part(k)*Math.sin(k*x(q)),0)*size);c.strokeStyle='#ffffff22';c.lineWidth=9;c.stroke();c.strokeStyle=ink.text;c.lineWidth=2.5;c.stroke()
    c.fillStyle=ink.soft;c.fillText(say('Sum','Summe'),10,18);c.fillText(say('The single waves','Die einzelnen Wellen'),10,h*.6)
  })
  const show=()=>{const all=orders();used(all.slice(0,5).join(', ')+(all.length>5?' … '+all.at(-1):''));redraw()}
  const used=b.reading(say('Waves used, by number of swings','Benutzte Wellen, nach Zahl der Schwingungen'))
  b.slider(say('Number of waves','Zahl der Wellen'),{min:1,max:30,value:1},v=>{n=v;show()})
  b.choice(say('Shape','Form'),[['square',say('Box','Rechteck')],['saw',say('Saw','Säge')],['tent',say('Tent','Zelt')]],kind,v=>{kind=v;show()})
  b.clock(past=>{at+=past*.6;redraw()})
  b.tell(say('Smooth waves add up to a shape with corners. At the jumps a small overshoot stays, however many waves you take. Sound, pictures and medical scans are still taken apart in this way.','Glatte Wellen ergeben zusammen eine Form mit Ecken. An den Sprüngen bleibt ein kleiner Überschuss, egal wie viele Wellen man nimmt. Töne, Bilder und Aufnahmen aus dem Scanner werden bis heute so zerlegt.'))
  show()
}
/** Lorenz: two almost equal beginnings. */
export function chaos(b){
  let off=-3,runs,time
  const next=([x,y,z],dt)=>{
    const f=([x,y,z])=>[10*(y-x),x*(28-z)-y,x*y-8/3*z],add=(p,q,k)=>p.map((v,i)=>v+q[i]*k),p=[x,y,z],k1=f(p),k2=f(add(p,k1,dt/2)),k3=f(add(p,k2,dt/2)),k4=f(add(p,k3,dt))
    return p.map((v,i)=>v+dt/6*(k1[i]+2*k2[i]+2*k3[i]+k4[i]))
  }
  const reset=()=>{time=0;runs=[[[1,1,20]],[[1+10**off,1,20]]]},colours=[ink.cool,ink.warm],LONG=40
  const redraw=b.sheet((c,w,h)=>{
    const wide=w>560,bw=wide?w*.46:w,bh=wide?h:h*.6,k=Math.min(bw/43,bh/51),tail=1400
    runs.forEach((run,i)=>{c.strokeStyle=colours[i];c.globalCompositeOperation='lighter';c.lineWidth=1.3;const own=run.slice(-tail),PART=140;for(let at=0;at<own.length;at+=PART){c.globalAlpha=Math.min(.8,.2+.6*(at+PART)/own.length);c.beginPath();own.slice(at,at+PART+1).forEach(([x,,z],j)=>c[j?'lineTo':'moveTo'](bw/2+x*k,bh-6-z*k));c.stroke()}c.globalCompositeOperation='source-over';c.globalAlpha=1;const [x,,z]=run.at(-1);shine(c,bw/2+x*k,bh-6-z*k,20,colours[i]);c.fillStyle=colours[i];disc(c,bw/2+x*k,bh-6-z*k,5)})
    const left=wide?w*.5:10,right=w-10,mid=wide?h*.5:h*.8,tall=wide?h*.3:h*.16
    c.strokeStyle=ink.grid;line(c,[left,mid],[right,mid])
    runs.forEach((run,i)=>{c.strokeStyle=colours[i];c.lineWidth=1.6;c.beginPath();for(let j=0;j<run.length;j+=3)c[j?'lineTo':'moveTo'](left+j*.01/LONG*(right-left),mid-run[j][0]/20*tall);c.stroke()})
    c.fillStyle=ink.soft;c.fillText(say('x in the course of time','x im Lauf der Zeit'),left,mid-tall-8)
  })
  const gap=b.reading(say('Distance of the two now','Abstand der beiden jetzt')),when=b.reading(say('Time in the model','Zeit im Modell'))
  const show=()=>{const [p,q]=runs.map(r=>r.at(-1));gap(num(Math.hypot(...p.map((v,i)=>v-q[i])),4));when(num(time,1));redraw()}
  reset()
  const clock=b.clock(past=>{
    if(time>=LONG)return
    for(let i=0;i<Math.max(1,Math.round(past*220));i++){runs=runs.map(r=>{r.push(next(r.at(-1),.01));return r});time+=.01}
    show()
  })
  b.slider(say('Difference at the start','Unterschied am Anfang'),{min:-6,max:-1,value:off,show:v=>num(10**v,-v)},v=>{off=v;reset();show()})
  b.button(say('Start again','Von vorn'),()=>{reset();clock.set(true);show()})
  b.tell(say('Both lines follow the same three equations and start almost at the same point. For a while they run together, then they part for good. A start ten times more exact gains only a few moments. That is why weather can be forecast for days, not for months.','Beide Linien folgen denselben drei Gleichungen und beginnen fast am selben Punkt. Eine Weile laufen sie zusammen, dann trennen sie sich endgültig. Ein zehnmal genauerer Anfang bringt nur wenig Zeit. Darum lässt sich das Wetter für Tage vorhersagen, aber nicht für Monate.'))
  show()
}
