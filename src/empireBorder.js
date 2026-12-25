import {begin,free,read,shape,strength,vectors,write} from './vectorMap.js'
import {language} from './i18n.js'

// The border of the Holy Roman Empire in the last visible year, over every map of its time that shows Central
// Europe. atlas.js adds it by span and box, so a new map needs nothing. In a map file, empire:false leaves it out
// and empire:'line' draws it without the name, where the map already names the Empire.
// In the view of all maps only the map of German history draws it. scripts/germany.py builds public/germany/empire.json.
const FIRST=962,LAST=1805,CORE=[5,45,17,54.6]
const gold='#8a5a00',halo='#fbf5e4'
// Places for the name, the first with room wins.
const spots=[[10.2,51.2],[9.6,49.2],[10.4,53],[12.2,48.2],[8.4,51.9],[13,51.6],[11.5,50.6],[10,47.9],[9.8,52.2]].map(points=>({points}))

export function hasEmpire({span,box,empire,over,joined}){
  if(empire===false||over||joined||!span||!box)return false
  return span[0]<=LAST&&span[1]>=FIRST&&box[0]<CORE[2]&&box[2]>CORE[0]&&box[1]<CORE[3]&&box[3]>CORE[1]
}
// The year whose border a map shows: its last visible year, within the years that the map describes.
export const empireYear=(span,years)=>Math.min(span[1],years?.[1]??Infinity)
// Adds the border to a drawn map.
export function withEmpire(map,draw,{id,span,empire}){
  const at=[0,0,0]
  const files={}
  // The same border twice, for close views as fine as on the map of German history.
  function stages(file,unit){
    if(!files[file]){
      files[file]={}
      read('germany/'+file).then(data=>{
        files[file].stages=data.map(([first,last,borders])=>({first,last,lines:borders.map(l=>shape(l,unit))}))
        draw()
      }).catch(()=>{delete files[file]})
    }
    return files[file].stages
  }
  const lines=(view,size=0)=>{
    const year=empireYear(span,view.years)
    if(view.together&&id!=='germany'||year<FIRST||year>LAST)return null
    // The file loads when the timeline first reaches the Empire.
    const coarse=stages('empire',1000),known=size>70&&stages('empire-detail',10000)||coarse
    return known?.find(s=>s.first<=year&&year<=s.last)?.lines
  }
  function base(ctx,view){
    map.base(ctx,view)
    const {size,seen,line}=begin(ctx,view),shown=lines(view,size)
    if(!shown)return
    // The border is not known to the kilometre, so close views leave it out.
    if(size>400)return
    const wide=Math.min(3,1.4+Math.max(0,Math.log2(size/8))*.3)
    ctx.save()
    ctx.lineJoin=ctx.lineCap='round'
    ctx.beginPath()
    for(const l of shown)if(seen(l))line(l,true)
    ctx.strokeStyle=halo;ctx.lineWidth=wide+2.4;ctx.globalAlpha=strength(view.alpha)*.6;ctx.stroke()
    ctx.strokeStyle=gold;ctx.lineWidth=wide;ctx.globalAlpha=strength(view.alpha)*.95;ctx.stroke()
    ctx.restore()
  }
  function places(ctx,view,boxes=[]){
    if(empire!=='line'&&lines(view))label(ctx,view,boxes)
    map.places?.(ctx,view,boxes)
  }
  function label(ctx,view,boxes){
    const {size,place}=begin(ctx,view),{globe,w,h}=view
    if(size<9||size>160)return
    ctx.save()
    ctx.font=`italic 700 ${size<20?11:13}px Georgia,"Times New Roman",serif`
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.globalAlpha=strength(view.alpha)
    const name=language==='de'?'Heiliges Römisches Reich':'Holy Roman Empire',half=ctx.measureText(name).width/2
    for(const spot of spots){
      place(vectors(spot,globe),0,at)
      const [x,y,z]=at,box=[x-half-3,y-8,x+half+3,y+8]
      if(z<.05||box[0]<0||box[1]<0||box[2]>w||box[3]>h||!free(boxes,box))continue
      boxes.push(box)
      write(ctx,name,x,y,gold,halo,2.6)
      break
    }
    ctx.restore()
  }
  return {...map,base,places}
}
