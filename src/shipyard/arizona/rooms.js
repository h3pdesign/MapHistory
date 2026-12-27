/**
 * The rooms of the Arizona, read from sheets 3 to 5 of her plans of 1941. A line holds the rooms of one kind, each as frame aft, frame forward,
 * metres from the middle at starboard and at port (negative is starboard), name as on the plan.
 */
const text={
  super:`cabins: 66.6 63.9 0.5 3 State room; 66.6 63.9 -4.6 -2.1 State room
offices: 66.6 63.9 -2.1 0.5 Navigator’s office
magazine: 62.7 60.1 -2.6 1.1 Clipping room, 1.1-inch
uptake: 58.7 56.7 0.5 4 Vent; 58.7 56.7 -1.9 0.5 Vent; 58.7 56.7 -5.6 -2 Vent
conning: 56.2 53 -4 2.4 Conning tower, armoured tubes`,
  upper:`stores: 93.7 90.9 -1.7 1.4 Vegetable locker, table locker; 90.9 88 -3.8 -1.8 Acid bottle stowage; 80 78 3.7 6.1 Diving gear; 78 75 -3.6 -1.1 Tools and stores; 58.5 56.5 4.8 6.1 Lucky bag, lost property
galley: 90.9 86.9 0.9 3.5 Potato peeling room; 86 80 -6.3 6.1 Crew’s galley; 80 78 -4 -1.1 Pans and kettles; 64.1 60.1 -3.7 6.1 Bakery; 64.1 60.1 -6.3 -3.8 Bread room
uptake: 89 86.9 -1.1 0.9 Vent trunk; 87.9 87 6.1 8.1 Vent; 87.9 87 -8.3 -6.4 Vent; 80 78 1.4 3.6 Vent trunk; 80 78 -6.3 -4 Vent trunk; 71.7 66.9 -3 2.9 Uptake; 58.5 56.5 1 4.8 Vent; 58.5 56.5 -1.5 1 Vent; 58.5 56.5 -5.1 -1.6 Vent
passage: 80 78 -1 1.3 Passage; 60 58.5 -6.3 6.1 Passage
shops: 78 75 0.9 6.1 Butcher’s shop; 75 64.1 3 6.1 Foundry; 75 64.1 -6.3 -3.1 Metalsmith’s shop
magazine: 78 75 -6.3 -3.7 Ordnance tool room
lift: 75.9 75 -1 0.9 Dumb waiter
conning: 55.9 52.7 -2.7 2.7 Conning tower, armoured tubes
crew: 87.9 78.8 8.1 9.8 Crew space, 5-inch gun 10; 78 71.2 8.7 11.9 Crew space, 5-inch gun 8; 71.1 63.1 6.2 13.8 Crew space, 5-inch gun 6; 63 56 6.2 11.7 Crew space, 5-inch gun 4; 56 50.1 3.2 6.8 Crew space, 5-inch gun 2; 87.9 78.8 -9.9 -8.4 Crew space, 5-inch gun 9; 78 71.2 -11.7 -8.8 Crew space, 5-inch gun 7; 71.1 63.1 -14 -6.4 Crew space, 5-inch gun 5; 63 56 -11.7 -6.4 Crew space, 5-inch gun 3; 56 50.1 -7 -3.7 Crew space, 5-inch gun 1`,
  main:`stores: 93.5 91 -1.4 1.7 Vegetable locker; 81 80 0 1.3 Lamp locker; 81 80 -1.1 -0 Parachute locker; 81 80 -3.6 -2.4 Fire and rescue locker; 32.1 31.1 -6.3 -4 Storeroom; 23 20 -2.9 1.3 Paint issue room; 5 1.2 -0.9 0.9 Sand locker
officers: 87.9 81 10.5 14 Executive officer’s office; 87 84 6.6 7.9 Ladies’ retiring room
uptake: 87.9 87 6.1 7.9 Vent; 87.9 86.9 -1 1.2 Vent; 87.9 87 -7.9 -6.1 Vent; 80 78 1.6 4 Vent trunk; 80 78 -6.3 -3.9 Vent trunk; 73.1 65.3 -4 4.2 Uptake, skylight and fresh water tank; 58.5 56.5 1.2 4.8 Vent; 58.5 56.5 -1.1 1.1 Vent; 58.5 56.5 -4.7 -1.2 Vent
mess: 86.8 84 0 6.5 Crew’s reading and reception room; 77.9 75 -5.6 5.9 General mess and condiment issuing room; 30.3 24.1 -1.6 1.8 Mess of the chief petty officers
offices: 86.8 84 -5.2 -0 Gunnery officer’s office; 87.9 86.8 -13.9 -12 Deck office; 83.9 81.9 -13.9 -10.4 First sergeant of marines; 56.5 52.1 3.4 6.4 Post office; 59.9 58.3 10.7 13.9 Bookkeeper of the ship’s store; 59.9 58.1 -13.7 -10.6 Damage control office
shops: 87.9 84 -12 -10.4 Aviation workshop; 86.7 84 -13.9 -12 Optical shop; 59.9 58.1 9.1 10.6 Cobbler’s shop; 58 53.9 9 11.7 Ship’s service store; 58 53 -13 -10.4 Ship’s store; 53 51 -13 -10.3 Tailor’s shop
radio: 81 80 -2.3 -1.2 Field radio
lift: 75.7 75 -1 1.1 Dumb waiter
galley: 66.3 62.1 -3.4 3.4 Officers’ galley; 62 58.5 -6.5 6.4 Scullery; 57.4 53.9 11.8 13.8 Ice cream freezer; 53.9 51 9 13.8 Soda fountain; 32.1 29.1 1.9 6.3 C.P.O. pantry
conning: 56.5 52.8 -3.2 3.2 Conning tower, armoured tubes
magazine: 56.5 52.1 -7.5 -3.8 Armory
crew: 83.9 76 8.7 10.4 Crew space; 76 68.1 6.6 13.3 Crew space; 68 60.7 6.8 13.3 Crew space; 83.9 76 -10.4 -8.5 Crew space; 76 68.1 -13.2 -6.7 Crew space; 68 60.7 -13.2 -6.7 Crew space; 50.9 43.1 5.5 13.1 Crew space; 50.9 43.1 -13 -5.4 Crew space; 43.1 35.1 5.3 12.9 Crew space; 43.1 35.1 -12 -5.3 Crew space; 35 20 6.5 8.2 Crew space; 35 20 -7.8 -6.6 Crew space
windlass: 29 25.2 3.3 5.5 Windlass; 31 25.2 -5.4 -3.2 Windlass
service: 19.9 17.2 3.8 8.2 Crew’s toilets; 19.9 17.2 -2.6 2.7 Washroom of the chief petty officers; 19.9 17.2 -7.8 -3.7 Crew’s toilets; 15.9 9.1 2.8 6.4 Crew’s toilets; 17.1 9.1 -2.6 2.6 Crew’s washroom; 15.9 9.1 -6.3 -2.7 Crew’s toilets
trim: 9.1 5.1 -3.2 3.3 Running gear`,
  second:`radio: 146.8 145.1 0.2 2.2 Flag radio; 12 9 -2.5 -1.7 Radio repair shop
officers: 145.1 142 0.4 3.5 Flag secretary; 145.6 144.2 -1.4 0.4 Stateroom; 130.1 126.2 6 9.9 Wardroom officers’ staterooms L, M; 126.1 122.4 6 9.9 Executive officer’s cabin; 122.3 120.1 7.8 11.7 Executive officer’s stateroom; 124.1 121.9 0.1 3.2 Wardroom officer’s stateroom; 120.1 118.1 7.8 12 Stateroom J; 118 116.1 7.8 12.5 Stateroom I; 116.1 114 8.7 12.8 Stateroom H; 114 112 8.7 13 Stateroom G; 112 110 8.7 13.3 Stateroom F; 110 108 8.6 13.5 Stateroom 18; 108 106.1 8.6 13.8 Stateroom 16; 106 104.1 9 13.9 Stateroom 14; 104 102.1 9 14.1 Stateroom 12; 102 100.1 9.9 14.2 Stateroom 10; 100 98.1 9.9 14.3 Stateroom 8; 98 96.1 9.9 14.4 Stateroom 6; 96 94.1 9.9 14.4 Stateroom 4; 120.1 118.1 -12.1 -7.8 Stateroom D; 118.1 116.1 -12.5 -7.8 Stateroom C; 116.1 114 -12.8 -8.5 Stateroom B; 114 112 -13.1 -8.5 Stateroom A; 112 110 -13.3 -8.6 Stateroom 19; 110 108.1 -13.5 -8.6 Stateroom 17; 108 106.1 -13.7 -8.9 Stateroom 15; 106 104.1 -13.8 -8.9 Stateroom 13; 104 102.1 -13.9 -9.2 Stateroom 11; 102 100.1 -14 -9.2 Stateroom 9; 100.1 98.1 -14.1 -9.5 Stateroom 7; 98 96.1 -14.2 -9.5 Stateroom 5; 96.1 94.1 -14.3 -9.5 Stateroom 3; 118 113 4.8 7 Wardroom officer’s stateroom O; 118 114.1 -6.6 -4.8 Stateroom N; 113.8 111.9 -3 0.3 Junior officers’ stateroom 27; 114 111.9 -7.1 -3 Junior officers’ stateroom 25; 107.1 104.1 -7.3 -4.9 Junior officers’ stateroom 23; 99.3 96.1 0.1 6.5 Junior officers’ quarters; 99.3 97.6 -5.8 -1.8 Junior officers’ stateroom 21; 94.1 91.1 9.9 14.6 Stateroom 2; 93.5 91.1 -13.9 -9.6 Stateroom 1
offices: 145.1 142 -3.8 -1.5 Division of marines office; 91 87.1 9.8 14.5 Flag office; 87.1 84.1 9.8 14.5 First lieutenant’s office; 78.3 75.9 11.9 14.4 Chaplain’s office; 78.3 75.9 9.8 11.9 Library; 91 88.2 -14 -9.6 Captain’s office; 88.1 84.1 -14.1 -9.6 Engineer’s office and log room; 84 80.1 -14.1 -9.7 Disbursing office; 80 75.9 -14.1 -9.7 Supply office; 38.3 36.5 8.3 12.5 Chief master at arms
mess: 142 130.1 -0.4 6.6 Wardroom mess room; 96 89.8 0.1 6.5 Warrant officers’ mess; 97.5 89.8 -8 -1.8 Junior officers’ mess; 84 78.4 9.8 14.4 Crew’s reading and reception room; 25 20.1 -6.9 1.2 Quarters of the chief petty officers; 20 14.1 -5.4 5.7 Quarters of the chief petty officers
passage: 142 130.1 -1.8 -0.6 Passage; 87 81.1 -2.3 2.6 Passage and lockers; 14 12.1 -3.4 3.7 Passage
admiral: 142 140.5 -4.9 -1.9 Admiral’s bath; 140.5 137.1 -6.2 -1.9 Admiral’s stateroom; 137.1 130.1 -8.5 -1.9 Admiral’s cabin
service: 122.3 120.1 6 7.8 Shower and toilet; 113 111.7 3 7 Ladies’ room; 111.7 111 0.4 7 Wardroom officers’ bath; 111 109.7 2 7 Showers and toilets; 101.5 100.1 0.9 6.5 Warrant officers’ bath; 101.5 100.1 -6.7 0.9 Junior officers’ bath; 87 81 2.6 6.5 Firemen’s washroom; 87 80.1 -6.3 -2.4 Crew’s and firemen’s washroom; 60.8 56.5 4.9 7.4 Petty officers’ washroom; 56.4 53.9 3.8 7.4 Mess attendants’ washroom; 52 49.1 -10 -7.4 Laundry receiving room; 45.5 39 -12.3 -7.4 Laundry; 38.9 37.1 -12 -7.4 Laundry delivery room; 37 35 -11.6 -7.5 Press shop
galley: 130 127.1 -0.8 3.2 Wardroom pantry; 124.1 121.8 -2.4 0 Admiral’s pantry; 124.1 121.2 -4 -2.5 Captain’s pantry; 90.8 89.1 1.2 5.5 Warrant officers’ pantry; 90.8 89.1 -5.4 -1.3 Junior officers’ pantry
captain: 130 126.2 -9.7 -5.3 Captain’s stateroom; 126.2 120.1 -10.5 -6.1 Captain’s cabin
uptake: 111 109.8 -5.3 -4.3 Vent; 100.1 99.3 1.3 4 Vent; 88.1 87.1 5.4 8 Vent; 88.1 87.1 -1.3 1.3 Vent; 88.1 87.1 -8 -5.4 Vent; 80.9 80 1.4 5.5 Vent; 81.1 79.8 -2.4 0.2 Vent; 77.7 76.1 3.7 6.3 Vent; 77.7 76.1 -6.3 -3.7 Vent; 71.9 69.9 4.8 6.8 Vent; 71.9 70.1 -6.4 -4.4 Vent; 76.2 74.9 0.9 2.6 Vent; 74.2 63.8 -4.3 4.5 Uptake; 63.1 61.9 0.8 2.3 Vent; 63.1 61.9 -2.4 -0.7 Vent; 61.3 59.7 3.3 5.7 Vent; 61.3 59.7 -5.8 -3.3 Vent; 59.9 59 -1.3 0.3 Vent; 58.2 56.7 -0.9 1.3 Plate over a vent; 57.8 56.5 1.4 2.9 Vent; 57.8 56.5 -3 -1.3 Vent
shops: 107.1 105.2 4.8 7 Officers’ barber shop; 88.1 87.1 1.4 5.3 Engineers’ laboratory; 59.6 53.9 -7.2 -4.8 Print office; 59.9 53.9 10.9 14.6 Crew’s barber shop; 45.4 38.3 8.5 12.4 Shipfitters’ shop; 43.3 36.6 -4.4 4.7 Carpenter’s workshop
lift: 99.6 98.8 -0.9 0.9 Trunk to the general workshop
stores: 88.1 87.1 -5.3 -1.3 Linen locker; 80.9 78 3.9 6.5 Locker; 47.8 46.1 11.2 13.7 Tool room; 44.8 42.9 12.4 13.2 Work bench; 12 9 0.2 3 Laundry storeroom; 12 9 -1.6 0.2 Chief petty officers’ stores; 9 5 -1.3 1.6 Boatswain’s stores
conning: 56.4 52.7 -3.2 3.4 Conning tower, armoured tubes
crew: 75.9 68 10.1 14.1 Crew space; 67.9 60.6 10.1 14.1 Crew space; 75.9 68 -13.2 -8.4 Crew space; 67.9 52 -13.2 -8.4 Crew space; 25 20.1 1.3 7.1 Bunk room of the chief petty officers
sick: 36.5 33.9 8.3 12.1 Dental office; 33.8 31.7 6.4 11.5 Isolation ward; 31.6 29 7.9 10.8 Sick bay bath; 31.6 29 6.4 7.8 Prophylactic room and shower; 34.9 33 -11.2 -7.5 Surgeon’s examination room; 32.9 31.3 -10.9 -7.5 Dispensary; 31.3 28.1 -10.1 -6.1 Operating room; 28.9 25.1 -6 8.7 Sick bay
water: 4.6 1.3 -0.4 0.4 Peak tank`,
  third:`steering: 145.9 144.7 -2.2 2.3 Hoisting gear of the crane
officers: 144.6 142 0.9 3 Stateroom FF; 144.6 142 -3.2 -0.7 Stateroom X; 141.9 139.9 0.9 4.3 Stateroom EE; 139.8 137.9 0.9 5.4 Stateroom DD; 137.9 135.9 1.5 6.4 Stateroom CC; 135.8 134 1.5 7.2 Stateroom BB; 141.9 139.9 -4.8 -0.8 Stateroom W; 139.8 137.9 -5.8 -0.8 Stateroom V; 137.9 135.9 -6.6 -1.7 Stateroom U; 135.8 134 -7.4 -1.7 Stateroom T; 134 131.1 4.5 8.2 Stateroom AA; 131.1 129.2 4.5 8.8 Stateroom Z; 129.1 126.9 4.5 9.7 Stateroom Y; 134 131.9 0.8 4.4 Stateroom II; 134 131.9 -4.2 -1.1 Stateroom HH; 128.9 126.9 -4.2 -0.7 Stateroom GG; 134 131.1 -8.4 -4.3 Stateroom S; 131.1 129.2 -9.2 -4.3 Stateroom R; 129.1 126.9 -8.1 -4.3 Stateroom O
passage: 141.9 134 -0.7 0.8 Passage; 79.9 78 1.9 6.4 Trunks to the dynamo rooms; 79.9 78 -6.4 -3.9 Trunk to the evaporators; 77.9 75 1 5.8 Passage and trunk; 63.3 60 1 5.8 Passage and trunk; 77.9 60 -0.7 0.9 Firemen’s passage; 77.9 75 -5.7 -0.8 Passage and trunk; 63.3 60 -5.7 -0.8 Passage and trunk; 37.1 34 -7.6 -6.1 Passage
mess: 131.9 128.9 -4.2 4.4 Lower wardroom; 125.3 121.1 1.5 5.9 Compartment of the mess attendants
radio: 129.1 126.9 -9.9 -8.2 Radio stores; 111.9 110 -3.6 3.6 Radio school room; 98.9 89.4 -14.4 -9.4 Radio transmitter room; 63 60 11.6 14.6 Auxiliary radio station
sick: 126.9 124.9 6.4 10.3 Battle dressing stores; 84.8 80 -3.9 -1 Dressing station amidships; 40 37.2 6.4 9.5 Battle dressing stores
stores: 124.9 114.9 9.3 11.8 Provisions; 124.9 120.1 6.9 9.3 Provisions; 126.9 123.9 -8.7 -6.3 Canvas stores; 123.8 114.9 -12.1 -9.2 Provisions; 109 103 9.7 13.9 Electrical supplies and tool issuing room; 114.8 103 -13.8 -9.4 Provisions; 102.9 100.5 9.6 14.4 Peacoat locker; 102.9 99 -14.1 -9.5 Aft air compressor room; 97.5 89.4 9.4 14.5 Stores and equipment of construction and repair; 88 84.8 4.1 7.9 Blower room; 88 84.8 -7.4 -3.9 Blower room; 84.8 80 4 8.1 Blowers; 79.9 78 -3.8 1.8 Canvas stores; 77.9 70 11.6 14.6 Awnings and hammocks; 70 64.1 11.6 14.6 Sail locker; 77.9 70 -14.5 -11.4 Ordnance stores; 70 60 -14.4 -11.4 Ordnance stores; 57.6 51.6 9.3 14.4 Clothing and small stores; 51.5 48 9.3 14 Issuing room for small stores; 56.7 48 -14 -9.3 Bulk provisions; 48 44 6.9 13.7 Air compressor for the 14-inch guns; 48 36.5 -13.2 -6.9 Main issuing room; 43.9 40 7.1 13.1 Lumber stowage; 45.3 37.2 -12.6 -6.2 Main issuing room; 37.1 34 -10.7 -7.7 Issuing room; 34 30.1 -10.1 -6.1 Stores; 30 26.6 -9.5 9.4 Metal and lumber stores; 20.1 17.2 -5.6 5.7 Paint stores; 17.2 14.2 -0.5 4 Paint mixing room; 17.2 14.2 -4.2 -0.6 Paint stores; 14.1 9.2 -2.4 2.4 Stores
windlass: 125.3 121.8 -1.2 1.5 Electric capstan; 91 88.1 4.1 7.9 Machine of the boat crane; 91 88.1 -7.4 -3.9 Machine of the boat crane; 26.6 20.2 -7.9 6.7 Anchor windlass room
crew: 125.3 115 -6.1 -4.8 Crew space, dressing station aft; 114.8 112.5 1.9 8.8 Crew space; 114.8 111.9 -9 -5.5 Crew space; 54.7 49.6 3.8 6.4 Crew space; 54.7 49.6 -6.7 -3.3 Crew space; 42.1 38 -5.9 6.1 Dressing station forward, repair party
shops: 114.8 109 9.3 13.1 Electrical repair shop; 102.9 98.1 -1.5 1.6 General workshop; 98.9 89.4 4.1 9.2 Workshop for the interior telephones; 98 89.4 -3.9 4 General workshop; 98.9 89.4 -9 -4 Engineers’ tool room; 92 89.3 9.5 14.7 Plumber’s shop; 91 88.1 -3.8 4 General workshop; 22.3 20.1 -0.8 4.4 Cobbler’s shop
uptake: 110.9 108.7 3.7 5.2 Vent; 110.9 108.7 -5.1 -3.6 Vent; 88 87 -1.5 1.5 Vent trunk; 80.9 80 -2.7 0.8 Vent trunk; 74.9 71.7 1 5.8 Uptake; 71.6 70 1 5.8 Trunk and passage; 70 66 1 5.8 Uptake; 66 63.3 1 5.8 Uptake; 74.9 71.7 -5.7 -0.8 Uptake; 71.6 70 -5.7 -0.8 Trunk and passage; 70 66 -5.7 -0.8 Uptake; 66 63.3 -5.7 -0.8 Uptake; 58.5 56.5 -1.2 1.4 Trunk to the dynamo room; 58.5 56.5 -2.8 -1.3 Vent trunk; 57.9 56.5 1.5 3.1 Vent trunk
oil: 100.5 97.5 9.4 14.4 Relay tanks for fuel oil; 59.9 56 -14.4 -9.6 Relay tanks for fuel oil
blower: 102.9 99.4 4.1 7.8 Blower room; 102.9 98.2 1.6 4 Blower room; 102.9 98.2 -3.9 -1.6 Blower room; 102.9 99.4 -7.5 -4.1 Blower room; 86.9 84.8 -3.9 4 Blower room; 59.9 58.5 -1.8 1.4 Blower room
cold: 88.9 81.4 9.7 13.7 Meat; 81.3 78 9.7 12.5 Butter, space for the cooling machine; 88 78 -14.4 -9.3 Wet provisions; 40 37.2 10.8 12.2 Refrigerated stores
generator: 64 63 11.6 14.6 Battery room
magazine: 77.9 60 6 11.5 Ammunition passage, port; 77.9 60 -11.3 -5.8 Ammunition passage, starboard; 59.9 49.6 6.6 8.5 Conveyors for 5-inch ammunition; 59.9 49.6 -8.6 -6.9 Conveyors for 5-inch ammunition
music: 59.9 57.8 9.4 14.6 Band room
conning: 56.5 52.4 -3.2 3.5 Conning tower, armoured tubes
prison: 37.1 34 6.4 11.5 Prison with four cells; 34 30.1 6.4 10.6 Detention cell
gas: 9.1 5.2 -1.4 1.3 Running gear and measuring tank for petrol
void: 5.1 0.8 -0.6 0.5 Cofferdam`,
  first:`magazine: 126.9 122.5 4.5 7.6 Aerial bombs and wrecking mines; 126.9 125.3 0.7 1.9 Bomb fuzes; 122.4 119.9 2.7 6.4 Small arms magazine; 122.4 119.9 7.5 8.5 Machine gun ammunition, .50 calibre; 118.8 114.9 3.6 8.6 Powder for the 14-inch guns; 114.8 108.8 3.6 9.1 Powder for the 14-inch guns; 108.8 103.8 3.6 10.4 Powder for the 14-inch guns; 112.8 108.8 -1.9 2.1 Powder for the 14-inch guns; 118.8 114.9 -8.5 -3.5 Powder for the 14-inch guns; 114.8 108.8 -9.2 -3.5 Powder for the 14-inch guns; 108.8 103.8 -10.3 -3.5 Powder for the 14-inch guns; 58 49.5 8.3 10.9 Powder for the 5-inch guns; 51 48.1 0.1 3.4 Ammunition, 1.1-inch; 51 48.1 -3.1 0 Ammunition, 1.1-inch; 53.9 49.6 -10.1 -3.2 Powder for the 5-inch guns; 48 43.1 3.5 10.3 Powder for the 14-inch guns; 43 37 3.5 9.4 Powder for the 14-inch guns; 37 31.1 3.5 8.1 Powder for the 14-inch guns; 43 40.6 -1.6 1.9 Small arms magazine; 39 37 -1.6 1.9 Black powder magazine; 48 43.1 -10.5 -3.2 Powder for the 14-inch guns; 43 37 -9.8 -3.2 Powder for the 14-inch guns; 37 31.1 -8.5 -3.2 Powder for the 14-inch guns; 30.1 28.1 0.5 4.3 Machine gun ammunition, .50 calibre
handing: 126.9 122.5 2 4.5 Handling room; 119.8 114.9 -3.4 3.5 Handling room of turret 4; 108.8 102.8 -3.4 3.5 Handling room of turret 3; 60 58.1 8.3 11.1 5-inch handling room; 49.5 48.1 3.5 10.7 5-inch handling room; 52.7 51.1 -3.1 3.4 1.1-inch handling room; 60 54 -10.7 -8.1 5-inch handling room; 49.5 48.1 -10.4 -3.2 5-inch handling room; 48 43.1 -3.2 3.4 Handling room of turret 2; 37 32.1 -3.2 3.4 Handling room of turret 1
gyro: 125.3 121.9 -0.6 1.9 After gyro compass
stores: 126.9 124.9 -4.5 -0.7 Captain’s stores; 126.9 122.9 -7.2 -4.5 Wardroom stores; 122.8 119.9 -6.4 -0.6 Aviation stores; 122.8 119.9 -8.3 -6.8 Wardroom stores; 84.9 77.9 6.5 11.4 Officers’ trunk room; 84.9 77.9 -11.4 -6.4 Engineers’ stores; 30.1 23.1 4.3 5.7 Stores; 28.1 23.1 3.5 4.3 Stores; 28.1 23.1 0 3.4 Electrical stores; 28.1 23.1 -3.2 -0.1 Electrical stores; 30.1 23.1 -5.5 -3.2 Stores of the marines; 20.1 14.1 -4.3 4.1 Stores; 130.8 128 3.7 6 Navigator’s stores
passage: 124.8 122.9 -4.5 -0.7 Passage; 119.8 118.8 3.6 8.5 Passage; 103.8 102.8 3.7 10.7 Passage; 114.8 112.9 -3.4 3.5 Passage; 119.8 118.8 -8.4 -3.5 Passage; 103.8 102.8 -10.8 -3.5 Passage; 102.7 85 -0.5 0.7 Aft wiring passage; 79.9 77.9 1.5 6.4 Trunks to the dynamo rooms; 77.8 60.1 -0.9 0.9 Forward wiring passage; 58.5 56.5 -1.1 1.5 Trunk to the dynamo room; 43 37 2 3.4 Passage; 40.6 39.1 -1.6 1.9 Passage; 43 37 -3.2 -1.6 Passage; 32.1 30.2 0.8 3.4 Passage; 32.1 30.2 -3.2 -0.7 Passage; 31.1 30.2 3.5 6.9 Passage; 31.1 30.2 -7.3 -3.2 Passage; 30.1 28.1 -3.2 0.4 Passage; 21 20.1 -3.3 3.1 Passage
void: 126.9 119.9 9.2 10.4 Void; 126.9 119.9 -9.7 -8.4 Void
turbine: 102.7 85 4.8 11.3 Port engine room; 98.9 85 0.8 4.7 Centre engine room, port half; 98.9 85 -4.6 -0.5 Centre engine room, starboard half; 102.7 85 -11 -4.7 Starboard engine room
switches: 84.9 79.9 4 6.4 Rheostats of the searchlights; 32.1 30.2 -0.7 0.8 Switch room; 128.2 127 0.6 3.9 Rheostats
generator: 84.9 77.9 -4 1.4 After distribution room; 60 56.5 1.6 8.3 Forward distribution room
pumps: 84.9 77.9 -6.4 -4 Trunk to the evaporators; 77.8 71.9 1 2.2 Pump room 3; 71.8 65.9 1 2.2 Pump room 2; 65.9 60.1 1 2.2 Pump room 1; 77.8 71.9 -2.1 -1 Pump room 3; 71.8 65.9 -2.1 -1 Pump room 2; 65.9 60.1 -2.1 -1 Pump room 1
blower: 77.8 71.9 8.2 10.4 Blower room 6; 71.8 65.9 8.2 10.4 Blower room 4; 65.9 60.1 8.2 10.4 Blower room 2; 77.8 71.9 -10.4 -7.9 Blower room 5; 71.8 65.9 -10.4 -7.9 Blower room 3; 65.9 60.1 -10.4 -7.9 Blower room 1; 60 56.5 -3.1 -1.1 Blowers
boiler: 77.8 71.9 2.6 8.1 Boiler room 6; 71.8 65.9 2.6 8.1 Boiler room 4; 65.9 60.1 2.6 8.1 Boiler room 2; 77.8 71.9 -7.9 -2.7 Boiler room 5; 71.8 65.9 -7.9 -2.7 Boiler room 3; 65.9 60.1 -7.9 -2.7 Boiler room 1
radio: 56.4 49.5 3.5 8.3 Interior communication room; 60 58.1 -8 -3.2 Main communication room; 58 54 -8 -3.2 Main radio central
control: 56.4 52.7 -3.1 3.4 Central station
chain: 23.1 21.1 1.5 3.3 Chain locker; 23.1 21.1 -1.1 1.4 Chain locker; 23.1 21.1 -3.8 -1.1 Chain locker
oil: 14.1 9.1 -2.4 2.6 Oil room
gas: 9 5.1 -1.7 1.9 Running gear of the petrol tanks
water: 5 -0.4 -0.8 0.8 Peak tank
steering: 142.8 134.9 -2.8 2.9 Tiller room; 134.8 126.9 0 3.6 Steering motor room; 134.8 126.9 -5.9 -0 Hand steering room`,
  platform:`oil: 134.8 126.9 -6.8 6.7 Emergency fuel oil
void: 126.8 119.9 3.7 8.1 Voids; 126.8 119.9 -7.5 -3.5 Voids
stores: 126.8 124.8 -0.6 3.6 Compressed air bottles; 124.8 119.9 -0.6 3.6 Chemical defence equipment; 126.8 119.9 -3.4 -0.7 First lieutenant’s stores; 119.8 115 3.7 7.1 Provisions; 118.8 115 0.1 3.6 Stores of the ship’s store; 118.8 115 -3.4 0 Admiral’s stores; 118.8 115 -5.6 -3.5 Gunner’s stores; 116.8 115 -8 -5.7 Stores of junior and warrant officers; 60 54 6.9 11.2 Bulk provisions; 47.9 43.2 3.1 10.2 Storeroom; 47.9 43.2 -3.4 3 Storeroom; 47.9 43.2 -10.1 -3.5 Stores of the ship’s store; 43.1 37.2 3.1 9.3 Stores; 43.1 40.2 -3.4 3 Stores; 39.1 37.2 -3.4 3 Stores; 43.1 37.2 -9.2 -3.5 Stores; 37.1 32.3 -3.3 3 Suitcases and trunks of the chief petty officers; 37.1 30.2 -8 -3.4 Stores of the marines; 30.1 23.1 0 3 Air compressors; 29.1 25.1 3.1 6 Stores; 28.8 23.1 -4.5 -0 Stores; 20.1 14.2 -4.2 3.5 Stores; 14.1 9.3 -2.4 2.1 Stores
passage: 119.8 118.9 -3.4 3.6 Passage; 112.9 111.9 0.6 3.7 Trunk; 103.9 102.9 -10.7 11 Passage; 40.1 39.2 -3.4 3 Passage; 32.2 30.2 -3.3 3 Passage; 30.1 28.8 -3.6 -0.1 Passage
magazine: 114.9 108.9 3.8 8.1 Ammunition, 5-inch anti-aircraft; 114.9 112.9 0.1 3.7 Catapult charges; 114.9 108.9 -3.4 -0 Ammunition, 5-inch anti-aircraft; 114.9 108.9 -8.1 -3.5 Ammunition, 5-inch anti-aircraft; 108.9 104 3.8 6.9 Ammunition, 5-inch anti-aircraft; 108.9 104 1.3 3.7 Ammunition, 5-inch anti-aircraft; 108.9 104 -6.8 -3.5 Ammunition, 5-inch anti-aircraft; 54 49.6 3.9 10.7 Powder for the 5-inch guns
handing: 108.9 104 9 10.6 5-inch handling room; 108.9 104 -10.3 -8.6 5-inch handling room; 49.5 48.1 3.6 9.3 5-inch handling room
steering: 108.9 104 -3.4 1.3 Steam steering gear
cold: 84.9 78 4.1 11.2 Ice machine room
generator: 84.9 78 -3.7 4 After dynamo room; 60 54 -4 4.1 Forward dynamo room; 60 55.1 -6.6 -4.4 Battery charging panels; 60 54 -10.7 -6.6 Storage battery room
pumps: 84.9 78 -11 -3.8 Evaporator room
switches: 60 56.1 4.5 6.8 Rheostats of the forward searchlights
plot: 54 48 -9.7 3.5 Plotting room
sick: 37.1 30.2 3.1 8.1 Medical stores
chain: 23.1 20.2 1.2 3 Chain locker; 23.1 20.2 -1.4 1.1 Chain locker; 23.1 20.2 -2.8 -1.5 Chain locker
gas: 9.2 5.4 -1.4 1.5 Petrol tanks
water: 5.2 -0.5 -0.7 0.7 Peak tank`,
  hold:`water: 141.1 135.1 -0.7 0.4 Peak tank; 37 30.1 3.2 7.7 Fresh water; 37 30.1 -7.6 -3.2 Fresh water; 4.8 -1.1 -0.7 0.7 Peak tank
oil: 135 127 -3.6 3.5 Emergency fuel oil; 126.9 121 2.2 7.9 Emergency fuel oil; 126.9 120.1 -1.9 2.1 Fuel oil; 126.9 121 -7.7 -2 Emergency fuel oil; 117.9 115.1 4.5 6.6 Emergency fuel oil; 117.9 115.1 -6.2 -4 Emergency fuel oil; 118.9 115.1 -1.2 1.7 Emergency fuel oil; 114.9 109.2 -1.2 1.7 Emergency fuel oil; 114.9 109.2 4.5 6.6 Emergency fuel oil; 114.9 109.2 -6.2 -4 Emergency fuel oil; 109.1 104.1 -1.2 1.7 Emergency fuel oil; 109.1 104.1 4.5 6.6 Emergency fuel oil; 109.1 104.1 -6.2 -4 Emergency fuel oil; 84.5 78.6 4.8 11.3 Fuel oil; 59.5 54.1 5.9 11.4 Fuel oil; 59.5 54.1 -10.9 -6.3 Fuel oil; 53.5 48.1 3.7 11 Fuel oil; 53.5 48.1 1.4 3.3 Fuel oil; 53.5 48.1 -1.1 1.4 Diesel oil; 53.5 48.1 -3.5 -1.2 Fuel oil; 53.5 48.1 -10.8 -3.8 Fuel oil; 48 43 3.1 10.5 Fuel oil; 48 43 -0 3 Fuel oil; 48 43 -3.1 -0.1 Fuel oil; 48 43 -10.4 -3.2 Fuel oil; 42.9 37.6 3.1 9.7 Fuel oil; 42.9 37.6 -0 3 Fuel oil; 42.9 37.6 -3.1 -0.1 Fuel oil; 42.9 37.6 -9.7 -3.2 Fuel oil
void: 120 118 4 8.9 Void; 120 118 -8.5 -3.5 Void; 120 119 -1.9 2.1 Drainage tank; 23 20.1 1.4 3.9 Drainage tank
shaft: 120.9 103 2.3 3.8 Shaft alley 3; 120.9 103 -3.3 -2 Shaft alley 2; 114.9 109.2 7.3 8.8 Shaft alley 4; 114.9 109.2 -8.3 -6.8 Shaft alley 1; 109.1 103 7.4 11 Shaft alley 4; 109.1 103 -10.6 -6.8 Shaft alley 1
generator: 85 78 -4 3.9 After dynamo condensers; 60 54.1 -3.8 3.9 Forward dynamo condensers
pumps: 85 78 -11.3 -4.1 Evaporator pump room; 30 26.2 -5.9 -0.1 Pump room
stores: 37 32.1 -3.1 3.1 Mess gear and stores; 30 23.1 -0 5.8 Stores; 26.1 23.1 -4.8 -0.1 Stores; 23 20.1 -3.4 1.3 Paravane gear; 20 14.2 -4.7 4.9 Stores; 14.1 9.1 -3.1 3.4 Stores
passage: 32.1 30.1 -3.1 3.1 Passage
gas: 9 4.9 -2 2.1 Petrol tanks`
}
/** [kind, frame aft, frame forward, starboard, port, name] */
export const rooms=Object.fromEntries(Object.entries(text).map(([deck,lines])=>[deck,lines.split('\n').flatMap(l=>{const [id,...rest]=l.split(': ');return rest.join(': ').split('; ').map(r=>{const [a,b,y,y2,...name]=r.split(' ');return [id,+a,+b,+y,+y2,name.join(' ')]})})]))
