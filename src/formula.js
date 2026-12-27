// Formulas for the science section. They are written like TeX in data/science-measured.txt and shown as MathML, which browsers draw themselves.
const names=new Set(['sin','cos','tan','cot','log'])
/** Takes a formula apart into [tag,...content]. Known: \frac{a}{b} \sqrt{a} \text{words} \sum \sin and the like, a_1, a^{2}, {groups}. */
export function parsed(source,comma=false){
  const marks=source.match(/\\[a-z]+|\d+(?:\.\d+)?°?|\p{L}['′]?|\S/gu)||[]
  // Blanks count only inside \text, so words are read from the source itself.
  const words=[...source.matchAll(/\\text\{([^}]*)\}/g)].map(([,text])=>text)
  let at=0
  const group=()=>{
    if(marks[at]!=='{')return one()
    at++
    const inside=row('}')
    at++
    return inside
  }
  function one(){
    const mark=marks[at++]
    if(mark===undefined)throw Error('Formula ends too early: '+source)
    if(mark==='{'){at--;return group()}
    if(mark==='\\frac')return ['mfrac',group(),group()]
    if(mark==='\\sqrt')return ['msqrt',group()]
    if(mark==='\\text'){while(marks[at++]!=='}');return ['mtext',words.shift()]}
    if(mark==='\\sum')return ['mo','∑']
    if(mark[0]==='\\'){
      if(!names.has(mark.slice(1)))throw Error('Unknown sign in formula: '+mark)
      return ['mi',mark.slice(1)]
    }
    if(/^\d/.test(mark))return ['mn',comma?mark.replace('.',','):mark]
    return /^\p{L}/u.test(mark)?['mi',mark]:['mo',mark==='-'?'−':mark]
  }
  function row(end){
    const parts=[]
    while(at<marks.length&&marks[at]!==end){
      let part=one()
      const named=part[0]==='mi'&&names.has(part[1])
      const low=marks[at]==='_'&&(at++,group()),high=marks[at]==='^'&&(at++,group())
      part=low&&high?['msubsup',part,low,high]:low?['msub',part,low]:high?['msup',part,high]:part
      parts.push(part)
      if(named)parts.push(['mspace'])
    }
    if(end&&marks[at]!==end)throw Error('Bracket left open: '+source)
    return parts.length===1?parts[0]:['mrow',...parts]
  }
  return row()
}
/** The formula as a node for the page. */
export function formula(source,comma=false){
  const make=([tag,...parts])=>{
    const el=document.createElementNS('http://www.w3.org/1998/Math/MathML',tag)
    if(tag==='mspace')el.setAttribute('width','.17em')
    el.append(...parts.map(part=>typeof part==='string'?part:make(part)))
    return el
  }
  const math=make(['math',parsed(source,comma)])
  math.setAttribute('display','block')
  return math
}
/** Words with raised figures such as 10⁻¹⁹ as real superscripts, since the typeface lacks some of the signs. Gives nodes to append. */
export const raised=text=>String(text).split(/([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]{2,}|[⁴⁵⁶⁷⁸⁹])/).map((part,i)=>i%2?Object.assign(document.createElement('sup'),{textContent:part.replace(/./g,d=>'−0123456789'['⁻⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(d)])}):part)
