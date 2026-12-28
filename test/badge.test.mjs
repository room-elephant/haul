import assert from 'node:assert/strict';
import { test } from 'node:test';
import { label, logo, short } from '../src/badge.mjs';

test('shortens the counts', () => {
	assert.deepEqual([999, 1008, 1083, 2496, 1_200_000].map(short), ['999', '1k', '1.1k', '2.5k', '1.2M']);
});

test('names the registries of a project and picks the logo', () => {
	assert.equal(label({ dockerHub: 1, ghcr: 2 }), 'docker/ghcr pulls');
	assert.equal(label({ ghcr: 2 }), 'ghcr pulls');
	assert.equal(logo({ dockerHub: 1, ghcr: 2 }), 'docker');
	assert.equal(logo({ ghcr: 2 }), 'github');
});
