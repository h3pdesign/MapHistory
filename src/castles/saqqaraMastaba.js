import {ASHLAR,CASING,CLOTH,DARK,PLAIN,PLASTER} from './kit.js'
import {COS,OLD,PERNEB,SIN,at,box} from './saqqaraLand.js'
import {P,TODAY,WHITE,chance,room,story} from './saqqaraPyramid.js'
import {PAINT,egyptian,figure} from './egypt.js'

// Perneb's mastaba north of the enclosure wall, its neighbours, and the pyramids of Userkaf and Unas. Main sizes, shaft and burial chamber after Lythgoe and Ransom, 1916.
export function mastaba(k,ground,own){
  const during=(span,draw)=>k.using({span},draw),{p:O,q:C}=PERNEB,{person}=own,art=egyptian(k),OLDK=[-2400,OLD],stone={ink:WHITE,kind:ASHLAR}
  const p0=O-6.1,p1=O+6.1,q0=C-8.25,q1=C+8.25,H=5.5,lean=.55,far=p1+2.4
  const name=['Mastaba of Perneb','Mastaba des Perneb'],inside=(n,text,draw,ink='#d9c69c',kind=PLASTER)=>story(k,n,text,()=>k.using({ink,kind,part:'room'},draw)),core=(ink,kind,draw)=>k.using({ink,kind,part:'core'},draw)
  during([-2380,OLD],()=>{
    story(k,name,['16.5 by 12.2 metres and 5.5 metres high. Inside the casing of fine limestone the core is of rough stones and rubble. Perneb was lord chamberlain and dressed the king; he lived around 2350 BCE.','16,5 mal 12,2 Meter und 5,5 Meter hoch. Hinter der Verkleidung aus feinem Kalkstein besteht der Kern aus rohen Steinen und Schutt. Perneb war Kammerherr und kleidete den König an, er lebte um 2350 v. Chr.'],()=>k.using(stone,()=>k.solid(box(p0+lean,p1-lean,q0+lean,q1-lean),-.5,H,{out:lean,openings:[[at(p1-lean,C),0,'rect',2.4,4.1,.5,'stone'],[at(p1-lean,C+5.9),1.3,'slit',.3,.6,.3,'dark']],top:['#cdb68e',PLAIN]})))
    k.using({ink:'#4a3828',kind:DARK},()=>k.solid(box(p1-.62,p1-.5,C-.29,C+.29),0,1.9))
    // Wings that close the court towards the neighbour's tomb, two small obelisks and a bench.
    story(k,['Court and offering chamber','Hof und Opferkammer'],['The tomb leaves only a narrow court before its front. The wing on the north is the way in, the one on the south a chamber for offerings. A slot in its wall leads to the statues.','Das Grab lässt vor seiner Front nur einen schmalen Hof frei. Der nördliche Flügel ist der Eingang, der südliche eine Kammer für Opfer. Ein Schlitz in seiner Wand führt zu den Statuen.'],()=>k.using(stone,()=>{
      for(const [a,b] of [[C-6.5,C-6],[C-4.4,C-3.9],[C+3.9,C+4.4],[C+7,C+7.5]])k.solid(box(p1+.02,far,a,b),-.4,3.4);k.using({loose:true},()=>{k.solid(box(p1+.02,far,C-6.5,C-3.9),3.42,3.8);k.solid(box(p1+.02,far,C+3.9,C+7.5),3.42,3.8)})
      for(const q of [C-3.4,C+3.4])k.solid(box(p1+.3,p1+.62,q-.16,q+.16),0,1.5,{out:.05});k.solid(box(far-.7,far-.05,C-3.6,C-1.9),0,.35)
    }))
    story(k,['Mastaba of Shepsesre','Mastaba des Schepsesre'],['The older neighbour stands so close that Perneb’s court is only 2.4 metres wide.','Das ältere Nachbargrab steht so nah, dass Pernebs Hof nur 2,4 Meter breit ist.'],()=>k.using(stone,()=>k.solid(box(far+.6,far+14,C-9.5,C+8.6),-.5,5.2,{out:.55,top:['#cdb68e',PLAIN]})))

    /* Rooms: vestibule, painted chapel, serdab */
    inside(['Vestibule','Vorraum'],['Behind the tall niche of the front, only 0.57 metres wide at the door. The place of the inner rooms follows the description, their exact size is estimated.','Hinter der hohen Nische der Front, mit einer Tür von nur 0,57 Metern Breite. Die Lage der inneren Räume folgt der Beschreibung, ihre genaue Größe ist geschätzt.'],()=>room(k,[O+2,O+4.7,C-.9,C+.9],0,3.3))
    inside(['Painted chapel','Bemalte Kapelle'],['Here the family set down bread, beer, meat and flowers. On the walls Perneb sits at a table while rows of servants bring him everything he will need for ever. Fowl, cattle and boats, fields and workshops filled the walls of such tombs.','Hier legte die Familie Brot, Bier, Fleisch und Blumen nieder. An den Wänden sitzt Perneb am Tisch, während Reihen von Dienern ihm bringen, was er ewig brauchen wird. Geflügel, Rinder und Boote, Felder und Werkstätten füllten die Wände solcher Gräber.'],()=>{room(k,[O-.9,O+4.4,C+1.4,C+3.6],0,3.5);room(k,[O+3.2,O+3.8,C+.92,C+1.38],0,1.9)},'#cdb68a')
    inside(['Serdab, the chamber of statues','Serdab, die Statuenkammer'],['Without a door, closed for ever. Through a narrow slot the scent of incense reached the statues, and they could look out. Here the chamber stood behind the wall of the southern offering room. Perneb’s statues were gone when the tomb was excavated.','Ohne Tür, für immer geschlossen. Durch einen schmalen Schlitz drang Weihrauch zu den Statuen, und sie konnten hinausschauen. Hier lag die Kammer hinter der Wand des südlichen Opferraums. Pernebs Statuen waren verschwunden, als man das Grab ausgrub.'],()=>{room(k,[O+2,O+4.6,C+5,C+6.8],0,2.7);room(k,[O+4.62,O+5.05,C+5.85,C+5.95],1.4,1.75)},'#c4ad80')
    story(k,['False door','Scheintür'],['A door of stone in the west wall, towards the land of the dead. Through it the spirit came to eat. A slab before it held the offerings.','Eine Tür aus Stein in der Westwand, zum Land der Toten hin. Durch sie kam der Geist zum Essen. Auf einer Platte davor lagen die Gaben.'],()=>{
      core('#b5623f',PLAIN,()=>k.solid(box(O-.88,O-.7,C+1.6,C+3.4),.02,3));core('#e2cf9f',PLAIN,()=>{for(const q of [C+1.75,C+2.95])k.solid(box(O-.69,O-.6,q,q+.3),.02,2.2);k.solid(box(O-.69,O-.6,C+1.7,C+3.3),2.25,2.85)});core('#4a3828',DARK,()=>k.solid(box(O-.69,O-.66,C+2.3,C+2.7),.02,1.9))
      core('#cbb58c',PLAIN,()=>k.solid(box(O-.5,O+.5,C+2,C+3),.02,.22));core('#a9713f',PLAIN,()=>{for(let i=0;i<5;i++)k.cone(...at(O-.3+i*.15,C+2.25+(i%2)*.35),.07,.04,.23,.42,7)})
    })
    // Bands of painted scenes: rows of figures as they stand in registers one above another.
    story(k,['Scenes of daily life','Szenen des Alltags'],['Rows of figures one above the other: bearers with geese and baskets, cattle led to the tomb. These rows follow the usual pattern of the time and are not copies of Perneb’s walls.','Reihen von Figuren übereinander: Träger mit Gänsen und Körben, Rinder, die zum Grab geführt werden. Diese Reihen folgen dem üblichen Muster der Zeit und sind keine Kopien von Pernebs Wänden.'],()=>{
      const north=(a,b)=>P(O-.6+a*3.7,.75+b*2.1,C+1.42),south=(a,b)=>P(O+3.9-a*4.4,.75+b*2.1,C+3.58),row=(wall,j)=>(a,b)=>wall(a,(j+b)/3)
      // Outlines in metres for a figure that walks to the left and is .6 high, towards the false door.
      const ox=[[-.42,.4],[-.34,.46],[-.3,.56],[-.27,.46],[-.2,.44],[.3,.43],[.36,.2],[.33,.2],[.3,.3],[.28,0],[.22,0],[.22,.18],[-.1,.17],[-.1,0],[-.16,0],[-.18,.24],[-.28,.33],[-.4,.34]]
      const man=[['#8e5637',[[-.13,0],[-.03,0],[-.02,.03],[-.07,.04],[-.01,.2],[-.07,.2],[-.11,.04]]],['#8e5637',[[.05,0],[.15,0],[.15,.03],[.11,.04],[.07,.2],[.01,.2],[.07,.04]]],['#efe6d0',[[-.09,.16],[.1,.16],[.05,.32],[-.05,.32]]],['#8e5637',[[-.05,.31],[.05,.31],[.09,.45],[-.09,.45]]],['#8e5637',[[-.08,.45],[-.05,.4],[-.14,.36],[-.17,.5],[-.14,.51],[-.12,.41]]],['#8e5637',[[-.05,.46],[.03,.46],[.03,.55],[-.04,.55]]],['#241c18',[[-.02,.46],[.06,.46],[.06,.57],[-.03,.58],[-.03,.54],[-.01,.53]]]]
      const load=[['#c79a3f',[[-.24,.51],[-.1,.51],[-.06,.58],[-.28,.58]]],['#5f7a45',[[-.2,.5],[-.14,.5],[-.12,.6],[-.17,.63],[-.22,.6]]],['#d9d2c0',[[-.25,.45],[-.12,.49],[-.1,.54],[-.18,.55],[-.27,.52]]]]
      for(const [q,far] of [[C+1.42,O+3.1],[C+3.58,O+4.2]])for(const [r,y] of [.75,1.45].entries())for(let i=0;O-.35+i*(r?.44:.95)<far-.3;i++){
        const [x,z]=at(O-.25+i*(r?.44:.95),q),f={x,z,ux:COS,uz:SIN},draw=(ink,edge,thick)=>core(ink,PLAIN,()=>k.plate(f,edge.map(([u,h])=>[u,y+h]),[],thick))
        if(r){man.forEach(([ink,edge],j)=>draw(ink,edge,.012+j*.003));draw(...load[i%3],.036)}else draw(['#b5673a','#d9cdb0','#6b4a35'][i%3],ox,.014)
      }
      k.using({part:'core',loose:true},()=>{for(const wall of [north,south])art.figure(row(wall,2),'offering',{times:7})})
      core('#6d5b46',PLAIN,()=>{for(const [q,far] of [[C+1.42,O+3.1],[C+3.58,O+4.2]])for(const y of [.71,1.41,2.1])k.solid(box(O-.65,far,q-.008,q+.008),y,y+.03)})
    })
    story(k,['Statue of the dead','Statue des Toten'],['Perneb’s own statues are lost. This figure shows what stood in such a chamber.','Pernebs eigene Statuen sind verloren. Diese Figur zeigt, was in einer solchen Kammer stand.'],()=>{
      core('#d8c39a',PLAIN,()=>k.solid(box(O+2.5,O+3.15,C+5.55,C+6.25),.02,.3))
      k.using({part:'core',loose:true},()=>art.statue(figure('seated',{crown:'none',cloth:'wig',beard:false,coarse:2,finer:1.6,dress:PAINT.white}),P(O+2.8,.3,C+5.9),93.7,.068))
    })

    /* Shaft and burial chamber */
    const u=O-2.7,v=C-2
    inside(['Shaft','Schacht'],['1.5 metres square, from the roof through the building and 16.8 metres down into the rock. When the coffin had been let down, it was filled with stones to the top. Measured by the excavators.','1,5 Meter im Quadrat, vom Dach durch den Bau und 16,8 Meter hinab in den Fels. War der Sarg hinuntergelassen, wurde er bis oben mit Steinen gefüllt. Vermessen von den Ausgräbern.'],()=>room(k,[u-.75,u+.75,v-.75,v+.75],-16.8,H-.12),'#bfa273',PLAIN)
    inside(['Burial chamber','Grabkammer'],['4 by 2.75 metres and 2 metres high, opening to the east of the shaft, right below the chapel. A wall of stones closed it. Robbers had been here long before the excavators.','4 mal 2,75 Meter und 2 Meter hoch, östlich vom Schacht und beinahe unter der Kapelle. Eine Mauer verschloss sie. Räuber waren lange vor den Ausgräbern hier.'],()=>room(k,[u+.8,u+4.8,v-1.375,v+1.375],-16.8,-14.8),'#c9ad7c',PLAIN)
    story(k,['Sarcophagus','Sarkophag'],['Of limestone, 2.69 metres long, with a heavy lid. Beside it jars and models of vessels were found.','Aus Kalkstein, 2,69 Meter lang, mit schwerem Deckel. Daneben fanden sich Krüge und Modelle von Gefäßen.'],()=>{core('#e0d2ae',PLAIN,()=>{k.solid(box(u+3.4,u+4.54,v-1.34,v+1.34),-16.78,-15.65);k.solid(box(u+3.36,u+4.6,v-1.36,v+1.36),-15.63,-15.33)});core('#a4603c',PLAIN,()=>{for(let i=0;i<5;i++)k.cone(...at(u+1.4+(i%3)*.4,v+1-(i>2?.4:0)),.1,.06,-16.78,-16.4,8)})})
    inside(['Second shaft, never finished','Zweiter Schacht, nie vollendet'],['Begun further north and given up.','Weiter nördlich begonnen und aufgegeben.'],()=>room(k,[u-.7,u+.7,C-6.2,C-4.8],-3.4,H-.12),'#bfa273',PLAIN)

    story(k,['Bearers of offerings','Gabenträger'],['The family and its servants on a feast day.','Die Familie und ihre Diener an einem Festtag.'],()=>{
      for(const [p,q,t] of [[p1+1.2,C-.4,270],[p1+1.6,C+1.2,280],[p1+1.3,C-7.8,190],[p1+.9,C-9.2,185],[p1+1.6,C-10.6,185],[O-3,C-14,120],[O+5,C-15,200]]){person(...at(p,q),t,{y:.02,coat:'#efe8d8',skin:'#8f6243'});k.using({ink:'#b08a4f',kind:CLOTH,loose:true},()=>{const [x,z]=at(p,q);k.cone(x,z,.16,.24,1.82,2.02,8)})}
    })
  })
  during(TODAY,()=>story(k,name,['Only the core and the pit of the shaft are left here. The Egyptian government sold the chapel and the front in 1913, and since 1916 visitors walk through them in New York.','Hier sind nur der Kern und die Grube des Schachts geblieben. Die ägyptische Regierung verkaufte Kapelle und Front 1913, seit 1916 gehen Besucher in New York durch sie hindurch.'],()=>k.using({ink:'#c5ab7e',kind:ASHLAR},()=>{for(const [i,r] of [[0,[p0,p1-2,q0,C-3.4]],[1,[p0,O-3.6,C-3.2,C+.4]],[2,[O-1.6,p1-3,C-3.2,C+.4]],[3,[p0,p1-2.4,C+.6,q1]]])k.solid(box(...r),-.5,1+chance(i+.3)*1.1,{out:.35})})))

  /* ---- More mastabas beside the wall ---- */
  const more=[[-20,-6,-312,-298,4.6],[4,22,-316,-296,5.2],[28,46,-311,-297,4.4],[92,106,-322,-300,4.8],[-46,-28,-318,-300,4.2],[-6,12,-342,-326,4],[34,50,-345,-324,4.6],[62,82,-346,-326,5],[96,112,-352,-332,4.2]]
  const others=['Tombs of officials','Gräber der Beamten']
  during(OLDK,()=>story(k,others,['Mastabas crowded around the walls of the kings like houses in a street. Sizes and places of these nine are invented.','Mastabas drängten sich um die Mauern der Könige wie Häuser an einer Straße. Größen und Plätze dieser neun sind erfunden.'],()=>more.forEach(([a,b,c,d,h],i)=>k.using({ink:['#dfd0ab','#b99b6e','#d5c49c'][i%3],kind:i%3===1?PLASTER:ASHLAR},()=>k.solid(box(a,b,c,d),-3,h,{out:.6,top:['#cbb389',PLAIN],openings:[[at(b,c+(d-c)*.3),0,'rect',.8,1.9,.3,'dark']]})))))
  during(TODAY,()=>story(k,others,['Low walls in the sand. Their places are invented.','Niedrige Mauern im Sand. Ihre Plätze sind erfunden.'],()=>k.using({ink:'#c5ab7e',kind:ASHLAR},()=>more.forEach(([a,b,c,d],i)=>k.solid(box(a,b,c,d),-3,.5+chance(i)*.9,{out:.4})))))

  /* ---- Pyramids of later kings ---- */
  const pyramid=([p,q],half,high,turn=0)=>{const c=Math.cos(turn*Math.PI/180),s=Math.sin(turn*Math.PI/180);return (h0,h1)=>{const a=half*(1-h1/high),ring=[[-a,-a],[-a,a],[a,a],[a,-a]].map(([u,v])=>at(p+u*c-v*s,q+u*s+v*c));k.solid(ring,h0,h1,{out:half*(h1-h0)/high})}}
  const kings=[[['Pyramid of Userkaf','Pyramide des Userkaf'],[207.1,-257],36.65,49,1,['Around 2490 BCE Userkaf built close to Djoser. 73.3 metres at the foot and 49 metres high. Its casing is gone, today it is a heap of stones.','Um 2490 v. Chr. baute Userkaf nah bei Djoser. 73,3 Meter Seitenlänge und 49 Meter Höhe. Die Verkleidung ist verschwunden, heute ist sie ein Steinhaufen.'],-2465],[['Pyramid of Unas','Pyramide des Unas'],[-135.6,346.3],28.9,43,-4,['The smallest pyramid of the Old Kingdom, around 2350 BCE, and the first with texts on the walls of its chambers: sayings to help the king rise to the stars. 57.8 metres at the foot, 43 metres high.','Die kleinste Pyramide des Alten Reichs, um 2350 v. Chr., und die erste mit Texten an den Wänden ihrer Kammern: Sprüche, die dem König zu den Sternen helfen. 57,8 Meter Seitenlänge, 43 Meter Höhe.'],-2353]]
  for(const [i,[n,where,half,high,turn,text,year]] of kings.entries()){
    during([year,OLD],()=>story(k,n,text,()=>k.using({ink:WHITE,kind:CASING},()=>pyramid(where,half,high,turn)(-1,high-.15))))
    during(TODAY,()=>story(k,n,text,()=>k.using({ink:'#c3a97d',kind:ASHLAR},()=>{const r=pyramid(where,half-4,high*.62,turn+3),top=high*.42;for(let j=0;j<5;j++)r(j?top*j/5:-1,top*(j+1)/5)})))
  }
  during([-2353,OLD],()=>story(k,['Causeway of Unas','Aufweg des Unas'],['A covered road of 750 metres led from the valley up to the temple. Its walls showed boats with granite columns, hunts and hungry people of the desert. Only its upper end is drawn.','Eine überdachte Straße von 750 Metern führte aus dem Tal herauf zum Tempel. Ihre Wände zeigten Schiffe mit Granitsäulen, Jagden und hungernde Menschen der Wüste. Gezeichnet ist nur das obere Ende.'],()=>k.using(stone,()=>{k.solid(box(-104,-36,321,362),-1,6);const line=[[-35,339],[92,336],[238,348.6]];for(let i=1;i<3;i++){const [a,b]=[line[i-1],line[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),s=[-(b[1]-a[1])/l*3.3,(b[0]-a[0])/l*3.3];k.solid([[a[0]+s[0],a[1]+s[1]],[b[0]+s[0],b[1]+s[1]],[b[0]-s[0],b[1]-s[1]],[a[0]-s[0],a[1]-s[1]]].map(q=>at(...q)),-3,4.4)}})))
}
