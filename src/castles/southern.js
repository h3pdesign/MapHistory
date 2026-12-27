import {CLOTH,DARK,frame,LEAVES,PLAIN,PLASTER,TILES,WOOD} from './kit.js'
import {face,mason} from './facade.js'

// Trees of the south that props.js does not have. Loose like everything that grows there.
export function southern(k,ground){
  const {roll}=k,loose=(ink,kind,draw)=>k.using({ink,kind,loose:true},draw)
  /** An umbrella pine: a bare trunk that forks under a flat crown. */
  function pine(x,z,h=11+roll()*4,{y=ground(x,z)-.2,ink=['#5f6b4b','#68734f','#566346'][Math.floor(roll()*3)]}={}){
    if(k.plant({x,y,z,h,kind:'pine',ink},20))return
    const lean=[(roll()-.5)*h*.14,(roll()-.5)*h*.14],a=[x,y,z],b=[x+lean[0]*.5,y+h*.58,z+lean[1]*.5],r=h*(.3+roll()*.08),n=5
    loose('#7b6350',WOOD,()=>{k.beam(a,b,h*.036);for(let i=0;i<n;i++){const t=i/n*6.28+roll();k.beam(b,[b[0]+Math.sin(t)*r*.6,y+h*.79,b[2]+Math.cos(t)*r*.6],h*.016)}})
    loose(ink,LEAVES,()=>{for(let i=0;i<=n;i++){const t=i/n*6.28+roll()*.6,d=i<n?r*.56:0,q=r*(i<n?.56:.66),cx=b[0]+Math.sin(t)*d,cz=b[2]+Math.cos(t)*d,c=y+h*(.8+roll()*.05);k.cone(cx,cz,q*.72,q,c-h*.06,c,7);k.cone(cx,cz,q,q*.66,c,c+h*.08,7,{under:false});k.cone(cx,cz,q*.66,0,c+h*.08,c+h*.14,7,{under:false})}})
  }
  /** A palm with hanging fronds. */
  function palm(x,z,h=7+roll()*4,{y=ground(x,z)-.2}={}){
    loose('#7d6a52',WOOD,()=>k.cone(x,z,h*.045,h*.032,y,y+h*.8,7));loose('#6d7d3f',CLOTH,()=>{for(let i=0;i<14;i++){const a=i/14*6.28+roll()*.3,up=i%2?.16:.02,p=(d,e)=>[x+Math.sin(a)*d*h,y+h*(.8+e),z+Math.cos(a)*d*h];k.beam(p(0,0),p(.17,up),h*.05,.05);k.beam(p(.17,up),p(.34,up-.14),h*.04,.05)}})
  }
  /**
   * The houses of a town around the castle, from the mapped outlines: 'height x z dx dz …;' in metres, against the clock on the map.
   * Four corners get a hipped roof, others a flat one. Windows stand only on houses nearer than `near`.
   * base: the level of the streets, or the ground as a function of the place.
   */
  function town(text,{near=230,base:foot=0,walls=['#d9b98f','#d3a987','#dcc6a2','#cfae8c','#e0cfae'],tiles='#c08a66',step=3.1,floor=3.6}={}){
    for(const [n,house] of text.split(';').entries()){
      const [h,...v]=house.split(' ').map(Number),ring=[];let x=0,z=0
      for(let i=0;i<v.length;i+=2)ring.push([x+=v[i],z+=v[i+1]])
      const base=typeof foot==='function'?Math.min(...ring.map(p=>foot(...p))):foot,top=base+h+(n*7%5)*.35,m=ring.length,sides=ring.map((p,i)=>face(p,ring[(i+1)%m])),close=Math.hypot(ring[0][0],ring[0][1])<near
      loose(walls[n%walls.length],PLASTER,()=>{for(const f of sides){const [a,b]=[f.at(0),f.at(f.long)];k.quad([a[0],base-2,a[1]],[b[0],base-2,b[1]],[b[0],top,b[1]],[a[0],top,a[1]])}})
      if(m===4&&Math.abs(sides[0].long-sides[2].long)<3&&Math.abs(sides[1].long-sides[3].long)<3){
        const f=sides[0].long>sides[1].long?sides[0]:sides[1],w=sides[0].long>sides[1].long?sides[1].long:sides[0].long,c=[0,1].map(i=>ring.reduce((s,p)=>s+p[i]/4,0))
        loose(tiles,TILES,()=>k.roof(frame(c[0],c[1],Math.atan2(f.d[0],-f.d[1])*57.2958),f.long,w,top,Math.min(4,w*.2),{over:.4,hip:w*.45}))
      }else loose(tiles,TILES,()=>k.lid(ring,top))
      if(!close)continue
      loose('#5b5349',DARK,()=>{for(const f of sides){const c=Math.floor((f.long-1.2)/step);for(let i=0;i<c;i++)for(let y=base+floor*.4;y+2.2<top;y+=floor){const u=f.long/2+(i-(c-1)/2)*step,q=(a,b)=>{const [s,t]=f.at(u+a,.04);return [s,b,t]};k.quad(q(-.5,y),q(.5,y),q(.5,y+1.7),q(-.5,y+1.7))}}})
      loose('#e4d9c2',PLAIN,()=>{for(const f of sides)if(f.long>3)mason(k).block(f,0,f.long,top-.5,top,.3)})
    }
  }
  /** Small round arches on stepped corbels along a face, under a wall that stands out by `out`; y is the foot of that wall. */
  function machicoulis(f,u0,u1,y,{every=1.3,out=1.1,drop=1.7,ink='#c7a683',stone='#e0d6c0',thick=.34,steps=3}={}){
    const {block}=mason(k),n=Math.max(1,Math.round((u1-u0)/every)),e=(u1-u0)/n,r=e/2-thick/2,spring=y-r-.12,p=(u,b,o)=>{const [x,z]=f.at(u,o);return [x,b,z]}
    loose(ink,PLASTER,()=>{for(let i=0;i<n;i++){const c=u0+(i+.5)*e,q=[[-e/2,spring],...Array.from({length:7},(_,j)=>{const t=Math.PI*(1-j/6);return [r*Math.cos(t),spring+r*Math.sin(t)]}),[e/2,spring]];for(let j=0;j<8;j++){const [a,b]=q[j],[s,t]=q[j+1];if(s-a>1e-4)k.quad(p(c+a,b,out),p(c+s,t,out),p(c+s,y,out),p(c+a,y,out));k.quad(p(c+a,b,out),p(c+a,b,-.02),p(c+s,t,-.02),p(c+s,t,out))}}})
    loose(stone,PLAIN,()=>{for(let i=0;i<=n;i++){const c=Math.max(u0+thick/2,Math.min(u1-thick/2,u0+i*e));for(let j=0;j<steps;j++)block(f,c-thick/2,c+thick/2,spring-drop+drop*j/steps,spring-drop+drop*(j+1)/steps,out*(j+1)/steps,-.05,out*(j+.35)/steps)}})
  }
  return {pine,palm,town,machicoulis}
}
