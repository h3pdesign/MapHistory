import test from 'node:test'
import assert from 'node:assert/strict'
import {plugsFor,scrambler} from './inventions/bombe.js'
import {held} from './inventions/z3.js'
import {agree,tapeOf} from './inventions/colossus.js'
import {shell} from './inventions/eniac.js'
import {program,step} from './inventions/baby.js'
import {adding,order,totalOf} from './inventions/i4004.js'
import {i8080,programs} from './inventions/altair.js'
import {monitor,mos6502} from './inventions/apple1.js'

// The computers in the museum of inventions really compute.
test('the Bombe stops at the true position of the rotors and finds true cables',()=>{
  const key=[4,17,9],swap=[...Array(26).keys()];for(const [a,b] of [[0,7],[4,19],[13,22],[8,25],[17,2]]){swap[a]=b;swap[b]=a}
  const clear=[...'OBERKOMMANDOHEER'].map(x=>x.charCodeAt(0)-65),pairsAt=pos=>clear.map((a,i)=>[a,swap[scrambler(key,i+1)[swap[a]]],scrambler(pos,i+1)]),plugs=plugsFor(pairsAt(key),4)
  assert.ok(plugs);plugs.forEach((w,a)=>{if(w>=0)assert.equal(w,swap[a])})
})
test('the Z3 keeps fifteen places in zeros and ones',()=>{assert.equal(held(12.5).value,12.5);assert.equal(held(-.1).power,-4);assert.ok(Math.abs(held(1/3).value-1/3)<2**-16)})
test('Colossus finds the start of its wheels on a long tape',()=>{
  let n=7;const tape=tapeOf(6000,()=>(n=n*16807%2147483647)/2147483647);let best=[0]
  for(let a=0;a<41;a++)for(let b=0;b<31;b++){const c=agree(tape,a,b);if(c>best[0])best=[c,a,b]}
  assert.deepEqual(best.slice(1),tape.start)
})
test('a steeper gun shoots farther up to about 45 degrees',()=>{const far=a=>[...shell(600,a)].at(-1)[1];assert.ok(far(45)>far(20)&&far(45)>far(70))})
test('the Manchester Baby finds the highest factor',()=>{for(const [n,f] of [[84,42],[97,1],[1001,143]]){const b=program(n);while(!b.over&&b.done<1e6)step(b);assert.equal(b.store[21],f)}})
test('the Intel 4004 adds in tens',()=>{for(const [a,z] of [[1971,2308],[9999,9999],[0,7],[5555,4445]]){const c=adding(a,z);while(!c.over)order(c);assert.equal(totalOf(c),a+z)}})
test('the Altair adds two numbers, and its game keeps one light',()=>{
  const p=i8080();p.mem.set(programs.sum);p.mem[128]=77;p.mem[129]=52;for(let i=0;i<30;i++)p.next();assert.equal(p.mem[130],129)
  const g=i8080();g.mem.set(programs.game);const seen=new Set();for(let i=0;i<3e5;i++){g.next();seen.add(g.r[2])}
  assert.deepEqual([...seen].sort((a,b)=>a-b),[0,1,2,4,8,16,32,64,128])
})
test('the Apple I takes a program in numbers and prints',()=>{
  let out='';const p=mos6502(v=>{out+=String.fromCharCode(v&127)}),memo={at:0},run=()=>{for(let i=0;i<900&&p.running;i++)p.next()}
  monitor(p,'300:A2 0 BD 20 3 F0 7 20 EF FF E8 4C 2 3 4C 1F FF',memo);monitor(p,'320:48 49 0',memo)
  assert.deepEqual(monitor(p,'320.322',memo),['0320: 48','0321: 49 00']);monitor(p,'300R',memo);run();assert.equal(out,'HI');assert.equal(p.running,false)
  monitor(p,'0:A9 0 AA 20 EF FF E8 8A 4C 2 0',memo);out='';monitor(p,'0R',memo);run();assert.ok(out.includes('ABCDEFG'))
})
