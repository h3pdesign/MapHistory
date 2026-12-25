import {seaBattle} from './build.js'
import ground from './eckernforde-ground.js'

// The format of a ship is described in trafalgar.js.
const ships=`
CHR|0|84|Christian VIII|Capt Paludan|84|||||8|chequer|christian
0 985 640 90; .3 985 640 90; .6 930 640 270; 1 800 625 268; 1.6 590 612 262; 1.9 470 616 262; 2.05 440 622 290; 2.3 432 628 330; 3 432 628 330; 3.4 434 626 60; 4 434 626 80; 6.6 434 626 80; 6.85 430 632 40; 7.1 406 642 310; 7.35 380 654 350; 7.5 374 658 40; 9 374 658 42; 10 374 658 42
GEF|0|greatfrigate|Gefion|Capt Meyer|48|||||7|white1|gefion
0 1045 600 90; .35 1045 600 90; .7 980 590 270; 1.1 850 565 266; 1.7 640 530 262; 2 540 520 262; 2.15 515 522 290; 2.35 508 526 325; 2.9 508 526 325; 3.15 510 525 40; 3.4 512 524 85; 10 512 524 85
GEI|0|jamestown|Geiser||6|||||||geiser
0 1010 700 90; .5 1010 700 90; .9 960 690 280; 1.4 820 640 285; 2 680 590 280; 3 660 580 280; 3.3 590 548 275; 3.5 556 530 270; 3.7 554 528 240; 3.9 575 545 130; 4.4 720 620 110; 5 850 660 100; 8 852 660 100; 8.6 1000 640 80; 9 1140 600 75; 9.2 1185 590 75; 10 1188 589 75
HEK|0|jamestown|Hekla||6|||||||hekla
0 1065 660 90; .5 1065 660 90; 1 1000 650 275; 1.6 850 610 275; 2.1 720 560 280; 3 700 555 280; 3.6 620 580 250; 3.9 540 612 260; 4.1 505 620 250; 4.3 515 640 130; 4.8 660 690 100; 5.3 820 720 95; 8 822 720 95; 8.6 980 680 78; 9 1120 640 75; 9.2 1160 632 75; 10 1163 631 75
TRA|0|schooner|Boat with soldiers 1~Boot mit Soldaten 1||||||||merchant|boats
0 1100 700 90; .6 1100 700 90; 1.1 1040 710 270; 2 900 720 270; 8 900 721 90; 8.6 1020 700 80; 9 1120 675 78; 9.2 1150 670 78; 10 1153 669 78
TRB|0|schooner|Boat with soldiers 2~Boot mit Soldaten 2||||||||merchant|boats
0 1120 740 90; .6 1120 740 90; 1.1 1060 750 270; 2 925 760 270; 8 925 761 90; 8.6 1030 745 80; 9 1125 715 76; 9.2 1155 709 78; 10 1158 708 78
TRC|0|schooner|Boat with soldiers 3~Boot mit Soldaten 3||||||||merchant|boats
0 1130 670 90; .6 1130 670 90; 1.1 1080 675 270; 2 950 690 270; 8 950 691 90; 8.6 1060 665 78; 9 1150 645 78; 9.2 1180 640 78; 10 1182 640 78
NOB|1|fort|North battery~Nordschanze|Capt Jungmann|6||||||black|north
0 690 352 200; 10 690 352 200
SUB|1|fort|South battery~Südschanze|NCO Preußer|4||||||black|south
0 330 708 60; 10 330 708 60
NAS|1|fort|Nassau battery~Nassauische Batterie|Capt Müller|6||||||black|nassau
4.6 293 560 95; 10 293 560 95`

const fates={
  christian:['Runs aground, burns and blows up at about eight in the evening. Preußer, who is helping to save the wounded, dies with many others','Läuft auf Grund, brennt und fliegt gegen acht Uhr abends in die Luft. Preußer, der beim Bergen der Verwundeten hilft, stirbt mit vielen anderen'],
  gefion:['Surrenders. Sails as the Eckernförde in the first German navy and later under her old name in the Prussian one','Ergibt sich. Fährt als Eckernförde in der ersten deutschen Flotte und später unter altem Namen in der preußischen'],
  geiser:['Tries to tow the Gefion out. The line is shot away and the engine hit','Will die Gefion hinausschleppen. Die Leine wird zerschossen, die Maschine getroffen'],
  hekla:['Comes to the help of the big ship, loses her rudder and withdraws','Kommt dem großen Schiff zu Hilfe, verliert ihr Ruder und zieht sich zurück'],
  boats:['Soldiers for a landing that never takes place','Soldaten für eine Landung, zu der es nie kommt'],
  north:['Two heavy shell guns and four smaller ones. Nearly silenced in the morning','Zwei schwere Bombenkanonen und vier kleinere Geschütze. Am Vormittag fast zum Schweigen gebracht'],
  south:['Four 18-pounders on the beach. Fires red-hot shot in the afternoon','Vier Achtzehnpfünder am Strand. Schießt am Nachmittag mit glühenden Kugeln'],
  nassau:['Six field guns from Nassau, brought up during the day','Sechs Feldgeschütze aus Nassau, im Laufe des Tages herangeführt']
}

export default seaBattle({
  id:'eckernforde',title:['Battle of Eckernförde','Gefecht bei Eckernförde'],colours:['#a81f2d','#2459a8'],
  commands:['Paludan','Jungmann'],
  plan:{height:900,drawn:true,coast:true},
  armies:[['Danes','Dänen'],['Schleswig-Holsteiners and Germans','Schleswig-Holsteiner und Deutsche']],
  phases:[
    [['4 April 18:00','4. April 18:00'],['A diversion','Eine Ablenkung'],['The war over Schleswig and Holstein starts again in April 1849. A Danish squadron is to frighten the enemy in the bay of Eckernförde and draw troops away from the north. A ship of the line, a frigate, two steamers and three boats with soldiers anchor off the bay.','Im April 1849 geht der Krieg um Schleswig und Holstein weiter. Ein dänisches Geschwader soll den Gegner in der Eckernförder Bucht erschrecken und Truppen aus dem Norden abziehen. Ein Linienschiff, eine Fregatte, zwei Dampfer und drei Boote mit Soldaten ankern vor der Bucht.']],
    [['5 April 07:00','5. April 07:00'],['Before the wind','Vor dem Wind'],['A fresh east wind carries the ships in. It will not carry them out again. Two small earthworks with ten guns, served by men with a few months of training, guard the bay.','Ein frischer Ostwind trägt die Schiffe hinein. Hinaus trägt er sie nicht. Zwei kleine Schanzen mit zehn Geschützen bewachen die Bucht, bedient von Leuten mit wenigen Monaten Ausbildung.']],
    ['08:00',['Over a hundred guns against ten','Über hundert Geschütze gegen zehn'],['Christian VIII and Gefion anchor between the batteries and open fire. The north battery is soon nearly silent. Sand and earth swallow most of the balls.','Christian VIII. und Gefion ankern zwischen den Schanzen und eröffnen das Feuer. Die Nordschanze schweigt bald fast ganz. Die meisten Kugeln verschluckt der Sand.']],
    ['08:45',['The wind turns the ships','Der Wind dreht die Schiffe'],['The anchors do not hold the broadsides against the wind. Gefion swings until her stern points at the south battery. Its four guns shoot through the whole length of the ship, and she can hardly answer.','Die Anker halten die Breitseiten nicht gegen den Wind. Die Gefion schwingt herum, bis ihr Heck auf die Südschanze zeigt. Deren vier Geschütze schießen der Länge nach durch das Schiff, und sie kann kaum antworten.']],
    ['10:30',['The steamers fail','Die Dampfer scheitern'],['Geiser makes fast to the Gefion. A ball cuts the line, another hits the engine. Hekla is called and loses her rudder. Both withdraw. The big ships are caught.','Die Geiser nimmt die Gefion in Schlepp. Eine Kugel zerreißt die Leine, eine andere trifft die Maschine. Die Hekla wird gerufen und verliert ihr Ruder. Beide ziehen sich zurück. Die großen Schiffe sitzen in der Falle.']],
    ['13:00',['A white flag','Eine weiße Fahne'],['Paludan offers to stop firing and threatens to burn the town if he is not allowed to leave. The gunners on shore use the pause to mend their earthworks, bring up shot and six field guns from Nassau, and heat the furnace.','Paludan bietet an, das Feuer einzustellen, und droht, die Stadt in Brand zu schießen, wenn man ihn nicht ziehen lässt. An Land nutzt man die Pause: Die Schanzen werden ausgebessert, Kugeln und sechs Feldgeschütze aus Nassau herangeschafft, der Glühofen wird geheizt.']],
    ['16:30',['Red-hot shot','Glühende Kugeln'],['The answer is no, and all three batteries open fire. Red-hot balls bury themselves in the timbers of the Christian VIII.','Die Antwort ist Nein, und alle drei Batterien eröffnen das Feuer. Glühende Kugeln bohren sich in die Planken der Christian VIII.']],
    ['17:30',['Gefion strikes','Die Gefion streicht die Flagge'],['Gefion can fight no longer and lowers her flag. Christian VIII sets sail to get away. After some two hundred metres she is aground, with her stern to the south battery and fire in her hold.','Die Gefion kann nicht mehr kämpfen und holt ihre Flagge ein. Christian VIII. setzt Segel, um zu entkommen. Nach etwa zweihundert Metern sitzt sie fest, das Heck zur Südschanze und Feuer im Raum.']],
    ['18:15',['The men are brought ashore','Die Besatzung wird an Land gebracht'],['The ship of the line gives up too. Preußer, the commander of the south battery, goes on board to hurry the rescue. Boats bring hundreds ashore, the wounded wait below.','Auch das Linienschiff gibt auf. Preußer, der die Südschanze befehligt, geht an Bord, um die Rettung zu beschleunigen. Boote bringen Hunderte an Land, unten warten die Verwundeten.']],
    ['20:00',['The powder','Das Pulver'],['Christian VIII blows up. Burning wreckage falls over the bay and the beach. Preußer and many of the wounded are dead.','Christian VIII. fliegt in die Luft. Brennende Trümmer fallen auf Bucht und Strand. Preußer und viele Verwundete sind tot.']],
    [['6 April','6. April'],['A town celebrates','Eine Stadt feiert'],['Two sailing ships have lost against a handful of guns on the shore. All Germany celebrates, and the captured Gefion joins its new navy. The war itself is lost two years later, and Schleswig stays Danish until 1864.','Zwei Segelschiffe haben gegen eine Handvoll Geschütze am Ufer verloren. Ganz Deutschland feiert, und die erbeutete Gefion kommt in seine neue Flotte. Den Krieg selbst verlieren die Schleswig-Holsteiner bis 1851, und Schleswig bleibt bis 1864 dänisch.']]
  ],
  ships,fates,grapples:[],since:{NAS:4.6},types:{jamestown:'Steamer'},
  fire:{CHR:[6.7,9]},blast:{CHR:9},
  guns:`1.7 2.9 NOB CHR;1.9 2.9 CHR NOB;2 2.9 GEF NOB;2.1 3 NOB GEF;2.05 4.8 SUB CHR;2.3 4.7 CHR SUB;2.4 4.8 SUB GEF;2.3 3 GEF SUB;3.3 4.2 NOB GEF;3.45 3.75 SUB GEI;2.9 3.4 GEI NOB;4 4.3 SUB HEK;3 3.8 HEK SUB;6 6.95 SUB GEF;6 6.95 NAS GEF;6 7 NOB GEF;6.1 7.9 SUB CHR;6.1 7.8 NAS CHR;6.05 6.9 GEF NAS;6.05 7.6 CHR SUB;6.1 7.4 CHR NAS`,
  fights:[[2,4.8,450,600,['Ships against earthworks','Schiffe gegen Schanzen'],'CHR GEF NOB SUB'],[3.3,4.3,530,570,['The steamers try to tow','Die Dampfer wollen schleppen'],'GEI HEK GEF CHR SUB'],[6,8,420,600,['The last hours','Die letzten Stunden'],'CHR GEF SUB NAS NOB']],
  sea:{
    printed:0,keep:[[0,0,1200,900]],
    metres:3.5,wind:90,swell:80,ensigns:['danish','holstein'],jack:'danish',nations:[0,0],anchored:true,moon:false,ground,
    // Eckernförde with the church of St Nicholas
    towns:[{at:[[215,300],[262,292],[288,318],[288,400],[240,410],[205,360]],step:30,spires:[[250,350,30]]}],
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,6,270,.55,.35,.4],[.5,8,90,.55,.4,.4],[1,14,97,.5,.45,.35],[2,22,110,.5,.5,.3],[3,28,121,.5,.5,.3],[4,39,151,.5,.5,.3],[5,41,198,.5,.45,.3],[6,21,251,.5,.4,.3],[7,12,264,.5,.4,.35],[8,5,273,.5,.4,.4],[9,-9,294,.5,.4,.4],[9.4,-12,320,.5,.4,.4],[10,18,105,.4,.3,.3]],
    shots:[[0,'CHR',330,210,10],[1,'CHR',330,40,10],[2,'CHR',330,40,12],[3,'GEF',300,280,11],[4,'HEK',300,60,11],[5,'CHR',300,120,12],[6,'SUB',330,230,11],[7,'GEF',280,60,12],[8,'CHR',300,230,11],[8.9,'SUB',520,230,11],[9,'SUB',520,230,11],[10,'GEF',300,120,11]],
    views:[[['The bay','Die Bucht'],[500,560],3000,60,26],['CHR'],['GEF'],['SUB'],['NOB'],['GEI'],['NAS']]
  },
  totals:[[['Danes','Dänen'],['1 ship of the line, 1 frigate, 2 steamers with 144 guns, and 3 boats with soldiers. All shown','1 Linienschiff, 1 Fregatte, 2 Dampfer mit 144 Geschützen und 3 Boote mit Soldaten. Alle gezeigt'],['About 105 killed, 60 wounded and more than 900 prisoners, both sailing warships','Rund 105 Tote, 60 Verwundete und über 900 Gefangene, beide Segelkriegsschiffe']],
    [['Schleswig-Holsteiners and Germans','Schleswig-Holsteiner und Deutsche'],['10 guns in two earthworks, later 6 field guns','10 Geschütze in zwei Schanzen, später 6 Feldgeschütze'],['4 killed and 14 to 18 wounded','4 Tote und 14 bis 18 Verwundete']]],
  notes:[
    ['Course and times follow the Gesellschaft für Schleswig-Holsteinische Geschichte, the Danish account of Fredericias Historie and the pages on the two batteries of archiv.sh. The times differ by up to an hour. Losses after Anderson and the German accounts.','Verlauf und Zeiten folgen der Gesellschaft für Schleswig-Holsteinische Geschichte, der dänischen Darstellung von Fredericias Historie und den Seiten über die beiden Schanzen bei archiv.sh. Die Zeiten weichen bis zu einer Stunde ab. Verluste nach Anderson und den deutschen Darstellungen.'],
    ['The anchorages are worked out from the distances in the reports and are not exact. The first night the ships lay further out, off Noer. The place of the field guns is assumed. The shore is today’s, and the lakes behind the town are smaller than they were.','Die Ankerplätze sind aus den Entfernungen in den Berichten erschlossen und nicht genau. In der ersten Nacht lagen die Schiffe weiter draußen, vor Noer. Der Platz der Feldgeschütze ist angenommen. Das Ufer ist das heutige, und die Gewässer hinter der Stadt waren größer.'],
    ['In 3D the steamers are typical paddle steamers, the frigate and the ship of the line typical ships of their size, not portraits. The batteries look like stone forts, but were low walls of earth.','In 3D sind die Dampfer typische Raddampfer, Fregatte und Linienschiff typische Schiffe ihrer Größe, keine Porträts. Die Batterien sehen aus wie steinerne Forts, waren aber niedrige Erdwälle.']
  ],
  links:[['Geschichte S-H, Gefecht von Eckernförde (in German)','https://geschichte-s-h.de/sh-von-a-bis-z/g/gefecht-von-eckernfoerde/'],['Fredericias Historie, Eckernförde 1849 (in Danish)','https://www.fredericiashistorie.dk/html/fredericia/artikler/egernfoerde.html'],['archiv.sh, Nordbatterie Eckernförde','https://archiv.sh/sammlung/nordbatterie-eckernforde'],['Anderson, Naval Wars in the Baltic','https://archive.org/details/navalwarsinbalti00andeuoft']]
})
