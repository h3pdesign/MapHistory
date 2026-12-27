import {links} from './links.js'

// The museums of the site: link, picture on the start page, short and full name, text, and more: links into it. A new museum gets a line here and puts
// museumNav(id) of museum.js at the top of its page. The start page, and the row at the top of each museum, follow from the list.
export const museums=[
  {id:'art',to:links.art,image:'start/art.webp',short:['Art','Kunst'],name:['Museum of art','Museum der Kunst'],text:['Paintings and statues in halls from Greece to modern times, and painters to watch at the easel.','Gemälde und Statuen in Sälen von Griechenland bis zur Moderne, und Maler, denen Sie an der Staffelei zusehen.'],
    more:[[['Artists','Künstler'],links.art+'?show=artists'],[['Works on the map','Werke auf der Karte'],links.history+'?area=œ']]},
  {id:'science',to:links.science,image:'start/science.webp',short:['Science','Wissenschaft'],name:['Museum of science','Museum der Wissenschaft'],text:['Nine halls with experiments to try, measurements and how things were found out.','Neun Säle mit Experimenten zum Ausprobieren, Messungen und dem Weg zu jeder Entdeckung.'],
    more:[[['Open lab','Offenes Labor'],links.science+'?bench=light'],[['Greeks and Romans','Griechen und Römer'],links.science+'?culture=greek'],[['On the map','Auf der Karte'],links.history+'?area=ś']]},
  {id:'inventions',to:links.inventions,image:'start/inventions.webp',short:['Inventions','Erfindungen'],name:['Museum of inventions','Museum der Erfindungen'],text:['From the plough to the computer, with models to turn, inventors and world’s fairs.','Vom Pflug bis zum Computer, mit Modellen zum Drehen, Erfindern und Weltausstellungen.'],
    more:[[['Inventors','Erfinder'],links.history+'?inventors'],[['World’s fairs','Weltausstellungen'],links.history+'?fairs']]},
  {id:'ships',to:links.ships+'?view=museum',image:'start/register.webp',short:['Ships and vehicles','Schiffe und Fahrzeuge'],name:['Museum of ships and vehicles','Museum der Schiffe und Fahrzeuge'],text:['Ships, aircraft, trains, cars, tanks and soldiers, each a model to turn.','Schiffe, Flugzeuge, Züge, Autos, Panzer und Soldaten, alle als Modelle zum Drehen.'],
    more:[[['Aircraft','Flugzeuge'],links.ships+'?part=planes'],[['Trains','Züge'],links.ships+'?part=trains'],[['Cars','Autos'],links.ships+'?part=cars'],[['Tanks','Panzer'],links.ships+'?type=tank'],[['Soldiers','Soldaten'],links.ships+'?part=units'],[['Gallery','Galerie'],links.ships+'?view=gallery']]},
  {id:'orders',to:links.orders+'&orders=cards',image:'start/orders.webp',short:['Monks and nuns','Mönche und Nonnen'],name:['Museum of monks and nuns','Museum der Mönche und Nonnen'],text:['Monks and nuns of 99 orders in 14 halls, their monasteries from above and their day by the hour.','Mönche und Nonnen von 99 Orden in 14 Sälen, ihre Klöster von oben und ihr Tag Stunde für Stunde.'],
    more:[[['Monasteries','Klöster'],links.orders+'&orders=houses'],[['Daily life','Alltag'],links.orders+'&orders=day'],[['On the map','Auf der Karte'],links.orders]]},
  {id:'maps',to:links.maps+'?all',image:'start/maps.webp',short:['Old maps','Alte Karten'],name:['Museum of old maps','Museum der alten Karten'],text:['Old maps framed in halls by landscape, age or maker, each to lay over the terrain in 3D.','Alte Karten gerahmt in Sälen nach Landschaft, Alter oder Verfasser, alle zum Auflegen auf das Gelände in 3D.'],
    more:[[['Regional maps in 3D','Regionale Karten in 3D'],links.maps],[['New York, then and now','New York damals und heute'],links.maps+'?region=newyork']]}
]
