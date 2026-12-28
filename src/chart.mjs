import { number } from './format.mjs';

/** The dates and counts of a project's sources, in the order of `sources`. */
export function series(history, project, sources) {
	return sources.map((source) => ({
		source,
		points: Object.entries(history)
			.filter(([, counts]) => counts[project]?.[source] !== undefined)
			.map(([date, counts]) => ({ date, count: counts[project][source] })),
	}));
}

/** Round numbers around the counts, at most six. A small change isn't stretched to fill the chart. */
export function ticks(counts) {
	const max = Math.max(...counts);
	const min = Math.max(0, Math.min(...counts, max - Math.max(10, max * 0.05)));
	const rough = Math.max(1, (max - min) / 4);
	const power = 10 ** Math.floor(Math.log10(rough));
	const step = [1, 2, 5, 10].map((factor) => factor * power).find((size) => size >= rough);
	const result = [];
	for (let tick = Math.floor(min / step) * step; ; tick += step) {
		result.push(tick);
		if (tick >= max && result.length > 1) return result;
	}
}

export const day = (date) =>
	new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

/** A line per source. The text and dots are HTML, so that they keep their size when the chart is resized. */
export function chart(history, project, sources) {
	const lines = series(history, project, sources);
	const dates = Object.keys(history);
	const [start, end] = [Date.parse(dates[0]), Date.parse(dates.at(-1))];
	const scale = ticks(lines.flatMap(({ points }) => points.map(({ count }) => count)));
	const x = (date) => (end === start ? 100 : ((Date.parse(date) - start) / (end - start)) * 100).toFixed(2);
	const y = (count) => (100 - ((count - scale[0]) / (scale.at(-1) - scale[0])) * 100).toFixed(2);

	const grid = scale.map((tick) => `<i style="top:${y(tick)}%"><span>${number(tick)}</span></i>`);
	const paths = lines.map(
		({ source, points }) =>
			`<polyline class="${source}" points="${points.map(({ date, count }) => `${x(date)},${y(count)}`).join(' ')}"/>`,
	);
	const dots = lines
		.filter(({ points }) => points.length)
		.map(({ source, points }) => {
			const { date, count } = points.at(-1);
			return `<b class="${source}" style="left:${x(date)}%;top:${y(count)}%"></b>`;
		});
	const data = dates
		.map((date) => ({ x: Number(x(date)), day: day(date), counts: history[date][project] ?? {} }))
		.filter(({ counts }) => Object.keys(counts).length);

	return `<div class="chart" tabindex="0" role="group" aria-label="Pulls over time. Use the arrow keys to read each day." data-days="${JSON.stringify(data).replaceAll('&', '&amp;').replaceAll('"', '&quot;')}">
		<div class="plot">
			${grid.join('')}
			<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${paths.join('')}</svg>
			${dots.join('')}
			<div class="cursor" hidden></div>
			<div class="tip" role="status" hidden></div>
		</div>
		<div class="dates">${[...new Set([dates[0], dates.at(-1)])].map((date) => `<span>${day(date)}</span>`).join('')}</div>
	</div>`;
}
