// Milliseconds a step of a playback stays, so that its text can be read: three seconds to find it on the map, then about 17 characters a second.
export const readingTime=(text,least=0)=>Math.max(least,3000+60*text.length)
