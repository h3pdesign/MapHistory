import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {ink,lightColour,num,say} from './bench.js'

// Experiments in space: planets, gears, the double helix, atoms and molecules.
const rad=Math.PI/180
/** A small stage on the screen of a table. seen: angle, height, size of what is to be seen. turn: it turns by itself. */
function stage(b,label,{angle=30,height=20,size=10,turn=false}={}){
  // The Apple TV app has a stage of its own, see src/tv/space.js.
  if(b.stage)return b.stage(label,{angle,height,size,turn})
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true}),canvas=renderer.domElement,scene=new T.Scene(),room=new RoomEnvironment(),maker=new T.PMREMGenerator(renderer),light=maker.fromScene(room,.04)
  maker.dispose();renderer.toneMapping=T.ACESFilmicToneMapping;scene.environment=light.texture;scene.environmentIntensity=.55
  canvas.tabIndex=0;canvas.setAttribute('role','img');canvas.setAttribute('aria-label',label)
  b.screen.append(canvas)
  const lamp=new T.DirectionalLight('#fff4de',1.8);lamp.position.set(4,7,6);scene.add(lamp)
  const camera=new T.PerspectiveCamera(32,1,size*.01,size*60),controls=new OrbitControls(camera,canvas),owned=[]
  Object.assign(controls,{enablePan:false,enableDamping:!b.calm,autoRotate:turn&&!b.calm,autoRotateSpeed:.8,minDistance:size*.6,maxDistance:size*8})
  // A finger that moves up or down scrolls the page; sideways it turns the model.
  canvas.style.touchAction='pan-y'
  let near=1
  const place=(a=angle,h=height,wide=size)=>{
    angle=a;height=h;size=wide
    const far=wide/2/Math.tan(16*rad)/Math.min(1,camera.aspect)*1.12*near
    camera.position.set(Math.sin(a*rad)*Math.cos(h*rad),Math.sin(h*rad),Math.cos(a*rad)*Math.cos(h*rad)).multiplyScalar(far);controls.update()
  }
  let placed=true
  controls.addEventListener('start',()=>{controls.autoRotate=false;placed=false})
  const resize=()=>{const w=b.screen.clientWidth,h=b.screen.clientHeight;if(!w||!h)return;renderer.setPixelRatio(Math.min(2,devicePixelRatio||1));renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();if(placed)place()}
  canvas.addEventListener('keydown',e=>{
    const side={ArrowLeft:-.12,ArrowRight:.12}[e.key],zoom={'+':.88,'=':.88,'-':1.14}[e.key]
    if(!side&&!zoom)return
    e.preventDefault();e.stopPropagation();controls.autoRotate=placed=false
    if(side)camera.position.applyAxisAngle(new T.Vector3(0,1,0),side);else camera.position.multiplyScalar(zoom)
  })
  const watch=new ResizeObserver(resize);watch.observe(b.screen);resize()
  let frame=0,before=0,step=null
  const loop=now=>{frame=requestAnimationFrame(loop);const past=Math.min(.05,(now-before)/1000);before=now;if(!b.visible())return;step?.(past);controls.update();renderer.render(scene,camera)}
  frame=requestAnimationFrame(loop)
  const own=thing=>{owned.push(thing);return thing}
  b.onEnd(()=>{cancelAnimationFrame(frame);watch.disconnect();controls.dispose();scene.traverse(o=>{o.geometry?.dispose();for(const m of [o.material].flat())if(m){m.map?.dispose();m.dispose()}});for(const t of owned)t.dispose();light.dispose();room.dispose?.();renderer.dispose();renderer.forceContextLoss()})
  return {scene,camera,controls,place,own,each(f){step=f}}
}
const matt=(color,more)=>new T.MeshStandardMaterial({color,roughness:.45,metalness:.05,...more}),ball=(r,material,n=32)=>new T.Mesh(new T.SphereGeometry(r,n,Math.ceil(n*.6)),material)
/** A name that always faces the reader. tall is its height in the scene. */
function sign(text,tall,colour=ink.text){
  const canvas=document.createElement('canvas'),c=canvas.getContext('2d'),font='500 44px Inter Variable,Inter,sans-serif'
  c.font=font;canvas.width=c.measureText(text).width+16;canvas.height=60;c.font=font;c.fillStyle=colour;c.textBaseline='middle';c.fillText(text,8,31)
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
  const sprite=new T.Sprite(new T.SpriteMaterial({map,depthTest:false,transparent:true}));sprite.scale.set(tall*canvas.width/60,tall,1);return sprite
}
function clear(group){for(const o of [...group.children]){group.remove(o);o.traverse(x=>{x.geometry?.dispose();x.material?.map?.dispose();x.material?.dispose?.()})}}

// Mean orbits of the planets around the year 2000, after the Jet Propulsion Laboratory: half axis in Earth orbits, eccentricity, inclination,
// mean longitude, longitude of the perihelion and of the node in degrees, degrees in a century.
export const planets=[
  {name:['Mercury','Merkur'],colour:'#b9a58e',size:.7,o:[.38709927,.20563593,7.00497902,252.2503235,77.45779628,48.33076593,149472.67411175]},
  {name:['Venus','Venus'],colour:'#f0d9a0',size:1,o:[.72333566,.00677672,3.39467605,181.9790995,131.60246718,76.67984255,58517.81538729]},
  {name:['Earth','Erde'],colour:'#4aa3ff',size:1,o:[1.00000261,.01671123,-.00001531,100.46457166,102.93768193,0,35999.37244981]},
  {name:['Mars','Mars'],colour:'#ff7d4d',size:.8,o:[1.52371034,.0933941,1.84969142,-4.55343205,-23.94362959,49.55953891,19140.30268499]},
  {name:['Jupiter','Jupiter'],colour:'#e0b48a',size:1.6,o:[5.202887,.04838624,1.30439695,34.39644051,14.72847983,100.47390909,3034.74612775]},
  {name:['Saturn','Saturn'],colour:'#e9d39a',size:1.4,o:[9.53667594,.05386179,2.48599187,49.95424423,92.59887831,113.66242448,1222.49362201]}
]
/** Place of a planet seen from the Sun, days after 1 January 2000 at noon: x towards the spring point, y north, in Earth orbits. */
export function whereIs({o:[a,e,i,L,peri,node,speed]},days){
  const m=((L+speed*days/36525-peri)%360)*rad;let E=m
  for(let k=0;k<8;k++)E-=(E-e*Math.sin(E)-m)/(1-e*Math.cos(E))
  const x=a*(Math.cos(E)-e),y=a*Math.sqrt(1-e*e)*Math.sin(E),w=(peri-node)*rad,n=node*rad,t=i*rad,u=x*Math.cos(w)-y*Math.sin(w),v=x*Math.sin(w)+y*Math.cos(w)
  return [u*Math.cos(n)-v*Math.sin(n)*Math.cos(t),v*Math.sin(t),-(u*Math.sin(n)+v*Math.cos(n)*Math.cos(t))]
}
/** Copernicus: the same sky with the Sun or the Earth at rest. */
export function worlds(b){
  let centre='earth',which=3,speed=60,days=(Date.now()-Date.UTC(2000,0,1,12))/864e5,trail=[]
  const s=stage(b,say('Paths of the planets','Bahnen der Planeten'),{angle:0,height:62,size:7}),g=new T.Group(),paths=new T.Group();s.scene.add(g,paths)
  const sun=ball(1,new T.MeshBasicMaterial({color:'#ffd166'})),bodies=planets.map(p=>ball(1,matt(p.colour,{emissive:p.colour,emissiveIntensity:.25}))),glow=new T.PointLight('#ffe9b0',8,0,.4)
  g.add(sun,...bodies);sun.add(glow)
  const names=[sign(say('Sun','Sonne'),1,ink.sun),...planets.map(p=>sign(say(...p.name),1))];g.add(...names)
  const LONG=2400,places=new Float32Array(LONG*3),line=new T.Line(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(places,3)),new T.LineBasicMaterial({color:'#ff7d4d'}));line.frustumCulled=false;s.scene.add(line)
  const wide=()=>centre==='earth'?(planets[which].o[0]+1)*2.25:Math.max(1,planets[which].o[0])*2.35,minus=(p,q)=>p.map((v,i)=>v-q[i]),shift=()=>centre==='earth'?whereIs(planets[2],days):[0,0,0]
  const rings=()=>{
    clear(paths)
    if(centre==='sun')planets.forEach((p,i)=>{if(i>Math.max(which,2))return;const points=Array.from({length:181},(_,k)=>new T.Vector3(...whereIs(p,k*36525*2/p.o[6]*1)));paths.add(new T.Line(new T.BufferGeometry().setFromPoints(points),new T.LineBasicMaterial({color:p.colour,transparent:true,opacity:i===which?.9:.35})))})
  }
  const date=b.reading(say('Date','Datum')),far=b.reading(say('Distance from Earth','Abstand von der Erde')),way=b.reading(say('Seen from Earth it moves','Von der Erde aus gesehen läuft er'))
  const lon=d=>{const [x,,z]=minus(whereIs(planets[which],d),whereIs(planets[2],d));return Math.atan2(-z,x)}
  function put(){
    const from=shift(),k=wide()/7
    sun.position.set(...minus([0,0,0],from));sun.scale.setScalar(.24*k)
    bodies.forEach((m,i)=>{m.visible=centre==='sun'?i<=Math.max(which,2):i===which||i===2;m.position.set(...minus(whereIs(planets[i],days),from));m.scale.setScalar(.12*k*planets[i].size)})
    names.forEach((n,i)=>{const of=i?bodies[i-1]:sun;n.visible=of.visible&&(centre==='earth'||i===0||i-1===which||i===3||which<4);n.position.copy(of.position).y+=.32*k;const {x,y}=n.scale;n.scale.set(x/y*.38*k,.38*k,1)})
    const now=minus(whereIs(planets[which],days),from);trail.push(now);if(trail.length>LONG)trail.shift()
    trail.forEach((p,i)=>places.set(p,i*3));line.geometry.setDrawRange(0,trail.length);line.geometry.attributes.position.needsUpdate=true;line.visible=centre==='earth'
    date(new Date(Date.UTC(2000,0,1,12)+days*864e5).toLocaleDateString(say('en-GB','de'),{year:'numeric',month:'long'}))
    far(num(Math.hypot(...minus(whereIs(planets[which],days),whereIs(planets[2],days))),2)+say(' times that of the Sun',' mal so weit wie die Sonne'))
    let d=lon(days+1)-lon(days);d=((d+Math.PI*3)%(2*Math.PI))-Math.PI;way(d<0?say('backwards!','rückwärts!'):say('forwards','vorwärts'))
  }
  const fresh=()=>{
    trail=[]
    // Most of the pattern stands there from the beginning.
    if(centre==='earth'){const years=[1.2,3.2,0,6.5,11,22][which]||3,step=years*365/900;for(let i=900;i>0;i--)trail.push(minus(whereIs(planets[which],days-i*step),whereIs(planets[2],days-i*step)))}
    line.material.color.set(planets[which].colour);rings();s.place(0,62,wide()*.92);put()
    b.tell(centre==='earth'?say('With the Earth at rest each planet runs in loops: now and then it stops and turns back. Ptolemy needed circles upon circles for that.','Ruht die Erde, läuft jeder Planet in Schleifen: Ab und zu bleibt er stehen und kehrt um. Ptolemäus brauchte dafür Kreise auf Kreisen.')
      :say('The same motions with the Sun at rest: no loops, only simple orbits. A planet seems to turn back whenever the Earth overtakes it, or is overtaken. That was the argument of Copernicus.','Dieselben Bewegungen, nun ruht die Sonne: keine Schleifen, nur einfache Bahnen. Ein Planet scheint umzukehren, wenn die Erde ihn überholt oder von ihm überholt wird. Das war das Argument des Kopernikus.'))
  }
  b.choice(say('At rest','In Ruhe'),[['earth',say('Earth at the centre','Erde in der Mitte')],['sun',say('Sun at the centre','Sonne in der Mitte')]],centre,v=>{centre=v;fresh()})
  b.choice(say('Planet','Planet'),planets.map((p,i)=>[i,say(...p.name)]).filter(([i])=>i!==2),which,v=>{which=v;fresh()})
  b.slider(say('Speed','Tempo'),{min:0,max:400,step:10,value:speed,show:v=>num(v)+say(' days a second',' Tage je Sekunde')},v=>{speed=v})
  b.clock(past=>{days+=past*speed;put()})
  fresh()
}
/** Teeth, inner and outer radius of a gear wheel as a flat shape with spokes. */
function gear(teeth,thick,module=.1){
  const r=teeth*module/2,shape=new T.Shape(),deep=module*.95
  for(let i=0;i<teeth;i++){const a=i/teeth*2*Math.PI,s=2*Math.PI/teeth;[[a,r-deep/2],[a+s*.5,r+deep/2]].forEach(([q,k],j)=>shape[i||j?'lineTo':'moveTo'](Math.cos(q)*k,Math.sin(q)*k))}
  if(r>1.2)for(let i=0;i<4;i++){const hole=new T.Path(),a=i*Math.PI/2,w=.16/r,q=.1;hole.absarc(0,0,r*.8,a+w+q*.4,a+Math.PI/2-w-q*.4,false);hole.absarc(0,0,r*.3,a+Math.PI/2-w-q*2.4,a+w+q*2.4,true);hole.closePath();shape.holes.push(hole)}
  const g=new T.ExtrudeGeometry(shape,{depth:thick,bevelEnabled:false,curveSegments:24});g.translate(0,0,-thick/2);return g
}
/** The Moon train of the Antikythera mechanism with the counted teeth: 64 on 38, 48 on 24, 127 on 32. */
export function gears(b){
  let days=0,speed=3,apart=.5
  const s=stage(b,say('Gears of the Antikythera mechanism','Zahnräder des Mechanismus von Antikythera'),{angle:30,height:14,size:18}),M=.075,g=new T.Group();s.scene.add(g)
  const bronze=(c='#c99545')=>new T.MeshStandardMaterial({color:c,metalness:.85,roughness:.34}),wheel=(teeth,c)=>new T.Mesh(gear(teeth,.14,M),bronze(c)),r=n=>n*M/2
  // Two wheels that mesh stand apart by the sum of their radii. The last wheel sits on the first axle again.
  const one=wheel(64),two=wheel(38,'#d9a95a'),three=wheel(48,'#d9a95a'),four=wheel(24,'#b98238'),five=wheel(127,'#b98238'),six=wheel(32,'#e0b56a'),year=new T.Mesh(gear(223,.12,M),bronze('#a87830'))
  const A=[0,0],d1=r(64)+r(38),d2=r(48)+r(24),d3=r(127)+r(32)
  // Places of the axles: the second and third close the triangle back to the first.
  const B=[d1,0],k=(d1*d1+d3*d3-d2*d2)/(2*d1),C=Math.abs(k)<d3?[k,Math.sqrt(d3*d3-k*k)]:[d1+d2,0]
  const dial=document.createElement('canvas');dial.width=dial.height=1024
  const c=dial.getContext('2d'),zodiac=say(['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'],['Widder','Stier','Zwillinge','Krebs','Löwe','Jungfrau','Waage','Skorpion','Schütze','Steinbock','Wassermann','Fische'])
  c.fillStyle='#d8b26a';c.beginPath();c.arc(512,512,510,0,7);c.fill();c.fillStyle='#8d6424';c.beginPath();c.arc(512,512,392,0,7);c.fill();c.strokeStyle='#3a2508';c.fillStyle='#3a2508';c.textAlign='center';c.lineWidth=3
  for(let i=0;i<360;i+=6){c.save();c.translate(512,512);c.rotate(i*rad);c.beginPath();c.moveTo(0,-510);c.lineTo(0,i%30?-488:-392);c.stroke();c.restore()}
  c.font='600 34px Georgia,serif';zodiac.forEach((name,i)=>{c.save();c.translate(512,512);c.rotate(-(i*30+15)*rad);c.fillText(name,0,-432);c.restore()})
  const map=new T.CanvasTexture(dial);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  const face=new T.Mesh(new T.CircleGeometry(4.6,96),new T.MeshStandardMaterial({map,metalness:.4,roughness:.45,side:T.DoubleSide})),front=new T.Group();front.add(face);front.scale.setScalar(1.45)
  const hand=(long,colour)=>{const h=new T.Group(),bar=new T.Mesh(new T.BoxGeometry(.13,long,.07).translate(0,long/2,0),matt(colour,{metalness:.3}));h.add(bar);front.add(h);return h},sunHand=hand(3.4,'#ffd166'),moonHand=hand(2.7,'#e9eef0')
  sunHand.position.z=.12;moonHand.position.z=.26
  const sunBall=ball(.24,matt('#ffd166',{emissive:'#8a6414'}));sunBall.position.y=3.4;sunHand.add(sunBall)
  // The ball of the Moon is half dark and turns with the phase.
  const moon=new T.Group(),half=(col,from)=>new T.Mesh(new T.SphereGeometry(.34,32,20,from,Math.PI),matt(col));moon.add(half('#f4f2e6',0),half('#23201a',Math.PI));moon.position.y=2.7;moonHand.add(moon)
  const axles=[A,B,C].map(([x,y],i)=>{const m=new T.Mesh(new T.CylinderGeometry(.09,.09,1,16).rotateX(Math.PI/2),bronze('#8f6a30'));m.position.set(x,y,0);g.add(m);return m})
  g.add(year,one,two,three,four,five,six,front)
  const spread=()=>{
    const z=.24+apart*1.5,at=(m,[x,y],i)=>m.position.set(x,y,-i*z)
    at(year,A,.8);at(one,A,1.8);at(two,B,1.8);at(three,B,2.8);at(four,C,2.8);at(five,C,3.8);at(six,A,3.8);front.position.z=.3+apart
    axles.forEach((m,i)=>{const from=i===1?1.6:i===2?2.6:-.4,to=i===1?3:4;m.scale.z=(to-from)*z+(i?0:.3+apart);m.position.z=-(from+to)/2*z+(i?0:(.3+apart)/2)});g.position.z=z*1.6;g.position.y=-.6
  }
  const year1=b.reading(say('Turns of the Sun pointer','Umläufe des Sonnenzeigers')),month=b.reading(say('Turns of the Moon pointer','Umläufe des Mondzeigers')),ratio=b.reading('64/38 × 48/24 × 127/32')
  const show=()=>{
    const turn=days/365.2422*2*Math.PI,t2=turn*64/38,t3=t2*48/24,t4=t3*127/32
    year.rotation.z=one.rotation.z=-turn;two.rotation.z=three.rotation.z=t2;four.rotation.z=five.rotation.z=-t3;six.rotation.z=t4
    sunHand.rotation.z=turn;moonHand.rotation.z=t4;moon.rotation.y=t4-turn
    year1(num(turn/2/Math.PI,2));month(num(t4/2/Math.PI,2))
  }
  ratio(num(64/38*48/24*127/32,4)+say(' months a year; the sky: 13.3687',' Monate im Jahr; der Himmel: 13,3687'))
  b.slider(say('Speed','Tempo'),{min:0,max:60,value:speed,show:v=>num(v)+say(' days a second',' Tage je Sekunde')},v=>{speed=v})
  b.slider(say('Pull the wheels apart','Räder auseinanderziehen'),{min:0,max:100,value:50,show:v=>num(v)+' %'},v=>{apart=v/100;spread()})
  b.clock(past=>{days+=past*speed;show()})
  b.tell(say('One turn of the main wheel is a year. Six wheels with counted teeth make the Moon pointer go round 254 times in 19 years, just as in the sky. The ball shows the phase. This is only the train for the Moon: the real device had at least 30 wheels, and one pair even made the Moon run faster and slower. One more pair of equal wheels made both pointers go the same way; it is left out here.','Eine Drehung des Hauptrads ist ein Jahr. Sechs Räder mit gezählten Zähnen lassen den Mondzeiger in 19 Jahren 254-mal umlaufen, wie am Himmel. Die Kugel zeigt die Phase. Dies ist nur das Getriebe für den Mond: Das echte Gerät hatte mindestens 30 Räder, und ein Paar ließ den Mond sogar schneller und langsamer laufen. Ein weiteres Paar gleicher Räder ließ beide Zeiger in dieselbe Richtung gehen; hier ist es weggelassen.'))
  spread();show()
}
/** Franklin, Watson, Crick: the double helix. */
export function helix(b){
  let open=0
  const PAIRS=34,RISE=.34,TURN=360/10.5*rad,R=1,GROOVE=150*rad
  const s=stage(b,say('Model of the DNA','Modell der DNA'),{angle:0,height:4,size:b.screen.clientWidth>1.8*b.screen.clientHeight?6.4:9.5}),g=new T.Group(),lying=new T.Group();lying.rotation.z=-75*rad;lying.add(g);s.scene.add(lying);if(!b.calm)s.each(past=>{g.rotation.y+=past*.35})
  const colours={A:'#ff8f5c',T:'#ffd166',C:'#5cc8ff',G:'#7fdc8a'},order='ATGCCGTAAGCTTGACCTAGGCATTCGAACGTCA',mate={A:'T',T:'A',C:'G',G:'C'}
  const spheres=new T.InstancedMesh(new T.SphereGeometry(.13,16,12),matt('#dfe7e6'),PAIRS*2),bars=Object.fromEntries(Object.entries(colours).map(([k,c])=>[k,new T.InstancedMesh(new T.CylinderGeometry(.075,.075,1,12),matt(c),PAIRS*2)]))
  g.add(spheres,...Object.values(bars));const strands=[0,1].map(i=>{const m=new T.Mesh(new T.BufferGeometry(),matt(i?'#9fb4c4':'#e8ded0'));g.add(m);return m})
  const dummy=new T.Object3D(),up=new T.Vector3(0,1,0),d=new T.Vector3()
  function build(){
    const used={A:0,T:0,C:0,G:0},back=[[],[]]
    for(let i=0;i<PAIRS;i++){
      // Right-handed, as in every cell: seen from above, the strands go down clockwise. From above the pairs come loose, one after another, and the twist gives way.
      const y=(i-PAIRS/2+.5)*RISE,free=Math.max(0,Math.min(1,(i/PAIRS-(1-open*1.05))*4)),gap=free*free*1.5,a=-i*TURN,base=order[i],spots=[0,1].map(q=>{const w=a+q*GROOVE,side=q?-1:1;return new T.Vector3(Math.cos(w)*R*(1-free*.35)+side*gap,y,Math.sin(w)*R*(1-free*.35))})
      const mid=spots[0].clone().add(spots[1]).multiplyScalar(.5)
      spots.forEach((p,q)=>{
        back[q].push(p);dummy.position.copy(p);dummy.quaternion.identity();dummy.scale.setScalar(1);dummy.updateMatrix();spheres.setMatrixAt(i*2+q,dummy.matrix)
        // A and G are the longer bases.
        const kind=q?mate[base]:base,share=free?.62/(p.distanceTo(mid)||1):'AG'.includes(kind)?1.14:.86,to=p.clone().lerp(mid,Math.min(1.14,share));d.copy(to).sub(p);const l=d.length();dummy.position.copy(p).addScaledVector(d,.5);dummy.quaternion.setFromUnitVectors(up,d.normalize());dummy.scale.set(1,l*.97,1);dummy.updateMatrix();bars[kind].setMatrixAt(used[kind]++,dummy.matrix)
      })
    }
    for(const [k,m] of Object.entries(bars)){m.count=used[k];m.instanceMatrix.needsUpdate=true}spheres.instanceMatrix.needsUpdate=true
    strands.forEach((m,q)=>{m.geometry.dispose();m.geometry=new T.TubeGeometry(new T.CatmullRomCurve3(back[q]),PAIRS*6,.085,10)})
  }
  const loose=b.reading(say('Pairs come loose','Gelöste Paare'))
  b.slider(say('Open the strands','Stränge öffnen'),{min:0,max:100,value:0,show:v=>num(v)+' %'},v=>{open=v/100;build();loose(num(Math.round(PAIRS*open))+' / '+PAIRS)})
  loose('0 / '+PAIRS);b.reading(say('One turn','Eine Windung'))(say('10.5 pairs, 3.6 nanometres high, 2 wide','10,5 Paare, 3,6 Nanometer hoch, 2 breit'))
  const key=document.createElement('p');key.className='labKeyLine';for(const [k,c] of Object.entries(colours)){const i=document.createElement('i');i.style.background=c;key.append(i,{A:say('Adenine','Adenin'),T:say('Thymine','Thymin'),C:say('Cytosine','Cytosin'),G:say('Guanine','Guanin')}[k])}
  b.screen.append(key)
  b.tell(say('A always pairs with T, and C with G. So each strand holds the plan of the other. When a cell divides, the strands part and each is completed again. All the DNA of one human cell would be about two metres long.','A paart sich immer mit T und C mit G. So enthält jeder Strang den Bauplan des anderen. Teilt sich eine Zelle, trennen sich die Stränge, und jeder wird wieder ergänzt. Die ganze DNA einer menschlichen Zelle wäre etwa zwei Meter lang.'))
  build()
}
/** Four pictures of the atom, from Thomson to Schrödinger. */
export function atoms(b){
  let model='bohr',level=3,jump=null,at=0
  const s=stage(b,say('Model of an atom','Modell eines Atoms'),{angle:25,height:36,size:7.6}),g=new T.Group();s.scene.add(g);let move=null
  const electron=()=>ball(.16,matt('#5cc8ff',{emissive:'#1a6fae'}),20)
  const size=b.reading(say('Picture','Bild')),light=b.reading(say('Light','Licht'))
  // Values that follow the density of a hydrogen orbital, by trying at random
  const cloud=(orbital,count=9000)=>{
    let seed=7;const roll=()=>(seed=(seed*16807)%2147483647)/2147483647
    const [far,f]={'1s':[6,r=>Math.exp(-2*r)],'2s':[14,r=>(1-r/2)**2*Math.exp(-r)],'2p':[14,(r,c)=>r*r*c*c*Math.exp(-r)*.6],'3d':[26,(r,c)=>r**4*(3*c*c-1)**2*Math.exp(-2*r/3)*.0012]}[orbital],places=[]
    for(let i=0;i<4e6&&places.length<count*3;i++){const x=(roll()*2-1)*far,y=(roll()*2-1)*far,z=(roll()*2-1)*far,r=Math.hypot(x,y,z);if(r<far&&roll()<f(r,y/(r||1)))places.push(x,y,z)}
    const k=3.6/{'1s':3,'2s':9,'2p':8.5,'3d':17}[orbital];return new Float32Array(places.map(v=>v*k))
  }
  function build(){
    clear(g);move=null;light('—')
    if(model==='thomson'){
      g.add(new T.Mesh(new T.SphereGeometry(3.4,48,32),new T.MeshStandardMaterial({color:'#ff8f5c',transparent:true,opacity:.2,roughness:.3,depthWrite:false})))
      const all=Array.from({length:12},(_,i)=>{const e=electron(),y=1-2*(i+.5)/12,r=Math.sqrt(1-y*y),a=i*2.4;e.position.set(Math.cos(a)*r,y,Math.sin(a)*r).multiplyScalar(2.2);g.add(e);return e})
      move=past=>{at+=past;all.forEach((e,i)=>{e.scale.setScalar(1+.12*Math.sin(at*5+i))});g.rotation.y+=past*.2}
      size('J. J. Thomson, 1904');b.tell(say('A soft ball of positive charge, with electrons set in it like raisins in a cake. It explains why atoms are neutral as a whole. It does not explain why gold throws alpha particles back.','Eine weiche Kugel positiver Ladung, in der Elektronen stecken wie Rosinen im Kuchen. Das erklärt, warum Atome als Ganzes neutral sind. Es erklärt nicht, warum Gold Alphateilchen zurückwirft.'))
    }
    if(model==='rutherford'){
      g.add(ball(.2,matt('#ff8f5c',{emissive:'#a03c14'})))
      const all=Array.from({length:9},(_,i)=>{const o=new T.Group(),r=1.6+(i%3)*.9,ring=new T.Mesh(new T.TorusGeometry(r,.008,6,96),new T.MeshBasicMaterial({color:'#8fa5a8',transparent:true,opacity:.5})),e=electron();o.rotation.set(i*1.1,i*.7,0);ring.rotation.x=Math.PI/2;o.add(ring,e);g.add(o);return [e,r,i]})
      move=past=>{at+=past;for(const [e,r,i] of all){const a=at*(3/r)+i*2;e.position.set(Math.cos(a)*r,0,Math.sin(a)*r)}}
      move(0);size('Ernest Rutherford, 1911');b.tell(say('Almost all weight sits in a nucleus, and electrons circle it. In truth the nucleus is about 20,000 times smaller than the atom, far too small to draw. The riddle: a circling charge ought to shine, lose energy and fall into the nucleus.','Fast alles Gewicht sitzt in einem Kern, um den Elektronen kreisen. In Wahrheit ist der Kern rund 20.000-mal kleiner als das Atom, viel zu klein zum Zeichnen. Das Rätsel: Eine kreisende Ladung müsste leuchten, Energie verlieren und in den Kern stürzen.'))
    }
    if(model==='bohr'){
      const orbit=n=>.55+n*.62,e=electron(),wave=new T.Line(new T.BufferGeometry(),new T.LineBasicMaterial({color:'#fff'}));g.add(ball(.2,matt('#ff8f5c',{emissive:'#a03c14'})),e,wave)
      for(let n=1;n<=6;n++){const ring=new T.Mesh(new T.TorusGeometry(orbit(n),.012,6,128),new T.MeshBasicMaterial({color:n===2?'#ffd166':'#8fa5a8',transparent:true,opacity:.7}));ring.rotation.x=Math.PI/2;g.add(ring);const name=sign('n = '+n,.36,ink.soft);name.position.set(0,.18,orbit(n));g.add(name)}
      let from=level,radius=orbit(level),gone=9
      move=past=>{
        at+=past;const goal=orbit(jump?2:level);radius+=(goal-radius)*Math.min(1,past*(jump?9:5));const a=at*2.2;e.position.set(Math.cos(a)*radius,0,Math.sin(a)*radius)
        if(jump&&Math.abs(goal-radius)<.02){gone+=past;const start=orbit(2)+gone*3;wave.visible=gone<2.4;wave.geometry.setFromPoints(Array.from({length:80},(_,i)=>{const q=start+i*.02;return new T.Vector3(Math.cos(jump.a)*q,Math.sin(i*.55*650/jump.nm)*.16,Math.sin(jump.a)*q)}));if(gone>3.2){jump=null;from=level}}else{gone=0;wave.visible=false;if(jump)jump.a=a}
      }
      b.jump=()=>{const nm=1/(1.0973731e-2*(1/4-1/level**2));jump={nm,a:0};gone=0;wave.material.color.set(lightColour(nm));light(num(nm/1.00028,0)+' nm')}
      const nm=1/(1.0973731e-2*(1/4-1/level**2));light(`${num(nm/1.00028)} nm, ${level===3?say('red','rot'):level===4?say('blue-green','blaugrün'):say('violet','violett')}`)
      size('Niels Bohr, 1913');b.tell(say('Hydrogen: the electron may only run on certain orbits. When it falls to the second one, it sends out light of exactly one colour. Bohr’s formula gives the lines that had been measured in glowing hydrogen. The orbits are drawn with even gaps; in the model their size grows with n².','Wasserstoff: Das Elektron darf nur auf bestimmten Bahnen laufen. Fällt es auf die zweite, sendet es Licht von genau einer Farbe aus. Bohrs Formel ergibt die Linien, die man an leuchtendem Wasserstoff gemessen hatte. Die Bahnen sind gleichmäßig gezeichnet; im Modell wächst ihre Größe mit n².'))
    }
    if(['1s','2s','2p','3d'].includes(model)){
      const points=new T.Points(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(cloud(model),3)),new T.PointsMaterial({color:'#7ad0ff',size:.075,transparent:true,opacity:.8,depthWrite:false,blending:T.AdditiveBlending}));g.add(points,ball(.07,matt('#ff8f5c',{emissive:'#a03c14'})))
      move=past=>{g.rotation.y+=past*.25}
      size('Erwin Schrödinger, 1926, '+model);b.tell(say('No orbits any more. The wave equation says only where the electron is likely to be found: often where the points are dense, never where there are none. Every picture is enlarged to the same size; 1s is really the smallest.','Keine Bahnen mehr. Die Wellengleichung sagt nur, wo das Elektron wahrscheinlich zu finden ist: oft, wo die Punkte dicht liegen, nie, wo keine sind. Jedes Bild ist gleich groß gezeichnet; in Wahrheit ist 1s am kleinsten.'))
    }
    levels.input.parentNode.hidden=fall.hidden=model!=='bohr'
  }
  b.choice(say('Model','Modell'),[['thomson','Thomson'],['rutherford','Rutherford'],['bohr','Bohr'],['1s','Schrödinger 1s'],['2s','2s'],['2p','2p'],['3d','3d']],model,v=>{model=v;g.rotation.set(0,0,0);build()})
  const levels=b.slider(say('Electron on orbit n','Elektron auf Bahn n'),{min:3,max:6,value:level},v=>{level=v;jump=null;build()}),fall=b.button(say('Let it fall to n = 2','Auf n = 2 fallen lassen'),()=>b.jump?.())
  s.each(past=>{if(!b.calm||jump)move?.(past)})
  build()
}
/** Shapes of molecules, from van ’t Hoff to the football of carbon. */
export function molecules(b){
  let which='c60'
  const s=stage(b,say('Model of a molecule','Modell eines Moleküls'),{angle:25,height:18,size:9,turn:true}),g=new T.Group();s.scene.add(g)
  const look={C:['#4a5358',.36],H:['#eef3f2',.24],O:['#ff5a4d',.34],Na:['#b7a6ff',.34],Cl:['#7fdc8a',.5]}
  const shapes={
    methane(){const k=1.25;return [[['C',0,0,0],...[[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]].map(p=>['H',...p.map(v=>v*k)])],2.4]},
    benzene(){const p=[];for(let i=0;i<6;i++)for(const [e,r] of [['C',1.75],['H',3.1]]){const a=i*60*rad;p.push([e,Math.cos(a)*r,0,Math.sin(a)*r])}return [p,1.95]},
    salt(){const p=[];for(let x=-2;x<=2;x++)for(let y=-2;y<=2;y++)for(let z=-2;z<=2;z++)p.push([(x+y+z)%2?'Na':'Cl',x*1.3,y*1.3,z*1.3]);return [p,1.35]},
    diamond(){const p=[],k=1.75;for(let x=0;x<2;x++)for(let y=0;y<2;y++)for(let z=0;z<2;z++)for(const [a,q,c] of [[0,0,0],[.5,.5,0],[.5,0,.5],[0,.5,.5],[.25,.25,.25],[.75,.75,.25],[.75,.25,.75],[.25,.75,.75]])p.push(['C',(x+a-.9)*k*1.9,(y+q-.9)*k*1.9,(z+c-.9)*k*1.9]);return [p,k*1.9*.45]},
    c60(){const f=(1+Math.sqrt(5))/2,p=[],signs=[1,-1];for(const base of [[0,1,3*f],[1,2+f,2*f],[f,2,2*f+1]])for(let t=0;t<3;t++)for(const a of signs)for(const q of signs)for(const c of signs){const v=[base[0]*a,base[1]*q,base[2]*c],w=[v[t],v[(t+1)%3],v[(t+2)%3]].map(x=>x*.72||0);if(!p.some(o=>Math.hypot(o[1]-w[0],o[2]-w[1],o[3]-w[2])<.01))p.push(['C',...w])}return [p,1.6]}
  }
  const told={
    methane:['Methane, CH₄. Van ’t Hoff and Le Bel said in 1874 that carbon stretches its four arms to the corners of a tetrahedron, 109.5° apart. Molecules with four different partners therefore exist as image and mirror image.','Methan, CH₄. Van ’t Hoff und Le Bel sagten 1874, dass Kohlenstoff seine vier Arme zu den Ecken eines Tetraeders streckt, 109,5° auseinander. Moleküle mit vier verschiedenen Partnern gibt es deshalb als Bild und Spiegelbild.'],
    benzene:['Benzene, C₆H₆. Kekulé closed the chain to a ring in 1865. All six bonds are equally long, 0.139 nanometres, as X-rays showed later.','Benzol, C₆H₆. Kekulé schloss die Kette 1865 zum Ring. Alle sechs Bindungen sind gleich lang, 0,139 Nanometer, wie später Röntgenstrahlen zeigten.'],
    salt:['Rock salt, NaCl. X-rays showed in 1913 that there are no single molecules in it: each sodium has six chlorine neighbours, and each chlorine six of sodium.','Steinsalz, NaCl. Röntgenstrahlen zeigten 1913, dass es darin keine einzelnen Moleküle gibt: Jedes Natrium hat sechs Chlor als Nachbarn und jedes Chlor sechs Natrium.'],
    diamond:['Diamond. Every carbon atom holds four others, in all directions. That makes it so hard. Father and son Bragg worked it out in 1913.','Diamant. Jedes Kohlenstoffatom hält vier andere, in alle Richtungen. Das macht ihn so hart. Vater und Sohn Bragg fanden es 1913 heraus.'],
    c60:['Buckminsterfullerene, C₆₀: 60 carbon atoms in 12 pentagons and 20 hexagons, like a football. It was found in 1985 in vapour of graphite.','Buckminster-Fulleren, C₆₀: 60 Kohlenstoffatome in 12 Fünfecken und 20 Sechsecken, wie ein Fußball. Man fand es 1985 im Dampf von Graphit.']
  }
  const atomsRead=b.reading(say('Atoms shown','Gezeigte Atome')),bondsRead=b.reading(say('Bonds shown','Gezeigte Bindungen'))
  function build(){
    clear(g)
    const [list,reach]=shapes[which](),d=new T.Vector3(),up=new T.Vector3(0,1,0),bonds=[]
    list.forEach((p,i)=>list.slice(i+1).forEach(q=>{const a=new T.Vector3(...p.slice(1)),e=new T.Vector3(...q.slice(1));if(a.distanceTo(e)<reach&&!(p[0]==='H'&&q[0]==='H'))bonds.push([a,e])}))
    const dummy=new T.Object3D(),k=which==='salt'?.8:1
    for(const kind of new Set(list.map(p=>p[0]))){const own=list.filter(p=>p[0]===kind),m=new T.InstancedMesh(new T.SphereGeometry(look[kind][1]*k,28,18),matt(look[kind][0],{roughness:.3}),own.length);own.forEach((p,i)=>{dummy.position.set(p[1],p[2],p[3]);dummy.quaternion.identity();dummy.scale.setScalar(1);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix)});g.add(m)}
    const rods=new T.InstancedMesh(new T.CylinderGeometry(.09,.09,1,12),matt('#b9c6c7'),bonds.length);bonds.forEach(([a,e],i)=>{d.copy(e).sub(a);dummy.position.copy(a).addScaledVector(d,.5);dummy.scale.set(1,d.length(),1);dummy.quaternion.setFromUnitVectors(up,d.normalize());dummy.updateMatrix();rods.setMatrixAt(i,dummy.matrix)});g.add(rods)
    s.place(25,18,{methane:5.4,benzene:7.6,salt:9,diamond:10,c60:8.8}[which]);atomsRead(num(list.length));bondsRead(num(bonds.length));b.tell(say(...told[which]))
  }
  b.choice(say('Molecule or crystal','Molekül oder Kristall'),[['c60','C₆₀'],['methane',say('Methane','Methan')],['benzene',say('Benzene','Benzol')],['salt',say('Salt','Salz')],['diamond',say('Diamond','Diamant')]],which,v=>{which=v;build()})
  build()
}
