// The models of the homes, each loaded when its page opens. Every one is {…landKit model, look:[angle,height,zoom]} for src/planeStage.js.
const files={
  catalhoyuk:()=>import('./catalhoyuk.js'),egypt:()=>import('./egypt.js'),athens:()=>import('./athens.js'),rome:()=>import('./rome.js'),
  haithabu:()=>import('./haithabu.js'),kaifeng:()=>import('./kaifeng.js'),england:()=>import('./england.js'),tenochtitlan:()=>import('./tenochtitlan.js'),
  edo:()=>import('./edo.js'),birmingham:()=>import('./birmingham.js'),berlin:()=>import('./berlin.js'),flat1960:()=>import('./flat1960.js')
}
export const modelled=Object.keys(files)
export const buildHome=async(id,bare)=>(await files[id]()).default(bare)
