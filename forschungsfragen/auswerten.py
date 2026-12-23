#!/usr/bin/env python3
"""Schritt 2: die elf Fragen nach REGELN.md auswerten. Liest daten/, schreibt ergebnisse/ergebnisse.json.

Benötigt numpy, pandas und scipy. Laufzeit unter einer Minute.
"""
import json
from pathlib import Path

import numpy as np
import pandas as pd
from scipy.spatial import cKDTree

HIER = Path(__file__).parent
N_PERM, N_SPD, SEED = 4999, 1999, 20261223
REGIONEN = ['SJA', 'WES', 'ORK', 'FAL', 'WDE']
rng = np.random.default_rng(SEED)


def lies(name):
    return pd.read_csv(HIER / 'daten' / name)


def p_wert(null, wert):
    """Zweiseitig: doppelter kleinerer Schwanz, mit Einschluss der Beobachtung."""
    null = np.asarray(null)
    k = min((null <= wert + 1e-12).sum(), (null >= wert - 1e-12).sum())
    return min(1.0, 2 * (k + 1) / (len(null) + 1))


def holm(ps):
    ps = np.asarray(ps, float)
    o = np.argsort(ps)
    adj = np.maximum.accumulate(ps[o] * np.arange(len(ps), 0, -1)).clip(max=1)
    out = np.empty(len(ps))
    out[o] = adj
    return out


def rund(x, n=3):
    if isinstance(x, dict):
        return {k: rund(v, n) for k, v in x.items()}
    if isinstance(x, (list, tuple, np.ndarray)):
        return [rund(v, n) for v in x]
    if isinstance(x, (float, np.floating)):
        return round(float(x), n)
    return int(x) if isinstance(x, np.integer) else x


def null_info(null):
    return dict(null_mittel=np.mean(null), null_95=np.percentile(null, [2.5, 97.5]))


# --- F1 ---------------------------------------------------------------------
def gini(x):
    x = np.sort(np.asarray(x, float))
    n = len(x)
    return float((2 * np.arange(1, n + 1) - n - 1) @ x / (n * x.sum()))


def vergleich(a, b):
    d = gini(b) - gini(a)
    boot = [gini(rng.choice(b, len(b))) - gini(rng.choice(a, len(a))) for _ in range(N_PERM)]
    pool, null = np.r_[a / np.median(a), b / np.median(b)], []
    for _ in range(N_PERM):
        q = rng.permutation(pool)
        null.append(gini(q[len(a):]) - gini(q[:len(a)]))
    return dict(gini_alt=gini(a), gini_jung=gini(b), n_alt=len(a), n_jung=len(b), differenz=d,
                intervall=np.percentile(boot, [2.5, 97.5]), p=p_wert(null, d))


def lorenz(x):
    return [[0, 0]] + [[(i + 1) / len(x), s] for i, s in enumerate(np.cumsum(np.sort(x)) / x.sum())]


def f1(g):
    gang = cKDTree(g[g.site_type.eq('passage_grave')][['e', 'n']])
    nah = pd.Series(gang.query(g[['e', 'n']])[0] <= 5000, index=g.index)
    alt, jung = (g[g.site_type.eq(t)] for t in ('passage_grave', 'stone_cist'))
    voll = lambda t: t[t.laenge_m.notna() & ~t.mindestmass]
    flaeche = lambda t: (t.laenge_m * t.breite_m).dropna().values
    a, b = voll(alt).laenge_m.values, voll(jung).laenge_m.values
    return dict(**vergleich(a, b), laengen=dict(passage_grave=sorted(a), stone_cist=sorted(b)), lorenz=dict(passage_grave=lorenz(a), stone_cist=lorenz(b)),
                median=dict(passage_grave=np.median(a), stone_cist=np.median(b)), gesamt=dict(passage_grave=len(alt), stone_cist=len(jung)),
                varianten={'mit Mindestmaßen': vergleich(alt.laenge_m.dropna().values, jung.laenge_m.dropna().values),
                           'nur Steinkisten bis 5 km von einem Ganggrab': vergleich(a, voll(jung[nah[jung.index]]).laenge_m.values),
                           'Kammerfläche': vergleich(flaeche(voll(alt)), flaeche(voll(jung)))})


# --- F2 ---------------------------------------------------------------------
def f2(g):
    t = g[g.site_type.eq('passage_grave') & g.laenge_m.notna() & ~g.mindestmass]
    xy, L = t[['e', 'n']].values.astype(float), t.laenge_m.values

    def lauf(anteil):
        k = round(len(L) * anteil)
        D = np.hypot(*(xy[:, None] - xy[None]).transpose(2, 0, 1))
        np.fill_diagonal(D, np.inf)
        abstand = lambda i: D[np.ix_(i, i)].min(1).mean()
        gross = np.argsort(-L, kind='stable')[:k]
        null = [abstand(rng.permutation(len(L))[:k]) for _ in range(N_PERM)]
        d = abstand(gross)
        return gross, dict(n=len(L), k=k, ab_laenge=L[gross].min(), abstand_m=d, **null_info(null), p=p_wert(null, d)), null
    gross, haupt, null = lauf(.25)
    # Ergänzend: ähneln sich benachbarte Gräber in der Größe? Moran's I, Nachbarn bis 2 km.
    W = (np.hypot(*(xy[:, None] - xy[None]).transpose(2, 0, 1)) <= 2000).astype(float)
    np.fill_diagonal(W, 0)
    moran = lambda z: len(z) / W.sum() * (z @ W @ z) / (z @ z)
    z = L - L.mean()
    mn = [moran(rng.permutation(z)) for _ in range(N_PERM)]
    ist = set(gross)
    return dict(**haupt, histogramm=hist(null, haupt['abstand_m']), punkte=[[int(e), int(n), l, i in ist] for i, ((e, n), l) in enumerate(zip(xy, L))],
                moran=dict(I=moran(z), **null_info(mn), p=p_wert(mn, moran(z))), varianten={'größtes Zehntel': lauf(.1)[1], 'größtes Drittel': lauf(1 / 3)[1]})


def hist(null, wert, n=40):
    lo, hi = min(np.min(null), wert), max(np.max(null), wert)
    z, k = np.histogram(null, n, (lo, hi))
    return dict(von=lo, bis=hi, anzahl=z)


# --- F3 ---------------------------------------------------------------------
def f3(g, v, c14, kurve):
    gang = g[g.site_type.eq('passage_grave')][['e', 'n']]
    kiste = cKDTree(gang).query(g[g.site_type.eq('stone_cist')][['e', 'n']])[0]

    def lauf(radius, typen=None, ab=-1):
        w = (v if typen is None else v[v.typ.isin(typen)]).abstand_m.values
        a, b = (q[(q > ab) & (q <= radius)] for q in (kiste, w))
        alle, null = np.r_[a, b], []
        for _ in range(N_PERM):
            null.append(np.median(rng.choice(alle, len(a), replace=False)))
        d = np.median(a)
        return a, b, null, dict(n_kisten=len(a), n_vergleich=len(b), median_m=d, median_vergleich_m=np.median(b), **null_info(null), p=p_wert(null, d))
    a, b, null, haupt = lauf(5000)
    x = np.arange(0, 5001, 100)
    kurven = {k: [(q <= r).mean() for r in x] for k, q in (('stone_cist', a), ('vergleich', b))}
    # Nachnutzung: 14C-Daten aus Ganggräbern, Wahrscheinlichkeitsmasse je Phase
    t = c14[c14.region.eq('FAL') & c14.site_type.eq('passage_grave')]
    P, jahre = kalibriere(t, kurve)
    phasen = {'vor 3000': jahre < -3000, '3000–2400': (jahre >= -3000) & (jahre < -2400), '2400–1700': (jahre >= -2400) & (jahre <= -1700), 'nach 1700': jahre > -1700}
    masse = {k: P[:, m].sum(1) for k, m in phasen.items()}
    spaet = pd.Series(P[:, jahre >= -2400].sum(1) > .95, index=t.site_id.values).groupby(level=0).any()
    return dict(**haupt, x=x, kurven=kurven, histogramm=hist(null, haupt['median_m']), ausserhalb=int((kiste > 5000).sum()),
                nachnutzung=dict(graeber=int(len(spaet)), graeber_spaet=int(spaet.sum()), daten=len(t), masse={k: m.sum() for k, m in masse.items()}),
                varianten={'Umkreis 2 km': lauf(2000)[3], 'Umkreis 10 km': lauf(10000)[3], 'nur Vergleich mit Hügeln': lauf(5000, ['Mound'])[3],
                          'ohne Abstände bis 150 m': lauf(5000, ab=150)[3]})


# --- Kalibration --------------------------------------------------------------
def lies_kurve():
    a = np.array([[float(q) for q in z.split(',')[:3]] for z in (HIER / 'daten/intcal20-ausschnitt.14c').read_text(encoding='utf-8').splitlines() if z.strip() and z[0] != '#'])
    a = a[np.argsort(a[:, 0])]
    bp = np.arange(2600, 7401, 5.)
    return -(bp - 1949), np.interp(bp, a[:, 0], a[:, 1]), np.interp(bp, a[:, 0], a[:, 2])  # Jahre v. Chr. negativ, ohne Jahr 0


def kalibriere(t, kurve):
    jahre, mu, sig = kurve
    var = t.sigma_bp.values[:, None] ** 2 + sig ** 2
    P = np.exp(-.5 * (t.age_bp.values[:, None] - mu) ** 2 / var) / np.sqrt(var)
    return P / P.sum(1, keepdims=True), jahre


# --- F4 ---------------------------------------------------------------------
def spanne3(x):
    """Erwartete Spanne von drei zufällig gezogenen Werten (exakt über Ordnungsstatistiken)."""
    x = np.sort(x)
    n, i = len(x), np.arange(len(x))
    c = n * (n - 1) * (n - 2) / 6
    return float((x * (i * (i - 1) - (n - 1 - i) * (n - 2 - i)) / 2).sum() / c)


def f4(c14, kurve, regionen=REGIONEN):
    P, jahre = kalibriere(c14, kurve)
    order = np.argsort(jahre)
    cdf = np.cumsum(P[:, order], 1)
    c14 = c14.assign(median=jahre[order][(cdf >= .5).argmax(1)])
    art = {'grave': 'Grab', 'settlement': 'Siedlung', 'enclosure': 'Erdwerk'}

    def lauf(daten):
        s = daten[daten.context_type.isin(art)].groupby(['region', 'site_id', 'label', 'context_type'])['median'].agg([('n', 'size'), ('von', 'min'), ('bis', 'max'), ('werte', list)]).reset_index()
        s = s[s.n >= 3]
        s['spanne'] = s.werte.map(spanne3)
        q = s[s.context_type.ne('enclosure')]
        wert, grab, reg = q.spanne.values, q.context_type.eq('grave').values, q.region.values
        diff = lambda m: np.mean([wert[m & (reg == r)].mean() - wert[~m & (reg == r)].mean() for r in gueltig])
        gueltig = [r for r in regionen if (grab & (reg == r)).sum() > 1 and (~grab & (reg == r)).sum() > 1]
        null = []
        for _ in range(N_PERM):
            m = grab.copy()
            for r in gueltig:
                i = np.flatnonzero(reg == r)
                m[i] = m[rng.permutation(i)]
            null.append(diff(m))
        d = diff(grab)
        return s, null, dict(differenz=d, regionen=gueltig, n=q.groupby('context_type').size().to_dict(), **null_info(null), p=p_wert(null, d))
    s, null, haupt = lauf(c14)
    kurzlebig = c14[~c14.material.str.contains('charcoal|wood|peat|soil|nicht angegeben|misc', case=False, na=True)]
    return dict(**haupt, histogramm=hist(null, haupt['differenz']), median={k: v.spanne.median() for k, v in s.groupby('context_type')},
                plaetze=[[r.region, r.label, r.context_type, r.n, int(r.von), int(r.bis), round(r.spanne)] for r in s.sort_values('spanne').itertuples()],
                varianten={'ohne Holz und Holzkohle': lauf(kurzlebig)[2], 'nur Genauigkeit bis ± 60': lauf(c14[c14.sigma_bp <= 60])[2]})


# --- F5 ---------------------------------------------------------------------
def f5(f, g):
    status = {'battle_axe', 'dagger'}
    gang = cKDTree(g[g.site_type.eq('passage_grave')][['e', 'n']])

    def lauf(feld, t, arten=status, m=100):
        zelle = pd.factorize(pd.Series(list(zip(t.e // feld, t.n // feld))))[0]
        ist = t.artifact_type.isin(arten).values
        m = min(m, ist.sum(), (~ist).sum())

        def belegt(maske):  # erwartete Zahl belegter Felder bei m Funden (Hurlbert)
            c = np.bincount(zelle[maske])
            c, n = c[c > 0], int(maske.sum())
            fehlt = np.ones(len(c))
            for j in range(m):
                fehlt *= np.clip(n - c - j, 0, None) / (n - j)
            return float((1 - fehlt).sum())
        diff = lambda x: belegt(x) - belegt(~x)
        null = [diff(rng.permutation(ist)) for _ in range(N_PERM)]
        return null, dict(m=int(m), felder_status=belegt(ist), felder_beile=belegt(~ist), differenz=diff(ist), n_status=int(ist.sum()), n_beile=int((~ist).sum()), **null_info(null), p=p_wert(null, diff(ist)))
    null, haupt = lauf(5000, f)
    axt = f[~f.artifact_type.eq('dagger')]
    abst = pd.Series(gang.query(f[['e', 'n']])[0], index=f.artifact_type.values)
    return dict(**haupt, histogramm=hist(null, haupt['differenz']), typen=f.artifact_type.value_counts().to_dict(), abstand_ganggrab_median=abst.groupby(level=0).median().to_dict(),
                punkte=[[int(r.e), int(r.n), r.artifact_type] for r in f.itertuples()],
                varianten={'2-km-Felder': lauf(2000, f)[1], '10-km-Felder': lauf(10000, f)[1], 'nur Streitäxte gegen Beile': lauf(5000, axt, {'battle_axe'}, 50)[1],
                           'ein Fund je Fundstelle': lauf(5000, f.drop_duplicates('site_id'))[1]})


# --- F6 ---------------------------------------------------------------------
def f6(c14, kurve, regionen=REGIONEN):
    def lauf(t, n_perm=N_SPD):
        t = t.sort_values(['region', 'site_id', 'age_bp'])
        neu = (t.site_id != t.site_id.shift()) | (t.age_bp.diff() > 100)
        P, jahre = kalibriere(t, kurve)
        block = neu.cumsum().values - 1
        B = np.zeros((block[-1] + 1, P.shape[1]))
        np.add.at(B, block, P)
        B /= np.bincount(block)[:, None]
        erst = t[neu.values]
        ok = (jahre >= -4000) & (jahre <= -1700)
        kern = np.ones(21) / 21  # gleitendes Mittel über 105 Jahre
        B = np.apply_along_axis(np.convolve, 1, B, kern, 'same')[:, ok][:, ::4]
        x = jahre[ok][::4]
        platz = pd.factorize(erst.site_id)[0]
        S = np.zeros((platz.max() + 1, len(x)))
        np.add.at(S, platz, B)
        reg = erst.groupby(platz).region.first().values
        # Permutiert werden ganze Fundplätze; jede Kurve ist auf Fläche 1 in 4000–1700 normiert.
        spd = lambda r: np.array([(k := S[r == a].sum(0)) / k.sum() / 20 * 1000 for a in regionen])
        ist = spd(reg)
        null = np.array([spd(rng.permutation(reg)) for _ in range(n_perm)])
        lo, hi = np.percentile(null, [2.5, 97.5], axis=0)
        flaeche = lambda k: (np.clip(k - hi, 0, None) + np.clip(lo - k, 0, None)).sum(-1)
        fn = flaeche(null)
        p = [(1 + (fn[:, i] >= flaeche(ist)[i]).sum()) / (n_perm + 1) for i in range(len(regionen))]
        return x, ist, lo, hi, dict(p_region=dict(zip(regionen, p)), p_holm=dict(zip(regionen, holm(p))), p=float(holm(p).min()),
                                   plaetze=dict(pd.Series(reg).value_counts()), bloecke=dict(erst.region.value_counts()), daten=dict(t.region.value_counts()))
    x, ist, lo, hi, haupt = lauf(c14)
    phasen = {}
    for i, r in enumerate(regionen):
        for name, m in (('mehr', ist[i] > hi[i]), ('weniger', ist[i] < lo[i])):
            j = np.flatnonzero(m)
            for seg in np.split(j, np.flatnonzero(np.diff(j) > 1) + 1):
                if len(seg) >= 3:
                    phasen.setdefault(r, []).append([name, int(min(x[seg])), int(max(x[seg]))])
    ohne = c14[~c14.material.str.contains('shell|residue|food|peat|soil|fish|seal', case=False, na=False)]
    gen = c14[c14.sigma_bp <= 60]
    return dict(**haupt, jahre=x, spd=dict(zip(regionen, ist)), lo=dict(zip(regionen, lo)), hi=dict(zip(regionen, hi)), abweichungen=phasen,
                varianten={'ohne Muscheln, Speisereste und Torf': lauf(ohne, 999)[4], 'nur Genauigkeit bis ± 60': lauf(gen, 999)[4]})


# --- F7, F8: Bauaufwand nach Laabs und Wunderlich 2025 ---------------------------
def aufwand(paare, breite, varianten):
    (ka, a), (kb, b) = paare.items()
    return dict(**vergleich(a, b), klasse=breite, laengen={ka: sorted(a), kb: sorted(b)}, lorenz={ka: lorenz(a), kb: lorenz(b)},
                median={ka: np.median(a), kb: np.median(b)}, groesster={ka: a.max(), kb: b.max()}, varianten={k: vergleich(*v) for k, v in varianten.items()})


def f7(k):
    k = k[k.typ.ne('Grabhügel')]
    def paar(t=k, spalte='aufwand_ph', gegen='Westmecklenburg'):
        return [t.loc[t.region.eq(r), spalte].values for r in (gegen, 'Rügen')]
    return aufwand(dict(zip(('westmecklenburg', 'ruegen'), paar())), 5000,
                   {'gegen das Elbe-Weser-Dreieck': paar(gegen='Elbe-Weser-Dreieck'), 'Aufwand ohne Hügel': paar(spalte='aufwand_ohne_huegel_ph'),
                    'ohne Ganggräber': paar(k[k.typ.ne('Ganggrab')])})


def f8(k):
    k = k[k.typ.eq('Grabhügel')]
    def paar(t, perioden=('Periode I', 'Periode II', 'Periode II-III', 'Periode III')):
        return [t.loc[t.periode.isin(p), 'aufwand_ph'].values for p in (['Einzelgrabkultur'], perioden)]
    j = k[k.region.eq('Jütland')]
    return aufwand(dict(zip(('einzelgrab', 'bronzezeit'), paar(j))), 2000,
                   {'alle Regionen': paar(k), 'nur Periode I und II': paar(j, ('Periode I', 'Periode II')),
                    'gleiche Hügel nur einmal': paar(j.drop_duplicates(['name', 'kennung', 'huegel_m3', 'periode']))})


# --- F11: Bernstein in Flintbek ------------------------------------------------
def f11(t):
    def lauf(t, selten='bernstein', haeufig='keramik'):
        a, b = (t[c].values / t[c].sum() for c in (selten, haeufig))
        n, null, boot = len(t), [], []
        for _ in range(N_PERM):
            tausch = rng.random(n) < .5
            null.append(gini(np.where(tausch, b, a)) - gini(np.where(tausch, a, b)))
        while len(boot) < N_PERM:
            i = rng.integers(n, size=n)
            if a[i].sum() > 0:
                boot.append(gini(a[i]) - gini(b[i]))
        d = gini(a) - gini(b)
        return null, dict(gini_selten=gini(a), gini_haeufig=gini(b), n=n, differenz=d, intervall=np.percentile(boot, [2.5, 97.5]), **null_info(null), p=p_wert(null, d))
    null, haupt = lauf(t)
    top = t.sort_values(['bernstein', 'keramik'], ascending=False)
    return dict(**haupt, histogramm=hist(null, haupt['differenz']), summe=dict(bernstein=t.bernstein.sum(), keramik=t.keramik.sum()), mit_bernstein=(t.bernstein > 0).sum(),
                erste=dict(stueck=top.bernstein.iloc[0], anteil=100 * top.bernstein.iloc[0] / t.bernstein.sum()), zweite=dict(stueck=top.bernstein.iloc[1]),
                anlagen=[[x.la, x.bauform, x.bernstein, x.keramik] for x in top.itertuples()],
                varianten={'Gewicht statt Stückzahl': lauf(t, 'bernstein_g', 'keramik_g')[1], 'Steinartefakte statt Keramik': lauf(t, haeufig='stein')[1],
                           'ohne LA 6': lauf(t[t.la.ne('6')])[1], 'ohne Ganggräber': lauf(t[t.bauform.ne('Ganggrab')])[1]})


if __name__ == '__main__':
    g, v, f, c14 = (lies(n + '.csv') for n in ('graeber-falbygden', 'vergleichsdenkmaeler-falbygden', 'einzelfunde-falbygden', 'c14'))
    g['mindestmass'] = g.mindestmass.astype(bool)
    kurve = lies_kurve()
    e = dict(F1=f1(g), F2=f2(g), F3=f3(g, v, c14, kurve), F4=f4(c14, kurve), F5=f5(f, g), F6=f6(c14, kurve))
    # Erweiterung um weitere Regionen, nach F1 bis F6 gerechnet, damit deren Zufallszahlen gleich bleiben.
    k, sho = lies('bauaufwand-kiel.csv'), lies('c14-schleswig-holstein.csv')
    sechs = f6(pd.concat([c14, sho]), kurve, REGIONEN + ['SHO'])
    e |= dict(F7=f7(k), F8=f8(k), F9=f4(sho, kurve, ['SHO']), F10={**sechs, 'p': sechs['p_holm']['SHO'], 'varianten': {k: {**v, 'p': v['p_holm']['SHO']} for k, v in sechs['varianten'].items()}})
    e['F11'] = f11(lies('flintbek-funde.csv'))
    for gruppe in (list(e)[:6], list(e)[6:]):
        for k, p in zip(gruppe, holm([e[k]['p'] for k in gruppe])):
            e[k]['p_gemeinsam'] = p
    json.dump(rund(dict(stand='2026-12-23', startwert=SEED, **e), 4), open(HIER / 'ergebnisse/ergebnisse.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    weg = {'laengen', 'lorenz', 'punkte', 'histogramm', 'x', 'kurven', 'plaetze', 'jahre', 'spd', 'lo', 'hi', 'anlagen'}
    for k in e:
        print(k, json.dumps(rund({a: b for a, b in e[k].items() if a not in weg}), ensure_ascii=False, indent=1))
