import {seaBattle} from './build.js'

// The format of a ship is described in trafalgar.js.
const ships=`
PEN|0|frigate|HMS Penelope|Capt Blackwood|36|1|3||||yellow1|tow
0 200 790 22; .5 232 712 28; 1 280 640 44; 1.3 306 636 90; 1.55 318 612 20; 1.8 368 560 56; 2.1 400 556 90; 2.35 424 526 20; 2.6 480 470 47; 3 540 416 51; 3.5 590 380 54; 4 640 344 59; 5 702 312 59; 6 748 280 58; 7 836 228 50; 7.6 928 182 70; 7.88 940 180 80; 8 940 180 80
MIN|0|brig|HMS Minorca|Commander Miller|16|0|0||||black|afloat
0 236 760 232; .5 210 780 248; 1 160 790 295; 1.4 168 760 42; 2 240 700 53; 3 380 600 53; 4 480 520 52; 5 560 460 54; 6 630 410 54; 7 700 360 55; 7.88 760 320 56; 8 760 320 56
LIO|0|64|HMS Lion|Capt Dixon|64|8|38||||yellow2|afloat
0 150 730 40; 1 190 700 40; 1.5 268 630 50; 2 390 530 52; 2.5 520 432 54; 2.85 616 366 56; 3 654 340 52; 3.3 712 292 50; 3.55 750 272 80; 3.8 768 272 100; 4 764 262 50; 4.5 774 248 42; 5 784 240 60; 6 832 214 60; 7 872 190 63; 7.88 890 184 60; 8 890 184 60
FOU|0|80|HMS Foudroyant|Capt Berry|80|8|69||ft5.35||yellow2|damaged
0 90 740 40; 1 96 734 40; 1.5 140 712 62; 2 270 640 57; 3 500 480 56; 4 690 360 58; 4.6 780 304 56; 5 828 268 55; 5.25 876 236 56; 5.5 890 226 60; 5.8 890 236 55; 6 890 240 50; 7 912 220 47; 7.88 920 212 50; 8 920 212 50
GUI|1|80|Guillaume Tell|Rear-Admiral Decrès · Capt Saulnier|80|||200|mt2.8 zt2.6 m5.92 z5.96 f6.95|7.92|yellow2|prize
0 160 740 50; 1 310 612 50; 2 460 490 51; 3 670 324 53; 3.5 730 286 59; 4 760 270 70; 5 822 252 68; 6 868 226 59; 7 898 206 56; 7.88 906 200 55; 8 906 200 55`

const fates={
  tow:['Takes possession and tows the prize to Syracuse','Nimmt das Schiff in Besitz und schleppt es nach Syrakus'],
  afloat:['Stays afloat','Bleibt flott'],
  damaged:['Badly damaged, loses her mizen mast at noon','Schwer beschädigt, verliert mittags den Besanmast'],
  prize:['Taken, becomes the British Malta','Erobert, wird zur britischen Malta']
}

export default seaBattle({
  id:'guillaumetell',title:['The capture of Guillaume Tell','Die Eroberung der Guillaume Tell'],colours:['#a81f2d','#2459a8'],
  commands:['Dixon','Decrès'],
  plan:{height:820,drawn:true},
  armies:[['British','Briten'],['French','Franzosen']],
  phases:[
    ['23:00',['Out of Valletta','Aus Valletta hinaus'],['The relief convoy never came, and bread in Valletta will last until June. In a strong south wind and darkness Rear-Admiral Decrès slips out with Guillaume Tell and more than 900 men, many of them sick, to fetch help from Toulon. She is the last French ship of the line left from the battle of the Nile.','Der Geleitzug mit Hilfe kam nie an, das Brot in Valletta reicht noch bis Juni. Bei starkem Südwind und Dunkelheit läuft Konteradmiral Decrès mit der Guillaume Tell und über 900 Menschen aus, darunter viele Kranke, um in Toulon Hilfe zu holen. Sie ist das letzte französische Linienschiff aus der Schlacht am Nil.']],
    ['00:30',['Under her stern','Unter ihrem Heck'],['Blackwood has seen her from the frigate Penelope and sends the brig Minorca to warn the others. Then he catches up, turns under her stern and fires first one broadside and then the other along her decks.','Blackwood hat sie von der Fregatte Penelope aus entdeckt und schickt die Brigg Minorca, um die anderen zu warnen. Dann holt er auf, dreht unter ihrem Heck und feuert erst die eine, dann die andere Breitseite der Länge nach durch die Decks.']],
    ['03:00',['The hunted giant','Der gejagte Riese'],['Decrès may not stop to crush the frigate, or the ships of the line will have him. He answers only with the guns in his stern. Again and again Penelope crosses behind him, until the main and mizen topmasts and the main yard come down.','Decrès darf nicht anhalten, um die Fregatte zu erledigen, sonst holen ihn die Linienschiffe. Er antwortet nur mit den Geschützen im Heck. Immer wieder kreuzt die Penelope hinter ihm, bis Groß- und Kreuzmarsstenge und die Großrah herunterkommen.']],
    ['05:00',['Lion at dawn','Die Lion im Morgengrauen'],['Lion is much smaller. Dixon passes between the two, fires with three balls in every gun, breaks off the enemy’s jib boom and lies across her bows. Twice the French try to board and are driven back.','Die Lion ist viel kleiner. Dixon läuft zwischen beiden hindurch, feuert mit drei Kugeln in jedem Rohr, bricht dem Gegner den Klüverbaum ab und legt sich vor den Bug. Zweimal wollen die Franzosen entern und werden abgewehrt.']],
    ['05:30',['Lion falls back','Die Lion fällt zurück'],['After half an hour Lion can no longer be steered and drops astern. She and Penelope go on firing from there.','Nach einer halben Stunde lässt sich die Lion nicht mehr steuern und bleibt zurück. Von dort feuern sie und die Penelope weiter.']],
    ['06:00',['Berry hails','Berry ruft herüber'],['Foudroyant, as large as her opponent, comes up at full speed. Berry calls on Decrès to surrender and fires. The French answer costs him his fore topmast. He carries too much sail and shoots ahead.','Die Foudroyant, so groß wie der Gegner, kommt mit voller Fahrt heran. Berry fordert Decrès zur Übergabe auf und feuert. Die französische Antwort kostet ihn die Vormarsstenge. Er führt zu viele Segel und schießt vorbei.']],
    ['06:30',['Two masts fall','Zwei Masten fallen'],['The main and mizen masts of Guillaume Tell go over the side. Three ships now fire into her.','Groß- und Besanmast der Guillaume Tell gehen über Bord. Drei Schiffe feuern jetzt auf sie.']],
    ['08:00',['A hulk','Ein Rumpf ohne Masten'],['The foremast falls as well. The ship rolls so hard in the gale that the lower gun ports must be closed. The wreckage covers most of the other guns.','Auch der Fockmast fällt. Das Schiff rollt im Sturm so stark, dass die unteren Stückpforten geschlossen werden müssen. Trümmer bedecken die meisten übrigen Geschütze.']],
    ['08:20',['The flag comes down','Die Flagge wird eingeholt'],['After almost eight hours Decrès, wounded like his captain, gives up. Neither Foudroyant nor Lion can still lower a boat or tow, so the frigate that began the fight takes the prize. Decrès later becomes Napoleon’s minister of the navy.','Nach fast acht Stunden gibt Decrès auf, verwundet wie sein Kapitän. Weder Foudroyant noch Lion können noch in Besitz nehmen oder schleppen, also übernimmt die Fregatte, die den Kampf begonnen hat, die Beute. Decrès wird später Napoleons Marineminister.']]
  ],
  ships,fates,grapples:[],
  guns:`1.1 2.95 PEN GUI;1.15 2.9 GUI PEN;2.95 3.95 LIO GUI;2.95 3.95 GUI LIO;3 4.9 PEN GUI;4 5 LIO GUI;4.95 5.4 FOU GUI;4.95 5.45 GUI FOU;5.6 7.85 FOU GUI;5.6 7.7 GUI FOU;5 7.8 LIO GUI;5.2 7.4 GUI LIO;5 7.8 PEN GUI`,
  fights:[[1,2.9,400,545,['Penelope alone','Die Penelope allein'],'PEN GUI'],[2.95,4.2,735,282,['Lion across her bows','Die Lion vor dem Bug'],'LIO GUI PEN'],[4.95,7.9,868,230,['Three against one','Drei gegen einen'],'FOU LIO PEN GUI']],
  sea:{
    printed:0,keep:[[0,0,1200,820]],
    metres:10,wind:180,swell:180,ensigns:['white','french'],jack:'oldJack',nations:[0,1],approach:[-1,0],lanterns:true,
    // The young moon has set by midnight.
    moon:[[0,5,299],[.5,0,306],[1,-10,312],[8,-6,50]],
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,-14,336,.5,1.9,.7],[1,-14,10,.5,1.9,.7],[2,-14,55,.5,2,.7],[3,-9,77,.5,2,.7],[4,-4,82,.5,2,.6],[5,2,86,.45,2,.6],[6,8,90,.4,2,.5],[7,26,105,.4,1.9,.4],[8,29,108,.4,1.8,.4]],
    shots:[[0,'GUI',420,330,9],[1,'PEN',400,300,9],[2,'GUI',400,190,9],[3,'GUI',420,330,9],[4,'GUI',440,20,9],[5,'GUI',420,200,9],[6,'GUI',420,160,9],[7,'GUI',420,340,9],[8,'GUI',460,150,9]],
    views:[[['Whole battle','Ganze Schlacht'],[600,450],5600,30,28],['GUI'],['PEN'],['LIO'],['FOU']]
  },
  totals:[[['British','Briten'],['2 ships of the line, a frigate and a brig','2 Linienschiffe, eine Fregatte und eine Brigg'],['17 killed and 110 wounded, no ship lost','17 Tote und 110 Verwundete, kein Schiff verloren']],
    [['French','Franzosen'],['1 ship of the line','1 Linienschiff'],['More than 200 killed and wounded, ship taken','Über 200 Tote und Verwundete, Schiff erobert']]],
  notes:[
    ['Times, damage and the side on which each ship lay follow Clowes. The chase covered many miles from Valletta towards Cape Passaro; on this map its way is shortened. The courses are reconstructed.','Zeiten, Schäden und die Seite, auf der jedes Schiff lag, folgen Clowes. Die Jagd ging viele Meilen von Valletta Richtung Kap Passero; auf dieser Karte ist der Weg verkürzt. Die Kurse sind rekonstruiert.'],
    ['Alexander and two small vessels of the blockade took no part and are left out. French losses are given differently: “more than 200” or “half her people”.','Die Alexander und zwei kleine Schiffe der Blockade griffen nicht ein und fehlen. Die französischen Verluste werden verschieden angegeben: „über 200“ oder „die Hälfte der Besatzung“.'],
    ['The night is shown lighter than it was. 3D ships are typical of their rate, the colours of their sides are assumed.','Die Nacht ist heller gezeigt, als sie war. Die 3D-Schiffe sind typisch für ihre Größe, die Farben der Bordwände angenommen.']
  ],
  links:[['Clowes, The Royal Navy, vol. 4','https://archive.org/details/royalnavyhistory04clowuoft'],['Action of 31 March 1800','https://en.wikipedia.org/wiki/Action_of_31_March_1800']]
})
