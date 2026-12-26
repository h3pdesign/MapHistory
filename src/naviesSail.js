// Every ship of 50 guns and more that the navies lost in the Seven Years' War and in the Napoleonic Wars, and the figures for
// both wars. docs/ships.md tells what counts and where it comes from. One ship in each line:
// navy, guns, name | date | cause, who took or destroyed it | place or attacker in English | in German | German name
// Causes: p taken, k handed over by treaty, b burnt or destroyed, g sunk in battle, w wrecked, f foundered, x fire by accident.
const seven=`
uk 64 Mars|1755-06|w -|Aground at Halifax|Bei Halifax gestrandet
uk 60 Warwick|1756-03-11|p fr|Off Martinique|Vor Martinique
uk 50 Greenwich|1757-03-18|p fr|West Indies|Westindien
uk 60 Tilbury|1757-09-24|w -|Hurricane off Louisbourg|Orkan vor Louisbourg
uk 74 Invincible|1758-02-19|w -|Aground near St Helens, Isle of Wight|Bei St Helens gestrandet, Isle of Wight
uk 90 Prince George|1758-04-13|x -|Burnt at sea on the way to Gibraltar, 485 dead|Auf dem Weg nach Gibraltar verbrannt, 485 Tote
uk 50 Lichfield|1758-11-29|w -|Aground on the coast of Morocco, 130 dead|An der Küste Marokkos gestrandet, 130 Tote
uk 74 Resolution|1759-11-20|w -|Aground in Quiberon Bay during the battle|Während der Schlacht in der Bucht von Quiberon gestrandet
uk 64 Essex|1759-11-21|w -|Aground in Quiberon Bay after the battle|Nach der Schlacht in der Bucht von Quiberon gestrandet
uk 90 Ramillies|1760-02-15|w -|On the rocks at Bolt Head, Devon|Am Bolt Head zerschellt, Devon
uk 50 Harwich|1760-10-04|w -|Aground on the Isle of Pines, Cuba|Vor der Isla de Pinos gestrandet, Kuba
uk 70 Conqueror|1760-10|w -|Aground at Plymouth|Bei Plymouth gestrandet
uk 56 Cumberland|1760-11-02|f -|Near Goa|Bei Goa
uk 50 Newcastle|1761-01-01|w -|Hurricane off Pondicherry|Orkan vor Pondichéry
uk 64 Duc d’Aquitaine|1761-01-01|f -|Hurricane off Pondicherry, most of the crew lost|Orkan vor Pondichéry, die meisten der Besatzung tot
uk 60 Sunderland|1761-01-01|f -|Hurricane off Pondicherry, most of the crew lost|Orkan vor Pondichéry, die meisten der Besatzung tot
uk 64 Raisonnable|1762-02|w -|Aground at Martinique|Bei Martinique gestrandet
uk 70 Marlborough|1762-11-29|f -|On the way home from Havana|Auf der Heimfahrt von Havanna
uk 70 Temple|1762-12-18|f -|On the way home from Havana|Auf der Heimfahrt von Havanna
uk 60 San Genaro|1763-01|w -|Aground in the Downs|Vor Deal gestrandet
fr 64 Alcide|1755-06-08|p uk|Off Newfoundland, before war was declared|Vor Neufundland, noch vor der Kriegserklärung
fr 64 Lys|1755-06-08|p uk|Off Newfoundland, before war was declared|Vor Neufundland, noch vor der Kriegserklärung
fr 74 Espérance|1755-11-13|p uk|On the way home from Louisbourg|Auf der Heimfahrt von Louisbourg
fr 50 Arc-en-Ciel|1756-07-12|p uk|Taken by Lichfield and Norwich|Von Lichfield und Norwich erobert
fr 50 Aquilon|1757-05-14|b uk|Driven ashore by the Antelope|Von der Antelope auf Strand getrieben
fr 50 Duc d’Aquitaine|1757-05-30|p uk|Taken by Eagle and Medway|Von Eagle und Medway erobert
fr 50 Alcyon|1757-11-23|g uk|Sunk by Hussar and Dolphin|Von Hussar und Dolphin versenkt
fr 80 Foudroyant|1758-02-28|p uk|Off Cartagena, by the Monmouth|Vor Cartagena, von der Monmouth
fr 64 Orphée|1758-02-28|p uk|Off Cartagena, by Revenge and Berwick|Vor Cartagena, von Revenge und Berwick
fr 58 Bien-Aimé|1758-04-30|w -|East Indies|Ostindien
fr 64 Raisonnable|1758-05-29|p uk|Taken by Dorsetshire and Achilles|Von Dorsetshire und Achilles erobert
fr 50 Apollon|1758-06-28|g uk|Sunk by the French to close the harbour of Louisbourg|Von den Franzosen versenkt, um den Hafen von Louisbourg zu sperren
fr 74 Entreprenant|1758-07-21|b uk|Set alight by British shells at Louisbourg|Bei Louisbourg durch britische Granaten in Brand geraten
fr 64 Capricieux|1758-07-21|b uk|Louisbourg|Louisbourg
fr 64 Célèbre|1758-07-21|b uk|Louisbourg|Louisbourg
fr 74 Prudent|1758-07-25|b uk|Louisbourg, by British boats at night|Louisbourg, nachts durch britische Boote
fr 64 Bienfaisant|1758-07-25|p uk|Louisbourg, by British boats at night|Louisbourg, nachts durch britische Boote
fr 64 Belliqueux|1758-11|p uk|Bristol Channel, by the Antelope|Bristolkanal, von der Antelope
fr 64 Opiniâtre|1758-12|w -|Near Brest|Bei Brest
fr 50 Greenwich|1758-12|w -|Near Brest|Bei Brest
fr 60 Duc de Chartres|1759-03-27|p uk|Taken by the Windsor|Von der Windsor erobert
fr 80 Océan|1759-08-18|b uk|Lagos, Portugal|Lagos, Portugal
fr 74 Redoutable|1759-08-18|b uk|Lagos, Portugal|Lagos, Portugal
fr 74 Téméraire|1759-08-18|p uk|Lagos, Portugal|Lagos, Portugal
fr 74 Centaure|1759-08-18|p uk|Lagos, Portugal|Lagos, Portugal
fr 64 Modeste|1759-08-18|p uk|Lagos, Portugal|Lagos, Portugal
fr 80 Formidable|1759-11-20|p uk|Quiberon Bay|Bucht von Quiberon
fr 74 Thésée|1759-11-20|g uk|Quiberon Bay|Bucht von Quiberon
fr 70 Superbe|1759-11-20|g uk|Quiberon Bay|Bucht von Quiberon
fr 80 Soleil Royal|1759-11-21|b uk|Quiberon Bay, aground and burnt|Bucht von Quiberon, gestrandet und verbrannt
fr 74 Héros|1759-11-21|b uk|Quiberon Bay, aground and burnt|Bucht von Quiberon, gestrandet und verbrannt
fr 70 Juste|1759-11-21|w uk|Damaged in Quiberon Bay, wrecked off the Loire|In der Bucht von Quiberon beschädigt, vor der Loire gestrandet
fr 64 Inflexible|1759-11|w uk|Damaged in Quiberon Bay, lost in the Vilaine|In der Bucht von Quiberon beschädigt, in der Vilaine verloren
fr 60 Léopard|1759|b uk|Burnt at Quebec|Bei Quebec verbrannt
fr 60 Warwick|1761-01-24|p uk|Taken by the Minerva|Von der Minerva erobert
fr 50 Oriflamme|1761-04-01|p uk|Taken by the Isis|Von der Isis erobert
fr 64 Bertin|1761-04-03|p uk|Taken by Hero and Venus|Von Hero und Venus erobert
fr 64 Sainte-Anne|1761-06-05|p uk|Off Haiti|Vor Haiti
fr 64 Achille|1761-07-17|p uk|Off Cádiz, by the Thunderer|Vor Cádiz, von der Thunderer
fr 74 Courageux|1761-08-13|p uk|Off Vigo, by the Bellona|Vor Vigo, von der Bellona
fr 64 Dragon|1762|w -|Cap-Français, Haiti|Cap-Français, Haiti
fr 50 Aigle|1758|w -|Strait of Belle Isle|Belle-Isle-Straße
es 70 Neptuno|1762-06|g uk|Sunk by the Spaniards to close the harbour of Havana|Von den Spaniern versenkt, um den Hafen von Havanna zu sperren
es 64 Asia|1762-06|g uk|Sunk by the Spaniards to close the harbour of Havana|Von den Spaniern versenkt, um den Hafen von Havanna zu sperren
es 60 Europa|1762-06|g uk|Sunk by the Spaniards to close the harbour of Havana|Von den Spaniern versenkt, um den Hafen von Havanna zu sperren
es 70 Tigre|1762-08-13|p uk|Havana|Havanna
es 70 Reina|1762-08-13|p uk|Havana|Havanna
es 70 Soberano|1762-08-13|p uk|Havana|Havanna
es 70 Infante|1762-08-13|p uk|Havana|Havanna
es 70 Aquilón|1762-08-13|p uk|Havana|Havanna
es 60 América|1762-08-13|p uk|Havana|Havanna
es 60 Conquistador|1762-08-13|p uk|Havana|Havanna
es 60 San Genaro|1762-08-13|p uk|Havana|Havanna
es 60 San Antonio|1762-08-13|p uk|Havana|Havanna
ru 66 Moskva|1758-09|w -|Near Libau|Bei Libau|Moskwa
ru 54 Ship without a name in the source|1758-09|w -|Baltic Sea|Ostsee|Schiff, in der Quelle ohne Namen
ru 66 Lesnoi|1759|w -|Baltic Sea|Ostsee|Lesnoj
ru 66 Astrakhan|1761|w -|Baltic Sea|Ostsee|Astrachan`
const napoleon=`
uk 64 York|1804-01|f -|North Sea, all lost|Nordsee, alle tot
uk 74 Magnificent|1804-03-25|w -|On a rock near Brest|Auf einem Felsen bei Brest
uk 74 Venerable|1804-11-24|w -|Torbay|Torbay
uk 50 Romney|1804-11-19|w -|Off Texel|Vor Texel
uk 50 Calcutta|1805-09-26|p fr|West of the Scilly Isles, by Allemand’s squadron|Westlich der Scilly-Inseln, von Allemands Geschwader
uk 74 Brave|1806-04-12|f -|Near the Azores|Bei den Azoren
uk 64 Athenien|1806-10-27|w -|West of Sicily, about 400 dead|Westlich von Sizilien, etwa 400 Tote
uk 74 Blenheim|1807-02-02|f -|Indian Ocean, all lost|Indischer Ozean, alle tot
uk 74 Ajax|1807-02-14|x -|Off Tenedos|Vor Tenedos
uk 50 Jupiter|1808-12|w -|Bay of Vigo|Bucht von Vigo
uk 64 Agamemnon|1809-06-20|w -|Río de la Plata|Río de la Plata
uk 74 Minotaur|1810-12-22|w -|Off Texel, about 360 dead|Vor Texel, etwa 360 Tote
uk 98 St George|1811-12-24|w -|West coast of Jutland, about 850 dead|Westküste Jütlands, etwa 850 Tote
uk 74 Defence|1811-12-24|w -|West coast of Jutland, all but six dead|Westküste Jütlands, bis auf sechs alle tot
uk 74 Hero|1811-12-25|w -|Haak Sands off Texel|Haaksgronden vor Texel
uk 74 Captain|1813-03-22|x -|Plymouth|Plymouth
uk 50 Leopard|1814-06-28|w -|Anticosti, Gulf of Saint Lawrence|Anticosti, Sankt-Lorenz-Golf
fr 74 Duquesne|1803-07-25|p uk|Off Saint-Domingue|Vor Saint-Domingue
fr 80 Bucentaure|1805-10-21|p uk|Trafalgar, flagship of Villeneuve, wrecked after the battle|Trafalgar, Flaggschiff Villeneuves, nach der Schlacht gestrandet
fr 74 Swiftsure|1805-10-21|p uk|Trafalgar|Trafalgar
fr 74 Achille|1805-10-21|b uk|Trafalgar, blew up|Trafalgar, explodiert
fr 74 Fougueux|1805-10-21|p uk|Trafalgar|Trafalgar
fr 74 Aigle|1805-10-21|p uk|Trafalgar|Trafalgar
fr 74 Intrépide|1805-10-21|p uk|Trafalgar|Trafalgar
fr 74 Redoutable|1805-10-21|p uk|Trafalgar|Trafalgar
fr 74 Berwick|1805-10-21|p uk|Trafalgar|Trafalgar
fr 80 Indomptable|1805-10-24|w uk|Off Rota, in the storm after Trafalgar|Vor Rota, im Sturm nach Trafalgar
fr 80 Formidable|1805-11-04|p uk|Cape Ortegal|Kap Ortegal
fr 74 Duguay-Trouin|1805-11-04|p uk|Cape Ortegal|Kap Ortegal
fr 74 Mont-Blanc|1805-11-04|p uk|Cape Ortegal|Kap Ortegal
fr 74 Scipion|1805-11-04|p uk|Cape Ortegal|Kap Ortegal
fr 120 Impérial|1806-02-06|b uk|San Domingo|Santo Domingo
fr 80 Alexandre|1806-02-06|p uk|San Domingo|Santo Domingo
fr 74 Jupiter|1806-02-06|p uk|San Domingo|Santo Domingo
fr 74 Brave|1806-02-06|p uk|San Domingo|Santo Domingo
fr 74 Diomède|1806-02-06|b uk|San Domingo|Santo Domingo
fr 74 Marengo|1806-03-13|p uk|Atlantic, on the way home from India|Atlantik, auf der Heimfahrt aus Indien
fr 74 Impétueux|1806-09-14|b uk|Near Cape Henry, Virginia|Bei Cape Henry, Virginia
fr 74 Atlas|1808-06|p es|Vigo|Vigo
fr 80 Neptune|1808-06-14|p es|Cádiz, after the Spanish rising|Cádiz, nach dem spanischen Aufstand
fr 74 Algésiras|1808-06-14|p es|Cádiz, after the Spanish rising|Cádiz, nach dem spanischen Aufstand
fr 74 Pluton|1808-06-14|p es|Cádiz, after the Spanish rising|Cádiz, nach dem spanischen Aufstand
fr 74 Héros|1808-06-14|p es|Cádiz, after the Spanish rising|Cádiz, nach dem spanischen Aufstand
fr 74 Argonaute|1808-06-14|p es|Cádiz, after the Spanish rising|Cádiz, nach dem spanischen Aufstand
fr 74 Jean Bart|1809-02|w -|Basque Roads|Reede von Aix
fr 80 Ville de Varsovie|1809-04-12|b uk|Basque Roads|Reede von Aix
fr 74 Tonnerre|1809-04-12|b uk|Basque Roads|Reede von Aix
fr 74 Aquilon|1809-04-12|b uk|Basque Roads|Reede von Aix
fr 50 Calcutta|1809-04-12|b uk|Basque Roads|Reede von Aix
fr 74 Hautpoult|1809-04-17|p uk|Near Puerto Rico|Bei Puerto Rico
fr 80 Robuste|1809-10-26|b uk|Near Frontignan, aground and burnt|Bei Frontignan, gestrandet und verbrannt
fr 74 Lion|1809-10-26|b uk|Near Frontignan, aground and burnt|Bei Frontignan, gestrandet und verbrannt
fr 74 Rivoli|1812-02-22|p uk|Off Pirano, by the Victorious|Vor Piran, von der Victorious
fr 74 Régulus|1814-04-07|b uk|Gironde, burnt by the crew to escape capture|Gironde, vor der Eroberung von der Besatzung verbrannt
fr 74 Brillant|1814-04-18|p uk|Genoa|Genua
fr 74 Castiglione|1814-04|p ot|Venice, by Austria|Venedig, von Österreich
fr 74 Mont-Saint-Bernard|1814-04|p ot|Venice, by Austria|Venedig, von Österreich
fr 74 Duguesclin|1814-04|p ot|Venice, by Austria|Venedig, von Österreich
es 80 San Rafael|1805-07-22|p uk|Cape Finisterre|Kap Finisterre
es 74 Firme|1805-07-22|p uk|Cape Finisterre|Kap Finisterre
es 130 Santísima Trinidad|1805-10-21|p uk|Trafalgar, sank in the storm after the battle|Trafalgar, im Sturm nach der Schlacht gesunken
es 80 Argonauta|1805-10-21|p uk|Trafalgar, given up after the battle|Trafalgar, nach der Schlacht aufgegeben
es 74 Bahama|1805-10-21|p uk|Trafalgar|Trafalgar
es 74 San Juan Nepomuceno|1805-10-21|p uk|Trafalgar|Trafalgar
es 74 San Ildefonso|1805-10-21|p uk|Trafalgar|Trafalgar
es 74 Monarca|1805-10-21|p uk|Trafalgar, wrecked after the battle|Trafalgar, nach der Schlacht gestrandet
es 74 San Agustín|1805-10-21|p uk|Trafalgar, burnt after the battle|Trafalgar, nach der Schlacht verbrannt
es 80 Neptuno|1805-10-23|w uk|Taken at Trafalgar, retaken and wrecked|Bei Trafalgar erobert, zurückerobert und gestrandet
es 74 San Francisco de Asís|1805-10-23|w uk|Near Cádiz, in the storm after Trafalgar|Bei Cádiz, im Sturm nach Trafalgar
es 100 Rayo|1805-10-23|p uk|Near Cádiz, taken after Trafalgar and wrecked|Bei Cádiz, nach Trafalgar erobert und gestrandet
nl 68 Schrikverwekker|1806|w -|East Indies|Ostindien
nl 68 Bato|1806-01|b uk|Cape of Good Hope, burnt by the Dutch when the British landed|Kap der Guten Hoffnung, bei der britischen Landung von den Niederländern verbrannt
nl 68 Revolutie|1807-12|b uk|Gresik, Java|Gresik, Java
nl 68 Pluto|1807-12|b uk|Gresik, Java|Gresik, Java
dk 84 Christian VII|1807-09-07|p uk|Copenhagen|Kopenhagen
dk 80 Neptunus|1807-09-07|p uk|Copenhagen, stranded on Hven and burnt|Kopenhagen, vor Hven gestrandet und verbrannt
dk 80 Waldemar|1807-09-07|p uk|Copenhagen|Kopenhagen
dk 78 Norge|1807-09-07|p uk|Copenhagen|Kopenhagen
dk 76 Danmark|1807-09-07|p uk|Copenhagen|Kopenhagen
dk 74 Prinsesse Sophia Frederica|1807-09-07|p uk|Copenhagen|Kopenhagen
dk 74 Justitia|1807-09-07|p uk|Copenhagen|Kopenhagen
dk 74 Arveprins Frederik|1807-09-07|p uk|Copenhagen|Kopenhagen
dk 74 Kronprins Frederik|1807-09-07|p uk|Copenhagen|Kopenhagen
dk 74 Fyen|1807-09-07|p uk|Copenhagen|Kopenhagen
dk 74 Odin|1807-09-07|p uk|Copenhagen|Kopenhagen
dk 74 Tre Kroner|1807-09-07|p uk|Copenhagen|Kopenhagen
dk 74 Skjold|1807-09-07|p uk|Copenhagen|Kopenhagen
dk 74 Kronprinsesse Maria|1807-09-07|p uk|Copenhagen|Kopenhagen
dk 66 Prinsesse Caroline|1807-09-07|p uk|Copenhagen|Kopenhagen
dk 64 Seierherre|1807-09-07|p uk|Copenhagen|Kopenhagen
dk 64 Mars|1807-09|b uk|Copenhagen, destroyed as useless|Kopenhagen, als unbrauchbar zerstört
dk 60 Ditmarschen|1807-09|b uk|Copenhagen, destroyed as useless|Kopenhagen, als unbrauchbar zerstört
dk 68 Prins Christian Frederik|1808-03-22|b uk|Zealand Point|Seelands Odde
ru 74 Vsevolod|1808-08-26|b uk|Near Baltic Port, Estonia|Bei Baltischport, Estland|Wsewolod
ru 80 Rafail|1808-09-03|k uk|Lisbon|Lissabon
ru 74 Yaroslav|1808-09-03|k uk|Lisbon|Lissabon|Jaroslaw
ru 74 Sviataia Yelena|1808-09-03|k uk|Lisbon|Lissabon|Swjataja Jelena
ru 74 Selafail|1808-09-03|k uk|Lisbon|Lissabon
ru 74 Tverdyi|1808-09-03|k uk|Lisbon|Lissabon|Twerdyj
ru 74 Silnyi|1808-09-03|k uk|Lisbon, returned in 1813|Lissabon, 1813 zurückgegeben|Silnyj
ru 66 Retvizan|1808-09-03|k uk|Lisbon|Lissabon|Retwisan
ru 66 Moshchnyi|1808-09-03|k uk|Lisbon, returned in 1813|Lissabon, 1813 zurückgegeben|Moschtschnyj
ru 60 Skoryi|1808-09-03|k uk|Lisbon|Lissabon|Skoryj
ru 84 Sed-el-Bachr|1809|k fr|Trieste|Triest
ru 76 Uriil|1809|k fr|Trieste|Triest
ru 74 Moskva|1809|k fr|Trieste|Triest|Moskwa
ru 74 Sviatoi Petr|1809|k fr|Trieste|Triest|Swjatoj Pjotr
ot 64 Turkish ship, name not given|1807-02-19|b uk|Dardanelles|Dardanellen|Türkisches Schiff, ohne Namen
ot 84 Sedd al-Bahr (Turkey)|1807-07-02|p ru|Athos|Athos|Sedd ül-Bahr (Türkei)
ot 84 Bisharet (Turkey)|1807-07-03|b ru|Athos, burnt by the crew|Athos, von der Besatzung verbrannt|Bischaret (Türkei)
ot 84 Turkish ship of the line, name uncertain|1807-07|b ru|After Athos, burnt by the crew|Nach Athos, von der Besatzung verbrannt|Türkisches Linienschiff, Name unsicher`
const read=text=>text.trim().split('\n').map(line=>{
  const [head,date,end,en,de,german]=line.split('|'),[,navy,guns,name]=/^(\w\w) (\d+) (.+)$/.exec(head),[cause,by]=end.split(' ')
  return {navy,guns:+guns,kind:guns>=90?'d':guns>=60?'l':'h',name:[name,german||name],date,cause,by,place:[en,de]}
})
export const lostSail=[read(seven),read(napoleon)]
const kinds={d:['Three-decker','Dreidecker'],l:['Ship of the line','Linienschiff'],h:['50-gun ship','50-Kanonen-Schiff']}
const causes={p:['Taken','Erobert'],k:['Handed over by treaty','Vertraglich übergeben'],b:['Burnt or destroyed','Verbrannt oder zerstört'],g:['Sunk','Versenkt'],w:['Wrecked','Gestrandet'],f:['Foundered at sea','Auf See gesunken'],x:['Fire by accident','Brand durch Unfall']}
const classes=[['line',['Ships of the line','Linienschiffe'],'dl','l'],['fifty',['50-gun ships','50-Kanonen-Schiffe'],'h','h'],['frigate',['Frigates','Fregatten'],'','q']]
const groups=[['dl',['ship of the line','ships of the line'],['Linienschiff','Linienschiffe']],['h',['of 50 guns','of 50 guns'],['mit 50 Kanonen','mit 50 Kanonen']]]
// Ships of the line at the start and frigates lost. The other losses are counted from the list. null: no number at hand.
const fleet=(war,navy,strength,frigates,from)=>{
  const lost=kinds=>lostSail[war].filter(s=>s.navy===navy&&kinds.includes(s.kind)).length
  return {navy,strength:[strength,null,null],lost:[lost('dl'),lost('h'),frigates],from}
}
export const warsSail=[
  {id:'seven',years:'1755–1763',name:['Seven Years’ War','Siebenjähriger Krieg'],navies:['uk','fr','ru','se','es'],kinds,causes,classes,groups,map:'7',
    scene:[['uk','d'],['fr','l'],['es','l'],['ru','h'],['fr','q'],['uk','l']],
    hero:['Between 1755 and 1763 Britain broke the French fleet and took a dozen Spanish ships at Havana. Its own losses came almost all from storms and rocks: only two of its large ships fell to an enemy.','Zwischen 1755 und 1763 zerschlug Großbritannien die französische Flotte und nahm Spanien vor Havanna ein Dutzend Schiffe. Die eigenen Verluste kamen fast alle durch Sturm und Klippen: Nur zwei große Schiffe fielen einem Gegner in die Hände.'],
    fleets:[
      fleet(0,'uk',130,9,['mahan','clowes3']),
      fleet(0,'fr',63,39,['mahan','clowes3']),
      fleet(0,'ru',20,2,['anderson']),
      fleet(0,'se',26,0,['anderson']),
      fleet(0,'es',46,3,['mahan','clowes3'])
    ],
    fleetNote:['Ships of the line in 1756. Of the 63 French ships 45 were fit for sea. Spain entered the war only in 1762. Denmark, with 27 ships, stayed neutral. Frigates are ships of 24 guns and more, counted from the lists of losses. We have no comparable numbers of 50-gun ships and frigates at the start.','Linienschiffe im Jahr 1756. Von den 63 französischen waren 45 seetüchtig. Spanien trat erst 1762 in den Krieg ein. Dänemark mit 27 Schiffen blieb neutral. Fregatten sind Schiffe mit 24 und mehr Kanonen, gezählt aus den Verlustlisten. Für 50-Kanonen-Schiffe und Fregatten fehlen uns vergleichbare Zahlen zu Beginn.'],
    counts:['The list begins with the first shots of June 1755. It holds ships of 50 guns and more that were in service. Several French ones belonged to the East India Company. A ship that its own side sank or burnt because of the enemy counts for the enemy, and so does a ship damaged in battle and wrecked soon after. Two Spanish ships taken unfinished at Havana are left out. Sweden lost no large ship.','Die Liste beginnt mit den ersten Schüssen im Juni 1755. Sie enthält Schiffe mit 50 und mehr Kanonen, die im Dienst waren. Mehrere französische gehörten der Ostindienkompanie. Ein Schiff, das die eigene Seite wegen des Gegners versenkte oder verbrannte, zählt für den Gegner, ebenso ein in der Schlacht beschädigtes, das kurz darauf strandete. Zwei unfertige spanische Schiffe aus Havanna fehlen. Schweden verlor kein großes Schiff.'],
    from:['clowes3','anderson'],
    dead:[
      ['uk',1512,133708,false,['Of 184,893 men employed, 1,512 were killed in action or by accident. The second number is far larger and does not separate the sick who died from the men who ran away','Von 184.893 Mann fielen 1.512 oder verunglückten. Die zweite Zahl ist weit größer und trennt nicht zwischen an Krankheit Gestorbenen und Entlaufenen'],['clowes3'],['died of disease or missing, with deserters','an Krankheit gestorben oder vermisst, mit Deserteuren']],
      ['fr',2500,64373,true,['The dead are only those of Quiberon Bay, most of them drowned. In Brest typhus killed at least 4,000 sailors and townspeople in the winter of 1757/58. We found no total','Die Toten sind nur die von Quiberon, die meisten ertrunken. In Brest starben im Winter 1757/58 mindestens 4.000 Seeleute und Einwohner an Typhus. Eine Gesamtzahl fanden wir nicht'],['clowes3','guegan','morieux'],['held as prisoners in Britain','in britischer Gefangenschaft']]
    ],
    unknown:['We found no number for the dead of the Russian, Swedish and Spanish navies.','Für die Toten der russischen, schwedischen und spanischen Marine fanden wir keine Zahl.'],
    more:[
      ['fr',['British merchant ships taken by French privateers','Britische Handelsschiffe, von französischen Freibeutern erobert'],3312,null,['More than 2,500 from June 1756 to June 1760 and 812 in 1761. The months between are missing, so this is a minimum.','Über 2.500 von Juni 1756 bis Juni 1760 und 812 im Jahr 1761. Die Monate dazwischen fehlen, die Zahl ist also ein Minimum.'],'mahan'],
      ['uk',['French merchant ships lost, 1756 to 1760','Verlorene französische Handelsschiffe, 1756 bis 1760'],950,null,['France lost fewer ships because it had few left at sea.','Frankreich verlor weniger, weil es nur noch wenige Schiffe auf See hatte.'],'mahan'],
      ['uk',['French privateers taken by the British','Französische Freibeuter, von den Briten erobert'],240,null,['Up to 1761. French trade by sea had almost come to an end by then, while British trade grew.','Bis 1761. Der französische Seehandel war da fast zum Erliegen gekommen, der britische wuchs.'],'mahan']
    ],
    battles:[
      ['1755-06-08',['Alcide and Lys','Alcide und Lys'],'uk','fr',['Boscawen takes two French ships off Newfoundland, almost a year before war is declared.','Boscawen erobert zwei französische Schiffe vor Neufundland, fast ein Jahr vor der Kriegserklärung.']],
      ['1756-05-20',['Minorca','Menorca'],'fr','uk',['Byng fails to relieve the island. No ship is lost, but he is shot for it the next year.','Byng kann die Insel nicht entsetzen. Kein Schiff geht verloren, doch er wird dafür im nächsten Jahr erschossen.']],
      ['1758-02-28',['Cartagena','Cartagena'],'uk','fr',['At night the Monmouth of 64 guns takes the Foudroyant of 80.','Nachts erobert die Monmouth mit 64 Kanonen die Foudroyant mit 80.']],
      ['1758-07-26',['Louisbourg','Louisbourg'],'uk','fr',['The fortress surrenders. Five large ships are burnt or sunk in its harbour, one is taken.','Die Festung ergibt sich. In ihrem Hafen sind fünf große Schiffe verbrannt oder versenkt, eins ist erobert.']],
      ['1759-08-18',['Lagos','Lagos'],'uk','fr',['Boscawen chases the fleet from Toulon and takes or destroys five ships.','Boscawen verfolgt die Flotte aus Toulon und erobert oder zerstört fünf Schiffe.']],
      ['1759-09-10',['Pondicherry','Pondichéry'],'','uk fr',['The last of three hard battles between Pocock and d’Aché. No ship is lost, but the French leave India.','Die letzte von drei harten Schlachten zwischen Pocock und d’Aché. Kein Schiff geht verloren, doch die Franzosen verlassen Indien.']],
      ['1759-09-10',['Stettin Lagoon','Stettiner Haff'],'se','ot',['A Swedish flotilla takes most of the small Prussian fleet.','Eine schwedische Flottille erobert den größten Teil der kleinen preußischen Flotte.'],null,['Prussia','Preußen']],
      ['1759-11-20',['Quiberon Bay','Bucht von Quiberon'],'uk','fr',['In a gale Hawke follows the French among the rocks. They lose seven ships, he loses two aground.','Im Sturm folgt Hawke den Franzosen zwischen die Klippen. Sie verlieren sieben Schiffe, er zwei durch Strandung.'],'quiberon'],
      ['1760-07-08',['Restigouche','Restigouche'],'uk','fr',['Byron traps the last supply ships for Canada in the river.','Byron stellt die letzten Versorgungsschiffe für Kanada im Fluss.']],
      ['1762-08-13',['Havana','Havanna'],'uk','es',['With the city Spain loses twelve large ships, three of them sunk to close the harbour.','Mit der Stadt verliert Spanien zwölf große Schiffe, drei davon zur Sperrung des Hafens versenkt.']]
    ]},
  {id:'napoleon',years:'1803–1815',name:['Napoleonic Wars','Napoleonische Kriege'],navies:['uk','fr','es','nl','dk','ru'],kinds,causes,classes,groups,map:'N',
    scene:[['uk','d'],['fr','l'],['es','d'],['dk','l'],['nl','q'],['ru','l']],
    hero:['From 1803 to 1815 Britain did not lose a single ship of the line to an enemy. Thirteen went down in storms, on rocks or by fire. The other five navies lost most of their large ships to the British, at Trafalgar, Copenhagen and Lisbon.','Von 1803 bis 1815 verlor Großbritannien kein einziges Linienschiff an einen Gegner. Dreizehn gingen durch Sturm, Klippen oder Feuer verloren. Die anderen fünf Marinen verloren die meisten ihrer großen Schiffe an die Briten, vor Trafalgar, in Kopenhagen und in Lissabon.'],
    fleets:[
      fleet(1,'uk',83,47,['james3','clowes5']),
      fleet(1,'fr',45,75,['james3','james6']),
      fleet(1,'es',25,7,['james3','james6']),
      fleet(1,'nl',7,7,['james3','james6']),
      fleet(1,'dk',20,10,['anderson','james6']),
      fleet(1,'ru',26,8,['anderson'])
    ],
    fleetNote:['Ships of the line fit for sea, not all in the same year: Britain and France in January 1805, the Netherlands in 1803. For Spain it is the lower number of the 25 to 29 ships promised to France in 1805, for Denmark the whole fleet of 1807, for Russia the ships commissioned in the Baltic in 1803, without the Black Sea. Britain had 105 on its list, not all of them seaworthy. British frigates lost are ships of 28 guns and more.','Seetüchtige Linienschiffe, nicht alle im selben Jahr: Großbritannien und Frankreich im Januar 1805, die Niederlande 1803. Für Spanien steht die untere Zahl der 25 bis 29 Schiffe, die es Frankreich 1805 zusagte, für Dänemark die ganze Flotte von 1807, für Russland die 1803 in der Ostsee ausgerüsteten Schiffe ohne das Schwarze Meer. Großbritannien hatte 105 auf der Liste, nicht alle seetüchtig. Verlorene britische Fregatten sind Schiffe mit 28 und mehr Kanonen.'],
    counts:['The list holds ships of 50 guns and more in service. A ship that its own side burnt to keep it from the enemy counts for the enemy, and so does a ship wrecked in the storm after a battle. Ships retaken after Trafalgar and kept are left out. The Russian ships of Lisbon and Trieste were handed over by treaty without a fight. “Other navies” holds Turkey, and the three ships Austria took at Venice. The United States lost no ship of the line.','Die Liste enthält Schiffe mit 50 und mehr Kanonen im Dienst. Ein Schiff, das die eigene Seite vor dem Gegner verbrannte, zählt für den Gegner, ebenso ein im Sturm nach einer Schlacht gestrandetes. Nach Trafalgar zurückeroberte und behaltene Schiffe fehlen. Die russischen Schiffe in Lissabon und Triest wurden ohne Kampf vertraglich übergeben. „Andere Marinen“ steht für die Türkei und für Österreich, das in Venedig drei Schiffe nahm. Die USA verloren kein Linienschiff.'],
    from:['clowes5','james6','troude4','anderson'],
    dead:[
      ['uk',92386,0,false,['For 1793 to 1815, so with the war before 1803: 6,663 in battle, 13,621 in wrecks and fires, and an estimated 72,102 of disease and accidents','Für 1793 bis 1815, also mit dem Krieg vor 1803: 6.663 im Kampf, 13.621 bei Schiffbruch und Feuer und geschätzt 72.102 durch Krankheit und Unfälle'],['hodge']],
      ['fr',3400,0,true,['Only Trafalgar, killed or drowned. We found no total','Nur Trafalgar, gefallen oder ertrunken. Eine Gesamtzahl fanden wir nicht'],['marine']],
      ['es',1000,0,true,['Only Trafalgar, with 2,500 wounded. We found no total','Nur Trafalgar, dazu 2.500 Verwundete. Eine Gesamtzahl fanden wir nicht'],['marine']],
      ['dk',350,7000,true,['Only those who died as prisoners, about 5 in 100, with the Norwegians','Nur die in Gefangenschaft Gestorbenen, etwa 5 von 100, mit den Norwegern'],['ehs'],['captured by the British','von den Briten gefangen']]
    ],
    unknown:['We found no number for the dead of the Dutch and Russian navies.','Für die Toten der niederländischen und russischen Marine fanden wir keine Zahl.'],
    more:[
      ['fr',['British merchant ships taken, 1793 to 1814','Britische Handelsschiffe, 1793 bis 1814 erobert'],11000,null,['Rounded by the source, mostly by French privateers. It was about 2.5 percent of British trade each year.','Gerundete Angabe der Quelle, meist durch französische Freibeuter. Das waren jedes Jahr etwa 2,5 Prozent des britischen Handels.'],'mahan2'],
      ['uk',['Prize ships sailing under the British flag in 1811','Eroberte Schiffe unter britischer Flagge im Jahr 1811'],4023,536240,['Foreign merchant ships taken in the war and used by the British themselves.','Fremde Handelsschiffe, im Krieg erobert und von den Briten selbst genutzt.'],'mahan2']
    ],
    battles:[
      ['1805-07-22',['Cape Finisterre','Kap Finisterre'],'uk','fr es',['In thick fog Calder takes two Spanish ships but lets Villeneuve escape.','Im dichten Nebel erobert Calder zwei spanische Schiffe, lässt Villeneuve aber entkommen.'],'finisterre'],
      ['1805-10-21',['Trafalgar','Trafalgar'],'uk','fr es',['Nelson dies in his greatest victory. In the battle and the storm after it, France and Spain lose 19 ships of the line, Britain none.','Nelson stirbt bei seinem größten Sieg. In der Schlacht und im Sturm danach verlieren Frankreich und Spanien 19 Linienschiffe, Großbritannien keines.'],'trafalgar'],
      ['1805-11-04',['Cape Ortegal','Kap Ortegal'],'uk','fr',['Strachan takes the four French ships that had escaped from Trafalgar to the north.','Strachan erobert die vier französischen Schiffe, die von Trafalgar nach Norden entkommen waren.'],'ortegal'],
      ['1806-02-06',['San Domingo','Santo Domingo'],'uk','fr',['Duckworth takes or destroys all five French ships of the line.','Duckworth erobert oder zerstört alle fünf französischen Linienschiffe.'],'sandomingo'],
      ['1807-07-01',['Athos','Athos'],'ru','ot',['Senyavin defeats the Turkish fleet, which loses three ships of the line.','Senjawin schlägt die türkische Flotte, die drei Linienschiffe verliert.'],'athos',['Turkey','Türkei']],
      ['1807-09-07',['Copenhagen','Kopenhagen'],'uk','dk',['After three nights of bombardment neutral Denmark hands over its whole fleet.','Nach drei Nächten Beschuss liefert das neutrale Dänemark seine ganze Flotte aus.']],
      ['1808-03-22',['Zealand Point','Seelands Odde'],'uk','dk',['The last large Danish ship at sea fights two British ones and is burnt.','Das letzte große dänische Schiff auf See kämpft gegen zwei britische und wird verbrannt.'],'zealandpoint'],
      ['1808-08-26',['Vsevolod','Wsewolod'],'uk','ru',['Two British ships, allied with Sweden, burn a Russian ship of the line off Estonia.','Zwei britische Schiffe, mit Schweden verbündet, verbrennen vor Estland ein russisches Linienschiff.'],'vsevolod'],
      ['1809-04-12',['Basque Roads','Reede von Aix'],'uk','fr',['Fire ships drive the French aground. Three ships of the line and the Calcutta are burnt.','Brander treiben die Franzosen auf Grund. Drei Linienschiffe und die Calcutta verbrennen.'],'basqueroads'],
      ['1810-08-27',['Grand Port','Grand Port'],'fr','uk',['France’s only clear victory in a squadron battle of this war. Britain loses four frigates at Mauritius.','Frankreichs einziger klarer Sieg eines Geschwaders in diesem Krieg. Großbritannien verliert vor Mauritius vier Fregatten.'],'grandport'],
      ['1811-03-13',['Lissa','Lissa'],'uk','fr',['Hoste’s four ships defeat a larger French and Venetian squadron.','Hostes vier Schiffe schlagen ein größeres französisch-venezianisches Geschwader.'],'lissa'],
      ['1812-02-22',['Pirano','Piran'],'uk','fr',['The Victorious takes the new Rivoli, just out of Venice.','Die Victorious erobert die neue Rivoli, die gerade aus Venedig kommt.'],'pirano'],
      ['1812-07-06',['Lyngør','Lyngør'],'uk','dk',['The last Danish frigate, the Najaden, is destroyed off Norway.','Die letzte dänische Fregatte, die Najaden, wird vor Norwegen zerstört.'],'lyngor'],
      ['1812-08-19',['Constitution and Guerriere','Constitution und Guerriere'],'ot','uk',['In its own war with Britain the American navy wins the first of several frigate duels.','Im eigenen Krieg gegen Großbritannien gewinnt die amerikanische Marine das erste von mehreren Fregattenduellen.'],'guerriere',['the United States','USA']]
    ]}
]
