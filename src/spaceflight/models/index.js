// The models made for the museum of spaceflight, each loaded when its page opens: {group,box,…} of kit.js for src/planeStage.js. All others are borrowed, see borrowed.js.
const files={
  voskhod2:()=>import('./capsules.js').then(m=>m.voskhod),gemini:()=>import('./capsules.js').then(m=>m.gemini),soyuz:()=>import('./capsules.js').then(m=>m.soyuzShip),apollosoyuz:()=>import('./capsules.js').then(m=>m.apolloSoyuz),
  salyut:()=>import('./stations.js').then(m=>m.salyut),skylab:()=>import('./stations.js').then(m=>m.skylab),mir:()=>import('./stations.js').then(m=>m.mir),iss:()=>import('./stations.js').then(m=>m.iss),tiangong:()=>import('./stations.js').then(m=>m.tiangong),
  hubble:()=>import('./probes.js').then(m=>m.hubble),venera:()=>import('./probes.js').then(m=>m.venera),voyager:()=>import('./probes.js').then(m=>m.voyager),philae:()=>import('./probes.js').then(m=>m.philae),curiosity:()=>import('./probes.js').then(m=>m.curiosity),ingenuity:()=>import('./probes.js').then(m=>m.ingenuity),webb:()=>import('./probes.js').then(m=>m.webb),starship:()=>import('./probes.js').then(m=>m.starship)
}
// Models that stand elsewhere on the site too: rockets, craft and rovers of the Moon flights (src/moon/craft.js) and machines of the museum of inventions.
export const borrowed={
  tsiolkovsky:'machine-tsiolkovsky',goddard:'machine-goddard',a4:'machine-a4',shuttle:'machine-shuttle',
  r7:'rocket-r7',saturnv:'rocket-saturnv',falcon9:'rocket-falcon9',sls:'rocket-sls',
  sputnik1:'craft-sputnik1',sputnik2:'craft-sputnik2',explorer1:'craft-explorer1',vostok:'craft-vostok',mercury:'craft-mercury',orion:'craft-orion',
  apollo:'craft-apollo',suit:'rover-walk',rover:'rover-apollorover',lunokhod:'rover-lunokhod'
}
export const modelled=Object.keys(files),shown=[...modelled,...Object.keys(borrowed)]
export async function buildCraft(id){
  if(files[id])return (await files[id]())()
  const own=borrowed[id]
  return own.startsWith('machine-')?(await import('../../inventions/index.js')).buildInvention(own):(await import('./borrowed.js')).borrow(own)
}
