import {num} from '../labs/bench.js'
import {make,of,t} from '../biology/parts.js'
import {elementOf} from './elements.js'
import {storyOf,helperOf} from './known.js'

// Says in words what try.js has found out.
/** A formula with low figures. */
export const low=formula=>formula.replace('•','').split(/(\d+)/).filter(Boolean).map((part,i)=>/^\d/.test(part)&&i?make('sub','',part):part)
const count=n=>n===1?'':(Number.isInteger(n)?n:num(n,2))+' '
/** An equation: lists of [number,formula], or formulas alone, on both sides. */
export function equationOf({left,right}){
  const side=list=>list.flatMap((x,i)=>[i?' + ':'',...(Array.isArray(x)?[count(x[0]),...low(x[1])]:low(x))])
  return make('span','mixEquation',...side(left),' → ',...side(right))
}
export const nameOf=s=>of(s.name)
export const degrees=c=>num(Math.round(c))+' °C'
const about=c=>num(Math.round(c/(c<300?10:c<1000?50:100))*(c<300?10:c<1000?50:100))+' °C'
const energy=(kj)=>num(Math.abs(kj),Math.abs(kj)<10?1:0)+' kJ'
const both=things=>things.map(nameOf).join(t(' and ',' und '))
const metal=sign=>of(elementOf(sign).name)

/** What the table shows: {title, text, story, lab, formula, facts, sure}. r comes from attempt(). sure tells how far to trust it. */
export function told(r,{celsius,helper}){
  const things=r.things,story=storyOf(things.map(s=>s.wet?s.id:s.formula)),out={title:'',text:'',story:story&&t(story[0],story[1]),lab:story?.[2],facts:[],sure:''}
  const fact=(name,value)=>out.facts.push([name,value])
  const calculated=t('Calculated from measured energies.','Berechnet aus gemessenen Energien.')
  if(r.kind==='alone'){
    out.title=nameOf(things[0]);out.story=''
    out.text=things[0].wet?t('A solution in water. Add a metal, a mineral or a second solution.','Eine Lösung in Wasser. Geben Sie ein Metall, ein Mineral oder eine zweite Lösung dazu.')
      :r.later?t(`Alone it stays what it is. From about ${degrees(r.later)} it falls apart.`,`Für sich bleibt es, was es ist. Ab etwa ${degrees(r.later)} zerfällt es.`):t('Alone it stays what it is. Heating only melts or boils it. Add something to it.','Für sich bleibt es, was es ist. Hitze lässt es nur schmelzen oder sieden. Geben Sie etwas dazu.')
    if(story&&r.later)out.story=of(story)
  }else if(r.kind==='reacts'){
    const main=r.after.filter(f=>!f.s.piece&&!things.includes(f.s)&&!(f.s.pure&&things.some(s=>s.element===f.s.element))).slice(0,3)
    out.equation=r.equation
    out.title=r.splits?t(`${nameOf(things[0])} falls apart`,`${nameOf(things[0])} zerfällt`):t(`It becomes ${main.map(f=>nameOf(f.s)).slice(0,2).join(t(' and ',' und ')).replace(/\b[A-Z](?=[a-z]{2})/g,c=>c.toLowerCase())}`,`Es entsteht ${main.map(f=>nameOf(f.s)).slice(0,2).join(' und ')}`)
    const rest=r.lost.map((v,i)=>v<.97&&!r.splits?`${num((1-v)*100)} % ${nameOf(things[i])}`:'').filter(Boolean),heat=r.heat
    out.text=(heat<-1?t(`It gives off heat. If none of it escaped, the mixture would reach about ${about(r.flame)}.`,`Dabei wird Wärme frei. Ginge nichts davon verloren, käme das Gemisch auf etwa ${about(r.flame)}.`):t('It takes up heat: only the fire below keeps it going.','Es verbraucht Wärme: Nur das Feuer darunter hält es in Gang.'))
      +(rest.length?' '+t(`Left over: ${rest.join(', ')}.`,`Übrig bleiben: ${rest.join(', ')}.`):'')+(r.lit?' '+t('The spark was enough, the heat of the reaction does the rest.','Der Funke hat genügt, den Rest besorgt die Wärme der Reaktion.'):'')
    fact(heat<0?t('Heat given off','Freie Wärme'):t('Heat taken up','Verbrauchte Wärme'),energy(heat));if(heat<-1)fact(t('Would reach','Käme auf'),'≈ '+about(r.flame))
    if(!main.length)Object.assign(out,{title:t('Too hot for compounds','Zu heiß für Verbindungen'),text:t('At this heat only atoms and pieces of molecules fly about. When it cools, compounds form.','Bei dieser Hitze fliegen nur Atome und Bruchstücke von Molekülen umher. Kühlt es ab, bilden sich Verbindungen.'),facts:[],story:''})
    if(r.start&&!r.start.loose)fact(t('Begins at','Beginnt bei'),(r.start.at<=20?t('room temperature or below','Zimmertemperatur oder darunter'):'≈ '+degrees(r.start.at)))
    out.sure=calculated+(r.start&&!r.start.known?' '+t('Where it begins is an estimate.','Der Beginn ist geschätzt.'):'')+(r.after.some(f=>f.s.guessed)?' '+t('Some entropies are estimated.','Einige Entropien sind geschätzt.'):'')
  }else if(r.kind==='sleeps'){
    const gas=helperOf(things[0].formula,things[1]?.formula||'')
    out.title=t('Nothing yet','Noch nichts')
    out.text=t(`These could react and would give off ${energy(r.heat)}, but something must get them going. `,`Sie könnten reagieren und gäben dabei ${energy(r.heat)} ab, aber etwas muss sie in Gang setzen. `).replace(r.heat<0?'':/ and would give off [^,]+| und gäben dabei .+? ab/,'')
      +(r.start.known?t(`They begin at about ${degrees(r.start.at)}`,`Sie beginnen bei etwa ${degrees(r.start.at)}`):t(`They should begin at about ${degrees(r.start.at)}`,`Sie dürften bei etwa ${degrees(r.start.at)} beginnen`))
      +(r.sparks?t(', or at once with a spark.',', oder sofort mit einem Funken.'):'.')+(gas&&!helper&&r.helped<=celsius+400?' '+t(`${cap(gas[0])} as a catalyst makes it easier.`,`${gas[1]} als Katalysator macht es leichter.`):'')
    fact(t('Begins at','Beginnt bei'),'≈ '+degrees(r.start.at));fact(t('Waiting heat','Wartende Wärme'),energy(r.heat));out.sure=calculated+(r.start.known?'':' '+t('Where it begins is an estimate.','Der Beginn ist geschätzt.'))
  }else if(r.kind==='never'){
    const noble=things.find(s=>['He','Ne','Ar','Kr','Xe','Rn'].includes(s.element))
    out.title=t('Nothing happens','Es geschieht nichts')
    if(r.helped!=null){const gas=helperOf(things[0].formula,things[1].formula);out.text=t(`Without help these two leave each other alone. Try ${gas[0]} as a catalyst, from about ${degrees(r.helped)}.`,`Ohne Hilfe lassen die beiden einander in Ruhe. Versuchen Sie ${gas[1]} als Katalysator, ab etwa ${degrees(r.helped)}.`)}
    else if(noble)out.text=t(`${nameOf(noble)} has a full outer shell of electrons. It gives none away and takes none.`,`${nameOf(noble)} hat eine volle äußere Elektronenschale. Es gibt keines ab und nimmt keines auf.`)
    else if(r.later)out.text=t(`At this temperature the energies forbid it. From about ${degrees(r.later)} it would go.`,`Bei dieser Temperatur verbieten es die Energien. Ab etwa ${degrees(r.later)} ginge es.`)
    else if(r.cooler)out.text=t('At this heat the compound would fall apart again at once. Try it cooler, or under pressure.','Bei dieser Hitze zerfiele die Verbindung sofort wieder. Versuchen Sie es kühler oder unter Druck.')
    else if(r.missing)out.text=t('Our tables hold no measured compound of these. That does not prove that there is none.','Unsere Tabellen enthalten keine gemessene Verbindung daraus. Das beweist nicht, dass es keine gibt.')
    else out.text=t('Every compound that these atoms could form holds more energy than they have apart. So they stay as they are.','Jede Verbindung, die diese Atome bilden könnten, enthielte mehr Energie, als sie getrennt haben. Also bleiben sie, wie sie sind.')
    if(!r.missing)out.sure=calculated
  }else if(r.kind==='guess'){
    out.title=r.begun?t('They should join','Sie dürften sich verbinden'):t('Not warm enough yet','Noch nicht warm genug')
    out.equation=null;out.formula=r.guess.formula
    out.text=t(`From the usual charges of the atoms this should give ${plainFormula(r.guess.formula)}. Their electronegativities differ by ${num(r.guess.gap,1)}, so the bond is ${r.guess.gap>1.7?'like that of a salt':'firm, but not a pure salt'}. `,`Nach den üblichen Ladungen der Atome entstünde ${plainFormula(r.guess.formula)}. Die Elektronegativitäten liegen um ${num(r.guess.gap,1)} auseinander, die Bindung ist also ${r.guess.gap>1.7?'die eines Salzes':'fest, aber kein reines Salz'}. `)+(r.begun?'':t(`It should begin at about ${degrees(r.start.at)}.`,`Es dürfte bei etwa ${degrees(r.start.at)} beginnen.`))
    fact(t('Heat, roughly','Wärme, grob'),'≈ '+num(Math.round(-r.guess.heat/50)*50)+' kJ');out.sure=t('Estimated: the formula from the usual charges, the heat from measured compounds of the same kind. Our tables have no value for this one.','Geschätzt: die Formel aus den üblichen Ladungen, die Wärme aus gemessenen Verbindungen derselben Art. Für diese haben unsere Tabellen keinen Wert.')
  }else if(r.kind==='few'){
    const e=elementOf(r.sign)
    out.title=t('Nobody can try this','Das kann niemand versuchen')
    out.text=t(`There has never been enough ${of(e.name).toLowerCase()} to see it. ${e.half?t('It decays too fast. ','Es zerfällt zu schnell. '):''}Chemists study such elements atom by atom.`,`Von ${of(e.name)} gab es nie genug, um es zu sehen. ${e.half?'Es zerfällt zu schnell. ':''}Chemiker untersuchen solche Elemente Atom für Atom.`)+(r.guess&&r.guess.gap>.9?' '+t(`By the usual charges ${plainFormula(r.guess.formula)} would be expected.`,`Nach den üblichen Ladungen wäre ${plainFormula(r.guess.formula)} zu erwarten.`):'')
  }else if(r.kind==='alloy'){
    const [name,word]=r.known?[t(r.known[0],r.known[1]),t(r.known[2],r.known[3])]:[t('An alloy','Eine Legierung'),''],ready=r.begun
    if(r.amalgam){out.title=ready?t('An amalgam','Ein Amalgam'):t('Mercury is solid here','Quecksilber ist hier fest');out.text=t(`${metal(r.amalgam)} dissolves in mercury without any heat and makes a silvery paste. ${r.amalgam==='Au'?'Gold washers used it to collect the dust, and many were poisoned.':r.amalgam==='Al'?'It destroys the skin that protects aluminium.':r.amalgam==='Ag'?'Dentists filled teeth with it.':''}`,`${metal(r.amalgam)} löst sich ohne jede Hitze in Quecksilber und ergibt einen silbrigen Brei. ${r.amalgam==='Au'?'Goldwäscher sammelten so den Staub, und viele vergifteten sich dabei.':r.amalgam==='Al'?'Es zerstört die Haut, die Aluminium schützt.':r.amalgam==='Ag'?'Zahnärzte füllten damit Zähne.':''}`)}
    else{
      out.title=ready?name:t('Two metals side by side','Zwei Metalle nebeneinander')
      out.text=ready?(word||(r.energy<-15?t('They mix gladly and give off heat, a sign that firm compounds form between them.','Sie mischen sich gern und geben Wärme ab, ein Zeichen für feste Verbindungen zwischen ihnen.'):r.energy<3?t('Their melts mix.','Ihre Schmelzen mischen sich.'):t('Their melts mix, though not gladly. On cooling a part may separate.','Ihre Schmelzen mischen sich, wenn auch ungern. Beim Abkühlen kann sich ein Teil trennen.'))):t(`Solid pieces hardly mix. Melt them, from about ${degrees(r.need)}.`,`Feste Stücke mischen sich kaum. Schmelzen Sie sie, ab etwa ${degrees(r.need)}.`)
    }
    if(r.energy!=null)fact(t('Heat of mixing','Mischungswärme'),num(r.energy,Math.abs(r.energy)<10?1:0).replace('-','−')+' kJ/mol');out.sure=t('Heat of mixing after the model of Miedema, good to a few kJ.','Mischungswärme nach dem Modell von Miedema, auf einige kJ genau.');out.story=''
  }else if(r.kind==='layers'){
    out.title=t('They do not mix','Sie mischen sich nicht');out.story=''
    out.text=r.mercury?t(`${metal(r.mercury)} hardly dissolves in mercury. ${r.mercury==='Fe'?'That is why mercury was shipped in iron flasks.':''}`,`${metal(r.mercury)} löst sich kaum in Quecksilber. ${r.mercury==='Fe'?'Darum verschickte man Quecksilber in eisernen Flaschen.':''}`):t('Even molten they lie on top of each other like oil and water, the heavier below.','Selbst geschmolzen liegen sie übereinander wie Öl und Wasser, das schwerere unten.')
    if(r.energy!=null){fact(t('Heat of mixing','Mischungswärme'),'+'+num(r.energy)+' kJ/mol');out.sure=t('Heat of mixing after the model of Miedema, good to a few kJ.','Mischungswärme nach dem Modell von Miedema, auf einige kJ genau.')}
  }else wetWords(r,out,fact)
  return out
}
const cap=s=>s[0].toUpperCase()+s.slice(1)
/** A formula in running text, with low figures as signs. */
export const plainFormula=f=>f.replace(/\d/g,(d,i)=>i?'₀₁₂₃₄₅₆₇₈₉'[d]:d)

function wetWords(r,out,fact){
  const m=r.metal&&metal(r.metal),w=r.w&&of(r.w.name),calm=r.kind==='calm'
  if(r.left)out.equation=r
  const volts=r.volts!=null&&num(Math.abs(r.volts),2)+' V'
  if(r.volts!=null)fact(t('Pull of the electrons','Zug der Elektronen'),(r.volts<0?'−':'+')+volts)
  out.sure=t('After the standard potentials and solubility products of the CRC Handbook, at 25 °C.','Nach den Standardpotentialen und Löslichkeitsprodukten des CRC Handbook, bei 25 °C.')
  const grown=r.grows&&metal(r.grows)
  const [title,text]={
    acid:()=>[t(`${m} dissolves, hydrogen bubbles up`,`${m} löst sich, Wasserstoff steigt auf`),t(`${m} gives its electrons to the acid. `,`${m} gibt seine Elektronen an die Säure ab. `)+(r.metal==='Al'?t('At first nothing seems to happen, until the skin of oxide is gone.','Zuerst scheint nichts zu geschehen, bis die Oxidhaut weg ist.'):r.slow?t('It goes slowly.','Es geht langsam.'):'')],
    nitric:()=>[t(`${m} dissolves, brown fumes rise`,`${m} löst sich, braune Dämpfe steigen auf`),t('Nitric acid does not need hydrogen: it takes the electrons itself. The colourless gas turns brown in the air.','Salpetersäure braucht den Wasserstoff nicht: Sie nimmt die Elektronen selbst. Das farblose Gas wird an der Luft braun.')],
    regia:()=>[t(`Aqua regia dissolves ${m.toLowerCase()}`,`Königswasser löst ${m}`),r.metal==='Au'?t('Neither acid can do it alone. De Hevesy hid two Nobel medals from the Nazis in such a solution in 1940; after the war they were cast again from the same gold.','Keine der Säuren schafft es allein. De Hevesy versteckte 1940 zwei Nobelmedaillen in einer solchen Lösung vor den Nationalsozialisten, nach dem Krieg goss man sie aus demselben Gold neu.'):t('Three parts of hydrochloric acid and one of nitric acid, the strongest solvent of the alchemists.','Drei Teile Salzsäure und ein Teil Salpetersäure, das stärkste Lösungsmittel der Alchemisten.')],
    swap:()=>[t(`${grown} grows on the ${m.toLowerCase()}`,`${grown} wächst auf dem ${m}`),t(`${m} gives its electrons away more easily and goes into the water; ${grown.toLowerCase()} takes them and becomes metal. `,`${m} gibt seine Elektronen leichter her und geht ins Wasser, ${grown} nimmt sie auf und wird Metall. `)+(r.grows==='Ag'?t('Fine silver crystals form, the tree of Diana of the alchemists.','Es bilden sich feine Silberkristalle, der Dianenbaum der Alchemisten.'):r.grows==='Pb'?t('Glittering leaves form, the tree of Saturn.','Es bilden sich glitzernde Blätter, der Saturnbaum.'):r.slow?t('The skin of oxide makes it slow.','Die Oxidhaut macht es langsam.'):'')],
    water:()=>[t(`${m} reacts with the water`,`${m} reagiert mit dem Wasser`),t('It does not wait for the salt: it takes the water apart, hydrogen rises and a lye stays behind.','Es wartet nicht auf das Salz: Es zerlegt das Wasser, Wasserstoff steigt auf, und eine Lauge bleibt zurück.')],
    lye:()=>[t('Aluminium dissolves in the lye','Aluminium löst sich in der Lauge'),t('The lye eats the skin of oxide, then the metal. Hydrogen rises. Drain cleaners work with this.','Die Lauge frisst die Oxidhaut, dann das Metall. Wasserstoff steigt auf. Rohrreiniger nutzen das.')],
    skin:()=>[t('Nothing happens','Es geschieht nichts'),t(`After its potential ${m.toLowerCase()} should dissolve. A skin of oxide, thinner than one can see, protects it.`,`Nach seinem Potential müsste sich ${m} lösen. Eine Oxidhaut, dünner als man sehen kann, schützt es.`)],
    passive:()=>[t('Nothing happens','Es geschieht nichts'),t('Nitric acid makes the skin of oxide only thicker. It is even shipped in tanks of aluminium.','Salpetersäure macht die Oxidhaut nur dicker. Man transportiert sie sogar in Tanks aus Aluminium.')],
    leadskin:()=>[t('Almost nothing happens','Es geschieht fast nichts'),t('Lead covers itself with a salt that does not dissolve. That is why car batteries can use it.','Blei überzieht sich mit einem Salz, das sich nicht löst. Darum taugt es für Autobatterien.')],
    nobler:()=>[t('Nothing happens','Es geschieht nichts'),t(`${m} holds its electrons tighter than the ions in the water would. It is the nobler one.`,`${m} hält seine Elektronen fester, als die Ionen im Wasser es täten. Es ist das edlere.`)],
    resists:()=>[t('Nothing happens','Es geschieht nichts'),t(`Not even aqua regia harms ${m.toLowerCase()}.`,`Nicht einmal Königswasser schadet ${m}.`)],
    silver:()=>[t('It stops at once','Es hört gleich wieder auf'),t('Silver covers itself with silver chloride, and the acid no longer reaches the metal. Gold dissolves, silver does not: so the two were parted.','Silber überzieht sich mit Silberchlorid, und die Säure erreicht das Metall nicht mehr. Gold löst sich, Silber nicht: So trennte man die beiden.')],
    ions:()=>[t('Nothing to be seen','Nichts zu sehen'),t('The ions in this water have no use for the electrons of the metal.','Die Ionen in diesem Wasser können mit den Elektronen des Metalls nichts anfangen.')],
    oxide:()=>[t('It dissolves','Es löst sich'),t('Acid and oxide make a salt and water. This is how rust is taken off iron.','Säure und Oxid ergeben Salz und Wasser. So nimmt man Rost vom Eisen.')+(r.solid?' '+t('The salt hardly dissolves and stays as a crust.','Das Salz löst sich kaum und bleibt als Kruste.'):'')],
    fizz:()=>[t('It fizzes','Es schäumt'),t('Carbon dioxide bubbles out. With a drop of acid geologists tell limestone from other rock.','Kohlendioxid perlt heraus. Mit einem Tropfen Säure erkennen Geologen Kalkstein.')],
    stink:()=>[t('It smells of rotten eggs','Es riecht nach faulen Eiern'),t('Hydrogen sulphide escapes. It is as poisonous as prussic acid, and it numbs the nose that should warn of it.','Schwefelwasserstoff entweicht. Er ist so giftig wie Blausäure und betäubt die Nase, die vor ihm warnen soll.')],
    ore:()=>[t('Nothing happens','Es geschieht nichts'),t('This sulphide holds together so firmly that the acid cannot open it. Chemists part metals by that: some sulphides dissolve in acid, others do not.','Dieses Sulfid hält so fest zusammen, dass die Säure es nicht aufschließt. Daran trennen Chemiker Metalle: Manche Sulfide lösen sich in Säure, andere nicht.')],
    lime:()=>[t('The lime water turns milky','Das Kalkwasser wird trüb'),t('Limestone falls out. This is the old proof of carbon dioxide; breath is enough.','Kalk fällt aus. Das ist der alte Nachweis für Kohlendioxid, der eigene Atem genügt.')],
    halogen:()=>[t('The solution turns brown','Die Lösung wird braun'),t('The stronger halogen takes the electron and sets iodine free.','Das stärkere Halogen nimmt das Elektron und setzt Iod frei.')],
    neutral:()=>[t('Acid and lye undo each other','Säure und Lauge heben sich auf'),t('Salt and water stay behind, and the glass gets warm. The heat is the same for all strong acids and bases, because only H⁺ and OH⁻ take part.','Salz und Wasser bleiben zurück, und das Glas wird warm. Die Wärme ist bei allen starken Säuren und Basen gleich, denn nur H⁺ und OH⁻ nehmen teil.')],
    falls:()=>[t(`${r.solid&&of(r.solid.name)} falls out`,`${r.solid&&of(r.solid.name)} fällt aus`),t('Two clear solutions, and at once a solid: its ions hold each other tighter than the water holds them.','Zwei klare Lösungen, und sofort ein fester Stoff: Seine Ionen halten einander fester, als das Wasser sie hält.')+(r.solid?.formula==='PbI2'?' '+t('Dissolved hot and cooled, it falls as golden rain.','Heiß gelöst und abgekühlt fällt es als Goldregen.'):r.solid?.formula==='AgCl'?' '+t('In light it turns dark: photography began with it.','Im Licht wird es dunkel: Damit begann die Fotografie.'):r.solid?.formula==='BaSO4'?' '+t('So insoluble that patients drink it before an X-ray, though barium is poisonous.','So unlöslich, dass Patienten es vor dem Röntgen trinken, obwohl Barium giftig ist.'):'')],
    mixregia:()=>[t('Aqua regia','Königswasser'),t('The mixture turns orange and gives off chlorine. It dissolves gold.','Das Gemisch wird orange und gibt Chlor ab. Es löst Gold.')],
    acids:()=>[t('Two acids side by side','Zwei Säuren nebeneinander'),t('They mix, nothing else.','Sie mischen sich, mehr nicht.')],
    clear:()=>[t('It stays clear','Es bleibt klar'),t('All ions go on swimming about, none of the possible salts falls out.','Alle Ionen schwimmen weiter umher, keines der möglichen Salze fällt aus.')],
    thin:()=>[t('It gets thinner','Es wird dünner'),t('Water only dilutes the solution. With strong acids: always the acid into the water, never the other way round.','Wasser verdünnt die Lösung nur. Bei starken Säuren gilt: immer die Säure ins Wasser, nie umgekehrt.')],
    nothing:()=>[t('Nothing to report','Nichts zu berichten'),t('For this pair in water we have no rule. In the open lab of the museum of science you find more substances in glasses.','Für dieses Paar in Wasser haben wir keine Regel. Im offenen Labor des Museums der Wissenschaft stehen weitere Stoffe in Gläsern.')]
  }[r.how]()
  Object.assign(out,{title,text})
  if(r.product)fact(t('Solubility product','Löslichkeitsprodukt'),r.product.toExponential(1).replace('.',t('.',',')).replace(/e(.)(\d+)/,(_,s,n)=>' · 10'+(s==='-'?'⁻':'')+n.replace(/\d/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d])))
  if(r.heat)fact(t('Heat given off','Freie Wärme'),t('56 kJ for each mole of water','56 kJ je Mol Wasser'))
  if(r.how==='nothing'||r.how==='clear')out.sure=''
  if(r.spare)out.text+=' '+t('Only the first two are looked at.','Betrachtet werden nur die ersten beiden.')
  if(['acid','swap','nobler'].includes(r.how)&&r.volts!=null)out.lab='cell'
}
