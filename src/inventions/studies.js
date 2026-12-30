import {roadStudy} from './roadStudies.js'
import * as T from 'three'
import {transportStudy} from './transportStudies.js'
import {organicStudy} from './organicStudies.js'
import profiles from './profiles.json' with {type:'json'}

// Measured outlines are in the coordinates of the museum drawings. The
// third dimension, materials and unseen backs are illustrative estimates.
const brass=['#c89141','metal'],steel=['#839499','metal'],iron=['#343d42','iron'],paper=['#eee1bc','paint']
const oak=['#935d37','wood'],green=['#376751','paint'],amber=['#dfa545','paint'],red=['#ad5339','paint']
const palette={
  food:[oak,amber,green],electric:[green,brass,steel],computing:[['#dfd5bc','paint'],green,steel],
  writing:[paper,oak,brass],medicine:[['#c4ddd8','paint'],red,paper],chemistry:[['#9ec9cb','paint'],steel,brass],
  road:[['#88412e','paint'],steel,oak],power:[green,steel,brass],home:[paper,red,green],
  sea:[oak,paper,steel],flight:[steel,red,paper],building:[['#cfac84','paint'],oak,steel],
  science:[brass,steel,green],messages:[green,paper,brass],pictures:[iron,steel,brass],play:[red,amber,green]
}
const tau=2*Math.PI
function crops(k,id){
  if(id==='maize-cob'){
    k.ball([0,.78,0],[.31,.76,.31],amber)
    for(let i=0;i<17;i++)for(let j=0;j<16;j++){
      const a=i/17*tau+j*.036,r=.31*Math.sqrt(1-((j-7.5)/8.7)**2)
      k.ball([r*Math.cos(a),.12+j*.086,r*Math.sin(a)],[.053,.052,.059],(i+j)%3?amber:['#f5cb6b','paint'],{n:9})
    }
    for(const s of [-1,1])k.loft([[0,0],[.23,.33],[.4,.75],[.56,1.14]].map(([x,y],i)=>Array.from({length:14},(_,j)=>{
      const a=j*tau/14
      return [s*x+.045*Math.cos(a),y,(i===3?.008:.25)*Math.sin(a)]
    })),green,{smooth:true})
  }else if(id==='squash'){
    for(let i=0;i<12;i++){
      const a=i*tau/12
      k.ball([.39*Math.cos(a),.52,.39*Math.sin(a)],[.36,.51,.22],i%2?amber:['#bd672c','paint'],{turn:[0,-a,0]})
    }
    k.bar([0,.72,0],[.12,1.22,0],.13,green,.07)
  }else{
    for(const [x,z,height,tilt] of [[-.27,0,1.48,.19],[0,-.12,1.66,0],[.28,.05,1.34,-.14]]){
      k.at([x,0,z],[0,0,tilt],()=>{
        k.bar([0,0,0],[0,height,0],.018,green,.01)
        for(let i=0;i<20;i++){
          const a=i*2.4,y=height-.64+i*.032
          k.at([0,y,0],[0,a,0],()=>{
            k.ball([.045,0,0],[.043,.089,.04],i%3?amber:brass,{turn:[0,0,-.48],n:12})
            k.bar([.068,.05,0],[.12,.24,0],.006,amber,.001,5)
          })
        }
      })
    }
  }
}

function outlines(lines){
  return lines.map(([type,c,...xy])=>{
    const p=[]
    for(let i=0;i<xy.length;i+=2){
      const x=(xy[i]-120)/100,y=(150-xy[i+1])/100
      if(!p.length||Math.hypot(x-p.at(-1).x,y-p.at(-1).y)>.0005)p.push(new T.Vector2(x,y))
    }
    const bounds=new T.Box2().setFromPoints(p),{x,y}=bounds.getCenter(new T.Vector2()),{x:w,y:h}=bounds.getSize(new T.Vector2())
    return {type,c,p,x,y,w,h,bounds}
  }).filter(({p,c,w,h,y})=>p.length>1&&c!=='d'&&!(w>1.8&&h<.002&&y<.22))
}
function wheel(k,x,y,z,r,tyre){
  const rim=tyre?iron:brass
  k.ring([x,y,z],r*.9,r*.1,rim)
  k.ring([x,y,z],r*.79,r*.03,steel)
  k.bar([x,y,z-r*.18],[x,y,z+r*.18],.17*r,steel)
  for(let i=0;i<10;i++){
    const a=tau*i/10
    k.bar([x,y,z],[x+.82*r*Math.cos(a),y+.82*r*Math.sin(a),z],.031*r,tyre?steel:brass,.021*r,7)
  }
}
export function studyModel(id,k){
  if(organicStudy(id,k)||transportStudy(id,k)||roadStudy(id,k))return
  if(['grain-ear','squash','maize-cob'].includes(id))return crops(k,id)
  const [subject,lines]=profiles[id],shapes=outlines(lines)
  const colours=palette[subject]||[steel,oak,brass]
  const rolling=subject==='road'||/wagon|reaper|tractor|cart|train/.test(id)
  const gear=rolling||/gear|engine|wheel|mill|pulley|mechanism|centrifug|dynamo/.test(id)
  const soft=/tooth|brain|heart|leaf|beans|bacteria|sponge|healing|cacao|skull|sugar-beet/.test(id)
  const flat=/text|paper|map|code|board|alphabet|inscription|calendar|tablet|postage|print|sheet|stamp|coin|card/.test(id)
  const shaft=/tube|column|pencil|thermometer|syringe|battery|telescope|lens|pump|flute|boiler/.test(id)
  const parts=[]
  for(const [i,s] of shapes.entries()){
    const {type,c,x,y,w,h,p,bounds}=s,span=Math.max(w,h),small=Math.min(w,h)
    const circle=type==='circle',round=circle||type==='ellipse'
    const material=c==='s'?iron:c==='t'?brass:colours[i%3]
    const open=type==='wire'||small<.006
    const parent=parts.findLast(a=>a.bounds.containsPoint(new T.Vector2(x,y))&&a.span>span*1.1)
    const depth=flat?.045:Math.min(.57,Math.max(.055,small*.74,span*.21))
    const z=parent?parent.edge+.008:0
    if(open){
      const r=c==='t'?.007:.014
      for(let j=1;j<p.length;j++){
        const a=p[j-1],b=p[j],face=parent?z+r*.5:0
        k.bar([a.x,a.y,face],[b.x,b.y,face],r,c==='t'?brass:iron,r,7)
        if(j>1)k.ball([a.x,a.y,face],[r,r,r],c==='t'?brass:iron,{n:7})
      }
      continue
    }
    if(circle&&gear&&w>.19){
      const offset=rolling?.245:Math.max(.05,z)
      wheel(k,x,y,offset,w/2,rolling)
      if(rolling)wheel(k,x,y,-offset,w/2,true)
      k.bar([x,y,-offset],[x,y,offset],.036,steel)
      continue
    }
    const d=parent?Math.min(depth,.08):depth
    if(round){
      if(soft||type==='ellipse'||/sphere|atom|ball|planet|bulb|eye|molecule|globe/.test(id)){
        k.ball([x,y,z],[w/2,h/2,Math.max(.013,small*.48)],material,{n:span>.24?24:12})
      }else{
        const r=w/2
        k.bar([x,y,z-d/2],[x,y,z+d/2],r,material,r,w>.16?36:14)
        if(w>.12){
          k.ring([x,y,z+d/2],r*.9,.008,brass)
          k.ring([x,y,z-d/2],r*.9,.008,brass)
        }
      }
    }else if(type==='rect'){
      if(shaft&&span>small*1.8){
        const axis=t=>[x+(w>h?t:0),y+(h>w?t:0),z]
        k.bar(axis(-span/2),axis(span/2),small/2,material,small/2,24)
        for(const t of [-.47,.47])k.bar(axis(span*t-.008),axis(span*t+.008),small*.55,brass)
      }else{
        k.pad([x,y,z],[w,h,d],material,[],Math.min(.018,small*.14))
        if(w>.32&&h>.19)for(const a of [-1,1])for(const b of [-1,1]){
          const u=x+a*(w/2-.035),v=y+b*(h/2-.035)
          k.bar([u,v,z+d/2-.004],[u,v,z+d/2+.009],.012,brass,.012,6)
        }
      }
    }else if(p.length>2){
      const bevel=Math.min(soft?.04:.012,small*.09,d*.16)
      const geo=new T.ExtrudeGeometry(new T.Shape(p),{depth:d-2*bevel,bevelSize:bevel,bevelThickness:bevel,bevelSegments:soft?5:2,steps:1})
      geo.translate(0,0,z-d/2+bevel)
      k.add(geo,material)
    }
    parts.push({span,bounds,edge:z+d/2})
  }
}
