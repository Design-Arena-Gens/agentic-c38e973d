type SummarySource = {
  subject: string;
  snippet: string;
};

const normalize = (value: string) =>
  value
    .replace(/\s+/g, " ")
    .replace(/[\r\n]+/g, " ")
    .replace(/^[^\w]+/, "")
    .trim();

const ensureWordCount = (words: string[], min: number, fallback: string[]) => {
  if (words.length >= min) {
    return words;
  }

  const merged = [...words];
  for (const word of fallback) {
    merged.push(word);
    if (merged.length >= min) break;
  }

  return merged;
};

export const summarizeEmail = ({ subject, snippet }: SummarySource): string => {
  const cleanSnippet = normalize(snippet);
  const cleanSubject = normalize(subject);

  const primary = cleanSnippet || cleanSubject || "Email update";

  const primaryWords = primary.split(" ").filter(Boolean);
  const subjectWords = cleanSubject.split(" ").filter(Boolean);

  const enforced = ensureWordCount(primaryWords, 5, subjectWords);
  const capped = enforced.slice(0, 8);

  if (!capped.length) {
    return "Email update pending";
  }

  const sentence = capped.join(" ");
  return sentence.charAt(0).toUpperCase() + sentence.slice(1);
};
