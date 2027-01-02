import {make,of,t} from '../../biology/parts.js'
import {button2,calm,drawing,pick,slider} from './steps.js'

// An astrolabe that works: the sky seen from the south pole of the heavens on the plane of the equator (stereographic projection), as on all astrolabes of the north.
// The plate is engraved for the latitude of a town, the net above it carries stars and the path of the sun and turns with the sky. South is up, east on the left.
// The sun follows a short formula good to about half a degree. Places of the stars are those of the year 2000; the calendar is today's. Time is the sun's own: 12 is noon.
const rad=Math.PI/180,TILT=23.44
/** Distance from the centre of a circle with this declination; the Tropic of Capricorn is 1. */
const EQ=Math.tan((45-TILT/2)*rad)
export const away=dec=>EQ*Math.tan((45-dec/2)*rad)
const towns=[['mecca',['Mecca','Mekka'],21.4],['cairo',['Cairo','Kairo'],30],['baghdad',['Baghdad','Bagdad'],33.3],['cordoba',['Córdoba','Córdoba'],37.9],['samarkand',['Samarkand','Samarkand'],39.7]]
// Right ascension in degrees, declination, names, and what the Arabic name means.
const stars=[
  [68.98,16.51,'Aldebaran','al-dabaran',['the follower','der Folgende']],[78.63,-8.2,'Rigel','rijl',['the foot','der Fuß']],[88.79,7.41,'Beteigeuze','yad al-jauza',['hand of the central one','Hand der Mittleren']],
  [101.29,-16.72,'Sirius','al-shiʿra',['the shining one','die Leuchtende']],[79.17,46,'Capella','al-ʿayyuq',['name of unknown meaning','Name unbekannter Bedeutung']],[152.09,11.97,'Regulus','qalb al-asad',['heart of the lion','Herz des Löwen']],
  [177.26,14.57,'Denebola','dhanab al-asad',['tail of the lion','Schwanz des Löwen']],[201.3,-11.16,'Spica','al-simak al-aʿzal',['the unarmed one','der Unbewaffnete']],[213.92,19.18,'Arktur','al-simak al-ramih',['the one with the lance','der mit der Lanze']],
  [279.23,38.78,'Wega','al-nasr al-waqiʿ',['the swooping eagle','der herabstoßende Adler']],[297.7,8.87,'Atair','al-nasr al-taʾir',['the flying eagle','der fliegende Adler']],[310.36,45.28,'Deneb','dhanab al-dajaja',['tail of the hen','Schwanz der Henne']],
  [47.04,40.96,'Algol','raʾs al-ghul',['head of the ghoul','Kopf des Dämons']],[141.9,-8.66,'Alphard','al-fard',['the solitary one','der Einsame']]
].map(([ra,dec,name,arabic,means])=>({ra,dec,name:{Beteigeuze:['Betelgeuse',name],Arktur:['Arcturus',name],Wega:['Vega',name],Atair:['Altair',name]}[name]||[name,name],arabic,means}))
const signs=['♈','♉','♊','♋','♌','♍','♎','♏','♐','♑','♒','♓']
/** The sun on a day of the year: its way along the zodiac, right ascension and declination, all in degrees. */
export function sunOn(day){
  const n=day-1+.5,M=(357.53+.9856*n)*rad,long=(280.46+.98565*n+1.915*Math.sin(M)+.02*Math.sin(2*M))%360,l=long*rad,e=TILT*rad
  return {long,ra:(Math.atan2(Math.cos(e)*Math.sin(l),Math.cos(l))/rad+360)%360,dec:Math.asin(Math.sin(e)*Math.sin(l))/rad}
}
export const heightOf=(dec,hourAngle,lat)=>Math.asin(Math.sin(lat*rad)*Math.sin(dec*rad)+Math.cos(lat*rad)*Math.cos(dec*rad)*Math.cos(hourAngle*rad))/rad
/** Half the day in hours. */
export const halfDay=(dec,lat)=>Math.acos(Math.max(-1,Math.min(1,-Math.tan(lat*rad)*Math.tan(dec*rad))))/rad/15
const S=300,f=v=>(v*S).toFixed(1),clock=h=>{const m=Math.round(h*60+1440)%1440;return `${Math.floor(m/60)}:${String(m%60).padStart(2,'0')}`}
const day=n=>new Date(Date.UTC(2026,0,n)).toLocaleDateString(t('en-GB','de-DE'),{day:'numeric',month:'long',timeZone:'UTC'})
function plate(lat){
  const s=Math.sin(lat*rad),c=Math.cos(lat*rad),out=[]
  const circle=a=>{const d=s+Math.sin(a*rad);return [EQ*c/d,EQ*Math.cos(a*rad)/d]}
  const [hy,hr]=circle(0)
  out.push(`<defs><clipPath id="abPlate"><circle r="${S}"/></clipPath><clipPath id="abSky" clip-path="url(#abPlate)"><circle cy="${f(-hy)}" r="${f(hr)}"/></clipPath></defs><circle r="${S}" class="abPlate"/>`)
  out.push(`<g clip-path="url(#abPlate)"><circle cy="${f(-hy)}" r="${f(hr)}" class="abDay"/></g><g class="abLines"><circle r="${f(EQ)}"/><circle r="${f(away(TILT))}"/><path d="M0 -${S}V${S}M-${S} 0H${S}"/></g><g clip-path="url(#abSky)" class="abLines">`)
  for(let a=10;a<90;a+=10){const [y,r]=circle(a);out.push(`<circle cy="${f(-y)}" r="${f(r)}" class="${a%30?'':'abStrong'}"/>`)}
  // Directions: circles through the point overhead and the one below the feet.
  const up=EQ*Math.tan((90-lat)/2*rad),low=EQ*Math.tan((90+lat)/2*rad),y=(up-low)/2,m=(up+low)/2
  for(let a=30;a<90;a+=30)for(const side of [1,-1])out.push(`<circle cx="${f(side*m*Math.tan(a*rad))}" cy="${f(-y)}" r="${f(m/Math.cos(a*rad))}"/>`)
  out.push(`<circle cy="${f(-y)}" r="${f(m)}"/></g><g clip-path="url(#abPlate)"><circle cy="${f(-hy)}" r="${f(hr)}" class="abHorizon"/></g>`)
  for(let a=0;a<90;a+=30){const [cy,r]=circle(a);if(-cy+r<1)out.push(`<text x="15" y="${f(-cy+r)}" dy="-4">${a}°</text>`)}
  out.push(`<circle cy="${f(-up)}" r="4" class="abTop"/>`)
  return out.join('')
}
// On the net everything stands where it is when the spring point passes the south.
const spot=(ra,dec)=>{const r=away(dec);return [-r*Math.sin(ra*rad),-r*Math.cos(ra*rad)]}
const eclipticAt=long=>{const l=long*rad,e=TILT*rad;return spot(Math.atan2(Math.cos(e)*Math.sin(l),Math.cos(l))/rad,Math.asin(Math.sin(e)*Math.sin(l))/rad)}
function net(){
  const inner=away(TILT),r=(1+inner)/2,cx=(1-inner)/2
  // The circle of the sun's path; its farthest point, the winter solstice, lies at right ascension 270, on the right.
  const ring=(radius,width,cls='abBrass')=>`<circle cx="${f(cx)}" r="${f(radius)}" class="${cls}" stroke-width="${width}"/>`
  const arm=(x1,y1,x2,y2,w)=>`<path d="M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}" class="abBrass" stroke-width="${w}"/>`
  const pointer=({ra,dec},i)=>{
    const [x,y]=spot(ra,dec),d=Math.hypot(x-cx,y),far=Math.hypot(x,y),ux=(x-cx)/d,uy=y/d
    // A flame that grows out of the nearest part of the net.
    const foot=Math.abs(d-r)<.97-far||far<.5?[cx+ux*(r-.03),uy*(r-.03)]:[x/far*.965,y/far*.965]
    const dx=x-foot[0],dy=y-foot[1],l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,w=Math.min(.035,l*.3),b=.25*l
    const p=(k,side)=>`${f(foot[0]+dx*k+nx*side)} ${f(foot[1]+dy*k+ny*side)}`
    return `<path data-star="${i}" class="abFlame" d="M${p(0,w)}Q${p(.45,w*1.5+b*.3)} ${p(1,0)}Q${p(.4,b*.3-w*.9)} ${p(0,-w)}Z"/><circle data-star="${i}" class="abStar" cx="${f(x)}" cy="${f(y)}" r="4.5"/>`
  }
  const marks=Array.from({length:36},(_,i)=>{const [x,y]=eclipticAt(i*10),dx=x-cx,l=Math.hypot(dx,y),k=i%3?.03:.07;return `M${f(x)} ${f(y)}L${f(x-dx/l*k)} ${f(y-y/l*k)}`}).join('')
  const names=signs.map((sign,i)=>{const [x,y]=eclipticAt(i*30+15),dx=x-cx,l=Math.hypot(dx,y);return `<text x="${f(x-dx/l*.036)}" y="${f(y-y/l*.036)}">${sign}&#xFE0E;</text>`}).join('')
  return `<circle r="${S*.985}" class="abBrass" stroke-width="9" pathLength="360" stroke-dasharray="292 68" stroke-dashoffset="214"/>${arm(-.98,0,.98,0,8)}${arm(0,-inner*.0,0,.98,8)}${arm(0,0,0,-r*.94,8)}
    ${stars.map(pointer).join('')}${ring(r-.035,S*.07)}<path d="${marks}" class="abMarks"/><g class="abSigns">${names}</g><circle r="11" class="abPin"/>`
}
const limb=()=>Array.from({length:72},(_,i)=>{const a=i*5*rad,k=i%3?8:16;return `<path d="M${(Math.sin(a)*(S+8)).toFixed(1)} ${(-Math.cos(a)*(S+8)).toFixed(1)}L${(Math.sin(a)*(S+8+k)).toFixed(1)} ${(-Math.cos(a)*(S+8+k)).toFixed(1)}"/>`}).join('')+
  Array.from({length:24},(_,i)=>{const a=(i+12)*15*rad;return `<text x="${(Math.sin(a)*(S+35)).toFixed(1)}" y="${(-Math.cos(a)*(S+35)+5).toFixed(1)}">${i}</text>`}).join('')
const TASK={day:121,height:40}

export function astrolabe(){
  const state={town:'baghdad',day:172,hour:15,star:-1,task:0}
  const svg=drawing('isAstrolabe','-360 -450 720 810',`<path class="abThrone" d="M-96 -336C-86 -372 -62 -360 -52 -384C-40 -408 -18 -400 0 -424C18 -400 40 -408 52 -384C62 -360 86 -372 96 -336Z"/><circle cy="-430" r="15" class="abShackle"/>
    <circle r="352" class="abRim"/><g class="abLimb">${limb()}</g><g class="abTympan"></g><g class="abNet">${net()}<g class="abSun"></g></g><g class="abRule"><path d="M-5 14L-3 -${S+6}H3L5 14Z"/></g>`)
  const tympan=svg.querySelector('.abTympan'),turning=svg.querySelector('.abNet'),sun=svg.querySelector('.abSun'),rule=svg.querySelector('.abRule')
  const lat=()=>towns.find(([id])=>id===state.town)[2]
  const read=make('ul','isRead'),sky=make('p','isSky'),task=make('p','isTask');read.setAttribute('aria-live','polite')
  let going=0
  function draw(){
    const s=sunOn(state.day),turn=s.ra+(state.hour-12)*15,half=halfDay(s.dec,lat()),h=heightOf(s.dec,(state.hour-12)*15,lat()),[x,y]=spot(s.ra,s.dec)
    turning.setAttribute('transform',`rotate(${turn.toFixed(2)})`)
    for(const text of turning.querySelectorAll('.abSigns text'))text.setAttribute('transform',`rotate(${(-turn).toFixed(1)} ${text.getAttribute('x')} ${text.getAttribute('y')})`)
    sun.innerHTML=`<circle cx="${f(x)}" cy="${f(y)}" r="10"/><path d="${Array.from({length:8},(_,i)=>{const a=i*45*rad;return `M${(x*S+Math.cos(a)*13).toFixed(1)} ${(y*S+Math.sin(a)*13).toFixed(1)}l${(Math.cos(a)*6).toFixed(1)} ${(Math.sin(a)*6).toFixed(1)}`}).join('')}"/>`
    rule.setAttribute('transform',`rotate(${(state.hour-12)*15})`)
    const up=stars.filter(star=>heightOf(star.dec,turn-star.ra,lat())>0)
    svg.querySelectorAll('[data-star]').forEach(mark=>{const star=stars[mark.dataset.star];mark.classList.toggle('up',up.includes(star));mark.classList.toggle('on',+mark.dataset.star===state.star)})
    svg.setAttribute('aria-label',t('Astrolabe','Astrolabium')+', '+clock(state.hour))
    const row=(name,value)=>make('li','',make('span','',name),make('strong','',value))
    read.replaceChildren(row(t('Sunrise','Aufgang'),clock(12-half)),row(t('Sunset','Untergang'),clock(12+half)),row(t('Length of the day','Länge des Tages'),`${clock(half*2)} h`),row(h<0?t('Sun below the horizon','Sonne unter dem Horizont'):t('Height of the sun','Höhe der Sonne'),`${Math.abs(Math.round(h))}°`))
    const star=stars[state.star]
    sky.textContent=star?`${of(star.name)}: ${star.arabic}, ${t('“','„')}${of(star.means)}${t('”','“')}. ${up.includes(star)?t('It is above the horizon now.','Er steht gerade über dem Horizont.'):t('It is below the horizon now.','Er steht gerade unter dem Horizont.')}`:
      h<-6?t(`${up.length} of the ${stars.length} stars on the net are up. Tap one of the flames.`,`${up.length} der ${stars.length} Sterne des Netzes stehen am Himmel. Tippen Sie auf eine der Flammen.`):t('Tap one of the flames on the net. The tip of each is a star.','Tippen Sie auf eine der Flammen am Netz. Jede Spitze ist ein Stern.')
    if(state.task){
      const right=Math.abs(h-TASK.height)<1&&state.hour>12
      task.textContent=right?t(`Found: it is about ${clock(state.hour)}. That is how time was read, by day from the sun, by night from a star.`,`Gefunden: Es ist etwa ${clock(state.hour)} Uhr. So las man die Zeit ab, am Tag nach der Sonne, in der Nacht nach einem Stern.`):
        t(`On 1 May, in the afternoon, you have measured the sun ${TASK.height}° above the horizon. Turn the net until the sun stands on the fourth circle above the horizon, on the right, where it sets. What time is it?`,`Am 1. Mai haben Sie nachmittags die Sonne ${TASK.height}° über dem Horizont gemessen. Drehen Sie das Netz, bis die Sonne auf dem vierten Kreis über dem Horizont steht, und zwar rechts, wo sie untergeht. Wie spät ist es?`)
      task.classList.toggle('right',right)
    }
    task.hidden=!state.task
  }
  const hour=slider(t('Time by the sun','Zeit nach der Sonne'),{min:0,max:24,step:.05,value:state.hour},clock,v=>{going++;state.hour=v;draw()})
  const date=slider(t('Day','Tag'),{min:1,max:365,value:state.day},day,v=>{going++;state.task=0;state.day=v;draw()})
  const town=pick(t('Plate for','Scheibe für'),towns.map(([id,name])=>[id,name]),state.town,id=>{state.town=id;tympan.innerHTML=plate(lat());draw()})
  const set=part=>{going++;Object.assign(state,part);hour.set(state.hour);date.set(state.day);draw()}
  /** Turns the net from one hour to another. */
  function run(from,to,more){
    set({hour:from,...more})
    if(calm())return set({hour:to})
    const mine=going,start=performance.now(),step=now=>{
      if(mine!==going||!svg.isConnected)return
      const p=Math.min(1,(now-start)/6000);state.hour=from+(to-from)*p;hour.set(state.hour);draw()
      if(p<1)requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }
  const along=(on,more)=>{const half=halfDay(sunOn(on).dec,lat());run(12-half,12+half,{day:on,star:-1,task:0,...more})}
  // The net can be turned by hand.
  let held=null
  const bearing=e=>{const b=svg.getBoundingClientRect(),k=720/b.width;return Math.atan2((e.clientX-b.left)*k-360,-((e.clientY-b.top)*k-450))/rad}
  svg.onpointerdown=e=>{
    const star=e.target.dataset.star
    if(star){state.star=+star;draw()}
    held=bearing(e);svg.setPointerCapture(e.pointerId)
  }
  svg.onpointermove=e=>{if(held===null)return;const now=bearing(e),by=((now-held+540)%360)-180;held=now;set({hour:(state.hour+by/15+24)%24})}
  svg.onpointerup=svg.onpointercancel=()=>{held=null}
  tympan.innerHTML=plate(lat());draw()
  return make('div','bench isBench',make('div','bnStage isBrassStage',svg),make('div','gdStep',make('span','gdNo',t('Try it yourself','Probieren Sie es aus')),make('h3','isHead',t('The sky in your hand','Der Himmel in der Hand')),
    make('p','isText',t('The plate shows your sky: the thick line is the horizon, every circle above it stands 10° higher, and the dot is the point over your head. South is up, east on the left. The net above it carries the stars and the path of the sun and turns once a day. Turn it with your finger.','Die Scheibe zeigt Ihren Himmel: Die dicke Linie ist der Horizont, jeder Kreis darüber liegt 10° höher, der Punkt ist der Himmel über Ihrem Kopf. Süden ist oben, Osten links. Das Netz darüber trägt die Sterne und die Bahn der Sonne und dreht sich einmal am Tag. Drehen Sie es mit dem Finger.')),
    make('div','gdMoves',button2(()=>along(172),t('Longest day','Längster Tag')),button2(()=>along(355),t('Shortest day','Kürzester Tag')),button2(()=>set({day:15,hour:21,star:-1,task:0}),t('A winter night','Eine Winternacht')),button2(()=>set({day:TASK.day,hour:13,star:-1,task:1}),t('What time is it?','Wie spät ist es?'))),
    task,town.el,date.el,hour.el,read,sky,
    make('p','bnNote',t('Computed for this page. Star places are those of the year 2000, dates follow today’s calendar, and noon is when the sun stands highest. Most real astrolabes were about a hand’s breadth wide.','Für diese Seite berechnet. Die Sternörter gelten für das Jahr 2000, die Daten folgen unserem Kalender, Mittag ist, wenn die Sonne am höchsten steht. Die meisten echten Astrolabien waren etwa eine Handbreit groß.'))))
}
