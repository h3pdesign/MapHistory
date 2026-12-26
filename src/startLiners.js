// Liners in their section on the start page: id in the ships register, name, first year of service. Their pictures are those of
// the register. The cover public/start/liners.webp shows five models side by side at one scale.
export const startLiners=[
  ['titanic','Titanic',1912],['queen-mary-1936','Queen Mary',1936],['normandie','Normandie',1935],['lusitania','Lusitania',1907],['great-eastern','Great Eastern',1860],['bremen-1929','Bremen',1929],['mauretania','Mauretania',1907],
  ['united-states-1952','United States',1952],['andrea-doria','Andrea Doria',1953],['rex','Rex',1932],['imperator','Imperator',1913],['ile-de-france','Île de France',1927],['cap-arcona','Cap Arcona',1927],['hikawa-maru','Hikawa Maru',1930],
  ['great-western','Great Western',1838],['france','France',1962],['queen-elizabeth-2','Queen Elizabeth 2',1969],['queen-mary-2','Queen Mary 2',2004]
]
export const linerPicture=id=>'ships/models/'+(id==='titanic'?id:'liner-'+id)+'.webp'
