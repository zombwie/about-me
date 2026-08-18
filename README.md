# oliverw.no — portefølje og salgsmaskin

Porteføljesiden til **Oliver Ono Wingerei**: nettsider og AI-automatisering.
Siden er bygget for å selge automatisk — leads fra kontaktskjemaet går rett inn
i en AI-drevet salgsflyt (se [`cowork/SELG-AUTOMATISK.md`](cowork/SELG-AUTOMATISK.md)).

## Kom i gang

```bash
npm install
cp .env.example .env   # fyll inn PORT og DISCORD_WEBHOOK_URL
npm start              # eller: npm run dev (starter på nytt ved endringer)
```

Siden kjører da på `http://localhost:3000` (eller porten du satte i `.env`).

## Slik henger det sammen

| Del | Hva den gjør |
| --- | --- |
| `public/` | Hele nettsiden — ren HTML/CSS/JS, ingen rammeverk eller byggesteg |
| `index.js` | Liten Express-server: serverer `public/` og tar imot leads på `POST /api/lead` |
| `leads.jsonl` | Alle leads lagres lokalt her (gitignorert) — én JSON-linje per lead |
| `cowork/` | Oppskriften på den automatiske salgsflyten med Claude Cowork |

**Kontaktskjemaet virker også uten server.** Hvis `public/` hostes statisk
(f.eks. GitHub Pages), faller skjemaet automatisk tilbake til å åpne
e-postklienten med en ferdig utfylt `[LEAD]`-melding til `post@oliverw.no`.
Salgsflyten fanger opp begge veiene inn.

## ⚠️ Viktig: gamle hemmeligheter må roteres

Den gamle versjonen av siden hadde **MySQL-brukernavn/-passord og en
Discord-webhook hardkodet i `index.js`**. De ligger fortsatt i git-historikken
og må regnes som lekket:

1. **Bytt passordet** på MySQL-brukeren `u90_...` i hostingpanelet (eller slett
   databasen hvis den ikke brukes lenger — den nye siden trenger den ikke).
2. **Slett den gamle Discord-webhooken** (Serverinnstillinger → Integrasjoner →
   Webhooks) og lag en ny. Den nye legger du kun i `.env`.

Den nye koden leser alle hemmeligheter fra miljøvariabler og sjekker aldri noe
slikt inn i git.

## Endre priser og innhold

Alt innhold ligger rett i `public/index.html` — søk etter det du vil endre:

- **Priser**: seksjonen `id="tjenester"` (4 900 kr / 7 900 kr / 990 kr per mnd
  er startpriser — juster dem til det du vil ta betalt).
- **Tekster og prosjekter**: seksjonene `id="prosjekter"` og `id="om-meg"`.
- **Domene**: `https://oliverw.no` er brukt i `<head>` (canonical og
  og:-tagger) — bytt hvis siden skal ligge på et annet domene.

## Publisering

- **Node-hosting** (som i dag): kjør `npm start` med `PORT` satt i `.env`.
- **Statisk** (GitHub Pages, Netlify, Vercel, …): publiser innholdet i
  `public/` som det er. Repoet
  [`zombwie/oliver-hoved`](https://github.com/zombwie/oliver-hoved) inneholder
  en Pages-klar kopi av den statiske siden.
