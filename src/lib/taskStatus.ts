type ExistingEntry = {
  sender: string;
  subject: string;
};

export type TaskStatus = "New Task" | "Existing Task";

const SUBJECT_PREFIX = /^(re|fw|fwd):\s*/i;

const normalizeWhitespace = (value: string) => value.replace(/\s+/g, " ").trim();

const normalizeSubject = (value: string) => {
  let subject = normalizeWhitespace(value).toLowerCase();
  while (SUBJECT_PREFIX.test(subject)) {
    subject = subject.replace(SUBJECT_PREFIX, "");
  }
  return subject;
};

const normalizeSender = (value: string) => normalizeWhitespace(value).toLowerCase();

const subjectTokens = (subject: string) =>
  new Set(
    normalizeSubject(subject)
      .split(" ")
      .filter(Boolean)
  );

const similarityScore = (a: Set<string>, b: Set<string>) => {
  if (!a.size || !b.size) {
    return 0;
  }
  let matches = 0;
  for (const token of a) {
    if (b.has(token)) {
      matches += 1;
    }
  }
  return matches / Math.min(a.size, b.size);
};

export const buildExistingEntries = (rows: string[][]): ExistingEntry[] =>
  rows
    .map((row) => ({
      sender: row[1] ?? "",
      subject: row[2] ?? ""
    }))
    .filter((item) => item.sender || item.subject);

export const resolveTaskStatus = (
  sender: string,
  subject: string,
  existing: ExistingEntry[]
): TaskStatus => {
  const normalizedSender = normalizeSender(sender);
  const normalizedSubject = normalizeSubject(subject);
  const currentTokens = subjectTokens(subject);

  for (const entry of existing) {
    const entrySender = normalizeSender(entry.sender);
    if (entrySender !== normalizedSender) {
      continue;
    }

    const entrySubject = normalizeSubject(entry.subject);
    if (!entrySubject) {
      continue;
    }

    if (entrySubject === normalizedSubject) {
      return "Existing Task";
    }

    const score = similarityScore(currentTokens, subjectTokens(entry.subject));
    if (score >= 0.6) {
      return "Existing Task";
    }
  }

  return "New Task";
};
