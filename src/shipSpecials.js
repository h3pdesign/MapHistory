// Specials of the ships register: a page of its own for one ship, with drawings and sections. The key is the id of the ship in
// public/ships/index.json. title and text are [English, German], text is one short sentence. load gives a module whose
// createSpecial(host) fills the element host, a white space below the bar of the register that scrolls, follows the language
// itself with onLanguage and returns a function that clears up. cover is a picture in public, 960 x 640.
// feature gives one ship the large place above all others, with a wide picture, 1500 x 1160, and a few words more.
// The register then shows the special above the wall and on the page of the ship, and opens it at #ships?special=<id>.
export const specials={
  resolution:{title:['Cook’s Resolution in detail','Cooks Resolution im Detail'],feature:{picture:'./ships/resolution/feature.webp',text:['The ship of Cook’s second and third voyage, drawn down to the single nail: rigging, sections, every deck and enlarged fittings, in colour or as a black and white line drawing. Every part tells what it was for and how sure it is.','Das Schiff von Cooks zweiter und dritter Reise, gezeichnet bis zum einzelnen Nagel: Takelage, Schnitte, jedes Deck und vergrößerte Ausrüstung, in Farbe oder als Strichzeichnung in Schwarzweiß. Jeder Teil sagt, wozu er diente und wie sicher er belegt ist.']},text:['Side view, sections and every deck, redrawn from the Admiralty plans of 1771 and 1772.','Seitenansicht, Schnitte und jedes Deck, neu gezeichnet nach den Plänen der Admiralität von 1771 und 1772.'],cover:'./ships/resolution/cover.webp',load:()=>import('./resolution.js')}
}
