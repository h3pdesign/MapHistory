import {axes,classic} from './schwerinGarden.js'
import {IRON,PLASTER} from './kit.js'

// The market of Schwerin: the hall with its columns and the town hall. Places are metres from the crossing of the cathedral.
/** Bodies of the survey that hall() replaces, by the middle of their outline. */
export const HALL=[[24,48]]
export function market(k,ground){
  const D=axes(15,48.7,22.16),y=ground(32,60),t=classic(k,D,22.16,{wall:'#e6dfc6',trim:'#efe9d6',roof:'#a0644f'}),{side,wall,pane,block,loose,house,roof,cornice,column}=t
  k.using({item:{name:['Hall with the columns','Säulengebäude'],text:['Called the New Building. Fourteen columns carry the front on the market, and the cathedral rises behind it.','Auch Neues Gebäude genannt. Vierzehn Säulen tragen die Front am Markt, dahinter ragt der Dom auf.']}},()=>{
    const L=35.5,B=-5.6,y1=y+8.1
    house([0,L,B,-2.4],y1,[[y+1,2.5,1.3,'rect'],[y+5,2,1.2,'rect']],{y0:y-2,step:2.7})
    for(let i=0;i<14;i++)column(1+i*(L-2)/13,-.8,.5,y,y1)
    const f=side([-.3,.1],[L+.3,.1]);loose('#efe9d6',()=>{k.solid([[-.3,.1],[L+.3,.1],[L+.3,-2.5],[-.3,-2.5]].map(p=>D(...p)),y1,y1+1.7);for(let u=.5;u<f.long;u+=.95)block(f,u,u+.45,y1+.95,y1+1.45,.06)});cornice(f,y1+1.9,.5,.4)
    // Attic: closed at the ends, balusters in the middle; the roofs behind it.
    for(const [a,b] of [[0,12.8],[22.8,L]])loose('#efe9d6',()=>block(side([a,-.2],[b,-.2]),0,b-a,y1+1.9,y1+3.1,0,-.35));const g=side([12.8,-.2],[22.8,-.2]);loose('#efe9d6',()=>{block(g,0,10,y1+1.9,y1+2.15,0,-.35);block(g,0,10,y1+2.9,y1+3.15,.05,-.4);for(let u=.2;u<10;u+=.42)block(g,u,u+.2,y1+2.15,y1+2.9,-.05,-.28)})
    roof([0,L,B,-.6],y1+1.9,y1+3.5,2);house([12.8,22.8,B,-1.6],y1+4.2,[],{y0:y1+1});roof([12.8,22.8,B-.4,-1.4],y1+4.2,y1+6.4,2.2)
  })
  // The front that Demmler put before four gabled houses in 1835, 55 cm before the wall of the survey.
  const T=classic(k,(x,z)=>[x,z],0,{wall:'#d9b98a',trim:'#ead3ab',roof:'#a0644f'}),[[ax,az],[bx,bz]]=[[58.8,64.8],[48.9,97.5]],l=Math.hypot(bx-ax,bz-az),n=[(az-bz)/l*.55,(bx-ax)/l*.55],f=T.side([ax+n[0],az+n[1]],[bx+n[0],bz+n[1]]),W=f.long,g=ground(...f.at(W/2,4)),A=8,M=[A+5.1,W-A-5.1]
  k.using({item:{name:['Town hall','Rathaus'],text:['Behind the front of 1835, in the English Gothic taste of its architect Georg Adolph Demmler, stand four gabled timber houses of the 17th century. A golden rider watches from the top.','Hinter der Front von 1835 im Geschmack englischer Gotik von Georg Adolph Demmler stehen vier Fachwerkhäuser mit Giebeln aus dem 17. Jahrhundert. Oben wacht ein goldener Reiter.']}},()=>{
    const shape=[[0,g-2],[W,g-2],[W,g+14.4],[W-A,g+14.4],[W-A,g+12.8],[M[1],g+12.8],[M[1],g+15.6],[M[0],g+15.6],[M[0],g+12.8],[A,g+12.8],[A,g+14.4],[0,g+14.4]],ops=[]
    const at=[1.7,4,6.3,A+1.5,A+3.7,M[0]+1.6,W/2,M[1]-1.6,W-A-3.7,W-A-1.5,W-6.3,W-4,W-1.7]
    for(const u of at){const mid=u>M[0]&&u<M[1];ops.push([f.at(u),g+(mid?.1:.9),'pointed',mid?2:1.4,mid?3.6:2.7,.35,mid?'dark':'pane']);for(const [y,h] of [[5,2.5],[8.7,2.1]])ops.push([f.at(u),g+y,'rect',1.3,h,.35,'pane'])}
    wall(f,0,0,ops,{ink:'#d9b98a',kind:PLASTER,ring:shape})
    loose('#ead3ab',()=>{
      for(const u of at)for(const y of [7.65,10.95]){block(f,u-.95,u+.95,g+y,g+y+.18,.16);for(const s of [-1,1])block(f,u+s*.87-.08,u+s*.87+.08,g+y-.6,g+y,.14)}
      block(f,0,W,g+4.2,g+4.5,.16);for(const [a,b,y] of [[0,A,14.4],[A,M[0],12.8],[M[0],M[1],15.6],[M[1],W-A,12.8],[W-A,W,14.4]]){block(f,a,b,g+y-1,g+y-.7,.22);block(f,a,b,g+y-.4,g+y,.02,-.4);const c=Math.round((b-a)/1.15);for(let i=0;i<c;i++)block(f,a+(i+.22)*(b-a)/c,a+(i+.78)*(b-a)/c,g+y,g+y+.85,.02,-.4)}
      for(const u of [0,A,M[0],M[1],W-A,W]){const [x,z]=f.at(u,.05),top=g+(u>=M[0]&&u<=M[1]?17.4:16);k.cone(x,z,.55,.5,g-1,top,8);k.cone(x,z,.5,.72,top,top+.35,8);k.cone(x,z,.72,.72,top+.35,top+.9,8);k.cone(x,z,.45,.05,top+.9,top+2,8)}
      block(f,W/2-.7,W/2+.7,g+15.6,g+17.2,.02,-.7)
    })
    const [x,z]=f.at(W/2,-.3),[p,q]=f.at(W/2+.75,-.3);loose('#d3a63c',()=>{k.beam([x-(p-x),g+18.3,z-(q-z)],[p,g+18.4,q],.5,.6);k.beam([p,g+18.5,q],[x+(p-x)*1.5,g+19.3,z+(q-z)*1.5],.28,.35);for(const s of [-.8,-.6,.6,.85])k.beam([x+(p-x)*s,g+17.2,z+(q-z)*s],[x+(p-x)*s,g+18.2,z+(q-z)*s],.14);k.cone(x,z,.28,.22,g+18.6,g+19.5,7);k.cone(x,z,.17,.12,g+19.5,g+19.85,7)},IRON)
  })
}
