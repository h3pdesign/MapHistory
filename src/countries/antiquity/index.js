import {reading} from '../../stones/page.js'
import {halls} from './halls.js'
import {works} from './works.js'
import pictures from './pictures.json' with {type:'json'}

// cut: all pictures are free of their background. reading shows the inscription of a work on its page.
export default {
  id:'antiquity',area:'R',frame:[18,41,3.1],cut:true,reading,halls,works,pictures,
  heading:['Greece and Rome','Griechenland und Rom'],
  intro:['From the palaces of Crete to the last emperors: temples, faces, battles and whole cities, gathered from all parts of Orbiseum. In the last halls the ancients speak for themselves. Twenty inscribed stones are drawn letter by letter as they are carved, spelled out and translated, and a guide teaches you to read them.','Von den Palästen Kretas bis zu den letzten Kaisern: Tempel, Gesichter, Schlachten und ganze Städte, zusammengeholt aus allen Teilen von Orbiseum. In den letzten Sälen sprechen die Alten selbst. Zwanzig Steine sind Buchstabe für Buchstabe gezeichnet, wie sie gemeißelt sind, aufgelöst und übersetzt, und eine Anleitung zeigt, wie man sie liest.'],
  ways:[['reading',['Learn to read an inscription','Inschriften lesen lernen']],['altars',['The inscribed stones','Die Steine mit Inschriften']],['aegean',['From the beginning','Von Anfang an']],['athens',['Athens','Athen']],['emperors',['Rome and its emperors','Rom und seine Kaiser']],['towns',['Life in the towns','Leben in den Städten']]]
}
