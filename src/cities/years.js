/** The tables of a city in 3D: one for each of its ages, with the years of its periods. face is the year of the picture in the hall, only the age in which the city opens has one. */
export function periodsOf(city){
  const ages=city.ages||[city],main=ages.at(-1),last=(age,year)=>age.periods.findLast(p=>p[0]<=year)?.[0]??age.periods[0][0]
  return ages.map(age=>({years:age.periods.map(p=>p[0]),face:age===main?last(age,age.usual):null}))
}
