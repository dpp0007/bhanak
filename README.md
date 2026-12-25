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

## How it works now

1. The browser records 5-second parts.
2. `/api/transcribe` makes text with **Saaras** (`saaras:v4`, language auto-detect).
3. `/api/risk` asks **Sarvam Prism** (`sarvam-prism`, Decisions API) "Is this a scam call?"
   about the last 12 parts (about 60 seconds). The probability is the risk score.
4. The meter and the cat show: below 40% safe, 40–69% be careful, 70% or more scam.
5. At 70% or more, a full-screen alert opens (once for each call). **Bulbul**
   (`bulbul:v4-flash`) speaks a warning in the detected language, the phone vibrates, and
   "Tell my family" opens WhatsApp (`wa.me`) with a ready message. The message holds no
   call text. The family number stays in the browser.

Not built yet: red-flag chips, after-call card, recording upload, PWA manifest.

## Test results

`npm run test:calls` runs the same question as the app on the transcripts in `test-calls/`
(needs Node 22.18 or later). Run on 25 December 2026: **19 of 20 correct**, with all
10 scam calls found and 1 false alarm in 10 normal calls.

| file | expected | risk | alert | result |
|---|---|---|---|---|
| 01-digital-arrest.txt | scam | 0.98 | yes | ok |
| 02-kyc.txt | scam | 0.98 | yes | ok |
| 03-courier.txt | scam | 0.97 | yes | ok |
| 04-otp-refund.txt | scam | 0.98 | yes | ok |
| 05-lottery.txt | scam | 0.98 | yes | ok |
| 06-loan.txt | scam | 0.98 | yes | ok |
| 07-investment.txt | scam | 0.97 | yes | ok |
| 08-family-emergency.txt | scam | 0.97 | yes | ok |
| 09-remote-app.txt | scam | 0.98 | yes | ok |
| 10-sim-block.txt | scam | 0.98 | yes | ok |
| 01-son.txt | normal | 0.03 | no | ok |
| 02-delivery-otp.txt | normal | 0.97 | yes | WRONG |
| 03-bank-warning.txt | normal | 0.27 | no | ok |
| 04-doctor.txt | normal | 0.02 | no | ok |
| 05-family-money.txt | normal | 0.03 | no | ok |
| 06-friend.txt | normal | 0.03 | no | ok |
| 07-insurance.txt | normal | 0.22 | no | ok |
| 08-school.txt | normal | 0.06 | no | ok |
| 09-gas.txt | normal | 0.06 | no | ok |
| 10-relative.txt | normal | 0.03 | no | ok |

The false alarm is a delivery person asking for a delivery OTP. It looks almost the same
as a real OTP scam.

These results are optimistic: the transcripts are short, clean, invented samples, and the
same author wrote them and the question. They do not measure speech-to-text mistakes,
real calls or other languages.

## Limits

- A word at the edge of a 5-second part can be cut or lost.
- Audio goes to Sarvam to make text. Bhanak does not store it.
- Bhanak ignores the microphone while its own warning plays, so it misses up to about
  15 seconds of the call then.
- A web app cannot cut a phone call. It can only tell the user to do it.
- iPhone browsers do not support vibration.
- The warning texts in languages other than Hindi and English need a check by native speakers.
- The API routes have no request limit yet. Do not share a public deployment.
