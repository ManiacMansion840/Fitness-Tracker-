# 🍎 FoodScan Tracker

Statische Web-App zum Scannen von Lebensmitteln und Tracken von Kalorien, Protein und Makros – inkl. Ziel-Rechner und Langzeit-Verlauf.

## Features

- **📷 Barcode-Scan per Kamera** (ZXing) oder manuelle Barcode-Eingabe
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
- `js/app.js` – UI-Logik
