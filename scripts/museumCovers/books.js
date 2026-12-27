// Old bindings for the pictures of the museums: leather with raised bands and gilt tooling, cloth of the 19th century, vellum.
// Every back is drawn four times larger than it stands in the picture. Used by room.js.
const K=4,serif='"Liberation Serif","Times New Roman",serif'
const sheet=(w,h)=>{const canvas=Object.assign(document.createElement('canvas'),{width:Math.ceil(w),height:Math.ceil(h)}),c=canvas.getContext('2d');c.imageSmoothingQuality='high';return [canvas,c]}
const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))
const tone=(hex,by)=>`rgb(${rgb(hex).map(v=>Math.round(Math.max(0,Math.min(255,by>0?v+(255-v)*by:v*(1+by)))))})`
/** The same numbers for every run, so that the picture does not change. */
const dice=seed=>()=>{seed=seed+0x6d2b79f5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}

/** Spots and pores of the leather, or the threads of cloth, laid over what is drawn. */
function surface(c,w,h,random,cloth){
  c.save();c.globalCompositeOperation='source-atop'
  if(cloth){
    c.globalAlpha=.1
    for(let y=0;y<h;y+=3){c.fillStyle=random()<.5?'#000':'#fff';c.fillRect(0,y,w,1.4)}
    for(let x=0;x<w;x+=3){c.fillStyle=random()<.5?'#000':'#fff';c.fillRect(x,0,1.4,h)}
  }else{
    for(let i=0;i<w*h/900;i++){const r=4+random()*random()*26,x=random()*w,y=random()*h,g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,random()<.62?'#00000026':'#ffffff17');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}
    for(let i=0;i<w*h/26;i++){c.fillStyle=random()<.6?'#0000002b':'#ffffff1c';c.fillRect(random()*w,random()*h,1+random()*2,1+random()*1.5)}
  }
  c.restore()
}
/** A small tool of the gilder: a flower of four leaves with buds between them. */
function flower(c,x,y,r){
  c.save();c.translate(x,y)
  for(let i=0;i<4;i++){
    c.rotate(Math.PI/2)
    c.beginPath();c.moveTo(0,-r*.14);c.bezierCurveTo(r*.46,-r*.36,r*.3,-r*.78,0,-r);c.bezierCurveTo(-r*.3,-r*.78,-r*.46,-r*.36,0,-r*.14);c.fill()
    c.save();c.rotate(Math.PI/4);c.beginPath();c.moveTo(0,-r*.2);c.lineTo(0,-r*.56);c.stroke();c.beginPath();c.arc(0,-r*.66,r*.11,0,7);c.fill();c.restore()
  }
  c.beginPath();c.arc(0,0,r*.13,0,7);c.fill();c.restore()
}
/** Sprigs in the four corners of a field. */
function corners(c,x,y,w,h,r){
  for(const [sx,sy] of [[1,1],[-1,1],[1,-1],[-1,-1]]){
    c.save();c.translate(sx>0?x:x+w,sy>0?y:y+h);c.scale(sx,sy)
    c.beginPath();c.moveTo(0,r);c.quadraticCurveTo(r*.15,r*.15,r,0);c.stroke()
    c.beginPath();c.moveTo(r*.12,r*.12);c.quadraticCurveTo(r*.62,r*.2,r*.72,r*.72);c.quadraticCurveTo(r*.2,r*.62,r*.12,r*.12);c.fill();c.restore()
  }
}
function words(c,text,x,y,wide,high,weight=''){
  const lines=text.split('/');let size=high/lines.length/1.08
  c.textAlign='center';c.textBaseline='middle';c.font=`${weight} 100px ${serif}`
  size=Math.min(size,...lines.map(line=>wide/c.measureText(line).width*100))
  c.font=`${weight} ${size}px ${serif}`;lines.forEach((line,i)=>c.fillText(line,x,y+(i-(lines.length-1)/2)*size*1.08))
}
/** The back of a book, standing, w x h in the picture. along: the title runs from head to foot, for a book that lies. */
function back({w,h,colour,label='#5a1712',title,author='',kind='leather',along,seed}){
  const random=dice(seed),W=w*K,H=h*K,[canvas,c]=sheet(W,H),[gilt,g]=sheet(W,H),light=kind==='vellum',cap=W*.045
  // Outline: the caps at head and foot are a little round
  const outline=()=>{c.beginPath();c.moveTo(0,cap);c.quadraticCurveTo(W/2,-cap*.9,W,cap);c.lineTo(W,H-cap*.5);c.quadraticCurveTo(W/2,H+cap*.4,0,H-cap*.5);c.closePath()}
  outline();c.fillStyle=colour;c.fill();surface(c,W,H,random,kind==='cloth')
  g.fillStyle=g.strokeStyle='#000';g.lineCap='round'
  const line=(y,t)=>g.fillRect(W*.03,y-t/2,W*.94,t),bands=[],unit=W/46
  const patch=(y,q,ground)=>{c.save();c.globalCompositeOperation='source-atop';c.fillStyle=ground;c.fillRect(W*.05,y,W*.9,q);c.restore()}
  if(along){
    // Bands stand across; the title lies between the second and the last but one.
    for(const p of [.09,.23,.77,.91])bands.push(H*p)
    if(kind==='leather'){patch(H*.27,H*.46,label);for(const y of [H*.27,H*.73])line(y,1.6*unit),line(y+(y<H/2?1:-1)*4*unit,.8*unit)}
    for(const p of [.16,.84])flower(g,W/2,H*p,Math.min(W*.3,H*.05))
    g.save();g.translate(W/2,H/2);g.rotate(Math.PI/2);words(g,title,0,W*.02,H*.4,W*.56);g.restore()
  }else if(kind==='cloth'){
    // Publisher's binding: a frame in gold, the title above, a flower below
    for(const [d,t] of [[.07,1.8],[.115,.8]]){g.lineWidth=t*unit;g.strokeRect(W*d,W*d*1.1,W*(1-2*d),H-W*d*2.2)}
    words(g,title,W/2,H*.2,W*.76,H*.17,'bold');g.fillRect(W*.3,H*.315,W*.4,1.1*unit)
    if(author)words(g,author,W/2,H*.358,W*.62,H*.06)
    flower(g,W/2,H*.68,W*.24);g.lineWidth=1.1*unit
    for(const s of [-1,1]){g.beginPath();g.moveTo(W/2,H*.68+s*W*.28);g.bezierCurveTo(W*.2,H*.68+s*W*.5,W*.8,H*.68+s*W*.56,W/2,H*.68+s*W*.78);g.stroke();g.beginPath();g.arc(W/2,H*.68+s*W*.85,1.8*unit,0,7);g.fill()}
    corners(g,W*.16,W*.17,W*.68,H-W*.34,W*.15)
  }else{
    for(let i=1;i<=5;i++)bands.push(H*(.03+.157*i))
    const field=i=>[i?bands[i-1]:H*.02,i<5?bands[i]:H*.965],[a,b]=field(1),[d,e]=field(2),gap=4.5*unit
    if(!light)patch(a+gap,b-a-2*gap,label)
    words(g,title,W/2,(a+b)/2,W*.8,(b-a)*.56,light?'':'bold')
    if(author)words(g,author,W/2,(d+e)/2,W*.7,(e-d)*.28)
    if(!light)for(let i=0;i<6;i++){
      const [y0,y1]=field(i),m=6.2*unit,q=y1-y0-2*m
      if(i!==1){g.lineWidth=.9*unit;g.strokeRect(W*.1,y0+m,W*.8,q);if(i!==2||!author){flower(g,W/2,(y0+y1)/2,Math.min(W*.27,q*.36));corners(g,W*.13,y0+m+W*.03,W*.74,q-W*.06,W*.13)}}
    }
    line(H*.972,2*unit);line(H*.986,.9*unit);line(H*.018,1.2*unit)
  }
  if(!light&&kind!=='cloth')for(const y of bands)for(const s of [-1,1])line(y+s*4.4*unit,.9*unit)
  // Gold leaf: brighter where the back turns to the light, rubbed off here and there. On vellum it is ink.
  g.globalCompositeOperation='source-in'
  if(light)g.fillStyle='#3a2416d9';else{const s=g.createLinearGradient(0,0,W,0);for(const [at,x] of [[0,'#8a6424'],[.2,'#d9b160'],[.36,'#fff0b8'],[.55,'#dcb465'],[.85,'#a67a31'],[1,'#6d4d1a']])s.addColorStop(at,x);g.fillStyle=s}
  g.fillRect(0,0,W,H);g.globalCompositeOperation='destination-out'
  for(let i=0;i<W*H/700;i++){g.fillStyle=`rgba(0,0,0,${random()*.5})`;g.beginPath();g.arc(random()*W,random()*H,.6+random()*1.9,0,7);g.fill()}
  c.save();c.globalCompositeOperation='source-atop'
  c.globalAlpha=.55;c.filter='brightness(0)';c.drawImage(gilt,0,-1.5);c.filter='none';c.globalAlpha=1;c.drawImage(gilt,0,0)
  // Raised bands over the cords
  for(const y of bands){
    const r=(light?2.4:3.1)*unit,s=c.createLinearGradient(0,y-r,0,y+r*2.1);s.addColorStop(0,'#ffffff00');s.addColorStop(.12,'#ffffff66');s.addColorStop(.36,'#ffffff1f');s.addColorStop(.6,'#0000004d');s.addColorStop(.72,'#00000075');s.addColorStop(1,'#00000000');c.fillStyle=s;c.fillRect(0,y-r,W,r*3.1)
  }
  // The round of the back
  const round=c.createLinearGradient(0,0,W,0);for(const [at,x] of [[0,'#000000b8'],[.07,'#00000070'],[.2,'#00000014'],[.33,'#ffffff3d'],[.44,'#ffffff1a'],[.62,'#0000001c'],[.86,'#00000078'],[1,'#000000d0']])round.addColorStop(at,x)
  c.fillStyle=round;c.fillRect(0,0,W,H)
  // Rubbed leather at head and foot, and the light from above
  for(const [y,q,x] of [[0,cap*2.6,'#ffffff40'],[H,-cap*2.2,'#00000066']]){const s=c.createLinearGradient(0,y,0,y+q);s.addColorStop(0,x);s.addColorStop(1,'#0000');c.fillStyle=s;c.fillRect(0,Math.min(y,y+q),W,Math.abs(q))}
  const fall=c.createLinearGradient(0,0,0,H);fall.addColorStop(0,'#ffffff12');fall.addColorStop(.5,'#0000');fall.addColorStop(1,'#0000004a');c.fillStyle=fall;c.fillRect(0,0,W,H)
  c.restore();return canvas
}
/**
 * Volumes on the table, their middle at x and their foot at top. Each: w thickness, h height, colour, title (/ breaks the line), and as wanted
 * author, label (colour of the title's leather), kind (leather, cloth, vellum). lying: they lie on each other, the first one below.
 */
export function books(c,{x,top,volumes,lying}){
  const wide=lying?Math.max(...volumes.map(v=>v.h)):volumes.reduce((n,v)=>n+v.w+1,0)
  c.save();c.filter='blur(10px)';c.fillStyle='#000000a8';c.fillRect(x-wide/2-2,top-9,wide+20,17);c.filter='blur(2.5px)';c.fillStyle='#000c';c.fillRect(x-wide/2+1,top-3,wide,5);c.restore()
  let at=lying?top:x-wide/2
  volumes.forEach((v,i)=>{
    const image=back({...v,along:lying,seed:v.w*977+v.h*31+i})
    if(lying){
      const y=at-v.w,a=x-v.h/2+(v.shift||0),deep=13
      // The cover on top, seen a little from above
      const up=c.createLinearGradient(0,y-deep,0,y);up.addColorStop(0,tone(v.colour,-.42));up.addColorStop(1,tone(v.colour,.1));c.fillStyle=up;c.beginPath();c.moveTo(a+1,y+1);c.lineTo(a+15,y-deep);c.lineTo(a+v.h-15,y-deep);c.lineTo(a+v.h-1,y+1);c.fill()
      // Turned so that the title reads from left to right
      c.save();c.translate(a,at);c.rotate(-Math.PI/2);c.drawImage(image,0,0,v.w,v.h);c.restore()
      const low=c.createLinearGradient(0,y,0,at);low.addColorStop(0,'#ffffff26');low.addColorStop(.35,'#0000');low.addColorStop(1,'#00000073');c.fillStyle=low;c.fillRect(a,y+1,v.h,v.w-1)
      at=y
    }else{
      const y=top-v.h,deep=11
      // Boards and the edge of the pages behind the back
      c.fillStyle=tone(v.colour,-.5);c.beginPath();c.moveTo(at,y+3);c.lineTo(at+4,y-deep);c.lineTo(at+v.w-4,y-deep);c.lineTo(at+v.w,y+3);c.fill()
      const page=c.createLinearGradient(0,y-deep,0,y+2);page.addColorStop(0,'#8f7a55');page.addColorStop(1,'#e4d3ab');c.fillStyle=page;c.beginPath();c.moveTo(at+4,y+3);c.lineTo(at+7,y-deep+1);c.lineTo(at+v.w-7,y-deep+1);c.lineTo(at+v.w-4,y+3);c.fill()
      c.strokeStyle='#6d583622';c.lineWidth=.7;for(let p=at+7;p<at+v.w-6;p+=2){c.beginPath();c.moveTo(p,y+2);c.lineTo(p,y-deep+1);c.stroke()}
      // Headband of red and white silk
      for(let p=at+6;p<at+v.w-6;p+=2){c.fillStyle=(p-at)%4<2?'#a03a2c':'#e9dcbd';c.fillRect(p,y-1,2,2.6)}
      c.drawImage(image,at,y,v.w,v.h);at+=v.w+1
    }
  })
}
