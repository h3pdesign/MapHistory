// The names in public/expeditions/index-N.json are English. German names stand here only where a word differs.
const german={
  eudoxus:'Eudoxos von Kyzikos','roman-juba':'Männer König Jubas II.','roman-jutland':'Flotte des Tiberius','roman-taprobane':'Ein Freigelassener des Annius Plocamus · Rachias',
  'roman-muziris':'Kaufleute aus dem römischen Ägypten · Hippalos','roman-nile':'Zwei Zenturionen Neros','roman-agricola':'Flotte des Gnaeus Iulius Agricola','roman-seres':'Beauftragte des Maes Titianus',
  'roman-china':'Gesandte des „Andun“','roman-theophilus':'Theophilos der Inder','viking-ottar':'Ottar von Hålogaland (Ohthere)','viking-volga':'Schwedische und Rus-Händler',
  'viking-greeks':'Waräger und Rus-Händler','viking-erik':'Erik der Rote','viking-cnut':'Knut · Erik von Lade · Thorkell','viking-ingvar':'Ingvar der Weitgereiste',
  tudela:'Benjamin von Tudela',carpini:'Johannes de Plano Carpini · Benedikt von Polen',rubruck:'Wilhelm von Rubruk · Bartholomäus von Cremona',odoric:'Odorich von Pordenone · Jakob von Irland',
  jenkinson:'Anthony Jenkinson · Richard und Robert Johnson',gois:'Bento de Góis · Isaak der Armenier',thompson:'David Thompson · Charlotte Small · Charles der Irokese',
  stanley:'Henry Morton Stanley · Frank und Edward Pocock · Kalulu',cagni:'Umberto Cagni · Luigi Amedeo von Savoyen',bell:'Gertrude Bell · Fattuh aus Aleppo','kon-tiki':'Thor Heyerdahl · Erik Hesselberg · Mannschaft'
}
/** Who travelled, in the language shown. row is a journey of public/expeditions/index-N.json. */
export const travellers=(row,language)=>language==='de'&&german[row.id]||row.people
