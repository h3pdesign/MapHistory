import test from 'node:test'
import assert from 'node:assert/strict'
import {battery,cannonRate,cannonShot,fuse,poundsOf} from './shipCannon.js'
import {shotRate,tankShot} from './tankSound.js'

// Compare both playback seeds after rolling off bass below 270 Hz. Ratios
// measure differences in the envelope and spectrum independently of gain.
function profile(render,rate,delay=0){
  let duration=0,brightness=0,attack=0
  for(const seed of [1,2]){
    const samples=render(seed).subarray(Math.round(delay*rate))
    assert.ok(samples.every(x=>Math.abs(x)<=.951))
    assert.ok(samples.at(-1)===0)
    const cumulative=new Float64Array(samples.length)
    let bass=0,mid=0,energy=0,treble=0
    const low=1-Math.exp(-2*Math.PI*270/rate),high=1-Math.exp(-2*Math.PI*1600/rate)
    samples.forEach((v,i)=>{
      bass+=low*(v-bass);mid+=high*(v-mid)
      energy+=(v-bass)**2;treble+=(v-mid)**2
      cumulative[i]=energy
    })
    duration+=cumulative.findIndex(e=>e>=energy*.9)/rate/2
    brightness+=treble/energy/2
    attack+=cumulative[Math.round(rate*.01)]/energy/2
  }
  return {duration,brightness,attack}
}

test('documented ship guns retain their weights, including converted French pounds',()=>{
  for(const pounds of [2,8,14,18,30,36])assert.equal(poundsOf(.053*Math.cbrt(pounds)),pounds)
  const deck=battery({weapons:['4x36livre lower','4x8libra upper']})
  assert.equal(deck(0).pounds,36*1.08)
  assert.equal(deck(1).pounds,8)
})

test('bore, metal and barrel length remain audible above the bass roll-off',()=>{
  const gun=(pounds,make='long')=>profile(seed=>cannonShot({pounds,make,lock:'flint'},seed),cannonRate,fuse.flint)
  const light=gun(3),long=gun(32),short=gun(32,'carronade'),old=gun(32,'forged'),bronze=gun(32,'bronze')
  assert.ok(light.brightness>long.brightness*1.6&&long.duration>light.duration*1.6)
  assert.ok(short.duration<long.duration*.6&&short.brightness<long.brightness*.75)
  assert.ok(old.attack<long.attack*.55&&old.brightness<long.brightness*.85)
  assert.ok(bronze.duration>long.duration*1.12)
})

test('tank calibre changes the body independently from the speed of the shell',()=>{
  const gun=(mm,speed)=>profile(seed=>tankShot({mm,speed},seed),shotRate)
  const light=gun(37,750),heavy=gun(120,750),slow=gun(120,240),fast=gun(120,1100)
  assert.ok(heavy.duration>light.duration*1.6&&light.brightness>heavy.brightness*1.8)
  assert.ok(light.attack>heavy.attack*1.5)
  assert.ok(fast.brightness>slow.brightness*1.7)
})
