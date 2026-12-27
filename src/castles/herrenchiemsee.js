import {surveyed} from './survey.js'
import {ASHLAR,PLAIN,SLATE} from './kit.js'

export const castle=surveyed({
  id:'herrenchiemsee',name:['Herrenchiemsee New Palace','Neues Schloss Herrenchiemsee'],place:['Germany','Deutschland'],spot:[12.40221,47.86045],zero:534,survey:170,park:80,
  look:{wall:['#e2d7bd',ASHLAR],trim:'#efe7d2',eaves:.8,windows:{kind:'round',wide:1.7,high:3.4,every:4,story:6.2,from:1.2},chimneys:false,finial:0,parts:[
    [0,-45,{battle:{thick:.3,breast:1.15,high:.5,merlon:.7,gap:2.6},flat:['#8d9391',SLATE],name:['New Palace','Neues Schloss'],text:['The garden front copies that of Versailles. Behind its 17 upper windows lies the Hall of Mirrors. Of 70 rooms, 20 were finished.','Die Gartenfront wiederholt die von Versailles. Hinter den oberen Fenstern liegt die Spiegelgalerie. Von 70 Räumen wurden 20 fertig.']}]
  ]},
  more(k,ground,p){for(const z of [-28,28]){const x=-118,y=ground(x,z);k.using({ink:'#d8cdb4',kind:PLAIN,loose:true},()=>{k.cone(x,z,5,3.4,y-.5,y+1.6,14);k.cone(x,z,2.2,1.2,y+1.6,y+4.4,12)});k.using({ink:'#e8eef0',kind:PLAIN,loose:true},()=>k.cone(x,z,.2,.05,y+4,y+11,8))}},
  stages:[[2025,['Today','Heute'],['The palace on the island Herreninsel. The side wings of the plan are missing.','Das Schloss auf der Herreninsel. Die Seitenflügel des Plans fehlen.']]],
  home:[[-10,8,0],235,17,240],
  sights:[[['Garden front','Gartenfront'],[-46,8,0],270,8,170],[['Fountains','Brunnen'],[-110,0,0],250,28,230],[['Court','Hof'],[10,8,0],90,30,150],[['From above','Von oben'],[-30,0,0],180,58,360]],
  story:[['Ludwig II bought the island in 1873, when timber dealers wanted to fell its forest. He admired Louis XIV and wanted a temple of kingship, not a home. Georg Dollmann went through thirteen stages of planning before the foundation stone was laid in 1878.','Ludwig II. kaufte die Insel 1873, als Holzhändler ihren Wald schlagen wollten. Er verehrte Ludwig XIV. und wollte einen Tempel des Königtums, keine Wohnung. Georg Dollmann durchlief dreizehn Planungen, ehe 1878 der Bau begann.'],
    ['The state bedroom and the Hall of Mirrors outdo those of Versailles, and next to them a staircase still stands in bare brick. The king spent only days here in 1885. After his death in 1886 the works stopped, and unfinished parts were pulled down later.','Paradeschlafzimmer und Spiegelgalerie übertreffen die von Versailles, gleich daneben steht ein Treppenhaus in rohem Backstein. Der König verbrachte 1885 nur wenige Tage hier. Nach seinem Tod 1886 ruhte der Bau, unfertige Teile wurden später abgetragen.']],
  sources:[['Bavarian Palace Administration: New Palace','https://www.herrenchiemsee.de/deutsch/n_schloss/index.htm']]
})
