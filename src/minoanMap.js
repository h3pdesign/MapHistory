import {begin,free,read,shape,strength,vectors,town,write,veil} from './vectorMap.js'
import {campaignMap} from './campaignMap.js'
import {language} from './i18n.js'
import {stands} from './phoeniciaMap.js'
import {fit} from './shore.js'

// Crete and the Aegean from 3000 to 1100 BCE: the reach of Minoan, Cycladic and Mycenaean culture, palaces,
// towns, sanctuaries and tombs, below the sea routes. scripts/minoans.py builds the data.
const tones={m:'#c4553d',i:'#e0a184',c:'#4d97a3',h:'#b9a06a',y:'#b98a2f'}
const keys={m:['Minoan Crete and its settlements','Minoisches Kreta und seine Siedlungen'],i:['Strong Minoan influence','Starker minoischer Einfluss'],c:['Cyclades','Kykladen'],h:['Early mainland Greece','Frühes griechisches Festland'],y:['Mycenaean Greece','Mykenisches Griechenland']}
const ink={p:'#7d2216',t:'#33211a',v:'#8a4a2c',s:'#1f6258',n:'#5a4676',f:'#6a4a08',o:'#5f5348',text:'#33211a',people:'#5b4a35',halo:'#fbf5e4'}
const what={p:['Palace','Palast'],t:['Town','Stadt'],v:['Villa','Villa'],s:['Sanctuary','Heiligtum'],n:['Tombs','Gräber'],f:['Mycenaean citadel or palace','Mykenische Burg oder Palast']}
// First and last year and name.
export const periods=[
  [-3000,-1950,['Before the palaces','Vor den Palästen']],
  [-1949,-1700,['First palaces','Erste Paläste']],
  [-1699,-1450,['New palaces','Neue Paläste']],
  [-1449,-1100,['Mycenaean Crete','Mykenisches Kreta']]
]
// Screen pixels per degree from which each class of place appears.
const steps=[7,24,90,220]
const mapEnd=-1100
const serif='Georgia,"Times New Roman",serif'
// The tints stand for one year: the last visible one, or 1600 BCE in the heyday of the new palaces if the view reaches further.
export const cultureYear=([first,last])=>Math.max(first,Math.min(last,-1600))

// What the card of a place says, see townCard.js. The map ends in 1100 BCE, but many places did not.
function record(kind,lon,lat,first,last,name,text){
  const holy=kind==='s'||kind==='n',open=last>=mapEnd
  const date=open?[holy?'d':'h',first,9,1,'n']:[holy?'t':'i',first,last,1,'n']
  return [lon,lat,name,[date],['',0,0,''],what[kind],text]
}

export function minoanMap(draw){
  const at=[0,0,0],campaigns=campaignMap(draw,'minoans',6)
  let map,detail,loading,wanted=false
  const shapes=(data,unit)=>data.shapes.map(([kind,from,to,rings])=>({kind,span:[from,to],rings:rings.map(r=>shape(r,unit))}))
  function load(){
    return loading??=Promise.all([read('minoans/map'),campaigns.load()]).then(([data])=>{
      map={
        shapes:shapes(data,1000),
        places:data.places.map(([kind,rank,lon,lat,first,last,en,de,text])=>({kind,rank,span:[first,last],names:[en,de],points:[lon,lat],...kind!=='o'&&{record:record(kind,lon,lat,first,last,en,text)}})).sort((a,b)=>a.rank-b.rank),
        labels:data.labels.map(([rank,en,de,lon,lat,first,last])=>({rank,span:[first,last],names:[en,de],points:[lon,lat]}))
      }
    }).catch(error=>{loading=null;throw error})
  }
  // Fine coasts follow once the overview would look angular.
  function refine(){
    if(wanted)return
    wanted=true
    read('minoans/detail').then(data=>{detail=shapes(data,10000);draw()}).catch(()=>{})
  }
  const era=view=>view.years||[-3000,-1100]
  function base(ctx,view){
    if(!map)return
    const {size,seen,ring}=begin(ctx,view),alpha=view.alpha*veil(size),year=cultureYear(era(view))
    if(size>45)refine()
    ctx.save()
    fit(ctx,view,draw,()=>{for(const {kind,span,rings} of size>45&&detail||map.shapes){
      const near=year>=span[0]&&year<=span[1]?rings.filter(seen):[]
      if(!near.length)continue
      ctx.beginPath()
      near.forEach(ring)
      ctx.globalAlpha=alpha*.6;ctx.fillStyle=tones[kind];ctx.fill()
      ctx.globalAlpha=strength(alpha)*.6;ctx.strokeStyle=tones[kind];ctx.lineWidth=1;ctx.stroke()
    }})
    ctx.restore()
    campaigns.base(ctx,view)
  }
  function sign(ctx,kind,x,y,r){
    ctx.beginPath()
    if(kind==='p'||kind==='v')ctx.rect(x-r,y-r,2*r,2*r)
    else if(kind==='s'){ctx.moveTo(x,y-r*1.3);ctx.lineTo(x+r*1.2,y+r*.9);ctx.lineTo(x-r*1.2,y+r*.9);ctx.closePath()}
    else if(kind==='f'){ctx.moveTo(x,y-r*1.35);ctx.lineTo(x+r*1.35,y);ctx.lineTo(x,y+r*1.35);ctx.lineTo(x-r*1.35,y);ctx.closePath()}
    else if(kind==='n'){ctx.arc(x,y+r*.6,r*1.1,Math.PI,0);ctx.closePath()}
    else ctx.arc(x,y,r,0,7)
    ctx.fillStyle=kind==='o'?ink.halo:ink[kind];ctx.fill()
    ctx.strokeStyle=kind==='o'?ink.o:ink.halo;ctx.lineWidth=1.3;ctx.stroke()
    // The court in the middle of a palace.
    if(kind==='p'){ctx.fillStyle=ink.halo;ctx.fillRect(x-r*.28,y-r*.55,r*.56,r*1.1)}
  }
  function places(ctx,view,boxes=[]){
    if(!map)return
    const {size,place}=begin(ctx,view),{globe,w,h}=view,years=era(view),german=Number(language==='de')
    campaigns.places(ctx,view,boxes)
    const spot=(p,edge)=>{
      place(vectors(p,globe),0,at)
      return at[2]>.05&&at[0]>edge&&at[0]<w-edge&&at[1]>edge&&at[1]<h-edge
    }
    ctx.save()
    ctx.globalAlpha=strength(view.alpha)
    ctx.textBaseline='middle';ctx.lineJoin='round';ctx.textAlign='left'
    for(const p of map.places){
      if(size<steps[p.rank]||!stands(p.span,years)||!spot(p,4))continue
      const [x,y]=at,r=[5,4.2,3.6,3.2][p.rank]*(p.kind==='o'?.8:1),type=[13.5,12.5,12,11.5][p.rank]
      const mark=town(view,p,x,y,r)
      if(mark.hidden||!free(boxes,[x-r,y-r,x+r,y+r]))continue
      mark.drawn=true
      boxes.push([x-r-1,y-r-1,x+r+1,y+r+1])
      sign(ctx,p.kind,x,y,r)
      // Close up, a place also tells what it was and when.
      const about=size>260&&what[p.kind]?what[p.kind][german]+' · '+(p.span[1]<mapEnd?(german?'ca. ':'c. ')+-p.span[0]+'–'+-p.span[1]:(german?'ab etwa ':'from c. ')+-p.span[0])+(german?' v. Chr.':' BCE'):''
      ctx.font=`italic 11px ${serif}`
      const second=about?ctx.measureText(about).width:0
      const font=`${p.rank<1?700:500} ${type}px ${serif}`,name=p.names[german]
      ctx.font=font
      const wide=Math.max(second,ctx.measureText(name).width),low=about?type*1.6:type/2
      for(const [left,mid] of [[x+r+4,y],[x-r-4-wide,y],[x-wide/2,y-r-low-1],[x-wide/2,y+r+type*.8]]){
        const area=[left-2,mid-type/2-2,left+wide+2,mid+low+2]
        if(area[0]<2||area[2]>w-2||area[1]<2||area[3]>h-2||!free(boxes,area))continue
        boxes.push(mark.box=area)
        write(ctx,name,left,mid,ink[p.kind],ink.halo)
        if(about){ctx.font=`italic 11px ${serif}`;write(ctx,about,left,mid+type*1.1,ink.text,ink.halo,2.5)}
        break
      }
    }
    const letters=Math.min(19,9+Math.max(0,Math.log2(size/12))*2.2)
    if(size>9&&size<700){
      ctx.textAlign='center';ctx.font=`italic 500 ${letters}px ${serif}`
      if('letterSpacing' in ctx)ctx.letterSpacing=letters*.1+'px'
      for(const p of map.labels){
        if(p.rank&&size<130||!stands(p.span,years)||!spot(p,0))continue
        const [x,y]=at,text=p.names[german],wide=ctx.measureText(text).width
        for(const shift of [0,-1.4,1.4]){
          const mid=y+shift*letters,area=[x-wide/2-2,mid-letters*.6,x+wide/2+2,mid+letters*.6]
          if(!free(boxes,area))continue
          boxes.push(area)
          write(ctx,text,x,mid,ink.people,ink.halo,2.5)
          break
        }
      }
      if('letterSpacing' in ctx)ctx.letterSpacing='0px'
    }
    ctx.restore()
  }
  // One button for each period and a key to the tints, then the voyages.
  function controls(host,api){
    const german=Number(language==='de'),make=(tag,text='')=>Object.assign(document.createElement(tag),{textContent:text})
    const heading=make('div',german?'Zeiten':'Periods'),list=make('div'),key=make('div')
    heading.className='atlasHeading';list.className='campaigns';key.className='campaignKey'
    list.append(...periods.map(([first,last,name])=>{
      const b=make('button',name[german])
      b.title=-first+'–'+-last+(german?' v. Chr.':' BCE')
      b.onclick=()=>{campaigns.pick(null);api.setYears(first,last);api.home();draw()}
      return b
    }))
    key.append(...Object.entries(keys).map(([k,label])=>{const s=make('span',label[german]);s.style.setProperty('--tone',tones[k]);return s}))
    host.append(heading,list,key)
    campaigns.controls(host,api)
  }
  return {load,base,places,campaigns,controls}
}
