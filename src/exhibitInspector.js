// The Mac study panel follows only the visible public exhibit, never form values,
// private notes, imported maps, or the user's search history.
export function installInspector(app){
  let active=false,previous,frame,targets=[]
  const visible=node=>node&&node.getClientRects().length&&getComputedStyle(node).visibility!=='hidden'
  const text=(node,n=180)=>node?.innerText?.replace(/\s+/g,' ').trim().slice(0,n)||''
  function refresh(){
    frame=0
    const scope=[...document.querySelectorAll('dialog[open]')].filter(visible).at(-1)
    const find=selector=>[...scope.querySelectorAll(selector)].find(visible)
    const head=scope&&find('.eventCard h2,.shipHead h2,.placeBody h2,.modelTitle,.detailTitle,article h2')
    const title=text(head||scope&&find('header h1,h1,.brand'))||'Orbiseum'
    const context=text(scope&&find('.eventCard small,.shipHead .kicker,.placeBody small,.hero .kicker'))
    const summary=text(scope&&find('.eventCard .placeBody p,.shipTold .shipText p,.shipTold>p,article>p,.hero p'),680)
    const facts=[]
    if(scope)for(const term of scope.querySelectorAll('.shipSpecs dt,.shipGlance dt,.placeBody dt,article dl dt')){
      if(!visible(term)||term.nextElementSibling?.tagName!=='DD')continue
      const value=text(term.nextElementSibling)
      if(value)facts.push([text(term),value])
      if(facts.length===14)break
    }
    const links=[]
    targets=[]
    if(scope)for(const button of scope.querySelectorAll('.shipLinks button,.shipEvents button,.landNear button,.connected button,.battleLinks button,.tripLinks button,.relatedThemes button')){
      if(!visible(button)||button.disabled)continue
      const label=text(button)
      if(!label||links.includes(label))continue
      links.push(label)
      targets.push(button)
      if(links.length===12)break
    }
    const data={title,context,summary,facts,links}
    const key=JSON.stringify(data)
    if(previous!==key){previous=key;app.postMessage({exhibit:data})}
  }
  function queue(){
    if(active&&!frame)frame=requestAnimationFrame(refresh)
  }
  const observer=new MutationObserver(records=>{
    if(records.some(r=>r.target.nodeType===1&&!r.target.closest('.historyMarkers,.eraLanes,.historyResults')))queue()
  })
  window.exhibitInspector=on=>{
    active=on
    previous=null
    if(on){
      observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open','hidden']})
      addEventListener('exhibit-visit',queue)
      queue()
    }else{
      observer.disconnect()
      removeEventListener('exhibit-visit',queue)
      cancelAnimationFrame(frame)
      frame=0
      targets=[]
    }
  }
  window.exhibitLink=(index,label)=>{
    const target=targets[index]
    if(active&&target?.isConnected&&visible(target)&&text(target)===label)target.click()
  }
}
