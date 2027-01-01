// Writing and pictures on walls and tables, painted on a small canvas.
import {lit} from './surfaces.js'
const pictures={
  chart(c,w,h){
    c.fillStyle='#ece3c6';c.fillRect(0,0,w,h);c.strokeStyle='#8a9fae66';c.lineWidth=1;for(let i=1;i<12;i++){c.beginPath();c.moveTo(i*w/12,0);c.lineTo(i*w/12,h);c.stroke();if(i<8){c.beginPath();c.moveTo(0,i*h/8);c.lineTo(w,i*h/8);c.stroke()}}
    c.fillStyle='#d5bd84';c.strokeStyle='#6a5a38';c.lineWidth=1.6;c.beginPath();c.moveTo(w*.66,0);for(const [x,y] of [[.69,.12],[.64,.2],[.7,.28],[.66,.38],[.74,.44],[.7,.52],[.8,.6],[.77,.72],[.86,.8],[.84,1],[1,1],[1,0]])c.lineTo(x*w,y*h);c.closePath();c.fill();c.stroke()
    c.beginPath();c.ellipse(w*.57,h*.33,w*.045,h*.12,.2,0,7);c.fill();c.stroke();c.strokeStyle='#2c3b55';c.lineWidth=2;c.beginPath();for(const [x,y] of [[.78,.7],[.62,.62],[.5,.5],[.38,.52],[.27,.38],[.2,.42],[.12,.3]])c.lineTo(x*w,y*h);c.stroke();c.font=`${h*.045}px system-ui`;c.fillStyle='#5b6a75';for(let i=0;i<8;i++)for(let j=0;j<5;j++)c.fillText(String.fromCharCode(65+(i+j)%6,65+(i*3+j)%9)+' '+(10+i*11+j),w*(.02+i/12),h*(.08+j/5.4))
  }
}
export function signPicture({text,w,h,ink='#22262a',ground='#e9e4d2',font='600 1px "Helvetica Neue","Inter Variable",system-ui,sans-serif',border=true,kind,clear=false},T){
  const scale=Math.min(1024/w,512/h,1400),canvas=document.createElement('canvas'),c=canvas.getContext('2d');canvas.width=Math.max(8,Math.round(w*scale));canvas.height=Math.max(8,Math.round(h*scale))
  const W=canvas.width,H=canvas.height
  if(pictures[kind])pictures[kind](c,W,H)
  else{
    if(!clear){c.fillStyle=ground;c.fillRect(0,0,W,H)}if(border&&!clear){c.strokeStyle=ink;c.lineWidth=H*.04;c.strokeRect(H*.06,H*.06,W-H*.12,H-H*.12)}
    const rows=text.split('\n');let size=H*.62/rows.length;const set=()=>{c.font=font.replace('1px',size+'px')};set();const wide=Math.max(...rows.map(r=>c.measureText(r).width));if(wide>W*.86){size*=W*.86/wide;set()}
    c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';rows.forEach((r,i)=>c.fillText(r,W/2,H/2+(i-(rows.length-1)/2)*size*1.2))
  }
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  const m=new T.MeshStandardMaterial({map,vertexColors:true,roughness:.7,transparent:clear});return lit(m)
}
