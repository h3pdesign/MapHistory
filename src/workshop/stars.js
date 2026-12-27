import {ink,lightColour,num,say} from '../labs/bench.js'

// The bench for starlight: what arrives here from stars, pulsating stars and galaxies, and how their distance follows from it. The left part
// is the view through a telescope, in which the Earth's way round the Sun makes near stars wander; the right part holds the diagram of
// colour and brightness and the spectrum of the chosen star. Stars shine like black bodies here: bands in the spectra of cool stars and dust between
// the stars are left out, which shifts magnitudes by up to about half a step, for the coolest stars more.
const W=400,H=250,EDGE=244,YEAR=365.25,SUN=5772,LIGHT=299792.458
const planck=(nm,t)=>1/(nm**5*(Math.exp(1.438777e7/(nm*t))-1))
/** Light in a band around a wavelength, for each unit of surface. */
const band=(nm,wide,t)=>{let sum=0;for(let k=-8;k<=8;k++)sum+=planck(nm+k*wide/4,t)*Math.exp(-((k/4)**2)/2);return sum}
const V=t=>band(551,37,t),B=t=>band(440,40,t),sunV=V(SUN),sunB=B(SUN)
/** Absolute magnitude in green light of a star with a temperature in kelvins and a radius in suns. The Sun has 4.83. */
export const absolute=(t,r)=>4.83-2.5*Math.log10(r*r*V(t)/sunV)
/** Colour index B − V. The Sun has 0.65. */
export const colourIndex=t=>.65-2.5*Math.log10(B(t)/sunB*sunV/V(t))
/** Mean absolute magnitude of a Cepheid with a period in days, after Benedict and others 2007. */
export const cepheid=period=>-2.43*(Math.log10(period)-1)-4.05
/** Apparent magnitude at a distance in parsecs. */
export const apparent=(M,parsecs)=>M+5*Math.log10(parsecs/10)
// Steep rise, slow fall: brightness of a Cepheid around its mean, for a phase from 0 to 1
const beat=phase=>phase<.28?.5-Math.cos(phase/.28*Math.PI)*.5:.5+Math.cos((phase-.28)/.72*Math.PI)*.5
/** What an object shows on a day: {m,M,t,r}. */
export function shine(p,day=0){
  if(p.t==='star')return {M:absolute(p.T,p.r),t:p.T,r:p.r,m:apparent(absolute(p.T,p.r),p.d)}
  if(p.t==='cepheid'){const up=beat(((day/p.P)%1+1)%1),mean=cepheid(p.P),M=mean+.4-.8*up;return {M,mean,t:5400+1000*up,m:apparent(M,p.d)}}
  return {M:-21,t:5200,m:apparent(-21,p.D*1e6)}
}
export const recession=(p,h)=>p.D*h+p.own
/** Colour of a glowing body as rgb. */
export function glow(t){
  const k=Math.max(1000,Math.min(30000,t))/100,q=v=>Math.round(Math.max(0,Math.min(255,v)))
  return [k<=66?255:q(329.7*(k-60)**-.1332),q(k<=66?99.47*Math.log(k)-161.12:288.12*(k-60)**-.0755),k>=66?255:k<=19?0:q(138.52*Math.log(k-10)-305.04)]
}
const css=([r,g,b],a=1)=>`rgba(${r},${g},${b},${a})`
// Lines: wavelength in nm, sign, how strong at a temperature
const bell=(t,top,wide)=>Math.exp(-(((Math.log(t)-Math.log(top))/wide)**2))
const lines=[[656.3,'Hα',t=>bell(t,9500,.45)],[486.1,'Hβ',t=>bell(t,9500,.45)],[434,'Hγ',t=>bell(t,9500,.42)],[587.6,'He',t=>bell(t,20000,.35)*.8],[589.3,'Na',t=>bell(t,3600,.45)],[517.3,'Mg',t=>bell(t,4800,.4)*.8],[430.8,'G',t=>bell(t,5200,.3)*.7],[396.8,'Ca',t=>bell(t,5000,.45)],[393.4,'Ca',t=>bell(t,5000,.45)]]

const temperature={k:'T',name:['Temperature of the surface','Temperatur der Oberfläche'],min:2500,max:30000,step:10,unit:'K'}
const far={k:'d',name:['Distance','Entfernung'],min:1,max:1000,step:.01,unit:'pc',digits:2}
const tools={
  star:{name:['Star','Stern'],base:{T:5770,r:1,d:10},reach:()=>8,props:[temperature,{k:'r',name:['Radius in suns','Radius in Sonnen'],min:.008,max:900,step:.001,digits:3},far]},
  cepheid:{name:['Pulsating star (Cepheid)','Pulsierender Stern (Cepheide)'],base:{P:10,d:500},reach:()=>8,props:[{k:'P',name:['Period','Periode'],min:2,max:60,step:.01,unit:'d',digits:2},{...far,max:100000,step:1,digits:0}]},
  galaxy:{name:['Galaxy','Galaxie'],base:{D:20,own:0},reach:()=>11,props:[{k:'D',name:['Distance in millions of parsecs','Entfernung in Millionen Parsec'],min:.5,max:500,step:.01,digits:2},{k:'own',name:['Motion of its own','Eigene Bewegung'],min:-800,max:800,step:1,unit:'km/s'}]}
}
const spot=(i,k=0)=>{const v=Math.sin(i*127.1+k*311.7)*43758.5453;return v-Math.floor(v)}
const spiral=(c,r,tilt,colour)=>{
  c.save();c.rotate(tilt);c.scale(1,.55)
  const g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,'#fff3d6');g.addColorStop(.18,css(colour,.8));g.addColorStop(.6,'#8fb4ff3d');g.addColorStop(1,'#8fb4ff00');c.fillStyle=g;c.beginPath();c.arc(0,0,r,0,7);c.fill()
  c.strokeStyle='#bcd2ff88';c.lineWidth=r*.11;for(const s of [0,Math.PI]){c.beginPath();for(let i=0;i<=26;i++){const a=i/26*4.2+s,q=r*(.14+.72*i/26);c[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}c.stroke()}
  c.restore()
}
const sizeOf=m=>Math.max(.5,Math.min(6.5,4.6-m*.36))
function draw(c,p,px,info={}){
  const now=info.now||shine(p),[dx,dy]=info.shift||[0,0],colour=glow(now.t)
  c.translate(dx,dy)
  if(p.t==='galaxy'){spiral(c,info.icon?9:Math.max(2.4,Math.min(11,9-2.2*Math.log10(p.D))),-.5,colour)}
  else{
    const r=info.icon?(p.t==='star'?4:3.4):sizeOf(now.m),g=c.createRadialGradient(0,0,0,0,0,r*3.2);g.addColorStop(0,'#ffffff');g.addColorStop(.18,css(colour));g.addColorStop(.42,css(colour,.28));g.addColorStop(1,css(colour,0));c.fillStyle=g;c.globalAlpha=now.m>22&&!info.icon?.25:1;c.beginPath();c.arc(0,0,r*3.2,0,7);c.fill();c.globalAlpha=1
    if(r>2.6){c.strokeStyle=css(colour,.5);c.lineWidth=.35;c.beginPath();for(const [x,y] of [[1,0],[0,1]]){c.moveTo(-x*r*3,-y*r*3);c.lineTo(x*r*3,y*r*3)}c.stroke()}
    if(info.icon&&p.t==='cepheid'){c.strokeStyle='#ffd166';c.lineWidth=.5;for(const q of [6.2,8]){c.beginPath();c.arc(0,0,q,-.7,.7);c.moveTo(-Math.cos(.7)*q,Math.sin(.7)*q);c.arc(0,0,q,Math.PI-.7,Math.PI+.7);c.stroke()}}
  }
  if(info.no){c.fillStyle=ink.text;c.textAlign='left';c.font=`600 ${12*px}px Inter Variable,Inter,sans-serif`;c.fillText(info.no,7,-5)}
}
function simulate(state){
  let day=0;const past={t:[],all:[]}
  let follow=state.parts.find(p=>p.t==='cepheid')||state.parts[0]
  const settle=()=>{for(const p of state.parts)if(p.x>EDGE-8)p.x=EDGE-8;if(!state.parts.includes(follow))follow=state.parts[0]}
  settle()
  const quick=()=>state.env.pace==='days'?2:30
  const parsecs=p=>p.t==='galaxy'?p.D*1e6:p.d
  // Seen from a star 30 degrees above the plane of the Earth's orbit, the orbit is an ellipse twice as wide as high.
  const shift=p=>{const k=state.env.zoom/parsecs(p),a=day/YEAR*2*Math.PI;return [Math.cos(a)*k,Math.sin(a)*k*.5]}
  const light=p=>{if(p.t!=='galaxy')return 1;const z=recession(p,state.env.h)/LIGHT;return 1+z}
  // Diagram of colour and brightness on the right
  const box={x:EDGE+24,y:14,w:W-EDGE-32,h:138},X=bv=>box.x+(bv+.4)/2.4*box.w,Y=M=>box.y+(M+10)/27*box.h
  return {
    changed(){settle();past.t=[];past.all=[];return false},
    step(dt){
      const parts=Math.max(1,Math.ceil(dt*quick()/.25))
      for(let i=0;i<parts;i++){day+=dt*quick()/parts;if(!past.t.length||day-past.t.at(-1)>(quick()===2?.12:3)){past.t.push(day);past.all.push(state.parts.map(p=>[shine(p,day).m,shift(p)[0]/state.env.zoom]));if(past.t.length>900){past.t.shift();past.all.shift()}}}
    },
    info(p){return {now:shine(p,day),shift:shift(p),no:state.parts.length>1?String(state.parts.indexOf(p)+1):''}},
    paint(c,px,top){
      if(!top){
        // The ellipse that the star runs through in a year
        for(const p of state.parts){const k=state.env.zoom/parsecs(p);if(k<.7)continue;c.strokeStyle='#ffffff40';c.lineWidth=px;c.setLineDash([3*px,3*px]);c.beginPath();c.ellipse(p.x,p.y,k,k*.5,0,0,7);c.stroke();c.setLineDash([])}
        return
      }
      const small=`${11*px}px Inter Variable,Inter,sans-serif`
      // Cover what lies over the edge, then the two panels
      c.fillStyle='#0f181d';c.fillRect(EDGE,0,W-EDGE,H);c.strokeStyle='#ffffff22';c.lineWidth=px;c.beginPath();c.moveTo(EDGE,0);c.lineTo(EDGE,H);c.stroke()
      c.font=small;c.fillStyle=ink.soft;c.strokeStyle='#ffffff14'
      for(const M of [-5,0,5,10,15]){c.beginPath();c.moveTo(box.x,Y(M));c.lineTo(box.x+box.w,Y(M));c.stroke();c.textAlign='right';c.fillText(num(M),box.x-3*px,Y(M)+4*px)}
      // Where most stars lie: the main sequence, the giants and the white dwarfs
      c.globalAlpha=.22;c.lineCap='round';c.strokeStyle='#cfe0ff';c.lineWidth=7;c.beginPath();[[-.25,-3],[0,.8],[.35,3],[.65,4.8],[1,6.6],[1.4,9.2],[1.75,14]].forEach(([bv,M],i)=>c[i?'lineTo':'moveTo'](X(bv),Y(M)));c.stroke()
      c.lineWidth=10;c.beginPath();c.moveTo(X(.95),Y(.8));c.lineTo(X(1.5),Y(-.6));c.stroke();c.lineWidth=5;c.beginPath();c.moveTo(X(-.1),Y(11));c.lineTo(X(.5),Y(14.4));c.stroke();c.globalAlpha=1
      c.fillStyle=ink.soft;c.textAlign='left';if(px<.5){c.fillText(say('Giants','Riesen'),X(1.05),Y(-3.4));c.fillText(say('White dwarfs','Weiße Zwerge'),box.x+2,Y(16.6))}
      state.parts.forEach((p,i)=>{const now=shine(p,day);if(p.t==='galaxy')return;const x=Math.max(box.x,Math.min(box.x+box.w,X(colourIndex(now.t)))),y=Math.max(box.y,Math.min(box.y+box.h,Y(now.M)));c.fillStyle=css(glow(now.t));c.beginPath();c.arc(x,y,p===follow?3.6:2.4,0,7);c.fill();if(p===follow){c.strokeStyle='#ffd166';c.lineWidth=1.4*px;c.stroke()}if(state.parts.length>1){c.fillStyle=ink.text;c.textAlign='left';c.fillText(String(i+1),x+4.5,y+4*px)}})
      c.fillStyle=ink.soft;c.textAlign='left';c.fillText(say('hot','heiß'),box.x,box.y+box.h+11*px);c.textAlign='right';c.fillText(say('cool','kühl'),box.x+box.w,box.y+box.h+11*px)
      // Spectrum of the chosen light
      if(follow){
        const now=shine(follow,day),z=light(follow),x=EDGE+8,w=W-EDGE-16,y=186,h=30,at=nm=>x+(nm-380)/360*w,peak=Math.max(...[400,450,500,550,600,650,700].map(nm=>planck(nm,now.t)))
        for(let i=0;i<w;i++){const nm=380+i/w*360;c.fillStyle=lightColour(nm);c.globalAlpha=.25+.75*Math.min(1,planck(nm/z,now.t)/peak);c.fillRect(x+i,y,1.2,h)}
        c.globalAlpha=1;let last=-99
        for(const [nm,sign,strong] of lines.toSorted((a,b)=>a[0]-b[0])){const s=follow.t==='galaxy'?.8:strong(now.t),px0=at(nm*z);if(s<.08||px0<x||px0>x+w)continue;c.fillStyle=`rgba(4,8,10,${Math.min(.95,s)})`;c.fillRect(px0-.5,y,1,h);if(z!==1){c.fillStyle='#ffffff99';c.fillRect(at(nm)-.25,y+h,.5,4)}if(s>.3&&px0-last>17*px){c.fillStyle=ink.text;c.textAlign='center';c.fillText(sign,px0,y-4*px);last=px0}}
        c.fillStyle=ink.soft;c.textAlign='left';c.fillText('400',at(400)-8*px,y+h+15*px);c.fillText('700 nm',at(700)-20*px,y+h+15*px)
      }
      c.textAlign='left';c.fillStyle=ink.text;c.font=`600 ${15*px}px Inter Variable,Inter,sans-serif`;c.fillText(quick()===2?num(day,1)+say(' days',' Tage'):num(day/YEAR,2)+say(' years',' Jahre'),10*px,22*px)
      const own=state.env.zoom*.5;c.strokeStyle=ink.soft;c.lineWidth=1.4*px;c.beginPath();c.moveTo(10*px,H-12*px);c.lineTo(10*px+own,H-12*px);c.stroke();c.font=small;c.fillStyle=ink.soft;c.fillText(num(.5,1)+'″',10*px,H-18*px)
    },
    values(chosen){
      const p=state.parts[chosen];if(p)follow=p
      const own=follow,list=[],add=(id,en,de,value,unit,digits)=>list.push({id,name:[en,de],value,unit,digits});if(!own)return list
      const now=shine(own,day),d=parsecs(own)
      add('m','Apparent magnitude m','Scheinbare Helligkeit m',own.t==='cepheid'?apparent(now.mean,d):now.m,'mag',2)
      if(own.t==='galaxy'){const v=recession(own,state.env.h);add('v','Moves away with','Entfernt sich mit',v,'km/s',0);add('l','Hα line at','Hα-Linie bei',656.28*(1+v/LIGHT),'nm',2);return list}
      add('p','Parallax','Parallaxe',1/d,'″',4)
      if(own.t==='cepheid')add('P','Period','Periode',own.P,say('days','Tage'),2);else{add('c','Colour B − V','Farbe B − V',colourIndex(own.T),'',2);add('w','Brightest at','Am hellsten bei',2897771.955/own.T,'nm',0)}
      add('M','Absolute magnitude M','Absolute Helligkeit M',own.t==='cepheid'?now.mean:now.M,'mag',2)
      if(own.t==='star')add('L','Luminosity in suns','Leuchtkraft in Sonnen',own.r**2*(own.T/SUN)**4,'',3)
      return list
    },
    course(){
      const i=state.parts.indexOf(follow);if(i<0||past.t.length<4||past.all[0].length!==state.parts.length)return null
      if(follow.t==='cepheid'&&quick()===2)return {t:past.t,xName:['Time in days','Zeit in Tagen'],lines:[{name:['Magnitude, reversed','Helligkeit m, umgekehrt'],values:past.all.map(row=>-row[i][0])}]}
      return parsecs(follow)<100?{t:past.t.map(t=>t/YEAR),xName:['Time in years','Zeit in Jahren'],lines:[{name:['Shift in the sky in arcseconds','Verschiebung am Himmel in Bogensekunden'],values:past.all.map(row=>row[i][1])}]}:null
    },
    told(){
      if(!follow)return say('A dark night. Take a star from the shelf.','Eine dunkle Nacht. Nimm einen Stern aus dem Regal.')
      const now=shine(follow,day),d=parsecs(follow)
      if(follow.t==='galaxy')return say('Its lines are shifted. The small marks below the spectrum show where they would lie at rest.','Ihre Linien sind verschoben. Die kleinen Striche unter dem Spektrum zeigen, wo sie in Ruhe lägen.')
      if(follow.t==='cepheid')return say('The period tells how bright it really is, and from that follows the distance.','Die Periode verrät, wie hell er wirklich ist, und daraus folgt die Entfernung.')
      return now.m>6?say(`Too faint for the naked eye. Its light takes ${num(d*3.2616,d<30?1:0)} years to reach us.`,`Zu schwach für das bloße Auge. Sein Licht braucht ${num(d*3.2616,d<30?1:0)} Jahre zu uns.`):say(`Visible to the naked eye. Its light takes ${num(d*3.2616,d<30?1:0)} years to reach us.`,`Mit bloßem Auge sichtbar. Sein Licht braucht ${num(d*3.2616,d<30?1:0)} Jahre zu uns.`)
    }
  }
}
const real=(x,y,T,r,d)=>({t:'star',x,y,T,r,d})
export default {
  id:'stars',world:[W,H],unit:'',live:true,tools,draw,simulate,
  env:[{k:'zoom',name:['Magnification of the shift','Vergrößerung der Verschiebung'],min:5,max:200,step:1,value:60},{k:'pace',name:['One second here is','Eine Sekunde hier ist'],value:'year',options:[['year',['30 days','30 Tage']],['days',['2 days','2 Tage']]]},{k:'h',name:['Expansion for each million parsecs','Ausdehnung je Million Parsec'],min:40,max:600,step:1,value:70,unit:'km/s'}],
  ground(c,w,h){
    const g=c.createRadialGradient(EDGE/2,h/2,10,EDGE/2,h/2,190);g.addColorStop(0,'#14213f');g.addColorStop(1,'#050811');c.fillStyle=g;c.fillRect(0,0,w,h)
    // Stars so far away that they stand still
    for(let i=0;i<170;i++){c.globalAlpha=.2+.6*spot(i,3);c.fillStyle=['#dfe9ff','#ffe3bd','#ffffff'][i%3];c.beginPath();c.arc(spot(i)*EDGE,spot(i,1)*h,.25+.45*spot(i,2)**3,0,7);c.fill()}c.globalAlpha=1
  },
  facts:[
    {name:['Parallax measured first, and today','Parallaxe zuerst gemessen und heute'],rows:[[['61 Cygni, Bessel 1838','61 Cygni, Bessel 1838'],'0.314″ · 0.286″'],[['Vega, Struve 1837','Wega, Struve 1837'],'0.125″ · 0.130″'],[['Alpha Centauri, Henderson 1840','Alpha Centauri, Henderson 1840'],'1.06″ · 0.755″']].map(([name,v])=>[name,[v,v.replaceAll('.',',')]]),source:['Reid and Menten 2020','Reid und Menten 2020']},
    {name:['Lengths','Längen'],rows:[[['1 parsec','1 Parsec'],['3.26 light years','3,26 Lichtjahre']],[['1 light year','1 Lichtjahr'],['9.46 trillion km','9,46 Billionen km']]]},
    {name:['Simplified here','Hier vereinfacht'],rows:[[['Stars shine like black bodies, without dust between','Sterne leuchten wie schwarze Körper, ohne Staub dazwischen'],''],[['The shift in the sky is drawn enlarged','Die Verschiebung am Himmel ist vergrößert gezeichnet'],''],[['All galaxies are equally bright','Alle Galaxien sind gleich hell'],'']]}
  ],
  presets:[
    {id:'parallax',year:'1838',who:['Bessel','Bessel'],name:['The first distance of a star','Die erste Entfernung eines Sterns'],entry:'1838 Bessel measures the distance of a star',pick:0,formula:'d=\\frac{1}{p}',
      text:['The Earth moves around the Sun, so near stars must wander against far ones in the course of a year. Friedrich Wilhelm Bessel saw it at the star 61 in the Swan: a third of an arcsecond, as large as a coin ten kilometres away.','Die Erde läuft um die Sonne, also müssen nahe Sterne im Lauf eines Jahres vor fernen wandern. Friedrich Wilhelm Bessel sah es am Stern 61 im Schwan: eine drittel Bogensekunde, so groß wie eine Münze in zehn Kilometern Entfernung.'],
      tasks:[['Read off half the width of the wandering in the graph and work out the distance in parsecs.','Lies die halbe Breite der Wanderung im Diagramm ab und berechne die Entfernung in Parsec.'],['Change the distance in steps and write down the parallax. Which curve fits?','Ändere die Entfernung in Schritten und schreib die Parallaxe auf. Welche Kurve passt?'],['Up to which distance could Bessel have measured, if 0.02 arcseconds were his error?','Bis zu welcher Entfernung hätte Bessel messen können, wenn sein Fehler 0,02 Bogensekunden war?']],
      parts:[real(80,70,4450,.665,3.49),real(160,120,9600,2.5,7.68),real(100,185,3040,.154,1.3)]},
    {id:'colour',year:'1901',who:['Cannon','Cannon'],name:['The colour of the stars','Die Farbe der Sterne'],entry:'1901 Annie Cannon puts the stars in order',pick:0,formula:'λ=\\frac{2898\\text{ µm K}}{T}',
      text:['Annie Jump Cannon put hundreds of thousands of stars in order by the lines in their light. The order turned out to be one of temperature: blue stars are hot, red ones cool. Here are Rigel, Sirius, the Sun seen from afar, Aldebaran and Betelgeuse.','Annie Jump Cannon ordnete Hunderttausende Sterne nach den Linien in ihrem Licht. Es war eine Ordnung nach der Temperatur: Blaue Sterne sind heiß, rote kühl. Hier stehen Rigel, Sirius, die Sonne aus der Ferne, Aldebaran und Beteigeuze.'],
      tasks:[['Choose one star after another and compare the spectra. Where are the lines of hydrogen strongest?','Wähle einen Stern nach dem anderen und vergleiche die Spektren. Wo sind die Linien des Wasserstoffs am stärksten?'],['Write down temperature and colour B − V. Which stars are redder than the Sun?','Schreib Temperatur und Farbe B − V auf. Welche Sterne sind röter als die Sonne?']],
      parts:[real(50,60,12100,79,264),real(120,190,9940,1.71,2.64),real(125,100,5770,1,10),real(195,60,3900,44,20),real(200,170,3600,764,168)]},
    {id:'diagram',year:'1911',who:['Hertzsprung, Russell','Hertzsprung, Russell'],name:['Giants and dwarfs','Riesen und Zwerge'],pick:1,formula:'L=R^2T^4',
      text:['Ejnar Hertzsprung and Henry Norris Russell drew the brightness of stars against their colour. Most lie on one band. Those above it are cool and yet bright, so they must be giants. Those below are hot and faint: white dwarfs as small as the Earth.','Ejnar Hertzsprung und Henry Norris Russell zeichneten die Helligkeit der Sterne gegen ihre Farbe. Die meisten liegen auf einem Band. Wer darüber liegt, ist kühl und doch hell, also ein Riese. Wer darunter liegt, ist heiß und schwach: ein Weißer Zwerg, so klein wie die Erde.'],
      tasks:[['Star 2 is the companion of Sirius. It is hotter than Sirius itself. Why is it so faint?','Stern 2 ist der Begleiter des Sirius. Er ist heißer als Sirius selbst. Warum ist er so schwach?'],['Make a star like the Sun swell to 100 times its size and cool to 3,500 K. Where does it go in the diagram?','Lass einen Stern wie die Sonne auf das 100-Fache wachsen und auf 3500 K abkühlen. Wohin wandert er im Diagramm?']],
      parts:[real(90,80,9940,1.71,2.64),real(120,105,25000,.008,2.64),real(180,170,5770,1,10),real(60,180,4290,25.4,11.3)]},
    {id:'leavitt',year:'1912',who:['Leavitt','Leavitt'],name:['A ruler made of pulsating stars','Ein Maßstab aus pulsierenden Sternen'],entry:'1912 Henrietta Leavitt finds a ruler for space',pick:0,env:{pace:'days'},formula:'M=-2.43(\\log P-1)-4.05',
      text:['Henrietta Swan Leavitt compared pulsating stars in the Small Magellanic Cloud, all about equally far away. The brighter ones beat more slowly. So the period tells the true brightness, and that gives the distance where parallax fails. Star 1 beats like Delta Cephei.','Henrietta Swan Leavitt verglich pulsierende Sterne in der Kleinen Magellanschen Wolke, die alle etwa gleich weit weg sind. Die helleren schlagen langsamer. Also verrät die Periode die wahre Helligkeit, und daraus folgt die Entfernung, wo die Parallaxe versagt. Stern 1 schlägt wie Delta Cephei.'],
      tasks:[['Read the period of star 2 from the graph and work out its absolute magnitude.','Lies die Periode von Stern 2 im Diagramm ab und berechne seine absolute Helligkeit.'],['Set the distance of all three to 60,000 parsecs, as in the Magellanic Cloud, and draw the magnitude against the period.','Setz alle drei auf 60 000 Parsec wie in der Magellanschen Wolke und trag die Helligkeit gegen die Periode auf.']],
      parts:[{t:'cepheid',x:80,y:80,P:5.37,d:273},{t:'cepheid',x:170,y:110,P:10,d:1000},{t:'cepheid',x:100,y:185,P:30,d:3000}]},
    {id:'hubble',year:'1929',who:['Hubble','Hubble'],name:['The universe grows','Das Weltall wächst'],entry:'1929 The universe grows',pick:3,formula:'v=H_0d',
      text:['Edwin Hubble compared the distances of 24 galaxies with their speeds. The farther, the faster they move away. He found about 500 kilometres a second for each million parsecs, because his distances were some seven times too small. Today it is about 70.','Edwin Hubble verglich die Entfernungen von 24 Galaxien mit ihrem Tempo. Je weiter, desto schneller entfernen sie sich. Er fand rund 500 Kilometer je Sekunde auf eine Million Parsec, denn seine Entfernungen waren etwa siebenmal zu klein. Heute sind es rund 70.'],
      tasks:[['Write down distance and speed for all four galaxies and draw a straight line through them.','Schreib Entfernung und Tempo aller vier Galaxien auf und leg eine Gerade hindurch.'],['Give near galaxies a motion of their own. Why is it hard to find the law with them?','Gib nahen Galaxien eine eigene Bewegung. Warum ist das Gesetz mit ihnen schwer zu finden?'],['Watch the lines in the spectrum while you pull a galaxy to 500 million parsecs.','Beobachte die Linien im Spektrum, während du eine Galaxie auf 500 Millionen Parsec ziehst.']],
      parts:[{t:'galaxy',x:60,y:70,D:16.5},{t:'galaxy',x:170,y:60,D:50},{t:'galaxy',x:90,y:180,D:100},{t:'galaxy',x:185,y:170,D:250}]}
  ]
}
