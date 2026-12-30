// The models of the cars. Each stands in a file of its own, so that only the one that is opened has to be loaded.
export const models={
  datsun220:()=>import('./models/datsun220.js'),
  bluebird510:()=>import('./models/bluebird510.js'),
  patrol60:()=>import('./models/patrol60.js'),
  fairlady240zg:()=>import('./models/fairlady240zg.js'),
  skyline32:()=>import('./models/skyline32.js'),
  figaro:()=>import('./models/figaro.js'),

  benz:()=>import('./models/benz.js'),silverghost:()=>import('./models/silverghost.js'),modelt:()=>import('./models/modelt.js'),bugatti35:()=>import('./models/bugatti35.js'),beetle:()=>import('./models/beetle.js'),sl300:()=>import('./models/sl300.js'),
  ds19:()=>import('./models/ds19.js'),eldorado:()=>import('./models/eldorado.js'),mini:()=>import('./models/mini.js'),etype:()=>import('./models/etype.js'),p911:()=>import('./models/p911.js'),
  cv2:()=>import('./models/cv2.js'),samba:()=>import('./models/samba.js'),gto250:()=>import('./models/gto250.js'),mustang:()=>import('./models/mustang.js'),trabant:()=>import('./models/trabant.js'),
  golf1:()=>import('./models/golf1.js'),fiat500:()=>import('./models/fiat500.js'),miura:()=>import('./models/miura.js'),
  traction:()=>import('./models/traction.js'),ssk:()=>import('./models/ssk.js'),isetta:()=>import('./models/isetta.js')
}
/** The module of a car by its id in the register, such as car-benz. Its build() gives the model for src/planeStage.js. */
export const carOf=id=>models[id.slice(4)]()
