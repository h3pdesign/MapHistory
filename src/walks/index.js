// The places one can walk through. A new one needs a line here, one in worker.js, its model and its tour. level and why are for src/certainty.js.
export const walks=[
  {id:'uboat',name:['U-boat type VII C','U-Boot Typ VII C'],when:['Atlantic, 1941','Atlantik, 1941'],tour:()=>import('./uboatTour.js'),
    text:['From the bridge down the tower hatch, through the control room to the torpedoes, the bunks and the engines.','Von der Brücke durch das Turmluk hinab, durch die Zentrale zu den Torpedos, den Kojen und den Maschinen.'],
    level:'measured',why:['Hull, rooms, bulkheads, bunks and engines were measured on the general plan of U 570, which the British captured in 1941. Pipes, paint, woodwork and small fittings follow photographs of such boats and are placed freely.','Rumpf, Räume, Schotten, Kojen und Maschinen sind auf dem Generalplan von U 570 gemessen, das die Briten 1941 erbeuteten. Rohre, Anstrich, Holz und kleine Geräte folgen Fotos solcher Boote und sind frei verteilt.'],
    more:['Museum of the World Wars','Museum der Weltkriege','#worldwars']},
  {id:'titanic',name:['Titanic','Titanic'],when:['North Atlantic, night of 14 April 1912','Nordatlantik, Nacht des 14. April 1912'],tour:()=>import('./titanicTour.js'),
    text:['Down the Grand Staircase from the lifeboats to the dining saloon, to the wheel on the bridge and the furnaces far below.','Über die Große Treppe von den Rettungsbooten hinab zum Speisesaal, ans Ruder auf der Brücke und zu den Feuern tief unten.'],
    level:'measured',why:['Rooms, walls, stairs, boats, funnels and boilers lie where the deck plans of The Shipbuilder (June 1911) show them. Panelling, furniture and lamps are reconstructed from photographs, most of them of her sister ship Olympic. Carvings and paintings are simplified.','Räume, Wände, Treppen, Boote, Schornsteine und Kessel liegen, wo die Deckpläne des Shipbuilder (Juni 1911) sie zeigen. Täfelung, Möbel und Lampen sind nach Fotos rekonstruiert, die meist das Schwesterschiff Olympic zeigen. Schnitzereien und Gemälde sind vereinfacht.'],
    more:['The ship cut open','Das Schiff im Schnitt','#ships?special=titanic']}
]
