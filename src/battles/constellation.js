import {seaBattle} from './build.js'

// The format of a ship is described in trafalgar.js.
const ships=`
CNS|0|frigate|USS Constellation|Capt Truxtun|48|2|3||||yellow1|won
0 60 110 97; 1 360 178 98; 1.4 455 196 98; 1.7 520 220 125; 2 642 276 137; 2.4 684 318 136; 2.62 710 352 161; 2.8 720 376 175; 3 725 393 135; 3.5 770 439 135; 4 817 486 135; 4.5 859 528 135; 4.72 889 547 100; 4.9 911 555 100; 5.1 925 558 135; 5.4 940 574 135; 5.65 946 580 135; 5.85 938 579 195; 6 934 589 215; 6.4 935 607 135; 7 946 624 135
INS|1|frigate|L’Insurgente|Capt Barreaut|40|29|41||mt1.12|5.95|yellow2|prize
0 300 220 89; 1 590 215 80; 1.25 632 196 20; 1.42 618 164 320; 1.6 580 158 240; 1.75 582 196 165; 2 640 290 137; 3 725 375 135; 4 820 470 135; 5 900 550 135; 5.6 940 592 135; 6 950 602 135; 7 962 614 135`

const fates={
  won:['Fore topmast shot through, stays fit to fight','Vormarsstenge angeschossen, bleibt gefechtsbereit'],
  prize:['Taken, joins the United States Navy, lost with all hands in 1800','Erobert, wird in die Marine der Vereinigten Staaten übernommen, geht 1800 mit der ganzen Besatzung unter']
}

export default seaBattle({
  id:'constellation',title:['Constellation against L’Insurgente','Constellation gegen L’Insurgente'],colours:['#2459a8','#b4581c'],
  commands:['Truxtun','Barreaut'],
  plan:{height:820,drawn:true},
  armies:[['Americans','Amerikaner'],['French','Franzosen']],
  phases:[
    ['12:30',['A sail to the south','Ein Segel im Süden'],['France and the United States are not at war, but French warships seize American merchant ships. Truxtun’s new frigate Constellation is on patrol fifteen miles off Nevis when she sights a large ship and gives chase.','Frankreich und die Vereinigten Staaten führen keinen erklärten Krieg, doch französische Kriegsschiffe kapern amerikanische Händler. Truxtuns neue Fregatte Constellation kreuzt fünfzehn Meilen vor Nevis, als sie ein großes Schiff sichtet und die Jagd aufnimmt.']],
    ['13:30',['The squall','Die Bö'],['A squall hides the ships from each other. When it clears, the stranger has lost her main topmast. She turns for St Eustatius, shows an American flag, does not know the secret signal, and at last hoists the French colours.','Eine Bö verbirgt die Schiffe voreinander. Als es aufklart, hat die Fremde ihre Großmarsstenge verloren. Sie dreht auf Sint Eustatius ab, zeigt eine amerikanische Flagge, kennt das geheime Signal nicht und setzt endlich die französische.']],
    ['15:15',['Pistol shot','Auf Pistolenschussweite'],['Barreaut hails. Truxtun does not answer until he lies off the port quarter of L’Insurgente, then he fires his whole broadside. The Frenchman turns to board, but without her topmast she is too slow.','Barreaut ruft herüber. Truxtun antwortet erst, als er schräg hinter der Backbordseite der Insurgente liegt, und zwar mit der ganzen Breitseite. Der Franzose dreht zum Entern heran, ist aber ohne die Stenge zu langsam.']],
    ['15:30',['Across her bow','Vor ihrem Bug'],['Constellation shoots ahead, crosses the bow of L’Insurgente and fires along her decks. Then she stays off her starboard bow and pounds her from there.','Die Constellation schiebt sich vor, kreuzt den Bug der Insurgente und feuert der Länge nach durch ihre Decks. Dann bleibt sie schräg vor ihrer Steuerbordseite und beschießt sie von dort.']],
    ['16:00',['Porter climbs','Porter klettert'],['A ball weakens the fore topmast of Constellation. Midshipman David Porter calls down from the top, but nobody hears him. He climbs up himself and lowers the yard before the mast can fall.','Eine Kugel hat die Vormarsstenge der Constellation angeschlagen. Der Seekadett David Porter ruft vom Mastkorb herunter, doch niemand hört ihn. Er klettert selbst hinauf und lässt die Rah herab, bevor der Mast bricht.']],
    ['16:20',['Across the bow again','Noch einmal vor den Bug'],['Truxtun crosses ahead a second time and settles on the other bow. His 24-pounders silence the main battery of L’Insurgente gun by gun.','Truxtun kreuzt ein zweites Mal vor dem Bug und legt sich auf die andere Seite. Seine 24-Pfünder bringen die Hauptbatterie der Insurgente Geschütz für Geschütz zum Schweigen.']],
    ['16:30',['The flag comes down','Die Flagge sinkt'],['Constellation drops back, is about to rake a third time from astern, and Barreaut gives up. It is the first victory of the young navy of the United States over a foreign warship of her own size.','Die Constellation lässt sich zurückfallen und will ein drittes Mal von hinten feuern, da gibt Barreaut auf. Es ist der erste Sieg der jungen Marine der Vereinigten Staaten über ein gleich großes fremdes Kriegsschiff.']],
    ['18:00',['Two navies count','Zwei Marinen zählen'],['Seventy men are dead or wounded in L’Insurgente, five in Constellation. The prize is brought to St Kitts through three days of storm.','Auf der Insurgente sind siebzig Mann tot oder verwundet, auf der Constellation fünf. Die Prise wird durch drei Tage Sturm nach St. Kitts gebracht.']]
  ],
  ships,fates,grapples:[],
  guns:`2 5.8 CNS INS;2.05 5.6 INS CNS`,
  fights:[[1.95,5.95,790,440,['Constellation against L’Insurgente','Constellation gegen L’Insurgente'],'CNS INS']],
  sea:{
    printed:0,keep:[[0,0,1200,820]],
    metres:5,wind:22,swell:30,ensigns:['usa','french'],nations:[0,1],approach:[-1,1.6],flight:[1.1,1.9],
    // Light by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,57,192,.35,.8,.25],[.9,53,209,.7,1,.6],[1.1,53,210,.9,1.1,1],[1.5,48,222,.5,.9,.5],[2,35,237,.35,.8,.3],[4,27,243,.35,.8,.35],[6,20,247,.4,.8,.35],[7,2,254,.4,.7,.4]],
    shots:[[0,'INS',650,300,12],[1,'INS',260,200,9],[2,'INS',220,20,10],[3,'INS',240,200,9],[4,'CNS',220,60,9],[5,'INS',240,330,10],[6,'INS',240,250,9],[7,'INS',300,300,9]],
    views:[[['Whole battle','Ganze Schlacht'],[620,360],3600,200,28],['CNS'],['INS']]
  },
  totals:[
    [['Americans','Amerikaner'],['1 frigate','1 Fregatte'],['2 killed and 3 wounded','2 Tote und 3 Verwundete']],
    [['French','Franzosen'],['1 frigate','1 Fregatte'],['29 killed and 41 wounded, the ship taken','29 Tote und 41 Verwundete, das Schiff erobert']]
  ],
  notes:[
    ['Times, headings and the side of each attack follow Maclay, who used the report of Barreaut in Paris. Exact courses and distances are reconstructed, the chase is shortened.','Zeiten, Richtungen und die Seite der Angriffe folgen Maclay, der Barreauts Bericht in Paris benutzte. Genaue Kurse und Abstände sind rekonstruiert, die Jagd ist verkürzt.'],
    ['The fight belongs to the undeclared Quasi-War of 1798 to 1800, not to the wars of the coalitions against France. The flag of the time had fifteen stars and fifteen stripes.','Das Gefecht gehört zum nicht erklärten Quasi-Krieg von 1798 bis 1800, nicht zu den Koalitionskriegen gegen Frankreich. Die Flagge hatte damals fünfzehn Sterne und fünfzehn Streifen.'],
    ['The chart was drawn for this map. 3D ships are typical of their size, the colours of their sides are assumed.','Die Karte wurde für diese Ansicht gezeichnet. Die 3D-Schiffe sind typisch für ihre Größe, die Farben der Bordwände angenommen.']
  ],
  links:[['Maclay, A History of the United States Navy, vol. 1','https://archive.org/details/histusnavy01maclrich']]
})
