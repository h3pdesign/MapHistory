import test from 'node:test'
import assert from 'node:assert/strict'
import {sentences,spoken,voicesFor} from './voice.js'
import {stories} from './stories/index.js'

test('a text is read sentence by sentence, and a date or an initial ends none',()=>{
  assert.deepEqual(sentences('Am 3. September siegt er. Danach? „Nein!“ Er geht.'),['Am 3. September siegt er.','Danach?','„Nein!“','Er geht.'])
  assert.deepEqual(sentences('Off St. Helena J. S. Bach is heard. It was 2.5 m long'),['Off St. Helena J. S. Bach is heard.','It was 2.5 m long'])
  assert.deepEqual(sentences(' … '),[])
})
test('abbreviations and ranges become words',()=>{
  assert.equal(spoken('49 v. Chr. · Rom, 1914–1918','de'),'49 vor Christus, Rom, 1914 bis 1918')
  assert.equal(spoken('49 BCE, 1914–1918, 8 × 38 cm','en'),'49 B C E, 1914 to 1918, 8 times 38 cm')
})
test('no word of a story is lost on the way to the voice',async()=>{
  const plain=s=>s.replace(/\s+/g,'')
  for(const story of stories)for(const {text} of (await story.load()).default)['en','de'].forEach((lang,i)=>{
    const whole=spoken(text[i],lang)
    assert.equal(plain(sentences(whole).join('')),plain(whole))
  })
})
test('a voice on the device comes first, a joke voice last',()=>{
  const v=(name,lang,localService=true)=>({name,lang,localService,voiceURI:name})
  const names=voicesFor([v('Grandma','de-DE'),v('Google Deutsch','de-DE',false),v('Anna','de-DE'),v('Anna (Premium)','de-DE'),v('Daniel','en-GB')],'de').map(v=>v.name)
  assert.deepEqual(names.slice(0,2),['Anna (Premium)','Anna'])
  assert.ok(!names.includes('Daniel'))
  assert.equal(names.at(-1),'Grandma')
})
