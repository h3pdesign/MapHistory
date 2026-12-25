// Specials of the ships register: a page of its own for one ship, with drawings and sections. The key is the id of the ship in
// public/ships/index.json. title and text are [English, German], text is one short sentence. load gives a module whose
// createSpecial(host) fills the element host, a white space below the bar of the register that scrolls, follows the language
// itself with onLanguage and returns a function that clears up. cover is a picture in public, 960 x 640.
// The register then shows the special above the wall and on the page of the ship, and opens it at #ships?special=<id>. Example:
//   resolution:{title:['…','…'],text:['…','…'],cover:'./ships/resolution/cover.webp',load:()=>import('./resolution.js')}
export const specials={}
