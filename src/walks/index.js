// The places one can walk through. A new one needs a line here, one in worker.js, its model and its tour. level and why are for src/certainty.js.
export const walks=[
  {id:'uboat',name:['U-boat type VII C','U-Boot Typ VII C'],when:['Atlantic, 1941','Atlantik, 1941'],tour:()=>import('./uboatTour.js'),
    text:['From the bridge down the tower hatch, through the control room to the torpedoes, the bunks and the engines.','Von der Brücke durch das Turmluk hinab, durch die Zentrale zu den Torpedos, den Kojen und den Maschinen.'],
    level:'measured',why:['Hull, rooms, bulkheads, bunks and engines were measured on the general plan of U 570, which the British captured in 1941. Pipes, paint, woodwork and small fittings follow photographs of such boats and are placed freely.','Rumpf, Räume, Schotten, Kojen und Maschinen sind auf dem Generalplan von U 570 gemessen, das die Briten 1941 erbeuteten. Rohre, Anstrich, Holz und kleine Geräte folgen Fotos solcher Boote und sind frei verteilt.'],
    more:['Museum of the World Wars','Museum der Weltkriege','#worldwars']}
]
