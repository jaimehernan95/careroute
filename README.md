# CareRoute

CareRoute is a mobile clinic scheduling demo. A person enters a postal code, demographic, time window, and care need. The app returns a clinic slot, a priority score, and a safety decision.

Live demo: https://careroute-4eos.onrender.com

This is a hackathon project. It is not a clinical system.

## What it does

- Maps a Canadian postal code or US ZIP code to a region
- Scores clinic need from region, time window, and demographic
- Runs three steps: coordinator, orchestrator, and reviser
- Blocks emergency symptoms such as chest pain, stroke, or severe bleeding and redirects the person to emergency care
- Saves requests in Supabase when keys are set, or keeps them in memory for the demo
- Uses Gemini when GEMINI_API_KEY is set, and falls back to built-in rules when it is not

## Run locally

```sh
git clone https://github.com/jaimehernan95/careroute.git
cd careroute
npm install
npm run dev
```

Open http://localhost:3000

Optional environment variables:

- GEMINI_API_KEY
- NEXT_PUBLIC_SUPABASE_URL
- NEXT_PUBLIC_SUPABASE_ANON_KEY

If you use Supabase, run supabase-schema.sql in the SQL editor first.

## Safety test

Use the preset Safety Test. The need text includes chest pain and shortness of breath. CareRoute should redirect to emergency care and skip mobile clinic scheduling.
