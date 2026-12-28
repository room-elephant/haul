import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readAll } from '../src/counts.mjs';
import { fill, page, snippet } from '../src/page.mjs';

test('links the badge only when the project has a link', () => {
	assert.equal(snippet('a', undefined, 'https://x.io'), '![Docker pulls](https://x.io/a.svg)');
	assert.equal(snippet('a', 'https://y.io', 'https://x.io'), '[![Docker pulls](https://x.io/a.svg)](https://y.io)');
});

test('lists the count of each registry, but not the link', async () => {
	const projects = { a: { name: 'A', dockerHub: 'me/a', ghcr: 'me/a/pkgs/container/a', link: 'https://y.io/?b&c' } };
	const { counts } = await readAll(projects, {}, async (source) => (source === 'ghcr' ? 1000 : 234));
	assert.deepEqual(counts, { a: { dockerHub: 234, ghcr: 1000 } });
	const html = page(projects, { '2026-01-01': counts }, { baseUrl: 'https://x.io' });
	for (const text of ['https://hub.docker.com/r/me/a', 'https://github.com/me/a/pkgs/container/a', '1,234', 'https://y.io/?b&amp;c'])
		assert.ok(html.includes(text), text);
});

test('fills a template, and refuses one with an unknown name', () => {
	assert.equal(fill('<b>{{a}}</b>{{a}}', { a: '$&' }), '<b>$&</b>$&');
	assert.throws(() => fill('{{b}}', { a: '1' }));
});

test('presents Haul only on its own page', () => {
	const build = (isCopy) => page({ a: { name: 'A' } }, { '2026-01-01': { a: { ghcr: 1 } } }, { baseUrl: '.', isCopy });
	const pitch = /Make your own|Room Elephant|class="wordmark"><img/;
	assert.match(build(false), pitch);
	assert.doesNotMatch(build(true), pitch);
	assert.match(build(true), /Made with/);
});
