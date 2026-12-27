import * as T from 'three'
import {block,flipped,loadRelief,loadStatues,many,merged,painted,reliefWall,solid,stone} from './kit.js'

// The Altar of the Holy Blood by Tilman Riemenschneider, limewood without paint, about 9 m high. Places are read off a photograph.
const FLOOR=1.36,SIDE=1.3,MID=.5,LOW=3.8,TOP=4.52
// Colour, metal, how rough: limewood, lips, pupils, then the wood from its edges to its depths.
const PALETTE=[['#7d6040',0,.7],['#74503a',0,.65],['#2b1d14',0,.4],...['#a5845a','#9a7a52','#8d6f4a','#7f6341','#705739','#604a30','#4e3b26'].map(c=>[c,0,.66])]
const bare=g=>{const f=g.index?g.toNonIndexed():g;f.deleteAttribute('uv');return f}
/** A branch through points of [x,y,z], round and thinner towards its end. */
function branch(points,r,end=r,steps=points.length*5){
  const line=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),g=new T.TubeGeometry(line,steps,1,6),p=g.attributes.position,c=new T.Vector3()
  for(let i=0;i<=steps;i++){line.getPointAt(i/steps,c);const w=r+(end-r)*i/steps;for(let k=0;k<7;k++){const j=i*7+k;p.setXYZ(j,c.x+(p.getX(j)-c.x)*w,c.y+(p.getY(j)-c.y)*w,c.z+(p.getZ(j)-c.z)*w)}}
  return bare(g)
}
/** Numbers from 0 to 1 that are the same each time. */
const chance=seed=>()=>{seed=(seed*16807)%2147483647;return seed/2147483647}
export async function build(){
  const [relief,statues]=await Promise.all([loadRelief('riemenschneider'),loadStatues('riemenschneider-statues',PALETTE)]),group=new T.Group()
  const [judas,christ,john,a1,a2,a3,a4,a5,a6,a7,a8,a9,mary,gabriel,kneeler,sorrows,crucifix]=statues
  const oak=stone({colour:'#553f2b',stain:'#2c1d12',rough:.6,fine:5}),lime=painted({worn:.25}),vine=stone({colour:'#6b4e33',stain:'#38271a',rough:.6,fine:6}),carved=stone({colour:'#8f6a43',stain:'#4d331d',rough:.6,carved:relief.normals,fine:5})
  lime.side=T.DoubleSide
  const crystal=new T.MeshPhysicalMaterial({color:'#dfe9ec',roughness:.08,metalness:0,transparent:true,opacity:.7}),gold=new T.MeshStandardMaterial({color:'#c39545',metalness:.85,roughness:.35})
  const add=(...list)=>group.add(...list),both=f=>[-1,1].flatMap(f)
  const beams=[],twigs=[],leaves=[],blocks=[],leaf=new T.IcosahedronGeometry(1,1);{const p=leaf.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),k=1-.32*Math.abs(Math.sin(Math.atan2(y,x)*2.5));p.setXYZ(i,x*k,y*k,p.getZ(i)*.45)}leaf.computeVertexNormals()}
  const beam=(...b)=>beams.push(block(...b))
  /** A post with a small pyramid and buds, as they rise all over the crown of the altar. */
  const pinnacle=(x,z,from,to,r)=>{
    beam(x-r,x+r,from,to-.3,z-r,z+r);beams.push(bare(new T.ConeGeometry(r*1.5,.34,4).rotateY(Math.PI/4).translate(x,to-.13,z)))
    for(const y of [from+.02,to-.32])beam(x-r*1.6,x+r*1.6,y,y+.03,z-r*1.6,z+r*1.6)
    for(let y=to-.26;y<to;y+=.075)for(const e of [-1,1])leaves.push([x+e*(r*1.1*(to-y)/.3+.012),y,z,0,.017])
    leaves.push([x,to+.04,z,0,.026])
  }
  /** An ogee arch between two posts, with buds on its back. */
  const ogee=(x,w,y,rise,z,r=.018,turn=0)=>{
    const c=Math.cos(turn),s=Math.sin(turn),to=(a,b)=>[x+a*c,b,z-a*s]
    for(const e of [-1,1]){
      twigs.push(branch([to(e*w/2,y),to(e*w*.47,y+rise*.3),to(e*w*.3,y+rise*.56),to(e*w*.1,y+rise*.74),to(0,y+rise)],r,r*.7,14),branch([to(e*w*.47,y+rise*.1),to(e*w*.3,y+rise*.12),to(e*w*.19,y+rise*.3),to(e*w*.21,y+rise*.62)],r*.6,r*.4,8))
      for(const [a,b] of [[.4,.45],[.27,.63],[.13,.76],[.05,.9]]){const p=to(e*w*a,y+rise*b+.03);leaves.push([...p,0,.03])}
    }
    leaves.push([...to(0,y+rise+.03),0,.045])
  }
  /** Vines in a field: stems that swing and cross, tendrils and leaves. */
  const vines=(x0,x1,y0,y1,z,seed,into=twigs,on=leaves,thick=.014)=>{
    const w=x1-x0,h=y1-y0,roll=chance(seed),n=Math.max(1,Math.round(w/h*1.5))
    for(let k=0;k<4;k++){
      const line=[],turn=k%2?1:-1,shift=k>1?.5:0;for(let i=0;i<=n*4;i++){const t=i/(n*4),a=(t*n+shift)*Math.PI*2;line.push([x0+w*t,y0+h*(.5+turn*.4*Math.sin(a)*(k>1?.6:1)),z+.03*Math.cos(a+k)])}
      into.push(branch(line,thick,thick*.8,n*18))
      for(let i=1;i<line.length;i++){
        const [x,y,d]=line[i],s=.045+.03*roll(),a=roll()*6.3,bend=e=>[Math.max(x0,Math.min(x1,x+Math.cos(a+e)*s*(1.7-e*.25))),Math.max(y0,Math.min(y1,y+Math.sin(a+e)*s*(1.7-e*.25))),d+.02]
        into.push(branch([[x,y,d],bend(0),bend(1.4),bend(2.8)],thick*.55,thick*.3,8));on.push([...bend(2.8),0,.026+.016*roll()],[...bend(.7),0,.02+.016*roll()])
      }
    }
  }
  // Predella: a shelf, posts and three open arches, with brackets that carry the wider shrine.
  beam(-1.36,1.36,0,.07,-.36,.34);beam(-1.3,1.3,.07,.12,-.32,.3)
  for(const e of [-1,1]){
    for(const [x,r] of [[1.2,.075],[.42,.045]])for(const z of [-.24,.2]){beam(e*x-r*1.7,e*x+r*1.7,.12,.24,z-r*1.7,z+r*1.7);beam(e*x-r*1.3,e*x+r*1.3,.24,.34,z-r*1.3,z+r*1.3);beam(e*x-r,e*x+r,.34,1.16,z-r,z+r);for(const q of [-1,1])for(const f of [-1,1])twigs.push(branch([[e*x+q*r*1.5,.2,z+f*r*1.5],[e*x+q*r*1.35,.7,z+f*r*1.35],[e*x+q*r*1.1,1.08,z+f*r*1.1]],.012,.008,6))}
    for(const z of [-.24,.2]){twigs.push(branch([[e*1.24,.5,z],[e*1.32,.86,z],[e*1.6,1.06,z],[e*2.1,1.14,z]],.03,.024,16),branch([[e*1.24,.72,z],[e*1.4,1,z],[e*1.75,1.14,z]],.016,.012,12));ogee(e*.81,.72,.66,.44,z,.022)}
    vines(e*.81-.33,e*.81+.33,.98,1.14,.2,9+e,twigs,leaves,.01)
  }
  for(const z of [-.24,.2])ogee(0,.76,.66,.44,z,.022);vines(-.36,.36,.98,1.14,.2,5,twigs,leaves,.01)
  add(many(kneeler,lime,[[-.8,.12,0,-8,1.02]]),many(flipped(kneeler),lime,[[.8,.12,0,8,1.02]]),many(crucifix,lime,[[0,.12,0,0,.98]]))
  beams.push(bare(new T.CylinderGeometry(.045,.05,.8,14).translate(-.56,.52,.1)));beam(-.63,-.49,.12,.18,.03,.17);beam(-.62,-.5,.88,.93,.04,.16);beam(.55,.6,.12,1.02,.08,.12);beam(.4,.75,.8,.85,.08,.12)
  // The shrine: a stepped case, open in front, with nine windows of bull's-eye glass behind.
  for(const [y0,y1,out] of [[1.13,1.17,0],[1.17,1.24,.05],[1.24,1.3,.02]])beam(-2.06-out,2.06+out,y0,y1,-.36-out,.33+out)
  beam(-SIDE-.06,SIDE+.06,1.3,FLOOR,-.42,.34)
  for(const e of [-1,1]){
    const f=(a,b,...r)=>beam(Math.min(e*a,e*b),Math.max(e*a,e*b),...r)
    f(SIDE-.03,SIDE+.05,FLOOR,LOW,-.42,.3);f(MID,MID+.07,LOW-.1,TOP,-.42,.24);f(MID,SIDE+.05,LOW-.04,LOW,-.42,.3)
    for(const [y,o] of [[0,.03],[.035,.07],[.07,.1]]){f(MID+.05,SIDE+.05+o,LOW+y,LOW+y+.036,-.42,.3+o);f(0,MID+.08+o,TOP+y,TOP+y+.036,-.42,.26+o)}
    for(const z of [.22,-.3])twigs.push(branch([[e*MID,FLOOR+1.2,z],[e*MID,2.9,z],[e*MID,LOW,z]],.03,.026,4),branch([[e*(SIDE-.05),FLOOR,z],[e*(SIDE-.05),2.6,z],[e*(SIDE-.05),LOW,z]],.026,.026,4))
    ogee(e*(MID+SIDE)/2,SIDE-MID-.06,2.72,.62,.2,.026);vines(...[e*(MID+.03),e*(SIDE-.06)].sort((a,b)=>a-b),3.24,3.74,.2,31+e)
    leaves.push([e*MID,2.74,.24,0,.06])
  }
  ogee(0,MID*2-.06,2.72,.7,.2,.028);for(let i=0;i<3;i++)vines(-MID+.04,MID-.04,3.36+i*.36,3.74+i*.36,.18,77+i);for(const x of [-.25,0,.25])twigs.push(branch([[x,3.1+Math.abs(x),.22],[x,3.7,.24],[x,4.4,.2]],.02,.014,4))
  const wall=new T.Shape([[-SIDE,FLOOR],[SIDE,FLOOR],[SIDE,LOW],[MID,LOW],[MID,TOP],[-MID,TOP],[-MID,LOW],[-SIDE,LOW]].map(p=>new T.Vector2(...p))),panes=[]
  for(let bay=-1;bay<2;bay++)for(let i=-1;i<2;i++){
    const w=bay?.095:.12,x=bay?bay*.9+i*.235:i*.3,y=2.2,h=bay?.66:.78,a=[[x-w,y],[x-w,y+h],[x-w*.72,y+h+w*.95],[x,y+h+w*1.8],[x+w*.72,y+h+w*.95],[x+w,y+h],[x+w,y]].map(p=>new T.Vector2(...p));wall.holes.push(new T.Path(a));panes.push(new T.Shape(a))
    twigs.push(branch([[x-w,y+h,-.37],[x-w*.3,y+h+w*.4,-.37],[x,y+h-.02,-.37],[x+w*.3,y+h+w*.4,-.37],[x+w,y+h,-.37]],.008,.008,16))
  }
  beams.push(bare(new T.ExtrudeGeometry(wall,{depth:.05,bevelEnabled:false}).translate(0,0,-.42)))
  // Bull's-eye panes, drawn once and repeated.
  const sheet=new OffscreenCanvas(128,128),c=sheet.getContext('2d');c.fillStyle='#8f9b8d';c.fillRect(0,0,128,128)
  for(const [x,y] of [[64,64],[0,0],[128,0],[0,128],[128,128]]){const g=c.createRadialGradient(x,y,4,x,y,44);g.addColorStop(0,'#aebcab');g.addColorStop(.14,'#e6eee2');g.addColorStop(.7,'#c4d1c4');g.addColorStop(1,'#a3b2a5');c.fillStyle=g;c.beginPath();c.arc(x,y,44,0,7);c.fill();c.lineWidth=5;c.strokeStyle='#33352f';c.stroke()}
  const glass=new T.CanvasTexture(sheet);glass.wrapS=glass.wrapT=T.RepeatWrapping;glass.repeat.set(9,9);glass.colorSpace=T.SRGBColorSpace;glass.anisotropy=4
  const light=new T.MeshBasicMaterial({map:glass,side:T.DoubleSide,color:'#b9b9ae'}),pane=new T.Mesh(new T.ShapeGeometry(panes),light);pane.position.z=-.4;add(pane)
  // The Last Supper: benches, the table, Christ to the left of the middle, Judas before all.
  for(const [x,w] of [[-.78,.42],[.72,.46]]){beam(x-w,x+w,FLOOR+.34,FLOOR+.385,.02,.22);for(const e of [-1,1])beam(x+e*w*.8-.025,x+e*w*.8+.025,FLOOR,FLOOR+.34,.05,.19)}
  beam(-1.1,1.1,FLOOR+.62,FLOOR+.66,-.24,.02);beam(-1.24,1.24,FLOOR,FLOOR+.3,-.38,-.12)
  const dish=bare(new T.LatheGeometry([[0,.012],[.06,.012],[.085,.03],[.09,.026],[.06,0],[0,0]].reverse().map(p=>new T.Vector2(...p)),18));add(many(dish,vine,[-.86,.24,.62].map(x=>[x,FLOOR+.66,-.04,0])))
  const sit=(g,x,z,up=0,turn=0,s=.96)=>add(many(g,lime,[[x,FLOOR+up,z,turn,s]]))
  sit(a1,-1.0,.1,0,4);sit(a2,-.58,.14,0,0,.94);sit(a5,.5,.12,0,0);sit(a6,.96,.1,0,-4)
  sit(a3,-1.04,-.17,.38,6,.92);sit(a4,-.76,-.2,.42,0,.92);sit(christ,-.38,-.14,.34,0,1);sit(flipped(a9),-.02,-.22,.36,0,.9);sit(a7,.28,-.18,.36,0,.94);sit(a8,.64,-.2,.42,0,.95);sit(a9,1.0,-.18,.38,-8,.92)
  sit(john,-.3,.02,.2,10,.9);sit(judas,-.06,.2,0,0,.98)
  // The wings, opened a little towards the visitor: Entry into Jerusalem and Mount of Olives.
  const wing=(e,from,seed,prophet)=>{
    const g=new T.Group(),parts=[],stems=[],buds=[],w=1.24,f=(a,b,...r)=>parts.push(block(Math.min(e*a,e*b),Math.max(e*a,e*b),...r)),low=1.33,high=3.78,tall=4.5
    f(0,w,low,high,-.05,0);f(w-.52,w,high,tall,-.05,0)
    for(const [a,b,y0,y1] of [[0,.1,low,high],[w-.1,w,low,tall],[0,w,low,low+.1],[0,w-.42,high-.08,high],[w-.52,w-.42,high-.08,tall],[w-.52,w,tall-.08,tall],[w-.52,w,high-.02,high+.06]]){f(a,b,y0,y1,-.05,.1);f(a+.025,b-.025,y0+.02,y1-.02,.1,.12)}
    f(-.01,w+.03,high,high+.03,-.06,.14);f(w-.55,w+.03,tall,tall+.035,-.06,.14)
    vines(...[e*.12,e*(w-.12)].sort((a,b)=>a-b),3.24,3.68,.06,seed,stems,buds,.012);vines(...[e*(w-.41),e*(w-.11)].sort((a,b)=>a-b),4.22,4.4,.06,seed+4,stems,buds,.009)
    g.add(solid(reliefWall(relief,{corner:[Math.min(e*.115,e*(w-.115)),1.44,.004],way:[1,0],long:1.01,high:1.78,rows:[0,1],from,to:from+.5,deep:.17,step:.0085}),carved),solid(merged(parts),oak),solid(merged(stems),vine),many(leaf,vine,buds),many(prophet,lime,[[e*(w-.26),high+.06,.02,0,.36]]))
    g.position.set(e*(SIDE+.05),0,.28);g.rotation.y=-e*.2;g.updateMatrixWorld();return g
  }
  add(wing(-1,0,51,a7),wing(1,.5,63,flipped(a1)))
  // The crown: two towers with Mary and Gabriel, the reliquary cross between them, Christ above.
  for(const e of [-1,1]){
    const x=e*.92
    for(const [a,b] of [[-.27,-.2],[.27,-.2],[-.27,.12],[.27,.12]]){pinnacle(x+a,b-.04,LOW+.1,b>0?6.5:6.9,.022);twigs.push(branch([[x+a,5.9,b-.04],[x+a*.9,6.3,b*.9-.04],[x+a*.35,6.75,b*.35-.04],[x+a*.2,7.3,b*.2-.04]],.02,.014,14))}
    for(const z of [-.24,.08])ogee(x,.54,5.8,.62,z,.022);for(const q of [-.27,.27])ogee(x+q,.32,5.8,.5,-.08,.018,Math.PI/2)
    beams.push(bare(new T.CylinderGeometry(.2,.1,.12,8).translate(x,4.32,-.06)),bare(new T.CylinderGeometry(.045,.07,.4,8).translate(x,4.08,-.06)),bare(new T.CylinderGeometry(.3,.26,.05,6).translate(x,5.94,-.08)))
    for(const [a,b] of [[-.12,0],[.12,0],[0,.1],[0,-.1]])pinnacle(x+a,b-.08,6.2,7.85-Math.abs(a)*2,.016);pinnacle(x,-.08,5.95,8.4,.026)
    for(const [a,b] of [[6.7,.18],[7.2,.14]])for(const q of [0,Math.PI/2])ogee(x,b*2,a,.26,-.08,.012,q)
    // Arches that fly to the middle.
    twigs.push(branch([[x-e*.1,7.0,-.08],[e*.62,7.45,-.08],[e*.4,7.55,-.08],[e*.2,8.1,-.08]],.022,.014,18),branch([[x,6.6,-.08],[e*.55,6.5,-.08],[e*.36,6.95,-.08]],.018,.014,12))
    // Scrolls on the shoulders of the shrine, with small blocks on their stems.
    const scroll=[[e*1.92,3.86,-.2],[e*1.86,4.12,-.2],[e*1.5,4.3,-.2],[e*1.28,4.66,-.2],[e*1.24,5.2,-.2],[e*1.42,5.6,-.2],[e*1.62,6.0,-.2],[e*1.6,6.5,-.2]];twigs.push(branch(scroll,.03,.012,40),branch([[e*1.36,4.44,-.2],[e*1.7,4.46,-.2],[e*1.8,4.28,-.2]],.018,.01,12),branch([[e*1.36,3.86,-.2],[e*1.5,4.12,-.2],[e*1.62,3.86,-.2]],.018,.016,12))
    twigs.push(branch([[e*1.62,3.86,-.2],[e*1.6,4.8,-.2],[e*1.62,5.9,-.2]],.013,.008,6));for(const y of [4.6,4.95,5.25,5.55])blocks.push([e*1.61,y,-.2,20,1]);blocks.push([e*1.3,5.4,-.2,0,1.2],[e*1.62,6.12,-.2,0,1],[e*1.28,4.72,-.2,0,1.2]);pinnacle(e*2.02,-.2,3.84,4.7,.016)
    for(const [z,to] of [[.1,7.6],[-.26,7.9]]){pinnacle(e*.38,z,TOP+.1,to,.026);twigs.push(branch([[e*.38,6.0,z],[e*.34,6.4,z*.8-.02],[e*.2,6.66,z*.4-.05]],.022,.016,10));pinnacle(e*.21,z*.6-.03,6.6,8.4,.02)}
    ogee(e*.38,.36,5.75,.5,-.08,.018,Math.PI/2);ogee(e*.21,.22,7.75,.3,-.08,.012,Math.PI/2)
  }
  for(const z of [-.26,.1])ogee(0,.76,5.72,.86,z,.028);for(const z of [-.19,.03]){ogee(0,.42,7.7,.6,z,.018);ogee(0,.3,8.05,.4,z,.012)}
  beams.push(bare(new T.CylinderGeometry(.3,.34,.05,8).translate(0,6.6,-.08)),bare(new T.CylinderGeometry(.15,.07,.16,8).translate(0,6.72,-.08)),bare(new T.CylinderGeometry(.24,.24,.04,8).translate(0,7.98,-.08)));pinnacle(0,-.08,8,9,.028)
  for(const [a,b] of [[-.1,0],[.1,0],[0,.09]])pinnacle(a,b-.08,8,8.6,.014)
  for(let x=-1.3;x<1.31;x+=.1)if(Math.abs(x)>MID+.12)leaves.push([x,LOW+.14,.36,0,.028])
  beam(-.32,.32,TOP+.1,TOP+.16,-.24,.16)
  add(many(mary,lime,[[-.92,4.46,-.06,6,.98]]),many(gabriel,lime,[[.92,4.46,-.06,-6,.98]]),many(sorrows,lime,[[0,6.9,-.08,0,.86]]),many(kneeler,lime,[[-.2,TOP+.16,-.02,10,.84]]),many(flipped(kneeler),lime,[[.2,TOP+.16,-.02,-10,.84]]))
  // The cross with the rock crystal.
  const rod=(r,h,x,y,z=0)=>bare(new T.CylinderGeometry(r,r,h,10).rotateZ(z).translate(x,y,.02))
  add(solid(merged([bare(new T.CylinderGeometry(.03,.09,.08,12).translate(0,TOP+.2,.02)),rod(.014,.95,0,5.15),rod(.013,.34,0,5.38,Math.PI/2),...[[-.18,5.38],[.18,5.38],[0,5.64]].map(([x,y])=>bare(new T.SphereGeometry(.032,12,8).translate(x,y,.02))),bare(new T.TorusGeometry(.05,.01,8,20).translate(0,5.38,.02))]),gold),solid(new T.SphereGeometry(.045,16,12).scale(1,1,.6).translate(0,5.38,.03),crystal))
  add(solid(merged(beams),oak),solid(merged(twigs),oak),many(leaf,oak,leaves),many(block(-.035,.035,-.012,.012,-.035,.035),oak,blocks))
  return {group,box:new T.Box3(new T.Vector3(-2.65,0,-.5),new T.Vector3(2.65,9.1,.65)),look:[-12,-4,1.04],level:'reconstructed',
    note:['The altar is about 9 m high. All other measures are read off photographs. Which scenes and figures stand where follows the original. The figures are carved anew and are not copies, and the order of the lesser apostles, the vines and the pinnacles are simplified. Pictures of the altar on its table and the inside of the reliquary are left out.',
      'Der Altar ist etwa 9 m hoch. Alle anderen Maße sind an Fotografien abgelesen. Welche Szenen und Figuren wo stehen, folgt dem Original. Die Figuren sind neu geformt und keine Kopien, und die Reihenfolge der übrigen Apostel, die Ranken und die Fialen sind vereinfacht. Der Altartisch und das Innere des Reliquienkreuzes fehlen.'],
    sources:[['Reichsstadt Rothenburg','https://www.rs-rothenburg.de/stjakob/Heilig_Blut_Altar/Heilig_Blut_Altar.html'],['Reliquarian','https://reliquarian.com/2013/03/02/the-altar-of-the-holy-blood/'],['The Camino History','https://the-camino-history.com/st-jakobskirche-der-heiligblut-altar/']],
    stops:[
      {name:['Judas in the middle','Judas in der Mitte'],text:['Not Christ but Judas stands in the middle, the purse in his hand. Christ turns to him from the left and offers him the bread.','Nicht Christus, sondern Judas steht in der Mitte, den Beutel in der Hand. Christus wendet sich ihm von links zu und reicht ihm das Brot.'],eye:[.7,2.5,4.4],at:[-.1,2.1,0]},
      {name:['The sleeping John','Der schlafende Johannes'],text:['John lies on the lap of Christ, half hidden by Judas. The figure of Judas can be taken out, and then John is seen.','Johannes liegt im Schoß Christi, halb von Judas verdeckt. Die Figur des Judas lässt sich herausnehmen, dann sieht man Johannes.'],eye:[-1.1,2.6,1.9],at:[-.32,2.05,0]},
      {name:['Glass behind the apostles','Glas hinter den Aposteln'],text:['Small windows of bull’s-eye glass open the back of the shrine. The light of the choir falls on the table from behind, and the wood was never painted.','Kleine Fenster aus Butzenscheiben öffnen die Rückwand des Schreins. Das Licht des Chores fällt von hinten auf den Tisch, und das Holz wurde nie bemalt.'],eye:[1.0,2.6,2.2],at:[.55,2.5,-.2]},
      {name:['Entry into Jerusalem','Einzug in Jerusalem'],text:['Christ rides on the donkey towards the gate, the disciples follow. A man lays his coat on the road, another has climbed a tree.','Christus reitet auf dem Esel zum Tor, die Jünger folgen. Ein Mann legt seinen Mantel auf den Weg, ein anderer ist auf einen Baum gestiegen.'],eye:[-1.4,2.45,4.6],at:[-1.96,2.4,.4]},
      {name:['Mount of Olives','Ölberg'],text:['Christ prays on the rock while Peter, James and John sleep below. Through the gate come the men who will arrest him.','Christus betet auf dem Felsen, während unten Petrus, Jakobus und Johannes schlafen. Durch das Tor kommen die Männer, die ihn gefangen nehmen.'],eye:[1.4,2.45,4.6],at:[1.96,2.4,.4]},
      {name:['The Holy Blood','Das Heilige Blut'],text:['Two angels hold the cross with the rock crystal. In it lies the relic for which the altar was made: a drop of the wine of the Mass, revered as the blood of Christ.','Zwei Engel halten das Kreuz mit dem Bergkristall. Darin liegt die Reliquie, für die der Altar gemacht wurde: ein Tropfen vom Wein der Messe, verehrt als Blut Christi.'],eye:[.35,5.1,2.5],at:[0,5.15,0]},
      {name:['Mary and Gabriel','Maria und Gabriel'],text:['High above the table the angel brings Mary the message. The slender posts and arches around them were made by the joiner Erhart Harscher from 1499 on.','Hoch über dem Tisch bringt der Engel Maria die Botschaft. Die schlanken Stäbe und Bögen um sie herum schuf der Schreiner Erhart Harscher ab 1499.'],eye:[.3,5.5,4.4],at:[0,5.3,0]},
      {name:['Man of Sorrows','Schmerzensmann'],text:['At the top Christ shows his wounds. From the last supper below to this figure the altar tells of the blood he gave.','Ganz oben zeigt Christus seine Wunden. Vom Abendmahl unten bis zu dieser Figur erzählt der Altar vom Blut, das er gab.'],eye:[-.6,7.2,2.8],at:[0,7.4,0]}],
    dispose(){group.traverse(o=>{o.geometry?.dispose();o.dispose?.()});for(const x of [oak,lime,vine,carved,crystal,gold,light,glass])x.dispose();relief.normals.image.close?.();relief.normals.dispose()}}
}
