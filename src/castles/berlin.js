import {arc,ASHLAR,at,EARTH,frame,IRON,LEAVES,PLAIN,rect} from './kit.js'

// Berlin from Charlottenburg to the Reichstag in one landscape, see region.js. The palace, its park and the Reichstag come from their own files;
// here stands the Victory Column in the middle. Its width and height come from the survey, its details from photographs. Its base is turned by 7°.
const RED='#6f5c54',DARK='#4b4a41',GOLD='#cf9f36',PALE='#a9a18f',BRONZE='#46503f'
/** A sight that shows a palace of the region: its place in the city, the view, the year it needs, and its id. */
const palace=(name,view,id)=>[name,...view,2025,undefined,id]
/** Name and text of a part. */
const story=(name,text)=>({item:{name,text}})

function column(k,ground){
  const X=.8,Z=.2,f=frame(X,Z,83),loose=(ink,kind,draw)=>k.using({ink,kind,loose:true},draw),y=2.4,ring=(r,y0,y1,n=48,r1=r)=>k.cone(X,Z,r,r1,y0,y1,n)
  const box=(l,w,y0,y1)=>k.solid(rect(f,l,w),y0,y1)
  // A round terrace with steps, and hedges between the ways on it.
  k.using({ink:PALE,kind:ASHLAR},()=>{for(let i=0;i<5;i++)ring(22.6-i*.42,ground(X,Z+27)-1.5,y-.95+i*.19)})
  for(const a of [45,135,225,315])loose('#3f5a2d',LEAVES,()=>{for(let i=0;i<8;i++){const [p,q]=arc(X,Z,29,a-26+i*6.5,a-19.5+i*6.5,1),[s,t]=arc(X,Z,30.6,a-26+i*6.5,a-19.5+i*6.5,1),h=ground(...p);k.solid([q,p,s,t],h-.5,h+1,{under:false})}})
  k.using(story(['Victory Column','Siegessäule'],['Begun in 1865 after the war against Denmark and finished in 1873, designed by Heinrich Strack. Two more wars had followed, against Austria and France, so the column had three drums, with rows of gilded cannon barrels. It stood in front of the Reichstag. In 1938 and 1939 it was moved here, to the middle of the Tiergarten, and given a fourth drum. 285 steps lead up to the platform.','1865 nach dem Krieg gegen Dänemark begonnen und 1873 vollendet, entworfen von Heinrich Strack. Zwei weitere Kriege waren gefolgt, gegen Österreich und Frankreich, darum hatte die Säule drei Trommeln mit Reihen vergoldeter Geschützrohre. Sie stand vor dem Reichstag. 1938 und 1939 wurde sie hierher in die Mitte des Tiergartens versetzt und bekam eine vierte Trommel. 285 Stufen führen zur Plattform.']),()=>{
    // The base of red granite with its four corners and the bronze reliefs between them.
    k.using({ink:RED,kind:ASHLAR},()=>{
      box(23.4,23.4,y-1,y+.5);box(21,21,y+.5,y+6);box(22,22,y+6,y+6.6)
      for(const a of [-1,1])for(const b of [-1,1]){const g=frame(...at(f,a*9.4,b*9.4),83);k.box(g,5,5,y-1,y+1.1);k.box(g,4.4,4.4,y+1.1,y+5.9);k.box(g,5.1,5.1,y+5.9,y+6.65)}
      ring(9.6,y+6.5,y+7.2);ring(9.1,y+7.2,y+8.2);ring(8.7,y+8.2,y+9)
    })
    for(let i=0;i<4;i++){
      const g=frame(...at(f,[0,10.55,0,-10.55][i],[10.55,0,-10.55,0][i]),83+(i%2?90:0));loose(BRONZE,PLAIN,()=>k.box(g,12.6,.16,y+2.2,y+5))
      // Figures of the reliefs, by example.
      loose('#5d6750',PLAIN,()=>{for(let n=0;n<34;n++){
        // Men in two rows that lean and march, every seventh on a horse, with flags and lances above them.
        const u=-5.9+n*.355,back=n%2,h=1.25+(n*37%10)/18+back*.55,lean=(n*53%9-4)/13,p=(a,b,o=.14)=>{const [c,d]=at(g,a,(i%3?-1:1)*o);return [c,y+2.35+b,d]}
        for(const o of [.13,-.13]){k.beam(p(u-lean*.4,0,o),p(u+lean*.4,h,o),.2,.24);k.beam(p(u+lean*.45,h,o),p(u+lean*.5,h+.27,o),.19,.19);if(n%7===3){k.beam(p(u-.7,.95,o),p(u+.7,1.1,o),.26,.44);k.beam(p(u+.65,1.1,o),p(u+1,1.75,o),.24,.24)}if(n%5===1)k.beam(p(u,1,o),p(u+.5+lean,2.5,o),.1,.07)}
      }})
    }
    // The hall of columns around a round core with the mosaic.
    k.using({ink:'#a88442',kind:PLAIN},()=>ring(4.6,y+9,y+15.6,32))
    loose('#6d5a45',PLAIN,()=>{for(let i=0;i<72;i++){
      const a=(i*5+(i*31%7)/3)/57.2958,h=1.5+(i*29%9)/7,low=10+(i*5%4)*.75,p=(t,b)=>[X+Math.sin(a+t)*4.62,y+low+b,Z-Math.cos(a+t)*4.62],t=(i*17%5-2)/40
      k.using({ink:['#5b4a3c','#7b4438','#46525c','#b9a47c','#5c6242','#8a6f4a'][i*7%6],kind:PLAIN},()=>{k.beam(p(-t,0),p(t,h),.34,.14);k.beam(p(t,h),p(t*1.2,h+.3),.2,.16)})
    }})
    for(let i=0;i<16;i++){const a=(i+.5)*22.5/57.2958,q=[X+Math.sin(a)*7.5,Z-Math.cos(a)*7.5];k.using({ink:'#84604f',kind:PLAIN},()=>{k.cone(...q,.62,.52,y+8.9,y+9.3,12);k.cone(...q,.5,.43,y+9.3,y+15,12,{under:false})});loose(DARK,PLAIN,()=>{k.cone(...q,.44,.7,y+15,y+15.5,12);k.box(frame(...q,i*22.5+101.25),1.35,1.35,y+15.5,y+15.65)})}
    loose(GOLD,IRON,()=>{for(let i=0;i<64;i++){const [p,q]=arc(X,Z,7.5,i*5.625,i*5.625+5.625,1);for(const h of [9.5,9.95])k.beam([p[0],y+h,p[1]],[q[0],y+h,q[1]],.06,.06);k.beam([p[0],y+9,p[1]],[p[0],y+9.95,p[1]],.05,.05)}})
    k.using({ink:RED,kind:ASHLAR},()=>{ring(8.35,y+15.6,y+16.5);ring(8.5,y+16.5,y+17.1);ring(9,y+17.1,y+17.6)});k.using({ink:'#6f7f70',kind:PLAIN},()=>ring(9.05,y+17.6,y+18.3,48,3.6))
    // Foot, four drums that taper, and the capital with its eagles.
    k.using({ink:DARK,kind:PLAIN},()=>{ring(3.75,y+17.7,y+18.6,40);ring(3.45,y+18.6,y+19.4,40,3.1);ring(3.2,y+19.4,y+20,40);ring(3.05,y+20,y+20.9,40,2.65)})
    const levels=[20.9,27.7,34.3,41,47.6],r=h=>2.62-(h-20.9)*.0105
    for(let d=0;d<4;d++){
      const a=levels[d],b=levels[d+1]
      k.using({ink:'#6b675a',kind:PLAIN},()=>ring(r(a)-.12,y+a,y+b,40,r(b)-.12));k.using({ink:DARK,kind:PLAIN},()=>{ring(r(a)+.12,y+a,y+a+.35,40);ring(r(b)+.02,y+b-.45,y+b,40,r(b)+.14)})
      // Twenty flutes stand between narrow ribs; a gilded barrel leans in each.
      for(let i=0;i<20;i++){
        const t=i*18/57.2958,p=(o,h,w=0)=>[X+Math.sin(t)*o+Math.cos(t)*w,y+h,Z-Math.cos(t)*o+Math.sin(t)*w],u=(i+.5)*18/57.2958,q=(o,h)=>[X+Math.sin(u)*o,y+h,Z-Math.cos(u)*o]
        loose('#7a7566',PLAIN,()=>k.beam(p(r(a)-.06,a+.3),p(r(b)-.06,b-.4),.2,.24))
        loose(GOLD,IRON,()=>{const x=q(r(a)+.12,0);k.cone(x[0],x[2],.17,.1,y+a+.45,y+a+2.1,7);k.cone(x[0],x[2],.13,.15,y+a+2.1,y+a+2.25,7);k.cone(x[0],x[2],.05,.2,y+a+.3,y+a+.5,7)})
      }
      loose(GOLD,PLAIN,()=>k.cone(X,Z,r(a)+.2,r(a)+.2,y+a+.75,y+a+.92,40,{under:false,over:false}))
    }
    k.using({ink:DARK,kind:PLAIN},()=>{ring(2.4,y+47.6,y+49.5,32,3.15);ring(3.3,y+49.5,y+50,8)})
    loose('#5f5c4d',PLAIN,()=>{for(let i=0;i<8;i++){const t=(i+.5)*45/57.2958,p=(o,h,w)=>[X+Math.sin(t)*o+Math.cos(t)*w,y+h,Z-Math.cos(t)*o+Math.sin(t)*w];k.beam(p(2.62,47.8,0),p(2.95,49.3,0),.4,.4);for(const s of [-1,1])k.beam(p(2.75,48.3,s*.2),p(3.05,49.1,s*1),.16,.5)}})
    // The platform with its gilded lattice and the cage above it.
    const deck=arc(X,Z,3.2,22.5,382.5,8).slice(0,8)
    deck.forEach((p,i)=>{const q=deck[(i+1)%8],g=(s,h,o=0)=>[p[0]+(q[0]-p[0])*s,y+h,p[1]+(q[1]-p[1])*s]
      loose(GOLD,IRON,()=>{for(const h of [50.1,51.2])k.beam(g(0,h),g(1,h),.09,.09);for(let n=0;n<8;n++){k.beam(g(n/8,50.1),g((n+1)/8,51.2),.05,.05);k.beam(g((n+1)/8,50.1),g(n/8,51.2),.05,.05)}k.beam(g(0,50),g(0,51.5),.14,.14)})
      loose('#3a3b38',IRON,()=>{for(let n=0;n<5;n++)k.beam(g(n/5,51.2),g(n/5,52.6),.035,.035);for(const h of [51.9,52.6])k.beam(g(0,h),g(1,h),.035,.035)})})
    k.using({ink:'#85827a',kind:PLAIN},()=>{ring(1.55,y+50,y+52.1,20);ring(1.7,y+52.1,y+52.35,20);ring(1.35,y+52.35,y+53,20,1)})
  })
  k.using(story(['Victoria','Viktoria'],['The gilded goddess of victory by Friedrich Drake is 8.3 metres tall. She holds up a laurel wreath and carries a staff with the Iron Cross. Berliners call her Goldelse. She looks to the west.','Die vergoldete Siegesgöttin von Friedrich Drake ist 8,3 Meter hoch. Sie hebt einen Lorbeerkranz und trägt einen Stab mit dem Eisernen Kreuz. Die Berliner nennen sie Goldelse. Sie blickt nach Westen.']),()=>k.using({ink:GOLD,kind:PLAIN},()=>{
    // a: to the west, where she looks; b: to the north, her right hand.
    const o=y+52.9,p=(a,b,h)=>[X-a,o+h,Z-b],limb=(...q)=>{for(let i=1;i<q.length;i++)k.beam(p(...q[i-1].slice(0,3)),p(...q[i].slice(0,3)),q[i][3],q[i][3])}
    // The robe: rings of folds from the hem that blows back, over the hips to the chest.
    const rings=[[-.35,0,.15,1.15,.85],[-.3,0,.9,.95,.8],[-.1,0,1.9,.72,.68],[.05,0,2.8,.56,.6],[.1,0,3.3,.42,.5],[.14,0,3.9,.5,.62],[.12,0,4.4,.4,.62],[.12,0,4.65,.16,.2]],n=14
    const at_=([a,b,h,ra,rb],i,k_)=>{const t=i/n*Math.PI*2,w=1+(i%2?-.1:.07)*Math.max(0,1-k_/4);return p(a+Math.cos(t)*ra*w,b+Math.sin(t)*rb*w,h)}
    for(let j=1;j<rings.length;j++)for(let i=0;i<n;i++)k.quad(at_(rings[j-1],i,j-1),at_(rings[j-1],i+1,j-1),at_(rings[j],i+1,j),at_(rings[j],i,j))
    limb([.35,-.25,-.1],[.4,-.2,1.2,.3]);limb([-.9,.2,.5],[-1.7,.1,.7,.45]);limb([-.9,-.3,.6],[-1.5,-.5,.9,.4])
    k.cone(X-.18,Z,.17,.17,o+4.55,o+4.85,8);k.cone(X-.2,Z,.2,.29,o+4.8,o+5.1,10);k.cone(X-.2,Z,.3,.06,o+5.1,o+5.5,10);for(const s of [-1,1])limb([.2,s*.12,5.35],[.1,s*.42,5.85,.1])
    limb([.12,.55,4.3],[.4,1.25,4.5,.26],[.5,1.7,5.5,.2]);limb([.12,-.55,4.3],[.35,-1,3.6,.26],[.7,-.95,3.7,.2])
    for(let i=0;i<12;i++){const c=t=>[.5,1.85+Math.cos(t)*.38,5.95+Math.sin(t)*.38];limb(c(i/12*6.283),[...c((i+1)/12*6.283),.12])}
    limb([.72,-.95,2.2],[.72,-.95,7.1,.1]);for(let i=0;i<10;i++){const c=t=>[.72,-.95+Math.cos(t)*.32,7.4+Math.sin(t)*.32];limb(c(i/10*6.283),[...c((i+1)/10*6.283),.09])}limb([.72,-1.2,7.4],[.72,-.7,7.4,.1]);limb([.72,-.95,7.15],[.72,-.95,7.65,.1]);limb([.72,-.95,7.7],[.72,-.95,8.3,.16])
    // Wings of feathers in two rows, spread up and back.
    for(const s of [-1,1])for(let i=0;i<11;i++){
      const t=i/10,root=[-.25-t*.35,s*(.3+t*.95),4.35+t*1.05],l=2.6-Math.abs(t-.75)*1.5,to=[-.75-t*.75,s*(.55+t*2.35),root[2]+(t-.35)*l*1.05]
      const q=(c,e,w)=>p(c[0]+e*w,c[1],c[2]-e*w*.6);k.quad(q(root,1,.16),q(root,-1,.2),q(to,-1,.16),q(to,1,.1));k.quad(q(root,-1,.2),q(root,1,.16),q(to,1,.1),q(to,-1,.16));limb([-.2,s*.3,4.2],[root[0],root[1],root[2]+.1,.2])
    }
  }))
}
export const castle={
  id:'berlin',region:'berlin',dem:'berlin',name:['Berlin: from Charlottenburg to the Reichstag','Berlin: von Charlottenburg bis zum Reichstag'],place:['Germany','Deutschland'],spot:[13.35008,52.51451],zero:34,
  usual:2025,seed:7,reach:160,farthest:4200,haze:.00007,air:['#7fa8d2','#dbe4e8'],sun:[215,42],firs:.03,
  soil:{uGrass:'#586f3b',uDry:'#78854c',uSoil:'#8b857a',uRock:'#8f8a7f',uTree:'#3a5230',uPath:'#9c988f'},land:(x,z,natural)=>natural,themes:[['A',['Germany','Deutschland']]],cuts:[],
  lawns:[[0,0,60]],marks:[[['Victory Column','Siegessäule'],[.8,66,0]]],
  about:['Land, waters, streets, trees and the outlines and heights of the houses come from the survey of Berlin and OpenStreetMap, for 7.8 by 3.4 km. The houses are plain boxes with painted windows and simple roofs; bridges, railways and the arches of the city line are missing. Charlottenburg Palace with its park and the Reichstag are drawn by hand, and so is the Victory Column, after its measured size and photographs. Its reliefs and mosaic are shown only by example. Everything stands as today.','Gelände, Gewässer, Straßen, Bäume sowie Umrisse und Höhen der Häuser stammen aus der Vermessung von Berlin und von OpenStreetMap, auf 7,8 mal 3,4 km. Die Häuser sind einfache Körper mit gemalten Fenstern und schlichten Dächern; Brücken, Eisenbahnen und die Bögen der Stadtbahn fehlen. Schloss Charlottenburg mit seinem Park und der Reichstag sind von Hand gezeichnet, ebenso die Siegessäule nach ihren gemessenen Maßen und nach Fotografien. Ihre Reliefs und das Mosaik sind nur angedeutet. Alles steht wie heute da.'],
  stages:[[2025,['Today','Heute'],['The city as it was measured in 2025 and 2026.','Die Stadt, wie sie 2025 und 2026 vermessen wurde.']]],
  home:[[0,30,0],262,17,420],mini:{view:[[.8,36,0],250,6,150],foot:1.4},cover:[[0,34,0],262,15,330],table:[0,0,60,250],
  sights:[
    [['Victory Column','Siegessäule'],[.8,34,0],262,4,120],
    [['Victoria','Viktoria'],[.5,59,.2],285,-6,26],
    [['Hall of columns and reliefs','Säulenhalle und Reliefs'],[.8,10,0],245,6,48],
    palace(['Reichstag Building','Reichstagsgebäude'],[[1755,18,-460],287,15,260],'reichstag'),
    palace(['Charlottenburg Palace','Schloss Charlottenburg'],[[-3688,12,-792],14,20,240],'charlottenburg'),
    [['Whole palace park','Ganzer Schlosspark'],[-3750,0,-1120],170,42,900],
    [['Belvedere','Belvedere'],[-3711,11,-1452],252,7,50],
    [['Mausoleum','Mausoleum'],[-3514,6,-760],32,8,45],
    [['Tiergarten and avenue','Tiergarten und Straße des 17. Juni'],[300,20,-40],262,9,900],
    [['From Charlottenburg to the east','Von Charlottenburg nach Osten'],[-3300,10,-700],290,17,900]],
  story:[
    ['In 1695 Sophie Charlotte had a summer house built at the village of Lietzow, west of the city. The town that grew in front of her palace was called Charlottenburg and joined Berlin only in 1920.','1695 ließ Sophie Charlotte beim Dorf Lietzow westlich der Stadt ein Sommerhaus bauen. Die Stadt, die vor ihrem Schloss wuchs, hieß Charlottenburg und kam erst 1920 zu Berlin.'],
    ['The straight road from the palace in the city to Charlottenburg runs through the Tiergarten, once the hunting ground of the electors. It was widened in the 1930s, when the Victory Column was set in its middle.','Die gerade Straße vom Stadtschloss nach Charlottenburg führt durch den Tiergarten, einst das Jagdrevier der Kurfürsten. In den 1930er Jahren wurde sie verbreitert und die Siegessäule in ihre Mitte gesetzt.']],
  sources:[['visitBerlin: Victory Column (German)','https://www.visitberlin.de/de/siegessaeule-berlin'],['berlin.de: Victory Column','https://www.berlin.de/sehenswuerdigkeiten/3560160-3558930-victory-column.html'],['Geoportal Berlin: terrain, surface and height of the vegetation, dl-de/zero-2-0','https://gdi.berlin.de/'],['OpenStreetMap and Overture Maps, ODbL','https://www.openstreetmap.org/copyright']],
  build:column
}
