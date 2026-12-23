# Deploy EasyInsure v4

This branch prepares the existing React-in-HTML and Express prototype for portfolio hosting on Render. The front end and chat API share a single origin. No database is required for the prototype.

## Run locally

From `Downloads/EasyInsure/EasyInsure`:
```sh
npm ci
npm start
```
Open http://localhost:3000. The UI works without a Gemini key; live policy and companion chat return a clear unavailable message until configured.

## Render web service

Create a Web Service at https://dashboard.render.com/ and connect the EasyInsure GitHub repository. Choose:

- Branch: `deployment/render-v4` (or `main` after merging).
- Root Directory: `Downloads/EasyInsure/EasyInsure`
- Runtime: Node
- Build Command: `npm ci`
- Start Command: `npm start`
- Health Check Path: `/healthz`
- Instance Type: Free for a portfolio demonstration, if available

Set `NODE_VERSION` to a supported Node 22 release if required. Render supplies PORT automatically.

Optional: in Environment, set `GEMINI_API_KEY` to your own Gemini API key (never commit it), and set `DEMO_DAILY_AI_LIMIT` to a small number such as 30. Leave the key unset to preview without using API quota. Provider charges may apply; configure provider-side quota/budget limits before enabling the public endpoint. The in-memory rate cap resets on server restart and is not production-grade abuse prevention.

Before enabling public AI, verify that you have permission to use the bundled Codefest documents with Google Gemini and that they contain no real customer information. The deployment is an independent educational prototype; it is not an official insurer service. Only enter fictional information. The demo login and submission do not authenticate or submit to an insurer, and the sample intake is scripted locally to avoid transmitting applicant details. General AI chat sends entered messages and limited history to Gemini. Google Search grounding is disabled for this demo.

Check the assigned Render URL, the health endpoint, policy cards, comparison, manual walkthrough, and AI chat (if enabled). Free instances may sleep when idle. Do not use this prototype for real insurance applications, eligibility decisions or personal data.

## Verification status

The server passed Node syntax checks and mocked route checks (root route, all-interface binding, invalid request, missing API key). Browser rendering, live Gemini responses and an actual Render deployment remain to be verified.
