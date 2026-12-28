import assert from 'node:assert/strict';
import { test } from 'node:test';
import { label, logo, options } from '../src/badge.mjs';

test('names the registries of a project and picks the logo', () => {
	assert.equal(label({ dockerHub: 1, ghcr: 2 }), 'docker/ghcr pulls');
	assert.equal(label({ ghcr: 2 }), 'ghcr pulls');
	assert.equal(logo({ dockerHub: 1, ghcr: 2 }), 'docker');
	assert.equal(logo({ ghcr: 2 }), 'github');
});

test('uses the options of the project over the usual ones', () => {
	assert.deepEqual(options({ ghcr: 2 }), { label: 'ghcr pulls', color: 'blue', logo: 'github' });
	assert.deepEqual(options({ ghcr: 2 }, { color: 'orange', logo: '', style: 'plastic' }), { label: 'ghcr pulls', color: 'orange', logo: '', style: 'plastic' });
});
