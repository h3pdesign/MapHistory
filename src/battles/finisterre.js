import {seaBattle} from './build.js'

// The format of a ship is described in trafalgar.js. Only ships that leave the line have a course of their own here;
// the others follow the track of their fleet, see course() below.
const ships=`
HER|0|74|HMS Hero|Capt Gardner|74|1|4||||yellow2|afloat
AJA|0|74|HMS Ajax|Capt Brown|74|2|16||||yellow2|ajax
TRI|0|74|HMS Triumph|Capt Inman|74|5|6||||yellow2|afloat
BAR|0|98|HMS Barfleur|Capt Martin|98|3|7||||chequer|afloat
AGA|0|64|HMS Agamemnon|Capt Harvey|64|0|3||zt3.6||yellow2|afloat
WIN|0|98|HMS Windsor Castle|Capt Boyles|98|10|35||ft4.1||chequer|afloat
DEF|0|74|HMS Defiance|Capt Durham|74|1|7||||yellow2|afloat
PWA|0|98|HMS Prince of Wales|Capt Cuming · Vice-Admiral Calder|98|3|20||||chequer|afloat
REP|0|74|HMS Repulse|Capt Legge|74|0|4||||yellow2|afloat
RAI|0|64|HMS Raisonnable|Capt Rowley|64|1|1||||yellow2|afloat
GLO|0|98|HMS Glory|Capt Warren · Rear-Admiral Stirling|98|1|1||||chequer|afloat
WAR|0|74|HMS Warrior|Capt Linzee|74|0|0||||yellow2|afloat
THU|0|74|HMS Thunderer|Capt Lechmere|74|7|11||||yellow2|afloat
MAL|0|80|HMS Malta|Capt Buller|80|5|40||||yellow2|afloat
DRA|0|74|HMS Dragon|Capt Griffith|74|0|4||||yellow2|afloat
SIR|0|frigate|HMS Sirius|Capt Prowse|36|2|3||||yellow1|afloat
EGY|0|frigate|HMS Égyptienne|Capt Fleeming|40||||||yellow1|afloat
ARG|1|80|Argonauta|Capt Hore · Admiral Gravina|90||||||yellow2|vigo
TER|1|74|Terrible|Capt Mondragón|74||||||red1|vigo
AME|1|64|América|Capt Darrac|64||||||yellow1|vigo
ESP|1|64|España|Capt Muñoz|64||||mt4.3||yellow1|saved
SRA|1|80|San Rafael|Commodore Montes|80||||zt3.8 m5.35 f5.4 z5.45|5.12|red1|prize
FIR|1|74|Firme|Capt Villavicencio|74||||z4.2 m4.6 f5.3|5.02|yellow2|prize
PLU|2|74|Pluton|Commodore Cosmao-Kerjulien|74||||||yellow2|vigo
MBL|2|74|Mont Blanc|Capt La Villegris|74||||||yellow1|vigo
ATL|2|74|Atlas|Capt Rolland|74||||||yellow2|vigo
BER|2|74|Berwick|Capt Filhol-Camas|74||||||yellow2|vigo
NEP|2|80|Neptune|Commodore Maistral|80||||||yellow2|vigo
BUC|2|80|Bucentaure|Capt Magendie · Vice-Admiral Villeneuve|80||||||yellow2|vigo
FOR|2|80|Formidable|Capt Letellier · Rear-Admiral Dumanoir Le Pelley|80||||||yellow2|vigo
INT|2|74|Intrépide|Capt Deperonne|74||||||yellow1|vigo
SCI|2|74|Scipion|Capt Bellanger|74||||||yellow2|vigo
SWI|2|74|Swiftsure|Capt L’Hospitalier-Villemadrin|74||||||yellow2|vigo
IND|2|80|Indomptable|Capt Hubert|80||||||yellow2|vigo
AIG|2|74|Aigle|Capt Gourrège|74||||||yellow1|vigo
ACH|2|74|Achille|Capt Deniéport|74||||||yellow2|vigo
ALG|2|74|Algésiras|Capt Le Tourneur|74||||||yellow1|vigo
COR|2|frigate|Cornélie|Capt La Marre La Meillerie|40||||||yellow1|vigo
HOR|2|frigate|Hortense||40||||||yellow1|vigo
RHI|2|frigate|Rhin||40||||||yellow1|vigo
SRN|2|frigate|Sirène||40||||||yellow1|vigo`

const fates={
  afloat:['Stays afloat','Bleibt flott'],
  ajax:['Turns away to report to Calder and joins the line again far behind','Dreht ab, um Calder zu berichten, und reiht sich weit hinten wieder ein'],
  saved:['Drops into the British line. Saved by Pluton, Mont Blanc and Atlas','Treibt in die britische Linie. Von Pluton, Mont Blanc und Atlas gerettet'],
  prize:['Taken and brought to England','Erobert und nach England gebracht'],
  vigo:['Reaches Vigo','Erreicht Vigo']
}

// Both fleets sail south-west in the end, the combined fleet to windward. The British come up from the south on the
// other tack, and one after another they turn where Hero turned, 26 units behind each other.
const gap=26,west=[-.84,.545],turn=[610,400]
// How far the leading ships have come along their track by phase, counted from the turn.
const run=[[0,-110],[1,0],[2,130],[3,250],[4,330],[5,385],[6,420]]
const times=[...run.map(([t])=>t),.5,1.5,2.5,3.5,4.5,5.5].sort((a,b)=>a-b)
const gone=t=>{const i=Math.max(0,Math.min(run.length-2,run.findLastIndex(([u])=>u<=t))),[a,x]=run[i],[b,y]=run[i+1];return x+(y-x)*(t-a)/(b-a)}
const british=s=>s>=0?[turn[0]+west[0]*s,turn[1]+west[1]*s,237]:[turn[0]+.19*s,turn[1]-.98*s,s>-22?340:11]
const allied=s=>[turn[0]-34+west[0]*s,turn[1]-52+west[1]*s,237]
const own={
  AJA:[[1.2,580,424,300],[1.5,604,438,110],[2,640,480,160],[2.6,680,520,330],[3.2,650,464,300]],
  // Leaves the line in the mist and drifts among the British.
  ESP:[[3.3,435,470,232],[4,400,512,225],[4.6,382,520,232],[5.2,352,500,245],[6,300,520,237]],
  SRA:[[3.2,470,455,228],[3.8,448,502,220],[4.4,438,528,222],[5,434,546,222],[6,440,560,200]],
  FIR:[[3.1,492,438,228],[3.7,474,482,220],[4.4,468,506,215],[5,466,520,212],[6,476,536,200]],
  PLU:[[3.3,470,428,232],[3.9,446,470,225],[4.5,418,484,235],[5.1,372,478,240],[6,318,494,237]],
  DRA:[[0,700,770,350],[1,690,700,350],[2,680,620,340],[3,670,560,320],[4,640,520,290],[5,560,540,260],[6,520,580,240]],
  SIR:[[0,770,350,20],[.6,790,300,30],[1,786,322,190],[2,700,420,215],[3,640,500,225],[4,600,560,235],[6,520,640,237]],
  EGY:[[0,660,520,10],[1,690,460,20],[2,660,500,200],[4,560,600,235],[6,480,660,237]],
  COR:[[0,640,240,237],[3,400,390,237],[6,240,480,237]],HOR:[[0,760,170,237],[3,520,320,237],[6,360,410,237]],
  RHI:[[0,860,110,237],[3,620,260,237],[6,460,350,237]],SRN:[[0,1100,80,237],[3,920,190,237],[6,780,280,237]]
}
const codes=ships.trim().split('\n').map(l=>l.slice(0,3)),lines=[codes.slice(0,14),codes.slice(17,37)]
// The night after: the fleets have lost sight of each other, the prizes lie to leeward.
const after={SRA:[620,700],FIR:[660,680],WIN:[580,660],DRA:[600,630],MAL:[690,560],THU:[710,590],SIR:[640,730],EGY:[600,740]}
function course(path,{army,i,end}){
  const code=codes[i],place=lines[army?1:0].indexOf(code),track=army?allied:british
  path.length=0
  const mine=own[code]
  if(place>=0)for(const t of times){
    // After Hero the gaps close up, so that the last ships reach the enemy as well.
    if(mine&&t>=mine[0][0]-.3)continue
    const back=(code==='AJA'||place<1?place:army?place:place-(t>=1.5&&i>1?1:0))*gap
    path.push([t,...track(gone(t)-back)])
  }
  if(code==='AJA')mine.push(...[3.8,4.5,5.2,6].map(t=>[t,...british(gone(t)-10*gap)]))
  if(!army&&place>9)path.forEach(p=>{if(p[0]>=2.5){const s=british(gone(p[0])-(place)*gap);p[1]=s[0];p[2]=s[1];p[3]=s[2]}})
  if(mine)path.push(...mine)
  const last=path.at(-1),to=after[code]
  path.push(to?[end,...to,40]:army?[end,last[1]-90,Math.max(40,last[2]-150),237]:[end,last[1]+120,Math.min(830,last[2]+110),30])
}

export default seaBattle({
  course,
  id:'finisterre',title:['Battle of Cape Finisterre','Seeschlacht bei Kap Finisterre'],colours:['#a81f2d','#c98a12','#2459a8'],
  commands:['Calder','Villeneuve'],
  plan:{height:860,drawn:true},
  armies:[['British','Briten'],['Spanish','Spanier'],['French','Franzosen']],
  phases:[
    ['17:00',['Fog off Cape Finisterre','Nebel vor Kap Finisterre'],['Villeneuve has lured Nelson to the West Indies and is back with twenty ships of the line. If he reaches Brest, Napoleon can cross to England. Calder waits for him with fifteen. For hours both fleets have groped towards each other in thick mist, and both have just turned without seeing it of the other.','Villeneuve hat Nelson in die Karibik gelockt und ist mit zwanzig Linienschiffen zurück. Erreicht er Brest, kann Napoleon nach England übersetzen. Calder erwartet ihn mit fünfzehn. Seit Stunden tasten sich beide Flotten in dichtem Nebel aufeinander zu, und beide haben eben gewendet, ohne es vom Gegner zu sehen.']],
    ['17:20',['Hero turns without orders','Die Hero wendet ohne Befehl'],['Captain Gardner of Hero suddenly sees the enemy sail past in the other direction. He turns at once, without a signal, and opens fire. Gravina leads the combined line with six Spanish ships.','Kapitän Gardner auf der Hero sieht den Gegner plötzlich in der anderen Richtung vorbeisegeln. Er wendet sofort, ohne Signal, und eröffnet das Feuer. An der Spitze der verbündeten Linie führt Gravina sechs spanische Schiffe.']],
    ['17:50',['One after another','Einer nach dem anderen'],['The ships behind Hero turn at the same place. Only Ajax sheers off to report to the admiral. Smoke mixes with the fog.','Die Schiffe hinter der Hero wenden an derselben Stelle. Nur die Ajax schert aus, um dem Admiral Meldung zu machen. Rauch mischt sich mit dem Nebel.']],
    ['18:30',['Every ship for herself','Jedes Schiff für sich'],['Nobody sees more than the nearest ships. Captains aim at the flashes of guns. Windsor Castle, Malta and Ajax have several opponents at once.','Niemand sieht mehr als die nächsten Schiffe. Die Kapitäne zielen auf das Mündungsfeuer. Windsor Castle, Malta und Ajax haben mehrere Gegner zugleich.']],
    ['19:15',['Three Spaniards drift away','Drei Spanier treiben ab'],['San Rafael, Firme and España are shot up and drift down into the British line. Pluton leaves her place to shield Firme, in vain. With Mont Blanc and Atlas she then saves España.','San Rafael, Firme und España sind zerschossen und treiben in die britische Linie. Die Pluton verlässt ihren Platz, um die Firme zu decken, vergeblich. Mit Mont Blanc und Atlas rettet sie dann die España.']],
    ['20:05',['Two flags come down','Zwei Flaggen fallen'],['Firme has almost no masts left and surrenders, a little later San Rafael too. Villeneuve learns only the next morning that he has lost two ships.','Die Firme hat kaum noch einen Mast und ergibt sich, wenig später auch die San Rafael. Villeneuve erfährt erst am nächsten Morgen, dass ihm zwei Schiffe fehlen.']],
    ['21:30',['Shots into the dark','Schüsse ins Dunkel'],['Calder has broken off the fight, but not all have seen his signal. The last guns fall silent an hour later.','Calder hat das Gefecht abgebrochen, doch nicht alle haben sein Signal gesehen. Die letzten Geschütze verstummen erst eine Stunde später.']],
    ['23 July~23. Juli'.split('~'),['Neither attacks again','Keiner greift wieder an'],['At daybreak the fleets lie 17 miles apart, much further than the map shows. Calder guards his prizes and is later reprimanded for it by a court-martial. Villeneuve turns to Spain. In August he sails to Cadiz instead of Brest, and the invasion of England is off.','Bei Tagesanbruch liegen die Flotten 17 Meilen auseinander, viel weiter als auf der Karte. Calder hütet seine Prisen und bekommt dafür später einen Verweis vom Kriegsgericht. Villeneuve läuft nach Spanien. Im August segelt er statt nach Brest nach Cádiz, und die Landung in England fällt aus.']]
  ],
  ships:ships.trim().split('\n').join('\n0 0 0\n')+'\n0 0 0',fates,grapples:[],
  guns:`1.1 3 HER ARG;1.05 3 ARG HER;1 1.3 ESP SIR;1.7 3.6 TRI TER;1.7 3.6 TER TRI;1.8 3.8 BAR AME;1.8 3.8 AME BAR;1.9 3.4 AGA ESP;1.9 3.4 ESP AGA;2.1 4.9 WIN SRA;2.1 4.8 SRA WIN;2.3 4.9 DEF FIR;2.3 4.7 FIR DEF;2.4 4.8 PWA PLU;2.4 4.8 PLU PWA;2.6 5 REP FIR;2.7 4.8 MBL REP;2.8 5 RAI ATL;2.8 5 ATL RAI
3.6 5 WIN ESP;3.7 4.9 ESP WIN;3.8 5.05 PWA SRA;3.6 5 AJA BER;3.6 5 BER AJA;3 5.4 GLO NEP;3 5.4 NEP GLO;3.1 5.6 WAR BUC;3.1 5.6 BUC WAR;3.2 5.8 THU FOR;3.2 5.8 FOR THU;3.2 5.8 MAL INT;3.2 5.8 INT MAL;3.4 5.6 SCI MAL;5.4 6.3 TRI ARG;5.4 6.2 TER BAR;5.6 6.3 PWA NEP`,
  fights:[[1.1,2,540,410,['Hero meets Gravina','Die Hero trifft auf Gravina'],'HER ARG SIR TER'],[2.2,3.6,470,470,['In the fog','Im Nebel'],'TRI BAR AGA WIN DEF TER AME ESP SRA FIR'],[3.6,5.1,440,510,['The Spanish ships adrift','Die treibenden Spanier'],'WIN PWA SRA FIR ESP PLU'],[3.2,5.7,590,430,['Malta and the rear','Malta und die Nachhut'],'GLO WAR THU MAL NEP BUC FOR INT']],
  sea:{
    printed:0,keep:[[0,0,1200,860]],
    metres:10,wind:304,swell:300,moon:false,ensigns:['blueEnsign','spanish','french'],nations:[0,2,1],flags:{PWA:'blue',GLO:'blue'},
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,38,268,.75,1.2,8],[1,35,271,.75,1.2,7],[2,29,276,.75,1.2,7],[3,22,283,.75,1.2,8],[4,14,290,.72,1.2,7],[5,5,298,.7,1.2,5],[6,-9,313,.65,1.1,3],[7,12,72,.55,1,1.5]],
    shots:[[0,'HER',420,330,9],[1,'HER',330,330,8],[2,'BAR',360,320,8],[3,'WIN',320,300,8],[4,'FIR',280,330,9],[5,'SRA',280,300,9],[6,'PWA',330,300,8],[7,'SRA',420,60,8]],
    views:[[['Whole battle','Ganze Schlacht'],[560,430],4200,330,30],['HER'],['WIN'],['PWA'],['MAL'],['ARG'],['SRA'],['FIR'],['BUC']]
  },
  totals:[[['British','Briten'],['15 ships of the line and 2 frigates','15 Linienschiffe und 2 Fregatten'],['39 killed and 159 wounded in the ships of the line, no ship lost','39 Tote und 159 Verwundete auf den Linienschiffen, kein Schiff verloren']],
    [['Spanish','Spanier'],['6 ships of the line','6 Linienschiffe'],['2 ships taken with 476 killed and wounded','2 Schiffe erobert, auf ihnen 476 Tote und Verwundete']],
    [['French','Franzosen'],['14 ships of the line and frigates','14 Linienschiffe und Fregatten'],['With the other Spanish ships 171 killed and wounded','Mit den übrigen Spaniern 171 Tote und Verwundete']]],
  notes:[
    ['The order of both lines, the turn of Hero, the way of Ajax, and the fate of San Rafael, Firme and España follow Clowes. In the fog nobody could record who fired at whom; most pairs of opponents here are simply those that lay abreast.','Die Reihenfolge beider Linien, die Wende der Hero, der Weg der Ajax und das Schicksal von San Rafael, Firme und España folgen Clowes. Im Nebel konnte niemand festhalten, wer auf wen feuerte; die meisten Gegner stehen hier nur deshalb zusammen, weil sie nebeneinander lagen.'],
    ['All courses are reconstructed and the distances shortened. Three frigates and a treasure ship towed by Sirène are left out. Losses per ship are not known for the combined fleet.','Alle Kurse sind rekonstruiert, die Entfernungen verkürzt. Drei Fregatten und ein Schatzschiff im Schlepp der Sirène fehlen. Verluste je Schiff sind für die verbündete Flotte nicht bekannt.'],
    ['3D ships are typical of their rate. The British ensign and the colours of the ships’ sides are assumed. The fog is thinner than it was, or nothing could be seen.','Die 3D-Schiffe sind typisch für ihre Größe. Die britische Flagge am Heck und die Farben der Bordwände sind angenommen. Der Nebel ist dünner als damals, sonst wäre nichts zu sehen.']
  ],
  links:[['Clowes, The Royal Navy, vol. 5','https://archive.org/details/royalnavyhistory05clowuoft']]
})
