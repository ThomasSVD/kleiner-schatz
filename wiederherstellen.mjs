#!/usr/bin/env node
// Stellt die lokalen Arbeitsdateien aus der veröffentlichten, verschlüsselten Seite
// wieder her: daten.json, foto.jpg, .salt und .passwort. Keine Abhängigkeiten.
//
// Aufruf nach frischem Klonen:  node wiederherstellen.mjs <passwort>
// (Das Passwort steht NICHT im Repo – siehe README, Abschnitt „Passwort".)
import { readFileSync, writeFileSync, existsSync } from "node:fs";

const subtle = globalThis.crypto.subtle;

const passwort = process.argv[2] || (existsSync(".passwort") ? readFileSync(".passwort", "utf8").trim() : "");
if (!passwort) { console.error("Aufruf: node wiederherstellen.mjs <passwort>"); process.exit(1); }

const html = readFileSync("docs/index.html", "utf8");
const m = html.match(/const PAYLOAD = "([^"]+)"/);
if (!m) { console.error("Kein verschlüsselter Payload in docs/index.html gefunden."); process.exit(1); }

const raw = Buffer.from(m[1], "base64");
const salt = raw.subarray(0, 16), iv = raw.subarray(16, 28), ct = raw.subarray(28);

const km = await subtle.importKey("raw", new TextEncoder().encode(passwort), "PBKDF2", false, ["deriveKey"]);
const key = await subtle.deriveKey(
  { name: "PBKDF2", salt, iterations: 310000, hash: "SHA-256" },
  km, { name: "AES-GCM", length: 256 }, false, ["decrypt"]
);

let pt;
try {
  pt = await subtle.decrypt({ name: "AES-GCM", iv }, key, ct);
} catch {
  console.error("Entschlüsselung fehlgeschlagen – falsches Passwort?");
  process.exit(1);
}

const { daten, foto } = JSON.parse(new TextDecoder().decode(pt));
writeFileSync("daten.json", JSON.stringify(daten, null, 2) + "\n");
if (foto) writeFileSync("foto.jpg", Buffer.from(foto.split(",")[1], "base64"));
writeFileSync(".salt", Buffer.from(salt).toString("hex"));
writeFileSync(".passwort", passwort + "\n");
console.log(`Wiederhergestellt: daten.json${foto ? ", foto.jpg" : ""}, .salt, .passwort – ab jetzt funktioniert "node build.mjs" wieder.`);
