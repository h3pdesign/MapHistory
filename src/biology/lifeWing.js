import {createElement,ArrowRight} from 'lucide'
import {links} from '../links.js'
import {button,make,of,t} from './parts.js'
import {lifeModels} from './lifeViewer.js'
import {organs} from './lifeTexts.js'
import {stand} from './stand.js'
import {beginnings} from './touchList.js'

// The wing on reproduction, as a biology book for schools tells it: models of organs and cells, the pelvis in section, the cycle, intercourse (in words only),
// fertilisation, the weeks to birth, twins, and planning. docs/biology.md names the sources.
const openstax='https://openstax.org/books/anatomy-and-physiology-2e/pages/'
export const sources=[['OpenStax, Anatomy and Physiology 2e, 27',openstax+'27-1-anatomy-and-physiology-of-the-testicular-reproductive-system'],['OpenStax, Anatomy and Physiology 2e, 28',openstax+'28-1-fertilization'],['Cleveland Clinic, Fetal development','https://my.clevelandclinic.org/health/articles/fetal-development-stages-of-growth'],['NHS, How well contraception works','https://www.nhs.uk/contraception/choosing-contraception/how-well-it-works-at-preventing-pregnancy/']]

// The pelvis in section, as medical books show it: drawings of simple shapes in 440 x 330, the front to the left. Each part: place of its number, its text in lifeTexts.js.
// The section of a man, and the way of the sperm cells through it.
const male=`<path class="s" d="M96 0Q84 70 98 128 104 150 116 158 82 170 74 206 68 238 84 246 100 250 104 236 104 262 122 284 142 300 164 290 186 278 184 244 220 236 262 250 330 274 352 226 380 160 366 0z"/>
      <path class="h" d="M328 0L348 0Q360 56 354 106 348 146 326 168 320 164 328 140 338 108 332 62z"/><ellipse class="h" cx="140" cy="126" rx="12" ry="25" transform="rotate(-24 140 126)"/>
      <path class="b n" d="M300 0Q290 60 314 116 326 150 304 186 292 214 300 246" stroke-width="24"/><path class="l n" d="M300 0Q290 60 314 116 326 150 304 186 292 214 300 246"/>
      <path class="u" d="M172 96Q176 62 218 64 262 68 258 104 254 132 218 134 176 130 172 96z"/><path class="g" d="M258 112Q288 92 296 112 290 134 262 134 246 128 258 112z"/><path class="g" d="M204 134Q222 126 246 136 254 156 232 166 206 166 204 134z"/>
      <path class="p" d="M196 152Q150 146 118 164 88 178 80 206 76 226 82 238 92 244 98 236 100 206 124 190 160 172 200 174z"/>
      <path class="w n" d="M218 134Q222 154 212 164 160 156 122 176 92 194 88 242" stroke-width="4"/>
      <path class="v" d="M160 222Q182 200 174 168 158 116 152 92 160 42 214 42 272 44 274 92 270 122 242 146" fill="none"/>
      <path class="g" d="M116 246Q118 222 142 220 166 222 166 250 162 278 140 280 118 276 116 246z"/><path class="v" d="M160 222Q180 232 174 258 168 278 156 278" fill="none" stroke-width="8"/><path class="l n" d="M126 238q16 8 30 0M122 252q18 8 38 0M128 266q14 6 28 0"/>`
const road='<path d="M140 250Q152 232 160 222 180 232 174 258 168 274 160 270M160 222Q182 200 174 168 158 116 152 92 160 42 214 42 272 44 274 92 270 122 242 146L216 154Q206 164 190 161 152 162 122 176 92 194 88 242"/>'
export const bodies=[
  {name:['Female pelvis','Weibliches Becken'],view:['Cut through the middle, seen from the side','In der Mitte geschnitten, von der Seite gesehen'],
    art:`<path class="s" d="M92 0Q64 60 72 116 78 158 100 186 118 206 128 224 136 246 156 256 168 262 180 257 196 264 212 257 226 252 240 256 254 266 268 262 312 262 348 236 388 200 384 120 380 50 362 0z"/>
      <path class="h" d="M330 0L350 0Q362 60 356 112 350 158 322 184 316 180 326 154 338 120 334 70z"/><path class="l" d="M332 36l22-3M336 70l22-2M335 104l21 2M328 138l19 8"/>
      <ellipse class="h" cx="124" cy="164" rx="15" ry="30" transform="rotate(-38 124 164)"/>
      <path class="b n" d="M296 0Q318 40 300 88 288 124 294 160 298 188 274 212 262 226 260 262" stroke-width="24"/><path class="l n" d="M296 0Q318 40 300 88 288 124 294 160 298 188 274 212 262 226 260 262"/>
      <path class="u" d="M146 136Q140 110 166 108 204 106 222 126 228 148 206 162 188 170 178 178 156 164 146 136z"/><path class="w n" d="M179 174Q180 206 168 240" stroke-width="7"/>
      <path class="b" d="M274 148Q262 170 240 158 226 132 190 112 142 104 132 76 130 46 164 40 204 42 236 78 266 104 274 148z"/><path class="i" d="M252 144Q236 116 206 96 168 86 156 74 154 60 172 58 200 62 224 88 248 112 256 142z"/><path class="d n" d="M255 146Q236 104 172 70" stroke-width="5"/>
      <path class="b n" d="M262 150Q240 188 226 212 212 234 204 256" stroke-width="24" stroke-linecap="butt"/><path class="d n" d="M262 160Q240 188 226 212 212 234 204 257" stroke-width="7"/>
      <path class="b n" d="M176 42Q206 8 248 22 268 30 264 46" stroke-width="9"/><g class="o"><ellipse cx="246" cy="56" rx="21" ry="13" transform="rotate(12 246 56)"/></g><g class="e"><circle cx="238" cy="54" r="4"/><circle cx="250" cy="60" r="5"/><circle cx="257" cy="53" r="3"/></g>
      <path class="c" d="M142 190Q126 196 128 212 132 230 143 236 150 234 148 226 138 214 146 202z"/><path class="f" d="M150 236Q152 258 166 262 178 262 176 250 170 240 164 234zM182 250Q188 266 202 264 214 262 214 252 206 246 196 250z"/>`,
    parts:[[246,56,'ovary'],[222,14,'tube'],[148,48,'womb'],[198,78,'lining'],[266,158,'neck'],[232,202,'vagina'],[136,212,'clitoris'],[164,256,'labia'],[179,206,'urethraF'],[184,134,'bladder'],[110,160,'bone'],[300,120,'bowel']]},
  {name:['Male pelvis','Männliches Becken'],view:['Cut through the middle, seen from the side; below right the penis cut across','In der Mitte geschnitten, von der Seite gesehen; unten rechts der Penis quer geschnitten'],
    art:male+`
      <g transform="translate(396 284)"><circle class="s" r="37"/><circle class="b" r="32"/><path class="p" d="M-2-23Q-26-24-26-4-24 10-2 6zM2-23Q26-24 26-4 24 10 2 6z"/><circle class="p" cy="17" r="11"/><path class="w n" d="M-5 17h10" stroke-width="3"/></g>`,
    parts:[[140,250,'testicle'],[176,262,'epididymis'],[152,76,'duct'],[282,112,'vesicle'],[228,150,'prostate'],[172,150,'urethra'],[98,192,'penis'],[396,276,'spongy'],[214,98,'bladder'],[136,124,'bone'],[306,150,'bowel']]},
  {name:['The way of the sperm cells','Der Weg der Spermien'],view:['The male pelvis again, with the way in gold and its six stops in order','Noch einmal das männliche Becken, mit dem Weg in Gold und seinen sechs Stationen der Reihe nach'],
    art:`<g opacity=".45">${male}</g><g fill="none" stroke="#fff" stroke-width="9">${road}</g><g fill="none" stroke="#c47f12" stroke-width="4.5">${road}</g>`,
    parts:[
      [140,250,['Made in the testicle','Entstehung im Hoden','In fine coiled tubes of the testicle, sperm cells grow from stem cells. Each round takes about 64 days, and new ones start all the time.','In feinen gewundenen Kanälchen des Hodens entstehen Spermien aus Stammzellen. Jeder Durchgang dauert etwa 64 Tage, und ständig beginnen neue.']],
      [176,262,['Ripening in the epididymis','Reifung im Nebenhoden','In about 12 days they pass through a coiled tube that would be 6 metres long if stretched out, and become able to swim. At its end they wait.','In etwa 12 Tagen durchlaufen sie einen aufgewundenen Gang, der gestreckt 6 Meter lang wäre, und werden dabei schwimmfähig. An seinem Ende warten sie.']],
      [152,76,['Up the sperm duct','Den Samenleiter hinauf','At an ejaculation the muscles in the wall of the duct tighten in waves and carry the cells up into the body and around the bladder.','Beim Samenerguss ziehen sich die Muskeln in der Wand des Samenleiters in Wellen zusammen und tragen die Zellen hinauf in den Körper und um die Blase herum.']],
      [274,120,['Fluid from the seminal vesicle','Flüssigkeit aus der Bläschendrüse','It gives about 60 percent of the semen, with fructose, a sugar from which the cells draw energy.','Sie gibt etwa 60 Prozent des Spermas dazu, mit Fruktose, einem Zucker, aus dem die Zellen Energie gewinnen.']],
      [230,150,['Through the prostate','Durch die Prostata','Here the duct opens into the urethra, and the prostate adds a milky fluid. A ring of muscle closes the bladder, so that no urine flows and no semen gets in.','Hier mündet der Gang in die Harnröhre, und die Prostata gibt eine milchige Flüssigkeit dazu. Ein Ringmuskel verschließt die Blase, damit kein Harn fließt und kein Sperma hineingelangt.']],
      [122,176,['Out through the urethra','Hinaus durch die Harnröhre','Muscles of the pelvic floor tighten in a quick rhythm and drive out the semen, a few millilitres. Sperm cells make up only about 5 percent of it, the rest is fluid.','Muskeln des Beckenbodens ziehen sich in schnellem Takt zusammen und treiben das Sperma hinaus, einige Milliliter. Nur etwa 5 Prozent davon sind Spermien, der Rest ist Flüssigkeit.']]]}
]
export const contact=[
  [['Closeness','Nähe'],['Sexual intercourse is a way in which adults share closeness and pleasure, and the way in which most children are conceived. It needs the free consent of both, who can change their minds at any time. The law of each country sets the age from which it is allowed.','Geschlechtsverkehr ist eine Art, wie Erwachsene Nähe und Lust teilen, und der Weg, auf dem die meisten Kinder gezeugt werden. Er braucht die freie Zustimmung beider, die es sich jederzeit anders überlegen können. Ab welchem Alter er erlaubt ist, regelt das Gesetz jedes Landes.']],
  [['Arousal','Erregung'],['Nerves widen the arteries of the sexual organs. In a man more blood flows into the spongy bodies than can flow out, and the penis grows firm. In a woman the clitoris and labia swell, and the vagina becomes moist, longer and wider. Pulse and breath quicken in both.','Nerven weiten die Schlagadern der Geschlechtsorgane. Beim Mann strömt mehr Blut in die Schwellkörper, als abfließen kann, und der Penis wird fest. Bei der Frau schwellen Klitoris und Schamlippen an, die Scheide wird feucht, länger und weiter. Puls und Atem gehen bei beiden schneller.']],
  [['Intercourse and orgasm','Verkehr und Orgasmus'],['In vaginal intercourse the penis is in the vagina. Touch sends signals from the nerve endings of glans and clitoris to spinal cord and brain. At the climax, the orgasm, the muscles of the pelvic floor tighten in a quick rhythm. In a man this usually drives out semen: the ejaculation. Then pulse and blood flow calm down. Bodies differ, and not every intercourse leads to an orgasm.','Beim vaginalen Verkehr ist der Penis in der Scheide. Die Berührung schickt Signale von den Nervenenden der Eichel und der Klitoris zu Rückenmark und Gehirn. Auf dem Höhepunkt, dem Orgasmus, ziehen sich die Muskeln des Beckenbodens in schnellem Takt zusammen. Beim Mann treibt das meist Sperma heraus: der Samenerguss. Danach beruhigen sich Puls und Durchblutung. Jeder Körper ist anders, und nicht jeder Verkehr führt zum Orgasmus.']],
  [['The way of the sperm','Der Weg der Spermien'],['Hundreds of millions set out. Acid in the vagina and white blood cells in the womb stop nearly all; a few thousand reach the tubes, the first after half an hour to two hours. They live there for three to five days, the egg only one. So a pregnancy can begin from intercourse several days before ovulation.','Hunderte Millionen machen sich auf. Säure in der Scheide und weiße Blutzellen in der Gebärmutter halten fast alle auf; einige Tausend erreichen die Eileiter, die ersten nach einer halben bis zwei Stunden. Dort leben sie drei bis fünf Tage, die Eizelle nur einen. So kann eine Schwangerschaft auch durch Verkehr einige Tage vor dem Eisprung beginnen.']]
]
export const birth=[[['Opening','Eröffnung'],['6 to 12 hours, often longer or shorter','6 bis 12 Stunden, oft länger oder kürzer'],['The womb tightens in waves, driven by the hormone oxytocin, until its neck is open 10 centimetres wide. The amniotic sac bursts.','Die Gebärmutter zieht sich in Wellen zusammen, angetrieben vom Hormon Oxytocin, bis der Muttermund 10 Zentimeter weit offen ist. Die Fruchtblase platzt.']],
  [['Birth','Austreibung'],['up to 2 hours','bis zu 2 Stunden'],['The mother pushes along. The child turns its head to fit through the pelvis and takes its first breath outside.','Die Mutter presst mit. Das Kind dreht den Kopf, um durch das Becken zu passen, und tut draußen den ersten Atemzug.']],
  [['Afterbirth','Nachgeburt'],['about 30 minutes','etwa 30 Minuten'],['The placenta comes loose and leaves the womb, which shrinks back within about six weeks. If a child cannot be born this way, doctors deliver it by Caesarean section.','Die Plazenta löst sich und verlässt die Gebärmutter, die sich in etwa sechs Wochen zurückbildet. Kann ein Kind so nicht geboren werden, holen Ärzte es per Kaiserschnitt.']]]
export const more=[[['Girl or boy','Mädchen oder Junge'],['Every egg carries an X chromosome, a sperm an X or a Y. XX usually becomes a girl, XY a boy. Some people are born with bodies that fit neither pattern.','Jede Eizelle trägt ein X-Chromosom, ein Spermium ein X oder ein Y. Aus XX wird meist ein Mädchen, aus XY ein Junge. Manche Menschen kommen mit einem Körper zur Welt, der in keines der beiden Muster passt.']],
  [['Twins','Zwillinge'],['Two eggs with two sperm give fraternal twins, as alike as other siblings. If one germ divides in its first days, identical twins grow with the same genes.','Zwei Eizellen und zwei Spermien ergeben zweieiige Zwillinge, die sich gleichen wie andere Geschwister. Teilt sich ein Keim in den ersten Tagen, wachsen eineiige Zwillinge mit denselben Genen.']],
  [['Help from the laboratory','Hilfe aus dem Labor'],['If the way through the body is barred, egg and sperm can meet in a dish. The embryo is then placed into the womb. The first child after such a treatment was born in 1978.','Ist der Weg im Körper versperrt, können sich Eizelle und Spermium in einer Schale treffen. Der Embryo kommt dann in die Gebärmutter. Das erste Kind nach einer solchen Behandlung wurde 1978 geboren.']]]
// Of 100 women who use a method for a year, so many do not become pregnant: in daily life, and without any mistake. NHS.
export const methods=[[['Implant, hormonal and copper coil','Implantat, Hormon- und Kupferspirale'],99,99],[['Injection','Dreimonatsspritze'],94,99],[['Pill, patch, ring','Pille, Pflaster, Ring'],91,99],[['Condom','Kondom'],82,98],[['Internal condom','Frauenkondom'],79,95],[['Counting days','Tage zählen und messen'],76,91]]
export const lifeFound=[['110 Soranus teaches midwives','Soranus teaches midwives','Soranos unterrichtet Hebammen'],['1090 Trota and the medicine of Salerno','Trota and the medicine of Salerno','Trota und die Medizin von Salerno'],['1827 Baer finds the egg of mammals','Baer finds the egg of mammals','Baer findet das Ei der Säugetiere'],['1847 Semmelweis\'s handwashing','Semmelweis has doctors wash their hands','Semmelweis lässt Ärzte die Hände waschen'],['1905 Nettie Stevens finds what makes a male','Nettie Stevens finds what makes a male','Nettie Stevens findet, was männlich macht'],['1978 First baby born by IVF','First baby born by IVF','Erstes Kind nach künstlicher Befruchtung']]

/** A drawing with numbers, and the list of its parts. */
function drawing({name,view,art,parts}){
  const fig=make('div','lifeArt'),told=make('p','lifeTold'),keys=[]
  fig.innerHTML=`<svg viewBox="0 0 440 330" role="img">${art}</svg>`
  fig.firstChild.setAttribute('aria-label',of(name)+'. '+of(view))
  // A part has its text in lifeTexts.js or brings its own.
  const own=id=>organs[id]||id
  const pick=i=>{const [en,de,...text]=own(parts[i][2]);for(const [k,all] of keys.entries())for(const b of all)b.setAttribute('aria-pressed',String(k===i));told.replaceChildren(make('strong','',of([en,de])),' ',of(text))}
  const list=make('div','lifeNames',parts.map(([x,y,id],i)=>{
    const name=of(own(id)),b=button('',()=>pick(i),make('i','',i+1),name),dot=button('',()=>pick(i),i+1)
    dot.setAttribute('aria-label',name);dot.title=name;dot.style.cssText=`left:${x/4.4}%;top:${y/3.3}%`;fig.append(dot);keys[i]=[b,dot]
    return b
  }))
  told.setAttribute('role','status');pick(0)
  return make('article','lifeBody',make('h3','',of(name)),make('small','',of(view)),fig,list,told)
}
const year=key=>key.split(' ')[0]

export function lifeWing({rests,body}){
  const show=lifeModels({rests}),stands=beginnings.map(own=>stand(own,{load:()=>import('./beginning.js'),rests}))
  const head=(title,text)=>make('div','lifeHead',make('h2','',of(title)),text&&make('p','',of(text)))
  const cards=(list,name='')=>make('div','lifeCards '+name,list.map(own=>make('article','',make('h3','',of(own[0])),own.length>2&&make('small','',of(own[1])),make('p','',of(own.at(-1))))))
  const part=(name,...inside)=>make('section','lifePart '+name,...inside)
  const door=make('section','lifeDoor',make('h2','',t('How a life begins','Wie ein Leben beginnt')),make('p','',t('Two cells meet, and forty weeks later a child is born. The organs, the way there, and what happens week by week, as in a biology book.','Zwei Zellen treffen sich, und vierzig Wochen später wird ein Kind geboren. Die Organe, der Weg dorthin und was Woche für Woche geschieht, wie im Biologiebuch.')))
  return {els:[door,
    part('',head(['Models to turn','Modelle zum Drehen'],['Organs and cells one by one, as in the anatomy set of a school. Turn them, and tap a number or a name.','Organe und Zellen einzeln, wie im Anatomie-Satz einer Schule. Drehen Sie sie, und tippen Sie auf eine Zahl oder einen Namen.']),show.el),
    part('tint',head(['The pelvis in section','Das Becken im Querschnitt'],['How the organs lie in the body, and next to what. The drawings are simplified; bodies differ in shape and size.','Wie die Organe im Körper liegen, und neben was. Die Zeichnungen sind vereinfacht; Körper unterscheiden sich in Form und Größe.']),make('div','lifeBodies',bodies.map(drawing))),
    part('dark',head(['The cycle, and the way to the womb','Der Zyklus und der Weg zur Gebärmutter'],['Take the golden knob and go through the days.','Fassen Sie den goldenen Knopf an und gehen Sie durch die Tage.']),make('div','bioStands',stands.map(own=>own.el))),
    part('',head(['Sexual intercourse','Geschlechtsverkehr'],['What happens in the body.','Was dabei im Körper geschieht.']),cards(contact,'four')),
    part('tint',head(['Birth','Die Geburt']),cards(birth),make('p','lifeGo',button('bioLink',()=>body('hip'),t('See the pelvis in the model','Das Becken im Modell ansehen'),createElement(ArrowRight)))),
    part('',head(['More questions','Weitere Fragen']),cards(more)),
    part('tint',head(['Planning','Planen'],['Of 100 women who use a method for one year, so many do not become pregnant. The full bar is without any mistake, the dark one in daily life.','Von 100 Frauen, die eine Methode ein Jahr lang nutzen, werden so viele nicht schwanger. Der ganze Balken gilt ohne jeden Fehler, der dunkle im Alltag.']),
      make('div','lifeBars',methods.map(([name,daily,best])=>{const bar=make('i');bar.style.cssText=`--daily:${daily}%;--best:${best}%`;const row=make('div','',make('span','',of(name)),bar,make('b','',(daily===99?t('over 99','über 99'):daily)+(daily===best?'':' – '+(best===99?t('over 99','über 99'):best))));return row})),
      make('p','lifeNote',t('Only condoms also lower the risk of passing on infections such as HIV. Doctors, pharmacies and advice centres help to choose.','Nur Kondome senken auch das Risiko, Infektionen wie HIV weiterzugeben. Bei der Wahl helfen Ärzte, Apotheken und Beratungsstellen.'))),
    make('section','bioFound',make('h2','',t('How people learned this','Wie man das herausfand')),make('div','',lifeFound.map(([key,...name])=>Object.assign(make('a','',make('small','',year(key)),make('strong','',of(name)),createElement(ArrowRight)),{href:links.science+'?entry='+encodeURIComponent(key)}))),
      make('p','bioSource',t('Sources: ','Quellen: '),sources.flatMap(([name,href],i)=>[i?', ':'',Object.assign(make('a','',name),{href,target:'_blank',rel:'noopener'})]),t('. Models and drawings made for this museum. This is no medical advice.','. Modelle und Zeichnungen für dieses Museum angefertigt. Kein medizinischer Rat.')))],
    dispose(){show.dispose();stands.forEach(own=>own.dispose())}}
}
