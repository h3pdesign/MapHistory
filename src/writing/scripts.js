import {syllables} from './sounds.js'
import {block,capital,cell,notch} from './strokes.js'

// How sixteen old scripts would spell a name. Each script has `spell(sounds,{word,raw,german})` for one word, which gives its signs in the order of reading:
//   {k}        the sign's key in public/writing/signs.json, or {own}, a sign drawn by strokes.js
//   say, from  what it sounds like, and the letters of the name it stands for
//   is         what the sign shows or is called, [English, German]
// left collects letters the script cannot write or leaves out. docs/country-museums.md names the sources.
const map=(list,table)=>list.flatMap(one=>{
  const to=table[one.s]
  if(to===undefined)return [one]
  return [].concat(to).map((s,i)=>({...one,s,v:/^[aeiou]$/.test(s),from:i?'':one.from}))
})
const umlaut={ä:'e',ö:'o',ü:'u'}
const sign=(k,say,from,is)=>({k,say,from,is})

// Cuneiform. Two consonants in a row borrow a vowel from their neighbour. There was no o, no f.
function cuneiform(list){
  const s=map(list,{...umlaut,o:'u',ö:'u',f:'p',v:'w',h:'ḫ',x:'ḫ',S:'š',C:'š',Z:'š',J:'z',T:'t'})
    .map((one,i,all)=>one.s==='j'&&!all[i+1]?.v?{...one,s:'i',v:true}:one)
  const out=[],closed={p:'b',t:'d',k:'g',z:'s'}
  for(let i=0;i<s.length;i++){
    const one=s[i],next=s[i+1]
    if(one.v){
      if(!i||!s[i-1]||s[i-1].v)out.push(sign(one.s,one.s,one.from))
    }else if(next?.v){
      if(one.s==='j'){out.push(sign('ia','ia',one.from+(next.s==='a'?next.from:'')));if(next.s!=='a')out.push(sign(next.s,next.s,next.from))}
      else out.push(sign(one.s+next.s,one.s+next.s,one.from+next.from));
      if(one.twice&&out.length>1&&i&&s[i-1].v&&one.s!=='w'&&one.s!=='j')out.splice(-1,0,sign(s[i-1].s+(closed[one.s]||one.s),s[i-1].s+one.s,one.from[0]||''))
    }else{
      const before=s[i-1]
      if(before?.v&&one.s!=='w')out.push(sign(before.s+(closed[one.s]||one.s),before.s+one.s,one.from))
      else{
        const v=s.slice(i).find(x=>x.v)?.s||s.slice(0,i).findLast(x=>x.v)?.s||'a'
        out.push(sign(one.s+v,one.s+v,one.from))
      }
    }
  }
  // A lone vowel before a sign that repeats it is not needed: an-na, not a-an-na.
  return out.filter((one,i)=>!(one.k.length===1&&'aeiu'.includes(one.k)&&out[i+1]?.k.length===2&&out[i+1].k[0]===one.k))
}

const pictures={A:['a vulture','ein Geier'],i:['a reed leaf','ein Schilfblatt'],y:['two reed leaves','zwei Schilfblätter'],w:['a quail chick','ein Wachtelküken'],o:['a lasso','eine Seilschlinge'],b:['a lower leg','ein Unterschenkel'],p:['a stool','ein Hocker'],f:['a horned viper','eine Hornviper'],m:['an owl','eine Eule'],n:['water','Wasser'],r:['a mouth','ein Mund'],
  l:['a lion','ein Löwe'],h:['a courtyard','ein Hof'],x:['perhaps a sieve','vielleicht ein Sieb'],z:['a door bolt','ein Türriegel'],s:['a folded cloth','ein gefaltetes Tuch'],S:['a pool','ein Teich'],q:['a hill slope','ein Hang'],k:['a basket with a handle','ein Korb mit Henkel'],g:['a jar stand','ein Krugständer'],t:['a loaf of bread','ein Brot'],T:['a hobble for animals','eine Fußfessel für Tiere'],d:['a hand','eine Hand'],D:['a cobra','eine Kobra']}
function hieroglyphs(list){
  const said={A:'a',T:'tj',D:'dj',S:'sch'},table={a:'A',ä:'i',e:'i',ö:'o',u:'w',ü:'w',v:'f',j:'y',C:'T',J:'D',T:'t',Z:'S'}
  return list.flatMap((one,i)=>{
    // In the names of the Ptolemies a short e was mostly left out.
    if(one.s==='e'&&i&&i<list.length-1)return []
    const k=one.s==='i'&&i?'y':table[one.s]||one.s
    return [sign(k,said[k]||k,one.from,pictures[k])]
  })
}

// Linear B writes only open syllables. l and r share their signs, and n, m, r, l, s before another consonant or at the end stay out.
function linearb(list,{left}){
  const s=map(list,{...umlaut,b:'p',g:'k',f:'p',x:'k',l:'r',S:'s',C:'k',Z:'z',J:'z',T:'t',v:'w'}).filter(one=>one.s!=='h'||(left.push(one.from),false))
  const out=[],weak=new Set('nmrs')
  s.forEach((one,i)=>{
    const next=s[i+1],before=s[i-1]
    if(one.v){
      if(before&&!before.v)return
      // i glides into the next vowel: ma-ri-ja.
      const k=before?.s==='i'&&one.s!=='i'?'j'+one.s:before?.s==='u'&&one.s!=='u'&&one.s!=='i'?'w'+one.s:one.s
      if(before&&before.s!=='i'&&before.s!=='u'&&one.s==='i')return left.push(one.from)
      return out.push(sign(k,k,one.from))
    }
    if(next?.v){
      const k=one.s+next.s,plain={ji:'i',wu:'u',zi:'si',zu:'su'}[k]||k
      return out.push(sign(plain,plain,one.from+next.from))
    }
    if(one.s==='j')return left.push(one.from)
    if(one.s==='w')return out.push(sign('u','u',one.from))
    if(weak.has(one.s)&&!(one.s==='m'&&next?.s==='n')||one.s==='z')return left.push(one.from)
    const v=(next&&s.slice(i).find(x=>x.v)||s.slice(0,i).findLast(x=>x.v))?.s||'a'
    out.push(sign(one.s+v,one.s+v,one.from))
  })
  return out
}

const phoenician={'’':['𐤀','ox','Rind'],b:['𐤁','house','Haus'],g:['𐤂','throwing stick','Wurfholz'],d:['𐤃','door','Tür'],h:['𐤄','perhaps a window','vielleicht ein Fenster'],w:['𐤅','hook','Haken'],z:['𐤆','perhaps a weapon','vielleicht eine Waffe'],x:['𐤇','perhaps a fence','vielleicht ein Zaun'],j:['𐤉','arm','Arm'],k:['𐤊','palm of the hand','Handfläche'],l:['𐤋','stick of a herdsman','Hirtenstab'],m:['𐤌','water','Wasser'],n:['𐤍','snake','Schlange'],s:['𐤎','perhaps a pillar','vielleicht ein Pfeiler'],p:['𐤐','mouth','Mund'],r:['𐤓','head','Kopf'],S:['𐤔','tooth','Zahn'],t:['𐤕','mark','Zeichen']}
function consonants(list,{left}){
  const s=map(list,{f:'p',v:'w',T:'t',C:['t','S'],J:'g',Z:'z'}),out=[]
  s.forEach((one,i)=>{
    let k=one.s
    if(/[aeiouäöü]/.test(k)){
      const next=s[i+1]&&/[aeiouäöü]/.test(s[i+1].s)
      if(!i)k='’'
      else if(next&&/[iü]/.test(k))k='j'
      else if(next&&/[uo]/.test(k))k='w'
      else return left.push(one.from)
    }
    const [key,...is]=phoenician[k]
    out.push(sign(key,k==='S'?'sch':k,one.from,is))
  })
  return out
}

function greek(list,{left}){
  const table={a:'Α',ä:'ΑΙ',b:'Β',d:'Δ',e:'Ε',f:'Φ',g:'Γ',i:'Ι',j:'Ι',k:'Κ',l:'Λ',m:'Μ',n:'Ν',o:'Ο',ö:'ΟΙ',p:'Π',r:'Ρ',s:'Σ',S:'Σ',t:'Τ',T:'Θ',u:'ΟΥ',ü:'Υ',v:'ΟΥ',w:'ΟΥ',x:'Χ',z:'Ζ',Z:'Ζ',C:'ΤΣ',J:'ΤΖ'},out=[]
  for(const one of list){
    if(one.s==='h'){left.push(one.from);continue}
    let signs=table[one.s]
    const last=out.at(-1)
    // One letter for ks and ps, and n before k and g is a gamma.
    if(one.s==='s'&&last&&'ΚΠ'.includes(last.say)){const say=last.say==='Κ'?'Ξ':'Ψ';out[out.length-1]={own:capital(say),say,from:last.from+one.from};continue}
    if('kgx'.includes(one.s)&&last?.say==='Ν'){last.say='Γ';last.own=capital('Γ')}
    if(one.twice)signs+=signs
    ;[...signs].forEach((c,i)=>out.push({own:capital(c),say:c,from:i?'':one.from}))
  }
  return out
}

function brahmi(list){
  const s=map(list,{ä:'e',ö:'o',ü:'u',f:'ph',w:'v',z:'j',Z:'j',J:'j',x:'kh',S:'ś',C:'c',T:'th',j:'y'}),out=[]
  for(const {c,v,from} of syllables(s)){
    if(!v&&/^[nm]$/.test(c)&&out.length){out.push({own:{w:0,box:[0,-900,0,-700],d:'M10 -800h.1',line:150},say:'ṃ',from,above:true});continue}
    out.push(sign(c+(v||'a'),c+(v||'(a)'),from))
  }
  return out
}

function latin(list,{word}){
  const table={j:'I',u:'V',w:'V',k:'C',ß:'SS',ä:'AE',æ:'AE',ö:'OE',œ:'OE',ø:'OE',ü:'V',š:'S',č:'C',ć:'C',ž:'Z',ç:'C',ñ:'N',ń:'N',ś:'S',ź:'Z',ż:'Z',ş:'S'}
  return [...word].flatMap(c=>[...table[c]||c.toUpperCase()].map((say,i)=>({own:capital(say),say,from:i?'':c})))
}

const elderNames={ᚠ:['cattle','Vieh'],ᚢ:['aurochs','Auerochse'],ᚦ:['giant','Riese'],ᚨ:['a god','ein Gott'],ᚱ:['ride','Ritt'],ᚲ:['perhaps a sore','vielleicht ein Geschwür'],ᚷ:['gift','Gabe'],ᚹ:['joy','Wonne'],ᚺ:['hail','Hagel'],ᚾ:['need','Not'],ᛁ:['ice','Eis'],ᛃ:['year, harvest','Jahr, Ernte'],ᛈ:['unknown','unbekannt'],ᛊ:['sun','Sonne'],ᛏ:['the god Tyr','der Gott Tyr'],ᛒ:['birch','Birke'],ᛖ:['horse','Pferd'],ᛗ:['man','Mensch'],ᛚ:['water','Wasser'],ᛜ:['the god Ing','der Gott Ing'],ᛟ:['inherited land','Erbbesitz'],ᛞ:['day','Tag'],
  ᚬ:['a god','ein Gott'],ᚴ:['a sore','ein Geschwür'],ᚼ:['hail','Hagel'],ᛅ:['year, harvest','Jahr, Ernte'],ᛋ:['sun','Sonne'],ᛘ:['man','Mensch'],ᛦ:['yew','Eibe']}
const rune=(k,say,from)=>sign(k,say,from,elderNames[k])
function elder(list,{german}){
  const s=map(list,{ä:'e',ö:'o',ü:'u',v:'w',x:'h',S:'s',Z:'s',z:german?['t','s']:'s',C:['t','s'],J:'j'})
  const table={f:'ᚠ',u:'ᚢ',T:'ᚦ',a:'ᚨ',r:'ᚱ',k:'ᚲ',g:'ᚷ',w:'ᚹ',h:'ᚺ',n:'ᚾ',i:'ᛁ',j:'ᛃ',p:'ᛈ',s:'ᛊ',t:'ᛏ',b:'ᛒ',e:'ᛖ',m:'ᛗ',l:'ᛚ',o:'ᛟ',d:'ᛞ'},out=[]
  s.forEach((one,i)=>{
    if(one.s==='g'&&s[i-1]?.s==='n'&&!s[i-1].twice){out.pop();return out.push(rune('ᛜ','ng',s[i-1].from+one.from))}
    out.push(rune(table[one.s],one.s==='T'?'th':one.s,one.from))
  })
  return out
}
// The Viking age had only sixteen runes, so one of them had to do for several sounds.
function younger(list,{german}){
  const table={f:'ᚠ',u:'ᚢ',o:'ᚢ',ö:'ᚢ',ü:'ᚢ',v:'ᚢ',w:'ᚢ',T:'ᚦ',a:'ᛅ',ä:'ᛅ',r:'ᚱ',k:'ᚴ',g:'ᚴ',x:'ᚴ',h:'ᚼ',n:'ᚾ',i:'ᛁ',e:'ᛁ',j:'ᛁ',J:'ᛁ',s:'ᛋ',S:'ᛋ',Z:'ᛋ',t:'ᛏ',d:'ᛏ',b:'ᛒ',p:'ᛒ',m:'ᛘ',l:'ᛚ'}
  const say={ᚢ:'u',ᚴ:'k',ᛁ:'i',ᛏ:'t',ᛒ:'b',ᛅ:'a',ᛋ:'s',ᚦ:'th'}
  return map(list,{z:german?['t','s']:'s',C:['t','s']}).map(one=>rune(table[one.s],say[table[one.s]]||one.s,one.from))
}

const trees={B:['birch','Birke'],L:['perhaps rowan','vielleicht Eberesche'],V:['alder','Erle'],S:['willow','Weide'],N:['branch','Gabelzweig'],H:['fear','Furcht'],D:['oak','Eiche'],T:['metal bar','Metallbarren'],C:['hazel','Hasel'],Q:['perhaps bush','vielleicht Strauch'],M:['neck','Nacken'],G:['field','Feld'],NG:['killing','Töten'],R:['redness','Röte'],A:['unknown','unbekannt'],O:['ash tree','Esche'],U:['earth','Erde'],E:['unknown','unbekannt'],I:['unknown','unbekannt']}
function ogham(list,{german}){
  const table={a:'A',ä:'E',b:'B',d:'D',e:'E',f:'V',g:'G',h:'H',i:'I',j:'I',k:'C',l:'L',m:'M',n:'N',o:'O',ö:'O',p:'B',r:'R',s:'S',S:'S',Z:'S',t:'T',T:'T',u:'U',ü:'U',v:'V',w:'V',x:'C',J:'G'}
  const out=[]
  for(const one of map(list,{z:german?['t','s']:'s',C:['t','s']})){
    const last=out.at(-1),c=table[one.s]
    if(c==='V'&&last?.say==='C'&&one.s==='w'){Object.assign(last,{say:'Q',own:notch('Q'),is:trees.Q});continue}
    if(c==='G'&&last?.say==='N'){Object.assign(last,{say:'NG',own:notch('NG'),is:trees.NG,from:last.from+one.from});continue}
    out.push({own:notch(c),say:c,from:one.from,is:trees[c]})
  }
  return out
}

function kufic(list,{left}){
  const s=map(list,{p:'b',v:'f',C:['t','S'],Z:'J'}),letters=[]
  const table={b:'ب',t:'ت',T:'ث',J:'ج',h:'ه',x:'خ',d:'د',r:'ر',z:'ز',s:'س',S:'ش',g:'غ',f:'ف',k:'ك',l:'ل',m:'م',n:'ن',w:'و',j:'ي'}
  const many=s.filter(one=>/[aeiouäöü]/.test(one.s)).length>1
  s.forEach((one,i)=>{
    const put=(k,say,from)=>letters.push({k,say,from})
    if(/[aä]/.test(one.s))return put('ا','a',one.from)
    if(/[eiouöü]/.test(one.s)){
      const say=/[eiü]/.test(one.s)?'i':'u'
      if(one.s==='e'&&i&&i===s.length-2&&many)return left.push(one.from)
      if(!i){put('ا','’',one.from);if(one.s==='e')return}
      return put(say==='i'?'ي':'و',say,i?one.from:'')
    }
    put(table[one.s],({S:'sch',T:'th',J:'dsch',x:'ch',g:'gh'})[one.s]||one.s,one.from)
  })
  const open='ادذرزو',out=[]
  let joined=false
  for(let i=0;i<letters.length;i++){
    let one=letters[i]
    if(one.k==='ل'&&letters[i+1]?.k==='ا'){one={k:'لا',say:'la',from:one.from+letters[i+1].from};i++}
    const ends=one.k==='لا'||open.includes(one.k),more=!ends&&i<letters.length-1
    out.push({...one,k:one.k+(joined?more?'m':'f':more?'i':'0')})
    joined=more
  }
  return out
}

const kanaRows={'':'アイウエオ',k:'カキクケコ',g:'ガギグゲゴ',s:'サシスセソ',z:'ザジズゼゾ',t:'タチツテト',d:'ダヂヅデド',n:'ナニヌネノ',h:'ハヒフヘホ',b:'バビブベボ',p:'パピプペポ',m:'マミムメモ',r:'ラリルレロ',j:'ヤ ユ ヨ',w:'ワ   '}
const kanaPairs={j:{i:'イ',e:'イェ'},w:{i:'ウィ',u:'ウ',e:'ウェ',o:'ウォ'},f:{a:'ファ',i:'フィ',u:'フ',e:'フェ',o:'フォ'},v:{a:'ヴァ',i:'ヴィ',u:'ヴ',e:'ヴェ',o:'ヴォ'},S:{a:'シャ',i:'シ',u:'シュ',e:'シェ',o:'ショ'},C:{a:'チャ',i:'チ',u:'チュ',e:'チェ',o:'チョ'},J:{a:'ジャ',i:'ジ',u:'ジュ',e:'ジェ',o:'ジョ'},
  ts:{a:'ツァ',i:'ツィ',u:'ツ',e:'ツェ',o:'ツォ'},t:{i:'ティ',u:'トゥ'},d:{i:'ディ',u:'ドゥ'}}
function katakana(list,{german}){
  const s=map(list,{l:'r',T:'s',Z:'J',...german?{z:'ts'}:{}}).map(one=>({...one,v:'aeiouäöü'.includes(one.s)})),out=[]
  const put=(text,say,from)=>[...text].forEach((k,i)=>out.push(sign(k,i?'':say,i?'':from)))
  syllables(s).forEach(({c,v,from,twice},i,all)=>{
    const before=all[i-1]?.v
    if(c==='r'&&!v&&before&&(i===all.length-1&&before==='e'||!german)){
      // The e before a last r becomes a long a: Pētā.
      if(i===all.length-1&&before==='e'){
        const last=out.at(-1)?.k,row=Object.values(kanaRows).find(r=>r[3]===last)
        if(row)Object.assign(out.at(-1),{k:row[0],say:out.at(-1).say.slice(0,-1)+'a'})
      }
      return put('ー',':',from)
    }
    if(twice&&before&&'kptCdgb'.includes(c))put('ッ','‘','')
    if(c==='n'&&(!v||twice)){put('ン','n',v?from[0]:from);if(!v)return}
    if(!v)v=c==='x'?all[i-1]?.v==='a'?'a':all[i-1]?.v==='o'?'o':'i':c==='C'||c==='J'?'i':'td'.includes(c)?'o':'u'
    if(c==='x')c='h'
    const say=({S:'sh',C:'ch',J:'j',j:'y'}[c]||c)
    if(v==='ä')v='e'
    if(v==='ö')v=c?'e':'e'
    if(v==='ü'){
      if(!c||c==='j')return put('ユ','yu',from)
      const small=kanaPairs[c]?.i?.[0]||kanaRows[c]?.[1]
      return 'SCJ'.includes(c)?put(kanaPairs[c].u,say+'u',from):put((c==='t'?'テ':c==='d'?'デ':small)+'ュ',say+'yu',from)
    }
    put(kanaPairs[c]?.[v]||kanaRows[c]['aiueo'.indexOf(v)],say+v,from.length>1&&/ee|ie|oo|ou/.test(from)?from:from)
    if(/ee|ie|oo|ou/.test(from))out.push(sign('ー',':',''))
  })
  return out
}

const azbuka={Ⰰ:['I','ich'],Ⰱ:['letters','Buchstaben'],Ⰲ:['know','wissen'],Ⰳ:['speak','sprich'],Ⰴ:['good','gut'],Ⰵ:['is','ist'],Ⰶ:['live','lebt'],Ⰸ:['earth','Erde'],Ⰻ:['and','und'],Ⰽ:['how','wie'],Ⰾ:['people','Leute'],Ⰿ:['think','denkt'],Ⱀ:['our','unser'],Ⱁ:['he','er'],Ⱂ:['peace','Frieden'],Ⱃ:['speak out','sprich aus'],Ⱄ:['word','Wort'],Ⱅ:['firm','fest']}
function glagolitic(list){
  const table={a:'Ⰰ',ä:'Ⰵ',b:'Ⰱ',v:'Ⰲ',w:'Ⰲ',g:'Ⰳ',d:'Ⰴ',e:'Ⰵ',Z:'Ⰶ',J:'Ⰼ',z:'Ⰸ',i:'Ⰻ',j:'Ⰻ',k:'Ⰽ',l:'Ⰾ',m:'Ⰿ',n:'Ⱀ',o:'Ⱁ',ö:'Ⱁ',p:'Ⱂ',r:'Ⱃ',s:'Ⱄ',t:'Ⱅ',T:'Ⱅ',u:'Ⱆ',ü:'Ⱆ',f:'Ⱇ',x:'Ⱈ',h:'Ⱈ',C:'Ⱍ',S:'Ⱎ'}
  const out=list.map(one=>sign(table[one.s],{S:'sch',C:'tsch',w:'v',h:'ch',x:'ch',T:'t',J:'dj',Z:'zh',ä:'e',ö:'o',ü:'u',j:'i'}[one.s]||one.s,one.from,azbuka[table[one.s]]))
  // No word ended in a consonant: a short vowel, the jer, closed it.
  if(list.length&&!'aeiouäöü'.includes(list.at(-1).s))out.push(sign('Ⱏ','ъ','',['a short, dull vowel','ein kurzer, dumpfer Vokal']))
  return out
}

function textura(list,{raw}){
  const plain=[...raw.normalize('NFC')].flatMap(c=>'äöüÄÖÜßA'.includes(c)?[c]:[...({æ:'ae',Æ:'Ae',ø:'ö',Ø:'Ö',å:'a',Å:'A',œ:'oe',Œ:'Oe',ł:'l',Ł:'L',đ:'d',Đ:'D',ð:'d',þ:'th',Þ:'Th'}[c]||c.normalize('NFD')[0])])
  return plain.filter(c=>/[A-Za-zäöüßÄÖÜ]/.test(c)).map((c,i,all)=>{
    if(!i)c=c==='ß'?c:c.toUpperCase()
    else if(c!=='ß')c=c.toLowerCase()
    // The long s stood everywhere but at the end.
    return sign(c==='s'&&i<all.length-1?'ſ':c,c,c)
  })
}

function hangul(list){
  const s=map(list,{f:'p',x:'h',Z:'J',T:'s'}).map(one=>({...one,v:'aeiouäöü'.includes(one.s)}))
  const first={k:'ㅋ',g:'ㄱ',t:'ㅌ',d:'ㄷ',p:'ㅍ',b:'ㅂ',v:'ㅸ',z:'ㅿ',s:'ㅅ',S:'ㅅ',C:'ㅊ',J:'ㅈ',h:'ㅎ',r:'ㄹ',l:'ㄹ',m:'ㅁ',n:'ㄴ','':'ㅇ'},last={k:'ㄱ',g:'ㄱ',t:'ㄷ',d:'ㄷ',p:'ㅂ',b:'ㅂ',m:'ㅁ',n:'ㄴ',l:'ㄹ',r:'ㄹ'}
  const vowel={a:'ㅏ',e:'ㅔ',i:'ㅣ',o:'ㅗ',u:'ㅜ',ä:'ㅐ',ö:'ㅚ',ü:'ㅠ'},soft={a:'ㅑ',e:'ㅖ',i:'ㅣ',o:'ㅛ',u:'ㅠ',ä:'ㅖ',ö:'ㅛ',ü:'ㅠ'},round={a:'ㅘ',e:'ㅞ',i:'ㅟ',o:'ㅝ',u:'ㅜ',ä:'ㅙ',ö:'ㅝ',ü:'ㅟ'}
  const out=[]
  for(let i=0;i<s.length;){
    let c='',set=vowel,from='',say=''
    if(!s[i].v){c=s[i].s;from+=s[i].from;say+=c;i++
      if(s[i]&&!s[i].v&&(s[i].s==='j'||s[i].s==='w')&&s[i+1]?.v&&c!=='j'&&c!=='w'){set=s[i].s==='j'?soft:round;from+=s[i].from;say+=s[i].s;i++}
    }
    if(c==='j'||c==='w'){set=c==='j'?soft:round;c=''}
    if(c==='S')set=soft
    let v='ㅡ'
    if(s[i]?.v){v=set[s[i].s];from+=s[i].from;say+=s[i].s;i++}
    else{say+=set===vowel?'ŭ':'i';if(set===soft)v='ㅣ';if(set===round)v='ㅜ'}
    let end=''
    const next=s[i]
    if(next&&!next.v&&last[next.s]&&v!=='ㅡ'&&(!s[i+1]?.v||next.twice&&'mn'.includes(next.s))){
      end=next.s==='n'&&s[i+1]&&'kg'.includes(s[i+1].s)?'ㆁ':last[next.s]
      say+=end==='ㆁ'?'ng':next.s;from+=next.twice&&s[i+1]?.v?next.from[0]:next.from
      if(next.twice&&s[i+1]?.v)s[i]={...next,twice:false,from:next.from.slice(1)};else i++
      if(end==='ㆁ'&&s[i]?.s==='g'&&!s[i+1]?.v){from+=s[i].from;i++}
    }
    say=say.replace('S','sh').replace('C','ch').replace('J','j')
    out.push({own:block(first[c],v,end),say,from,parts:[first[c],v,end].filter(Boolean).join(' ')})
  }
  return out
}

const braille=(list,{word})=>[...word].map(c=>({æ:'ä',œ:'ö',ø:'ö',š:'s',č:'c',ć:'c',ž:'z',ç:'c',ñ:'n',ń:'n',ś:'s',ź:'z',ż:'z',ş:'s'}[c]||c)).map(c=>({own:cell(c),say:c,from:c}))

/** The sixteen, in the order of their age. way: how the signs run. on: the thing they are written on, see surface.js. */
export const scripts=[
  {id:'cuneiform',way:'lines',on:'clay',spell:cuneiform,name:['Cuneiform','Keilschrift'],when:['Babylon, about 1750 BCE','Babylon, um 1750 v. Chr.'],
    text:['Pressed into wet clay with a cut reed. Each sign is a syllable, so your name falls apart into pieces such as ma, ri and a.','Mit einem geschnittenen Rohr in feuchten Ton gedrückt. Jedes Zeichen ist eine Silbe, Ihr Name zerfällt also in Stücke wie ma, ri und a.'],
    note:['Babylonian had no o and no f, so u and p stand in. Two consonants in a row need a helping vowel.','Das Babylonische kannte kein o und kein f, dafür stehen u und p. Zwei Konsonanten hintereinander brauchen einen Hilfsvokal.']},
  {id:'hieroglyphs',way:'squares',on:'papyrus',spell:hieroglyphs,name:['Hieroglyphs','Hieroglyphen'],when:['Egypt, about 250 BCE','Ägypten, um 250 v. Chr.'],
    text:['Written with the signs for single sounds, as Egyptian scribes did with foreign names such as Ptolemy and Cleopatra. Small signs share a square.','Mit den Zeichen für einzelne Laute geschrieben, so wie ägyptische Schreiber es mit fremden Namen wie Ptolemaios und Kleopatra taten. Kleine Zeichen teilen sich ein Quadrat.'],
    note:['Egyptian did not write vowels. For Greek names scribes used a few weak consonants instead, and a short e was often left out. The ring belongs to kings and queens only.','Das Ägyptische schrieb keine Vokale. Für griechische Namen nahmen die Schreiber ein paar schwache Konsonanten, ein kurzes e fiel oft weg. Der Ring steht nur Königen und Königinnen zu.']},
  {id:'linearb',way:'lines',on:'leaf',spell:linearb,name:['Linear B','Linear B'],when:['Knossos and Pylos, about 1250 BCE','Knossos und Pylos, um 1250 v. Chr.'],
    text:['The oldest writing in Greek, scratched into clay by the clerks of the Mycenaean palaces. It knows only open syllables.','Die älteste Schrift für das Griechische, von den Schreibern der mykenischen Paläste in Ton geritzt. Sie kennt nur offene Silben.'],
    note:['l and r share their signs, b becomes p and g becomes k. An n, r, l or s at the end of a syllable was simply not written.','l und r teilen sich ihre Zeichen, aus b wird p und aus g wird k. Ein n, r, l oder s am Ende einer Silbe wurde einfach nicht geschrieben.']},
  {id:'phoenician',way:'right',on:'basalt',spell:consonants,name:['Phoenician','Phönizisch'],when:['Byblos and Tyre, about 850 BCE','Byblos und Tyros, um 850 v. Chr.'],
    text:['The mother of our alphabet: 22 letters, each named after a thing. It is read from right to left.','Die Mutter unseres Alphabets: 22 Buchstaben, jeder nach einer Sache benannt. Man liest von rechts nach links.'],
    note:['Only consonants were written, the reader knew the vowels. A name that begins with a vowel gets an aleph, a catch in the throat.','Geschrieben wurden nur die Konsonanten, die Vokale kannte der Leser. Ein Name mit einem Vokal am Anfang bekommt ein Aleph, einen Knacklaut.']},
  {id:'greek',way:'lines',on:'marble',spell:greek,name:['Greek','Griechisch'],when:['Athens, about 400 BCE','Athen, um 400 v. Chr.'],
    text:['The Greeks took over the Phoenician letters and made some of them into vowels. For the first time a script wrote everything one hears.','Die Griechen übernahmen die phönizischen Buchstaben und machten aus einigen Vokale. Zum ersten Mal schrieb eine Schrift alles, was man hört.'],
    note:['The sound h had no letter of its own any more. Greeks wrote a foreign v or w as ΟΥ, as in ΟΥΑΛΕΡΙΟΣ for Valerius.','Der Laut h hatte keinen eigenen Buchstaben mehr. Ein fremdes v oder w schrieben die Griechen als ΟΥ, wie in ΟΥΑΛΕΡΙΟΣ für Valerius.']},
  {id:'brahmi',way:'lines',on:'sandstone',spell:brahmi,name:['Brahmi','Brahmi'],when:['India, about 250 BCE','Indien, um 250 v. Chr.'],
    text:['King Ashoka had his edicts cut into rocks and polished pillars. Almost every script of India, Tibet and Southeast Asia descends from it.','König Ashoka ließ seine Edikte in Felsen und polierte Säulen hauen. Fast jede Schrift Indiens, Tibets und Südostasiens stammt davon ab.'],
    note:['A bare letter sounds with an a. Small strokes turn it into i, u, e or o. A consonant without a vowel is shown here with its a in brackets.','Ein bloßer Buchstabe klingt mit einem a. Kleine Striche machen daraus i, u, e oder o. Ein Konsonant ohne Vokal steht hier mit seinem a in Klammern.']},
  {id:'latin',way:'lines',on:'limestone',spell:latin,name:['Latin','Latein'],when:['Rome, about 100 CE','Rom, um 100 n. Chr.'],
    text:['The capitals we still use. Painters drew them with a flat brush, masons cut them, and the grooves were filled with red.','Die Großbuchstaben, die wir noch benutzen. Maler zeichneten sie mit dem flachen Pinsel vor, Steinmetzen schlugen sie ein, und die Rillen wurden rot ausgemalt.'],
    note:['There was no J, U or W: I and V did for them. K was so rare that C takes its place here.','J, U und W gab es nicht, I und V standen auch dafür. K war so selten, dass hier C an seine Stelle tritt.']},
  {id:'elder',font:'runes',way:'lines',on:'bone',spell:elder,name:['Elder runes','Ältere Runen'],when:['The North, about 400 CE','Der Norden, um 400 n. Chr.'],
    text:['Twenty-four runes, made for cutting across the grain of wood. Most that survive are names, on combs, brooches and spearheads.','Vierundzwanzig Runen, gemacht zum Schneiden quer zur Holzfaser. Die meisten erhaltenen Inschriften sind Namen, auf Kämmen, Fibeln und Lanzenspitzen.'],
    note:['The names of the runes come from poems written down centuries later. Their older forms are worked out, not found.','Die Namen der Runen stammen aus Gedichten, die Jahrhunderte später aufgeschrieben wurden. Ihre älteren Formen sind erschlossen, nicht gefunden.']},
  {id:'ogham',way:'up',on:'menhir',spell:ogham,name:['Ogham','Ogham'],when:['Ireland, about 450 CE','Irland, um 450 n. Chr.'],
    text:['Strokes along the edge of a standing stone, read from the bottom upwards. Nearly every ogham stone names a man and his father.','Kerben an der Kante eines stehenden Steins, von unten nach oben gelesen. Fast jeder Ogham-Stein nennt einen Mann und seinen Vater.'],
    note:['Early ogham had no p, so b stands in. The names of the letters come from medieval books.','Das frühe Ogham hatte kein p, dafür steht b. Die Namen der Buchstaben stammen aus Büchern des Mittelalters.']},
  {id:'kufic',way:'joined',on:'parchment',spell:kufic,name:['Kufic Arabic','Kufisches Arabisch'],when:['Kufa and Kairouan, about 850 CE','Kufa und Kairouan, um 850 n. Chr.'],
    text:['The angular hand of the oldest Qur’ans. Letters hold on to their neighbours and change their shape for it. It is read from right to left.','Die kantige Hand der ältesten Korane. Die Buchstaben halten sich an ihren Nachbarn fest und ändern dafür ihre Gestalt. Man liest von rechts nach links.'],
    note:['Vowels of foreign names are written with the letters for long vowels. Early manuscripts often left out the dots shown here. Arabic has no p and no v.','Die Vokale fremder Namen stehen als lange Vokale da. Frühe Handschriften ließen die Punkte oft weg, die hier stehen. Das Arabische hat kein p und kein v.']},
  {id:'glagolitic',way:'lines',on:'limestone2',spell:glagolitic,name:['Glagolitic','Glagolitisch'],when:['Moravia and Krk, about 1100 CE','Mähren und Krk, um 1100 n. Chr.'],
    text:['The first script for a Slavic language, devised around 863 by Constantine, called Cyril. Cyrillic came a little later and took over.','Die erste Schrift für eine slawische Sprache, um 863 von Konstantin geschaffen, genannt Kyrill. Das Kyrillische kam wenig später und setzte sich durch.'],
    note:['The names of the letters are words: I, letters, know. The letter at the end of some names is the jer, which closed every word that ended in a consonant.','Die Namen der Buchstaben sind Wörter: ich, Buchstaben, wissen. Am Ende mancher Namen steht das Jer, das jedes Wort schloss, das auf einen Konsonanten endete.']},
  {id:'younger',font:'runes',way:'band',on:'runestone',spell:younger,name:['Viking runes','Wikingerrunen'],when:['Denmark, about 970 CE','Dänemark, um 970 n. Chr.'],
    text:['The Vikings made do with sixteen runes. The band goes on with “risti runaR”, carved the runes, as masters signed their work.','Die Wikinger kamen mit sechzehn Runen aus. Das Band fährt fort mit „risti runaR“, ritzte die Runen, so wie Meister ihr Werk signierten.'],
    note:['One rune stood for t and d, one for k and g, one for b and p, one for u, o and v. The reader had to guess.','Eine Rune stand für t und d, eine für k und g, eine für b und p, eine für u, o und v. Der Leser musste raten.']},
  {id:'katakana',way:'columns',on:'paper',spell:katakana,name:['Katakana','Katakana'],when:['Japan, since the 9th century','Japan, seit dem 9. Jahrhundert'],
    text:['Monks reading Chinese texts noted the sound with pieces of characters, and a syllabary grew out of it. Foreign names are still written in it.','Mönche, die chinesische Texte lasen, notierten die Aussprache mit Teilen von Schriftzeichen. Daraus wurde eine Silbenschrift, in der fremde Namen bis heute stehen.'],
    note:['Spelled by today’s rules, which are young: a monk of the 9th century would have known no sign for v or for a long vowel.','Nach heutigen Regeln geschrieben, und die sind jung: Ein Mönch des 9. Jahrhunderts kannte kein Zeichen für v oder für einen langen Vokal.']},
  {id:'textura',way:'lines',on:'print',spell:textura,name:['Textura','Textura'],when:['Mainz, about 1455','Mainz, um 1455'],
    text:['The dense, upright book hand that Gutenberg cast in metal for his Bible. The red initial was added by hand.','Die dichte, aufrechte Buchschrift, die Gutenberg für seine Bibel in Metall goss. Die rote Initiale kam von Hand dazu.'],
    note:['An s inside a word has the long form that looks like an f. The type here is a modern one in the same style, not Gutenberg’s own.','Ein s im Wort hat die lange Form, die wie ein f aussieht. Die Schrift hier ist eine heutige im gleichen Stil, nicht Gutenbergs eigene.']},
  {id:'hangul',way:'columns',on:'paper2',spell:hangul,name:['Hangul','Hangul'],when:['Korea, 1446','Korea, 1446'],
    text:['King Sejong gave his people a script one can learn in a morning. Letters stand together in a block for each syllable, and some of them show how the mouth forms the sound.','König Sejong gab seinem Volk eine Schrift, die man an einem Vormittag lernt. Die Buchstaben stehen für jede Silbe in einem Block, und einige zeigen, wie der Mund den Laut bildet.'],
    note:['Drawn as in the book of 1446, with round dots and two letters for v and z that Korean has since given up. Our spelling of foreign names is a simplified one.','Gezeichnet wie im Buch von 1446, mit runden Punkten und zwei Buchstaben für v und z, die das Koreanische aufgegeben hat. Die Schreibung fremder Namen ist hier vereinfacht.']},
  {id:'braille',way:'lines',on:'embossed',spell:braille,name:['Braille','Brailleschrift'],when:['Paris, 1829','Paris, 1829'],
    text:['Louis Braille was twenty when he published his script of six raised dots. It fits under a fingertip.','Louis Braille war zwanzig, als er seine Schrift aus sechs erhabenen Punkten veröffentlichte. Ein Zeichen passt unter eine Fingerkuppe.'],
    note:['The letter w came later, since French hardly needed it. Umlauts follow the German system.','Das w kam später hinzu, weil das Französische es kaum brauchte. Umlaute folgen dem deutschen System.']}
]
