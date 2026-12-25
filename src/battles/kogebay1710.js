import {seaBattle} from './build.js'
import {duels,squadrons} from './squadrons.js'
import ground,{shoals} from './kogebay1710-ground.js'

// The format of a ship is described in trafalgar.js. The ways of the ships stand below, by group.
const ships=`
DAN|0|90|Dannebroge|Capt Iver Huitfeldt|94|||nearly 600 men~fast 600 Mann|||oak|huitfeldt
MAR|0|80|Mars||80||||||oak|weather
BES|0|64|Beskjermer||64||||||oak|weather
CHV|0|100|Christianus V||100||||||oak|weather
OLD|0|54|Oldenborg||52||||||oak|weather
ELE|0|90|Elephant|Admiral Ulrik Christian Gyldenløve|90||||||oak|chief
FQU|0|112|Fredericus IV||110||||||oak|afloat
JUS|0|90|Justitia||90||||||oak|jury
NOR|0|84|Norske Løve||82||||||oak|afloat
TLO|0|80|Tre Løver||78||||||oak|afloat
PCH|0|74|Prinds Christian||76||||||oak|afloat
SHE|0|74|Sophia Hedevig||76||||||oak|afloat
WED|0|72|Wenden||72||||||oak|afloat
LOU|0|70|Dronning Louisa||70||||||oak|afloat
HAF|0|70|Haffru||70||||||oak|afloat
EBE|0|64|Ebenetzer||64||||||oak|afloat
CAM|0|60|Charlotte Amalia||60||||||oak|afloat
ASO|0|60|Anna Sophie||60||||||oak|afloat
SVN|0|60|Svan||60||||||oak|afloat
FRI|0|56|Fredericus III||56||||||oak|afloat
TOM|0|54|Tomler||52||||||oak|afloat
SVF|0|54|Sværdfisk||52||||||oak|afloat
NEL|0|54|Nelleblad||52||||||oak|afloat
FYE|0|50|Fyen||50||||||oak|afloat
DLM|0|50|Delmenhorst||50||||||oak|afloat
ISL|0|50|Island||50||||||oak|afloat
TRA|0|merchant|Transport 1||||||||merchant|transport
TRB|0|merchant|Transport 2||||||||merchant|transport
TRC|0|merchant|Transport 3||||||||merchant|transport
TRD|0|merchant|Transport 4||||||||merchant|transport
TRE|0|merchant|Transport 5||||||||merchant|transport
TRF|0|merchant|Transport 6||||||||merchant|transport
ENI|1|90|Enighet||94||||||oakBlue|afloat
KAR|1|70|Karlskrona||70||||||oakBlue|afloat
TKN|1|84|Tre Kronor||86||||||oakBlue|burnt
PUL|1|80|Prinsessa Ulrika||80||||||oakBlue|burnt
SMA|1|70|Småland||70||||||oakBlue|afloat
BRE|1|64|Bremen||64||||||oakBlue|afloat
PCF|1|72|Prins Carl Fredrik||72||||||oakBlue|afloat
PHE|1|80|Prinsessa Hedvig||80||||||oakBlue|afloat
SVE|1|84|Sverige||82||||||oakBlue|afloat
GOT|1|74|Göta||76||||||oakBlue|afloat
GLE|1|90|Göta Lejon|Admiral Hans Wachtmeister|90||||||oakBlue|first
NOS|1|74|Nordstjerna||76||||||oakBlue|afloat
FAM|1|62|Fredrika Amalia||62||||||oakBlue|afloat
SKA|1|68|Skåne||68||||||oakBlue|afloat
WEN|1|84|Wenden (Swedish)~Wenden (schwedisch)||82||||||oakBlue|afloat
WES|1|62|Westmanland||62||||||oakBlue|afloat
PCA|1|74|Prins Carl||76||||mt2.4||oakBlue|topmast
WAC|1|56|Wachtmeister||56||||||oakBlue|afloat
POM|1|56|Pommern||56||||||oakBlue|afloat
SOD|1|56|Södermanland||56||||||oakBlue|afloat
VER|1|54|Werden||54||||||oakBlue|afloat`

const fates={
  afloat:['Hardly gets into action','Kommt kaum zum Schuss'],
  huitfeldt:['Catches fire at the first shots, anchors so as not to endanger the others, fires on for more than an hour and blows up. Between three and nine men live','Gerät bei den ersten Schüssen in Brand, ankert, um die anderen nicht zu gefährden, feuert über eine Stunde weiter und fliegt in die Luft. Drei bis neun Mann überleben'],
  weather:['One of the five Danish ships furthest to windward, the only ones to fight','Eines der fünf dänischen Schiffe am weitesten in Luv, die als einzige kämpfen'],
  chief:['Flagship of the 32-year-old Gyldenløve, a son of King Christian V','Flaggschiff des 32-jährigen Gyldenløve, eines Sohnes von König Christian V.'],
  jury:['Sails under makeshift masts after a storm','Segelt nach einem Sturm mit Notmasten'],
  transport:['One of the transports for troops against Sweden','Einer der Transporter für Truppen gegen Schweden'],
  burnt:['Misses her turn off Amager and runs hard aground. Burnt by her own side the next day','Verpasst vor Amager die Wende und läuft fest auf Grund. Am nächsten Tag von den eigenen Leuten verbrannt'],
  first:['Fires the first shots','Gibt die ersten Schüsse ab'],
  topmast:['Loses her main topmast in the turn','Verliert beim Drehen die Großmarsstenge']
}

const swedes='ENI KAR TKN PUL SMA BRE PCF PHE SVE GOT GLE NOS FAM SKA WEN WES PCA WAC POM SOD VER'
const paths=squadrons([
  [swedes,'0 1180 720 50 12.5 310; 1 1050 625 50 12.5 308; 1.6 915 615 50 12.5 225; 2.15 811 684 50 12.5 225; 2.4 798 690 50 12.5 320; 2.65 796 684 50 12.5 48; 2.95 815 662 48 12.5'],
  [swedes,'3.1 826 652 50; 4 925 520 30; 4.7 980 385 20; 5 1004 330 50; 5.25 1030 338 140; 5.6 1032 400 192; 6.35 977 553 205; 6.95 930 655 208; 7.3 921 672 208; 8 921 673 208',12.5],
  ['MAR BES CHV OLD','0 632 690 200 14 124; 1.1 632 690 200 14 124; 1.6 640 672 200 14 40; 2.2 690 640 200 14 40; 2.7 700 668 200 14 200; 3.2 662 725 200 14; 4 610 850 200 14; 5 590 910 200 14; 6 580 950 200 14 180; 6.4 580 951 200 14 130; 8 580 951 200 14 128'],
  ['ELE FQU JUS NOR TLO PCH','0 545 650 200 14 124; 1.1 545 650 200 14 124; 1.6 550 638 200 14 40; 2.4 610 575 200 14 40; 2.9 612 600 200 14 200; 4 560 740 200 14; 5 590 820 195 14; 6 604 892 200 14 180; 6.4 604 893 200 14 130; 8 604 893 200 14 128'],
  ['SHE WED LOU HAF EBE CAM ASO','0 470 640 200 14 124; 1.2 470 640 200 14 124; 1.7 474 630 200 14 40; 2.6 540 560 200 14 40; 3.1 540 590 200 14 200; 4.2 530 680 190 14; 5.2 600 740 180 14; 6.1 634 808 200 14 180; 6.5 634 809 200 14 130; 8 634 809 200 14 128'],
  ['SVN FRI TOM SVF NEL FYE DLM ISL','0 395 640 200 14 124; 1.2 395 640 200 14 124; 1.8 400 628 200 14 40; 2.7 470 545 200 14 40; 3.3 480 565 200 14 200; 4.4 520 600 170 14; 5.4 640 640 150 14; 6.2 668 712 200 14 180; 6.6 668 713 200 14 130; 8 668 713 200 14 128']
],`
DAN 0 8 0 636 724 124; 1.1 636 724 124; 1.6 650 706 40; 2.2 690 668 40; 2.65 700 690 190; 3 684 722 180; 3.25 677 727 130; 4 677 727 126
TKN 4.6 8 4.7 966 412 25; 5 979 342 30; 5.25 988 308 25; 5.45 990 298 20; 8 990 297 20
PUL 4.6 8 4.7 958 426 25; 5 984 360 40; 5.25 1024 316 50; 5.4 1034 306 50; 8 1035 305 50
TRA 0 8 0 330 560 124; 8 330 561 124
TRB 0 8 0 318 610 124; 8 318 611 124
TRC 0 8 0 300 660 124; 8 300 661 124
TRD 0 8 0 292 570 124; 8 292 571 124
TRE 0 8 0 272 620 124; 8 272 621 124
TRF 0 8 0 262 690 124; 8 262 691 124`)

export default seaBattle({
  old:true,paths,
  id:'kogebay1710',title:['Battle of Køge Bay, 1710','Seeschlacht in der Køgebucht 1710'],colours:['#a81f2d','#2459a8'],
  commands:['Gyldenløve','Wachtmeister'],
  plan:{height:1050,drawn:true},
  armies:[['Danes and Norwegians','Dänen und Norweger'],['Swedes','Schweden']],
  phases:[
    ['09:00',['Sails in the south-east','Segel im Südosten'],['On 4 October 1710 the Danish fleet lies at anchor in Køge Bay among a crowd of transports. Storms have broken its masts, one man in seven is ill. Twenty-one large sails come up before the wind. They are taken for the transports expected from Danzig.','Am 4. Oktober 1710 liegt die dänische Flotte in der Køgebucht vor Anker, mitten zwischen Transportern. Stürme haben ihr Masten gebrochen, jeder siebte Mann ist krank. Mit dem Wind kommen einundzwanzig große Segel auf. Man hält sie für die Transporter, die aus Danzig erwartet werden.']],
    ['11:00',['They are Swedes','Es sind Schweden'],['Only now is it clear what is coming: the whole fleet from Karlskrona under the old Admiral Wachtmeister. The Danes clear for action, but among the transports they cannot form a line.','Erst jetzt wird klar, wer da kommt: die ganze Flotte aus Karlskrona unter dem alten Admiral Wachtmeister. Die Dänen machen klar zum Gefecht, doch zwischen den Transportern lässt sich keine Linie bilden.']],
    ['13:00',['Groups instead of a line','Gruppen statt einer Linie'],['The Danes try to work out to windward in several bunches, one behind the other. The Swedes shorten sail, turn first south-west and then together north-east, in good order and to windward.','Die Dänen versuchen, in mehreren Haufen hintereinander nach Luv zu kreuzen. Die Schweden kürzen die Segel, drehen erst nach Südwesten und dann gemeinsam nach Nordosten, in guter Ordnung und in Luv.']],
    ['14:15',['Fire in the Dannebroge','Feuer auf der Dannebroge'],['Wachtmeister opens fire. The Dannebroge, furthest out of all, has hardly answered when she is alight, probably from her own guns firing into the wind. If Captain Iver Huitfeldt runs for the shore, he will drift burning through the fleet. He drops anchor and goes on firing.','Wachtmeister eröffnet das Feuer. Die Dannebroge, am weitesten draußen, hat kaum geantwortet, da brennt sie, wohl durch die eigenen Geschütze, die gegen den Wind feuern. Läuft Kapitän Iver Huitfeldt zum Ufer, treibt er brennend durch die Flotte. Er wirft Anker und feuert weiter.']],
    ['15:30',['The powder catches','Das Pulver fängt Feuer'],['The Dannebroge blows up with nearly 600 men. Some accounts say that three survive, others nine. Later poets make her captain a national hero, and a column in Copenhagen carries his name.','Die Dannebroge fliegt mit fast 600 Mann in die Luft. Drei überleben, sagen die einen, neun die anderen. Spätere Dichter machen ihren Kapitän zum Nationalhelden, eine Säule in Kopenhagen trägt seinen Namen.']],
    ['16:30',['The shoals of Amager','Die Untiefen vor Amager'],['The Swedes have to go about one after another off Amager. In the rising gale Tre Kronor and Prinsessa Ulrika do not come round and run hard aground.','Vor Amager müssen die Schweden nacheinander wenden. Im aufkommenden Sturm kommen die Tre Kronor und die Prinsessa Ulrika nicht herum und laufen fest auf Grund.']],
    ['17:30',['Too much wind','Zu viel Wind'],['It blows too hard to fight. Wachtmeister anchors between Amager and Stevns, and an hour later the Danes do the same, some four kilometres to leeward.','Für einen Kampf bläst es zu stark. Wachtmeister ankert zwischen Amager und Stevns, eine Stunde später tun es ihm die Dänen gut vier Kilometer weiter in Lee gleich.']],
    [['5 October','5. Oktober'],['Two ships burnt','Zwei Schiffe verbrannt'],['The stranded ships cannot be moved. Wachtmeister takes off their crews and has them set on fire.','Die gestrandeten Schiffe sind nicht zu bewegen. Wachtmeister holt die Besatzungen ab und lässt sie anzünden.']],
    [['The following days','Die folgenden Tage'],['The landing is off','Die Landung fällt aus'],['On 6 October empty transports from Danzig sail straight into the Swedish fleet; 24 are caught. On the 7th the Swedes sail home. The plan to land an army in Scania this year is given up. Divers have since raised guns and other remains of the Dannebroge.','Am 6. Oktober laufen leere Transporter aus Danzig geradewegs in die schwedische Flotte, 24 werden gefasst. Am 7. segeln die Schweden heim. Der Plan, in diesem Jahr ein Heer in Schonen zu landen, ist aufgegeben. Taucher haben seither Geschütze und andere Reste der Dannebroge geborgen.']]
  ],
  ships,fates,
  grapples:[],
  guns:duels([3.02,3.95,'DAN-GLE DAN-GOT'],[3.1,3.9,'MAR-NOS BES-FAM CHV-SKA OLD-WEN MAR-GOT'],[3.4,3.95,'DAN-NOS DAN-FAM CHV-WES']),
  fire:{DAN:[3.08,4],TKN:[7.1,8],PUL:[7.15,8]},blast:{DAN:4},
  fights:[[3,4,690,740,['The last hour of the Dannebroge','Die letzte Stunde der Dannebroge'],'DAN GLE GOT NOS'],[3.1,3.9,650,800,['The other four to windward','Die anderen vier in Luv'],'MAR BES CHV OLD FAM SKA'],[5,8,1010,310,['Aground off Amager','Gestrandet vor Amager'],'TKN PUL']],
  sea:{
    printed:0,keep:[[0,0,1200,1050]],
    metres:15,wind:124,swell:124,ensigns:['danish','sweden'],jack:'danish',nations:[0,0],flags:{ELE:'danish'},approach:[-1,1.8],moon:false,ground,shoals,anchored:true,
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,20,130,.5,1.2,.4],[1,27,158,.55,1.3,.35],[2,29,188,.55,1.5,.35],[3,25,208,.6,1.7,.35],[4,18,226,.65,1.9,.4],[5,11,239,.75,2.2,.5],[6,3,252,.85,2.5,.6],[6.5,-4,262,.85,2.5,.6],[7,18,130,.85,2.4,.55],[8,24,150,.6,1.7,.4]],
    shots:[[0,'ELE',900,150,14],[1,'ELE',560,60,10],[2,'GLE',560,250,10],[3,'DAN',400,220,9],[4,'DAN',520,300,10],[5,'TKN',460,200,10],[6,'GLE',560,60,9],[7,'TKN',420,150,10],[8,'ELE',620,60,10]],
    views:[[['Whole battle','Ganze Schlacht'],[700,650],8200,300,28],['DAN'],['GLE'],['CHV'],['ELE'],['TKN'],['ENI']]
  },
  totals:[[['Danes and Norwegians','Dänen und Norweger'],['26 ships of the line with 1,808 guns, all shown, and many transports','26 Linienschiffe mit 1.808 Geschützen, alle gezeigt, und viele Transporter'],['1 ship of the line with nearly 600 men','1 Linienschiff mit fast 600 Mann']],
    [['Swedes','Schweden'],['21 ships of the line with 1,512 guns, all shown','21 Linienschiffe mit 1.512 Geschützen, alle gezeigt'],['2 ships of the line, crews saved','2 Linienschiffe, Besatzungen gerettet']]],
  strengthNote:['Guns after Anderson.','Geschütze nach Anderson.'],
  notes:[
    ['Course, lists and times follow R. C. Anderson, Naval Wars in the Baltic. The Dannebroge burns at the place of her wreck, 55° 29.5′ N, 12° 30.1′ E. Anderson counts three survivors, a diary of the time nine.','Verlauf, Listen und Zeiten folgen R. C. Anderson, Naval Wars in the Baltic. Die Dannebroge brennt an der Stelle ihres Wracks, 55° 29,5′ N, 12° 30,1′ O. Anderson zählt drei Überlebende, ein Tagebuch der Zeit neun.'],
    ['Which ship stood where within the Danish groups and the Swedish line is not recorded and assumed here, except for the five ships to windward and the Göta Lejon in the middle. The place where the two ships ran aground and the outline of the shoals are only approximate, and six transports stand for a large number. Copenhagen’s modern coast on Amager is partly removed.','Welches Schiff innerhalb der dänischen Gruppen und der schwedischen Linie wo stand, ist nicht überliefert und hier angenommen, außer bei den fünf Schiffen in Luv und der Göta Lejon in der Mitte. Die Strandungsstelle der beiden Schiffe und der Umriss der Untiefen sind nur ungefähr, und sechs Transporter stehen für viele. Die moderne Küste von Amager ist teilweise zurückgenommen.'],
    ['The 3D ships are typical of the late 17th century, when many of them were built, not portraits.','Die 3D-Schiffe sind typisch für das späte 17. Jahrhundert, aus dem viele von ihnen stammen, keine Porträts.']
  ],
  links:[['Anderson, Naval Wars in the Baltic','https://archive.org/details/navalwarsinbalti00andeuoft'],['The wreck of the Dannebroge (Vragguiden, in Danish)','https://www.vragguiden.dk/vrag/1477'],['Lex, Slaget i Køge Bugt','https://trap.lex.dk/Slaget_i_K%C3%B8ge_Bugt']]
})
