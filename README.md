# Bhanak (भनक)

Bhanak listens to a phone call on speaker, finds scam signs in Indian languages,
warns the user aloud and helps them tell their family.

Sarvam Year-End Hackathon, Save More Money track. **Work in progress.**

## Setup

```bash
npm install
cp .env.example .env.local   # then put your Sarvam API key in .env.local
npm run dev
```

The microphone works only on `localhost` or on HTTPS.

## Status

Working: Home screen, 5-second microphone parts, and Saaras (`saaras:v4`, `codemix`,
language auto-detect) through the server route `/api/transcribe`.

Not built yet: risk score, spoken warning, alert screen, family message, settings.

## Limits known now

- A word at the edge of a 5-second part can be cut or lost.
- Audio goes to Sarvam to make text. Bhanak does not store it.
