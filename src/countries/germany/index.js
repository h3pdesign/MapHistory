import {halls} from './halls.js'
import {works} from './works.js'
import pictures from './pictures.json' with {type:'json'}

export default {
  id:'germany',area:'d',frame:[11.4,50.7,15],halls,works,pictures,
  heading:['German history','Deutsche Geschichte'],
  intro:['For most of its history Germany was no state but a language, an empire of many princes and an idea about which people argued. This museum leads from the Nebra sky disc to the present day: through cathedrals and trading towns, wars of religion and courts, revolutions and factories, into the dictatorship and the murder of the European Jews, and from two German states to one.','Die längste Zeit seiner Geschichte war Deutschland kein Staat, sondern eine Sprache, ein Reich vieler Fürsten und eine Idee, über die man stritt. Dieses Museum führt von der Himmelsscheibe von Nebra bis in die Gegenwart: durch Dome und Handelsstädte, Glaubenskriege und Fürstenhöfe, Revolutionen und Fabriken, in die Diktatur und den Mord an den europäischen Juden und von zwei deutschen Staaten zu einem.'],
  // Straight to a hall: its id and the words of the button.
  ways:[['before',['From the beginning','Von Anfang an']],['reformation',['Luther and the peasants','Luther und die Bauern']],['spring',['1848: the first parliament','1848: das erste Parlament']],['dictatorship',['1933 to 1945','1933 bis 1945']],['gdr',['Two German states','Zwei deutsche Staaten']],['unity',['The Wall falls','Die Mauer fällt']]]
}
