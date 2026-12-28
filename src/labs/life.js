import {ball,disc,ink,line,num,say,shine} from './bench.js'

const rad=Math.PI/180
/** Mendel: two hybrid peas and their offspring. */
export function peas(b){
  let own=0,round=0,wrinkled=0,shown=[],mode='hybrid'
  const sow=count=>{
    for(let i=0;i<count;i++){
      const one=Math.random()<.5,two=mode==='hybrid'?Math.random()<.5:false,smooth=one||two
      if(smooth)round++;else wrinkled++
      own++;shown.push([one,two])
    }
    shown=shown.slice(-240);show()
  }
  const redraw=b.sheet((c,w,h)=>{
    // The square of the four chances, then the harvest
    const s=Math.min(h*.72,w*.36)/2,x=54,y=h*.5-s+12,mother=['R','r'],father=mode==='hybrid'?['R','r']:['r','r'],pea=(px,py,r,smooth)=>{const g=c.createRadialGradient(px-r*.35,py-r*.4,r*.1,px,py,r);g.addColorStop(0,smooth?'#fff6b8':'#cfe39a');g.addColorStop(.45,smooth?'#d8c84e':'#8fae5a');g.addColorStop(1,smooth?'#94801f':'#51702b');c.fillStyle=g;c.beginPath();if(smooth)c.arc(px,py,r,0,7);else for(let i=0;i<=16;i++){const a=i/16*2*Math.PI,k=r*(i%2?.78:1);c[i?'lineTo':'moveTo'](px+Math.cos(a)*k,py+Math.sin(a)*k)}c.fill()}
    c.textAlign='center';c.textBaseline='middle';c.font='600 16px Inter Variable,sans-serif'
    mother.forEach((m,i)=>{c.fillStyle=ink.text;c.fillText(m,x-22,y+s*(i+.5));c.fillText(father[i],x+s*(i+.5),y-16);father.forEach((f,j)=>{c.strokeStyle=ink.line;c.lineWidth=1;c.strokeRect(x+j*s,y+i*s,s,s);const smooth=m==='R'||f==='R';pea(x+(j+.5)*s,y+(i+.42)*s,s*.22,smooth);c.fillStyle=ink.text;c.fillText(m==='r'&&f==='R'?'Rr':m+f,x+(j+.5)*s,y+(i+.82)*s)})})
    const left=x+2*s+34,wide=w-left-12,size=Math.max(9,Math.sqrt(wide*(h-24)/240)),per=Math.max(1,Math.floor(wide/size))
    shown.forEach(([p,q],i)=>pea(left+(i%per+.5)*size,16+(Math.floor(i/per)+.5)*size,size*.38,p||q))
  })
  const all=b.reading(say('Round and wrinkled','Rund und runzlig')),ratio=b.reading(say('Ratio','Verhältnis')),his=b.reading(say('Mendel counted','Mendel zählte'))
  const show=()=>{
    all(`${num(round)} : ${num(wrinkled)}`);ratio(wrinkled?num(round/wrinkled,2)+' : 1':'—')
    b.tell(mode==='hybrid'?say('Both parents look round, but each hides the plan for wrinkled (r). Every pea draws one letter from each parent. With few peas chance rules, with thousands the ratio settles at 3 to 1.','Beide Eltern sind rund, tragen aber den Bauplan für runzlig (r) versteckt in sich. Jede Erbse zieht von jedem Elternteil einen Buchstaben. Bei wenigen Erbsen herrscht der Zufall, bei Tausenden stellt sich 3 zu 1 ein.')
      :say('A test cross with a wrinkled pea brings the hidden letter to light: now half of the peas are wrinkled.','Die Rückkreuzung mit einer runzligen Erbse bringt den versteckten Buchstaben ans Licht: Nun ist die Hälfte der Erbsen runzlig.'))
    redraw()
  }
  his('5'+say(',','.')+'474 : 1'+say(',','.')+`850 = ${num(2.96,2)} : 1`)
  b.choice(say('Parents','Eltern'),[['hybrid','Rr × Rr'],['test','Rr × rr']],mode,v=>{mode=v;own=round=wrinkled=0;shown=[];sow(20)})
  b.button(say('Sow 1','1 säen'),()=>sow(1));b.button(say('Sow 100','100 säen'),()=>sow(100));b.button(say('Sow 7,324, like Mendel','7324 säen, wie Mendel'),()=>sow(7324))
  sow(20)
}
/** Ingenhousz: a water plant makes bubbles in light only. */
export function leaf(b){
  let light=60,bubbles=[],made=0
  // The plant breathes all the time. Light above the balance point gives more oxygen than it uses.
  const net=()=>10*light/(light+30)-1.2
  const redraw=b.sheet((c,w,h)=>{
    const x=w*.42,wide=Math.min(150,w*.34),top=h*.12,low=h*.92
    const g=c.createLinearGradient(0,0,w*.5,h*.6);g.addColorStop(0,`rgba(255,209,102,${light/100*.5})`);g.addColorStop(1,'rgba(255,209,102,0)');c.fillStyle=g;c.fillRect(0,0,w,h)
    c.fillStyle=`rgba(255,209,102,${.15+light/100*.85})`;disc(c,34,34,20)
    c.fillStyle='#5cc8ff22';c.fillRect(x-wide/2,top+20,wide,low-top-20)
    for(let i=0;i<5;i++){const sx=x+(i-2)*wide*.15;c.strokeStyle='#4f9a4a';c.lineWidth=3;c.beginPath();c.moveTo(sx,low);c.quadraticCurveTo(sx+(i%2?10:-10),h*.65,sx+(i%2?-6:6),h*.42);c.stroke();for(let k=0;k<7;k++){const y=low-(k+1)*h*.065;c.fillStyle='#5fb457';for(const q of [-1,1]){c.beginPath();c.ellipse(sx+q*9+(i%2?3:-3),y,9,3.4,q*.5,0,7);c.fill()}}}
    c.fillStyle='#e6f7ff';for(const p of bubbles)disc(c,x+p.x*wide*.42,p.y*h,p.r)
    c.strokeStyle='#cfe6ec';c.lineWidth=2;line(c,[x-wide/2,top],[x-wide/2,low],[x+wide/2,low],[x+wide/2,top])
    // Curve: light and oxygen
    const l=w*.64,r=w-14,base=h*.78,tall=h*.55,px=v=>l+v/100*(r-l),py=v=>base-v/8*tall
    c.strokeStyle=ink.line;c.lineWidth=1;line(c,[l,h*.12],[l,base+14]);line(c,[l,base],[r,base]);c.strokeStyle=ink.green;c.lineWidth=2;c.beginPath();for(let v=0;v<=100;v+=2)c[v?'lineTo':'moveTo'](px(v),py(10*v/(v+30)-1.2));c.stroke();c.fillStyle=ink.sun;disc(c,px(light),py(net()),6)
    c.fillStyle=ink.soft;c.textAlign='left';c.fillText(say('Oxygen','Sauerstoff'),l+6,h*.12+4);c.textAlign='right';c.fillText(say('Light','Licht'),r,base+18)
  })
  const state=b.reading(say('The plant','Die Pflanze'))
  const show=()=>{
    state(net()>.15?say('gives off oxygen','gibt Sauerstoff ab'):net()<-.15?say('uses up oxygen','verbraucht Sauerstoff'):say('is in balance','ist im Gleichgewicht'))
    b.tell(net()<-.15?say('In the dark the bubbles stop. The plant now breathes like an animal and uses up oxygen.','Im Dunkeln hören die Blasen auf. Die Pflanze atmet jetzt wie ein Tier und verbraucht Sauerstoff.'):say('Ingenhousz put leaves under water, in the sun and in the dark. Only light makes the bubbles, not warmth. More light helps less and less. The curve shows the principle, not a measurement.','Ingenhousz legte Blätter unter Wasser, in die Sonne und ins Dunkle. Nur Licht macht die Blasen, nicht Wärme. Mehr Licht hilft immer weniger. Die Kurve zeigt das Prinzip, keine Messung.'));redraw()
  }
  b.slider(say('Light','Licht'),{min:0,max:100,value:light,show:v=>num(v)+' %'},v=>{light=v;show()})
  b.clock(past=>{made+=Math.max(0,net())*past*2.2;while(made>1){made--;bubbles.push({x:Math.random()*2-1,y:.45+Math.random()*.4,r:1.5+Math.random()*2.5})}for(const p of bubbles)p.y-=past*(.12+p.r*.03);bubbles=bubbles.filter(p=>p.y>.24);redraw()})
  show()
}
/** Von Frisch: the waggle dance of the honeybee. */
export function dance(b){
  let turn=40,far=1000,at=0
  const redraw=b.sheet((c,w,h)=>{
    const wide=w>560,cx=wide?w*.25:w*.5,cy=wide?h*.52:h*.28,k=wide?Math.min(w*.2,h*.36):h*.2,fx=wide?w*.74:w*.5,fy=wide?h*.86:h*.94,reach=wide?h*.62:h*.34
    // The comb, upright and dark. Upwards stands for the Sun.
    c.save();c.beginPath();c.rect(0,0,wide?w*.5:w,wide?h:h*.54);c.clip();c.fillStyle='#3b2a12';c.fillRect(0,0,w,h);c.strokeStyle='#6b4d1f';c.lineWidth=1
    for(let y=0,r=0;y<h;y+=17,r++)for(let x=(r%2)*10;x<w;x+=20){c.beginPath();for(let i=0;i<=6;i++)c[i?'lineTo':'moveTo'](x+10*Math.sin(i*60*rad),y+10*Math.cos(i*60*rad));c.stroke()}
    c.restore()
    const a=turn*rad,dir=[Math.sin(a),-Math.cos(a)],side=[Math.cos(a),Math.sin(a)],run=k*.62
    c.strokeStyle='#ffffff55';c.setLineDash([4,5]);line(c,[cx,cy],[cx,cy-k*1.15]);c.setLineDash([]);c.fillStyle=ink.sun;c.textAlign='center';c.fillText(say('up = towards the Sun','oben = zur Sonne'),cx,Math.max(14,cy-k*1.15-8))
    c.strokeStyle='#ffd16699';c.lineWidth=2
    const start=[cx-dir[0]*run/2,cy-dir[1]*run/2],end=[cx+dir[0]*run/2,cy+dir[1]*run/2]
    for(const q of [-1,1]){c.beginPath();c.moveTo(...end);c.bezierCurveTo(end[0]+side[0]*q*k*.75,end[1]+side[1]*q*k*.75,start[0]+side[0]*q*k*.75,start[1]+side[1]*q*k*.75,...start);c.stroke()}
    c.strokeStyle=ink.warm;c.lineWidth=4;line(c,start,end)
    // Waggle for a time that tells the distance, then back by the left and by the right
    const waggle=far/1000,back=1.6,t=at%(2*(waggle+back)),half=t>waggle+back?1:0,s=t-half*(waggle+back);let p,face=a
    if(s<waggle){const u=s/waggle,shake=Math.sin(at*80)*4;p=[start[0]+(end[0]-start[0])*u+side[0]*shake,start[1]+(end[1]-start[1])*u+side[1]*shake];face=a+Math.sin(at*80)*.2}
    else{const u=(s-waggle)/back,q=half?1:-1,z=1-u,e=[end[0]+side[0]*q*k*.75,end[1]+side[1]*q*k*.75],f=[start[0]+side[0]*q*k*.75,start[1]+side[1]*q*k*.75],at=v=>z**3*end[v]+3*z*z*u*e[v]+3*z*u*u*f[v]+u**3*start[v];p=[at(0),at(1)];const d=v=>3*z*z*(e[v]-end[v])+6*z*u*(f[v]-e[v])+3*u*u*(start[v]-f[v]);face=Math.atan2(d(0),-d(1))}
    c.save();c.translate(...p);c.rotate(face);c.fillStyle='#ffffff88';for(const q of [-1,1]){c.beginPath();c.ellipse(q*7,0,8,3.5,q*.6,0,7);c.fill()}c.fillStyle='#e0a12e';c.beginPath();c.ellipse(0,4,5.5,11,0,0,7);c.fill();c.strokeStyle='#2c1c06';c.lineWidth=2;for(const y of [2,7,11])line(c,[-4.4,y],[4.4,y]);c.fillStyle='#2c1c06';disc(c,0,-9,4);c.restore()
    // The land outside, seen from above
    c.fillStyle='#1f3a2a';c.fillRect(wide?w*.5:0,wide?0:h*.54,w,h);const scale=reach/3000,flower=[fx+Math.sin(a)*far*scale,fy-Math.cos(a)*far*scale]
    c.fillStyle=ink.sun;disc(c,fx,wide?26:h*.54+18,11);c.strokeStyle='#ffffff55';c.setLineDash([4,5]);line(c,[fx,fy],[fx,wide?40:h*.54+32]);c.setLineDash([])
    c.strokeStyle=ink.warm;c.lineWidth=2.5;line(c,[fx,fy],flower);c.beginPath();c.lineWidth=1.5;c.arc(fx,fy,28,-90*rad,(turn-90)*rad,turn<0);c.stroke()
    c.fillStyle='#c98b4e';c.fillRect(fx-9,fy-8,18,14);c.fillStyle=ink.pink;for(let i=0;i<6;i++)disc(c,flower[0]+Math.cos(i*60*rad)*6,flower[1]+Math.sin(i*60*rad)*6,4);c.fillStyle=ink.sun;disc(c,...flower,4)
  })
  const way=b.reading(say('Direction','Richtung')),time=b.reading(say('Waggling lasts about','Das Schwänzeln dauert etwa'))
  const show=()=>{way(turn===0?say('towards the Sun','zur Sonne'):num(Math.abs(turn))+'° '+(turn>0?say('right of the Sun','rechts der Sonne'):say('left of the Sun','links der Sonne')));time(num(far/1000,1)+' s');redraw()}
  b.slider(say('Flowers beside the Sun by','Blüten neben der Sonne um'),{min:-90,max:90,step:5,value:turn,show:v=>num(v)+'°'},v=>{turn=v;show()})
  b.slider(say('Distance','Entfernung'),{min:300,max:3000,step:100,value:far,show:v=>num(v)+' m'},v=>{far=v;show()})
  b.clock(past=>{at+=past;redraw()})
  b.tell(say('In the dark hive the bee dances on the upright comb. The angle to the vertical is the angle between flowers and Sun, and the longer she waggles, the farther the way: roughly one second for a kilometre.','Im dunklen Stock tanzt die Biene auf der senkrechten Wabe. Der Winkel zur Senkrechten ist der Winkel zwischen Blüten und Sonne, und je länger sie schwänzelt, desto weiter der Weg: rund eine Sekunde für einen Kilometer.'))
  show()
}
/** Darwin and Bates: selection in a small population. */
export function selection(b){
  const COUNT=120;let ground=.75,sharp=.5,moths,history,rest,round
  const reset=()=>{moths=Array.from({length:COUNT},()=>({v:Math.max(0,Math.min(1,.25+(Math.random()-.5)*.3)),x:Math.random(),y:Math.random(),a:Math.random()*7}));history=[];rest=0;round=0;note()}
  const mean=()=>moths.reduce((s,m)=>s+m.v,0)/moths.length,note=()=>history.push([mean(),ground])
  const generation=()=>{
    // Birds see those best that differ from the bark. Those left have young that differ a little from them.
    const left=moths.filter(m=>Math.random()>sharp*Math.min(1,.08+Math.abs(m.v-ground)*1.8)),parents=left.length>2?left:moths
    moths=Array.from({length:COUNT},()=>{const p=parents[Math.floor(Math.random()*parents.length)];return {v:Math.max(0,Math.min(1,p.v+(Math.random()+Math.random()-1)*.09)),x:Math.random(),y:Math.random(),a:Math.random()*7}})
    round++;note();history=history.slice(-160)
  }
  const grey=(v,k=0)=>{const q=Math.round(222-v*180+k);return `rgb(${q},${q-4},${q-14})`}
  const redraw=b.sheet((c,w,h)=>{
    const low=h*.7;c.fillStyle=grey(ground);c.fillRect(0,0,w,low)
    c.strokeStyle=grey(ground,-14);c.lineWidth=2;for(let x=6;x<w;x+=23){c.beginPath();for(let y=0;y<=low;y+=12)c[y?'lineTo':'moveTo'](x+Math.sin(y*.05+x)*5,y);c.stroke()}
    for(const m of moths){c.save();c.translate(12+m.x*(w-24),12+m.y*(low-24));c.rotate(m.a);c.fillStyle=grey(m.v);for(const q of [-1,1]){c.beginPath();c.moveTo(0,-4);c.quadraticCurveTo(q*9,-10,q*13,-5);c.quadraticCurveTo(q*13,1,q*7,3);c.quadraticCurveTo(q*8,9,q*4,9);c.quadraticCurveTo(q,7,0,4);c.fill()};c.fillStyle=grey(m.v,-26);c.beginPath();c.ellipse(0,1,1.8,6,0,0,7);c.fill();c.restore()}
    c.fillStyle=ink.ground;c.fillRect(0,low,w,h-low);const y=v=>h-10-v*(h-low-28),x=i=>8+i/160*(w-16)
    c.lineWidth=1.4;c.setLineDash([5,4]);c.strokeStyle=ink.soft;if(history.length>1)line(c,...history.map(([,g],i)=>[x(i),y(g)]));c.setLineDash([]);c.lineWidth=2.4;c.strokeStyle=ink.sun;if(history.length>1)line(c,...history.map(([m],i)=>[x(i),y(m)]))
    c.fillStyle=ink.soft;c.fillText(say('Dashed: bark. Yellow: mean of the moths (up = dark)','Gestrichelt: Rinde. Gelb: Mittel der Falter (oben = dunkel)'),8,low+15)
  })
  const count=b.reading(say('Generation','Generation')),own=b.reading(say('Moths, mean darkness','Falter, mittlere Dunkelheit'))
  const show=()=>{count(num(round));own(num(mean()*100)+' %');redraw()}
  b.slider(say('Darkness of the bark','Dunkelheit der Rinde'),{min:0,max:100,value:ground*100,show:v=>num(v)+' %'},v=>{ground=v/100;show()})
  b.slider(say('How many the birds take','Wie viele die Vögel holen'),{min:0,max:90,step:10,value:50,show:v=>num(v)+' %'},v=>{sharp=v/100})
  b.clock(past=>{rest+=past;if(rest>.35){rest=0;generation();show()}})
  b.button(say('Start again','Von vorn'),()=>{reset();show()})
  b.tell(say('No moth changes its colour. Birds find those that stand out, the others have young that resemble them, with small differences. After some generations the whole population fits the bark. Set the birds to 0, and only chance is left. A model with made-up numbers.','Kein Falter ändert seine Farbe. Vögel finden die auffälligen, die übrigen haben Nachkommen, die ihnen ähneln, mit kleinen Unterschieden. Nach einigen Generationen passt der ganze Bestand zur Rinde. Stell die Vögel auf 0, dann bleibt nur der Zufall. Ein Modell mit erdachten Zahlen.'))
  reset();show()
}
/** Harvey: how much blood does the heart move? */
export function heart(b){
  let beat=70,pulse=70,at=0
  const flow=()=>beat*pulse/1000
  const redraw=b.sheet((c,w,h)=>{
    const x=w*.3,y=h*.5,r=Math.min(w*.2,h*.3),phase=at%1,squeeze=1-.09*Math.exp(-(((phase-.15)/.08)**2))
    // Two circuits: lungs above, body below. As one looks at a person, the blue side of the heart is on the left; both circuits run clockwise.
    const loop=(top,s)=>{c.beginPath();c.ellipse(x,y+s*r*.78,r*.8,r*.62,0,0,7);c.stroke()}
    c.lineWidth=10;c.strokeStyle='#2c4350';loop(0,-1);loop(0,1)
    for(const s of [-1,1])for(let i=0;i<16;i++){const a=(i/16+at*.045*flow()/5)*2*Math.PI,px=x+Math.cos(a)*r*.8,py=y+s*r*.78+Math.sin(a)*r*.62;ball(c,px,py,5,px>x?'#f0563f':'#5b7fd6',px>x?'#8f2316':'#2a407c')}
    c.save();c.translate(x,y);c.scale(squeeze,squeeze);shine(c,0,0,r*.75,'#e0485c');const glow=c.createRadialGradient(-r*.12,-r*.16,2,0,0,r*.42);glow.addColorStop(0,'#ff8a96');glow.addColorStop(.45,'#d23c50');glow.addColorStop(1,'#7e1a2a');c.fillStyle=glow;c.beginPath();c.moveTo(0,r*.32);c.bezierCurveTo(-r*.55,-r*.05,-r*.3,-r*.42,0,-r*.18);c.bezierCurveTo(r*.3,-r*.42,r*.55,-r*.05,0,r*.32);c.fill();c.restore()
    c.fillStyle=ink.soft;c.textAlign='center';c.fillText(say('Lungs','Lunge'),x,Math.max(12,y-r*1.55));c.fillText(say('Body','Körper'),x,Math.min(h-4,y+r*1.62))
    // A litre is one box
    const litres=flow()*60,left=w*.58,size=Math.min((w-left-10)/20,(h-70)/30),per=20
    c.textAlign='left';c.fillStyle=ink.text;c.fillText(say('Pumped in one hour, each box a litre','In einer Stunde gepumpt, jedes Feld ein Liter'),w>640?left:left-20,20,w-left+14)
    for(let i=0;i<Math.min(600,Math.round(litres));i++){c.fillStyle=i<5?ink.sun:'#c7364a';c.fillRect(left+(i%per)*size,34+Math.floor(i/per)*size,size-1.5,size-1.5)}
    c.fillStyle=ink.sun;c.fillText(say('Yellow: all the blood you have, about 5','Gelb: alles Blut im Körper, etwa 5'),w>640?left:left-20,h-10,w-left+14)
  })
  const minute=b.reading(say('In a minute','In einer Minute')),hour=b.reading(say('In an hour','In einer Stunde')),day=b.reading(say('In a day','An einem Tag'))
  const show=()=>{minute(num(flow(),1)+' l');hour(num(flow()*60)+' l');day(num(flow()*1440)+' l');redraw()}
  b.slider(say('Blood per beat','Blut je Schlag'),{min:10,max:120,step:5,value:beat,show:v=>num(v)+' ml'},v=>{beat=v;show()})
  b.slider(say('Pulse','Puls'),{min:40,max:180,value:pulse,show:v=>num(v)+say(' a minute',' je Minute')},v=>{pulse=v;show()})
  b.clock(past=>{at+=past*pulse/60;redraw()})
  b.tell(say('Doctors taught that the liver makes new blood from food all the time. Harvey multiplied: even with very little blood per beat, the heart moves more in half an hour than the whole body holds. So the blood must run in a circle.','Ärzte lehrten, die Leber mache ständig neues Blut aus der Nahrung. Harvey multiplizierte: Selbst mit sehr wenig Blut je Schlag bewegt das Herz in einer halben Stunde mehr, als der ganze Körper enthält. Also muss das Blut im Kreis fließen.'))
  show()
}
/** Vaccination: when an infection finds nobody any more. */
export function shield(b){
  const SIDE=52,ROWS=26;let share=60,spread=5,people,sick,rest,over
  const reset=()=>{people=Array.from({length:SIDE*ROWS},()=>Math.random()*100<share?3:0);sick=[];for(let i=0;i<4;i++){const k=Math.floor(Math.random()*people.length);people[k]=1;sick.push(k)}rest=0;over=false}
  const step=()=>{
    const next=[]
    // Each sick person meets as many others as the reproduction number says, most of them nearby.
    for(const k of sick){
      const x=k%SIDE,y=Math.floor(k/SIDE)
      for(let i=0;i<spread;i++){
        const far=Math.random()<.35,nx=far?Math.floor(Math.random()*SIDE):x+Math.round((Math.random()-.5)*6),ny=far?Math.floor(Math.random()*ROWS):y+Math.round((Math.random()-.5)*6),n=ny*SIDE+nx
        if(nx>=0&&ny>=0&&nx<SIDE&&ny<ROWS&&people[n]===0){people[n]=1;next.push(n)}
      }
      people[k]=2
    }
    sick=next;over=!sick.length
  }
  const redraw=b.sheet((c,w,h)=>{
    const s=Math.min((w-10)/SIDE,(h-10)/ROWS),left=(w-s*SIDE)/2,top=(h-s*ROWS)/2
    people.forEach((p,i)=>{c.fillStyle=['#3c5158','#ff5a4d','#9c6a2f','#5cc8ff'][p];c.beginPath();c.arc(left+(i%SIDE+.5)*s,top+(Math.floor(i/SIDE)+.5)*s,s*.36,0,7);c.fill()})
  })
  const need=b.reading(say('Threshold: 1 − 1 ÷ R','Schwelle: 1 − 1 ÷ R')),hit=b.reading(say('Fell ill','Erkrankt')),safe=b.reading(say('Unvaccinated and spared','Ungeimpft und verschont'))
  const show=()=>{const ill=people.filter(p=>p===1||p===2).length;need(num((1-1/spread)*100)+' %');hit(num(ill));safe(num(people.filter(p=>!p).length));redraw()}
  const again=()=>{reset();show();clock.set(true)}
  const clock=b.clock(past=>{rest+=past;if(rest>.4&&!over){rest=0;step();show()}})
  b.slider(say('Vaccinated','Geimpft'),{min:0,max:95,step:5,value:share,show:v=>num(v)+' %'},v=>{share=v;again()})
  b.slider(say('One sick person infects (R)','Ein Kranker steckt an (R)'),{min:2,max:15,value:spread,show:v=>num(v)},v=>{spread=v;again()})
  b.button(say('New outbreak','Neuer Ausbruch'),again)
  b.tell(say('Blue: vaccinated. Red: ill. Brown: recovered or dead. Above the threshold the outbreak dies out by itself and spares even those without a vaccine. For smallpox R was about 5, for measles 12 to 18. A simple model.','Blau: geimpft. Rot: krank. Braun: genesen oder gestorben. Über der Schwelle endet der Ausbruch von selbst und verschont auch Ungeimpfte. Bei Pocken lag R bei etwa 5, bei Masern liegt es bei 12 bis 18. Ein einfaches Modell.'))
  reset();show()
}
