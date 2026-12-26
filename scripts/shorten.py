"""Short names of routes for the labels along their lines: at most three words, in English and German.

campaigns.py calls short(). The leading words of a name usually say who travelled: "Forbes to the Ohio" becomes
"Forbes". Where that rule fails, data/short-names.txt gives the words: name | English | German.
"""
import re
from pathlib import Path

LIMIT = 3
particles = set('ibn bin al de da di del du la le el van von of'.split())
articles = set('the a an der die das den dem des ein eine einen einem einer'.split())
start = dict(To='to',From='from',Through='via',Across='via',Along='via',Over='via',Into='to',Towards='to',Back='back',Down='via',Up='via',By='via',
    Nach='to',Zum='to',Zur='to',Von='from',Vom='from',Aus='from',Durch='via',Über='via',Entlang='via',Ins='to',Zurück='back',Gegen='to',Against='to',Bis='to',In='to')
toward = {'to','towards','into','an','ans','nach','zum','zur','zu','ins','bis'}
# Words that say too little alone.
plain = set('''Raid Raids Front Advance Attack Expedition Campaign Campaigns March Return Retreat Voyage Road Route Siege Army Fleet Convoy War Crusade Journey
    Flight Landing Landings Relief Rising Revolt Embassy Trade Escape Conquest Pilgrimage Home Second First Third Fourth Fifth Sixth Last Great Prince King Emperor Duke Bishop Sultan Main
    Zug Züge Vormarsch Angriff Expeditionen Feldzug Feldzüge Marsch Rückkehr Rückzug Reise Fahrt Weg Straße Belagerung Heer Flotte Konvoi Krieg Kreuzzug
    Flucht Landung Landungen Entsatz Aufstand Gesandtschaft Handel Eroberung Pilgerfahrt Heimweg Heimkehr Zweite Zweiter Erste Erster Dritte Dritter Letzte Letzter Prinz König Kaiser Herzog Bischof Sultan Das Der Die The'''.split())

nouns = set('''army armies fleet ships landing landings convoy raid raids troops march princes allies relief kings invasion advance squadron mission court farmers companies colonists forces trade
    sepoys voyage garrison cavalry corps division attack expedition crusade retreat road routes envoys traders settlers pilgrims'''.split())

known = {}
path = Path(__file__).resolve().parents[1]/'data/short-names.txt'
if path.exists():
    for number,line in enumerate(path.read_text().splitlines(),1):
        if not line.strip() or line.startswith('#'):continue
        name,*words = [part.strip() for part in line.split('|')]
        assert len(words)==2 and all(w and len(w.split())<=LIMIT for w in words),f'{path.name}:{number}: {line}'
        known[name] = words

arabic = re.compile('a[a-z]{1,2}-')

def head(words):
    """The leading words up to the first that is written small, so usually the name of a person or an army."""
    found = []
    for i,word in enumerate(words):
        after = words[i+1] if i+1<len(words) else 'x'
        joins = found and (after[0].isupper() or arabic.match(after)) and (word in particles or word=='der' and found[-1] in ('Van','van'))
        if not word[0].isupper() and not joins and not (found and arabic.match(word)):break
        found.append(word)
    # What the army or the ships are: French landing, Roman ships.
    after = words[len(found)] if len(found)<len(words) else ''
    if 0<len(found)<LIMIT and after in nouns:found.append(after)
    found = found[:LIMIT]
    while found and (found[-1] in particles or arabic.match(found[-1]) and found[-2:-1]==['ibn']):found.pop()
    if found:found[-1] = re.sub("[’']s$",'',found[-1])
    return found

def cut(name):
    """The short name, and whether a rule fitted that gives good words."""
    if len(name.split())<=LIMIT:return name,True
    boat = re.match(r'U \d+(?= )',name)
    if boat:return boat[0],True
    name = re.split(r' · |: |, | \(',name)[0]
    words = name.split()
    if len(words)<=LIMIT:return name,True
    whole = [w for w in words if w not in articles]
    if words[0]=='Army' and words[1:3]==['of','the'] and len(whole)>2 and whole[2][0].isupper():return whole[2]+' Army',True
    if words[0] in start:
        way = [i for i,w in enumerate(words[1:],1) if w in toward]
        if way and start[words[0]]!='to':
            goal = [w for w in words[way[-1]+1:] if w not in articles]
            goal = head(goal) or goal
            origin = [w for w in words[1:way[-1]] if w not in articles]
            if start[words[0]]=='from' and len(origin)+len(goal)<=LIMIT:return ' '.join(origin)+' – '+' '.join(goal),True
        rest = [w for w in words[1:] if w not in articles]
        found = head(rest)[:LIMIT-1]
        return ' '.join([words[0],*(found or rest[-1:])]),bool(found) and len(rest)==len(words)-1
    if words[0].lower() in articles:words = words[1:]
    found = head(words)
    if found and not (len(found)==1 and found[0] in plain):return ' '.join(found),True
    if len(whole)<=LIMIT and len(whole)==len(words):return ' '.join(whole),True
    return (found or words)[0],False

def brief(name):
    text = cut(name)[0]
    return text[0].upper()+text[1:]

def short(english,german):
    return known.get(english) or [brief(english),brief(german)]
