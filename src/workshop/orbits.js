import {arrow,ink,num,say} from '../labs/bench.js'

// The bench for the sky: suns, planets, moons and small bodies that attract each other after Newton. Calculated in kilometres and seconds
// in a plane; the table is a window of a size to choose. Not contained: the third dimension, light pressure and Einstein's corrections.
const W=400,H=250,AU=149597870.7,DAY=86400,YEAR=365.25*DAY,rad=Math.PI/180
/** Gravitational constant times mass, in km³/s². */
const GM={sun:132712440018,planet:398600.44,moon:4902.8}
// Windows: name, kilometres in one unit of the table, seconds of the sky in one second here, and how lengths and times are written
const views={
  inner:{name:['Inner planets','Innere Planeten'],km:AU/70,pace:.12*YEAR,length:[AU,['AU','AE'],3],time:[YEAR,['years','Jahre'],3],step:.5},
  outer:{name:['As far as Neptune','Bis zum Neptun'],km:AU/8,pace:4*YEAR,length:[AU,['AU','AE'],2],time:[YEAR,['years','Jahre'],2],step:5},
  jupiter:{name:['Moons of Jupiter','Monde des Jupiter'],km:1e6/60,pace:.5*DAY,length:[1e3,['thousand km','Tausend km'],0],time:[DAY,['days','Tage'],3],step:1e6},
  near:{name:['Around the Earth','Rund um die Erde'],km:100,pace:600,length:[1,['km','km'],0],time:[60,['minutes','Minuten'],1],step:5e3}
}
// Looks of planets: name, radius in km, colours
const looks={
  earth:[['Earth','Erde'],6371,'#5fb2ff','#12447e'],venus:[['Venus','Venus'],6052,'#f6e3b0','#a07a3a'],mars:[['Mars','Mars'],3390,'#f39a6b','#7d3119'],
  mercury:[['Mercury','Merkur'],2440,'#d8d2c8','#5b554d'],jupiter:[['Jupiter','Jupiter'],69911,'#f0d3a8','#8a5a34'],saturn:[['Saturn','Saturn'],58232,'#f3dfae','#8c7340']
}
const radius={sun:695700,moon:1737,probe:0}
const viewOf=state=>views[state.env.view]||views.inner
/** All bodies on the table and the law between them. */
export function sky(state){
  const view=viewOf(state),bodies=state.parts.map(p=>{const a=(p.a||0)*rad;return {p,gm:(GM[p.t]||0)*(p.m||0),r:p.t==='planet'?looks[p.look][1]:radius[p.t],x:p.x*view.km,y:p.y*view.km,vx:Math.cos(a)*p.v,vy:Math.sin(a)*p.v,ax:0,ay:0,gone:null,trail:[],turned:0,rounds:[],since:0}})
  const it={t:0,view,bodies}
  // The shortest time in which anything here can change its direction much sets the step.
  function pull(){
    let quick=1e-30
    for(const b of bodies)b.ax=b.ay=0
    for(let i=0;i<bodies.length;i++)for(let j=i+1;j<bodies.length;j++){
      const a=bodies[i],b=bodies[j]
      if(a.gone||b.gone||!a.gm&&!b.gm)continue
      const dx=b.x-a.x,dy=b.y-a.y,d2=dx*dx+dy*dy+1,d3=d2*Math.sqrt(d2)
      a.ax+=b.gm*dx/d3;a.ay+=b.gm*dy/d3;b.ax-=a.gm*dx/d3;b.ay-=a.gm*dy/d3
      quick=Math.max(quick,(a.gm+b.gm)/d3,((b.vx-a.vx)**2+(b.vy-a.vy)**2)/d2)
    }
    return .012/Math.sqrt(quick)
  }
  let next=pull()
  it.step=span=>{
    let left=span,n=0
    while(left>span*1e-9&&n++<6000){
      const h=Math.min(left,next)
      for(const b of bodies)if(!b.gone){b.vx+=b.ax*h/2;b.vy+=b.ay*h/2;b.x+=b.vx*h;b.y+=b.vy*h}
      next=pull()
      for(const b of bodies)if(!b.gone){b.vx+=b.ax*h/2;b.vy+=b.ay*h/2}
      left-=h;it.t+=h
      meet();turns(h)
    }
  }
  // Two bodies that touch become one, and its momentum is kept.
  function meet(){
    for(const a of bodies)for(const b of bodies)if(a!==b&&!a.gone&&!b.gone&&a.gm>=b.gm&&(a.gm>b.gm||bodies.indexOf(a)<bodies.indexOf(b))&&a.gm&&Math.hypot(a.x-b.x,a.y-b.y)<a.r+b.r){
      const all=a.gm+b.gm;a.vx=(a.vx*a.gm+b.vx*b.gm)/all;a.vy=(a.vy*a.gm+b.vy*b.gm)/all;a.gm=all;b.gone={by:a,t:it.t}
    }
  }
  /** The body that rules another: the one that pulls hardest among the heavier ones. */
  it.ruler=b=>{let best=null,most=0;for(const a of bodies)if(a!==b&&!a.gone&&a.gm>b.gm){const f=a.gm/((a.x-b.x)**2+(a.y-b.y)**2);if(f>most){most=f;best=a}}return best}
  function turns(h){
    for(const b of bodies){
      if(b.gone)continue
      const s=it.ruler(b)
      if(s!==b.lord){b.lord=s;b.turned=0;b.since=it.t;b.rounds=[]}
      if(!s)continue
      const x=b.x-s.x,y=b.y-s.y,w=(x*(b.vy-s.vy)-y*(b.vx-s.vx))/(x*x+y*y)*h,was=b.turned
      b.turned+=w
      const lap=Math.floor(Math.abs(b.turned)/(2*Math.PI))
      if(lap>b.rounds.length)b.rounds.push(it.t-h*(Math.abs(b.turned)-lap*2*Math.PI)/Math.max(1e-30,Math.abs(b.turned-was))-b.since)
    }
  }
  /** Half axis, eccentricity, period and direction of the orbit around the ruler, as if no other body were there. */
  it.orbit=b=>{
    const s=it.ruler(b)
    if(!s||b.gone)return null
    const x=b.x-s.x,y=b.y-s.y,vx=b.vx-s.vx,vy=b.vy-s.vy,r=Math.hypot(x,y),v=Math.hypot(vx,vy),mu=s.gm+b.gm,energy=v*v/2-mu/r,a=-mu/(2*energy),l=x*vy-y*vx,ex=vy*l/mu-x/r,ey=-vx*l/mu-y/r,e=Math.hypot(ex,ey)
    return {s,r,v,mu,energy,a,e,ex,ey,low:l*l/mu/(1+e),period:energy<0?2*Math.PI*Math.sqrt(a**3/mu):NaN}
  }
  /** Mean time of a round, measured over all full rounds. */
  it.round=b=>b.rounds.length?b.rounds.at(-1)/b.rounds.length:NaN
  return it
}
const heading={name:['Speed at the start','Tempo am Anfang'],k:'v',min:0,max:70,step:.01,unit:'km/s',digits:2}
const looksOf=Object.entries(looks).map(([id,[name]])=>[id,name])
const tools={
  sun:{name:['Star','Stern'],base:{m:1,v:0},turn:1,reach:()=>9,props:[{k:'m',name:['Mass in suns','Masse in Sonnen'],min:.05,max:10,step:.05,digits:2},heading]},
  planet:{name:['Planet','Planet'],base:{look:'earth',m:1,v:29.8},turn:1,reach:()=>8,props:[{k:'look',name:['Looks like','Sieht aus wie'],options:looksOf},{k:'m',name:['Mass in Earths','Masse in Erden'],min:.01,max:1000,step:.01,digits:2},heading]},
  moon:{name:['Moon','Mond'],base:{m:1,v:1},turn:1,reach:()=>6,props:[{k:'m',name:['Mass in Moons','Masse in Monden'],min:.01,max:20,step:.01,digits:2},heading]},
  probe:{name:['Probe or comet','Sonde oder Komet'],base:{v:30},turn:1,reach:()=>6,props:[heading]}
}
const tint=['#5cc8ff','#ffb35c','#8be28f','#f58fc0','#c9a6ff','#f2ec7a','#ff8573']
const globe=(c,x,y,r,light,dark,lit)=>{
  const g=c.createRadialGradient(x+Math.cos(lit)*r*.45,y+Math.sin(lit)*r*.45,r*.08,x,y,r*1.05);g.addColorStop(0,'#ffffff');g.addColorStop(.28,light);g.addColorStop(1,dark);c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill()
}
function draw(c,p,px,info={}){
  const b=info.body,line=c.lineWidth
  if(b?.gone)return
  c.rotate(-(p.a||0)*rad)
  if(b){c.translate(-p.x,-p.y);c.translate(b.x/info.km,b.y/info.km)}
  const real=b?b.r/info.km:0,lit=info.lit??-2.3
  // The start direction and speed stay visible until the clock runs, afterwards the arrow follows the body.
  if(b&&info.fast){const k=26/info.fast,vx=b.vx*k,vy=b.vy*k;if(Math.hypot(vx,vy)>3){c.strokeStyle='#ffffff8c';c.lineWidth=1.2*px;arrow(c,0,0,vx,vy,5*px)}}
  if(p.t==='sun'){
    const r=Math.max(real,3.6*Math.cbrt(p.m)),g=c.createRadialGradient(0,0,r*.3,0,0,r*4);g.addColorStop(0,'#fff6d8');g.addColorStop(.22,'#ffd166');g.addColorStop(.32,'#ffb03a66');g.addColorStop(1,'#ff9a2a00');c.fillStyle=g;c.beginPath();c.arc(0,0,r*4,0,7);c.fill()
    c.fillStyle='#fff3c9';c.beginPath();c.arc(0,0,r,0,7);c.fill()
  }else if(p.t==='planet'){
    const [,,light,dark]=looks[p.look],r=Math.max(real,info.icon?6:p.look==='jupiter'||p.look==='saturn'?4.2:2.8)
    globe(c,0,0,r,light,dark,lit)
    if(p.look==='jupiter'||p.look==='saturn'){c.save();c.beginPath();c.arc(0,0,r,0,7);c.clip();c.fillStyle='#7a4a2a3d';for(const y of [-.55,-.2,.22,.58])c.fillRect(-r,y*r,2*r,r*.14);c.restore()}
    if(p.look==='saturn'){c.strokeStyle='#e9d6a4cc';c.lineWidth=r*.2;c.beginPath();c.ellipse(0,0,r*1.9,r*.5,-.3,-.35,Math.PI+.35);c.stroke()}
    if(real>20){c.save();c.beginPath();c.arc(0,0,r,0,7);c.clip();c.fillStyle='#6fae6a88';for(const [x,y,w,h,t] of [[-.35,-.35,.36,.22,.5],[.35,-.1,.24,.4,.2],[-.2,.45,.2,.3,-.3],[.5,.6,.24,.14,.2]]){c.beginPath();c.ellipse(x*r,y*r,w*r,h*r,t,0,7);c.fill()}c.restore();c.strokeStyle='#9fd4ff55';c.lineWidth=1.6;c.beginPath();c.arc(0,0,r+1,0,7);c.stroke()}
  }else if(p.t==='moon')globe(c,0,0,Math.max(real,info.icon?4:2.1),'#e4e2dc','#5a5852',lit)
  else{
    c.fillStyle=info.colour||'#dff3ff';c.beginPath();c.arc(0,0,info.icon?2.4:1.5,0,7);c.fill()
    if(info.tail){const [tx,ty]=info.tail,g=c.createLinearGradient(0,0,tx,ty);g.addColorStop(0,'#cfeeffbb');g.addColorStop(1,'#cfeeff00');const n=Math.hypot(tx,ty)||1;c.fillStyle=g;c.beginPath();c.moveTo(-ty/n*1.3,tx/n*1.3);c.lineTo(tx-ty/n*4,ty+tx/n*4);c.lineTo(tx+ty/n*4,ty-tx/n*4);c.lineTo(ty/n*1.3,-tx/n*1.3);c.fill()}
    if(info.icon){c.strokeStyle='#8fc6de';c.lineWidth=line*.7;c.beginPath();c.moveTo(-1,1);c.lineTo(-5,4);c.stroke()}
  }
}
const spot=i=>{const v=Math.sin(i*91.7)*43758.5453;return v-Math.floor(v)}
function simulate(state){
  const it=sky(state),{view,bodies}=it,byPart=new Map(bodies.map(b=>[b.p,b])),[one,unit,digits]=view.length,[span,when,fine]=view.time
  const heavy=bodies.toSorted((a,b)=>b.gm-a.gm)[0]
  let follow=bodies.find(b=>b!==heavy)||heavy,wait=0
  const fast=Math.max(1e-9,...bodies.map(b=>Math.hypot(b.vx,b.vy)))
  return {
    changed(){return true},
    step(dt){it.step(dt*view.pace);if((wait+=dt)>.03){wait=0;for(const b of bodies)if(!b.gone){b.trail.push(b.x/view.km,b.y/view.km);if(b.trail.length>1400)b.trail.splice(0,2)}}},
    info(p){
      const b=byPart.get(p),s=b&&it.ruler(b);if(!b)return {}
      const sun=bodies.find(q=>q.p.t==='sun'&&!q.gone),dx=sun?b.x-sun.x:0,dy=sun?b.y-sun.y:0,far=Math.hypot(dx,dy)
      // A comet grows its tail within about three times the distance of the Earth, always away from the Sun.
      const tail=p.t==='probe'&&view===views.outer&&far&&far<3.5*AU?[dx/far*(6+14*(1-far/AU/3.5)),dy/far*(6+14*(1-far/AU/3.5))]:null
      return {body:b,km:view.km,fast,lit:sun&&far?Math.atan2(-dy,-dx):s?-2.3:undefined,colour:tint[bodies.indexOf(b)%7],tail}
    },
    paint(c,px,top){
      if(!top){
        bodies.forEach((b,i)=>{const n=b.trail.length;if(n<4)return;c.strokeStyle=tint[i%7];c.lineWidth=1.5*px;for(let k=0;k<4;k++){const from=Math.floor(n/8*k)*2,to=Math.min(n-2,Math.floor(n/8*(k+1))*2);c.globalAlpha=.25+.22*k;c.beginPath();c.moveTo(b.trail[from],b.trail[from+1]);for(let j=from+2;j<=to;j+=2)c.lineTo(b.trail[j],b.trail[j+1]);c.stroke()}});c.globalAlpha=1
        // The path that the followed body would keep to if only its ruler pulled
        const o=follow&&it.orbit(follow)
        if(o&&o.energy<0&&o.e<.995&&o.a/view.km<2000){const w=Math.atan2(o.ey,o.ex),a=o.a/view.km;c.save();c.translate(o.s.x/view.km,o.s.y/view.km);c.rotate(w);c.setLineDash([4*px,5*px]);c.strokeStyle='#ffffff70';c.lineWidth=px;c.beginPath();c.ellipse(-a*o.e,0,a,a*Math.sqrt(1-o.e*o.e),0,0,7);c.stroke();c.restore();c.setLineDash([])}
        return
      }
      for(const b of bodies)if(b.gone&&it.t-b.gone.t<view.pace*1.2){const k=(it.t-b.gone.t)/view.pace/1.2;c.strokeStyle=`rgba(255,180,90,${1-k})`;c.lineWidth=2*px;c.beginPath();c.arc(b.x/view.km,b.y/view.km,3+k*14,0,7);c.stroke()}
      c.fillStyle=ink.text;c.font=`600 ${15*px}px Inter Variable,Inter,sans-serif`;c.textAlign='right';c.fillText(num(it.t/span,view===views.near?0:1)+' '+say(...when),W-12*px,24*px)
      // A ruler for the window
      const n=view.step*(view===views.inner||view===views.outer?AU:1)/view.km;c.strokeStyle=ink.soft;c.lineWidth=1.4*px;c.beginPath();c.moveTo(12*px,H-14*px);c.lineTo(12*px+n,H-14*px);c.moveTo(12*px,H-18*px);c.lineTo(12*px,H-10*px);c.moveTo(12*px+n,H-18*px);c.lineTo(12*px+n,H-10*px);c.stroke()
      c.textAlign='left';c.fillStyle=ink.soft;c.font=`${12*px}px Inter Variable,Inter,sans-serif`;c.fillText(view===views.inner||view===views.outer?num(view.step,view===views.inner?1:0)+' '+say(...unit):view===views.jupiter?say('1 million km','1 Million km'):num(view.step)+' km',12*px,H-24*px)
    },
    values(chosen){
      const p=state.parts[chosen];if(byPart.has(p))follow=byPart.get(p)
      const b=follow,list=[],add=(id,en,de,value,own,d)=>list.push({id,name:[en,de],value,unit:Array.isArray(own)?say(...own):own,digits:d})
      if(!b||b.gone)return list
      const o=it.orbit(b)
      if(!o){add('v','Speed','Tempo',Math.hypot(b.vx,b.vy),'km/s',3);return list}
      add('r','Distance','Abstand',o.r/one,unit,digits);add('v','Speed','Tempo',o.v,'km/s',2)
      add('a','Half axis a','Halbachse a',o.energy<0?o.a/one:NaN,unit,digits);add('e','Eccentricity e','Exzentrizität e',o.e,'',3)
      add('T','Time of a round T, measured','Umlaufzeit T, gemessen',it.round(b)/span,when,fine)
      add('k','T² ÷ a³','T² ÷ a³',(it.round(b)/span)**2/(o.a/(view===views.near?1e4:view===views.jupiter?1e6:one))**3,'',3)
      return list
    },
    told(){
      if(!bodies.length)return say('The sky is empty. Take a star and a planet from the shelf.','Der Himmel ist leer. Nimm einen Stern und einen Planeten aus dem Regal.')
      const lost=bodies.find(b=>b.gone)
      if(follow?.gone)return say('It has crashed. Give it more speed or another direction.','Es ist abgestürzt. Gib ihm mehr Tempo oder eine andere Richtung.')
      const o=follow&&it.orbit(follow)
      if(!o)return lost?'':say('Choose a lighter body to see its orbit.','Wähle einen leichteren Körper, um seine Bahn zu sehen.')
      if(o.energy>=0)return say('Faster than the escape velocity: it never comes back.','Schneller als die Fluchtgeschwindigkeit: Es kommt nie zurück.')
      if(o.low<o.s.r)return say('This path meets the ground.','Diese Bahn trifft den Boden.')
      return o.e<.02?say('Almost a circle. The dashed line shows the orbit if nothing else pulled.','Fast ein Kreis. Die gestrichelte Linie zeigt die Bahn, wenn sonst nichts zöge.'):say('An ellipse, with the heavier body in one focus.','Eine Ellipse mit dem schwereren Körper in einem Brennpunkt.')
    }
  }
}
// A body on its real orbit: half axis, eccentricity, angle on the table where it is nearest, seen from the middle (x,y). far puts it at the other end.
const on=(t,mu,km,x,y,axis,e,angle,more,far)=>{
  const r=axis*(far?1+e:1-e),v=Math.sqrt(mu*(2/r-1/axis)),a=angle*rad,n=q=>Math.round(q*1e4)/1e4
  return {t,x:n(x+Math.cos(a)*r/km),y:n(y+Math.sin(a)*r/km),v:n(v),a:((angle-90+540)%360)-180,...more}
}
const inner=(a,e,angle,look,m)=>on('planet',GM.sun,views.inner.km,200,125,a*AU,e,angle,{look,m})
const jove=(a,angle,m)=>on('moon',GM.planet*317.8,views.jupiter.km,200,125,a*1e3,0,angle,{m})
const eight=(x,y,vx,vy)=>({t:'sun',x:200+x*70,y:125+y*70,v:Math.round(Math.hypot(vx,vy)*29.7847*1e4)/1e4,a:Math.round(Math.atan2(vy,vx)/rad*1e4)/1e4,m:1})
export default {
  id:'orbits',world:[W,H],unit:'',live:true,tools,draw,simulate,
  env:[{k:'view',name:['Window on the sky','Ausschnitt des Himmels'],value:'inner',options:Object.entries(views).map(([id,{name}])=>[id,name])}],
  ground(c,w,h,px){
    const g=c.createRadialGradient(w/2,h/2,20,w/2,h/2,w*.62);g.addColorStop(0,'#101c33');g.addColorStop(1,'#060a14');c.fillStyle=g;c.fillRect(0,0,w,h)
    for(let i=0;i<150;i++){c.globalAlpha=.15+.55*spot(i*3);c.fillStyle=i%7?'#dfe9ff':'#ffe3bd';c.beginPath();c.arc(spot(i)*w,spot(i+400)*h,(.35+.55*spot(i+900))*Math.max(px,.35),0,7);c.fill()}
    c.globalAlpha=1
  },
  facts:[
    {name:['Planets: distance in AU, year, mass in Earths','Planeten: Abstand in AE, Jahr, Masse in Erden'],rows:[[['Mercury','Merkur'],'0.387 · 88.0 d · 0.055'],[['Venus','Venus'],'0.723 · 224.7 d · 0.815'],[['Earth','Erde'],'1 · 365.2 d · 1'],[['Mars','Mars'],'1.524 · 687.0 d · 0.107'],[['Jupiter','Jupiter'],'5.20 · 4331 d · 317.8'],[['Saturn','Saturn'],'9.57 · 10747 d · 95.2']].map(([name,v])=>[name,[v,v.replaceAll('.',',')]]),source:['After the Planetary Fact Sheets of NASA','Nach den Planetary Fact Sheets der NASA']},
    {name:['Moons of Jupiter: distance in thousand km, round','Monde des Jupiter: Abstand in Tausend km, Umlauf'],rows:[['Io','422 · 1.8 d'],[['Europa','Europa'],'671 · 3.6 d'],[['Ganymede','Ganymed'],'1070 · 7.2 d'],[['Callisto','Kallisto'],'1883 · 16.7 d']].map(([name,v])=>[Array.isArray(name)?name:[name,name],[v,v.replaceAll('.',',')]]),source:['NASA','NASA']},
    {name:['Simplified here','Hier vereinfacht'],rows:[[['All orbits lie in one plane','Alle Bahnen liegen in einer Ebene'],''],[['Bodies are drawn larger than they are','Die Körper sind größer gezeichnet, als sie sind'],'']]}
  ],
  presets:[
    {id:'planets',year:'1619',who:['Kepler','Kepler'],name:['Kepler’s third law','Keplers drittes Gesetz'],entry:'1619 Kepler\'s Harmonices Mundi',formula:'\\frac{T^2}{a^3}=\\text{const}',pick:3,
      text:['Kepler searched for years for the harmony of the planets and found it in 1618: the square of the time of a round grows like the cube of the distance. Here the four inner planets run on their real orbits.','Kepler suchte jahrelang nach der Harmonie der Planeten und fand sie 1618: Das Quadrat der Umlaufzeit wächst wie die dritte Potenz des Abstands. Hier laufen die vier inneren Planeten auf ihren echten Bahnen.'],
      tasks:[['Wait for one full round of each planet, choose it and write down the readings. Compare the last column.','Warte bei jedem Planeten einen vollen Umlauf ab, wähle ihn und schreib die Werte auf. Vergleiche die letzte Spalte.'],['Give the Sun twice the mass. Do the planets keep their orbits?','Gib der Sonne die doppelte Masse. Behalten die Planeten ihre Bahnen?'],['Make the Earth ten times as heavy. Does its year change?','Mach die Erde zehnmal so schwer. Ändert sich ihr Jahr?']],
      parts:[{t:'sun',x:200,y:125},inner(.3871,.2056,77,'mercury',.06),inner(.7233,.0068,131,'venus',.81),inner(1,.0167,-77,'earth',1),inner(1.5237,.0934,-24,'mars',.11)]},
    {id:'cannon',year:'1687',who:['Newton','Newton'],name:['Newton’s cannon on a mountain','Newtons Kanone auf dem Berg'],entry:'1687 Newton’s Principia',env:{view:'near'},formula:'v=\\sqrt{\\frac{GM}{r}}',pick:2,
      text:['Newton thought of a cannon on a very high mountain. The faster the ball, the farther it falls, until it falls around the whole Earth. The Moon does the same. Here the shots start 1,000 kilometres up, where there is no air.','Newton dachte sich eine Kanone auf einem sehr hohen Berg. Je schneller die Kugel, desto weiter fällt sie, bis sie um die ganze Erde herum fällt. Der Mond tut dasselbe. Hier beginnen die Schüsse in 1000 Kilometern Höhe, wo keine Luft ist.'],
      tasks:[['Find the speed at which the orbit is a circle. Compare it with the formula.','Finde das Tempo, bei dem die Bahn ein Kreis ist. Vergleiche es mit der Formel.'],['From which speed on does the ball never come back? How many times the speed of the circle is that?','Ab welchem Tempo kommt die Kugel nie zurück? Das Wievielfache des Kreistempos ist das?'],['Move a probe farther out and look for its circle again.','Schieb eine Sonde weiter hinaus und such wieder ihren Kreis.']],
      parts:[{t:'planet',x:200,y:125,v:0,m:1},{t:'probe',x:200,y:51.29,v:5.6},{t:'probe',x:200,y:51.29,v:7},{t:'probe',x:200,y:51.29,v:8}]},
    {id:'moons',year:'1610',who:['Galileo','Galilei'],name:['Weigh Jupiter with its moons','Jupiter mit seinen Monden wiegen'],entry:'1610 Galileo’s Starry Messenger',env:{view:'jupiter'},formula:'M=\\frac{4π^2a^3}{GT^2}',pick:1,
      text:['Galileo saw four small stars that moved around Jupiter. Newton later showed that such moons tell the mass of their planet. All you need is the distance and the time of a round.','Galilei sah vier Sternchen, die um den Jupiter liefen. Newton zeigte später, dass solche Monde die Masse ihres Planeten verraten. Man braucht nur Abstand und Umlaufzeit.'],
      tasks:[['Measure all four rounds. Io, Europa and Ganymede keep to a simple ratio. Which one?','Miss alle vier Umläufe. Io, Europa und Ganymed halten ein einfaches Verhältnis ein. Welches?'],['Work out the mass of Jupiter with the formula. G is 6.674 · 10⁻¹¹ in metres, kilograms and seconds.','Berechne die Masse des Jupiter mit der Formel. G ist 6,674 · 10⁻¹¹ in Metern, Kilogramm und Sekunden.'],['Halve the mass of Jupiter. What becomes of the moons?','Halbiere die Masse des Jupiter. Was wird aus den Monden?']],
      parts:[{t:'planet',x:200,y:125,look:'jupiter',m:317.8,v:0},jove(421.8,40,1.21),jove(671.1,160,.65),jove(1070.4,-80,2.02),jove(1882.7,15,1.46)]},
    {id:'comet',year:'1705',who:['Halley','Halley'],name:['The comet that comes back','Der Komet, der wiederkommt'],entry:'1759 Halley\'s Comet returns',env:{view:'outer'},pick:1,
      text:['Halley noticed that the comets of 1531, 1607 and 1682 had almost the same orbit, and foretold a return. It came in 1759, after his death. The comet starts here at its farthest point, where it crawls at 0.9 kilometres a second.','Halley fiel auf, dass die Kometen von 1531, 1607 und 1682 fast dieselbe Bahn hatten, und er sagte eine Wiederkehr voraus. Sie kam 1759, nach seinem Tod. Der Komet beginnt hier am fernsten Punkt, wo er mit 0,9 Kilometern je Sekunde schleicht.'],
      tasks:[['How fast is it near the Sun? Slow time down for that.','Wie schnell ist er nahe der Sonne? Verlangsame dafür die Zeit.'],['Measure the time of a round and compare it with 76 years.','Miss die Umlaufzeit und vergleiche sie mit 76 Jahren.'],['Put Jupiter in its way, or make Jupiter heavier. Does the comet still keep time?','Stell ihm den Jupiter in den Weg oder mach ihn schwerer. Ist der Komet dann noch pünktlich?']],
      parts:[{t:'sun',x:80,y:125},on('probe',GM.sun,views.outer.km,80,125,17.94*AU,.967,180,{},true),on('planet',GM.sun,views.outer.km,80,125,5.203*AU,.049,60,{look:'jupiter',m:317.8}),on('planet',GM.sun,views.outer.km,80,125,9.57*AU,.052,-60,{look:'saturn',m:95.2})].map(p=>p.t==='probe'?{...p,x:Math.round((80+17.94*1.967*8)*1e4)/1e4,y:125,a:90}:p)},
    {id:'swing',year:'1979',who:['Voyager','Voyager'],name:['Speed from a planet','Schwung vom Planeten'],entry:'1977 The Voyager probes set out',env:{view:'jupiter'},pick:1,
      text:['A probe that passes behind a moving planet is pulled along and leaves faster than it came. The planet loses a trace of its motion for it. In this way the Voyagers got from Jupiter to Saturn. The numbers here are made up, the law is not.','Eine Sonde, die hinter einem ziehenden Planeten vorbeifliegt, wird mitgerissen und geht schneller, als sie kam. Der Planet verliert dafür eine Spur seiner Bewegung. So kamen die Voyager-Sonden vom Jupiter zum Saturn. Die Zahlen hier sind erfunden, das Gesetz nicht.'],
      tasks:[['Compare the speed of the probe with and without Jupiter: choose the probe, then remove the planet and start again.','Vergleiche das Tempo der Sonde mit und ohne Jupiter: Wähle die Sonde, entferne dann den Planeten und fang von vorn an.'],['Let the probe pass in front of Jupiter instead of behind it. What changes?','Lass die Sonde vor dem Jupiter vorbeifliegen statt dahinter. Was ändert sich?']],
      parts:[{t:'planet',x:60,y:80,look:'jupiter',m:317.8,v:13.1,a:0},{t:'probe',x:150,y:235,v:10,a:-75}]},
    {id:'three',year:'1993',who:['Moore','Moore'],name:['Three suns in a figure of eight','Drei Sonnen in einer Acht'],pick:0,
      text:['Two bodies have simple orbits, three hardly ever. Christopher Moore found with a computer a dance in which three equal bodies chase each other on one figure of eight. In 2000 Chenciner and Montgomery proved that it exists.','Zwei Körper haben einfache Bahnen, drei fast nie. Christopher Moore fand mit dem Computer einen Tanz, bei dem drei gleiche Körper einander auf einer einzigen Acht jagen. Im Jahr 2000 bewiesen Chenciner und Montgomery, dass es ihn gibt.'],
      tasks:[['Move one of the suns by a tiny bit. How long does the dance last?','Verschieb eine der Sonnen ein winziges Stück. Wie lange hält der Tanz?'],['Give one sun a little more mass.','Gib einer Sonne ein wenig mehr Masse.'],['Build your own system of three bodies. Who gets thrown out?','Bau ein eigenes System aus drei Körpern. Wer wird hinausgeworfen?']],
      parts:[eight(.97000436,-.24308753,.46620369,.43236573),eight(-.97000436,.24308753,.46620369,.43236573),eight(0,0,-.93240737,-.86473146)]}
  ]
}
