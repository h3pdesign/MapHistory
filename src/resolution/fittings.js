import {INK,CUT,ROPE,IRON,DARK,RED,BLUE,PALE,at,line,area,areas,square,many,box,ring,words,part,sheet,span,dots,arc,bar,rope} from './pen.js'
import {round,spars as ownSpars} from './plan.js'
import {cable,deadeyes,tackle,grain,binnacle,watchBox} from './detail.js'

/**
 * A sheet with single fittings many times larger than on the other sheets, still in feet: one foot is 10 units times the
 * scale of its group. Where the plans give a size it is used, see texts.js for the proof of each part.
 */
const OAK='#a98250',ELM='#8a6234',BRASS='#c9a24a',WOOD='#e6cfa3'
const turn=(x,z,r,a)=>[x+r*Math.cos(a),z+r*Math.sin(a)]
const spokes=count=>span(0,count-1,1).map(i=>i*Math.PI*2/count)
/** Outlines stay fine in an enlarged group. Lines of more than 1.2 units stand for ropes, bolts and bars and grow with it. */
const thin=(svg,scale)=>svg.replace(/<path class="dot"[^>]*>/g,p=>p.replace(/stroke-width="([\d.]+)"/,(_,w)=>`stroke-width="${(w*.45).toFixed(2)}"`)).replace(/stroke-width="([\d.]+)"/g,(all,w)=>+w>1.2?all:`stroke-width="${(w*1.5/scale).toFixed(2)}"`)
/** A group with its own scale, a title in both languages and a small ruler. x and y are the place of its zero in drawing units. */
export const group=(x,y,scale,title,[left,right],low,...inner)=>[`<g transform="translate(${x} ${y}) scale(${scale})" style="--k:${scale}">${thin(inner.flat(9).join(''),scale)}${[...span(left,right-1,1).map(i=>box(i,low,i+1,low-.12,(i-left)%2?'#fff':INK,{w:.4}))].join('')}</g>`,words((x+(left+right)/2*10*scale)/10,-(y-(low-.12)*10*scale+17)/10,title,{s:12.5}),words((x+(left+right)/2*10*scale)/10,-(y-(low-.12)*10*scale+30)/10,`${right-left} ft`,{s:9})]

const gun=()=>{
  // Four-pounder on its carriage, five and a half feet long.
  const axis=2.35,barrel=[[-2.55,.36],[-2.4,.42],[-1.2,.39],[-1.1,.35],[.3,.31],[.4,.28],[2.4,.22],[2.55,.27],[2.75,.29],[2.95,.24]]
  const cheek=round([[-2.45,.62],[-2.45,1.05],[-1.75,1.05],[-1.75,1.32],[-1.1,1.32],[-1.1,1.6],[-.4,1.6],[-.4,2.02],[-.05,2.05]],1)
  const truck=(x,r)=>[ring(x,r,r,{f:ELM}),ring(x,r,r*.86,{w:.4}),ring(x,r,r*.3,{f:IRON,w:.7}),many([0,1.6,3.1,4.7].map(a=>[turn(x,r,r*.35,a),turn(x,r,r*.82,a)]),{w:.35}),dots([turn(x,r,r*.2,1)],{w:1.5})]
  return [area([...cheek,[-.05,2.12],[.12,2.2],[.3,2.2],[.38,2.05],[.95,1.98],[1.05,.8],[.75,.62],[.35,.82],[-.9,.82],[-1.3,.62]],OAK,{w:1}),many([[[-2.35,.9],[-1.75,.9]],[[-1.65,1.15],[-1.1,1.15]],[[-1,1.42],[-.4,1.42]],[[-1.2,.95],[.9,.95]],[[-.3,1.85],[.9,1.8]],[[-.8,1.2],[.8,1.25]]],{w:.35}),
    truck(-1.85,.42),truck(.62,.48),
    area([...barrel.map(([x,r])=>[x,axis+r]),...[...barrel].reverse().map(([x,r])=>[x,axis-r])],IRON,{w:1}),area(round([[-2.55,axis+.2],[-2.72,axis+.12],[-2.85,axis+.1],[-3.05,axis+.17],[-3.15,axis],[-3.05,axis-.17],[-2.85,axis-.1],[-2.72,axis-.12],[-2.55,axis-.2]],3),IRON,{w:.8}),
    many([-2.4,-2.28,-1.2,-1.1,.3,.42,2.3,2.4,2.75].map(x=>{const i=barrel.findIndex(p=>p[0]>x),a=barrel[i-1],b=barrel[i],r=a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])+.02;return [[x,axis+r],[x,axis-r]]}),{w:.6,c:'#c5cacc'}),
    ring(.12,axis-.12,.17,{f:'#6b7175',w:.8}),line([[-.12,axis+.1],[.12,axis+.12],[.36,axis+.1]],{w:1.4,c:IRON}),dots([[-2.1,axis+.43]],{w:2.2,c:INK}),
    // Bed and quoin under the breech, bolts, eyes for the tackles.
    area([[-2.5,1.1],[-.9,1.62],[-.9,1.72],[-2.5,1.22]],ELM,{w:.6}),area([[-2.95,1.3],[-1.5,1.74],[-1.5,1.98],[-2.95,1.98]],'#c9a56b',{w:.7}),line([[-2.95,1.62],[-3.4,1.6]],{w:2,c:ELM}),dots([[-2.1,.8],[-1.45,1.1],[-.75,1.35],[-.2,1],[.55,1.1],[.7,1.6]],{w:2.2,c:INK}),[-1.55,.95].map(x=>ring(x,1.05,.12,{w:1.1,c:IRON})),
    // Ship's side with port, lid, breeching and tackle.
    areas([square(2.05,-.35,3.1,1.48),square(2.05,3.45,3.1,4.6)],CUT,{w:.9}),many([[[2.3,-.35],[2.3,1.48]],[[2.8,-.35],[2.8,1.48]],[[2.3,3.45],[2.3,4.6]],[[2.8,3.45],[2.8,4.6]]].concat([0,.55,1.05,3.85,4.25].map(z=>[[2.8,z],[3.1,z]])),{w:.6}),area([[3.1,3.45],[4.75,4.45],[4.65,4.62],[3,3.64]],RED,{w:.8}),line([[3.02,3.62],[4.55,4.55]],{w:1.4,c:IRON}),rope([4.3,4.48],[3.1,5.2],.7),
    line(round([[-2.95,axis+.02],[-2.6,axis+.75],[-1.2,axis+.6],[.6,axis+.3],[2.05,axis-.1]],5),{w:2.4,c:INK}),line(round([[-2.95,axis+.02],[-2.6,axis+.75],[-1.2,axis+.6],[.6,axis+.3],[2.05,axis-.1]],5),{w:1.5,c:'#a58a5c'}),tackle([-1.4,1.05],[1.85,1.75],3,.2),
    area([[-4,0],[3.1,0],[3.1,-.35],[-4,-.35]],CUT,{w:.8}),many(span(-3.2,1.8,.85).map(x=>[[x,0],[x,-.35]]),{w:.5})]
}
export const swivel=()=>[area([[-.42,-2.2],[.42,-2.2],[.36,.55],[-.36,.55]],OAK,{w:1}),area([[-1.6,-1.2],[1.6,-1.2],[1.6,-.95],[-1.6,-.95]],'#5a4632',{w:.8}),areas([square(-.42,.3,.42,.55),square(-.45,-.6,.45,-.42)],IRON,{w:.6}),line([[0,-.3],[0,.75]],{w:2.4,c:IRON}),line(round([[-.27,1.38],[-.27,1],[0,.78],[.27,1],[.27,1.38]],3),{w:2.4,c:IRON}),
  area([[-1.25,1.62],[-1.1,1.66],[1.1,1.54],[1.35,1.62],[1.4,1.62],[1.4,1.06],[1.35,1.06],[1.1,1.16],[-1.1,1.06],[-1.25,1.1]],IRON,{w:.9}),many([-1.1,-.7,.05,.75,1.1].map(x=>[[x,1.08],[x,1.64]]),{w:.6,c:'#c5cacc'}),ring(0,1.35,.12,{f:'#6b7175',w:.7}),ring(-1.35,1.36,.15,{f:IRON,w:.7}),line(round([[-1.4,1.36],[-2,1.3],[-2.6,1.02]],3),{w:1.8,c:IRON}),dots([[-.95,1.67]],{w:2}),dots([[0,-1.6],[0,-.8]],{w:2.4})]
export const capstan=()=>{
  // Height over the deck and width of the head as on the side view of 1772.
  return [area([[-2.6,0],[2.6,0],[2.6,-.28],[-2.6,-.28]],CUT,{w:.8}),areas([square(-2.2,-.28,-1.2,-1.2),square(1.2,-.28,2.2,-1.2)],'#cba06a',{w:.8}),areas([square(-1.2,-.28,-.45,-.8),square(.45,-.28,1.2,-.8)],'#c0935a',{w:.7}),area([[-.45,-3],[.45,-3],[.45,3.4],[-.45,3.4]],ELM,{w:.9}),
    [-1,-.45,.1,.62].map((x,i)=>area([[x*1.12-.02,.32],[x*1.12+.42,.32],[x*.75+.3,2.85],[x*.75,2.85]],i%2?'#b98d5d':OAK,{w:.8})),many([[[-1.05,1.35],[1.05,1.35]],[[-.98,1.55],[.98,1.55]]],{w:.8}),many([-.85,-.3,.25,.75].map(x=>[[x*1.12+.1,.5],[x*.78+.1,2.7]]),{w:.35}),
    area([[-1.25,.05],[1.25,.05],[1.25,.32],[-1.25,.32]],IRON,{w:.8}),[1,-1].map(s=>area([[s*1.2,.3],[s*2.1,.12],[s*2.1,0],[s*1.2,.08]],IRON,{w:.7})),
    area(round([[-1.75,2.9],[-1.8,3.4],[-1.75,3.9],[0,4.02],[1.75,3.9],[1.8,3.4],[1.75,2.9]],2),ELM,{w:1}),many([[[-1.78,3.02],[1.78,3.02]],[[-1.78,3.76],[1.78,3.76]]],{w:1.1,c:IRON}),areas([-1.35,-.7,0,.7,1.35].map(x=>square(x-.14,3.22,x+.14,3.56)),DARK,{w:.6}),bar([1.7,3.4],[5.2,3.4],.27,'#d9bd8c'),bar([-1.7,3.4],[-5.2,3.4],.27,'#d9bd8c'),many([[[-1.05,2],[-4.8,2.05]],[[-1.02,2.12],[-4.8,2.17]]],{w:.7,c:ROPE}),
    area([[-1.4,-3],[1.4,-3],[1.4,-3.5],[-1.4,-3.5]],OAK,{w:.8}),many([[[-.45,-2.2],[.45,-2.2]],[[-.45,-1.6],[.45,-1.6]]],{w:1,c:IRON})]
}
export const capstanTop=()=>[ring(0,0,2.3,{f:WOOD,w:.7}),dots(spokes(16).map(a=>turn(0,0,2.1,a)),{w:1.5}),spokes(10).map(a=>bar(turn(0,0,1.5,a),turn(0,0,4.1,a),.27,'#d9bd8c',{w:.7})),ring(0,0,1.78,{f:ELM,w:1}),ring(0,0,1.62,{w:.6,c:IRON}),areas(spokes(10).map(a=>{const u=[Math.cos(a),Math.sin(a)],p=(r,k)=>[u[0]*r-u[1]*k,u[1]*r+u[0]*k];return [p(1.1,.13),p(1.78,.15),p(1.78,-.15),p(1.1,-.13)]}),DARK,{w:.5}),ring(0,0,.45,{f:'#b98d5d',w:.8}),grain(0,0,.45),dots(spokes(10).map(a=>turn(0,0,1.35,a+.31)),{w:1.8,c:'#d8d4c8'})]
export const pump=()=>{
  const wheel=5.6,r=.75
  return [areas([square(-1.18,-2.2,-1.02,4.4),square(-.48,-2.2,-.32,4.4),square(.32,-2.2,.48,4.4),square(1.02,-2.2,1.18,4.4)],CUT,{w:.8}),areas([square(-1.02,-2.2,-.48,-.6),square(.48,-2.2,1.02,-.4)],'#cfe0e4',{w:.4}),
    area([[-1.7,4.4],[1.7,4.4],[1.7,6.9],[-1.7,6.9]],'#c9b48c',{w:1,o:.55}),many([[[-1.7,4.75],[1.7,4.75]],[[-1.55,4.4],[-1.55,6.9]],[[1.55,4.4],[1.55,6.9]]],{w:.6}),
    spokes(6).map(a=>line([turn(0,wheel,.12,a),turn(0,wheel,r,a)],{w:2.2,c:IRON})),spokes(6).map(a=>line([turn(0,wheel,r,a-.2),turn(0,wheel,r+.17,a-.12)],{w:1.6,c:IRON})),ring(0,wheel,.17,{f:IRON}),
    // Chain with a leather-faced disc on every second link.
    dots([...span(-2,5.5,.24).flatMap(z=>[[-.75,z],[.75,z]]),...span(0,12,1).map(i=>turn(0,wheel,.78,i*Math.PI/12))],{w:1.5,c:INK}),many(span(-1.9,5.4,.24).flatMap(z=>[[[-.79,z],[-.79,z+.2]],[[-.71,z],[-.71,z+.2]],[[.79,z],[.79,z+.2]],[[.71,z],[.71,z+.2]]]),{w:.6,c:IRON}),areas(span(-1.7,4.8,.96).flatMap(z=>[square(-1.01,z,-.49,z+.07),square(.49,z+.4,1.01,z+.47)]),'#8c5a2b',{w:.6}),
    line([[-.16,wheel],[-.16,wheel]],{w:0}),line([[1.7,wheel],[2.1,wheel],[2.1,wheel-.95],[3.8,wheel-.95],[3.8,wheel],[4.2,wheel]],{w:3,c:IRON}),line([[-1.7,wheel],[-2.1,wheel],[-2.1,wheel+.95],[-3.8,wheel+.95],[-3.8,wheel],[-4.2,wheel]],{w:3,c:IRON}),
    areas([square(-1.9,4,1.9,4.4)],'#cba06a',{w:.8}),area([[1.7,4.9],[3.4,4.7],[3.4,4.4],[1.7,4.5]],'#c9a56b',{w:.7}),line([[-1.9,-1],[1.9,-1]],{w:1.2,c:BLUE}),dots([[-1.62,4.6],[1.62,4.6],[-1.62,6.6],[1.62,6.6]],{w:2})]
}
export const shrouds=()=>[
  // Side of the ship in section with the channel, then the row of deadeyes from outside.
  areas([square(-4.2,-3.6,-3.3,1.6)],CUT,{w:.9}),many([[[-3.95,-3.6],[-3.95,1.6]],[[-3.5,-3.6],[-3.5,1.6]]].concat(span(-3.2,1.2,.8).map(z=>[[-3.5,z],[-3.3,z]])),{w:.6}),area([[-3.3,0],[-1.6,-.06],[-1.6,-.36],[-3.3,-.44]],'#5a4632',{w:.9}),area([[-3.3,-.44],[-2.2,-.4],[-3.3,-1.7]],'#8a6a42',{w:.7}),line([[-1.72,.1],[-1.72,-.6],[-3.25,-2.5]],{w:2.4,c:IRON}),dots([[-3.2,-2.45],[-3.2,-3]],{w:3}),deadeyes(-1.72,.55,2.1,.42),line([[-1.72,3.1],[-1.9,4.6]],{w:3.4,c:INK}),line([[-1.72,3.1],[-1.9,4.6]],{w:2.2,c:'#6b5a45'}),
  area([[-.6,0],[4.2,0],[4.2,-.36],[-.6,-.36]],'#5a4632',{w:.9}),
  [.2,1.8,3.4].map((x,i)=>[line([[x-.13,0],[x-.13,-1.1],[x+.13,-1.1],[x+.13,0]],{w:1.5,c:IRON}),line([[x-.09,-1],[x-.09,-2],[x+.09,-2],[x+.09,-1]],{w:1.5,c:IRON}),area([[x-.13,-1.9],[x+.13,-1.9],[x+.13,-3.2],[x-.13,-3.2]],IRON,{w:.7}),dots([[x,-2.1],[x,-3]],{w:3,c:'#d8d4c8'}),deadeyes(x,.55,2.1,.42),
    line([[x,3.1],[x+.5-i*.12,5.4]],{w:3.4,c:INK}),line([[x,3.1],[x+.5-i*.12,5.4]],{w:2.2,c:'#6b5a45'}),many(span(3.2,5.2,.16).map(z=>{const k=x+(.5-i*.12)*(z-3.1)/2.3;return [[k-.12,z-.05],[k+.12,z+.05]]}),{w:.35})]),
  bar([-.4,3.35],[4.1,3.35],.13,ELM),[4.4,5.2].map(z=>[rope([.45,z],[3.6,z],1,.12),dots([.45,2,3.62].map(x=>[x,z-.02]),{w:3.4,c:ROPE})]),many([-2.4,-1.6,-.9].map(z=>[[-.6,z],[4.2,z]]),{w:.5})]
export const blocks=()=>{
  const shell=(x,z,r,sheaves)=>[area(arc(x,z,r*.78,r),'#b98d5d',{w:1}),line(arc(x,z,r*.66,r*.86),{w:.4,close:true}),line(arc(x,z,r*.84,r*1.06),{w:1.6,c:ROPE,close:true}),ring(x,z+r*1.3,r*.22,{w:1.4,c:ROPE}),areas(span(0,sheaves-1,1).map(i=>{const k=x+(i-(sheaves-1)/2)*r*.42;return square(k-r*.09,z-r*.6,k+r*.09,z+r*.6)}),DARK,{w:.5}),ring(x,z,r*.13,{f:IRON,w:.7})]
  const cut=(x,z,r)=>[area(arc(x,z,r*.78,r),CUT,{w:1}),ring(x,z,r*.58,{f:'#efe2c2',w:.9}),ring(x,z,r*.5,{w:.5}),ring(x,z,r*.2,{f:BRASS,w:.7}),ring(x,z,r*.11,{f:IRON,w:.6}),many(spokes(8).map(a=>[turn(x,z,r*.22,a),turn(x,z,r*.48,a)]),{w:.4})]
  return [shell(0,0,.55,1),shell(1.4,0,.6,2),cut(2.9,0,.62),line([[2.52,1.9],[2.52,.05]],{w:1.8,c:ROPE}),line([[3.28,1.9],[3.28,.05]],{w:1.8,c:ROPE}),
    // A heart for the stays and a belaying pin.
    area(round([[4.3,.5],[4.95,.5],[5.1,0],[4.62,-.65],[4.15,0],[4.3,.5]],3),'#4a3828',{w:1}),ring(4.62,.05,.22,{f:PALE,w:.8}),area([[5.75,.75],[5.95,.75],[5.98,.1],[5.92,.05],[5.9,-.85],[5.8,-.85],[5.78,.05],[5.72,.1]],OAK,{w:.8})]
}
export const sideCut=()=>{
  // Midship side by the lower deck: outside right, inside left. The frames of a collier stood close together.
  const out=[],plank=(x0,x1,z0,z1,f)=>area(square(x0,z0,x1,z1),f,{w:.8})
  out.push(area(square(-.95,-3.4,-.25,4.6),'#d8b483',{w:.9}),many([-.8,-.62,-.45].map(x=>[[x,-3.4],[x+.04,4.6]]),{w:.35}),line([[-.95,.6],[-.25,.9]],{w:1.2}),line([[-.95,-2.6],[-.25,-2.3]],{w:1.2}))
  for(const z of span(-3.4,-1.4,1))out.push(plank(-.25,0,z,z+1,CUT))
  out.push(plank(-.25,.18,-.4,.35,'#2b2724'),plank(-.25,.18,.35,1.1,'#2b2724'),plank(-.25,.18,1.1,1.85,'#2b2724'))
  for(const z of span(1.85,3.85,.92))out.push(plank(-.25,0,z,Math.min(4.6,z+.92),CUT))
  for(const z of [-3.4,-2.45,-1.5])out.push(plank(-1.2,-.95,z,z+.95,CUT))
  // Clamp under the beam, beam, deck, waterway, spirketting, hanging and lodging knee.
  out.push(plank(-1.32,-.95,-1,.1,'#c9a56b'),plank(-4.6,-.95,.1,1,'#cba06a'),many([.3,.5,.72].map(z=>[[-4.6,z],[-1,z+.05]]),{w:.35}),area([[-4.6,1],[-1.75,1],[-1.75,1.26],[-4.6,1.26]],CUT,{w:.8}),many(span(-4.1,-1.9,.8).map(x=>[[x,1],[x,1.26]]),{w:.6}),area([[-1.75,1],[-.95,1],[-.95,1.8],[-1.75,1.26]],ELM,{w:.8}),plank(-1.2,-.95,1.8,2.75,'#c9a56b'),plank(-1.12,-.95,2.75,3.7,CUT),plank(-1.12,-.95,3.7,4.6,CUT),
    area(round([[-3.3,.1],[-3.3,-.22],[-2.4,-.35],[-1.85,-.75],[-1.62,-1.5],[-1.56,-2.9],[-1.2,-2.9]],3).concat([[-1.2,-1],[-1.32,-1],[-1.32,.1]]),'#c0935a',{w:.9}),many([round([[-3,-.05],[-2,-.3],[-1.55,-1],[-1.4,-2.6]],3)],{w:.4}))
  // Bolts driven through and clenched, treenails, oakum in the seams.
  out.push([[-3,.85,-3,-.3],[-2.2,.85,-2.2,-.45]].map(([a,b,c,e])=>[line([[a,b],[c,e]],{w:1.4,c:IRON}),dots([[a,b],[c,e]],{w:3})]),[[-1.62,-1.2,.18,-.1],[-1.55,-2.1,0,-1.9],[-1.32,-.5,.18,.7],[-1.55,-2.7,0,-2.75]].map(([a,b,c,e])=>[line([[a,b],[c,e]],{w:1.4,c:IRON}),dots([[a,b],[c,e]],{w:3})]),
    [[-3,.0],[-1.05,.0],[2.2,0],[3.1,0],[4.2,0]].map(([z])=>area([[-1.12,z-.05],[0,z-.05],[0,z+.05],[-1.12,z+.05]],'#e6cfa3',{w:.5})),dots([-2.4,-1.4,-.4,1.85,2.77,3.69].map(z=>[-.04,z]),{w:3,c:DARK}),
    area(square(0,-3.4,.08,-.42),'#efe7d3',{w:.6}),dots(span(-3.3,-.6,.22).map(z=>[.05,z]),{w:1.1}),line([[.1,-1.4],[1.6,-1.4]],{w:1.2,c:BLUE}))
  return out
}
export const wheel=()=>{
  const z=2.7,r=1.85
  return [areas([square(-3,-.25,3,0)],CUT,{w:.8}),areas([square(-.55,0,.55,.3)],OAK,{w:.7}),area([[-.36,.3],[.36,.3],[.24,2.4],[-.24,2.4]],ELM,{w:.8}),spokes(10).map(a=>[bar(turn(0,z,.35,a),turn(0,z,r+.25,a),.15,'#b98d5d',{w:.7}),area(round([turn(0,z,r+.22,a-.03),turn(0,z,r+.5,a-.06),turn(0,z,r+.85,a-.025),turn(0,z,r+.85,a+.025),turn(0,z,r+.5,a+.06),turn(0,z,r+.22,a+.03)],2),ELM,{w:.6}),many([[...turn(0,z,1,a-.09)]].map(p=>[p,turn(0,z,1,a+.09)]),{w:.8})]),
    `<path d="M${at([r+.2,z])}${arc(0,z,r+.2,r+.2,0,Math.PI*2,48).map(p=>'L'+at(p)).join('')}ZM${at([r-.14,z])}${arc(0,z,r-.14,r-.14,0,Math.PI*2,48).map(p=>'L'+at(p)).join('')}Z" fill="${OAK}" fill-rule="evenodd" stroke="${INK}" stroke-width=".9"/>`,ring(0,z,r+.03,{w:.45}),many(spokes(10).map(a=>[turn(0,z,r-.14,a+.31),turn(0,z,r+.2,a+.31)]),{w:.7}),dots(spokes(20).map(a=>turn(0,z,r+.03,a+.157)),{w:1.7}),ring(0,z,.42,{f:ELM}),ring(0,z,.26,{f:BRASS,w:.7}),ring(0,z,.1,{f:IRON,w:.6})]
}
export const anchor=()=>{
  // Admiralty pattern of the time with straight arms.
  const arm=s=>area([[0,-.62],[s*2.9,1.45],[s*3.25,2.1],[s*2.75,1.85],[0,.25]],IRON,{w:1}),fluke=s=>area([[s*2.95,2.1],[s*1.75,1.95],[s*2.55,.75]],'#5a5f62',{w:.9})
  return [arm(1),arm(-1),fluke(1),fluke(-1),area([[-.36,-.3],[.36,-.3],[.24,8.6],[-.24,8.6]],IRON,{w:1}),many([[[-.12,.2],[-.08,8.4]],[[.12,.2],[.08,8.4]]],{w:.4,c:'#9aa0a3'}),area([[-3.6,7.5],[-.6,7.2],[.6,7.2],[3.6,7.5],[3.6,7.95],[.6,8.25],[-.6,8.25],[-3.6,7.95]],ELM,{w:1}),areas([-3,-2,-.95,.95,2,3].map(x=>square(x-.13,7.72-(.62-Math.abs(x)*.1),x+.13,7.72+(.62-Math.abs(x)*.1))),IRON,{w:.6}),many([[[-3.6,7.72],[3.6,7.72]]],{w:.5}),dots([-2.5,-1.5,-.4,.4,1.5,2.5].map(x=>[x,7.9]),{w:2}),
    ring(0,9.2,.72,{w:4.4,c:INK}),ring(0,9.2,.72,{w:3,c:'#a58a5c'}),many(spokes(22).map(a=>[turn(0,9.2,.58,a),turn(0,9.2,.87,a+.14)]),{w:.5}),cable(round([[0,9.95],[.5,10.7],[1.7,11],[3.4,10.8]],6),.5)]
}
export const top=(spars=ownSpars)=>{
  // The main top seen from before the mast: 4 inches to the foot smaller than the other groups.
  const t=spars.main.thick/24,h=spars.mainTop.thick/24
  return [bar([0,-9],[0,10],t*2,'#e3c48d'),many([-.4,.15,.5].map(k=>[[k*t,-9],[k*t,9.8]]),{w:.35}),[[-8],[-6.6]].map(([z])=>many([0,.2,.4].map(o=>[[-t,z+o],[t,z+o]]),{w:1.1,c:'#5c4a33'})),[1,-1].map(s=>area([[s*t,-.4],[s*(t+.55),-.4],[s*(t+.4),-2.5],[s*t,-4.6]],'#c9a56b',{w:.8})),areas([-1.15,1.15].map(x=>square(x-.2,-.4,x+.2,.1)),ELM,{w:.8}),area([[-5.6,.1],[5.6,.1],[5.6,.42],[-5.6,.42]],ELM,{w:.8}),area([[-6.4,.42],[6.4,.42],[6.6,.75],[-6.6,.75]],'#8a6a42',{w:.9}),many(span(-6.1,6.1,.55).map(x=>[[x,.42],[x*1.01,.75]]),{w:.4}),
    area([[-1.5,9.4],[1.5,9.4],[1.5,10.6],[-1.5,10.6]],ELM,{w:.9}),many([[[-1.5,9.65],[1.5,9.65]],[[-1.5,10.35],[1.5,10.35]]],{w:1,c:IRON}),dots([[-1.2,10],[1.2,10]],{w:3}),bar([0,-.6],[0,15],h*2,'#eed6a6'),many([[[-.2,1],[-.15,14.6]],[[.25,1],[.2,14.6]]],{w:.35}),areas([square(-.95,.72,.95,1.05)],IRON,{w:.7}),
    [1,-1].map(s=>[[6.1],[5.1],[4.1]].map(([x],i)=>[deadeyes(s*x,1.15,1.2,.3),line([[s*x,2.7],[s*(x-(x-.6)*12.3/20),15]],{w:1.4,c:ROPE}),line([[s*x,.42],[s*(1.2+.2*i),-6]],{w:1.4,c:ROPE})])),many(span(3.6,14.4,1.25).flatMap(z=>{const e=x=>x-(x-.6)*(z-2.7)/20;return [1,-1].map(s=>[[s*e(6.1),z],[s*e(4.1),z]])}),{w:.6,c:ROPE}),many(span(-4.8,-.6,1.2).flatMap(z=>{const e=(x,b)=>x-(x-b)*(.42-z)/6.42;return [1,-1].map(s=>[[s*e(6.1,1.2),z],[s*e(4.1,1.6),z]])}),{w:.6,c:ROPE}),
    [1,-1].map(s=>span(0,3,1).map(i=>line([[s*(.35+i*.1),2.4+i*.12],[s*(2.6+i*1.1),-9]],{w:1.7,c:'#6b5a45'}))),many(span(1.6,3.2,.22).map(z=>[[-t-.12,z],[t+.12,z+.06]]),{w:1.1,c:ROPE})]
}
/** The sheet with single fittings, enlarged. */
export function fittings(){
  return sheet([-10,-10,1500,1410],'Fittings enlarged',[
    part('ports',group(270,280,5,'Gun · Kanone',[-4,2],-.6,gun())),
    part('swivels',group(690,230,5.4,'Swivel gun · Drehbasse',[-1,1],-2.4,swivel())),
    part('capstan',group(1010,220,3.1,'Capstan · Gangspill',[-2,2],-3.75,capstan()),group(1345,190,3.1,'Capstan from above · Gangspill von oben',[-2,2],-4.4,capstanTop())),
    part('futtocks',group(250,690,4.2,'Side of the ship cut · Bordwand im Schnitt',[-4,-1],-3.7,sideCut())),
    part('mainShrouds',group(530,700,4.2,'Deadeyes and chains · Jungfern und Rüsteisen',[-1,3],-3.7,shrouds())),
    part('chainPumps',group(915,730,3.5,'Chain pump · Kettenpumpe',[-2,2],-2.5,pump())),
    part('wheel',group(1255,690,4,'Steering wheel · Steuerrad',[-2,2],-.5,wheel())),
    part('anchor',group(175,1270,2.6,'Anchor · Anker',[-2,2],-.95,anchor())),
    part('mainMast',group(560,1190,1.75,'Main top from ahead · Großmars von vorn',[-5,5],-9.4,top())),
    part('blocks',group(800,1180,4.4,'Blocks, heart, pin · Blöcke, Herz, Nagel',[1,4],-1.2,blocks())),
    part('binnacle',group(1190,1270,5.6,'Binnacle · Kompasshaus',[-1,1],-.25,binnacle(0,0),grain(0,1.9,.2))),
    part('timepiece',group(1375,1230,8,'Box of the watch · Kasten der Uhr',[-1,1],-.35,watchBox(0,0)))])
}
