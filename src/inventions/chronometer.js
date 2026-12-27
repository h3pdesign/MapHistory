import {dark,drum,place,upright} from './tools.js'
export const motion=['Let it run','Laufen lassen'],look=[10,16,1]
const silver=['#d4d8d9','bright'],white=['#e6e0d0','shade'],ink=['#101113','shade'],blued=['#16295c','paint']
const face=(k,draw)=>k.at([0,1.02,.06],[-.32,0,0],draw)
export function draw(k){
  // The watch beats five times a second. The hands run sixty times as fast, so that the minutes can be seen to pass.
  const second=t=>Math.floor(t*5)/5*Math.PI/30,minute=t=>.92+t*Math.PI/30,hour=t=>5.31+t*Math.PI/360
  k.pad([0,.06,0],[1.5,.12,1.05],dark,[],.035);k.pad([0,.16,-.02],[1.16,.1,.72],['#6d1f2a','cloth'],[],.05)
  k.at([0,.3,-.1],[-.32,0,0],()=>k.pad([0,.4,-.17],[.7,1.05,.08],dark,[],.03));k.at([0,.22,.17],[-.32,0,0],()=>k.pad([0,.03,0],[.5,.1,.3],['#6d1f2a','cloth'],[],.045))
  const disc=(rows,look,n=80)=>k.turned(rows.map(([z,r])=>[z,r]),look,{turn:[0,-Math.PI/2,0],n})
  face(k,()=>{
    // Case of silver, 13 cm wide, with its bow
    disc([[-.13,0],[-.13,.3],[-.1,.52],[-.04,.66],[.02,.7],[.06,.7],[.1,.675],[.115,.63],[.09,.62],[.06,.62],[.06,0]],silver)
    k.bar([0,.68,0],[0,.8,0],.05,silver,.04,24);k.ball([0,.82,0],.055,silver,{n:22});k.ring([0,.93,0],.1,.018,silver,[0,0,0],44)
    disc([[.055,0],[.068,.617],[.064,.617],[.05,0]],white)
    for(const [r,w] of [[.6,.004],[.565,.004],[.405,.0035],[.33,.0035]])k.ring([0,0,.069],r,w,ink,[],96)
    for(let i=0;i<60;i++){const a=i*Math.PI/30;k.at([Math.sin(a)*.5825,Math.cos(a)*.5825,.07],[0,0,-a],()=>k.box([0,0,0],[i%5?.004:.012,.032,.003],ink))}
    // Roman hours, their feet towards the middle
    ;['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI'].forEach((name,h)=>{
      const a=h*Math.PI/6,wide=[...name].reduce((s,c)=>s+(c==='I'?.027:.056),0);let x=-wide/2
      k.at([Math.sin(a)*.485,Math.cos(a)*.485,.071],[0,0,-a],()=>{for(const c of name){
        const w=c==='I'?.027:.056,m=x+w/2;x+=w
        if(c==='I')k.box([m,0,0],[.012,.108,.003],ink);else if(c==='V'){k.box([m-.011,0,0],[.013,.112,.003],ink,[0,0,.2]);k.box([m+.012,0,0],[.005,.112,.003],ink,[0,0,-.2])}else{k.box([m,0,0],[.013,.116,.003],ink,[0,0,.38]);k.box([m,0,0],[.005,.116,.003],ink,[0,0,-.38])}
        if(c!=='X')for(const y of [-.054,.054])k.box([m,y,0],[w*.72,.004,.003],ink);else for(const y of [-.054,.054])k.box([m,y,0],[w*.8,.004,.003],ink)
      }})
    })
    // Leaves and scrolls in black, as painted inside the hours
    for(let i=0;i<4;i++)k.at([0,0,.0695],[0,0,i*Math.PI/2],()=>{
      for(const s of [-1,1]){k.tube([[0,.3,0],[s*.07,.31,0],[s*.13,.26,0],[s*.11,.19,0],[s*.06,.19,0],[s*.055,.235,0],[s*.085,.24,0]],[.003,.007,.009,.008,.006,.004,.003].map(r=>[.003,r]),ink,{n:6,steps:5});for(const [x,y,a,l] of [[.15,.285,-.9,.04],[.045,.265,.5,.035],[.135,.215,-1.8,.032]])k.ball([s*x,y,0],[l*.36,l,.002],ink,{turn:[0,0,s*a],n:10})}
      k.ball([0,.255,0],[.014,.045,.002],ink,{n:10});k.ball([0,.15,0],[.01,.03,.002],ink,{n:10})
    })
    disc([[.068,.05],[.08,.04],[.084,0]],silver,28)
  })
  const hand=(angle,z,draw)=>face(k,()=>k.moves(t=>place(0,0,z,[0,0,-angle(t)]),draw))
  hand(hour,.082,()=>{k.box([0,.12,0],[.016,.26,.005],blued);k.ball([0,.27,0],[.034,.045,.003],blued,{n:16});k.ball([0,.33,0],[.009,.05,.003],blued,{n:10})})
  hand(minute,.09,()=>{k.box([0,.22,0],[.013,.46,.005],blued);k.ball([0,.4,0],[.022,.06,.003],blued,{n:14});k.ball([0,.5,0],[.007,.07,.003],blued,{n:10})})
  hand(second,.098,()=>{k.box([0,.2,0],[.006,.74,.004],blued);k.ball([0,-.14,0],[.022,.03,.003],blued,{n:12});k.turned(drum(-.005,.006,.022),blued,{turn:[0,-Math.PI/2,0],n:20})})
}
