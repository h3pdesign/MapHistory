// The models of the cars. Each stands in a file of its own, so that only the one that is opened has to be loaded.
export const models={
  benz:()=>import('./models/benz.js'),modelt:()=>import('./models/modelt.js'),bugatti35:()=>import('./models/bugatti35.js'),beetle:()=>import('./models/beetle.js'),sl300:()=>import('./models/sl300.js'),
  ds19:()=>import('./models/ds19.js'),eldorado:()=>import('./models/eldorado.js'),mini:()=>import('./models/mini.js'),etype:()=>import('./models/etype.js'),p911:()=>import('./models/p911.js')
}
/** The module of a car by its id in the register, such as car-benz. Its build() gives the model for src/planeStage.js. */
export const carOf=id=>models[id.slice(4)]()
