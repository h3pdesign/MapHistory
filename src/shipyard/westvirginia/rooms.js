/**
 * The rooms of the West Virginia, read from sheets 5 to 13 of her plans. A line holds the rooms of one kind, each as frame aft and forward,
 * metres from the middle at starboard and at port (negative is starboard), name as on the plan. = stands for one room on each side.
 */
const text={
  rangefinder:`control: 62.6 61.4 -1.2 1.2 Anti-aircraft fire control station`,
  bridge:`radio: 65.4 62.6 -1.6 1.6 Communication room
bridge: 62 58.5 -3.2 3.2 Pilot house`,
  signal:`flagBridge: 66 64.1 -2.7 2.7 Flag plot; 64 62 -2.4 -.1 Flag communication station
radio: 64 62 0 2.4 Flag radio room
bridge: 61.9 58.7 -1.4 1.4 Navigator’s chart house
control: 56.8 55 -1.3 1.3 Fire control booth
conning: 55 53.1 -3.4 3.4 Conning tower`,
  emergency:`officers: 66 64.1 3.8 6.4 Navigator’s emergency cabin
blower: =64 62.1 3.8 6.4 Air trunk
service: 66 64.8 -1.9 1.8 Bathroom; =64 62.1 2.6 3.7 Bathroom
passage: 64.7 62.1 -2 2 Passage
admiral: 62 60.1 0 3.8 Admiral’s emergency cabin; 66 64.1 -6.4 -3.8 Chief of staff’s emergency cabin
captain: 62 60.1 -3.8 -.1 Captain’s emergency cabin`,
  landing:`officers: 66 64.1 3.8 6.4 Chief machinist’s room; 62 60 0 3.8 Officer’s room; 62 60 -3.8 -.1 Officer’s room; 66 64.1 -6.4 -3.8 Officer’s room
blower: =64 62.1 3.8 6.4 Air trunk
service: 66 64.8 -1.8 1.8 Bathroom
offices: 64 62.1 2.5 3.7 Navigator’s office
passage: 64 62.1 -3.7 2.4 Passage`,
  super:`uptake: 87.9 84.1 -2.5 2.5 Funnel; 76.1 72 -2.5 2.5 Funnel
shops: 83 80 -3.1 3.1 Boat shop; 56.8 55 -3.3 -1.7 Gun repair workshop
magazine: =75.7 74.3 4.2 5.2 Ready ammunition locker; 69 68 2.3 5.6 Ready ammunition locker; 69.9 68 -5.7 -4.6 Ready ammunition locker; 56.8 55 1.7 3.3 Pyrotechnic stowage
stores: 75.5 73.3 -3.8 -2.9 Locker; 66 64.1 -6.3 -3.7 Machine gun armoury
service: 72 70.6 -1.3 1.3 Incinerator
officers: 66 64.1 3.7 6.2 Chief radio electrician’s room; 66 64.1 -3.6 1.4 Junior officers’ room; 62 60.1 0 3.6 Chief boatswain’s room; 62 60.1 -3.6 -.1 Chief gunner’s room
blower: =64 62.1 3.7 6.2 Air trunk
passage: 66 64.1 1.4 2.2 Passage; 64 62.1 -3.6 3.6 Passage
water: =61.8 60.9 3.7 5.8 Fresh water gravity tank
lift: 55 53.2 -1.1 1.1 Armoured tube; 58.8 57.2 -1.2 1.2 Stairs`,
  upper:`radio: 89 87.4 -1.7 1.4 Radio compass room
uptake: 87.6 84.2 -2.1 2.1 Funnel; 75.7 72.3 -2.1 2.1 Funnel
casemates: 87 79 4.9 9.5 Casemate 10; 87 79 -9.5 -5.1 Casemate 9; 78.8 73.1 7.7 12.9 Casemate 8; 73 65.1 7.2 11.4 Casemate 6; 78.8 73.1 -12.9 -7.7 Casemate 7; 73 65.1 -11.4 -7.2 Casemate 5; 65 57.9 6.4 8.8 Casemate 4; 65 57.9 -8.8 -6.2 Casemate 3; 56 50.5 3.6 7.3 Casemate 2; 56 50.5 -7.3 -3.6 Casemate 1
galley: 87 81 2.2 4.6 Officers’ galley; 84 81 -2.3 2.1 Officers’ galley; 87 81 -4.9 -2.5 Butcher’s shop; 78.9 75.8 -2.4 2.2 Bread room; 78.9 72.1 -7.1 -2.5 Bakery; 72 66.1 -7.1 7.1 Crew’s galley; 66 64.1 -6.1 -3.7 Potato peeling room; 66 62.1 -3.6 3.7 Crew’s galley
passage: 80.9 79 -4.8 4.6 Passage; 53 50 -1 1 Passage
windlass: =74.7 73.5 7.9 9.1 Boat crane
shops: 78.9 72.1 2.3 7.1 Forge, foundry and coppersmith’s shop; 57.8 56.1 -8.8 -6.5 Repair shop
stores: 66 64.1 3.8 6.3 Mess tray store; 56.8 55.2 -3.4 3.4 Gear locker
blower: =64 62.1 3.7 6.2 Air trunk
lift: 64 62.1 -1.4 1.1 Stairs; 58.6 57.1 -1.2 1.2 Stairs; 55 53.2 -1.1 1.1 Armoured tube
crew: 62 58.8 -3.6 3.7 Crew’s space
laundry: 57.8 56.1 6.6 8.7 Cobbler’s shop`,
  main:`stores: 96.1 92.9 -2.1 2.1 Vegetable locker; =88.8 87.1 3.4 4.7 Deck gear locker; 80 78.3 10.2 10.9 Cashier; 74.1 71.2 11 14.5 Ship’s service store; 87 84.8 7 7.8 Locker; 56.8 55.1 1.7 3.4 Lost property locker; 21 19.2 -3.3 -1.5 Lamp room; 9 5.1 1.2 3.9 Tackle locker; 9 5.1 -3.9 -1.6 Running gear locker; 5 -3.4 -1.3 1.3 Sand locker
shops: 92.6 90.6 5.4 8.8 Film projection house; 50.8 43.1 8.8 13.7 Carpenter’s shop; 41.6 38.4 -4 4 Shipfitters’ shop and repair station I
blower: 92.5 90.6 -7.8 -5.4 Air trunk; =64 62.1 3.7 6.1 Air trunk
control: 89.9 87.9 -1.9 1.9 Secondary battery signal station
uptake: 88.7 83.4 -2.8 2.8 Uptakes; 76.7 71.4 -2.8 2.8 Uptakes
offices: 87 84.1 10.1 14.5 Paymaster’s office; 84 80.1 10.1 14.6 Supply office; 87 84.9 -8.1 -5.6 Chaplain’s office; 87 84.1 -12.4 -10.3 First lieutenant’s office; 87 85.8 -14.5 -12.5 Deck office; 84 80.1 -14.6 -10.3 Executive officer’s office; 80 77.5 -14.6 -10.3 Damage control office; 56.8 55.1 -3.3 -1.8 Ship’s service office
mess: 80 76.2 11 14.6 Soda fountain; 83.3 80.6 -7 3.1 Crew’s reception and reading room; 66 60.1 -3.6 3.6 Chief petty officers’ mess; =62 59.8 3.7 8.7 Chief petty officers’ mess
laundry: 76.1 74.2 11 14.6 Clothes pressing shop; 77.4 74.2 -14.6 -11.2 Laundry distribution; 79 76.8 1.2 3.6 Laundry receiving room; 79 70.1 -7.1 -3.5 Laundry
service: 87 80.6 3.3 6.9 Crew’s lavatories; 84.9 83.4 1.9 3.1 Ladies’ retiring room; 20 17.7 3.4 7.7 Mess attendants’ washroom; 17.6 16 3.4 7.1 Lavatory; =18.1 16 1.1 3.3 Urinals; 21 18.2 -8.1 -3.4 Chief petty officers’ washroom; 18.1 16 -6.7 -3.4 Chief petty officers’ washroom; =15.9 11.5 1.1 5.8 Crew’s lavatories; 11.4 9 -4.6 4.6 Crew’s washroom
crew: 87 80.4 7.1 10 Crew’s space; 87 74.8 -10.2 -7.2 Crew’s space; 80.3 79.2 -6.8 6.8 Crew’s space; 71 51 9.3 14 Crew’s space; 74 51 -14 -9.4 Crew’s space; 53.6 50.9 -5.7 -2.6 Band room; 59.6 53 3.5 7.7 Crew’s space; 50.8 30.1 5.1 8.7 Crew’s space; 50.8 30.1 -10.6 -5.1 Crew’s space; 30 21.1 -8.9 8.9 Crew’s space
galley: 79 70.1 3.7 7.1 General mess pantry; 70 66.1 4.4 7.1 Food issuing room; 70 66.1 -7.1 4.2 Food issuing room; =66 64.1 3.7 6.1 Pantry
windlass: =74.8 73.6 7.9 9.1 Boat crane
lift: 58.6 57.1 -1.1 1.1 Stairs; 54.9 53.3 -1.1 1.1 Armoured tube; 51.2 50.6 -1 1.1 Stairs; 8.9 7 -1.5 1.1 Trunk
passage: 18.1 11.5 -1 1 Passage`,
  second:`windlass: 149.7 147.1 -1.2 1.2 Windlass room; =74.8 73.6 7.8 9 Boat crane
admiral: 147 144.4 -2.1 2.2 Admiral’s reception room; 144.3 142.1 1.4 3.9 Admiral’s bathroom; 142 139 .5 5.1 Admiral’s sleeping cabin; 138.9 131.1 .8 6.6 Admiral’s cabin; 131 129.3 5.8 9.8 Chief of staff’s sleeping cabin; 129.2 125.4 6 10.2 Chief of staff’s cabin; 131 129 4 5.7 Chief of staff’s bathroom; 127 123.8 1 3.7 Admiral’s pantry; 125.3 119.8 8.4 11.3 Flag office; 123.5 119.8 6 8.3 Flag office; 106.7 105 -13.9 -8 Flag lieutenant’s room
officers: 144.3 142.1 -3.9 -1.8 Spare cabin; 127 125.4 -10.8 -6.2 Officer’s room; 125.3 123.7 -11.2 -6.2 Officer’s room; 123.6 121.9 -11.6 -6.2 Officer’s room; 121.8 120.1 -12 -6.2 Gunnery officer’s room; 120 118.1 -12.4 -7.3 Engineer officer’s room; 118 116.1 -12.6 -7.9 Supply officer’s room; 116 114.1 -12.9 -8 Medical officer’s room; 113.9 112 -13.1 -8 Damage control officer’s room; 106.5 104.7 9 13.9 Officer’s room; 104.6 103 9 14.1 Marine officer’s room; 102.9 101.3 9 14.2 Officer’s room; 101.2 99.5 9.6 14.3 Officer’s room; 99.4 97.8 9.6 14.4 Officer’s room; 97.7 96 9.6 14.5 Officer’s room; 95.9 94.2 9.6 14.5 Officer’s room; 94.1 92.5 9.6 14.5 Officer’s room; 92.4 90.9 9.6 14.5 Warrant officer’s room; 90.8 89 10 14.5 Warrant officer’s room; 88.9 87.1 10 14.5 Warrant officer’s room; 112 110.3 -13.4 -8 Chaplain’s room; 110.2 108.5 -13.6 -8 Officer’s room; 108.4 106.8 -13.8 -8 Junior officers’ room; 104.9 103.4 -14.1 -8 Navigator’s room; 103.3 101.6 -14.2 -8 Junior officers’ room; 101.5 99.9 -14.3 -8 Junior officers’ room; 99.8 98.1 -14.4 -8 Junior officers’ room; 98 96.4 -14.4 -8 Junior officers’ room; 96.3 94.8 -14.5 -8 Junior officers’ room; 94.7 85.9 -14.5 -9.7 Junior officers’ bunk room; 87 85.1 9.2 14.5 Warrant officer’s room; 85 83.1 9.5 14.5 Junior officers’ room; 83 81.5 9.5 14.5 Junior officers’ room; 85.8 84.1 -14.5 -9.6 Junior officers’ room; 84 82.1 -14.5 -9.6 Junior officers’ room; 39.8 37.8 7.9 12.4 Chief boatswain’s mate’s room; 37.7 35.6 7.9 11.9 First sergeant’s room
lift: 143.7 142.1 -1.7 -.8 Stairs; =89 87.9 7.9 9.1 Trunk; =69 68.1 3.8 5.4 Trunk; 60.1 58.2 -1.4 1.1 Stairs; 55.2 53.3 -1.1 1.1 Armoured tube; 40.3 39.4 -1.1 .5 Trunk; 30.3 29.1 -4.8 -2.7 Stairs; 21 19.5 .2 2.7 Trunk; 22 21.1 -1.9 -.9 Trunk; 14 12 -.3 2.2 Trunk
passage: 142 138 -1.5 .4 Passage; 137.9 134.1 -1.5 .4 Passage; 134 131.1 -2 -.9 Passage; 131 127 -4.7 3.9 Officers’ passage; 106 93.1 6.5 8.8 Officers’ passage; =89.9 87.1 3.5 7.8 Passage; 112 101 -7.8 -6.5 Officers’ passage; 101 94.8 -7.8 -6.5 Junior officers’ passage
stores: 134 131.1 -.8 .7 Captain’s locker; 103 101.8 1 3.6 Officers’ cigars; 103.5 101.8 -5 -1.2 Locker; 74 71.1 10 14.5 Ship’s store; 56.9 55.3 -3.4 -1.7 Locker; 53.1 51.6 -2.6 2.6 Athletic locker; 9 5.1 -1.9 1.7 Shipfitters’ stores
captain: 142 140.1 -5.2 -1.6 Captain’s bathroom; 140 136.9 -6.1 -1.6 Captain’s sleeping cabin; 136.8 131.1 -7.5 -2.2 Captain’s cabin; 127 123.8 -4 -.7 Captain’s pantry; 131 129.2 -9.7 -6.8 Executive officer’s sleeping cabin; 129 127.1 -10.2 -4.8 Executive officer’s cabin
radio: 125.3 123.6 6 8.3 Dispatch room
galley: 123.7 121.3 -4.3 4.1 Officers’ pantry; 93 90 1.6 5.1 Warrant officers’ pantry; 93 90 -5.5 -1.6 Junior officers’ pantry
service: 131 129 -6.7 -4.8 Bathroom; 115 113.7 -6.3 -4.6 Ladies’ room; 114 112.1 4.5 6 Officers’ showers; 113.2 112.1 -6.3 -3.9 Officers’ showers; 113.2 112.1 -3.8 4.4 Officers’ lavatory; 111.9 110.8 2.4 5.9 Warrant officers’ washroom; 111.9 110.9 -3.4 2.3 Lavatories; 111.9 110.8 -6 -3.5 Junior officers’ washroom; 110 108.3 4.9 6 Warrant officers’ washroom; 110 107.4 -6 -4.9 Junior officers’ washroom; 70.9 66.2 -3.7 3.5 Stokers’ washroom; 66.1 64.2 -3.7 3.5 Showers; 64.1 62.2 -3.7 3.5 Crew’s showers; 62.1 60.2 -3.7 3.5 Crew’s washroom; 66.1 64.2 -7.1 -3.8 Stokers’ urinals
mess: 119.7 106.6 6.2 12.6 Wardroom mess; 101 93.1 0 6.3 Warrant officers’ mess; 101 93.1 -6.3 -.1 Junior officers’ mess
blower: 93 90 5.2 7.8 Air trunk; 93 90 -7.9 -5.6 Air trunk; 66.1 62.2 3.6 7 Air trunk; 64.1 62.2 -7.1 -3.8 Air trunk
uptake: 89.1 83.2 -2.9 2.9 Uptakes; 77 71 -2.9 2.9 Uptakes
laundry: 81.4 80.1 9.5 14.5 Officers’ barber; 80 74.1 9.5 14.5 Crew’s barber
offices: 71 68.1 10 14.5 Post office; 82 78.1 -14.5 -9.6 Engineer’s office; 78 74.2 -14.5 -9.6 Captain’s office; 74.1 72.2 -14.5 -10.6 Staff officers’ office; 72.1 70.3 -14.5 -9.9 Gunnery office; 70.2 68.1 -12.5 -9.9 Gunnery office; 70.2 68.1 -14.5 -12.6 Ordnance officer’s office
crew: 87 77 3.7 9.2 Crew’s space; 87 68.1 -9.3 -4 Crew’s space; 83.1 77.1 -3.1 3.1 Crew’s space; 76.9 66.3 3.9 9.3 Crew’s space; 68 51.3 8 14.1 Crew’s space; 68 51.3 -14.1 -7.3 Crew’s space; 51.2 39.9 5.1 12.6 Crew’s space; 51.2 43.1 -13.5 -5.1 Crew’s space; 41.7 38.5 -5 5 Crew’s space; 26.1 21.1 -8.5 8.4 Chief petty officers’ quarters; 21 14.1 -5.8 5.8 Chief petty officers’ quarters; 14 9.1 -3.5 3.5 Chief petty officers’ quarters
shops: 56.9 55.3 1.6 3.3 Photographer’s shop; 43 41.3 -12.9 -9.1 Nickel plating shop
sick: 35.5 33.1 6.5 11.3 Isolation ward; 33 30.2 8.2 10.6 Sick bay bathroom; 33 30.8 6.5 8.1 Treatment room; 41.2 37.8 -12.6 -8 Dental office; 37.7 35.5 -12 -7.5 Surgical examining room; 35.4 33.3 -11.5 -7.1 Dispensary; 33.2 30.2 -10.8 -6.7 Operating room; 30.1 26.2 -8.9 6.7 Sick bay; 28.1 26.2 6.8 9.2 Quiet room
water: 5 1 -.8 .6 Peak tank`,
  third:`steering: 150 146.8 -.9 .8 Old steering room
officers: =146 143.8 .9 2.5 Officer’s room; =143.7 142 .9 3.7 Officer’s room; =142 140 .9 4.8 Officer’s room; =139.9 138 .9 5.7 Officer’s room; 137.9 136 .9 6.6 Officer’s room; 135.9 134 2.1 7.4 Flight surgeon’s room; 135.5 134 .2 1.9 Officer’s room; 137.9 136 -6.7 -1.8 Officer’s room; 135.9 134 -2.9 -.9 Officer’s room; 135.9 134 -7.5 -3 Officer’s room; 134 131.4 3.5 8.4 Engineer officer’s room; 131.3 129.2 4.3 9.3 Aviation officer’s room; 129.1 127 4.4 10 Damage control officer’s room; 130.2 127 -3.4 -.1 Communication and radio officer’s room; 134 131.4 -8.5 -3.7 Operations officer’s room; 131.3 129.2 -9.4 -4.5 Gunnery officer’s room; 129.1 127 -10.1 -3.8 Marine officer’s room
passage: 146 134 -.8 .8 Officers’ passage; 134 130.3 -3.6 3.4 Officers’ passage; =103 93.2 8.4 10 Passage; 103 102.1 3.5 8.2 Passage; 102.9 101.4 -8.2 -3.8 Passage; 93.2 81.2 -10 -8.4 Passage; =81.2 68.2 7.3 10.6 Ammunition passage; =68.1 53.3 7.3 10.8 Ammunition passage; 57.1 53.1 -1.7 1.4 Passage; =57.1 53.2 3.5 7.1 Passage
admiral: 130.2 127 .1 3.3 Flag secretary and personnel office
sick: 127 125 5.2 10.6 Battle dressing stores; 127 122 -5.1 -1.8 Dressing station aft; 93.2 89.1 -3.7 -1.2 Dressing station amidships; 55.2 53.3 -14 -11.2 Battle dressing stores
windlass: 127 125 -1.3 3.4 Capstan machinery; 76.2 71.2 10.8 13.8 Crane machinery; 76.1 71.2 -13.9 -10.8 Crane machinery; 30 24.1 -8 8 Windlass machinery room
lift: 125 123.4 -1.7 2.8 Trunk; =120 119 5.2 6.5 Trunk; 102 101.2 5 8.2 Trunk; =94 93.2 3.7 5.8 Trunk; 102 101.1 -8.2 -5 Trunk; 98 94 -3.7 -2.5 Trunk; =91.1 89.1 4.4 5.4 Trunk; 90.4 89.1 1.7 3.4 Trunk; =82.1 80.7 4.6 7 Trunk; 79.2 77.1 3.7 5.6 Trunk; 79.2 77.1 .8 3.5 Trunk; =71 69.1 3.4 5.3 Trunk; 71 69.1 -3.4 -2.1 Trunk; 69 68.2 3.4 5.3 Stairs; 69 68.2 -5.3 -2.9 Stairs; 61.4 57.2 4.2 7 Trunk to the evaporator room; 62.1 59.4 7.3 8.3 Trunk; 64 62.1 -3.9 -2.8 Trunk; 62.1 60.2 -7 -4.4 Trunk to the ice machine room; 62.1 59.2 -8.6 -7.3 Trunk; =55 53.1 1.7 3.4 Trunk; 53.1 52 4 5.4 Stairs; 53.1 52 -5.6 -3.7 Stairs; =48.1 46.9 4.9 6.3 Trunk; 40.1 39.2 -1.2 .6 Stairs; 32 31 4.4 6 Trunk; =31 30.1 4.4 6.1 Trunk; 32 31.1 -6.2 -4.7 Trunk; 21 19.6 .4 2.9 Trunk; 14 12.2 -1.2 1.3 Trunk
stores: 125 115 6.7 11.4 Canteen storeroom; 127 115 -11 -6.5 Provisions; 119 115 -6.9 -5 Seabag stowage; 115 103 9 13.4 Officers’ trunk room; 108.3 105.8 -7.7 -5 Seabag stowage; 115 111.9 -12.9 -8.5 Radio storeroom; 111.7 107.5 -13.5 -8.9 Marine field equipment; 107.4 103 -13.9 -9.6 Awnings and spare hammocks; 103 101.3 10.2 14.2 Optical storeroom; 97.2 93.3 10.2 14.5 Marine issuing room; 100 94.1 -14.5 -10.1 Supply department stores; 93.2 90.3 10.2 14.6 Aviation storeroom; 90.2 82.7 10.2 14.7 Electrical stores; 83 79.8 -3.4 -.7 Engineer’s issuing room; 82.6 80.1 10.8 14.7 Ordnance tool issuing room; 80 76.3 10.8 14.7 Shipfitters’ tool issuing room; 71.1 67.7 11.1 14.6 Navigator’s stores; 67.6 60.2 11.1 14.5 Clothing and small stores; 60.1 53.3 10.9 14.1 Clothing and small stores; 82 79.3 -13.9 -10.1 Cheese and eggs; 53.2 48.2 -13.8 -11 Armoury; 43.1 38.2 6.2 11.9 Pipes and metals; 38 30.1 6.2 9.8 Timber and oars; 48.1 41.2 -12.5 -7.5 Main issuing room; 41 33.2 -10.8 -6.4 Main issuing room; 33.1 30.1 -9.9 -6.4 Receiving room; 21 18.1 -5.9 5.8 Shipfitters’ stores; 18 14.1 -1.2 4.3 Paint store; 18 14.1 -4.5 -1.3 Paint mixing room; 14 9.1 -2.7 2.5 Supply department stores; 9 5.1 -1.4 1.2 Supply department stores
crew: 123.3 121 -1.7 4.8 Crew’s space; 119 115 5 7.1 Crew’s space; 113.6 111.9 -7.7 8 Crew’s space and repair station III; 111.8 109.1 5 8.5 Crew’s space; 106 103 5 8.7 Crew’s space; 111.8 108.4 -8.4 -5 Crew’s space; 105.7 103 -8.8 -5 Crew’s space; 53 49.9 -3.6 3.8 Crew’s space; 41 38.6 -6.2 6 Crew’s space and repair station II
shops: 109 106.1 4.9 7.1 Tailor’s shop; 101.1 96.2 3.7 8.2 Power workshop; 96.1 94.1 3.7 8.2 Fire control workshop; 101.4 98.1 1.3 3.5 Tool room; 101.4 99.4 -1.2 1.2 Dark room; 101 94.1 -8.2 -3.8 Printing office; 103 100.1 -14.3 -10.1 Lighting workshop; 93.2 81.2 8.4 10 Repair station IV; 83 80.1 .8 3.3 Oil laboratory; 64 61.5 4.2 7 Tool room; 71 57.2 -3.3 3.3 General workshop; 53.2 48.2 10.5 13.8 Interior communication and fire control workshop
blower: 111.8 110.1 -4.6 4.5 After air compressors; =93.2 91.1 6.5 8.2 Air trunk; =91 81.5 7.2 8.2 Air trunk; =68.1 64.1 3.4 7 Air trunk; 41.8 40.2 -4.6 4.5 Forward air compressors
oil: 101.2 97.3 10.2 14.4 Fuel oil relay tank room; 60.1 55.3 -14.3 -11.2 Fuel oil relay tank room
radio: 98 91 -1.2 3.5 Radio transmitter room; 60.1 57.2 -7 -3.2 Radio III
uptake: =89 86.1 .7 6.1 Uptakes; =86 83.1 .7 6.1 Uptakes; =77 74.1 .7 6.1 Uptakes; =74 71.1 .7 6.1 Uptakes
cold: 94 90.2 -13.9 -10.1 Officers’ refrigerator; 90.1 82.1 -13.9 -10.1 Meat store; 79.2 76.2 -13.9 -10.8 Butter store; 71.1 60.2 -13.9 -11.1 Cold storage
void: 94 60.1 -14.7 -14 Cofferdam; 76.2 71.2 13.9 14.7 Cofferdam
control: 57.1 55.1 1.5 3.3 Battery room
prison: 48.1 46.2 7.5 13.1 Detention cell; 46.1 44.8 7.5 12.9 Prison; 44.7 43.2 11.2 12.4 Cell; 44.7 43.2 9.9 11.2 Cell; 44.7 43.2 8.7 9.8 Cell; 44.7 43.2 7.5 8.6 Cell
chain: 24 21.1 5.7 6.9 Chain locker; =24 21.1 1.9 5.7 Chain locker; 24 21.1 -1.9 1.7 Chain locker
water: 5 2 -.6 .5 Peak tank`,
  first:`void: 148 146 -1 1 Empty space; =131 127 3 4.1 Empty space; 76 75 -4.3 4.2 Cofferdam
steering: 146 135 -4.3 4.3 Steering gear room; 131 127 -2.9 3 Auxiliary steering gear room; 127 124 -5 5 Steering motor room; 124 121.2 -1.1 3.6 Steering motor room
passage: 135 131 -2.9 2.9 Passage; 104 103 -3.6 3.7 Passage; 56.2 55 4.1 5.5 Passage; 53.7 51 3.7 5.3 Passage; =43 37 1.8 3.2 Passage; 41 39.1 -1.7 1.6 Passage
shellRoom: =124 120 3.7 6 16-inch shell room; =31 25 2.1 5 16-inch shell room
control: 121.1 120 2.7 3.6 Telephone booth; 124 120.9 -3.6 -1.2 Storage battery room; 100.6 97.6 5.2 9.4 Gyrocompass room; 97.5 95 -.9 .7 After battery charging station; 97.5 95 -2.4 -.9 After battery charging station; 60 56.3 4.2 9.3 Interior communication room; 55 48 -3.4 3.4 Central station
lift: =120 119 3.8 6.6 Trunk; =115 113.9 3.7 5.4 Trunk; 113 111.9 .1 1.6 Trunk; =104 103 3.7 6.4 Trunk; 62 60 -9.3 -7.1 Trunk; 56.2 55 5.6 6.9 Trunk; 56.2 55 -8.3 -5.4 Trunk; 56 53.9 2.4 3.7 Trunk; 55 53.9 -3.7 -2.3 Trunk; =48 47.1 3.4 6.9 Trunk; =32 31 3.3 5.9 Trunk; =31 30 4 5.7 Trunk; 25 24 -4.1 4.2 Trunk; 20.9 19.4 -.2 4.6 Trunk; 14 12 -.3 2.1 Trunk
magazine: =119 115 4.2 7.2 16-inch powder magazine; =113.9 109 3.7 8.1 16-inch powder magazine; 114.2 109 0 3.7 16-inch powder magazine; 114.2 109 -3.6 0 16-inch powder magazine; =109 104 3.7 8.8 16-inch powder magazine; 51 48 -8.5 -3.5 5-inch powder magazine; =47 43 3.4 9.1 16-inch powder magazine; =43 37 3.3 8.3 16-inch powder magazine; 43 41.1 -1.7 1.6 16-inch powder magazine; 39 37 -1.7 1.6 16-inch powder magazine; =37 32.1 3.3 7.1 16-inch powder magazine; 31 25 -1.9 2 16-inch powder magazine
handing: 121 114.4 -3.6 3.7 16-inch handling room; 109 104 -3.6 3.7 16-inch handling room; 55 51 -8.9 -3.9 5-inch handling room; 48 43 -3.3 3.3 16-inch handling room; 37 31 -3.2 3.3 16-inch handling room
stores: 103 100.7 5.2 9.3 Engineer’s stores; 103 97.6 -9.2 -5.2 Engineer’s stores; 68 60 4.3 9.5 Engineer’s store room; 21 18 .1 5.3 Chief petty officers’ stores; 21 18 -5.6 -.3 Ordnance stores; 18 14 -4.3 4.3 Supply department stores; 14 9 -2.7 2.6 Oil room; 9 5.2 -1.6 1.4 Supply department stores
motor: 103 97.6 -5.1 5.1 Centre motor room; 97.5 92 4.3 9.5 Port motor room; 97.5 92 -9.4 -4.4 Starboard motor room
switches: 97.5 95 .8 4.2 Searchlight rheostat room; 97.5 95 -4.3 -2.5 Main control room; 95 92 -4.3 4.2 After distribution room; 60 56.3 -9.3 -4.2 Secondary battery switchboard room
engine: 92 76 -4.3 4.2 After engine room; 75 60 -4.3 4.2 Forward engine room
boiler: 92 86 4.3 9.5 Fire room 7, port; 92 86 -9.5 -4.4 Fire room 8, starboard; 86 80 4.3 9.5 Fire room 5, port; 86 80 -9.6 -4.4 Fire room 6, starboard; 80 74 4.3 9.5 Fire room 3, port; 80 74 -9.6 -4.4 Fire room 4, starboard; 74 68 4.3 9.5 Fire room 1, port; 74 68 -9.6 -4.4 Fire room 2, starboard
blower: =92 89.2 6.2 9.5 Blower room; =82.7 80 6.2 9.5 Blower room; =80 77.2 6.2 9.5 Blower room; =70.7 68 6.2 9.5 Blower room
cold: 68 60 -9.5 -4.4 Ice machine room
plot: 60 55 -4 4 Plotting room
radio: 55 53.7 7.6 8.9 Coding room; 55 48 3.7 8.5 Radio central station
chain: =24 21 5.6 6.9 Chain locker; =24 21 2 5.5 Chain locker; 24 21 -1.8 1.9 Chain locker
water: 5.1 1.5 -.6 .7 Peak tank`,
  platform:`water: 144 135 -2.2 2.1 Peak tank; 5 .5 -1.1 1.1 Peak tank
stores: 135 131 -3 3 Supply department stores; 131 127 -4.1 4.1 Stores; 127 124 2 5.1 Captain’s stores; 127 124 -5.2 -2.3 Athletic stores; =124 120 2.5 6.1 Ordnance stores; 124 120 -2.5 2.5 Ordnance stores; 119 115 3.6 7.1 Supply department stores; 109 104 3.6 8.8 Provisions; 109 103 -3.6 3.5 Provisions; 109 104 -6.7 -3.7 Provisions; 109 103 -8.9 -6.8 Supply department stores; 60 55 -9.2 -4.1 Engineer’s store room; =43 37 3.3 8.3 Engineer’s stores; 43 40.6 1.3 3.3 Spare parts; 37 31 0 3.2 Supply department stores; 37 31 -3.1 0 Supply department stores; 37 32.1 -7.1 -3.2 Supply department stores; =30 25 3.3 5.1 Supply department stores; 31 25 0 3.2 Supply department stores; 31 25 -3.1 0 Supply department stores; 24 15 2.8 4.7 Gas mask stores; 15 9 -3.2 3.2 Supply department stores
magazine: 127 125 -.4 1.9 Small arms ammunition; =113.9 109 3.7 8 16-inch powder magazine; 115 109 -3.6 3.5 16-inch powder magazine; =51 48 3.5 8.5 5-inch powder magazine; 55 48 0 3.4 5-inch anti-aircraft magazine; 55 48 -3.5 0 5-inch anti-aircraft magazine; =46.1 43 3.3 9.2 5-inch anti-aircraft magazine; 48 43 -3.2 3.2 5-inch anti-aircraft ammunition; 43 40.6 -.4 1.2 Saluting powder; 43 40.6 -3.1 -.5 Machine gun ammunition; 39 37 -3.1 3.3 Small arms magazine; 24 22 .1 2.8 Catapult charges; 24 22 -1.9 0 100-pound bombs; 20 15 -2.6 2.8 Small arms and machine gun ammunition
passage: 127 124 -2.2 -.5 Passage; 57 55 4 5.8 Passage; 40.5 39.1 -3.1 3.2 Passage; 22 20 -1.9 2.8 Passage
lift: =120 119 3.7 6.7 Trunk; =120 119 2.3 3.6 Trunk; =115 113.9 3.7 5.5 Trunk; =104 103 3.7 6.7 Trunk; 57 55 5.9 9 Trunk; =40.5 39.1 3.3 5.7 Trunk; =32 31 3.3 6.1 Trunk; =31 30 3.3 5.7 Trunk; 25 24 -4.2 4.2 Trunk
handing: 120 115 -2.2 2.2 16-inch handling room; =55 51 3.8 8.9 5-inch shell and handling room; =48 46.1 3.3 9.5 5-inch handling room
admiral: 119 115 -7.2 -3.7 Admiral’s stores
shaft: 103 97.5 5 9.2 Thrust block room, port; 103 97.5 -9.3 -5.2 Thrust block room, starboard
motor: 103 97.5 -5.1 5 Centre motor room; 97.5 92 4.2 9.3 Port motor room; 97.5 92 -9.4 -4.4 Starboard motor room
switches: 97.5 92 -4.4 4.1 Main control room; 60 58.5 -3.4 4.1 Switchboard; 58.4 55 -3.9 4 Forward distribution room
engine: 92 76 -4.4 4.1 After engine room; 75 60 -4.4 4.2 Forward engine room
void: 76 75 -4.4 4.2 Cofferdam
boiler: 92 86 4.2 9.4 Fire room 7, port; 92 86 -9.4 -4.4 Fire room 8, starboard; 86 80 4.2 9.4 Fire room 5, port; 86 80 -9.5 -4.4 Fire room 6, starboard; 80 74 4.2 9.4 Fire room 3, port; 80 74 -9.5 -4.4 Fire room 4, starboard; 74 68 4.2 9.4 Fire room 1, port; 74 68 -9.5 -4.4 Fire room 2, starboard
control: 75 73.8 -3.3 -2 Telephone booth; 60 57.1 4.2 9.1 Battery charging station
pumps: 68 60 4.2 9.4 Evaporator room
crew: 68 60 -9.5 -4.4 Gymnasium
sick: 37 32.1 3.3 7.1 Medical stores
blower: 24 15 -4.7 -2.7 Compressor room
gas: 9 5 -1.9 1.9 Petrol stowage`,
  hold:`void: 138 135 -2.1 2.1 Empty space; =131 127 2 4.5 Empty space; =127 124 2.2 5.1 Empty space; =124 120 3.9 6.1 Empty space; =120 115 3.8 7.1 Empty space; =123 115 6.6 9 Empty space; 76 75 -4.4 4.4 Cofferdam; 25 24 -4.2 4.2 Cofferdam
oil: 135 131 -3.1 3.1 Fuel oil; 131 127 -1.9 1.9 Fuel oil
stores: 127 124 -2.1 2.1 Boat and aviation stores; =113.8 110.2 3.8 5.9 Stores; =109 103 3.8 6.7 Stores; 97.5 92 -4.4 4.4 Stores; 60 55 4.2 9.4 Archives and marine stores; 60 55 -9.4 -4.2 Engineer’s store room; 60 55 -4.2 4.2 Supply department stores; 55 48 -3.6 3.6 Supply department stores; 48 43 3.3 9.4 Supply department stores; 48 43 -3.3 3.3 Supply department stores; =43 37 3.3 8.4 Supply department stores; 43 37 -3.3 3.4 Supply department stores; 37 35 -3.3 3.4 Supply department stores; 37 35 -7.6 -3.3 Supply department stores; =31 25 3.3 5.4 Supply department stores; 24 21.1 0 3.5 Ordnance stores; 20 15 -4.5 4.5 Ordnance stores; 15 9 -2.7 2.7 Sails and awnings
shaft: 124 115 0 3.7 Shaft alley; 124 115 -3.7 0 Shaft alley; 115 109 0 3.7 Shaft alley; 115 109 -3.7 0 Shaft alley; 109 103 0 3.7 Shaft alley; 109 103 -3.7 0 Shaft alley; =115 103 6.8 8.9 Shaft alley; 103 97.5 5.2 9.4 Thrust block room, port; 103 97.5 -9.4 -5.2 Thrust block room, starboard
motor: 103 97.5 -5.2 5.2 Centre motor room; 97.5 92 4.4 9.5 Port motor room; 97.5 92 -9.5 -4.4 Starboard motor room
engine: 92 76 -4.4 4.4 After engine room; 75 60 -4.4 4.4 Forward engine room
boiler: 92 86 4.4 9.6 Fire room 7, port; 92 86 -9.6 -4.4 Fire room 8, starboard; 86 80 4.4 9.6 Fire room 5, port; 86 80 -9.6 -4.4 Fire room 6, starboard; 80 74 4.4 9.7 Fire room 3, port; 80 74 -9.7 -4.4 Fire room 4, starboard; 74 68 4.4 9.7 Fire room 1, port; 74 68 -9.7 -4.4 Fire room 2, starboard
pumps: 68 60 4.4 9.7 Evaporator room; 31 26.6 -3.3 3.4 Fresh water drain and flushing pump room
shops: 68 60 -9.7 -4.4 Workroom B-105
handing: 55 53 3.9 9.2 5-inch handling room; 55 52.5 -9.1 -5.3 5-inch handling room
magazine: 53 48 3.7 8.9 5-inch powder magazine; 52.5 48 -8.8 -5.1 5-inch powder magazine; 46 43 -7.8 -3.3 5-inch anti-aircraft ammunition; 48 44.2 -9.4 -7.2 5-inch anti-aircraft ammunition; 24 20 3.5 5.8 Air bomb fuses
passage: 55 51 -5.3 -3.9 Passage; 24 20 -3.9 0 Passage
lift: 48 46 -7.1 -3.3 Trunk
sick: 37 35 3.4 7.6 Medical stores
water: =35 31 3.3 6.8 Fresh water; 35 31 -3.3 3.4 Fresh water; 26.6 25 -3.3 3.4 Drain tank; 5 .5 -1.4 1.4 Peak tank
gas: 9 5 -1.9 1.9 Petrol stowage`,
  bottom:`void: 135 131 -3.1 3.1 Empty space; 131 127 -4.8 4.8 Empty space; 127 124 0 5.1 Empty space; 127 124 -5.1 0 Empty space; 124 120 0 5.9 Empty space; 124 120 -5.9 0 Empty space; 120 115 0 7 Empty space; 120 115 -7 0 Empty space; 115 109 0 8.4 Empty space; 115 109 -8.4 0 Empty space; 93 92 -5.9 5.9 Cofferdam; =92 86 4.4 9.6 Empty space; =86 80 4.4 9.6 Empty space; =80 74 4.4 9.7 Empty space; =74 68 4.4 9.7 Empty space; =68 60 4.4 9.6 Empty space; 76 75 -4.4 4.4 Cofferdam; 60 59 -5.9 5.9 Cofferdam; 48 43 -8.7 8.7 Empty space; 24 20 -4.8 4.8 Empty space; 20 15 -3.7 3.7 Empty space; 15 9 -2.5 2.5 Empty space
water: 109 103 -8.8 8.8 Reserve feed water; 103 97.5 -9.3 9.3 Reserve feed water; 97.5 93 -9.5 9.5 Reserve feed water; 59 55 -9.3 9.3 Reserve feed water; 55 48 -8.8 8.8 Reserve feed water; 43 37 -8.3 8.3 Fresh water; 37 31 -7.1 7.1 Fresh water; 31 24 -5 5 Fresh water; 5 .5 -1 1 Peak tank
oil: 92 84 -4.4 4.4 Fuel oil; 84 76 -4.4 4.4 Fuel oil; 75 68 -4.4 4.4 Fuel oil; 68 60 -4.4 4.4 Fuel oil
gas: 9 5 -1.6 1.6 Petrol`
}
export const rooms=Object.fromEntries(Object.entries(text).map(([deck,list])=>[deck,list.split('\n').flatMap(l=>{const [id,rest]=l.split(': ');return rest.split('; ').flatMap(r=>{const both=r[0]==='=',[a,b,y,y2,...name]=r.slice(both).split(' '),n=name.join(' ');return [[id,+a,+b,+y,+y2,n],...both?[[id,+a,+b,-y2,-y,n]]:[]]})})]))
