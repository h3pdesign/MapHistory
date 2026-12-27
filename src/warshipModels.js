import {words} from './steamerModels.js'

// Steam warships under sail and the first ironclads of the sea battles of 1864 to 1905, built by linerModel for the stand in the ships register.
// The battles draw the light forms of steelClasses2.js. The key is the class of a battle; [length, beam] and the words of the form.
const frigate='bow=clipper stern=counter free=7.3 sheer=.9 gallery=1 band=4:5.9:#e9e2d0 lid=#1b1d20 hammocks=20-82 bridge=none catwalks=33 livery=black foot=#6b3a2a ports=0 boats=2:0:28:36 cowls=0 funnels=60:11:2.1'
const austrian='bow=ram sprit=1 stern=counter free=6.4 sheer=.5 ram=2 gallery=1 bridge=none ports=0 foot=#5d2a22 lid=#1b1d20 hammocks=22-80 catwalks=36',italian=austrian.replace('ram=2','ram=1.6')+' hull=#6f777b foot=#4d2f28'
const make=(size,...text)=>({size,form:words(text.join(' '))})
const max='year=1862 funnels=58:9:2.4 masts=18y:30,48y:38,80y:36 guns=22-80:11:2.7:.09 armour=2-98:4.3 pivots=90:.08:0,9:.08:180 boats=2:0:26:40'
export const warships={
  screwfrigate:make([64,13.2],frigate,'year=1862 masts=18y:36,50y:46,80y:42 guns=13-87:13:4.9:.085,16-40:4:8:.07,66-84:4:8:.07'),
  jylland:make([64.2,13.2],frigate,'year=1862 name=Jylland masts=20y:39,50y:48,80y:45 guns=13-87:13:4.9:.085,16-40:4:8:.07,66-84:4:8:.07'),
  juel:make([58.6,13],frigate,'year=1859 name=Niels_Juel masts=20y:37,50y:46,80y:43 guns=14-86:12:4.9:.085,16-40:4:8:.07,66-84:4:8:.07'),
  radetzky:make([63,12.6],frigate,'year=1856 masts=18y:36,50y:46,80y:42 guns=15-85:10:4.9:.085,18-38:3:8:.07,68-82:3:8:.07'),
  screwcorvette:make([53.4,11.6],frigate.replace('free=7.3','free=5.6').replace('band=4:5.9','band=2.5:4.2'),'year=1860 masts=18y:31,50y:38,80y:35 guns=16-84:8:3.3:.08 pivots=90:.08:0'),
  twodecker:make([77.7,16.3],frigate.replace('free=7.3','free=9.8').replace('band=4:5.9:#e9e2d0','band=3.1:4.8:#e9e2d0,6.2:7.9:#e9e2d0').replace('funnels=60:11:2.1','funnels=60:13:2.4'),'year=1859 masts=18y:45,50y:56,82y:52 guns=12-88:16:3.9:.09,12-88:16:7:.085,16-40:5:10.6:.07,66-86:5:10.6:.07'),
  ferdinand:make([83.8,16],austrian,'free=6.8 year=1866 funnels=58:9.5:2.7 livery=drab masts=18y:28,48y:35,80y:33 guns=24-72:8:2.9:.11 armour=3-97:4.6 pivots=90:.08:0,9:.08:180 boats=2:0:26:40'),
  habsburg:make([83.8,16],austrian,'free=6.8 year=1866 funnels=58:9.5:2.7 livery=red masts=18y:28,48y:35,80y:33 guns=24-72:8:2.9:.11 armour=3-97:4.6 pivots=90:.08:0,9:.08:180 boats=2:0:26:40'),
  kaisermax:make([70.8,13.8],austrian,max,'livery=ochre'),juan:make([70.8,13.8],austrian,max,'livery=blue'),eugen:make([70.8,13.8],austrian,max,'livery=green'),
  drache:make([70.1,13.9],austrian,max.replace('1862','1861').replace('22-80:11','22-80:10'),'livery=drab'),salamander:make([70.1,13.9],austrian,max.replace('1862','1861').replace('22-80:11','22-80:10'),'livery=brown'),
  reditalia:make([99.6,16.8],italian,'free=7 year=1863 funnels=64:10:2.7,54:10:2.7 livery=dark masts=18y:36,45y:46,82y:43 guns=16-82:13:3.2:.1 armour=2-98:4.8 pivots=90:.1:0,8:.1:180 boats=3:0:26:42'),
  mariapia:make([81.2,15.2],italian,'year=1863 funnels=56:10:2.9 livery=dark masts=18y:33,45y:42,80y:40 guns=18-80:11:3:.1 armour=2-98:4.6 boats=2:0:26:40'),
  carignano:make([75.8,15.1],italian,'year=1865 funnels=56:10:2.8 livery=dark masts=18y:32,45y:41,80y:39 guns=20-78:10:3:.1 armour=2-98:4.6 boats=2:0:26:40'),
  palestro:make([64.8,12.9],italian,'free=5.6 year=1865 funnels=55:9:2.3 livery=dark masts=18y:27,45y:34,80y:32 guns=40-58:2:2.6:.12 armour=2-98:3.9 pivots=88:.12:0,12:.12:180 boats=2:0:26:38'),
  terribile:make([65.8,14.4],italian,'free=5.8 year=1861 funnels=55:9:2.5 livery=dark masts=18y:28,45y:36,80y:34 guns=24-74:8:2.6:.1 armour=2-98:4 pivots=88:.09:0 boats=2:0:26:38'),
  // Two turrets after Coles, each with a single gun of 300 pounds, and a ram of eight metres
  affondatore:make([93.9,12.2],'year=1866 name=Affondatore bow=ram stern=counter free=2.7 sheer=.4 ram=4.6 ports=0 hull=#6f777b foot=#4d2f28 turret=#6f777b turrets=76:3.6:2.7:.13:0:1,23:3.6:2.7:.13:180:1 armour=1-99:2.5 funnels=57:10.5:2.4,48:10.5:2.4 livery=dark masts=33f:23,68y:25 tiers=36-64:1:.42 flying=38-62:2.9:4.4 towers=66:1.2:2.6 bridge=none catwalks=64:3:2 boats=2:0:38:52'),
  paddleaviso:make([62.8,9.4],'year=1855 bow=clipper free=3.9 sheer=.9 funnels=60:9:1.9,45:9:1.9 masts=20f:25,76y:30 wheels=52:3.9 pivots=88:.08:0,13:.08:180 bridge=none boats=1:0:26:36 ports=1 catwalks=53:4.4 ribbon=#d9cdb0:.74'),
  cannonboat:make([43.3,7],'year=1860 bow=clipper free=2.9 sheer=.7 funnels=54:7:1.4 masts=17f:18,46f:22,78y:22 pivots=88:.09:0,66:.09:90,30:.08:180 bridge=none ports=0 boats=1:0:36:46 ribbon=#d9cdb0:.72 foot=#6b3a2a'),
  donskoi:make([93.4,17.7],'year=1885 name=Дмитрий_Донской bow=ram sprit=1 free=6.6 sheer=.6 ram=1.4 hull=#24262a ports=1 funnels=57:12:3,47:12:3 livery=yellow masts=17f:30,40y:38,75y:38 guns=26-72:7:3.6:.076,20-82:4:7.4:.06 armour=2-98:2.2 tiers=60-68:1:.42 bridge=66 boats=3:0:28:46 hammocks=24-80'),
  monomakh:make([90.2,15.8],'year=1883 name=Владимир_Мономах bow=ram sprit=1 free=6.6 sheer=.6 ram=1.4 hull=#24262a ports=1 funnels=52:12:4.2 livery=yellow masts=17f:30,38y:38,75y:38 guns=26-72:6:3.6:.076,20-82:4:7.4:.1 armour=2-98:2.2 tiers=60-68:1:.42 bridge=66 boats=3:0:28:46 hammocks=24-80'),
  nakhimov:make([103.3,18.6],'year=1888 name=Адмирал_Нахимов bow=ram sprit=1 free=7 sheer=.4 ram=1.6 hull=#24262a turret=#24262a ports=1 funnels=49:12.5:6.2 livery=yellow masts=28y:38,72y:39 turrets=84:3.4:2.3:.1:0:2,16:3.4:2.3:.1:180:2,54:3.2:2.3:.1:90:2:7.6,54:3.2:2.3:.1:-90:2:-7.6 guns=27-73:5:3.7:.076 armour=20-80:2 tiers=60-68:1:.4 bridge=66 boats=2:0:34:44'),
  // The last large Russian cruiser with sails, and the turret ship that Admiral Popov drew
  rurik95:make([132.6,20.4],'year=1895 name=Рюрик bow=ram sprit=1 free=8.4 sheer=.6 ram=1.6 hull=#24262a ports=1 funnels=52:13:3.6,42:13:3.6 livery=yellow masts=18f:40,38y:42,74y:42 guns=22-78:8:4.8:.076,28-72:3:8.3:.06 pivots=74:.1:60:7.4,26:.1:120:7.4 armour=20-80:2 tiers=66-74:1:.42 bridge=72 boats=4:0:28:50 hammocks=24-80'),
  petr77:make([100.6,19.2],'year=1877 name=Пётр_Великий bow=ram stern=counter free=2.6 sheer=.4 ram=1.2 ports=0 hull=#24262a turret=#24262a turrets=70:4.7:2.8:.15:0:2,30:4.7:2.8:.15:180:2 armour=1-99:2.4 funnels=56:13:3.6 livery=yellow masts=46p:27 tiers=40-60:2:.44 house=#4a4d4a bridge=58 boats=2:0:42:54')
}
/** The flags of the sea battles by their names in `ensigns`. */
export const warshipFlags={austria:'austria',prussia:'prussia',danish:'denmark',italy1861:'italy1861',russian:'andrew'}
