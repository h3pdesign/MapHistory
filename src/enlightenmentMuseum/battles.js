// The battles that someone commanded in person: [year, name of the event that tells of it, day, result]. The events are
// those of the wars (data/chronology-*.txt), linked to the person by "meet" lines in data/enlightenment.txt.
export const results={won:['won','gewonnen','#2f7a4d'],lost:['lost','verloren','#a5342c'],open:['undecided','unentschieden','#8a6d1f']}
export const battles={
  frederick:[
    [1741,'Battle of Mollwitz',['10 April','10. April'],'won'],
    [1742,'Battle of Chotusitz',['17 May','17. Mai'],'won'],
    [1745,'Battle of Hohenfriedberg',['4 June','4. Juni'],'won'],
    [1745,'Battle of Soor',['30 September','30. September'],'won'],
    [1756,'Battle of Lobositz',['1 October','1. Oktober'],'won'],
    [1757,'Battle of Prague',['6 May','6. Mai'],'won'],
    [1757,'Battle of Kolín',['18 June','18. Juni'],'lost'],
    [1757,'Battle of Rossbach',['5 November','5. November'],'won'],
    [1757,'Battle of Leuthen',['5 December','5. Dezember'],'won'],
    [1758,'Battle of Zorndorf',['25 August','25. August'],'open'],
    [1758,'Battle of Hochkirch',['14 October','14. Oktober'],'lost'],
    [1759,'Battle of Kunersdorf',['12 August','12. August'],'lost'],
    [1760,'Battle of Liegnitz',['15 August','15. August'],'won'],
    [1760,'Battle of Torgau',['3 November','3. November'],'won'],
    [1762,'Battle of Burkersdorf',['21 July','21. Juli'],'won']
  ]
}
/** The battles of a person in the order of time, each with its meeting: {meeting, day, result, place: name in two languages}. */
export const fought=person=>(battles[person.id]||[]).flatMap(([year,name,day,result])=>{
  const meeting=person.meetings.find(m=>m.year===year&&m.name[0]===name)
  return meeting?[{meeting,day,result,place:meeting.name.map(n=>n.replace(/^(Battle of|Schlacht (bei|von|um|am)) /,''))}]:[]
})
