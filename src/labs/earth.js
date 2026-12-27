import {arrow,disc,ink,line,num,say,shine} from './bench.js'

const rad=Math.PI/180
/** Eratosthenes: two wells, one shadow, the size of the Earth. */
export function shadow(b){
  let apart=800,flat=false
  const RADIUS=6371,angle=()=>apart/RADIUS/rad
  const redraw=b.sheet((c,w,h)=>{
    c.strokeStyle='#ffd16659'
    const rows=9
    for(let i=0;i<rows;i++)arrow(c,8,h*(i+.5)/rows,w*.2,h*(i+.5)/rows,6)
    c.fillStyle=ink.sun;c.fillText(say('Sunlight','Sonnenlicht'),12,18)
    if(flat){
      // A flat Earth and a Sun nearby give the same shadow.
      const x=w*.86,mid=h*.62,far=h*.4*Math.min(1,apart/3000)+20,tilt=Math.min(1.1,angle()*rad*3),near=Math.max(w*.27,x-far/Math.tan(tilt))
      c.clearRect(0,0,w*.24,h);c.fillStyle=ink.sun;disc(c,near,mid,13);c.fillText(say('A small Sun nearby','Eine kleine Sonne in der Nähe'),Math.max(12,near-60),mid+34)
      c.strokeStyle=ink.sun;line(c,[near,mid],[x,mid]);line(c,[near,mid],[x,mid-far])
      c.strokeStyle=ink.green;c.lineWidth=4;line(c,[x,h*.08],[x,h*.92]);c.lineWidth=2.5;c.strokeStyle=ink.text;line(c,[x,mid],[x-26,mid]);line(c,[x,mid-far],[x-26,mid-far])
      c.fillStyle=ink.text;c.textAlign='right';c.fillText(say('Syene','Syene'),x-6,mid+20);c.fillText(say('Alexandria','Alexandria'),x-32,mid-far-6)
      return
    }
    const r=Math.min(w*.36,h*.42),x=w*.62,y=h*.5,a=angle()*rad,place=(q,k)=>[x-k*Math.cos(q),y-k*Math.sin(q)]
    const g=c.createLinearGradient(x-r,0,x+r,0);g.addColorStop(0,'#4fb3c4');g.addColorStop(.3,'#2f7f8c');g.addColorStop(.52,'#1b4650');g.addColorStop(.62,'#0f2126');g.addColorStop(1,'#0a1518');shine(c,x-r*.12,y,r*1.3,'#5cc8ff');c.fillStyle=g;disc(c,x,y,r)
    c.strokeStyle=ink.sun;line(c,[0,y],[x-r,y]);const [ax,ay]=place(a,r+30);line(c,[0,ay],[ax,ay])
    c.strokeStyle='#e6eeec80';c.setLineDash([4,5]);line(c,[x,y],[x-r,y]);line(c,[x,y],place(a,r));c.setLineDash([])
    c.strokeStyle=ink.text;c.lineWidth=3;line(c,[x-r,y],[x-r-30,y]);line(c,place(a,r),place(a,r+30))
    c.strokeStyle=ink.warm;c.lineWidth=2.5;c.beginPath();c.arc(x,y,r*.34,Math.PI,Math.PI+a);c.stroke();c.beginPath();c.arc(ax,ay,22,0,a);c.stroke()
    c.lineWidth=5;c.beginPath();c.arc(x,y,r+1,Math.PI,Math.PI+a);c.strokeStyle=ink.green;c.stroke()
    c.fillStyle=ink.warm;c.fillText('α',x-r*.34*Math.cos(a/2)-15,y-r*.34*Math.sin(a/2)+4);c.fillStyle=ink.text;c.textAlign='right';c.fillText('Syene',x-r-36,y+19);c.fillText('Alexandria',place(a,r+36)[0],ay-9)
  })
  const shown=b.reading(say('Angle of the shadow α','Winkel des Schattens α')),round=b.reading(say('Circumference: 360° ÷ α × distance','Umfang: 360° ÷ α × Entfernung')),greek=b.reading(say('His own figures','Seine eigenen Zahlen'))
  const tell=()=>{
    const a=angle()
    shown(num(a,1)+'°');round(flat?'—':num(Math.round(360/a*apart/100)*100)+' km')
    b.tell(flat?say(`On a flat Earth the same shadow would mean a Sun only ${num(Math.round(apart/Math.tan(a*rad)/100)*100)} km away. Two places cannot decide between the two pictures. Eratosthenes already knew from eclipses and the stars that the Earth is round.`,`Auf einer flachen Erde hieße derselbe Schatten, dass die Sonne nur ${num(Math.round(apart/Math.tan(a*rad)/100)*100)} km entfernt ist. Zwei Orte allein können das nicht entscheiden. Eratosthenes wusste schon von Finsternissen und Sternen, dass die Erde rund ist.`)
      :say('At noon in midsummer the Sun shines straight down a well in Syene. In Alexandria a rod casts a shadow at the same moment. The angle is the same as at the centre of the Earth.','Zur Sommersonnenwende scheint die Sonne mittags in Syene senkrecht in einen Brunnen. In Alexandria wirft ein Stab zur selben Zeit einen Schatten. Der Winkel ist derselbe wie im Mittelpunkt der Erde.'))
    redraw()
  }
  b.slider(say('Distance between the places','Entfernung der Orte'),{min:200,max:5000,step:50,value:apart,show:v=>num(v)+' km'},v=>{apart=v;tell()})
  b.choice(say('Shape of the Earth','Form der Erde'),[[false,say('Round Earth','Runde Erde')],[true,say('Flat Earth','Flache Erde')]],flat,v=>{flat=v;tell()})
  greek(say('7.2°, 5,000 stadia, so 250,000 stadia','7,2°, 5000 Stadien, also 250.000 Stadien'))
  tell()
}
// Times at which the magnetic field of the Earth turned over, in millions of years before today. Between the first two pairs it pointed as now.
const flips=[0,.773,.99,1.07,1.78,1.95,2.595,3.04,3.11,3.21,3.33,3.596,4.19,4.3,4.49,4.63,4.8,4.9,5]
/** Vine, Matthews and Morley: stripes on the sea floor. */
export function stripes(b){
  let time=0,speed=2.5
  const normal=age=>flips.findLastIndex(f=>f<=age)%2===0
  const redraw=b.sheet((c,w,h)=>{
    const mid=w/2,top=h*.4,base=h*.72,scale=(w/2-8)/(5*6)
    // Sea, then plates that grow from the ridge
    const g=c.createLinearGradient(0,0,0,top);g.addColorStop(0,'#12323f');g.addColorStop(1,'#1c5568');c.fillStyle=g;c.fillRect(0,0,w,top+22)
    const m=c.createLinearGradient(0,base,0,h);m.addColorStop(0,'#8c3a1c');m.addColorStop(1,'#3b1710');c.fillStyle=m;c.fillRect(0,base-6,w,h-base+6)
    const crest=x=>top+22*(1-Math.exp(-Math.abs(x-mid)/70))
    for(let x=0;x<w;x+=2){
      const age=Math.abs(x-mid)/scale/speed/.5/2
      c.fillStyle=age>time?'#3d4a4c':normal(time>0?Math.max(0,time0-time+age):age)?'#5cc8ff':'#d8dfd9'
      c.fillRect(x,crest(x),2.5,base-crest(x))
    }
    c.fillStyle=ink.warm;c.beginPath();c.moveTo(mid-26,base+4);c.lineTo(mid-3,top+2);c.lineTo(mid+3,top+2);c.lineTo(mid+26,base+4);c.fill()
    c.strokeStyle=ink.text;c.lineWidth=2;arrow(c,mid-30,base+22,mid-95,base+22);arrow(c,mid+30,base+22,mid+95,base+22)
    c.fillStyle=ink.text;c.textAlign='center';c.fillText(say('Ridge','Rücken'),mid,top-12)
    // The field as a compass needle
    const now=normal(time0-time),y=34,x=w-42;c.strokeStyle='#ffffff40';c.beginPath();c.arc(x,y+6,24,0,7);c.stroke();c.lineWidth=4;c.strokeStyle=now?'#5cc8ff':'#d8dfd9';arrow(c,x,now?y+24:y-12,x,now?y-12:y+24,9)
    c.textAlign='right';c.fillText(say('Compass','Kompass'),x-32,y+11)
    c.textAlign='left';c.fillStyle=ink.soft;c.fillText(say('Sea','Meer'),12,20);c.fillText(say('Mantle','Erdmantel'),12,h-12)
  })
  const time0=5,age=b.reading(say('Before today','Vor heute')),width=b.reading(say('New sea floor','Neuer Meeresboden')),field=b.reading(say('A compass points','Der Kompass zeigt'))
  const show=()=>{
    age(num(time0-time,2)+say(' million years',' Mio. Jahre'));width(num(speed*time*10)+' km');field(normal(time0-time)?say('north','nach Norden'):say('south','nach Süden'));redraw()
  }
  b.tell(say('Lava rises at the ridge, cools and keeps the direction of the Earth’s magnetic field. The field has turned over many times, so both sides carry the same stripes, like a mirror. The rate decides how wide they become.','Am Rücken steigt Lava auf, erkaltet und bewahrt die Richtung des Erdmagnetfelds. Das Feld hat sich oft umgekehrt, darum tragen beide Seiten dieselben Streifen, wie gespiegelt. Wie breit sie werden, bestimmt die Geschwindigkeit.'))
  const clock=b.clock(past=>{time=Math.min(time0,time+past*.45);slide.value=time;show();if(time===time0)clock.set(false)})
  const slide=b.slider(say('Time','Zeit'),{min:0,max:5,step:.01,value:0,show:v=>num(v,1)+say(' million years',' Mio. Jahre')},v=>{time=v;clock.set(false);show()})
  b.slider(say('Both plates move apart by','Beide Platten entfernen sich um'),{min:1,max:6,step:.5,value:speed,show:v=>num(v,1)+say(' cm a year',' cm im Jahr')},v=>{speed=v;show()})
  show()
}
