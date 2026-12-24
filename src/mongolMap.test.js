import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {borderYear,folderOf,stageOf} from './mongolMap.js'
const read=async file=>JSON.parse(await readFile(new URL('../public/'+file+'/map.json',import.meta.url)))
test('the borders follow the last visible year, or show the khanates for the whole time',()=>{
  assert.equal(borderYear(),1294)
  assert.equal(borderYear([1162,1758]),1294)
  assert.equal(borderYear([1200,1220]),1220)
  assert.equal(borderYear([1500,2026]),2026)
  // An age whose last years show a decline has borders of its own.
  assert.equal(borderYear([1405,1507]),1430)
})
test('every year finds its borders, from Temüjin to the Dzungars',async()=>{
  const shown=async year=>{
    const folder=folderOf(year),{stages,realms}=await read(folder),[from,rows]=stageOf(stages,year)
    return [from,rows.map(r=>realms[r[0]][0])]
  }
  for(const [year,from,name] of [[1165,1190,'Qara Khitai'],[1205,1204,'Jin'],[1250,1250,'Mongol Empire'],[1368,1363,'Yuan'],[1369,1375,'Northern Yuan'],[1404,1404,'Timurid Empire'],[1529,1508,'Safavids'],[1530,1530,'Mughal Empire'],[1690,1689,'Dzungars'],[2026,1757,'Qing']]){
    const [found,names]=await shown(year)
    assert.equal(found,from,String(year))
    assert.ok(names.includes(name),year+' '+name)
  }
})
