import { getEnv } from "@/lib/env";
import { getSheetsClient } from "@/lib/googleClient";

export const SHEET_HEADERS = [
  "Email Received Date",
  "Sender Address",
  "Subject",
  "Particular",
  "Task Status"
];

export type SheetTaskRow = {
  receivedAt: string;
  sender: string;
  subject: string;
  summary: string;
  status: "New Task" | "Existing Task";
};

const getSheetRange = (range = "A:E") => {
  const { GOOGLE_SHEET_TAB } = getEnv();
  return `${GOOGLE_SHEET_TAB}!${range}`;
};

export const ensureSheetHeader = async () => {
  const env = getEnv();
  const sheets = getSheetsClient();
  const headerResponse = await sheets.spreadsheets.values.get({
    spreadsheetId: env.GOOGLE_SHEET_ID,
    range: getSheetRange("1:1")
  });

  const current = headerResponse.data.values?.[0];
  const matches = current && SHEET_HEADERS.every((header, index) => current[index] === header);

  if (matches) {
    return;
  }

  await sheets.spreadsheets.values.update({
    spreadsheetId: env.GOOGLE_SHEET_ID,
    range: getSheetRange("1:1"),
    valueInputOption: "RAW",
    requestBody: {
      values: [SHEET_HEADERS]
    }
  });
};

export const fetchExistingTasks = async () => {
  const env = getEnv();
  const sheets = getSheetsClient();
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: env.GOOGLE_SHEET_ID,
    range: getSheetRange()
  });

  const rows = response.data.values ?? [];
  if (!rows.length) {
    return [] as string[][];
  }

  const [, ...entries] = rows; // skip header
  return entries;
};

export const appendRows = async (rows: SheetTaskRow[]) => {
  if (!rows.length) return;

  const env = getEnv();
  const sheets = getSheetsClient();
  await sheets.spreadsheets.values.append({
    spreadsheetId: env.GOOGLE_SHEET_ID,
    range: getSheetRange(),
    valueInputOption: "USER_ENTERED",
    insertDataOption: "INSERT_ROWS",
    requestBody: {
      values: rows.map((row) => [
        row.receivedAt,
        row.sender,
        row.subject,
        row.summary,
        row.status
      ])
    }
  });
};
