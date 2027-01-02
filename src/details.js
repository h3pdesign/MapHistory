import {fetch} from './files.js'

// scripts/details.py builds the files from data/details-*.txt.
const files={}
const load=name=>files[name]??=fetch('./'+name+'.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error(name);return r.json()}).catch(()=>{delete files[name];return null})
/** The second part of the lives of the inventors, [English,German] by key. */
export const livesOfInventors=async()=>(await Promise.all([load('inventors/lives'),import('./inventorTexts.js')]))[0]||{}
/** By key of a musician: t, more about the life; stations and works with y and ca as in artData.js, n and for works t. */
export const moreOnMusicians=async()=>await load('art/musicians')||{}
/** How an invention works and, for major ones, what followed: [English,German] each. */
export async function detailsOf(year,title){
  const [all]=await Promise.all([load('inventions/details'),import('./inventionTexts.js')])
  return (all?.inventions[year+' '+title]||[]).map(i=>all.texts[i])
}
