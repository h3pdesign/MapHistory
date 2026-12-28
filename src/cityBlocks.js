import {box,column,cornice,drum,hip,pediment,put,side,skirt,statue,ARCADE,ASHLAR,LATTICE,SHINGLES} from './cityModel.js'
import {at,lathe} from './saxonModels.js'

// Parts of great buildings of the 18th and 19th century, for src/berlinModels.js and src/viennaModels.js.
const tau=Math.PI*2
// A flat roof behind the moulding of a wall.
export const flat=(m,f,a0,a1,b0,b1,y,roof='lead')=>box(m,f,a0-.2,a1+.2,b0-.2,b1+.2,y-.3,y+.3,roof)
export const both=draw=>{for(const s of [-1,1])draw(s)}
// A block with rows of windows, a moulding and a low roof.
export function block(m,f,a0,a1,b0,b1,y,h,ink,{kind=LATTICE,bay=4.6,rows=3,base=0,roof='lead',slope=0,foot=skirt}={}){
  if(base)box(m,f,a0-.15,a1+.15,b0-.15,b1+.15,y-foot,y+base,ink,null,ASHLAR,2.4,1.2,y)
  box(m,f,a0,a1,b0,b1,base?y+base:y-foot,y+h,ink,slope?null:roof,kind,bay,(h-base-.6)/rows,y+base);cornice(m,f,a0,a1,b0,b1,y+h-.9,.6,.9,ink)
  if(!slope)flat(m,f,a0,a1,b0,b1,y+h,roof)
  if(slope){if(a1-a0<b1-b0)hip(m,side(f),b0-.3,b1+.3,-a1-.3,-a0+.3,y+h,slope,roof,SHINGLES);else hip(m,f,a0-.3,a1+.3,b0-.3,b1+.3,y+h,slope,roof,SHINGLES)}
}
// Columns in front of a wall that looks along the first direction, with beams and a gable above them.
export function portico(m,f,a0,a1,s,n,y0,y1,ink,{r=.7,rise=s*.36,beam=2.2,roof='lead',deep=1,field='relief',attic=0}={}){
  for(let k=0;k<deep;k++)for(let i=0;i<n;i++)column(m,...at(f,a1-r*1.4-k*r*5,-s+r*1.3+i*(2*s-r*2.6)/(n-1)),r,y0,y1,ink,10)
  box(m,f,a0,a1,-s,s,y1,y1+beam,ink);cornice(m,f,a0,a1,-s,s,y1+beam-.7,.6,.8,ink)
  if(attic)box(m,f,a0,a1,-s,s,y1+beam,y1+beam+attic,ink)
  if(rise)pediment(m,f,a0,a1+.5,-s-.5,s+.5,y1+beam+attic+.1,rise,roof,ink,field)
}
export const steps=(m,f,a0,a1,s,y,h,n,ink)=>{for(let i=0;i<n;i++)box(m,f,a0,a1-(a1-a0)*i/n,-s,s,y-2,y+h*(i+1)/n,ink)}
export const figures=(m,f,a,s,n,y,h,ink)=>{for(let i=0;i<n;i++)statue(m,...at(f,a,-s+i*2*s/(n-1)),y,h,ink,{fine:false})}
// The figure that looks along the first direction.
export const looking=f=>Math.atan2(f.ux,f.uz)
export const lantern=(m,x,z,r,y,h,ink,roof='copper')=>{drum(m,x,z,r,r,y,y+h*.55,ink,8,ARCADE,8);lathe(m,x,z,[[r*1.2,y+h*.55],[r*1.05,y+h*.68,roof],[r*.4,y+h*.8,roof],[r*.12,y+h*.86,'gilt'],[0,y+h,'gilt']],8)}
// Ribs over a dome that is `rise` high and starts at the radius r.
export const ribs=(m,x,z,r,y,rise,n,ink,t=.35)=>{for(let i=0;i<n;i++){const a=(i+.5)/n*tau,g={x,z,ux:Math.cos(a),uz:Math.sin(a)};for(let k=0;k<5;k++){const q=v=>[(r+.25)*Math.cos(v*Math.PI/2),y+rise*Math.sin(v*Math.PI/2)],[r0,q0]=q(k/5),[r1,q1]=q((k+1)/5.2);m.quad(put(g,r0,-t,q0),put(g,r0,t,q0),put(g,r1,t,q1),put(g,r1,-t,q1),ink)}}}
