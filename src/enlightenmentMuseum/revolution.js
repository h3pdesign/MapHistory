import {Crown,Globe,MapPin,Ship} from 'lucide'
import {button,make,of,t} from '../biology/parts.js'
import {links} from '../links.js'
import {halls,works} from './halls.js'
import {chip,eventLink,faceOf,framed,link,oval,second} from './parts.js'
import {blame,dead,estates,forster,letters,promises,tones,voices,way} from './revolutionTexts.js'
import {part,room,tabs} from './room.js'
import {travelMap} from './travelMap.js'

// The room of the French Revolution: what it promised and what it did, its dead, Georg Forster from Mainz to Paris, and those who judged it.
const event=([title,words])=>link(eventLink(...title.split(/ (.*)/)),MapPin,of(words))
/** What somebody of the time said, with a portrait where the museum has one. */
export function voice(house,[id,key,name,place,words,note]){
  const p=key&&house.people.get(key),el=make('figure','amVoice',make('blockquote','',make('q','',of(words))),
    make('figcaption','',p?button('amChip',()=>house.visit({person:key}),oval(p),make('span','',of(name),make('small','',of(place)))):make('span','amSpoken',make('b','',of(name)),make('small','',of(place))),make('p','',of(note))))
  el.dataset.voice=id
  return el
}
const count=n=>n.toLocaleString(t('en-GB','de-DE'))
function numbers(){
  const most=Math.max(...dead.map(d=>d[2]))
  return make('div','amDead',dead.map(([name,least,to,note])=>{
    const bar=make('span','amBar',make('i'),least<to&&make('i','amUnsure'))
    bar.style.setProperty('--least',100*least/most+'%');bar.style.setProperty('--most',100*to/most+'%')
    return make('div','',make('h4','',of(name),make('b','',(least<to?count(least)+t(' to ',' bis ')+count(to):count(least)))),bar,make('p','',of(note)))
  }))
}
function shares(){
  const bar=make('div','amShares',estates.map(([name,part])=>{const el=make('span','',make('b','',part.toLocaleString(t('en-GB','de-DE'))+' %'),of(name));el.style.flexGrow=part;return el}))
  return make('div','',make('h4','',t('Of a hundred sentenced to death','Von hundert zum Tode Verurteilten')),bar,make('p','amSource',t('Counted by Donald Greer. More carters than princes were executed, he wrote.','Gezählt von Donald Greer. Es seien mehr Fuhrleute als Fürsten hingerichtet worden, schrieb er.')))
}
function post(){
  const sheet=make('div','amLetter'),show=n=>{
    const [when,where,words,note,tone]=letters[n]
    sheet.dataset.tone=tone
    sheet.replaceChildren(make('small','',of(where)+', '+of(when)),make('q','',of(words)),make('p','',make('b','',of(tones[tone])+'. '),of(note)))
  }
  const row=tabs(t('Letters','Briefe'),letters.map(([when],i)=>[String(i),of(when)]),'8',show)
  letters.forEach((l,i)=>row.children[i].dataset.tone=l[4])
  show(8)
  return make('div','amPost',row,sheet)
}
/** The way of the last year for the travel map. */
const lastYear=p=>({colour:p.colour,face:faceOf(p),stops:way.stops.map(([at,name,when,title,text])=>({at,name:of(name),when:of(when),tales:[{title:of(title),text:of(text)}]})),
  legs:way.between.map((points,i)=>({points:[way.stops[i][0],...points,way.stops[i+1][0]],from:i,to:i+1}))})
export function revolutionRoom(house){
  const hall=halls.find(h=>h.id==='revolution'),him=house.people.get('forster'),map=travelMap(lastYear(him),{key:t('His last year','Sein letztes Jahr'),year:1793})
  const side=([title,points],name)=>make('div',name,make('h4','',of(title)),make('ul','',points.map(p=>make('li','',of(p)))))
  const door=(key,words)=>chip(house.people.get(key),()=>house.visit({person:key}),words)
  const parts=[
    ['promise',t('Promise and deed','Wort und Tat'),part('promise',t('Promise and deed','Wort und Tat'),t('On 26 August 1789 the Assembly put into seventeen articles what the Enlightenment had thought. This is what became of them.','Am 26. August 1789 fasste die Nationalversammlung in siebzehn Artikel, was die Aufklärung gedacht hatte. Das wurde daraus.'),
      make('div','amPromises',promises.map(([article,words,verdict,text,events])=>make('article','',make('small','',of(article)),make('q','',of(words)),make('b','',of(verdict)),make('p','',of(text)),make('div','amLinks',events.map(event))))))],
    ['dead',t('The dead','Die Toten'),part('dead',t('The dead in numbers','Die Toten in Zahlen'),t('Only the sentences of the courts were counted, all else is estimated. The pale part of a bar shows how far the estimates lie apart. The groups overlap in part and cannot simply be added up.','Gezählt sind nur die Urteile der Gerichte, alles andere ist geschätzt. Der helle Teil eines Balkens zeigt, wie weit die Schätzungen auseinanderliegen. Die Gruppen überschneiden sich zum Teil und lassen sich nicht einfach zusammenzählen.'),numbers(),shares(),
      make('h4','',t('Three from this museum','Drei aus diesem Museum')),make('div','amChips',door('gouges',t('beheaded on 3 November 1793','enthauptet am 3. November 1793')),door('condorcet',t('dead in his cell, March 1794','tot in der Zelle, März 1794')),door('lavoisier',t('beheaded on 8 May 1794','enthauptet am 8. Mai 1794'))))],
    ['forster','Georg Forster',part('forster',t('Georg Forster, a German for the Revolution','Georg Forster, ein Deutscher für die Revolution'),t('The best-known traveller in Germany did what other writers only wrote about: he took part. That cost him everything.','Der bekannteste Reisende Deutschlands tat, worüber andere Schriftsteller nur schrieben: Er machte mit. Es kostete ihn alles.'),
      make('ol','amLife',forster.life.map(([year,title,text])=>make('li','',make('b','',year),make('h4','',of(title)),make('p','',of(text))))),
      make('div','amBig',map.el)),
      part('letters',t('Between hope and horror','Zwischen Hoffnung und Entsetzen'),t('What he wrote home in thirteen months. Choose a letter; the colour shows its tone.','Was er in dreizehn Monaten nach Hause schrieb. Wählen Sie einen Brief, die Farbe zeigt den Ton.'),post()),
      part('judged',t('Hero or traitor?','Held oder Verräter?'),'',make('div','amSides',side(forster.against,'against'),side(forster.pro,'pro')),
        make('div','amLinks',button('amLink',()=>house.visit({person:'forster'}),t('His whole life','Sein ganzes Leben')),link(links.expeditions+'?route=resolution',Ship,t('With Cook round the world','Mit Cook um die Welt')),link(links.expeditions+'?route=rhein',Ship,t('With Humboldt down the Rhine','Mit Humboldt den Rhein hinab')),event(['1793 Republic of Mainz',['Mainz on the globe','Mainz auf dem Globus']])))],
    ['voices',t('Voices','Stimmen'),part('voices',t('What they said about it','Was sie dazu sagten'),t('For and against, from Paris, London, Saint-Domingue and Königsberg. The friends in Weimar and Jena have their say in the room of their circle.','Dafür und dagegen, aus Paris, London, Saint-Domingue und Königsberg. Die Freunde in Weimar und Jena kommen im Raum ihres Kreises zu Wort.'),
      make('div','amVoices',voices.filter(v=>!v[6]).map(v=>voice(house,v))),make('div','amLinks',button('amLink',()=>house.visit({circle:true}),t('Schiller, Goethe, Herder and the others on the Revolution','Schiller, Goethe, Herder und die anderen über die Revolution'))))],
    ['blame',t('To blame?','Schuld?'),part('blame',t('Was the Enlightenment to blame?','War die Aufklärung schuld?'),t('People have argued about this since 1790. Four answers that are worth weighing.','Darüber wird seit 1790 gestritten. Vier Antworten, die man abwägen kann.'),
      make('div','amBlame',blame.map(([title,text])=>make('div','',make('h4','',of(title)),make('p','',of(text))))))]
  ]
  const picture=button('amSitter',()=>house.visit({work:'rights'}),framed('rights'));picture.setAttribute('aria-label',of(works.get('rights').name))
  picture.querySelector('img').loading='eager'
  const made=room(house,{hall,number:halls.indexOf(hall)+1,picture,parts,small:'1789–1799',name:t('The French Revolution','Die Französische Revolution'),
    text:t('The Enlightenment had its hour and lost its innocence. Within five years came the rights of man and the Law of Suspects, the end of slavery and the drownings of Nantes. A room to look closely, without anthem and without gloating.','Die Aufklärung bekam ihre Stunde und verlor ihre Unschuld. In fünf Jahren kamen die Menschenrechte und das Gesetz über die Verdächtigen, das Ende der Sklaverei und die Ertränkungen von Nantes. Ein Raum zum genauen Hinsehen, ohne Hymne und ohne Häme.'),
    links:[link(links.history+'?area=0',Globe,t('The Revolution on the globe','Die Revolution auf dem Globus')),link(links.napoleon,Crown,t('What came next: the Napoleon museum','Wie es weiterging: das Napoleon-Museum')),button('amLink',()=>house.visit({circle:true}),t('The circle of Weimar and Jena','Der Kreis von Weimar und Jena'))]})
  made.el.classList.add('amUprising')
  return {...made,dispose:map.dispose}
}
