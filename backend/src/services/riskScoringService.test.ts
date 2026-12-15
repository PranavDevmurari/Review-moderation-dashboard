import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { riskPoints } from '../constants/riskRules.js';
import { calculateRiskScore } from './riskScoringService.js';

const cleanInput = {
  text: 'Solid build quality and the battery easily lasts two days of normal use.',
  rating: 4,
  recentReviewsByAuthorCount: 0,
};

describe('calculateRiskScore', () => {
  it('gives 0 points and no flags to a normal review', () => {
    assert.deepEqual(calculateRiskScore(cleanInput), { riskScore: 0, flags: [] });
  });

  it('scores the example review from the assignment', () => {
    const result = calculateRiskScore({
      text: 'THIS PRODUCT IS TERRIBLE!!! buy followers cheap',
      rating: 2,
      recentReviewsByAuthorCount: 0,
    });

    assert.equal(
      result.riskScore,
      riskPoints.spamWords + riskPoints.excessiveUppercase + riskPoints.excessiveExclamationMarks,
    );
    assert.equal(result.flags.length, 3);
    assert.match(result.flags[0], /spam or banned words: buy followers/);
    assert.match(result.flags[1], /uppercase/);
    assert.match(result.flags[2], /exclamation marks \(3\)/);
  });

  it('flags spam words', () => {
    const result = calculateRiskScore({ ...cleanInput, text: 'Nice item, use promo code SAVE50 for a deal' });
    assert.equal(result.riskScore, riskPoints.spamWords);
    assert.match(result.flags[0], /promo code/);
  });

  it('flags links, emails and phone numbers', () => {
    const texts = [
      'Works fine, more deals at www.example-shop.com today',
      'Works fine, write to seller.deals@mail.com for more',
      'Works fine, call me on +91 98765 43210 for more',
    ];
    for (const text of texts) {
      const result = calculateRiskScore({ ...cleanInput, text });
      assert.equal(result.riskScore, riskPoints.linksOrContactInfo, text);
    }
  });

  it('flags very short or meaningless text', () => {
    assert.equal(calculateRiskScore({ ...cleanInput, text: 'Ok' }).riskScore, riskPoints.shortText);
    assert.match(calculateRiskScore({ ...cleanInput, text: '12345 ????' }).flags[0], /no meaningful words/);
  });

  it('flags repeated characters', () => {
    const result = calculateRiskScore({ ...cleanInput, rating: 5, text: 'I looooove this blender, it works well' });
    assert.equal(result.riskScore, riskPoints.repeatedCharacters);
    assert.match(result.flags[0], /"ooooo"/);
  });

  it('flags repetitive wording', () => {
    const result = calculateRiskScore({ ...cleanInput, rating: 3, text: 'nice nice nice nice product' });
    assert.equal(result.riskScore, riskPoints.repetitiveWords);
  });

  it('flags rating and wording that contradict each other', () => {
    const high = calculateRiskScore({ ...cleanInput, rating: 5, text: 'Terrible quality and a waste of money overall' });
    assert.equal(high.riskScore, riskPoints.ratingSentimentMismatch);

    const low = calculateRiskScore({ ...cleanInput, rating: 1, text: 'Excellent sound and the design is amazing' });
    assert.equal(low.riskScore, riskPoints.ratingSentimentMismatch);
  });

  it('flags multiple reviews by the same author for the same product', () => {
    const result = calculateRiskScore({ ...cleanInput, recentReviewsByAuthorCount: 2 });
    assert.equal(result.riskScore, riskPoints.duplicateAuthorReviews);
    assert.match(result.flags[0], /2 other review\(s\)/);
  });

  it('clamps the score to 100', () => {
    const result = calculateRiskScore({
      text: 'BUY FOLLOWERS NOW!!!!! VISIT WWW.SPAM.COM SPAM SPAM SPAM SPAM TERRIBLE',
      rating: 5,
      recentReviewsByAuthorCount: 3,
    });
    assert.equal(result.riskScore, 100);
    assert.ok(result.flags.length >= 5);
  });

  it('is deterministic', () => {
    const input = { text: 'GREAT!!! click here', rating: 5, recentReviewsByAuthorCount: 1 };
    assert.deepEqual(calculateRiskScore(input), calculateRiskScore(input));
  });
});
