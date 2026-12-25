import {begin,free,tappable,read,shape,slim,spots,strength,vectors,town,write,veil} from './vectorMap.js'
import {campaignMap,overlaps} from './campaignMap.js'
import {during,stateYear} from './colonialMap.js'
import {rounded} from './curve.js'
import {dates} from './africaMap.js'
import {softEdge} from './softEdge.js'
import {language} from './i18n.js'
import {CLOSE,shore} from './shore.js'

// Native peoples of North America: the land that they had not yet lost, by culture area, in the last visible
// year, above it early cultures and confederacies with soft borders, peoples with their own names, places, trade
// roads and the reservations of today. scripts/natives.py builds the data and describes it.
const areas={
  arctic:['#86b6c9','Arctic','Arktis'],subarctic:['#7fa58a','Subarctic','Subarktis'],coast:['#3f8f8b','Northwest Coast','Nordwestküste'],
  plateau:['#8d7bb0','Plateau','Plateau'],basin:['#c9a35a','Great Basin','Großes Becken'],california:['#d9814e','California','Kalifornien'],
  southwest:['#c4574a','Southwest','Südwesten'],plains:['#dfc04a','Plains','Plains'],southeast:['#b5679a','Southeast','Südosten'],northeast:['#5f86bd','Northeast','Nordosten']
}
const tints=['#a8452f','#7a4c93','#b98718','#2f7f86','#4e7a3a','#8a5a3c']
const ink={border:'#4a342c',road:'#8c4a1c',text:'#33211a',realm:'#6b2f20',own:'#5b463c',ceded:'#6d5a4e',halo:'#fbf5e4',today:'#8f2d1c'}
const sorts={
  m:['Earthworks or mounds','Erdwerke oder Hügel'],p:['Pueblo or stone building','Pueblo oder Steinbau'],v:['Village or town','Dorf oder Stadt'],
  c:['Capital or council place','Hauptort oder Ratsplatz'],o:['Early camp, quarry or hunting place','Früher Lagerplatz, Steinbruch oder Jagdplatz'],
  r:['Sacred place or rock art','Heiliger Ort oder Felsbilder'],n:['Seat of a nation of today','Sitz einer heutigen Nation']
}
const fills={m:'#8a5a3c',p:'#c4574a',v:'#fbf5e4',c:'#a8321f',o:'#ad9268',r:'#7a4c93',n:'#2c7178'}
// Screen pixels per degree from which places, peoples, smaller reservations and the names of cessions appear.
const steps=[4,11,26],peopled=[4.5,9,19],SMALL=20,CEDED=34,serif='Georgia,"Times New Roman",serif'
const SPAN=[-22000,2026]
// Homelands are too little known before this year. Then the map shows cultures only.
const KNOWN=1000
// More centuries than this overlap too much. Then only the realms of the last visible year appear.
const LONG=300
const t=(en,de)=>language==='de'&&de||en
const plain=['',0,0,'']

function person([rank,en,de,own,lon,lat,first,last]){
  const when=first>1450||last<2026,text=(name,from,to)=>[own&&name+own+'.',when&&(first>1450?from:'')+(first>1450&&last<2026?' ':'')+(last<2026?to:'')+'.'].filter(Boolean).join(' ')
  const story=[text('Own name: ',`On the map here from about ${first}`,`${first>1450?'to':'On the map here to'} about ${last}`),text('Eigenname: ',`Auf der Karte hier ab etwa ${first}`,`${first>1450?'bis':'Auf der Karte hier bis'} etwa ${last}`),'d']
  return {rank,en,de,own,years:[first,last],points:[lon,lat],record:[lon,lat,en,[],plain,['Native people','Indigenes Volk'],story[0]?story:undefined,['d']]}
}
function site([rank,lon,lat,en,de,kind,first,last]){
  const living=last>=2026,date='mor'.includes(kind)?['d',first,first,1,'d']:living?['h',first,first,1,'d']:['i',first,last,1,'d']
  return {rank,en,de,kind,years:[first,last],points:[lon,lat],record:[lon,lat,en,kind==='n'?[]:[date],plain,sorts[kind],kind==='n'?[`On the map since ${first}.`,`Auf der Karte seit ${first}.`,'d']:undefined,['d']]}
}
const reserve=(name,lon,lat)=>({name,points:[lon,lat],record:[lon,lat,name,[],plain,['Reservation, reserve or village of today','Reservat oder Dorf von heute'],undefined,['d']]})

export function nativesMap(draw){
  const at=[0,0,0],campaigns=campaignMap(draw,'natives')
  let map,loading,note,noted,fine
  const grounds=(data,unit)=>map.areas.map((id,n)=>({colour:areas[id][0],pieces:data.lands.filter(l=>l[0]===n).flatMap(([,year,open,rings])=>rings.map(r=>Object.assign(shape(r,unit),{year,open})))}))
  function refine(){
    if(fine)return
    fine=[]
    read('natives/detail').then(data=>{fine=grounds(data,10000);draw()}).catch(()=>{fine=null})
  }
  function load(){
    return loading??=Promise.all([read('natives/map'),read('natives/today'),campaigns.load()]).then(([data,today])=>{
      map={
        areas:data.areas,
        peoples:data.peoples.map(person),
        realms:data.realms.map(([en,de,first,last,lon,lat,tint,phase,ring])=>({en,de,years:[first,last],points:[lon,lat],tint,phase,ring:shape(ring,1000)})),
        trade:data.trade.map(([en,de,first,last,line])=>{
          const road=shape(line,1000),p=road.points,i=Math.floor((p.length/2-1)/2)*2
          return {en,de,years:[first,last],about:{names:[en,de],years:[first,last],kind:'t',colour:ink.road,points:p},line:rounded(road),points:[(p[i]+p[i+2])/2,(p[i+1]+p[i+3])/2]}
        }),
        places:data.places.map(site),
        today:today.lands.map(([name,first,lon,lat,rings])=>({...reserve(name,lon,lat),first,rings:rings.map(r=>shape(r,1000))})),
        small:today.small.map(row=>reserve(...row)),
        ceded:today.ceded.map(([name,year,lon,lat,wide])=>({name,year,wide,points:[lon,lat]}))
      }
      map.lands=grounds(data,1000)
    }).catch(error=>{loading=null;throw error})
  }
  // Those of the visible years, but of a long view only the ones of its last year.
  const known=(items,years,year)=>items.filter(i=>years&&years[1]-years[0]<=LONG?overlaps(i.years,years):!i.phase&&during(year,i.years))
  function explain(year){
    if(!note||noted===year+language)return
    noted=year+language
    note.textContent=year<KNOWN?t('Homelands of this time are not known. The map shows cultures and places.','Die Gebiete dieser Zeit sind nicht bekannt. Die Karte zeigt Kulturen und Orte.'):
      t(`Colours: land not yet ceded or taken in ${year}, in pale colours where a claim stayed open or a modern treaty followed. Homelands are approximate; they overlapped and moved.`,
        `Farben: Land, das ${year} noch nicht abgetreten oder genommen war, blass, wo ein Anspruch offen blieb oder ein moderner Vertrag folgte. Die Gebiete sind ungefähr; sie überschnitten und verschoben sich.`)
  }
  function base(ctx,view){
    if(!map)return
    const {size,seen,line}=begin(ctx,view),{years}=view,fade=veil(size),alpha=view.alpha*fade,solid=strength(view.alpha),year=stateYear(years,SPAN)
    if(!view.together)explain(year)
    if(fade&&size>=CLOSE*.8)refine()
    if(fade&&year>=KNOWN){
      const soft=year<1698?softEdge(ctx,view,'natives'):{ctx,finish(){}},{ring}=begin(soft.ctx,view),coast=fine?.length?shore(soft.ctx,view,draw):null
      soft.ctx.save()
      soft.ctx.lineJoin='round'
      const lay=(pieces,colour,strong,mine)=>{
        const near=mine(pieces).filter(seen)
        if(!near.length)return
        soft.ctx.beginPath()
        near.forEach(ring)
        soft.ctx.globalAlpha=alpha*.2*strong;soft.ctx.fillStyle=ink.halo;soft.ctx.fill('evenodd')
        soft.ctx.globalAlpha=alpha*.5*strong;soft.ctx.fillStyle=colour;soft.ctx.fill('evenodd')
        // The limits of the single cessions show close up, once the first of them were agreed.
        if(size>9&&year>=1784){soft.ctx.globalAlpha=solid*fade*Math.min(.45,(size-9)/40)*strong;soft.ctx.strokeStyle=ink.border;soft.ctx.lineWidth=.7;soft.ctx.stroke()}
      }
      const paint=mine=>{
        for(const {colour,pieces} of coast?fine:map.lands){
          lay(pieces.filter(p=>year<p.year),colour,1,mine)
          lay(pieces.filter(p=>p.open&&year>=p.year),colour,.42,mine)
        }
      }
      if(coast)coast.on(paint)
      else paint(rings=>rings)
      soft.ctx.restore()
      soft.finish()
    }
    const {ring}=begin(ctx,view)
    ctx.save()
    ctx.lineJoin=ctx.lineCap='round'
    if(fade){
      const near=map.today.filter(l=>year>=l.first).flatMap(l=>l.rings).filter(seen)
      if(near.length){
        ctx.beginPath()
        near.forEach(ring)
        ctx.globalAlpha=alpha*.5;ctx.fillStyle=ink.today;ctx.fill('evenodd')
        ctx.globalAlpha=solid*.7*fade;ctx.strokeStyle=ink.today;ctx.lineWidth=.9;ctx.stroke()
      }
      const coast=shore(ctx,view,draw),realms=mine=>{for(const r of known(map.realms,years,year)){
        if(!mine([r.ring]).length||!seen(r.ring))continue
        ctx.beginPath()
        ring(r.ring)
        ctx.globalAlpha=alpha*(year<KNOWN?.42:.26);ctx.fillStyle=tints[r.tint];ctx.fill()
        // Borders are only known roughly, so they are soft.
        ctx.globalAlpha=solid*.16*fade;ctx.strokeStyle=tints[r.tint];ctx.lineWidth=5;ctx.stroke()
        ctx.globalAlpha=solid*.65*fade;ctx.lineWidth=1;ctx.setLineDash([6,4]);ctx.stroke();ctx.setLineDash([])
      }}
      if(coast)coast.on(realms)
      else realms(rings=>rings)
    }
    const ways=size>5&&!view.noRoutes&&!campaigns.chosen()?known(map.trade,years,year).filter(r=>seen(r.line)):[]
    for(const r of ways)tappable(view,r.about,{lines:[r.line]})
    if(ways.length){
      ctx.beginPath()
      ways.forEach(r=>line(r.line))
      const wide=Math.min(2.2,.7+Math.log2(size/6)*.35),less=slim(size,wide),width=wide*less
      ctx.globalAlpha=solid*.6;ctx.strokeStyle=ink.halo;ctx.lineWidth=width+1.8*less;ctx.stroke()
      ctx.globalAlpha=solid*.85;ctx.strokeStyle=ink.road;ctx.lineWidth=width;ctx.setLineDash([less,width*2.6]);ctx.stroke();ctx.setLineDash([])
    }
    ctx.restore()
    campaigns.base(ctx,view)
  }
  function symbol(ctx,kind,x,y,r){
    ctx.beginPath()
    if(kind==='m'){ctx.moveTo(x-r*1.5,y+r);ctx.quadraticCurveTo(x,y-r*2.4,x+r*1.5,y+r);ctx.closePath()}
    else if(kind==='r'){ctx.moveTo(x,y-r*1.35);ctx.lineTo(x+r*1.35,y);ctx.lineTo(x,y+r*1.35);ctx.lineTo(x-r*1.35,y);ctx.closePath()}
    else if(kind==='p'||kind==='n')ctx.rect(x-r,y-r,2*r,2*r)
    else if(kind==='o'){ctx.moveTo(x,y-r*1.25);ctx.lineTo(x+r*1.3,y+r);ctx.lineTo(x-r*1.3,y+r);ctx.closePath()}
    else ctx.arc(x,y,r,0,7)
    ctx.fillStyle=fills[kind];ctx.fill()
    ctx.strokeStyle=kind==='v'||kind==='o'?ink.text:ink.halo;ctx.lineWidth=1.2;ctx.stroke()
  }
  function places(ctx,view,boxes=[]){
    if(!map)return
    const {size,place}=begin(ctx,view),{globe,w,h,years}=view,taken=boxes,year=stateYear(years,SPAN)
    campaigns.places(ctx,view,taken)
    const spot=(p,edge)=>{
      place(vectors(p,globe),0,at)
      return at[2]>.05&&at[0]>edge&&at[0]<w-edge&&at[1]>edge&&at[1]<h-edge
    }
    const inside=area=>area[0]>=2&&area[2]<=w-2&&area[1]>=2&&area[3]<=h-2&&free(taken,area)
    ctx.save()
    ctx.globalAlpha=strength(view.alpha)
    ctx.textBaseline='middle';ctx.lineJoin='round'
    let named=0
    const sites=map.places.filter(p=>!years||overlaps(p.years,years))
    function towns(rank){
      if(size<steps[rank])return
      ctx.textAlign='left'
      for(const p of sites){
        if(p.rank!==rank||!spot(p,4))continue
        const [x,y]=at,r=[3.8,3.2,2.7][rank],type=[13,12,11.5][rank]
        const mark=town(view,p,x,y,r)
        if(mark.hidden||!free(taken,[x-r,y-r,x+r,y+r]))continue
        mark.drawn=true
        taken.push([x-r-1,y-r-1,x+r+1,y+r+1])
        symbol(ctx,p.kind,x,y,r)
        if(named>=160)continue
        const name=t(p.en,p.de)
        ctx.font=`${rank?500:700} ${type}px ${serif}`
        const wide=ctx.measureText(name).width
        for(const [left,mid] of [[x+r+4,y],[x-r-4-wide,y],[x-wide/2,y-r-type*.8],[x-wide/2,y+r+type*.8]]){
          const area=[left-2,mid-type/2-2,left+wide+2,mid+type/2+2]
          if(!inside(area))continue
          taken.push(mark.box=area);named++
          write(ctx,name,left,mid,ink.text,ink.halo)
          break
        }
      }
    }
    // A name in the middle of its land, with a second line in smaller letters.
    function label(p,name,second,letters,colour,font,mark){
      if(!spot(p,0))return
      const [x,y]=at
      ctx.font=`${font} ${letters}px ${serif}`
      const wide=ctx.measureText(name).width
      let under=0
      if(second){ctx.font=`italic ${letters*.84}px ${serif}`;under=ctx.measureText(second).width}
      const half=Math.max(wide,under)/2
      for(const shift of [0,-1.5,1.5,-3,3]){
        const mid=y+shift*letters,area=[x-half-2,mid-letters*.6,x+half+2,mid+letters*(second?1.7:.6)]
        if(!inside(area))continue
        taken.push(area)
        if(mark){const m=town(view,p,x,mid,0);m.drawn=true;m.box=area}
        ctx.font=`${font} ${letters}px ${serif}`
        write(ctx,name,x,mid,colour,ink.halo,2.5)
        if(second){ctx.font=`italic ${letters*.84}px ${serif}`;write(ctx,second,x,mid+letters*1.12,ink.own,ink.halo,2.5)}
        return
      }
    }
    const letters=Math.min(17,9.5+Math.max(0,Math.log2(size/5))*1.7)
    towns(0)
    ctx.textAlign='center'
    if(size>3.5&&size<500)for(const r of known(map.realms,years,year)){
      // A confederacy needs no second name where its people already has one.
      if(year<KNOWN||size>7)label(r,t(r.en,r.de).toUpperCase(),size>7?dates(...r.years):'',letters*.82,ink.realm,'600')
    }
    if(year>=KNOWN&&size<900)for(const rank of [0,1,2]){
      if(size<peopled[rank])continue
      ctx.textAlign='center'
      for(const p of map.peoples)if(p.rank===rank&&during(year,p.years))label(p,t(p.en,p.de),size>8?p.own:'',letters*[1.06,.94,.86][rank],ink.text,rank?'500':'700',true)
      if(rank<2)towns(rank+1)
    }else{towns(1);towns(2)}
    ctx.textAlign='center'
    if(size>7&&!view.noRoutes&&!campaigns.chosen())for(const r of known(map.trade,years,year))label(r,t(r.en,r.de),'',11.5,ink.road,'italic 500')
    if(year>=1870){
      if(size>SMALL){
        // Thousands of small reserves, so no text is measured for them.
        const found=map.small,list=spots(view,2.4,i=>found[i]),r=Math.min(3.2,1.2+size/60)
        ctx.beginPath()
        for(let i=0;i<found.length;i++){
          if(!spot(found[i],2))continue
          ctx.rect(at[0]-r/2,at[1]-r/2,r,r)
          list.push(at[0],at[1],i,0)
        }
        ctx.fillStyle=ink.today;ctx.fill()
        for(const l of map.today)if(year>=l.first)label(l,l.name,'',11,ink.today,'500',true)
      }
    }
    if(size>CEDED)for(const c of map.ceded)if(c.year<=year&&c.wide*size>90)label(c,c.name,String(c.year),10.5,ink.ceded,'italic 500')
    ctx.restore()
  }
  function controls(host,api){
    const make=(tag,text='')=>Object.assign(document.createElement(tag),{textContent:text})
    const heading=make('div',t('Culture areas','Kulturräume')),key=make('div')
    heading.className='atlasHeading';key.className='campaignKey'
    note=make('small');noted=''
    key.append(...Object.values(areas).map(([colour,...name])=>{const s=make('span',t(...name));s.style.setProperty('--tone',colour);return s}),
      make('small',t('■ Reservations and reserves with the borders of today, from 1870','■ Reservate mit den Grenzen von heute, ab 1870')),
      make('small',t('⌓ Mounds   ■ Pueblo   ● Village   ▲ Early camp   ◆ Sacred place','⌓ Hügel   ■ Pueblo   ● Dorf   ▲ Früher Lagerplatz   ◆ Heiliger Ort')))
    const box=make('div')
    campaigns.controls(box,api)
    host.append(heading,note,key,...box.childNodes)
    draw()
  }
  return {load,base,places,controls}
}
