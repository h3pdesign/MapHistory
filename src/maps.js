import {closestTheme,relatedTo} from './related.js'

// Every file in src/maps describes one drawn map. Its drawing code and data load when it is chosen.
//   id        also names the preview public/<id>.webp
//   year      place in the lists
//   group     ancient, medieval or modern, in the lists of maps and of regions
//   theme     countries, culture, technology or sea, for a region that follows one land or subject through many periods. The others
//             stand under their period in the lists of regions
//   label     English and German
//   author, credit, source
//   area      region of the history globe that opens with the map: id as in scripts/history.py,
//             name, and view as longitude, latitude and zoom. Optional years are the first and last
//             year shown at the start, when some events of the region are much later
//   rivers    box west, south, east, north in which the map draws its own rivers, and optionally the
//             size in pixels per degree from which it does so
//   closeUps  boxes west, south, east, north with their closest zoom
//   span      first and last year that the map describes, for the view of all maps of a period in
//             periodMap.js. Without it the map counts for a century from its year
//   remains   last year in which that view still shows its chief places, if later than its span
//   plans     first and last year of the city plans that it offers, if its places are older or younger than its span
//   only      regions of src/plans.js whose plans it offers, if not all within its box and years
//   box       west, south, east, north of what it draws. Maps outside the view do not load there
//   aqueducts false hides their switch where the years touch Roman times only at the edge
//   over      true for a map that lies over those of the same time, such as a polar map, and never replaces one
//   land      box of its borders, if its routes reach much further
//   routes    its file in public/campaigns, if any. Its routes stay when a later map replaces the borders
//   joined    true for a map that shows several others, or one that another map contains. The view of all
//             maps leaves it out
//   related   ids of maps or regions that belong to it, such as the next war. One of the two files is enough:
//             the history panel links both ways. Ids of files still to come are left out until they exist
//   lineage   [file, English and German name of the button] for the people who ruled here: file names
//             public/lineages/<file>.json, see lineage.js and scripts/lineages.py
//   overview  [address, English and German name] of a page that stands before this and other themes, linked in the panel
//   empire    maps of 962 to 1805 with Central Europe show the border of the Holy Roman Empire by themselves, see
//             empireBorder.js. 'line' draws it without the name, false leaves it out
//   load      gives a function (draw)=>({load,base,places}), see siteMap.js and romanMap.js.
//             base(ctx,view) and places(ctx,view,boxes) run on every frame. view.years holds the first
//             and last visible year in History of the World. An optional controls(host,api) fills a
//             box in the history panel when the map appears or the language changes. api has
//             setYears(first,last), setYears() for all, camera(lon,lat,zoom), home() and showRoutes().
//             With view.noRoutes a map leaves out journeys, campaigns and trade, with view.noRoads its roads.
//             Roads in Europe are off at first and show only with view.europeRoads. A button that chooses routes or
//             roads of Europe calls showRoutes() or showRoads() to bring them back.
//             view.rails is set while railways.js shows its lines, so maps do not draw railways of their own.
//             view.foot is the height at the lower edge that something else covers, such as the credits on Apple TV.
//             With view.noSmall a map leaves out the towns that town() in vectorMap.js marks as hidden. view.opened
//             is the place whose card is open.
//             campaignMap.js draws army routes this way. view.together is set where several maps share the view
// Where the data of a map end in a straight line, src/softEdge.js fades its colours out.
// places must add the space that it uses to boxes itself, because further maps can follow.
// A region without a map of its own needs only id, year, group and area.
// Every map also needs a line in borderSure.js, which says how sure its borders are.
const entries=Object.values(import.meta.glob('./maps/*.js',{eager:true,import:'default'})).sort((a,b)=>a.year-b.year)
export const maps=entries.filter(m=>m.load)
export const groups={ancient:['Antiquity','Antike'],medieval:['Middle Ages','Mittelalter'],modern:['Modern era','Neuzeit']}
// Regions in groups: wide ones first, then by period, then those that run through many periods. Each group has its
// colour on the start page and in the history panel.
const themes={
  ancient:[groups.ancient,'#8f5b10'],
  medieval:[groups.medieval,'#a03a3f'],
  early:[['1500 to 1789','1500 bis 1789'],'#2a6099'],
  modern:[['Since 1789','Seit 1789'],'#64509c'],
  countries:[['Countries and peoples','Länder und Völker'],'#116654'],
  culture:[['Culture and faith','Kultur und Glaube'],'#9a3f78'],
  technology:[['Science and technology','Wissenschaft und Technik'],'#a8480f'],
  sea:[['Seafaring','Seefahrt'],'#0b7285']
}
const era=({theme,group,year})=>theme||(group==='modern'||!group&&year>=1500?year<1789?'early':'modern':group||(year<500?'ancient':'medieval'))
/** Link to the overview page of a region that has no map of its own. The panel of a drawn map shows its link itself. */
export const overviewOf=id=>entries.find(m=>m.area?.id===id&&!m.load)?.overview
export const related=id=>relatedTo(entries,id)
// Whether a drawn region covers an event by place and year, for the inventions that lie over every map.
export const covering=id=>{
  const {box,span}=entries.find(m=>m.area?.id===id)||{}
  return ([year,,,,,lon,lat])=>!!box&&!!span&&year>=span[0]&&year<=span[1]&&lon>=box[0]&&lat>=box[1]&&lon<=box[2]&&lat<=box[3]
}
const dated=entries.filter(m=>m.area)
/** The theme that opens with an event of the database. */
export const themeFor=row=>closestTheme(dated,row)
export const areaGroups=[
  {name:['Overview','Überblick'],areas:[
    {id:'A',name:['All regions','Alle Regionen'],view:[20,36,2],years:[100,200]},
    {id:'U',name:['Europe','Europa'],view:[14,47,3]},
    {id:'M',name:['Mediterranean','Mittelmeer'],view:[19,37,3.8]}
  ]},
  ...Object.entries(themes).map(([id,[name,tone]])=>{
    const found=dated.filter(m=>era(m)===id)
    return {name,tone,maps:found.map(m=>m.id),areas:found.map(m=>m.area),spans:found.map(m=>m.span||m.area.years)}
  })
].filter(group=>group.areas.length)
export const areas=areaGroups.flatMap(group=>group.areas)
const closeUps=entries.flatMap(m=>m.closeUps||[])
export const closest=(lon,lat)=>closeUps.reduce((most,[w,s,e,n,limit])=>lon>w&&lon<e&&lat>s&&lat<n?Math.max(most,limit):most,240)
