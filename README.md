# DayQuest — One Goal. One Path. One Focus.

A personal ritual tracker + quest journal built to deploy as your own private app.
No accounts. No SaaS. Your data belongs to you.

## How data works

- **Your data never touches this repository.** The repo contains zero personal information.
- On first use the app generates a random 32-char token stored only in your browser's `localStorage`.
- Every action (ritual check-ins, journal entries, quest progress) is saved to **Netlify Blobs** — a private key-value store on Netlify's servers — keyed by your token.
- Without your token, nobody (including the site owner) can read your data.
- Your token is shown in Stats → Monthly → Your Data. Back it up if you switch devices.

## Deploy your own copy (5 minutes)

1. Fork this repo on GitHub
2. Go to [netlify.com](https://netlify.com) → New site → Import from GitHub → pick your fork
3. In Netlify **Site configuration → Environment variables**, add:
   - `ANTHROPIC_API_KEY` = your key from [console.anthropic.com](https://console.anthropic.com)
4. Deploy. Done.

The AI analysis buttons will now work from your live URL.

## Personalise your rituals

Edit `public/index.html` — search for `const RITUALS = [` and replace the list with your own habits. Each ritual has:

```js
{ id:'unique_id', icon:'🕌', name:'Your habit name',
  note:'Optional reminder note.',
  reps:1,          // how many taps to mark complete (e.g. 5 for Namaz)
  repLabel:null,   // label for each rep, e.g. 'litre' for water
  xp:25,           // XP reward on completion
  cat:'spiritual'  // physical | mental | spiritual | work | business | education | tech | marketing
}
```

No database migrations. No environment config changes. Just edit and redeploy.

## Stack

- **Frontend**: Vanilla HTML/CSS/JS, single file, no framework
- **Backend**: Two Netlify Functions (serverless)
  - `/api/ai` — proxies Anthropic API, keeps key server-side
  - `/api/data` — GET/POST/DELETE user data in Netlify Blobs
- **Storage**: Netlify Blobs (global store, production-isolated)
- **PWA**: Service worker + manifest for Add to Home Screen on iOS/Android
