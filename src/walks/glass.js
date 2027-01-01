// Pictures for the churches: coloured windows of the twelfth and thirteenth century, the labyrinth, mosaics and woven cloth. Drawn new and much simpler than the
// originals; each window shows its subject with figures, not the real scenes.
import {person} from './legends.js'
const {PI,cos,sin,min,max,abs,round,sqrt,hypot}=Math
const luck=s=>()=>{s=s+0x6d2b79f5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}
const BLUE=['#1f4fb4','#2a62c8','#173f96','#2f74d2','#1b4aa6'],RED=['#b3201f','#c8302a','#8e1620'],GOLD='#e7b53a',WHITE='#ece6cc',GREEN='#2f8a55',PURPLE='#7b4390',LEAD='#0b0a0d'
const disc=(c,x,y,r)=>{c.beginPath();c.arc(x,y,r,0,7);c.fill()}
/** Many small panes of glass of slightly different colour, in lead. */
function mosaic(c,x0,y0,x1,y1,s,inks,next){
  const n=round((x1-x0)/s)+1,m=round((y1-y0)/s/.87)+1
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const x=x0+(i+(j%2)*.5-.5)*s,y=y0+j*s*.87;c.fillStyle=inks[next()*inks.length|0];c.beginPath();c.moveTo(x,y-s*.5);c.lineTo(x+s*.46,y);c.lineTo(x,y+s*.5);c.lineTo(x-s*.46,y);c.fill();if(next()<.3){c.fillStyle=RED[next()*3|0];disc(c,x+s*.5,y+s*.43,s*.16)}}
}
/** Light is not the same everywhere in an old window. */
function age(c,w,h,next){
  for(let i=0;i<46;i++){c.fillStyle=next()<.6?`rgba(4,6,18,${.16*next()})`:`rgba(255,250,225,${.13*next()})`;c.beginPath();c.ellipse(next()*w,next()*h,w*(.05+.2*next()),h*(.02+.05*next()),next()*3,0,7);c.fill()}
}
function border(c,w,h,b,next){
  c.fillStyle=LEAD;c.fillRect(0,0,w,b);c.fillRect(0,h-b,w,b);c.fillRect(0,0,b,h);c.fillRect(w-b,0,b,h)
  const bead=(x,y,i)=>{c.fillStyle=[RED[0],GREEN,BLUE[1],GOLD][i%4];c.fillRect(x+b*.16,y+b*.14,b*.68,b*.72);c.fillStyle=i%2?GOLD:WHITE;disc(c,x+b/2,y+b/2,b*.17)}
  for(let i=0;i<w/b;i++){bead(i*b,0,i);bead(i*b,h-b,i+1)}for(let i=1;i<h/b-1;i++){bead(0,i*b,i);bead(w-b,i*b,i+2)}
  c.strokeStyle=WHITE;c.lineWidth=b*.1;c.strokeRect(b*1.12,b*1.12,w-b*2.24,h-b*2.24)
}
const robes=[RED[1],GREEN,GOLD,PURPLE,WHITE,'#c56a2c'],cloaks=[GOLD,RED[0],WHITE,GREEN,BLUE[3]]
/** A small scene in a round or other frame: two or three people, or what the window tells of. */
function scene(c,x,y,r,kind,next){
  const base=y+r*.72,one=(dx,h,more)=>person(c,x+dx*r,base,h*r,{robe:robes[next()*6|0],cloak:cloaks[next()*5|0],hair:['#6b4020','#3a2414','#a5a098'][next()*3|0],beard:next()<.45,turn:next()<.5?-1:1,...more}),q=next()
  c.fillStyle='#8a6a2c';c.fillRect(x-r,base-r*.03,r*2,r*.4)
  if(kind==='ship'){c.fillStyle='#9fc0d8';c.fillRect(x-r,base-r*.3,r*2,r*.7);c.fillStyle='#b5792d';c.beginPath();c.moveTo(x-r*.8,base-r*.55);c.quadraticCurveTo(x,base+r*.3,x+r*.8,base-r*.55);c.fill();c.fillStyle=GOLD;c.fillRect(x-r*.38,base-r*.95,r*.76,r*.5);c.fillStyle=RED[0];c.beginPath();c.moveTo(x-r*.46,base-r*.95);c.lineTo(x,base-r*1.3);c.lineTo(x+r*.46,base-r*.95);c.fill()}
  else if(kind==='work'){c.fillStyle=WHITE;c.fillRect(x+r*.05,base-r*.5,r*.7,r*.1);c.fillRect(x+r*.12,base-r*.42,r*.08,r*.42);c.fillRect(x+r*.6,base-r*.42,r*.08,r*.42);for(let i=0;i<4;i++){c.fillStyle=GOLD;disc(c,x+r*(.16+i*.16),base-r*.56,r*.08)}one(-.3,1.35,{short:true});one(.62,1.15,{short:true,turn:-1})}
  else if(kind==='horse'||q<.12){c.fillStyle=WHITE;c.beginPath();c.ellipse(x,base-r*.52,r*.5,r*.2,0,0,7);c.fill();for(const d of [-.38,-.28,.28,.38])c.fillRect(x+d*r,base-r*.5,r*.08,r*.5);c.beginPath();c.moveTo(x+r*.36,base-r*.6);c.lineTo(x+r*.62,base-r*1.05);c.lineTo(x+r*.84,base-r*.86);c.lineTo(x+r*.52,base-r*.42);c.fill();person(c,x-r*.05,base-r*.46,r*1.05,{robe:RED[1],cloak:GREEN,pose:'sit',turn:1})}
  else if(q<.45){one(-.42,1.38);one(.36,1.3,{turn:-1,pose:next()<.4?'kneel':'stand'})}
  else if(q<.8){one(-.55,1.25);one(0,1.42,{halo:true});one(.55,1.22,{turn:-1})}
  else{c.fillStyle=WHITE;c.fillRect(x-r*.6,base-r*.5,r*1.2,r*.18);one(-.1,1.3,{halo:true,lady:next()<.5});one(.55,1.1,{turn:-1,pose:'kneel'})}
}
export const glass={
  /** A tall window of the lower walls: pictures in frames of changing shape, one above the other, on a ground of small blue and red panes. */
  medallions(c,w,h,{n=0,tale}){
    const next=luck(n*77+5),b=w*.075,form=n%4,rows=round(h/w*1.55),step=(h-b*2.6)/rows;c.fillStyle=LEAD;c.fillRect(0,0,w,h);mosaic(c,b,b,w-b,h-b,w*.05,BLUE,next)
    for(let j=0;j<rows;j++){const y=h-b*1.3-(j+.5)*step,two=form===1&&j%2||form===3,r=min(step*.46,(w-b*2)*(two?.22:.33))
      for(const x of two?[w*.28,w*.72]:[w*.5]){
        const shape=q=>{c.beginPath();if(form===0||form===1&&!two)c.arc(x,y,q,0,7);else if(form===2){for(let i=0;i<4;i++){const a=i*PI/2;c.arc(x+q*.5*cos(a),y+q*.5*sin(a),q*.56,a-PI*.62,a+PI*.62)}c.closePath()}else{c.moveTo(x,y-q*1.08);c.lineTo(x+q,y);c.lineTo(x,y+q*1.08);c.lineTo(x-q,y);c.closePath()}}
        for(const [q,ink] of [[1.16,LEAD],[1.13,RED[0]],[1.06,WHITE],[1.03,LEAD],[1,'#2857b6']]){c.fillStyle=ink;shape(r*q);c.fill()}
        c.save();shape(r);c.clip();scene(c,x,y,r,j===0&&tale==='work'?'work':tale==='ship'&&j%3===1?'ship':tale==='horse'&&j%3===0?'horse':'',next);c.restore()
      }
      if(!two)for(const s of [-1,1]){const x=w*.5+s*w*.33;c.fillStyle=LEAD;disc(c,x,y+step*.5,w*.075);c.fillStyle=j%2?GREEN:RED[1];disc(c,x,y+step*.5,w*.066);c.fillStyle=GOLD;for(let i=0;i<4;i++){const a=(i+.5)*PI/2;c.beginPath();c.ellipse(x+w*.03*cos(a),y+step*.5+w*.03*sin(a),w*.026,w*.014,a,0,7);c.fill()}}
    }
    border(c,w,h,b,next);age(c,w,h,next);c.strokeStyle='rgba(6,6,10,.85)';c.lineWidth=max(2,w*.012);for(let j=1;j<rows;j++){const y=h-b*1.3-j*step;c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}
  },
  /** One large figure in a window high above, with the donors below. */
  saint(c,w,h,{n=0,who,lady=n%5===2}){
    const next=luck(n*31+9),b=w*.1;c.fillStyle=LEAD;c.fillRect(0,0,w,h);mosaic(c,b,b,w-b,h-b,w*.075,n%3===1?[...RED,RED[1]]:BLUE,next)
    c.fillStyle=LEAD;c.fillRect(b,h*.8,w-b*2,h*.2-b);c.fillStyle='#2a5cc0';c.fillRect(b*1.2,h*.815,w-b*2.4,h*.17-b);person(c,w*.36,h*.955,h*.115,{robe:robes[n%6],cloak:GOLD,turn:1});person(c,w*.64,h*.955,h*.11,{robe:robes[(n+3)%6],cloak:RED[0],turn:-1})
    c.fillStyle=GOLD;c.fillRect(b,h*.785,w-b*2,h*.012);c.strokeStyle=WHITE;c.lineWidth=w*.03;c.beginPath();c.moveTo(w*.17,h*.78);c.lineTo(w*.17,h*.24);c.quadraticCurveTo(w*.2,h*.13,w*.5,h*.09);c.quadraticCurveTo(w*.8,h*.13,w*.83,h*.24);c.lineTo(w*.83,h*.78);c.stroke()
    person(c,w*.5,h*.775,min(h*.6,w*1.95),{robe:robes[(n*2+1)%6],cloak:cloaks[n%5],halo:true,lady,beard:!lady&&n%3<2,crown:who==='king',hair:n%2?'#5a3a1c':'#b9b2a2',turn:n%2?1:-1,holds:lady?undefined:['book','staff','book','sword'][n%4],wide:1.05})
    border(c,w,h,b,next);age(c,w,h,next);c.strokeStyle='rgba(6,6,10,.9)';c.lineWidth=max(2,w*.014);for(let j=1;j<9;j++){c.beginPath();c.moveTo(0,h*j/9);c.lineTo(w,h*j/9);c.stroke()}
  },
  /** Mary with the child in front of blue glass: the beautiful window. */
  virgin(c,w,h){
    const next=luck(1180),b=w*.09;c.fillStyle=LEAD;c.fillRect(0,0,w,h);mosaic(c,b,b,w-b,h-b,w*.05,['#1f4fb4','#274fae','#173f96'],next);c.fillStyle='#a31d20';c.fillRect(w*.27,h*.22,w*.46,h*.5);mosaic(c,w*.29,h*.23,w*.71,h*.7,w*.05,RED,next)
    for(let i=0;i<4;i++)for(const s of [-1,1])person(c,w*(.5+s*.32),h*(.38+i*.135),h*.115,{robe:robes[(i+(s>0?2:0))%6],cloak:WHITE,halo:true,wings:true,turn:-s})
    c.fillStyle=GOLD;c.fillRect(w*.3,h*.52,w*.4,h*.2);c.fillStyle=LEAD;c.fillRect(w*.33,h*.54,w*.34,h*.16)
    c.fillStyle='#8fc4ec';c.beginPath();c.moveTo(w*.5,h*.255);c.quadraticCurveTo(w*.66,h*.29,w*.66,h*.44);c.lineTo(w*.71,h*.7);c.lineTo(w*.29,h*.7);c.lineTo(w*.34,h*.44);c.quadraticCurveTo(w*.34,h*.29,w*.5,h*.255);c.fill();c.fillStyle='#a9d6f4';for(const x of [.38,.46,.54,.62]){c.beginPath();c.moveTo(w*.5,h*.36);c.lineTo(w*(x+.015),h*.7);c.lineTo(w*(x-.015),h*.7);c.fill()}
    c.fillStyle=RED[1];disc(c,w*.5,h*.27,w*.145);c.fillStyle=WHITE;c.beginPath();c.ellipse(w*.5,h*.275,w*.075,h*.035,0,0,7);c.fill();c.fillStyle='#d9ae86';c.beginPath();c.ellipse(w*.5,h*.28,w*.05,h*.028,0,0,7);c.fill();c.fillStyle=GOLD;c.fillRect(w*.42,h*.233,w*.16,h*.014);for(let i=0;i<5;i++)disc(c,w*(.43+i*.035),h*.23,w*.012)
    c.fillStyle='#14141c';disc(c,w*.48,h*.279,w*.006);disc(c,w*.52,h*.279,w*.006);person(c,w*.5,h*.575,h*.17,{robe:'#b3742c',cloak:GOLD,halo:true,pose:'sit'})
    for(let i=0;i<3;i++){const x=w*(.24+i*.26),y=h*.83;c.fillStyle=LEAD;disc(c,x,y,w*.12);c.fillStyle='#2b60c6';disc(c,x,y,w*.11);c.save();c.beginPath();c.arc(x,y,w*.11,0,7);c.clip();scene(c,x,y,w*.11,'',next);c.restore()}
    border(c,w,h,b,next);age(c,w,h,next)
  },
  /** A rose of twelve rays. inks: 'north' with the lilies of France, 'south', 'west'. Only the glass; the stone stands before it. */
  rose(c,w,h,{n=0}){
    const next=luck(n+400),X=w/2,Y=h/2,R=w/2,g=[['#c42a26','#1f4fb4',GOLD],['#2457ba','#b3201f',WHITE],['#1f4fb4','#b3201f',GREEN]][n%3];c.fillStyle=LEAD;c.fillRect(0,0,w,h);c.save();c.beginPath();c.arc(X,Y,R,0,7);c.clip();mosaic(c,0,0,w,h,w*.026,BLUE,next)
    for(let i=0;i<12;i++){const a=i/12*2*PI+PI/12;c.save();c.translate(X,Y);c.rotate(a);
      for(const [d,r,ink] of [[.86,.125,g[0]],[.6,.105,g[1]],[.39,.085,g[0]]]){c.fillStyle=LEAD;disc(c,0,-d*R,r*R*1.1);c.fillStyle=WHITE;disc(c,0,-d*R,r*R*1.05);c.fillStyle=ink;if(d===.6&&n===0){c.fillRect(-r*R,-d*R-r*R,r*R*2,r*R*2)}else disc(c,0,-d*R,r*R);c.save();c.beginPath();c.arc(0,-d*R,r*R,0,7);c.clip();
        if(d===.39||d===.86){c.save();c.translate(0,-d*R);c.rotate(-a);person(c,0,r*R*.95,r*R*1.9,{robe:robes[(i*2+n)%6],cloak:cloaks[(i+n)%5],halo:true,crown:n===0&&d===.39,wings:n===1&&i%2===0});c.restore()}
        else{c.fillStyle=g[2];for(let q=0;q<3;q++){const e=(q-1)*.8;c.beginPath();c.ellipse(sin(e)*r*R*.42,-d*R-cos(e)*r*R*.3,r*R*.16,r*R*.44,e,0,7);c.fill()}c.fillRect(-r*R*.4,-d*R+r*R*.1,r*R*.8,r*R*.12)}c.restore()}
      c.restore()}
    c.fillStyle=LEAD;disc(c,X,Y,R*.24);c.fillStyle=GOLD;disc(c,X,Y,R*.225);c.fillStyle=g[1];disc(c,X,Y,R*.2);person(c,X,Y+R*.17,R*.34,{robe:n===0?'#3b78c8':RED[1],cloak:n===0?'#8fb8e0':GREEN,halo:true,crown:n===0,lady:n===0,pose:'sit',beard:n!==0});c.restore();age(c,w,h,next)
  },
  /** The labyrinth of Chartres: one way through eleven rings, from the entrance below to the middle. Dark stone between, light stone to walk on. */
  labyrinth(c,w,h){
    const X=w/2,Y=h/2,R=w*.485,step=R*.77/11,next=luck(1205),stone='#c3b89c',dark='#3b4046';c.fillStyle='#b9ae92';c.fillRect(0,0,w,h);c.fillStyle=dark;disc(c,X,Y,R)
    for(let i=0;i<113;i++){const a=(i+.5)/113*2*PI;disc(c,X+R*1.006*cos(a),Y+R*1.006*sin(a),R*.0145)}
    // The rings in the order in which one walks them, a quarter at a time (1 lies outside), and the arms at which the way turns back.
    const way=[5,6,7,7,8,8,9,10,11,11,10,9,9,10,11,11,10,9,8,8,7,6,6,5,4,4,3,2,1,1,2,3,3,2,1,1,2,3,4,4,5,5,6,7],r=i=>R-(i-.5)*step,pts=[[-step/2,R*1.02],[-step/2,r(5)]];let q=0,dir=1
    way.forEach((g,i)=>{const s=r(g),off=e=>{const o=e===0?(g<5?1.5:.5)*step:e===4?(g>7?1.5:.5)*step:step*.5;return o/s},a0=off(q),a1=off(q+1),from=q*PI/2+a0,to=(q+1)*PI/2-a1,list=[];for(let t=0;t<=16;t++){const a=from+(to-from)*t/16;list.push([-s*sin(a),s*cos(a)])}if(dir<0)list.reverse();pts.push(...list);const n=way[i+1];if(n===undefined)return;const turn=n!==g&&true;if(turn)dir=-dir;else q+=dir})
    pts.push([step/2,0]);c.strokeStyle=stone;c.lineWidth=step*.78;c.lineJoin='round';c.beginPath();for(const [x,y] of pts)c.lineTo(X+x,Y+y);c.stroke()
    const m=R*.23;c.fillStyle=stone;disc(c,X,Y,m*.55);for(let i=0;i<6;i++){const a=(i+.5)/6*2*PI+PI/6*0;disc(c,X+m*.6*cos(a+PI/3),Y+m*.6*sin(a+PI/3),m*.34)}
    for(let i=0;i<900;i++){c.fillStyle=next()<.5?`rgba(70,60,40,${.1*next()})`:`rgba(255,245,220,${.09*next()})`;c.fillRect(next()*w,next()*h,w*.05*next(),h*.02*next())}
  },
  /** One field of the dome of St Peter's between two ribs, narrow above: saints, angels and stars in mosaic. The picture is stretched, its top narrows on the wall. */
  cupola(c,w,h,{n=0}){
    const next=luck(n+1589);c.fillStyle='#c99a44';c.fillRect(0,0,w,h);const tier=(y0,y1,ink)=>{c.fillStyle='#8a642a';c.fillRect(w*.04,h*y0,w*.92,h*(y1-y0));c.fillStyle='#f0d084';c.fillRect(w*.07,h*(y0+.008),w*.86,h*(y1-y0-.016));c.fillStyle=ink;c.fillRect(w*.11,h*(y0+.016),w*.78,h*(y1-y0-.032))}
    tier(.8,.98,'#3d6a9c');person(c,w/2,h*.985,h*.16,{robe:robes[n%6],cloak:cloaks[(n+1)%5],halo:true,beard:n%4>0,lady:n%8===4,hair:n%2?'#6b4a2a':'#c9c2b2',wide:.62,holds:'book'});tier(.52,.78,'#6f9cc4');person(c,w/2,h*.765,h*.22,{robe:robes[(n+2)%6],cloak:cloaks[n%5],halo:true,lady:n%8===0,beard:n%8!==0,pose:'sit',wide:.66,turn:n%2?1:-1})
    tier(.36,.5,'#d9b25c');c.fillStyle='#5b83b4';c.beginPath();c.ellipse(w/2,h*.43,w*.3,h*.05,0,0,7);c.fill();for(const s of [-1,1]){c.fillStyle='#f3ead2';c.beginPath();c.ellipse(w*(.5+s*.17),h*.435,w*.12,h*.02,s*.5,0,7);c.fill()}c.fillStyle='#d9a882';c.beginPath();c.ellipse(w/2,h*.425,w*.085,h*.018,0,0,7);c.fill()
    tier(.19,.34,'#2f5a92');person(c,w/2,h*.335,h*.13,{robe:'#efe4c8',cloak:robes[n%6],wings:true,wide:.7});tier(.05,.17,'#24487e');for(let i=0;i<9;i++){c.fillStyle='#f3d582';c.beginPath();c.ellipse(w*(.2+.6*next()),h*(.07+.08*next()),w*.03,h*.0045,0,0,7);c.fill()}
  },
  /** A writer of the Gospels in a round of mosaic. */
  evangelist(c,w,h,{n=0}){
    const X=w/2;c.fillStyle='#8a642a';disc(c,X,X,w*.5);c.fillStyle='#f0d084';disc(c,X,X,w*.485);c.fillStyle='#c9953c';disc(c,X,X,w*.44);c.save();c.beginPath();c.arc(X,X,w*.44,0,7);c.clip();const next=luck(n+9);for(let i=0;i<1500;i++){c.fillStyle=next()<.5?'rgba(255,232,160,.3)':'rgba(120,80,20,.25)';c.fillRect(next()*w,next()*h,w*.012,w*.012)}c.fillStyle='#e9e6dc';for(let i=0;i<9;i++)disc(c,w*(.06+.11*i),h*(.9+.03*(i%2)),w*.1)
    person(c,X*.96,h*.95,h*.76,{robe:['#b04a3a','#3f6aa0','#4f7a4a','#b3443c'][n],cloak:['#3f6aa0','#d9a63c','#a33a4a','#3c7a5c'][n],halo:true,beard:n<3,hair:['#c9c2b2','#4a3020','#6b4a2a','#7a5230'][n],pose:'sit',holds:'book',turn:n%2?-1:1});const x=w*(n%2?.24:.77),y=h*.68;c.fillStyle=['#efe4c8','#c98a3c','#b0814e','#3a3430'][n];c.beginPath();c.ellipse(x,y,w*.12,h*.075,0,0,7);c.fill();disc(c,x+w*(n%2?.08:-.08),y-h*.07,w*.055);c.restore()
  },
  /** An altarpiece in mosaic or oil: a saint carried up, people below. */
  altarpiece(c,w,h,{n=0}){
    const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#e0b866');g.addColorStop(.4,'#7f7a78');g.addColorStop(1,'#2a221c');c.fillStyle=g;c.fillRect(0,0,w,h);const next=luck(n+70);for(let i=0;i<40;i++){c.fillStyle=`rgba(${next()<.5?'240,215,160':'90,80,90'},.18)`;c.beginPath();c.ellipse(next()*w,h*.5*next(),w*.2*next(),h*.05,0,0,7);c.fill()}
    for(let i=0;i<6;i++)person(c,w*(.1+.16*i),h*(.97+.02*(i%2)),h*(.38+.04*(i%3)),{robe:robes[(i+n)%6],cloak:cloaks[(i*2+n)%5],beard:i%2>0,turn:i<3?1:-1,holds:i%3===1?'raise':undefined,pose:i%3===2?'kneel':'stand'});person(c,w*.5,h*.53,h*.4,{robe:['#e9e0c8','#b5483a','#3f6aa0'][n%3],cloak:['#3f6aa0','#e9e0c8','#d9a63c'][n%3],halo:true,holds:'raise',lady:n%3===0});for(const s of [-1,1])person(c,w*(.5+s*.3),h*.36,h*.2,{robe:'#e6c9a0',cloak:'#c98a7a',wings:true,turn:-s});c.fillStyle='rgba(60,36,10,.14)';c.fillRect(0,0,w,h)
  },
  /** The window behind the chair of Peter: the dove in rays of amber glass. */
  dove(c,w,h){
    const X=w/2,Y=h/2,g=c.createRadialGradient(X,Y,0,X,Y,w*.5);g.addColorStop(0,'#fffbe4');g.addColorStop(.35,'#ffdf8a');g.addColorStop(1,'#d07a1c');c.fillStyle=g;c.fillRect(0,0,w,h);c.strokeStyle='rgba(120,64,14,.75)';c.lineWidth=w*.008;for(let i=0;i<12;i++){const a=i/12*2*PI;c.beginPath();c.moveTo(X+w*.14*cos(a),Y+h*.14*sin(a));c.lineTo(X+w*.6*cos(a),Y+h*.6*sin(a));c.stroke()}for(const r of [.3,.42]){c.beginPath();c.ellipse(X,Y,w*r,h*r,0,0,7);c.stroke()}
    c.fillStyle='#fffdf4';c.strokeStyle='#b0843c';c.lineWidth=w*.006;c.beginPath();c.moveTo(X,Y-h*.1);c.quadraticCurveTo(X+w*.08,Y-h*.1,X+w*.27,Y-h*.15);c.quadraticCurveTo(X+w*.2,Y+h*.01,X+w*.05,Y+h*.04);c.lineTo(X+w*.06,Y+h*.13);c.lineTo(X-w*.06,Y+h*.13);c.lineTo(X-w*.05,Y+h*.04);c.quadraticCurveTo(X-w*.2,Y+h*.01,X-w*.27,Y-h*.15);c.quadraticCurveTo(X-w*.08,Y-h*.1,X,Y-h*.1);c.fill();c.stroke()
  },
  /** The crown of the dome of Hagia Sophia: a cross among stars, on gold. */
  heaven(c,w,h){
    const X=w/2,Y=h/2,next=luck(563);c.fillStyle='#d3a044';c.fillRect(0,0,w,h);for(let i=0;i<5200;i++){c.fillStyle=['#e9bd5c','#c08a34','#f3d27e','#a97627'][next()*4|0];c.globalAlpha=.55;c.fillRect(next()*w,next()*h,w*.008,w*.008)}c.globalAlpha=1
    for(const [r,ink] of [[.48,'#22406e'],[.465,'#f0dfae'],[.45,'#7c2a22'],[.43,'#f0dfae'],[.42,'#24457a']]){c.fillStyle=ink;disc(c,X,Y,w*r)}for(let i=0;i<90;i++){const a=next()*7,r=w*.4*sqrt(next());c.fillStyle='#f3d582';disc(c,X+r*cos(a),Y+r*sin(a),w*.004+w*.003*next())}
    for(let i=0;i<4;i++){c.save();c.translate(X,Y);c.rotate(i*PI/2);for(const [q,ink] of [[1,'#8a5a1c'],[.8,'#f0c65a']]){c.fillStyle=ink;c.beginPath();c.moveTo(-w*.025*q,0);c.lineTo(-w*.05*q,-w*.36*(.95+.05*q));c.lineTo(w*.05*q,-w*.36*(.95+.05*q));c.lineTo(w*.025*q,0);c.fill()}for(let j=1;j<6;j++){c.fillStyle=j%2?'#a32a26':'#2b5aa4';disc(c,0,-w*.06*j,w*.013);c.fillStyle='#fff6dd';disc(c,-w*.022,-w*(.06*j+.03),w*.005);disc(c,w*.022,-w*(.06*j+.03),w*.005)}c.restore()}
  },
  /** Heads of angels, prophets and apostles in round frames, on the silver beam of the screen. */
  busts(c,w,h){for(let i=0;i<12;i++){const x=(i+.5)*w/12,y=h/2,r=h*.47;c.fillStyle='#8a6424';disc(c,x,y,r);c.fillStyle='#edc768';disc(c,x,y,r*.94);c.fillStyle='#22406e';disc(c,x,y,r*.8);c.save();c.beginPath();c.arc(x,y,r*.8,0,7);c.clip();const mid=i===5||i===6,wing=i%4===1;person(c,x,y+r*3.1,r*3.7,{robe:mid?(i===5?'#6a2545':'#2f4f8a'):robes[i%6],cloak:mid?'#2f4f8a':'#e8dcc0',halo:true,lady:i===6,wings:wing,beard:!wing&&i!==6,hair:i%3?'#4a3020':'#b9b2a2',turn:i<6?1:-1});c.restore()}},
  /** Woven silk before the altar: Christ between Peter and Paul, in gold on purple. */
  altarcloth(c,w,h){
    c.fillStyle='#5b1f4a';c.fillRect(0,0,w,h);c.strokeStyle=GOLD;c.lineWidth=h*.02;c.strokeRect(h*.03,h*.03,w-h*.06,h-h*.06);for(let i=0;i<3;i++){const x=w*(.2+.3*i);c.lineWidth=h*.014;c.beginPath();c.moveTo(x-w*.1,h*.9);c.lineTo(x-w*.1,h*.4);c.arc(x,h*.4,w*.1,PI,0);c.lineTo(x+w*.1,h*.9);c.stroke()}
    person(c,w*.5,h*.9,h*.68,{robe:'#d9a63c',cloak:'#7a2c6a',halo:true,beard:true,holds:'book'});person(c,w*.2,h*.9,h*.6,{robe:'#e8dcc0',cloak:'#cfc3a4',halo:true,beard:true,hair:'#b9b2a2',holds:'staff'});person(c,w*.8,h*.9,h*.6,{robe:'#e8dcc0',cloak:'#cfc3a4',halo:true,beard:true,holds:'book',turn:-1})
  },
  /** A marble window with small panes, as in Justinian's churches: daylight behind it. */
  lattice(c,w,h,{n=4}){
    const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#eaf2fa');g.addColorStop(1,'#fdf3dc');c.fillStyle='#57503f';c.fillRect(0,0,w,h);const s=w/n,m=round(h/s),t=h/m;c.fillStyle=g;for(let i=0;i<n;i++)for(let j=0;j<m;j++)c.fillRect((i+.11)*s,(j+.11)*t,s*.78,t*.78)
  },
  /** Clear panes in lead, for the windows of the seventeenth century. */
  panes(c,w,h,{n=8}){
    const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#dfeaf6');g.addColorStop(1,'#fff6e2');c.fillStyle=g;c.fillRect(0,0,w,h);c.strokeStyle='#6d675c';c.lineWidth=max(1,w*.008);const s=w/n,m=round(h/s);for(let i=1;i<n;i++){c.beginPath();c.moveTo(i*s,0);c.lineTo(i*s,h);c.stroke()}for(let j=1;j<m;j++){c.beginPath();c.moveTo(0,j*h/m);c.lineTo(w,j*h/m);c.stroke()}
    c.lineWidth=w*.03;c.strokeStyle='#8b8271';for(const x of [1/3,2/3]){c.beginPath();c.moveTo(x*w,0);c.lineTo(x*w,h);c.stroke()}for(const y of [.25,.5,.75]){c.beginPath();c.moveTo(0,y*h);c.lineTo(w,y*h);c.stroke()}
  }
}
