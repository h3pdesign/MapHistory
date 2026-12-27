import * as T from 'three'
// Colours and small helps for the models of inventions. They are drawn about two metres large, as the surfaces of landKit are made for that.
export const oak=['#8a6137','wood'],dark=['#53351f','wood'],pale=['#b99464','wood'],brass=['#c79f48','bright'],iron=['#34373a','iron'],steel=['#b4babd','metal'],copper=['#b4683c','bright'],black=['#17181a','enamel'],paper=['#e9e0ca','shade'],green=['#2f5a41','cloth'],glass=['#dfeef0','lens']
/** The place of a part: where, turned by angles around x, y and z, and how large. */
export const place=(x,y,z,[a=0,b=0,c=0]=[],scale=1)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(a,b,c,'YZX')),new T.Vector3(scale,scale,scale))
/** Out of sight. */
export const gone=()=>place(0,0,0,[],1e-5)
/** Stretches a part that is drawn along x, one metre long, between two places in the plane of x and y. */
export const stretch=([x,y],[X,Y])=>{const l=Math.hypot(X-x,Y-y);return place(x,y,0,[0,0,Math.atan2(Y-y,X-x)]).scale(new T.Vector3(l,1,1))}
/** From 0 to 1 between two moments, softly. */
export const ease=(t,from,to)=>{const f=Math.min(1,Math.max(0,(t-from)/(to-from)));return f*f*(3-2*f)}
/** A turned body that stands: rows of [height, radius]. */
export const upright=(k,rows,look,centre=[0,0,0],n=28)=>k.turned(rows,look,{centre,turn:[0,0,Math.PI/2],n})
/** A turned body that lies across, along z. */
export const across=(k,rows,look,centre=[0,0,0],n=28)=>k.turned(rows,look,{centre,turn:[0,-Math.PI/2,0],n})
export const drum=(from,to,r)=>[[from,0],[from,r],[to,r],[to,0]]
/** A clamp for a wire: a brass post with a round screw. */
export const post=(k,x,y,z,s=1)=>upright(k,[[0,0],[0,.035],[.02,.035],[.03,.018],[.07,.018],[.08,.03],[.11,.03],[.12,.01],[.13,.01],[.14,.026],[.165,.026],[.17,0]].map(([h,r])=>[h*s,r*s]),brass,[x,y,z],16)
