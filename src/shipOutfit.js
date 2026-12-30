// Small fittings of ships of the missile age and merchant ships, for the model that turns on its stand: seams and marks of the hull, doors, scuttles and pipes of the houses, stages and
// ladders of the masts, hatches, ventilators, lockers and crew on the open deck. src/missileShip.js calls it after the parts of the class. Listed rows use the class spacing and local deck height.
// Unspecified openings, sizes and other fittings are estimates. Metres and places as in missileShip.js.
import {start} from './partMarks.js'
import {craftFittings,hullLight,sideLight,darkTone,blackTone} from './craftFittings.js'
const mix=(a,b,k)=>a+(b-a)*k,range=(n,make)=>Array.from({length:n},(_,i)=>make(i)),glass=[.02,.03,.04],pale=[.58,.58,.55],red=[.3,.028,.02]

// Letters of 5 by 7 points, one number for each row from the top
const glyphs={A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[14,17,16,16,16,17,14],D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],G:[14,17,16,23,17,17,14],H:[17,17,17,31,17,17,17],I:[14,4,4,4,4,4,14],J:[1,1,1,1,17,17,14],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],M:[17,27,21,21,17,17,17],N:[17,25,21,21,19,17,17],O:[14,17,17,17,17,17,14],P:[30,17,17,30,16,16,16],Q:[14,17,17,17,21,18,13],R:[30,17,17,30,20,18,17],S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,27,17],X:[17,17,10,4,10,17,17],Y:[17,17,10,4,4,4,4],Z:[31,1,2,4,8,16,31],1:[4,12,4,4,4,4,14],3:[30,1,1,14,1,1,30],7:[31,1,2,4,8,8,8],8:[14,17,17,14,17,17,14],'-':[0,0,0,14,0,0,0]}
/** Letters or a number on both sides: text, p of the middle, height of the foot, height of the letters, colour. */
export function lettering({using,face},skin,L,text,p,y,h,colour=[.62,.62,.58]){
  const d=h/7,X=(.5-p)*L;using({kind:0,colour},()=>{for(const s of [1,-1])[...text].forEach((sign,i)=>(glyphs[sign]||[]).forEach((row,j)=>{for(let k=0;k<5;k++)if(row>>4-k&1){let m=k;while(m<4&&row>>3-m&1)m++
    const o=f=>X+s*(f+i*6-text.length*3+.5)*d,at=(f,v)=>{const x=o(f),e=skin(.5-x/L,v,s);return [x,v,e[2]+.07*s]},t=y+h-j*d;face([at(k,t-d),at(m+1,t-d),at(m+1,t),at(k,t)],null,[0,0,s]);k=m}}))})
}

// Figures as strokes, across from 0 to .6 and up from 0 to 1
const round=[[.15,0],[.45,0],[.6,.15],[.6,.85],[.45,1],[.15,1],[0,.85],[0,.15],[.15,0]]
export const figures={0:[round],1:[[[.08,.8],[.32,1],[.32,0]]],2:[[[0,.8],[.15,1],[.45,1],[.6,.82],[.6,.62],[0,.02],[.6,.02]]],3:[[[0,.86],[.15,1],[.45,1],[.6,.86],[.6,.68],[.46,.54],[.22,.54]],[[.46,.54],[.6,.4],[.6,.15],[.45,0],[.15,0],[0,.14]]],4:[[[.45,0],[.45,1],[0,.3],[.6,.3]]],5:[[[.58,1],[.05,1],[.03,.56],[.42,.58],[.6,.42],[.6,.15],[.45,0],[.15,0],[0,.14]]],
  6:[[[.55,.88],[.42,1],[.15,1],[0,.85],[0,.15],[.15,0],[.45,0],[.6,.15],[.6,.42],[.45,.56],[.02,.54]]],7:[[[0,1],[.6,1],[.22,0]]],8:[[[.15,.53],[.03,.68],[.03,.86],[.17,1],[.43,1],[.57,.86],[.57,.68],[.45,.53],[.15,.53],[0,.38],[0,.14],[.15,0],[.45,0],[.6,.14],[.6,.38],[.45,.53]]],9:[[[.58,.46],[.45,.44],[.15,.44],[0,.58],[0,.85],[.15,1],[.45,1],[.6,.85],[.6,.15],[.45,0],[.18,0],[.05,.12]]]}
/** The number at the bow: white strokes with a dark shadow. */
export function numbered({using,face},skin,L,text,p,y,h){
  for(const [colour,out,shift] of [[blackTone,.05,.05],[[.66,.66,.63],.09,0]])using({kind:0,colour},()=>{for(const s of [1,-1])[...text].forEach((sign,i)=>{
    const at=([a,b])=>{const x=(.5-p)*L+s*(a+(i-text.length/2)*.88+.14+shift)*h,v=y+(b-shift)*h;return [x,v,skin(.5-x/L,v,s)[2]+out*s]}
    for(const stroke of figures[sign]||[])for(let k=1;k<stroke.length;k++){const [a,b]=[stroke[k-1],stroke[k]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/l*.055,(b[1]-a[1])/l*.055];face([[a[0]-u[0]-u[1],a[1]-u[1]+u[0]],[a[0]-u[0]+u[1],a[1]-u[1]-u[0]],[b[0]+u[0]+u[1],b[1]+u[1]-u[0]],[b[0]+u[0]-u[1],b[1]+u[1]+u[0]]].map(at),null,[0,0,s])}
  })})
}

/** hull: what craft.missile knows of the hull, {skin,deck,worn,edge}, absent on a carrier. */
export function outfit(kit,c,hull){
  const {using,box,face,spar,line,prism}=kit,fit=craftFittings(kit),{turned,ball,railing}=fit,{L,paint}=c,X=p=>(.5-p)*L,grey=paint.grey,shade=(k,colour=grey)=>colour.map(v=>v*k)
  const paintIn=(colour,draw)=>using({kind:0,colour},draw),steel=draw=>paintIn(grey,draw)
  let seed=Math.round(L*97)+7;const random=()=>(seed=seed*16807%2147483647)/2147483647
  const plain=c.draw==='merchant',disc=(x,y,z,s,r,n=8)=>range(n,i=>{const w=i/n*2*Math.PI;return [x+r*Math.cos(w),y+r*Math.sin(w),z]})

  // What stands where: [from, to, port, starboard, foot, top]
  const taken=[],hold=(x,z,l,w,y,h)=>taken.push([x-l/2,x+l/2,z-w/2,z+w/2,y,y+h]),turn=way=>Math.abs(Math.sin((way||0)*Math.PI/180))
  for(const [p,z,l,w,y,h] of [...c.houses||[],...(c.boxes||[]).map(([p,z,y,l,h,w])=>[p,z,l,w,y,h])])hold(X(p),z,l,w,y,h)
  for(const [p,z,r,y,h] of c.drums||[])hold(X(p),z,r*2,r*2,y,h)
  for(const [p,z,l,w,y,t] of [...c.stacks||[],...c.towers||[]])hold(X(p),z,l,w,y,t-y)
  for(const [p,z,y,l,r,cols=1,rows=1,,way] of c.tubes||[]){const s=turn(way),w=cols*r*2.2+.6;hold(X(p),z,mix(l,w,s)+1,mix(w,l,s)+1,y-3,rows*r*2.2+5)}
  for(const [p,z,y,,s=1] of c.arms||[])hold(X(p),z,8*s,6*s,y-1,6);for(const [p,z,y,l,w] of c.wells||[])hold(X(p),z,l+1,w+1,y-1,2);for(const [p,z,y,,s=1] of c.rockets||[])hold(X(p),z,3*s,3*s,y-1,4)
  for(const [p,z,y,n,way,l=7.6] of c.fish||[]){const s=turn(way);hold(X(p),z,mix(l,n*.7,s)+1,mix(n*.7,l,s)+1,y-1,3)}
  for(const m of c.mounts||[])hold(m.x,m.z,9,6,m.y-1,5);for(const [p,z,y,r] of (c.pads||[]).map(([p,y,r,z=0])=>[p,z,y,r]))hold(X(p),z,r*2.1,r*2.1,y-1,4)
  for(const [p,z,y,l] of c.boats||[])hold(X(p),z,l+1,l*.3+1.4,y-9,12);for(const [p,z,y] of [...c.cranes||[],...c.kortik||[]])hold(X(p),z,3,3,y-1,5);for(const [p,z,y,n] of c.floats||[])hold(X(p)-n*.87,z,n*1.8,1.4,y-1,3)
  for(const [p] of c.sticks||[])hold(X(p),0,1,1,0,40)
  const free=(x,z,r,y)=>!taken.some(([a,b,u,v,y0,y1])=>x+r>a&&x-r<b&&z+r>u&&z-r<v&&y>=y0-1.2&&y<y1-.05)

  // Plates of the side: welded seams, the bar below the edge of the deck, draught marks and outlets
  start('hull')
  if(hull){
    const {skin,deck,worn,edge}=hull,at=(p,y,s,out=.025)=>{const q=skin(p,y,s);return [q[0],q[1],q[2]+s*out]},n=Math.min(110,Math.round(L*.7)),low=edge+.6
    const strip=(p0,p1,y,s,h,out,k)=>{const a=at(p0,y(p0),s,out),b=at(p1,y(p1),s,out),d=at(p1,y(p1)-h,s,out),e=at(p0,y(p0)-h,s,out);paintIn(shade(k,worn(a)),()=>face([a,b,d,e],null,[0,0,s]))}
    for(const s of [1,-1]){
      for(const k of c.boat?[.55]:[.3,.54,.78])for(let i=1;i<n;i++)strip(i/n,(i+1)/n-1e-4,p=>mix(low,deck(p),k),s,c.boat?.03:.055,.025,.8)
      for(let i=1;i<n;i++)if(Math.abs(deck(i/n)-deck((i+1)/n-1e-4))<.5)strip(i/n,(i+1)/n-1e-4,p=>deck(p)-.12,s,.1,.06,.86)
      const m=Math.round(L/(c.boat?3.4:7.5));for(let i=1;i<m;i++){const p=.02+i/m*.965,t=deck(p),o=.022/L;for(let j=0;j<4;j++){const y0=mix(low,t-.2,j/4),y1=mix(low,t-.2,(j+1)/4),a=at(p-o,y0,s),b=at(p+o,y0,s),d=at(p+o,y1,s),e=at(p-o,y1,s);paintIn(shade(.8,worn(a)),()=>face([a,b,d,e],null,[0,0,s]))}}
      if(c.boat)continue
      for(const p of [.03,.5,.965])for(let y=edge+.8;y<Math.min(deck(p)-1.5,edge+4.4);y+=.5){const a=at(p,y,s,.05),q=at(p+.36/L,y,s,.05);paintIn(pale,()=>face([a,q,[q[0],q[1]+.2,q[2]],[a[0],a[1]+.2,a[2]]],null,[0,0,s]))}
      for(let i=0,m=Math.round(L/13);i<m;i++){const p=.2+.68*(i+random()*.6)/m,y=mix(low,deck(p),.2+.3*random()),q=at(p,y,s,0);if(!i)continue;steel(()=>spar([q[0],q[1],q[2]-s*.15],[q[0],q[1],q[2]+s*.12],.17,.17,8));paintIn(blackTone,()=>face(disc(q[0],q[1],q[2]+s*.125,s,.12),null,[0,0,s]))}
    }
  }

  // Rows of scuttles in the side: [from, to, height below the deck, step], and the number at the bow: [number, p, height of the foot, height]
  if(hull){
    const {skin,deck}=hull
    for(const [p,q,below,step=2.6,r=.15] of c.scuttles||[])for(let f=p;f<=q+1e-9;f+=step/L){
      const y=deck(f)-below,edge=r+.025
      if(y<=edge||below<=edge)continue
      if(c.number){
        const [text,at,foot,height]=c.number
        if(Math.abs(f-at)*L<.44*height*String(text).length+edge&&y+edge>foot&&y-edge<foot+height)continue
      }
      for(const s of [1,-1])hullLight(kit,skin,f,y,s,L,r,shade(.85))
    }
    if(c.number)numbered(kit,skin,L,...c.number)
  }

  // Houses: joints of the storeys, doors, scuttles, pipes, ventilators, hose boxes, a ladder and gear on the roof
  start('house')
  for(const [p,z,l,w,y,h,lean=[],panes=0,colour=grey] of c.houses||[]){
    if(h<1.9||l<4||w<2.4||panes===4)continue
    const [ahead=0,astern=0,side=0]=lean,x=X(p),wall=(s,k)=>z+s*(w/2-side*k/h),x0=k=>x-l/2+astern*k/h,x1=k=>x+l/2-ahead*k/h,storeys=Math.max(1,Math.round(h/2.7)),high=h/storeys,clear=(u,s,y)=>!taken.some(([a,b,c0,d,y0,y1])=>u>a+.05&&u<b-.05&&wall(s,1)+s*.3>c0&&wall(s,1)+s*.3<d&&y>y0-.2&&y<y1&&!(b-a===l&&d-c0===w))
    using({kind:0,colour},()=>{
      for(let i=1;i<storeys;i++){const k=i*high;for(const s of [1,-1])box((x0(k)+x1(k))/2,y+k-.03,wall(s,k),x1(k)-x0(k),.06,.07);box(x1(k),y+k-.03,z,.07,.06,w-side*2)}
      if(panes===1){const k=h-.5;for(const s of [1,-1])box((x0(k)+x1(k))/2,y+k,wall(s,k)+s*.14,x1(k)-x0(k)+.4,.07,.34);box(x1(k)+.16,y+k,z,.36,.07,w-side*2+.5)}
      for(const s of [1,-1])for(let i=0,m=Math.max(1,Math.round(l/7));i<m;i++){const u=mix(x0(h)+.5,x1(h)-.5,(i+.15+.7*random())/m);spar([u,y,wall(s,0)+s*.09],[u,y+h-.15,wall(s,h)+s*.09],.055,.055,5)}
    })
    for(const s of [1,-1])for(let f=0;f<storeys;f++){
      const foot=f*high,m=Math.max(1,Math.round(l/11)),doors=range(panes===1?1:m,i=>panes===1?x0(foot+1)+.8:mix(x0(foot)+1.1,x1(foot)-1.1,(i+.2+.6*random())/m)).filter(u=>clear(u,s,y+foot+1))
      for(const u of doors){
        const k=foot+.22,q=wall(s,k+.8);using({kind:0,colour:shade(.72,colour)},()=>box(u,y+k,q,.86,1.86,.1));using({kind:0,colour},()=>box(u,y+k+.08,q+s*.05,.7,1.7,.08,.03));paintIn(darkTone,()=>{for(const v of [.4,1.35])box(u-.36,y+k+v,q+s*.08,.12,.09,.09);spar([u+.26,y+k+.72,q+s*.13],[u+.26,y+k+1.08,q+s*.13],.02,.02,4)})
        paintIn(pale,()=>ball([u,y+k+2.12,q+s*.12],.09,6,1))
      }
      if(!panes)for(let u=x0(foot)+1.4;u<x1(foot)-1;u+=2.3){
        if(doors.some(d=>Math.abs(d-u)<.95)||!clear(u,s,y+foot+1.5))continue;const what=random(),k=foot+Math.min(1.55,high*.62),q=wall(s,k)
        if(what<.52){
          if(!c.boat&&u>x0(k)+.2&&u<x1(k)-.2)sideLight(kit,[u,y+k,q],[1,0,0],[0,1,-s*side/h],[0,0,s],.15,shade(.8,colour))
        }
        else if(what<.66){paintIn(darkTone,()=>box(u,y+k-.4,q,.9,.8,.09));using({kind:0,colour},()=>range(4,i=>box(u,y+k-.36+i*.2,q+s*.05,.96,.07,.1)))}
        else if(what<.76)paintIn(plain?red:shade(.75,colour),()=>box(u,y+k-.5,q+s*.12,.6,.75,.26,.03))
        else if(what<.82)fit.buoy([u,y+k,q],[0,s],.34)
      }
    }
    // A sloping ladder behind the house, and what stands on the open part of its roof
    const u=x0(0)-.02,v=z+w*.24*(random()<.5?1:-1);if(h<7&&!taken.some(([a,b,c0,d,y0,y1])=>u-1>a&&u-1<b&&v>c0&&v<d&&y+.5>y0&&y+.5<y1))fit.ladder([u,y,v],h+.1,[-1,0],.42)
    for(let i=0,m=Math.min(7,Math.round(l*w/34));i<m;i++){
      const a=mix(x0(h)+1,x1(h)-1,random()),b=z+(random()*2-1)*(w/2-side-1);if(!free(a,b,.7,y+h))continue;const what=random();hold(a,b,1.2,1.2,y+h-.5,1.6)
      steel(()=>{if(what<.4)turned([a,y+h,b],[a,y+h+.85,b],[[0,.17],[.6,.17],[.62,.36],[.85,.34],[1,.08]],9);else if(what<.8)box(a,y+h,b,1.1,.62,.6,.05);else{turned([a,y+h,b],[a,y+h+.95,b],[[0,.13],[.7,.1],[.72,.2],[1,.18]],8);spar([a-.28,y+h+1.05,b],[a+.34,y+h+1.08,b],.17,.2,9)}})
    }
  }

  // Masts: joints, stages with rails and small aerials, a ladder up the after face, signal halyards from the yards
  start('mast')
  for(const [p,z,l,w,y,t,share=.3,open,given=[]] of c.towers||[]){
    const x=X(p),high=t-y;if(high<5)continue
    const part=k=>mix(1,share,k),ring=(k,g)=>{const s=part(k);return [[x+l/2*s+g,z-w/2*s-g],[x+l/2*s+g,z+w/2*s+g],[x-l/2*s-g,z+w/2*s+g],[x-l/2*s-g,z-w/2*s-g]]}
    if(!open)using({kind:0,colour:shade(.86)},()=>{const m=Math.round(high/2.5);for(let i=1;i<m;i++)prism(ring(i/m,.045),ring(i/m,.045),y+i/m*high-.04,y+i/m*high+.04)})
    const levels=high>14?[.34,.6,.84]:[.45,.8]
    levels.forEach((k,i)=>{
      const e=open?.5:.95,o=ring(k,e),h=y+k*high,s=part(k);steel(()=>{prism(o,o,h-.12,h);for(const q of [1,-1])for(const d of [.35,-.35]){const k0=Math.max(0,k-1.7/high);spar([x+d*l*s,h-.1,z+q*(w/2*s+e-.1)],[x+d*l*part(k0),h-1.5,z+q*w/2*part(k0)],.06,.06,5)}})
      railing([...o,o[0]].map(([a,b])=>[a,h,b]),{step:1.5,heights:[.5,1],r:.022})
      for(const q of [1,-1]){const v=z+q*(w/2*s+e*.55),a=x+(i%2?-.2:.2)*l*s;if(i%2)paintIn(pale,()=>turned([a,h,v],[a,h+1.1,v],[[0,.2],[.25,.34],[.7,.34],[1,.03]],10));else steel(()=>{spar([a,h,v],[a,h+.8,v],.07,.06,6);turned([a,h+.7,v],[a,h+1.3,v],[[0,.2],[.15,.26],[.85,.26],[1,.1]],9);spar([a-.6,h,v],[a-.6,h+3.4,v],.03,.012,4)})}
    })
    using({kind:0,colour:shade(.6)},()=>{ // rungs between two rails, and cables beside them
      const back=k=>x-l/2*part(k)-.14,m=Math.round(high/.42);for(const q of [.2,-.2])spar([back(0),y,z+q],[back(1),t,z+q],.03,.03,4);for(let i=1;i<m;i++)spar([back(i/m),y+i/m*high,z-.2],[back(i/m),y+i/m*high,z+.2],.018,.018,3)
      if(!open)for(const q of [1,-1])spar([x+l*.2,y,z+q*(w/2+.05)],[x+l*.2*share,t-.3,z+q*(w/2*share+.05)],.06,.05,5)
    })
    const yards=given.length?given:open?[]:[[t-high*.12,Math.min(4,w*.55+1)]]
    if(!given.length)steel(()=>{for(const [h,half] of yards){spar([x,h,z-half],[x,h,z+half],.08,.08,6);for(const s of [-1,1])spar([x,h-.3,z+half*s],[x,h+.9,z+half*s],.04,.03,5)}})
    for(const [h,half] of yards)for(const s of [1,-1])for(const k of [.62,.8,.97])line([x,h,z+s*half*k],[x-l*.5-1.5-k*2,y+.8,z+s*(half*k*.8+.6)],[.3,.29,.26])
  }
  // Funnels: joints, a stage below the cap, a ladder
  start('funnel')
  for(const [p,z,l,w,y,t,lean=0,cap=1.6,colour=grey,,round] of c.stacks||[]){
    if(t-y<4||l<2)continue;const at=k=>X(p)-lean*k,q=k=>round?1:1-.12*k
    if(!round)using({kind:0,colour:shade(.84,colour)},()=>{for(const k of [.24,.5,.74]){const a=l/2*q(k)+.04,b=w/2*q(k)+.04,e=Math.min(a,b)*.45,o=[[a-e,-b],[a,-b+e],[a,b-e],[a-e,b],[-a+e,b],[-a,b-e],[-a,-b+e],[-a+e,-b]].map(([u,v])=>[at(k)+u,z+v]);prism(o,o,mix(y,t,k)-.04,mix(y,t,k)+.04)}})
    fit.ladder([at(.5)-l/2*q(.5)-.1,y,z],(t-y)-cap-.2,[-1,0],.4)
    const k=1-(cap+.5)/(t-y);if(k>.3&&L>65){const h=mix(y,t,k),a=l/2*q(k)+.75,b=w/2*q(k)+.75,o=[[at(k)+a,z-b],[at(k)+a,z+b],[at(k)-a,z+b],[at(k)-a,z-b]];using({kind:0,colour},()=>prism(o,o,h-.08,h));railing([...o,o[0]].map(([u,v])=>[u,h,v]),{step:1.6,heights:[.5,1],r:.022})}
  }

  // The open deck of a warship: a waterway along the side, hatches, ventilators, lockers, hose reels, and men at work
  if(!hull||plain)return
  start('deck')
  const {skin,deck}=hull,half=p=>Math.abs(skin(p,deck(p),1)[2])
  if(c.boat){ // a fast boat: small hatches, ventilators, handrails along the house, cable on the forecastle
    let k=0;for(let p=.06;p<.97;p+=1.5/L)for(const f of [0,.62,-.62]){const x=X(p),y=deck(p),z=f*half(p);if(!free(x,z,.42,y)||f&&random()<.5)continue;hold(x,z,1.1,.9,y-.5,1.2);if(k++%2)steel(()=>turned([x,y,z],[x,y+.42,z],[[0,.08],[.5,.08],[.52,.19],[.85,.17],[1,.04]],9));else fit.hatch([x,y,z],.66,.6,.14)}
    for(const [p,z,l,w,y,h,lean=[],panes] of c.houses||[])for(const s of [1,-1]){
      const [ahead=0,astern=0,side=0]=lean,v=z+s*(w/2-side*.72+.06),x=X(p)
      steel(()=>spar([x-l*.4,y+h*.72,v],[x+l*.3,y+h*.72,v],.022,.022,5))
      if(panes||h<1)continue
      for(const d of [-.28,-.05,.18]){
        const u=x+d*l
        if(u>x-l/2+astern*.5+.13&&u<x+l/2-ahead*.5-.13)sideLight(kit,[u,y+h*.5,z+s*(w-side)/2],[1,0,0],[0,1,-s*side/h],[0,0,s],.1,shade(.8))
      }
    }
    return
  }
  for(const s of [1,-1])for(let i=2,n=90;i<n;i++){const p=i/n,q=(i+1)/n-1e-4;if(Math.abs(deck(p)-deck(q))>.5)continue;const a=skin(p,deck(p),s),b=skin(q,deck(q),s);paintIn(shade(.7),()=>face([[a[0],a[1]+.025,a[2]-s*.05],[b[0],b[1]+.025,b[2]-s*.05],[b[0],b[1]+.025,b[2]-s*.42],[a[0],a[1]+.025,a[2]-s*.42]],null,[0,1,0]))}
  for(const p of [.045,.09,.11,.125])hold(X(p),0,L*.02,3.6,0,30)
  let k=0
  for(let p=.075;p<.975;p+=2.3/L)for(const f of [.82,-.82,.4,-.4,0]){
    const x=X(p),y=deck(p),z=f*half(p)*(.92+.08*random());if(random()<.42||Math.abs(z)+.9>half(p)||!free(x,z,1,y))continue
    const what=k++%6;hold(x,z,2,1.6,y-.5,1.4)
    if(what===0)fit.hatch([x,y,z],1.3,1.05,.3)
    else if(what===1||what===4)steel(()=>range(2,i=>turned([x-.5+i,y,z],[x-.5+i,y+.8,z],[[0,.15],[.55,.15],[.57,.33],[.82,.31],[1,.06]],9)))
    else if(what===2)steel(()=>{box(x,y+.06,z,1.5,.72,.62,.05);using({colour:shade(.6)},()=>box(x,y+.6,z,1.54,.05,.66,.05))})
    else if(what===3){paintIn(darkTone,()=>{for(const s of [1,-1]){turned([x,y+.55,z+s*.42],[x,y+.55,z+s*.47],[[0,.5],[1,.5]],12);spar([x-.3,y,z+s*.5],[x,y+.55,z+s*.5],.04,.04,4);spar([x+.3,y,z+s*.5],[x,y+.55,z+s*.5],.04,.04,4)}});paintIn([.2,.18,.13],()=>turned([x,y+.55,z-.42],[x,y+.55,z+.42],[[0,.36],[1,.36]],10))}
    else fit.bollards([x,y,Math.sign(f||1)*(half(p)-.75)],1.1)
  }
  for(let i=0,men=0;i<80&&men<18;i++){const p=.08+.9*random(),z=(random()*2-1)*half(p)*.85,x=X(p);if(!free(x,z,.4,deck(p)))continue;men++;hold(x,z,1,1,deck(p)-.5,1.5);fit.man([x,deck(p),z],random()*6.3,{pose:'stand',cap:men%3?[.55,.55,.52]:[.02,.024,.035]})}
}
