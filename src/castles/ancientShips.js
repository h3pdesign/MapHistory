import {CLOTH,WOOD,frame} from './kit.js'

// Merchant ships and galleys of Greek times, for every model by the sea.
const p3=(f,a,b,y)=>[f.x+a*f.ux-b*f.uz,y,f.z+a*f.uz+b*f.ux]
export function ancientShips(k){
  const loose=(ink,kind,draw)=>k.using({ink,kind,loose:true},draw)
  const slab=(x,z,t,l,w,y0,y1)=>k.box(frame(x,z,t),l,w,y0,y1)
  /** A ship on the water, its bow along turn. oars: pairs of them; ram: a galley. */
  return function ship(x,z,turn,{l=24,w=7,side=1.8,sail='#e3d8bf',set=true,oars=0,ink='#6a4a30',ram=false,rich=Math.hypot(x,z)<240}={}){
    const f=frame(x,z,turn),at=[-.5,-.44,-.3,-.1,.12,.3,.43,.5],rows=at.map((t,i)=>{const b=w/2*Math.sqrt(Math.max(.012,1-(Math.abs(t)*2)**(ram?5:2.6))),up=side+(ram?.9:1.7)*(Math.abs(t)*2)**4*(t<0?1.4:1);return [[-b,up],[-b*.92,.35],[-b*.45,-.6],[b*.45,-.6],[b*.92,.35],[b,up],[b*.86,up-.3],[-b*.86,up-.3]].map(([c,y])=>p3(f,t*l,c,y))})
    loose(ink,WOOD,()=>{k.sweep(rows);const s=side+1.6;k.beam(p3(f,-l*.49,0,s),p3(f,-l*(ram?.5:.53),0,s+2.2),.4);k.beam(p3(f,-l*(ram?.5:.53),0,s+2.2),p3(f,-l*.44,0,s+3),.3);if(ram)k.beam(p3(f,l*.44,0,.1),p3(f,l*.57,0,.15),.6);else slab(...p3(f,-l*.33,0,0).filter((_,i)=>i!==1),turn,l*.16,w*.5,side,side+1.9)})
    const m=l*(ram?.62:.8);loose('#6d5233',WOOD,()=>{k.beam(p3(f,.04*l,0,0),p3(f,.04*l,0,m),.36);k.beam(p3(f,.06*l,-m*.36,m*.86),p3(f,.06*l,m*.36,m*.86),.26)})
    if(set)loose(sail,CLOTH,()=>{const q=(b,v)=>p3(f,.06*l+Math.sin(v*Math.PI)*m*.13+.3,b*m*.34*(1-.1*v),m*(.86-v*.58));for(let i=0;i<4;i++)for(let j=0;j<2;j++){const c=[q(j-1,(i+1)/4),q(j,(i+1)/4),q(j,i/4),q(j-1,i/4)];k.quad(...c);k.quad(...c.reverse())}});else loose(sail,CLOTH,()=>k.beam(p3(f,.07*l,-m*.34,m*.82),p3(f,.07*l,m*.34,m*.82),.55))
    // Rails, deck, steering oars, stays, the fan at the stern and an eye on the bow, near enough to be seen.
    if(rich){
      const half=t=>w/2*Math.sqrt(Math.max(.012,1-(Math.abs(t)*2)**(ram?5:2.6))),up=t=>side+(ram?.9:1.7)*(Math.abs(t)*2)**4*(t<0?1.4:1),T=[-.46,-.3,-.1,.12,.3,.45]
      loose(ram?'#a23f2c':'#8d6a45',WOOD,()=>{for(const s of [-1,1])for(let i=1;i<T.length;i++)for(const [d,q] of [[.06,.2],[-.62,.13]])k.beam(p3(f,T[i-1]*l,s*(half(T[i-1])*(d>0?1:.97)+.06),up(T[i-1])+d),p3(f,T[i]*l,s*(half(T[i])*(d>0?1:.97)+.06),up(T[i])+d),q)})
      loose('#a98a5e',WOOD,()=>{const d=T.map(t=>[p3(f,t*l,-half(t)*.9,side-.25),p3(f,t*l,half(t)*.9,side-.25)]);for(let i=1;i<d.length;i++)k.quad(d[i-1][0],d[i-1][1],d[i][1],d[i][0]);for(const s of [-1,1]){k.beam(p3(f,-.4*l,s*w*.3,side+1.2),p3(f,-.5*l,s*w*.52,-.6),.14);k.beam(p3(f,-.475*l,s*w*.475,.5),p3(f,-.505*l,s*w*.53,-.8),.55,.1)}for(let i=0;i<4;i++)k.beam(p3(f,-.44*l,0,side+4.4),p3(f,-.44*l+1.1+i*.35,0,side+5.5-i*.55),.12)})
      loose('#4b3a28',WOOD,()=>{for(const [a,b,c] of [[.48,0,side+1],[-.42,0,side+2.4],[-.02,-w*.46,side],[-.02,w*.46,side],[.12,-w*.42,side],[.12,w*.42,side]])k.beam(p3(f,.04*l,0,m*.95),p3(f,a*l,b,c),.06)})
      loose('#efe6d0',WOOD,()=>{for(const s of [-1,1])k.beam(p3(f,.41*l,s*(half(.41)+.02),side*.72),p3(f,.435*l,s*(half(.435)+.04),side*.76),.1,.42)})
    }
    if(oars)loose('#a98a5e',WOOD,()=>{for(let i=0;i<oars;i++)for(const s of [-1,1]){const a=-.34*l+.7*l*i/oars,c=[p3(f,a,s*w*.46,side*.72),p3(f,a+.16,s*w*.46,side*.72),p3(f,a-.7,s*(w*.5+3.4),-.1),p3(f,a-1,s*(w*.5+3.4),-.1)];k.quad(...c);k.quad(...c.reverse())}})
  }
}
