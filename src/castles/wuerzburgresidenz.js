import {surveyed} from './survey.js'
import {ASHLAR} from './kit.js'

export const castle=surveyed({
  id:'wuerzburgresidenz',name:['Würzburg Residence','Würzburger Residenz'],place:['Germany','Deutschland'],spot:[9.9387,49.79262],zero:181,survey:190,reach:170,
  look:{wall:['#cdb68e',ASHLAR],trim:'#dccda8',eaves:.6,windows:{kind:'round',wide:1.4,high:2.9,every:3.9,story:5.6,from:1.3},chimneys:false,parts:[
    [0,60,{name:['South wing with the court church','Südflügel mit der Hofkirche'],text:['The church hides behind the same windows as the rooms of the bishop.','Die Kirche versteckt sich hinter denselben Fenstern wie die Wohnräume des Bischofs.']}],
    [30,-90,{name:['North wing','Nordflügel'],text:['Guest rooms of the prince-bishops, burned out in 1945.','Gästeräume der Fürstbischöfe, 1945 ausgebrannt.']}],
    [-100,60,{dormers:{every:6},name:['Side building on the square','Seitenbau am Platz'],text:['Today an inn.','Heute Gaststätte.']}]
  ]},
  stages:[[2025,['Today','Heute'],['The palace as it was rebuilt after the fire of 1945.','Der Palast, wie er nach dem Brand von 1945 wieder aufgebaut wurde.']]],
  home:[[5,8,-15],240,24,260],
  sights:[[['Court of honour','Ehrenhof'],[10,8,-20],285,14,170],[['Garden front','Gartenfront'],[30,8,-20],105,14,200],[['Court garden','Hofgarten'],[10,2,60],190,30,220],[['From above','Von oben'],[0,0,0],180,60,360]],
  story:[['Lothar Franz’s nephew Johann Philipp Franz of Schönborn gave the order in 1720, and the young Balthasar Neumann, once a gunfounder, led the works until 1744. Architects from Vienna, Mainz and Paris sent advice; Neumann made one building of it.','Johann Philipp Franz von Schönborn gab 1720 den Auftrag, und der junge Balthasar Neumann, einst Geschützgießer, leitete den Bau bis 1744. Baumeister aus Wien, Mainz und Paris schickten Ratschläge, Neumann machte daraus ein Ganzes.'],
    ['Neumann roofed the staircase with a single vault without a pillar, and Tiepolo painted the four continents on it in 1752. On 16 March 1945 almost the whole palace burned out. The vault held, and the restoration lasted until 1987.','Neumann überspannte das Treppenhaus mit einem einzigen Gewölbe ohne Pfeiler, und Tiepolo malte 1752 die vier Erdteile darauf. Am 16. März 1945 brannte fast der ganze Palast aus. Das Gewölbe hielt, die Wiederherstellung dauerte bis 1987.']],
  sources:[['Atlas of Reconstruction: Residence','https://hdbg.eu/wiederaufbau/gebaeude/detail/residenz/607']]
})
