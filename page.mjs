import { chart, day } from './chart.mjs';
import { total } from './lib.mjs';

const registries = {
	dockerHub: { name: 'Docker Hub', url: (path) => `https://hub.docker.com/r/${path}` },
	ghcr: { name: 'ghcr.io', url: (path) => `https://github.com/${path}` },
};

const escape = (text) =>
	text.replace(/[&<>"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[char]);

const number = (count) => count.toLocaleString('en');

/** The Markdown of a badge. Without a link, it is just the image. */
export function snippet(project, link, baseUrl) {
	const image = `![Docker pulls](${baseUrl}/${project}.svg)`;
	return link ? `[${image}](${link})` : image;
}

function table(history, project, sources) {
	const rows = Object.entries(history)
		.filter(([, counts]) => counts[project])
		.reverse()
		.map(([date, { [project]: counts }]) => {
			const cells = sources.map((source) => `<td>${counts[source] === undefined ? '–' : number(counts[source])}</td>`);
			return `<tr><th scope="row">${day(date)}</th>${cells.join('')}</tr>`;
		});
	const heads = sources.map((source) => `<th scope="col">${registries[source].name}</th>`);
	return `<details><summary>Daily counts</summary><div><table><thead><tr><th scope="col">Day</th>${heads.join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div></details>`;
}

/** The page that lists the badges, with the counts, how they changed and the code to copy. */
export function page(projects, history, baseUrl) {
	const sections = Object.entries(Object.values(history).at(-1)).map(([project, sources]) => {
		const rows = Object.entries(sources).map(([source, count]) => {
			const { name, url } = registries[source];
			return `<li class="${source}"><a href="${escape(url(projects[project][source]))}">${name}</a> <span>${number(count)}</span></li>`;
		});
		return `<section>
	<h2>${escape(project)} <img src="${escape(project)}.svg" alt="${number(total(sources))} Docker pulls" height="20"></h2>
	<ul>
		${rows.join('\n\t\t')}
		<li><b>Total</b> <b>${number(total(sources))}</b></li>
	</ul>
	${chart(history, project, Object.keys(sources))}
	${table(history, project, Object.keys(sources))}
	<div class="code"><pre><code>${escape(snippet(project, projects[project].link, baseUrl))}</code></pre><button type="button" aria-label="Copy the code for ${escape(project)}">Copy</button></div>
</section>`;
	});

	return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Haul: Docker pull badges</title>
<style>
	:root { color-scheme: light dark; --line: light-dark(#d9dde3, #333a44); --soft: light-dark(#f4f5f7, #1c2128); --muted: light-dark(#5b6573, #9aa5b4); --page: light-dark(#fff, #12151a); }
	.dockerHub { --series: light-dark(#257de0, #338ced); }
	.ghcr { --series: light-dark(#f47230, #e76624); }
	body { max-width: 42rem; margin: 0 auto; padding: 3rem 1.25rem; font: 1rem/1.5 system-ui, sans-serif; background: var(--page); color: light-dark(#1d232b, #e6e9ed); }
	h1 { margin: 0; font-size: 2rem; }
	h1 + p { margin: .25rem 0 2.5rem; color: var(--muted); }
	h2 { display: flex; flex-wrap: wrap; align-items: center; gap: .75rem; margin: 0; font-size: 1.2rem; }
	section { padding: 1.5rem 0; border-top: 1px solid var(--line); }
	ul { margin: .75rem 0 1rem; padding: 0; list-style: none; font-variant-numeric: tabular-nums; }
	li { display: flex; max-width: 16rem; }
	li[class]::before, .tip p::before { content: ''; align-self: center; width: 1rem; height: 2px; margin-right: .5rem; background: var(--series); }
	li span, li b + b { margin-left: auto; }
	.chart { margin: 1.25rem 0 .5rem; }
	.plot { position: relative; height: 9rem; margin: .5rem .5rem 0 3.25rem; touch-action: pan-y; }
	.plot i { position: absolute; left: 0; right: 0; border-top: 1px solid var(--line); }
	.plot i span { position: absolute; right: calc(100% + .75rem); transform: translateY(-50%); font-style: normal; }
	.plot i span, .dates { color: var(--muted); font-size: .75rem; font-variant-numeric: tabular-nums; }
	.plot svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
	polyline { fill: none; stroke: var(--series); stroke-width: 2; stroke-linejoin: round; stroke-linecap: round; vector-effect: non-scaling-stroke; }
	.plot > b { position: absolute; width: 8px; height: 8px; border-radius: 50%; background: var(--series); box-shadow: 0 0 0 2px var(--page); transform: translate(-50%, -50%); }
	.cursor { position: absolute; top: 0; bottom: 0; border-left: 1px solid var(--muted); }
	.tip { position: absolute; top: 0; padding: .5rem .75rem; border: 1px solid var(--line); border-radius: .5rem; background: var(--page); font-size: .8rem; white-space: nowrap; pointer-events: none; }
	.tip p { display: flex; gap: .25rem; margin: 0; color: var(--muted); }
	.tip strong { color: light-dark(#1d232b, #e6e9ed); }
	.dates { display: flex; justify-content: space-between; margin: .5rem .5rem 0 3.25rem; }
	.dates span:only-child { margin-left: auto; }
	details { margin-bottom: 1rem; font-size: .875rem; }
	summary { width: fit-content; color: var(--muted); cursor: pointer; }
	details div { max-height: 15rem; overflow: auto; }
	table { border-collapse: collapse; font-variant-numeric: tabular-nums; }
	th, td { padding: .2rem 1.5rem .2rem 0; font-weight: normal; text-align: right; }
	th:first-child { text-align: left; }
	thead th { color: var(--muted); }
	a { color: inherit; text-underline-offset: .2em; }
	.code { display: flex; align-items: stretch; border: 1px solid var(--line); border-radius: .5rem; background: var(--soft); overflow: hidden; }
	pre { flex: 1; min-width: 0; margin: 0; padding: .75rem; white-space: pre-wrap; overflow-wrap: anywhere; font-size: .8rem; }
	button { min-width: 5rem; border: 0; border-left: 1px solid var(--line); background: none; color: inherit; font: inherit; font-size: .875rem; cursor: pointer; }
	button:hover { background: var(--line); }
	:focus-visible { outline: 2px solid currentColor; outline-offset: -2px; }
</style>
</head>
<body>
<h1>Haul</h1>
<p>One badge per project, with its pulls from every registry added up.</p>
${sections.join('\n')}
<script>
	const names = ${JSON.stringify(Object.fromEntries(Object.entries(registries).map(([source, { name }]) => [source, name])))};
	for (const chart of document.querySelectorAll('.chart')) {
		const days = JSON.parse(chart.dataset.days);
		const [plot, cursor, tip] = ['.plot', '.cursor', '.tip'].map((selector) => chart.querySelector(selector));
		let current = days.length - 1;
		const show = (index) => {
			current = Math.max(0, Math.min(days.length - 1, index));
			const { x, day, counts } = days[current];
			cursor.style.left = x + '%';
			tip.style.left = x > 50 ? 'auto' : 'calc(' + x + '% + .75rem)';
			tip.style.right = x > 50 ? 'calc(' + (100 - x) + '% + .75rem)' : 'auto';
			tip.replaceChildren(day, ...Object.entries(counts).map(([source, count]) => {
				const [row, value] = [document.createElement('p'), document.createElement('strong')];
				row.className = source;
				value.textContent = count.toLocaleString('en');
				row.append(value, ' ' + names[source]);
				return row;
			}));
			cursor.hidden = tip.hidden = false;
		};
		const hide = () => (cursor.hidden = tip.hidden = true);
		const point = ({ clientX }) => {
			const { left, width } = plot.getBoundingClientRect();
			const x = ((clientX - left) / width) * 100;
			show(days.reduce((best, day, index) => (Math.abs(day.x - x) < Math.abs(days[best].x - x) ? index : best), 0));
		};
		chart.addEventListener('pointermove', point);
		chart.addEventListener('pointerdown', point);
		chart.addEventListener('pointerleave', hide);
		chart.addEventListener('focus', () => chart.matches(':focus-visible') && show(current));
		chart.addEventListener('blur', hide);
		chart.addEventListener('keydown', (event) => {
			const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
			if (!step) return;
			event.preventDefault();
			show(current + step);
		});
	}
	for (const button of document.querySelectorAll('button')) {
		button.addEventListener('click', async () => {
			await navigator.clipboard.writeText(button.previousElementSibling.textContent);
			button.textContent = 'Copied';
			setTimeout(() => (button.textContent = 'Copy'), 2000);
		});
	}
</script>
</body>
</html>
`;
}
