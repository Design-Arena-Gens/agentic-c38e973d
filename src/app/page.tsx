import Link from "next/link";

import { ManualSyncButton } from "@/components/manual-sync-button";

const environmentVariables = [
  {
    key: "GOOGLE_CLIENT_ID",
    note: "OAuth client ID with Gmail and Sheets scopes enabled."
  },
  {
    key: "GOOGLE_CLIENT_SECRET",
    note: "Corresponding OAuth client secret."
  },
  {
    key: "GOOGLE_REFRESH_TOKEN",
    note: "Offline refresh token linked to the work inbox."
  },
  {
    key: "GOOGLE_EMAIL_ADDRESS",
    note: "The monitored mailbox (usually you@company.com)."
  },
  {
    key: "GOOGLE_SHEET_ID",
    note: "Spreadsheet ID where tasks are logged."
  },
  {
    key: "GOOGLE_SHEET_TAB",
    note: "Tab name for the task table (defaults to Tasks)."
  },
  {
    key: "SYNC_LOOKBACK_MINUTES",
    note: "How far back to scan for new emails (default 15)."
  },
  {
    key: "IGNORE_LABEL_IDS",
    note: "Comma list of Gmail label IDs to skip (optional)."
  }
];

const steps = [
  {
    title: "Authorize Google APIs",
    description:
      "Create a Google Cloud project, enable Gmail and Sheets APIs, and generate an OAuth client with offline access."
  },
  {
    title: "Capture refresh token",
    description:
      "Run a one-time OAuth consent flow using the work inbox to obtain a refresh token."
  },
  {
    title: "Share the sheet",
    description:
      "Share the Google Sheet with the OAuth client so the agent can write rows."
  },
  {
    title: "Deploy & schedule",
    description:
      "Deploy to Vercel and add a Cron Job that calls /api/sync every 5–15 minutes."
  }
];

const cronSnippet = `{
  "crons": [
    {
      "path": "/api/sync",
      "schedule": "*/10 * * * *"
    }
  ]
}`;

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-16 px-6 py-16 sm:px-10 lg:px-16">
        <header className="space-y-5">
          <span className="inline-flex items-center gap-2 rounded-full border border-slate-800 bg-slate-900 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-slate-300">
            Email Task Tracker
          </span>
          <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            Transform incoming emails into actionable tasks inside Google Sheets.
          </h1>
          <p className="max-w-3xl text-lg text-slate-300">
            This agent watches the configured work inbox, summarises each new message, classifies it as a
            <span className="font-semibold text-white"> New Task</span> or
            <span className="font-semibold text-white"> Existing Task</span>, and appends structured rows to your task tracker sheet.
          </p>
          <div className="flex flex-wrap items-center gap-6">
            <ManualSyncButton />
            <p className="text-sm text-slate-400">
              Tip: run a manual sync after deploying to confirm credentials and sheet access.
            </p>
          </div>
        </header>

        <section className="grid gap-6 rounded-2xl border border-slate-800 bg-slate-900/60 p-6 sm:grid-cols-2 sm:p-10">
          <div className="space-y-3">
            <h2 className="text-2xl font-semibold text-white">Core workflow</h2>
            <ul className="space-y-3 text-sm text-slate-300">
              <li>• Polls Gmail on your configured interval (15 minutes by default).</li>
              <li>• Filters out spam, promotions, and any ignored label IDs.</li>
              <li>• Generates a concise 5–8 word summary for the Particular column.</li>
              <li>• Detects related conversations based on sender + subject similarity.</li>
              <li>• Appends structured rows while preserving chronological order.</li>
            </ul>
          </div>
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">Expected sheet header</h3>
            <div className="overflow-hidden rounded-xl border border-slate-800">
              <table className="min-w-full divide-y divide-slate-800 text-left text-sm text-slate-300">
                <thead className="bg-slate-900 text-xs uppercase tracking-wide text-slate-400">
                  <tr>
                    <th className="px-3 py-2">Column</th>
                    <th className="px-3 py-2">Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  <tr>
                    <td className="px-3 py-2 font-medium text-white">Email Received Date</td>
                    <td className="px-3 py-2">Formatted timestamp of the incoming message.</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-medium text-white">Sender Address</td>
                    <td className="px-3 py-2">Extracted email address from the message headers.</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-medium text-white">Subject</td>
                    <td className="px-3 py-2">Original subject line (minus reply prefixes).</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-medium text-white">Particular</td>
                    <td className="px-3 py-2">Generated 5–8 word summary for quick context.</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-medium text-white">Task Status</td>
                    <td className="px-3 py-2">Auto-labelled as New Task or Existing Task.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 sm:p-10">
          <h2 className="text-2xl font-semibold text-white">Configuration checklist</h2>
          <p className="mt-2 max-w-3xl text-sm text-slate-300">
            Add the following environment variables in Vercel (Project → Settings → Environment Variables) or in a local
            <code className="mx-1 rounded bg-slate-800 px-1.5 py-0.5 text-xs text-slate-200">.env.local</code> file when testing locally.
          </p>
          <div className="mt-6 overflow-hidden rounded-xl border border-slate-800">
            <table className="min-w-full divide-y divide-slate-800 text-left text-sm text-slate-300">
              <thead className="bg-slate-900 text-xs uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="px-3 py-2">Key</th>
                  <th className="px-3 py-2">Purpose</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {environmentVariables.map((variable) => (
                  <tr key={variable.key}>
                    <td className="px-3 py-2 font-mono text-slate-100">{variable.key}</td>
                    <td className="px-3 py-2">{variable.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 sm:p-10">
          <h2 className="text-2xl font-semibold text-white">Deployment notes</h2>
          <div className="mt-4 grid gap-8 md:grid-cols-2">
            <ol className="space-y-5 text-sm text-slate-300">
              {steps.map((step, index) => (
                <li key={step.title} className="space-y-1">
                  <p className="text-sm font-semibold uppercase tracking-wider text-slate-400">
                    {String(index + 1).padStart(2, "0")}. {step.title}
                  </p>
                  <p>{step.description}</p>
                </li>
              ))}
            </ol>
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white">Vercel Cron example (every 10 minutes)</h3>
              <pre className="whitespace-pre-wrap rounded-xl border border-slate-800 bg-slate-950/70 p-4 text-xs text-slate-200">
                <code>{cronSnippet}</code>
              </pre>
              <p className="text-xs text-slate-400">
                Add this to <code className="mx-1 rounded bg-slate-800 px-1 py-0.5">vercel.json</code> and push to apply the schedule.
              </p>
            </div>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-4 text-sm text-slate-300">
            <span className="rounded-full border border-slate-700 px-3 py-1">Recommended frequency: 5–15 minutes</span>
            <span className="rounded-full border border-slate-700 px-3 py-1">API scopes: gmail.readonly, sheets</span>
            <Link
              href="https://developers.google.com/gmail/api/reference/rest"
              className="rounded-full border border-slate-700 px-3 py-1 underline-offset-4 hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              Gmail API docs
            </Link>
          </div>
        </section>

        <footer className="flex flex-col gap-2 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>Agent automation is stateless—scheduling ensures continuous coverage.</p>
          <p>Verify deployment at https://agentic-c38e973d.vercel.app after pushing live.</p>
        </footer>
      </main>
    </div>
  );
}
