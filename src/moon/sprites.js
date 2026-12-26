/** Small pictures of the rockets and spacecraft from their 3D models, for sheets without a scene of their own. The
    answer gives the picture of a model, or nothing until it is there. The nose points up. */
export function sprites(size=160){
  const found=new Map()
  let studio
  const open=()=>studio??=Promise.all([import('three'),import('./craft.js')]).then(([T,craft])=>{
    const renderer=new T.WebGLRenderer({antialias:true,alpha:true}),scene=new T.Scene(),camera=new T.OrthographicCamera(-.6,.6,.6,-.6,.1,20)
    renderer.setSize(size,size,false)
    renderer.setClearColor(0,0)
    const sun=new T.DirectionalLight('#fff6e6',3)
    sun.position.set(-3,2,4)
    scene.add(new T.HemisphereLight('#ffffff','#6a7480',1.9),sun)
    camera.position.set(1.6,1.1,6)
    camera.lookAt(0,0,0)
    let left=0
    return {
      picture(kind,name){
        left++
        const {group,flame}=kind==='rocket'?craft.rocket(name):kind==='rover'?{group:new T.Group().add(craft.rover(name))}:craft.spacecraft(name)
        if(flame)flame.visible=false
        const box=new T.Box3().setFromObject(group),middle=box.getCenter(new T.Vector3()),long=Math.max(...box.getSize(new T.Vector3()).toArray()),holder=new T.Group()
        group.position.sub(middle)
        holder.add(group)
        holder.scale.setScalar(1.02/long)
        scene.add(holder)
        renderer.render(scene,camera)
        scene.remove(holder)
        const sheet=Object.assign(document.createElement('canvas'),{width:size,height:size})
        sheet.getContext('2d').drawImage(renderer.domElement,0,0)
        holder.traverse(o=>o.geometry?.dispose())
        left--
        return sheet
      },
      // Browsers allow few drawing contexts at once, so this one goes as soon as nobody asks any more.
      rest(){if(!left)renderer.dispose(),renderer.forceContextLoss(),studio=null}
    }
  })
  let timer
  return (kind,name)=>{
    const key=kind+name
    if(!found.has(key)){
      found.set(key,null)
      open().then(s=>{found.set(key,s.picture(kind,name));clearTimeout(timer);timer=setTimeout(()=>s.rest(),4000)}).catch(()=>{})
    }
    return found.get(key)
  }
}
