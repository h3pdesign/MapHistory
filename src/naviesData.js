import {lost as lostSteel} from './naviesList.js'
import {lostSail,warsSail} from './naviesSail.js'

// Figures for the comparison of the navies. Each names its source by a key of `sources`; docs/ships.md explains the counts.
export const sources={
  annual:['Brassey’s Naval Annual 1919','https://archive.org/details/navalannual1919'],
  online:['1914-1918-online, Naval Warfare','https://encyclopedia.1914-1918-online.net/article/naval-warfare/'],
  online2:['1914-1918-online, Warfare 1914-1918 (Germany)','https://encyclopedia.1914-1918-online.net/article/warfare-1914-1918-germany/'],
  nhfr:['naval-history.net, French Navy 1914–1918','https://naval-history.net/WW1NavyFrench.htm'],
  nhjp:['naval-history.net, Japanese Navy 1914–1918','https://naval-history.net/WW1Navy-Japanese_Navy_WW1.htm'],
  nhus:['naval-history.net, US Navy 1914–1918','https://naval-history.net/WW1Navy-US_Navy_WW1.htm'],
  kriv1:['Krivosheev, tables 54 and 55','https://statehistory.ru/books/pod-red--G-F--Krivosheeva_Rossiya-i-SSSR-v-voynakh-XX-veka--Statisticheskoe-issledovanie/15'],
  crs:['Congressional Research Service, American War Casualties','https://www.everycrsreport.com/files/20190924_RL32492_75dc0f1f826404a4728a7a3eb43ec2f8cb67905d.html'],
  nids:['NIDS Tokyo, Japan in the First World War','https://www.nids.mod.go.jp/english/publication/joint_research/series19/pdf/chapter03.pdf'],
  uboat1:['uboat.net, U-boats in the First World War','https://uboat.net/history/wwi/part6.htm'],
  press:['New Zealand Herald, 9 December 1919','https://paperspast.natlib.govt.nz/newspapers/NZH19191209.2.120'],
  roskill:['Roskill, The War at Sea, vol. III part 2, appendices','https://archive.org/details/war-at-sea-1939-1945-vol-3-part-2'],
  roskillIt:['Roskill, The War at Sea, vol. III part 1, appendix G','https://archive.org/details/war-at-sea-1939-1945-vol-3-part-1'],
  roskillJp:['Roskill, The War at Sea, vol. II, appendix L','https://www.ibiblio.org/hyperwar/UN/UK/UK-RN-II/UK-RN-II-L.html'],
  nhuk:['naval-history.net, British warship losses 1939–1945','https://www.naval-history.net/WW2aBritishLosses10tables.htm'],
  fleets:['ww2-weapons.com, Fleets in 1939','https://www.ww2-weapons.com/fleets-1939'],
  register:['Ship register of this app, after german-navy.de and uboat.net','https://github.com/h3pdesign/MapHistory/blob/main/docs/ships.md'],
  uboatfr:['uboat.net, French warship losses','https://uboat.net/allies/warships/war_losses.html?navy=FR'],
  toulon:['NavWeaps, ships scuttled at Toulon','https://www.navweaps.com/index_oob/OOB_WWII_Mediterranean/OOB_WWII_Toulon.php'],
  achkasov:['Achkasov and Pavlovich, Soviet naval art','http://militera.lib.ru/h/achkasov_pavlovich/01.html'],
  kriv2:['Krivosheev, tables 124, 191 and 192','https://statehistory.ru/books/pod-red--G-F--Krivosheeva_Rossiya-i-SSSR-v-voynakh-XX-veka--Statisticheskoe-issledovanie/34'],
  force:['GlobalSecurity, US ship force levels','https://www.globalsecurity.org/military/systems/ship/ship-force-levels-1940.htm'],
  king:['Admiral King’s report, appendix C','https://www.ibiblio.org/hyperwar/USN/USNatWar/USN-King-C.html'],
  janac:['JANAC, Japanese losses','https://www.ibiblio.org/hyperwar/Japan/IJN/JANAC-Losses/JANAC-Losses-3.html'],
  hansard:['House of Commons, 3 August 1961','https://api.parliament.uk/historic-hansard/written-answers/1961/aug/03/allied-casualties-in-second-world-war'],
  ijn:['Senshi Sōsho vol. 88, after rikukaigun.org','https://rikukaigun.org/IJN/Data%20on%20IJN%20personnel%201937-1945.html'],
  lisahally:['Wartime NI, U-boats surrender at Lisahally','https://archives.wartimeni.com/article/german-uboats-surrender-at-lisahally/'],
  huber:['Huber, Journal de la Société statistique de Paris 1920','https://www.numdam.org/item/JSFS_1920__61__42_0.pdf'],
  noeldeke:['Nöldeke, Schiff und Zeit 43, after Forum Marinearchiv','https://www.forum-marinearchiv.de/smf/index.php/topic,24890.0.html'],
  mers:['WW2 Naval Matters, Mers el-Kébir','http://ww2navalmatters.blogspot.com/2012/01/french-navy-during-world-war-ii.html'],
  ffldead:['The Northern Mariner 2015, after Auphan and Mordal','https://www.cnrs-scrn.org/northern_mariner/vol25/tnm_25_375-398.pdf'],
  torch:['Aux Marins, November 1942','https://www.amedenosmarins.fr/article-novembre-1942-operation-torch-drame-pour-la-marine-113131686.html'],
  uboatffl:['uboat.net, Free French losses','https://uboat.net/allies/warships/war_losses.html?navy=FFL'],
  teikoku:['Teikoku Shoin, after the Japanese government’s long-term statistics','https://www.teikokushoin.co.jp/statistics/history/detail/4/'],
  clowes3:['Clowes, The Royal Navy, vol. 3','https://archive.org/details/royalnavyhistory03clowuoft'],
  clowes5:['Clowes, The Royal Navy, vol. 5','https://archive.org/details/royalnavyhistory05clowuoft'],
  james3:['James, Naval History, vol. 3','https://archive.org/details/navalhistoryofgr03jameuoft'],
  james6:['James, Naval History, vol. 6','https://archive.org/details/navalhistoryofgr06jameuoft'],
  troude4:['Troude, Batailles navales de la France, vol. 4','https://archive.org/details/bataillesnavale00trougoog'],
  anderson:['Anderson, Naval Wars in the Baltic','https://archive.org/details/navalwarsinbalti00andeuoft'],
  mahan:['Mahan, The Influence of Sea Power upon History','https://www.gutenberg.org/ebooks/13529'],
  mahan2:['Mahan, Sea Power upon the French Revolution, vol. 2','https://archive.org/details/influenceofseap02mahauoft'],
  hodge:['Hodge, On the Mortality arising from Naval Operations, 1855','https://archive.org/details/jstor-41134732'],
  guegan:['Guégan 2021, the epidemic of Brest','https://www.shabretagne.com/scripts/files/6810f6cb4fc6b2.26614622/2021_09.pdf'],
  morieux:['University of Cambridge, after Renaud Morieux','https://www.cam.ac.uk/stories/french-love-letters-confiscated-by-britain-read-after-265-years'],
  marine:['Musée national de la Marine, Paris','https://musee-marine.fr/fileadmin/user_upload/Reseau/Enseignant/Dossier_pedagogique/DP_2024/GuerreMer_Revo_Empire_REPERES.pdf'],
  ehs:['Economic History Society, Danish and Norwegian prisoners','https://ehs.org.uk/surprisingly-gentle-confinement/']
}
export const lost=[...lostSteel,...lostSail]
export const navies=['de','uk','fr','ru','us','jp']
export const names={de:['Germany','Deutschland'],uk:['Britain','Großbritannien'],fr:['France','Frankreich'],ru:[['Russia','Russland'],['Soviet Union','Sowjetunion']],us:['United States','USA'],jp:['Japan','Japan'],es:['Spain','Spanien'],nl:['Netherlands','Niederlande'],dk:['Denmark','Dänemark'],se:['Sweden','Schweden'],ot:['Other navies','Andere Marinen'],'-':['Accident or own crew','Unfall oder eigene Hand']}
// Classes of the fleets: id, name, kinds of ship in it, shape.
const classes=[['battle',['Battleships','Schlachtschiffe'],'bk','b'],['carrier',['Carriers','Träger'],'ce','c'],['cruiser',['Cruisers','Kreuzer'],'r','r'],['destroyer',['Destroyers','Zerstörer'],'','d'],['submarine',['Submarines','U-Boote'],'','u']]
const kinds={b:['Battleship','Schlachtschiff'],k:['Battlecruiser','Schlachtkreuzer'],c:['Aircraft carrier','Flugzeugträger'],e:['Escort carrier','Geleitträger'],r:['Cruiser','Kreuzer']}
const causes={g:['Ships','Schiffe'],s:['Submarine','U-Boot'],a:['Aircraft','Flugzeuge'],m:['Mine','Mine'],t:['Torpedo craft or frogmen','Torpedoboote oder Kampfschwimmer'],c:['Coast guns','Küstengeschütze'],x:['Explosion on board','Explosion an Bord'],w:['Wreck or collision','Strandung oder Kollision'],o:['Own crew','Eigene Besatzung']}
const groups=[['bk',['battleship','battleships'],['Schlachtschiff','Schlachtschiffe']],['ce',['carrier','carriers'],['Träger','Träger']],['r',['cruiser','cruisers'],['Kreuzer','Kreuzer']]]
const counts=['The list holds ships that were finished and in service, also those raised and used again by others. A ship sunk by its own crew after enemy damage counts for the enemy. “Other navies” holds only losses of Italy, Austria-Hungary, Turkey and the Netherlands in these battles.','Die Liste enthält fertige Schiffe im Dienst, auch wenn andere sie später hoben und nutzten. Versenkte die eigene Besatzung ein Schiff nach feindlichen Treffern, zählt es für den Gegner. „Andere Marinen“ enthält nur Verluste Italiens, Österreich-Ungarns, der Türkei und der Niederlande in diesen Kämpfen.']
const steel={navies,kinds,causes,groups,counts,scene:[['uk','b'],['us','c'],['de','b'],['jp','k'],['fr','r'],['ru','d']]}
const big=(war,navy,kinds)=>lost[war].filter(s=>s.navy===navy&&kinds.includes(s.kind)).length
// Strength at the start in the order of `classes`, then destroyers and submarines lost. Large ships lost are counted from the list.
const fleet=(war,navy,strength,destroyers,submarines,from)=>({navy,strength,from,lost:[...(war?['bk','ce','r']:['bk','r']).map(kinds=>big(war,navy,kinds)),destroyers,submarines]})
// In the battles, `ot` can have the name of the country at the end of the line.
export const wars=[
  {...steel,id:'1',map:'1',classes:classes.filter(c=>c[0]!=='carrier'),from:['annual','nhfr','nhjp','nhus','kriv1'],years:'1914–1918',name:['First World War','Erster Weltkrieg'],
    fleets:[
      fleet(0,'de',[42,40,205,31],122,178,['online','annual','online2']),
      fleet(0,'uk',[71,121,221,73],65,54,['online','annual']),
      fleet(0,'fr',[24,28,81,75],12,14,['online','nhfr']),
      fleet(0,'ru',[10,10,25,22],11,8,['online','kriv1']),
      fleet(0,'us',[33,34,50,18],2,1,['online','nhus']),
      fleet(0,'jp',[13,33,50,12],2,0,['online','nhjp'])
    ],
    fleetNote:['Strength in August 1914. The American ships count from April 1917, when the country entered the war. Destroyers include torpedo boats for Germany. Three British seaplane carriers were lost too.','Stärke im August 1914. Die amerikanischen Verluste zählen ab April 1917, dem Kriegseintritt des Landes. Bei Deutschland sind Torpedoboote unter den Zerstörern. Auch drei britische Flugzeugmutterschiffe gingen verloren.'],
    // Dead, missing or captured, whether the numbers are only part of them, what they count, sources.
    dead:[
      ['de',34836,0,false,['Killed or died of wounds','Gefallen oder an Wunden gestorben'],['online2']],
      ['uk',33361,0,false,['Killed or died, with Royal Marines; the Royal Naval Division on land is not included','Gefallen oder gestorben, mit Royal Marines; ohne die an Land kämpfende Royal Naval Division'],['annual']],
      ['fr',5521,4994,false,['Count of the navy ministry. 432 of the dead and missing were officers','Zählung des Marineministeriums. 432 der Toten und Vermissten waren Offiziere'],['huber']],
      ['ru',3331,610,false,['Killed, drowned, died of wounds or disease','Gefallen, ertrunken, an Wunden oder Krankheit gestorben'],['kriv1']],
      ['us',7287,0,false,['431 in battle and 6,856 from other causes, mostly disease; without Marines','431 im Kampf und 6.856 aus anderen Gründen, meist Krankheit; ohne Marines'],['crs']],
      ['jp',1178,0,true,['Only Tsingtao, the Mediterranean and two ships that exploded. We found no reliable total','Nur Tsingtau, Mittelmeer und zwei explodierte Schiffe. Eine verlässliche Gesamtzahl fanden wir nicht'],['nids']]
    ],
    // Other ships sunk: navy or null for several, what, number of ships, tonnage, text, source.
    more:[
      ['de',['Merchant ships sunk by German U-boats','Handelsschiffe, von deutschen U-Booten versenkt'],5000,12000000,['Rounded by the source: about 5,000 ships of more than 12 million tons.','Gerundete Angabe der Quelle: etwa 5.000 Schiffe mit mehr als 12 Millionen Tonnen.'],'uboat1'],
      ['de',['British merchant ships lost to enemy action','Britische Handelsschiffe, durch Feinde verloren'],2479,7759090,['14,287 men died in them. The number includes mines, cruisers and aircraft.','14.287 Menschen starben auf ihnen. Die Zahl enthält auch Minen, Kreuzer und Flugzeuge.'],'press']
    ],
    battles:[
      ['1914-08-28',['Heligoland Bight','Helgoländer Bucht'],'uk','de',['Germany loses three cruisers and a torpedo boat, Britain no ship.','Deutschland verliert drei Kreuzer und ein Torpedoboot, Großbritannien kein Schiff.']],
      ['1914-11-01',['Coronel','Coronel'],'de','uk',['Two British cruisers sink with all hands.','Zwei britische Kreuzer sinken mit der ganzen Besatzung.'],'coronel'],
      ['1914-12-08',['Falkland Islands','Falklandinseln'],'uk','de',['Four of the five German cruisers sink.','Vier der fünf deutschen Kreuzer sinken.'],'falklands'],
      ['1915-01-24',['Dogger Bank','Doggerbank'],'uk','de',['The armoured cruiser Blücher sinks.','Der Panzerkreuzer Blücher sinkt.']],
      ['1915-03-18',['Dardanelles','Dardanellen'],'ot','uk fr',['Turkish mines sink three Allied battleships in one day.','Türkische Minen versenken an einem Tag drei Schlachtschiffe der Alliierten.'],null,['Turkey','Türkei']],
      ['1916-05-31',['Jutland','Skagerrak'],'','uk de',['Britain loses 14 ships, Germany 11. The Germans sink more, but the British keep control of the North Sea.','Großbritannien verliert 14 Schiffe, Deutschland 11. Die Deutschen versenken mehr, doch die Briten behalten die Kontrolle über die Nordsee.'],'jutland'],
      ['1917-10-17',['Moon Sound','Moonsund'],'de','ru',['The battleship Slava is lost, the Germans take the islands off Estonia.','Das Linienschiff Slawa geht verloren, die Deutschen nehmen die Inseln vor Estland.']]
    ]},
  {...steel,id:'2',map:'2',classes,from:['roskill','roskillIt','janac','king','toulon','kriv2'],years:'1939–1945',name:['Second World War','Zweiter Weltkrieg'],
    fleets:[
      fleet(1,'de',[7,0,7,32,57],58,785,['register','roskill']),
      fleet(1,'uk',[15,7,64,181,65],153,76,['fleets','nhuk']),
      fleet(1,'fr',[7,2,19,78,81],56,45,['fleets','uboatfr','uboatffl','toulon']),
      fleet(1,'ru',[3,0,7,61,218],34,102,['achkasov','kriv2']),
      fleet(1,'us',[17,8,37,171,112],82,52,['force','king']),
      fleet(1,'jp',[10,10,36,113,63],144,129,['roskillJp','janac'])
    ],
    fleetNote:['Strength when each country entered the war: Germany, Britain and France in September 1939, the Soviet Union in June 1941, the United States and Japan in December 1941. Destroyers include German torpedo boats and American destroyer escorts. The 785 U-boats were sunk; another 221 were scuttled at the end. The French numbers are the least we could prove.','Stärke beim Kriegseintritt: Deutschland, Großbritannien und Frankreich im September 1939, Sowjetunion im Juni 1941, USA und Japan im Dezember 1941. Unter den Zerstörern sind deutsche Torpedoboote und amerikanische Geleitzerstörer. Die 785 U-Boote wurden versenkt; weitere 221 versenkten ihre Besatzungen am Ende selbst. Die französischen Zahlen sind das, was wir mindestens belegen konnten.'],
    dead:[
      ['de',65029,105256,false,['Up to 30 April 1945, the last four months estimated. More than 28,000 of the dead and missing served in U-boats','Bis zum 30. April 1945, die letzten vier Monate geschätzt. Mehr als 28.000 der Toten und Vermissten dienten auf U-Booten'],['noeldeke','lisahally']],
      ['uk',50758,820,false,['The Merchant Navy lost 34,902 more','Die Handelsmarine verlor weitere 34.902'],['hansard']],
      ['fr',2187,0,true,['Only Mers el-Kébir (1,297), the Free French up to August 1943 (567) and ten ships in North Africa in 1942 (323). We found no reliable total','Nur Mers el-Kébir (1.297), die Freien Franzosen bis August 1943 (567) und zehn Schiffe in Nordafrika 1942 (323). Eine verlässliche Gesamtzahl fanden wir nicht'],['mers','ffldead','torch']],
      ['ru',59506,95265,false,['47,699 killed, 11,807 died of disease or accidents. Many fought on land','47.699 gefallen, 11.807 durch Krankheit oder Unfall gestorben. Viele kämpften an Land'],['kriv2']],
      ['us',62614,0,false,['36,950 in battle and 25,664 from other causes; without Marines','36.950 im Kampf und 25.664 aus anderen Gründen; ohne Marines'],['crs']],
      ['jp',319077,0,false,['December 1941 to 1945. A government count with the missing and civilian employees gives 414,879 for 1942 to 1948','Dezember 1941 bis 1945. Eine Zählung der Regierung mit Vermissten und Zivilangestellten nennt 414.879 für 1942 bis 1948'],['ijn','teikoku']]
    ],
    more:[
      [null,['Allied merchant ships sunk by Germany, Italy and Japan','Handelsschiffe der Alliierten, von Deutschland, Italien und Japan versenkt'],5150,21570720,['Submarines sank 2,828 of them.','2.828 davon versenkten U-Boote.'],'roskill'],
      ['us',['Japanese merchant ships sunk by American forces','Japanische Handelsschiffe, von den USA versenkt'],2117,7913858,['Submarines sank 1,113 of them. American forces also sank 611 Japanese naval vessels of all sizes.','1.113 davon versenkten U-Boote. Außerdem versenkten die USA 611 japanische Kriegsschiffe aller Größen.'],'janac'],
      [null,['Axis merchant ships lost in the Mediterranean','Handelsschiffe der Achse, im Mittelmeer verloren'],3082,4147523,['Sunk by the Allies, mostly British, or scuttled.','Von den Alliierten versenkt, meist von Briten, oder selbst versenkt.'],'roskill'],
      ['ru',['Enemy transports sunk by the Soviet navy','Feindliche Transporter, von der sowjetischen Marine versenkt'],791,1838219,['Confirmed by records of both sides, with 708 warships and auxiliaries. Soviet records alone name 634 more transports.','Durch Akten beider Seiten bestätigt, dazu 708 Kriegs- und Hilfsschiffe. Sowjetische Akten allein nennen weitere 634 Transporter.'],'kriv2'],
      ['uk',['Japanese merchant ships sunk by British forces','Japanische Handelsschiffe, von Großbritannien versenkt'],42,87981,['Together with 28 Japanese naval vessels.','Dazu 28 japanische Kriegsschiffe.'],'janac']
    ],
    // Who sank the U-boats: navy or -, number.
    uboats:[['uk',456],['us',156],['ru',7],['-',166]],
    battles:[
      ['1939-12-13',['River Plate','Río de la Plata'],'uk','de',['The damaged Admiral Graf Spee is scuttled four days later.','Die beschädigte Admiral Graf Spee wird vier Tage später selbst versenkt.'],'riverplate'],
      ['1940-04-13',['Narvik','Narvik'],'uk','de',['Germany loses ten destroyers in two battles, Britain two.','Deutschland verliert in zwei Gefechten zehn Zerstörer, Großbritannien zwei.']],
      ['1940-11-12',['Taranto','Tarent'],'uk','ot',['Carrier aircraft put three Italian battleships out of action.','Trägerflugzeuge setzen drei italienische Schlachtschiffe außer Gefecht.'],null,['Italy','Italien']],
      ['1941-03-29',['Cape Matapan','Kap Matapan'],'uk','ot',['Italy loses three heavy cruisers and two destroyers.','Italien verliert drei Schwere Kreuzer und zwei Zerstörer.'],null,['Italy','Italien']],
      ['1941-05-27',['Hunt for the Bismarck','Jagd auf die Bismarck'],'uk','de',['The Hood sinks on 24 May, the Bismarck three days later.','Am 24. Mai sinkt die Hood, drei Tage später die Bismarck.'],'history?event=1941 Sinking of the Bismarck'],
      ['1941-12-07',['Pearl Harbor','Pearl Harbor'],'jp','us',['Two of the battleships hit are lost for good.','Zwei der getroffenen Schlachtschiffe sind endgültig verloren.']],
      ['1942-02-27',['Java Sea','Javasee'],'jp','ot uk us',['Two Dutch cruisers sink, by 1 March also the Exeter, the Perth and the Houston.','Zwei niederländische Kreuzer sinken, bis zum 1. März auch die Exeter, die Perth und die Houston.'],null,['the Netherlands','Niederlande']],
      ['1942-05-08',['Coral Sea','Korallenmeer'],'','jp us',['One carrier is lost on each side. Japan gives up the landing at Port Moresby.','Jede Seite verliert einen Träger. Japan verzichtet auf die Landung bei Port Moresby.']],
      ['1942-06-04',['Midway','Midway'],'us','jp',['Japan loses four carriers and a cruiser, the United States one carrier.','Japan verliert vier Träger und einen Kreuzer, die USA einen Träger.'],'midway'],
      ['1942-08-09',['Savo Island','Savo'],'jp','us uk',['Three American cruisers and an Australian one sink.','Drei amerikanische Kreuzer und ein australischer sinken.']],
      ['1942-11-15',['Guadalcanal','Guadalcanal'],'us','jp',['Within three days Japan loses two battleships and a cruiser, the United States two cruisers.','In drei Tagen verliert Japan zwei Schlachtschiffe und einen Kreuzer, die USA zwei Kreuzer.']],
      ['1943-12-26',['North Cape','Nordkap'],'uk','de',['The Scharnhorst sinks. 36 of nearly 2,000 men are rescued.','Die Scharnhorst sinkt. 36 von fast 2.000 Mann werden gerettet.']],
      ['1944-06-20',['Philippine Sea','Philippinensee'],'us','jp',['Japan loses three carriers and most of its naval pilots.','Japan verliert drei Träger und die meisten seiner Marineflieger.']],
      ['1944-10-25',['Leyte Gulf','Golf von Leyte'],'us','jp',['Japan loses three battleships, four carriers and ten cruisers from 23 to 26 October.','Japan verliert vom 23. bis 26. Oktober drei Schlachtschiffe, vier Träger und zehn Kreuzer.'],'leyte']
    ]},
  ...warsSail
]
/** Ships of the list by the navy that lost them and the one that sank them. */
export const between=(war,navy,by)=>lost[war].filter(s=>s.navy===navy&&s.by===by)
