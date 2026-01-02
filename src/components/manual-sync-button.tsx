"use client";

import { useState } from "react";

type SyncState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; message: string }
  | { status: "error"; message: string };

const buttonStyles =
  "rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow transition hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:bg-blue-300";

export const ManualSyncButton = () => {
  const [state, setState] = useState<SyncState>({ status: "idle" });

  const runSync = async () => {
    setState({ status: "loading" });
    try {
      const response = await fetch("/api/sync", { method: "POST" });
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error ?? "Sync failed");
      }

      const appended = payload.appended ?? 0;
      const message = appended
        ? `Logged ${appended} email${appended === 1 ? "" : "s"} to your sheet.`
        : "No recent emails needed logging.";

      setState({ status: "success", message });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to complete manual sync.";
      setState({ status: "error", message });
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        className={buttonStyles}
        disabled={state.status === "loading"}
        onClick={runSync}
      >
        {state.status === "loading" ? "Syncing…" : "Run manual sync"}
      </button>
      {state.status === "success" && (
        <p className="text-sm text-emerald-600">{state.message}</p>
      )}
      {state.status === "error" && (
        <p className="text-sm text-red-600">{state.message}</p>
      )}
    </div>
  );
};
