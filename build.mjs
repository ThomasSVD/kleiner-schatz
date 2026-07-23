#!/usr/bin/env node
// Baut docs/index.html: verschlüsselt daten.json (+ foto.jpg) mit dem Passwort
// aus .passwort und fügt alles in template.html ein. Keine Abhängigkeiten.
// Aufruf: node build.mjs
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";

const subtle = globalThis.crypto.subtle;

const passwort = readFileSync(".passwort", "utf8").trim();
if (!passwort) { console.error("Kein Passwort in .passwort gefunden."); process.exit(1); }

const daten = JSON.parse(readFileSync("daten.json", "utf8"));

let foto = "";
if (existsSync("foto.jpg")) {
  foto = "data:image/jpeg;base64," + readFileSync("foto.jpg").toString("base64");
}

// Salt bleibt über alle Builds gleich (damit gemerkte Geräte angemeldet bleiben),
// der IV ist bei jedem Build frisch – so verlangt es AES-GCM.
let salt;
if (existsSync(".salt")) {
  salt = Uint8Array.from(Buffer.from(readFileSync(".salt", "utf8").trim(), "hex"));
} else {
  salt = crypto.getRandomValues(new Uint8Array(16));
  writeFileSync(".salt", Buffer.from(salt).toString("hex"));
}
const iv = crypto.getRandomValues(new Uint8Array(12));

const km = await subtle.importKey("raw", new TextEncoder().encode(passwort), "PBKDF2", false, ["deriveKey"]);
const key = await subtle.deriveKey(
  { name: "PBKDF2", salt, iterations: 310000, hash: "SHA-256" },
  km, { name: "AES-GCM", length: 256 }, false, ["encrypt"]
);
const klartext = new TextEncoder().encode(JSON.stringify({ daten, foto }));
const ct = new Uint8Array(await subtle.encrypt({ name: "AES-GCM", iv }, key, klartext));

const payload = Buffer.concat([Buffer.from(salt), Buffer.from(iv), Buffer.from(ct)]).toString("base64");

// Schrift einbetten (liegt als woff2 im Repo, Lizenz: SIL OFL)
let fontsCss = "";
if (existsSync("fonts/SpaceGrotesk.woff2")) {
  const b64 = readFileSync("fonts/SpaceGrotesk.woff2").toString("base64");
  fontsCss = `@font-face{font-family:'Space Grotesk';font-style:normal;font-weight:300 800;font-display:swap;src:url(data:font/woff2;base64,${b64}) format('woff2')}`;
}

const buildDatum = new Date().toLocaleDateString("de-DE", { day: "numeric", month: "long", year: "numeric" });

let html = readFileSync("template.html", "utf8")
  .replace("__FONTS_CSS__", fontsCss)
  .replace("__PAYLOAD__", payload)
  .replaceAll("__BUILDDATE__", buildDatum);

mkdirSync("docs", { recursive: true });
writeFileSync("docs/index.html", html);
console.log(`docs/index.html gebaut (${(html.length / 1024).toFixed(0)} KB, Foto: ${foto ? "ja" : "nein"}, Stand: ${buildDatum})`);
