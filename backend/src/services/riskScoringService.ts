import {
  negativeSentimentWords,
  positiveSentimentWords,
  riskPoints,
  riskScoreBounds,
  riskThresholds,
  spamPhrases,
} from '../constants/riskRules.js';
import type { RiskAssessment } from '../types/reviewTypes.js';

export interface RiskScoringInput {
  text: string;
  rating: number;
  // Number of OTHER reviews by the same author for the same product within the duplicate window
  recentReviewsByAuthorCount: number;
}

interface RiskHeuristic {
  name: string;
  points: number;
  // Returns a flag message when the heuristic is triggered, otherwise null
  evaluate: (input: RiskScoringInput) => string | null;
}

// ---------- Helpers ----------

const escapeRegExp = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const spamPhrasePatterns = spamPhrases.map((phrase) => ({
  phrase,
  pattern: new RegExp(`\\b${escapeRegExp(phrase).replace(/\s+/g, '\\s+')}\\b`, 'i'),
}));

const linkPattern =
  /(https?:\/\/|www\.)\S+|\b[a-z0-9-]+\.(com|net|org|io|co|in|info|biz|xyz|shop|online|site|ru)\b/i;
const emailPattern = /[\w.+-]+@[\w-]+\.[\w.-]+/;
const phoneCandidatePattern = /\+?\d[\d\s().-]{7,}\d/g;
const minPhoneDigits = 10;

const repeatedCharacterPattern = new RegExp(
  `([^\\s\\d])\\1{${riskThresholds.repeatedCharacterRun - 1},}`,
  'u',
);

const negativeWordSet = new Set(negativeSentimentWords);
const positiveWordSet = new Set(positiveSentimentWords);

const getWords = (text: string): string[] => text.toLowerCase().match(/[\p{L}\p{N}']+/gu) ?? [];

const countMatches = (text: string, pattern: RegExp): number => (text.match(pattern) ?? []).length;

const containsPhoneNumber = (text: string): boolean =>
  (text.match(phoneCandidatePattern) ?? []).some(
    (candidate) => countMatches(candidate, /\d/g) >= minPhoneDigits,
  );

// ---------- Heuristics (each adds a fixed number of points + one flag) ----------

const spamWordsHeuristic: RiskHeuristic = {
  name: 'spamWords',
  points: riskPoints.spamWords,
  evaluate: ({ text }) => {
    const foundPhrases = spamPhrasePatterns
      .filter(({ pattern }) => pattern.test(text))
      .map(({ phrase }) => phrase);
    return foundPhrases.length > 0
      ? `Contains spam or banned words: ${foundPhrases.join(', ')}`
      : null;
  },
};

const duplicateAuthorReviewsHeuristic: RiskHeuristic = {
  name: 'duplicateAuthorReviews',
  points: riskPoints.duplicateAuthorReviews,
  evaluate: ({ recentReviewsByAuthorCount }) =>
    recentReviewsByAuthorCount > 0
      ? `Same author posted ${recentReviewsByAuthorCount} other review(s) for this product within ${riskThresholds.duplicateReviewWindowHours} hours`
      : null,
};

const linksOrContactInfoHeuristic: RiskHeuristic = {
  name: 'linksOrContactInfo',
  points: riskPoints.linksOrContactInfo,
  evaluate: ({ text }) =>
    linkPattern.test(text) || emailPattern.test(text) || containsPhoneNumber(text)
      ? 'Contains a link, email address or phone number'
      : null,
};

const excessiveUppercaseHeuristic: RiskHeuristic = {
  name: 'excessiveUppercase',
  points: riskPoints.excessiveUppercase,
  evaluate: ({ text }) => {
    const uppercaseCount = countMatches(text, /\p{Lu}/gu);
    const lowercaseCount = countMatches(text, /\p{Ll}/gu);
    const letterCount = uppercaseCount + lowercaseCount;

    if (letterCount < riskThresholds.minLettersForUppercaseCheck) {
      return null;
    }

    const uppercaseRatio = uppercaseCount / letterCount;
    return uppercaseRatio > riskThresholds.maxUppercaseRatio
      ? `Excessive uppercase characters (${Math.round(uppercaseRatio * 100)}% of letters)`
      : null;
  },
};

const shortTextHeuristic: RiskHeuristic = {
  name: 'shortText',
  points: riskPoints.shortText,
  evaluate: ({ text }) => {
    const trimmedText = text.trim();
    const wordCount = getWords(trimmedText).length;

    if (!/\p{L}/u.test(trimmedText)) {
      return 'Review text has no meaningful words';
    }

    return trimmedText.length < riskThresholds.minTextLength ||
      wordCount < riskThresholds.minWordCount
      ? `Very short review text (${wordCount} word(s), ${trimmedText.length} characters)`
      : null;
  },
};

const ratingSentimentMismatchHeuristic: RiskHeuristic = {
  name: 'ratingSentimentMismatch',
  points: riskPoints.ratingSentimentMismatch,
  evaluate: ({ text, rating }) => {
    const words = getWords(text);
    const negativeWords = [...new Set(words.filter((word) => negativeWordSet.has(word)))];
    const positiveWords = [...new Set(words.filter((word) => positiveWordSet.has(word)))];

    if (
      rating >= riskThresholds.positiveRatingMin &&
      negativeWords.length > 0 &&
      positiveWords.length === 0
    ) {
      return `High rating (${rating}/5) but negative wording: ${negativeWords.join(', ')}`;
    }

    if (
      rating <= riskThresholds.negativeRatingMax &&
      positiveWords.length > 0 &&
      negativeWords.length === 0
    ) {
      return `Low rating (${rating}/5) but positive wording: ${positiveWords.join(', ')}`;
    }

    return null;
  },
};

const excessiveExclamationMarksHeuristic: RiskHeuristic = {
  name: 'excessiveExclamationMarks',
  points: riskPoints.excessiveExclamationMarks,
  evaluate: ({ text }) => {
    const exclamationCount = countMatches(text, /!/g);
    return exclamationCount > riskThresholds.maxExclamationMarks
      ? `Too many exclamation marks (${exclamationCount})`
      : null;
  },
};

const repeatedCharactersHeuristic: RiskHeuristic = {
  name: 'repeatedCharacters',
  points: riskPoints.repeatedCharacters,
  evaluate: ({ text }) => {
    const match = text.match(repeatedCharacterPattern);
    return match ? `Repeated characters (e.g. "${match[0]}")` : null;
  },
};

const repetitiveWordsHeuristic: RiskHeuristic = {
  name: 'repetitiveWords',
  points: riskPoints.repetitiveWords,
  evaluate: ({ text }) => {
    const words = getWords(text);

    if (words.length < riskThresholds.minWordsForRepetitionCheck) {
      return null;
    }

    const wordCounts = new Map<string, number>();
    for (const word of words) {
      wordCounts.set(word, (wordCounts.get(word) ?? 0) + 1);
    }

    let mostRepeatedWord = '';
    let highestCount = 0;
    for (const [word, count] of wordCounts) {
      if (count > highestCount) {
        mostRepeatedWord = word;
        highestCount = count;
      }
    }

    const wordShare = highestCount / words.length;
    return wordShare >= riskThresholds.maxSingleWordShare
      ? `Repetitive wording ("${mostRepeatedWord}" is ${Math.round(wordShare * 100)}% of all words)`
      : null;
  },
};

export const riskHeuristics: readonly RiskHeuristic[] = [
  spamWordsHeuristic,
  duplicateAuthorReviewsHeuristic,
  linksOrContactInfoHeuristic,
  excessiveUppercaseHeuristic,
  shortTextHeuristic,
  ratingSentimentMismatchHeuristic,
  excessiveExclamationMarksHeuristic,
  repeatedCharactersHeuristic,
  repetitiveWordsHeuristic,
];

export const clampRiskScore = (score: number): number =>
  Math.min(riskScoreBounds.max, Math.max(riskScoreBounds.min, score));

// Deterministic: the same input always gives the same score and flags
export const calculateRiskScore = (input: RiskScoringInput): RiskAssessment => {
  let totalPoints = 0;
  const flags: string[] = [];

  for (const heuristic of riskHeuristics) {
    const flag = heuristic.evaluate(input);
    if (flag) {
      totalPoints += heuristic.points;
      flags.push(flag);
    }
  }

  return {
    riskScore: clampRiskScore(totalPoints),
    flags,
  };
};
