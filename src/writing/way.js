import {button,make,of,t} from '../biology/parts.js'
import {fetch} from '../files.js'
import {capital} from './strokes.js'
import './writing.css'

// The way of each letter from an Egyptian picture to our alphabet. letter: [picture in the table of hieroglyphs, Phoenician, Greek, Old Italic, what to say about it].
// The pictures follow the usual reading of the inscriptions from Sinai. Where there is none, scholars do not agree.
const letters={
  A:['ox','𐤀','Α','𐌀',['The head of an ox, aleph. Turn our A upside down and you still see the horns. For the Phoenicians it was a catch in the throat, the Greeks made it a vowel.','Der Kopf eines Rindes, Aleph. Drehen Sie unser A um, und die Hörner sind noch da. Bei den Phöniziern war es ein Knacklaut, die Griechen machten einen Vokal daraus.']],
  B:['house','𐤁','Β','𐌁',['The plan of a house with its door, beth. Aleph and beth together gave the alphabet its name.','Der Grundriss eines Hauses mit Tür, Beth. Aleph und Beth gaben zusammen dem Alphabet seinen Namen.']],
  C:['stick','𐤂','Γ','𐌂',['A throwing stick, gimel. The Etruscans had no g and used the sign for k, and so the Romans got it.','Ein Wurfholz, Gimel. Die Etrusker kannten kein g und nahmen das Zeichen für k, und so kam es zu den Römern.']],
  D:['door','𐤃','Δ','𐌃',['A door, daleth, or perhaps a fish, which began with the same sound.','Eine Tür, Daleth, oder vielleicht ein Fisch, der mit demselben Laut begann.']],
  E:['man','𐤄','Ε','𐌄',['A man with raised arms, who seems to call out: he. The Greeks did not need the h and made it an e.','Ein Mann mit erhobenen Armen, der zu rufen scheint: He. Die Griechen brauchten das h nicht und machten ein e daraus.']],
  F:['hook','𐤅','Ϝ','𐌅',['From waw, the hook. Early Greek had a w and wrote it like our F, later Greek gave it up. The Romans used it for f.','Von Waw, dem Haken. Das frühe Griechisch hatte ein w und schrieb es wie unser F, das spätere gab es auf. Die Römer nahmen es für f.']],
  G:['stick','𐤂','Γ','𐌂',['A Roman invention: a C with a stroke, from the 3rd century BCE, because C had to serve for both g and k.','Eine römische Erfindung: ein C mit Strich, aus dem 3. Jahrhundert v. Chr., weil das C für g und k zugleich stehen musste.']],
  H:['','𐤇','Η','𐌇',['Heth, perhaps a fence. In Ionia, where nobody spoke the h any more, it became the long e.','Heth, vielleicht ein Zaun. In Ionien, wo niemand mehr das h sprach, wurde es zum langen e.']],
  I:['arm','𐤉','Ι','𐌉',['An arm with its hand, yod. Nothing but the forearm is left.','Ein Arm mit Hand, Jod. Übrig ist nur der Unterarm.']],
  J:['arm','𐤉','Ι','𐌉',['The youngest of our letters next to W: an I with a tail. Only in the 16th century did printers begin to keep the two apart.','Neben dem W unser jüngster Buchstabe: ein I mit Schwanz. Erst im 16. Jahrhundert begannen Drucker, beide zu trennen.']],
  K:['palm','𐤊','Κ','𐌊',['The palm of a hand, kaph. The strokes are its fingers.','Die Fläche einer Hand, Kaph. Die Striche sind die Finger.']],
  L:['crook','𐤋','Λ','𐌋',['The stick of a herdsman, lamed.','Der Stab eines Hirten, Lamed.']],
  M:['water','𐤌','Μ','𐌌',['Waves of water, mem. The zigzag is still there after nearly four thousand years.','Wellen auf dem Wasser, Mem. Das Zickzack ist nach fast viertausend Jahren noch da.']],
  N:['snake','𐤍','Ν','𐌍',['A snake. In Phoenician the letter is called nun, which means fish, so its picture had been forgotten by then.','Eine Schlange. Auf Phönizisch heißt der Buchstabe Nun, und das bedeutet Fisch: Das Bild war also schon vergessen.']],
  O:['eye','𐤏','Ο','𐌏',['An eye, ayin, first with its pupil, then without. It stood for a deep sound in the throat that Greek did not have, and so became a vowel.','Ein Auge, Ajin, zuerst mit Pupille, dann ohne. Es stand für einen tiefen Kehllaut, den das Griechische nicht hatte, und wurde so zum Vokal.']],
  P:['mouth','𐤐','Π','𐌐',['Called pe, mouth. Some see a corner instead of a mouth in the oldest form.','Sein Name Pe bedeutet Mund. Manche sehen in der ältesten Form eher eine Ecke.']],
  Q:['','𐤒','Ϙ','𐌒',['Qoph, perhaps a monkey, perhaps the eye of a needle. Most Greeks dropped it, the Romans kept it before u.','Qoph, vielleicht ein Affe, vielleicht ein Nadelöhr. Die meisten Griechen ließen es fallen, die Römer behielten es vor u.']],
  R:['head','𐤓','Ρ','𐌓',['A head, resh. The Greek letter looks like a P, so the Romans gave theirs a leg.','Ein Kopf, Resch. Der griechische Buchstabe sieht aus wie ein P, darum gaben die Römer ihrem ein Bein.']],
  S:['','𐤔','Σ','𐌔',['Shin, a tooth. What the first picture was is disputed: a bow, or breasts.','Schin, ein Zahn. Was das erste Bild war, ist umstritten: ein Bogen oder Brüste.']],
  T:['mark','𐤕','Τ','𐌕',['Two crossed strokes, taw, the plainest mark there is. People who could not write signed with it.','Zwei gekreuzte Striche, Taw, das einfachste Zeichen überhaupt. Wer nicht schreiben konnte, unterschrieb damit.']],
  U:['hook','𐤅','Υ','𐌖',['From waw, the hook, like F, V, W and Y. U and V were one letter until the Renaissance.','Von Waw, dem Haken, wie F, V, W und Y. U und V waren bis in die Renaissance ein Buchstabe.']],
  V:['hook','𐤅','Υ','𐌖',['The Roman letter for both u and w: VENI was spoken weni.','Der römische Buchstabe für u und w zugleich: VENI sprach man weni.']],
  W:['hook','𐤅','Υ','𐌖',['Two Vs side by side. Scribes of the early Middle Ages needed it for the languages of the North.','Zwei V nebeneinander. Schreiber des frühen Mittelalters brauchten es für die Sprachen des Nordens.']],
  X:['','𐤎','Χ','𐌗',['The western Greeks wrote ks with this cross, the eastern ones kh. Rome learned from the west. Whether it goes back to a Phoenician letter is open.','Die westlichen Griechen schrieben mit diesem Kreuz ks, die östlichen ch. Rom lernte vom Westen. Ob es auf einen phönizischen Buchstaben zurückgeht, ist offen.']],
  Y:['hook','𐤅','Υ','𐌖',['The Romans fetched it a second time in the 1st century BCE, for Greek words. That is why it is called Greek i in many languages.','Die Römer holten es im 1. Jahrhundert v. Chr. ein zweites Mal, für griechische Wörter. In vielen Sprachen heißt es darum griechisches i.']],
  Z:['','𐤆','Ζ','𐌆',['Zayin, perhaps a weapon. Seventh in the Greek alphabet, it went out of use in Rome, was fetched back with Y and had to queue at the end.','Zajin, vielleicht eine Waffe. Im Griechischen an siebter Stelle, kam es in Rom außer Gebrauch, wurde mit dem Y zurückgeholt und musste sich hinten anstellen.']]
}
const stops=[[['Egyptian picture','Ägyptisches Bild'],['about 1850 BCE','um 1850 v. Chr.']],[['Phoenician','Phönizisch'],['about 1000 BCE','um 1000 v. Chr.']],[['Greek','Griechisch'],['about 500 BCE','um 500 v. Chr.']],[['Etruscan','Etruskisch'],['about 500 BCE','um 500 v. Chr.']],[['Latin','Latein'],['about 100 CE','um 100 n. Chr.']]]
let font,chosen='A'
/** Chart of one letter, with a button for each of the 26. */
export function letterWay(){
  const el=make('div','wrWay'),keys=make('div','wrKeys'),chart=make('ol','wrStops'),words=make('p','wrWords')
  keys.setAttribute('role','group');keys.setAttribute('aria-label',t('Choose a letter','Einen Buchstaben wählen'));words.setAttribute('aria-live','polite')
  const buttons=Object.keys(letters).map(c=>{const b=button('',()=>{chosen=c;draw()},c);keys.append(b);return b})
  el.append(make('h3','',t('The way of a letter','Der Weg eines Buchstabens')),keys,chart,words)
  const own=c=>c==='W'?(()=>{const v=capital('V');return {...v,w:v.w*2,box:[0,-740,v.w*1.75,0],d:v.d+' '+v.d.replace(/([ML])(\d+)/g,(_,k,x)=>k+(+x+Math.round(v.w*.78)))}})():c==='U'?{w:600,box:[0,-740,600,0],d:'M60 -740V-240C60 80 540 80 540 -240V-740',line:76}:c==='J'?{w:420,box:[0,-740,420,0],d:'M340 -740V-200C340 20 120 40 60 -110',line:76}:capital(c)
  const shape=(s,key)=>{
    if(!key)return null
    if(s==='greek'||s==='latin')return key==='Ϝ'?capital('F'):key==='Ϙ'?{w:620,box:[0,-740,620,100],d:'M310 -740C40 -740 40 -260 310 -260C580 -260 580 -740 310 -740ZM310 -260V60',line:76}:own(key)
    const [w,x0,y0,x1,y1,d]=font[s][key];return {w,box:[x0,y0,x1,y1],d,line:0}
  }
  function draw(){
    buttons.forEach(b=>b.setAttribute('aria-pressed',b.textContent===chosen))
    const [picture,phoenician,greek,italic,text]=letters[chosen],row=[['hieroglyphs',picture],['phoenician',phoenician],['greek',greek],['italic',italic],['latin',chosen]]
    words.textContent=of(text)
    chart.replaceChildren(...row.map(([s,key],i)=>{
      const own=font&&shape(s,key),sign=make('span','wrBig')
      if(own){const [x0,y0,x1,y1]=own.box,side=Math.max(x1-x0,y1-y0)+150;sign.innerHTML=`<svg viewBox="${(x0+x1-side)/2} ${(y0+y1-side)/2} ${side} ${side}" aria-hidden="true"><path d="${own.d}"${own.line?` fill="none" stroke="currentColor" stroke-width="${own.line}" stroke-linecap="square"`:''}/></svg>`}
      else sign.append('?')
      return make('li','',sign,make('strong','',of(stops[i][0])),make('small','',own||!font?of(stops[i][1]):t('not settled','nicht geklärt')))
    }))
  }
  draw()
  if(!font)fetch('./writing/signs.json').then(r=>r.json()).then(all=>{font=all;draw()}).catch(error=>console.warn(error))
  return el
}
