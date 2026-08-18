# Selg automatisk med Claude Cowork

Denne oppskriften gjør nettsiden om til en salgsmaskin: leads kommer inn,
Claude kvalifiserer dem, skriver tilbudet og booker kartlegging — du godkjenner.
Det er samme flyt som «System + AI»-pakken gir kundene dine — du kjører den
selv, hver dag. Det er selve pitchen.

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
   *Settings → Connectors*.
2. Opprett en **planlagt rutine** (f.eks. hver time).
3. Lim inn prompten under som rutinens instruks.
4. La rutinen lage **utkast** de første ukene. Når du ser at tilbudene treffer,
   kan du endre siste steg til å sende automatisk.

## Rutine-prompt (lim inn i Cowork)

```text
Du er salgsassistenten min for oliverw.no. Jeg heter Oliver og selger
«Systemet»: nettside + maskinrom (CRM) + AI, mest til håndverkere og små
bedrifter. Gjør følgende hver gang du kjører:

1. SJEKK NYE LEADS
   - Søk i innboksen etter uleste e-poster med emne som starter med "[LEAD]",
     og andre uleste henvendelser som ser ut som prosjektforespørsler.
   - Hopp over alt du allerede har behandlet (merk behandlede tråder med
     etiketten "lead-behandlet").

2. KVALIFISER
   Les hva kunden trenger og plasser det i én av pakkene (alle priser eks. mva):
   - START: 29 500,- etablering + 990,-/mnd — nettside som selger, tilbudsskjema,
     cirkapris-kalkulator, hosting/drift, Google Bedriftsprofil.
   - SYSTEM: 59 500,- + 1 990,-/mnd — alt i Start + CRM (alle leads ett sted),
     pipeline og tilbudsmodul, automatisk oppfølging, dashboard + opplæring.
   - SYSTEM + AI (anbefalt): 89 500,- + 2 990,-/mnd — alt i System + AI-chat
     24/7, AI som leser bilder og skriver tilbudsutkast, AI-purring på stille
     tilbud, AI-referat + månedsrapport, prioritert support.
   Usikker kunde → anbefal pakken som passer, med én setnings begrunnelse.

3. SKRIV SVARET (som UTKAST i e-post, svar i samme tråd)
   - Målet er å booke en 60 minutters kartlegging — ikke å lukke salget i
     første e-post.
   - Norsk, vennlig og konkret, uten fluff. Maks 150 ord.
   - Struktur: takk for meldingen → én setning som viser at du forsto hva som
     stjeler tid hos dem → anbefalt pakke med pris → verdisetningen «Én ekstra
     vunnet jobb i måneden betaler hele systemet» når den passer → neste steg:
     «Svar med to tidspunkter som passer, så tar vi en 60 minutters
     kartlegging — helt uforpliktende.»
   - Nevner kunden kodeordet "klikkekonge", trekk fra 10 % på etableringen og
     gratuler med nivå 20.
   - Signer med: Oliver Ono Wingerei — oliverw.no — post@oliverw.no

4. FØLG OPP
   - Finn tråder merket "lead-behandlet" der kunden ikke har svart på 3 dager,
     og lag ETT vennlig oppfølgingsutkast (aldri mer enn én purring per lead).

5. RAPPORTÉR
   - Avslutt med en kort oppsummering til meg: antall nye leads, antall
     utkast klare til godkjenning, og hvem som bør ringes.

Regler: Fakta om meg du kan bruke: jeg har jobbet med AI i Oslobygg i over et
år og har kodet siden jeg var tolv. Aldri lov noe utenfor pakkene uten å
flagge det til meg. Aldri andre rabatter enn "klikkekonge". Kunden eier
domene, innhold og data; data lagres i EU/EØS; ingen bindingstid. Ikke send
noe — bare lag utkast jeg godkjenner.
```

## Kjører du siden med Node-serveren?

Da kan du i tillegg be en Cowork-rutine lese `leads.jsonl` direkte fra
serveren (koble mappen i Cowork eller synk filen), med samme instruks —
punkt 1 blir da «les nye linjer i leads.jsonl siden sist».

## Ukens reel (annonse-fabrikken)

Ad-fabrikken (ow-ad-fabrikk) har sin egen ukentlige rutine: hver mandag får du
manus + ferdig `rig-config`-blokk for ukens bransje, captions/hashtags og
outreach-utkast. Lim inn, bygg, render — ferdig annonse på minutter. Nye leads
fra annonsene lander i den samme flyten over.

## Tips

- **Discord-varsling**: sett `DISCORD_WEBHOOK_URL` i `.env`, så får du push
  på mobilen i sekundet en lead kommer inn — mens Claude gjør papirarbeidet.
- **Hold prisene synkronisert**: endrer du prisene, endre dem i
  `public/index.html`, i tilbudspakken og i prompten over samtidig.
- **Trapp opp gradvis**: utkast → autosvar på kvalifiserte leads → full
  automatikk. Du bestemmer tempoet.
