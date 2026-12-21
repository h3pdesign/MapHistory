// Keep existing route and action keys relative to deployment.
const start=-2
const phases=[
  ['06:00','Morning preparations','After the wet retreat from Quatre Bras on 17 June, Wellington holds the ridge. French columns are still arriving from Genappe. The map shows the deployment area.'],
  ['09:00','Reconnaissance','French engineers examine the approaches to Hougoumont and La Haye Sainte. Bülow’s Prussians are still east of this map, marching from Wavre.'],
  ['11:00','Deployment','Wellington shelters much of his army behind the ridge. Hougoumont, La Haye Sainte and Papelotte guard the approaches. Napoleon deploys south of the valley.'],
  ['11:30','Hougoumont','Jérôme’s infantry pushes through the wood on the French left. British Guards and their allies defend the walled farm. Fighting here continues for most of the day.'],
  ['12:30','The north gate','French troops enter the courtyard before the defenders shut the gate behind them. Reille commits more men as the attack spreads around the orchard.'],
  ['13:00','Grand Battery','Guns massed east of the Brussels road bombard the ridge. The reverse slope shields many of Wellington’s men. Prussians approach from the east.'],
  ['13:30','D’Erlon advances','French I Corps crosses the valley in dense columns. The attack strikes the Allied left between La Haye Sainte and Papelotte. Picton’s infantry contests the crest.'],
  ['14:15','Heavy cavalry counterattack','The Union and Household brigades break into the French columns. Some horsemen continue downhill towards the guns, far beyond their supporting infantry.'],
  ['15:00','French counterstroke','French cavalry catches the scattered Allied horsemen. Both sides regroup. La Haye Sainte still blocks the direct approach along the Brussels road.'],
  ['16:00','Ney’s cavalry charges','French cavalry surges up the slope west of the road. Allied battalions form hollow squares. The horsemen repeatedly pass between them without breaking the line.'],
  ['16:30','Bülow enters the battle','Prussian IV Corps emerges from the woods near Frischermont and advances towards Plancenoit. Lobau turns east to protect the French right and rear.'],
  ['17:30','Pressure on two fronts','More French cavalry joins the attacks on the ridge. Bülow drives Lobau back towards Plancenoit. Napoleon sends the Young Guard to defend the village.'],
  ['18:15','La Haye Sainte falls','Short of ammunition, the King’s German Legion withdraws from the farm. French guns move close to the ridge. Plancenoit changes hands as the Prussians attack.'],
  ['19:30','The Guard advances','With Plancenoit briefly secured, Napoleon sends battalions of the Imperial Guard uphill. Zieten’s Prussians reinforce Wellington’s left around Papelotte.'],
  ['20:00','The Guard recoils','Allied infantry meets the Guard with close volleys and attacks its flank. The French assault breaks. Wellington orders a general advance.'],
  ['20:30','French retreat','Plancenoit falls to the Prussians. The French army streams south as the Allies advance. The Allied line moves down from the ridge.'],
  ['22:00','La Belle Alliance','Wellington and Blücher meet near La Belle Alliance. The Prussians take up the pursuit. Arrows mark the direction of travel south, beyond this plan.'],
  ['Night','Pursuit towards Genappe','Gneisenau directs the night pursuit along the road to Genappe. The town lies beyond the southern edge of this map. The last markers show the direction of the retreat.']
]
// Coordinates in the 1200 × 702 printed plate. Each key is a phase index.
// Intermediate keys show reversals within a phase, not measured positions.
const armies=['Anglo-Allied','French','Prussian']
const colours=['#be392b','#154e9e','#126749']
const units=[
  [0,'Infantry','Guards at Hougoumont',[[0,390,350],[1,384,365],[2,391,353],[12,391,353],[13,430,449]]],
  [0,'Infantry','King’s German Legion',[[0,542,248],[9,542,248],[10,506,185],[12,506,185],[13,553,342]]],
  [0,'Infantry','Nassau at Papelotte',[[0,758,194],[4,744,175],[6,758,194],[11,758,194],[13,710,327]]],
  [0,'Infantry','Picton’s division',[[0,628,173],[4,622,202],[5,625,177],[12,625,177],[13,657,367]]],
  [0,'Infantry','British Foot Guards',[[0,451,194],[6,451,194],[7,443,218],[11,443,218],[12,449,244],[13,516,402]],true],
  [0,'Infantry','Alten’s division',[[0,500,213],[6,500,213],[7,501,228],[10,486,200],[12,500,225],[13,554,393]],true],
  [0,'Infantry','Clinton’s division',[[0,347,195],[6,347,195],[7,385,241],[11,385,241],[12,386,279],[13,379,424]],true],
  [0,'Artillery','Allied ridge batteries',[[0,574,208],[10,574,208],[12,574,208],[13,583,311]]],
  [0,'Cavalry','Union Brigade',[[0,627,138],[4,627,138],[4.5,649,233],[5,663,309],[6,693,132],[12,693,132],[13,745,357]]],
  [0,'Cavalry','Household Brigade',[[0,513,153],[4,513,153],[5,512,314],[6,463,131],[12,463,131],[13,474,380]]],
  [1,'Infantry','Jérôme’s division',[[0,348,428],[1,353,386],[2,359,338],[3,355,374],[12,355,374],[13,339,535]]],
  [1,'Infantry','Reille’s II Corps',[[0,454,437],[2,425,379],[10,421,346],[12,421,346],[13,461,557]]],
  [1,'Artillery','Grand Battery',[[0,646,372],[3,636,328],[5,612,366],[6,636,328],[10,578,255],[12,578,255],[13,608,480]]],
  [1,'Infantry','D’Erlon · left columns',[[0,619,398],[3,619,398],[4,594,237],[5,602,307],[6,602,371],[9,580,296],[10,542,248],[12,542,248],[13,593,556]]],
  [1,'Infantry','D’Erlon · right columns',[[0,727,346],[3,727,346],[4,690,212],[5,717,279],[6,727,346],[10,706,262],[12,718,281],[13,678,460]]],
  [1,'Cavalry','French right cavalry',[[0,788,354],[5,713,332],[6,674,263],[7,763,365],[9,720,398],[12,708,400],[13,648,535]]],
  [1,'Cavalry','Milhaud’s cuirassiers',[[0,645,435],[6,617,402],[7,472,251],[7.5,484,340],[8,466,205],[8.5,494,341],[9,470,246],[10,490,399],[12,490,399],[13,512,549]]],
  [1,'Cavalry','Kellermann’s cavalry',[[0,423,478],[7,423,478],[8,403,310],[9,414,218],[10,457,374],[12,457,374],[13,398,536]]],
  [1,'Infantry','Lobau’s VI Corps',[[0,550,469],[5,667,438],[7,775,417],[8,799,433],[9,748,475],[10,678,497],[12,681,503],[13,613,600]]],
  [1,'Infantry','Young Guard',[[0,534,549],[8,534,549],[9,664,545],[10,703,530],[11,724,515],[12,708,530],[13,574,615]]],
  [1,'Infantry','Imperial Guard · assault',[[0,577,550],[9,577,550],[10,542,399],[11,498,298],[11.5,465,233],[12,483,329],[13,532,595]]],
  [2,'Infantry','Bülow’s IV Corps',[[7,1050,390],[8,852,423],[9,789,487],[10,732,507],[11,780,527],[12,753,520],[13,690,552]]],
  [2,'Artillery','Prussian batteries',[[7,1067,451],[8,902,461],[10,828,485],[13,768,546]]],
  [2,'Infantry','Pirch’s II Corps',[[9,1020,501],[11,842,565],[12,776,565],[13,657,597]]],
  [2,'Infantry','Zieten’s I Corps',[[10,1048,158],[11,829,190],[12,783,245],[13,751,413]]]
]
// Campaign complements, including parent formations. Never sum overlapping units.
// Loss arrays are killed, wounded, missing. Single totals include other categories.
const records={
  'Guards at Hougoumont':['HOU','Lt Col Macdonell · Guards detachment'],
  'King’s German Legion':['KGL','Major Baring',390,[45,129,29],'2nd Light Battalion'],
  'Nassau at Papelotte':['NAS','Prince of Saxe-Weimar'],
  'Picton’s division':['PIC','Gen Picton (initial)',7548,[363,2521,36]],
  'British Foot Guards':['FG','Gen Cooke',4416,[296,1356,5],'1st Division'],
  'Alten’s division':['ALT','Gen Alten',7473,[622,1915,506]],
  'Clinton’s division':['CLI','Gen Clinton',7534,[233,1146,120]],
  'Allied ridge batteries':['AB','Wellington · army command'],
  'Union Brigade':['UB','Gen Ponsonby (initial)',1119,[268,310,38]],
  'Household Brigade':['HB','Gen Somerset',1213,[118,281,247]],
  'Jérôme’s division':['JÉR','Prince Jérôme',7878],
  'Reille’s II Corps':['F-II','Gen Reille',22731],
  'Grand Battery':['GB','Napoleon · army command'],
  'D’Erlon · left columns':['I-L','Gen d’Erlon',19357,null,'I Corps · both wings'],
  'D’Erlon · right columns':['I-R','Gen d’Erlon',19357,null,'I Corps · both wings'],
  'French right cavalry':['RC','Napoleon · army command'],
  'Milhaud’s cuirassiers':['MIL','Gen Milhaud · Marshal Ney’s charges',2982,null,'IV Cavalry Corps'],
  'Kellermann’s cavalry':['KEL','Gen Kellermann · Marshal Ney’s charges',3702,null,'III Cavalry Corps'],
  'Lobau’s VI Corps':['VI','Gen Lobau',9295],
  'Young Guard':['YG','Gen Duhesme',4283,1576],
  'Imperial Guard · assault':['IG','Marshal Ney · assault'],
  'Bülow’s IV Corps':['P-IV','Gen Bülow',32000,[1154,4020,1178]],
  'Prussian batteries':['PB','Blücher · army command'],
  'Pirch’s II Corps':['P-II','Gen Pirch I',33000,[37,195,97]],
  'Zieten’s I Corps':['P-I','Gen Zieten',32500,317]
}
const places=[[390,397,'Hougoumont'],[547,276,'La Haye Sainte'],[768,164,'Papelotte'],[722,582,'Plancenoit'],[553,420,'La Belle Alliance'],[552,110,'Mont-Saint-Jean']]
// Phase intervals describe sectors of engagement, not individual volleys.
const clashes=[
  [1,12.25,382,378,'Hougoumont'],[2,2.7,384,333,'North gate'],
  [3.8,5.5,643,219,'Allied left'],[4.6,6.2,681,294,'Cavalry counterattack'],
  [6.85,9.7,452,245,'Cavalry against squares'],[8,9.3,794,459,'Eastern flank'],
  [9,12.95,725,547,'Plancenoit'],[9.2,10.4,522,249,'La Haye Sainte'],
  [11,12.4,762,217,'Papelotte'],[11.2,12.25,467,223,'Guard repulsed']
]
// Participating formations in each illustrated sector, with staggered arrivals.
const sectors={
  'Hougoumont':['Guards at Hougoumont','Jérôme’s division','Reille’s II Corps'],
  'North gate':['Guards at Hougoumont','Jérôme’s division'],
  'Allied left':['Picton’s division','Nassau at Papelotte','D’Erlon · left columns','D’Erlon · right columns'],
  'Cavalry counterattack':['Union Brigade','Household Brigade','D’Erlon · left columns','D’Erlon · right columns','French right cavalry'],
  'Cavalry against squares':['British Foot Guards','Alten’s division','Clinton’s division','Milhaud’s cuirassiers','Kellermann’s cavalry'],
  'Eastern flank':['Lobau’s VI Corps','Bülow’s IV Corps'],
  'Plancenoit':['Young Guard','Lobau’s VI Corps','Bülow’s IV Corps','Pirch’s II Corps'],
  'La Haye Sainte':['King’s German Legion','D’Erlon · left columns'],
  'Papelotte':['Nassau at Papelotte','Zieten’s I Corps','D’Erlon · right columns'],
  'Guard repulsed':['British Foot Guards','Alten’s division','Clinton’s division','Imperial Guard · assault']
}
const joins={'Reille’s II Corps':2,'French right cavalry':5,'Kellermann’s cavalry':8,'Pirch’s II Corps':11.8}
const barrages=[
  [3,4.2,'Grand Battery',[602,192]],
  [3.6,5,'Allied ridge batteries',[644,303]],[6.4,9.6,'Allied ridge batteries',[486,327]],
  [7.6,9.5,'Prussian batteries',[763,430]],[9.5,12.6,'Prussian batteries',[714,510]],
  [10,11.9,'Grand Battery',[525,177]],[11,12.2,'Allied ridge batteries',[484,290]]
].map(([from,to,name,target])=>[from,to,units.find(u=>u[2]===name),target])

export {start,phases,armies,colours,units,records,places,clashes,sectors,joins,barrages}
