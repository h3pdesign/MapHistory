// The tunes of the museum of music. A tune is a list of voices, a voice a row of notes: name, octave, and after the colon its beats, which then stay until another
// number comes. # and b raise and lower by a semitone, ~ lowers by a quarter tone. n3 is the fourth note of an instrument with a scale of its own, r a rest, + a chord.
const steps={c:0,d:2,e:4,f:5,g:7,a:9,b:11}
export const pitch=(word,scale)=>{
  if(word[0]==='n')return scale[+word.slice(1)]
  const [,name,sign,octave]=word.match(/^([a-g])(#|b|~)?(\d)$/)
  return 12*(+octave+1)+steps[name]+({'#':1,b:-1,'~':-.5}[sign]||0)
}
/** Every note of a tune as {at, length, note}, in seconds, first to last. up moves it by semitones. */
export function read({voices,beat,up=0},scale){
  const list=[]
  for(const voice of voices){
    let at=0,beats=1
    for(const word of voice.trim().split(/\s+/)){
      if(word==='|')continue
      const [what,long]=word.split(':');if(long)beats=+long
      if(what!=='r')for(const name of what.split('+'))list.push({at:at*60/beat,length:beats*60/beat,note:/^[a-z]{3}/.test(name)?name:pitch(name,scale)+up})
      at+=beats
    }
  }
  return list.sort((a,b)=>a.at-b.at)
}
export const endOf=list=>Math.max(...list.map(n=>n.at+n.length))

const alberti=(...bars)=>bars.map(b=>{const [a,c,e]=b.split(',');return `${a}:.5 ${e} ${c} ${e}`}).join(' ')
const chords={Am:'a2 e3 a3 c4 e4',C:'c3 e3 g3 c4 e4',D:'d3 a3 d3 a3 d4',F:'f2 c3 f3 a3 c4',E:'e2 b2 e3 g#3 b3'}
const broken=row=>row.split(' ').map(name=>{const [a,b,c,d,e]=chords[name].split(' ');return `${a}:1 ${c} ${d} ${e} ${d} ${c}`}).join(' ')

/** The one tune that many of the instruments share, in C. */
export const shared={beat:132,voices:['c4:1 c4 g4 g4 a4 a4 g4:2 f4:1 f4 e4 e4 d4 d4 c4:2 g4:1 g4 f4 f4 e4 e4 d4:2 g4:1 g4 f4 f4 e4 e4 d4:2 c4:1 c4 g4 g4 a4 a4 g4:2 f4:1 f4 e4 e4 d4 d4 c4:2']}

// name: what it is called, of: who made it and when. ours marks a new phrase made for this museum, where no old melody is known or sure.
const ours=(en,de)=>({ours:true,name:[en,de]})
export const tunes={
  boneflute:{...ours('A call for five finger holes','Ein Ruf für fünf Grifflöcher'),beat:84,voices:['n0:1.5 n2:.5 n3:2 r:.5 n4:.5 n3 n2 n1:1 n0:2 r:.5 n0:.25 n1 n2:.5 n3 n5:1.5 n4:.5 n3:1 n2:.5 n1 n0:2.5']},
  bulllyre:{...ours('Eleven strings, up and down','Elf Saiten, hinauf und hinab'),beat:104,voices:['n0+n4:1 n2:.5 n4 n7:1 n4 | n1+n5:1 n3:.5 n5 n8:1 n5 | n2+n6:1 n4:.5 n6 n9:1 n8 | n7+n3:1 n5 n4:2 | n10:.5 n9 n8 n7 n6 n5 n4 n3 n4+n0:1 n2 n0+n7:3']},
  lur:{...ours('Two calls across the bog','Zwei Rufe über das Moor'),beat:66,voices:['n0:1 n1 n2:2 n1:.5 n2 n3:1.5 n2:.5 n4:3 r:.5 n5:1 n4:.5 n3 n2:1 n1 n2:.5 n1 n0:3']},
  bells:{name:['Mo Li Hua, the jasmine flower','Mo Li Hua, die Jasminblüte'],of:['Chinese song known since the 18th century, far younger than the bells','Chinesisches Lied, seit dem 18. Jahrhundert bekannt und viel jünger als die Glocken'],beat:76,voices:['e4:1 e4:.5 g4 a4 c5 c5 a4 g4:1 g4:.5 a4 g4:2 | e4:1 e4:.5 g4 a4 c5 c5 a4 g4:1 g4:.5 a4 g4:2 | g4:1 g4 g4 e4:.5 g4 a4:1 a4 g4:2 | e4:1 d4:.5 e4 g4:1 e4:.5 d4 c4:1 c4:.5 d4 c4:2 | e4:.5 d4 c4 e4 d4:1.5 e4:.5 g4:1 a4:.5 c5 g4:2 | d4:1 e4:.5 g4 d4 e4 c4 a3 g3:3']},
  kithara:{name:['The song of Seikilos','Das Lied des Seikilos'],of:['Words and notes stand on a Greek gravestone of the 1st or 2nd century','Worte und Noten stehen auf einem griechischen Grabstein des 1. oder 2. Jahrhunderts'],beat:150,up:-12,voices:['a4:1 b4:2 b4:3 c#5:1 d5 b4 d5:3 c#5:2 b4:1 d5 c#5 b4 a4:2 b4:1 g4:2 a4:1 c#5 b4 d5 c#5 d5 c#5 a4 b4 g4:2 a4:1 c#5 b4 d5 b4 c#5:2 a4:1 a4 a4 f#4 e4:3']},
  hydraulis:{...ours('An entry for the arena','Ein Einzug für die Arena'),beat:112,voices:['c4:1 g4 g4:.5 a4 b4:1 c5:2 b4:1 a4 g4:3 r:1 | e4:1 f4 g4:.5 a4 b4 c5 d5:2 c5:1 b4 c5:4','c4:4 c4 g4 g4 | c4:4 g4 g4:2 g4 c4:4']},
  oud:{...ours('In the mode of Rast','In der Tonart Rast'),beat:92,voices:['c3:1 d3:.5 e~3 f3:1 g3 | a3:.5 g3 f3 e~3 d3:1 c3 | g3:.5 a3 b~3 c4 d4:1 c4 | b~3:.5 a3 g3 a3 g3:2 | f3:.5 g3 f3 e~3 d3 e~3 d3 c3 | g2:1 c3 c3+c4:3']},
  sitar:{...ours('In the raga Yaman','Im Raga Yaman'),beat:80,voices:['b2:.5 d3 e3:2 r:.5 f#3 g3:1.5 f#3:.5 e3:1 d3 e3:2 | b2:.5 d3 e3 f#3 a3:1 b3 c4:2.5 r:.5 | b3:.5 a3 g3 f#3 e3 d3 e3:1 b2:.5 d3 c3:3']},
  qin:{...ours('Sliding tones for seven strings','Gleitende Töne für sieben Saiten'),beat:58,voices:['c2:1 g2 c3:2 d3:.5 f3 g3:2 f3:.5 d3 c3:2 | a2:1 c3:.5 d3 f3:1 g3 a3:.5 g3 f3 d3 c3:2 | g2:1 a2:.5 c3 d3:1 c3 c2+c3:3']},
  mbira:{...ours('A round of four times twelve beats','Ein Kreislauf aus viermal zwölf Schlägen'),beat:330,voices:['n14:1 n18 n16 n14 n18 n16 n14 n18 n16 n14 n18 n16 n15 n19 n17 n15 n19 n17 n15 n19 n17 n15 n19 n17 n14 n18 n16 n14 n18 n16 n17 n19 n21 n17 n19 n21 n16 n18 n20 n16 n18 n20 n15 n17 n19 n15 n17 n19 n14+n21:3'.replace(/(.+) (n14\+n21:3)/,'$1 $1 $2'),'n0:3 n7 n4:1.5 n7 n2:3 n1 n8 n5:1.5 n8 n3:3 n0 n7 n3:1.5 n10 n5:3 n2 n9 n1:1.5 n8 n4:3'.replace(/(.+)/,'$1 $1 n0')]},
  gamelan:{...ours('Sixteen beats to one gong','Sechzehn Schläge bis zum Gong'),beat:108,voices:['n3:1 n2 n3 n1 n3 n2 n3 n5 n6 n5 n4 n3 n4 n3 n2 n1 n3 n2 n3 n1 n3 n2 n3 n5 n6 n5 n4 n3 n4 n3 n2 n1:3'.replace(/n(\d)/g,(_,i)=>'n'+(+i+2)),'r:3 n1:4 n1 n1 n0 n1 n1 n1 n0']},
  siku:{...ours('Two rows, one tune','Zwei Reihen, eine Melodie'),beat:126,voices:['n0:.5 n2 n4:1 n4:.5 n6 n7:1 n7:.5 n6 n4 n6 n4:1 n2 | n4:.5 n6 n7:1 n9:.5 n7 n9 n10 n9:1 n7:2 | n7:.5 n6 n4:1 n6:.5 n4 n2:1 n4:.5 n2 n0 n2 n0:3']},
  hurdygurdy:{...ours('A round dance over two drones','Ein Reigen über zwei Borduntönen'),beat:190,voices:['d4:1 f4:2 e4:1 d4 e4 f4 g4:2 f4:1 e4:3 | a4:2 g4:1 f4 g4 a4 g4:2 e4:1 d4:3 | a4:2 a4:1 b4 c5 d5 c5:2 a4:1 g4:3 | f4:2 g4:1 a4 g4 f4 e4:2 c4:1 d4:5']},
  lute:{name:['Greensleeves','Greensleeves'],of:['English tune, licensed for print in 1580','Englische Melodie, 1580 zum Druck angemeldet'],beat:150,up:-5,voices:['a4:1 | c5:2 d5:1 e5:1.5 f5:.5 e5:1 | d5:2 b4:1 g4:1.5 a4:.5 b4:1 | c5:2 a4:1 a4:1.5 g#4:.5 a4:1 | b4:2 g#4:1 e4:2 a4:1 | c5:2 d5:1 e5:1.5 f5:.5 e5:1 | d5:2 b4:1 g4:1.5 a4:.5 b4:1 | c5:1.5 b4:.5 a4:1 g#4:1.5 f#4:.5 g#4:1 | a4:3 a4 | g5:3 g5:1.5 f5:.5 e5:1 | d5:2 b4:1 g4:1.5 a4:.5 b4:1 | c5:2 a4:1 a4:1.5 g#4:.5 a4:1 | b4:2 g#4:1 e4:3 | g5:3 g5:1.5 f5:.5 e5:1 | d5:2 b4:1 g4:1.5 a4:.5 b4:1 | c5:1.5 b4:.5 a4:1 g#4:1.5 f#4:.5 g#4:1 | a4:5','r:1 a3+e4:6 g3+d4 a3+e4 e3+b3 a3+e4 g3+d4 a3:3 e3+b3 a3:6 c4+e4 g3+d4 a3+e4 e3+b3 c4+e4 g3+d4 a3:3 e3+b3 a3+e4:5']},
  violin:{name:['Spring, from The Four Seasons','Der Frühling aus den Vier Jahreszeiten'],of:['Antonio Vivaldi, printed in 1725. The opening','Antonio Vivaldi, gedruckt 1725. Der Anfang'],person:'vivaldi',beat:100,voices:['e5:.5 | g#5 g#5 g#5 f#5:.25 e5 b5:1.5 b5:.25 a5 | g#5:.5 g#5 g#5 f#5:.25 e5 b5:1.5 b5:.25 a5 | g#5:.5 a5:.25 b5 a5:.5 g#5 f#5:1.5 e5:.5 | g#5 g#5 g#5 f#5:.25 e5 b5:1.5 b5:.25 a5 | g#5:.5 g#5 g#5 f#5:.25 e5 b5:1.5 b5:.25 a5 | g#5:.5 a5:.25 b5 a5:.5 g#5 f#5 d#5 e5:2']},
  harpsichord:{name:['Minuet in G','Menuett in G'],of:['Christian Petzold, copied in 1725 into the notebook of Anna Magdalena Bach','Christian Petzold, 1725 in das Notenbüchlein der Anna Magdalena Bach eingetragen'],person:'bach',beat:126,voices:['d5:1 g4:.5 a4 b4 c5 | d5:1 g4 g4 | e5 c5:.5 d5 e5 f#5 | g5:1 g4 g4 | c5 d5:.5 c5 b4 a4 | b4:1 c5:.5 b4 a4 g4 | f#4:1 g4:.5 a4 b4 g4 | a4:3 | d5:1 g4:.5 a4 b4 c5 | d5:1 g4 g4 | e5 c5:.5 d5 e5 f#5 | g5:1 g4 g4 | c5 d5:.5 c5 b4 a4 | b4:1 c5:.5 b4 a4 g4 | a4:1 b4:.5 a4 g4 f#4 | g4:3','g3+b3+d4:2 a3:1 | b3:3 | c4 | b3 | a3 | g3 | d4:1 b3 g3 | d4 d3:.5 c4 b3 a3 | b3:2 a3:1 | g3 b3 g3 | c4:3 | b3:1 c4:.5 b3 a3 g3 | a3:2 f#3:1 | g3:2 b3:1 | c4 d4 d3 | g3+g2:3']},
  organ:{name:['Toccata in D minor','Toccata in d-Moll'],of:['Handed down under the name of Johann Sebastian Bach. The opening','Unter dem Namen Johann Sebastian Bachs überliefert. Der Anfang'],person:'bach',beat:72,voices:['a5+a4:.15 g5+g4 a5+a4:1.9 r:.4 g5+g4:.15 f5+f4 e5+e4 d5+d4 c#5+c#4:.6 d5+d4:1.4 r:.7 | a4+a3:.15 g4+g3 a4+a3:1.5 r:.4 e4+e3:.35 f4+f3 c#4+c#3 d4+d3:1.3 r:.7 | a3:.15 g3 a3:1.7 r:.4 g3:.15 f3 e3 d3 c#3:.6 d3:1.4 r:.6 | d2:7 | d2+d3+a3+d4+f#4:3','r:12.1 c#3:5.2','r:12.6 e3:4.7','r:13.1 g3:4.2','r:13.6 a#3:3.7','r:14.1 c#4:3.2','r:14.6 e4:2.7']},
  trumpet:{...ours('A fanfare on natural tones','Eine Fanfare aus Naturtönen'),beat:120,voices:['c4:.5 c4:.25 c4 e4:.5 g4 c5:1 g4 | c5:.5 c5:.25 c5 e5:.5 c5 g5:2 | g5:.5 f#5 g5 a5 g5 e5 f#5 d5 | e5 c5 d5 e5 c5:1 g4:.5 g4 | c5 d5 e5 c5 g5 e5 c6:3']},
  fortepiano:{name:['Sonata in C, K. 545','Sonate in C, KV 545'],of:['Wolfgang Amadeus Mozart, 1788. The opening','Wolfgang Amadeus Mozart, 1788. Der Anfang'],person:'mozart',beat:132,voices:['c5:2 e5:1 g5 | b4:1.5 c5:.25 d5 c5:1 r | a5:2 g5:1 c6 | g5 f5:.75 e5:.125 f5 e5:1 r | c5:2 e5:1 g5 | b4:1.5 c5:.25 d5 c5:1 r | a5:2 g5:1 c6 | g5 f5:.75 e5:.125 f5 e5:3',Array(2).fill(alberti('c4,e4,g4','c4,e4,g4','d4,f4,g4','c4,e4,g4','c4,f4,a4','c4,e4,g4','b3,d4,g4','c4,e4,g4')).join(' ')]},
  armonica:{...shared,name:['Ah ! vous dirai-je, maman','Ah ! vous dirai-je, maman'],of:['French song, printed in 1761, the year in which Franklin built the instrument','Französisches Lied, 1761 gedruckt, in dem Jahr, in dem Franklin das Instrument baute'],beat:92,up:12,voices:[...shared.voices,'c4:4 f4:2 c4 | f4 c4 g3 c4 | c4 f4 c4 g3 | c4 f4 c4 g3 | c4:4 f4:2 c4 | f4 c4 g3 c4']},
  timpani:{name:['Thus Spoke Zarathustra, the drums','Also sprach Zarathustra, die Pauken'],of:['Richard Strauss, 1896. Only the strokes of the drums from the opening','Richard Strauss, 1896. Nur die Paukenschläge des Anfangs'],beat:132,voices:['g2:.66 c3 g2 c3 g2 c3 g2 c3 g2 c3 g2 c3 c3:3 r:1 g2:.66 c3 g2 c3 g2 c3 g2 c3 g2 c3 g2 c3 c3:3']},
  saxophone:{name:['When the Saints Go Marching In','When the Saints Go Marching In'],of:['American spiritual, a standard of the bands of New Orleans','Amerikanisches Spiritual, ein Standard der Kapellen von New Orleans'],beat:176,voices:['f4:1 a4 a#4 c5:4 r:1 f4 a4 a#4 c5:4 r:1 f4 a4 a#4 c5:2 a4 f4 a4 g4:4 r:1 a4 a4 g4 f4:3 f4:1 a4:2 c5:1 c5 a#4:4 r:1 a#4 a4 a#4 c5:2 a4 f4 g4 f4:4']},
  grand:{name:['For Elise','Für Elise'],of:['Ludwig van Beethoven, 1810. The opening','Ludwig van Beethoven, 1810. Der Anfang'],person:'beethoven',beat:138,voices:['e5:.5 d#5 | e5 d#5 e5 b4 d5 c5 | a4:1 r:.5 c4 e4 a4 | b4:1 r:.5 e4 g#4 b4 | c5:1 r:.5 e4 e5 d#5 | e5 d#5 e5 b4 d5 c5 | a4:1 r:.5 c4 e4 a4 | b4:1 r:.5 e4 c5 b4 | a4:2','r:4 | a2:.5 e3 a3 r:1.5 | e2:.5 e3 g#3 r:1.5 | a2:.5 e3 a3 r:1.5 | r:3 | a2:.5 e3 a3 r:1.5 | e2:.5 e3 g#3 r:1.5 | a2:.5 e3 a3:1']},
  theremin:{name:['Largo from the symphony From the New World','Largo aus der Sinfonie Aus der Neuen Welt'],of:['Antonín Dvořák, 1893','Antonín Dvořák, 1893'],beat:50,voices:['e5:.75 g5:.25 g5:1 e5:.75 d5:.25 c5:1 d5:.75 e5:.25 g5:.75 e5:.25 d5:2 | e5:.75 g5:.25 g5:1 e5:.75 d5:.25 c5:1 d5:.75 e5:.25 d5:.75 c5:.25 c5:2']},
  guitar:{name:['House of the Rising Sun','House of the Rising Sun'],of:['American folk song, here only its chords','Amerikanisches Volkslied, hier nur die Akkorde'],beat:230,voices:[broken('Am C D F Am C E E Am C D F Am E Am')+' a2+e3+a3+c4+e4:5']},
  minimoog:{name:['Jesu, Joy of Man’s Desiring','Jesus bleibet meine Freude'],of:['Johann Sebastian Bach, 1723. Wendy Carlos played it in 1968 on Moog’s large synthesiser','Johann Sebastian Bach, 1723. Wendy Carlos spielte es 1968 auf Moogs großem Synthesizer'],person:'bach',beat:225,voices:['g4:1 a4 b4 d5 c5 c5 e5 d5 d5 g5 f#5 g5 d5 b4 g4 a4 b4 c5 d5 e5 d5 c5 b4 a4 b4 g4 f#4 g4 a4 d4 f#4 a4 c5 b4 a4 b4 g4 a4 b4 d5 c5 c5 e5 d5 d5 g5 f#5 g5 d5 b4 g4 a4 b4 e4 d5 c5 b4 a4 g4 d4 g4 f#4 g4:4']}
}
