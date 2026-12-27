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
    c.strokeStyle='#fff';c.lineWidth=3;line(c,[into[0]+Math.cos(from)*w,into[1]-Math.sin(from)*w*1],into)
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
