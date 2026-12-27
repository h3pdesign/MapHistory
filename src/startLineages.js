// Rulers on the start page, one section for each lineage of lineage.js: area of the map, file in public/lineages, name, words,
// views as [id, English, German] and people as [key, English, German, years in English, in German].
// cut: who stands without a background, a list or true for all. own: whose cut-out is made for this page (scripts/lineage_cut.py).
/** The picture of a person in public/lineages, and if it is cut out. */
export const startFace=({file,cut,own},key)=>own?.includes(key)?[`cut/start/${key}`,true]:cut===true||cut?.includes(key)?[`cut/${file}/${key}`,true]:[`${file}/${key}-s`]
/** The large picture of a person above the cards. whole: who has no large picture without a background. */
export const startLarge=({file,cut,whole},key)=>`./lineages/${!whole?.includes(key)&&(cut===true||cut?.includes(key))?`cut/${file}/${key}`:`${file}/${key}`}.webp`
export const startLineages=[
  {area:'R',file:'rome',cut:true,own:['augustus','justinian'],whole:['justinian'],name:['Consuls and emperors of Rome','Konsuln und Kaiser Roms'],
    text:['From the first consuls to Justinian: who ruled when, their families, and their faces on coins and busts.','Von den ersten Konsuln bis Justinian: wer wann regierte, ihre Familien und ihre Gesichter auf Münzen und Büsten.'],
    views:[['consuls','Consuls','Konsuln'],['tree','Family trees','Stammbäume']],
    people:[['caesar','Julius Caesar','','consul 59 BCE','Konsul 59 v. Chr.'],['augustus','Augustus','','27 BCE–14 CE','27 v. Chr.–14 n. Chr.'],['nero','Nero','','54–68'],['vespasian','Vespasian','','69–79'],['trajan','Trajan','','98–117'],['hadrian','Hadrian','','117–138'],
      ['marcus','Marcus Aurelius','Mark Aurel','161–180'],['severus','Septimius Severus','','193–211'],['philip','Philip the Arab','Philippus Arabs','244–249'],['postumus','Postumus','','260–269'],['zenobia','Zenobia','','272'],['aurelian','Aurelian','','270–275'],
      ['diocletian','Diocletian','Diokletian','284–305'],['constantine','Constantine','Konstantin','306–337'],['julian','Julian','','360–363'],['theodosius1','Theodosius I','Theodosius I.','379–395'],['romulus','Romulus Augustulus','','475–476'],['justinian','Justinian I','Justinian I.','527–565']]},
  {area:'t',file:'shoguns',cut:['yoritsune','yoshiaki'],name:['Shoguns of Japan','Shōgune Japans'],
    text:['Three shogunates in almost 700 years: all 39 shoguns with their wives, sons and adopted heirs, most of them with a portrait or statue.','Drei Shōgunate in fast 700 Jahren: alle 39 Shōgune mit ihren Frauen, Söhnen und adoptierten Erben, die meisten mit Bildnis oder Statue.'],
    views:[['tree','Family trees','Stammbäume']],
    people:[['yoritomo','Minamoto no Yoritomo','','1192–1199'],['sanetomo','Minamoto no Sanetomo','','1203–1219'],['yoritsune','Kujō Yoritsune','','1226–1244'],['munetaka','Prince Munetaka','Prinz Munetaka','1252–1266'],['takauji','Ashikaga Takauji','','1338–1358'],['yoshimitsu','Ashikaga Yoshimitsu','','1369–1395'],
      ['yoshinori','Ashikaga Yoshinori','','1429–1441'],['yoshimasa','Ashikaga Yoshimasa','','1449–1474'],['yoshihisa','Ashikaga Yoshihisa','','1474–1489'],['yoshiteru','Ashikaga Yoshiteru','','1547–1565'],['yoshiaki','Ashikaga Yoshiaki','','1568–1588'],['ieyasu','Tokugawa Ieyasu','','1603–1605'],
      ['hidetada','Tokugawa Hidetada','','1605–1623'],['iemitsu','Tokugawa Iemitsu','','1623–1651'],['tsunayoshi','Tokugawa Tsunayoshi','','1680–1709'],['yoshimune','Tokugawa Yoshimune','','1716–1745'],['ienari','Tokugawa Ienari','','1787–1837'],['yoshinobu','Tokugawa Yoshinobu','','1867–1868']]}
]
