import {disc,ink,line,num,say} from './bench.js'

/** Kepler: ellipses and equal areas in equal times. */
export function kepler(b){
  let e=.5,at=0
  const real=[[.2056,say('Mercury','Merkur')],[.0167,say('Earth','Erde')],[.0934,'Mars'],[.967,say('Halley’s Comet','Halleyscher Komet')]]
  const spot=m=>{let E=m;for(let k=0;k<30;k++)E-=(E-e*Math.sin(E)-m)/(1-e*Math.cos(E));return [Math.cos(E)-e,Math.sqrt(1-e*e)*Math.sin(E)]}
  const redraw=b.sheet((c,w,h)=>{
    const a=Math.min(w*.42,h*.42),cx=w/2+a*e,cy=h/2,p=([x,y])=>[cx+x*a,cy-y*a],SLICES=12
    // Each slice is swept in a twelfth of the time.
    for(let i=0;i<SLICES;i++){c.fillStyle=i%2?'#5cc8ff33':'#ffd16633';c.beginPath();c.moveTo(cx,cy);for(let k=0;k<=14;k++)c.lineTo(...p(spot((i+k/14)/SLICES*2*Math.PI)));c.closePath();c.fill()}
    const now=Math.floor(at/(2*Math.PI)*SLICES)%SLICES;c.fillStyle='#ffd16699';c.beginPath();c.moveTo(cx,cy);for(let k=0;k<=14;k++)c.lineTo(...p(spot(now/SLICES*2*Math.PI+(at-now/SLICES*2*Math.PI)*k/14)));c.closePath();c.fill()
    c.strokeStyle=ink.text;c.lineWidth=1.6;c.beginPath();c.ellipse(w/2,cy,a,a*Math.sqrt(1-e*e),0,0,7);c.stroke()
    c.strokeStyle=ink.grid;line(c,[w/2-a,cy],[w/2+a,cy])
    const g=c.createRadialGradient(cx,cy,2,cx,cy,26);g.addColorStop(0,'#fff1c0');g.addColorStop(.4,'#ffd166');g.addColorStop(1,'#ffd16600');c.fillStyle=g;disc(c,cx,cy,26)
    c.strokeStyle=ink.soft;c.beginPath();c.arc(w/2-a*e,cy,4,0,7);c.stroke();c.fillStyle=ink.cool;disc(c,...p(spot(at)),9)
    c.fillStyle=ink.soft;c.fillText(say('Sun in one focus','Sonne in einem Brennpunkt'),12,18);if(e>.12)c.fillText(say('second focus, empty','zweiter Brennpunkt, leer'),w/2-a*e+9,cy+20)
  })
  const far=b.reading(say('Distance from the Sun','Abstand von der Sonne')),fast=b.reading(say('Speed','Geschwindigkeit'))
  const show=()=>{const r=Math.hypot(...spot(at));far(num(r,2)+say(' of half the long axis',' der halben Längsachse'));fast(num(Math.sqrt(2/r-1),2)+say(' of that on a circle',' von der auf einem Kreis'));redraw()}
  const slide=b.slider(say('Eccentricity e','Exzentrizität e'),{min:0,max:.97,step:.01,value:e,show:v=>num(v,2)},v=>{e=v;show()})
  b.choice(say('Real orbits','Echte Bahnen'),real,null,v=>{e=v;slide.value=v;show()})
  b.clock(past=>{at=(at+past*.8)%(2*Math.PI);show()})
  b.tell(say('All coloured slices have the same area and take the same time. So the planet hurries near the Sun and lingers far away. The orbit of Mars is hardly out of round. Kepler found it only because Tycho had measured so exactly.','Alle farbigen Stücke haben dieselbe Fläche und dauern gleich lang. Darum eilt der Planet nahe der Sonne und trödelt weit draußen. Die Marsbahn ist kaum unrund. Kepler fand es nur, weil Tycho so genau gemessen hatte.'))
  show()
}
