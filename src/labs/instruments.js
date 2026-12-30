import {modelSound} from '../modelSound.js'
import {planeStage} from '../planeStage.js'
import {disc,ink,line,num,say} from './bench.js'
import {buildMicroscope,buildTelescope} from './instrumentModels.js'

/** A table with a model to turn and, on a second view, the path of the light through its lenses. */
function instrument(b,{build,title,sub,label,told,draw,sliders}){
  let view='model',stage=null
  const redraw=b.sheet((c,w,h)=>view==='light'&&draw(c,w,h)),parts=[]
  const show=()=>{
    redraw.canvas.hidden=view!=='light';for(const {input} of parts)input.parentNode.hidden=view!=='light'
    if(view==='model'){if(!stage){stage=b.model?b.model({...build(),look:[24,13,.98]},title,sub):planeStage(b.screen,build(),{title,sub,label});stage.view(24,13,1.28)}}else{stage?.dispose();stage=null}
    b.tell(say(...told[view]));redraw()
  }
  b.onEnd(()=>stage?.dispose())
  const views=b.choice(say('View','Ansicht'),[['model',say('The instrument','Das Gerät')],['light',say('Path of the light','Weg des Lichts')]],view,v=>{view=v;show()})
  if(!b.model&&views?.box)views.box.after(modelSound('machine',build===buildTelescope?'telescope':'microscope'))
  parts.push(...sliders(redraw));show()
}
/** Follows a ray through thin lenses [place, focal length], from [x, y, slope] to the end x. */
export function trace(lenses,[x,y,slope],end){
  const points=[[x,y]]
  for(const [at,focal] of lenses){y+=slope*(at-x);x=at;points.push([x,y]);slope-=y/focal}
  points.push([end,y+slope*(end-x)]);return {points,slope}
}
const glassy=(c,x,y,tall,bulge)=>{c.fillStyle='#bfe3ec44';c.strokeStyle='#bfe3ec';c.beginPath();if(bulge>0){c.moveTo(x,y-tall);c.quadraticCurveTo(x+bulge,y,x,y+tall);c.quadraticCurveTo(x-bulge,y,x,y-tall)}else{const q=-bulge;c.moveTo(x-q/2,y-tall);c.quadraticCurveTo(x,y,x-q/2,y+tall);c.lineTo(x+q/2,y+tall);c.quadraticCurveTo(x,y,x+q/2,y-tall);c.closePath()}c.fill();c.stroke()}
export function telescopeLab(b){
  let front=980,eye=48;const power=()=>front/eye
  const read=b.reading(say('Enlarges','Vergrößert')),long=b.reading(say('Length: f₁ − f₂','Länge: f₁ − f₂')),tell=()=>{read(num(power(),power()<10?1:0)+say(' times','-fach'));long(num((front-eye)/10)+' cm')}
  instrument(b,{
    build:buildTelescope,title:say('Galileo’s telescope','Galileis Fernrohr'),sub:say('Around 1610 · 93 cm long','Um 1610 · 93 cm lang'),label:say('Model of Galileo’s telescope','Modell von Galileis Fernrohr'),
    told:{model:['After one of the two telescopes by Galileo that survive in Florence: a wooden tube in red leather with gold. The stand is made up. Turn it.','Nach einem der beiden erhaltenen Fernrohre Galileis in Florenz: ein Holzrohr in rotem Leder mit Gold. Der Ständer ist erfunden. Drehe es.'],
      light:['The front lens gathers the rays, the hollow one at the eye makes them parallel again, but steeper. That is why the Moon looks larger. Galileo could see only a part of it at once, and still found mountains there.','Die vordere Linse sammelt die Strahlen, die hohle am Auge macht sie wieder parallel, aber steiler. Darum erscheint der Mond größer. Galilei sah immer nur einen Teil von ihm und fand dort trotzdem Berge.']},
    draw(c,w,h){
      const tube=front-eye,left=26,right=w*.62,k=(right-left)/1300,y=h*.5,tall=h*.2,up=tall/60
      for(const [slope,colour] of [[0,ink.sun],[-.012,ink.cool]])for(const q of [-45,-22,0,22,45]){const {points}=trace([[0,front],[tube,-eye]],[-60,q-slope*-60,slope],tube+260);c.strokeStyle=colour;c.globalAlpha=.8;c.lineWidth=1.3;line(c,...points.map(([px,py])=>[left+30+px*k,y-py*up]))}
      c.globalAlpha=1;glassy(c,left+30,y,tall*1.05,14);glassy(c,left+30+tube*k,y,tall*.4,-10)
      c.fillStyle=ink.soft;c.textAlign='center';c.fillText(say('front lens','vordere Linse'),left+52,y+tall*1.05+20);c.fillText(say('at the eye','am Auge'),left+30+tube*k,y+tall*.4+20)
      // The Moon as it appears, beside the Moon for the naked eye
      const x=w*.83,r=Math.min(w*.15,h*.36);c.save();c.beginPath();c.arc(x,y,r,0,7);c.clip();c.fillStyle='#05090b';c.fillRect(x-r,y-r,2*r,2*r)
      const m=r*.052*power(),spots=[[.3,-.3,.2],[-.2,-.4,.26],[-.35,.1,.3],[.15,.2,.1],[-.05,.55,.09],[.45,.15,.13],[-.55,-.2,.12],[.05,-.05,.08],[.3,.55,.07]],cx=x+Math.max(0,m-r)*.35,cy=y+Math.max(0,m-r)*.2
      c.fillStyle='#e9e5d6';disc(c,cx,cy,m);for(const [sx,sy,s] of spots){c.fillStyle='#b5b1a3';disc(c,cx+sx*m,cy+sy*m,s*m);c.fillStyle='#cfcabb';disc(c,cx+sx*m+s*m*.12,cy+sy*m+s*m*.12,s*m*.82)}c.restore()
      c.strokeStyle=ink.line;c.beginPath();c.arc(x,y,r,0,7);c.stroke();c.fillStyle='#e9e5d6';disc(c,x-r*.95,y-r*1.12,r*.052);c.fillStyle=ink.soft;c.textAlign='left';c.fillText(say('without telescope','ohne Fernrohr'),x-r*.82,y-r*1.12+4)
    },
    sliders:redraw=>[b.slider(say('Focal length of the front lens f₁','Brennweite der vorderen Linse f₁'),{min:400,max:1300,step:10,value:front,show:v=>num(v)+' mm'},v=>{front=v;tell();redraw()}),b.slider(say('Focal length at the eye f₂','Brennweite am Auge f₂'),{min:40,max:120,value:eye,show:v=>num(v)+' mm'},v=>{eye=v;tell();redraw()})]
  });tell()
}
export function microscopeLab(b){
  let front=12,eye=45;const TUBE=150,power=()=>(TUBE/front)*(250/eye)
  const read=b.reading(say('Enlarges: (L ÷ f₁) · (25 cm ÷ f₂)','Vergrößert: (L ÷ f₁) · (25 cm ÷ f₂)')),tell=()=>read(num(power())+say(' times','-fach'))
  instrument(b,{
    build:buildMicroscope,title:say('Hooke’s microscope','Hookes Mikroskop'),sub:'Micrographia, 1665',label:say('Model of Hooke’s microscope','Modell von Hookes Mikroskop'),
    told:{model:['After the first plate of his Micrographia: a tube of pasteboard on a pillar, a lamp, and a glass globe filled with water that throws the light on the object. In a slice of cork Hooke saw small empty boxes and called them cells.','Nach der ersten Tafel seiner Micrographia: ein Rohr aus Pappe an einer Säule, eine Lampe und eine Glaskugel voll Wasser, die das Licht auf den Gegenstand wirft. In einer Korkscheibe sah Hooke kleine leere Kammern und nannte sie Zellen.'],
      light:['The front lens throws an enlarged image into the tube. The lens at the eye enlarges that image once more. Both steps multiply. Hooke’s lenses had coloured edges and blurred, so a single tiny bead of glass, as Leeuwenhoek used it, showed even more.','Die vordere Linse wirft ein vergrößertes Bild in das Rohr. Die Linse am Auge vergrößert dieses Bild noch einmal. Beide Schritte vervielfachen sich. Hookes Linsen hatten farbige Ränder und waren unscharf, darum zeigte eine einzelne winzige Glasperle, wie Leeuwenhoek sie nahm, sogar mehr.']},
    draw(c,w,h){
      const object=-1/(1/front-1/TUBE),span=TUBE+eye+70-object,k=(w-50)/span,x=v=>25+(v-object)*k,y=h*.5,size=2,up=h*.4/(size*TUBE/-object)*.8
      for(const [from,colour] of [[size,ink.sun],[0,ink.cool]])for(const q of [-3,0,3]){const {points}=trace([[0,front],[TUBE+eye,eye]],[object,from,(q-from)/-object],TUBE+eye+70);c.strokeStyle=colour;c.lineWidth=1.3;c.globalAlpha=.85;line(c,...points.map(([px,py])=>[x(px),y-py*up]))}
      c.globalAlpha=1;c.strokeStyle=ink.warm;c.lineWidth=3;line(c,[x(object),y],[x(object),y-size*up]);const image=size*TUBE/object;line(c,[x(TUBE),y],[x(TUBE),y-image*up])
      glassy(c,x(0),y,h*.13,10);glassy(c,x(TUBE+eye),y,h*.4,16);c.fillStyle=ink.soft;c.textAlign='left';c.fillText(say('object','Gegenstand'),Math.max(6,x(object)-10),y+34);c.textAlign='center';c.fillText(say('image in the tube','Bild im Rohr'),x(TUBE),y-10);c.textAlign='right';c.fillText(say('to the eye','zum Auge'),w-10,20)
    },
    sliders:redraw=>[b.slider(say('Focal length of the front lens f₁','Brennweite der vorderen Linse f₁'),{min:6,max:40,value:front,show:v=>num(v)+' mm'},v=>{front=v;tell();redraw()}),b.slider(say('Focal length at the eye f₂','Brennweite am Auge f₂'),{min:20,max:80,value:eye,show:v=>num(v)+' mm'},v=>{eye=v;tell();redraw()})]
  });tell()
}
