import {surveyed} from './survey.js'
import {PLAIN,PLASTER,SLATE,TILES} from './kit.js'

export const castle=surveyed({
  id:'linderhof',name:['Linderhof Palace','Schloss Linderhof'],place:['Germany','Deutschland'],spot:[10.96076,47.57162],zero:951,survey:90,park:40,
  look:{wall:['#e9e4d6',PLASTER],roof:['#7f8583',SLATE],trim:'#f4efe2',eaves:.7,windows:{kind:'round',wide:1.25,high:2.6,every:2.7,story:4.7,from:1},chimneys:false,finial:0,parts:[
    [0,0,{name:['Palace','Schloss'],text:['Only 30 by 27 metres. It began as a hunting lodge of timber that was cased in stone in 1874. The largest room is the bedroom of the king.','Nur 30 mal 27 Meter groß. Es begann als hölzernes Jagdhaus und wurde 1874 mit Stein ummantelt. Der größte Raum ist das Schlafzimmer des Königs.']}],
    [66,24,{windows:{story:9},roof:['#7d4a3a',TILES],name:['Chapel of Saint Anne','Kapelle St. Anna'],text:['The oldest building in the park, from 1684.','Das älteste Gebäude im Park, von 1684.']}]
  ]},
  // The fountain in the basin before the palace.
  more(k,ground,p){const y=ground(0,46);k.using({ink:'#e8eef0',kind:PLAIN,loose:true},()=>{k.cone(0,46,.2,.3,y,y+18,8);k.cone(0,46,.3,.05,y+18,y+21,8)});k.using({ink:'#c9a24a',kind:PLAIN,loose:true},()=>k.cone(0,46,1.6,.3,y-.3,y+1.6,9))},
  stages:[[2025,['Today','Heute'],['The palace in its park below the mountains. The fountain in front of it needs no pump: the water falls from the slope.','Das Schloss in seinem Park unter den Bergen. Die Fontäne davor braucht keine Pumpe, das Wasser kommt vom Hang.']]],
  home:[[0,4,12],176,24,88],
  sights:[[['Garden front','Gartenseite'],[0,4,14],180,9,70],[['Water parterre','Wasserparterre'],[0,2,45],150,26,120],[['Cascade','Kaskade'],[0,6,-50],195,16,150],[['From above','Von oben'],[0,0,10],180,52,260]],
  story:[['In 1869 Ludwig II had the forester’s cottage of his father turned into a small house for himself. Georg Dollmann added a wing in 1870, then a second one and a bedroom. In 1874 the cottage was moved 200 metres away and the timber palace got its walls of stone.','1869 ließ Ludwig II. das Försterhäuschen seines Vaters für sich umbauen. Georg Dollmann fügte 1870 einen Flügel an, dann einen zweiten und ein Schlafzimmer. 1874 wurde das Häuschen 200 Meter weit versetzt und das hölzerne Schloss mit Stein ummantelt.'],
    ['It is the only one of his palaces that the king lived to use for years. Carl von Effner laid out the park in 1874, with terraces and a cascade like those of Italy and France. A larger bedroom, begun in 1885, was still a building site when he died.','Es ist das einzige seiner Schlösser, das der König jahrelang bewohnte. Carl von Effner entwarf 1874 den Park, mit Terrassen und einer Kaskade wie in Italien und Frankreich. Ein größeres Schlafzimmer, 1885 begonnen, war bei seinem Tod noch Baustelle.']],
  sources:[['Bavarian Palace Administration: how Linderhof grew','https://www.schlosslinderhof.de/deutsch/schloss/entsteh.htm'],['Historical Lexicon of Bavaria','https://www.historisches-lexikon-bayerns.de/Lexikon/Schloss_Linderhof']]
})
