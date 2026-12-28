import {halls} from './halls.js'
import {works} from './works.js'
import pictures from './pictures.json' with {type:'json'}

export default {
  id:'denmark',area:'6',frame:[11.2,56.2,24],halls,works,pictures,
  heading:['Danish history','Dänische Geschichte'],
  intro:['A small country between two seas that was often much larger. This museum leads from the hunters of the Ice Age to the bridges of today: through bogs full of treasure and ships full of Vikings, past queens, castles and lost wars, to the farmers, painters and thinkers who made something new of what was left.','Ein kleines Land zwischen zwei Meeren, das oft viel größer war. Dieses Museum führt von den Jägern der Eiszeit bis zu den Brücken von heute: durch Moore voller Schätze und Schiffe voller Wikinger, vorbei an Königinnen, Schlössern und verlorenen Kriegen, zu den Bauern, Malern und Denkern, die aus dem Rest etwas Neues machten.'],
  // Straight to a hall: its id and the words of the button.
  ways:[['hunters',['From the beginning','Von Anfang an']],['vikings',['The Vikings','Die Wikinger']],['union',['Three crowns','Drei Kronen']],['christian4',['Christian IV','Christian IV.']],['goldenage',['The Golden Age','Das Goldene Zeitalter']],['1864',['1864 and the border','1864 und die Grenze']],['occupation',['1940 to 1945','1940 bis 1945']]]
}
