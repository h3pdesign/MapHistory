import {arc,EARTH,frame,GLASS,IRON,LEAVES,PAVING,PLAIN,PLASTER,rect,SLATE,within,WOOD} from './kit.js'
import {drum,face,mason,side} from './facade.js'
import {props} from './props.js'

// Lyngvig Fyr, the lighthouse north of Hvide Sande. Level 0 is the top of its dune, 19 m above the sea, and its axis is the middle of
// the map. Places of houses and ways from OpenStreetMap (ODbL), heights and details from about 40 photographs, scaled by the published
// height of 38 m. x to the east, z to the south.
const SEA=-18.6,YARD=-13,DOOR=65,INNER=1.85
const TOP=[16.7,-11.2],FOOT=[31.7,-31.1]
const COURT=[[61,-68],[86,-43],[60,-28],[40,-39]],PARKING=[[110,-34.4],[154.7,-23],[153.3,-38.6],[135.8,-87],[124,-89.6],[113.6,-49]]
/** Ways: width, then their points. */
const WAYS=[
  [2.2,[31.7,-31.1],[36.2,-36.8],[38.2,-39.5],[44.8,-48.9],[60.6,-70.2],[76.1,-85.4]],[1.8,[38.2,-39.5],[54.7,-35.3],[93.2,-31.9],[95.4,-34.3]],
  [1.5,[16.7,-11.2],[11,-5.3],[5,-3.4]],[1.3,[11,-5.3],[3.7,-6.8],[-.4,-6.8],[-4.4,-5.2],[-6.9,-2.9],[-7.3,1.3],[-5.3,5.1],[-1.5,6],[3.3,4],[8.2,2.5],[10.4,-.8],[11,-5.3]],
  [5.5,[95.4,-34.3],[108.6,-30.9],[152,-19.4],[172.8,-13.9],[230.8,1.5],[359.7,35.1],[600,87]],
  [1.4,[44.8,-48.9],[32.1,-54.7],[-23.4,-58.6],[-60,-41.5],[-81.5,-24.9],[-97.1,-16.3],[-116.5,-6.5],[-143.8,15.8],[-184,29.5],[-233,55.2],[-251.5,51.8],[-294,59.2]],
  [1.2,[-23.4,-58.6],[-15.1,-73.6],[-13.8,-81.6],[-2.7,-108],[5.6,-145],[10.2,-192],[14.8,-213]],[1.1,[-97.1,-14.6],[-97.6,4],[-101,20],[-131.5,39.7],[-144,51],[-148.8,71.8],[-162,85],[-178,111]]
]
/** The dwarf pines and shrubs planted around the yard. */
const WOOD_=[[9,-138],[-11,-74],[-8,-60],[-9,-50],[-21,-25],[-16.7,-10.3],[-9,-9.5],[-1,-11.5],[14,-11],[36,-2],[41.5,8.6],[66,25],[106,35.4],[113,26],[115,13.7],[112,10.5],[95.5,5.4],[94,.5],[97,-29.5],[66,-32.4],[61,-30.6],[51,-18],[31,-38.5],[45,-82.4],[69.5,-109],[83,-136],[17,-150.7]]
/** The holiday houses of Nørre Lyngvig: x, z, bearing of the ridge, length, width. */
const HOUSES='-82,632,132,8,5 -74,827,165,9,4 -54,765,139,9,6 -53,742,25,8,5 -50,614,116,9,4 -45,756,146,9,6 -32,639,143,9,4 -27,618,43,8,6 -16,594,124,8,6 -11,712,138,9,6 -10,744,41,8,4 -9,764,140,8,5 15,803,102,8,6 22,905,5,8,7 27,810,128,8,5 57,780,111,9,9 57,822,133,9,6 88,709,19,15,5 88,765,2,17,7 107,766,92,16,16 113,165,46,9,9 114,730,111,9,8 123,631,132,8,6 160,716,110,8,6 163,860,136,8,6 172,708,19,10,4 197,718,103,9,5 205,793,107,8,4 209,837,61,9,5 218,598,124,8,5 218,678,65,9,6 221,731,85,20,8 250,654,125,8,5 255,738,124,8,6 265,864,108,9,4 269,827,132,8,6 275,845,52,8,5 288,835,137,9,6 299,696,62,8,6 300,852,126,8,6 301,675,60,9,8 301,882,16,10,4 305,739,61,8,6 307,669,144,9,6 344,694,47,11,7 345,756,50,8,6 367,684,48,9,6 381,729,47,8,5 381,871,92,13,8 388,840,97,28,17 390,661,1,8,5 436,624,52,8,5 483,-188,1,12,10 488,870,88,11,8 490,-219,92,17,10 491,-158,1,18,16 493,-329,4,23,12 495,-256,93,12,9 495,-133,113,21,16 496,-293,94,13,11 496,626,173,8,8 502,-244,3,12,5 507,-224,93,9,7 509,-419,92,11,8 510,-388,93,13,11 511,637,132,9,6 513,-365,93,14,7 514,-449,171,17,17 516,-489,94,15,14 520,-594,2,12,11 522,-624,2,14,10 523,-540,1,16,10 528,-259,94,14,9 531,-287,8,21,19 532,-658,1,14,11 532,-594,2,8,6 534,-323,1,14,9 535,-218,2,16,14 535,-148,94,14,11 535,-112,116,20,14 538,-726,93,8,6 540,-745,4,15,7 544,-186,93,14,9 547,-492,6,16,7 549,-107,26,12,7 551,-537,1,17,12 553,-438,93,8,4 554,-359,2,15,14 556,-447,93,21,14 557,-419,94,17,13 558,-593,104,12,5 559,-388,93,12,12 561,-584,103,14,11 563,-619,2,12,8 564,-667,1,12,9 564,-252,95,12,11 566,-396,92,8,5 566,-281,1,13,11 568,-708,1,12,9 569,-326,1,11,8 570,-748,1,12,12 571,-123,95,14,10 573,-148,94,14,13 579,-489,94,11,9 579,-93,93,14,12 580,-211,93,14,14 583,-544,95,9,5 585,-184,95,14,14 588,-708,5,11,4 589,-534,1,13,9 589,-358,95,17,12 594,-700,1,14,10 595,-667,102,14,11 595,-586,95,12,9 595,-252,93,14,12 596,-280,1,10,7 597,-742,3,13,7 597,-419,95,16,8 599,-323,1,11,7 602,-446,1,13,11 606,-323,6,9,4 611,-490,14,21,10 617,-617,1,12,11 619,-523,10,18,7 623,-704,1,16,13 623,-666,94,17,10 623,-250,93,10,8 625,-68,94,14,14 626,-183,1,14,11 627,-743,1,13,12 627,-280,2,14,9 628,812,33,9,5 629,-581,93,15,13 629,-145,94,17,11 632,-108,1,16,13 633,-320,96,14,12 636,-355,94,16,11 636,-211,93,16,13 638,-442,94,25,11 638,-383,1,17,14 639,-416,92,16,9 642,-736,2,8,5 644,-490,95,14,10 646,-535,88,11,8 648,-614,91,13,11 651,-568,3,8,4 652,-738,1,14,10 657,-245,94,13,12 658,-662,93,12,9 659,-611,3,11,6 660,-287,92,15,8 663,-704,2,13,10 663,-48,118,22,12 663,742,7,8,8 665,-576,1,13,8 665,-319,93,12,12 665,-113,93,12,11 665,805,126,8,6 667,-491,1,8,5 670,-436,5,14,7 670,-142,95,16,11 670,-79,3,15,13 672,-387,1,13,8 674,-358,1,13,10 676,-487,4,16,7 676,741,7,8,8 677,-520,3,22,16 678,-740,1,13,13 681,-244,3,17,9 682,-657,1,13,10 682,-209,93,17,13 683,-175,5,21,11 685,-699,2,12,8 686,-737,2,8,5 686,777,118,8,7 688,-279,1,16,14 688,741,7,8,8 691,589,13,21,8 694,-490,0,13,10 694,-317,94,13,9 695,-610,92,15,14 695,-569,6,18,8 697,-210,5,11,5 699,598,13,11,5 700,-446,92,11,5 700,749,7,8,8 702,828,46,12,5 703,-737,1,12,8 703,-528,94,12,11 705,-428,179,24,11 706,535,90,12,11 706,833,46,12,7 707,-354,1,16,12 708,500,103,15,7 710,-82,117,18,12 711,-391,2,13,10 711,-54,98,25,15 712,-662,94,13,9 713,-23,94,16,13 713,745,7,8,8 715,282,98,14,10 716,-702,1,12,10 717,-117,93,8,4 720,377,94,13,11 721,420,101,13,12 722,-240,4,15,7 722,-106,1,13,9 723,-578,92,17,10 723,-311,0,11,7 723,-135,1,16,13 726,-274,96,11,10 728,-529,3,10,4 728,910,8,19,9 730,-392,5,8,4 730,608,93,21,20 732,-483,1,15,10 732,-175,2,14,14 734,-351,2,16,14 737,-528,93,11,10 738,-609,94,15,11 738,-205,96,12,11 741,-732,1,15,10 741,-389,1,12,8 742,893,98,32,20 743,-656,1,15,12 743,-41,94,13,6 744,844,25,17,6 746,723,7,8,8 748,472,96,16,13 749,-696,2,19,11 749,-390,1,10,9 749,678,121,11,8 750,539,103,16,9 751,-472,4,28,10 753,-433,1,15,11 753,-96,94,14,9 754,-564,1,15,14 754,-312,4,13,12 755,-5,118,18,16 757,-239,94,18,8 757,722,7,8,8 760,-530,95,8,5 760,-70,94,12,6 762,-132,1,13,11 762,859,174,8,8 763,797,88,8,4 764,3,24,12,7 765,-606,94,18,13 767,-721,94,11,9 767,-520,1,14,12 769,-265,93,20,14 769,367,116,13,8 771,408,113,22,11 771,811,133,8,5 772,834,136,8,5 773,-693,1,13,8 773,-174,93,13,8 773,587,91,15,8 776,-654,1,14,12 776,-423,93,19,14 777,-569,1,14,10 777,-196,1,16,15 779,-478,1,17,10 779,-385,97,17,9 780,-351,95,12,10 781,549,103,16,9 783,-227,1,18,13 783,-170,3,8,4 784,901,137,11,6 804,467,87,29,15 807,-638,1,8,5 808,-603,96,16,13 808,309,71,11,6 809,761,133,8,6 812,-733,91,15,12 813,-663,180,13,10 814,-645,91,11,6 815,-519,95,12,10 816,-562,1,13,12 817,-636,91,17,12 817,-432,1,16,14 818,-694,1,9,7 821,-717,94,13,8 822,-456,2,13,11 822,-309,94,25,13 822,25,89,11,10 823,-233,1,14,10 825,-260,1,13,8 825,-23,93,11,9 825,361,88,18,10 826,-348,1,12,10 826,-125,2,17,17 826,-51,96,13,7 826,6,90,11,7 827,-194,94,13,12 827,422,102,21,9 827,720,33,9,4 828,-386,93,14,9 828,542,99,15,14 829,-281,94,14,10 829,-97,2,8,8 833,-485,102,16,10 834,-73,2,17,12 835,-168,96,17,8 837,733,34,10,6 840,-602,95,16,13 841,-563,1,13,13 842,-692,89,12,10 843,-651,91,12,10 843,-511,94,13,8 843,721,33,24,12 845,-727,84,18,13 848,644,45,17,9 849,586,106,17,9 855,444,110,16,8 856,116,104,22,18 856,661,120,14,9 857,513,93,17,16 858,652,29,13,6 860,583,16,9,4 861,359,91,11,9 863,-308,180,14,12 865,-393,1,17,11 867,425,94,30,15 870,-343,2,13,10 872,716,6,9,8 873,735,15,23,10 874,-453,2,14,11 874,-270,92,18,14 875,8,10,11,4 876,-227,1,14,9 876,39,104,13,8 877,-430,92,14,8 880,-308,0,8,5 882,-193,2,11,8 882,707,6,18,14 885,1,105,17,8 886,-640,4,16,7 886,-541,88,12,11 886,-148,84,13,12 887,-508,96,13,7 888,600,112,13,9 888,694,18,14,7 889,-387,1,9,8 890,-678,94,19,12 890,616,7,16,16 891,-528,92,9,4 895,-644,3,8,4 899,-73,4,13,12 899,20,14,10,4 902,322,88,11,10 902,573,110,11,9 903,-727,95,21,18 903,-473,1,12,10 905,-106,95,18,12'
const smooth=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t
const chance=(i,j)=>{const v=Math.sin(i*127.1+j*311.7)*43758.5453;return v-Math.floor(v)},soft=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),a=smooth(0,1,x-i),b=smooth(0,1,z-j);return mix(mix(chance(i,j),chance(i+1,j),a),mix(chance(i,j+1),chance(i+1,j+1),a),b)}
function nearest(path,x,z){
  let best=[1e9,0]
  for(let i=1;i<path.length;i++){const [a,b]=[path[i-1],path[i]],u=b[0]-a[0],v=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*u+(z-a[1])*v)/(u*u+v*v))),d=Math.hypot(x-a[0]-u*t,z-a[1]-v*t);if(d<best[0])best=[d,t]}
  return best
}
const rim=ring=>[...ring,ring[0]],away=(ring,x,z)=>within(ring,x,z)?0:nearest(rim(ring),x,z)[0]
const FLAT=[[56,-78],[63,-100],[92,-96],[108,-64],[124,-93],[138,-91],[160,-38],[160,-14],[92,-24],[60,-22],[34,-36]]
export function land(x,z,natural){
  if(natural<-18.4&&x<-250)return Math.max(-30,-18.9-(-300-x)*.03)
  const R=Math.hypot(x,z);if(R>1100)return natural
  // The height model has a point every 30 m, so the small dunes between are made up. The woods stand in it with their tops.
  const dunes=smooth(30,90,R)*(1-smooth(35,110,x))*smooth(-330,-270,x),bumps=(soft(x/34,z/27)*7+soft(x/13,z/11)*3.2-5)*dunes
  let y=natural+bumps;if(within(WOOD_,x,z))y=Math.min(y,mix(y,y-2.6,smooth(30,60,R)))
  // The dune of the lighthouse: a level top that runs out to the east, where the sheds stand.
  const d=Math.hypot(x-Math.max(0,Math.min(17,x)),z*1.05);if(d<46)y=mix(-Math.max(0,d-9)*.38,y,smooth(16,46,d))
  y=mix(YARD,y,smooth(0,16,away(FLAT,x,z)))
  const [s,t]=nearest([TOP,FOOT],x,z);if(s<5.5)y=mix(mix(-.35,YARD,t),y,smooth(1.6,5.5,s))
  return y
}

export function build(k,ground){
  const {person,tree,banner}=props(k,ground),{roll}=k,u=k.using,WHITE='#eeebe3',TRIM='#f3f0e9',RED='#8e2f2a',IRONS='#363b3a',m=mason(k,{stone:WHITE,trim:TRIM,roof:'#3f4246'}),{block,arch,loose}=m
  const named=(name,text,draw)=>u({item:{name,text}},draw),p3=(f,v,y,o=0)=>{const [x,z]=f.at(v,o);return [x,y,z]},R=(a,b)=>a+(b-a)*roll()
  const ring=(r,n=48)=>arc(0,0,r,0,360,n),hoop=(r,y0,y1,out,o={})=>k.band(ring(r),0,k.lengthOf(ring(r)),-.06,out,y0,y1,o),around=(r,y,b)=>[Math.sin(b/57.2958)*r,y,-Math.cos(b/57.2958)*r]
  /** A window in the round wall at a bearing: frame and bars, a hood over its arch and a sill. */
  const shaft=y=>3.08-.6*(y-4.9)/23.5
  function window_(b,y,{w=.74,h=1.3,r=shaft(y+h/2)}={}){
    const f=side(0,0,r,b,w+1),c=f.long/2,low=y+h-w*.32
    loose(RED,WOOD,()=>{for(const s of [-1,1])block(f,c+s*(w/2-.04)-.05,c+s*(w/2-.04)+.05,y,low+.05,-.1,-.24);block(f,c-w/2,c+w/2,y,y+.1,-.1,-.24);block(f,c-.03,c+.03,y,y+h-.08,-.13,-.24);for(const t of [.36,.7])block(f,c-w/2,c+w/2,y+h*t-.03,y+h*t+.03,-.13,-.24)})
    loose(TRIM,PLAIN,()=>{arch(f,c,low,low,w/2+.12,.13,.1,10);block(f,c-w/2-.12,c+w/2+.12,y-.14,y,.12)})
    return [b,y,'round',w,h,.34,'pane']
  }

  named(['Tower','Turm'],['Brick, plastered and painted white. The inside wall is upright, the outside leans in, so the wall grows thinner towards the top. 159 steps lead to the gallery.','Ziegel, verputzt und weiß gestrichen. Innen steht die Wand senkrecht, außen neigt sie sich, also wird sie nach oben dünner. 159 Stufen führen zur Galerie.'],()=>{
    const hole=ring(INNER,36),white=draw=>u({ink:WHITE,kind:PLASTER},draw)
    u({ink:'#c9c6bd',kind:PLAIN},()=>k.solid(ring(4.05),-1.2,.42,{out:.12}))
    const cols=[[65,[12.7,20.1,26.4]],[185,[7.1,14.7,22.2,26.3]],[305,[11.6,18.9]]],flats=cols.map(([b])=>[b,1.12])
    white(()=>{
      k.solid(ring(3.42),.4,1.32,{holes:[hole]})
      const high=[185,1.42,'round',.86,2.2,.4,'pane'];k.solid(drum(0,0,3.3,[[185,1.3]],48),1.3,3.72,{holes:[hole],openings:[high]})
      k.solid(ring(3.3),3.7,4.12,{holes:[hole]});k.solid(ring(3.08),4.1,4.92,{out:.26,holes:[hole]})
      k.solid(drum(0,0,2.48,flats,48),4.9,28.4,{out:.6,holes:[hole],openings:cols.flatMap(([b,all])=>all.map(y=>window_(b,y)))})
      const small=[22,112,142,262,352];k.solid(drum(0,0,2.46,small.map(b=>[b,.8]),48),28.38,29.75,{holes:[hole],openings:small.map(b=>[b,28.78,'rect',.42,.56,.3,'pane'])})
      k.solid(ring(3.02),29.73,31.45,{out:-.5,holes:[hole]})
      window_(185,1.42,{w:.86,h:2.2,r:3.3})
      loose(RED,WOOD,()=>{for(const b of small){const f=side(0,0,2.46,b,.42);block(f,0,.42,28.78,28.84,-.12,-.22);block(f,.18,.24,28.78,29.34,-.12,-.22)}})
      // Raised fields between the small windows of the frieze.
      loose(TRIM,PLAIN,()=>{for(let i=0;i<24;i++){const b=7+i*15;if(!small.some(s=>Math.abs((s-b+540)%360-180)<9))block(side(0,0,2.45,b,.4),0,.4,28.68,29.42,.06)}})
    })
    loose(TRIM,PLAIN,()=>{hoop(3.42,1.28,1.36,.04);hoop(3.3,3.62,3.76,.1);hoop(3.3,3.76,3.94,.22);hoop(3.3,3.94,4.06,.3);hoop(3.3,4.06,4.14,.18);hoop(3.08,4.88,4.98,.05);hoop(2.48,28.36,28.54,.1);hoop(2.46,29.56,29.74,.1);for(const [y,r,o] of [[30.15,2.6,.12],[30.75,2.78,.12],[31.2,2.92,.16]])hoop(r,y,y+.14,o)})
    // Joints of the plaster, drawn to look like blocks of stone.
    loose('#cbc8bf',PLAIN,()=>{for(let j=0;j<=5;j++){const y=1.36+j*.452;if(j)for(let i=0;i<48;i++){const b=(i+.5)*7.5,near=a=>Math.abs((b-a+540)%360-180);if(near(DOOR)>33&&near(185)>11){const f=side(0,0,3.293,b,.434);block(f,0,.434,y-.018,y+.018,.012)}}if(j<5)for(let i=0;i<18;i++){const b=i*20+(j%2)*10,near=a=>Math.abs((b-a+540)%360-180);if(near(DOOR)>34&&near(185)>12){const f=side(0,0,3.295,b,.036);block(f,0,.036,y,y+.452,.012)}}}})
    // The rain pipe from the gallery to the ground.
    loose('#39403d',IRON,()=>{const b=8,P=[[3.12,31.5],[2.66,29.6],[2.58,28],[3.16,5],[3.42,4.4],[3.72,4.1],[3.62,3.5],[3.52,.5]].map(([r,y])=>around(r,y,b));for(let i=1;i<P.length;i++)k.beam(P[i-1],P[i],.12);for(let y=7;y<28;y+=3)k.beam(around(shaft(y)-.05,y,b),around(shaft(y)+.16,y,b),.2,.06)})
  })

  named(['Entrance','Eingang'],['Above the door stand the monogram of King Frederik VIII and the year 1906. He had come to the throne in January of that year.','Über der Tür stehen das Monogramm König Frederiks VIII. und die Jahreszahl 1906. Er hatte im Januar dieses Jahres den Thron bestiegen.'],()=>{
    const f=side(0,0,3.78,DOOR,3.5),c=1.75,g=f.frame(c,-.42),half=[[1.75,3.9],[1.62,4.02],[1.4,4.16],[1.2,4.4],[1.08,4.7]],top=Array.from({length:11},(_,i)=>[Math.cos(i/10*Math.PI)*1.02,4.72+Math.sin(i/10*Math.PI)*.86])
    const hat=[...half,...top.slice(1,-1),...half.map(([a,y])=>[-a,y]).reverse()],door=[[-.66,.8],[.66,.8],...Array.from({length:9},(_,i)=>[Math.cos(i/8*Math.PI)*.66,2.62+Math.sin(i/8*Math.PI)*.52])]
    u({ink:WHITE,kind:PLASTER,loose:true},()=>k.plate(g,[[-1.75,.42],[1.75,.42],...hat],[door],.84))
    loose(TRIM,PLAIN,()=>{for(let i=1;i<hat.length;i++)k.beam(p3(f,c+hat[i-1][0],hat[i-1][1],-.32),p3(f,c+hat[i][0],hat[i][1],-.32),.92,.15);for(const s of [-1,1])block(f,c+s*1.5-.36,c+s*1.5+.36,3.72,3.94,.16,-.6);for(let i=3;i<door.length;i++)k.beam(p3(f,c+door[i-1][0]*1.12,(door[i-1][1]-2.62)*1.15+2.62,.03),p3(f,c+door[i][0]*1.12,(door[i][1]-2.62)*1.15+2.62,.03),.16,.18);for(const s of [-1,1])block(f,c+s*.76-.09,c+s*.76+.09,.8,2.62,.08)})
    // Door with four panels under a fanlight.
    loose('#1f3a33',WOOD,()=>{block(f,c-.66,c+.66,.8,2.56,-.22,-.3);block(f,c-.66,c+.66,2.52,2.64,-.16,-.3);for(const a of [-.42,-.14,.14,.42])k.beam(p3(f,c+a*.4,2.62,-.2),p3(f,c+a*1.15,3.06-Math.abs(a)*.3,-.2),.05)})
    loose('#2c5046',WOOD,()=>{for(const s of [-1,1])for(const [a,b] of [[.92,1.55],[1.7,2.42]])block(f,c+s*.33-.23,c+s*.33+.23,a,b,-.19)});loose('#363e45',GLASS,()=>k.polygon(door.slice(2).map(([a,y])=>p3(f,c+a,y,-.24))));loose('#b89a4c',IRON,()=>block(f,c+.04,c+.1,1.6,1.75,-.12,-.2))
    // Monogram and year in iron.
    const ink=(list,w=.065)=>loose('#6e2622',IRON,()=>{for(const line of list)for(let i=1;i<line.length;i++)k.beam(p3(f,c+line[i-1][0],line[i-1][1],.03),p3(f,c+line[i][0],line[i][1],.03),.06,w)})
    const curl=(x,y,r,a,b,n=7)=>Array.from({length:n+1},(_,i)=>{const t=(a+(b-a)*i/n)/57.2958;return [x+Math.cos(t)*r,y+Math.sin(t)*r]})
    ink([[[-.06,4.94],[-.12,4.55],[-.2,4.4]],curl(-.3,4.44,.11,-20,-260),[[-.26,4.9],[-.1,4.95],[.24,4.92]],[[-.1,4.73],[.12,4.74]],curl(.12,4.83,.11,90,-90),[[.12,4.72],[.2,4.5],[.32,4.38]],curl(.34,4.47,.1,-90,150),[[-.24,5.02],[.24,5.02]],[[-.24,5.02],[-.3,5.2],[-.15,5.12],[0,5.24],[.15,5.12],[.3,5.2],[.24,5.02]],[[0,5.24],[0,5.36]],[[-.06,5.31],[.06,5.31]]])
    ink([[[-.13,4.38],[-.09,4.24],[-.05,4.38]],[[0,4.38],[0,4.24]],[[.06,4.38],[.06,4.24]],[[.12,4.38],[.12,4.24]]],.035)
    const o=(x,y0,y1,w=.075)=>[[x-w,y0],[x+w,y0],[x+w,y1],[x-w,y1],[x-w,y0]];ink([[[-.42,3.98],[-.36,4.03],[-.36,3.72]],[[-.08,3.87],[-.2,3.87],[-.2,4.03],[-.08,4.03],[-.08,3.78],[-.18,3.72]],o(.13,3.72,4.03),[[.44,4.03],[.32,3.95],[.32,3.72],[.45,3.72],[.45,3.88],[.32,3.88]]],.05)
    // Wooden landing and steps before the door.
    loose('#8b7a63',WOOD,()=>{block(f,c-1.5,c+1.5,.62,.76,2.6,.02);for(const a of [-1.4,1.4])for(const q of [.5,2.45])block(f,c+a-.07,c+a+.07,-.3,1.75,q,q-.14);for(const a of [-1.4,1.4])for(const y of [1.2,1.7])k.beam(p3(f,c+a,y,.4),p3(f,c+a,y,2.45),.1);for(let i=0;i<4;i++)block(f,c-1.1,c+1.1,.44-i*.17,.52-i*.17,2.92+i*.32,2.58+i*.32)})
  })

  named(['Gallery','Galerie'],['The view reaches the lighthouses of Blåvandshuk to the south and Bovbjerg to the north on clear days.','Bei klarer Sicht reicht der Blick bis zu den Leuchttürmen Blåvandshuk im Süden und Bovbjerg im Norden.'],()=>{
    u({ink:IRONS,kind:IRON},()=>k.solid(ring(3.22),31.43,31.72,{top:['#565b59',PLAIN]}));u({ink:'#2f3433',kind:IRON,loose:'roof'},()=>{hoop(3.2,31.36,31.76,.08)
      for(const [y,t] of [[31.86,.05],[32.36,.04],[32.9,.07]])for(let i=0;i<40;i++)k.beam(around(3.16,y,i*9),around(3.16,y,i*9+9),t)
      for(let i=0;i<120;i++)if(i%10)k.beam(around(3.16,31.72,i*3),around(3.16,32.52,i*3),.025)
      for(let i=0;i<12;i++){k.beam(around(3.16,31.7,i*30),around(3.16,33.02,i*30),.075);k.cone(...[0,2].map(j=>around(3.16,0,i*30)[j]),.06,.02,33,33.12,6);k.beam(around(3.16,31.74,i*30+15),around(2.4,31.74,i*30+15),.05)}})
    // Antennas on the south-east and the small lamp that took over the service at sea.
    loose('#8d9293',IRON,()=>{for(const [y,l] of [[29.9,1.1],[31.9,1.5]]){k.beam(around(2.6,y,150),around(3.3+l,y,150),.06);for(const e of [.5,1])for(const b of [-1,1]){const a=around(3.3+l*e,y,150);k.beam([a[0],y-.55,a[2]],[a[0],y+.55,a[2]],.045);void b}}})
    const lamp=around(3.35,0,20);loose('#a4a9aa',IRON,()=>{k.beam(around(3.1,32.8,20),around(3.4,33.2,20),.07);k.cone(lamp[0],lamp[2],.05,.05,32.3,33.3,8);for(let i=0;i<=4;i++)k.cone(lamp[0],lamp[2],.17,.17,33.3+i*.14,33.34+i*.14,14)});loose('#dfe9ea',GLASS,()=>k.cone(lamp[0],lamp[2],.14,.14,33.32,33.86,14))
  })

  const FOCUS=34.1
  named(['Lantern and lens','Laterne und Linse'],['Barbier, Bénard & Turenne of Paris built the lens. It turns once in 20 seconds and shows a white flash every 5 seconds, 53 metres above the sea. A clockwork drove it, wound by hand every four hours.','Die Linse bauten Barbier, Bénard & Turenne in Paris. Sie dreht sich in 20 Sekunden einmal und zeigt alle 5 Sekunden einen weißen Blitz, 53 Meter über dem Meer. Ein Uhrwerk trieb sie an, das alle vier Stunden von Hand aufgezogen wurde.'],()=>{
    u({ink:'#3f4443',kind:IRON},()=>k.solid(ring(1.62,40),31.7,32.72,{out:.1}));loose('#6f7472',PLAIN,()=>k.solid(ring(2,40),31.71,31.95,{out:.35}))
    const N=10,r=1.6,post=i=>i*360/N+18
    u({ink:RED,kind:IRON,loose:'roof'},()=>{for(const [y,o] of [[32.7,.09],[34,.04],[35.08,.08]])k.band(ring(r,40),0,k.lengthOf(ring(r,40)),-.08,o,y,y+.1);for(let i=0;i<N;i++)k.beam(around(r,32.75,post(i)),around(r,35.15,post(i)),.075,.09)})
    loose('#e6e5de',PLAIN,()=>{for(let i=0;i<N;i++){k.beam(around(r-.08,32.75,post(i)),around(r-.08,35.12,post(i)),.05);const a=post(i),b=36;for(const [p,q] of [[[a,34.72],[a+b*.32,35.1]],[[a+b,34.72],[a+b*.68,35.1]],[[a,33.15],[a+b*.32,32.78]],[[a+b,33.15],[a+b*.68,32.78]]])k.beam(around(r-.07,p[1],p[0]),around(r-.07*2.2,q[1],q[0]),.04)}})
    u({ink:'#a8322c',kind:IRON,loose:'roof'},()=>{k.cone(0,0,1.62,1.92,35.1,35.2,40);k.cone(0,0,1.92,1.9,35.2,35.3,40);k.cone(0,0,1.9,.66,35.3,36,40);for(let i=0;i<N;i++)k.beam(around(1.9,35.32,post(i)),around(.64,36.03,post(i)),.05,.04);k.cone(0,0,.6,.56,35.95,36.75,24);k.cone(0,0,.68,.68,36.05,36.14,24);k.cone(0,0,.66,.66,36.68,36.78,24);k.cone(0,0,.66,.22,36.78,37.05,24)
      for(let i=0;i<8;i++){const P=[[.5,36.8],[.52,37.2],[.42,37.6],[.2,37.86],[.06,37.95]].map(([a,y])=>around(a,y,i*45));for(let j=1;j<P.length;j++)k.beam(P[j-1],P[j],.045)}k.band(ring(.5,24),0,k.lengthOf(ring(.5,24)),-.03,.03,37.25,37.3);k.cone(0,0,.07,.14,37.86,37.96,10);k.cone(0,0,.14,.05,37.96,38.08,10)});loose('#4a4d4c',IRON,()=>k.cone(0,0,.03,.012,38,39.5,6))
    loose('#cfcdc4',PLAIN,()=>k.cone(0,0,1.5,.6,35.12,35.5,30,{over:false}))
    // Turning lens of four panels, each with rings around a bull's eye and prisms above and below.
    loose('#3a5a4c',IRON,()=>{k.cone(0,0,.5,.42,32,32.75,20);k.cone(0,0,.95,.95,32.72,32.86,28);k.cone(0,0,.5,.14,35.02,35.2,16)})
    for(let q=0;q<4;q++){const f=side(0,0,.78,q*90+30,1.4),c=.7,at=(a,y,o)=>p3(f,c+a,y,o)
      u({ink:'#b9cfc4',kind:GLASS,loose:'roof'},()=>{k.cone(...[0,2].map(i=>around(.5,0,q*90+30)[i]),.12,.12,FOCUS-.12,FOCUS+.12,10);k.polygon(Array.from({length:24},(_,i)=>at(Math.cos(i/24*6.2832)*.66,FOCUS+Math.sin(i/24*6.2832)*.66,0)))
        for(let j=0;j<7;j++)for(const s of [-1,1]){const y=FOCUS+s*(.72+j*.085),w=.68-j*.052,o=-.02-j*.062;if(y>32.95&&y<35.05)k.beam(at(-w,y,o),at(w,y,o),.07,.055)}})
      loose('#dcebe3',GLASS,()=>{for(const t of [.14,.24,.33,.41,.48,.55,.62])for(let i=0;i<20;i++){const a=i/20*6.2832,b=(i+1)/20*6.2832;k.beam(at(Math.cos(a)*t,FOCUS+Math.sin(a)*t,.03),at(Math.cos(b)*t,FOCUS+Math.sin(b)*t,.03),.03,.045)}})
      loose('#8f8350',IRON,()=>{for(const s of [-1,1]){k.beam(at(s*.7,32.86,-.02),at(s*.7,34.7,-.02),.05);k.beam(at(s*.7,34.7,-.02),at(s*.36,35.05,-.42),.05)}})}
  })

  named(['Stairs inside','Treppe im Turm'],['The spiral stair leaves an open shaft in the middle. The weight of the clockwork sank through it. Steps and shaft are drawn after the published number of steps, their form is estimated.','Die Wendeltreppe lässt in der Mitte einen offenen Schacht. Durch ihn sank das Gewicht des Uhrwerks. Treppe und Schacht folgen der veröffentlichten Zahl der Stufen, ihre Form ist geschätzt.'],()=>{
    const N=159,y0=.42,y1=31.4,e=(y1-y0)/N,step=14.6
    u({ink:'#5c6361',kind:IRON},()=>{for(let i=0;i<N;i++){const a=DOOR+200+i*step,y=y0+(i+1)*e;if(y>31)break;k.solid([[.72,a],[INNER+.02,a],[INNER+.02,a+step+1],[.72,a+step+1]].map(([r,b])=>{const q=around(r,0,b);return [q[0],q[2]]}),y-.07,y)}})
    loose('#7a4a34',WOOD,()=>{for(let i=0;i<N-3;i++){const a=DOOR+200+i*step,y=y0+(i+1)*e+.92;k.beam(around(.74,y,a),around(.74,y+e,a+step),.05)}});loose('#3d4341',IRON,()=>{for(let i=0;i<N-3;i+=2){const a=DOOR+200+i*step,y=y0+(i+1)*e;k.beam(around(.74,y,a),around(.74,y+.92,a),.03)}k.beam([0,31.4,0],[0,13,0],.03);k.cone(0,0,.17,.17,12,13,14)})
  })

  // Houses. wall [ink, kind], roof [ink, kind], heights above the ground y.
  const house=(x,z,turn,l,w,y,h,rise,wall,roof,{over=.35,gable=wall}={})=>{const f=frame(x,z,turn);u({ink:wall[0],kind:wall[1]},()=>k.solid(rect(f,l,w),y-.8,y+h));u({ink:roof[0],kind:roof[1]},()=>k.roof(f,l,w,y+h-.02,rise,{over,gable:{ink:gable[0],kind:gable[1]}}));const c=rect(f,l,w);return [face(c[0],c[3]),face(c[3],c[2]),face(c[2],c[1]),face(c[1],c[0])].map(q=>{const n=q.at(q.long/2,.5);return Math.hypot(n[0]-x,n[1]-z)<Math.hypot(...[0,1].map(i=>q.at(q.long/2)[i]-[x,z][i]))?face(q.at(q.long),q.at(0)):q})}
  const sash=(f,v,y,w,h,ink,panes=2,back='#363e45')=>{loose(back,GLASS,()=>k.quad(p3(f,v-w/2,y,.02),p3(f,v+w/2,y,.02),p3(f,v+w/2,y+h,.02),p3(f,v-w/2,y+h,.02)));loose(ink,WOOD,()=>{for(const s of [-1,1])block(f,v+s*w/2-.05,v+s*w/2+.05,y-.05,y+h+.05,.05);for(const q of [y,y+h])block(f,v-w/2-.05,v+w/2+.05,q-.05,q+.05,.05);for(let i=1;i<panes;i++)block(f,v-w/2+w*i/panes-.03,v-w/2+w*i/panes+.03,y,y+h,.045);block(f,v-w/2,v+w/2,y+h*.62-.025,y+h*.62+.025,.045)})}
  const plank=(f,h,ink)=>loose(ink,WOOD,()=>{for(let v=.3;v<f.long;v+=.45)block(f,v-.02,v+.02,-.3+ground(...f.at(f.long/2)),h,.03)})
  named(['Keeper’s house','Haus des Leuchtturmwärters'],['Three men served the light and lived here with their families, each in a flat of his own. Today it holds a café, a shop and an exhibition.','Drei Männer versahen den Dienst und wohnten hier mit ihren Familien, jeder in einer eigenen Wohnung. Heute sind hier Café, Laden und Ausstellung.'],()=>{
    const G='#3d574d',S=['#4b4f52',SLATE],[a,b,c,d]=house(78.1,-75.7,45,32.7,9.8,YARD,3.1,5.2,['#f1efe8',PLASTER],S,{over:.45})
    for(const f of [a,b,c,d]){const L=f.long;loose('#4d5150',PLAIN,()=>block(f,0,L,YARD-.3,YARD+.35,.04));if(L>20)for(let i=0;i<9;i++)i===4?(loose(G,WOOD,()=>block(f,L/2-.5,L/2+.5,YARD+.1,YARD+2.2,.04)),sash(f,L/2,YARD+2.3,.9,.4,G)):sash(f,L*(i+.5)/9,YARD+.95,1.25,1.4,G)
      else{sash(f,L*.32,YARD+.95,1.5,1.4,G,3);loose(G,WOOD,()=>block(f,L*.62-.5,L*.62+.5,YARD+.1,YARD+2.3,.04));for(const v of [.36,.62])sash(f,L*v,YARD+4,.95,1.3,G);loose(G,WOOD,()=>{const q=(v,y)=>p3(f,v,y,.05);k.polygon([q(L/2-1.7,YARD+6.45),q(L/2+1.7,YARD+6.45),q(L/2,YARD+8.2)]);const o=(v,y)=>p3(f,v,y,.42);k.beam(o(-.5,YARD+2.65),o(L/2,YARD+8.4),.1,.28);k.beam(o(L+.5,YARD+2.65),o(L/2,YARD+8.4),.1,.28)})}}
    const g=frame(78.1,-75.7,45),put=(l,w)=>[78.1+l*g.ux-w*g.uz,-75.7+l*g.uz+w*g.ux]
    loose('#8a5a48',PLAIN,()=>{for(const [l,n] of [[-9,.9],[-1,2.4],[8,1.6]]){const q=frame(...put(l,0),45);k.solid(rect(q,n,.8),YARD+7,YARD+9.4);k.solid(rect(q,n+.14,.94),YARD+9.1,YARD+9.28)}})
    // Skylights.
    loose('#8fa5b3',GLASS,()=>{const t=5.2/4.9;for(const s of [-1,1])for(let i=0;i<8;i++){const l=-13+i*3.6,q=(a,w)=>{const [x,z]=put(l+a,s*w);return [x,YARD+3.1+(4.9-w)*t+.3,z]},v=[q(-.45,3.1),q(.45,3.1),q(.45,2.1),q(-.45,2.1)];k.quad(...s>0?v.reverse():v);k.quad(...[...v].reverse())}})
    const [e,f2,g2,h2]=house(67,-86,46,21.7,6.5,YARD,2.7,1.9,['#efece4',PLASTER],['#4a4d50',PLAIN]);for(const f of [e,f2,g2,h2])if(f.long>10)for(let i=0;i<5;i++)sash(f,f.long*(i+.5)/5,YARD+1,1.1,1.1,G);else sash(f,f.long*.45,YARD+1,.7,1,G)
  })
  named(['Red sheds','Rote Schuppen'],['The wooden shed beside the tower is red like the cottage below the dune. From here watch was also kept over the beach in storms.','Der Holzschuppen neben dem Turm ist rot wie das Häuschen unter der Düne. Bei Sturm hielt man hier oben auch Ausschau über den Strand.'],()=>{
    const wood=['#8c3430',WOOD],black=['#3b3c3e',PLAIN];const a=house(19.1,1.3,64,5.8,3.4,ground(19.1,1.3),2.3,1.25,wood,black);a.forEach(f=>{plank(f,ground(19.1,1.3)+2.2,'#7a2b28')});house(15.6,5.5,92,3.7,3.2,ground(15.6,5.5),1.9,.7,wood,black);sash(a[0],1.7,ground(19.1,1.3)+.9,.9,.8,'#efece4')
    const y=ground(91.3,48),b=house(91.3,48,59,13.8,6.2,y,2.45,1.55,wood,['#5d5e5c',SLATE],{over:.45});b.forEach(f=>{plank(f,y+2.4,'#7a2b28');if(f.long>10){for(const v of [.2,.82])sash(f,f.long*v,y+.9,1.5,1.25,'#f1eee6',3);loose('#eceae3',WOOD,()=>block(f,f.long*.5-.45,f.long*.5+.45,y,y+2.05,.05))}else sash(f,f.long*.5,y+.9,1.2,1.1,'#f1eee6',2)});loose('#77706a',PLAIN,()=>k.solid(rect(frame(91.3,48,59),1.1,.8),y+3,y+4.9))
    const y2=ground(83.2,50.7);house(83.2,50.7,147,7,3.4,y2,2.1,.9,wood,black).forEach(f=>{if(f.long<5)sash(f,f.long/2,y2+.9,1.6,.8,'#f1eee6',3)})
    const kiosk=house(105.5,-42.1,14,7.9,3.6,YARD,2.4,1.5,wood,black,{over:.5});kiosk.forEach(f=>plank(f,YARD+2.3,'#7a2b28'))
    const tar=['#3a3b3c',WOOD];house(48.3,-33.3,98,13,4.3,YARD,2.2,1.5,tar,['#6a6d6f',PLAIN])
    // Open shelter where the way to the steps begins.
    const roofed=frame(35.9,-35.9,34);loose('#3a3b3c',WOOD,()=>{for(const [x,z] of rect(roofed,7,3.4))k.beam([x,YARD-.3,z],[x,YARD+2.3,z],.16);k.roof(roofed,7.6,3.9,YARD+2.3,1.1,{over:.15,gable:{ink:'#3a3b3c',kind:WOOD}})})
  })
  named(['Steps up the dune','Treppe auf die Düne'],['69 steps lead from the yard to the foot of the tower.','69 Stufen führen vom Hof zum Fuß des Turms.'],()=>{
    const f=face(FOOT,TOP),n=69,up=i=>mix(YARD+.1,-.1,i/n);loose('#8f8474',WOOD,()=>{for(let i=0;i<n;i++)block(f,f.long*i/n,f.long*(i+1)/n+.05,up(i+1)-.07,up(i+1),.85,-.85);for(const s of [-1,1])k.beam(p3(f,0,YARD-.1,s*.85),p3(f,f.long,-.3,s*.85),.08,.3)})
    loose('#d9d5cb',WOOD,()=>{for(const s of [-1,1]){k.beam(p3(f,0,YARD+1.1,s*.92),p3(f,f.long,.9,s*.92),.09,.12);for(let i=0;i<=12;i++)k.beam(p3(f,f.long*i/12,mix(YARD,-.1,i/12)-.4,s*.92),p3(f,f.long*i/12,mix(YARD,-.1,i/12)+1,s*.92),.09)}})
  })

  // Yard, ways, road and car park.
  const sheet=(ink,ringed,y,kind=EARTH)=>loose(ink,kind,()=>k.lid(ringed,y)),strip=([w,...P],ink,lift=.1)=>loose(ink,EARTH,()=>{
    const Q=[];for(let i=1;i<P.length;i++){const l=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]),n=Math.ceil(l/1.6);for(let j=i>1?1:0;j<=n;j++)Q.push([mix(P[i-1][0],P[i][0],j/n),mix(P[i-1][1],P[i][1],j/n)])}
    const E=Q.map((q,i)=>{const a=Q[Math.max(0,i-1)],b=Q[Math.min(Q.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,s=[(b[1]-a[1])/l*w/2,-(b[0]-a[0])/l*w/2],o=t=>{const x=q[0]+s[0]*t,z=q[1]+s[1]*t;return [x,ground(x,z)+lift,z]};return [o(1),o(-1)]})
    for(let i=1;i<E.length;i++)k.quad(E[i-1][1],E[i][1],E[i][0],E[i-1][0])})
  sheet('#c2a67e',COURT,YARD+.08);sheet('#b9ad99',PARKING,YARD+.06);sheet('#bdb9ae',[[56.5,-73.5],[63,-80],[91,-49],[86,-43]],YARD+.1,PAVING)
  WAYS.forEach((w,i)=>strip(w,i===4?'#8f8e8a':i<2?'#bfbab0':i<4?'#b8aa93':'#c9b793',i>3?.16:.12))
  sheet('#b5a68d',arc(0,0,6.2,0,360,40),.1)
  const kg=frame(78.1,-75.7,45),out=(l,w)=>[78.1+l*kg.ux-w*kg.uz,-75.7+l*kg.uz+w*kg.ux];sheet('#d6c7a6',[[-15,6],[13,6],[15,11],[9,17],[-2,20],[-13,17]].map(p=>out(...p)),YARD+.07)
  banner(88.5,-61,YARD,{h:11,wide:2.6,high:1.9,ink:'#b3222b',mark:'cross'})
  const cars=['#2d3a4c','#c9ccce','#8d2f2a','#e4e4e1','#4a4e52','#53687d'];for(let i=0;i<26;i++){const t=i<14?i/14:(i-14)/12,[a,b]=i<14?[[118,-28],[150,-26]]:[[118,-52],[128,-84]],x=mix(a[0],b[0],t),z=mix(a[1],b[1],t),f=frame(x,z,i<14?165:75);if(roll()<.15)continue;loose(cars[i%6],PLAIN,()=>{k.solid(rect(f,4.3,1.75),YARD+.35,YARD+.95);k.solid(rect(f,4.1,1.7),YARD+.9,YARD+1)});loose('#2b3238',GLASS,()=>k.solid(rect(f,2.1,1.45),YARD+.98,YARD+1.5,{out:.25}))}

  // Pines, wild roses, marram grass, and the holiday houses towards the fjord.
  const near=(x,z,d)=>WAYS.some(([w,...P])=>nearest(P,x,z)[0]<d+w/2),built=(x,z)=>Math.hypot(x-78,z+76)<21||Math.hypot(x-67,z+86)<13||away(COURT,x,z)<2.5||away(PARKING,x,z)<2||Math.hypot(x-19,z-1)<6||Math.hypot(x-90,z-49)<11||Math.hypot(x-105,z+42)<7||Math.hypot(x-48,z+33)<9||Math.hypot(x-36,z+36)<6||nearest([TOP,FOOT],x,z)[0]<2.6
  for(let i=0,n=0;i<4000&&n<430;i++){const x=R(-22,116),z=R(-150,36);if(!within(WOOD_,x,z)||built(x,z)||near(x,z,1.6)||Math.hypot(x,z)<17)continue;const low=Math.hypot(x,z)<30;tree(x,z,{h:low?R(1.2,2.4):R(3,6.5),kind:low||n%4===0?'bush':n%3?'fir':'spruce',ink:['#4b5539','#454f37','#5a5f40','#646747'][n%4]});n++}
  for(let i=0;i<90;i++){const a=roll()*6.2832,d=R(9.5,21),x=Math.cos(a)*d+7,z=Math.sin(a)*d;if(built(x,z)||near(x,z,1.2)||x<0&&z>-4)continue;tree(x,z,{h:R(.9,1.7),kind:'bush',ink:['#5d6a40','#68703f','#525f38'][i%3]})}
  const blade=(x,z,h,ink)=>{const y=ground(x,z)-.05;loose(ink,LEAVES,()=>{for(let i=0;i<5;i++){const a=roll()*6.2832,c=Math.cos(a)*.035,s=Math.sin(a)*.035,l=h*R(.7,1.2),t=[x+R(-.4,.4)*h,y+l,z+R(-.4,.4)*h],p=[x-c+R(-.2,.2),y,z-s],q=[p[0]+2*c,y,p[2]+2*s],uv=[[0,0],[1,0],[0,1]];k.tri(p,q,t,uv);k.tri(q,p,t,uv)}})}
  for(let i=0;i<9000;i++){const a=roll()*6.2832,d=8+roll()**1.5*150,x=Math.cos(a)*d,z=Math.sin(a)*d;if(d>28&&within(WOOD_,x,z)||built(x,z)||near(x,z,.4)||within(FLAT,x,z))continue;blade(x,z,R(.45,1),['#9aa062','#b3a86c','#879256','#c0b27a'][i%4])}
  const roofs=[['#a5523c',1],['#4b4e52',1],['#5d5f61',1],['#8a4a3a',1],['#79756c',1]],walls=['#8c3a34','#e6e2d8','#57483c','#c7a25d','#3f4347']
  HOUSES.split(' ').forEach((s,i)=>{const [x,z,t,l,w]=s.split(',').map(Number),f=frame(x,z,t),c=rect(f,l,w),y=ground(x,z),q=(p,h)=>[p[0],y+h,p[1]],e=[-l/2,l/2].map(a=>[x+a*f.ux,z+a*f.uz]),H=2.4,T=H+w*.42
    loose(walls[(i*7)%5],PLAIN,()=>{const C=k.quad;for(let j=0;j<4;j++){const a=c[j],b=c[(j+1)%4];C(q(b,-.6),q(a,-.6),q(a,H),q(b,H))}k.tri(q(c[3],H),q(c[0],H),q(e[0],T),[[0,0],[1,0],[0,1]]);k.tri(q(c[1],H),q(c[2],H),q(e[1],T),[[0,0],[1,0],[0,1]])})
    loose(roofs[(i*3)%5][0],PLAIN,()=>{k.quad(q(c[1],H),q(c[0],H),q(e[0],T),q(e[1],T));k.quad(q(c[3],H),q(c[2],H),q(e[1],T),q(e[0],T))})})
  // Visitors.
  const coats=['#3f5a78','#a44b3c','#d9d4c7','#54603f','#33383f','#c08a3a'];for(const [x,z] of [[7.4,-5.6],[8.6,-4.4],[-6.8,-1],[12,-7],[24,-20.6],[58,-52],[66,-46],[72,-52],[63,-60],[84,-45],[90,-34],[40,-43],[100,-33],[-40,-51],[-62,-40],[-120,-3]]){const on=nearest([TOP,FOOT],x,z);person(x,z,roll()*360,{y:on[0]<1?mix(-.1,YARD+.1,on[1])+.1:ground(x,z)+.1,coat:coats[Math.floor(roll()*6)]})}
  for(const b of [40,75,100,235,290])person(...[0,2].map(i=>around(2.75,0,b)[i]),b,{y:31.72,coat:coats[Math.floor(roll()*6)]})
}

export const castle={
  id:'lyngvig',name:['Lyngvig Lighthouse','Leuchtturm Lyngvig Fyr'],place:['Hvide Sande, Denmark','Hvide Sande, Dänemark'],spot:[8.10364,56.04972],zero:19,dem:'lyngvig',usual:2026,seed:41,reach:190,sea:{y:SEA,ink:'#3d6a80'},
  soil:{uGrass:'#7f8555',uDry:'#b5a572',uSoil:'#705b45',uRock:'#d8c9a5',uTree:'#4a5a3a',uFields:0},sun:[205,38],air:['#5f9fda','#dde7ee'],haze:.00011,
  stages:[[2026,['Today','Heute'],['The lighthouse as it stands, with the keeper’s house, the sheds and the woods that were planted for shelter.','Der Leuchtturm, wie er heute steht, mit dem Haus der Wärter, den Schuppen und dem Gehölz, das als Windschutz dient.']]],
  home:[[4,15,-2],108,6,82],cover:[[6,14,0],100,5,84],mini:{view:[[0,18.5,0],140,10,82],foot:-.5},
  sights:[
    [['Entrance','Eingang'],[2.6,3.4,-1.4],62,4,13],[['Lantern and lens','Laterne und Linse'],[0,34,0],140,3,11],[['Gallery and view to the sea','Galerie mit Blick aufs Meer'],[0,33.5,0],88,14,24],[['Keeper’s house','Haus des Leuchtturmwärters'],[66,-10,-66],222,24,62],
    [['Steps up the dune','Treppe auf die Düne'],[17,1,-13],40,4,46],[['From the dunes','Aus den Dünen'],[0,11,0],262,2,92],[['From the beach','Vom Strand'],[-60,6,0],268,3,330],[['Holiday houses and fjord','Ferienhäuser und Fjord'],[60,0,0],262,14,190],[['From above','Von oben'],[20,2,-18],215,48,150]
  ],
  cuts:[[['Through the tower','Durch den Turm'],[.423,.906],0,[[0,17,0],155,4,58]]],
  story:[
    ['In 1903 the Norwegian steamer Avona ran aground on this coast. All 24 men on board died in one night. Norway asked Denmark for a light on the dark stretch between Blåvandshuk and Bovbjerg. Work began in 1905, and the lamp was lit on 3 November 1906. The architect was Aage V. Petersen.','1903 strandete der norwegische Dampfer Avona an dieser Küste. Alle 24 Mann an Bord starben in einer Nacht. Norwegen bat Dänemark um ein Leuchtfeuer für den dunklen Abschnitt zwischen Blåvandshuk und Bovbjerg. 1905 begann der Bau, und am 3. November 1906 brannte die Lampe. Architekt war Aage V. Petersen.'],
    ['Ships brought the building material across the fjord to a harbour made for it. At first the lamp burnt acetylene from a small gas works beside the tower, from 1920 kerosene, later electricity took over. In the Second World War the occupiers planned to blow the tower up, but it did not happen.','Das Baumaterial kam über den Fjord zu einem eigens angelegten Hafen. Zuerst brannte die Lampe mit Azetylen aus einem kleinen Gaswerk am Turm, ab 1920 mit Petroleum, später mit Strom. Im Zweiten Weltkrieg wollten die Besatzer den Turm sprengen, doch dazu kam es nicht.'],
    ['Around 2000 a fixed lamp replaced the turning light. People from the area fought for the old one, and since 23 December 2013 its beams have swept over the dunes again.','Um 2000 ersetzte eine feststehende Lampe das drehende Licht. Die Menschen der Gegend kämpften um das alte, und seit dem 23. Dezember 2013 ziehen seine Strahlen wieder über die Dünen.']
  ],
  themes:[],
  about:['Height of the tower and of the light, and the number of steps, are published. Widths, windows and ornament were read by scale from about 40 photographs, with an expected error of a few decimetres. Houses, ways and woods stand where OpenStreetMap has them; the back walls of the houses, the form of the spiral stair, the small dunes and each tree are estimated. The glass of the lantern is left out so that the lens can be seen.','Die Höhe des Turms und des Lichts und die Zahl der Stufen sind veröffentlicht. Breiten, Fenster und Schmuck wurden im Maßstab aus etwa 40 Fotografien abgelesen, der erwartete Fehler beträgt wenige Dezimeter. Häuser, Wege und Gehölz stehen, wo OpenStreetMap sie zeigt; die Rückseiten der Häuser, die Form der Wendeltreppe, die kleinen Dünen und jeder Baum sind geschätzt. Das Glas der Laterne fehlt, damit die Linse zu sehen ist.'],
  sources:[['Ringkøbing Fjord Museums','https://ringkobingfjordmuseer.dk/en/museer/lyngvig-fyr/om-lyngvig-fyr/'],['lex.dk: Lyngvig Fyr','https://lex.dk/Lyngvig_Fyr'],['Visit Vesterhavet','https://www.visitvesterhavet.com/northsea/our-cities/lyngvig-fyr-lighthouse'],['OpenStreetMap','https://www.openstreetmap.org/copyright'],['Copernicus DEM','https://spacedata.copernicus.eu/collections/copernicus-digital-elevation-model']],
  land,build
}
