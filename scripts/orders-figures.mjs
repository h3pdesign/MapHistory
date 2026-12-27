// Writes the habits of the start page to public/start/orders. Run it after a change of a habit, a colour or the list:
// node scripts/orders-figures.mjs
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {habit} from '../src/habits.js'
import {orderColours} from '../src/orderColours.js'
import {groups} from '../src/ordersMap.js'
import {startOrders} from '../src/startOrders.js'

const folder=new URL('../public/',import.meta.url),read=async name=>JSON.parse(await readFile(new URL('orders/'+name+'.json',folder)))
/** Every picture as [key, SVG]: the habit on a light ground in the colour of the order. */
export async function figures(){
  const [{orders},ways]=await Promise.all(['map','overview'].map(read)),colours=orderColours(orders,groups)
  return startOrders.map(([key])=>{
    const k=ways.findIndex(way=>way[0]===key),ground='#'+[1,3,5].map(i=>Math.round(parseInt(colours[k].slice(i,i+2),16)*.3+255*.7).toString(16).padStart(2,'0')).join('')
    return [key,habit(ways[k][7],ways[k][5]).replace(/^<svg[^>]*>/,`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-24 -22 168 250"><path fill="${ground}" d="M-24-22h168v250h-168z"/>`)]
  })
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  await mkdir(new URL('start/orders/',folder),{recursive:true})
  for(const [key,svg] of await figures())await writeFile(new URL('start/orders/'+key+'.svg',folder),svg)
}
