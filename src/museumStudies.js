// Alternate entries must be the same hull. A shared class or reused name
// alone is insufficient. The register supplies each date, fit and sources.
export const histories=[
  ['queen-elizabeth-1915','queen-elizabeth-1941'],['warspite-1916','warspite'],['valiant-1916','valiant'],
  ['chitose','chitose-1944'],['chiyoda-1938','chiyoda'],['hessen','hessen-1937'],
  ['schlesien','schlesien-1936'],['schleswig-holstein','schleswig-holstein-1936'],
  ['courageous','courageous-1928'],['glorious','glorious-1930'],['furious','furious-1925']
]
export const planIds={
  bismarck:'bismarck',iowa:'iowa','admiral-graf-spee':'spee',tirpitz:'tirpitz','graf-zeppelin':'zeppelin',tennessee:'tennessee',
  'san-francisco-1934':'sanfrancisco','west-virginia':'westvirginia',oklahoma:'oklahoma','bunker-hill':'bunkerhill',pennsylvania:'pennsylvania',
  alaska:'alaska',wasp:'wasp','lexington-1927':'lexington','south-dakota':'southdakota',yamashiro:'yamashiro','saratoga-1927':'saratoga',
  indianapolis:'indianapolis',texas:'texas',arizona:'arizona',hood:'hood',yorktown:'yorktown','scharnhorst-1936':'scharnhorst',
  'prinz-eugen':'eugen',mauretania:'mauretania',titanic:'titanic'
}
export async function planFor(id){
  const folder=planIds[id]
  if(!folder)return
  if(folder==='bismarck'){
    const [{draw},{given,water},{holds}]=await Promise.all([import('./shipyard/bismarck/draw.js'),import('./shipyard/bismarck/plan.js'),import('./shipyard/bismarck/yard.js')])
    return {draw,water,holds,length:given.length,origin:-3.3,beam:given.beam,plates:[['belt',...given.belt,water-2,given.armourDeck]]}
  }
  const {draw,ship}=await import(`./shipyard/${folder}/ship.js`)
  return {draw,water:ship.water,holds:ship.holds||[],length:ship.model.L,origin:0,beam:ship.model.B,plates:ship.plates||[],decks:ship.deckPlates||[]}
}

// Spatial checks report possible conflicts. Different survey conventions,
// pedestal heights and historical refits can legitimately produce a warning.
export function auditModel({length,beam,expected=[],mounts=[],weapons=[]}){
  const issues=new Set()
  for(const [i,n] of [length,beam].entries())if(!Number.isFinite(n)||n<=0||expected[i]>0&&Math.abs(n/expected[i]-1)>.05)issues.add('size')
  const seen=[]
  for(const m of mounts){
    if(![m.x,m.y,m.z].every(Number.isFinite)||Math.abs(m.x)>length*.52||(!m.carrier&&Math.abs(m.z)>beam*.61))issues.add('extent')
    const d=m.drum
    // Require both radial and vertical penetration. Separate floors or
    // merely touching drums do not count as collisions.
    if(seen.some(a=>{
      const distance=Math.hypot(a.x-m.x,a.z-m.z)
      if(distance<.06&&Math.abs(a.y-m.y)<.06)return true
      return d&&a.drum&&distance<d.radius+a.drum.radius-.05&&Math.min(m.y,a.y)>Math.max(d.foot,a.drum.foot)+.05
    }))issues.add('overlap')
    seen.push(m)
    if(d&&(d.foot>d.deck+.05||Math.abs(m.z)>d.half+d.radius+.05))issues.add('support')
  }
  const expectedMain=/^(\d+)x[^ ]+ (\d+)t(\d+)/.exec(weapons[0]||'')
  if(expectedMain&&mounts.length){
    const max=Math.max(...mounts.map(m=>m.bore||0))
    if(max&&!mounts.some(m=>!m.bore)&&mounts.filter(m=>m.bore===max).reduce((n,m)=>n+m.barrels,0)!==Number(expectedMain[1]))issues.add('battery')
  }
  return [...issues]
}

// The plans mark compartment extents, not a reconstruction of machinery.
// Keep partial bulkheads and voids separate and omit entries without depth.
export function volumes(p){
  const boxes=[],B=p.beam
  const add=(group,a,b,y,h,z,w)=>{
    if([a,b,y,h,z,w].every(Number.isFinite)&&b>a&&w>0&&h>0)
      boxes.push({group,x:(a+b-p.length)/2-p.origin,y:y+h/2-p.water,z,l:b-a,h,w})
  }
  for(const [name,a,b,y,top,kind,left,right,label] of p.holds){
    const text=[name,kind,label].join(' '),group=/magazine|powder|charge|shell|munition/i.test(text)?2:/engine|boiler|turbine|motor|diesel|generat|machin/i.test(text)?1:0
    const l=left??-B*.35,r=right??B*.35
    add(group,a,b,y,top-y,(r+l)/2,Math.abs(r-l))
  }
  for(const [,a,b,y,top,mm] of p.plates)for(const side of [-1,1])add(3,a,b,y,top-y,side*B*.45,(mm||150)/1000)
  for(const [,a,b,y,mm] of p.decks||[])add(3,a,b,y,mm/1000,0,B*.88)
  return boxes
}
