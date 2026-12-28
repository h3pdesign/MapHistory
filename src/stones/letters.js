// The letters of Roman and Greek inscriptions as the strokes of a chisel. Each glyph is [width, path] on a height of 100, from the top line at 0 to the
// foot line at 100. Stone cutters used capitals only, so a small letter here names an old or unusual form.
const glyphs={
  A:[78,'M4 100L39 0L74 100M17 66H61'],B:[60,'M10 100V0H28C62 0 62 47 28 47H10M28 47C70 47 70 100 28 100H10'],C:[80,'M72 16C50-10 6 0 6 50C6 100 50 110 72 84'],D:[80,'M10 0V100H28C92 100 92 0 28 0H10'],
  E:[52,'M48 0H10V100H48M10 48H42'],F:[50,'M48 0H10V100M10 48H40'],G:[84,'M74 16C50-10 6 0 6 50C6 100 52 110 76 86V56'],H:[78,'M10 0V100M68 0V100M10 48H68'],I:[20,'M10 0V100'],K:[70,'M10 0V100M62 0L12 54L66 100'],
  L:[52,'M10 0V100H48'],M:[96,'M6 100L22 0L48 92L74 0L90 100'],N:[82,'M10 100V0L72 100V0'],O:[90,'M45 0C-9 0-9 100 45 100C99 100 99 0 45 0Z'],P:[58,'M10 100V0H28C66 0 66 54 28 54H18'],
  Q:[96,'M45 0C-9 0-9 100 45 100C99 100 99 0 45 0ZM50 98C64 112 78 118 96 116'],R:[68,'M10 100V0H28C64 0 64 50 28 50H10M30 50L64 100'],S:[56,'M48 12C34-6 8-2 8 24C8 50 50 48 50 76C50 104 18 106 6 86'],
  T:[66,'M4 0H62M33 0V100'],V:[78,'M4 0L39 100L74 0'],X:[74,'M6 0L68 100M68 0L6 100'],Y:[70,'M4 0L35 50L66 0M35 50V100'],Z:[66,'M6 0H60L6 100H62'],
  Γ:[52,'M10 100V0H48'],Δ:[80,'M40 0L74 100H6Z'],Θ:[90,'M45 0C-9 0-9 100 45 100C99 100 99 0 45 0ZM30 50H60'],Λ:[78,'M4 100L39 0L74 100'],Ξ:[62,'M6 0H56M14 49H48M6 100H56'],Π:[80,'M10 100V0H70V100'],
  Σ:[64,'M58 0H8L40 48L8 100H58'],Φ:[92,'M46 0V100M46 20C2 20 2 80 46 80C90 80 90 20 46 20Z'],Ψ:[84,'M42 0V100M8 6C8 62 76 62 76 6'],Ω:[90,'M6 100H32C0 72 0 0 45 0C90 0 90 72 58 100H84'],Ϲ:[74,'M66 14C46-10 6 0 6 50C6 100 46 110 66 86'],
  // The round form of a later time, Ω as W and E as a crescent.
  ω:[98,'M20 4C-6 40 4 100 28 100C46 100 49 80 49 44C49 80 52 100 70 100C94 100 104 40 78 4'],ε:[70,'M62 14C44-10 6 0 6 50C6 100 44 110 62 86M8 50H48'],
  // The alphabet of Attica before 403 BCE.
  λ:[62,'M10 0V100L54 58'],γ:[74,'M4 100L37 0L70 100'],θ:[90,'M45 0C-9 0-9 100 45 100C99 100 99 0 45 0ZM45 0V100M0 50H90'],σ:[56,'M50 0L10 34L48 62L10 100'],υ:[74,'M4 0L37 100L70 0'],χ:[74,'M6 0L68 100M68 0L6 100'],
  // An I that stands higher than its line, two signs of the centurion, the number one with its bars, a small O set within the line, an L with a slanting foot, and the leaf of ivy.
  '|':[20,'M10-28V100'],Ɔ:[74,'M8 12C30-10 68 0 68 50C68 100 30 110 8 88'],'>':[60,'M6 12L54 50L6 88'],'1':[44,'M22 0V100M2 0H42'],o:[46,'M23 26C-4 26-4 74 23 74C50 74 50 26 23 26Z'],ʟ:[62,'M8 0L56 100M32 50L8 100'],'—':[80,'M6 50H74'],'-':[44,'M6 50H38'],Ð:[88,'M18 0V100H36C100 92 100 0 36 0H18M0 48H48'],'❦':[58,'M29 78C-6 60 0 22 29 36C58 22 64 60 29 78ZM29 78C28 92 36 100 48 100'],
  '·':[26,'M8 44L20 44L14 56Z'],':':[24,'M8 26L18 26L13 36ZM8 66L18 66L13 76Z']
}
// Two or three letters cut as one.
const joined={IN:[84,'M10-30V100M10 0L72 100V0'],AE:[104,'M4 100L52 0V100H98M22 66H52M52 0H98M52 48H90'],NI:[84,'M10 100V0L72 100V-30'],MP:[118,'M6 100L22 0L48 92L74 0V100M74 0H86C122 0 122 52 86 52H76'],PL:[80,'M10 100V0H28C66 0 66 54 28 54H18M10 100H72'],AV:[122,'M4 100L39 0L74 100L112 0M17 66H61'],
  NT:[104,'M10 100V0L72 100V0M46 0H100'],AM:[128,'M4 100L36 0L68 92L100 0L122 100M16 66H59'],LE:[90,'M48 0V100M48 0H8M48 48H14M84 100H8'],VM:[134,'M4 0L36 100L62 0L88 92L112 0L128 100']}
const same={Α:'A',Β:'B',Ε:'E',Ζ:'Z',Η:'H',Ι:'I',Κ:'K',Μ:'M',Ν:'N',Ο:'O',Ρ:'P',Τ:'T',Υ:'Y',Χ:'X',U:'V',J:'I'}
export const isSign=c=>'·:❦—'.includes(c)
export const glyph=c=>joined[c]||glyphs[same[c]||c]
const shown={'|':'I','1':'I',o:'O',ʟ:'L','>':'Ɔ',λ:'Λ',γ:'Γ',θ:'Θ',σ:'Σ',υ:'Υ',χ:'Χ',Ϲ:'Σ',ω:'Ω',ε:'Ε',Ð:'D'}
/** The same letter as it is printed today. */
export const printed=c=>shown[c]||c
/** The foot and head strokes that a chisel leaves at the open ends of a letter. */
export function ends(path){
  let out=''
  for(const part of path.split('M').slice(1)){
    if(part.includes('Z'))continue
    const at=[...('M'+part).matchAll(/([MLHV])\s*(-?[\d.]+)?[ ]?(-?[\d.]+)?/g)]
    let x,y;const points=[]
    if(/C/.test(part)){
      // Only the first point of a curve is sure to be a straight end.
      const [,a,b,next]=/^(-?[\d.]+) ?(-?[\d.]+)([A-Z])/.exec(part)
      if(next==='V'&&(+b===0||+b===100))out+=`M${a-7} ${b}h14`
      continue
    }
    for(const [,kind,a,b] of at){
      if(kind==='H')x=+a
      else if(kind==='V')y=+a
      else{x=+a;y=+b}
      points.push([x,y,kind])
    }
    if(points.length<2)continue
    for(const [[px,py],[qx,qy]] of [[points[0],points[1]],[points.at(-1),points.at(-2)]]){
      if(py===qy){if(py===0)out+=`M${px} 0v11`;else if(py===100)out+=`M${px} 100v-11`}
      else if(py===0||py===100||py<0)out+=`M${px-7} ${py}h14`
    }
  }
  return out
}
/**
 * Reads what is written for one word: letters as they stand, (AE) for letters cut as one, [AB] for lost ones, a dot below for damaged ones, a line above for a number, / where the line ends.
 * Gives {c,lost,hurt,bar}, {end:true} for the end of a line and {gap:true} for a space.
 */
export function letters(text){
  const out=[]
  // A gap can begin in the word before.
  let lost=/^[^[]*\]/.test(text)
  const chars=[...text.normalize('NFD')]
  for(let i=0;i<chars.length;i++){
    const c=chars[i]
    if(c==='[')lost=true
    else if(c===']')lost=false
    else if(c==='/')out.push({end:true})
    else if(c==='\u0323')out.at(-1).hurt=true
    else if(c==='\u0305')out.at(-1).bar=true
    else if(c==='('){const to=chars.indexOf(')',i);out.push({c:chars.slice(i+1,to).join(''),lost});i=to}
    else out.push(c===' '?{gap:true}:{c,lost})
  }
  return out
}
