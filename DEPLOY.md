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

Die **heutigen** Coros-Echtzeitdaten holt `/api/coros/today` und **merged pro Feld**:

1. **Live COROS** über die eingebaute Bridge (`server/coros.js`) – liefert **Recovery,
   Ruhepuls und HRV** direkt von COROS (siehe Abschnitt 5a). Alternativ eine eigene
   `COROS_BRIDGE_URL`.
2. neueste Zeile aus der Notion-DB „📊 Coros Wellness-Daten" – füllt die restlichen Felder
   (Schritte, Sleep Score, Stress, Schlafdauer).
3. ein realer Snapshot als letzter Fallback.

Vortage im COROS-Tab kommen immer aus Notion, „Heute" aus dem Merge oben.

### 5a. Warum es keinen „Coros API Key" gibt

COROS bietet **keine** offizielle Self-Service-API mit API-Key. Der offizielle Weg ist ein
Partner-Antrag (COROS Help Center → „Submitting an API Application"). Die Bridge nutzt darum
COROS' **inoffizielle Web-API**: Login mit deiner normalen **COROS-Konto-E-Mail + Passwort**.
Das Passwort wird **serverseitig MD5-gehasht** (Klartext wird nie gesendet, kommt nie in den
Browser), COROS gibt ein ~24 h gültiges Token zurück. Zuverlässig live sind **Recovery,
Ruhepuls, HRV** (`/dashboard/query`); Schritte/Sleep-Score/Stress liegen hinter einer
separaten, verschlüsselten Mobile-API und kommen daher aus Notion (Tagesaktualität genügt).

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

| Name               | Wert                                        | Pflicht |
| ------------------ | ------------------------------------------- | ------- |
| `NOTION_TOKEN`     | dein Notion Internal Integration Secret     | ja      |
| `COROS_EMAIL`      | deine COROS-Konto-E-Mail                    | für Live-COROS |
| `COROS_PASSWORD`   | dein COROS-Konto-Passwort                   | für Live-COROS |
| `COROS_REGION`     | `eu`, `us` oder `cn` (Region deines Kontos) | empfohlen (Default `eu`) |
| `COROS_BRIDGE_URL` | nur falls du eine eigene Bridge hostest     | nein    |

> `COROS_PASSWORD` wird ausschließlich serverseitig verwendet und vor dem Senden an COROS
> MD5-gehasht – es gelangt nie in den Browser oder ins Frontend-Bundle. Trotzdem: Die
> COROS-Web-API ist inoffiziell; nutze sie auf eigenes Risiko. Ohne diese Variablen zeigt
> „Heute" einfach den neuesten Notion-Stand.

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
