import {box,column,cornice,dome,drum,gable,hip,back,pediment,put,side,skirt,statue,ARCADE,ASHLAR,CASEMENT,FRENCH,GOTHIC,LATTICE,PLAIN,SHINGLES,WINDOWS} from './cityModel.js'
import {at,body,chimneys,four,lathe,look,lucarnes,move,pane,pane2,portico,scrolled,steep} from './palaceParts.js'
import {saxon} from './saxonModels.js'
import {weimar} from './weimarModels.js'

// The great buildings of Jena from 1775 to today, for src/jena3d.js. `turn` is the direction in which the front looks, clockwise from north, `at`
// the middle of the frame. Ground plans are those of the land register and of the aerial picture, fronts follow photographs of today; heights are
// estimated from storeys and photographs where src/jena3d.js names no source. o.year chooses a state.
const LIME=[.86,.81,.68],ROUGH=[.71,.65,.54],WARM=[.8,.73,.59],WHITE=[.93,.92,.88],PALE=[.88,.86,.79],CREAM=[.91,.86,.71],YELLOW=[.91,.78,.46],GREY=[.63,.63,.61],BRICK=[.66,.31,.23],ROSE=[.8,.5,.43],DARK=[.24,.27,.3]
const TILE=[.6,.33,.25],BROWN=[.43,.31,.27],SLATE=[.33,.37,.42],METAL=[.68,.71,.72],BLUE=[.42,.56,.66],SMOKE=[.4,.42,.45],PANE=[.25,.31,.36],PATINA=[.6,.69,.64],OLDWALL=[.64,.6,.51]
const rows=(n,h,bay=2.8,kind=WINDOWS,first=kind)=>Array.from({length:n},(_,i)=>[h,i?kind:first,bay])
const turned=(f,degrees)=>{const t=degrees*Math.PI/180,c=Math.cos(t),s=Math.sin(t);return {...f,ux:f.ux*c-f.uz*s,uz:f.ux*s+f.uz*c}}
/** A gable with a round top, as Theodor Fischer liked them: half its width, height of its straight part, and of the round. */
const rounded=(m,g,half,b,y,high,bow,ink,roof=BROWN,deep=5)=>{
  const n=8,p=i=>{const t=Math.PI*(1-i/n);return [half*Math.cos(t),y+high+bow*Math.sin(t)]};box(m,g,-half,half,b-deep,b,y-.5,y+high,ink,roof,WINDOWS,2.6,3.4,y)
  for(let i=0;i<n;i++){const [a,v]=p(i),[c,w]=p(i+1);m.tri(put(g,a,b,v),put(g,0,b,y+high),put(g,c,b,w),ink);m.tri(put(g,c,b-deep,w),put(g,0,b-deep,y+high),put(g,a,b-deep,v),ink);m.quad(put(g,a,b+.2,v),put(g,c,b+.2,w),put(g,c,b-deep,w),put(g,a,b-deep,v),roof)}
}
/** An octagon with flat sides, from below to above: [distance of a side from the middle, height, colour, pattern, bays]. f has two sides across. */
const eight=(m,f,list)=>{for(let i=1;i<list.length;i++){const [r0,y0]=list[i-1],[r1,y1,ink,kind,wide=1,high=1]=list[i];for(let k=0;k<8;k++){const g=turned(f,k*45),s=.4142;m.quad(put(g,-r0*s,r0,y0),put(g,r0*s,r0,y0),put(g,r1*s,r1,y1),put(g,-r1*s,r1,y1),ink,kind,wide,high)}}}
/** A gable in steps. */
const stepped=(m,g,half,b,y,high,n,ink,trim=ROUGH)=>{for(let i=0;i<n;i++){const s=half*(1-i/n),v=y+high*i/n;box(m,g,-s,s,b-.7,b+.15,v,v+high/n,ink,trim);if(s>1.6)for(const a of s>4?[-s*.45,s*.45]:[0])pane(m,g,a-.6,a+.6,b+.2,v+.4,v+high/n-.5,trim,CASEMENT)}}
/** An arched way through a wall: a dark opening on both sides. */
const arch=(m,f,half,b,y,high)=>{for(const g of [f,back(f)]){const n=8;for(let i=0;i<n;i++){const t=Math.PI*(1-i/n),u=Math.PI*(1-(i+1)/n),low=high-half*1.15,p=v=>[half*Math.cos(v),y+low+half*1.15*Math.sin(v)];const [a,v]=p(t),[c,w]=p(u);m.quad(put(g,a,b+.06,y-.4),put(g,c,b+.06,y-.4),put(g,c,b+.06,w),put(g,a,b+.06,v),'shade')}}}
/** Large windows on the four sides of a body: for each storey its height, the width of a bay, and width, height and sill of the window. */
const lit=(m,f,[a0,a1,b0,b1],y,storeys,ink=PANE,sides=15)=>[[f,a0,a1,b1],[side(f),b0,b1,-a0],[back(f),-a1,-a0,-b0],[side(back(f)),-b1,-b0,a1]].forEach(([g,p,q,d],i)=>{
  if(!(sides>>i&1))return
  let v=y;for(const [high,bay,w,h,sill] of storeys){const n=Math.max(1,Math.round((q-p)/bay)),b=(q-p)/n;if(h)for(let k=0;k<n;k++){const a=p+(k+.5)*b;pane(m,g,a-w/2,a+w/2,d+.05,v+sill,v+sill+h,ink);if(w>1.5)pane(m,g,a-.06,a+.06,d+.08,v+sill,v+sill+h,WHITE)}v+=high}
})
/** A body behind a skin of glass, with its floors and posts. */
const glazed=(m,f,a0,a1,b0,b1,y0,y1,bay=3,storey=3.6,roof=METAL)=>{box(m,f,a0,a1,b0,b1,y0,y1,BLUE,roof);const n=Math.max(1,Math.round((y1-y0)/storey));for(const [g,p,q,d] of [[f,a0,a1,b1],[side(f),b0,b1,-a0],[back(f),-a1,-a0,-b0],[side(back(f)),-b1,-b0,a1]]){for(let i=1;i<=n;i++)pane(m,g,p,q,d+.06,y0+(y1-y0)*i/n-.35,y0+(y1-y0)*i/n,METAL);for(let i=0,k=Math.max(1,Math.round((q-p)/bay));i<=k;i++){const a=p+(q-p)*i/k;pane(m,g,a-.09,a+.09,d+.08,y0,y1,METAL)}}}
const flat={rise:0,roof:[.52,.52,.5],trim:PALE,over:.25}

export const jena={
  ...saxon,home:weimar.home,
  // The town church: a hall under a steep roof, bent since the fire of 1945, and a tower that turns from a square into an octagon.
  michael:(m,_,h,y,o)=>{
    const f=look(o),eave=y+16.5,burnt=o.year>=1945&&o.year<1956
    box(m,f,-25,22.5,-11,12.4,y-skirt,eave,LIME,'slate',GOTHIC,6.6,14,y+1.4);cornice(m,f,-25,22.5,-11,12.4,eave-.8,.5,.8,LIME)
    for(const [g,b] of [[f,12.4],[back(f),11]])for(let i=0;i<8;i++){const a=(g===f?1:-1)*(-24.4+i*6.6);box(m,g,a-.55,a+.55,b,b+1.5,y-skirt,eave-3,LIME);box(m,g,a-.4,a+.4,b,b+.8,eave-3,eave-1.2,LIME)}
    const c=at(f,22.5,.7);drum(m,...c,10.4,10.4,y-skirt,eave,LIME,8,GOTHIC,8,1,y+1.4)
    if(burnt)pane2(m,f,-24.4,22,-10.4,11.8,eave,DARK);else{
      if(o.year<1945){gable(m,f,-25,22.5,-11.8,13.2,eave,17,SLATE,LIME,SHINGLES);drum(m,...c,11,0,eave,eave+16.6,SLATE,8,SHINGLES)}
      else{for(const [g,b] of [[f,12.8],[back(f),11.4]]){m.quad(put(g,-25,b,eave),put(g,25,b,eave),put(g,25,b-2.2,eave+4.4),put(g,-25,b-2.2,eave+4.4),SLATE,SHINGLES,30,4);for(let i=0;i<7;i++){const a=-21+i*6.6;box(m,g,a-.8,a+.8,b-3,b-.4,eave+1,eave+3,SLATE,SLATE);pane(m,g,a-.55,a+.55,b-.36,eave+1.2,eave+2.8,WHITE,CASEMENT)}}
        box(m,f,-25,22.5,-9.2,10.6,eave,eave+4.4,LIME,SLATE);gable(m,f,-25,22.5,-9.4,10.8,eave+4.4,5.4,SLATE,LIME,SHINGLES);drum(m,...c,10.9,8.6,eave,eave+4.4,SLATE,8,SHINGLES);drum(m,...c,8.6,0,eave+4.4,eave+9.6,SLATE,8,SHINGLES)}
    }
    // Two portals on the south side, the bride's door with its canopy.
    for(const a of [-11,8]){box(m,f,a-2.6,a+2.6,12.4,14.2,y-1,y+8.6,LIME,'slate');pane(m,f,a-1.5,a+1.5,14.26,y,y+6.4,[.3,.2,.16],GOTHIC);pediment(m,side(f),12.6,14.4,-a-2.8,-a+2.8,y+8.6,2,'slate',LIME,'plaster',.2)}
    // The tower. Its cap burnt down in 1945 and came back at the end of the century, here from 2000 on.
    const t=move(f,-30,6.4),x=t.x,z=t.z,s=6.2,k=h/75;box(m,t,-s,s,-s,s,y-skirt,y+27*k,LIME,'slate',ASHLAR,3,1.6,y);cornice(m,t,-s,s,-s,s,y+26.4*k,.35,.6,LIME);for(const g of four(t)){pane(m,g,-.8,.8,s+.05,y+18*k,y+22*k,LIME,ARCADE);for(const e of [-1,1])box(m,g,e*s-.5,e*s+.5,s-.4,s+.3,y-1,y+25*k,LIME)}
    const r=5.75;eight(m,t,[[r,y+27*k],[r,y+41*k,LIME,ASHLAR,2,9],[r+.4,y+41.5*k,LIME],[r,y+42*k,LIME],[r-.15,y+57*k,LIME,ASHLAR,2,10],[r+.4,y+57.6*k,LIME]])
    for(let i=0;i<8;i++){const g=turned(t,i*45),b=r-.1;pane(m,g,-.9,.9,b+.15,y+44*k,y+50*k,LIME,GOTHIC);if(i%2===0){pane(m,g,-1.8,1.8,b+.12,y+52*k,y+55.8*k,DARK);pane(m,g,-.12,.12,b+.2,y+53.4*k,y+55.6*k,'gilt')}m.tri(put(g,-2.4,b+.3,y+57.5*k),put(g,2.4,b+.3,y+57.5*k),put(g,0,b+.1,y+62*k),LIME)}
    o.year<1945||o.year>=2000?(eight(m,t,[[r,y+57.6*k],[5.3,y+61.6*k,SLATE],[4.2,y+64.4*k,SLATE],[1.9,y+66*k,SLATE]]),lathe(m,x,z,[[1.9,y+66*k],[1.8,y+66.2*k,DARK],[1.8,y+69*k,DARK,ARCADE,8],[2.3,y+69.3*k,SLATE],[.9,y+71*k,SLATE],[.16,y+72.4*k,SLATE],[.55,y+72.9*k,'gilt'],[.1,y+73.4*k,'gilt'],[.06,y+h,'gilt']],8)):lathe(m,x,z,[[r+.3,y+57.6*k],[0,y+62*k,SLATE]],8)
  },
  // Town Hall: two halls side by side, each under its own steep roof of tiles, and between them a white turret of 1755 with the clock.
  townhall:(m,_,h,y,o)=>{
    const f=look(o),top=y+10.4;for(const [a0,a1] of [[-17.4,1],[1,16.4]]){box(m,f,a0,a1,-18,18,y-skirt,top,ROUGH,'slate',ASHLAR,3,1.2,y);cornice(m,f,a0,a1,-18,18,top-.5,.35,.5,WARM);hip(m,side(f),-18.6,18.6,-a1-.2,-a0+.2,top,a0<0?14.6:13,TILE,SHINGLES)}
    for(const [g,l,b] of [[f,17,18],[back(f),16,18],[side(f),18,16.4],[side(back(f)),18,17.4]])for(let a=-l+3.4;a<l-2;a+=5.6){pane(m,g,a-1.5,a+1.5,b+.08,y,y+3.6,DARK,ARCADE);pane(m,g,a-1,a+1,b+.08,y+5.6,y+8.8,DARK,b===18?GOTHIC:CASEMENT)}
    const t=move(f,1,15.8),{x,z}=t;box(m,t,-2.9,2.9,-2.9,2.9,top-2,y+22,WHITE,'slate',WINDOWS,2.9,3.4,top);cornice(m,t,-2.9,2.9,-2.9,2.9,y+17,.3,.4,PALE);cornice(m,t,-2.9,2.9,-2.9,2.9,y+21.6,.35,.5,PALE)
    if(o.year>=1755)for(const g of four(t)){m.tri(put(g,-2.9,2.95,y+22),put(g,2.9,2.95,y+22),put(g,0,2.95,y+24.4),WHITE);pane(m,g,-1.3,1.3,3.02,y+18.6,y+21.2,'copper');pane(m,g,-.1,.1,3.08,y+19.8,y+21,'gilt')}
    lathe(m,x,z,[[3,y+22],[2.8,y+25,SLATE],[1.7,y+26.4,SLATE],[1.5,y+26.5,DARK],[1.5,y+29,DARK,ARCADE,8],[2,y+29.3,SLATE],[.8,y+31,SLATE],[.3,y+34,SLATE],[.4,y+34.6,'gilt'],[.05,y+h,'gilt']],8)
  },
  // A gate tower of the wall. The Johannistor keeps its helm of stone, its bay window and the spouts at its corners.
  portal:(m,_,h,y,o)=>{
    const f=look(o),s=o.half??4.1,top=y+h*(o.stone?.76:.68),way=6.4;for(const e of [-1,1])box(m,f,...(e<0?[-s,-2.3]:[2.3,s]),-s,s,y-skirt,y+way,ROUGH,'slate',ASHLAR,2.6,1.1,y);box(m,f,-s,s,-s,s,y+way-.4,top,ROUGH,'slate',ASHLAR,2.6,1.1,y+way)
    for(const g of [f,back(f)])for(const e of [-1,1]){for(let i=0;i<5;i++){const u=i/5,w=(i+1)/5,p=q=>[e*2.3*Math.cos(q*Math.PI/2),y+2.6+3.6*Math.sin(q*Math.PI/2)],[a,v]=p(u),[c,b]=p(w),t=[put(g,a,s,v),put(g,c,s,b),put(g,c,s,y+way),put(g,a,s,y+way)];m.quad(...(e<0?t:[t[1],t[0],t[3],t[2]]),ROUGH);const k=[put(g,a,s,v),put(g,a,-s,v),put(g,c,-s,b),put(g,c,s,b)];m.quad(...(e<0?k:k.reverse()),'shade')}}
    for(const g of four(f))for(let v=y+way+3.4,i=0;v<top-2;v+=4.1,i++)for(const a of i>1?[-.9,.9]:[0])pane(m,g,a-.4,a+.4,s+.06,v,v+1.3,'shade')
    if(o.stone){
      cornice(m,f,-s,s,-s,s,top-.3,.5,.5,WARM);for(const g of four(f)){box(m,g,-s-.4,-s+1.1,s-1.1,s+.4,top,top+1.5,WARM);pane(m,g,-s+1,s-1,s+.3,top+.1,top+1.1,DARK,ARCADE,12,1);box(m,turned({...g,...pick(at(g,s,s))},45),-.2,.2,0,1.5,top-.5,top-.1,WARM)}
      lathe(m,f.x,f.z,[[3,top],[.25,y+h-.7,[.78,.76,.71]],[.45,y+h-.5,WARM],[0,y+h,WARM]],8);for(const g of four(f))box(m,g,-.4,.4,1.2,2.4,top+1.6,top+3.4,WARM,'slate')
      const w=back(f);box(m,w,s-3.4,s-1.4,s-.1,s+1.2,y+13,y+16,WARM);pane(m,w,s-2.8,s-2,s+1.25,y+13.8,y+15.2,DARK);for(let i=0;i<3;i++)box(m,w,s-3.2+i*.2,s-1.6-i*.2,s,s+1-i*.3,y+12.4-i*.6,y+13-i*.6,WARM)
    }else{box(m,f,-s-.25,s+.25,-s-.25,s+.25,top-1.8,top,ROUGH);hip(m,f,-s-.6,s+.6,-s-.6,s+.6,top,h*.32,TILE,SHINGLES)}
  },
  // Round towers of the wall. `red`: the south-east tower got storeys of brick in 1865. `theatre`: the lecture room of anatomy, 1750 to 1860.
  rondel:(m,_,h,y,o)=>{
    const [x,z]=o.centre,r=o.r??5;if(o.red&&o.year>=1865&&!(o.year>=1995&&o.year<2000)){
      lathe(m,x,z,[[r+.3,y-skirt],[r+.2,y+4.6,ROUGH,ASHLAR,12],[r+.3,y+4.9,WARM],[r,y+8.6,BRICK,WINDOWS,9],[r+.15,y+8.9,WARM],[r,y+12.6,BRICK,WINDOWS,9],[r+.15,y+12.9,WARM],[r,y+17,BRICK,ARCADE,9],[r+.15,y+17.3,WARM],[r,y+h-2,BRICK,WINDOWS,9],[r+.7,y+h-1.4,WARM],[r+.7,y+h-.4,WARM],[r+.1,y+h-.4,DARK]],24)
      for(let i=0;i<26;i++){const a=i/26*Math.PI*2;box(m,{x:x+(r+.5)*Math.cos(a),z:z+(r+.5)*Math.sin(a),ux:-Math.sin(a),uz:Math.cos(a)},-.35,.35,-.25,.25,y+h-.5,y+h+.4,WARM)}
      for(let i=0;i<5;i++){const a=i/5*Math.PI*2;lathe(m,x+(r+.5)*Math.cos(a),z+(r+.5)*Math.sin(a),[[.2,y+h-4],[.6,y+h-2.6,WARM],[.6,y+h+1.6,WARM],[.8,y+h+1.9,WARM],[.8,y+h+2.6,WARM],[0,y+h+2.7,WARM]],8)}
      return
    }
    const high=o.ruin&&o.year>=1860?h*.45:h,open=o.year>=(o.open??1860);lathe(m,x,z,[[r+.2,y-skirt],[r,y+high*.72,OLDWALL,ASHLAR,14],[r+.3,y+high*.74,WARM],[r+.3,y+high*.84,OLDWALL]],20)
    if(o.theatre&&o.year<1860)lathe(m,x,z,[[r-.1,y+high*.7],[r-.1,y+high*.96,CREAM,CASEMENT,14],[r+.5,y+high*.98,WHITE],[2,y+high*1.3,TILE],[0,y+high*1.4,TILE]],16)
    else if(open){drum(m,x,z,r-.3,r-.3,y+high*.5,y+high*.8,DARK,16);for(let i=0;i<12;i++){const a=i/12*Math.PI*2;box(m,{x:x+r*Math.cos(a),z:z+r*Math.sin(a),ux:-Math.sin(a),uz:Math.cos(a)},-.7,.7,-.35,.35,y+high*.8,y+high*(o.ruin?.84+.1*(i%3):1),OLDWALL)}}
    else lathe(m,x,z,[[r+.7,y+high*.84],[0,y+high*1.45,TILE]],16)
  },
  // The palace of the dukes until 1904: the old great hall in the north, the wing of Johann Wilhelm from 1570 and the residence of 1659 round a court.
  palace:(m,_,h,y,o)=>{
    const f=look(o),ink=PALE,k={rise:0,trim:WARM},wing=(a0,a1,b0,b1,n,rise)=>{const q=body(m,f,a0,a1,b0,b1,y,rows(n,4.3,3.4,WINDOWS),ink,k);a1-a0>b1-b0?steep(m,f,a0,a1,b0,b1,q,rise,ink,TILE):gable(m,side(f),b0,b1,-a1-.4,-a0+.4,q,rise,TILE,ink,SHINGLES);return q}
    const a=wing(-34,34,-28,-15,3,10),b=wing(20,34,-16,24,3,10),c=wing(-34,16,12,25,3,9);wing(-34,-22,-16,13,2,8)
    for(const [g,p,q,w] of [[f,-26,a,-15],[f,-8,a,-15],[f,10,a,-15],[f,-26,c,25],[f,-9,c,25],[f,8,c,25],[side(back(f)),0,0,0]])if(q)scrolled(m,move(g,p,w-.2),4,q,7,ink,WARM)
    for(const p of [-10,2,14])scrolled(m,move(side(back(f)),p,33.8),4,b,7,ink,WARM)
    for(const [p,q] of [[17,-12],[-20,9]]){const [x,z]=at(f,p,q);lathe(m,x,z,[[3.2,y-skirt],[3.2,y+17,ink,WINDOWS,6],[3.6,y+17.5,WARM],[2.7,y+20,SLATE],[1.4,y+21.4,SLATE],[1.4,y+23.4,SLATE,ARCADE,6],[1.8,y+23.8,SLATE],[0,y+h,SLATE]],8)}
    const g=move(f,-9,25);pane(m,g,-1.9,1.9,.2,y,y+5,[.32,.22,.16],ARCADE);for(const e of [-1,1])box(m,g,e*2.6-.4,e*2.6+.4,-.1,.5,y,y+5.4,WARM);chimneys(m,f,[[-20,-21],[6,-21],[27,0],[-14,18]],a+4,y+h-1)
  },
  // The old Dominican friary, university from 1548 to 1908: wings round a court, a stair tower with the arms of 1557.
  collegium:(m,_,h,y,o)=>{
    const f=look(o),k={rise:0,trim:WARM},long=(a0,a1,b0,b1,n,rise,roof,ink=PALE)=>{const q=body(m,f,a0,a1,b0,b1,y,rows(n,3.7,3.2),ink,k);a1-a0>b1-b0?steep(m,f,a0,a1,b0,b1,q,rise,ink,roof):gable(m,side(f),b0,b1,-a1-.4,-a0+.4,q,rise,roof,ink,SHINGLES)}
    long(-18,32,-19,-10.5,3,5,BROWN);long(-14,-4,-11,12,2,5,BROWN);long(-24,12,14,26,3,6,BROWN);if(o.year>=1953)long(25,37,-14,24,4,6,TILE,CREAM);else long(12,30,14,25,3,6,BROWN)
    const [x,z]=at(f,14,15);lathe(m,x,z,[[3.2,y-skirt],[3.2,y+15,PALE,WINDOWS,6],[3.6,y+15.4,WARM],[2.6,y+18,SLATE],[1.2,y+19.4,SLATE],[1.2,y+21,SLATE,ARCADE,6],[0,y+h,SLATE]],8);lucarnes(m,move(f,6,-14.7),-20,20,7,3.4,y+11.6,PALE)
  },
  // Theodor Fischer's university of 1905 to 1908: long wings of limestone round two courts, round gables, a tower with a stone helm.
  university:(m,_,h,y,o)=>{
    const f=look(o),ink=LIME,s=[[4.4,3.6,1.9,2.5,1.2],[4.2,2.9,1.7,2.4,1],[4,2.9,1.7,2.2,.9]],k={rise:0,trim:WARM,over:.5},wing=(a0,a1,b0,b1,rise=8,st=s)=>{const q=body(m,f,a0,a1,b0,b1,y,st.map(([v])=>[v,PLAIN,3]),ink,k);lit(m,f,[a0,a1,b0,b1],y,st);a1-a0>b1-b0?gable(m,f,a0,a1,b0-.6,b1+.6,q,rise,BROWN,ink,SHINGLES):gable(m,side(f),b0,b1,-a1-.6,-a0+.6,q,rise,BROWN,ink,SHINGLES);return q}
    const q=wing(-41,43,-36.6,-24.4);wing(-41,-28.6,-30,13);wing(-12,-2,-30,13);wing(-41,-2,3,13.4);wing(31.4,43,-30,30);wing(3.4,33,16,30.4,12,[[6.4,3.8,1.6,3.4,1.6],[6,3.8,1.9,3.6,1.2]])
    for(let i=0;i<7;i++)rounded(m,move(f,6+i*3.9,0),1.7,31,y+12,1.6,1.6,ink,BROWN,3)
    for(const [g,a,b] of [[f,-34.5,13.6],[f,-7,13.6],[back(f),30,36.8],[back(f),6,36.8],[back(f),-18,36.8],[side(f),-12,41.2],[side(f),12,41.2],[side(back(f)),-14,43.2],[side(back(f)),16,43.2]])rounded(m,move(g,a,0),5.6,b,q-.6,2.6,3.6,ink)
    // The way in under its porch, the high gable towards the east.
    const p=move(f,-22,13.4);box(m,p,-3.8,3.8,0,3.6,y+4.6,y+5,DARK,BROWN);for(const e of [-3.2,3.2])box(m,p,e-.4,e+.4,2.6,3.4,y-1,y+4.6,WARM);pane(m,p,-2.4,2.4,.12,y,y+4.2,[.4,.2,.15],ARCADE,2,1)
    const t=at(f,-4.5,-17.6),w={...f,x:t[0],z:t[1]};box(m,w,-3.6,3.6,-3.6,3.6,y-skirt,y+24,ink,BROWN,CASEMENT,3.6,4.2,y);for(const i of [-1,1])for(const j of [-1,1])lathe(m,...at(w,i*3.4,j*3.4),[[.8,y+22],[.8,y+27,WARM],[0,y+28.6,WARM]],6)
    lathe(m,...t,[[3.7,y+24],[3.4,y+29,ink,ARCADE,8],[3.9,y+29.4,WARM],[3,y+32.6,WARM],[1.7,y+34,WARM],[1.6,y+36.6,WARM,ARCADE,8],[1.9,y+37,WARM],[.6,y+39.6,WARM],[0,y+h,WARM]],8);const c=at(f,21,-4);lathe(m,...c,[[3.4,y-1],[3.4,y+5,ink,CASEMENT,8],[3.8,y+5.2,BROWN],[1,y+7,BROWN],[0,y+8,BROWN]],8)
  },
  // The Volkshaus of 1901 to 1903: the reading rooms with their clock turret on the left, the great hall on the right.
  volkshaus:(m,_,h,y,o)=>{
    const f=look(o),ink=WHITE,k={rise:0,trim:ROUGH,over:.5},s=[[4.6,ARCADE,3.6],[4.4,ARCADE,3.6],[4,CASEMENT,2.6]]
    let g=move(f,-18.7,-14);const q=body(m,g,-22,22,-8.5,8.5,y,s,ink,k);gable(m,g,-22,22,-9.1,9.1,q,8.4,SLATE,ink,SHINGLES);const e=move(g,-16.4,0);box(m,e,-5.6,5.6,-9,9.4,y-skirt,q,ink,'slate',ARCADE,3.6,4.4,y);gable(m,side(e),-9,9.2,-5.7,5.7,q,8.6,SLATE,ink,SHINGLES);stepped(m,e,5.8,9.6,q,10.5,5,ink);stepped(m,back(e),5.8,9.2,q,10.5,5,ink)
    pane(m,g,-10.6,16,8.58,q-1,q+.4,BRICK,LATTICE,14,1);const [u,v]=at(g,-9.4,9.4);lathe(m,u,v,[[1.6,y+7.6],[2,y+8.6,ROUGH],[2,y+12.4,BRICK,CASEMENT,8],[2.3,y+12.7,ROUGH],[0,y+18,SLATE]],8)
    const t=move(g,20.6,7.4);box(m,t,-2.8,2.8,-2.8,2.8,y-skirt,y+18,ink,'slate',WINDOWS,2.8,4.2,y);lathe(m,t.x,t.z,[[2.9,y+17.4],[3.3,y+18.4,ROUGH],[3.3,y+23,BRICK,CASEMENT,8],[3.6,y+23.4,ROUGH],[2.2,y+26,SLATE],[.8,y+28.4,SLATE],[.2,y+31.4,SLATE],[0,y+32.4,'gilt']],8)
    body(m,f,2,16,-19,-9,y,[[4.4,ARCADE,3.4],[3.6,WINDOWS,2.6]],ink,{rise:4,trim:ROUGH,roof:SLATE})
    g=move(f,26,0);const d=[[6.4,ARCADE,4.8],[9,CASEMENT,4.8]],top=body(m,g,-10.4,10.4,-26,25,y,d,ink,k);gable(m,side(g),-26,25,-11,11,top,11,SLATE,ink,SHINGLES);for(const [c,b] of [[g,25.2],[back(g),26.2]]){scrolled(m,move(c,0,b),10.4,top,13.4,ink,ROUGH);pane(m,c,-4.4,4.4,b+.1,y+7.6,y+13.4,ROUGH,CASEMENT,5,2);for(let i=0;i<3;i++)pane(m,c,-5.4+i*3.8,-2.2+i*3.8,b+.1,y,y+4.6,[.3,.22,.18],ARCADE)}
    box(m,g,-12.2,-10.2,-20,18,y-skirt,y+5.4,ROUGH,'slate',ARCADE,4,5,y);const r=at(g,-9.6,-12);lathe(m,...r,[[2.4,y-skirt],[2.4,y+19,ink,WINDOWS,6],[2.7,y+19.4,ROUGH],[1.4,y+23,SLATE],[0,y+25,SLATE]],8);const n=at(g,0,-14);lathe(m,...n,[[1.5,top+8],[1.5,top+12,SLATE,ARCADE,6],[1.9,top+12.4,SLATE],[0,top+16,SLATE]],8)
  },
  // The public baths of 1909: rough limestone, a hall for swimming under roof lights and a tower over the door.
  volksbad:(m,_,h,y,o)=>{
    const f=look(o),k={trim:WARM,roof:TILE},g=move(f,-13.9,6.5),q=body(m,g,-17,17,-9,8.4,y,[[5,WINDOWS,3.6],[6.4,ARCADE,4.8]],LIME,{...k,rise:0});gable(m,g,-13,17,-9.4,8.6,q,8,TILE,LIME,SHINGLES);pane(m,g,-17,17,8.9,q,q+1.4,LIME,ARCADE,24,1);for(let i=0;i<4;i++){const c=(a,b,v)=>put(g,-9+i*6.4+a,b,v);m.quad(c(-1.8,5.8,q+2.6),c(1.8,5.8,q+2.6),c(1.8,2.6,q+5.6),c(-1.8,2.6,q+5.6),'glass',CASEMENT,3,3)}
    const b=move(f,13,-2);body(m,b,-11,11,3,13,y,rows(3,4),CREAM,{...k,rise:6});body(m,b,2,11,-14,4,y,rows(3,4),CREAM,{...k,rise:5});body(m,b,-11,-3,-14,4,y,rows(3,4),CREAM,{...k,rise:5})
    const t=move(f,4.6,12);box(m,t,-4.6,4.6,-4,3.6,y-skirt,y+13,LIME,'slate',WINDOWS,2.2,4,y);arch(m,t,2.4,3.6,y,4.8);box(m,t,-3.4,3.4,-3.4,3.4,y+13,y+h-8,LIME,'slate',ASHLAR,2,1,y);for(const c of four(t))pane(m,c,-2.6,2.6,3.46,y+h-13,y+h-9,DARK,ARCADE,3,1);cornice(m,t,-3.4,3.4,-3.4,3.4,y+h-8.4,.4,.5,WARM);hip(m,t,-4,4,-4,4,y+h-8,8,SLATE,SHINGLES)
  },
  // The planetarium of 1926: a shell of concrete under sheet copper, 23 metres wide inside, a low porch towards the park gate.
  planetarium:(m,_,h,y,o)=>{
    const f=look(o),[x,z]=at(f,-2.4,8),ink=ROSE;lathe(m,x,z,[[14.2,y-skirt],[14.2,y+4.8,ink],[14.6,y+5,WHITE],[12.8,y+5.4,PATINA],[12.6,y+7,WHITE]],36);dome(m,x,z,12.7,y+7,h-8.2,PATINA,36);lathe(m,x,z,[[2.4,y+h-1.6],[2.4,y+h-.5,WHITE,ARCADE,14],[2.8,y+h-.3,PATINA],[0,y+h,PATINA]],18)
    const p=move(f,-2.4,22);box(m,p,-7,7,-4,3,y-skirt,y+5.4,ink,PALE);box(m,p,-8,8,-4,5,y+5.4,y+6,WHITE,PALE);for(let i=0;i<8;i++)box(m,p,-7.4+i*2.11-.22,-7.4+i*2.11+.22,4.2,4.7,y-1,y+5.4,WHITE);for(let i=0;i<3;i++)pane(m,p,-3.2+i*2.2,-1.2+i*2.2,3.06,y,y+4.2,[.55,.35,.2]);box(m,p,-8.4,8.4,-4,5.8,y-skirt,y+.35,PALE)
    if(o.year>=1983){box(m,f,-20,14,-24,-10,y-skirt,y+4.4,GREY,[.45,.46,.46]);lit(m,f,[-20,14,-24,-10],y,[[4.4,3.4,2.6,2,1]]);box(m,f,-14,8,-10,-3,y-skirt,y+3.8,PALE,METAL)}
  },
  // Henselmann's round tower for Zeiss of 1972, called a telescope. In 2000 it got a new skin of glass and two more floors, then shops at its foot.
  jentower:(m,_,h,y,o)=>{
    const f=look(o),[x,z]=at(f,.7,-5.4),now=o.year>=2000,r=16.6,n=now?28:26,base=y+8,top=y+h*(now?.885:.84),s=(top-base)/n,glass=now?[.66,.75,.78]:[.36,.42,.46],band=now?[.24,.32,.36]:WHITE
    drum(m,x,z,r,r,y-skirt,base,now?BLUE:PALE,40);for(let i=0;i<n;i++){drum(m,x,z,r-.1,r-.1,base+i*s,base+(i+.52)*s,glass,40);drum(m,x,z,r,r,base+(i+.52)*s,base+(i+1)*s,band,40)}
    drum(m,x,z,r+.1,r+.1,top,top+1.2,band,40);drum(m,x,z,r,0,top+1.2,top+1.25,GREY,40);if(now){drum(m,x,z,11.6,11.6,top+1.2,y+h-2,[.7,.8,.8],32);drum(m,x,z,11.7,0,y+h-2,y+h-1.9,GREY,32);drum(m,x,z,8,8,y+h-2,y+h,GREY,24);drum(m,x,z,8,0,y+h,y+h+.05,GREY,24)}else drum(m,x,z,8,8,top+1.2,y+h,PALE,24)
    lathe(m,x,z,[[1.1,y+h],[1,y+h+6,[.75,.3,.24],LATTICE,6],[.3,y+h+6.2,WHITE],[.2,y+h+15,WHITE]],8)
    if(now){const g=move(f,-.3,0);for(const [a0,a1,b0,b1,v] of [[-34,34,22,40,12],[14,34,-34,24,12],[-34,-18,-30,24,9],[-20,16,-34,-14,8]]){const p=v*.36;box(m,g,a0,a1,b0,b1,y-skirt,y+p,BLUE,GREY);box(m,g,a0,a1,b0,b1,y+p,y+v,[.93,.9,.83],GREY);lit(m,g,[a0,a1,b0,b1],y+p,[[v-p,6.8,3,v-p-1,.5]],BLUE);lit(m,g,[a0,a1,b0,b1],y+p,[[v-p,3.4,1.2,v-p-1,.5]],[.74,.36,.24]);lit(m,g,[a0,a1,b0,b1],y,[[p,5,.35,p,0]],WHITE)}box(m,g,-36,36,20,42,y+13,y+13.6,[.78,.62,.4],METAL)}
    else{box(m,f,-24,24,-22,24,y-skirt,y+4.4,PALE,GREY);lit(m,f,[-24,24,-22,24],y,[[4.4,4,3.4,2.8,.6]])}
  },
  // The works of Carl Zeiss in the town as they grew from 1906 on: blocks of concrete with large windows round narrow yards. Outlines simplified.
  works:(m,_,h,y,o)=>{
    const f=look(o);for(const [a0,a1,b0,b1,n,from,to=2000] of [[62,79,-66,40,6,1906],[62,79,-138,-78,5,1911,1965],[-88,58,28,44,5,1906],[-58,12,-6,9,6,1912],[-50,10,-38,-23,4,1907],[-90,-64,-56,20,5,1926],[-78,14,-64,-48,5,1922],[-58,50,-106,-90,6,1930],[-76,-60,-140,-72,4,1926],[-40,50,-146,-130,5,1935]]){
      if(o.year<from||o.year>=to)continue
      const q=y+n*3.9,s=[a0,a1,b0,b1];box(m,f,...s,y-skirt,q,PALE,GREY);lit(m,f,s,y,rows(n,3.9).map(()=>[3.9,3.7,2.8,2.4,.7]));cornice(m,f,...s,q-.7,.4,.7,WHITE);if(from<1920)hip(m,a1-a0>b1-b0?f:side(f),...(a1-a0>b1-b0?s:[b0,b1,-a1,-a0]),q,4,SLATE,SHINGLES)
    }
    if(o.year>=1912){const [x,z]=at(f,30,2);drum(m,x,z,2,1.3,y,y+46,BRICK,14)}
  },
  // High-rises of the Zeiss works. Building 15 of 1916, a frame of concrete with eleven floors.
  first:(m,_,h,y,o)=>{const f=look(o),q=y+h-4;box(m,f,-11,11,-10,10,y-skirt,q,PALE,GREY);lit(m,f,[-11,11,-10,10],y,rows(10,3.75).map(()=>[3.75,3.6,2.6,2.1,.9]));for(const g of four(f)){const l=g===f||Math.abs(g.ux*f.ux+g.uz*f.uz)>.5?[11,10]:[10,11];for(let i=0;i<7;i++){const a=-l[0]+.35+i*(2*l[0]-.7)/6;box(m,g,a-.35,a+.35,l[1],l[1]+.35,y-1,q-.8,WHITE)}}cornice(m,f,-11,11,-10,10,q-1,.7,1,WHITE);box(m,f,-6,6,-6,6,q,y+h,PALE,GREY);lit(m,f,[-6,6,-6,6],q,[[4,3,1.8,1.8,1]])},
  // Building 36 of 1935: a white tower with windows in pairs, a clock on one side.
  second:(m,_,h,y,o)=>{const f=look(o),q=y+h-6;box(m,f,-10.6,10.6,-11,11,y-skirt,q,WHITE,GREY);lit(m,f,[-10.6,10.6,-11,11],y,rows(15,3.95).map((_,i)=>[3.95,3.55,1.75,i>13?0:2,.9]));cornice(m,f,-10.6,10.6,-11,11,q-.4,.3,.5,PALE);box(m,f,-5,8,-8,8,q,q+3.4,WHITE,GREY);box(m,f,-2,6,-6,3,q+3.4,y+h,WHITE,GREY);const g=side(back(f)),[x,z]=[0,10.7];for(let i=0;i<12;i++){const a=i/6*Math.PI,p=[x+2.6*Math.cos(a),q-6+2.6*Math.sin(a)];pane(m,g,p[0]-.2,p[0]+.2,z+.05,p[1]-.2,p[1]+.2,DARK)}pane(m,g,-.12,.12,z+.05,q-6,q-3.9,DARK);pane(m,g,0,1.5,z+.05,q-6.1,q-5.9,DARK);if(o.year>=1991)pane(m,f,-9,6,11.05,q-1.8,q+.2,[.2,.36,.7])},
  // Building 59 of 1965, dressed in stone and glass in 1996: a long slab with an opening high above and a round bay of glass.
  third:(m,_,h,y,o)=>{
    const f=look(o),now=o.year>=1996,ink=now?[.75,.62,.54]:PALE,q=y+h-3,w=8.6;if(!now){box(m,f,-24,24,-w,w,y-skirt,q,ink,GREY);lit(m,f,[-24,24,-w,w],y,rows(17,3.7).map(()=>[3.7,3,2.3,1.9,.9]));box(m,f,-8,8,-5,5,q,y+h,ink,GREY);return}
    for(const [a0,a1,v0,v1] of [[-24,24,y-skirt,y+h*.5],[-24,-1,y+h*.5,y+h*.78],[12,24,y+h*.5,y+h*.78],[-24,24,y+h*.78,q]]){box(m,f,a0,a1,-w,w,v0,v1,ink,GREY);const u=Math.max(y,v0),n=Math.floor((v1-u)/3.65);lit(m,f,[a0,a1,-w,w],u,rows(n,3.65).map((_,i)=>[3.65,3.2,u===y&&i<3?2.7:1.7,u===y&&i<3?2.8:1.6,u===y&&i<3?.4:1]),BLUE)}
    glazed(m,f,-1,12,-w+1,-w+1.6,y+h*.5,y+h*.78);glazed(m,f,-26,-24,-w+1,w-1,y+14,q-4,2.4);const [x,z]=at(f,24.6,w-1.6);drum(m,x,z,4.4,4.4,y+13,q-1,BLUE,20);for(let i=0;i<13;i++)drum(m,x,z,4.5,4.5,y+16.4+i*3.65,y+16.8+i*3.65,METAL,20);drum(m,x,z,4.4,2.6,y+13,y+11,DARK,20);for(const v of [q-1,q+1])drum(m,x,z,5.6,5.8,v,v+.3,METAL,20);drum(m,x,z,.14,.06,q,y+h+9,[.7,.3,.25],6);for(let i=0;i<8;i++)box(m,f,-20+i*5-.2,-20+i*5+.2,-w,w,q,q+2.6*Math.sin((i+.5)/8*Math.PI),METAL)
  },
  // The house of evolution, 1907 and 1908, with the tree of life in its round gable.
  phyletic:(m,_,h,y,o)=>{const f=look(o),q=body(m,f,-16.6,16.6,-6.4,6.4,y,[[3,WINDOWS,3.6],[7,ARCADE,4]],CREAM,{rise:5.4,roof:TILE,trim:WHITE});rounded(m,f,6,7.4,q-1,2,4.6,CREAM,TILE,7);box(m,f,-6,6,6,7.35,y-skirt,q,CREAM,TILE,ARCADE,4,7,y+3);pane(m,f,-1.6,1.6,7.46,q+2,q+4.8,[.56,.6,.42],LATTICE);for(let i=0;i<3;i++)pane(m,f,-3.6+i*2.5,-1.4+i*2.5,7.42,y+1.4,y+4.6,[.42,.24,.16],ARCADE);box(m,f,-7.4,7.4,7.4,10.4,y-skirt,y+1.3,ROUGH,PALE,ARCADE,3,1.4,y);for(const a of [-11,11]){box(m,f,a-1,a+1,4,6.2,q,q+2.4,WHITE,TILE);const [x,z]=at(f,a*.9,0);lathe(m,x,z,[[.8,q+4],[.8,q+5.8,WHITE],[1.1,q+6,TILE],[0,q+7,TILE]],6)}},
  // School of opticians of 1924, a front of tall white pilasters.
  optical:(m,_,h,y,o)=>{const f=look(o),q=body(m,f,-20.5,20.5,-8,8,y,[[2.4,PLAIN,4.1],[4.4,PLAIN,4.1],[4.4,PLAIN,4.1],[3.8,PLAIN,4.1]],[.8,.76,.69],{rise:5,roof:TILE,trim:WHITE});lit(m,f,[-20.5,20.5,-8,8],y,[[2.4,4.1,2.2,1.4,.7],[4.4,4.1,2.3,2.8,.7],[4.4,4.1,2.3,2.8,.7],[3.8,4.1,2.3,2,.8]]);for(let i=0;i<=10;i++)box(m,f,-20.5+i*4.1-.45,-20.5+i*4.1+.45,8,8.6,y,q-.8,WHITE);pane(m,f,-1.1,1.1,8.7,y,y+3.6,[.4,.2,.14]);lucarnes(m,f,-19,19,6,6.2,q+.3)},
  // Henry van de Velde's temple of 1911 for Ernst Abbe: eight sides, four doors, a dome of glass.
  abbe:(m,_,h,y,o)=>{const f=look(o),{x,z}=f;for(let i=0;i<8;i++){const g=turned(f,i*45),r=5.5;box(m,g,-2.5,-1.4,r-.9,r,y-1,y+h-3,LIME);box(m,g,1.4,2.5,r-.9,r,y-1,y+h-3,LIME);i%2?box(m,g,-1.5,1.5,r-.8,r-.2,y-1,y+h-3,WARM):pane(m,g,-1.4,1.4,r-.5,y,y+h-3.6,[.3,.4,.34],LATTICE);box(m,g,-2.6,2.6,r-1,r+.15,y+h-3.6,y+h-2.4,LIME)}lathe(m,x,z,[[6.2,y+h-2.6],[6,y+h-2.2,LIME],[5,y+h-2,LIME],[3.4,y+h-.6,'glass'],[0,y+h,'glass']],16);drum(m,x,z,7,7,y-skirt,y+.3,PALE,24)},
  // A dome that turns over the telescope, on Schiller's garden. Goethe had the house beside it built as an observatory in 1813.
  observatory:(m,_,h,y,o)=>{const f=look(o);body(m,f,-3,9,-4,3.4,y,[[3.6,WINDOWS,2.6]],CREAM,{rise:o.year<1889?4:0,roof:o.year<1889?TILE:GREY,trim:WHITE});if(o.year<1889)return;const [x,z]=at(f,-6,0);lathe(m,x,z,[[4,y-skirt],[4,y+5,CREAM,WINDOWS,10],[4.3,y+5.3,GREY]],20);dome(m,x,z,3.9,y+5.3,h-5.3,METAL,20)},
  // Friedrich Schiller's house in the garden, 1797 to 1799. The room in the attic was his.
  schiller:(m,_,h,y,o)=>{const f=look(o),q=body(m,f,-5.4,5.4,-3.6,3.6,y,[[3,WINDOWS,2.4],[2.8,WINDOWS,2.4]],[.93,.88,.74],{rise:0,trim:WHITE,over:.3});gable(m,f,-5.4,5.4,-4.2,4.2,q,4.4,TILE,[.93,.88,.74],SHINGLES);lucarnes(m,f,-3.4,3.4,2,3,q+.3,WHITE);chimneys(m,f,[[0,0]],q+2,q+5.4);const g=move(f,9,1);body(m,g,-3,3,-2.2,2.2,y,[[2.6,WINDOWS,2.4]],[.9,.84,.7],{rise:2.2,roof:TILE});box(m,move(f,-10,9),-2.6,2.6,-2.2,2.2,y-1,y+2.6,WHITE,TILE);const t=move(f,-2,9);drum(m,t.x,t.z,1,1,y+.75,y+.9,ROUGH,8);drum(m,t.x,t.z,.4,.4,y,y+.75,ROUGH,6)},
  // The theatre: a hall of 1872, a smooth white front by Walter Gropius in 1922, an open stage since the hall came down in 1987.
  playhouse:(m,_,h,y,o)=>{const f=look(o),now=o.year>=1987,mod=o.year>=1922&&!now,ink=mod?WHITE:now?PALE:CREAM;box(m,f,-20,20,-11,14,y-skirt,y+8.4,ink,METAL,now?PLAIN:WINDOWS,4,4.2,y);if(now)lit(m,f,[-20,20,-11,14],y,[[4.2,5,1.6,2.4,.8],[4.2,5,3,1.4,1.4]]);box(m,f,-10,11,-7,10,y+8.4,y+h,ink,METAL);if(!now){box(m,f,-10,10,14,36,y-skirt,y+9.4,ink,GREY,mod?PLAIN:ARCADE,4,4.6,y);if(mod)lit(m,f,[-10,10,14,36],y,[[4.6,4,2.4,1.6,1.6],[4.6,4,2.4,1.4,1]]);if(!mod)gable(m,side(f),14,36,-10.4,10.4,y+9.4,4,SLATE,ink,SHINGLES);box(m,f,-8,8,36,40,y-skirt,y+5,ink,GREY);lit(m,f,[-8,8,36,40],y,[[5,3.2,2.4,2.8,.4]],PANE,1)}else{const [x,z]=at(f,0,14);drum(m,x,z,5,5,y-skirt,y+6.4,METAL,20,LATTICE,14)}},
  // Library of 2001: a slab of dark stone and a hall of glass under a roof like a wing, over the ruins of the one of 1858.
  library:(m,_,h,y,o)=>{const f=look(o),g=move(f,-17,0);box(m,g,-18,17,-35,36,y-skirt,y+h-4,SMOKE,[.35,.36,.38],WINDOWS,3.4,3.8,y);glazed(m,g,-19,-8,4,37,y+4,y+h-4);box(m,g,-20,19,-37,39,y+h-1.6,y+h-1,METAL,METAL);glazed(m,g,-16,16,-28,27,y+h-4,y+h-1.7);glazed(m,f,0,6,-28,38,y,y+h-6);box(m,f,6,33,-34,20,y-skirt,y+h-8,GREY,[.45,.36,.31],WINDOWS,3.6,3.8,y);glazed(m,f,-6,22,20,39,y,y+7);const q=body(m,f,-11,31,39,49.5,y,rows(2,4,3),YELLOW,{rise:5,roof:TILE});lucarnes(m,move(f,10,44.2),-19,19,6,4,q+.2)},
  // The court building of 1879 with its long wing.
  justice:(m,_,h,y,o)=>{const f=look(o),k={rise:6,roof:TILE,trim:WARM},s=rows(4,4.1,2.8,WINDOWS,ARCADE);body(m,f,-15,15,-11,11,y,s,LIME,k);const g=move(f,8,-44);body(m,g,-7.6,7.6,-34,34,y,s,LIME,k);lucarnes(m,side(move(f,8,-44)),-32,32,9,5.4,y+17,LIME);box(m,f,-5.4,5.4,10,12.2,y-skirt,y+17,LIME,TILE,ARCADE,3.6,4.1,y);pediment(m,side(f),5,12.6,-6,6,y+17,3.4,TILE,LIME,'relief');box(m,move(g,0,-30),-9.4,9.4,-7,7,y-skirt,y+17,LIME,TILE,WINDOWS,2.8,4.1,y)},
  // Station of the Saale Railway, 1874, and that of the line to Weimar and Gera, 1876.
  halt:(m,_,h,y,o)=>{const f=look(o),{l=25,w=7}=o,ink=o.ink||LIME,k={trim:WARM,roof:SLATE};body(m,f,-l,l,-w+1,w-1,y,rows(2,4.4,3,ARCADE),ink,{...k,rise:3.6});for(const e of [-1,1])body(m,f,...(e<0?[-l-.3,-l+9]:[l-9,l+.3]),-w,w,y,rows(3,4,3,WINDOWS,ARCADE),ink,{...k,rise:4.4});box(m,f,-6,6,w-2,w+.4,y-skirt,y+11,ink,SLATE,ARCADE,4,4.4,y);pediment(m,side(f),w-6,w+.8,-6.6,6.6,y+11,2.6,'slate',ink,'plaster');const p=back(f);for(let i=0;i<9;i++)box(m,p,-l+3+i*(2*l-6)/8-.12,-l+3+i*(2*l-6)/8+.12,w+4,w+4.2,y,y+4.2,DARK);box(m,p,-l,l,w-1,w+5,y+4.2,y+4.5,WARM,METAL)},
  // Statue of the elector who founded the university, by Friedrich Drake, 1858; everyone calls him Hanfried.
  hanfried:(m,_,h,y,o)=>{const f=look(o);for(let i=0;i<3;i++)box(m,f,-2.8+i*.5,2.8-i*.5,-2.8+i*.5,2.8-i*.5,y-1,y+.3*(i+1),PALE);box(m,f,-1.2,1.2,-1.2,1.2,y+.9,y+h*.5,ROUGH);cornice(m,f,-1.2,1.2,-1.2,1.2,y+h*.48,.25,.3,WARM);statue(m,f.x,f.z,y+h*.52,h*.48,'bronze',{fine:true})},
  // A block of stone on the hill, set up to recall Napoleon's bivouac.
  boulder:(m,_,h,y,o)=>{const f=look(o);if(o.year<(o.from??1806))return;box(m,f,-.8,.8,-.7,.7,y-.6,y+h*.7,OLDWALL);m.tri(put(f,-.8,.7,y+h*.7),put(f,.8,.7,y+h*.7),put(f,.1,0,y+h),OLDWALL);for(const g of [side(f),back(f),side(back(f))])m.tri(put(g,-.8,.7,y+h*.7),put(g,.8,.7,y+h*.7),put(g,0,0,y+h),OLDWALL);drum(m,f.x,f.z,2.6,2.6,y-1,y+.08,PALE,14)
    // The night of the bivouac: the emperor's tent and the fires of his guard in a square. How they stood is invented.
    if(o.year!==1806)return
    const tent=move(f,-7,-9),v=o.ground(tent.x,tent.z);gable(m,tent,-3.4,3.4,-2.4,2.4,v+1.7,1.7,[.8,.78,.68],[.8,.78,.68],PLAIN);box(m,tent,-3.2,3.2,-2.2,2.2,v-1,v+1.7,[.4,.5,.6])
    for(let i=0;i<72;i++){const e=i%4,u=(Math.floor(i/4)-8.5)*7,g=move(four(f)[e],u,42+(i*7%5)*1.6),w=o.ground(g.x,g.z);drum(m,g.x,g.z,.7,.3,w,w+.35,[.3,.2,.14],6);drum(m,g.x,g.z,.42,0,w+.3,w+1.5,[1,.62,.2],5);for(let k=0;k<3;k++){const a=k*2.1+i;box(m,{...f,x:g.x+1.9*Math.cos(a),z:g.z+1.9*Math.sin(a)},-.22,.22,-.2,.2,w,w+1.1,[.22,.27,.42])}}},
  // Keep of a lost castle on the Hausberg, with its cone of stone.
  keep:(m,_,h,y,o)=>{const [x,z]=o.centre;lathe(m,x,z,[[3.7,y-skirt],[3.4,y+h*.74,OLDWALL,ASHLAR,14],[3.8,y+h*.75,ROUGH],[3.8,y+h*.79,ROUGH],[3.2,y+h*.8,SLATE],[0,y+h,SLATE]],18);const f=look(o);for(const g of four(f))pane(m,g,-.4,.4,3.5,y+h*.62,y+h*.68,DARK);if(o.year>=1868)body(m,move(f,2,23),-7,7,-5,5,y-1,rows(2,3.4),PALE,{rise:5,roof:TILE})},
  // Tower for Bismarck of 1909 after a model of old tombs: a round of rough stone, a ring of piers, eagles.
  bismarck:(m,_,h,y,o)=>{const [x,z]=o.centre;lathe(m,x,z,[[7.2,y-skirt],[7,y+h*.42,ROUGH,ASHLAR,20],[7.4,y+h*.44,WARM],[6.9,y+h*.46,WARM],[5,y+h*.47,WARM],[4.8,y+h*.86,ROUGH,ASHLAR,14],[5.6,y+h*.9,WARM],[5.4,y+h*.96,WARM],[3,y+h*.97,WARM],[2.8,y+h,ROUGH]],24);for(let i=0;i<8;i++){const a=(i+.5)/4*Math.PI,g={x:x+5.7*Math.cos(a),z:z+5.7*Math.sin(a),ux:-Math.sin(a),uz:Math.cos(a)};box(m,g,-.8,.8,-.9,.9,y+h*.45,y+h*.9,ROUGH)}const f=look(o);box(m,f,-1.8,1.8,6,8,y-1,y+4.6,WARM);pane(m,f,-.8,.8,8.05,y,y+3,DARK)},
  // The look-out on the Landgrafen above the town.
  lookout:(m,_,h,y,o)=>{const f=look(o);body(m,move(f,5,-1),-5,6,-5,4,y,rows(1,3.4),PALE,{rise:3,roof:TILE});box(m,f,-2.8,2.8,-2.8,2.8,y-skirt,y+h-5,LIME,'slate',WINDOWS,2.8,4,y);box(m,f,-3.3,3.3,-3.3,3.3,y+h-5.2,y+h-2.8,[.5,.4,.3],SLATE);lit(m,f,[-3.3,3.3,-3.3,3.3],y+h-5.2,[[2.4,2.2,1.5,1.2,.9]]);hip(m,f,-3.9,3.9,-3.9,3.9,y+h-2.8,2.8,SLATE,SHINGLES)},
  // Otto Schott's glass works: long melting halls with ridge vents and tall chimneys, until their site was built anew after 2020.
  glassworks:(m,_,h,y,o)=>{const f=look(o);if(o.year>=2020)return;const n=o.year<1895?2:o.year<1920?4:7,ink=BRICK;for(let i=0;i<n;i++){const c=move(f,-66+i*22,(i%2)*8-4),d=44+(i*5%3)*9;box(m,c,-9.6,9.6,-d,d,y-skirt,y+8,ink,SLATE,ARCADE,5,7,y);gable(m,side(c),-d,d,-10,10,y+8,4.4,SLATE,ink,SHINGLES);box(m,c,-2,2,-d+5,d-5,y+11,y+13.6,SMOKE,SLATE,ARCADE,3,2.4,y+11)}for(const [a,b] of [[-56,30],[-34,-36],[-12,24],[14,-20],[40,36],[56,-10]].slice(0,n<3?1:n-1)){const [x,z]=at(f,a,b);drum(m,x,z,2.1,1.2,y,y+h,ink,14);drum(m,x,z,1.5,1.5,y+h-1,y+h,WARM,14)}},
  // The southern works of Zeiss: a high block round the great workshops, and the dome in which planetariums were tried.
  southworks:(m,_,h,y,o)=>{const f=look(o);box(m,f,-61,61,-45,33,y-skirt,y+h*.62,PALE,GREY);lit(m,f,[-61,61,-45,33],y,rows(4,4).map(()=>[4,3.8,2.8,2.2,.9]));box(m,f,-61,40,33,46,y-skirt,y+h*.8,WHITE,[.5,.33,.28]);lit(m,f,[-61,40,33,46],y,rows(5,3.9).map(()=>[3.9,3.6,2.4,2,.9]));if(o.year>=1937)box(m,move(f,0,-92),-62,62,-45,45,y-skirt,y+h*.5,PALE,[.74,.7,.62]);lit(m,move(f,0,-92),[-62,62,-45,45],y,rows(3,4).map(()=>[4,4,3,2.2,.9]));for(let i=0;i<4;i++)box(m,move(f,0,-92),-52+i*30,-40+i*30,-40,40,y+h*.5,y+h*.6,'glass',GREY)},
  // A dome of concrete for trying planetariums, behind a low front of today.
  testdome:(m,_,h,y,o)=>{const f=look(o),{x,z}=f;lathe(m,x,z,[[13,y-skirt],[13,y+8,WHITE,LATTICE,28],[13.4,y+8.3,METAL]],32);dome(m,x,z,13,y+8.3,h-9,METAL,32);drum(m,x,z,1.6,1.6,y+h-1,y+h,GREY,12);if(o.year>=1995){box(m,f,-18,18,9,16,y-skirt,y+7,WHITE,GREY);pane(m,f,-18,18,16.06,y+3.8,y+5.4,[.2,.27,.6])}},
  // The glass street of the shopping arcade through the old works, 1996.
  arcade:(m,_,h,y,o)=>{const f=look(o),l=o.l,w=o.w,n=10;glazed(m,f,-l,l,-w,w,y,y+h-w*.8,3.4,4);for(let i=0;i<n;i++){const p=j=>{const t=Math.PI*(1-j/n);return [w*Math.cos(t),y+h-w*.8+w*.8*Math.sin(t)]},[b,v]=p(i),[c,u]=p(i+1);m.quad(put(f,l,b,v),put(f,l,c,u),put(f,-l,c,u),put(f,-l,b,v),'glass')}const [x,z]=at(f,-l*.86,0);dome(m,x,z,w*1.6,y+h-w*.6,w,'glass',24)},
  // Walter Gropius's house for the physicist Felix Auerbach, 1924: two white cubes that push into each other.
  cubes:(m,_,h,y,o)=>{const f=look(o);box(m,f,-7,4,-4,5,y-skirt,y+6.4,WHITE,GREY);lit(m,f,[-7,4,-4,5],y,[[3.2,3.6,2,1.4,1],[3.2,3.6,2,1.4,1]]);box(m,f,-1,7,-6,2,y-skirt,y+h,WHITE,GREY);lit(m,f,[-1,7,-6,2],y,[[3.1,4,1.8,1.4,1],[3.1,4,1.8,1.4,1],[3.1,4,1.8,1.2,1]]);box(m,f,-7,-3,-5,5,y+6.4,y+7.2,WHITE,GREY)},
  // Campus of the university, opened in 2025: grey blocks, the highest of fifteen floors.
  campus:(m,_,h,y,o)=>{const f=look(o);box(m,f,-15.6,15.6,-13,13,y-skirt,y+h,[.72,.7,.66],GREY);lit(m,f,[-15.6,15.6,-13,13],y,rows(14,3.4).map((_,i)=>[i?3.4:4.6,2.6,1.5,i?2.4:3.8,i?.6:.3]));box(m,f,-8,8,-7,7,y+h,y+h+3,GREY,GREY)}
}
function pick([x,z]){return {x,z}}
