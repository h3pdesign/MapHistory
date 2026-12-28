import {tone} from '../exhibits/stage.js'
import {arrow,ball,disc,ink,lightColour,line,num,say,shine} from './bench.js'

const rad=Math.PI/180
/** Newton: white light through a prism. */
export function prism(b){
  // Refraction by wavelength in micrometres, after Cauchy
  const glasses={crown:[1.5046,.0042],flint:[1.728,.01342],water:[1.324,.0031]}
  let glass='flint',tilt=60
  const bent=nm=>{
    const [p,q]=glasses[glass],n=p+q/(nm/1000)**2,first=Math.asin(Math.sin(tilt*rad)/n),second=60*rad-first,out=n*Math.sin(second)
    return {first,out:Math.abs(out)<1?Math.asin(out):null}
  }
  const redraw=b.sheet((c,w,h)=>{
    const side=Math.min(w*.5,h*.72),tall=side*Math.sqrt(3)/2,x=w*.44,top=h*.5-tall*.55,A=[x,top],L=[x-side/2,top+tall],R=[x+side/2,top+tall]
    // Light enters the left face in its middle. The face rises to the right by 60 degrees.
    const into=[(A[0]+L[0])/2,(A[1]+L[1])/2],normal=-150*rad,from=normal+tilt*rad*-1
    c.fillStyle='#bfe3ec22';c.strokeStyle='#bfe3ec';c.beginPath();c.moveTo(...A);c.lineTo(...L);c.lineTo(...R);c.closePath();c.fill();c.stroke()
    c.strokeStyle='#fff';c.lineWidth=3;line(c,[into[0]+Math.cos(from)*w,into[1]+Math.sin(from)*w],into)
    c.setLineDash([4,5]);c.lineWidth=1;c.strokeStyle='#ffffff66';line(c,[into[0]+Math.cos(normal)*60,into[1]+Math.sin(normal)*60],[into[0]-Math.cos(normal)*40,into[1]-Math.sin(normal)*40]);c.setLineDash([])
    c.globalCompositeOperation='lighter'
    for(let nm=400;nm<=700;nm+=4){
      const {first,out}=bent(nm);if(out===null)continue
      // Inside: from the inward normal, which points 30 degrees downwards, turned by the angle of refraction upwards
      const way=30*rad-first,dx=Math.cos(way),dy=Math.sin(way),ex=R[0]-A[0],ey=R[1]-A[1],det=dx*ey-dy*ex,s=((A[0]-into[0])*ey-(A[1]-into[1])*ex)/det,hit=[into[0]+dx*s,into[1]+dy*s]
      const leave=-30*rad+out
      if(hit[1]>R[1]||hit[1]<A[1])continue
      c.strokeStyle=lightColour(nm);c.globalAlpha=.16;c.lineWidth=2;line(c,into,hit);c.globalAlpha=.5;line(c,hit,[hit[0]+Math.cos(leave)*w,hit[1]+Math.sin(leave)*w])
    }
    c.globalCompositeOperation='source-over';c.globalAlpha=1
  })
  const red=b.reading(say('Red turns by','Rot wird abgelenkt um')),violet=b.reading(say('Violet turns by','Violett wird abgelenkt um')),fan=b.reading(say('Width of the fan','Breite des Fächers'))
  const show=()=>{
    const turn=nm=>{const {out}=bent(nm);return out===null?null:tilt+out/rad-60},r=turn(700),v=turn(400),text=x=>x===null?say('stays inside','bleibt im Glas'):num(x,1)+'°'
    red(text(r));violet(text(v));fan(r===null||v===null?'—':num(v-r,1)+'°')
    b.tell(v===null?say('At this angle the light no longer gets out on the other side: it is reflected inside.','Bei diesem Winkel kommt das Licht auf der anderen Seite nicht mehr heraus: Es wird innen zurückgeworfen.')
      :say('Every colour is bent by its own amount, violet most and red least. White light is a mixture, and the prism only sorts it. Newton sent one colour through a second prism, and it stayed as it was.','Jede Farbe wird verschieden stark gebrochen, Violett am meisten und Rot am wenigsten. Weißes Licht ist ein Gemisch, das Prisma sortiert es nur. Newton schickte eine einzelne Farbe durch ein zweites Prisma, und sie blieb, wie sie war.'))
    redraw()
  }
  b.slider(say('Angle of the ray','Winkel des Strahls'),{min:25,max:85,value:tilt,show:v=>num(v)+'°'},v=>{tilt=v;show()})
  b.choice(say('Prism','Prisma'),[['crown',say('Window glass','Fensterglas')],['flint',say('Flint glass','Flintglas')],['water',say('Water','Wasser')]],glass,v=>{glass=v;show()})
  show()
}
/** Young: light through two slits. */
export function slits(b){
  let nm=590,gap=.2,single=false
  const FAR=2,WIDE=.04
  const strength=x=>{const u=Math.PI*WIDE*1e-3*x/(nm*1e-9*FAR),one=u?(Math.sin(u)/u)**2:1,v=Math.PI*gap*1e-3*x/(nm*1e-9*FAR);return one*(single?1:Math.cos(v)**2)}
  const redraw=b.sheet((c,w,h)=>{
    const wall=w*.2,screen=w*.68,mid=h/2,half=.02,colour=lightColour(nm),open=single?[mid]:[mid-h*.07-gap*18,mid+h*.07+gap*18]
    c.strokeStyle=colour;c.lineWidth=1.4
    for(let x=wall%14;x<wall;x+=14){c.globalAlpha=.55;line(c,[x,h*.08],[x,h*.92])}
    c.save();c.beginPath();c.rect(wall,0,screen-wall,h);c.clip()
    for(const y of open)for(let r=10;r<w;r+=14){c.globalAlpha=Math.max(.05,.6-r/w);c.beginPath();c.arc(wall,y,r,-1.4,1.4);c.stroke()}
    c.restore();c.globalAlpha=1
    c.strokeStyle=ink.text;c.lineWidth=5;let last=h*.04
    for(const y of open){line(c,[wall,last],[wall,y-6]);last=y+6}
    line(c,[wall,last],[wall,h*.96])
    // The screen from the front, and the brightness as a curve
    for(let y=0;y<h;y++){c.globalAlpha=strength((y-mid)/mid*half);c.fillStyle=colour;c.fillRect(screen,y,w*.09,1.2)}
    c.globalAlpha=1;c.strokeStyle='#ffffff66';c.lineWidth=1;c.strokeRect(screen,1,w*.09,h-2)
    c.strokeStyle=ink.text;c.lineWidth=1.6;c.beginPath();for(let y=0;y<=h;y++)c[y?'lineTo':'moveTo'](screen+w*.11+strength((y-mid)/mid*half)*w*.18,y);c.stroke()
    c.fillStyle=ink.soft;c.textAlign='left';c.fillText(say('Screen','Schirm'),screen,h-8);c.fillText(single?say('One slit','Ein Spalt'):say('Two slits','Zwei Spalte'),wall+8,18)
  })
  const wide=b.reading(say('From one bright stripe to the next: λ · L ÷ d','Von einem hellen Streifen zum nächsten: λ · L ÷ d'))
  const show=()=>{
    wide(single?'—':num(nm*1e-9*FAR/(gap*1e-3)*1000,1)+' mm')
    b.tell(single?say('One slit alone gives one broad bright patch.','Ein Spalt allein gibt einen breiten hellen Fleck.'):say('Light plus light gives darkness in some places, because waves cancel each other there. Particles flying straight on could not do that. From the width of the stripes Young worked out how short the waves are.','Licht und Licht ergibt an manchen Stellen Dunkelheit, weil Wellen sich dort auslöschen. Geradeaus fliegende Teilchen könnten das nicht. Aus der Breite der Streifen errechnete Young, wie kurz die Wellen sind.'))
    redraw()
  }
  b.slider(say('Wavelength λ','Wellenlänge λ'),{min:400,max:700,step:5,value:nm,show:v=>num(v)+' nm'},v=>{nm=v;show()})
  b.slider(say('Distance of the slits d','Abstand der Spalte d'),{min:.1,max:.5,step:.02,value:gap,show:v=>num(v,2)+' mm'},v=>{gap=v;show()})
  b.choice(say('Slits','Spalte'),[[false,say('Two slits','Zwei Spalte')],[true,say('One slit','Ein Spalt')]],single,v=>{single=v;show()})
  show()
}
/** Rutherford: alpha particles at a gold foil. */
export function foil(b){
  let model='nucleus',aim=12,energy=7.7
  // Distance in femtometres at which a head-on particle turns back: 1.44 MeV fm times both charges by the energy
  const back=()=>1.44*2*79/energy,turned=p=>model==='nucleus'?2*Math.atan(back()/2/p)/rad:.02
  const track=(p,range)=>{
    // Steps along the way under the push of the nucleus, in units of the energy
    const d=back(),points=[];let x=-range,y=p,vx=1,vy=0
    for(let i=0;i<1600&&Math.abs(x)<=range&&Math.abs(y)<=range;i++){
      const r=Math.hypot(x,y),dt=Math.min(range/90,r*.05)
      const f=model==='nucleus'?d/2/r**3:0
      vx+=f*x*dt;vy+=f*y*dt;x+=vx*dt;y+=vy*dt;points.push([x,y])
    }
    return points
  }
  const redraw=b.sheet((c,w,h)=>{
    const range=170,k=Math.min(w,h*1.25)/2/range*1.05,at=([x,y])=>[w/2+x*k,h/2-y*k],reach=w/2/k
    if(model==='plum'){const g=c.createRadialGradient(w/2,h/2,10,w/2,h/2,h*.48);g.addColorStop(0,'#ff8f5c44');g.addColorStop(1,'#ff8f5c18');c.fillStyle=g;disc(c,w/2,h/2,h*.48);c.fillStyle=ink.cool;for(let i=0;i<34;i++)disc(c,w/2+Math.cos(i*2.4)*Math.sqrt(i/34)*h*.45,h/2+Math.sin(i*2.4)*Math.sqrt(i/34)*h*.45,3)}
    for(let p=-120;p<=120;p+=12){if(!p)continue;c.strokeStyle='#ffd16618';c.lineWidth=5;const way=track(p,Math.max(range,reach)).map(at);line(c,...way);c.strokeStyle='#ffd16677';c.lineWidth=1.3;line(c,...way)}
    {const way=track(aim,Math.max(range,reach)).map(at);c.strokeStyle='#ffd16633';c.lineWidth=10;line(c,...way);c.strokeStyle=ink.sun;c.lineWidth=3;line(c,...way)}
    if(model==='nucleus'){shine(c,w/2,h/2,h*.28,ink.warm);ball(c,w/2,h/2,Math.max(8,7.3*k),ink.warm,'#a8391a');c.fillStyle=ink.text;c.fillText(say('Nucleus of gold','Goldkern'),w/2+14,h/2+24)}
    c.fillStyle=ink.soft;c.fillText(say('Alpha particles','Alphateilchen'),10,18);c.strokeStyle=ink.soft;arrow(c,10,30,70,30)
  })
  const angle=b.reading(say('This one is turned by','Dieses wird abgelenkt um')),near=b.reading(say('Closest point, head-on','Nächster Punkt bei geradem Stoß'))
  const show=()=>{
    angle(model==='nucleus'?num(turned(aim),1)+'°':say('hardly at all','fast gar nicht'));near(model==='nucleus'?num(back(),1)+' fm':'—')
    b.tell(model==='nucleus'?say('Most fly past, a few are thrown back. Only a tiny, heavy centre with a strong charge can do that. If the atom were as wide as this screen, the nucleus would be far too small to see: the picture shows only its closest surroundings.','Die meisten fliegen vorbei, wenige werden zurückgeworfen. Das kann nur ein winziger, schwerer Kern mit starker Ladung. Wäre das Atom so breit wie dieser Schirm, sähe man den Kern gar nicht: Das Bild zeigt nur seine nächste Umgebung.')
      :say('In Thomson’s atom the charge is spread out. Nothing there is strong enough to throw a fast particle back. But some did come back, about one in 8,000.','In Thomsons Atom ist die Ladung verteilt. Nichts darin ist stark genug, um ein schnelles Teilchen zurückzuwerfen. Einige kamen aber zurück, etwa eines von 8000.'))
    redraw()
  }
  b.slider(say('Aimed past the centre by','Gezielt neben die Mitte um'),{min:1,max:120,value:aim,show:v=>num(v)+' fm'},v=>{aim=v;show()})
  b.slider(say('Energy','Energie'),{min:4,max:9,step:.1,value:energy,show:v=>num(v,1)+' MeV'},v=>{energy=v;show()})
  b.choice(say('Model of the atom','Modell des Atoms'),[['plum',say('Thomson 1904','Thomson 1904')],['nucleus',say('Rutherford 1911','Rutherford 1911')]],model,v=>{model=v;show()})
  show()
}
/** Foucault: a pendulum shows that the Earth turns. */
export function pendulum(b){
  let place=48.85,hours=0,trail=[],swing=0
  const rate=()=>15.041*Math.sin(place*rad)
  const redraw=b.sheet((c,w,h)=>{
    const r=Math.min(w,h)*.42,x=w/2,y=h/2
    c.strokeStyle=ink.grid;c.lineWidth=1;for(let i=0;i<24;i++){const a=i*15*rad;c.strokeStyle=i%6?ink.grid:ink.line;line(c,[x+Math.cos(a)*r*.95,y+Math.sin(a)*r*.95],[x+Math.cos(a)*r*1.05,y+Math.sin(a)*r*1.05])}
    c.beginPath();c.arc(x,y,r*1.05,0,7);c.stroke()
    c.strokeStyle='#ffd16688';c.lineWidth=1;if(trail.length)line(c,...trail.map(([px,py])=>[x+px*r,y+py*r]))
    const a=-rate()*hours*rad*-1-Math.PI/2,[px,py]=trail.at(-1)||[0,0]
    c.strokeStyle='#e6eeec66';c.setLineDash([5,6]);line(c,[x-Math.cos(a)*r,y-Math.sin(a)*r],[x+Math.cos(a)*r,y+Math.sin(a)*r]);c.setLineDash([])
    const g=c.createRadialGradient(x+px*r-4,y+py*r-5,2,x+px*r,y+py*r,14);g.addColorStop(0,'#fff3c4');g.addColorStop(1,'#a9781f');c.fillStyle=g;disc(c,x+px*r,y+py*r,13)
    c.fillStyle=ink.soft;c.textAlign='center';c.fillText(say('Seen from above','Von oben gesehen'),x,h-6)
  })
  const turn=b.reading(say('The swing turns by 15° · sin φ','Die Schwingung dreht sich um 15° · sin φ')),round=b.reading(say('Once round in','Einmal herum in')),past=b.reading(say('Time passed','Vergangene Zeit'))
  const show=()=>{
    const v=rate();turn(num(Math.abs(v),1)+say('° an hour','° je Stunde'));round(Math.abs(v)<.05?say('never','nie'):num(360/Math.abs(v),1)+say(' hours',' Stunden'));past(num(hours,1)+say(' hours',' Stunden'))
    b.tell(Math.abs(place)<1?say('At the equator the swing keeps its direction.','Am Äquator behält die Schwingung ihre Richtung.'):place<0?say('South of the equator the swing turns the other way, against the clock.','Südlich des Äquators dreht sich die Schwingung andersherum, gegen den Uhrzeigersinn.'):say('Nothing pushes the pendulum aside. It is the floor that turns under it, together with the Earth. In the Panthéon in Paris the wire was 67 metres long, and visitors could watch it happen. The swings are drawn much slower here.','Nichts stößt das Pendel zur Seite. Der Boden dreht sich unter ihm, zusammen mit der Erde. Im Pariser Panthéon war der Draht 67 Meter lang, und Besucher konnten zusehen. Die Schwingungen sind hier viel langsamer gezeichnet.'))
    redraw()
  }
  const reset=()=>{hours=0;trail=[];swing=0}
  const slide=b.slider(say('Latitude φ','Breite φ'),{min:-90,max:90,value:Math.round(place),show:v=>num(Math.abs(v))+'°'+(v<0?' S':v>0?' N':'')},v=>{place=v;reset();show()})
  b.choice(say('Places','Orte'),[[90,say('North Pole','Nordpol')],[48.85,'Paris'],[0,say('Equator','Äquator')],[-33.9,'Sydney']],place,v=>{place=v;slide.value=Math.round(v);reset();show()})
  b.clock(dt=>{
    for(let i=0;i<4;i++){hours+=dt*.3;swing+=dt*.55;const a=rate()*hours*rad-Math.PI/2,s=Math.cos(swing*2)*.93;trail.push([Math.cos(a)*s,Math.sin(a)*s])}
    if(trail.length>9000)trail.splice(0,2000)
    show()
  })
  show()
}
/** Doppler: rings of sound from something that passes. */
export function doppler(b){
  const C=343,TONE=440,SLOW=50,SPAN=14,AWAY=2,HALF=SPAN/2+1.5 // metres; everything runs fifty times slower
  let v=85,x=-HALF,t=0,rings=[],due=0
  const ahead=()=>TONE/(1-v/C),behind=()=>TONE/(1+v/C)
  // What the ear hears of the sound that left at the place p: its pitch, and the place of the source when it arrives.
  const heard=p=>{const r=Math.hypot(p,AWAY);return [TONE/(1+v/C*p/r),p+r*v/C]}
  const redraw=b.sheet((c,w,h)=>{
    const s=w/SPAN,at=[w/2,h*.36],ear=[w/2,h*.36+AWAY*s*.8],floor=h*.66
    c.save();c.beginPath();c.rect(0,0,w,floor);c.clip();c.lineWidth=1.6
    for(const [from,then] of rings){const r=(t-then)*C/SLOW,far=r*s;c.strokeStyle='#5cc8ff'+Math.round(Math.max(20,200-r*13)).toString(16).padStart(2,'0');c.beginPath();c.arc(at[0]+from*s,at[1],far,0,7);c.stroke()}
    if(v>C){const a=Math.asin(C/v),L=w*1.5;c.strokeStyle='#ffd166';c.lineWidth=2.4;for(const q of [-1,1])line(c,[at[0]+x*s,at[1]],[at[0]+x*s-Math.cos(a)*L,at[1]+q*Math.sin(a)*L])}
    c.restore();c.strokeStyle=ink.grid;c.lineWidth=1;line(c,[0,at[1]],[w,at[1]])
    shine(c,at[0]+x*s,at[1],24,'#ff8f5c');ball(c,at[0]+x*s,at[1],9,'#ff8f5c','#8f3716');c.strokeStyle='#ff8f5c';c.lineWidth=2;if(v)arrow(c,at[0]+x*s+13,at[1],at[0]+x*s+17+Math.min(70,v*.16),at[1])
    c.fillStyle=ink.sun;disc(c,...ear,6);c.fillStyle=ink.text;c.fillText(say('Your ear','Dein Ohr'),ear[0]+12,ear[1]+5)
    // Pitch heard while it passes
    const gx=54,gw=w-gx-20,gy=floor+22,gh=h-gy-26,low=200,high=v<C?Math.min(4000,Math.max(900,ahead()*1.1)):900,X=p=>gx+(p+HALF)/(2*HALF)*gw,Y=f=>gy+gh-Math.log(Math.min(high,f)/low)/Math.log(high/low)*gh
    c.strokeStyle=ink.grid;c.lineWidth=1;c.fillStyle=ink.soft;c.textAlign='right';for(const f of [220,440,880]){line(c,[gx,Y(f)],[gx+gw,Y(f)]);c.fillText(f+' Hz',gx-6,Y(f)+4)}
    c.textAlign='left';c.fillText(say('Pitch at your ear while it passes','Tonhöhe an deinem Ohr, während es vorbeizieht'),gx,gy-7)
    if(v<C){
      c.strokeStyle=ink.sun;c.lineWidth=2.4;c.save();c.beginPath();c.rect(gx,gy-2,gw,gh+4);c.clip();line(c,...Array.from({length:240},(_,i)=>{const [f,p]=heard(-60+i*70/239);return [X(p),Y(f)]}));c.restore()
      c.strokeStyle='#ff8f5c';c.lineWidth=1.4;line(c,[X(x),gy],[X(x),gy+gh])
    }else c.fillText(say('Silence, then a bang','Stille, dann ein Knall'),gx+12,gy+gh*.3)
  })
  const front=b.reading(say('Before it','Vor ihm')),back=b.reading(say('Behind it','Hinter ihm')),step=b.reading(say('The tone drops by','Der Ton fällt um'))
  const show=()=>{
    front(v<C?num(ahead())+' Hz':say('nothing to hear','nichts zu hören'));back(num(behind())+' Hz');step(v<C?num(12*Math.log2(ahead()/behind()),1)+say(' semitones',' Halbtöne'):'—')
    b.tell(v>=C?say('Faster than its own sound. The rings no longer get ahead; they pile up into a cone, and whoever it sweeps over hears a bang.','Schneller als der eigene Schall. Die Ringe kommen nicht mehr voraus, sie häufen sich zu einem Kegel, und wen er überstreicht, der hört einen Knall.')
      :say('Each ring spreads from the place where it was made. Before the source the rings are crowded, and the ear counts more of them a second: a higher tone. Behind it they are spread out. Halfway past, the tone slides from one to the other.','Jeder Ring breitet sich von dem Ort aus, an dem er entstand. Vor der Quelle drängen sich die Ringe, und das Ohr zählt mehr davon je Sekunde: ein höherer Ton. Hinter ihr liegen sie weit auseinander. Beim Vorbeiziehen gleitet der Ton vom einen zum anderen.'));redraw()
  }
  const slide=b.slider(say('Speed','Geschwindigkeit'),{min:0,max:500,step:5,value:v,show:n=>num(n)+' m/s · '+num(n*3.6)+' km/h'},n=>{v=n;x=v?-HALF:0;rings=[];show()})
  b.choice(say('Known things','Bekannte Dinge'),[[20,say('Steam train','Dampfzug')],[85,say('Racing car','Rennwagen')],[250,say('Airliner','Verkehrsflugzeug')],[450,say('Fighter jet','Kampfjet')]],null,n=>{slide.value=n;v=n;x=-HALF;rings=[];show()})
  b.button(say('Hear it pass','Vorbeiziehen hören'),()=>{if(v<C)tone(Math.min(4000,ahead()),{length:1.8,to:behind(),loud:.08});else b.tell(say('Ahead of the cone there is nothing to hear.','Vor dem Kegel ist nichts zu hören.'))})
  b.clock(past=>{
    t+=past;x+=v/SLOW*past;due-=past*TONE/SLOW
    if(due<=0){rings.push([x,t]);due+=1;if(due<0)due=0}
    rings=rings.filter(([,then])=>(t-then)*C/SLOW<SPAN*1.4);if(x>HALF){x=-HALF;rings=[]}
    redraw()
  })
  show()
}
/** Guericke: two half globes, held together by the air. */
export function hemispheres(b){
  const AIR=101.325,STROKE=6,HORSE=1.5 // kPa, litres of the pump, kN a horse gives in a short jerk
  let wide=40,horses=8,strokes=0,apart=0,open=false,effort=0,wall=false
  const litres=()=>4/3*Math.PI*(wide/20)**3,left=()=>(litres()/(litres()+STROKE))**strokes,hold=()=>(1-left())*AIR*Math.PI*(wide/200)**2,pull=()=>horses*HORSE
  const horse=(c,x,y,s,side)=>{
    c.save();c.translate(x,y);c.scale(s*side,s);c.fillStyle='#b08a62';c.beginPath()
    c.moveTo(-26,-30);c.bezierCurveTo(-14,-35,4,-31,14,-34);c.lineTo(27,-54);c.lineTo(30,-60);c.lineTo(32,-54);c.bezierCurveTo(37,-51,42,-45,45,-41);c.bezierCurveTo(44,-37,40,-37,36,-40);c.lineTo(31,-42);c.bezierCurveTo(27,-34,25,-26,21,-19)
    const lean=effort*4;c.lineTo(23+lean,-9);c.lineTo(20,0);c.lineTo(16,0);c.lineTo(17+lean,-9);c.lineTo(13,-17);c.lineTo(9+lean,-9);c.lineTo(6,0);c.lineTo(2,0);c.lineTo(4+lean,-10);c.lineTo(5,-16);c.bezierCurveTo(-4,-13,-12,-14,-18,-16)
    c.lineTo(-20-lean,-9);c.lineTo(-17,0);c.lineTo(-22,0);c.lineTo(-26-lean,-9);c.lineTo(-25,-18);c.lineTo(-31-lean,-9);c.lineTo(-30,0);c.lineTo(-34,0);c.lineTo(-36-lean,-10);c.bezierCurveTo(-31,-20,-33,-25,-26,-30);c.closePath();c.fill()
    c.strokeStyle='#4a3420';c.lineWidth=4;c.beginPath();c.moveTo(-28,-29);c.quadraticCurveTo(-39,-25,-38,-11);c.stroke();c.beginPath();c.moveTo(13,-36);c.lineTo(26,-55);c.stroke();c.restore()
  }
  const redraw=b.sheet((c,w,h)=>{
    const ground=h*.7,x=w/2,r=Math.min(h*.24,w*.12)*(wide/60)*1.15+8,y=ground-Math.max(r+12,54),gap=apart*Math.min(60,w*.07)
    const g=c.createLinearGradient(0,ground,0,h);g.addColorStop(0,'#33443a');g.addColorStop(1,'#10191a');c.fillStyle=g;c.fillRect(0,ground,w,h-ground)
    const room=w/2-r-22,shown=Math.min(horses,Math.max(1,Math.ceil(horses/2))),s=Math.min(1.15,room/(shown*66)),tug=effort*3*Math.sin(performance.now()/40)
    for(const side of [-1,1]){
      const from=x+side*(r+gap+8),end=side<0?16:w-16;c.strokeStyle='#cdb88a';c.lineWidth=2.4
      if(wall&&side<0){c.fillStyle='#6d7678';c.fillRect(0,ground-130,26,130);c.strokeStyle='#4a5254';c.lineWidth=1;for(let i=0;i<6;i++)line(c,[0,ground-i*22],[26,ground-i*22]);c.strokeStyle='#cdb88a';c.lineWidth=2.4;line(c,[from,y],[26,y]);continue}
      line(c,[from,y],[x+side*(r+20+shown*66*s-40*s)+side*tug,ground-28*s])
      // Horses go in pairs, the farther one a little behind.
      for(let i=0;i<horses;i++){const pair=i>>1,far=i%2;c.globalAlpha=far?.6:1;horse(c,x+side*(r+22+(pair+.5)*66*s+(far?9:0)*s+gap)+side*tug,ground-(far?6:-2),s,side)}c.globalAlpha=1
    }
    for(const side of [-1,1]){
      c.save();c.translate(x+side*gap,y);const metalic=c.createRadialGradient(-r*.3,-r*.4,r*.1,0,0,r);metalic.addColorStop(0,'#f0c98a');metalic.addColorStop(.5,'#b67a3a');metalic.addColorStop(1,'#5a3413');c.fillStyle=metalic
      c.beginPath();c.arc(0,0,r,-Math.PI/2,Math.PI/2,side<0);c.fill();c.fillStyle='#8d5a28';c.fillRect(side<0?-5:0,-r-4,5,2*r+8);c.strokeStyle='#d9a45c';c.lineWidth=3;c.beginPath();c.arc(side*(r+5),0,6,0,7);c.stroke();c.restore()
    }
    // The air presses from all sides, from within only what is left.
    if(!open){c.lineWidth=2;for(let i=0;i<16;i++){const a=(i+.5)/16*2*Math.PI,q=[Math.cos(a),Math.sin(a)];c.strokeStyle='#5cc8ff';arrow(c,x+q[0]*(r+30),y+q[1]*(r+30),x+q[0]*(r+8),y+q[1]*(r+8),6);const l=left()*Math.min(22,r*.5);if(l>2){c.strokeStyle='#ffffff90';arrow(c,x+q[0]*(r-8-l),y+q[1]*(r-8-l),x+q[0]*(r-7),y+q[1]*(r-7),5)}}}
    // Two bars: what holds, what pulls
    const bar=(n,name,value,colour)=>{const top=h*.79+n*Math.min(34,h*.085),most=30,long=(w-170)*Math.min(1,value/most);c.fillStyle='#0a1316c0';c.fillRect(150,top,w-170,12);c.fillStyle=colour;c.fillRect(150,top,long,12);c.fillStyle=ink.text;c.textAlign='left';c.fillText(name,14,top+11);c.fillText(num(value,1)+' kN',Math.min(w-62,156+long),top+11)}
    bar(0,say('The air holds','Die Luft hält'),open?0:hold(),'#5cc8ff');bar(1,say('Horses, one side','Pferde, eine Seite'),pull(),'#ffd166')
  })
  const air=b.reading(say('Air left inside','Luft darin')),force=b.reading(say('Force that holds','Haltende Kraft'))
  const show=()=>{const kilo=hold()/9.81*1000;air(open?'100 %':num(left()*100,left()<.1?1:0)+' %');force(open?'0 kN':num(hold(),1)+say(' kN, the weight of ',' kN, das Gewicht von ')+num(Math.round(kilo/10)*10)+' kg');redraw()}
  const words=()=>b.tell(open?say('Apart, with a bang. Put them together again.','Auseinander, mit einem Knall. Setz sie wieder zusammen.'):!strokes?say('With air inside, the halves fall apart by themselves: it presses outwards as hard as the air outside presses inwards. Pump it out.','Mit Luft darin fallen die Hälften von selbst auseinander: Sie drückt so stark nach außen wie die Luft draußen nach innen. Pump sie heraus.')
    :say('Nothing sucks here. The air of the whole atmosphere presses on the globe, and nothing presses back. Each stroke takes the same share of what is left, never all.','Hier saugt nichts. Die Luft der ganzen Atmosphäre drückt auf die Kugel, und nichts drückt zurück. Jeder Hub nimmt denselben Anteil vom Rest, nie alles.'))
  const pump=n=>{if(open){open=false;apart=0;strokes=0}strokes=Math.min(60,strokes+n);words();show()}
  b.button(say('One stroke of the pump','Ein Hub der Pumpe'),()=>pump(1));b.button(say('Ten strokes','Zehn Hübe'),()=>pump(10))
  b.button(say('Let air in','Luft einlassen'),()=>{strokes=0;open=false;apart=0;words();show()})
  b.button(say('Pull!','Zieht!'),()=>{if(open)return;effort=1;if(pull()>hold()){open=true;words()}else b.tell(say(`${horses*(wall?1:2)} horses, and the globe holds. ${wall?'The wall pulls back as hard as a second team would.':'The second team only holds against the first, as a wall would.'}`,`${horses*(wall?1:2)} Pferde, und die Kugel hält. ${wall?'Die Mauer zieht genauso stark zurück wie ein zweites Gespann.':'Das zweite Gespann hält nur gegen das erste, wie es auch eine Mauer täte.'}`));show()})
  const tied=b.button(say('Tie one side to a wall','Eine Seite an die Mauer binden'),()=>{wall=!wall;tied.setAttribute('aria-pressed',String(wall));redraw()});tied.setAttribute('aria-pressed','false')
  b.slider(say('Width of the globe','Durchmesser der Kugel'),{min:20,max:60,value:wide,show:n=>num(n)+' cm'},n=>{wide=n;show()})
  b.slider(say('Horses on each side','Pferde auf jeder Seite'),{min:1,max:12,value:horses,show:n=>num(n)},n=>{horses=n;show()})
  b.clock(past=>{if(!effort&&(!open||apart===1))return;effort=Math.max(0,effort-past*.8);if(open)apart=Math.min(1,apart+past*4);redraw()},{button:false})
  words();show()
}
/** Bernoulli: a pipe with a narrow place, and tubes that show the pressure. */
export function narrow(b){
  const WIDE=40,HEAD=70,G=981 // millimetres, centimetres of water, cm/s²
  let throat=18,flow=.6,drops=[],air=[]
  // Speed in cm/s from litres a second and the width in mm; height of the water in a tube on the pipe in cm.
  const widthAt=u=>WIDE-(WIDE-throat)*Math.exp(-(((u-.5)/.13)**4)),speed=d=>flow*1000/(Math.PI*(d/20)**2),height=d=>HEAD-(speed(d)**2-speed(WIDE)**2)/(2*G)
  const redraw=b.sheet((c,w,h)=>{
    const y=h*.74,k=h*.0042,px=u=>u*w,edge=(u,side)=>[px(u),y+side*widthAt(u)*k/2],grid=Array.from({length:81},(_,i)=>i/80),cm=(y-WIDE*k/2-34)/90
    c.fillStyle='#2f7fae66';c.beginPath();grid.forEach((u,i)=>i?c.lineTo(...edge(u,-1)):c.moveTo(...edge(u,-1)));grid.toReversed().forEach(u=>c.lineTo(...edge(u,1)));c.closePath();c.fill()
    c.save();c.lineCap='round';for(const [u,q] of drops){const d=widthAt(u),long=Math.min(60,speed(d)*.06);c.strokeStyle=blendOf(speed(d));c.lineWidth=2;line(c,[px(u)-long/2,y+q*d*k/2],[px(u)+long/2,y+q*d*k/2])}c.restore()
    c.strokeStyle='#cfe6ea';c.lineWidth=2.4;for(const side of [-1,1])line(c,...grid.map(u=>{const [a,s]=edge(u,side);return [a,s+side*2]}))
    // Tubes on the pipe
    for(const u of [.14,.32,.5,.68,.86]){
      const d=widthAt(u),foot=y-d*k/2-2,tall=height(d),x=px(u),topOf=Math.max(-20,tall)*cm;c.fillStyle='#0e191d';c.fillRect(x-7,foot-2,14,6)
      if(tall>0){c.fillStyle='#4aa3d6aa';c.fillRect(x-7,y-WIDE*k/2-topOf,14,foot-y+WIDE*k/2+topOf+4)}
      c.strokeStyle='#cfe6eab0';c.lineWidth=1.6;line(c,[x-8,24],[x-8,foot]);line(c,[x+8,24],[x+8,foot])
      c.fillStyle=ink.text;c.textAlign='center';c.fillText(tall>0?num(tall)+' cm':say('air in','Luft'),x,Math.max(38,y-WIDE*k/2-Math.max(0,topOf)-8))
    }
    c.strokeStyle='#ffffff40';c.setLineDash([4,5]);c.lineWidth=1;line(c,[0,y-WIDE*k/2-HEAD*cm],[w,y-WIDE*k/2-HEAD*cm]);c.setLineDash([])
    c.strokeStyle='#ffffffb0';for(const [u,q,r] of air){c.beginPath();c.arc(px(u),y+q*widthAt(u)*k/2,r,0,7);c.stroke()}
    c.textAlign='left'
  })
  const blendOf=v=>{const a=Math.min(1,v/320);return `rgb(${Math.round(120+135*a)},${Math.round(205-20*a)},${Math.round(255-165*a)})`}
  const slow=b.reading(say('Speed in the wide pipe','Tempo im weiten Rohr')),fast=b.reading(say('In the narrow place','An der engen Stelle')),less=b.reading(say('Pressure there lower by','Druck dort kleiner um'))
  const show=()=>{
    const a=speed(WIDE),z=speed(throat);slow(num(a/100,2)+' m/s');fast(num(z/100,2)+' m/s');less(num((z*z-a*a)/20000,1)+' kPa')
    b.tell(height(throat)<0?say('Now the water in the narrow place presses less than the air outside, and air is drawn in. Spray bottles, carburettors and water jet pumps work like this.','Jetzt drückt das Wasser an der engen Stelle schwächer als die Luft draußen, und Luft wird eingesogen. So arbeiten Zerstäuber, Vergaser und Wasserstrahlpumpen.')
      :say('Where the pipe is narrow, the same water has to pass in the same time, so it hurries. What it gains in motion it loses in pressure, and the level in the tube sinks. Friction is left out, so the last tubes stand as high as the first.','Wo das Rohr eng ist, muss in derselben Zeit gleich viel Wasser hindurch, also eilt es. Was es an Bewegung gewinnt, verliert es an Druck, und der Stand im Röhrchen sinkt. Reibung ist weggelassen, darum stehen die letzten Röhrchen so hoch wie die ersten.'));redraw()
  }
  b.slider(say('Water','Wasser'),{min:0,max:1,step:.05,value:flow,show:n=>num(n,2)+say(' litres a second',' Liter je Sekunde')},n=>{flow=n;show()})
  b.slider(say('Width of the narrow place','Weite der engen Stelle'),{min:16,max:40,value:throat,show:n=>num(n)+' mm'},n=>{throat=n;show()})
  for(let i=0;i<110;i++)drops.push([Math.random(),Math.random()*1.8-.9])
  // The pipe is one metre long and is shown at a fifth of its speed.
  b.clock(past=>{
    const go=(u,by=1)=>u+speed(widthAt(u))/100*past/5*by
    for(const d of drops){d[0]=go(d[0]);if(d[0]>1.02){d[0]=-.02;d[1]=Math.random()*1.8-.9}}
    if(height(throat)<0&&air.length<40&&Math.random()<.4)air.push([.5,-.8+Math.random()*.5,1.5+Math.random()*2]);air=air.filter(a=>(a[0]=go(a[0]))<1.02);redraw()
  })
  show()
}
