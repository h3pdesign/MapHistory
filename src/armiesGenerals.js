// Generals on the page that compares the armies: id, English and German name, born, died, text in both languages, and the
// battles of armiesData.js in which they led. Their portraits are in public/army/generals, see scripts/generals.py.
// In lists of one war and one army each, in the order of the page.
const g=(id,name,born,died,text,battles='')=>({id,name:Array.isArray(name)?name:[name,name],born,died,text,battles:battles.split(' ').filter(Boolean)})
export const generals={
  seven:{
    pr:[
      g('frederick',['Frederick II, the Great','Friedrich II., der Große'],1712,1786,['King and commander in one. He attacked first in 1756 and saved his state by speed, by drill and by a stubbornness that cost his army dearly.','König und Feldherr zugleich. Er griff 1756 als Erster an und rettete seinen Staat durch Schnelligkeit, Drill und eine Zähigkeit, die sein Heer teuer bezahlte.'],'prague kolin rossbach leuthen zorndorf hochkirch kunersdorf torgau'),
      g('henry',['Prince Henry','Prinz Heinrich'],1726,1802,['The king’s brother avoided battle, lived off manoeuvre and guarded his men. He won the last battle of the war, at Freiberg in 1762.','Der Bruder des Königs mied die Schlacht, setzte auf Manöver und schonte seine Leute. Er gewann 1762 bei Freiberg die letzte Schlacht des Krieges.']),
      g('seydlitz','Friedrich Wilhelm von Seydlitz',1721,1773,['The best cavalry leader of his time. At Rossbach he was the youngest general there and was given command of all the horse.','Der beste Reiterführer seiner Zeit. Bei Roßbach erhielt er als jüngster General den Befehl über die gesamte Reiterei.'],'rossbach zorndorf kunersdorf'),
      g('zieten','Hans Joachim von Zieten',1699,1786,['The old hussar general turned the battle of Torgau in the evening, when the king thought it lost.','Der alte Husarengeneral wendete am Abend die Schlacht bei Torgau, als der König sie schon verloren gab.'],'prague kolin leuthen torgau')
    ],
    uk:[
      g('ferdinand',['Ferdinand of Brunswick','Ferdinand von Braunschweig'],1721,1792,['A Prussian general who led the British and German army in the west. For five years he kept larger French armies away from Hanover.','Preußischer General an der Spitze des britisch-deutschen Heeres im Westen. Fünf Jahre lang hielt er größere französische Heere von Hannover fern.'],'minden'),
      g('wolfe','James Wolfe',1727,1759,['He had served at Louisbourg and was 32 years old when he took Québec and died on the battlefield.','Er hatte vor Louisbourg gekämpft und war 32 Jahre alt, als er Québec bezwang und auf dem Schlachtfeld starb.'],'quebec'),
      g('amherst','Jeffery Amherst',1717,1797,['Commander in North America. He took Louisbourg in 1758 and Montréal in 1760, which ended French rule in Canada.','Oberbefehlshaber in Nordamerika. Er nahm 1758 Louisbourg und 1760 Montréal und beendete damit die französische Herrschaft in Kanada.']),
      g('clive','Robert Clive',1725,1774,['A clerk of the East India Company who became a soldier. Plassey made the company master of Bengal and him very rich.','Ein Schreiber der Ostindien-Kompanie, der Soldat wurde. Plassey machte die Kompanie zur Herrin Bengalens und ihn sehr reich.'],'plassey'),
      g('granby',['Marquess of Granby','Marquess of Granby'],1721,1770,['He led the British cavalry in Germany. His men loved him, and many inns in England still carry his name.','Er führte die britische Reiterei in Deutschland. Seine Leute liebten ihn, und viele Gasthäuser in England tragen noch seinen Namen.'],'minden')
    ],
    fr:[
      g('soubise',['Prince of Soubise','Prinz von Soubise'],1715,1787,['A favourite at the court of Louis XV. His defeat at Rossbach made him the target of mocking songs in Paris.','Ein Günstling am Hof Ludwigs XV. Nach der Niederlage bei Roßbach verspotteten ihn die Lieder von Paris.'],'rossbach'),
      g('broglie',['Duke of Broglie','Herzog von Broglie'],1718,1804,['The ablest French marshal of the war. He beat Ferdinand at Bergen near Frankfurt in 1759 and tried out divisions, which later armies copied.','Der fähigste französische Marschall des Krieges. Er schlug Ferdinand 1759 bei Bergen nahe Frankfurt und erprobte Divisionen, die spätere Heere übernahmen.'],'minden'),
      g('montcalm',['Marquis of Montcalm','Marquis de Montcalm'],1712,1759,['With few troops he defended Canada for three years and won at Ticonderoga in 1758. He died of his wounds the day after the battle for Québec.','Mit wenigen Truppen verteidigte er Kanada drei Jahre lang und siegte 1758 bei Ticonderoga. Er starb am Tag nach der Schlacht um Québec an seinen Wunden.'],'quebec')
    ],
    oe:[
      g('daun',['Leopold Joseph von Daun','Leopold Joseph von Daun'],1705,1766,['Careful and patient, he was the first to beat Frederick. He had rebuilt the drill of the Austrian army before the war.','Vorsichtig und geduldig, schlug er Friedrich als Erster. Vor dem Krieg hatte er die Ausbildung des österreichischen Heeres erneuert.'],'kolin leuthen hochkirch torgau'),
      g('laudon','Ernst Gideon von Laudon',1717,1790,['Born in Livonia and once turned away by Frederick, he became his most daring opponent. His attack decided Kunersdorf.','In Livland geboren und einst von Friedrich abgewiesen, wurde er dessen kühnster Gegner. Sein Angriff entschied Kunersdorf.'],'hochkirch kunersdorf'),
      g('lorraine',['Charles of Lorraine','Karl von Lothringen'],1712,1780,['Brother-in-law of Maria Theresa. After the disaster of Leuthen he gave up the command.','Schwager Maria Theresias. Nach der Katastrophe von Leuthen gab er den Oberbefehl ab.'],'prague leuthen')
    ],
    ru:[
      g('saltykov',['Pyotr Saltykov','Pjotr Saltykow'],1698,1773,['An old general whom few in the army knew. In the summer of 1759 he beat the Prussians twice, at Kay and at Kunersdorf.','Ein alter General, den im Heer kaum jemand kannte. Im Sommer 1759 schlug er die Preußen zweimal, bei Kay und bei Kunersdorf.'],'kunersdorf'),
      g('fermor','William Fermor',1702,1771,['He occupied East Prussia in January 1758 and stood against Frederick at Zorndorf until night fell.','Er besetzte im Januar 1758 Ostpreußen und hielt Friedrich bei Zorndorf bis zum Einbruch der Nacht stand.'],'zorndorf')
    ]
  },
  napoleon:{
    fr:[
      g('napoleon',['Napoleon I','Napoleon I.'],1769,1821,['He moved his corps apart and joined them for the battle, faster than his enemies thought possible. He led in person at most of the great battles here.','Er ließ seine Korps getrennt marschieren und vereinte sie zur Schlacht, schneller als die Gegner es für möglich hielten. Die meisten großen Schlachten hier führte er selbst.'],'austerlitz jena eylau friedland aspern wagram borodino dresden leipzig ligny waterloo'),
      g('davout','Louis-Nicolas Davout',1770,1823,['Strict and exact, the “Iron Marshal” had the best trained corps. At Auerstedt he beat an army more than twice as strong.','Streng und genau, hatte der „eiserne Marschall“ das am besten ausgebildete Korps. Bei Auerstedt schlug er ein mehr als doppelt so starkes Heer.'],'austerlitz auerstedt eylau wagram borodino'),
      g('lannes','Jean Lannes',1769,1809,['A groom’s son who always led from the front. He was the first marshal to die of wounds from a battle, at Aspern.','Sohn eines Stallknechts, der immer von vorn führte. Als erster Marschall starb er an Wunden aus einer Schlacht, der von Aspern.'],'austerlitz jena friedland aspern'),
      g('massena','André Masséna',1758,1817,['He saved the army at Aspern by holding the bridgehead. In Portugal he failed in front of Wellington’s lines of Torres Vedras.','Er rettete das Heer bei Aspern, indem er den Brückenkopf hielt. In Portugal scheiterte er vor Wellingtons Linien von Torres Vedras.'],'aspern wagram'),
      g('ney','Michel Ney',1769,1815,['“The bravest of the brave” led the rearguard out of Russia. After Waterloo he was shot for having joined Napoleon again.','„Der Tapferste der Tapferen“ führte die Nachhut aus Russland. Nach Waterloo wurde er erschossen, weil er sich Napoleon wieder angeschlossen hatte.'],'jena eylau friedland borodino leipzig waterloo'),
      g('soult','Jean-de-Dieu Soult',1769,1851,['His corps took the Pratzen Heights at Austerlitz. Later he led the long retreat from Spain.','Sein Korps nahm bei Austerlitz den Pratzen. Später leitete er den langen Rückzug aus Spanien.'],'austerlitz jena eylau waterloo'),
      g('murat','Joachim Murat',1767,1815,['Napoleon’s brother-in-law and leader of the cavalry, from 1808 King of Naples. His charge at Eylau was one of the largest ever.','Napoleons Schwager und Führer der Reiterei, ab 1808 König von Neapel. Sein Angriff bei Eylau war einer der größten überhaupt.'],'austerlitz jena eylau borodino dresden leipzig')
    ],
    uk:[
      g('wellington',['Duke of Wellington','Herzog von Wellington'],1769,1852,['Arthur Wellesley chose his ground with care and hid his men behind the ridge. In six years he drove the French out of Portugal and Spain.','Arthur Wellesley wählte sein Gelände mit Bedacht und verbarg seine Leute hinter dem Höhenzug. In sechs Jahren vertrieb er die Franzosen aus Portugal und Spanien.'],'salamanca vitoria waterloo'),
      g('moore','John Moore',1761,1809,['He trained the light infantry in a new way. On the retreat to the sea at Corunna he was killed, but his army got away.','Er bildete die leichte Infanterie auf neue Weise aus. Auf dem Rückzug zum Meer fiel er bei La Coruña, sein Heer aber entkam.']),
      g('hill','Rowland Hill',1772,1842,['Wellington trusted him with commands of his own. The soldiers called him “Daddy Hill”.','Wellington vertraute ihm selbstständige Aufgaben an. Die Soldaten nannten ihn „Daddy Hill“.'],'vitoria waterloo')
    ],
    oe:[
      g('charles',['Archduke Charles','Erzherzog Karl'],1771,1847,['Brother of the Emperor Francis and reformer of the army. At Aspern he was the first to beat Napoleon in a great battle.','Bruder des Kaisers Franz und Reformer des Heeres. Bei Aspern schlug er Napoleon als Erster in einer großen Schlacht.'],'aspern wagram'),
      g('schwarzenberg',['Karl Philipp of Schwarzenberg','Karl Philipp zu Schwarzenberg'],1771,1820,['Supreme commander of the allies in 1813 and 1814. His skill was to keep three monarchs and their generals together.','Oberbefehlshaber der Verbündeten 1813 und 1814. Seine Kunst war es, drei Monarchen und ihre Generale zusammenzuhalten.'],'dresden leipzig'),
      g('mack','Karl Mack von Leiberich',1752,1828,['He let himself be surrounded at Ulm in October 1805 and surrendered with more than 20,000 men, six weeks before Austerlitz.','Er ließ sich im Oktober 1805 in Ulm einschließen und ergab sich mit mehr als 20.000 Mann, sechs Wochen vor Austerlitz.'])
    ],
    ru:[
      g('kutuzov',['Mikhail Kutuzov','Michail Kutusow'],1747,1813,['He gave up Moscow to save the army and let hunger and cold do their work. He died in Silesia in the following spring.','Er gab Moskau auf, um das Heer zu retten, und überließ Hunger und Kälte ihr Werk. Im folgenden Frühjahr starb er in Schlesien.'],'austerlitz borodino'),
      g('barclay',['Michael Barclay de Tolly','Michael Barclay de Tolly'],1761,1818,['Minister of War and father of the retreat into the depth of Russia, for which he was called a traitor. From 1813 he commanded in the field again, all the way to Paris.','Kriegsminister und Urheber des Rückzugs in die Tiefe Russlands, für den man ihn einen Verräter nannte. Ab 1813 führte er wieder Truppen im Feld, bis nach Paris.'],'eylau borodino leipzig'),
      g('bagration',['Pyotr Bagration','Pjotr Bagration'],1765,1812,['A Georgian prince and pupil of Suvorov, always at the hardest place. He was mortally wounded at Borodino.','Georgischer Fürst und Schüler Suworows, stets am schwersten Platz. Bei Borodino wurde er tödlich verwundet.'],'austerlitz eylau friedland borodino'),
      g('bennigsen',['Levin August von Bennigsen','Levin August von Bennigsen'],1745,1826,['A Hanoverian in Russian service. At Eylau he was the first who did not lose to Napoleon, at Friedland he lost everything.','Ein Hannoveraner in russischen Diensten. Bei Eylau verlor er als Erster nicht gegen Napoleon, bei Friedland verlor er alles.'],'eylau friedland leipzig')
    ],
    pr:[
      g('bluecher',['Gebhard Leberecht von Blücher','Gebhard Leberecht von Blücher'],1742,1819,['“Marshal Forwards” was past seventy and still attacked. Beaten and hurt at Ligny, he came to Waterloo two days later.','„Marschall Vorwärts“ war über siebzig und griff noch immer an. Bei Ligny geschlagen und verletzt, kam er zwei Tage später nach Waterloo.'],'auerstedt leipzig ligny waterloo'),
      g('gneisenau','August Neidhardt von Gneisenau',1760,1831,['He defended Kolberg in 1807, reformed the army with Scharnhorst and planned Blücher’s campaigns as his chief of staff.','Er verteidigte 1807 Kolberg, reformierte mit Scharnhorst das Heer und plante als Stabschef Blüchers Feldzüge.'],'leipzig ligny waterloo'),
      g('yorck','Ludwig Yorck von Wartenburg',1759,1830,['In December 1812 he made his own truce with the Russians at Tauroggen. It was the first step to Prussia’s uprising.','Im Dezember 1812 schloss er in Tauroggen eigenmächtig einen Waffenstillstand mit den Russen. Es war der erste Schritt zur Erhebung Preußens.'],'leipzig'),
      g('buelow',['Friedrich Wilhelm von Bülow','Friedrich Wilhelm von Bülow'],1755,1816,['He saved Berlin twice in 1813, at Großbeeren and at Dennewitz. At Waterloo his corps was the first of the Prussians to attack.','Er rettete Berlin 1813 zweimal, bei Großbeeren und bei Dennewitz. Bei Waterloo griff sein Korps als erstes der Preußen an.'],'leipzig waterloo')
    ],
    es:[
      g('castanos','Francisco Javier Castaños',1758,1852,['His victory at Bailén showed Europe that Napoleon’s troops could be beaten.','Sein Sieg bei Bailén zeigte Europa, dass Napoleons Truppen zu schlagen waren.'],'bailen'),
      g('blake','Joaquín Blake',1759,1827,['Of an Irish family. He led armies in the north and east of Spain and was captured with the city of Valencia in January 1812.','Aus einer irischen Familie. Er führte Armeen im Norden und Osten Spaniens und geriet im Januar 1812 mit der Stadt Valencia in Gefangenschaft.'])
    ]
  },
  1:{
    de:[
      g('hindenburg','Paul von Hindenburg',1847,1934,['Called back from retirement in 1914, he became the hero of Tannenberg and from 1916 head of the whole army. As President he made Hitler Chancellor in 1933.','1914 aus dem Ruhestand geholt, wurde er der Held von Tannenberg und ab 1916 Chef der Obersten Heeresleitung. Als Reichspräsident ernannte er 1933 Hitler zum Reichskanzler.'],'tannenberg michael'),
      g('ludendorff','Erich Ludendorff',1865,1937,['The mind behind Hindenburg. He directed the war of the last two years and staked all on the offensives of 1918.','Der Kopf hinter Hindenburg. Er lenkte den Krieg der letzten zwei Jahre und setzte 1918 alles auf die Offensiven im Westen.'],'tannenberg michael amiens'),
      g('falkenhayn','Erich von Falkenhayn',1861,1922,['Chief of the General Staff from September 1914. After Verdun and the entry of Romania into the war he had to go.','Generalstabschef ab September 1914. Nach Verdun und dem Kriegseintritt Rumäniens musste er gehen.'],'verdun somme'),
      g('mackensen','August von Mackensen',1849,1945,['He led the breakthrough at Gorlice, then the conquest of Serbia and the campaign against Romania.','Er führte den Durchbruch bei Gorlice, danach die Eroberung Serbiens und den Feldzug gegen Rumänien.'],'tannenberg gorlice')
    ],
    at:[
      g('conrad','Franz Conrad von Hötzendorf',1852,1925,['Chief of the General Staff until 1917. He had long called for war, and his plans asked more of the army than it could do.','Generalstabschef bis 1917. Er hatte lange zum Krieg gedrängt, und seine Pläne verlangten mehr, als das Heer leisten konnte.'],'lemberg gorlice brusilov piave'),
      g('boroevic',['Svetozar Boroević','Svetozar Boroević von Bojna'],1856,1920,['The Croat field marshal held the front on the Isonzo for more than two years, with fewer men and guns than the Italians.','Der kroatische Feldmarschall hielt die Front am Isonzo mehr als zwei Jahre lang, mit weniger Soldaten und Geschützen als die Italiener.'],'lemberg caporetto piave')
    ],
    tr:[
      g('kemal',['Mustafa Kemal','Mustafa Kemal'],1881,1938,['As a colonel he stopped the attacks at Gallipoli. In 1923 he founded the Republic of Turkey, and is known as Atatürk.','Als Oberst brachte er die Angriffe auf Gallipoli zum Stehen. 1923 gründete er die Republik Türkei und ist als Atatürk bekannt.'],'gallipoli megiddo'),
      g('liman',['Otto Liman von Sanders','Otto Liman von Sanders'],1855,1929,['A German general who came to Constantinople in 1913 as head of the military mission. He commanded at Gallipoli and at the end in Palestine.','Deutscher General, der 1913 als Chef der Militärmission nach Konstantinopel kam. Er befehligte auf Gallipoli und zuletzt in Palästina.'],'gallipoli megiddo')
    ],
    ru:[
      g('brusilov',['Aleksei Brusilov','Alexei Brussilow'],1853,1926,['He attacked at many places at once after short, exact shelling. Later he served in the Red Army.','Er griff nach kurzem, genauem Beschuss an vielen Stellen zugleich an. Später diente er in der Roten Armee.'],'lemberg brusilov'),
      g('yudenich',['Nikolai Yudenich','Nikolai Judenitsch'],1862,1933,['The victor of the Caucasus front. In 1919 he led a White army almost into Petrograd.','Der Sieger an der Kaukasusfront. 1919 führte er eine weiße Armee fast bis nach Petrograd.'],'erzurum'),
      g('samsonov',['Alexander Samsonov','Alexander Samsonow'],1859,1914,['He took over the Second Army only weeks before the war. After its destruction he shot himself in the forest.','Er übernahm die 2. Armee erst wenige Wochen vor dem Krieg. Nach ihrer Vernichtung erschoss er sich im Wald.'],'tannenberg')
    ],
    fr:[
      g('joffre','Joseph Joffre',1852,1931,['Commander in chief until the end of 1916. He stayed calm during the retreat of 1914 and struck back at the Marne.','Oberbefehlshaber bis Ende 1916. Er blieb während des Rückzugs von 1914 ruhig und schlug an der Marne zurück.'],'marne somme verdun'),
      g('petain','Philippe Pétain',1856,1951,['He organised the defence of Verdun and calmed the mutinies of 1917. From 1940 he led the regime of Vichy and was sentenced to death for it, then pardoned to prison for life.','Er organisierte die Verteidigung von Verdun und beruhigte die Meutereien von 1917. Ab 1940 führte er das Vichy-Regime, wurde dafür zum Tod verurteilt und zu lebenslanger Haft begnadigt.'],'verdun argonne'),
      g('foch','Ferdinand Foch',1851,1929,['In spring 1918 he became commander of all the Allied armies in the west. He dictated the armistice of 11 November.','Im Frühjahr 1918 wurde er Oberbefehlshaber aller alliierten Armeen im Westen. Er diktierte den Waffenstillstand vom 11. November.'],'marne somme amiens argonne')
    ],
    uk:[
      g('haig','Douglas Haig',1861,1928,['Commander in France from the end of 1915. He is blamed for the losses on the Somme and in Flanders and credited with the victories of 1918.','Oberbefehlshaber in Frankreich ab Ende 1915. Ihm werden die Verluste an der Somme und in Flandern vorgeworfen und die Siege von 1918 zugutegehalten.'],'somme ypres michael amiens'),
      g('allenby','Edmund Allenby',1861,1936,['A cavalryman who took Jerusalem in December 1917 and entered it on foot. At Megiddo he destroyed the Ottoman front.','Ein Kavallerist, der im Dezember 1917 Jerusalem einnahm und zu Fuß betrat. Bei Megiddo zerschlug er die osmanische Front.'],'megiddo'),
      g('monash','John Monash',1865,1931,['An engineer from Melbourne who led the Australian Corps in 1918. He planned infantry, tanks, guns and aircraft as one machine.','Ein Ingenieur aus Melbourne, der 1918 das Australische Korps führte. Er plante Infanterie, Panzer, Geschütze und Flugzeuge wie eine Maschine.'],'gallipoli ypres amiens')
    ],
    it:[
      g('cadorna','Luigi Cadorna',1850,1928,['He attacked on the Isonzo eleven times and punished his men harshly. After Caporetto he lost his command.','Er griff am Isonzo elfmal an und strafte seine Leute hart. Nach Karfreit verlor er das Kommando.'],'caporetto'),
      g('diaz','Armando Diaz',1861,1928,['He gave the beaten army rest, food and new heart, held the Piave and won at Vittorio Veneto in the last days of the war.','Er gab dem geschlagenen Heer Ruhe, Verpflegung und neuen Mut, hielt den Piave und siegte in den letzten Kriegstagen bei Vittorio Veneto.'],'piave')
    ],
    us:[
      g('pershing','John J. Pershing',1860,1948,['He built an army of two million men in France and insisted that it fight as an army of its own.','Er baute in Frankreich eine Armee von zwei Millionen Mann auf und bestand darauf, dass sie als eigene Armee kämpfte.'],'argonne')
    ]
  },
  2:{
    de:[
      g('manstein','Erich von Manstein',1887,1973,['His plan sent the tanks through the Ardennes in 1940. A British court sentenced him in 1949 for war crimes in the east.','Sein Plan schickte die Panzer 1940 durch die Ardennen. Ein britisches Gericht verurteilte ihn 1949 wegen Kriegsverbrechen im Osten.'],'france40 kursk'),
      g('guderian','Heinz Guderian',1888,1954,['He shaped the German armoured force and led it across the Meuse at Sedan and deep into the Soviet Union.','Er prägte die deutsche Panzertruppe und führte sie bei Sedan über die Maas und tief in die Sowjetunion.'],'poland france40 kiev moscow'),
      g('rommel','Erwin Rommel',1891,1944,['Known for quick attacks in the desert, where supplies failed him in the end. Suspected of knowing of the plot against Hitler, he was forced to kill himself.','Bekannt für schnelle Angriffe in der Wüste, wo ihm am Ende der Nachschub fehlte. Als Mitwisser des Anschlags auf Hitler verdächtigt, wurde er zum Selbstmord gezwungen.'],'france40 alamein dday'),
      g('paulus','Friedrich Paulus',1890,1957,['He obeyed Hitler’s order to hold Stalingrad. Made field marshal on 30 January 1943, he surrendered the next day.','Er gehorchte Hitlers Befehl, Stalingrad zu halten. Am 30. Januar 1943 zum Feldmarschall ernannt, ergab er sich am nächsten Tag.'],'stalingrad')
    ],
    it:[
      g('graziani','Rodolfo Graziani',1882,1955,['Feared for his cruelty in Libya and Ethiopia. In the winter of 1940 a much smaller British force destroyed his army in Egypt and Libya.','Berüchtigt für seine Grausamkeit in Libyen und Äthiopien. Im Winter 1940 zerschlug eine viel kleinere britische Truppe seine Armee in Ägypten und Libyen.']),
      g('messe','Giovanni Messe',1883,1968,['He led the Italian corps in Russia and the last Axis army in Tunisia, which surrendered in May 1943.','Er führte das italienische Korps in Russland und die letzte Armee der Achse in Tunesien, die im Mai 1943 kapitulierte.'])
    ],
    jp:[
      g('yamashita','Tomoyuki Yamashita',1885,1946,['He took Malaya and Singapore in seventy days. After the war he was hanged for the crimes of his troops in Manila.','Er eroberte Malaya und Singapur in siebzig Tagen. Nach dem Krieg wurde er für die Verbrechen seiner Truppen in Manila gehängt.'],'singapore'),
      g('homma','Masaharu Homma',1887,1946,['He conquered the Philippines in 1942. For the death march of Bataan he was shot in 1946.','Er eroberte 1942 die Philippinen. Für den Todesmarsch von Bataan wurde er 1946 erschossen.']),
      g('kuribayashi','Tadamichi Kuribayashi',1891,1945,['He had Iwo Jima dug full of tunnels and forbade useless charges. The Americans lost nearly 7,000 dead there.','Er ließ Iwojima mit Tunneln durchziehen und verbot sinnlose Sturmangriffe. Die Amerikaner verloren dort fast 7.000 Tote.'])
    ],
    su:[
      g('zhukov',['Georgy Zhukov','Georgi Schukow'],1896,1974,['Stalin sent him wherever it was most dangerous, from Leningrad and Moscow to Berlin, where he received the German surrender.','Stalin schickte ihn dorthin, wo es am gefährlichsten war, von Leningrad und Moskau bis Berlin, wo er die deutsche Kapitulation entgegennahm.'],'moscow stalingrad kursk bagration vistula berlin'),
      g('konev',['Ivan Konev','Iwan Konew'],1897,1973,['Zhukov’s rival on the way to Berlin. His troops reached Auschwitz in January and Prague in May 1945.','Schukows Rivale auf dem Weg nach Berlin. Seine Truppen erreichten im Januar 1945 Auschwitz und im Mai Prag.'],'moscow kursk vistula berlin'),
      g('rokossovsky',['Konstantin Rokossovsky','Konstantin Rokossowski'],1896,1968,['Arrested and beaten in Stalin’s purges, he was let out in 1940. He closed the ring at Stalingrad and led the main blow in Belarus.','In Stalins Säuberungen verhaftet und misshandelt, kam er 1940 frei. Er zerschlug den Kessel von Stalingrad und führte den Hauptstoß in Belarus.'],'moscow stalingrad kursk bagration'),
      g('vasilevsky',['Aleksandr Vasilevsky','Alexander Wassilewski'],1895,1977,['As Chief of the General Staff he planned the counter-attack of Stalingrad. In August 1945 he led the campaign in Manchuria.','Als Generalstabschef plante er den Gegenangriff von Stalingrad. Im August 1945 leitete er den Feldzug in der Mandschurei.'],'stalingrad kursk bagration'),
      g('chuikov',['Vasily Chuikov','Wassili Tschuikow'],1900,1982,['His 62nd Army held the ruins on the bank of the Volga. In Berlin he took the surrender of the garrison.','Seine 62. Armee hielt die Ruinen am Ufer der Wolga. In Berlin nahm er die Kapitulation der Garnison entgegen.'],'stalingrad vistula berlin')
    ],
    us:[
      g('eisenhower','Dwight D. Eisenhower',1890,1969,['Supreme commander of the Allies in western Europe. He had to lead generals of many nations, and in 1953 he became President.','Oberbefehlshaber der Alliierten in Westeuropa. Er musste Generale vieler Nationen führen und wurde 1953 Präsident.'],'dday bulge'),
      g('bradley','Omar N. Bradley',1893,1981,['He led the American troops in Normandy and then an army group of more than a million men.','Er führte die amerikanischen Truppen in der Normandie und danach eine Heeresgruppe von über einer Million Mann.'],'dday bulge'),
      g('patton','George S. Patton',1885,1945,['Fast and loud, he led the Third Army across France and to Bastogne. He died after a car accident in December 1945.','Schnell und laut, führte er die 3. Armee durch Frankreich und nach Bastogne. Er starb im Dezember 1945 nach einem Autounfall.'],'bulge'),
      g('macarthur','Douglas MacArthur',1880,1964,['Driven from the Philippines in 1942, he returned in 1944. He accepted the surrender of Japan and governed the country until 1951.','1942 von den Philippinen vertrieben, kehrte er 1944 zurück. Er nahm Japans Kapitulation entgegen und regierte das Land bis 1951.'])
    ],
    uk:[
      g('montgomery','Bernard Montgomery',1887,1976,['He prepared his battles long and thoroughly. After El Alamein he led the ground forces at the landing in Normandy.','Er bereitete seine Schlachten lange und gründlich vor. Nach El Alamein führte er die Landtruppen bei der Landung in der Normandie.'],'france40 alamein dday bulge'),
      g('slim','William Slim',1891,1970,['He led the “forgotten army” of British, Indian, Gurkha and African soldiers in Burma, first in retreat and then to victory.','Er führte in Birma die „vergessene Armee“ aus Briten, Indern, Gurkhas und Afrikanern, erst auf dem Rückzug und dann zum Sieg.'],'imphal'),
      g('alexander','Harold Alexander',1891,1969,['He commanded the rearguard at Dunkirk. Later he led the Allied armies in Tunisia and Italy.','Er befehligte die Nachhut von Dünkirchen. Später führte er die alliierten Armeen in Tunesien und Italien.'],'france40 alamein')
    ],
    fr:[
      g('gamelin','Maurice Gamelin',1872,1958,['Commander in chief in 1940. He sent his best troops to Belgium and had no reserve when the front broke at Sedan.','Oberbefehlshaber im Jahr 1940. Er schickte seine besten Truppen nach Belgien und hatte keine Reserve, als die Front bei Sedan brach.'],'france40'),
      g('degaulle','Charles de Gaulle',1890,1970,['He had called for an armoured force before the war. On 18 June 1940 he asked the French from London to fight on.','Er hatte vor dem Krieg eine Panzertruppe gefordert. Am 18. Juni 1940 rief er die Franzosen von London aus zum Weiterkämpfen auf.'],'france40'),
      g('leclerc','Philippe Leclerc',1902,1947,['With a small column he crossed the Sahara from Chad. In August 1944 his armoured division entered Paris.','Mit einer kleinen Kolonne zog er vom Tschad durch die Sahara. Im August 1944 fuhr seine Panzerdivision in Paris ein.']),
      g('juin','Alphonse Juin',1888,1967,['His mountain troops from North Africa opened the way around Monte Cassino in May 1944.','Seine Gebirgstruppen aus Nordafrika öffneten im Mai 1944 den Weg um Monte Cassino herum.'])
    ],
    cn:[
      g('chiang','Chiang Kai-shek',1887,1975,['Head of the government and of the army. He traded land for time and moved his capital to Chongqing.','Chef der Regierung und des Heeres. Er tauschte Raum gegen Zeit und verlegte seine Hauptstadt nach Chongqing.'],'shanghai'),
      g('xueyue','Xue Yue',1896,1998,['He defended the city of Changsha against three Japanese attacks from 1939 to 1942.','Er verteidigte die Stadt Changsha von 1939 bis 1942 gegen drei japanische Angriffe.'])
    ]
  }
}
