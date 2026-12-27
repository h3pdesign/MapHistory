import {ball,disc,ink,line,num,say,shine} from '../../labs/bench.js'
import {diagram,frame,shape} from './glass.js'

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
    :kelvin>=400?say('Hotter by a third, but many times as fast: not because the particles meet more often, but because far more of the hits are hard enough.','Ein Drittel heißer, aber um ein Vielfaches schneller: nicht weil die Teilchen sich öfter treffen, sondern weil weit mehr Stöße hart genug sind.')
    :say('Red and blue react only when they hit each other hard enough. Most bounce off. Svante Arrhenius found this law in 1889.','Rot und Blau reagieren nur, wenn sie hart genug zusammenstoßen. Die meisten prallen ab. Svante Arrhenius fand dieses Gesetz 1889.'))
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
        const hard=v*v/(2*speedAt(kelvin)**2)*2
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
