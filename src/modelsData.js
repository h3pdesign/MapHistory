// What the overview of all models (src/models.js) shows and no other data file names. Names are [English, German].
// Pictures are in public/models, drawn by scripts/model-pictures.mjs.
export const rocketNames={saturnv:'Saturn V',sls:'SLS',r7:['R-7 Sputnik','R-7 Sputnik'],vostok:['Vostok','Wostok'],molniya:['Molniya','Molnija'],soyuz2:['Soyuz-2','Sojus-2'],redstone:'Redstone',atlas:'Atlas LV-3B',atlasagena:'Atlas-Agena',atlascentaur:'Atlas-Centaur',juno:'Juno I',vanguard:'Vanguard',proton:'Proton-K',cz3b:['Long March 3B','Langer Marsch 3B'],cz5:['Long March 5','Langer Marsch 5'],falcon9:'Falcon 9',lvm3:'LVM3',h2a:'H-IIA'}
export const rockets=Object.entries(rocketNames).map(([id,name])=>[id,[name].flat(),['Rocket','Rakete']])
const satellite=['Satellite','Satellit'],capsule=['Capsule with crew','Kapsel mit Besatzung'],probe=['Space probe','Raumsonde'],lander=['Moon lander','Mondlander'],sample=['Lander that brings back samples','Lander mit Probenrückkehr'],rover=['Moon rover','Mondfahrzeug']
/** The models of src/moon/craft.js. A rover has the name of the craft that carries it. */
export const craft=[
  ['sputnik1',['Sputnik 1'],satellite],['sputnik2',['Sputnik 2'],satellite],['explorer1',['Explorer 1'],satellite],['vanguard1',['Vanguard 1'],satellite],
  ['luna2',['Luna 2'],probe],['luna3',['Luna 3'],probe],['ranger',['Ranger'],probe],['luna10',['Luna 10'],probe],['zond',['Zond','Sond'],probe],
  ['vostok',['Vostok','Wostok'],capsule],['mercury',['Mercury'],capsule],['csm',['Apollo command and service module','Apollo Kommando- und Servicemodul'],capsule],['apollo',['Apollo with lunar module','Apollo mit Mondfähre'],capsule],['orion',['Orion'],capsule],
  ['luna9',['Luna 9'],lander],['lunokhod',['Luna 17 and 21','Luna 17 und 21'],['Lander that carries a rover','Lander mit einem Fahrzeug']],['surveyor',['Surveyor'],lander],['change',['Chang’e 3 and 4','Chang’e 3 und 4'],lander],['vikram',['Vikram'],lander],['slim',['SLIM'],lander],['novac',['Nova-C'],lander],['blueghost',['Blue Ghost'],lander],['smalllander',['Small lander','Kleiner Lander'],['One model for Beresheet, Hakuto-R and Luna 25','Ein Modell für Beresheet, Hakuto-R und Luna 25']],
  ['luna16',['Luna 16'],sample],['changereturn',['Chang’e 5 and 6','Chang’e 5 und 6'],sample],
  ['rover-apollorover',['Lunar Roving Vehicle','Mondauto der Apollo-Flüge'],rover],['rover-lunokhod',['Lunokhod','Lunochod'],rover],['rover-change',['Yutu'],rover],['rover-vikram',['Pragyan'],rover]
]
const fighter=['Fighter','Jagdflugzeug'],dive=['Dive bomber','Sturzkampfbomber'],torpedo=['Torpedo bomber','Torpedobomber']
/** The models of src/aircraft.js, with the battle in which they fly or stand on their ships. */
export const navalPlanes=[
  ['seagull',['Curtiss SOC Seagull'],['Catapult scout','Katapultaufklärer'],'usa'],
  ['emily',['Kawanishi H8K2 (Emily)'],['Long-range flying boat','Langstreckenflugboot'],'japan'],
  ['farman',['Maurice Farman'],['Twin-float reconnaissance aircraft','Aufklärer mit Doppelschwimmern'],'japan'],
  ['aeromarine',['Aeromarine 39B'],['Carrier trials trainer','Schulflugzeug für Trägerversuche'],'usa'],
  ['martlet',['Grumman Martlet II'],fighter,'britain'],
  ['hellcat',['Grumman Hellcat I'],fighter,'britain'],
  ['avenger',['Grumman Tarpon I (Avenger)'],torpedo,'britain'],
  ['f4f',['Grumman F4F Wildcat'],fighter,'usa','midway'],['f6f',['Grumman F6F Hellcat'],fighter,'usa','leyte'],['sbd',['Douglas SBD Dauntless'],dive,'usa','midway'],['sb2c',['Curtiss SB2C Helldiver'],dive,'usa','leyte'],
  ['tbd',['Douglas TBD Devastator'],torpedo,'usa','midway'],['tbf',['Grumman TBF Avenger'],torpedo,'usa','midway'],['b26',['Martin B-26 Marauder'],['Medium bomber','Mittlerer Bomber'],'usa','midway'],
  ['zero',['Mitsubishi A6M2 Zero'],fighter,'japan','midway'],['zero44',['Mitsubishi A6M5 Zero'],fighter,'japan','leyte'],['val',['Aichi D3A (Val)'],dive,'japan','midway'],['judy',['Yokosuka D4Y (Judy)'],dive,'japan','leyte'],['kate',['Nakajima B5N (Kate)'],torpedo,'japan','midway'],
  ['swordfish',['Fairey Swordfish'],torpedo,'britain','bismarck'],
  ['seafox',['Fairey Seafox'],['Seaplane of a cruiser','Wasserflugzeug eines Kreuzers'],'britain','riverplate'],['ar196',['Arado Ar 196'],['Seaplane of battleships and cruisers','Wasserflugzeug der Schlachtschiffe und Kreuzer'],'germany','riverplate'],
  ['kingfisher',['Vought OS2U Kingfisher'],['Seaplane of battleships and cruisers','Wasserflugzeug der Schlachtschiffe und Kreuzer'],'usa','leyte'],
  ['jake',['Aichi E13A (Jake)'],['Seaplane of battleships and cruisers','Wasserflugzeug der Schlachtschiffe und Kreuzer'],'japan','leyte']
]
/** The cities of src/cityView.js. */
export const cities=[['rome',['Rome','Rom'],['Ancient Rome, building by building','Das antike Rom, Gebäude für Gebäude']],['athens',['Athens','Athen'],['Ancient Athens, building by building','Das antike Athen, Gebäude für Gebäude']],['paris',['Paris','Paris'],['Paris from 1610 to 1789, building by building','Paris von 1610 bis 1789, Gebäude für Gebäude']],['dresden',['Dresden','Dresden'],['Dresden from 1750 to 1944, building by building','Dresden von 1750 bis 1944, Gebäude für Gebäude']],['lisbon',['Lisbon','Lissabon'],['Lisbon from 1520 to 1910, building by building','Lissabon von 1520 bis 1910, Gebäude für Gebäude']],['munich',['Munich','München'],['Munich from 1700 to 1942, building by building','München von 1700 bis 1942, Gebäude für Gebäude']],['kassel',['Kassel','Kassel'],['Kassel from 1770 to 1943, building by building, with palace and Hercules','Kassel von 1770 bis 1943, Gebäude für Gebäude, mit Schloss und Herkules']],['flensburg',['Flensburg','Flensburg'],['Flensburg and its harbour from 1600 to 1939, building by building','Flensburg und sein Hafen von 1600 bis 1939, Gebäude für Gebäude']],['frankfurt',['Frankfurt','Frankfurt'],['Frankfurt from 1750 to 1943, building by building','Frankfurt von 1750 bis 1943, Gebäude für Gebäude']],['weimar',['Weimar','Weimar'],['Weimar from 1775 to today, building by building, with the houses of Goethe and Schiller','Weimar von 1775 bis heute, Gebäude für Gebäude, mit den Häusern Goethes und Schillers']],['jena',['Jena','Jena'],['Jena and the valley of the Saale from 1775 to today, building by building','Jena und das Saaletal von 1775 bis heute, Gebäude für Gebäude']]]
