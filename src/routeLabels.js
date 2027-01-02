import {language} from './i18n.js'
import {spanText,yearsIn} from './routeCard.js'
import {free,tappable,vectors,write} from './vectorMap.js'

// Small labels that follow the line of a route: at most three words and the date.
const serif='Georgia,"Times New Roman",serif',german=()=>Number(language==='de')
const lanes={
  'Middle Passage from the Gold Coast':['Middle Passage','Mittelpassage'],
  'Middle Passage from Bonny and Calabar':['Middle Passage','Mittelpassage'],
  'Goods for the slave trade':['Slave trade goods','Waren für Sklavenhandel'],
  'Sugar from the West Indies':['West Indies sugar','Zucker der Karibik'],
  'East India Company, London–Bombay':['London–Bombay','London–Bombay'],
  'East Indiamen, Madras–Calcutta':['Madras–Calcutta','Madras–Kalkutta'],
  'Opium from Calcutta to China':['Opium to China','Opium nach China'],
  'Furs from Hudson Bay':['Hudson Bay furs','Pelze der Hudson-Bucht'],
  'Wool from Sydney by Cape Horn':['Australian wool','Australische Wolle'],
  'Suez route to India':['Suez to India','Suezroute nach Indien'],
  'Suez route to Australia':['Suez to Australia','Suezroute nach Australien'],
  'Steamers to Singapore and Hong Kong':['Hong Kong steamers','Dampfer nach Hongkong'],
  'Liverpool–New York and Halifax':['Liverpool–New York','Liverpool–New York'],
  'Mail to Cape Town':['Cape Town mail','Postdampfer nach Kapstadt'],
  'Return voyage from India':['Return from India','Rückfahrt aus Indien'],
  'Goa to Malacca and Macau':['Goa to Macau','Goa nach Macao'],
  'Malacca to the Moluccas':['Malacca–Moluccas','Malakka–Molukken'],
  'From Angola to Brazil':['Angola–Brazil','Angola–Brasilien'],
  'From Angola to Rio de Janeiro':['Angola–Rio de Janeiro','Angola–Rio de Janeiro'],
  'From the Bight of Benin to Bahia':['Benin–Bahia','Benin–Bahia'],
  'From Africa to Cartagena and Veracruz':['Africa–Cartagena','Afrika–Cartagena'],
  'From São Tomé to Elmina':['São Tomé–Elmina','São Tomé–Elmina'],
  'Treasure fleet to the Indies':['Treasure fleet outward','Silberflotte nach Amerika'],
  'Fleet to New Spain':['New Spain fleet','Flotte nach Neuspanien'],
  'Manila galleon to Acapulco':['Manila galleon','Manila-Galeone'],
  'Manila galleon from Acapulco':['Manila galleon','Manila-Galeone'],
  'Batavia to the Moluccas':['Batavia–Moluccas','Batavia–Molukken'],
  'Batavia to Ceylon and Surat':['Batavia–Surat','Batavia–Surat'],
  'Coromandel cloth to Batavia':['Coromandel cloth','Tuch von Koromandel'],
  'From Elmina to Curaçao':['Elmina–Curaçao','Elmina–Curaçao'],
  'From the Gold Coast to Suriname':['Gold Coast–Suriname','Goldküste–Suriname'],
  'Dutch transport from Angola to Recife':['Angola–Recife','Angola–Recife'],
  'New Netherland trade':['New Netherland trade','Handel mit Neu-Niederland'],
  'Road of the Maghreb':['Maghreb road','Straße des Maghreb'],
  'Fur road to Bulghar':['Bulghar fur road','Pelzstraße nach Bolgar'],
  'Sea route to China':['To China','Seeweg nach China'],
  'Route to East Africa':['To East Africa','Weg nach Ostafrika'],
  'Nile and desert road':['Nile road','Nil- und Wüstenweg'],
  'Red Sea route to India':['Red Sea route','Weg nach Indien'],
  'Mediterranean sea route':['Mediterranean sea route','Seeweg im Mittelmeer'],
  'Sea route to Sind':['To Sind','Seeweg nach Sind']
}
// A dash between two places is no word.
export const brief=text=>text.split(/\s+/).filter(word=>word!=='–').length<4
// The leader of an expedition, with the surname alone where the name is long.
export function leader(people){
  const name=people.split(' · ')[0]
  return brief(name)?name:name.match(/(?:\s(?:de|da|di|del|la|von|van|der|ibn|al))*\s\S+$/i)[0].trim()
}
// The words of a label for what a route card says about the route, or nothing where they would be too long.
// short holds the names that scripts/shorten.py gives, dates longer than 16 letters become years.
// tight asks for the shortest date: the years of a campaign, the first year of a trade lane.
export function labelText({names,dates,years,people,kind},short,tight){
  const de=german(),name=n=>short?.[names[0]]?.[n]||(kind==='x'&&people?leader(people):lanes[names[0]]?.[n]||names[n])
  if(!brief(name(de)))return ''
  const words=[name(0),name(1)][de]
  // A trade route of the caliphates only has the year of its first mention.
  const when=dates&&kind!=='t'?dates[de].split(' · ')[0]:''
  const date=!years||when&&when.length<17&&!tight?when:spanText(when?yearsIn(dates[0],years):tight?[years[0],years[0]]:years)
  return date?words+' · '+date:words
}

// Places to try along a line, as parts of it: the middle, the quarters, the eighths and so on. They keep
// their place on the map while it moves.
const parts=[]
for(let n=2;n<=128;n*=2)for(let i=1;i<n;i+=2)parts.push(i/n)

// The line of a route on the screen from its shapes in order. A gap holds null. size is in pixels per degree:
// from afar, points closer than about two pixels are left out.
export function trail(items,place,globe,size){
  const line=[],at=[0,0,0]
  for(const item of items){
    const v=vectors(item,globe),turn=place.turn?.(item),last3=v.length-3
    const step=3*Math.max(1,Math.floor(v.length/3/(1+item.reach*size)))
    for(let i=0;i<=last3;i=i<last3?Math.min(i+step,last3):i+3){
      place(v,i,at,turn)
      const last=line.at(-1)
      if(at[2]<.05){if(last)line.push(null);continue}
      if(last&&!i&&Math.hypot(last[0]-at[0],last[1]-at[1])>4)line.push(null)
      line.push([at[0],at[1]])
    }
  }
  return line
}
const widths=new Map()
function measure(ctx,font,text){
  const key=font+text
  if(!widths.has(key)){
    if(widths.size>4000)widths.clear()
    ctx.font=font
    widths.set(key,ctx.measureText(text).width)
  }
  return widths.get(key)
}
// Math.hypot is several times slower, and every frame asks thousands of times.
const length=(x,y)=>Math.sqrt(x*x+y*y)
// The point that lies far pixels along the line from a point in segment i, forwards or backwards.
function walk(line,i,from,far,step,passed){
  let [x,y]=from
  for(let k=step>0?i+1:i;k>=0&&k<line.length;k+=step){
    const next=line[k]
    if(!next)return null
    const long=length(next[0]-x,next[1]-y)
    if(long>=far){const f=far/(long||1);return [x+(next[0]-x)*f,y+(next[1]-y)*f]}
    far-=long;[x,y]=next
    passed.push(next)
  }
  return null
}
// The boxes in use by cells of 32 pixels, so that a world full of stops and names is quick to search. Maps only
// ever add to their list, so each call takes in what is new.
const CELL=32,grids=new WeakMap()
function clear(taken,[a,b,c,d]){
  let grid=grids.get(taken)
  if(!grid)grids.set(taken,grid={cells:new Map(),count:0})
  for(;grid.count<taken.length;grid.count++){
    const box=taken[grid.count]
    for(let x=Math.floor(Math.max(box[0],0)/CELL);x*CELL<=box[2]&&x<256;x++)for(let y=Math.floor(Math.max(box[1],0)/CELL);y*CELL<=box[3]&&y<256;y++){
      const key=x*256+y,list=grid.cells.get(key)
      list?list.push(box):grid.cells.set(key,[box])
    }
  }
  for(let x=Math.floor(a/CELL);x*CELL<=c;x++)for(let y=Math.floor(b/CELL);y*CELL<=d;y++){
    const list=grid.cells.get(x*256+y)
    if(list&&!free(list,[a,b,c,d]))return false
  }
  return true
}
// Where a label of this width fits beside the line, or null: its middle, its angle, how far its middle
// bulges out from its ends, and the boxes that it fills. It needs a stretch that is long and bends evenly.
export function fit(line,wide,type,{w,h},taken,gap=2){
  let long=0
  for(let i=1;i<line.length;i++)if(line[i]&&line[i-1])long+=Math.abs(line[i][0]-line[i-1][0])+Math.abs(line[i][1]-line[i-1][1])
  if(long<wide)return null
  // How far each point lies along its piece of the line, and how long that piece is, so that most tries end early.
  const run=new Float64Array(line.length),whole=new Float64Array(line.length)
  for(let i=1;i<line.length;i++)if(line[i]&&line[i-1])run[i]=run[i-1]+length(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1])
  for(let i=line.length-1;i>=0;i--)whole[i]=line[i+1]?whole[i+1]:run[i]
  // About one try for every 15 pixels is enough.
  const tries=Math.min(parts.length,Math.ceil(long/15))
  for(let n=0;n<tries;n++){
    const part=parts[n],u=part*(line.length-1),i=Math.floor(u),a=line[i],b=line[i+1]
    if(!a||!b)continue
    const mid=[a[0]+(b[0]-a[0])*(u-i),a[1]+(b[1]-a[1])*(u-i)]
    if(mid[0]<type||mid[0]>w-type||mid[1]<type||mid[1]>h-type)continue
    const gone=run[i]+(run[i+1]-run[i])*(u-i)
    if(gone<wide/2+2.9||whole[i]-gone<wide/2+2.9)continue
    const passed=[mid],start=walk(line,i,mid,wide/2+3,-1,passed),end=start&&walk(line,i,mid,wide/2+3,1,passed)
    if(!end)continue
    let dx=end[0]-start[0],dy=end[1]-start[1]
    const chord=length(dx,dy)
    if(chord<wide*.86)continue
    // Upright text reads from left to right.
    if(dx<0){dx=-dx;dy=-dy}
    const ux=dx/chord,uy=dy/chord,cx=(start[0]+end[0])/2,cy=(start[1]+end[1])/2,half=type*.55
    const off=([x,y])=>(y-cy)*ux-(x-cx)*uy,along=([x,y])=>2*((x-cx)*ux+(y-cy)*uy)/chord
    const bulge=off(mid)/Math.max(.5,1-along(mid)**2)
    let above=0,below=0
    for(const p of passed){const d=off(p)-bulge*(1-along(p)**2);above=Math.min(above,d);below=Math.max(below,d)}
    if(below-above>type*.9||Math.abs(bulge)>chord*.2)continue
    for(const aside of [above-gap-type*.5,below+gap+type*.55]){
      const x=cx-uy*aside,y=cy+ux*aside,boxes=[]
      let open=true
      // Small boxes keep the space beside a slanted label free.
      for(let s=-wide/2+half;;s=Math.min(s+type,wide/2-half)){
        const d=bulge*(1-(2*s/chord)**2),bx=x+ux*s-uy*d,by=y+uy*s+ux*d
        const box=[bx-half,by-half,bx+half,by+half]
        open=box[0]>2&&box[1]>2&&box[2]<w-2&&box[3]<h-2&&clear(taken,box)
        if(!open)break
        boxes.push(box)
        if(s>=wide/2-half)break
      }
      if(open)return {x,y,angle:Math.atan2(uy,ux),bulge,chord,boxes}
    }
  }
  return null
}
// Drawn letters, for the time in which the map moves. Text at a new angle and size is drawn anew by the graphics card in every
// frame, which took ten times as long as all lands and borders where a thousand letters follow the routes of a theme. A
// letter copied from this sheet costs next to nothing and is only a little softer, until the map rests.
const CELLS=32,ROWS=40,sheets=new Map(),USUAL=[...'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyzÄÖÜäöüßé0123456789·–-.,’']
function drawn(ctx,letter,font,type,halo,colour,dots){
  const cell=Math.ceil((type*2+4)*dots),name=font+dots
  let sheet=sheets.get(name)
  if(!sheet){
    // Another screen or size of the window needs other sheets.
    if(sheets.size>7)sheets.clear()
    const pen=document.createElement('canvas').getContext('2d')
    Object.assign(pen.canvas,{width:cell*CELLS,height:cell*ROWS})
    Object.assign(pen,{font,textAlign:'center',textBaseline:'middle',lineJoin:'round',lineWidth:3})
    sheets.set(name,sheet={pen,places:new Map()})
  }
  const {pen,places}=sheet,kind=(halo?'|':' ')+colour,add=sign=>{
    if(places.has(sign+kind))return
    if(places.size===CELLS*ROWS){places.clear();pen.setTransform(1,0,0,1,0,0);pen.clearRect(0,0,pen.canvas.width,pen.canvas.height)}
    const at=places.size
    places.set(sign+kind,at)
    pen.setTransform(dots,0,0,dots,(at%CELLS+.5)*cell,(Math.floor(at/CELLS)+.5)*cell)
    pen[halo?'strokeStyle':'fillStyle']=colour
    pen[halo?'strokeText':'fillText'](sign,0,0)
  }
  // The usual letters of a colour go in at once, because each change of the sheet makes the browser copy it.
  if(!places.has('a'+kind))USUAL.forEach(add)
  add(letter)
  const at=places.get(letter+kind)
  const size=cell/dots
  ctx.drawImage(pen.canvas,at%CELLS*cell,Math.floor(at/CELLS)*cell,cell,cell,-size/2,-size/2,size,size)
}
// Writes the label along the line, if there is room, and tells whether it did.
export function writeAlong(ctx,view,taken,line,about,{short,text,colour=about.colour,halo='#fbf5e4',type=10,gap}={}){
  if(line.length<2)return false
  let font,wide,tall,spot=null
  // The smallest form with the shortest date comes first: where it finds no room, the other would not either.
  const forms=text?[[text,type]]:[[labelText(about,short,true),Math.min(type,9)],[labelText(about,short),type]]
  for(const [words,high] of forms){
    if(!words)return false
    const face=`italic 600 ${high}px ${serif}`
    const long=measure(ctx,face,words),found=fit(line,long,high,view,taken,gap)
    if(!found)break
    text=words;font=face;wide=long;tall=high;spot=found
  }
  if(!spot)return false
  const {x,y,angle,bulge,chord,boxes}=spot
  ctx.font=font
  taken.push(...boxes)
  for(const box of boxes)tappable(view,about,{box})
  ctx.save()
  ctx.translate(x,y);ctx.rotate(angle)
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round'
  const moving=view.moving||view.passing
  if(Math.abs(bulge)<2&&!moving)write(ctx,text,0,0,colour,halo,3)
  else{
    // Each letter follows the bend. All halos come first, so that none covers a letter.
    const letters=[...text].map((letter,i,all)=>{
      const s=measure(ctx,font,all.slice(0,i+1).join(''))-measure(ctx,font,letter)/2-wide/2
      return [letter,s,bulge*(1-(2*s/chord)**2),Math.atan(-8*bulge*s/chord**2)]
    })
    ctx.strokeStyle=halo;ctx.lineWidth=3;ctx.fillStyle=colour
    const {a,b,c,d:e,e:left,f:top}=ctx.getTransform(),dots=length(a,b)
    for(const draw of ['strokeText','fillText'])for(const [letter,s,d,turn] of letters){
      if(letter===' ')continue
      const cos=Math.cos(turn),sin=Math.sin(turn)
      ctx.setTransform(a*cos+c*sin,b*cos+e*sin,c*cos-a*sin,e*cos-b*sin,a*s+c*d+left,b*s+e*d+top)
      if(moving)drawn(ctx,letter,font,tall,draw==='strokeText',draw==='strokeText'?halo:colour,Math.round(dots*100)/100)
      else ctx[draw](letter,0,0)
    }
  }
  ctx.restore()
  return true
}
