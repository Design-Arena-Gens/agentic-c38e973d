import { getEnv } from "@/lib/env";
import { getGmailClient } from "@/lib/googleClient";

export type GmailMessage = {
  id: string;
  threadId: string;
  labelIds: string[];
  receivedAt: Date;
  sender: string;
  subject: string;
  snippet: string;
};

const SYSTEM_IGNORED_LABELS = new Set([
  "SPAM",
  "TRASH",
  "CATEGORY_PROMOTIONS",
  "CATEGORY_SOCIAL",
  "CATEGORY_UPDATES"
]);

const HEADER_FROM = "From";
const HEADER_SUBJECT = "Subject";
const HEADER_DATE = "Date";

const parseHeader = (headers: { name?: string | null; value?: string | null }[], key: string) => {
  const found = headers.find((header) => header.name?.toLowerCase() === key.toLowerCase());
  return found?.value ?? "";
};

const parseSender = (raw: string) => {
  if (!raw) return "";
  const emailMatch = raw.match(/([a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+)/);
  return emailMatch ? emailMatch[0] : raw;
};

const parseDate = (raw: string) => {
  const value = raw ? Date.parse(raw) : NaN;
  if (Number.isNaN(value)) {
    return new Date();
  }
  return new Date(value);
};

export const fetchRecentMessages = async (): Promise<GmailMessage[]> => {
  const env = getEnv();
  const gmail = getGmailClient();

  const query = [`newer_than:${env.SYNC_LOOKBACK_MINUTES}m`, "-in:chats", "-category:forums"].join(" ");

  const listResponse = await gmail.users.messages.list({
    userId: "me",
    q: query,
    labelIds: ["INBOX"],
    maxResults: 50,
    includeSpamTrash: false
  });

  const { messages } = listResponse.data;
  if (!messages?.length) {
    return [];
  }

  const ignoredLabels = new Set([...SYSTEM_IGNORED_LABELS, ...env.IGNORE_LABEL_IDS]);

  const details = await Promise.all(
    messages.map(async ({ id }) => {
      if (!id) return null;
      const message = await gmail.users.messages.get({
        userId: "me",
        id,
        format: "METADATA",
        metadataHeaders: [HEADER_FROM, HEADER_SUBJECT, HEADER_DATE]
      });

      const data = message.data;

      if (!data.id || !data.payload?.headers) {
        return null;
      }

      const labels = data.labelIds ?? [];
      if (labels.some((label) => ignoredLabels.has(label))) {
        return null;
      }

      const headers = data.payload.headers;
      const senderRaw = parseHeader(headers, HEADER_FROM);
      const sender = parseSender(senderRaw);
      const subject = parseHeader(headers, HEADER_SUBJECT) || "(no subject)";
      const receivedAt = parseDate(parseHeader(headers, HEADER_DATE));

      return {
        id: data.id,
        threadId: data.threadId ?? data.id,
        labelIds: labels,
        receivedAt,
        sender,
        subject,
        snippet: data.snippet ?? ""
      } satisfies GmailMessage;
    })
  );

  return details.filter((item): item is GmailMessage => Boolean(item));
};
