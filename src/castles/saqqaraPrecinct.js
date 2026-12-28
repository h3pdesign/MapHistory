import {ASHLAR,CASING,DARK,EARTH,PLAIN,ROCK} from './kit.js'
import {BUILT,NOW,OLD,WALL,at,box} from './saqqaraLand.js'
import {DONE,P,SAND,TODAY,WHITE,chance,gang,room,story} from './saqqaraPyramid.js'
import {shaft} from './gizaPyramids.js'
import {PAINT,egyptian,figure} from './egypt.js'

// The walled precinct of Djoser: enclosure, entrance, courts, chapels, temple and South Tomb. Outlines after open map data, upper parts completed.
const [W,E,N,S]=WALL,GATE=224.2,THICK=3.2
/** A front with a curved top like a hut of reed, `far` metres deep. side: 'e' or 'w' faces along p, 's' faces south. */
function hut(k,[p0,p1,q0,q1],side,h,rise,y=-.4){
  const n=8,south=side==='s',a=south?p0:q0,b=south?p1:q1,arch=[[a,y],...Array.from({length:n+1},(_,i)=>[a+(b-a)*i/n,h+rise*Math.sin(Math.PI*i/n)]),[b,y]]
  const ring=v=>arch.map(([u,t])=>south?P(u,t,v):P(v,t,u))
  k.sweep(south?[ring(q0),ring(q1)]:[ring(p0),ring(p1)])
}
/** A ribbed column of small stones, engaged or free. */
const post=(k,p,q,r,y0,y1)=>{const [x,z]=at(p,q);k.cone(x,z,r,r*.8,y0,y1,10)}

export function precinct(k,ground,own){
  const during=(span,draw)=>k.using({span},draw),{person}=own,standing=[BUILT,1e4],fine={ink:WHITE,kind:ASHLAR},raw={ink:'#cbb389',kind:ASHLAR}
  const folk=(p,q,turn,coat='#e9e2cf',skin='#8f6243')=>person(...at(p,q),turn,{y:.02,coat,skin})

  /* ---- The enclosure wall: bastions and recesses all around, fourteen false gates and one real one ---- */
  const wall=['Enclosure wall','Umfassungsmauer'],gates=[[-60,N],[40,N],[-60,S],[60,S],[E,-230],[E,-150],[E,-70],[E,30],[E,130],[W,-220],[W,-120],[W,-20],[W,80],[W,180]]
  /** The outer face from one corner to the next, against the hands of a clock on the map. */
  const face=(from,to,fixed,along,out,pitch)=>{
    const n=Math.round(Math.abs(to-from)/pitch),step=(to-from)/n,ring=[]
    for(let i=0;i<n;i++)for(const [u,d] of [[.06,0],[.06,.8],[.5,.8],[.5,.45],[.62,.45],[.62,.8],[.94,.8],[.94,0]]){const s=from+(i+u)*step,o=fixed+out*d;ring.push(along?at(s,o):at(o,s))}
    return ring
  }
  const outline=pitch=>[...face(N,S,W,false,-1,pitch),...face(W,E,S,true,1,pitch),...face(S,GATE+3.4,E,false,1,pitch)]
  during(DONE,()=>story(k,wall,['544 metres long, 277 metres wide and 10.5 metres high, over one and a half kilometres in all. Its bastions and recesses, about 1,680 panels, imitate the mud brick wall of a palace. The size is measured, the number of recesses drawn is smaller.','544 Meter lang, 277 Meter breit und 10,5 Meter hoch, zusammen über eineinhalb Kilometer. Vorsprünge und Nischen, rund 1.680 Felder, ahmen die Lehmziegelmauer eines Palastes nach. Die Größe ist gemessen, gezeichnet sind weniger Nischen.'],()=>k.using(fine,()=>{
    // Two halves, so that the real gate stays open between them.
    const inner=[at(E-THICK,GATE+3.4),at(E-THICK,S-THICK),at(W+THICK,S-THICK),at(W+THICK,N)]
    k.solid([...outline(4.1),...inner],-.8,10.5)
    k.solid([...face(GATE-3.4,N,E,false,1,4.1),...face(E,W+THICK,N,true,-1,4.1),at(W+THICK,N+THICK),at(E-THICK,N+THICK),at(E-THICK,GATE-3.4)],-.8,10.5)
  })))
  during(DONE,()=>story(k,['False gates','Scheintore'],['Fourteen gates with closed doors of stone stand around the wall. They could never be opened. Their places are approximate.','Vierzehn Tore mit geschlossenen Türflügeln aus Stein stehen rund um die Mauer. Öffnen ließen sie sich nie. Ihre Plätze sind ungefähr.'],()=>k.using(fine,()=>{
    for(const [p,q] of gates){const ns=q===N||q===S,s=q===N||p===W?-1:1;for(const d of [-4.6,1.6])k.solid(ns?box(p+d,p+d+3,q+s*.82-(s<0?1.6:0),q+s*.82+(s<0?0:1.6)):box(p+s*.82-(s<0?1.6:0),p+s*.82+(s<0?0:1.6),q+d,q+d+3),-.8,10.6)}
  })))
  // What is left of it, and the piece beside the entrance that Lauer put up again.
  during(TODAY,()=>story(k,wall,['Most of the wall is gone to its lowest courses. Beside the entrance it was put up again to its full height.','Von der Mauer sind meist nur die untersten Lagen übrig. Neben dem Eingang wurde sie in voller Höhe wieder aufgerichtet.'],()=>k.using(raw,()=>{
    const low=(p0,p1,q0,q1,h)=>k.solid(box(p0,p1,q0,q1),-.8,h,{out:.3})
    for(let i=0;i<26;i++){const q=N+i*(S-N)/26,l=(S-N)/26-chance(i)*5;low(W,W+THICK,q,q+l,.4+chance(i+.3)*1.3);if(q<150)low(E-THICK,E,q,q+l,.5+chance(i+.6)*1.8)}
    for(let i=0;i<13;i++){const p=W+4+i*(E-W-8)/13,l=(E-W-8)/13-chance(i+.1)*4;low(p,p+l,N,N+THICK,.4+chance(i+.2)*1.4);low(p,p+l,S-THICK,S,.4+chance(i+.8)*1.2)}
    k.using(fine,()=>{k.solid([...face(S-1,GATE+3.4,E,false,1,4.1),at(E-THICK,GATE+3.4),at(E-THICK,S-1)],-.8,10.5);k.solid([...face(GATE-3.4,184,E,false,1,4.1),at(E-THICK,184),at(E-THICK,GATE-3.4)],-.8,10.5)})
  })))

  /* ---- Entrance and colonnade ---- */
  during(standing,()=>{
    story(k,['The only entrance','Der einzige Eingang'],['A bastion with a passage one metre wide. Behind it a door of stone stands open for ever, carved in the wall.','Eine Bastion mit einem nur einen Meter breiten Durchgang. Dahinter steht eine Tür aus Stein für immer offen, in die Wand gehauen.'],()=>k.using(fine,()=>{
      for(const s of [-1,1])k.solid(box(E-THICK,E+2.6,GATE+(s<0?-3.38:.55),GATE+(s<0?-.55:3.38)),-.8,10.8);k.solid(box(E-THICK,E+2.6,GATE-.54,GATE+.54),5.2,10.8)
    }))
    story(k,['Colonnade','Säulengang'],['Two rows of twenty columns, 6.6 metres high, shaped like bundles of reed. They are the oldest columns of stone we know, and their builders did not yet trust them: each is tied to the wall by a spur. The roof imitates trunks of palm. Raised again by Lauer.','Zwei Reihen von zwanzig Säulen, 6,6 Meter hoch, geformt wie Schilfbündel. Es sind die ältesten Säulen aus Stein, die wir kennen, und die Baumeister trauten ihnen noch nicht: Jede hängt mit einem Mauerstück an der Wand. Die Decke ahmt Palmstämme nach. Von Lauer wieder aufgerichtet.'],()=>k.using(fine,()=>{
      const a=70,b=E-THICK-.05
      for(const s of [-1,1]){k.solid(box(a,b,GATE+s*4.3-.6,GATE+s*4.3+.6),-.6,s<0?7.6:7.6);for(let i=0;i<20;i++){const p=a+2+i*2.7;k.solid(box(p-.32,p+.32,GATE+(s<0?-3.69:2),GATE+(s<0?-2:3.69)),-.4,6.6);post(k,p,GATE+s*1.72,.5,-.4,6.55)}}
      k.using({loose:true},()=>k.solid(box(a,b,GATE-5.1,GATE+5.1),7.65,8.5))
      k.solid(box(a,b,GATE-3.69,GATE-1.3),6.62,7.6);k.solid(box(a,b,GATE+1.3,GATE+3.69),6.62,7.6)
      // The hall across its end, with four pairs of columns.
      k.solid(box(61.2,69.9,GATE-6,GATE-4.8),-.6,6.4);k.solid(box(61.2,69.9,GATE+4.8,GATE+6),-.6,6.4);k.solid(box(60,61.15,GATE-6,GATE-1),-.6,6.4);k.solid(box(60,61.15,GATE+1,GATE+6),-.6,6.4)
      for(const q of [-3.6,-1.3,1.3,3.6])for(const p of [64.2,66.6])post(k,p,GATE+q,.5,-.4,5.2)
    }))
  })

  /* ---- South court ---- */
  during(standing,()=>story(k,['Course of the king','Laufbahn des Königs'],['Two pairs of low stones shaped like a hoof mark the ends of a course. At his jubilee the king ran between such marks to show his strength, and took possession of the land.','Zwei Paare niedriger Steine in Hufform bezeichnen die Enden einer Laufbahn. Beim Jubiläum lief der König zwischen solchen Zeichen, bewies seine Kraft und nahm das Land in Besitz.'],()=>k.using(fine,()=>{for(const q of [95,150])for(const s of [-1,1])for(const d of [-3,3])k.solid([[-3,0],[-3,2.6],[-1.6,3.6],[1.6,3.6],[3,2.6],[3,0]].map(([u,v])=>at(6+u*.8+d,q+s*(v+.6))),-.4,.9);k.solid(box(-6,8,58,66),-.4,1.1)})))
  during(DONE,()=>story(k,['Cobra frieze','Kobrafries'],['Rearing cobras guard the wall of the South Tomb. This is the oldest frieze of its kind.','Aufgerichtete Kobras bewachen die Mauer des Südgrabs, der älteste Fries dieser Art.'],()=>k.using(fine,()=>{k.solid(box(-9,-7.4,190,213.8),-.6,6.6);for(let i=0;i<22;i++)k.solid(box(-8.9,-8.4,190.4+i*1.06,191.1+i*1.06),6.6,7.7,{out:.08})})))
  during(TODAY,()=>story(k,['Cobra frieze','Kobrafries'],['A piece of the wall with its frieze of cobras was put together again.','Ein Stück der Mauer mit dem Kobrafries wurde wieder zusammengesetzt.'],()=>k.using(fine,()=>{k.solid(box(-9,-7.4,200,212),-.6,5.6);for(let i=0;i<11;i++)k.solid(box(-8.9,-8.4,200.4+i*1.06,201.1+i*1.06),5.6,6.7,{out:.08})})))

  /* ---- South Tomb ---- */
  const T=-24,Q=222
  during(standing,()=>{
    story(k,['South Tomb','Südgrab'],['A second tomb below the south wall, almost a copy of the first: a shaft of 7 by 7 by 28 metres and a granite chamber far too small for a body. Whether it was for the king’s spirit, his crowns or his inner organs is unknown. It opened to visitors in 2021.','Ein zweites Grab unter der Südmauer, fast eine Kopie des ersten: ein Schacht von 7 mal 7 mal 28 Metern und eine Granitkammer, viel zu klein für einen Körper. Ob es für den Geist des Königs, seine Kronen oder seine Eingeweide bestimmt war, ist unbekannt. Seit 2021 ist es zu besichtigen.'],()=>{
      during(DONE,()=>k.using(fine,()=>hut(k,[-53,-9.1,214.4,229.8],'e',5.6,1.8)))
      during(TODAY,()=>k.using(raw,()=>{for(let i=0;i<7;i++)k.solid(box(-53+i*6.2,-47.2+i*6.2,215,229),-.6,1.4+chance(i+.7)*1.6,{out:.3})}))
      k.using({ink:'#c0a272',kind:PLAIN,part:'room'},()=>{room(k,[T-3.5,T+3.5,Q-3.5,Q+3.5],-28,-.7);shaft(k,gang(2,2.3),P(-52,-4,Q),P(T-3.55,-24.5,Q))
        room(k,[T+3.55,T+9,Q-.8,Q+.8],-27,-25);k.using({ink:'#4fa39a',kind:CASING},()=>{room(k,[T+9.05,T+11.4,Q-6,Q+6],-27,-24.8);room(k,[T+11.45,T+15,Q-4,Q+3],-27,-24.8)})})
      k.using({ink:'#a98672',kind:CASING,part:'core'},()=>{const y=-27.95,o=box(T-1.7,T+1.7,Q-1.7,Q+1.7);k.solid(o,y,y+.8);k.solid(o,y+.8,y+2.1,{holes:[box(T-.8,T+.8,Q-.8,Q+.8)]});k.solid(o,y+2.1,y+3)})
    })
  })

  /* ---- Heb-Sed court: dummy chapels in two rows ---- */
  const feast=['Court of the king’s jubilee','Hof des Königsjubiläums'],feastText=['After thirty years of rule a king renewed his power at the feast of Sed. Here Djoser could celebrate it for ever. The chapels for the gods of the provinces are solid: they copy tents and huts of wood and reed in stone. Outlines are measured, fronts and curved roofs completed.','Nach dreißig Jahren Herrschaft erneuerte ein König beim Sed-Fest seine Kraft. Hier konnte Djoser es ewig feiern. Die Kapellen für die Götter der Gaue sind massiv: Sie bilden Zelte und Hütten aus Holz und Schilf in Stein nach. Die Umrisse sind gemessen, Fronten und gewölbte Dächer ergänzt.']
  const chapel=(p0,p1,q0,q1,side,h,arched)=>{
    if(arched)hut(k,[p0,p1,q0,q1],side,h,1.3);else k.solid(box(p0,p1,q0,q1),-.4,h+.5)
    const front=side==='e'?p1:p0,s=side==='e'?1:-1,mid=(q0+q1)/2
    if(arched)for(const d of [-.36,0,.36])post(k,front+s*.12,mid+d*(q1-q0),.2,-.35,h-.4)
    k.using({ink:'#5a4631',kind:DARK},()=>k.solid(s>0?box(front+.02,front+.1,mid+.2,mid+1):box(front-.1,front-.02,mid+.2,mid+1),0,2))
  }
  const west=[...Array(13).keys()].map(i=>[76,88,75+i*7,80.9+i*7]),east=[...Array(12).keys()].map(i=>[109.4,125.6,62+i*8.3,69.6+i*8.3])
  during(DONE,()=>story(k,feast,feastText,()=>k.using(fine,()=>{west.forEach((r,i)=>chapel(...r,'e',6.4+(i%3)*.5,i%3!==1));east.forEach((r,i)=>chapel(...r,'w',5.8+(i%2)*.4,true));k.solid(box(94,99,150,156),-.4,1);k.solid(box(75.8,125.6,166,167.4),-.6,6)})))
  during(TODAY,()=>story(k,feast,['Lauer put up the fronts of a few chapels again from the stones he found. The others show their lowest courses.','Lauer richtete die Fronten einiger Kapellen aus gefundenen Steinen wieder auf. Die anderen zeigen ihre untersten Lagen.'],()=>{
    west.forEach((r,i)=>[2,5,6].includes(i)?k.using(fine,()=>chapel(...r,'e',6.4,true)):k.using(raw,()=>k.solid(box(...r),-.4,.7+chance(i)*1.5,{out:.2})))
    east.forEach((r,i)=>i===7?k.using(fine,()=>chapel(...r,'w',5.8,true)):k.using(raw,()=>k.solid(box(...r),-.4,.6+chance(i+.5)*1.6,{out:.2})))
  }))

  /* ---- Houses of the South and the North ---- */
  const house=([p0,p1,q0,q1],h,today)=>{
    const m=(p0+p1)/2;k.using(fine,()=>{if(today)k.solid(box(p0,p1,q0,q1),-.5,h*.42,{out:.15});else hut(k,[p0,p1,q0,q1],'s',h-1.4,1.6)
      for(const d of [-.4,-.18,.18,.4])post(k,m+(p1-p0)*d,q1+.15,.36,-.3,today?h*.4:h-2)
      k.using({ink:'#5a4631',kind:DARK},()=>k.solid(box(m-1,m-.1,q1+.02,q1+.12),0,2.3))})
  }
  const south=[96,122,-54,-24],north=[79,95.7,-109.5,-88]
  for(const [span,today] of [[DONE,false],[TODAY,true]])during(span,()=>{
    story(k,['House of the South','Haus des Südens'],['A dummy building with four slender columns against its front, for the crown of Upper Egypt. Visitors wrote on its walls more than a thousand years later: they admired the temple of Djoser. Height completed.','Ein Scheinbau mit vier schlanken Säulen vor der Front, für die Krone Oberägyptens. Über tausend Jahre später schrieben Besucher auf seine Wände, wie sehr sie den Tempel des Djoser bewunderten. Die Höhe ist ergänzt.'],()=>house(south,12,today))
    story(k,['House of the North','Haus des Nordens'],['The counterpart for Lower Egypt. In its court three columns imitate papyrus, the heraldic plant of the delta. Height completed.','Das Gegenstück für Unterägypten. In seinem Hof ahmen drei Säulen Papyrus nach, die Wappenpflanze des Deltas. Die Höhe ist ergänzt.'],()=>{house(north,11,today);k.using(fine,()=>{k.solid(box(96.4,97.4,-87,-79),-.4,5);for(const q of [-85,-83,-81])post(k,96.25,q,.24,-.3,4.6)})})
  })

  /* ---- Temple and statue on the north side ---- */
  const temple=['Temple of the dead king','Totentempel des Königs'],low=[[-20,24.8,-87,-85.4],[-20,-18.4,-85.3,-59],[23.2,24.8,-85.3,-59],[-18.3,23.1,-60.6,-59],[-2,-.4,-85.3,-60.7],[-18.3,-2.1,-66,-64.6],[-.3,23.1,-68,-66.6]]
  during(DONE,()=>story(k,temple,['On the north side priests brought offerings, towards the stars that never set. From one of its two courts the corridor led down to the king. The outline is measured, the inner walls are simplified.','Auf der Nordseite brachten Priester Opfer, den Sternen zugewandt, die nie untergehen. Aus einem der beiden Höfe führte der Gang hinab zum König. Der Umriss ist gemessen, die Innenwände sind vereinfacht.'],()=>k.using(fine,()=>{k.solid(box(-20,24.8,-87,-59),-.5,5.6,{holes:[box(-15.5,-4,-81,-67.5),box(2,17,-82,-69)]});for(const [a,b] of [[-15.5,-4],[2,17]])for(let i=0;i<4;i++)post(k,a+1.4+i*(b-a-2.8)/3,b<0?-67.3:-68.8,.45,-.4,5)})))
  during(TODAY,()=>story(k,temple,['Only the lowest courses are left.','Nur die untersten Lagen sind geblieben.'],()=>k.using(raw,()=>low.forEach((r,i)=>k.solid(box(...r),-.5,.6+chance(i+.2)*1.1,{out:.2})))))
  during(standing,()=>story(k,['Statue chamber (serdab)','Statuenkammer (Serdab)'],['A closed box leaning against the pyramid. Inside sat a life-size statue of Djoser, painted, looking north through two round holes. It is the oldest life-size statue of a king in Egypt. The original is in the museum in Cairo, a copy sits here today.','Ein geschlossener Kasten, an die Pyramide gelehnt. Darin saß eine bemalte lebensgroße Statue des Djoser und blickte durch zwei runde Löcher nach Norden. Es ist die älteste lebensgroße Königsstatue Ägyptens. Das Original steht im Museum in Kairo, heute sitzt hier eine Kopie.'],()=>{
    const p=29,q=-59.6;k.using({...fine,kind:CASING},()=>{
      for(const s of [-1,1])k.solid(box(p+s*1.35-.35,p+s*1.35+.35,q-1.2,q+1.9),-.3,2.6);k.solid(box(p-1,p+1,q+1.2,q+1.9),-.3,2.6);k.solid(box(p-1.7,p+1.7,q-1.2,q+1.9),2.62,3)
      // The front wall with its two holes, left out where it would hide the king from the view.
      k.solid(box(p-1,p+1,q-1.2,q-.85),-.3,.5)
    })
    k.using({ink:'#d8c9a4',kind:PLAIN},()=>k.solid(box(p-.36,p+.36,q-.55,q+.95),-.29,.12))
    egyptian(k).statue(figure('seated',{crown:'none',cloth:'wig',coarse:2,finer:1.6,dress:PAINT.white}),P(p,.12,q),3.7,.068)
  }))

  /* ---- West and north ---- */
  const westName=['Western buildings','Bauten im Westen'],long=[[-138,-123,-190,240],[-119,-104,-150,235],[-100,-84,-60,205]]
  during(DONE,()=>story(k,westName,['Three long solid blocks, one of them over 400 metres, partly with rows of store rooms below. They are hardly explored. Their outlines and heights are approximate.','Drei lange massive Blöcke, einer über 400 Meter lang, teils mit Reihen von Vorratskammern darunter. Sie sind kaum erforscht. Umrisse und Höhen sind ungefähr.'],()=>k.using({ink:'#d9c8a0',kind:ASHLAR},()=>long.forEach((r,i)=>k.solid(box(...r),-.6,[4.6,5.4,4.2][i],{out:.9})))))
  during(TODAY,()=>story(k,westName,['Sand and rubble cover them.','Sand und Schutt bedecken sie.'],()=>k.using({ink:SAND,kind:EARTH},()=>long.forEach(([a,b,c,d],i)=>{for(let j=0;j<6;j++){const l=(d-c)/6;k.solid(box(a+3,b-3,c+j*l+3,c+j*l+l-3),-.7,.8+chance(i*7+j)*1.2,{out:2.6})}}))))
  during(DONE,()=>story(k,['Northern altar','Nördlicher Altar'],['A platform cut from the rock by the north wall, perhaps an altar of the sun. The northern court was never finished.','Eine aus dem Fels gehauene Plattform an der Nordmauer, vielleicht ein Sonnenaltar. Der nördliche Hof wurde nie fertig.'],()=>k.using({ink:'#cbb389',kind:ROCK},()=>k.solid(box(-12,4,-281,-266),-.5,2.6,{out:.4}))))

  during(DONE,()=>story(k,['Priests','Priester'],['Figures for scale.','Figuren zum Vergleich der Größe.'],()=>{for(const [p,q,t] of [[96,100,200],[97.5,101,190],[95,118,20],[20,110,300],[22,112,310],[-10,140,80],[60,190,40],[100,-18,0],[102,-17,10],[88,-74,0],[8,-76,180],[34,-68,200],[136,222,270],[138,226,270],[141,224,270]])folk(p,q,t)}))
  during(TODAY,()=>story(k,['Visitors','Besucher'],['Figures for scale.','Figuren zum Vergleich der Größe.'],()=>{const c=['#b84a3a','#3a6a9c','#e6e0d2','#5d7a4a','#d9a43a'];for(let i=0;i<22;i++)folk(...(i<8?[134+chance(i)*12,218+chance(i+.4)*12]:i<15?[92+chance(i)*12,80+chance(i+.4)*60]:[-20+chance(i)*60,75+chance(i+.4)*60]),chance(i+.8)*360,c[i%5],['#c39a78','#8f6243'][i%2])}))
}
