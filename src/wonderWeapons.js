// The German “Wunderwaffen” of the register (#ships?part=wonder): which models belong to them, how far each came, and the text above them.
const event=key=>'#history?event='+encodeURIComponent(key)
/** Name of the group and its models. Whether something was built is the mark b of the model; that it was used in the war is said only here. */
export const wonderGroups=[
  [['Built and used in the war','Gebaut und im Krieg eingesetzt'],['ro-v2','ro-v1','air-me262','air-me163','air-ar234','air-he162','bo-fritzx','ro-hs293','ro-rheinbote','de-v3','de-dora','sdkfz303','u-2511','u-2321']],
  [['Built and tested, never used in battle','Gebaut und erprobt, nie im Kampf'],['maus','air-ho229','air-do335','air-ju287','air-me264','air-ba349','ro-wasserfall','ro-rheintochter','ro-enzian','ro-hs117','ro-x4','ro-taifun']],
  [['Begun and never finished','Begonnen und nie fertig'],['e100','air-hs132','air-p1101']],
  [['Only planned','Nur geplant'],['ratte','air-silbervogel','air-ta183','air-triebfluegel','air-p13a','air-ho18','ro-a9a10']]
]
export const wonders=new Set(wonderGroups.flatMap(g=>g[1]))
export const wonderName=['Wunderwaffen','Wunderwaffen']
// Each paragraph: heading and text, English and German.
export const wonderText=[
  [['A word of the propaganda','Ein Wort der Propaganda'],['From 1943, as the war was being lost, the propaganda promised the Germans “miracle weapons” that would turn it. Some were built and used, many stayed a prototype or a drawing. None changed the outcome of the war. Weapons are listed here by what really became of them.','Ab 1943, als der Krieg verloren ging, versprach die Propaganda den Deutschen „Wunderwaffen“, die ihn wenden sollten. Manche wurden gebaut und eingesetzt, viele blieben Versuchsmuster oder Zeichnung. Den Ausgang des Kriegs änderte keine. Hier stehen die Waffen danach, was wirklich aus ihnen wurde.']],
  [['Forced labour and victims','Zwangsarbeit und Opfer'],['Prisoners of the concentration camp Mittelbau-Dora built the V-2 and V-1 in tunnels near Nordhausen. Of about 60,000 people deported to its camps at least 20,000 did not survive. The V weapons killed an estimated 8,000 to 12,000 civilians, above all in London and Antwerp. More people died making the V-2 than were killed by it.','Häftlinge des Konzentrationslagers Mittelbau-Dora bauten V 2 und V 1 in Stollen bei Nordhausen. Von etwa 60.000 dorthin Verschleppten überlebten mindestens 20.000 nicht. Die V-Waffen töteten geschätzt 8.000 bis 12.000 Zivilisten, vor allem in London und Antwerpen. Beim Bau der V 2 starben mehr Menschen als durch ihren Einsatz.']],
  [['Legends','Legenden'],['That these weapons only came too late is a story told after the war. A V-2 cost about ten times as much as a V-1 and carried no more explosive. Many projects lacked engines, metal, fuel and time, and some could never have worked. Tales of flying discs or finished bombers for America have no proof, so they have no model here.','Dass diese Waffen nur zu spät kamen, ist eine Erzählung der Nachkriegszeit. Eine V 2 kostete etwa zehnmal so viel wie eine V 1 und trug nicht mehr Sprengstoff. Vielen Vorhaben fehlten Triebwerke, Metall, Treibstoff und Zeit, manche hätten nie funktioniert. Für Flugscheiben oder fertige Amerikabomber gibt es keinen Beleg, deshalb haben sie hier kein Modell.']]
]
export const wonderLinks=[
  [['The A4 reaches space, 1942','Die A4 erreicht den Weltraum, 1942'],event('1942 A4 rocket reaches space')],[['Raid on Peenemünde, 1943','Angriff auf Peenemünde, 1943'],event('1943 Raid on Peenemünde')],[['Flying bombs on London, 1944','V 1 auf London, 1944'],event('1944 Flying bombs on London')],[['Type XXI comes too late, 1945','Der Typ XXI kommt zu spät, 1945'],event('1945 Type XXI comes too late')]
]
export const wonderSources=[
  [['Wonder weapons V-1 and V-2 (LeMO, Deutsches Historisches Museum)','Die „Wunderwaffen“ V1 und V2 (LeMO, Deutsches Historisches Museum)'],'https://www.dhm.de/lemo/kapitel/der-zweite-weltkrieg/kriegsverlauf/die-wunderwaffen-v1-und-v2'],
  [['Mittelbau-Dora, the toll (Mittelbau-Dora Memorial)','Mittelbau-Dora, die Bilanz (KZ-Gedenkstätte Mittelbau-Dora)'],'https://www.dora.de/en/geschichte/chronologie/konzentrationslager/bilanz'],
  [['Wonder weapons and slave labor (National Air and Space Museum)','Wunderwaffen und Sklavenarbeit (National Air and Space Museum)'],'https://airandspace.si.edu/stories/editorial/wonder-weapons-and-slave-labor'],
  [['The myth of the German wonder weapons (National Air and Space Museum)','Der Mythos der deutschen Wunderwaffen (National Air and Space Museum)'],'https://airandspace.si.edu/stories/editorial/myth-german-wonder-weapons']
]
