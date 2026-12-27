import {ink,num,say} from '../labs/bench.js'

// The bench for motion: balls, pendulums, springs and slopes under a gravity of choice. Calculated in metres, kilograms and seconds in
// small steps of time; the table is measured in centimetres and seen from the side.
const W=400,H=250,FLOOR=236,STEP=1/2000,rad=Math.PI/180
const airs={none:0,mars:.02,earth:1.2}
const isBody=({t})=>t==='ball'||t==='feather'||t==='pendulum'||t==='spring'
const ballColour=['#e0a63c','#5aa9e6','#e2705a','#7fc97a','#b78be0','#d9dde0']
/** The laws of motion for what lies on the table. */
export function world(state){
  const g=state.env.g,air=airs[state.env.air]??0,bodies=[],walls=[{a:[-50,FLOOR/100],b:[W/100+50,FLOOR/100],nx:0,ny:-1,mu:.3,floor:true}],links=[],gates=[]
  for(const p of state.parts){
    const a=(p.a||0)*rad
    if(isBody(p)){
      const r=p.r/100,b={p,r,m:p.t==='feather'?p.m/1000:p.m,e:p.e??.6,vx:0,vy:0,w:0,turn:0,x:p.x/100,y:p.y/100,trail:[],way:0,top:0,land:null,bounces:0,cross:[],cd:p.t==='feather'?1.2:.47}
      if(p.t==='pendulum'){Object.assign(b,{ax:b.x,ay:b.y,l:p.l/100});b.x=b.ax+Math.sin(p.start*rad)*b.l;b.y=b.ay+Math.cos(p.start*rad)*b.l}
      else if(p.t==='spring'){Object.assign(b,{ax:b.x,ay:b.y,k:p.k,rest:p.l/100});b.still=b.rest+b.m*g/b.k;b.y=b.ay+b.still+p.pull/100}
      else{b.vx=Math.cos(a)*(p.v||0);b.vy=Math.sin(a)*(p.v||0)}
      b.x0=b.x;b.y0=b.y;bodies.push(b)
    }else if(p.t==='slope'){
      const dx=Math.cos(a)*p.len/200,dy=Math.sin(a)*p.len/200,x=p.x/100,y=p.y/100;walls.push({p,a:[x-dx,y-dy],b:[x+dx,y+dy],mu:p.mu,two:true})
    }else if(p.t==='gate')gates.push({p,x:p.x/100,y:p.y/100,ux:Math.cos(a),uy:Math.sin(a),half:p.h/200,first:null,v:0})
  }
  // A coupling spring joins the two bodies nearest to it, slack as they hang at rest.
  for(const p of state.parts)if(p.t==='link'){
    const rest=b=>b.l!==undefined?[b.ax,b.ay+b.l]:b.k?[b.ax,b.ay+b.still]:[b.x,b.y],near=bodies.toSorted((a,b)=>{const d=q=>{const [x,y]=rest(q);return Math.hypot(x-p.x/100,y-p.y/100)};return d(a)-d(b)}).slice(0,2)
    if(near.length===2){const [[x1,y1],[x2,y2]]=near.map(rest);links.push({p,a:near[0],b:near[1],k:p.k,l:Math.hypot(x1-x2,y1-y2)})}
  }
  const it={t:0,bodies,links,gates,walls,step}
  function step(h=STEP){
    it.t+=h
    for(const b of bodies){
      const v=Math.hypot(b.vx,b.vy),drag=air*b.cd*Math.PI*b.r*b.r*v/2/b.m
      let ax=-drag*b.vx,ay=g-drag*b.vy
      if(b.k){const dx=b.x-b.ax,dy=b.y-b.ay,l=Math.hypot(dx,dy)||1e-9,f=-b.k*(l-b.rest)/b.m;ax+=f*dx/l;ay+=f*dy/l}
      b.fx=ax;b.fy=ay
    }
    for(const {a,b,k,l} of links){const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1e-9,f=k*(d-l);a.fx+=f*dx/d/a.m;a.fy+=f*dy/d/a.m;b.fx-=f*dx/d/b.m;b.fy-=f*dy/d/b.m}
    for(const b of bodies){
      const ox=b.x,oy=b.y
      b.vx+=b.fx*h;b.vy+=b.fy*h
      if(b.l!==undefined){
        // On a thread or rod: only motion around the point of suspension is left.
        const from=Math.atan2(b.x-b.ax,b.y-b.ay),spin=(b.vx*Math.cos(from)-b.vy*Math.sin(from))/b.l,to=from+spin*h
        b.x=b.ax+Math.sin(to)*b.l;b.y=b.ay+Math.cos(to)*b.l;b.vx=spin*b.l*Math.cos(to);b.vy=-spin*b.l*Math.sin(to)
        if(from<0&&to>=0&&Math.abs(to-from)<1)b.cross.push(it.t-h*to/(to-from))
      }else{b.x+=b.vx*h;b.y+=b.vy*h;if(b.k){const zero=b.ay+b.still;if(oy<zero&&b.y>=zero)b.cross.push(it.t-h*(b.y-zero)/(b.y-oy))}}
      b.turn+=b.w*h;b.way+=Math.hypot(b.x-ox,b.y-oy);b.top=Math.max(b.top,b.y0-b.y)
      for(const s of gates){
        const d0=(ox-s.x)*s.ux+(oy-s.y)*s.uy,d1=(b.x-s.x)*s.ux+(b.y-s.y)*s.uy
        if(s.first===null&&d0*d1<0&&Math.abs(-(b.x-s.x)*s.uy+(b.y-s.y)*s.ux)<s.half){s.first=it.t-h*d1/(d1-d0);s.v=Math.hypot(b.vx,b.vy)}
      }
      if(b.l===undefined)for(const s of walls){
        const ex=s.b[0]-s.a[0],ey=s.b[1]-s.a[1],k=Math.max(0,Math.min(1,((b.x-s.a[0])*ex+(b.y-s.a[1])*ey)/(ex*ex+ey*ey))),dx=b.x-s.a[0]-ex*k,dy=b.y-s.a[1]-ey*k,d=Math.hypot(dx,dy)
        if(d>=b.r||!d)continue
        const nx=dx/d,ny=dy/d,into=b.vx*nx+b.vy*ny
        b.x+=nx*(b.r-d);b.y+=ny*(b.r-d)
        if(into>=0)continue
        // Slow contact does not bounce. Friction turns the ball until it rolls.
        const back=into<-.12?1+b.e:1,push=-into*back,tx=-ny,ty=nx,slip=b.vx*tx+b.vy*ty+b.w*b.r,grip=Math.max(-s.mu*push,Math.min(s.mu*push,-slip/3.5))
        b.vx+=nx*push+tx*grip;b.vy+=ny*push+ty*grip;b.w+=grip*2.5/b.r
        if(s.floor&&b.land===null)b.land={t:it.t,x:b.x}
      }
    }
    for(let i=0;i<bodies.length;i++)for(let j=i+1;j<bodies.length;j++){
      const a=bodies[i],b=bodies[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),min=a.r+b.r
      if(d>=min||!d)continue
      const nx=dx/d,ny=dy/d,v=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny
      if(a.l===undefined&&b.l===undefined){const over=(min-d)/(a.m+b.m);a.x-=nx*over*b.m;a.y-=ny*over*b.m;b.x+=nx*over*a.m;b.y+=ny*over*a.m}
      if(v>=0)continue
      const e=Math.min(a.e,b.e),push=-(1+(v<-.02?e:0))*v/(1/a.m+1/b.m)
      a.vx-=push*nx/a.m;a.vy-=push*ny/a.m;b.vx+=push*nx/b.m;b.vy+=push*ny/b.m
    }
  }
  it.energy=b=>{
    const own=b.m*(b.vx**2+b.vy**2)/2+(b.l===undefined&&!b.k?b.m*(b.w*b.r)**2/5:0),low=b.l!==undefined?b.ay+b.l:FLOOR/100-b.r
    return {move:own,height:b.m*g*(low-b.y)+(b.k?b.k*(Math.hypot(b.x-b.ax,b.y-b.ay)-b.rest)**2/2:0)}
  }
  it.period=b=>b.cross.length<2?NaN:(b.cross.at(-1)-b.cross[0])/(b.cross.length-1)
  return it
}
const mass={k:'m',name:['Mass','Masse'],min:.05,max:10,step:.05,unit:'kg',digits:2},radius={k:'r',name:['Radius','Radius'],min:3,max:20,step:.5,unit:'cm',digits:1},spring={k:'e',name:['Bounce','Sprungkraft'],min:0,max:1,step:.05,digits:2}
const start=[{k:'v',name:['Speed at the start','Tempo am Anfang'],min:0,max:12,step:.1,unit:'m/s',digits:1}]
const tools={
  ball:{name:['Ball','Kugel'],base:{m:1,r:7,e:.7,v:0},turn:1,reach:p=>p.r+2,props:[mass,radius,spring,...start]},
  feather:{name:['Feather','Feder'],base:{m:3,r:8,e:0,v:0},turn:1,reach:p=>p.r+1,props:[{k:'m',name:['Mass','Masse'],min:1,max:50,step:1,unit:'g'}]},
  pendulum:{name:['Pendulum','Pendel'],base:{l:100,m:1,r:7,start:25,e:1},reach:()=>7,props:[{k:'l',name:['Length','Länge'],min:15,max:210,step:1,unit:'cm'},{k:'start',name:['Angle at the start','Winkel am Anfang'],min:-85,max:85,step:1,unit:'°'},mass,radius,spring],icon:{l:18,start:22,y:-9,r:4}},
  spring:{name:['Spring with a weight','Feder mit Gewicht'],base:{l:50,k:40,m:1,r:7,pull:20,e:.5},reach:()=>7,props:[{k:'k',name:['Stiffness','Federhärte'],min:5,max:300,step:1,unit:'N/m'},mass,{k:'pull',name:['Pulled down by','Ausgelenkt um'],min:0,max:50,step:1,unit:'cm'},{k:'l',name:['Length without weight','Länge ohne Gewicht'],min:20,max:100,step:1,unit:'cm'},spring],icon:{l:10,y:-9,r:4,m:.01,pull:0}},
  slope:{name:['Slope or board','Rampe oder Brett'],base:{len:120,mu:.4},turn:.5,reach:p=>Math.min(26,p.len/2),props:[{k:'len',name:['Length','Länge'],min:20,max:380,step:2,unit:'cm'},{k:'mu',name:['Friction','Reibung'],min:0,max:1,step:.05,digits:2}],icon:{len:44,a:14}},
  link:{name:['Coupling spring','Koppelfeder'],base:{k:2},reach:()=>7,props:[{k:'k',name:['Stiffness','Federhärte'],min:.2,max:40,step:.2,unit:'N/m',digits:1}]},
  gate:{name:['Light gate with a clock','Lichtschranke mit Uhr'],base:{h:40},turn:1,reach:p=>p.h/2,props:[{k:'h',name:['Height','Höhe'],min:20,max:120,step:2,unit:'cm'}]}
}
const coilOf=(c,x1,y1,x2,y2,wide)=>{const l=Math.hypot(x2-x1,y2-y1)||1,ux=(x2-x1)/l,uy=(y2-y1)/l;c.beginPath();c.moveTo(x1,y1);const from=Math.min(6,l*.1),to=l-from;for(let i=0;i<=72;i++){const k=from+(to-from)*i/72,s=Math.sin(i/72*Math.PI*18)*wide;c.lineTo(x1+ux*k-uy*s,y1+uy*k+ux*s)}c.lineTo(x2,y2);c.stroke()}
const ball=(c,x,y,r,colour,turn=0)=>{
  const g=c.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r*1.05);g.addColorStop(0,'#fff');g.addColorStop(.25,colour);g.addColorStop(1,'#1b1408');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill()
  c.strokeStyle='#00000055';c.lineWidth=r*.12;c.beginPath();c.moveTo(x-Math.cos(turn)*r*.85,y-Math.sin(turn)*r*.85);c.lineTo(x+Math.cos(turn)*r*.85,y+Math.sin(turn)*r*.85);c.stroke()
}
const quill=(c,x,y,r)=>{c.save();c.translate(x,y);c.rotate(-.5);c.fillStyle='#eef0ea';c.beginPath();c.moveTo(-r*1.1,0);c.quadraticCurveTo(-r*.2,-r*.75,r*1.1,-r*.1);c.quadraticCurveTo(0,r*.6,-r*1.1,0);c.fill();c.strokeStyle='#8f958c';c.lineWidth=r*.07;c.beginPath();c.moveTo(-r*1.5,r*.1);c.lineTo(r,-r*.08);for(let i=-3;i<4;i++){c.moveTo(i*r*.25,0);c.lineTo(i*r*.25+r*.2,-r*.35);c.moveTo(i*r*.25,0);c.lineTo(i*r*.25+r*.2,r*.25)}c.stroke();c.restore()}
function draw(c,p,px,info={}){
  const b=info.body,line=c.lineWidth
  // What moves is drawn where it is now, from its place at the start.
  if(b){c.rotate(-(p.a||0)*rad);c.translate(-p.x,-p.y)}
  const x=b?b.x*100:p.x,y=b?b.y*100:p.y
  if(p.t==='pendulum'||p.t==='spring'){
    const ex=b?x:p.t==='pendulum'?Math.sin(p.start*rad)*p.l:0,ey=b?y:p.t==='pendulum'?p.y+Math.cos(p.start*rad)*p.l:p.y+p.l+6
    c.strokeStyle='#c9d4d6';c.lineWidth=p.t==='pendulum'?1:1.3
    if(p.t==='pendulum'){c.beginPath();c.moveTo(p.x,p.y);c.lineTo(ex,ey);c.stroke()}else coilOf(c,p.x,p.y,ex,ey-p.r*.6,4)
    c.fillStyle='#7c8b90';c.fillRect(p.x-(info.icon?6:11),p.y-3,info.icon?12:22,3);c.fillStyle='#e8edf0';c.beginPath();c.arc(p.x,p.y,1.4,0,7);c.fill()
    ball(c,ex,ey,p.r,ballColour[(info.no||0)%6]);return
  }
  switch(p.t){
    case 'ball':ball(c,x,y,p.r,ballColour[(info.no||0)%6],b?.turn);break
    case 'feather':quill(c,x,y,p.r);break
    case 'slope':{const g=c.createLinearGradient(0,0,0,5);g.addColorStop(0,'#d9a766');g.addColorStop(1,'#7d5426');c.fillStyle=g;c.fillRect(-p.len/2,0,p.len,5);c.strokeStyle='#f0cf9b';c.lineWidth=line;c.beginPath();c.moveTo(-p.len/2,0);c.lineTo(p.len/2,0);c.stroke();if(!info.icon&&p.a){c.fillStyle=ink.soft;c.fillText(num(Math.abs(p.a),1)+'°',-p.len*.32,6+13*px)}break}
    case 'link':if(info.joined)break;c.strokeStyle='#9fd9a5';c.lineWidth=1.1;coilOf(c,-13,0,13,0,2.6);break
    case 'gate':c.fillStyle='#53636a';c.fillRect(-2.5,-p.h/2-5,5,5);c.fillRect(-2.5,p.h/2,5,5);c.strokeStyle=info.gate?.first!=null?'#7fdc8a':'#ff6b5e';c.lineWidth=line*1.6;c.setLineDash([3,2]);c.beginPath();c.moveTo(0,-p.h/2);c.lineTo(0,p.h/2);c.stroke();c.setLineDash([]);if(info.gate){c.rotate(-(p.a||0)*rad);c.fillStyle=ink.text;c.textAlign='center';c.fillText(info.gate.first==null?'–':num(info.gate.first,3)+' s',0,-p.h/2-9)}break
  }
}
function simulate(state){
  const it=world(state),past={t:[],all:[]};let owed=0,follow=it.bodies[0],pause=0
  const first=it.bodies.map(b=>{const e=it.energy(b);return e.move+e.height}),byPart=new Map(it.bodies.map(b=>[b.p,b])),gateOf=new Map(it.gates.map(s=>[s.p,s]))
  return {
    changed(){return true},
    step(dt){
      if(it.t>120)return
      owed+=dt;let n=0
      while(owed>=STEP&&n++<1000){
        it.step();owed-=STEP
        if((pause+=STEP)>=.0499){pause=0;for(const b of it.bodies){b.trail.push([b.x,b.y]);if(b.trail.length>160)b.trail.shift()}
          past.t.push(it.t);past.all.push(new Map(it.bodies.map(b=>[b,[b,(FLOOR/100-b.r-b.y),Math.hypot(b.vx,b.vy),b.l!==undefined?Math.atan2(b.x-b.ax,b.y-b.ay)/rad:0]])));if(past.t.length>1200){past.t.shift();past.all.shift()}}
      }
    },
    info(p){const body=byPart.get(p);return body?{body,no:it.bodies.indexOf(body)}:{gate:gateOf.get(p),joined:it.links.some(link=>link.p===p)}},
    paint(c,px,top){
      if(top){for(const {a,b} of it.links){c.strokeStyle='#9fd9a5';c.lineWidth=1.1;coilOf(c,a.x*100,a.y*100,b.x*100,b.y*100,2.6)}return}
      // One dot for every twentieth of a second, like a photograph under a flashing lamp
      for(const [i,b] of it.bodies.entries()){c.fillStyle=ballColour[i%6];b.trail.forEach(([x,y],k)=>{c.globalAlpha=.4+.4*k/b.trail.length;c.beginPath();c.arc(x*100,y*100,1.5,0,7);c.fill()})}
      c.globalAlpha=1
      c.fillStyle=ink.text;c.font=`600 ${15*px}px Inter Variable,Inter,sans-serif`;c.textAlign='right';c.fillText(num(it.t,2)+' s',W-12*px,24*px)
    },
    values(chosen){
      const p=state.parts[chosen];if(byPart.has(p))follow=byPart.get(p)
      const b=follow,list=[],add=(id,en,de,value,unit,digits=2)=>list.push({id,name:[en,de],value,unit,digits})
      if(b){
        const e=it.energy(b),swings=b.l!==undefined||b.k
        if(swings){add('T','Time of a swing T','Schwingungsdauer T',it.period(b),'s',3);if(b.l!==undefined)add('a','Angle','Winkel',Math.atan2(b.x-b.ax,b.y-b.ay)/rad,'°',1);else add('d','From the place of rest','Von der Ruhelage',(b.y-b.ay-b.still)*100,'cm',1)}
        else add('h','Height above the floor','Höhe über dem Boden',(FLOOR/100-b.r-b.y)*100,'cm',1)
        add('v','Speed','Tempo',Math.hypot(b.vx,b.vy),'m/s')
        if(!swings){add('s','Way','Weg',b.way*100,'cm',1);if(b.land){add('tl','Reached the floor after','Am Boden nach',b.land.t,'s',3);add('xl','Distance there','Weite dort',Math.abs(b.land.x-b.x0)*100,'cm',1)}if(b.top>.02)add('top','Highest point above the start','Höchster Punkt über dem Start',b.top*100,'cm',1)}
        add('ek','Energy of motion','Bewegungsenergie',e.move,'J');add('ep',b.k?'Energy of height and spring':'Energy of height',b.k?'Höhen- und Spannenergie':'Höhenenergie',e.height,'J')
      }
      it.gates.forEach((s,i)=>{const no=it.gates.length>1?` ${i+1}`:'';if(s.first!==null){add('g'+i,'Gate'+no+': time','Schranke'+no+': Zeit',s.first,'s',3);add('w'+i,'Gate'+no+': speed','Schranke'+no+': Tempo',s.v,'m/s')}})
      return list
    },
    course(){
      if(past.t.length<3||!follow)return null
      const several=it.bodies.length>1&&it.bodies.length<4?it.bodies:[follow],swing=follow.l!==undefined
      return {t:past.t,lines:several.map(b=>{const no=several.length>1?` (${it.bodies.indexOf(b)+1})`:'';return {name:swing?['Angle in degrees'+no,'Winkel in Grad'+no]:['Height in m'+no,'Höhe in m'+no],values:past.all.map(row=>row.get(b)[swing?3:1])}})}
    },
    told(){
      if(!it.bodies.length)return say('Nothing here can move yet. Take a ball or a pendulum from the shelf.','Hier kann sich noch nichts bewegen. Nimm eine Kugel oder ein Pendel aus dem Regal.')
      const i=it.bodies.indexOf(follow),e=it.energy(follow),lost=first[i]-e.move-e.height
      return it.links.length||it.bodies.length>1&&follow.l!==undefined?'':Math.abs(lost)<first[i]*.01?say('Motion and height only change places: their energies always add up to the same.','Bewegung und Höhe tauschen nur: Ihre Energien ergeben zusammen immer dasselbe.'):lost>0?say(`${num(lost/first[i]*100)} per cent of the energy has gone into heat, by bouncing, friction or air.`,`${num(lost/first[i]*100)} Prozent der Energie sind zu Wärme geworden, durch Aufprall, Reibung oder Luft.`):''
    }
  }
}
const cradle=[0,1,2,3,4].map(i=>({t:'pendulum',x:150+i*22.02,y:50,l:120,m:2,r:11,start:i?0:-38,e:1}))
export default {
  id:'motion',world:[W,H],unit:'cm',live:true,tools,draw,simulate,
  env:[{k:'g',name:['Gravity','Schwerkraft'],min:0,max:25,step:.01,value:9.81,unit:'m/s²',digits:2},{k:'air',name:['Air','Luft'],value:'none',options:[['none',['None','Keine']],['mars',['Like on Mars','Wie auf dem Mars']],['earth',['Like on Earth','Wie auf der Erde']]]}],
  ground(c,w,h,px){
    const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#142026');g.addColorStop(1,'#0d1619');c.fillStyle=g;c.fillRect(0,0,w,h)
    // A wall with a measuring grid of ten centimetres
    for(let x=0;x<=w;x+=10){c.strokeStyle=x%50?'#ffffff0a':'#ffffff1c';c.lineWidth=x%50?.4:.6;c.beginPath();c.moveTo(x,0);c.lineTo(x,FLOOR);c.stroke()}
    for(let y=FLOOR;y>0;y-=10){const n=FLOOR-y;c.strokeStyle=n%50?'#ffffff0a':'#ffffff1c';c.lineWidth=n%50?.4:.6;c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke();if(n&&n%50===0){c.fillStyle='#8fa5a8';c.fillText(num(n/100,1)+' m',5*px,y-3*px)}}
    const f=c.createLinearGradient(0,FLOOR,0,h);f.addColorStop(0,'#5b6a6f');f.addColorStop(.2,'#36444a');f.addColorStop(1,'#1a2327');c.fillStyle=f;c.fillRect(0,FLOOR,w,h-FLOOR)
  },
  facts:[{name:['Gravity in m/s²','Schwerkraft in m/s²'],rows:[[['Moon','Mond'],'1.62'],[['Mars','Mars'],'3.71'],[['Venus','Venus'],'8.87'],[['Earth','Erde'],'9.81'],[['Jupiter','Jupiter'],'24.79']].map(([name,v])=>[name,[v,v.replace('.',',')]])}],
  presets:[
    {id:'pendulum',year:'1638',who:['Galileo','Galilei'],name:['What a pendulum depends on','Wovon ein Pendel abhängt'],entry:'1583 Galileo and the swinging pendulum',formula:'T=2π\\sqrt{\\frac{l}{g}}',pick:0,
      text:['Galileo wrote that the time of a swing depends on the length and not on the weight. Huygens later found the full law.','Galilei schrieb, die Dauer einer Schwingung hänge von der Länge ab und nicht vom Gewicht. Huygens fand später das ganze Gesetz.'],
      tasks:[['Write down the time of a swing for five lengths. Which curve fits?','Schreib die Schwingungsdauer für fünf Längen auf. Welche Kurve passt?'],['Now change only the mass, then only the angle. Is Galileo right about large angles?','Ändere nun nur die Masse, dann nur den Winkel. Hat Galilei bei großen Winkeln recht?'],['Take the pendulum to the Moon.','Bring das Pendel auf den Mond.']],
      parts:[{t:'pendulum',x:200,y:40,l:100,start:12}]},
    {id:'slope',year:'1638',who:['Galileo','Galilei'],name:['Balls on a slope','Kugeln auf der Rampe'],entry:"1638 Galileo's Two New Sciences",formula:'s=\\frac{1}{2}at^2',pick:0,
      text:['Falling is too fast for a water clock. On a slope it slows down, and Galileo could time it: in twice the time a ball gets four times as far.','Der Fall ist zu schnell für eine Wasseruhr. Auf einer Rampe wird er langsamer, und Galilei konnte ihn messen: In doppelter Zeit kommt die Kugel viermal so weit.'],
      tasks:[['The gates stand 40, 90, 160 and 250 centimetres down the slope. Compare their times.','Die Schranken stehen 40, 90, 160 und 250 Zentimeter weit auf der Rampe. Vergleiche ihre Zeiten.'],['Make the slope steeper. Does the rule still hold?','Mach die Rampe steiler. Gilt die Regel noch?'],['Take away the friction: the ball slides instead of rolling. Which is faster?','Nimm die Reibung weg: Die Kugel gleitet, statt zu rollen. Was ist schneller?']],
      parts:[{t:'slope',x:200,y:170,len:380,a:12},...[0,40,90,160,250].map((s,i)=>{const a=12*rad,at=-172+s,off=i?12:7.05,x=200+at*Math.cos(a)+off*Math.sin(a),y=170+at*Math.sin(a)-off*Math.cos(a);return i?{t:'gate',x,y,h:30,a:12}:{t:'ball',x,y,r:7,e:0}})]},
    {id:'throw',year:'1638',who:['Galileo','Galilei'],name:['The path of a cannonball','Die Bahn einer Kanonenkugel'],entry:"1638 Galileo's Two New Sciences",pick:0,
      text:['A thrown ball flies on evenly and falls at the same time. Both together make a parabola, as Galileo proved.','Eine geworfene Kugel fliegt gleichmäßig weiter und fällt zugleich. Beides zusammen ergibt eine Parabel, wie Galilei bewies.'],
      tasks:[['Turn the direction of the throw. At which angle does the ball fly farthest?','Dreh die Richtung des Wurfs. Bei welchem Winkel fliegt die Kugel am weitesten?'],['Two angles always give the same distance. Find such a pair.','Je zwei Winkel ergeben dieselbe Weite. Finde ein solches Paar.'],['Add air and a very light ball. What happens to the parabola?','Gib Luft dazu und eine sehr leichte Kugel. Was wird aus der Parabel?']],
      parts:[{t:'ball',x:30,y:226,v:5.6,a:-55,r:6,m:1,e:.4}]},
    {id:'moon',year:'1971',who:['Scott on the Moon','Scott auf dem Mond'],name:['Hammer and feather','Hammer und Feder'],entry:'530 Philoponus lets two weights fall',pick:1,env:{g:1.62,air:'none'},
      text:['On the Moon David Scott let a hammer and a falcon feather fall. Both landed together. Without air everything falls alike, as Galileo had claimed.','Auf dem Mond ließ David Scott einen Hammer und eine Falkenfeder fallen. Beide landeten zugleich. Ohne Luft fällt alles gleich, wie Galilei behauptet hatte.'],
      tasks:[['Switch on the air of the Earth and start again.','Schalte die Luft der Erde ein und fang von vorn an.'],['Make the feather as heavy as you can. When does it keep up with the ball?','Mach die Feder so schwer wie möglich. Wann hält sie mit der Kugel mit?']],
      parts:[{t:'ball',x:150,y:60,m:1.3,r:9,e:.2},{t:'feather',x:250,y:61,m:30}]},
    {id:'cradle',year:'1673',who:['Mariotte','Mariotte'],name:['Balls that pass on a push','Kugeln geben einen Stoß weiter'],entry:'1687 Newton’s Principia',
      text:['Edme Mariotte let hanging balls collide, and Newton used his trials. One ball in, one ball out: momentum and energy both have to be kept.','Edme Mariotte ließ hängende Kugeln zusammenstoßen, und Newton benutzte seine Versuche. Eine Kugel hinein, eine heraus: Impuls und Energie müssen beide erhalten bleiben.'],
      tasks:[['Give the second ball the same angle as the first. How many fly off?','Gib der zweiten Kugel denselben Winkel wie der ersten. Wie viele fliegen weg?'],['Make the first ball twice as heavy.','Mach die erste Kugel doppelt so schwer.']],
      parts:cradle},
    {id:'hooke',year:'1678',who:['Hooke','Hooke'],name:['Hooke’s spring','Hookes Feder'],formula:'F=kx',pick:0,
      text:['“As the extension, so the force”: twice the weight stretches a spring twice as far. A weight on it swings, whatever way it hangs.','„Wie die Dehnung, so die Kraft“: Doppeltes Gewicht dehnt eine Feder doppelt so weit. Ein Gewicht daran schwingt.'],
      tasks:[['Write down the time of a swing for different masses. Which curve fits?','Schreib die Schwingungsdauer für verschiedene Massen auf. Welche Kurve passt?'],['Does the time depend on how far you pull? Does it change on the Moon?','Hängt die Dauer davon ab, wie weit du ziehst? Ändert sie sich auf dem Mond?']],
      parts:[{t:'spring',x:200,y:40,k:40,l:50,m:1,pull:25}]},
    {id:'coupled',year:'1665',who:['Huygens','Huygens'],name:['Pendulums that talk to each other','Pendel, die miteinander reden'],
      text:['Ill in bed, Huygens saw that two clocks on one beam fell into step. Pendulums that are joined pass their swing back and forth.','Krank im Bett sah Huygens, dass zwei Uhren an einem Balken in Gleichtakt fielen. Verbundene Pendel geben ihre Schwingung hin und her.'],
      tasks:[['Watch how the first comes to rest and the second takes over.','Sieh zu, wie das erste zur Ruhe kommt und das zweite übernimmt.'],['Make one pendulum longer. Does the swing still pass over completely?','Mach ein Pendel länger. Geht die Schwingung noch ganz über?'],['Start both with the same angle, then with opposite ones.','Starte beide mit gleichem Winkel, dann mit entgegengesetztem.']],
      parts:[{t:'pendulum',x:150,y:45,l:120,start:20},{t:'pendulum',x:250,y:45,l:120,start:0},{t:'link',x:200,y:165,k:1.5}]}
  ]
}
