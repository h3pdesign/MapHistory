import {language} from './i18n.js'
import {begin,read,shape,slim,strength,tappable} from './vectorMap.js'

// Who held which land of a war on certain days, and the fronts of these days, for worldWarMap.js.
// scripts/fronts.py builds public/<id>/stages.json from data/fronts/<id>.txt and describes the data:
//   sides   {letter: [colour, English name, German name]}
//   usual   number of the stage for a view of all years
//   shows   {campaign: number of its stage}
//   note    optional line below the key in English and German, in place of that on fronts
//   plain   true if land that a side holds is not marked as occupied
//   zones   list of zones, each a list of rings in 1/1000 of a degree. A zone reaches beyond its state, whose
//           outline cuts it off
//   stages  [date, English name, German name, states, fronts, names]
//             states {number of a state in map.json: [own side, side that holds it, [side, zone, ...], ...]}
//             fronts [English name, German name, points]
//             names  {number of a state: [English name, German name]}
const ink='#2c1a16',halo='#fbf5e4'
// The last stage up to the end of the visible years. A view of the whole war shows the usual one.
export function stageOf({stages,usual},years){
  const year=i=>+stages[i][0].slice(0,4)
  if(!years||years[0]<=year(0)&&years[1]>=year(stages.length-1))return usual
  let found=0
  stages.forEach((_,i)=>{if(year(i)<=years[1])found=i})
  return found
}
export function dateText(date,german){
  const [y,m,d]=date.split('-').map(Number)
  return new Intl.DateTimeFormat(german?'de':'en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(Date.UTC(y,m-1,d))
}
export function heldLand(draw,id,campaigns){
  let data,held=null,last=null,buttons=[],play,playing,now=-1
  async function load(){
    const {stages,zones,...rest}=await read(id+'/stages'),lands=zones.map(rings=>rings.map(r=>shape(r,1000)))
    data={...rest,stages:stages.map(([date,en,de,states,fronts,names])=>[date,en,de,
      new Map(Object.entries(states).map(([i,[own,holder,...parts]])=>[+i,{own,holder,parts:parts.map(([side,...n])=>({side,rings:n.flatMap(z=>lands[z])}))}])),
      fronts.map(([...entry])=>{
        const item=shape(entry.pop(),1000)
        return Object.assign(item,{about:{names:entry,dates:[dateText(date),dateText(date,true)],colour:ink,kind:'f',points:item.points}})
      }),names])}
  }
  // A stage that someone chose stays until the visible years change. A slow page may still draw the years from before.
  const same=(a,b)=>a?.[0]===b?.[0]&&a?.[1]===b?.[1]
  function current(years){
    if(held&&years&&same(held.span,years))held.before=null
    else if(held&&(campaigns.chosen()||years&&!(held.before&&same(held.before,years))))held=null
    last=years
    const next=held?held.at:data.shows[campaigns.chosen()?.id]??stageOf(data,years)
    if(next!==now){now=next;mark()}
    return data.stages[now]
  }
  function mark(){
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===now)))
  }
  const names=()=>data.stages[now]?.[5]||{}
  // The colours of one state inside its outline. path() adds the outline to the context.
  function fill(ctx,view,index,path,alpha){
    const {seen,ring}=begin(ctx,view),state=data.stages[now][3].get(index)
    if(!state)return false
    const {own,holder,parts}=state
    const paint=side=>{
      const occupied=!data.plain&&side!==own&&side!=='-'
      ctx.globalAlpha=alpha*.42;ctx.fillStyle='#f6ecd2';ctx.fill('evenodd')
      ctx.globalAlpha=alpha*(side==='-'?.4:occupied?.5:.72);ctx.fillStyle=data.sides[side][0];ctx.fill('evenodd')
    }
    const near=parts.map(p=>({side:p.side,rings:p.rings.filter(seen)})).filter(p=>p.rings.length)
    ctx.beginPath();path()
    if(!near.length){paint(holder);return true}
    ctx.spread?.(()=>paint(holder))
    ctx.save()
    ctx.clip('evenodd')
    // The parts do not overlap, so together they are the holes in the rest.
    ctx.beginPath();ctx.rect(-10,-10,view.w+20,view.h+20)
    for(const p of near)p.rings.forEach(ring)
    paint(holder)
    for(const p of near){ctx.beginPath();p.rings.forEach(ring);paint(p.side)}
    ctx.restore()
    return true
  }
  function fronts(ctx,view){
    const {size,seen,line}=begin(ctx,view),solid=strength(view.alpha),width=Math.max(1.6,Math.min(4,1.4+Math.log2(Math.max(1,size/4))*.45)),less=slim(size,width),fine=width*less
    ctx.save()
    ctx.lineJoin=ctx.lineCap='round';ctx.setLineDash([])
    for(const item of data.stages[now][4])if(seen(item)){
      ctx.beginPath();line(item,true)
      ctx.globalAlpha=solid*.9;ctx.strokeStyle=halo;ctx.lineWidth=fine+2.4*less;ctx.stroke()
      ctx.globalAlpha=solid;ctx.strokeStyle=ink;ctx.lineWidth=fine;ctx.stroke()
      tappable(view,item.about,{lines:[item]})
    }
    ctx.restore()
  }
  // The date and what it shows, at the top of the map.
  function caption(ctx,view,taken){
    const german=Number(language==='de'),[date,...name]=data.stages[now],lines=[dateText(date,german),name[german]],font=(size,weight)=>`${weight} ${size}px Inter,system-ui,sans-serif`
    ctx.save()
    ctx.font=font(13,700)
    const first=ctx.measureText(lines[0]).width
    ctx.font=font(12,500)
    // A narrow map has room for the date only.
    const both=ctx.measureText(lines[1]).width+24<view.w-170,wide=Math.max(first,both?ctx.measureText(lines[1]).width:0)+24
    const x=view.w/2,top=12,tall=both?42:26,box=[x-wide/2,top,x+wide/2,top+tall]
    taken.push(box)
    ctx.globalAlpha=strength(view.alpha)*.9;ctx.fillStyle=halo
    ctx.beginPath();ctx.roundRect(box[0],top,wide,tall,8);ctx.fill()
    ctx.globalAlpha=strength(view.alpha);ctx.fillStyle=ink
    ctx.textAlign='center';ctx.textBaseline='middle'
    if(both)ctx.fillText(lines[1],x,top+29)
    ctx.font=font(13,700);ctx.fillText(lines[0],x,top+14)
    ctx.restore()
  }
  function controls(host,api){
    stop()
    const german=Number(language==='de'),make=(tag,text='')=>Object.assign(document.createElement(tag),{textContent:text})
    const heading=make('div',german?'Wer das Land hielt':'Who held the land'),list=make('div'),key=make('div')
    heading.className='atlasHeading';list.className='campaigns';key.className='campaignKey'
    function show(at){
      const year=+data.stages[at][0].slice(0,4)
      campaigns.pick(null)
      const before=last
      held={at,before,span:api.setYears(year,year)}
      draw()
    }
    buttons=data.stages.map(([date,...name],at)=>{
      const b=make('button',dateText(date,german)+' · '+name[german])
      b.onclick=()=>{stop();show(at)}
      return b
    })
    play=make('button')
    play.onclick=()=>{
      if(playing)return stop()
      let at=now<data.stages.length-1&&held?now:0
      show(at)
      playing=setInterval(()=>{
        // Another choice or map ends the play.
        if(!list.isConnected||!held)return stop()
        show(++at)
        if(at===data.stages.length-1)stop()
      },2600)
      label()
    }
    label()
    mark()
    list.append(play,...buttons)
    key.append(...Object.values(data.sides).map(([colour,...name])=>{const s=make('span',name[german]);s.style.setProperty('--tone',colour);return s}))
    key.append(make('small',data.note?data.note[german]:german?'Blasser: besetztes Land. Dunkle Linien: Fronten.':'Paler: occupied land. Dark lines: fronts.'))
    host.append(heading,list,key)
  }
  function label(){
    if(play)play.textContent=playing?'❚❚ Pause':language==='de'?'▶ Abspielen':'▶ Play'
  }
  function stop(){
    clearInterval(playing)
    playing=null
    label()
  }
  return {load,current,fill,fronts,names,caption,controls}
}
