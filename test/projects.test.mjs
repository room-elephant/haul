import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { problems } from '../src/projects.mjs';

const messages = (projects) => problems(JSON.stringify(projects)).map(({ message }) => message);

test('accepts the projects of this repository', () => {
	assert.deepEqual(problems(readFileSync(new URL('../projects.json', import.meta.url), 'utf8')), []);
});

test('points to an extra comma', () => {
	const [{ line, message }] = problems('{\n  "a": {\n    "name": "A",\n    "dockerHub": "me/a",\n  }\n}');
	assert.equal(line, 4);
	assert.match(message, /Remove the comma/);
});

test('refuses other invalid JSON', () => {
	assert.equal(problems('{\n  "a": {\n').length, 1);
	assert.equal(problems('').length, 1);
	for (const empty of ['{}', '[]', 'null']) assert.match(problems(empty)[0].message, /at least one project/);
});

test('lists everything that is wrong', () => {
	const found = messages({
		a: { name: 'A', dockerhub: 'me/a' },
		b: { ghcr: 'https://github.com/me/b/pkgs/container/b', link: 'me.com' },
		'c/d': { name: 'C', dockerHub: 'me/c' },
	});
	for (const text of ['a: unknown field "dockerhub"', 'a: add "dockerHub" or "ghcr"', 'b: "ghcr" should', 'b: "link" should', 'b: add its "name"', 'c/d: its key'])
		assert.ok(found.some((message) => message.startsWith(text)), text);
	assert.equal(found.length, 6);
});

test('checks the options of the badge', () => {
	const badge = (options) => messages({ a: { name: 'A', dockerHub: 'me/a', badge: options } });
	assert.deepEqual(badge({ color: 'orange', labelColor: '#222', label: 'downloads', style: 'flat-square', logo: '', logoColor: 'ffffff' }), []);
	assert.deepEqual(badge({}), []);
	for (const wrong of ['orange', null, { colour: 'red' }, { color: 'organge' }, { color: '12345' }, { style: 'square' }, { label: 1 }, { logo: 'a b' }])
		assert.equal(badge(wrong).length, 1, JSON.stringify(wrong));
});
