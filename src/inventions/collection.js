const steam=new Set('hero papin savery newcomen watt-condenser cugnot watt-rotary trevithick clermont rocket corliss compound laval parsons'.split(' '))
const diesel=new Set('diesel-1893 diesel-1897 selandia sulzer injection-pump packard flying-hamburger common-rail'.split(' '))
export async function collection(id){
  const name=id.slice(id.indexOf('-')+1)
  if(id.startsWith('study-')){
    const draw=/^us\d+$/.test(name)?(await import('./patentModels.js')).patentModel:(await import('./studies.js')).studyModel
    return {draw:k=>draw(name,k),look:[-23,14,1],motion:['Run the model','Modell starten']}
  }
  const motion=['Run the model','Modell starten'],look=[-26,15,1]
  if(steam.has(name)){
    const {steamModel}=await import('./steamModels.js')
    return {draw:k=>steamModel(name,k),look,motion}
  }
  if(diesel.has(name)){
    const {dieselModel}=await import('./dieselModels.js')
    return {draw:k=>dieselModel(name,k),look:[name==='diesel-1897'?30:-18,12,1],motion}
  }
  if(name.endsWith('-engine')||name==='pyreolophore'){
    const {workingModel}=await import('./workingModels.js')
    return {draw:k=>workingModel(name,k),look,motion}
  }
  const {rocketModel,rocketLook}=await import('./rocketModels.js')
  return {draw:k=>rocketModel(name,k),look:rocketLook(name)}
}
