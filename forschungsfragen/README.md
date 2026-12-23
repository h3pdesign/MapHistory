# Forschungsfragen: Etablierung sozialer Hierarchie in der Jungsteinzeit

Elf prüfbare Fragen zur Dissertation „Soziale Räume und Strukturen“, ausgewertet mit realen, offenen Daten. Im Browser: [Forschungsfragen](https://h3pdesign.github.io/MapHistory/#questions).

- [REGELN.md](REGELN.md): Fragen, Erwartungen und Prüfregeln, vor der Auswertung festgelegt
- [ERGEBNISSE.md](ERGEBNISSE.md): Ergebnisse mit Abbildungen
- `fragen.json`: alle Texte in Deutsch und Englisch
- `daten/`: Eingabetabellen
- `ergebnisse/`: Kennzahlen und Abbildungen (SVG)

## Nachrechnen

```sh
python3 forschungsfragen/auswerten.py   # numpy, pandas, scipy
node forschungsfragen/bericht.js
```

`daten_vorbereiten.py` erzeugt `daten/` neu aus dem ArchaeoScape-Katalog und dem Datensatz [Zenodo 14178353](https://zenodo.org/records/14178353). `kammern.py` liest die Kammermaße aus den Registertexten und nennt jede ausgeschlossene Angabe mit Grund.

## Daten und Rechte

| Datei | Inhalt | Quelle und Lizenz |
|---|---|---|
| `c14.csv` | 2742 14C-Daten aus Seeland, Wessex, Orkney, Falbygden und dem westdeutschen Korridor | p3k14c (CC0), XRONOS (CC BY 4.0), siehe Spalte `source_id` |
| `graeber-falbygden.csv` | 607 Ganggräber und Steinkisten mit Kammermaßen, EPSG:3006 | Riksantikvarieämbetet, Aufbereitung Bilotti (CC0) |
| `einzelfunde-falbygden.csv` | 746 Einzelfunde | ebenso |
| `vergleichsdenkmaeler-falbygden.csv` | 9040 übrige Denkmäler, Abstand zum nächsten Ganggrab | ebenso |
| `bauaufwand-kiel.csv` | Arbeitsstunden und Hügelvolumen von 131 Großsteingräbern und 1435 Grabhügeln, ohne Koordinaten, mit Beleg | Laabs und Wunderlich 2025, Zenodo 11357874 (CC BY 4.0), Auswahl und Gebietszuweisung geändert |
| `flintbek-funde.csv` | Bernstein, Keramik und Steinartefakte je Grabanlage, 19 Anlagen | Mischka 2020, Zenodo 6907423 (CC BY 4.0), je Anlage gezählt; Auswahl nach Mischka 2014, Zenodo 1185286 (CC BY 4.0) |
| `c14-schleswig-holstein.csv` | 685 14C-Daten von 74 Fundplätzen | Brozio u. a. 2024, Zenodo 10535170 (CC BY 4.0) |
| `intcal20-ausschnitt.14c` | Kalibrationskurve, 2500 bis 7500 cal BP | Reimer u. a. 2020, doi:10.1017/RDC.2020.41 |

`kiel_vorbereiten.py` erzeugt die Tabelle für F7 und F8 aus der Zenodo-Datei und legt die Gebiete fest. `flintbek_vorbereiten.py` zählt die Funde für F11 aus den Textdateien des Flintbek-Datensatzes. Die Tabelle für F9 und F10 ist einzeln aufbereitet. Bei Schleswig-Holstein zählen Fundplätze südlich von 54,9° N mit 3200 bis 5400 BP. Doppelte Labornummern und drei dänische Plätze sind entfernt, offensichtliche Schreibvarianten von Ortsnamen zusammengeführt.

Gesperrte Quellen sind nicht enthalten. Bitte keine geschützten Koordinaten ergänzen, das Repository ist öffentlich.
