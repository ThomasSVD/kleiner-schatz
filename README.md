# Kleiner Schatz 🌱

**Was ist das?** Ein Taufgeschenk: Der Taufpate bespart für sein Patenkind einen
ETF-Sparplan, und diese Seite ist der persönliche, passwortgeschützte Begleiter
dazu — sie zeigt live, wie der Schatz wächst, was man später damit machen könnte
(mit Reglern zum Spielen), und führt eine Chronik aller Einzahlungen.
Live: **https://thomassvd.github.io/kleiner-schatz/**

**Ziel der Architektur:** 18+ Jahre überleben, ohne Wartung, ohne laufende
Kosten. Deshalb: eine einzige statische HTML-Datei, kein Framework, keine
Laufzeit-Abhängigkeiten, gehostet auf GitHub Pages (kostenlos). Alle
persönlichen Daten und das Foto sind mit AES-256-GCM verschlüsselt — das Repo
kann deshalb gefahrlos öffentlich sein.

---

## Neustart nach langer Zeit (auch für KI-Assistenten)

Du (oder eine KI, der du dieses Repo gibst) brauchst genau zwei Dinge:
dieses Repo und das **Passwort** (siehe unten). Dann:

```bash
git clone https://github.com/ThomasSVD/kleiner-schatz.git
cd kleiner-schatz
node wiederherstellen.mjs DAS_PASSWORT   # holt daten.json, foto.jpg, .salt, .passwort zurück
```

Danach ist der Arbeitsstand komplett — weiter mit dem normalen Ablauf unten.
An eine KI kannst du z. B. schreiben: *„Lies das README. Führe
`node wiederherstellen.mjs <passwort>` aus und trage dann in daten.json eine
Sonderzahlung von 50 € von Oma zum Geburtstag ein, baue und pushe."*

## Zahlen aktualisieren (der normale Ablauf)

1. `daten.json` editieren:
   - Sonderzahlung: in `sonderzahlungen` → `{ "datum": "2027-10-23", "betrag": 50, "von": "Oma", "anlass": "2. Geburtstag" }`
   - Echter Depotstand: in `standEintraege` → `{ "datum": "2027-03-12", "wert": 187.43 }`
   - Auch Monatsrate, Rendite-/Inflationsannahme, Meilensteine, Texte und die
     ETF-Erklärung stehen dort.
2. `node build.mjs` — verschlüsselt alles und erzeugt `docs/index.html`
3. `git add -A && git commit -m "Update" && git push` — nach 1–2 Minuten live

## Passwort

Das Passwort steht **absichtlich nirgends in diesem Repo** — sonst wäre die
Verschlüsselung sinnlos. Es liegt:
- handschriftlich in der Taufkarte (bei der Familie),
- im Passwortmanager des Taufpaten (Eintrag: „Kleiner Schatz / kleiner-schatz"),
- lokal in der Datei `.passwort` (nicht im Git).

**Passwort ändern:** neuen Wert in `.passwort` schreiben → `node build.mjs` →
pushen. Geräte mit „merken" müssen sich danach einmal neu anmelden.

## Wie es technisch funktioniert

| Datei | Zweck | Im Git? |
|---|---|---|
| `template.html` | komplette Seite (Design + Logik), ohne persönliche Daten | ja |
| `daten.json` | alle Zahlen, Termine, Texte | **nein** (nur lokal) |
| `foto.jpg` | das Foto | **nein** (nur lokal) |
| `.passwort`, `.salt` | Passwort · Krypto-Salt | nein · ja |
| `build.mjs` | verschlüsselt daten+foto → `docs/index.html` | ja |
| `wiederherstellen.mjs` | Umkehrung: aus `docs/index.html` + Passwort die lokalen Dateien zurückholen | ja |
| `docs/index.html` | die veröffentlichte Seite (GitHub Pages served aus `/docs`) | ja |
| `fonts/` | Space Grotesk, SIL Open Font License, wird beim Build eingebettet | ja |
| `qr-taufkarte.png/svg` | QR-Code zur Seite in den Kartenfarben | nein (nur lokal) |

Krypto: PBKDF2-SHA-256 (310 000 Runden) → AES-256-GCM. Payload in
`docs/index.html`: Base64 aus 16 Byte Salt + 12 Byte IV + Ciphertext. Der Salt
ist konstant (steht in `.salt`), damit „auf diesem Gerät merken" Builds
überlebt; der IV ist pro Build frisch.

Die Seite selbst rechnet bei jedem Aufruf live mit dem aktuellen Datum (Alter,
eingezahlte Summe, Projektion). Nur echte Depotstände werden von Hand
nachgetragen. Rendite (6 %) und Inflation (2 %) sind bewusst als Annahmen
beschriftet — die Seite gibt keine Anlageberatung.
