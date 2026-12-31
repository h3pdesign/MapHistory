// The face and the hands of the skin.
/** Takes the flat facets of the simplified scan out of the face and the hands: points move to the middle of their neighbours and a little back. */
export function calm(g){
  const at=g.attributes.position.array,ix=g.index.array,n=at.length/3,ramp=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)},much=new Float32Array(n),many=new Uint16Array(n),sum=new Float32Array(at.length),bumps=new Float32Array(n)
  for(let i=0;i<n;i++){
    const x=Math.abs(at[i*3]),y=at[i*3+1],z=at[i*3+2]
    // Lids, wings of the nose and lips keep their edges.
    const keep=Math.max(ramp(.0095,.006,Math.abs(y-1.5265))*ramp(.05,.044,x)*ramp(.009,.013,x),ramp(.013,.008,Math.abs(y-1.489))*ramp(.0185,.0145,x),ramp(.012,.007,Math.abs(y-1.4695))*ramp(.034,.028,x))
    much[i]=y>1.4?ramp(1.42,1.45,y)*ramp(.1,.125,z)*ramp(.076,.068,x)*(1-.72*keep):.45*ramp(.205,.215,x)*ramp(.85,.82,y)
    // The scan is lumpy above the lids, beside the bridge and beside the wings of the nose.
    const spot=(a,b,u,v)=>Math.max(0,1-((x-a)/u)**2-((y-b)/v)**2);if(z>.14)bumps[i]=Math.min(1,2*Math.max(spot(.03,1.5405,.024,.0065),spot(.0125,1.529,.0055,.013),spot(.0225,1.494,.005,.008)))
  }
  const near=[];for(let k=0;k<ix.length;k+=3)if(much[ix[k]]||much[ix[k+1]]||much[ix[k+2]]){near.push(k);for(let c=0;c<3;c++)many[ix[k+c]]+=2}
  for(let t=0;t<24;t++){
    sum.fill(0)
    for(const k of near){const a=ix[k]*3,b=ix[k+1]*3,c=ix[k+2]*3;for(let o=0;o<3;o++){const p=at[a+o],q=at[b+o],r=at[c+o];sum[a+o]+=q+r;sum[b+o]+=p+r;sum[c+o]+=p+q}}
    for(let i=0;i<n;i++)if(much[i]&&many[i])for(let o=0;o<3;o++)at[i*3+o]+=(sum[i*3+o]/many[i]-at[i*3+o])*much[i]*(t%2?-.52*(1-bumps[i]):t<12?.5:.5*bumps[i])*(t%2&&t>11?0:1)
  }
  g.computeVertexNormals()
}
