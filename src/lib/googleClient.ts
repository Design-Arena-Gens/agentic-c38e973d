import { google } from "googleapis";
import type { OAuth2Client } from "googleapis-common";

import { getEnv } from "@/lib/env";

let cachedClient: OAuth2Client | null = null;

export const getOAuthClient = (): OAuth2Client => {
  if (cachedClient) {
    return cachedClient;
  }

  const env = getEnv();
  const client = new google.auth.OAuth2(
    env.GOOGLE_CLIENT_ID,
    env.GOOGLE_CLIENT_SECRET
  );

  client.setCredentials({
    refresh_token: env.GOOGLE_REFRESH_TOKEN
  });

  cachedClient = client;
  return cachedClient;
};

export const getGmailClient = () => {
  const auth = getOAuthClient();
  return google.gmail({ version: "v1", auth });
};

export const getSheetsClient = () => {
  const auth = getOAuthClient();
  return google.sheets({ version: "v4", auth });
};
