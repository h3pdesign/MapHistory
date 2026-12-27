import {black,drum,iron,oak,place,gone,steel,upright} from './tools.js'
import {face,lamps} from './panels.js'
export const motion=['Run the program','Das Programm laufen lassen'],look=[16,12,1.02]
const post=['#4b5250','enamel'],plate=['#a3a8a4','metal'],glass=['#cbd8d8','metal'],glow=['#ff9f45','shade'],green=['#7dffb0','shade'],RACK=.34,H=.94
/** A chassis with valves standing on its front. */
function chassis(k,y,h,seed,spots){
  k.box([0,.006,y],[RACK-.05,.012,h-.012],plate)
  const rows=Math.max(1,Math.round(h/.055)),n=7
  for(let r=0;r<rows;r++)for(let i=0;i<n;i++){
    const x=(i-3)*.038,z=y+(r-(rows-1)/2)*.05
    if((i*3+r*5+seed)%7<4){upright(k,[[.01,.0125],[.022,.0125],[.024,.0105],[.062,.0105],[.072,0]],glass,[x,0,z],8);spots.push([x,.07,z])}
    else if((i+r)%2)upright(k,drum(.01,.035,.011),['#7b5a2d','enamel'],[x,0,z],10)
    else k.box([x,.02,z],[.022,.02,.03],['#2d3335','enamel'])
  }
}
export function draw(k){
  for(let u=0;u<7;u++)k.at([(u-3)*RACK,0,-.05],[],()=>{
    for(const s of [-1,1])k.box([s*(RACK/2-.012),H/2,0],[.022,H,.05],post);for(const y of [.02,H-.01])k.box([0,y,0],[RACK,.03,.07],post)
    face(k,[0,H/2,.005],()=>{
      const spots=[]
      if(u===3){
        // The tube that shows what lies in the memory, below it the switches for the 32 bits
        chassis(k,-.36,.13,2,spots);k.box([0,.006,-.12],[RACK-.05,.012,.3],['#3a4140','enamel'])
        upright(k,[[.01,.122],[.03,.122],[.034,.112],[.024,.108],[.02,.105],[.02,0]],black,[0,0,-.13],44);upright(k,drum(.02,.0225,.102),['#0c1f16','lacquer'],[0,0,-.13],44)
        // The program lies still in the upper rows, the numbers below change.
        const dot=(r,c)=>k.box([(c-15.5)*.0047,.0234,-.13+(r-15.5)*.0047],[(r*7+c*5)%3?.0022:.0038,.001,.0022],green)
        for(let r=0;r<17;r++)for(let c=0;c<32;c++)if((r*13+c*(r+3)*7)%5<2)dot(r,c)
        for(let g=0;g<8;g++)k.moves(t=>{const s=Math.floor(t/.12),q=Math.sin(s*(3.7+g)+g*9.1)*43758.5;return q-Math.floor(q)<.5?place(0,0,0):gone()},()=>{for(let r=18;r<24;r++)for(let c=0;c<32;c++)if((r*11+c*5)%8===g)dot(r,c)})
        k.box([0,.006,.18],[RACK-.05,.012,.27],['#2d3332','enamel'])
        for(let r=0;r<4;r++)for(let c=0;c<8;c++)upright(k,[[.01,.009],[.016,.009],[.018,.004],[.036,.006],[.038,0]],(r*8+c)%5?steel:['#a33327','enamel'],[(c-3.5)*.033,0,.085+r*.046],10)
        for(let c=0;c<4;c++)upright(k,[[.01,.013],[.026,.012],[.028,0]],black,[(c-1.5)*.06,0,.285],16);chassis(k,.385,.1,5,spots)
      }else{let y=-H/2+.05;for(let i=0;y<H/2-.08;i++){const h=[.12,.17,.12,.22,.12][(i+u*2)%5],s=Math.min(h,H/2-.05-y);chassis(k,y+s/2,s,u*3+i,spots);y+=s+.008}}
      lamps(k,spots,.0075,glow,{groups:2,pace:.5,share:.97,seed:u+1})
      for(let i=0;i<4;i++)k.tube([[-.13,.012,-.38+i*.2],[-.145,.045,-.3+i*.2],[-.13,.012,-.2+i*.2]],.004,[['#7a2f26','#2a2927','#3f5a46','#9c8a52'][(i+u)%4],'cloth'],{n:6,steps:5})
    })
  })
  // Boxes in which the storage tubes lie, screened against trams and other machines
  for(const [x,w] of [[-.34,.26],[.34,.26]]){k.box([x,.34,.13],[w,.17,.24],['#8f9591','metal']);k.turned(drum(0,.05,.075),iron,{centre:[x,.34,.25],turn:[0,-Math.PI/2,0],n:28});k.box([x,.13,.13],[w-.08,.26,.18],post)}
  k.box([0,H+.03,-.09],[7*RACK,.03,.05],post);for(let i=0;i<4;i++)k.tube([[-1.15,H+.055,-.1+i*.012],[-.4,H+.06,-.1+i*.012],[.4,H+.055,-.1+i*.012],[1.15,H+.06,-.1+i*.012]],.007,black,{n:6})
  k.at([.02,0,.5],[0,.5,0],()=>{k.box([0,.2,0],[.17,.018,.17],oak);for(const x of [-.07,.07])for(const z of [-.07,.07])k.box([x,.1,z],[.015,.2,.015],oak)})
}
