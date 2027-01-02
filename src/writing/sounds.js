// Reads a name as a row of sounds, so that scripts without our letters can write it. Letter by letter with the usual rules of spelling, not by how a person says the name.
// A sound is {s,v,from,twice}: s the sound, v true for a vowel, from the letters it was read from, twice for a doubled consonant.
// S sh, Z as in measure, C ch as in church, J as in John, x as in Bach, T th, j as in yes.
const special={ß:'ss',ẞ:'ss',Æ:'ä',æ:'ä',Œ:'ö',œ:'ö',Ø:'ö',ø:'ö',Å:'o',å:'o',Ł:'l',ł:'l',Đ:'d',đ:'d',Ð:'th',ð:'th',Þ:'th',þ:'th',ı:'i',İ:'i'}
const kept={š:'S',č:'C',ć:'C',ž:'Z',ş:'S',ç:'s',ñ:'nj',ń:'nj',ś:'S',ź:'Z',ż:'Z',ä:'ä',ö:'ö',ü:'ü'}
const both=new Set('bcdfgklmnprstz'),vowel=c=>c&&'aeiouäöü'.includes(c)
/** The words of a name, at most two, and only what can be read: {raw,word}, word in plain small letters. */
export function words(name){
  return name.normalize('NFC').replace(/['’`]/g,'').split(/[^\p{Script=Latin}\p{M}]+/u).filter(Boolean).map(raw=>({raw,word:[...[...raw].map(c=>special[c]||c).join('').toLowerCase()].map(c=>kept[c]?c:c.normalize('NFD').replace(/\P{Script=Latin}/gu,'')).join('').replace(/[^a-zäöüščćžşçñńśźż]/g,'')})).filter(({word})=>word).slice(0,2)
}
/** The sounds of one word of words(). german chooses the German values of j, w, ch and th. */
export function sounds(word,german){
  const out=[]
  let i=0
  const put=(n,...list)=>{list.forEach((s,k)=>out.push({s,v:vowel(s),from:k?'':word.slice(i,i+n)}));i+=n}
  while(i<word.length){
    const c=word[i],next=word[i+1],last=word[i-1],ahead=text=>word.startsWith(text,i)
    if(kept[c]&&!vowel(c)){put(1,...kept[c]);continue}
    if(ahead('tsch'))put(4,'C')
    else if(ahead('sch'))put(3,german||!/^sch[oeu]/.test(word.slice(i))?'S':'s',...german||!/^sch[oeu]/.test(word.slice(i))?[]:['k'])
    else if(ahead('tch'))put(3,'C')
    else if(ahead('ch'))put(2,/^ch([rl]|ae)/.test(word.slice(i))?'k':german?'x':'C')
    else if(ahead('sh'))put(2,'S')
    else if(ahead('zh'))put(2,'Z')
    else if(ahead('ph'))put(2,'f')
    else if(ahead('th'))put(2,german||/^th(om|er)/.test(word)&&!i?'t':'T')
    else if(ahead('ck'))put(2,'k')
    else if(ahead('qu'))put(2,'k','w')
    else if(ahead('ee')||ahead('ie')&&!vowel(word[i+2])&&word[i+2])put(2,'i')
    else if(ahead('oo')||ahead('ou'))put(2,'u')
    else if(both.has(c)&&next===c){put(2,c==='c'?'k':c);out.at(-1).twice=true}
    else if(c==='x')put(1,'k','s')
    else if(c==='q')put(1,'k')
    else if(c==='c')put(1,next&&'eiy'.includes(next)?'s':'k')
    else if(c==='j')put(1,german?'j':'J')
    else if(c==='w')put(1,german?'v':'w')
    else if(c==='y')put(1,vowel(next)&&!(last&&!vowel(last))?'j':'i')
    // An h after a vowel only makes it long.
    else if(c==='h'&&vowel(last)&&!vowel(next))i++
    else put(1,c)
  }
  return out
}
/** Groups of consonants and vowels for scripts of open syllables: [{c,v,from}], c or v may be empty. */
export function syllables(list){
  const out=[]
  for(let i=0;i<list.length;i++){
    const one=list[i],next=list[i+1]
    if(!one.v&&next?.v){out.push({c:one.s,v:next.s,from:one.from+next.from,twice:one.twice});i++}
    else out.push(one.v?{c:'',v:one.s,from:one.from}:{c:one.s,v:'',from:one.from,twice:one.twice})
  }
  return out
}
