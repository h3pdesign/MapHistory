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
  titanic:'titanic',carpathia:'carpathia',lusitania:'liner-lusitania',u20:'u19-germanwar',andreadoria:'liner-andrea-doria',stockholm:'liner-stockholm-1948',iledefrance:'liner-ile-de-france',u47:'uviib-german1938'
}
// Ships of the campaigns that play by day and hour, by their English names, with their length in metres.
const single={Bismarck:['bismarck',251],'Prinz Eugen':['prinzeugen',212],Hood:['hood',262],'Prince of Wales':['kinggeorge',227],Suffolk:['suffolk',192],Norfolk:['norfolk',193],'King George V':['kinggeorge',227],Victorious:['victorious',227],
  Rodney:['rodney',216],'Ark Royal and Renown (Force H)':['arkroyal',244],'Cossack and Vian’s destroyers':['cossack',115],Dorsetshire:['dorsetshire',193],Titanic:['titanic',269],Carpathia:['carpathia',170],Lusitania:['lusitania',240],
  'U 20':['u20',64],'Andrea Doria':['andreadoria',213],Stockholm:['stockholm',160],'Île de France':['iledefrance',241],'U 47':['u47',67]}
/** Picture and size of a ship with a name of her own, or null. 1 is a large ship. */
export const singleShip=name=>Object.hasOwn(single,name)?{key:single[name][0],size:Math.max(.62,Math.sqrt(single[name][1]/250))}:null
const classes={b:[100,90,74,70,64,60,50,30],f:[80,74,70,64,30]}
/** Picture and size of a warship under sail by her guns, the closest class of her navy. The Spanish share the French pictures. */
export function warship(guns,british){
  const navy=british?'b':'f',near=classes[navy].reduce((a,b)=>Math.abs(b-guns)<Math.abs(a-guns)?b:a)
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
