import {gablehouse,gables as G} from './gablehouse.js'
import {F,front,spot} from './timber.js'
import {BRICK,GLASS,IRON,outline,PLAIN,PLASTER,TILES,WOOD} from './kit.js'

// Schabbellhaus, Fuerstenhof, water gate, custom house, Baumhaus and the boats of the old harbour, by hand after photographs and the survey's outlines.
const STONE='#c8b896',RED='#a4574a',TERRA='#9a5a48',CREAM='#dcd9b8'

export function fine(k){
  const {draw,plate,ledge}=gablehouse(k),loose=(ink,kind,go)=>k.using({ink,kind,loose:true},go)
  schabbell();fuerstenhof();customHouse();waterGate();baumhaus();boats()

  function schabbell(){
    const name=['Schabbellhaus','Schabbellhaus'],text=['Hinrich Schabbell, brewer and later mayor, had it built from 1569 to 1571 by Philipp Brandin of Utrecht, one of the first Renaissance houses in the Baltic towns. Today it is the museum of the town\u2019s history.','Der Brauer und spätere Bürgermeister Hinrich Schabbell ließ es von 1569 bis 1571 durch Philipp Brandin aus Utrecht bauen, eines der frühesten Renaissancehäuser der Ostseestädte. Heute ist es das Stadtgeschichtliche Museum.'],W='#6f7f92',look={trim:STONE,wood:W}
    draw({at:[187.8,-270.4,350.5,11.2],y:2.7,h:8.7,ink:RED,trim:STONE,frame:STONE,wood:W,gable:[[5.5,8.7],[5.45,9.3],[4.9,9.7],[4.35,10.5],[3.95,11.5],[3.85,12.1],[3.5,12.2],[3,12.6],[2.7,13.4],[2.55,14.2],[2.3,14.4],[1.8,14.7],[1.5,15.3],[1.35,16.1],[1.1,16.3],[1,17.6],[1.2,17.6],[1.2,17.8],[.7,18.25],[0,18.4]],
      rows:[[1.3,2.6,[2.2,5.6,9],1.6,{...look,n:2,rim:.24}],[6.3,1.35,[2.2,5.6,9],1.3,{...look,n:2}],[9.2,1.6,[2.2,5.6,9],.95,{...look,kind:'round',rim:.2}],[11.4,1.1,[3.6,7.6],.7,look],[11.4,1.5,[5.6],.85,{...look,kind:'round',rim:.2}],[13.2,1.3,[5.6],.8,{...look,kind:'round',rim:.2}],[15.2,.8,[5.6],.6,look]],
      bands:[[5.5,.12,.2],[8.45,.28,.3],[10.9,.1,.16,1.3,9.9],[12.75,.12,.18,2.4,8.8],[14.6,.12,.18,3.4,7.8]],curls:[[4.9,9.3,.42],[3.35,12.4,.36],[2.05,14.7,.3]],strips:[[.4,-.4,8.4,.5,.12],[10.8,-.4,8.4,.5,.12]],
      extra(f,Y){
        loose(STONE,PLAIN,()=>{for(const u of [-.6,0,.6]){const [x,z]=f.at(5.6+u,.08);k.cone(x,z,.22,.03,Y(4.15),Y(5),4)}for(const u of [.4,10.8])for(let y=0;y<8;y+=.9)plate(f,u-.42,u+.42,Y(y),Y(y+.4),.16)
          for(const [w,y] of [[5.2,9.7],[3.9,12.3],[2.45,14.5]])for(const s of [-1,1]){const [x,z]=f.at(5.6+s*w,-.17);k.cone(x,z,.2,.16,Y(y-.2),Y(y+.3),5);k.cone(x,z,.18,.02,Y(y+.3),Y(y+1.7),5)}})
        // The hood over the loading door.
        loose('#6d675c',PLAIN,()=>{ledge(f,4.4,6.8,Y(9),Y(9.14),.8);ledge(f,4.3,6.9,Y(11),Y(11.25),.9);for(const u of [4.6,6.6]){const [x,z]=f.at(u,.68);k.cone(x,z,.1,.09,Y(9.14),Y(11),6)}})
      },name,text})
    const portal=(f,Y,c)=>{loose(STONE,PLASTER,()=>{for(const s of [-1,1]){const [x,z]=f.at(c+s*1.25,.3);k.cone(x,z,.32,.3,Y(-.3),Y(.9),6);k.cone(x,z,.22,.18,Y(.9),Y(3),7);k.cone(x,z,.2,.32,Y(3),Y(3.25),6)}ledge(f,c-1.65,c+1.65,Y(3.25),Y(3.75),.6);k.tri(spot(f,c-1.6,.5,Y(3.75)),spot(f,c+1.6,.5,Y(3.75)),spot(f,c,.4,Y(4.75)),[[0,0],[1,0],[.5,.5]])})}
    draw({at:[196.8,-262,71.5,20],y:2.6,h:8.7,ink:RED,trim:STONE,frame:STONE,wood:W,rows:[[1.2,2.6,[1.6,3.7,14.5,17.4],1.3,{...look,n:2}],[1.4,2.2,[6.2,8.4],1,{...look}],[6.3,1.3,8,1.1,{...look,a:.5,b:19.5}]],bands:[[5.5,.12,.2],[8.45,.28,.3]],strips:[[.35,-.4,8.4,.5,.12],[19.65,-.4,8.4,.5,.12]],door:[10.4,1.7,3,'round','#5d4636'],extra(f,Y){portal(f,Y,10.4);portal(f,Y,7.3)},name,text})
  }

  function fuerstenhof(){
    const name=['Fürstenhof','Fürstenhof'],text=['The dukes of Mecklenburg used it as a town residence. The new wing of 1553 to 1555 was built for Duke Johann Albrecht I after Italian models, with friezes and window frames of terracotta by the workshop of Statius van Düren in Lübeck. Today it is a court of law.','Die Herzöge von Mecklenburg nutzten ihn als Stadtresidenz. Der neue Flügel entstand von 1553 bis 1555 für Herzog Johann Albrecht I. nach italienischen Vorbildern, mit Friesen und Fensterrahmen aus Terrakotta der Lübecker Werkstatt des Statius van Düren. Heute ist er Amtsgericht.']
    const three={kind:'round',trim:TERRA,bars:[1,2],sill:false},wing=(at,axes,gate)=>draw({at,y:13.6,h:17.4,ink:CREAM,trim:TERRA,frame:TERRA,wood:'#5a3f36',plinth:.5,foot:'#b7ad93',rows:axes.flatMap(u=>[...u===gate?[]:[[2.1,2.8]],[8.5,2.6],[13.6,1.9]].map(([y,h])=>[y,h,[u-.9,u,u+.9],.74,three])),bands:[[1.75,.14,.2],[7,.18,.24],[8.05,.18,.24],[12.5,.18,.2],[13.2,.18,.2],[16.7,.2,.2],[17,.45,.4]],
      extra(f,Y){
        loose('#e2dcc8',PLAIN,()=>plate(f,0,f.long,Y(7.24),Y(8.05),.05));loose('#b98a74',PLAIN,()=>{plate(f,0,f.long,Y(12.7),Y(13.2),.05);plate(f,0,f.long,Y(16.2),Y(16.7),.05)})
        // Reliefs of the friezes: small figures as light blocks below, heads in rings above.
        loose('#c6bda4',PLAIN,()=>{for(let u=.5,i=0;u<f.long-.4;u+=.6,i++)plate(f,u,u+.2+(i%3)*.05,Y(7.3),Y(7.75+(i%4)*.06),.09)});loose('#7d4537',PLAIN,()=>{for(let u=.7;u<f.long-.5;u+=1.15)k.polygon(Array.from({length:6},(_,i)=>spot(f,u+Math.cos(i*1.047)*.17,.09,Y(12.95)+Math.sin(i*1.047)*.17)))})
        loose(TERRA,PLAIN,()=>{for(const u of axes)for(const [y,h,peak] of [[2.1,2.8,1],[8.5,2.6,1],[13.6,1.9,0]]){if(u===gate&&y<3)continue
          for(const s of [-1.5,1.5]){const l=y-.1,t=y+h+.25;plate(f,u+s-.17,u+s+.17,Y(l),Y(t),.2);k.quad(spot(f,u+s-.17,0,Y(l)),spot(f,u+s-.17,.2,Y(l)),spot(f,u+s-.17,.2,Y(t)),spot(f,u+s-.17,0,Y(t)));k.quad(spot(f,u+s+.17,.2,Y(l)),spot(f,u+s+.17,0,Y(l)),spot(f,u+s+.17,0,Y(t)),spot(f,u+s+.17,.2,Y(t)));k.tri(spot(f,u+s-.17,.18,Y(t+.2)),spot(f,u+s+.17,.18,Y(t+.2)),spot(f,u+s,.18,Y(t+.6)),[[0,0],[1,0],[.5,.5]])}
          ledge(f,u-1.8,u+1.8,Y(y+h+.1),Y(y+h+.26),.28);if(peak)k.tri(spot(f,u-1.4,.2,Y(y+h+.26)),spot(f,u+1.4,.2,Y(y+h+.26)),spot(f,u,.2,Y(y+h+.86)),[[0,0],[1,0],[.5,.5]])}})
        if(!gate)return []
        loose(STONE,PLASTER,()=>{const a=outline('round',3,4.1).slice(1),b=outline('round',3.9,4.55).slice(1);for(let j=1;j<a.length;j++)k.quad(spot(f,gate+b[j][0],.3,Y(b[j][1])),spot(f,gate+b[j-1][0],.3,Y(b[j-1][1])),spot(f,gate+a[j-1][0],.3,Y(a[j-1][1])),spot(f,gate+a[j][0],.3,Y(a[j][1])));for(const s of [-1,1]){const [x,z]=f.at(gate+s*2.3,.45);k.cone(x,z,.45,.4,Y(-.3),Y(1.8),4);k.cone(x,z,.28,.36,Y(1.8),Y(4.2),6);k.cone(x,z,.36,.46,Y(4.2),Y(4.5),4);k.cone(x,z,.3,.12,Y(4.9),Y(6.2),5)}ledge(f,gate-2.8,gate+2.8,Y(4.5),Y(4.9),.75);plate(f,gate-2.2,gate+2.2,Y(4.9),Y(6.4),.3)})
        return [[f.at(gate),Y(-.1),'round',3,4.1,1.4,'dark']]
      },name,text})
    wing([-122.1,202.1,350.4,35.6],[2.8,7.8,12.8,17.8,22.8,27.8,32.8],17.8);wing([-123.2,216.4,171,28],[3,8.5,14,19.5,25],14)
    draw({at:[-147,206.4,350.4,14],y:13.6,h:17,ink:'#e3d7a2',trim:'#cfd6d8',frame:'#dfe4e4',plinth:0,rows:[[1.6,2.6,4,1.3,{head:'cap'}],[6.6,2.6,4,1.3,{kind:'segment'}],[10.6,1.6,4,1.3,{kind:'segment'}],[13.6,2,4,1.3]],bands:[[5.6,.12,.24],[12.8,.12,.24],[16.6,.4,.4]],extra(f,Y,{plate}){loose('#c3cfd4',PLAIN,()=>{for(const y of [.9,2.1,3.3,4.5])plate(f,.1,13.9,Y(y),Y(y+.07),.03)})},name,text})
    draw({at:[-147.9,235.4,257,29.4],y:13.7,h:11.1,ink:CREAM,trim:TERRA,frame:'#b98f7e',rows:[[1.4,2.1,6,1.4,{kind:'segment',n:2}],[5.5,2,6,1.4,{n:2}],[8.7,1.6,6,1.4,{n:2}]],bands:[[4.4,.12,.2],[10.75,.35,.35]],name:['Fürstenhof, old wing','Fürstenhof, altes Haus'],text:['The older wing was built in 1512 and 1513 for the wedding of Duke Heinrich V.','Der ältere Flügel entstand 1512 und 1513 zur Hochzeit Herzog Heinrichs V.']})
  }

  function customHouse(){
    const N={trim:'#8b5a48',sill:false},blind=(y,h,list,w=.62)=>[y,h,list,w,{kind:'round',back:'pane',trim:false,sill:false,bars:[1,1],deep:.08}]
    draw({at:[-160.4,-435.5,231,13.7],y:1.8,h:9.6,ink:'#8c5d4a',kind:BRICK,trim:'#6f463a',gable:G.steps([6.85,11],[4.9,13.3],[3.2,15.8],[1.35,18.3]),rows:[[.8,2.1,5,1.3,{...N,kind:'segment'}],[3.7,2.1,5,1.3,{...N,kind:'segment'}],[7.6,1.7,[3,6.85,10.7],1.2,{...N,kind:'segment'}],[11.8,1.5,[6.85],1.1,{...N,kind:'segment'}]],bands:[[6.9,.14,.3]],
      extra(f,Y){loose('#d9cba8',PLAIN,()=>{const n=(c,y,h,w=.6)=>k.polygon(outline('round',w,h).map(([a,b])=>spot(f,c+a,.03,Y(y+b))));for(const s of [-1,1]){n(6.85+s*4.3,9.9,2.3);n(6.85+s*3.4,9.9,2.3);n(6.85+s*2.6,10,4.7);n(6.85+s*1.8,10,4.7)}n(6.4,14,3);n(7.3,14,3)})},name:['Old custom house','Altes Zollhaus'],text:['A brick building of the 19th century with a stepped gable in the old manner.','Ein Backsteinbau des 19. Jahrhunderts mit Treppengiebel nach alter Art.']})
  }

  function waterGate(){
    const name=['Water gate','Wassertor'],text=['Built about 1450, it is the last of the five town gates. Carts and sailors passed through it between harbour and town. The director Murnau filmed here for Nosferatu in 1921.','Um 1450 gebaut, ist es das letzte der fünf Stadttore. Fuhrwerke und Seeleute zogen hier zwischen Hafen und Stadt hindurch. Der Regisseur Murnau drehte hier 1921 für den Film Nosferatu.'],BR='#96604c'
    const at=[[-149.9,-410.6,299],[-143.4,-406,119]],high=h=>1.7+h,fronts=at.map(([x,z,t],i)=>draw({at:[x,z,t,8.6],y:1.7,h:9.4,ink:BR,kind:BRICK,trim:'#7d4c3d',out:0,plinth:0,gable:[[4.3,12.4],[3.55,12.4],[3.55,11.7],[1,15],[1,16],[.6,16],[.6,17],[0,17]],rows:[[7.4,1.3,[1.5,3.35,5.25,7.1],.75,{kind:'round',trim:false,sill:false}],[10.6,.9,[2.7,4.3,5.9],.5,{kind:'round',trim:false,sill:false,back:'dark'}]],
      extra(f,Y,{ledge}){
        loose('#3b2d29',BRICK,()=>ledge(f,.2,8.4,Y(6.5),Y(6.95),.1));loose('#d8cdb8',PLAIN,()=>{for(const [u,h] of [[2.7,2.6],[4.3,4.2],[5.9,2.6]]){const r=outline('round',.95,h).slice(2),l=Y(10.1);k.quad(spot(f,u-.47,.02,l),spot(f,u-.27,.02,l),spot(f,u-.27,.02,l+h-.4),spot(f,u-.47,.02,l+h-.4));k.quad(spot(f,u+.27,.02,l),spot(f,u+.47,.02,l),spot(f,u+.47,.02,l+h-.4),spot(f,u+.27,.02,l+h-.4));k.polygon([[.47,1.6],...r,[-.47,1.6]].map(([a,b])=>spot(f,u+a,.02,l+b)))}})
        for(const u of [2.6,6])loose('#ded6c4',PLAIN,()=>k.polygon(Array.from({length:10},(_,j)=>spot(f,u+Math.cos(j*.628)*.34,.05,Y(5.8)+Math.sin(j*.628)*.34))))
        if(!i)k.using({ink:BR,kind:BRICK},()=>{for(const [a,b] of [[-1.3,.6],[8,9.6]]){const p=(u,o,y)=>spot(f,u,o,Y(y));k.quad(p(a,.7,-1),p(b,.7,-1),p(b,.05,5.2),p(a,.05,3.6));k.tri(p(a,0,-1),p(a,.7,-1),p(a,.05,3.6),[[0,0],[1,0],[0,1]]);k.tri(p(b,.7,-1),p(b,0,-1),p(b,.05,5.2),[[0,0],[1,0],[0,1]])}})
        return [[f.at(4.3),Y(-.2),'pointed',4.6,5.7,.34,'open']]
      },name,text}))
    k.using({item:{name,text}},()=>{
      const [a,b]=fronts,ring=outline('pointed',4.6,5.7).slice(1).concat([[-2.3,0]]),P=(f,u,y)=>spot(f,u,-.3,y),back=u=>8.6-u
      k.using({ink:'#7f5141',kind:BRICK},()=>{for(let i=1;i<ring.length;i++){const [p,q]=[ring[i-1],ring[i]];k.quad(P(a,4.3+q[0],1.5+q[1]),P(a,4.3+p[0],1.5+p[1]),P(b,back(4.3+p[0]),1.5+p[1]),P(b,back(4.3+q[0]),1.5+q[1]))}})
      k.using({ink:BR,kind:BRICK},()=>{for(const u of [0,8.6]){const w=u?F(a.at(u),b.at(back(u))):F(b.at(back(u)),a.at(u));front(k,w,[[0,.5],[w.long,.5],[w.long,high(9.6)],[0,high(9.6)]],[])}})
      loose('#935f4b',TILES,()=>{const l=(u,y)=>[P(a,u,high(y)),P(b,back(u),high(y))],[e0,e1]=l(-.3,9.3),[t0,t1]=l(4.3,15.2),[g0,g1]=l(8.9,9.3);k.quad(e0,t0,t1,e1);k.quad(g1,t1,t0,g0)})
    })
  }

  function baumhaus(){
    const y=2.1,R=[[-361.6,-699.8],[-369,-707.6],[-378.8,-698.3],[-371.4,-690.5]],c=[-370.2,-699],at=t=>R.map(([x,z])=>[c[0]+(x-c[0])*t,c[1]+(z-c[1])*t]),wall=[];R.forEach((p,i)=>wall.push(F(R[(i+1)%4],p)))
    k.using({item:{name:['Baumhaus','Baumhaus'],text:['From here the harbour was closed at night with a tree trunk floated across its mouth, hence the name. Two painted Swedish heads, known since 1672, guard the door. Wismar belonged to Sweden from 1648; in 1803 it was pledged to Mecklenburg, and only in 1903 did Sweden give up its claim.','Von hier wurde der Hafen nachts mit einem schwimmenden Baumstamm versperrt, daher der Name. Zwei bemalte Schwedenköpfe, seit 1672 bekannt, bewachen die Tür. Wismar gehörte ab 1648 zu Schweden, wurde 1803 an Mecklenburg verpfändet, und erst 1903 verzichtete Schweden auf die Stadt.']}},()=>{
      for(const f of wall.map(f=>f.n[0]*(f.at(f.long/2)[0]-c[0])+f.n[1]*(f.at(f.long/2)[1]-c[1])>0?f:F(f.at(f.long),f.at(0)))){
        const ops=[];const long=f.long>12&&f.n[1]>0,axes=(f.long>12?[.1,.27,.5,.73,.9]:[.14,.38,.62,.86]).map(t=>t*f.long);if(long){ops.push([f.at(axes[2]),y,'round',1.3,2.5,.2,'door']);loose('#f1ede4',PLAIN,()=>{for(const s of [-1,1])plate(f,axes[2]+s*.9-.22,axes[2]+s*.9+.22,y,y+2.7,.06);plate(f,axes[2]-1.1,axes[2]+1.1,y+2.55,y+2.95,.08)})}
        for(const u of axes)for(const v of long&&u===axes[2]?[3.6]:[.8,3.6]){ops.push([f.at(u),y+v,'segment',1.1,1.7,.15,'pane']);loose('#f1ede4',PLAIN,()=>{for(const s of [-.55,-.03,.47])plate(f,u+s,u+s+.08,y+v,y+v+1.6,-.08);plate(f,u-.55,u+.55,y+v+1,y+v+1.08,-.08)})}
        k.using({ink:'#94604d',kind:BRICK},()=>front(k,f,[[0,y-2],[f.long,y-2],[f.long,y+5.8],[0,y+5.8]],ops));loose('#d9d2c2',PLAIN,()=>ledge(f,-.2,f.long+.2,y+5.6,y+5.9,.3))
      }
      loose('#935f4b',TILES,()=>{const tiers=[[1.06,5.8],[.86,8.8],[.1,11.6]];for(let j=1;j<3;j++){const a=at(tiers[j-1][0]),b=at(tiers[j][0]);a.forEach((p,i)=>{const e=(i+1)%4,q=[[a[i][0],y+tiers[j-1][1],a[i][1]],[a[e][0],y+tiers[j-1][1],a[e][1]],[b[e][0],y+tiers[j][1],b[e][1]],[b[i][0],y+tiers[j][1],b[i][1]]];const up=(q[1][2]-q[0][2])*(q[2][0]-q[0][0])-(q[1][0]-q[0][0])*(q[2][2]-q[0][2]);k.quad(...up>0?q:q.reverse())})}})
      // Two dormers with arched windows on each long slope, two chimneys on the ridge.
      const t=.94;for(const f of [F(at(t)[3],at(t)[0]),F(at(t)[1],at(t)[2])])for(const u of [.26,.74].map(v=>v*f.long)){loose('#f1ede4',PLAIN,()=>{plate(f,u-.85,u+.85,y+6.5,y+8.75,0);for(const s of [-.85,.85])k.quad(spot(f,u+s,0,y+6.5),spot(f,u+s,-1.3,y+6.5),spot(f,u+s,-1.3,y+8.75),spot(f,u+s,0,y+8.75));plate(f,u-.05,u+.05,y+6.75,y+8.4,.05);plate(f,u-.6,u+.6,y+7.7,y+7.78,.05)});loose('#363e45',PLAIN,()=>plate(f,u-.6,u+.6,y+6.75,y+8.4,.03));loose('#5d666b',PLAIN,()=>k.quad(spot(f,u-1,.15,y+8.75),spot(f,u+1,.15,y+8.75),spot(f,u+1,-1.6,y+9.1),spot(f,u-1,-1.6,y+9.1)))}
      k.using({ink:'#94604d',kind:BRICK},()=>{for(const s of [-1,1])k.cone(c[0]+s*1,c[1]-s*.95,.55,.55,y+10,y+12.6,4)})
    })
  }

  function boats(){
    const boat=([x,z,turn,l,hull,deck,cabin,mast])=>{
      const a=turn*Math.PI/180,ux=Math.sin(a),uz=-Math.cos(a),w=l*.15,P=(u,v,y)=>[x+ux*u-uz*v,y,z+uz*u+ux*v],line=[[-.5,.72],[-.42,.92],[0,1],[.28,.82],[.42,.42],[.5,0]],rim=u=>.95+Math.max(0,u)**2*2.6+Math.max(0,-u)*.5
      loose(hull,WOOD,()=>{for(let i=1;i<line.length;i++)for(const s of [1,-1]){const [p,q]=[line[i-1],line[i]],r=[P(p[0]*l,s*p[1]*w*.8,-.3),P(q[0]*l,s*q[1]*w*.7,-.3),P(q[0]*l*1.04,s*q[1]*w,rim(q[0])),P(p[0]*l,s*p[1]*w,rim(p[0]))];k.quad(...s>0?r:r.reverse())}const s=[P(-l/2,-w*.58,-.3),P(-l/2,w*.58,-.3),P(-l/2,w*.72,rim(-.5)),P(-l/2,-w*.72,rim(-.5))];k.quad(...s)})
      loose(deck,PLAIN,()=>{for(let i=1;i<line.length;i++){const [p,q]=[line[i-1],line[i]];k.quad(P(p[0]*l,p[1]*w*.96,.85),P(q[0]*l,q[1]*w*.96,.85),P(q[0]*l,-q[1]*w*.96,.85),P(p[0]*l,-p[1]*w*.96,.85))}})
      const box=(u0,u1,v,y0,y1,ink,kind=PLAIN)=>loose(ink,kind,()=>{const r=[[u0,-v],[u1,-v],[u1,v],[u0,v]].map(([u,q])=>{const p=P(u,q,0);return [p[0],p[2]]});k.solid(r.reverse(),y0,y1,{})})
      if(cabin){box(-l*.36,-l*.1,w*.55,.8,2.7,cabin);box(-l*.35,-l*.094,w*.57,1.8,2.35,'#3a444c',GLASS);box(-l*.38,-l*.08,w*.62,2.7,2.82,'#e9e6dc')}
      for(const u of mast?[mast>12?.2:.12,...mast>12?[-.18]:[]]:[]){const p=P(u*l,0,0);loose('#7a5a3c',WOOD,()=>{k.cone(p[0],p[2],.14,.07,.8,mast*(u>0?1:.85),6);k.beam(P(u*l-.2,0,2.6),P(u*l-l*.26,0,3),.13,.13)});loose('#3a3632',IRON,()=>{for(const s of [1,-1])k.beam(P(u*l-.6,s*w*.9,1),P(u*l,0,mast*.8),.035,.035);k.beam(P(u*l,0,mast*.8),P(l*.5,0,1.7),.035,.035)})}
    }
    for(const b of [[-196.5,-424,350,14,'#2c3b52','#a98e68','#eceae2',7],[-195.5,-406,352,13,'#3b2d27','#a98e68','#dfe6ea',8],[-196,-389,356,12,'#7a2f2b','#a98e68','#eceae2',7],[-201,-444,340,17,'#26303a','#a98e68','#eceae2',10],[-243,-448,345,12,'#2f5b86','#a98e68','#eceae2',6],[-238,-425,350,11,'#4c5a4a','#a98e68','#eceae2',6],[-262,-497,330,24,'#4a3426','#9a7a52',null,19],[-232,-501,150,26,'#e8e9ea','#b9b2a2','#f2f2ee',6]])boat(b)
  }
}
/** Survey houses that this file draws anew, and those behind its fronts. */
export const isGate=(x,z)=>Math.hypot(x+147,z+407)<3
const stand=(x,z,t,own)=>[x,z,{...t===null?{}:{blank:[Math.sin(t*Math.PI/180),-Math.cos(t*Math.PI/180)]},timber:false,slate:false,roof:'#935f4b',...own}]
export const BEHIND_FINE=[stand(191,-261,null,{wall:RED,floors:3}),stand(-132,206,null,{wall:CREAM,floors:4}),stand(-150,-443,231,{wall:'#8c5d4a',floors:2}),
  stand(-142,68,null,{wall:'#94604d',kind:BRICK,gothic:{w:2,h:6.5,y:3}}),stand(-70,201,null,{wall:'#9c6650',kind:BRICK,gothic:{w:1.6,h:5,y:4}}),stand(-153,-396,null,{wall:'#96604c',roof:'#5c4d46'}),stand(-374,-68,null,{wall:'#dcd3bd'}),stand(38,194,null,{wall:'#9c6650',kind:BRICK,gothic:{w:1.2,h:2.6,y:2}})]
