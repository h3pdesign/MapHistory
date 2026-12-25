import {seaBattle} from './build.js'

// The format of a ship is described in trafalgar.js. Within each fleet the ships stand in the order of their line, from
// the van to the rear. Their ways follow from their places in it, see course() below.
const ships=`
WUT|2|64|Wapen van Utrecht|Capt Decker|64||||mt4.4||oakGreen|sank
WAL|2|50|Wapen van Alkmaar|Capt Calf|50||||||oakGreen|escaped
THO|2|60|Tholen|Capt Calis|60||||m4.6 z4.7||oakGreen|hastings
WVR|2|80|West-Vriesland|Vice-Admiral van Callenburgh|82||||||oakGreen|escaped
PRM|2|90|Prinses Maria|Rear-Admiral Schey|92||||||oakGreen|escaped
CAS|2|50|Castricum|Capt Kuijper|50||||||oakGreen|escaped
AGA|2|50|Agatha|Capt van der Zaan|50||||||oakGreen|escaped
STA|2|62|Stad en Landen|Capt Taelman|62||||ft4.5||oakGreen|escaped
MEN|2|72|Maagd van Enkhuizen|Capt van der Poel|72||||f4.3 mt4.5||oakGreen|hastings
NHO|2|50|Noord-Holland (46)|Capt Swaen|46||||||oakGreen|escaped
MDO|2|68|Maagd van Dordrecht|Capt Pieterson|68||||||oakGreen|escaped
HOL|2|74|Hollandia|Lieutenant-Admiral Evertsen|74||||mt4.8||oakGreen|escaped
VEL|2|68|Veluwe|Rear-Admiral van Brakel|68||||||oakGreen|brakel
PUT|2|50|Provincie van Utrecht|Capt van Convent|50||||||oakGreen|escaped
MAA|2|64|Maas|Capt Snellen|64||||zt4.2||oakGreen|escaped
VRI|2|68|Vriesland|Capt van der Goes|68||||b4.75 f4.5 m4.4 z4.6|6.4|oakGreen|taken
ELS|2|50|Elswout|Capt Noortheij|50||||m4.5||oakGreen|hastings
REI|2|74|Reigersberg|Capt van Zijll|74||||||oakGreen|escaped
GEK|2|62|Gekroonde Burg|Vice-Admiral van de Putte|62||||f4.6 mt4.4||oakGreen|crowned
NKW|2|72|Noord-Holland (72)|Rear-Admiral Dick|72||||m4.55 z4.7||oakGreen|dick
VEE|2|60|Veere|Capt Mosselman|60||||||oakGreen|escaped
COT|2|50|Cortgene|Capt den Boer|50||||||oakGreen|escaped
PLY|0|60|Plymouth|Capt Carter|60||||||oak|escaped
DEP|0|50|Deptford|Capt Kerr|50||||||oak|escaped
ELI|0|70|Elizabeth|Capt Mitchell|70||||||oak|escaped
SAN|0|90|Sandwich|Vice-Admiral Ashby|90||||||oak|escaped
EXP|0|70|Expedition|Capt Clements|70||||||oak|escaped
WAR|0|70|Warspite|Capt Fairborne|70||||||oak|escaped
WOO|0|54|Woolwich|Capt Gother|54||||||oak|escaped
LIO|0|60|Lion|Capt Torpley|60||||||oak|escaped
RUP|0|66|Rupert|Capt Pomeroy|66||||||oak|escaped
ALB|0|90|Albemarle|Capt Wheler|90||||||oak|escaped
GRA|0|70|Grafton|Capt Duke of Grafton|70||||||oak|escaped
SOV|0|100|Royal Sovereign|Capt Neville · Admiral Torrington|100||||||oak|escaped
WIN|0|90|Windsor Castle|Capt Churchill|90||||||oak|escaped
LEN|0|70|Lenox|Capt Granville|70||||||oak|escaped
STI|0|70|Stirling Castle|Capt Hastings|70||||||oak|escaped
YOR|0|60|York|Capt Hopsonn|60||||||oak|escaped
SUF|0|70|Suffolk|Capt Cornewall|70||||||oak|escaped
HAM|0|70|Hampton Court|Capt Layton|70||||||oak|escaped
DUC|0|90|Duchess|Capt Gillam · Rear-Admiral Rooke|90||||||oak|escaped
HOP|0|70|Hope|Capt Byng|70||||||oak|escaped
RES|0|70|Restoration|Capt Botham|70||||||oak|escaped
ANN|0|70|Anne|Capt Tyrrell|70||||f4.3 m4.1 z4.2||oak|anne
BON|0|50|Bonaventure|Capt Hubbard|48||||||oak|escaped
EDG|0|64|Edgar|Capt Jennifer|64||||||oak|escaped
EXE|0|70|Exeter|Capt Mees|70||||||oak|escaped
BRE|0|70|Breda|Capt Tennant|70||||||oak|escaped
STN|0|98|St Andrew|Capt Dorrell|96||||||oak|escaped
COR|0|90|Coronation|Capt Munden · Vice-Admiral Delavall|90||||||oak|escaped
ROY|0|90|Royal Katherine|Capt Aylmer|82||||||oak|escaped
CAM|0|70|Cambridge|Capt Foulks|70||||||oak|escaped
BER|0|70|Berwick|Capt Martin|70||||||oak|escaped
SWA|0|50|Swallow|Capt Walters|48||||||oak|escaped
DEF|0|64|Defiance|Capt Graydon|64||||||oak|escaped
CAP|0|70|Captain|Capt Jones|70||||||oak|escaped
FIE|1|68|Fier|Capt de Relingues|68||||||oakBlue|won
FOR|1|62|Fort|Capt de La Harteloire|62||||||oakBlue|won
MAU|1|50|Maure|Capt de La Galissonnière|52||||||oakBlue|won
ECL|1|64|Éclatant|Capt de Septèmes|64||||||oakBlue|won
CNQ|1|70|Conquérant|Vice-Admiral de Villette-Mursay|70||||||oakBlue|won
COU|1|62|Courtisan|Capt de Pointis|62||||||oakBlue|won
IND|1|50|Indien|Capt de Roussel|50||||||oakBlue|won
TRI|1|62|Trident|Capt de Riberette|62||||||oakBlue|won
HAR|1|56|Hardi|Capt Des Gouttes|58||||||oakBlue|won
SAI|1|56|Saint-Louis|Capt de La Roque-Persin|56||||||oakBlue|won
EXC|1|56|Excellent|Capt de Montbron|56||||||oakBlue|won
POM|1|74|Pompeux|Capt d’Aligre|74||||||oakBlue|won
DAU|1|112|Dauphin Royal|Vice-Admiral de Châteaurenault|110||||||oakBlue|won
ARD|1|62|Ardent|Capt d’Infreville|62||||||oakBlue|won
BOX|1|50|Bon|Capt Digoin du Palais|52||||||oakBlue|won
FEN|1|50|Fendant|Capt de La Vigerie|52||||||oakBlue|won
COA|1|60|Courageux|Capt de Sévigné|60||||||oakBlue|won
COO|1|56|Couronne|Rear-Admiral de Langeron|58||||||oakBlue|won
FER|1|54|Ferme|Capt de Vaudricourt|54||||||oakBlue|won
TEM|1|50|Téméraire|Capt du Rivau-Huet|52||||||oakBlue|won
BRU|1|50|Brusque|Capt de Ricoux|50||||||oakBlue|won
ARR|1|54|Arrogant|Capt des Adrets|54||||||oakBlue|won
ARC|1|50|Arc-en-Ciel|Capt de Sainte-Maure|44||||||oakBlue|won
HEN|1|62|Henri|Capt d’Amblimont|62||||||oakBlue|won
SVR|1|80|Souverain|Rear-Admiral de Nesmond|80||||||oakBlue|won
BRI|1|66|Brillant|Capt de Beaujeu|66||||||oakBlue|won
NEP|1|50|Neptune|Capt de Forbin|46||||||oakBlue|won
SAS|1|56|Sans Pareil|Capt de La Rongère|58||||||oakBlue|won
FID|1|50|Fidèle|Capt de Forbin-Gardanne|46||||||oakBlue|won
DIA|1|56|Diamant|Capt de Serquigny|56||||||oakBlue|won
SER|1|56|Sérieux|Capt de Bellefontaine|56||||||oakBlue|won
TON|1|70|Tonnant|Capt de La Porte|70||||||oakBlue|won
SOL|1|98|Soleil Royal|Admiral Tourville|98||||||oakBlue|won
SAT|1|80|Saint-Philippe|Capt de Coëtlogon|80||||||oakBlue|won
MAR|1|80|Marquis|Capt de Château-Morand|80||||||oakBlue|won
FUR|1|60|Furieux|Capt Desnots|60||||||oakBlue|won
FOT|1|56|Fortuné|Capt de Pallas|58||||||oakBlue|won
APO|1|56|Apollon|Capt Bidault|56||||||oakBlue|won
SAM|1|54|Saint-Michel|Capt de Villars|54||||||oakBlue|won
ENT|1|56|Entreprenant|Capt de Sebville|56||||||oakBlue|won
MGN|1|74|Magnifique|Vice-Admiral d’Amfreville|76||||||oakBlue|won
CON|1|56|Content|Capt de Saint-Pierre|56||||||oakBlue|won
VER|1|56|Vermandois|Capt du Chalard|58||||||oakBlue|won
CHE|1|50|Cheval Marin|Capt d’Amfreville|40||||||oakBlue|won
FOU|1|56|Fougueux|Capt de Saint-Marc|58||||||oakBlue|won
COM|1|50|Comte|Capt de La Roche-Courbon|40||||||oakBlue|won
VIG|1|50|Vigilant|Capt de Chalais|52||||||oakBlue|won
PAR|1|62|Parfait|Capt de Machault|62||||||oakBlue|won
TRO|1|70|Triomphant|Rear-Admiral de Flacourt|70||||||oakBlue|won
BOU|1|62|Bourbon|Capt d’Hervault|62||||||oakBlue|won
VAI|1|50|Vaillant|Capt de Feuquières|48||||||oakBlue|won
DUX|1|50|Duc|Capt de Pallières|48||||||oakBlue|won
CAA|1|54|Capable|Capt de La Boissière|54||||||oakBlue|won
BRA|1|54|Brave|Capt de Champigny|54||||||oakBlue|won
FRA|1|50|François|Capt d’Hailly|46||||||oakBlue|won
AGR|1|56|Agréable|Capt de La Motte-Genouillé|58||||||oakBlue|won
FLO|1|80|Florissant|Capt de Cogolin|80||||||oakBlue|won
GRD|1|80|Grand|Vice-Admiral d’Estrées|80||||||oakBlue|won
BEL|1|74|Belliqueux|Capt Desfrancs|74||||||oakBlue|won
PRI|1|56|Prince|Capt des Adrets|56||||||oakBlue|won
PRU|1|50|Prudent|Capt des Herbiers|52||||||oakBlue|won
MOD|1|50|Modéré|Capt des Augers|50||||||oakBlue|won
FLE|1|54|Fleuron|Capt de Chabert|54||||||oakBlue|won
AIM|1|70|Aimable|Capt du Magnou|70||||||oakBlue|won
ITP|1|80|Intrépide|Vice-Admiral Gabaret|80||||||oakBlue|won
GLO|1|60|Glorieux|Capt de Belle-Isle-Érard|60||||||oakBlue|won
ILL|1|66|Illustre|Capt de Rosmadec|66||||||oakBlue|won
TER|1|74|Terrible|Capt Panetié|74||||||oakBlue|won`

const fates={
  won:['Stays afloat. The French lose no ship','Bleibt flott. Die Franzosen verlieren kein Schiff'],
  escaped:['Reaches the Thames','Erreicht die Themse'],
  brakel:['Reaches the Thames. Rear-Admiral van Brakel is killed','Erreicht die Themse. Konteradmiral van Brakel fällt'],
  dick:['Rear-Admiral Dick is killed. Dismasted and towed by the Stirling Castle, sunk on Torrington’s order the next evening because she cannot keep up','Konteradmiral Dick fällt. Entmastet und von der Stirling Castle geschleppt, am nächsten Abend auf Torringtons Befehl versenkt, weil sie nicht mithalten kann'],
  crowned:['Towed by the Lenox, then set on fire by her own side. Blows up in the early morning of 12 July','Von der Lenox geschleppt, dann von den eigenen Leuten angezündet. Fliegt am frühen Morgen des 12. Juli in die Luft'],
  hastings:['Too badly damaged to be saved. Burnt at Hastings by her own side on 13 or 14 July','Zu schwer beschädigt. Am 13. oder 14. Juli bei Hastings von den eigenen Leuten verbrannt'],
  sank:['Sinks off the English coast in the night of 12 July','Sinkt in der Nacht vom 12. auf den 13. Juli vor der englischen Küste'],
  anne:['Loses all her masts, is run ashore near Winchelsea and burnt by her captain','Verliert alle Masten, wird bei Winchelsea auf den Strand gesetzt und von ihrem Kapitän verbrannt'],
  taken:['Drifts without a mast among the French, is taken and burnt','Treibt ohne Masten unter die Franzosen, wird erobert und verbrannt']
}

const list=ships.trim().split('\n').map(line=>line.slice(0,3)),part=(from,to)=>list.slice(list.indexOf(from),list.indexOf(to)+1)
const dutch=part('WUT','COT'),red=part('PLY','RES'),blue=part('ANN','CAP'),french=part('FIE','TER')
// Eight ships of the French van go round the head of the Dutch line. The ships behind them close up.
const round=8,burning={ELS:9.05,THO:9.15,MEN:9.25,GEK:9.35,WUT:9.45,ANN:9.55},sag=k=>38*Math.exp(-(((k-33)/14)**2))
// Mean of a few steps, so that long moves begin and end gently.
function course(path,{army,i}){
  const code=list[i],go=(...points)=>path.push(...points)
  path.length=0
  if(army===1){
    const k=french.indexOf(code),x=232+k*12.2,y=618+sag(k),late=k%2*3
    go([0,x+8,y,270],[2.8,x,y,270])
    if(k<round)go([3.05,x-10,y-3,285],[3.45,176-k*2,y-60+k*4,340],[3.8,178,512+k*4,40],[4.2,224+(round-k)*13,524,88],[5,230+(round-k)*13,524,90],[5.35,206+k*3,506+k*3,280],[5.8,140,556+k*8,190],[6.3,150+k*9,650+k*8,160])
    else if(k<35)go([3.5,x,y,270],[4.4,x-97,y-(k>19?10:0),270],[5.4,x-97,y-(k>19?10:0),270],[5.8,x-92,y+24,268])
    else go([5.4,x-4,y,270],[5.8,x,y+22,268])
    const back=k<35&&k>=round?-97:0
    go([7,x+back+46,y+150,265],[7.5,x+back+50,y+156,280+late],[8.2,x+back+48,y+140,350],[9.9,x+back+62,y-40,14])
    return
  }
  const d=dutch.indexOf(code),r=red.indexOf(code),b=blue.indexOf(code)
  // Where the ship fights, when she gets there and how far off she starts.
  const [x,y,at]=d>=0?[236+d*12.4,585+(d%2)*2,1]:r>=0?r<7?[526+r*13,548,2.7]:[r<14?640+(r-7)*13.4:752+(r-14)*13.4,r<14?500:506,3]:[884+b*13,588,2]
  go([0,x+14,y-(d>=0?265:r>=0?350:330),182],[at*.5,x+10,y-(d>=0?112:r>=0?235:165),r>6?196:184],[at-.3,x+2,y-44,190],[at,x,y,262],[at+.4,x-3,y,270])
  if(code==='VRI')return go([4.6,x-4,y,262],[5.4,x-2,y+4,240],[6.2,x+20,y+76,220],[7,x+46,y+118,215],[9,x+58,y+112,215]),9
  if(r>=7&&r<14)go([5,x-6,y,265],[6.1,410+(r-7)*15,622,262])
  else go([5.2,x-5,y,270])
  const hurt=burning[code]||code==='NKW',[ex,ey]=path.at(-1).slice(1)
  // Slack water: the anchored fleet weighs and stands away to the east, the damaged ships last.
  go([7,ex,ey,268],[7.35,ex+4,ey-8,330],[8.1,ex+34+(hurt?0:8),ey-(hurt?80:140),12],[9.9,ex+80,ey-(hurt?220:r>=0&&r<14&&r>6?430:400),14])
  if(code==='NKW')return 9.1
  if(burning[code])return 9.99
}

const pairs=[]
const fight=(from,to,a,b)=>{if(a&&b)pairs.push(`${from} ${to} ${a} ${b}`,`${from} ${to} ${b} ${a}`)}
dutch.forEach((s,k)=>{
  fight((1.05+k%5*.04).toFixed(2),(k<round?2.8:3.5+k%3*.1).toFixed(2),s,french[k])
  fight((4.1+k%4*.05).toFixed(2),s==='VRI'?5.3:5.5,s,french[k+round])
  if(k<round)fight((4+k%3*.06).toFixed(2),5.1,s,french[round-1-k])
})
red.forEach((s,k)=>fight((k<7?2.8:3.1+k%5*.05).toFixed(2),(k<7?5.6:k<14?4.9:5.6).toFixed(2),s,french[k<7?31+k:k+28]))
blue.forEach((s,k)=>{fight((2.1+k%4*.05).toFixed(2),5.5,s,french[54+k]);if(k<8)pairs.push(`${2.6+k%3*.1} 5.4 ${french[46+k]} ${s}`)})

export default seaBattle({
  course,old:true,up:67,
  id:'beachyhead',title:['Battle of Beachy Head','Seeschlacht von Beachy Head'],colours:['#a81f2d','#2459a8','#b86a08'],
  commands:['Torrington','Tourville','Evertsen'],
  plan:{height:900,drawn:true},
  armies:[['English','Engländer'],['French','Franzosen'],['Dutch','Niederländer']],
  phases:[
    ['08:00',['Down with the wind','Mit dem Wind auf den Gegner'],['Torrington wanted to wait for more ships, but Queen Mary has ordered him to fight. With 56 English and Dutch ships he runs down side by side on 68 French ships of the line, about ten miles south of Beachy Head. Tourville awaits him, heading slowly north-north-west.','Torrington wollte auf Verstärkung warten, doch Königin Maria hat die Schlacht befohlen. Mit 56 englischen und niederländischen Schiffen läuft er Seite an Seite auf 68 französische Linienschiffe zu, etwa zehn Meilen südlich von Beachy Head. Tourville erwartet ihn auf langsamem Kurs Nordnordwest.']],
    ['09:00',['The Dutch open fire','Die Niederländer eröffnen das Feuer'],['Evertsen leads the van with 22 Dutch ships. They turn onto the course of the French and attack at close range with great determination. The head of the French line reaches further forward than theirs.','Evertsen führt mit 22 niederländischen Schiffen die Vorhut. Sie schwenken auf den Kurs der Franzosen ein und greifen aus der Nähe entschlossen an. Die französische Linie reicht vorn weiter als ihre.']],
    ['09:30',['Delavall in the rear','Delavall in der Nachhut'],['With 13 ships of the Blue squadron Delavall attacks the rear of d’Estrées, which has 23.','Mit 13 Schiffen des Blauen Geschwaders greift Delavall die Nachhut unter d’Estrées an, die 23 zählt.']],
    ['10:00',['The centre keeps away','Die Mitte bleibt fern'],['The middle of the French line bends away to leeward. Torrington stays at long range with the Red squadron, and wide gaps open on both sides of it. Only Ashby’s division gets a little closer.','Die Mitte der französischen Linie biegt sich nach Lee. Torrington bleibt mit dem Roten Geschwader auf weite Entfernung, und zu beiden Seiten klaffen große Lücken. Nur Ashbys Division kommt etwas näher.']],
    ['13:00',['Between two fires','Zwischen zwei Feuern'],['Ships of the French van go about, pass ahead of the Dutch and attack them from windward as well. Tourville, with hardly an opponent of his own, sends ships of the centre forward. The Dutch now fight on both sides.','Schiffe der französischen Vorhut wenden, laufen vor den Niederländern vorbei und greifen sie auch von Luv an. Tourville hat kaum einen Gegner vor sich und schickt Schiffe der Mitte nach vorn. Die Niederländer kämpfen nun nach beiden Seiten.']],
    ['15:00',['The wind drops','Der Wind schläft ein'],['A calm saves the Dutch. The French lower boats to tow more ships into the fight. The Vriesland has lost all her masts. Torrington brings his own division between the Dutch and the enemy.','Eine Flaute rettet die Niederländer. Die Franzosen setzen Boote aus, um weitere Schiffe heranzuschleppen. Die Vriesland hat alle Masten verloren. Torrington schiebt seine eigene Division zwischen die Niederländer und den Gegner.']],
    ['17:00',['Anchored under full sail','Mit gesetzten Segeln vor Anker'],['The allies drop their anchors with all sails still set, and the French notice it too late. The strong ebb carries them away to the south-west, out of range. The Vriesland, which has no anchor left, drifts along with them and is taken.','Die Verbündeten werfen Anker, ohne die Segel zu bergen, und die Franzosen merken es zu spät. Der starke Ebbstrom trägt sie nach Südwesten außer Schussweite. Die Vriesland, die keinen Anker mehr hat, treibt mit und wird erobert.']],
    ['21:00',['Away with the flood','Mit der Flut davon'],['The tide turns. The allies weigh anchor and stand off to the east, their wrecks in tow. The French lie three miles away.','Die Tide kippt. Die Verbündeten lichten die Anker und laufen nach Osten ab, ihre Wracks im Schlepp. Die Franzosen liegen drei Meilen entfernt.']],
    [['11 July','11. Juli'],['Pursuit in good order','Verfolgung in Reih und Glied'],['Tourville follows, but keeps his line of battle instead of letting the fastest ships chase. That saves the beaten fleet. A council of war decides to burn damaged ships rather than fight for them. Dick’s Noord-Holland is sunk first.','Tourville folgt, behält aber die Schlachtlinie bei, statt die schnellsten Schiffe jagen zu lassen. Das rettet die geschlagene Flotte. Ein Kriegsrat beschließt, beschädigte Schiffe lieber zu verbrennen, als um sie zu kämpfen. Als Erste wird Dicks Noord-Holland versenkt.']],
    [['The following days','Die folgenden Tage'],['Burnt by their own crews','Von den eigenen Leuten verbrannt'],['The Wapen van Utrecht sinks. The other wrecked Dutch ships and the English Anne are set on fire along the coast. France commands the Channel for some weeks, but does not land an army. Torrington says that nobody would dare to while a “fleet in being” remained. A court martial acquits him, the king never gives him a command again.','Die Wapen van Utrecht sinkt. Die anderen zerschossenen niederländischen Schiffe und die englische Anne gehen entlang der Küste in Flammen auf. Frankreich beherrscht einige Wochen den Kanal, landet aber kein Heer. Torrington sagt, das wage niemand, solange es eine „fleet in being“ gebe, eine vorhandene Flotte. Ein Kriegsgericht spricht ihn frei, ein Kommando gibt ihm der König nie wieder.']]
  ],
  ships,fates,grapples:[],
  guns:pairs.join(';'),
  fire:{ANN:[8.6,9.99],ELS:[8.2,9.99],THO:[8.3,9.99],MEN:[8.4,9.99],GEK:[8.35,9.99]},sinking:{NKW:[8.4,9.1],WUT:[9.2,9.95]},
  fights:[[1,3.3,360,600,['Evertsen against the French van','Evertsen gegen die französische Vorhut'],'HOL VEL WVR PRM DAU CNQ'],[2,5.6,960,606,['Delavall against d’Estrées','Delavall gegen d’Estrées'],'COR ANN GRD ITP'],[3,5,680,570,['Long range in the centre','Weiter Abstand in der Mitte'],'SOV SAN DUC SOL MGN'],[3.9,5.5,330,556,['The Dutch between two fires','Die Niederländer zwischen zwei Feuern'],'HOL VRI NKW GEK DAU CNQ SVR'],[6,6.9,450,690,['The Vriesland is taken','Die Vriesland wird erobert'],'VRI SOV']],
  sea:{
    printed:0,keep:[[0,0,1200,900]],
    metres:8,wind:45,swell:50,ensigns:['redEnsign1660','bourbon','dutch'],jack:'oldJack',nations:[0,0,0],flags:{SOV:'red',SAN:'red',DUC:'red',COR:'blue'},approach:[-1,1.6],moon:false,
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,35,92,.4,1,.3],[1,44,104,.4,1,.3],[2,49,111,.4,1,.3],[3,53,119,.38,.95,.35],[4,60,208,.35,.7,.35],[5,45,250,.3,.35,.4],[6,26,275,.25,.25,.4],[7,3,305,.25,.3,.45],[8,40,98,.35,.5,.35],[9,20,280,.35,.5,.35],[9.9,14,287,.35,.5,.35]],
    shots:[[0,[500,520],4200,20,14],[1,'HOL',420,40,9],[2,'COR',420,330,9],[3,'SOV',520,40,10],[4,'HOL',380,250,10],[5,'VRI',320,30,9],[6,'VRI',420,330,10],[7,'SOV',380,300,8],[8,[640,520],3600,200,14],[9,'ANN',420,250,9]],
    views:[[['Whole battle','Ganze Schlacht'],[620,560],7400,60,26],['HOL'],['DAU'],['VRI'],['SOV'],['SOL'],['COR'],['GRD'],['ANN']]
  },
  totals:[[['English','Engländer'],['34 ships of the line of 48 to 100 guns','34 Linienschiffe mit 48 bis 100 Geschützen'],['1 ship of the line. Losses of men not recorded in total','1 Linienschiff. Verluste an Menschen nicht insgesamt überliefert']],
    [['French','Franzosen'],['68 ships of the line of 40 to 110 guns, with 4,122 guns','68 Linienschiffe mit 40 bis 110 Geschützen, zusammen 4.122'],['No ship lost. Fewer men than the allies','Kein Schiff verloren. Weniger Tote und Verwundete als die Verbündeten']],
    [['Dutch','Niederländer'],['22 ships of the line of 46 to 92 guns','22 Linienschiffe mit 46 bis 92 Geschützen'],['About 7 ships of the line and some fireships, 2 rear-admirals killed','Etwa 7 Linienschiffe und einige Brander, 2 Konteradmirale gefallen']]],
  notes:[
    ['The order of both lines, the guns, the commanders and the times follow the table and the account of Clowes, in the present calendar (England then counted 30 June). His French table lacks one ship between Trident and Saint-Louis; Hardi is put in here. The frigate Constant Warwick and all fireships are left out.','Die Reihenfolge beider Linien, Geschütze, Kommandanten und Zeiten folgen der Tafel und dem Bericht von Clowes, im heutigen Kalender (in England zählte man den 30. Juni). In seiner französischen Tafel fehlt ein Schiff zwischen Trident und Saint-Louis; hier steht dort die Hardi. Die Fregatte Constant Warwick und alle Brander fehlen.'],
    ['The courses are reconstructed from the text. Which French ships doubled the Dutch line differs between accounts; here it is the first eight. The slow drift of both fleets to the north-west during the fight is left out. The fleets lie closer together than they did, and masts are shown falling at assumed times.','Die Kurse sind nach dem Text rekonstruiert. Welche französischen Schiffe die niederländische Linie umfassten, geben die Berichte verschieden an; hier sind es die ersten acht. Die langsame Fahrt beider Flotten nach Nordwesten während des Kampfes ist weggelassen. Die Flotten liegen enger beieinander als damals, und wann Masten fallen, ist angenommen.'],
    ['The end of the Dutch ships follows a study of 2014 on the site of the naval historian J. D. Davies, which uses the logs of the towing ships and Dutch newspapers of 1690. Two ships named Noord-Holland stand in Clowes’ line, told apart here by their guns; the study also calls Dick’s ship Noorderkwartier. The ships were lost further east than this map reaches.','Das Ende der niederländischen Schiffe folgt einer Studie von 2014 auf der Seite des Marinehistorikers J. D. Davies, die Logbücher der schleppenden Schiffe und niederländische Zeitungen von 1690 auswertet. In Clowes’ Linie stehen zwei Schiffe namens Noord-Holland, hier nach ihren Geschützen unterschieden; die Studie nennt Dicks Schiff auch Noorderkwartier. Verloren gingen die Schiffe weiter östlich, als diese Karte reicht.'],
    ['3D ships are typical of the late 17th century, not portraits. All English ships fly the red ensign here; the Blue squadron would have flown blue ones.','Die 3D-Schiffe sind typisch für das späte 17. Jahrhundert, keine Porträts. Alle englischen Schiffe führen hier die rote Flagge; beim Blauen Geschwader wäre sie blau gewesen.']
  ],
  links:[['Clowes, The Royal Navy, vol. 2','https://archive.org/details/royalnavyhistory02clowuoft'],['De Jonge, Geschiedenis van het Nederlandsche zeewezen','https://archive.org/details/geschiedenisvan03jonggoog'],['Dutch Ships at the Battle of Beachy Head (J. D. Davies)','https://jddavies.com/2014/05/19/dutch-ships-at-the-battle-of-beachy-head-as-related-to-the-normans-bay-wreck/']]
})
