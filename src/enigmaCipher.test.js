import assert from 'node:assert/strict'
import test from 'node:test'
import {encipher,path} from './enigmaCipher.js'
test('the Enigma enciphers as the real machine did',()=>{
  // Known example: rotors I, II, III from AAA with reflector B
  assert.equal(encipher('AAAAA').text,'BDZGO')
  // The middle rotor turns twice in a row.
  assert.deepEqual(encipher('AAAA',{start:'ADU'}).windows,['ADV','AEW','BFX','BFY'])
  const key={start:'MAP',plugs:'WG UM SV OJ PR XK'},{text}=encipher('WETTERVORHERSAGE',key)
  assert.equal(encipher(text,key).text,'WETTERVORHERSAGE')
  assert.equal([...text].some((sign,i)=>sign==='WETTERVORHERSAGE'[i]),false)
  assert.equal(path(0,[0,0,1]).length,10)
})
