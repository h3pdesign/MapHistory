import {sectionOf} from './links.js'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync,statSync} from 'node:fs'
import {fleetOf} from './fleet.js'
import {sceneFleet} from './seaScenes.js'
import {isSteel} from './steelShip.js'
import {modelOf,lookOf} from './shipModel.js'
import {landModels} from './land/register.js'
import {battleOf,battles,loadBattle} from './battles/index.js'
import {battlesOf,modelsOf,unitModels} from './battles/unitModels.js'
import {dressesOf,unitLooks} from './battles/unitLooks.js'

test('no steel ship takes the name of a sailing ship',()=>assert.deepEqual(Object.keys(modelOf).filter(isSteel),[]))

for(const entry of battles){
  test(entry.id+' has consistent battle data',async()=>{
    const {default:b}=await import(`./battles/${entry.id}.js`)
    assert.equal(b.id,entry.id)
    assert.equal(sectionOf('#'+entry.id),'battles','direct link')
    assert.equal(sectionOf('#'+entry.id+'-3d'),'battles','direct 3D link')
    for(const file of [b.plan.image,`./battles/${b.id}-thumb.webp`])assert.ok(existsSync('public/'+file),file)
    for(const key of ['name','date','place','sides','outcome'])assert.ok(entry[key].length===2&&entry[key].every(Boolean),key)
    const inside=(x,y)=>x>=0&&x<=1200&&y>=0&&y<=b.plan.height
    const names=b.units.map(u=>u[2])
    assert.equal(new Set(names).size,names.length)
    assert.equal(!!entry.sea,!!b.sea)
    if(b.sea)for(const [en,de] of Object.entries(b.de))assert.ok(en&&de&&en!=='undefined',en)
    if(b.grid){
      assert.equal(statSync('public/'+b.grid.file).size,2*b.grid.nx*b.grid.ny)
      for(const [en,de] of Object.entries(b.de))assert.ok(en&&de&&en!=='undefined',en)
      for(const [,,,path,,until] of b.units){
        path.forEach(([t,x,y],i)=>assert.ok(inside(x,y)&&t<b.phases.length&&(!i||t>path[i-1][0])))
        assert.ok(until<b.phases.length)
      }
    }
    for(const [army,stages] of b.held||[]){
      assert.ok(b.armies[army])
      stages.forEach(([t,points],i)=>assert.ok(t<b.phases.length&&(!i||t>stages[i-1][0])&&points.length===stages[0][1].length&&points.every(p=>inside(...p)),'ground held at '+t))
    }
    for(const [from,to,x,y,sector] of b.clashes){
      assert.ok(from<to&&inside(x,y),sector)
      assert.ok(b.sectors[sector].every(name=>names.includes(name)),sector)
    }
    for(const [from,to,unit,target] of b.barrages){
      assert.ok(from<to&&(b.sea?names.includes(target[2])&&target[3][0][0]<=from&&to<=target[5]:inside(...target))&&unit[3][0][0]<=from&&to<=(unit[5]??13)+.001,unit[2])
    }
  })
}

for(const {id} of battles.filter(b=>b.sea))test(id+' moves its ships without collisions or jumps',async()=>{
  const {default:b}=await import(`./battles/${id}.js`)
  const {ships,grapples,shots,views,metres,scenes}=b.sea,fleet=fleetOf(b),last=b.phases.length-1
  assert.equal(new Set(ships.map(s=>s.code)).size,b.units.length)
  for(const [,,a,c] of grapples)assert.ok(a in fleet.index&&c in fleet.index,a+' '+c)
  for(const at of [...shots.map(s=>s[1]),...views.map(v=>v[1]||v[0])])assert.ok(Array.isArray(at)||at in fleet.index,at)
  for(const s of ships){
    assert.ok(isSteel(s.kind)||modelOf[s.kind]&&s.look in lookOf,s.name)
    for(const at of [...Object.values(s.masts),s.struck??0])assert.ok(at>=0&&at<=last,s.name)
  }
  let before
  for(let t=0;t<=last;t+=.05){
    const now=fleet.at(t)
    now.forEach((p,i)=>{
      if(!p)return
      assert.ok(p.x>=0&&p.x<=1200&&p.y>=0&&p.y<=b.plan.height&&Number.isFinite(p.h),ships[i].name+' leaves the plan at '+t)
      // Over a wide sea hours pass in a phase. There the scenes below show the ships at close range.
      if(scenes)return
      if(before?.[i]&&t<=(b.sea.gale??last+.18)-.18)assert.ok(Math.hypot(p.x-before[i].x,p.y-before[i].y)*metres<190,ships[i].name+' jumps at '+t)
      for(let j=0;j<i;j++)if(now[j])assert.ok(Math.hypot(p.x-now[j].x,p.y-now[j].y)*metres>13,ships[i].name+' on '+ships[j].name+' at '+t.toFixed(2))
    })
    before=now
  }
})

for(const {id} of battles.filter(b=>b.sea))test(id+' sails smoothly at 60 pictures a second',async()=>{
  const {default:b}=await import(`./battles/${id}.js`)
  // Battles over hours or days are shown in scenes, see below.
  if(b.sea.scenes)return
  const fleet=fleetOf(b),last=b.phases.length-1,frame=1/1440
  let a,c
  for(let t=0;t<last-.05;t+=frame){
    const now=fleet.at(t)
    if(a)now.forEach((p,i)=>{
      if(!p||!a[i]||!c[i])return
      const name=b.sea.ships[i].name+' at '+t.toFixed(3),spin=(q,r)=>((r.h-q.h)%360+540)%360-180
      assert.ok(Math.hypot(p.x-2*c[i].x+a[i].x,p.y-2*c[i].y+a[i].y)*b.sea.metres<.12,name+' changes speed at once')
      assert.ok(Math.abs(spin(c[i],p))<.8&&Math.abs(spin(c[i],p)-spin(a[i],c[i]))<.05,name+' turns at once')
    })
    a=c;c=now
  }
})

for(const {id} of battles.filter(b=>b.sea))test('the scenes of '+id+' run smoothly and keep the ships apart',async()=>{
  const {default:b}=await import(`./battles/${id}.js`),{ships,scenes,pace,shots,touch=['SPI-NAS']}=b.sea
  if(!scenes)return
  // touch: ships that ran into each other
  const fleet=sceneFleet(b),frame=60/pace,meant=touch
  assert.equal(scenes.length,b.phases.length)
  for(const [t,code] of shots){const i=fleet.index[code];assert.ok(t<=(b.units[i][5]??99)||b.units[i][5]===ships[i].blast,code+' is gone at '+t)}
  scenes.slice(0,-1).forEach(([,,span],k)=>{
    let a,c
    for(let t=k;t<k+.99;t+=frame){
      const now=fleet.at(t)
      now.forEach((p,i)=>{
        if(!p)return
        const name=ships[i].name+' at '+t.toFixed(3)
        for(let j=0;j<i;j++)if(now[j]&&!meant.includes(ships[i].code+'-'+ships[j].code)&&!meant.includes(ships[j].code+'-'+ships[i].code))assert.ok(Math.hypot(p.x-now[j].x,p.y-now[j].y)>60,name+' on '+ships[j].name)
        if(!a?.[i]||!c?.[i])return
        const turn=(q,r)=>((r.h-q.h)%360+540)%360-180,knots=Math.hypot(p.x-c[i].x,p.y-c[i].y)/(frame*span*60)*1.944
        assert.ok(knots<48,name+' makes '+knots)
        assert.ok(Math.hypot(p.x-2*c[i].x+a[i].x,p.y-2*c[i].y+a[i].y)<.5,name+' changes speed at once')
        assert.ok(Math.abs(turn(c[i],p))<2&&Math.abs(turn(c[i],p)-turn(a[i],c[i]))<.35,name+' turns at once')
      })
      a=c;c=now
    }
  })
})

test('Jutland has the ships and losses of the official record',async()=>{
  const {default:b}=await import('./battles/jutland.js'),of=(army,type)=>b.units.filter(u=>u[0]===army&&u[1]===type).length
  assert.deepEqual([0,1].map(a=>[of(a,'Battleship'),of(a,'Battlecruiser')]),[[28,9],[22,5]])
  const sum=k=>b.units.filter(u=>!u[0]).reduce((n,u)=>n+(b.records[u[2]][4]?.[k]||0),0)
  // Defender, Porpoise, Nessus and Moorsom are not shown.
  assert.deepEqual([sum(0),sum(1)],[6097-1-2-7,510-2-2-7-1])
})

test('Trafalgar adds up to the official returns',async()=>{
  const {default:b}=await import('./battles/trafalgar.js')
  const line=army=>b.sea.ships.filter(s=>s.army===army&&s.kind>=64)
  assert.deepEqual([0,1,2].map(a=>line(a).length),[27,18,15])
  assert.equal(line(0).reduce((n,s)=>n+b.records[s.name][2],0),2148)
  const losses=line(0).map(s=>b.records[s.name][4])
  assert.deepEqual([0,1].map(k=>losses.reduce((n,l)=>n+l[k],0)),[449,1241])
  assert.equal(b.sea.ships.filter(s=>s.struck&&s.army).length,17)
})

test('the naval battles add up to the returns in their sources',async()=>{
  const sums={capes:[82,232,0],navarino:[75,196,0],genoa:[68,284,2],hyeres:[11,28,1],cornwallis:[0,12,0],dardanelles:[26,130,13],nile:[218,677,11],copenhagen:[255,688,12],stvincent:[73,227,4],camperdown:[203,622,11],sandomingo:[74,264,5],lissa:[45,145,3],finisterre:[41,162,2],ortegal:[24,111,4],algeciras:[121,252,1],gibraltar:[18,102,1],groix:[31,113,3],audierne:[3,34,0],toryisland:[15,72,4],basqueroads:[13,29,3],maltaconvoy:[1,9,2],guillaumetell:[17,110,1],puloaura:[1,1,0],zealandpoint:[5,48,1],vsevolod:[9,53,1],tamatave:[25,86,1],pirano:[27,99,1],lyngor:[9,35,2],grandport:[105,170,2],constellation:[2,3,1],philadelphia:[0,1,0],guerriere:[23,56,0],macedonian:[43,61,0],java:[48,102,0],chesapeake:[33,50,1],essex:[5,10,1],buceo:[2,1,4],plattsburgh:[57,72,0],penguin:[14,28,0]}
  for(const [id,[killed,wounded,taken]] of Object.entries(sums)){
    const {default:b}=await import(`./battles/${id}.js`)
    const british=b.sea.ships.filter(s=>!s.army).map(s=>b.records[s.name][4]||[0,0])
    assert.deepEqual([0,1].map(k=>british.reduce((n,l)=>n+l[k],0)),[killed,wounded],id)
    const lost=b.sea.ships.filter(s=>s.army&&s.struck!==undefined).length
    assert.ok(Math.abs(lost-taken)<=2,id+' '+lost)
  }
})

test('the First of June has the fleets and losses of the returns, without Audacious',async()=>{
  const {default:b}=await import('./battles/june.js')
  const line=army=>b.sea.ships.filter(s=>s.army===army&&s.kind>=64)
  assert.deepEqual([0,1].map(a=>line(a).length),[25,26])
  const losses=b.sea.ships.filter(s=>!s.army).map(s=>b.records[s.name][4]||[0,0])
  assert.deepEqual([0,1].map(k=>losses.reduce((n,l)=>n+l[k],0)),[284,840])
  assert.equal(line(1).filter(s=>s.struck!==undefined).length,7)
})

test('links lead to their section',()=>{
  for(const [hash,id] of [['','start'],['#history?area=G','history'],['#weimar','history'],['#forster-map','expeditions'],['#maps?region=rugen','maps'],['#research?region=aarhus','research'],['#unknown',null]])assert.equal(sectionOf(hash),id)
})

test('every unit of a land battle has its models in the register',async()=>{
  const models=new Map(landModels.map(s=>[s.id,s])),land=battles.filter(b=>!b.sea)
  assert.deepEqual(Object.keys(unitModels).sort(),land.map(b=>b.id).sort())
  for(const {id} of land){
    const {units}=await loadBattle(id),[armies,own]=unitModels[id],names=units.map(u=>u[2])
    for(const name of Object.keys(own))assert.ok(names.includes(name),`${id}: no unit ${name}`)
    for(const unit of units){
      const ids=modelsOf(id,unit)
      for(const model of ids)assert.ok(models.get(model)?.land.battles.includes(id),`${id}: ${model}`)
      // Guns have their models in guns.js, ships are no units of the register.
      if(!['Artillery','Ships'].includes(unit[1])&&own[unit[2]]!==null)assert.ok(ids.length,`${id}: ${unit[2]} has no model. Add it to src/battles/unitModels.js`)
    }
    const {dress,worn}=dressesOf(id,units,[{}],armies.length)
    assert.ok(worn.flat().every(w=>dress[w]),id)
  }
  for(const id of Object.keys(unitLooks))assert.ok(battlesOf[id],id)
})
test('every battle is tied to its event in History of the World',()=>{
  const folder=new URL('../public/history/',import.meta.url),{pages}=JSON.parse(readFileSync(new URL('manifest.json',folder)))
  const rows=pages.flatMap((_,i)=>JSON.parse(readFileSync(new URL(`index-${i}.json`,folder))))
  const linked=new Set(rows.map(battleOf).filter(Boolean).map(b=>b.id))
  assert.deepEqual([...linked].sort(),battles.map(b=>b.id).sort())
})

test('ships keep their names in German unless the battle translates them',async()=>{
  for(const {id} of battles.filter(b=>b.sea)){
    const {de,sea}=await loadBattle(id)
    for(const {name,label} of sea.ships)for(const text of [name,label])assert.ok(Object.hasOwn(de,text),`${id}: ${text}`)
  }
  const {de}=await loadBattle('jutland')
  assert.equal(de.Defence,'Defence')
  assert.equal(de['HMS Defence'],'HMS Defence')
})
