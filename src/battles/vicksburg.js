import {civilWar,U,C,brigade,division,infantry,artillery,leaders,parks} from './civilWar.js'
export default civilWar({
  id:'vicksburg',title:['Siege of Vicksburg','Belagerung von Vicksburg'],commands:['Grant','Pemberton'],
  map:1879,plan:{height:1025,troops:true,alt:['Map of the siege by army engineers, with the works of both sides','Karte der Belagerung von Ingenieuren der Armee, mit den Werken beider Seiten']},grid:{nx:280,ny:239,width:7806,depth:6668,gain:4},
  phases:[
    ['18 May~18. Mai'.split('~'),['Into the fortress','In die Festung'],['Grant has crossed the Mississippi below the town and won five battles in 17 days. Pemberton’s beaten army streams into the lines. Sherman takes the hills in the north and opens a way for supplies to the Yazoo.','Grant ist unterhalb der Stadt über den Mississippi gegangen und hat in 17 Tagen fünf Gefechte gewonnen. Pembertons geschlagene Armee strömt in die Linien. Sherman nimmt die Höhen im Norden und öffnet einen Nachschubweg zum Yazoo.']],
    ['19 May~19. Mai'.split('~'),['First assault','Erster Sturm'],['Grant hopes to catch the garrison while it is still shaken. Blair’s division attacks the Stockade Redan and is stopped in the ditch. 942 men fall.','Grant hofft, die noch erschütterte Besatzung zu überraschen. Blairs Division greift die Stockade Redan an und bleibt im Graben liegen. 942 Mann fallen aus.']],
    ['22 May, 10:00~22. Mai, 10:00'.split('~'),['Three corps attack together','Drei Korps greifen zugleich an'],['The generals have set their watches by each other, one of the first times in war. After a bombardment all three corps climb out at ten o’clock. 150 volunteers carry planks and ladders in front of Sherman’s men.','Die Generäle haben ihre Uhren aufeinander gestellt, eines der ersten Male im Krieg. Nach einer Beschießung gehen alle drei Korps um zehn Uhr vor. 150 Freiwillige tragen Bretter und Leitern vor Shermans Männern her.']],
    ['22 May, 15:00~22. Mai, 15:00'.split('~'),['A flag in the Railroad Redoubt','Eine Fahne im Railroad Redoubt'],['A few men from Iowa get into the Railroad Redoubt. McClernand reports two forts taken and Grant renews the attacks for him. They fail. The day costs about 3,200 men.','Einige Männer aus Iowa dringen in den Railroad Redoubt ein. McClernand meldet zwei eroberte Forts, und Grant lässt seinetwegen noch einmal angreifen. Umsonst. Der Tag kostet rund 3.200 Mann.']],
    ['25 May~25. Mai'.split('~'),['Spades','Spaten'],['A truce for a few hours lets both sides bury the dead. Grant decides on a siege. Trenches begin to creep towards the works while gunboats and mortar boats shell the town.','Ein Waffenstillstand von wenigen Stunden erlaubt beiden Seiten, die Toten zu begraben. Grant entscheidet sich für die Belagerung. Laufgräben schieben sich an die Werke heran, Kanonen- und Mörserboote beschießen die Stadt.']],
    ['11 June~11. Juni'.split('~'),['The ring closes','Der Ring schließt sich'],['Lauman and Herron close the gap in the south. Reinforcements raise Grant’s army to about 75,000. Sherman later turns half of them eastward against Johnston, who never attacks.','Lauman und Herron schließen die Lücke im Süden. Verstärkungen bringen Grants Armee auf rund 75.000 Mann. Sherman wendet später die Hälfte davon nach Osten gegen Johnston, der nie angreift.']],
    ['20 June~20. Juni'.split('~'),['Life in caves','Leben in Höhlen'],['Townspeople live in caves dug into the yellow hills. Rations have shrunk to a quarter, with bread made of peas. Mules and, it is said, rats are eaten.','Die Einwohner leben in Höhlen, die sie in die gelben Hügel gegraben haben. Die Ration ist auf ein Viertel geschrumpft, Brot wird aus Erbsen gebacken. Man isst Maultiere und, wie es heißt, Ratten.']],
    ['25 June~25. Juni'.split('~'),['The mine','Die Mine'],['Logan’s men fire 2,200 pounds of powder under the 3rd Louisiana Redan. For twenty hours regiments take turns in the crater, with hand grenades rolling down on them. No one gets through.','Logans Männer zünden 2.200 Pfund Pulver unter der Schanze des 3. Louisiana-Regiments. Zwanzig Stunden lang lösen sich Regimenter im Krater ab, während Handgranaten auf sie herabrollen. Niemand kommt durch.']],
    ['1 July~1. Juli'.split('~'),['A second mine','Eine zweite Mine'],['Another charge wrecks what is left of the redan and no assault follows. The trenches are now only metres from the works. Grant plans a last storm for 6 July.','Eine zweite Ladung zerstört den Rest der Schanze, ein Sturm folgt nicht. Die Gräben liegen nun nur noch Meter vor den Werken. Grant plant den letzten Sturm für den 6. Juli.']],
    ['3 July~3. Juli'.split('~'),['Two men under an oak','Zwei Männer unter einer Eiche'],['White flags go up. Grant and Pemberton, who served together in Mexico, talk between the lines near the Jackson road. Grant offers to let the garrison go home on parole.','Weiße Fahnen erscheinen. Grant und Pemberton, die in Mexiko zusammen gedient haben, sprechen zwischen den Linien an der Straße nach Jackson. Grant bietet an, die Besatzung auf Ehrenwort nach Hause zu lassen.']],
    ['4 July~4. Juli'.split('~'),['Surrender','Übergabe'],['29,491 men lay down their arms on Independence Day, one day after Gettysburg. Logan’s division marches in and raises its flag on the courthouse.','29.491 Mann strecken am Unabhängigkeitstag die Waffen, einen Tag nach Gettysburg. Logans Division marschiert ein und hisst ihre Fahne auf dem Gerichtsgebäude.']],
    ['9 July~9. Juli'.split('~'),['The river is free','Der Fluss ist frei'],['Port Hudson gives up too. The Mississippi is Union from end to end and the Confederacy is cut in two. Sherman is already marching against Johnston at Jackson.','Auch Port Hudson ergibt sich. Der Mississippi gehört auf ganzer Länge der Union, die Konföderation ist in zwei Teile geschnitten. Sherman marschiert bereits gegen Johnston bei Jackson.']]
  ],
  units:[
    infantry(U,[
      ['STE',division('Steele'),'Gen Sherman · Gen Steele','0 1150 60, .7 800 50, 2 820 56, 3 960 70, 4 810 60, 10 800 60, 11 1190 200'],
      ['BLA',division('Blair'),'Gen Sherman · Gen Blair','0 1160 100, .7 1050 110, 1.2 1024 128, 1.7 1050 110, 2.1 1022 130, 2.6 1046 114, 4 1040 120, 8 1024 130, 10 1040 120, 11 1190 220'],
      ['TUT',division('Tuttle'),'Gen Sherman · Gen Tuttle','0 1190 110, 1 1100 150, 3 1050 150, 5 1080 160, 6 1190 150, 11 1194 180'],
      ['RAN',brigade('Ransom'),'Gen McPherson · Gen Ransom','.4 1190 220, 1 1040 220, 2.1 1014 220, 2.6 1036 222, 8 1014 226, 10 1030 226, 10.6 700 180, 11 700 180'],
      ['LOG',division('Logan'),'Gen McPherson · Gen Logan','.4 1190 300, 1 1080 330, 2.1 1024 340, 2.6 1056 330, 6 1040 330, 7 1020 332, 9.6 1030 330, 10.2 700 350, 10.6 540 430, 11 540 430'],
      ['QUI',division('Quinby'),'Gen McPherson · Gen Quinby','.5 1190 430, 1.2 1050 440, 2.1 970 440, 2.6 1020 440, 3 990 500, 3.6 1030 450, 8 990 450, 11 1030 450'],
      ['SMI',division('A. J. Smith'),'Gen McClernand · Gen A. J. Smith','.5 1190 560, 1.2 1010 550, 2.1 940 552, 3.2 936 556, 3.8 980 556, 8 946 554, 11 990 560'],
      ['CAR',division('Carr'),'Gen McClernand · Gen Carr','.5 1180 640, 1.2 980 640, 2.1 894 618, 3.3 894 618, 3.8 960 640, 8 910 630, 11 960 650'],
      ['OST',division('Osterhaus'),'Gen McClernand · Gen Osterhaus','.6 1160 720, 1.3 920 720, 2.1 834 724, 2.8 880 720, 8 824 722, 11 880 730'],
      ['HOV',division('Hovey'),'Gen McClernand · Gen Hovey','.8 1120 800, 1.5 880 820, 4 820 800, 8 780 760, 11 840 820'],
      ['LAU',division('Lauman'),'Gen Lauman','3.4 1020 990, 4.4 720 930, 8 650 860, 11 660 900'],
      ['HER',division('Herron'),'Gen Herron','4.6 660 1010, 5 420 1010, 8 400 990, 11 380 1000'],
      ['PAR',['IX Corps (Parke)','IX. Korps (Parke)'],'Gen Parke','5.2 1080 20, 6 1190 60, 11 1194 90']
    ]),
    artillery(U,[
      ['BAT',['Siege batteries','Belagerungsbatterien'],'Capt Comstock','4 1060 300, 11 1060 300'],
      ['POR',['Porter’s gunboats','Porters Kanonenboote'],'Admiral Porter','0 40 960, 2 230 720, 3 60 940, 4 200 760, 9.6 150 830, 10.4 400 540, 11 400 540'],
      ['MOR',['Mortar boats','Mörserboote'],'Admiral Porter','0 60 420, 9.8 60 420, 11 200 180']
    ]),
    infantry(C,[
      ['VAU',brigade('Vaughn'),'Gen M. L. Smith · Gen Vaughn','0 900 40, .6 680 126, 9.8 680 126, 10.4 600 240, 11 660 330'],
      ['BAL',brigade('Baldwin'),'Gen M. L. Smith · Gen Baldwin','0 960 40, .6 830 104, 9.8 830 104, 10.4 740 180, 11 740 330'],
      ['SHO',brigade('Shoup'),'Gen M. L. Smith · Gen Shoup','0 1010 60, .6 950 116, 9.8 950 116, 10.4 860 200, 11 820 320',{loss:306,scope:['Loss during the siege','Verlust während der Belagerung']}],
      ['HEB',brigade('Hébert'),'Gen Forney · Gen Hébert','0 1060 280, .6 996 250, 7 992 300, 9.8 992 300, 10.4 920 320, 11 860 330',{loss:695,scope:['Loss during the siege','Verlust während der Belagerung']}],
      ['MOO',brigade('Moore'),'Gen Forney · Gen Moore','0 1020 480, .6 934 480, 9.8 934 480, 10.4 840 470, 11 820 420',{loss:425,scope:['Loss during the siege','Verlust während der Belagerung']}],
      ['LEE',brigade('S. D. Lee'),'Gen Stevenson · Gen S. D. Lee','0 960 640, .6 854 640, 9.8 854 640, 10.4 780 600, 11 760 460'],
      ['CUM',brigade('Cumming'),'Gen Stevenson · Gen Cumming','0 860 760, .6 732 764, 9.8 732 764, 10.4 680 700, 11 700 470'],
      ['REY',brigade('Reynolds'),'Gen Stevenson · Col Reynolds','0 760 860, .6 630 806, 9.8 630 806, 10.4 600 720, 11 640 480',{loss:245,scope:['Loss during the siege','Verlust während der Belagerung']}],
      ['BAR',brigade('Barton'),'Gen Stevenson · Gen Barton','0 600 940, .6 480 890, 9.8 480 890, 10.4 480 760, 11 600 500'],
      ['BOW',division('Bowen'),'Gen Bowen','0 960 560, .7 880 330, 1.2 960 180, 1.7 900 300, 2.1 970 170, 3 890 560, 3.6 890 340, 7 976 326, 7.8 900 330, 10.4 800 330, 11 780 330'],
      ['WAU',['Waul’s Texas Legion','Wauls Texas-Legion'],'Col Waul','.8 820 620, 2.8 850 620, 3.3 866 614, 4 830 630, 10.4 760 560, 11 720 460',{loss:245}]
    ]),
    artillery(C,[
      ['RIV',['River batteries','Flussbatterien'],'Col Higgins','0 510 370, 9.8 510 370, 11 540 420'],
      ['SOU',['South Fort','South Fort'],'Col Higgins','0 268 960, 9.8 268 960, 11 400 700']
    ])
  ],
  places:[[540,470,'Vicksburg'],[526,440,['Courthouse','Gerichtsgebäude']],[648,136,'Fort Hill'],[1006,134,'Stockade Redan'],[1012,336,['3rd Louisiana Redan','Schanze des 3. Louisiana']],[962,390,'Great Redoubt'],[916,552,['2nd Texas Lunette','Lünette des 2. Texas']],[886,612,'Railroad Redoubt'],[792,732,'Fort Garrott'],[692,820,'Salient Work'],[264,980,'South Fort'],[1064,306,['Shirley House','Haus Shirley']],[1040,360,['Grant meets Pemberton','Grant trifft Pemberton']],[1140,50,['Grant’s headquarters','Hauptquartier Grants']],[560,520,['Pemberton’s headquarters','Hauptquartier Pembertons']],[270,430,'De Soto'],[120,300,'Mississippi']],
  fights:[[1,1.7,1014,136,['Stockade Redan','Stockade Redan'],'BLA STE SHO BOW'],[2,2.8,1014,134,['Graveyard Road','Graveyard Road'],'BLA TUT RAN SHO BOW'],[2,3,1010,338,['Jackson Road','Straße nach Jackson'],'LOG HEB'],[2,3.6,904,590,['Texas Lunette and Railroad Redoubt','Texas-Lünette und Railroad Redoubt'],'SMI CAR QUI MOO LEE WAU BOW'],[2,2.8,814,728,['Fort Garrott','Fort Garrott'],'OST CUM'],[4,9,960,400,['The trenches','Die Laufgräben'],'LOG RAN QUI BAT HEB MOO'],[7,8,1010,336,['The crater','Der Krater'],'LOG HEB BOW']],
  barrages:[[.8,3.4,'POR',[290,940]],[2,3.4,'RIV',[240,700]],[4,9,'MOR',[520,450]],[4,9,'POR',[440,680]],[4,9,'BAT',[980,340]]],
  totals:[[['Union','Union'],['43,000 at first, about 75,000 at the end','zu Beginn 43.000, am Ende rund 75.000'],['about 4,550 in the siege, 4,100 of them in the two assaults','rund 4.550 während der Belagerung, davon 4.100 bei den beiden Stürmen']],[['Confederate','Konföderierte'],['about 31,000','rund 31.000'],['about 31,300, of whom 29,491 surrendered','rund 31.300, davon 29.491 Gefangene']]],
  notes:[['Red marks the Confederate works on the map and blue those of the Union, as army engineers surveyed them after the surrender.','Rot sind auf der Karte die konföderierten Werke, blau die der Union, wie Ingenieure der Armee sie nach der Übergabe aufgenommen haben.'],['Since 1876 the Mississippi has run in another bed, and today the town lies on a canal.','Seit 1876 fließt der Mississippi in einem anderen Bett, die Stadt liegt heute an einem Kanal.'],['Losses are given only for brigades that reported them for the siege.','Verluste stehen nur bei Brigaden, die sie für die Belagerung gemeldet haben.']],
  links:[leaders(3),parks('ms011')]
})
