import {language} from './i18n.js'
import {begin,free,read,shape,strength,vectors,write} from './vectorMap.js'

// Routes of armies and fleets, drawn over the relief or over another drawn map.
// scripts/campaigns.py describes the data in data/campaigns.
//   const map=campaignMap(draw,'napoleon')
// Call map.base last in the base of another map and map.places first in its places, with the
// same boxes, so that names below keep clear. map.controls offers one button for each campaign.
const halo='#fbf5e4'
const dashes={r:[9,6],s:[2,6],l:[14,5]}
// Turns the places of a route into a smooth line through all of them.
export function smooth(points,steps=7){
  const n=points.length/2,out=[]
  if(n<3)return [...points]
  const at=(i,k)=>points[Math.max(0,Math.min(n-1,i))*2+k]
  for(let i=0;i<n-1;i++){
    const gap=j=>Math.max(1e-6,Math.sqrt(Math.hypot(at(j+1,0)-at(j,0),at(j+1,1)-at(j,1))))
    const before=i?gap(i-1):gap(i),here=gap(i),after=i<n-2?gap(i+1):here
    // Tangents of a centripetal curve, which does not loop at sharp turns.
    const slope=[0,1].map(k=>{
      const step=(at(i+1,k)-at(i,k))/here
      const enter=i?((at(i,k)-at(i-1,k))/before*here+step*before)/(before+here):step
      const leave=i<n-2?(step*after+(at(i+2,k)-at(i+1,k))/after*here)/(here+after):step
      return [enter*here,leave*here]
    })
    for(let s=0;s<steps;s++){
      const t=s/steps,u=t*t*(3-2*t),a=t*(1-t)*(1-t),b=t*t*(t-1)
      for(const k of [0,1])out.push(at(i,k)*(1-u)+at(i+1,k)*u+slope[k][0]*a+slope[k][1]*b)
    }
  }
  out.push(at(n-1,0),at(n-1,1))
  return out
}
export const overlaps=(a,b)=>a[0]<=b[1]&&a[1]>=b[0]

// Gives routes that share a stretch their own lanes, so that neither hides the other.
export function lanes(routes){
  const done=[]
  return routes.map(points=>{
    const stops=[],parts=new Set()
    for(let i=0;i<points.length;i+=2)stops.push(points[i].toFixed(3)+','+points[i+1].toFixed(3))
    stops.slice(1).forEach((stop,i)=>parts.add([stops[i],stop].sort().join(' ')))
    const used=done.filter(d=>[...parts].some(part=>d.parts.has(part))).map(d=>d.lane)
    let lane=0
    while(used.includes(lane))lane++
    done.push({parts,lane})
    return lane
  })
}

// Set most to leave the map clear while more campaigns than that are visible and none is chosen.
// Sides in the set hidden are left out.
export function campaignMap(draw,file,most=Infinity,hidden=new Set()){
  let data,loading,focus=null,mark=()=>{}
  const at=[0,0,0]
  function load(){
    return loading??=read('campaigns/'+file).then(({sides,campaigns,title})=>{
      data={title,sides,campaigns:campaigns.map(c=>{
        const courses=c.routes.map(r=>shape(r.at(-1),1000)),lane=lanes(courses.map(r=>r.points))
        return {...c,routes:c.routes.map(([side,kind,years,en,de,when,wann],n)=>{
          const route=courses[n],line=smooth(route.points)
          let x=0,y=0
          // The smooth line bends a little beyond its places.
          const item=shape(line.flatMap(v=>v).map((v,i)=>{const whole=Math.round(v*2000),step=whole-(i%2?y:x);if(i%2)y=whole;else x=whole;return step}),2000)
          return Object.assign(item,{side,kind,years,lane:lane[n],colour:sides[side][0],names:[en,de],dates:[when,wann]})
        })}
      })}
    }).catch(error=>{loading=null;throw error})
  }
  // A chosen campaign stays alone on the map until the visible years change.
  function settle(years){
    if(focus&&years&&focus.span&&(years[0]!==focus.span[0]||years[1]!==focus.span[1]))pick(null)
  }
  // Campaigns shared from another file already show with that file when several maps are together.
  function visible(years,together){
    settle(years)
    if(focus)return [focus.campaign]
    const all=data.campaigns.filter(c=>!(together&&c.shared)&&(!years||overlaps(c.years,years)))
    return all.length>most?[]:all
  }
  function pick(next){
    focus=next
    mark()
  }
  const routes=(campaigns,years)=>campaigns.flatMap(c=>c.routes).filter(r=>!hidden.has(r.side)&&(focus||!years||overlaps(r.years,years)))
  function base(ctx,view){
    if(!data)return
    const {size,seen,place}=begin(ctx,view),campaigns=visible(view.years,view.together),solid=strength(view.alpha)
    const calm=campaigns.length>3,width=Math.max(1.6,Math.min(4.6,1.1+Math.log2(size/5)*.75))*(calm?.72:1)
    ctx.save()
    ctx.lineJoin=ctx.lineCap='round'
    for(const r of routes(campaigns,view.years)){
      r.trace=null
      if(!seen(r))continue
      const v=vectors(r,view.globe),turn=place.turn?.(r),trace=[],aside=r.lane*width*1.4
      for(let i=0;i<v.length;i+=3){
        place(v,i,at,turn)
        if(at[2]>0)trace.push([at[0]+aside,at[1]+aside])
        else if(trace.length)break
      }
      if(trace.length<2)continue
      r.trace=trace
      const [ex,ey]=trace.at(-1)
      let bx,by
      // The arrowhead points along the last stretch of the line.
      for(let i=trace.length-2;i>=0;i--){[bx,by]=trace[i];if(Math.hypot(ex-bx,ey-by)>width*3.2)break}
      const long=Math.hypot(ex-bx,ey-by)||1,ux=(ex-bx)/long,uy=(ey-by)/long,head=width*2.6,arrow=r.kind!=='f'
      const path=()=>{
        ctx.beginPath()
        trace.forEach(([x,y],i)=>{
          if(arrow&&i&&(x-ex)*ux+(y-ey)*uy>-head*.8&&Math.hypot(x-ex,y-ey)<head)return
          i?ctx.lineTo(x,y):ctx.moveTo(x,y)
        })
        if(arrow)ctx.lineTo(ex-ux*head*.8,ey-uy*head*.8)
      }
      const tip=grow=>{
        const h=head+grow,b=width*1.45+grow
        ctx.beginPath()
        ctx.moveTo(ex+ux*grow,ey+uy*grow)
        ctx.lineTo(ex-ux*h-uy*b,ey-uy*h+ux*b);ctx.lineTo(ex-ux*h+uy*b,ey-uy*h-ux*b)
        ctx.closePath();ctx.fill()
      }
      ctx.globalAlpha=solid*(calm?.8:.95)
      ctx.strokeStyle=ctx.fillStyle=halo;ctx.lineWidth=width+(calm?1.5:2.4);ctx.setLineDash([])
      path();ctx.stroke()
      if(arrow)tip(1.3)
      ctx.strokeStyle=ctx.fillStyle=r.colour;ctx.lineWidth=width;ctx.setLineDash(dashes[r.kind]||[])
      path();ctx.stroke();ctx.setLineDash([])
      if(arrow)tip(0)
    }
    ctx.restore()
  }
  // Names and dates of the routes. Adds the space they use to boxes.
  function places(ctx,view,boxes=[]){
    if(!data)return
    const campaigns=visible(view.years,view.together),{size}=begin(ctx,view),{w,h}=view,german=Number(language==='de')
    if(!focus&&campaigns.length>3&&size<45)return
    ctx.save()
    ctx.globalAlpha=strength(view.alpha)
    ctx.textBaseline='middle';ctx.textAlign='left';ctx.lineJoin='round'
    const type=size<14?11:12.5
    for(const r of routes(campaigns,view.years)){
      const trace=r.trace
      if(!trace)continue
      const name=r.names[german],when=r.dates[german]
      ctx.font=`italic ${type-1.5}px Georgia,"Times New Roman",serif`
      const second=ctx.measureText(when).width
      ctx.font=`700 ${type}px Georgia,"Times New Roman",serif`
      const wide=Math.max(ctx.measureText(name).width,second)
      let x=0,y=0
      const spot=[.5,.38,.62,.25,.78,.12,.92].some(part=>{
        const [px,py]=trace[Math.round(part*(trace.length-1))]
        return [[px+9,py],[px-9-wide,py],[px-wide/2,py-type*2.1],[px-wide/2,py+type*1.2]].some(([left,mid])=>{
          const box=[left-3,mid-type*.7,left+wide+3,mid+type*1.75]
          if(box[0]<2||box[2]>w-2||box[1]<2||box[3]>h-2||!free(boxes,box))return false
          boxes.push(box);x=left;y=mid
          return true
        })
      })
      if(!spot)continue
      write(ctx,name,x,y,r.colour,halo,3.4)
      ctx.font=`italic ${type-1.5}px Georgia,"Times New Roman",serif`
      write(ctx,when,x,y+type*1.1,'#33211a',halo,3)
    }
    ctx.restore()
  }
  // One button for each campaign and a key to the colours. only lists the ids to offer. guests are pairs of
  // another campaignMap and its ids, for a map that shows both, see romanMap.js. It must call settle() of all.
  function controls(host,api,{only,guests=[]}={}){
    const german=Number(language==='de'),make=(tag,text='')=>Object.assign(document.createElement(tag),{textContent:text})
    const list=make('div'),key=make('div'),heading=make('div',data.title?.[german]||(german?'Feldzüge':'Campaigns'))
    heading.className='atlasHeading';list.className='campaigns';key.className='campaignKey'
    const team=[self,...guests.map(([map])=>map)]
    const offers=[[self,only],...guests].flatMap(([map,ids])=>map.campaigns(ids).map(campaign=>[campaign,map]))
    if(guests.length)offers.sort((a,b)=>a[0].years[0]-b[0].years[0])
    const buttons=[[null],...offers].map(([campaign,owner])=>{
      const b=make('button',campaign?campaign.name[german]:german?'Alle':'All')
      b.campaign=campaign
      b.onclick=()=>{
        for(const map of team)map.pick(null)
        const span=campaign?api.setYears(...campaign.years):api.setYears()
        if(campaign){owner.pick({campaign,span});api.camera(...campaign.view)}
        else api.home()
        draw()
      }
      return b
    })
    mark=()=>{
      const chosen=team.map(map=>map.chosen()).find(Boolean)||null
      for(const b of buttons)b.setAttribute('aria-pressed',String(b.campaign===chosen))
    }
    for(const [map] of guests)map.follow(mark)
    mark()
    list.append(...buttons)
    const sides=offers.flatMap(([c,map])=>map.sides(c)).filter(([,name],i,all)=>all.findIndex(s=>s[1]===name)===i)
    key.append(...sides.map(([colour,...name])=>{const s=make('span',name[german]);s.style.setProperty('--tone',colour);return s}))
    const kinds=new Set(offers.flatMap(([c])=>c.routes.map(r=>r.kind)))
    key.append(make('small',[['a','━▶ Advance','━▶ Vormarsch'],['r','╍▶ Retreat','╍▶ Rückzug'],['j','━▶ Journey or trade','━▶ Reise oder Handel'],['s','┈▶ By sea','┈▶ Zur See'],['l','━ ━▶ By air','━ ━▶ Aus der Luft'],['f','━━ Front','━━ Front']].filter(k=>kinds.has(k[0])).map(k=>k[1+german]).join('   ')))
    host.append(heading,list,key)
  }
  const self={
    load,base,places,controls,settle,pick,
    chosen:()=>focus?.campaign,
    follow:run=>{mark=run},
    sides:campaign=>campaign.routes.map(r=>data.sides[r.side]),
    campaigns:ids=>data.campaigns.filter(c=>!ids||ids.includes(c.id))
  }
  return self
}
