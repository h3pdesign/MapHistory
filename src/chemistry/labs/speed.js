import {ball,disc,ink,line,num,say,shine} from '../../labs/bench.js'
import {beaker,diagram,frame,shape,top} from './glass.js'
import {blueAfter} from './laws.js'

// Why heat and a catalyst make a reaction fast: particles that react only when they hit each other hard enough.
export function collisions(b){
  const R=7.5,TALL=300
  let kelvin=300,barrier=50,helper=false,all=[],flashes=[],t=0,hits=0,good=0,log=[],start=0
  let wide=300
  const need=()=>barrier*(helper?.45:1)
  // In this flat world the hardness of a hit has the mean kT; 1 kT at 300 K stands for 12 kJ/mol, so that something happens in minutes, not years.
  const speedAt=k=>78*Math.sqrt(k/300),per=()=>12*(kelvin/300)
  const reset=()=>{all=[...Array(84)].map((_,i)=>{const a=Math.random()*7,v=speedAt(kelvin)*(.5+Math.random());return {x:R+(i%12+.5)/12*(wide-2*R),y:R+((i/12|0)+.5)/7*(TALL-2*R),vx:Math.cos(a)*v,vy:Math.sin(a)*v,kind:i%2}});t=hits=good=0;log=[[0,0]];flashes=[]}
  const told=()=>b.tell(helper?say('On the catalyst the particles find a way over a lower hill. It is not used up. Our bodies have thousands of them, the enzymes, and every petrol car has one with platinum metals.','Am Katalysator finden die Teilchen einen Weg über einen niedrigeren Berg. Er wird nicht verbraucht. Unser Körper hat Tausende davon, die Enzyme, und jeder Benziner hat einen mit Platinmetallen.')
    :kelvin>=400?say('Hotter by a third, and nearly three times as many hits are hard enough. That makes the reaction fast, not that the particles meet a little more often. With real molecules at this hill it would be 150 times as many.','Ein Drittel heißer, und fast dreimal so viele Stöße sind hart genug. Das macht die Reaktion schnell, nicht dass die Teilchen sich etwas öfter treffen. Bei echten Molekülen und diesem Berg wären es 150-mal so viele.')
    :say('Red and blue react only when they hit each other hard enough. Most bounce off. Here every hit is five times as hard as in reality, or you would wait for years. Svante Arrhenius found this law in 1889.','Rot und Blau reagieren nur, wenn sie hart genug zusammenstoßen. Die meisten prallen ab. Hier ist jeder Stoß fünfmal so hart wie in Wirklichkeit, sonst wartete man jahrelang. Svante Arrhenius fand dieses Gesetz 1889.'))
  b.slider(say('Temperature','Temperatur'),{min:200,max:600,step:10,value:kelvin,show:v=>num(v-273)+' °C'},v=>{const k=Math.sqrt(v/kelvin);for(const p of all){p.vx*=k;p.vy*=k}kelvin=v;told();draw()})
  b.slider(say('Hill of energy','Energieberg'),{min:10,max:100,step:5,value:barrier,show:v=>num(v)+' kJ/mol'},v=>{barrier=v;draw()})
  const hot=b.button(say('Add a catalyst','Katalysator zugeben'),()=>{helper=!helper;hot.setAttribute('aria-pressed',String(helper));told();draw()});hot.setAttribute('aria-pressed','false')
  b.button(say('Start anew','Neu beginnen'),()=>{reset();draw()})
  const done=b.reading(say('Has reacted','Hat reagiert')),many=b.reading(say('Hits of red and blue','Stöße Rot mit Blau')),part=b.reading(say('Of these hard enough','Davon hart genug'))
  const share=()=>all.filter(p=>p.kind===2).length/all.length
  const step=dt=>{
    if(!all.length)return
    t+=dt
    for(const p of all){p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.x<R&&p.vx<0||p.x>wide-R&&p.vx>0)p.vx*=-1;if(p.y<R&&p.vy<0||p.y>TALL-R&&p.vy>0)p.vy*=-1;p.x=Math.max(R,Math.min(wide-R,p.x));p.y=Math.max(R,Math.min(TALL-R,p.y))}
    for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){
      const p=all[i],q=all[j],dx=q.x-p.x,dy=q.y-p.y,d=dx*dx+dy*dy
      if(d>4*R*R||!d)continue
      const l=Math.sqrt(d),nx=dx/l,ny=dy/l,v=(p.vx-q.vx)*nx+(p.vy-q.vy)*ny
      if(v<=0)continue
      if(p.kind+q.kind===1&&p.kind!==q.kind){
        // Energy of the hit along the line between them, in units of kT
        const hard=v*v/(2*speedAt(kelvin)**2)
        hits++;if(hard*per()>need()){good++;p.kind=q.kind=2;flashes.push({x:(p.x+q.x)/2,y:(p.y+q.y)/2,life:.5})}
      }
      p.vx-=v*nx;p.vy-=v*ny;q.vx+=v*nx;q.vy+=v*ny
    }
    for(const f of flashes)f.life-=dt;flashes=flashes.filter(f=>f.life>0)
    if(t-log.at(-1)[0]>.5)log.push([t,share()])
    if(log.length>400)log=log.filter((_,i)=>i%2===0)
    draw()
  }
  const draw=b.sheet((c,w,h)=>{
    const sheet=frame(c,w,h),{W}=sheet,next=Math.round(W<620?W*.52:Math.min(560,W*.55)),x0=20,y0=50
    if(next!==wide||!all.length){for(const p of all)p.x*=next/wide;wide=next;if(!all.length)reset()}
    c.fillStyle='#0a1316c0';c.strokeStyle='#cfe6ea90';c.lineWidth=2;c.beginPath();c.roundRect(x0,y0,wide,TALL,8);c.fill();c.stroke()
    if(helper){c.fillStyle='#c9b98a';for(let i=0;i<wide/13-1;i++)disc(c,x0+10+i*13,y0+TALL+4,6)}
    c.save();c.translate(x0,y0);for(const f of flashes)shine(c,f.x,f.y,34*(1.2-f.life),'#ffd166');for(const p of all)ball(c,p.x,p.y,R,...[['#f2685c','#7d201a'],['#5aa8f0','#173f70'],['#d6b4ff','#5b3691']][p.kind]);c.restore()
    const left=x0+wide+56,room=W-left-22
    // the hill
    const base=170,scale=1.05,hill=v=>shape(c,[...Array(41)].map((_,i)=>{const k=i/40;return [left+k*room,base-Math.exp(-(((k-.48)/.15)**2))*v*scale+k*k*(3-2*k)*22]}))
    sheet.words(room>200?say('Energy on the way','Energie auf dem Weg'):say('Energy','Energie'),left,40);c.lineWidth=2.6
    if(helper){c.strokeStyle='#8fa5a870';hill(barrier);c.stroke()}
    c.strokeStyle='#ffd166';hill(need());c.stroke()
    const mean=base-per()*scale;c.strokeStyle='#ff8f5c';c.lineWidth=1.4;c.setLineDash([4,4]);line(c,[left,mean],[left+room,mean]);c.setLineDash([]);sheet.words(room>200?say('mean energy of a hit','mittlere Energie eines Stoßes'):say('mean hit','mittlerer Stoß'),left+room,room>200?mean-6:base+36,{align:'right',color:'#ffb48f',big:.9})
    const far=Math.max(30,t),{X,Y}=diagram(c,sheet,{x:left,y:240,w:room,h:106,from:0,to:far,bottom:0,upto:1,up:say('Has reacted','Hat reagiert'),steps:[[0,'0'],[1,'100 %']],ticks:[[far,num(far)+' s']]})
    c.strokeStyle='#d6b4ff';c.lineWidth=2.4;shape(c,[...log,[t,share()]].map(([a,q])=>[X(a),Y(q)]));c.stroke()
    done(num(share()*100)+' %');many(num(hits));part(hits?num(good/hits*100,good/hits<.1?1:0)+' %':'–')
  })
  b.clock(step);told()
}

/** Landolt: two clear liquids, and after a time that can be calculated all is blue at once. */
export function iodine(b){
  const LONG=120
  let iodate=.02,sulphite=.015,celsius=20,at=-1,pour=0,runs=[],due=0
  const last=()=>blueAfter(iodate,sulphite,celsius)
  // The sulphite goes faster and faster, for the iodide and acid that it makes speed the reaction up.
  const left=t=>due===Infinity?Math.max(0,1-t/60):t>=due?0:1-(Math.exp(4*t/due)-1)/(Math.exp(4)-1)
  const draw=b.sheet((c,w,h)=>{
    const sheet=frame(c,w,h),{W}=sheet,broad=W>600,x=broad?Math.min(W*.27,220):W/2,wide=Math.min(230,W-60),blue=at>=due&&due>0&&at>=0,low=broad?352:236,tall=broad?230:150
    if(broad)top(c,W);const poured=Math.min(1,pour)
    beaker(c,x,low,wide,tall,{color:blue?'#141a4a':'#dcebee',level:.4+.4*poured,opacity:blue?.95:.3})
    if(pour<1){
      // the second glass, tipped over the first
      c.save();c.translate(x+wide*.42,low-tall-26);c.rotate(-.35-1.1*pour);c.strokeStyle='#cfe6ea';c.lineWidth=1.8;c.fillStyle='#dcebee40';shape(c,[[-22,-58],[-22,0],[22,0],[22,-58]]);c.fillRect(-20,-46*(1-pour),40,46*(1-pour)-1);c.stroke();c.restore()
      if(pour>0){c.strokeStyle='#dcebeea0';c.lineWidth=5;line(c,[x+wide*.22,low-tall-20],[x+wide*.18,low-tall*.45])}
    }
    sheet.words(at<0?say('ready','bereit'):num(Math.min(at,due),1)+' s',x,low-tall*.36,{align:'center',big:1.9,bold:true,color:blue?'#fff':'#e6eeec'})
    const gx=broad?x+wide/2+86:46,room=W-gx-26,gy=broad?70:274,gh=broad?110:70
    const {X,Y}=diagram(c,sheet,{x:gx,y:gy,w:room,h:gh,from:0,to:LONG,bottom:0,upto:1,up:say('Hydrogen sulphite left','Hydrogensulfit übrig'),across:broad?say('Seconds','Sekunden'):'',ticks:[0,30,60,90,120].map(n=>[n,num(n)]),steps:[[0,'0'],[1,'100 %']]})
    if(at>=0){const end=Math.min(at,LONG);c.strokeStyle='#ffd166';c.lineWidth=2.4;shape(c,[...Array(80)].map((_,i)=>[X(end*i/79),Y(left(end*i/79))]));c.stroke();if(blue&&due<LONG){c.strokeStyle='#8f9bff';c.lineWidth=3;line(c,[X(due),gy],[X(due),gy+gh])}}
    if(!broad)return
    sheet.words(say('Your last runs','Deine letzten Versuche'),gx,250,{big:.9});if(!runs.length)sheet.words('–',gx,274)
    runs.forEach(([a,s,t,sec],i)=>{const y=266+i*21,far=Math.min(1,sec/LONG);c.fillStyle='#5a66d8';c.fillRect(gx,y,Math.max(3,far*room*.5),13);sheet.words(num(sec,1)+' s · '+num(a*1000)+' / '+num(s*1000)+' mmol/l · '+num(t)+' °C',gx+far*room*.5+8,y+11,{big:.82})})
  })
  const guess=b.reading(say('Calculated','Berechnet'))
  const show=()=>{guess(last()===Infinity?say('never blue','nie blau'):num(last(),1)+' s');draw()}
  const empty=()=>{at=-1;pour=0;words();show()}
  b.slider(say('Iodate','Iodat'),{min:10,max:40,value:iodate*1000,show:v=>num(v)+' mmol/l'},v=>{iodate=v/1000;empty()})
  b.slider(say('Hydrogen sulphite','Hydrogensulfit'),{min:10,max:40,value:sulphite*1000,show:v=>num(v)+' mmol/l'},v=>{sulphite=v/1000;empty()})
  b.slider(say('Temperature','Temperatur'),{min:0,max:40,value:celsius,show:v=>num(v)+' °C'},v=>{celsius=v;empty()})
  b.button(say('Pour together','Zusammengießen'),()=>{due=last();at=-1;pour=.001;words();show()})
  const words=()=>b.tell(pour&&at>=0&&at>=due?say('Blue at a stroke. Only when the last hydrogen sulphite is gone can iodine stay, and starch turns it dark blue. Halve one of the two, and it takes twice as long.','Schlagartig blau. Erst wenn das letzte Hydrogensulfit weg ist, kann Iod bestehen bleiben, und Stärke färbt es tiefblau. Halbiere einen der beiden Stoffe, und es dauert doppelt so lang.')
    :pour&&due===Infinity?say('This stays clear for ever: three parts of hydrogen sulphite use up one part of iodate, and nothing is left to make iodine.','Das bleibt für immer klar: Drei Teile Hydrogensulfit verbrauchen einen Teil Iodat, und nichts bleibt übrig, um Iod zu bilden.')
    :pour?say('It looks as if nothing happened. But iodine forms all the time, and hydrogen sulphite destroys it at once.','Es sieht aus, als geschähe nichts. Doch ständig entsteht Iod, und Hydrogensulfit zerstört es sofort.')
    :say('Two liquids as clear as water: iodate in one, hydrogen sulphite and starch in the other. Pour them together and wait.','Zwei wasserklare Flüssigkeiten: Iodat in der einen, Hydrogensulfit und Stärke in der anderen. Gieß sie zusammen und warte.'))
  b.clock(past=>{
    if(!pour)return
    if(pour<1){pour=Math.min(1,pour+past*1.6);if(pour===1){at=0;words()}return draw()}
    const before=at<due;at+=past
    if(before&&at>=due){runs.unshift([iodate,sulphite,celsius,due]);runs.length=Math.min(5,runs.length);words()}
    if(at<due+.5||due===Infinity&&at<LONG)draw()
  })
  words();show()
}
