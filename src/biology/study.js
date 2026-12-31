// Latin names use anatomical terminology. Grouped meshes have descriptive
// labels where they combine several structures (FIPAT, Terminologia Anatomica).
export const latin={
  skin:'Cutis',hair:'Capilli',longhair:'Capilli',outer:'Organa genitalia masculina externa',
  skull:'Cranium',jaw:'Mandibula',teeth:'Dentes',hyoid:'Os hyoideum',neckspine:'Vertebrae cervicales',chestspine:'Vertebrae thoracicae',
  backspine:'Vertebrae lumbales',sacrum:'Os sacrum',discs:'Disci intervertebrales',ribs:'Costae',ribgristle:'Cartilagines costales',
  sternum:'Sternum',clavicle:'Clavicula',scapula:'Scapula',humerus:'Humerus',forearm:'Radius et ulna',hand:'Ossa manus',hip:'Os coxae',
  femur:'Femur',patella:'Patella',tibia:'Tibia',fibula:'Fibula',foot:'Ossa pedis',nosegristle:'Cartilagines nasi',
  breasts:'Mammae',face:'Musculi faciei',scalp:'Musculi epicranii',chew:'Musculi masticatorii',neckturn:'Musculus sternocleidomastoideus',
  throat:'Musculi colli',trapezius:'Musculus trapezius',deltoid:'Musculus deltoideus',pectoral:'Musculus pectoralis major',
  serratus:'Musculus serratus anterior',cuff:'Musculi rotatores humeri',shoulderdeep:'Musculi scapulae',latissimus:'Musculus latissimus dorsi',
  biceps:'Musculus biceps brachii',brachialis:'Musculus brachialis',triceps:'Musculus triceps brachii',forearmflex:'Musculi flexores antebrachii',
  forearmext:'Musculi extensores antebrachii',handmuscles:'Musculi manus',abs:'Musculus rectus abdominis',oblique:'Musculi obliqui abdominis',
  intercostal:'Musculi intercostales',diaphragm:'Diaphragma',erector:'Musculus erector spinae',iliopsoas:'Musculus iliopsoas',
  pelvicfloor:'Diaphragma pelvis',gluteus:'Musculi glutei',hipdeep:'Musculi profundi coxae',quadriceps:'Musculus quadriceps femoris',
  sartorius:'Musculus sartorius',adductors:'Musculi adductores femoris',hamstrings:'Musculi ischiocrurales',iliotibial:'Tractus iliotibialis',
  calf:'Musculus triceps surae',achilles:'Tendo calcaneus',shin:'Musculi anteriores cruris',deepcalf:'Musculi profundi cruris',footmuscles:'Musculi pedis',
  lungs:'Pulmones',airway:'Trachea et bronchi',larynx:'Larynx',oesophagus:'Oesophagus',stomach:'Gaster',liver:'Hepar',gallbladder:'Vesica biliaris',
  pancreas:'Pancreas',smallbowel:'Intestinum tenue',colon:'Intestinum crassum',spleen:'Splen',kidneys:'Renes',adrenals:'Glandulae suprarenales',
  bladder:'Ureteres et vesica urinaria',thymus:'Thymus',eyes:'Oculi',ears:'Aures',womb:'Uterus et tubae uterinae',ovaries:'Ovaria',
  vagina:'Vagina',clitoris:'Clitoris',testicles:'Testes et epididymides',ducts:'Ductus deferentes',vesicles:'Glandulae vesiculosae',
  prostate:'Prostata',penis:'Penis',heart:'Cor',coronary:'Vasa coronaria',aorta:'Aorta',arteries:'Arteriae',cava:'Venae cavae',
  veins:'Venae',lungarteries:'Arteriae pulmonales',lungveins:'Venae pulmonales',frontal:'Lobus frontalis',parietal:'Lobus parietalis',
  temporal:'Lobus temporalis',occipital:'Lobus occipitalis',insula:'Insula et gyrus cinguli',callosum:'Corpus callosum',
  hippocampus:'Hippocampus et amygdala',ganglia:'Nuclei basales',thalamus:'Thalamus et hypothalamus',ventricles:'Ventriculi cerebri',
  cerebellum:'Cerebellum',stem:'Truncus encephali',opticnerve:'Nervi optici'
}
export const sections=[['off','No cut','Kein Schnitt'],['sagittal','Sagittal','Sagittal'],['coronal','Coronal','Frontal'],['axial','Transverse','Transversal']]
export const palettes=[['natural','Natural','Natürlich'],['clinical','Clinical illustration','Klinische Illustration'],['study','Teaching colours','Lernfarben']]
export const cycles=[['rest','At rest','In Ruhe'],['blood','Circulation','Kreislauf'],['air','Respiration','Atmung'],['food','Digestion','Verdauung'],['pause','Pause','Pause']]
export const stages={
  blood:['heart','lungarteries','lungveins','heart','aorta','arteries','veins','cava'],
  air:['larynx','airway','lungs','diaphragm','lungs','airway'],
  food:['oesophagus','stomach','smallbowel','colon']
}
export const lesson=(mode,time)=>{
  const path=stages[mode]
  if(!path)return null
  const p=time/(mode==='blood'?.85:mode==='air'?1:1.75)%path.length
  return {id:path[Math.floor(p)],amount:Math.sin(Math.PI*(p%1))**2}
}
export const lessonLayers={blood:['blood'],air:['organs','muscles'],food:['organs']}
export const clinical={skin:'#d7c3b0',bones:'#f8ecd0',muscles:'#ae5048',blood:'#d95047',brain:'#d6bbb2',organs:'#c4917d',female:'#b78f9c',male:'#8498ab'}
const tones=['#3ebcb0','#df7f52','#ae8fe5','#6da3e5','#d7ad51','#85bc5b','#cc74a7']
const vessels={arteries:'#ef473e',aorta:'#ef473e',lungveins:'#ef473e',veins:'#368ce6',cava:'#368ce6',lungarteries:'#368ce6',coronary:'#bd302d',heart:'#db574d'}
export function studyColour(mode,id,layer,original){
  if(mode==='natural')return original
  return vessels[id]||(mode==='clinical'?clinical[layer]:tones[(Array.from(id).reduce((h,ch)=>h*31+ch.charCodeAt(0)|0,0)>>>0)%tones.length])
}
// Plane offsets in metres, measured in the atlas coordinate system. The first
// two planes bisect the trunk at 50%, the third scans from feet to crown.
export function section(plane,percent){
  const u=percent/100
  if(plane==='sagittal')return {axis:0,d:(u-.5)*.66,angle:90,elevation:0}
  if(plane==='coronal')return {axis:2,d:.096+(u-.5)*.3,angle:0,elevation:0}
  if(plane==='axial')return {axis:1,d:1.65*u,angle:0,elevation:87}
}
const arm=new Set(['skin','biceps','brachialis','triceps','forearmflex','forearmext','forearm','hand','handmuscles'])
const leg=new Set(['skin','patella','tibia','fibula','foot','calf','achilles','shin','deepcalf','footmuscles','quadriceps','hamstrings','adductors','sartorius','iliotibial'])
// Signed radians. Negative denotes the rigid distal bones. Above 3 denotes
// the flexors whose bellies thicken as they shorten. Also read by TV/Sea.metal.
export function flexion(id,elbow,knee){
  const a=arm.has(id)?elbow*Math.PI/180:0,b=leg.has(id)?knee*Math.PI/180:0
  return [['forearm','hand','handmuscles'].includes(id)?-a:a&&['biceps','brachialis'].includes(id)?3+a:a,
    ['tibia','fibula','foot','footmuscles','shin','deepcalf','achilles'].includes(id)?-b:b&&id==='hamstrings'?3+b:id==='patella'?b*.52:b]
}
const ramp=(a,b,x)=>{
  const t=Math.max(0,Math.min(1,(x-a)/(b-a)))
  return t*t*(3-2*t)
}
// Rigid forearm and lower leg. Feather soft tissue across the measured
// elbow and knee centres. Always work from the neutral pose, never accumulate.
const neutral=new WeakMap()
export function pose(g,id,elbow,knee){
  const [a,b]=flexion(id,elbow,knee),at=g.attributes.position
  let base=neutral.get(g)
  if(!a&&!b&&!base)return
  if(!base){base=at.array.slice();neutral.set(g,base)}
  const data=at.array
  for(let i=0;i<base.length;i+=3){
    const x=base[i],y=base[i+1],z=base[i+2]
    let angle=0,py=0,pz=0,dz=0
    if(a&&Math.abs(x)>.153&&y>.636){
      const blend=a<0?1:ramp(.153,.183,Math.abs(x))*ramp(1.094,1.008,y)
      angle=-blend*(a>3?a-3:Math.abs(a));py=1.052;pz=.065
      if(a>3)dz=.014*Math.sin(a-3)*ramp(1.058,1.17,y)*ramp(1.32,1.19,y)
    }else if(b){
      angle=(b<0?1:ramp(.466,.352,y))*(b>3?b-3:Math.abs(b));py=.407;pz=.068
      if(b>3)dz=-.012*Math.sin(b-3)*ramp(.42,.54,y)*ramp(.75,.59,y)
    }
    const c=Math.cos(angle),s=Math.sin(angle)
    data[i+1]=py+c*(y-py)-s*(z-pz)
    data[i+2]=pz+s*(y-py)+c*(z-pz)+dz
  }
  if(!a&&!b)neutral.delete(g)
  at.needsUpdate=true
  g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere()
}

/** What the close views show: the lowest and highest corner at the measured body, and from where. */
export const views=[
  {id:'face',name:['Face','Gesicht'],box:[[-.08,1.437,.06],[.08,1.625,.2]],from:[16,2,1]},
  {id:'palm',name:['Palm','Handfläche'],box:[[.208,.665,.11],[.328,.835,.19]],from:[12,-8,1]},
  {id:'back',name:['Back of the hand','Handrücken'],box:[[.208,.665,.11],[.328,.835,.19]],from:[158,-14,1],lamp:1}
]
