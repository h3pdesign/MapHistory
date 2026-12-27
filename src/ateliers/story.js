// What the painters' stories share: pigments, the usual layers and the studios. Each story stands in its own file and names
// its chapters in order: year, view, layer, places, title, text, what happens at the easel, pigments, and more fields.
// `details` adds knowledge for those who want more, by the number of the chapter: first the picture itself, its size and place.
import rooms from './rooms.json' with {type:'json'}

const pigments={
  lead:['#f1ede2','Lead white','Bleiweiß'],chalk:['#ece6d6','Chalk','Kreide'],black:['#1f1b18','Bone black','Beinschwarz'],coal:['#2a2725','Charcoal','Holzkohle'],
  ochre:['#b98a3a','Yellow ochre','Gelber Ocker'],redochre:['#9a4a2c','Red ochre','Roter Ocker'],umber:['#5b3d25','Umber','Umbra'],earths:['#8a5a3c','Earths','Erdfarben'],
  vermilion:['#c4452f','Vermilion','Zinnober'],lake:['#8d2435','Red lake','Roter Farblack'],
  tin:['#e6cf7a','Lead-tin yellow','Bleizinngelb'],orpiment:['#dca23a','Orpiment','Auripigment'],
  ultramarine:['#2f55a8','Ultramarine','Ultramarin'],azurite:['#3f78a8','Azurite','Azurit'],smalt:['#5b6fa0','Smalt','Smalte'],prussian:['#1f3a5c','Prussian blue','Preußischblau'],
  green:['#5f7d4f','Green earth','Grüne Erde'],malachite:['#4f8f6b','Malachite','Malachit']
}
export const place=(lon,lat,en,de=en)=>({at:[lon,lat],name:[en,de]})
/** One chapter after another: each part of the picture is laid in broadly and then finished. r: radius of the broad brush. */
export function work(r,...parts){
  const layers=parts.flatMap(p=>{
    const [name,tone]=p.split('#')
    return [[name,tone?'#'+tone:'soft',r,.42],[name,'fine',Math.max(.006,r*.45),.58]]
  })
  return layers.map(([name,look,radius,share])=>[name,look,radius,share/parts.length])
}
export const story=(id,{chapters,layers,details={},...data})=>({
  folder:'art/atelier/'+id+'/',grey:20,scene:rooms[id],...data,
  steps:chapters.map(([year,view,paint,spots,title,text,easel,colours=[],more],i)=>({year:year.startsWith('c. ')?[year,'um '+year.slice(3)]:year,view,map:'fit',near:42,paint,spots,title,text,easel,colours:colours.map(c=>pigments[c]||c),...details[i]&&{detail:details[i]},...more})),
  layers:{ground:[],rest:[],drawing:[['lines','lines',.004,1]],under:[['all','under',.04,1]],last:[['all','final',.022,1]],...layers}
})
/** The note under the last map of paintings whose order of work nobody has recorded. */
export const guessed=['The order of work is a reconstruction and the brush strokes are computed. Pigments not proven for this picture are those usual at the time.','Die Reihenfolge der Arbeit ist eine Rekonstruktion, die Pinselstriche sind berechnet. Nicht für dieses Bild nachgewiesene Pigmente sind die damals üblichen.']
