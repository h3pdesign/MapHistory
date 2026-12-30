// The Titanic from starboard above her black hull, and the ports in it: traced on the side elevation in The Shipbuilder, June 1911, which shows both sisters.
// Changed to what is told of the Titanic when she sailed: the forward half of deck A closed by a screen with windows, the cabins of deck B out to the ship's
// side with narrow windows in uneven steps, and the Café Parisien aft. The colours follow photographs.
import {area,line,many,part,ring,span} from '../../resolution/pen.js'
import {lineAt} from '../bismarck/plan.js'
import {BOOT,DIM,GLASS,PALE,bar,portLight} from '../steel/parts.js'
import {tracer} from '../steel/profile.js'
import {titanic} from '../../linerPorts.js'
import {plan as rooms} from './rooms.js'

const {plan,rows,radius}=titanic

const PAINT='#f3efe4',BUFF='#d39a57',GOLD='#d9b23c'
const at=(...l)=>{const p=span(0,l.length/2-1,1).map(i=>[l[2*i],l[2*i+1]]);return x=>lineAt(p,x)}
/** Lines that run along the ship, x and row on the plan. rim: the gold line; boat, prom, bridge: upper and lower edge of the white bands. */
const rim=at(0,737,400,751,600,757,850,764,1300,770,2000,773,2700,773,3300,770,3800,765,4300,754,4600,746,4900,733,5150,717,5375,699)
const edge=at(1280,620,2400,622,2600,618,3100,613,3400,611,3800,606,4000,602,4170,594,4225,587),under=at(1280,628,2300,630,2600,628,3000,625,3300,621,3700,617,4000,612,4170,605,4225,598)
const bulwark=at(1165,654,1300,656,1800,658,2300,661,2800,661,3200,659,3600,655,3850,650,4000,645,4100,640,4225,637),band=at(890,680,1180,687,1300,689,1900,693,2400,695,2700,694,3100,692,3400,689,3650,684,3900,677,4150,671,4225,668)
const plate=at(890,706,1300,712,1900,716,2400,718,2900,718,3400,716,3650,713,3900,707,4100,700,4225,695,4280,692),roof=at(3000,567,3300,566,3700,561,4000,556,4060,552)
const row=(p,name,f,r=radius[name],id='ports')=>part(id,rows[name][1].map(x=>portLight(...p.q(x,rows[name][0](x)),r,f)))
/** The ports in the black hull, the doors for passengers and stores, and the square ports through which the bunkers were filled. */
export const hullSide=kit=>{const p=tracer(plan,kit),box=(id,list,f='#45413e')=>part(id,list.map(([x,y,x2,y2])=>area([[x,y],[x2,y],[x2,y2],[x,y2]].map(q=>p.q(...q)),f,{w:.45,c:PAINT})))
  return [p.lines('hull',[span(4,5374,60).concat(5374).flatMap(x=>[x,rim(x)])],{w:1.3,c:GOLD}),...['saloon','dining','upper','middle','lower'].map(k=>row(p,k,'#e9e1cc')),box('ports',[[1976,805,1988,818]],'#e9e1cc'),box('doors',titanic.doors),
    box('coal',[2295,2377,2446,2537,2715,2756,2816,3141,3211,3280,3463,3557].map(x=>[x-6,924,x+6,937])),box('coal',[[3889,920],[3934,919],[4014,917],[4102,915],[4190,914],[4263,913],[4347,910],[4420,908]].map(([x,y])=>[x-6,y-7,x+6,y+7]))]}
/** Windows of deck B from the rooms behind them, [middle, half breadth]: wide in the café and the private promenades, else three to a cabin and two to a bath. */
const windows=rooms.bridge.flatMap(([id,a,b,y,y2,,k=1])=>{
  if(id==='cafe'||y>10)return span(a+1.2,b-.6,id==='cafe'?2.1:1.55).map(x=>[x*20,id==='cafe'?14:11])
  return b<90||y2<12.8?[]:span(0,k-1,1).flatMap(i=>{const w=(b-a)/k*20,m=a*20+(i+.5)*w;return id==='service'?[[m-7,4],[m+9,4]]:[[m-w*.27,5.5],[m+w*.16,5.5],[m+w*.16+14,5.5]]})})

export const profile=kit=>{
  const p=tracer(plan,kit),out=[],add=(...x)=>out.push(...x),H='house'
  const screen=[3008,3120,3229,3340,3445,3560,3644,3755,3850,3963,4073,4168]
  const wall=(id,l,o={})=>p.wall(id,l,{f:PAINT,w:.5,...o}),slab=(id,x,x2,y,t=3)=>p.wall(id,[x,y,x2,y+t],{f:PALE,w:.45})
  /** A band of plates between two lines along the ship. */
  const strip=(id,f,g,x,x2,o)=>{const xs=span(x,x2,60).concat(x2);return wall(id,[...xs.flatMap(v=>[v,f(v)]),...xs.reverse().flatMap(v=>[v,g(v)])],o)}
  const panes=(id,xs,y,y2,w=5,arch)=>part(id,xs.map(x=>{const f=typeof y==='function'?[y(x)-y2,y(x)]:[y,y2],k=arch?w*.75:1.5;return [area([[x-w,f[1]],[x-w,f[0]+k],[x-w*.5,f[0]+k*.25],[x,f[0]],[x+w*.5,f[0]+k*.25],[x+w,f[0]+k],[x+w,f[1]]].map(q=>p.q(...q)),GLASS,{w:.25}),w>5?many([[p.q(x,f[0]),p.q(x,f[1])],[p.q(x-w,f[0]+(f[1]-f[0])*.45),p.q(x+w,f[0]+(f[1]-f[0])*.45)]],{w:.18}):'']}))
  const doors=(id,list,f='#b98d5d')=>part(id,list.map(([x,y,x2,y2])=>area([[x,y],[x2,y],[x2,y2],[x,y2]].map(q=>p.q(...q)),f,{w:.3})))
  const posts=(id,xs,f,g,t=.16)=>part(id,xs.map(x=>bar(p.q(x,f(x)),p.q(x,g(x)),t,PAINT,{w:.25})))
  const rail=(x,x2,f,g,n=4,step=24)=>p.lines('rails',[...span(0,n-1,1).map(i=>span(x,x2-1,60).concat(x2).flatMap(v=>[v,f(v)+(g(v)-f(v))*i/n])),...span(x,x2,(x2-x)/Math.max(1,Math.round((x2-x)/step))).map(v=>[v,f(v),v,g(v)])],{w:.22}),flat=y=>()=>y
  /** An electric crane: post, its foot, points where jib and stay begin, tip, end of the hook. */
  const crane=([x,y,x2,y2],[a,b],[c,d],[u,v],hook)=>[p.rod('cranes',[a,b,u,v],.34,PALE),p.rod('cranes',[c,d,u,v],.16),wall('cranes',[x,y,x2,y2]),part('cranes',[[a,b],[c,d]].map(q=>ring(...p.q(...q),.26,{f:DIM,w:.3})),ring(...p.q(u,v),.34,{f:PALE,w:.5}),line([p.q(u,v),p.q(u,hook-8),p.q(u+4,hook-3),p.q(u,hook),p.q(u-4,hook-3)],{w:.45}))]
  const cowl=(x,x2,y,foot)=>part('cowls',area([[x,foot],[x+(x2-x)*.2,y+(foot-y)*.4],[x+(x2-x)*.55,y+4],[x2,y],[x2,foot]].map(q=>p.q(...q)),PAINT,{w:.55}),line([p.q(x2,y),p.q(x2,foot)],{w:1.2,c:DIM}))
  /** A lifeboat between two davits that bend over it. */
  const lifeboat=(x,x2,y,y2,after,ahead,top,foot)=>{const f=u=>y+(y2-y)*u;return [part('boats',area([[x-3,y-1],[(x+x2)/2,f(.5)-1],[x2+3,y2-1],[x2,f(1)+18],[x2-14,f(1)+29],[x2-24,f(1)+32],[x+20,y+33],[x+8,y+30],[x+2,y+14]].map(q=>p.q(...q)),'#fbf8ee',{w:.6}),area([[x-3,y-1],[(x+x2)/2,f(.5)-1],[x2+3,y2-1],[x2-40,f(.8)+7],[(x+x2)/2,f(.5)+12],[x+40,f(.2)+8]].map(q=>p.q(...q)),'#e6dcc2',{w:.35}),line([[x+2,y+4],[(x+x2)/2,f(.5)+16],[x2-2,y2+4]].map(q=>p.q(...q)),{w:.4,c:'#b98d5d'})),
    part('boats',many([[x+17,1],[x2-17,0]].flatMap(([u,s])=>[[u-2,0],[u+2,0]].map(([v])=>[p.q(v,top+3),p.q(v,s?y+2:y2+2)])),{w:.3}),line([[after+18,top],[ahead-18,top]].map(q=>p.q(...q)),{w:.35}),[[after,1],[ahead,-1]].map(([d,s])=>line([[d,foot],[d,y+3],[d+s*2,top+22],[d+s*8,top+9],[d+s*17,top],[d+s*24,top+1]].map(q=>p.q(...q)),{w:1.5,c:PAINT}))),part('boats',[[after,1],[ahead,-1]].map(([d,s])=>many([-1.6,1.6].map(o=>[[d+o,foot],[d+o,y+3],[d+o+s*2,top+22],[d+s*8+o,top+9+o*s*.6],[d+s*17,top+o]].map(q=>p.q(...q))),{w:.35})))]}

  /* ---- masts, stays, aerial, flags ---- */
  add(p.lines('masts',[[874,-164,280,715],[880,-158,1615,568],[917,28,1602,568],[950,207,1310,560],[862,-250,836,-165,820,0,818,110,824,250,850,520,886,757],[862,-250,846,-165,835,0,835,150,845,350,861,540,890,757],[877,-160,882,60,887,400,891,757],[911,30,907,400,902,704],[978,440,981,700],
    [4528,-155,5372,672],[4562,32,5372,672],[4592,215,5130,680],[4525,-140,4322,676],[4555,40,4332,676],[4508,-240,4475,-100,4463,50,4470,220,4500,440,4540,620,4570,745],[4508,-240,4488,-100,4480,50,4487,220,4513,440,4546,620,4570,745],[4639,525,4620,690],[4588,258,4355,433]],{w:.3}))
  add(p.lines('aerials',[[880,-179,1960,-96,2700,-84,3400,-104,4330,-160,4520,-168],[880,-174,1960,-88,2700,-76,3400,-96,4330,-150,4520,-163],[4340,-165,4336,-148],[3400,-96,3440,300,3500,556]],{w:.22}))
  add(wall('masts',[859,-257,865,-257,922,30,955,207,1000,440,1035,680,1018,680,940,207,912,60],{f:'#c9a06a'}),wall('masts',[4509,-250,4515,-250,4562,30,4596,215,4634,450,4674,706,4656,706,4585,250,4550,20],{f:'#c9a06a'}))
  add(p.shape('masts',[4633,441,4657,441,4657,473,4638,473],PAINT),p.lines('masts',[[4635,447,4657,447],[4636,428,4639,416,4643,428]]),p.rod('masts',[4355,433,4646,676],.3),p.lines('masts',[[4359,440,4362,520]]),...[[942,207,936,650,957,650],[4588,262,4576,745,4597,745]].map(([x,y,a,y2,b])=>p.lines('masts',[[x-1,y,a,y2],[x+1,y,b,y2],...span(1,43,1).map(i=>[x-1+(a-x+1)*i/44,y+(y2-y)*i/44,x+1+(b-x-1)*i/44,y+(y2-y)*i/44])],{w:.28})))
  add(p.shape('flags',[860,-250,790,-254,786,-228,768,-200,800,-206,846,-196],'#b8322a'),part('flags',area(span(0,9,1).map(i=>{const [a,z]=p.q(826,-228),r=i%2?.22:.55,t=Math.PI/2+i*Math.PI/5;return [a+r*Math.cos(t),z+r*Math.sin(t)]}),'#fff',{w:0})))
  add(p.rod('flags',[16,708,-53,582],.18,'#c9a06a'),p.shape('flags',[-55,590,-70,600,-104,606,-122,614,-110,640,-102,668,-72,660,-60,649,-36,642],'#2f4a78'),p.shape('flags',[-55,590,-70,600,-88,604,-82,626,-46,618],'#c9472a'),p.lines('flags',[[-46,618,-88,604],[-55,590,-82,626],[-62,595,-66,622],[-51,604,-85,615]],{w:.6,c:'#fff'}),p.rod('flags',[5370,672,5366,566],.18,'#c9a06a'))

  /* ---- poop with the docking bridge ---- */
  add(rail(20,652,at(20,689,652,702),at(20,711,652,721)),p.lines('bridge',[[226,645,226,718],[252,645,252,718],[280,645,280,718],[226,668,252,696],[252,668,226,696],[192,694,212,655,226,646],[194,716,226,668]],{w:.45}),slab('bridge',224,281,661,5),rail(226,280,flat(645),flat(661),3,14))
  add(strip(H,at(0,713,320,719,650,725),rim,2,650),wall(H,[650,703,656,703,656,740,662,750,672,756,690,759,650,759]),part('capstan',[[36,1],[116,1.2]].map(([x,r])=>area([[-r*.6,0],[-r*.35,r*.6],[-r*.6,r],[r*.6,r],[r*.35,r*.6],[r*.6,0]].map(([a,z])=>{const q=p.q(x,712);return [q[0]+a,q[1]+z]}),DIM,{w:.4}))),row(p,'poop',GLASS))
  add(wall('cranes',[540,690,612,705]),crane([566,626,578,690],[588,682],[584,628],[750,594],644),wall('hatches',[688,757,753,776]),wall('hatches',[814,762,890,779]))

  /* ---- bridge deck aft, open to the well ---- */
  add(rail(893,978,at(893,706,978,708),at(893,742,978,742),4,22),crane([942,692,954,742],[936,738],[936,697],[789,634],678),wall(H,[895,680,1165,706]),rail(893,1165,at(893,648,1165,654),flat(679),5,33),doors(H,[[1007,686,1017,706]]),panes(H,[993,1118],687,703,5.8))
  add(wall('cranes',[1150,640,1206,654]),wall(H,[1206,622,1292,655]),doors(H,[[1250,630,1262,654]]),slab('decks',1184,1310,619,4),rail(1184,1308,flat(594),flat(618),4,20),crane([1172,587,1184,640],[1166,634],[1166,591],[1050,554],598))

  /* ---- houses of the boat deck ---- */
  add(wall(H,[1348,522,1426,568]),p.ports(H,535,[1370],.2),wall(H,[1330,568,1462,622]),panes(H,[1392,1430],572,600,10,1),rail(1330,1462,flat(548),flat(568),2,27),wall(H,[1605,568,2064,622]),slab(H,1603,2064,567,3),rail(2064,2100,flat(552),flat(569),1,24))
  add(wall('skylights',[2098,533,2225,553]),panes('skylights',[2115,2145,2178,2207],538,551,12),wall(H,[2064,569,2114,622]),wall(H,[2114,553,2229,605]),p.lines(H,[[2114,568,2229,568],[2135,553,2135,568],[2156,553,2156,568],[2181,553,2181,568]]),doors(H,[[2116,582,2127,604]]),panes(H,[2160],583,599,5.5,1))
  add(wall(H,[2299,571,2575,604]),slab(H,2297,2576,569,4),rail(2299,2575,at(2299,554,2575,551),flat(569),1,23),panes(H,[2357,2392],581,599,7.5,1),doors(H,[[2467,583,2479,604]]),rail(2575,3002,at(2575,585,3002,582),at(2575,604,3002,601),2,29))
  add(p.lines('compass',[[2776,545,2727,602],[2781,546,2734,602],[2778,550,2759,602],[2783,550,2765,602],[2802,545,2820,602],[2808,545,2827,602],[2778,552,2818,600],[2803,548,2762,600],[2776,522,2738,563,2732,572,2734,590]],{w:.5}),wall('compass',[2776,523,2807,545]),p.lines('compass',[[2788,520,2788,545],[2796,520,2796,545]]),p.ball('compass',2792,513,.4))
  add(wall(H,[3002,569,3050,567,3262,565,3262,600,3002,602]),p.lines(H,[[3050,567,3050,601]]),panes(H,[3065,3099,3134,3172,3211,3246],573,599,8.5,1),slab(H,3002,3262,565,3),rail(3002,3256,at(3002,544,3256,540),at(3002,566,3256,565),2,24),cowl(3258,3286,520,570))
  add(strip('officers',roof,at(3262,612,4060,600),3262,4060),rail(3288,4060,at(3288,541,3700,537,4060,531),roof,2,26),panes('officers',[3310,3352,3394,3464,3500,3560,3604,3668,3706,3760,3812,3868,3930,3990],x=>roof(x)+13,10,4.5),cowl(3720,3772,512,566),cowl(3968,4004,517,560))
  add(strip(H,at(2114,605,3000,601,3270,599),edge,2114,3270),p.shape(H,[2241,606,2247,606,2247,620,2241,620],DIM))
  /* ---- the four funnels, the last one shorter in breadth ---- */
  const guys=[[[1614,280,1395,580],[1640,277,1559,580],[1666,270,1680,575],[1692,268,1742,580],[1712,265,1920,555],[1757,283,2067,578]],[[2335,278,2182,605],[2350,277,2302,605],[2370,270,2363,600],[2395,268,2463,600],[2417,265,2550,600],[2438,262,2658,600]],[[3050,278,2888,600],[3076,277,3022,600],[3100,270,3122,595],[3122,268,3185,600],[3170,262,3392,565],[3185,258,3510,565]],[[3764,280,3642,545],[3788,277,3714,560],[3813,270,3812,555],[3838,268,3902,555],[3862,262,4002,565],[3885,258,4095,575]]]
  guys.forEach((list,i)=>{const d=[0,701,1429,2147][i],e=[0,-8,-5,-1][i],w=i?7:0,q=l=>l.map((v,j)=>j%2?v+e:v+d),r=l=>l.map((v,j)=>j%2?v+e:v+d+w),foot=[570,570,568,558][i],s=(foot-570)*.17
    add(wall('funnel',[...q([1603,279]),...r([1740,258]),1790+d+w+s,foot,1647+d+s,foot],{f:BUFF,w:.8,round:1}),wall('funnel',[...q([1583,160]),...r([1722,137,1740,258]),...q([1603,279])],{f:BOOT,w:.7}),wall('funnel',[...q([1579,157]),...r([1723,133,1724,139]),...q([1581,163])],{f:BOOT,w:.6}))
    add(p.lines('funnel',[[...q([1603,284]),...r([1741,263])]],{w:.3}),...[[[1577,219],[1637,570]],[[1586,218],[1645,570]]].map(([a,b])=>p.rod('funnel',[...q(a),b[0]+d+s,foot],.3,PALE)),...[[[1735,191],[1793,570]],[[1743,190],[1802,570]]].map(([a,b])=>p.rod('funnel',[...r(a),b[0]+d+w+s,foot],.3,PALE)),p.lines('masts',list,{w:.3}))})

  /* ---- wheelhouse and bridge ---- */
  add(strip('bridge',at(4060,578,4225,571),at(4060,601,4225,590),4060,4225),wall('bridge',[4060,577,4118,577,4118,601,4060,601]),wall('bridge',[4118,560,4174,557,4174,598,4118,601]),panes('bridge',[4154],565,582,6.5),wall('bridge',[4174,577,4225,571,4225,590,4174,598]),panes('bridge',[4197],560,574,8),p.lines('bridge',[[4103,550,4103,578],[4117,550,4117,560],[4225,547,4225,590]],{w:.5}),p.shape('bridge',[4058,547,4228,543,4229,548,4058,552],PALE))

  /* ---- promenade deck A: the house behind the open rail, forward the screen ---- */
  add(strip(H,under,bulwark,1292,4225,{dark:.1}),panes(H,[1325,1357,1390,1427],629,653,8,1),panes(H,[1507,1541,1573,1608,1708,1737,1772,1814],631,653,8),panes(H,[1925,1981,2036],630,655,8,1),panes(H,[2335,2389],632,656,8.5,1),doors(H,[[1877,638,1888,657],[2277,639,2290,659]]),panes(H,[2505,2558,2585,2617,2668,2702,2758,2811],635,656,4),panes(H,[2869,2923,2978],631,656,8.5,1))
  add(posts('promenades',[1309,1337,1433,1498,1518,1657,1700,1750,1877,1935,2101,2155,2213,2236,2251,2292,2347,2455,2495,2562,2625,2678,2728,2786,2843,2897,2953],under,bulwark),posts('promenades',[1337,1657,1935,2101,2213,2455,2678,2786,2843,2897,2953],under,bulwark,.24))
  add(strip('screen',under,bulwark,3008,4168),screen.slice(1).map((x,i)=>{const from=screen[i],k=Math.round((x-from)/28);return panes('screen',span(0,k-1,1).map(j=>from+(j+.5)*(x-from)/k),v=>bulwark(v)-7,20,10)}),posts('screen',screen,under,bulwark,.2),posts('promenades',[4222],under,bulwark,.3))
  add(strip('decks',edge,under,1280,4225,{f:PALE}),strip(H,bulwark,band,1165,4225),p.lines(H,[span(1165,4225,60).flatMap(x=>[x,bulwark(x)+3])],{w:.25}))
  /* ---- deck B with its uneven windows, deck C with ports, down to the gold line ---- */
  add(strip(H,band,plate,1165,4225),strip(H,plate,rim,978,4225),wall(H,[4225,695,4280,692,4281,712,4284,728,4292,742,4302,750,4316,754,4225,756]),wall(H,[978,708,978,735,972,748,962,758,948,766,980,767]),p.lines(H,[span(978,4225,60).flatMap(x=>[x,plate(x)+3])],{w:.25}))
  add(panes(H,[1156,1178,1213,1233],688,703,5.6),panes(H,[1268,1281,1337,1376],690,705,5),panes(H,[1711,1745,1785,1808,1851],695,711,5.5),part(H,windows.map(([x,w])=>area([[x-w,plate(x)-19],[x+w,plate(x)-19],[x+w,plate(x)-5],[x-w,plate(x)-5]].map(q=>p.q(...q)),GLASS,{w:.25}))),panes(H,[1007,1034,1066,1095,1121,1149,1176,1200,1318,1344,1368],740,757,8),panes(H,[4252],694,709,7),row(p,'shelter',GLASS))
  add(doors('doors',[[1215,747,1243,789],[1257,747,1286,789],[3366,692,3394,735],[3423,692,3448,735]],'#e3dccb'),...[2243,3643].map(x=>p.rod('joints',[x,622+(x>3e3?-4:0),x,rim(x)],.12,DIM)))
  add(...[[1312,1496,582,582,1303,1503],[1517,1696,582,581,1511,1701],[1716,1896,582,580,1710,1904],[1925,2106,580,579,1917,2113]].map(q=>lifeboat(...q,541,620)),lifeboat(3273,3452,575,567,3267,3462,538,611),lifeboat(3474,3660,574,565,3472,3667,535,609),lifeboat(3683,3862,569,560,3677,3870,531,606),lifeboat(3893,4045,570,564,3883,4061,525,602))
  /* ---- forward well and forecastle ---- */
  add(wall('hatches',[4362,753,4432,770]),wall('hatches',[4494,750,4570,767]),wall('cranes',[4290,738,4358,753]),crane([4316,675,4328,738],[4334,732],[4332,676],[4427,620],656))
  add(rail(4597,5372,at(4597,687,4870,676,5100,668,5372,654),at(4597,706,4870,697,5100,689,5372,676),4,28),strip(H,at(4590,709,4870,700,5100,691,5200,686,5375,677),rim,4590,5376),wall(H,[4596,706,4596,722,4590,735,4580,743,4568,748,4600,747]),row(p,'bow',GLASS))
  add(crane([5236,597,5248,681],[5232,676],[5236,598],[5130,575],644),part('capstan',[[4618,1.3],[4840,1.4],[4945,1],[5055,.8]].map(([x,r])=>area([[-r*.6,0],[-r*.35,r*.6],[-r*.6,r],[r*.6,r],[r*.35,r*.6],[r*.6,0]].map(([a,z])=>{const q=p.q(x,x<4700?705:x<4900?699:692);return [q[0]+a,q[1]+z]}),DIM,{w:.4}))))
  return out
}
