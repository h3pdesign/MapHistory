// The measures of the museum building and the layer that answers to the pointer. The pictures of the building, public/start/building-*.webp, are made by
// scripts/museum-building.mjs from the same measures, so that the layer fits them: open from above, where one looks into the room of each museum, and
// under its roofs for the start page. The camera looks straight ahead and is only raised, so walls that face it stay rectangles.
/** x goes to the right, y from the entrance to the back, z up. ROW: how deep a row of rooms is, WALL: how high. */
export const SIDE=10,AXIS=1.35,ROW=2.5,WALL=1.5,T=.07
// COURT: between two wings, so deep that the wall in front hides no name. SIGN: how high the wall with the name is. far and high: where the camera stands.
// front, back and beside: how much garden is seen around the building, top: the height that is still in the picture at the back.
const views={
  wide:{COURT:1.8,SIGN:.62,far:60,high:80,front:2.9,beside:1.1,top:2.6},
  tall:{COURT:1.7,SIGN:1.12,far:95,high:150,front:2.7,beside:.35,top:2.3},
  front:{COURT:1.5,SIGN:0,far:52,high:37,front:3.3,beside:1.7,top:4.9},
  upright:{COURT:1.5,SIGN:0,far:70,high:84,front:2.8,beside:.35,top:4}
}
/** All measures of a view: wide or tall for the open building, front or upright (for phones) for the closed one. */
export function measures(name){
  const v=views[name],RANGE=2*ROW+v.COURT,DEEP=3*RANGE-v.COURT,near=v.far-v.front
  const right=(SIDE+v.beside)/near,bottom=-v.high/near,top=(v.top-v.high)/(DEEP+v.far),width=1000,scale=width/(2*right)
  return {...v,RANGE,DEEP,middle:RANGE+ROW,right,bottom,top,width,height:scale*(top-bottom),
    /** Where a point of the building stands in the picture, which is 1000 wide. */
    at:(x,y,z=0)=>[(x/(y+v.far)+right)*scale,(top-(z-v.high)/(y+v.far))*scale]}
}
/** How the rooms of a wing stand, the row at the back first: [id of the museum, left, right, front, depth]. Three museums have a single deep row. */
export function roomsOf(wing,{RANGE}){
  const ids=wing.museums,back=Math.ceil(ids.length/2),y=wing.row*RANGE,x=wing.side<0?-SIDE:AXIS
  const rows=ids.length<4?[[y,2*ROW,ids]]:[[y+ROW,ROW,ids.slice(0,back)],[y,ROW,ids.slice(back)]]
  return rows.flatMap(([y,deep,row])=>row.map((id,i)=>{const wide=(SIDE-AXIS)/row.length;return [id,x+i*wide,x+(i+1)*wide,y,deep]}))
}
/** The part of the picture that shows a wing with its name: [left, top, width, height]. */
export function wingBox(wing,{at,RANGE}){
  const x0=wing.side<0?-SIDE:AXIS,x1=wing.side<0?-AXIS:SIDE,y=wing.row*RANGE,e=T+.08,[a,b]=at(x0-e,y-e),[c]=at(x1+e,y-e),top=at(0,y+2*ROW+e,WALL)[1]
  const left=Math.min(a,at(x0-e,y+2*ROW)[0]),right=Math.max(c,at(x1+e,y+2*ROW)[0])
  return [left,top,right-left,b-top]
}
const n=v=>Math.round(v*10)/10
const draw=(at,kind,list)=>`<polygon class="${kind}" points="${list.map(p=>at(...p).map(n).join()).join(' ')}"/>`
/** The layer over the open building: an area for each room, and the names of the wings on their walls. */
export function openLayer({wings,names,view}){
  const m=measures(view),{at,SIGN,RANGE}=m
  const parts=[...wings].sort((a,b)=>b.row-a.row).map(w=>{
    const x0=w.side<0?-SIDE:AXIS,x1=w.side<0?-AXIS:SIDE,y=w.row*RANGE
    const halls=roomsOf(w,m).map(([id,a,b,near,deep])=>{
      // What the wall in front hides does not belong to the room.
      const hidden=near>y?WALL:0
      return `<g class="hall" data-museum="${id}">${draw(at,'room',[[a,near,hidden],[b,near,hidden],[b,near+deep,WALL],[a,near+deep,WALL]])}</g>`}).join('')
    const [a,b]=at((x0+x1)/2,y-T,SIGN/2),size=(at(0,y,0)[1]-at(0,y,SIGN)[1])*.6
    return `<g class="wing" data-wing="${w.id}" style="--tone:${w.tone}">${halls}${draw(at,'sign',[[x0-T,y-T,0],[x1+T,y-T,0],[x1+T,y-T,SIGN],[x0-T,y-T,SIGN]])}<text x="${n(a)}" y="${n(b+size*.34)}" font-size="${n(size)}" text-anchor="middle">${names(w)}</text></g>`})
  return `<svg viewBox="0 0 ${m.width} ${n(m.height)}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${parts.join('')}</svg>`
}
/** The layer over the picture of a single wing. names: of a museum by its id, they stand on the wall behind its room. */
export function wingLayer({wing,names}){
  const m=measures('wide'),{at}=m,box=wingBox(wing,m),tall=at(0,0,0)[1]-at(0,0,.16)[1]
  return `<svg viewBox="${box.map(n).join(' ')}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${roomsOf(wing,m).map(([id,a,b,near,deep])=>{
    const hidden=near>wing.row*m.RANGE?WALL:0,[x,y]=at((a+b)/2,near+deep,WALL+.03),name=names(id),size=Math.min(tall,(at(b,near)[0]-at(a,near)[0])/name.length*1.75)
    return `<g class="hall" data-museum="${id}">${draw(at,'room',[[a,near,hidden],[b,near,hidden],[b,near+deep,WALL],[a,near+deep,WALL]])}<text x="${n(x)}" y="${n(y+size*.34)}" font-size="${n(size)}" text-anchor="middle">${name}</text></g>`}).join('')}</svg>`
}
/** Where the name of a wing stands on the closed building, in percent of the picture. */
export function nameSpot(wing,view){
  const m=measures(view),[x,y]=m.at(wing.side*(SIDE+AXIS)/2,wing.row*m.RANGE+ROW-.75,2.75)
  return [x/m.width*100,y/m.height*100].map(n)
}
/** The layer over the closed building: an area for each wing. */
export function closedLayer({wings,view}){
  const m=measures(view),{at,RANGE}=m
  return `<svg class="${view}" viewBox="0 0 ${m.width} ${n(m.height)}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${[...wings].sort((a,b)=>b.row-a.row).map(w=>{
    const x0=w.side<0?-SIDE:AXIS,x1=w.side<0?-AXIS:SIDE,y=w.row*RANGE,in0=x0+1.5,in1=x1-1.5
    return `<g class="wing" data-wing="${w.id}">${draw(at,'roof',[[x0,y,0],[x1,y,0],[x1,y+2*ROW,WALL],[in1,y+ROW,2.9],[in0,y+ROW,2.9],[x0,y+2*ROW,WALL]])}</g>`}).join('')}</svg>`
}
