// Which 3D model stands for which invention, for the museum of inventions (src/inventionGallery.js). Keys are year and English
// title of the event. A model is loaded only when its page is opened. src/halls.test.js checks that events and pictures exist.
const ship=id=>'#ships?ship='+id
// Vehicles, aircraft, ships and guns have the buttons of the register on their stage, for engine, flight and guns (src/modelTools.js). tools is their id there.
const car=id=>({picture:`./cars/${id}.webp`,link:ship('car-'+id),used:true,tools:'car-'+id,build:async()=>(await (await import('./cars/build.js')).carOf('car-'+id)).build()})
const train=id=>({picture:`./trains/${id}.webp`,link:ship('rail-'+id),used:true,tools:'rail-'+id,build:async()=>(await import('./trains/build.js')).buildTrain('rail-'+id)})
const land=id=>({picture:`./army/models/${id}.webp`,link:ship(id),used:true,tools:id,build:async()=>(await import('./land/build.js')).buildLand(id)})
const plane=id=>({picture:`./aviation/planes/${id}.webp`,link:'#history?area=ă&aviation='+id,used:true,tools:'air-'+id,build:async()=>(await import('./earlyPlaneModel.js')).buildEarlyPlane(id)})
const airship=id=>({picture:`./zeppelins/ships/${id}.webp`,link:'#zeppelins?ship='+id,used:true,tools:'air-'+id,build:async()=>(await import('./airships.js')).buildAirship(id)})
// Ships lie on the stand of the register, which knows their measures from public/ships/details.json.
const boat=(id,picture)=>({picture:`./ships/models/${picture}.webp`,link:ship(id),used:true,tools:id,ship:id})
const own=id=>({picture:`./inventions/models/${id}.webp`,own:id,build:async()=>(await import('./inventions/index.js')).buildInvention(id)})
// A machine that can be used, see src/inventions/use.js
const used=id=>({...own(id),used:true})

export const exhibits={
  // Made for this museum, see src/inventions
  '1450 Gutenberg’s printing workshop':used('press'),
  '1764 Spinning jenny':used('jenny'),
  '1800 Volta describes the electric battery':used('pile'),
  '1844 Morse telegraph line':used('morse'),
  '1868 Sholes typewriter':used('typewriter'),
  "1876 Bell's telephone":used('telephone'),
  // Leonardo's machines, each with a sheet in src/inventions/leonardoSheets.js
  '1478 Leonardo’s self-moving cart':used('leo-cart'),
  '1480 Leonardo’s hoist with a lever':used('leo-hoist'),
  '1480 Leonardo’s file-cutting machine':used('leo-files'),
  '1481 Leonardo’s fan of guns':used('leo-guns'),
  '1481 Leonardo’s paddle boat':used('leo-paddles'),
  '1483 Leonardo’s bridge of interlocked logs':used('leo-logs'),
  '1485 Leonardo’s armoured car':used('leo-tank'),
  '1487 Leonardo’s swing bridge':used('leo-swing'),
  '1488 Leonardo’s aerial screw':used('leo-screw'),
  '1489 Leonardo’s flapping wings':used('leo-wings'),
  '1490 Leonardo’s giant crossbow':used('leo-crossbow'),
  '1493 Leonardo’s ball bearing':used('leo-bearing'),
  "1495 Leonardo's parachute":used('leo-parachute'),
  '1495 Leonardo’s mechanical knight':used('leo-knight'),
  '1495 Leonardo’s spinning flyer':used('leo-spindle'),
  '1497 Leonardo’s mitre gates for a canal lock':used('leo-lock'),
  '1500 Leonardo’s device to measure the air':used('leo-weather'),
  '1502 Leonardo’s bridge over the Golden Horn':used('leo-arch'),
  '1503 Leonardo’s digging machine':used('leo-digger'),
  '1503 Leonardo’s odometer':used('leo-odometer'),
  '1508 Leonardo’s breathing tube for divers':used('leo-diver'),
  '1515 Leonardo’s mechanical lion':used('leo-lion'),
  '1877 Phonograph':used('phonograph'),
  "1879 Edison's light bulb":used('bulb'),
  '1590 Compound microscope':used('microscope'),
  '1608 Telescope patent application in the Netherlands':used('telescope'),
  '1668 Reflecting telescope':used('reflector'),
  '1428 Ulugh Beg’s observatory':used('fakhri'),
  '1745 Leyden jar':used('jar'),
  '1783 Montgolfier balloon flights':used('balloon'),
  "1804 Jacquard's punched-card loom":used('jacquard'),
  '1839 Daguerreotype announced':used('camera'),
  '1885 Rover safety bicycle':used('bicycle'),
  '1887 Gramophone and disc record':used('gramophone'),
  '1918 Enigma cipher machine':used('enigma'),
  '60 Hero’s steam sphere':used('sphere'),
  '1757 Marine sextant':used('sextant'),
  "1761 Harrison's marine chronometer tested":used('chronometer'),
  '1794 Cotton gin':used('gin'),
  '1870 Ariel high bicycle':used('highwheel'),
  '1895 Röntgen discovers X-rays':used('xray'),
  "1895 Marconi's wireless telegraphy":used('marconi'),
  "1926 Baird's television":used('baird'),
  // Computers
  '1592 Cheng Dawei teaches the abacus':used('abacus'),
  "1642 Pascal's calculating machine":used('pascaline'),
  "1822 Babbage's difference engine":used('difference'),
  '1889 Punched card tabulator':used('tabulator'),
  '1941 Zuse Z3':used('z3'),
  "1940 Turing's Bombe":used('bombe'),
  '1943 Colossus':used('colossus'),
  '1946 ENIAC':used('eniac'),
  '1948 The Manchester Baby runs a program from memory':used('baby'),
  '1947 Transistor':used('transistor'),
  '1969 The Apollo Guidance Computer lands on the Moon':used('agc'),
  '1971 Microprocessor':used('i4004'),
  '1975 Altair 8800':used('altair'),
  '1976 Apple computer':used('apple1'),
  // Models of other sections
  '1886 Benz presents a motor car':car('benz'),
  '1908 Ford Model T':car('modelt'),
  '1825 Stockton and Darlington Railway opens':train('locomotion'),
  "1879 Siemens's electric railway":train('siemens'),
  "1891 Lilienthal's gliding flights":plane('lilienthal'),
  "1903 Wright brothers' powered flight":plane('wright'),
  "1906 Santos-Dumont's 14-bis":plane('bis14'),
  '1909 Blériot flies across the Channel':plane('bleriot'),
  '1910 Etrich Taube':plane('taube'),
  '1911 Curtiss seaplane':plane('triad'),
  '1913 Four-engined aircraft':plane('muromets'),
  '1919 Junkers F 13 airliner':plane('f13'),
  '1935 Douglas DC-3':plane('dc3'),
  '1900 First Zeppelin airship':airship('lz1'),
  '1775 Turtle submarine':boat('turtle','turtle76'),
  "1807 Fulton's steamboat":boat('clermont','liner-clermont'),
  '1838 Great Western crosses the Atlantic':boat('great-western','liner-great-western'),
  '1851 Brandtaucher submarine':boat('brandtaucher','brandtaucher-holstein'),
  '1897 Turbinia at Spithead':boat('turbinia','liner-turbinia'),
  '1897 Holland submarine':boat('holland','holland1900-usa'),
  '1906 HMS Dreadnought':boat('dreadnought','dreadnought-white'),
  '-399 Catapults are developed at Syracuse':land('gr-gastraphetes'),
  '-225 A catapult that loads itself':land('gr-polybolos'),
  '1805 Congreve rocket':land('ro-congreve'),
  '1855 Armstrong gun':land('gb-armstrong'),
  '1862 Gatling gun':land('us-gatling'),
  '1866 Whitehead torpedo':land('to-whitehead'),
  '1916 Tanks go into battle for the first time':land('mark1'),
  '1942 A4 rocket reaches space':land('ro-v2'),
  '1944 Flying bombs on London':land('ro-v1')
}
