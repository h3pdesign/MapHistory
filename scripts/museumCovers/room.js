// The room of the museums' pictures: wall, floor, light and plinths, drawn on a canvas around the pieces. Used by scripts/museum-covers.mjs.
const W=1600,H=1000,ground=812
const sheet=(w=W,h=H)=>{const canvas=Object.assign(document.createElement('canvas'),{width:w,height:h}),c=canvas.getContext('2d');c.imageSmoothingQuality='high';return [canvas,c]}
const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)),rgba=(hex,a)=>`rgba(${rgb(hex)},${a})`
const tone=(hex,by)=>`rgb(${rgb(hex).map(v=>Math.max(0,Math.min(255,by>0?v+(255-v)*by:v*(1+by))))})`
const down=(c,y0,y1,...stops)=>{const g=c.createLinearGradient(0,y0,0,y1);stops.forEach(([at,colour])=>g.addColorStop(at,colour));return g}
function pool(c,x,y,rx,ry,colour,a){c.save();c.translate(x,y);c.scale(rx,ry);const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,rgba(colour,a));g.addColorStop(.45,rgba(colour,a*.5));g.addColorStop(1,rgba(colour,0));c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()}

function wall(c,room){
  const [light,dark]=room.wall
  c.fillStyle=down(c,0,ground,[0,dark],[.42,light],[1,tone(light,-.28)]);c.fillRect(0,0,W,ground)
  if(room.arches){
    // A cloister: three round arches, a little lighter behind
    for(const {x} of room.pieces){
      const r=205,y=330
      c.beginPath();c.moveTo(x-r,ground);c.lineTo(x-r,y);c.arc(x,y,r,Math.PI,0);c.lineTo(x+r,ground);c.closePath()
      c.fillStyle=down(c,y-r,ground,[0,tone(light,-.52)],[.5,tone(light,-.3)],[1,tone(light,-.42)]);c.fill()
      c.save();c.clip();c.shadowColor='#0009';c.shadowBlur=46;c.shadowOffsetX=14;c.shadowOffsetY=20;c.lineWidth=30;c.strokeStyle=tone(light,-.1);c.beginPath();c.moveTo(x-r-15,ground+40);c.lineTo(x-r-15,y);c.arc(x,y,r+15,Math.PI,0);c.lineTo(x+r+15,ground+40);c.stroke();c.restore()
      for(const [d,w,colour] of [[17,26,tone(light,.2)],[34,5,tone(light,-.32)],[4,4,tone(light,-.36)]]){c.lineWidth=w;c.strokeStyle=colour;c.beginPath();c.moveTo(x-r-d,ground);c.lineTo(x-r-d,y);c.arc(x,y,r+d,Math.PI,0);c.lineTo(x+r+d,ground);c.stroke()}
      // Joints of the stones
      c.lineWidth=2;c.strokeStyle=tone(light,-.2);for(let i=1;i<14;i++){const a=Math.PI+i/14*Math.PI;c.beginPath();c.moveTo(x+Math.cos(a)*(r+5),y+Math.sin(a)*(r+5));c.lineTo(x+Math.cos(a)*(r+30),y+Math.sin(a)*(r+30));c.stroke()}
      for(let q=y+70;q<ground;q+=78)for(const s of [-1,1]){c.beginPath();c.moveTo(x+s*(r+5),q);c.lineTo(x+s*(r+30),q);c.stroke()}
      // Capitals
      for(const s of [-1,1]){const a=x+s*(r+17);c.fillStyle=down(c,y-16,y+16,[0,tone(light,.34)],[1,tone(light,-.12)]);c.fillRect(a-24,y-14,48,20);c.fillStyle='#0003';c.fillRect(a-22,y+6,44,5)}
    }
  }else{
    // Panels with a thin moulding
    const line=(x,y,w,h)=>{c.lineWidth=3;c.strokeStyle=rgba('#000000',.2);c.strokeRect(x,y,w,h);c.lineWidth=2;c.strokeStyle=rgba('#ffffff',.13);c.strokeRect(x+3,y+3,w,h)}
    line(70,70,1460,560);line(70,676,1460,86)
    c.fillStyle=rgba('#000000',.2);c.fillRect(0,650,W,3);c.fillStyle=rgba('#ffffff',.12);c.fillRect(0,653,W,3)
  }
  for(const {x} of room.pieces)pool(c,x,room.arches?430:400,room.arches?190:330,room.arches?330:400,room.light,room.arches?.34:.3)
  // Skirting board
  c.fillStyle=down(c,ground-34,ground,[0,tone(light,-.2)],[.12,tone(light,-.45)],[1,tone(dark,-.3)]);c.fillRect(0,ground-34,W,34)
}
function floor(c,room){
  const [light,dark]=room.floor
  c.fillStyle=down(c,ground,H,[0,tone(light,-.35)],[.3,light],[1,dark]);c.fillRect(0,ground,W,H-ground)
  // Flagstones or boards that run towards the eye
  c.save();c.beginPath();c.rect(0,ground,W,H-ground);c.clip();c.strokeStyle=rgba('#000000',.16);c.lineWidth=2
  for(let i=-14;i<=14;i++){c.beginPath();c.moveTo(W/2+i*95,ground);c.lineTo(W/2+i*250,H);c.stroke()}
  if(room.arches)for(const y of [ground+24,ground+62,ground+118]){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}
  for(const {x} of room.pieces)pool(c,W/2+(x-W/2)*1.06,900,330,75,room.light,.3)
  c.restore()
  c.fillStyle=down(c,ground,ground+16,[0,rgba('#000000',.4)],[1,rgba('#000000',0)]);c.fillRect(0,ground,W,16)
}
/** A long table of stone on which the models stand. */
const behind=694,front=846
function table(c,room){
  const colour=room.plinth
  c.save();c.filter='blur(16px)';c.fillStyle='#0008';c.fillRect(-40,behind-6,W+80,14);c.restore()
  c.fillStyle=down(c,behind,front,[0,tone(colour,-.42)],[.5,tone(colour,-.14)],[1,tone(colour,.06)]);c.fillRect(0,behind,W,front-behind)
  c.save();c.beginPath();c.rect(0,behind,W,front-behind);c.clip();for(const {x} of room.pieces)pool(c,x,790,330,74,'#ffffff',.34);c.restore()
  c.fillStyle=down(c,front,H,[0,tone(colour,-.2)],[.12,tone(colour,-.3)],[1,tone(colour,-.72)]);c.fillRect(0,front,W,H-front)
  c.fillStyle='#fff9';c.fillRect(0,front-1,W,3);c.fillStyle='#0003';c.fillRect(0,front+26,W,3)
}
/** A plinth seen a little from above: its top at y, its foot on the floor. */
function plinth(c,x,y,wide,foot,colour){
  const w=wide/2,deep=22,cap=15,side=c.createLinearGradient(x-w,0,x+w,0)
  side.addColorStop(0,tone(colour,-.04));side.addColorStop(.3,tone(colour,.1));side.addColorStop(1,tone(colour,-.24))
  c.save();c.filter='blur(12px)';c.fillStyle='#000a';c.beginPath();c.ellipse(x+16,foot,w*1.06,15,0,0,7);c.fill();c.restore()
  c.fillStyle=side;c.fillRect(x-w,y,wide,foot-y)
  c.fillStyle=down(c,y,foot,[0,rgba('#000000',.2)],[.22,rgba('#000000',0)],[1,rgba('#000000',.26)]);c.fillRect(x-w,y,wide,foot-y)
  // Slab on top
  c.fillStyle=tone(colour,.3);c.beginPath();c.moveTo(x-w-8,y);c.lineTo(x-w+12,y-deep);c.lineTo(x+w-12,y-deep);c.lineTo(x+w+8,y);c.fill()
  c.fillStyle=side;c.fillRect(x-w-8,y,wide+16,cap);c.fillStyle='#fff6';c.fillRect(x-w-8,y,wide+16,2);c.fillStyle='#0002';c.fillRect(x-w,y+cap,wide,5)
}
/** A hanging scroll with a portrait on silk. */
function scroll(c,image,x,high){
  const h=high,w=h*image.width/image.height,y=205,m=34,top=78,low=92
  c.save();c.shadowColor='#0008';c.shadowBlur=26;c.shadowOffsetX=16;c.shadowOffsetY=18;c.fillStyle='#5e6b4d';c.fillRect(x-w/2-m,y-top,w+2*m,h+top+low);c.restore()
  const silk=c.createLinearGradient(x-w/2-m,0,x+w/2+m,0);silk.addColorStop(0,'#65734f');silk.addColorStop(.35,'#7d8a63');silk.addColorStop(1,'#55613f');c.fillStyle=silk;c.fillRect(x-w/2-m,y-top,w+2*m,h+top+low)
  c.fillStyle='#d9c68e55';for(let i=0;i<9;i++)for(let j=0;j<22;j++){const a=x-w/2-m+14+i*(w+2*m-28)/8,b=y-top+16+j*(h+top+low-32)/21;c.beginPath();c.arc(a+(j%2)*8-4,b,2.6,0,7);c.fill()}
  c.fillStyle='#c9ac62';c.fillRect(x-w/2-m,y-14,w+2*m,8);c.fillRect(x-w/2-m,y+h+6,w+2*m,8);c.drawImage(image,x-w/2,y,w,h)
  for(const [q,r,e] of [[y-top,6,0],[y+h+low,11,14]]){const g=down(c,q-r,q+r,[0,'#8a5a38'],[.4,'#5d3821'],[1,'#2a170c']);c.fillStyle=g;c.fillRect(x-w/2-m-e,q-r,w+2*m+2*e,2*r);if(e){c.fillStyle=down(c,q-r,q+r,[0,'#fff6de'],[1,'#b9a679']);for(const s of [-1,1])c.fillRect(x+s*(w/2+m+e)-(s<0?14:0),q-r,14,2*r)}}
  c.strokeStyle='#2b1a10';c.lineWidth=3;c.beginPath();c.moveTo(x-w*.3,y-top-4);c.lineTo(x,y-top-52);c.lineTo(x+w*.3,y-top-4);c.stroke()
}
/** A portrait in a golden frame on the wall, its middle at x and its top at top. */
function frame(c,image,{x,top,high}){
  const w=high*image.width/image.height,m=30
  c.save();c.shadowColor='#000a';c.shadowBlur=30;c.shadowOffsetX=14;c.shadowOffsetY=22;c.fillStyle='#8a6424';c.fillRect(x-w/2-m,top-m,w+2*m,high+2*m);c.restore()
  for(const [d,a,b] of [[m,'#f0d38a','#7a5419'],[m-7,'#8a6424','#d9b767'],[m-13,'#e7c878','#94702c'],[6,'#5a3d12','#c9a457']]){const g=c.createLinearGradient(x-w/2,top,x+w/2,top+high);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(x-w/2-d,top-d,w+2*d,high+2*d)}
  c.drawImage(image,x-w/2,top,w,high)
}
/** Old volumes on the table: upright from left to right, each [width, height, colour], or lying on each other. */
function books(c,{x,top,volumes,lying}){
  const gold=(a,b,y,h)=>{c.fillStyle='#e2c177cc';c.fillRect(a,y,b-a,h)},wide=volumes.reduce((n,v)=>n+v[0],0)
  c.save();c.filter='blur(9px)';c.fillStyle='#0009';c.fillRect(x-(lying?volumes[0][1]:wide)/2-4,top-8,(lying?volumes[0][1]:wide)+18,16);c.restore()
  let at=lying?top:x-wide/2
  for(const [thick,long,colour] of volumes){
    if(lying){
      const a=x-long/2,y=at-thick;c.fillStyle=down(c,y,at,[0,tone(colour,.22)],[.3,colour],[1,tone(colour,-.5)]);c.fillRect(a,y,long,thick)
      for(const p of [.08,.2,.8,.92])gold(a+long*p,a+long*p+5,y+2,thick-4);c.fillStyle='#e2c177aa';c.fillRect(a+long*.34,y+thick*.4,long*.32,thick*.2);at-=thick+1
    }else{
      const g=c.createLinearGradient(at,0,at+thick,0);g.addColorStop(0,tone(colour,-.45));g.addColorStop(.35,tone(colour,.2));g.addColorStop(1,tone(colour,-.55));c.fillStyle=g;c.fillRect(at,top-long,thick-1,long)
      for(const p of [.05,.16,.32,.78,.92])gold(at+2,at+thick-3,top-long*(1-p),p===.16||p===.78?4:3);c.fillStyle='#2a0f0a66';c.fillRect(at+4,top-long*.8,thick-9,long*.12);gold(at+thick*.25,at+thick*.72,top-long*.75,4);at+=thick
    }
  }
}
/** Newton's prism on a stand of brass. */
const glassAt=({top,high})=>[top-high+92,92]
function prism(c,{x,top:edge,high}){
  const top=edge-14,[y,r]=glassAt({top:edge,high}),p=[[x,y-r],[x+r*.92,y+r*.62],[x-r*.92,y+r*.62]]
  const brass=(a,b)=>{const g=c.createLinearGradient(a,0,b,0);g.addColorStop(0,'#8a6421');g.addColorStop(.35,'#f3d98c');g.addColorStop(1,'#73501a');return g}
  c.fillStyle='#3c2416';c.beginPath();c.moveTo(x-84,top-2);c.lineTo(x-72,top-22);c.lineTo(x+72,top-22);c.lineTo(x+84,top-2);c.fill();c.fillStyle='#5a3823';c.fillRect(x-72,top-26,144,6)
  c.fillStyle=brass(x-9,x+9);c.fillRect(x-8,y+r*.62,16,top-26-y-r*.62);c.fillStyle=brass(x-28,x+28);c.beginPath();c.ellipse(x,top-27,28,8,0,0,7);c.fill();c.beginPath();c.ellipse(x,top-90,14,10,0,0,7);c.fill()
  c.fillStyle=brass(x-r,x+r);c.fillRect(x-r*.98,y+r*.62-2,r*1.96,11)
  const glass=c.createLinearGradient(x-r,y-r,x+r,y+r);glass.addColorStop(0,'#eaf8ffb0');glass.addColorStop(.45,'#9fd0de55');glass.addColorStop(1,'#d9f3ff99')
  c.fillStyle=glass;c.strokeStyle='#f4fcff';c.lineWidth=3;c.lineJoin='round';c.beginPath();p.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.closePath();c.fill();c.stroke()
  c.fillStyle='#ffffff55';c.beginPath();c.moveTo(x-4,y-r+18);c.lineTo(x-r*.72,y+r*.5);c.lineTo(x-r*.55,y+r*.5);c.lineTo(x+4,y-r+30);c.fill()
}
/** The ray that enters it and the colours that leave it, on the wall. */
function rays(c,p){
  const {x}=p,[y,r]=glassAt(p),into=[x-r*.42,y-r*.06],out=[x+r*.42,y-r*.1]
  c.save();c.globalCompositeOperation='screen'
  const from=[-20,y+190],ray=c.createLinearGradient(...from,...into);ray.addColorStop(0,'#fff4d8aa');ray.addColorStop(1,'#ffffff')
  for(const [w,a,b] of [[30,.16,12],[13,.3,4],[6,1,1]]){c.filter=`blur(${b}px)`;c.globalAlpha=a;c.strokeStyle=ray;c.lineWidth=w;c.beginPath();c.moveTo(...from);c.lineTo(...into);c.stroke()}
  // The colours, red bent least
  const colours=['#ff2d22','#ff7a18','#ffd21c','#58d63a','#1fb7e8','#3f56f0','#8a35dc'],far=W+40,a0=.05,a1=.27,n=colours.length
  for(const [b,a] of [[14,.4],[3,.85]]){
    c.filter=`blur(${b}px)`;c.globalAlpha=a
    colours.forEach((colour,i)=>{const at=t=>out[1]+(far-out[0])*Math.tan(a0+(a1-a0)*t);const g=c.createLinearGradient(out[0],0,far,0);g.addColorStop(0,colour);g.addColorStop(1,colour+'99');c.fillStyle=g;c.beginPath();c.moveTo(out[0],out[1]-5+10*i/n);c.lineTo(far,at(i/n));c.lineTo(far,at((i+1.25)/n));c.lineTo(out[0],out[1]-5+10*(i+1)/n);c.fill()})
  }
  c.restore()
}
export async function paintRoom(room){
  const [canvas,c]=sheet(),[things,t]=sheet(),[shade,s]=sheet()
  wall(c,room);floor(c,room)
  const loaded=await Promise.all(room.pieces.map(async p=>{if(!p.url)return null;const i=new Image();i.src=p.url;await i.decode();return i}))
  const foot=y=>Math.max(y+70,ground+66),stands=p=>!room.table&&!p.scroll,flat=p=>p.scroll||p.frame||p.volumes
  room.pieces.forEach((p,i)=>{
    const image=loaded[i]
    if(p.scroll)return scroll(c,image,p.x,p.high)
    if(p.frame)return frame(c,image,p)
    if(p.volumes)return
    // Shadow of the piece and its plinth on the wall
    const w=image?p.high*image.width/image.height:0
    if(stands(p))s.fillRect((p.foot||p.x)-p.wide/2,p.top,p.wide,ground-p.top)
    if(image)s.drawImage(image,p.x-w/2,p.top-p.high-6,w,p.high)
  })
  s.globalCompositeOperation='source-in';s.fillStyle='#000';s.fillRect(0,0,W,H)
  const low=room.table?behind:ground
  c.save();c.beginPath();c.rect(0,0,W,low);c.clip();c.filter='blur(20px)';c.globalAlpha=.36;c.drawImage(shade,30,20);c.restore()
  for(const p of room.pieces)if(p.prism)rays(c,p)
  if(room.table)table(c,room)
  room.pieces.forEach((p,i)=>{
    if(p.volumes)return books(t,p)
    if(flat(p))return
    if(stands(p))plinth(t,p.foot||p.x,p.top,p.wide,foot(p.top),room.plinth)
    const image=loaded[i]
    if(!image)return
    const w=p.high*image.width/image.height,y=p.top-(stands(p)?8:0)
// The shadow follows the lower edge of the piece.
    const [dark,d]=sheet(Math.ceil(w)+80,120);d.drawImage(image,0,image.height*(1-70/p.high),image.width,image.height*70/p.high,40,20,w,70);d.globalCompositeOperation='source-in';d.fillRect(0,0,dark.width,120)
    for(const [b,a,x0,y0] of [[11,.4,8,12],[3,.5,2,4]]){t.save();t.filter=`blur(${b}px)`;t.globalAlpha=a;t.drawImage(dark,p.x-w/2-40+x0,y-90+y0);t.restore()}
    t.drawImage(image,p.x-w/2,y-p.high,w,p.high)
  })
  // The polished floor mirrors what stands on it.
  const [mirror,m]=sheet()
  room.pieces.forEach((p,i)=>{if(flat(p)||p.prism)return;const f=stands(p)?foot(p.top):p.top-6,h=(stands(p)?H:front)-f,w=stands(p)?p.wide:p.high*loaded[i].width/loaded[i].height;m.save();m.beginPath();m.rect((p.foot||p.x)-w/2-40,f,w+80,h);m.clip();m.translate(0,2*f);m.scale(1,-1);m.drawImage(things,0,0);m.restore()})
  m.globalCompositeOperation='destination-in';m.fillStyle=down(m,room.table?770:ground+60,room.table?front:H,[0,'#000'],[1,'#0000']);m.fillRect(0,0,W,H)
  c.save();c.filter='blur(5px)';c.globalAlpha=.3;c.drawImage(mirror,0,0);c.restore()
  c.drawImage(things,0,0)
  for(const p of room.pieces)if(p.prism)prism(c,p)
  // Light from above, darker corners
  c.save();c.globalCompositeOperation='soft-light';for(const p of room.pieces)pool(c,p.x,p.top-p.high*.6,300,420,room.light,.3);c.restore()
  const edge=c.createRadialGradient(W/2,H*.5,H*.5,W/2,H*.5,W*.66);edge.addColorStop(0,'#0000');edge.addColorStop(1,'#0000008c');c.fillStyle=edge;c.fillRect(0,0,W,H)
  return canvas.toDataURL('image/webp',.84)
}
