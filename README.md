# oliverw.no — Systemet

Nettsiden til **OliverW**: Vi designer, bygger og automatiserer systemet
bedriften din kjører på — nettside, maskinrom (CRM) og AI i alt.
Siden er selv bygget for å selge automatisk: leads fra skjemaet går rett inn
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
| `public/assets/tilbud-oliverw.pdf` | Tilbudspakken (fra ow-ad-fabrikk) — lenket fra prisseksjonen |
| `public/media/ow-reel-handverker.mp4` | Demo-reelen (komprimert til 1,9 MB for nett) |
| `index.js` | Liten Express-server: serverer `public/` og tar imot leads på `POST /api/lead` |
| `leads.jsonl` | Alle leads lagres lokalt her (gitignorert) — én JSON-linje per lead |
| `cowork/` | Oppskriften på den automatiske salgsflyten med Claude Cowork |

**Kontaktskjemaet virker også uten server.** Hvis `public/` hostes statisk
(f.eks. GitHub Pages), faller skjemaet automatisk tilbake til å åpne
e-postklienten med en ferdig utfylt `[LEAD]`-melding til `post@oliverw.no`.
Salgsflyten fanger opp begge veiene inn.

## Priser og innhold

Pakkene og prisene på siden er hentet fra tilbudspakken (eks. mva):

- **Start** — 29 500,- etablering + 990,-/mnd
- **System** — 59 500,- etablering + 1 990,-/mnd
- **System + AI** (anbefalt) — 89 500,- etablering + 2 990,-/mnd

Endrer du prisene, endre dem tre steder: `public/index.html` (seksjonen
`id="priser"`), tilbudspakken i ow-ad-fabrikk, og prompten i
`cowork/SELG-AUTOMATISK.md` — så tilbyr aldri AI-en feil pris.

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

## Publisering

- **Node-hosting**: kjør `npm start` med `PORT` satt i `.env`.
- **Statisk** (GitHub Pages, Netlify, Vercel, …): publiser innholdet i
  `public/` som det er. Repoet
  [`zombwie/Oliver-hoved`](https://github.com/zombwie/Oliver-hoved) inneholder
  en Pages-klar kopi av den statiske siden.
