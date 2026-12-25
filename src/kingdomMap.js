import {joinArcs} from './arcs.js'
import {begin,crowded,beyond,free,read,shape,spots,strength,tappable,town,vector,vectors,write,veil} from './vectorMap.js'
import {campaignMap,overlaps} from './campaignMap.js'
import {language} from './i18n.js'
import {area,outline as led} from './cover.js'
import {fit,shore} from './shore.js'

// One country through all its history: its territory in the last visible year, towns since their
// founding, sites and walls, and thousands of monuments in close views.
//   kingdomMap(draw,'denmark')
// reads map.json, detail.json (close views) and monuments.json (closer still) from public/denmark and the
// campaigns of the same name. scripts/denmark.py builds the files and describes them.
// Optional: coasts, canals and coastlines (scripts/netherlands.py), for a country whose coast moved.
// With sheets in map.json (scripts/germany.py) the stages named there have files of their own, such as 1455.json and
// 1455-detail.json, which load when the timeline reaches them. Until then the last stage stays.
// With shore in detail.json the areas reach out to sea, and the coast of src/shore.js cuts them.
// A second map of one country names the folder with the files of its close views, kingdomMap(draw,'shogun','japan').
const ink={border:'#5d4034',edge:'#a02a1f',text:'#33211a',state:'#6b2f20',halo:'#fbf5e4',water:'#5b93ad',wall:'#5a2d1c',site:'#7a3f8c',sea:'#2b7076',land:'#7f9c67'}
const marks=['#7a5a33','#3f3a36','#6d6152','#a02a1f','#8f2a1e','#4a5a2c','#4a4a55','#2f5f7a','#2f5f7a','#7a3f8c']
// Screen pixels per degree from which each class of town and site appears.
const towns=[22,55,110],sites=[45,150]
// Among the many small lands of a map with sheets, from afar only the great ones have their borders and names, and
// towns keep this distance in pixels. All appear step by step on zooming in, until these sizes.
const CALM=[20,110],ROOM=26
const calmed=size=>Math.max(0,Math.min(1,Math.log(CALM[1]/size)/Math.log(CALM[1]/CALM[0])))
const serif='Georgia,"Times New Roman",serif'

const reachOf=(sheet,units)=>Math.max(0,...units.map(u=>sheet.reach[u]))
// The territory at the end of the visible years, and what was given up within them. Maps made of stages draw each
// with areas of its own, so nothing counts as given up.
export function territory(rows,[from,to],stages){
  const owner=new Map(),lost=new Map(),current=rows.filter(r=>r[0]<=to&&to<=r[1])
  for(const row of current)for(const unit of row[3])owner.set(unit,row)
  if(!stages&&to-from<=160)for(const row of rows)if(row[1]>=from&&row[1]<to)for(const unit of row[3])if(!owner.has(unit))lost.set(unit,row)
  return {year:to,owner,lost,current}
}
// Whether the line between two parts of the realm is a border: 0 none, 1 within the realm, 2 its outer border.
// Statuses in thin, optional in map.json, are lands around the country: its outer border runs between them and the rest.
export function division(owner,a,b,thin=''){
  const x=owner.get(a),y=owner.get(b)
  if(!x&&!y||x===y)return 0
  if(!x||!y)return thin.includes((x||y)[2])?1:2
  if(thin.includes(x[2])!==thin.includes(y[2]))return 2
  // Capital letters mark lands of a ruler outside the realm, such as Prussia beyond the Holy Roman Empire.
  if((x[2]<'a')!==(y[2]<'a'))return 2
  return x[2]===y[2]&&(x[2]==='k'||!x[4]||!y[4])?0:1
}

// What the card of a monument says: its kind and when that kind was usual. The register gives no date for each.
const record=([,,,en,de,first,last],lon,lat,name='')=>[lon,lat,name,[['u',first,last,0,'Q']],['',0,0,''],[en,de]]
export function monument({kinds,cells,names},id,i){
  const cell=cells[id],[lon,lat]=cell.points.slice(i*2,i*2+2),kind=kinds[cell.kind]
  return (cell.places??=[])[i]??=names.find(m=>m.kind===cell.kind&&Math.abs(m.points[0]-lon)<2e-4&&Math.abs(m.points[1]-lat)<2e-4)
    ||{names:[kind[3],kind[4]],points:[lon,lat],record:record(kind,lon,lat)}
}
// With more campaigns in the visible years than most and none chosen, the map stays clear of routes.
// The areas and borders of a stage whose lines are stored once, see sheet in scripts/germany.py.
export function unfold({lines,areas}){
  const arcs=lines.map(l=>l.slice(2))
  return {areas:areas.map(rings=>rings.map(ring=>joinArcs(arcs,ring))),borders:lines.filter(l=>l[0]>-2)}
}
const KEEP=6
export function kingdomMap(draw,folder,close=folder,most=1){
  const at=[0,0,0],spot=new Float32Array(3),campaigns=campaignMap(draw,folder,most)
  let map,detail,monuments,loading,chosen,state,note,held
  const sheets=new Map()
  const wanted=new Set()
  function outline(data,unit){
    return {
      areas:data.areas.map(rings=>rings.map(r=>shape(r,unit))),
      borders:data.borders.map(([a,b,...line])=>({a,b,...shape(line,unit)})),
      lakes:(data.lakes||[]).map(l=>shape(l,unit)),rivers:(data.rivers||[]).map(l=>shape(l,unit)),
      // Old water (0) and old land (1) with their years, and canals with the year they opened.
      coasts:(data.coasts||[]).map(([first,last,kind,rings])=>({first,last,kind,rings:rings.map(r=>shape(r,unit))})),
      canals:(data.canals||[]).map(([first,...line])=>({first,...shape(line,unit)}))
    }
  }
  const outlined=unit=>([first,last,rings])=>({first,last,...area(rings.map(r=>shape(r,unit)))})
  const point=(lon,lat,rest)=>({points:[lon,lat],...rest})
  function load(){
    return loading??=Promise.all([read(folder+'/map'),campaigns.load()]).then(([data])=>{
      map={
        ...outline(data,1000),rows:data.rows,stages:data.stages,shore:data.shore,sheets:data.sheets||[],hint:data.hint,thin:data.thin,coastlines:data.coastlines||[],covers:(data.covers||[]).map(outlined(1000)),quiet:data.quiet||[],statuses:data.statuses,periods:data.periods,
        towns:data.towns.map(([rank,first,last,lon,lat,en,de])=>point(lon,lat,{rank,years:[first,last],names:[en,de||en]})),
        sites:[
          ...data.sites.map(([kind,rank,first,last,lon,lat,en,de])=>point(lon,lat,{kind,rank,years:[first,last],names:[en,de||en]})),
          ...data.posts.map(([first,last,lon,lat,en,de])=>point(lon,lat,{kind:'c',rank:0,years:[first,last],names:[en,de]}))
        ],
        rings:data.rings.map(([lon,lat,name,wide])=>point(lon,lat,{kind:'r',rank:0,years:[975,9999],names:[name,name],wide})),
        walls:data.walls.map(([first,...line])=>({first,...shape(line,10000)}))
      }
      measure(map)
    }).catch(error=>{loading=null;throw error})
  }
  // Fine lines follow once the overview would look angular, monuments in close views.
  function refine(file,use){
    if(wanted.has(file))return
    wanted.add(file)
    read(close+'/'+file).then(data=>{use(data);draw()}).catch(()=>wanted.delete(file))
  }
  function pick(years=[-1e5,1e4]){
    if(years.join()!==chosen){chosen=years.join();state=territory(map.rows,years,map.stages);explain()}
    return state
  }
  const measure=drawn=>{drawn.reach=drawn.areas.map(rings=>Math.max(0,...rings.map(r=>r.reach)))}
  // The stage of the last visible year with the lines to draw, or the one before while its file loads.
  function scene(years,close){
    const year=pick(years).year,span=map.sheets.find(([first,last])=>first<=year&&year<=last)
    if(!span)return held={state,coarse:map,fine:close&&detail||map}
    const [first]=span
    let sheet=sheets.get(first)
    if(!sheet)sheets.set(first,sheet={})
    else{sheets.delete(first);sheets.set(first,sheet)}
    for(const part of close?['','-detail']:['']){
      if(sheet['asked'+part])continue
      sheet['asked'+part]=true
      read(folder+'/'+first+part).then(data=>{
        sheet[part||'coarse']={...map,...outline(unfold(data),part?10000:1000),...(data.cover&&{covers:[outlined(10000)([first,first,data.cover])]})}
        if(!part)measure(sheet.coarse)
        draw()
      }).catch(()=>{sheet['asked'+part]=false})
    }
    for(const old of sheets.keys())if(sheets.size>KEEP&&old!==first)sheets.delete(old)
    if(!sheet.coarse)return held||{state:{...state,owner:new Map(),lost:new Map(),current:[]},coarse:map,fine:map}
    return held={state,coarse:sheet.coarse,fine:close&&sheet['-detail']||sheet.coarse}
  }
  // Finds and markets of early times leave the map of later centuries.
  const early=p=>'fgr'.includes(p.kind)
  // With all maps together, a map of a single war shows the lands of its years.
  const silent=({together,years})=>Boolean(together&&years&&map.quiet.some(([first,last])=>first<=years[1]&&years[1]<=last))
  const visible=(p,years)=>!years||overlaps(p.years,years)&&!(early(p)&&years[0]>1100)
  function base(ctx,view){
    if(!map)return
    const {size,seen,line,ring}=begin(ctx,view),{years}=view,fade=veil(size),alpha=view.alpha*fade,solid=strength(view.alpha),near=Math.max(0,Math.log2(size/8))
    if(size>(map.shore?50:70))refine('detail',data=>{detail={...outline(data,10000),shore:data.shore,covers:(data.covers||[]).map(outlined(10000))}})
    if(size>450)refine('monuments',data=>{
      monuments={kinds:data.kinds,cells:data.cells.map(c=>shape(c,10000,1)),names:data.names.map(([kind,lon,lat,name])=>point(lon,lat,{kind,name,record:record(data.kinds[kind],lon,lat,name)}))}
      explain()
    })
    const coast=map.shore?shore(ctx,view,draw):null
    const {state:{owner,lost},coarse,fine}=scene(years,map.shore?Boolean(coast):size>70),quiet=silent(view)
    ctx.save()
    ctx.lineJoin=ctx.lineCap='round'
    let mine=rings=>rings
    // Paints what lies on the common coast within it, then the rest.
    const ground=paint=>fine.shore&&coast?coast.on(chosen=>{mine=chosen;paint();mine=rings=>rings}):fine.shore||fine.coasts.length?paint():fit(ctx,view,draw,paint)
    const trace=units=>{
      let some=false
      ctx.beginPath()
      for(const unit of units)for(const r of mine(fine.areas[unit]))if(seen(r)){ring(r);some=true}
      return some
    }
    let open=beyond(ctx,view)
    ground(all=>{
    if(all===true&&trace(fine.areas.keys())){ctx.globalAlpha=0;ctx.fill()}
    if(!quiet)for(const [key,[colour]] of Object.entries(map.statuses)){
      if(!trace([...owner].filter(([,row])=>row[2]===key).map(([unit])=>unit)))continue
      // Close views keep the relief clear.
      const calm=1-.3*Math.max(0,Math.min(1,size/400-.75))
      ctx.globalAlpha=alpha*.3*calm;ctx.fillStyle='#f6ecd2';ctx.fill('evenodd')
      ctx.globalAlpha=alpha*.6*calm;ctx.fillStyle=colour;ctx.fill('evenodd')
    }
    if(!quiet&&lost.size&&trace(lost.keys())){
      ctx.globalAlpha=alpha*.3;ctx.fillStyle=ink.edge;ctx.fill('evenodd')
      ctx.globalAlpha=solid*.8*fade;ctx.strokeStyle=ink.edge;ctx.lineWidth=1.1;ctx.setLineDash([4,4]);ctx.stroke();ctx.setLineDash([])
    }
    })
    open()
    // The coast of the last visible year where the map knows older ones.
    for(const c of fine.coasts){
      if(state.year<c.first||state.year>c.last)continue
      let some=false
      ctx.beginPath()
      for(const r of c.rings)if(seen(r)){ring(r);some=true}
      if(!some)continue
      ctx.globalAlpha=solid*fade;ctx.fillStyle=c.kind?ink.land:ink.sea;ctx.fill('evenodd')
      if(!c.kind){ctx.globalAlpha=alpha*.45;ctx.strokeStyle=ink.water;ctx.lineWidth=.8;ctx.stroke()}
    }
    function stroke(items,colour,width,opacity,dash=[]){
      ctx.beginPath()
      for(const l of mine(items))if(seen(l))line(l,!dash.length)
      ctx.globalAlpha=solid*opacity;ctx.strokeStyle=colour;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([])
    }
    // The plan of a city has its own water.
    if(size>70&&!view.city){
      ctx.beginPath()
      for(const l of fine.lakes)if(seen(l))ring(l)
      ctx.globalAlpha=solid*.75;ctx.fillStyle='#a9cbd6';ctx.fill()
      if(size>130)stroke(fine.rivers,ink.water,Math.min(2.6,.5+near*.22),.8)
      if(size>130)stroke(fine.canals.filter(c=>c.first<=state.year),ink.water,Math.min(2.2,.6+near*.18),.95)
    }
    const thick=Math.min(2.4,.9+near*.25),kind=[[],[],[]]
    // A border within the realm shows once the larger land beside it is wide enough on the screen, and the smaller one no speck.
    const calm=map.sheets.length?calmed(size):0,wide=unit=>reachOf(coarse,owner.get(unit)?.[3]||[])*size
    if(!quiet)for(const b of fine.borders){
      const sort=division(owner,b.a,b.b,map.thin)
      if(sort===1&&calm){
        const x=wide(b.a),y=wide(b.b)
        if(Math.max(x,y)<45*calm||Math.min(x,y)<14*calm)continue
      }
      kind[sort].push(b)
    }
    open=beyond(ctx,view)
    ground(()=>{
      stroke(kind[1],ink.border,thick*.8,(.75-.25*calm)*fade,[6,3])
      stroke(kind[2],ink.edge,thick+4,.2*fade)
      stroke(kind[2],ink.edge,thick,.9*fade)
    })
    open()
    if(size>130){
      const wide=Math.min(4.5,near*.9),walls=map.walls.filter(w=>!years||w.first<=years[1])
      stroke(walls,ink.halo,wide+2,.8)
      stroke(walls,ink.wall,wide,.9)
    }
    ctx.restore()
    campaigns.base(ctx,view)
  }
  // Monuments as small marks, more kinds the closer the view.
  function scatter(ctx,view,taken){
    if(!monuments||view.size<450)return
    const {size,seen,place,w,h,globe,years,german}=view,near=Math.min(5,1.3+Math.log2(size/450)*.55),solid=ctx.globalAlpha
    ctx.globalAlpha=solid*.8
    const list=spots(view,near,(cell,i)=>monument(monuments,cell,i))
    monuments.cells.forEach((cell,id)=>{
      // Barrows are by far the most and wait for the closest views.
      if(cell.kind===0&&size<900||years&&monuments.kinds[cell.kind][2]>years[1]||!seen(cell))return
      const v=vectors(cell,globe),turn=place.turn?.(cell)
      ctx.beginPath()
      for(let i=0;i<v.length;i+=3){
        place(v,i,at,turn)
        const [x,y,z]=at
        if(z<.05||x<0||y<0||x>w||y>h)continue
        const r=cell.kind?near:near*.75
        list.push(x,y,id,i/3)
        if(cell.kind===0){ctx.moveTo(x-r,y+r*.6);ctx.lineTo(x,y-r*.7);ctx.lineTo(x+r,y+r*.6)}
        else ctx.rect(x-r,y-r,2*r,2*r)
      }
      ctx.fillStyle=marks[cell.kind]
      ctx.fill()
    })
    ctx.globalAlpha=solid
    if(size<2200)return
    ctx.font=`500 11px ${serif}`;ctx.textAlign='left'
    let count=0
    for(const m of monuments.names){
      if(count>=60)break
      if(years&&monuments.kinds[m.kind][2]>years[1])continue
      place(vectors(m,globe),0,at)
      const [x,y,z]=at
      if(z<.05||x<4||y<8||x>w-4||y>h-8)continue
      const wide=m.wide??=ctx.measureText(m.name).width,box=[x+near+2,y-7,x+near+7+wide,y+7]
      if(box[2]>w-2||!free(taken,box))continue
      taken.push(box);count++
      Object.assign(town(view,m,x,y,near),{drawn:true,box})
      write(ctx,m.name,x+near+4,y,marks[m.kind],ink.halo)
    }
  }
  function places(ctx,view,boxes=[]){
    if(!map)return
    const {size,place,seen}=begin(ctx,view),{globe,w,h,years}=view,taken=boxes,german=Number(language==='de'),{state:{current},coarse}=scene(years,size>70),calm=map.sheets.length?calmed(size):0
    // The picture that turns with the globe is wider than the view, but its names stand as close as when the map rests.
    const across=w-2*(view.mx||0),most=140*w*h/across/(h-2*(view.my||0))
    campaigns.places(ctx,view,taken)
    ctx.save()
    ctx.globalAlpha=strength(view.alpha)
    ctx.textBaseline='middle';ctx.lineJoin='round'
    if(size<420&&!silent(view)){
      const letters=Math.min(19,9+Math.max(0,Math.log2(size/8))*2)
      ctx.textAlign='center';ctx.font=`600 ${letters}px ${serif}`
      if('letterSpacing' in ctx)ctx.letterSpacing=letters*.12+'px'
      // Among many small lands the larger ones get their names first.
      const lands=map.sheets.length?[...current].sort((a,b)=>reachOf(coarse,b[3])-reachOf(coarse,a[3])):current,edge=Math.min(22,across/50)*calm
      for(const [,,,units,en,de,lon,lat] of lands){
        // Where another map already says Florida, Florida (Spain) stays away.
        if(!en||view.cover?.has({points:[lon,lat]})||view.together&&[[en,de][german],[en,de][german].replace(/ \(.*\)$/,'')].some(n=>taken.named?.has(n)))continue
        vector(lon,lat,globe,spot,0);place(spot,0,at)
        const [x,y,z]=at,reach=reachOf(coarse,units),name=[en,de][german].toUpperCase(),wide=ctx.measureText(name).width
        if(z<.1||x<0||x>w||y<0||y>h||wide>Math.max(reach*size*(1.7-.3*calm),size>45&&reach>.25&&(!calm||reach*size>40)?wide:0))continue
        for(const shift of [0,-1.4,1.4]){
          const mid=y+shift*letters,box=[x-wide/2,mid-letters*.6,x+wide/2,mid+letters*.6]
          if(!free(taken,calm?[box[0]-edge,box[1]-edge/2,box[2]+edge,box[3]+edge/2]:box))continue
          taken.push(box)
          write(ctx,name,x,mid,ink.state,ink.halo,2.6)
          if(view.together)(taken.named??=new Set()).add([en,de][german])
          break
        }
      }
      if('letterSpacing' in ctx)ctx.letterSpacing='0px'
    }
    let count=0
    const room=Math.min(ROOM,across/40)*calm
    ctx.textAlign='left'
    function label(p,x,y,r,type,colour,mark){
      const name=p.names[german],wide=ctx.measureText(name).width
      for(const [left,mid] of [[x+r+4,y],[x-r-4-wide,y],[x-wide/2,y-r-type*.8],[x-wide/2,y+r+type*.8]]){
        const box=[left-2,mid-type/2-2,left+wide+2,mid+type/2+2]
        if(box[0]<2||box[2]>w-2||box[1]<2||box[3]>h-2||!free(taken,box))continue
        taken.push(mark.box=box);count++
        write(ctx,name,left,mid,colour,ink.halo)
        return
      }
    }
    // Names on top come first where space is short.
    function row(items,steps,site){
      for(const p of items){
        if(count>=most||size<steps[p.rank]||!visible(p,years)||crowded(view,p,size))continue
        place(vectors(p,globe),0,at)
        const [x,y,z]=at
        if(z<.05||x<4||x>w-4||y<4||y>h-4)continue
        // Ring fortresses in their true size.
        const real=p.wide?p.wide/2/111195*size:0,r=real>7?real:site?3.4:[3.6,3,2.4][p.rank],type=site?11.5:[13,12,11.5][p.rank]
        const mark=town(view,p,x,y,r,p.kind==='x')
        if(mark.hidden||r<7&&!free(taken,[x-r-room,y-r-room/2,x+r+room,y+r+room/2]))continue
        mark.drawn=true
        taken.push([x-r-1,y-r-1,x+r+1,y+r+1])
        ctx.beginPath()
        if(p.kind==='c')ctx.rect(x-r*.85,y-r*.85,r*1.7,r*1.7)
        else if(p.kind==='f'){ctx.moveTo(x,y-r*1.2);ctx.lineTo(x+r*1.2,y);ctx.lineTo(x,y+r*1.2);ctx.lineTo(x-r*1.2,y);ctx.lineTo(x,y-r*1.2)}
        else if(p.kind==='m'||p.kind==='b'){ctx.rect(x-1.2,y-r*1.4,2.4,r*2.8);ctx.rect(x-r,y-r*.9,2*r,2.4)}
        // A pagoda for Buddhist temples, a single roof for Confucian academies and shrines.
        else if(p.kind==='p'||p.kind==='a')(p.kind==='p'?[-1.5,.1]:[-.8]).forEach(top=>{
          ctx.moveTo(x,y+r*top);ctx.lineTo(x+r*1.5,y+r*(top+.95));ctx.lineTo(x+r*.7,y+r*(top+.95));ctx.lineTo(x+r*.7,y+r*(top+1.6));ctx.lineTo(x-r*.7,y+r*(top+1.6));ctx.lineTo(x-r*.7,y+r*(top+.95));ctx.lineTo(x-r*1.5,y+r*(top+.95));ctx.closePath()
        })
        // A torii gate for the shrines of Japan, crossed lines for a battlefield.
        else if(p.kind==='s'){ctx.rect(x-r*1.4,y-r*1.2,r*2.8,1.8);ctx.rect(x-r,y-r*.2,2*r,1.2);ctx.rect(x-r*.9,y-r*1.2,1.6,r*2.5);ctx.rect(x+r*.9-1.6,y-r*1.2,1.6,r*2.5)}
        else if(p.kind==='x'){const a=r*1.2,b=r*.8;for(const s of [1,-1]){ctx.moveTo(x-s*a,y-b);ctx.lineTo(x-s*b,y-a);ctx.lineTo(x+s*a,y+b);ctx.lineTo(x+s*b,y+a);ctx.closePath()}}
        else ctx.arc(x,y,r,0,7)
        if(p.kind==='r'){ctx.strokeStyle=ink.halo;ctx.lineWidth=5;ctx.stroke();ctx.strokeStyle=ink.wall;ctx.lineWidth=2.6;ctx.stroke()}
        else{
          ctx.strokeStyle=ink.halo;ctx.lineWidth=2.6;ctx.stroke()
          ctx.fillStyle=site?p.kind==='f'?ink.site:ink.wall:p.rank?ink.halo:ink.state;ctx.fill()
          if(!site){ctx.strokeStyle=ink.text;ctx.lineWidth=1.3;ctx.stroke()}
        }
        ctx.font=`${site?'italic 500':p.rank?500:700} ${type}px ${serif}`
        label(p,x,y,r,type,site?p.kind==='f'?ink.site:ink.wall:ink.text,mark)
      }
    }
    row(map.towns.filter(t=>!t.rank),towns)
    row(map.rings,sites,true)
    row(map.sites.filter(early),sites,true)
    row(map.towns.filter(t=>t.rank===1),towns)
    row(map.sites.filter(s=>!early(s)),sites,true)
    row(map.towns.filter(t=>t.rank>1),towns)
    scatter(ctx,{...view,size,seen,place,german},taken)
    ctx.restore()
  }
  // The colours of the territory in the last visible year.
  function explain(){
    if(!note||!state)return
    const german=Number(language==='de'),small=text=>Object.assign(document.createElement('small'),{textContent:text}),{year,current,lost}=state
    const from=Math.min(...map.rows.map(r=>r[0]))
    const parts=[],tone=(colour,name)=>{
      const span=Object.assign(document.createElement('span'),{textContent:name})
      span.style.setProperty('--tone',colour)
      parts.push(span)
    }
    if(current.length){
      const last=Math.min(year,new Date().getFullYear())
      parts.push(small((german?'Gebiet im Jahr ':'Territory in ')+last))
      for(const [key,[colour,...name]] of Object.entries(map.statuses))if(current.some(r=>r[2]===key))tone(colour,name[german])
      if(lost.size)parts.push(small(german?'Gestrichelt: in diesen Jahren verloren.':'Dashed: lost in these years.'))
    }else if(year<from)parts.push(small(german?`Grenzen ab ${from}.`:`Borders from ${from} on.`))
    for(const [first,last,...text] of map.coastlines)if(first<=year&&year<=last)parts.push(small(text[german]))
    if(monuments)monuments.kinds.forEach((kind,i)=>{if(kind[2]<=year)tone(marks[i],kind[german])})
    else parts.push(small((map.hint||['Zoom in for roads, rivers, monasteries, castles and monuments.','Näher heran: Straßen, Flüsse, Klöster, Burgen und Denkmäler.'])[german]))
    note.replaceChildren(...parts)
  }
  function controls(host,api){
    const german=Number(language==='de'),make=(tag,name,text='')=>Object.assign(document.createElement(tag),{className:name,textContent:text})
    const list=make('div','campaigns'),army=make('div','historyPanel')
    note=make('div','campaignKey')
    for(const [first,last,en,de,...view] of map.periods){
      const b=make('button','',[en,de][german])
      b.onclick=()=>{api.setYears(first,last);api.camera(...view);draw()}
      list.append(b)
    }
    host.append(make('div','atlasHeading',german?'Zeitalter':'Periods'),list,note,army)
    campaigns.controls(army,api)
    if(!state)pick()
    explain()
  }
  // The area in which the country leads over other maps of these years, see cover.js: the outline in the file, close up as fine
  // as the lands themselves, or without one its lands.
  function cover(years,size){
    if(!years||!map||silent({together:true,years}))return
    const known=map.covers.find(c=>c.first<=years[1]&&years[1]<=c.last)
    if(map.covers.length&&(!known||size<=70))return known
    const {state,fine}=scene(years,size>70)
    if(known)return fine.covers?.find(c=>c.first===known.first)||known
    return led((state.led??=new Map()).get(fine)||state.led.set(fine,[...state.owner.keys()].flatMap(unit=>fine.areas[unit])).get(fine))
  }
  return {load,base,places,controls,cover}
}
