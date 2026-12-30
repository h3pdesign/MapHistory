import {technicalId,engineId} from './inventions/catalogue.js'
import {battles} from './battles/index.js'
import {navalFacts} from './navalPlaneData.js'
import {morePlanes} from './planes/more/data.js'
import {planes} from './planeData.js'
import {craft as early,craftPicture} from './aviationData.js'
import {warPlanePicture,warPlanes} from './warPlaneData.js'
import {engines} from './engines/list.js'
import {specials} from './shipSpecials.js'
import {cityLink} from './links.js'
import {cities,craft,navalPlanes,rockets} from './modelsData.js'

const airNations={B:['Britain','Großbritannien'],A:['United States','Vereinigte Staaten'],D:['Germany','Deutschland']}
const airGroups={early:['One of the first Zeppelins','Einer der ersten Zeppeline'],airline:['Airship of the first airline','Luftschiff der ersten Fluglinie'],war:['Airship of the First World War','Luftschiff des Ersten Weltkriegs'],ocean:['Airship across the oceans','Luftschiff über die Ozeane'],others:['Airship of another builder','Luftschiff eines anderen Erbauers'],today:['Airship of today','Luftschiff von heute']}

/** All models as {group,name,year,picture,link,about}, for src/models.js. known has the words of the ships register, land its tanks, guns, units and weapons (landModels of src/land/register.js), which Apple TV does not have, cars those of src/cars/data.js, trains those of src/trains/data.js, castles those of src/castles/index.js. kinds are the tiles that stand for the many ships of a type. */
export function modelList({ships,airships,missions,machines,known,land=[],cars=[],trains=[],castles=[]}){
  const first=test=>missions.filter(test).sort((a,b)=>a.a.localeCompare(b.a))[0],flown=(m,space,model)=>({year:+m.a.slice(0,4),mission:'#moon?mission='+m.id,link:'#models?space='+space,space,model})
  const fame=s=>(specials[s.id]?4:0)+(s.t?0:1)
  const kinds=Object.entries(known.kinds).map(([id,[en,de]])=>{
    const of=ships.filter(s=>s.k===id),best=of.toSorted((a,b)=>fame(b)-fame(a))[0]
    return best&&{group:'ships',name:[en,de],count:of.length,picture:`./ships/models/${best.p}.webp`,link:'#ships?type='+id}
  }).filter(Boolean)
  const list=[
    ...ships.map(s=>({group:'ships',name:s.n,year:s.y,picture:`./ships/models/${s.p}.webp`,link:'#ships?ship='+s.id,about:known.kinds[s.k].slice(2),land:known.countries[s.c],b:s.b})),
    ...Object.entries(specials).map(([id,s])=>({group:'detail',name:s.title,year:ships.find(x=>x.id===id)?.y,picture:s.cover||s.feature.picture,link:'#ships?special='+id})),
    ...land.map(s=>({group:{tank:'tanks',cannon:'cannons',greek:'ancient',roman:'ancient',ancient:'ancient',torpedo:'ordnance',mine:'ordnance',bomb:'ordnance',rocket:'ordnance',shell:'ordnance'}[s.k]||'units',name:s.n,year:s.y,picture:`./army/models/${s.id}.webp`,link:'#ships?ship='+s.id,about:s.type,land:known.countries[s.c],b:s.b})),
    ...planes.map(p=>({group:'planes',name:[p.name],year:p.since,picture:`./bombing/planes/${p.id}.webp`,link:'#history?area=ĉ&raids='+p.id,about:p.role,land:airNations[p.side]})),
    ...warPlanes.map(p=>({group:'planes',name:[p.name],year:p.since,picture:warPlanePicture(p.id),link:'#ships?ship=air-'+p.id,about:p.role,land:airNations[p.side]})),
    ...early.map(p=>({group:'planes',name:p.german?[p.name,p.german]:[p.name],year:p.year,picture:craftPicture(p.id),link:'#history?area=ă&aviation='+p.id,about:p.role})),
    ...morePlanes.map(p=>({group:'planes',name:[p.name].flat(),year:p.since,picture:`./models/plane-${p.id}.webp`,link:'#ships?ship=air-'+p.id,about:p.role,land:known.countries[p.c]})),
    ...navalPlanes.map(([id,name,about,land,battle])=>({group:'planes',name,year:navalFacts[id].since,picture:`./models/plane-${id}.webp`,link:'#ships?ship=air-'+id,about,land:known.countries[land],where:battle?battles.find(b=>b.id===battle)?.name:undefined})),
    ...airships.map(s=>({group:'airships',name:s.n[0]===s.no?s.n:s.n.map(n=>`${n} (${s.no})`),year:+s.a.slice(0,4),picture:`./zeppelins/ships/${s.id}.webp`,link:'#zeppelins?ship='+s.id,about:airGroups[s.g]})),
    ...cars.map(s=>({group:'cars',name:s.n,year:s.y,picture:s.picture,link:'#ships?ship='+s.id,about:s.type,land:known.countries[s.c]})),
    ...trains.map(s=>({group:'trains',name:s.n,year:s.y,picture:s.picture,link:'#ships?ship='+s.id,about:s.type,land:known.countries[s.c]})),
    ...rockets.map(([id,name,about])=>({group:'rockets',name,about,picture:`./models/rocket-${id}.webp`,...flown(first(m=>m.rocket===id),'rocket-'+id,{rocket:id})})),
    ...craft.map(([id,name,about])=>({group:'craft',name,about,picture:`./models/craft-${id}.webp`,...flown(first(m=>m.craft===id.replace(/^rover-/,'')),'craft-'+id,{craft:id})})),
    ...engines.map(({id,names,year,kind})=>({group:'machines',name:names,year,picture:'./inventions/models/'+engineId(id)+'.webp',link:'#history?specials='+id,about:kind})),
    ...machines.flatMap(([id,,en,de,,,rows])=>rows.map(([year,,file,,...names])=>({group:'machines',name:names.slice(0,2),year,picture:'./inventions/models/'+technicalId(file)+'.webp',link:'#history?specials='+file,about:[en,de]}))),
    ...castles.map(c=>({group:'castles',name:c.name,year:c.years[0],picture:c.picture,link:c.link,about:c.about,land:c.place})),
    ...cities.map(([id,name,about])=>({group:'cities',name,about,picture:`./models/city-${id}.webp`,link:cityLink(id)})),
    ...battles.map(b=>({group:'battles',name:b.name,year:b.year,picture:`./battles/${b.id}-thumb.webp`,link:`#${b.id}-3d`,about:b.sea?['Sea battle','Seeschlacht']:['Battlefield','Schlachtfeld'],land:b.place}))
  ]
  return {kinds,list}
}
