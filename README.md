# Email Task Tracker Agent

Serverless agent that monitors a Gmail inbox, summarises new emails, classifies them as new or existing tasks, and logs each entry into a Google Sheet that doubles as your task tracker.

## Features

- Poll Gmail on a configurable interval (default 15 minutes)
- Skip spam, promotions, or custom label IDs you specify
- Generate concise 5–8 word task summaries
- Detect related threads by sender + subject similarity and tag them as `Existing Task`
- Initialise and append to a structured Google Sheet without overwriting existing data
- Manual sync button to validate credentials after deployment

## Tech Stack

- [Next.js App Router](https://nextjs.org/) with TypeScript
- Serverless API route at `/api/sync`
- [Google APIs Node client](https://github.com/googleapis/google-api-nodejs-client) for Gmail + Sheets access
- Tailwind CSS v4 styling

## Prerequisites

1. **Google Cloud project** with Gmail API and Google Sheets API enabled
2. OAuth client credentials configured for a web application
3. An offline **refresh token** bound to the work inbox you want to monitor
4. Target Google Sheet shared with the OAuth client (or the underlying service account)

## Environment Variables

Create a `.env.local` file for local runs or add these in Vercel → Project Settings → Environment Variables.

| Key | Purpose |
| --- | --- |
| `GOOGLE_CLIENT_ID` | OAuth client ID with Gmail + Sheets scopes |
| `GOOGLE_CLIENT_SECRET` | OAuth client secret |
| `GOOGLE_REFRESH_TOKEN` | Offline token tied to the monitored inbox |
| `GOOGLE_EMAIL_ADDRESS` | Address of the inbox (e.g. you@company.com) |
| `GOOGLE_SHEET_ID` | Spreadsheet ID from the sheet URL |
| `GOOGLE_SHEET_TAB` | Sheet tab name to use (defaults to `Tasks`) |
| `SYNC_LOOKBACK_MINUTES` | How far back each run searches for emails (1–1440, defaults to 15) |
| `IGNORE_LABEL_IDS` | Optional comma‑separated Gmail label IDs (e.g. `Label_12345,Label_54321`) to skip |

> Tip: Generate the refresh token with scopes `https://www.googleapis.com/auth/gmail.readonly` and `https://www.googleapis.com/auth/spreadsheets`.

## Local Development

```bash
npm install
npm run dev
# visit http://localhost:3000
```

Run a manual sync while the dev server is up:

```bash
curl -X POST http://localhost:3000/api/sync
```

## Deployment

1. Commit and push to your Git repo
2. Deploy to Vercel after ensuring the environment variables are configured:

```bash
vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-c38e973d
```

3. Add a Vercel Cron Job (`vercel.json` example below) to trigger the agent every 10 minutes:

```json
{
  "crons": [
    {
      "path": "/api/sync",
      "schedule": "*/10 * * * *"
    }
  ]
}
```

4. After deployment, verify:

```bash
curl https://agentic-c38e973d.vercel.app
curl -X POST https://agentic-c38e973d.vercel.app/api/sync
```

The API response includes the number of rows appended so you can confirm the agent is operating correctly.

## Operational Notes

- The Google Sheet header row is auto-created if missing: `Email Received Date`, `Sender Address`, `Subject`, `Particular`, `Task Status`
- Rows are appended chronologically, ensuring the newest entries appear at the bottom
- Subject comparison removes common prefixes (`Re:`, `Fwd:`) and applies token similarity to catch ongoing threads
- Adjust `IGNORE_LABEL_IDS` if you introduce custom Gmail filters (find label IDs via the Gmail API or the Google Admin console)

Happy automating!
