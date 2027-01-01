// What drives each vehicle, for its sound in src/motorSound.js: the engines with their number and layout of cylinders, size and speed,
// propellers, tracks and the machinery of ships, and how fast the guns fire. Sources and gaps: docs/sounds.md.

import {morePlanes} from './planes/more/data.js'
import {recordings} from './cars/recordings.js'

/**
 * [name, layout and number of cylinders, litres, revolutions per minute at full power and idling, more].
 * Layouts: I in line, V, R radial, F flat, H, W fan, X several blocks round one shaft.
 * more: diesel, two: two-stroke, sleeve: sleeve valves without clatter, air: cooled by air, out: how the exhaust leaves (stub, open, pipe, quiet),
 * angles: when the cylinders fire within a cycle where that is uneven, 0 to 1, banks: a second pipe that sounds weaker, in firing order, blower: whine of a supercharger.
 */
const engines={
  // Tanks
  knight:['Daimler-Knight','I6',13,1000,350,{sleeve:1,out:'open'}],ricardo:['Ricardo','I6',19,1200,350,{out:'pipe'}],tylor:['Tylor JB4','I4',7.7,1200,400,{}],
  schneider:['Schneider','I4',9.8,1000,350,{}],panhard:['Panhard-Levassor','I4',12,1450,400,{sleeve:1}],renault18:['Renault','I4',4.5,1500,450,{}],daimler165:['Daimler','I4',17,900,300,{out:'open'}],
  krupp305:['Krupp M 305','F4',3.5,2500,650,{air:1}],hl62:['Maybach HL 62 TR','I6',6.2,2600,600,{}],praga:['Praga EPA','I6',7.8,2200,550,{}],pragaAc:['Praga AC','I6',7.8,2600,600,{}],
  hl120:['Maybach HL 120 TRM','V12',11.9,2800,600,{}],hl210:['Maybach HL 210 P45','V12',21.4,3000,650,{out:'open'}],hl230:['Maybach HL 230','V12',23,2700,600,{out:'open'}],
  v2:['V-2-34','V12',38.8,1800,500,{diesel:1,out:'open'}],v2k:['V-2K','V12',38.8,1900,500,{diesel:1,out:'open'}],v2is:['V-2-IS','V12',38.8,2000,500,{diesel:1,out:'open'}],
  t26:['T-26','F4',6.6,2100,600,{air:1}],gaz202:['GAZ-202','I6',3.5,3400,700,{}],
  w670:['Continental W-670','R7',10.9,2400,700,{air:1,out:'open'}],r975:['Continental R-975','R9',15.9,2400,650,{air:1,out:'open'}],wright975:['Wright R-975','R9',15.9,2400,650,{air:1,out:'open'}],
  multibank:['Chrysler A57','X30',20.5,2400,800,{out:'pipe'}],gaf:['Ford GAF','V8',18,2600,600,{out:'open'}],cadillac:['Cadillac 44T24','V8',5.7,3400,600,{banks:'01001101',out:'quiet'}],gm6046:['General Motors 6-71','I6',7,2100,600,{diesel:1,two:1,blower:.05}],
  aec:['AEC','I6',8.8,2000,500,{diesel:1}],aec190:['AEC A190','I6',9.6,1800,500,{diesel:1}],liberty:['Nuffield Liberty','V12',27,1500,500,{out:'open',angles:[0,.0625,.1667,.2292,.3333,.3958,.5,.5625,.6667,.7292,.8333,.8958]}],
  bedford:['Bedford Twin-Six','F12',21.3,2200,600,{}],meteor:['Rolls-Royce Meteor','V12',27,2550,600,{out:'open'}],
  renaultB1:['Renault','I6',16.6,1900,450,{out:'open'}],somua:['Somua','V8',12.7,2000,500,{}],renault447:['Renault 447','I4',5.9,2200,600,{}],hotchkiss:['Hotchkiss','I6',6,2800,600,{}],saurer:['Saurer','I6',8.6,1800,500,{diesel:1}],
  mitsu6:['Mitsubishi A6120VD','I6',14.3,1800,500,{diesel:1,air:1,out:'open'}],mitsu12:['Mitsubishi SA12200VD','V12',21.7,2000,500,{diesel:1,air:1,out:'open'}],daimler89:['Daimler','I6',13,1600,450,{air:1}],spa8:['SPA 8T','V8',11.1,1800,500,{diesel:1}],
  hl66:['Maybach HL 66 P','I6',6.8,3200,650,{}],skodaT11:['Škoda T-11','I4',8.5,1800,500,{}],horch:['Horch','V8',3.8,3600,650,{banks:'01001101'}],tatra103:['Tatra 103','V12',14.8,2250,550,{diesel:1,air:1,out:'open'}],
  m17:['Mikulin M-17','V12',46.9,1500,450,{out:'open'}],gaz203:['GAZ-203','I6',3.5,3600,700,{}],lycoming435:['Lycoming O-435','F6',7.1,2800,700,{air:1}],herculesJxd:['Hercules JXD','I6',5.2,3000,600,{out:'quiet'}],
  meadows:['Meadows','F12',8.9,2700,650,{}],daimler27:['Daimler','I6',4.1,3600,650,{out:'quiet'}],ford85:['Ford V8','V8',3.6,3500,600,{banks:'01001101'}],berliet:['Berliet','I4',8.5,1550,450,{diesel:1}],spaCv3:['Fiat-SPA CV3','I4',2.7,2400,650,{}],
  v54:['V-54','V12',38.8,2000,500,{diesel:1,out:'open'}],v55:['V-55','V12',38.8,2000,500,{diesel:1,out:'open'}],avds:['Continental AVDS-1790','V12',29.4,2400,650,{diesel:1,air:1,blower:.03}],
  mb509:['Daimler-Benz MB 509','V12',44.5,2300,600,{out:'open'}],zundapp:['Zündapp','I2',.7,4500,1000,{two:1,air:1}],
  mb838:['MTU MB 838','V10',37.4,2200,600,{diesel:1,blower:.04}],mb873:['MTU MB 873','V12',47.6,2600,650,{diesel:1,blower:.05}],
  // The first tanks and armoured cars, and those between the wars
  rolls40:['Rolls-Royce','I6',7.4,1500,350,{out:'quiet'}],lanchester:['Lanchester','I6',4.8,2200,450,{}],austin:['Austin','I4',5.9,1500,400,{}],ehrhardt:['Daimler','I4',12,1000,350,{}],sunbeam:['Sunbeam','V12',15.9,2100,400,{out:'open'}],ricardo4:['Ricardo','I4',12.7,1200,350,{out:'pipe'}],libertyL12:['Liberty L-12','V12',27,1400,450,{out:'open',angles:[0,.0625,.1667,.2292,.3333,.3958,.5,.5625,.6667,.7292,.8333,.8958]}],
  fordT:['Ford Model T','I4',2.9,1600,450,{}],beaver:['Beaver','I4',6.6,1300,400,{}],holt:['Holt','I4',14,800,300,{}],daimler60:['Daimler-Benz','I4',9,1200,350,{}],daimlerK:['Daimler-Benz','I6',31,1300,350,{out:'open'}],maybachM:['Maybach','I6',23,1200,350,{out:'pipe'}],fiatA12:['Fiat A.12','I6',21.7,1400,400,{out:'open'}],fiat304:['Fiat 304','I4',6.2,1700,450,{}],
  ams18:['AMO/MS','I4',5.6,1800,500,{air:1}],siddeley8:['Armstrong Siddeley','V8',7.7,2000,500,{air:1}],siddeley4:['Armstrong Siddeley','F4',6.7,2200,600,{air:1}],siddeley12:['Armstrong Siddeley','V12',35.8,1500,450,{air:1,out:'open'}],
  // German half-tracks and armoured cars
  olympia:['Opel Olympia','I4',1.5,3000,700,{}],hl42:['Maybach HL 42','I6',4.2,2600,600,{}],hl108:['Maybach HL 108','V12',10.8,2600,550,{}],opel36:['Opel','I6',3.6,2800,600,{}],nagG:['Büssing-NAG G','I4',3.9,2000,500,{}],nagL8:['Büssing-NAG L8V','V8',7.9,2700,550,{}],
  // More of the Second World War
  reinastella:['Renault Reinastella','I8',7.1,3000,600,{}],renault4:['Renault','I4',5.9,2200,600,{}],renaultAmc:['Renault','I4',11.1,2200,500,{out:'open'}],renaultD:['Renault','I6',9.5,2000,500,{}],renaultUe:['Renault 85','I4',2.1,2800,700,{}],delahaye:['Delahaye 135','I6',3.6,2800,650,{}],aster:['Aster','I4',10,1800,500,{diesel:1}],panhardSk:['Panhard SK','I4',6.3,2000,550,{out:'quiet'}],spa18:['SPA 18 VT','I4',4.1,2500,600,{}],spa15:['SPA 15 TB','V8',11.9,2400,550,{}],spaP:['SPA 342','V8',24,2100,500,{diesel:1,out:'open'}],spaAbm:['SPA ABM 1','I6',5,2700,600,{}],fiat122:['Polski Fiat 122','I6',3,2600,650,{}],toldiL8:['Büssing-NAG L8V','V8',7.9,2200,550,{}],weiss:['Manfred Weiss Z','V8',14.9,2200,500,{}],skodaT11:['Škoda T-11','I4',8.6,1800,500,{}],
  ishikawajima:['Ishikawajima','I6',4.4,2400,600,{air:1}],type94:['Type 94','I4',2.6,2500,650,{air:1}],ikegai:['Ikegai','I4',4.1,2300,600,{diesel:1,air:1}],type100:['Type 100','V12',21.7,2000,500,{diesel:1,air:1,out:'open'}],type100six:['Type 100','I6',10.9,2000,550,{diesel:1,air:1}],type4:['Type 4','V12',37.7,1800,450,{diesel:1,air:1,out:'open'}],
  gaa:['Ford GAA','V8',18,2600,600,{out:'open'}],g200:['Wright G-200','R9',29.9,2300,500,{air:1,out:'open'}],white160:['White 160AX','I6',6.3,3000,550,{}],gmc270:['GMC 270','I6',4.4,3000,550,{}],meadowsEstl:['Meadows ESTL','I6',4.5,2800,600,{}],aec179:['AEC A179','I6',9.6,2200,500,{}],gm671:['General Motors 6-71M','I6',7,1900,600,{diesel:1,two:1,blower:.05}],paxman:['Paxman-Ricardo','V12',36,1500,450,{diesel:1,out:'open'}],rootes:['Rootes','I6',4.1,3200,650,{}],daimler18:['Daimler','I6',2.5,4200,750,{out:'quiet'}],meadowsDav:['Meadows D.A.V.','F12',16,2400,600,{}],
  nl38:['Maybach NL 38 TR','I6',3.8,3000,600,{}],bmw5:['BMW Va','I6',22.9,1400,400,{out:'open'}],gazAa:['GAZ-AA','I4',3.3,2200,550,{}],gazMm:['GAZ-MM','I4',3.3,2800,600,{}],v4:['V-4','I6',19.4,2000,500,{diesel:1,out:'open'}],v44:['V-44','V12',38.8,1800,500,{diesel:1,out:'open'}],
  // Aircraft
  wright:['Wright','I4',3.3,1090,500,{out:'stub'}],antoinette:['Antoinette 8V','V8',8,1100,450,{out:'stub'}],anzani:['Anzani','W3',3.4,1400,500,{air:1,out:'stub',angles:[0,.4167,.5833]}],d2:['Mercedes D II','I6',9.5,1400,350,{out:'open'}],
  curtiss:['Curtiss V-8','V8',8.2,1100,450,{out:'stub'}],roberts:['Roberts','I6',6,1200,450,{two:1,out:'open'}],argus:['Argus','I4',7,1250,400,{out:'open'}],renault12:['Renault 12F','V12',22,1600,400,{out:'open'}],salmson:['Salmson 9Z','R9',18.7,1600,400,{out:'open'}],
  bmw3:['BMW IIIa','I6',19.1,1400,350,{out:'open'}],puma:['Siddeley Puma','I6',18.8,1400,350,{out:'open'}],eagle8:['Rolls-Royce Eagle VIII','V12',20.3,1800,450,{out:'open'}],eagle9:['Rolls-Royce Eagle IX','V12',20.3,1800,450,{out:'open'}],
  oberursel1:['Oberursel U I','R9',16.3,1200,500,{air:1,out:'open'}],oberursel2:['Oberursel Ur II','R9',15.1,1300,500,{air:1,out:'open'}],leRhone9c:['Le Rhône 9C','R9',10.9,1200,500,{air:1,out:'open'}],clerget:['Clerget 9B','R9',16.3,1250,500,{air:1,out:'open'}],monosoupape:['Gnome Monosoupape','R9',12.8,1200,600,{air:1,out:'open'}],
  d3:['Mercedes D III','I6',14.8,1400,350,{out:'open'}],d4:['Mercedes D IVa','I6',21.7,1400,350,{out:'open'}],benz4:['Benz Bz IV','I6',18.8,1400,350,{out:'open'}],raf1a:['RAF 1a','V8',8.8,1800,450,{air:1,out:'open'}],beardmore:['Beardmore','I6',16.6,1350,350,{out:'open'}],viper:['Wolseley Viper','V8',11.8,2000,500,{out:'pipe'}],falcon:['Rolls-Royce Falcon III','V12',14.2,2200,450,{out:'pipe'}],
  whirlwind5:['Wright Whirlwind J-5C','R9',12.9,1800,500,{air:1,out:'stub'}],whirlwind6:['Wright Whirlwind J-6','R9',15.9,2000,500,{air:1,out:'open'}],wasp:['Pratt & Whitney Wasp','R9',22,2100,500,{air:1,out:'open'}],waspJunior:['Pratt & Whitney Wasp Junior','R9',16.1,2300,500,{air:1,out:'open'}],
  l5:['Junkers L 5','I6',22.9,1450,350,{out:'open'}],l8:['Junkers L 8','I6',22.9,2100,450,{out:'open'}],l88:['Junkers L 88','V12',45.8,1870,400,{out:'open'}],gipsy:['de Havilland Gipsy I','I4',5.2,2100,600,{air:1,out:'open'}],gipsySix:['de Havilland Gipsy Six','I6',9.2,2350,600,{air:1,out:'open'}],
  hispano12:['Hispano-Suiza 12','V12',27,2000,500,{out:'stub'}],hispano9:['Hispano-Suiza 9V','R9',29.9,2000,500,{air:1,out:'open'}],jupiterS:['Siemens-Jupiter','R9',28.7,1900,450,{air:1,out:'open'}],jupiter:['Bristol Jupiter','R9',28.7,2000,450,{air:1,out:'open'}],pegasus:['Bristol Pegasus','R9',28.7,2250,500,{air:1,out:'open'}],
  bmw132:['BMW 132','R9',27.7,2050,450,{air:1,out:'open'}],hornet:['Pratt & Whitney Hornet','R9',27.7,2250,500,{air:1,out:'open'}],twinWasp:['Pratt & Whitney Twin Wasp','R14',30,2550,550,{air:1,out:'open'}],cyclone9:['Wright Cyclone 9','R9',29.9,2300,500,{air:1,out:'open'}],cyclone14:['Wright Twin Cyclone','R14',42.7,2400,500,{air:1,out:'open'}],
  merlin:['Rolls-Royce Merlin','V12',27,2850,600,{out:'stub',blower:.05}],packard:['Packard Merlin','V12',27,2850,600,{out:'stub',blower:.07}],hercules:['Bristol Hercules','R14',38.7,2700,500,{air:1,sleeve:1,out:'pipe'}],doubleWasp:['Pratt & Whitney Double Wasp','R18',45.9,2700,500,{air:1,out:'open'}],
  allison:['Allison V-1710','V12',28,2850,600,{out:'pipe',blower:.04}],db605:['Daimler-Benz DB 605','V12',35.7,2700,550,{out:'stub',blower:.04}],atsuta:['Aichi Atsuta','V12',33.9,2450,550,{out:'stub',blower:.03}],jumo211:['Junkers Jumo 211','V12',35,2500,550,{out:'stub',blower:.03}],bmw801:['BMW 801','R14',41.8,2600,500,{air:1,out:'stub',blower:.06}],
  kasei:['Mitsubishi Kasei','R14',42.1,2500,500,{air:1,out:'open'}],renaultAir:['Renault V8','V8',10.6,1800,410,{air:1,out:'stub'}],
  sakae:['Nakajima Sakae','R14',27.9,2550,500,{air:1,out:'open'}],kinsei:['Mitsubishi Kinsei','R14',32.3,2450,500,{air:1,out:'open'}],rapier:['Napier Rapier','H16',8.8,3700,800,{air:1,out:'open'}],
  sabre:['Napier Sabre','H24',36.7,3700,600,{sleeve:1,out:'stub',blower:.05}],mercury:['Bristol Mercury','R9',24.9,2750,500,{air:1,out:'open'}],argus10:['Argus As 10 C','V8',12.7,2000,500,{air:1,out:'open'}],argus410:['Argus As 410','V12',12,3100,600,{air:1,out:'stub'}],gnome14m:['Gnome-Rhône 14 M','R14',19,3030,550,{air:1,out:'stub'}],gnome14n:['Gnome-Rhône 14N','R14',38.7,2400,500,{air:1,out:'open'}],
  db603:['Daimler-Benz DB 603','V12',44.5,2700,550,{out:'stub',blower:.04}],fafnir:['BMW Bramo 323 Fafnir','R9',26.8,2500,500,{air:1,out:'open'}],bmw301:['BMW 301 R','R9',26.8,2500,500,{air:1,out:'open'}],sh14:['Siemens Sh 14 A','R7',7.7,2200,500,{air:1,out:'open'}],
  m62:[['Shvetsov M-62','Schwezow M-62'],'R9',29.9,2200,500,{air:1,out:'open'}],m100:[['Klimov M-100','Klimow M-100'],'V12',36,2400,550,{out:'stub'}],m105:[['Klimov M-105','Klimow M-105'],'V12',35.1,2700,600,{out:'stub',blower:.03}],am35:['Mikulin AM-35A','V12',46.7,2050,500,{out:'stub',blower:.04}],am38:['Mikulin AM-38F','V12',46.7,2350,500,{out:'stub',blower:.03}],
  ash82:[['Shvetsov ASh-82','Schwezow ASch-82'],'R14',41.2,2500,500,{air:1,out:'stub',blower:.04}],m88:[['Tumansky M-88','Tumanski M-88'],'R14',38.7,2400,500,{air:1,out:'open'}],m11:[['Shvetsov M-11','Schwezow M-11'],'R5',8.6,1600,450,{air:1,out:'open'}],m17:['Mikulin M-17','V12',46.9,1700,400,{out:'open'}],m34:['Mikulin M-34','V12',46.7,1850,400,{out:'open'}],
  // Airships
  nag110:['NAG','I4',12,1300,350,{out:'pipe'}],maori:['Sunbeam Maori','V12',12.7,2100,450,{out:'pipe'}],cossack:['Sunbeam Cossack','V12',18.2,2000,450,{out:'pipe'}],wolseley:['Wolseley-Maybach','I6',22.7,1400,350,{out:'pipe'}],packard1551:['Packard 1A-1551','I6',25.4,1400,400,{out:'pipe'}],condor:['Rolls-Royce Condor','V12',35,1900,450,{out:'pipe'}],tornado:['Beardmore Tornado','I8',84,900,300,{diesel:1,out:'pipe',big:1}],mbIv:['Maybach Mb IV','I6',23.1,1200,350,{out:'pipe'}],
  nl1:['Daimler N','I4',3,700,300,{out:'pipe'}],daimler4:['Daimler','I4',14,1100,350,{out:'pipe'}],maybachAz:['Maybach AZ','I6',20.5,1200,350,{out:'pipe'}],maybachCx:['Maybach C-X','I6',22.7,1300,350,{out:'pipe'}],maybachHs:['Maybach HSLu','I6',22.7,1400,350,{out:'pipe'}],maybachMb:['Maybach Mb IVa','I6',23.1,1400,350,{out:'pipe'}],
  vl1:['Maybach VL 1','V12',33.3,1400,350,{out:'pipe'}],vl2:['Maybach VL 2','V12',33.3,1600,350,{out:'pipe'}],db602:['Daimler-Benz DB 602','V16',88.5,1400,350,{diesel:1,out:'pipe'}],lycoming:['Lycoming IO-360','F4',5.9,2500,700,{air:1,out:'quiet'}],
  // Cars
  benz1886:['Benz','I1',.95,400,150,{out:'pipe'}],bugatti:['Bugatti','I8',2,5500,900,{out:'open'}],vw1200:['Volkswagen','F4',1.2,3600,800,{air:1}],m198:['Mercedes-Benz M 198','I6',3,5800,800,{}],citroenDs:['Citroën','I4',1.9,4500,750,{out:'quiet'}],
  cadillac390:['Cadillac','V8',6.4,4800,500,{banks:'01001101',out:'quiet'}],bmcA:['BMC A','I4',.85,5500,850,{}],jaguarXk:['Jaguar XK','I6',3.8,5500,700,{}],porsche901:['Porsche 901','F6',2,6100,900,{air:1}],
  nissanC:['Nissan C','I4',.988,4400,650,{}],nissanL13:['Nissan L13','I4',1.296,6000,750,{}],nissanP:['Nissan P','I6',3.956,3600,600,{}],
  nissanL24:['Nissan L24','I6',2.393,5600,800,{out:'open'}],rb26dett:['Nissan RB26DETT','I6',2.568,6800,850,{out:'open'}],ma10et:['Nissan MA10ET','I4',.987,6000,880,{out:'quiet'}],
  royce40:['Rolls-Royce 40/50','I6',7,1200,250,{out:'quiet'}],citroen2cv:['Citroën','F2',.375,3500,700,{air:1}],colombo:['Ferrari 250','V12',3,7500,1000,{out:'open'}],ford289:['Ford 289','V8',4.7,4400,600,{banks:'01001101'}],trabant:['Trabant P 60','I2',.595,4200,900,{two:1,air:1}],
  mercedesSsk:['Mercedes-Benz SSK','I6',7.1,3300,450,{out:'open'}],citroen11:['Citroën','I4',1.9,4250,650,{out:'quiet'}],bmwIsetta:['BMW','I1',.295,5800,900,{air:1}],fiat500:['Fiat','I2',.5,4400,850,{air:1}],lamborghini:['Lamborghini','V12',3.9,7000,1000,{out:'open'}],ea827:['Volkswagen','I4',1.5,5800,900,{}],
  // Trains
  bmwRail:['BMW VI','V12',46.9,1500,400,{out:'open'}],go5:['Maybach GO 5','V12',42.4,1400,500,{diesel:1,out:'pipe',big:1}],winton201:['Winton 201-A','I8',65.9,750,300,{diesel:1,two:1,blower:.04,out:'pipe',big:1}],emd567:['EMD 567','V16',148.7,800,275,{diesel:1,two:1,blower:.05,out:'pipe',big:1}],
  md650:['Maybach MD 650','V12',64.5,1500,550,{diesel:1,blower:.05,out:'pipe',big:1}],deltic:['Napier Deltic','D18',88,1500,600,{diesel:1,two:1,blower:.05,out:'open',big:1}],valenta:['Paxman Valenta','V12',79,1500,750,{diesel:1,blower:.14,out:'pipe',big:1}],kolomna:['Kolomna 14D40','V12',149.6,750,400,{diesel:1,two:1,blower:.05,out:'pipe',big:1}],u10:['Büssing U 10','I6',9.8,1800,600,{diesel:1,out:'pipe'}],
  emd645:['EMD 645','V16',169.1,900,318,{diesel:1,two:1,blower:.05,out:'pipe',big:1}],kvd18:['Johannisthal 12 KVD 18/21','V12',64.1,1500,600,{diesel:1,blower:.05,out:'pipe',big:1}],deutz513:['Deutz BF8L513CP','V8',12.8,2300,600,{diesel:1,air:1,out:'pipe'}],
  // Boats and ships
  f46:['Germaniawerft F 46','I6',345,470,160,{diesel:1,out:'pipe',big:1}],f46a9:['Germaniawerft F 46','I9',518,470,160,{diesel:1,out:'pipe',big:1}],man8:['MAN M8V 40/46','I8',462,470,160,{diesel:1,out:'pipe',big:1}],man9:['MAN M9V 40/46','I9',520,470,160,{diesel:1,out:'pipe',big:1}],man6:['MAN M6V 40/46','I6',347,520,180,{diesel:1,out:'pipe',big:1}],
  mwm127:['MWM RS 127 S','I6',50,1000,300,{diesel:1,big:1}],mwm134:['MWM RS 134 S','I6',90,850,280,{diesel:1,big:1}],deutz17:['Deutz','I8',22,1500,500,{diesel:1}],launchDiesel:[['Diesel engine','Dieselmotor'],'I6',70,900,300,{diesel:1,big:1}],boatDiesel:[['Diesel engine','Dieselmotor'],'V12',60,1500,400,{diesel:1,out:'pipe',big:1}],
  mb501:['Daimler-Benz MB 501','V20',134.4,1550,400,{diesel:1,out:'pipe',big:1}],mb502:['Daimler-Benz MB 502','V16',88.5,1575,400,{diesel:1,out:'pipe',big:1}],man7:['MAN L 7','I7',60,1050,300,{diesel:1,big:1}],packardM:['Packard 4M-2500','V12',41,2400,600,{out:'open'}],
  man42:['MAN M9Zu 42/58','I9',1446,450,150,{diesel:1,two:1,out:'pipe',big:1}],shipDiesel:[['Marine diesel','Schiffsdiesel'],'I8',4000,115,50,{diesel:1,two:1,out:'pipe',big:1}],fastDiesel:[['Marine diesel','Schiffsdiesel'],'V12',900,520,250,{diesel:1,out:'pipe',big:1}],smallMotor:[['Paraffin motor','Glühkopfmotor'],'I1',4,420,300,{two:1,out:'open'}],asso1000:['Isotta Fraschini','W18',57.3,2000,550,{out:'open'}],isottaL6:['Isotta Fraschini','I6',17,1300,400,{out:'open'}],hallScott:['Hall-Scott Defender','V12',37.2,2200,600,{out:'open'}],seaLion:['Napier Sea Lion','W12',23.9,2200,550,{out:'open'}],gam34:['Mikulin GAM-34','V12',46.7,1850,500,{out:'open'}],
  thornycroft:['Thornycroft','V12',30,1500,450,{out:'open'}],fiatBoat:['Fiat','I6',21.7,1400,400,{out:'open'}],standard:['Standard','I6',85,460,180,{out:'pipe'}],sterling:['Sterling','I8',38,1200,350,{out:'pipe'}],boatPetrol:[['Petrol engine','Benzinmotor'],'V12',40,2000,550,{out:'open'}],boatPetrolSix:[['Petrol engine','Benzinmotor'],'I6',17,1300,400,{out:'open'}],
  bfz:['Daimler-Benz BFz','V12',53.9,1700,450,{out:'open'}],man11:['MAN L 11','I11',94,1050,300,{diesel:1,big:1}],fleetDiesel:[['Diesel engine','Dieselmotor'],'V16',165,750,280,{diesel:1,two:1,blower:.04,out:'pipe',big:1}],subMotor:[['Combustion engine','Verbrennungsmotor'],'I6',40,500,200,{plain:1}],
  subPetrol:[['Petrol engine','Benzinmotor'],'I4',30,500,200,{plain:1}],subParaffin:[['Paraffin engine','Petroleummotor'],'I6',40,500,200,{plain:1}],auxDiesel:[['Diesel engine','Dieselmotor'],'I6',60,320,160,{diesel:1,out:'pipe',big:1}]
}
const engineOf=(id,count)=>{
  const [name,plan,litres,rpm,idle,more]=engines[id]
  return {id,name:[name].flat(),plan,form:plan[0],cylinders:+plan.slice(1),litres,rpm,idle,out:'pipe',...more,count}
}
// What a tank drives with, the length of one track link in metres ('r' behind it for links with rubber, 0 for wheels), and its guns: speed of the shell in m/s, machine-gun rounds a minute.
const tanks={
  ue:['renaultUe',1,.06],d1:['renault4',1,.13,480,750],amr33:['reinastella',1,.07,0,750],amr35:['renault4',1,.07,800,450],d2:['renaultD',1,.13,480,750],panhard178:['panhardSk',1,0,918,750],amc35:['renaultAmc',1,.1,671,750],lorraine37:['delahaye',1,.08],amx38:['aster',1,.12,671,750],m11:['spa8',1,.09,610,600],ab41:['spaAbm',1,0,830,600],l6:['spa18',1,.09,830,600],'semovente-47':['spa18',1,.09,630,600],'semovente-90':['spa8',1,.09,830],'semovente-105':['spa15',1,.09,510,600],p40:['spaP',1,.12,610,600],
  tks:['fiat122',1,.055,870],toldi:['toldiL8',1,.09,800,700],turan:['weiss',1,.12,800,700],zrinyi:['weiss',1,.12,448],'tacam-r2':['skodaT11',1,.11,680,600],type92:['ishikawajima',1,.08,0,450],type94te:['type94',1,.075,0,500],type97te:['ikegai',1,.075,575],kami:['type100six',1,.1,780,500],chihe:['type100',1,.12,810,500],keto:['type100six',1,.09,800,500],honi3:['mitsu12',1,.12,683],horo:['mitsu12',1,.12,290],chito:['type4',1,.14,860,500],chiri:['bmw5',1,.14,860],
  'm2-light':['w670',1,'.14r',884,500],'m2-medium':['wright975',1,'.152r',884,500],m5:['cadillac',2,'.14r',884,500],jumbo:['gaa',1,'.152r',619,500],'sherman-e8':['gaa',1,'.152r',792,500],m6:['g200',1,'.152r',792,500],'m3-gun':['white160',1,'.1r',610],'m3-halftrack':['white160',1,'.1r',0,500],m16:['white160',1,'.1r',893,500],m12:['r975',1,'.152r',735,500],'m8-howitzer':['cadillac',2,'.14r',381,500],m36:['gaa',1,'.152r',823,500],m40:['r975',1,'.152r',853],m19:['cadillac',2,'.14r',875],t95:['gaf',1,'.152r',1130,500],staghound:['gmc270',2,0,884,500],
  lightmk6:['meadowsEstl',1,.09,0,500],matilda1:['ford85',1,.12,0,500],a9:['aec179',1,.11,792,500],a10:['aec179',1,.11,792,750],a13mk1:['liberty',1,.1,792,500],covenanter:['meadowsDav',1,.1,792,750],cavalier:['liberty',1,.1,853,750],centaur4:['liberty',1,.1,330,750],a30:['meteor',1,.1,884,500],crocodile:['bedford',1,.21,619,750],blackprince:['bedford',1,.21,884,750],tog2:['paxman',1,.24,884,750],tortoise:['meteor',1,.2,878,750],bishop:['aec190',1,.11,532],archer:['gm671',1,.11,884,500],achilles:['gm6046',2,'.152r',884,500],alecto:['meadows',1,.1,330],dingo:['daimler18',1,0,0,500],humber:['rootes',1,0,820,750],aec:['aec',1,0,792,750],marmon:['ford85',1,0,747,500],ram2:['r975',1,'.152r',853,500],sexton:['r975',1,'.152r',532,500],sentinel:['cadillac',3,.14,792,500],
  panzerjager1:['nl38',1,.09,775],'panzer4-d':['hl120',1,.12,385,850],'stug3-b':['hl120',1,.12,385],stuh42:['hl120',1,.12,470,850],stug4:['hl120',1,.12,750,850],'panzer4-70':['hl120',1,.12,925,850],sturmtiger:['hl230',1,.13,200,850],marder2:['hl62',1,.1,790,850],flammpanzer2:['hl62',1,.1,0,850],grille38:['pragaAc',1,.104,240,850],flakpanzer38:['pragaAc',1,.104,900],mobelwagen:['hl120',1,.12,820,850],wirbelwind:['hl120',1,.12,900,850],ostwind:['hl120',1,.12,820,850],bergepanther:['hl230',1,.15,780,850],neubaufahrzeug:['bmw5',1,.13,385,680],
  t28:['m17',1,.17,387,600],bt7:['m17',1,.167,760,600],t37a:['gazAa',1,.09,0,600],t38:['gazAa',1,.09,0,600],t40:['gaz202',1,.09,850,600],t50:['v4',1,.11,760,600],t80:['gaz203',2,.111,760,600],t44:['v44',1,.137,792,600],is3:['v2is',1,.16,781,600],kv1s:['v2k',1,.162,662,600],ot34:['v2',1,.172,655,600],su76:['gaz203',2,.111,680],su122:['v2',1,.172,515],su152:['v2k',1,.162,600],isu152:['v2is',1,.162,600,600],isu122:['v2is',1,.162,781,600],ba10:['gazMm',1,0,760,600],ba64:['gazMm',1,0,0,600],
  sdkfz2:['olympia',1,'.075r'],sdkfz10:['hl42',1,'.14r'],'sdkfz10-4':['hl42',1,'.14r',900],sdkfz11:['hl42',1,'.14r'],sdkfz7:['hl62',1,'.17r'],'sdkfz7-1':['hl62',1,'.17r',900],'sdkfz7-2':['hl62',1,'.17r',820],sdkfz9:['hl108',1,'.22r'],'sdkfz4-1':['opel36',1,.12,340,850],'sdkfz250-1':['hl42',1,'.14r',0,850],'sdkfz250-9':['hl42',1,'.14r',900,850],sdkfz253:['hl42',1,'.14r'],'sdkfz251-1':['hl42',1,'.14r',0,850],'sdkfz251-9':['hl42',1,'.14r',385,850],'sdkfz251-16':['hl42',1,'.14r',0,850],'sdkfz251-21':['hl42',1,'.14r',800],'sdkfz251-22':['hl42',1,'.14r',792],sdkfz221:['horch',1,0,0,850],sdkfz223:['horch',1,0,0,850],sdkfz261:['horch',1,0],sdkfz247:['horch',1,0,0,850],'sdkfz231-6':['nagG',1,0,900,850],'sdkfz231-8':['nagL8',1,0,900,850],'sdkfz232-8':['nagL8',1,0,900,850],sdkfz263:['nagL8',1,0,0,850],sdkfz233:['nagL8',1,0,385,1200],'sdkfz234-1':['tatra103',1,0,900,1200],'sdkfz234-3':['tatra103',1,0,385,1200],'sdkfz234-4':['tatra103',1,0,792,1200],
  'little-willie':['knight',1,.2],'mark4-female':['knight',1,.2,0,550],'gun-carrier':['knight',1,.2,634],mark8:['libertyL12',1,.24,411,500],mark9:['ricardo',1,.2,0,600],'medium-b':['ricardo4',1,.18,0,600],'medium-c':['ricardo',1,.19,0,600],skeleton:['beaver',2,.18,0,500],ford3ton:['fordT',2,.15,0,500],'holt-electric':['holt',1,.2,200,450,{electric:1}],
  'tsar-tank':['sunbeam',2,0,0,600],lk2:['daimler60',1,.14,487,450],a7vu:['daimler165',2,.25,487,450],'k-wagen':['daimlerK',2,.3,465,450],char2c:['maybachM',2,.24,529,450],fiat2000:['fiatA12',1,.2,345,400],fiat3000:['fiat304',1,.15,0,600],t18:['ams18',1,.11,442,600],
  'vickers-medium':['siddeley8',1,.13,564,500],vickers6ton:['siddeley4',1,.09,0,500],independent:['siddeley12',1,.14,564,500],'carden-loyd':['fordT',1,.05,0,500],christie1931:['libertyL12',1,.24,610,500],'rolls-royce':['rolls40',1,0,0,500],'lanchester-car':['lanchester',1,0,0,500],'austin-car':['austin',1,0,0,600],ehrhardt:['ehrhardt',1,0,0,450],
  mark1:['knight',1,.2,411,550],mark4:['knight',1,.2,411,550],mark5:['ricardo',1,.2,411,600],whippet:['tylor',2,.2,0,600],schneider:['schneider',1,.2,200,450],stchamond:['panhard',1,.22,529,450,{electric:1}],ft:['renault18',1,.25,388,450],a7v:['daimler165',2,.25,487,450],
  panzer1:['krupp305',1,.09,0,680],panzer2:['hl62',1,.1,780,850],pz38t:['praga',1,.104,741,550],panzer3:['hl120',1,.12,835,850],panzer4:['hl120',1,.12,750,850],stug3:['hl120',1,.12,750,850],hetzer:['pragaAc',1,.104,750,850],
  panther:['hl230',1,.15,925,850],jagdpanther:['hl230',1,.15,1000,850],tiger1:['hl210',1,.13,773,850],tiger2:['hl230',1,.3,1000,850],elefant:['hl120',2,.13,1000,850,{electric:1}],
  t34:['v2',1,.172,655,600],'t34-85':['v2',1,.172,792,600],kv1:['v2k',1,.162,662,600],kv2:['v2k',1,.162,436,600],is2:['v2is',1,.162,781,600],su85:['v2',1,.172,792,600],t26:['t26',1,.09,760,600],t70:['gaz202',2,.111,760,600],
  stuart:['w670',1,'.14r',884,500],lee:['wright975',1,'.152r',588,500],sherman:['r975',1,'.152r',619,500],firefly:['multibank',1,'.152r',884,500],m10:['gm6046',2,'.152r',792,500],hellcat:['r975',1,.14,792,500],pershing:['gaf',1,.152,853,500],chaffee:['cadillac',2,.14,619,500],
  matilda:['aec',2,.1,792,750],crusader:['liberty',1,.1,792,750],churchill:['bedford',1,.21,853,750],cromwell:['meteor',1,.1,619,750],valentine:['aec190',1,.11,792,750],comet:['meteor',1,.1,787,750],
  charb1:['renaultB1',1,.2,490,750],somua:['somua',1,.075,671,750],r35:['renault447',1,.065,388,750],h39:['hotchkiss',1,.065,701,750],'7tp':['saurer',1,.09,800,600],hago:['mitsu6',1,.1,575,500],chiha:['mitsu12',1,.12,420,500],type89:['daimler89',1,.15,380,500],m13:['spa8',1,.09,630,600],semovente:['spa8',1,.09,450,600],
  pz35t:['skodaT11',1,.11,675,550],marder3:['pragaAc',1,.104,790,850],wespe:['hl62',1,.1,470],hummel:['hl120',1,.12,520,850],nashorn:['hl120',1,.12,1000,850],brummbar:['hl120',1,.12,240,850],'panzer2-luchs':['hl66',1,.1,780,850],jagdpanzer4:['hl120',1,.12,750,850],jagdtiger:['hl230',1,.3,920,850],maus:['mb509',1,.2,920,850,{electric:1}],e100:['hl230',1,.18,920,850],ratte:['mb501',8,.7,890,850],sdkfz303:['zundapp',1,.067],
  sdkfz222:['horch',1,0,780,850],puma:['tatra103',1,0,835,850],greyhound:['herculesJxd',1,0,884,500],daimler:['daimler27',1,0,792,750],
  t35:['m17',1,.16,387,600],t60:['gaz203',1,.111,815,600],kv85:['v2k',1,.162,792,600],su100:['v2',1,.172,895],t54:['v54',1,.137,895,650],t62:['v55',1,.137,1615,650],
  priest:['r975',1,'.152r',472,500],locust:['lycoming435',1,'.1r',884,500],m48:['avds',1,'.176r',1478,600],abrams:['turbine',1,'.194r',1575,750],
  a13:['liberty',1,.1,792,750],tetrarch:['meadows',1,.09,792,750],carrier:['ford85',1,.045,0,500],'centurion-tank':['meteor',1,.14,1478,500],
  fcm36:['berliet',1,.07,388,750],cv33:['spaCv3',1,.07,0,550],honi:['mitsu12',1,.12,683],chinu:['mitsu12',1,.12,680,500],leopard1:['mb838',1,'.16r',1478,1200],leopard2:['mb873',1,'.184r',1650,1200]
}
// Aircraft: engines and their number, blades of a propeller, its diameter in metres, turns of it for one of the engine, and rounds a minute of machine guns that aim and of those that are fixed.
const planes={
  lilienthal:[],wright:['wright',1,2,2.6,.32],bis14:['antoinette',1,2,2.5,1],voisin:['antoinette',1,2,2.3,1],bleriot:['anzani',1,2,2.1,1],taube:['d2',1,2,2.8,1],triad:['curtiss',1,2,2.4,1],benoist:['roberts',1,2,2.4,1],muromets:['argus',4,2,2.6,1],breguet14:['renault12',1,2,2.9,1],
  goliath:['salmson',2,2,2.8,1],f13:['bmw3',1,2,2.9,1],f3:['puma',1,2,2.9,1],wal:['eagle9',2,4,3.2,.6],f7:['whirlwind6',3,2,2.8,1],ford:['wasp',3,2,2.9,1],vimy:['eagle8',2,4,3.2,.6],spirit:['whirlwind5',1,2,2.7,1],bremen:['l5',1,2,3.1,1],moth:['gipsy',1,2,2,1],electra:['waspJunior',2,2,2.6,1],vega:['wasp',1,2,2.8,1],
  late28:['hispano12',1,2,3.3,.6],dox:['jupiterS',12,4,3.3,.5],g38:[['l88','l8'],[2,2],4,4.1,.45],hp42:['jupiter',4,4,3.4,.66],ju52:['bmw132',3,2,2.9,1],b247:['wasp',2,3,3,.67],rapide:['gipsySix',2,2,2,1],s42:['hornet',4,3,3.5,.67],m130:['twinWasp',4,3,3.5,.67],dc3:['cyclone9',2,3,3.5,.69],c47:['twinWasp',2,3,3.5,.5625],
  d338:['hispano9',3,3,3.2,.67],empire:['pegasus',4,3,3.8,.5],fw200:['bmw132',4,3,3.3,.62],b314:['cyclone14',4,3,4.5,.5625],
  eindecker:['oberursel1',1,2,2.4,1,0,450],albatros:['d3',1,2,2.8,1,0,450],pfalz:['d3',1,2,2.8,1,0,450],dreidecker:['oberursel2',1,2,2.6,1,0,450],fokkerd7:['d3',1,2,2.8,1,0,450],halberstadt:['d3',1,2,2.8,1,600,450],junkersj1:['benz4',1,2,2.9,1,600,450],rumpler:['d4',1,2,3,1,600,450],gotha:['d4',2,2,3.1,1,600],staaken:['maybachMb',4,2,4.2,.55,600],
  be2c:['raf1a',1,4,2.8,.5,550],dh2:['monosoupape',1,4,2.5,1,550],fe2b:['beardmore',1,4,2.8,1,550],pup:['leRhone9c',1,2,2.6,1,0,500],triplane:['clerget',1,2,2.7,1,0,500],camel:['clerget',1,2,2.6,1,0,500],se5a:['viper',1,2,2.4,1,550,500],bristol:['falcon',1,2,2.8,.59,550,500],dh4:['eagle8',1,4,3,.6,550,500],hp400:['eagle8',2,4,3.2,.6,550],
  lancaster:['merlin',4,3,4,.42,1150],halifax:['hercules',4,3,4,.44,1150],stirling:['hercules',4,3,4.1,.44,1150],wellington:['hercules',2,3,3.8,.44,1150],mosquito:['merlin',2,3,3.7,.42,1150,600],b17:['cyclone9',4,3,3.5,.5625,750],b24:['twinWasp',4,3,3.5,.5625,750],
  p47:['doubleWasp',1,4,3.9,.5,750,750],p38:['allison',2,3,3.5,.5,750,700],p51:['packard',1,4,3.4,.479,750,750],bf109:['db605',1,3,3,.59,900,700],bf110:['db605',2,3,3,.59,1500,650],fw190:['bmw801',1,3,3.3,.54,900,700],ju88:['jumo211',2,3,3.6,.6,1500,520],he111:['jumo211',2,3,3.5,.6,1050,520],me262:['jet',2,0,0,0,0,650],
  seagull:['waspJunior',1,2,2.7,1,700,600],emily:['kasei',4,4,3.9,.5,600,600],aeromarine:['curtiss',1,2,2.45,1],farman:['renaultAir',1,2,2.6,.5],
  martlet:['twinWasp',1,3,3,.67,500,750],hellcat:['doubleWasp',1,3,4,.5,500,750],avenger:['cyclone14',1,3,4,.5625,800,800],
  f4f:['twinWasp',1,3,3,.67,500,750],f6f:['doubleWasp',1,3,4,.5,500,750],sbd:['cyclone9',1,3,3.3,.67,1200,600],sb2c:['cyclone14',1,4,3.7,.5625,1200,600],tbd:['twinWasp',1,3,3.3,.67,1200,600],tbf:['cyclone14',1,3,4,.5625,800,800],b26:['doubleWasp',2,4,4.1,.5,800,750],
  zero:['sakae',1,3,2.9,.69,900,520],zero44:['sakae',1,3,3.05,.583,900,500],val:['kinsei',1,3,3.2,.7,700,900],judy:['atsuta',1,3,3.2,.64,900,900],kate:['sakae',1,3,3.2,.69,700,700],swordfish:['pegasus',1,3,3.4,.5,600,850],seafox:['rapier',1,2,2.7,.39,600,600],ar196:['bmw132',1,3,3.3,.62,1050,520],kingfisher:['waspJunior',1,2,2.6,1,1200,600],jake:['kinsei',1,3,3.1,.7,700,700]
}
const airships={lz1:['nl1',2],lz3:['daimler4',2],lz4:['daimler4',2],lz7:['daimler4',3],lz10:['maybachAz',3],lz11:['maybachAz',3],lz17:['maybachAz',3],lz18:['maybachCx',4],lz24:['maybachCx',3],lz38:['maybachCx',4],lz45:['maybachCx',4],lz62:['maybachHs',6],lz104:['maybachHs',5],lz112:['maybachMb',7],lz120:['maybachMb',4],lz126:['vl1',5],lz127:['vl2',5],lz129:['db602',4],lz130:['db602',4],nt:['lycoming',3],
  lz2:['daimler4',2],lz5:['daimler4',2],lz6:['daimler4',3],lz13:['maybachAz',3],lz14:['maybachAz',3],lz26:['maybachCx',3],lz36:['maybachCx',3],lz59:['maybachHs',4],lz76:['maybachHs',6],lz95:['maybachHs',5],lz100:['maybachHs',5],lz114:['maybachMb',6],lz121:['maybachMb',4],
  pl6:['nag110',2],sl2:['maybachCx',4],sl11:['maybachHs',4],r34:['maori',5],r38:['cossack',6],r80:['wolseley',4],shenandoah:['packard1551',5],norge:['mbIv',3],italia:['mbIv',3],r100:['condor',6],r101:['tornado',5],akron:['vl2',8],macon:['vl2',8]}
// Trains. Steam: turns of the driving wheels and beats of the steam to a turn, size of the engine from 0 to 1. Electric: the current of the wire and the tone of the motors in hertz.
// fuel: what a steam locomotive burns, coal where nothing else stands. It gives its smoke the colour in src/plume.js.
// Diesel: engine, number, electric drive. Then for all pace in metres a second, length of the bolted rails in metres (0 where they are welded) and the tones of whistle or horn.
const chime=[311,370,466,622],trains={
  locomotion:{power:'steam',turns:.7,beats:4,big:.15,pace:2.7,joints:4.6},adler:{power:'steam',fuel:'coke',turns:1.2,beats:4,big:.12,pace:5.2,joints:4.6,cry:[1150]},crampton:{power:'steam',fuel:'coke',turns:1.3,beats:4,big:.25,pace:8.6,joints:6,cry:[980]},jupiter:{power:'steam',fuel:'wood',turns:1.4,beats:4,big:.3,pace:6.9,joints:8.5,cry:[520,655]},
  stirling:{power:'steam',turns:1.25,beats:4,big:.35,pace:9.7,joints:9,cry:[1050]},t3:{power:'steam',turns:1.6,beats:4,big:.2,pump:1,pace:5.5,joints:12,cry:[1250]},darjeeling:{power:'steam',turns:1.8,beats:4,big:.1,pump:1,pace:3.7,joints:8,cry:[1420]},p8:{power:'steam',turns:1.7,beats:4,big:.5,pump:1,pace:9.3,joints:15,cry:[880,1100]},
  s36:{power:'steam',turns:1.7,beats:4,big:.55,pump:1,pace:10,joints:15,cry:[830,1040]},russianE:{power:'steam',turns:1.7,beats:4,big:.65,pump:1,pace:7,joints:12.5,cry:[420,530]},a3:{power:'steam',turns:1.7,beats:6,big:.5,pump:0,pace:10.8,joints:18.3,cry:[1000]},br01:{power:'steam',turns:1.7,beats:4,big:.7,pump:1,pace:10.7,joints:15,cry:[740,930]},
  d51:{power:'steam',turns:1.7,beats:4,big:.55,pump:1,pace:7.5,joints:10,cry:[430,540,650]},bigboy:{power:'steam',turns:1.4,beats:4,big:1,twin:1,pump:1,pace:7.6,joints:11.9,cry:[220,277,330,440]},br52:{power:'steam',turns:1.7,beats:4,big:.65,pump:1,pace:7.5,joints:15,cry:[760,950]},r141:{power:'steam',turns:1.7,beats:4,big:.7,pump:1,pace:8.8,joints:18,cry:[330,415,494]},
  garratt:{power:'steam',turns:1.5,beats:4,big:.8,twin:1,pump:1,pace:6.5,joints:12,cry:[370,466,554]},qj:{power:'steam',turns:1.7,beats:4,big:.8,pump:1,pace:8,joints:12.5,cry:[360,455,540]},br05:{power:'steam',turns:1.7,beats:6,big:.65,pump:1,pace:12.3,joints:15,cry:[740,930]},mallard:{power:'steam',turns:1.7,beats:6,big:.55,pace:10.8,joints:18.3,cry:[440,554,659]},j611:{power:'steam',turns:1.7,beats:4,big:.9,pump:1,pace:9.5,joints:11.9,cry:[247,311,370,494]},
  puffingbilly:{power:'steam',turns:.55,beats:4,big:.12,pace:1.7,joints:1.2},saxonia:{power:'steam',fuel:'coke',turns:1.2,beats:4,big:.12,pace:5.3,joints:4.6,cry:[1100]},general:{power:'steam',fuel:'wood',turns:1.4,beats:4,big:.28,pace:6.7,joints:7.3,cry:[540,680]},metropolitan:{power:'steam',fuel:'coke',turns:1.3,beats:4,big:.3,pace:7.3,joints:7.3,cry:[1180]},fairlie:{power:'steam',turns:1.7,beats:4,big:.15,twin:1,pump:1,pace:4.3,joints:9,cry:[1300]},rigi:{power:'steam',turns:1.1,beats:4,big:.12,pace:2.1,joints:6,cry:[1220]},
  harz:{power:'steam',turns:1.8,beats:4,big:.45,pump:1,pace:5.6,joints:15,cry:[780,980]},p36:{power:'steam',turns:1.7,beats:4,big:.8,pump:1,pace:9.9,joints:12.5,cry:[392,494,587]},eveningstar:{power:'steam',turns:1.8,beats:4,big:.65,pace:8.6,joints:18.3,cry:[523,659]},br18201:{power:'steam',fuel:'oil',turns:1.7,beats:6,big:.65,pump:1,pace:12.3,joints:15,cry:[740,930]},duchess:{power:'steam',turns:1.7,beats:4,big:.65,pace:11,joints:18.3,cry:[415,523]},
  hudson:{power:'steam',turns:1.7,beats:4,big:.85,pump:1,pace:10.7,joints:11.9,cry:[262,330,392,494]},daylight:{power:'steam',fuel:'oil',turns:1.7,beats:4,big:.9,pump:1,pace:10.9,joints:11.9,cry:[277,349,415,523,622]},
  siemens:{power:'electric',hz:0,whine:240,pace:1.9,joints:4},crocodile:{power:'electric',hz:16.7,whine:310,rods:1,pace:9,joints:15,cry:[870]},gg1:{power:'electric',hz:25,whine:420,pace:18,joints:11.9,cry:[311,415]},e94:{power:'electric',hz:16.7,whine:380,pace:15,joints:15,cry:[800]},
  shinkansen:{power:'electric',hz:60,whine:620,pace:58,cry:[311,370]},tgv:{power:'electric',hz:50,whine:700,pace:72,cry:[[370],[311]]},ice1:{power:'electric',hz:16.7,whine:760,pace:70,cry:[[370],[660]]},fuxing:{power:'electric',hz:50,whine:880,pace:90,cry:[370,466]},
  zeppelin:{engine:['bmwRail',1],prop:{blades:2,wide:2.8,gear:.62},pace:45,joints:15},hamburger:{engine:['go5',2],electric:true,pace:40,joints:15,cry:[370,466]},zephyr:{engine:['winton201',1],electric:true,pace:35,joints:11.9,cry:[277,349]},f7:{engine:['emd567',1],electric:true,pace:22,joints:11.9,cry:chime},
  v200:{engine:['md650',2],pace:30,joints:30,cry:[[370],[660]]},tee:{engine:['md650',2],pace:36,joints:30,cry:[[370],[660]]},deltic:{engine:['deltic',2],electric:true,pace:38,joints:18.3,cry:[[311],[370]]},hst:{engine:['valenta',1],electric:true,pace:54,cry:[[311],[370]]},
  citysouth:{power:'electric',hz:0,whine:260,pace:6,joints:7,cry:[1250]},rotepfeil:{power:'electric',hz:16.7,whine:430,pace:28,joints:18,cry:[[440],[587]]},settebello:{power:'electric',hz:0,whine:520,pace:42,joints:18,cry:[[370],[440]]},cc7107:{power:'electric',hz:0,whine:460,pace:38,joints:18,cry:[[370],[311]]},e103:{power:'electric',hz:16.7,whine:560,pace:50,cry:[[370],[660]]},
  shin500:{power:'electric',hz:60,whine:820,pace:80,cry:[311,370]},eurostar:{power:'electric',hz:50,whine:720,pace:78,cry:[[370],[311]]},ice3:{power:'electric',hz:16.7,whine:840,pace:80,cry:[[370],[660]]},
  taiga:{engine:['kolomna',1],electric:true,pace:24,joints:15,cry:[[370],[660]]},schienenbus:{engine:['u10',2],pace:22,joints:15,cry:[[370],[660]]},
  svt:{engine:['kvd18',2],pace:36,joints:30,cry:[[370],[660]]},sd40:{engine:['emd645',1],electric:true,pace:18,joints:11.9,cry:[311,370,415,494,622]},ic3:{engine:['deutz513',4],pace:44,cry:[[311],[370]]},
  p241:{power:'steam',turns:1.7,beats:4,big:.75,pump:1,pace:10.8,joints:18,cry:[330,415,494]},rhbkroko:{power:'electric',hz:16.7,whine:290,rods:1,pace:6.5,joints:12,cry:[980]},et165:{power:'electric',hz:0,whine:300,pace:15,joints:15,cry:[660]},e18:{power:'electric',hz:16.7,whine:430,pace:30,joints:15,cry:[660]},
  ae66:{power:'electric',hz:16.7,whine:400,pace:24,joints:18,cry:[[660],[440]]},re460:{power:'electric',hz:16.7,whine:740,pace:45,cry:[[660],[440]]},talgo350:{power:'electric',hz:50,whine:780,pace:80,cry:[[370],[494]]},taurus:{power:'electric',hz:16.7,whine:690,pace:45,cry:[[660],[440]]},ice4:{power:'electric',hz:16.7,whine:800,pace:78,cry:[[370],[660]]},br101:{power:'electric',hz:16.7,whine:720,pace:45,cry:[[660],[440]]},e6:{power:'electric',hz:50,whine:850,pace:86,cry:[311,370]},agv:{power:'electric',hz:50,whine:820,pace:80,cry:[[370],[660]]},yellow:{power:'electric',hz:60,whine:830,pace:80,cry:[311,370]},x2000:{power:'electric',hz:16.7,whine:720,pace:50,cry:[[370],[660]]},acela:{power:'electric',hz:60,whine:760,pace:62,cry:[[311,370,415]]},transrapid:{power:'electric',hz:0,whine:640,pace:100,cry:[[440],[554]]},duplex:{power:'electric',hz:50,whine:800,pace:82,cry:[[370],[494]]},n700:{power:'electric',hz:60,whine:830,pace:80,cry:[311,370]},rapit:{power:'electric',hz:0,whine:470,pace:32,joints:25,cry:[[370],[466]]},
  e5:{power:'electric',hz:50,whine:860,pace:86,cry:[311,370]},etr1000:{power:'electric',hz:50,whine:840,pace:80,cry:[[370],[660]]},my:{engine:['emd567',1],electric:true,pace:32,joints:15,cry:[[311],[370]]}
}
const cars={datsun220:'nissanC',bluebird510:'nissanL13',patrol60:'nissanP',fairlady240zg:'nissanL24',skyline32:'rb26dett',figaro:'ma10et',benz:'benz1886',modelt:'fordT',bugatti35:'bugatti',beetle:'vw1200',sl300:'m198',ds19:'citroenDs',eldorado:'cadillac390',mini:'bmcA',etype:'jaguarXk',p911:'porsche901',silverghost:'royce40',cv2:'citroen2cv',samba:'vw1200',gto250:'colombo',mustang:'ford289',trabant:'trabant',ssk:'mercedesSsk',traction:'citroen11',isetta:'bmwIsetta',fiat500:'fiat500',miura:'lamborghini',golf1:'ea827'}

// Ships whose engines are known by their kind of model
const boats={
  uia:['man8',2],uii:['mwm127',2],uiib:['mwm127',2],uiic:['mwm127',2],uiid:['mwm127',2],uxb:['f46a9',2],uxiv:['f46',2],uxvii:['deutz17',1],uxviib:['deutz17',1],uxxi:['man6',2],uxxiii:['mwm134',1],
  s1931:['bfz',3],s1933:['man7',3],s1939:['mb502',3],s1940:['mb501',3],r2:['launchDiesel',2],r17:['launchDiesel',2],r41:['launchDiesel',2],r130:['launchDiesel',2],r218:['launchDiesel',2],ptboat:['packardM',3],
  // Motor boats with petrol engines
  pt109:['packardM',3],vosper40:['packardM',3],mgb81:['packardM',3],fairmiled42:['packardM',4],fairmilec41:['hallScott',3],mtb1:['seaLion',3],mtb102:['asso1000',3],mas526:['asso1000',2],ms11:['asso1000',3],vtb8:['boatPetrol',2],mas15:['isottaL6',2],cmb40:['thornycroft',1],cmb55:['thornycroft',2],sc17:['standard',3],g5:['gam34',2],bk1124:['gam34',2],mo4:['gam34',3],
  spee:['man42',8],deutschland33:['man42',8],scheer34:['man42',8],bremse32:['man42',8],
  gjoa:['smallMotor',1],maud:['auxDiesel',1],stroch:['auxDiesel',1],polarstern:['fastDiesel',4],bowring:['auxDiesel',2]
}
// Boats and ships whose engines differ from those of their kind
const ownEngines={
  ...Object.fromEntries(['mtb-31','mtb-32','mtb-34'].map(id=>[id,['asso1000',3]])),'mtb-71':['asso1000',2],...Object.fromEntries(['mtb-35','mtb-57','mtb-61','mtb-63','mtb-64'].map(id=>[id,['hallScott',3]])),'mtb-219':['boatPetrol',2],
  ...Object.fromEntries([41,42,44,47,48,50].map(n=>['cmb-'+n,['fiatBoat',1]])),...Object.fromEntries(['mas-7','mas-9','mas-13'].map(id=>[id,['boatPetrolSix',2]])),
  ...Object.fromEntries([10,11,12,13].map(n=>['s-'+n,['mb502',3]])),...Object.fromEntries([14,15,16,17].map(n=>['s-'+n,['man11',3]])),
  krab:['subParaffin',4],dykkeren:['subMotor',2],'john-j-harvey':['sterling',5],'elbe-1':['auxDiesel',1],'icon-of-the-seas':['fastDiesel',6]
}
const electricDrive=/^(john-j-harvey|icon-of-the-seas|kormoran)$/
// Ironclads and cruisers after 1905 that still had steam engines with pistons
const pistons=/^(nassau|helgoland|deutschland|braunschweig|schlesien36|target37|hampshire|edinburgh|warrior|minotaur|scharnhorst|goodhope|monmouth|bremen|frauenlob|casablanca|otranto|m19\d\d|coaster|flower|gazelle99|trygg|kjell|hvas|yacht98|gladiateur|aviso)$/
const electric=/^(tennessee|colorado|westvirginia|maryland)$/
// Where the page names the engines of the whole class, or leaves them open. false is a ship with diesel engines.
const oneOff={mississippi:'turbine',texas:'triple',nurnberg:'triple',delaware:'triple','north-dakota':'turbine','san-marco':'turbine',garm:'turbine',draug:'triple','troll-1910':'triple','birmingham-cl-2':'triple','hessen-1937':'turbine',kanawha:'triple',cuyama:'triple',
  ...Object.fromEntries('ashland belle-grove carter-hall epping-forest gunston-hall lindenwald oak-hill white-marsh'.split(' ').map(id=>[id,'triple'])),
  ...Object.fromEntries('maumee lassen mauna-loa mount-baker rainier shasta mazama atlantis pinguin komet kormoran michel stier sg-1 sg-2 sg-3 sg-4 sg-14 sg-15 sg-16-la-curieuse sg-17-limpetueuse sg-18-gladiateur sg-21 sg-22 sg-25-les-eparges'.split(' ').map(id=>[id,false]))}
const say=(en,de)=>[en,de]
const plants={
  side:say('Steam engine with paddle wheels','Dampfmaschine mit Schaufelrädern'),simple:say('Steam engine and screw','Dampfmaschine und Schraube'),triple:say('Steam engines with pistons','Kolbendampfmaschinen'),mixed:say('Steam engines and a turbine','Dampfmaschinen und eine Turbine'),
  turbine:say('Steam turbines','Dampfturbinen'),electric:say('Steam turbines with electric drive','Dampfturbinen mit elektrischem Antrieb'),nuclear:say('Reactor and steam turbines','Reaktor und Dampfturbinen'),unknown:say('Kind of engine not known, heard as a steam engine','Art der Maschine unbekannt, zu hören als Dampfmaschine')
}
/** Turns of the screws a minute: paddle wheels and the first screws go slowly, small fast ships quickly. */
function turns(plant,k,y,length){
  if(plant==='side')return length>150?12:18
  if(plant==='simple')return y<1870?56:75
  if(plant==='triple'||plant==='unknown')return k==='destroyer'?300:k==='cruiser'?135:k==='coast'?200:k==='carrier'?160:length>150?80:100
  return k==='destroyer'||k==='coast'?370:k==='cruiser'?310:k==='liner'?200:260
}
const numbers=['one','two','three','four','five','six','seven','eight']
/** How many engines of a kind the page names: "Three petrol engines", "Diesel engine". Two where it says only that there are several. */
const countOf=(rig,kind)=>{const [,n,many]=new RegExp(`(?:\\b(${numbers.join('|')}) )?(?:${kind}) engine(s?)`,'i').exec(rig)||[,,'s'];return n?numbers.indexOf(n.toLowerCase())+1:many?2:1}
/** The diesel that a ship of this size, year and navy may have had. Its make is seldom known. */
function dieselOf({k,c,y,rig,length}){
  if(y>1950&&k==='coast')return 'boatDiesel'
  if(y>1970&&/civil|steam/.test(k)&&(length<80||/electric|four|six/i.test(rig)))return 'fastDiesel'
  if(c==='usa'&&y>1933&&length>=50&&!/carrier|liner|cargo|civil/.test(k)&&(k!=='submarine'||/four/i.test(rig)))return 'fleetDiesel'
  return length>140?'shipDiesel':y>1929&&k==='coast'&&length<50?'launchDiesel':'auxDiesel'
}
/**
 * How a ship moves. rig is the text on her page, kind the name of her model. Gives {drive:'motor'|'steam'|'sail'|'oars'|'drift', …} for src/motorSound.js.
 */
export function shipDrive({id='',k,c,y,kind='',rig='',length=60}){
  const own=ownEngines[id]||boats[kind]||/^uvii/.test(kind)&&['f46',2]||/^uix/.test(kind)&&['man9',2],size={length,...id&&{soundId:id},...signals(k,y,kind),horn:/liner|steam|auxiliary|cargo|civil/.test(k)&&y>1845}
  if(own)return {drive:'motor',engines:[engineOf(...own)],at:'sea',...electricDrive.test(id)&&{pods:true},...size}
  if(k==='galley'||/oars/i.test(rig)&&k==='boat')return {drive:'oars',beat:timeOf(k,kind,y),sails:!/^Oars, /.test(rig),...size}
  if(kind==='trieste')return {drive:'drift',deep:true,...size}
  if(k==='boat')return {drive:/sail|mast/i.test(rig)?'sail':'drift',...size}
  // Before the diesel: boats that men cranked along, and the first ones with a motor for the surface
  if(/turned by/i.test(rig))return {drive:'drift',hand:true,...size}
  if(k==='submarine'&&/petrol|paraffin/i.test(rig)){const kind=/petrol/i.test(rig)?'petrol':'paraffin';return {drive:'motor',engines:[engineOf(kind==='petrol'?'subPetrol':'subParaffin',countOf(rig,kind+'(?: or diesel)?'))],at:'sea',...size}}
  if(/petrol engine/i.test(rig))return {drive:'motor',engines:[engineOf('boatPetrol',countOf(rig,'petrol'))],at:'sea',...size}
  if(/reactor/i.test(rig))return {drive:'steam',plant:'nuclear',rpm:k==='submarine'?190:turns('nuclear',k,y,length),...size}
  if(/^electric motor,/i.test(rig))return {drive:'drift',deep:true,...size}
  if(/gas turbines/i.test(rig)&&!/diesel/i.test(rig))return {drive:'jet',name:['Gas turbines','Gasturbinen'],count:/four/i.test(rig)?4:2,geared:true,at:'sea',...size}
  if(/gas turbines/i.test(rig))return {drive:'motor',engines:[engineOf('fastDiesel',4)],at:'sea',pods:true,...size}
  if(oneOff[id]===false||/^(?!Steam|Turbines).*diesel|motor ship/i.test(rig)&&!/ or steam/.test(rig))return {drive:'motor',engines:[engineOf(dieselOf({k,c,y,rig,length}),countOf(rig,'diesel'))],at:'sea',...electricDrive.test(id)&&{pods:true},...size}
  // HMS Terror got her engine late in life and is shown as the sailing ship she was before.
  const sails=/\bline\b|frigate|small|sail/.test(k)&&(!/steam engine|and an engine|a small motor/i.test(rig)||/from \d{4} a steam engine/i.test(rig))
  if(sails)return {drive:'sail',...size}
  const plant=oneOff[id]||(/paddle|side wheels/i.test(rig)||/^(preussischer-adler|andreas-hofer|geiser|hekla|patrick-henry|paddler|nilesteamer)$/.test(id)?'side':
    /engines and a turbine|turbines and piston engines/i.test(rig)?'mixed':/electric drive|^electric motors/i.test(rig)&&!/from 1987/.test(rig)||k!=='submarine'&&/turbines? and electric motor/i.test(rig)||electric.test(kind)?'electric':/^piston engines|triple[- ]expansion/i.test(rig)&&y>1879?'triple':/turbines?/i.test(rig)&&!/from 1929/.test(rig)?'turbine':
    pistons.test(kind)||/steam engines/i.test(rig)||k==='coast'&&y>1905&&/steam engine/i.test(rig)?'triple':y<1880?'simple':y<1906?'triple':k==='steam'||/small engine|and an engine|steam engine/i.test(rig)?'simple':k==='liner'&&y<1912?'triple':/^Engines| or steam/.test(rig)||k==='coast'&&y>1938&&/^[\d.]+ knots$/.test(rig)?'unknown':'turbine')
  // Ironclads and polar ships of the 19th century still had canvas for a long passage.
  return {drive:'steam',plant,rpm:turns(plant,k,y,length),geared:plant==='turbine'&&y>1916,light:/destroyer|coast/.test(k),sails:/masts/i.test(rig)&&y<1916&&k!=='liner',...size}
}
for(const p of morePlanes)if(p.motor)planes[p.id]=p.motor
// A bell is named on ships from the end of the 15th century on, the boatswain's pipe belongs to warships of Europe and America.
const signals=(k,y,kind)=>({bell:y>=1480&&/line|frigate|small|sail/.test(k)&&!/junk|bezaisen|raft|suhaili|gypsymoth|spray|mazurek/.test(kind),piped:y>=1600&&/line|frigate/.test(k)})
// What kept rowers together: a piper on the warships of the ancient Mediterranean, drums in Korea and Japan, a whistle on the galleys of later times. Of the North nothing is known.
const timeOf=(k,kind,y)=>k==='boat'?'':/kebune|panokseon|turtle/.test(kind)?'drum':/longship|oseberg|gokstad|ladby|hedeby|roskilde|skuldelev|mora|nydam|khufu/.test(kind)?'':y<500||kind==='olympias'?'pipe':y>1200&&/gal|lantern|turk/.test(kind)?'whistle':''
/** Soldiers on the march and horsemen at a gallop. Steps a minute follow the drill books roughly, see docs/sounds.md. */
function unitDrive({id,k,y,type:[type]}){
  const armour=/Heavy|legion|lancer|Man-at-arms|Guard|centur|Pikemen|pikes/i.test(type)&&y<1700?y>1350?'plate':'mail':''
  if(/avalry|lancer|Mounted/.test(type))return {drive:'ride',shod:y>=900&&id!=='mongol',armour}
  const pace=id==='bersagliere'?180:/^(zulu-warrior|rifles)$/.test(id)?140:y<500?115:y<1700?100:y<1790?75:y<1815?100:114
  return {drive:'march',pace,armour,sole:/egyptian|zulu|aztec|libyan|ashigaru/.test(id)?'bare':k==='roman'||y>=1700&&!(y>=1940&&/^(us|marine|viet)/.test(id))?'nails':y>=1940?'rubber':'leather',
    beat:id==='hoplite-sparta'?'pipe':y>=1490&&y<1871&&!/zulu|rifles|highlander|ashigaru|aztec|conquistador/.test(id)?'drum':''}
}
const number=v=>typeof v==='number'?v:parseFloat(String([v].flat()[0]??'').replace(/^\D+/,'').replace(',',''))||0
/** Torpedoes, mines, bombs, missiles and shells by the facts on their page. */
function ordnanceDrive({id,k,y,land:{facts:f}}){
  const key=id.slice(3),mass=number(f.mass)
  if(k==='torpedo')return {drive:'torpedo',knots:number(f.knots)||number([/at (\d+)/.exec(f.runs?.[0])?.[1]])||40,power:/^(g7e|t5)$/.test(key)?'electric':y<1908?'air':'steam'}
  if(k==='mine')return {drive:'event',kind:'mine',mass:number(f.charge),falls:key==='dc6'}
  if(k==='bomb')return key==='upkeep'?{drive:'event',kind:'mine',mass:2720,bounces:true}:/littleboy|fatman/.test(key)?{drive:'event',kind:'atom'}:{drive:'event',kind:'bomb',mass:mass||20,fire:/^(b1e|4lb)$/.test(key),thin:key==='cookie'}
  if(k==='rocket')return {drive:'event',kind:key==='v1'?'buzz':key==='v2'?'late':'rocket',howl:/nebel15|m13/.test(key),black:key==='congreve',size:key==='congreve'?.15:.35}
  const mm=number(f.mm)||number(f.wide)*10||110,size=Math.min(1,mm/420)
  return y<1850?{drive:'event',kind:'shot',size,way:/chain|bar/.test(key)?key:/grape|canister/.test(key)?'swarm':'',burst:key==='spherical'}:{drive:'event',kind:'shell',size,ring:/^(88|75us|76us|15in|38cm|16in|46cm)$/.test(key),burst:key==='75fr'?'air':''}
}
/** What is heard of a tank, an aircraft or an airship by its id in the register, or undefined for what has no motor and no wings. */
export function motorOf(id){
  const motor=vehicleMotor(id)
  return motor&&{...motor,soundId:id}
}
function vehicleMotor(id){
  if(id.startsWith('car-')){const car=id.slice(4),e=cars[car],recording=recordings[car];return e&&{drive:'motor',car:true,engines:[engineOf(e,1)],...recording&&{recording:{id:car,...recording}}}}
  if(id.startsWith('rail-')){
    const m=trains[id.slice(5)]
    if(!m)return
    if(m.engine)return {...m,drive:'motor',engines:[engineOf(...m.engine)],at:'rail'}
    // The spokes of a model that rolls faster than this seem to turn backwards, so its beats slow down with them.
    const slower=m.power==='steam'?Math.min(1,9/m.pace):1
    return {...m,drive:'rail',pace:m.pace*slower,...m.turns&&{turns:m.turns*slower}}
  }
  const air=id.startsWith('air-'),key=air?id.slice(4):id
  if(!air&&tanks[key]){
    const [e,n,link,v,mg,more]=tanks[key]
    const engine=e==='turbine'?{drive:'jet',name:['Lycoming AGT 1500'],count:n,geared:true}:{drive:'motor',engines:[engineOf(e,n)]}
    return {...engine,tank:true,era:1940,...link&&{tracks:{link:parseFloat(link),rubber:/r$/.test(link)}},arms:{speed:v||undefined,mg,tank:.95+.1*(([...id].reduce((s,c)=>s*31+c.charCodeAt(0)|0,7)>>>0)%97)/97},...more}
  }
  if(air&&airships[key]){const [e,n]=airships[key];return {drive:'motor',engines:[engineOf(e,n)],prop:{blades:/^db/.test(e)?4:e==='lycoming'?3:2,wide:e==='lycoming'?2.7:4.5,gear:/^db/.test(e)?.5:e==='lycoming'?.5:.55},at:'air'}}
  if(air&&planes[key]){
    const [e,n,blades,wide,gear,mg,fixed,name]=planes[key]
    if(!e)return {drive:'glide'}
    if(e==='jet')return {drive:'jet',name:[name||'Junkers Jumo 004'].flat(),count:n,burn:/^(Walter|Sänger|Dushkin)/.test(name)?'rocket':/^(Pabst|Lippisch)/.test(name)?'ram':/^Argus/.test(name)?'pulse':wide?'shaft':'',beat:wide&&gear*blades/60,arms:{burst:fixed}}
    return {drive:'motor',engines:[e].flat().map((id,i)=>engineOf(id,[n].flat()[i])),prop:{blades,wide,gear},arms:{mg,burst:fixed},at:'air'}
  }
}
// Weight and speed of a tank stand on its page. Under way it goes at a little over half its best speed.
function tankOf({id,c,y,k,land:{facts:{t,kmh}={}}}){const m=k==='tank'&&motorOf(id);return m?{...m,nation:c,era:y,mass:number(t)||undefined,pace:number(kmh)?number(kmh)*.56/3.6:undefined}:undefined}
/** The same for any entry of the register: s from its list, d what details.json has on a ship. */
export const driveOf=(s,d)=>s.land?tankOf(s)||motorOf(s.id)||(/torpedo|mine|bomb|rocket|shell/.test(s.k)?ordnanceDrive(s):/^(greek|roman|ancient|medieval|foot|horse)$/.test(s.k)?unitDrive(s):undefined):shipDrive({id:s.id,k:s.k,c:s.c,y:d.built?.[0]>1700&&d.built[0]<s.y?d.built[0]:s.y,kind:d.model.kind||d.model.name,rig:d.rig?.[0],length:d.size?.[0]||s.l})

/** A ship of a sea battle by its kind of model and the type in the list of units. steam: she is drawn as a ship of iron or steam, oars: she is rowed. */
export const battleDrive=(kind,type,{y,steam,oars,length})=>shipDrive({kind,y,length,k:oars?'galley':!steam?'frigate':/estroyer/.test(type)?'destroyer':/carrier/i.test(type)?'carrier':/^Cruiser/.test(type)?'cruiser':/attle|Ironclad/.test(type)?'armour':'steam',rig:/^(aviso|jamestown|patrickhenry)$/.test(kind)?'paddle wheels':''})

const dakota=motorOf('air-c47')
/** What moves the units of the land battles, by battle and the English name of the unit: [id, drive]. null is a unit that is heard by no engine. */
export const fielded={
  dday:{
    ...Object.fromEntries(['101st Airborne Division','502nd Parachute Infantry','Johnson’s paratroopers','82nd Airborne Division','507th and 508th Parachute Infantry','American gliders','3rd Parachute Brigade','Otway’s battalion'].map(name=>[name,['air-c47',dakota]])),
    '5th Parachute Brigade':['air-stirling',motorOf('air-stirling')],'6th Airlanding Brigade':['air-stirling',motorOf('air-stirling')],
    // Landed before the first phase, and paratroopers who came on foot
    'Howard’s glider company':null,'6th Parachute Regiment':null,
    'Tanks of the 21st Panzer Division':['panzer4',motorOf('panzer4')],
    ...Object.fromEntries(['Force U off Utah','Force O off Omaha','Force G off Gold','Force J off Juno','Force S off Sword'].map(name=>[name,[name,battleDrive('','Cruiser',{y:1944,steam:true,length:170})]])),
    'Torpedo boats from Le Havre':['Torpedo boats from Le Havre',battleDrive('','Destroyer',{y:1944,steam:true,length:90})]
  },
  omaha:{
    '743rd Tank Battalion':['sherman',motorOf('sherman')],'741st Tank Battalion':['sherman',motorOf('sherman')],
    'Texas and Arkansas':['texas',shipDrive({id:'texas',k:'armour',y:1914,length:175})],Destroyers:['Destroyers',battleDrive('','Destroyer',{y:1944,steam:true,length:106})]
  }
}
/** The units of a land battle that are heard at t, as {slot, id, drive, at}: tanks that roll, aircraft until their troops have landed, ships at any time. */
export const movingAt=(battle,units,t,place)=>Object.keys(fielded[battle]||{}).length?units.flatMap(unit=>{
  const found=fielded[battle][unit[2]],at=found&&place(unit,t)
  if(!at)return []
  const [id,drive]=found,slot=drive.tracks?'land':id.startsWith('air-')?'air':'sea',[first,then]=unit[3]
  if(slot==='air'&&t>=then[0])return []
  if(slot==='land'){const before=place(unit,Math.max(first[0],t-.02));if(Math.hypot(at[0]-before[0],at[1]-before[1])<.05)return []}
  return [{slot,id,drive,at}]
}):[]

const plans={I:['in line','in Reihe'],V:['V','V'],R:['radial','Stern'],F:['flat','Boxer'],H:['H','H'],W:['fan','Fächer'],X:['five blocks','fünf Blöcke'],D:['in triangles','im Dreieck']}
/** The machinery in a few words. t picks the language, number writes a number in it. */
export function driveText(m,t,number){
  if(m.drive==='motor')return [...m.engines.map(e=>`${e.count>1?e.count+' × ':''}${t(e.name[0],e.name[1]||e.name[0])}${e.plain?'':', '+(/[VH]/.test(e.form)||e.form==='W'&&e.cylinders>9?e.plan:t(`${e.cylinders} cylinder${e.cylinders>1?'s':''}${e.cylinders>1?' '+t(...plans[e.form]):''}`,`${e.cylinders} Zylinder${e.cylinders>1?' '+t(...plans[e.form]):''}`))}`+(e.diesel?', '+t('diesel','Diesel'):'')),m.electric||m.pods?t('electric drive','elektrischer Antrieb'):''].filter(Boolean).join(', ')+(m.at==='sea'?'':`, ${number(m.engines[0].litres)} ${t(m.engines[0].count>1?'litres each':'litres','Liter')}`)
  if(m.drive==='jet'&&m.at==='sea')return t(...m.name)
  if(m.drive==='jet'&&m.geared)return `${m.name[0]}, ${t('gas turbine','Gasturbine')}`
  if(m.drive==='jet')return `${m.count} × ${t(m.name[0],m.name[1]||m.name[0])}, ${m.burn==='rocket'?t('rocket engine','Raketentriebwerk'):m.burn==='pulse'?t('pulse jet','Pulsstrahltriebwerk'):m.burn==='ram'?m.count>1?t('ramjets','Staustrahltriebwerke'):t('ramjet','Staustrahltriebwerk'):m.burn==='shaft'?t(m.count>1?'gas turbines':'gas turbine',m.count>1?'Gasturbinen':'Gasturbine'):m.count>1?t('jet engines','Strahltriebwerke'):t('jet engine','Strahltriebwerk')}`
  if(m.drive==='steam')return t(...plants[m.plant])
  if(m.drive==='rail')return m.power==='electric'?t('Electric motors','Elektromotoren'):t(`Steam, ${m.twin?t('two engines with ','zwei Triebwerke mit je '):''}${m.beats} beats to a turn of the wheels`,`Dampf, ${m.twin?t('two engines with ','zwei Triebwerke mit je '):''}${m.beats} Schläge${m.twin?'n':''} je Umdrehung der Räder`)
  if(m.drive==='march')return [m.pace>=140?t('Running step','Laufschritt'):t('Marching','Marschschritt'),t(`about ${m.pace} steps a minute`,`etwa ${m.pace} Schritte in der Minute`),m.beat==='drum'?t('drum','Trommel'):m.beat?t('pipe','Flöte'):''].filter(Boolean).join(', ')
  if(m.drive==='ride')return m.shod?t('Horses at a gallop, with iron shoes','Pferde im Galopp, mit Hufeisen'):t('Horses at a gallop, without shoes','Pferde im Galopp, ohne Hufeisen')
  if(m.drive==='torpedo')return {electric:t('Electric motor under water','Elektromotor unter Wasser'),air:t('Engine driven by compressed air, under water','Druckluftmaschine unter Wasser'),steam:t('Engine driven by heated gas, under water','Maschine mit erhitztem Gas, unter Wasser')}[m.power]
  if(m.drive==='event')return {bomb:t('Heard from about 260 m aside','Zu hören aus etwa 260 m Abstand'),atom:t('Heard from afar','Zu hören aus der Ferne'),mine:t('Heard close by','Zu hören aus der Nähe'),shot:t('Heard near the goal','Zu hören nahe dem Ziel'),shell:t('Heard near the goal','Zu hören nahe dem Ziel'),rocket:t('Heard near the start','Zu hören nahe dem Start'),buzz:t('The engine falls silent before the dive','Der Antrieb verstummt vor dem Sturz'),late:t('Faster than sound: it strikes before it is heard','Schneller als der Schall: erst der Einschlag, dann das Geräusch')}[m.kind]
  return m.drive==='oars'?t('Oars','Ruder')+({pipe:t(', a piper gives the beat',', ein Flötenspieler gibt den Takt'),whistle:t(', a whistle gives the beat',', eine Pfeife gibt den Takt'),drum:t(', a drum gives the beat',', eine Trommel gibt den Takt')}[m.beat]||''):m.drive==='sail'?t('Wind in sails and ropes','Wind in Segeln und Tauwerk'):m.drive==='glide'?t('Wind on cloth, no engine','Wind am Tuch, kein Motor'):m.hand?t('Screw turned by hand, water along the hull','Schraube von Hand gedreht, Wasser am Rumpf'):m.deep?t('Electric motors under water','Elektromotoren unter Wasser'):t('Water along the hull','Wasser am Rumpf')
}
export const known={engines,tanks,planes,airships,cars,trains}
