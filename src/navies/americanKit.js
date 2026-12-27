// Paint and wartime outfit that the American classes share.
export const navy={grey:[.075,.1,.135],hull:[.055,.08,.115],deck:[.05,.07,.09],flight:[.075,.1,.125]},sea={...navy,grey:[.13,.165,.2],hull:[.07,.1,.14]},pre={...sea,grey:[.2,.22,.235],hull:[.18,.2,.215],deck:[.3,.22,.14]}
/** What stood on the American ships from 1941 on, laid over the lists of a class: radar nets, whip aerials, life rafts, fire-control radar and light guns on the bridge. Places in metres from the first mast.
 * net: height of the middle and half breadth of the large search radar, more: further nets [x, height, half breadth], rafts: [from, to, off the middle line, height], whips: [x, off the middle line, foot, length], nests: [x, off the middle line, height] */
export const fitted=(c,{net,more=[],rafts=[],whips=[],nests=[]})=>{
  const f=x=>c.masts[0][0]+x/c.L,struts=[],drums=[],guns=[]
  for(const [x,y,w] of [...net?[[-1.1,...net]]:[],...more]){
    for(let i=0;i<=4;i++){const q=w*i/4;struts.push([[f(x),q,y-w*.94],[f(x),q,y+w*.94],i%4?.035:.08]);for(const s of i?[1,-1]:[0])struts.push([[f(x),0,y+s*q*.94],[f(x),w,y+s*q*.94],i%4?.035:.08])}
    struts.push([[f(x),w*.5,y-w*.5],[f(x+.9),.05,y-w*.5],.07],[[f(x),w*.5,y+w*.5],[f(x+.9),.05,y],.07],[[f(x-.9),0,y],[f(x),0,y],.09],[[f(x-1),0,y-.3],[f(x-1),0,y+.3],.2])
    drums.push([f(x+.5),0,y-w*.94-.7,y-w*.94,.5,.5])
  }
  for(const [a,b,z,y] of rafts)for(let x=a;x<=b-2;x+=3){for(const [u,v] of [[[x,y],[x+2.2,y]],[[x+2.2,y],[x+2.2,y+.9]],[[x+2.2,y+.9],[x,y+.9]],[[x,y+.9],[x,y]]])struts.push([[f(u[0]),z,u[1]],[f(v[0]),z,v[1]],.13]);for(const q of [.5,1.1,1.7])struts.push([[f(x+q),z,y],[f(x+q),z,y+.9],.03])}
  for(const [x,z,y,h] of whips){struts.push([[f(x),z,y],[f(x),z*1.06,y+h],.07,.025]);drums.push([f(x),z,y,y+.5,.16,.16])}
  for(const [x,z,y] of nests){drums.push([f(x),z,y,y+1.1,1.25,1.25,'open']);for(const s of z?[1,-1]:[1])guns.push([f(x),s*z+(c.island||0),y+.1,s*90,'q28'])}
  return {...c,walls:1,struts:[...c.struts||[],...struts],drums:[...c.drums||[],...drums],guns:[...c.guns,...guns]}
}
