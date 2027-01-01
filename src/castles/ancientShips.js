import {CLOTH,WOOD,frame} from './kit.js'

// Merchant ships and galleys of Greek times, for every model by the sea.
const p3=(f,a,b,y)=>[f.x+a*f.ux-b*f.uz,y,f.z+a*f.uz+b*f.ux]
export function ancientShips(k){
  const loose=(ink,kind,draw)=>k.using({ink,kind,loose:true},draw)
  const slab=(x,z,t,l,w,y0,y1)=>k.box(frame(x,z,t),l,w,y0,y1)
  /** A ship on the water, its bow along turn. oars: pairs of them; ram: a galley. */
  return function ship(x,z,turn,{l=24,w=7,side=1.8,sail='#e3d8bf',set=true,oars=0,ink='#6a4a30',ram=false}={}){
    const f=frame(x,z,turn),at=[-.5,-.44,-.3,-.1,.12,.3,.43,.5],rows=at.map((t,i)=>{const b=w/2*Math.sqrt(Math.max(.012,1-(Math.abs(t)*2)**(ram?5:2.6))),up=side+(ram?.9:1.7)*(Math.abs(t)*2)**4*(t<0?1.4:1);return [[-b,up],[-b*.92,.35],[-b*.45,-.6],[b*.45,-.6],[b*.92,.35],[b,up],[b*.86,up-.3],[-b*.86,up-.3]].map(([c,y])=>p3(f,t*l,c,y))})
    loose(ink,WOOD,()=>{k.sweep(rows);const s=side+1.6;k.beam(p3(f,-l*.49,0,s),p3(f,-l*(ram?.5:.53),0,s+2.2),.4);k.beam(p3(f,-l*(ram?.5:.53),0,s+2.2),p3(f,-l*.44,0,s+3),.3);if(ram)k.beam(p3(f,l*.44,0,.1),p3(f,l*.57,0,.15),.6);else slab(...p3(f,-l*.33,0,0).filter((_,i)=>i!==1),turn,l*.16,w*.5,side,side+1.9)})
    const m=l*(ram?.62:.8);loose('#6d5233',WOOD,()=>{k.beam(p3(f,.04*l,0,0),p3(f,.04*l,0,m),.36);k.beam(p3(f,.06*l,-m*.36,m*.86),p3(f,.06*l,m*.36,m*.86),.26)})
    if(set)loose(sail,CLOTH,()=>{const q=(b,v)=>p3(f,.06*l+Math.sin(v*Math.PI)*m*.13+.3,b*m*.34*(1-.1*v),m*(.86-v*.58));for(let i=0;i<4;i++)for(let j=0;j<2;j++){const c=[q(j-1,(i+1)/4),q(j,(i+1)/4),q(j,i/4),q(j-1,i/4)];k.quad(...c);k.quad(...c.reverse())}});else loose(sail,CLOTH,()=>k.beam(p3(f,.07*l,-m*.34,m*.82),p3(f,.07*l,m*.34,m*.82),.55))
    if(oars)loose('#a98a5e',WOOD,()=>{for(let i=0;i<oars;i++)for(const s of [-1,1]){const a=-.34*l+.7*l*i/oars,c=[p3(f,a,s*w*.46,side*.72),p3(f,a+.16,s*w*.46,side*.72),p3(f,a-.7,s*(w*.5+3.4),-.1),p3(f,a-1,s*(w*.5+3.4),-.1)];k.quad(...c);k.quad(...c.reverse())}})
  }
}
