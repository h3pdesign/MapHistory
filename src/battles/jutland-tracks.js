// The ways of the ships at Jutland. Leading ships follow known positions, the others their wake.
// Times are minutes after 14:00 GMT on 31 May 1916. Inside this file x is kilometres east of 6° E, y kilometres south of 56.7° N.
const rad=Math.PI/180
export const min=clock=>{const [h,m]=clock.split(':').map(Number);return (h<12?h+24:h)*60+m-840}
export const place=(lat,lon)=>[(lon-6)*61.2,(56.7-lat)*111.3]
const plus=([x,y],miles,bearing)=>[x+miles*1.852*Math.sin(bearing*rad),y-miles*1.852*Math.cos(bearing*rad)]
const smooth=(a,b,t)=>{const k=Math.max(0,Math.min(1,(t-a)/(b-a)));return k*k*k*(k*(6*k-15)+10)}

/** A curve through values at given times that never overshoots. */
export function through(times,values){
  const n=times.length,d=[],m=[]
  for(let i=0;i<n-1;i++)d.push((values[i+1]-values[i])/(times[i+1]-times[i]))
  m[0]=d[0];m[n-1]=d[n-2]
  for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i])
  return t=>{
    if(t<=times[0])return values[0]+m[0]*(t-times[0])
    if(t>=times[n-1])return values[n-1]+m[n-1]*(t-times[n-1])
    let i=1;while(times[i]<t)i++
    const h=times[i]-times[i-1],k=(t-times[i-1])/h,k2=k*k,k3=k2*k
    return values[i-1]*(2*k3-3*k2+1)+m[i-1]*h*(k3-2*k2+k)+values[i]*(3*k2-2*k3)+m[i]*h*(k3-k2)
  }
}
// "14:15 56.83 4.86; …" as a way: position at a time.
const way=text=>{
  const rows=text.trim().split(/;\s*/).map(r=>{const [t,lat,lon]=r.trim().split(/\s+/);return [min(t),...place(+lat,+lon)]})
  const x=through(rows.map(r=>r[0]),rows.map(r=>r[1])),y=through(rows.map(r=>r[0]),rows.map(r=>r[2]))
  return t=>[x(t),y(t)]
}
const first=-60,last=840
/** A line of ships in the wake of the first: position of the ship so many kilometres behind her. */
function wake(points,travelled){
  // points: the way as a list; travelled(t): how far along it the leader is.
  const sum=[0]
  for(let i=1;i<points.length;i++)sum.push(sum[i-1]+Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]))
  const at=s=>{
    if(s<=0){const [a,b]=points,k=s/(sum[1]||1);return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]}
    let lo=0,hi=sum.length-1
    if(s>=sum[hi])lo=hi-1
    else while(hi-lo>1){const mid=lo+hi>>1;sum[mid]<=s?lo=mid:hi=mid}
    const k=(s-sum[lo])/(sum[lo+1]-sum[lo]||1),a=points[lo],b=points[lo+1]
    return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]
  }
  return {sum,at,ship:back=>t=>at(travelled(sum,t)-back)}
}
function behind(lead,from=first,to=last){
  const points=[];for(let t=from;t<=to;t+=.5)points.push(lead(t))
  const way=wake(points,(sum,t)=>{const k=Math.max(0,Math.min(sum.length-1.001,(t-from)*2)),i=Math.floor(k);return sum[i]+(sum[i+1]-sum[i])*(k-i)})
  return way
}
const blend=(a,b,from,to)=>t=>{const k=smooth(from,to,t);if(!k)return a(t);if(k===1)return b(t);const p=a(t),q=b(t);return [p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k]}
const beside=(lead,miles,bearing)=>t=>plus(lead(t),miles,bearing)

export function tracks(){
  const out={},cable=.1852
  const line=(codes,lead,gap)=>{const w=behind(lead);codes.split(' ').forEach((code,i)=>{out[code]=w.ship(i*gap)})}

  // Grand Fleet: six columns, then one line on the port column, then divisions again
  const duke=way('14:00 57.95 3.767;15:00 57.77 4.24;16:00 57.58 4.74;17:00 57.358 5.30;17:30 57.25 5.525;18:00 57.142 5.75;18:06 57.115 5.77;18:16 57.096 5.836;18:26 57.077 5.89')
  const t0=min('18:16'),corner=plus(duke(t0),2,43)
  const king=way('18:16 57.120 5.878;18:26 57.107 5.945;18:36 57.089 6.027;18:44 57.075 6.093;18:55 57.047 6.176;19:05 56.998 6.197;19:22 56.923 6.197;19:35 56.888 6.275;19:42 56.855 6.275;20:00 56.791 6.203;20:21 56.768 6.024;20:28 56.752 5.972;21:01 56.618 5.82;22:00 56.36 5.84;02:39 55.085 6.34;02:47 55.06 6.33;03:30 55.27 6.24')
  const steps=(a,b)=>{const p=[];for(let t=a;t<=b;t+=.5)p.push(t);return p}
  const kingWay=steps(t0,last).map(king),kingSum=[0];for(let i=1;i<kingWay.length;i++)kingSum.push(kingSum[i-1]+Math.hypot(kingWay[i][0]-kingWay[i-1][0],kingWay[i][1]-kingWay[i-1][1]))
  const kingGone=t=>{const k=Math.max(0,Math.min(kingSum.length-1.001,(t-t0)*2)),i=Math.floor(k);return kingSum[i]+(kingSum[i+1]-kingSum[i])*(k-i)}
  const upTo=(lead,k)=>steps(first,t0).map(beside(duke,2-k,43)).concat(k?[1,2,3,4,5,6,7,8,9].map(i=>{const a=plus(duke(t0),2-k,43);return [a[0]+(corner[0]-a[0])*i/10,a[1]+(corner[1]-a[1])*i/10]}):[])
  // Before the turn the columns move with the flagship; from then on every leader keeps the same speed.
  function column(k,turns){
    const head=upTo(duke,k),before=steps(first,t0).length-1
    // Where the leaders turned together, each one leaves the line at the point she has reached.
    let points=[...head,...kingWay]
    const w=wake(points,()=>0),start=w.sum[before]
    for(const t of turns){
      const reach=start+kingGone(t),keep=wake(points,()=>0),i=keep.sum.findIndex(s=>s>reach),here=keep.at(reach),from=king(t)
      if(i>0)points=[...points.slice(0,i),...steps(t,last).map(king).map(([x,y])=>[x-from[0]+here[0],y-from[1]+here[1]])]
    }
    return wake(points,(sum,t)=>{if(t>=t0)return start+kingGone(t);const q=Math.max(0,Math.min(before-.001,(t-first)*2)),i=Math.floor(q);return sum[i]+(sum[i+1]-sum[i])*(q-i)})
  }
  const inLine=(()=>{const kingAll=[...steps(first,t0-.5).map(beside(duke,2,43)),...kingWay];const n=steps(first,t0-.5).length;return wake(kingAll,(sum,t)=>{const q=Math.max(0,Math.min(sum.length-1.001,(t-first)*2)),i=Math.floor(q);return sum[i]+(sum[i+1]-sum[i])*(q-i)})})()
  const gap=2.5*cable
  const divisions=['KGV AJX CEN ERI','ORI MON CON THU','IDU ROK SUP CAN','BEN BEL TEM VAN','COL CWD NEP STV','MAR REV HER AGI'].map(d=>d.split(' '))
  // The night order: columns side by side, Marlborough and the fast battleships behind
  const night=[[0,0],[1,77],[2,77],[3,77],[4,77],[4,122],[5.5,130]]
  const nightLead=n=>behind(t=>plus(king(t),night[n][0],night[n][1]))
  const nightWays=night.map((_,n)=>nightLead(n))
  const westTurn=min('20:00'),westHeads=[0,1,2,3,4,5,6].map(k=>{const from=inLine.ship(k*4*gap)(westTurn),k0=king(westTurn);return behind(t=>t<westTurn?inLine.ship(k*4*gap)(t):[king(t)[0]-k0[0]+from[0],king(t)[1]-k0[1]+from[1]])})
  const later=(k,i,early)=>blend(blend(early,inLine.ship((k*4+i)*gap),min('19:30'),min('19:58')),blend(westHeads[k].ship(i*gap),nightWays[k].ship(i*gap),min('21:05'),min('21:50')),min('19:59'),min('20:04'))
  divisions.forEach((codes,k)=>{const w=column(k,[min('18:55')]);codes.forEach((code,i)=>{out[code]=later(k,i,w.ship(i*gap))})})
  // Fifth Battle Squadron
  const barham=behind(way('14:00 56.85 4.72;14:32 56.955 4.76;15:08 56.79 4.99;15:30 56.83 5.13;15:45 56.865 5.27;16:08 56.795 5.50;16:26 56.725 5.70;16:48 56.63 5.895;16:54 56.62 5.905;17:01 56.65 5.855;17:35 56.85 5.66;18:00 57.01 5.67;18:12 57.065 5.75;18:30 57.075 5.80;18:50 57.07 5.95;20:00 56.9 5.99'))
  'BAR VAL WAR MAL'.split(' ').forEach((code,i)=>{const line=inLine.ship((24+i)*gap);out[code]=later(6,i,blend(barham.ship(i*gap),line,min('18:22'),min('18:52')))})
  const warspite=way('18:10 57.045 5.735;18:19 57.048 5.80;18:23 57.03 5.825;18:27 57.018 5.80;18:31 57.03 5.775;18:36 57.045 5.80;18:41 57.03 5.815;18:47 57.028 5.77;19:15 57.06 5.6;21:00 56.95 4.9;00:00 56.62 3.75;01:00 56.5 3.4')
  out.WAR=blend(barham.ship(2*gap),warspite,min('18:13'),min('18:19'))

  // Battle Cruiser Fleet
  const lion=way('14:00 56.75 4.87;14:15 56.83 4.86;14:32 56.918 4.857;15:07 56.745 5.085;15:13 56.755 5.155;15:30 56.845 5.26;15:45 56.87 5.45;15:52 56.855 5.54;16:02 56.80 5.62;16:12 56.752 5.71;16:26 56.69 5.84;16:38 56.64 5.95;16:43 56.64 5.985;17:00 56.704 5.838;17:10 56.757 5.77;17:35 56.91 5.70;17:50 57.015 5.675;18:00 57.049 5.70;18:16 57.075 5.87;18:27 57.08 6.0;18:34 57.06 6.08;18:50 57.0 6.21;19:08 56.955 6.25;19:14 56.935 6.255;19:40 56.87 6.21;19:59 56.83 6.05;20:21 56.753 5.92;20:40 56.667 5.833;21:27 56.49 5.595;22:00 56.27 5.56;02:43 54.98 6.0;02:50 54.985 5.96;03:30 55.16 5.88')
  line('LIO PRI QMA TIG NZL IND',lion,.5)
  const hood=way('14:00 57.99 3.62;15:15 57.83 4.25;15:45 57.74 4.66;16:30 57.44 5.2;17:00 57.25 5.6;17:38 57.03 5.99;17:46 57.035 6.05;18:00 57.075 6.03;18:10 57.11 5.985;18:16 57.10 6.01;18:21 57.09 6.045;18:34 57.054 6.125;18:45 57.03 6.17;18:55 57.01 6.2;19:10 56.99 6.21'),hoodWay=behind(hood),lionWay=behind(lion)
  out.INV=hoodWay.ship(0)
  ;['IFX','IDM'].forEach((code,i)=>{out[code]=blend(hoodWay.ship((i+1)*.5),lionWay.ship((i+5)*.5),min('18:42'),min('19:12'))})
  const near=(code,from,lead,miles,bearing,a,b)=>{out[code]=blend(from,beside(lead,miles,bearing),min(a),min(b))}
  const chester=way('14:00 57.95 3.72;15:15 57.80 4.35;17:00 57.22 5.55;17:30 57.02 5.86;17:40 57.02 5.96;17:52 57.075 6.09;18:05 57.11 6.10;18:30 57.12 6.07;19:00 57.06 6.18')
  near('CHE',chester,king,2.4,60,'18:40','19:10')
  near('CBY',beside(hood,2.2,130),king,2,130,'18:40','19:10')

  // Cruisers ahead of the Grand Fleet
  const arbuthnot=way('14:00 57.88 3.98;16:00 57.50 5.0;17:00 57.27 5.52;17:40 57.13 5.76;17:52 57.095 5.84;18:03 57.075 5.905;18:12 57.055 5.915;18:20 57.0417 5.883;18:30 57.03 5.83')
  const first1=behind(arbuthnot);out.DEF=first1.ship(0)
  out.WAO=blend(first1.ship(.5),way('18:10 57.06 5.905;18:20 57.045 5.87;18:26 57.043 5.80;18:40 57.07 5.65;19:00 57.10 5.5;20:40 57.18 5.05;03:30 57.45 3.68'),min('18:14'),min('18:24'))
  const heath=behind(blend(beside(duke,7.5,122),beside(king,2.6,45),min('17:50'),min('18:35')))
  'MIN HAM COC SHA'.split(' ').forEach((code,i)=>{out[code]=heath.ship(i*.5)})
  out.DOE=blend(blend(first1.ship(1),way('18:08 57.075 5.89;18:20 57.09 5.89;18:35 57.12 5.95;18:55 57.10 6.08'),min('18:08'),min('18:18')),heath.ship(2),min('18:35'),min('19:05'))
  out.BPR=blend(first1.ship(1.5),way('18:06 57.08 5.87;18:18 57.07 5.80;18:40 57.04 5.72;19:30 56.93 5.92;21:00 56.65 5.80;22:30 56.36 5.80;23:45 56.10 5.98;00:05 56.045 6.07;00:12 56.031 6.105;00:30 55.99 6.18'),min('18:06'),min('18:18'))

  // Light cruisers
  const scout=behind(way('14:00 56.86 5.15;14:20 56.80 5.35;14:28 56.80 5.42;14:36 56.835 5.41;15:00 56.955 5.24;15:30 56.99 5.30;15:48 56.95 5.45;16:26 56.76 5.86;16:44 56.70 5.98;17:00 56.765 5.80;17:35 56.96 5.64;18:00 57.10 5.72;18:20 57.115 5.95;18:40 57.08 6.12;19:14 56.975 6.30;19:40 56.90 6.25;20:21 56.80 5.95;21:27 56.52 5.63;22:00 56.29 5.61;02:43 55.0 6.05;03:30 55.18 5.93'))
  'GAL PHA ICT COR'.split(' ').forEach((code,i)=>{out[code]=scout.ship(i*.55)})
  const good=behind(way('14:00 56.72 4.98;14:32 56.88 5.0;15:07 56.72 5.23;15:30 56.80 5.40;15:48 56.825 5.60;16:10 56.72 5.80;16:26 56.645 5.93;16:38 56.585 6.02;16:47 56.555 6.045;16:55 56.575 5.99;17:10 56.655 5.86;17:35 56.79 5.76;18:00 56.965 5.72;18:20 57.045 5.81;18:35 57.04 5.89;18:48 57.0 5.93;19:00 57.03 5.985;19:30 56.98 6.10;20:15 56.85 6.05;21:10 56.62 5.87;22:00 56.41 5.80;22:20 56.336 5.795;22:35 56.29 5.825;23:30 56.05 5.92;02:39 55.12 6.36;02:50 55.09 6.35;03:30 55.27 6.27'))
  'SOU BIR NOT DUB'.split(' ').forEach((code,i)=>{out[code]=good.ship(i*.5)})
  const napier=behind(way('14:00 56.80 5.0;14:32 56.95 5.05;15:07 56.84 5.32;15:30 56.92 5.38;15:48 56.94 5.52;16:26 56.72 5.92;16:42 56.665 6.02;17:00 56.735 5.90;17:35 56.95 5.74;18:00 57.085 5.76;18:16 57.095 5.93;18:27 57.07 6.05;18:50 56.99 6.24;19:14 56.92 6.28;19:40 56.85 6.20;20:00 56.80 6.0;20:21 56.72 5.88;20:40 56.64 5.80;21:27 56.46 5.60;22:00 56.24 5.59;02:43 54.96 6.03;03:30 55.14 5.91'))
  'FAL YAR BKH GLO'.split(' ').forEach((code,i)=>{out[code]=napier.ship(i*.5)})
  const mesurier=behind(blend(beside(duke,3,133),beside(king,1.7,190),min('18:10'),min('18:45')))
  'CLI CTC COM CAR ROY'.split(' ').forEach((code,i)=>{out[code]=mesurier.ship(i*.45)})

  // Destroyers
  const bingham=behind(way('14:00 56.73 4.92;14:32 56.89 4.92;15:07 56.73 5.13;15:45 56.86 5.50;16:12 56.745 5.77;16:22 56.735 5.90;16:28 56.715 5.965;16:36 56.70 5.99;16:42 56.69 6.02;16:47 56.712 5.985;16:50 56.717 5.968;17:20 56.7172 5.9675;17:35 56.7171 5.967;18:00 56.717 5.967'))
  out.NTR=bingham.ship(0)
  out.NMD=blend(bingham.ship(.3),t=>place(56.7,6.0),min('16:26'),min('16:36'))
  out.PET=blend(bingham.ship(.6),behind(way('16:20 56.735 5.89;16:30 56.70 5.955;16:40 56.69 5.96;17:00 56.72 5.81;17:35 56.93 5.67;18:00 57.06 5.67;18:20 57.10 5.80;19:00 57.06 6.05;20:00 56.86 6.08;21:01 56.67 5.87;22:00 56.36 5.96;02:39 55.12 6.45;03:30 55.27 6.38')).ship(0),min('16:27'),min('16:38'))
  out.OSW=way('14:00 56.80 4.98;14:32 56.95 4.98;15:07 56.90 5.06;15:47 56.95 5.2;16:26 56.80 5.65;17:00 56.74 5.79;17:35 56.94 5.66;18:00 57.045 5.76;18:06 57.03 5.86;18:12 57.012 5.93;18:16 57.025 5.90;18:40 57.05 5.80;19:30 57.10 5.6;21:00 57.08 5.2;03:30 57.2 3.7')
  const jones=way('14:00 57.96 3.70;15:15 57.82 4.33;17:00 57.225 5.665;17:38 57.035 5.94;17:48 57.025 6.02;17:56 57.012 6.055;18:04 57.002 6.066;18:20 57.0005 6.0667;19:02 57.0 6.067;20:00 57.0 6.067')
  out.SHK=jones;out.ACA=behind(jones).ship(.35)
  const acasta=way('17:50 57.022 6.02;18:00 57.02 6.045;18:10 57.03 6.05;18:20 57.045 6.03;18:40 57.055 6.01;19:30 57.056 6.0;21:00 57.06 5.9;03:30 57.35 4.9')
  out.ACA=blend(out.ACA,acasta,min('17:54'),min('18:06'))
  const wintour=behind(blend(beside(duke,2.6,150),way('18:10 57.08 5.98;18:40 57.12 6.05;19:10 57.04 6.24;19:40 56.90 6.31;20:21 56.80 6.15;21:01 56.68 5.93;22:00 56.44 5.93;23:00 56.29 6.06;23:20 56.225 6.085;23:29 56.203 6.098;23:40 56.2 6.1;01:45 56.2 6.1;03:30 56.2 6.1'),min('17:50'),min('18:30')))
  out.TIP=wintour.ship(0)
  const leave=(code,i,text,a,b)=>{out[code]=blend(wintour.ship(i*.32),way(text),min(a),min(b))}
  leave('SPI',1,'23:26 56.214 6.088;23:33 56.196 6.082;23:38 56.193 6.09;23:44 56.205 6.075;00:30 56.28 5.95;03:30 56.5 5.1','23:25','23:32')
  leave('SPA',2,'23:26 56.22 6.085;23:36 56.215 6.08;23:44 56.232 6.09;23:55 56.262 6.098;00:20 56.267 6.10;03:30 56.267 6.10','23:26','23:34')
  leave('BRO',3,'23:26 56.227 6.085;23:36 56.213 6.074;23:44 56.23 6.084;23:55 56.264 6.092;00:20 56.29 6.08;03:30 56.55 5.9','23:26','23:34')
  leave('ARD',4,'23:26 56.233 6.085;23:36 56.225 6.07;23:50 56.17 6.06;00:10 56.02 6.13;00:19 55.985 6.215;00:30 55.98 6.22;03:30 55.98 6.22','23:27','23:36')
  leave('FOR',5,'23:26 56.24 6.085;23:36 56.232 6.07;23:50 56.175 6.055;00:05 56.04 6.09;00:13 56.017 6.117;00:30 56.015 6.12;03:30 56.015 6.12','23:27','23:36')
  const eleventh=blend(beside(duke,2.8,110),way('18:10 57.10 5.97;18:40 57.12 6.08;19:10 57.02 6.23;19:40 56.88 6.31;20:21 56.78 5.99;21:01 56.63 5.78;21:40 56.47 5.81;22:10 56.35 5.83;22:40 56.2 5.92;02:39 55.12 6.31;03:30 55.27 6.21'),min('17:50'),min('18:30'))
  out.CST=eleventh
  const stirling=behind(blend(beside(duke,2.6,20),way('18:10 57.15 5.86;18:40 57.12 5.92;19:10 57.05 6.02;19:40 56.93 6.20;20:21 56.83 6.12;21:01 56.68 5.97;22:00 56.44 6.0;23:30 56.12 6.21;00:30 55.92 6.36;01:15 55.80 6.52;01:45 55.765 6.635;02:02 55.73 6.70;02:09 55.735 6.725;02:16 55.77 6.69;02:40 55.85 6.55;03:30 55.72 6.45'),min('17:50'),min('18:30')))
  'FAU OBE OST'.split(' ').forEach((code,i)=>{out[code]=stirling.ship(i*.3)})
  out.TUR=way('14:00 56.72 4.86;14:32 56.90 4.87;15:07 56.75 5.03;15:45 56.83 5.42;16:26 56.72 5.80;16:42 56.64 5.95;17:00 56.70 5.80;17:35 56.90 5.65;18:00 57.05 5.66;18:30 57.12 5.9;19:10 57.04 6.18;20:00 56.86 6.12;21:01 56.67 5.90;22:00 56.42 5.95;23:30 56.13 6.13;00:15 55.985 6.235;00:26 55.95 6.283;03:30 55.95 6.283')
  out.EGD=way('14:00 56.86 4.98;14:40 56.95 5.05;15:07 56.93 5.10;15:47 56.92 5.12;17:00 56.88 5.05;18:00 57.05 5.35;18:40 57.12 5.52;19:40 57.12 5.35;20:30 57.165 5.10;20:40 57.182 5.036;03:30 57.452 3.665')

  // High Seas Fleet
  const hgap=.7*.7,battle='KON GKF KPZ MRK KAI KAN PRL FDG OSF THR HLG OLD POS RHL NAS WES DEU HES POM HAN SLN SHL'.split(' ')
  const konig=way('14:00 55.83 6.28;15:00 56.08 6.20;16:00 56.36 6.12;16:38 56.545 6.07;16:46 56.58 6.08;17:00 56.634 6.13;17:20 56.72 6.06;17:42 56.82 5.99;18:00 56.90 5.95;18:15 56.965 5.935;18:25 57.0 5.965;18:33 57.014 6.005;18:45 57.02 6.08;19:30 57.02 6.3')
  const t1=min('18:35'),t2=min('18:57'),t3=min('19:19'),n=battle.length,lineA=behind(konig)
  // A battle turn: all ships go about together and the last one leads back on another way.
  const speedUp=(t,at,turning)=>{const d=t-at;return d<-turning?0:d>turning?d:(d+turning)**2/(4*turning)}
  function about(before,when,order,text){
    // The way back begins as the line stood at the turn, from the old head to the old tail.
    const stood=order.slice().reverse().map(i=>before[i](when)),dense=[]
    for(let i=0;i<stood.length-1;i++)for(let k=0;k<6;k++)dense.push([0,1].map(c=>stood[i][c]+(stood[i+1][c]-stood[i][c])*k/6))
    const lead=way(text),tail=stood.at(-1),points=[...dense,tail],on=steps(when,last).map(t=>{const p=lead(t),k=smooth(when,when+16,t);return [tail[0]+(p[0]-tail[0])*k,tail[1]+(p[1]-tail[1])*k]}).slice(1)
    const w=wake([...points,...on],()=>0),base=w.sum[points.length-1]
    const back=stood.map((_,i)=>base-w.sum[Math.min(points.length-1,i*6)]).reverse()
    const ways=[]
    order.forEach((ship,k)=>{ways[ship]=t=>{const q=Math.min(on.length-.001,speedUp(t,when,3.5)*2),i=Math.floor(q),s=w.sum[points.length-1+i],e=w.sum[Math.min(w.sum.length-1,points.length+i)];return w.at(s+(e-s)*(q-i)-back[k])}})
    return ways
  }
  const down=Array.from({length:n},(_,i)=>i),upward=down.slice().reverse()
  const A=down.map(i=>lineA.ship(i*hgap))
  const B=about(A,t1,upward,'18:35 56.92 5.96;18:50 56.90 5.86;19:10 56.89 5.7;21:00 56.8 5.3')
  const AB=down.map(i=>blend(A[i],B[i],t1-2.5,t1+2.5))
  const C=about(AB,t2,down,'18:57 56.945 5.95;19:08 56.945 5.965;19:14 56.945 5.985;19:19 56.945 6.0;19:40 56.94 6.1')
  const ABC=down.map(i=>blend(AB[i],C[i],t2-2.5,t2+2.5))
  const D=about(ABC,t3,upward,'19:19 56.915 5.86;19:40 56.875 5.72;20:00 56.81 5.63;20:23 56.725 5.60;20:40 56.69 5.50;21:14 56.60 5.41;22:00 56.46 5.56;23:00 56.29 5.89')
  const home=way('19:00 56.98 5.85;19:40 56.88 5.72;20:23 56.735 5.635;20:40 56.70 5.53;21:14 56.62 5.43;22:00 56.473 5.565;22:35 56.355 5.755;23:30 56.195 6.075;23:40 56.165 6.11;00:10 56.05 6.17;00:25 55.99 6.27;02:10 55.69 6.82;02:30 55.60 6.90;03:30 55.53 7.22'),homeWay=behind(home)
  const homeOrder='WES NAS RHL POS OLD HLG THR OSF FDG PRL KAN KAI MRK KPZ GKF KON DEU POM HAN SLN SHL HES'.split(' ')
  battle.forEach((code,i)=>{out[code]=blend(blend(ABC[i],D[i],t3-2.5,t3+2.5),homeWay.ship(homeOrder.indexOf(code)*hgap),min('20:44'),min('21:40'))})
  // Hipper's battlecruisers
  const hipper=way('14:00 56.42 5.98;14:40 56.62 5.97;15:20 56.86 5.90;15:30 56.915 5.83;15:35 56.945 5.775;15:41 56.945 5.75;15:48 56.925 5.755;16:02 56.86 5.83;16:12 56.812 5.915;16:26 56.745 6.03;16:38 56.69 6.13;16:46 56.665 6.175;16:52 56.68 6.17;17:00 56.735 6.13;17:20 56.85 6.03;17:35 56.94 5.93;17:50 57.005 5.94;18:00 57.012 6.0;18:07 56.998 6.03;18:14 56.985 6.03;18:24 56.99 6.075;18:32 56.985 6.11;18:37 56.965 6.10;18:45 56.95 6.02;19:00 56.94 5.98;19:14 56.945 6.025;19:18 56.947 6.04;19:22 56.935 6.03;19:45 56.87 5.85;20:00 56.82 5.79;20:23 56.735 5.775;20:36 56.705 5.72;21:00 56.65 5.58;21:30 56.56 5.55'),hip=behind(hipper)
  'LUT DER SEY MOL VDT'.split(' ').forEach((code,i)=>{out[code]=blend(hip.ship(i*.5-(i&&0)),homeWay.ship((24+i)*hgap),min('21:20'),min('22:10'))})
  ;'DER SEY MOL VDT'.split(' ').forEach((code,i)=>{const was=out[code];out[code]=blend(was,blend(hip.ship(i*.5),homeWay.ship((23+i)*hgap),min('21:20'),min('22:10')),min('18:38'),min('18:58'))})
  out.LUT=blend(hip.ship(0),way('18:36 56.965 6.09;18:46 56.95 6.03;19:00 56.935 5.95;20:00 56.80 5.72;21:00 56.70 5.55;22:00 56.58 5.44;00:00 56.38 5.44;01:45 56.283 5.467;03:30 56.283 5.467'),min('18:36'),min('18:48'))
  const boedicker=behind(blend(way('14:00 56.66 5.80;14:20 56.79 5.66;14:28 56.83 5.60;14:40 56.90 5.50;15:10 57.0 5.40;15:30 57.0 5.55;15:48 56.95 5.80;16:12 56.80 6.0;16:38 56.66 6.18;16:48 56.655 6.21;17:00 56.75 6.17;17:35 56.97 6.0;17:50 57.04 6.02;17:57 57.045 6.055;18:04 57.01 6.075;18:14 56.985 6.11;18:30 56.98 6.16;18:50 56.945 6.02'),beside(hipper,1.6,250),min('18:50'),min('19:25')))
  out.FRF=blend(boedicker.ship(0),homeWay.ship(-2.2),min('21:00'),min('22:00'));out.PIL=blend(boedicker.ship(.5),homeWay.ship(-1.7),min('21:00'),min('22:00'))
  out.ELB=blend(blend(boedicker.ship(1),beside(homeWay.ship(1),.5,226),min('20:40'),min('21:40')),way('23:20 56.215 6.02;23:32 56.18 6.04;23:45 56.16 6.03;00:30 56.14 5.95;02:00 56.133 5.933;03:30 56.133 5.933'),min('23:24'),min('23:34'))
  out.WIE=blend(boedicker.ship(1.5),t=>place(57,5.95),min('17:54'),min('18:04'))
  const reuter=behind(blend(blend(beside(konig,3,335),beside(konig,1.3,240),min('17:20'),min('17:55')),blend(beside(home,1.6,250),way('21:50 56.48 5.68;22:10 56.40 5.745;22:22 56.352 5.775;22:32 56.315 5.79;22:45 56.28 5.83;23:30 56.14 6.05;02:10 55.65 6.78;03:30 55.51 7.24'),min('21:40'),min('22:05')),min('18:20'),min('19:40')))
  'STT MUN FRA STU HBG'.split(' ').forEach((code,i)=>{out[code]=reuter.ship(i*.45)})
  out.FRA=blend(out.FRA,way('22:20 56.352 5.755;22:32 56.322 5.768;22:40 56.317 5.767;03:30 56.317 5.767'),min('22:26'),min('22:34'))
  out.ROS=blend(blend(blend(beside(konig,2.2,10),beside(konig,1.1,300),min('17:20'),min('17:55')),beside(homeWay.ship(1.5),.55,226),min('18:20'),min('20:30')),way('23:20 56.22 6.03;23:34 56.18 6.05;00:30 56.03 6.12;02:30 55.75 6.15;03:30 55.70 6.15'),min('23:28'),min('23:40'))
  out.REG=blend(beside(hipper,1.2,60),beside(homeWay.ship(3),.7,46),min('18:40'),min('21:00'))
  // Torpedo boats
  const goehle=behind(blend(beside(hipper,.9,240),way('16:14 56.77 5.895;16:20 56.74 5.955;16:27 56.713 5.972;16:34 56.702 5.984;17:00 56.7 5.983'),min('16:12'),min('16:20')))
  out.VTN=goehle.ship(0);out.VTS=goehle.ship(.3)
  out.VAE=blend(beside(hipper,1.3,20),t=>place(56.9+.0004*Math.max(0,300-t)*.5,6.083),min('17:58'),min('18:14'))
  const boats=blend(beside(hipper,1,75),way('19:10 56.94 6.05;19:18 56.95 6.085;19:24 56.945 6.135;19:28 56.935 6.13;19:34 56.91 6.03;19:50 56.86 5.82;20:23 56.735 5.70;21:14 56.60 5.44'),min('19:06'),min('19:16')),boatWay=behind(boats)
  out.SDF=boatWay.ship(0);out.GEV=blend(boatWay.ship(.3),homeWay.ship(-1),min('21:00'),min('22:00'))
  out.VIV=blend(beside(konig,1.4,75),beside(homeWay.ship(8.6),.42,46),min('18:20'),min('21:00'))
  return out
}

/** Heading in degrees from the way a ship makes. A ship that has stopped keeps her last one. */
export function headingOf(way,t){
  for(let back=0;back<60;back+=1){
    const a=way(t-back-.4),b=way(t-back+.4),d=Math.hypot(b[0]-a[0],b[1]-a[1])
    if(d>.06)return Math.atan2(b[0]-a[0],a[1]-b[1])/rad
  }
  return 0
}
