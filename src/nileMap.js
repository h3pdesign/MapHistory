import {siteMap} from './siteMap.js'
import {cities,yearShown} from './plans.js'
import {begin,read,shape,strength,tappable} from './vectorMap.js'

// Ancient Egypt: siteMap.js together with the Nile of earlier times near Memphis. scripts/nile.py builds public/egypt/old.json.
const ink={water:'#2c7178',shore:'#174a5a',plain:'#76964a',old:'#3f8791'}
const memphis=cities.find(c=>c.id==='memphis')
const about={
  then:{names:['The Nile at Memphis in ancient times','Der Nil bei Memphis im Altertum'],text:['The river ran 2 to 3 kilometres further west than today and moved east over the centuries. An old bank is known beside the temple of Ptah, the rest of the course is an estimate.','Der Fluss lief 2 bis 3 Kilometer weiter westlich als heute und wanderte über die Jahrhunderte nach Osten. Neben dem Tempel des Ptah ist ein altes Ufer bekannt, der übrige Lauf ist geschätzt.'],colour:ink.water},
  now:{names:['Today’s course of the Nile','Heutiger Lauf des Nils'],text:['In the chosen period the river ran further west, beside Memphis.','In der gewählten Zeit lief der Fluss weiter westlich, neben Memphis.'],colour:ink.old},
  branch:{names:['Western branch of the Nile (Ahramat Branch)','Westlicher Nilarm (Ahramat-Arm)'],dates:['until about 1550 BCE','bis etwa 1550 v. Chr.'],text:['A lost branch, 200 to 700 metres wide, that reached the valley temples of the pyramids from Lisht to Giza. It was traced in 2024 with radar pictures and drillings and silted up after the Old Kingdom. The drawn line is approximate.','Ein verschwundener Arm, 200 bis 700 Meter breit, der die Taltempel der Pyramiden von Lischt bis Gizeh erreichte. Er wurde 2024 mit Radarbildern und Bohrungen nachgewiesen und verlandete nach dem Alten Reich. Die gezeichnete Linie ist ungefähr.'],colour:ink.water},
  rest:{names:['Bahr el-Libeini','Bahr el-Libeini'],text:['This watercourse along the edge of the desert is probably what was left of the western branch. Its course is the one mapped today.','Dieser Wasserlauf am Wüstenrand ist wahrscheinlich der Rest des westlichen Nilarms. Gezeigt ist der heute kartierte Verlauf.'],colour:ink.old}
}
// Below this size in pixels per degree the courses lie too close together to tell them apart.
const NEAR=60

export function nileMap(draw){
  let old
  return siteMap(draw,'egypt',{
    async load(){
      const data=await read('egypt/old'),dated=([first,last,...ring])=>({years:[first,last],ring:shape(ring,1e4)})
      const shapes=rows=>rows.map(r=>shape(r,2e4))
      old={courses:data.courses.map(({years,ring,edges,now})=>({years,ring:shapes(ring),edges:shapes(edges),now:shapes(now)})),branch:dated(data.branch),rest:shapes(data.rest)}
    },
    shows:()=>true,
    seat:()=>false,
    under(){},
    over(ctx,view){
      const {size,seen,line,ring}=begin(ctx,view),solid=strength(view.alpha)
      // The year that the plan of Memphis shows. The oldest course also stands for the time before it.
      const year=view.years?.[1]<memphis.span[0]?memphis.span[0]:yearShown(memphis,view.years)
      if(size<NEAR||year===null)return
      const during=({years:[first,last]})=>first<=year&&year<last
      const area=(rings,fill,opacity,edge,dash=[])=>{
        const near=rings.filter(seen)
        if(!near.length)return
        ctx.beginPath();near.forEach(ring)
        ctx.globalAlpha=solid*opacity;ctx.fillStyle=fill;ctx.fill('evenodd')
        ctx.globalAlpha=solid;ctx.strokeStyle=edge;ctx.lineWidth=size>300?1:1.2;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([])
      }
      ctx.save()
      ctx.lineJoin=ctx.lineCap='round'
      const course=old.courses.find(during)
      if(course){
        area(course.now,ink.plain,.72,ink.old,[5,5])
        tappable(view,about.now,{lines:course.now,quiet:true})
      }
      if(during(old.branch)){
        area([old.branch.ring],ink.water,.8,ink.shore,[7,4])
        tappable(view,about.branch,{lines:[old.branch.ring],quiet:true})
      }else{
        const near=old.rest.filter(seen)
        if(near.length){
          ctx.beginPath();near.forEach(l=>line(l))
          ctx.globalAlpha=solid;ctx.strokeStyle=ink.old;ctx.lineWidth=Math.min(3,.8+size/600);ctx.stroke()
          tappable(view,about.rest,{lines:near,quiet:true})
        }
      }
      if(course&&course.edges.some(seen)){
        ctx.beginPath();course.ring.forEach(ring)
        ctx.globalAlpha=solid;ctx.fillStyle=ink.water;ctx.fill('evenodd')
        ctx.beginPath();course.edges.forEach(l=>line(l))
        ctx.strokeStyle=size>300?ink.shore:ink.water;ctx.lineWidth=size>300?1:1.5;ctx.stroke()
        tappable(view,about.then,{lines:course.edges,quiet:true})
      }
      ctx.restore()
    }
  })
}
