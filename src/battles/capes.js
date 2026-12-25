import {seaBattle} from './build.js'
import ground,{shoals} from './capes-ground.js'

// The format of a ship is described in trafalgar.js. The ways of the ships stand below, line by line.
// Each side in the order of the action, the leading ship first.
const ships=`
SHR|0|74|Shrewsbury|Capt Robinson|74|14|52||ft5.3 mt5.6||yellow1|robinson
INT|0|64|Intrepid|Capt Molloy|64|21|35||mt5.5 zt5.7||yellow1|molloy
ALC|0|74|Alcide|Capt Thompson|74|2|18||||yellow2|fought
PRI|0|70|Princessa|Rear-Admiral Drake|70|6|11||ft5.8||yellow1|drake
AJX|0|74|Ajax|Capt Charrington|74|7|16||||yellow1|leaking
TER|0|74|Terrible|Capt Finch|74|4|21||||yellow2|terrible
EUR|0|64|Europe|Capt Child|64|9|18||||yellow1|fought
MTG|0|74|Montagu|Capt Bowen|74|8|22||zt5.7||yellow1|leaking
ROK|0|74|Royal Oak|Capt Ardesoif|74|4|5||||yellow2|fought
LON|0|98|London|Rear-Admiral Graves|98|4|18||||yellow1|graves
BED|0|74|Bedford|Capt Thomas Graves|74|0|0||||yellow1|far
RES|0|74|Resolution|Capt Lord Robert Manners|74|3|16||||yellow2|fought
AME|0|64|America|Capt Samuel Thompson|64|0|0||||yellow1|far
CEN|0|74|Centaur|Capt Inglefield|74|0|0||||yellow1|far
MNR|0|74|Monarch|Capt Reynolds|74|0|0||||yellow2|far
BAR|0|98|Barfleur|Rear-Admiral Hood|98|0|0||||yellow1|hood
INV|0|74|Invincible|Capt Saxton|74|0|0||||yellow1|far
BEL|0|64|Belliqueux|Capt Brine|64|0|0||||yellow1|far
ALF|0|74|Alfred|Capt Bayne|74|0|0||||yellow2|far
PLU|1|74|Pluton|Capt d’Albert de Rions|74||||||yellow1|van
MAR|1|74|Marseillois|Capt de Castellane-Majastre|74||||||yellow2|van
BOU|1|74|Bourgogne|Capt de Charritte|74||||||yellow1|van
DIA|1|74|Diadème|Capt de Monteclerc|74||||mt5.6||yellow2|diademe
REF|1|64|Réfléchi|Capt de Boades|64||||||yellow1|surville
AUG|1|80|Auguste|Commodore Bougainville|80|10|58||||yellow1|bougain
ESP|1|80|Saint-Esprit|Capt de Chabert|80||||||yellow2|chabert
CAT|1|64|Caton|Capt de Framond|64||||||yellow1|van
CES|1|74|César|Commodore d’Espinouse|74||||||yellow2|centre
DES|1|74|Destin|Capt Dumaitz de Goimpy|74||||||yellow1|centre
VDP|1|112|Ville de Paris|Admiral de Grasse|104||||||yellow1|grasse
VIC|1|74|Victoire|Capt d’Albert de Saint-Hippolyte|74||||||yellow2|centre
SCE|1|74|Sceptre|Capt de Vaudreuil|74||||||yellow1|centre
NOR|1|74|Northumberland|Capt de Bricqueville|74||||||yellow1|centre
PAL|1|74|Palmier|Capt d’Arros d’Argelos|74||||||yellow2|centre
SOL|1|64|Solitaire|Capt Champion de Cicé|64||||||yellow1|centre
CIT|1|74|Citoyen|Capt de Thy|74||||||yellow1|centre
SCI|1|74|Scipion|Capt de Clavel|74||||||yellow2|rear
MAG|1|74|Magnanime|Capt Le Bègue|74||||||yellow1|rear
HER|1|74|Hercule|Capt Turpin du Breuil|74||||||yellow1|rear
LAN|1|80|Languedoc|Commodore de Monteil|80||||||yellow2|monteil
ZEL|1|74|Zélé|Capt de Gras-Préville|74||||||yellow1|rear
HEC|1|74|Hector|Capt Renaud d’Aleins|74||||||yellow1|rear
SOU|1|74|Souverain|Capt de Glandevès|74||||||yellow2|rear`

const fates={
  robinson:['Leads the British line and is shot to pieces. Captain Robinson loses a leg','Führt die britische Linie an und wird zerschossen. Kapitän Robinson verliert ein Bein'],
  molloy:['Covers the damaged Shrewsbury until both can hardly be steered','Deckt die beschädigte Shrewsbury, bis beide kaum noch zu steuern sind'],
  fought:['Fights in the front half of the line','Kämpft in der vorderen Hälfte der Linie'],
  drake:['Flagship of the leading division, engaged by Bougainville’s Auguste','Flaggschiff der vorderen Division, im Kampf mit Bougainvilles Auguste'],
  leaking:['Leaks badly after the action','Macht nach dem Gefecht viel Wasser'],
  terrible:['Cannot be kept afloat and is burnt by her own side six days later','Ist nicht mehr zu halten und wird sechs Tage später von den eigenen Leuten verbrannt'],
  graves:['Flagship. Two signals fly together: close with the enemy, and keep the line','Flaggschiff. Zwei Signale wehen zugleich: heran an den Feind, und die Linie halten'],
  hood:['Flagship of Hood, whose division keeps the line and hardly fires a shot','Flaggschiff von Hood, dessen Division die Linie hält und kaum einen Schuss abgibt'],
  far:['Too far away to fight. No loss','Zu weit weg, um zu kämpfen. Keine Verluste'],
  van:['Fights in the French van','Kämpft in der französischen Vorhut'],
  diademe:['Hit hardest of the French, almost dismasted and in danger of sinking until the Saint-Esprit helps','Am schwersten von allen Franzosen getroffen, fast entmastet und am Sinken, bis die Saint-Esprit hilft'],
  surville:['Captain de Boades is killed in the first exchange of fire','Kapitän de Boades fällt beim ersten Schusswechsel'],
  bougain:['Bougainville, who had sailed round the world, attacks the Princessa and then the Terrible','Der Weltumsegler Bougainville greift erst die Princessa, dann die Terrible an'],
  chabert:['Comes to the rescue of the Diadème. Captain de Chabert is wounded','Kommt der Diadème zu Hilfe. Kapitän de Chabert wird verwundet'],
  centre:['Fires at the British centre from afar','Beschießt das britische Zentrum aus der Ferne'],
  grasse:['Flagship of de Grasse, one of the largest ships of her time','Flaggschiff von de Grasse, eines der größten Schiffe ihrer Zeit'],
  rear:['Still rounding Cape Henry when the fleets meet. Hardly in action','Umrundet noch Kap Henry, als die Flotten sich treffen. Kaum im Gefecht'],
  monteil:['Flagship of the rear. Hardly in action','Flaggschiff der Nachhut. Kaum im Gefecht']
}

// The French way out of the bay round Cape Henry, by distance.
const out=[[0,140,425],[94,215,482],[184,302,514],[355,472,535],[475,592,545]]
const way=s=>{const k=Math.max(1,out.findIndex(p=>p[0]>s)),[a,x,y]=out[k-1],[b,u,v]=out[k],q=(s-a)/(b-a);return [x+(u-x)*q,y+(v-y)*q]}
// A line from its first ship: phase, place and heading of the first, then the step to the next ship.
const line=(keys,i)=>keys.map(([t,x,y,h,dx,dy])=>[t,x+dx*i,y+dy*i,h])
const british=[[0,771,150,248,-9.5,4],[1,650,238,250,-9.6,3.4],[1.9,562,306,258,-10.4,.7],[2.15,556,314,180,-10.4,.7],[2.4,570,336,120,-10.4,.2],[3,614,406,135,-10.2,-1.2],[4,691,533,130,-9.8,-3.3],[5,796,581,112,-9.7,-3.8],[6,905,640,112,-9.7,-3.2],[7,1015,618,85,-9.7,-1],[8,1070,622,85,-9.7,-1]]
const french=[[3,543,541,95,-11.7,-1],[4,680,549,100,-11.1,-.6],[5,803,600,118,-10.6,-3],[6,915,678,115,-10.4,-4],[7,1022,725,80,-10.2,-3.5],[7.35,1022,712,330,-10.2,-3.4],[7.6,998,704,285,-10.2,-3.2],[8,952,694,280,-10.2,-2.8]]
const paths={}
for(const [i,code] of ships.trim().split('\n').map(l=>l.slice(0,3)).entries()){
  if(i<19){
    paths[code]=line(british,i)
    // Shrewsbury drops out to windward, Terrible stays behind.
    if(!i)for(const p of paths[code])if(p[0]>4)p[2]-=[0,22,34,40][p[0]-5]
    continue
  }
  const k=i-19,anchor=-Math.floor(k/3)*18,side=(k%3-1)*30,at=278-k*11.3,mid=anchor+(at-anchor)*.46,[x,y]=way(mid)
  paths[code]=[[0,140+anchor,425+side,30],[.06,140+anchor,425+side,60],[1,x,y+side*.35,mid<0?90:115],[2,...way(at),105],...line(french,k)]
}

const guns=[]
const fight=(from,to,...couples)=>{for(const [i,pair] of couples.join(' ').split(' ').entries()){const [a,b]=pair.split('-'),f=(from+i%4*.06).toFixed(2);guns.push(`${f} ${to} ${a} ${b}`,`${f} ${to} ${b} ${a}`)}}
fight(3.8,5.6,'SHR-PLU INT-MAR ALC-BOU PRI-DIA')
fight(3.95,5.4,'AJX-REF TER-AUG EUR-ESP MTG-CAT')
fight(4.15,5.2,'ROK-CES LON-VDP RES-VIC')
fight(5.4,5.95,'PRI-AUG TER-AUG AJX-ESP')

export default seaBattle({
  paths,
  id:'capes',title:['Battle of the Chesapeake','Schlacht vor der Chesapeake Bay'],colours:['#a81f2d','#27468f'],
  commands:['Graves','De Grasse'],
  plan:{height:900,drawn:true},
  armies:[['British','Briten'],['French','Franzosen']],
  phases:[
    [['5 September 12:00','5. September 12:00'],['A fleet at anchor','Eine Flotte vor Anker'],['General Cornwallis is besieged at Yorktown and waits for ships. De Grasse lies in the way with 24 ships of the line inside Cape Henry. At noon the ebb sets in and he cuts his cables, with many officers and up to 200 men of some ships still ashore.','General Cornwallis wird in Yorktown belagert und wartet auf Schiffe. Davor liegt de Grasse mit 24 Linienschiffen hinter Kap Henry. Um zwölf setzt die Ebbe ein, und er kappt die Ankertaue, obwohl viele Offiziere und auf manchen Schiffen bis zu 200 Mann noch an Land sind.']],
    [['13:00','13:00'],['Out one by one','Einzeln hinaus'],['The French come round the cape in no order at all. Graves has 19 ships and the wind behind him. For an hour and a half he could fall on them one after another, as Hood will write bitterly. He forms a line instead.','Die Franzosen kommen ganz ungeordnet um das Kap. Graves hat 19 Schiffe und den Wind im Rücken. Anderthalb Stunden lang könnte er sie einzeln angreifen, wie Hood später bitter schreibt. Er bildet stattdessen eine Linie.']],
    [['14:13','14:13'],['All turn together','Alle wenden zugleich'],['Close to the shoal called the Middle Ground the British ships turn all at once and head out to sea beside the French. Hood’s division, which was in front, is now at the back. Graves waits for the French centre.','Dicht vor der Untiefe Middle Ground drehen die britischen Schiffe alle auf einmal und laufen neben den Franzosen seewärts. Hoods Division, bisher vorn, ist nun hinten. Graves wartet auf das französische Zentrum.']],
    [['15:30','15:30'],['Two lines at an angle','Zwei Linien im Winkel'],['Graves signals the leading ship to steer closer to the enemy, and every ship follows in her wake. So the front nears the French and the rear stays far off. Then he orders the attack, but the signal to keep the line is still flying.','Graves lässt das vorderste Schiff auf den Feind zuhalten, und jedes folgt im Kielwasser. So kommt die Spitze den Franzosen nahe, das Ende bleibt weit weg. Dann befiehlt er den Angriff, doch das Signal, die Linie zu halten, weht weiter.']],
    [['16:15','16:15'],['The vans meet','Die Spitzen treffen sich'],['Shrewsbury and Intrepid fight at close quarters against much stronger fire. Robinson loses a leg. On the other side an early broadside kills the captain of the Réfléchi. The British centre fires from too far away, Hood not at all.','Shrewsbury und Intrepid kämpfen aus nächster Nähe gegen viel stärkeres Feuer. Robinson verliert ein Bein. Auf der anderen Seite tötet eine der ersten Breitseiten den Kapitän der Réfléchi. Das britische Zentrum schießt aus zu großer Entfernung, Hood gar nicht.']],
    [['17:00','17:00'],['Bougainville','Bougainville'],['The Diadème is nearly lost until the Saint-Esprit covers her. Bougainville brings the Auguste so close to the Princessa that boarding seems possible, then turns on the Terrible. De Grasse lets his van bear away so that the others can catch up.','Die Diadème ist fast verloren, bis die Saint-Esprit sie deckt. Bougainville kommt mit der Auguste so nah an die Princessa, dass ein Entern möglich scheint, und wendet sich dann gegen die Terrible. De Grasse lässt seine Spitze abfallen, damit die anderen aufschließen.']],
    [['18:30','18:30'],['Sunset','Sonnenuntergang'],['Hood bears down at last, but the French draw away. Firing ends with the light. No ship has been taken, yet five British ships can hardly fight on.','Endlich hält auch Hood auf den Feind zu, doch die Franzosen weichen aus. Mit dem Licht endet das Feuer. Kein Schiff ist erobert, aber fünf Briten können kaum weiterkämpfen.']],
    [['6 to 9 September','6. bis 9. September'],['Side by side','Seite an Seite'],['For four days the fleets drift out to sea in sight of each other and repair their rigging. On the evening of the 9th de Grasse sets all sail and turns back to the bay. Barras has arrived there with eight more ships and the siege guns.','Vier Tage lang treiben die Flotten in Sichtweite aufs Meer hinaus und flicken ihre Takelage. Am Abend des 9. setzt de Grasse alle Segel und kehrt zur Bucht zurück. Dort ist Barras mit acht weiteren Schiffen und den Belagerungsgeschützen eingetroffen.']],
    [['11 September','11. September'],['The end of the Terrible','Das Ende der Terrible'],['Graves has the leaking Terrible burnt. When he looks into the bay, 36 French ships lie there, and he goes back to New York. Cornwallis surrenders on 19 October. The battle without a victor has decided the American War of Independence.','Graves lässt die lecke Terrible verbrennen. Als er in die Bucht schaut, liegen dort 36 Franzosen, und er kehrt nach New York zurück. Cornwallis ergibt sich am 19. Oktober. Die Schlacht ohne Sieger hat den Amerikanischen Unabhängigkeitskrieg entschieden.']]
  ],
  ships,fates,
  grapples:[],
  fire:{TER:[7.7,8.6]},
  guns:guns.join(';'),
  fights:[[3.8,5.6,690,540,['The vans','Die Spitzen'],'SHR INT ALC PLU MAR BOU'],[4.1,5.3,600,520,['The centres','Die Zentren'],'LON ROK RES VDP CES VIC'],[5.3,6,790,600,['Bougainville against Drake','Bougainville gegen Drake'],'PRI TER AUG DIA ESP']],
  sea:{
    printed:0,keep:[[0,0,1200,900]],
    metres:24,wind:22,swell:30,moon:false,ensigns:['redEnsign1707','bourbon'],jack:'oldJack',nations:[0,0],ground,shoals,flags:{LON:'red',BAR:'blue',PRI:'blue'},
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,60,175,.25,.7,.3],[1,57,208,.25,.7,.3],[2,48,232,.3,.7,.3],[3,35,249,.3,.7,.3],[4,27,257,.3,.7,.35],[5,18,264,.3,.7,.35],[6,1.5,277,.35,.7,.4],[6.35,-8,285,.35,.8,.4],[6.7,20,100,.4,.8,.3],[7,34,248,.4,.8,.3],[7.5,8,272,.4,.8,.35],[8,2,276,.45,.8,.4]],
    shots:[[0,'VDP',460,230,11],[1,'PLU',420,240,9],[2,'LON',420,60,9],[3,'LON',520,40,12],[4,'SHR',380,350,9],[5,'AUG',380,220,9],[6,'PRI',420,70,9],[7,'VDP',460,200,9],[8,'TER',420,150,9]],
    views:[[['Whole battle','Ganze Schlacht'],[620,480],7600,180,26],['LON'],['VDP'],['SHR'],['AUG'],['BAR'],['TER'],[['Cape Henry','Kap Henry'],[240,500],2600,60,14]]
  },
  totals:[[['British','Briten'],['19 ships of the line, 7 frigates','19 Linienschiffe, 7 Fregatten'],['90 killed and 246 wounded, 1 ship burnt','90 Tote und 246 Verwundete, 1 Schiff verbrannt']],
    [['French','Franzosen'],['24 ships of the line, 2 frigates','24 Linienschiffe, 2 Fregatten'],['Just over 200 killed and wounded','Etwas über 200 Tote und Verwundete']]],
  notes:[
    ['Ships, signals and times follow Clowes, whose account of this war was written by Mahan. The losses by ship add up to 82 killed and 232 wounded, a little less than the official total. The French line and its captains follow Troude and Lacour-Gayet; losses by ship are known only for the Auguste.','Schiffe, Signale und Zeiten folgen Clowes, dessen Kapitel über diesen Krieg von Mahan stammt. Die Verluste der einzelnen Schiffe ergeben 82 Tote und 232 Verwundete, etwas weniger als die amtliche Zahl. Die französische Linie und ihre Kapitäne folgen Troude und Lacour-Gayet; Verluste einzelner Schiffe sind nur von der Auguste bekannt.'],
    ['The order of the French line differs between witnesses. Troude still names Cillart de Suville as captain of the Réfléchi; her muster roll says that de Boades was killed on board on 5 September 1781. After 5 September the fleets drifted far out to sea; here they stay on the map and closer together. The courses are reconstructed.','Die Reihenfolge der französischen Linie geben Augenzeugen verschieden an. Troude nennt als Kapitän der Réfléchi noch Cillart de Suville; nach ihrer Musterrolle fiel dort am 5. September 1781 de Boades. Nach dem 5. September trieben die Flotten weit aufs Meer hinaus; hier bleiben sie auf der Karte und dichter beieinander. Die Kurse sind rekonstruiert.'],
    ['Hood and the log of the flagship contradict each other on how long the signal for the line was flying. Frigates are left out. The coast is that of today, the shoal is drawn roughly.','Hood und das Logbuch des Flaggschiffs widersprechen sich darin, wie lange das Signal für die Linie wehte. Fregatten fehlen. Die Küste ist die von heute, die Untiefe grob gezeichnet.'],
    ['3D ships are typical of their rate around 1800, the colours of their sides are assumed.','Die 3D-Schiffe sind typisch für ihre Größe um 1800, die Farben der Bordwände angenommen.']
  ],
  links:[['Clowes, The Royal Navy, vol. 3','https://archive.org/details/royalnavyhistory03clowuoft'],['Troude, Batailles navales de la France, vol. 2','https://archive.org/details/bub_gb_TwZv6FX-RpsC'],['Lacour-Gayet, La marine militaire sous Louis XVI','https://archive.org/details/lamarinemilitai00lacouoft'],['Les combattants français de la guerre américaine','https://archive.org/details/combattantsfranc00fran']]
})
