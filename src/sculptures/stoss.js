import * as T from 'three'
import {flipped,loadStatues,many,painted,solid,stone} from './kit.js'

// The Angelic Salutation of Veit Stoss: two figures of about 2.2 m in a wreath of 3.72 by 3.2 m that hangs freely in the choir.
// Places are read off a photograph, in metres from the middle of the wreath.
const MIDDLE=2.75,WIDE=1.6,HIGH=1.86
// Colour, how metallic, how rough: skin, gold, red, dark blue, brown hair, cream, dark wood, silver, green, the snake, eyes, lips, pupils, old gold.
const PALETTE=[['#d9ab86',0,.55],['#cc9a42',.8,.38],['#7c2a22',.05,.5],['#1d2f45',.1,.5],['#5d3a1e',.15,.6],['#dfcfa4',.3,.5],['#4b3320',.1,.62],['#a9b0ad',.65,.42],['#2f5a41',.15,.55],['#7d6b33',.25,.5],['#e9dfcf',0,.35],['#a8483f',0,.5],['#2a1c14',0,.3],['#9a713a',.55,.45]]
export async function build(){
  const [gabriel,mary,base,bell,wreath,horn,lute,fiddle,father,dove,serpent,rose,...scenes]=await loadStatues('stoss-statues',PALETTE)
  const wood=painted(),gold=new T.MeshStandardMaterial({color:'#cc9a42',metalness:.85,roughness:.34}),iron=stone({colour:'#2b2927',stain:'#15120f',rough:.5,fine:6}),beads=stone({colour:'#4a3423',stain:'#24170e',rough:.4,fine:6})
  const group=new T.Group(),put=(g,...places)=>group.add(many(g,wood,places.map(([x,y,z=0,...o])=>[x,y+MIDDLE,z,...o]))),ring=(a,k=1)=>[Math.sin(a)*WIDE*k,Math.cos(a)*HIGH*k]
  put(gabriel,[-.46,-1.16,.02,8,1.02]);put(mary,[.56,-1.12,.02,-6,1.03]);put(base,[.02,-1.13,.02])
  put(bell,[-1.06,-.0,.3,0,1.02],[-.78,1.06,.22,-8,.85]);put(flipped(bell),[1.14,.42,.3,0,1.02]);put(wreath,[-.36,1.4,.2,0,.85]);put(flipped(horn),[.94,1.18,.2,0,.9]);put(flipped(wreath),[.36,1.46,.18,0,.85])
  put(lute,[1.3,1.72,.05,-14]);put(fiddle,[-1.28,1.42,.05,14]);put(father,[.02,2.42,-.04]);put(flipped(horn),[.42,2.3,.12,0,.62]);put(bell,[-.42,2.26,.12,0,.62])
  put(dove,[.46,1.2,.12,-20,1.05]);put(serpent,[0,-2.2,.04])
  // Seven medallions: five in the wreath, two above it. Between them fifty roses in five rows of ten.
  const [birth,magi,rise,ascend,spirit,sleep,crown]=scenes,places=[[0,rise],[78,ascend],[138,spirit],[220,birth],[286,magi]]
  for(const [a,g] of places)put(g,[...ring(a*Math.PI/180),.03,0,1.02])
  put(sleep,[-.86,1.86,.02,0,1.02]);put(crown,[.92,2.06,.02,0,1.02])
  const roses=[];places.forEach(([a],i)=>{
    // Steps of the same length along the oval.
    const from=a*Math.PI/180,to=(i<4?places[i+1][0]:360)*Math.PI/180,line=Array.from({length:201},(_,k)=>from+(to-from)*k/200),sum=[0];for(let k=1;k<=200;k++){const p=ring(line[k-1]),q=ring(line[k]);sum.push(sum[k-1]+Math.hypot(q[0]-p[0],q[1]-p[1]))}
    const room=sum[200]-.56;for(let n=0;n<10;n++){const want=.28+room*(n+.5)/10,k=sum.findIndex(s=>s>=want);roses.push([...ring(line[k]),.03,0,Math.min(1,room/10/.2)])}
  });put(rose,...roses)
  // The hoop that carries the wreath, the rosary of dark beads around it, the rays and the rods it hangs from.
  const path=(k,z)=>new T.CatmullRomCurve3(Array.from({length:72},(_,i)=>{const [x,y]=ring(i/72*Math.PI*2,k);return new T.Vector3(x,y+MIDDLE,z)}),true);group.add(solid(new T.TubeGeometry(path(1,-.035),160,.032,8,true),beads))
  const string=[],large=[];let along=0;const hang=[]
  for(let a=0;a<=Math.PI*.42;a+=.004){const [x,y]=ring(a,1.09);hang.push([x,y])}
  const end=hang.at(-1);for(let y=end[1];y>-2.2;y-=.007)hang.push([end[0]+.02*Math.sin((y+2.2)*3),y])
  let last=hang[0];for(const p of hang){along+=Math.hypot(p[0]-last[0],p[1]-last[1]);last=p;if(along>.105){along=0;const n=string.length/2+large.length/2;for(const e of [-1,1])(n%11===10?large:string).push([p[0]*e,p[1],-.06])}}
  const bead=(r,m,list)=>group.add(many(new T.SphereGeometry(r,16,12).scale(1,1.12,1),m,list.map(([x,y,z])=>[x,y+MIDDLE,z])));bead(.047,beads,string);bead(.06,gold,large)
  const rod=(a,b,r,m)=>{const p=new T.Vector3(...a),q=new T.Vector3(...b),g=new T.CylinderGeometry(r,r,p.distanceTo(q),8);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),q.clone().sub(p).normalize()));const o=p.add(q).multiplyScalar(.5);group.add(solid(g.translate(o.x,o.y,o.z),m))}
  for(let i=0;i<9;i++){const x=(i-4)*.24;rod([x*.35,MIDDLE+2.25,.1],[x*1.15,MIDDLE+1.62-Math.abs(i-4)*.05,.06],.009,gold)}
  rod([.02,MIDDLE-1.2,-.2],[.02,MIDDLE+4,-.2],.018,iron);for(const e of [-1,1])rod([e*.9,MIDDLE+1.52,-.05],[.02,MIDDLE+3.3,-.2],.008,iron)
  const at=(x,y,far,side=0,up=0)=>({eye:[x+side,y+MIDDLE+up,far],at:[x,y+MIDDLE,0]})
  return {group,box:new T.Box3(new T.Vector3(-1.95,.3,-.8),new T.Vector3(1.95,MIDDLE+3.35,.8)),look:[-8,-2,1.12],level:'reconstructed',
    note:['The wreath measures 3.72 by 3.2 m, Gabriel is about 2.17 m high and Mary about 2.20 m, a medallion about 50 cm wide. The places of all parts, the poses, clothes and colours follow photographs and the description by the Historical Lexicon of Bavaria. The figures themselves are carved anew and are not copies. The backs, which are carved and painted too, are simplified, and the great chandelier in front is left out.',
      'Der Kranz misst 3,72 mal 3,2 m, Gabriel ist etwa 2,17 m und Maria etwa 2,20 m hoch, ein Medaillon etwa 50 cm breit. Die Plätze aller Teile, Haltung, Kleider und Farben folgen Fotografien und der Beschreibung im Historischen Lexikon Bayerns. Die Figuren selbst sind neu geformt und keine Kopien. Die Rückseiten, die ebenfalls geschnitzt und bemalt sind, sind vereinfacht, und der große Leuchter davor fehlt.'],
    sources:[[['Historical Lexicon of Bavaria','Historisches Lexikon Bayerns'],'https://www.historisches-lexikon-bayerns.de/Lexikon/Sto%C3%9F,_Veit:_Englischer_Gru%C3%9F']],
    stops:[
      {name:['Gabriel','Gabriel'],text:['The angel raises his right hand and begins to speak. He wears a golden cope like a priest and holds the staff of a herald.','Der Engel hebt die Rechte und beginnt zu sprechen. Er trägt einen goldenen Chormantel wie ein Priester und hält den Stab eines Herolds.'],...at(-.6,.8,4.6,-.5)},
      {name:['Mary','Maria'],text:['She presses one hand to her breast in alarm, and the book slips from the other. On her head the dove of the Holy Spirit has settled.','Erschrocken drückt sie eine Hand an die Brust, das Buch gleitet ihr aus der anderen. Über ihrem Kopf hat sich die Taube des Heiligen Geistes niedergelassen.'],...at(.4,.8,4.4,.5)},
      {name:['The small angels','Die kleinen Engel'],text:['They swing golden bells, make music and hold the hems of the heavy cloaks.','Sie schwingen goldene Glocken, musizieren und halten die Säume der schweren Mäntel.'],...at(.85,1.1,4.4,.3)},
      {name:['God the Father','Gottvater'],text:['Crowned and blessing he looks down from the clouds. Golden rays go from him to Mary.','Gekrönt und segnend blickt er aus den Wolken herab. Goldene Strahlen gehen von ihm zu Maria.'],...at(0,2.4,3.6)},
      {name:['Fifty roses','Fünfzig Rosen'],text:['Five rows of ten golden roses stand for the prayers of the rosary. Dark beads hang around them like a string for prayer.','Fünf Reihen aus je zehn goldenen Rosen stehen für die Gebete des Rosenkranzes. Dunkle Perlen hängen darum wie eine Gebetsschnur.'],...at(-1.45,-.5,3,-.5)},
      {name:['The medallions','Die Medaillons'],text:['Seven joys of Mary: birth, the Magi, resurrection, ascension and Pentecost in the wreath, her death and coronation above it.','Sieben Freuden Mariens: Geburt, Könige, Auferstehung, Himmelfahrt und Pfingsten im Kranz, darüber ihr Tod und ihre Krönung.'],...at(.45,1.95,2.9)},
      {name:['The serpent','Die Schlange'],text:['Below hangs the serpent of Paradise with the apple. What Eve began, Mary puts right: that is how people then understood the scene.','Unten hängt die Schlange des Paradieses mit dem Apfel. Was Eva begann, macht Maria wieder gut: So verstand man die Szene damals.'],...at(0,-1.95,3)}],
    dispose(){group.traverse(o=>{o.geometry?.dispose();o.dispose?.()});for(const m of [wood,gold,iron,beads])m.dispose()}}
}
