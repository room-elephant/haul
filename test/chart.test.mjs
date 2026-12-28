import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chart, series, ticks } from '../src/chart.mjs';

test('starts each source on its first day', () => {
	const history = { '2026-01-01': { a: { ghcr: 1 } }, '2026-01-02': { a: { dockerHub: 9, ghcr: 2 } } };
	const [dockerHub, ghcr] = series(history, 'a', ['dockerHub', 'ghcr']);
	assert.deepEqual(dockerHub.points, [{ date: '2026-01-02', count: 9 }]);
	assert.equal(ghcr.points.length, 2);
	assert.match(chart(history, 'a', ['ghcr']), /class="ghcr" points="0\.00,[\d.]+ 100\.00,/);
});

test('draws a single day', () => {
	assert.doesNotMatch(chart({ '2026-01-01': { a: { ghcr: 0 } } }, 'a', ['ghcr']), /NaN|Infinity/);
});

test('picks round ticks around the counts', () => {
	assert.deepEqual(ticks([2340, 2496]), [2300, 2350, 2400, 2450, 2500]);
	assert.deepEqual(ticks([29, 1054]), [0, 500, 1000, 1500]);
	for (const counts of [[0], [1], [107, 105], [999_999]]) {
		const scale = ticks(counts);
		assert.ok(scale.length <= 7 && scale[0] <= Math.min(...counts) && scale.at(-1) >= Math.max(...counts), `${scale}`);
	}
});
