import * as T from 'three'
import {finish} from './seaLight.js'
import {landAir,castShadow,shadowMaterial} from './battleLand.js'
import {lean} from './battleGrowth.js'

// The troops of a land battle: small figures that march, ride, aim and wave. A man is one unit high here and looks along +x.
// Each corner knows the limb it belongs to, and where it goes when the man takes aim. The shader does the rest.
const BODY=0,LEFT=1,RIGHT=2,FLAG=4,FORE=5,HIND=6
const skin='#c99b78',hair='#3b2a1e',black='#26221f',wood='#6a4326',steel='#a9adb0',white='#e6e1d3',leather='#5a3f2a'
const COAT='coat',FOAM=7,fair=skin

function puppet(){
  const pos=[],nor=[],aim=[],col=[],limb=[],colour=new T.Color()
  const body={
    add(g,paint,part=BODY,taken){
      if(g.index)g=g.toNonIndexed()
      const p=g.attributes.position,n=g.attributes.normal,q=taken?.isBufferGeometry?taken.toNonIndexed().attributes.position:taken?p.clone().applyMatrix4(taken):p,own=paint===COAT||paint===FLAG
      if(!own)colour.set(paint)
      for(let i=0;i<p.count;i++){
        pos.push(p.getX(i),p.getY(i),p.getZ(i));aim.push(q.getX(i),q.getY(i),q.getZ(i));nor.push(n.getX(i),n.getY(i),n.getZ(i))
        col.push(...own?[1,1,1,1]:[colour.r,colour.g,colour.b,0]);limb.push(part)
      }
      return body
    },
    made(){
      const g=new T.InstancedBufferGeometry()
      for(const [name,list,size] of [['position',pos,3],['aAim',aim,3],['normal',nor,3],['aColour',col,4],['aLimb',limb,1]])g.setAttribute(name,new T.Float32BufferAttribute(list,size))
      return lean(g)
    }
  }
  return body
}
const box=(x,y,z,a,b,c)=>new T.BoxGeometry(a,b,c).translate(x,y,z)
/** A round bar between two points. */
function bar(from,to,r,end=r,sides=5){
  const a=new T.Vector3(...from),b=new T.Vector3(...to),d=b.clone().sub(a),g=new T.CylinderGeometry(end,r,d.length(),sides,1)
  return g.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())).setPosition(a.add(b).multiplyScalar(.5)))
}
const move=(x,y,z,tilt=0)=>new T.Matrix4().makeTranslation(x,y,z).multiply(new T.Matrix4().makeRotationZ(tilt))

// Of a man a few points high only the outline is left, and shadows need no more either.
const dome={shako:black,bearskin:black,bicorne:black,kepi:COAT,pickel:black,helmet:'#4d5136',stahlhelm:'#474d49',broad:'#4a3a2c',slouch:'#8a7a5e',turban:white,crest:steel,corinthian:'#b08d4a',tiara:'#b99a52',galea:'#a98a4c',fez:'#a8322b',beret:'#2f5a40',nasal:'#8f9496',bascinet:'#a4a9ac',hood:'#6d5137'}
const bladed=arms=>arms==='spear'||arms==='sword'||arms==='bow'
const rod=(from,to,r,end)=>{const a=new T.Vector3(...from),d=new T.Vector3(...to).sub(a),g=new T.CylinderGeometry(end??r,r,d.length(),3,1,true).translate(0,d.length()/2,0);return g.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())).setPosition(a))}
const trunkOf=(low,high,r,x=0)=>new T.CylinderGeometry(r*1.05,r,high-low,4,1,true).rotateY(Math.PI/4).scale(.85,1,1.3).translate(x,(low+high)/2,0)
const topOf=(y,x=0)=>new T.OctahedronGeometry(.08).scale(1,1.25,1).translate(x,y,0)
// Arms of the time before gunpowder. Each piece comes with its place on the march and the one it takes in the fight.
const turnedTo=(x,y,z,tilt,from)=>new T.Matrix4().makeTranslation(x,y,z).multiply(new T.Matrix4().makeRotationZ(tilt)).multiply(new T.Matrix4().makeTranslation(...from.map(v=>-v)))
/** round: of a hoplite, oval: of the legions, kite: of the 11th century. On the march it hangs at the left side. */
function shieldOf(kind,face,fine){
  const n=fine?14:6,outline=kind==='round'?Array.from({length:n},(_,i)=>[Math.cos(i*2*Math.PI/n)*.25,Math.sin(i*2*Math.PI/n)*.25]):kind==='oval'?Array.from({length:n},(_,i)=>[Math.cos(i*2*Math.PI/n)*.19,Math.sin(i*2*Math.PI/n)*.34]):[[0,-.42],[.1,-.18],[.17,.06],[.15,.2],[.07,.27],[-.07,.27],[-.15,.2],[-.17,.06],[-.1,-.18]]
  const g=new T.ShapeGeometry(new T.Shape(outline.map(p=>new T.Vector2(...p)))),p=g.attributes.position
  // Hollow towards the man
  for(let i=0;i<p.count;i++)p.setZ(i,-.9*(p.getX(i)**2+p.getY(i)**2*.25))
  g.computeVertexNormals()
  const front=g.clone().rotateY(Math.PI/2).translate(.24,.66,-.04)
  return [g.rotateY(Math.PI-.35).translate(.03,.62,-.2),face||COAT,BODY,front]
}
function weapon(arms,fine){
  const b=[],put=(from,to,r,end,paint,way)=>b.push([(fine===false?rod:bar)(from,to,r,end,4),paint,BODY,way])
  if(arms==='spear'){
    const way=turnedTo(.05,.84,.12,-1.62,[.1,1,.13])
    put([.1,.05,.13],[.1,2,.13],.013,.01,wood,way)
    if(fine!==false)put([.1,2,.13],[.1,2.16,.13],.024,.002,steel,way)
  }else if(arms==='sword'){
    const way=turnedTo(.3,.8,.1,-.95,[.08,.58,.13])
    put([.08,.56,.13],[-.02,1.1,.13],.02,.008,steel,way)
  }else{
    // The bow stands in the left hand, the right one draws the string to the ear.
    const curve=[[.02,-.62],[.13,-.34],[.17,0],[.13,.34],[.02,.62]],to=turnedTo(.33,.86,-.04,0,[.12,.62,-.15])
    for(let i=0;i<4;i++)put([curve[i][0]-.05,.62+curve[i][1],-.15],[curve[i+1][0]-.05,.62+curve[i+1][1],-.15],.013,.013,wood,to)
    if(fine!==false)for(const y of [-.62,.62])b.push([bar([-.03,.62+y,-.15],[-.03,.62,-.15],.004,.004,3),white,BODY,bar([.18,.86+y,-.04],[-.02,.88,.05],.004,.004,3)])
    b.push([(fine===false?rod:bar)([-.12,.5,-.05],[-.17,1.08,-.05],.03,.03,4),leather,BODY])
  }
  return b
}
function lanceOf(fine){
  const from=[.12,1.12,.16],way=turnedTo(.12,1.16,.16,-1.5,from)
  const list=[[(fine===false?rod:bar)([.12,.45,.16],[.12,2.55,.16],.016,.01,4),wood,BODY,way]]
  if(fine!==false)list.push([bar([.12,2.55,.16],[.12,2.72,.16],.026,.002,4),steel,BODY,way])
  return list
}
function outline({bare,head='shako',arms='musket',legs='#d9d3c2',tunic,shield,face,skin=fair}){
  const b=puppet()
  b.add(rod([0,.48,-.055],[0,0,-.055],.056,.05),legs,LEFT).add(rod([0,.48,.055],[0,0,.055],.056,.05),legs,RIGHT)
  b.add(trunkOf(.42,.82,.1),tunic||COAT).add(topOf(.88),skin).add(topOf(.98),dome[head])
  if(shield&&arms!=='bow')b.add(...shieldOf(shield,face,false))
  if(bladed(arms))for(const part of weapon(arms,false))b.add(...part)
  else if(arms==='pike')b.add(rod([.1,.02,.06],[.1,2.6,.06],.012),wood,BODY,move(-.35,.72,0,-1.35))
  else if(arms==='flag'){if(!bare)b.add(rod([.1,.1,.03],[.1,1.85,.03],.016),wood).add(new T.PlaneGeometry(.62,.46,3,1).translate(-.21,1.58,.03),FLAG,FLAG)}
  else b.add(rod([-.05,.5,.1],[-.33,1.55,.1],.02,.01),wood,BODY,rod([-.05,.76,.06],[.95,.82,.05],.02,.01))
  return b.made()
}
function mounted({head='shako',legs='#d9d3c2',horse='#5b3d28',tunic,lance,cuirass,skin=fair}){
  const b=puppet()
  for(const [x,z,part] of [[.36,-.1,FORE],[.36,.1,HIND],[-.4,-.1,HIND],[-.4,.1,FORE]])b.add(rod([x,.7,z],[x,0,z],.06,.03),horse,part)
  b.add(new T.OctahedronGeometry(.24).scale(2.4,1,.9).translate(-.02,.78,0),horse).add(rod([.36,.84,0],[.7,1.24,0],.13,.07),horse).add(rod([.62,1.24,0],[.9,1.06,0],.08,.045),horse)
  b.add(rod([-.04,1.02,-.16],[.1,.5,-.2],.06),legs).add(rod([-.04,1.02,.16],[.1,.5,.2],.06),legs)
  if(lance)for(const part of lanceOf(false))b.add(...part)
  b.add(trunkOf(1,1.4,.1,-.04),cuirass||tunic||COAT).add(topOf(1.46,-.03),skin).add(topOf(1.55,-.035),dome[head])
  return b.made()
}

function hat(b,kind,y=.93,x=0,fine=true){
  const n=fine?8:5,round=(r,h,at,paint,top=r)=>b.add(new T.CylinderGeometry(top,r,h,n).translate(x,y+at,0),paint)
  if(kind==='shako'){round(.062,.13,.075,black,.07);if(fine){b.add(box(x+.066,y+.03,0,.05,.012,.09),black);b.add(bar([x+.05,y+.14,0],[x+.05,y+.22,0],.014,.01),COAT);b.add(box(x+.066,y+.09,0,.012,.045,.045),'#c9a24a')}}
  else if(kind==='bearskin'){b.add(new T.SphereGeometry(.088,n,5).scale(1,1.35,1).translate(x,y+.1,0),black);if(fine)b.add(bar([x,y+.12,.08],[x,y+.25,.07],.014,.008),COAT)}
  else if(kind==='bicorne'){b.add(new T.SphereGeometry(.085,n,4,0,Math.PI*2,0,Math.PI/2).scale(.62,1.25,1.75).translate(x,y+.015,0),black);if(fine)b.add(box(x+.05,y+.06,0,.02,.05,.03),COAT)}
  else if(kind==='kepi'){round(.066,.06,.035,COAT,.056);if(fine)b.add(box(x+.075,y+.012,0,.055,.012,.09),black)}
  else if(kind==='pickel'){b.add(new T.SphereGeometry(.072,n,4,0,Math.PI*2,0,Math.PI/2).scale(1,1.1,1).translate(x,y,0),black);b.add(new T.ConeGeometry(.013,.075,4).translate(x,y+.11,0),'#c9a24a');if(fine){b.add(box(x+.07,y+.008,0,.04,.01,.09),black);b.add(box(x+.066,y+.04,0,.012,.035,.04),'#c9a24a')}}
  else if(kind==='helmet'){b.add(new T.SphereGeometry(.082,n,4,0,Math.PI*2,0,Math.PI/2).scale(1.08,1,1).translate(x,y-.01,0),'#4d5136')}
  else if(kind==='stahlhelm'){b.add(new T.SphereGeometry(.08,n,4,0,Math.PI*2,0,Math.PI/2).scale(1.1,1,1).translate(x,y-.005,0),'#474d49');round(.098,.03,-.015,'#474d49',.082)}
  else if(kind==='broad'){round(.12,.014,.012,'#4a3a2c');round(.062,.08,.055,'#4a3a2c',.05);if(fine)b.add(bar([x-.02,y+.05,.06],[x-.13,y+.09,.07],.02,.008),COAT)}
  else if(kind==='slouch'){round(.112,.014,.012,'#8a7a5e');round(.06,.07,.05,'#8a7a5e',.052)}
  else if(kind==='fez'){round(.062,.075,.055,dome.fez,.05);if(fine)b.add(bar([x-.01,y+.09,0],[x-.075,y+.03,.02],.006,.012,3),'#c9a24a')}
  else if(kind==='beret')b.add(new T.SphereGeometry(.088,n,5).scale(1.05,.42,1).rotateX(.18).translate(x-.012,y+.028,.008),dome.beret)
  else if(kind==='turban'){b.add(new T.SphereGeometry(.088,n,5).scale(1,.72,1).translate(x,y+.03,0),white);b.add(new T.SphereGeometry(.04,5,4).translate(x,y+.09,0),'#9a3328')}
  else if(kind==='corinthian'||kind==='galea'){
    const bronze=kind==='galea'?'#a98a4c':'#b08d4a',full=kind==='corinthian'
    b.add(new T.SphereGeometry(.076,n,5,0,Math.PI*2,0,Math.PI*(full?.62:.5)).scale(1.08,1.12,1).translate(x-.004,y-.01,0),bronze)
    if(full)b.add(new T.TorusGeometry(.085,.022,4,fine?8:5,Math.PI*.95).rotateZ(.35).translate(x-.01,y+.02,0),COAT)
    else if(fine){for(const z of [-.02,0,.02])b.add(bar([x,y+.07,z],[x-.03,y+.24,z*2],.011,.006,3),'#3a2a26');for(const z of [-.062,.062])b.add(box(x+.02,y-.045,z,.05,.07,.012),bronze)}
  }
  else if(kind==='tiara'){b.add(new T.SphereGeometry(.078,n,5).scale(1.05,1.15,1.05).translate(x-.012,y,0),'#b99a52');b.add(new T.SphereGeometry(.045,5,4).translate(x+.03,y+.08,0),'#b99a52')}
  else if(kind==='nasal'){b.add(new T.ConeGeometry(.08,.17,n).translate(x,y+.06,0),'#8f9496');b.add(new T.SphereGeometry(.07,n,5).translate(x-.012,y-.035,0),'#777c7e');if(fine)b.add(box(x+.078,y-.035,0,.012,.08,.018),'#8f9496')}
  else if(kind==='bascinet'){b.add(new T.SphereGeometry(.078,n,5).scale(1,1.25,1).translate(x-.006,y,0),'#a4a9ac');if(fine)b.add(new T.ConeGeometry(.05,.1,5).rotateZ(-Math.PI/2).translate(x+.08,y-.035,0),'#8d9295');b.add(new T.CylinderGeometry(.07,.1,.07,n,1,true).translate(x,y-.09,0),'#8d9295')}
  else if(kind==='hood')b.add(new T.SphereGeometry(.076,n,5).scale(1,1.05,1.02).translate(x-.02,y-.012,0),'#6d5137')
  else if(kind==='crest'){b.add(new T.SphereGeometry(.072,n,4,0,Math.PI*2,0,Math.PI/2).translate(x,y,0),steel);b.add(new T.TorusGeometry(.07,.022,4,6,Math.PI*.95).translate(x,y+.03,0),black)}
}
const long={musket:.86,rifle:.76,short:.62}
/** skirt: the tails of the coat, or the colour of a kilt. cuirass: of a rider, over the coat. */
/** arms: musket, rifle, short, pike, flag, spear, sword or bow. tunic: the cloth where it has not the colour of the army, face the same of the shield, arm of the sleeves. */
/** bare: the bearer of a flag without staff and cloth, which battleBanners.js draws. */
function man({bare,head='shako',arms='musket',legs='#d9d3c2',pack='#8a6a45',belts=white,trim='#d8b25a',epaulettes=false,skirt=true,fine=true,tunic,shield,face,arm:sleeve,boot=black,skin=fair}){
  const b=puppet(),cloth=tunic||COAT,kilt=typeof skirt==='string'&&skirt
  for(const [z,part] of [[-.055,LEFT],[.055,RIGHT]]){
    b.add(bar([0,.48,z],[.005,.09,z],.05,.036,fine?6:4),legs,part)
    b.add(box(.03,.03,z,.135,.06,.062),boot,part)
    if(fine)b.add(bar([.004,.2,z],[.004,.05,z],.043,.045,6),boot,part)
  }
  b.add(new T.CylinderGeometry(.088,.076,.33,fine?8:5).scale(.8,1,1.15).translate(0,.64,0),cloth)
  if(skirt)b.add(new T.CylinderGeometry(.078,.11,.14,fine?8:5,1,true).scale(.85,1,1.1).translate(-.012,.44,0),kilt||cloth)
  if(fine){
    b.add(new T.SphereGeometry(.058,8,6).scale(.95,1.15,.88).translate(.008,.89,0),skin)
    b.add(bar([0,.79,0],[0,.86,0],.034,.03,6),cloth)
    b.add(new T.SphereGeometry(.052,6,4,0,Math.PI*2,0,Math.PI/2).translate(-.012,.885,0),hair)
    b.add(new T.ConeGeometry(.012,.03,3).rotateZ(-1.2).translate(.066,.888,0),skin)
    b.add(new T.CylinderGeometry(.04,.043,.022,7,1,true).translate(0,.842,0),trim)
    if(epaulettes)for(const z of [-.115,.115])b.add(new T.CylinderGeometry(.034,.036,.02,6).scale(1.15,1,1).translate(0,.8,z),trim)
    // Buttons down the front, and the tails of the coat turned back
    b.add(box(.074,.66,0,.008,.24,.018),trim)
    if(skirt&&!kilt)for(const z of [-.045,.045])b.add(box(-.082,.41,z,.03,.15,.055),cloth)
    b.add(new T.CylinderGeometry(.084,.084,.026,8,1,true).scale(.84,1,1.14).translate(0,.5,0),belts||leather)
    if(belts){b.add(box(.012,.64,0,.15,.3,.024).applyMatrix4(new T.Matrix4().makeTranslation(0,.64,0).multiply(new T.Matrix4().makeRotationX(.62)).multiply(new T.Matrix4().makeTranslation(0,-.64,0))),belts);b.add(box(.012,.64,0,.148,.3,.024).applyMatrix4(new T.Matrix4().makeTranslation(0,.64,0).multiply(new T.Matrix4().makeRotationX(-.62)).multiply(new T.Matrix4().makeTranslation(0,-.64,0))),belts)}
    if(pack){b.add(box(-.115,.67,0,.085,.17,.17),pack);b.add(bar([-.115,.785,-.1],[-.115,.785,.1],.032,.032,6),'#8f8b80')}
  }else{
    b.add(new T.OctahedronGeometry(.066).translate(.005,.89,0),skin)
    if(pack)b.add(box(-.11,.67,0,.08,.2,.16),pack)
  }
  hat(b,head,.92,0,fine)
  const arm=(from,to)=>bar(from,to,.034,.026,fine?5:3)
  if(shield&&arms!=='bow')b.add(...shieldOf(shield,face,fine))
  if(bladed(arms)){
    const bow=arms==='bow',tone=sleeve||skin
    for(const part of weapon(arms,fine))b.add(...part)
    b.add(arm([0,.77,.1],[.09,.57,.12]),tone,BODY,arm([0,.77,.1],bow?[-.02,.88,.06]:arms==='sword'?[.28,.82,.1]:[.08,.84,.12]))
    b.add(arm([0,.77,-.1],bow?[.06,.6,-.14]:[.05,.58,-.15]),tone,BODY,arm([0,.77,-.1],bow?[.33,.86,-.04]:[.2,.66,-.06]))
  }else if(arms==='pike'){
    b.add(arm([0,.76,.1],[.09,.6,.09]),cloth).add(arm([0,.76,-.1],[.1,.74,.02]),cloth)
    b.add(bar([.1,.02,.06],[.1,2.5,.06],.011,.009,4),wood,BODY,move(-.35,.72,0,-1.35)).add(new T.ConeGeometry(.024,.12,4).translate(.1,2.55,.06),steel,BODY,move(-.35,.72,0,-1.35))
  }else if(arms==='flag'){
    b.add(arm([0,.76,.1],[.1,.62,.05]),cloth).add(arm([0,.76,-.1],[.1,.78,.0]),cloth)
    if(bare)return b.made()
    b.add(bar([.1,.1,.03],[.1,1.85,.03],.014,.011,5),wood)
    const banner=new T.PlaneGeometry(.62,.46,fine?8:4,2).translate(-.31,1.58,.03)
    b.add(banner.translate(.1,0,0),FLAG,FLAG)
  }else{
    // Shouldered on the march; the same piece levelled when he fires
    const l=long[arms],piece=[[bar([-.05,.5,.1],[-.1,.74,.1],.022,.02,4),wood],[bar([-.1,.74,.1],[-.1-.22*l,.74+l*.72,.1],.016,.011,fine?5:3),wood],[bar([-.095-.2*l,.74+l*.66,.1],[-.1-.33*l,.74+l*1.02,.1],.009,.006,4),steel]]
    const level=new T.Matrix4().makeTranslation(.1,.8,.045).multiply(new T.Matrix4().makeRotationZ(-1.87)).multiply(new T.Matrix4().makeTranslation(.09,-.66,-.1))
    for(const [g,paint] of piece)b.add(g,paint,BODY,level)
    b.add(arm([0,.77,.1],[-.03,.56,.12]),cloth,BODY,arm([0,.77,.1],[.14,.76,.05])).add(arm([0,.77,-.1],[.03,.56,-.12]),cloth,BODY,arm([0,.77,-.1],[.34,.78,.03]))
    if(fine){
      const hand=(x,y,z)=>new T.OctahedronGeometry(.03,1).translate(x,y,z)
      b.add(hand(-.035,.54,.12),skin,BODY,hand(.16,.76,.045)).add(hand(.034,.54,-.12),skin,BODY,hand(.36,.785,.03))
      b.add(new T.CylinderGeometry(.031,.031,.03,6,1,true).translate(-.03,.575,.12),trim,BODY,new T.CylinderGeometry(.031,.031,.03,6,1,true).rotateZ(1.57).translate(.12,.76,.055)).add(new T.CylinderGeometry(.031,.031,.03,6,1,true).translate(.03,.575,-.12),trim,BODY,new T.CylinderGeometry(.031,.031,.03,6,1,true).rotateZ(1.57).translate(.32,.78,.03))
    }
  }
  return b.made()
}
function rider({head='shako',legs='#d9d3c2',horse='#5b3d28',trim='#d8b25a',belts=white,fine=true,sabre=true,tunic,lance,bard,cuirass,skin=fair}){
  const b=puppet(),cloth=tunic||COAT,n=fine?7:4
  for(const [x,z,part] of [[.36,-.1,FORE],[.36,.1,HIND],[-.4,-.1,HIND],[-.4,.1,FORE]]){
    b.add(bar([x,.66,z],[x+(x>0?.02:-.05),.36,z],.062,.036,fine?5:3),horse,part);b.add(bar([x+(x>0?.02:-.05),.36,z],[x,.05,z],.034,.028,fine?5:3),horse,part)
    if(fine)b.add(box(x+.012,.025,z,.09,.05,.066),black,part)
  }
  b.add(new T.SphereGeometry(.2,fine?9:6,fine?6:4).scale(2.55,1,.9).translate(-.02,.78,0),horse)
  b.add(bar([.36,.84,0],[.66,1.22,0],.135,.075,n),horse)
  b.add(bar([.62,1.24,0],[.88,1.08,0],.078,.045,n),horse)
  b.add(bar([-.5,.86,0],[-.66,.42,0],.05,.015,4),black)
  if(fine){b.add(box(.45,1.06,0,.06,.38,.03).applyMatrix4(new T.Matrix4().makeTranslation(-.06,.03,0)),black);b.add(new T.ConeGeometry(.022,.07,4).translate(.63,1.33,.035),horse);b.add(new T.ConeGeometry(.022,.07,4).translate(.63,1.33,-.035),horse)}
  // A deep chest and strong quarters
  if(fine){
    b.add(new T.SphereGeometry(.17,8,6).scale(1,1.12,.98).translate(.33,.8,0),horse).add(new T.SphereGeometry(.185,8,6).scale(1.05,1.05,1).translate(-.36,.82,0),horse)
    b.add(box(.86,1.085,0,.05,.07,.075),'#2a211b').add(bar([.72,1.24,-.05],[.8,1.05,-.05],.008,.008,3),black).add(bar([.72,1.24,.05],[.8,1.05,.05],.008,.008,3),black)
    b.add(bar([.82,1.08,.05],[.12,1.1,.05],.007,.007,3),black).add(bar([.82,1.08,-.05],[.12,1.1,-.05],.007,.007,3),black)
    b.add(box(-.05,.925,0,.48,.03,.41),trim).add(bar([-.27,1.02,-.17],[-.27,1.02,.17],.05,.05,7),COAT)
    b.add(new T.CylinderGeometry(.2,.2,.035,10,1,true).rotateZ(Math.PI/2).scale(1,1.01,.92).translate(.05,.78,0),leather)
    b.add(new T.SphereGeometry(.052,6,4,0,Math.PI*2,0,Math.PI/2).translate(-.05,1.455,0),hair).add(new T.CylinderGeometry(.045,.048,.022,7,1,true).translate(-.035,1.4,0),trim)
    if(belts)b.add(box(-.04,1.2,0,.15,.34,.024).applyMatrix4(new T.Matrix4().makeTranslation(0,1.2,0).multiply(new T.Matrix4().makeRotationX(.62)).multiply(new T.Matrix4().makeTranslation(0,-1.2,0))),belts)
    b.add(new T.OctahedronGeometry(.032,1).translate(.15,1.11,-.03),skin)
  }
  b.add(box(-.05,.95,0,.42,.05,.37),COAT)
  for(const z of [-.2,.2]){b.add(bar([-.03,1.02,z*.6],[.13,.78,z*1.08],.06,.05,fine?5:3),legs);b.add(bar([.13,.78,z*1.08],[.05,.5,z*1.1],.045,.034,fine?5:3),black);if(fine)b.add(box(.09,.485,z*1.1,.13,.045,.055),black)}
  b.add(new T.CylinderGeometry(.09,.078,.36,n).scale(.8,1,1.15).translate(-.04,1.2,0),cuirass||cloth)
  b.add(fine?new T.SphereGeometry(.058,8,6).scale(.95,1.15,.88).translate(-.03,1.46,0):new T.OctahedronGeometry(.066).translate(-.03,1.46,0),skin)
  hat(b,head,1.49,-.035,fine)
  b.add(bar([-.03,1.34,-.1],[.14,1.12,-.04],.034,.028,4),cloth)
  // The cloth over the horse of a knight
  if(bard)b.add(new T.CylinderGeometry(.24,.31,.42,fine?12:6,1,true).scale(2.1,1,.95).translate(-.02,.68,0),COAT)
  if(lance)for(const part of lanceOf(fine))b.add(...part)
  if(lance)b.add(bar([-.02,1.33,.11],[.12,1.12,.16],.034,.028,4),cloth)
  else if(sabre){
    const up=new T.Matrix4().makeTranslation(-.02,1.32,.11).multiply(new T.Matrix4().makeRotationZ(1.05)).multiply(new T.Matrix4().makeTranslation(.02,-1.32,-.11))
    b.add(bar([-.02,1.33,.11],[.13,1.14,.14],.034,.028,4),cloth,BODY,up);b.add(bar([.13,1.14,.14],[.1,1.62,.16],.011,.006,4),steel,BODY,up)
  }
  return b.made()
}
// An M4 Sherman: rounded nose, sloped front, wheels in pairs, a round turret with its gun, and the white star
function tank({fine=true}){
  const b=puppet(),paint=COAT,dark='#2b2a26',steel='#6a665c',plate=(points,deep,z=0)=>new T.ExtrudeGeometry(new T.Shape(points.map(p=>new T.Vector2(...p))),{depth:deep,bevelEnabled:false}).translate(0,0,z-deep/2)
  const track=[[-1.4,.36],[-1.16,.05],[1.08,.05],[1.42,.38],[1.36,.52],[1.2,.6],[-1.25,.6],[-1.38,.5]]
  for(const z of [-.5,.5]){
    b.add(plate(track,.22,z),dark)
    if(fine){
      // Links of the track, along the ground, up both ends and back above
      track.forEach((p,i)=>{const q=track[(i+1)%track.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.max(1,Math.round(l/.11)),a=Math.atan2(q[1]-p[1],q[0]-p[0]);for(let k=0;k<n;k++){const f=(k+.5)/n;b.add(new T.BoxGeometry(.05,.03,.235).rotateZ(a).translate(p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f,z),steel)}})
      const out=Math.sign(z)*.115
      for(const x of [-.85,0,.85]){
        for(const d of [-.17,.17])b.add(new T.CylinderGeometry(.125,.125,.04,12).rotateX(Math.PI/2).translate(x+d,.19,z+out),paint).add(new T.CylinderGeometry(.045,.045,.05,8).rotateX(Math.PI/2).translate(x+d,.19,z+out*1.1),dark)
        b.add(box(x,.35,z+out,.2,.16,.05),paint)
      }
      for(const x of [1.2,-1.2])b.add(new T.CylinderGeometry(.15,.15,.05,12).rotateX(Math.PI/2).translate(x,.38,z+out),paint)
    }
  }
  b.add(plate([[-1.38,.42],[1.18,.28],[1.4,.36],[1.46,.5],[1.36,.62],[.78,1.0],[-1.0,1.0],[-1.42,.78]],.8),paint)
  b.add(plate([[-1.38,.6],[1.32,.6],[.78,1.0],[-1.0,1.0],[-1.42,.78]],1.2),paint)
  b.add(new T.SphereGeometry(.47,fine?16:8,fine?8:4,0,Math.PI*2,0,Math.PI/2).scale(1.12,.86,.98).translate(.02,1.02,0),paint)
  b.add(new T.CylinderGeometry(.47,.45,.1,fine?16:8,1,true).scale(1.12,1,.98).translate(.02,1,0),paint)
  b.add(box(-.5,1.18,0,.3,.22,.46),paint)
  b.add(box(.5,1.2,0,.16,.27,.42),paint)
  b.add(bar([.5,1.21,0],[1.5,1.24,0],.055,.042,fine?9:5),paint)
  if(fine){
    b.add(bar([1.42,1.238,0],[1.5,1.24,0],.05,.05,9),paint).add(bar([1.46,1.239,0],[1.505,1.241,0],.032,.032,8),black)
    for(const [x,z] of [[-.1,.17],[.05,-.2]])b.add(new T.CylinderGeometry(.14,.15,.07,12).translate(x,1.41,z),paint).add(new T.CylinderGeometry(.115,.115,.01,12).translate(x,1.45,z),dark)
    b.add(bar([-.16,1.5,.17],[.32,1.56,.17],.02,.014,5),black)
    // Two hoods for driver and gunner, the machine gun in the bow, lamps, tools, stowage and the aerial
    for(const z of [-.3,.3])b.add(new T.SphereGeometry(.13,8,5,0,Math.PI*2,0,Math.PI/2).scale(1.1,.6,1).translate(.74,.96,z),paint)
    b.add(new T.SphereGeometry(.06,8,6).translate(1.06,.82,-.3),paint).add(bar([1.08,.82,-.3],[1.24,.84,-.3],.016,.012,5),black)
    for(const z of [-.45,.45])b.add(new T.SphereGeometry(.04,6,4).translate(1.2,.72,z),'#d9d3b8')
    b.add(box(-1.12,1.0,0,.34,.16,.8),'#6b6147').add(bar([-1.1,1.1,-.38],[-1.1,1.1,.38],.075,.075,7),'#8a8266').add(box(-.35,1.03,.5,.7,.03,.05),'#7a5a36')
    b.add(bar([-.42,1.3,-.2],[-.5,2.15,-.24],.009,.004,3),black)
    const star=new T.Shape(Array.from({length:10},(_,i)=>{const a=i*Math.PI/5+Math.PI/2,r=i%2?.055:.14;return new T.Vector2(Math.cos(a)*r,Math.sin(a)*r)}))
    for(const s of [-1,1])b.add(new T.ShapeGeometry(star).translate(-.25,.8,.606*s),'#e9e6da')
    b.add(new T.ShapeGeometry(star).scale(1.1,1.1,1).rotateX(-Math.PI/2).translate(.55,1.006,0),'#e9e6da')
  }
  return b.made()
}
// The boat of the first waves, LCVP: wooden sides, a steel ramp in front, the helmsman behind, foam along the hull
function boat({fine=true}){
  const b=puppet(),grey='#6f7873',light='#838c86',dark='#3f4643'
  const side=new T.Shape([[-1.6,-.06],[1.35,-.06],[1.66,.2],[1.7,.78],[1.45,.7],[-1.6,.6]].map(p=>new T.Vector2(...p)))
  for(const z of [-.55,.49])b.add(new T.ExtrudeGeometry(side,{depth:.06,bevelEnabled:false}).translate(0,0,z),grey)
  b.add(box(0,.1,0,3.1,.08,1),'#4f5753').add(box(-1.57,.28,0,.07,.62,1.02),grey)
  b.add(box(0,0,0,.06,.86,1).applyMatrix4(new T.Matrix4().makeTranslation(1.62,.4,0).multiply(new T.Matrix4().makeRotationZ(-.1))),light)
  if(fine){
    for(const y of [.18,.4,.62])b.add(box(1.665+(y-.4)*.1,y,0,.03,.035,.96),dark)
    for(const z of [-.6,.6])b.add(box(-.1,.6,z*.93,3,.045,.05),light)
    b.add(box(-1.18,.38,0,.62,.44,.62),'#59615c').add(box(-.86,.56,.32,.06,.36,.32),light)
    b.add(new T.TorusGeometry(.09,.014,4,10).rotateY(Math.PI/2).translate(-.8,.66,.32),dark)
    b.add(bar([-1.02,.5,.32],[-1.02,.8,.32],.075,.065,6),'#4a5568').add(new T.SphereGeometry(.05,6,4).translate(-1.01,.88,.32),skin).add(new T.SphereGeometry(.066,8,4,0,Math.PI*2,0,Math.PI/2).translate(-1.02,.885,.32),'#5d665f')
    b.add(bar([-1.5,.5,-.3],[-1.5,1.25,-.3],.012,.008,4),dark)
  }
  // Foam where the hull cuts the water
  for(const s of [-1,1])b.add(new T.PlaneGeometry(3.5,.2).rotateX(-Math.PI/2).applyMatrix4(new T.Matrix4().makeRotationY(s*.05)).translate(-.15,.07,s*.68),'#dfe8ea',FOAM)
  // Two thin trails behind the stern
  const trail=new T.Shape([[0,.2],[0,.62],[-1.5,.8],[-3.1,1.05],[-1.5,.52]].map(p=>new T.Vector2(...p)))
  for(const s of [-1,1])b.add(new T.ShapeGeometry(trail).scale(1,s,1).rotateX(-Math.PI/2).translate(-1.6,.065,0),'#a9bcc2',FOAM)
  for(let i=0;i<(fine?18:8);i++){
    const row=fine?3:2,x=-.45+Math.floor(i/row)*(fine?.33:.47),z=(i%row-(row-1)/2)*(fine?.29:.42)+(i%2)*.03
    b.add(new T.CylinderGeometry(.075,.09,.3,fine?6:4).translate(x,.44,z),COAT)
    b.add(new T.SphereGeometry(.08,fine?8:5,3,0,Math.PI*2,0,Math.PI/2).translate(x,.63,z),'#4d5136')
    if(fine)b.add(new T.SphereGeometry(.05,6,4).translate(x+.015,.62,z),skin).add(box(x-.09,.47,z,.07,.18,.13),'#7f7b5a').add(bar([x+.06,.36,z+.07],[x+.03,.78,z+.09],.012,.008,3),wood)
  }
  return b.made()
}
function warship({fine=true}){
  const b=puppet(),grey='#7d868b',dark='#5a6166',plan=new T.Shape([[-4.4,-.42],[-4.6,0],[-4.4,.42],[1.4,.56],[3.4,.34],[4.8,0],[3.4,-.34],[1.4,-.56]].map(p=>new T.Vector2(...p)))
  b.add(new T.ExtrudeGeometry(plan,{depth:.62,bevelEnabled:false}).rotateX(-Math.PI/2).translate(0,-.1,0),grey)
  b.add(box(.9,.75,0,1.3,.5,.6),grey);b.add(box(1.1,1.15,0,.6,.45,.46),grey);b.add(bar([.75,1.2,0],[.75,2.4,0],.05,.02,5),dark)
  for(const x of [-.4,-1.4])b.add(new T.CylinderGeometry(.19,.21,.8,8).scale(1.35,1,1).translate(x,.95,0),dark)
  b.add(box(-2.1,.68,0,.9,.36,.55),grey)
  for(const [x,y,s] of [[2.9,.62,1],[2.1,.9,1],[-3,.62,-1],[-3.7,.6,-1]]){b.add(new T.CylinderGeometry(.2,.24,.22,fine?8:5).scale(1.2,1,1).translate(x,y+.02,0),grey);for(const z of fine?[-.07,.07]:[0])b.add(bar([x+.15*s,y+.06,z],[x+.85*s,y+.16,z],.03,.022,5),dark)}
  if(fine){b.add(bar([-2,.8,0],[-2,2.1,0],.045,.02,5),dark);for(const y of [1.7,2.1])b.add(box(.75,y,0,.05,.03,.7),dark);b.add(box(.75,1.95,0,.16,.12,.24),grey);for(const x of [-.4,-1.4])b.add(new T.CylinderGeometry(.2,.2,.06,8).scale(1.4,1,1).translate(x,1.36,0),black);for(const z of [-.44,.44])for(const x of [-1,-1.8,.2])b.add(box(x,.6,z,.5,.12,.1),'#8d969a');b.add(new T.PlaneGeometry(10.6,.34).rotateX(-Math.PI/2).translate(-.6,.075,.58),'#dfe8ea').add(new T.PlaneGeometry(10.6,.34).rotateX(-Math.PI/2).translate(-.6,.075,-.58),'#dfe8ea')}
  return b.made()
}

const vertex=`
attribute vec3 aAim;attribute vec4 aColour;attribute float aLimb;
attribute vec4 iAt,iPose;attribute vec3 iTint;
${landAir}${castShadow}
uniform float uBuoy;
vec3 posed(out float ground,out vec2 turned){
  // iAt: x, z, way he looks, height of a man. iPose: step, pace, aim, own number.
  float pace=iPose.y,seed=iPose.w;
  vec3 p=mix(position,aAim,iPose.z);
  if(aLimb==1.||aLimb==2.){
    float a=sin(iPose.x+(aLimb==2.?3.14159:0.))*.62*pace,k=p.y-.48;
    p=vec3(p.x+sin(a)*k,.48+cos(a)*k,p.z);
  }else if(aLimb==5.||aLimb==6.){
    float a=sin(iPose.x*1.15+(aLimb==6.?2.1:0.)+(p.x>0.?.6:0.))*.66*pace,k=p.y-.68,x=p.x>0.?.36:-.4;
    p=vec3(x+(p.x-x)+sin(a)*k,.68+cos(a)*k,p.z);
  }else if(aLimb==4.){
    float k=.1-p.x;
    p.z+=k*(.16*sin(k*9.-uTime*5.+seed*9.)+.1*sin(k*17.-uTime*7.3+p.y*3.));
    p.y-=k*k*.16;
  }
  p.y+=abs(sin(iPose.x))*.035*pace;
  p.x+=(p.y*.055)*pace;
  // Men are not all of one height, and never stand quite still.
  p*=.94+.12*fract(seed*7.7);
  p.x+=sin(uTime*(.7+seed)+seed*40.)*.012*p.y*(1.-uBuoy);
  float c=cos(iAt.z),s=sin(iAt.z);
  ground=landAt(iAt.xy).x;
  if(uBuoy>.5){float w=sin(uTime*1.3+seed*20.)*.05;p.y+=sin(uTime*1.1+seed*30.)*.05+p.x*w*.6-.06;p.y+=p.z*sin(uTime*.9+seed*11.)*.05;}
  turned=vec2(c,s);
  return vec3(c*p.x-s*p.z,p.y,s*p.x+c*p.z)*iAt.w+vec3(iAt.x,ground,iAt.y);
}
`
const most=2200
/**
 * @param dress for each army {foot, horse, legs, coat, arms, pikes, trim, epaulettes, tunic, shield, face, arm, boot, lance, bard, flags, cuirass, skin, room: the most figures}, bow holds what is different for its archers
 * @param kinds what is needed: a set of foot, bow, pike, flag, horse, tank, boat, ship
 */
export function troops(scene,uniforms,{colours,dress,kinds,phone,bare}){
  const shared={...uniforms},made=[],bins={}
  const materials=buoy=>{
    const own={...shared,uBuoy:{value:buoy}}
    const look=new T.ShaderMaterial({uniforms:own,side:T.DoubleSide,vertexShader:`${vertex}
varying vec3 vC,vAdd;varying float vKeep;
void main(){
  float ground;vec2 r;vec3 p=posed(ground,r);
  vec3 n=normalize(vec3(r.x*normal.x-r.y*normal.z,normal.y,r.y*normal.x+r.x*normal.z));
  float shade=cloudShade(iAt.xy)*(.62+.38*smoothstep(0.,.5,position.y));
  vC=litBy(mix(aColour.rgb,iTint,aColour.a)*(.86+.28*fract(iPose.w*31.7)),n,shade)*(.8+.2*shade);
  vKeep=airTo(p,landAt(iAt.xy).y,p.y-ground,vAdd);
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`,fragmentShader:`varying vec3 vC,vAdd;varying float vKeep;
void main(){gl_FragColor=vec4(vC*vKeep+vAdd,1.);
${finish}}`})
    const dark=shadowMaterial(own,`${vertex}void main(){float g;vec2 r;vec3 p=laidDown(posed(g,r),g);gl_Position=aLimb==${FOAM}.?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(p,1.);}`)
    made.push(look,dark)
    return [look,dark]
  }
  const ashore=materials(0),afloat=materials(1),tints=colours.map(c=>new T.Color(c)),coats=dress.map(d=>d.coat?.map(c=>new T.Color(c)))
  function bin(key,build,pair,room){
    const levels=[0,1,2].map(level=>{
      const g=build(level),at=new T.InstancedBufferAttribute(new Float32Array(room*4),4),pose=new T.InstancedBufferAttribute(new Float32Array(room*4),4),tint=new T.InstancedBufferAttribute(new Float32Array(room*3),3)
      for(const [name,a] of [['iAt',at],['iPose',pose],['iTint',tint]]){a.setUsage(T.DynamicDrawUsage);g.setAttribute(name,a)}
      // The shadow of a light figure is that of its outline.
      const under=lean(level===1?build(2):g,true)
      for(const [name,a] of [['iAt',at],['iPose',pose]])under.setAttribute(name,a)
      made.push(under)
      const meshes=pair.map((m,i)=>new T.Mesh(i?under:g,m))
      meshes.forEach((m,i)=>{m.frustumCulled=false;m.renderOrder=i;scene.add(m)})
      made.push(g)
      return {g,under,at,pose,tint,meshes,n:0,room}
    })
    bins[key]=levels
  }
  const figure=how=>level=>level===2?outline(how):man({...how,fine:!level})
  colours.forEach((_,a)=>{
    const d=dress[a]||dress[0],room=d.room||most
    const old={skin:d.skin,tunic:d.tunic,face:d.face,arm:d.arm,boot:d.boot}
    if(kinds.has('bow'+a)){const own={...d,...d.bow};bin('bow'+a,figure({skin:own.skin,head:own.foot,arms:'bow',legs:own.legs,belts:null,pack:null,trim:own.trim,tunic:own.tunic,arm:own.arm,boot:own.boot}),ashore,room)}
    if(kinds.has('foot'+a)){
      bin('foot'+a,figure({...old,shield:d.shield,head:d.foot,arms:d.arms,legs:d.legs,belts:d.belts,pack:d.pack,skirt:d.skirt,trim:d.trim,epaulettes:d.epaulettes}),ashore,room)
      if(d.flags!==false)bin('flag'+a,figure({...old,bare,head:d.foot,arms:'flag',legs:d.legs,belts:d.belts,pack:d.pack,skirt:d.skirt,trim:d.trim,epaulettes:d.epaulettes}),ashore,60)
      if(d.pikes)bin('pike'+a,figure({head:d.foot,arms:'pike',legs:d.legs,belts:null,pack:null,skirt:true}),ashore,room)
    }
    if(kinds.has('horse'+a))for(const [i,colour] of ['#5a3b26','#3a2a20','#7a6450'].entries())bin('horse'+a+i,level=>level===2?mounted({head:d.horse||d.foot,legs:d.legs,horse:colour,tunic:d.tunic,lance:d.lance,cuirass:d.cuirass,skin:d.skin}):rider({cuirass:d.cuirass,skin:d.skin,tunic:d.tunic,lance:d.lance,bard:d.bard,head:d.horse||d.foot,legs:d.legs,trim:d.trim,belts:d.belts,horse:colour,fine:!level}),ashore,400)
  })
  if(kinds.has('tank'))bin('tank',level=>tank({fine:!level}),ashore,200)
  if(kinds.has('boat'))bin('boat',level=>boat({fine:!level}),afloat,300)
  if(kinds.has('ship'))bin('ship',level=>warship({fine:!level}),afloat,40)
  return {
    /** The figures at three levels, which the Apple TV app draws itself, see src/tv/fields.js. */
    bins,
    begin(){for(const k in bins)for(const l of bins[k])l.n=0},
    /** One figure. level 0 draws every strap, 1 what shows from afar, 2 an outline. */
    put(kind,level,army,x,z,yaw,size,step,pace,aim,seed){
      const l=bins[kind]?.[level]
      if(!l||l.n>=l.room)return
      const i=l.n++,c=coats[army]?.[Math.floor(seed*97)%coats[army].length]
      l.at.setXYZW(i,x,z,yaw,size);l.pose.setXYZW(i,step,pace,aim,seed)
      const tint=c||tints[army]
      l.tint.setXYZ(i,tint.r,tint.g,tint.b)
    },
    end(shadows=true){
      for(const k in bins)for(const l of bins[k]){
        l.g.instanceCount=l.under.instanceCount=l.n
        l.meshes.forEach((m,i)=>{m.visible=l.n>0&&(!i||shadows)})
        if(l.n)for(const a of [l.at,l.pose,l.tint]){a.clearUpdateRanges();a.addUpdateRange(0,l.n*a.itemSize);a.needsUpdate=true}
      }
    },
    dispose(){for(const x of made)x.dispose()}
  }
}
