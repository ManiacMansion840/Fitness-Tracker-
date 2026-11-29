# 🍎 FoodScan Tracker

Statische Web-App zum Scannen von Lebensmitteln und Tracken von Kalorien, Protein und Makros – inkl. Ziel-Rechner und Langzeit-Verlauf.

## Features

- **🍽 Teller fotografieren (Foto → fertig)**: Foto aufnehmen (Kamera/Galerie) – ein lokal im Browser laufendes Food-101-KI-Modell (ConvNeXt-tiny via transformers.js, das Foto verlässt das Gerät nicht) analysiert Vollbild **und 3×3 Ausschnitte**, erkennt also auch **mehrere Gerichte auf einem Teller**; pro Gericht: Nährwerte + Mengen-Vorschlag aus eingebauter Datenbank. Einzeln antippen (Menge anpassen) oder **„Alle erkannten hinzufügen"** (Mahlzeit wird nach Tageszeit vorgeschlagen)
- **Mikronährstoffe**: Vitamin A/C/D/E/K, B1/B6/B12, Folsäure, Calcium, Eisen, Magnesium, Kalium, Zink, Jod, Selen – pro Tag getrackt mit DGE-Sollwerten (aus Open Food Facts, Foto-Datenbank oder manueller Eingabe)
- **💧 Flüssigkeitstracking**: Wasserziel pro Tag (Standard 2500 ml, im Profil einstellbar), Quick-Buttons (+250/+500/+1000 ml) und eigene Menge im Tagebuch, Ø im Verlauf
- **📷 Barcode-Scan per Kamera** (ZXing) oder manuelle Barcode-Eingabe – genauer für verpackte Produkte
- **Open-Food-Facts-Anbindung**: Produktsuche + Barcode-Lookup mit echten Nährwerten (pro 100 g)
- **Manuelle Erfassung** für Lebensmittel ohne Barcode
- **Tagebuch** mit Mahlzeiten (Frühstück, Mittag, Abendessen, Snacks), Tages-Summen und Fortschrittsbalken
- **Ziel-Rechner**: Grundumsatz (Mifflin-St. Jeor), TDEE über Aktivitätsfaktor, Kalorienziel je nach Ziel (Abnehmen / Halten / Muskelaufbau) sowie Protein-, Kohlenhydrat- und Fettziele
- **Verlauf**: Charts für Kalorien & Protein (7/14/30/90 Tage, mit Ziellinie), Makro-Verteilung, Gewichtsverlauf, Statistiken
- **Lokale Speicherung** in `localStorage` + JSON-Export/Import

## Starten

Die Kamera (und `crypto.randomUUID`) benötigt einen sicheren Kontext – `localhost` zählt als sicher:

```bash
cd food-tracker
python3 -m http.server 8000
# dann öffnen: http://localhost:8000
```

Im Internet z. B. über GitHub Pages (HTTPS) funktioniert alles ebenfalls.

## Technisches

- Reines HTML/CSS/JS (ES-Module), keine Build-Schritte
- [TensorFlow.js + MobileNet](https://www.tensorflow.org/js) für die On-Device-Bilderkennung (CDN, Modell wird beim ersten Foto geladen und gecacht)
- [Chart.js](https://www.chartjs.org/) für Diagramme (CDN)
- [ZXing](https://github.com/zxing-js/browser) für Barcode-Erkennung (CDN)
- [Open Food Facts API v2](https://world.openfoodfacts.org/data) für Produktdaten (CORS offen, direkt aus dem Browser)

## Dateien

- `index.html` – Layout & Modals
- `styles.css` – Styling
- `js/nutrition.js` – Nährwert-Mathe, Zielberechnung, Datumshilfen
- `js/db.js` – localStorage-Persistenz
- `js/off.js` – Open-Food-Facts-Client
- `js/scanner.js` – Kamera-Scan
- `js/vision.js` – Foto-Analyse (Food-101-Modell via transformers.js, on-device; Vollbild + 3×3 Grid, Download-Fortschritt, Retry + MobileNet-Fallback)
- `sw.js` – Service Worker (network-first, nie ohne Antwort): cached App + KI-Modell nach dem ersten Laden (offline nutzbar); bei Problemen „🧹 App-Cache zurücksetzen" im Profil
- Globaler JS-Fehler-Banner oben in der App zeigt Lade-/Laufzeitfehler mit Datei:Zeile an
- `js/dish.js` – führt die Erkennungen zusammen (Multi-Gericht, Mengen-Vorschlag)
- `js/fooddb.js` – eingebaute Gericht→Nährwert-Tabelle (Makros + Mikronährstoffe) für die Foto-Erkennung
- `js/app.js` – UI-Logik
