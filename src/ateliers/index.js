// The works whose painting can be watched in the section Art, by their id in public/art/art.json. The data load on demand.
export const ateliers={
  'vermeer-girl-with-a-pearl-earring':()=>import('./vermeerGirl.js').then(m=>m.vermeerGirl)
}
