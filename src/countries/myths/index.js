import {atlas} from './atlas.js'
import {halls} from './halls.js'
import {works} from './works.js'
import pictures from './pictures.json' with {type:'json'}

export default {
  id:'myths',area:'G',halls,works,pictures,
  // This museum has no borders to show. At its entrance hangs the map of all its stories.
  entrance:visit=>atlas(null,visit),
  heading:['Myths and their places','Mythen und ihre Orte'],
  intro:['Greeks, Romans, Norsemen and Egyptians told of their gods as if it had all happened nearby: at this spring, on that cape, under this oak. Choose a story and travel along from place to place. Behind the map lie seventeen halls with what people made of these stories, from amulets as small as a finger to the great paintings.','Griechen, Römer, Nordleute und Ägypter erzählten von ihren Göttern, als wäre alles gleich nebenan geschehen: an dieser Quelle, auf jenem Kap, unter dieser Eiche. Wählen Sie eine Geschichte und reisen Sie von Ort zu Ort mit. Hinter der Karte liegen siebzehn Säle mit dem, was Menschen aus diesen Geschichten machten, vom fingerlangen Amulett bis zum großen Gemälde.'],
  ways:[['olympus',['Family tree of the gods','Stammbaum der Götter']],['odyssey',['The Odyssey','Die Odyssee']],['rome',['Rome’s gods','Roms Götter']],['osiris',['Isis and Osiris','Isis und Osiris']],['asgard',['The world tree','Der Weltenbaum']],['travellers',['Gods compared','Götter im Vergleich']]]
}
