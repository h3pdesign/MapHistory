import {createElement,Landmark} from 'lucide'
import {button,make,of,t} from '../../biology/parts.js'

// Two drawings to tap on, the family of the Greek gods and the Norse world tree, and the table that compares the gods of the four peoples.
// A point of a drawing: id, x and y in parts of a hundred of its width and height, name, text, and if it has one the exhibit that shows it.
const roman=p=>typeof p.roman==='string'?p.roman:of(p.roman)
function drawing({name,className,width,lines,points,first,links,piecesOf,visit}){
  const svg=make('div','mcLines');svg.innerHTML=lines
  const said=make('div','gdSaid'),more=make('div','cmLinks')
  said.setAttribute('aria-live','polite')
  const dots=points.map(p=>{
    const b=button('mcPoint '+(p.kind||''),()=>choose(p.id),make('strong','',of(p.name)),p.roman&&make('small','',roman(p)))
    b.style.left=p.x+'%';b.style.top=p.y+'%'
    return b
  })
  const field=make('div','mcField',svg,...dots)
  field.style.minWidth=`calc(${width}*var(--text-size,1))`
  const frame=make('div','mcFrame',field)
  frame.tabIndex=0;frame.setAttribute('role','group');frame.setAttribute('aria-label',of(name))
  function choose(id){
    const p=points.find(p=>p.id===id),near=new Set(links?links(id):[])
    dots.forEach((b,i)=>{b.setAttribute('aria-pressed',points[i].id===id);b.classList.toggle('near',near.has(points[i].id))})
    svg.querySelectorAll('[data-of]').forEach(line=>line.classList.toggle('on',line.dataset.of.split(' ').includes(id)))
    said.replaceChildren(make('h3','',of(p.name)),p.roman&&make('p','bnSize',t('In Rome: ','In Rom: ')+roman(p))||'',make('p','',of(p.text)))
    more.replaceChildren(...(p.piece?[button('cmLink',()=>visit(p.piece),createElement(Landmark),of(piecesOf.get(p.piece).name))]:[]))
  }
  choose(first)
  // Where the drawing is wider than the screen, it starts with the first point in the middle.
  const start=new ResizeObserver(()=>{if(!frame.clientWidth)return;start.disconnect();frame.scrollLeft=dots[points.findIndex(p=>p.id===first)].offsetLeft-frame.clientWidth/2})
  start.observe(frame)
  return make('div','mcChart '+className,frame,make('div','gdStep',said,more))
}

// Hesiod's family of the gods. from: the parents.
const g=(id,x,y,from,name,roman,text,piece,kind)=>({id,x,y,from,name,roman,text,piece,kind})
const gods=[
  g('chaos',50,6,[],['Chaos','Chaos'],'',['First there was a gap, says Hesiod. Out of it came the earth, love, night and the deep Tartarus. He asks no further.','Zuerst war ein gähnender Spalt, sagt Hesiod. Aus ihm kamen die Erde, die Liebe, die Nacht und der tiefe Tartaros. Weiter fragt er nicht.'],'','old'),
  g('gaia',36,20,['chaos'],['Gaia, the earth','Gaia, die Erde'],'Tellus',['She brings forth the sky all by herself and then has children with him: twelve Titans, three Cyclopes and three giants with a hundred arms.','Sie bringt den Himmel ganz allein hervor und bekommt dann Kinder mit ihm: zwölf Titanen, drei Kyklopen und drei Riesen mit hundert Armen.'],'','old'),
  g('uranus',64,20,['gaia'],['Uranus, the sky','Uranos, der Himmel'],'Caelus',['He hated his children and pushed them back into the earth. His youngest son lay in wait for him with a sickle. From what fell into the sea rose Aphrodite.','Er hasste seine Kinder und stieß sie in die Erde zurück. Sein jüngster Sohn lauerte ihm mit einer Sichel auf. Aus dem, was ins Meer fiel, stieg Aphrodite.'],'','old'),
  g('iapetus',13,37,['gaia','uranus'],['Iapetus','Iapetos'],'',['A Titan, father of Atlas and Prometheus.','Ein Titan, Vater von Atlas und Prometheus.'],'','old'),
  g('rhea',38,37,['gaia','uranus'],['Rhea','Rhea'],'Ops',['Cronus swallowed each of her children. For the last one she gave him a stone wrapped in cloth and hid the baby in a cave on Crete.','Kronos verschlang jedes ihrer Kinder. Beim letzten gab sie ihm einen Stein in Windeln und versteckte das Kind in einer Höhle auf Kreta.'],'','old'),
  g('cronus',56,37,['gaia','uranus'],['Cronus','Kronos'],'Saturn',['He had overthrown his father and had been told that a son would do the same to him. When Zeus was grown, he made him bring all the others up again. Ten years of war followed.','Er hatte seinen Vater gestürzt und wusste, dass ein Sohn ihm dasselbe antun würde. Als Zeus groß war, ließ er ihn alle anderen wieder ausspucken. Es folgten zehn Jahre Krieg.'],'','old'),
  g('leto',86,37,[],['Leto','Leto'],'Latona',['Daughter of two Titans. Jealous Hera forbade every land to take her in. Only the small floating island of Delos dared to.','Tochter zweier Titanen. Die eifersüchtige Hera verbot jedem Land, sie aufzunehmen. Nur die kleine schwimmende Insel Delos wagte es.'],'','old'),
  g('prometheus',7,55,['iapetus'],['Prometheus','Prometheus'],'',['He stole fire for mankind. Zeus had him chained to the Caucasus, where an eagle ate his liver every day, until Heracles shot it.','Er stahl das Feuer für die Menschen. Zeus ließ ihn an den Kaukasus ketten, wo ein Adler täglich seine Leber fraß, bis Herakles ihn erschoss.']),
  g('atlas',19,55,['iapetus'],['Atlas','Atlas'],'',['After the war he had to carry the sky at the western edge of the world. Our books of maps are named after him.','Nach dem Krieg musste er am Westrand der Welt den Himmel tragen. Nach ihm heißen unsere Kartenbücher.']),
  g('hestia',31,55,['rhea','cronus'],['Hestia','Hestia'],'Vesta',['The eldest, goddess of the hearth. Every meal began with her, and there are hardly any stories about her.','Die Älteste, Göttin des Herdes. Mit ihr begann jede Mahlzeit, und Geschichten über sie gibt es kaum.']),
  g('demeter',42,55,['rhea','cronus'],['Demeter','Demeter'],'Ceres',['Goddess of grain. When she mourns her daughter, nothing grows. Cereals are named after her Roman name.','Göttin des Getreides. Wenn sie um ihre Tochter trauert, wächst nichts. Nach ihrem römischen Namen heißen die Zerealien.'],'persephone'),
  g('hades',53,55,['rhea','cronus'],['Hades','Hades'],'Pluto',['The brothers drew lots for the world, and he got the world below. He is strict, not evil. People did not like to say his name and called him “the rich one”.','Die Brüder losten um die Welt, und er bekam die Unterwelt. Er ist streng, nicht böse. Man sprach seinen Namen ungern aus und nannte ihn „den Reichen“.'],'kerberos'),
  g('poseidon',64,55,['rhea','cronus'],['Poseidon','Poseidon'],['Neptune','Neptun'],['Lord of the sea, of horses and of earthquakes. He lost Athens to Athena: his gift was a salt spring, hers the olive tree.','Herr des Meeres, der Pferde und der Erdbeben. Athen verlor er an Athene: Sein Geschenk war eine Salzquelle, ihres der Ölbaum.'],'neptune'),
  g('zeus',76,55,['rhea','cronus'],['Zeus','Zeus'],'Jupiter',['The youngest became king of gods and men. He has thunder and lightning, and countless children with goddesses and mortal women.','Der Jüngste wurde König der Götter und Menschen. Er hat Blitz und Donner und zahllose Kinder mit Göttinnen und sterblichen Frauen.'],'zeus'),
  g('hera',89,55,['rhea','cronus'],['Hera','Hera'],'Juno',['Sister and wife of Zeus, goddess of marriage. She could not punish him, so she pursued the other women and their children, Heracles above all.','Schwester und Frau des Zeus, Göttin der Ehe. Ihn konnte sie nicht strafen, darum verfolgte sie die anderen Frauen und deren Kinder, vor allem Herakles.']),
  g('aphrodite',6,76,['uranus'],['Aphrodite','Aphrodite'],'Venus',['Born from the foam of the sea and washed ashore on Cyprus, says Hesiod. In Homer she is simply a daughter of Zeus.','Geboren aus dem Schaum des Meeres und auf Zypern an Land gespült, sagt Hesiod. Bei Homer ist sie einfach eine Tochter des Zeus.'],'venus'),
  g('persephone',18,76,['demeter','zeus'],['Persephone','Persephone'],'Proserpina',['Queen of the dead for a part of each year, and a girl picking flowers for the rest.','Für einen Teil des Jahres Königin der Toten und für den Rest ein Mädchen, das Blumen pflückt.'],'persephone'),
  g('athena',30,76,['zeus'],['Athena','Athene'],'Minerva',['She sprang from the head of Zeus. She helps the clever ones: Perseus, Heracles, Odysseus.','Sie sprang aus dem Kopf des Zeus. Sie hilft den Klugen: Perseus, Herakles, Odysseus.'],'athena'),
  g('hephaestus',42,76,['hera','zeus'],['Hephaestus','Hephaistos'],['Vulcan','Vulcanus'],['The lame smith of the gods. He caught his wife Aphrodite with Ares in a net as fine as a spider’s web and called all the others to look.','Der hinkende Schmied der Götter. Er fing seine Frau Aphrodite mit Ares in einem Netz, so fein wie Spinnweben, und rief alle anderen zum Ansehen.']),
  g('ares',53,76,['hera','zeus'],['Ares','Ares'],'Mars',['War as a raging mob. Zeus tells him to his face that he likes him least of all the gods.','Der Krieg als Raserei. Zeus sagt ihm ins Gesicht, dass er ihn von allen Göttern am wenigsten mag.'],'mars'),
  g('hermes',64,76,['atlas','zeus'],['Hermes','Hermes'],['Mercury','Merkur'],['Messenger, trader, thief and guide of the dead. His mother Maia is a daughter of Atlas.','Bote, Händler, Dieb und Führer der Toten. Seine Mutter Maia ist eine Tochter des Atlas.'],'hermes'),
  g('apollo',76,76,['leto','zeus'],['Apollo','Apollon'],'Apollo',['Twin of Artemis, born on Delos under a palm tree. The Romans kept his name.','Zwilling der Artemis, geboren auf Delos unter einer Palme. Die Römer behielten seinen Namen.'],'apollo'),
  g('artemis',89,76,['leto','zeus'],['Artemis','Artemis'],'Diana',['Twin of Apollo, hunter and mistress of the animals.','Zwilling Apollons, Jägerin und Herrin der Tiere.'],'artemis'),
  g('dionysos',23,94,['zeus'],['Dionysos','Dionysos'],'Bacchus',['His mother Semele burned when she wanted to see Zeus in his true form. Zeus sewed the unborn child into his thigh.','Seine Mutter Semele verbrannte, als sie Zeus in wahrer Gestalt sehen wollte. Zeus nähte das ungeborene Kind in seinen Schenkel ein.'],'dionysos','hero'),
  g('heracles',41,94,['zeus'],['Heracles','Herakles'],'Hercules',['His mother Alcmene was the granddaughter of Perseus. Hera sent two snakes into his cradle, and he strangled them.','Seine Mutter Alkmene war eine Enkelin des Perseus. Hera schickte zwei Schlangen in seine Wiege, und er erwürgte sie.'],'herakles','hero'),
  g('perseus',59,94,['zeus'],['Perseus','Perseus'],'',['Zeus came to Danaë as golden rain. His descendants built and ruled Mycenae.','Zu Danaë kam Zeus als goldener Regen. Seine Nachkommen herrschten in Mykene.'],'perseus','hero'),
  g('helen',77,94,['zeus'],['Helen','Helena'],'',['Zeus visited Leda as a swan, and Helen hatched from an egg. She was the most beautiful woman in the world, and a whole war was blamed on her.','Zu Leda kam Zeus als Schwan, und Helena schlüpfte aus einem Ei. Sie war die schönste Frau der Welt, und einen ganzen Krieg gab man ihr zur Schuld.'],'paris','hero')
]
export function family(piecesOf,visit){
  const at=new Map(gods.map(p=>[p.id,p]))
  const lines='<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+gods.flatMap(p=>p.from.map(id=>{
    const a=at.get(id),half=(a.y+p.y)/2
    return a.y===p.y?`<path data-of="${id} ${p.id}" d="M${a.x} ${a.y}H${p.x}"/>`:`<path data-of="${id} ${p.id}" d="M${a.x} ${a.y}C${a.x} ${half} ${p.x} ${half} ${p.x} ${p.y}"/>`
  })).join('')+'</svg>'
  return drawing({name:['Family tree of the Greek gods after Hesiod','Stammbaum der griechischen Götter nach Hesiod'],className:'mcFamily',width:'860px',lines,points:gods,first:'zeus',piecesOf,visit,
    links:id=>gods.flatMap(p=>p.from.includes(id)?[p.id]:p.id===id?p.from:[])})
}

const w=(id,x,y,name,text,piece,kind='')=>({id,x,y,name,text,piece,kind})
const worlds=[
  w('asgard',50,17,['Asgard','Asgard'],['Castle of the Æsir, with a wall that a giant built for them and was cheated of his pay. Here stands Valhalla, its roof covered with shields. Half of those who die in battle feast here, the other half go to Freyja.','Burg der Asen, mit einer Mauer, die ihnen ein Riese baute und um seinen Lohn betrogen wurde. Hier steht Walhall, das Dach mit Schilden gedeckt. Die Hälfte derer, die im Kampf fallen, feiert hier, die andere Hälfte kommt zu Freyja.'],'odin'),
  w('vanaheim',20,28,['Vanaheim','Wanenheim'],['Home of the Vanir, gods of sea, fields and wealth. After a war they made peace with the Æsir, and Njord, Freyr and Freyja moved to Asgard.','Heimat der Wanen, der Götter von Meer, Feldern und Reichtum. Nach einem Krieg schlossen sie Frieden mit den Asen, und Njörd, Freyr und Freyja zogen nach Asgard.']),
  w('alfheim',80,28,['Alfheim','Albenheim'],['The light elves live here. The gods gave this world to Freyr as a present when he got his first tooth.','Hier wohnen die Lichtalben. Die Götter schenkten diese Welt Freyr, als er seinen ersten Zahn bekam.']),
  w('midgard',50,47,['Midgard','Midgard'],['The world of people. The gods made it from the body of the giant Ymir: the sea from his blood, mountains from his bones, the sky from his skull. The serpent lies around it, and the rainbow Bifrost leads up to Asgard.','Die Welt der Menschen. Die Götter machten sie aus dem Leib des Riesen Ymir: das Meer aus seinem Blut, die Berge aus den Knochen, den Himmel aus dem Schädel. Um sie liegt die Schlange, und die Regenbogenbrücke Bifröst führt nach Asgard.'],'serpent'),
  w('jotunheim',17,51,['Jotunheim','Jötunheim'],['Land of the giants in the east, cold and rocky. Gods go there to fight, to steal and to marry. Odin’s own mother was a giantess.','Land der Riesen im Osten, kalt und felsig. Die Götter ziehen hin, um zu kämpfen, zu stehlen und zu heiraten. Odins eigene Mutter war eine Riesin.'],'giants'),
  w('svartalfheim',83,51,['Svartalfheim','Schwarzalbenheim'],['Below the earth the dwarves work at their forges. From them come Thor’s hammer, Odin’s spear and a ship that folds up like a cloth.','Unter der Erde stehen die Zwerge an ihren Essen. Von ihnen kommen Thors Hammer, Odins Speer und ein Schiff, das man wie ein Tuch zusammenfaltet.'],'hammer'),
  w('muspelheim',80,75,['Muspelheim','Muspelheim'],['Fire and heat in the south, older than everything else. The giant Surt waits there with a flaming sword for the last day.','Feuer und Hitze im Süden, älter als alles andere. Der Riese Surt wartet dort mit einem flammenden Schwert auf den letzten Tag.'],'','old'),
  w('niflheim',20,75,['Niflheim','Niflheim'],['Fog and ice in the north. Where its frost met the sparks from Muspelheim, the ice melted, and from the drops grew Ymir, the first being.','Nebel und Eis im Norden. Wo sein Frost auf die Funken aus Muspelheim traf, schmolz das Eis, und aus den Tropfen wuchs Ymir, das erste Wesen.'],'','old'),
  w('hel',50,88,['Hel','Hel'],['Whoever dies of illness or old age comes here. The ruler has the same name as the place, is a daughter of Loki and half blue. Our word hell is related. It is cold here, not hot.','Wer an Krankheit oder Alter stirbt, kommt hierher. Die Herrin heißt wie der Ort, ist eine Tochter Lokis und zur Hälfte blau. Unser Wort Hölle ist verwandt. Es ist hier kalt, nicht heiß.'],'balder','old')
]
export function worldTree(piecesOf,visit){
  // The ash with its roots and wells, the eagle, the dragon at the root, and the serpent around Midgard.
  const lines=`<svg viewBox="0 0 900 700" aria-hidden="true">
<g class="mcCrown"><ellipse cx="450" cy="150" rx="330" ry="125"/><ellipse cx="240" cy="210" rx="165" ry="85"/><ellipse cx="660" cy="210" rx="165" ry="85"/><ellipse cx="450" cy="70" rx="190" ry="58"/></g>
<g class="mcWood"><path d="M418 700C300 690 205 640 120 655C210 600 330 610 392 540C424 500 420 380 405 300C350 285 250 290 175 240C270 262 350 250 402 262C396 210 330 170 280 120C350 158 410 190 436 236L446 110L458 236C486 190 550 158 620 120C570 170 506 210 498 262C550 250 630 262 725 240C650 290 550 285 495 300C480 380 476 500 508 540C570 610 690 600 780 655C695 640 600 690 482 700C468 660 460 640 450 622C440 640 432 660 418 700Z"/><path class="mcGrain" d="M432 320C440 420 436 500 420 560M466 320C458 420 464 500 482 560M450 280V600"/></g>
<g class="mcWater"><ellipse cx="128" cy="664" rx="46" ry="12"/><ellipse cx="772" cy="664" rx="46" ry="12"/><ellipse cx="450" cy="684" rx="50" ry="11"/></g>
<path class="mcSnake" d="M300 344C330 284 570 284 600 344C622 392 540 408 450 408S278 392 292 338C296 322 312 322 316 334"/>
<path class="mcBeast" d="M450 34C432 20 404 20 384 34C406 32 420 38 430 48L424 62L450 54L476 62L470 48C480 38 494 32 516 34C496 20 468 20 450 34Z"/>
<path class="mcBeast" d="M300 628C322 604 346 640 372 612C388 596 404 604 400 618L386 616C380 634 352 648 336 632C322 620 312 632 300 628Z"/></svg>`
  return drawing({name:['The world tree Yggdrasil with nine worlds','Der Weltenbaum Yggdrasil mit neun Welten'],className:'mcTree',width:'330px',lines,points:worlds,first:'midgard',piecesOf,visit})
}

// The gods of four peoples side by side.
const rows=[
  [['Thunder','Donner'],['Zeus','Zeus'],['Jupiter','Jupiter'],['Thor','Thor'],['Seth','Seth']],
  [['Wisdom','Weisheit'],['Athena','Athene'],['Minerva','Minerva'],['Odin','Odin'],['Thoth','Thot']],
  [['Love','Liebe'],['Aphrodite','Aphrodite'],['Venus','Venus'],['Freyja, Frigg','Freyja, Frigg'],['Hathor','Hathor']],
  [['War','Krieg'],['Ares','Ares'],['Mars','Mars'],['Tyr, Odin','Tyr, Odin'],['Montu, Sakhmet','Month, Sachmet']],
  [['Sea','Meer'],['Poseidon','Poseidon'],['Neptune','Neptun'],['Njord, Ægir','Njörd, Ägir'],['–','–']],
  [['Sun','Sonne'],['Helios','Helios'],['Sol','Sol'],['Sól, a woman','Sól, eine Frau'],['Ra','Re']],
  [['Moon','Mond'],['Selene','Selene'],['Luna','Luna'],['Máni, a man','Máni, ein Mann'],['Khonsu, Thoth','Chons, Thot']],
  [['Harvest','Ernte'],['Demeter','Demeter'],['Ceres','Ceres'],['Freyr','Freyr'],['Osiris, Renenutet','Osiris, Renenutet']],
  [['Smith’s work','Schmiedekunst'],['Hephaestus','Hephaistos'],['Vulcan','Vulcanus'],['the dwarves','die Zwerge'],['Ptah','Ptah']],
  [['The dead','Die Toten'],['Hades','Hades'],['Pluto','Pluto'],['Hel','Hel'],['Osiris','Osiris']],
  [['Guide of the dead','Führer der Toten'],['Hermes','Hermes'],['Mercury','Merkur'],['the Valkyries','die Walküren'],['Anubis','Anubis']]
]
const days=[
  [['Sunday','Sonntag'],['Sun','Sonne']],[['Monday','Montag'],['Moon','Mond']],[['Tuesday','Dienstag'],['Tyr, for Mars','Tyr, für Mars']],[['Wednesday','Mittwoch'],['Odin, for Mercury. German dropped him: “mid-week”','Odin, für Merkur. Im Deutschen gestrichen, englisch Wednesday']],
  [['Thursday','Donnerstag'],['Thor, for Jupiter','Thor, für Jupiter']],[['Friday','Freitag'],['Frigg, for Venus','Frigg, für Venus']],[['Saturday','Samstag'],['Saturn. The German word comes from the Sabbath','Sabbat. Englisch Saturday, nach Saturn']]
]
export function compared(){
  const cell=(tag,pair,scope)=>{const el=make(tag,'',of(pair));if(scope)el.scope=scope;return el}
  const table=make('table','',make('caption','',t('Who did what','Wer wofür zuständig war')),make('thead','',make('tr','',cell('td',['','']),...[['Greek','Griechisch'],['Roman','Römisch'],['Norse','Nordisch'],['Egyptian','Ägyptisch']].map(p=>cell('th',p,'col')))),
    make('tbody','',rows.map(([what,...names])=>make('tr','',cell('th',what,'row'),...names.map(p=>cell('td',p))))))
  const scroll=make('div','mcScroll',table);scroll.tabIndex=0;scroll.setAttribute('role','region');scroll.setAttribute('aria-label',t('Gods compared','Götter im Vergleich'))
  return make('div','mcCompared',make('div','mcSheet',scroll,make('p','mcNote',t('The Romans loved such lists. They are only roughly right: each god also did things that none of the others did, and Egypt had many more.','Die Römer liebten solche Listen. Sie stimmen nur ungefähr: Jeder Gott tat auch Dinge, die kein anderer tat, und Ägypten hatte viel mehr.'))),
    make('div','mcSheet',make('h3','',t('Gods in the week','Götter in der Woche')),make('dl','',days.flatMap(([day,god])=>[make('dt','',of(day)),make('dd','',of(god))]))))
}
