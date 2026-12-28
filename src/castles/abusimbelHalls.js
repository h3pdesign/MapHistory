import {PLAIN,PLASTER} from './kit.js'
import {figure,PAINT} from './egypt.js'
import {mix,rooms} from './abusimbelRock.js'

// The halls inside, cut into the rock. They show where the hill is cut open. Depths and widths from the plans, heights from a measured section up to the
// great hall and estimated behind it. Colours are shown in every year, though little of
// them is left. Since 1968 the halls stand as a box of blocks under a dome of concrete, with air around it.
const ROOM='#d9bb8e',CONCRETE='#a9a59b'
/** Walls of a room as surfaces for reliefs, b from the floor up; w counts into the rock. The viewer stands in the room. */
const surfaces=F=>({
  right:(u,w0,w1,y0,y1)=>(a,b)=>F.p(u-.03,mix(y0,y1,b),-mix(w1,w0,a)),
  left:(u,w0,w1,y0,y1)=>(a,b)=>F.p(u+.03,mix(y0,y1,b),-mix(w0,w1,a)),
  back:(w,u0,u1,y0,y1)=>(a,b)=>F.p(mix(u0,u1,a),mix(y0,y1,b),-w+.03),
  door:(w,u0,u1,y0,y1)=>(a,b)=>F.p(mix(u1,u0,a),mix(y0,y1,b),-w-.03),
  above:(y,u0,u1,w0,w1)=>(a,b)=>F.p(mix(u1,u0,a),y-.03,-mix(w0,w1,b))
})
/** Draws the rooms twice: cut into rock until 1967, then as a hollow box in the air under the dome. */
function hollow(k,F,boxes,pillars,dome,front){
  const ink={ink:ROOM,kind:PLAIN}
  k.using({...ink,part:'room',span:[-1e4,1967]},()=>rooms(k,F,boxes,pillars))
  k.using({ink:CONCRETE,kind:PLASTER,part:'room',span:[1968,1e4]},()=>{
    // The dome, a room of its own, and the way in through the front.
    const {w,wide,long,high,floor}=dome,n=36,m=10,q=(i,j)=>{const a=i/n*2*Math.PI,b=j/m*Math.PI/2,r=Math.cos(b)**.8;return F.p(Math.sin(a)*wide*r,floor+(high-floor)*Math.sin(b),-(w+Math.cos(a)*long*r))}
    for(let i=0;i<n;i++){for(let j=0;j<m;j++)k.quad(q(i,j),q(i,j+1),q(i+1,j+1),q(i+1,j));k.tri(q(i,0),q(i+1,0),F.p(0,floor,-w),[[0,0],[1,0],[0,1]])}
  })
  k.using({...ink,part:'room',span:[1968,1e4]},()=>rooms(k,F,front))
  k.using({...ink,part:'core',span:[1968,1e4]},()=>{
    rooms(k,F,boxes,pillars)
    k.using({ink:'#b9ab94',kind:PLASTER},()=>rooms(k,F,boxes.map(([a,b,c,d,e,f])=>[a-1,b+1,Math.max(boxes[0][2],c-1),d+1,Math.max(dome.floor+.02,e-1.2),f+1]),[],{turned:true}))
  })
}

export function greatHalls(k,F,e,{named}){
  const H=7.7,S=7.2,s=surfaces(F),mirrored=list=>list.flatMap(([a,b,...r])=>[[a,b,...r],[-b,-a,...r]])
  const boxes=[[-1.32,1.32,-.15,5.8,0,6.28],[-8.15,8.15,5.8,23.8,0,H],[-1.6,1.6,23.8,27,0,5.6],[-6,6,27,35,0,S],[-1.1,1.1,35,36.7,0,4.4],...mirrored([[4,5.1,35,36.7,0,3.4]]),[-6,6,36.7,39.7,0,6.4],[-.9,.9,39.7,40.5,0,3.6],[-2,2,40.5,48.4,0,4.6],...mirrored([[3.9,4.7,39.7,40.5,0,2.6],[3.3,5.3,40.5,43.3,0,3.4]]),
    // Store rooms on both sides of the great hall.
    [8.15,9.4,20.2,21,0,2.4],[9.4,24,18.2,22.3,0,3.4],[8.15,9.4,15,15.8,0,2.4],[9.4,22,13.7,17,0,3.4],...mirrored([[6.7,7.5,23.8,25,0,2.4],[6.9,9.7,25,31.5,0,3.4],[9.7,10.6,26,26.8,0,2.4],[10.6,23.4,24.8,28,0,3.4],[9.7,10.6,29.6,30.4,0,2.4],[10.6,23.4,28.9,32.2,0,3.4]])]
  const columns=[9.4,13.2,17,21],pillars=[...columns.flatMap(w=>[[-5.8,-3.6,w-1.1,w+1.1,0,H],[3.6,5.8,w-1.1,w+1.1,0,H]]),...[29.6,32.5].flatMap(w=>[[-3.3,-1.8,w-.75,w+.75,0,S],[1.8,3.3,w-.75,w+.75,0,S]]),[-.55,.55,43.4,44.4,0,1.2]]
  named(k,['Halls in the rock','Hallen im Fels'],['The halls lead over 60 metres into the hill. Floors rise and ceilings sink from room to room, up to the small sanctuary at the end.','Die Hallen führen über 60 Meter tief in den Berg. Von Raum zu Raum steigen die Böden und sinken die Decken, bis zum kleinen Allerheiligsten am Ende.'],()=>hollow(k,F,boxes,pillars,{w:29,wide:29,long:26,high:25,floor:-1.6},[boxes[0]]))
  const old=(name,text,draw)=>named(k,name,text,draw,{part:'core',loose:true})
  old(['Pillars with Osiris','Osirispfeiler'],['Eight figures of the king, over seven metres high, stand at the pillars of the first hall. In the south he wears the white crown of Upper Egypt, in the north the double crown.','Acht Figuren des Königs, über sieben Meter hoch, stehen an den Pfeilern der ersten Halle. Im Süden trägt er die weiße Krone Oberägyptens, im Norden die Doppelkrone.'],()=>{
    k.using({ink:ROOM,kind:PLAIN},()=>{for(const w of columns)for(const a of [-1,1])k.solid([[a*3.6,-w-1.1],[a*1.9,-w-1.1],[a*1.9,-w+1.1],[a*3.6,-w+1.1]].map(q=>F.at(...q)),0,.4)})
    for(const w of columns)for(const a of [-1,1])e.statue(figure('osiris',{coarse:1.6,finer:1.05,crown:a<0?'white':'double'}),F.p(a*3.05,.4,-w),F.turn+a*90,.585,{hide:([x,,z])=>Math.abs(F.of(x,z)[0])>3.62})
  })
  old(['Battle of Kadesh','Schlacht bei Kadesch'],['The whole north wall tells of the battle that Ramesses fought against the Hittites in 1274 BCE: the camp, the spies, the king in his chariot and the fortress in its loop of the river. Both sides claimed the victory.','Die ganze Nordwand erzählt von der Schlacht, die Ramses 1274 v. Chr. gegen die Hethiter schlug: das Lager, die Kundschafter, der König im Streitwagen und die Festung in der Flussschleife. Beide Seiten beanspruchten den Sieg.'],()=>{
    const wall=(a,b,y0,y1)=>s.right(8.15,b,a,y0,y1),pic=(name,w,y,h,o={})=>e.figure(wall(w,w+h*e.wide(name)*(o.times||1),y,y+h),name,o)
    e.ground(s.right(8.16,5.8,23.8,.4,H))
    pic('soldiers',6,.6,2,{times:9,mirror:true});e.text(wall(6,23.6,6.1,7.2),16,1,{lines:true})
    pic('chariot',6.4,2.9,3,{});pic('hittites',12.6,2.9,1.5,{times:2,mirror:true});pic('hittites',12.6,4.4,1.5,{times:2,mirror:true});pic('fortress',15.9,2.9,3);pic('kingSeated',19.4,2.9,3);pic('soldiers',22.4,2.9,1.3,{mirror:true})
  })
  old(['Wars of the king','Kriege des Königs'],['On the south wall Ramesses storms a Syrian fortress from his chariot and tramples a Libyan prince. Drawings of his horse, his bow and his fallen enemies cover the wall from end to end.','An der Südwand stürmt Ramses im Streitwagen eine syrische Festung und tritt einen libyschen Fürsten nieder. Sein Gespann, sein Bogen und die gefallenen Feinde füllen die Wand von einem Ende zum anderen.'],()=>{
    const pic=(name,w,y,h,o={})=>e.figure(s.left(-8.15,w,w+h*e.wide(name)*(o.times||1),y,y+h),name,o)
    e.ground(s.left(-8.16,5.8,23.8,.4,H))
    pic('chariot',6.4,.7,3.6);pic('fortress',13.8,.7,3.6);pic('smiting',17.6,.7,3.6);pic('nubians',21.3,.7,2.2);e.text(s.left(-8.15,6.2,23.4,4.4,5.2),21,1,{lines:true})
    for(const [i,n] of ['king','amunSeated','incense','horakhtySeated','queen','hathorSeated','king','ptah'].entries())pic(n,6.3+i*2.15,5.35,2.1,{mirror:i%2===1})
  })
  old(['The king strikes his enemies','Der König erschlägt die Feinde'],['Beside the entrance Ramesses seizes a bundle of prisoners by the hair, before Amun in the south and Re-Horakhty in the north. It is a picture of victory, not of a real scene, and nearly 2,000 years older than this temple.','Neben dem Eingang packt Ramses ein Bündel Gefangener am Schopf, im Süden vor Amun, im Norden vor Re-Harachte. Es ist ein Bild des Sieges, keine wirkliche Szene, und fast 2.000 Jahre älter als dieser Tempel.'],()=>{
    for(const a of [-1,1]){const w=(u0,u1,y0,y1)=>a>0?s.door(5.8,u0,u1,y0,y1):s.door(5.8,-u1,-u0,y0,y1);e.ground(s.door(5.78,a>0?1.35:-8.15,a>0?8.15:-1.35,.4,H));e.figure(w(1.6,6,.8,5.2),'smiting',{mirror:a>0});e.figure(w(5.5,8,.8,3.3),a>0?'horakhty':'amun',{mirror:a<0});e.text(w(1.7,7.9,5.5,7.3),6,2)}
    e.ground(s.door(5.78,-1.35,1.35,6.3,H));e.ground(s.back(23.81,-8.15,-1.6,.4,H));e.ground(s.back(23.81,1.6,8.15,.4,H));e.ground(s.back(23.81,-1.6,1.6,5.6,H))
    for(const a of [-1,1]){const w=(u0,u1,y0,y1)=>s.back(23.8,a>0?u0:-u1,a>0?u1:-u0,y0,y1);e.figure(w(1.8,4.2,3.2,5.6),'incense',{mirror:a>0});e.figure(w(4.2,6.6,3.2,5.6),a>0?'horakhtySeated':'amunSeated',{mirror:a<0});e.text(w(1.8,7.9,5.8,7.4),6,2);e.figure(w(2,6.2,.7,2.8),a>0?'asiatics':'nubians',{times:2,mirror:a>0})}
    e.figure(s.back(23.8,-1.7,1.7,5.75,7.4),'winged')
  })
  old(['Ceiling with vultures','Decke mit Geiern'],['Vultures of the goddess Nekhbet spread their wings over the middle aisle, with the names of the king between them. Stars cover the sides.','Über dem Mittelgang breiten die Geier der Göttin Nechbet ihre Schwingen aus, dazwischen stehen die Namen des Königs. Über den Seiten leuchten Sterne.'],()=>{
    e.ground(s.above(H,-3.5,3.5,5.8,23.8));for(let i=0;i<6;i++)e.figure(s.above(H-.03,-2.7,2.7,6+i*3,8.7+i*3),'vulture')
    for(const a of [-1,1])for(let i=0;i<9;i++)e.figure(s.above(H,a>0?3.6:-8.1,a>0?8.1:-3.6,5.8+i*2,7.8+i*2),'stars',{times:2})
    for(let i=0;i<4;i++)e.figure(s.above(S,-5.9,5.9,27+i*2,29+i*2),'stars',{times:6});e.figure(s.above(6.4,-5.9,5.9,36.8,39.6),'stars',{times:4})
  })
  old(['Second hall','Zweite Halle'],['Four square pillars carry the second hall. The king and the queen meet the gods here, and priests carry the sacred bark in procession.','Vier Pfeiler tragen die zweite Halle. Hier begegnen König und Königin den Göttern, und Priester tragen die heilige Barke in der Prozession.'],()=>{
    e.ground(s.right(6.01,27,35,.3,S));e.ground(s.left(-6.01,27,35,.3,S));e.ground(s.back(35.01,-6,-1.1,.3,S));e.ground(s.back(35.01,1.1,6,.3,S));e.ground(s.back(35.01,-1.1,1.1,4.4,S))
    for(const [side,m] of [[s.right,true],[s.left,false]]){const at=(a,b,c,d)=>m?side(6,a,b,c,d):side(-6,a,b,c,d);e.figure(at(27.3,33.1,1,3.9),'bark',{mirror:m});e.figure(at(33,34.8,1,2.8),'incense',{mirror:!m});e.text(at(27.2,34.8,4.4,5.6),12,2);e.figure(at(27.2,34.8,5.9,6.9),'kheker',{times:7})}
    e.figure(s.back(35,-1.6,1.6,4.8,6.4),'winged')
    for(const a of [-1,1]){const u=(x,y)=>a>0?[x,y]:[-y,-x];e.figure(s.back(35,...u(1.5,3.9),1,3.4),'king',{mirror:a>0});e.text(s.back(35,...u(1.4,5.8),4.9,6.7),5,2)}
    const hosts=['horakhty','amun','hathor','ptah','queen','king','seth','incense'];let i=0
    for(const w of [29.6,32.5])for(const a of [-2.55,2.55])for(const f of [s.door(w-.77,a-.72,a+.72,0,0),0]){if(!f)continue
      for(const q of [(y0,y1,d=.02)=>s.back(w-.75-d,a-.72,a+.72,y0,y1),(y0,y1,d=.02)=>s.left(a+.75+d,w-.72,w+.72,y0,y1),(y0,y1,d=.02)=>s.right(a-.75-d,w-.72,w+.72,y0,y1)]){e.ground(q(.3,S-.2,0));e.figure(q(1,2.44),hosts[i++%8]);e.figure(q(2.6,4.04),hosts[i++%8],{mirror:true});e.text(q(4.2,6.9),2,4)}
    }
  })
  old(['Sanctuary of the four gods','Allerheiligstes der vier Götter'],['Ptah, Amun, Ramesses as a god and Re-Horakhty sit side by side. Around 22 February and 22 October the rising sun shines through all halls onto the back wall. It lights the king, Amun and Re; Ptah, a god of the world below, stays almost dark.','Ptah, Amun, Ramses als Gott und Re-Harachte sitzen nebeneinander. Um den 22. Februar und den 22. Oktober scheint die aufgehende Sonne durch alle Hallen bis an die Rückwand. Sie beleuchtet den König, Amun und Re; Ptah, ein Gott der Unterwelt, bleibt fast im Dunkeln.'],()=>{
    k.using({ink:ROOM,kind:PLAIN},()=>k.solid([[-2,-48.4],[2,-48.4],[2,-46.6],[-2,-46.6]].map(q=>F.at(...q)),0,.5))
    const seats=[{crown:'cap',cloth:'none',skin:PAINT.green},{crown:'plumes',cloth:'none',skin:PAINT.blue},{crown:'blue',cloth:'none'},{crown:'disc',falcon:true}]
    seats.forEach((look,i)=>{const u=-1.44+i*.96;k.using({ink:PAINT.yellow,kind:PLAIN},()=>k.solid([[u-.42,-48.4],[u+.42,-48.4],[u+.42,-47.7],[u-.42,-47.7]].map(q=>F.at(...q)),.5,1.3));e.statue(figure('seated',{coarse:2,finer:1.5,...look}),F.p(u,.5,-48.3),F.turn,.142)})
    e.ground(s.right(2.01,40.5,48.4,.2,4.6));e.ground(s.left(-2.01,40.5,48.4,.2,4.6))
    e.figure(s.right(2,41,46,.8,3.3),'bark',{mirror:true});e.figure(s.left(-2,41,46,.8,3.3),'bark');e.text(s.right(2,41,48,3.5,4.4),8,1,{lines:true});e.text(s.left(-2,41,48,3.5,4.4),8,1,{lines:true})
    for(const [n,a,b] of [['king',-5.8,-2.9],['ptah',-3.6,-1.4],['horakhty',1.4,3.6],['king',2.9,5.8]])if(b-a<2.5)e.figure(s.back(39.7,a,b,2.9,2.9+b-a),n,{mirror:a>0})
    e.text(s.back(39.7,-5.8,5.8,5.3,6.2),13,1,{lines:true})
    e.text(s.left(-1.35,1,5.4,.8,5.2),4,4);e.text(s.right(1.35,1,5.4,.8,5.2),4,4)
  })
  old(['Store rooms','Magazine'],['Eight long side rooms held what the temple needed: oil, linen, incense and vessels. Benches of rock run along their walls, and the reliefs show the king with his gifts.','Acht lange Nebenräume bargen, was der Tempel brauchte: Öl, Leinen, Weihrauch und Gefäße. An den Wänden laufen Bänke aus Fels, und die Reliefs zeigen den König mit seinen Gaben.'],()=>{
    const bench=(u0,u1,w0,w1)=>k.using({ink:ROOM,kind:PLAIN},()=>k.solid([[u0,-w1],[u1,-w1],[u1,-w0],[u0,-w0]].map(q=>F.at(...q)),0,.6))
    for(const [u0,u1,w0,w1] of [[10,23.6,18.2,18.9],[10,21.6,13.7,14.4],[11,23.2,31.5,32.2],[11,23.2,24.8,25.5],[-23.2,-11,31.5,32.2],[-23.2,-11,24.8,25.5]])bench(u0,u1,w0,w1)
    for(const [w,u0,u1] of [[22.3,10,23.5],[17,10,21.5],[28,11,23],[32.2,11,23],[28,-23,-11],[32.2,-23,-11]])for(let i=0,n=Math.floor((u1-u0)/2.1);i<n;i++)e.figure(s.back(w,u0+i*2.1,u0+i*2.1+2,1,3),['king','amunSeated','offering','incense','horakhtySeated','offering'][i%6],{mirror:i%3===0})
  })
}

export function smallHalls(k,F,e,{named}){
  const H=5.2,s=surfaces(F),mirrored=list=>list.flatMap(([a,b,...r])=>[[a,b,...r],[-b,-a,...r]])
  const boxes=[[-.73,.73,-3.2,4.3,0,3.48],[-5.5,5.5,4.3,14.6,0,H],[-.7,.7,14.6,15,0,3],...mirrored([[3.7,4.7,14.6,15,0,2.6]]),[-5.5,5.5,15,18,0,4.4],[-.6,.6,18,18.6,0,2.6],[-1.35,1.35,18.6,21.2,0,3.4],...mirrored([[5.5,5.9,16.1,16.9,0,2],[5.9,7.5,15.6,17.5,0,2.6]])]
  const pillars=[6.8,9.5,12.2].flatMap(w=>[[-3.2,-2.2,w-.5,w+.5,0,H],[2.2,3.2,w-.5,w+.5,0,H]])
  named(k,['Halls of the queen’s temple','Hallen im Tempel der Königin'],['A hall with six pillars, a cross room with two side rooms and the sanctuary of Hathor.','Eine Halle mit sechs Pfeilern, ein Querraum mit zwei Nebenräumen und das Allerheiligste der Hathor.'],()=>hollow(k,F,boxes,pillars,{w:14.5,wide:15,long:12.5,high:15,floor:-1.6},[boxes[0]]))
  const old=(name,text,draw)=>named(k,name,text,draw,{part:'core',loose:true})
  old(['Pillars of Hathor','Hathorpfeiler'],['Six pillars look into the hall with the face of Hathor, goddess of love and music. She has the ears of a cow, and on her head stands the sistrum, the rattle of her priestesses.','Sechs Pfeiler blicken mit dem Gesicht der Hathor in die Halle, der Göttin der Liebe und der Musik. Sie hat Kuhohren, und auf ihrem Kopf steht das Sistrum, die Rassel ihrer Priesterinnen.'],()=>{
    for(const w of [6.8,9.5,12.2])for(const a of [-1,1]){
      const inner=(y0,y1,d=.02)=>a>0?s.right(2.2-d,w-.5,w+.5,y0,y1):s.left(-2.2+d,w-.5,w+.5,y0,y1);e.ground(inner(.2,H,0));e.figure(inner(3,4),'hathorHead');e.text(inner(.4,2.9),1,3);e.text(inner(4.05,5.05),1,1)
      const front=(y0,y1,d=.02)=>s.back(w-.5-d,a>0?2.2:-3.2,a>0?3.2:-2.2,y0,y1);e.ground(front(.2,H,0));e.figure(front(1.2,2.2),['queen','hathor','king'][Math.round((w-6.8)/2.7)],{mirror:a>0});e.text(front(2.4,4.9),1,3)
    }
  })
  old(['Nefertari before the gods','Nefertari vor den Göttern'],['Slender figures on a white ground: Nefertari brings flowers and sistrums to Hathor and Isis, and the king strikes his enemies while she looks on.','Schlanke Figuren auf weißem Grund: Nefertari bringt Hathor und Isis Blumen und Sistren, und der König erschlägt seine Feinde, während sie zusieht.'],()=>{
    for(const [m,q] of [[true,(a,b,c,d)=>s.right(5.5,a,b,c,d)],[false,(a,b,c,d)=>s.left(-5.5,a,b,c,d)]]){e.ground(m?s.right(5.51,4.3,14.6,.3,H):s.left(-5.51,4.3,14.6,.3,H));['queen','hathorSeated','king','horakhty','queen'].forEach((n,i)=>e.figure(q(4.6+i*1.98,6.55+i*1.98,1,2.95),n,{mirror:(i%2===1)!==m}));e.text(q(4.5,14.4,3.2,4.3),10,1,{lines:true});e.figure(q(4.5,14.5,4.4,5.1),'kheker',{times:14})}
    e.ground(s.back(14.61,-5.5,-4.7,.3,H));e.ground(s.back(14.61,4.7,5.5,.3,H));for(const [a,b] of [[-3.7,-.7],[.7,3.7]]){e.ground(s.back(14.61,a,b,.3,H));e.figure(s.back(14.6,a+.4,b-.4,.8,3),a<0?'queen':'king',{mirror:a>0})}e.ground(s.back(14.61,-.7,.7,3,H));e.ground(s.back(14.61,3.7,4.7,2.6,H));e.ground(s.back(14.61,-4.7,-3.7,2.6,H));e.text(s.back(14.6,-5.3,5.3,3.5,4.7),9,1,{lines:true})
    for(const a of [-1,1]){const w=(u0,u1,y0,y1)=>s.door(4.3,a>0?u0:-u1,a>0?u1:-u0,y0,y1);e.ground(s.door(4.28,a>0?.75:-5.5,a>0?5.5:-.75,.3,H));e.figure(w(1,4,.8,3.8),'smiting',{mirror:a>0});e.figure(w(3.9,5.4,.8,2.3),'queen',{mirror:a<0})}
    for(let i=0;i<5;i++)e.figure(s.above(H,-5.4,5.4,4.4+i*2,6.4+i*2),'stars',{times:5})
  })
  old(['Hathor as a cow','Hathor als Kuh'],['In the sanctuary the goddess steps out of the rock as a cow and protects the king, who stands under her head.','Im Allerheiligsten tritt die Göttin als Kuh aus dem Fels und schützt den König, der unter ihrem Kopf steht.'],()=>{
    e.ground(s.back(21.21,-1.35,1.35,.2,3.4));e.figure(s.back(21.2,-1.2,1.2,.5,2.9),'cow')
    for(const m of [true,false])e.figure(m?s.right(1.35,18.8,20.9,.7,2.8):s.left(-1.35,18.8,20.9,.7,2.8),m?'king':'queen',{mirror:m})
    e.ground(s.right(5.51,15,18,.3,4.4));e.ground(s.left(-5.51,15,18,.3,4.4));e.ground(s.back(18.01,.6,5.5,.3,4.4));e.ground(s.back(18.01,-5.5,-.6,.3,4.4));e.ground(s.back(18.01,-.6,.6,2.6,4.4))
    for(const a of [-1,1])for(let i=0;i<2;i++){const u=1+i*2.1;e.figure(s.back(18,a>0?u:-u-2,a>0?u+2:-u,.8,2.8),[['queen','hathorSeated'],['king','horakhtySeated']][a>0?0:1][i],{mirror:(a>0)===(i===0)})}
    e.figure(s.back(18,-1.4,1.4,2.8,4.2),'winged')
  })
}
