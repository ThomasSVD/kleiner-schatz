# Kleiner Schatz 🌱

Eine einzige, statische HTML-Seite, die den Taufgeschenk-Sparplan zeigt.
Gebaut, um 18+ Jahre ohne Wartung zu überleben: kein Framework, kein Build-System,
keine Laufzeit-Abhängigkeiten, kein Server. Gehostet auf GitHub Pages.

## Wie die Seite funktioniert

- `template.html` – die komplette Seite (Design + Logik), ohne persönliche Daten.
- `daten.json` – **alle Zahlen und Texte** (nicht im Git, nur lokal!).
- `foto.jpg` – das Foto (nicht im Git, nur lokal).
- `.passwort` – das Seiten-Passwort (nicht im Git, nur lokal).
- `build.mjs` – verschlüsselt `daten.json` + Foto mit dem Passwort (AES-256-GCM)
  und erzeugt daraus `docs/index.html`. Nur diese verschlüsselte Datei wird
  veröffentlicht – ohne Passwort sind Daten und Foto nicht lesbar.

## Zahlen aktualisieren (der normale Weg)

1. `daten.json` editieren – oder einfach Claude sagen:
   *„Trag 50 € von Oma zum 1. Geburtstag ein"* oder *„Depotstand: 87,43 € am 12.03."*
   - Sonderzahlung: Eintrag in `sonderzahlungen` → `{ "datum": "2026-10-23", "betrag": 50, "von": "Oma", "anlass": "1. Geburtstag" }`
   - Echter Depotstand: Eintrag in `standEintraege` → `{ "datum": "2027-03-12", "wert": 87.43 }`
2. Bauen: `node build.mjs`
3. Veröffentlichen: `git add -A && git commit -m "Update" && git push`

Nach 1–2 Minuten ist die Seite aktuell.

## Passwort ändern

Neues Passwort in `.passwort` schreiben, dann bauen + pushen.
Achtung: Geräte mit „merken" müssen sich danach einmal neu anmelden.

## Wiederherstellung (falls dieser Rechner mal weg ist)

Alles, was zählt, lässt sich aus der veröffentlichten Seite zurückholen:
`docs/index.html` enthält Daten + Foto verschlüsselt – mit dem Passwort kann
man sie wieder entschlüsseln (das Payload-Format: Base64 aus 16 Byte Salt +
12 Byte IV + AES-256-GCM-Ciphertext; Schlüssel: PBKDF2-SHA-256, 310 000
Runden). Das Passwort also nicht nur auf diesem Rechner aufbewahren.

## Schrift

Space Grotesk (SIL Open Font License), als woff2 in `fonts/` und beim Build
in die Seite eingebettet.
