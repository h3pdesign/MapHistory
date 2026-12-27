// Which gun of src/land stands for the artillery of an army in the 3D view of a battle: one for each army, then units that had another one, by their code.
// It shows the kind of gun, not proven pieces of every battery. null draws none: gunboats and mortar boats are ships.
export const battleGuns={
  lutzen:['half-cartaun','half-cartaun'],nordlingen:['half-cartaun','half-cartaun'],
  lodi:['fr-8','at-6'],rivoli:['fr-4','at-6'],pyramids:['fr-4','half-cartaun'],marengo:['fr-8','at-6'],austerlitz:['fr-12','ru-6',{SA:'fr-8'}],jena:['fr-8','pr-6'],
  eylau:['fr-12','ru-12'],friedland:['fr-6','ru-12'],aspern:['fr-8','at-6'],wagram:['fr-12','at-12'],salamanca:['gb-9','fr-8'],borodino:['fr-12','ru-12'],
  vitoria:['fr-8','gb-9'],dresden:['fr-6','at-12'],leipzig:['fr-12','ru-12'],ligny:['fr-12','pr-6'],waterloo:['gb-9','fr-12','pr-6'],
  bullrun:['us-parrott-10','us-napoleon'],shiloh:['us-napoleon','us-napoleon',{WEB:'us-parrott-20',GUN:null}],
  antietam:['us-ordnance','us-napoleon',{HEA:'us-parrott-20',NIC:'us-ordnance'}],fredericksburg:['us-ordnance','us-napoleon',{STA:'us-parrott-20',LEE:'us-parrott-20'}],
  chancellorsville:['us-napoleon','us-napoleon'],vicksburg:['us-parrott-20','us-parrott-20',{POR:null,MOR:null}],
  gettysburg:['us-ordnance','us-napoleon',{MCG:'us-napoleon',SEM:'us-parrott-10',BEN:'us-parrott-20'}],chickamauga:['us-napoleon','us-napoleon'],
  chattanooga:['us-parrott-10','us-napoleon',{FTW:'us-parrott-20',LMG:'us-parrott-20'}],petersburg:['us-napoleon','us-napoleon',{SED:'us-ordnance'}],
  gravelotte:['pr-c64','fr-lahitte'],sedan:['pr-c64','fr-lahitte'],dday:[null,null,'de-c36',{MER:'cz-lefh14'}]
}
/** The guns of a battle: [index of the unit, id of the model]. */
export function gunsOf({id,units,records}){
  const list=battleGuns[id]||[],own=typeof list.at(-1)==='object'?list.at(-1)||{}:{}
  return units.flatMap(([army,type,name],i)=>{
    const code=records?.[name]?.[0],gun=type!=='Artillery'?null:Object.hasOwn(own,code)?own[code]:list[army]
    return typeof gun==='string'?[[i,gun]]:[]
  })
}
