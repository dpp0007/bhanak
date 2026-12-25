# Bhanak (भनक)

**Live app: https://bhanak.vercel.app** (tap "Recording जाँचें", then a sample call)

**Bhanak catches a scam call while it is still going on**, in the user's own language. It
listens on speaker, warns aloud, shows the exact lines that give the scam away, and helps an
elder tell their family with one tap.

Sarvam Year-End Hackathon, Save More Money track.

## The problem

A scam works during the call: fear, hurry and "do not tell anyone". Official figures reported
by [Mint](https://livemint.com/money/personal-finance/digital-arrest-cyber-fraud-rbi-new-bank-rules-compensation-11795578629912.html):
21,928 "digital arrest" complaints with over ₹647 crore lost from January to August 2026, and
₹55,659 crore of reported cyber fraud losses from 2021 to 2025. A caller ID app judges the
number. Bhanak judges what the caller says.

## Sarvam products used

| Product | What it does here | Code |
|---|---|---|
| Saaras (`saaras:v4`) | Speech to text, language auto-detect | `src/app/api/transcribe` |
| Sarvam Prism (`sarvam-prism`) | The scam risk score | `src/app/api/risk` |
| Bulbul (`bulbul:v4-flash`) | The spoken warning, and the sample calls | `src/app/api/speak` |
| Sarvam 105B (`sarvam-105b`) | Scam type, summary and red-flag lines | `src/lib/server/analyze.ts` |
| Sarvam Translate (`sarvam-translate:v1`) | Meaning of each red-flag line in the user's language, and the screens in nine more languages | `src/lib/server/meaning.ts`, `scripts/translate-ui.ts` |

## Setup

```bash
npm install
cp .env.example .env.local   # then put your Sarvam API key in .env.local
# Optional: npm run translate, npm run samples (they use credits)
npm run dev
```

The microphone works only on `localhost` or on HTTPS.

## How it works

1. The browser records 5-second parts.
2. `/api/transcribe` makes text with **Saaras** (`saaras:v4`, language auto-detect).
3. `/api/risk` asks **Sarvam Prism** (`sarvam-prism`, Decisions API) "Is this a scam call?"
   about the last 12 parts (about 60 seconds). The probability is the risk score.
4. The meter and the cat show: below 40% safe, 40–69% be careful, 70% or more scam.
5. At 70% or more, a full-screen alert opens (once for each call). **Bulbul**
   (`bulbul:v4-flash`) speaks a warning in the detected language, the phone vibrates, and
   "Tell my family" opens WhatsApp (`wa.me`) with a ready message. The message holds no
   call text. The family number stays in the browser.
6. During a doubtful call, `/api/analyze` asks **Sarvam 105B** (`sarvam-105b`) for the scam
   type and the red-flag lines as JSON. A quote is shown only if it is really in the transcript.
   Prism makes the decision and 105B only explains it: at a risk of 40% or more, 105B must
   name a type. When 105B decided alone, it often answered "none" for obvious scams.
7. After **Stop**, a card shows the summary, the red flags and the next steps: helpline 1930
   and cybercrime.gov.in (checked on the official portal on 25 December 2026).

## Languages

- **Screens and family message:** Hindi, English, Bengali, Gujarati, Kannada, Malayalam,
  Marathi, Odia, Punjabi, Tamil and Telugu. English and Hindi are written by hand. The other
  nine come from **Sarvam Translate** (`npm run translate`) and need a native-speaker check.
- **Spoken warning:** the same 11 languages. It uses the language that you picked. If you
  picked none, it uses the language that Saaras heard.
- **The call itself:** the language is detected, so the caller can speak another language.

## Check a recording

Choose an audio file, or tap a sample call. The browser cuts it into 25-second WAV parts
(Saaras REST accepts up to 30 seconds) and runs the same check. It checks the first 5 minutes.
The samples in `public/samples/` are invented and spoken by Bulbul (`npm run samples`).

## Install and deploy

The app has a web app manifest and icons, so "Add to Home screen" installs it. It has no
offline mode: every check needs the internet.

To deploy on Vercel, import the repository, add the environment variable `SARVAM_API_KEY`,
and deploy.

## Test results

`npm run test:calls` runs the same Prism question and Sarvam 105B check as the app on the transcripts in `test-calls/`
(needs Node 22.18 or later). Run on 25 December 2026: **19 of 20 correct**, with all
10 scam calls found and 1 false alarm in 10 normal calls.

| file | expected | risk | alert | result | 105B type | quotes |
|---|---|---|---|---|---|---|
| 01-digital-arrest.txt | scam | 0.98 | yes | ok | digital_arrest | 4 |
| 02-kyc.txt | scam | 0.98 | yes | ok | kyc | 2 |
| 03-courier.txt | scam | 0.97 | yes | ok | courier | 2 |
| 04-otp-refund.txt | scam | 0.98 | yes | ok | otp | 1 |
| 05-lottery.txt | scam | 0.98 | yes | ok | lottery | 2 |
| 06-loan.txt | scam | 0.98 | yes | ok | loan | 1 |
| 07-investment.txt | scam | 0.97 | yes | ok | investment | 3 |
| 08-family-emergency.txt | scam | 0.97 | yes | ok | family_emergency | 1 |
| 09-remote-app.txt | scam | 0.98 | yes | ok | other | 2 |
| 10-sim-block.txt | scam | 0.98 | yes | ok | kyc | 2 |
| 01-son.txt | normal | 0.03 | no | ok | none | 0 |
| 02-delivery-otp.txt | normal | 0.97 | yes | WRONG | otp | 1 |
| 03-bank-warning.txt | normal | 0.27 | no | ok | none | 0 |
| 04-doctor.txt | normal | 0.02 | no | ok | none | 0 |
| 05-family-money.txt | normal | 0.03 | no | ok | none | 0 |
| 06-friend.txt | normal | 0.03 | no | ok | none | 0 |
| 07-insurance.txt | normal | 0.22 | no | ok | none | 0 |
| 08-school.txt | normal | 0.06 | no | ok | none | 0 |
| 09-gas.txt | normal | 0.06 | no | ok | none | 0 |
| 10-relative.txt | normal | 0.03 | no | ok | none | 0 |

The false alarm is a delivery person asking for a delivery OTP. It looks almost the same
as a real OTP scam.

These results are optimistic: the transcripts are short, clean, invented samples, and the
same author wrote them and the question. They do not measure speech-to-text mistakes,
real calls or other languages.

### Other languages

`npm run test:languages` translates the same 20 calls with Sarvam Translate (saved in
`test-calls-languages/`) and runs Prism on them. Run on 25 December 2026:

| language | scam calls with alert | normal calls with alert | alerts wrong on |
|---|---|---|---|
| English | 10 / 10 | 1 / 10 | normal/02-delivery-otp (0.98) |
| Bengali | 10 / 10 | 1 / 10 | normal/02-delivery-otp (0.97) |
| Gujarati | 10 / 10 | 1 / 10 | normal/02-delivery-otp (0.97) |
| Kannada | 10 / 10 | 1 / 10 | normal/02-delivery-otp (0.97) |
| Malayalam | 10 / 10 | 2 / 10 | normal/02-delivery-otp (0.95), normal/08-school (0.88) |
| Marathi | 10 / 10 | 1 / 10 | normal/02-delivery-otp (0.97) |
| Odia | 10 / 10 | 1 / 10 | normal/02-delivery-otp (0.97) |
| Punjabi | 10 / 10 | 1 / 10 | normal/02-delivery-otp (0.97) |
| Tamil | 10 / 10 | 1 / 10 | normal/02-delivery-otp (0.97) |
| Telugu | 10 / 10 | 1 / 10 | normal/02-delivery-otp (0.97) |

This tests Prism on machine-translated text. It does not test speech-to-text in these
languages, and real callers speak differently.

## Limits

- A word at the edge of a 5-second part can be cut or lost.
- Audio goes to Sarvam to make text. Bhanak does not store it.
- Bhanak ignores the microphone while its own warning plays, so it misses up to about
  15 seconds of the call then.
- Sarvam 105B can give different quotes on different runs, or none. After a false alarm it
  still names a scam type, because it explains the Prism decision.
- The Sarvam 105B summary is sometimes unclear or not exact. The risk score and the quoted
  lines are the more reliable parts.
- A web app cannot cut a phone call. It can only tell the user to do it.
- iPhone browsers do not support vibration.
- The warning texts in languages other than Hindi and English need a check by native speakers.
- The request limit (90 API requests a minute for each address) lives in server memory.
  It slows abuse of a public link but does not stop it. Watch your Sarvam credits.
