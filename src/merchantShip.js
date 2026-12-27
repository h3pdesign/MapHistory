// Draws merchant ships for the model on its stand, from the lists in src/merchantClasses.js. Hull, houses, masts, funnels and boats come from src/missileShip.js,
// from here all that carries or moves cargo: containers, hatches, derricks, pipes, travelling cranes, gas tanks, and rows of scuttles and letters on the side.
// Loaded only where such a model is shown, see src/shipStage.js. Places and heights as in src/missileShip.js.
import {craft} from './steelShip.js'
import './missileShip.js'
import {craftFittings,darkTone} from './craftFittings.js'
import {lettering} from './shipOutfit.js'
const mix=(a,b,k)=>a+(b-a)*k,noise=x=>{const v=Math.sin(x*127.1)*43758.5;return v-Math.floor(v)}
const boxTones=[[.33,.05,.035],[.05,.12,.27],[.4,.17,.03],[.42,.42,.4],[.05,.2,.12],[.2,.2,.21],[.18,.05,.04],[.08,.27,.4],[.36,.29,.12]]

craft.merchant=(kit,c,detail)=>{
  const hull=craft.missile(kit,c,detail);if(!detail)return
  const {using,box,tube,face,spar,line}=kit,{turned,railing,ball}=craftFittings(kit),{skin,deck}=hull,{L,B,paint}=c,fine=detail>2,X=p=>(.5-p)*L
  const steel=(draw,colour=paint.grey)=>using({kind:0,colour},draw),shade=(k,colour=paint.grey)=>colour.map(v=>v*k)

  // Containers: [p of the middle, floor, how many beside each other, layers, length, share of the places that are empty at the top, z]
  for(const [p,y,across,up,long=12.19,loose=.35,z=0] of c.stow||[]){
    const w=2.5,h=2.59,x=X(p),tall=Array.from({length:across},(_,i)=>Math.max(1,up-Math.floor(noise(p*911+Math.floor(i/3)*7)*loose*4))),tones=c.boxes2||boxTones
    const place=(i,j,k)=>[x+(k?long/2:-long/2),y+j*h,z+(i-across/2)*w]
    for(let i=0;i<across;i++)for(let j=0;j<tall[i];j++){
      const n=noise(p*733+i*3.1+j*17.7),tone=tones[Math.floor(n*tones.length)].map(v=>v*(.85+.3*noise(n*97))),g=.05
      using({kind:0,colour:tone},()=>{
        for(const k of [0,1]){const [a,b,q]=place(i,j,k);face([[a,b+g,q+g],[a,b+g,q+w-g],[a,b+h-g,q+w-g],[a,b+h-g,q+g]],null,[k?1:-1,0,0])}
        const [a,b,q]=place(i,j,0);for(const s of [0,1]){const next=i+(s?1:-1);if(j<(tall[next]??0))continue;const o=q+(s?w:0),d=s?-g:g;face([[a+g,b+g,o+d],[a+long-g,b+g,o+d],[a+long-g,b+h-g,o+d],[a+g,b+h-g,o+d]],null,[0,0,s?1:-1])}
        if(j===tall[i]-1)face([[a,b+h,q+g],[a+long,b+h,q+g],[a+long,b+h,q+w-g],[a,b+h,q+w-g]],null,[0,1,0])
      })
      if(fine&&(i===0||i===across-1||j===tall[i]-1)){const [a,b,q]=place(i,j,0);steel(()=>{for(const o of [.3,.7])face([[a-.02,b+.15,q+w*o-.05],[a-.02,b+.15,q+w*o+.05],[a-.02,b+h-.15,q+w*o+.05],[a-.02,b+h-.15,q+w*o-.05]],null,[-1,0,0])},shade(.6,tone))}
    }
    using({kind:0,colour:darkTone},()=>box(x,y-.4,z,long-.4,.4,across*w-.3))
  }
  // Bridges between the stacks, from which the containers are lashed: [p, floor, height, breadth]
  for(const [p,y,h,w] of c.lashing||[])steel(()=>{const x=X(p),m=Math.round(w/5);for(let i=0;i<=m;i++)box(x,y,mix(-w/2,w/2,i/m),.5,h,.3);for(let k=2.6;k<=h+.1;k+=2.6)box(x,y+k-.15,0,.9,.18,w);for(let i=0;i<m;i+=2)spar([x,y,mix(-w/2,w/2,i/m)],[x,y+h,mix(-w/2,w/2,(i+1)/m)],.09,.09,4)},shade(.8,c.lash||paint.grey))
  // Hatches: [p, z, floor, length, breadth, height, panels, colour]
  for(const [p,z,y,l,w,h=1.2,folds=4,colour] of c.lids||[]){const x=X(p);steel(()=>{box(x,y,z,l,h*.7,w);if(fine)for(const s of [1,-1])for(let i=0;i<=Math.round(l/2);i++)box(x-l/2+i*l/Math.round(l/2),y,z+s*w/2,.12,h*.68,.3)},shade(.8,colour));for(let i=0;i<folds;i++)steel(()=>box(x+l*((i+.5)/folds-.5),y+h*.7,z,l/folds-.12,h*.3+.05*(i%2),w+.4,.05),colour)}
  // Derrick posts: [p, half the distance between the two posts or 0, foot, top, booms [reach, height of the end, z of the end], radius, colour]
  for(const [p,half,y,t,booms=[],r=.42,colour] of c.derricks||[]){
    const x=X(p),posts=half?[half,-half]:[0]
    steel(()=>{for(const z of posts)turned([x,y,z],[x,t,z],[[0,r*1.15],[.7,r],[1,r*.6]],fine?14:8);if(half){box(x,t-1.4,0,r*1.5,.7,half*2);if(fine)box(x,t-.7,0,1.6,.08,half*2)}},colour)
    for(const [reach,end,q] of booms){const z=half?Math.sign(q||1)*half:Math.sign(q||0)*.7,a=[x+Math.sign(reach)*r*1.4,y+1.6,z],b=[x+reach,end,q]
      steel(()=>{const m=a.map((v,k)=>mix(v,b[k],.5));spar(a,m,r*.36,r*.5,8);spar(m,b,r*.5,r*.3,8)},colour);line([x,t-.6,z],b,darkTone);if(fine){line([x,t-.6,z],a.map((v,k)=>mix(v,b[k],.55)),darkTone);line(b,[b[0],Math.max(y,b[1]-5),b[2]],darkTone);for(const s of [1,-1])line(b,[X(p)+reach*.7,y,z+s*4],darkTone);steel(()=>box(x+Math.sign(reach)*2.2,y,z,1.3,1,1.5,.15),darkTone)}}
  }
  // Cargo pipes along the deck: [from p, to p, floor, z, number, radius, place of the hose connections]
  for(const [p,q,y,z,n=3,r=.28,joint] of c.mains||[]){
    const a=X(p),b=X(q),red=c.pipe||[.3,.07,.04]
    using({kind:0,colour:red},()=>{for(let i=0;i<n;i++)spar([a,y+1.1,z+(i-(n-1)/2)*r*3.4],[b,y+1.1,z+(i-(n-1)/2)*r*3.4],r,r,fine?10:6)
      if(joint!==undefined)for(let i=0;i<n+1;i++){const x=X(joint)+(i-n/2)*r*7;spar([x,y+1.5,-B*.43],[x,y+1.5,B*.43],r,r,fine?10:6);for(const s of [1,-1])turned([x,y+1.5,s*B*.43],[x,y+1.5,s*B*.45],[[0,r*1.7],[1,r*1.7]],12)}})
    steel(()=>{for(let i=0,m=Math.round(Math.abs(a-b)/9);i<=m;i++)box(mix(a,b,i/m),y,z,.25,.85,n*r*3.6)},shade(.6))
  }
  // Raised walks: [from p, to p, floor, z, height over the floor]
  for(const [p,q,y,z,h] of c.walks||[]){const a=X(p),b=X(q),m=Math.max(2,Math.round(Math.abs(a-b)/6));steel(()=>{box((a+b)/2,y+h-.12,z,Math.abs(a-b),.12,1.5);for(let i=0;i<=m;i++)for(const s of [1,-1])spar([mix(a,b,i/m),y,z+s*.65],[mix(a,b,i/m),y+h,z+s*.65],.09,.09,5)},shade(.8));if(fine)for(const s of [1,-1])railing([[a,y+h,z+s*.72],[b,y+h,z+s*.72]],{step:2.4,heights:[.5,1],r:.022})}
  // Round tank tops: [p, z, foot, radius, share of the ball above the foot, colour]
  for(const [p,z,y,r,share=1,colour] of c.balls||[])using({kind:0,colour:colour||[.6,.6,.57]},()=>{const o=y+r*(share*2-1),m=fine?16:6;turned([X(p),o-r,z],[X(p),o+r,z],Array.from({length:m+1},(_,i)=>[(1-Math.cos(i/m*Math.PI))/2,Math.sin(i/m*Math.PI)*r+.001]),fine?36:16)})
  // Travelling cranes that span the deck: [p, floor, height, half span, reach over the side, colour]
  for(const [p,y,h,half,reach,colour] of c.gantries||[]){const x=X(p);steel(()=>{for(const f of [3.4,-3.4])for(const s of [1,-1]){spar([x+f,y+.8,s*half],[x+f*.55,y+h,s*half],.42,.34,8);box(x+f,y,s*half,1.5,.9,.9);spar([x+f,y+h*.45,s*half],[x-f,y+h*.45,s*half],.16,.16,6)}
    for(const f of [1.9,-1.9]){box(x+f,y+h,0,.5,1.3,(half+reach)*2);for(let i=0;i<(half+reach)/1.6;i++)for(const s of [1,-1])spar([x+f,y+h+1.3,s*i*1.6],[x+f,y+h+2.6,s*(i+.5)*1.6],.08,.08,4)}for(const f of [1.9,-1.9])box(x+f,y+h+2.55,0,.3,.3,(half+reach)*2);for(const s of [1,-1])box(x,y+h+.1,s*(half+reach-.3),4.2,.9,.4);box(x,y+h+1.35,half*.3,4,1.8,2.6,.2)},colour)}
  // Rows of scuttles or windows on the side: [from p, to p, height, distance, breadth, height of the opening]
  for(const [p,q,y,step,w=.45,h=.45] of c.ports||[])using({kind:0,colour:[.03,.04,.045]},()=>{for(const s of [1,-1])for(let x=X(p);x>X(q);x-=step){const k=.5-x/L,a=skin(k+w/2/L,y,s),b=skin(k-w/2/L,y,s),u=.06*s;if(h>.6||!fine)face([[a[0],y-h/2,a[2]+u],[b[0],y-h/2,b[2]+u],[b[0],y+h/2,b[2]+u],[a[0],y+h/2,a[2]+u]],null,[0,0,s]);else{const m=[(a[0]+b[0])/2,y,(a[2]+b[2])/2+u];face(Array.from({length:8},(_,i)=>[m[0]+w/2*Math.cos(i*Math.PI/4),y+h/2*Math.sin(i*Math.PI/4),m[2]]),null,[0,0,s])}}})
  // Letters on the side: [text, p of the middle, height of the foot, height of the letters, colour]
  if(fine||detail>1)for(const entry of c.letters||[])lettering(kit,skin,L,...entry)
  // Lifeboats that slide off the stern: [p, z, foot of the ramp, length]
  for(const [p,z,y,l=8] of c.slides||[]){const x=X(p),o=(f,h)=>[x-f*l*.82,y+h+l*.75-f*l*.5,z];steel(()=>{for(const s of [1,-1]){spar([x+l*.3,y+l*.78,z+s*1.1],[x-l*1.05,y+l*.12,z+s*1.1],.16,.16,6);for(const [f,h] of [[-.2,.7],[.35,.45],[.95,.15]])spar([x-f*l,y,z+s*1.1],[x-f*l,y+h*l,z+s*1.1],.14,.14,6)}});using({kind:0,colour:[.55,.13,.02]},()=>{turned(o(-.25,1.1),o(.8,1.1),[[0,.6],[.12,1.25],[.6,1.35],[.9,.8],[1,.1]],14);box(...o(-.05,2),1.6,.9,1.4,.3)})}
  // Old tyres as fenders along the side: [from p, to p, height, number, radius]
  for(const [p,q,y,n,r=.45] of c.tyres||[])using({kind:0,colour:[.02,.02,.021]},()=>{for(const s of [1,-1])for(let i=0;i<n;i++){const e=skin(mix(p,q,i/(n-1)),y,s);turned([e[0],y,e[2]],[e[0],y,e[2]+s*.3],[[0,r*.9],[.3,r],[.7,r],[1,r*.8],[1,r*.4],[.6,r*.4]],14)}})
  // Bulwark on the deck edge: [from p, to p, height, colour]
  for(const [p,q,h,colour] of c.bulwarks||[])steel(()=>{const m=Math.max(4,Math.round((q-p)*60)),at=(i,k,s)=>{const o=mix(p,q,i/m),e=skin(o,deck(o),s);return [e[0],e[1]+k*h,e[2]]};for(const s of [1,-1])for(let i=0;i<m;i++)for(const d of [1,-1])face([at(i,0,s),at(i+1,0,s),at(i+1,1,s),at(i,1,s)].map(v=>[v[0],v[1],v[2]+d*.05]),null,[0,0,d]);if(p<=.001)for(const d of [1,-1])face([at(0,0,1),at(0,0,-1),at(0,1,-1),at(0,1,1)].map(v=>[v[0]+d*.05,v[1],v[2]]),null,[d,0,0])},colour||paint.hull)
  // Ferries, fishing boats, tugs and research ships of src/civilClasses.js. Gallows that hold the trawl over the side or the stern: [p, half the distance or z, floor, height]
  for(const [p,z,y,h] of c.gallows||[])steel(()=>{const x=X(p),r=.13+h*.012;if(h>4.5){for(const s of [1,-1])spar([x,y,s*z],[x-1.2,y+h,s*z],r*1.6,r*1.2,8);spar([x-1.2,y+h,-z],[x-1.2,y+h,z],r*1.4,r*1.4,8);for(const s of [1,-1])ball([x-1.2,y+h-.7,s*z*.6],.4,8,1)}
    else for(const s of [1,-1]){const q=.75,o=Array.from({length:9},(_,i)=>{const w=i/8*Math.PI;return [x+q*Math.cos(w),y+h-q+q*Math.sin(w),s*z]});for(const e of [1,-1])spar([x+q*e*1.5,y,s*(z-.1)],o[e>0?0:8],r,r,7);o.slice(1).forEach((b,i)=>spar(o[i],b,r,r,7));ball([x,y+h-.45,s*(z+.15)],.24,8,1)}},shade(.55))
  // A ramp in the stern for the trawl: [from p, half breadth, floor]
  for(const [p,w,y] of c.ramp?[c.ramp]:[]){using({kind:0,colour:[.05,.052,.055]},()=>face([[X(p),y+.06,-w],[X(p),y+.06,w],[X(1)-.1,y+.06,w],[X(1)-.1,y+.06,-w]],null,[0,1,0]));using({kind:0,colour:[.045,.047,.05]},()=>face([[X(1)-.12,1,-w*.9],[X(1)-.12,1,w*.9],[X(1)-.12,y,w],[X(1)-.12,y,-w]],null,[-1,0,0]))
    steel(()=>{for(const s of [1,-1])box((X(p)+X(1))/2,y,s*w,X(p)-X(1),1.1,.3)},shade(.8))}
  // Booms, yards and a bowsprit: [one end [p, y, z], the other, radius there, radius here, colour]
  for(const [a,b,r,q,colour] of c.spars||[])steel(()=>spar([X(a[0]),a[1],a[2]],[X(b[0]),b[1],b[2]],r,q,fine?10:6),colour)
  // Water guns: [p, z, foot, height, bearing]
  for(const [p,z,y,h,way=0] of c.monitors||[]){const x=X(p),w=way*Math.PI/180,u=[Math.cos(w),Math.sin(w)];steel(()=>turned([x,y,z],[x,y+h*.6,z],[[0,.3],[.3,.18],[1,.2]],10),[.4,.05,.03]);steel(()=>{ball([x,y+h*.65,z],.27,10,1);spar([x-u[0]*.3,y+h*.6,z-u[1]*.3],[x+u[0]*h,y+h*1.1,z+u[1]*h],.17,.09,9)},[.45,.31,.1])}
  // Air screws: [p, z, height of the axis, radius], and the fins behind them: [p, z, foot, length, height, colour]
  for(const [p,z,y,r] of c.screws||[]){const x=X(p);steel(()=>{turned([x-1.1,y,z],[x+1.5,y,z],[[0,.2],[.3,.55],[.75,.5],[1,.05]],12);for(let i=0;i<4;i++){const w=i*Math.PI/2+.4,o=(k,d)=>[x+1+d*.18,y+Math.cos(w)*k-Math.sin(w)*d,z+Math.sin(w)*k+Math.cos(w)*d];for(const s of [1,-1])face([o(.3,-.16),o(r,-.24),o(r,.24),o(.3,.16)],null,[s,0,0])}},[.5,.5,.47])}
  for(const [p,z,y,l,h,colour] of c.fins||[])steel(()=>kit.prism([[X(p)+l/2,z-.2],[X(p)+l/2,z+.2],[X(p)-l/2,z+.1],[X(p)-l/2,z-.1]],[[X(p)-l*.1,z-.12],[X(p)-l*.1,z+.12],[X(p)-l/2,z+.08],[X(p)-l/2,z-.08]],y,y+h),colour)
  // Diving saucers: [p, z, floor]
  for(const [p,z,y] of c.saucers||[])steel(()=>{turned([X(p),y+.3,z],[X(p),y+1.7,z],[[0,.4],[.2,1.1],[.45,1.4],[.7,1.1],[.95,.4],[1,.05]],20);for(const q of [.5,-.5])spar([X(p)+q,y,z-.8],[X(p)+q,y,z+.8],.1,.1,6)},[.55,.4,.04])
  // Drill pipe in its rack: [p, z, floor, length, height, breadth]
  for(const [p,z,y,l,h,w] of c.racks||[]){const x=X(p);steel(()=>{for(let i=0;i<5;i++)for(const s of [1,-1])box(x+(i/4-.5)*l,y,z+s*w/2,.4,h+.5,.4)},[.45,.32,.05]);using({kind:0,colour:[.17,.13,.1]},()=>{const r=.26,m=Math.floor(w/r/2)-1;for(let j=0;j*r*1.8<h;j++)for(let i=0;i<m;i++)if(j*r*1.8+r*2>=h||i===0||i===m-1)spar([x-l/2+.3,y+r+j*r*1.8,z+(i-(m-1)/2)*r*2],[x+l/2-.3,y+r+j*r*1.8,z+(i-(m-1)/2)*r*2],r*.9,r*.9,6)})}
  // A rainbow on the bow: [p of the middle, foot, height]
  for(const [p,y,h] of c.arcs||[])[[.42,.03,.03],[.5,.2,.02],[.55,.42,.03],[.06,.3,.1],[.05,.14,.4]].forEach((colour,i)=>using({kind:0,colour},()=>{for(const s of [1,-1])for(let k=0;k<12;k++){const o=(w,d)=>{const f=p-.045+w*.1,v=y+(.25+.75*Math.sin(w*Math.PI/2))*(h-(i+d)*.24)*.9,e=skin(f,Math.min(v,deck(f)-.05),s);return [e[0],e[1],e[2]+.05*s]};face([o(k/12,0),o((k+1)/12,0),o((k+1)/12,1),o(k/12,1)],null,[0,0,s])}}))
  // Water slides that wind down: [p, z, floor, height, radius, colour]
  for(const [p,z,y,h,r,colour] of c.chutes||[]){const x=X(p),m=fine?64:24,at=k=>{const w=k*Math.PI*5,q=r*(1-.25*k);return [x+Math.cos(w)*q,y+h*(1-k)+.8,z+Math.sin(w)*q]};steel(()=>{for(let i=0;i<m;i++)spar(at(i/m),at((i+1)/m),.75,.75,fine?8:5)},colour);steel(()=>{for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])spar([x+a*r*.6,y,z+b*r*.6],[x+a*r*.6,y+h,z+b*r*.6],.22,.22,6);box(x,y+h,z,r*1.6,.25,r*1.6)})}
}
