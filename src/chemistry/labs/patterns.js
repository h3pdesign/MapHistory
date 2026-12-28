import {ball,disc,ink,line,num,say,shine} from '../../labs/bench.js'
import {elementOf} from '../elements.js'
import {beaker,blend,diagram,frame,glass,shape,TAU,top} from './glass.js'
import {displaced,metals,waveSpeed} from './laws.js'

// Chemistry that grows figures by itself: waves in a dish, a garden of salts, a tree of silver.
const bell=()=>Math.random()+Math.random()+Math.random()-1.5

/** Belousov and Zhabotinsky: a mixture that swings between red and blue, and lets waves run through it. */
export function waves(b){
  // The Oregonator with two substances after Tyson and Fife: u drives the reaction (bromous acid), v is the ferroin that has turned blue.
  const N=200,DISH=60,E=.05,G=1.4,Q=.002,DX=.4,DT=.01
  let u=new Float32Array(N*N),v=new Float32Array(N*N),next=new Float32Array(N*N),acid=.25,minutes=0,owed=0,steps=0
  const inside=new Uint8Array(N*N);for(let i=0;i<N*N;i++)inside[i]=Math.hypot(i%N-N/2+.5,(i/N|0)-N/2+.5)<N/2-1?1:0
  const plate=document.createElement('canvas'),p=plate.getContext('2d'),LEVELS=16,tints=[...Array(LEVELS)].map((_,i)=>blend('#b8321f','#4aa3e8',Math.min(1,(i/(LEVELS-1))**.8)));plate.width=plate.height=N
  // A front moves CELLS cells of the grid in a step, whatever the acid (measured in this model). The acid only sets how long a step lasts.
  const CELLS=.2,step=()=>{
    for(let y=1;y<N-1;y++)for(let i=y*N+1,end=y*N+N-1;i<end;i++){
      if(!inside[i])continue
      const a=u[i],w=v[i],near=(inside[i-1]?u[i-1]:a)+(inside[i+1]?u[i+1]:a)+(inside[i-N]?u[i-N]:a)+(inside[i+N]?u[i+N]:a)-4*a,pull=G*w*(a-Q)/(a+Q)
      const rate=DT/E
      next[i]=a>Q?(a+DT*near/(DX*DX)+rate*a*(1-a))/(1+rate*pull/a):Math.max(0,a+DT*near/(DX*DX)+rate*(a*(1-a)-pull))
      v[i]=w+DT*(a-w)
    }
    [u,next]=[next,u];steps++
  }
  const touch=(x,y,r=3.4)=>{for(let j=-5;j<=5;j++)for(let i=-5;i<=5;i++){const k=(y+j)*N+x+i;if(i*i+j*j<r*r&&inside[k])u[k]=1}}
  // Specks of dust start waves again and again.
  let specks=[]
  const reset=()=>{u.fill(0);v.fill(0);minutes=owed=steps=0;specks=[[62,74,900],[132,122,1130]];for(const [x,y] of specks)touch(x,y)}
  const paint=()=>{
    p.fillStyle=tints[0];p.fillRect(0,0,N,N)
    for(let y=0;y<N;y++)for(let x=0,from=0,was=0;x<=N;x++){
      const now=x<N&&inside[y*N+x]?Math.min(LEVELS-1,Math.round(v[y*N+x]*LEVELS*2.4)):0
      if(now!==was){if(was){p.fillStyle=tints[was];p.fillRect(from,y,x-from,1)}from=x;was=now}
    }
  }
  let place=[0,0,1]
  const redraw=b.sheet((c,w,h)=>{
    const sheet=frame(c,w,h),{W}=sheet,broad=W>600,R=168,x=broad?Math.min(W*.33,240):W/2,y=broad?200:196
    place=[x*sheet.k,y*sheet.k,R*sheet.k];paint()
    c.fillStyle='#00000055';c.beginPath();c.ellipse(x+5,y+9,R+7,R+6,0,0,TAU);c.fill()
    c.save();c.beginPath();c.arc(x,y,R,0,TAU);c.clip();c.imageSmoothingEnabled=true;c.drawImage(plate,x-R,y-R,2*R,2*R);c.restore()
    glass(c,()=>{c.beginPath();c.arc(x,y,R+3,0,TAU)});c.strokeStyle='#ffffff45';c.lineWidth=3;c.beginPath();c.arc(x,y,R-7,3.5,4.4);c.stroke()
    c.strokeStyle=ink.text;c.lineWidth=2;line(c,[x-R,392],[x-R+R/3,392]);sheet.words('1 cm',x-R+R/3+8,396,{big:.9})
    if(!broad)return
    const left=x+R+72,wide=Math.min(330,W-left-24);if(wide<120)return
    const {X,Y}=diagram(c,sheet,{x:left,y:92,w:wide,h:190,from:0,to:1,bottom:0,upto:14,across:say('Acid in mol/l','Säure in mol/l'),up:say('Speed in mm a minute','Tempo in mm je Minute'),ticks:[0,.25,.5,.75,1].map(n=>[n,num(n,n%.5?2:n%1?1:0)]),steps:[0,5,10].map(n=>[n,num(n)])})
    c.strokeStyle='#8fc8ff';c.lineWidth=2.4;shape(c,[...Array(51)].map((_,i)=>[X(i/50),Y(waveSpeed(i/50))]));c.stroke();shine(c,X(acid),Y(waveSpeed(acid)),20,'#ffd166');c.fillStyle='#ffd166';disc(c,X(acid),Y(waveSpeed(acid)),5)
  })
  const time=b.reading(say('Time in the dish','Zeit in der Schale')),pace=b.reading(say('The waves run','Die Wellen laufen'))
  const show=()=>{time(num(minutes,1)+' min');pace(num(waveSpeed(acid),1)+say(' mm a minute',' mm je Minute'));redraw()}
  b.slider(say('Acid','Säure'),{min:.1,max:1,step:.05,value:acid,show:n=>num(n,2)+' mol/l'},n=>{acid=n;show()})
  b.button(say('Touch with a silver wire','Mit Silberdraht berühren'),()=>{const a=Math.random()*TAU,r=Math.random()*70;touch(Math.round(N/2+Math.cos(a)*r),Math.round(N/2+Math.sin(a)*r));b.tell(say('Silver binds bromide, the brake of the reaction, and a wave starts.','Silber bindet Bromid, die Bremse der Reaktion, und eine Welle beginnt.'));redraw()})
  b.button(say('Break the waves','Wellen zerreißen'),()=>{for(let y=N/2|0;y<N;y++)for(let x=0;x<N;x++)u[y*N+x]=0;specks=[];b.tell(say('Half of the dish was stirred. Where a wave ends freely, it curls up and turns as a spiral for as long as the mixture lasts.','Die halbe Schale wurde aufgewirbelt. Wo eine Welle frei endet, rollt sie sich ein und dreht sich als Spirale, solange der Vorrat reicht.'));redraw()})
  b.button(say('New dish','Neue Schale'),()=>{reset();words();show()})
  redraw.canvas.onclick=e=>{const box=redraw.canvas.getBoundingClientRect(),[x,y,r]=place,i=(e.clientX-box.left-x)/r,j=(e.clientY-box.top-y)/r;if(i*i+j*j<.95){touch(Math.round((i+1)*N/2),Math.round((j+1)*N/2));redraw()}}
  // One second shows half a minute.
  b.clock(past=>{
    const gone=past*.5;minutes+=gone;owed=Math.min(8,owed+waveSpeed(acid)*gone/(DISH/N)/CELLS)
    while(owed>=1){step();owed--;for(const [x,y,every] of specks)if(steps%every===0)touch(x,y)}
    show()
  })
  const words=()=>b.tell(say('Red ferroin turns blue where the reaction flares up, and lights its neighbourhood like a fire in grass. Behind the wave the mixture must rest. So two waves that meet put each other out. Touch the dish to start one.','Rotes Ferroin wird blau, wo die Reaktion aufflammt, und steckt die Nachbarschaft an wie Feuer im Gras. Hinter der Welle muss die Mischung ruhen. Darum löschen zwei Wellen einander aus. Berühre die Schale, um eine zu starten.'))
  reset();for(let i=0;i<260;i++)step();words();show()
}

/** Glauber: crystals that grow into plants of stone in water glass. */
const seeds={
  copper:{name:['Copper sulphate','Kupfersulfat'],color:'#3f9fe0'},cobalt:{name:['Cobalt chloride','Cobaltchlorid'],color:'#5a55d6'},nickel:{name:['Nickel chloride','Nickelchlorid'],color:'#62c47c'},
  iron:{name:['Iron(II) chloride','Eisen(II)-chlorid'],color:'#8c8a3c'},calcium:{name:['Calcium chloride','Calciumchlorid'],color:'#eef2ee'}
}
export function garden(b){
  const FLOOR=346,SURFACE=66,UP=-Math.PI/2,CM=20 // units of the sheet in a centimetre
  let id='copper',floating=false,all=[],minutes=0,wide=300,turn=0
  // A tube grows while its crystal lasts: the skin swells with water, tears, and the lighter juice shoots up and hardens.
  const sprout=(from,x,y,way)=>{from.tubes.push({points:[[x,y]],way,wait:Math.random()*.5,run:0,knots:[],r:1.3+Math.random()*2,done:false})}
  const drop=(kind,at=.12+.76*Math.random())=>{
    const own={kind,x:at,y:floating?.35+.3*Math.random():1,left:floating?170:210+130*Math.random(),tubes:[],born:minutes},[x,y]=where(own);all.push(own);if(all.length>12)all.shift()
    for(let i=0;i<5;i++)sprout(own,x+bell()*7,y-4,floating?Math.random()*TAU:UP+bell()*.5)
  }
  const where=({x,y})=>[(x-.5)*wide,SURFACE+20+(FLOOR-SURFACE-24)*y]
  const grow=dt=>{
    // Tubes climb about seven millimetres a minute; without weight nothing lifts the juice, and all goes slower.
    const speed=(floating?.22:.7)*CM*dt
    for(const own of all)for(const t of [...own.tubes]){
      if(t.done||own.left<=0)continue
      if(t.wait>0){t.wait-=dt;continue}
      const [x,y]=t.points.at(-1),far=Math.max(0,speed)*(.6+.8*Math.random());t.way+=(floating?bell():(UP-t.way)*.1*far+bell()*.6)*Math.min(1,Math.sqrt(far))*.42
      let i=x+Math.cos(t.way)*far,j=y+Math.sin(t.way)*far
      const edge=wide/2-8;if(Math.abs(i)>edge){t.way=Math.PI-t.way;i=Math.sign(i)*edge}
      if(j<SURFACE+22||j>FLOOR-4){if(!floating){t.done=true;continue}t.way=-t.way;j=Math.max(SURFACE+22,Math.min(FLOOR-4,j))}
      t.run+=far;own.left-=far*.16
      const [q,s]=t.points.at(-2)||[x,y];if(t.points.length<2||Math.hypot(x-q,y-s)>1.6)t.points.push([i,j]);else t.points[t.points.length-1]=[i,j]
      if(t.run>9+Math.random()*50){t.run=0;t.wait=Math.random()*.9;t.way+=bell()*.7;t.knots.push(t.points.at(-1));if(own.tubes.length<11&&Math.random()<.4){const [k,l]=t.points[Math.floor(t.points.length*Math.random())];sprout(own,k,l,t.way+(Math.random()<.5?-1:1)*(.5+Math.random()*.5))}}
    }
  }
  const redraw=b.sheet((c,w,h)=>{
    const sheet=frame(c,w,h),{W}=sheet,x=W/2,room=Math.min(W-60,560)
    if(room!==wide){for(const {tubes} of all)for(const {points} of tubes)for(const at of points)at[0]*=room/wide;wide=room}
    top(c,W);beaker(c,x,352,wide+16,316,{color:'#cfe0dc',level:.92,opacity:.16})
    c.save();c.translate(x,0);c.lineCap=c.lineJoin='round'
    for(const own of all){
      const {color}=seeds[own.kind],[i,j]=where(own),dark=blend(color,'#0b1416',.55),light=blend(color,'#ffffff',.45),size=4+6*Math.max(0,own.left)/300
      for(const t of own.tubes){
        if(t.points.length>1){c.strokeStyle=dark;c.lineWidth=2*t.r+1.6;shape(c,t.points);c.stroke();c.strokeStyle=color;c.lineWidth=2*t.r;c.stroke();c.strokeStyle=light+'90';c.lineWidth=t.r*.6;c.save();c.translate(-t.r*.4,0);c.stroke();c.restore()}
        for(const [p,q] of t.knots)ball(c,p,q,t.r*1.45,light,dark)
        const [p,q]=t.points.at(-1);if(!t.done&&own.left>0)ball(c,p,q,t.r+(t.wait>0?1.8:.6),light,dark)
      }
      c.fillStyle=dark;c.strokeStyle=light;c.lineWidth=1;shape(c,[[i-size,j],[i-size*.7,j-size],[i+size*.5,j-size*1.15],[i+size,j-size*.2],[i+size*.6,j+1]],true);c.fill();c.stroke()
    }
    c.restore()
    if(floating)sheet.words(say('No weight, as in a space station','Schwerelos wie in einer Raumstation'),x,30,{align:'center',big:.95})
    // a rule beside the glass
    const rx=x-wide/2-18;if(rx>18){c.strokeStyle=ink.soft;c.lineWidth=1.2;line(c,[rx,FLOOR],[rx,FLOOR-10*CM]);for(let i=0;i<=10;i+=5){line(c,[rx-5,FLOOR-i*CM],[rx,FLOOR-i*CM]);if(i)sheet.words(i+(i===10?' cm':''),rx-8,FLOOR-i*CM+4,{align:'right',big:.85})}}
  })
  const time=b.reading(say('Time in the glass','Zeit im Glas')),high=b.reading(say('Longest tube','Längste Röhre'))
  const show=()=>{let far=0;for(const {tubes} of all)for(const {points} of tubes){const [x,y]=points[0];for(const [i,j] of points)far=Math.max(far,Math.hypot(i-x,j-y))}time(num(minutes,1)+' min');high(num(far/CM,1)+' cm');redraw()}
  const words=()=>b.tell(floating?say('Without weight nothing knows where up is. The tubes grow slowly and in all directions, as in gardens grown in space.','Ohne Gewicht weiß nichts, wo oben ist. Die Röhren wachsen langsam und nach allen Seiten, wie in Gärten, die im Weltraum gezogen wurden.')
    :say('The salt dissolves and at once forms a skin of metal silicate. Water presses in through the skin, it tears, and the juice, lighter than the water glass, shoots up and hardens into the next piece of tube. Nothing here is alive.','Das Salz löst sich und bildet sofort eine Haut aus Metallsilikat. Wasser dringt durch die Haut, sie reißt, und der Saft, leichter als das Wasserglas, schießt hoch und erstarrt zum nächsten Stück Röhre. Nichts davon lebt.'))
  b.choice(say('Salt','Salz'),Object.entries(seeds).map(([k,{name}])=>[k,say(...name)]),id,next=>{id=next;drop(id);show()})
  b.button(say('Drop in another crystal','Noch ein Kristall hinein'),()=>{drop(id);show()})
  const weight=b.button(say('Take the weight away','Schwerkraft wegnehmen'),()=>{floating=!floating;weight.setAttribute('aria-pressed',String(floating));plant();words();show()});weight.setAttribute('aria-pressed','false')
  b.button(say('New glass','Neues Glas'),()=>{plant();show()})
  const kinds=Object.keys(seeds),plant=()=>{all=[];minutes=0;for(let i=0;i<3;i++)drop(kinds[(turn+i)%kinds.length],.2+.3*i+bell()*.04);turn++}
  // One second shows a minute.
  b.clock(past=>{minutes+=past;grow(past);show()})
  plant();words();show()
}

/** The tree of Diana: a metal pushes a nobler one out of its solution. */
export function tree(b){
  const wires=['Zn','Pb','Cu','Ag'],liquids=['Ag','Cu','Pb'],COLS=150,ROWS=104,name=sign=>say(...elementOf(sign).name)
  let wire='Cu',ion='Ag',strength=.1,held=new Uint8Array(COLS*ROWS),loose=[],grown=0,count=0,fresh=[],clean=true
  const layer=document.createElement('canvas'),p=layer.getContext('2d');layer.width=COLS*4;layer.height=ROWS*4
  // The wire is bent into a little fir.
  const twigs=[[75,0,75,96],[75,22,60,34],[75,22,90,34],[75,44,54,60],[75,44,96,60],[75,68,48,88],[75,68,102,88]]
  const goes=()=>metals[wire][0]<metals[ion][0]
  const reset=()=>{
    held.fill(0);grown=0;fresh=[];clean=true
    for(const [x,y,i,j] of twigs)for(let k=0;k<=60;k++)held[Math.round(y+(j-y)*k/60)*COLS+Math.round(x+(i-x)*k/60)]=1
    count=Math.round(strength*22000);loose=[...Array(count)].map(()=>[Math.random()*COLS|0,Math.random()*ROWS|0])
  }
  const step=()=>{
    const go=goes()
    for(let k=loose.length;k--;){
      const at=loose[k],r=Math.random()*4|0;let x=at[0]+(r===0)-(r===1),y=at[1]+(r===2)-(r===3)
      x=Math.max(0,Math.min(COLS-1,x));y=Math.max(0,Math.min(ROWS-1,y))
      if(held[y*COLS+x]){if(go&&!held[at[1]*COLS+at[0]]){held[at[1]*COLS+at[0]]=2;fresh.push([...at]);grown++;loose[k]=loose.at(-1);loose.pop()}else if(held[at[1]*COLS+at[0]]===2){at[0]=x;at[1]=y}continue}
      at[0]=x;at[1]=y
    }
  }
  const colourOf=sign=>metals[sign][2]
  const redraw=b.sheet((c,w,h)=>{
    const sheet=frame(c,w,h),{W}=sheet,broad=W>640,x=broad?Math.min(W*.36,300):W/2,wide=Math.min(W-40,400),size=(wide-14)/COLS,left=x-COLS*size/2,up=352-6-ROWS*size
    if(clean){p.clearRect(0,0,layer.width,layer.height);clean=false}
    for(const [i,j] of fresh){const base=colourOf(ion);p.fillStyle=blend(base,Math.random()<.5?'#ffffff':'#20292c',Math.random()*.4);disc(p,i*4+2,j*4+2,3)}fresh=[]
    const part=count?grown/count:0,blue=ion==='Cu'?1-part:wire==='Cu'?part/2:0
    top(c,W);beaker(c,x,352,wide,ROWS*size+46,{color:blend('#dfeef2',metals.Cu[3],Math.min(1,blue*strength*8)),level:ROWS*size/(ROWS*size+36),opacity:.2+.4*Math.min(1,blue*strength*6)})
    c.save();c.beginPath();c.rect(left,up,COLS*size,ROWS*size);c.clip()
    c.fillStyle=blend(colourOf(ion),'#ffffff',.3)+'70';for(let i=0;i<loose.length;i+=3)c.fillRect(left+loose[i][0]*size,up+loose[i][1]*size,1.3,1.3);c.restore()
    c.strokeStyle=blend(colourOf(wire),'#000000',.35);const thin=goes()?1-.45*part:1
    for(const [wideness,tone] of [[5.4,blend(colourOf(wire),'#000000',.45)],[3.4,colourOf(wire)]]){c.strokeStyle=tone;c.lineWidth=wideness*thin;for(const [q,r,s,t] of twigs)line(c,[left+(q+.5)*size,r?up+r*size:up-64],[left+(s+.5)*size,up+t*size])}
    c.drawImage(layer,left,up,COLS*size,ROWS*size)
    if(!broad)return
    // the row of the metals
    const gx=x+wide/2+70,row=['Zn','Pb','Cu','Ag'],Y=v=>330-(v+.9)/1.9*250;if(W-gx<130)return
    sheet.words(say('Noble','Edel'),gx,46);sheet.words(say('Base','Unedel'),gx,368);c.strokeStyle=ink.line;c.lineWidth=1.4;line(c,[gx+8,60],[gx+8,348])
    for(const s of row){const y=Y(metals[s][0]);c.fillStyle=colourOf(s);disc(c,gx+8,y,s===wire||s===ion?8:5);sheet.words(name(s)+'  '+num(metals[s][0],2).replace('-','−')+' V',gx+26,y+5,{bold:s===wire||s===ion,color:s===wire?'#ffd166':s===ion?'#8fc8ff':ink.soft})}
  })
  const force=b.reading(say('Driving voltage','Treibende Spannung')),made=b.reading(say('Grown on the wire','Am Draht gewachsen')),lost=b.reading(say('Dissolved from it','Davon gelöst'))
  const show=()=>{
    const {grown:g,dissolved:d}=displaced(wire,ion,strength*.1*(count?grown/count:0)),volts=metals[ion][0]-metals[wire][0]
    force(volts>0?num(volts,2)+' V':say('none','keine'));made(num(g,2)+' g '+name(ion));lost(num(d,2)+' g '+name(wire));redraw()
  }
  const words=()=>b.tell(wire===ion?say('A metal in a solution of its own salt: nothing changes.','Ein Metall in der Lösung seines eigenen Salzes: Nichts ändert sich.')
    :!goes()?say(`${name(wire)} is nobler than ${name(ion).toLowerCase()} and does not give its electrons away. Nothing happens.`,`${name(wire)} ist edler als ${name(ion)} und gibt seine Elektronen nicht her. Nichts geschieht.`)
    :say(`Atoms of the wire give their electrons to the ions of ${name(ion).toLowerCase()} and go into the water. The ions become metal. An ion wandering about meets the tips first, so the tips grow and make twigs.`,`Atome des Drahts geben ihre Elektronen an die Ionen von ${name(ion)} ab und gehen ins Wasser. Die Ionen werden zu Metall. Ein umherirrendes Ion trifft zuerst auf die Spitzen, darum wachsen die Spitzen und bilden Zweige.`))
  const again=()=>{reset();words();show()}
  b.choice(say('Wire','Draht'),wires.map(s=>[s,name(s)]),wire,s=>{wire=s;again()})
  b.choice(say('Dissolved as nitrate','Gelöst als Nitrat'),liquids.map(s=>[s,say(name(s)+' nitrate',{Ag:'Silbernitrat',Cu:'Kupfernitrat',Pb:'Bleinitrat'}[s])]),ion,s=>{ion=s;again()})
  b.slider(say('Strength of the solution','Stärke der Lösung'),{min:.02,max:.2,step:.01,value:strength,show:n=>num(n,2)+' mol/l'},n=>{strength=n;again()})
  b.button(say('New wire','Neuer Draht'),again)
  b.clock(()=>{for(let i=0;i<5;i++)step();show()})
  again()
}
