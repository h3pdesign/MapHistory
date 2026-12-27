import {wars} from './battles/index.js'

const war=name=>wars.find(war=>war.name===name),civilWar=war('American Civil War')
/** The battles of the start page by period, land and sea together where they are few. The page opens on the one marked first. */
export const startPeriods=[
  {name:['Before 1500','Vor 1500'],tone:war('Naval battles of antiquity').tone,fits:b=>b.year<1500},
  {name:['1500–1789','1500–1789'],tone:war('Thirty Years’ War').tone,fits:b=>b.year>1499&&b.year<1790},
  {name:['Napoleon on land','Napoleon an Land'],tone:war('Napoleonic battles on land').tone,fits:b=>!b.sea&&b.year>1789&&b.year<1816,first:true},
  {name:['At sea 1790–1815','Zur See 1790–1815'],tone:war('Napoleonic battles at sea').tone,fits:b=>b.sea&&b.year>1789&&b.year<1816},
  {name:['American Civil War','Amerikanischer Bürgerkrieg'],tone:civilWar.tone,fits:civilWar.fits},
  {name:['1816–1905','1816–1905'],tone:war('Franco-Prussian War').tone,fits:b=>b.year>1815&&b.year<1906&&!civilWar.fits(b)},
  {name:['World Wars','Weltkriege'],tone:war('Second World War').tone,fits:b=>b.year>1905}
]
