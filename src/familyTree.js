// Positions of the people in a family tree. This file knows no page, so that every app can use it.
// The data are those of public/genealogy/genealogy.json, see scripts/genealogy.py.
//   throneTree(throne)      all rulers of a throne, joined by the people between them
//   familyOf(people,id)     ancestors above a person, partners and children below
// Both return {width,height,boxes,lines}. A box has the id of its person and its upper left corner x, y.
// A line has points [x,y] and a kind: child, mother for descent through the mother, adopted, partner for a marriage
// or bond for a couple known only from their children.
export const box={width:196,height:60}
const gap=16,row=102,shelf=1500

const elbow=(a,b,kind,at=(a[1]+b[1])/2)=>({kind,points:a[0]===b[0]?[a,b]:[a,[a[0],at],[b[0],at],b]})
const top=({x,y})=>[x+box.width/2,y],bottom=({x,y})=>[x+box.width/2,y+box.height]

// Places a parent over the middle of its children and moves whole branches together until they almost touch.
// left and right hold the outline of the branch, one value for each generation.
function branch(node){
  const kids=node.children.map(branch),left=[],right=[]
  for(const kid of kids){
    const by=Math.max(0,...kid.left.map((x,i)=>i<right.length?right[i]+gap-x:-Infinity))
    kid.shift=by
    kid.left.forEach((x,i)=>{left[i]=Math.min(left[i]??Infinity,x+by);right[i]=Math.max(right[i]??-Infinity,kid.right[i]+by)})
  }
  const x=kids.length?(kids[0].x+kids[0].shift+kids.at(-1).x+kids.at(-1).shift)/2:0
  return {node,kids,x,left:[x,...left],right:[x+box.width,...right]}
}

export function throneTree({tree}){
  const nodes=new Map(),roots=[],boxes=[],lines=[]
  for(const [id,parent,mother] of tree){
    const node={id,mother,children:[]}
    nodes.set(id,node)
    ;(parent?nodes.get(parent).children:roots).push(node)
  }
  // Families without a known link stand side by side in the order of time, like lines of text.
  let x=0,y=0,tall=0,width=0
  for(const root of roots.map(branch)){
    const from=Math.min(...root.left),wide=Math.max(...root.right)-from
    if(x&&x+wide>shelf){x=0;y+=tall+gap*2;tall=0}
    const put=(part,left,top)=>{
      const own={id:part.node.id,x:left+part.x,y:top}
      boxes.push(own)
      for(const kid of part.kids)lines.push(elbow(bottom(own),[left+kid.shift+kid.x+box.width/2,top+row],['child','mother','adopted','partner'][+kid.node.mother||0]))
      for(const kid of part.kids)put(kid,left+kid.shift,top+row)
    }
    put(root,x-from,y)
    tall=Math.max(tall,(root.left.length-1)*row+box.height)
    x+=wide+gap*2
    width=Math.max(width,x-gap*2)
  }
  return {width,height:y+tall,boxes,lines}
}

// Partners with the children of each couple: marriages in their order, then other couples, who are known only
// from their children and have no years at all. Children of an unknown partner come last.
export function couples(people,id){
  const {o=[],c=[]}=people[id],other=child=>people[child].f===id?people[child].m:people[child].f
  const found=o.map(([partner,...years])=>({partner,married:years.length>0,first:years[0],last:years[1],children:c.filter(child=>other(child)===partner)}))
    .sort((a,b)=>b.married-a.married)
  const rest=c.filter(child=>!o.some(([partner])=>partner===other(child)))
  return rest.length?[...found,{partner:null,children:rest}]:found
}

export function familyOf(people,id,up=3,deep=8){
  const boxes=[],lines=[],step=box.width+gap
  const above=(who,left)=>left?[people[who].f,people[who].m].filter(p=>people[p]).map(p=>({id:p,parents:above(p,left-1)})):[]
  const height=parents=>parents.length?1+Math.max(...parents.map(p=>height(p.parents))):0
  const wide=({parents})=>Math.max(step,parents.reduce((n,p)=>n+wide(p),0))
  const self={id,parents:above(id,up)}
  const groups=couples(people,id).map(group=>({...group,columns:Math.max(1,Math.ceil(group.children.length/deep))}))
  const under=groups.reduce((n,g)=>n+g.columns*step,0),over=wide(self),width=Math.max(under,over,step)
  const base=height(self.parents)*row
  const climb=(node,left,y)=>{
    const own={id:node.id,x:left+(wide(node)-box.width)/2,y}
    boxes.push(own)
    let x=left+(wide(node)-node.parents.reduce((n,p)=>n+wide(p),0))/2
    for(const parent of node.parents){
      lines.push(elbow(bottom(climb(parent,x,y-row)),top(own),'child'))
      x+=wide(parent)
    }
    return own
  }
  const centre=climb(self,(width-over)/2,base)
  let x=(width-under)/2,end=base+box.height
  for(const {partner,married,children,columns} of groups){
    let y=base+row
    const first={x:x+gap/2,y}
    if(partner){
      boxes.push({id:partner,...first})
      lines.push(elbow(bottom(centre),top(first),married?'partner':'bond'))
      y+=box.height+gap
      end=Math.max(end,first.y+box.height)
    }
    // Each column of children hangs on a line at its left side.
    for(let i=0;i<columns;i++){
      const some=children.slice(i*deep,i*deep+deep),edge=x+i*step+gap/2-7
      if(!some.length)continue
      some.forEach((child,j)=>boxes.push({id:child,x:edge+7,y:y+j*(box.height+8)}))
      const low=y+(some.length-1)*(box.height+8)+box.height/2,high=partner?y-gap/2:y-(row-box.height)/2
      lines.push({kind:'child',points:[partner?[first.x+box.width/2,first.y+box.height]:bottom(centre),[partner?first.x+box.width/2:centre.x+box.width/2,high],[edge,high],[edge,low]]})
      some.forEach((_,j)=>lines.push({kind:'child',points:[[edge,y+j*(box.height+8)+box.height/2],[edge+7,y+j*(box.height+8)+box.height/2]]}))
      end=Math.max(end,low+box.height/2)
    }
    x+=columns*step
  }
  return {width:width+gap,height:end,boxes,lines}
}

// Who ruled in a year. In the year of a change only the new ruler counts, those who ruled together all count.
export function rulersIn({rulers},year){
  const found=rulers.filter(([,first,last])=>first<=year&&(last??Infinity)>=year)
  const rest=found.filter(([,,last])=>last!==year)
  return rest.length?rest:found.slice(-1)
}
export const yearOf=date=>date?+date.replace('~','').split('-')[0]:null
