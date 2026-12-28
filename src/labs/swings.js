/** The two circuits of a Tesla coil as they swing after one spark: voltages in kilovolts for each half microsecond. c1 in nanofarad, c2 in picofarad. */
export function swings(c1,c2,k=.12){
  const L1=20e-6,L2=25e-3,M=k*Math.sqrt(L1*L2),C1=c1*1e-9,C2=c2*1e-12,R1=.25,R2=160,D=L1*L2-M*M,dt=5e-8,rows=[]
  let q1=C1*10e3,q2=0,i1=0,i2=0,peak=0
  for(let n=0;n<4800;n++){
    const e1=-q1/C1-R1*i1,e2=-q2/C2-R2*i2
    i1+=(e1*L2-e2*M)/D*dt;i2+=(e2*L1-e1*M)/D*dt;q1+=i1*dt;q2+=i2*dt
    const v=q2/C2/1000;peak=Math.max(peak,Math.abs(v));if(n%10===0)rows.push([q1/C1/1000,v])
  }
  return {rows,peak,f1:1/(2*Math.PI*Math.sqrt(L1*C1))/1000,f2:1/(2*Math.PI*Math.sqrt(L2*C2))/1000}
}
