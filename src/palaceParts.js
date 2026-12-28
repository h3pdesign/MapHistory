import {box,column,cornice,drum,gable,hip,back,put,side,skirt,CASEMENT,SHINGLES} from './cityModel.js'

// Parts of palaces and town houses in stone for the great buildings of a city, see src/kasselModels.js, src/frankfurtModels.js and src/weimarModels.js. A frame f has
// its middle in x and z; a runs along the front to the right of someone who stands before it, b towards them.
export const RED=[.62,.44,.36],PALE=[.86,.82,.72],CREAM=[.88,.82,.66],GREY=[.66,.63,.57]
/** The middle of a building with its front ahead at b, a runs along the front to the right. */
export const look=o=>{const a=o.turn*Math.PI/180;return {x:o.centre[0],z:o.centre[1],ux:-Math.cos(a),uz:-Math.sin(a)}}
export const move=(f,a,b)=>{const [x,,z]=put(f,a,b,0);return {...f,x,z}}
export const at=(f,a,b)=>{const [x,,z]=put(f,a,b,0);return [x,z]}
export const four=f=>[f,side(f),back(f),side(back(f))]
export const pane=(m,f,a0,a1,b,y0,y1,ink,kind,wide=1,high=1)=>m.quad(put(f,a0,b,y0),put(f,a1,b,y0),put(f,a1,b,y1),put(f,a0,b,y1),ink,kind,wide,high)
export const lathe=(m,x,z,rows,n=16)=>{for(let i=1;i<rows.length;i++){const [r0,y0]=rows[i-1],[r1,y1,ink,kind,bays]=rows[i];if(y1>y0||r1!==r0)drum(m,x,z,r0,r1,y0,y1,ink||rows[i+1][2],n,kind,bays)}}
/** A body of storeys [height, pattern, width of a bay], with string courses, a cornice and a hipped roof. Returns the height of its eaves. */
export function body(m,f,a0,a1,b0,b1,y,storeys,ink,{roof='slate',rise=6,trim=PALE,over=.6}={}){
  let q=y;box(m,f,a0-.15,a1+.15,b0-.15,b1+.15,y-skirt,y+.9,trim)
  for(const [high,kind,bay] of storeys){box(m,f,a0,a1,b0,b1,q===y?y-1:q,q+high,ink,null,kind,bay,high,q);q+=high;if(q>y+high)cornice(m,f,a0,a1,b0,b1,q-high-.2,.18,.36,trim)}
  cornice(m,f,a0,a1,b0,b1,q-.9,over,.9,trim)
  if(rise)hip(m,a1-a0>=b1-b0?f:side(f),...(a1-a0>=b1-b0?[a0-over,a1+over,b0-over,b1+over]:[b0-over,b1+over,-a1-over,-a0+over]),q,rise,roof,SHINGLES);else pane2(m,f,a0,a1,b0,b1,q,roof)
  return q
}
export const pane2=(m,f,a0,a1,b0,b1,q,ink)=>m.quad(put(f,a0,b1,q+.06),put(f,a1,b1,q+.06),put(f,a1,b0,q+.06),put(f,a0,b0,q+.06),ink)
export const chimneys=(m,f,list,y0,y1)=>{for(const [a,b] of list)box(m,f,a-.7,a+.7,b-.5,b+.5,y0,y1,'brickwork')}
/** Dormers in a row on the front and back slope. */
export const lucarnes=(m,f,a0,a1,n,b,y,ink=PALE)=>{for(const g of [f,back(f)])for(let i=0;i<n;i++){const a=(g===f?1:-1)*(a0+(a1-a0)*(i+.5)/n);box(m,g,a-.8,a+.8,b-3,b,y,y+1.9,ink,'slate');pane(m,g,a-.5,a+.5,b+.04,y+.3,y+1.6,ink,CASEMENT)}}
/** A portico: columns from a0 to a1 before the wall at b, an entablature, and a gable if there is one. */
export function portico(m,f,a0,a1,b,deep,y,high,n,ink,{rise=0,r=.55,steps=4,roof='slate'}={}){
  for(let i=0;i<steps;i++)box(m,f,a0-1-(steps-i)*.4,a1+1+(steps-i)*.4,b,b+deep+(steps-i)*.4,y-skirt,y+(i+1)*.18,PALE)
  const base=y+steps*.18;for(let i=0;i<n;i++)column(m,...at(f,a0+r+(a1-a0-2*r)*i/(n-1),b+deep-r-.2),r,base,y+high-1.4,ink,12)
  for(const a of [a0+r,a1-r])pane(m,f,a-r,a+r,b+.12,base,y+high-1.4,ink)
  box(m,f,a0-.2,a1+.2,b,b+deep,y+high-1.4,y+high,ink);cornice(m,f,a0-.2,a1+.2,b,b+deep,y+high-.5,.45,.5,ink)
  if(rise)gable(m,side(f),b-.2,b+deep+.45,-a1-.6,-a0+.6,y+high,rise,roof,ink)
}
/** A gable of the Renaissance: steps with scrolls, a ball on top. */
export function scrolled(m,g,half,y,h,ink,trim=RED){
  const n=3;for(let i=0;i<n;i++){const s=half*(1-i*.31),q=y+h*.27*i;box(m,g,-s,s,-.35,.35,q,q+h*.27,ink,trim);box(m,g,-s-.25,s+.25,-.5,.5,q+h*.27-.3,q+h*.27,trim);if(s>1.6)for(const a of s>3?[-s*.5,s*.5]:[0])pane(m,g,a-.55,a+.55,.4,q+.5,q+h*.27-.5,trim,CASEMENT,1,1)
    if(i<n-1)for(const e of [-1,1]){const p=(a,v)=>put(g,e*a,.4,v),t=[p(s,q+h*.27),p(half*(1-(i+1)*.31),q+h*.27),p(half*(1-(i+1)*.31),q+h*.47)];e>0?m.tri(t[1],t[0],t[2],trim):m.tri(t[0],t[1],t[2],trim)}}
  drum(m,g.x,g.z,.5,.2,y+h*.81,y+h,trim,8)
}
export const steep=(m,f,a0,a1,b0,b1,y,rise,ink,roof='slate')=>gable(m,f,a0,a1,b0-.4,b1+.4,y,rise,roof,ink,SHINGLES)
