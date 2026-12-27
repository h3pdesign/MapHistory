import {say,num,disc,line,shine} from '../labs/bench.js'
import {bar,dice,held,matter,shape,words} from './matter.js'

const chance=dice(21),stars=Array.from({length:90},()=>[chance()*480,chance()*320,.4+chance()*1.1])
const night=c=>{c.fillStyle='#060a14';c.fillRect(0,0,480,320);c.fillStyle='#cfdcf0';for(const [x,y,r] of stars)disc(c,x,y,r)}
const moonSpots=[[-.3,-.35,.24],[.15,-.42,.17],[-.45,.05,.2],[.3,-.05,.21],[.05,.2,.15],[-.12,.58,.09],[.42,.3,.12]]
const moon=(c,x,y,r)=>{const g=c.createRadialGradient(x-r*.3,y-r*.3,r*.1,x,y,r);g.addColorStop(0,'#f6f3e6');g.addColorStop(1,'#bdb8a8');c.fillStyle=g;disc(c,x,y,r);c.fillStyle='#8d8a7e80';for(const [a,b,d] of moonSpots)disc(c,x+a*r,y+b*r,d*r)}

/** Anaxagoras: the Moon borrows its light, and shadows make the eclipses. */
export function phases(s){
  let angle=2.3,told=''
  const mid=[170,166],far=104
  s.paint(c=>{
    night(c)
    const sun=c.createLinearGradient(0,0,70,0);sun.addColorStop(0,'#ffe2a0');sun.addColorStop(1,'#ffe2a000');c.fillStyle=sun;c.fillRect(0,0,70,320)
    c.strokeStyle='#ffd16640';c.lineWidth=1.2;for(let y=30;y<320;y+=34)line(c,[8,y],[48,y],[42,y-3])
    c.strokeStyle='#ffffff26';c.setLineDash([3,5]);c.beginPath();c.arc(...mid,far,0,7);c.stroke();c.setLineDash([])
    const shade=c.createLinearGradient(170,0,330,0);shade.addColorStop(0,'#000a');shade.addColorStop(1,'#0000');c.fillStyle=shade;c.fillRect(170,146,160,40)
    const ball=(x,y,r,light,dark)=>{c.fillStyle=dark;disc(c,x,y,r);c.fillStyle=light;c.beginPath();c.arc(x,y,r,Math.PI/2,Math.PI*1.5);c.fill()}
    ball(...mid,21,'#5fa3dc','#16283c');c.fillStyle='#6fae6c';c.beginPath();c.ellipse(160,160,6,9,.4,0,7);c.fill()
    const x=mid[0]+Math.cos(angle)*far,y=mid[1]+Math.sin(angle)*far;ball(x,y,12,'#f3efdf','#3a3a3c')
    c.strokeStyle='#ffd16690';c.lineWidth=1;c.setLineDash([2,4]);line(c,[mid[0],mid[1]],[x,y]);c.setLineDash([])
    // What an eye on the Earth sees. The Sun stands on the left, so at angle pi the Moon is new.
    const X=382,Y=150,R=70,full=Math.abs(Math.atan2(Math.sin(angle),Math.cos(angle))),fresh=Math.PI-full
    if(fresh<.075){shine(c,X,Y,120,'#ffe2a0');c.fillStyle='#ffe9b8';disc(c,X,Y,R+4);c.fillStyle='#07090d';disc(c,X+(fresh/.075)*40*Math.sign(Math.sin(angle)||1),Y,R)}
    else{
      c.save();c.beginPath();c.arc(X,Y,R,0,7);c.clip();moon(c,X,Y,R)
      if(full<.17){c.globalCompositeOperation='multiply';c.fillStyle='#a8432a';disc(c,X+(full/.17)*150*Math.sign(Math.sin(angle)||1),Y,R+26);c.globalCompositeOperation='source-over'}
      const k=Math.cos(angle),wax=Math.sin(angle)>0?1:-1
      c.fillStyle='#080c14ee';c.beginPath();c.arc(X,Y,R+1,Math.PI/2,Math.PI*1.5,wax<0);c.ellipse(X,Y,Math.abs(k)*(R+1),R+1,0,-Math.PI/2,Math.PI/2,(k>0)===(wax<0)?false:true);c.fill();c.restore()
      c.strokeStyle='#ffffff30';c.lineWidth=1;c.beginPath();c.arc(X,Y,R,0,7);c.stroke()
    }
    words(c,say('seen from the Earth','von der Erde aus gesehen'),X,248,{size:12,colour:'#a9bbbb'})
  })
  s.handle({name:say('Moon','Mond'),at:()=>[mid[0]+Math.cos(angle)*far,mid[1]+Math.sin(angle)*far],r:24,stride:14,
    move(x,y){angle=Math.atan2(y-mid[1],x-mid[0]);const full=Math.abs(angle),fresh=Math.PI-full,wax=angle>0
      const name=fresh<.075?say('Eclipse of the Sun: the Moon stands exactly before it.','Sonnenfinsternis: Der Mond steht genau vor ihr.'):full<.17?say('Eclipse of the Moon: it moves through the shadow of the Earth.','Mondfinsternis: Er zieht durch den Schatten der Erde.'):fresh<.4?say('New moon: its lit side faces away.','Neumond: Seine helle Seite zeigt weg.'):full<.45?say('Full moon: we look at the whole lit side.','Vollmond: Wir sehen die ganze helle Seite.'):Math.abs(full-Math.PI/2)<.3?wax?say('Half moon, waxing.','Halbmond, zunehmend.'):say('Half moon, waning.','Halbmond, abnehmend.'):wax?say('The Moon waxes.','Der Mond nimmt zu.'):say('The Moon wanes.','Der Mond nimmt ab.')
      if(s.touched&&told!==name)s.tell(told=name)},
    demo:t=>[mid[0]+Math.cos(2.3-t*.55)*far,mid[1]+Math.sin(2.3-t*.55)*far]})
}

/** A Roman sundial: the shadow tells the hour, its length the season. */
export function sundial(s){
  const lat=41.9*Math.PI/180,tilt=23.44*Math.PI/180,g=30
  let hour=-3,dec=.1
  const sun=(h,d)=>{const H=h*Math.PI/12;return [Math.cos(d)*Math.sin(H),Math.sin(lat)*Math.sin(d)+Math.cos(lat)*Math.cos(d)*Math.cos(H),Math.sin(d)*Math.cos(lat)-Math.cos(d)*Math.sin(lat)*Math.cos(H)]}
  // We look south: west is on the right, and the shadow falls towards us.
  const sky=(h,d)=>{const [w,u]=sun(h,d);return [240+w*212,196-u*172]},foot=[240,196],tip=(h,d)=>{const [w,u,n]=sun(h,d);return u<.12?null:[foot[0]-w/u*g*1.75,foot[1]-n/u*g*1.35]}
  const last=d=>Math.acos(held(-Math.tan(lat)*Math.tan(d),-1,1))*12/Math.PI
  s.paint(c=>{
    const [,up]=sun(hour,dec),day=held(up*2.4,0,1),mix=(a,b)=>a.map((v,i)=>Math.round(v+(b[i]-v)*day)),blue=c.createLinearGradient(0,0,0,180)
    blue.addColorStop(0,`rgb(${mix([38,42,84],[70,134,196])})`);blue.addColorStop(1,`rgb(${mix([226,138,92],[196,222,232])})`);c.fillStyle=blue;c.fillRect(0,0,480,190)
    c.fillStyle='#6d8a9a';shape(c,[[0,186],[60,164],[130,178],[210,158],[300,176],[390,160],[480,182],[480,196],[0,196]],true);c.fill()
    const floor=c.createLinearGradient(0,180,0,320);floor.addColorStop(0,'#cdbf9f');floor.addColorStop(1,'#a08d68');c.fillStyle=floor;c.fillRect(0,182,480,138)
    c.save();c.beginPath();c.rect(0,184,480,136);c.clip()
    for(const [d,colour] of [[tilt,'#a8432a'],[0,'#4d4636'],[-tilt,'#2f5f8c']]){c.strokeStyle=colour;c.lineWidth=2;c.beginPath();for(let h=-6;h<=6;h+=.25){const p=tip(h,d);if(p)c.lineTo(...p)}c.stroke()}
    c.strokeStyle='#4d463690';c.lineWidth=1.3;for(let i=1;i<12;i++){const p=[tilt,0,-tilt].map(d=>tip((i/6-1)*last(d)*.999,d)).filter(Boolean);if(p.length>1)line(c,...p);const e=tip((i/6-1)*6*.999,0);if(e)words(c,['I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i-1],e[0]+(e[0]<240?-9:9),e[1]+15,{size:12,colour:'#3b3528',bold:true})}
    const p=tip(hour,dec);if(p){c.strokeStyle='#1d1a14a8';c.lineWidth=7;line(c,foot,p);c.fillStyle='#1d1a14a8';disc(c,...p,5)}
    c.restore()
    bar(c,'bronze',237,196-g*1.9,6,g*1.9);c.fillStyle=matter(c,'brass',233,0,247,0);disc(c,240,196-g*1.9,6)
    const [x,y]=sky(hour,dec);shine(c,x,y,80,'#ffe2a0');c.fillStyle='#fff3c4';disc(c,x,y,15)
  })
  s.handle({name:say('Sun','Sonne'),at:()=>sky(hour,dec),r:26,stride:14,
    move(x,y){
      let best=1e9;for(let d=-tilt;d<=tilt+.001;d+=tilt/12){const end=last(d)*.97;for(let h=-end;h<=end;h+=end/40){const [a,b]=sky(h,d),e=(a-x)**2+(b-y)**2;if(e<best){best=e;hour=h;dec=d}}}
      if(s.touched){const roman=Math.min(12,Math.floor((hour/last(dec)+1)*6)+1),long=last(dec)*2;s.tell(say(`Hour ${roman} of the day. Now the day lasts ${num(long,1)} hours of ours, and a Roman hour ${num(long*5)} minutes.`,`Stunde ${roman} des Tages. Der Tag dauert jetzt ${num(long,1)} unserer Stunden, eine römische Stunde ${num(long*5)} Minuten.`))}
    },
    demo:t=>{const d=Math.sin(t*.12)*tilt,h=-Math.cos(t*.42)*last(d)*.9;return sky(h,d)}})
}

/** Einstein and Eddington: heavy things bend the light that passes them. */
export function lens(s){
  let at=[120,110];const field=Array.from({length:130},()=>[chance()*480,chance()*320,.6+chance()*1.5,['#ffffff','#cfe0ff','#ffe8c4'][Math.floor(chance()*3)]])
  // Galaxies are clouds of many points behind the stars.
  const spirals=[[318,150,1.7,.5],[120,232,1.1,-.7],[420,62,.8,1]].flatMap(([x,y,k,turn])=>Array.from({length:380},(_,i)=>{const arm=i%2*Math.PI,r=(i/380)**.8*32*k,a=arm+r/k*.16+(chance()-.5)*.6,u=Math.cos(a)*r,v=Math.sin(a)*r*.6;return [x+u*Math.cos(turn)-v*Math.sin(turn),y+u*Math.sin(turn)+v*Math.cos(turn),1,i<95?'#ffe9c0':i%3?'#9fbcff':'#d7b8ff']}))
  const ring=54
  s.paint(c=>{
    c.fillStyle='#04060d';c.fillRect(0,0,480,320)
    for(const [x,y,r,colour] of [...field,...spirals]){
      const dx=x-at[0],dy=y-at[1],b=Math.hypot(dx,dy)||.01,root=Math.sqrt(b*b+4*ring*ring);c.fillStyle=colour
      for(const t of [(b+root)/2,(b-root)/2]){
        const u=b/ring,light=(u*u+2)/(2*u*Math.sqrt(u*u+4))+(t>0?.5:-.5)
        if(Math.abs(t)<17||light<.05)continue
        c.globalAlpha=Math.min(1,.75*light**.5);disc(c,at[0]+dx/b*t,at[1]+dy/b*t,r*Math.min(2,light**.35))
      }
    }
    c.globalAlpha=1;const g=c.createRadialGradient(...at,12,...at,24);g.addColorStop(0,'#000');g.addColorStop(.62,'#000');g.addColorStop(.74,'#ffb36a');g.addColorStop(1,'#ffb36a00');c.fillStyle=g;disc(c,...at,24)
  })
  s.handle({name:say('Heavy, dark mass','Schwere, dunkle Masse'),at:()=>at,r:28,stride:10,move(x,y){at=[held(x,0,480),held(y,0,320)];if(s.touched)s.tell(Math.hypot(at[0]-318,at[1]-150)<16?say('Exactly in front of the galaxy its light arrives from all sides: an Einstein ring.','Genau vor der Galaxie kommt ihr Licht von allen Seiten: ein Einsteinring.'):say('Light from behind takes a bent way. Move the mass before a galaxy. In 1919 stars near the dark Sun were shifted by less than a thousandth of a degree.','Licht von hinten nimmt einen gebogenen Weg. Schieb die Masse vor eine Galaxie. 1919 waren Sterne neben der dunklen Sonne um weniger als ein Tausendstel Grad verschoben.'))},demo:t=>[270+150*Math.sin(t*.4-1),150+66*Math.sin(t*.55)]})
}
