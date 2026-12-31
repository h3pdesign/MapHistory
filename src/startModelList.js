// The models in the header of the start page, only those with fine details. Each needs its picture in public/start/models:
//   node scripts/start-model-pictures.mjs
// id for src/startModels.js, address, name, year.
const register=id=>'#ships?ship='+id,invention=key=>'#history?inventions='+encodeURIComponent(key)
export const startModels=[
  ['rail-jupiter',register('rail-jupiter'),['Jupiter'],1868],
  ['ship-vasa',register('vasa'),['Vasa'],1628],
  ['car-bugatti35',register('car-bugatti35'),['Bugatti Type 35','Bugatti Typ 35'],1924],
  ['difference',invention("1822 Babbage's difference engine"),['Babbage’s difference engine','Babbages Differenzmaschine'],1832],
  ['air-dreidecker',register('air-dreidecker'),['Fokker Dr.I'],1917],
  ['rail-adler',register('rail-adler'),['Adler'],1835],
  ['ship-endeavour',register('endeavour'),['HMS Endeavour'],1768],
  ['car-ssk',register('car-ssk'),['Mercedes-Benz SSK'],1928],
  ['enigma',invention('1918 Enigma cipher machine'),['Enigma'],1930],
  ['rail-stirling',register('rail-stirling'),['Stirling Single'],1870],
  ['ship-santamaria',register('santamaria'),['Santa María'],1492],
  ['car-gto250',register('car-gto250'),['Ferrari 250 GTO'],1962],
  ['jacquard',invention("1804 Jacquard's punched-card loom"),['Jacquard’s loom','Jacquards Webstuhl'],1804],
  ['air-camel',register('air-camel'),['Sopwith Camel'],1917]
]
