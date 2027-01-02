// Small pictures of the 3D models for the ships that sail on the maps, seen from above at an angle. scripts/ship-sprites.mjs
// draws them into public/ships/sprites. A picture loads when a map first needs it.

// One cell of a picture, the number of headings side by side, how steeply the ship is seen in degrees, and where in the
// cell the middle of the ship at the water lies, from above.
export const CELL=[192,192],HEADINGS=9,RISE=35,FOOT=.68
// Name of each picture and its model in public/ships/models.json. Warships under sail stand for a whole class of their navy.
export const sprites={
  b100:'british1750-100-yellow1-oldblueensign',b90:'british1750-90-yellow1-oldblueensign',b74:'british1750-74-yellow2-oldblueensign',b70:'british1750-70-yellow1-oldblueensign',
  b64:'british1750-64-yellow1-oldblueensign',b60:'british1750-60-yellow1-oldblueensign',b50:'british1800-50-yellow2-oldblueensign',b30:'frigate-yellow1-oldblueensign',
  f80:'french1750-80-yellow1-bourbon',f74:'french1750-74-yellow2-bourbon',f70:'french1750-70-yellow1-bourbon',f64:'french1750-64-yellow1-bourbon',f30:'frigate-yellow1-bourbon',
  bismarck:'bismarck41-german1938',prinzeugen:'eugen41-german1938',hood:'hood41-white',kinggeorge:'kgv41-white',suffolk:'suffolk41-white',norfolk:'norfolk41-white',victorious:'victorious41-white',
  rodney:'rodney41-white',arkroyal:'ark41-white',cossack:'cossack41-white',dorsetshire:'dorsetshire41-white',
  // From 1793 on: Britain, France under the tricolour, Spain.
  br100:'british1800-100-chequer-oldwhite',br98:'british1800-98-chequer-white',br80:'british1800-80-yellow2-white',br74:'british1800-74-yellow2-oldwhite',br64:'british1800-64-yellow2-white',br50:'british1800-50-yellow2-oldwhite',br36:'frigate-yellow1-white',
  fr120:'french1800-120-yellow2-1-french',fr80:'french1800-80-yellow2-1-french',fr74:'french1800-74-yellow2-1-french',fr40:'frigate-yellow2-1-french',
  sp136:'spanish1800-136-trinidad-2-spanish',sp112:'spanish1800-112-yellow2-2-spanish',sp80:'spanish1800-80-yellow2-2-spanish',sp74:'spanish1800-74-yellow1-2-spanish',sp64:'spanish1800-64-yellow1-2-spanish',
  // Ships that a squadron names by their picture: the Armada, Tsushima, 1914 and the carriers of 1941 and 1942.
  galleon:'galleon-armada-1-burgundy',nao:'nao-armada-1-burgundy',urca:'urca-merchant-1-burgundy',galleass:'galeaza-armada-1-burgundy',greatship:'greatship-tudorred-george',racebuilt:'racebuilt-tudor-george',merchant:'merchant-merchant-george',
  borodino:'borodino-russian',oslyabya:'oslyabya-russian',sissoi:'sissoi-russian',navarin:'navarin-russian',nakhimov:'nakhimov-russian',aurora:'aurora-russian',oleg:'oleg-russian',izumrud:'izumrud-russian',svetlana:'svetlana-russian',
  donskoi:'donskoi-russian',monomakh:'monomakh-russian',nikolai:'nikolai-russian',ushakov:'ushakov-russian',
  mikasa:'mikasa-japan',shikishima:'shikishima-japan',fuji:'fuji-japan',kasuga:'kasuga-japan',asama:'asama-japan',izumo:'izumo-japan',yakumo:'yakumo-japan',azuma:'azuma-japan',
  scharnhorst:'scharnhorst-germanwar',stettin:'stettin-germanwar',bremen:'bremen-germanwar',emden:'emden08-germanwar',goodhope:'goodhope-white',monmouth:'monmouth-white',glasgow:'glasgow-white',canopus:'canopus-white',
  invincible:'invincible-white',carnarvon:'hampshire-white',sydney:'town-white',
  akagi:'akagi-japan',kaga:'kaga-japan',soryu:'soryu-japan',hiryu:'hiryu-japan',shokaku:'shokaku-japan',yorktown:'yorktown-usa48',lexington:'lexington-usa48',
  // Lepanto, Jutland and the Atlantic convoys.
  spanishlantern:'lantern-spain-burgundy',spanishgalley:'galley-spain-burgundy',venetianlantern:'lantern-venice-venice',venetiangalley:'galley-venice-venice',venetiangalleass:'galleass-venice-venice',
  papallantern:'lantern-papal-papal',papalgalley:'galley-papal-papal',malteselantern:'lantern-malta-malta',maltesegalley:'galley-malta-malta',ottomanlantern:'lantern-ottoman-1-turkish',turkishgalley:'turk-ottoman-1-turkish',turkishgalliot:'galliot-ottoman-1-turkish',
  ironduke:'duke-white',ajax:'kgv-white',erin:'erin-white',orion:'orion-white',royaloak:'revenge-white',bellerophon:'belle-white',stvincent:'vincent-white',colossus:'colossus-white',canada:'canada-white',agincourt:'agincourt-white',
  warspite:'elizabeth-white',lion:'lion-white',queenmary:'mary-white',tiger:'tiger-white',newzealand:'indefatigable-white',defence:'minotaur-white',warrior:'warrior-white',blackprince:'edinburgh-white',sparrowhawk:'acasta-white',
  konig:'konig-germanwar',kaiser:'kaiser-germanwar',helgoland:'helgoland-germanwar',nassau:'nassau-germanwar',deutschland:'deutschland-germanwar',hessen:'braunschweig-germanwar',
  derfflinger:'derfflinger-germanwar',seydlitz:'seydlitz-germanwar',moltke:'moltke-germanwar',vondertann:'tann-germanwar',wiesbaden:'wiesbaden-germanwar',elbing:'pillau-germanwar',frauenlob:'frauenlob-germanwar',
  freighter:'liberty',tanker:'tanker-german1938',jervisbay:'jervisbay39-white',audacity:'audacity41-white',sloop:'starling43-white',corvette:'bluebell40-white',destroyer:'hero36-white',frigate:'river42-white',oldfour:'campbeltown42-white',skeena:'acasta30-white',
  london:'london41-white',nigeria:'fiji40-white',wichita:'wichita-usa48',tuscaloosa:'neworleans43-usa48',washington:'northcarolina-usa48',tirpitz:'tirpitz41-german1938',hipper:'hipper39-german1938',scheer:'scheer34-german1938',uboat:'uviic-german1938',uboat9:'uixc-german1938',
  titanic:'titanic',carpathia:'carpathia',lusitania:'liner-lusitania',u20:'u19-germanwar',andreadoria:'liner-andrea-doria',stockholm:'liner-stockholm-1948',iledefrance:'liner-ile-de-france',u47:'uviib-german1938'
}
// Ships of the campaigns that play by day and hour, by their English names, with their length in metres.
const single={Bismarck:['bismarck',251],'Prinz Eugen':['prinzeugen',212],Hood:['hood',262],'Prince of Wales':['kinggeorge',227],Suffolk:['suffolk',192],Norfolk:['norfolk',193],'King George V':['kinggeorge',227],Victorious:['victorious',227],
  Rodney:['rodney',216],'Ark Royal and Renown (Force H)':['arkroyal',244],'Cossack and Vian’s destroyers':['cossack',115],Dorsetshire:['dorsetshire',193],Titanic:['titanic',269],Carpathia:['carpathia',170],Lusitania:['lusitania',240],
  'U 20':['u20',64],'Andrea Doria':['andreadoria',213],Stockholm:['stockholm',160],'Île de France':['iledefrance',241],'U 47':['u47',67]}
/** Picture and size of a ship with a name of her own, or null. 1 is a large ship. */
export const singleShip=name=>Object.hasOwn(single,name)?{key:single[name][0],size:Math.max(.62,Math.sqrt(single[name][1]/250))}:null
const classes={b:[100,90,74,70,64,60,50,30],f:[80,74,70,64,30],br:[100,98,80,74,64,50,36],fr:[120,80,74,40],sp:[136,112,80,74,64]}
// Sizes of the ships that name their picture. Those not listed here are 1, as large as a ship of 74 guns.
const sizes={galleon:.9,nao:.85,urca:.8,racebuilt:.8,merchant:.72,izumrud:.72,svetlana:.75,donskoi:.8,monomakh:.8,nakhimov:.85,nikolai:.85,ushakov:.75,aurora:.85,oleg:.88,
  scharnhorst:1.05,stettin:.85,bremen:.8,emden:.85,monmouth:.95,glasgow:.9,canopus:.95,invincible:1.15,carnarvon:.98,goodhope:1.05,
  akagi:1.25,kaga:1.2,soryu:1.1,hiryu:1.1,shokaku:1.25,yorktown:1.2,lexington:1.3,
  spanishlantern:.95,venetianlantern:.95,papallantern:.95,malteselantern:.95,ottomanlantern:.95,spanishgalley:.8,venetiangalley:.8,papalgalley:.8,maltesegalley:.8,turkishgalley:.8,turkishgalliot:.62,venetiangalleass:1.05,
  ironduke:1.2,ajax:1.18,erin:1.15,orion:1.18,royaloak:1.2,bellerophon:1.1,stvincent:1.1,colossus:1.12,canada:1.25,agincourt:1.25,warspite:1.22,lion:1.3,queenmary:1.3,tiger:1.3,newzealand:1.2,warrior:1.05,blackprince:1.05,defence:1.08,sparrowhawk:.65,
  konig:1.15,kaiser:1.15,helgoland:1.12,nassau:1.05,deutschland:.97,hessen:.97,derfflinger:1.25,seydlitz:1.22,moltke:1.18,vondertann:1.15,wiesbaden:.9,elbing:.88,frauenlob:.78,
  freighter:.85,tanker:.9,audacity:.9,sloop:.72,corvette:.62,destroyer:.75,frigate:.72,oldfour:.72,skeena:.72,nigeria:1.05,wichita:1.1,tuscaloosa:1.1,washington:1.25,kinggeorge:1.25,victorious:1.25,norfolk:1.1,london:1.1,tirpitz:1.3,hipper:1.12,scheer:1.1,uboat:.58,uboat9:.62}
/** The pictures of a side by its English name, in a war that begins in this year. Before 1793 the Spanish share the French pictures. */
export function navyOf(side,year){
  const navy=side.startsWith('Brit')?'b':side.startsWith('Spa')?'s':'f'
  return year<1793?navy==='b'?'b':'f':{b:'br',f:'fr',s:'sp'}[navy]
}
/** Picture and size of a ship of a squadron: the closest class of her navy by her guns, or the picture she names. */
export function warship(guns,navy){
  if(typeof guns==='string')return {key:guns,size:sizes[guns]||1}
  const near=classes[navy].reduce((a,b)=>Math.abs(b-guns)<Math.abs(a-guns)?b:a)
  return {key:navy+near,size:(guns/74)**.4}
}

const pictures=new Map()
function picture(key,redraw){
  let entry=pictures.get(key)
  if(!entry){
    const image=new Image()
    pictures.set(key,entry={image,waiting:new Set()})
    image.decoding='async'
    image.onload=()=>{entry.ready=true;for(const run of entry.waiting)run();entry.waiting.clear()}
    image.src='./ships/sprites/'+key+'.webp'
  }
  if(entry.ready)return entry.image
  if(redraw)entry.waiting.add(redraw)
  return null
}
/** The number of the heading in a picture and whether it is mirrored, for a course on the screen. */
export function headingOf(dx,dy){
  const up=Math.atan2(-dy/Math.sin(RISE*Math.PI/180),Math.abs(dx))
  return [Math.max(0,Math.min(HEADINGS-1,Math.round((Math.PI/2-up)/Math.PI*(HEADINGS-1)))),dx<0]
}
/** Draws a ship with her middle at x, y. course is her way on the screen. False while her picture still loads, then redraw is called. */
export function drawSprite(ctx,key,x,y,wide,[dx,dy],redraw){
  const image=picture(key,redraw)
  if(!image)return false
  const [cell,left]=headingOf(dx,dy)
  ctx.save()
  ctx.imageSmoothingQuality='high'
  ctx.translate(x,y)
  if(left)ctx.scale(-1,1)
  ctx.drawImage(image,cell*CELL[0],0,...CELL,-wide/2,-wide*FOOT,wide,wide)
  ctx.restore()
  return true
}
/** The foam behind a ship under way. */
export function drawWake(ctx,x,y,wide,[dx,dy]){
  const long=Math.hypot(dx,dy)||1,ux=dx/long,uy=dy/long,flat=Math.sin(RISE*Math.PI/180),half=wide*.4*Math.hypot(ux,uy*flat)
  ctx.save()
  ctx.lineCap='round';ctx.strokeStyle='#fff'
  for(const side of [-1,1]){
    const ax=-uy*side*wide,ay=ux*side*wide*flat
    ctx.globalAlpha=.42
    ctx.lineWidth=Math.max(.8,wide*.03)
    ctx.beginPath()
    ctx.moveTo(x+ux*half*.7+ax*.05,y+uy*half*.7+ay*.05)
    ctx.quadraticCurveTo(x-ux*half*.5+ax*.13,y-uy*half*.5+ay*.13,x-ux*half*1.55+ax*.19,y-uy*half*1.55+ay*.19)
    ctx.stroke()
  }
  ctx.restore()
}
