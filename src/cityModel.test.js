import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {Mesh,areas,frame,house,houses,inside,models} from './cityModel.js'
import {saxonHouse,saxonKind} from './saxonHouses.js'
import {rome3d} from './rome3d.js'
import {athens3d} from './athens3d.js'
import {paris3d} from './paris3d.js'
import {parisLater3d} from './parisLater3d.js'
import {paris3d as bothParis} from './parisAges.js'
import {inCity} from './castles/inCity.js'
import {dresden3d} from './dresden3d.js'
import {lisbon3d} from './lisbon3d.js'
import {berlin3d} from './berlin3d.js'
import {vienna3d} from './vienna3d.js'
import {lisbonHouse,lisbonKind} from './lisbonHouses.js'
import {flensburg3d} from './flensburg3d.js'
import {flensburgHouse,flensburgKind} from './flensburgHouses.js'
import {kassel3d} from './kassel3d.js'
import {weimar3d} from './weimar3d.js'
import {jena3d} from './jena3d.js'
import {thuringianHouse,thuringianKind} from './thuringianHouses.js'
import {munich3d} from './munich3d.js'
import {prague3d} from './prague3d.js'
import {pragueHouse,pragueKind} from './pragueHouses.js'
import {kasselHouse,timbered} from './kasselHouses.js'
import {frankfurt3d} from './frankfurt3d.js'
import {unpackPark} from './kasselPark.js'
import {cityRivers,inWater,unpackTown} from './cityTown.js'
const open=file=>readFile(new URL('../public/'+file,import.meta.url))
const plan=JSON.parse(await open('plans/rome.json'))
const metre=111195,wide=metre*Math.cos(41.892*Math.PI/180)
const ringOf=numbers=>{let x=0,y=0;const out=[];for(let i=0;i<numbers.length;i+=2){x+=numbers[i];y+=numbers[i+1];out.push([(x/1e6-12.4875)*wide,(41.892-y/1e6)*metre])}return out.slice(0,-1)}

test('every model of Rome names a monument of the plan and becomes a sound body',()=>{
  const items=new Map(plan.items.map(i=>[i[5],i])),shapes={...models,...rome3d.shapes}
  for(const [name,[kind,height,,more]] of Object.entries(rome3d.models)){
    const item=items.get(name)
    assert.ok(item,name+' is not in the plan')
    assert.ok(shapes[kind],name+' '+kind)
    const parts=areas(item[10].map(ringOf)),mesh=new Mesh()
    if(kind==='none')continue
    assert.ok(parts.length,name+' has no outline')
    shapes[kind](mesh,parts,height,20,{year:320,...more})
    assert.ok(mesh.size>0&&mesh.size<20000,name+' '+mesh.size)
    const {x,z,l}=frame(parts[0].ring)
    let top=-Infinity
    for(let i=0;i<mesh.count*3;i+=3){
      assert.ok(Number.isFinite(mesh.at[i]+mesh.at[i+1]+mesh.at[i+2]),name)
      assert.ok(Math.hypot(mesh.at[i]-x,mesh.at[i+2]-z)<l*2+80,name+' lies apart')
      top=Math.max(top,mesh.at[i+1])
    }
    assert.ok(Math.abs(top-20-height)<Math.max(3,height*.2),`${name} is ${top-20} m high`)
  }
  for(const [,lon,lat] of rome3d.sights)assert.ok(lon>12.44&&lon<12.535&&lat>41.862&&lat<41.922)
})
test('the ground of Rome has its hills and its river',async()=>{
  const {file,nx,ny,west,south,east,north}=rome3d.ground,data=await open(file)
  assert.equal(data.length,nx*ny*2)
  const at=(lon,lat)=>data.readInt16LE(2*(Math.round((north-lat)/(north-south)*(ny-1))*nx+Math.round((lon-west)/(east-west)*(nx-1))))/10
  assert.ok(at(12.4868,41.889)-at(12.4853,41.8922)>25,'Palatine above the Forum')
  assert.equal(at(12.4664,41.9019),rome3d.river)
})
test('houses keep to free ground and stand the same each time',()=>{
  const build=()=>{
    const taken=[],free=(x,z)=>x>0&&x<300&&z>0&&z<300&&!(x>100&&x<150)&&!taken.some(t=>inside(t,x,z))
    const take=f=>{const c=(a,b)=>[f.x+a*f.l/2*f.ux-b*f.w/2*f.uz,f.z+a*f.l/2*f.uz+b*f.w/2*f.ux];taken.push([c(-1,-1),c(1,-1),c(1,1),c(-1,1)])}
    return houses({box:[0,0,300,300],free,take,streets:[[[0,20],[300,20]]],tall:()=>12,kind:'town'})
  }
  const list=build()
  assert.ok(list.length>40)
  assert.deepEqual(list,build())
  assert.ok(list.every(h=>h.x<100||h.x>150))
  const mesh=new Mesh();house(mesh,list[0],()=>10);assert.ok(mesh.size>=10)
})
test('every model of Athens names a monument of the plan and becomes a sound body',async()=>{
  const items=new Map(JSON.parse(await open('plans/athens.json')).items.map(i=>[i[5],i])),{south,north,west,east}=athens3d.ground,wide=metre*Math.cos((south+north)/360*Math.PI)
  const place=(lon,lat)=>[(lon-(west+east)/2)*wide,((south+north)/2-lat)*metre]
  const rings=numbers=>{let x=0,y=0;const out=[];for(let i=0;i<numbers.length;i+=2){x+=numbers[i];y+=numbers[i+1];out.push(place(x/1e6,y/1e6))}return out.slice(0,-1)}
  for(const [name,[kind,height,,more={}]] of Object.entries(athens3d.models)){
    const item=items.get(name),draw={...models,...athens3d.shapes}[kind]
    assert.ok(item,name+' is not in the plan');assert.ok(draw,name+' '+kind)
    if(kind==='none')continue
    for(const year of [-600,600]){
      const parts=areas(item[10].map(rings)),mesh=new Mesh()
      mesh.posts=new Mesh()
      draw(mesh,parts,height,20,{ground:()=>20,year,spot:place(item[7],item[8]),...more,centre:more.at&&place(...more.at)})
      assert.ok(mesh.size>0&&mesh.size+mesh.posts.size<32000,name+' '+(mesh.size+mesh.posts.size))
      let top=-Infinity
      for(const {at,count} of [mesh,mesh.posts])for(let i=0;i<count*3;i+=3){assert.ok(Number.isFinite(at[i]+at[i+1]+at[i+2]),name);top=Math.max(top,at[i+1])}
      if(kind!=='acropolis'&&!(kind==='opisthodomos'&&year>-480)&&!(more.until>year))assert.ok(Math.abs(top-20-height)<Math.max(3,height*.2),`${name} is ${top-20} m high`)
    }
  }
  for(const [name,lon,lat] of athens3d.sights)assert.ok(lon>west&&lon<east&&lat>south&&lat<north,name[0])
})
test('Greek houses stay light and stand on the ground',()=>{
  const h={x:10,z:-20,ux:.8,uz:.6,l:46,w:24,h:6,tint:.37,shape:.5},ground=(x,z)=>20+x*.05,sizes=[0,1,2].map(near=>{const mesh=new Mesh();house(mesh,h,ground,'greek',near);for(let i=0;i<mesh.count*3;i++)assert.ok(Number.isFinite(mesh.at[i]));return mesh.size/8})
  assert.ok(sizes[0]<32&&sizes[2]<130,sizes.join())
  const edges=new Mesh();house(null,h,ground,'greek',2,edges);assert.ok(edges.size>0)
})
test('the ground of Athens has its hills, its rock and the sea',async()=>{
  const {file,nx,ny,west,south,east,north,far:{cells,reach}}=athens3d.ground,data=await open(file),n=cells+2*reach+1
  assert.equal(data.length,2*(nx*ny+n*n))
  const at=(lon,lat)=>data.readInt16LE(2*(Math.round((north-lat)/(north-south)*(ny-1))*nx+Math.round((lon-west)/(east-west)*(nx-1))))/10
  const far=(lon,lat)=>data.readInt16LE(2*(nx*ny+Math.round(reach+(north-lat)/(north-south)*cells)*n+Math.round(reach+(lon-west)/(east-west)*cells)))/10
  assert.ok(Math.abs(at(23.7266,37.9715)-155)<2,'Acropolis')
  assert.ok(at(23.7266,37.9715)-at(23.7230,37.9752)>90,'Acropolis above the Agora')
  assert.ok(far(23.60,37.88)<=0,'the sea');assert.ok(far(23.815,37.945)>800,'Hymettos')
})
test('houses of Dresden follow their year and stay light from afar',()=>{
  const h={x:10,z:-20,ux:.8,uz:.6,l:18,w:12,h:15,tint:.37,shape:.7,sure:1},ground=()=>20,size=(near,more)=>{const mesh=new Mesh();saxonHouse(mesh,{...h,...more},ground,'northern',near);return mesh.size}
  assert.deepEqual([[1750,15],[1890,15],[1890,10],[1890,6]].map(([first,h])=>saxonKind({first,h,l:18,w:12})),['old','tenement','villa','low'])
  for(const first of [1750,1890]){const [far,phone,all]=[0,1,2].map(n=>size(n,{first}));assert.ok(far<=16&&far<phone&&phone<all&&all<500,[far,phone,all].join())}
})
test('Paris in 3D has its monuments, houses and ground',async()=>{
  const read=async name=>JSON.parse(await open('plans/'+name+'.json')),town=await read('paris-town'),{ground,models:known,sights,periods,span,housed}=paris3d
  const names=new Set([...(await read('paris')).items,...town.items].map(i=>i[5]))
  for(const [name,[kind,height]] of Object.entries(known)){
    assert.ok(names.has(name),name)
    assert.ok(kind==='none'||{...models,...paris3d.shapes}[kind],name+': '+kind)
    assert.ok(height>=0&&height<110,name)
  }
  const items=new Map((await read('paris')).items.map(i=>[i[5],i])),k=Math.cos((ground.south+ground.north)/360*Math.PI)*metre,place=(lon,lat)=>[(lon-(ground.west+ground.east)/2)*k,((ground.south+ground.north)/2-lat)*metre]
  const rings=numbers=>{let x=0,y=0;const out=[];for(let i=0;i<numbers.length;i+=2){x+=numbers[i];y+=numbers[i+1];out.push(place(x/1e6,y/1e6))}return out.slice(0,-1)}
  for(const [name,[kind,height,,more={}]] of Object.entries(known)){
    const item=items.get(name),parts=item?areas(item[10].map(rings)):[]
    if(kind==='none'||!parts.length)continue
    const mesh=new Mesh();mesh.posts=new Mesh()
    const {dome}=more;({...models,...paris3d.shapes})[kind](mesh,parts,height,20,{ground:()=>20,year:1700,spot:place(item[7],item[8]),...more,centre:dome?place(...dome):more.at&&place(...more.at),domeRadius:dome?.[2]})
    // Buildings of the gallery, see src/castles/inCity.js, may be finer.
    assert.ok(mesh.size>0&&mesh.size+mesh.posts.size<(kind==='notredame'?40000:16000),name+' '+(mesh.size+mesh.posts.size))
    for(const {at,count} of [mesh,mesh.posts])for(let i=0;i<count*3;i++)assert.ok(Number.isFinite(at[i]),name)
  }
  for(const name of Object.keys(housed))assert.ok(names.has(name)&&new RegExp(paris3d.bridges).test(name),name)
  for(const [name,lon,lat] of sights)assert.ok(lon>ground.west&&lon<ground.east&&lat>ground.south&&lat<ground.north,name[0])
  for(const [year] of periods)assert.ok(year>=span[0]&&year<=span[1])
  const n=ground.far.cells+2*ground.far.reach+1
  assert.equal((await open(ground.file)).length,2*(ground.nx*ground.ny+n*n))
  const data=await open('plans/paris-town.dem'),{houses,trees}=unpackTown(data.buffer.slice(data.byteOffset,data.byteOffset+data.length)),at=year=>houses.filter(h=>h.first<=year&&h.last>=year).length
  assert.ok(at(1610)>25000&&at(1700)>at(1610)&&at(1789)>at(1700)&&trees.length>10000)
  assert.ok(houses.every(h=>h.l>2&&h.w>2&&h.h>2&&h.h<30&&Math.abs(h.x)<5000&&Math.abs(h.z)<5000))
})
/** Checks the great buildings, sights, periods and ground of a city that changes by year, and unpacks its houses. */
async function timedCity(city,years,{height:highest=110,house:tallest=30}={}){
  const read=async name=>JSON.parse(await open('plans/'+name+'.json')),file=(city.town_||city.id)+'-town',town=await read(file),{ground,models:known,shapes,sights,periods,span,common}=city
  const drawn=new Set(town.items.filter(i=>i[5]&&i[10].length).map(i=>i[5])),moved=city.moved||[],all=[...(await read(city.id)).items.filter(i=>!moved.includes(`${i[5]}|${i[2]}`)&&(!drawn.has(i[5])||i[10].length)),...town.items],names=new Set(all.map(i=>i[5]))
  const k=Math.cos((ground.south+ground.north)/360*Math.PI)*metre,place=(lon,lat)=>[(lon-(ground.west+ground.east)/2)*k,((ground.south+ground.north)/2-lat)*metre]
  const rings=numbers=>{let x=0,y=0;const out=[];for(let i=0;i<numbers.length;i+=2){x+=numbers[i];y+=numbers[i+1];out.push(place(x/1e6,y/1e6))}return out.slice(0,-1)}
  for(const [name,[kind,height]] of [...Object.entries(known),...Object.entries(common)]){
    assert.ok(names.has(name)||common[name],name);assert.ok(kind==='none'||{...models,...shapes}[kind],name+': '+kind);assert.ok(height>=0&&height<highest,name)
  }
  // A wall loses its own model at the first change of the year, so a tower is no wall in the plan.
  for(const item of all)assert.ok(item[0]!=='w'||!known[item[5]],item[5])
  for(const item of all){
    const [kind,height,,more={}]=known[item[5]]||common[item[0]]||['none'],parts=areas(item[10].map(rings).filter(r=>r.length>2))
    // A building of the kind `site` is left to the surveyed houses.
    if(kind==='none'||kind==='site'||!parts.length||'ghoija'.includes(item[0]))continue
    for(const year of years){
      const mesh=new Mesh();mesh.posts=new Mesh();({...models,...shapes})[kind](mesh,parts,height,20,{ground:()=>20,year,spot:place(item[7],item[8]),...more,centre:(more.at||more.dome)&&place(...more.at||more.dome),domeRadius:more.dome?.[2],slopes:town.roofs[item[5]]})
      assert.ok(mesh.size>0&&mesh.size+mesh.posts.size<130000,item[5]+' '+(mesh.size+mesh.posts.size))
      for(const {at,count} of [mesh,mesh.posts])for(let i=0;i<count*3;i++)assert.ok(Number.isFinite(at[i]),item[5])
    }
  }
  for(const [name,lon,lat] of sights)assert.ok(lon>ground.west&&lon<ground.east&&lat>ground.south&&lat<ground.north,name[0])
  for(const [year] of periods)assert.ok(year>=span[0]&&year<=span[1])
  const n=ground.far.cells+2*ground.far.reach+1
  assert.equal((await open(ground.file)).length,2*(ground.nx*ground.ny+n*n))
  const data=await open(`plans/${file}.dem`),{houses,trees}=unpackTown(data.buffer.slice(data.byteOffset,data.byteOffset+data.length),city.pack)
  assert.ok(houses.every(h=>city.known[h.sure]&&h.l>2&&h.w>2&&h.h>2&&h.h<tallest&&Math.abs(h.x)<5000&&Math.abs(h.z)<5000))
  return {town,houses,trees,at:year=>houses.filter(h=>h.first<=year&&h.last>=year).length}
}
test('Paris from 1889 to today has its tower, monuments and houses',async()=>{
  const {houses,trees,at}=await timedCity(parisLater3d,[1889,1930,2026],{height:331,house:128})
  // The slope below Sacré-Cœur is finer than the ground around it, and falls by 40 metres from the square to the foot of the garden.
  const nx=9,ny=13,heights=new Float32Array(nx*ny).fill(100),slope=year=>parisLater3d.form({heights,nx,ny,dx:50,dz:50,x1:200,z1:200,place:()=>[0,0],year,ground:()=>100}),[old,new_]=[slope(1889),slope(2026)]
  assert.ok(Math.abs(new_(8,48)-123.5)<1.5&&Math.abs(new_(20,196)-83)<2&&Math.abs(old(8,48)-123.5)<2&&new_(0,-300)===undefined)
  assert.ok(new_(14,120)<103&&old(14,120)>new_(14,120))
  assert.ok(at(1889)>60000&&at(1930)>at(1889)&&at(2026)>at(1930)&&at(2026)<130000&&trees.length>30000)
  assert.ok(houses.filter(h=>h.sure===2).every(h=>h.last<Infinity))
  assert.deepEqual(new Set(houses.map(h=>h.kind)).size,8)
  for(let kind=0;kind<8;kind++){const [far,,all]=[0,1,2].map(n=>{const mesh=new Mesh();parisLater3d.house(mesh,{x:10,z:-20,ux:.8,uz:.6,l:18,w:12,h:kind===5?80:15,tint:.37,shape:.7,sure:1,kind,first:1870},()=>20,'northern',n);return mesh.size});assert.ok(far<=24&&far<=all&&all<600,[kind,far,all].join())}
  // The two ages follow each other without overlapping, and every period lies in one of them.
  assert.ok(bothParis.ages[0].span[1]<bothParis.ages[1].span[0])
  for(const [year] of bothParis.periods)assert.ok(bothParis.ages.some(({span})=>year>=span[0]&&year<=span[1]),String(year))
})
test('Dresden in 3D has its monuments, houses and ground',async()=>{
  const {town,houses,trees,at}=await timedCity(dresden3d,[1755,1930])
  const quay=new Mesh()
  dresden3d.shapes.quay(quay,[[0,0],[20,5],[40,5]],dresden3d.river,()=>110,108)
  assert.ok(quay.size>0)
  assert.ok(at(1755)>5000&&at(1880)>at(1800)&&at(1930)>18000&&trees.length>10000)
  // Most houses have their place from the map of 1938, see timedCity for the rest.
  assert.ok(houses.filter(h=>h.last===Infinity&&h.sure<3).length>30000)
  assert.ok(town.blocks.length>500&&town.blocks.every(([first,...rings])=>first>=1700&&rings.length&&rings.every(r=>r.length>5&&r.length%2===0)))
})
test('The Elbe in Dresden has a wide and a narrow bed, and flat quays beside it',async()=>{
  const {items}=JSON.parse(await open('plans/dresden-town.json')),{ground,river:level,quays,stages}=dresden3d,{nx,ny}=ground,data=await open(ground.file)
  const k=111195*Math.cos((ground.south+ground.north)/360*Math.PI),place=(lon,lat)=>[(lon-(ground.west+ground.east)/2)*k,((ground.south+ground.north)/2-lat)*111195],[x1,z1]=place(ground.east,ground.south),dx=2*x1/(nx-1),dz=2*z1/(ny-1)
  const size=ring=>Math.abs(ring.reduce((sum,[x,z],i)=>{const [a,b]=ring[(i+1)%ring.length];return sum+x*b-a*z},0)/2)
  const beds=[1855,1930].map(year=>{
    const now=items.filter(i=>i[5]==='Elbe'&&(i[2]??-1e4)<=year&&(i[3]??1e4)>=year);assert.equal(now.length,1)
    let lon=0,lat=0;const ring=[],numbers=now[0][10][0];for(let i=0;i<numbers.length;i+=2)ring.push(place((lon+=numbers[i])/1e6,(lat+=numbers[i+1])/1e6))
    const heights=Float32Array.from({length:nx*ny},(_,i)=>data.readInt16LE(2*i)/10),cover=dresden3d.form({heights,nx,ny,dx,dz,x1,z1,place,year,river:{parts:[{ring,holes:[]}]}})
    // The water lies level.
    for(let j=0;j<ny;j+=7)for(let i=0;i<nx;i+=7)if(inside(ring,i*dx-x1,j*dz-z1))assert.equal(heights[j*nx+i],level)
    return {ring,cover}
  })
  assert.ok(size(beds[0].ring)>size(beds[1].ring)*1.2)
  const [x,z]=place(13.7424,51.0535)
  assert.equal(beds[0].cover(x,z),undefined);assert.equal(beds[1].cover(x,z),quays[1][3]);assert.equal(beds[1].cover(...place(13.7424,51.0560)),undefined)
  for(const [,...at] of stages)assert.ok(Math.min(...beds[1].ring.map(p=>Math.hypot(p[0]-place(...at)[0],p[1]-place(...at)[1])))<45,at.join())
})
test('Berlin in 3D has its monuments, houses and ground, and grows from the fortress to the city of tenements',async()=>{
  const {houses,trees,at}=await timedCity(berlin3d,[1695,1800,1908,1935],{height:115}),plan=JSON.parse(await open('plans/berlin.json')).items
  for(const key of berlin3d.moved)assert.ok(plan.some(i=>`${i[5]}|${i[2]}`===key),key)
  assert.ok(at(1700)>2000&&at(1800)>at(1700)&&at(1908)>40000&&trees.length>10000,[1700,1800,1908].map(at).join())
  assert.ok(houses.filter(h=>h.sure===0).length>4000)
})
test('Munich grows from its walls to the suburbs, and its great buildings stay light',async()=>{
  const {houses,trees,at}=await timedCity(munich3d,[1705,1780,1835,1880,1910,1938])
  assert.ok(at(1705)>1500&&at(1835)>at(1705)&&at(1880)>at(1835)&&at(1910)>at(1880)&&at(1910)>25000&&trees.length>20000)
  assert.deepEqual([...new Set(houses.map(h=>h.sure))].sort(),[0,1,2,3])
})
test('Kassel in 3D has its monuments, houses and ground, and the park with the Hercules',async()=>{
  // The park is a file of its own, which the city reads first.
  const file=await open('plans/kassel-park.dem'),buffer=file.buffer.slice(file.byteOffset,file.byteOffset+file.length),{spots,parts}=unpackPark(buffer)
  assert.deepEqual(Object.keys(spots).sort(),['bergpark','herkules','wilhelmshoehe'])
  for(const p of parts)assert.ok(p.ink.length&&p.ink.every(c=>c?.length===3)&&Math.max(...p.index)<p.at.length/3&&(!p.item||p.item.name[1]&&p.item.text[1]))
  const {houses,trees,at}=await timedCity(kassel3d,[1775,1840,1930])
  assert.ok(at(1775)>1500&&at(1840)>at(1775)&&at(1890)>at(1840)&&at(1930)>14000&&trees.length>25000)
  const h={x:10,z:-20,ux:.8,uz:.6,l:9,w:11,h:11,tint:.37,shape:.7,sure:2},size=(near,more)=>{const mesh=new Mesh();kasselHouse(mesh,{...h,...more},()=>20,'northern',near);return mesh.size}
  assert.deepEqual([[1300,11],[1300,18],[1880,11]].map(([first,h])=>timbered({first,h,sure:2})),[true,false,false])
  for(const first of [1300,1880]){const [far,phone,all]=[0,1,2].map(n=>size(n,{first}));assert.ok(far<=30&&far<phone&&phone<=all&&all<700,[far,phone,all].join())}
})
test('Weimar in 3D has its monuments, houses and ground, and grows from the town of Goethe to that of today',async()=>{
  const {houses,trees,at}=await timedCity(weimar3d,[1776,1804,1923,2026],{house:33}),plan=JSON.parse(await open('plans/weimar.json')).items
  for(const key of weimar3d.moved)assert.ok(plan.some(i=>`${i[5]}|${i[2]}`===key),key)
  assert.ok(at(1776)>500&&at(1850)>at(1804)&&at(1923)>at(1850)&&at(2026)>20000&&trees.length>20000,[1776,1804,1850,1923,2026].map(at).join())
  assert.ok(houses.filter(h=>h.sure===2).every(h=>h.last<Infinity))
  assert.deepEqual([[1700,3],[1930,2],[1970,4],[1804,0],[2000,0]].map(([first,kind])=>thuringianKind({first,kind,h:10,tint:.37})),['shed','hall','slab','old','modern'])
  const size=(near,first,kind)=>{const mesh=new Mesh();thuringianHouse(mesh,{x:10,z:-20,ux:.8,uz:.6,l:14,w:10,h:9,tint:.37,shape:.7,sure:0,first,kind},()=>20,'northern',near);return mesh.size}
  for(const [first,kind] of [[1700,0],[1804,5],[1890,0],[1930,2],[1970,4],[2000,0],[1980,3]]){const [far,phone,all]=[0,1,2].map(n=>size(n,first,kind));assert.ok(far>0&&far<=phone&&phone<=all&&all<700,[first,kind,far,phone,all].join())}
})
test('Flensburg in 3D has its monuments, houses and ground, and grows from the old port over the hills',async()=>{
  const {houses,trees,at}=await timedCity(flensburg3d,[1600,1750,1860,1879,1900,1930]),plan=JSON.parse(await open('plans/flensburg.json')).items
  for(const key of flensburg3d.moved)assert.ok(plan.some(i=>`${i[5]}|${i[2]}`===key),key)
  assert.ok(at(1605)>1500&&at(1860)>at(1605)&&at(1900)>at(1860)&&at(1930)>at(1900)&&trees.length>10000,[1605,1860,1900,1930].map(at).join())
  // The earlier houses give way to those of today.
  assert.ok(houses.filter(h=>h.sure===2).length>300&&houses.filter(h=>h.sure===2).every(h=>h.last<Infinity))
  const h={x:10,z:-20,ux:.8,uz:.6,l:14,w:10,h:11,tint:.37,shape:.7,sure:1},size=(near,more)=>{const mesh=new Mesh();flensburgHouse(mesh,{...h,...more},()=>20,'northern',near);return mesh.size}
  assert.deepEqual([[1650,14,10,9],[1800,14,10,9],[1800,24,8,9],[1890,18,12,15],[1905,14,11,9],[1700,9,6,4]].map(([first,l,w,h])=>flensburgKind({first,l,w,h})),['gabled','merchant','store','tenement','villa','low'])
  for(const first of [1650,1800,1890]){const [far,phone,all]=[0,1,2].map(n=>size(n,{first}));assert.ok(far<=20&&far<phone&&phone<=all&&all<500,[far,phone,all].join())}
})
test('Frankfurt in 3D has its monuments, houses and ground, and grows beyond its ramparts',async()=>{
  const {houses,trees,at}=await timedCity(frankfurt3d,[1755,1844,1890,1930]),plan=JSON.parse(await open('plans/frankfurt.json')).items
  for(const key of frankfurt3d.moved)assert.ok(plan.some(i=>`${i[5]}|${i[2]}`===key),key)
  assert.ok(at(1750)>4000&&at(1844)>at(1750)&&at(1890)>at(1844)&&at(1930)>20000&&trees.length>10000,[1750,1844,1890,1930].map(at).join())
  assert.ok(houses.filter(h=>h.sure===0).length>10000&&houses.filter(h=>h.sure===2).length>6000)
})
test('Vienna in 3D has its monuments, houses and ground, and grows beyond its walls',async()=>{
  const file=await open('plans/vienna-park.dem'),{spots,parts}=unpackPark(file.buffer.slice(file.byteOffset,file.byteOffset+file.length))
  assert.deepEqual(Object.keys(spots),['schoenbrunn']);assert.ok(parts.some(p=>p.item?.name[0]==='Gloriette'))
  const {houses,trees,at}=await timedCity(vienna3d,[1720,1780,1840,1913],{height:137}),plan=JSON.parse(await open('plans/vienna.json')).items
  for(const key of vienna3d.moved)assert.ok(plan.some(i=>`${i[5]}|${i[2]}`===key),key)
  assert.ok(at(1720)>2000&&at(1840)>at(1720)&&at(1913)>50000&&trees.length>20000,[1720,1840,1913].map(at).join())
  assert.ok(houses.filter(h=>h.sure===0).length>40000)
})
test('Prague in 3D has its monuments, houses and ground, and loses its Jewish Town after 1896',async()=>{
  const file=await open('plans/prague-park.dem'),{spots,parts}=unpackPark(file.buffer.slice(file.byteOffset,file.byteOffset+file.length))
  assert.deepEqual(Object.keys(spots),['praguecastle']);assert.ok(parts.some(p=>p.first===1905)&&parts.every(p=>Math.max(...p.index)<p.at.length/3))
  const {houses,trees,at}=await timedCity(prague3d,[1780,1890,1958,2026],{height:217,house:33})
  assert.ok(at(1780)>4000&&at(1890)>at(1780)&&at(1930)>at(1890)&&at(2026)>at(1930)&&at(2026)<30000&&trees.length>10000,[1780,1890,1930,2026].map(at).join())
  assert.ok(houses.filter(h=>h.sure===3).every(h=>h.last<=1897))
  const h={x:10,z:-20,ux:.8,uz:.6,l:18,w:12,h:15,tint:.37,shape:.7,sure:1,kind:1,rise:5},size=(near,more)=>{const mesh=new Mesh();pragueHouse(mesh,{...h,...more},()=>20,'northern',near);return mesh.size}
  assert.deepEqual([[1760,12],[1890,18],[1930,18],[1980,18],[1890,4]].map(([first,h])=>pragueKind({first,h,l:18,w:12})),['old','tenement','plain','late','low'])
  for(const first of [1760,1890,1930]){const [far,phone,all]=[0,1,2].map(n=>size(n,{first}));assert.ok(far<=20&&far<phone&&phone<=all&&all<700,[far,phone,all].join())}
})
test('Jena in 3D has its monuments, houses and ground, loses its middle in 1945 and 1968, and grows to the city of today',async()=>{
  const {houses,trees,at}=await timedCity(jena3d,[1776,1806,1914,1950,2026],{height:170,house:60}),plan=JSON.parse(await open('plans/jena.json')).items
  for(const key of jena3d.moved)assert.ok(plan.some(i=>`${i[5]}|${i[2]}`===key),key)
  for(const [name,,,,,year] of jena3d.sights)assert.ok(year===undefined||jena3d.periods.some(p=>p[0]===year),name[0])
  assert.ok(at(1776)>500&&at(1914)>2*at(1806)&&at(1944)>at(1914)&&at(2026)>20000&&trees.length>10000,[1776,1806,1914,1944,2026].map(at).join())
  assert.ok(houses.filter(h=>h.last>=1940&&h.last<1950).length>200&&houses.filter(h=>h.last===1968).length>50)
})
test('Lisbon in 3D has its monuments, houses and ground, and loses its lower city in 1755',async()=>{
  const {houses,trees,at}=await timedCity(lisbon3d,[1550,1750,1800,1905])
  assert.ok(at(1757)<at(1754)&&at(1800)>at(1757)&&at(1900)>at(1800)&&at(1900)>15000&&trees.length>10000)
  assert.ok(houses.filter(h=>h.sure===3).every(h=>h.last<=1755))
  const h={x:10,z:-20,ux:.8,uz:.6,l:18,w:12,h:15,tint:.37,shape:.7,sure:1},size=(near,more)=>{const mesh=new Mesh();lisbonHouse(mesh,{...h,...more},()=>20,'northern',near);return mesh.size}
  assert.deepEqual([[1600,12],[1760,15],[1890,15],[1890,5]].map(([first,h])=>lisbonKind({first,h,l:18,w:12})),['old','pombaline','tenement','low'])
  for(const first of [1600,1760,1890]){const [far,phone,all]=[0,1,2].map(n=>size(n,{first}));assert.ok(far<=20&&far<phone&&phone<=all&&all<500,[far,phone,all].join())}
})

test('a building of the gallery stands in a city at its place, with the parts and colours of the year',()=>{
  const draw=inCity(k=>{
    k.using({ink:'#ffffff'},()=>k.solid([[0,0],[0,4],[4,4],[4,0]],0,5))
    k.using({ink:'#000000',span:[1800,1900]},()=>k.solid([[8,0],[8,4],[12,4],[12,0]],0,9))
  }),at=year=>{const mesh=new Mesh();draw(mesh,[],0,30,{centre:[100,-50],year});return mesh},high=mesh=>Math.max(...Array.from({length:mesh.count},(_,i)=>mesh.at[i*3+1]))
  const old=at(1700),later=at(1850)
  assert.equal(high(old),35);assert.equal(high(later),39);assert.equal(later.size,2*old.size)
  for(let i=0;i<old.count;i++){assert.ok(old.at[i*3]>=99.9&&old.at[i*3]<=104.1&&old.at[i*3+2]>=-50.1&&old.at[i*3+2]<=-45.9);assert.equal(old.colour[i*4],255)}
})

test('dated waterfronts replace only the modern channel, leaving separate ponds and islands intact',async()=>{
  for(const [city,count,retainedRings] of [[lisbon3d,3,0],[flensburg3d,6,7]]){
    const read=async id=>JSON.parse(await open('plans/'+id+'.json')).items
    const base=await read(city.id),town=await read(city.id+'-town')
    const water=[...base,...town].filter(row=>row[0]==='h'&&row[10].length).map(row=>({
      row,kind:row[0],rank:row[1],name:row.slice(5,7),parts:areas(row[10].map(ringOf))
    }))
    const place=(x,y)=>[(x-12.4875)*wide,(41.892-y)*metre]
    const rivers=cityRivers(city,water,place)
    assert.equal(rivers.length,count)
    for(const river of rivers)assert.ok(inWater(river.parts,...place(...city.waterAt)))
    const other=water.find(i=>i.rank===0&&!i.name[0])
    assert.equal(other.parts.reduce((n,p)=>n+1+p.holes.length,0),retainedRings)
    assert.equal(inWater(other.parts,...place(...city.waterAt)),false)
  }
  const square=(x,y,w)=>[[x,y],[x+w,y],[x+w,y+w],[x,y+w]]
  const river=areas([square(0,0,20),square(1,1,2),square(10,10,3)])
  assert.equal(inWater(river,2,2),false)
  assert.equal(inWater(river,11,11),false)
  assert.equal(inWater(river,5,5),true)
})
