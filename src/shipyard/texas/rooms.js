/**
 * The rooms of the Texas, read from sheets 5 to 12 of her plans of 1944 (the hold from the edition of 1935 to 1944). A line holds the rooms of one kind,
 * each as frame aft, frame forward, metres from the middle at starboard and at port (negative is starboard), name as on the plan.
 */
const text={
  flag:`admiral: 54.9 53 0 2.1 Admiral’s sea cabin
service: 54.9 54 -2.1 -1 W.C.
radio: 52.9 52 -2.1 2.1 Flag radio
flagBridge: 51.9 49 -1.9 1.9 Flag bridge`,
  nav:`bridge: 55.3 52.8 -1.8 1.8 Chart house; 50.3 46.6 -2.4 2.4 Pilot house
radio: 52.7 50.4 0.2 2.9 Bridge radio
captain: 52.7 50.4 -2.8 0.1 Captain’s emergency cabin`,
  signal:`magazine: 57 55.2 -2.6 2.6 40 mm ready service room
shops: 55.1 54 0.6 2.6 40 mm shop
generator: 53.9 50.7 0.1 2.6 Radar motor generator room
offices: 55.1 50.7 -2.6 0 Navigator’s office
flags: 50.6 49.7 -2 2 Signal record room
conning: 48 44.5 -3.4 3.4 Conning tower foundation`,
  super:`blower: 73.7 72.4 -2.4 2.4 Ventilation trunks; 55.2 54.3 -2.1 2.6 Ventilation trunk
stores: 72.4 71.2 -2.4 2.4 Fruit locker; 71.2 69.3 -2.4 2.4 Paint locker; 66.7 62 -5.4 -3.3 Potato and vegetable locker; 60.6 59.1 4.3 5.9 Gear lockers; 59 57.5 4.3 5.9 Boatswain’s locker
shops: 69.3 67.8 -2.1 2.1 Plumbing shop
uptake: 67.6 62.4 -3.2 3.2 Uptake and funnel
magazine: 65 62.4 6 8 40 mm ready service room; 65 62.4 -8 -6 40 mm ready service room
radio: 62 59.6 2.2 3.6 Radar 1
water: 62 60.8 -1.4 1.6 Tank
crew: 59 56.5 -3.1 3.1 Quartermasters’ crew space, 20 berths
galley: 54.2 51.3 -0.6 1.9 Captain’s pantry
service: 53.4 51.3 2 4.9 Captain’s bath
captain: 53.4 49.8 5 7.2 Captain’s state room; 51.2 48.8 2.2 4.9 Captain’s state room; 54 50 -7.4 -0.8 Captain’s cabin
conning: 48 44.5 -3.4 3.4 Conning tower foundation`,
  main:`galley: 78 74 -4.8 4.8 Crew’s galley; 69.6 66.1 3.3 5.9 Butcher shop; 60.5 56.1 0 4.3 Bakery; 60.5 56.1 -6 0 Officers’ galley; 52.5 51.1 -9.2 -3.7 Admiral’s pantry
stores: 73.7 71 3 5.8 Potato locker; 62 60.6 3.3 5.9 Locker; 62 60.6 -6.1 -3.2 Locker; 66.1 65.1 -6.1 -3.2 Tool room; 60.5 56.1 4.4 5.9 Damage control locker; 56 54.2 2.4 4.4 Repair party locker; 56 55.1 -2.4 2.3 Damage control and parachute locker; 52.5 51.1 3.6 4.9 Diving gear
blower: 73.7 72.5 -3 2.9 Ventilation trunk; 55 54.2 -2.1 2.2 Ventilation trunks
shops: 72.4 69.7 -5.9 2.9 Shipfitters’ shop and foundry; 69.6 66.1 -6.1 -3.2 Carpenter’s shop; 65 62.1 -6.1 -3.2 Armory
service: 66.1 62.1 3.3 5.9 Incinerator, garbage grinder; 52.5 50.9 6 8.8 Lavatory and bath; 44.4 42.5 7 8.9 Bath
uptake: 69.6 60.6 -3.1 3.2 Uptake
magazine: 61.9 56 9.2 10.3 Clipping room; 61.9 56 -10.3 -9.2 Clipping room; 73 70 8.1 10 40 mm ready service room; 73 70 -10 -8.1 40 mm ready service room; 102 99 3.7 6.3 20 mm clipping room; 102.8 99.9 -4.4 -2 20 mm clipping room
offices: 99.6 98 -0.9 1 Officer of the deck; 52.4 49.9 -3.6 3.3 Gunnery office
officers: 50.8 48.5 4.5 7.8 Chief’s state room
admiral: 48.4 46.6 3.6 7.9 Chief of staff’s cabin; 46.4 42 3.6 6.8 Admiral’s state room; 51 44 -8 -3.7 Admiral’s cabin
conning: 48 44.5 -3.4 3.4 Conning tower foundation
lift: 44.4 43 -1.2 0.9 Trunk to dynamo room`,
  second:`stores: 141.2 139.2 -1.3 1.3 Gear locker; 103.7 101.2 9.4 13.2 Canteen; 100 93.1 -1.7 1.9 Provision issue room; 95.5 94.2 -5.6 -1.7 Movie locker; 71 67.2 -5 -2.9 Stores; 48.1 47 -3.5 3.5 Medical stores; 2 0.7 -0.8 0.8 Sand locker
magazine: 139.1 136 -2.4 2.4 40 mm ready service clipping room; 124.5 123.1 2.6 4.7 20 mm clipping room; 125.4 123 -4.6 -2.4 20 mm clipping room
service: 136 132.5 -4 4 Crew’s W.C.; 132.4 126.6 1.2 3.8 Decontamination station 3; 132.4 126.6 -3.8 -1.2 Crew’s wash room; 124 121.8 6.8 10.2 C.P.O. W.C.; 124 121.4 -9.8 -6.8 C.P.O. wash room; 115.9 106 7.3 11.9 Laundry; 103.1 100 -6.2 -3.6 Barber shop; 72.6 71 1.5 5 Mess attendants’ wash room; 72.6 71 -5 1.5 Wash room; 67.1 59.2 -5 5 Drying room; 71 67.2 -2.9 5 Drying room; 59.1 55.2 0 5 Decontamination station 2; 59.1 55.2 -5 0 Decontamination station 1; 55.1 52 2.2 5 First class wash room; 52 50.1 0.3 5 Wardroom W.C. and bath; 36.4 35.1 -11.8 -8.8 W.C.; 28 26.1 -8.8 -7.2 Bath; 5.1 2 -1.5 1.5 Wardroom showers and W.C.
windlass: 129.2 126 -1.2 1.2 Electric capstan
crew: 121 116 5.2 9 Crew space; 121 116.1 -9.8 -5.2 Crew space; 93 82.1 -14 -7.5 Marines’ space; 82 80 -13.6 -9.3 Sergeant of the Marine Corps; 91 88.1 8 13.8 Crew’s space; 86 81 8.4 14 Crew’s space; 49.6 46 -11 -7.4 Crew’s space; 48.4 46 7.3 10.5 Crew’s space
casemates: 78.5 73.3 7.3 14.2 Casemate 10, crew space; 78.5 73.3 -14.2 -7.3 Casemate 9, crew space; 73.2 66.2 7.3 14.2 Casemate 8, crew space; 73.2 66.2 -14.2 -7.3 Casemate 7, crew space; 66.1 59.2 7.3 14 Casemate 6, crew space; 66.1 59.2 -14 -7.3 Casemate 5, crew space; 59.1 52.1 7.3 13.7 Casemate 4, crew space; 59.1 52.1 -13.7 -7.3 Casemate 3, crew space
sick: 116 114 -11.8 -7.4 Isolation ward; 114 112 -12.2 -7.4 Prophylactic room, sick bay bath; 112 105 -12.8 -7.4 Sick bay, 20 berths; 105 103.6 -10.4 -7.4 Sterilizing room; 103.6 101.1 -13.3 -8.5 Operating room; 101.1 99 -13.5 -8.5 Medical office; 99 96.1 -13.7 -8.5 Dispensary and dressing room; 88 86 9.4 14 Dental office; 86 82 7.7 8.4 X-ray room
offices: 96.1 93.1 -13.8 -8.5 Executive office; 101.2 98.2 9.4 13.4 General storekeeper’s office; 98.2 95.5 8.5 13.6 Disbursing office; 95.5 93 8.5 13.7 Engineer officers’ office; 93 91 10.4 13.7 Chief master at arms; 102.6 100 -3.5 -0.4 Ship’s service office; 96.5 94.2 3.2 5.8 Post office; 52 50.1 -5 0.3 Administration office; 52 48.5 7.3 13.4 Flag office; 48.9 43.4 3.4 5 Captain’s office; 48.9 43 -5 -3.4 First lieutenant’s office
shops: 100 96.5 1.9 5.8 Tailor shop; 55.1 52 -5 -2.3 Power shop
galley: 102.6 100 1.2 6.2 Soda fountain and ship’s service store; 51.9 49.7 -13.4 -7.4 Scullery; 34.4 32 -3 3 Wardroom pantry
radio: 100 95.5 -5.6 -1.7 Radar room, auxiliary C.I.C.
pumps: 82.4 78.1 -4.8 4.8 Evaporator room
mess: 78 74.1 -4.9 4.9 Cafeteria; 24 18.4 -7.3 7.3 Wardroom
blower: 94.1 93 1.9 5.8 Ventilation trunk; 94.2 93 -5.6 -1.7 Ventilation trunk; 74.1 72.6 -5 5 Blower intakes; 63 60.9 3.3 5 Blower intake; 63 60.9 -5 -3.1 Blower intake; 55.1 53.3 -2.3 2.2 Blower intakes
uptake: 70.5 68.5 0.7 2.9 Uptake; 70.5 68.5 -2.9 -0.7 Uptake; 66.2 64.1 2.4 4.6 Uptake; 66.2 64.1 -4.6 -2.4 Uptake; 61.6 59.7 0.7 2.9 Uptake; 61.6 59.7 -2.9 -0.7 Uptake
conning: 47 44.7 -3.4 3.4 Conning tower foundation
passage: 44.6 43.1 -1 1 Trunk to dynamo room
officers: 44.5 43 9 11.9 State room O; 43 41 8.5 11.9 State room P; 41 38 8.9 11.8 State room Q; 40.4 38 5.8 8.8 State room R; 38 35.7 5.8 8.8 State room S; 38 35 8.8 11.8 State room T, first lieutenant; 35 33 5.8 11.3 State room U, supply officer; 33 31 5.8 10.9 State room U-2, chief engineer; 31 29.4 5.8 10.5 State room U-3, assistant engineer officer; 29.3 28 5.9 9 State room U-4; 27 24.1 6 9 State room V, navigator; 44.5 43 -11.9 -10 State room A; 43 41 -11.9 -8.6 State room B; 41 38 -11.8 -8.6 State room C; 40.4 38 -8.3 -5.8 State room D; 35 33 -11.3 -5.7 State room G; 33 31 -10.9 -5.7 State room G-2; 31 28 -9.5 -5.7 Executive officer’s cabin; 26 24.1 -8.8 -5 State room; 18.4 16.3 2.7 6.9 State room W; 16.2 14.2 2.5 6.1 State room X; 14.2 12.4 2.4 5.5 State room Y; 12.4 10.2 2 4.9 State room Z; 10.2 7.9 1.2 4.1 State room AA; 7.9 5.1 0.8 3.2 State room BB; 18.4 16.3 -6.9 -2.6 State room I; 16.1 14.2 -6.1 -2.1 State room J; 14.2 12.4 -5.5 -1.8 State room K; 12.4 10.2 -4.9 -1.5 State room L; 10.2 7.9 -4.1 -0.9 State room M; 7.9 5.1 -3.2 -0.6 State room N`,
  half:`galley: 139.3 137.2 -1.2 1.2 C.P.O. pantry; 42 39.1 5 7.2 Warrant officers’ pantry; 41 37 -6.4 -4.8 Junior officers’ pantry
mess: 137.1 131.1 -3.8 3.8 Chief petty officers’ mess; 44 39.1 7.4 12.2 Warrant officers’ mess; 44 37 -11.9 -6.7 Junior officers’ mess
crew: 131 122 -7 7 Chief petty officers’ country, 58 berths
blower: 48.8 46.1 2.7 5 Blower room; 48.8 46.1 -5 -2.7 Blower room
officers: 39 36.7 8.2 11.8 State room 2; 36.7 34.8 7.9 11.4 State room 4; 34.6 32.8 7.5 10.8 State room 6; 32.8 30.8 7.1 10.3 State room 8; 30.6 28.7 6.8 9.7 State room 10; 28.6 26.3 6.8 8.9 State room 12; 26.2 24.6 5.6 8.2 State room 14; 24.5 22.6 4.9 7.5 State room 16; 22.6 20.6 4.2 6.8 State room 18; 20.5 18.6 3 5.9 State room 20; 18.5 16.5 3 5.2 State room EE; 16.4 14.1 3 4.6 State room FF; 14 11.8 1.9 3.8 State room 22; 36.8 34.9 -11.3 -7.8 State room 1; 34.9 33 -10.8 -7.2 State room 3; 32.8 30.9 -10.2 -6.7 State room 5; 30.8 28.8 -9.6 -6.7 State room 7; 28.7 26.5 -8.8 -7.2 State room 9; 26.4 24.8 -8.1 -5.9 State room 11; 24.7 22.2 -7.4 -4.5 State room 13; 22.1 17 -5.6 -3.5 Junior officers’ bunk room; 24.1 22 -1.6 1.6 State room 21; 14 11.4 -4.5 -1.8 State room 19; 11.3 9.8 -3.8 -1.6 State room 23
stores: 34.1 31.8 -2 -0.6 Linen locker; 5 1.5 -0.6 0.6 Wardroom cigar mess stores
service: 11.2 9.1 1.4 3 Warrant officers’ showers; 9 5.1 0.5 2.2 W.C.; 9 5.1 -2.2 -1 W.C. and showers
lift: 44.6 43 -1 1 Trunk to dynamo room`,
  third:`void: 134 128 -4.2 4.2 Void; 128 124.6 -7 7 Void; 122 113.1 11 11.9 Void
steering: 137 134 -1.8 1.8 Opening to the rudder; 124.6 122 -1 1 Trunk to the steering room
crew: 122 113.1 5 10.8 Crew’s space; 122 104.3 -12.2 -6.5 Crew space, repair party 3; 114 104.3 -6.4 -4.8 Dressing station aft; 97.2 93.1 5.8 14.3 Crew space; 104.3 101.3 -13.8 -8.4 Crew space; 93.1 82.1 -14.5 -7.4 Crew space; 81.9 79 -14.6 -7.4 Commissary office, small stores issuing room; 76.1 71.2 7.4 14.7 Crew space; 71.1 66.1 7.4 14.7 Crew space; 66 62.2 7.4 14.6 Crew space; 62.1 58.1 7.4 14.5 Crew space; 58 54.2 7.4 14.4 Crew space; 54.1 50.1 7.4 14.1 Crew space; 76.1 71.2 -14.8 -7.5 Crew space; 71.1 66.1 -14.8 -7.5 Crew space; 66 62.2 -14.7 -7.5 Crew space; 62.1 58.1 -14.5 -7.5 Crew space; 58 54.2 -14.3 -7.5 Crew space; 50 43 5.1 9.2 Crew space, repair party 2; 21.1 17.7 1.8 6 Crew’s space; 14.1 9 -2.8 2.8 Junior officers’ bunk room; 9 5 -1.4 1.4 Locker room
cold: 113 104.3 7.5 12 Meat refrigerator room; 104.2 97.3 7.2 13.8 Ice machine room; 104.2 100.2 1.2 7.1 Ice machine room
stores: 104.2 103.2 -3.9 -2.2 Damage control locker; 100.1 97.3 5.8 7.2 Engine stores; 93 91 5.8 7 Damage control locker; 85 83.8 -6 -3.8 Pea coat locker; 77.6 76.1 -2.4 4.9 Marine clothing room; 77.6 76.1 -4.9 -2.5 Pea coat locker; 74.7 72.7 0 3.8 Oil king locker; 79 76.1 -14.7 -10.6 Clothing and small stores; 50 48 9.4 13.7 Shipfitters’ room; 47.9 45 9.4 12.2 Damage control locker; 47 38.1 9 12.5 Lumber issuing and survey; 43 38.1 6.1 9 Lumber issuing and survey; 47 38.1 -12.3 -9 Metal issuing and illuminating set; 43 38.1 -9 -5.9 Metal issuing and illuminating set; 38 30.1 6.1 10.4 Officers’ trunk room; 38 30.1 -10.2 -5.8 Officers’ trunk room; 30 26.1 4.6 9 Wardroom stores; 30 28.2 -9.2 -4.5 Junior officers’ stores; 28.1 26 -8.8 -6.6 Warrant officers’ stores; 26 24.1 -8 -4.6 Admiral’s stores; 24 21.1 1.3 7 Construction and repair store room; 17.7 14.2 3.2 4.4 General stores; 17.7 14.2 -4.2 -2.8 Lamp stores
shops: 101.2 95 -14.2 -8.4 Machine shop; 95 93.2 -14.3 -10.8 Machine shop; 93 82.1 7.4 14.5 Carpenters’ shop, repair party 4; 74.7 72.7 -3.8 0 Boiler maker’s room; 25.9 24.1 4.6 8.1 Cobbler shop; 24 17.8 -5.6 -2 Sailmaker; 24 20.3 -2 1 Sailmaker
hatch: 100.2 91.2 1.9 5.7 Machinery hatch C-2, exhaust blower room; 100.2 91.2 -5.7 -1.8 Machinery hatch C-1, exhaust blower room
radio: 103.8 91.2 -1.7 1.8 Radio transmitter room; 76 74.8 -2 2 Radar room; 53.5 50.2 -4.9 4.9 Main radio station; 50 47.1 2.7 4.9 Coding room; 50 47.1 -2.5 2.6 Main communication station; 50 47.1 -4.8 -2.6 Radio storage battery room; 54.1 50.1 -10.2 -7.5 Relay tank room
prison: 81.1 79.2 13.2 14.6 Cell; 81.1 79.2 12 13.1 Cell; 81.1 79.2 10.8 11.9 Cell; 81.1 79.2 9.4 10.7 Cell; 81.1 80.2 7.4 9.3 Cell; 79 76.2 10.6 14.6 Master-at-arms
pumps: 83.7 77.7 -4.9 4.9 Evaporator pump room
blower: 78 76.2 7.4 10.4 Blower room; 78 76.2 -10.5 -7.4 Blower room; 76 74.8 2.1 3.9 Blower intake; 76 74.8 -3.9 -2.1 Blower intake; 63.5 61.9 1.6 3.6 Blower intake; 63.5 61.9 -3.6 -1.6 Blower intake; 55.1 53.6 2 3.7 Blower intake; 55.1 53.6 -3.7 -1.8 Blower intake; 38 30.1 4.7 6 Blower space; 38 30.1 -5.7 -4.7 Blower space; 34.6 32.2 -4.6 4.6 Blower space; 20.2 17.8 -1.9 1.7 Blower room
service: 72.5 68.5 -2.2 2.2 Drying room; 68.4 63.6 -2.3 2.4 Drying room; 61.7 55.2 -1.6 1.6 Drying room; 53.2 51 -12.8 -10.5 Relay tank
uptake: 72.1 70.1 2.4 4.5 Uptake; 72.1 70.1 -4.5 -2.4 Uptake; 68.1 66 2.5 4.6 Uptake; 68.1 66 -4.6 -2.4 Uptake; 59.5 57.4 1.7 3.9 Uptake; 59.5 57.4 -4 -1.8 Uptake
passage: 81.9 50.2 5 7.3 Ammunition passage; 81.9 50.2 -7.4 -5 Ammunition passage
music: 47 45.1 3.7 5 Band room
control: 47 44.5 -3.4 3.6 Central station
lift: 44.5 43 -0.8 1 Trunk to dynamo room
sick: 49.9 45 -13 -6 Dressing station forward
chain: 17.7 14.8 -0.8 3.1 Chain locker; 17.7 14.8 -2.7 -0.8 Chain locker
trim: 5 1.5 -0.5 0.5 Cofferdam`,
  first:`stores: 122 120.1 0.9 3 Battalion locker; 122 120.1 -3.2 -1 Sea bag stores; 104 99.1 8.5 9.8 Refrigerating machinery stores; 99 94.1 8.5 10.4 Deck gear; 104 99.1 -9.8 -8.5 Engineers’ stores; 52 47.1 0.8 7.2 Lucky bag, lost property; 51 47.1 7.4 11.7 General stores; 51 47.1 -11.7 -7.4 Athletic stores; 47 42.1 7.4 10.9 Electrical stores; 47 42.1 -10.9 -7.4 Construction and repair stores; 24 17.9 3.3 5.1 Navigation stores; 17.8 14.1 3 3.9 General stores; 17.8 14.1 -3.9 -3 Lamp stores; 14 9.1 -2 2 Paint and oil room; 9 5.1 -1 1 Oil room
passage: 122 120.1 -0.9 0.8 Ammunition passage; 36 31.1 0.1 3.2 Passage and trunk; 105 104.1 -7.3 7.3 Passage; 78.5 77.6 3.3 7.4 Passage; 78.5 77.6 -7.4 -3.3 Passage; 41.9 41.1 -7.3 7.3 Passage; 25.9 24.1 -3.2 3.2 Ammunition passage; 90 84.1 8.3 11.9 Steam pipe passage; 90 84.1 -11.9 -8.3 Steam pipe passage; 84 77.6 7.8 11.9 Steam pipe passage; 84 77.6 -11.9 -7.8 Steam pipe passage; 77.5 76.1 7.4 11.9 Steam pipe passage; 77.5 76.1 -11.9 -7.4 Steam pipe passage; 77.4 48.1 -0.6 0.6 Wiring passage
handing: 120 115 -3.2 3.2 Handling room of turret 5; 114.9 110.1 -3.2 3.2 Powder handling room; 110 105.1 -3.2 3.2 Handling room of turret 4; 89 84.1 -3.2 3.2 Handling room of turret 3; 84 80.1 -3.2 3.2 Powder handling room; 41 36.1 -3.2 3.2 Handling room of turret 2; 31 26.1 -3.2 3.2 Handling room of turret 1
shellRoom: 122 116.1 3.3 5.8 14-inch shells; 122 116.1 -5.8 -3.3 14-inch shells; 110 105.3 3.3 7.3 14-inch shells; 110 105.3 -7.3 -3.3 14-inch shells; 89 84.1 3.3 8 14-inch shells; 89 84.1 -8 -3.3 14-inch shells; 41 37 3.3 7.3 14-inch shells; 41 37 -7.3 -3.3 14-inch shells; 31 24.1 3.3 6.3 14-inch shells; 31 24.1 -6.3 -3.3 14-inch shells
magazine: 116 110.1 3.3 8.3 14-inch powder; 116 110.1 -8.3 -3.3 14-inch powder; 110 104.1 7.5 10.3 14-inch powder; 110 104.1 -10.3 -7.5 14-inch powder; 84 78.6 3.3 7.6 14-inch powder; 84 78.6 -7.6 -3.3 14-inch powder; 42 37 7.5 9.7 14-inch powder; 42 37 -9.7 -7.5 14-inch powder; 36.9 31.1 3.3 8.3 14-inch powder; 36.9 31.1 -8.3 -3.3 14-inch powder; 36 31.1 -3.2 -0.1 14-inch powder
engine: 104 89.1 0.1 8.4 Engine room, port; 104 89.1 -8.4 -0.1 Engine room, starboard
blower: 94 90.5 8.5 11 Blower room 2; 94 90.5 -11 -8.5 Blower room 1; 77.4 74.4 0.7 5 Blower room; 77.4 74.4 -5 -0.7 Blower room; 63.6 60.7 0.7 5 Blower room; 63.6 60.7 -5 -0.7 Blower room; 55 52.1 0.7 5 Blower room; 55 52.1 -5 -0.7 Blower room
radio: 97 94.1 -10.5 -8.5 Emergency radio room
void: 104 99.1 10 12.6 Void; 104 99.1 -12.6 -10 Void; 89 84.1 -13.7 -12 Void; 76 73.1 7.4 10.2 Void; 76 73.1 -10.2 -7.4 Void; 73 69.1 7.4 8.8 Void; 73 69.1 -8.8 -7.4 Void; 68.9 65.1 7.4 8.8 Void; 68.9 65.1 -8.8 -7.4 Void; 65 60.7 7.4 8.8 Void; 65 60.7 -8.8 -7.4 Void; 60.5 55.6 7.4 8.8 Void; 60.5 55.6 -8.8 -7.4 Void; 55.5 51.1 7.4 8.8 Void; 55.5 51.1 -8.8 -7.4 Void; 47 41.1 11 12.4 Void; 47 41.1 -12.4 -11 Void; 41 37.1 10 11.5 Void; 41 37.1 -11.5 -10 Void; 37 31.1 8.5 10 Void; 37 31.1 -10 -8.5 Void; 31 24.1 6.6 8.2 Void; 31 24.1 -8.2 -6.6 Void; 122 116.1 6.3 8.8 Void; 122 116.1 -8.8 -6.3 Void; 116 110.1 8.6 10.9 Void; 116 110.1 -10.9 -8.6 Void; 110 104.1 10.5 12 Void; 110 104.1 -12 -10.5 Void
oil: 99 94.1 10.7 13 Fuel oil; 99 94.1 -13 -10.7 Fuel oil; 94 89.1 11.3 13.4 Fuel oil; 94 89.1 -13.4 -11.3 Fuel oil; 84 77.6 12 13.7 Fuel oil; 84 77.6 -13.7 -12 Fuel oil; 77.4 73.1 12 13.8 Fuel oil; 77.4 73.1 -13.8 -12 Fuel oil; 73 69.1 12 13.8 Fuel oil; 73 69.1 -13.8 -12 Fuel oil; 68.9 65.1 12 13.8 Fuel oil; 68.9 65.1 -13.8 -12 Fuel oil; 65 60.7 12 13.7 Fuel oil; 65 60.7 -13.7 -12 Fuel oil; 60.5 55.6 12 13.6 Fuel oil; 60.5 55.6 -13.6 -12 Fuel oil; 55.5 51.1 12 13.4 Fuel oil; 55.5 51.1 -13.4 -12 Fuel oil; 51 47.1 11.8 12.7 Fuel oil; 51 47.1 -12.7 -11.8 Fuel oil; 76 73.1 10.3 11.9 Fuel oil; 76 73.1 -11.9 -10.3 Fuel oil; 73 69.1 8.9 11.9 Fuel oil; 73 69.1 -11.9 -8.9 Fuel oil; 68.9 65.1 8.9 11.9 Fuel oil; 68.9 65.1 -11.9 -8.9 Fuel oil; 65 60.7 8.9 11.9 Fuel oil; 65 60.7 -11.9 -8.9 Fuel oil; 60.5 55.6 8.9 11.9 Fuel oil; 60.5 55.6 -11.9 -8.9 Fuel oil; 89 84.1 12 13.7 Fuel oil; 55.5 51.1 -11.9 -8.9 Fuel oil
pumps: 55.5 51.1 8.9 11.9 Emergency evaporators; 24 17.9 -5.1 -3.4 Pump room
switches: 80 77.6 -3.2 3.2 Distribution board room; 52 48.1 -7.2 -0.8 Interior communication room; 47 46 3.4 7.2 Searchlight rheostats; 47 44 -3.1 3.2 Distribution board room
boiler: 77.4 69.1 0.7 7.3 Boiler room 4, port; 77.4 69.1 -7.3 -0.7 Boiler room 4, starboard; 69 60.7 0.7 7.3 Boiler room 3, port; 69 60.7 -7.3 -0.7 Boiler room 3, starboard; 60.5 52.1 0.7 7.3 Boiler room 2, port; 60.5 52.1 -7.3 -0.7 Boiler room 2, starboard
gyro: 46 42.1 3.4 7.2 Forward gyro room
shops: 43.9 42.1 -3.1 3.2 Lighting shop
generator: 47 45.1 -7.2 -3.3 Battery charging room; 45 42.1 -7.2 -3.3 Motor generator room
windlass: 24 17.9 -3.2 3.2 Windlass machinery
chain: 17.8 14.1 1.1 2.8 Chain locker; 17.8 14.1 -2.8 1 Chain locker
trim: 5 1.5 -0.5 0.5 Cofferdam`,
  platform:`steering: 137 129.7 -1.6 1.6 Steering gear; 129.6 123.6 -3.2 3.1 Steering room; 108.3 104.3 -3.1 0.8 Steering engine room
stores: 129.5 125.2 3.2 4.2 Marine stores; 110.1 104.3 3.2 8.4 Main issuing room; 110.1 104.3 -8.4 -3.2 Main stores; 110.1 104.3 0.9 3.1 Main stores; 104 99.4 8.5 9.9 Refrigerating machinery stores; 104 99.4 -9.9 -8.5 Engineers’ stores; 99.3 94.4 8.5 10.4 Gas masks; 99.3 94.4 -10.4 -8.5 Radio stores; 94.2 89.4 8.5 11 Engineers’ stores; 94.2 89.4 -11 -8.5 Engineers’ stores; 89.2 87.3 8.4 11.7 General stores; 89.2 85.3 0 3.2 Ship’s service stores; 37 31.1 3.4 8.1 Ordnance stores; 37 31.1 -8.1 -3.4 Ordnance and optical stores; 24 18.1 0 4.7 General stores; 24 18.1 -4.7 0 General stores; 18 14.2 -3.8 3.8 Hold; 14 9.1 -2.3 2.3 Construction and repair stores
pumps: 125.1 122.3 3.2 5.9 Sanitary pump room; 126.5 122.3 -5.5 -3.4 Sanitary diesel pump room; 36 31.1 -3.3 3.3 Air compressor room
handing: 123.5 120.2 0.9 3 5-inch shell handling room; 123.5 120.2 -3.1 0.8 5-inch and 3-inch shell handling room; 51 47.1 7.4 10.2 3-inch ammunition handling room; 51 47.1 -10.2 -7.4 5-inch shell handling room; 45 41.2 3.9 7.2 5-inch and 3-inch shell handling room; 46.9 41.2 -7.2 -4.5 5-inch and 3-inch shell handling room; 46.9 41.2 7.4 10.5 5-inch shell handling room; 46.9 41.2 -10.5 -7.4 5-inch shell handling room
magazine: 120.1 117.3 0.9 3 Catapult charges; 120.1 117.3 -3.1 0.8 3-inch anti-aircraft ammunition; 117.2 113.3 -3.1 3 20 mm ammunition; 113.2 110.3 -3.1 3 40 mm ready service room; 116.2 110.3 3.2 5.2 40 mm ammunition; 116.2 110.3 -5.2 -3.2 40 mm ammunition; 89.2 87.3 -11.7 -8.3 Magazine for bombs; 87.2 84.4 8.1 11.7 40 mm ammunition; 87.2 84.4 -11.7 -8.1 40 mm ammunition; 88 84.4 3.3 7.9 40 mm ammunition; 88 84.4 -7.9 -3.3 40 mm ammunition; 84.2 81.3 3.9 7.7 40 mm ammunition; 84.2 81.3 -7.7 -3.9 40 mm ammunition; 81.2 77.8 4.3 7.4 Bomb stowage; 84.2 77.8 8 11.7 40 mm ammunition; 84.2 77.8 -11.7 -8 40 mm ammunition; 77.6 74.3 7.4 10 40 mm ammunition; 77.6 74.3 -10 -7.4 40 mm ammunition; 46.9 45.1 4.5 7.2 Pyrotechnic locker; 40.9 37.1 3.4 9.8 5-inch powder; 40.9 37.1 -9.8 -3.4 5-inch powder; 40 36.1 0 3.3 3-inch magazine store room; 40 36.1 -3.3 0 3-inch anti-aircraft magazine; 31 24.2 3.4 6.1 3-inch target ammunition, small arms; 31 24.2 -6.1 -3.4 Small arms magazine; 31 26.1 0 3.3 3-inch anti-aircraft magazine; 31 26.1 -3.3 0 40 mm anti-aircraft ammunition
void: 122.1 116.3 3.2 5 Void; 122.1 116.3 -5 -3.2 Void; 116.2 110.3 5.7 8 Void; 116.2 110.3 -8 -5.7 Void; 110 104.2 9.1 10.5 Void; 110 104.2 -10.5 -9.1 Void; 104 99.4 10.2 11.9 Void; 104 99.4 -11.9 -10.2 Void; 89.2 84.4 12 13.6 Void; 89.2 84.4 -13.6 -12 Void; 74.2 73.3 7.4 10 Void; 74.2 73.3 -10 -7.4 Void; 73.2 69.1 7.4 8.7 Void; 73.2 69.1 -8.7 -7.4 Void; 69 65.2 7.4 8.7 Void; 69 65.2 -8.7 -7.4 Void; 65.1 60.7 7.4 8.7 Void; 65.1 60.7 -8.7 -7.4 Void; 60.5 55.5 7.4 8.7 Void; 60.5 55.5 -8.7 -7.4 Void; 55.3 51.2 7.4 8.7 Void; 55.3 51.2 -8.7 -7.4 Void; 46.9 41.2 10.8 12.1 Void; 46.9 41.2 -12.1 -10.8 Void; 41 37.1 10.1 11.2 Void; 41 37.1 -11.2 -10.1 Void; 37 31.1 8.5 9.8 Void; 37 31.1 -9.8 -8.5 Void; 31 24.2 6.6 8 Void; 31 24.2 -8 -6.6 Void
oil: 99.3 94.4 10.9 12.8 Fuel oil; 99.3 94.4 -12.8 -10.9 Fuel oil; 94.2 89.4 11.5 13.2 Fuel oil; 94.2 89.4 -13.2 -11.5 Fuel oil; 84.2 77.8 12 13.6 Fuel oil; 84.2 77.8 -13.6 -12 Fuel oil; 77.6 73.3 10.2 11.8 Fuel oil; 77.6 73.3 -11.8 -10.2 Fuel oil; 73.2 69.1 8.8 11.8 Fuel oil; 73.2 69.1 -11.8 -8.8 Fuel oil; 69 65.2 8.8 11.8 Fuel oil; 69 65.2 -11.8 -8.8 Fuel oil; 65.1 60.7 8.8 11.8 Fuel oil; 65.1 60.7 -11.8 -8.8 Fuel oil; 60.5 55.5 8.8 11.8 Fuel oil; 60.5 55.5 -11.8 -8.8 Fuel oil; 55.3 51.2 8.8 11.8 Fuel oil; 55.3 51.2 -11.8 -8.8 Fuel oil; 77.6 73.3 12 13.7 Fuel oil; 77.6 73.3 -13.7 -12 Fuel oil; 73.2 69.1 12 13.7 Fuel oil; 73.2 69.1 -13.7 -12 Fuel oil; 69 65.2 12 13.7 Fuel oil; 69 65.2 -13.7 -12 Fuel oil; 65.1 60.7 12 13.6 Fuel oil; 65.1 60.7 -13.6 -12 Fuel oil; 60.5 55.5 12 13.4 Fuel oil; 60.5 55.5 -13.4 -12 Fuel oil; 55.3 51.2 12 13.1 Fuel oil; 55.3 51.2 -13.1 -12 Fuel oil; 51 47.1 10.4 11.5 Fuel oil; 51 47.1 -11.5 -10.4 Fuel oil
gyro: 89.2 85.3 -3.2 0 After gyro room
passage: 85.2 84.4 -3.2 3.2 Passage; 89.2 88.1 3.3 8 Trunk; 89.2 88.1 -8 -3.3 Trunk; 41 40.2 -3.3 3.3 Passage; 25.9 24.2 -3.2 3.2 Passage
generator: 84.2 77.8 -3.7 3.7 After dynamo room; 46.9 41.2 -3.7 3.7 Forward dynamo room
switches: 81.2 77.8 -7.4 -4.3 Searchlight rheostat room
plot: 52 47.1 -7.2 7.2 Plotting room and secondary battery switchboard
gas: 9 5.1 -1.2 1.2 Gasoline tank stowage
trim: 5 1.5 -0.6 0.6 Trimming tank`,
  hold:`trim: 135 129.4 -0.4 0.4 Trimming tank; 129.2 122.1 -0.7 0.7 Trimming tank; 4.9 1.8 -0.6 0.6 Trimming tank
void: 122 119.9 -1.6 1.6 Cofferdam; 77.6 73.1 7.4 10.1 Void; 77.6 73.1 -10.1 -7.4 Void; 73 69.1 7.4 8.7 Void; 73 69.1 -8.7 -7.4 Void; 68.9 65.2 7.4 8.7 Void; 68.9 65.2 -8.7 -7.4 Void; 65 60.7 7.4 8.7 Void; 65 60.7 -8.7 -7.4 Void; 60.5 55.6 7.4 8.7 Void; 60.5 55.6 -8.7 -7.4 Void; 55.5 51.2 7.4 8.7 Void; 55.5 51.2 -8.7 -7.4 Void
generator: 119.8 115.1 -3 3 Emergency diesel engine and generator room; 84 77.8 -3.7 3.8 Dynamo condenser room; 47 41.2 -3.8 3.9 Dynamo condenser room; 31 26.1 -3.2 -0.1 Emergency diesel generator room
stores: 115 110.1 0 3.1 Engineers’ stores; 115 110.1 -3.1 0 Engineers’ stores; 110 104.2 0 3.1 Engineers’ stores; 110 104.2 -3.1 0 Engineers’ stores; 104 100.1 8.5 9.6 Refrigerating machinery stores; 104 100.1 -9.6 -8.5 Engineers’ stores; 100 97.1 8.5 9.8 Sea chest; 100 97.1 -9.8 -8.5 Sea chest; 97 94.1 8.5 10.1 Gas masks; 97 94.1 -10.1 -8.5 Radio stores; 94 89.2 8.5 10.6 Engineers’ stores; 94 89.2 -10.6 -8.5 Engineers’ stores; 89 84.2 8 11.6 Provisions; 89 84.2 -11.6 -8 Provisions; 88 84.2 3.5 7.7 Provisions; 88 84.2 -7.7 -3.5 Provisions; 89 84.2 0.5 3.3 Provisions; 89 84.2 -3.3 -0.5 Provisions; 84 77.8 4.6 7.3 Provisions; 47 42 4.6 7.2 Electrical supply and issuing room; 41 37.1 3.5 9.6 Provisions; 41 37.1 -9.6 -3.5 Provisions; 41 36.1 0.2 3.3 Provisions; 41 36.1 -3.3 -0.2 Provisions; 37 31.2 3.5 8 Ordnance stores; 37 31.2 -8 -3.5 Ordnance stores; 36 31.2 0.1 3.3 Protective clothing; 36 31.2 -3.3 -0.1 Aviation stores and bomb fuses; 31 25.6 3.5 5.8 General stores; 31 25.6 -5.8 -3.5 Signal store room; 17.9 14.1 -2.7 2.7 Construction and repair stores; 13.9 9.1 -1.8 1.8 Hawsers and cordage
shaft: 112 110.1 3.3 5.4 Shaft alley; 112 110.1 -5.4 -3.3 Shaft alley; 109.9 104.2 3.2 6.3 Shaft alley; 109.9 104.2 -6.3 -3.2 Shaft alley, electric fire pump
oil: 115 112.1 3.3 4.9 Fuel oil; 115 112.1 -4.9 -3.3 Fuel oil; 84 77.8 7.6 11.7 Fuel oil; 84 77.8 -11.7 -7.6 Fuel oil; 77.6 73.1 10.2 11.7 Fuel oil; 77.6 73.1 -11.7 -10.2 Fuel oil; 73 69.1 8.9 11.7 Fuel oil; 73 69.1 -11.7 -8.9 Fuel oil; 68.9 65.2 8.9 11.7 Fuel oil; 68.9 65.2 -11.7 -8.9 Fuel oil; 65 60.7 8.9 11.7 Fuel oil; 65 60.7 -11.7 -8.9 Fuel oil; 60.5 55.6 8.9 11.7 Fuel oil; 60.5 55.6 -11.7 -8.9 Fuel oil; 55.5 51.2 8.9 11.7 Fuel oil; 55.5 51.2 -11.7 -8.9 Fuel oil; 51.5 47.8 0.1 3.7 Fuel oil; 51.5 47.8 -3.7 -0.1 Fuel oil; 51.5 47.8 3.8 7.2 Fuel oil; 51.5 47.8 -7.2 -3.8 Fuel oil; 51 47.2 7.5 11.3 Fuel oil; 51 47.2 -11.3 -7.5 Fuel oil
shops: 84 77.8 -7.2 -4.5 Electric fire pump, dynamo workshop
passage: 89 84.2 -0.4 0.4 Wiring passage; 26 24.5 -3.2 3.2 Passage
magazine: 47 41.2 7.5 10.3 40 mm magazine and handling room; 47 41.2 -10.3 -7.5 40 mm magazine and handling room
pumps: 47 42 -7.2 -4.7 Emergency electric fire pump stores; 31 26.1 0.1 3.2 Emergency electric fire pump
water: 24.3 21.2 0.1 3.2 Fresh water; 24.3 21.2 -3.2 -0.1 Fresh water; 21 18 0.1 3.2 Fresh water; 21 18 -3.2 -0.1 Fresh water
gas: 9 5.1 -1.1 1.1 Gasoline tanks`
}
/** [kind, frame aft, frame forward, starboard, port, name] */
export const rooms=Object.fromEntries(Object.entries(text).map(([deck,lines])=>[deck,lines.split('\n').flatMap(l=>{const [id,...rest]=l.split(': ');return rest.join(': ').split('; ').map(r=>{const [a,b,y,y2,...name]=r.split(' ');return [id,+a,+b,+y,+y2,name.join(' ')]})})]))
