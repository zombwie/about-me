// Server for oliverw.no — serverer nettsiden og tar imot leads.
//
// Hemmeligheter ligger i miljøvariabler (se .env.example) — ALDRI i koden.
// Leads sendes til Discord (hvis DISCORD_WEBHOOK_URL er satt) og lagres
// alltid lokalt i leads.jsonl, som den automatiske salgsflyten kan lese.

const express = require('express');
const path = require('path');
const fs = require('fs');

try { process.loadEnvFile(); } catch { /* ingen .env-fil — helt greit */ }

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const WEBHOOK_URL = process.env.DISCORD_WEBHOOK_URL || '';
const LEADS_FIL = path.join(__dirname, 'leads.jsonl');

app.disable('x-powered-by');
app.use(express.json({ limit: '32kb' }));

app.use((req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    'Content-Security-Policy': [
      "default-src 'self'",
      "script-src 'self'",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src https://fonts.gstatic.com",
      "img-src 'self' data:",
      "connect-src 'self'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'"
    ].join('; ')
  });
  next();
});

// Enkel hastighetsbegrensning på lead-skjemaet: maks 5 per IP per 10 minutter.
const forsok = new Map();
function forMangeForsok(ip) {
  const naa = Date.now();
  const liste = (forsok.get(ip) || []).filter((t) => naa - t < 10 * 60 * 1000);
  liste.push(naa);
  forsok.set(ip, liste);
  if (forsok.size > 5000) forsok.clear(); // enkel sikring mot minnelekkasje
  return liste.length > 5;
}

function rensTekst(verdi, maksLengde) {
  return String(verdi ?? '').replace(/\s+/g, ' ').trim().slice(0, maksLengde);
}

app.post('/api/lead', async (req, res) => {
  if (forMangeForsok(req.ip)) {
    return res.status(429).json({ ok: false, feil: 'For mange forsøk — prøv igjen senere.' });
  }

  const b = req.body || {};
  if (rensTekst(b.nettsted, 10)) return res.json({ ok: true }); // honningfelle: robot — lat som alt gikk bra

  const lead = {
    navn: rensTekst(b.navn, 80),
    bedrift: rensTekst(b.bedrift, 120),
    epost: rensTekst(b.epost, 120),
    telefon: rensTekst(b.telefon, 20),
    pakke: rensTekst(b.pakke, 40),
    melding: String(b.melding ?? '').trim().slice(0, 2000),
    mottatt: new Date().toISOString()
  };

  if (!lead.navn || !lead.melding || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.epost)) {
    return res.status(400).json({ ok: false, feil: 'Fyll ut navn, gyldig e-post og melding.' });
  }

  // Lagres alltid lokalt — dette er "innboksen" den automatiske salgsflyten leser.
  fs.appendFile(LEADS_FIL, JSON.stringify(lead) + '\n', (err) => {
    if (err) console.error('Klarte ikke å lagre lead lokalt:', err.message);
  });

  if (WEBHOOK_URL) {
    try {
      await fetch(WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          embeds: [{
            title: `💰 Ny lead: ${lead.pakke}`,
            color: 0x4da3ff,
            fields: [
              { name: 'Navn', value: lead.navn, inline: true },
              { name: 'Bedrift', value: lead.bedrift || '—', inline: true },
              { name: 'E-post', value: lead.epost, inline: true },
              { name: 'Telefon', value: lead.telefon || '—', inline: true },
              { name: 'Hva stjeler mest tid', value: lead.melding.slice(0, 1000) }
            ],
            timestamp: lead.mottatt
          }]
        })
      });
    } catch (err) {
      console.error('Klarte ikke å varsle Discord:', err.message);
    }
  }

  console.log(`Ny lead fra ${lead.navn} (${lead.pakke})`);
  res.json({ ok: true });
});

app.get('/health', (_req, res) => res.json({ ok: true }));

app.use(express.static(path.join(__dirname, 'public'), { extensions: ['html'] }));

app.use((_req, res) => {
  res.status(404).sendFile(path.join(__dirname, 'public', '404.html'));
});

app.listen(PORT, () => {
  console.log(`oliverw.no kjører på port ${PORT}`);
  if (!WEBHOOK_URL) console.log('Tips: sett DISCORD_WEBHOOK_URL i .env for å få leads rett i Discord.');
});
