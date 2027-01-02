// The museum building as a drawing (SVG), seen from above its entrance: without its roof, so that one looks into the room of each museum, or closed
// and small for the start page. Both come from the same measures. The camera looks straight ahead and is only raised, so walls that face
// it stay rectangles, and a picture can hang on them as it is.
const SIDE=10,AXIS=1.2,ROW=2.25,T=.1
const n=v=>Math.round(v*10)/10
/** wings: of museumWings.js, pictures: address of the picture of a museum by id, missing in the closed building, tall: for narrow screens, seen from higher up. */
export function museumBuilding({wings,pictures,names,things={},tall=false}){
  // The courts between the wings are so deep that the wall in front hides no name.
  const COURT=!pictures?1.3:tall?1.75:2.55,RANGE=2*ROW+COURT,DEEP=3*RANGE-COURT
  const far=pictures?tall?95:60:52,high=pictures?tall?142:54:47,scale=100*far/(2*SIDE+1.4),front=pictures?1.6:2.4
  const at=(x,y,z=0)=>[(x/(y+far))*scale*10,((z-high)/(y+far)+high/(far-front))*-scale*10]
  const points=list=>list.map(p=>at(...p).map(n).join()).join(' ')
  const area=(list,fill,more='')=>`<polygon points="${points(list)}" fill="${fill}"${more}/>`
  const floor=(x1,x2,y1,y2,fill,more,z=0)=>area([[x1,y1,z],[x2,y1,z],[x2,y2,z],[x1,y2,z]],fill,more)
  const wall=(x1,x2,y,z1,z2,fill,more)=>area([[x1,y,z1],[x2,y,z1],[x2,y,z2],[x1,y,z2]],fill,more)
  const side=(x,y1,y2,z1,z2,fill,more)=>area([[x,y1,z1],[x,y2,z1],[x,y2,z2],[x,y1,z2]],fill,more)
  const disc=(x,y,r,z,fill,more='')=>area(Array.from({length:28},(_,i)=>[x+r*Math.cos(i*Math.PI/14),y+r*Math.sin(i*Math.PI/14),z]),fill,more)
  const tree=(x,y,s=1)=>{const [a,b]=at(x,y),[,c]=at(x,y,1.1*s),r=(b-c)*.5;return `<ellipse cx="${n(a+r*.35)}" cy="${n(b)}" rx="${n(r*1.1)}" ry="${n(r*.45)}" fill="#0003"/><circle cx="${n(a)}" cy="${n(c+r*.55)}" r="${n(r)}" fill="#3f6848"/><circle cx="${n(a-r*.25)}" cy="${n(c+r*.3)}" r="${n(r*.62)}" fill="#5b8659"/>`}
  const stone='#f3eee2',shade='#cfc7b5',path='#b9b596'
  const left=w=>w.side<0?-SIDE:AXIS,right=w=>w.side<0?-AXIS:SIDE,near=w=>w.row*RANGE
  // How the rooms of a wing stand: how many in the row at the back and in the one before it. Three museums have a single deep row.
  const rows=w=>{const many=w.museums.length,back=Math.ceil(many/2);return many<4?[[near(w),2*ROW,w.museums]]:[[near(w)+ROW,ROW,w.museums.slice(0,back)],[near(w),ROW,w.museums.slice(back)]]}
  const SIGN=tall?.95:.72
  const mark=(w,body)=>`<g class="wing" data-wing="${w.id}" style="--tone:${w.tone}">${body}</g>`
  function open(w){
    const x0=left(w),x1=right(w)
    return rows(w).map(([y,deep,ids])=>{
      const wide=(x1-x0)/ids.length,z=1.75
      const room=(id,i)=>{
        const a=x0+i*wide,b=a+wide,[px,py]=at(a,y+deep,z),[qx,qy]=at(b,y+deep,0)
        return `<g class="hall" data-museum="${id}">${floor(a,b,y,y+deep,`color-mix(in srgb,${w.tone} 38%,#d9c3a0)`)}<image href="${pictures(id)}" x="${n(px)}" y="${n(py)}" width="${n(qx-px)}" height="${n(qy-py)}" preserveAspectRatio="xMidYMid slice"/>${floor(a,b,y+deep*.72,y+deep,'#0002')}${(things[id]||[]).map(thing).join('')}</g>`
        function thing([file,along,depth,size]){const [l,base]=at(a+wide*(along-size/2),y+depth),[r]=at(a+wide*(along+size/2),y+depth),s=r-l;return `<ellipse cx="${n((l+r)/2)}" cy="${n(base-s*.03)}" rx="${n(s*.46)}" ry="${n(s*.07)}" fill="#0004"/><image href="${file}" x="${n(l)}" y="${n(base-s*.75)}" width="${n(s)}" height="${n(s*.75)}" preserveAspectRatio="xMidYMax meet"/>`}
      }
      // The rooms, then the tops of the walls in pale stone, and the low edge in front.
      return ids.map(room).join('')+floor(x0-T,x1+T,y+deep-T,y+deep+T,stone,'',z)
        +Array.from({length:ids.length+1},(_,i)=>{const x=x0+i*wide,inner=x+(w.side<0?T:-T);return side(inner,y,y+deep,0,z,i===(w.side<0?ids.length:0)?shade:`color-mix(in srgb,${w.tone} 72%,#1c1512)`)+wall(x-T,x+T,y,0,z,shade)+floor(x-T,x+T,y,y+deep,stone,'',z)}).join('')
    }).join('')+sign(w,x0,x1)
  }
  // The low wall in front of a wing carries its name.
  function sign(w,x0,x1){
    const y=near(w),[a,b]=at((x0+x1)/2,y,SIGN/2),[,c]=at(0,y,SIGN),[,d]=at(0,y,0),size=(d-c)*(tall?.66:.62)
    return wall(x0-T,x1+T,y,0,SIGN,`color-mix(in srgb,${w.tone} 88%,#000)`,' class="sign"')+floor(x0-T,x1+T,y-.02,y+T,stone,'',SIGN)
      +`<text x="${n(a)}" y="${n(b+size*.35)}" font-size="${n(size)}" text-anchor="middle" fill="#fff">${names(w)}</text>`
  }
  function closed(w){
    const x0=left(w),x1=right(w),y0=near(w),y1=y0+2*ROW,z=1.7,top=3.1,mid=y0+ROW,in0=x0+1.5,in1=x1-1.5
    const windows=Array.from({length:7},(_,i)=>{const x=x0+(i+.5)*(x1-x0)/7;return wall(x-.26,x+.26,y0,.45,1.3,'#ffe3a1')}).join('')
    return wall(x0,x1,y0,0,z,stone)+windows+wall(x0-.15,x1+.15,y0-.1,z-.12,z+.1,shade)
      +area([[x0-.15,y1,z],[x1+.15,y1,z],[in1,mid,top],[in0,mid,top]],`color-mix(in srgb,${w.tone} 76%,#000)`)
      +area([[x0-.15,y0-.1,z+.1],[x0-.15,y1,z],[in0,mid,top]],`color-mix(in srgb,${w.tone} 82%,#fff)`)+area([[x1+.15,y0-.1,z+.1],[x1+.15,y1,z],[in1,mid,top]],`color-mix(in srgb,${w.tone} 82%,#000)`)
      +area([[x0-.15,y0-.1,z+.1],[x1+.15,y0-.1,z+.1],[in1,mid,top],[in0,mid,top]],w.tone,' class="roof"')
      +area([[in0+.5,mid-1,2.55],[in1-.5,mid-1,2.55],[in1-.3,mid-.35,2.9],[in0+.3,mid-.35,2.9]],'#ffe9b8')
  }
  // The hall in the middle, from the entrance to the back, and the round room under the dome.
  const middle=RANGE+ROW
  const hall=pictures
    ?floor(-AXIS,AXIS,0,DEEP,'#efe7d6')+Array.from({length:12},(_,i)=>floor(-AXIS,AXIS,i*DEEP/12,(i+.5)*DEEP/12,'#e2d7c0')).join('')+floor(-.4,.4,0,DEEP,'#a8483d')
      +disc(0,middle,1.3,0,'#cbb890')+disc(0,middle,1.1,0,'#f6f0e2')+disc(0,middle,.62,0,'#cbb890')+disc(0,middle,.42,0,'#a8483d')+wall(-AXIS,AXIS,DEEP,0,1.75,stone)
    :floor(-AXIS,AXIS,0,DEEP,stone,'',1.7)+floor(-.7,.7,.8,DEEP-.6,'#ffe9b8','',1.9)
  const [cx,cy]=at(0,middle,2.6),r=at(1.9,middle,2.6)[0]
  const dome=pictures?'':`${area(Array.from({length:28},(_,i)=>[2*Math.cos(i*Math.PI/14),middle+1.5*Math.sin(i*Math.PI/14),1.9]),shade)}<path d="M${n(cx-r)} ${n(cy+r*.35)}A${n(r)} ${n(r*1.06)} 0 0 1 ${n(cx+r)} ${n(cy+r*.35)}A${n(r)} ${n(r*.5)} 0 0 1 ${n(cx-r)} ${n(cy+r*.35)}" fill="#7fb3ad"/>${[-.55,0,.55].map(k=>`<path d="M${n(cx+k*r)} ${n(cy+r*.8)}Q${n(cx+k*r*1.05)} ${n(cy-r*.3)} ${n(cx)} ${n(cy-r*.7)}" fill="none" stroke="#dff0ea" stroke-width="2.5"/>`).join('')}<circle cx="${n(cx)}" cy="${n(cy-r*.74)}" r="${n(r*.13)}" fill="#f0cf7a"/>`
  // Steps, columns and gable of the entrance.
  const gate=floor(-1.9,1.9,-1,0,stone,'',0)+wall(-1.9,1.9,-1,-.25,0,shade)+Array.from({length:6},(_,i)=>wall(-1.7+i*.62,-1.42+i*.62,-.5,0,pictures?.9:1.75,'#fffaf0')).join('')
    +(pictures?'':wall(-1.9,1.9,-.55,1.75,2.05,shade)+area([[-2,-.55,2.05],[2,-.55,2.05],[0,-.55,3.1]],stone)+area([[-1.35,-.56,2.17],[1.35,-.56,2.17],[0,-.56,2.85]],shade))
  const order=[...wings].sort((a,b)=>b.row-a.row),[x,y]=at(-SIDE-.7,DEEP,pictures?1.9:3.2),[x2,y2]=at(SIDE+.7,-front)
  const width=at(SIDE+.7,-front)[0]*2
  const ground=floor(-SIDE-.4,SIDE+.4,-.5,DEEP+.2,'#0003')+floor(-1.1,1.1,-front,0,path)+[0,1].map(i=>floor(-SIDE,SIDE,i*RANGE+2*ROW+.3,i*RANGE+2*ROW+COURT-.3,path)).join('')
  const trees=[-9.6,-7.3,-5,-2.9,2.9,5,7.3,9.6].map(x=>tree(x,-front*.52)).join('')
  const svg=`<svg viewBox="${n(-width/2)} ${n(y)} ${n(width)} ${n(y2-y)}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${ground}${[2,1,0].map(row=>order.filter(w=>w.row===row).map(w=>mark(w,pictures?open(w):closed(w))).join('')).join('')}${hall}${dome}${gate}${pictures?'':trees}</svg>`
  const box=w=>{const [l,t]=at(left(w),near(w)+2*ROW,pictures?1.75:3.1),[r,b]=at(right(w),near(w)-(pictures?COURT*.9:0));const [l2]=at(left(w),near(w)),[r2]=at(right(w),near(w))
    const a=Math.min(l,l2),c=Math.max(r,r2);return [(a+width/2)/width,(t-y)/(y2-y),(c-a)/width,(b-t)/(y2-y)].map(v=>Math.round(v*1e4)/100)}
  return {svg,boxes:Object.fromEntries(wings.map(w=>[w.id,box(w)])),ratio:width/(y2-y)}
}
