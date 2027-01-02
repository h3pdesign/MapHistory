import {halls} from './halls.js'
import {works} from './works.js'
import {boxed,isCoin,show,tray} from './coinView.js'
import pictures from './pictures.json' with {type:'json'}

// A museum of a subject, not of a country: entrance puts the tray of coins where the others have the map of their borders, and show lets a coin turn on its page.
export default {
  id:'money',area:'ť',halls,works,pictures,entrance:tray,show,boxed:id=>isCoin(id)||id==='kaiyuan'?boxed(id):undefined,
  heading:['Money and trade','Geld und Handel'],
  intro:['Money works because people believe that others will take it. This museum follows that belief from weighed silver to the lion of Lydia, from the clerks of Jakob Fugger to the tulips of Haarlem, and from the crash of 1929 to the euro. Its coins are real pieces. You can take them in your hand, turn them over and read both sides.','Geld funktioniert, weil Menschen glauben, dass andere es annehmen. Dieses Museum folgt diesem Glauben vom gewogenen Silber zum Löwen von Lydien, von Jakob Fuggers Schreibstube zu den Tulpen von Haarlem und vom Krach von 1929 zum Euro. Die Münzen sind echte Stücke. Sie können sie in die Hand nehmen, umdrehen und beide Seiten lesen.'],
  ways:[['first',['The first coins','Die ersten Münzen']],['fugger',['The Fugger','Die Fugger']],['tulips',['Tulip mania','Tulpenmanie']],['inflation',['1923','1923']],['crash',['The crash of 1929','Der Krach von 1929']],['#history?area=ť',['World trade on the map','Der Welthandel auf der Karte']]]
}
