// Service dates refer to the aircraft family or variant shown. A ship's
// miniature air group is representative and can span several refits.
const museum=page=>['National Naval Aviation Museum','https://www.history.navy.mil/content/history/museums/nnam/explore/collections/aircraft/'+page+'.html']
const navy=page=>['U.S. Navy','https://www.navy.mil/'+page+'/']
const entries=[
  ['skyhawk','a4skyhawk','Douglas A-4 Skyhawk',1956,12.23,8.38,1,'Pratt & Whitney J52',1,
    ['Light carrier attack aircraft','Leichtes Trägerangriffsflugzeug'],
    ['The small delta wing was narrow enough to fit a carrier lift without hinges. Keeping the wing in one piece saved weight and left more space inside for fuel. Skyhawks also served for many years as trainers.','Der kleine Deltaflügel passte ohne Klappgelenke auf den Aufzug eines Flugzeugträgers. Das sparte Gewicht und ließ im Flügel mehr Platz für Treibstoff. Die Skyhawk diente auch lange als Schulflugzeug.'],
    [museum('a/a-4-skyhawk')]],
  ['phantom','f4phantom','McDonnell Douglas F-4 Phantom II',1961,17.75,11.71,2,'General Electric J79',2,
    ['Two-seat fleet fighter','Zweisitziger Flottenjäger'],
    ['Seen head on, the outer wings point up while the horizontal tail slopes down. These angles make a Phantom easy to recognise on a crowded deck. The pilot sat ahead of the radar intercept officer.','Von vorn erkennt man die Phantom an den aufwärts geknickten Außenflügeln und dem abwärts geneigten Höhenleitwerk. Selbst auf einem vollen Flugdeck ist sie so leicht auszumachen. Hinter dem Piloten saß der Radarabfangoffizier.'],
    [museum('f/f-4n-phantom-ii'),['Naval Aviation News, March 1971','https://www.history.navy.mil/research/histories/naval-aviation-history/naval-aviation-news/back-issues/1970/1971/march.html']]],
  ['prowler','ea6b','Grumman EA-6B Prowler',1971,18.24,16.15,4,'Pratt & Whitney J52',2,
    ['Electronic warfare aircraft','Flugzeug für elektronische Kampfführung'],
    ['Two rows of seats under the long canopy accommodated a pilot and three electronic warfare officers. The thick fairing at the top of the fin and the pods beneath the wings distinguish the Prowler from the Intruder on which it was based.','Unter der langen Haube saßen in zwei Reihen ein Pilot und drei Offiziere für elektronische Kampfführung. Die dicke Verkleidung an der Spitze des Seitenleitwerks und die Behälter unter den Flügeln unterscheiden die Prowler von ihrem Ausgangsmuster, der Intruder.'],
    [museum('e/ea-6b-prowler0')]],
  ['hawkeye','e2c','Grumman E-2C Hawkeye',1973,17.53,24.56,5,'Allison T56',2,
    ['Airborne early warning and control','Frühwarn- und Führungsflugzeug'],
    ['The rotating disc above the fuselage housed the radar antenna. Four small fins spread across the tail kept the aircraft low enough for a carrier hangar. Behind the two pilots, three officers followed the air picture and directed other aircraft.','In der drehbaren Scheibe über dem Rumpf befand sich die Radarantenne. Vier kleine Seitenflossen hielten das Flugzeug niedrig genug für den Hangar an Bord. Hinter den beiden Piloten verfolgten drei Offiziere die Luftlage und leiteten andere Flugzeuge.'],
    [museum('e/e-2c-hawkeye0'),['Naval Aviation News','https://navalaviationnews.navy.mil/editorial-staff-tools/article-submission/article-display/article/3238551/50-years-since-first-flight-e-2c-legacy-continues/']]],
  ['tomcat','f14a','Grumman F-14A Tomcat',1974,19.1,19.55,2,'Pratt & Whitney TF30',2,
    ['Variable-sweep fleet fighter','Flottenjäger mit Schwenkflügeln'],
    ['For landing, the Tomcat spread its wings wide. For fast flight they swept backwards. On deck the crew could sweep them even further aft to make room for neighbouring aircraft. The gallery shows the extended span.','Zur Landung breitete die Tomcat die Flügel aus. Im schnellen Flug schwenkten sie nach hinten. An Deck konnte die Besatzung sie noch weiter zurückstellen, damit daneben ein weiteres Flugzeug Platz fand. In der Galerie sind die Flügel ausgefahren.'],
    [museum('f/f-14a-tomcat--pedestal-')]],
  ['seahawk','sh60b','Sikorsky SH-60B Seahawk',1983,19.76,16.36,3,'General Electric T700',2,
    ['Shipborne helicopter','Bordhubschrauber'],
    ['The Seahawk carried sensors for searching the sea, including floating acoustic buoys. For storage aboard ship the rotor blades folded back over the fuselage. The span here is the diameter of the main rotor and the length includes the turning rotors.','Die Seahawk trug Sensoren zur Seeüberwachung, darunter schwimmende Sonarbojen. Im Hangar lagen die Rotorblätter nach hinten über dem Rumpf. Die Spannweite bezeichnet hier den Durchmesser des Hauptrotors, die Länge schließt die laufenden Rotoren ein.'],
    [museum('s/sh-60b-seahawk'),navy('Resources/Fact-Files/Display-FactFiles/Article/2166650/mh-60-sea-hawk-helicopter/mh-60-seahawk-helicopter')]],
  ['hornet','fa18e','Boeing F/A-18E Super Hornet',2001,18.5,13.62,1,'General Electric F414',2,
    ['Single-seat carrier strike fighter','Einsitziger Trägerjagdbomber'],
    ['Follow the wing roots forward to the cockpit. These long extensions, two outward-leaning fins and two angular air intakes shape the silhouette of the Super Hornet. The E has one seat, its sister model F has two.','Die Flügelwurzeln reichen bis zum Cockpit. Diese langen Vorflügel, zwei nach außen geneigte Seitenflossen und zwei kantige Lufteinläufe prägen die Silhouette der Super Hornet. Die E hat einen Sitz, ihr Schwestermodell F hat zwei.'],
    [navy('Resources/Fact-Files/Display-FactFiles/Article/2383479/fa-18a-d-hornet-and-fa-18ef-super-hornet-strike-fighter')]],
  ['lightning','f35c','Lockheed Martin F-35C Lightning II',2019,15.7,13.1,1,'Pratt & Whitney F135',1,
    ['Carrier variant of the F-35','Trägerversion der F-35'],
    ['Of the three F-35 versions the C has the widest wings. They give the aircraft more lift at the low speeds of a carrier approach. The outer panels fold upwards to save parking space. The single exhaust sits between the two splayed fins.','Von den drei Versionen der F-35 hat die C die größte Spannweite. So liefern die Flügel auch beim langsamen Anflug auf den Träger mehr Auftrieb. Zum Parken klappen die Außenflügel hoch. Zwischen den beiden schrägen Seitenflossen liegt eine einzelne Schubdüse.'],
    [navy('Press-Office/Press-Releases/display-pressreleases/Article/2239046/f-35c-achieves-initial-operational-capability'),['Lockheed Martin, F-35 Fast Facts','https://www.lockheedmartin.com/content/dam/lockheed-martin/aero/f35/documents/FG21-00000_001F35FastFactsV2_2021.pdf']]]
]
export const rows=entries.map(([deck,id,name,since,length,span,crew,power,count,role,text,links])=>({
  deck,id,name,c:'usa',kind:'naval',a:since<1992?'äç':'ä',since,length,span,crew,engine:count+' × '+power,role,text,links,
  motor:['jet',count,...(id==='sh60b'?[4,span,258]:id==='e2c'?[4,4.1,1100]:[0,0,0]),0,0,power]
}))
