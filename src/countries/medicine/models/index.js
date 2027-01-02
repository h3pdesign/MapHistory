// The models of the museum of medicine, each loaded when its page opens: {…landKit model, look:[angle,height,zoom]} for src/planeStage.js.
// Small things are built several times their size, as the light of the stage is made for larger models. scripts/medicine-pictures.mjs draws the pictures.
const old=()=>import('./old.js'),recent=()=>import('./recent.js')
const files={tools:old,beak:old,pharmacy:old,theatre:old,saws:old,listening:old,inhaler:recent,spray:recent,mould:recent,lung:recent,scanner:recent,pacemaker:recent}
export const modelled=Object.keys(files)
export const buildModel=async id=>(await files[id]())[id]()
