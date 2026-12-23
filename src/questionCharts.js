// Figures for the research questions as plain SVG text, shared by the page and forschungsfragen/bericht.js.
const ink='#191919',soft='#666',grid='#e4e6e8',old='#2a78d6',young='#eb6834',neutral='#8a9097'
const words={
  de:{passage_grave:'Ganggräber',stone_cist:'Steinkisten',vergleich:'andere Denkmäler',graves:'Anzahl Gräber',length:'Kammerlänge in m',share:'Anteil der Gräber',sum:'Anteil an der Gesamtlänge',
    observed:'beobachtet',random:'Zufall',dist:'Abstand in m',median:'Median des Abstands in m',cum:'Anteil der Denkmäler',near:'Abstand zum nächsten Ganggrab in m',grave:'Gräber',settlement:'Siedlungen',enclosure:'Erdwerke',
    span:'Spanne von drei Daten in Jahren',spanDiff:'Gräber minus Siedlungen in Jahren',axes:'Beile',battle_axe:'Streitäxte',dagger:'Dolche',fields:'Unterschied der belegten Felder',bce:'v. Chr.',n:'n',
    more:'mehr als erwartet',less:'weniger als erwartet',sites:'Fundplätze',dates:'Daten',quarter:'längstes Viertel',other:'übrige',SJA:'Seeland',WES:'Wessex',ORK:'Orkney',FAL:'Falbygden',WDE:'Westdeutscher Korridor',SHO:'Schleswig-Holstein',festland:'Großdolmen, Festland',ruegen:'Großdolmen, Rügen',later:'mit späteren Funden',none:'ohne spätere Funde',lengthDiff:'Unterschied der Kammerlänge in m','Urdolmen':'Urdolmen','erweiterter Dolmen':'Erw. Dolmen','Großdolmen':'Großdolmen','Ganggrab':'Ganggräber'},
  en:{passage_grave:'Passage graves',stone_cist:'Stone cists',vergleich:'other monuments',graves:'Number of graves',length:'Chamber length in m',share:'Share of graves',sum:'Share of total length',
    observed:'observed',random:'chance',dist:'Distance in m',median:'Median distance in m',cum:'Share of monuments',near:'Distance to nearest passage grave in m',grave:'Graves',settlement:'Settlements',enclosure:'Enclosures',
    span:'Span of three dates in years',spanDiff:'Graves minus settlements in years',axes:'Work axes',battle_axe:'Battle axes',dagger:'Daggers',fields:'Difference in occupied squares',bce:'BCE',n:'n',
    more:'more than expected',less:'fewer than expected',sites:'sites',dates:'dates',quarter:'longest quarter',other:'others',SJA:'Zealand',WES:'Wessex',ORK:'Orkney',FAL:'Falbygden',WDE:'Western German corridor',SHO:'Schleswig-Holstein',festland:'Great dolmens, mainland',ruegen:'Great dolmens, Rügen',later:'with later finds',none:'without later finds',lengthDiff:'Difference in chamber length in m','Urdolmen':'Simple dolmens','erweiterter Dolmen':'Ext. dolmens','Großdolmen':'Great dolmens','Ganggrab':'Passage graves'}
}
const W=760
const f=n=>+n.toFixed(1)
const text=(x,y,s,a='')=>`<text x="${f(x)}" y="${f(y)}" ${a}>${s}</text>`
const line=(x1,y1,x2,y2,a='')=>`<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" ${a}/>`
const path=(points,a)=>`<path d="M${points.map(p=>p.map(f).join(' ')).join('L')}" ${a}/>`
const step=(range,count)=>{const raw=range/count,p=10**Math.floor(Math.log10(raw));return [1,2,2.5,5,10].find(k=>k*p>=raw)*p}
const wrap=(h,label,body)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${h}" role="img" aria-label="${label}" font-family="Inter Variable, Inter, Helvetica, Arial, sans-serif" font-size="11" fill="${ink}"><rect width="${W}" height="${h}" fill="#fff"/>${body}</svg>`

function panel(box,xr,yr,{xt,yt,x=5,y=4,xf=v=>v,yf=v=>v,title}={}) {
  const [l,t,w,h]=box,X=v=>l+(v-xr[0])/(xr[1]-xr[0])*w,Y=v=>t+h-(v-yr[0])/(yr[1]-yr[0])*h
  const out=[],sx=step(xr[1]-xr[0],x),sy=step(yr[1]-yr[0],y)
  if(y)for(let v=Math.ceil(yr[0]/sy)*sy;v<=yr[1]+1e-9;v+=sy)out.push(line(l,Y(v),l+w,Y(v),`stroke="${grid}"`),text(l-7,Y(v)+4,yf(v),`text-anchor="end" fill="${soft}"`))
  if(x)for(let v=Math.ceil(xr[0]/sx-1e-9)*sx;v<=xr[1]+1e-9;v+=sx)out.push(line(X(v),t+h,X(v),t+h+4,`stroke="${soft}"`),text(X(v),t+h+16,xf(v),`text-anchor="middle" fill="${soft}"`))
  out.push(line(l,t+h,l+w,t+h,`stroke="${soft}"`))
  if(xt)out.push(text(l+w/2,t+h+33,xt,'text-anchor="middle"'))
  if(yt)out.push(text(l-7,t-9,yt,`fill="${soft}"`))
  if(title)out.push(text(l,t-9,title,'font-weight="600"'))
  return {X,Y,svg:out.join('')}
}
const num=(lang,d=0)=>v=>(Math.abs(v)<1e-9?0:v).toLocaleString(lang,{minimumFractionDigits:d,maximumFractionDigits:d,useGrouping:false})

// Distribution under chance with the observed value.
function chance(box,h,value,range,t,lang,label,digits=0) {
  const {von,bis,anzahl}=h,pad=(bis-von)*.06,max=Math.max(...anzahl),width=(bis-von)/anzahl.length
  const p=panel(box,[von-pad,bis+pad],[0,max*1.22],{xt:label,x:5,y:0,xf:num(lang,digits)})
  const bars=anzahl.map((n,i)=>{
    const a=von+i*width,inside=a+width/2>=range[0]&&a+width/2<=range[1]
    return n?`<rect x="${f(p.X(a)+.5)}" y="${f(p.Y(n))}" width="${f(p.X(a+width)-p.X(a)-1)}" height="${f(p.Y(0)-p.Y(n))}" fill="${inside?'#b9c3cc':'#dfe4e8'}"/>`:''
  }).join('')
  const x=p.X(value),right=x<box[0]+box[2]/2
  return p.svg+bars+line(x,p.Y(0),x,box[1]+4,`stroke="${ink}" stroke-width="2"`)+
    text(x+(right?6:-6),box[1]+12,`${t.observed}: ${num(lang,digits)(value)}`,`font-weight="600" text-anchor="${right?'start':'end'}" stroke="#fff" stroke-width="4" paint-order="stroke"`)
}
function key(x,y,items) {
  let at=x
  return items.map(([label,colour,kind])=>{
    const mark=kind==='line'?line(at,y-4,at+16,y-4,`stroke="${colour}" stroke-width="2"`):kind==='ring'?`<circle cx="${at+7}" cy="${y-4}" r="5" fill="none" stroke="${colour}" stroke-width="1.3"/>`:`<rect x="${at+2}" y="${y-9}" width="11" height="11" rx="2" fill="${colour}"/>`
    const s=mark+text(at+21,y,label)
    at+=36+label.length*6.4
    return s
  }).join('')
}
function mapPanel(box,points,draw,lang) {
  const [l,t,w,h]=box,xs=points.map(p=>p[0]),ys=points.map(p=>p[1])
  const a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...ys),d=Math.max(...ys),k=Math.min((w-24)/(b-a),(h-24)/(d-c))
  const X=x=>l+w/2+(x-(a+b)/2)*k,Y=y=>t+h/2-(y-(c+d)/2)*k,km=[20,10,5,2].find(n=>n*1000*k<w*.35)||1
  return `<rect x="${l}" y="${t}" width="${w}" height="${h}" fill="#f7f8f8" stroke="#c6cbcf"/>`+points.map(p=>draw(p,f(X(p[0])),f(Y(p[1])))).join('')+
    line(l+12,t+h-12,l+12+km*1000*k,t+h-12,`stroke="${ink}" stroke-width="3"`)+text(l+12,t+h-18,km+' km')+
    `<path d="M${l+w-16} ${t+12}l5 14l-5 -3l-5 3Z" fill="${ink}"/>`+text(l+w-16,t+38,'N','text-anchor="middle" font-weight="600"')
}

const charts={
  F1(e,t,lang) {
    const kinds=Object.keys(e.laengen).map((k,i)=>[k,[old,young][i]]),H=300,out=[]
    kinds.forEach(([k,colour],i)=>{
      const bins=Array(17).fill(0)
      for(const v of e.laengen[k])bins[Math.min(16,Math.floor(v))]++
      const p=panel([48,40+i*122,330,78],[0,17],[0,30],{xt:i?t.length:'',x:9,y:2,title:`${t[k]} (n = ${e.laengen[k].length})`})
      out.push(p.svg,bins.map((n,j)=>n?`<rect x="${f(p.X(j)+1)}" y="${f(p.Y(n))}" width="${f(p.X(1)-p.X(0)-2)}" height="${f(p.Y(0)-p.Y(n))}" rx="2" fill="${colour}"><title>${j}–${j+1} m: ${n}</title></rect>`:'').join(''))
      const m=p.X(e.median[k])
      out.push(line(m,p.Y(0),m,p.Y(29),`stroke="${ink}" stroke-width="1.5" stroke-dasharray="3 2"`),text(m+5,p.Y(26),`Median ${num(lang,1)(e.median[k])} m`,'stroke="#fff" stroke-width="3" paint-order="stroke"'))
    })
    const p=panel([470,40,250,200],[0,1],[0,1],{xt:t.share,yt:t.sum,x:4,y:4,xf:v=>Math.round(v*100)+' %',yf:v=>Math.round(v*100)+' %'})
    out.push(p.svg,line(p.X(0),p.Y(0),p.X(1),p.Y(1),`stroke="${soft}" stroke-dasharray="4 3"`))
    kinds.forEach(([k,colour])=>out.push(path(e.lorenz[k].map(([x,y])=>[p.X(x),p.Y(y)]),`fill="none" stroke="${colour}" stroke-width="2"`)))
    kinds.forEach(([k,colour],i)=>out.push(line(480,62+i*18,496,62+i*18,`stroke="${colour}" stroke-width="2"`),text(501,66+i*18,`${t[k]}: Gini ${num(lang,2)(i?e.gini_jung:e.gini_alt)}`,'stroke="#fff" stroke-width="3" paint-order="stroke"')))
    return wrap(H,'F1',out.join(''))
  },
  F2(e,t,lang) {
    const points=[...e.punkte].sort((a,b)=>b[2]-a[2])
    return wrap(330,'F2',key(20,20,[[t.quarter,old],[t.other,old,'ring']])+
      mapPanel([20,32,400,284],points,([,,l,big],x,y)=>`<circle cx="${x}" cy="${y}" r="${f(1+l*.55)}" fill="${big?old:'#fff'}" fill-opacity="${big?.75:.5}" stroke="${old}" stroke-width="1"><title>${num(lang,1)(l)} m</title></circle>`,lang)+
      chance([460,60,270,200],e.histogramm,e.abstand_m,e.null_95,t,lang,t.dist))
  },
  F3(e,t,lang) {
    const p=panel([48,40,340,200],[0,5000],[0,1],{xt:t.near,yt:t.cum,x:5,y:4,yf:v=>Math.round(v*100)+' %'})
    const curve=(k,c)=>path(e.x.map((x,i)=>[p.X(x),p.Y(e.kurven[k][i])]),`fill="none" stroke="${c}" stroke-width="2"`)
    return wrap(290,'F3',p.svg+curve('vergleich',neutral)+curve('stone_cist',young)+
      text(p.X(2200),p.Y(1)-7,`${t.stone_cist} (${e.n_kisten})`,'font-weight="600"')+text(p.X(1700),p.Y(e.kurven.vergleich[17])+18,`${t.vergleich} (${e.n_vergleich})`,'font-weight="600"')+
      chance([450,40,280,200],e.histogramm,e.median_m,e.null_95,t,lang,t.median))
  },
  F4(e,t,lang) {
    const kinds=['grave','settlement','enclosure'],p=panel([90,40,310,200],[0,1800],[0,3],{xt:t.span,x:6,y:0}),out=[p.svg]
    kinds.forEach((k,i)=>{
      const y=p.Y(2.5-i),rows=e.plaetze.filter(r=>r[2]===k)
      out.push(text(82,y+4,t[k],'text-anchor="end" font-weight="600"'),text(82,y+18,`n = ${rows.length}`,`text-anchor="end" fill="${soft}"`))
      rows.forEach((r,j)=>out.push(`<circle cx="${f(p.X(r[6]))}" cy="${f(y+((j*7)%5-2)*5)}" r="4" fill="${[old,young,neutral][i]}" fill-opacity=".7" stroke="#fff"><title>${r[1].replace(/[&<>]/g,'')} (${t[r[0]]}): ${r[6]}, ${r[3]} ${t.dates}</title></circle>`))
      out.push(line(p.X(e.median[k]),y-22,p.X(e.median[k]),y+22,`stroke="${ink}" stroke-width="2"`))
    })
    return wrap(290,'F4',out.join('')+chance([450,40,280,200],e.histogramm,e.differenz,e.null_95,t,lang,t.spanDiff))
  },
  F5(e,t,lang) {
    // All panels share one extent, so they can be compared.
    const all=e.punkte,xs=all.map(p=>p[0]),ys=all.map(p=>p[1]),corners=[[Math.min(...xs),Math.min(...ys),0],[Math.max(...xs),Math.max(...ys),0]]
    const parts=[['axes',neutral,p=>/butted/.test(p[2])],['battle_axe',old,p=>p[2]==='battle_axe'],['dagger',young,p=>p[2]==='dagger']]
    return wrap(290,'F5',parts.map(([k,c,pick],i)=>{
      const points=all.filter(pick)
      return text(16+i*164,24,`${t[k]} (${points.length})`,'font-weight="600"')+mapPanel([16+i*164,34,156,206],[...corners,...points],(p,x,y)=>p[2]?`<circle cx="${x}" cy="${y}" r="2.6" fill="${c}" fill-opacity=".7"/>`:'',lang)
    }).join('')+chance([524,40,214,200],e.histogramm,e.differenz,e.null_95,t,lang,t.fields))
  },
  F6(e,t,lang) {
    const ids=Object.keys(e.spd),end=ids.length-1,out=[key(48,20,[[t.more,young],[t.less,old]])],max=Math.max(...ids.flatMap(k=>[...e.spd[k],...e.hi[k]]))*1.05
    ids.forEach((k,i)=>{
      const p=panel([48,56+i*88,690,56],[-4000,-1700],[0,max],{x:i===end?12:0,y:0,xf:v=>-v,xt:i===end?t.bce:'',title:`${t[k]} · ${e.plaetze[k]} ${t.sites}, ${e.daten[k]} ${t.dates}`})
      const j=e.jahre,at=(a,n)=>[p.X(j[n]),p.Y(a[n])]
      out.push(p.svg,`<path d="M${[...j.map((_,n)=>at(e.hi[k],n)),...j.map((_,n)=>at(e.lo[k],n)).reverse()].map(q=>q.map(f).join(' ')).join('L')}Z" fill="#d5dade"/>`)
      j.forEach((year,n)=>{
        const v=e.spd[k][n],b=v>e.hi[k][n]?e.hi[k][n]:v<e.lo[k][n]?e.lo[k][n]:null
        if(b===null)return
        const w=690/(j.length-1),x=p.X(year)-w/2
        out.push(`<rect x="${f(Math.max(48,x))}" y="${f(Math.min(p.Y(v),p.Y(b)))}" width="${f(w+.3)}" height="${f(Math.abs(p.Y(v)-p.Y(b)))}" fill="${v>b?young:old}"><title>${-year} ${t.bce}</title></rect>`)
      })
      out.push(path(j.map((_,n)=>at(e.spd[k],n)),`fill="none" stroke="${ink}" stroke-width="1.6"`))
    })
    return wrap(70+88*ids.length,'F6',out.join(''))
  },
  F8(e,t,lang) {
    const kinds=['Urdolmen','erweiterter Dolmen','Großdolmen','Ganggrab'],p=panel([104,40,320,200],[0,12],[0,4],{xt:t.length,x:6,y:0}),out=[p.svg,key(104,20,[[t.later,young],[t.none,old]])]
    kinds.forEach((k,i)=>{
      const rows=e.graeber.filter(g=>g[1]===k)
      out.push(text(96,p.Y(3.5-i)+4,t[k],'text-anchor="end" font-weight="600"'),text(96,p.Y(3.5-i)+18,`n = ${rows.length}`,`text-anchor="end" fill="${soft}"`))
      for(const late of [true,false])rows.filter(g=>g[3]===late).forEach((g,j)=>out.push(`<circle cx="${f(p.X(g[2]))}" cy="${f(p.Y(3.5-i)+(late?-9:9)+(j%3-1)*4)}" r="4" fill="${late?young:old}" fill-opacity=".75" stroke="#fff"><title>${g[0]}: ${num(lang,1)(g[2])} m</title></circle>`))
    })
    return wrap(290,'F8',out.join('')+chance([470,40,260,200],e.histogramm,e.differenz,e.null_95,t,lang,t.lengthDiff,1))
  }
}
Object.assign(charts,{F7:charts.F1,F9:charts.F4,F10:charts.F6})
export const chart=(id,results,lang='de')=>charts[id](results[id],words[lang]||words.en,lang).replace(/aria-label="F\d+"/,`aria-label="${id}"`)

// Texts take their numbers from the results: {F1.gini_alt:2}, {F1.p:p}, {F4.differenz:abs}.
export function pValue(p,lang='de') {return p<.001?'p\u00a0<\u00a0'+num(lang,3)(.001):'p\u00a0=\u00a0'+num(lang,3)(p)}
export function fill(template,results,lang='de') {
  return template.replace(/\{([\w.]+)(?::(\w+))?\}/g,(_,where,how)=>{
    if(where==='perm')return (4999).toLocaleString(lang)
    const v=where.split('.').reduce((o,k)=>o?.[k],results)
    if(typeof v!=='number')throw Error('No result for '+where)
    if(how==='p')return pValue(v,lang)
    return how==='abs'?num(lang)(Math.abs(v)):v.toLocaleString(lang,{minimumFractionDigits:+how||0,maximumFractionDigits:+how||0})
  })
}
