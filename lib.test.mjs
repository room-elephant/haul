import assert from 'node:assert/strict';
import { test } from 'node:test';
import { label, logo, parseCount, readAll, short, total } from './lib.mjs';

test('reads the count of each source', () => {
	assert.equal(parseCount('dockerHub', '{"pull_count":1054}'), 1054);
	assert.equal(parseCount('ghcr', '<span>Total downloads</span>\n   <h3 title="2,496">2.5K</h3>'), 2496);
});

test('refuses a response without a count', () => {
	assert.throws(() => parseCount('dockerHub', '{}'));
	assert.throws(() => parseCount('ghcr', '<h1>Sign in</h1>'));
});

test('keeps the last count of a source that fails', async () => {
	const read = async (source) => {
		if (source === 'ghcr') throw new Error('HTTP 429');
		return 12;
	};
	const { counts, errors } = await readAll({ a: { dockerHub: 'x', ghcr: 'y' } }, { a: { dockerHub: 10, ghcr: 5 } }, read);
	assert.deepEqual(counts, { a: { dockerHub: 12, ghcr: 5 } });
	assert.deepEqual(errors, ['a on ghcr: HTTP 429']);
	await assert.rejects(readAll({ a: { ghcr: 'y' } }, {}, read));
});

test('adds and shortens the counts', () => {
	assert.equal(total({ dockerHub: 1054, ghcr: 29 }), 1083);
	assert.deepEqual([999, 1008, 1083, 2496, 1_200_000].map(short), ['999', '1k', '1.1k', '2.5k', '1.2M']);
});

test('names the registries of a project and picks the logo', () => {
	assert.equal(label({ dockerHub: 1, ghcr: 2 }), 'docker/ghcr pulls');
	assert.equal(label({ ghcr: 2 }), 'ghcr pulls');
	assert.equal(logo({ dockerHub: 1, ghcr: 2 }), 'docker');
	assert.equal(logo({ ghcr: 2 }), 'github');
});
