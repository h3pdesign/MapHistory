import {geoEqualEarth,geoPath} from 'd3-geo'

/** Moves numbers {x,y} that would cover each other apart, within the picture. A line may lead back to their places. */
export function apart(named,radius,width,height){
  for(let turn=0;turn<60;turn++)for(const a of named)for(const b of named){
    if(a===b)continue
    let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)
    if(d>=radius*2.1)continue
    if(!d){dx=named.indexOf(b)-named.indexOf(a);dy=height/width;d=Math.hypot(dx,dy)}
    const push=(radius*2.1-Math.min(d,radius*2.1))/2+.1
    a.x-=dx/d*push;a.y-=dy/d*push;b.x+=dx/d*push;b.y+=dy/d*push
  }
  for(const m of named){m.x=Math.max(radius+2,Math.min(width-radius-2,m.x));m.y=Math.max(radius+2,Math.min(height-radius-2,m.y))}
}
// The small map of an edition, as text for an SVG. rings: public/paper/land.json, points: [{lon,lat,label}], of which those with a label get a number.
// radius: of their marks. beyond: how far above and below the picture the land goes on, for a place that is higher.
const width=640,height=400
export function mapOf(rings,points,radius=11,beyond=2){
  const land={type:'MultiPolygon',coordinates:rings.map(ring=>[ring.map(([x,y])=>[x/10,y/10])])}
  const spread=(all,least,low,high)=>{
    const a=Math.min(...all),b=Math.max(...all),grow=Math.max((b-a)*.12,(least-(b-a))/2,4)
    return [Math.max(low,a-grow),Math.min(high,b+grow)]
  }
  let [west,east]=spread(points.map(p=>p.lon),50,-180,180),[south,north]=spread(points.map(p=>p.lat),26,-58,82)
  if(east-west>190)[west,east,south,north]=[-179,179,-56,80]
  const projection=geoEqualEarth().rotate([-(west+east)/2,0])
  const middle=(west+east)/2,corners=[west,middle,east].flatMap(x=>[[x,south],[x,north]])
  projection.fitExtent([[0,0],[width,height]],{type:'MultiPoint',coordinates:corners}).clipExtent([[-2,-beyond],[width+2,height+beyond]])
  const marks=points.map(p=>{const [x,y]=projection([p.lon,p.lat]);return {...p,x,y,at:[x,y]}}),named=marks.filter(p=>p.label)
  apart(named,radius,width,height)
  const n=v=>v.toFixed(1)
  return `<svg viewBox="0 0 ${width} ${height}" aria-hidden="true"><path class="npLand" d="${geoPath(projection).digits(1)(land)||''}"/>`
    +marks.filter(m=>!m.label).map(m=>`<circle class="npDot" cx="${n(m.x)}" cy="${n(m.y)}" r="3.5"/>`).join('')
    +named.map(m=>Math.hypot(m.x-m.at[0],m.y-m.at[1])>4?`<path class="npLead" d="M${n(m.at[0])} ${n(m.at[1])}L${n(m.x)} ${n(m.y)}"/><circle class="npDot" cx="${n(m.at[0])}" cy="${n(m.at[1])}" r="2.5"/>`:'').join('')
    +named.map(m=>`<circle class="npMark" cx="${n(m.x)}" cy="${n(m.y)}" r="${radius}"/><text x="${n(m.x)}" y="${n(m.y)}">${m.label}</text>`).join('')+'</svg>'
}
