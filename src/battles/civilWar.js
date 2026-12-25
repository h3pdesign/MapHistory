// What the battles of the American Civil War share: sides, colours, map credit and short forms for the troops.
import {battle} from './build.js'
export const U=0,C=1
export const brigade=name=>[`${name}’s brigade`,`Brigade ${name}`]
export const division=name=>[`${name}’s division`,`Division ${name}`]
export const corps=(roman,name)=>[`${roman} Corps${name?` (${name})`:''}`,`${roman}. Korps${name?` (${name})`:''}`]
export const guns=name=>[`${name}’s guns`,`Geschütze ${name}`]
export const cavalry=name=>[`${name}’s cavalry`,`Kavallerie ${name}`]
// One row per formation: code, name, leader, way as 'phase x y, phase x y' and, where known, loss, strength, scope or until.
const kind=type=>(army,rows)=>rows.map(([code,name,leader,way,more])=>({army,type,code,name,leader,path:way.split(',').map(p=>p.trim().split(' ').map(Number)),...more}))
export const infantry=kind('Infantry'),horse=kind('Cavalry'),artillery=kind('Artillery')
const maps={
  1879:['Library of Congress, Geography and Map Division, Military maps, 1879','Library of Congress, Geography and Map Division, Military Maps, 1879'],
  1883:['Library of Congress, Geography and Map Division, Military maps of the United States, 1883','Library of Congress, Geography and Map Division, Military Maps of the United States, 1883'],
  1892:['Library of Congress, Geography and Map Division, Atlas of the battlefield of Chickamauga, 1892','Library of Congress, Geography and Map Division, Atlas des Schlachtfelds von Chickamauga, 1892']
}
const addresses={1879:'https://www.loc.gov/item/2009581123/',1883:'https://www.loc.gov/item/2009581117/',1892:'https://www.loc.gov/item/99447314/'}
export const leaders=volume=>[`Battles and Leaders of the Civil War, ${['I','II','III','IV'][volume-1]} (1887–88)`,`https://archive.org/details/${['battlesleadersof01johnuoft','battlesleadersof02johnuoft','battlesleadersof03johnuoft','battlesleadersof04cent'][volume-1]}`]
export const parks=id=>[`National Park Service, ${id.toUpperCase()}`,`https://www.nps.gov/civilwar/search-battles-detail.htm?battleCode=${id}`]
export const civilWar=({map,plan,units,...rest})=>battle({
  colours:['#1f4f91','#a33a2c'],armies:[['Union','Union'],['Confederate','Konföderierte']],
  plan:{scan:2700,alt:['Survey map of the battlefield by army engineers','Karte des Schlachtfelds, von Ingenieuren der Armee vermessen'],source:[maps[map],addresses[map]],...plan},
  units:units.flat(),...rest
})
