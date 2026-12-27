/** Dots of the canvas for one pixel of the page, w by h pixels large. No more in all than a 4K screen has, so that a very large window stays quick. */
export const sharpness=(w,h)=>Math.min(2,devicePixelRatio||1,Math.sqrt(8.3e6/(w*h)))
