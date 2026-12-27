import {surveyed} from './survey.js'
import {ASHLAR,BRICK,SLATE} from './kit.js'

export const castle=surveyed({
  id:'neuschwanstein',name:['Neuschwanstein Castle','Schloss Neuschwanstein'],place:['Germany','Deutschland'],spot:[10.74985,47.55756],zero:965,survey:125,themes:[['g',['History of Germany','Geschichte Deutschlands']]],
  look:{wall:['#dcd8cc',ASHLAR],roof:['#626a72',SLATE],trim:'#cfc9b9',windows:{kind:'round',wide:1.05,high:2.2,every:3.6,story:4.6,pair:true},paint:(x,y,z)=>x>27&&z<-2?['#9c6a57',BRICK]:null,parts:[
    [-60,22,{name:['Neuschwanstein','Neuschwanstein'],text:['Brick walls behind a skin of pale limestone. The Palas in the west holds the Throne Hall and, above it, the Singers’ Hall. The gatehouse in the east is red brick.','Backsteinmauern hinter einer Schale aus hellem Kalkstein. Der Palas im Westen birgt den Thronsaal und darüber den Sängersaal. Der Torbau im Osten ist aus rotem Backstein.']}]
  ]},
  stages:[[2025,['Today','Heute'],['The castle as it was left in 1892, simpler than planned: a keep with a chapel was never built.','Das Schloss, wie es 1892 blieb, einfacher als geplant: Ein Bergfried mit Kapelle wurde nie gebaut.']]],
  home:[[-18,14,6],165,17,190],
  sights:[[['From the Marienbrücke','Von der Marienbrücke'],[-30,16,8],190,12,190],[['Gatehouse','Torbau'],[32,6,-14],70,16,80],[['Palas','Palas'],[-66,28,20],250,14,130],[['Upper courtyard','Oberer Hof'],[-20,4,2],70,48,95],[['From above','Von oben'],[-20,0,5],20,55,230]],
  story:[['Ludwig II of Bavaria wanted a castle in the style of the old German knights, with rooms full of the legends that Wagner had set to music. Up to 8 metres of rock were cleared, and the foundation stone was laid on 5 September 1869. The gatehouse was ready at the end of 1873; the king lived there while the Palas rose.','Ludwig II. von Bayern wünschte sich eine Burg im Stil der alten deutschen Ritter, mit Räumen voller Sagen, die Wagner vertont hatte. Bis zu 8 Meter Fels wurden abgetragen, am 5. September 1869 wurde der Grundstein gelegt. Der Torbau war Ende 1873 fertig, der König wohnte dort, während der Palas wuchs.'],
    ['The Middle Ages are a surface here. The foundations are of cement, the Throne Hall hangs in an iron frame. The Palas was topped out on 29 January 1880. The king died in June 1886; the Bower and the Square Tower were finished in a simpler form by 1892.','Das Mittelalter ist hier nur Oberfläche. Die Fundamente sind aus Zement, der Thronsaal hängt in einem Eisengerüst. Am 29. Januar 1880 war Richtfest für den Palas. Der König starb im Juni 1886, Kemenate und Viereckturm wurden bis 1892 vereinfacht fertiggestellt.']],
  sources:[['Bavarian Palace Administration: building history','https://www.neuschwanstein.de/deutsch/schloss/bauges.htm']]
})
