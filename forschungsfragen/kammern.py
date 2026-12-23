"""Kammermaße aus den Freitexten des schwedischen Denkmalregisters (KMR) lesen.

Das Register beschreibt Gräber in Prosa ("Kammaren är 7x2,5 m"). Gelesen werden Länge und Breite der Kammer der
jeweils ersten beschriebenen Anlage. Alle Treffer wurden am 23.12.2026 am Textausschnitt durchgesehen; Fehllesungen
stehen in AUSSCHLUSS, eine Korrektur in KORREKTUR.
"""
import re

N = r'(\d{1,2}(?:[.,]\d{1,2})?)'
R = N + r'(?:\s?-\s?' + N + r')?'
M = r'\s?m\s?(?!h\b|tj|dj|diam|i diam)'
FLAECHE = re.compile(R + r'(?:\s?m)?\s?[xX]\s?' + R + M)
LAENGE = re.compile(R + r'\s?m\s?(?:l\b|lång|\((?:[NSÖV]|\d))')
BREITE = re.compile(R + r'\s?m\s?(?:inre |inv\w* )?br')
WORT = {'passage_grave': r'kammar(?:e|en|ens)(?=\b|[a-zåäö]*\s)',
        'stone_cist': r'h\s?ällkista(?:n|ns)?|\bkistan?\b|kammaren'}
# Ab hier beschreibt der Text ein anderes Bauteil.
ENDE = re.compile(r'gavelhäll|takhäll|takblock|taksten|nyckelsten|långsida|\bhäll|gång(?:en|ens)?\b|\bgrop|källare|\bblock|'
                  r'stensättningen är|stensättn\w* ca|\bhög(?:en)?,? ?(?:är )?(?:ca )?\d|högen är|sidohäll|impediment|område|\bvall\b|'
                  r'häll\d|fylld|täck|stenar|\bsten\b|\bhög\b,? (?:nu |tidigare )?ca|förhöjning|röse|fragment|respektive|ovanpå|'
                  r'\bavtryck|skärv', re.I)
MINDEST = re.compile(r'minst|synlig|bevarad|rest av|återst|oviss|märkbar|nu ', re.I)

# Registernummer: Grund
AUSSCHLUSS = {
    **dict.fromkeys(['L1962:5386', 'L1960:1567', 'L1961:5330', 'L1963:7132', 'L1962:3518', 'L1961:5005', 'L1961:4327', 'L1962:3037'],
                    'Maß eines Steins oder Abstands, nicht der Kammer'),
    'L1962:3525': 'Maß der ganzen Anlage', 'L1961:9643': 'Maß einer Hausgrundfläche', 'L1963:2861': 'Breite von 7 m unplausibel',
    'L1961:1532': 'Länge von 38 m unplausibel, vermutlich Schreibfehler im Register',
    **dict.fromkeys(['L1963:9298', 'L1962:995', 'L1962:9685', 'L1960:52', 'L1961:5803', 'L1961:5336', 'L1962:6116'],
                    'Maß eines Steins oder Abstands, nicht der Kiste'),
    'L1962:1473': 'nur Maß eines Teilraums',
    **dict.fromkeys(['L1962:8174', 'L1963:8719', 'L1961:9411', 'L1961:9345', 'L1963:8348', 'L1961:5318', 'L1960:1186'],
                    'Maß der Steinsetzung, des Hügels oder der Fläche'),
}
KORREKTUR = {'L1961:5355': (7.5, 3.0)}  # Register: "7,5-3 m" statt "7,5x3 m"


def wert(a, b=None):
    return round((float(a.replace(',', '.')) + float((b or a).replace(',', '.'))) / 2, 3)


def kammer(nr, text, art):
    """(Länge, Breite, ist Mindestmaß) in m oder (None, None, False)."""
    if nr in AUSSCHLUSS:
        return None, None, False
    if nr in KORREKTUR:
        return *KORREKTUR[nr], False
    t = re.sub(r'\s+', ' ', text or '')
    t = re.split(r'(?:\b[Nn]r ?)?\b2 ?\) ?(?=[A-ZÅÄÖ])', t)[0]
    for m in re.finditer(WORT[art], t, re.I):
        s = t[m.end():m.end() + 130]
        if e := ENDE.search(s):
            s = s[:e.start()]
        p, l = FLAECHE.search(s), LAENGE.search(s)
        if p and (not l or p.start() <= l.start()):
            a, b = wert(p[1], p[2]), wert(p[3], p[4])
            return max(a, b), min(a, b), bool(MINDEST.search(s[:p.end() + 12]))
        if l:
            w = BREITE.search(s)
            return wert(l[1], l[2]), wert(w[1], w[2]) if w else None, bool(MINDEST.search(s[:l.end() + 12]))
    return None, None, False
