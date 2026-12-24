import {begin,course,free,read,shape,strength,vectors,town,write} from './vectorMap.js'
import {softEdge} from './softEdge.js'
import {campaignMap} from './campaignMap.js'
import {siteMap} from './siteMap.js'
import {language} from './i18n.js'

// Byzantium and the Ottoman Empire: borders that follow the visible years, towns, a plan of
// Constantinople and the campaigns. scripts/empires.py builds the data. Another empire gives its own
// look: tints, names (colours of the names) and keys for its classes of realms, and main for the class
// whose colour the provinces take. most is that of campaignMap. under(ctx,view) can draw roads below the
// campaigns. With fine, each period has a file of its own with exact borders. See src/maps/russia.js.
const plain=['#d9c79c','#cdbd9d','#c9c3a2']
// 1 Byzantium, 2 its successors, 3 crusader states, 4 Ottomans, 5 lands that paid them tribute.
const byzantine={city:'constantinople',tints:{1:'#a3527a',2:'#c08bab',3:'#6f8fb5',4:'#4f8a5b',5:'#9dbd8c'},
  names:{1:'#6e2349',2:'#7d3f62',3:'#2f4f78',4:'#1f5230',5:'#3d6433'},
  keys:{1:['Byzantium','Byzanz'],2:['Successor states','Nachfolgestaaten'],3:['Crusader states','Kreuzfahrerstaaten'],4:['Ottomans','Osmanen'],5:['Tributaries','Tributpflichtige']}}
const ink={border:'#5d4034',text:'#33211a',other:'#7a5c46',halo:'#fbf5e4',capital:'#8c2f1c'}
// Screen pixels per degree from which each class of town appears.
const steps=[5,13,34,75]
const serif='Georgia,"Times New Roman",serif'

// The borders shown for the visible years: those of the last year, or the usual ones for the whole time.
export function periodAt(periods,usual,years){
  if(!years||years[0]<=periods[0].last&&years[1]>=periods.at(-1).first)return periods.find(p=>p.year===usual)
  return periods.findLast(p=>p.first<=years[1])||periods[0]
}

const dated=(year,german)=>year<0?-year+(german?' v. Chr.':' BCE'):String(year)
export function empireMap(draw,folder,usual,look=byzantine){
  const {tints,names,keys,main=folder==='ottoman'?4:1}=look
  const at=[0,0,0],campaigns=campaignMap(draw,folder,look.most),city=look.city&&siteMap(draw,look.city)
  let map,detail,loading,wanted=false
  function load(){
    return loading??=Promise.all([read(folder+'/map'),campaigns.load(),city?.load()]).then(([data])=>{
      map={
        land:data.land.map(r=>shape(r,1000)),
        periods:data.periods.map(p=>({...p,
          realms:p.realms.map(([en,de,lon,lat,kind,tint,rings])=>{
            const shapes=rings.map(r=>shape(r,1000))
            return {name:[en,de],kind,tint,rings:shapes,points:[lon,lat],reach:Math.max(0,...shapes.map(r=>r.reach))}
          }),
          provinces:p.provinces.map(([en,de,lon,lat])=>({name:[en,de],points:[lon,lat]}))
        })),
        places:data.places.map(([rank,lon,lat,en,de,other,anders,kind,from=-Infinity])=>({rank,kind,from,name:[en,de||en],other:[other,anders||other],points:[lon,lat]}))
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
    if(period.asked)return
    period.asked=true
    read(folder+'/'+period.year).then(data=>{
      const lines=data.lines.map(line=>{
        let x=0,y=0
        return Array.from({length:line.length/2},(_,i)=>[(x+=line[i*2])/1000,(y+=line[i*2+1])/1000])
      })
      const back=lines.map(line=>[...line].reverse())
      data.realms.forEach((rings,i)=>{period.realms[i].fine=rings.map(ring=>course(ring.flatMap(n=>n<0?back[~n]:lines[n])))})
      draw()
    }).catch(()=>{period.asked=false})
  }
  // Among other maps a country shows its own lands only, when look.own is set.
  const hidden=(kind,view)=>look.own&&view.together&&!kind
  const closeUp=(view,size)=>city&&size>900&&view.lon>28.5&&view.lon<29.5&&view.lat>40.7&&view.lat<41.4
  // Over the plan the routes of a thousand years would cover the city, so they wait for a shorter time.
  const routes=(view,size)=>!closeUp(view,size)||view.years&&view.years[1]-view.years[0]<=60
  function base(screen,view){
    if(!map)return
    const {ctx,finish}=softEdge(screen,view,folder)
    const {size,seen,ring}=begin(ctx,view),{alpha}=view,solid=strength(alpha),near=Math.max(0,Math.log2(size/8))
    if(size>45)refine()
    ctx.save()
    ctx.lineJoin=ctx.lineCap='round'
    // Realms reach a little into the sea and are cut at the coast.
    ctx.beginPath()
    for(const r of size>45&&detail||map.land)if(seen(r))ring(r)
    ctx.clip('evenodd')
    // Close to the city the colour gives way to the plan.
    const fade=Math.max(0,Math.min(1,1.7-near*.21))
    const period=periodAt(map.periods,usual,view.years),close=look.fine&&size>45
    if(close)sharpen(period)
    if(fade)for(const {kind,tint,rings,fine} of period.realms){
      if(hidden(kind,view))continue
      const inside=(close&&fine||rings).filter(seen)
      if(!inside.length)continue
      ctx.beginPath()
      inside.forEach(ring)
      ctx.globalAlpha=alpha*(kind?.28:.22)*fade;ctx.fillStyle='#f6ecd2';ctx.fill('evenodd')
      ctx.globalAlpha=alpha*(kind?.58:.38)*fade;ctx.fillStyle=tints[kind]||plain[tint];ctx.fill('evenodd')
      ctx.globalAlpha=solid*(kind?.75:.4)*fade;ctx.strokeStyle=names[kind]||ink.border;ctx.lineWidth=kind?Math.min(2.2,1+near*.2):.8;ctx.stroke()
    }
    ctx.restore()
    look.under?.(ctx,view)
    finish()
    if(closeUp(view,size))city.base(screen,view)
    if(routes(view,size))campaigns.base(screen,view)
  }
  function places(ctx,view,boxes=[]){
    if(!map)return
    const {size,place}=begin(ctx,view),{globe,w,h}=view,german=Number(language==='de'),period=periodAt(map.periods,usual,view.years)
    if(routes(view,size))campaigns.places(ctx,view,boxes)
    if(closeUp(view,size)){city.places(ctx,view,boxes);return}
    const spot=(p,edge)=>{
      place(vectors(p,globe),0,at)
      return at[2]>.05&&at[0]>edge&&at[0]<w-edge&&at[1]>edge&&at[1]<h-edge
    }
    ctx.save()
    ctx.globalAlpha=strength(view.alpha)
    ctx.textBaseline='middle';ctx.lineJoin='round'
    let named=0
    function realms(own){
      ctx.textAlign='center'
      for(const r of period.realms){
        if(!r.name[german]||Boolean(r.kind)!==own||hidden(r.kind,view)||view.together&&boxes.named?.has(r.name[german])||!spot(r,0))continue
        // Realms get their name once it fits into them.
        const large=Math.min(own?22:15,(own?10.5:9)+Math.max(0,Math.log2(r.reach*size/60))*(own?2.4:1.3)),text=own?r.name[german].toUpperCase():r.name[german]
        ctx.font=`${own?'700':'italic 500'} ${large}px ${serif}`
        if('letterSpacing' in ctx)ctx.letterSpacing=own?large*.1+'px':'0px'
        const wide=ctx.measureText(text).width
        if(wide>r.reach*size*(own?1.9:1.1))continue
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
        if(p.rank<low||p.rank>high||p.from>period.last||size<steps[p.rank]||named>=150||!spot(p,4))continue
        const [x,y]=at,r=[4.4,3.4,2.7,2.3][p.rank],type=[14,12.5,12,11.5][p.rank]
        const mark=town(view,p,x,y,r)
        if(!free(boxes,[x-r,y-r,x+r,y+r]))continue
        mark.drawn=true
        boxes.push([x-r-1,y-r-1,x+r+1,y+r+1])
        ctx.beginPath()
        if(p.kind==='f')ctx.rect(x-r,y-r,2*r,2*r)
        else ctx.arc(x,y,r,0,7)
        ctx.fillStyle=p.kind==='c'?ink.capital:p.kind==='p'?names[1]:ink.halo;ctx.fill()
        ctx.strokeStyle=p.kind==='c'||p.kind==='p'?ink.halo:ink.text;ctx.lineWidth=1.3;ctx.stroke()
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
    towns(0,0)
    if(size<220)realms(true)
    if(size>9)towns(1,1)
    if(size>18&&size<220)provinces()
    if(size>7&&size<160)realms(false)
    towns(2,3)
    // The year of the borders, because they stand for a longer time.
    const text=(german?'Grenzen um ':'Borders around ')+dated(period.year,german)
    ctx.font=`italic 13px ${serif}`;ctx.textAlign='left'
    const wide=ctx.measureText(text).width,box=[w/2-wide/2-4,h-30,w/2+wide/2+4,h-10]
    if(!view.together&&free(boxes,box)){boxes.push(box);write(ctx,text,w/2-wide/2,h-20,ink.text,ink.halo)}
    ctx.restore()
  }
  // One button for each date of the borders, then the campaigns.
  function controls(host,api){
    const german=Number(language==='de'),make=(tag,text='')=>Object.assign(document.createElement(tag),{textContent:text})
    const heading=make('div',german?'Grenzen um':'Borders around'),list=make('div'),key=make('div'),plan=make('button',german?'Plan von Konstantinopel':'Plan of Constantinople')
    heading.className='atlasHeading';list.className='campaigns';key.className='campaignKey'
    list.append(...map.periods.map(p=>{
      const b=make('button',dated(p.year,german))
      b.title=dated(p.first,german)+'–'+dated(p.last,german)
      b.onclick=()=>{api.setYears(p.first,p.last);api.home();draw()}
      return b
    }))
    plan.onclick=()=>api.camera(28.955,41.013,2600)
    if(city)list.append(plan)
    const kinds=new Set(map.periods.flatMap(p=>p.realms.map(r=>r.kind)))
    key.append(...Object.entries(keys).filter(([k])=>kinds.has(Number(k))).map(([k,label])=>{const s=make('span',label[german]);s.style.setProperty('--tone',tints[k]);return s}))
    host.append(heading,list,key)
    campaigns.controls(host,api)
  }
  return {load,base,places,controls}
}
