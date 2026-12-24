import {begin,free,read,shape,strength,vectors,town,write} from './vectorMap.js'
import {softEdge} from './softEdge.js'
import {campaignMap} from './campaignMap.js'
import {siteMap} from './siteMap.js'
import {language} from './i18n.js'

// The French Revolution: provinces of 1789, departments from 1791, borders of Europe at ten dates
// up to March 1799, the Great Fear, towns, a plan of Paris and the campaigns. scripts/france.py builds the data.
//   dates        [first year, English, German]
//   units        [owner at each date as one letter, department at each date or -1], with their rings in rings
//   lines        [unit, unit, points] between two units. A line shows where owner or department differ
const tints={F:'#5b7fc0',X:'#a9bbdd',1:'#7fb0a6',2:'#86bd8f',3:'#6fae9d',4:'#b7c078',5:'#9cbfa0',6:'#a9c08c',7:'#9cc79c',A:'#e2c46f',P:'#8f959e',B:'#cf8078',R:'#93b77f',K:'#c79a6b',E:'#dccfae',L:'#c9a3bb',H:'#dda063',C:'#d3b7a4',V:'#b08fb0',Q:'#e6dba0',G:'#c3a58a',M:'#cfae8c',T:'#d6bd8e',N:'#bfb58f',J:'#c9bd9f',Y:'#b9a98d',I:'#e0b368',U:'#a9b77c',D:'#c48f8f',W:'#9fb3bd',O:'#8fae8f',Z:'#d5cfbf'}
const keys=[['F','France','Frankreich'],['X','Occupied by France','Von Frankreich besetzt'],[2,'Sister republics','Schwesterrepubliken'],['A','Austria','Österreich'],['P','Prussia','Preußen'],['B','Britain','Großbritannien'],['R','Russia','Russland']]
const fears=['#7a1414','#b9441f','#d98324','#e3b04b']
const ink={border:'#5d4034',inner:'#3c5a94',text:'#33211a',state:'#54301f',halo:'#fbf5e4'}
// Screen pixels per degree from which each class of town appears.
const steps=[9,24,48,90],serif='Georgia,"Times New Roman",serif'
const paris=(view,size)=>size>1500&&view.lon>2.2&&view.lon<2.47&&view.lat>48.78&&view.lat<48.94

// The state of the borders in the last visible year.
export const dateAt=(dates,years)=>years?Math.max(0,dates.findLastIndex(d=>d[0]<=years[1])):dates.length-1

export function franceMap(draw){
  const at=[0,0,0],campaigns=campaignMap(draw,'france'),city=siteMap(draw,'paris')
  let map,detail,loading,wanted=false
  const layer=(data,unit)=>({rings:data.rings.map(rs=>rs.map(r=>shape(r,unit))),lines:data.lines.map(([a,b,r])=>[a,b,shape(r,unit)]),provinces:data.provinces.map(r=>shape(r,unit)),states:[]})
  const label=([en,de,lon,lat,room,first,last])=>({name:[en,de],points:[lon,lat],room,first,last})
  function load(){
    return loading??=Promise.all([read('france/map'),campaigns.load(),city.load()]).then(([data])=>{
      // A department counts from its first to its last date.
      const dated=n=>{const all=data.dates.filter((_,d)=>data.units.some(u=>u[1][d]===n));return [all[0][0],all.at(-1)[0]]}
      map={
        ...layer(data,1000),dates:data.dates,units:data.units,
        names:data.names.map(label),provinceNames:data.provinceNames.map(label),
        departments:data.departments.map(([name,lon,lat,room],n)=>label([name,name,lon,lat,room,...dated(n)])),
        fear:data.fear.map(([day,lon,lat,name])=>({day,name,points:[lon,lat]})),
        places:data.places.map(([rank,lon,lat,en,de])=>({rank,name:[en,de||en],points:[lon,lat]}))
      }
    }).catch(error=>{loading=null;throw error})
  }
  // Fine coasts and borders follow once the overview would look angular.
  function refine(){
    if(wanted)return
    wanted=true
    read('france/detail').then(data=>{detail=layer(data,10000);draw()}).catch(()=>{wanted=false})
  }
  // Rings of each colour and the lines that count at one date, sorted once.
  function stateOf(source,n){
    return source.states[n]??=(()=>{
      const fills=new Map(),outer=[],inner=[]
      map.units.forEach(([owners],i)=>{
        const tint=tints[owners[n]]
        if(!fills.has(tint))fills.set(tint,[])
        fills.get(tint).push(...source.rings[i])
      })
      for(const [a,b,line] of source.lines){
        const [one,first]=map.units[a],[two,second]=map.units[b]
        if(one[n]!==two[n])outer.push(line)
        else if(first[n]!==second[n])inner.push(line)
      }
      return {fills,outer,inner}
    })()
  }
  function base(screen,view){
    if(!map)return
    const {ctx,finish}=softEdge(screen,view,'france')
    const {size,seen,line,ring}=begin(ctx,view),{alpha}=view,solid=strength(alpha),n=dateAt(map.dates,view.years)
    if(size>60)refine()
    const source=size>60&&detail||map,{fills,outer,inner}=stateOf(source,n),close=paris(view,size)
    // Close to Paris the colours give way to the plan.
    const fade=Math.max(0,Math.min(1,1.6-size/1400))
    ctx.save()
    ctx.lineJoin=ctx.lineCap='round'
    if(fade)for(const [tint,rings] of fills){
      const near=rings.filter(seen)
      if(!near.length)continue
      ctx.beginPath()
      near.forEach(ring)
      ctx.globalAlpha=alpha*.3*fade;ctx.fillStyle='#f6ecd2';ctx.fill('evenodd')
      ctx.globalAlpha=alpha*.68*fade;ctx.fillStyle=tint;ctx.fill('evenodd')
      ctx.globalAlpha=solid*.35*fade;ctx.strokeStyle=ink.border;ctx.lineWidth=.6;ctx.stroke()
    }
    const lines=(items,colour,width,opacity)=>{
      ctx.beginPath()
      for(const item of items)if(seen(item))line(item,true)
      ctx.globalAlpha=solid*opacity;ctx.strokeStyle=colour;ctx.lineWidth=width;ctx.stroke()
    }
    if(size>14)lines(n?inner:source.provinces,ink.inner,Math.min(1.4,.5+size/200),.75)
    lines(outer,ink.border,Math.min(2.4,1+size/90),.9)
    ctx.restore()
    finish()
    if(close)city.base(screen,view)
    // Marches drawn between towns would run across the streets.
    else campaigns.base(screen,view)
  }
  const panic=(view,size)=>view.years&&view.years[1]===1789&&size>14
  function places(ctx,view,boxes=[]){
    if(!map)return
    const {size,place}=begin(ctx,view),{globe,w,h}=view,german=Number(language==='de'),n=dateAt(map.dates,view.years),year=map.dates[n][0]
    if(paris(view,size)){city.places(ctx,view,boxes);return}
    campaigns.places(ctx,view,boxes)
    const spot=(p,edge)=>{
      place(vectors(p,globe),0,at)
      return at[2]>.05&&at[0]>edge&&at[0]<w-edge&&at[1]>edge&&at[1]<h-edge
    }
    ctx.save()
    ctx.globalAlpha=strength(view.alpha)
    ctx.textBaseline='middle';ctx.lineJoin='round'
    let named=0
    function towns(low,high){
      ctx.textAlign='left'
      for(const p of map.places){
        if(p.rank<low||p.rank>high||size<steps[p.rank]||named>=150||!spot(p,4))continue
        const [x,y]=at,r=[4.2,3.3,2.7,2.2][p.rank],type=[14,12.5,12,11.5][p.rank]
        const mark=town(view,p,x,y,r)
        if(!free(boxes,[x-r,y-r,x+r,y+r]))continue
        mark.drawn=true
        boxes.push([x-r-1,y-r-1,x+r+1,y+r+1])
        ctx.beginPath();ctx.arc(x,y,r,0,7)
        ctx.fillStyle=p.rank?ink.halo:ink.state;ctx.fill()
        ctx.strokeStyle=p.rank?ink.text:ink.halo;ctx.lineWidth=1.3;ctx.stroke()
        ctx.font=`${p.rank<2?700:500} ${type}px ${serif}`
        const name=p.name[german],wide=ctx.measureText(name).width
        for(const [left,mid] of [[x+r+4,y],[x-r-4-wide,y],[x-wide/2,y-r-type*.8],[x-wide/2,y+r+type*.8]]){
          const area=[left-2,mid-type/2-2,left+wide+2,mid+type/2+2]
          if(area[0]<2||area[2]>w-2||area[1]<2||area[3]>h-2||!free(boxes,area))continue
          boxes.push(mark.box=area);named++
          write(ctx,name,left,mid,ink.text,ink.halo)
          break
        }
      }
    }
    // Names appear once they fit into their land.
    function names(items,style,letters,colour,wider,upper){
      ctx.textAlign='center'
      ctx.font=`${style} ${letters}px ${serif}`
      if('letterSpacing' in ctx)ctx.letterSpacing=upper?letters*.08+'px':'0px'
      for(const p of items){
        if(p.first>year||p.last<year||!spot(p,0))continue
        const [x,y]=at,whole=upper?p.name[german].toUpperCase():p.name[german],room=p.room*size*wider*.68
        const wide=text=>ctx.measureText(text).width,rows=wide(whole)>room?whole.split(' '):[whole],widest=Math.max(...rows.map(wide)),tall=rows.length*letters*1.15
        if(widest>room)continue
        for(const shift of [0,-1.3,1.3,-2.6,2.6]){
          const top=y+shift*letters-tall/2,area=[x-widest/2-2,top,x+widest/2+2,top+tall]
          if(!free(boxes,area))continue
          boxes.push(area)
          rows.forEach((row,i)=>write(ctx,row,x,top+(i+.5)*letters*1.15,colour,ink.halo,2.6))
          break
        }
      }
      if('letterSpacing' in ctx)ctx.letterSpacing='0px'
    }
    // The places that the panic of summer 1789 reached, coloured by day from 20 July to 6 August.
    if(panic(view,size)){
      const r=Math.min(5,1.6+size/70)
      for(const p of map.fear){
        if(!spot(p,2))continue
        ctx.beginPath();ctx.arc(at[0],at[1],r,0,7)
        ctx.fillStyle=fears[p.day<25?0:p.day<29?1:p.day<33?2:3];ctx.fill()
        ctx.strokeStyle=ink.halo;ctx.lineWidth=.8;ctx.stroke()
      }
    }
    const letters=Math.min(20,9+Math.max(0,Math.log2(size/8))*2.2)
    towns(0,0)
    if(size<260)names(map.names,600,letters,ink.state,1.3,true)
    if(size>14)names(n?size>40?map.departments:[]:map.provinceNames,'italic 600',n?11.5:Math.min(16,letters*.85),'#29457c',1.5,false)
    towns(1,3)
    const [,en,de]=map.dates[n],text=(german?'Grenzen ':'Borders in ')+(german?de:en)
    ctx.font=`italic 13px ${serif}`;ctx.textAlign='left'
    const wide=ctx.measureText(text).width,box=[w/2-wide/2-4,h-30,w/2+wide/2+4,h-10]
    if(!view.together&&free(boxes,box)){boxes.push(box);write(ctx,text,w/2-wide/2,h-20,ink.text,ink.halo)}
    ctx.restore()
  }
  // One button for each date of the borders, then the plan of Paris, the Great Fear and the campaigns.
  function controls(host,api){
    const german=Number(language==='de'),make=(tag,text='')=>Object.assign(document.createElement(tag),{textContent:text})
    const swatch=(colour,text)=>{const s=make('span',text);s.style.setProperty('--tone',colour);return s}
    const heading=make('div',german?'Grenzen im Jahr':'Borders in'),list=make('div'),key=make('div'),fear=make('div')
    heading.className='atlasHeading';list.className='campaigns';key.className=fear.className='campaignKey'
    const button=(text,title,act)=>{const b=make('button',text);if(title)b.title=title;b.onclick=act;list.append(b)}
    map.dates.forEach(([year,en,de],i)=>button(String(year),german?de:en,()=>{api.setYears(year,(map.dates[i+1]?.[0]||year+1)-1);api.home();draw()}))
    button(german?'Große Furcht 1789':'Great Fear 1789','',()=>{api.setYears(1789,1789);api.camera(2.5,46.6,15);draw()})
    button(german?'Plan von Paris':'Plan of Paris','',()=>api.camera(2.342,48.86,2300))
    key.append(...keys.map(([k,...name])=>swatch(tints[k],name[german])))
    fear.append(make('small',german?'Große Furcht, sichtbar im Jahr 1789:':'Great Fear, shown in 1789:'),...fears.map((c,i)=>swatch(c,(german?['20.–24. Juli','25.–28. Juli','29. Juli–1. Aug.','ab 2. Aug.']:['20–24 July','25–28 July','29 July–1 Aug','from 2 Aug'])[i])))
    host.append(heading,list,key,fear)
    campaigns.controls(host,api)
  }
  return {load,base,places,controls}
}
