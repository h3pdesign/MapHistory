import {begin,course,free,read,slim,strength,tappable,town,vectors,write} from './vectorMap.js'
import {worldWarMap} from './worldWarMap.js'
import {language} from './i18n.js'
import {leaving} from './trail.js'
import {classes,middle,raidFigures,shareText,toneOf} from './raidsScale.js'
import {planesOf} from './planeData.js'
import {ease} from './steady.js'

// The bombing war over Germany. Each town is a disc as large as its people of 1939. The part of its dwellings that lies in
// ruins fills it like the hand of a clock. Lines show the great raids. scripts/bombing.py builds the data.
const paper='#fffdf6',ink='#3b2a2a',serif='Georgia,"Times New Roman",serif'
export const forces={B:['#2b6cb0','British, mostly by night','Britisch, meist bei Nacht'],A:['#c46a00','American, by day','Amerikanisch, bei Tag'],J:['#6b4fa0','British and American','Britisch und amerikanisch']}
const t=(en,de)=>language==='de'?de:en
const START=Date.UTC(1940,0,1)/6e4,DAY=1440
const dateOf=day=>new Date((START+day*DAY)*6e4)
export const dayText=(day,options={day:'numeric',month:'long',year:'numeric'})=>new Intl.DateTimeFormat(language==='de'?'de':'en-GB',{timeZone:'UTC',...options}).format(dateOf(day))
const monthOf=day=>{const d=dateOf(day);return (d.getUTCFullYear()-1940)*12+d.getUTCMonth()}
export const periods=[
  [1940,1941,'First raids','Erste Angriffe'],[1942,1942,'Whole cities as targets','Ganze Städte als Ziel'],[1943,1943,'Ruhr, Hamburg and Kassel','Ruhr, Hamburg und Kassel'],
  [1944,1944,'Fuel, railways and old towns','Treibstoff, Bahnen und Altstädte'],[1945,1945,'The last four months','Die letzten vier Monate']
]
const areas=[
  [['All of Germany','Ganz Deutschland'],10.6,51.2,12],[['Ruhr and Rhine','Ruhr und Rhein'],7,51.35,26],[['North','Norden'],9.6,53.7,13],[['Berlin and the east','Berlin und der Osten'],12.6,51.7,13],[['South-west','Südwesten'],8.8,49.2,16],[['Bavaria','Bayern'],11.2,48.9,14]
]
/** The share of the final damage that a town had after a month, from 0 to 1. Estimated from the bombs, see scripts/bombing.py. */
export function damage(months,until){
  const last=months.findLast(([m])=>m<=until)
  return last?last[3]/100:0
}
/** How many tons had fallen after a month: British and American. */
export const fallen=(months,until)=>months.reduce((sum,[m,raf,us])=>m<=until?[sum[0]+raf,sum[1]+us]:sum,[0,0])
// The text of a raid with its figures, in English and German. Most texts name the dead themselves.
const told=r=>r.text.map((text,german)=>{const figures=raidFigures(r.proof?r:{...r,dead:''},german).join(', ');return text+(figures?` (${figures})`:'')})
export function townOf([names,lon,lat,people,share,inner,[exact,core],raf,us,raids,months],i){
  return {i,names,lon,lat,people,share,inner,exact,core,raf,us,raids,months}
}
export function raidOf([day,days,force,city,names,text,book,url,from,tons,planes,dead,event,proof],i){
  return {i,day,days,force,city,names,text,book,url,from,tons,planes,dead,event,proof}
}
// The way of the bombers bends a little to the north, so that many of them do not hide one another.
function flight([x,y],[u,v]){
  const cx=(x+u)/2-(v-y)*.12,cy=(y+v)/2+(u-x)*.12
  return course(Array.from({length:33},(_,i)=>{const a=i/32,b=1-a;return [b*b*x+2*a*b*cx+a*a*u,b*b*y+2*a*b*cy+a*a*v]}))
}

// The bombers fly as a wedge, the escorts smaller beside them. Places are counted in wing spans, forwards and to the side.
const wedge=[[.5,0],[-.15,-.72],[-.15,.72],[-.8,-1.44],[-.8,1.44]],guard=[[.75,-.95],[.75,.95]]
const sprites={}
function sprite(id,done){
  const image=new Image
  image.onload=()=>{
    // A light edge, so that a green aircraft stands out from a green land.
    const sheet=Object.assign(document.createElement('canvas'),{width:128,height:128}),c=sheet.getContext('2d')
    for(let a=0;a<12;a++)c.drawImage(image,Math.cos(a*Math.PI/6)*2.6,Math.sin(a*Math.PI/6)*2.6)
    c.globalCompositeOperation='source-in';c.fillStyle=paper;c.fillRect(0,0,128,128)
    c.globalCompositeOperation='source-over';c.drawImage(image,0,0)
    sprites[id]=sheet;done()
  }
  image.src=`./bombing/planes/${id}-top.webp`
}
function formation(ctx,{bombers,escorts},x,y,angle,wide,single){
  ctx.save()
  ctx.translate(x,y);ctx.rotate(angle)
  const put=(id,[far,side],k)=>{
    if(!sprites[id])return
    ctx.save();ctx.translate(far*wide,side*wide);ctx.rotate(Math.PI/2);ctx.drawImage(sprites[id],-wide*k/2,-wide*k/2,wide*k,wide*k);ctx.restore()
  }
  if(!single){wedge.forEach((spot,i)=>i&&put(bombers[i%bombers.length],spot,1));guard.forEach((spot,i)=>escorts.length&&put(escorts[i%escorts.length],spot,.5))}
  put(bombers[0],single?[0,0]:wedge[0],1)
  ctx.restore()
}

const story=({raf,us,raids})=>{
  const tons=raf+us,step=10**Math.max(0,Math.floor(Math.log10(tons||1))-1),round=Math.round(tons/step)*step
  return raids?[`The lists of missions name ${raids} ${raids===1?'day':'days'} with larger raids and about ${round.toLocaleString('en')} tonnes of bombs.`,`Die Einsatzlisten nennen ${raids} ${raids===1?'Tag':'Tage'} mit größeren Angriffen und etwa ${round.toLocaleString('de')} Tonnen Bomben.`]:
    ['The lists of missions name only small raids.','Die Einsatzlisten nennen nur kleinere Angriffe.']
}

let desk,arrive
const arrived=new Promise(done=>{arrive=done})
/** Opens the overview: 'cities', 'months', 'raids', 'aircraft', the German name of a town or the id of an aircraft. It needs no map. toMap() brings that once the overview leads to it. */
export async function openRaids(root,start,toMap){
  const [{openRaidsOverview},data]=await Promise.all([import('./raidsOverview.js'),facts()]),then=async act=>{await toMap();await arrived;act()}
  return openRaidsOverview(root,data,{visit:c=>then(()=>desk.visit(c)),play:()=>then(()=>desk.play())},start)
}
const facts=()=>read('bombing/map').then(found=>{
  const cities=found.cities.map(townOf),raids=found.raids.map(raidOf)
  for(const r of raids){
    r.town=cities[r.city];r.year=dateOf(r.day).getUTCFullYear()
    r.craft=planesOf(r.force,dateOf(r.day).toISOString().slice(0,10))
  }
  return {cities,raids,months:found.months}
})
export function raidsMap(draw){
  const at=[0,0,0],ground=worldWarMap(draw,'ww2',1939,true)
  let data,loading,clock=null,chosen=null,left=0,flying=[]
  // What the person shows: a disc for each town, and the zones of destruction around them.
  const layers={marks:true,zones:true}
  function load(){
    return loading??=Promise.all([facts(),ground.load()]).then(([{cities,raids,months}])=>{
      for(const c of cities){
        c.spot=course([[c.lon,c.lat]])
        const nature=c.share===null?['Bombed place','Bombardierter Ort']:[`Bombed city, ${shareText(c.share,c.exact)} of dwellings destroyed`,`Bombardierte Stadt, ${shareText(c.share,c.exact)} der Wohnungen zerstört`]
        c.place={names:c.names,points:[c.lon,c.lat],rank:0,show:section=>card(section,c),
          record:[c.lon,c.lat,c.names[0],[],['',0,0,''],nature,story(c).concat('https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#bombing-of-germany'),[]]}
      }
      for(const r of raids){
<<<<<<< HEAD
        const {town:c,year}=r
        r.line=flight(r.from,[c.lon,c.lat])
        r.about={names:r.names,years:[year,year],get dates(){const text=dayText(r.day);return [text,text]},colour:forces[r.force][0],side:forces[r.force].slice(1),kind:'l',points:[...r.line.points],text:r.text}
=======
        const c=cities[r.city],year=dateOf(r.day).getUTCFullYear()
        r.craft=planesOf(r.force,dateOf(r.day).toISOString().slice(0,10));r.line=flight(r.from,[c.lon,c.lat]);r.town=c;r.year=year
        r.about={names:r.names,years:[year,year],get dates(){const text=dayText(r.day);return [text,text]},colour:forces[r.force][0],side:forces[r.force].slice(1),kind:'l',points:[...r.line.points],text:told(r)}
>>>>>>> origin/main
      }
      // An app without pictures keeps the dots.
      if(typeof Image==='function')for(const id of new Set(raids.flatMap(r=>[...r.craft.bombers,...r.craft.escorts])))sprite(id,draw)
      // Great towns come first and keep their place, small ones fill the gaps.
      const order=[...cities].sort((a,b)=>b.people*(1+b.share/40)-a.people*(1+a.share/40)||b.raf+b.us-a.raf-a.us)
      data={cities,raids,months,order}
    }).catch(error=>{loading=null;throw error})
  }
  async function card(section,c){
    if(!section.closest)return
    const {cityFigure}=await import('./raidsOverview.js')
    if(section.isConnected)section.querySelector('.townFacts')?.before(cityFigure(c,data,()=>{leaving();overview(c.names[1])}))
  }
  // The last month that counts: that of the clock, or the end of the visible years.
  const until=view=>clock!==null?monthOf(clock):view.years?(Math.min(1945,view.years[1])-1940)*12+11:71
  const shown=(r,view)=>chosen?r===chosen:clock!==null?r.day<=clock||r===next():!view.years||r.year>=view.years[0]&&r.year<=view.years[1]
  const next=()=>data.raids.find(r=>r.day>clock)
  // How far the bombers have come on their way, from the last great raid to the next one.
  function progress(r){
    if(clock===null||r.day<=clock)return 1
    const before=data.raids.findLast(o=>o.day<=clock)?.day??r.day-30
    return Math.max(0,Math.min(1,(clock-before)/(r.day-before)))
  }
  // The aircraft of a chosen raid fly to its town once and stay before it.
  const near=.62,trip=6500
  const reached=()=>{const k=left?Math.min(1,(performance.now()-left)/trip):1;return .06+(near-.06)*ease(k)}
  function depart(){
    if(typeof requestAnimationFrame!=='function'||typeof matchMedia!=='function'||matchMedia('(prefers-reduced-motion:reduce)').matches)return
    const own=chosen
    left=performance.now()
    const go=()=>{if(chosen!==own)return;if(performance.now()-left>=trip)left=0;else requestAnimationFrame(go);draw()}
    requestAnimationFrame(go)
  }
  // From afar the zones stay narrow and pale, so that the single towns and the land show. Close up they are as wide as the destruction.
  const nearness=size=>Math.max(0,Math.min(1,(size-34)/160))
  const radius=(c,size)=>Math.max(size<14?2.6:3.4,Math.sqrt(c.people)*.36*Math.min(2.2,Math.max(.55,(size/42)**.45)))
  // Zones of destruction like the steps of a height map: one for each class that a town reached, the inner city in the middle.
  // All zones of a class are one shape, so neighbours such as the towns of the Ruhr grow together.
  function zones(ctx,view){
    const {place,size}=begin(ctx,view),{globe,w,h}=view,month=until(view),rings=classes.map(()=>[])
    for(const c of data.cities){
      const part=c.share===null?0:damage(c.months,month)
      if(!part)continue
      place(vectors(c.spot,globe),0,at)
      const [x,y,front]=at,whole=part*middle(c.share,c.exact),core=c.inner===null?whole:part*middle(c.inner,c.core)
      const steps=classes.filter(([from])=>whole>=from).length,deep=Math.max(steps,classes.filter(([from])=>core>=from).length)
      // Close up the zones are as large as such a town was, about 17 km around the middle of Berlin.
      const ground=Math.sqrt(c.people)*.27/111*size,band=2.7*Math.min(2,Math.max(.7,(size/24)**.4))*(.42+.58*nearness(size))*Math.min(1.25,.45+Math.sqrt(c.people)/24),disc=radius(c,size)
      const reach=i=>Math.max(disc+band*(deep-i),ground*(i<steps?1-.55*i/steps:.45*(1-(i-steps)/(deep-steps+1)))),far=reach(0)
      if(front<.05||x<-far||y<-far||x>w+far||y>h+far)continue
      for(let i=0;i<deep;i++)rings[i].push([x,y,reach(i)])
    }
    ctx.save()
    ctx.globalAlpha=strength(view.alpha)*(.4+.16*nearness(size))
    rings.forEach((own,i)=>{
      if(!own.length)return
      ctx.beginPath()
      for(const [x,y,r] of own){ctx.moveTo(x+r,y);ctx.arc(x,y,r,0,7)}
      ctx.fillStyle=classes[i][1];ctx.fill()
    })
    ctx.restore()
  }
  function base(ctx,view){
    flying=[]
    if(!data)return
    if(!view.together)ground.base(ctx,{...view,alpha:view.alpha*.7,noRoutes:true,marks:undefined,towns:undefined})
    if(layers.zones&&!view.together)zones(ctx,view)
    if(view.noRoutes)return
    const {place,size,seen}=begin(ctx,view),own=data.raids.filter(r=>shown(r,view)),many=own.length>12&&clock===null
    const wide=(many?1.5:2)*slim(size,2),plane=Math.min(52,Math.max(20,size*(many?.72:1.05)))
    ctx.save()
    ctx.lineCap=ctx.lineJoin='round'
    for(const r of own){
      const part=progress(r)
      if(!part||!seen(r.line))continue
      const v=vectors(r.line,view.globe),way=[]
      for(let i=0;i<=32;i++){place(v,i*3,at);if(at[2]>.05)way.push([at[0],at[1]])}
      if(way.length<2)continue
      // The point of the way at a share of its length, with the direction there. It turns evenly from point to point.
      const lean=i=>{const a=way[Math.max(0,i-1)],b=way[Math.min(way.length-1,i+1)];return [b[0]-a[0],b[1]-a[1]]},mix=(a,b,k)=>a+(b-a)*k
      const along=share=>{const k=share*(way.length-1),i=Math.min(way.length-2,Math.floor(k)),[x,y]=way[i],[u,v]=way[i+1];return {i,spot:[x+(u-x)*(k-i),y+(v-y)*(k-i)],angle:Math.atan2(mix(lean(i)[1],lean(i+1)[1],k-i),mix(lean(i)[0],lean(i+1)[0],k-i))}}
      const tip=along(part),trace=part<1?[...way.slice(0,tip.i+1),tip.spot]:way
      // The more bombs, the broader the line.
      const past=clock!==null&&r.day<clock-45,colour=forces[r.force][0],line=wide*(.6+Math.sqrt(r.tons)/55)
      ctx.beginPath()
      trace.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y))
      ctx.globalAlpha=strength(view.alpha)*(past?.25:many?.55:.9)
      if(!past&&!many){ctx.strokeStyle=paper;ctx.lineWidth=line+1.6;ctx.stroke()}
      ctx.strokeStyle=colour;ctx.lineWidth=line;ctx.stroke()
      if(part===1)tappable(view,r.about,{trace})
      // Where the aircraft are on the line: under way in the player, before the town of a chosen raid, else one alone near the middle.
      const on=part<1?part:r===chosen?reached():clock===null&&!view.together?.42+r.i%4*.09:0
      if(on&&sprites[r.craft.bombers[0]]){
        const single=part===1&&r!==chosen,span=single?plane*.85:plane,{spot,angle}=along(on)
        if(!single||flying.every(f=>Math.hypot(f.spot[0]-spot[0],f.spot[1]-spot[1])>span*1.25))flying.push({craft:r.craft,spot,span,single,angle,
          // In the player they appear over their airfield and are gone soon after the target.
          solid:part<1?ease(part/.07)*ease((1-part)/.05):1})
      }
      else if(part<1){
        const [x,y]=trace.at(-1)
        ctx.beginPath();ctx.arc(x,y,4,0,7);ctx.fillStyle=colour;ctx.fill();ctx.strokeStyle=paper;ctx.lineWidth=1.5;ctx.stroke()
      }
    }
    ctx.restore()
  }
  function places(ctx,view,boxes=[]){
    if(!data)return
    // Single aircraft lie below the discs, a formation above them. Names keep clear of it.
    const fly=alone=>{
      ctx.save()
      ctx.globalAlpha=strength(view.alpha);ctx.shadowColor='#10151880';ctx.shadowBlur=5;ctx.shadowOffsetY=5
      for(const {craft,spot:[x,y],span,single,angle,solid} of flying)if(single===alone){ctx.globalAlpha=strength(view.alpha)*solid;formation(ctx,craft,x,y,angle,span,single)}
      ctx.restore()
    }
    for(const {spot:[x,y],span,single,angle} of flying)if(!single)for(const [far,side] of wedge){
      const u=x+(Math.cos(angle)*far-Math.sin(angle)*side)*span,v=y+(Math.sin(angle)*far+Math.cos(angle)*side)*span
      boxes.push([u-span*.35,v-span*.35,u+span*.35,v+span*.35])
    }
    fly(true)
    if(!layers.marks){fly(false);return}
    const {place,size}=begin(ctx,view),{globe,w,h,together}=view,german=Number(language==='de'),month=until(view),drawn=[],named=[]
    // Among the maps of the time only the great cities stay from afar.
    const least=together?size<30?400:120:0
    ctx.save()
    ctx.textBaseline='middle';ctx.textAlign='left';ctx.lineJoin='round'
    const solid=strength(view.alpha),now=chosen||clock!==null&&data.raids.findLast(r=>r.day<=clock)
    function label(d){
      const {c,x,y,r,part,mark}=d,large=c.people>=350
      // From afar only the greater towns have a name, and those whose fate was the worst.
      if(size<=(together?40:9)||size<62&&c.people<90&&c!==now?.town&&!(c.people>=45&&c.share>=60))return
      const type=large?13:c.people>=90?12:11
      const name=c.names[german],ruin=part>=.005&&c.share!==null&&(size>62||large||c===now?.town)
      const share=!ruin?'':month<63?'≈ '+Math.round(part*100)+' %':c.share||c.exact?shareText(c.share,c.exact).replace(/ (or|und) .*/,'').replace(/^80 %/,'≥ 80 %'):''
      const text=(name+' '+share).trim()
      ctx.font=`600 ${type}px ${serif}`
      const wide=ctx.measureText(text).width
      for(const [left,mid] of [[x+r+4,y],[x-r-4-wide,y],[x-wide/2,y-r-9],[x-wide/2,y+r+9]]){
        const box=[left-2,mid-7,left+wide+2,mid+7]
        if(box[0]<2||box[2]>w-2||box[1]<2||box[3]>h-2||!free(boxes,box))continue
        boxes.push(mark.box=box)
        named.push({text,type,left,mid,box})
        break
      }
    }
    // The town of the present raid comes first, then the great cities with their names, then the small towns beside them.
    for(const c of now?[now.town,...data.order.filter(c=>c!==now.town)]:data.order){
      if(c.people<least||month<c.months[0]?.[0])continue
      place(vectors(c.spot,globe),0,at)
      const [x,y,front]=at,r=radius(c,size)
      if(front<.05||x<-r||y<-r||x>w+r||y>h+r)continue
      if(drawn.some(d=>Math.hypot(d.x-x,d.y-y)<(d.r+r)*.86+1)||named.some(({box:[a,b,c,d]})=>x+r>a&&x-r<c&&y+r>b&&y-r<d))continue
      const mark=town(view,c.place,x,y,r+2)
      if(mark.hidden)continue
      mark.drawn=true
      const known=c.share!==null,part=known?damage(c.months,month)*middle(c.share,c.exact)/100:0,tone=known?toneOf(part*100):'#6d6a66'
      ctx.globalAlpha=solid
      ctx.beginPath();ctx.arc(x,y,r+1.6,0,7);ctx.fillStyle=paper;ctx.fill()
      ctx.beginPath();ctx.arc(x,y,r,0,7)
      ctx.fillStyle=r<4?tone:known?'#f3e6cf':'#ddd6c8';ctx.fill()
      if(r>=4&&part>.005){
        ctx.beginPath();ctx.moveTo(x,y);ctx.arc(x,y,r,-Math.PI/2,-Math.PI/2+part*2*Math.PI);ctx.closePath()
        ctx.fillStyle=tone;ctx.fill()
      }
      ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.strokeStyle=known?tone:'#6d6a66';ctx.lineWidth=r<6?1.2:2;ctx.stroke()
      const d={c,x,y,r,part,tone,mark}
      drawn.push(d)
      boxes.push([x-r,y-r,x+r,y+r])
      if(c.people>=350||c===now?.town){label(d);d.done=true}
    }
    // A great raid of the present moment glows around its town.
    if(now){
      const r=now,spot=drawn.find(d=>d.c===r.town)
      if(spot){
        const far=spot.r+6+Math.sqrt(r.tons)*.32
        ctx.globalAlpha=solid*.9;ctx.lineWidth=2.4;ctx.strokeStyle='#1d1512'
        ctx.beginPath();ctx.arc(spot.x,spot.y,spot.r+5,0,7);ctx.stroke()
        ctx.globalAlpha=solid*.28;ctx.fillStyle='#ff6a2b'
        ctx.beginPath();ctx.arc(spot.x,spot.y,far,0,7);ctx.arc(spot.x,spot.y,spot.r+5,0,7,true);ctx.fill('evenodd')
      }
    }
    fly(false)
    ctx.globalAlpha=solid
    for(const d of drawn)if(!d.done)label(d)
    for(const {text,type,left,mid} of named){
      ctx.font=`600 ${type}px ${serif}`
      write(ctx,text,left,mid,ink,paper)
    }
    ctx.restore()
  }
  const overview=async start=>{
    const {openRaidsOverview}=await import('./raidsOverview.js')
    await openRaidsOverview(desk.host.closest('dialog')||document.body,data,{visit:desk.visit,play:desk.play,visitRaid:desk.visitRaid},start)
  }
  function controls(host,api){
    const german=Number(language==='de'),make=(tag,name,text='')=>Object.assign(document.createElement(tag),{className:name,textContent:text})
    const button=(parent,text,run)=>{const b=Object.assign(make('button','',text),{type:'button',onclick:run});parent.append(b);return b}
    const times=make('div','campaigns'),raids=make('div','campaigns'),views=make('div','campaigns'),key=make('div','raidKey'),shows=make('div','campaigns'),pages=Boolean(host.closest)
    const mark=()=>{for(const b of raids.children)b.setAttribute('aria-pressed',b.raid===chosen)}
    // Plays all great raids, or shows one of them in the player, from where the next and the last are one step away.
    const play=one=>{
      api.setYears(1940,1945);api.showRoutes();if(!one)api.home()
      api.playDays({name:['Bombing of Germany','Bombenkrieg über Deutschland'],byDay:true,at:one&&data.raids.indexOf(one),
        clock:['The fill of each town is estimated from the bombs dropped so far.','Die Füllung jeder Stadt ist aus den bis dahin gefallenen Bomben geschätzt.'],
        moments:data.raids.map(r=>[START+r.day*DAY,...r.names,...told(r)]),
        show(minutes){clock=(minutes-START)/DAY;if(chosen&&chosen.day!==clock){chosen=null;mark()}draw()},leave(){clock=chosen=null;mark();draw()}})
    }
    const visitRaid=r=>{
      if(api.playDays&&pages)play(r)
      else{api.setYears(r.year,r.year);api.showRoutes()}
      chosen=r
      mark();depart()
      api.camera((r.from[0]+r.town.lon)/2,(r.from[1]+r.town.lat)/2-.3,Math.min(13,150/(r.town.lon-r.from[0]))*(matchMedia('(max-width:700px)').matches?.6:1))
      draw()
    }
    const all=button(make('div'),t('All cities and their destruction','Alle Städte und ihre Zerstörung'),()=>{leaving();overview('cities').catch(error=>{console.error(error);all.textContent=t('Overview not available','Übersicht nicht verfügbar')})})
    all.className='ordersOpen';all.hidden=!pages
    const wall=button(make('div'),t('The aircraft as models','Die Flugzeuge als Modelle'),()=>{leaving();overview('aircraft').catch(error=>{console.error(error);wall.textContent=t('Models not available','Modelle nicht verfügbar')})})
    wall.className='ordersOpen';wall.hidden=!pages
    if(api.playDays){const b=button(times,t('▶ Play the air war','▶ Luftkrieg abspielen'),()=>play());b.className='raidPlay'}
    for(const [from,to,...names] of periods)button(times,names[german],()=>{chosen=null;mark();api.setYears(from,to);api.home();draw()})
    for(const r of data.raids){
      const b=button(raids,r.town.names[german]+', '+dayText(r.day,{day:'numeric',month:'short',year:'numeric'}),()=>{
        if(chosen!==r)return visitRaid(r)
        chosen=null;mark();api.setYears(1940,1945);api.home();draw()
      })
      b.raid=r
    }
    mark()
    for(const [text,...view] of areas)button(views,text[german],()=>api.camera(...view))
    for(const [from,colour] of classes){const s=make('span','',from===0?'<20':from===80?'≥80':from===60?'60–80':`${from}–${from+10}`);s.style.setProperty('--tone',colour);key.append(s)}
    for(const [id,...names] of [['marks','Cities as discs','Städte als Scheiben'],['zones','Zones of destruction','Zonen der Zerstörung']]){
      const b=button(shows,names[german],()=>{layers[id]=!layers[id];b.setAttribute('aria-pressed',layers[id]);draw()})
      b.setAttribute('aria-pressed',true)
    }
    const sides=make('div','campaignKey routeKey')
    for(const [colour,...names] of Object.values(forces)){const s=make('span','',names[german]);s.style.setProperty('--tone',colour);sides.append(s)}
    desk={host,play,overview,visitRaid,visit(c){chosen=null;mark();api.setYears(1940,1945);api.camera(c.lon,c.lat,24);draw()}}
    host.append(all,wall,make('div','atlasHeading',t('Periods','Zeitabschnitte')),times,
      make('div','atlasHeading',t('Dwellings destroyed, in percent','Zerstörte Wohnungen in Prozent')),key,shows,
      make('small','stoneNote',t('Each disc is a town, as large as its people of 1939. The part of its dwellings destroyed by the end of the war fills it. The zones around it grow and darken with the destruction, and their core stands for the inner city. They are no exact outlines. The broader the line of a raid, the more bombs fell. Before 1945 the fill is estimated from the bombs dropped so far. More towns appear as you zoom in. The aircraft on the lines are the types of that time. The timeline and the tab Events tell what happened.','Jede Scheibe ist eine Stadt, so groß wie ihre Bevölkerung von 1939. Der bis Kriegsende zerstörte Anteil der Wohnungen füllt sie. Die Zonen darum wachsen und dunkeln mit der Zerstörung, ihr Kern steht für die Innenstadt. Genaue Umrisse sind sie nicht. Je breiter die Linie eines Angriffs, desto mehr Bomben fielen. Vor 1945 ist die Füllung aus den bis dahin gefallenen Bomben geschätzt. Näher heran erscheinen mehr Städte. Die Flugzeuge auf den Linien sind die Typen dieser Zeit. Zeitleiste und Reiter „Ereignisse“ erzählen, was geschah.')),
      make('div','atlasHeading',t('Great raids','Große Angriffe')),sides,raids,make('div','atlasHeading',t('Areas','Gebiete')),views)
    arrive()
  }
  return {load,base,places,controls}
}
