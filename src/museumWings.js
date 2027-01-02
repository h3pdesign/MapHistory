// The six wings of the museum building. Every museum of src/museums.js stands in exactly one of them, a test checks it. The building on the start page
// and on its page of museums, and the row at the top of each museum, follow from the list. side and row say where a wing stands, row 0 is at the entrance.
import {links} from './links.js'

export const wings=[
  {id:'ancient',side:-1,row:2,tone:'#b07a35',name:['Ancient worlds','Alte Welten'],text:['Pyramids, temples and lost cities, and the peoples who built them.','Pyramiden, Tempel und verlorene Städte, und die Völker, die sie bauten.'],
    museums:['egypt','antiquity','chinajapan','americas','islam','myths','sites']},
  {id:'science',side:1,row:2,tone:'#2f7391',name:['Science and nature','Natur und Wissen'],text:['How things were found out, from the first star charts to the space station.','Wie man den Dingen auf den Grund ging, von den ersten Sternkarten bis zur Raumstation.'],
    museums:['science','biology','chemistry','medicine','inventions','spaceflight','cultures']},
  {id:'rulers',side:-1,row:1,tone:'#9c4038',name:['Countries and rulers','Länder und Herrscher'],text:['Crowns, castles and parliaments, and two countries from the beginning.','Kronen, Burgen und Parlamente, und zwei Länder von Anfang an.'],
    museums:['germany','denmark','castles','rulers','napoleon','enlightenment']},
  {id:'art',side:1,row:1,tone:'#74508f',name:['Art, music and words','Kunst, Musik, Wort'],text:['What people painted, played, wrote and drew on maps.','Was Menschen malten, spielten, schrieben und auf Karten zeichneten.'],
    museums:['art','instruments','writers','writing','maps']},
  {id:'life',side:-1,row:0,tone:'#4d7a4c',name:['Life and trade','Leben und Handel'],text:['Homes, streets and monasteries, and what was bought and sold.','Häuser, Straßen und Klöster, und was gekauft und verkauft wurde.'],
    museums:['everyday','cities','money','orders','slavetrade']},
  {id:'war',side:1,row:0,tone:'#5d6a78',name:['Wars and vehicles','Kriege und Fahrzeuge'],text:['Battles on the table, both World Wars, and ships, aircraft and trains to turn.','Schlachten auf dem Tisch, beide Weltkriege, und Schiffe, Flugzeuge und Züge zum Drehen.'],
    museums:['battlefields','worldwars','ships']}
]
/** One thing to do in each museum: its words on the button, and where it opens. */
export const tries={
  egypt:[['Open a mastaba','Eine Mastaba öffnen'],links.egypt+'?hall=mastaba'],
  antiquity:[['Read a Roman inscription','Eine römische Inschrift lesen'],links.antiquity+'?hall=reading'],
  chinajapan:[['Fire a vase in the kiln','Eine Vase im Ofen brennen'],links.chinajapan+'?hall=porcelain'],
  americas:[['Find your birthday in Maya numbers','Ihren Geburtstag in Maya-Zahlen finden'],links.americas+'?hall=numbers'],
  islam:[['Turn an astrolabe','Ein Astrolabium drehen'],links.islam+'?hall=stars'],
  myths:[['Sail home with Odysseus','Mit Odysseus heimsegeln'],links.myths+'?hall=odyssey'],
  sites:[['Walk around a temple in 3D','Um einen Tempel in 3D gehen'],links.sites+'?show=model'],
  science:[['Split light with a prism','Licht mit einem Prisma zerlegen'],links.science+'?bench=light'],
  biology:[['Look inside the human body','In den menschlichen Körper sehen'],links.biology+'?part=body'],
  chemistry:[['Build a molecule','Ein Molekül bauen'],links.chemistry+'?lab=molecules'],
  medicine:[['Hunt the cholera on a map','Die Cholera auf der Karte suchen'],links.medicine+'?hall=germs'],
  inventions:[['Visit a world’s fair','Eine Weltausstellung besuchen'],links.history+'?fairs'],
  spaceflight:[['Dock a spaceship','Ein Raumschiff ankoppeln'],links.spaceflight+'?try=dock'],
  cultures:[['Meet the scholars of Greece','Die Gelehrten Griechenlands treffen'],links.science+'?culture=greek'],
  germany:[['See how people lived in the GDR','Sehen, wie man in der DDR lebte'],links.germany+'?hall=gdr'],
  denmark:[['Sail with the Vikings','Mit den Wikingern segeln'],links.denmark+'?hall=vikings'],
  castles:[['Learn what each tower was for','Erfahren, wozu jeder Turm diente'],links.castles+'?hall=parts'],
  rulers:[['Meet the shoguns on their scrolls','Die Shōgune auf ihren Rollbildern treffen'],links.rulers+'?wing=shoguns'],
  napoleon:[['March on Moscow, step by step','Nach Moskau marschieren, Schritt für Schritt'],links.napoleon+'?piece=march'],
  enlightenment:[['Step into Schiller’s room','Schillers Zimmer betreten'],links.aufklaerung+'?schiller'],
  art:[['Step into a painting','In ein Gemälde hineingehen'],links.art+'?show=depth'],
  instruments:[['Play the theremin','Theremin spielen'],links.instruments+'?instrument=theremin'],
  writers:[['Visit Fontane in his room','Fontane in seinem Zimmer besuchen'],links.writers+'?writer=fontane'],
  writing:[['Write your name in runes','Ihren Namen in Runen schreiben'],links.writing+'?hall=name'],
  maps:[['Lay old New York over today’s','Das alte New York über das heutige legen'],links.maps+'?region=newyork'],
  everyday:[['Look into a Roman flat','In eine römische Wohnung sehen'],links.everyday+'?home=rome'],
  cities:[['Watch Paris grow','Paris wachsen sehen'],links.cities+'?city=paris'],
  money:[['Hold the first coins','Die ersten Münzen in die Hand nehmen'],links.money+'?hall=first'],
  orders:[['Live a monk’s day by the hour','Den Tag eines Mönchs erleben'],links.orders+'&orders=day'],
  slavetrade:[['Follow the routes on the globe','Den Wegen auf dem Globus folgen'],links.slavetrade+'?piece=flows'],
  battlefields:[['Follow the fleets, day by day','Den Flotten folgen, Tag für Tag'],links.fleets],
  worldwars:[['See what the bombing war did','Sehen, was der Bombenkrieg anrichtete'],links.worldwars+'?hall=bombing'],
  ships:[['Go aboard the Bismarck','An Bord der Bismarck gehen'],links.aboard]
}
export const wingOf=museum=>wings.find(wing=>wing.museums.includes(museum))
