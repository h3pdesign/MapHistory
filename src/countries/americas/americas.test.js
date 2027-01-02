import test from 'node:test'
import assert from 'node:assert/strict'
import {days,maya,months,signs as numeral} from './birthday.js'
import {MOST,tied} from './knots.js'
import {signs,steps} from './stone.js'

test('a day has the numbers of the Maya that the Smithsonian gives for it',()=>{
  const read=date=>{const {places,number,day,monthDay,month}=maya(date);return `${places.join('.')} ${number} ${days[day][0]} ${monthDay} ${months[month]}`}
  assert.equal(read('2000-01-01'),'12.19.6.15.2 11 Ik’ 10 K’ank’in')
  assert.equal(read('2012-12-21'),'13.0.0.0.0 4 Ajaw 3 K’ank’in')
  assert.deepEqual([0,4,5,19].map(n=>Object.values(numeral(n))),[[0,0],[4,0],[0,1],[4,3]])
})
test('the knots of a cord give its number back',()=>{
  for(const n of [0,1,10,41,207,1111,1532,MOST])assert.equal(tied(n).reduce((sum,[place,,many])=>sum+many*10**place,0),n)
  assert.deepEqual(tied(301),[[2,'single',3],[0,'eight',1]])
})
test('the Sun Stone has its twenty days and texts in two languages',()=>{
  assert.equal(signs.length,20)
  for(const s of steps)assert.ok(s.title.length===2&&s.text.length===2)
})
