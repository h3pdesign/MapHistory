/** Where the Sun stands upright above the Earth at a time in UTC such as "1969-07-16 13:32": longitude and latitude,
 * good to a hundredth of a degree or so. Low precision formula of the Astronomical Almanac. */
export function sunPlace(text){
  const rad=Math.PI/180,n=Date.parse(text.trim().replace(' ','T')+'Z')/864e5-10957.5
  const g=(357.529+.98560028*n)*rad,long=(280.459+.98564736*n+1.915*Math.sin(g)+.02*Math.sin(2*g))*rad,tilt=23.439*rad
  const lat=Math.asin(Math.sin(tilt)*Math.sin(long))/rad,right=Math.atan2(Math.cos(tilt)*Math.sin(long),Math.cos(long))/rad
  return [((right-280.46062-360.98564737*n)%360+540)%360-180,lat]
}
