import {surveyed} from './survey.js'
import {isles} from './isles.js'
import {keeps} from './keeps.js'
import {ruins} from './ruin.js'
import {arc,ASHLAR,frame,grow,LEAVES,PAVING,PLAIN,rect,RUBBLE,TILES} from './kit.js'

// Leeds Castle in Kent, drawn over the Environment Agency's laser scan, which gives the wall tops, roofs and ground; windows after
// photographs from the air and the ground. Level 0 lies 62 m above the sea, about the lawn; the lake lies at -5.7.
const STONE='#c6b48d',TRIM='#d6c8a6',OLD='#b9a887',LEAD='#a3a9ac',TILE='#94614a'
const story=(name,text)=>({item:{name,text}})

function more(k,ground,p){
  const {m,stack,flag,rampart}=isles(k,ground,{stone:STONE,trim:TRIM,roof:TILE}),{loose,block,saddle,arch}=m,u=k.using
  const {mull,lancet,loop,door,body,turret,skirt,onto,tent,passage,paved,crest,top,sidesOf}=keeps(k,m,{trim:TRIM,lead:LEAD,tile:TILE}),{line}=ruins(k,ground)
  const bars={bars:[2,2,'#e8e3d2']},plain=[LEAD,PLAIN]

  u({ink:OLD,kind:ASHLAR},()=>{
    /* ---- Gloriette ---- */
    u(story(['Gloriette','Gloriette'],['The keep on the smaller island rises straight out of the lake. Its name is Spanish and recalls a garden pavilion; it may go back to Eleanor of Castile, for whom Edward I rebuilt the castle after 1278. Henry VIII gave it an upper floor with large bay windows for Catherine of Aragon.','Der Wohnturm auf der kleineren Insel steigt unmittelbar aus dem See auf. Sein Name ist spanisch und erinnert an einen Gartenpavillon; vielleicht geht er auf Eleonore von Kastilien zurück, für die Eduard I. die Burg nach 1278 umbauen ließ. Heinrich VIII. gab ihm für Katharina von Aragon ein Obergeschoss mit großen Erkerfenstern.']),()=>{
      const G=[[21.4,-61.4],[22,-57.6],[28.8,-54.2],[36.6,-50.7],[44.8,-49.6],[46.8,-59.6],[48.6,-69],[48.8,-75.4],[45.8,-79.4],[41.4,-81.8],[36.6,-82.6],[32.6,-81.6],[29.2,-79],[25.4,-71.2]]
      const court=[[36.4,-73],[41,-73],[40.8,-62.4],[36.2,-62.4]],two=mull(2,.55,2.2,2),small=mull(2,.42,1.1,1),slim=lancet(1,1.9,.5)
      // Its foot leans outwards below the lowest windows.
      u({ink:'#a3957c',kind:RUBBLE},()=>k.solid(grow(G,.12),-7,-1.3,{out:1.7,top:[TRIM,PLAIN]}))
      const f=body(G,-6,8.6,{
        1:[[4.6,[.55],mull(2,.6,1.5)],[-.2,[.36],lancet(1,2.2,.8)],[-.4,[.8],lancet(1,2.8,1)]],
        2:[[4.6,[.2],mull(2,.5,1.4)]],
        3:[[4.8,[.12,.66],mull(2,.6,1.9,2)],[.1,[.1],lancet(2,1.7)],[.3,[.62],lancet(1,1.7)]],
        4:[[4.6,[.25,.78],two],[-.1,[.2,.6],mull(2,.45,1.6)]],
        5:[[4.8,[.2,.62],mull(2,.45,1.5)],[-.1,[.15],mull(2,.4,1.5)],[-.2,[.6],door(1.1,2.2,{back:'glass'})]],
        6:[[4.8,[.4],small],[.2,[.5],slim]],7:[[4.8,[.5],small],[.2,[.5],slim]],8:[[4.8,[.5],small],[.2,[.5],slim]],9:[[4.8,[.5],small],[.6,[.5],small]],10:[[4.8,[.5],small],[.2,[.5],slim]],11:[[4.8,[.35],small],[.2,[.55],lancet(2,1.9)]],
        12:[[4.8,[.42],mull(2,.55,1.5)],[.1,[.3],slim]],13:[[4.6,[.72],two],[.1,[.72],mull(2,.6,2.6,2)],[4.9,[.93],mull(1,.6,1.5)],[-.1,[.93],lancet(1,1.4)]]
      },{lid:plain,holes:[court],courses:[3.3,8.3],c:{breast:1.25,high:.95}})
      // The bay with two storeys of windows towards the west, the flat buttress beside the rounded end.
      const b=f[13],bay=[b.at(b.long*.4-2,-.3),b.at(b.long*.4-1.6,.7),b.at(b.long*.4+1.6,.7),b.at(b.long*.4+2,-.3)];body(bay,-1.6,8.2,{1:[[4.4,[.5],mull(4,.6,2.6,2)],[-.1,[.5],mull(4,.6,2.6,2)]]},{rim:false,courses:[3.3]})
      block(f[12],-.5,.6,-5,8.6,.35);for(const [i,s] of [[3,.38],[5,.4]])block(f[i],f[i].long*s-.7,f[i].long*s+.7,1.6,12.6,.6,-.6,.5)
      k.solid(grow(court,1.2),-6,-.5,{top:['#a79c86',PAVING]})
      const ridge=grow(court,2.6),rim=grow(G,-.9)
      skirt(rim,8.65,onto(rim,ridge),10.2,{ink:LEAD,kind:PLAIN});skirt(ridge,10.2,grow(court,-.35),6.2)
      for(const [x,z] of [[28.8,-70.6],[30.9,-66.4],[29,-61]])stack(x,z,65,1.1,8.8,12.6);for(const [x,z,h] of [[46.2,-62],[47.2,-72.6],[37,-81.2],[43.4,-80]])stack(x,z,80,1.1,8.6,h||13.4)
      // The wooden stair turret in the court.
      u({ink:'#b6a47e',kind:RUBBLE},()=>k.solid(arc(39.9,-70.8,1.15,22.5,382.5,8),-1,7,{openings:[200,245,290].flatMap(a=>[1.4,4.4].map(y=>[a,y,'rect',.5,1,.2,'glass']))}));u({ink:TILE,kind:TILES,loose:'roof'},()=>k.cone(39.9,-70.8,1.5,.05,6.9,9.2,8))
    })
    u(story(['Clock tower','Uhrturm'],['It guards the end of the bridge. The clock inside is said to have been bought in 1436 or soon after, one of the oldest in the country; its bell still strikes the hours.','Er schützt das Ende der Brücke. Die Uhr darin soll um 1436 gekauft worden sein und ist eine der ältesten des Landes; ihre Glocke schlägt noch heute die Stunden.']),()=>{
      const r=[[29.1,-53],[34,-53],[34,-48.2],[29.1,-48.2]];body(r,-6,14.7,{1:[[11.2,[.5],lancet(1,2.2,.7)],[3,[.5],loop()]],2:[[11.2,[.5],lancet(1,2.2,.7)],[-1,[.75],loop()]],3:[[11.2,[.5],lancet(1,2.2,.7)],[4.8,[.4],mull(1,.5,1.2)]],0:[[11.2,[.5],lancet(1,2.2,.7)]]},{courses:[8.3,14.5],out:.5,c:{breast:.6,high:.8,merlon:1.15,gap:.65}});flag(31.6,-50.6,14.8,6.5)
      loose('#e9e6da',9,()=>k.quad([31.7,20,-50.6],[33.6,19.8,-50.2],[33.6,21,-50.2],[31.7,21.1,-50.6]))
    })
    u(story(['Bridge between the islands','Brücke zwischen den Inseln'],['Two covered corridors lie one above the other over the arches. Until the 19th century a drawbridge lay here.','Zwei überdachte Gänge liegen über den Bögen aufeinander. Bis ins 19. Jahrhundert lag hier eine Zugbrücke.']),()=>{
      const r=[[29.3,-48.6],[33.6,-48.6],[28.6,-37.6],[23.4,-37.6]],f=sidesOf(r),way=[.3,.72].flatMap((s,i)=>passage(f[1].at(f[1].long*(1-s)),f[3].at(f[3].long*s),-6.4,'pointed',i?2.7:2.5,i?5:4.5))
      body(r,-7,9.5,{1:[[4.6,[.62],mull(2,.6,1.4)],[.4,[.2,.62],loop(1.3)]],3:[[4.7,[.38,.84],mull(2,.6,1.4)],[.6,[.4,.86],mull(2,.6,1.4)]]},{more:way,rim:[1,3],courses:[8.4],c:{breast:.55,high:.75}})
    })

    /* ---- The great house of 1823 ---- */
    const H=(a,b)=>[-1.7+a*.768+b*.64,-25+a*.64-b*.768],box=(a0,a1,b0,b1)=>[H(a0,b0),H(a1,b0),H(a1,b1),H(a0,b1)],W=12.3,cs=[6,11.1]
    const two=mull(2,.62,2.5,2,bars),three=mull(3,.62,2.5,2,bars),two_=mull(2,.62,3.2,2,bars),three_=mull(3,.62,3.2,2,bars)
    u({ink:STONE,...story(['New Castle','Neues Schloss'],['Fiennes Wykeham Martin had the Jacobean house pulled down and replaced from 1822 to 1824 by this one in the Tudor style, so that it would match the old Gloriette. The American heiress Olive, Lady Baillie, bought it in 1926, had it furnished in the French taste and left it to a foundation in 1974.','Fiennes Wykeham Martin ließ das Haus aus der Zeit Jakobs I. abreißen und 1822 bis 1824 durch dieses im Tudorstil ersetzen, damit es zur alten Gloriette passte. Die amerikanische Erbin Olive Lady Baillie kaufte es 1926, ließ es im französischen Geschmack einrichten und hinterließ es 1974 einer Stiftung.'])},()=>{
      const north=[H(.4,14.6),[12.4,-39],[24.4,-39],[27.4,-37.4],[25.4,-34.4],[22.6,-30.4],H(16,17.4),H(.4,12)]
      u({ink:OLD},()=>{
        body(north,-7,11.5,{0:[[6.4,[.4],mull(2,.6,2)]],1:[[7,[.12,.42,.72],mull(2,.6,2.1,2)],[3.6,[.1,.3,.5,.75,.9],mull(1,.6,.9)],[1.2,[.2,.45,.62,.85],mull(2,.5,1)]],3:[[6.8,[.5],mull(2,.6,1.7)]],4:[[6.8,[.5],mull(2,.6,1.7)]]},{rim:[0,1,2,3,4,5],out:1,courses:[10.4]})
      })
      // The side of a bay towards the lake and towards the south-east.
      const side=(f,s,y0)=>{const b=[f.at(s-2.4,-.4),f.at(s-2,1.2),f.at(s+2,1.2),f.at(s+2.4,-.4)];return body(b,y0,12,{0:[[7.3,[.55],mull(1,.6,2.7,2)],[1.4,[.55],mull(1,.6,3.3,2)]],1:[[7.3,[.5],mull(4,.68,2.7,2,bars)],[1.4,[.5],mull(4,.68,3.3,2,bars)]],2:[[7.3,[.45],mull(1,.6,2.7,2)],[1.4,[.45],mull(1,.6,3.3,2)]]},{rim:[0,1,2],courses:cs,c:{breast:1.05}})}
      // Left block, right block and the higher part with the towers between them.
      const A=body(box(0,16.6,0,14.8),-.4,W,{0:[[7.4,[2.6/16.6,13.3/16.6],two],[7.4,[7.9/16.6],three],[1.6,[2.6/16.6,13.3/16.6],two_],[1.6,[7.9/16.6],three_]],3:[[7.4,[.18],two],[7.4,[.37],two],[1.5,[.18,.37],{...two_,back:'glass',h:3.6}]]},{rim:[0,3],courses:cs})
      const B=body(box(25,42.2,0,15.4),-3,W,{0:[[7.4,[(27.4-25)/17.2],mull(1,.62,2.5,2)],[7.4,[7.1/17.2],three],[7.4,[10.2/17.2],mull(1,.62,2.5,2)],[7.4,[13/17.2],two],[1.6,[2.4/17.2],mull(1,.62,3.2,2)],[1.6,[7.1/17.2],three_],[1.6,[13/17.2],two_]],2:[[7.4,[.2,.42,.64,.85],two],[2.2,[.2,.42,.64,.85],mull(2,.6,2,1)]]},{rim:[0,1,2],courses:cs})
      side(A[3],A[3].long*.7,-.6);side(B[1],B[1].long*.5,-1)
      const C=body(box(16.3,25.3,-.6,17.4),-.4,15.1,{0:[[7.6,[.45],mull(3,.62,2.8,2,bars)],[12.8,[.45],mull(3,.56,1.3,1)],[.6,[.45],door(1.9,3.5,{deep:.9})]],2:[[12.6,[.3,.7],mull(2,.55,1.3)],[7.6,[.5],mull(3,.6,2.4,2)]],1:[[12.9,[.2,.5,.8],mull(1,.5,.9)]]},{courses:[6,12,14.9]})
      loose(TRIM,PLAIN,()=>{arch(C[0],C[0].long*.45,.6,2.9,1.35,.28,.14,12);block(C[0],C[0].long*.45-.2,C[0].long*.45+.2,4.7,5.6,.2)})
      for(const [a,b] of [[16.4,-2.2],[24.7,-2.2]])turret(...H(a,b),1.8,-.4,19.6,{courses:[1,6,12,17.4],slits:[1.8,7.6,13.6],to:[180,220,265],win:lancet(1,1.8,.34),turn:17})
      for(const [a,b,to,y0] of [[0,0,[190,230,280,330],-.6],[42.2,0,[230,190,130,100],-.6],[42.2,15.6,[130,80,40],-5],[.2,15,[320,270,0],-6]])turret(...H(a,b),1.5,y0,16,{courses:[1,6,11.1,14.6],slits:[1.8,7.4,12.4],to,win:lancet(1,1.8,.34),turn:17})
      // Lead roofs with a sunken yard, chimneys.
      const flat=(r,y,h=1.2)=>skirt(r,y,grow(r,-2.6),y+h,{ink:LEAD,kind:PLAIN});flat(grow(box(.6,16,.6,10.2),-.3),W+.05);u({ink:LEAD,kind:PLAIN,loose:'roof'},()=>{k.lid(grow(box(.6,16,.6,10.2),-2.9),W+1.25);k.lid(grow(box(27.5,41.6,.6,9),-2.9),W+1.25)});flat(grow(box(27.5,41.6,.6,9),-.3),W+.05)
      const e=box(16.9,24.7,.4,16.8);saddle(e[0],e[1],e[3],e[2],H(20.8,.6),H(20.8,16.6),15.15,15.9,{ink:LEAD,over:0});for(const [a,b,y] of [[9,11.4,W],[6,6,W],[33,11,W],[36.6,5,W],[28,13.6,W]])stack(...H(a,b),50,1.5,y,y+3)
      for(let i=0;i<3;i++)paved([H(2-i*.4,-2.2-i*.35),H(4.6+i*.4,-2.2-i*.35),H(4.6+i*.4,-1),H(2-i*.4,-1)],-1,.95-i*.18)
    })
    u({ink:OLD,...story(['Kitchens and Maiden’s round tower','Küchen und runder Turm'],['A low range between the house and the lake with a round tower of the outer wall under a pointed roof.','Ein niedriger Trakt zwischen Haus und See mit einem runden Turm der äußeren Mauer unter einem spitzen Dach.'])},()=>{
      const r=[[26.4,-36.2],[30.2,-35.4],[42.4,-14.6],[40.4,-11.6],[28,-20.6],[23,-29.8]];body(r,-6.4,2.4,{1:[[-1.6,[.1,.24,.38,.52,.66,.8,.92],mull(2,.4,1)],[-4.6,[.3,.7],lancet(1,1.5,.5)]]},{rim:false,out:.3,courses:[1.9]})
      loose('#c9d0d2',PLAIN,()=>{for(const [x,z] of [[29,-30],[33,-24],[36.4,-18]])k.solid(rect(frame(x,z,30),2.4,1.5),2.3,2.9)})
      k.solid(arc(47.3,-10.9,3.5,0,360,24),-6.4,2.5,{out:.4,openings:[[60,-.8,'rect',.6,1.1,.4,'glass'],[130,-.8,'rect',.6,1.1,.4,'glass'],[20,-.8,'rect',.6,1.1,.4,'glass'],[230,-2.4,'pointed',1.1,2.2,.6,'door']]});u({ink:TILE,kind:TILES,loose:'roof'},()=>k.cone(47.3,-10.9,3.95,.05,2.35,7.3,24))
    })

    /* ---- Maiden's Tower ---- */
    u(story(['Maiden’s Tower','Jungfernturm'],['A house of the 16th century for the ladies of the court, later a brewhouse. Lady Baillie turned it into guest rooms.','Ein Haus des 16. Jahrhunderts für die Hofdamen, später Brauhaus. Lady Baillie machte daraus Gästezimmer.']),()=>{
      const M=[[-8.4,36],[9.8,27.9],[11.4,36.4],[14.4,45.2],[8.6,49],[-3.8,52.4],[-6,43.4]],one=mull(1,.55,1.5),pair=mull(2,.55,1.5)
      const f=body(M,-3.4,7.9,{0:[[4.6,[.12,.39,.58,.85],one],[4.6,[.25,.72],pair],[1.1,[.72],pair],[2.4,[.25],mull(2,.45,.9)],[.1,[.25,.56],door(1,2,{kind:'segment'})]],
        1:[[5.2,[.3,.75],pair],[2.4,[.3,.75],pair]],2:[[5.4,[.25,.75],pair],[2.6,[.3,.7],one],[-.4,[.25,.75],pair],[-2.3,[.5],door(1,1.9)]],3:[[5.2,[.5],pair],[2,[.5],pair],[-1,[.5],pair]],4:[[5.2,[.2,.5,.84],pair],[2.2,[.2,.84],one],[-1.4,[.3,.7],one]],5:[[4.8,[.3,.72],pair],[1.4,[.5],pair]],6:[[4.8,[.5],pair],[1.2,[.5],one]]},{c:{breast:.75,high:.7,merlon:1.05,gap:.7},courses:[7.6]})
      const r=grow(M,-.8),q=grow(M,-3.2),i=grow(M,-4.6);skirt(r,7.95,q,9.8);skirt(q,9.8,i,7.9);loose('#8b5b47',7,()=>{for(const [x,z] of [[4,43],[-2.4,45.8],[7.4,34.8]]){k.solid(rect(frame(x,z,20),1.6,1),7.8,11.8)}})
      block(f[4],f[4].long*.62-1,f[4].long*.62+1,-3,10.8,.9,-.3);block(f[4],f[4].long*.4-.5,f[4].long*.4+.5,-3,4,1,-.1)
    })

    /* ---- Gatehouse ---- */
    u({ink:'#c0b08e',kind:RUBBLE,...story(['Gatehouse','Torhaus'],['The gate tower was built around 1280 under Edward I and got its row of holes for dropping missiles around 1400. The long ranges beside it held the guard, stables and later the servants.','Der Torturm entstand um 1280 unter Eduard I. und erhielt um 1400 die Reihe von Löchern zum Herabwerfen von Geschossen. Die langen Trakte daneben dienten den Wachen, als Ställe und später den Bediensteten.'])},()=>{
      const tiles={ink:TILE,kind:TILES,over:.3},pair=mull(2,.42,1.3),arched=lancet(2,1.8,.5)
      const N=[[-76.2,25.2],[-68,21.7],[-64.9,40.6],[-74.2,40.8]];body(N,-6,6.7,{0:[[1.4,[.5],lancet(2,2.2,.6)]],1:[[2.6,[.3,.42],lancet(1,1.8,.6)],[2.6,[.72,.82],lancet(1,1.8,.6)],[-.5,[.12],door(1.1,2.2)],[-.5,[.55],door(1.2,2.2)]],3:[[2.4,[.35],lancet(2,2,.55)],[3,[.7],pair]]},{rim:[0,3],c:{breast:1,high:.85,merlon:1.2,gap:1}})
      saddle([-75.2,25.6],[-68,22.4],[-73.4,40.8],[-64.9,40.6],[-71.8,24],[-69.4,41.4],6.7,10.1,tiles);loose('#c0b08e',RUBBLE,()=>k.polygon([[-75.2,6.7,25.5],[-68.2,6.7,22.4],[-71.8,10,23.9]]))
      const S=[[-69.6,45.6],[-63.7,44.4],[-58.8,57.4],[-66.4,58.6]];body(S,-3,6.2,{1:[[2.4,[.2,.55],lancet(2,1.8,.5)],[-.5,[.42,.85],lancet(2,1.5,.5)],[-.7,[.66],door(1,1.9)]],2:[[2.4,[.5],pair]]},{rim:false});saddle([-69.6,45.6],[-63.7,44.4],[-66.4,58.6],[-58.8,57.4],[-67,44.2],[-62.8,58],6.2,9.9,tiles)
      loose('#c0b08e',RUBBLE,()=>k.polygon([[-66.2,6.2,58.5],[-59,6.2,57.4],[-62.8,9.8,57.8]].reverse()))
      const L=[[-81,50.6],[-73.6,46.4],[-66.4,58],[-68.6,62.2]];body(L,-6.6,4.9,{3:[[1.3,[.3,.66],pair]]},{rim:false,out:.8});saddle([-81,50.6],[-73.6,46.4],[-68.6,62.2],[-66.4,58],[-76.4,48.2],[-68,59.4],4.9,7.6,tiles)
      const F=[[-68.6,62.1],[-66.6,57.6],[-59.6,56.8],[-53,55.4],[-51.6,62.2],[-64.4,64.2]];body(F,-6,3.2,{3:[[.4,[.4,.7],pair]],4:[[.6,[.2,.5,.8],mull(1,.5,1)]]},{c:{breast:1.2,high:.02,merlon:4,gap:.01},out:.4})
      // The chapel-like annex north of the gate.
      const V=[[-81.4,33.6],[-75.4,32.4],[-74.4,41.4],[-82,43.4]];body(V,-6.6,2.7,{3:[[-.2,[.3],lancet(1,1.7,.5)],[-.4,[.7],lancet(2,1.9,.5)]]},{rim:false,out:.6});saddle([-81.4,33.6],[-76,32.6],[-82,43.4],[-76,42.2],[-78,33.6],[-78,41.6],2.7,4.8,tiles)
      rampart([[-76.4,24.6,-6,.4],[-80,28.4,-6.6,.4],[-81.6,33.8,-6.6,.8]].reverse(),{thick:.8,batter:.4})
      // Inner tower with the way through, then the gate tower with its hipped roof.
      const I=[[-70.4,40],[-65.2,39.8],[-63.6,45.4],[-69.4,46.4]],T=[[-81.8,43.2],[-75.4,41.8],[-72.6,49],[-81.2,51]],fi=sidesOf(I),ft=sidesOf(T),gate={n:1,w:2.9,h:3.7,kind:'pointed',back:'dark',deep:2.6,over:true,sill:false}
      body(I,-2,9.3,{1:[[-.5,[.42],{...gate,h:3.4,w:2.8,kind:'segment',over:false}],[4.6,[.5],lancet(2,2,.5)]]},{c:{breast:.45,high:.75,merlon:1,gap:.6}})
      body(T,-6.6,8.3,{3:[[-.9,[.5],gate],[.4,[.14],lancet(1,1.7,.5)]]},{rim:false,out:.3});tent(grow(T,.3),8.2,[-77.6,46.6],10.9)
      loose(TRIM,PLAIN,()=>{const f=ft[3],c=f.long/2;arch(f,c,-.9,1.4,1.65,.26,.12,12);block(f,c-2,c+2,4.1,4.3,.12);for(let i=0;i<6;i++){const s=c-1.9+i*.76;for(const [y,o] of [[5.2,.3],[5.6,.5],[6,.7]])block(f,s-.13,s+.13,y,y+.42,o)}});block(ft[3],ft[3].long/2-2.4,ft[3].long/2+2.4,6.4,8.2,.7)
      stack(-75.4,42.4,0,1.2,6,11.2);stack(-66.6,51.4,70,1.2,8,11.6);stack(-60.8,56,70,1.1,7,10.8);void fi
    })
    /* ---- Bridge and barbican ---- */
    u({ink:'#a99d85',kind:RUBBLE,...story(['Barbican and mill','Vorwerk und Mühle'],['Three causeways met in this rare triple barbican, each with an own gate and drawbridge. The fortified mill beside it ground corn with the water of the lake.','Drei Dämme trafen sich in diesem seltenen dreiteiligen Vorwerk, jeder mit eigenem Tor und eigener Zugbrücke. Die befestigte Mühle daneben mahlte Korn mit dem Wasser des Sees.'])},()=>{
      const b=[[-81.6,48.2],[-95.6,51.2],[-94.6,55.2],[-80.8,51.2]],f=sidesOf(b);k.solid(b,-7,-.9,{top:['#a79c86',PAVING],openings:[...passage(f[0].at(f[0].long*.42),f[2].at(f[2].long*.58),-6.6,'round',4.2,4.8)]});for(const i of [0,2])k.parapet([f[i].at(f[i].long),f[i].at(0)],-.9,{closed:false,breast:1.15,high:.02,merlon:6,gap:.01,thick:.45,loops:false})
      line([-95,51.4],[-101,50.6],.6,.3,{rag:.15});line([-94.8,55],[-93.4,62],.6,.3,{rag:.15});line([-93.4,62],[-91.4,72],.6,.1,{rag:.3})
      line([-133,39.2],[-119.4,40],2,1.2,{rag:.35,windows:[[-128,39.4,-3.6,1.7,2.8,'pointed'],[-122.6,39.7,-2.6,.4,1.4,'slit']]});line([-132,38.4],[-131.6,52],1.7,[[-132,38,1.2],[-132,46,.4],[-131.6,52,-2.6]],{rag:.5,windows:[[-131.9,43,-6.4,1.2,1.8,'round'],[-131.8,47,-3.6,.8,1.4,'rect']]})
      line([-119.6,39.4],[-113,43.4],1.2,[[-119.6,39.4,.8],[-113,43.4,-1.6]],{rag:.5});line([-113.2,39.4],[-112.8,64],1.5,[[-113,40,1.4],[-113,52,1.4],[-113,64,1.8]],{rag:.25,windows:[[-113,44,-1.2,1.6,2.1,'pointed'],[-113,56,-.4,.4,1.2,'slit']]});line([-127,40],[-126.6,48.6],.8,[[-127,40,-2],[-126.6,48.6,-3.4]],{rag:.3})
    })
    /* ---- Walls of the island ---- */
    u({ink:'#a3977f',kind:RUBBLE,...story(['Walls of the island','Mauern der Insel'],['The wall with its low round bastions dates from the rebuilding for Edward I after 1278. It rises straight out of the lake on the north side; towards the south a bank with a path lies before it.','Die Mauer mit ihren niedrigen runden Bastionen stammt aus dem Umbau für Eduard I. nach 1278. Im Norden steigt sie unmittelbar aus dem See auf; im Süden liegt eine Böschung mit einem Weg davor.'])},()=>{
      const cope={thick:.9,batter:.5},drum=(x,z,r)=>{k.solid(arc(x,z,r,0,360,26),-7,-.1,{out:.4,top:['#a79c86',PAVING]});k.parapet(arc(x,z,r,0,360,26),-.1,{breast:.75,high:.02,merlon:3,gap:.01,thick:.45,loops:false})}
      drum(-1.2,-40.4,3.8);drum(-38.4,-8.8,3.5);rampart([[-5,-37.4,-6.6,.7],[-35.6,-11.4,-6.6,.6]].reverse(),cope);rampart([[-41.4,-6.6,-6.6,.6],[-68,16.4,-6.6,.5]].reverse(),cope);line([1.8,-37.6],[7.6,-37.4],.6,.8,{rag:.05,foot:-6})
      rampart([[40.6,-11.6,-3,.9],[40.6,-1,-3,1],[31.4,20,-3,1.1],[24.8,28,-3,1.2],[21.6,27,-3,1.2],[19.6,34.4,-3,1],[11,37.4,-3,1]].reverse(),{thick:.6,batter:.1})
      rampart([[47,-7.6,-5.8,-1.2],[43.6,9.4,-5.8,-1.2],[33.4,26.4,-5.8,-1.2]].reverse(),{thick:.6,batter:.3});rampart([[28.4,33.4,-5.8,-1.2],[16,47,-5.8,-1.3],[-10,57.6,-5.8,-1.4],[-27,61.2,-5.8,-1.5],[-52,66,-5.8,-1.5]].reverse(),{thick:.6,batter:.3});k.solid(arc(32,31,3.1,0,360,20),-6,-1,{out:.3,top:['#8d8672',PAVING]})
      rampart([[-4,52.6,-3,.6],[-22,57,-3,.6],[-40,60.6,-3,.6],[-44.4,58,-3,.6],[-46,50,-3,.4]].reverse(),{thick:.5,batter:.1})
      u({ink:'#4b6b34',kind:LEAVES,loose:true},()=>k.solid([[-9.6,37],[-9,39.4],[-41,46],[-41.6,43.6]],-1.2,2.1))
    })
  })
  // The gravel drive around the lawn with its low iron rail.
  loose('#3b3d3c',PLAIN,()=>{const r=Array.from({length:44},(_,i)=>{const a=i/44*6.2832,x=Math.cos(a)*27,z=Math.sin(a)*19.5,c=.8,s=-.6;return [-17.6+x*c-z*s,10+x*s+z*c]});r.forEach((q,i)=>{const n=r[(i+1)%44],y=ground(...q)+.45;k.beam([q[0],y,q[1]],[n[0],ground(...n)+.45,n[1]],.05);k.beam([q[0],y-.6,q[1]],[q[0],y+.05,q[1]],.06)})})
  for(const [x,z] of [[8,-3],[10,-1],[6,2],[-4,-12],[20,2],[-58,38],[-56,40],[-88,51],[-86,52],[-100,60],[-28,50],[-24,51],[-20,49]])p.figure?.(x,z)
}

export const castle=surveyed({
  id:'leeds',name:['Leeds Castle','Leeds Castle'],place:['England','England'],spot:[.63008,51.24882],zero:62,survey:240,reach:200,office:'eng',seed:4,woods:[900,.06],
  // For scripts/castle_lidar.py, which reads this line as JSON.
  scan:{"own":[[-136,36],[-112,36],[-94,48],[-84,46],[-84,30],[-70,15],[-42,-12],[-4,-46],[18,-42],[20,-62],[30,-84],[44,-84],[52,-74],[47,-48],[34,-46],[32,-38],[44,-18],[53,-12],[48,10],[37,33],[18,51],[-10,60],[-54,69],[-70,65],[-82,54],[-96,58],[-112,66],[-128,54],[-136,52]],"ledges":[[[-82,44],[-82,34],[-69,16],[-42,-7],[-39,-12],[-35,-11],[-5,-37],[-1,-44],[4,-40],[24,-39],[43,-14],[41,0],[32,20],[25,28],[20,34],[14,45],[-4,53],[-24,57],[-44,59],[-56,62],[-68,62],[-81,51]]],"paving":[[[-44,22],[-45,14],[-36,2],[-22,-8],[-8,-13],[4,-11],[12,-3],[15,8],[11,18],[2,27],[-10,34],[-26,37],[-37,35],[-43,30]],[[-64,30],[-58,44],[-52,52],[-48,46],[-46,38],[-40,33],[-42,26],[-50,30],[-56,36]],[[43,-9],[39,8],[30,24],[24,32],[14,46],[8,51],[-22,60],[-50,62],[-50,56],[-22,58],[4,54],[16,48],[29,31],[42,8],[46,-6]],[[-96,52],[-112,52],[-112,64],[-100,74],[-94,64]]],"lawns":[[[-40,22],[-41,15],[-33,4],[-20,-5],[-8,-9.6],[2,-8],[8.6,-1],[11,8],[8,16],[0,24],[-11,30.6],[-25,33.6],[-34,31.6]]],"keep":[[-57,30,10],[-62,22,12],[-54,23,8],[-46,45,7],[-104,41,10],[-45,11,4]]},
  soil:{uGrass:'#63863c',uDry:'#8b9a50',uSoil:'#76694e',uRock:'#978c76',uTree:'#41602e',uPath:'#b5a288'},air:['#7da6d0','#dde6e9'],sun:[225,42],
  look:{wall:['#a98a72',ASHLAR],roof:['#7d5646',TILES],trim:'#e0d8c6',eaves:.25,windows:{wide:1.05,high:1.4,every:3.2,story:3}},more,
  themes:[['b',['Britain and Scotland','Britannien und Schottland']]],
  stages:[[2025,['Today','Heute'],['The Gloriette in the lake, the house of 1823 and the medieval gatehouse.','Die Gloriette im See, das Haus von 1823 und das mittelalterliche Torhaus.']]],
  home:[[4,0,-14],290,17,215],cover:[[12,1,-24],295,17,160],mini:{view:[[0,0,-8],290,34,270],foot:-7},table:[0,-8,92,290],
  sights:[
    [['Entrance front','Eingangsseite'],[14,7,-12],220,8,74],[['Gloriette','Gloriette'],[34,3,-66],285,14,78],[['Bridge and clock tower','Brücke und Uhrturm'],[31,3,-48],115,6,60],[['From the south-east','Von Südosten'],[26,3,-28],125,9,130],
    [['Gatehouse','Torhaus'],[-76,2,46],262,12,56],[['Maiden’s Tower','Jungfernturm'],[2,3,42],350,16,62],[['Barbican and mill','Vorwerk und Mühle'],[-120,-2,48],300,26,66],[['From above','Von oben'],[-10,0,-6],200,64,290]
  ],
  story:[
    ['The Norman lord Robert de Crèvecoeur began a stone castle on two islands in the river Len in 1119. In 1278 it came to Edward I and his queen Eleanor of Castile. He dammed the river into a lake and built the outer wall, the gate tower and the barbican. For about 150 years it was the custom that the king gave Leeds to his queen; six of them held it.','Der normannische Herr Robert de Crèvecoeur begann 1119 eine steinerne Burg auf zwei Inseln im Fluss Len. 1278 kam sie an Eduard I. und seine Königin Eleonore von Kastilien. Er staute den Fluss zu einem See und baute die äußere Mauer, den Torturm und das Vorwerk. Rund 150 Jahre lang war es Brauch, dass der König Leeds seiner Königin gab; sechs von ihnen besaßen es.'],
    ['In 1321 the gates stayed shut to Queen Isabella, and the archers killed some of her men. Edward II besieged the castle and took it within two weeks. Henry VIII stayed here with Catherine of Aragon in 1520 on the way to the Field of the Cloth of Gold in France. In the Civil War the owners stood on the side of Parliament, so it was spared.','1321 blieben die Tore vor Königin Isabella verschlossen, und die Bogenschützen töteten einige ihrer Leute. Eduard II. belagerte die Burg und nahm sie binnen zwei Wochen. Heinrich VIII. machte hier 1520 mit Katharina von Aragon Halt auf dem Weg zum Treffen auf dem Güldenen Feld in Frankreich. Im Bürgerkrieg standen die Besitzer auf der Seite des Parlaments, so blieb sie verschont.']
  ],
  about:['Outlines and heights of walls, towers and roofs come from a laser scan with a height every metre. The windows of the entrance front, of the north-west and south-east sides, of the Gloriette, the gatehouse and one side of the Maiden’s Tower follow photographs from the air and the ground, read to about half a metre. Estimated are the windows towards the inner court, on the kitchens and on the other sides of the Maiden’s Tower, and the ruined mill.','Umrisse und Höhen von Mauern, Türmen und Dächern stammen aus einem Laserscan mit einer Höhe je Meter. Die Fenster der Eingangsseite, der Nordwest- und der Südostseite, der Gloriette, des Torhauses und einer Seite des Jungfernturms folgen Fotografien aus der Luft und vom Boden, auf etwa einen halben Meter abgelesen. Geschätzt sind die Fenster zum Innenhof, an den Küchen und an den übrigen Seiten des Jungfernturms sowie die Mühlenruine.'],
  sources:[['Leeds Castle, history','https://leeds-castle.com/history/'],['Historic England, Leeds Castle','https://historicengland.org.uk/listing/the-list/list-entry/1018789']]
})
