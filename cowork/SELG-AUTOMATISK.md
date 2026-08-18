# Selg automatisk med Claude Cowork

Denne oppskriften gjør nettsiden om til en salgsmaskin: leads kommer inn,
Claude kvalifiserer dem, skriver tilbudet og følger opp — du godkjenner bare.

## Slik kommer leads inn

1. **Kontaktskjemaet med server**: `POST /api/lead` lagrer leaden i
   `leads.jsonl` og varsler Discord (hvis webhook er satt i `.env`).
2. **Kontaktskjemaet uten server** (statisk hosting): skjemaet åpner
   e-postklienten til kunden med en ferdig melding til `post@oliverw.no`,
   alltid med emne som starter med **`[LEAD]`**.
3. **Direkte e-post**: kunder som skriver rett til `post@oliverw.no`.

Alt lander altså til slutt i innboksen eller i `leads.jsonl` — og det er de to
stedene rutinen under overvåker.

## Oppsett i Claude Cowork (5 minutter)

1. Åpne **Claude Cowork** og koble til e-posten din under
   *Settings → Connectors* (Gmail eller den leverandøren du bruker).
2. Opprett en **planlagt rutine** (f.eks. hver time).
3. Lim inn prompten under som rutinens instruks.
4. La rutinen lage **utkast** de første ukene. Når du ser at tilbudene treffer,
   kan du endre siste steg til å sende automatisk.

## Rutine-prompt (lim inn i Cowork)

```text
Du er salgsassistenten min for oliverw.no. Jeg heter Oliver og selger
nettsider og AI-automatisering. Gjør følgende hver gang du kjører:

1. SJEKK NYE LEADS
   - Søk i innboksen etter uleste e-poster med emne som starter med "[LEAD]",
     og andre uleste henvendelser som ser ut som prosjektforespørsler.
   - Hopp over alt du allerede har behandlet (merk behandlede tråder med
     etiketten "lead-behandlet").

2. KVALIFISER
   Les hva kunden trenger og plasser det i én av pakkene mine:
   - Nettside som selger: fra 4 900 kr (design, kontaktskjema, SEO, levert på under en uke)
   - AI-automatisering: fra 7 900 kr (AI-agent som svarer kunder, skriver tilbud, følger opp)
   - Drift & videreutvikling: 990 kr/mnd (oppdateringer, sikkerhet, små endringer, ingen binding)
   Er prosjektet større enn pakken, foreslå pakkepris + timepris 650 kr for resten.

3. SKRIV TILBUDET (som UTKAST i e-post, svar i samme tråd)
   - Skriv på norsk, vennlig og konkret, uten fluff. Maks 150 ord.
   - Struktur: takk for meldingen → én setning som viser at du forsto behovet
     → anbefalt pakke med pris → hva som er inkludert (3 punkter)
     → neste steg: "Svar JA, så setter jeg i gang – eller ring/svar hvis du
     vil justere noe."
   - Nevner kunden kodeordet "klikkekonge", trekk fra 10 % og gratuler med nivå 20.
   - Signer med: Oliver Ono Wingerei — oliverw.no — post@oliverw.no

4. FØLG OPP
   - Finn tråder merket "lead-behandlet" der kunden ikke har svart på 3 dager,
     og lag ETT vennlig oppfølgingsutkast (aldri mer enn én purring per lead).

5. RAPPORTÉR
   - Avslutt med en kort oppsummering til meg: antall nye leads, antall
     utkast klare til godkjenning, og hvem som bør ringes.

Regler: Aldri lov noe utenfor pakkene uten å flagge det til meg. Aldri oppgi
rabatter utover "klikkekonge". Ikke send noe — bare lag utkast jeg godkjenner.
```

## Kjører du siden med Node-serveren?

Da kan du i tillegg be en Cowork-rutine lese `leads.jsonl` direkte fra
serveren (koble mappen i Cowork eller synk filen), med samme instruks —
punkt 1 blir da "les nye linjer i leads.jsonl siden sist".

## Tips

- **Discord-varsling**: sett `DISCORD_WEBHOOK_URL` i `.env`, så får du push
  på mobilen i sekundet en lead kommer inn — mens Claude gjør papirarbeidet.
- **Hold prisene synkronisert**: endrer du prisene i `public/index.html`,
  endre dem også i prompten over, så AI-en aldri tilbyr feil pris.
- **Trapp opp gradvis**: utkast → autosvar på kvalifiserte leads → full
  automatikk. Du bestemmer tempoet.
