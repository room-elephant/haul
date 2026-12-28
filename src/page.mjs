import { readFileSync } from 'node:fs';
import { chart } from './chart.mjs';
import { registries, total } from './counts.mjs';

const template = (file) => readFileSync(new URL(`templates/${file}`, import.meta.url), 'utf8');
const pageTemplate = template('index.html');
const projectTemplate = template('project.html');

/** Replaces each {{name}} of a template with its HTML. */
export const fill = (html, values) =>
	html.replace(/\{\{(\w+)\}\}/g, (_, name) => {
		if (!(name in values)) throw new Error(`No value for {{${name}}}`);
		return values[name];
	});

const escape = (text) =>
	text.replace(/[&<>"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[char]);

const number = (count) => count.toLocaleString('en');

/** The Markdown of a badge. Without a link, it is just the image. */
export function snippet(project, link, baseUrl) {
	const image = `![Docker pulls](${baseUrl}/${project}.svg)`;
	return link ? `[${image}](${link})` : image;
}

/** The page that lists the badges, with the counts, how they changed and the code to copy. */
export function page(projects, history, baseUrl) {
	const sections = Object.entries(Object.values(history).at(-1)).map(([project, counts]) => {
		const rows = Object.entries(counts).map(([source, count]) => {
			const { name, page } = registries[source];
			return `<li class="${source}"><a href="${escape(page(projects[project][source]))}">${name}</a> <span>${number(count)}</span></li>`;
		});
		return fill(projectTemplate, {
			project: escape(project),
			total: number(total(counts)),
			registries: rows.join('\n\t\t'),
			chart: chart(history, project, Object.keys(counts)),
			snippet: escape(snippet(project, projects[project].link, baseUrl)),
		});
	});
	return fill(pageTemplate, { projects: sections.join('') });
}
