import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {Mesh,areas,frame,house,houses,inside,models} from './cityModel.js'
import {rome3d} from './rome3d.js'
const open=file=>readFile(new URL('../public/'+file,import.meta.url))
const plan=JSON.parse(await open('plans/rome.json'))
const metre=111195,wide=metre*Math.cos(41.892*Math.PI/180)
const ringOf=numbers=>{let x=0,y=0;const out=[];for(let i=0;i<numbers.length;i+=2){x+=numbers[i];y+=numbers[i+1];out.push([(x/1e6-12.4875)*wide,(41.892-y/1e6)*metre])}return out.slice(0,-1)}

test('every model of Rome names a monument of the plan and becomes a sound body',()=>{
  const items=new Map(plan.items.map(i=>[i[5],i]))
  for(const [name,[kind,height]] of Object.entries(rome3d.models)){
    const item=items.get(name)
    assert.ok(item,name+' is not in the plan')
    assert.ok(models[kind],name+' '+kind)
    const parts=areas(item[10].map(ringOf)),mesh=new Mesh()
    if(kind==='none')continue
    assert.ok(parts.length,name+' has no outline')
    models[kind](mesh,parts,height,20,{})
    assert.ok(mesh.size>0&&mesh.size<12000,name+' '+mesh.size)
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
