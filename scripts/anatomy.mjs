// Makes the atlas of the human body in public/biology/body from the measured shapes of BodyParts3D 3.0:
//   npm install --no-save meshoptimizer
//   node scripts/anatomy.mjs FOLDER SKIN.stl      FOLDER holds parts_list_e.txt and stl/, SKIN.stl comes from scripts/anatomy_skin.py
// For each layer it writes LAYER.bin, packed by meshoptimizer, and into index.json where each part lies in it. Metres, y up, z to the front.
import {mkdirSync,readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {closed,layers,parts} from '../src/biology/anatomy.js'
import {female,male} from './anatomy_female.mjs'

const {MeshoptEncoder:pack,MeshoptSimplifier:simple}=createRequire(import.meta.url)(process.env.MESHOPT||'meshoptimizer')
await pack.ready;await simple.ready
const [folder,skin]=process.argv.slice(2),out='public/biology/body/'
// Names in BodyParts3D for each part, the first that fits wins. Left out: hair, the outer sexual organs (anatomy_female.mjs shapes them as a dissection), and what lies inside other parts.
const none=/penis|pubic hair|head hair|eyebrow|urethra|papillary|valve|labial|gingiva|central canal|interpeduncular|interosseous membrane|inguinal|taenia|great cardiac|trochlea/
const own={
  teeth:/tooth/,jaw:/^mandible/,hyoid:/^hyoid bone/,discs:/intervertebral disk/,neckspine:/cervical vertebra$|^atlas|^axis/,chestspine:/thoracic vertebra$/,backspine:/lumbar vertebra$/,sacrum:/^sacrum/,
  ribgristle:/costal cartilage/,ribs:/ rib$/,sternum:/sternum|xiphoid|manubrium/,clavicle:/clavicle/,scapula:/ scapula$/,humerus:/humerus/,forearm:/ (radius|ulna)$/,
  hand:/(capitate|hamate|lunate|scaphoid|trapezium|trapezoid|triquetral|pisiform)$|metacarpal bone|phalanx.*(finger|thumb)/,foot:/calcaneus$|cuboid|cuneiform|talus|navicular|metatarsal|sesamoid|phalanx.*toe/,
  hip:/hip bone/,femur:/femur$/,patella:/patella/,tibia:/ tibia$/,fibula:/ fibula$/,nosegristle:/nasal cartilages/,skull:/(frontal|parietal|temporal|occipital|sphenoid|nasal|lacrimal|palatine|zygomatic) bone$|maxilla|ethmoid|vomer|nasal concha/,
  chew:/masseter|temporalis|pterygoid/,scalp:/frontalis|occipitalis|epicranius|temporoparietalis/,face:/buccinator|corrugator|anguli oris|labii|septi nasi|mentalis|nasalis|orbicularis|procerus|risorius|zygomaticus|platysma/,
  neckturn:/sternocleidomastoid/,throat:/digastric|hyoid$|sternothyroid|scalenus|longus (capitis|colli)|capitis (anterior|lateralis)|intertransversarii|geniohyoid/,
  trapezius:/trapezius/,deltoid:/deltoid/,pectoral:/pectoral|subclavius/,serratus:/serratus anterior/,cuff:/infraspinatus|supraspinatus|subscapularis|teres minor/,shoulderdeep:/rhomboid|levator scapulae|teres major|serratus posterior/,latissimus:/latissimus/,
  biceps:/biceps brachii|coracobrachialis/,brachialis:/brachialis|brachioradialis/,triceps:/triceps|anconeus/,forearmflex:/flexor (carpi|digitorum (profundus|superficialis)|pollicis longus|retinaculum)|palmaris|pronator/,forearmext:/extensor (carpi|digiti minimi|digitorum$|indicis|pollicis)|supinator|abductor pollicis longus/,
  handmuscles:/pollicis|hand$/,diaphragm:/diaphragm/,intercostal:/intercostal|transversus thoracis|levatores costarum/,abs:/rectus abdominis|linea alba|pyramidalis/,oblique:/(external|internal) oblique|transversus abdominis/,
  erector:/iliocostalis|longissimus|spinalis|splenius|multifidus|rotator|capitis|intertransversarius|quadratus lumborum/,pelvicfloor:/coccygeus|puborectalis|levator ani|anal sphincter/,gluteus:/gluteus/,hipdeep:/gemellus|obturator|piriformis|quadratus femoris/,iliopsoas:/iliacus|psoas/,
  quadriceps:/rectus femoris|vastus/,sartorius:/sartorius/,adductors:/adductor (brevis|longus|magnus|minimus)|gracilis|pectineus/,hamstrings:/biceps femoris|semimembranosus|semitendinosus/,iliotibial:/iliotibial|tensor fasciae/,achilles:/calcaneal tendon|intermediate tendon/,calf:/gastrocnemius|soleus|plantaris/,
  shin:/tibialis anterior|extensor (digitorum|hallucis) longus|fibularis/,deepcalf:/tibialis posterior|flexor (digitorum|hallucis) longus|popliteus/,footmuscles:/hallucis|foot$|digitorum brevis|flexor accessorius|plantar ligament/,
  lungs:/lobe of.*lung/,airway:/trachea|bronchus/,larynx:/thyroid cartilage/,oesophagus:/esophagus/,stomach:/stomach/,liver:/^liver/,gallbladder:/gallbladder/,pancreas:/^pancreas/,smallbowel:/duodenum|jejunum|ileum/,colon:/colon|appendix|rectum/,spleen:/^spleen/,kidneys:/kidney/,adrenals:/adrenal/,bladder:/ureter|urinary bladder/,thymus:/thymus/,eyes:/eyeball/,ears:/^ear$/,
  testicles:/testis|epididymis/,ducts:/deferent duct/,vesicles:/seminal vesicle/,prostate:/prostate/,
  heart:/wall of heart/,coronary:/coronary|interventricular septal|cardiac vein|posterior veins/,aorta:/aorta/,lungarteries:/pulmonary artery/,lungveins:/pulmonary vein/,cava:/vena cava/,arteries:/artery/,veins:/vein/,
  callosum:/corpus callosum|commissure|septum pell|fornix/,hippocampus:/hippocampus|amygdala|parahippocampal/,ganglia:/caudate|putamen|globus/,thalamus:/thalamus|geniculate|pituitary|pineal|mammillary|habenula|tuber cin|lamina term/,ventricles:/ventricle|aqueduct/,cerebellum:/^cerebellum/,stem:/^pons|midbrain|medulla|colliculus/,opticnerve:/optic/,
  insula:/insula|cingulate|short gyrus/,temporal:/temporal gyrus|fusiform/,occipital:/occipital lobe/,parietal:/postcentral|parietal lobule|angular gyrus|supramarginal/,frontal:/precentral|frontal gyrus|orbital gyri/
}
// How far the simplified surface may lie from the measured one, in millimetres.
const loose={skin:.35,muscles:.6,bones:.3,organs:.25,male:.05,female:.08,blood:.25,brain:.25},finer={breasts:.12,outer:.08,hair:.5,longhair:.5,teeth:.15,hand:.2,foot:.25,skull:.25,heart:.15,coronary:.15,arteries:.2,veins:.2,larynx:.2,face:.35,ears:.15,hyoid:.15,intercostal:.9}

const words=new Map(readFileSync(folder+'/parts_list_e.txt','utf8').trim().split(/\r?\n/).slice(1).map(row=>row.split('\t')))
const hand={...female,...male},files=readdirSync(folder+'/stl').filter(f=>f.endsWith('.stl')),taken={},left=[]
for(const file of files){
  const name=(words.get(file.slice(0,-4))||'').replace(/, nsn$/,'').trim()
  if(name==='skin'||!name||none.test(name)&&!/gluteus/.test(name)||/costal cartilage/.test(name)&&['FMA4.stl','FMA8.stl'].includes(file))continue
  const id=Object.keys(own).find(id=>own[id].test(name.replace(/^set of /,'')))
  if(id)(taken[id]??=[]).push(folder+'/stl/'+file)
  else left.push(name)
}
console.log('Left out:',left.join('; '))
taken.skin=[skin,...taken.ears]
// Measured hair for the man, for the woman the shape of long hair with the same eyebrows.
const called=name=>folder+'/stl/'+[...words].find(([,own])=>own===name)[0]+'.stl'
taken.hair=[called('set of head hairs'),called('set of eyebrows')];taken.longhair=[called('set of eyebrows')]
/** The corners of an STL file, each once. */
function read(file){
  const b=readFileSync(file),n=b.readUInt32LE(80),at=new Map,points=[],index=new Uint32Array(n*3)
  for(let i=0,k=0;i<n;i++)for(let c=0;c<3;c++){
    const o=84+i*50+12+c*12,x=b.readFloatLE(o),y=b.readFloatLE(o+4),z=b.readFloatLE(o+8),key=x.toFixed(2)+y.toFixed(2)+z.toFixed(2)
    let j=at.get(key)
    if(j===undefined){at.set(key,j=points.length/3);points.push(x,z,-y)}
    index[k++]=j
  }
  return [new Float32Array(points),index.filter((_,i)=>{const t=i-i%3;return index[t]!==index[t+1]&&index[t+1]!==index[t+2]&&index[t]!==index[t+2]})]
}
/** Joins corners that lie at one place, so that light runs smoothly over them. */
function weld([points,corners]){
  const at=new Map,list=[],to=[]
  for(let i=0;i<points.length;i+=3){const key=[0,1,2].map(c=>Math.round(points[i+c]*50)).join();let j=at.get(key);if(j===undefined){at.set(key,j=list.length/3);list.push(points[i],points[i+1],points[i+2])}to.push(j)}
  const own=corners.map(i=>to[i]);return [new Float32Array(list),own.filter((_,i)=>{const t=i-i%3;return own[t]!==own[t+1]&&own[t+1]!==own[t+2]&&own[t]!==own[t+2]})]
}
/** Takes the steps of the 1.5 mm grid out of the skin: points move to the middle of their neighbours and a little back, so that nothing shrinks. */
function smooth([points,corners],times,gently=()=>1){
  const sum=new Float32Array(points.length),many=new Uint16Array(points.length/3);for(const i of corners)many[i]+=2
  const soft=Float32Array.from(many,(_,i)=>gently(points[i*3],points[i*3+1],points[i*3+2]))
  for(let t=0;t<times*2;t++){
    sum.fill(0);for(let k=0;k<corners.length;k+=3)for(let c=0;c<3;c++){const a=corners[k+c],b=corners[k+(c+1)%3],d=corners[k+(c+2)%3];for(let o=0;o<3;o++)sum[a*3+o]+=points[b*3+o]+points[d*3+o]}
    const by=t%2?-.508:.5;for(let i=0;i<many.length;i++)for(let o=0;o<3;o++)points[i*3+o]+=(sum[i*3+o]/many[i]-points[i*3+o])*by*soft[i]
  }
  return [points,corners]
}
/** Where the skin is smoothed fully: not at head, hands and feet, which are wrapped finely. */
const plain=(x,y)=>1-.95*Math.max(0,Math.min(1,Math.max((y-1440)/40,Math.min((850-y)/40,(Math.abs(x)-205)/12),(130-y)/40)))
/** The scalp under the measured hair, a little above the skin, so that no bald patch shows between the strands. */
function scalp(){
  const near=new Set,cell=8,key=(x,y,z)=>Math.round(x/cell)+','+Math.round(y/cell)+','+Math.round(z/cell),[hair]=read(taken.hair[0]),[points,corners]=smooth(read(skin),100,plain)
  for(let i=0;i<hair.length;i+=3)near.add(key(hair[i],hair[i+1],hair[i+2]))
  const under=i=>near.has(key(points[i*3],points[i*3+1],points[i*3+2])),own=[];for(let k=0;k<corners.length;k+=3)if(under(corners[k])&&under(corners[k+1])&&under(corners[k+2]))own.push(corners[k],corners[k+1],corners[k+2])
  const mid=[0,0,0],used=new Map,list=[];for(const i of own)if(!used.has(i)){used.set(i,list.length/3);for(let o=0;o<3;o++){list.push(points[i*3+o]);mid[o]+=points[i*3+o]}}
  const n=list.length/3;for(let i=0;i<list.length;i+=3){const d=[0,1,2].map(o=>list[i+o]-mid[o]/n),far=Math.hypot(...d);for(let o=0;o<3;o++)list[i+o]+=d[o]/far*2}
  return [new Float32Array(list),Uint32Array.from(own,i=>used.get(i))]
}
hand.hair=scalp
mkdirSync(out,{recursive:true})
const index={}
for(const {id:layer} of layers){
  const chunks=[],rows=[];let place=0,faces=0
  const add=bytes=>{const o=place;chunks.push(bytes);place+=bytes.length;const rest=(4-place%4)%4;if(rest){chunks.push(new Uint8Array(rest));place+=rest}return [o,bytes.length]}
  for(const {id} of parts.filter(p=>p.layer===layer)){
    if(!taken[id]&&!hand[id])throw Error('No shape for '+id)
    // The shapes of a part are thinned one by one, then joined.
    const all=[],tri=[]
    for(const [points,corners] of [...hand[id]?[closed[id]?weld(hand[id]()):hand[id]()]:[],...(taken[id]||[]).map(file=>file===skin?smooth(read(file),100,plain):read(file))]){
      // Face, hands and feet keep more than the rest of the skin. The points between the two stay where they are.
      const face=id==='skin'&&corners.length>1e6?corners.map((_,i)=>{const t=i-i%3,[x,y,z]=points.subarray(corners[t]*3,corners[t]*3+3);return y>1455&&z>90?1:y<850&&Math.abs(x)>215||y<110?2:0}):null
      const thin=(corners,error,...more)=>simple.simplify(corners,points,3,0,error,['ErrorAbsolute','Prune',...more])[0]
      const kept=face?[...thin(corners.filter((_,i)=>face[i]===1),.1,'LockBorder'),...thin(corners.filter((_,i)=>face[i]===2),.18,'LockBorder'),...thin(corners.filter((_,i)=>!face[i]),loose.skin,'LockBorder')]:thin(corners,finer[id]||loose[layer])
      const base=all.length/3;for(const v of points)all.push(v);for(const i of kept)tri.push(i+base)
    }
    const points=new Float32Array(all),corners=new Uint32Array(tri),[order,n]=pack.reorderMesh(corners,true,true),low=[1e9,1e9,1e9],high=[-1e9,-1e9,-1e9]
    if(n>65535)throw Error(id+' is too fine: '+n)
    const own=new Float32Array(n*3);order.forEach((to,from)=>{if(to!==0xffffffff)for(let c=0;c<3;c++){const v=points[from*3+c];own[to*3+c]=v;low[c]=Math.min(low[c],v);high[c]=Math.max(high[c],v)}})
    // A tenth of a millimetre is enough.
    const step=.1,q=new Uint16Array(n*4);for(let i=0;i<n;i++)for(let c=0;c<3;c++)q[i*4+c]=Math.round((own[i*3+c]-low[c])/step)
    rows.push([id,n,corners.length,...low.map(v=>+(v/1000).toFixed(4)),...add(pack.encodeVertexBuffer(new Uint8Array(q.buffer),n,8)),...add(pack.encodeIndexBuffer(new Uint8Array(corners.buffer),corners.length,4))])
    faces+=corners.length/3
  }
  writeFileSync(out+layer+'.bin',Buffer.concat(chunks));index[layer]=rows
  console.log(layer,faces,'triangles',Math.round(place/1024),'KB')
}
writeFileSync(out+'index.json',JSON.stringify(index))
