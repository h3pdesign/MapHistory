/** The file in public/ships/large for the small picture at src, such as ./cars/beetle.webp. */
export const sharpName=src=>src.slice(2).replace(/\.webp$/,'.avif').replaceAll('/','-')
