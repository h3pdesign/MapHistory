// The setting "Text size" (src/textSize.js). The style sheets keep their plain pixels; here every size of text gets the factor
// that the page sets: 13px becomes calc(13px*var(--text-size)). Headings from 20px on grow half as much, or they would not fit.
// Sizes that are worked out already, as calc() with a factor of its own, take part too. em, % and inherit follow by themselves.
const pixels=/^(?:\d*\.)?\d+px$/
const factor=size=>parseFloat(size)<20?'var(--text-size)':'var(--heading-size)'
/** The first size in a value of font or font-size, with its place, or nothing. Skips what stands in brackets. */
function sizeIn(value){
  let depth=0,from=0
  for(let i=0;i<=value.length;i++){
    const sign=value[i]
    if(sign==='(')depth++
    else if(sign===')')depth--
    else if(i===value.length||!depth&&/[\s/]/.test(sign)){
      const word=value.slice(from,i)
      if(pixels.test(word)||/^(calc|clamp|min|max)\(/.test(word)&&word.includes('px'))return [from,i]
      from=i+1
    }
  }
}
/** A value with its factor, once: PostCSS comes back to what has changed. */
export function grown(value){
  const at=sizeIn(value)
  if(!at||/--(text|heading)-size/.test(value))return value
  const size=value.slice(...at),px=size.match(/(?:\d*\.)?\d+px/)[0]
  return `${value.slice(0,at[0])}calc(${size}*${factor(px)})${value.slice(at[1])}`
}
/** A plugin of PostCSS, which Vite runs over every style sheet. */
export const textSize=()=>({postcssPlugin:'text-size',Declaration(rule){
  if(!/^font(-size)?$/i.test(rule.prop))return
  const next=grown(rule.value)
  if(next!==rule.value)rule.value=next
}})
