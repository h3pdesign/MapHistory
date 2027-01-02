import {halls} from './halls.js'
import {works} from './works.js'
import pictures from './pictures.json' with {type:'json'}

// The museum of three cultures: each hall names the themes its events come from.
export default {
  id:'americas',area:'Y',frame:[-89.8,17.2,26],halls,works,pictures,
  heading:['Maya, Aztecs and Inca','Maya, Azteken und Inka'],
  intro:['Thousands of years apart from the rest of the world, people in America built cities, predicted eclipses, painted books and ruled empires with knotted cords. This museum leads through 17 halls, from the giant heads of the Olmecs to those who speak Maya, Nahuatl and Quechua today. You can work out your birthday in Maya numbers, go through the Sun Stone ring by ring and tie numbers into a khipu. From here it is one step to Tikal and Machu Picchu in 3D.','Jahrtausende lang getrennt vom Rest der Welt bauten Menschen in Amerika Städte, berechneten Finsternisse, malten Bücher und regierten Reiche mit Knotenschnüren. Dieses Museum führt durch 17 Säle, von den Riesenköpfen der Olmeken bis zu denen, die heute Maya, Nahuatl und Quechua sprechen. Sie können Ihren Geburtstag in Maya-Zahlen ausrechnen, den Sonnenstein Ring für Ring durchgehen und Zahlen in ein Khipu knüpfen. Nach Tikal und Machu Picchu in 3D ist es von hier nur ein Schritt.'],
  ways:[['kings',['The Maya','Die Maya']],['tenochtitlan',['The Aztecs','Die Azteken']],['inca',['The Inca','Die Inka']],['numbers',['Your birthday in Maya numbers','Ihr Geburtstag in Maya-Zahlen']],['sunstone',['The Sun Stone, ring by ring','Der Sonnenstein, Ring für Ring']],['knots',['Tie a number','Eine Zahl knüpfen']],['gold',['The gold','Das Gold']],['#castles?castle=tikal',['Tikal in 3D','Tikal in 3D']],['#castles?castle=machupicchu',['Machu Picchu in 3D','Machu Picchu in 3D']]]
}
