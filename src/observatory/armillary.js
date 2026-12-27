import {num,say} from '../labs/bench.js'
import {brass,dark,iron,oak,place,steel} from '../inventions/tools.js'
import {band,drum,minutes,rad,scale,turnBy,upright} from './parts.js'
export const look=[-34,15,1.25]
const Y=1.28,R=.86,stone=['#b9b2a3','shade'],ink=['#2b2114','shade'],red=['#8f3323','enamel']
export function draw(k,s){
  Object.assign(s,{lat:40,turn:-20,lift:30})
  // The pole of the sky stands as high above the north, on the right, as the place lies north of the equator.
  const sky=()=>place(0,Y,0,[0,0,(s.lat-90)*rad]),ring=()=>sky().multiply(place(0,0,0,[0,-s.turn*rad,0]))
  k.box([0,.05,0],[1.75,.1,1.75],stone);k.box([0,.13,0],[1.55,.06,1.55],stone);upright(k,[[.16,0],[.16,.3],[.21,.3],[.24,.22],[.32,.12],[.36,.13],[.38,.1]],iron,[0,0,0],24);upright(k,[[0,.09],[.045,.1],[.05,0]],iron,[0,.36,0],24)
  for(let i=0;i<4;i++){
    const a=(i+.5)*Math.PI/2,x=Math.cos(a),z=Math.sin(a)
    upright(k,[[.16,0],[.16,.1],[.2,.1],[.23,.055],[.28,.07],[.34,.04],[.95,.032],[1,.05],[1.03,.032],[1.2,.03],[1.23,.055],[1.255,.055],[1.255,0]],red,[x*1,0,z*1],18)
    k.tube([[x*.08,.36,z*.08],[x*.4,.3,z*.4],[x*.7,.42,z*.7],[x*.96,.62,z*.96]],[.035,.03,.026,.022],iron,{n:8})
  }
  // The horizon lies flat on the columns, the meridian stands in it.
  k.at([0,Y,0],[Math.PI/2,0,0],()=>{band(k,1.09,.17,.045,oak,{n:64});band(k,1.03,.05,.006,brass,{n:64,z:-.026});scale(k,1.03,-.03,ink,{every:6,long:i=>i%5?.02:.045})})
  k.moves(sky,()=>{
    band(k,.9,.05,.05,brass);scale(k,.9,.0265,ink,{every:3,long:i=>i%5?.017:.036});scale(k,.9,-.0265,ink,{every:3,long:i=>i%5?.017:.036})
    // The equator of the sky, square to the axis, held by the meridian
    k.at([0,0,0],[Math.PI/2,0,0],()=>{band(k,.9,.045,.035,brass);scale(k,.9,-.0185,ink,{every:3.75,long:i=>i%4?.015:.034})})
    for(const e of [-1,1]){k.turned(drum(-.03,.05,.03),steel,{centre:[0,e*.88,0],turn:[0,0,Math.PI/2],n:16})}
  })
  k.moves(ring,()=>{band(k,.8,.045,.04,brass);scale(k,.8,.0215,ink,{every:3,long:i=>i%5?.015:.032});k.bar([0,-.86,0],[0,.86,0],.012,steel,.012,10);k.ball([0,0,0],.035,brass,{n:14})})
  k.moves(()=>ring().multiply(place(0,0,0,[0,0,-s.lift*rad])),()=>{
    k.box([0,0,.032],[1.62,.035,.012],brass);for(const e of [-1,1]){k.box([e*.72,0,.06],[.012,.12,.055],brass);k.box([e*.72,0,.06],[.014,.05,.008],ink)}k.bar([-.8,0,.032],[-.93,0,.032],.012,brass,.001,10)
    k.turned(drum(0,.02,.05),brass,{centre:[0,0,.038],turn:[0,-Math.PI/2,0],n:20})
  })
  k.pad([0,.17,.92],[.5,.03,.08],dark,[],.01)
}
// Right ascension in hours, declination in degrees, brightness; the numbers in lines join them to figures.
const stars=[[18.62,38.78,0,say('Vega','Wega')],[18.83,33.36,3.5],[18.98,32.69,3.2],[20.69,45.28,1.2,'Deneb'],[20.37,40.26,2.2],[20.77,33.97,2.5],[19.75,45.13,2.9],[19.51,27.96,3],[19.85,8.87,.8,say('Altair','Atair')],[19.77,10.61,2.7],[19.92,6.41,3.7],[14.26,19.18,0,say('Arcturus','Arktur')],[14.75,27.07,2.4],[15.58,26.71,2.2],[16.5,21.49,2.8],[17.58,12.56,2.1],
  [16.49,-26.43,1,'Antares'],[16.01,-22.62,2.3],[17.56,-37.1,1.6],[17.62,-43,1.9],[18.92,-26.3,2],[18.4,-34.38,1.8],[13.42,-11.16,1,'Spica'],[14.85,-16.04,2.7],[15.28,-9.38,2.6],[11.06,61.75,1.8],[11.03,56.38,2.4],[11.9,53.69,2.4],[12.26,57.03,3.3],[12.9,55.96,1.8],[13.4,54.93,2.1,'Mizar'],[13.79,49.31,1.9],
  [2.53,89.26,2,say('Pole Star','Polarstern')],[14.85,74.16,2.1],[.15,59.15,2.3],[.675,56.54,2.2],[.945,60.72,2.4],[1.43,60.24,2.7],[1.91,63.67,3.4],[21.74,9.88,2.4],[23.08,15.21,2.5],[23.06,28.08,2.4],[.14,29.09,2.1],[.22,15.18,2.8],[17.77,4.57,2.8],[17.94,51.49,2.2],[17.51,52.3,2.8]]
const lines=[[0,1],[1,2],[2,0],[3,4],[4,5],[4,6],[4,7],[9,8],[8,10],[11,12],[17,16],[16,18],[18,19],[20,21],[25,26],[26,27],[27,28],[28,29],[29,30],[30,31],[28,25],[34,35],[35,36],[36,37],[37,38],[40,41],[41,42],[42,43],[43,40]]
/** A summer evening. The rings are turned until a star stands in the sights, then its place can be read from them. */
export function use(b,m){
  const {s}=m,NOW=18.4,field=34,goals=[0,8,11,16,30,3,22]
  let goal=0,found=false,turn=s.turn,lift=s.lift
  const hours=ra=>{const h=((NOW-ra+36)%24-12)*15;return h}
  const high=()=>b.reading(say('Declination, from the equator of the sky','Deklination, vom Himmelsäquator aus')),angle=high(),hour=b.reading(say('Hour angle, from the south','Stundenwinkel, vom Süden aus'))
  const up=([ra,dec])=>Math.asin(Math.sin(dec*rad)*Math.sin(s.lat*rad)+Math.cos(dec*rad)*Math.cos(s.lat*rad)*Math.cos(hours(ra)*rad))/rad
  const eye=m.inset(say('Through the sights','Blick durch die Visiere'),(c,z)=>{
    const f=z/2/Math.tan(field/2*rad),d0=s.lift*rad
    // How a place of the sky lies in the picture, whose upper edge points to the pole
    const spot=(h,dec)=>{const d=dec*rad,q=(h-s.turn)*rad,near=Math.sin(d0)*Math.sin(d)+Math.cos(d0)*Math.cos(d)*Math.cos(q);return near>.5&&[z/2+f*Math.cos(d)*Math.sin(q)/near,z/2-f*(Math.cos(d0)*Math.sin(d)-Math.sin(d0)*Math.cos(d)*Math.cos(q))/near]}
    c.fillStyle='#0a1230';c.fillRect(0,0,z,z);c.lineWidth=1;c.strokeStyle='#ffffff24'
    for(const [a,q] of lines){const from=spot(hours(stars[a][0]),stars[a][1]),to=spot(hours(stars[q][0]),stars[q][1]);if(from&&to){c.beginPath();c.moveTo(...from);c.lineTo(...to);c.stroke()}}
    c.font='600 15px Inter Variable,sans-serif';c.textAlign='center'
    for(const [ra,dec,faint,name] of stars){const at=spot(hours(ra),dec);if(!at)continue;const r=Math.max(1.2,4.6-faint);c.fillStyle='#fff3d2';c.beginPath();c.arc(...at,r,0,7);c.fill();if(name){c.fillStyle='#ffd98a';c.fillText(name,at[0],at[1]+22)}}
    c.strokeStyle='#e9c46a';c.lineWidth=2;for(const [x,y,X,Y] of [[z/2-26,z/2,z/2-9,z/2],[z/2+9,z/2,z/2+26,z/2],[z/2,z/2-26,z/2,z/2-9],[z/2,z/2+9,z/2,z/2+26]]){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
  })
  const tell=()=>{
    const star=stars[goals[goal]],[ra,dec,,name]=star,h=hours(ra),off=Math.hypot(dec-s.lift,(h-s.turn)*Math.cos(dec*rad)),south=s.turn/15
    angle((s.lift>0?'+':'')+minutes(s.lift));hour((south<0?'−':'')+Math.floor(Math.abs(south))+' h '+String(Math.floor(Math.abs(south)%1*60)).padStart(2,'0')+' min')
    if(off<.8)found=true
    b.tell(up(star)<0?say(`${name} is below the horizon here. Choose another star or a place farther south.`,`${name} steht hier unter dem Horizont. Wähle einen anderen Stern oder einen Ort weiter südlich.`):off<.8?say(`${name} stands in the sights: declination ${minutes(dec)}. This number stays the same all night and in every town. That is how a catalogue of stars is made.`,`${name} steht im Visier: Deklination ${minutes(dec)}. Diese Zahl bleibt die ganze Nacht und in jeder Stadt gleich. So entsteht ein Sternkatalog.`)
      :say(`Look for ${name}: ${h-s.turn>3?'turn the rings on to the west':h-s.turn<-3?'turn the rings back to the east':'the direction is right'}, ${dec-s.lift>3?'raise the sights':dec-s.lift<-3?'lower the sights':'the height is right'}.`,`Suche ${name}: ${h-s.turn>3?'dreh die Ringe weiter nach Westen':h-s.turn<-3?'dreh die Ringe nach Osten zurück':'die Richtung stimmt'}, ${dec-s.lift>3?'heb die Visiere':dec-s.lift<-3?'senk die Visiere':'die Höhe stimmt'}.`))
  }
  b.choice(say('Place','Ort'),[[31.2,say('Alexandria 31°','Alexandria 31°')],[39.9,say('Beijing 40°','Peking 40°')],[55.9,say('Hven 56°','Ven 56°')]],39.9,v=>{s.goal=v})
  s.goal=39.9
  const west=b.slider(say('Turn the rings','Ringe drehen'),{min:-100,max:100,step:.25,value:s.turn,show:v=>num(Math.abs(v),1)+'° '+(v<0?say('east','Ost'):say('west','West'))},v=>{turn=v}),raise=b.slider(say('Raise the sights','Visiere heben'),{min:-40,max:90,step:.25,value:s.lift,show:v=>num(v,1)+'°'},v=>{lift=v})
  b.button(say('Another star','Anderer Stern'),()=>{goal=(goal+1)%goals.length;found=false;tell()})
  b.button(say('Show me','Zeig es mir'),()=>{const [ra,dec]=stars[goals[goal]];turn=west.value=hours(ra);lift=raise.value=dec})
  m.at();tell();eye()
  return past=>{
    const go=turnBy(7,past),was=s.turn+s.lift*1e3+s.lat*1e6
    for(const [name,to] of [['turn',turn],['lift',lift],['lat',s.goal]])s[name]=Math.abs(to-s[name])<.02?to:s[name]+(to-s[name])*go
    if(was!==s.turn+s.lift*1e3+s.lat*1e6){m.at();tell();eye()}
  }
}
