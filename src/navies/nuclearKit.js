// Turns the measures of a nuclear submarine into a class for src/nuclearBoat.js. Length, beam and draught are published ones, see data/navies/nuclear-classes.txt; everything else follows
// photographs and descriptions, no yard plan. p counts from the stern (0) to the bow (1), y in metres from the axis of the hull, angles in degrees from the top.
//   L B D      length, beam, height of the hull (the beam if left out)        deep  draught
//   nose tail  [share of the length, how full, radius of the end]             bow stern  stations of their own [p, half breadth, above the axis, below it]
//   casing     [p, half breadth of its flat top, height]              slots its flooding slots
//   sail       see sail() there                                               masts [metres behind the front of the sail, off the middle, height, kind]
//   planes sailPlanes fins screws jet                                         what steers and drives her
//   tubes silos flanks arrays puffs pod towed scoops hatches                  weapons, sonar, openings
//   reactor    [from, to], engines: length of the engine room, sonar: where the bow sonar begins. These places are rounded from published sketches.
const along=(list,p,i)=>{const k=Math.max(1,list.findIndex(s=>s[0]>=p)),a=list[k-1],b=list[k];return a[i]+(b[i]-a[i])*Math.max(0,Math.min(1,(p-a[0])/(b[0]-a[0])))}
export const black=[.03,.032,.034],rust=[.068,.021,.018],tar=[.036,.038,.041]
export function boat(c){
  c={nose:[.13,2],tail:[.36,2],reactor:[.42,.5],engines:.3,sonar:.93,paint:black,below:rust,...c}
  const {L,B,D=B}=c,R=D/2,x=p=>(p-.5)*L,deep=Math.max(R,c.fins.down?.span||0,...(c.fins.twin||[]).filter(t=>t[1].under).map(t=>t[1].span))
  const lift=c.lift??Math.max(1.3,R*.24,deep-R+.45),middle=c.sail.p-c.sail.l*.45/L,cased=c.casing&&middle>c.casing[0][0]&&middle<c.casing.at(-1)[0]
  const y=c.sail.y??Math.max(cased?along(c.casing,middle,2):0,R*.995),top=lift+R+y+c.sail.h,flag=Math.max(1,Math.min(2.6,L*.018)),at=x(c.sail.p)-c.sail.l*(c.staff||.86)
  return {draw:'atom',small:1,mounts:[],decks:[],...c,lift,deck:[[0,lift+R+y]],sail:{...c.sail,y},
    points:{height:top+Math.max(3,...(c.masts||[]).map(m=>m[2])),deck:lift+R+y,keel:0,small:true,low:true,ashore:true,masts:[[at,top],[0,top],[0,top]],flag,ensign:[at,top+1.5+flag/2,0],foot:top-.5,staff:[at,top],jack:[[0,top],[0,top]],funnels:[]}}
}
/** Fins in the form of a cross round a stern of radius R: they stand at p, k makes them larger. */
export const cross=(p,R,{up=1.32,down=1.04,side=1.34,k=1,...more}={})=>({p,up:{span:R*up,root:R*.95*k,tip:R*.62*k,sweep:R*.36*k},down:{span:R*down,root:R*.92*k,tip:R*.66*k,sweep:R*.26*k},side:{span:R*side,root:R*.92*k,tip:R*.6*k,sweep:R*.34*k},...more})
/** Lids of upright tubes in two rows of n over the missile deck. */
export const lids=(a,b,n,z,r,open=2)=>({a,b,n,z,r,open})
