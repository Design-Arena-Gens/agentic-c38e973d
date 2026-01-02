import { NextResponse } from "next/server";

import { fetchRecentMessages } from "@/lib/gmail";
import { getEnv } from "@/lib/env";
import { ensureSheetHeader, appendRows, fetchExistingTasks } from "@/lib/sheets";
import { buildExistingEntries, resolveTaskStatus } from "@/lib/taskStatus";
import { summarizeEmail } from "@/lib/summarize";

const formatDateTime = (value: Date) => {
  const formatter = new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  });

  return formatter.format(value);
};

export const maxDuration = 60;

export async function POST() {
  try {
    const env = getEnv();
    await ensureSheetHeader();

    const [messages, existingRows] = await Promise.all([
      fetchRecentMessages(),
      fetchExistingTasks()
    ]);

    if (!messages.length) {
      return NextResponse.json({
        appended: 0,
        message: "No recent messages",
        lookbackMinutes: env.SYNC_LOOKBACK_MINUTES
      });
    }

    const existingEntries = buildExistingEntries(existingRows);
    const seenMessageIds = new Set<string>();

    const rowsToAppend = messages
      .filter((message) => {
        if (seenMessageIds.has(message.id)) {
          return false;
        }
        seenMessageIds.add(message.id);
        return true;
      })
      .sort((a, b) => a.receivedAt.getTime() - b.receivedAt.getTime())
      .map((message) => {
        const status = resolveTaskStatus(message.sender, message.subject, existingEntries);

        existingEntries.push({
          sender: message.sender,
          subject: message.subject
        });

        return {
          receivedAt: formatDateTime(message.receivedAt),
          sender: message.sender,
          subject: message.subject,
          summary: summarizeEmail({
            subject: message.subject,
            snippet: message.snippet
          }),
          status
        };
      });

    if (!rowsToAppend.length) {
      return NextResponse.json({
        appended: 0,
        message: "No messages ready to append"
      });
    }

    await appendRows(rowsToAppend);

    return NextResponse.json({
      appended: rowsToAppend.length,
      rows: rowsToAppend,
      lookbackMinutes: env.SYNC_LOOKBACK_MINUTES
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unexpected error while syncing";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET() {
  return POST();
}
