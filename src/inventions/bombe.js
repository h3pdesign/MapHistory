import {black,brass,drum,place,steel,upright} from './tools.js'
import {face} from './panels.js'
export const motion=['Search for the setting','Nach der Einstellung suchen'],look=[24,9,1.02]
const bronze=['#6b4a2b','metallic'],body=['#2c2a28','enamel'],cream=['#e8dfc7','shade']
// Colours of the drums for the eight wheels of the Enigma, of which a run uses three
const colours=['#a52a21','#6d2430','#2f6b3c'].map(c=>[c,'enamel'])
export function draw(k){
  const W=2.0,H=1.72
  k.box([0,H/2+.06,0],[W,H,.5],body);k.box([0,.03,0],[W+.02,.06,.52],black);k.pad([0,H+.075,0],[W+.03,.05,.54],body,[],.012)
  for(const s of [-1,1])for(let i=0;i<14;i++)k.box([s*(W/2+.003),.3+i*.06,0],[.006,.022,.34],black)
  face(k,[0,H/2+.06,.252],()=>{
    k.box([0,0,0],[W-.06,.008,H-.08],bronze)
    // Three banks, each with three rows of twelve drums. The upper row runs fast.
    for(let b=0;b<3;b++)for(let r=0;r<3;r++)for(let c=0;c<12;c++){
      const x=(c-5.5)*.153,z=-H/2+.17+b*.545+r*.152,start=(b*36+r*12+c)*2.4
      const one=()=>{upright(k,[[0,.069],[.04,.069],[.048,.064],[.048,.045],[.042,.04],[.042,0]],colours[r],[0,0,0],26);for(let i=0;i<13;i++){const a=i/13*2*Math.PI;k.box([Math.sin(a)*.056,.0485,Math.cos(a)*.056],[i?.005:.012,.002,.012],cream,[0,a,0])}upright(k,[[.042,.018],[.056,.018],[.062,.01],[.062,0]],brass,[0,0,0],14);k.box([0,.063,-.004],[.004,.003,.024],black)}
      r===2||b===2&&r===1?k.at([x,.004,z],[0,start,0],one):k.moves(t=>place(x,.004,z,[0,start-(r?Math.floor(t*2.2/Math.PI/2*3)*Math.PI/13:t*6.6),0]),one)
    }
    // Between the second and third bank: the three drums that show where the machine stopped
    for(let i=0;i<3;i++)upright(k,[[0,.03],[.02,.03],[.024,0]],colours[i],[.72+i*.075,.004,.275],18)
    for(let i=0;i<2;i++)k.box([-.25+i*.2,.012,.275],[.12,.02,.035],steel)
  })
}
