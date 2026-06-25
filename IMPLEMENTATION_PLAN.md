# HTBAH-Creator – Implementationsplan

## Überblick

Ein **browserbasiertes Single-Page-Application (SPA)** zur vollständigen Charaktererstellung für das „How to Be a Hero" (HTBAH) Pen & Paper Regelwerk – inklusive aller Hausregeln (Eigene Ergänzungen + Horseshoe-Setting).

Der Creator führt den Spieler Schritt für Schritt durch die Charaktererstellung und berechnet alle Werte automatisch gemäß den Regelwerksregeln. Er soll sowohl beim Erstellen als auch beim späteren Bearbeiten/Verwalten des Charakterbogens nützlich sein.

---

## Technologiestack

- **Vanilla HTML + CSS + JavaScript** (kein Framework – leichtgewichtig, portabel)
- **Lokale JSON-Datenspeicherung** (localStorage für persistente Sitzungen)
- **PDF-Export** via [jsPDF](https://github.com/parallax/jsPDF) (CDN)
- **JSON-Export & -Import** nativ (File API)
- Keine Build-Tools erforderlich – direkt im Browser lauffähig

---

## Open Questions

> [!NOTE]
> **Skill-System**: ✅ Beide Modi werden unterstützt:
> 1. **Klassisch (Grundregelwerk)**: Freie Fähigkeiten, die der Spieler selbst benennt
> 2. **Horseshoe**: Vordefinierte Fähigkeitenliste + feste Waffenfähigkeiten + Magie-Schulen
>
> Der Modus wird per Umschalter gewählt und wirkt sich auf Fähigkeiten-Tab, Magie-Tab und Waffenfähigkeiten aus.

> [!NOTE]
> **Level-System**: ✅ Beide Modi werden unterstützt:
> 1. **Milestone**: Stufe wird manuell durch den SL festgelegt
> 2. **XP**: Aufstieg nach der Tabelle (1.000 / 2.000 / 3.000 / 4.000 / 5.500 / ... EP)
>
> Der Modus wird per Umschalter im Level-Tab gewählt.

> [!IMPORTANT]
> **Arkaneum-Berechnung**: ⏳ Noch offen – wird vom User ergänzt.
> Das Arkaneum-Maximum wird im Creator als editierbares Feld angelegt. Die Berechnungsformel wird nachgereicht und dann implementiert.

> [!NOTE]
> **Spezies**: Wird in einem späteren Schritt hinzugefügt. Spezies haben im Horseshoe-System Boni und Mali auf bestimmte Fähigkeiten.
> → Vorerst: Freitext-Feld für die Spezies-Angabe auf dem Charakterbogen.
> → Später: Eigene Spezies-Verwaltung im Einstellungsbereich (mit konfigurierbaren Fähigkeits-Boni/Mali).

> [!NOTE]
> **Alchemos & Golemantik**: Im Horseshoe-Regelwerk sind diese zwei Schulen bisher nur mit Titeln (ohne Beschreibungstext) dokumentiert. Sie werden als auswählbare Schulen angelegt – mit Platzhalter-Einträgen, die später befüllt werden können.

---

## Geplante Features (aus META.md)

| Feature | Status |
|---|---|
| Allgemeine Charakterinfos | ✅ geplant |
| Skill-System (klassisch / Horseshoe) | ✅ geplant |
| Level-System (Milestone / XP) | ✅ geplant |
| JSON & PDF Export/Import | ✅ geplant |
| Waffen & Inventar | ✅ geplant |
| Währungsfeld | ✅ geplant |
| Einstellungsbereich | ✅ geplant |
| Geistesblitzpunkte | ✅ geplant |
| Zaubersprüche & Schulen | ✅ geplant |

---

## Vorgeschlagene Struktur

### Dateistruktur

```
HTBAH-Creator/
├── index.html          # Haupt-SPA
├── css/
│   └── style.css       # Gesamtes Styling (Dark Mode, Glassmorphism)
├── js/
│   ├── app.js          # Haupt-Controller, Navigation
│   ├── character.js    # Charakterdaten-Modell & Berechnungen
│   ├── skills.js       # Fähigkeitensystem (klassisch + Horseshoe)
│   ├── magic.js        # Zaubersprüche & Schulen
│   ├── weapons.js      # Waffenfähigkeiten & Inventar
│   ├── export.js       # JSON & PDF Export/Import
│   └── settings.js     # Einstellungsbereich
├── data/
│   ├── skills.json     # Vordefinierte Horseshoe-Fähigkeiten
│   ├── spells.json     # Alle Zauber der 5 Schulen
│   └── weapon-skills.json  # Waffenfähigkeiten pro Waffentyp
└── assets/
    └── howky.png       # Maskottchen (optional)
```

---

## Seitenstruktur / Navigation (Tabs)

Die App ist als **mehrstufiger Charakter-Editor** mit folgenden Reitern aufgebaut:

### Tab 1 – 👤 Charakter
Allgemeine Informationen:
- Name, Geschlecht, Alter, Statur, Beruf, Familienstand, Religion
- Spezies (Freitext oder Dropdown)
- Porträt-Platzhalter / Upload
- Anmerkungen / Hintergrundgeschichte (Freitext)

### Tab 2 – ⚔️ Fähigkeiten
Das Herzstück der Charaktererstellung:

**Modus-Schalter**: Klassisch ↔ Horseshoe

**Klassisch:**
- Freie Eingabe von Fähigkeiten pro Begabung (Handeln / Wissen / Soziales)
- Fähigkeitspunkte-Budget: 400 (anpassbar per Stufe)
- Live-Anzeige: verbleibende Punkte, Begabungswert, Geistesblitzpunkte

**Horseshoe (eigene Ergänzungen):**
- Vordefinierte Fähigkeitenliste (aus dem DOCX: Nahkampf, Fernkampf, Klettern, Schwimmen, Reiten, Fahrkünste, Musizieren, Akrobatik, Tierdressur, Schlösser knacken, Heimlichkeit, Religion, Sprachen, Geschichte, Politik, Medizin, Arkane Kunde, Naturwissenschaften & Mathematik, Technik, Biologie, Spurenlesen, Wahrnehmung, Überzeugen, Flirten, Einschüchtern, Menschenkenntnis, Lügen)
- Punkt-Verteilung per Slider oder direkter Eingabe
- Werte berechnen sich automatisch (Fähigkeitspunkte + Begabungsbonus = Gesamtwert)

**Berechnungs-Panel (immer sichtbar):**
- Handeln-Wert, Wissen-Wert, Soziales-Wert
- Geistesblitzpunkte pro Begabung (Wert / 10, kaufmännisch gerundet)
- Lebenspunkte (Basiswert + Stufenboni)
- Verbleibende Fähigkeitspunkte

### Tab 3 – ✨ Magie
Nur sichtbar, wenn der Charakter magisch begabt ist (Toggle):

- Auswahl der **Zauberschule** (Elementi, Natura, Illusio, Alchemos, Golemantik)
- **Arkaneum-Punkte** (Anzeige + Abstreichen von verbrauchten Punkten)
- **Zauberliste** der gewählten Schule mit:
  - Zauber-Name, Arkaneum-Kosten, Beschreibung
  - Checkboxen für "bekannt / aktiv"
  - Such-/Filterfeld

**Waffenfähigkeiten** (aus dem Horseshoe-Waffenfähigkeiten-DOCX):
- Auswahl von Waffenklassen (Schwerter, Äxte, Stangenwaffen, Bögen, Pistolen, Gewehre, Armbrust 1H/2H, Arkanstab, Arkanzepter)
- Pro Waffenklasse: 3 Fähigkeiten freischaltbar (je 25 / 55 / 85 Nahkampf- oder Fernkampfpunkte)

### Tab 4 – 🎒 Inventar
- Waffen hinzufügen/entfernen (Name, Typ, Schaden z.B. „5W10", Bonus, Beschreibung)
- Allgemeine Gegenstände (Name, Anzahl, Beschreibung)
- **Währungsfeld**: Betrag + Währungsart (Dollar, Credits, Gold, Taler/Schillinge oder benutzerdefiniert)

### Tab 5 – 📈 Level & XP
**Modus-Schalter**: Milestone ↔ XP-System

**XP-Modus:**
- Aktuelle EP eingeben
- Automatische Anzeige der aktuellen Stufe + Fortschrittsbalken zur nächsten Stufe
- Stufentabelle (Stufe 1–11 mit EP-Schwellen und Boni) immer sichtbar
- Beim Stufenaufstieg: automatische Erhöhung von Fähigkeitspunkten & Lebenspunkten

**Milestone-Modus:**
- Stufe manuell einstellen

### Tab 6 – ⚙️ Einstellungen
- Eigene Fähigkeiten anlegen (Name, Begabungsgruppe, Beschreibung)
- Eigene Waffen anlegen (Name, Schaden, Beschreibung)
- Eigene Währungen anlegen
- Eigene Spezies anlegen
- Import von gespeicherten Charakteren (JSON)
- Reset / Neu starten

---

## Berechnungslogik (Regelwerk-Implementierung)

### Begabungswert
```
Begabungswert = Summe aller Fähigkeitspunkte in dieser Gruppe / 10
(kaufmännisch gerundet)
```

### Geistesblitzpunkte
```
GBP pro Begabung = Begabungswert / 10 (kaufmännisch gerundet)
```

### Fähigkeitswert (gesamt)
```
Fähigkeitswert = Zugeteilte Punkte + Begabungswert (max. 100)
```

### Lebenspunkte
```
LP = 100 + (Stufe - 1) × 20 [Stufe 5: +30, Stufe 9: +40]
```

### Kritische Erfolge / Misserfolge (Info-Anzeige)
```
Krit. Erfolg: Wurf ≤ 10% des Fähigkeitswerts
Krit. Misserfolg: Wurf ≥ (Fähigkeitswert × 0.1 + 90)
```

---

## Design-Konzept

- **Dark Mode** als Standard (inspiriert von modernen TTRPG-Apps wie D&D Beyond)
- **Farbpalette**: Dunkelbraun/Schwarz mit goldenen Akzenten (`#c9a84c`) und tiefem Purpur-Violett
- **Glassmorphismus** für Karten/Panels
- **Interaktive Animationen** beim Punkteverteilen (Balken, Zähler)
- **Responsive** für Desktop und Tablet
- Schriftarten: **Cinzel** (Überschriften, Fantasy-Flair) + **Inter** (Fließtext)

---

## Verifikationsplan

### Regelwerk-Tests
- Begabungswert-Berechnung korrekt (kaufmännisches Runden)
- Geistesblitzpunkte korrekt pro Begabung
- Fähigkeitswert-Cap bei 100
- LP-Berechnung je Stufe (inkl. Stufe 5 & 9 Bonus)
- XP-Schwellen-Tabelle vollständig

### UI/UX-Tests
- Alle Tabs navigierbar
- Punkte-Budget wird korrekt abgezogen/addiert
- Export (JSON) erzeugt valide Datei
- Import lädt alle Felder korrekt

### Manuelle Verifikation
- Testcharakter nach Grundregelwerk-Beispiel erstellen
- PDF-Export optisch prüfen
