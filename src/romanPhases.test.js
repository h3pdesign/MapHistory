import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

const read=file=>JSON.parse(readFileSync(new URL('../public/'+file,import.meta.url)))
const {units,rulers,areas,lines}=read('rome/phases.json')
const {campaigns}=read('campaigns/rome.json')

test('no area belongs to two provinces or two rulers in the same year',()=>{
  for(let year=-91;year<=395;year++){
    if(!year)continue
    for(const rows of [units,rulers]){
      const used=rows.filter(([from,to])=>from<=year&&year<=to).flatMap(row=>rows===units?row[7]:row[5])
      assert.equal(new Set(used).size,used.length,String(year))
      assert.ok(used.every(a=>areas[a]))
    }
  }
  assert.ok(units.every(u=>u[8]>0),'room for the names')
  assert.ok(lines.every(([a,b])=>areas[a]&&(areas[b]||b===-2)))
})
test('towns near a border lie in the right province',()=>{
  const inside=([x,y],rings)=>rings.reduce((odd,ring)=>{
    let a=0,b=0,first=null,px,py
    const edge=(x1,y1,x2,y2)=>{if(y1>y!==y2>y&&x<(x2-x1)*(y-y1)/(y2-y1)+x1)odd=!odd}
    for(let i=0;i<ring.length;i+=2){a+=ring[i]/1000;b+=ring[i+1]/1000;if(first)edge(px,py,a,b);else first=[a,b];px=a;py=b}
    edge(px,py,...first)
    return odd
  },false)
  const province=(year,at)=>units.filter(([from,to,,,,,,own])=>from<=year&&year<=to&&own.some(a=>inside(at,areas[a]))).map(u=>u[3]).join()
  for(const [year,lon,lat,name] of [
    [100,8.27,49.97,'Germania Superior'],[100,6.96,50.92,'Germania Inferior'],[270,9.1,48.8,''],[200,9.1,48.8,'Germania Superior'],
    [200,18.1,47.7,'Pannonia Superior'],[214,18.1,47.7,'Pannonia Inferior'],[120,22.4,39.6,'Achaia'],[160,22.4,39.6,'Macedonia'],
    [150,32.5,37.85,'Galatia'],[250,38.27,34.55,'Syria Phoenice'],[250,34.8,30.8,'Arabia'],[320,34.8,30.8,'Palaestina'],
    [110,23.6,46.7,'Dacia'],[280,23.6,46.7,''],[320,4.82,45.8,'Lugdunensis Prima'],[320,19.6,45.05,'Pannonia Secunda'],[320,32.6,25.7,'Thebais'],[370,41.22,37.07,'']
  ])assert.equal(province(year,[lon,lat]),name,`${year} ${name}`)
})
test('the phases follow each other without a gap',()=>{
  assert.equal(campaigns[0].years[0],-91)
  assert.equal(campaigns.at(-1).years[1],337)
  campaigns.slice(1).forEach((c,i)=>assert.ok(c.years[0]-campaigns[i].years[1]<=1,c.id))
})
