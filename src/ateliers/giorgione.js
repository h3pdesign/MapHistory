// Giorgione paints The Tempest. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/giorgione.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const c=place(11.93,45.67,'Castelfranco Veneto'),v=place(12.34,45.44,'Venice','Venedig')
export const giorgione=story('giorgione',{
  work:'giorgione-the-tempest',outline,line:'#3a2c20',
  artist:['Giorgione','Giorgione'],title:['The Tempest','Das Gewitter'],
  parts:['ground','sky','town','trees','water','meadow','ruins','soldier','mother'],primed:['#cbb48e','#b09c7b'],under:[[34,28,22],[84,68,50],[146,122,92],[212,196,164]],
  chapters:[
    ['c. 1478','room','ground',[c,v],
      ['Big George','Der große Georg'],
      ['Giorgio comes from the small walled town of Castelfranco. In Venice he learns near Bellini, sings and plays the lute at the feasts of the nobles. His friends call him Giorgione, big George.','Giorgio kommt aus der kleinen ummauerten Stadt Castelfranco. In Venedig lernt er bei Bellini, singt und spielt Laute auf den Festen der Adligen. Freunde nennen ihn Giorgione, den großen Georg.'],
      ['A light ground on canvas, still new in Venice.','Ein heller Grund auf Leinwand, in Venedig noch neu.'],['lead','ochre'],{lines:[[c.at,v.at]],detail:['Oil on canvas, 83 × 73 cm, Gallerie dell’Accademia, Venice. Only four documents from his time name Giorgione, and none of them this picture.','Öl auf Leinwand, 83 × 73 cm, Gallerie dell’Accademia, Venedig. Nur vier Dokumente seiner Zeit nennen Giorgione, und keines davon dieses Bild.'],note:['The painter is a portrait held to be Giorgione’s own. The easel was added.','Der Maler ist ein Bildnis, das als Giorgiones eigenes gilt. Die Staffelei ist ergänzt.']}],
    ['c. 1506',[.5,.55,1.05],'drawing',[v],
      ['He changes his mind','Er überlegt es sich anders'],
      ['Giorgione hardly draws first. He tries things out with the brush. X-rays show a second naked woman, bathing her feet, where the young man now stands.','Giorgione zeichnet kaum vor. Er probiert mit dem Pinsel. Röntgenbilder zeigen eine zweite nackte Frau, die ihre Füße badet, dort, wo heute der junge Mann steht.'],
      ['Only a few lines, then colour at once.','Nur wenige Linien, dann gleich Farbe.'],['umber'],{detail:['Without a fixed story one figure can replace another. That is one reason why many think he never meant to illustrate a certain text.','Ohne feste Geschichte kann eine Figur die andere ersetzen. Auch deshalb glauben viele, er habe nie einen bestimmten Text bebildern wollen.']}],
    ['c. 1506',[.55,.22,.8],'sky',[v,c],
      ['One second of light','Eine Sekunde Licht'],
      ['Lightning breaks from the clouds, and the walls of the town flare up. It is one of the first times that the weather itself is the hero. Some see Castelfranco in the town, others Padua.','Ein Blitz bricht aus den Wolken, und die Mauern der Stadt leuchten auf. Es ist eines der ersten Male, dass das Wetter selbst der Held ist. Manche sehen Castelfranco in der Stadt, andere Padua.'],
      ['Greenish blue and grey, wet into wet.','Grünliches Blau und Grau, nass in nass.'],['azurite','lead','smalt']],
    ['c. 1506',[.5,.45,1],'green',[v],
      ['Air between the trees','Luft zwischen den Bäumen'],
      ['He does not outline the leaves. Tones slide into one another, so that one feels damp air and the pause before the rain. In Venice this way of painting will rule for a hundred years.','Er umrandet die Blätter nicht. Töne gleiten ineinander, sodass man feuchte Luft spürt und die Stille vor dem Regen. In Venedig wird diese Malweise hundert Jahre lang herrschen.'],
      ['Glazes of green over brown.','Grüne Lasuren über Braun.'],['malachite','green','umber'],{detail:['On the roof of the house at the right stands a white bird, small as a comma. Two broken columns rise on the wall. Both have fed whole books of guesses.','Auf dem Dach des Hauses rechts steht ein weißer Vogel, klein wie ein Komma. Auf der Mauer ragen zwei zerbrochene Säulen auf. Beide haben ganze Bücher voller Vermutungen genährt.']}],
    ['c. 1506',[.2,.72,.5],'soldier',[v],
      ['A soldier, or not','Ein Soldat, oder nicht'],
      ['The man with the staff looks across and does nothing. His striped hose are those of young nobles. A visitor calls him a soldier in 1530, but he wears no armour and no sword.','Der Mann mit dem Stab blickt hinüber und tut nichts. Seine gestreiften Hosen tragen junge Adlige. Ein Besucher nennt ihn 1530 einen Soldaten, doch er hat weder Rüstung noch Schwert.'],
      ['Red wakes the dark corner.','Rot weckt die dunkle Ecke.'],['vermilion','lead','ochre']],
    ['c. 1506',[.8,.68,.45],'mother',[v],
      ['She looks at us','Sie sieht uns an'],
      ['A naked woman nurses her child on a white cloth. She alone looks out of the picture. The two people do not speak, a stream runs between them and the storm is still far away.','Eine nackte Frau stillt ihr Kind auf einem weißen Tuch. Nur sie blickt aus dem Bild. Die beiden sprechen nicht, ein Bach trennt sie, und das Gewitter ist noch fern.'],
      ['Soft pink against dark leaves.','Weiches Rosa vor dunklen Blättern.'],['lead','vermilion','green'],{detail:['Adam and Eve after paradise, the birth of Paris, a gypsy, Charity: since 1894 scholars have offered about one new reading a year. None has convinced all others.','Adam und Eva nach dem Paradies, die Kindheit des Paris, eine Zigeunerin, die Nächstenliebe: Seit 1894 kommt etwa eine neue Deutung im Jahr. Keine hat alle überzeugt.']}],
    ['1510','easel','last',[v],
      ['The plague','Die Pest'],
      ['In the autumn of 1510 the plague is in Venice. Giorgione dies, little more than thirty years old. Isabella d’Este at once tries to buy one of his pictures and is told that none is for sale.','Im Herbst 1510 ist die Pest in Venedig. Giorgione stirbt mit wenig mehr als dreißig Jahren. Isabella d’Este will sofort ein Bild von ihm kaufen und erfährt, dass keines zu haben ist.'],
      ['The flash is the last stroke of all.','Der Blitz ist der allerletzte Strich.'],['lead','tin']],
    ['1530','room','rest',[v],
      ['The first description','Die erste Beschreibung'],
      ['In 1530 Marcantonio Michiel sees the picture in the house of Gabriele Vendramin and notes: a small landscape with a storm, a gypsy and a soldier. In 1932 the city of Venice gets it back for all.','1530 sieht Marcantonio Michiel das Bild im Haus von Gabriele Vendramin und notiert: eine kleine Landschaft mit Gewitter, einer Zigeunerin und einem Soldaten. 1932 kommt es für alle nach Venedig zurück.'],
      ['Titian finished some of his friend’s pictures.','Tizian vollendete einige Bilder des Freundes.'],[],{note:guessed}]
  ],
  layers:{sky:work(.03,'ground','sky','town'),green:work(.025,'trees','water','meadow'),soldier:work(.012,'ruins','soldier'),mother:work(.011,'mother')}
})
