// The short label of a place such as "Zittau · Town Hall": close up the part within the town, else the town. Where the
// second part is only the name of today, as in "Marienburg · Malbork", the older name stays.
const today=new Set('Olsztyn|Góra Świętej Anny|Braniewo|Wrocław|Wąbrzeźno|Dzierzgoń|Krosno Odrzańskie|Konary|Gdańsk|Elbląg|Frombork|Zielona Góra|Gusev|Gussew|Ławice|Dobromierz|Kaliningrad|Chorzów|Kostrzyn|Gorzów|Legnica|Malbork|Kwidzyn|Klaipėda|Morąg|Małujowice|Mysłowice|Oliwa|Pieszyce|Baltiysk|Baltijsk|Poznań|Melnikovo|Melnikowo|Świdwin|Szczecin|Grunwald|Toruń|Znamensk|Snamensk|Podbrzezie Dolne'.split('|'))
export function placeLabel(name,near=true){
  const parts=name.split(' · '),last=parts.at(-1)
  return near&&!today.has(last)&&!/^(now|heute) /.test(last)?last:parts[0]
}
