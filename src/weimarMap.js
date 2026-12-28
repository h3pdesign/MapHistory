import {begin,course,crowded,free,read,slim,strength,town,vectors,write} from './vectorMap.js'
import {campaignMap,overlaps} from './campaignMap.js'
import {kingdomMap} from './kingdomMap.js'
import {peoplePanel} from './people.js'
import {language} from './i18n.js'
import {openLink} from './links.js'

// The people of a theme: who lived where in the visible years, who met whom, and their journeys. Goethe, Schiller and
// their circle, and the Enlightenment. scripts/weimar.py builds the data. The lands below are those of German history, which the view of all maps
// shows by itself.
const ink={place:'#33211a',line:'#33211a',halo:'#fbf5e4'}
const serif='Georgia,"Times New Roman",serif'
// Screen pixels per degree from which so many names stand below a town.
const lists=[[42,3],[85,6],[190,12]]
// Pixels per degree from which towns with few people appear.
const steps=[16,30,60]
// Per theme: times to choose with years, longitude, latitude, zoom and name; whom the panel offers first; what a town is called.
const themes={
  weimar:{
    stages:[
      [1770,1776,8.4,50,26,'Storm and Stress','Sturm und Drang'],[1775,1786,11.4,50.9,40,'Weimar under Anna Amalia and Carl August','Weimar unter Anna Amalia und Carl August'],
      [1794,1805,11.45,50.95,90,'Goethe and Schiller','Goethe und Schiller'],[1796,1801,11.7,51,50,'Romantics in Jena','Romantiker in Jena'],
      [1804,1808,9,50,32,'Heidelberg and Marburg','Heidelberg und Marburg'],[1810,1831,13.3,52.4,60,'Berlin: university and salons','Berlin: Universität und Salons'],
      [1806,1832,11.4,50.9,40,'Goethe’s late years','Der alte Goethe']
    ],
    towns:[['#weimar-3d','Weimar in 1804, in 3D','Weimar 1804, in 3D'],['#jena-city-3d','Jena in 1800, in 3D','Jena 1800, in 3D']],
    first:['goethe','schiller','herder','awschlegel','fschlegel','schelling','alexander','wilhelm','hegel','caroline','bettina','rahel'],
    home:['Home of poets and thinkers','Wohnort von Dichtern und Denkern']
  },
  enlightenment:{
    stages:[
      [1690,1723,11.6,51.6,40,'Halle and Leipzig: Thomasius and Wolff','Halle und Leipzig: Thomasius und Wolff'],[1726,1740,1,50.4,18,'England and France: Newton’s heirs','England und Frankreich: Newtons Erben'],
      [1747,1756,13.2,52.4,60,'Berlin and Potsdam under Frederick II','Berlin und Potsdam unter Friedrich II.'],[1751,1772,2.6,48.8,60,'Paris: Encyclopédie and salons','Paris: Encyclopédie und Salons'],
      [1755,1778,6.4,46.6,60,'Voltaire and Rousseau by the lakes','Voltaire und Rousseau an den Seen'],[1761,1767,10,45,26,'Italy: against torture','Italien: gegen die Folter'],
      [1751,1790,-3,54,26,'Scotland and the Midlands','Schottland und die Midlands'],[1762,1790,24,57.5,14,'The North and Russia','Der Norden und Russland'],
      [1770,1790,-74.5,40.5,30,'America','Amerika'],[1770,1804,15,52.5,18,'What is Enlightenment? Berlin and Königsberg','Was ist Aufklärung? Berlin und Königsberg']
    ],
    first:['kant','lessing','mendelssohn','wolff','thomasius','voltaire','diderot','rousseau','chatelet','hume','wollstonecraft','franklin'],
    home:['Home of thinkers of the Enlightenment','Wohnort von Denkern der Aufklärung']
  }
}

// The way from one home to the next bends a little to its right, so that there and back lie side by side.
export function bend(stops){
  const points=[stops[0]]
  for(let i=1;i<stops.length;i++){
    const [a,b]=stops[i-1],[c,d]=stops[i],wide=Math.cos((b+d)/2*Math.PI/180),east=(c-a)*wide,north=d-b
    for(let n=1;n<=16;n++){
      const part=n/16,out=.32*part*(1-part)
      points.push([a+(c-a)*part+out*north/wide,b+north*part-out*east])
    }
  }
  return points
}

export function weimarMap(draw,theme='weimar'){
  const at=[0,0,0],campaigns=campaignMap(draw,theme),{stages,first,home,towns=[]}=themes[theme]
  let map,data,loading,land,chosen=null
  // The lands only load when this map stands alone.
  function lands(view){
    if(view.together)return
    if(!land){
      land=kingdomMap(draw,'germany')
      land.load().then(draw).catch(()=>{land=null})
    }
    return land
  }
  function load(){
    return loading??=Promise.all([read(theme+'/map'),campaigns.load()]).then(([found])=>{
      data=found
      // People with many meetings are named first.
      const weight=data.people.map((_,i)=>data.meetings.filter(m=>m[1].includes(i)).length)
      const places=data.places.map(([lon,lat,en,de])=>({points:[lon,lat],names:[en,de],stays:[]}))
      data.people.forEach(([,group,en,de,name,voll,,,,,homes],i)=>{
        for(const [place,a,b] of homes)places[place].stays.push({i,years:[a,b],names:[en,de],full:[name,voll],colour:data.groups[group][0],weight:weight[i]})
      })
      for(const p of places){
        p.stays.sort((a,b)=>b.weight-a.weight||a.years[0]-b.years[0])
        const people=new Set(p.stays.map(s=>s.i)).size
        p.rank=people>7?0:people>2?1:2
        const text=n=>p.stays.toSorted((a,b)=>a.years[0]-b.years[0]).map(s=>s.full[n]+' '+(s.years[0]===s.years[1]?s.years[0]:s.years.join('–'))).join(', ')+'.'
        p.record=[...p.points,p.names[0],[],['',0,0,''],home,
          ['Lived here: '+text(0),'Hier lebten: '+text(1),'https://www.deutsche-biographie.de/'],[]]
      }
      const paths=data.people.map(person=>{
        const stops=person[10].map(([place])=>data.places[place].slice(0,2)).filter((p,n,all)=>!n||p[0]!==all[n-1][0]||p[1]!==all[n-1][1])
        return stops.length>1?course(bend(stops)):null
      })
      map={places:places.sort((a,b)=>a.rank-b.rank||b.stays.length-a.stays.length),paths}
    }).catch(error=>{loading=null;throw error})
  }
  function base(ctx,view){
    if(!map)return
    lands(view)?.base(ctx,{...view,alpha:view.alpha*.6,noRoutes:true})
    if(chosen===null||campaigns.chosen())campaigns.base(ctx,view)
    if(chosen===null||!map.paths[chosen])return
    // The way of life from home to home.
    const {size,seen,line}=begin(ctx,view),path=map.paths[chosen]
    if(!seen(path))return
    ctx.save()
    ctx.globalAlpha=strength(view.alpha)
    ctx.lineJoin=ctx.lineCap='round'
    const less=slim(size,2.4)
    ctx.beginPath();line(path)
    ctx.strokeStyle=ink.halo;ctx.lineWidth=5*less;ctx.stroke()
    ctx.strokeStyle=data.groups[data.people[chosen][1]][0];ctx.lineWidth=2.4*less;ctx.stroke()
    ctx.restore()
  }
  function places(ctx,view,boxes=[]){
    if(!map)return
    const {size,place}=begin(ctx,view),{globe,w,h,years}=view,german=Number(language==='de'),near=view.together?.6:1
    const room=lists.findLast(([from])=>size*near>=from)?.[1]||0
    ctx.save()
    ctx.textBaseline='middle';ctx.lineJoin='round';ctx.textAlign='left'
    // The markers of events, which come before the towns.
    const told=new Set(),markers=boxes.slice()
    for(const p of map.places){
      if(told.has(p))continue
      const own=chosen===null?[]:p.stays.filter(s=>s.i===chosen)
      if(!own.length&&(size*near<steps[p.rank]||crowded(view,p,size)))continue
      const living=place=>place.stays.filter(s=>!years||overlaps(s.years,years))
      let here=own.length?own:living(p)
      if(!here.length)continue
      place(vectors(p,globe),0,at)
      const [x,y]=at,r=[4,3.4,3][p.rank]
      if(at[2]<.05||x<4||x>w-4||y<4||y>h-4)continue
      const mark=town(view,p,x,y,r)
      if(mark.hidden)continue
      // Where the marker of an event covers the town and gives its name, only the people stand beside it.
      const under=!free(markers,[x-r,y-r,x+r,y+r])
      if(!under&&!free(boxes,[x-r,y-r,x+r,y+r]))continue
      ctx.globalAlpha=strength(view.alpha)*(chosen===null||own.length?1:.4)
      if(under&&chosen===null){
        // One marker may cover several towns. Their people make one list.
        for(const other of map.places){
          place(vectors(other,globe),0,at)
          if(other===p||at[2]<.05||Math.hypot(at[0]-x,at[1]-y)>26||free(markers,[at[0]-2,at[1]-2,at[0]+2,at[1]+2]))continue
          told.add(other)
          here=here.concat(living(other))
        }
        here.sort((a,b)=>b.weight-a.weight)
      }
      if(!under){
        mark.drawn=true
        boxes.push([x-r-1,y-r-1,x+r+1,y+r+1])
        ctx.beginPath();ctx.arc(x,y,r,0,7)
        ctx.strokeStyle=ink.halo;ctx.lineWidth=2.4;ctx.stroke()
        ctx.fillStyle=own.length?own[0].colour:ink.place;ctx.fill()
      }
      const type=[13,12,11.5][p.rank],head=`${p.rank?500:700} ${type}px ${serif}`
      ctx.font=head
      const name=p.names[german],wide=ctx.measureText(name).width
      // Below the name the people, each in the colour of the group, or the years of the chosen one.
      const lines=own.length?[[own.map(s=>s.years[0]===s.years[1]?s.years[0]:s.years.join('–')).join(', '),own[0].colour]]:[]
      if(!own.length&&chosen===null&&room){
        const people=here.filter((s,n)=>here.findIndex(o=>o.i===s.i)===n)
        const shown=people.length>room+1?people.slice(0,room):people
        for(const s of shown)lines.push([s.names[german],s.colour])
        if(people.length>shown.length)lines.push(['+ '+(people.length-shown.length),ink.place])
      }
      ctx.font=`600 10.5px ${serif}`
      const step=12.5,broad=Math.max(under?0:wide,...lines.map(([text])=>ctx.measureText(text).width))
      const fits=(count,width)=>(under?[[x+15,y+1],[x-width/2,y+9],[x-15-width,y+1],[x-15-width,y-count*step/2],[x-width/2,y-16-(count+.6)*step]]
        :[[x+r+4,y],[x-r-4-width,y],[x-width/2,y+r+type*.8],[x-width/2,y-r-type*.8-count*step]]).find(([left,mid])=>{
        const box=[left-2,mid+(under?type*.55+1:-type/2-2),left+width+2,mid+type/2+2+count*step]
        if(box[0]<2||box[2]>w-2||box[1]<2||box[3]>h-2||!free(boxes,box))return false
        boxes.push(mark.box=box)
        return true
      })
      // Without space for all names, the first ones, or the town alone.
      let count=lines.length,spot
      for(;!(spot=fits(count,count?broad:wide))&&count;)count=count>4?3:count>1?1:0
      if(!spot||under&&!count)continue
      const [left,mid]=spot
      if(!under){ctx.font=head;write(ctx,name,left,mid,ink.place,ink.halo)}
      ctx.font=`600 10.5px ${serif}`
      const cut=count<lines.length&&count>1
      for(let n=0;n<count;n++){
        const [text,colour]=cut&&n===count-1?['+ '+(new Set(here.map(s=>s.i)).size-n),ink.place]:lines[n]
        write(ctx,text,left,mid+type*.55+step*(n+.55),colour,ink.halo,2.6)
      }
    }
    ctx.restore()
    if(chosen===null||campaigns.chosen())campaigns.places(ctx,view,boxes)
    // From afar the many small lands keep their names to themselves.
    lands(view)?.places(ctx,{...view,noRoutes:true,...size<60&&{cover:{has:()=>true}}},boxes)
  }
  function controls(host,api){
    const german=Number(language==='de'),make=(tag,name,text='')=>Object.assign(document.createElement(tag),{className:name,textContent:text})
    const heading=make('div','atlasHeading',german?'Zeiten und Orte':'Times and places'),list=make('div','campaigns')
    list.append(...stages.map(([from,to,lon,lat,zoom,...name])=>{
      const button=make('button','',name[german])
      button.type='button'
      button.onclick=()=>{api.setYears(from,to);api.camera(lon,lat,zoom);draw()}
      return button
    }))
    for(const built of towns){
      const button=make('button','',built[1+german])
      button.type='button'
      button.onclick=()=>openLink(built[0])
      list.append(button)
    }
    const key=make('div','campaignKey')
    for(const [colour,...name] of data.groups){
      const span=make('span','',name[german])
      span.style.setProperty('--tone',colour)
      key.append(span)
    }
    const show=(lon,lat,a,b,zoom)=>{api.setYears(a,b);api.camera(lon,lat,zoom);draw()}
    const open=peoplePanel(host,data,{
      title:['People','Personen'],first,chosen,
      choose(i){
        chosen=i
        if(i===null)api.home()
        else{
          const homes=data.people[i][10],points=homes.map(([place])=>data.places[place]),lon=points.map(p=>p[0]),lat=points.map(p=>p[1])
          const [west,east,south,north]=[Math.min(...lon),Math.max(...lon),Math.min(...lat),Math.max(...lat)]
          show((west+east)/2,(south+north)/2,homes[0][1],homes.at(-1)[2],Math.max(4,Math.min(40,90/Math.max(east-west,(north-south)*1.6,1))))
        }
        draw()
      },
      visit:([year,,lon,lat])=>show(lon,lat,year,year,40),
      home:(lon,lat,a,b)=>show(lon,lat,a,b,40)
    })
    host.append(heading,list,key)
    campaigns.controls(host,api)
    api.playable?.('person',key=>{const i=data.people.findIndex(p=>p[0]===key);if(i>=0)open(i)})
  }
  return {load,base,places,controls}
}
