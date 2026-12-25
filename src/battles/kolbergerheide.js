import {seaBattle} from './build.js'
import {duels,squadrons} from './squadrons.js'
import ground,{shoals} from './kolbergerheide-ground.js'

// The format of a ship is described in trafalgar.js. The ways of the ships stand below, by fleet.
const ships=`
PAT|0|50|Patientia|Admiral Jørgen Wind|48|||42 killed and wounded~42 Tote und Verwundete|mt2.5||oak|wind
OLD|0|50|Oldenborg||42||||||oak|afloat
STM|0|frigate|Stormar|Capt Henrik Mund|32||||||oak|relief
FID|0|frigate|Fides||28||||||oak|afloat
SVN|0|frigate|Svan||26||||||oak|afloat
LAM|0|brig|Lam||16||||||oak|afloat
LIN|0|50|Lindorm|Vice-Admiral Grabow|38||||||oak|afloat
TLO|0|50|Tre Løver||46||||||oak|afloat
KRF|0|frigate|Kronet Fisk||20||||||oak|afloat
SBJ|0|brig|Sorte Bjørn||14||||||oak|afloat
TRE|0|50|Trefoldighed|King Christian IV~König Christian IV.|48||||ft3.2||oak|king
NOR|0|frigate|Norske Løve||30||||||oak|afloat
TVL|0|frigate|Tvende Løver||22||||||oak|afloat
SOR|0|frigate|Sorte Rytter||24||||||oak|afloat
PEL|0|50|Pelikan||36||||||oak|pelikan
GRU|0|frigate|Graa Ulv||30||||||oak|afloat
NEP|0|frigate|Neptunus||28||||||oak|afloat
SOP|0|50|Sancta Sophia|Admiral Pros Mund|40|||70 killed and wounded~70 Tote und Verwundete|||oak|mund
TKR|0|frigate|Tre Kroner||30||||||oak|afloat
DEL|0|frigate|Delmenhorst||28||||||oak|afloat
NEL|0|frigate|Nelleblad||24||||mt4.5||oak|nelleblad
MKT|0|brig|Markat||16||||||oak|afloat
SCE|1|56|Scepter|Admiral Klas Fleming|58||||mt2.45||oakBlue|fleming
DRA|1|50|Drake||40||||||oakBlue|afloat
GOT|1|50|Göteborg||36||||||oakBlue|afloat
RAF|1|50|Rafael||36||||||oakBlue|afloat
REG|1|frigate|Regina||34||||||oakBlue|afloat
LEO|1|50|Leopard||36||||||oakBlue|afloat
JUP|1|frigate|Jupiter||34||||||oakBlue|afloat
SMA|1|frigate|Smålands Lejon||32||||||oakBlue|afloat
KAT|1|frigate|Katta||22||||||oakBlue|katta
KRO|1|68|Krona|Admiral Ulfsparre|68||||||oakBlue|afloat
NYC|1|frigate|Nyckel||34||||||oakBlue|afloat
STO|1|frigate|Stockholm||34||||||oakBlue|afloat
SAM|1|frigate|Samson||32||||||oakBlue|afloat
GAR|1|72|Göta Ark|Admiral Bjelkenstjerna|72||||||oakBlue|afloat
SVA|1|frigate|Svärd||32||||||oakBlue|afloat
MAR|1|frigate|Mars||30||||||oakBlue|afloat
AND|1|frigate|Andromeda||26||||||oakBlue|afloat
JAG|1|frigate|Jägare||26||||||oakBlue|afloat`

const fates={
  afloat:['Stays afloat. Neither fleet loses a ship','Bleibt flott. Keine der Flotten verliert ein Schiff'],
  wind:['Bears the brunt of the attack and has to leave the line for repairs. Jørgen Wind is mortally wounded','Trägt die Hauptlast des Angriffs und muss die Linie für Reparaturen verlassen. Jørgen Wind wird tödlich verwundet'],
  relief:['Comes to the help of the Patientia','Kommt der Patientia zu Hilfe'],
  king:['Attacked by four Swedish ships. The king is hit in the head by splinters, loses an eye and stays on deck','Von vier schwedischen Schiffen angegriffen. Splitter treffen den König am Kopf, er verliert ein Auge und bleibt an Deck'],
  mund:['Takes the place of the Patientia and has the heaviest losses of the day','Nimmt den Platz der Patientia ein und hat die höchsten Verluste des Tages'],
  pelikan:['Helps the Nelleblad to throw back the boarders','Hilft der Nelleblad, die Enterer abzuwehren'],
  nelleblad:['Fights off the Katta, which tries to board her','Wehrt die Katta ab, die sie entern will'],
  katta:['Tries to board the Nelleblad and is driven off','Versucht die Nelleblad zu entern und wird abgewiesen'],
  fleming:['Has to haul off for repairs after a few lucky shots, then leads a second attack','Muss nach einigen Glückstreffern für Reparaturen abdrehen, führt dann einen zweiten Angriff']
}

const danes='PAT OLD STM FID SVN LAM LIN TLO KRF SBJ TRE NOR TVL SOR PEL GRU NEP SOP TKR DEL NEL MKT',swedes='SCE DRA GOT RAF REG LEO JUP SMA KAT KRO NYC STO SAM GAR SVA MAR AND JAG'
const paths=squadrons([
  [danes,'0 880 190 235; 1 690 400 205; 2 640 640 225; 3 470 680 285; 4 380 520 20; 4.6 440 390 45; 5.2 590 300 70; 5.8 710 270 85; 6 722 270 88',12.5],
  [swedes,'0 922 600 200; .5 893 720 228; 1 780 778 255',12],
  [swedes,'1.38 742 742 55 -12; 1.65 752 712 45 -12; 1.95 690 690 225 12'],
  [swedes,'2.1 662 684 225; 3 480 722 280; 4 338 590 0; 4.6 362 430 20; 5.2 465 308 45',12],
  [swedes,'5.45 495 282 45 12; 5.7 490 280 225 -12; 6 440 325 225 -12']
],`
PAT 2.2 4.8 2.6 540 625 260; 3 470 610 290; 3.6 420 540 335; 4.2 450 450 30; 4.7 505 385 45
SCE 2.2 5.9 2.6 590 760 250; 3 520 780 270; 3.6 410 740 320; 4.1 345 655 5; 4.6 366 528 15; 5.1 410 408 28; 5.5 446 344 25; 5.75 446 326 290
KAT 3.5 6 3.6 490 714 285; 4 474 694 292; 4.3 463 679 298; 4.45 434 652 317; 4.6 410 620 331; 4.9 380 545 0; 5.3 400 440 25; 5.7 425 370 50; 6 400 385 225`)

export default seaBattle({
  old:true,paths,
  id:'kolbergerheide',title:['Battle of Kolberger Heide','Seeschlacht auf der Kolberger Heide'],colours:['#a81f2d','#2459a8'],
  commands:['Christian IV','Fleming'],
  plan:{height:900,drawn:true},
  armies:[['Danes and Norwegians','Dänen und Norweger'],['Swedes','Schweden']],
  phases:[
    ['12:00',['Round Fehmarn','Um Fehmarn herum'],['It is 11 July 1644, 1 July by the calendar of the time. Sweden has occupied Jutland, and its fleet lies off Fehmarn. King Christian IV, 67 years old, comes with 40 ships to destroy it. Fleming weighs anchor and leads his 34 south, between the island and a shoal. The Danes follow in haste and in a long, loose line.','Es ist der 11. Juli 1644, nach damaligem Kalender der 1. Juli. Schweden hält Jütland besetzt, seine Flotte liegt vor Fehmarn. König Christian IV., 67 Jahre alt, kommt mit 40 Schiffen, um sie zu vernichten. Fleming lichtet die Anker und führt seine 34 nach Süden, zwischen der Insel und einer Untiefe hindurch. Die Dänen folgen hastig in einer langen, lockeren Reihe.']],
    ['13:00',['Fleming turns on the van','Fleming wendet sich gegen die Spitze'],['The wind has gone round to the south-east, and the Swedes have it. Fleming lets all his ships bear away and turn together. They pass the head of the Danish line at long range, then turn again to come closer.','Der Wind hat auf Südost gedreht, und die Schweden stehen in Luv. Fleming lässt alle Schiffe gleichzeitig abfallen und wenden. Sie laufen auf weite Entfernung an der Spitze der dänischen Linie vorbei, dann drehen sie noch einmal, um näher heranzukommen.']],
    ['14:00',['The Patientia alone','Die Patientia allein'],['Fleming’s Scepter attacks the leading ship, the Patientia. Admiral Jørgen Wind is mortally wounded. A few hits force Fleming out of the line, but others take his place. Pros Mund in the Sancta Sophia and his kinsman Henrik in the Stormar come up and relieve Wind’s ship.','Flemings Scepter greift das vorderste Schiff an, die Patientia. Admiral Jørgen Wind wird tödlich verwundet. Einige Treffer zwingen Fleming aus der Linie, doch andere nehmen seinen Platz ein. Pros Mund mit der Sancta Sophia und Henrik Mund mit der Stormar kommen heran und entlasten Winds Schiff.']],
    ['15:30',['The king is hit','Der König wird getroffen'],['Four Swedish ships fall on the Trefoldighed. Splinters strike the king in the head and cost him an eye. He goes on giving orders from the deck. The scene later becomes the first line of the Danish royal anthem: King Christian stood by the lofty mast.','Vier schwedische Schiffe stürzen sich auf die Trefoldighed. Splitter treffen den König am Kopf und kosten ihn ein Auge. Er gibt weiter Befehle vom Deck aus. Die Szene wird später zur ersten Zeile der dänischen Königshymne: König Christian stand am hohen Mast.']],
    ['17:30',['A second attack','Ein zweiter Angriff'],['The wind keeps veering and both fleets turn with it. Fleming is back, orders a general attack and goes for the Danish rear. Few of his captains follow. The Katta tries to board the Nelleblad and is thrown back with the help of the Pelikan.','Der Wind dreht weiter, und beide Flotten drehen mit. Fleming ist zurück, befiehlt den allgemeinen Angriff und hält auf die dänische Nachhut zu. Wenige seiner Kapitäne folgen. Die Katta will die Nelleblad entern und wird mit Hilfe der Pelikan abgewiesen.']],
    ['21:30',['Night','Nacht'],['The Danes anchor near Fehmarn. Fleming finds himself close to Lolland and stands back towards the German coast. No ship is lost. 37 men are dead on the Danish side and 32 on the Swedish, and both call it a victory.','Die Dänen ankern bei Fehmarn. Fleming steht dicht vor Lolland und läuft zur deutschen Küste zurück. Kein Schiff ist verloren. 37 Tote gibt es auf dänischer, 32 auf schwedischer Seite, und beide sprechen von einem Sieg.']],
    [['The following weeks','Die folgenden Wochen'],['Locked into the fjord','In der Förde eingeschlossen'],['The Swedes go into the Kiel Fjord for repairs, and the Danes shut them in. A shot from a battery on the shore kills Fleming. On a night in August his successor Wrangel slips out all the same. The Danish admiral on guard, Peder Galt, pays for it with his head.','Die Schweden laufen zur Reparatur in die Kieler Förde ein, und die Dänen sperren sie ein. Ein Schuss einer Strandbatterie tötet Fleming. In einer Augustnacht entkommt sein Nachfolger Wrangel trotzdem. Den dänischen Admiral Peder Galt, der Wache hielt, kostet das den Kopf.']]
  ],
  ships,fates,
  grapples:[[4.32,4.6,'KAT','NEL',-15,2,0]],
  guns:duels([1.5,1.9,'PAT-SCE PAT-DRA OLD-GOT OLD-RAF STM-REG'],[2.05,2.45,'PAT-SCE'],[2.1,2.9,'PAT-DRA OLD-GOT STM-RAF FID-REG SVN-LEO LAM-JUP LIN-SMA TLO-KAT'],[2.4,3.3,'SOP-DRA STM-GOT TRE-KRO TRE-NYC TRE-SMA TRE-KAT NOR-STO'],[3.2,3.9,'OLD-DRA LIN-LEO TLO-JUP TRE-KRO NOR-NYC PEL-STO GRU-SAM NEP-GAR SOP-GAR TKR-SVA DEL-MAR'],[4.05,4.6,'TRE-SCE SOP-SCE NOR-GOT OLD-DRA NEL-KAT PEL-KAT DEL-RAF MKT-REG']),
  fights:[[1.45,1.95,690,640,['Passing the head of the line','Vorbei an der Spitze der Linie'],'PAT SCE DRA'],[2.05,2.95,600,680,['The Patientia under fire','Die Patientia unter Feuer'],'PAT SCE SOP STM'],[2.95,3.8,470,680,['Four against the king','Vier gegen den König'],'TRE KRO NYC SMA'],[4.1,4.6,380,610,['Boarders on the Nelleblad','Enterer auf der Nelleblad'],'NEL KAT PEL SCE']],
  sea:{
    printed:0,keep:[[0,0,1200,900]],
    metres:12,wind:112,winds:[[0,112],[1,135],[2,140],[3,200],[4,250],[5,290]],swell:120,ensigns:['danish','sweden'],jack:'danish',nations:[0,0],flags:{PAT:'danish',LIN:'danish',SOP:'danish'},approach:[-1,1.4],moon:false,ground,shoals,
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,57,170,.35,.8,.3],[1,57,195,.35,.8,.3],[2,52,222,.35,.7,.35],[3,41,246,.4,.6,.35],[4,24,273,.45,.6,.35],[5,-4,313,.45,.6,.4],[5.4,-6,317,.45,.6,.4],[6,30,95,.3,.4,.3]],
    shots:[[0,[830,430],4600,215,18],[1,'PAT',520,40,10],[2,'PAT',400,200,9],[3,'TRE',380,230,9],[4,'NEL',360,60,10],[5,'TRE',460,240,9],[6,'SCE',520,60,10]],
    views:[[['Whole battle','Ganze Schlacht'],[620,560],7600,180,28],['TRE'],['PAT'],['SOP'],['NEL'],['SCE'],['KRO'],['GAR']]
  },
  totals:[[['Danes and Norwegians','Dänen und Norweger'],['40 ships with about 927 guns; 22 shown','40 Schiffe mit etwa 927 Geschützen; 22 gezeigt'],['37 killed, 170 wounded. No ship lost','37 Tote, 170 Verwundete. Kein Schiff verloren']],
    [['Swedes','Schweden'],['34 ships with 1,018 guns; 18 shown','34 Schiffe mit 1.018 Geschützen; 18 gezeigt'],['32 killed, 69 wounded. No ship lost','32 Tote, 69 Verwundete. Kein Schiff verloren']]],
  strengthNote:['Guns after Anderson, who calls the lists uncertain.','Geschütze nach Anderson, der die Listen unsicher nennt.'],
  notes:[
    ['Course of the battle, lists and losses follow R. C. Anderson, Naval Wars in the Baltic, who weighs the Danish study by Bruun against the Swedish one by Munthe. The hours after 13:00 are estimates, except for 21:30. The map shows the 40 largest and best known of 74 ships.','Verlauf, Listen und Verluste folgen R. C. Anderson, Naval Wars in the Baltic, der die dänische Untersuchung von Bruun gegen die schwedische von Munthe abwägt. Die Uhrzeiten nach 13 Uhr sind geschätzt, außer 21:30. Die Karte zeigt die 40 größten und bekanntesten von 74 Schiffen.'],
    ['The courses, the order within the lines and falling masts are reconstructed. The place of the shoal west of Petersdorf is only roughly known. Coast and lagoons of Fehmarn are those of today. In truth the fleets drifted further apart and nearer to Lolland than this map can show.','Kurse, Reihenfolge in den Linien und fallende Masten sind rekonstruiert. Die Lage der Untiefe westlich von Petersdorf ist nur ungefähr bekannt. Küste und Strandseen von Fehmarn sind die heutigen. In Wirklichkeit lagen die Flotten weiter auseinander und kamen näher an Lolland heran, als diese Karte zeigen kann.'],
    ['The 3D ships are typical of the 17th century, not portraits.','Die 3D-Schiffe sind typisch für das 17. Jahrhundert, keine Porträts.']
  ],
  links:[['Anderson, Naval Wars in the Baltic','https://archive.org/details/navalwarsinbalti00andeuoft']]
})
