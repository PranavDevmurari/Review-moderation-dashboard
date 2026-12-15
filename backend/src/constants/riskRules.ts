// Fixed number of points each heuristic adds when it is triggered
export const riskPoints = {
  spamWords: 35,
  duplicateAuthorReviews: 25,
  linksOrContactInfo: 20,
  excessiveUppercase: 20,
  shortText: 15,
  ratingSentimentMismatch: 15,
  excessiveExclamationMarks: 10,
  repeatedCharacters: 10,
  repetitiveWords: 10,
} as const;

export const riskThresholds = {
  // Excessive uppercase: more than 50% of letters are uppercase (only checked when text has 10+ letters)
  minLettersForUppercaseCheck: 10,
  maxUppercaseRatio: 0.5,
  // Exclamation marks: 3 or more in the text
  maxExclamationMarks: 2,
  // Short text: fewer than 15 characters or fewer than 3 words
  minTextLength: 15,
  minWordCount: 3,
  // Repeated characters: the same character 4+ times in a row (e.g. "looooove", "!!!!")
  repeatedCharacterRun: 4,
  // Repetitive words: one word makes up half or more of a text with 4+ words
  minWordsForRepetitionCheck: 4,
  maxSingleWordShare: 0.5,
  // Same author + same product within this many hours
  duplicateReviewWindowHours: 24,
  // Rating/sentiment mismatch
  positiveRatingMin: 4,
  negativeRatingMax: 2,
} as const;

export const riskScoreBounds = {
  min: 0,
  max: 100,
} as const;

export const spamPhrases: readonly string[] = [
  'buy followers',
  'cheap followers',
  'free followers',
  'click here',
  'click the link',
  'visit my',
  'check my profile',
  'promo code',
  'discount code',
  'free money',
  'make money',
  'earn money',
  'work from home',
  'limited offer',
  'act now',
  '100% free',
  'guaranteed income',
  'crypto',
  'bitcoin',
  'casino',
  'lottery',
  'viagra',
  'whatsapp',
  'telegram',
  'dm me',
];

export const negativeSentimentWords: readonly string[] = [
  'terrible',
  'awful',
  'horrible',
  'worst',
  'bad',
  'poor',
  'broken',
  'useless',
  'waste',
  'scam',
  'fake',
  'disappointed',
  'disappointing',
  'hate',
  'refund',
];

export const positiveSentimentWords: readonly string[] = [
  'excellent',
  'amazing',
  'awesome',
  'perfect',
  'love',
  'great',
  'fantastic',
  'best',
  'wonderful',
  'superb',
];
