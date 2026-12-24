// The closest zoom of the history globe. Boxes hold west, south, east, north and their limit.
// Pyramids and temples need more than towns do. Keep in step with AtlasModel.closest on Apple TV.
const closeUps=[
  [24.6,21.8,36.2,31.75,16000]
]
export const closest=(lon,lat)=>closeUps.find(([w,s,e,n])=>lon>w&&lon<e&&lat>s&&lat<n)?.[4]??240
