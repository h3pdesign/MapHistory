// Nominal bores in mm where the model identifies the weapon. In the 3D
// drawing the barrel's outside radius is enlarged for visibility.
const mm={b14q:355.6,b14t:355.6,b12:304.8,j14:355.6,f25:254,v105:105,arm300:229,u8s:203.2,u12p:304.8,
  f38:380,f33:330,f15:152,f13:130,fr130:130,fr100:100,f10t:100,f57:57,u16:406.4,u38:127,u40:40,u20:20,q40:40,q20:20,m20:20,f2:20,f37:37,
  k20s:20,k37:37,k10:105,k10h:105,k15b:150,k38b:380,k20p:203,k20q:203,
  a25:25,j18:460,j61:155,j5a:127,u5:127,u52:127,u5h:127,u5o:127,c51:127,u14:355.6,u162:406.4}
export function shipMount(type,dims){
  const bore=mm[type]
  return {cm:bore?bore/10:dims[5]*73,barrels:dims[3],bore,
    weapon:type==='u40'?'Bofors':type==='u20'?'Oerlikon':undefined}
}
