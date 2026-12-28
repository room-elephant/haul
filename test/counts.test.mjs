import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseCount, readAll, total } from '../src/counts.mjs';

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
});

test('leaves out a new count that fails, and publishes the rest', async () => {
	const read = async (source, path) => {
		if (path === 'typo') throw new Error('HTTP 404');
		return 12;
	};
	const projects = { a: { dockerHub: 'x' }, b: { ghcr: 'typo' }, c: { dockerHub: 'x', ghcr: 'typo' } };
	const { counts, errors } = await readAll(projects, {}, read);
	assert.deepEqual(counts, { a: { dockerHub: 12 }, c: { dockerHub: 12 } });
	assert.equal(errors.length, 2);
	await assert.rejects(readAll({ b: { ghcr: 'typo' } }, {}, read), /No count could be read/);
});

test('adds the counts', () => {
	assert.equal(total({ dockerHub: 1054, ghcr: 29 }), 1083);
});
