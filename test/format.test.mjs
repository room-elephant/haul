import assert from 'node:assert/strict';
import { test } from 'node:test';
import { number, short } from '../src/format.mjs';

test('shortens the counts', () => {
	assert.deepEqual([999, 1008, 1083, 2496, 1_200_000].map(short), ['999', '1k', '1.1k', '2.5k', '1.2M']);
});

test('writes the counts in full up to a million', () => {
	assert.deepEqual([2496, 999_999, 1_000_000, 1_629_818_352].map(number), ['2,496', '999,999', '1M', '1.63B']);
});
