// What a saved or visited link is called in both languages, and its picture. The names are those of the search (src/searchIndex.js).
// A page that the search does not know keeps the heading that src/visits.js read from it.
import {sources} from './searchIndex.js'
import {bestMatch} from './collectionData.js'
import {links,sectionOf} from './links.js'
import {battles} from './battles/index.js'
import {areaGroups} from './maps.js'
import {castles3d} from './castles/index.js'
import {museums} from './museums.js'
import {stories} from './stories/index.js'
import {startCities} from './startCities.js'
import {faceOf} from './startJourneys.js'
import {routes} from './routes/index.js'

const dated=([from,to],german)=>from===to?year(from,german):from<0&&to<0?-from+'–'+year(to,german):year(from,german)+'–'+year(to,german)+(from<0&&to>0?german?' n. Chr.':' CE':'')
const year=(y,german)=>y<0?-y+(german?' v. Chr.':' BCE'):String(y)
const query=link=>new URLSearchParams(link.split('?')[1]||'')
// The list of the search in which the pages of a section stand. The others stand among the themes.
const lists={battles:'battles',ships:'models',models:'models',art:'art',music:'art',expeditions:'journeys',writers:'writers',science:'science',biology:'biology',chemistry:'chemistry',napoleon:'napoleon',moon:'flights',zeppelins:'flights',sites:'sites',germany:'countries',denmark:'countries',antiquity:'countries',egypt:'countries',writing:'countries',money:'countries',medicine:'countries',chinajapan:'countries',myths:'countries',americas:'countries',islam:'countries',aufklaerung:'aufklaerung',genealogy:'rulers'}
const covers={battles:'battles',expeditions:'expeditions',leaders:'expeditions',genealogy:'genealogy',moon:'moon',zeppelins:'zeppelins',maps:'maps',research:'research',questions:'research',heritage:'research',music:'music',navies:'navies',armies:'armies',models:'register',civilisations:'civilisations',newspaper:'history',compare:'ships',history:'history'}
const themes=new Map(areaGroups.flatMap(({areas,maps})=>maps?areas.map((area,i)=>[area.id,maps[i]]):[]))

/** The picture of a link, as a path in public, or that of its section. */
export function pictureOf(link){
  const asked=query(link),section=sectionOf(link),path=link.split('?')[0],battle=battles.find(b=>[b.id,b.id+'-3d'].includes(path.slice(1)))
  const city=startCities.find(([to])=>to===path),castle=castles3d.find(c=>c.id===asked.get('castle')),story=section==='story'&&stories.find(s=>s.id===asked.get('id'))
  if(city)return `start/${city[1]}.webp`
  if(castle)return castle.picture.slice(2)
  if(story)return story.image
  if(battle)return `battles/${battle.id}-thumb.webp`
  if(section==='routes')return routes.find(r=>r.id===asked.get('id'))?.picture||'start/castle-marksburg.webp'
  if(section==='expeditions'&&asked.get('route'))return faceOf(asked.get('route')).slice(2)
  if(section==='ships'&&asked.get('special'))return `ships/${asked.get('special')}/cover.webp`
  if(path===links.history&&themes.has(asked.get('area')))return `start/themes/${themes.get(asked.get('area'))}-s.avif`
  return museums.find(m=>m.to===path)?.image||museums.find(m=>m.to.split('?')[0]===path&&path!==links.history)?.image||(covers[section]?`start/${covers[section]}.webp`:'')
}
/** {name:[English,German],picture}. name is missing where only the heading of the page tells what it shows. */
export async function describe(link){
  const section=sectionOf(link),picture=pictureOf(link),asked=query(link)
  const city=startCities.find(([to])=>to===link.split('?')[0])
  if(city)return {name:city[3],picture}
  const trip=section==='routes'&&routes.find(r=>r.id===asked.get('id'))
  if(trip)return {name:trip.name,picture}
  const wanted=asked.has('event')?['events']:['themes',lists[section]]
  const entries=(await Promise.all(sources.filter(s=>wanted.includes(s.id)).map(s=>s.load()))).flat(),match=bestMatch(link,entries)
  if(!match)return {picture}
  const {entry,whole}=match,own=entry.picture||picture
  // A page within what was found goes by its own heading.
  if(!whole&&!asked.has('event')&&section!=='genealogy')return {picture:own}
  const years=asked.get('years')?.match(/^(-?\d+)-(-?\d+)$/)?.slice(1).map(Number)
  return {name:years?entry.names.map((name,i)=>name+' · '+dated(years,i===1)):entry.names,picture:own}
}
