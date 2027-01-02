import {readFileSync} from 'node:fs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {sounds,words} from './writing/sounds.js'
import {scripts} from './writing/scripts.js'

const signs=JSON.parse(readFileSync('public/writing/signs.json'))
const spell=(id,name,german=false)=>{
  const s=scripts.find(one=>one.id===id),left=[]
  return words(name).map(({word,raw})=>s.spell(sounds(word,german),{word,raw,german,left}))
}
const said=(...args)=>spell(...args).map(word=>word.map(one=>one.say).join('-')).join(' ')
const names=['Maria','Anna','Peter','Hans','Jürgen','Zoë','Øyvind','Łukasz','Christopher','Wilhelm','Quentin','Xaver','Björn','Ng','Straße','Yvonne','Jean-François','Schäfer','Thjodhild','Æthelred','Kjeld','Otto','Joachim','Ian','Uwe','Eloïse','Nguyễn','Đorđe','Žofie','Ynys','Aa','Tschaikowski','Bb','Wu','Zhou Yi','Iouea','Ingrid','Fjodor','Mc','Szczepan','abcdefghijklmnopqrstuvwxyz']

test('every sign that a name needs exists, in all sixteen scripts',()=>{
  assert.equal(scripts.length,16)
  for(const s of scripts)for(const name of names)for(const german of [false,true])for(const word of spell(s.id,name,german))for(const one of word){
    const key=[s.id,name,one.k,one.say].join(' ')
    if(one.own)assert.doesNotMatch(one.own.d,/NaN|undefined/,key)
    else assert.ok(signs[s.font||s.id][one.k],key)
    assert.equal(typeof one.say,'string',key)
  }
})
test('names are spelled by the rules of each script',()=>{
  assert.equal(said('cuneiform','Anna'),'an-na')
  assert.equal(said('cuneiform','Maria'),'ma-ri-a')
  assert.equal(said('cuneiform','Peter'),'pe-te-er')
  // So the name stands on a tablet from Mycenae (MY V 659).
  assert.equal(said('linearb','Alexandra'),'a-re-ka-sa-da-ra')
  assert.equal(said('linearb','Maria'),'ma-ri-ja')
  assert.equal(said('phoenician','Maria'),'m-r-j')
  assert.equal(said('greek','Alexandra'),'Α-Λ-Ε-Ξ-Α-Ν-Δ-Ρ-Α')
  assert.equal(said('latin','Julius'),'I-V-L-I-V-S')
  assert.equal(said('younger','Gudrun'),'k-u-t-r-u-n')
  assert.equal(spell('katakana','Anna')[0].map(s=>s.k).join(''),'アンナ')
  assert.equal(spell('katakana','Peter',true)[0].map(s=>s.k).join(''),'ペター')
  assert.equal(spell('kufic','Ali')[0].map(s=>s.k).join(' '),'ا0 لi يf')
  assert.equal(spell('hangul','Anna')[0].map(s=>s.parts).join('|'),'ㅇ ㅏ ㄴ|ㄴ ㅏ')
  assert.equal(spell('textura','Hans')[0].map(s=>s.k).join(''),'Hans')
})
