// Writing and pictures on walls and tables, painted on a small canvas.
import {murals} from './murals.js'
import {lit} from './surfaces.js'
/** Painted views for frames: sky, far hills, water or land, trees, in the colours of old oils. */
const view=(sky,far,near,more)=>(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h*.6);g.addColorStop(0,sky[0]);g.addColorStop(1,sky[1]);c.fillStyle=g;c.fillRect(0,0,w,h);let s=7;const r=()=>(s=s*16807%2147483647)/2147483647
  for(let i=0;i<60;i++){c.fillStyle=`rgba(255,240,214,${.05*r()+.02})`;c.beginPath();c.ellipse(r()*w,r()*h*.42,w*(.05+.12*r()),h*.03,0,0,7);c.fill()}
  const ridge=(y,a,ink)=>{c.fillStyle=ink;c.beginPath();c.moveTo(0,h);let v=y;for(let x=0;x<=40;x++){v=y+a*(Math.sin(x*.5+y*9)+.6*Math.sin(x*1.3+y*5)+.5*r());c.lineTo(x/40*w,v*h)}c.lineTo(w,h);c.fill()}
  ridge(.5,.03,far);ridge(.58,.025,near);more(c,w,h,r,ridge);c.fillStyle='rgba(70,45,10,.13)';c.fillRect(0,0,w,h)
}
const trees=(c,w,h,r,n,ink)=>{for(let i=0;i<n;i++){const x=(i%2?.04+.16*r():.8+.17*r())*w,y=(.62+.25*r())*h;for(let j=0;j<46;j++){c.fillStyle=ink[j%ink.length];c.beginPath();c.ellipse(x+(r()-.5)*w*.16,y-h*.26+(r()-.5)*h*.3,w*.02,h*.028,r()*3,0,7);c.fill()}c.fillStyle='#3a2a1c';c.fillRect(x-w*.006,y-h*.2,w*.012,h*.26)}}
const pictures={
  harbour:view(['#7f95a6','#e7cfa4'],'#8b8f8c','#5f6a62',(c,w,h,r)=>{c.fillStyle='#55727a';c.fillRect(0,h*.62,w,h);for(let i=0;i<160;i++){c.fillStyle=`rgba(235,222,190,${.25*r()})`;c.fillRect(r()*w,h*(.63+.36*r()),w*.03*r(),1.5)}for(const [x,s] of [[.24,.9],[.62,1.2],[.82,.6]]){const X=x*w,Y=h*.68,S=s*h*.3;c.fillStyle='#3a2b21';c.beginPath();c.moveTo(X-S*.7,Y-S*.12);c.lineTo(X+S*.75,Y-S*.16);c.lineTo(X+S*.55,Y+S*.08);c.lineTo(X-S*.55,Y+S*.08);c.fill();for(const m of [-.35,0,.35]){c.fillStyle='#d9c8a2';for(const q of [0,1,2])c.fillRect(X+m*S-S*.13,Y-S*(.5+q*.33),S*.26,S*.28);c.fillStyle='#2c2018';c.fillRect(X+m*S-1,Y-S*1.35,2,S*1.25)}}}),
  hills:view(['#86a3b5','#f0dcb4'],'#7c9099','#56714f',(c,w,h,r,ridge)=>{ridge(.7,.02,'#4b5c33');c.fillStyle='#b9a272';c.beginPath();c.moveTo(w*.4,h);c.quadraticCurveTo(w*.6,h*.75,w*.5,h*.62);c.quadraticCurveTo(w*.66,h*.78,w*.6,h);c.fill();trees(c,w,h,r,5,['#2f4422','#3e5629','#566b33','#6d7a3c'])}),
  coast:view(['#9db0b6','#f3e3c2'],'#9ba59b','#7d7a5b',(c,w,h,r)=>{c.fillStyle='#6d8f97';c.fillRect(0,h*.6,w,h*.4);c.fillStyle='#cdb584';c.beginPath();c.moveTo(0,h);c.lineTo(0,h*.72);c.quadraticCurveTo(w*.3,h*.72,w*.62,h);c.fill();trees(c,w,h,r,3,['#3b4c2b','#596a37','#73804a'])}),
  lake:view(['#6f8796','#f2c58a'],'#72808c','#46584c',(c,w,h,r)=>{const g=c.createLinearGradient(0,h*.62,0,h);g.addColorStop(0,'#d2ab7a');g.addColorStop(1,'#3e5560');c.fillStyle=g;c.fillRect(0,h*.63,w,h);trees(c,w,h,r,6,['#26351f','#3a4b27','#54602f'])}),
  tapestry:view(['#9aa58c','#c9c19a'],'#8c9673','#6f7c4e',(c,w,h,r,ridge)=>{ridge(.72,.02,'#5d6b3c');trees(c,w,h,r,9,['#34482b','#4b6136','#6c7a44','#8a8c50']);for(let i=0;i<7;i++){const x=(.24+i*.085)*w,y=h*(.78+.05*(i%2)),s=h*.15;c.fillStyle=['#7b2f27','#2f4560','#a47a35'][i%3];c.beginPath();c.ellipse(x,y-s*.75,s*.17,s*.34,0,0,7);c.fill();c.fillStyle='#d8b690';c.beginPath();c.arc(x,y-s*1.2,s*.1,0,7);c.fill();c.fillStyle=['#5b4028','#c9b48c','#3a2c22'][i%3];c.beginPath();c.ellipse(x,y-s*.3,s*.5,s*.2,0,0,7);c.fill();c.beginPath();c.ellipse(x+s*.55,y-s*.62,s*.13,s*.24,.6,0,7);c.fill();for(const q of [-.35,-.2,.25,.38])c.fillRect(x+q*s,y-s*.25,s*.06,s*.45)}c.strokeStyle='#6a2c28';c.lineWidth=h*.05;c.strokeRect(0,0,w,h);c.strokeStyle='#c8a75c';c.lineWidth=h*.012;c.strokeRect(h*.04,h*.04,w-h*.08,h-h*.08)}),
  world(c,w,h){c.fillStyle='#cfdcd8';c.fillRect(0,0,w,h);c.strokeStyle='#8fa5a688';for(let i=1;i<18;i++){c.beginPath();c.moveTo(i*w/18,0);c.lineTo(i*w/18,h);c.stroke();if(i<9){c.beginPath();c.moveTo(0,i*h/9);c.lineTo(w,i*h/9);c.stroke()}}
    const lands=[[[.03,.2],[.1,.14],[.2,.12],[.3,.16],[.27,.26],[.3,.3],[.25,.38],[.22,.46],[.25,.52],[.2,.5],[.15,.42],[.12,.32],[.06,.26]],[[.25,.53],[.31,.55],[.37,.62],[.34,.72],[.31,.8],[.3,.92],[.28,.84],[.26,.68],[.24,.6]],[[.31,.08],[.4,.06],[.41,.14],[.36,.2],[.33,.15]],[[.45,.36],[.47,.28],[.5,.2],[.55,.14],[.7,.1],[.85,.12],[.97,.18],[.92,.26],[.87,.36],[.83,.46],[.77,.5],[.73,.47],[.7,.56],[.66,.46],[.61,.47],[.57,.4],[.52,.37]],[[.45,.42],[.52,.4],[.58,.44],[.63,.53],[.58,.64],[.55,.78],[.52,.78],[.5,.62],[.44,.54]],[[.81,.68],[.87,.63],[.93,.68],[.92,.78],[.84,.78]]]
    c.fillStyle='#d9a9a0';c.strokeStyle='#6a5a48';c.lineWidth=1.3;for(const l of lands){c.beginPath();l.forEach(([x,y],i)=>c[i?'lineTo':'moveTo'](x*w,y*h));c.closePath();c.fill();c.stroke()}c.strokeStyle='#a3261f';c.lineWidth=2;c.beginPath();c.moveTo(.475*w,.27*h);c.quadraticCurveTo(.37*w,.24*h,.265*w,.35*h);c.stroke()},
  clock(c,w,h,{time:[a,b]}){c.translate(w/2,h/2);const r=w*.47;c.fillStyle='#1c1a18';c.textAlign='center';c.textBaseline='middle';c.font=`600 ${r*.24}px Georgia,serif`;['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'].forEach((t,i)=>{const q=i*Math.PI/6;c.save();c.rotate(q);c.fillText(t,0,-r*.78);c.restore()});for(let i=0;i<60;i++){c.save();c.rotate(i*Math.PI/30);c.fillRect(-r*.008,-r*.97,r*.016,r*(i%5?.05:.09));c.restore()}for(const [q,l,s] of [[(a%12+b/60)*Math.PI/6,.5,.045],[b*Math.PI/30,.8,.03]]){c.save();c.rotate(q);c.fillRect(-r*s/2,-r*l,r*s,r*(l+.12));c.restore()}},
  telegraph(c,w,h){c.translate(w/2,h/2);const r=w*.48;c.textAlign='center';c.textBaseline='middle';c.strokeStyle='#1c1a18';c.lineWidth=w*.006;const names=['STOP','SLOW','HALF','FULL','','','FULL','HALF','SLOW'];c.font=`700 ${r*.15}px system-ui,sans-serif`;names.forEach((t,i)=>{const q=i*Math.PI*2/9;c.save();c.rotate(q);c.fillStyle=i>5?'#8d231c':'#1c1a18';c.fillText(t,0,-r*.74);c.rotate(Math.PI/9);c.beginPath();c.moveTo(0,-r*.3);c.lineTo(0,-r);c.stroke();c.restore()});c.beginPath();c.arc(0,0,r*.3,0,7);c.stroke();c.fillStyle='#1c1a18';c.font=`600 ${r*.09}px system-ui`;c.fillText('AHEAD',r*.42,-r*.1);c.fillText('ASTERN',-r*.42,-r*.1);c.save();c.rotate(Math.PI*6/9);c.fillRect(-r*.02,-r*.6,r*.04,r*.7);c.restore()},
  chart(c,w,h){
    c.fillStyle='#ece3c6';c.fillRect(0,0,w,h);c.strokeStyle='#8a9fae66';c.lineWidth=1;for(let i=1;i<12;i++){c.beginPath();c.moveTo(i*w/12,0);c.lineTo(i*w/12,h);c.stroke();if(i<8){c.beginPath();c.moveTo(0,i*h/8);c.lineTo(w,i*h/8);c.stroke()}}
    c.fillStyle='#d5bd84';c.strokeStyle='#6a5a38';c.lineWidth=1.6;c.beginPath();c.moveTo(w*.66,0);for(const [x,y] of [[.69,.12],[.64,.2],[.7,.28],[.66,.38],[.74,.44],[.7,.52],[.8,.6],[.77,.72],[.86,.8],[.84,1],[1,1],[1,0]])c.lineTo(x*w,y*h);c.closePath();c.fill();c.stroke()
    c.beginPath();c.ellipse(w*.57,h*.33,w*.045,h*.12,.2,0,7);c.fill();c.stroke();c.strokeStyle='#2c3b55';c.lineWidth=2;c.beginPath();for(const [x,y] of [[.78,.7],[.62,.62],[.5,.5],[.38,.52],[.27,.38],[.2,.42],[.12,.3]])c.lineTo(x*w,y*h);c.stroke();c.font=`${h*.045}px system-ui`;c.fillStyle='#5b6a75';for(let i=0;i<8;i++)for(let j=0;j<5;j++)c.fillText(String.fromCharCode(65+(i+j)%6,65+(i*3+j)%9)+' '+(10+i*11+j),w*(.02+i/12),h*(.08+j/5.4))
  }
}
Object.assign(pictures,murals(view,trees))
export function signPicture(sign,T){
  const {text,w,h,ink='#22262a',ground='#e9e4d2',font='600 1px "Helvetica Neue","Inter Variable",system-ui,sans-serif',border=true,kind,clear=false,sharp=1,glow=false}=sign
  const scale=Math.min(1024*sharp/w,512*sharp/h,1400),canvas=document.createElement('canvas'),c=canvas.getContext('2d');canvas.width=Math.max(8,Math.round(w*scale));canvas.height=Math.max(8,Math.round(h*scale))
  const W=canvas.width,H=canvas.height
  if(pictures[kind]){if(!clear){c.fillStyle=ground;c.fillRect(0,0,W,H)}pictures[kind](c,W,H,sign)}
  else{
    if(!clear){c.fillStyle=ground;c.fillRect(0,0,W,H)}if(border&&!clear){c.strokeStyle=ink;c.lineWidth=H*.04;c.strokeRect(H*.06,H*.06,W-H*.12,H-H*.12)}
    const rows=text.split('\n');let size=H*.62/rows.length;const set=()=>{c.font=font.replace('1px',size+'px')};set();const wide=Math.max(...rows.map(r=>c.measureText(r).width));if(wide>W*.86){size*=W*.86/wide;set()}
    c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';rows.forEach((r,i)=>c.fillText(r,W/2,H/2+(i-(rows.length-1)/2)*size*1.2))
  }
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  if(glow)return new T.MeshBasicMaterial({map,vertexColors:true})
  const m=new T.MeshStandardMaterial({map,vertexColors:true,roughness:.7,transparent:clear});return lit(m)
}
