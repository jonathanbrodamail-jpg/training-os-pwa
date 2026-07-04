# Training OS – Deployment auf Vercel

Eine installierbare Mobile-PWA (React + Vite + Tailwind + Recharts + Framer Motion).
Das Frontend wird als **statische Site** gebaut; Notion wird über **Vercel Serverless
Functions** unter `/api/*` angesprochen (der Notion-Token bleibt serverseitig, kein
CORS-Problem, kein Token im Browser).

---

## 1. Warum Serverless Functions statt „fetch direkt aus dem Browser"

Die Notion-API erlaubt keine Browser-Aufrufe (kein CORS) und ein im Browser sichtbarer
Token wäre unsicher. Vercel-konform (und der einzige sinnvolle Weg für „Notion-Token als
Vercel Env Var") sind kleine Functions im Ordner `api/`. Das Frontend bleibt statisch.

Die **heutigen** Coros-Echtzeitdaten (Schritte, Sleep, Recovery, Ruhepuls) stammen in der
Entwicklung aus einem Anthropic-MCP-Connector, den eine deployte App nicht erreichen kann.
`/api/coros/today` löst darum in drei Stufen auf:

1. `COROS_BRIDGE_URL` – deine eigene Live-Coros-Bridge (falls gesetzt),
2. neueste Zeile aus der Notion-DB „📊 Coros Wellness-Daten" (frischeste serverseitige Quelle),
3. ein realer Snapshot als letzter Fallback.

Vortage im COROS-Tab kommen immer aus Notion, „Heute" aus Stufe 1/2/3.

---

## 2. Notion-Integration vorbereiten

1. Öffne https://www.notion.so/my-integrations → **New integration** → Name z. B.
   `Training OS`, Workspace wählen, **Internal Integration Secret** kopieren.
2. Teile jede dieser Datenbanken mit der Integration (in Notion: `•••` → **Connections** →
   Integration wählen):
   - ⚖️ Gewicht
   - 🔥 Kalorien
   - 🏋️ Kraft-Sätze
   - 🏃 Ausdauer / Cardio
   - 📊 Coros Wellness-Daten

Die Datenbank-IDs sind bereits in `server/notion.js` hinterlegt – nur der Token fehlt.

---

## 3. Zu GitHub pushen

```bash
cd "Training OS/pwa"
git init
git add .
git commit -m "Training OS PWA"
git branch -M main
git remote add origin https://github.com/<dein-user>/training-os-pwa.git
git push -u origin main
```

> Läuft die PWA in einem Unterordner eines bestehenden Repos, setze in Vercel unter
> **Settings → General → Root Directory** den Pfad auf `pwa`.

---

## 4. Mit Vercel verbinden

1. https://vercel.com → **Add New… → Project** → GitHub-Repo importieren.
2. **Framework Preset:** Vite (wird automatisch erkannt). Build `npm run build`,
   Output `dist` (steht bereits in `vercel.json`).
3. **Root Directory:** `pwa`, falls die App in einem Unterordner liegt.

---

## 5. Environment Variables setzen

**Settings → Environment Variables** (für Production **und** Preview):

| Name               | Wert                                   | Pflicht |
| ------------------ | -------------------------------------- | ------- |
| `NOTION_TOKEN`     | dein Notion Internal Integration Secret | ja      |
| `COROS_BRIDGE_URL` | URL deiner Live-Coros-Bridge            | nein    |

Danach **Deploy** (bzw. **Redeploy**, wenn Variablen nachträglich geändert wurden).

---

## 6. Auf dem iPhone installieren

1. Die Vercel-URL in **Safari** öffnen.
2. **Teilen** → **Zum Home-Bildschirm**.
3. Das App-Icon (grünes „T") erscheint; Start im Vollbild (`display: standalone`).

---

## 7. Lokal entwickeln

```bash
npm install
npm run dev          # UI mit gebündelten Demo-Daten (kein /api nötig)
# ODER mit echten APIs lokal:
npm i -g vercel
vercel dev           # startet Vite + die /api Functions zusammen
```

Ohne erreichbare API zeigt die App automatisch Demo-Daten, damit die UI immer rendert.

---

## Projektstruktur

```
pwa/
├─ api/                    Vercel Serverless Functions
│  ├─ notion/query.js      GET  Notion-Daten (normalisiert)
│  ├─ notion/create.js     POST Gewicht/Kalorien speichern
│  └─ coros/today.js       GET  heutige Coros-Daten (3-stufiger Fallback)
├─ server/notion.js        Notion-Helper + DB-IDs (serverseitig)
├─ src/
│  ├─ screens/             Home, Training, Coros, Gewicht, Kalorien
│  ├─ components/          BottomNav, Ring, Sheets, Segmented, Icon
│  └─ lib/                 api, demo, derive, format
├─ public/                 manifest.webmanifest, sw.js, icons/
└─ vercel.json
```
