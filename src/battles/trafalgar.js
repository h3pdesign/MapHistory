import {seaBattle} from './build.js'

// Ships: code | fleet | kind | name | commander | guns | killed | wounded | loss as text | masts lost | flag struck | look | fate.
// Masts: b bowsprit, f fore, m main, z mizen, with t for the topmast only, then the phase. Fates are listed below.
// Path: phase x y heading, on the printed plan 1,200 units wide. Heading in degrees from north; without one it stays.
const ships=`
VIC|0|100|HMS Victory|Capt Hardy · Vice-Admiral Nelson|100|57|102||zt6.9||chequer|home
4 815 295 105; 5 850 305 105; 6 905 322 103; 7 984 333 95; 7.25 1001 334 95; 7.5 1001 338 75; 9.4 1019 345 75; 10 1006 352 60; 11 1002 350 50; 12 1000 352 280
TEM|0|98|HMS Temeraire|Capt Harvey|98|47|76||mt8.3||chequer|home
4 840 275 105; 5 846 291 108; 6 886 312 106; 7 962 345 105; 7.5 996 364 95; 8.2 1012 356 72; 9.3 1022 360 90; 10 1030 368 170; 12 1034 378 185
NEB|0|98|HMS Neptune|Capt Fremantle|98|10|34||||chequer|home
4 785 270 100; 5 812 280 100; 6 852 300 100; 7 918 324 98; 8 975 318 90; 8.5 1003 309 80; 9 1013 272 10; 10 1016 268 350; 11 1000 232 300; 12 985 262 270
LEV|0|74|HMS Leviathan|Capt Bayntun|74|4|22||||chequer|home
4 730 273 98; 5 757 281 98; 6 800 296 98; 7 865 315 98; 8 938 322 95; 8.7 1003 311 75; 9.2 1026 285 25; 9.7 1026 245 0; 10 1018 226 350; 11 1016 224 350; 12 1022 226 330
CON|0|74|HMS Conqueror|Capt Pellew|74|3|9||||chequer|home
4 706 287 97; 5 732 293 97; 6 775 304 97; 7 836 318 97; 8 906 330 95; 8.8 1004 314 70; 9.2 1015 300 15; 10 1022 288 350; 11 976 272 290; 12 960 285 270
BRI|0|100|HMS Britannia|Capt Bullen · Rear-Admiral Northesk|100|10|42||||chequer|home
4 427 208 100; 5 470 220 100; 6 548 243 100; 7 636 268 99; 8 735 290 95; 9 850 296 88; 10 955 268 75; 11 1038 246 70; 12 1050 262 180
AJA|0|74|HMS Ajax|Lieut Pilfold|74|2|9||||chequer|home
4 693 261 98; 5 710 268 98; 6 745 283 98; 7 800 300 98; 8 866 306 90; 9 925 280 70; 10 962 225 40; 11 978 205 30; 12 985 210 270
AGA|0|64|HMS Agamemnon|Capt Berry|64|2|7||||chequer|home
4 606 237 98; 5 632 248 98; 6 680 266 98; 7 742 284 98; 8 816 296 90; 9 888 264 70; 10 945 200 50; 11 965 185 60; 12 962 200 250
ORI|0|74|HMS Orion|Capt Codrington|74|1|23||||chequer|home
4 650 247 98; 5 672 258 98; 6 714 278 98; 7 770 304 105; 8 836 340 125; 9 926 470 140; 9.7 984 560 95; 10 990 540 10; 10.5 968 400 345; 11 996 246 10; 12 1002 250 300
MIN|0|74|HMS Minotaur|Capt Mansfield|74|3|22||||chequer|home
4 563 244 97; 5 590 250 97; 6 640 262 97; 7 698 276 97; 8 768 288 95; 9 836 294 95; 10 880 300 100; 10.7 908 318 60; 11 920 322 30; 12 932 345 0
SPA|0|74|HMS Spartiate|Capt Laforey|74|3|20||||chequer|home
4 523 223 97; 5 550 232 97; 6 600 246 97; 7 660 262 97; 8 730 276 95; 9 800 284 95; 10 858 288 100; 10.7 916 344 60; 11 938 338 10; 12 952 352 350
AFR|0|64|HMS Africa|Capt Digby|64|18|44||||chequer|home
4 726 56 90; 5 770 66 100; 6 832 98 125; 7 902 185 140; 8 958 240 120; 9 986 232 60; 10 993 222 30; 11 994 230 0; 12 990 238 290
ROY|0|100|HMS Royal Sovereign|Capt Rotheram · Vice-Admiral Collingwood|100|47|94||z7.4 m9.2||chequer|home
4 885 438 100; 5 995 461 95; 5.4 1010 448 20; 9.5 1015 428 15; 10 1024 440 40; 12 1012 446 290
BEL|0|74|HMS Belleisle|Capt Hargood|74|33|93||z7.3 m8.2 f9 b9||chequer|home
4 819 432 97; 5 915 446 97; 5.6 988 456 100; 6 1014 462 110; 7 1032 470 135; 8 1040 478 160; 9 1046 484 170; 12 1062 492 190
MAR|0|74|HMS Mars|Capt Duff|74|29|69||||chequer|home
4 767 430 97; 5 868 450 100; 6 962 486 105; 6.5 984 496 120; 7 990 502 215; 8 996 500 190; 9 1004 504 160; 12 1018 512 200
TON|0|80|HMS Tonnant|Capt Tyler|80|26|50||ft7.6 mt8 zt8.3||chequer|home
4 708 428 97; 5 808 452 100; 6 935 504 108; 6.5 992 517 95; 7 1004 524 40; 9 1012 524 30; 12 1024 528 60
BLP|0|74|HMS Bellerophon|Capt Cooke|74|27|123||mt7.1 zt7.2||chequer|home
4 652 427 97; 5 748 452 102; 6 878 512 110; 6.7 988 543 95; 7 1004 548 45; 8.5 1010 547 40; 9 1012 546 45; 12 1026 552 90
COL|0|74|HMS Colossus|Capt Morris|74|40|160||||chequer|home
4 595 434 97; 5 690 458 103; 6 808 518 112; 7 945 592 108; 7.5 992 610 85; 8 1008 608 20; 9 1012 600 5; 10 1016 598 20; 12 1034 594 80
ACB|0|74|HMS Achille|Capt King|74|13|59||||chequer|home
4 545 435 97; 5 640 462 105; 6 752 526 115; 7 895 620 112; 8 1000 664 100; 9 1026 676 110; 10 1016 694 200; 11 1016 700 200; 12 1022 706 220
DRE|0|98|HMS Dreadnought|Capt Conn|98|7|26||||chequer|home
4 237 366 105; 5 325 402 112; 6 440 474 118; 7 580 560 118; 8 742 646 112; 9 902 684 90; 9.35 902 688 40; 9.7 908 708 150; 10 936 742 70; 11 985 722 50; 12 1000 716 300
POL|0|64|HMS Polyphemus|Capt Redmill|64|2|4||||chequer|home
4 495 437 97; 5 586 462 103; 6 694 520 110; 7 832 574 105; 8 962 556 85; 9 1028 510 70; 10 1050 500 80; 11 1050 540 200; 12 1040 560 260
REV|0|74|HMS Revenge|Capt Moorsom|74|28|51||||chequer|home
4 436 434 97; 5 535 476 113; 6 658 564 122; 7 808 664 115; 8 958 704 95; 9 968 706 20; 12 985 700 300
SWB|0|74|HMS Swiftsure|Capt Rutherfurd|74|9|8||||chequer|home
4 371 432 97; 5 460 462 108; 6 562 515 113; 7 682 562 110; 8 806 580 98; 9 934 552 80; 10 1050 508 95; 11 1040 640 190; 12 1032 660 200
DFI|0|74|HMS Defiance|Capt Durham|74|17|53||||chequer|home
4 317 427 100; 5 412 464 113; 6 526 540 120; 7 660 628 117; 8 800 680 108; 9 918 660 80; 10 1000 642 95; 10.6 1008 648 110; 12 1016 662 180
THU|0|74|HMS Thunderer|Lieut Stockham|74|4|12||||chequer|home
4 240 415 104; 5 326 452 115; 6 434 530 122; 7 564 622 120; 8 700 700 112; 9 832 750 105; 10 930 776 100; 10.5 962 770 40; 11 975 752 40; 12 985 750 300
DFC|0|74|HMS Defence|Capt Hope|74|7|29||||chequer|home
4 211 391 104; 5 290 430 113; 6 392 504 120; 7 520 595 118; 8 654 672 112; 9 790 716 102; 10 914 722 90; 10.4 926 726 20; 12 942 742 0
PRN|0|98|HMS Prince|Capt Grindall|98|0|0||||chequer|home
4 284 393 105; 5 350 424 112; 6 442 486 118; 7 552 572 118; 8 676 648 112; 9 800 702 105; 10 920 752 95; 10.5 985 690 55; 11 1034 652 60; 12 1022 634 330
EUR|0|frigate|HMS Euryalus|Capt Blackwood|36||||||black|home
4 442 238 98; 6 560 300 98; 7 660 330 98; 8 780 350 98; 9 860 390 100; 10 920 420 100; 11 982 446 90; 12 1000 440 280
NAI|0|frigate|HMS Naiad|Capt Dundas|38||||||black|home
4 314 194 98; 6 440 280 105; 8 640 370 100; 10 840 440 95; 12 1040 476 90
PHO|0|frigate|HMS Phoebe|Capt Capel|36||||||black|home
4 301 174 98; 6 430 232 100; 8 640 318 100; 10 830 380 100; 12 950 396 95
SIR|0|frigate|HMS Sirius|Capt Prowse|36||||||black|home
4 259 152 98; 6 380 196 98; 8 580 240 98; 10 790 238 90; 12 905 258 95
PIC|0|schooner|HMS Pickle|Lieut Lapenotiere|8||||||black|home
4 229 133 98; 6 340 260 105; 8 560 420 105; 10 830 570 100; 11 1010 660 95; 11.8 1040 628 60; 12 1040 624 60
ENT|0|schooner|HMS Entreprenante|Lieut Young|12||||||black|home
4 289 139 98; 6 380 300 110; 8 600 470 108; 10 860 600 95; 11 1020 670 80; 11.8 1052 654 0; 12 1054 654 0
NEO|2|80|Neptuno|Commodore Valdés|80|42|47||m11 z11 f11.2|11.3|yellow2|neptuno
4 870 95 0; 6 866 70 0; 8 862 46 0; 8.7 858 38 0; 9.3 846 40 270; 9.7 838 60 200; 10 844 96 185; 10.5 878 220 165; 11 928 324 175; 12 942 340 160
SCI|1|74|Scipion|Capt Berrenger|74|17|19||||yellow1|strachan
4 901 114 0; 6 897 88 0; 8 893 64 0; 8.7 889 56 0; 9.3 874 60 270; 10 866 122 188; 11 876 390 186; 12 822 690 200
INT|1|74|Intrépide|Commodore Infernet|74|||306|z10.5 m10.7 f11|11.1|red1|burnt
4 925 134 0; 6 922 108 0; 8 918 84 0; 8.7 920 78 0; 9.3 936 82 100; 10 984 172 150; 10.5 1000 220 170; 11 1002 232 170; 12 1008 240 160
FOR|1|80|Formidable|Capt Letellier · Rear-Admiral Dumanoir|80|||65|||yellow2|strachan
4 949 157 0; 6 946 130 0; 8 941 106 0; 8.7 937 98 0; 9.3 912 102 270; 10 896 196 188; 11 894 520 186; 12 846 802 198
RAY|2|100|Rayo|Commodore Macdonell|100|4|14||||yellow2|rayo
4 986 145 0; 6 984 118 0; 8 982 96 0; 9 996 94 90; 10 1060 170 145; 11 1112 300 160; 12 1138 372 60
DUG|1|74|Duguay-Trouin|Capt Touffet|74|||35|||yellow1|strachan
4 965 184 0; 6 961 158 0; 8 957 134 0; 8.7 953 126 0; 9.3 922 128 270; 10 890 170 188; 11 890 476 186; 12 838 764 199
MON|1|74|Mont-Blanc|Commodore Lavillegris|74||||||black|strachan
4 984 216 0; 6 980 190 0; 8 974 166 0; 8.7 969 158 0; 9.3 926 152 270; 10 880 146 190; 11 884 432 186; 12 830 727 200
ASI|2|74|San Francisco de Asís|Capt Flores|74|5|12||||yellow1|asis
4 966 249 0; 6 962 224 0; 8 964 196 0; 9 988 176 80; 10 1044 208 135; 11 1102 372 160; 12 1130 424 30
AGU|2|74|San Agustín|Capt Cagigal|74|180|200||z9.9|10.3|red1|burnt
4 1005 253 0; 6 1003 228 0; 8 1003 204 0; 9 1008 204 100; 9.7 1012 222 170; 10 1010 228 170; 12 1016 236 165
HER|1|74|Héros|Commander Poulain|74||||||red1|cadiz
4 944 274 0; 6 950 248 0; 8 974 220 10; 9 1012 226 80; 10 1062 262 140; 11 1096 420 160; 12 1112 452 25
TRI|2|136|Santísima Trinidad|Commodore Uriarte · Rear-Admiral Cisneros|136|205|108||z8.7 m8.8 f9.3|11.6|trinidad|trinidad
4 981 301 0; 6 984 288 0; 7 988 280 0; 8 994 270 0; 9 1002 262 10; 10 1008 258 25; 12 1024 258 60
BUC|1|80|Bucentaure|Capt Magendie · Vice-Admiral Villeneuve|80|||450|m8.8 z8.6 f9.1|9.4|yellow2|bucentaure
4 999 325 0; 6 1000 322 0; 7 1001 318 0; 7.4 1001 315 0; 8 1003 306 0; 9 1006 292 15; 10 1012 292 40; 12 1026 296 70
NEF|1|80|Neptune|Commodore Maistral|84||||||yellow2|cadiz
4 1051 337 0; 6 1040 336 345; 7 1022 344 350; 8 1036 362 15; 8.6 1056 392 120; 9.3 1066 500 180; 9.8 1062 590 188; 10.3 1034 690 200; 10.6 1000 742 270; 11 1052 700 40; 12 1104 548 25
RED|1|74|Redoutable|Capt Lucas|74|300|222||m9.1 z9.1|9.15|yellow1|redoutable
4 977 380 0; 5 982 369 5; 6 990 354 8; 7 999 343 12; 7.5 1003 343 60; 8 1008 346 72; 9.3 1020 350 76; 10 1030 362 165; 12 1038 372 180
LEA|2|64|San Leandro|Capt Quevedo|64|8|22||||yellow1|cadiz
4 1079 367 0; 5 1060 378 215; 6 1050 410 185; 7 1072 452 165; 8 1096 516 170; 9 1094 580 180; 10 1084 640 190; 11 1080 600 25; 12 1124 512 25
JUS|2|74|San Justo|Capt Gastón|74|0|7||||red1|cadiz
4 1067 399 0; 5 1046 408 315; 6 1036 426 340; 7 1062 430 140; 8 1090 490 165; 9 1106 560 180; 10 1100 620 190; 11 1096 570 25; 12 1140 484 25
IND|1|80|Indomptable|Commodore Hubert|80||||||yellow2|indomptable
4 1049 424 0; 5 1036 436 330; 5.6 1038 446 60; 6 1050 456 130; 7 1078 508 155; 8 1084 580 180; 9 1062 660 210; 10 1066 700 200; 11 1076 668 30; 12 1120 574 25
ANA|2|112|Santa Ana|Capt Gardoqui · Vice-Admiral Álava|112|97|141||z8 m8.6 f8.9|9|spanish3|santaana
4 1002 441 0; 5 1002 437 0; 7 1003 430 5; 9 1008 424 12; 10 1014 424 25; 12 1028 422 60
FOU|1|74|Fougueux|Capt Baudoin|74|||three quarters of the fighting men~drei Viertel der Kämpfenden|z7.8 m8.9|8.95|red1|fougueux
4 982 482 0; 5 990 473 12; 5.5 998 466 30; 6 1010 474 60; 6.6 1026 482 40; 7 1034 474 340; 7.4 1030 444 345; 8 1026 396 345; 8.6 1020 368 20; 9.3 1024 366 90; 10 1034 374 170; 12 1040 384 180
MOA|2|74|Monarca|Capt Argumosa|74|100|150|||8.6|yellow1|monarca
4 1007 502 0; 5 1005 498 0; 6 1003 508 350; 7 999 536 0; 8 1000 542 10; 12 1016 540 60
PLU|1|74|Pluton|Commodore Cosmao|74|||280|||red1|cadiz
4 965 529 0; 5 968 521 0; 6 976 508 10; 7 984 510 40; 8 1002 518 125; 9 1040 570 150; 10 1034 650 190; 10.5 1018 720 220; 11 1048 716 50; 12 1112 596 25
ALG|1|74|Algésiras|Commander Letourneur · Rear-Admiral Magon|74|||216 to 340~216 bis 340|f8 m8.7 z8.8|9|yellow2|algesiras
4 1018 548 0; 5 1015 540 0; 6 1012 532 345; 6.7 1010 528 330; 9 1016 526 330; 9.6 1021 523 340; 10 1030 519 0; 12 1040 516 50
AIG|1|74|Aigle|Capt Gourrège|74|||270|z9.6 m10.2 f10.4|10.5|yellow1|aigle
4 965 590 0; 5 970 578 5; 6 990 562 20; 7 1008 550 40; 8.4 1014 552 60; 9 1016 580 140; 10 1004 646 100; 12 1022 654 120
BAH|2|74|Bahama|Commodore Alcalá Galiano|74|75|67|||9.95|yellow2|gibraltar
4 1031 590 0; 6 1024 582 0; 8 1022 584 0; 10 1026 586 15; 12 1042 582 60
SWF|1|74|Swiftsure|Capt L’Hôpitalier-Villemadrin|74|||260 to 300~260 bis 300||10|yellow1|gibraltar
4 987 608 0; 6 990 594 0; 7 996 584 0; 8 1000 588 0; 9 1002 584 0; 10 1002 602 10; 12 1024 604 60
ARG|1|74|Argonaute|Capt Epron|74|||190|||black|cadiz
4 931 638 0; 5 940 632 10; 6 964 620 20; 7 990 612 20; 7.5 998 612 40; 8 1018 620 95; 9 1052 632 90; 10 1066 594 20; 11 1112 520 25; 12 1150 432 25
MTZ|2|74|Montañés|Capt Alcedo|74|||49|||yellow1|cadiz
4 1011 660 0; 6 1009 646 0; 7 1010 636 0; 7.8 1016 644 40; 9 1056 650 70; 10 1082 598 20; 11 1120 480 25; 12 1156 392 25
JUA|2|74|San Juan Nepomuceno|Commodore Churruca|74|100|150||f8.7 z9.1|9.35|red1|gibraltar
4 890 687 0; 6 898 672 5; 8 910 666 10; 9 918 682 20; 12 940 682 60
BER|1|74|Berwick|Capt Filhol-Camas|74|||||10.7|yellow2|berwick
4 954 687 0; 6 962 674 5; 8 982 682 20; 9 1000 692 20; 10 1010 688 20; 12 1026 692 60
ILD|2|74|San Ildefonso|Commodore Vargas|74|34|126|||10.9|yellow1|gibraltar
4 915 728 0; 6 919 716 0; 8 924 710 10; 9 924 716 10; 10 922 716 20; 12 936 730 60
ARA|2|80|Argonauta|Commodore Pareja|80|100|200|||10.35|red1|scuttled
4 987 734 0; 6 990 716 0; 7 998 694 10; 8 1012 670 20; 9 1036 674 80; 10 1046 668 100; 12 1060 678 110
ACF|1|74|Achille|Capt Deniéport|74|||480 with the drowned~480 mit den Ertrunkenen|z9.2 m10 f10.95||red1|achille
4 880 772 0; 5 890 758 10; 6 920 724 30; 7 990 654 45; 7.5 1050 590 20; 8 1062 500 345; 9 1058 494 345; 10 1062 512 120; 10.5 1058 580 190; 11 1046 640 190; 12 1040 646 170
PRI|2|112|Príncipe de Asturias|Rear-Admiral Escaño · Admiral Gravina|112|52|110||||spanish3|cadiz
4 917 795 0; 6 922 776 0; 7 928 762 5; 8 938 744 10; 9 950 736 15; 10 966 742 30; 10.6 992 734 55; 11 1058 742 50; 12 1100 620 25
COR|1|frigate|Cornélie||40||||||black|cadiz
4 1101 128 0; 8 1096 100 0; 10 1112 200 150; 12 1156 330 30
FUR|1|brig|Furet||18||||||black|cadiz
4 1104 266 0; 8 1112 250 0; 10 1130 300 150; 12 1164 360 30
HOR|1|frigate|Hortense||40||||||black|cadiz
4 1131 266 0; 8 1130 262 0; 10 1140 340 160; 12 1168 420 25
RHI|1|frigate|Rhin||40||||||black|cadiz
4 1140 440 0; 8 1132 430 0; 10 1140 520 180; 12 1172 470 25
HEM|1|frigate|Hermione||40||||||black|cadiz
4 1067 687 0; 8 1112 660 60; 10 1128 640 20; 12 1150 556 25
THE|1|frigate|Thémis||40||||||black|cadiz
4 1104 679 0; 8 1130 690 0; 10 1108 700 270; 11 1070 730 40; 12 1112 640 25
ARS|1|brig|Argus||16||||||black|cadiz
4 840 853 0; 8 880 820 20; 10 1000 830 80; 12 1130 670 25`

const fates={
  home:['Kept afloat through the storm','Übersteht den Sturm'],
  cadiz:['Escapes to Cádiz','Entkommt nach Cádiz'],
  strachan:['Escapes to the south, taken by Strachan off Cape Ortegal in November','Entkommt nach Süden, wird im November vor Kap Ortegal von Strachan genommen'],
  gibraltar:['Taken. One of only four prizes kept after the storm','Erobert. Eine von nur vier Prisen, die nach dem Sturm bleiben'],
  redoutable:['Taken. Sinks in the storm on the night of 22 October','Erobert. Sinkt im Sturm in der Nacht des 22. Oktober'],
  fougueux:['Taken. Wrecked near Torre Bermeja with nearly all on board','Erobert. Zerschellt bei Torre Bermeja mit fast allen an Bord'],
  bucentaure:['Taken. Won back by its crew, then wrecked on the Puercos rocks','Erobert. Von der Besatzung zurückgewonnen, dann an den Puercos-Klippen zerschellt'],
  algesiras:['Taken. Won back by its crew in the storm and brought into Cádiz','Erobert. Im Sturm von der Besatzung zurückgewonnen und nach Cádiz gebracht'],
  santaana:['Taken. Won back by Cosmao’s sortie on 23 October','Erobert. Durch Cosmaos Ausfall am 23. Oktober zurückgewonnen'],
  neptuno:['Taken. Won back on 23 October, then driven ashore','Erobert. Am 23. Oktober zurückgewonnen, dann gestrandet'],
  trinidad:['Taken. Scuttled on 24 October','Erobert. Am 24. Oktober versenkt'],
  monarca:['Taken. Lost in the storm on the night of 24 October','Erobert. Geht im Sturm in der Nacht des 24. Oktober verloren'],
  aigle:['Taken. Wrecked off Puerto de Santa María on 25 October','Erobert. Zerschellt am 25. Oktober vor Puerto de Santa María'],
  burnt:['Taken. Burnt by the British at the end of October','Erobert. Ende Oktober von den Briten verbrannt'],
  scuttled:['Taken. Scuttled at the end of October','Erobert. Ende Oktober versenkt'],
  berwick:['Taken. Wrecked off Sanlúcar at the end of October','Erobert. Zerschellt Ende Oktober vor Sanlúcar'],
  achille:['Blows up at about 17:45','Fliegt gegen 17:45 Uhr in die Luft'],
  indomptable:['Escapes, sails again on 23 October and is wrecked off Rota','Entkommt, läuft am 23. Oktober wieder aus und zerschellt vor Rota'],
  asis:['Escapes, sails again on 23 October and is driven ashore in Cádiz Bay','Entkommt, läuft am 23. Oktober wieder aus und strandet in der Bucht von Cádiz'],
  rayo:['Escapes, sails again on 23 October, surrenders to HMS Donegal and is wrecked','Entkommt, läuft am 23. Oktober wieder aus, ergibt sich HMS Donegal und zerschellt']
}

// Before noon the plan gives no positions. The approach is laid out from the order at noon, and the storm scatters the fleets.
function course(path,{army,fate,i,end}){
  const [,x,y,h]=path[0]
  if(!army){
    const x0=18+(x-200)*.42,y0=330+(y-330)*.9
    path.unshift([0,x0,y0,15],[.7,x0+2,y0-6,15],[1.1,x0+8,y0-6,80],[3,x0+(x-x0)*.84,y+(y0-y)*.1,h])
  }else path.unshift([0,x+2,y-14,200],[2,x-2,y+8,200],[2.45,x+2,y+12,100],[2.95,x+3,y+11,0])
  const last=path.at(-1),out=['cadiz','indomptable','asis','rayo'].includes(fate),away=fate==='strachan'
  if(out)path.push([12.7,Math.min(1190,last[1]+25+i%4*6),30+i*7%90,20])
  else if(away)path.push([12.7,last[1]-60,866,205])
  else path.push([end,Math.max(150,Math.min(1080,650+(last[1]-1000)*2.6+(i*37%50))),Math.max(50,Math.min(820,430+(last[2]-430)*1.15+(i*53%60)-30)),272+i*29%40])
  if(out||away)return 12.75
}
export default seaBattle({
  course,
  id:'trafalgar',title:['Battle of Trafalgar','Schlacht von Trafalgar'],colours:['#a81f2d','#154e9e','#1f7a4d'],
  commands:['Nelson · Collingwood','Villeneuve','Gravina'],
  plan:{height:871,sheet:'RUMSEY~8~1~317653~90086503'},
  armies:[['British','Briten'],['French','Franzosen'],['Spanish','Spanier']],
  phases:[
    ['06:00',['The fleets sight each other','Die Flotten sichten sich'],['Day breaks with a light wind from the west-north-west and a heavy swell. The combined fleet steers for the Strait of Gibraltar. The British lie about 11 miles to the west, much further than the map can show.','Der Tag beginnt mit leichtem Wind aus Westnordwest und schwerer Dünung. Die verbündete Flotte steuert auf die Straße von Gibraltar zu. Die Briten stehen etwa 11 Seemeilen westlich, viel weiter, als die Karte zeigen kann.']],
    ['06:50',['Two columns','Zwei Kolonnen'],['Nelson orders his 27 ships of the line to bear up in two columns. He will lead the northern one in Victory, Collingwood the southern one in Royal Sovereign. In the light wind they make barely three knots.','Nelson lässt seine 27 Linienschiffe in zwei Kolonnen abfallen. Er führt die nördliche in der Victory, Collingwood die südliche in der Royal Sovereign. Bei dem schwachen Wind machen sie kaum drei Knoten.']],
    ['08:30',['Villeneuve turns back','Villeneuve kehrt um'],['Villeneuve orders his 33 ships of the line to turn together and steer north, to keep Cádiz open as a refuge. The turn takes until about ten and leaves the line crowded and curved.','Villeneuve lässt seine 33 Linienschiffe zugleich wenden und nach Norden steuern, um Cádiz als Zuflucht offenzuhalten. Das Manöver dauert bis gegen zehn. Die Linie ist danach gedrängt und gebogen.']],
    ['11:40',['England expects','England erwartet'],['Victory flies the signal “England expects that every man will do his duty”. Africa, separated in the night, approaches alone from the north.','Die Victory setzt das Signal „England expects that every man will do his duty“. Die Africa, in der Nacht abgekommen, nähert sich allein von Norden.']],
    ['12:00',['The first shots','Die ersten Schüsse'],['Fougueux opens fire on Royal Sovereign, far ahead of the ships behind her. This is the moment that the printed plan of 1852 shows.','Die Fougueux eröffnet das Feuer auf die Royal Sovereign, die weit vor den folgenden Schiffen segelt. Diesen Augenblick zeigt der gedruckte Plan von 1852.']],
    ['12:10',['Collingwood breaks the line','Collingwood durchbricht die Linie'],['Royal Sovereign passes astern of Santa Ana and fires a double-shotted broadside through her stern. For about a quarter of an hour she fights alone against as many as five ships.','Die Royal Sovereign läuft hinter dem Heck der Santa Ana durch und feuert ihr eine doppelt geladene Breitseite der Länge nach durchs Schiff. Etwa eine Viertelstunde kämpft sie allein gegen bis zu fünf Schiffe.']],
    ['12:30',['The rear is engulfed','Die Nachhut wird überrannt'],['Belleisle, Mars, Tonnant and Bellerophon break in one after another. Victory, still unable to reply, comes under fire from the ships around Bucentaure.','Belleisle, Mars, Tonnant und Bellerophon brechen nacheinander ein. Die Victory kann noch nicht antworten und gerät unter das Feuer der Schiffe um die Bucentaure.']],
    ['13:00',['Victory breaks through','Die Victory bricht durch'],['Victory rakes Villeneuve’s flagship Bucentaure through the stern at the closest range, then runs aboard Redoutable. The two ships lock together. The time follows Spartiate’s log; Victory’s own log says 12:04.','Die Victory feuert dem Flaggschiff Bucentaure aus nächster Nähe durch das Heck und läuft dann auf die Redoutable auf. Die beiden Schiffe verhaken sich. Die Zeit folgt dem Logbuch der Spartiate; das der Victory nennt 12:04 Uhr.']],
    ['13:25',['Nelson is hit','Nelson wird getroffen'],['A musket ball from the mizen top of Redoutable strikes Nelson on his quarterdeck. Temeraire comes up on the other side of Redoutable and fires into the men gathering to board Victory.','Eine Musketenkugel aus dem Kreuzmars der Redoutable trifft Nelson auf dem Achterdeck. Die Temeraire legt sich an die andere Seite der Redoutable und feuert in die Männer, die sich zum Entern der Victory sammeln.']],
    ['14:15',['Flags come down','Die Flaggen fallen'],['Fougueux, Santa Ana, Algésiras and Redoutable surrender within minutes. Bucentaure loses all her masts and Villeneuve gives himself up. Accounts put this between two and half past three.','Fougueux, Santa Ana, Algésiras und Redoutable ergeben sich binnen Minuten. Die Bucentaure verliert alle Masten, Villeneuve gibt sich gefangen. Die Berichte nennen dafür Zeiten zwischen zwei und halb vier.']],
    ['15:00',['The van turns','Die Vorhut wendet'],['Dumanoir’s ten ships have at last come about, some towed round by their boats. Five pass to windward. The others keep away to leeward, but Intrépide steers straight into the fight.','Dumanoirs zehn Schiffe haben endlich gewendet, manche von Booten herumgeschleppt. Fünf laufen in Luv vorbei. Die anderen halten sich in Lee, doch die Intrépide steuert mitten in den Kampf.']],
    ['16:30',['Nelson dies','Nelson stirbt'],['Nelson dies knowing that he has won. Intrépide and Neptuno fight on, almost alone, until after five. Gravina gathers eleven ships and makes for Cádiz. Achille is on fire.','Nelson stirbt im Wissen um den Sieg. Intrépide und Neptuno kämpfen fast allein bis nach fünf Uhr weiter. Gravina sammelt elf Schiffe und läuft nach Cádiz ab. Die Achille brennt.']],
    ['17:45',['Achille explodes','Die Achille explodiert'],['The French Achille blows up with many of her crew, and the battle is over. Boats from Pickle, Entreprenante and other ships pull survivors from the sea. Seventeen ships have been taken.','Die französische Achille fliegt mit vielen ihrer Männer in die Luft, die Schlacht ist zu Ende. Boote der Pickle, der Entreprenante und anderer Schiffe ziehen Überlebende aus dem Wasser. Siebzehn Schiffe sind erobert.']],
    [['22–26 Oct.','22.–26. Okt.'],['The storm','Der Sturm'],['A gale scatters the damaged ships off a lee shore. Redoutable, Fougueux and others are lost with hundreds of men, and most prizes sink, strand or are destroyed. Four remain. Positions here only suggest the scattering.','Ein Sturm zerstreut die beschädigten Schiffe vor der Küste. Redoutable, Fougueux und andere gehen mit Hunderten Menschen verloren, die meisten Prisen sinken, stranden oder werden zerstört. Vier bleiben. Die Positionen deuten die Zerstreuung hier nur an.']]
  ],
  ships,fates,
  // Ships lying alongside one another: from, to, ship, the ship it is fast to, metres to starboard and ahead, turned by.
  grapples:[[5.5,9.6,'ROY','ANA',18.5,3,0],[7.5,9.5,'VIC','RED',-17.5,-2,2],[8.1,9.4,'TEM','RED',18,9,8],[8.85,9.4,'FOU','TEM',18,2,-6],
    [6.8,9.6,'ALG','TON',27,22,-52],[6.95,8.4,'AIG','BLP',18,6,-8],[7.5,7.95,'ARG','COL',17.5,2,4],[9.3,9.6,'DRE','JUA',-17.5,2,0],
    [9.85,11.2,'LEV','AGU',-17.5,-4,176],[10.05,10.45,'DFI','AIG',-17.5,0,4]],
  // Exchanges of fire: from, to, ship, target.
  guns:`3.95 5 FOU ROY;4.4 5.2 ANA ROY;4.95 9 ROY ANA;5.3 8.8 ANA ROY;4.95 5.3 ROY FOU;5.2 6 FOU ROY;5.2 6 IND ROY;5.2 6.2 JUS ROY;5.2 6 LEA ROY
5.4 6.2 MOA BEL;5.6 6 BEL ANA;5.9 6.5 BEL IND;6 6.6 IND BEL;6.6 7.3 FOU BEL;6.6 7.3 BEL FOU;6.4 7 PLU MAR;6.5 7.2 MAR PLU;6.4 7.2 MOA MAR;7 7.4 FOU MAR
6.4 7 TON MOA;6.5 7.4 MOA TON;6.8 8.9 TON ALG;6.7 8.8 ALG TON;6.7 8.5 BLP MOA;6.9 8.4 BLP AIG;6.9 8.4 AIG BLP;6.9 7.6 SWF BLP;6.9 7.6 BAH BLP;7 8 MTZ BLP;8 9.2 TON JUA
5.4 7.6 BUC VIC;5.6 7.4 TRI VIC;5.8 7 HER VIC;6.2 7.9 RED VIC;6.2 7.8 NEF VIC;7 7.6 VIC BUC;7.2 9.1 VIC RED;7.5 9 RED VIC;7.2 7.9 VIC TRI
7.2 8.6 NEF TEM;7.4 8 RED TEM;7.6 9.1 TEM RED;8.5 8.9 TEM FOU;8.4 8.85 FOU TEM
8.4 8.8 NEB BUC;8.6 9 LEV BUC;8.7 9.4 CON BUC;7.8 9.2 BUC NEB;8.8 10.4 NEB TRI;8.6 10.2 TRI NEB;9.1 10 CON TRI
6 6.6 AFR NEO;6 6.6 NEO AFR;6.5 7 AFR SCI;6.8 7.4 AFR FOR;7.4 8 AFR HER;8 8.8 AFR TRI
7.3 9.9 COL SWF;7.4 9.8 SWF COL;7.4 8 COL ARG;7.3 8 ARG COL;8 9.9 COL BAH;7.6 9.8 BAH COL;9.7 10 ORI SWF
7.7 8.1 ACB MTZ;8.1 9.4 ACB ARA;8.1 9.3 ARA ACB;9.3 10.7 ACB BER;9.2 10.7 BER ACB
7.8 8.4 REV AIG;7.9 9.6 PRI REV;8 9.8 REV PRI;8.4 9.4 BER REV;8 9 REV ILD
7.6 9.4 ACF BEL;8.6 9.7 AIG BEL;9.2 9.9 NEF BEL;7.4 8.2 BEL ACF;9.9 10.6 SWB ACF;9.8 10.4 ACF SWB;9.7 10.2 POL ACF
8.9 9.4 DRE JUA;8.8 9.35 JUA DRE;9.6 10.6 DRE PRI;9.6 10.7 PRI DRE;9.3 10 DFI PRI;10 10.5 DFI AIG;9.8 10.5 AIG DFI
9.8 10.6 THU PRI;9.9 10.6 PRI THU;10.3 10.7 NEF THU;9.6 10 DFC BER;10 10.9 DFC ILD;9.8 10.9 ILD DFC;10 10.4 PRN PRI
9.5 9.9 LEV AGU;9.4 9.9 AGU LEV;9.9 10.5 INT LEV;10.3 11 AFR INT;10.3 11.1 INT AFR;10.8 11.1 ORI INT;10.6 11 INT ORI;10.2 10.7 AJA INT;9.8 10.4 AJA FOR;9.8 10.4 AGA DUG;10 10.6 BRI ASI
9.9 10.5 FOR VIC;10 10.6 VIC FOR;10 10.7 FOR MIN;10 10.7 DUG SPA;10 10.8 MIN FOR;10 10.8 SPA DUG;10.1 10.8 MON MIN;10.2 10.9 SCI SPA;10.2 10.9 MIN SCI;10.7 11.3 MIN NEO;10.7 11.3 SPA NEO;10.6 11.3 NEO MIN
10.85 11.15 PRN ACF`,
  fire:{ACF:[10.75,12]},blast:{ACF:12.04},sinking:{RED:[12.5,13.4]},
  fights:[[5,6.4,1006,452,['Around Santa Ana','Um die Santa Ana'],'ROY ANA FOU IND JUS LEA BEL'],[6.4,9.5,1008,536,['Collingwood’s column in the rear','Collingwoods Kolonne in der Nachhut'],'TON ALG BLP AIG MOA MAR PLU'],
    [7,9.4,1006,342,['Victory and Redoutable','Victory und Redoutable'],'VIC RED TEM FOU BUC NEF'],[8.6,10.4,1008,272,['Around Santísima Trinidad','Um die Santísima Trinidad'],'NEB TRI CON LEV AGU AFR'],
    [7.6,10.9,970,722,['Against Gravina’s squadron','Gegen Gravinas Geschwader'],'PRI REV DRE JUA DFC ILD THU ACB BER ARA'],[10.4,11.3,928,330,['Neptuno cut off','Neptuno abgeschnitten'],'NEO MIN SPA'],[10.2,11.1,999,232,['Last fight of Intrépide','Letzter Kampf der Intrépide'],'INT AFR ORI AJA LEV']],
  sea:{
    // The moment and the parts of the printed plan that stay when the ships move: chart, compass and title.
    printed:4,keep:[[4,504,457,363],[16,62,130,302],[484,640,284,202]],
    // approach: studding sails set and taken in. flight: who still can sails away. gale: the storm begins.
    metres:8,wind:292,swell:270,approach:[1.1,6.6],flight:[10.8,12.4],gale:12.2,flags:{ROY:'blue'},
    // Light and weather by phase: height and compass bearing of the sun, clouds, height of the swell, haze.
    sky:[[0,3,100,.35,1.6,.3],[1,9,108,.3,1.6,.3],[2,24,126,.25,1.5,.25],[4,42,172,.22,1.4,.25],[8,40,196,.28,1.4,.4],[10,27,224,.38,1.5,.45],[11,12,240,.5,1.7,.5],[12,1.5,252,.62,1.9,.5],[12.5,-6,258,.9,2.6,.7],[13,-9,262,1,3.8,.9]],
    // Where the camera stands when it follows the battle: phase, ship or place, distance, bearing it looks along, height angle.
    shots:[[0,'VIC',380,82,4.5],[1,[330,350],2100,70,12],[2,[1000,440],1500,38,9],[3,'VIC',250,48,6],[4,'ROY',250,56,6],[5,'ROY',190,322,8],[6,'BEL',260,296,9],[7,'VIC',165,318,8],[8,'RED',200,302,9],[9,'BUC',175,205,8],[10,'FOR',250,50,7],[11,'NEO',230,118,8],[12,'ACF',300,262,5],[13,'RED',150,60,4]],
    views:[[['Whole battle','Ganze Schlacht'],[960,430],4600,20,30],['VIC'],['ROY'],['TEM'],['RED'],['BUC'],['TRI']]
  },
  totals:[[['British','Briten'],['27 ships of the line and 6 smaller ships','27 Linienschiffe und 6 kleinere Schiffe'],['449 killed and 1,214 wounded, no ship lost','449 Tote und 1.214 Verwundete, kein Schiff verloren']],
    [['French','Franzosen'],['18 ships of the line and 7 smaller ships','18 Linienschiffe und 7 kleinere Schiffe'],['8 ships taken, 1 blown up. With the Spanish about 4,500 killed, 2,400 wounded and 7,000 prisoners','8 Schiffe erobert, 1 explodiert. Mit den Spaniern rund 4.500 Tote, 2.400 Verwundete und 7.000 Gefangene']],
    [['Spanish','Spanier'],['15 ships of the line','15 Linienschiffe'],['9 ships taken. Men: see French','9 Schiffe erobert. Menschen: siehe Franzosen']]],
  notes:[
    ['The plan of 1852 is not to scale. Here one unit counts as 8 metres, which puts ships in line about one cable (185 m) apart. Its northernmost British ship is labelled Neptune and one in the column Africa; the accounts have them the other way round, and so do the moving ships.','Der Plan von 1852 ist nicht maßstäblich. Hier gilt eine Einheit als 8 Meter, sodass Schiffe in der Linie etwa eine Kabellänge (185 m) Abstand haben. Das nördlichste britische Schiff heißt dort Neptune, eines in der Kolonne Africa; nach den Berichten ist es umgekehrt, und so fahren auch die beweglichen Schiffe.'],
    ['Logs and reports differ by up to an hour. The times follow Clowes. Courses between the known meetings of ships are reconstructed.','Logbücher und Berichte weichen bis zu einer Stunde voneinander ab. Die Zeiten folgen Clowes. Die Wege zwischen den bekannten Begegnungen sind rekonstruiert.'],
    ['British losses per ship follow the official return; for Victory they include 27 wounded reported later. French figures come from the captains’ reports and are rough, Spanish ones from the Spanish return. For Fougueux her second captain only wrote that three quarters of the fighting men were killed or wounded.','Die britischen Verluste je Schiff folgen der amtlichen Liste, bei der Victory mit 27 später gemeldeten Verwundeten. Die französischen Zahlen stammen aus den Berichten der Kapitäne und sind grob, die spanischen aus der spanischen Liste. Für die Fougueux schrieb ihr zweiter Kapitän nur, drei Viertel der Kämpfenden seien tot oder verwundet gewesen.'],
    ['3D ships are typical of their rate, not surveyed models. Black and yellow British sides, the four red bands of Santísima Trinidad and the mix of yellow, red and black sides in the combined fleet are reported by eyewitnesses. Which other French or Spanish ship had which colours is assumed.','Die 3D-Schiffe sind typisch für ihre Größe, keine vermessenen Modelle. Schwarz-gelbe britische Bordwände, die vier roten Bänder der Santísima Trinidad und die Mischung gelber, roter und schwarzer Bordwände bei den Verbündeten sind von Augenzeugen überliefert. Welches andere französische oder spanische Schiff welche Farben trug, ist angenommen.']
  ],
  links:[['Clowes, The Royal Navy, vol. 5','https://archive.org/details/royalnavyhistory05clowuoft'],['Desbrière, La campagne maritime de 1805','https://archive.org/details/la-campagne-maritime-de-1805'],['Fraser, The Enemy at Trafalgar','https://archive.org/details/india.history.resource.106392'],['Newbolt, The Year of Trafalgar','https://archive.org/details/india.history.resource.106141'],['Los navíos españoles de la batalla de Trafalgar','https://archive.org/details/los-navios-espanoles-de-la-batalla-de-tr'],['History of War','https://www.historyofwar.org/articles/battles_trafalgar2.html']]
})
