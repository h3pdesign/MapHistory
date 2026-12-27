import {inValley} from './valley.js'
import town from './towns/nollig.js'
import {face,mason} from './facade.js'
import {roofer,turned} from './roofs.js'
import {battler,front} from './battlements.js'
import {arc,LEAVES,PLAIN,PLASTER,RUBBLE,WOOD} from './kit.js'

// Nollig above Lorch. The survey ends before it: the outline comes from the map and Luthmer's plan of 1902, everything else is drawn by hand after photographs from the south, the valley and the air.
const STONE='#776b5f',DARKER='#6d6257',WHITE='#dcdcd8',TOP=46
const story=(name,text)=>({item:{name,text}}),W=[-5.3,2],S_=[1.2,8.6],E=[7.7,1.3],N=[1.9,-3.9],WEST=[-6,.1],NORTH=[.6,-5.6]
function draw(k,ground,p){
  const m=mason(k,{stone:STONE,trim:'#8f8272',roof:'#4d535b',metal:'#3e4247'}),{loose}=m,R=roofer(k,m,{ink:'#4d535b',edge:'#5b6167'}),S=battler(k,m,R,{stone:STONE,trim:'#8f8272',shade:'#3f3932',lead:'#777468',ground})
  const hole=(a,b,more)=>({n:1,w:a,h:b,gap:.1,kind:'rect',over:false,sill:false,deep:0,frame:[STONE,.1],bars:null,...more}),dress=(f,list)=>m.dress(f.part(0,f.long,.05),list),P=([x,z],y)=>[x,y,z]
  const bush=(x,z,r,h,ink)=>loose(ink,LEAVES,()=>{const y=ground(x,z)-.3;k.cone(x,z,r*.75,r,y,y+h*.45,8);k.cone(x,z,r,r*.3,y+h*.45,y+h,8)})

  // A broken wall reaches a little beyond its ends: at the corners of the tower it is shortened by that much.
  const wall=(path,own)=>{const near=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [a[0]+(b[0]-a[0])*.46/l,a[1]+(b[1]-a[1])*.46/l,a[2]]},n=path.length-1;S.ruin(path.map((c,i)=>i===0?near(c,path[1]):i===n?near(c,path[n-1]):c),{thick:1.35,rough:.35,sunk:4,...own})}
  k.using(story(['Dwelling tower','Wohnturm'],['The square tower of about 7 metres inside began as a timber frame on the bare slate rock. Soon afterwards it was wrapped in walls of rubble more than a metre thick. The prints of the beams can still be seen in the stone.','Der innen etwa 7 mal 7 Meter große Turm begann als Fachwerk auf dem blanken Schieferfels. Bald darauf wurde er mit mehr als einem Meter dicken Mauern aus Bruchstein ummantelt. Die Abdrücke der Balken sind im Stein noch zu sehen.']),()=>{
    const q=TOP
    S.ruin([[...W,q+8.4],[-3.6,3.7,q+8],[-2.2,5.1,q+8.5],[-1.1,6.3,q+9.4],[-.4,7,q+9.9]],{thick:1.35,rough:.35,sunk:4});wall([[-.8,6.6,q+9.3],[.2,7.6,q+10.5],[...S_,q+10.7]],{rough:.25})
    wall([[...S_,q+10.7],[2.4,7.3,q+10.4],[4.4,5,q+9.4],[6.4,2.8,q+9.9],[...E,q+10.2]],{holes:[[2,.8,q+5.4,.8,1.3]]})
    wall([[...E,q+10.2],[6,-.2,q+9.4],[3.6,-2.4,q+8.8],[...N,q+9.2]],{holes:[[2,.6,q+.2,1.2,2.2,true]]})
    const f=face(W,S_),b=f.long
    // White shutters close the two windows towards the Rhine.
    dress(f,[[q+2.3,[b*.52],hole(1.25,2.3)],[q+6.5,[b*.66],hole(.95,1.4)]]);k.using({ink:WHITE,kind:WOOD},()=>{S.lump(f,b*.52-.56,b*.52+.56,q+2.36,q+4.5,.1,-.02);S.lump(f,b*.66-.4,b*.66+.4,q+6.56,q+7.8,.1,-.02)})
    dress(face(S_,E),[[q+2.6,[3],hole(.35,.9)]]);loose('#66594c',PLAIN,()=>k.lid(turned([[-3.7,2],[1.2,6.8],[5.9,1.4],[1.8,-2.2]]),q+5.6))
  })
  k.using(story(['Timber balcony','Holzerker'],['A closed oriel of wood hangs in the corner between the tower and the wall, high above the rock.','Ein geschlossener Erker aus Holz hängt hoch über dem Fels in der Ecke zwischen Turm und Mauer.']),()=>{
    const f=face(W,S_),y=TOP+5.6;k.using({ink:'#5a4136',kind:WOOD},()=>{S.lump(f,.7,2.3,y,y+1.35,1.25,-.1);for(const u of [.75,2.25])for(const o of [1.2,.1])k.beam(P(f.at(u,o),y+1.3),P(f.at(u,o),y+2.35),.1);for(const u of [.85,2.15])k.beam(P(f.at(u,0),y-1.4),P(f.at(u,1.1),y),.14)});k.using({ink:'#4a4038',kind:WOOD},()=>S.lump(f,.55,2.45,y+2.35,y+2.5,1.4,-.1));loose('#2b2723',PLAIN,()=>S.lump(f,.85,2.1,y+1.3,y+2.35,.02,-.1))
  })
  k.using(story(['Shield wall and round towers','Schildmauer und Rundtürme'],['Towards the mountain the wall is thicker and ends in two round towers. A winding stair in the western one leads up to the platform.','Zum Berg hin ist die Mauer dicker und endet in zwei runden Türmen. Im westlichen führt eine Wendeltreppe zur Plattform hinauf.']),()=>{
    const q=TOP;S.ruin([[1.6,-4.5,q+9.6],[-.9,-3,q+9.7],[-2.8,-1,q+9.4],[-4.9,1,q+9.6]],{thick:2.4,rough:.3,sunk:5})
    // The western tower tapers, its broken rim is lowest towards the Rhine.
    const drum=([x,z],r,h,rim)=>{k.cone(x,z,r+.75,r,q-6,q+h,22);const a=arc(x,z,r-.02,0,360,14).reverse();S.ruin([...a,a[0]].map((c,i)=>[...c,q+h+rim[i%rim.length]]),{thick:.7,rough:.3,foot:q+h-.2,sunk:0});loose('#5f554a',PLAIN,()=>k.lid(arc(x,z,r-.3,0,360,14),q+h+.05))}
    drum(WEST,2.15,12.6,[1.1,.9,.8,1,.7,.5,.6,.9,1.1,1.2,1,.8,1,1.1]);drum(NORTH,2.1,10.8,[.6,.9,.4,.7,.3,.6,.8,.5,.2,.4,.7,.9,.6,.4])
    for(const [b,y,c] of [[215,8.6,WEST],[262,5.4,WEST],[232,3.2,WEST],[318,7.4,NORTH],[20,4.6,NORTH],[318,3.4,WEST]]){const f=front(arc(...c,2.2,0,360,16),b);dress(f,[[q+y,[f.long/2],hole(.28,.75,{kind:'slit',frame:[DARKER,.04]})]])}
    loose('#e8e8e4',PLAIN,()=>k.cone(WEST[0],WEST[1],.06,.04,q+12.6,q+18.2,6))
  })
  k.using(story(['Slate rock','Schieferfels'],['The tower stands straight on the slate. The town wall of Lorch was meant to climb up to it, but the rock was too slippery.','Der Turm steht unmittelbar auf dem Schiefer. Die Lorcher Stadtmauer sollte bis zu ihm hinauf reichen, doch der Fels war zu rutschig.']),()=>{
    const inks=['#8b8174','#786f64','#998c7b'],ring=(r,s)=>arc(.4,1.6,r,0,360,14).map(([x,z],i)=>{const t=1+Math.sin(i*2.7+s)*.13;return [.4+(x-.4)*t,1.6+(z-1.6)*t]})
    S.crag(ring(14.2,0),ring(8.8,1),TOP-6.5,TOP+.1,inks);S.crag([[-5,21],[2,26],[10,22],[13,15],[6,12],[-2,13]],[[-2,18],[2,21],[7,19],[9.6,15.6],[5,13],[0,14]],TOP-13,TOP-5.5,inks);S.crag([[-16,14],[-11,19],[-7,16],[-8,11],[-12,9]],[[-13.4,14],[-11,16],[-9,14.6],[-9.4,12],[-12,11.4]],TOP-13,TOP-5,inks)
    for(const [x,z,r,h,i] of [[-9,12,1.5,1.8,0],[-3,15,1.7,2.2,1],[4,15.6,1.2,1.6,2],[9,11,1.6,2.2,0],[13,5,1.8,2.6,1],[12,-5,1.6,2.4,0],[5,-11,1.8,2.8,1],[-5,-9,1.6,2.4,2],[-12,-5,1.7,2.4,0],[-13,4,1.5,2,1]])bush(x,z,r,h,['#66803f','#5a7238','#8b7fa0'][i])
  })
  // Scrub all round, and the way.
  for(let i=0;i<34;i++){const a=i*2.4,d=15+(i*7.3)%25,x=Math.sin(a)*d,z=2+Math.cos(a)*d;if(Math.abs(x-25)>3&&!(z>0&&x>-9&&x<22&&d>26))bush(x,z,1.4+(i*.37)%1.3,1.7+(i*.53)%1.9,['#66803f','#5a7238','#748a48','#4f6a35'][i%4])}
  loose('#8a7860',PLASTER,()=>{const way=[[27.5,-35.2],[25.1,-7.8],[25.5,15.3],[24,25.4],[19.3,36.8],[4.9,39.6],[-3.4,35.3],[-14.9,26.7],[-23.6,16.6],[-24.4,12.7],[-27.9,-3.8],[-34.4,-22.4],[-44.5,-42.9]];for(let i=1;i<way.length;i++){const f=face(way[i-1],way[i]),n=Math.ceil(f.long/3);for(let j=0;j<n;j++){const q=(u,o)=>{const c=f.at(u,o);return P(c,ground(...c)+.1)},a=f.long*j/n,b=f.long*(j+1)/n;R.up([q(a,1.1),q(b,1.1),q(b,-1.1),q(a,-1.1)])}}})
  p.person(16,40.4,190,{coat:'#8a5a4a'});p.person(17.2,40.8,180,{coat:'#4f6a86'})
}
const mix=(a,b,t)=>a+(b-a)*t
export const castle=inValley(town,{river:-97.1},{
  id:'nollig',name:['Nollig Castle','Burg Nollig'],place:['Lorch, Germany','Lorch, Deutschland'],spot:[7.79977,50.04737],zero:170,office:'ie',park:22,reach:120,
  // A knoll carries the tower; the satellite has smoothed it away.
  level:[[arc(0,2,44,0,360,32),(x,z,n)=>{const d=Math.hypot(x,z-2),t=Math.max(0,Math.min(1,(d-22)/20)),s=t*t*(3-2*t);return Math.max(d<8?TOP:TOP-(d-8)*.95,mix(Math.min(n,TOP-6-Math.max(0,-z-8)*.12),n,s))}]],
  clear:(x,z)=>Math.hypot(x,z)<46||z>0&&z<75&&x>-30&&x<45,woods:[90,.06],mini:{view:[[0,51,2],205,8,48],foot:39.5},
  soil:{uGrass:'#64763c',uDry:'#8d7f58',uSoil:'#8a7560',uRock:'#85796b',uTree:'#4a6033',uPath:'#a99e88',uWater:'#4f6558'},
  look:{wall:[STONE,RUBBLE]},more:(k,ground,p)=>k.using({ink:STONE,kind:RUBBLE},()=>draw(k,ground,p)),
  about:['The outline follows the map of today and the plan by Ferdinand Luthmer of 1902. Heights, broken tops and windows are read off photographs from the south, the valley and the air, to about one metre. There is no survey behind this model: the shape of the rock is estimated, and the sides towards the mountain are seen only in an old drawing.','Der Umriss folgt der heutigen Karte und dem Plan von Ferdinand Luthmer von 1902. Höhen, abgebrochene Kronen und Fenster sind von Fotografien aus Süden, aus dem Tal und aus der Luft abgelesen, auf etwa einen Meter. Hinter diesem Modell steht keine Vermessung: Die Form des Felsens ist geschätzt, und die Seiten zum Berg sind nur auf einer alten Zeichnung zu sehen.'],
  stages:[[2025,['Today','Heute'],['A roofless ruin in private hands. The Rheinsteig path passes below it.','Eine Ruine ohne Dach in Privatbesitz. Unterhalb führt der Rheinsteig vorbei.']]],
  home:[[0,50,2],206,2,44],
  sights:[[['From the Rhinesteig path','Vom Rheinsteig'],[0,50,3],192,-3,34],[['Timber balcony','Holzerker'],[-3,52,4],222,2,20],[['Towers of the shield wall','Türme der Schildmauer'],[-3,51,-3],318,10,34],[['Lorch and the Rhine','Lorch und der Rhein'],[0,44,10],340,24,110],[['From above','Von oben'],[0,50,1],170,56,48]],
  story:[
    ['The tower was built around 1300 as part of the defences of Lorch. It was never the seat of a lord.','Der Turm entstand um 1300 als Teil der Befestigung von Lorch. Er war nie der Sitz eines Herrn.'],
    ['It watched over the town on its weak side, downstream, and its guards could see the other towers of the town.','Er bewachte die Stadt an ihrer schwachen Seite rheinabwärts, und seine Wächter sahen die übrigen Türme der Stadt.'],
    ['Old papers write Nollich, Nollicht or Nollingen. Two ditches cut off the ridge behind it.','Alte Schriften nennen ihn Nollich, Nollicht oder Nollingen. Zwei Gräben trennen den Bergrücken hinter ihm ab.']],
  sources:[['Burgenwelt: Burg Nollig','https://www.burgenwelt.org/deutschland/nollig/object.php']]
})
