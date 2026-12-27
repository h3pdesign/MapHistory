import {ink,num,say} from '../labs/bench.js'

// The bench for the inside of the Earth: an earthquake, measuring stations on the surface, and the waves between them. The speed of the waves
// at each depth follows the reference model PREM (Dziewonski and Anderson 1981), and each ray is bent from shell to shell. Not contained:
// waves thrown back or changed into the other kind at a boundary, and waves that creep along the edge of the core.
const W=400,H=250,X=122,Y=127,R=106,EARTH=6371,CORE=3480,INNER=1221.5,rad=Math.PI/180
const row=(...k)=>x=>k.reduceRight((sum,v)=>sum*x+v,0)
// Upper edge of each layer in km from the centre, speed of the pressure wave and of the shear wave in km/s
const layers=[
  [INNER,row(11.2622,0,-6.364),row(3.6678,0,-4.4475)],
  [CORE,row(11.0487,-4.0362,4.8023,-13.5732),null],
  [3630,row(15.3891,-5.3181,5.5242,-2.5514),row(6.9254,1.4672,-2.0834,.9783)],
  [5600,row(24.952,-40.4673,51.4832,-26.6419),row(11.1671,-13.7818,17.4575,-9.2777)],
  [5701,row(29.2766,-23.6027,5.5242,-2.5514),row(22.3459,-17.2473,-2.0834,.9783)],
  [5771,row(19.0957,-9.8672),row(9.9839,-4.9324)],
  [5971,row(39.7027,-32.6166),row(22.3512,-18.5856)],
  [6151,row(20.3926,-12.2569),row(8.9496,-4.4597)],
  [6346.6,row(4.1875,3.9382),row(2.1519,2.3481)],
  [6356,()=>6.8,()=>3.9],
  [EARTH,()=>5.8,()=>3.2]
]
/** Speed in km/s of a wave (p or s) at a distance from the centre in a model of the Earth. */
export function speed(model,wave,r){
  if(model==='even')return wave==='p'?11:6.2
  if(r<=CORE&&model==='solid')return wave==='p'?13.72:7.26
  if(r<=INNER&&model==='liquid')r=INNER+.01
  const [,p,s]=layers.find(([top])=>r<=top)||layers.at(-1),x=r/EARTH
  return wave==='p'?p(x):s?s(x):0
}
// Shells of even speed, thin enough for travel times good to about a second
const shells={}
function shellsOf(model,wave){
  return shells[model+wave]??=(()=>{
    const cuts=[0],tops=layers.map(([top])=>top)
    for(const top of tops){const low=cuts.at(-1),n=Math.max(1,Math.ceil((top-low)/40));for(let i=1;i<=n;i++)cuts.push(low+(top-low)*i/n)}
    return cuts.slice(1).map((out,i)=>({in:cuts[i],out,v:speed(model,wave,(cuts[i]+out)/2)}))
  })()
}
/** Rays that leave a source: each {kind, path of [angle,radius,seconds]}, from straight up to straight down. */
const fans=new Map
export function fan(model,wave,depth,count=260){
  const key=[model,wave,depth,count].join()
  if(fans.has(key))return fans.get(key)
  const all=shellsOf(model,wave),from=EARTH-depth,start=Math.max(0,all.findIndex(({out})=>from<=out+1e-6))
  const shoot=take=>{
    const b0=from*Math.sin(take),p=b0/all[start].v,path=[[0,from,0]]
    let i=start,r=from,angle=0,t=0,down=take>Math.PI/2,lowest=from,ended=false
    for(let n=0;n<800;n++){
      const s=all[i],b=Math.max(1e-6,p*s.v),q=v=>Math.sqrt(Math.max(0,v*v-b*b)),turn=(a,c)=>Math.abs(Math.acos(Math.min(1,b/c))-Math.acos(Math.min(1,b/a)))
      if(down){
        if(b>=s.in){angle+=2*turn(b,r);t+=2*q(r)/s.v;lowest=Math.min(lowest,b);down=false;path.push([angle-turn(b,r),b,t-q(r)/s.v]);if(r<s.out-1e-6){angle+=turn(r,s.out);t+=(q(s.out)-q(r))/s.v}r=s.out}
        else{angle+=turn(Math.max(s.in,1e-9),r);t+=(q(r)-q(s.in))/s.v;r=s.in;lowest=r}
        path.push([angle,r,t])
        if(down){
          if(i===0){down=false;continue}
          const next=all[i-1]
          if(!next.v){ended=true;break}
          // Too flat to enter a faster shell: the wave is thrown back.
          if(p*next.v>=r)down=false;else i--
        }else i++
      }else{
        if(r<s.out-1e-9){angle+=turn(Math.max(r,1e-9),s.out);t+=(q(s.out)-q(r))/s.v;r=s.out;path.push([angle,r,t])}
        i++
      }
      if(!down&&i>=all.length)break
      if(!down&&p*all[i].v>=r){ended=true;break}
    }
    const deep=model==='even'||model==='solid'?0:lowest<INNER-1&&model==='real'?2:lowest<CORE-1?1:0
    return {kind:deep,ended,path,angle,t,take}
  }
  // Rays that go down are spread evenly. Where neighbours come out far apart or in different layers, more are sent between them.
  const first=Array.from({length:count+1},(_,k)=>{const u=k/count;return shoot((u<.12?u/.12*88:88+92*(u-.12)/.88)*rad)}),rays=[first[0]]
  const between=(a,b,deep)=>{if(deep&&(a.kind!==b.kind||a.ended!==b.ended||Math.abs(a.angle-b.angle)>.03)){const m=shoot((a.take+b.take)/2);between(a,m,deep-1);between(m,b,deep-1)}else rays.push(b)}
  for(let k=1;k<=count;k++)between(first[k-1],first[k],9)
  if(fans.size>24)fans.delete(fans.keys().next().value)
  fans.set(key,rays)
  return rays
}
const place=(ray,t)=>{const {path}=ray;let a=0,b=path.length-1;if(t>=path[b][2])return null;while(b-a>1){const m=a+b>>1;if(path[m][2]<=t)a=m;else b=m}const [x,y,s]=path[a],[u,v,w]=path[b],k=w>s?(t-s)/(w-s):0;return [x+(u-x)*k,y+(v-y)*k]}
/** First arrival at an angle in degrees: seconds and the ray, or null where no direct wave comes. */
export function arrival(model,wave,depth,degrees){
  const rays=fan(model,wave,depth),aim=degrees*rad;let best=null
  for(let i=1;i<rays.length;i++){
    const a=rays[i-1],b=rays[i]
    if(a.ended||b.ended||a.kind!==b.kind)continue
    // Waves through the core may pass the far side of the Earth.
    for(const goal of [aim,2*Math.PI-aim]){
      const low=Math.min(a.angle,b.angle),high=Math.max(a.angle,b.angle)
      if(goal<low-1e-9||goal>high+1e-9||high-low>.2)continue
      const k=high-low<1e-12?0:(goal-a.angle)/(b.angle-a.angle),t=a.t+(b.t-a.t)*k
      if(!best||t<best.t)best={t,ray:k<.5?a:b,far:goal!==aim}
    }
  }
  return best
}
/** Movement of the ground in micrometres by surface waves with a period of 20 s, from the surface wave magnitude. */
export const sway=(magnitude,degrees)=>20*10**(magnitude-1.66*Math.log10(Math.max(2,degrees))-3.3)
/** Energy of the waves in joules, after Gutenberg and Richter. */
export const energy=magnitude=>10**(1.5*magnitude+4.8)

const tools={
  quake:{name:['Earthquake','Erdbeben'],base:{depth:20,m:7},reach:()=>8,place:()=>[X,Y-R],props:[{k:'m',name:['Magnitude','Magnitude'],min:4,max:9.5,step:.1,digits:1},{k:'depth',name:['Depth','Tiefe'],min:0,max:700,step:5,unit:'km'}]},
  station:{name:['Seismograph','Seismograf'],base:{},reach:()=>8,place:state=>{const n=state.parts.filter(({t})=>t==='station').length,a=(-30+n*37)*rad;return [X+Math.cos(a)*R,Y+Math.sin(a)*R]},props:[]}
}
const tint=['#5cc8ff','#ffb35c','#8be28f','#f58fc0','#c9a6ff','#f2ec7a']
const P='#7fd4ff',S='#ff9a62'
const at=(angle,r)=>[X+Math.sin(angle)*r/EARTH*R,Y-Math.cos(angle)*r/EARTH*R]
const angleOf=p=>Math.atan2(p.x-X,Y-p.y)
function draw(c,p,px,info={}){
  const line=c.lineWidth
  if(p.t==='quake'){
    const [dx,dy]=info.focus||[0,0];c.translate(dx,dy)
    c.globalAlpha=info.idle?.4:1
    const g=c.createRadialGradient(0,0,.5,0,0,8);g.addColorStop(0,'#fff2c2');g.addColorStop(.35,'#ff6a4d');g.addColorStop(1,'#ff6a4d00');c.fillStyle=g;c.beginPath();c.arc(0,0,8,0,7);c.fill()
    c.fillStyle='#fff';c.beginPath();for(let i=0;i<16;i++){const a=i/16*2*Math.PI,r=i%2?1.5:4.2;c[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}c.closePath();c.fill()
  }else{
    c.rotate(info.angle||0);c.fillStyle=info.colour||tint[0];c.strokeStyle='#0c1518';c.lineWidth=line
    c.beginPath();c.moveTo(0,-1);c.lineTo(-4.6,-9);c.lineTo(4.6,-9);c.closePath();c.fill();c.stroke()
    if(info.icon){c.strokeStyle=tint[0];c.lineWidth=line*.9;c.beginPath();for(let i=0;i<=40;i++){const x=-8+i*.4;c[i?'lineTo':'moveTo'](x,4+Math.sin(i*1.3)*3*Math.exp(-(((i-22)/9)**2)))}c.stroke()}
    if(info.no){c.fillStyle='#0c1518';c.font=`700 ${5}px Inter Variable,Inter,sans-serif`;c.textAlign='center';c.translate(0,-6.4);c.rotate(-info.angle);c.fillText(info.no,0,1.8)}
  }
}
const clock=t=>{const s=Math.round(t);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
const LONG=2400
function simulate(state){
  const model=state.env.model,shown=state.env.waves
  let time=0,quake,stations,follow=null,idle
  function settle(){
    // Whatever is put down slides to the surface.
    for(const p of state.parts){const a=angleOf(p),x=X+Math.sin(a)*R,y=Y-Math.cos(a)*R;if(Math.hypot(p.x-x,p.y-y)>.15){p.x=Math.round(x*100)/100;p.y=Math.round(y*100)/100}}
    idle=state.parts.filter(({t})=>t==='quake');quake=idle.pop()
    stations=state.parts.filter(({t})=>t==='station').map((p,i)=>{
      let turn=quake?angleOf(p)-angleOf(quake):0;turn=(turn+3*Math.PI)%(2*Math.PI)-Math.PI
      const degrees=Math.abs(turn)/rad,side=turn<0?-1:1
      return {p,i,angle:angleOf(p),degrees,side,first:quake&&arrival(model,'p',quake.depth,degrees),second:quake&&arrival(model,'s',quake.depth,degrees),slow:degrees*rad*EARTH/3.9,noise:i*13.7}
    })
  }
  settle()
  /** The line that a seismograph draws, -1 to 1. */
  function needle(s,t){
    const pulse=(from,hz,strong,long)=>{const d=t-from;return d<0?0:strong*Math.sin(d*hz)*Math.min(1,d/12)*Math.exp(-d/long)}
    let y=.018*(Math.sin(t*.31+s.noise)+Math.sin(t*.73+s.noise*2))
    if(!quake)return y
    if(s.first)y+=pulse(s.first.t,.42,.3,70)
    if(s.second)y+=pulse(s.second.t,.27,.55,110)
    // Shallow shocks make strong waves along the surface, deep ones hardly any.
    return y+pulse(s.slow,.15,Math.exp(-quake.depth/90),210)
  }
  const own=()=>stations.find(({p})=>p===follow)
  return {
    changed(){time=0;settle();return false},
    step(dt){if(quake&&time<LONG)time+=dt*90},
    info(p){
      if(p.t==='quake'){const a=angleOf(p),k=(p.depth/EARTH)*R;return {focus:[-Math.sin(a)*k,Math.cos(a)*k],idle:idle.includes(p)}}
      const s=stations.find(own=>own.p===p);return s?{angle:s.angle,colour:tint[s.i%6],no:String(s.i+1)}:{}
    },
    paint(c,px,top){
      if(top){
        c.textAlign='right';c.fillStyle=ink.text;c.font=`600 ${15*px}px Inter Variable,Inter,sans-serif`;c.fillText(clock(time)+' min',W-10*px,20*px)
        return
      }
      if(quake){
        const base=angleOf(quake),point=(side,[a,r])=>at(base+side*a,r)
        // Paths to the stations
        for(const s of stations)for(const [wave,hit,colour] of [['p',s.first,P],['s',s.second,S]]){
          if(!hit||shown!=='both'&&shown!==wave)continue
          c.strokeStyle=colour;c.lineWidth=1.5*px;c.globalAlpha=.75;if(wave==='s')c.setLineDash([5*px,3*px])
          const side=hit.far?-s.side:s.side,k=hit.far?(2*Math.PI-s.degrees*rad)/hit.ray.angle:s.degrees*rad/(hit.ray.angle||1);c.beginPath();hit.ray.path.forEach(([a,r],i)=>c[i?'lineTo':'moveTo'](...point(side,[a*k,r])));c.stroke();c.setLineDash([])
        }
        // The fronts of the waves now
        for(const [wave,colour] of [['p',P],['s',S]]){
          if(shown!=='both'&&shown!==wave)continue
          const rays=fan(model,wave,quake.depth)
          c.strokeStyle=colour;c.lineWidth=2.6*px;c.globalAlpha=.95
          for(const side of [-1,1]){
            c.beginPath();let was=null
            for(const ray of rays){const now=place(ray,time),spot=now&&point(side,now);if(spot){const near=was&&Math.hypot(spot[0]-was[0],spot[1]-was[1])<9;c[near?'lineTo':'moveTo'](...spot)}was=spot}
            c.stroke()
          }
        }
        c.globalAlpha=1
      }
      // One strip of paper for each station
      const left=252,wide=W-left-8,n=Math.min(6,stations.length),tall=n?Math.min(48,(H-44)/n):0
      stations.slice(0,6).forEach((s,k)=>{
        const y=30+k*tall+tall/2,h=tall*.42,X1=t=>left+t/LONG*wide
        c.fillStyle='#f3efe2';c.fillRect(left,y-tall/2+1.5,wide,tall-3)
        c.strokeStyle='#c9bfa4';c.lineWidth=.6*px;for(let m=0;m<=40;m+=5){c.beginPath();c.moveTo(X1(m*60),y-tall/2+1.5);c.lineTo(X1(m*60),y+tall/2-1.5);c.stroke()}
        for(const [hit,letter,colour] of [[s.first,'P','#0b67a8'],[s.second,'S','#b7430c']])if(hit&&hit.t<=time){c.strokeStyle=c.fillStyle=colour;c.lineWidth=1.2*px;c.beginPath();c.moveTo(X1(hit.t),y-tall/2+1.5);c.lineTo(X1(hit.t),y+tall/2-1.5);c.stroke();c.font=`700 ${11*px}px Inter Variable,Inter,sans-serif`;c.textAlign='left';c.fillText(letter,X1(hit.t)+2*px,y-tall/2+1.5+10*px)}
        c.strokeStyle='#1d2a30';c.lineWidth=px;c.beginPath();for(let t=0;t<=time;t+=5){const v=y-Math.max(-1,Math.min(1,needle(s,t)))*h;c[t?'lineTo':'moveTo'](X1(t),v)}c.stroke()
        c.fillStyle=tint[s.i%6];c.fillRect(left-9,y-tall/2+1.5,7,tall-3);c.fillStyle='#0c1518';c.font=`700 ${5}px Inter Variable,Inter,sans-serif`;c.textAlign='center';c.fillText(String(s.i+1),left-5.5,y+1.8)
      })
      if(n){c.textAlign='center';c.fillStyle=ink.soft;c.font=`${11*px}px Inter Variable,Inter,sans-serif`;const y=30+n*tall+10*px;for(let m=0;m<(px>.6?30:40);m+=10)c.fillText(m+'',left+m*60/LONG*wide,y);c.textAlign='right';c.fillText('40 min',W-8,y)}
    },
    values(chosen){
      const p=state.parts[chosen];if(p?.t==='station')follow=p
      const list=[],add=(id,en,de,value,unit,digits,text)=>list.push({id,name:[en,de],value,unit,digits,...text?{text}:{}}),s=own()||stations[0]
      if(!quake)return list
      if(s){
        const tag=stations.length>1?` (${s.i+1})`:''
        add('d','Distance'+tag,'Entfernung'+tag,s.degrees,'°',1);add('w','Along the surface','Entlang der Oberfläche',s.degrees*rad*EARTH,'km',0)
        add('p','P wave after','P-Welle nach',s.first?s.first.t/60:NaN,'min',2);add('s','S wave after','S-Welle nach',s.second?s.second.t/60:NaN,'min',2);add('g','S − P','S − P',s.first&&s.second?(s.second.t-s.first.t)/60:NaN,'min',2)
        if(s.degrees>=20&&s.degrees<=160&&quake.depth<=60)add('a','Ground sways by','Boden schwankt um',sway(quake.m,s.degrees)/1000,'mm',3)
      }
      add('e','Energy of the waves','Energie der Wellen',energy(quake.m)/1e12,'TJ',quake.m<6?2:0)
      return list
    },
    told(){
      if(!quake)return say('All is quiet. Put an earthquake on the surface.','Alles ist ruhig. Setz ein Erdbeben auf die Oberfläche.')
      const s=own()||stations[0];if(!s)return say('Put a seismograph on the surface.','Stell einen Seismografen auf die Oberfläche.')
      return !s.first?say('Station '+(s.i+1)+' lies in the shadow of the core: no direct P wave arrives.','Station '+(s.i+1)+' liegt im Schatten des Kerns: Keine direkte P-Welle kommt an.'):!s.second?say('Only the P wave arrives. S waves cannot pass through a liquid.','Nur die P-Welle kommt an. S-Wellen können nicht durch Flüssiges laufen.'):say('The farther away, the longer the gap between P and S. From the gap follows the distance.','Je weiter weg, desto größer der Abstand zwischen P und S. Aus ihm folgt die Entfernung.')
    }
  }
}
const n=v=>Math.round(v*100)/100
const on=(t,degrees,more)=>({t,x:n(X+Math.sin(degrees*rad)*R),y:n(Y-Math.cos(degrees*rad)*R),...more})
export default {
  id:'earthquakes',world:[W,H],unit:'',live:true,tools,draw,simulate,
  env:[{k:'model',name:['Inside of the Earth','Inneres der Erde'],value:'real',options:[['real',['As known today','Wie heute bekannt']],['liquid',['Core liquid throughout','Kern ganz flüssig']],['solid',['No core','Kein Kern']],['even',['The same everywhere','Überall gleich']]]},{k:'waves',name:['Waves shown','Gezeigte Wellen'],value:'both',options:[['both',['P and S','P und S']],['p',['P only','Nur P']],['s',['S only','Nur S']]]}],
  ground(c,w,h){
    const g=c.createRadialGradient(X,Y,R*.9,X,Y,w);g.addColorStop(0,'#16303a');g.addColorStop(.2,'#0d191e');g.addColorStop(1,'#0a1216');c.fillStyle=g;c.fillRect(0,0,w,h)
    const ball=(r,...stops)=>{const f=c.createRadialGradient(X,Y,0,X,Y,r);stops.forEach(([at,colour])=>f.addColorStop(at,colour));c.fillStyle=f;c.beginPath();c.arc(X,Y,r,0,7);c.fill()}
    ball(R,[0,'#7c3a22'],[.55,'#7c3a22'],[.88,'#5a3226'],[.985,'#473029'],[1,'#7f8f6c']);ball(R*CORE/EARTH,[0,'#d98a32'],[.4,'#d07a2a'],[1,'#a9521f']);ball(R*INNER/EARTH,[0,'#ffe6a6'],[1,'#e9b65a'])
    c.strokeStyle='#00000040';c.lineWidth=.5;for(const r of [5701,CORE,INNER]){c.beginPath();c.arc(X,Y,R*r/EARTH,0,7);c.stroke()}
  },
  facts:[
    {name:['Speed of the waves P and S in km/s','Tempo der Wellen P und S in km/s'],rows:[[['Upper crust','Obere Kruste'],'5.8 · 3.2'],[['Below the crust','Unter der Kruste'],'8.1 · 4.5'],[['Bottom of the mantle, 2,891 km','Unten im Mantel, 2891 km'],'13.7 · 7.3'],[['Top of the liquid core','Oben im flüssigen Kern'],'8.1 · –'],[['Centre of the Earth','Erdmittelpunkt'],'11.3 · 3.7']].map(([name,v])=>[name,[v,v.replaceAll('.',',')]]),source:['PREM, Dziewonski and Anderson 1981','PREM, Dziewonski und Anderson 1981']},
    {name:['Simplified here','Hier vereinfacht'],rows:[[['Reflected waves and waves along the edge of the core are left out','Zurückgeworfene Wellen und Wellen am Rand des Kerns fehlen'],''],[['The seismograms are drawn, their times calculated','Die Seismogramme sind gezeichnet, ihre Zeiten berechnet'],''],[['Surface waves run at 3.9 km/s','Oberflächenwellen laufen mit 3,9 km/s'],'']]}
  ],
  presets:[
    {id:'distance',year:'1900',who:['Oldham','Oldham'],name:['How far away was it?','Wie weit weg war es?'],pick:1,formula:'t_S-t_P',
      text:['Richard Oldham recognised two kinds of waves in the records of distant earthquakes. The fast P wave pushes and pulls, the slower S wave shakes sideways. Like thunder after lightning, the gap between them tells the distance.','Richard Oldham erkannte in den Aufzeichnungen ferner Erdbeben zwei Arten von Wellen. Die schnelle P-Welle drückt und zieht, die langsamere S-Welle rüttelt quer. Wie der Donner nach dem Blitz verrät der Abstand zwischen beiden die Entfernung.'],
      tasks:[['Move station 1 step by step away from the earthquake and write down each reading. Draw S − P against the distance.','Schieb Station 1 Schritt für Schritt vom Beben weg und schreib jeden Wert auf. Zeichne S − P gegen die Entfernung.'],['The curve bends. What does that say about the speed deep inside? Compare with an Earth that is the same everywhere.','Die Kurve ist gebogen. Was sagt das über das Tempo in der Tiefe? Vergleiche mit einer überall gleichen Erde.'],['Set the depth to 600 km. What is missing in the records?','Stell die Tiefe auf 600 km. Was fehlt in den Aufzeichnungen?']],
      parts:[on('quake',-60),on('station',-35),on('station',0),on('station',30)]},
    {id:'core',year:'1906',who:['Oldham, Gutenberg','Oldham, Gutenberg'],name:['The shadow of the core','Der Schatten des Kerns'],pick:3,
      text:['Oldham saw that waves through the middle of the Earth come late, so there must be a core. Beno Gutenberg worked out its edge at a depth of 2,900 kilometres. The core bends P waves away from a belt on the far side, and S waves do not get through at all.','Oldham sah, dass Wellen durch die Erdmitte zu spät kommen, also muss es einen Kern geben. Beno Gutenberg berechnete seinen Rand in 2900 Kilometern Tiefe. Der Kern lenkt P-Wellen von einem Gürtel auf der anderen Seite ab, und S-Wellen kommen gar nicht hindurch.'],
      tasks:[['Find the edges of the shadow for P waves by moving a station.','Finde die Ränder des Schattens für P-Wellen, indem du eine Station verschiebst.'],['Up to which distance do S waves arrive?','Bis zu welcher Entfernung kommen S-Wellen an?'],['Take the core away. How does the picture change?','Nimm den Kern weg. Wie ändert sich das Bild?']],
      parts:[on('quake',0),on('station',60),on('station',95),on('station',107),on('station',150),on('station',180)]},
    {id:'inner',year:'1936',who:['Lehmann','Lehmann'],name:['A core within the core','Ein Kern im Kern'],entry:'1936 Inge Lehmann finds the Earth’s inner core',env:{model:'liquid',waves:'p'},pick:1,
      text:['Weak P waves arrived where the liquid core should cast a shadow. Inge Lehmann explained them with an inner core in which waves run faster. Here the inner core is still missing: put it in and compare.','Schwache P-Wellen kamen dort an, wo der flüssige Kern einen Schatten werfen sollte. Inge Lehmann erklärte sie mit einem inneren Kern, in dem die Wellen schneller laufen. Hier fehlt der innere Kern noch: Setz ihn ein und vergleiche.'],
      tasks:[['Switch the inside of the Earth to “As known today”. Which stations wake up?','Stell das Innere der Erde auf „Wie heute bekannt“. Welche Stationen wachen auf?'],['At 180° the wave passes through both cores. How much earlier does it come with the inner core?','Bei 180° läuft die Welle durch beide Kerne. Wie viel früher kommt sie mit dem inneren Kern?']],
      parts:[on('quake',-40),on('station',85),on('station',95),on('station',140)]},
    {id:'magnitude',year:'1935',who:['Richter','Richter'],name:['What a magnitude means','Was eine Magnitude bedeutet'],entry:'1935 Richter scale',formula:'M=\\log\\frac{A}{T}+1.66\\logΔ+3.3',pick:0,
      text:['Charles Richter counted in powers of ten: one step more means ten times the movement of the ground and about 32 times the energy. His own scale was for California. For distant earthquakes this one with surface waves came later.','Charles Richter zählte in Zehnerpotenzen: Eine Stufe mehr heißt zehnfache Bewegung des Bodens und rund 32-fache Energie. Seine eigene Skala galt für Kalifornien. Für ferne Beben kam später diese mit Oberflächenwellen.'],
      tasks:[['Raise the magnitude from 6 to 7 to 8 and write down movement and energy.','Erhöhe die Magnitude von 6 auf 7 auf 8 und schreib Bewegung und Energie auf.'],['How large must an earthquake be to move the ground by one millimetre on the other side of an ocean, 80° away?','Wie stark muss ein Beben sein, um den Boden jenseits eines Ozeans, 80° entfernt, um einen Millimeter zu bewegen?']],
      parts:[on('quake',-50,{m:6}),on('station',30)]}
  ]
}
