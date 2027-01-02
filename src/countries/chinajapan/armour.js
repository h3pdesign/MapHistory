import {createElement,ArrowLeft,ArrowRight} from 'lucide'
import {button,make,of,t} from '../../biology/parts.js'

// A samurai's armour part by part: the photograph of the suit with numbers on it, and what each part was for. The places are in hundredths of the picture.
const PARTS=[
  [30,6.5,'maedate',['Crest','Helmzier'],['It tells friend and foe who is coming. Lords chose antlers, half moons, a dragonfly that never flies backwards, or a single character. Most crests were of thin wood or leather under the gold, so that they broke off and did not drag the head along.','Sie sagt Freund und Feind, wer da kommt. Fürsten wählten Geweihe, Halbmonde, eine Libelle, die nie rückwärts fliegt, oder ein einzelnes Schriftzeichen. Viele bestanden unter dem Gold aus dünnem Holz oder Leder, damit sie abbrachen und nicht den Kopf mitrissen.']],
  [52,13.5,'kabuto',['Helmet','Helm'],['A bowl of iron plates riveted together. Inside, a net of cloth keeps the iron away from the skull. The hole at the top let the heat out; in older times the tied hair came through it.','Eine Schale aus zusammengenieteten Eisenplatten. Innen hält ein Netz aus Stoff das Eisen vom Schädel fern. Durch das Loch oben entwich die Wärme; in älterer Zeit steckte man das zusammengebundene Haar hindurch.']],
  [78,18.5,'shikoro',['Neck guard','Nackenschutz'],['Rows of laced scales hang from the helmet like a skirt and shield the neck from arrows and cuts. The front corners are turned up; on them stands the badge of the family.','Reihen geschnürter Schuppen hängen wie ein Rock vom Helm und schützen den Nacken vor Pfeilen und Hieben. Die vorderen Ecken sind umgeschlagen; auf ihnen steht das Wappen der Familie.']],
  [51,18.3,'menpō',['Mask','Maske'],['It protects cheeks and chin, frightens the other man, and above all gives the cords of the helmet something to hold on to. A small tube under the chin lets the sweat run out.','Sie schützt Wangen und Kinn, erschreckt den Gegner und gibt vor allem den Schnüren des Helms Halt. Durch ein kleines Rohr unter dem Kinn läuft der Schweiß ab.']],
  [52,25,'yodarekake',['Throat guard','Halsschutz'],['Its name means “bib for drool”. It closes the gap between mask and breastplate, the one place a spear was always looking for.','Ihr Name bedeutet „Sabberlatz“. Er schließt die Lücke zwischen Maske und Brustpanzer, die Stelle, die ein Speer immer suchte.']],
  [90,34,'sode',['Shoulder guards','Schulterschutz'],['Shields worn on the arms, so that both hands stayed free for the bow. When the archer drew, they slid to his back. By the age of guns they had grown small; here they are large again, because that looked noble.','Schilde, die man an den Armen trug, damit beide Hände für den Bogen frei blieben. Spannte der Schütze, rutschten sie auf den Rücken. In der Zeit der Gewehre waren sie klein geworden; hier sind sie wieder groß, weil das vornehm aussah.']],
  [55,40,'dō',['Body armour','Brust- und Rückenpanzer'],['Row upon row of scales, lacquered against the rain and laced with silk cords. Such a wall gives way to a blow and swallows its force. Against bullets smiths later made breastplates of whole iron sheets and fired at them, and the dent was the proof.','Reihe über Reihe von Schuppen, lackiert gegen den Regen und mit Seidenschnüren verbunden. Eine solche Wand gibt dem Hieb nach und schluckt seine Kraft. Gegen Kugeln machten Schmiede später Brustplatten aus ganzen Eisenblechen und schossen darauf, und die Delle war der Beweis.']],
  [83,49,'kote',['Armoured sleeves','Armschutz'],['Cloth sleeves with chain mail and narrow iron splints sewn on, down to a plate over the back of the hand. The palm stays bare, for the grip of the sword.','Ärmel aus Stoff, auf die Kettengeflecht und schmale Eisenschienen genäht sind, bis zu einer Platte über dem Handrücken. Die Handfläche bleibt frei, für den Griff des Schwertes.']],
  [56,59,'kusazuri',['Skirt','Schoß'],['Several separate flaps hang from the waist, so that one can walk, kneel and ride. In the saddle they fall over the thighs to both sides.','Mehrere einzelne Lappen hängen von der Hüfte, damit man gehen, knien und reiten kann. Im Sattel fallen sie zu beiden Seiten über die Schenkel.']],
  [36,69.5,'haidate',['Thigh guards','Schenkelschutz'],['An apron divided in two, with small plates at the lower end. It covers what the skirt leaves open when a man runs or sits on a horse. Foot soldiers often went without.','Eine geteilte Schürze mit kleinen Platten am unteren Ende. Sie deckt, was der Schoß beim Laufen und auf dem Pferd offen lässt. Fußsoldaten hatten oft keine.']],
  [68,82,'suneate',['Shin guards','Schienbeinschutz'],['Splints of iron, tied over leggings. On the inner side they end in leather, where the leg rubs against the stirrup. On his feet a soldier mostly wore straw sandals, and carried spare pairs.','Schienen aus Eisen, über Gamaschen gebunden. Auf der Innenseite enden sie in Leder, dort, wo das Bein am Steigbügel reibt. An den Füßen trug ein Soldat meist Sandalen aus Stroh und hatte Ersatz dabei.']]]
let at=0
export function suit(pieces,visit){
  const marks=PARTS.map(([x,y,,name],i)=>{const el=button('suMark',()=>show(i),String(i+1));el.style.left=x+'%';el.style.top=y+'%';el.setAttribute('aria-label',of(name));return el})
  const said=make('div','suSaid');said.setAttribute('aria-live','polite')
  const step=(by,icon,label)=>{const el=button('icon',()=>show((at+by+PARTS.length)%PARTS.length),createElement(icon));el.setAttribute('aria-label',label);return el}
  const list=make('div','suList',PARTS.map(([,,,name],i)=>button('',()=>show(i),make('b','',String(i+1)),of(name))))
  function show(i){
    at=i
    const [,,own,name,words]=PARTS[i]
    ;[marks,[...list.children]].forEach(row=>row.forEach((el,n)=>el.setAttribute('aria-pressed',String(n===i))))
    said.replaceChildren(make('h3','',of(name)),make('p','suName',own),make('p','',of(words)))
  }
  show(at)
  const picture=Object.assign(new Image(355,1100),{src:'./countries/chinajapan/large/armour.avif',alt:of(pieces.get('armour').name),loading:'lazy',decoding:'async'})
  return make('div','suit',make('div','suStage',picture,...marks),make('div','suCard',said,make('div','suSteps',step(-1,ArrowLeft,t('Previous part','Vorheriger Teil')),step(1,ArrowRight,t('Next part','Nächster Teil')),button('cmLink',()=>visit('armour'),t('About this armour','Über diese Rüstung'))),list))
}
