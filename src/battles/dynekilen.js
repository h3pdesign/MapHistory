import {seaBattle} from './build.js'
import {squadrons} from './squadrons.js'
import ground from './dynekilen-ground.js'

// The format of a ship is described in trafalgar.js. The ways of the ships stand below.
const ships=`
HVI|0|frigate|Hvide Ørn|Capt Lemvig|30||||||oak|eagle
VIN|0|brig|Vindhunden|Capt Grib|16||||||oak|hound
HJA|0|greatfrigate|Hjælperen|Capt Tordenskiold|46||||||oak|helper
ARK|0|frigate|Arca Noæ|Capt de l’Étang|24||||||oak|ark
CHG|0|galley|Charlotte Amalia|Lieut M. Tønder|7||||||merchant|storm
LOU|0|galley|Louisa|Lieut C. Tønder|7||||||merchant|storm
PRC|0|galley|Prinds Christian|Lieut Dahl|7||||||merchant|tow
STE|1|frigate|Stenbocken|Capt Schruuf|24|||||6|oakBlue|pram
PRO|1|galley|Proserpina||14|||||6.3|merchant|taken
LUC|1|galley|Lucretia||13|||||6.3|merchant|taken
HEC|1|galley|Hecla||13||||||merchant|burnt
ULY|1|galley|Ulysses||6|||||6.3|merchant|taken
ACH|1|galliot|Achilles||5|||||6.3|merchant|taken
POL|1|galliot|Pollux||5|||||6.3|merchant|taken
HEK|1|galliot|Hector||5|||||6.3|merchant|useless
CAS|1|galliot|Castor||5||||||merchant|burnt
TRA|1|merchant|Transport 1|||||||6.4|merchant|cargo
TRB|1|merchant|Transport 2|||||||6.4|merchant|cargo
TRC|1|merchant|Transport 3|||||||6.4|merchant|cargo
TRD|1|merchant|Transport 4||||||||merchant|wreck
TRE|1|merchant|Transport 5||||||||merchant|wreck
BAT|1|fort|Battery on the islet~Batterie auf der kleinen Insel||6||||||black|battery`

const fates={
  eagle:['Leads the way in and fights the Stenbocken','Läuft voran und kämpft gegen die Stenbocken'],
  hound:['Anchors in the middle of the basin','Ankert mitten im Becken'],
  helper:['A pram: a flat floating battery that hardly sails. Tordenskiold’s flagship. Drifts aground beneath the enemy guns','Ein Prahm, eine flache schwimmende Batterie, die kaum segelt. Tordenskiolds Flaggschiff. Treibt unter den feindlichen Geschützen auf Grund'],
  ark:['A smaller pram. Helps to silence the islet','Ein kleinerer Prahm. Hilft, die kleine Insel zum Schweigen zu bringen'],
  storm:['Tows the Hjælperen in, then lands her men on the islet','Schleppt die Hjælperen hinein und setzt dann ihre Leute auf der kleinen Insel ab'],
  tow:['Helps to tow the big prams','Hilft, die großen Prahme zu schleppen'],
  pram:['The strongest Swedish ship. Strikes soon after one o’clock and is taken away','Das stärkste schwedische Schiff. Streicht bald nach ein Uhr die Flagge und wird mitgenommen'],
  taken:['Run ashore by her crew, pulled off by the Danes and taken away','Von der Besatzung auf den Strand gesetzt, von den Dänen freigeschleppt und mitgenommen'],
  useless:['Taken, but probably found useless and destroyed','Erbeutet, aber wohl unbrauchbar und zerstört'],
  burnt:['Run ashore and burnt','Auf den Strand gesetzt und verbrannt'],
  cargo:['Loaded with supplies for the Swedish army. Taken away','Beladen mit Nachschub für das schwedische Heer. Wird mitgenommen'],
  wreck:['Loaded with supplies. Burnt, because she cannot be brought away','Beladen mit Nachschub. Verbrannt, weil sie nicht mitzunehmen ist'],
  battery:['Six 12-pounders on a rock. Stormed about one o’clock, the guns are spiked','Sechs Zwölfpfünder auf einem Felsen. Gegen ein Uhr gestürmt, die Geschütze werden vernagelt']
}

const paths=squadrons([['HVI VIN HJA ARK CHG LOU PRC','0 170 612 78; .5 330 590 85; .8 400 553 58; .95 445 525 70; 1.1 500 507 72; 1.5 650 448 68; 1.9 775 386 60; 2 800 368 45',18]],`
HVI 1.9 9 1.9 775 386 60; 2.2 818 325 25; 2.4 836 296 10; 3 838 292 5; 7 838 292 5
VIN 1.9 9 2 780 382 60; 2.3 826 338 45; 2.45 836 330 20; 3 838 328 5; 7 838 328 5
HJA 1.9 9 2 760 392 65; 2.3 800 366 60; 2.5 812 358 50; 3.6 813 357 50; 4 845 344 80; 4.4 874 331 70; 4.7 885 323 60; 5 890 319 45; 6.6 890 319 45; 7 868 344 260
ARK 1.9 9 2 742 402 66; 2.3 798 378 66; 2.6 850 366 80; 3 860 364 60; 4.8 860 364 60; 5.1 880 347 50; 7 880 347 50
CHG 1.9 9 2 724 412 66; 2.6 800 384 66; 3.4 806 378 60; 3.7 822 360 60; 4 858 338 80; 4.4 890 330 90; 4.7 905 326 60; 4.95 915 317 30; 5.8 915 317 30; 6.4 925 332 160; 7 925 334 170
LOU 1.9 9 2 706 420 66; 2.6 782 388 66; 3.4 789 386 60; 3.7 822 372 65; 4 860 350 80; 4.4 895 344 85; 4.7 918 334 50; 4.95 927 321 330; 5.8 927 321 330; 6.4 938 334 160; 7 938 336 170
PRC 1.9 9 2 690 427 66; 2.6 765 396 66; 4 770 393 66; 7 771 393 66`)

// Swedes: at their places, some of them run ashore, then the prizes are pulled off
for(const [code,...points] of [
  ['STE',[0,872,278,205],[7,872,278,205]],
  ['PRO',[0,860,257,205],[5.7,860,257,205],[6.1,853,252,290],[6.8,853,252,290],[7.1,856,262,200]],
  ['LUC',[0,884,250,205],[5.7,884,250,205],[6.1,868,238,290],[6.8,868,238,290],[7.1,878,250,200]],
  ['HEC',[0,902,236,205],[5.7,902,236,205],[6.1,885,221,290],[9,885,221,290]],
  ['ULY',[0,918,216,205],[5.7,918,216,205],[6.1,936,212,80],[6.8,936,212,80],[7.1,926,214,200]],
  ['ACH',[0,915,250,205],[5.7,915,250,205],[6.1,933,248,80],[6.8,933,248,80],[7.1,908,250,220]],
  ['POL',[0,922,196,200],[5.7,922,196,200],[6.1,944,193,80],[6.8,944,193,80],[7.1,936,194,200]],
  ['HEK',[0,914,180,200],[5.7,914,180,200],[6.1,905,176,290],[9,905,176,290]],
  ['CAS',[0,935,172,200],[5.7,935,172,200],[6.1,958,172,80],[9,958,172,80]],
  ['TRA',[0,930,150,200],[7.1,930,150,200]],['TRB',[0,948,143,200],[7.1,948,143,200]],['TRC',[0,938,122,200],[7.1,938,122,200]],
  ['TRD',[0,958,112,200],[9,958,112,200]],['TRE',[0,947,92,200],[9,947,92,200]]
])paths[code]=points
paths.BAT=[[0,909,295,235],[9,909,295,235]]

// The way out, one after another through the narrows. From the basin to the gate each ship takes her own way.
const gate=[[790,376],[720,414],[650,448],[580,480],[505,506],[486,513],[445,525],[400,553],[330,590],[250,602],[170,614],[90,652],[20,680]]
const start={PRC:0,HVI:1,VIN:2,HJA:3,ARK:4,CHG:5,LOU:6,STE:7,PRO:8,LUC:9,ACH:10,ULY:11,POL:12,TRA:13,TRB:14,TRC:15}
const via={PRO:[[852,300]],LUC:[[860,300]],ACH:[[872,290]],ULY:[[888,260],[865,300]],POL:[[890,258],[865,300]],TRA:[[892,255],[865,300]],TRB:[[925,185],[890,258],[865,300]],TRC:[[925,185],[890,258],[865,300]]}
for(const [code,k] of Object.entries(start)){
  const pace=700,join=7.86+k*.028,way=[paths[code].at(-1).slice(1,3),...(via[code]||[]),[832,346],...gate]
  if(code==='PRC')way.splice(1,way.length-gate.length-1)
  const sums=[0];for(let i=1;i<way.length;i++)sums.push(sums[i-1]+Math.hypot(way[i][0]-way[i-1][0],way[i][1]-way[i-1][1]))
  const toGate=sums[way.length-gate.length],times=sums.map(s=>join+(s-toGate)/pace)
  const [t,x,y,h]=paths[code].at(-1),turn=(a,b)=>Math.atan2(b[0]-a[0],a[1]-b[1])*180/Math.PI
  if(times[0]-.3>t)paths[code].push([times[0]-.3,x,y,h])
  way.forEach((p,i)=>{if(i&&times[i]<9)paths[code].push([times[i],...p,turn(way[Math.max(0,i-1)],way[Math.min(way.length-1,i+1)])])})
  const i=times.findIndex(v=>v>=9);if(i>0){const f=(9-times[i-1])/(times[i]-times[i-1]);paths[code].push([9,...[0,1].map(n=>way[i-1][n]+(way[i][n]-way[i-1][n])*f),turn(way[i-1],way[i])])}
}

export default seaBattle({
  old:true,paths,
  id:'dynekilen',title:['Battle of Dynekilen','Gefecht im Dynekilen'],colours:['#a81f2d','#2459a8'],
  commands:['Tordenskiold','Strömstierna'],
  plan:{height:900,drawn:true,coast:true},
  armies:[['Danes and Norwegians','Dänen und Norweger'],['Swedes','Schweden']],
  phases:[
    ['05:45',['Into the fjord','In den Fjord'],['In July 1716 Charles XII of Sweden besieges the fortress of Fredriksten in Norway. His guns and food come by sea, and the convoy has put into the Dynekilen, a narrow fjord just south of the border. Peter Tordenskiold, 25 years old, learns of it from fishermen and sails in with seven ships.','Im Juli 1716 belagert Karl XII. von Schweden die norwegische Festung Fredriksten. Geschütze und Essen kommen über See, und der Geleitzug liegt im Dynekilen, einem engen Fjord dicht südlich der Grenze. Der 25-jährige Peter Tordenskiold erfährt es von Fischern und läuft mit sieben Schiffen ein.']],
    ['06:45',['Through the narrows','Durch die Enge'],['At its narrowest the way is hardly sixty metres wide between the rocks. There is just enough wind from the west to carry the ships in. Nobody will be able to turn round.','An der engsten Stelle ist der Weg zwischen den Felsen kaum sechzig Meter breit. Der Wind aus Westen reicht gerade, um die Schiffe hineinzutragen. Umkehren kann hier keiner.']],
    ['07:30',['The first shots','Die ersten Schüsse'],['The basin opens. The Swedes lie across it with a pram, their galleys and a battery of six guns on an islet. The Danes anchor and open fire.','Das Becken öffnet sich. Quer darin liegen die Schweden mit einem Prahm, ihren Galeeren und einer Batterie von sechs Geschützen auf einer kleinen Insel. Die Dänen ankern und eröffnen das Feuer.']],
    ['09:00',['Calm and smoke','Windstille und Rauch'],['The wind dies. Smoke fills the basin until nobody can see the enemy. For hours both sides fire at the flashes.','Der Wind schläft ein. Rauch füllt das Becken, bis keiner den Gegner mehr sieht. Stundenlang schießen beide Seiten auf das Mündungsfeuer.']],
    ['11:00',['The Hjælperen comes up','Die Hjælperen rückt vor'],['The Swedish fire grows weaker. Galleys tow the heavy Hjælperen closer. One of the lines parts and she drifts aground right under the battery, where all her guns on that side can reach it.','Das schwedische Feuer wird schwächer. Galeeren schleppen die schwere Hjælperen näher heran. Eine Leine bricht, sie treibt genau unter der Batterie auf Grund, und dort kann sie diese mit einer ganzen Seite beschießen.']],
    ['12:45',['Storm on the islet','Sturm auf die kleine Insel'],['The brothers Tønder run their two galleys against the rock and storm the battery. The guns are spiked.','Die Brüder Tønder setzen ihre beiden Galeeren an den Felsen und stürmen die Batterie. Die Geschütze werden vernagelt.']],
    ['13:15',['The Stenbocken strikes','Die Stenbocken streicht die Flagge'],['The Swedish pram gives up. The crews of the galleys run their ships ashore and take to the woods. Now Tordenskiold wants more than a victory: he wants the ships.','Der schwedische Prahm gibt auf. Die Besatzungen der Galeeren setzen ihre Schiffe auf den Strand und fliehen in den Wald. Nun will Tordenskiold mehr als einen Sieg: Er will die Schiffe.']],
    ['17:00',['Under fire from the woods','Feuer aus dem Wald'],['Swedish soldiers arrive on the heights and shoot at everything that moves. The Danes pull the prizes off the shore all the same. What cannot float is burnt.','Auf den Höhen erscheinen schwedische Soldaten und schießen auf alles, was sich bewegt. Die Dänen schleppen die Beute trotzdem frei. Was nicht schwimmt, wird verbrannt.']],
    ['21:00',['The way out','Der Weg hinaus'],['The long column passes back through the narrows, towed and rowed, between musket fire from both banks. The rocks are so near that every ball reaches the decks.','Geschleppt und gerudert zieht die lange Reihe durch die Enge zurück, zwischen Musketenfeuer von beiden Ufern. Die Felsen sind so nah, dass jede Kugel die Decks erreicht.']],
    [['9 July 02:30','9. Juli 02:30'],['Without guns and bread','Ohne Geschütze und Brot'],['In the grey of the morning the last ship is out of range. Charles XII has lost his supplies and gives up the siege. Tordenskiold is a commodore at 25, gets a gold medal and is remembered in Norway and Denmark to this day.','Im Morgengrauen ist das letzte Schiff außer Reichweite. Karl XII. hat seinen Nachschub verloren und bricht die Belagerung ab. Tordenskiold ist mit 25 Jahren Kommandeur, bekommt eine goldene Medaille und ist in Norwegen und Dänemark bis heute bekannt.']]
  ],
  ships,fates,grapples:[],
  fire:{HEC:[6.9,8.6],CAS:[7,8.7],HEK:[7.2,8.7],TRD:[7.1,9],TRE:[7.3,9]},
  guns:`2.35 5.9 HVI STE;2.3 5.95 STE HVI;2.5 5.8 VIN STE;2.6 5 STE VIN;2.55 5.5 PRO HVI;2.6 5.6 HVI PRO;2.65 5.4 LUC VIN;2.7 4.4 HEC HVI;2.6 4.9 BAT VIN;2.7 4.95 BAT ARK;2.7 5 ARK BAT;2.7 3.5 HJA STE;4.6 5.9 HJA STE;4.75 5 HJA BAT;4.6 4.95 BAT HJA;2.9 4.4 ACH ARK;4.8 5 CHG BAT`,
  fights:[[2.3,4,860,300,['Fire in the basin','Feuer im Becken'],'HVI VIN HJA ARK STE PRO LUC BAT'],[4,5.95,900,305,['The battery on the islet','Die Batterie auf der kleinen Insel'],'HJA CHG LOU ARK BAT STE'],[8,8.8,480,515,['Musket fire in the narrows','Musketenfeuer in der Enge'],'PRC HVI HJA STE']],
  sea:{
    printed:0,keep:[[0,0,1200,900]],
    metres:4,wind:270,swell:270,ensigns:['danish','sweden'],jack:'danish',nations:[0,0],flags:{HJA:'danish'},anchored:true,moon:false,ground,
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,14,70,.35,.12,.35],[1,21,82,.35,.1,.3],[2,28,92,.35,.08,.3],[3,39,112,.35,.05,.35],[4,50,146,.35,.05,.35],[5,53,190,.35,.06,.3],[6,52,206,.35,.08,.3],[7,28,268,.4,.1,.3],[8,3,316,.4,.1,.4],[8.5,-7,350,.4,.1,.4],[9,-4,28,.4,.12,.4]],
    shots:[[0,'HVI',210,120,16],[1,'HVI',190,200,18],[2,'HVI',240,230,14],[3,'STE',260,200,14],[4,'HJA',220,200,14],[5,'BAT',220,190,15],[6,'STE',240,240,14],[7,'HEC',280,170,14],[8,'HJA',230,120,20],[9,'HVI',260,70,14]],
    views:[[['The basin','Das Becken'],[880,290],1300,215,26],[['The whole fjord','Der ganze Fjord'],[560,440],3600,200,32],['HJA'],['HVI'],['STE'],['CHG'],['BAT']]
  },
  totals:[[['Danes and Norwegians','Dänen und Norweger'],['7 ships with 137 guns, all shown','7 Schiffe mit 137 Geschützen, alle gezeigt'],['19 killed and 57 wounded, no ship','19 Tote und 57 Verwundete, kein Schiff']],
    [['Swedes','Schweden'],['1 pram, 4 galleys, 4 half-galleys, 6 guns ashore, some large boats and 14 to 29 transports. 14 ships shown','1 Prahm, 4 Galeeren, 4 Halbgaleeren, 6 Geschütze an Land, einige große Boote und 14 bis 29 Transporter. 14 Schiffe gezeigt'],['The whole flotilla taken or destroyed, men not known','Die ganze Flottille erbeutet oder zerstört, Verluste an Menschen unbekannt']]],
  strengthNote:['Guns after Anderson.','Geschütze nach Anderson.'],
  notes:[
    ['Ships and losses follow R. C. Anderson, Naval Wars in the Baltic, the course of the day Store norske leksikon and Lokalhistoriewiki. Danish lists also name the galley Wrede as blown up. Swedish lists do not have her, and she lay in Gothenburg a year later, so she is not shown here.','Schiffe und Verluste folgen R. C. Anderson, Naval Wars in the Baltic, der Verlauf des Tages dem Store norske leksikon und dem Lokalhistoriewiki. Dänische Listen nennen auch die Galeere Wrede als gesprengt. In schwedischen fehlt sie, und ein Jahr später lag sie in Göteborg, daher fehlt sie hier.'],
    ['Where each ship lay in the basin and which rock carried the battery is assumed from the descriptions. The shore is today’s, the land has risen a little since.','Wo jedes Schiff im Becken lag und welcher Felsen die Batterie trug, ist nach den Beschreibungen angenommen. Das Ufer ist das heutige, das Land hat sich seither etwas gehoben.'],
    ['The three prams were flat, clumsy ships with little sail. In 3D they look like frigates of the time, because no model of them exists here.','Die drei Prahme waren flache, plumpe Schiffe mit wenig Segeln. In 3D sehen sie wie Fregatten der Zeit aus, weil es hier kein Modell von ihnen gibt.']
  ],
  links:[['Anderson, Naval Wars in the Baltic','https://archive.org/details/navalwarsinbalti00andeuoft'],['Store norske leksikon, Slaget ved Dynekilen','https://snl.no/slaget_ved_Dynekilen'],['Lokalhistoriewiki, Slaget i Dynekilen','https://lokalhistoriewiki.no/wiki/Slaget_i_Dynekilen']]
})
