import {battles} from './battles.js'

// How capable were Napoleon's marshals? Their battles, six marks and the calculation behind the page of each marshal and the list in their hall.
// battles.js has the battles with their results and sources. This file says who led in them and gives the marks, which are a judgement. It knows no page.
// Marks 0 to 10: army command alone, tactics on the field, organisation and supply, courage, judgement and reliability.
// led: battles in which he commanded the French side himself. "<" he was clearly outnumbered, ">" he clearly had more men (from about 5 to 4 on).
// under: battles as commander of a division or corps under Napoleon. with: the same under another general.
// Results that he fought for on the other side carry their own result: grossbeeren=won.
const rows=[
  ['berthier',[2,4,10,6,9],'','lodi rivoli marengo ulm austerlitz jena eylau friedland aspern wagram borodino lutzen bautzen dresden leipzig','',
    ['He made the plans of Napoleon work, across half a continent and for eighteen years','Er setzte Napoleons Pläne in die Tat um, über einen halben Kontinent und achtzehn Jahre lang'],['Left alone with the army in April 1809, he scattered it','Im April 1809 mit der Armee allein gelassen, zersplitterte er sie']],
  ['murat',[3,7,3,10,4],'turbigo wertingen> amstetten schongrabern> prenzlau lubeck> golymin> ostrovno krasny1> tarutino liebertwolkwitz panaro occhiobello tolentino>','marengo aboukir acre ulm austerlitz jena eylau heilsberg smolensk borodino dresden leipzig','valutino',
    ['The greatest cavalry leader of his time, at his best in the charge and the pursuit','Der größte Reiterführer seiner Zeit, am stärksten im Angriff und in der Verfolgung'],['Wore out his horses in Russia, left the army in 1813 and lost Naples','Verbrauchte in Russland seine Pferde, verließ 1813 die Armee und verlor Neapel']],
  ['moncey',[4,5,7,7,8],'valencia08','','marcial94 tudela saragossa paris',
    ['Opened the way into Spain in 1794 and kept his honour in 1815','Öffnete 1794 den Weg nach Spanien und bewahrte 1815 seine Ehre'],['Hardly ever in command himself, and beaten back before Valencia','Führte fast nie selbst und wurde vor Valencia abgewiesen']],
  ['jourdan',[6,6,7,6,7],'wattignies> fleurus ourthe roer hochst wetzlar wolfring amberg< wurzburg< ostrach< stockach<','','hondschoote talavera vitoria',
    ['Saved the Republic at Wattignies and Fleurus and built up its army by law','Rettete die Republik bei Wattignies und Fleurus und schuf ihrer Armee das Gesetz'],['Lost to Archduke Charles again and again, and later to Wellington','Verlor immer wieder gegen Erzherzog Karl und später gegen Wellington']],
  ['massena',[9,9,4,9,6],'zurich1< zurich2 genoa< caldiero05 gaeta ebelsberg rodrigo almeida bussaco> fuentes>','montenotte dego lodi lonato castiglione rovereto bassano sangiorgio caldiero arcole rivoli favorita landshut aspern wagram','loano znaim',
    ['Won a war without Napoleon, at Zürich, and never gave up a position lightly','Gewann bei Zürich einen Krieg ohne Napoleon und gab keine Stellung leicht auf'],['Let his soldiers go hungry while he looted, and failed before Lisbon','Ließ seine Soldaten hungern, während er plünderte, und scheiterte vor Lissabon']],
  ['augereau',[4,7,5,9,5],'lorenzo millesimo gerona limonest','ceva primolano castiglione bassano caldiero arcole jena eylau leipzig','boulou figueras loano golymin',
    ['A hard fighter and a good drillmaster, decisive at Castiglione','Ein harter Kämpfer und guter Ausbilder, bei Castiglione entscheidend'],['Burnt out after Eylau, he hardly defended Lyon in 1814','Nach Eylau ausgebrannt, verteidigte er 1814 Lyon kaum']],
  ['bernadotte',[6,6,8,7,3],'deining< neumarkt96< halle mohrungen grossbeeren=won> dennewitz=won>','ulm austerlitz wagram','roer lubeck leipzig=won',
    ['Good at order and at winning people over, and a cautious commander of armies','Gut in Ordnung und im Gewinnen von Menschen, und ein vorsichtiger Heerführer'],['Did not come to Davout’s help at Auerstedt, and gave way at Wagram','Kam Davout bei Auerstedt nicht zu Hilfe und wich bei Wagram']],
  ['soult',[7,7,9,6,6],'gamonal> corunna chaves braga porto1 porto2< arzobispo ocana< badajoz gebora albuera< pyrenees marcial13 nivelle nive orthez toulouse','ulm austerlitz jena eylau heilsberg bautzen ligny waterloo','altenkirchen wetzlar stockach zurich1 zurich2 genoa lubeck',
    ['Trained the best corps of the army and defended the Pyrenees step by step','Bildete das beste Korps der Armee aus und verteidigte die Pyrenäen Schritt für Schritt'],['Planned well and let go too soon, and was a poor chief of staff at Waterloo','Plante gut und ließ zu früh nach, und war bei Waterloo ein schwacher Stabschef']],
  ['lannes',[7,10,6,10,8],'chatillon> ivrea chiusella montebello saalfeld> pultusk< tudela saragossa','fombio lodi bassano arcole acre aboukir marengo ulm austerlitz jena heilsberg friedland abensberg eggmuhl regensburg aspern','wertingen schongrabern danzig',
    ['The best leader of an advance guard, who held far stronger armies until Napoleon came','Der beste Führer einer Vorhut, der weit stärkere Armeen festhielt, bis Napoleon kam'],['Hot-tempered, and seldom tested with an army of his own','Aufbrausend und selten mit einer eigenen Armee erprobt']],
  ['mortier',[5,7,7,8,9],'durnstein< campomaior','friedland lutzen bautzen dresden leipzig montmirail thierry craonne laon','zurich2 danzig saragossa arzobispo ocana gebora badajoz champenoise paris',
    ['Steady and on good terms with all, reliable in any place','Verlässlich an jedem Platz und mit allen in gutem Einvernehmen'],['Followed orders better than he found ways of his own','Führte Befehle besser aus, als er eigene Wege fand']],
  ['ney',[3,8,4,10,5],'gunzburg elchingen magdeburg oitaven banos coa> redinha foz valutino dennewitz quatrebras','ulm jena eylau friedland smolensk borodino krasny2 berezina lutzen bautzen dresden leipzig brienne rothiere champaubert montmirail vauchamps craonne laon reims arcis waterloo','altenkirchen friedberg forchheim amberg wurzburg neuwied winterthur hohenlinden rodrigo bussaco krasny1 vyazma',
    ['Nobody led a rearguard better, on the way from Moscow and in Portugal','Niemand führte eine Nachhut besser, auf dem Weg von Moskau und in Portugal'],['Lost sight of the whole once he was in the fight, at Dennewitz and at Waterloo','Verlor im Kampf den Blick für das Ganze, bei Dennewitz und bei Waterloo']],
  ['davout',[9,10,10,9,10],'auerstedt< teugn mogilev< vyazma< hamburg','aboukir austerlitz eylau abensberg eggmuhl regensburg wagram smolensk borodino krasny2','mincio golymin',
    ['Beat the main Prussian army with one corps, and had the best kept troops of all','Schlug mit einem Korps die preußische Hauptarmee und hatte die am besten geführten Truppen'],['Hard and disliked, and left in Hamburg and Paris when Napoleon needed him in the field','Hart und unbeliebt, und in Hamburg und Paris gelassen, als Napoleon ihn im Feld brauchte']],
  ['bessieres',[4,7,7,9,8],'rioseco< neumarkt09<','austerlitz eylau landshut aspern wagram borodino','gamonal fuentes',
    ['Led the cavalry of the Guard with a cool head and beat a larger army in Spain','Führte die Gardekavallerie mit kühlem Kopf und schlug in Spanien eine größere Armee'],['Gave Masséna little help at Fuentes de Oñoro','Half Masséna bei Fuentes de Oñoro nur wenig']],
  ['kellermann',[5,6,8,7,7],'valmy argentine< stmaurice','','',
    ['Stood fast at Valmy, and later trained the recruits of the whole army','Hielt bei Valmy stand und bildete später die Rekruten der ganzen Armee aus'],['Slow before Lyon in 1793, and no field command after 1797','1793 vor Lyon zögerlich, und nach 1797 kein Kommando im Feld']],
  ['lefebvre',[3,6,6,9,7],'danzig zornoza> bergisel','jena abensberg montmirail arcis','fleurus altenkirchen wetzlar friedberg forchheim amberg neuwied ostrach',
    ['An old sergeant whom his soldiers trusted, and the conqueror of Danzig','Ein alter Sergeant, dem seine Soldaten vertrauten, und der Eroberer von Danzig'],['Out of his depth alone: too early at Zornoza, driven out of Tyrol','Allein überfordert: zu früh bei Zornoza, aus Tirol vertrieben']],
  ['perignon',[5,6,6,7,7],'figueras rosas95','','boulou novi',
    ['Took over at Figueras when his general fell, and won the war in the eastern Pyrenees','Übernahm bei Figueras, als sein General fiel, und gewann den Krieg in den Ostpyrenäen'],['Wounded and captured at Novi, and never again in a great battle','Bei Novi verwundet und gefangen, danach in keiner großen Schlacht mehr']],
  ['serurier',[4,6,7,7,8],'mantua verderio<','mondovi favorita','loano magnano cassano',
    ['Honest and strict, he took the surrender of Mantua','Ehrlich und streng, nahm er die Übergabe von Mantua entgegen'],['Cut off at Verderio in 1799, he had to surrender himself','1799 bei Verderio abgeschnitten, musste er sich selbst ergeben']],
  ['brune',[5,5,5,6,5],'bergen< alkmaar castricum mincio stralsund','','hondschoote',
    ['Drove the British and Russians out of Holland','Vertrieb die Briten und Russen aus Holland'],['Nearly lost a division on the Mincio, and is said to have enriched himself','Verlor am Mincio fast eine Division und soll sich bereichert haben']],
  ['victor',[5,7,6,8,6],'espinosa ucles ibor medellin alcantara> barrosa cadiz smoliani','dego favorita marengo friedland berezina bautzen dresden leipzig hanau brienne rothiere montereau mormant craonne','boulou loano magnano cassano trebbia genola montebello talavera',
    ['Won three battles in Spain within five months and held the bridges of the Berezina','Gewann in fünf Monaten drei Schlachten in Spanien und deckte die Brücken der Beresina'],['Quarrelled with those beside him, and came late to Montereau','Stritt mit seinen Nachbarn und kam zu spät nach Montereau']],
  ['macdonald',[5,7,7,8,7],'civita modena trebbia laibach figueras11 riga katzbach','wagram lutzen bautzen leipzig hanau','courtrai tourcoing tournai piave',
    ['Broke the Austrian centre at Wagram, and was honest to the last','Durchbrach bei Wagram die österreichische Mitte und blieb bis zuletzt aufrichtig'],['Lost both large battles of his own, on the Trebbia and the Katzbach','Verlor seine beiden großen Schlachten, an der Trebbia und an der Katzbach']],
  ['oudinot',[3,6,6,10,7],'klyastitsy grossbeeren< baraube','austerlitz friedland wagram berezina bautzen leipzig rothiere arcis mormant','zurich1 zurich2 mincio wertingen amstetten ostrolenka dennewitz',
    ['Famous for his grenadiers and for more than thirty wounds, and decisive at the Berezina','Berühmt für seine Grenadiere und über dreißig Wunden, und entscheidend an der Beresina'],['Lost every battle here in which he commanded alone','Verlor hier jede Schlacht, in der er allein befahl']],
  ['marmont',[6,7,9,7,5],'kita gospic znaim< bodon salamanca mockern< champenoise< paris<','castiglione marengo ulm wagram lutzen bautzen dresden leipzig hanau rothiere champaubert vauchamps laon reims','',
    ['A learned gunner who governed Dalmatia well and moved his troops with skill','Ein gelehrter Artillerist, der Dalmatien gut verwaltete und seine Truppen geschickt bewegte'],['Stretched his army too far at Salamanca, and was surprised at Laon','Zog seine Armee bei Salamanca zu weit auseinander und wurde bei Laon überrascht']],
  ['suchet',[9,8,10,8,9],'bormida borghetto oneglia tende var< alcaniz maria< belchite margalef lerida mequinenza tortosa tarragona saguntum valencia castalla tarragona13','ulm austerlitz jena','saalfeld pultusk ostrolenka saragossa',
    ['Won, fed and governed the east of Spain when all others failed there','Gewann, versorgte und regierte den Osten Spaniens, als dort alle anderen scheiterten'],['Never met Wellington, and his storm of Tarragona ended in a massacre','Traf nie auf Wellington, und seine Erstürmung von Tarragona endete in einem Massaker']],
  ['saintcyr',[8,9,5,7,4],'biberach00 rosas08 cardedeu molins valls polotsk1 polotsk2< dresden13','dresden','ettlingen friedberg96 biberach emmendingen stockach novi',
    ['A tactician of the first rank, who won his first four battles in Spain','Ein Taktiker ersten Ranges, der seine ersten vier Kämpfe in Spanien gewann'],['Kept to himself, helped nobody and left his army without waiting for relief','Blieb für sich, half niemandem und verließ seine Armee, ohne die Ablösung abzuwarten']],
  ['poniatowski',[6,7,8,9,9],'zielence raszyn<','smolensk borodino leipzig','tarutino',
    ['Built up the Polish army and won back Kraków in 1809','Baute die polnische Armee auf und gewann 1809 Krakau zurück'],['Seldom had a free hand or enough men','Hatte selten freie Hand oder genug Männer']],
  ['grouchy',[4,7,5,8,6],'wavre>','eylau friedland wagram borodino brienne rothiere vauchamps mormant craonne ligny','alessandria novi hohenlinden piave raab krasny1',
    ['One of the best leaders of heavy cavalry, at Friedland and Vauchamps','Einer der besten Führer schwerer Reiterei, bei Friedland und Vauchamps'],['Followed the letter of his orders on 18 June 1815 and not the sound of the guns','Folgte am 18. Juni 1815 dem Wortlaut seines Befehls und nicht dem Kanonendonner']]
]
/** The marshals by id: marks, plus and minus in two languages, and battles in their order with day, name, result, role (led, under, with) and odds ("<", ">" or ""). */
export const marshals=new Map(rows.map(([id,marks,led,under,others,plus,minus])=>{
  const read=(text,role)=>text.split(' ').filter(Boolean).map(word=>{
    const [,key,own,odds]=word.match(/^([a-z0-9]+)(?:=([a-z]+))?([<>]?)$/),battle=battles.get(key)
    if(!battle)throw Error(`${id}: ${key} is not in battles.js`)
    return {...battle,result:own||battle.result,against:!!own,role,odds}
  })
  return [id,{id,marks,plus,minus,battles:[...read(led,'led'),...read(under,'under'),...read(others,'with')].sort((a,b)=>a.day<b.day?-1:a.day>b.day?1:0)}]
}))

/** What counts: the share of the battles in the result, and the weight of each mark. */
export const views={even:[.5,[1,1,1,1,1]],battles:[1,[1,1,1,1,1]],army:[.5,[4,1,2,0,1]],corps:[.3,[0,4,1,2,2]]}
/** Won, undecided and lost battles of a role, or of all. */
export function tally(marshal,role){
  const count={won:0,open:0,lost:0,all:0}
  for(const b of marshal.battles)if(!role||b.role===role){count[b.result]++;count.all++}
  return count
}
const worth={won:1,open:.5,lost:0},shift={'<':.25,'>':-.25,'':0}
export const quarter=.25,neutral=4
/**
 * The calculation. A battle is worth 1 point if won, 1/2 if undecided and 0 if lost, 1/4 more against clearly more men and 1/4 less with clearly more.
 * A battle that he led himself counts whole, one under another commander a quarter, as he had only a share in it.
 * Four undecided battles are added for everybody, so that one or two lucky days do not make a genius. The mean is the record, 0 to 100.
 * The result joins the record and the mean of the marks.
 */
export function rate(marshal,view='even'){
  let points=neutral*worth.open,weight=neutral
  for(const b of marshal.battles){const share=b.role==='led'?1:quarter;points+=share*(worth[b.result]+shift[b.odds]);weight+=share}
  const [part,weights]=views[view],record=points/weight*100
  const ability=marshal.marks.reduce((sum,mark,i)=>sum+mark*weights[i],0)/weights.reduce((a,b)=>a+b,0)*10
  const led=tally(marshal,'led').all
  return {record,points,weight,ability,part,total:Math.round(record*part+ability*(1-part)),spread:led>=10?6:led>=5?9:13}
}
export const scale=[[80,'Outstanding','Herausragend'],[70,'Very capable','Sehr fähig'],[60,'Capable','Fähig'],[50,'Middling','Mittelmäßig'],[0,'Weak','Schwach']]
/** All marshals from the best result down, equal ones on the same place. */
export function ranking(view){
  const all=[...marshals.values()].map(m=>({...m,...rate(m,view)})).sort((a,b)=>b.total-a.total||b.record-a.record)
  return all.map(m=>({...m,place:1+all.filter(o=>o.total>m.total).length}))
}
