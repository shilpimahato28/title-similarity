// Mock database of existing titles
export const existingTitles = [
  "The Times of India",
  "Hindustan Times",
  "The Hindu",
  "Indian Express",
  "Daily News",
  "Morning Herald",
  "Evening Standard",
  "Business Today",
  "Economic Times",
  "Maharashtra Times",
  "Dainik Bhaskar",
  "Amar Ujala",
  "Pratidin Sandhya",
  "Samachar Bharti",
  "Nav Bharat",
  "Punjab Kesari",
  "Rajasthan Patrika",
  "Deccan Chronicle",
  "Deccan Herald",
  "Mumbai Mirror",
  "Telegraph",
  "Statesman",
  "Tribune",
  "Pioneer",
  "Asian Age",
  "Financial Express",
  "Business Standard",
  "Business Line",
  "Mint",
  "DNA",
  "Midday",
  "Free Press Journal",
  "Lokmat",
  "Dainik Jagran",
  "Navbharat Times",
  "Times Now",
  "Republic",
  "News Express",
  "Sunday Guardian",
  "Sunday Times",
  "Weekly Observer",
  "Monthly Chronicle",
  "Youth Times",
  "Student Herald",
  "Sports Today",
  "Cricket Times",
  "Fashion Weekly",
  "Health Today",
  "Tech Times",
  "Digital India",
  "Namascar",
  "The Daily Namascar",
  "Dawn Dispatch",
  "Sunrise Chronicle",
];

// Disallowed words
export const disallowedWords = [
  "police",
  "crime",
  "corruption",
  "cbi",
  "cid",
  "army",
  "military",
  "defense",
  "intelligence",
  "raw",
  "isi",
];

// Common prefixes and suffixes
export const commonPrefixes = ["the", "a", "an", "new", "modern", "all"];
export const commonSuffixes = [
  "times",
  "news",
  "today",
  "herald",
  "post",
  "express",
  "chronicle",
  "gazette",
  "journal",
  "tribune",
  "standard",
  "mirror",
  "observer",
  "guardian",
  "samachar",
  "patrika",
  "dainik",
  "bharti",
];

// Periodicity words
export const periodicityWords = [
  "daily",
  "weekly",
  "monthly",
  "fortnightly",
  "quarterly",
  "annual",
  "yearly",
  "pratidin",
  "saptahik",
  "masik",
];

// Conceptual theme groups
export const conceptualThemes = {
  morning: ["morning", "dawn", "sunrise", "early", "prabhaat", "sakaal"],
  evening: ["evening", "dusk", "sunset", "sandhya", "sham"],
  business: ["business", "economic", "finance", "market", "trade", "vyapar"],
  youth: ["youth", "young", "student", "college", "campus", "yuva", "tarun"],
  sports: ["sports", "cricket", "football", "games", "khel"],
};

// Language translations (English <-> Hindi)
export const translations: Record<string, string[]> = {
  daily: ["dainik", "pratidin"],
  news: ["samachar", "khabar"],
  india: ["bharat", "hindustan"],
  morning: ["prabhaat", "sakaal"],
  evening: ["sandhya", "sham"],
  new: ["nav", "naya"],
  times: ["samay", "kal"],
  express: ["tez"],
  voice: ["awaaz", "aawaj"],
  light: ["prakash", "jyoti"],
};

// Phonetic encoding (simplified Soundex)
export function soundex(str: string): string {
  const a = str.toLowerCase().split("");
  const firstLetter = a[0];

  const codes: Record<string, string> = {
    a: "",
    e: "",
    i: "",
    o: "",
    u: "",
    h: "",
    w: "",
    y: "",
    b: "1",
    f: "1",
    p: "1",
    v: "1",
    c: "2",
    g: "2",
    j: "2",
    k: "2",
    q: "2",
    s: "2",
    x: "2",
    z: "2",
    d: "3",
    t: "3",
    l: "4",
    m: "5",
    n: "5",
    r: "6",
  };

  const coded = a
    .slice(1)
    .map((char) => codes[char] || "")
    .filter((code, index, arr) => code !== "" && code !== arr[index - 1])
    .join("");

  return (firstLetter + coded + "000").slice(0, 4).toUpperCase();
}

// Calculate Levenshtein distance
export function levenshteinDistance(str1: string, str2: string): number {
  const m = str1.length;
  const n = str2.length;
  const dp: number[][] = Array(m + 1)
    .fill(null)
    .map(() => Array(n + 1).fill(0));

  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (str1[i - 1] === str2[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1];
      } else {
        dp[i][j] = Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]) + 1;
      }
    }
  }

  return dp[m][n];
}

// Calculate similarity percentage
export function calculateSimilarity(str1: string, str2: string): number {
  const s1 = str1.toLowerCase().trim();
  const s2 = str2.toLowerCase().trim();

  // Exact match
  if (s1 === s2) return 100;

  // Levenshtein similarity
  const distance = levenshteinDistance(s1, s2);
  const maxLength = Math.max(s1.length, s2.length);
  const levenshteinSimilarity = ((maxLength - distance) / maxLength) * 100;

  // Phonetic similarity
  const phoneticMatch = soundex(s1) === soundex(s2);
  const phoneticBonus = phoneticMatch ? 20 : 0;

  // Word overlap similarity
  const words1 = s1.split(/\s+/);
  const words2 = s2.split(/\s+/);
  const commonWords = words1.filter((w) => words2.includes(w)).length;
  const wordOverlap =
    (commonWords / Math.max(words1.length, words2.length)) * 100;

  // Combined similarity
  const combinedSimilarity =
    levenshteinSimilarity * 0.5 + wordOverlap * 0.3 + phoneticBonus;

  return Math.min(100, Math.round(combinedSimilarity));
}

// Remove common prefixes/suffixes for comparison
export function normalizeTitle(title: string): string {
  let normalized = title.toLowerCase().trim();

  // Remove common prefixes
  for (const prefix of commonPrefixes) {
    const regex = new RegExp(`^${prefix}\\s+`, "i");
    normalized = normalized.replace(regex, "");
  }

  return normalized;
}

// Check if title contains disallowed words
export function checkDisallowedWords(title: string): string[] {
  const titleLower = title.toLowerCase();
  const found: string[] = [];

  for (const word of disallowedWords) {
    const regex = new RegExp(`\\b${word}\\b`, "i");
    if (regex.test(titleLower)) {
      found.push(word);
    }
  }

  return found;
}

// Check if title is a combination of existing titles
export function checkCombination(
  title: string,
  existing: string[]
): string[] | null {
  const titleWords = title
    .toLowerCase()
    .split(/\s+/)
    .filter((w) => !commonPrefixes.includes(w) && w.length > 2);

  for (let i = 0; i < existing.length; i++) {
    for (let j = i + 1; j < existing.length; j++) {
      const title1Words = existing[i]
        .toLowerCase()
        .split(/\s+/)
        .filter((w) => !commonPrefixes.includes(w) && w.length > 2);
      const title2Words = existing[j]
        .toLowerCase()
        .split(/\s+/)
        .filter((w) => !commonPrefixes.includes(w) && w.length > 2);

      const combinedWords = [...title1Words, ...title2Words];
      const matchCount = titleWords.filter((w) =>
        combinedWords.includes(w)
      ).length;

      if (matchCount >= titleWords.length && titleWords.length >= 2) {
        return [existing[i], existing[j]];
      }
    }
  }

  return null;
}

// Check for periodicity addition
export function checkPeriodicityAddition(
  title: string,
  existing: string[]
): string | null {
  const titleLower = title.toLowerCase();
  const titleWords = titleLower.split(/\s+/);

  for (const periodicity of periodicityWords) {
    if (titleWords.includes(periodicity)) {
      // Check if removing the periodicity word matches an existing title
      const withoutPeriodicity = titleWords
        .filter((w) => w !== periodicity)
        .join(" ");

      for (const existingTitle of existing) {
        const existingNormalized = normalizeTitle(existingTitle);
        if (
          existingNormalized === withoutPeriodicity ||
          calculateSimilarity(existingNormalized, withoutPeriodicity) > 85
        ) {
          return existingTitle;
        }
      }
    }
  }

  return null;
}

// Check conceptual theme similarity
export function checkConceptualTheme(
  title: string,
  existing: string[]
): { similar: string[]; theme: string } | null {
  const titleLower = title.toLowerCase();

  for (const [theme, keywords] of Object.entries(conceptualThemes)) {
    const titleHasTheme = keywords.some((kw) => titleLower.includes(kw));

    if (titleHasTheme) {
      const similarTitles = existing.filter((existingTitle) => {
        const existingLower = existingTitle.toLowerCase();
        return keywords.some((kw) => existingLower.includes(kw));
      });

      if (similarTitles.length > 0) {
        return { similar: similarTitles, theme };
      }
    }
  }

  return null;
}

// Check cross-language similarity
export function checkCrossLanguageSimilarity(
  title: string,
  existing: string[]
): string | null {
  const titleWords = title.toLowerCase().split(/\s+/);

  for (const existingTitle of existing) {
    const existingWords = existingTitle.toLowerCase().split(/\s+/);

    // Check if words are translations of each other
    let translationMatches = 0;

    for (const titleWord of titleWords) {
      for (const existingWord of existingWords) {
        // Check direct translations
        for (const [key, values] of Object.entries(translations)) {
          if (
            (titleWord === key && values.includes(existingWord)) ||
            (existingWord === key && values.includes(titleWord)) ||
            (values.includes(titleWord) && values.includes(existingWord))
          ) {
            translationMatches++;
          }
        }
      }
    }

    if (translationMatches >= Math.min(titleWords.length, existingWords.length) / 2) {
      return existingTitle;
    }
  }

  return null;
}

export interface ValidationResult {
  isValid: boolean;
  probability: number;
  maxSimilarity: number;
  similarTitles: Array<{ 
    title: string; 
    similarity: number;
    matchType: "Phonetic" | "Semantic" | "Prefix/Suffix" | "Exact" | "Combination" | "Cross-Language";
  }>;
  violations: Array<{ type: string; message: string; details?: string[] }>;
  conceptTheme?: { theme: string; similarTitles: string[] };
}

// Main validation function
export function validateTitle(title: string): ValidationResult {
  const violations: Array<{
    type: string;
    message: string;
    details?: string[];
  }> = [];
  const similarTitles: Array<{ title: string; similarity: number }> = [];

  // Check empty title
  if (!title.trim()) {
    return {
      isValid: false,
      probability: 0,
      maxSimilarity: 0,
      similarTitles: [],
      violations: [
        {
          type: "empty",
          message: "Title cannot be empty",
        },
      ],
    };
  }

  // 1. Check disallowed words
  const foundDisallowed = checkDisallowedWords(title);
  if (foundDisallowed.length > 0) {
    violations.push({
      type: "disallowed_words",
      message: "Title contains disallowed words",
      details: foundDisallowed,
    });
  }

  // 2. Check similarity with existing titles
  for (const existingTitle of existingTitles) {
    const similarity = calculateSimilarity(title, existingTitle);
    if (similarity > 50) {
      // Determine match type
      let matchType: "Phonetic" | "Semantic" | "Prefix/Suffix" | "Exact" | "Combination" | "Cross-Language" = "Semantic";
      
      if (similarity === 100) {
        matchType = "Exact";
      } else if (soundex(title) === soundex(existingTitle)) {
        matchType = "Phonetic";
      } else if (normalizeTitle(title) === normalizeTitle(existingTitle)) {
        matchType = "Prefix/Suffix";
      } else if (checkCrossLanguageSimilarity(title, [existingTitle])) {
        matchType = "Cross-Language";
      }
      
      similarTitles.push({ title: existingTitle, similarity, matchType });
    }
  }

  // Sort by similarity
  similarTitles.sort((a, b) => b.similarity - a.similarity);

  const maxSimilarity = similarTitles.length > 0 ? similarTitles[0].similarity : 0;

  if (maxSimilarity > 80) {
    violations.push({
      type: "high_similarity",
      message: `Too similar to existing title "${similarTitles[0].title}"`,
      details: [`${maxSimilarity}% similar`],
    });
  }

  // 3. Check for title combinations
  const combination = checkCombination(title, existingTitles);
  if (combination) {
    violations.push({
      type: "combination",
      message: "Title appears to be a combination of existing titles",
      details: combination,
    });
  }

  // 4. Check for periodicity addition
  const periodicityMatch = checkPeriodicityAddition(title, existingTitles);
  if (periodicityMatch) {
    violations.push({
      type: "periodicity_addition",
      message: "Title adds periodicity to existing title",
      details: [periodicityMatch],
    });
  }

  // 5. Check conceptual theme
  const themeMatch = checkConceptualTheme(title, existingTitles);
  if (themeMatch && themeMatch.similar.length > 0) {
    violations.push({
      type: "conceptual_theme",
      message: `Title shares conceptual theme (${themeMatch.theme}) with existing titles`,
      details: themeMatch.similar.slice(0, 3),
    });
  }

  // 6. Check cross-language similarity
  const crossLangMatch = checkCrossLanguageSimilarity(title, existingTitles);
  if (crossLangMatch) {
    violations.push({
      type: "cross_language",
      message: "Title has similar meaning in another language",
      details: [crossLangMatch],
    });
  }

  // Calculate verification probability
  let probability = 100 - maxSimilarity;

  // Reduce probability for each violation
  if (foundDisallowed.length > 0) probability = Math.min(probability, 0);
  if (combination) probability = Math.min(probability, 5);
  if (periodicityMatch) probability = Math.min(probability, 10);
  if (crossLangMatch) probability = Math.min(probability, 15);

  const isValid = violations.length === 0 && maxSimilarity < 80;

  return {
    isValid,
    probability: Math.max(0, Math.round(probability)),
    maxSimilarity,
    similarTitles: similarTitles.slice(0, 10),
    violations,
    conceptTheme: themeMatch ? { theme: themeMatch.theme, similarTitles: themeMatch.similar } : undefined,
  };
}