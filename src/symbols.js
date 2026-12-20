// Non-overlapping display bins follow SLKS dating codes. Keep uncertain spans separate.
export const periods = {
  'Early Stone Age':[-250000,-3951,'#655138'],
  Neolithic:[-3950,-1701,'#347346'],
  'Bronze Age':[-1700,-501,'#b65112'],
  'Early Iron Age':[-500,374,'#136c81'],
  'Germanic Iron Age':[375,749,'#3052b2'],
  'Viking Age':[750,1066,'#80359a'],
  Medieval:[1067,1535,'#aa2c48'],
  'Early modern':[1536,1660,'#006955'],
  Modern:[1661,Infinity,'#384252'],
  'Slavic period':[null,null,'#7653b0'],
  'Broad or multiple':[null,null,'#665b79'],
  Undated:[null,null,'#626968']
}

export function period(item) {
  const [, , start,end,label]=item
  if(label)return label
  if(start==null||end==null)return 'Undated'
  return Object.keys(periods).find(k=>{
    const [a,b]=periods[k]
    return a!=null && start>=a && end<=b
  })||'Broad or multiple'
}

export function sitePeriod(site) {
  const names=new Set(site.items.map(period))
  return names.size>1?'Broad or multiple':names.values().next().value||'Undated'
}

const categories={'Begravelse':'Burial','Bosættelse':'Settlement','Andre anlæg og genstande':'Other finds',
  'Civil og samfund':'Civic','Forsvar og konflikt':'Defence','Produktion og erhverv':'Industry',
  'Transport og infrastruktur':'Transport','Tro og tradition':'Religion','Primær subsistens':'Subsistence',
  'Sekundær subsistens/produktion':'Production','Anlæg reserveret KUAS':'Other sites'}

export function category([group,type]) {
  if(/megalith|dolmen|großsteingrab|jættestue|dysse/i.test(type))return 'Megalith'
  if(group!=='Archaeology')return categories[group]||'Other sites'
  if(/fort|castle|landwehr|befestigung/i.test(type))return 'Defence'
  if(/tumulus|gräberfeld/i.test(type))return 'Burial'
  if(/wüstung|ruins/i.test(type))return 'Settlement'
  if(/findling|bigstone/i.test(type))return 'Stone'
  if(/fund/i.test(type))return 'Other finds'
  return 'Other sites'
}

// Original 24-unit pictograms shared by the canvas and the accessible legend.
export const shapes = {
  Burial:'M2 19H22M3 19Q12 1 21 19M10 19V15H14V19M12 9V5M9 5H15',
  Settlement:'M2 12L12 4L22 12M5 10V20H19V10M10 20V14H14V20',
  Defence:'M3 5V20H21V5H17V9H14V5H10V9H7V5ZM10 20V15Q12 12 14 15V20',
  Megalith:'M2 9L4 5L19 4L22 9ZM6 10L4 20H9L10 10M15 10L16 20H20L18 10',
  Stone:'M5 21L7 6L14 3L18 9L19 21ZM11 10L13 8',
  Civic:'M3 9L12 3L21 9ZM6 12V18M12 12V18M18 12V18M3 21H21',
  Transport:'M2 17H22M3 16V10Q12 4 21 10V16M7 17Q12 7 17 17',
  Religion:'M5 21V10L12 6L19 10V21ZM12 6V1M9 3H15M10 21V15H14V21',
  Industry:'M3 20V4H7V13L14 8V13L21 8V20ZM8 17H10M14 17H16',
  Subsistence:'M12 21V7M12 8Q6 6 12 2Q18 6 12 8M12 14Q6 14 5 8Q11 8 12 14M12 19Q18 18 19 12Q13 13 12 19',
  Production:'M5 6L9 2L19 6L15 10ZM11 8L4 19L7 21L14 10',
  'Other finds':'M7 4H17M9 4V8Q2 12 9 20H15Q22 12 15 8V4M7 13H17',
  'Other sites':'M12 3L21 12L12 21L3 12ZM12 11V13'
}
export const colors={
  Burial:'#e34814',Settlement:'#0074ed',Defence:'#d31657',Megalith:'#8a31ed',
  Stone:'#5861cd',Civic:'#00759a',Transport:'#009a84',Religion:'#bf1fb4',
  Industry:'#b64d03',Subsistence:'#268318',Production:'#007fbe',
  'Other finds':'#cc7400','Other sites':'#42516f'
}
export function badge(site,type) {
  const shape=type||category(site.items[0]||[])
  const era=sitePeriod(site)
  return {shape,era,color:colors[shape],ring:periods[era][2]}
}

export function icon(shape,color,ring) {
  const el=document.createElementNS('http://www.w3.org/2000/svg','svg')
  el.setAttribute('viewBox',ring?'-10 -10 44 44':'-5 -5 34 34')
  el.setAttribute('aria-hidden','true')
  el.innerHTML=(ring?'<circle cx="12" cy="12" r="20" fill="white" stroke="'+ring+'" stroke-width="3"/>':'')+'<circle cx="12" cy="12" r="17" fill="'+color+'"/><path d="'+shapes[shape]+'" fill="none" stroke="white" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>'
  return el
}

const paths=new Map()
export function drawSymbol(ctx,s,radius) {
  const {color,shape,ring}=s.symbol
  if(!paths.has(shape))paths.set(shape,new Path2D(shapes[shape]))
  ctx.fillStyle=ring
  ctx.fill()
  ctx.stroke()
  radius-=Math.min(4,radius*.26)
  ctx.beginPath()
  ctx.arc(0,0,radius,0,Math.PI*2)
  ctx.fillStyle=color
  ctx.fill()
  ctx.lineWidth=1.1
  ctx.stroke()
  ctx.save()
  const scale=radius/16
  ctx.scale(scale,scale)
  ctx.translate(-12,-12)
  ctx.lineWidth=2.4
  ctx.lineJoin=ctx.lineCap='round'
  ctx.stroke(paths.get(shape))
  ctx.restore()
}
