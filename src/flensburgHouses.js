import {box,gable,hip,put,back,side,ASHLAR,TILES} from './cityModel.js'
import {broken,lucarne,chimney} from './parisHouses.js'
import {roofDetail,shopFront} from './streetLife.js'

// The dwelling houses of Flensburg between 1600 and 1939, for src/cityView.js. Place and outline are those of the houses of today, see
// outlines() in scripts/cityhouses.py; the form follows what was usual for the year and the size of a house:
//   gabled    before about 1770: brick, often under whitewash, a steep roof of pantiles behind a plain or stepped gable
//   merchant  until about 1865: plastered, two or three storeys, a high roof with a gable in the middle of its front
//   store     long and narrow in the yards of the merchants: brick or timber, few windows, hatches one above the other
//   tenement  from about 1865 on: three to five storeys, plaster with a cornice or red brick, a flat roof behind a steep front
//   villa     from about 1885 on: alone in its garden, a roof to all sides
//   low       a cottage of seamen and craftsmen
export const NORDIC=45
const hex=v=>[1,3,5].map(i=>parseInt(v.slice(i,i+2),16)/255),list=text=>text.split(' ').map(hex)
const lime=list('#dcc08a #cfd6d2 #e3bfa6 #efe9dc #e9dfc8 #f1ece2 #e6d3ae #ead9bd #dfe3dc #efe6d6 #e4c9a4 #d9dfe0'),brick=list('#97614f #a06e5a #8a5748 #946557 #a77d69 #7f5347'),town=list('#c9a27a #b9c0b0 #d9b6a0 #e6d6b2 #dccba2 #efe4cc #d8c7ab #e3cfa6 #cfc7b4 #e9dcc4 #d9b98f #c9cfc4')
const tiles=list('#935643 #824c3d #a0634c #8e5a48 #744638 #a86e54 #6c5349 #80604f #ae785c #63493f'),slate=list('#5f6467 #6d6f6f #54595c #777672'),trim=hex('#e4dcc9'),dark=hex('#4a3a2e'),woods=list('#2f4a3c #5a3f30 #3d4b5a #6b3a30 #3b3b38')
const pick=(l,v)=>l[Math.floor(v*97)%l.length],nowhere={quad(){},tri(){},round(){}}

/** What a house is, from its first year and its size. Also for the test. */
export const flensburgKind=({first=1600,h,l,w})=>{
  const long=Math.max(l,w),thin=Math.min(l,w)
  return h<5.2||l*w<34?'low':first<1865&&long>2.1*thin&&thin<10?'store':first<1770?'gabled':first<1865?'merchant':first>=1885&&h<10.6&&l*w<330&&long<22?'villa':h>8.6?'tenement':'merchant'
}

/** Draws a house, with the arguments of house() in src/cityModel.js. */
export function flensburgHouse(m,house,ground,style,near=2,edges,mark){
  if(edges)m=nowhere
  const {x,z,ux,uz,h,tint,shape}=house,whole={x,z,ux,uz,l:house.l,w:house.w},f=whole.w>whole.l?side(whole):whole,{l,w}=f,kind=flensburgKind(house)
  const low_=kind==='low',late=kind==='tenement',store=kind==='store',old=kind==='gabled',villa=kind==='villa',luck=tint*13%1
  const at=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]].map(([a,b])=>{const [px,,pz]=put(f,a*l,b*w,0);return ground(px,pz)}),y=(Math.max(...at)+Math.min(...at))/2,low=Math.min(...at)-1,top=y+h
  const red=late?shape>.66:store?luck<.62:villa?luck<.5:luck<.34,wall=mark||pick(red?brick:late||villa?town:lime,tint),flat=late&&w>6
  const roof=mark||pick(late||luck>.84||villa&&luck>.55?slate:tiles,luck*7%1),storey=h/Math.max(1,Math.round(h/(late?3.45:low_?2.6:store?2.9:3))),bay=late?2.7:store?3.6:2.7,over=near&&!old?.3:0
  const rise=late?Math.min(4.6,Math.max(2,w*.34)):Math.min(old||store?8.4:7,Math.max(1.6,w*(old?.62:.5))),steep=flat?Math.min(2.4,rise*.62):0
  if(edges){
    m=edges;box(m,f,-l/2-.05,l/2+.05,-w/2-.05,w/2+.05,low,y+.5,mark||(red?dark:trim),null)
    roofDetail(m,f,l,w,y,{top,rise,ink:roof,wall,over,luck,ridge:!villa&&!flat&&!old});if(late&&luck<.45||kind==='merchant'&&luck>.6)shopFront(m,f,l,w,y,storey,bay,luck)
    if(low_||store)return
    box(m,f,-l/2-.05,l/2+.05,-w/2-.3,w/2+.3,top-.32,top+.02,trim);if(old)return
    box(m,f,-l/2-.08,l/2+.08,-w/2-.08,w/2+.08,y+storey-.1,y+storey+.12,trim,null)
    if(!late)return
    box(m,f,-l/2-.06,l/2+.06,-w/2-.06,w/2+.06,y+2*storey-.07,y+2*storey+.07,trim,null)
    const n=Math.max(1,Math.round(l/bay)),d=l/n
    for(const g of [f,back(f)]){for(const s of [-1,1])box(m,g,s*(l/2-.35)-.35,s*(l/2-.35)+.35,w/2,w/2+.09,low,top-.32,trim,null,ASHLAR,1,.5)
      for(let i=0;i<n;i++)for(let k=1;k<Math.min(4,h/storey-.5);k++){const a=-l/2+d*(i+.5),q=y+storey*(k+.96);m.quad(put(g,a-.75,w/2+.2,q-.14),put(g,a+.75,w/2+.2,q-.14),put(g,a+.75,w/2+.2,q),put(g,a-.75,w/2+.2,q),trim)}}
    return
  }
  const p=(a,b,q)=>put(f,a*l/2,b*w/2,q),shops=late&&luck<.45||kind==='merchant'&&luck>.6,up=(q,front)=>(q-y)/storey+(shops&&front?0:10)
  const face=(a,b,c,d,long,front)=>m.quad(p(a,b,low),p(c,d,low),p(c,d,top),p(a,b,top),wall,NORDIC,Math.max(1,Math.round(long/bay)),up(top,front),up(low,front),Math.floor(tint*50)*7+(late||villa?512:store?1024:0))
  face(-1,1,1,1,l,true);face(1,-1,-1,-1,l,true);face(1,1,1,-1,w);face(-1,-1,-1,1,w)
  if(villa&&near)hip(m,f,-l/2-.5,l/2+.5,-w/2-.5,w/2+.5,top,rise,roof)
  else if(flat&&near)broken(m,f,l,w,top,steep,rise-steep,roof,wall,over)
  else gable(m,f,-l/2-(old?0:.1),l/2+(old?0:.1),-w/2-over,w/2+over,top,rise,roof,wall,TILES)
  if(!near)return
  // Steps on the gables of the oldest houses, the mark of the towns on the Baltic.
  if(old&&near>1){
    const n=w>7?4:3,stepped=luck<.4
    for(const e of [-1,1]){const a0=e<0?-l/2:l/2-.35,a1=a0+.35
      for(let i=0;i<n;i++){const s=w/2*(1-i/n)*(stepped?1:.98),q=top+rise*i/n;if(stepped)box(m,f,a0,a1,-s,s,q-(i?.2:0),q+rise/n+.45,wall)}
      const g=e<0?side(f):side(back(f)),c=put(f,e*l/2,0,0),k={...g,x:c[0],z:c[2]}
      for(const [a,q] of w>6?[[-w*.17,.12],[w*.17,.12],[0,.5]]:[[0,.18]])for(const s of [1,-1]){const v=put(k,a,.06*s,top+rise*q)
        const t=(u,r)=>[v[0]+k.ux*u,v[1]+r,v[2]+k.uz*u],r=[t(-.4,0),t(.4,0),t(.4,1.15),t(-.4,1.15)];m.quad(...(s>0?r:r.reverse()),dark)}}
  }
  // Hatches with a beam for the rope, one above the other, in the storehouses.
  if(store&&near>1){const a=(luck-.5)*l*.5,n=Math.max(1,Math.round(h/storey));for(const g of [f,back(f)]){const b=w/2+.06;for(let k=0;k<n;k++){const q=y+storey*k+.2;m.quad(put(g,a-.75,b,q),put(g,a+.75,b,q),put(g,a+.75,b,q+2),put(g,a-.75,b,q+2),pick(woods,luck))}box(m,g,a-1,a+1,w/2-2.2,b+.1,top-.3,top+1.9,wall,roof);box(m,g,a-.1,a+.1,w/2,w/2+1.2,top+1.6,top+1.8,dark)}}
  // A gable in the middle of the front.
  if(kind==='merchant'&&near>1&&l>8&&shape>.35){const s=Math.min(2.6,l*.17);for(const g of [f,back(f)]){box(m,g,-s,s,w/2-2.6,w/2+.12,top-.3,top+1.9,wall,null,NORDIC,2,1.9,top-10*1.9);gable(m,side(g),.4,w/2+.3,-s-.25,s+.25,top+1.9,Math.min(rise-2.1,s*.8),roof,wall,TILES)}}
  if(near>1&&steep){const n=Math.max(1,Math.round(l/bay/1.4));for(const g of [f,back(f)])for(let i=0;i<n;i++)lucarne(m,g,((i+.5)/n-.5)*l,w/2-.25,top+.15,1.1,1.05,1.5,wall,roof)}
  if(!store)chimney(m,f,(tint<.5?-1:1)*(villa?l*.2:l/2-1),(luck-.5)*w*.3,low_?.8:1.3,top+rise*.3,top+rise+.6,Math.min(near,low_?1:2))
  if(near>1&&!shops&&!store){const a=(luck-.5)*l*.5,q=(u,v)=>put(f,a+u,w/2+.05,v);m.quad(q(-.55,y-.3),q(.55,y-.3),q(.55,y+2.1),q(-.55,y+2.1),pick(woods,luck))}
}

/** The fronts of the north as the graphics card draws them: a part of the pattern in src/cityView.js, with its names. Bays from 512 on belong to
    houses after 1865, with mouldings; those from 1024 on to storehouses, whose few windows have shutters.
    Other cities add one of FRONT to the bays: the stone, plaster, brick and tiles of their own houses. */
export const FRONT={stone:3*512,old:4*512,rich:5*512,framed:6*512,tiled:7*512}
export const northernFronts=`else if(kind==45){
          float sort_=floor(p.x/512.);cell.x=mod(cell.x,512.);
          bool rich_=sort_==1.||sort_==3.||sort_==5.,store_=sort_==2.,framed_=sort_>5.5;
          float luck=chance(cell+.5),own=chance(vec2(floor(cell.x/7.),11.)),yard=step(9.5,cell.y),shop=step(cell.y,.5)*up,first_=step(.5,cell.y)*step(cell.y,1.5);
          bool bricks=sort_>2.5?sort_!=3.&&paint.g<paint.r*.46:paint.r>paint.b*2.1;
          float fine=clamp(1.7-20.*max(wide.x,wide.y),0.,1.);
          vec3 white_=vec3(.8,.78,.7),wall_=paint*(bricks?1.:.95+.1*grain(p*vec2(1.7,2.3)));
          if(bricks){wall_*=brickCourse(p*vec2(10.,38.),wide*vec2(10.,38.),-.3);wall_*=.9+.2*grain(p*vec2(.7,1.1)+own*9.);}
          // Blocks of sandstone with thin joints, and rain that has run down them.
          if(sort_==3.){vec2 b=vec2(p.x*2.4,p.y*6.);b.x+=.5*step(.5,fract(floor(b.y)*.5));float close_=clamp(1.5-3.*max(wide.x*2.4,wide.y*6.),0.,1.);wall_*=1.+close_*(.1*(chance(floor(b))-.5)-.1*max(step(.95,fract(b.x)),step(.92,fract(b.y))));}
          // Glazed tiles, in a pattern of four that changes from house to house.
          if(sort_==7.&&own>.3){vec2 t=p*vec2(9.,11.),q_=abs(fract(t)-.5);float close_=clamp(1.4-2.5*max(wide.x*9.,wide.y*11.),0.,1.),flower=own<.55?step(abs(length(q_)-.3),.07):own<.8?step(q_.x+q_.y,.3)+step(.84,q_.x+q_.y):step(abs(q_.x-q_.y),.07);
            vec3 glaze=own<.5?vec3(.12,.22,.42):own<.7?vec3(.14,.3,.2):own<.85?vec3(.5,.3,.07):vec3(.3,.13,.1);wall_=mix(wall_,mix(vec3(.72,.71,.64),glaze,mix(.3,min(1.,flower),close_)),(1.-shop)*.85);}
          // A foot of fieldstone or dark paint.
          wall_=mix(wall_,bricks?paint*.5:mix(vec3(.16,.15,.14),paint*.55,step(.5,own)),shop*step(p.y,.13));
          float half_=store_?.12:rich_?.18:.19,low=store_?.3:framed_&&cell.y<2.5?.07:rich_?.2:.25,high=store_?.62:rich_?.82:.79;
          // The head of a window in brick is a low arch of standing stones, in rich plaster a cornice on small brackets.
          float bow=bricks?.05*(1.-c.x*c.x/(half_*half_)):0.,round_=WITHIN(c.x,half_+.03)*BAND(c.y,high,high+bow+.085);
          if(bricks)wall_=mix(wall_,paint*mix(1.25,.8+.6*step(.4,fract(c.x*26.)),fine),round_);
          else if(rich_){
            float hood_=WITHIN(c.x,half_+.085)*BAND(c.y,high+.05,high+.095),peak_=first_*step(high+.09,c.y)*step(c.y,high+.09+.07*(1.-abs(c.x)/(half_+.085)));
            wall_=mix(wall_,paint*.72,WITHIN(c.x,half_+.085)*BAND(c.y,high+.015,high+.05));
            wall_=mix(wall_,min(paint*1.3+.05,vec3(.9)),max(max(hood_,peak_),WITHIN(c.x,half_+.05)*BAND(c.y,low-.02,high+.03)));
            // Deep joints at street level, pilasters between the bays above.
            wall_*=1.-.26*shop*step(.86,fract(p.y*6.))*clamp(1.6-14.*wide.y,0.,1.);
          }
          wall_=mix(wall_,min(paint*1.2+.04,vec3(.88))*mix(1.,.9,step(c.y,low-.045)),WITHIN(c.x,half_+.06)*BAND(c.y,low-.07,low-.02)*(1.-shop));
          // Frames: broad and of pale stone in Lisbon, a flat band of plaster on the old houses of other cities.
          if(!bricks&&(framed_||sort_==4.&&own>.3))wall_=mix(wall_,framed_?vec3(.72,.68,.58):min(paint*1.28+.05,vec3(.9)),WITHIN(c.x,half_+(framed_?.055:.04))*BAND(c.y,low-.03,high+(framed_?.07:.045)));
          float hole=WITHIN(c.x,half_)*BAND(c.y,low,high+bow);
          // White wood: an outer frame, a post, a bar across, and small panes in the lower wings of old houses.
          vec2 s=c+lean*.16;float in_=step(abs(s.x),half_)*step(low,s.y)*step(s.y,high+bow);
          float cross_=low+(high-low)*.66,frame_=max(step(half_-.032,abs(s.x)),max(step(s.y,low+.03),step(high+bow-.03,s.y)));
          float bar=max(max(step(abs(s.x),.017),step(abs(s.y-cross_),.016)),rich_?0.:max(step(.9,fract((s.y-low)/(cross_-low)*2.))*step(s.y,cross_),step(abs(abs(s.x)-half_*.52),.007))*fine);
          // Curtains hang to both sides, a plant or a lace blind stands below, the sky lies on the glass.
          float drape=step(half_*(.95-.55*luck),abs(s.x)+.25*max(0.,cross_-s.y)*.2)*step(.3,luck),lace=step(s.y,low+(high-low)*.36)*step(.62,chance(cell+8.));
          vec3 glass=mix(vec3(.022,.028,.034),vec3(.17,.22,.27),.75*smoothstep(low,high,s.y)*step(.35,chance(cell+2.))+.12);
          glass=mix(glass,vec3(.5,.48,.42)*(.8+.2*sin(s.x*190.)*fine),max(drape,lace)*.75);
          vec3 wood=own<.55?white_:own<.75?vec3(.13,.2,.15):own<.9?vec3(.3,.13,.08):vec3(.14,.19,.26);
          vec3 opening=mix(mix(glass,wood,mix(.22,1.,fine)*max(frame_,bar)),wall_*(s.y<low?.95:s.x<0.?.7:.45),1.-in_);
          opening*=1.-.45*BAND(c.y,high+bow-.045,high+bow+.01);
          vec3 near_=mix(wall_,opening,hole*(store_?step(.25,luck):1.));
          near_*=1.-.2*WITHIN(c.x,half_+.04)*BAND(c.y,low-.1,low-.07)*(1.-shop);
          // Shutters on storehouses and on some of the old houses.
          float shut=store_?step(.25,luck):(rich_||framed_||bricks&&own<.4?0.:step(own,.34))*step(.5,cell.y);
          near_=mix(near_,(store_?vec3(.2,.1,.06):vec3(.1,.17,.13))*(1.15-.3*step(.5,fract(c.y*24.))*fine),shut*WITHIN(abs(c.x)-half_-.065,.055)*BAND(c.y,low,high));
          // Street level: a door with a light above it and steps, or a shop between posts of painted wood.
          if(shop>.5&&!store_&&yard<.5){
            float door=step(luck,.3),trade=step(.42,own)*(1.-door);
            vec3 timber=own<.5?vec3(.05,.14,.1):own<.62?vec3(.28,.07,.05):own<.74?vec3(.07,.11,.2):own<.87?vec3(.2,.11,.06):vec3(.32,.28,.2);
            float way=WITHIN(c.x,.19)*BAND(c.y,-1.,.8),case_=WITHIN(c.x,.235)*BAND(c.y,-1.,.85);
            vec3 leaf=timber*(1.25-.45*max(step(abs(c.x),.008),step(abs(abs(abs(c.x)-.095)-.055),.006)*step(.12,c.y)*step(c.y,.58))*fine);
            leaf=mix(leaf,vec3(.04,.05,.06),step(.66,c.y)*step(c.y,.77)*step(abs(c.x),.165)*(1.-step(.9,fract(atan(c.y-.64,c.x)*2.2))*fine));
            vec3 entry=mix(mix(wall_,white_,case_),leaf,way);entry=mix(entry,vec3(.4,.39,.37),WITHIN(c.x,.27)*step(c.y,.09));
            // The pane of the shop with goods behind it, its board with pale letters above.
            float pane_=WITHIN(c.x,.43)*BAND(c.y,.25,.72),board=WITHIN(c.x,.5)*BAND(c.y,.75,.9);
            vec3 goods=mix(vec3(.035,.033,.03),mix(vec3(.45,.28,.14),vec3(.3,.36,.3),chance(floor(vec2(c.x*13.,3.))+cell)),step(c.y,.32+.14*chance(floor(vec2(c.x*13.,1.))+cell))*.6);
            goods=mix(goods,vec3(.2,.25,.29),.35*smoothstep(.35,.72,c.y));
            vec3 front_=mix(timber*1.15,goods,pane_*(1.-step(.94,fract(c.x*3.3+.5))));
            front_=mix(front_,mix(timber*.7,vec3(.72,.6,.32),step(abs(c.y-.825),.03)*step(.42,chance(floor(vec2(p.x*17.,2.))))*step(abs(c.x),.36)*fine),board);
            front_*=1.-.4*BAND(c.y,.7,.75);
            near_=mix(near_,entry,door*case_+door*WITHIN(c.x,.27)*step(c.y,.09)*(1.-case_));near_=mix(near_,front_,trade*step(c.y,.9));
            GLOW(max(trade*pane_*.9,door*way*step(.66,c.y)),1.);
          }
          // Bands between the storeys, rain below the sills.
          near_*=(1.+.1*BAND(c.y,.955,1.1)-.17*BAND(c.y,.925,.955)*up*(store_?0.:1.))*base_*(1.-.1*WITHIN(c.x,half_)*BAND(c.y,-.1,low)*(1.-shop));
          paint=mix(paint*(rich_?.9:.86),near_,far);
          GLOW(hole*in_*(1.-.8*max(frame_,bar)*fine)*(1.-shop)*(store_?0.:1.),1.);
          WASH(p.y);
        }`
