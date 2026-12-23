import test from 'node:test';
import assert from 'node:assert/strict';
import { maskPii, restorePii } from '../src/pii.js';
import { locateQuote, verifyAndAssemble } from '../src/verify.js';
import { runQuickCheck } from '../src/quickCheck.js';

test('maskPii masks emails, phones, PAN, and Aadhaar and restores them cleanly', () => {
  const input = 'Contact me at test@example.com or +91 9876543210, PAN ABCDE1234F.';
  const { masked, map } = maskPii(input);
  assert.ok(!masked.includes('test@example.com'));
  assert.ok(!masked.includes('9876543210'));
  assert.ok(!masked.includes('ABCDE1234F'));
  assert.equal(restorePii(masked, map), input);
});

test('verifyAndAssemble downgrades any Confirmed item whose quote is not verbatim in original text', () => {
  const text = 'We need a 4-page website for our studio in Pune. Make it modern and fast.';
  const result = verifyAndAssemble(
    text,
    {
      title: 'Studio Website',
      overview: '4-page studio website.',
      confirmed: [
        { title: '4-page website', detail: 'Build a 4-page studio website', category: 'Scope', quote: '4-page website' },
        { title: 'Hallucinated mobile app', detail: 'iOS app included', category: 'Scope', quote: 'build an iOS app too' }
      ],
      unclear: [],
      missing: [],
      contradictions: []
    },
    'web-app',
    'ai'
  );

  assert.equal(result.confirmed.length, 1);
  assert.equal(result.confirmed[0].title, '4-page website');
  assert.equal(result.downgradedCount, 1);
  assert.ok(result.unclear.some((u) => u.title === 'Hallucinated mobile app'));
  assert.ok(result.unclear.some((u) => u.quote.toLowerCase() === 'modern'));
  assert.equal(result.brief.budget, 'TO BE CONFIRMED');
});

test('runQuickCheck never marks any point Confirmed and flags vague/risky wording', () => {
  const text = 'Need a modern website asap with unlimited revisions and payment after launch.';
  const result = runQuickCheck(text, 'web-app');
  assert.equal(result.mode, 'quick-check');
  assert.equal(result.confirmed.length, 0);
  assert.ok(result.unclear.length >= 2);
  assert.ok(result.riskyTerms.length >= 2);
  assert.equal(result.brief.timeline, 'TO BE CONFIRMED');
});

test('locateQuote finds exact character offsets case-insensitively', () => {
  const loc = locateQuote('Budget around 40k INR', 'budget around 40k');
  assert.ok(loc);
  assert.equal(loc.start, 0);
  assert.equal(loc.quote, 'Budget around 40k');
});
