// Neighbouring triangles vary greatly in size on the compressed atlas.
// Average directions across connected faces only. A fold keeps its own
// normals, even where two fingers nearly touch.
export function soften(g){
  const n=g.attributes.normal.array,ix=g.index.array,sum=new Float32Array(n.length)
  for(let pass=0;pass<3;pass++){
    sum.set(n)
    for(let k=0;k<ix.length;k++){
      const i=ix[k]*3,j=ix[k%3===2?k-2:k+1]*3
      const dot=n[i]*n[j]+n[i+1]*n[j+1]+n[i+2]*n[j+2]
      if(dot<=.86)continue
      const w=((dot-.86)/.14)**2
      for(let d=0;d<3;d++)sum[i+d]+=w*n[j+d]
    }
    for(let i=0;i<n.length;i+=3){
      const x=sum[i],y=sum[i+1],z=sum[i+2],len=Math.sqrt(x*x+y*y+z*z)||1
      n[i]=x/len;n[i+1]=y/len;n[i+2]=z/len
    }
  }
}

// Subtle diagram relief over the clavicles, abdominal midline, patellae
// and tibial crests. Coordinates in mm on the reference mesh, before the
// two figures diverge. The internal structures retain their measured fit.
export function landmarks(g){
  const p=g.attributes.position.array,n=g.attributes.normal.array
  const bell=t=>Math.exp(-t*t)
  for(let i=0;i<p.length;i+=3){
    const x=Math.abs(p[i])*1000,y=p[i+1]*1000,z=p[i+2]*1000
    if(z<58||n[i+2]<=0)continue
    let rise=0
    if(x>205&&y>695&&y<835){
      // Two shallow palmar creases and the fold at the wrist.
      const palm=bell((x-263)/36)
      rise=-palm*(.85*bell((y-744-.28*(x-265))/3)+.7*bell((y-759+.23*(x-265))/3))
      rise-=.75*bell((x-255)/26)*bell((y-808)/3)
    }else if(x>170)continue
    else if(y>1440&&y<1555&&z>155){
      const mouth=bell((x/21)**2),lip=y-1469+1.6*bell((x-7)/4)
      rise=mouth*(.94*bell((lip-5)/3)+1.2*bell((lip+4)/3)-1.4*bell(lip/2))
      const lid=y-1531+((x-32)/7)**2
      rise+=bell((x-32)/15)*(.85*bell((lid-3)/2)-.65*bell((lid-6)/2))
    }else if(y>1280&&y<1400){
      const arch=1335+14*Math.sin(x/90)-5*Math.sin(x/27)
      rise=2.3*bell((y-arch)/7)*bell((x-78)/82)*(1-bell(x/14))
    }else if(y>870&&y<1160){
      rise=-1.25*bell(x/7)*bell((y-1040)/75)
    }else if(y>110&&y<530){
      const knee=bell((y-425)/27),offset=x-94
      rise=knee*(2.2*bell(offset/19)-1.2*bell((Math.abs(offset)-24)/6))
      rise+=1.55*bell((y-290)/83)*bell((x-96+.04*(350-y))/7)
    }
    p[i+2]+=rise*n[i+2]*.001
  }
  g.computeVertexNormals()
}
