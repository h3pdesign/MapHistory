import {CUT,RED,area,areas,many,box,part,sheet,span,square} from '../resolution/pen.js'
import {group,capstan,capstanTop,pump,shrouds,blocks,sideCut,wheel,anchor,top} from '../resolution/fittings.js'
import {binnacle,grain,belfry,lantern} from '../resolution/detail.js'

/** A sheet with single fittings many times larger than on the other sheets. Every ship names the pieces that belong to it. */
const side=(z,h,lid)=>[areas([square(-.1,-1.4,1.5,z),square(-.1,z+h,1.5,z+h+3)],CUT,{w:.9}),many([.25,1.1].flatMap(x=>[[[x,-1.4],[x,z]],[[x,z+h],[x,z+h+3]]]).concat(span(-.6,z-.3,1).concat(span(z+h+.9,z+h+2.6,1)).flatMap(v=>[[[-.1,v],[.25,v]],[[1.1,v+.3],[1.5,v+.3]]])),{w:.6}),lid?area([[1.5,z+h],[1.5+h*.8,z+h+h*.5],[1.4+h*.8,z+h+h*.5+.2],[1.45,z+h+.25]],RED,{w:.8}):'',box(-13,-.4,-.1,0,CUT,{w:.8}),many(span(-12.2,-.8,.95).map(x=>[[x,0],[x,-.4]]),{w:.5}),box(-13,-1.4,-.1,-.4,'#cba06a',{w:.8})]
export const gunPiece=(yard,b,title)=>['gun',b.id,title,[-13,5],-1.7,[side(b.sill,b.h,b.lid!==false),yard.cannonCross(1,-.1,1.5,0,b.sill+b.h*.45,b.gun,b)],18.4,b.sill+b.h+3.4]
export function fittings(S,extra=[]){
  const all=[...extra,
    ['capstan','capstan','Capstan · Gangspill',[-2,2],-3.75,capstan(),8.8,5],['capstanTop','capstan','Capstan from above · Gangspill von oben',[-2,2],-4.4,capstanTop(),8.8,4.4],['side','futtocks','Side of the ship cut · Bordwand im Schnitt',[-4,-1],-3.7,sideCut(),6.6,5],
    ['shrouds','mainShrouds','Deadeyes and chains · Jungfern und Rüsteisen',[-1,3],-3.7,shrouds(),8,6.4],['pump','chainPumps','Chain pump · Kettenpumpe',[-2,2],-2.5,pump(),7.4,7.4],['wheel','wheel','Steering wheel · Steuerrad',[-2,2],-.5,wheel(),6.6,6],['anchor','anchor','Anchor · Anker',[-2,2],-.95,anchor(),8.4,12],
    ['top','mainMast','Main top from ahead · Großmars von vorn',[-5,5],-9.4,top({main:S.rig.main.low,mainTop:S.rig.main.top??S.rig.main.low}),14,16],['blocks','blocks','Blocks, heart, pin · Blöcke, Herz, Nagel',[1,4],-1.2,blocks(),7.4,3],['binnacle','binnacle','Binnacle · Kompasshaus',[-1,1],-.25,[binnacle(0,0),grain(0,1.9,.2)],3,4],['bell','bell','Bell · Schiffsglocke',[-1,1],-.3,belfry(0,0),3.4,4.3],['lantern','lantern','Stern lantern · Hecklaterne',[-1,1],-1.9,lantern(0,0),3,2.6]].filter(p=>!S.without?.includes(p[0]))
  // Pieces fill rows from the left. Each scale follows from the height of a row.
  const HIGH=360,WIDE=1500,out=[]
  let x=0,row=[],y=30
  const flush=()=>{const free=(WIDE-row.reduce((s,p)=>s+p.w,0))/(row.length+1);let at=free;for(const p of row){out.push(part(p.id,group(at+p.k*10*p.left,y+p.k*10*p.up,p.k,p.title,p.scale,p.low,p.draw)));at+=p.w+free}y+=HIGH+64;row=[];x=0}
  for(const [,id,title,scale,low,draw,wide,up] of all){
    const k=Math.min(6.4,HIGH/((up-low)*10),470/(wide*10)),w=wide*10*k,left=id===extra[0]?.[1]||scale[1]-scale[0]===wide?-scale[0]:wide/2-(scale[0]+scale[1])/2*(wide<7?.6:1)
    if(x+w+40>WIDE)flush()
    row.push({id,title,scale,low,draw,k,w,left,up});x+=w+40
  }
  if(row.length)flush()
  return sheet([-10,-10,WIDE+20,y+10],'Fittings enlarged',out)
}
