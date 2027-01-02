// The rocket of Tsiolkovsky's equation that visitors put together. The whole rocket weighs 100 tonnes at the start. All stages share the work equally,
// about a tenth of each stage is metal and the rest fuel. Hydrogen is light and needs larger tanks, hence more metal. Real rockets differ, yet the lesson is the same.
export const fuels=[
  {id:'kerosene',speed:3.3,metal:.1,name:['Kerosene and oxygen','Kerosin und Sauerstoff']},
  {id:'hydrogen',speed:4.4,metal:.12,name:['Hydrogen and oxygen','Wasserstoff und Sauerstoff']}
]
export const WEIGHT=100
/** The speed in km/s that a rocket gains in all. payload in tonnes, speed is the one of the jet. */
export function reach({payload,stages,speed,metal}){
  const above=(payload/WEIGHT)**(1/stages)
  return stages*speed*Math.log(1/(above+metal*(1-above)))
}
// What is needed from the ground up, with what gravity and air take away
export const goals=[
  {id:'space',need:2,name:['The edge of space','Der Rand des Weltraums']},
  {id:'orbit',need:9.4,name:['An orbit around the Earth','Eine Bahn um die Erde']},
  {id:'moon',need:12.6,name:['On the way to the Moon','Auf dem Weg zum Mond']}
]
export const reached=speed=>goals.findLast(g=>speed>=g.need)
