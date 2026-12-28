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

/** The page that lists the badges, with the count of each registry and the code to copy. */
export function page(projects, counts, baseUrl) {
	const sections = Object.entries(counts).map(([project, sources]) => {
		const rows = Object.entries(sources).map(([source, count]) => {
			const { name, url } = registries[source];
			return `<li><a href="${escape(url(projects[project][source]))}">${name}</a> <span>${number(count)}</span></li>`;
		});
		return `<section>
	<h2>${escape(project)} <img src="${escape(project)}.svg" alt="${number(total(sources))} Docker pulls" height="20"></h2>
	<ul>
		${rows.join('\n\t\t')}
		<li><b>Total</b> <b>${number(total(sources))}</b></li>
	</ul>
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
	:root { color-scheme: light dark; --line: light-dark(#d9dde3, #333a44); --soft: light-dark(#f4f5f7, #1c2128); --muted: light-dark(#5b6573, #9aa5b4); }
	body { max-width: 42rem; margin: 0 auto; padding: 3rem 1.25rem; font: 1rem/1.5 system-ui, sans-serif; background: light-dark(#fff, #12151a); color: light-dark(#1d232b, #e6e9ed); }
	h1 { margin: 0; font-size: 2rem; }
	h1 + p { margin: .25rem 0 2.5rem; color: var(--muted); }
	h2 { display: flex; flex-wrap: wrap; align-items: center; gap: .75rem; margin: 0; font-size: 1.2rem; }
	section { padding: 1.5rem 0; border-top: 1px solid var(--line); }
	ul { margin: .75rem 0 1rem; padding: 0; list-style: none; font-variant-numeric: tabular-nums; }
	li { display: flex; justify-content: space-between; max-width: 16rem; }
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
