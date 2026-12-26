const rad=Math.PI/180,MU=398600.4,R=6371,DAY=86164
/** The ground below a flight around the Earth: longitudes and latitudes, one line for each turn, for long flights the first three. A flight
    without a full turn is a great circle from the pad to its landing place. Turns are worked out from the height and
    tilt of the orbit and from the turning Earth, without the small drift of the orbit itself. */
export function groundTrack(m,[lon,lat]){
  const [low,high,tilt,turns]=m.orbit
  if(!turns){
    const v=([a,b])=>[Math.cos(b*rad)*Math.cos(a*rad),Math.cos(b*rad)*Math.sin(a*rad),Math.sin(b*rad)],a=v([lon,lat]),b=v(m.down)
    return [Array.from({length:25},(_,i)=>{
      const [x,y,z]=a.map((n,k)=>n+(b[k]-n)*i/24)
      return [Math.atan2(y,x)/rad,Math.atan2(z,Math.hypot(x,y))/rad]
    })]
  }
  const axis=R+(low+high)/2,e=(high-low)/2/axis,period=2*Math.PI*Math.sqrt(axis**3/MU),i=Math.max(tilt,Math.abs(lat))*rad
  // Angle along the orbit from the equator to the pad, on the way north.
  const first=Math.asin(Math.min(1,Math.sin(lat*rad)/Math.sin(i))),along=u=>Math.atan2(Math.cos(i)*Math.sin(u),Math.cos(u))
  const steps=90,count=Math.min(3,turns)+Number(!!m.down&&turns<=3),lines=[]
  let before=along(first),wound=0
  for(let n=0;n<count;n++){
    const line=[]
    for(let s=0;s<=steps;s++){
      const v=(n+s/steps)*2*Math.PI,E=2*Math.atan(Math.sqrt((1-e)/(1+e))*Math.tan((v%(2*Math.PI))/2)),time=(((E-e*Math.sin(E))/(2*Math.PI)+1)%1+n)*period
      const u=first+v,a=along(u)
      while(a+wound<before-1e-6)wound+=2*Math.PI
      before=a+wound
      const clock=s===steps?(n+1)*period:time
      let x=lon+(before-along(first))/rad-clock/DAY*360
      line.push([((x+180)%360+360)%360-180,Math.asin(Math.sin(i)*Math.sin(u))/rad])
    }
    lines.push(line)
  }
  // A crew comes down up to half a turn before or after the pad comes round again.
  if(m.down&&turns<=3){
    const near=([a,b])=>Math.hypot(((a-m.down[0]+900)%360-180)*Math.cos(b*rad),b-m.down[1]),way=[...lines.at(-2),...lines.at(-1)],from=way.length-steps*1.5
    const end=way.reduce((best,p,k)=>k>=from&&near(p)<near(way[best])?k:best,way.length-1)-lines.at(-2).length
    const extra=lines.pop()
    if(end>=0)lines.push([...extra.slice(0,end),m.down])
    else lines.push([...lines.pop().slice(0,end),m.down])
  }
  // Longitudes go on beyond the date line, so that no line crosses the whole map.
  for(const line of lines)for(let k=1;k<line.length;k++){
    while(line[k][0]-line[k-1][0]>180)line[k]=[line[k][0]-360,line[k][1]]
    while(line[k][0]-line[k-1][0]<-180)line[k]=[line[k][0]+360,line[k][1]]
  }
  return lines
}
