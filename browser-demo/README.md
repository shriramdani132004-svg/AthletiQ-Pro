# AthletiQ AI — Talent Intelligence (browser demo)

An original responsive sports recruitment operations demonstration. All 36 athlete profiles, evaluator scores and events are fictional. No real AI model, server, real candidate data or actual recruiting decisions are connected. Manual review scores are calculated from visible weights: sport technique 35%, game decision-making 25%, drill execution 25%, team collaboration 15%.

## Run
Requires Python 3 and Node.js (for automated model tests only).
From this directory:
```sh
npm test
npm start
```
Open http://localhost:4173.

## Demo flow
- Search/filter the directory, select up to three fictional profiles for comparison.
- Open a profile, edit evaluator scorecard and manually move an application stage.
- Bookmark athletes, review the pipeline, create mock trials, simulate event registration and export a CSV.
- State persists in browser local storage. Reset is available in About demo.
- Mobile navigation drawer, dark/light theme and keyboard workspace search.

The generated stadium photo is illustrative and does not depict any athlete record.

A one-second synthetic review preview stream samples fictional records without changing them. Pause/Resume controls the stream.
