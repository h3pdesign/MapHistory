import {num,say} from '../labs/bench.js'
import {chain,cloth,ground,linen,man,rope} from './leonardo.js'
import {knock,steady,wake} from './sound.js'
import {oak,place} from './tools.js'
export const look=[30,4,1]
export function draw(k,o){
  Object.assign(o,{down:0,size:1,fall:0})
  ground(k,1.05);for(const [x,z,s] of [[-.75,-.3,1],[-.6,-.58,.8],[.72,-.5,.9],[.8,.1,.6]]){k.bar([x,.04,z],[x,.04+.12*s,z],.016,oak);k.ball([x,.04+.21*s,z],[.075*s,.12*s,.075*s],['#4d6136','shade'],{n:14})}
  const at=t=>chain(place(Math.sin(t*.9)*.03*o.fall,1.02*(1-o.down)+.04,0),place(0,.66,0,[Math.sin(t*1.3)*.05*o.fall,0,Math.cos(t*1.1)*.05*o.fall]),place(0,-.66,0))
  k.moves(t=>at(t).multiply(place(0,.66,0,[],o.size)).multiply(place(0,-.66,0)),()=>{
    // Pyramid as wide as high. The cloth bellies a little between its edges.
    const w=.5,y=.72,h=.86,c=[[-w,-w],[w,-w],[w,w],[-w,w]]
    for(let i=0;i<4;i++){
      const [a,z]=c[i],[A,Z]=c[(i+1)%4],n=12,rows=[...Array(n+1)].map((_,r)=>{const f=r/n;return [...Array(n+1)].map((_,q)=>{const g=q/n,x=a+(A-a)*g,v=z+(Z-z)*g,out=1+.06*Math.sin(f*Math.PI)*Math.sin(g*Math.PI);return [x*(1-f)*out,y+h*f,v*(1-f)*out]})})
      cloth(k,rows,i%2?linen:['#dccfae','shade']);k.bar([a,y,z],[A,y,Z],.017,oak);k.bar([a,y,z],[0,y+h,0],.012,oak,.009)
      k.bar([a,y,z],[0,.4,0],.0045,rope,.0045,5);k.bar([a*.0,y+h-.02,0],[0,.4,0],.0045,rope,.0045,5)
      for(const f of [.25,.5,.75])k.bar([a*(1-f)*1.004,y+h*f,z*(1-f)*1.004],[A*(1-f)*1.004,y+h*f,Z*(1-f)*1.004],.0028,['#b8a67e','shade'],.0028,4)
    }
  })
  k.moves(at,()=>{k.bar([-.05,.4,0],[.05,.4,0],.01,oak);man(k,{hip:[0,.17,0],neck:[0,.29,0],hands:[[.02,.41,.04],[.02,.41,-.04]],feet:[[.03,.02,.04],[-.02,.03,-.04]],size:.33,elbow:[.12,-.02,0]})})
}
const speed=(wide,kilos)=>Math.sqrt(2*kilos*9.81/(1.2*.85*wide*wide))
export function use(b,m){
  const {s}=m,wind=steady({f:520,q:.5});let wide=7,going=false,landed=false
  const pace=b.reading(say('Speed of the fall','Fallgeschwindigkeit')),jump=b.reading(say('Lands like a leap from','Landet wie ein Sprung aus')),kilos=()=>85+wide*wide*.45
  const show=()=>{const v=speed(wide,kilos());pace(num(v,1)+' m/s');jump(num(v*v/19.62,1)+' m');s.size=.45+.55*wide/7;m.at()}
  b.slider(say('Width of the tent','Breite des Zeltes'),{min:2,max:9,step:.5,value:7,show:v=>num(v,1)+' m'},v=>{wide=v;show()})
  const key=b.button(say('Jump','Springen'),()=>{wake();if(going||landed){going=landed=false;s.down=s.fall=0;key.textContent=say('Jump','Springen');m.at()}else{going=true;key.textContent=say('Up again','Wieder hinauf')}});key.classList.add('main')
  const first=say('“If a man has a tent of linen without openings, 12 braccia wide and 12 high, he can throw himself down from any height without harm.” That is about seven metres.','„Wer ein Zelt aus abgedichtetem Leinen hat, 12 Ellen breit und 12 hoch, kann sich aus jeder Höhe hinabwerfen, ohne Schaden zu nehmen.“ Das sind rund sieben Meter.')
  b.tell(first);show();b.onEnd(()=>wind.stop());m.spot(()=>[0,.45+1.02*(1-s.down),.1],.22,()=>key.click(),{active:()=>!going&&!landed})
  return past=>{
    if(going){
      const v=speed(wide,kilos());s.fall=Math.min(1,s.fall+past*2);s.down+=past*v*.022*s.fall;wind.set(.012*v*s.fall/2,.7+v*.05)
      if(s.down>=1){s.down=1;s.fall=0;going=false;landed=true;wind.set(0);knock({f:140,long:.25,loud:Math.min(1,v*.1)})
        b.tell(v<7.5?say('Down safely, but hard. In 2000 Adrian Nicholas glided under such a tent over South Africa; before landing he changed to a modern parachute because of the heavy frame. In 2008 Olivier Vietti-Teppa landed under one without a frame.','Heil, aber hart gelandet. 2000 schwebte Adrian Nicholas in Südafrika unter so einem Zelt; vor der Landung wechselte er wegen des schweren Rahmens zu einem modernen Schirm. 2008 landete Olivier Vietti-Teppa unter einem ohne Rahmen.'):say('Far too fast. A small tent catches too little air, just as Leonardo’s measures suggest.','Viel zu schnell. Ein kleines Zelt fängt zu wenig Luft, ganz wie Leonardos Maße es nahelegen.'))
      }
    }
    m.at(m.clock+past)
  }
}
