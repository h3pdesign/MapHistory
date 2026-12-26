// Models in the section of the register on the start page: id in the register, picture, name, year or years.
// Ships, aircraft, soldiers, tanks and guns take turns. The cover public/start/register.webp shows some of them.
const land=id=>'army/models/'+id
export const startRegister=[
  ['tiger1',land('tiger1'),['Tiger I'],[1942]],['legionary',land('legionary'),['Roman legionary','Römischer Legionär'],[43,117]],['air-spirit','aviation/planes/spirit',['Spirit of St. Louis'],[1927]],['santamaria','ships/models/santamaria',['Santa María'],[1492]],['old-guard',land('old-guard'),['Old Guard','Alte Garde'],[1804,1815]],
  ['fr-12',land('fr-12'),['French 12-pounder','Französischer 12-Pfünder'],[1765]],['air-lz127','zeppelins/ships/lz127',['Graf Zeppelin'],[1928]],['hoplite-sparta',land('hoplite-sparta'),['Spartan hoplite','Spartanischer Hoplit'],[-418]],['t34',land('t34'),['T-34/76'],[1941]],['fram','ships/models/fram',['Fram'],[1898]],
  ['zieten',land('zieten'),['Zieten hussar','Zieten-Husar'],[1756,1763]],['mark1',land('mark1'),['Mark I'],[1916]],['air-zero','models/plane-zero',['Mitsubishi Zero'],[1940]],['phalangite',land('phalangite'),['Macedonian phalanx','Makedonische Phalanx'],[-334,-323]],['yamato','ships/models/yamato-japan',['Yamato'],[1944]],
  ['cuirassier',land('cuirassier'),['French cuirassier','Französischer Kürassier'],[1804,1815]],['sherman',land('sherman'),['M4 Sherman'],[1942]],['air-b17','bombing/planes/b17',['Boeing B-17'],[1942]],['trireme','ships/models/trireme',['Greek war galley','Griechische Kriegsgaleere'],[-325]],['highlander',land('highlander'),['Highlander'],[1756,1763]],
  ['poilu',land('poilu'),['French poilu','Französischer Poilu'],[1916,1918]],['gb-9',land('gb-9'),['British 9-pounder','Britischer 9-Pfünder'],[1805]],['red-army',land('red-army'),['Red Army rifleman','Rotarmist'],[1943,1945]],['monitor','ships/models/monitor-union',['Monitor'],[1862]]
]
