import {halls} from './halls.js'
import {works} from './works.js'
import pictures from './pictures.json' with {type:'json'}

export default {
  id:'writing',area:'A',halls,works,pictures,
  heading:['Five thousand years of leaving a word behind','Fünftausend Jahre, in denen ein Wort bleibt'],
  intro:['Writing began with sheep and barley, not with poems. From the first counting stones this museum follows it over clay, papyrus, stone, bone, skin and paper to the press that made books cheap. Start with your own name: sixteen old scripts write it for you. Then watch a book being made in a monastery, see how the head of an ox became our A, and stand before the scripts nobody can read.','Die Schrift begann mit Schafen und Gerste, nicht mit Gedichten. Von den ersten Zählsteinen folgt dieses Museum ihr über Ton, Papyrus, Stein, Knochen, Haut und Papier bis zur Presse, die Bücher billig machte. Beginnen Sie mit Ihrem eigenen Namen: Sechzehn alte Schriften schreiben ihn für Sie. Sehen Sie dann zu, wie in einem Kloster ein Buch entsteht, wie aus dem Kopf eines Rindes unser A wurde, und stehen Sie vor den Schriften, die niemand lesen kann.'],
  ways:[['name',['Write your name','Den eigenen Namen schreiben']],['clay',['Clay tablets','Tontafeln']],['hieroglyphs',['Hieroglyphs','Hieroglyphen']],['alphabet',['The way of a letter','Der Weg eines Buchstabens']],['scriptorium',['In the scriptorium','Im Skriptorium']],['press',['Gutenberg’s press','Gutenbergs Presse']],['riddles',['Riddles','Rätsel']],['#history?inventions='+encodeURIComponent('1450 Gutenberg’s printing workshop'),['Print a line yourself','Selbst eine Zeile drucken']]]
}
