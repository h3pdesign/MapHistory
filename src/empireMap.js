import {aside,begin,crowded,course,free,read,shape,strength,vectors,town,write} from './vectorMap.js'
import {area,outline} from './cover.js'
import {softEdge} from './softEdge.js'
import {campaignMap} from './campaignMap.js'
import {byFaith} from './confessions.js'
import {language} from './i18n.js'
import {fit} from './shore.js'

// Byzantium and the Ottoman Empire: borders that follow the visible years, towns and the campaigns.
// scripts/empires.py builds the data. Another empire gives its own
// look: tints, names (colours of the names) and keys for its classes of realms, and main for the class
// whose colour the provinces take. most and lead are those of campaignMap. With fine, each period has a file of its own with exact borders.
// shades gives a class several tints, so that neighbours of one class differ.
// eras gives buttons for ages instead of dates, own the realms shown among other maps, and towns keeps the towns there even without realms.
// fade says how long the colours stay as the map comes closer; 1.7 is usual, more keeps them longer. See src/maps/venice.js.
// With faith the class of a realm changes within a period, see src/confessions.js.
// marks explains the signs of its places, and dots are the steps from which they appear, before their names. See src/maps/russia.js and iran.js.
const plain=['#d9c79c','#cdbd9d','#c9c3a2']
// Neighbours within the area in which the map leads.
const close=['#cf9a58','#a3a566','#bd8272']
// 1 Byzantium, 2 its successors, 3 crusader states, 4 Ottomans, 5 lands that paid them tribute.
const byzantine={city:true,tints:{1:'#a3527a',2:'#c08bab',3:'#6f8fb5',4:'#4f8a5b',5:'#9dbd8c'},
  fine:true,names:{1:'#6e2349',2:'#7d3f62',3:'#2f4f78',4:'#1f5230',5:'#3d6433'},
  keys:{1:['Byzantium','Byzanz'],2:['Successor states','Nachfolgestaaten'],3:['Crusader states','Kreuzfahrerstaaten'],4:['Ottomans','Osmanen'],5:['Tributaries','Tributpflichtige']}}
const ink={border:'#5d4034',text:'#33211a',other:'#7a5c46',halo:'#fbf5e4',capital:'#8c2f1c'}
// Screen pixels per degree from which each class of town appears.
const steps=[5,13,34,75]
const serif='Georgia,"Times New Roman",serif'

// The borders shown for the visible years: those of the last year, or the usual ones for the whole time.
// Years that match an age of look.eras show the borders of the year given there.
export function periodAt(periods,usual,years,eras){
  if(!years||years[0]<=periods[0].last&&years[1]>=periods.at(-1).first)return periods.find(p=>p.year===usual)
  const age=eras?.find(e=>e[4]&&e[0]===years[0]&&e[1]===years[1])
  if(age)return periods.find(p=>p.year===age[4])
  return periods.findLast(p=>p.first<=years[1])||periods[0]
}

// A house of a military order: a cross with arms of equal length.
function cross(ctx,x,y,r){
  const wide=r*1.5,arm=r*.5
  ctx.moveTo(x-arm,y-wide)
  for(const [a,b] of [[arm,-wide],[arm,-arm],[wide,-arm],[wide,arm],[arm,arm],[arm,wide],[-arm,wide],[-arm,arm],[-wide,arm],[-wide,-arm],[-arm,-arm]])ctx.lineTo(x+a,y+b)
  ctx.closePath()
}
// Signs of the Viking Age: R ring fort, S ship grave, U rune stone, A assembly mound, h farm, o hoard.
const signs={
  R(ctx,x,y,r){ctx.arc(x,y,r*1.5,0,7);ctx.moveTo(x+r*.7,y);ctx.arc(x,y,r*.7,0,7,true)},
  S(ctx,x,y,r){ctx.moveTo(x-r*2,y-r*.8);ctx.quadraticCurveTo(x,y+r*.6,x+r*2,y-r*.8);ctx.quadraticCurveTo(x+r*1.1,y+r*1.2,x,y+r*1.2);ctx.quadraticCurveTo(x-r*1.1,y+r*1.2,x-r*2,y-r*.8)},
  U(ctx,x,y,r){ctx.moveTo(x-r*.9,y+r*1.5);ctx.lineTo(x-r*.8,y-r*.6);ctx.quadraticCurveTo(x,y-r*2.4,x+r*.8,y-r*.6);ctx.lineTo(x+r*.9,y+r*1.5)},
  A(ctx,x,y,r){ctx.moveTo(x-r*1.8,y+r);ctx.quadraticCurveTo(x,y-r*2.6,x+r*1.8,y+r)},
  h(ctx,x,y,r){ctx.moveTo(x-r*1.4,y+r*1.1);ctx.lineTo(x-r*1.4,y-r*.2);ctx.lineTo(x,y-r*1.4);ctx.lineTo(x+r*1.4,y-r*.2);ctx.lineTo(x+r*1.4,y+r*1.1)},
  o(ctx,x,y,r){ctx.moveTo(x,y-r*1.5);ctx.lineTo(x+r*1.5,y);ctx.lineTo(x,y+r*1.5);ctx.lineTo(x-r*1.5,y)}
}
const dated=(year,german)=>year<0?-year+(german?' v. Chr.':' BCE'):String(year)
export function empireMap(draw,folder,usual,look=byzantine){
  const {tints,shades,names,keys,main=folder==='ottoman'?4:1}=look
  const at=[0,0,0],campaigns=campaignMap(draw,folder,look.most,undefined,look.lead),{city}=look
  let map,detail,loading,shared,wanted=false
  function load(){
    return loading??=Promise.all([read(folder+'/map'),campaigns.load()]).then(([data])=>{
      // Outlines shared by several periods stand in a list, and the realms hold their numbers.
      const outlines=data.shapes?.map(r=>shape(r,data.unit||100))
      map={
        land:data.land.map(r=>shape(r,1000)),
        periods:data.periods.flatMap(p=>look.faith?byFaith(p,r=>r[4],(r,kind)=>Object.assign([...r],{4:kind})):[p]).map(p=>({...p,
          cover:p.cover?.length?{...area(p.cover.map(r=>shape(r,100))),plain:true}:null,
          realms:p.realms.map(([en,de,lon,lat,kind,tint,rings])=>{
            const shapes=rings.map(r=>outlines?outlines[r]:shape(r,1000))
            return {name:[en,de],kind,tint,rings:shapes,points:[lon,lat],reach:Math.max(0,...shapes.map(r=>r.reach))}
          }),
          provinces:p.provinces.map(([en,de,lon,lat])=>({name:[en,de],points:[lon,lat]}))
        })),
        places:data.places.map(([rank,lon,lat,en,de,other,anders,kind,from=-Infinity,to=Infinity,card])=>({rank,kind,from,to,record:card&&[lon,lat,en,...card],name:[en,de||en],other:[other,anders||other],points:[lon,lat]}))
      }
    }).catch(error=>{loading=null;throw error})
  }
  // Fine coasts follow once the overview would look angular.
  function refine(){
    if(wanted)return
    wanted=true
    read(folder+'/detail').then(data=>{detail=data.land.map(r=>shape(r,10000));draw()}).catch(()=>{wanted=false})
  }
  // Exact borders of one period. Neighbours share their lines, and ~n runs line n backwards.
  function sharpen(period){
    // Periods that only differ in the classes of their realms share a file.
    const same=map.periods.filter(p=>p.year===period.year)
    if(period.asked)return
    for(const p of same)p.asked=true
    // Lines of many periods stand once in shared.json and come first in the numbers.
    read(folder+'/'+period.year).then(async data=>{
      const lines=[...data.shared?await(shared??=read(folder+'/shared')):[],...data.lines].map(line=>{
        let x=0,y=0
        return Array.from({length:line.length/2},(_,i)=>[(x+=line[i*2])/1000,(y+=line[i*2+1])/1000])
      })
      const back=lines.map(line=>[...line].reverse())
      data.realms.forEach((rings,i)=>{
        const fine=rings.map(ring=>course(ring.flatMap(n=>n<0?back[~n]:lines[n])))
        for(const p of same)p.realms[i].fine=fine
      })
      draw()
    }).catch(()=>{for(const p of same)p.asked=false;shared=null})
  }
  // Among other maps a country shows its own lands only, when look.own is set. As a function of the class and
  // the period it leaves out what another map of these years draws.
  const own=typeof look.own==='function'?look.own:kind=>!look.own||kind
  const hidden=(kind,view,period)=>view.together&&!own(kind,period)
  const closeUp=(view,size)=>city&&size>900&&view.lon>28.5&&view.lon<29.5&&view.lat>40.7&&view.lat<41.4
  // Close to Constantinople src/plans.js draws the city. Over the plan the routes of a thousand years would cover the city, so they wait for a shorter time.
  const routes=(view,size)=>!closeUp(view,size)||view.years&&view.years[1]-view.years[0]<=60
  function base(screen,view){
    if(!map)return
    const {ctx,finish}=softEdge(screen,view,folder)
    const {size,seen,ring}=begin(ctx,view),{alpha}=view,solid=strength(alpha),steps=Math.max(0,Math.log2(size/8)),wide=Math.min(2.2,1+steps*.2)
    if(size>45)refine()
    ctx.save()
    ctx.lineJoin=ctx.lineCap='round'
    // Realms reach a little into the sea and are cut at the coast.
    const cut=()=>{
      ctx.beginPath()
      for(const r of size>45&&detail||map.land)if(seen(r))ring(r)
      ctx.clip('evenodd')
    }
    // Close to the city the colour gives way to the plan.
    const fade=Math.max(0,Math.min(1,(look.fade||1.7)-steps*.21))
    const period=periodAt(map.periods,usual,view.years,look.eras),sharp=look.fine&&size>45
    if(sharp)sharpen(period)
    const paint=(ours,all)=>()=>{for(const realm of period.realms){
      const {kind,tint,rings,fine}=realm,near=!kind&&period.cover?.has(realm)
      const away=hidden(kind,view,period)
      if(Boolean(kind)!==ours||away&&!all)continue
      const inside=(sharp&&fine||rings).filter(seen)
      if(!inside.length)continue
      ctx.beginPath()
      inside.forEach(ring)
      if(away){ctx.globalAlpha=0;ctx.fill('evenodd');continue}
      ctx.globalAlpha=alpha*(kind?.28:.22)*fade;ctx.fillStyle='#f6ecd2';ctx.fill('evenodd')
      ctx.globalAlpha=alpha*(kind?.58:near?.5:.38)*fade;ctx.fillStyle=shades?.[kind]?.[tint]||tints[kind]||(near?close:plain)[tint%3];ctx.fill('evenodd')
      ctx.globalAlpha=solid*(kind?.75:near?.65:.4)*fade;ctx.strokeStyle=names[kind]||ink.border;ctx.lineWidth=kind||near?wide:.8;ctx.stroke()
    }}
    if(fade)fit(ctx,view,draw,close=>{
      if(!close)cut()
      aside(ctx,view,paint(false,close));paint(true,close)()
    })
    ctx.restore()
    finish()
    if(routes(view,size))campaigns.base(screen,view)
  }
  function places(ctx,view,boxes=[]){
    if(!map)return
    const {size,place}=begin(ctx,view),{globe,w,h}=view,german=Number(language==='de'),period=periodAt(map.periods,usual,view.years,look.eras)
    const spot=(p,edge)=>{
      place(vectors(p,globe),0,at)
      return at[2]>.05&&at[0]>edge&&at[0]<w-edge&&at[1]>edge&&at[1]<h-edge
    }
    // With ages the main realm changes its name, so that name comes before those of the routes.
    const first=look.eras&&size<220
    if(first){
      ctx.save()
      ctx.globalAlpha=strength(view.alpha)
      ctx.textBaseline='middle';ctx.lineJoin='round'
      realms(true,r=>r.kind===main)
      ctx.restore()
    }
    if(routes(view,size))campaigns.places(ctx,view,boxes)
    if(closeUp(view,size))return
    ctx.save()
    ctx.globalAlpha=strength(view.alpha)
    ctx.textBaseline='middle';ctx.lineJoin='round'
    let named=0
    function realms(ours,chosen=()=>true){
      ctx.textAlign='center'
      for(const r of period.realms){
        if(!r.name[german]||Boolean(r.kind)!==ours||!chosen(r)||hidden(r.kind,view,period)||(r.kind?view.cover?.has(r):view.cover?.hides(r))||view.together&&boxes.named?.has(r.name[german])||!spot(r,0))continue
        // Realms get their name once it fits into them.
        const great=ours||period.cover?.has(r),large=Math.min(ours?22:great?17:15,(great?10.5:9)+Math.max(0,Math.log2(r.reach*size/60))*(great?2.4:1.3)),text=great?r.name[german].toUpperCase():r.name[german]
        ctx.font=`${great?'700':'italic 500'} ${large}px ${serif}`
        if('letterSpacing' in ctx)ctx.letterSpacing=great?large*.1+'px':'0px'
        const wide=ctx.measureText(text).width
        if(wide>r.reach*size*(great?1.9:1.1))continue
        const [x,y]=at
        for(const shift of [0,-1.4,1.4,-2.8,2.8]){
          const mid=y+shift*large,box=[x-wide/2-2,mid-large*.65,x+wide/2+2,mid+large*.65]
          if(!free(boxes,box))continue
          boxes.push(box)
          // Two maps of the same years can name the same realm.
          if(view.together)(boxes.named??=new Set()).add(r.name[german])
          write(ctx,text,x,mid,names[r.kind]||ink.other,ink.halo,2.6)
          break
        }
      }
      if('letterSpacing' in ctx)ctx.letterSpacing='0px'
    }
    function towns(low,high){
      ctx.textAlign='left'
      for(const p of map.places){
        if(p.rank<low||p.rank>high||p.from>period.last||p.to<period.first||size<(look.dots||steps)[p.rank]||named>=150||crowded(view,p,size)||!spot(p,4))continue
        const [x,y]=at,r=[4.4,3.4,2.7,2.3][p.rank],type=[14,12.5,12,11.5][p.rank]
        const mark=town(view,p,x,y,r)
        if(mark.hidden||!free(boxes,[x-r,y-r,x+r,y+r]))continue
        mark.drawn=true
        boxes.push([x-r-1,y-r-1,x+r+1,y+r+1])
        ctx.beginPath()
        const sign=signs[p.kind]
        if(sign){sign(ctx,x,y,r);ctx.closePath()}
        else if(p.kind==='f')ctx.rect(x-r,y-r,2*r,2*r)
        else if(p.kind==='t')cross(ctx,x,y,r)
        else ctx.arc(x,y,r,0,7)
        ctx.fillStyle=sign?ink.other:p.kind==='c'||p.kind==='t'?ink.capital:p.kind==='p'?names[1]:ink.halo;ctx.fill()
        ctx.strokeStyle=sign||'cpt'.includes(p.kind||' ')?ink.halo:ink.text;ctx.lineWidth=sign||p.kind==='t'?.8:1.3;ctx.stroke()
        if(size<steps[p.rank])continue
        const other=size>45&&p.other[german]
        ctx.font=`italic ${type-1.5}px ${serif}`
        const second=other?ctx.measureText(other).width:0
        ctx.font=`${p.rank<2?700:500} ${type}px ${serif}`
        const wide=Math.max(ctx.measureText(p.name[german]).width,second),drop=other?type+5:type/2+2
        for(const [left,mid] of [[x+r+4,y],[x-r-4-wide,y],[x-wide/2,y-r-drop],[x-wide/2,y+r+type*.8]]){
          const box=[left-2,mid-type/2-2,left+wide+2,mid+drop]
          if(box[0]<2||box[2]>w-2||box[1]<2||box[3]>h-2||!free(boxes,box))continue
          boxes.push(mark.box=box);named++
          write(ctx,p.name[german],left,mid,ink.text,ink.halo)
          if(other){ctx.font=`italic ${type-1.5}px ${serif}`;write(ctx,other,left,mid+type,ink.other,ink.halo)}
          break
        }
      }
    }
    function provinces(){
      ctx.textAlign='center'
      ctx.font=`italic 600 12.5px ${serif}`
      for(const p of period.provinces){
        if(!spot(p,0))continue
        const [x,y]=at,wide=ctx.measureText(p.name[german]).width,box=[x-wide/2-2,y-8,x+wide/2+2,y+8]
        if(!free(boxes,box))continue
        boxes.push(box)
        write(ctx,p.name[german],x,y,names[main],ink.halo,2.6)
      }
    }
    // Exact borders keep their names in close views.
    const reach=look.fine?600:220
    // Where another map of these years draws the main realm, it names the towns and provinces too.
    const towned=look.towns||!hidden(main,view,period)
    if(towned)towns(0,0)
    if(size<reach)realms(true,first?r=>r.kind!==main:undefined)
    if(towned&&size>9)towns(1,1)
    if(towned&&size>18&&size<220)provinces()
    if(size>7&&size<(look.fine?reach:160))realms(false)
    if(towned)towns(2,3)
    // The year of the borders, because they stand for a longer time.
    const faith=look.faith?(german?'Kirchen ':'Churches in ')+Math.min(period.last,Math.max(period.first,view.years?.[1]??usual))+' · ':''
    const text=faith+(german?'Grenzen um ':'Borders around ')+dated(period.year,german)
    ctx.font=`italic 13px ${serif}`;ctx.textAlign='left'
    const wide=ctx.measureText(text).width,low=h-(view.foot||0),box=[w/2-wide/2-4,low-30,w/2+wide/2+4,low-10]
    if(!view.together&&free(boxes,box)){boxes.push(box);write(ctx,text,w/2-wide/2,low-20,ink.text,ink.halo)}
    ctx.restore()
  }
  // One button for each date of the borders, or for each age in look.eras, then the campaigns.
  function controls(host,api){
    const german=Number(language==='de'),make=(tag,text='')=>Object.assign(document.createElement(tag),{textContent:text})
    const heading=make('div',look.eras?german?'Zeitalter':'Ages':german?'Grenzen um':'Borders around'),list=make('div'),key=make('div')
    heading.className='atlasHeading';list.className='campaigns';key.className='campaignKey'
    const ages=look.eras||map.periods.map(p=>[p.first,p.last,dated(p.year,0),dated(p.year,1)])
    list.append(...ages.map(([first,last,...name])=>{
      const b=make('button',name[german])
      b.title=dated(first,german)+'–'+dated(last,german)
      b.onclick=()=>{api.setYears(first,last);api.home();draw()}
      return b
    }))
    const kinds=new Set(map.periods.flatMap(p=>p.realms.map(r=>r.kind)))
    key.append(...Object.entries(keys).filter(([k])=>kinds.has(Number(k))).map(([k,label])=>{const s=make('span',label[german]);s.style.setProperty('--tone',tints[k]);return s}))
    if(look.marks)key.append(make('small',look.marks[german]))
    host.append(heading,list,key)
    campaigns.controls(host,api)
  }
  // ownNames: over the plan of a city, places leaves out the names itself and keeps those of a campaign.
  // The area in which this map leads over the others of the same years, see cover.js: that of its period or its own countries.
  function cover(years,size){
    const period=map&&periodAt(map.periods,usual,years,look.eras)
    if(!period)return
    if(period.cover&&!look.own){
      // Close up the exact borders of its realms take the place of the outline, which reaches a little over them.
      const led=size>45&&!period.sharp&&period.realms.filter(r=>r.fine&&period.cover.has(r))
      if(led.length)period.sharp={...area(led.flatMap(r=>r.fine)),has:period.cover.has,plain:true}
      return size>45&&period.sharp||period.cover
    }
    const ours=period.realms.filter(r=>r.kind&&own(r.kind,period)),sharp=look.fine&&size>45&&ours.every(r=>r.fine)?'sharp':'rough'
    return outline((period.led??={})[sharp]??=ours.flatMap(r=>sharp==='sharp'?r.fine:r.rings))
  }
  return {load,base,places,controls,cover,neighbours:!look.own,ownNames:Boolean(city)}
}
