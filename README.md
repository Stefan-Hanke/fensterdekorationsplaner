# 🪟 Fensterdekorationsplaner

Kleine Web-App zum Planen von Fensterdekorationen, z. B. für Ostern oder Weihnachten.
Läuft komplett im Browser (statische Seite, kein Backend) und wird über GitHub Pages veröffentlicht.

## Funktionen

- **Mehrere Fenster** mit eigenen Maßen in cm, Flügeln/Sprossen, Rahmenbreite und -farbe
- **Vorlagen** für typische Fenster (Standardfenster, zweiflügelig, Balkontür, Dachfenster …)
- **Ornament-Sammlung** nach Anlass: Weihnachten, Ostern, Herbst, Allgemein
- Ornamente per Klick oder Drag & Drop platzieren, verschieben, skalieren, drehen, einfärben, spiegeln
- **Tag-/Abendansicht** (beleuchtet)
- **Stückliste** pro Fenster (welches Ornament, Farbe, Größe, Anzahl)
- **Schablonen 1:1** drucken – Ornamente in Originalgröße als Bastelvorlage
- Plan als **Bild (PNG)** speichern oder mit Stückliste **drucken**
- Automatisches Speichern im Browser, dazu **Projekt als Datei** speichern/laden
- Rückgängig/Wiederholen, Tastaturkürzel (Pfeiltasten, Entf, Strg+D, Strg+Z)

## Lokal starten

Wegen der ES-Module braucht es einen kleinen Webserver:

```sh
python3 -m http.server 8000
# dann http://localhost:8000 öffnen
```

## Neue Ornamente hinzufügen

Alle Ornamente stehen in [`js/ornaments.js`](js/ornaments.js). Jedes wird als SVG in einer
100×100-Box gezeichnet und bekommt Name, Anlass (`season`) und Standardfarbe.

## Veröffentlichung

Live: https://stefan-hanke.github.io/fensterdekorationsplaner/

Jeder Push auf `main` wird automatisch über GitHub Pages veröffentlicht
(Einstellungen → Pages → „Deploy from a branch“, `main` / Root).
